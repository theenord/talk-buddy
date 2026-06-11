"use client";

import { useEffect, useRef, useState } from "react";

const HOLD_MS = 3000;

/**
 * The Grown-Ups gate: must be held for 3 seconds to open, so children can't
 * wander into settings. A progress ring fills while holding. Works with
 * touch, mouse, and keyboard (hold Enter/Space).
 */
export function HoldGearButton({ onOpen }: { onOpen: () => void }) {
  const [holding, setHolding] = useState(false);
  const timer = useRef<number | null>(null);

  const start = () => {
    if (timer.current !== null) return;
    setHolding(true);
    timer.current = window.setTimeout(() => {
      timer.current = null;
      setHolding(false);
      onOpen();
    }, HOLD_MS);
  };

  const cancel = () => {
    if (timer.current !== null) {
      window.clearTimeout(timer.current);
      timer.current = null;
    }
    setHolding(false);
  };

  useEffect(() => cancel, []);

  // r=15 → circumference ≈ 94.2
  const C = 2 * Math.PI * 15;

  return (
    <button
      type="button"
      aria-label="Grown-ups settings — hold for three seconds to open"
      title="Grown-Ups (hold 3s)"
      onPointerDown={start}
      onPointerUp={cancel}
      onPointerLeave={cancel}
      onPointerCancel={cancel}
      onKeyDown={(e) => {
        if ((e.key === "Enter" || e.key === " ") && !e.repeat) start();
      }}
      onKeyUp={cancel}
      onBlur={cancel}
      onContextMenu={(e) => e.preventDefault()}
      className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-ink-soft transition-colors hover:text-ink"
    >
      <svg
        viewBox="0 0 34 34"
        className="absolute inset-0 h-full w-full -rotate-90"
        aria-hidden="true"
      >
        <circle
          cx="17"
          cy="17"
          r="15"
          fill="none"
          stroke="#FF8A65"
          strokeWidth="3"
          strokeLinecap="round"
          strokeDasharray={C}
          strokeDashoffset={holding ? 0 : C}
          style={{
            transition: holding
              ? `stroke-dashoffset ${HOLD_MS}ms linear`
              : "none",
          }}
        />
      </svg>
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path
          d="M12 15.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7z"
          stroke="currentColor"
          strokeWidth="1.8"
        />
        <path
          d="M19.4 13.5a7.6 7.6 0 0 0 0-3l1.8-1.4-2-3.4-2.1.9a7.6 7.6 0 0 0-2.6-1.5L14.2 3h-4l-.3 2.1a7.6 7.6 0 0 0-2.6 1.5l-2.1-.9-2 3.4 1.8 1.4a7.6 7.6 0 0 0 0 3l-1.8 1.4 2 3.4 2.1-.9a7.6 7.6 0 0 0 2.6 1.5l.3 2.1h4l.3-2.1a7.6 7.6 0 0 0 2.6-1.5l2.1.9 2-3.4-1.8-1.4z"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
      </svg>
    </button>
  );
}
