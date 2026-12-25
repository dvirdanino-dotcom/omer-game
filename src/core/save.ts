export interface Loot {
  coins: number;
  gems: number;
  sparks: number;
  diamond: boolean;
  foods: number[];
}

export interface SaveData {
  v: 1;
  coins: number;
  gems: number[];
  diamonds: string[];
  giant: boolean[];
  done: string[];
  lights: boolean[];
  stickers: number[];
  foods: number[];
  fed: number[];
  owned: string[];
  hat: string | null;
  cape: string | null;
  lantern: string;
  mathLevel: number;
  mathStreak: number;
  mathMiss: number;
  seen: string[];
  ended: boolean;
  nightSpark: string;
  sound: boolean;
}

export interface Store {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

export const SAVE_KEY = 'omer-sparks-v1';
export const ISLANDS = 5;
export const STICKERS = 20;

export function emptyLoot(): Loot {
  return { coins: 0, gems: 0, sparks: 0, diamond: false, foods: [0, 0, 0, 0] };
}

export function defaultSave(): SaveData {
  return {
    v: 1,
    coins: 0,
    gems: [0, 0, 0, 0, 0],
    diamonds: [],
    giant: [false, false, false, false, false],
    done: [],
    lights: [false, false, false, false, false],
    stickers: [],
    foods: [0, 0, 0, 0],
    fed: [0, 0, 0, 0],
    owned: [],
    hat: null,
    cape: null,
    lantern: 'gold',
    mathLevel: 1,
    mathStreak: 0,
    mathMiss: 0,
    seen: [],
    ended: false,
    nightSpark: '',
    sound: true,
  };
}

export function loadSave(store: Store): SaveData {
  const base = defaultSave();
  try {
    const raw = store.getItem(SAVE_KEY);
    if (!raw) return base;
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== 'object' || parsed === null) return base;
    const merged = { ...base, ...(parsed as Partial<SaveData>) };
    return merged.v === 1 ? merged : base;
  } catch {
    return base;
  }
}

export function writeSave(store: Store, data: SaveData): void {
  try {
    store.setItem(SAVE_KEY, JSON.stringify(data));
  } catch {
    // Storage can be full or blocked. The game keeps running without saving.
  }
}

export const levelId = (island: number, idx: number): string => `${island}-${idx}`;

/** Islands 0 to 3 have three levels and a Namnam challenge (index 3). The palace has three levels. */
export const levelsIn = (island: number): number => (island < 4 ? 4 : 3);

export const isDone = (s: SaveData, island: number, idx: number): boolean => s.done.includes(levelId(island, idx));

export function islandUnlocked(s: SaveData, island: number): boolean {
  if (island === 0) return true;
  if (island === 4) return [0, 1, 2, 3].every((i) => s.giant[i]);
  return isDone(s, island - 1, 3);
}

export function levelUnlocked(s: SaveData, island: number, idx: number): boolean {
  if (!islandUnlocked(s, island)) return false;
  return idx === 0 || isDone(s, island, idx - 1);
}

/** How much of the island has its colours back, from 0 to 1. */
export function islandColor(s: SaveData, island: number): number {
  let n = 0;
  for (let i = 0; i < 3; i++) if (isDone(s, island, i)) n++;
  return n / 3;
}

export function nextLevel(s: SaveData, island: number): number {
  const total = levelsIn(island);
  for (let i = 0; i < total; i++) if (!isDone(s, island, i)) return i;
  return total - 1;
}

export interface Completion {
  firstTime: boolean;
  sticker: number | null;
}

export function completeLevel(s: SaveData, island: number, idx: number, loot: Loot): Completion {
  const id = levelId(island, idx);
  const firstTime = !s.done.includes(id);
  s.coins += loot.coins;
  s.gems[island] = (s.gems[island] ?? 0) + loot.gems;
  loot.foods.forEach((n, i) => {
    s.foods[i] = (s.foods[i] ?? 0) + n;
  });
  if (loot.diamond && !s.diamonds.includes(id)) s.diamonds.push(id);
  let sticker: number | null = null;
  if (firstTime) {
    s.done.push(id);
    sticker = awardSticker(s);
  }
  return { firstTime, sticker };
}

export function awardSticker(s: SaveData): number | null {
  for (let i = 0; i < STICKERS; i++) {
    if (!s.stickers.includes(i)) {
      s.stickers.push(i);
      return i;
    }
  }
  return null;
}

/** A friend grows twice: after 3 meals and after 8. */
export function growthStage(fed: number): 0 | 1 | 2 {
  if (fed >= 8) return 2;
  if (fed >= 3) return 1;
  return 0;
}
