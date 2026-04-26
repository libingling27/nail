"""
Train the Lightweight Transformer (DeiT-Tiny) model for nail disease classification.

Usage:
  python train.py --epochs 30 --batch_size 32 --lr 0.0003
"""

import os
import sys
import argparse
import json
import time
import torch
import torch.nn as nn
import torch.optim as optim
from torch.utils.data import DataLoader
from torchvision import datasets, transforms
from sklearn.metrics import classification_report, confusion_matrix
import numpy as np
from tqdm import tqdm

from app.services.nail_model import LightweightNailTransformer
from config import Config

DATASET_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'datasets', 'processed')
MODEL_SAVE_DIR = Config.MODEL_FOLDER


def get_data_loaders(batch_size=32):
    train_transform = transforms.Compose([
        transforms.Resize((256, 256)),
        transforms.RandomCrop(Config.IMAGE_SIZE),
        transforms.RandomHorizontalFlip(),
        transforms.RandomVerticalFlip(p=0.2),
        transforms.RandomRotation(15),
        transforms.ColorJitter(brightness=0.2, contrast=0.2, saturation=0.15, hue=0.05),
        transforms.RandomAffine(degrees=0, translate=(0.1, 0.1)),
        transforms.ToTensor(),
        transforms.Normalize(mean=[0.485, 0.456, 0.406], std=[0.229, 0.224, 0.225]),
        transforms.RandomErasing(p=0.15),
    ])

    val_transform = transforms.Compose([
        transforms.Resize((Config.IMAGE_SIZE, Config.IMAGE_SIZE)),
        transforms.ToTensor(),
        transforms.Normalize(mean=[0.485, 0.456, 0.406], std=[0.229, 0.224, 0.225]),
    ])

    train_dir = os.path.join(DATASET_DIR, 'train')
    val_dir = os.path.join(DATASET_DIR, 'val')
    test_dir = os.path.join(DATASET_DIR, 'test')

    if not os.path.exists(train_dir):
        print(f"Error: Training data not found at {train_dir}")
        print("Run: python prepare_dataset.py --synthetic")
        sys.exit(1)

    train_dataset = datasets.ImageFolder(train_dir, transform=train_transform)
    val_dataset = datasets.ImageFolder(val_dir, transform=val_transform) if os.path.exists(val_dir) else None
    test_dataset = datasets.ImageFolder(test_dir, transform=val_transform) if os.path.exists(test_dir) else None

    print(f"\nDataset Info:")
    print(f"  Classes: {train_dataset.classes}")
    print(f"  Class mapping: {train_dataset.class_to_idx}")
    print(f"  Train: {len(train_dataset)} images")
    if val_dataset:
        print(f"  Val:   {len(val_dataset)} images")
    if test_dataset:
        print(f"  Test:  {len(test_dataset)} images")

    train_loader = DataLoader(train_dataset, batch_size=batch_size, shuffle=True, num_workers=0, pin_memory=True)
    val_loader = DataLoader(val_dataset, batch_size=batch_size, shuffle=False, num_workers=0) if val_dataset else None
    test_loader = DataLoader(test_dataset, batch_size=batch_size, shuffle=False, num_workers=0) if test_dataset else None

    return train_loader, val_loader, test_loader, train_dataset.classes


def train_one_epoch(model, loader, criterion, optimizer, device, epoch):
    model.train()
    running_loss = 0.0
    correct = 0
    total = 0

    pbar = tqdm(loader, desc=f'Epoch {epoch}', leave=False)
    for images, labels in pbar:
        images, labels = images.to(device), labels.to(device)

        optimizer.zero_grad()
        logits, scores = model(images)
        loss = criterion(logits, labels)
        loss.backward()
        optimizer.step()

        running_loss += loss.item() * images.size(0)
        _, predicted = logits.max(1)
        total += labels.size(0)
        correct += predicted.eq(labels).sum().item()

        pbar.set_postfix(loss=f'{loss.item():.4f}', acc=f'{100.*correct/total:.1f}%')

    epoch_loss = running_loss / total
    epoch_acc = 100. * correct / total
    return epoch_loss, epoch_acc


@torch.no_grad()
def evaluate(model, loader, criterion, device):
    model.eval()
    running_loss = 0.0
    correct = 0
    total = 0
    all_preds = []
    all_labels = []

    for images, labels in loader:
        images, labels = images.to(device), labels.to(device)
        logits, scores = model(images)
        loss = criterion(logits, labels)

        running_loss += loss.item() * images.size(0)
        _, predicted = logits.max(1)
        total += labels.size(0)
        correct += predicted.eq(labels).sum().item()
        all_preds.extend(predicted.cpu().numpy())
        all_labels.extend(labels.cpu().numpy())

    epoch_loss = running_loss / total
    epoch_acc = 100. * correct / total
    return epoch_loss, epoch_acc, all_preds, all_labels


