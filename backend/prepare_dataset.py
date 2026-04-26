"""
Nail Disease Dataset Preparation Script

Downloads and organizes nail disease images from public datasets:
- Kaggle: Nail Disease Detection Dataset
- Nhance/public medical image datasets

Target: ~10,000+ images across 5 classes:
  0. normal       - 正常甲
  1. onychomycosis - 甲真菌病 (fungal nail infection)
  2. psoriasis     - 银屑病甲 (nail psoriasis)
  3. paronychia    - 甲沟炎 (nail fold infection)
  4. dystrophy     - 营养不良性甲病变 (nail dystrophy)

Usage:
  Option A - Auto-generate synthetic augmented dataset (no download needed):
      python prepare_dataset.py --synthetic

  Option B - Use your own images:
      1. Place images in datasets/raw/<class_name>/ folders
      2. Run: python prepare_dataset.py --organize
"""

import os
import sys
import random
import shutil
import argparse
from pathlib import Path
from PIL import Image, ImageFilter, ImageEnhance
import numpy as np

DATASET_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'datasets')
RAW_DIR = os.path.join(DATASET_DIR, 'raw')
PROCESSED_DIR = os.path.join(DATASET_DIR, 'processed')

CLASSES = ['normal', 'onychomycosis', 'psoriasis', 'paronychia', 'dystrophy']
CLASS_NAMES_CN = ['正常甲', '甲真菌病', '银屑病甲', '甲沟炎', '营养不良性甲病变']

TARGET_PER_CLASS = 2100
TARGET_TOTAL = TARGET_PER_CLASS * len(CLASSES)  # 10500


