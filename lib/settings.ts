/**
 * Persistent, versioned settings. Everything a grown-up customizes lives in
 * one JSON blob in localStorage so it can be exported/imported as a file.
 */

import type { WordType } from "./vocabulary";

export type GridSize = "beginner" | "standard" | "advanced";

export interface WordOverride {
  label?: string;
  speak?: string;
  hidden?: boolean;
  /** Pictogram slug or a base64 data: URI (uploaded photo). */
  icon?: string;
}

export interface CustomWord {
  id: string; // "custom.<uuid>"
  label: string;
  speak: string;
  icon: string; // slug or data: URI
  type: WordType;
}

export interface Settings {
  version: 1;
  gridSize: GridSize;
  /** When false, taps speak instantly and the sentence strip is hidden. */
  sentenceMode: boolean;
  voiceURI: string | null;
  rate: number; // 0.7 – 1.1
  pitch: number; // 0.8 – 1.2
  overrides: Record<string, WordOverride>;
  /** Extra buttons added by grown-ups, keyed by category id. */
  customWords: Record<string, CustomWord[]>;
}

export const DEFAULT_SETTINGS: Settings = {
  version: 1,
  gridSize: "standard",
  sentenceMode: true,
  voiceURI: null,
  rate: 0.9,
  pitch: 1,
  overrides: {},
  customWords: {},
};

const STORAGE_KEY = "talk-buddy:settings";

export function loadSettings(): Settings {
  if (typeof window === "undefined") return DEFAULT_SETTINGS;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    return migrate(JSON.parse(raw));
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(s: Settings): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(s));
  } catch {
    // storage full (e.g. too many photos) or unavailable — keep running
  }
}

/** Bring any older/foreign blob up to the current schema. */
export function migrate(raw: unknown): Settings {
  if (!raw || typeof raw !== "object") return DEFAULT_SETTINGS;
  const o = raw as Partial<Settings>;
  return {
    version: 1,
    gridSize: o.gridSize === "beginner" || o.gridSize === "advanced" ? o.gridSize : "standard",
    sentenceMode: o.sentenceMode !== false,
    voiceURI: typeof o.voiceURI === "string" ? o.voiceURI : null,
    rate: clamp(num(o.rate, 0.9), 0.7, 1.1),
    pitch: clamp(num(o.pitch, 1), 0.8, 1.2),
    overrides: isRecord(o.overrides) ? (o.overrides as Settings["overrides"]) : {},
    customWords: isRecord(o.customWords) ? (o.customWords as Settings["customWords"]) : {},
  };
}

export function exportSettings(s: Settings): string {
  return JSON.stringify({ app: "talk-buddy", exported: new Date().toISOString(), settings: s }, null, 2);
}

export function importSettings(json: string): Settings {
  const parsed = JSON.parse(json) as { app?: string; settings?: unknown };
  if (parsed.app !== "talk-buddy" || !parsed.settings) {
    throw new Error("Not a Talk Buddy settings file");
  }
  return migrate(parsed.settings);
}

const num = (v: unknown, d: number) => (typeof v === "number" && Number.isFinite(v) ? v : d);
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const isRecord = (v: unknown): v is Record<string, unknown> =>
  !!v && typeof v === "object" && !Array.isArray(v);
