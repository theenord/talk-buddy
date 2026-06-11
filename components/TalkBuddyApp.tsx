"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  CATEGORIES,
  getCategory,
  type SidebarAction,
  type Word,
} from "@/lib/vocabulary";
import {
  DEFAULT_SETTINGS,
  loadSettings,
  saveSettings,
  type CustomWord,
  type Settings,
  type WordOverride,
} from "@/lib/settings";
import { speak, stopSpeaking } from "@/lib/speech";
import { playChime } from "@/lib/audio";
import { Logo } from "./Logo";
import { WordButton } from "./WordButton";
import { SentenceStrip } from "./SentenceStrip";
import { Sidebar } from "./Sidebar";
import { CategoryTabs } from "./CategoryTabs";
import { HoldGearButton } from "./HoldGearButton";
import { GrownUpsPanel } from "./GrownUpsPanel";
import { PWARegister } from "./PWARegister";

export interface Chip {
  uid: string;
  label: string;
  speak: string;
  icon: string;
  type: Word["type"];
}

let chipCounter = 0;

const GRID_COLS: Record<Settings["gridSize"], string> = {
  beginner: "grid-cols-2 landscape:grid-cols-4",
  standard: "grid-cols-3 md:portrait:grid-cols-4 md:landscape:grid-cols-5",
  advanced: "grid-cols-4 md:portrait:grid-cols-5 md:landscape:grid-cols-7",
};

