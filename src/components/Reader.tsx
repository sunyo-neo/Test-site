import { useState, useEffect, useCallback, useRef } from 'react';
import { ReaderSettings } from '../types';
import { HorizontalViewer } from './HorizontalViewer';
import { PanelViewer } from './PanelViewer';
import { ReaderOverlay } from './ReaderOverlay';
import { SettingsModal } from './SettingsModal';
import { MangaPageData } from '../utils/mockPages';

interface Props {
  pages: MangaPageData[];
  settings: ReaderSettings;
  onSettingsChange: (settings: ReaderSettings) => void;
  onBack?: () => void;
}

export function Reader({ pages, settings, onSettingsChange, onBack }: Props) {
  const [currentPage, setCurrentPage] = useState(0);
  const [showUI, setShowUI] = useState(true);
  const [showSettings, setShowSettings] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  
  // Panel zoom state
  const [isPanelZoom, setIsPanelZoom] = useState(false);
  const [currentPanelIndex, setCurrentPanelIndex] = useState(0);

  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  const resetHideTimer = useCallback(() => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    if (!showSettings && !settings.debugMode) {
      timeoutRef.current = setTimeout(() => setShowUI(false), 3500);
    }
  }, [showSettings, settings.debugMode]);

  // Auto-hide UI after 3.5 seconds of inactivity
  useEffect(() => {
    const handleActivity = () => {
      if (showUI) {
        resetHideTimer();
      }
    };

    window.addEventListener('mousemove', handleActivity);
    window.addEventListener('touchstart', handleActivity);
    window.addEventListener('keydown', handleActivity);

    if (showUI) {
      resetHideTimer();
    }

    return () => {
      window.removeEventListener('mousemove', handleActivity);
      window.removeEventListener('touchstart', handleActivity);
      window.removeEventListener('keydown', handleActivity);
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, [showUI, resetHideTimer, settings.debugMode]);

  const getPageSpread = useCallback((index: number) => {
    if (settings.pageDisplay === 'single') return [index];

    // Double page logic
    if (settings.firstPageIsCover && index === 0) return [0];

    const offsetIndex = settings.firstPageIsCover ? index - 1 : index;
    const spreadStart = index - (offsetIndex % 2);
    
    const spread = [spreadStart];
    if (spreadStart + 1 < pages.length) {
      spread.push(spreadStart + 1);
    }
    
    return spread;
  }, [settings.readingMode, settings.pageDisplay, settings.firstPageIsCover, pages.length]);

  const navigatePage = useCallback((direction: 'next' | 'prev') => {
    setShowUI(false);
    setIsPanelZoom(false); // Make sure we stay in full page mode when jumping between pages
    const currentSpread = getPageSpread(currentPage);
    if (direction === 'next') {
      const nextIndex = currentSpread[currentSpread.length - 1] + 1;
      if (nextIndex < pages.length) {
        setCurrentPage(nextIndex);
      }
    } else {
      const prevIndex = currentSpread[0] - 1;
      if (prevIndex >= 0) {
        const prevSpread = getPageSpread(prevIndex);
        setCurrentPage(prevSpread[0]);
      }
    }
  }, [currentPage, getPageSpread, pages.length]);

  const navigateScroll = useCallback((direction: 'next' | 'prev') => {
    setShowUI(false);
    
    if (!isPanelZoom) {
      if (direction === 'next') {
        const panels = pages[currentPage]?.panels || [];
        if (panels.length > 0) {
          setCurrentPanelIndex(0);
          setIsPanelZoom(true);
        } else {
          // Move to next page
          const currentSpread = getPageSpread(currentPage);
          const nextIndex = currentSpread[currentSpread.length - 1] + 1;
          if (nextIndex < pages.length) setCurrentPage(nextIndex);
        }
      } else {
        const prevIndex = currentPage - 1;
        if (prevIndex >= 0) {
          setCurrentPage(prevIndex);
          const prevPanels = pages[prevIndex]?.panels || [];
          if (prevPanels.length > 0) {
            setCurrentPanelIndex(prevPanels.length - 1);
            setIsPanelZoom(true);
          }
        }
      }
    } else {
      const panels = pages[currentPage]?.panels || [];
      if (direction === 'next') {
        if (currentPanelIndex + 1 < panels.length) {
          setCurrentPanelIndex(currentPanelIndex + 1);
        } else {
          // Move to next page
          const nextIndex = currentPage + 1;
          if (nextIndex < pages.length) {
            setCurrentPage(nextIndex);
            if (settings.hybridMode) {
              setIsPanelZoom(false);
            } else {
              setCurrentPanelIndex(0);
            }
          } else {
             setIsPanelZoom(false);
          }
        }
      } else {
        if (currentPanelIndex - 1 >= 0) {
          setCurrentPanelIndex(currentPanelIndex - 1);
        } else {
          // Move to prev page
          if (settings.hybridMode) {
            setIsPanelZoom(false);
          } else {
            const prevIndex = currentPage - 1;
            if (prevIndex >= 0) {
              setCurrentPage(prevIndex);
              const prevPanels = pages[prevIndex]?.panels || [];
              setCurrentPanelIndex(prevPanels.length > 0 ? prevPanels.length - 1 : 0);
            } else {
              setIsPanelZoom(false);
            }
          }
        }
      }
    }
  }, [currentPage, getPageSpread, pages, isPanelZoom, currentPanelIndex, settings.hybridMode]);

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (showSettings) return;

      if (e.key === 'ArrowRight') {
        if (!isPanelZoom) navigatePage(settings.readingMode === 'rtl' ? 'prev' : 'next');
      } else if (e.key === 'ArrowLeft') {
        if (!isPanelZoom) navigatePage(settings.readingMode === 'rtl' ? 'next' : 'prev');
      } else if (e.key === 'ArrowDown') {
        navigateScroll('next');
      } else if (e.key === 'ArrowUp') {
        navigateScroll('prev');
      } else if (e.key === ' ') {
        e.preventDefault();
        navigateScroll('next');
      } else if (e.key === 'Escape') {
        setShowUI(true);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [navigatePage, navigateScroll, settings.readingMode, showSettings, isPanelZoom]);

  // Wheel navigation
  useEffect(() => {
    let wheelTimeout: ReturnType<typeof setTimeout> | null = null;
    let accumulatedDelta = 0;
    
    const handleWheel = (e: WheelEvent) => {
      if (showSettings) return;
      if (wheelTimeout) return;

      accumulatedDelta += e.deltaY;
      
      if (accumulatedDelta > 50) {
        accumulatedDelta = 0;
        navigateScroll('next');
        wheelTimeout = setTimeout(() => { wheelTimeout = null; }, 400);
      } else if (accumulatedDelta < -50) {
        accumulatedDelta = 0;
        navigateScroll('prev');
        wheelTimeout = setTimeout(() => { wheelTimeout = null; }, 400);
      }
    };

    window.addEventListener('wheel', handleWheel, { passive: true });
    return () => window.removeEventListener('wheel', handleWheel);
  }, [navigateScroll, showSettings]);

  const handleZoneClick = (zone: 'left' | 'right' | 'center') => {
    if (isPanelZoom) {
      // In guided view, taping anywhere brings up UI
      setShowUI((prev) => !prev);
    } else {
      if (zone === 'center') {
        setShowUI((prev) => !prev);
      } else if (zone === 'left') {
        navigatePage(settings.readingMode === 'rtl' ? 'next' : 'prev');
      } else if (zone === 'right') {
        navigatePage(settings.readingMode === 'rtl' ? 'prev' : 'next');
      }
    }
  };

  const handleSwipe = (direction: 'left' | 'right' | 'up' | 'down') => {
    if (direction === 'up') {
      navigateScroll('next');
    } else if (direction === 'down') {
      navigateScroll('prev');
    } else if (direction === 'left') {
      navigatePage(settings.readingMode === 'rtl' ? 'prev' : 'next');
    } else if (direction === 'right') {
      navigatePage(settings.readingMode === 'rtl' ? 'next' : 'prev');
    }
  };

  const handleToggleFullscreen = async () => {
    if (!document.fullscreenElement) {
      await document.documentElement.requestFullscreen().catch(() => {});
      setIsFullscreen(true);
    } else {
      await document.exitFullscreen().catch(() => {});
      setIsFullscreen(false);
    }
  };

  useEffect(() => {
    const onFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    document.addEventListener('fullscreenchange', onFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', onFullscreenChange);
  }, []);

  const updateSettings = (newSettings: Partial<ReaderSettings>) => {
    onSettingsChange({ ...settings, ...newSettings });
  };

  const currentSpread = getPageSpread(currentPage);
  const panels = pages[currentPage]?.panels || [];
  const currentPanel = panels[currentPanelIndex] || panels[0];

  return (
    <div className="relative w-full h-screen font-sans">
      {isPanelZoom ? (
        <PanelViewer
          imageUrl={pages[currentPage]?.url}
          panel={currentPanel}
          settings={settings}
          onClickZone={handleZoneClick}
          onSwipe={handleSwipe}
        />
      ) : (
        <HorizontalViewer
          pages={pages}
          spread={currentSpread}
          settings={settings}
          onClickZone={handleZoneClick}
          onSwipe={handleSwipe}
        />
      )}

      <ReaderOverlay
        visible={showUI}
        currentPage={currentPage}
        totalPages={pages.length}
        title="Sample Manga Title"
        theme={settings.theme}
        isFullscreen={isFullscreen}
        isPanelZoom={isPanelZoom}
        debugMode={settings.debugMode}
        onToggleFullscreen={handleToggleFullscreen}
        onOpenSettings={() => setShowSettings(true)}
        onProgressChange={setCurrentPage}
        onBack={onBack || (() => console.log('Go back'))}
        onExitPanelZoom={() => setIsPanelZoom(false)}
        onThemeToggle={() => {
          const themes: ('light' | 'dark' | 'oled')[] = ['light', 'dark', 'oled'];
          const currentIndex = themes.indexOf(settings.theme);
          updateSettings({ theme: themes[(currentIndex + 1) % themes.length] });
        }}
        onToggleDebug={() => updateSettings({ debugMode: !settings.debugMode })}
        onCopyDebug={() => {
          navigator.clipboard.writeText(JSON.stringify(settings, null, 2));
        }}
      />

      <SettingsModal
        isOpen={showSettings}
        onClose={() => setShowSettings(false)}
        settings={settings}
        onUpdate={updateSettings}
      />
    </div>
  );
}
