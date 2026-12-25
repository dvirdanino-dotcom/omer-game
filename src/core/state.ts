import { loadSave, writeSave, type SaveData, type Store } from './save';

const memory = new Map<string, string>();
const fallback: Store = {
  getItem: (k) => memory.get(k) ?? null,
  setItem: (k, v) => {
    memory.set(k, v);
  },
};

function pickStore(): Store {
  try {
    window.localStorage.getItem('probe');
    return window.localStorage;
  } catch {
    return fallback;
  }
}

const store = pickStore();

export const S: { data: SaveData; played: number } = { data: loadSave(store), played: 0 };

export function persist(): void {
  writeSave(store, S.data);
}

export function markSeen(key: string): void {
  if (!S.data.seen.includes(key)) {
    S.data.seen.push(key);
    persist();
  }
}
