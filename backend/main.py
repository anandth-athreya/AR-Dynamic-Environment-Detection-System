import cv2
import time
import yaml
import threading
from collections import deque
import uvicorn
from server.ws_server import app, state
from models.detector import HazardDetector
from models.face_detector import FaceDetector
from models.activity_recognizer import ActivityRecognizer
from models.vlm_analyzer import VLMAnalyzer

# Shared frame queue between capture and inference threads
frame_queue = deque(maxlen=1)

def load_config():
    with open("config.yaml", "r") as f:
        return yaml.safe_load(f)

def capture_loop():
    """
    Reads frames at the camera's native speed (~30 FPS) and updates the MJPEG stream.
    """
    config = load_config()
    video_source = config.get("video_source", 0)
    if str(video_source).isdigit():
        video_source = int(video_source)
        
    import os
    if os.name == 'nt' and isinstance(video_source, int):
        cap = cv2.VideoCapture(video_source, cv2.CAP_DSHOW)
    else:
        cap = cv2.VideoCapture(video_source)
        
    print(f"[Main] Starting capture from source: {video_source}")
    
    try:
        while True:
            ret, frame = cap.read()
            if not ret:
                print("[Main] Failed to read from camera. Retrying...")
                time.sleep(1)
                if os.name == 'nt' and isinstance(video_source, int):
                    cap = cv2.VideoCapture(video_source, cv2.CAP_DSHOW)
                else:
                    cap = cv2.VideoCapture(video_source)
                continue
                
            frame_queue.append(frame)
            
            # Encode frame for MJPEG stream.
            _, buffer = cv2.imencode('.jpg', frame, [cv2.IMWRITE_JPEG_QUALITY, 80])
            state.update_frame(buffer.tobytes())
            
    except Exception as e:
        print(f"[Main] Capture loop error: {e}")
    finally:
        cap.release()

def inference_loop():
    """
    Consumes frames from the queue and runs heavy inference.
    """
    config = load_config()
    
    detector = HazardDetector(
        confidence_threshold=config.get("confidence_threshold", 0.5),
        hazard_classes=config.get("hazard_classes", [])
    )
    activity_recognizer = ActivityRecognizer(state_duration=10)
    vlm = VLMAnalyzer(
        api_key=config.get("gemini_api_key"),
        interval=5.0
    )
    
    throttle_n = config.get("inference_throttle_n", 3) # ensure it pulls 3 if config fails
    
    frame_id = 0
    fps_history = deque(maxlen=30)
    last_time = time.time()
    
    while True:
        if not frame_queue:
            time.sleep(0.01)
            continue
            
        latest_frame = frame_queue[-1]
        frame_id += 1
        
        if frame_id % throttle_n == 0:
            current_time = time.time()
            
            # Run YOLO segmentation
            hazards = detector.detect(latest_frame)
            
            # Trigger asynchronous VLM analysis
            vlm.analyze_frame_async(latest_frame, current_time)
            
            all_detections = hazards
            activity_state = activity_recognizer.get_state()
            safety_override = activity_recognizer.get_safety_override()
            vlm_insight = vlm.get_insight()
            
            time_diff = current_time - last_time
            fps = 1.0 / time_diff if time_diff > 0 else 0
            fps_history.append(fps)
            avg_fps = sum(fps_history) / len(fps_history)
            last_time = current_time
            
            h, w = latest_frame.shape[:2]
            
            payload = {
                "frame_id": frame_id,
                "timestamp": current_time,
                "source_resolution": [w, h],
                "hazards": all_detections,
                "activity_state": activity_state,
                "safety_override": safety_override,
                "vlm_insight": vlm_insight,
                "fps": round(avg_fps, 1)
            }
            
            state.update_payload(payload)
            
            if frame_id % 30 == 0:
                print(f"[Main] Inference FPS: {avg_fps:.1f} | Hazards: {len(hazards)}")

def start_pipeline():
    threading.Thread(target=capture_loop, daemon=True).start()
    threading.Thread(target=inference_loop, daemon=True).start()

if __name__ == "__main__":
    print("[Main] Starting server on 0.0.0.0:8765")
    uvicorn.run("server.ws_server:app", host="0.0.0.0", port=8765, log_level="info")
