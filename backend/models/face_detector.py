import cv2

class FaceDetector:
    def __init__(self, min_detection_confidence=0.5):
        """
        Wrapper around OpenCV's built-in Haar Cascade Face Detection.
        This provides robust, fast face detection without relying on MediaPipe,
        which has compatibility issues on newer Python versions.
        """
        cascade_path = cv2.data.haarcascades + 'haarcascade_frontalface_default.xml'
        self.face_cascade = cv2.CascadeClassifier(cascade_path)
        
    def detect(self, frame):
        """
        Run inference on a single frame.
        Returns a list of dictionaries with normalized bounding boxes (0-1).
        """
        gray_frame = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)
        
        # Downscale by 50% for significantly faster CPU processing
        small_gray = cv2.resize(gray_frame, (0, 0), fx=0.5, fy=0.5)
        
        # Detect faces on the smaller frame
        faces_rects = self.face_cascade.detectMultiScale(
            small_gray, 
            scaleFactor=1.1, 
            minNeighbors=4, 
            minSize=(15, 15)
        )
        
        faces = []
        h, w = frame.shape[:2]
        
        for (x, y, box_w, box_h) in faces_rects:
            # Scale coordinates back up to original resolution
            x *= 2
            y *= 2
            box_w *= 2
            box_h *= 2
            
            x1 = x / w
            y1 = y / h
            x2 = (x + box_w) / w
            y2 = (y + box_h) / h
            
            faces.append({
                "label": "face",
                "bbox_normalized": [x1, y1, x2, y2],
                "confidence": 0.95  # Haar cascade doesn't output confidence directly
            })
            
        return faces

