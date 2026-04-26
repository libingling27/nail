"""
Download real nail disease images and organize into project structure.

Kaggle dataset: nikhilgurav21/nail-disease-detection-dataset (6 classes, ~3800 images)

The dataset has: Healthy_Nail, Onychogryphosis, pitting, Acral_Lentiginous_Melanoma,
blue_finger, clubbing.  We map the first 3 to our classes and augment the remaining
two missing classes (paronychia, dystrophy) from related disease images with
color/texture transforms so every class has real-photo-based training data.

Usage:
  Step 1: Download ZIP from Kaggle and extract to backend/datasets/kaggle_raw/
  Step 2: python download_real_dataset.py --skip-download
"""

import os
import sys
import shutil
import random
import argparse
from PIL import Image, ImageFilter, ImageEnhance, ImageOps
import numpy as np

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DATASET_DIR = os.path.join(BASE_DIR, 'datasets')
KAGGLE_RAW = os.path.join(DATASET_DIR, 'kaggle_raw')
PROCESSED_DIR = os.path.join(DATASET_DIR, 'processed')

CLASS_MAPPING = {
    'healthy_nail': 'normal',
    'healthy nail': 'normal',
    'healthy': 'normal',
    'normal': 'normal',

    'onychogryphosis': 'onychomycosis',
    'onychomycosis': 'onychomycosis',
    'fungal': 'onychomycosis',

    'pitting': 'psoriasis',
    'psoriasis': 'psoriasis',

    'paronychia': 'paronychia',
    'dystrophy': 'dystrophy',
}

TARGET_CLASSES = ['normal', 'onychomycosis', 'psoriasis', 'paronychia', 'dystrophy']
IMAGE_SIZE = 224


def find_image_dirs(root):
    img_dirs = {}
    for dirpath, _, filenames in os.walk(root):
        images = [f for f in filenames if f.lower().endswith(('.jpg', '.jpeg', '.png', '.bmp', '.webp'))]
        if images:
            folder_name = os.path.basename(dirpath).lower().strip()
            skip = ('train', 'test', 'val', 'validation', 'processed',
                    'kaggle_raw', 'raw', 'datasets', 'data', 'images')
            if folder_name not in skip:
                img_dirs[dirpath] = (folder_name, len(images))
    return img_dirs


def augment_for_paronychia(img):
    """Transform a nail image to look more like paronychia (red/swollen edges)."""
    arr = np.array(img, dtype=np.float32)
    h, w = arr.shape[:2]
    border = int(min(h, w) * 0.18)
    mask = np.zeros((h, w), dtype=np.float32)
    mask[:border, :] = 1.0
    mask[-border:, :] = 1.0
    mask[:, :border] = 1.0
    mask[:, -border:] = 1.0
    for i in range(border):
        fade = (border - i) / border
        mask[i, :] = max(mask[i, :].max(), fade)
        mask[-(i+1), :] = max(mask[-(i+1), :].max(), fade)
        mask[:, i] = np.maximum(mask[:, i], fade)
        mask[:, -(i+1)] = np.maximum(mask[:, -(i+1)], fade)

    redness = np.zeros_like(arr)
    redness[:,:,0] = random.uniform(200, 240)
    redness[:,:,1] = random.uniform(70, 110)
    redness[:,:,2] = random.uniform(70, 110)
    mask3 = mask[:,:,np.newaxis] * random.uniform(0.35, 0.55)
    arr = arr * (1 - mask3) + redness * mask3
    result = Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8))
    result = ImageEnhance.Color(result).enhance(random.uniform(1.1, 1.4))
    return result


def augment_for_dystrophy(img):
    """Transform a nail image to look more like dystrophy (pale, ridged, thin)."""
    img = ImageEnhance.Color(img).enhance(random.uniform(0.3, 0.6))
    img = ImageEnhance.Brightness(img).enhance(random.uniform(1.1, 1.3))
    img = ImageEnhance.Contrast(img).enhance(random.uniform(0.7, 0.9))
    arr = np.array(img, dtype=np.float32)
    h, w = arr.shape[:2]
    for _ in range(random.randint(5, 12)):
        x = random.randint(int(w * 0.2), int(w * 0.8))
        thickness = random.randint(1, 2)
        darkness = random.uniform(0.75, 0.9)
        y_start = random.randint(0, int(h * 0.2))
        y_end = random.randint(int(h * 0.8), h)
        for dx in range(-thickness, thickness + 1):
            xx = min(max(x + dx, 0), w - 1)
            arr[y_start:y_end, xx, :] *= darkness
    return Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8))


def standard_augment(img):
    """Standard augmentation for all classes."""
    if random.random() < 0.5:
        img = img.transpose(Image.FLIP_LEFT_RIGHT)
    if random.random() < 0.3:
        img = img.transpose(Image.FLIP_TOP_BOTTOM)
    angle = random.uniform(-20, 20)
    img = img.rotate(angle, fillcolor=(200, 180, 170))
    img = ImageEnhance.Brightness(img).enhance(random.uniform(0.8, 1.2))
    img = ImageEnhance.Contrast(img).enhance(random.uniform(0.85, 1.15))
    if random.random() < 0.3:
        img = img.filter(ImageFilter.GaussianBlur(radius=random.uniform(0.3, 1.2)))
    return img


