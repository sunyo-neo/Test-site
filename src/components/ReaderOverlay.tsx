import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Settings, ChevronLeft, Maximize, Minimize, Sun, Moon, Monitor, Bug, X, Target, Move } from 'lucide-react';
import { Theme, ViewMode } from '../types';
import { ShatterButton } from './ui/shatter-button';

interface Props {
  visible: boolean;
  currentPage: number;
  totalPages: number;
  title: string;
  theme: Theme;
  isFullscreen: boolean;
  isPanelZoom?: boolean;
  viewMode?: ViewMode;
  debugMode?: boolean;
  onCopyDebug?: () => void;
  onExitPanelZoom?: () => void;
  onToggleFullscreen: () => void;
  onOpenSettings: () => void;
  onProgressChange: (page: number) => void;
  onBack: () => void;
  onThemeToggle: () => void;
  onToggleDebug?: () => void;
  onViewModeChange?: (mode: ViewMode) => void;
}

export function ReaderOverlay({
  visible,
  currentPage,
  totalPages,
  title,
  theme,
  isFullscreen,
  isPanelZoom,
  viewMode = 'guided',
  debugMode,
  onCopyDebug,
  onExitPanelZoom,
  onToggleFullscreen,
  onOpenSettings,
  onProgressChange,
  onBack,
  onThemeToggle,
  onToggleDebug,
  onViewModeChange,
}: Props) {
  const [isDraggingSlider, setIsDraggingSlider] = useState(false);
  const [sliderHoverValue, setSliderHoverValue] = useState<number | null>(null);

  const isLight = theme === 'light';
  const overlayBg = isLight 
    ? 'bg-white/70 border border-black/5 text-black hover:bg-white/80 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.5)]' 
    : 'bg-[#121212]/70 border border-white/5 text-white hover:bg-[#121212]/80 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.05)]';
  const sliderThumbColor = isLight ? '[&::-webkit-slider-thumb]:bg-black' : '[&::-webkit-slider-thumb]:bg-white';

  return (
    <AnimatePresence>
      {visible && (
        <>
          {/* Top Floating Controls */}
          <motion.div
            initial={{ y: -50, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -50, opacity: 0 }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            className="fixed top-8 left-0 right-0 z-50 px-8 pointer-events-none"
          >
            <div className="relative flex items-start justify-between w-full">
              {/* Top Left Navigation Group */}
              <AnimatePresence mode="wait">
                {!isPanelZoom && (
                  <motion.div
                    key="top-left-nav"
                    initial={{ opacity: 0, y: -20, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -20, scale: 0.95 }}
                    transition={{ type: 'spring', damping: 25, stiffness: 300 }}
                    className={`pointer-events-auto flex items-center gap-4 px-2 py-2 pr-8 rounded-full backdrop-blur-xl shadow-[0_8px_30px_rgb(0,0,0,0.08)] transition-all ${overlayBg}`}
                  >
                    <span className="t-tt-wrap w-11 h-11 flex items-center justify-center">
                      <ShatterButton 
                        onClick={onBack}
                        shatterColor={isLight ? '#000000' : '#ffffff'}
                        shardCount={12}
                        hoverOnly={true}
                        className="t-tt-trigger p-3 rounded-full transition-colors duration-300"
                      >
                        <ChevronLeft className="w-5 h-5" />
                      </ShatterButton>
                      <span className="t-tt" role="tooltip">Go Back</span>
                    </span>
                    
                    <div className="flex flex-col justify-center">
                      <h1 className="font-semibold text-[12px] tracking-[0.2em] uppercase opacity-90 leading-tight">{title}</h1>
                      <p className="text-[9px] font-bold tracking-[0.3em] mt-0.5 opacity-50">
                        CHAPTER 1
                      </p>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Center Exit Guided View */}
              <AnimatePresence mode="wait">
                {isPanelZoom && (
                  <motion.div
                    key="center-exit"
                    initial={{ opacity: 0, y: -20, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -20, scale: 0.95 }}
                    transition={{ type: 'spring', damping: 25, stiffness: 300 }}
                    className="absolute left-1/2 -translate-x-1/2 pointer-events-auto"
                  >
                    <span className="t-tt-wrap">
                      <button
                        onClick={onExitPanelZoom}
                        className={`t-tt-trigger flex items-center justify-center p-4 rounded-full backdrop-blur-xl transition-all duration-300 hover:scale-105 shadow-[0_8px_30px_rgb(0,0,0,0.08)] hover:shadow-[0_8px_30px_rgb(59,130,246,0.3)] ${overlayBg}`}
                      >
                        <X className="w-5 h-5 text-blue-500" />
                      </button>
                      <span className="t-tt" role="tooltip">Exit Guided View</span>
                    </span>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Debug Controls */}
              <div className="flex flex-col items-end gap-2 pointer-events-auto ml-auto">
              <span className="t-tt-wrap">
                <button
                  onClick={onToggleDebug}
                  className={`t-tt-trigger p-4 rounded-full backdrop-blur-xl transition-all duration-300 shadow-[0_8px_30px_rgb(0,0,0,0.08)] ${overlayBg} ${debugMode ? (isLight ? '!bg-black/90 !text-white' : '!bg-white/90 !text-black') : ''}`}
                >
                  <Bug className="w-5 h-5" />
                </button>
                <span className="t-tt" role="tooltip">Debug Mode</span>
              </span>
              
              <AnimatePresence>
                {debugMode && (
                  <motion.button
                    initial={{ opacity: 0, y: -10, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -10, scale: 0.95 }}
                    onClick={onCopyDebug}
                    className={`py-3 px-5 rounded-2xl text-[10px] uppercase tracking-widest font-bold transition-all shadow-[0_8px_30px_rgb(0,0,0,0.08)] ${isLight ? 'bg-black text-white hover:bg-black/80' : 'bg-white text-black hover:bg-white/80'}`}
                  >
                    Copy DD Report
                  </motion.button>
                )}
              </AnimatePresence>
            </div>
            </div>
          </motion.div>

          {/* Bottom Floating Scrubber */}
          <motion.div
            initial={{ y: 50, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 50, opacity: 0 }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            className="fixed bottom-10 left-1/2 -translate-x-1/2 z-50 w-full max-w-3xl px-6 pointer-events-none"
          >
            <div className={`pointer-events-auto flex items-center gap-4 px-6 py-4 rounded-3xl backdrop-blur-xl shadow-[0_20px_40px_rgb(0,0,0,0.12)] hover:scale-[1.01] transition-transform duration-300 ${overlayBg}`}>
              <span className="text-[11px] font-medium tracking-widest w-10 text-right opacity-70">{(currentPage + 1).toString().padStart(2, '0')}</span>
              <div 
                className="relative flex-1 flex items-center h-8"
                onPointerDown={() => setIsDraggingSlider(true)}
                onPointerUp={() => setIsDraggingSlider(false)}
                onPointerLeave={() => { setIsDraggingSlider(false); setSliderHoverValue(null); }}
                onPointerMove={(e) => {
                  const rect = e.currentTarget.getBoundingClientRect();
                  const x = e.clientX - rect.left;
                  const ratio = Math.max(0, Math.min(1, x / rect.width));
                  setSliderHoverValue(Math.round(ratio * (totalPages - 1)));
                }}
              >
                <input
                  type="range"
                  min={0}
                  max={totalPages - 1}
                  value={currentPage}
                  onChange={(e) => onProgressChange(Number(e.target.value))}
                  className={`w-full h-1 absolute top-1/2 -translate-y-1/2 z-10 bg-current/10 rounded-full appearance-none cursor-pointer outline-none [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:h-4 ${sliderThumbColor} [&::-webkit-slider-thumb]:rounded-full hover:[&::-webkit-slider-thumb]:scale-125 active:[&::-webkit-slider-thumb]:scale-90 transition-all`}
                />
                
                <AnimatePresence>
                  {(isDraggingSlider || sliderHoverValue !== null) && (
                    <motion.div
                      initial={{ opacity: 0, y: 10, scale: 0.8 }}
                      animate={{ opacity: 1, y: -30, scale: 1 }}
                      exit={{ opacity: 0, y: 0, scale: 0.8 }}
                      transition={{ duration: 0.15 }}
                      className={`absolute top-0 -ml-[16px] w-[32px] h-6 flex items-center justify-center rounded-md text-[10px] font-bold ${isLight ? 'bg-zinc-900 text-white' : 'bg-white text-zinc-900'} shadow-lg pointer-events-none`}
                      style={{
                        left: `${((isDraggingSlider ? currentPage : sliderHoverValue!) / Math.max(1, totalPages - 1)) * 100}%`
                      }}
                    >
                      {isDraggingSlider ? currentPage + 1 : (sliderHoverValue ?? 0) + 1}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
              <span className="text-[11px] font-medium tracking-widest w-10 opacity-70">{totalPages.toString().padStart(2, '0')}</span>
              
              <div className="w-px h-6 bg-current/10 mx-2"></div>
              
              <div className="flex items-center gap-1.5">
                <span className="t-tt-wrap inline-block">
                  <button
                    onClick={() => onViewModeChange?.(viewMode === 'guided' ? 'free' : 'guided')}
                    className={`t-tt-trigger p-2.5 rounded-full transition-all active:scale-95 ${
                      viewMode === 'free' 
                        ? 'bg-blue-500/20 text-blue-500 ring-1 ring-blue-500/50' 
                        : 'hover:bg-current/10'
                    }`}
                  >
                    {viewMode === 'guided' ? <Target className="w-4 h-4" /> : <Move className="w-4 h-4" />}
                  </button>
                  <span className="t-tt" role="tooltip">
                    {viewMode === 'guided' ? 'Guided View' : 'Free Pan & Zoom'}
                  </span>
                </span>
                <span className="t-tt-wrap hidden sm:inline-block">
                  <button
                    onClick={onThemeToggle}
                    className="t-tt-trigger p-2.5 rounded-full hover:bg-current/10 transition-colors active:scale-95"
                  >
                    {theme === 'light' ? <Sun className="w-4 h-4" /> : theme === 'dark' ? <Moon className="w-4 h-4" /> : <Monitor className="w-4 h-4" />}
                  </button>
                  <span className="t-tt" role="tooltip">Toggle Theme</span>
                </span>
                <span className="t-tt-wrap hidden sm:inline-block">
                  <button 
                    onClick={onToggleFullscreen}
                    className="t-tt-trigger p-2.5 rounded-full hover:bg-current/10 transition-colors active:scale-95"
                  >
                    {isFullscreen ? <Minimize className="w-4 h-4" /> : <Maximize className="w-4 h-4" />}
                  </button>
                  <span className="t-tt" role="tooltip">Toggle Fullscreen</span>
                </span>
                <span className="t-tt-wrap inline-block">
                  <button 
                    onClick={onOpenSettings}
                    className="t-tt-trigger p-2.5 rounded-full hover:bg-current/10 transition-colors active:scale-95"
                  >
                    <Settings className="w-4 h-4" />
                  </button>
                  <span className="t-tt" role="tooltip">Settings</span>
                </span>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
