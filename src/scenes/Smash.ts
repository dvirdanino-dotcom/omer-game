import { GROUND } from '../config';
import { limitFor } from '../core/math';
import { S } from '../core/state';
import { sfx } from '../core/voice';
import { burst, fit, img, num, pulse, type Img, type Txt } from '../ui/kit';
import { Hero } from '../ui/world';
import { LevelBase } from './LevelBase';

type Phase = 'walk' | 'tap' | 'order' | 'roll' | 'idle';

interface Numbered {
  im: Img;
  label: Txt;
  n: number;
  gone: boolean;
}

const ROCK_X = 780;

/** Thunder Mountain: quick taps break the rocks, and numbered rocks go from small to big. */
export class Smash extends LevelBase {
  private phase: Phase = 'idle';
  private index = 0;
  private hits = 0;
  private need = 6;
  private scrollX = 0;
  private wrong = 0;
  private told = false;
  private rock: Img | null = null;
  private rollSpeed = 0;
  private numbered: Numbered[] = [];
  private bombo!: Img;
  private bubble!: Img;
  private ribs: Img | null = null;

  constructor() {
    super('Smash');
  }

  create(): void {
    this.setup(true);
    this.phase = 'idle';
    this.index = 0;
    this.scrollX = 0;
    this.told = false;
    this.rock = null;
    this.ribs = null;
    this.numbered = [];
    this.plan(this.seg.len);
    this.bombo = fit(this.add.image(150, GROUND + 6, 'bombo').setOrigin(0.5, 1).setDepth(19), 225);
    this.hero = new Hero(this, 380, GROUND, 200);
    this.hero.c.setDepth(20);
    this.bubble = img(this, 380, GROUND - 100, 'bubble', 270).setDepth(21).setVisible(false);
    this.light(460, GROUND - 150);
    this.input.on('pointerdown', () => this.tap());
    this.time.delayedCall(300, () => this.step());
    if (this.data0.idx === 0) this.say('Tap the rock fast until it breaks.', 3000);
  }

  private step(): void {
    if (this.index >= this.seg.len) {
      this.hero.setPose('cheer');
      this.finish();
      return;
    }
    this.phase = 'walk';
    const from = this.scrollX;
    this.tweens.addCounter({
      from: 0,
      to: 1,
      duration: 1100,
      onUpdate: (tw) => {
        this.scrollX = from + (tw.getValue() ?? 0) * 520;
        this.back.scroll(this.scrollX);
      },
      onComplete: () => this.encounter(),
    });
    [0, 1, 2].forEach((k) => this.time.delayedCall(250 + k * 220, () => this.grant('coin', 470 + k * 50, GROUND - 60)));
    if (this.index === Math.round(this.seg.len * 0.6) && !this.seg.dark && !this.data0.loot.diamond) this.hideDiamond();
  }

  /** A glint far in the background. Tapping it gives the hidden diamond. */
  private hideDiamond(): void {
    const d = img(this, 1010, 330, 'diamond', 54).setDepth(15).setAlpha(0.7).setInteractive();
    pulse(this, d, 1.25, 400);
    d.once('pointerdown', () => {
      d.destroy();
      this.grant('diamond', 1010, 330);
    });
    this.time.delayedCall(9000, () => d.destroy());
  }

  private encounter(): void {
    const f = this.seg.feats;
    this.hero.setPose('stand');
    this.hits = 0;
    this.wrong = 0;
    if (f.includes('roll')) {
      this.phase = 'roll';
      this.need = 3;
      this.rollSpeed = 210 + this.index * 14;
      this.rock = this.spawnRock(1420, 190).setOrigin(0.5).setY(GROUND - 85);
      return;
    }
    if (f.includes('order') && this.index % 2 === 1) {
      this.phase = 'order';
      const max = Math.max(6, limitFor(S.data.mathLevel));
      const picked = new Set<number>();
      while (picked.size < 3) picked.add(1 + Math.floor(this.rnd() * max));
      this.numbered = [...picked].map((n, i) => {
        const x = 600 + i * 220;
        const im = this.spawnRock(x, 180).setInteractive();
        const label = num(this, x, GROUND - 84, n, 64).setDepth(18);
        const item: Numbered = { im, label, n, gone: false };
        im.on('pointerdown', () => this.pick(item));
        return item;
      });
      if (!this.told) {
        this.told = true;
        this.say('Tap the rocks from the smallest number to the biggest.', 3200);
      }
      return;
    }
    this.phase = 'tap';
    this.need = 6;
    this.rock = this.spawnRock(ROCK_X, 270);
    if (f.includes('ribs') && this.index % 3 === 2) {
      const r = img(this, 640, 250, 'ribs', 120).setDepth(22).setInteractive();
      pulse(this, r, 1.15, 380);
      this.ribs = r;
      r.once('pointerdown', () => {
        r.destroy();
        this.ribs = null;
        this.data0.loot.foods[3] = (this.data0.loot.foods[3] ?? 0) + 1;
        this.need = 1;
        sfx('power');
        this.tweens.add({ targets: this.bombo, scale: this.bombo.scale * 1.5, duration: 260, ease: 'Back.easeOut' });
        this.say('Ribs! Bombo grows and breaks rocks with one tap.', 2400);
      });
    }
  }

