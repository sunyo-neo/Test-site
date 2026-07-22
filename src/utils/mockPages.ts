import { Panel } from '../types';

export interface MangaPageData {
  url: string;
  panels: Panel[];
}

const LAYOUTS: Panel[][] = [
  // Layout 0: 3 horizontal panels
  [
    { x: 5, y: 5, w: 90, h: 26 },
    { x: 5, y: 35, w: 90, h: 26 },
    { x: 5, y: 65, w: 90, h: 30 }
  ],
  // Layout 1: 4 grid-ish panels
  [
    { x: 5, y: 5, w: 43, h: 45 },
    { x: 52, y: 5, w: 43, h: 45 },
    { x: 5, y: 54, w: 90, h: 41 }
  ],
  // Layout 2: 5 mixed panels
  [
    { x: 5, y: 5, w: 90, h: 30 },
    { x: 5, y: 39, w: 30, h: 26 },
    { x: 39, y: 39, w: 56, h: 26 },
    { x: 5, y: 69, w: 43, h: 26 },
    { x: 52, y: 69, w: 43, h: 26 }
  ],
  // Layout 3: Splash page
  [
    { x: 5, y: 5, w: 90, h: 90 }
  ],
  // Layout 4: Mixed
  [
    { x: 5, y: 5, w: 60, h: 60 },
    { x: 69, y: 5, w: 26, h: 30 },
    { x: 69, y: 39, w: 26, h: 26 },
    { x: 5, y: 69, w: 90, h: 26 }
  ]
];

export function generateMangaPages(count: number): MangaPageData[] {
  const pages: MangaPageData[] = [];
  const width = 1200;
  const height = 1600;

  for (let i = 0; i < count; i++) {
    const layout = LAYOUTS[i % LAYOUTS.length];
    
    // Reverse panels horizontally if even, to create right-to-left variety? Or just keep them?
    // Let's just use the layout.
    
    const bgColor = '#ffffff';
    const strokeColor = '#000000';
    const panelBg = '#f9f9f9';

    let svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 100 100" preserveAspectRatio="none">`;
    svg += `<rect width="100" height="100" fill="${bgColor}" />`;
    svg += `<text x="50" y="3" font-family="sans-serif" font-size="2" fill="${strokeColor}" text-anchor="middle">Page ${i + 1}</text>`;

    layout.forEach((p, index) => {
      svg += `<rect x="${p.x}" y="${p.y}" width="${p.w}" height="${p.h}" fill="${panelBg}" stroke="${strokeColor}" stroke-width="0.5" />`;
      // Center text in panel
      svg += `<text x="${p.x + p.w / 2}" y="${p.y + p.h / 2}" font-family="sans-serif" font-size="4" fill="${strokeColor}" text-anchor="middle" dominant-baseline="middle">Panel ${index + 1}</text>`;
    });

    svg += `</svg>`;
    
    const encodedSvg = 'data:image/svg+xml;utf8,' + encodeURIComponent(svg);
    
    pages.push({
      url: encodedSvg,
      panels: layout
    });
  }

  return pages;
}
