const fs = require('fs');

const content = `import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, ChevronDown, ArrowLeft, ArrowRight, Sun, Moon, Monitor, Maximize, Search, Scaling } from 'lucide-react';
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
  const modalBg = isLight ? 'bg-[#fafafa]/90 text-zinc-900 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.8)]' : 'bg-[#0a0a0a]/90 text-zinc-100 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.05)]';
  const borderClass = isLight ? 'border-black/5' : 'border-white/5';
  const hoverClass = isLight ? 'hover:bg-black/5' : 'hover:bg-white/5';
  const switchBg = isLight ? 'bg-zinc-300' : 'bg-zinc-800';
  const switchActiveBg = isLight ? 'bg-zinc-900' : 'bg-zinc-200';
  const thumbBg = isLight ? 'bg-white' : 'bg-zinc-900';

  const SegmentedControl = ({ options, value, onChange }: { options: { label: string, value: string, icon?: React.ReactNode }[], value: string, onChange: (v: string) => void }) => {
    return (
      <div className={\`flex p-1 rounded-xl \${isLight ? 'bg-black/5' : 'bg-white/5'} \${borderClass}\`}>
        {options.map((opt) => (
          <button
            key={opt.value}
            onClick={() => onChange(opt.value)}
            className={\`flex-1 flex items-center justify-center gap-2 py-2.5 px-2 rounded-lg text-[10px] uppercase tracking-widest font-semibold transition-all duration-300 \${
              value === opt.value
                ? (isLight ? 'bg-white text-zinc-900 shadow-sm border border-black/5' : 'bg-[#18181b] text-white shadow-md border border-white/5')
                : (isLight ? 'text-zinc-500 hover:text-zinc-900' : 'text-zinc-400 hover:text-white')
            }\`}
          >
            {opt.icon && <span className={value === opt.value ? 'opacity-100' : 'opacity-70'}>{opt.icon}</span>}
            <span className="mt-[1px]">{opt.label}</span>
          </button>
        ))}
      </div>
    );
  };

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
          className={\`w-full max-w-md h-full shadow-[-30px_0_60px_rgb(0,0,0,0.2)] border-l backdrop-blur-3xl \${modalBg} \${borderClass} overflow-y-auto flex flex-col\`}
        >
          <div className={\`flex justify-between items-center px-8 py-6 border-b \${borderClass} shrink-0 bg-transparent\`}>
            <h2 className="text-[12px] font-bold tracking-[0.2em] uppercase opacity-90">Settings</h2>
            <button onClick={onClose} className={\`p-3 rounded-full \${hoverClass} transition-colors active:scale-90\`}>
              <X className="w-4 h-4" />
            </button>
          </div>

          <motion.div 
            variants={containerVariants}
            initial="hidden"
            animate="show"
            className="p-8 pt-6 space-y-10 flex-1"
          >
            {/* Group 1: Reading */}
            <motion.div variants={itemVariants} className="space-y-6">
              <h3 className="text-[9px] font-bold opacity-40 uppercase tracking-[0.25em]">Reading</h3>
              
              <div className="space-y-3">
                <label className="text-[11px] font-semibold opacity-80 tracking-wide uppercase">Reading Direction</label>
                <SegmentedControl 
                  value={settings.readingMode}
                  onChange={(v) => onUpdate({ readingMode: v as any })}
                  options={[
                    { label: 'Manga', value: 'rtl', icon: <ArrowLeft className="w-3.5 h-3.5" /> },
                    { label: 'Comic', value: 'ltr', icon: <ArrowRight className="w-3.5 h-3.5" /> }
                  ]}
                />
              </div>

              <div className="space-y-3 pt-2">
                <div className="flex justify-between items-center">
                  <label className="text-[11px] font-semibold opacity-80 tracking-wide uppercase">Panel Padding</label>
                  <span className={\`text-[11px] font-medium opacity-80 \${isLight ? 'bg-black/5' : 'bg-white/5'} px-2 py-0.5 rounded-md\`}>{settings.padding}%</span>
                </div>
                <div className="relative pt-2 pb-2">
                  <input
                    type="range"
                    min="0"
                    max="10"
                    step="1"
                    value={settings.padding}
                    onChange={(e) => onUpdate({ padding: parseInt(e.target.value, 10) })}
                    className="w-full h-1.5 rounded-full appearance-none cursor-pointer outline-none slider-custom bg-transparent absolute top-1/2 -translate-y-1/2 z-10 m-0"
                  />
                  <div 
                    className="w-full h-1.5 rounded-full absolute top-1/2 -translate-y-1/2 pointer-events-none"
                    style={{
                      background: \`linear-gradient(to right, \${isLight ? '#18181b' : '#fafafa'} \${settings.padding * 10}%, \${isLight ? 'rgba(0,0,0,0.1)' : 'rgba(255,255,255,0.1)'} \${settings.padding * 10}%)\`
                    }}
                  />
                </div>
                <style>{\`
                  .slider-custom::-webkit-slider-thumb {
                    appearance: none;
                    width: 16px;
                    height: 16px;
                    border-radius: 50%;
                    background: \${isLight ? '#18181b' : '#fafafa'};
                    cursor: pointer;
                    box-shadow: 0 2px 6px rgba(0,0,0,0.2);
                    transition: transform 0.1s;
                  }
                  .slider-custom::-webkit-slider-thumb:active {
                    transform: scale(1.2);
                  }
                  .slider-custom::-moz-range-thumb {
                    width: 16px;
                    height: 16px;
                    border: none;
                    border-radius: 50%;
                    background: \${isLight ? '#18181b' : '#fafafa'};
                    cursor: pointer;
                    box-shadow: 0 2px 6px rgba(0,0,0,0.2);
                    transition: transform 0.1s;
                  }
                  .slider-custom::-moz-range-thumb:active {
                    transform: scale(1.2);
                  }
                \`}</style>
              </div>
            </motion.div>

            <motion.hr variants={itemVariants} className={\`border-t \${borderClass}\`} />

            {/* Group 2: Display */}
            <motion.div variants={itemVariants} className="space-y-6">
              <h3 className="text-[9px] font-bold opacity-40 uppercase tracking-[0.25em]">Display</h3>
              
              <div className="space-y-3">
                <label className="text-[11px] font-semibold opacity-80 tracking-wide uppercase">Zoom Mode</label>
                <SegmentedControl 
                  value={settings.zoomMode}
                  onChange={(v) => onUpdate({ zoomMode: v as any })}
                  options={[
                    { label: 'Dynamic', value: 'dynamic', icon: <Search className="w-3.5 h-3.5" /> },
                    { label: 'Scale', value: 'page-scale', icon: <Scaling className="w-3.5 h-3.5" /> },
                    { label: 'Fill', value: 'fill-canvas', icon: <Maximize className="w-3.5 h-3.5" /> }
                  ]}
                />
              </div>

              <div className="space-y-3 pt-2">
                <label className="text-[11px] font-semibold opacity-80 tracking-wide uppercase">Environment</label>
                <SegmentedControl 
                  value={settings.theme}
                  onChange={(v) => onUpdate({ theme: v as any })}
                  options={[
                    { label: 'Light', value: 'light', icon: <Sun className="w-3.5 h-3.5" /> },
                    { label: 'Dark', value: 'dark', icon: <Moon className="w-3.5 h-3.5" /> },
                    { label: 'OLED', value: 'oled', icon: <Monitor className="w-3.5 h-3.5" /> }
                  ]}
                />
              </div>
            </motion.div>

            <motion.hr variants={itemVariants} className={\`border-t \${borderClass}\`} />

            {/* Group 3: Features */}
            <motion.div variants={itemVariants} className="space-y-6">
              <h3 className="text-[9px] font-bold opacity-40 uppercase tracking-[0.25em]">Features</h3>
              
              <div className="flex items-center justify-between">
                <span className="text-[13px] font-semibold opacity-90">Show Adjacent Panels</span>
                <ToggleSwitch checked={settings.showAdjacent} onChange={(v) => onUpdate({ showAdjacent: v })} />
              </div>

              <div className="flex items-center justify-between">
                <div className="flex flex-col">
                  <span className="text-[13px] font-semibold opacity-90">Hybrid Mode</span>
                  <span className="text-[11px] opacity-50 mt-1">See full page before panels</span>
                </div>
                <ToggleSwitch checked={settings.hybridMode} onChange={(v) => onUpdate({ hybridMode: v })} />
              </div>
            </motion.div>

            <motion.hr variants={itemVariants} className={\`border-t \${borderClass}\`} />

            {/* Advanced Settings */}
            <motion.div variants={itemVariants}>
              <button 
                onClick={() => setAdvOpen(!advOpen)}
                className="w-full flex items-center justify-between text-[12px] font-semibold tracking-wide uppercase opacity-70 hover:opacity-100 transition-opacity"
              >
                <span>Advanced</span>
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
                            className="w-full h-32 bg-black/40 text-emerald-400 font-mono text-[11px] p-3 rounded-lg border border-white/10 resize-none outline-none focus:border-white/20 transition-colors"
                          />
                          <button className="w-full py-3 rounded-xl bg-zinc-800 text-white text-[11px] uppercase tracking-widest font-bold hover:bg-zinc-700 transition-colors">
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
