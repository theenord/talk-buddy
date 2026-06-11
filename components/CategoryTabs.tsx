"use client";

import { CATEGORIES } from "@/lib/vocabulary";
import { PictogramImage } from "./PictogramImage";

/** Bottom navigation: Home always first, one tab per category. */
export function CategoryTabs({
  active,
  onSelect,
}: {
  active: string;
  onSelect: (id: string) => void;
}) {
  return (
    <nav aria-label="Categories" className="shrink-0 px-2 pb-1">
      <div className="flex gap-1 overflow-x-auto rounded-2xl bg-[#F1EAE0] p-1.5 sm:gap-1.5">
        {CATEGORIES.map((cat) => {
          const isActive = cat.id === active;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => onSelect(cat.id)}
              onContextMenu={(e) => e.preventDefault()}
              aria-label={`${cat.label} category`}
              aria-current={isActive ? "page" : undefined}
              className={`pressable flex min-w-[64px] flex-1 flex-col items-center rounded-xl px-2 py-1 sm:min-w-[76px] ${
                isActive ? "bg-white shadow-card" : "opacity-75"
              }`}
            >
              <PictogramImage
                icon={cat.icon}
                className="h-7 w-7 object-contain sm:h-8 sm:w-8"
              />
              <span className="text-[10px] font-extrabold text-ink sm:text-xs">
                {cat.label}
              </span>
            </button>
          );
        })}
      </div>
      <p className="px-1 pt-0.5 text-center text-[8px] leading-tight text-ink-soft sm:text-[9px]">
        Pictograms by Sergio Palao / ARASAAC (arasaac.org), CC BY-NC-SA.
        Government of Aragón, Spain.
      </p>
    </nav>
  );
}
