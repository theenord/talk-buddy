"use client";

import { useEffect, useRef, useState } from "react";
import {
  CATEGORIES,
  WORD_COLORS,
  type Word,
  type WordType,
} from "@/lib/vocabulary";
import {
  exportSettings,
  importSettings,
  type CustomWord,
  type Settings,
  type WordOverride,
} from "@/lib/settings";
import { getVoices, onVoicesChanged, speak } from "@/lib/speech";
import { PictogramImage } from "./PictogramImage";

const TYPE_LABELS: Record<WordType, string> = {
  pronoun: "Pronoun (yellow)",
  verb: "Action (green)",
  noun: "Thing / person / place (orange)",
  describe: "Describing / feeling (blue)",
  social: "Social (pink)",
  negation: "No / stop / urgent (red)",
  question: "Question (purple)",
};

type Tab = "general" | "voice" | "buttons" | "backup" | "about";

export function GrownUpsPanel({
  settings,
  onChange,
  onSetOverride,
  onAddCustom,
  onRemoveCustom,
  onImport,
  onClose,
}: {
  settings: Settings;
  onChange: (patch: Partial<Settings>) => void;
  onSetOverride: (wordId: string, patch: WordOverride | null) => void;
  onAddCustom: (categoryId: string, word: CustomWord) => void;
  onRemoveCustom: (categoryId: string, wordId: string) => void;
  onImport: (settings: Settings) => void;
  onClose: () => void;
}) {
  const [tab, setTab] = useState<Tab>("general");

  // Close on Escape.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Grown-ups settings"
      className="fixed inset-0 z-50 flex flex-col bg-paper"
    >
      <header className="flex items-center justify-between border-b border-[#E5DCCF] px-4 py-3">
        <h1 className="text-xl font-black text-ink">Grown-Ups</h1>
        <button
          type="button"
          onClick={onClose}
          className="pressable rounded-xl border-b-4 border-[#E5DCCF] bg-white px-5 py-2 text-base font-extrabold text-ink shadow-card"
        >
          Done
        </button>
      </header>

      <div className="flex min-h-0 flex-1">
        <nav aria-label="Settings sections" className="flex w-36 shrink-0 flex-col gap-1 p-3 sm:w-44">
          {(
            [
              ["general", "General"],
              ["voice", "Voice"],
              ["buttons", "Buttons"],
              ["backup", "Backup"],
              ["about", "About"],
            ] as [Tab, string][]
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              aria-current={tab === id ? "page" : undefined}
              className={`rounded-xl px-4 py-2.5 text-left text-sm font-extrabold ${
                tab === id
                  ? "bg-white text-ink shadow-card"
                  : "text-ink-soft hover:bg-white/60"
              }`}
            >
              {label}
            </button>
          ))}
        </nav>

        <main className="min-w-0 flex-1 overflow-y-auto p-4 pb-10">
          {tab === "general" && <GeneralTab settings={settings} onChange={onChange} />}
          {tab === "voice" && <VoiceTab settings={settings} onChange={onChange} />}
          {tab === "buttons" && (
            <ButtonsTab
              settings={settings}
              onSetOverride={onSetOverride}
              onAddCustom={onAddCustom}
              onRemoveCustom={onRemoveCustom}
            />
          )}
          {tab === "backup" && <BackupTab settings={settings} onImport={onImport} />}
          {tab === "about" && <AboutTab />}
        </main>
      </div>
    </div>
  );
}

/* ---------------------------------- General --------------------------------- */

