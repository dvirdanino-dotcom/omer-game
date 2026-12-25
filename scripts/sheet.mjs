// Puts the given cut-out pictures side by side on a light background, to check them by eye.
import sharp from 'sharp';
const names = process.argv.slice(2);
const tiles = await Promise.all(names.map((n) => sharp(`public/art/${n}.webp`).resize({ height: 360, width: 300, fit: 'contain', background: '#0000' }).png().toBuffer()));
await sharp({ create: { width: 300 * names.length, height: 360, channels: 4, background: '#bfe3f5' } })
  .composite(tiles.map((input, i) => ({ input, left: i * 300, top: 0 })))
  .png()
  .toFile('art-src/_check.png');
