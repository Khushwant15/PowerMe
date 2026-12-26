from __future__ import annotations

import os
import tempfile
import urllib.request
from pathlib import Path
from typing import Any

import cv2
import mediapipe as mp
import numpy as np
import torch
from fastapi import FastAPI, File, Form, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware

from app.squat_model import SquatQualityLSTM


MAX_VIDEO_BYTES = 50 * 1024 * 1024
MAX_VIDEO_SECONDS = 20.0
MAX_ANALYSIS_FPS = 15
POSE_TASK_URL = (
    "https://storage.googleapis.com/mediapipe-models/pose_landmarker/"
    "pose_landmarker_lite/float16/1/pose_landmarker_lite.task"
)
DEFAULT_TASK_PATH = Path(__file__).resolve().parent.parent / "models" / "pose_landmarker_lite.task"
MODEL_PATH = Path(os.getenv("MEDIAPIPE_MODEL_PATH", str(DEFAULT_TASK_PATH)))
TORCH_MODEL_PATH = os.getenv("SQUAT_MODEL_PATH", "").strip()
MODEL_LABELS = ["depth_needs_review", "knee_tracking_needs_review", "torso_position_needs_review"]

app = FastAPI(title="PowerMe Squat Coach", version="0.1.0")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:5174", "http://127.0.0.1:5173", "http://127.0.0.1:5174"],
    allow_methods=["GET", "POST"],
    allow_headers=["*"],
)

_torch_model: SquatQualityLSTM | None = None
_torch_model_checked = False


def ensure_pose_model() -> Path:
    if MODEL_PATH.exists() and MODEL_PATH.stat().st_size > 100_000:
        return MODEL_PATH
    MODEL_PATH.parent.mkdir(parents=True, exist_ok=True)
    try:
        request = urllib.request.Request(POSE_TASK_URL, headers={"User-Agent": "PowerMe-SquatCoach/0.1"})
        with urllib.request.urlopen(request, timeout=30) as response, MODEL_PATH.open("wb") as output:
            while chunk := response.read(1024 * 1024):
                output.write(chunk)
    except Exception as exc:
        MODEL_PATH.unlink(missing_ok=True)
        raise HTTPException(
            status_code=503,
            detail="MediaPipe's pose model is not installed and could not be downloaded. Set MEDIAPIPE_MODEL_PATH to a local pose_landmarker_lite.task file.",
        ) from exc
    return MODEL_PATH


def get_landmarker() -> Any:
    model_path = ensure_pose_model()
    options = mp.tasks.vision.PoseLandmarkerOptions(
        base_options=mp.tasks.BaseOptions(model_asset_path=str(model_path)),
        running_mode=mp.tasks.vision.RunningMode.VIDEO,
        num_poses=1,
        min_pose_detection_confidence=0.45,
        min_pose_presence_confidence=0.45,
        min_tracking_confidence=0.45,
    )
    return mp.tasks.vision.PoseLandmarker.create_from_options(options)


def get_torch_model() -> SquatQualityLSTM | None:
    global _torch_model, _torch_model_checked
    if _torch_model_checked:
        return _torch_model
    _torch_model_checked = True
    if not TORCH_MODEL_PATH or not Path(TORCH_MODEL_PATH).is_file():
        return None
    try:
        checkpoint = torch.load(TORCH_MODEL_PATH, map_location="cpu", weights_only=True)
        model = SquatQualityLSTM()
        model.load_state_dict(checkpoint["state_dict"] if "state_dict" in checkpoint else checkpoint)
        model.eval()
        _torch_model = model
    except (OSError, KeyError, RuntimeError, TypeError, ValueError):
        _torch_model = None
    return _torch_model


def point(landmarks: list[Any], index: int) -> np.ndarray | None:
    landmark = landmarks[index]
    if float(getattr(landmark, "visibility", 1.0)) < 0.35 or float(getattr(landmark, "presence", 1.0)) < 0.35:
        return None
    return np.asarray([landmark.x, landmark.y], dtype=np.float32)


def angle_degrees(first: np.ndarray, vertex: np.ndarray, last: np.ndarray) -> float:
    a = first - vertex
    b = last - vertex
    denominator = float(np.linalg.norm(a) * np.linalg.norm(b))
    if denominator < 1e-7:
        return float("nan")
    cosine = float(np.clip(np.dot(a, b) / denominator, -1.0, 1.0))
    return float(np.degrees(np.arccos(cosine)))


