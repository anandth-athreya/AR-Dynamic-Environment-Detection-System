import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Heart, Droplet, Thermometer, Activity, Focus, Brain, Cpu, Wifi, Compass, BatteryCharging } from 'lucide-react';

// Assumed screen size for normalized bounding box conversion
const SCREEN_W = 1280;
const SCREEN_H = 720;

function DraggableWidget({ id, children, initialX, initialY, forceOffset, onPositionChange, ...props }) {
  const [basePosition, setBasePosition] = useState({ x: initialX, y: initialY });
  const [isDragging, setIsDragging] = useState(false);
  const dragRef = useRef(null);
  const widgetRef = useRef(null);

  // Report BASE position and size changes to parent so collision checks happen against where it wants to be
  useEffect(() => {
    if (widgetRef.current) {
      const rect = widgetRef.current.getBoundingClientRect();
      onPositionChange(id, { 
        x: basePosition.x, 
        y: basePosition.y, 
        w: rect.width || 200, 
        h: rect.height || 100 
      });
    }
  }, [basePosition, id, onPositionChange]);

  const handlePointerDown = (e) => {
    setIsDragging(true);
    dragRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      initialX: basePosition.x,
      initialY: basePosition.y
    };
    e.target.setPointerCapture(e.pointerId);
  };
  
  const handlePointerMove = (e) => {
    if (!isDragging) return;
    const dx = e.clientX - dragRef.current.startX;
    const dy = e.clientY - dragRef.current.startY;
    setBasePosition({
      x: dragRef.current.initialX + dx,
      y: dragRef.current.initialY + dy
    });
  };
  
  const handlePointerUp = (e) => {
    setIsDragging(false);
    e.target.releasePointerCapture(e.pointerId);
  };

  const currentX = basePosition.x + (forceOffset ? forceOffset.x : 0);
  const currentY = basePosition.y + (forceOffset ? forceOffset.y : 0);

  return (
    <div
      ref={widgetRef}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      style={{
        position: 'absolute',
        left: 0,
        top: 0,
        transform: `translate(${currentX}px, ${currentY}px) scale(${isDragging ? 1.05 : 1})`,
        cursor: isDragging ? 'grabbing' : 'grab',
        pointerEvents: 'auto',
        transition: isDragging ? 'none' : 'transform 300ms cubic-bezier(0.25, 0.1, 0.25, 1)',
        ...props.style
      }}
    >
      {children}
    </div>
  );
}