def main():
    parser = argparse.ArgumentParser(description='Train nail disease classifier')
    parser.add_argument('--epochs', type=int, default=30)
    parser.add_argument('--batch_size', type=int, default=32)
    parser.add_argument('--lr', type=float, default=3e-4)
    parser.add_argument('--weight_decay', type=float, default=1e-4)
    parser.add_argument('--pretrained', action='store_true', help='Use ImageNet pretrained weights')
    args = parser.parse_args()

    device = torch.device('cuda' if torch.cuda.is_available() else 'cpu')
    print(f"Device: {device}")

    train_loader, val_loader, test_loader, classes = get_data_loaders(args.batch_size)

    model = LightweightNailTransformer(
        num_classes=Config.NUM_CLASSES,
        pretrained=args.pretrained,
    ).to(device)

    total_params = sum(p.numel() for p in model.parameters())
    trainable_params = sum(p.numel() for p in model.parameters() if p.requires_grad)
    print(f"\nModel: DeiT-Tiny (Lightweight Transformer)")
    print(f"  Total params:     {total_params:,}")
    print(f"  Trainable params: {trainable_params:,}")
    print(f"  Model size:       ~{total_params * 4 / 1024 / 1024:.1f} MB\n")

    criterion = nn.CrossEntropyLoss()
    optimizer = optim.AdamW(model.parameters(), lr=args.lr, weight_decay=args.weight_decay)
    scheduler = optim.lr_scheduler.CosineAnnealingLR(optimizer, T_max=args.epochs, eta_min=1e-6)

    os.makedirs(MODEL_SAVE_DIR, exist_ok=True)
    best_val_acc = 0.0
    history = {'train_loss': [], 'train_acc': [], 'val_loss': [], 'val_acc': []}

    print("=" * 60)
    print("Starting Training")
    print("=" * 60)

    for epoch in range(1, args.epochs + 1):
        train_loss, train_acc = train_one_epoch(model, train_loader, criterion, optimizer, device, epoch)
        history['train_loss'].append(train_loss)
        history['train_acc'].append(train_acc)

        if val_loader:
            val_loss, val_acc, _, _ = evaluate(model, val_loader, criterion, device)
            history['val_loss'].append(val_loss)
            history['val_acc'].append(val_acc)
        else:
            val_loss, val_acc = train_loss, train_acc

        scheduler.step()
        lr = optimizer.param_groups[0]['lr']

        print(f"Epoch {epoch:3d}/{args.epochs} | "
              f"Train Loss: {train_loss:.4f} Acc: {train_acc:.1f}% | "
              f"Val Loss: {val_loss:.4f} Acc: {val_acc:.1f}% | "
              f"LR: {lr:.6f}")

        if val_acc > best_val_acc:
            best_val_acc = val_acc
            save_path = os.path.join(MODEL_SAVE_DIR, 'nail_transformer.pth')
            torch.save({
                'epoch': epoch,
                'model_state_dict': model.state_dict(),
                'optimizer_state_dict': optimizer.state_dict(),
                'best_val_acc': best_val_acc,
                'classes': classes,
                'config': {
                    'num_classes': Config.NUM_CLASSES,
                    'image_size': Config.IMAGE_SIZE,
                    'model_name': 'deit_tiny_patch16_224',
                },
            }, save_path)
            print(f"  -> Best model saved (val_acc={best_val_acc:.1f}%)")

    print(f"\n{'=' * 60}")
    print(f"Training Complete! Best Val Acc: {best_val_acc:.1f}%")
    print(f"{'=' * 60}")

    if test_loader:
        checkpoint = torch.load(os.path.join(MODEL_SAVE_DIR, 'nail_transformer.pth'), map_location=device, weights_only=False)
        model.load_state_dict(checkpoint['model_state_dict'])
        test_loss, test_acc, preds, labels = evaluate(model, test_loader, criterion, device)
        print(f"\nTest Accuracy: {test_acc:.1f}%")
        print(f"\nClassification Report:")
        print(classification_report(labels, preds, target_names=classes))

    with open(os.path.join(MODEL_SAVE_DIR, 'training_history.json'), 'w') as f:
        json.dump(history, f, indent=2)
    print(f"Training history saved to {MODEL_SAVE_DIR}/training_history.json")


if __name__ == '__main__':
    main()
