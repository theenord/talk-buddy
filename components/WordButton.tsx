"use client";

import { WORD_COLORS, type Word } from "@/lib/vocabulary";
import { PictogramImage } from "./PictogramImage";

/**
 * A big, physically-pressable picture button: colored frame (Fitzgerald key),
 * white inner card with the pictogram, bold rounded label beneath.
 */
export function WordButton({
  word,
  big,
  onTap,
}: {
  word: Word;
  /** Beginner mode renders larger buttons and labels. */
  big?: boolean;
  onTap: (word: Word) => void;
}) {
  const c = WORD_COLORS[word.type];
  return (
    <button
      type="button"
      onClick={() => onTap(word)}
      onContextMenu={(e) => e.preventDefault()}
      aria-label={word.label}
      className={`pressable flex min-h-[110px] flex-col rounded-2xl border-b-4 p-1.5 shadow-card sm:p-2 ${
        big ? "rounded-3xl" : ""
      }`}
      style={{ backgroundColor: c.bg, borderBottomColor: c.border }}
    >
      <span className="pointer-events-none flex min-h-0 w-full flex-1 items-center justify-center overflow-hidden rounded-xl bg-white/90 p-1.5">
        <PictogramImage
          icon={word.icon}
          className="h-full w-full rounded-lg object-contain"
        />
      </span>
      <span
        className={`pointer-events-none mt-1 block w-full truncate text-center font-extrabold leading-tight text-ink ${
          big ? "text-xl sm:text-2xl" : "text-sm sm:text-base md:text-lg"
        }`}
      >
        {word.label}
      </span>
    </button>
  );
}
