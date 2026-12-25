// Cuts the sheet of three silly faces into face0, face1 and face2, fading out below the scarf.
// Usage: node scripts/faces.mjs
import sharp from 'sharp';
import { keyOut, saveWebp } from './key.mjs';

const { data, w, h } = await keyOut('faces');
const KEEP = 0.8;
const FADE = 0.1;
for (let y = Math.floor(h * (KEEP - FADE)); y < h; y++) {
  const f = Math.max(0, Math.min(1, (h * KEEP - y) / (h * FADE)));
  for (let x = 0; x < w; x++) data[(y * w + x) * 4 + 3] = Math.round(data[(y * w + x) * 4 + 3] * f);
}
const whole = await sharp(data, { raw: { width: w, height: h, channels: 4 } }).png().toBuffer();
const third = Math.floor(w / 3);
for (const i of [0, 1, 2]) {
  const piece = await sharp(whole).extract({ left: i * third, top: 0, width: third, height: Math.floor(h * KEEP) }).png().toBuffer();
  await saveWebp(sharp(await sharp(piece).trim({ threshold: 10 }).png().toBuffer()), `face${i}`, 380);
}