function GeneralTab({
  settings,
  onChange,
}: {
  settings: Settings;
  onChange: (patch: Partial<Settings>) => void;
}) {
  const sizes: { id: Settings["gridSize"]; title: string; desc: string }[] = [
    {
      id: "beginner",
      title: "Beginner",
      desc: "8 big buttons per screen — just the essentials. Start here, grow later.",
    },
    {
      id: "standard",
      title: "Standard",
      desc: "The full vocabulary with large buttons.",
    },
    {
      id: "advanced",
      title: "Advanced",
      desc: "Smaller buttons and extra words (up, down, in, out…).",
    },
  ];
  return (
    <div className="max-w-2xl space-y-6">
      <section>
        <h2 className="mb-2 text-lg font-black text-ink">Grid size</h2>
        <div className="grid gap-2 sm:grid-cols-3" role="radiogroup" aria-label="Grid size">
          {sizes.map((s) => (
            <button
              key={s.id}
              type="button"
              role="radio"
              aria-checked={settings.gridSize === s.id}
              onClick={() => onChange({ gridSize: s.id })}
              className={`rounded-2xl border-2 p-3 text-left ${
                settings.gridSize === s.id
                  ? "border-accent bg-white shadow-card"
                  : "border-transparent bg-white/60"
              }`}
            >
              <span className="block text-base font-black text-ink">{s.title}</span>
              <span className="block text-xs font-semibold text-ink-soft">{s.desc}</span>
            </button>
          ))}
        </div>
      </section>

      <section>
        <h2 className="mb-2 text-lg font-black text-ink">Sentence building</h2>
        <label className="flex cursor-pointer items-center justify-between rounded-2xl bg-white p-4 shadow-card">
          <span>
            <span className="block text-base font-extrabold text-ink">
              Build sentences in the strip
            </span>
            <span className="block text-xs font-semibold text-ink-soft">
              Off = every tap just speaks right away (simpler for beginners).
            </span>
          </span>
          <input
            type="checkbox"
            checked={settings.sentenceMode}
            onChange={(e) => onChange({ sentenceMode: e.target.checked })}
            className="h-6 w-6 accent-[#FF8A65]"
          />
        </label>
      </section>
    </div>
  );
}

/* ----------------------------------- Voice ---------------------------------- */

function VoiceTab({
  settings,
  onChange,
}: {
  settings: Settings;
  onChange: (patch: Partial<Settings>) => void;
}) {
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);

  useEffect(() => {
    return onVoicesChanged(() => {
      const all = getVoices();
      const english = all.filter((v) => v.lang.toLowerCase().startsWith("en"));
      setVoices(english.length ? english : all);
    });
  }, []);

  const test = () =>
    speak("Hi! I'm Talk Buddy. Let's talk together!", {
      voiceURI: settings.voiceURI,
      rate: settings.rate,
      pitch: settings.pitch,
    });

  return (
    <div className="max-w-2xl space-y-6">
      <section>
        <h2 className="mb-2 text-lg font-black text-ink">Voice</h2>
        <select
          aria-label="Choose a voice"
          value={settings.voiceURI ?? ""}
          onChange={(e) => onChange({ voiceURI: e.target.value || null })}
          className="w-full rounded-2xl bg-white p-3 text-base font-bold text-ink shadow-card"
        >
          <option value="">Automatic (best English voice)</option>
          {voices.map((v) => (
            <option key={v.voiceURI} value={v.voiceURI}>
              {v.name} ({v.lang}){v.localService ? "" : " — online"}
            </option>
          ))}
        </select>
      </section>

      <section>
        <label className="mb-2 block text-lg font-black text-ink" htmlFor="rate">
          Speed: {settings.rate.toFixed(2)}
        </label>
        <input
          id="rate"
          type="range"
          min={0.7}
          max={1.1}
          step={0.05}
          value={settings.rate}
          onChange={(e) => onChange({ rate: Number(e.target.value) })}
          className="w-full accent-[#FF8A65]"
        />
        <p className="text-xs font-semibold text-ink-soft">
          A little slow (0.9) is clearest for young kids.
        </p>
      </section>

      <section>
        <label className="mb-2 block text-lg font-black text-ink" htmlFor="pitch">
          Pitch: {settings.pitch.toFixed(2)}
        </label>
        <input
          id="pitch"
          type="range"
          min={0.8}
          max={1.2}
          step={0.05}
          value={settings.pitch}
          onChange={(e) => onChange({ pitch: Number(e.target.value) })}
          className="w-full accent-[#FF8A65]"
        />
      </section>

      <button
        type="button"
        onClick={test}
        className="pressable rounded-2xl border-b-4 border-[#7FB88D] bg-[#A9DCB5] px-6 py-3 text-base font-black text-[#2F5E3C] shadow-card"
      >
        ▶ Test voice
      </button>
    </div>
  );
}

/* ---------------------------------- Buttons --------------------------------- */

