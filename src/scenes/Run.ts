import * as Phaser from 'phaser';
import { GROUND, H, W } from '../config';
import { sfx } from '../core/voice';
import { fit, img, type Img } from '../ui/kit';
import { Hero } from '../ui/world';
import { LevelBase } from './LevelBase';

interface Obstacle {
  kind: 'cactus' | 'barrel' | 'pit';
  x: number;
  im: Img;
  hit: boolean;
}

const HERO_X = 320;
const START = 700;
const CHUNK = 440;
const JUMP = -860;
const GRAVITY = 2100;

/** Winds Sands: Omer runs by himself and a touch makes him jump. */
export class Run extends LevelBase {
  private x = 0;
  private y = GROUND;
  private vy = 0;
  private jumps = 0;
  private bubbleT = 0;
  private safeT = 0;
  private endX = 0;
  private powerFood = 0;
  private obstacles: Obstacle[] = [];
  private gusts: [number, number][] = [];
  private zip!: Img;
  private bubble!: Img;
  private wind!: Phaser.GameObjects.TileSprite;

  constructor() {
    super('Run');
  }

  create(): void {
    this.setup(true);
    this.x = HERO_X;
    this.y = GROUND;
    this.vy = 0;
    this.jumps = 0;
    this.bubbleT = 0;
    this.safeT = 0;
    this.obstacles = [];
    this.gusts = [];
    this.build();
    this.zip = fit(this.add.image(150, GROUND, 'zip').setOrigin(0.5, 1).setDepth(19), 195);
    this.hero = new Hero(this, HERO_X, GROUND, 200);
    this.hero.c.setDepth(20);
    this.bubble = img(this, HERO_X, GROUND - 100, 'bubble', 270).setDepth(21).setVisible(false);
    this.wind = this.add.tileSprite(0, 150, W, H - 250, 'streaks').setOrigin(0).setDepth(30).setAlpha(0);
    this.input.on('pointerdown', () => this.jump());
    this.setCam(0);
    if (this.data0.seg === 0 && this.data0.idx === 0) this.say('Tap the screen to jump.', 2600);
  }

  private build(): void {
    const f = this.seg.feats;
    const pool = ['coins', ...f.filter((k) => ['cactus', 'barrel', 'pit', 'gust', 'loop'].includes(k))];
    const foods = [f.includes('choc') ? 0 : -1, f.includes('candy') ? 2 : -1].filter((n) => n >= 0);
    const n = this.seg.len;
    const diamondAt = Math.round(n * 0.7);
    let last = '';
    for (let c = 0; c < n; c++) {
      const cx = START + c * CHUNK;
      let type = c === 0 ? 'coins' : (pool[Math.floor(this.rnd() * pool.length)] ?? 'coins');
      if (type === last && type !== 'cactus') type = 'cactus';
      last = type;
      const arc = (): void => [-80, 0, 80].forEach((dx) => this.item('coin', cx + dx, GROUND - (dx === 0 ? 215 : 160)));
      const line = (): void => [-120, -60, 0, 60, 120].forEach((dx) => this.item('coin', cx + dx, GROUND - 55));
      switch (type) {
        case 'cactus':
          this.addObstacle('cactus', cx, fit(this.add.image(cx, GROUND + 6, 'cactus').setOrigin(0.5, 1), 122));
          arc();
          break;
        case 'barrel':
          this.addObstacle('barrel', cx + 120, img(this, cx + 120, GROUND - 46, 'barrel', 92));
          arc();
          break;
        case 'pit':
          this.addObstacle('pit', cx, this.add.image(cx, GROUND - 14, 'pit').setOrigin(0.5, 0).setDisplaySize(180, 150));
          arc();
          break;
        case 'gust':
          this.gusts.push([cx - 190, cx + 190]);
          line();
          break;
        case 'loop':
          for (let k = 0; k < 8; k++) this.item('coin', cx + Math.cos((k * Math.PI) / 4) * 82, GROUND - 150 + Math.sin((k * Math.PI) / 4) * 82);
          break;
        default:
          line();
      }
      this.item('spark', cx + 190, GROUND - 70 - (c % 3) * 68);
      if (c % 4 === 2) this.item('gem', cx - 190, GROUND - 190);
      if (foods.length > 0 && (c === Math.round(n * 0.3) || c === Math.round(n * 0.62))) this.item('food', cx + 225, GROUND - 120, foods[c % foods.length] ?? 0);
      if (c === diamondAt && !this.seg.dark) this.item('diamond', cx - 225, GROUND - 268);
    }
    this.endX = START + n * CHUNK + 260;
    this.world.add(fit(this.add.image(this.endX + 190, GROUND + 6, 'chest').setOrigin(0.5, 1), 150));
  }

