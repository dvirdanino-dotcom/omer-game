import * as Phaser from 'phaser';
import { H, W } from '../config';
import { loadArt } from '../art';
import { loadVoice, startMusic } from '../core/voice';

/** Draws every picture into a texture, with a loading bar, then opens the map. */
export class Boot extends Phaser.Scene {
  constructor() {
    super('Boot');
  }

  create(): void {
    this.cameras.main.setBackgroundColor('#2b2150');
    const bar = this.add.graphics();
    const draw = (p: number): void => {
      bar.clear();
      bar.fillStyle(0xffffff, 0.2).fillRoundedRect(W / 2 - 260, H / 2 - 18, 520, 36, 18);
      bar.fillStyle(0xffd66b, 1).fillRoundedRect(W / 2 - 260, H / 2 - 18, Math.max(36, 520 * p), 36, 18);
    };
    draw(0);
    this.input.once('pointerdown', () => startMusic());
    void Promise.all([loadArt(this.textures, draw), loadVoice()]).then(() => this.scene.start('Map'));
  }
}
