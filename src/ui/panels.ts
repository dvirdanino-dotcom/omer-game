import * as Phaser from 'phaser';
import { H, W } from '../config';
import { adapt, makeProblem, type Problem, type ProblemKind } from '../core/math';
import type { Loot } from '../core/save';
import { S, persist } from '../core/state';
import { sfx, speak } from '../core/voice';
import { FOODS, STICKER_ART } from '../data/islands';
import { btn, burst, caption, img, label, num, panel, pulse, type Box, type Img } from './kit';

const PRAISE = ['Great job, Omer!', 'That is right!', 'Nice thinking!', 'You are a champion!'];

/** A row of small pictures to count, five in a line. */
function pile(scene: Phaser.Scene, box: Box, key: string, n: number, cx: number, cy: number, size: number, perRow = 5): Img[] {
  const out: Img[] = [];
  const rows = Math.ceil(n / perRow);
  const gap = size * 1.12;
  for (let i = 0; i < n; i++) {
    const row = Math.floor(i / perRow);
    const inRow = Math.min(perRow, n - row * perRow);
    const x = cx + ((i % perRow) - (inRow - 1) / 2) * gap;
    const y = cy + (row - (rows - 1) / 2) * gap;
    const im = img(scene, x, y, key, size);
    box.add(im);
    out.push(im);
  }
  return out;
}

/**
 * A maths question between the level and its reward. A wrong answer brings a picture hint,
 * a second one points at the right answer. It never blocks the game.
 */
export function mathPanel(scene: Phaser.Scene, kind: ProblemKind, isl: number, onDone: () => void): void {
  const p: Problem = makeProblem(kind, S.data.mathLevel);
  const box = scene.add.container(0, 0).setDepth(200);
  const dim = scene.add.rectangle(W / 2, H / 2, W, H, 0x1b1238, 0.6).setInteractive();
  box.add([dim, panel(scene, W / 2, H / 2 + 10, 1040, 620)]);
  let wrong = 0;
  let closed = false;
  const fadeOnHint: Img[] = [];
  const showOnHint: Phaser.GameObjects.GameObject[] = [];
  const gemA = `gem${isl}`;
  const gemB = `gem${(isl + 3) % 5}`;
  const size = p.a + p.b > 20 || p.a > 10 || p.b > 10 ? 34 : 44;
  let formula = '';

  switch (p.kind) {
    case 'add':
      formula = `${p.a} + ${p.b} = ?`;
      pile(scene, box, gemA, p.a, 400, 250, size);
      pile(scene, box, gemB, p.b, 880, 250, size);
      box.add(num(scene, 640, 250, '+', 64, '#7c5fd9'));
      break;
    case 'sub':
    case 'change': {
      formula = `${p.a} − ${p.b} = ?`;
      const items = pile(scene, box, p.kind === 'change' ? 'coin' : gemA, p.a, 640, 250, size, 10);
      fadeOnHint.push(...items.slice(p.a - p.b));
      if (p.kind === 'change') box.add([img(scene, 210, 250, 'bargi', 130), img(scene, 1070, 250, 'ic_bag', 90).setTint(0x7c5fd9)]);
      break;
    }
    case 'missing': {
      formula = `${p.a} + ? = ${p.b}`;
      const stones = pile(scene, box, 'stone', p.b, 640, 250, 58, 10);
      stones.slice(p.a).forEach((s) => s.setAlpha(0.28));
      stones.slice(p.a).forEach((s, i) => {
        const n = num(scene, s.x, s.y, i + 1, 30, '#ffffff').setVisible(false);
        box.add(n);
        showOnHint.push(n);
      });
      break;
    }
    case 'compare':
      formula = `${p.a}   ?   ${p.b}`;
      [p.a, p.b].forEach((n, i) => pile(scene, box, i === 0 ? gemA : gemB, n, i === 0 ? 400 : 880, 250, n > 10 ? 34 : 44).forEach((g) => {
        g.setVisible(false);
        showOnHint.push(g);
      }));
      break;
    case 'next':
      formula = `${p.a}  ${p.a + 1}  ${p.a + 2}  ?`;
      [0, 1, 2, 3].forEach((i) => {
        box.add(img(scene, 400 + i * 160, 250, 'stone', 100).setAlpha(i === 3 ? 0.4 : 1));
        box.add(num(scene, 400 + i * 160, 246, i === 3 ? '?' : p.a + i, 46));
      });
      break;
  }
  if (p.kind !== 'next') box.add(num(scene, W / 2, 132, formula, 60, '#FFE98A'));
  const q = label(scene, W / 2, 392, p.say, 34);
  q.setWordWrapWidth(820);
  box.add(q);
  box.add(btn(scene, 1090, 132, 40, 'ic_speaker', 0x3fb5d9, () => speak(p.say)));

  const choices: { n: number; b: Box }[] = [];
  const answer = (n: number, b: Box): void => {
    if (closed) return;
    if (n === p.answer) {
      closed = true;
      adapt(S.data, wrong === 0);
      persist();
      sfx('good');
      speak(PRAISE[Math.floor(Math.random() * PRAISE.length)] ?? 'Great job!');
      burst(scene, b.x, b.y, 'spark', 12, 50, box);
      scene.tweens.add({ targets: b, scale: 1.25, duration: 220, yoyo: true });
      scene.time.delayedCall(1100, () => {
        box.destroy();
        onDone();
      });
      return;
    }
    wrong++;
    sfx('soft');
    b.disableInteractive();
    scene.tweens.add({ targets: b, alpha: 0.25, x: b.x + 10, duration: 60, yoyo: false });
    fadeOnHint.forEach((im) => im.setAlpha(0.22).setTint(0xff8a8a));
    showOnHint.forEach((o) => (o as unknown as Phaser.GameObjects.Components.Visible).setVisible(true));
    speak(wrong === 1 ? 'Almost. Let us count together in the picture.' : 'Here is the right answer.');
    if (wrong >= 2) {
      const right = choices.find((c) => c.n === p.answer);
      if (right) pulse(scene, right.b, 1.18, 320);
    }
  };
  p.choices.forEach((n, i) => {
    const x = W / 2 + (i - (p.choices.length - 1) / 2) * 230;
    const g = scene.add.graphics();
    g.fillStyle(0x000000, 0.2).fillCircle(0, 8, 78);
    g.fillStyle([0xff8f5e, 0x3fb5d9, 0x7c5fd9][i % 3] ?? 0x7c5fd9, 1).fillCircle(0, 0, 78);
    g.fillStyle(0xffffff, 0.22).fillEllipse(0, -34, 100, 54);
    g.lineStyle(6, 0xffffff, 1).strokeCircle(0, 0, 78);
    const b = scene.add.container(x, 540, [g, num(scene, 0, -2, n, 76)]);
    b.setSize(170, 170).setInteractive({ useHandCursor: true });
    b.on('pointerdown', () => answer(n, b));
    box.add(b);
    choices.push({ n, b });
  });

  box.setAlpha(0);
  scene.tweens.add({ targets: box, alpha: 1, duration: 220 });
  speak(p.say);
}

