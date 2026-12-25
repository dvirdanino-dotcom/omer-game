import * as Phaser from 'phaser';
import { FONT } from '../config';
import { sfx } from '../core/voice';

export type Img = Phaser.GameObjects.Image;
export type Box = Phaser.GameObjects.Container;
export type Txt = Phaser.GameObjects.Text;

/** Right-to-left mark. Keeps a final "?" or "." on the left side when a Hebrew line ends with a number. */

/** Adds an image scaled to the given height. */
export function img(scene: Phaser.Scene, x: number, y: number, key: string, h: number): Img {
  const im = scene.add.image(x, y, key);
  im.setScale(h / im.height);
  return im;
}

export function fit(im: Img, h: number): Img {
  im.setScale(h / im.height);
  return im;
}

/** A line of text. */
export function label(scene: Phaser.Scene, x: number, y: number, text: string, size: number, color = '#ffffff', rtl = false): Txt {
  return scene.add
    .text(x, y, text, {
      fontFamily: FONT,
      fontSize: `${size}px`,
      fontStyle: '800',
      color,
      rtl,
      align: 'center',
      stroke: '#2b2150',
      strokeThickness: Math.max(4, Math.round(size / 7)),
      padding: { x: 8, y: 6 },
    })
    .setOrigin(0.5);
}

export function num(scene: Phaser.Scene, x: number, y: number, text: string | number, size: number, color = '#ffffff'): Txt {
  return label(scene, x, y, String(text), size, color, false);
}

/** Big round button with an icon. */
export function btn(scene: Phaser.Scene, x: number, y: number, r: number, iconKey: string, color: number, onTap: () => void): Box {
  const g = scene.add.graphics();
  g.fillStyle(0x000000, 0.22).fillCircle(0, 6, r);
  g.fillStyle(color, 1).fillCircle(0, 0, r);
  g.fillStyle(0xffffff, 0.22).fillEllipse(0, -r * 0.42, r * 1.3, r * 0.7);
  g.lineStyle(5, 0xffffff, 0.95).strokeCircle(0, 0, r);
  const ic = img(scene, 0, 0, iconKey, r * 1.15);
  const c = scene.add.container(x, y, [g, ic]);
  c.setSize(r * 2.2, r * 2.2).setInteractive({ useHandCursor: true });
  c.on('pointerdown', () => {
    sfx('tap');
    scene.tweens.add({ targets: c, scale: 0.88, duration: 70, yoyo: true });
    onTap();
  });
  return c;
}

export function pulse(scene: Phaser.Scene, target: Phaser.GameObjects.GameObject, by = 1.12, duration = 520): Phaser.Tweens.Tween {
  const t = target as unknown as { scaleX: number; scaleY: number };
  return scene.tweens.add({ targets: target, scaleX: t.scaleX * by, scaleY: t.scaleY * by, duration, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
}

export function bob(scene: Phaser.Scene, target: Phaser.GameObjects.GameObject, dy = 8, duration = 700): Phaser.Tweens.Tween {
  return scene.tweens.add({ targets: target, y: `-=${dy}`, duration, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
}

/** A few small images that fly out and fade. */
export function burst(scene: Phaser.Scene, x: number, y: number, key: string, n = 8, size = 34, parent?: Box): void {
  for (let i = 0; i < n; i++) {
    const p = img(scene, x, y, key, size).setDepth(90);
    parent?.add(p);
    const a = (Math.PI * 2 * i) / n + Math.random() * 0.5;
    const d = 60 + Math.random() * 70;
    scene.tweens.add({ targets: p, x: x + Math.cos(a) * d, y: y + Math.sin(a) * d, alpha: 0, scale: p.scale * 0.4, duration: 520, ease: 'Cubic.easeOut', onComplete: () => p.destroy() });
  }
}

export function panel(scene: Phaser.Scene, x: number, y: number, w: number, h: number, color = 0xfff8ea, alpha = 1): Phaser.GameObjects.Graphics {
  const g = scene.add.graphics();
  g.fillStyle(0x000000, 0.2).fillRoundedRect(x - w / 2, y - h / 2 + 10, w, h, 36);
  g.fillStyle(color, alpha).fillRoundedRect(x - w / 2, y - h / 2, w, h, 36);
  g.lineStyle(6, 0xffffff, 0.9).strokeRoundedRect(x - w / 2, y - h / 2, w, h, 36);
  return g;
}

/** Subtitle line with a soft dark band, for stories and hints. */
export function caption(scene: Phaser.Scene, text: string, y = 70): Box {
  const t = scene.add
    .text(0, 0, text, { fontFamily: FONT, fontSize: '30px', fontStyle: '700', color: '#ffffff', align: 'center', wordWrap: { width: 1040 }, lineSpacing: 10, padding: { x: 8, y: 6 } })
    .setOrigin(0.5);
  const g = scene.add.graphics();
  g.fillStyle(0x2b2150, 0.78).fillRoundedRect(-t.width / 2 - 28, -t.height / 2 - 14, t.width + 56, t.height + 28, 26);
  return scene.add.container(640, y, [g, t]).setDepth(80);
}
