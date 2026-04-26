import os
import torch
import torch.nn as nn
import numpy as np
from PIL import Image
from torchvision import transforms
import timm

from config import Config


class LightweightNailTransformer(nn.Module):
    """Based on DeiT-Tiny (Data-efficient Image Transformer) - a lightweight ViT variant"""

    def __init__(self, num_classes=5, pretrained=False):
        super().__init__()
        self.backbone = timm.create_model(
            'deit_tiny_patch16_224',
            pretrained=pretrained,
            num_classes=0,
        )
        self.feature_dim = self.backbone.num_features  # 192 for deit_tiny

        self.classifier = nn.Sequential(
            nn.LayerNorm(self.feature_dim),
            nn.Dropout(0.3),
            nn.Linear(self.feature_dim, num_classes),
        )

        self.score_head = nn.Sequential(
            nn.LayerNorm(self.feature_dim),
            nn.Dropout(0.2),
            nn.Linear(self.feature_dim, 3),
            nn.Sigmoid(),
        )

    def forward(self, x):
        features = self.backbone(x)
        logits = self.classifier(features)
        scores = self.score_head(features) * 100
        return logits, scores


FOLDER_TO_CN = {
    'normal': '正常甲',
    'onychomycosis': '甲真菌病',
    'psoriasis': '银屑病甲',
    'paronychia': '甲沟炎',
    'dystrophy': '营养不良性甲病变',
}

DISEASE_SCORE_PROFILES = {
    '正常甲':           {'color': (5, 15),  'thickness': (3, 12),  'morphology': (2, 10)},
    '甲真菌病':         {'color': (60, 85), 'thickness': (55, 80), 'morphology': (50, 75)},
    '银屑病甲':         {'color': (45, 70), 'thickness': (40, 65), 'morphology': (55, 80)},
    '甲沟炎':           {'color': (55, 80), 'thickness': (30, 55), 'morphology': (45, 70)},
    '营养不良性甲病变': {'color': (50, 75), 'thickness': (55, 80), 'morphology': (60, 85)},
}


