from __future__ import annotations

import argparse
import csv
from pathlib import Path

import cv2
import mediapipe as mp
import numpy as np

from app.main import MAX_VIDEO_SECONDS, frame_features, get_landmarker, to_model_sequence


LABEL_COLUMNS = ("depth_needs_review", "knee_tracking_needs_review", "torso_position_needs_review")


def extract_sequence(video_path: Path, camera_view: str) -> np.ndarray:
    capture = cv2.VideoCapture(str(video_path))
    if not capture.isOpened():
        raise ValueError(f"Could not open {video_path.name}.")
    fps = float(capture.get(cv2.CAP_PROP_FPS))
    frame_count = int(capture.get(cv2.CAP_PROP_FRAME_COUNT))
    if not np.isfinite(fps) or fps <= 0:
        fps = 30.0
    if frame_count > 0 and frame_count / fps > MAX_VIDEO_SECONDS + 0.15:
        capture.release()
        raise ValueError(f"{video_path.name} is longer than {MAX_VIDEO_SECONDS:g} seconds.")

    stride = max(1, int(round(fps / 15)))
    features = []
    landmarker = None
    frame_index = 0
    timestamp = -1
    try:
        landmarker = get_landmarker()
        while True:
            ok, bgr = capture.read()
            if not ok:
                break
            if frame_index / fps > MAX_VIDEO_SECONDS:
                raise ValueError(f"{video_path.name} is longer than {MAX_VIDEO_SECONDS:g} seconds.")
            if frame_index % stride == 0:
                rgb = cv2.cvtColor(bgr, cv2.COLOR_BGR2RGB)
                milliseconds = max(timestamp + 1, int(frame_index * 1000 / fps))
                timestamp = milliseconds
                result = landmarker.detect_for_video(mp.Image(image_format=mp.ImageFormat.SRGB, data=rgb), milliseconds)
                if result.pose_landmarks:
                    item = frame_features(result.pose_landmarks[0], camera_view)
                    if item is not None:
                        features.append(item)
            frame_index += 1
    finally:
        capture.release()
        if landmarker is not None:
            landmarker.close()
    if len(features) < 6:
        raise ValueError(f"Could not track enough pose frames in {video_path.name}; check lighting and framing.")
    return to_model_sequence(features)


def main() -> None:
    parser = argparse.ArgumentParser(description="Create a coach-labeled squat dataset from short videos.")
    parser.add_argument("--videos", type=Path, required=True, help="Folder containing consented training clips.")
    parser.add_argument("--labels", type=Path, required=True, help="CSV with video and three 0/1 review labels.")
    parser.add_argument("--output", type=Path, default=Path("data/labeled_squat_sequences.npz"))
    args = parser.parse_args()
    if not args.videos.is_dir():
        raise SystemExit(f"Video folder does not exist: {args.videos}")

    sequences = []
    labels = []
    with args.labels.open("r", encoding="utf-8-sig", newline="") as source:
        reader = csv.DictReader(source)
        required = {"video", "camera_view", *LABEL_COLUMNS}
        missing = required - set(reader.fieldnames or ())
        if missing:
            raise SystemExit(f"CSV is missing columns: {', '.join(sorted(missing))}")
        for row_number, row in enumerate(reader, start=2):
            video_path = (args.videos / row["video"]).resolve()
            if not video_path.is_relative_to(args.videos.resolve()):
                raise SystemExit(f"Row {row_number}: video path must stay inside the videos folder.")
            if not video_path.is_file():
                raise SystemExit(f"Row {row_number}: file not found: {video_path}")
            view = (row.get("camera_view") or "side").strip().lower()
            if view not in ("side", "front"):
                raise SystemExit(f"Row {row_number}: camera_view must be side or front for training labels.")
            try:
                label = [float(row[name]) if (row.get(name) or "").strip() else -1.0 for name in LABEL_COLUMNS]
            except (TypeError, ValueError) as exc:
                raise SystemExit(f"Row {row_number}: labels must be blank, 0, or 1.") from exc
            if any(value not in (-1.0, 0.0, 1.0) for value in label):
                raise SystemExit(f"Row {row_number}: labels must be blank, 0, or 1.")
            try:
                sequences.append(extract_sequence(video_path, view))
            except ValueError as exc:
                raise SystemExit(f"Row {row_number}: {exc}") from exc
            labels.append(label)
            print(f"Pose features extracted: {video_path.name}")

    if not sequences:
        raise SystemExit("No labeled videos were found in the CSV.")
    args.output.parent.mkdir(parents=True, exist_ok=True)
    np.savez_compressed(args.output, X=np.asarray(sequences, dtype=np.float32), y=np.asarray(labels, dtype=np.float32))
    print(f"Saved {len(sequences)} labeled sequences to {args.output.resolve()}")


if __name__ == "__main__":
    main()
