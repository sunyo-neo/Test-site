import { ReaderSettings, ViewMode } from '../types';
import React, { useRef, useEffect, useState } from 'react';
import { motion, useMotionValue, useSpring } from 'motion/react';
import { MangaPageData } from '../utils/mockPages';

interface Props {
  pages: MangaPageData[];
  spread: number[];
  settings: ReaderSettings;
  viewMode?: ViewMode;
  onClickZone: (zone: 'left' | 'right' | 'center') => void;
}

export function HorizontalViewer({ pages, spread, settings, viewMode = 'guided', onClickZone }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);

  // Motion values for x, y, scale
  const rawScale = useMotionValue(1);
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);

  // Springs for luxury, smooth deceleration
  const springConfig = { damping: 25, stiffness: 280, mass: 0.5 };
  const scale = useSpring(rawScale, springConfig);
  const x = useSpring(rawX, springConfig);
  const y = useSpring(rawY, springConfig);

  const [dragConstraints, setDragConstraints] = useState<{ left: number; right: number; top: number; bottom: number }>({
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
  });

  // Reset zoom on spread or viewMode change
  useEffect(() => {
    rawScale.set(1);
    rawX.set(0);
    rawY.set(0);
    if (containerRef.current) {
      containerRef.current.scrollTop = 0;
    }
  }, [spread, viewMode, rawScale, rawX, rawY]);

  // Dynamic drag constraints calculation based on spring scale
  useEffect(() => {
    const updateConstraints = (s: number) => {
      if (!containerRef.current || s <= 1) {
        setDragConstraints({ left: 0, right: 0, top: 0, bottom: 0 });
        return;
      }
      const rect = containerRef.current.getBoundingClientRect();
      const maxX = (rect.width * (s - 1)) / 2;
      const maxY = (rect.height * (s - 1)) / 2;
      setDragConstraints({ left: -maxX, right: maxX, top: -maxY, bottom: maxY });
    };

    updateConstraints(scale.get());

    const unsubscribe = scale.on('change', updateConstraints);
    return () => unsubscribe();
  }, [scale, spread]);

  // Wheel zooming and cursor tracking
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const handleWheel = (e: WheelEvent) => {
      if (viewMode !== 'free') return;
      e.preventDefault();
      e.stopPropagation();

      const currentScale = rawScale.get();
      const currentX = rawX.get();
      const currentY = rawY.get();

      const zoomFactor = 0.003;
      const delta = -e.deltaY * zoomFactor;
      const targetScale = Math.min(4, Math.max(1, currentScale + delta));

      if (targetScale <= 1.01) {
        rawScale.set(1);
        rawX.set(0);
        rawY.set(0);
        return;
      }

      // Cursor tracking: zoom toward mouse pointer
      const rect = container.getBoundingClientRect();
      const mouseX = e.clientX - (rect.left + rect.width / 2);
      const mouseY = e.clientY - (rect.top + rect.height / 2);

      const ratio = targetScale / currentScale;
      const newX = mouseX - (mouseX - currentX) * ratio;
      const newY = mouseY - (mouseY - currentY) * ratio;

      const maxX = (rect.width * (targetScale - 1)) / 2;
      const maxY = (rect.height * (targetScale - 1)) / 2;

      rawScale.set(targetScale);
      rawX.set(Math.min(maxX, Math.max(-maxX, newX)));
      rawY.set(Math.min(maxY, Math.max(-maxY, newY)));
    };

    container.addEventListener('wheel', handleWheel, { passive: false });
    return () => container.removeEventListener('wheel', handleWheel);
  }, [viewMode, rawScale, rawX, rawY]);

  const handleZoneClick = (e: React.MouseEvent<HTMLDivElement>) => {
    // If in free mode and zoomed in, clicking shouldn't trigger page turn
    if (viewMode === 'free' && rawScale.get() > 1.05) return;

    const { clientX, currentTarget } = e;
    const { width, left } = currentTarget.getBoundingClientRect();
    const x = clientX - left;
    
    if (x < width * 0.25) onClickZone('left');
    else if (x > width * 0.75) onClickZone('right');
    else onClickZone('center');
  };

  const handleDoubleClick = (e: React.MouseEvent) => {
    if (viewMode !== 'free') return;
    if (rawScale.get() > 1.05) {
      rawScale.set(1);
      rawX.set(0);
      rawY.set(0);
    } else {
      const container = containerRef.current;
      if (!container) return;
      const rect = container.getBoundingClientRect();
      const mouseX = e.clientX - (rect.left + rect.width / 2);
      const mouseY = e.clientY - (rect.top + rect.height / 2);
      rawScale.set(2.5);
      rawX.set(-mouseX * 1.2);
      rawY.set(-mouseY * 1.2);
    }
  };

  const isRTL = settings.readingMode === 'rtl';
  const displayPages = isRTL ? [...spread].reverse() : spread;
  const isFitWidth = settings.zoomMode === 'fill-canvas';

  return (
    <div 
      ref={containerRef}
      className={`w-full h-screen select-none ${viewMode === 'free' ? 'cursor-grab active:cursor-grabbing' : 'cursor-pointer'} ${isFitWidth ? 'overflow-y-auto overflow-x-hidden' : 'overflow-hidden flex items-center justify-center'}`}
      onClick={handleZoneClick}
      onDoubleClick={handleDoubleClick}
    >
      <motion.div 
        drag={viewMode === 'free'}
        dragConstraints={dragConstraints}
        dragElastic={0.15}
        dragMomentum={true}
        className={`flex justify-center w-full ${isFitWidth ? 'h-auto py-8' : 'h-full items-center'}`}
        style={{
          x,
          y,
          scale,
          padding: isFitWidth ? `0 ${settings.padding}%` : `${settings.padding}%`,
          touchAction: viewMode === 'free' ? 'none' : 'auto'
        }}
      >
        {displayPages.map((pageIndex) => (
          <motion.img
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
      </motion.div>
    </div>
  );
}
