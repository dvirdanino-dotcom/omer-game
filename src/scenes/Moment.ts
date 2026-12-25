import * as Phaser from 'phaser';
import { GROUND, H, W } from '../config';
import { S, persist } from '../core/state';
import { sfx, speak } from '../core/voice';
import { island, type Island } from '../data/islands';
import { bob, btn, burst, caption, fit, img, label, pulse, type Box, type Img } from '../ui/kit';
import { Backdrop, Hero } from '../ui/world';

const INTRO = [
  'Zip is stuck behind in the storm. Tap him to go back for him.',
  'Loli is too shy to come down from the tree. Pick a funny face.',
  'The rocks block the path to the village. Tap them and clear the way for everyone.',
  'Bargi has almost finished the rocket. Which part is missing at the top?',
];

const OUTRO = [
  'Omer waited for Zip, and they arrived together.',
  'Loli laughed and came down from the tree.',
  'The path opened, and the whole village walked through.',
  'Bargi said: Those who work hard, take off.',
];

/** After each island's challenge: the moment in which Omer shows one of his lights. */
export class Moment extends Phaser.Scene {
  private isl!: Island;
  private hero!: Hero;
  private note: Box | null = null;
  private finished = false;

  constructor() {
    super('Moment');
  }

  init(d: { island: number }): void {
    this.isl = island(d.island);
    this.note = null;
    this.finished = false;
  }

  create(): void {
    new Backdrop(this, this.isl.id).setColor(1);
    this.hero = new Hero(this, 420, GROUND, 235);
    this.tell(INTRO[this.isl.id] ?? '');
    [() => this.waitForZip(), () => this.funnyFaces(), () => this.clearPath(), () => this.lastPiece()][this.isl.id]?.();
  }

  private tell(text: string): void {
    this.note?.destroy();
    this.note = caption(this, text, 86);
    speak(text);
  }

  private waitForZip(): void {
    this.hero.c.x = 900;
    const zip = fit(this.add.image(250, GROUND, 'zip').setOrigin(0.5, 1), 270).setInteractive();
    const shake = this.tweens.add({ targets: zip, x: 258, duration: 90, yoyo: true, repeat: -1 });
    const hand = img(this, 300, 330, 'hand', 120);
    pulse(this, hand, 1.15, 420);
    zip.once('pointerdown', () => {
      hand.destroy();
      shake.stop();
      sfx('good');
      this.hero.c.setScale(-1, 1);
      this.tweens.add({
        targets: this.hero.c,
        x: 430,
        duration: 1100,
        onUpdate: () => this.hero.run(0.016),
        onComplete: () => {
          this.hero.c.setScale(1, 1);
          this.hero.setPose('cheer');
          burst(this, 340, GROUND - 180, 'heart', 8, 44);
          this.tweens.add({ targets: [zip, this.hero.c], x: '+=330', duration: 1400, ease: 'Sine.easeInOut', onComplete: () => this.award() });
        },
      });
    });
  }

  private funnyFaces(): void {
    const loli = fit(this.add.image(960, 210, 'loli').setOrigin(0.5, 1), 200);
    fit(this.add.image(960, 20, 'anchor').setOrigin(0.5, 0.2), 150);
    let laughs = 0;
    const faces: Img[] = [];
    [0, 1, 2].forEach((k) => {
      const f = img(this, 440 + k * 200, 640, `face${k}`, 130).setInteractive().setDepth(20);
      pulse(this, f, 1.08, 480 + k * 60);
      faces.push(f);
      f.on('pointerdown', () => {
        if (laughs >= 3) return;
        laughs++;
        sfx('good');
        const big = img(this, 420, 250, `face${k}`, 190);
        this.tweens.add({ targets: big, angle: 360, scale: big.scale * 1.2, duration: 600, onComplete: () => big.destroy() });
        this.tweens.add({ targets: this.hero.c, y: GROUND - 70, duration: 180, yoyo: true });
        this.tweens.add({ targets: loli, y: loli.y + 130, angle: { from: -8, to: 8 }, duration: 500, onComplete: () => loli.setAngle(0) });
        burst(this, 960, loli.y - 120, 'heart', 5, 36);
        if (laughs === 3) {
          faces.forEach((x) => x.destroy());
          this.time.delayedCall(700, () => this.award());
        }
      });
    });
  }

