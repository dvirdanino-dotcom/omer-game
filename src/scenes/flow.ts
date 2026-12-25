import type * as Phaser from 'phaser';
import { emptyLoot, type Loot } from '../core/save';
import { S } from '../core/state';
import { stopSpeak } from '../core/voice';
import { getLevel, SCENE_FOR } from '../data/levels';
import { STORIES } from '../data/story';

export interface RunData {
  island: number;
  idx: number;
  seg: number;
  loot: Loot;
}

export interface StoryData {
  key: string;
  island: number;
  idx: number;
}

/** Starts the level itself, with no story before it. */
export function launchLevel(scene: Phaser.Scene, island: number, idx: number): void {
  stopSpeak();
  const def = getLevel(island, idx);
  const first = def.segs[0];
  if (def.finale || !first) {
    scene.scene.start('Finale');
    return;
  }
  const data: RunData = { island, idx, seg: 0, loot: emptyLoot() };
  scene.scene.start(SCENE_FOR[first.mode], data);
}

function storyKey(island: number, idx: number, boss: boolean): string | null {
  if (boss) return `boss-${island}`;
  if (idx !== 0) return null;
  if (island === 0) return 'intro';
  if (island === 4) return 'prepalace';
  return `arrive-${island}`;
}

/** Starts a level, showing its story first if Omer has not seen it yet. */
export function startLevel(scene: Phaser.Scene, island: number, idx: number): void {
  const key = storyKey(island, idx, getLevel(island, idx).boss);
  if (key && STORIES[key] && !S.data.seen.includes(key)) {
    const data: StoryData = { key, island, idx };
    scene.scene.start('Story', data);
    return;
  }
  launchLevel(scene, island, idx);
}

/** Where to go when a level is finished. */
export function afterLevel(scene: Phaser.Scene, island: number, idx: number): void {
  stopSpeak();
  if (getLevel(island, idx).boss && !S.data.lights[island]) {
    scene.scene.start('Moment', { island });
    return;
  }
  scene.scene.start('Map');
}