function ButtonsTab({
  settings,
  onSetOverride,
  onAddCustom,
  onRemoveCustom,
}: {
  settings: Settings;
  onSetOverride: (wordId: string, patch: WordOverride | null) => void;
  onAddCustom: (categoryId: string, word: CustomWord) => void;
  onRemoveCustom: (categoryId: string, wordId: string) => void;
}) {
  const [catId, setCatId] = useState("home");
  const [adding, setAdding] = useState(false);
  const [pickingFor, setPickingFor] = useState<string | null>(null);
  const cat = CATEGORIES.find((c) => c.id === catId)!;
  const customs = settings.customWords[catId] ?? [];

  return (
    <div className="max-w-3xl space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <select
          aria-label="Choose a category to edit"
          value={catId}
          onChange={(e) => setCatId(e.target.value)}
          className="rounded-2xl bg-white p-3 text-base font-bold text-ink shadow-card"
        >
          {CATEGORIES.map((c) => (
            <option key={c.id} value={c.id}>
              {c.label}
            </option>
          ))}
        </select>
        <button
          type="button"
          onClick={() => setAdding(true)}
          className="pressable rounded-2xl border-b-4 border-[#7FB88D] bg-[#A9DCB5] px-4 py-2.5 text-sm font-black text-[#2F5E3C] shadow-card"
        >
          + Add a button
        </button>
      </div>

      <p className="text-xs font-semibold text-ink-soft">
        Rename a button, change what it says, hide it, or give it a new picture
        — even a real photo. Real photos of family are gold for kids.
      </p>

      <ul className="space-y-2">
        {cat.words.map((word) => (
          <WordRow
            key={word.id}
            word={word}
            override={settings.overrides[word.id]}
            onSetOverride={onSetOverride}
            onPickImage={() => setPickingFor(word.id)}
          />
        ))}
        {customs.map((cw) => (
          <li
            key={cw.id}
            className="flex items-center gap-3 rounded-2xl bg-white p-2.5 shadow-card"
          >
            <span
              className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl"
              style={{ backgroundColor: WORD_COLORS[cw.type].bg }}
            >
              <PictogramImage icon={cw.icon} className="h-10 w-10 object-contain" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-extrabold text-ink">
                {cw.label}
              </span>
              <span className="block truncate text-xs font-semibold text-ink-soft">
                says “{cw.speak}” · custom
              </span>
            </span>
            <button
              type="button"
              onClick={() => onRemoveCustom(catId, cw.id)}
              aria-label={`Delete custom button ${cw.label}`}
              className="rounded-xl bg-[#FAD4D4] px-3 py-2 text-xs font-black text-[#9E3B3B]"
            >
              Delete
            </button>
          </li>
        ))}
      </ul>

      {adding && (
        <AddWordDialog
          onAdd={(wordData) => {
            onAddCustom(catId, {
              ...wordData,
              id: `custom.${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`,
            });
            setAdding(false);
          }}
          onClose={() => setAdding(false)}
        />
      )}

      {pickingFor && (
        <ImagePicker
          onPick={(icon) => {
            onSetOverride(pickingFor, { icon });
            setPickingFor(null);
          }}
          onClose={() => setPickingFor(null)}
        />
      )}
    </div>
  );
}

function WordRow({
  word,
  override,
  onSetOverride,
  onPickImage,
}: {
  word: Word;
  override: WordOverride | undefined;
  onSetOverride: (wordId: string, patch: WordOverride | null) => void;
  onPickImage: () => void;
}) {
  const label = override?.label ?? word.label;
  const speakText = override?.speak ?? word.speak;
  const icon = override?.icon ?? word.icon;
  const hidden = override?.hidden ?? false;
  const edited = !!override;

  const set = (patch: WordOverride) => onSetOverride(word.id, patch);

  return (
    <li
      className={`flex flex-wrap items-center gap-2.5 rounded-2xl bg-white p-2.5 shadow-card sm:flex-nowrap ${
        hidden ? "opacity-50" : ""
      }`}
    >
      <button
        type="button"
        onClick={onPickImage}
        aria-label={`Change picture for ${label}`}
        title="Change picture"
        className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl"
        style={{ backgroundColor: WORD_COLORS[word.type].bg }}
      >
        <PictogramImage icon={icon} className="h-10 w-10 rounded object-contain" />
      </button>
      <input
        aria-label={`Button label for ${word.label}`}
        value={label}
        onChange={(e) => set({ label: e.target.value })}
        className="w-32 min-w-0 flex-1 rounded-xl bg-paper px-3 py-2 text-sm font-extrabold text-ink"
      />
      <input
        aria-label={`Spoken phrase for ${word.label}`}
        value={speakText}
        onChange={(e) => set({ speak: e.target.value })}
        className="w-40 min-w-0 flex-1 rounded-xl bg-paper px-3 py-2 text-sm font-semibold text-ink"
      />
      <label className="flex shrink-0 cursor-pointer items-center gap-1.5 text-xs font-bold text-ink-soft">
        <input
          type="checkbox"
          checked={hidden}
          onChange={(e) => set({ hidden: e.target.checked })}
          className="h-4 w-4 accent-[#FF8A65]"
        />
        Hide
      </label>
      {edited && (
        <button
          type="button"
          onClick={() => onSetOverride(word.id, null)}
          className="shrink-0 rounded-xl bg-paper px-2.5 py-1.5 text-xs font-black text-ink-soft"
        >
          Reset
        </button>
      )}
    </li>
  );
}

