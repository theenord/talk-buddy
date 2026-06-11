/**
 * Thin wrapper over the Web Speech API (speechSynthesis).
 * - never overlaps: every speak() cancels in-flight speech first
 * - prefers natural-sounding English voices when none is chosen
 * - exposes word-boundary callbacks so the sentence strip can highlight
 *   chips as they are spoken (gracefully absent on voices that don't
 *   emit boundary events, e.g. Google network voices)
 */

export interface SpeakOptions {
  voiceURI?: string | null;
  rate?: number;
  pitch?: number;
  /** Fires at each word boundary with the utterance character index. */
  onBoundary?: (charIndex: number) => void;
  onEnd?: () => void;
}

const synth = () =>
  typeof window !== "undefined" ? window.speechSynthesis : undefined;

let cachedVoices: SpeechSynthesisVoice[] = [];

export function getVoices(): SpeechSynthesisVoice[] {
  const s = synth();
  if (!s) return [];
  const v = s.getVoices();
  if (v.length) cachedVoices = v;
  return cachedVoices;
}

/** Subscribe to voice-list changes (Chrome loads voices asynchronously). */
export function onVoicesChanged(cb: () => void): () => void {
  const s = synth();
  if (!s) return () => {};
  const handler = () => {
    getVoices();
    cb();
  };
  s.addEventListener("voiceschanged", handler);
  handler();
  return () => s.removeEventListener("voiceschanged", handler);
}

const PREFERRED = [
  "google us english",
  "samantha",
  "microsoft aria",
  "microsoft jenny",
  "microsoft ana",
  "microsoft zira",
  "google uk english female",
];

export function pickDefaultVoice(
  voices: SpeechSynthesisVoice[]
): SpeechSynthesisVoice | undefined {
  const english = voices.filter((v) => v.lang.toLowerCase().startsWith("en"));
  for (const name of PREFERRED) {
    const hit = english.find((v) => v.name.toLowerCase().includes(name));
    if (hit) return hit;
  }
  return (
    english.find((v) => v.lang.toLowerCase().startsWith("en-us")) ?? english[0]
  );
}

export function resolveVoice(voiceURI: string | null | undefined) {
  const voices = getVoices();
  if (voiceURI) {
    const exact = voices.find((v) => v.voiceURI === voiceURI);
    if (exact) return exact;
  }
  return pickDefaultVoice(voices);
}

export function speak(text: string, opts: SpeakOptions = {}): void {
  const s = synth();
  if (!s || !text.trim()) return;
  s.cancel(); // never overlap

  const u = new SpeechSynthesisUtterance(text);
  const voice = resolveVoice(opts.voiceURI);
  if (voice) {
    u.voice = voice;
    u.lang = voice.lang;
  } else {
    u.lang = "en-US";
  }
  u.rate = opts.rate ?? 0.9;
  u.pitch = opts.pitch ?? 1;
  if (opts.onBoundary) {
    u.onboundary = (e) => {
      if (e.name === "word" || e.charIndex !== undefined) {
        opts.onBoundary!(e.charIndex);
      }
    };
  }
  if (opts.onEnd) {
    u.onend = opts.onEnd;
    u.onerror = opts.onEnd;
  }
  s.speak(u);
}

export function stopSpeaking(): void {
  synth()?.cancel();
}
