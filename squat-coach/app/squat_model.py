from __future__ import annotations

import torch
from torch import nn


class SquatQualityLSTM(nn.Module):
    """Small temporal classifier for labeled squat pose sequences."""

    def __init__(self, input_size: int = 5, hidden_size: int = 64, output_size: int = 3):
        super().__init__()
        self.lstm = nn.LSTM(input_size=input_size, hidden_size=hidden_size, batch_first=True)
        self.head = nn.Sequential(
            nn.LayerNorm(hidden_size),
            nn.Dropout(0.15),
            nn.Linear(hidden_size, output_size),
        )

    def forward(self, sequence: torch.Tensor) -> torch.Tensor:
        _, (hidden, _) = self.lstm(sequence)
        return self.head(hidden[-1])