function AddWordDialog({
  onAdd,
  onClose,
}: {
  onAdd: (w: Omit<CustomWord, "id">) => void;
  onClose: () => void;
}) {
  const [label, setLabel] = useState("");
  const [speakText, setSpeakText] = useState("");
  const [type, setType] = useState<WordType>("noun");
  const [icon, setIcon] = useState<string>("star");
  const [picking, setPicking] = useState(false);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Add a button"
      className="fixed inset-0 z-60 flex items-center justify-center bg-ink/30 p-4"
    >
      <div className="max-h-full w-full max-w-md space-y-3 overflow-y-auto rounded-3xl bg-paper p-5 shadow-card-lg">
        <h2 className="text-lg font-black text-ink">Add a button</h2>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setPicking(true)}
            aria-label="Choose a picture"
            className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-2xl shadow-card"
            style={{ backgroundColor: WORD_COLORS[type].bg }}
          >
            <PictogramImage icon={icon} className="h-16 w-16 rounded-xl object-contain" />
          </button>
          <p className="text-xs font-semibold text-ink-soft">
            Tap the picture to choose a pictogram or upload a photo.
          </p>
        </div>
        <input
          aria-label="Button label"
          placeholder="Label (e.g. Grandpa Joe)"
          value={label}
          onChange={(e) => setLabel(e.target.value)}
          className="w-full rounded-xl bg-white px-3 py-2.5 text-sm font-extrabold text-ink shadow-card"
        />
        <input
          aria-label="Spoken phrase (optional, defaults to the label)"
          placeholder="What it says (optional)"
          value={speakText}
          onChange={(e) => setSpeakText(e.target.value)}
          className="w-full rounded-xl bg-white px-3 py-2.5 text-sm font-semibold text-ink shadow-card"
        />
        <select
          aria-label="Word color (type)"
          value={type}
          onChange={(e) => setType(e.target.value as WordType)}
          className="w-full rounded-xl bg-white px-3 py-2.5 text-sm font-bold text-ink shadow-card"
        >
          {(Object.keys(TYPE_LABELS) as WordType[]).map((t) => (
            <option key={t} value={t}>
              {TYPE_LABELS[t]}
            </option>
          ))}
        </select>
        <div className="flex justify-end gap-2 pt-1">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl bg-white px-4 py-2.5 text-sm font-black text-ink-soft shadow-card"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={!label.trim()}
            onClick={() =>
              onAdd({
                label: label.trim(),
                speak: speakText.trim() || label.trim(),
                icon,
                type,
              })
            }
            className="rounded-xl border-b-4 border-[#7FB88D] bg-[#A9DCB5] px-5 py-2.5 text-sm font-black text-[#2F5E3C] shadow-card disabled:opacity-40"
          >
            Add
          </button>
        </div>
      </div>
      {picking && (
        <ImagePicker
          onPick={(i) => {
            setIcon(i);
            setPicking(false);
          }}
          onClose={() => setPicking(false)}
        />
      )}
    </div>
  );
}

