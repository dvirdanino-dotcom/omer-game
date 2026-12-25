// Cuts one picture out of its flat colour background and saves a trimmed, transparent WebP in public/art.
// Usage: node scripts/cut.mjs <name> <height> [flop]
import sharp from 'sharp';
import { mkdirSync } from 'node:fs';
import { keyOut, saveWebp } from './key.mjs';

const [name, height = '512', flop] = process.argv.slice(2);
const { data, w, h } = await keyOut(name);
mkdirSync('public/art', { recursive: true });
let img = sharp(await sharp(data, { raw: { width: w, height: h, channels: 4 } }).trim({ threshold: 10 }).png().toBuffer());
if (flop === 'flop') img = img.flop();
await saveWebp(img, name, Number(height));
