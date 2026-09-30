import os
from ultralytics import YOLO

class HazardDetector:
    def __init__(self, confidence_threshold=0.5, hazard_classes=None):
        """
        Thin wrapper around Ultralytics YOLOv8n-seg for hazard instance segmentation.
        Loads model once at initialization.
        """
        # Load the model only once. We assume yolov8n-seg.pt is in the backend root directory.
        model_path = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "yolov8n-seg.pt")
        if not os.path.exists(model_path):
            model_path = "yolov8n-seg.pt" # ultralytics will download to current dir if missing
            
        self.model = YOLO(model_path)
        self.confidence_threshold = confidence_threshold
        self.hazard_classes = hazard_classes or []
        
        # Mapping COCO names to IDs for filtering
        self.names = self.model.names
        self.target_class_ids = [
            k for k, v in self.names.items() if v in self.hazard_classes
        ]

    def detect(self, frame):
        """
        Run inference on a single frame.
        Returns a list of dictionaries with normalized polygon points and bounding boxes.
        """
        # Run inference at lower resolution (320px) for massive CPU speedup
        results = self.model(
            frame, 
            verbose=False, 
            conf=self.confidence_threshold, 
            classes=self.target_class_ids if self.target_class_ids else None,
            imgsz=320
        )
        
        hazards = []
        if not results:
            return hazards
            
        result = results[0]
        
        # Check if masks exist
        if result.masks is None or result.boxes is None:
            return hazards
            
        boxes = result.boxes
        masks_xyn = result.masks.xyn
        
        for i, box in enumerate(boxes):
            # normalized coordinates [x1, y1, x2, y2] between 0 and 1
            x1, y1, x2, y2 = box.xyxyn[0].tolist() 
            conf = float(box.conf[0])
            cls_id = int(box.cls[0])
            label = self.names[cls_id]
            
            # Extract polygon points and stabilize them using approxPolyDP
            polygon = masks_xyn[i]
            if len(polygon) > 0:
                import cv2
                import numpy as np
                poly_pts = np.array(polygon, dtype=np.float32)
                epsilon = 0.01 * cv2.arcLength(poly_pts, True)
                approx_poly = cv2.approxPolyDP(poly_pts, epsilon, True)
                
                # Flatten the approx_poly back to a list of [x, y]
                stable_poly = [pt[0].tolist() for pt in approx_poly]
                
                hazards.append({
                    "label": label,
                    "bbox_normalized": [x1, y1, x2, y2],
                    "polygon_normalized": stable_poly,
                    "confidence": conf
                })
            
        return hazards
