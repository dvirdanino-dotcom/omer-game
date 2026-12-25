// Prepares the painted backgrounds: island panoramas with ground strips, in colour and grey, and the two rooms.
import sharp from 'sharp';
import { mkdirSync } from 'node:fs';
import { sourceFile } from './key.mjs';

mkdirSync('public/art', { recursive: true });
const W = 1024;
const H = 576;
const STRIP = 150;

/** Puts a picture next to its mirror image, so it repeats without a seam. */
async function mirrored(buf, w, h) {
  const flipped = await sharp(buf).flop().toBuffer();
  return sharp({ create: { width: w * 2, height: h, channels: 4, background: '#0000' } }).composite([{ input: buf, left: 0, top: 0 }, { input: flipped, left: w, top: 0 }]).png().toBuffer();
}

const grey = (buf) => sharp(buf).modulate({ saturation: 0.08, brightness: 0.86 }).toBuffer();
const save = async (buf, name, quality = 84) => {
  const out = await sharp(buf).webp({ quality, alphaQuality: 90 }).toFile(`public/art/${name}.webp`);
  console.log(`${name} ${out.width}x${out.height} ${Math.round(out.size / 1024)}KB`);
};

for (let i = 0; i < 5; i++) {
  const src = sourceFile(`bg${i}`);
  const far = await mirrored(await sharp(src).resize(W, H, { fit: 'cover' }).png().toBuffer(), W, H);
  await save(far, `far${i}`);
  await save(await grey(far), `farg${i}`);
  // The ground strip is the bottom of the painting, with a soft top edge.
  const meta = await sharp(src).metadata();
  const sh = Math.round(meta.height * 0.19);
  const strip = await sharp(src).extract({ left: 0, top: meta.height - sh, width: meta.width, height: sh }).resize(1280, STRIP, { fit: 'fill' }).ensureAlpha().raw().toBuffer();
  for (let y = 0; y < 14; y++) for (let x = 0; x < 1280; x++) strip[(y * 1280 + x) * 4 + 3] = Math.round((255 * y) / 14);
  const ground = await mirrored(await sharp(strip, { raw: { width: 1280, height: STRIP, channels: 4 } }).png().toBuffer(), 1280, STRIP);
  await save(ground, `ground${i}`);
  await save(await grey(ground), `groundg${i}`);
}
for (const name of ['room', 'treehouse']) await save(await sharp(sourceFile(name)).resize(1280, 720, { fit: 'cover' }).toBuffer(), name, 86);
