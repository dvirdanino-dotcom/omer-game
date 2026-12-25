// Splits a sheet of separate objects on a flat background into one transparent WebP per object.
// Usage: node scripts/split.mjs <sheet> <height> <name> <name> ...  (names in reading order)
import sharp from 'sharp';
import { mkdirSync } from 'node:fs';
import { keyOut, saveWebp } from './key.mjs';

const [sheet, height, ...names] = process.argv.slice(2);
const { data, w, h } = await keyOut(sheet);
// A coarse mask joins parts that sit close together, such as a sparkle next to its gem.
const S = 8;
const mw = Math.ceil(w / S);
const mh = Math.ceil(h / S);
const mask = new Uint8Array(mw * mh);
for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (data[(y * w + x) * 4 + 3] > 60) mask[Math.floor(y / S) * mw + Math.floor(x / S)] = 1;
const label = new Int32Array(mw * mh).fill(-1);
const boxes = [];
for (let start = 0; start < mask.length; start++) {
  if (!mask[start] || label[start] >= 0) continue;
  const id = boxes.length;
  const box = { x0: mw, y0: mh, x1: 0, y1: 0, n: 0 };
  const stack = [start];
  label[start] = id;
  while (stack.length) {
    const i = stack.pop();
    const x = i % mw;
    const y = Math.floor(i / mw);
    box.x0 = Math.min(box.x0, x);
    box.x1 = Math.max(box.x1, x);
    box.y0 = Math.min(box.y0, y);
    box.y1 = Math.max(box.y1, y);
    box.n++;
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        const nx = x + dx;
        const ny = y + dy;
        if (nx < 0 || ny < 0 || nx >= mw || ny >= mh) continue;
        const j = ny * mw + nx;
        if (mask[j] && label[j] < 0) {
          label[j] = id;
          stack.push(j);
        }
      }
    }
  }
  boxes.push(box);
}
const big = boxes.sort((a, b) => b.n - a.n).slice(0, names.length);
if (big.length < names.length) throw new Error(`found ${big.length} objects, expected ${names.length}`);
// Reading order: rows first, then left to right.
const rowH = Math.max(...big.map((b) => b.y1 - b.y0)) * 0.6;
big.sort((a, b) => (Math.abs((a.y0 + a.y1) / 2 - (b.y0 + b.y1) / 2) > rowH ? a.y0 + a.y1 - b.y0 - b.y1 : a.x0 - b.x0));
mkdirSync('public/art', { recursive: true });
const whole = await sharp(data, { raw: { width: w, height: h, channels: 4 } }).png().toBuffer();
for (const [i, b] of big.entries()) {
  const left = Math.max(0, b.x0 * S - 2);
  const top = Math.max(0, b.y0 * S - 2);
  const region = { left, top, width: Math.min(w, (b.x1 + 1) * S + 2) - left, height: Math.min(h, (b.y1 + 1) * S + 2) - top };
  const piece = await sharp(whole).extract(region).png().toBuffer();
  await saveWebp(sharp(await sharp(piece).trim({ threshold: 10 }).png().toBuffer()), names[i], Number(height));
}
