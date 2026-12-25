import * as Phaser from 'phaser';
import { GROUND, H, W } from '../config';
import { awardSticker, emptyLoot, completeLevel } from '../core/save';
import { S, persist } from '../core/state';
import { sfx, speak } from '../core/voice';
import { FRIENDS, ISLAND_LIST } from '../data/islands';
import { bob, btn, burst, caption, fit, img, label, pulse, type Box, type Img } from '../ui/kit';
import { Backdrop, Hero } from '../ui/world';

/** The end of the story: no fight. Omer walks up to Namnam and gives him a spark of his own. */
export class Finale extends Phaser.Scene {
  private back!: Backdrop;
  private hero!: Hero;
  private namnam!: Img;
  private dark!: Img;
  private shade!: Phaser.GameObjects.Rectangle;
  private note: Box | null = null;
  private next: Box | null = null;
  private steps = 0;

  constructor() {
    super('Finale');
  }

  create(): void {
    this.note = null;
    this.next = null;
    this.steps = 0;
    this.back = new Backdrop(this, 4);
    this.namnam = img(this, 1020, 430, 'namnam_sad', 300);
    bob(this, this.namnam, 6, 1500);
    [0, 1, 2, 3].forEach((k) => img(this, 820 + k * 110, GROUND - 60 - (k % 2) * 180, 'jar_full', 90).setAlpha(0.9));
    this.hero = new Hero(this, 180, GROUND, 225);
    this.shade = this.add.rectangle(W / 2, H / 2, W, H, 0x1b1238, 0).setDepth(39);
    this.dark = this.add.image(240, GROUND - 100, 'darkhole').setDisplaySize(W * 2.4, H * 2.4).setDepth(40);
    this.tell('The palace is dark, and Namnam is curled up in the corner. Tap the screen and walk to him slowly.');
    const hand = img(this, 640, 420, 'hand', 120).setDepth(50);
    pulse(this, hand, 1.15, 450);
    const walk = (): void => {
      if (this.steps >= 5) return;
      hand.destroy();
      this.steps++;
      sfx('tap');
      this.tweens.add({
        targets: this.hero.c,
        x: 180 + this.steps * 100,
        duration: 420,
        onUpdate: () => {
          this.hero.run(0.016);
          this.dark.x = this.hero.c.x + 60;
        },
        onComplete: () => {
          this.hero.setPose('stand');
          if (this.steps === 5) {
            this.input.off('pointerdown', walk);
            this.confession();
          }
        },
      });
    };
    this.input.on('pointerdown', walk);
  }

  private tell(text: string): void {
    this.note?.destroy();
    this.note = caption(this, text, 86).setDepth(70);
    speak(text);
  }

  private arrow(then: () => void): void {
    this.next?.destroy();
    const b = btn(this, 1180, 620, 62, 'ic_back', 0x3fb56b, () => {
      b.destroy();
      then();
    });
    b.setDepth(70);
    pulse(this, b, 1.08);
    this.next = b;
  }

  private confession(): void {
    this.tweens.add({ targets: this.dark, alpha: 0.55, duration: 800 });
    this.tell('Namnam whispered: I am afraid of the dark. That is why I took all the sparks. Without a light, I cannot fall asleep.');
    this.arrow(() => this.gift());
  }

  private gift(): void {
    this.tell('Omer has a heart of gold. Drag a spark from the lantern into the empty jar.');
    const jar = img(this, 860, GROUND - 60, 'jar_empty', 150).setDepth(45).setInteractive();
    pulse(this, jar, 1.08, 500);
    const spark = img(this, this.hero.c.x + 70, GROUND - 90, 'spark', 110).setDepth(46).setInteractive({ draggable: true });
    let given = false;
    const give = (): void => {
      if (given) return;
      given = true;
      spark.disableInteractive();
      sfx('good');
      this.tweens.add({
        targets: spark,
        x: jar.x,
        y: jar.y,
        duration: 500,
        ease: 'Sine.easeInOut',
        onComplete: () => {
          spark.destroy();
          this.tweens.killTweensOf(jar);
          jar.setTexture('jar_full');
          burst(this, jar.x, jar.y, 'spark', 12, 44);
          this.time.delayedCall(700, () => this.sleep());
        },
      });
    };
    spark.on('drag', (_p: Phaser.Input.Pointer, x: number, y: number) => {
      spark.setPosition(x, y);
      if (Math.hypot(x - jar.x, y - jar.y) < 120) give();
    });
    jar.on('pointerdown', give);
  }

