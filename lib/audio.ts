/**
 * Gentle two-note chime for the "Look!" attention-getter, generated with
 * WebAudio so there is no audio asset to load and it works offline.
 */

let ctx: AudioContext | null = null;

function audioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!ctx) {
    const AC =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === "suspended") void ctx.resume();
  return ctx;
}

function note(ac: AudioContext, freq: number, start: number, dur: number) {
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = "sine";
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(0, start);
  gain.gain.linearRampToValueAtTime(0.18, start + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.001, start + dur);
  osc.connect(gain).connect(ac.destination);
  osc.start(start);
  osc.stop(start + dur + 0.05);
}

/** Soft E5 → G5 — pleasant, brief, never startling. */
export function playChime(): void {
  const ac = audioContext();
  if (!ac) return;
  const t = ac.currentTime;
  note(ac, 659.25, t, 0.35);
  note(ac, 783.99, t + 0.18, 0.5);
}
