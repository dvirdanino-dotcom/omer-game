import * as Phaser from 'phaser';
import { H, W } from '../config';
import { sfx } from '../core/voice';
import { fit, img, type Img } from '../ui/kit';
import { Hero } from '../ui/world';
import { LevelBase } from './LevelBase';

interface Anchor {
  x: number;
  y: number;
}

type State = 'stand' | 'swing' | 'air' | 'carry' | 'done';

const G = 2000;
const AIR_G = 1300;
const REACH = 440;
const PLAT_Y = 430;
const HANG = 96;

/** Rubber Forest: hold to grab the next knob, let go to fly forward. */
export class Swing extends LevelBase {
  private anchors: Anchor[] = [];
  private state: State = 'stand';
  private x = 0;
  private y = 0;
  private vx = 0;
  private vy = 0;
  private theta = 0;
  private omega = 0;
  private len = 0;
  private at = 0;
  private holding = false;
  private sticky = false;
  private endX = 0;
  private rope!: Phaser.GameObjects.Graphics;
  private loli!: Img;
  private bubble!: Img;
  private fogBand!: Phaser.GameObjects.TileSprite;

  constructor() {
    super('Swing');
  }

  create(): void {
    this.setup(false);
    this.anchors = [];
    this.state = 'stand';
    this.holding = false;
    this.sticky = false;
    this.vx = 0;
    this.vy = 0;
    const wide = this.seg.feats.includes('wide');
    let ax = 560;
    for (let i = 0; i < this.seg.len; i++) {
      const a = { x: ax, y: 150 + Math.round(this.rnd() * 70) };
      this.anchors.push(a);
      this.world.add(fit(this.add.image(a.x, a.y - 60, 'anchor').setOrigin(0.5, 0.2), 130));
      ax += (wide ? 370 : 340) + Math.round(this.rnd() * 50);
    }
    const last = this.anchors[this.anchors.length - 1] ?? { x: 560, y: 180 };
    this.endX = last.x + 420;
    this.world.add([
      this.add.image(220, PLAT_Y, 'platform').setOrigin(0.5, 0.2).setDisplaySize(340, 130),
      this.add.image(this.endX, PLAT_Y, 'platform').setOrigin(0.5, 0.2).setDisplaySize(380, 130),
      fit(this.add.image(this.endX + 70, PLAT_Y + 8, 'chest').setOrigin(0.5, 1), 130),
    ]);
    this.layItems();
    this.rope = this.add.graphics();
    this.world.add(this.rope);
    this.x = 230;
    this.y = PLAT_Y;
    this.hero = new Hero(this, this.x, this.y, 180);
    this.loli = fit(this.add.image(0, 0, 'loli'), 125);
    this.bubble = img(this, 0, 0, 'bubble', 250).setVisible(false);
    this.world.add([this.hero.c, this.loli, this.bubble]);
    this.fogBand = this.add.tileSprite(0, H - 190, W, 200, 'fog').setOrigin(0).setDepth(30).setAlpha(this.seg.feats.includes('fog') ? 1 : 0.75);
    if (this.seg.feats.includes('fog')) this.add.rectangle(W / 2, H / 2, W, H, 0xe6deff, 0.28).setDepth(31);
    this.input.on('pointerdown', () => this.press());
    this.input.on('pointerup', () => this.release());
    this.setCam(0);
    this.draw();
    if (this.data0.idx === 0 || this.data0.island === 4) this.say('Hold your finger to grab on, and let go to fly.', 3400);
  }

  private layItems(): void {
    const n = this.anchors.length;
    const diamondAt = Math.round(n * 0.6);
    this.anchors.forEach((a, i) => {
      [-0.6, -0.2, 0.2, 0.6].forEach((t) => this.item('coin', a.x + Math.sin(t) * 300, a.y + Math.cos(t) * 300 - HANG * 0.3));
      const b = this.anchors[i + 1];
      if (!b) return;
      const mx = (a.x + b.x) / 2;
      this.item('spark', mx, a.y + 290 - (i % 2) * 50);
      if (i % 3 === 1) this.item('gem', mx, a.y + 170);
      if (this.seg.feats.includes('kabanos') && (i === Math.round(n * 0.3) || i === Math.round(n * 0.7))) this.item('food', mx + 30, a.y + 250, 1);
      if (i === diamondAt && !this.seg.dark) this.item('diamond', mx - 40, a.y + 110);
    });
  }

  private press(): void {
    if (this.frozen || this.ended) return;
    this.holding = true;
    if (this.state === 'stand') this.attach(0);
  }

  private release(): void {
    this.holding = false;
    if (this.frozen || this.state !== 'swing') return;
    const speed = this.omega * this.len * 1.15;
    this.vx = Math.max(150, speed * Math.cos(this.theta));
    this.vy = -speed * Math.sin(this.theta) - 130;
    this.state = 'air';
    this.sticky = false;
    this.hero.setPose('jump');
    sfx('whoosh');
  }

  private attach(i: number): void {
    const a = this.anchors[i];
    if (!a) return;
    const dx = this.x - a.x;
    const dy = this.y - HANG - a.y;
    this.len = Phaser.Math.Clamp(Math.hypot(dx, dy), 170, REACH);
    this.theta = Math.atan2(dx, Math.max(40, dy));
    this.omega = (this.vx * Math.cos(this.theta) - this.vy * Math.sin(this.theta)) / this.len;
    this.at = i;
    this.state = 'swing';
    this.hero.setPose('jump');
    sfx('tap');
  }

