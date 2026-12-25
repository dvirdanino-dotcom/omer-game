import * as Phaser from 'phaser';
import { H } from '../config';
import { sfx } from '../core/voice';
import { burst, fit, img, num, pulse, type Box, type Img } from '../ui/kit';
import { LevelBase } from './LevelBase';

interface Piece {
  n: number;
  im: Img;
  badge: Box;
  home: { x: number; y: number };
  placed: boolean;
}

interface Loose {
  n: number;
  im: Img;
  x: number;
  y: number;
  got: boolean;
}

interface Gear {
  im: Img;
  x: number;
  y: number;
  base: number;
}

/** Centre and size of each rocket piece inside the shared 200 x 300 drawing. */
const PIECES: { cx: number; cy: number; w: number; h: number }[] = [
  { cx: 100, cy: 282, w: 90, h: 40 },
  { cx: 100, cy: 241, w: 190, h: 116 },
  { cx: 100, cy: 172, w: 120, h: 186 },
  { cx: 100, cy: 146, w: 84, h: 84 },
  { cx: 100, cy: 41, w: 104, h: 80 },
];

const ROCKET_X = 300;
const START = 800;
const CHUNK = 420;
const BUILD = { x: 380, y: 390, h: 440 };

/** Scrap Bay: build the cardboard rocket by numbers, then steer it up and down with a finger. */
export class Fly extends LevelBase {
  private building = false;
  private pieces: Piece[] = [];
  private buildBox: Box | null = null;
  private x = 0;
  private y = H / 2;
  private safeT = 0;
  private endX = 0;
  private gears: Gear[] = [];
  private loose: Loose[] = [];
  private ship!: Box;
  private bubble!: Img;

  constructor() {
    super('Fly');
  }

  create(): void {
    this.setup(false);
    this.x = ROCKET_X;
    this.y = H / 2;
    this.safeT = 0;
    this.gears = [];
    this.loose = [];
    this.pieces = [];
    this.buildBox = null;
    this.layWorld();
    const riders = [fit(this.add.image(-66, -30, 'bargi'), 62), fit(this.add.image(-4, -44, 'omer_stand'), 96)];
    const flame = fit(this.add.image(-112, 0, 'flame').setAngle(90), 70);
    this.tweens.add({ targets: flame, scaleX: flame.scaleX * 1.25, duration: 90, yoyo: true, repeat: -1 });
    this.ship = this.add.container(ROCKET_X, this.y, [flame, ...riders, fit(this.add.image(0, 0, 'rocket').setAngle(90), 200)]).setDepth(20).setScale(1.35);
    this.bubble = img(this, ROCKET_X, this.y, 'bubble', 320).setDepth(21).setVisible(false);
    this.setCam(0);
    const f = this.seg.feats;
    const count = f.includes('build5') ? 5 : f.includes('build3') ? 3 : 0;
    if (count > 0) this.startBuild(count);
    else this.say('Move your finger up and down to fly.', 3000);
  }

  private layWorld(): void {
    const f = this.seg.feats;
    const n = this.seg.len;
    for (let c = 0; c < n; c++) {
      const cx = START + c * CHUNK;
      const yc = 190 + this.rnd() * 340;
      for (let k = 0; k < 5; k++) this.item('coin', cx - 140 + k * 56, yc + Math.sin(k * 0.9) * 44);
      const ry = 170 + this.rnd() * 380;
      this.world.add(fit(this.add.image(cx + 210, ry, 'ring'), 170));
      this.item('spark', cx + 210, ry);
      if (c % 4 === 2) this.item('gem', cx + 60, yc > 360 ? 150 : 570);
      if (f.includes('candy') && (c === Math.round(n * 0.3) || c === Math.round(n * 0.65))) this.item('food', cx + 100, 360, 2);
      if (f.includes('gears') && c % 3 === 1) {
        const gy = yc > 360 ? 230 : 500;
        const im = img(this, cx, gy, 'gear', 120);
        this.world.add(im);
        this.gears.push({ im, x: cx, y: gy, base: gy });
      }
      if (c === Math.round(n * 0.7) && !this.seg.dark) {
        this.item('diamond', cx - 40, 96);
        this.world.add(img(this, cx - 10, 120, 'cloud', 90).setAlpha(0.8));
      }
    }
    if (f.includes('parts')) for (let k = 0; k < 5; k++) this.addLoose(k + 1, START + (3 + k * 5) * CHUNK - 210);
    this.endX = START + n * CHUNK + 200;
  }

  private addLoose(n: number, x: number): void {
    const p = PIECES[n - 1] ?? PIECES[0]!;
    const y = 180 + this.rnd() * 360;
    const im = fit(this.add.image(x, y, `part${n}`).setOrigin(0.5, p.cy / 300), 230);
    this.world.add(im);
    pulse(this, im, 1.1, 420);
    this.loose.push({ n, im, x, y, got: false });
  }