def side_metrics(landmarks: list[Any]) -> tuple[float, float, float] | None:
    options = []
    for shoulder, hip, knee, ankle in ((11, 23, 25, 27), (12, 24, 26, 28)):
        points = [point(landmarks, index) for index in (shoulder, hip, knee, ankle)]
        if any(value is None for value in points):
            continue
        shoulder_pt, hip_pt, knee_pt, ankle_pt = points
        knee_angle = angle_degrees(hip_pt, knee_pt, ankle_pt)
        torso_lean = float(np.degrees(np.arctan2(abs(float(shoulder_pt[0] - hip_pt[0])), abs(float(shoulder_pt[1] - hip_pt[1])) + 1e-7)))
        hip_to_knee = float(hip_pt[1] - knee_pt[1])
        options.append((knee_angle, hip_to_knee, torso_lean))
    valid = [item for item in options if np.isfinite(item[0])]
    return min(valid, key=lambda item: item[0]) if valid else None


def frame_features(landmarks: list[Any], camera_view: str) -> dict[str, float] | None:
    side = side_metrics(landmarks)
    if side is None:
        return None
    knee_angle, hip_to_knee, torso_lean = side
    left_knee = point(landmarks, 25)
    right_knee = point(landmarks, 26)
    left_ankle = point(landmarks, 27)
    right_ankle = point(landmarks, 28)
    left_hip = point(landmarks, 23)
    right_hip = point(landmarks, 24)
    tracking_offset = float("nan")
    symmetry = float("nan")
    if all(item is not None for item in (left_knee, right_knee, left_ankle, right_ankle, left_hip, right_hip)):
        tracking_offset = float(abs((left_knee[0] + right_knee[0]) / 2 - (left_ankle[0] + right_ankle[0]) / 2))
        left_leg = angle_degrees(left_hip, left_knee, left_ankle)
        right_leg = angle_degrees(right_hip, right_knee, right_ankle)
        if np.isfinite(left_leg) and np.isfinite(right_leg):
            symmetry = float(abs(left_leg - right_leg))
    return {
        "knee_angle": knee_angle,
        "hip_to_knee": hip_to_knee,
        "torso_lean": torso_lean,
        "tracking_offset": tracking_offset,
        "symmetry": symmetry,
        "camera_view": camera_view,
    }


def to_model_sequence(frames: list[dict[str, float]]) -> np.ndarray:
    values = np.asarray(
        [
            [
                np.clip(frame["knee_angle"] / 180.0, 0.0, 1.0),
                np.clip(frame["hip_to_knee"] * 3.0, -1.0, 1.0),
                np.clip(frame["torso_lean"] / 90.0, 0.0, 1.0),
                np.clip(np.nan_to_num(frame["tracking_offset"], nan=0.0) * 10.0, 0.0, 1.0),
                np.clip(np.nan_to_num(frame["symmetry"], nan=0.0) / 90.0, 0.0, 1.0),
            ]
            for frame in frames
        ],
        dtype=np.float32,
    )
    if len(values) == 1:
        return np.repeat(values, 120, axis=0)
    target = np.linspace(0, len(values) - 1, 120)
    return np.stack([np.interp(target, np.arange(len(values)), values[:, column]) for column in range(5)], axis=1).astype(np.float32)


