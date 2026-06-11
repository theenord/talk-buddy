"use client";

import { useEffect, useRef } from "react";
import { WORD_COLORS } from "@/lib/vocabulary";
import { PictogramImage } from "./PictogramImage";
import type { Chip } from "./TalkBuddyApp";

/**
 * The sentence strip: chips glide in as words are tapped; tapping the strip
 * (or ▶) speaks the whole sentence while chips highlight word by word.
 */
export function SentenceStrip({
  chips,
  speakingIndex,
  onSpeak,
  onBackspace,
  onClear,
}: {
  chips: Chip[];
  /** Index of the chip currently being spoken, or null. */
  speakingIndex: number | null;
  onSpeak: () => void;
  onBackspace: () => void;
  onClear: () => void;
}) {
  const scrollRef = useRef<HTMLDivElement>(null);

  // Keep the newest chip in view.
  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTo({ left: el.scrollWidth, behavior: "smooth" });
  }, [chips.length]);

  const sentence = chips.map((c) => c.label).join(" ");

  return (
    <div className="flex min-w-0 flex-1 items-stretch gap-2">
      <button
        type="button"
        onClick={onSpeak}
        onContextMenu={(e) => e.preventDefault()}
        aria-label={
          sentence ? `Sentence: ${sentence}. Tap to speak it` : "Sentence strip, empty"
        }
        className="pressable flex min-w-0 flex-1 items-center rounded-2xl border-b-4 border-[#E5DCCF] bg-white px-2 py-1.5 text-left shadow-card"
      >
        <div
          ref={scrollRef}
          className="flex min-w-0 flex-1 items-center gap-1.5 overflow-x-auto"
        >
          {chips.length === 0 ? (
            <span className="px-2 text-sm font-bold text-ink-soft sm:text-base">
              Tap pictures to talk…
            </span>
          ) : (
            chips.map((chip, i) => {
              const c = WORD_COLORS[chip.type];
              const speaking = speakingIndex === i;
              return (
                <span
                  key={chip.uid}
                  className={`animate-chip-in flex shrink-0 flex-col items-center rounded-xl px-2 py-1 transition-transform duration-200 ${
                    speaking ? "scale-110 ring-4 ring-accent" : ""
                  }`}
                  style={{ backgroundColor: c.chip }}
                >
                  <PictogramImage
                    icon={chip.icon}
                    className="h-9 w-9 rounded object-contain sm:h-11 sm:w-11"
                  />
                  <span className="max-w-20 truncate text-[10px] font-extrabold leading-tight text-ink sm:text-xs">
                    {chip.label}
                  </span>
                </span>
              );
            })
          )}
        </div>
      </button>

      <button
        type="button"
        onClick={onBackspace}
        onContextMenu={(e) => e.preventDefault()}
        aria-label="Remove last word"
        disabled={chips.length === 0}
        className="pressable flex w-12 shrink-0 items-center justify-center rounded-2xl border-b-4 border-[#E3CD7C] bg-[#FFF3C4] shadow-card disabled:opacity-40 sm:w-14"
      >
        <svg width="26" height="26" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M8.2 5h11.3A1.5 1.5 0 0 1 21 6.5v11a1.5 1.5 0 0 1-1.5 1.5H8.2a1.5 1.5 0 0 1-1.15-.54L2.5 13a1.5 1.5 0 0 1 0-1.92l4.55-5.54A1.5 1.5 0 0 1 8.2 5z"
            fill="#4A3F38"
          />
          <path
            d="m11.5 9.5 5 5m0-5-5 5"
            stroke="#FFF3C4"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
      </button>

      <button
        type="button"
        onClick={onClear}
        onContextMenu={(e) => e.preventDefault()}
        aria-label="Clear sentence"
        disabled={chips.length === 0}
        className="pressable flex w-12 shrink-0 items-center justify-center rounded-2xl border-b-4 border-[#E49C9C] bg-[#FAD4D4] shadow-card disabled:opacity-40 sm:w-14"
      >
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M5 7h14m-9-2.5h4M7 7l.8 12a1.5 1.5 0 0 0 1.5 1.4h5.4a1.5 1.5 0 0 0 1.5-1.4L17 7m-7 3.5v6m4-6v6"
            stroke="#4A3F38"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>

      <button
        type="button"
        onClick={onSpeak}
        onContextMenu={(e) => e.preventDefault()}
        aria-label="Speak the sentence"
        disabled={chips.length === 0}
        className="pressable flex w-14 shrink-0 items-center justify-center rounded-2xl border-b-4 border-[#7FB88D] bg-[#A9DCB5] shadow-card disabled:opacity-40 sm:w-16"
      >
        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M8.5 5.8v12.4a1 1 0 0 0 1.53.85l9.9-6.2a1 1 0 0 0 0-1.7l-9.9-6.2a1 1 0 0 0-1.53.85z"
            fill="#2F5E3C"
          />
        </svg>
      </button>
    </div>
  );
}
