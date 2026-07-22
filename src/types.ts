export type ReadingMode = 'ltr' | 'rtl';
export type PageDisplay = 'single' | 'double';
export type Theme = 'light' | 'dark' | 'oled';
export type ZoomMode = 'dynamic' | 'page-scale' | 'fill-canvas';
export type ViewMode = 'guided' | 'free';

export interface Panel {
  x: number; // percentage 0-100
  y: number;
  w: number;
  h: number;
}

export interface ReaderSettings {
  readingMode: ReadingMode;
  pageDisplay: PageDisplay;
  theme: Theme;
  firstPageIsCover: boolean;
  
  padding: number;
  zoomMode: ZoomMode;
  showAdjacent: boolean;
  hybridMode: boolean;
  debugMode: boolean;
}