export function StaticARHUD({ payload, theme = 'tactical' }) {
  const [time, setTime] = useState(new Date());
  const widgetRects = useRef({});
  const [forceOffsets, setForceOffsets] = useState({});

  useEffect(() => {
    const interval = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(interval);
  }, []);

  const handlePositionChange = useCallback((id, rect) => {
    widgetRects.current[id] = rect;
  }, []);

  // Collision Avoidance Engine (Temporary Dodging)
  useEffect(() => {
    if (!payload?.hazards) return;
    
    let newForceOffsets = {};

    // Convert hazards to screen pixels
    const obstacles = payload.hazards.map(h => {
      const [x1, y1, x2, y2] = h.bbox_normalized;
      return {
        left: x1 * SCREEN_W,
        top: y1 * SCREEN_H,
        right: x2 * SCREEN_W,
        bottom: y2 * SCREEN_H
      };
    });

    Object.entries(widgetRects.current).forEach(([id, wRect]) => {
      const wLeft = wRect.x;
      const wRight = wRect.x + wRect.w;
      const wTop = wRect.y;
      const wBottom = wRect.y + wRect.h;

      let overlap = false;
      for (const obs of obstacles) {
        // AABB Intersection check
        if (wLeft < obs.right && wRight > obs.left && wTop < obs.bottom && wBottom > obs.top) {
          overlap = true;
          
          // Calculate escape vectors (how far to move to stop colliding)
          const pushLeft = obs.left - wRight - 20; // 20px padding
          const pushRight = obs.right - wLeft + 20;
          const pushTop = obs.top - wBottom - 20;
          const pushBottom = obs.bottom - wTop + 20;

          // Find the smallest push vector to minimize visual jump
          const escapes = [
            { axis: 'x', val: pushLeft, abs: Math.abs(pushLeft) },
            { axis: 'x', val: pushRight, abs: Math.abs(pushRight) },
            { axis: 'y', val: pushTop, abs: Math.abs(pushTop) },
            { axis: 'y', val: pushBottom, abs: Math.abs(pushBottom) }
          ];
          
          escapes.sort((a, b) => a.abs - b.abs);
          const bestEscape = escapes[0];

          newForceOffsets[id] = {
            x: bestEscape.axis === 'x' ? bestEscape.val : 0,
            y: bestEscape.axis === 'y' ? bestEscape.val : 0
          };
          break;
        }
      }
      
      if (!overlap) {
        // Return to normal position if no obstacle is present
        newForceOffsets[id] = { x: 0, y: 0 };
      }
    });

    setForceOffsets(newForceOffsets);
  }, [payload?.hazards]);

  const activityState = payload?.activity_state || "Idle";
  const persons = (payload?.hazards || []).filter(h => h.label === 'person');
  const vlmInsight = payload?.vlm_insight || "Initializing VLM...";
  
  // Layout Engine: Base coordinates
  let layoutCoords = {
    sys: { x: 20, y: 20 },
    time: { x: 1100, y: 20 },
    env: { x: 20, y: 600 },
    comm: { x: 1100, y: 600 },
    ai: { x: 500, y: 20 }, // Top Center
    opacity: 1.0
  };

  if (activityState === 'Walking') {
    // Shift extreme peripheral
    layoutCoords = {
      sys: { x: 5, y: 20 },
      time: { x: 1120, y: 20 },
      env: { x: 5, y: 620 },
      comm: { x: 1120, y: 620 },
      ai: { x: 500, y: 5 },
      opacity: 0.7
    };
  } else if (activityState === 'Conversing') {
    // If a person is near, expand UI slightly outwards to clear the center zone
    let offset = persons.length > 0 ? 30 : 0;
    layoutCoords = {
      sys: { x: 20 - offset, y: 20 - offset },
      time: { x: 1100 + offset, y: 20 - offset },
      env: { x: 20 - offset, y: 600 + offset },
      comm: { x: 1100 + offset, y: 600 + offset },
      ai: { x: 500, y: 20 - offset },
      opacity: 0.9
    };
  } else if (activityState === 'Manipulating') {
    // Dim the HUD entirely when hands are busy
    layoutCoords.opacity = 0.3;
  }

  const isMed = theme === 'medical';

  // Catchy Neon Glassmorphism HUD Style
  const commonStyle = {
    color: '#fff', 
    fontFamily: 'Outfit, sans-serif',
    backgroundColor: isMed ? 'rgba(0, 15, 30, 0.65)' : 'rgba(15, 5, 0, 0.65)',
    backdropFilter: 'blur(16px)',
    WebkitBackdropFilter: 'blur(16px)',
    border: `1px solid ${isMed ? 'rgba(0, 212, 255, 0.6)' : 'rgba(255, 69, 0, 0.6)'}`,
    boxShadow: `0 8px 32px rgba(0, 0, 0, 0.8), inset 0 0 15px ${isMed ? 'rgba(0, 212, 255, 0.2)' : 'rgba(255, 69, 0, 0.2)'}, 0 0 10px ${isMed ? 'rgba(0, 212, 255, 0.3)' : 'rgba(255, 69, 0, 0.3)'}`,
    borderRadius: '12px',
    padding: '12px 16px',
    fontSize: '14px',
    lineHeight: '1.5',
    userSelect: 'none',
    display: 'flex',
    flexDirection: 'column',
    gap: '6px',
    minWidth: '160px',
    textShadow: '0 0 4px rgba(255, 255, 255, 0.5)'
  };

  const rowStyle = {
    display: 'flex',
    alignItems: 'center',
    gap: '8px'
  };

  return (
    <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', pointerEvents: 'none', zIndex: 10, opacity: layoutCoords.opacity, transition: 'opacity 300ms ease' }}>
      
      {/* Top Center - AI Insights (Gemini) */}
      <DraggableWidget id="ai" initialX={layoutCoords.ai.x} initialY={layoutCoords.ai.y} forceOffset={forceOffsets['ai']} onPositionChange={handlePositionChange}>
        <div style={{ ...commonStyle, minWidth: '280px', maxWidth: '350px', textAlign: 'center' }}>
          <div style={{ ...rowStyle, justifyContent: 'center', fontWeight: 800, fontSize: '14px', color: '#fff' }}>
            <Brain size={16} color="#b026ff" /> {isMed ? 'CLINICAL AI INSIGHT' : 'TACTICAL INSIGHT'}
          </div>
          <div style={{ fontStyle: 'italic', color: '#ccc', fontSize: '13px' }}>
            "{vlmInsight}"
          </div>
        </div>
      </DraggableWidget>

      {/* Top Left - System Status */}
      <DraggableWidget id="sys" initialX={layoutCoords.sys.x} initialY={layoutCoords.sys.y} forceOffset={forceOffsets['sys']} onPositionChange={handlePositionChange}>
        <div style={commonStyle}>
          <div style={{ ...rowStyle, fontWeight: 800, fontSize: '16px', borderBottom: `1px solid ${isMed ? 'rgba(0,212,255,0.2)' : 'rgba(255,69,0,0.2)'}`, paddingBottom: '4px', marginBottom: '4px' }}>
            {isMed ? <Heart size={18} color="#ff3366" /> : <Cpu size={18} color="#ff4500" />} {isMed ? 'PATIENT VITALS' : 'SYSTEM CORE'}
          </div>
          {isMed ? (
            <>
              <div style={rowStyle}><Activity size={14} color="#00d4ff" /> HR: 72 BPM (NORMAL)</div>
              <div style={rowStyle}><Activity size={14} color="#00d4ff" /> BP: 120/80 mmHg</div>
            </>
          ) : (
            <>
              <div style={rowStyle}><Activity size={14} color="#ff4500" /> STATUS: ONLINE</div>
              <div style={rowStyle}><Cpu size={14} color="#ff4500" /> MEM: 32% UTIL</div>
            </>
          )}
        </div>
      </DraggableWidget>

      {/* Top Right - Time and Battery */}
      <DraggableWidget id="time" initialX={layoutCoords.time.x} initialY={layoutCoords.time.y} forceOffset={forceOffsets['time']} onPositionChange={handlePositionChange}>
        <div style={{ ...commonStyle, alignItems: 'flex-end' }}>
          <div style={{ fontSize: '24px', fontWeight: 800, letterSpacing: '1px', color: isMed ? '#00d4ff' : '#fff' }}>
            {time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
          </div>
          {isMed ? (
            <div style={{ fontSize: '12px', color: '#888' }}>SURGICAL TIMER: 01:24:10</div>
          ) : (
            <div style={rowStyle}>87% <BatteryCharging size={16} color="#ff4500" /></div>
          )}
        </div>
      </DraggableWidget>

      {/* Bottom Left - Environmental */}
      <DraggableWidget id="env" initialX={layoutCoords.env.x} initialY={layoutCoords.env.y} forceOffset={forceOffsets['env']} onPositionChange={handlePositionChange}>
        <div style={commonStyle}>
          {isMed ? (
            <>
              <div style={rowStyle}><Activity size={14} color="#00d4ff" /> SpO2: 98% (STABLE)</div>
              <div style={rowStyle}><Thermometer size={14} color="#00d4ff" /> TEMP: 98.6°F</div>
            </>
          ) : (
            <>
              <div style={rowStyle}><Compass size={14} color="#ff4500" /> ALT: 12.4m | HDG: 145°</div>
              <div style={rowStyle}><Thermometer size={14} color="#ff4500" /> TEMP: 22°C (STABLE)</div>
            </>
          )}
        </div>
      </DraggableWidget>
      
      {/* Bottom Right - Comm Link */}
      <DraggableWidget id="comm" initialX={layoutCoords.comm.x} initialY={layoutCoords.comm.y} forceOffset={forceOffsets['comm']} onPositionChange={handlePositionChange}>
        <div style={{ ...commonStyle, alignItems: 'flex-end' }}>
          {isMed ? (
            <>
              <div style={{ ...rowStyle, color: '#fff', fontWeight: 600 }}><Droplet size={16} color="#00d4ff" /> IV DRIP RATE</div>
              <div style={{ fontSize: '12px', color: '#888' }}>Saline: 60 mL/hr</div>
            </>
          ) : (
            <>
              <div style={{ ...rowStyle, color: '#fff', fontWeight: 600 }}><Wifi size={16} color="#0f0" /> UPLINK: 45 Mbps</div>
              <div style={{ fontSize: '12px', color: '#888' }}>LATENCY: 12ms</div>
            </>
          )}
        </div>
      </DraggableWidget>

      {/* Center Reticle */}
      <div style={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          width: '80px',
          height: '80px',
          pointerEvents: 'none',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center'
      }}>
          <Focus size={40} color={isMed ? "rgba(0, 212, 255, 0.4)" : "rgba(255, 69, 0, 0.4)"} strokeWidth={1} style={{ animation: 'spin 10s linear infinite' }} />
          <div style={{ position: 'absolute', width: 4, height: 4, backgroundColor: isMed ? 'rgba(0, 212, 255, 0.9)' : 'rgba(255, 69, 0, 0.9)', borderRadius: '50%' }}></div>
          <style>
            {`
              @keyframes spin { 100% { transform: rotate(360deg); } }
            `}
          </style>
      </div>
    </div>
  );
}
