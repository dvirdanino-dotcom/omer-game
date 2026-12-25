// Removes the flat magenta or green background of a generated picture.
import sharp from 'sharp';
import { existsSync } from 'node:fs';

export function sourceFile(name) {
  const file = ['png', 'jpg', 'jpeg'].map((e) => `art-src/${name}.${e}`).find(existsSync);
  if (!file) throw new Error(`no source for ${name}`);
  return file;
}

/** Returns raw RGBA pixels with the background made transparent. */
export async function keyOut(name) {
  const { data, info } = await sharp(sourceFile(name)).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width: w, height: h } = info;
  const px = (x, y) => (y * w + x) * 4;
  // The background colour is the average of the four corners.
  const key = [0, 0, 0];
  for (const [x, y] of [[4, 4], [w - 5, 4], [4, h - 5], [w - 5, h - 5]]) for (let c = 0; c < 3; c++) key[c] += data[px(x, y) + c] / 4;
  // How strongly a pixel leans to the background colour: magenta or green.
  const magenta = key[1] < key[0];
  const spill = (i) => (magenta ? Math.min(data[i], data[i + 2]) - data[i + 1] : data[i + 1] - Math.max(data[i], data[i + 2]));
  const LOW = 24;
  const HIGH = 110;
  for (let i = 0; i < data.length; i += 4) {
    const sp = spill(i);
    if (sp <= LOW) continue;
    data[i + 3] = Math.round(255 * (1 - Math.min(1, (sp - LOW) / (HIGH - LOW))));
    // Take the background tint out of the soft edge.
    const extra = sp - LOW / 2;
    if (magenta) {
      data[i] -= extra;
      data[i + 2] -= extra;
    } else {
      data[i + 1] -= extra;
    }
  }
  // Pull the edge in by one pixel so no background rim is left.
  const alpha = new Uint8Array(w * h);
  for (let i = 0; i < w * h; i++) alpha[i] = data[i * 4 + 3];
  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      const i = y * w + x;
      data[i * 4 + 3] = Math.min(alpha[i], alpha[i - 1], alpha[i + 1], alpha[i - w], alpha[i + w]);
    }
  }
  return { data, w, h };
}

export async function saveWebp(img, name, height) {
  const out = await img.resize({ height }).webp({ quality: 90, alphaQuality: 95 }).toFile(`public/art/${name}.webp`);
  console.log(`${name} ${out.width}x${out.height} ${Math.round(out.size / 1024)}KB`);
}
