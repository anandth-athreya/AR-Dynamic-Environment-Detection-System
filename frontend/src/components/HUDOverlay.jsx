import React, { useEffect, useState } from 'react';

export function HUDOverlay({ payload, theme = 'tactical' }) {
  const [activeHazards, setActiveHazards] = useState([]);
  const [activityState, setActivityState] = useState("Idle");
  const [safetyOverride, setSafetyOverride] = useState(false);

  useEffect(() => {
    if (!payload) return;

    if (payload.hazards) {
      setActiveHazards(payload.hazards);
    }
    
    setActivityState(payload.activity_state || "Idle");
    setSafetyOverride(payload.safety_override || false);
    
    // Stale-data handling: clear hazards if no new payload arrives within ~500ms
    const timeoutId = setTimeout(() => {
      setActiveHazards([]);
    }, 500);

    return () => clearTimeout(timeoutId);
  }, [payload]);

  const overlayStyle = {
    position: 'absolute',
    top: 0,
    left: 0,
    width: '100%',
    height: '100%',
    pointerEvents: 'none', // let clicks pass through to the video
    transition: 'background-color 300ms ease-in-out',
    backgroundColor: safetyOverride ? 'rgba(255, 0, 0, 0.2)' : 'transparent',
    boxShadow: activityState === 'Walking' ? `inset 0 0 100px ${theme === 'medical' ? 'rgba(0, 212, 255, 0.4)' : 'rgba(255, 165, 0, 0.4)'}` : 'none'
  };

  return (
    <div style={overlayStyle}>
      {safetyOverride && (
          <div style={{ position: 'absolute', top: 20, left: '50%', transform: 'translateX(-50%)', backgroundColor: 'red', color: 'white', padding: '10px 20px', fontSize: 24, fontWeight: 'bold', borderRadius: 8, fontFamily: 'sans-serif' }}>
              SAFETY OVERRIDE ACTIVE
          </div>
      )}
      
      {/* SVG Overlay for Polygons */}
      <svg 
        viewBox="0 0 1 1" 
        preserveAspectRatio="none" 
        style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', pointerEvents: 'none' }}
      >
        {activeHazards.map((hazard, index) => {
          const color = theme === 'medical' ? 'rgba(0, 212, 255, 0.9)' : 'rgba(255, 69, 0, 0.9)'; 
          const fillColor = theme === 'medical' ? 'rgba(0, 212, 255, 0.15)' : 'rgba(255, 69, 0, 0.15)';

          let pointsStr = "";
          if (hazard.polygon_normalized && hazard.polygon_normalized.length > 0) {
            pointsStr = hazard.polygon_normalized.map(pt => `${pt[0]},${pt[1]}`).join(' ');
          }

          return (
             <polygon 
               key={`poly-${index}`}
               points={pointsStr}
               fill={fillColor}
               stroke={color}
               strokeWidth="2"
               strokeLinejoin="round"
               strokeLinecap="round"
               vectorEffect="non-scaling-stroke"
               style={{ transition: 'opacity 300ms ease-out' }}
             />
          );
        })}
      </svg>

      {/* HTML Overlay for Text Labels (avoids SVG text stretching) */}
      {activeHazards.map((hazard, index) => {
          const color = theme === 'medical' ? 'rgba(0, 212, 255, 0.9)' : 'rgba(255, 69, 0, 0.9)'; 
          
          let labelX = hazard.bbox_normalized[0];
          let labelY = hazard.bbox_normalized[1];
          
          if (hazard.polygon_normalized && hazard.polygon_normalized.length > 0) {
            // Find the highest point (minimum Y) in the polygon to attach the label
            let minY = 1.0;
            let targetX = 0;
            hazard.polygon_normalized.forEach(pt => {
              if (pt[1] < minY) {
                minY = pt[1];
                targetX = pt[0];
              }
            });
            labelX = targetX;
            labelY = minY;
          }

          return (
            <div 
              key={`label-${index}`}
              style={{
                position: 'absolute',
                left: `${labelX * 100}%`,
                top: `${labelY * 100}%`,
                transform: 'translate(-50%, -100%)', // center above the highest point
                color: '#000',
                backgroundColor: color,
                padding: '2px 8px',
                fontSize: '12px',
                fontWeight: 'bold',
                borderRadius: '12px', // pill shape
                fontFamily: 'monospace',
                textTransform: 'uppercase',
                transition: 'opacity 300ms ease-out',
                willChange: 'left, top'
              }}
            >
              {hazard.label}
            </div>
          );
      })}
    </div>
  );
}
