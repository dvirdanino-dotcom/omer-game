// Builds the home-screen icons from the painted hero: public/icon-192.png, icon-512.png and apple-touch-icon.png.
// Usage: node scripts/icon.mjs
import sharp from 'sharp';

const SIZE = 512;
const back = Buffer.from(
  `<svg xmlns="http://www.w3.org/2000/svg" width="${SIZE}" height="${SIZE}"><defs><radialGradient id="g" cx="0.5" cy="0.42" r="0.75"><stop offset="0" stop-color="#FFE98A"/><stop offset="0.45" stop-color="#7C5FD9"/><stop offset="1" stop-color="#2B2150"/></radialGradient></defs><rect width="${SIZE}" height="${SIZE}" fill="url(#g)"/></svg>`,
);
// The hero stays inside the middle of the square, so a round or rounded mask never cuts him.
const hero = await sharp('public/art/omer_cheer.webp').resize({ height: 350 }).png().toBuffer();
const icon = await sharp(back).composite([{ input: hero, gravity: 'centre' }]).png().toBuffer();
for (const [name, size] of [['icon-512', 512], ['icon-192', 192], ['apple-touch-icon', 180]]) {
  await sharp(icon).resize(size, size).png().toFile(`public/${name}.png`);
  console.log(`${name} ${size}x${size}`);
}
