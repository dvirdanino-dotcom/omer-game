import * as Phaser from 'phaser';
import { openParents } from '../parents';
import { H, W } from '../config';
import { isDone, islandColor, islandUnlocked, levelsIn, levelUnlocked, nextLevel } from '../core/save';
import { S } from '../core/state';
import { setSound, sfx, speak, startMusic } from '../core/voice';
import { ISLAND_LIST } from '../data/islands';
import { bob, btn, caption, fit, img, label, num, pulse, type Box } from '../ui/kit';
import { Hero } from '../ui/world';
import { startLevel } from './flow';

const SPOTS: [number, number, number][] = [
  [170, 380, 200],
  [405, 285, 200],
  [640, 380, 200],
  [875, 285, 200],
  [1110, 370, 240],
];

/** The Glow Islands. Tapping an island starts its next level. */
export class MapScene extends Phaser.Scene {
  private note: Box | null = null;

  constructor() {
    super('Map');
  }

  create(): void {
    this.note = null;
    this.add.image(0, 0, 'sky4').setOrigin(0).setDisplaySize(W, H);
    this.add.image(0, 0, 'sky0').setOrigin(0).setDisplaySize(W, H).setAlpha(0.25 + 0.75 * this.progress());
    img(this, 1040, 120, 'sun', 320).setAlpha(0.9);
    [[150, 150, 90], [560, 110, 70], [820, 600, 100], [300, 620, 80]].forEach(([x, y, h], i) => {
      const c = img(this, x ?? 0, y ?? 0, 'cloud', h ?? 80).setAlpha(0.8);
      this.tweens.add({ targets: c, x: c.x + 40, duration: 5000 + i * 900, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    });
    const title = label(this, W / 2, 62, 'Omer and the Spark Keepers', 62, '#FFE98A').setInteractive();
    let hold: Phaser.Time.TimerEvent | undefined;
    title.on('pointerdown', () => {
      hold = this.time.delayedCall(2000, () => openParents());
    });
    title.on('pointerup', () => hold?.remove());
    title.on('pointerout', () => hold?.remove());

    const current = this.currentIsland();
    ISLAND_LIST.forEach((isl) => this.island(isl.id, current));

    const plate = this.add.graphics();
    plate.fillStyle(0x2b2150, 0.55).fillRoundedRect(1050, 22, 210, 60, 30);
    img(this, 1226, 52, 'coin', 50);
    num(this, 1140, 52, S.data.coins, 38, '#FFE98A');
    [0, 1, 2, 3, 4].forEach((i) => img(this, 60 + i * 62, 660, `giant${i}`, 64).setAlpha(S.data.giant[i] ? 1 : 0.22));
    if (S.data.ended) bob(this, img(this, 250, 170, 'namnam_sleep', 130), 8, 1600);

    const sound = btn(this, 60, 60, 38, S.data.sound ? 'ic_sound' : 'ic_mute', 0x7c5fd9, () => {
      setSound(!S.data.sound);
      this.scene.restart();
    });
    sound.setDepth(50);
    const house = btn(this, 1180, 630, 66, 'ic_tree', 0x3fb56b, () => this.scene.start('TreeHouse'));
    house.setDepth(50);
    this.input.once('pointerdown', () => startMusic());
    if (!S.data.seen.includes('intro')) {
      const hand = img(this, 230, 470, 'hand', 120).setDepth(60);
      pulse(this, hand, 1.15, 450);
    }
  }

  private progress(): number {
    return ISLAND_LIST.reduce((sum, isl) => sum + (isDone(S.data, isl.id, levelsIn(isl.id) - 1) ? 1 : 0), 0) / ISLAND_LIST.length;
  }

  private currentIsland(): number {
    for (const isl of ISLAND_LIST) {
      if (islandUnlocked(S.data, isl.id) && !isDone(S.data, isl.id, levelsIn(isl.id) - 1)) return isl.id;
    }
    return 0;
  }

  private tell(text: string): void {
    this.note?.destroy();
    const c = caption(this, text, 150);
    this.note = c;
    speak(text);
    this.time.delayedCall(2600, () => {
      if (this.note === c) this.note = null;
      c.destroy();
    });
  }

  private island(id: number, current: number): void {
    const [x, y, h] = SPOTS[id] ?? [0, 0, 200];
    const open = islandUnlocked(S.data, id);
    const colored = id === 4 ? (S.data.ended ? 1 : 0) : islandColor(S.data, id);
    const box = this.add.container(x, y);
    box.add(fit(this.add.image(0, 0, `isleg${id}`), h));
    box.add(fit(this.add.image(0, 0, `isle${id}`), h).setAlpha(open ? colored : 0));
    bob(this, box, 8, 1700 + id * 190);
    box.setSize(h * 1.05, h * 0.8).setInteractive({ useHandCursor: true });
    box.on('pointerdown', () => {
      if (!open) {
        sfx('soft');
        this.tell(id === 4 ? 'Four giant diamonds open the Cloud Palace.' : 'Finish the island before this one first.');
        return;
      }
      sfx('tap');
      startLevel(this, id, nextLevel(S.data, id));
    });
    if (!open) {
      box.add(img(this, 0, -10, 'lock', h * 0.55));
    } else if (id < 4) {
      box.add(fit(this.add.image(-h * 0.26, -h * 0.02, ISLAND_LIST[id]?.friend ?? 'zip').setOrigin(0.5, 1), h * 0.34));
    }
    if (open && id === current) {
      const hero = new Hero(this, x + h * 0.2, y - h * 0.02, h * 0.42);
      hero.c.setDepth(5);
      bob(this, hero.c, 8, 1700 + id * 190);
    }
    const total = levelsIn(id);
    for (let j = 0; j < total; j++) this.node(id, j, x + (j - (total - 1) / 2) * 56, y + h * 0.62);
  }

  private node(id: number, j: number, x: number, y: number): void {
    const done = isDone(S.data, id, j);
    const open = levelUnlocked(S.data, id, j);
    const boss = id < 4 && j === 3;
    const g = this.add.graphics();
    g.fillStyle(0x000000, 0.2).fillCircle(0, 4, 24);
    g.fillStyle(done ? 0xffd23f : open ? (boss ? 0x9a72c4 : 0xffffff) : 0x8d86a8, open || done ? 1 : 0.7).fillCircle(0, 0, 24);
    g.lineStyle(4, 0xffffff, open || done ? 1 : 0.5).strokeCircle(0, 0, 24);
    const mark = done ? img(this, 0, 0, 'spark', 46) : boss ? img(this, 0, 0, 'cloud', 22) : num(this, 0, -1, j + 1, 28, open ? '#7c5fd9' : '#ffffff').setStroke('#ffffff', open ? 0 : 2);
    const c = this.add.container(x, y, [g, mark]).setDepth(10);
    if (!open) return;
    c.setSize(54, 60).setInteractive({ useHandCursor: true });
    c.on('pointerdown', () => {
      sfx('tap');
      startLevel(this, id, j);
    });
    if (!done) pulse(this, c, 1.14, 520);
  }
}
