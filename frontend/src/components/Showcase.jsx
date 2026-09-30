import React from 'react';
import { Eye, ShieldAlert, Zap, Box, Layers, Activity } from 'lucide-react';

export function Showcase({ onLaunch }) {
  return (
    <div style={{
      width: '100%',
      minHeight: '100vh',
      background: 'radial-gradient(circle at 50% 0%, #1a0b2e 0%, #050505 60%)',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      padding: '4rem 2rem',
      position: 'relative',
      overflow: 'hidden'
    }}>
      {/* Background ambient orbs */}
      <div style={{
        position: 'absolute', top: '-10%', left: '-10%', width: '40vw', height: '40vw',
        background: 'radial-gradient(circle, rgba(176, 38, 255, 0.15) 0%, transparent 70%)',
        filter: 'blur(60px)', zIndex: 0
      }} />
      <div style={{
        position: 'absolute', bottom: '-20%', right: '-10%', width: '50vw', height: '50vw',
        background: 'radial-gradient(circle, rgba(255, 69, 0, 0.1) 0%, transparent 70%)',
        filter: 'blur(80px)', zIndex: 0
      }} />

      {/* Hero Section */}
      <div style={{ zIndex: 1, textAlign: 'center', maxWidth: '1000px', marginBottom: '6rem' }}>
        <div style={{ 
          display: 'inline-block', padding: '8px 16px', borderRadius: '100px', 
          border: '1px solid rgba(255,69,0,0.3)', background: 'rgba(255,69,0,0.05)',
          color: '#ff4500', fontWeight: 600, fontSize: '0.9rem', marginBottom: '2rem',
          letterSpacing: '2px', textTransform: 'uppercase'
        }}>
          Project Antigravity
        </div>
        
        <h1 style={{ 
          fontSize: 'clamp(4rem, 8vw, 8rem)', 
          fontWeight: 900, 
          lineHeight: 1.1,
          margin: '0 0 2rem 0',
          letterSpacing: '-0.04em'
        }}>
          Experience <span className="text-gradient">AR Vision.</span>
        </h1>
        
        <p style={{ 
          fontSize: '1.25rem', color: '#a0a0a0', maxWidth: '600px', margin: '0 auto 3rem auto',
          lineHeight: 1.6, fontWeight: 300
        }}>
          A real-time situational awareness Heads-Up Display. Powered by YOLOv8 Instance Segmentation and blazing-fast WebSockets.
        </p>
        
        <button 
          onClick={onLaunch}
          className="glass-card"
          style={{
            padding: '1.25rem 3rem',
            fontSize: '1.2rem',
            fontWeight: 800,
            color: '#fff',
            cursor: 'pointer',
            border: '1px solid rgba(255, 69, 0, 0.4)',
            background: 'linear-gradient(90deg, rgba(255, 69, 0, 0.1) 0%, rgba(176, 38, 255, 0.1) 100%)',
            animation: 'pulse-glow 3s infinite',
            textTransform: 'uppercase',
            letterSpacing: '1px',
            transition: 'transform 0.2s ease'
          }}
          onMouseOver={(e) => e.currentTarget.style.transform = 'scale(1.05)'}
          onMouseOut={(e) => e.currentTarget.style.transform = 'scale(1)'}
        >
          Launch AR HUD 🚀
        </button>
      </div>

      {/* Features Grid */}
      <div style={{ zIndex: 1, width: '100%', maxWidth: '1200px', marginBottom: '8rem' }}>
        <h2 style={{ fontSize: '2.5rem', textAlign: 'center', marginBottom: '4rem', fontWeight: 800 }}>
          Core Capabilities
        </h2>
        
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
          gap: '2rem'
        }}>
          <FeatureCard 
            icon={<Eye size={32} color="#ff4500" />}
            title="Instance Segmentation"
            desc="Moving beyond bounding boxes. AR Vision traces the exact silhouette of humans and objects using YOLOv8-seg models."
          />
          <FeatureCard 
            icon={<ShieldAlert size={32} color="#b026ff" />}
            title="Collision Avoidance"
            desc="The intelligent layout engine automatically shifts UI elements away from approaching hazards or people in conversation."
          />
          <FeatureCard 
            icon={<Zap size={32} color="#f0f" />}
            title="Ultra-Low Latency"
            desc="Dual-threaded Python backend streams MJPEG video while WebSockets broadcast AI payloads concurrently for zero UI blocking."
          />
        </div>
      </div>

      {/* Architecture / How it Works */}
      <div style={{ zIndex: 1, width: '100%', maxWidth: '1000px', textAlign: 'center', paddingBottom: '4rem' }}>
         <h2 style={{ fontSize: '2.5rem', marginBottom: '3rem', fontWeight: 800 }}>
          The Architecture
        </h2>
        <div className="glass-card" style={{ padding: '3rem', display: 'flex', flexDirection: 'column', gap: '2rem', textAlign: 'left' }}>
          
          <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
            <div style={{ padding: '1rem', background: 'rgba(255,255,255,0.05)', borderRadius: '16px' }}>
              <Activity size={32} color="#ff4500"/>
            </div>
            <div>
              <h3 style={{ margin: '0 0 0.5rem 0', fontSize: '1.2rem' }}>1. Hardware Capture</h3>
              <p style={{ margin: 0, color: '#888' }}>OpenCV reads camera frames at 30 FPS on a dedicated background thread.</p>
            </div>
          </div>

          <div style={{ width: '2px', height: '30px', background: 'linear-gradient(to bottom, #ff4500, #b026ff)', marginLeft: '32px' }} />

          <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
            <div style={{ padding: '1rem', background: 'rgba(255,255,255,0.05)', borderRadius: '16px' }}>
              <Layers size={32} color="#b026ff"/>
            </div>
            <div>
              <h3 style={{ margin: '0 0 0.5rem 0', fontSize: '1.2rem' }}>2. AI Inference Engine</h3>
              <p style={{ margin: 0, color: '#888' }}>Frames are pulled and processed by Ultralytics YOLOv8 for instance segmentation, with polygon decimation to save bandwidth.</p>
            </div>
          </div>

          <div style={{ width: '2px', height: '30px', background: 'linear-gradient(to bottom, #b026ff, #f0f)', marginLeft: '32px' }} />

          <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
            <div style={{ padding: '1rem', background: 'rgba(255,255,255,0.05)', borderRadius: '16px' }}>
              <Box size={32} color="#f0f"/>
            </div>
            <div>
              <h3 style={{ margin: '0 0 0.5rem 0', fontSize: '1.2rem' }}>3. React Renderer</h3>
              <p style={{ margin: 0, color: '#888' }}>The frontend receives the MJPEG stream and WebSocket payloads, drawing hardware-accelerated SVG outliners in real-time.</p>
            </div>
          </div>

        </div>
      </div>
      
    </div>
  );
}

function FeatureCard({ icon, title, desc }) {
  return (
    <div className="glass-card" style={{ 
      padding: '2.5rem 2rem', 
      animation: 'float 6s ease-in-out infinite',
      animationDelay: `${Math.random() * 2}s`
    }}>
      <div style={{ marginBottom: '1.5rem' }}>
        {icon}
      </div>
      <h3 style={{ margin: '0 0 1rem 0', fontSize: '1.5rem', fontWeight: 600 }}>{title}</h3>
      <p style={{ margin: 0, color: '#888', lineHeight: 1.6 }}>{desc}</p>
    </div>
  );
}
