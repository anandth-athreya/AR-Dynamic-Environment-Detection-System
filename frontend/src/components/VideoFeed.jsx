import React from 'react';

export function VideoFeed({ src, width, height }) {
  return (
    <img 
      src={src} 
      alt="Video Feed" 
      style={{
        display: 'block',
        width: width || '100%',
        height: height || 'auto',
        objectFit: 'contain'
      }} 
    />
  );
}
