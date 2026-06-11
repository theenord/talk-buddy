"use client";

import { SIDEBAR_ACTIONS, type SidebarAction } from "@/lib/vocabulary";
import { PictogramImage } from "./PictogramImage";

function ActionIcon({ icon }: { icon: string }) {
  if (icon === "check") {
    return (
      <svg viewBox="0 0 24 24" className="h-3/5 w-3/5" fill="none" aria-hidden="true">
        <path
          d="m4.5 12.5 5 5L19.5 7"
          stroke="#2F5E3C"
          strokeWidth="4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }
  if (icon === "cross") {
    return (
      <svg viewBox="0 0 24 24" className="h-3/5 w-3/5" fill="none" aria-hidden="true">
        <path
          d="m6 6 12 12M18 6 6 18"
          stroke="#9E3B3B"
          strokeWidth="4"
          strokeLinecap="round"
        />
      </svg>
    );
  }
  return <PictogramImage icon={icon} className="h-full w-full object-contain" />;
}

/** Quick-access column: YES / NO / HELP / Oops / Look! — always visible. */
export function Sidebar({
  onAction,
}: {
  onAction: (action: SidebarAction) => void;
}) {
  return (
    <aside
      aria-label="Quick words"
      className="flex w-[88px] shrink-0 flex-col gap-2 p-2 pr-0 sm:w-[104px] md:w-[120px] md:gap-2.5"
    >
      {SIDEBAR_ACTIONS.map((a) => (
        <button
          key={a.id}
          type="button"
          onClick={() => onAction(a)}
          onContextMenu={(e) => e.preventDefault()}
          aria-label={`${a.label}: says ${a.speak}`}
          className="pressable flex min-h-0 flex-1 flex-col items-center justify-center rounded-2xl border-b-4 p-1 shadow-card"
          style={{ backgroundColor: a.bg, borderBottomColor: a.border }}
        >
          <span className="pointer-events-none flex min-h-0 w-[72%] flex-1 items-center justify-center overflow-hidden rounded-xl bg-white/80 p-1">
            <ActionIcon icon={a.icon} />
          </span>
          <span className="pointer-events-none mt-0.5 text-xs font-black text-ink sm:text-sm">
            {a.label}
          </span>
        </button>
      ))}
    </aside>
  );
}
