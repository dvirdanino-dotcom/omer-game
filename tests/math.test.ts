import { describe, expect, it } from 'vitest';
import { adapt, limitFor, makeProblem, seeded, type ProblemKind } from '../src/core/math';

const KINDS: ProblemKind[] = ['add', 'missing', 'sub', 'change', 'compare', 'next'];

describe('makeProblem', () => {
  it('always offers the right answer once, with no negative or repeated choices', () => {
    const rnd = seeded(42);
    for (const kind of KINDS) {
      for (let level = 0; level <= 3; level++) {
        for (let i = 0; i < 200; i++) {
          const p = makeProblem(kind, level, rnd);
          expect(p.choices.filter((c) => c === p.answer)).toHaveLength(1);
          expect(new Set(p.choices).size).toBe(p.choices.length);
          expect(Math.min(...p.choices)).toBeGreaterThanOrEqual(0);
        }
      }
    }
  });

  it('keeps sums and differences inside the limit for the level', () => {
    const rnd = seeded(7);
    for (let level = 0; level <= 3; level++) {
      for (let i = 0; i < 300; i++) {
        const add = makeProblem('add', level, rnd);
        expect(add.a + add.b).toBe(add.answer);
        expect(add.answer).toBeLessThanOrEqual(limitFor(level));
        const sub = makeProblem('sub', level, rnd);
        expect(sub.a - sub.b).toBe(sub.answer);
        expect(sub.answer).toBeGreaterThan(0);
        expect(sub.a).toBeLessThanOrEqual(limitFor(level));
      }
    }
  });

  it('builds bridge, shop, compare and next questions correctly', () => {
    const rnd = seeded(99);
    for (let i = 0; i < 300; i++) {
      const bridge = makeProblem('missing', 1, rnd);
      expect(bridge.a + bridge.answer).toBe(bridge.b);
      const shop = makeProblem('change', 1, rnd);
      expect(shop.a).toBe(10);
      expect(shop.answer).toBe(shop.a - shop.b);
      const cmp = makeProblem('compare', 1, rnd);
      expect(cmp.a).not.toBe(cmp.b);
      expect(cmp.answer).toBe(Math.max(cmp.a, cmp.b));
      const next = makeProblem('next', 1, rnd);
      expect(next.answer).toBe(next.b + 1);
    }
  });
});

describe('adapt', () => {
  it('raises the level after three first-try answers and lowers it after two misses', () => {
    const s = { mathLevel: 1, mathStreak: 0, mathMiss: 0 };
    adapt(s, true);
    adapt(s, true);
    expect(s.mathLevel).toBe(1);
    adapt(s, true);
    expect(s.mathLevel).toBe(2);
    adapt(s, false);
    expect(s.mathLevel).toBe(2);
    adapt(s, false);
    expect(s.mathLevel).toBe(1);
  });

  it('never leaves the range 0 to 3', () => {
    const s = { mathLevel: 3, mathStreak: 0, mathMiss: 0 };
    for (let i = 0; i < 12; i++) adapt(s, true);
    expect(s.mathLevel).toBe(3);
    for (let i = 0; i < 20; i++) adapt(s, false);
    expect(s.mathLevel).toBe(0);
  });
});