export interface ResultInfo {
  loot: Loot;
  island: number;
  sticker: number | null;
  suggestBreak: boolean;
  onNext: () => void;
  onReplay: () => void;
  onRest: () => void;
}

/** The treasure chest opens and shows what Omer collected. */
export function resultPanel(scene: Phaser.Scene, r: ResultInfo): void {
  const box = scene.add.container(0, 0).setDepth(200);
  box.add([scene.add.rectangle(W / 2, H / 2, W, H, 0x1b1238, 0.6).setInteractive(), panel(scene, W / 2, H / 2, 900, 560)]);
  const chest = img(scene, W / 2, 210, 'chest', 190);
  box.add(chest);
  sfx('win');
  scene.time.delayedCall(450, () => {
    chest.setTexture('chest_open');
    burst(scene, W / 2, 190, 'spark', 14, 50, box);
  });
  const rows: [string, string][] = [
    ['coin', String(r.loot.coins)],
    ['spark', String(r.loot.sparks)],
    [`gem${r.island}`, String(r.loot.gems)],
  ];
  r.loot.foods.forEach((n, i) => {
    if (n > 0) rows.push([FOODS[i] ?? 'choc', String(n)]);
  });
  if (r.loot.diamond) rows.push(['diamond', '1']);
  if (r.sticker !== null) rows.push([STICKER_ART[r.sticker] ?? 'spark', '']);
  const gap = Math.min(150, 760 / rows.length);
  rows.forEach(([key, text], i) => {
    const x = W / 2 + (i - (rows.length - 1) / 2) * gap;
    const im = img(scene, x, 370, key, 78).setScale(0);
    const t = num(scene, x, 436, text, 38, '#5a3a1e').setStroke('#ffffff', 6).setAlpha(0);
    box.add([im, t]);
    scene.tweens.add({ targets: im, scale: 78 / im.height, delay: 700 + i * 160, duration: 260, ease: 'Back.easeOut', onStart: () => sfx('coin') });
    scene.tweens.add({ targets: t, alpha: 1, delay: 760 + i * 160, duration: 200 });
  });
  const next = btn(scene, W / 2 + 110, 560, 64, 'ic_back', 0x3fb56b, r.onNext);
  box.add([next, btn(scene, W / 2 - 110, 560, 48, 'ic_replay', 0x3fb5d9, r.onReplay)]);
  if (r.suggestBreak) {
    box.add(btn(scene, W / 2 - 290, 560, 48, 'ic_moon', 0x7c5fd9, r.onRest));
    const line = 'We have played three levels already. The friends suggest a little rest in the tree house.';
    box.add(caption(scene, line, 660));
    scene.time.delayedCall(1800, () => speak(line));
  } else {
    pulse(scene, next, 1.08);
    scene.time.delayedCall(700, () => speak('What a lovely treasure you collected!'));
  }
}