export function TalkBuddyApp() {
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  const [categoryId, setCategoryId] = useState("home");
  const [chips, setChips] = useState<Chip[]>([]);
  const [speakingIndex, setSpeakingIndex] = useState<number | null>(null);
  const [grownUpsOpen, setGrownUpsOpen] = useState(false);
  const gridRef = useRef<HTMLDivElement>(null);

  // Load persisted settings after mount (localStorage isn't available in SSR).
  useEffect(() => {
    setSettings(loadSettings());
  }, []);

  const update = useCallback((patch: Partial<Settings>) => {
    setSettings((prev) => {
      const next = { ...prev, ...patch };
      saveSettings(next);
      return next;
    });
  }, []);

  /* ------------------------- vocabulary with overrides ------------------------ */

  const words = useMemo(() => {
    const cat = getCategory(categoryId) ?? CATEGORIES[0];
    const base = cat.words
      .filter((w) => (settings.gridSize === "advanced" ? true : !w.advanced))
      .filter((w) => (settings.gridSize === "beginner" ? w.beginner : true))
      .map((w) => {
        const o = settings.overrides[w.id];
        if (!o) return w;
        if (o.hidden) return null;
        return {
          ...w,
          label: o.label?.trim() ? o.label : w.label,
          speak: o.speak?.trim() ? o.speak : w.speak,
          icon: o.icon ?? w.icon,
        };
      })
      .filter((w): w is Word => w !== null);
    const customs: Word[] = (settings.customWords[cat.id] ?? []).map((c) => ({
      id: c.id,
      label: c.label,
      speak: c.speak,
      icon: c.icon,
      type: c.type,
    }));
    return [...base, ...customs];
  }, [categoryId, settings.gridSize, settings.overrides, settings.customWords]);

  /* --------------------------------- speaking --------------------------------- */

  const speakOpts = useCallback(
    () => ({
      voiceURI: settings.voiceURI,
      rate: settings.rate,
      pitch: settings.pitch,
    }),
    [settings.voiceURI, settings.rate, settings.pitch]
  );

  const tapWord = useCallback(
    (word: Word) => {
      setSpeakingIndex(null);
      speak(word.speak, speakOpts());
      if (settings.sentenceMode) {
        setChips((prev) =>
          prev.length >= 14
            ? prev
            : [
                ...prev,
                {
                  uid: `chip-${chipCounter++}`,
                  label: word.label,
                  speak: word.speak,
                  icon: word.icon,
                  type: word.type,
                },
              ]
        );
      }
    },
    [settings.sentenceMode, speakOpts]
  );

  const speakSentence = useCallback(() => {
    if (chips.length === 0) return;
    // Map utterance character positions back to chips so they can highlight
    // word-by-word via SpeechSynthesisUtterance boundary events.
    const starts: number[] = [];
    let text = "";
    for (const chip of chips) {
      starts.push(text.length);
      text += (text ? " " : "") + chip.speak;
    }
    setSpeakingIndex(0);
    speak(text, {
      ...speakOpts(),
      onBoundary: (charIndex) => {
        let idx = 0;
        for (let i = 0; i < starts.length; i++) {
          if (charIndex >= starts[i]) idx = i;
        }
        setSpeakingIndex(idx);
      },
      onEnd: () => setSpeakingIndex(null),
    });
  }, [chips, speakOpts]);

  const onSidebarAction = useCallback(
    (action: SidebarAction) => {
      setSpeakingIndex(null);
      if (action.action === "chime") {
        playChime();
        // let the chime ring before the voice comes in
        window.setTimeout(() => speak(action.speak, speakOpts()), 420);
      } else {
        speak(action.speak, speakOpts());
      }
      if (action.action === "undo") {
        setChips((prev) => prev.slice(0, -1));
      }
    },
    [speakOpts]
  );

  const backspace = useCallback(() => {
    stopSpeaking();
    setSpeakingIndex(null);
    setChips((prev) => prev.slice(0, -1));
  }, []);

  const clear = useCallback(() => {
    stopSpeaking();
    setSpeakingIndex(null);
    setChips([]);
  }, []);

  /* ------------------------------ settings editing ----------------------------- */

  const setOverride = useCallback(
    (wordId: string, patch: WordOverride | null) => {
      setSettings((prev) => {
        const overrides = { ...prev.overrides };
        if (patch === null) {
          delete overrides[wordId];
        } else {
          overrides[wordId] = { ...overrides[wordId], ...patch };
        }
        const next = { ...prev, overrides };
        saveSettings(next);
        return next;
      });
    },
    []
  );

  const addCustom = useCallback((categoryId: string, word: CustomWord) => {
    setSettings((prev) => {
      const list = [...(prev.customWords[categoryId] ?? []), word];
      const next = {
        ...prev,
        customWords: { ...prev.customWords, [categoryId]: list },
      };
      saveSettings(next);
      return next;
    });
  }, []);

  const removeCustom = useCallback((categoryId: string, wordId: string) => {
    setSettings((prev) => {
      const list = (prev.customWords[categoryId] ?? []).filter(
        (w) => w.id !== wordId
      );
      const next = {
        ...prev,
        customWords: { ...prev.customWords, [categoryId]: list },
      };
      saveSettings(next);
      return next;
    });
  }, []);

  const importAll = useCallback((s: Settings) => {
    saveSettings(s);
    setSettings(s);
  }, []);

  /* ---------------------------------- render ---------------------------------- */

  const selectCategory = useCallback((id: string) => {
    setCategoryId(id);
    gridRef.current?.scrollTo({ top: 0 });
  }, []);

  return (
    <div
      className="flex h-dvh flex-col overflow-hidden bg-paper"
      onContextMenu={(e) => e.preventDefault()}
    >
      <PWARegister />

      <header className="flex shrink-0 items-center gap-2 px-2 pt-2 sm:gap-3 sm:px-3">
        <div className="hidden items-center gap-2 sm:flex" aria-hidden="true">
          <Logo size={38} />
          <span className="hidden text-lg font-black tracking-tight text-ink lg:block">
            Talk&nbsp;Buddy
          </span>
        </div>
        {settings.sentenceMode ? (
          <SentenceStrip
            chips={chips}
            speakingIndex={speakingIndex}
            onSpeak={speakSentence}
            onBackspace={backspace}
            onClear={clear}
          />
        ) : (
          <div className="flex-1" />
        )}
        <HoldGearButton onOpen={() => setGrownUpsOpen(true)} />
      </header>

      <div className="flex min-h-0 flex-1">
        <Sidebar onAction={onSidebarAction} />
        <main
          ref={gridRef}
          aria-label={`${getCategory(categoryId)?.label ?? "Home"} words`}
          className="min-w-0 flex-1 overflow-y-auto p-2 md:p-2.5"
        >
          <div
            className={`grid gap-2 sm:gap-2.5 md:h-full md:auto-rows-fr md:gap-3 ${GRID_COLS[settings.gridSize]}`}
          >
            {words.map((word) => (
              <WordButton
                key={word.id}
                word={word}
                big={settings.gridSize === "beginner"}
                onTap={tapWord}
              />
            ))}
          </div>
        </main>
      </div>

      <CategoryTabs active={categoryId} onSelect={selectCategory} />

      {grownUpsOpen && (
        <GrownUpsPanel
          settings={settings}
          onChange={update}
          onSetOverride={setOverride}
          onAddCustom={addCustom}
          onRemoveCustom={removeCustom}
          onImport={importAll}
          onClose={() => setGrownUpsOpen(false)}
        />
      )}
    </div>
  );
}