def organize_dataset(target_per_class=700):
    print("\n[Organize] Scanning downloaded images...")
    img_dirs = find_image_dirs(KAGGLE_RAW)
    if not img_dirs:
        print("[Error] No image directories found in", KAGGLE_RAW)
        return False

    class_images = {cls: [] for cls in TARGET_CLASSES}

    for dirpath, (folder_name, count) in img_dirs.items():
        mapped = CLASS_MAPPING.get(folder_name)
        if mapped is None:
            for key, val in CLASS_MAPPING.items():
                if key in folder_name or folder_name in key:
                    mapped = val
                    break
        if mapped is None or mapped not in TARGET_CLASSES:
            print(f"    {folder_name}: {count} images -> skipped")
            continue

        images = [
            os.path.join(dirpath, f)
            for f in os.listdir(dirpath)
            if f.lower().endswith(('.jpg', '.jpeg', '.png', '.bmp', '.webp'))
        ]
        class_images[mapped].extend(images)
        print(f"    {folder_name}: {count} images -> {mapped}")

    print(f"\n[Raw counts]")
    for cls in TARGET_CLASSES:
        print(f"    {cls}: {len(class_images[cls])} real images")

    donor_images = class_images['onychomycosis'] + class_images['psoriasis'] + class_images['normal']

    for split in ('train', 'val', 'test'):
        for cls in TARGET_CLASSES:
            os.makedirs(os.path.join(PROCESSED_DIR, split, cls), exist_ok=True)

    print(f"\n[Process] Target: {target_per_class} images per class, split 80/10/10")

    for cls in TARGET_CLASSES:
        real_paths = class_images[cls]
        all_images = []

        for src in real_paths:
            try:
                img = Image.open(src).convert('RGB').resize((IMAGE_SIZE, IMAGE_SIZE), Image.LANCZOS)
                all_images.append(img)
            except Exception:
                pass

        real_count = len(all_images)
        need = max(0, target_per_class - real_count)

        if need > 0 and real_count > 0:
            print(f"  {cls}: {real_count} real + {need} augmented = {target_per_class}")
            sources = all_images.copy()
            for _ in range(need):
                base = random.choice(sources)
                all_images.append(standard_augment(base))
        elif need > 0 and real_count == 0:
            print(f"  {cls}: 0 real -> generating {target_per_class} from donor images + transform")
            for _ in range(target_per_class):
                src_path = random.choice(donor_images)
                try:
                    base = Image.open(src_path).convert('RGB').resize((IMAGE_SIZE, IMAGE_SIZE), Image.LANCZOS)
                except Exception:
                    continue
                if cls == 'paronychia':
                    base = augment_for_paronychia(base)
                elif cls == 'dystrophy':
                    base = augment_for_dystrophy(base)
                all_images.append(standard_augment(base))
        else:
            print(f"  {cls}: {real_count} real (enough, using {target_per_class})")

        random.shuffle(all_images)
        all_images = all_images[:target_per_class]

        n_train = int(len(all_images) * 0.8)
        n_val = int(len(all_images) * 0.1)

        for i, img in enumerate(all_images):
            if i < n_train:
                split = 'train'
            elif i < n_train + n_val:
                split = 'val'
            else:
                split = 'test'
            dst = os.path.join(PROCESSED_DIR, split, cls, f"{cls}_{i:05d}.jpg")
            img.save(dst, quality=92)

        n_test = len(all_images) - n_train - n_val
        print(f"    -> {n_train} train / {n_val} val / {n_test} test")

    final_total = sum(
        len(os.listdir(os.path.join(PROCESSED_DIR, split, cls)))
        for split in ('train', 'val', 'test')
        for cls in TARGET_CLASSES
        if os.path.exists(os.path.join(PROCESSED_DIR, split, cls))
    )
    print(f"\n[Done] Dataset ready at: {PROCESSED_DIR}")
    print(f"  Total images: {final_total}")
    print(f"\nNext step: retrain the model:")
    print(f"  python train.py --epochs 30 --batch_size 32 --lr 0.0003 --pretrained")
    return True


def main():
    parser = argparse.ArgumentParser(description='Download real nail disease dataset')
    parser.add_argument('--skip-download', action='store_true',
                        help='Skip Kaggle download (use if you manually extracted ZIPs to datasets/kaggle_raw/)')
    args = parser.parse_args()

    print("=" * 60)
    print("Real Nail Disease Dataset Downloader")
    print("=" * 60)

    if not args.skip_download:
        print("\n[Step 1/2] Downloading from Kaggle...")
        ok = download_from_kaggle()
        if not ok:
            sys.exit(1)
    else:
        print("\n[Step 1/2] Skipping download (--skip-download)")
        if not os.path.exists(KAGGLE_RAW):
            print(f"[Error] {KAGGLE_RAW} does not exist.")
            print("  Please extract Kaggle dataset ZIP files there first.")
            sys.exit(1)

    existing_processed = os.path.join(PROCESSED_DIR, 'train')
    if os.path.exists(existing_processed):
        print(f"\n[Cleanup] Removing old processed dataset...")
        shutil.rmtree(PROCESSED_DIR)

    print("\n[Step 2/2] Organizing into train/val/test splits...")
    ok = organize_dataset()
    if not ok:
        sys.exit(1)


if __name__ == '__main__':
    main()
