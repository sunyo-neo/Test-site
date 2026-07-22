import React, { useEffect, useRef, useState } from "react";

const __TRANSITION_STYLES = `
:root {
  --tabs-dur: 250ms;
  --tabs-ease: cubic-bezier(0.22, 1, 0.36, 1);
  --tabs-text-muted: rgba(15, 15, 15, 0.8);
  --tabs-text-active: #0f0f0f;
  --tabs-bar-bg: rgba(0, 0, 0, 0.05);
  --tabs-pill-bg: #ffffff;
}
.dark-theme-tabs {
  --tabs-text-muted: rgba(255, 255, 255, 0.7);
  --tabs-text-active: #ffffff;
  --tabs-bar-bg: rgba(255, 255, 255, 0.05);
  --tabs-pill-bg: #18181b;
}

.t-tabs {
  position: relative;
  display: flex;
  width: 100%;
  align-items: center;
  gap: 3px;
  padding: 3px;
  border-radius: 48px;
  background: var(--tabs-bar-bg);
}
.t-tab {
  position: relative;
  appearance: none;
  border: 0;
  background: transparent;
  flex: 1;
  height: 30px;
  padding: 4px 12px;
  color: var(--tabs-text-muted);
  cursor: pointer;
  border-radius: 48px;
  z-index: 1;
  transition: color var(--tabs-dur) var(--tabs-ease);
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  font-size: 10px;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  font-weight: 600;
}
.t-tab:not([aria-selected="true"]):hover,
.t-tab[aria-selected="true"] {
  color: var(--tabs-text-active);
}

.t-tabs-pill {
  position: absolute;
  top: 3px;
  left: 0;
  height: 30px;
  width: 0;
  background: var(--tabs-pill-bg);
  border-radius: 48px;
  transform: translateX(0);
  transition:
    transform var(--tabs-dur) var(--tabs-ease),
    width     var(--tabs-dur) var(--tabs-ease);
  will-change: transform, width;
  z-index: 0;
  pointer-events: none;
  box-shadow: 0 1px 3px rgba(0,0,0,0.1);
  border: 1px solid rgba(0,0,0,0.05);
}
.dark-theme-tabs .t-tabs-pill {
  border: 1px solid rgba(255,255,255,0.05);
  box-shadow: 0 1px 3px rgba(0,0,0,0.2);
}

@media (prefers-reduced-motion: reduce) {
  .t-tabs-pill, .t-tab { transition: none !important; }
}
`;

if (typeof document !== "undefined" && !document.getElementById("transitions-p16")) {
  const __style = document.createElement("style");
  __style.id = "transitions-p16";
  __style.textContent = __TRANSITION_STYLES;
  document.head.appendChild(__style);
}

interface TabOption {
  label: string;
  value: string;
  icon?: React.ReactNode;
}

interface Props {
  options: TabOption[];
  value: string;
  onChange: (value: string) => void;
  isLight?: boolean;
}

export function SlidingTabs({ options, value, onChange, isLight = true }: Props) {
  const rootRef = useRef<HTMLDivElement>(null);
  const pillRef = useRef<HTMLSpanElement>(null);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  
  const activeIndex = Math.max(0, options.findIndex(o => o.value === value));

  const moveTo = (idx: number, animate: boolean) => {
    const tab = tabRefs.current[idx];
    const pill = pillRef.current;
    if (!tab || !pill) return;
    const left = tab.offsetLeft;
    const width = tab.offsetWidth;
    if (!animate) {
      const prev = pill.style.transition;
      pill.style.transition = "none";
      pill.style.transform = `translateX(${left}px)`;
      pill.style.width = `${width}px`;
      void pill.offsetWidth;
      pill.style.transition = prev;
    } else {
      pill.style.transform = `translateX(${left}px)`;
      pill.style.width = `${width}px`;
    }
  };

  const isMounted = useRef(false);

  useEffect(() => {
    if (!isMounted.current) {
      const id = window.requestAnimationFrame(() => moveTo(activeIndex, false));
      isMounted.current = true;
      return () => window.cancelAnimationFrame(id);
    } else {
      moveTo(activeIndex, true);
    }
  }, [activeIndex]);

  useEffect(() => {
    const onResize = () => moveTo(activeIndex, false);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [activeIndex]);

  return (
    <div ref={rootRef} className={`t-tabs ${!isLight ? 'dark-theme-tabs' : ''}`} role="tablist">
      <span ref={pillRef} className="t-tabs-pill" aria-hidden="true" />
      {options.map((opt, i) => (
        <button
          key={opt.value}
          ref={(el) => { tabRefs.current[i] = el; }}
          type="button"
          className="t-tab"
          role="tab"
          aria-selected={i === activeIndex}
          onClick={() => onChange(opt.value)}
        >
          {opt.icon && <span className={i === activeIndex ? 'opacity-100' : 'opacity-70'}>{opt.icon}</span>}
          <span className="mt-[1px]">{opt.label}</span>
        </button>
      ))}
    </div>
  );
}