  private addObstacle(kind: Obstacle['kind'], x: number, im: Img): void {
    this.world.add(im);
    this.obstacles.push({ kind, x, im, hit: false });
  }

  private onGround(): boolean {
    return this.y >= GROUND && this.vy >= 0 && !this.overPit();
  }

  private overPit(): boolean {
    return this.obstacles.some((o) => o.kind === 'pit' && Math.abs(o.x - this.x) < 62);
  }

  private jump(): void {
    if (this.frozen || this.ended || this.bubbleT > 0) return;
    const max = this.power > 0 && this.powerFood === 2 ? 2 : 1;
    if (this.onGround()) this.jumps = 0;
    else if (this.jumps === 0) this.jumps = 1;
    if (this.jumps >= max) return;
    this.jumps++;
    this.vy = JUMP;
    this.y = Math.min(this.y, GROUND - 1);
    sfx('jump');
  }

  private inGust(): boolean {
    return this.gusts.some(([a, b]) => this.x > a && this.x < b);
  }

  update(_t: number, ms: number): void {
    const dt = Math.min(ms, 50) / 1000;
    if (this.frozen || this.ended) return;
    const gust = this.inGust() && this.power <= 0;
    const boost = this.power > 0 && this.powerFood === 0 ? 1.4 : 1;
    this.x += this.seg.speed * boost * (gust ? 0.55 : 1) * dt;
    this.power -= dt;
    this.safeT -= dt;

    if (this.bubbleT > 0) {
      this.bubbleT -= dt;
      this.vy = 0;
      this.y += (GROUND - 190 - this.y) * Math.min(1, dt * 6);
      if (this.bubbleT <= 0 && this.overPit()) this.bubbleT = 0.2;
    } else {
      this.vy += GRAVITY * dt;
      this.y += this.vy * dt;
      if (this.y >= GROUND && !this.overPit() && this.y < GROUND + 60) {
        this.y = GROUND;
        this.vy = 0;
        this.jumps = 0;
      } else if (this.y > GROUND + 150) {
        this.lift();
      }
    }

    for (const o of this.obstacles) {
      if (o.kind === 'barrel') {
        if (o.x - this.x < 900 && !o.hit) o.x -= 70 * dt;
        o.im.x = o.x;
        o.im.rotation -= 3 * dt;
      }
      if (o.kind === 'pit' || o.hit || this.bubbleT > 0 || this.safeT > 0) continue;
      if (Math.abs(o.x - this.x) < 46 && this.y > GROUND - 78) {
        o.hit = true;
        this.lift();
      }
    }

    if (this.assist && this.onGround()) {
      const near = this.obstacles.some((o) => !o.hit && o.x - this.x > 40 && o.x - this.x < 150);
      if (near) this.jump();
    }

    const taken = this.collect(this.x, this.y - 95, this.power > 0 ? 130 : 88);
    for (const it of taken) {
      if (it.kind !== 'food') continue;
      this.power = 6;
      this.powerFood = it.food;
      this.say(it.food === 2 ? 'Candy! Now you can jump twice.' : 'Chocolate! Run fast.', 2200);
    }

    if (this.onGround()) this.hero.run(dt);
    else this.hero.setPose('jump');
    this.hero.c.y = this.y;
    this.hero.c.setScale(this.power > 0 ? 1.12 : 1);
    this.zip.y = GROUND + (this.y - GROUND) * 0.35;
    this.zip.rotation = Math.sin(this.x / 40) * 0.05;
    this.bubble.setVisible(this.bubbleT > 0).setPosition(HERO_X, this.y - 100);
    const windy = gust || this.seg.feats.includes('storm');
    this.wind.setAlpha(this.wind.alpha + ((gust ? 0.85 : windy ? 0.35 : 0) - this.wind.alpha) * Math.min(1, dt * 5));
    this.wind.tilePositionX += 1100 * dt;
    this.setCam(this.x - HERO_X);
    this.light(HERO_X + 80, this.y - 105);
    this.tryMid((this.x - START) / (this.endX - START));

    if (this.x >= this.endX) {
      this.hero.c.y = GROUND;
      this.hero.setPose('cheer');
      this.bubble.setVisible(false);
      this.finish();
    }
  }

  /** The bubble: no failing, Omer floats on over whatever stopped him. */
  private lift(): void {
    this.bubbleT = 1.1;
    this.safeT = 1.9;
    this.vy = 0;
    this.fell('Zip is helping you jump.');
  }
}
