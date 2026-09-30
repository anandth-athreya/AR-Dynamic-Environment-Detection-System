import React, { useState } from 'react';
import { Terminal, ChevronDown, ChevronUp } from 'lucide-react';

export function DebugPanel({ payload, isConnected }) {
  const [isOpen, setIsOpen] = useState(false);

  if (!payload) {
    return (
      <div style={collapsedStyle}>
        <Terminal size={14} color="#ff4500" />
        <span style={{ marginLeft: 8 }}>{isConnected ? 'WAITING FOR DATA...' : 'DISCONNECTED'}</span>
      </div>
    );
  }

  return (
    <div style={isOpen ? expandedStyle : collapsedStyle}>
      {/* Header / Toggle */}
      <div 
        style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer', pointerEvents: 'auto' }}
        onClick={() => setIsOpen(!isOpen)}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Terminal size={14} color="#ff4500" />
          <strong style={{ letterSpacing: '1px' }}>DEBUG TERMINAL</strong>
        </div>
        {isOpen ? <ChevronDown size={14} /> : <ChevronUp size={14} />}
      </div>
      
      {/* Expanded Content */}
      {isOpen && (
        <div style={{ marginTop: '12px', borderTop: '1px solid rgba(255, 69, 0, 0.2)', paddingTop: '12px' }}>
          <div style={{ marginBottom: '8px', color: '#ccc' }}>
            <strong>Status:</strong> {isConnected ? '🟢 ONLINE' : '🔴 OFFLINE'}<br/>
            <strong>FPS:</strong> {payload.fps}<br/>
            <strong>Hazards:</strong> {payload.hazards ? payload.hazards.length : 0}
          </div>
          <div style={{ fontSize: '10px', overflow: 'hidden' }}>
            <strong style={{ color: '#ff4500' }}>RAW PAYLOAD:</strong>
            <pre style={{ margin: '4px 0 0 0', whiteSpace: 'pre-wrap', color: '#888', maxHeight: '150px', overflowY: 'auto' }}>
              {JSON.stringify(payload, null, 2)}
            </pre>
          </div>
        </div>
      )}
    </div>
  );
}

const baseStyle = {
  position: 'absolute',
  top: '20px',
  right: '20px',
  backgroundColor: 'rgba(255, 255, 255, 0.03)',
  backdropFilter: 'blur(12px)',
  WebkitBackdropFilter: 'blur(12px)',
  border: '1px solid rgba(255, 69, 0, 0.2)',
  boxShadow: '0 4px 30px rgba(0, 0, 0, 0.5)',
  color: '#fff',
  fontFamily: 'Outfit, monospace',
  fontSize: '12px',
  borderRadius: '12px',
  transition: 'all 0.3s ease',
  pointerEvents: 'auto' // so it can be clicked
};

const collapsedStyle = {
  ...baseStyle,
  padding: '8px 12px',
  display: 'flex',
  alignItems: 'center',
  cursor: 'pointer'
};

const expandedStyle = {
  ...baseStyle,
  width: '300px',
  padding: '16px',
};
