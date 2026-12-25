// Cuts the painted rocket into the whole rocket, its shadow and five stacking pieces.
// All of them share one 400x600 canvas, so the pieces line up without offsets.
// Usage: node scripts/rocket.mjs
import sharp from 'sharp';
import { keyOut } from './key.mjs';

const CROP = { left: 68, top: 100, width: 696, height: 1044 };
const WINDOW = { x: 415, y: 608, r: 140 };
const NOSE_END = 368;
const BODY_END = 1026;
const FIN_TOP = 740;
const leftEdge = (y) => 212 + ((y - 385) * 36) / 635;
const rightEdge = (y) => 620 - ((y - 385) * 32) / 635;
const inWindow = (x, y) => Math.hypot(x - WINDOW.x, y - WINDOW.y) < WINDOW.r;
const isFin = (x, y) => y > FIN_TOP && (x < leftEdge(y) || x > rightEdge(y));

/** Which piece a pixel belongs to: 1 engine, 2 fins, 3 body, 4 window, 5 nose. */
function pieceOf(x, y) {
  if (y < NOSE_END) return 5;
  if (isFin(x, y)) return 2;
  if (y > BODY_END) return 1;
  return inWindow(x, y) ? 4 : 3;
}

const { data, w, h } = await keyOut('rocket');

async function save(name, pick) {
  const out = Buffer.from(data);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) pick(out, (y * w + x) * 4, x, y);
  const file = await sharp(out, { raw: { width: w, height: h, channels: 4 } })
    .extract(CROP)
    .resize({ height: 600 })
    .webp({ quality: 90, alphaQuality: 95 })
    .toFile(`public/art/${name}.webp`);
  console.log(`${name} ${file.width}x${file.height} ${Math.round(file.size / 1024)}KB`);
}

await save('rocket', () => {});
await save('rocket_shadow', (px, i) => {
  px[i] = 27;
  px[i + 1] = 18;
  px[i + 2] = 48;
  px[i + 3] = Math.round(px[i + 3] * 0.3);
});
for (const n of [1, 2, 3, 4, 5]) {
  await save(`part${n}`, (px, i, x, y) => {
    const piece = pieceOf(x, y);
    // The body shows a dark round hole until the window is fitted.
    if (n === 3 && piece === 4) for (let c = 0; c < 3; c++) px[i + c] = Math.round(px[i + c] * 0.25);
    else if (piece !== n) px[i + 3] = 0;
  });
}
