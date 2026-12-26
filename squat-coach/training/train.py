from __future__ import annotations

import argparse
from pathlib import Path

import numpy as np
import torch
from torch import nn
from torch.utils.data import DataLoader, TensorDataset

from app.squat_model import SquatQualityLSTM


def prepare_sequences(features: np.ndarray, length: int = 120) -> np.ndarray:
    if features.ndim != 3 or features.shape[2] != 5:
        raise ValueError("X must have shape (samples, frames, 5).")
    prepared = []
    for sequence in features:
        if len(sequence) == 0:
            raise ValueError("Each sequence must contain at least one frame.")
        if len(sequence) == 1:
            prepared.append(np.repeat(sequence, length, axis=0))
            continue
        target = np.linspace(0, len(sequence) - 1, length)
        prepared.append(np.stack([np.interp(target, np.arange(len(sequence)), sequence[:, col]) for col in range(5)], axis=1))
    return np.asarray(prepared, dtype=np.float32)


def main() -> None:
    parser = argparse.ArgumentParser(description="Train the PowerMe temporal squat feedback model.")
    parser.add_argument("dataset", type=Path, help="Labeled .npz file with X and y arrays.")
    parser.add_argument("--output", type=Path, default=Path("models/squat_quality.pt"))
    parser.add_argument("--epochs", type=int, default=40)
    parser.add_argument("--batch-size", type=int, default=16)
    parser.add_argument("--learning-rate", type=float, default=0.001)
    args = parser.parse_args()

    archive = np.load(args.dataset)
    x = prepare_sequences(archive["X"])
    y = np.asarray(archive["y"], dtype=np.float32)
    if y.shape != (len(x), 3):
        raise ValueError("y must have shape (samples, 3): depth, knee tracking, and torso position labels.")
    if len(x) < 20:
        raise ValueError("Use at least 20 labeled sequences for a training run; more varied, coach-reviewed examples are strongly preferred.")

    generator = torch.Generator().manual_seed(42)
    dataset = TensorDataset(torch.from_numpy(x), torch.from_numpy(y))
    loader = DataLoader(dataset, batch_size=args.batch_size, shuffle=True, generator=generator)
    model = SquatQualityLSTM()
    optimizer = torch.optim.AdamW(model.parameters(), lr=args.learning_rate, weight_decay=1e-4)
    loss_function = nn.BCEWithLogitsLoss(reduction="none")
    for epoch in range(args.epochs):
        model.train()
        total_loss = 0.0
        for sequences, labels in loader:
            optimizer.zero_grad(set_to_none=True)
            mask = labels >= 0
            loss_values = loss_function(model(sequences), labels.clamp(min=0))
            loss = (loss_values * mask).sum() / mask.sum().clamp(min=1)
            loss.backward()
            nn.utils.clip_grad_norm_(model.parameters(), max_norm=1.0)
            optimizer.step()
            total_loss += float(loss.detach()) * len(sequences)
        print(f"epoch {epoch + 1:03d}/{args.epochs} · loss {total_loss / len(dataset):.4f}")

    args.output.parent.mkdir(parents=True, exist_ok=True)
    torch.save({"state_dict": model.state_dict(), "labels": ["depth_needs_review", "knee_tracking_needs_review", "torso_position_needs_review"], "input_features": ["knee_angle", "hip_to_knee", "torso_lean", "knee_tracking_offset", "left_right_symmetry"]}, args.output)
    print(f"Saved checkpoint: {args.output.resolve()}")


if __name__ == "__main__":
    main()
