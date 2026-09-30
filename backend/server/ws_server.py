import asyncio
from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.responses import StreamingResponse
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager

class SharedState:
    def __init__(self):
        self._latest_frame_bytes = None
        self._latest_payload = None
        self._loop = None
        self._new_frame_event = None
        self._new_payload_event = None

    def get_frame_event(self):
        if self._new_frame_event is None:
            self._new_frame_event = asyncio.Event()
        return self._new_frame_event

    def get_payload_event(self):
        if self._new_payload_event is None:
            self._new_payload_event = asyncio.Event()
        return self._new_payload_event

    def update_frame(self, frame_bytes):
        self._latest_frame_bytes = frame_bytes
        if self._loop and self._new_frame_event:
            self._loop.call_soon_threadsafe(self._new_frame_event.set)

    def update_payload(self, payload):
        self._latest_payload = payload
        if self._loop and self._new_payload_event:
            self._loop.call_soon_threadsafe(self._new_payload_event.set)

# Global shared state instance
state = SharedState()

@asynccontextmanager
async def lifespan(application: FastAPI):
    """Launch the detection pipeline when the FastAPI server starts."""
    try:
        state._loop = asyncio.get_running_loop()
    except RuntimeError:
        pass
    from main import start_pipeline
    start_pipeline()
    yield
    # Could add cleanup logic here if necessary

# Why FastAPI over raw `websockets`:
# Phase 2/3 will need REST endpoints for config/health checks. FastAPI gives us
# WebSocket + REST + automatic OpenAPI docs in one server. Worth the minor dependency.
app = FastAPI(lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket):
    """
    WebSocket endpoint for broadcasting hazard data to clients.
    """
    await websocket.accept()
    last_sent_frame_id = -1
    event = state.get_payload_event()
    try:
        while True:
            await event.wait()
            event.clear()
            payload = state._latest_payload
            # Only send if we have a new frame
            if payload and payload.get("frame_id") != last_sent_frame_id:
                await websocket.send_json(payload)
                last_sent_frame_id = payload["frame_id"]
    except WebSocketDisconnect:
        print("[WS] Client disconnected")
    except Exception as e:
        print(f"[WS] Error: {e}")

async def video_generator():
    """Generator for the MJPEG stream"""
    event = state.get_frame_event()
    while True:
        await event.wait()
        event.clear()
        frame_bytes = state._latest_frame_bytes
        if frame_bytes:
            yield (b'--frame\r\n'
                   b'Content-Type: image/jpeg\r\n\r\n' + frame_bytes + b'\r\n')

@app.get("/video_feed")
async def video_feed():
    """
    Why MJPEG instead of WebRTC for now:
    It perfectly syncs the visual frames with the inference since they originate
    from the exact same capture loop. Very low complexity for Phase 1.
    """
    return StreamingResponse(video_generator(), media_type="multipart/x-mixed-replace; boundary=frame")
