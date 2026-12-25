import type { ProblemKind } from '../core/math';
import type { Mode } from './islands';

export interface Segment {
  mode: Mode;
  len: number;
  speed: number;
  feats: string[];
  dark?: boolean;
}

export interface LevelDef {
  island: number;
  idx: number;
  boss: boolean;
  finale: boolean;
  segs: Segment[];
  mid: ProblemKind;
  chest: ProblemKind;
}

type Row = [segs: Segment[], mid: ProblemKind, chest: ProblemKind];

const seg = (mode: Mode, len: number, speed: number, feats: string[], dark = false): Segment => ({ mode, len, speed, feats, dark });

const TABLE: Row[][] = [
  [
    [[seg('run', 30, 320, ['cactus'])], 'missing', 'add'],
    [[seg('run', 36, 350, ['cactus', 'barrel', 'loop', 'choc'])], 'add', 'add'],
    [[seg('run', 40, 360, ['cactus', 'pit', 'gust', 'candy'])], 'change', 'add'],
    [[seg('run', 32, 350, ['cactus', 'pit', 'gust', 'storm'], true)], 'add', 'missing'],
  ],
  [
    [[seg('swing', 16, 1, [])], 'sub', 'sub'],
    [[seg('swing', 20, 1, ['kabanos'])], 'missing', 'sub'],
    [[seg('swing', 24, 1, ['kabanos', 'wide'])], 'sub', 'add'],
    [[seg('swing', 18, 0.85, ['kabanos', 'fog'])], 'sub', 'missing'],
  ],
  [
    [[seg('smash', 9, 1, ['tap'])], 'compare', 'next'],
    [[seg('smash', 10, 1, ['tap', 'order'])], 'next', 'compare'],
    [[seg('smash', 12, 1, ['tap', 'order', 'ribs'])], 'compare', 'add'],
    [[seg('smash', 12, 1, ['roll'])], 'next', 'sub'],
  ],
  [
    [[seg('fly', 28, 300, ['build5'])], 'add', 'change'],
    [[seg('fly', 34, 330, ['build3', 'candy'])], 'change', 'add'],
    [[seg('fly', 40, 350, ['build3', 'candy', 'gears'])], 'add', 'sub'],
    [[seg('fly', 32, 330, ['parts', 'gears'])], 'change', 'next'],
  ],
  [
    [[seg('run', 18, 340, ['cactus', 'pit'], true), seg('swing', 12, 1, ['kabanos'], true)], 'add', 'sub'],
    [[seg('smash', 6, 1, ['tap', 'order', 'ribs'], true), seg('fly', 20, 320, ['gears', 'candy'], true)], 'compare', 'change'],
    [[], 'add', 'add'],
  ],
];

export function getLevel(island: number, idx: number): LevelDef {
  const row = TABLE[island]?.[idx];
  if (!row) throw new Error(`Unknown level ${island}-${idx}`);
  const [segs, mid, chest] = row;
  return { island, idx, boss: island < 4 && idx === 3, finale: island === 4 && idx === 2, segs, mid, chest };
}

export const SCENE_FOR: Record<Mode, string> = { run: 'Run', swing: 'Swing', smash: 'Smash', fly: 'Fly' };
