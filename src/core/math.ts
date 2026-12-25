export type ProblemKind = 'add' | 'missing' | 'sub' | 'change' | 'compare' | 'next';

export interface Problem {
  kind: ProblemKind;
  a: number;
  b: number;
  answer: number;
  choices: number[];
  say: string;
}

export interface MathState {
  mathLevel: number;
  mathStreak: number;
  mathMiss: number;
}

export type Rnd = () => number;

export const MAX_LEVEL = 3;
const LIMITS = [5, 10, 15, 20];

export const limitFor = (level: number): number => LIMITS[Math.max(0, Math.min(MAX_LEVEL, Math.round(level)))] ?? 10;

const int = (rnd: Rnd, lo: number, hi: number): number => lo + Math.floor(rnd() * (hi - lo + 1));

function shuffle<T>(arr: T[], rnd: Rnd): T[] {
  const out = [...arr];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [out[i], out[j]] = [out[j] as T, out[i] as T];
  }
  return out;
}

function choicesFor(answer: number, rnd: Rnd): number[] {
  const pool = [answer - 2, answer - 1, answer + 1, answer + 2].filter((n) => n >= 0);
  const picked = shuffle(pool, rnd).slice(0, 2);
  return shuffle([answer, ...picked], rnd);
}

/** The spoken question of each kind. The voice recorder reads these too. */
export const SAY = {
  add: (a: number, b: number): string => `What is ${a} plus ${b}?`,
  sub: (a: number, b: number): string => `What is ${a} minus ${b}?`,
  missing: (total: number, have: number): string => `The bridge needs ${total} stones. It already has ${have}. How many more are missing?`,
  change: (a: number, b: number): string => `You have ${a} coins. You pay ${b} at Bargi's shop. How many coins are left?`,
  next: (n: number): string => `Which number comes after ${n}?`,
};

export function makeProblem(kind: ProblemKind, level: number, rnd: Rnd = Math.random): Problem {
  const max = limitFor(level);
  switch (kind) {
    case 'add': {
      const a = int(rnd, 1, max - 1);
      const b = int(rnd, 1, max - a);
      return { kind, a, b, answer: a + b, choices: choicesFor(a + b, rnd), say: SAY.add(a, b) };
    }
    case 'missing': {
      const total = int(rnd, 3, Math.min(max, 10));
      const have = int(rnd, 1, total - 1);
      const answer = total - have;
      return {
        kind,
        a: have,
        b: total,
        answer,
        choices: choicesFor(answer, rnd),
        say: SAY.missing(total, have),
      };
    }
    case 'sub': {
      const a = int(rnd, 2, max);
      const b = int(rnd, 1, a - 1);
      return { kind, a, b, answer: a - b, choices: choicesFor(a - b, rnd), say: SAY.sub(a, b) };
    }
    case 'change': {
      const a = level >= MAX_LEVEL ? 20 : level <= 0 ? 5 : 10;
      const b = int(rnd, 1, a - 1);
      return {
        kind,
        a,
        b,
        answer: a - b,
        choices: choicesFor(a - b, rnd),
        say: SAY.change(a, b),
      };
    }
    case 'compare': {
      const a = int(rnd, 1, max);
      let b = int(rnd, 1, max);
      if (b === a) b = a === max ? a - 1 : a + 1;
      return { kind, a, b, answer: Math.max(a, b), choices: [a, b], say: 'Which number is bigger?' };
    }
    case 'next': {
      const a = int(rnd, 1, max - 3);
      const answer = a + 3;
      return { kind, a, b: a + 2, answer, choices: choicesFor(answer, rnd), say: SAY.next(a + 2) };
    }
  }
}

/** Three first-try answers in a row raise the level. Two misses lower it. */
export function adapt(state: MathState, firstTry: boolean): void {
  if (firstTry) {
    state.mathStreak += 1;
    if (state.mathStreak >= 3) {
      state.mathLevel = Math.min(MAX_LEVEL, state.mathLevel + 1);
      state.mathStreak = 0;
      state.mathMiss = 0;
    }
    return;
  }
  state.mathStreak = 0;
  state.mathMiss += 1;
  if (state.mathMiss >= 2) {
    state.mathLevel = Math.max(0, state.mathLevel - 1);
    state.mathMiss = 0;
  }
}

/** Small seeded generator so every level is laid out the same way each time. */
export function seeded(seed: number): Rnd {
  let t = seed >>> 0;
  return () => {
    t = (t + 0x6d2b79f5) >>> 0;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r;
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}
