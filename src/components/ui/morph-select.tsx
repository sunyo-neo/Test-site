import { useEffect, useRef, useState } from "react";
import { ChevronRight, Check } from "lucide-react";

const __TRANSITION_STYLES = `
:root {
  --morph-open-dur: 350ms;
  --morph-close-dur: 250ms;
  --morph-ease: cubic-bezier(0.34, 1.25, 0.64, 1);
  --morph-close-ease: cubic-bezier(0.22, 1, 0.36, 1);
  --morph-r-closed: 8px;
  --morph-r-open: 16px;
  --morph-fade-dur: 200ms;
  --morph-slide: 10px;
  --morph-scale: 0.95;
  --morph-blur: 2px;
}

.t-morph-container {
  position: relative;
  display: inline-flex;
  justify-content: flex-end;
}

.t-morph {
  position: absolute;
  top: 50%;
  right: 0;
  transform: translateY(-50%);
  width: var(--morph-w-closed);
  height: var(--morph-h-closed);
  border-radius: var(--morph-r-closed);
  background: transparent;
  overflow: hidden;
  transition:
    width var(--morph-close-dur) var(--morph-close-ease),
    height var(--morph-close-dur) var(--morph-close-ease),
    border-radius var(--morph-close-dur) var(--morph-close-ease),
    background var(--morph-close-dur) var(--morph-close-ease),
    box-shadow var(--morph-close-dur) var(--morph-close-ease),
    transform var(--morph-close-dur) var(--morph-close-ease);
  z-index: 10;
}

.t-morph[data-open="true"] {
  width: var(--morph-w-open);
  height: var(--morph-h-open);
  border-radius: var(--morph-r-open);
  background: var(--morph-bg-open);
  box-shadow: 0 10px 30px rgba(0,0,0,0.2);
  /* When open, we might want it to shift slightly or just expand from the right */
  transform: translateY(-16px); 
  transition:
    width var(--morph-open-dur) var(--morph-ease),
    height var(--morph-open-dur) var(--morph-ease),
    border-radius var(--morph-open-dur) var(--morph-ease),
    background var(--morph-open-dur) var(--morph-ease),
    box-shadow var(--morph-open-dur) var(--morph-ease),
    transform var(--morph-open-dur) var(--morph-ease);
  z-index: 50;
}

.t-morph-trigger {
  position: absolute;
  inset: 0 0 auto auto;
  height: var(--morph-h-closed);
  padding: 0;
  display: flex; 
  align-items: center;
  justify-content: flex-end;
  gap: 4px;
  border: 0; background: transparent; cursor: pointer;
  color: var(--morph-text-color);
  font-size: 15px;
  white-space: nowrap;
  transition:
    opacity var(--morph-fade-dur) var(--morph-close-ease),
    filter var(--morph-fade-dur) var(--morph-close-ease);
}

.t-morph[data-open="true"] .t-morph-trigger {
  opacity: 0;
  filter: blur(var(--morph-blur));
  pointer-events: none;
}

.t-morph-menu {
  position: absolute;
  inset: 0;
  opacity: 0;
  transform: scale(var(--morph-scale));
  filter: blur(var(--morph-blur));
  pointer-events: none;
  display: flex;
  flex-direction: column;
  padding: 8px;
  transition:
    opacity var(--morph-fade-dur) var(--morph-close-ease),
    transform var(--morph-open-dur) var(--morph-close-ease),
    filter var(--morph-fade-dur) var(--morph-close-ease);
}

.t-morph[data-open="true"] .t-morph-menu {
  opacity: 1;
  transform: scale(1);
  filter: blur(0);
  pointer-events: auto;
}

.t-morph-option {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 12px;
  border-radius: 8px;
  cursor: pointer;
  color: var(--morph-text-color);
  font-size: 15px;
  background: transparent;
  border: none;
  text-align: left;
  transition: background 0.15s;
  width: 100%;
}

.t-morph-option:hover {
  background: var(--morph-hover-bg);
}

@media (prefers-reduced-motion: reduce) {
  .t-morph, .t-morph-trigger, .t-morph-menu { transition: none !important; }
}
`;

if (typeof document !== "undefined" && !document.getElementById("transitions-morph-select")) {
  const __style = document.createElement("style");
  __style.id = "transitions-morph-select";
  __style.textContent = __TRANSITION_STYLES;
  document.head.appendChild(__style);
}

interface Option {
  label: string;
  value: string;
}

interface MorphSelectProps {
  value: string;
  options: Option[];
  onChange: (val: string) => void;
  isLight?: boolean;
}

export function MorphSelect({ value, options, onChange, isLight }: MorphSelectProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  
  const selectedOption = options.find(o => o.value === value) || options[0];

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent | PointerEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("pointerdown", onDown, true);
    document.addEventListener("keydown", onKey, true);
    return () => {
      document.removeEventListener("pointerdown", onDown, true);
      document.removeEventListener("keydown", onKey, true);
    };
  }, [open]);

  // Rough dimensions
  const closedHeight = 32;
  // Estimate closed width based on text
  const closedWidth = 80 + (selectedOption.label.length * 7); 
  const openWidth = 200;
  const openHeight = 16 + (options.length * 40); // 8px padding top/bottom + 40px per item

  return (
    <div 
      className="t-morph-container"
      style={{ width: closedWidth, height: closedHeight }}
    >
      <div 
        ref={ref} 
        className="t-morph" 
        data-open={open ? "true" : "false"}
        style={{
          '--morph-w-closed': `${closedWidth}px`,
          '--morph-h-closed': `${closedHeight}px`,
          '--morph-w-open': `${openWidth}px`,
          '--morph-h-open': `${openHeight}px`,
          '--morph-bg-open': isLight ? '#ffffff' : '#18181b',
          '--morph-hover-bg': isLight ? '#f4f4f5' : '#27272a',
          '--morph-text-color': isLight ? '#52525b' : '#a1a1aa',
        } as import("react").CSSProperties}
      >
        <button
          type="button"
          className="t-morph-trigger"
          aria-expanded={open ? "true" : "false"}
          onClick={(e) => { e.stopPropagation(); setOpen((v) => !v); }}
        >
          {selectedOption.label} <ChevronRight className="w-4 h-4 opacity-50" />
        </button>
        <div className="t-morph-menu" role="menu">
          {options.map((opt) => (
            <button
              key={opt.value}
              className="t-morph-option"
              onClick={() => {
                onChange(opt.value);
                setOpen(false);
              }}
            >
              <span className={opt.value === value ? (isLight ? 'text-black' : 'text-white') : ''}>
                {opt.label}
              </span>
              {opt.value === value && <Check className="w-4 h-4" />}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
