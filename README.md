# Medical AR HUD System

An intelligent Augmented Reality Heads-Up Display (HUD) utilizing WebSocket streaming and instance segmentation (YOLOv8) to provide real-time situational awareness and medical telemetry.

## Features
- **Zero-Latency Video Pipeline:** Dual-threaded Python backend for MJPEG stream + WebSocket data.
- **Hardware-Aware Layouts:** The React frontend automatically morphs to fit native camera hardware aspect ratios without stretching or scrolling.
- **Smart Avoidance:** The UI elements dodge people and obstacles natively using a normalized coordinate mapping system.
- **Dynamic Themes:** Hot-swappable between Sci-Fi Tactical and Medical/Clinical interfaces.

## Setup Instructions

### 1. Backend (Python/FastAPI)
Navigate to the `backend/` directory:
```bash
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
python main.py
```
*Note: Make sure to drop your YOLOv8 weights (`yolov8n-seg.pt`) in the backend folder!*

### 2. Frontend (React/Vite)
Navigate to the `frontend/` directory:
```bash
npm install
npm run dev
```

### 3. Launching
You can also simply run `start.bat` from the root directory to automatically launch both terminals at once.
