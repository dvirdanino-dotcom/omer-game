import { familyUrl, loadFamily } from './family';
import { lineKey } from './lineKey';
import { S, persist } from './state';

export type Sfx = 'coin' | 'spark' | 'gem' | 'jump' | 'hit' | 'crack' | 'good' | 'soft' | 'tap' | 'bubble' | 'win' | 'power' | 'whoosh';

type Note = [freq: number, start: number, dur: number];

const SOUNDS: Record<Sfx, { type: OscillatorType; vol: number; notes: Note[] }> = {
  coin: { type: 'triangle', vol: 0.12, notes: [[988, 0, 0.07], [1319, 0.06, 0.12]] },
  spark: { type: 'sine', vol: 0.12, notes: [[1175, 0, 0.08], [1568, 0.07, 0.08], [2093, 0.14, 0.16]] },
  gem: { type: 'triangle', vol: 0.14, notes: [[784, 0, 0.1], [1047, 0.09, 0.1], [1319, 0.18, 0.2]] },
  jump: { type: 'sine', vol: 0.1, notes: [[330, 0, 0.06], [494, 0.05, 0.1]] },
  hit: { type: 'square', vol: 0.06, notes: [[140, 0, 0.07]] },
  crack: { type: 'sawtooth', vol: 0.08, notes: [[110, 0, 0.1], [82, 0.08, 0.18]] },
  good: { type: 'triangle', vol: 0.14, notes: [[523, 0, 0.12], [659, 0.11, 0.12], [784, 0.22, 0.12], [1047, 0.33, 0.3]] },
  soft: { type: 'sine', vol: 0.1, notes: [[330, 0, 0.14], [262, 0.13, 0.2]] },
  tap: { type: 'sine', vol: 0.08, notes: [[660, 0, 0.06]] },
  bubble: { type: 'sine', vol: 0.1, notes: [[392, 0, 0.1], [523, 0.1, 0.1], [659, 0.2, 0.16]] },
  win: { type: 'triangle', vol: 0.15, notes: [[523, 0, 0.14], [659, 0.13, 0.14], [784, 0.26, 0.14], [1047, 0.39, 0.16], [784, 0.54, 0.1], [1047, 0.64, 0.4]] },
  power: { type: 'sawtooth', vol: 0.07, notes: [[262, 0, 0.08], [392, 0.07, 0.08], [523, 0.14, 0.08], [784, 0.21, 0.2]] },
  whoosh: { type: 'sine', vol: 0.08, notes: [[600, 0, 0.1], [300, 0.08, 0.2]] },
};

let ctx: AudioContext | null = null;
let musicTimer: number | null = null;
let step = 0;

function audio(): AudioContext | null {
  if (!S.data.sound) return null;
  try {
    ctx ??= new AudioContext();
    if (ctx.state === 'suspended') void ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}

function tone(ac: AudioContext, type: OscillatorType, vol: number, [freq, start, dur]: Note): void {
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  const t = ac.currentTime + start;
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.exponentialRampToValueAtTime(vol, t + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(gain).connect(ac.destination);
  osc.start(t);
  osc.stop(t + dur + 0.03);
}

export function sfx(name: Sfx): void {
  const ac = audio();
  if (!ac) return;
  const s = SOUNDS[name];
  s.notes.forEach((n) => tone(ac, s.type, s.vol, n));
}

const MELODY = [392, 494, 587, 494, 440, 523, 659, 523, 392, 494, 587, 784, 659, 587, 494, 440];

export function startMusic(): void {
  if (musicTimer !== null) return;
  musicTimer = window.setInterval(() => {
    const ac = audio();
    if (!ac || document.hidden) return;
    const f = MELODY[step % MELODY.length] ?? 440;
    tone(ac, 'sine', 0.035, [f, 0, 0.5]);
    if (step % 4 === 0) tone(ac, 'triangle', 0.03, [f / 2, 0, 0.9]);
    step++;
  }, 420);
}

export function setSound(on: boolean): void {
  S.data.sound = on;
  persist();
  if (!on) stopSpeak();
}

let recorded = new Set<string>();
let familyLines: [key: string, text: string][] = [];
let player: HTMLAudioElement | null = null;

/** Loads the list of recorded lines and the family's own recordings. */
export async function loadVoice(): Promise<void> {
  try {
    const res = await fetch('voice/index.json');
    const index = (await res.json()) as { keys: string[]; family: [string, string][] };
    recorded = new Set(index.keys);
    familyLines = index.family;
  } catch {
    // Without the list the device voice reads the lines.
  }
  await loadFamily();
}

/** The fixed lines a family member can record in their own voice. */
export const linesToRecord = (): [key: string, text: string][] => familyLines;

export function stopSpeak(): void {
  player?.pause();
  player = null;
  if ('speechSynthesis' in window) window.speechSynthesis.cancel();
}

function deviceVoice(text: string): void {
  if (!('speechSynthesis' in window)) return;
  try {
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'en-US';
    u.rate = 0.9;
    u.pitch = 1.1;
    window.speechSynthesis.speak(u);
  } catch {
    // No speech engine on this device.
  }
}

/** Says a line: a family recording first, then the recorded narrator, then the device voice. Text on screen always stays. */
export function speak(text: string): void {
  if (!S.data.sound) return;
  stopSpeak();
  const key = lineKey(text);
  const url = familyUrl(key) ?? (recorded.has(key) ? `voice/${key}.mp3` : undefined);
  if (!url) {
    if (import.meta.env.DEV) console.warn('No recording for line:', text);
    deviceVoice(text);
    return;
  }
  const audio = new Audio(url);
  player = audio;
  audio.play().catch(() => {
    if (player === audio) deviceVoice(text);
  });
}
