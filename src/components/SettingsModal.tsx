import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, ChevronDown, ArrowLeft, ArrowRight, Maximize, Search, Scaling } from 'lucide-react';
import { ReaderSettings } from '../types';
import { Toggle } from './ui/toggle';
import { MorphSelect } from './ui/morph-select';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  settings: ReaderSettings;
  onUpdate: (settings: Partial<ReaderSettings>) => void;
}

export function SettingsModal({ isOpen, onClose, settings, onUpdate }: Props) {
  const [isDraggingSlider, setIsDraggingSlider] = useState(false);

  const isLight = settings.theme === 'light';
  // Apple style backgrounds: page is slightly gray, boxes are pure white (or inverse)
  const modalBg = isLight ? 'bg-[#f2f2f7] text-black shadow-[inset_0_1px_0_0_rgba(255,255,255,0.8)]' : 'bg-[#000000] text-white shadow-[inset_0_1px_0_0_rgba(255,255,255,0.05)]';
  const boxBg = isLight ? 'bg-white' : 'bg-[#1c1c1e]';
  const borderClass = isLight ? 'border-black/5' : 'border-white/5';
  const dividerClass = isLight ? 'border-black/5' : 'border-white/[0.08]';
  const hoverClass = isLight ? 'hover:bg-black/5' : 'hover:bg-white/5';
  const sectionTitleClass = 'text-[13px] font-normal uppercase text-[#86868b] pl-4 pb-2';
  const helperTextClass = 'text-[13px] text-[#86868b] px-4 pt-2 leading-tight';

  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.04, delayChildren: 0.05 }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 16 },
    show: { opacity: 1, y: 0, transition: { type: 'spring', bounce: 0, duration: 0.5 } }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
          className="fixed inset-0 z-[100] flex justify-end p-4 sm:p-6 bg-black/40 backdrop-blur-md"
          onClick={onClose}
        >
          <motion.div
            initial={{ x: 'calc(100% + 32px)', opacity: 1 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: 'calc(100% + 32px)', opacity: 1 }}
            transition={{ type: 'spring', bounce: 0, duration: 0.5 }}
            onClick={(e) => e.stopPropagation()}
            className={`w-full max-w-sm h-full rounded-2xl shadow-[0_30px_60px_rgb(0,0,0,0.2)] border ${modalBg} ${borderClass} overflow-y-auto flex flex-col relative`}
          >
            <div className={`flex justify-between items-center px-4 py-4 shrink-0 bg-transparent`}>
              <h2 className="text-[20px] font-semibold opacity-90 pl-2">Settings</h2>
              <button onClick={onClose} className={`p-2 rounded-full ${hoverClass} transition-colors active:scale-90`}>
                <X className="w-5 h-5" />
              </button>
            </div>

            <motion.div 
              variants={containerVariants}
              initial="hidden"
              animate="show"
              className="p-4 space-y-8 flex-1"
            >
              {/* Group 1: Reading */}
              <motion.div variants={itemVariants} className="flex flex-col">
                <h3 className={sectionTitleClass}>Reading</h3>
                
                <div className={`rounded-xl ${boxBg}`}>
                  <div className="flex items-center justify-between px-4 py-3 min-h-[48px]">
                    <label className="text-[15px] font-medium">Reading Direction</label>
                    <MorphSelect 
                      value={settings.readingMode}
                      onChange={(v) => onUpdate({ readingMode: v as any })}
                      options={[
                        { label: 'Manga (RTL)', value: 'rtl' },
                        { label: 'Comic (LTR)', value: 'ltr' }
                      ]}
                      isLight={isLight}
                    />
                  </div>

                  <div className={`flex items-center justify-between py-3 min-h-[48px] ml-4 pr-4 border-t ${dividerClass}`}>
                    <label className="text-[15px] font-medium">Zoom Mode</label>
                    <MorphSelect 
                      value={settings.zoomMode}
                      onChange={(v) => onUpdate({ zoomMode: v as any })}
                      options={[
                        { label: 'Dynamic', value: 'dynamic' },
                        { label: 'Scale', value: 'page-scale' },
                        { label: 'Fill', value: 'fill-canvas' }
                      ]}
                      isLight={isLight}
                    />
                  </div>
                </div>
                <p className={helperTextClass}>Select how pages are ordered and zoomed within the viewport.</p>
              </motion.div>

              {/* Group 2: Panel Padding */}
              <motion.div variants={itemVariants} className="flex flex-col">
                <h3 className={sectionTitleClass}>Panel Padding</h3>
                <div className={`rounded-xl ${boxBg} px-4 py-4`}>
                  <div 
                    className="relative py-2"
                    onPointerDown={() => setIsDraggingSlider(true)}
                    onPointerUp={() => setIsDraggingSlider(false)}
                    onPointerLeave={() => setIsDraggingSlider(false)}
                  >
                    <div className="relative h-1.5 w-full flex items-center">
                      <input
                        type="range"
                        min="0"
                        max="50"
                        step="1"
                        value={settings.padding}
                        onChange={(e) => onUpdate({ padding: parseInt(e.target.value, 10) })}
                        className="w-full h-1.5 rounded-full appearance-none cursor-pointer outline-none slider-custom bg-transparent absolute z-10 m-0"
                      />
                      <div 
                        className="w-full h-1.5 rounded-full absolute pointer-events-none"
                        style={{
                          background: `linear-gradient(to right, ${isLight ? '#007aff' : '#0a84ff'} ${settings.padding * 2}%, ${isLight ? 'rgba(0,0,0,0.1)' : 'rgba(255,255,255,0.1)'} ${settings.padding * 2}%)`
                        }}
                      />
                    </div>
                    
                    {/* Floating tooltip */}
                    <AnimatePresence>
                      {isDraggingSlider && (
                        <motion.div
                          initial={{ opacity: 0, y: 10, scale: 0.8 }}
                          animate={{ opacity: 1, y: -30, scale: 1 }}
                          exit={{ opacity: 0, y: 0, scale: 0.8 }}
                          transition={{ duration: 0.15 }}
                          className={`absolute top-0 w-[28px] h-6 flex items-center justify-center rounded-md text-[10px] font-bold ${isLight ? 'bg-black text-white' : 'bg-white text-black'} shadow-lg pointer-events-none`}
                          style={{
                            left: `calc(${settings.padding * 2}% + ${12 - (settings.padding * 0.02) * 24}px)`,
                            transform: 'translateX(-50%)'
                          }}
                        >
                          {settings.padding}%
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                  <style>{`
                    .slider-custom::-webkit-slider-thumb {
                      appearance: none;
                      width: 24px;
                      height: 24px;
                      border-radius: 50%;
                      background: #fff;
                      cursor: pointer;
                      box-shadow: 0 1px 3px rgba(0,0,0,0.1), 0 1px 2px rgba(0,0,0,0.2), 0 0 0 0.5px rgba(0,0,0,0.04);
                      transition: transform 0.1s;
                    }
                    .slider-custom::-webkit-slider-thumb:active {
                      transform: scale(1.1);
                    }
                    .slider-custom::-moz-range-thumb {
                      width: 24px;
                      height: 24px;
                      border: none;
                      border-radius: 50%;
                      background: #fff;
                      cursor: pointer;
                      box-shadow: 0 1px 3px rgba(0,0,0,0.1), 0 1px 2px rgba(0,0,0,0.2), 0 0 0 0.5px rgba(0,0,0,0.04);
                      transition: transform 0.1s;
                    }
                    .slider-custom::-moz-range-thumb:active {
                      transform: scale(1.1);
                    }
                  `}</style>
                </div>
                <p className={helperTextClass}>Adjust the gap between panels and the screen edge.</p>
              </motion.div>

              {/* Group 3: Features */}
              <motion.div variants={itemVariants} className="flex flex-col">
                <h3 className={sectionTitleClass}>Features</h3>
                
                <div className={`rounded-xl ${boxBg}`}>
                  <div className="flex items-center justify-between px-4 py-3 min-h-[48px]">
                    <span className="text-[15px] font-medium">Show Adjacent Panels</span>
                    <Toggle checked={settings.showAdjacent} onChange={(v) => onUpdate({ showAdjacent: v })} isLight={isLight} />
                  </div>

                  <div className={`flex items-center justify-between py-3 min-h-[48px] ml-4 pr-4 border-t ${dividerClass}`}>
                    <span className="text-[15px] font-medium">Preview Full Page First</span>
                    <Toggle checked={settings.hybridMode} onChange={(v) => onUpdate({ hybridMode: v })} isLight={isLight} />
                  </div>
                </div>
                <p className={helperTextClass}>Enabling "Preview Full Page First" displays the entire manga page before animating into the individual panels for reading.</p>
              </motion.div>

            </motion.div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
