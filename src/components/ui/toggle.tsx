import { useState, useEffect } from "react";

// ── Styles ──────────────────────────────────────────────
// Auto-injected on first import. Idempotent (guarded by
// the element id) and SSR-safe (no-ops without document).
const __TRANSITION_STYLES = `
:root {
  --toggle-dur: 350ms;
  --toggle-travel: 14.66px;
  --toggle-ov1: 1px;
  --toggle-ov2: 0px;
  --toggle-track: 0ms;
  --toggle-ease: cubic-bezier(0.34, 1.35, 0.64, 1);
  --toggle-bg-off: #e4e4e7;
  --toggle-bg-on: #18181b;
  --toggle-thumb: #ffffff;
}

.dark-theme-toggle {
  --toggle-bg-off: #52525b;
  --toggle-bg-on: #ffffff;
  --toggle-thumb: #18181b;
}

.t-toggle {
  appearance: none;
  border: none;
  width: 44px;
  height: 24px;
  border-radius: 9999px;
  background: var(--toggle-bg-off);
  position: relative;
  cursor: pointer;
  padding: 4px;
  display: flex;
  align-items: center;
  transition: background var(--toggle-track) var(--toggle-ease);
}
.t-toggle[data-on="true"] {
  background: var(--toggle-bg-on);
}
.t-toggle-thumb { 
  display: block;
  width: 16px;
  height: 16px;
  border-radius: 50%;
  background: var(--toggle-thumb);
  box-shadow: 0 1px 3px rgba(0,0,0,0.1);
  translate: 0 0; 
  will-change: translate; 
}
.t-toggle[data-on="true"] .t-toggle-thumb { translate: 20px 0; }
.t-toggle.is-init[data-on="true"] .t-toggle-thumb { animation: t-toggle-on var(--toggle-dur) var(--toggle-ease) both; }
.t-toggle.is-init[data-on="false"] .t-toggle-thumb { animation: t-toggle-off var(--toggle-dur) var(--toggle-ease) both; }
@keyframes t-toggle-on {
  0% { translate: 0 0; }
  55% { translate: calc(20px + var(--toggle-ov1)) 0; }
  80% { translate: calc(20px - var(--toggle-ov2)) 0; }
  100% { translate: 20px 0; }
}
@keyframes t-toggle-off {
  0% { translate: 20px 0; }
  55% { translate: calc(0px - var(--toggle-ov1)) 0; }
  80% { translate: var(--toggle-ov2) 0; }
  100% { translate: 0 0; }
}

@media (prefers-reduced-motion: reduce) {
  .t-toggle-thumb { animation: none !important; }
}
`;
if (typeof document !== "undefined" && !document.getElementById("transitions-p27")) {
  const __style = document.createElement("style");
  __style.id = "transitions-p27";
  __style.textContent = __TRANSITION_STYLES;
  document.head.appendChild(__style);
}

// Pair with the CSS from the CSS tab. `.is-init` gates the keyframes so the
// "off" animation doesn't play on mount; flipping `data-on` swaps the
// animation, which restarts the double-bounce thumb travel.
export function Toggle({ 
  checked, 
  onChange,
  isLight
}: { 
  checked: boolean; 
  onChange: (v: boolean) => void;
  isLight?: boolean;
}) {
  const [init, setInit] = useState(false);

  // Sync internal init state if checked prop changes externally after mount
  useEffect(() => {
    if (!init && checked !== undefined) {
      // we don't necessarily want to animate on first mount, but we want to allow animation after first click
    }
  }, [checked]);

  return (
    <button
      type="button"
      className={`t-toggle ${init ? "is-init" : ""} ${!isLight ? "dark-theme-toggle" : ""}`}
      role="switch"
      aria-checked={checked}
      data-on={checked ? "true" : "false"}
      onClick={() => { setInit(true); onChange(!checked); }}
    >
      <span className="t-toggle-thumb" aria-hidden="true" />
    </button>
  );
}
