import React, { useState, useEffect } from 'react';
import { ReaderSettings, Panel } from '../types';

interface Props {
  imageUrl: string;
  panel: Panel;
  settings: ReaderSettings;
  onClickZone: (zone: 'left' | 'right' | 'center') => void;
  originalWidth?: number;
  originalHeight?: number;
}

export function PanelViewer({ 
  imageUrl, 
  panel, 
  settings, 
  onClickZone, 
  originalWidth = 1200,
  originalHeight = 1600
}: Props) {
  const [windowSize, setWindowSize] = useState({ 
    width: typeof window !== 'undefined' ? window.innerWidth : 1200, 
    height: typeof window !== 'undefined' ? window.innerHeight : 800 
  });

  useEffect(() => {
    const handleResize = () => {
      setWindowSize({ width: window.innerWidth, height: window.innerHeight });
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const handleZoneClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const { clientX, currentTarget } = e;
    const { width, left } = currentTarget.getBoundingClientRect();
    const x = clientX - left;
    
    if (x < width * 0.25) onClickZone('left');
    else if (x > width * 0.75) onClickZone('right');
    else onClickZone('center');
  };

  const { width: viewW, height: viewH } = windowSize;
  
  // Use padding from settings for total margin percentage (0 to 50%)
  const marginPercent = (settings.padding || 0) / 100;
  
  const targetW = viewW * (1 - marginPercent);
  const targetH = viewH * (1 - marginPercent);

  const pWidth = (panel.w / 100) * originalWidth;
  const pHeight = (panel.h / 100) * originalHeight;
  const pX = (panel.x / 100) * originalWidth;
  const pY = (panel.y / 100) * originalHeight;

  const scale = Math.min(targetW / pWidth, targetH / pHeight);

  // For showAdjacent: true, we position the entire image relative to the viewport
  const fullImgLeft = (viewW / 2) - (pX * scale) - (pWidth * scale / 2);
  const fullImgTop = (viewH / 2) - (pY * scale) - (pHeight * scale / 2);

  const wrapperStyle = {
    width: `${pWidth * scale}px`,
    height: `${pHeight * scale}px`,
    position: 'relative' as const,
    overflow: 'hidden' as const,
    transition: 'transform 0.3s ease, width 0.3s ease, height 0.3s ease',
  };

  const imgStyle = {
    position: 'absolute' as const,
    maxWidth: 'none',
    maxHeight: 'none',
    width: `${originalWidth * scale}px`,
    height: `${originalHeight * scale}px`,
    left: settings.showAdjacent ? `${fullImgLeft}px` : `${-pX * scale}px`,
    top: settings.showAdjacent ? `${fullImgTop}px` : `${-pY * scale}px`,
    transition: 'transform 0.3s ease, left 0.3s ease, top 0.3s ease, width 0.3s ease, height 0.3s ease',
  };

  return (
    <div 
      className="w-full h-screen overflow-hidden flex items-center justify-center cursor-pointer relative"
      onClick={handleZoneClick}
    >
      {settings.showAdjacent ? (
        <img 
          src={imageUrl}
          alt="Panel"
          style={imgStyle}
          draggable={false}
        />
      ) : (
        <div style={wrapperStyle}>
          <img 
            src={imageUrl}
            alt="Panel"
            style={imgStyle}
            draggable={false}
          />
        </div>
      )}
    </div>
  );
}
