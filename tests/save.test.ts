import { describe, expect, it } from 'vitest';
import { completeLevel, defaultSave, emptyLoot, growthStage, islandColor, islandUnlocked, levelUnlocked, loadSave, nextLevel, SAVE_KEY, writeSave, type Store } from '../src/core/save';
import { getLevel } from '../src/data/levels';

function memoryStore(): Store & { map: Map<string, string> } {
  const map = new Map<string, string>();
  return { map, getItem: (k) => map.get(k) ?? null, setItem: (k, v) => void map.set(k, v) };
}

describe('save', () => {
  it('round-trips through storage and survives broken data', () => {
    const store = memoryStore();
    const s = defaultSave();
    s.coins = 17;
    writeSave(store, s);
    expect(loadSave(store).coins).toBe(17);
    store.map.set(SAVE_KEY, '{not json');
    expect(loadSave(store)).toEqual(defaultSave());
  });

  it('unlocks levels in order and islands after the Namnam challenge', () => {
    const s = defaultSave();
    expect(levelUnlocked(s, 0, 0)).toBe(true);
    expect(levelUnlocked(s, 0, 1)).toBe(false);
    expect(islandUnlocked(s, 1)).toBe(false);
    for (let j = 0; j < 4; j++) {
      expect(nextLevel(s, 0)).toBe(j);
      completeLevel(s, 0, j, emptyLoot());
    }
    expect(islandColor(s, 0)).toBe(1);
    expect(islandUnlocked(s, 1)).toBe(true);
  });

  it('opens the palace only with four giant diamonds', () => {
    const s = defaultSave();
    s.giant = [true, true, true, false, false];
    expect(islandUnlocked(s, 4)).toBe(false);
    s.giant[3] = true;
    expect(islandUnlocked(s, 4)).toBe(true);
  });

  it('adds loot and gives one sticker the first time only', () => {
    const s = defaultSave();
    const loot = { coins: 12, gems: 2, sparks: 5, diamond: true, foods: [1, 0, 0, 0] };
    const first = completeLevel(s, 0, 0, loot);
    const again = completeLevel(s, 0, 0, loot);
    expect(first.firstTime).toBe(true);
    expect(first.sticker).toBe(0);
    expect(again.sticker).toBeNull();
    expect(s.coins).toBe(24);
    expect(s.gems[0]).toBe(4);
    expect(s.foods[0]).toBe(2);
    expect(s.diamonds).toEqual(['0-0']);
  });

  it('grows a friend after 3 and 8 meals', () => {
    expect([0, 2, 3, 7, 8].map(growthStage)).toEqual([0, 0, 1, 1, 2]);
  });
});

describe('levels', () => {
  it('defines 15 levels and 4 Namnam challenges', () => {
    let levels = 0;
    let bosses = 0;
    for (let i = 0; i < 5; i++) {
      for (let j = 0; j < (i < 4 ? 4 : 3); j++) {
        const def = getLevel(i, j);
        if (def.boss) bosses++;
        else levels++;
        expect(def.finale || def.segs.length > 0).toBe(true);
      }
    }
    expect(levels).toBe(15);
    expect(bosses).toBe(4);
  });
});