  private sleep(): void {
    this.namnam.setTexture('namnam_sleep');
    const z = img(this, 1150, 250, 'zzz', 90).setDepth(45);
    this.tweens.add({ targets: z, y: 210, alpha: { from: 1, to: 0.3 }, duration: 1400, yoyo: true, repeat: -1 });
    sfx('win');
    this.tweens.add({ targets: this.dark, alpha: 0, duration: 1800 });
    const p = { v: 0 };
    this.tweens.add({ targets: p, v: 1, duration: 2600, onUpdate: () => this.back.setColor(p.v) });
    for (let k = 0; k < 16; k++) {
      const s = img(this, 820 + (k % 4) * 110, GROUND - 100, 'spark', 60).setDepth(46);
      this.tweens.add({ targets: s, x: 60 + Math.random() * (W - 120), y: 120 + Math.random() * 380, alpha: { from: 1, to: 0 }, duration: 2200 + k * 90, delay: k * 80, onComplete: () => s.destroy() });
    }
    this.hero.setPose('cheer');
    this.tell('Namnam fell asleep with a night light of his own. The jars opened, and the colors came back to all the Glow Islands.');
    this.arrow(() => this.board());
  }

  /** The "my light" board: five lamps, one for each good thing about Omer. */
  private board(): void {
    this.shade.setFillStyle(0x1b1238, 0.5);
    const g = this.add.graphics().setDepth(50);
    g.fillStyle(0x8a5a32, 1).fillRoundedRect(140, 150, 1000, 400, 30);
    g.fillStyle(0xc98f52, 1).fillRoundedRect(160, 170, 960, 360, 22);
    label(this, W / 2, 214, 'My Light', 58, '#FFE98A').setDepth(51);
    S.data.lights[4] = true;
    const lines: string[] = [];
    ISLAND_LIST.forEach((isl, i) => {
      const x = 1030 - i * 195;
      const bulb = img(this, x, 350, 'bulb', 130).setDepth(51);
      const friend = FRIENDS[i];
      if (friend) fit(this.add.image(x, 640, friend).setOrigin(0.5, 1), 110).setDepth(51);
      const on = S.data.lights[i] === true;
      if (on) lines.push(isl.light);
      this.time.delayedCall(700 + i * 900, () => {
        if (!on) return;
        bulb.setTexture('bulb_on');
        sfx('spark');
        label(this, x, 470, isl.light, 30).setDepth(51);
        burst(this, x, 330, 'spark', 6, 34);
      });
    });
    this.tell(`Everyone is a little light. Omer's lights: ${lines.join(', ')}.`);
    this.time.delayedCall(5600, () => this.arrow(() => this.prize()));
  }

  private prize(): void {
    this.tweens.killAll();
    this.children.removeAll(true);
    this.note = null;
    this.next = null;
    new Backdrop(this, 4).setColor(1);
    const hero = new Hero(this, W / 2, GROUND, 220);
    hero.setPose('cheer');
    FRIENDS.forEach((f, i) => bob(this, fit(this.add.image(170 + i * 110 + (i > 1 ? 620 : 0), GROUND + 6, f).setOrigin(0.5, 1), 150).setFlipX(i > 1), 8, 600 + i * 70));
    const gem = img(this, W / 2, -120, 'giant4', 240).setDepth(20);
    this.tweens.add({ targets: gem, y: 230, duration: 1600, ease: 'Bounce.easeOut', onComplete: () => burst(this, W / 2, 230, 'spark', 14, 50) });
    sfx('win');
    S.data.giant[4] = true;
    S.data.ended = true;
    completeLevel(S.data, 4, 2, emptyLoot());
    awardSticker(S.data);
    persist();
    this.tell('The fifth diamond is yours, Omer. Thank you for bringing back the light.');
    this.arrow(() => this.morning());
  }

  private morning(): void {
    this.tweens.killAll();
    this.children.removeAll(true);
    this.note = null;
    this.add.image(0, 0, 'room').setOrigin(0).setDisplaySize(W, H);
    this.add.rectangle(W / 2, H / 2, W, H, 0xffd9a6, 0.28);
    pulse(this, img(this, 300, 440, 'spark', 110), 1.15, 700);
    fit(this.add.image(560, 610, 'omer_cheer').setOrigin(0.5, 1), 240);
    this.tell('Omer woke up in his bed. The lantern was still warm under his pillow. Namnam is waiting for you in the tree house.');
    this.arrow(() => this.scene.start('Map'));
  }
}