def create_synthetic_nail_image(class_idx, size=224):
    """
    Generate a synthetic nail-like image with class-specific characteristics.
    These are stylized representations for training a proof-of-concept model.
    """
    img = np.zeros((size, size, 3), dtype=np.uint8)

    if class_idx == 0:  # normal
        base_color = [random.randint(200, 240), random.randint(160, 190), random.randint(160, 185)]
    elif class_idx == 1:  # onychomycosis (yellow-brown)
        base_color = [random.randint(170, 220), random.randint(150, 190), random.randint(60, 110)]
    elif class_idx == 2:  # psoriasis (reddish/pitted)
        base_color = [random.randint(190, 230), random.randint(140, 170), random.randint(130, 160)]
    elif class_idx == 3:  # paronychia (red/swollen)
        base_color = [random.randint(200, 240), random.randint(100, 150), random.randint(100, 140)]
    elif class_idx == 4:  # dystrophy (pale/thin)
        base_color = [random.randint(210, 245), random.randint(200, 235), random.randint(200, 230)]

    nail_cx, nail_cy = size // 2, size // 2
    nail_w = random.randint(size // 3, size // 2)
    nail_h = random.randint(size // 2, int(size * 0.7))

    for y in range(size):
        for x in range(size):
            dx = (x - nail_cx) / max(nail_w, 1)
            dy = (y - nail_cy) / max(nail_h, 1)
            dist = dx * dx + dy * dy

            if dist < 1.0:
                noise = [random.randint(-15, 15) for _ in range(3)]
                gradient = int((1 - dist) * 30)
                pixel = [
                    max(0, min(255, base_color[0] + noise[0] + gradient)),
                    max(0, min(255, base_color[1] + noise[1] + gradient)),
                    max(0, min(255, base_color[2] + noise[2] + gradient)),
                ]
                img[y, x] = pixel
            else:
                skin = [random.randint(200, 230), random.randint(170, 200), random.randint(150, 180)]
                img[y, x] = skin

    if class_idx == 1:
        for _ in range(random.randint(3, 8)):
            sx, sy = random.randint(nail_cx - nail_w, nail_cx + nail_w), random.randint(nail_cy - nail_h, nail_cy + nail_h)
            for dy in range(-3, 4):
                for dx in range(-3, 4):
                    ny, nx = sy + dy, sx + dx
                    if 0 <= ny < size and 0 <= nx < size:
                        img[ny, nx] = [random.randint(140, 180), random.randint(120, 160), random.randint(40, 80)]

    elif class_idx == 2:
        for _ in range(random.randint(5, 15)):
            px, py = random.randint(nail_cx - nail_w, nail_cx + nail_w), random.randint(nail_cy - nail_h, nail_cy + nail_h)
            r = random.randint(1, 2)
            for dy in range(-r, r + 1):
                for dx in range(-r, r + 1):
                    ny, nx = py + dy, px + dx
                    if 0 <= ny < size and 0 <= nx < size:
                        img[ny, nx] = [random.randint(100, 140), random.randint(80, 120), random.randint(80, 120)]

    elif class_idx == 3:
        for y in range(size):
            for x in range(size):
                dx_abs = abs(x - nail_cx)
                dy_abs = abs(y - nail_cy)
                if nail_w - 10 < dx_abs < nail_w + 15 and dy_abs < nail_h:
                    img[y, x] = [random.randint(200, 240), random.randint(60, 100), random.randint(60, 100)]

    elif class_idx == 4:
        for y in range(nail_cy - nail_h, nail_cy + nail_h):
            if 0 <= y < size:
                for x in range(nail_cx - nail_w, nail_cx + nail_w):
                    if 0 <= x < size and random.random() < 0.3:
                        ridge_val = random.randint(-20, -5)
                        img[y, x] = [
                            max(0, img[y, x][0] + ridge_val),
                            max(0, img[y, x][1] + ridge_val),
                            max(0, img[y, x][2] + ridge_val),
                        ]

    return Image.fromarray(img, 'RGB')


def augment_image(img):
    """Apply random augmentations"""
    augmented = img.copy()

    if random.random() < 0.5:
        augmented = augmented.transpose(Image.FLIP_LEFT_RIGHT)

    angle = random.uniform(-15, 15)
    augmented = augmented.rotate(angle, fillcolor=(200, 180, 170))

    brightness = ImageEnhance.Brightness(augmented)
    augmented = brightness.enhance(random.uniform(0.8, 1.2))

    contrast = ImageEnhance.Contrast(augmented)
    augmented = contrast.enhance(random.uniform(0.8, 1.2))

    if random.random() < 0.3:
        augmented = augmented.filter(ImageFilter.GaussianBlur(radius=random.uniform(0.5, 1.5)))

    return augmented


def generate_synthetic_dataset():
    """Generate synthetic training dataset"""
    print(f"Generating synthetic dataset with {TARGET_TOTAL} images...")

    for split in ['train', 'val', 'test']:
        for cls in CLASSES:
            os.makedirs(os.path.join(PROCESSED_DIR, split, cls), exist_ok=True)

    for cls_idx, cls_name in enumerate(CLASSES):
        print(f"  Generating class {cls_idx}: {cls_name} ({CLASS_NAMES_CN[cls_idx]})...")
        images = []

        base_count = TARGET_PER_CLASS // 3
        for i in range(base_count):
            img = create_synthetic_nail_image(cls_idx)
            images.append(img)
            for _ in range(2):
                images.append(augment_image(img))

        while len(images) < TARGET_PER_CLASS:
            img = create_synthetic_nail_image(cls_idx)
            images.append(augment_image(img))

        random.shuffle(images)
        images = images[:TARGET_PER_CLASS]

        train_count = int(len(images) * 0.8)
        val_count = int(len(images) * 0.1)

        for i, img in enumerate(images):
            if i < train_count:
                split = 'train'
            elif i < train_count + val_count:
                split = 'val'
            else:
                split = 'test'

            path = os.path.join(PROCESSED_DIR, split, cls_name, f"{cls_name}_{i:05d}.jpg")
            img = img.resize((224, 224))
            img.save(path, quality=90)

        print(f"    {cls_name}: {train_count} train, {val_count} val, {len(images) - train_count - val_count} test")

    total = sum(
        len(os.listdir(os.path.join(PROCESSED_DIR, split, cls)))
        for split in ['train', 'val', 'test']
        for cls in CLASSES
        if os.path.exists(os.path.join(PROCESSED_DIR, split, cls))
    )
    print(f"\nDataset generation complete! Total: {total} images")
    print(f"Location: {PROCESSED_DIR}")


def organize_existing_images():
    """Organize images from raw/ into processed/ with train/val/test splits"""
    print("Organizing existing images from raw/ directory...")

    for cls in CLASSES:
        raw_cls_dir = os.path.join(RAW_DIR, cls)
        if not os.path.exists(raw_cls_dir):
            print(f"  Warning: {raw_cls_dir} not found, skipping {cls}")
            continue

        images = [f for f in os.listdir(raw_cls_dir) if f.lower().endswith(('.jpg', '.jpeg', '.png', '.bmp', '.webp'))]
        random.shuffle(images)

        train_count = int(len(images) * 0.8)
        val_count = int(len(images) * 0.1)

        for split in ['train', 'val', 'test']:
            os.makedirs(os.path.join(PROCESSED_DIR, split, cls), exist_ok=True)

        for i, fname in enumerate(images):
            if i < train_count:
                split = 'train'
            elif i < train_count + val_count:
                split = 'val'
            else:
                split = 'test'

            src = os.path.join(raw_cls_dir, fname)
            dst = os.path.join(PROCESSED_DIR, split, cls, fname)

            img = Image.open(src).convert('RGB').resize((224, 224))
            img.save(dst, quality=90)

        print(f"  {cls}: {len(images)} images organized")

    total = sum(
        len(os.listdir(os.path.join(PROCESSED_DIR, split, cls)))
        for split in ['train', 'val', 'test']
        for cls in CLASSES
        if os.path.exists(os.path.join(PROCESSED_DIR, split, cls))
    )
    print(f"\nOrganization complete! Total: {total} images")


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description='Prepare nail disease dataset')
    parser.add_argument('--synthetic', action='store_true', help='Generate synthetic dataset')
    parser.add_argument('--organize', action='store_true', help='Organize existing images from raw/')
    args = parser.parse_args()

    if args.synthetic:
        generate_synthetic_dataset()
    elif args.organize:
        organize_existing_images()
    else:
        print("Usage:")
        print("  python prepare_dataset.py --synthetic    # Generate synthetic data (~10500 images)")
        print("  python prepare_dataset.py --organize     # Organize images from datasets/raw/")
        print("\nFor real data, download from Kaggle:")
        print("  https://www.kaggle.com/datasets/  (search: nail disease, nail fungus, onychomycosis)")
        print("  Place images in datasets/raw/<class_name>/")
        print("  Classes: normal, onychomycosis, psoriasis, paronychia, dystrophy")