def feedback_from_frames(frames: list[dict[str, float]], reps: list[list[dict[str, float]]], camera_view: str) -> list[dict[str, str]]:
    feedback: list[dict[str, str]] = []
    if reps:
        feedback.append({"code": "reps", "title": f"{len(reps)} squat rep{'s' if len(reps) != 1 else ''} tracked", "detail": "A rep is counted when the knees bend and return close to standing. Check the clip playback if the count looks off.", "severity": "good"})
    else:
        feedback.append({"code": "rep_tracking", "title": "No full squat rep detected", "detail": "Keep your full body in frame and include a clear standing start and finish. Partial reps may not be counted.", "severity": "watch"})

    if camera_view == "side" and reps:
        bottom_depths = [min(item["hip_to_knee"] for item in rep) for rep in reps if rep]
        if bottom_depths and float(np.median(bottom_depths)) < -0.025:
            feedback.append({"code": "depth", "title": "Check squat depth", "detail": "In this 2D side view, your hip line appears above the knee line near the bottom. Try a side-on camera at hip height to confirm depth against your target.", "severity": "watch"})
        else:
            feedback.append({"code": "depth", "title": "Depth looks close to parallel in this view", "detail": "The hip and knee landmarks appear near the same height at the bottom. Camera placement can change this estimate, so review the side view against your goal.", "severity": "good"})
        bottom_frames = [min(rep, key=lambda item: item["knee_angle"]) for rep in reps if rep]
        lean = [item["torso_lean"] for item in bottom_frames if np.isfinite(item["torso_lean"])]
        if lean and float(np.median(lean)) > 62:
            feedback.append({"code": "torso", "title": "Torso leans forward at the bottom", "detail": "The shoulder-to-hip line tilts forward in this view. Try a lighter set and focus on bracing before each descent; some forward lean is normal and depends on your squat style.", "severity": "watch"})

    if camera_view == "front":
        offsets = [item["tracking_offset"] for item in frames if np.isfinite(item["tracking_offset"])]
        symmetry = [item["symmetry"] for item in frames if np.isfinite(item["symmetry"])]
        if offsets and float(np.median(offsets)) > 0.045:
            feedback.append({"code": "knee_tracking", "title": "Review knee tracking", "detail": "Your knees and ankles shift relative to one another in the front view. Check that both knees follow the direction of your toes through the rep.", "severity": "watch"})
        elif offsets:
            feedback.append({"code": "knee_tracking", "title": "Knee and ankle paths look steady", "detail": "The center of your knee landmarks stays close to the center of your ankles in this clip. This 2D check cannot assess every joint angle.", "severity": "good"})
        if symmetry and float(np.median(symmetry)) > 20:
            feedback.append({"code": "symmetry", "title": "One side may be moving differently", "detail": "The left and right knee angles differ in several frames. Check your stance and repeat the set from a clear front view.", "severity": "watch"})

    if camera_view == "auto":
        feedback.append({"code": "camera_view", "title": "Choose a camera angle for more specific cues", "detail": "This clip was tracked for reps. Select a side view to review depth and torso position, or a front view to review knee tracking.", "severity": "info"})

    model = get_torch_model()
    if model is not None and camera_view in ("side", "front"):
        with torch.no_grad():
            probabilities = torch.sigmoid(model(torch.from_numpy(to_model_sequence(frames))[None, ...])).squeeze(0).numpy()
        model_feedback = {
            0: ("depth", "The trained model flagged squat depth for review", "Compare the bottom position with your competition or coaching standard.", "watch"),
            1: ("knee_tracking", "The trained model flagged knee tracking for review", "Watch the knees through the descent and ascent, using the selected camera view.", "watch"),
            2: ("torso", "The trained model flagged torso position for review", "Review your brace and upper-body angle through the rep.", "watch"),
        }
        existing = {item["code"] for item in feedback}
        for index, probability in enumerate(probabilities):
            code, title, detail, severity = model_feedback[index]
            if float(probability) >= 0.70 and code not in existing:
                feedback.append({"code": f"model_{code}", "title": title, "detail": detail, "severity": severity})
    if not any(item["severity"] == "watch" for item in feedback):
        feedback.append({"code": "keep_reviewing", "title": "Keep reviewing the full set", "detail": "No strong cue was triggered by this view. Bar path, bracing, and foot pressure may need a coach or a closer angle to assess.", "severity": "info"})
    return feedback