  private spawnRock(x: number, h: number): Img {
    const r = fit(this.add.image(x, GROUND + 10, 'rock').setOrigin(0.5, 1).setDepth(17), h);
    if (this.phase !== 'roll') {
      r.setAlpha(0);
      this.tweens.add({ targets: r, alpha: 1, y: { from: GROUND - 60, to: GROUND + 10 }, duration: 260, ease: 'Bounce.easeOut' });
    }
    return r;
  }

  private tap(): void {
    if (this.frozen || this.ended || !this.rock || (this.phase !== 'tap' && this.phase !== 'roll')) return;
    this.hits++;
    sfx('hit');
    const r = this.rock;
    this.hero.setPose(this.hits % 2 ? 'cheer' : 'stand');
    this.tweens.add({ targets: this.bombo, x: 190, duration: 60, yoyo: true });
    this.tweens.add({ targets: r, angle: { from: -4, to: 4 }, duration: 50, yoyo: true, onComplete: () => r.setAngle(0) });
    burst(this, r.x - 40, r.y - r.displayHeight * 0.6, 'stone', 3, 22);
    if (this.hits * 2 >= this.need) r.setTexture('rock_cracked');
    if (this.hits >= this.need) this.breakRock(r);
  }

  private pick(item: Numbered): void {
    if (this.frozen || this.phase !== 'order' || item.gone) return;
    const left = this.numbered.filter((n) => !n.gone);
    const smallest = left.reduce((a, b) => (a.n < b.n ? a : b));
    if (item !== smallest) {
      this.wrong++;
      sfx('soft');
      this.tweens.add({ targets: [item.im, item.label], x: '+=14', duration: 60, yoyo: true, repeat: 2 });
      if (this.wrong >= 2) this.tweens.add({ targets: smallest.label, scale: 1.4, duration: 300, yoyo: true, repeat: 3 });
      return;
    }
    item.gone = true;
    item.label.destroy();
    sfx('crack');
    burst(this, item.im.x, item.im.y - 90, 'stone', 8, 30);
    this.grant('coin', item.im.x, item.im.y - 100);
    item.im.destroy();
    if (left.length === 1) {
      this.numbered = [];
      this.reward(820);
    }
  }

  private breakRock(r: Img): void {
    sfx('crack');
    burst(this, r.x, r.y - r.displayHeight * 0.5, 'stone', 12, 38);
    const x = r.x;
    r.destroy();
    this.rock = null;
    this.ribs?.destroy();
    this.ribs = null;
    this.bombo.setScale(170 / this.bombo.height);
    this.reward(Math.min(x, 900));
  }

  private reward(x: number): void {
    this.phase = 'idle';
    this.grant('spark', x, GROUND - 150);
    this.grant('coin', x - 60, GROUND - 90);
    this.grant('coin', x + 60, GROUND - 90);
    if (this.index % 3 === 1) this.grant('gem', x, GROUND - 230);
    this.index++;
    this.tryMid(this.index / this.seg.len);
    this.waitThen(() => this.step());
  }

  /** Waits for an open maths question to close before moving on. */
  private waitThen(next: () => void): void {
    this.time.delayedCall(500, () => (this.frozen ? this.waitThen(next) : next()));
  }

  update(_t: number, ms: number): void {
    const dt = Math.min(ms, 50) / 1000;
    if (this.phase === 'walk') this.hero.run(dt);
    if (this.frozen || this.phase !== 'roll' || !this.rock) return;
    this.rock.x -= this.rollSpeed * (this.assist ? 0.6 : 1) * dt;
    this.rock.rotation -= 2.4 * dt;
    if (this.rock.x < 450) {
      const r = this.rock;
      this.fell('Bombo is helping you. The rocks come more slowly.');
      this.bubble.setVisible(true);
      this.time.delayedCall(700, () => this.bubble.setVisible(false));
      r.setRotation(0);
      this.breakRock(r);
    }
  }
}
