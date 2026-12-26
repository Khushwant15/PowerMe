# PowerMe Squat Coach

Local FastAPI service for squat clip analysis. OpenCV decodes short videos, MediaPipe Pose Landmarker supplies body landmarks, NumPy derives movement features and conservative camera-specific cues, and an optional PyTorch LSTM scores labeled sequences.

## Run locally

Use Python 3.11 or 3.12. From this folder:

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
python -m uvicorn app.main:app --host 127.0.0.1 --port 8001
```

The first analysis downloads MediaPipe's `pose_landmarker_lite.task` into `models/`. To keep the model elsewhere or skip that download, set `MEDIAPIPE_MODEL_PATH` to an existing task file. PowerMe forwards the signed-in user's clip from Spring Boot to this local service at `http://localhost:8001`; the service deletes its temporary video after analysis.

## Train the optional PyTorch model

The repository does not contain a coach-labeled squat dataset, so no trained weights are bundled. The default feedback is transparent pose-rule feedback. Training needs coach-reviewed sequences extracted into an `.npz` archive with:

- `X`: float values shaped `(samples, frames, 5)`, with features in this order: knee angle / 180, hip-minus-knee vertical position × 3, torso lean / 90, knee-to-ankle center offset × 10, and left/right knee-angle difference / 90.
- `y`: binary labels shaped `(samples, 3)`: depth needs review, knee tracking needs review, torso position needs review.

For an end-to-end local dataset build, put consented clips (up to 20 seconds each) in a folder and create a CSV with columns `video,camera_view,depth_needs_review,knee_tracking_needs_review,torso_position_needs_review`. Use `side` or `front` for camera view and coach-reviewed `0`/`1` labels. Leave a label blank when that camera angle cannot assess it. Then run from this folder:

```powershell
python -m training.build_dataset --videos path\to\clips --labels path\to\labels.csv --output data\labeled_squat_sequences.npz
python -m training.train data\labeled_squat_sequences.npz --output models\squat_quality.pt
```

To load a checkpoint in the API, set `SQUAT_MODEL_PATH` to the resulting file and restart the service. Keep athlete consent and camera-view labels with the dataset; split evaluation data by athlete to avoid leakage. The starter trainer is not a substitute for a held-out evaluation before using learned cues.

The pose cues are training aids. A single 2D camera cannot reliably judge every joint, bar path, balance, or competition depth.
