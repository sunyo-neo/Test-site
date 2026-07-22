const fs = require('fs');

const content = `import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Check, ChevronDown } from 'lucide-react';
import { ReaderSettings } from '../types';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  settings: ReaderSettings;
  onUpdate: (settings: Partial<ReaderSettings>) => void;
}

export function SettingsModal({ isOpen, onClose, settings, onUpdate }: Props) {
  const [advOpen, setAdvOpen] = useState(false);

  if (!isOpen) return null;

  const isLight = settings.theme === 'light';
  const modalBg = isLight ? 'bg-white/80 text-zinc-900 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.8)]' : 'bg-[#121212]/80 text-zinc-100 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.05)]';
  const borderClass = isLight ? 'border-black/5' : 'border-white/5';
  const hoverClass = isLight ? 'hover:bg-black/5' : 'hover:bg-white/5';
  const switchBg = isLight ? 'bg-zinc-200' : 'bg-zinc-700';
  const switchActiveBg = isLight ? 'bg-zinc-900' : 'bg-zinc-100';
  const thumbBg = isLight ? 'bg-white' : 'bg-zinc-900';

  const OptionButton = ({ active, onClick, children }: { active: boolean, onClick: () => void, children: React.ReactNode }) => (
    <button
      onClick={onClick}
      className={\`flex-1 py-3 px-4 rounded-xl border transition-all duration-300 active:scale-[0.98] text-[11px] uppercase tracking-widest font-medium \${
        active 
          ? (isLight ? 'bg-zinc-900 border-zinc-900 text-white shadow-lg' : 'bg-zinc-100 border-zinc-100 text-zinc-900 shadow-[0_8px_20px_rgba(255,255,255,0.1)]')
          : \`border-transparent \${hoverClass} \${isLight ? 'bg-black/5 text-black/60' : 'bg-white/5 text-white/60'}\`
      }\`}
    >
      {children}
    </button>
  );

  const ToggleSwitch = ({ checked, onChange }: { checked: boolean; onChange: (v: boolean) => void }) => (
    <button 
      className={\`w-11 h-6 rounded-full relative transition-colors duration-300 \${checked ? switchActiveBg : switchBg}\`}
      onClick={() => onChange(!checked)}
    >
      <div className={\`absolute top-1 left-1 w-4 h-4 rounded-full transition-transform duration-300 \${thumbBg} \${checked ? 'translate-x-5' : 'translate-x-0'}\`} />
    </button>
  );

  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.05, delayChildren: 0.1 }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 10 },
    show: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 300, damping: 24 } }
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.3 }}
        className="fixed inset-0 z-[100] flex justify-end bg-black/40 backdrop-blur-md"
        onClick={onClose}
      >
        <motion.div
          initial={{ x: '100%' }}
          animate={{ x: 0 }}
          exit={{ x: '100%' }}
          transition={{ type: 'spring', damping: 30, stiffness: 300 }}
          onClick={(e) => e.stopPropagation()}
          className={\`w-full max-w-md h-full shadow-[-30px_0_60px_rgb(0,0,0,0.2)] border-l backdrop-blur-2xl \${modalBg} \${borderClass} overflow-y-auto flex flex-col\`}
        >
          <div className={\`flex justify-between items-center p-8 border-b \${borderClass} shrink-0\`}>
            <h2 className="text-[13px] font-medium tracking-[0.15em] uppercase opacity-90">Reading Preferences</h2>
            <button onClick={onClose} className={\`p-3 rounded-full \${hoverClass} transition-colors active:scale-90\`}>
              <X className="w-5 h-5" />
            </button>
          </div>

          <motion.div 
            variants={containerVariants}
            initial="hidden"
            animate="show"
            className="p-8 space-y-8 flex-1"
          >
            {/* Reading Mode */}
            <motion.div variants={itemVariants} className="space-y-4">
              <label className="text-[10px] font-medium opacity-50 uppercase tracking-[0.2em]">Reading Direction</label>
              <div className="flex gap-2">
                <OptionButton active={settings.readingMode === 'rtl'} onClick={() => onUpdate({ readingMode: 'rtl' })}>
                  Manga (Right-to-Left)
                </OptionButton>
                <OptionButton active={settings.readingMode === 'ltr'} onClick={() => onUpdate({ readingMode: 'ltr' })}>
                  Comic (Left-to-Right)
                </OptionButton>
              </div>
            </motion.div>

            {/* Padding */}
            <motion.div variants={itemVariants} className="space-y-4">
              <label className="text-[10px] font-medium opacity-50 uppercase tracking-[0.2em]">Panel Padding</label>
              <div className="grid grid-cols-2 gap-2">
                <OptionButton active={settings.padding === 0} onClick={() => onUpdate({ padding: 0 })}>
                  None (0%)
                </OptionButton>
                <OptionButton active={settings.padding === 2} onClick={() => onUpdate({ padding: 2 })}>
                  Tight (2%)
                </OptionButton>
                <OptionButton active={settings.padding === 5} onClick={() => onUpdate({ padding: 5 })}>
                  Normal (5%)
                </OptionButton>
                <OptionButton active={settings.padding === 10} onClick={() => onUpdate({ padding: 10 })}>
                  Loose (10%)
                </OptionButton>
              </div>
            </motion.div>

            {/* Zoom Mode */}
            <motion.div variants={itemVariants} className="space-y-4">
              <label className="text-[10px] font-medium opacity-50 uppercase tracking-[0.2em]">Zoom Mode</label>
              <div className="flex gap-2">
                <OptionButton active={settings.zoomMode === 'dynamic'} onClick={() => onUpdate({ zoomMode: 'dynamic' })}>
                  Dynamic
                </OptionButton>
                <OptionButton active={settings.zoomMode === 'page-scale'} onClick={() => onUpdate({ zoomMode: 'page-scale' })}>
                  Page Scale
                </OptionButton>
                <OptionButton active={settings.zoomMode === 'fill-canvas'} onClick={() => onUpdate({ zoomMode: 'fill-canvas' })}>
                  Fill
                </OptionButton>
              </div>
            </motion.div>

            {/* Show Adjacent Panels */}
            <motion.div variants={itemVariants} className="flex items-center justify-between">
              <span className="text-[13px] font-medium opacity-90">Show Adjacent Panels</span>
              <ToggleSwitch checked={settings.showAdjacent} onChange={(v) => onUpdate({ showAdjacent: v })} />
            </motion.div>

            {/* Hybrid Mode */}
            <motion.div variants={itemVariants} className="flex items-center justify-between">
              <div className="flex flex-col">
                <span className="text-[13px] font-medium opacity-90">Hybrid Mode</span>
                <span className="text-[11px] opacity-50 mt-1">See full page before panels</span>
              </div>
              <ToggleSwitch checked={settings.hybridMode} onChange={(v) => onUpdate({ hybridMode: v })} />
            </motion.div>
            
            {/* Theme */}
            <motion.div variants={itemVariants} className="space-y-4">
              <label className="text-[10px] font-medium opacity-50 uppercase tracking-[0.2em]">Environment</label>
              <div className="flex gap-2">
                <OptionButton active={settings.theme === 'light'} onClick={() => onUpdate({ theme: 'light' })}>
                  Light
                </OptionButton>
                <OptionButton active={settings.theme === 'dark'} onClick={() => onUpdate({ theme: 'dark' })}>
                  Dark
                </OptionButton>
                <OptionButton active={settings.theme === 'oled'} onClick={() => onUpdate({ theme: 'oled' })}>
                  OLED
                </OptionButton>
              </div>
            </motion.div>

            {/* Advanced Settings */}
            <motion.div variants={itemVariants} className="pt-4 border-t border-white/10">
              <button 
                onClick={() => setAdvOpen(!advOpen)}
                className="w-full flex items-center justify-between text-[13px] font-medium opacity-70 hover:opacity-100 transition-opacity"
              >
                <span>Advanced Settings</span>
                <motion.div animate={{ rotate: advOpen ? 180 : 0 }}>
                  <ChevronDown className="w-4 h-4" />
                </motion.div>
              </button>
              
              <AnimatePresence>
                {advOpen && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="overflow-hidden"
                  >
                    <div className="pt-6 space-y-6">
                      <div className={\`flex items-center justify-between p-4 rounded-xl border \${borderClass} \${isLight ? 'bg-black/5' : 'bg-white/5'}\`}>
                        <span className="text-[13px] font-semibold">Enable Debug Mode</span>
                        <ToggleSwitch checked={settings.debugMode} onChange={(v) => onUpdate({ debugMode: v })} />
                      </div>
                      
                      {settings.debugMode && (
                        <div className="space-y-3">
                          <label className="text-[10px] font-bold text-red-500 uppercase tracking-wider">Debug Dump (DD)</label>
                          <textarea 
                            readOnly
                            value={JSON.stringify(settings, null, 2)}
                            className="w-full h-32 bg-black/40 text-emerald-400 font-mono text-[11px] p-3 rounded-lg border border-white/10 resize-none"
                          />
                          <button className="w-full py-3 rounded-lg bg-zinc-600 text-white text-sm font-medium hover:bg-zinc-500 transition-colors">
                            Copy DD Report
                          </button>
                        </div>
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>

          </motion.div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
`

fs.writeFileSync('src/components/SettingsModal.tsx', content);