  /** The best knob to grab: the farthest one ahead that is still in reach. */
  private findAnchor(): number {
    const range = this.power > 0 ? REACH + 160 : REACH;
    let best = -1;
    this.anchors.forEach((a, i) => {
      if (a.x < this.x - 60 || a.y > this.y - HANG) return;
      if (Math.hypot(a.x - this.x, a.y - (this.y - HANG)) <= range) best = i;
    });
    return best;
  }

  update(_t: number, ms: number): void {
    const dt = (Math.min(ms, 50) / 1000) * this.seg.speed;
    if (this.frozen || this.state === 'done' || this.state === 'carry') {
      this.draw();
      return;
    }
    this.power -= dt;
    if (this.state === 'swing') {
      const a = this.anchors[this.at] ?? { x: 0, y: 0 };
      this.omega += -(G / this.len) * Math.sin(this.theta) * dt;
      this.omega += (this.omega >= 0 ? 1 : -1) * 0.5 * dt;
      this.omega = Phaser.Math.Clamp(this.omega, -2.7, 2.7);
      this.theta += this.omega * dt;
      if (Math.abs(this.theta) > 1.25) {
        this.theta = Math.sign(this.theta) * 1.25;
        this.omega *= -0.4;
      }
      this.x = a.x + Math.sin(this.theta) * this.len;
      this.y = a.y + Math.cos(this.theta) * this.len + HANG;
      if (this.at >= this.anchors.length - 1 && this.theta > 0.5 && this.omega > 0 && !this.holding) this.release();
    } else if (this.state === 'air') {
      this.vy += AIR_G * dt;
      this.x += this.vx * dt;
      this.y += this.vy * dt;
      const last = this.anchors[this.anchors.length - 1];
      if (last && this.x > last.x + 170) {
        this.land();
      } else if (this.holding || this.sticky || this.assist || this.power > 0) {
        const i = this.findAnchor();
        if (i >= 0) {
          this.attach(i);
          this.sticky = !this.holding;
        }
      }
      if (this.state === 'air' && this.y > H - 40) this.rescue();
    }
    this.collect(this.x, this.y - 90, 110).forEach((it) => {
      if (it.kind === 'food') {
        this.power = 8;
        this.say('Kabanos! The rope is longer and grabs on by itself.', 2400);
      }
    });
    const target = Phaser.Math.Clamp(this.x - 420, 0, this.endX - 760);
    this.setCam(this.camX + (target - this.camX) * Math.min(1, dt * 6));
    this.fogBand.tilePositionX = this.camX * 0.6 + this.time.now * 0.02;
    const first = this.anchors[0];
    const last = this.anchors[this.anchors.length - 1];
    if (first && last) this.tryMid((this.x - first.x) / (last.x - first.x));
    this.draw();
  }

  /** Fell into the fog: a bubble carries Omer up to the next knob. */
  private rescue(): void {
    this.fell('Loli is helping you grab on.');
    const next = this.anchors.find((a) => a.x > this.x - 40) ?? this.anchors[this.anchors.length - 1];
    if (!next) return;
    this.state = 'carry';
    this.bubble.setVisible(true);
    const pos = { x: this.x, y: this.y };
    this.tweens.add({
      targets: pos,
      x: next.x - 190,
      y: next.y + 330,
      duration: 900,
      ease: 'Sine.easeInOut',
      onUpdate: () => {
        this.x = pos.x;
        this.y = pos.y;
      },
      onComplete: () => {
        this.bubble.setVisible(false);
        this.vx = 220;
        this.vy = -80;
        this.state = 'air';
        this.sticky = true;
      },
    });
  }

  private land(): void {
    this.state = 'carry';
    const pos = { x: this.x, y: this.y };
    this.tweens.add({
      targets: pos,
      x: this.endX - 60,
      y: PLAT_Y,
      duration: 600,
      ease: 'Sine.easeOut',
      onUpdate: () => {
        this.x = pos.x;
        this.y = pos.y;
      },
      onComplete: () => {
        this.state = 'done';
        this.hero.setPose('cheer');
        this.setCam(this.endX - 760);
        this.draw();
        this.finish();
      },
    });
  }

  private draw(): void {
    this.hero.c.setPosition(this.x, this.y);
    this.hero.c.rotation = this.state === 'swing' ? -this.theta * 0.5 : 0;
    this.loli.setPosition(this.x - 68, this.y - 195);
    this.bubble.setPosition(this.x, this.y - 90);
    this.rope.clear();
    if (this.state === 'swing') {
      const a = this.anchors[this.at];
      if (a) {
        const kab = this.power > 0;
        this.rope.lineStyle(13, kab ? 0x8a2a16 : 0xf06aa8, 1).lineBetween(a.x, a.y, this.x, this.y - HANG - 54);
        this.rope.lineStyle(5, kab ? 0xc2472b : 0xfff0f7, 1).lineBetween(a.x, a.y, this.x, this.y - HANG - 54);
      }
    }
    this.light(this.x - this.camX, this.y - 105);
  }
}