  private startBuild(count: number): void {
    this.building = true;
    this.frozen = true;
    this.ship.setVisible(false);
    this.world.setVisible(false);
    const box = this.add.container(0, 0).setDepth(50);
    this.buildBox = box;
    box.add(this.add.rectangle(640, 360, 1280, 720, 0x1b1238, 0.35));
    box.add(fit(this.add.image(BUILD.x, BUILD.y, 'rocket_shadow'), BUILD.h));
    const unit = BUILD.h / 300;
    const firstLoose = 5 - count;
    PIECES.forEach((p, i) => {
      const n = i + 1;
      const tx = BUILD.x;
      const ty = BUILD.y - BUILD.h / 2 + p.cy * unit;
      const im = this.add.image(tx, ty, `part${n}`).setOrigin(0.5, p.cy / 300);
      fit(im, BUILD.h);
      const badge = this.add.container(0, 0, [this.add.circle(0, 0, 30, 0x7c5fd9).setStrokeStyle(5, 0xffffff), num(this, 0, -1, n, 38)]);
      box.add([im, badge]);
      const piece: Piece = { n, im, badge, home: { x: tx, y: ty }, placed: i < firstLoose };
      this.pieces.push(piece);
      if (piece.placed) {
        badge.setVisible(false);
        return;
      }
      const k = i - firstLoose;
      const hx = 720 + (k % 3) * 200 + (count === 3 ? 0 : (Math.floor(k / 3) * 100));
      const hy = count === 3 ? 380 : 250 + Math.floor(k / 3) * 270;
      piece.home = { x: hx, y: hy };
      fit(im, 300).setPosition(hx, hy);
      badge.setPosition(hx + 70, hy - 60);
      const tex = { w: im.width / 200, h: im.height / 300 };
      im.setInteractive({
        hitArea: new Phaser.Geom.Rectangle((p.cx - p.w / 2) * tex.w, (p.cy - p.h / 2) * tex.h, p.w * tex.w, p.h * tex.h),
        hitAreaCallback: Phaser.Geom.Rectangle.Contains,
        draggable: true,
      });
      im.on('drag', (_p: Phaser.Input.Pointer, dx: number, dy: number) => {
        im.setPosition(dx, dy);
        badge.setPosition(dx + 70, dy - 60);
      });
      im.on('dragend', () => this.drop(piece, tx, ty));
      im.on('pointerup', () => {
        if (Math.hypot(im.x - piece.home.x, im.y - piece.home.y) < 12) this.drop(piece, tx, ty, true);
      });
    });
    this.say(`Build the rocket by the numbers. Drag or tap part number ${firstLoose + 1}.`, 4200);
  }

  private drop(piece: Piece, tx: number, ty: number, tapped = false): void {
    if (piece.placed) return;
    const next = this.pieces.find((p) => !p.placed);
    const near = tapped || Math.hypot(piece.im.x - tx, piece.im.y - ty) < 190;
    if (next === piece && near) {
      piece.placed = true;
      piece.im.disableInteractive();
      piece.badge.setVisible(false);
      sfx('good');
      this.tweens.add({ targets: piece.im, x: tx, y: ty, scale: BUILD.h / piece.im.height, duration: 240, ease: 'Back.easeOut' });
      burst(this, tx, ty, 'spark', 8, 36);
      if (this.pieces.every((p) => p.placed)) this.time.delayedCall(700, () => this.takeOff());
      return;
    }
    if (near && next) {
      sfx('soft');
      this.say(`First, part number ${next.n}.`, 2000);
      this.tweens.add({ targets: next.badge, scale: 1.5, duration: 260, yoyo: true, repeat: 2 });
    }
    this.tweens.add({ targets: piece.im, x: piece.home.x, y: piece.home.y, duration: 220 });
    this.tweens.add({ targets: piece.badge, x: piece.home.x + 70, y: piece.home.y - 60, duration: 220 });
  }

  private takeOff(): void {
    sfx('win');
    this.buildBox?.destroy();
    this.buildBox = null;
    this.ship.setVisible(true);
    this.world.setVisible(true);
    this.building = false;
    this.frozen = false;
    this.say('The rocket is ready. Move your finger up and down to fly.', 3400);
  }

  update(_t: number, ms: number): void {
    const dt = Math.min(ms, 50) / 1000;
    if (this.frozen || this.ended || this.building) return;
    this.power -= dt;
    this.safeT -= dt;
    this.x += this.seg.speed * dt;
    const ptr = this.input.activePointer;
    if (ptr.isDown) this.y += (Phaser.Math.Clamp(ptr.y, 100, 620) - this.y) * Math.min(1, dt * 8);
    this.ship.y = this.y;
    this.ship.rotation = Math.sin(this.time.now / 300) * 0.04;
    this.bubble.setVisible(this.safeT > 0).setPosition(ROCKET_X, this.y);

    for (const g of this.gears) {
      g.y = g.base + Math.sin(this.time.now / 700 + g.x) * 60;
      g.im.y = g.y;
      g.im.rotation += 1.6 * dt;
      if (this.assist || this.safeT > 0) continue;
      if (Math.hypot(g.x - this.x, g.y - this.y) < 84) {
        this.safeT = 1.6;
        this.fell('Bargi turned on a shield. The gears cannot stop you now.');
        this.tweens.add({ targets: this.ship, angle: { from: -14, to: 14 }, duration: 70, yoyo: true, repeat: 3 });
      }
    }

    for (const l of this.loose) {
      if (l.got) continue;
      if (Math.hypot(l.x - this.x, l.y - this.y) < 110) {
        l.got = true;
        l.im.destroy();
        sfx('good');
        burst(this, l.x, l.y, 'spark', 10, 40, this.world);
        this.say(`You got part number ${l.n}.`, 1600);
      } else if (l.x < this.x - 260) {
        l.x += 1100;
        l.y = 180 + this.rnd() * 360;
        l.im.setPosition(l.x, l.y);
      }
    }
    if (this.loose.some((l) => !l.got) && this.endX - this.x < 600) this.endX += CHUNK;

    this.collect(this.x, this.y, this.power > 0 ? 200 : 100).forEach((it) => {
      if (it.kind === 'food') {
        this.power = 7;
        this.say('Candy! The rocket pulls treasures in.', 2200);
      }
    });
    this.setCam(this.x - ROCKET_X);
    this.light(ROCKET_X + 40, this.y);
    this.tryMid((this.x - START) / (this.endX - START));
    if (this.x >= this.endX) this.finish();
  }
}