/** Pick from the downloaded pictogram library or upload a device photo. */
function ImagePicker({
  onPick,
  onClose,
}: {
  onPick: (icon: string) => void;
  onClose: () => void;
}) {
  const [slugs, setSlugs] = useState<string[]>([]);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    fetch("/pictograms/manifest.json")
      .then((r) => r.json())
      .then((m: Record<string, unknown>) => setSlugs(Object.keys(m).sort()))
      .catch(() => setSlugs([]));
  }, []);

  const onFile = async (file: File) => {
    const dataUrl = await downscalePhoto(file);
    if (dataUrl) onPick(dataUrl);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Choose a picture"
      className="fixed inset-0 z-70 flex items-center justify-center bg-ink/30 p-4"
    >
      <div className="flex max-h-full w-full max-w-2xl flex-col rounded-3xl bg-paper p-5 shadow-card-lg">
        <div className="mb-3 flex items-center justify-between gap-2">
          <h2 className="text-lg font-black text-ink">Choose a picture</h2>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="rounded-xl border-b-4 border-[#99C4E4] bg-[#D6E9F8] px-4 py-2 text-sm font-black text-[#2B5A82] shadow-card"
            >
              Upload photo
            </button>
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl bg-white px-4 py-2 text-sm font-black text-ink-soft shadow-card"
            >
              Cancel
            </button>
          </div>
        </div>
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          className="hidden"
          aria-hidden="true"
          tabIndex={-1}
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) void onFile(f);
          }}
        />
        <div className="grid flex-1 grid-cols-5 gap-2 overflow-y-auto sm:grid-cols-7">
          {slugs.map((slug) => (
            <button
              key={slug}
              type="button"
              onClick={() => onPick(slug)}
              aria-label={slug.replace(/-/g, " ")}
              title={slug.replace(/-/g, " ")}
              className="flex aspect-square items-center justify-center rounded-xl bg-white p-1.5 shadow-card hover:ring-2 hover:ring-accent"
            >
              <PictogramImage icon={slug} className="h-full w-full object-contain" />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

/** Downscale an uploaded photo to a small square JPEG data URI for localStorage. */
async function downscalePhoto(file: File): Promise<string | null> {
  try {
    const bitmap = await createImageBitmap(file);
    const SIZE = 256;
    const canvas = document.createElement("canvas");
    canvas.width = SIZE;
    canvas.height = SIZE;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;
    // cover-crop to square
    const side = Math.min(bitmap.width, bitmap.height);
    const sx = (bitmap.width - side) / 2;
    const sy = (bitmap.height - side) / 2;
    ctx.drawImage(bitmap, sx, sy, side, side, 0, 0, SIZE, SIZE);
    return canvas.toDataURL("image/jpeg", 0.82);
  } catch {
    return null;
  }
}

/* ---------------------------------- Backup ---------------------------------- */

function BackupTab({
  settings,
  onImport,
}: {
  settings: Settings;
  onImport: (s: Settings) => void;
}) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [message, setMessage] = useState<string | null>(null);

  const doExport = () => {
    const blob = new Blob([exportSettings(settings)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "talk-buddy-settings.json";
    a.click();
    URL.revokeObjectURL(url);
  };

  const doImport = async (file: File) => {
    try {
      onImport(importSettings(await file.text()));
      setMessage("Settings imported ✓");
    } catch {
      setMessage("That file doesn't look like a Talk Buddy backup.");
    }
  };

  return (
    <div className="max-w-2xl space-y-4">
      <h2 className="text-lg font-black text-ink">Backup & transfer</h2>
      <p className="text-sm font-semibold text-ink-soft">
        Export saves every customization (renamed buttons, photos, voice
        settings) to a file you can import on another device.
      </p>
      <div className="flex gap-2">
        <button
          type="button"
          onClick={doExport}
          className="pressable rounded-2xl border-b-4 border-[#7FB88D] bg-[#A9DCB5] px-5 py-3 text-sm font-black text-[#2F5E3C] shadow-card"
        >
          Export settings
        </button>
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          className="pressable rounded-2xl border-b-4 border-[#99C4E4] bg-[#D6E9F8] px-5 py-3 text-sm font-black text-[#2B5A82] shadow-card"
        >
          Import settings
        </button>
        <input
          ref={fileRef}
          type="file"
          accept="application/json,.json"
          className="hidden"
          aria-hidden="true"
          tabIndex={-1}
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) void doImport(f);
            e.target.value = "";
          }}
        />
      </div>
      {message && <p className="text-sm font-bold text-ink">{message}</p>}
    </div>
  );
}

/* ----------------------------------- About ---------------------------------- */

function AboutTab() {
  return (
    <div className="max-w-2xl space-y-3 text-sm font-semibold text-ink-soft">
      <h2 className="text-lg font-black text-ink">About Talk Buddy</h2>
      <p>
        Talk Buddy is a free picture-communication (AAC) app for young
        children. Tap pictures to speak; build sentences in the strip. It
        works offline once installed to the home screen.
      </p>
      <p>
        Pictographic symbols by <strong>Sergio Palao / ARASAAC</strong>{" "}
        (arasaac.org), licensed CC BY-NC-SA, property of the Government of
        Aragón (Spain). Because of that license this app is and will always be
        free, with no ads and no payments.
      </p>
      <p>
        Talk Buddy is a communication aid, not a medical device. For a
        personalized AAC plan, talk to a speech-language pathologist.
      </p>
    </div>
  );
}
