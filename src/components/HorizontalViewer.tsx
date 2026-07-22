import { ReaderSettings } from '../types';
import React, { useRef, useEffect, useState } from 'react';
import { MangaPageData } from '../utils/mockPages';

interface Props {
  pages: MangaPageData[];
  spread: number[];
  settings: ReaderSettings;
  onClickZone: (zone: 'left' | 'right' | 'center') => void;
  onSwipe: (direction: 'left' | 'right' | 'up' | 'down') => void;
}

export function HorizontalViewer({ pages, spread, settings, onClickZone, onSwipe }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [touchStart, setTouchStart] = useState<{x: number, y: number} | null>(null);
  const [touchEnd, setTouchEnd] = useState<{x: number, y: number} | null>(null);

  const minSwipeDistance = 50;

  const onTouchStart = (e: React.TouchEvent) => {
    setTouchEnd(null);
    setTouchStart({ x: e.targetTouches[0].clientX, y: e.targetTouches[0].clientY });
  };

  const onTouchMove = (e: React.TouchEvent) => {
    setTouchEnd({ x: e.targetTouches[0].clientX, y: e.targetTouches[0].clientY });
  };

  const onTouchEnd = () => {
    if (!touchStart || !touchEnd) return;
    const distanceX = touchStart.x - touchEnd.x;
    const distanceY = touchStart.y - touchEnd.y;
    
    if (Math.abs(distanceX) > Math.abs(distanceY)) {
      if (distanceX > minSwipeDistance) onSwipe('left');
      else if (distanceX < -minSwipeDistance) onSwipe('right');
    } else {
      if (distanceY > minSwipeDistance) onSwipe('up');
      else if (distanceY < -minSwipeDistance) onSwipe('down');
    }
  };

  // Reset scroll position when page changes
  useEffect(() => {
    if (containerRef.current) {
      containerRef.current.scrollTop = 0;
    }
  }, [spread]);

  const handleZoneClick = (e: React.MouseEvent<HTMLDivElement>) => {
    // Only trigger zones if we didn't click exactly on an interactive element
    const { clientX, currentTarget } = e;
    const { width, left } = currentTarget.getBoundingClientRect();
    const x = clientX - left;
    
    if (x < width * 0.25) onClickZone('left');
    else if (x > width * 0.75) onClickZone('right');
    else onClickZone('center');
  };

  const isRTL = settings.readingMode === 'rtl';
  const displayPages = isRTL ? [...spread].reverse() : spread;
  
  const isFitWidth = settings.zoomMode === 'fill-canvas';

  return (
    <div 
      ref={containerRef}
      className={`w-full h-screen select-none cursor-pointer ${isFitWidth ? 'overflow-y-auto overflow-x-hidden' : 'overflow-hidden flex items-center justify-center'}`}
      onClick={handleZoneClick}
      onTouchStart={onTouchStart}
      onTouchMove={onTouchMove}
      onTouchEnd={onTouchEnd}
    >
      <div 
        className={`flex justify-center w-full ${isFitWidth ? 'h-auto py-8' : 'h-full items-center'}`}
        style={{ padding: isFitWidth ? `0 ${settings.padding}%` : `${settings.padding}%` }}
      >
        {displayPages.map((pageIndex) => (
          <img
            key={pageIndex}
            src={pages[pageIndex]?.url}
            alt={`Page ${pageIndex + 1}`}
            className={`object-contain shadow-2xl ${
              isFitWidth 
                ? 'w-full max-w-5xl h-auto' 
                : 'max-h-full w-auto'
            } ${spread.length === 2 && !isFitWidth ? 'max-w-[50%]' : spread.length === 2 ? 'w-1/2' : ''}`}
            draggable={false}
          />
        ))}
      </div>
    </div>
  );
}
