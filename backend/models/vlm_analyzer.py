import os
import threading
import time
import cv2
from google import genai
from google.genai import types

class VLMAnalyzer:
    def __init__(self, api_key=None, interval=5.0):
        # Fallback to environment variable if not passed
        self.api_key = api_key or os.environ.get("GEMINI_API_KEY")
        self.interval = interval
        
        try:
            self.client = genai.Client(api_key=self.api_key) if self.api_key else None
        except Exception as e:
            print(f"[VLM] Failed to initialize client: {e}")
            self.client = None

        if self.client:
            self.latest_insight = "Awaiting AI Analysis..."
        else:
            self.latest_insight = "VLM OFFLINE (Missing GEMINI_API_KEY)"
            
        self.is_analyzing = False
        self.last_analysis_time = 0

    def analyze_frame_async(self, frame, current_time):
        """Non-blocking call to trigger VLM analysis if interval has passed."""
        if not self.client:
            return
            
        if self.is_analyzing or (current_time - self.last_analysis_time < self.interval):
            return

        self.is_analyzing = True
        self.last_analysis_time = current_time
        
        # Clone frame to avoid thread race conditions on the image buffer
        frame_copy = frame.copy()
        threading.Thread(target=self._run_inference, args=(frame_copy,), daemon=True).start()

    def _run_inference(self, frame):
        try:
            # Resize frame for API speed and cost savings (e.g. 640x360)
            small_frame = cv2.resize(frame, (640, 360))
            _, buffer = cv2.imencode('.jpg', small_frame)
            
            image_part = types.Part.from_bytes(
                data=buffer.tobytes(),
                mime_type='image/jpeg'
            )
            
            response = self.client.models.generate_content(
                model='gemini-3.8-flash',
                contents=[
                    image_part,
                    "Provide a very brief (under 10 words) tactical HUD description of this scene."
                ]
            )
            self.latest_insight = response.text.strip()
            print(f"[VLM] Insight updated: {self.latest_insight}")
        except Exception as e:
            err_msg = str(e).replace('\n', ' ')[:40]
            print(f"[VLM] API Error: {e}")
            self.latest_insight = f"ERR: {err_msg}"
        finally:
            self.is_analyzing = False
            
    def get_insight(self):
        return self.latest_insight
