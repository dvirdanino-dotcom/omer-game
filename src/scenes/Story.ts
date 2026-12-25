import * as Phaser from 'phaser';
import { H, W } from '../config';
import { markSeen } from '../core/state';
import { speak, startMusic } from '../core/voice';
import { STORIES, type Actor, type Beat } from '../data/story';
import { bob, btn, caption, fit, pulse } from '../ui/kit';
import { Backdrop } from '../ui/world';
import { launchLevel, type StoryData } from './flow';

/** A short picture story, one line at a time. The line is read aloud and also shown as text. */
export class Story extends Phaser.Scene {
  private info!: StoryData;
  private beats: Beat[] = [];
  private i = 0;

  constructor() {
    super('Story');
  }

  init(d: StoryData): void {
    this.info = d;
    this.beats = STORIES[d.key] ?? [];
    this.i = 0;
  }

  create(): void {
    startMusic();
    this.show();
  }

  private show(): void {
    const beat = this.beats[this.i];
    if (!beat) {
      markSeen(this.info.key);
      launchLevel(this, this.info.island, this.info.idx);
      return;
    }
    this.tweens.killAll();
    this.children.removeAll(true);
    if (beat.bg === 'room') this.add.image(0, 0, 'room').setOrigin(0).setDisplaySize(W, H);
    else new Backdrop(this, beat.bg).setColor(beat.gray ? 0 : 1);
    beat.actors.forEach((a) => this.actor(a));
    if (beat.dark) this.add.rectangle(W / 2, H / 2, W, H, 0x1b1238, beat.dark);
    caption(this, beat.say, 86);
    speak(beat.say);
    const next = btn(this, 1180, 620, 62, 'ic_back', 0x3fb56b, () => {
      this.i++;
      this.show();
    });
    pulse(this, next, 1.08);
  }

  private actor(a: Actor): void {
    const im = fit(this.add.image(a.x, a.y, a.k).setOrigin(0.5, 1), a.h);
    if (a.flip) im.setFlipX(true);
    switch (a.anim) {
      case 'bob':
        bob(this, im, 8, 650);
        break;
      case 'float':
        bob(this, im, 18, 1400);
        break;
      case 'pulse':
        pulse(this, im, 1.1, 600);
        break;
      case 'shake':
        this.tweens.add({ targets: im, x: a.x + 8, duration: 90, yoyo: true, repeat: -1 });
        break;
      default:
        break;
    }
  }
}
