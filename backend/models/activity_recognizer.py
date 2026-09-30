import time

class ActivityRecognizer:
    def __init__(self, state_duration=10):
        """
        Mock Activity Recognizer.
        Cycles through the specified states every `state_duration` seconds
        to allow frontend layout engine testing.
        """
        self.states = ["Idle", "Walking", "Conversing", "Manipulating"]
        self.start_time = time.time()
        self.state_duration = state_duration 
        
    def get_state(self):
        """
        Returns the current simulated activity state.
        """
        elapsed = time.time() - self.start_time
        index = int((elapsed // self.state_duration) % len(self.states))
        return self.states[index]

    def get_safety_override(self):
        """
        Simulates LiDAR safety bypass flag (True if an object is too close).
        We'll keep it False by default for the demo unless requested.
        """
        return False
