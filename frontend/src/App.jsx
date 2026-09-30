import React, { useState } from 'react';
import { useWebSocket } from './hooks/useWebSocket';
import { VideoFeed } from './components/VideoFeed';
import { HUDOverlay } from './components/HUDOverlay';
import { StaticARHUD } from './components/StaticARHUD';
import { DebugPanel } from './components/DebugPanel';
import { Showcase } from './components/Showcase';
import { X, Sliders } from 'lucide-react';


// Using localhost:8765 as the backend target since FastAPI runs there
const WS_URL = 'ws://localhost:8765/ws';
const MJPEG_URL = 'http://localhost:8765/video_feed';

function App() {
  const { payload, isConnected } = useWebSocket(WS_URL);
  const [streamId, setStreamId] = React.useState(Date.now());
  const [arModeActive, setArModeActive] = useState(false);
  const [theme, setTheme] = useState('medical');
  const activityState = payload?.activity_state || "Idle";

  // Dynamically calculate aspect ratio from camera hardware
  const camW = payload?.source_resolution?.[0] || 16;
  const camH = payload?.source_resolution?.[1] || 9;
  const dynamicRatio = `${camW}/${camH}`;

  // Only update the stream ID when the connection is (re)established
  React.useEffect(() => {
    if (isConnected) {
      setStreamId(Date.now());
    }
  }, [isConnected]);

  // If AR mode is not active, render the Showcase homepage
  if (!arModeActive) {
    return <Showcase onLaunch={() => setArModeActive(true)} />;
  }

  // Otherwise, render the AR HUD Interface
  return (
    <div style={{
      width: '100%',
      height: '100vh',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      backgroundColor: '#050505',
      padding: '20px',
      boxSizing: 'border-box',
      overflow: 'hidden'
    }}>
      <div style={{ 
        width: '100%', maxWidth: '1280px', display: 'flex', 
        justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px',
        flexShrink: 0
      }}>
        <h1 style={{ color: theme === 'medical' ? '#00d4ff' : '#ff4500', margin: 0, fontFamily: 'Outfit', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '1px' }}>
          {theme === 'medical' ? 'Medical AR HUD' : 'Tactical AR HUD'}
        </h1>
        
        <div style={{ display: 'flex', gap: '12px' }}>
          <button 
            onClick={() => setTheme(theme === 'medical' ? 'tactical' : 'medical')}
            style={{
              display: 'flex', alignItems: 'center', gap: '8px',
              background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.2)',
              color: 'white', padding: '8px 16px', borderRadius: '100px', cursor: 'pointer',
              fontFamily: 'Outfit', fontWeight: 600, transition: 'background 0.2s'
            }}
            onMouseOver={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.2)'}
            onMouseOut={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.1)'}
          >
            <Sliders size={18} /> {theme === 'medical' ? 'Switch to Tactical' : 'Switch to Medical'}
          </button>
        <button 
          onClick={() => setArModeActive(false)}
          style={{
            display: 'flex', alignItems: 'center', gap: '8px',
            background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.2)',
            color: 'white', padding: '8px 16px', borderRadius: '100px', cursor: 'pointer',
            fontFamily: 'Outfit', fontWeight: 600, transition: 'background 0.2s'
          }}
          onMouseOver={(e) => e.currentTarget.style.background = 'rgba(255,0,0,0.2)'}
          onMouseOut={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.1)'}
        >
          <X size={18} /> Close AR
        </button>
        </div>
      </div>

      {/* Container for the video and overlay */}
      <div style={{ 
        position: 'relative', 
        width: '100%',
        maxWidth: '1280px',
        maxHeight: '100%',
        aspectRatio: dynamicRatio,
        backgroundColor: '#000',
        margin: '0 auto',
        border: `1px solid ${theme === 'medical' ? 'rgba(0, 212, 255, 0.3)' : 'rgba(255, 69, 0, 0.3)'}`,
        borderRadius: '16px',
        overflow: 'hidden',
        boxShadow: '0 20px 40px rgba(0,0,0,0.5)'
      }}>
        {/* We append a cache-busting timestamp to the MJPEG URL when connected 
            so the browser reloads the video stream if the backend restarted */}
        <VideoFeed src={isConnected ? `${MJPEG_URL}?t=${streamId}` : ""} width="100%" height="100%" />
        <StaticARHUD payload={payload} theme={theme} />
        <HUDOverlay payload={payload} theme={theme} />
        <DebugPanel payload={payload} isConnected={isConnected} />
      </div>
    </div>
  );
}

export default App;