def analyze_video(path: Path, camera_view: str) -> dict[str, Any]:
    capture = cv2.VideoCapture(str(path))
    if not capture.isOpened():
        raise HTTPException(status_code=422, detail="This video could not be opened. Try an MP4 or MOV encoded with H.264.")
    fps = float(capture.get(cv2.CAP_PROP_FPS))
    frame_count = int(capture.get(cv2.CAP_PROP_FRAME_COUNT))
    if not np.isfinite(fps) or fps <= 0:
        fps = 30.0
    estimated_duration = frame_count / fps if frame_count > 0 else 0.0
    if estimated_duration > MAX_VIDEO_SECONDS + 0.15:
        capture.release()
        raise HTTPException(status_code=413, detail="Squat analysis supports videos up to 20 seconds.")
    stride = max(1, int(round(fps / MAX_ANALYSIS_FPS)))
    frames: list[dict[str, float]] = []
    reps: list[list[dict[str, float]]] = []
    active_rep: list[dict[str, float]] | None = None
    frame_index = 0
    analyzed_count = 0
    last_timestamp_ms = -1
    landmarker = None
    try:
        landmarker = get_landmarker()
        while True:
            ok, bgr = capture.read()
            if not ok:
                break
            current_seconds = frame_index / fps
            if current_seconds > MAX_VIDEO_SECONDS:
                raise HTTPException(status_code=413, detail="Squat analysis supports videos up to 20 seconds.")
            if frame_index % stride == 0:
                rgb = cv2.cvtColor(bgr, cv2.COLOR_BGR2RGB)
                image = mp.Image(image_format=mp.ImageFormat.SRGB, data=rgb)
                timestamp_ms = max(last_timestamp_ms + 1, int(current_seconds * 1000))
                last_timestamp_ms = timestamp_ms
                result = landmarker.detect_for_video(image, timestamp_ms)
                analyzed_count += 1
                if result.pose_landmarks:
                    features = frame_features(result.pose_landmarks[0], camera_view)
                    if features is not None:
                        frames.append(features)
                        if features["knee_angle"] < 130 and active_rep is None:
                            active_rep = [features]
                        elif active_rep is not None:
                            active_rep.append(features)
                            if features["knee_angle"] > 155:
                                if len(active_rep) >= 3:
                                    reps.append(active_rep)
                                active_rep = None
            frame_index += 1
    finally:
        capture.release()
        if landmarker is not None:
            landmarker.close()
    if active_rep is not None and len(active_rep) >= 3 and active_rep[-1]["knee_angle"] > 145:
        reps.append(active_rep)
    if len(frames) < 6:
        raise HTTPException(status_code=422, detail="The pose could not be tracked clearly. Brighten the room and keep your head, hips, knees, and feet visible.")
    duration = min(MAX_VIDEO_SECONDS, (frame_index / fps) if frame_index else estimated_duration)
    return {
        "status": "complete",
        "model_status": "trained" if get_torch_model() is not None else "pose_rules",
        "model_name": "SquatQualityLSTM" if get_torch_model() is not None else "MediaPipe pose + NumPy technique cues",
        "camera_view": camera_view,
        "duration_seconds": round(duration, 2),
        "frames_analyzed": analyzed_count,
        "reps_detected": len(reps),
        "feedback": feedback_from_frames(frames, reps, camera_view),
    }


@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "ready", "service": "PowerMe Squat Coach", "pytorch_model": "trained" if get_torch_model() else "not-trained"}


@app.post("/api/analyze/squat")
async def analyze_squat(
    video: UploadFile = File(...),
    camera_view: str = Form(default="side"),
) -> dict[str, Any]:
    normalized_view = camera_view.strip().lower()
    if normalized_view not in ("side", "front", "auto"):
        raise HTTPException(status_code=422, detail="Camera view must be side, front, or auto.")
    if video.content_type and not video.content_type.startswith("video/") and video.content_type != "application/octet-stream":
        raise HTTPException(status_code=415, detail="Upload an MP4, MOV, or WebM video.")
    suffix = Path(video.filename or "squat.mp4").suffix.lower()
    if suffix not in (".mp4", ".mov", ".webm", ".m4v"):
        raise HTTPException(status_code=415, detail="Upload an MP4, MOV, or WebM video.")
    total = 0
    try:
        with tempfile.NamedTemporaryFile(suffix=suffix, delete=False) as temporary:
            temp_path = Path(temporary.name)
            while chunk := await video.read(1024 * 1024):
                total += len(chunk)
                if total > MAX_VIDEO_BYTES:
                    raise HTTPException(status_code=413, detail="Squat videos must be 50 MB or smaller.")
                temporary.write(chunk)
        if total == 0:
            raise HTTPException(status_code=400, detail="Choose a squat video to analyze.")
        return analyze_video(temp_path, normalized_view)
    finally:
        await video.close()
        if "temp_path" in locals():
            temp_path.unlink(missing_ok=True)
