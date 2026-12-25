import * as Phaser from 'phaser';
import { GROUND, H, W } from '../config';
import { S } from '../core/state';
import { lanternTint } from '../data/islands';
import type { OmerPose } from '../art/chars';
import { range } from '../art/kit';
import { btn, fit, img, num, type Box, type Img } from './kit';

/** Sky, hills and ground in two versions. The coloured one fades in as sparks are collected. */
export class Backdrop {
  private readonly grey: Phaser.GameObjects.TileSprite[] = [];
  private readonly color: Phaser.GameObjects.TileSprite[] = [];
  private readonly fade: Phaser.GameObjects.TileSprite[] = [];

  constructor(scene: Phaser.Scene, isl: number, withGround = true) {
    // The painted panorama fills the screen. Its texture is smaller than the screen, so it is scaled up.
    const rows: [string, number, number, number][] = [['far', 0, H, H / 576]];
    if (withGround) rows.push(['ground', GROUND - 14, 150, 1]);
    rows.forEach(([kind, y, h, scale]) => {
      const make = (key: string): Phaser.GameObjects.TileSprite => scene.add.tileSprite(0, y, W, h, key).setOrigin(0).setTileScale(scale);
      this.grey.push(make(`${kind}g${isl}`));
      const c = make(`${kind}${isl}`);
      this.color.push(c);
      this.fade.push(c);
    });
    range(14).forEach((i) => {
      const mote = img(scene, (i * 211) % W, 120 + ((i * 137) % 420), 'spark', 16 + (i % 3) * 8).setAlpha(0).setBlendMode(Phaser.BlendModes.ADD);
      scene.tweens.add({ targets: mote, alpha: 0.55, y: mote.y - 50, x: mote.x + 30, duration: 2600 + (i % 5) * 500, delay: i * 330, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    });
    scene.add.image(0, 0, 'vignette').setOrigin(0).setDisplaySize(W, H).setDepth(55);
    this.setColor(0);
  }

  scroll(x: number): void {
    const speeds = [0.15, 1];
    this.grey.forEach((t, i) => (t.tilePositionX = (x * (speeds[i] ?? 1)) / t.tileScaleX));
    this.color.forEach((t, i) => (t.tilePositionX = (x * (speeds[i] ?? 1)) / t.tileScaleX));
  }

  setColor(p: number): void {
    const a = Phaser.Math.Clamp(p, 0, 1);
    this.fade.forEach((o) => o.setAlpha(a));
  }
}

/** Omer with his hat, cape and lantern glow. The container sits at his feet. */
export class Hero {
  readonly c: Box;
  private readonly body: Img;
  private pose: OmerPose = 'stand';
  private t = 0;
  private dust = 0;

  constructor(private readonly scene: Phaser.Scene, x: number, y: number, readonly h: number) {
    const parts: Phaser.GameObjects.GameObject[] = [];
    const glow = scene.add.image(0, -h * 0.34, 'glow').setDisplaySize(h * 1.1, h * 1.1).setTint(lanternTint(S.data.lantern)).setAlpha(0.34).setBlendMode(Phaser.BlendModes.ADD);
    scene.tweens.add({ targets: glow, alpha: 0.56, duration: 900, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    parts.push(glow);
    if (S.data.cape) parts.push(fit(scene.add.image(h * 0.01, -h * 0.66, S.data.cape).setOrigin(0.82, 0.2), h * 0.5));
    this.body = fit(scene.add.image(0, 0, 'omer_stand').setOrigin(0.5, 1), h);
    parts.push(this.body);
    if (S.data.hat) parts.push(fit(scene.add.image(h * 0.05, -h * 0.84, S.data.hat).setOrigin(0.45, 1), h * 0.24));
    this.c = scene.add.container(x, y, parts);
    scene.tweens.add({ targets: this.body, scaleY: this.body.scaleY * 1.03, duration: 760, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
  }

  setPose(p: OmerPose): void {
    if (p === this.pose) return;
    this.pose = p;
    this.body.setTexture(`omer_${p}`);
  }

  /** Alternates the two running frames. */
  run(dt: number): void {
    this.t += dt;
    this.setPose(Math.floor(this.t / 0.13) % 2 === 0 ? 'run1' : 'run2');
    this.dust += dt;
    if (this.dust < 0.2) return;
    this.dust = 0;
    const puff = img(this.scene, this.c.x - this.h * 0.2, this.c.y - 6, 'cloud', this.h * 0.12).setAlpha(0.7);
    this.c.parentContainer?.addAt(puff, this.c.parentContainer.getIndex(this.c));
    this.scene.tweens.add({ targets: puff, x: puff.x - this.h * 0.3, y: puff.y - 10, alpha: 0, scale: puff.scale * 1.8, duration: 380, onComplete: () => puff.destroy() });
  }
}

export class Hud {
  private readonly coins: Phaser.GameObjects.Text;
  private readonly bar: Phaser.GameObjects.Graphics;
  readonly box: Box;

  constructor(scene: Phaser.Scene, onHome: () => void) {
    const plate = scene.add.graphics();
    plate.fillStyle(0x2b2150, 0.55).fillRoundedRect(1010, 18, 250, 60, 30).fillRoundedRect(690, 18, 300, 60, 30);
    const coin = img(scene, 1226, 48, 'coin', 50);
    this.coins = num(scene, 1130, 48, 0, 38, '#FFE98A');
    const spark = img(scene, 722, 48, 'spark', 62);
    this.bar = scene.add.graphics();
    const home = btn(scene, 60, 56, 38, 'ic_home', 0x7c5fd9, onHome);
    this.box = scene.add.container(0, 0, [plate, coin, this.coins, this.bar, spark, home]).setDepth(60);
    this.setSparks(0, 1);
  }

  setCoins(n: number): void {
    this.coins.setText(String(n));
  }

  setSparks(got: number, total: number): void {
    const p = total > 0 ? Phaser.Math.Clamp(got / total, 0, 1) : 0;
    this.bar.clear();
    this.bar.fillStyle(0xffffff, 0.3).fillRoundedRect(760, 36, 210, 24, 12);
    if (p > 0) this.bar.fillStyle(0xffe46b, 1).fillRoundedRect(760, 36, Math.max(24, 210 * p), 24, 12);
  }
}