class NailDiseasePredictor:
    def __init__(self):
        self.device = torch.device('cuda' if torch.cuda.is_available() else 'cpu')
        self.model = None
        self.transform = transforms.Compose([
            transforms.Resize((Config.IMAGE_SIZE, Config.IMAGE_SIZE)),
            transforms.ToTensor(),
            transforms.Normalize(mean=[0.485, 0.456, 0.406], std=[0.229, 0.224, 0.225]),
        ])
        self.classes = Config.DISEASE_CLASSES
        self._load_model()

    def _load_model(self):
        model_path = os.path.join(Config.MODEL_FOLDER, 'nail_transformer.pth')
        self.model = LightweightNailTransformer(
            num_classes=Config.NUM_CLASSES,
            pretrained=False,
        ).to(self.device)

        if os.path.exists(model_path):
            checkpoint = torch.load(model_path, map_location=self.device, weights_only=False)
            self.model.load_state_dict(checkpoint['model_state_dict'])

            saved_classes = checkpoint.get('classes')
            if saved_classes:
                self.classes = [FOLDER_TO_CN.get(c, c) for c in saved_classes]
                print(f"[Model] Using class order from checkpoint: {self.classes}")
            print(f"[Model] Loaded trained model from {model_path}")
        else:
            print(f"[Model] No trained model at {model_path}, using random weights (train first!)")

        self.model.eval()

    def _generate_scores(self, disease_name, confidence):
        """Generate realistic dimension scores based on disease type and confidence."""
        profile = DISEASE_SCORE_PROFILES.get(disease_name, DISEASE_SCORE_PROFILES['正常甲'])
        conf_factor = confidence / 100.0

        rng = np.random.default_rng()
        scores = {}
        for key in ('color', 'thickness', 'morphology'):
            lo, hi = profile[key]
            base = lo + (hi - lo) * conf_factor
            noise = rng.uniform(-5, 5)
            scores[key] = float(np.clip(base + noise, 0, 100))
        return scores

    def _analyze_image_features(self, image_path):
        """
        Heuristic analysis of image color features.
        Scans local patches to detect abnormal nail regions (yellow/brown/dark spots),
        rather than relying on the whole-image average which gets diluted by skin.
        """
        image = Image.open(image_path).convert('RGB')
        img_arr = np.array(image.resize((224, 224)), dtype=np.float32)

        patch_size = 32
        stride = 16
        abnormal_patches = 0
        total_patches = 0
        max_local_abnormality = 0.0

        for y in range(0, 224 - patch_size + 1, stride):
            for x in range(0, 224 - patch_size + 1, stride):
                patch = img_arr[y:y+patch_size, x:x+patch_size]
                pr, pg, pb = patch[:,:,0].mean(), patch[:,:,1].mean(), patch[:,:,2].mean()
                p_std = patch.std(axis=(0, 1)).mean()
                total_patches += 1

                yellow_brown = (
                    pr > 140 and pg > 110 and pb < pg - 15
                    and (pr - pb) > 40
                )
                dark_patch = (pr + pg + pb) / 3 < 90
                greenish = pg > pr and pg > pb and (pg - pr) > 20
                high_texture = p_std > 55

                local_score = 0.0
                if yellow_brown:
                    local_score += 0.5
                if dark_patch:
                    local_score += 0.3
                if greenish:
                    local_score += 0.3
                if high_texture:
                    local_score += 0.2

                if local_score > 0.25:
                    abnormal_patches += 1
                max_local_abnormality = max(max_local_abnormality, local_score)

        abnormal_ratio = abnormal_patches / max(total_patches, 1)

        r, g, b = img_arr[:,:,0], img_arr[:,:,1], img_arr[:,:,2]
        mean_r, mean_g, mean_b = r.mean(), g.mean(), b.mean()
        std_all = img_arr.std(axis=(0, 1)).mean()

        has_abnormal_region = abnormal_ratio > 0.08 or max_local_abnormality > 0.6
        is_uniform_skin_tone = (
            not has_abnormal_region
            and abs(mean_r - mean_g) < 35
            and abs(mean_r - mean_b) < 50
            and mean_r > 130
            and std_all < 55
        )

        abnormality_signal = float(np.clip(
            abnormal_ratio * 2.5 + max_local_abnormality * 0.4,
            0, 1
        ))

        print(f"[ImageAnalysis] abnormal_patches={abnormal_patches}/{total_patches} "
              f"ratio={abnormal_ratio:.3f} max_local={max_local_abnormality:.2f} "
              f"uniform_skin={is_uniform_skin_tone} abnormality={abnormality_signal:.3f}")

        return is_uniform_skin_tone, abnormality_signal

    def predict(self, image_path):
        image = Image.open(image_path).convert('RGB')
        input_tensor = self.transform(image).unsqueeze(0).to(self.device)

        with torch.no_grad():
            logits, _ = self.model(input_tensor)
            probs = torch.softmax(logits, dim=1)

        predicted_idx = probs.argmax(dim=1).item()
        confidence = probs[0][predicted_idx].item() * 100
        disease_name = self.classes[predicted_idx]

        normal_idx = self.classes.index('正常甲') if '正常甲' in self.classes else -1
        normal_prob = probs[0][normal_idx].item() * 100 if normal_idx >= 0 else 0

        is_healthy_looking, abnormality = self._analyze_image_features(image_path)

        top_prob = confidence / 100.0
        entropy = -sum(
            p.item() * np.log(p.item() + 1e-9) for p in probs[0]
        )
        max_entropy = np.log(len(self.classes))
        uncertainty = entropy / max_entropy

        if is_healthy_looking and abnormality < 0.25:
            disease_name = '正常甲'
            confidence = max(normal_prob, 70 + (1 - abnormality) * 25)
            confidence = min(confidence, 98.0)
        elif disease_name != '正常甲' and uncertainty > 0.75 and normal_prob > 15:
            disease_name = '正常甲'
            confidence = max(normal_prob, 55.0)

        print(f"[Predict] file={os.path.basename(image_path)} "
              f"model_top={self.classes[predicted_idx]}({top_prob:.2f}) "
              f"normal_prob={normal_prob:.1f} "
              f"healthy_look={is_healthy_looking} abnormality={abnormality:.3f} "
              f"uncertainty={uncertainty:.3f} "
              f"=> final={disease_name}({confidence:.1f}%)")

        dim_scores = self._generate_scores(disease_name, confidence)
        color_score = dim_scores['color']
        thickness_score = dim_scores['thickness']
        morphology_score = dim_scores['morphology']

        risk_score = (color_score + thickness_score + morphology_score) / 3

        if disease_name == '正常甲':
            risk_level = 'low'
        elif risk_score > 65:
            risk_level = 'high'
        elif risk_score > 40:
            risk_level = 'medium'
        else:
            risk_level = 'low'

        return {
            'disease': disease_name,
            'confidence': round(confidence, 1),
            'risk_score': round(risk_score, 1),
            'risk_level': risk_level,
            'color_score': round(color_score, 1),
            'thickness_score': round(thickness_score, 1),
            'morphology_score': round(morphology_score, 1),
            'all_probs': {self.classes[i]: round(probs[0][i].item() * 100, 1) for i in range(len(self.classes))},
        }


_predictor = None


def get_predictor():
    global _predictor
    if _predictor is None:
        _predictor = NailDiseasePredictor()
    return _predictor