  private clearPath(): void {
    fit(this.add.image(210, GROUND + 6, 'bombo').setOrigin(0.5, 1), 250);
    let left = 4;
    [0, 1, 2, 3].forEach((k) => {
      const r = fit(this.add.image(640 + k * 150, GROUND + 10, 'rock').setOrigin(0.5, 1), 170).setInteractive();
      let hits = 0;
      r.on('pointerdown', () => {
        hits++;
        sfx(hits < 2 ? 'hit' : 'crack');
        burst(this, r.x, r.y - 90, 'stone', 6, 30);
        if (hits < 2) {
          r.setTexture('rock_cracked');
          return;
        }
        r.destroy();
        left--;
        if (left > 0) return;
        [0, 1, 2].forEach((v) => {
          const kid = fit(this.add.image(-80 - v * 110, GROUND + 6, 'bombo').setOrigin(0.5, 1), 90);
          this.tweens.add({ targets: kid, x: W + 200, duration: 2600, delay: v * 200 });
          bob(this, kid, 10, 200);
        });
        this.time.delayedCall(1800, () => this.award());
      });
    });
  }

  private lastPiece(): void {
    const bx = 330;
    const by = 380;
    const bh = 420;
    fit(this.add.image(bx, by, 'rocket_shadow'), bh);
    [1, 2, 3, 4].forEach((n) => fit(this.add.image(bx, by, `part${n}`), bh));
    fit(this.add.image(120, GROUND + 6, 'bargi').setOrigin(0.5, 1), 170);
    this.hero.c.setPosition(560, GROUND);
    const options: [string, number][] = [['gear', 150], ['part5', 420], ['barrel', 150]];
    options.forEach(([key, h], k) => {
      const x = 760 + k * 180;
      const o = key === 'part5' ? fit(this.add.image(x, 520, key).setOrigin(0.5, 41 / 300), h) : img(this, x, 520, key, h);
      o.setInteractive(key === 'part5' ? { hitArea: new Phaser.Geom.Rectangle(60, 0, o.width - 120, o.height * 0.28), hitAreaCallback: Phaser.Geom.Rectangle.Contains } : {});
      pulse(this, o, 1.06, 500 + k * 70);
      o.on('pointerdown', () => {
        if (this.finished) return;
        if (key !== 'part5') {
          sfx('soft');
          this.tweens.add({ targets: o, x: x + 14, duration: 60, yoyo: true, repeat: 2 });
          this.tell('That one does not fit. Try again.');
          return;
        }
        sfx('good');
        this.tweens.killTweensOf(o);
        this.tweens.add({ targets: o, x: bx, y: by - bh / 2 + (56 / 300) * bh, scale: bh / o.height, duration: 400, ease: 'Back.easeOut', onComplete: () => this.award() });
      });
    });
  }

  /** The light switches on, and the island's giant diamond arrives. */
  private award(): void {
    if (this.finished) return;
    this.finished = true;
    const i = this.isl.id;
    S.data.lights[i] = true;
    S.data.giant[i] = true;
    persist();
    this.tell(OUTRO[i] ?? '');
    this.time.delayedCall(2600, () => {
      this.add.rectangle(W / 2, H / 2, W, H, 0x1b1238, 0.55).setDepth(30);
      const bulb = img(this, W / 2 - 140, 330, 'bulb_on', 260).setDepth(31).setScale(0);
      const gem = img(this, W / 2 + 150, 330, `giant${i}`, 220).setDepth(31).setScale(0);
      this.tweens.add({ targets: bulb, scale: 260 / bulb.height, duration: 400, ease: 'Back.easeOut' });
      this.tweens.add({ targets: gem, scale: 220 / gem.height, duration: 400, delay: 500, ease: 'Back.easeOut', onStart: () => sfx('win') });
      label(this, W / 2, 520, `Your light: ${this.isl.light}`, 56, '#FFE98A').setDepth(31);
      this.tell(`Your light: ${this.isl.light}. You earned a giant diamond.`);
      this.note?.setDepth(32);
      const next = btn(this, 1180, 620, 62, 'ic_back', 0x3fb56b, () => this.scene.start('Map'));
      next.setDepth(32);
      pulse(this, next, 1.08);
    });
  }
}
