/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { Reader } from './components/Reader';
import { ReaderSettings } from './types';
import { ShatterButton } from './components/ui/shatter-button';
import { generateMangaPages, MangaPageData } from './utils/mockPages';

const MOCK_DATA: MangaPageData[] = generateMangaPages(10);

export default function App() {
  const [view, setView] = useState<'home' | 'reader'>('home');
  const [settings, setSettings] = useState<ReaderSettings>({
    readingMode: 'rtl',
    pageDisplay: 'single',
    theme: 'dark',
    firstPageIsCover: true,
    padding: 5,
    zoomMode: 'dynamic',
    showAdjacent: true,
    hybridMode: false,
    debugMode: false,
  });

  const getThemeBg = () => {
    switch (settings.theme) {
      case 'light': return 'bg-[#f4f4f5] text-zinc-900';
      case 'oled': return 'bg-black text-zinc-400';
      case 'dark': default: return 'bg-[#0a0a0a] text-zinc-200';
    }
  };

  if (view === 'home') {
    return (
      <div className={`min-h-screen flex flex-col items-center justify-center transition-colors duration-500 ease-out relative ${getThemeBg()}`}>
        <div className="absolute inset-0 pointer-events-none bg-noise opacity-50 mix-blend-overlay"></div>
        <h1 className="text-4xl font-bold mb-8 relative z-10 tracking-[0.2em] uppercase opacity-90">Zenith</h1>
        <ShatterButton 
          shatterColor={settings.theme === 'light' ? '#09090b' : '#fafafa'} 
          onClick={() => setView('reader')}
          className="tracking-[0.1em] uppercase text-sm px-8 py-4 rounded-xl"
        >
          Open Reader
        </ShatterButton>
      </div>
    );
  }

  return (
    <div className={`min-h-screen transition-colors duration-500 ease-out relative ${getThemeBg()}`}>
      <div className="absolute inset-0 pointer-events-none bg-noise opacity-50 mix-blend-overlay"></div>
      <Reader pages={MOCK_DATA} settings={settings} onSettingsChange={setSettings} onBack={() => setView('home')} />
    </div>
  );
}
