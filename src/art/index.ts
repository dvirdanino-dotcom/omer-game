import * as Phaser from 'phaser';
import { ISLAND_LIST } from '../data/islands';
import * as C from './chars';
import * as I from './items';
import { polish, type Art } from './kit';
import * as Wd from './world';

function viewBox(s: string): [number, number] {
  const m = /viewBox="0 0 (\d+) (\d+)"/.exec(s);
  return m ? [Number(m[1]), Number(m[2])] : [100, 100];
}

/** Registers a drawing. `scale` sets how many texture pixels each drawing unit gets. */
function art(s: string, scale: number): Art {
  const [w, h] = viewBox(s);
  return { svg: s, w: Math.round(w * scale), h: Math.round(h * scale) };
}

/** A drawing with the cartoon finish. */
const fine = (s: string, scale: number, u = 2.4): Art => art(polish(s, u), scale);

export function buildArt(): Record<string, Art> {
  const a: Record<string, Art> = {};
  (['stand', 'run1', 'run2', 'jump', 'cheer'] as const).forEach((p) => (a[`omer_${p}`] = fine(C.omer(p), 1.5)));
  a.zip = fine(C.zip(), 1.5);
  a.loli = fine(C.loli(), 1.5);
  a.bombo = fine(C.bombo(), 1.5);
  a.bargi = fine(C.bargi(), 1.5);
  (['grumpy', 'blow', 'sad', 'sleep'] as const).forEach((m) => (a[`namnam_${m}`] = fine(C.namnam(m), 1.2, 4.5)));
  C.FACES.forEach((f, i) => (a[`face${i}`] = fine(C.face(f), 1.6)));

  a.coin = fine(I.coin(), 1.2);
  a.spark = art(I.spark(), 1.6);
  a.glow = art(I.glow(), 2.56);
  a.diamond = fine(I.diamond(), 1.6);
  ISLAND_LIST.forEach((isl, i) => {
    a[`gem${i}`] = fine(I.gem(isl.gem), 1.4);
    a[`giant${i}`] = fine(I.giant(isl.gem), 2.2);
    (['sky', 'far', 'near', 'ground'] as const).forEach((k) => {
      a[`${k}${i}`] = Wd.layer(isl, k, false);
      a[`${k}g${i}`] = Wd.layer(isl, k, true);
    });
    a[`isle${i}`] = fine(Wd.isle(isl, false), 1);
    a[`isleg${i}`] = fine(Wd.isle(isl, true), 1);
  });
  a.choc = fine(I.choc(), 1.4);
  a.kabanos = fine(I.kabanos(), 1.4);
  a.candy = fine(I.candy(), 1.4);
  a.ribs = fine(I.ribs(), 1.4);
  a.cactus = fine(I.cactus(), 1.5);
  a.barrel = fine(I.barrel(), 1.4);
  a.rock = fine(I.rock(false), 1.6);
  a.rock_cracked = fine(I.rock(true), 1.6);
  a.stone = fine(I.stone(), 1.2);
  a.anchor = fine(I.anchor(), 1.3);
  a.platform = fine(I.platform(), 1.2);
  a.rocket = fine(I.rocket(), 1.5);
  a.rocket_shadow = art(I.rocketShadow(), 1.5);
  [0, 1, 2, 3, 4].forEach((i) => (a[`part${i + 1}`] = fine(I.rocketPart(i), 1.5)));
  a.flame = art(I.flame(), 1);
  a.ring = art(I.ring(), 1.3);
  a.gear = fine(I.gear(), 1.3);
  a.chest = fine(I.chest(false), 1.6);
  a.chest_open = fine(I.chest(true), 1.6);
  a.bubble = art(I.bubble(), 1.3);
  a.jar_empty = fine(I.jar(false), 1.4);
  a.jar_full = fine(I.jar(true), 1.4);
  (['cap', 'star', 'crown'] as const).forEach((k) => (a[`hat_${k}`] = fine(I.hat(k), 1.4)));
  (['red', 'green', 'night'] as const).forEach((k) => (a[`cape_${k}`] = fine(I.cape(k), 1.3)));
  a.hand = fine(I.hand(), 1.4);
  a.heart = fine(I.heart(), 1.2);
  a.lock = fine(I.lock(), 1.2);
  a.zzz = art(I.zzz(), 1.2);
  a.bulb = fine(I.bulb(false), 1.3);
  a.bulb_on = fine(I.bulb(true), 1.3);
  a.darkhole = art(I.darkhole(), 1);
  a.streaks = art(I.streaks(), 1);
  a.fog = art(I.fog(), 1);
  a.pit = art(I.pit(), 1);
  I.ICON_KEYS.forEach((k) => (a[`ic_${k}`] = art(I.icon(k), 1)));
  a.sun = art(Wd.sun(), 2);
  a.cloud = art(Wd.cloud(), 1.2);
  a.room = art(Wd.room(), 1);
  a.treehouse = art(Wd.treehouse(), 1);
  a.haze = art(Wd.haze(), 1);
  a.vignette = art(Wd.vignette(), 1);
  return a;
}

function raster(key: string, a: Art, textures: Phaser.Textures.TextureManager): Promise<void> {
  return new Promise((resolve) => {
    const img = new Image();
    const sized = a.svg.replace('<svg ', `<svg width="${a.w}" height="${a.h}" preserveAspectRatio="none" `);
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = a.w;
      canvas.height = a.h;
      canvas.getContext('2d')?.drawImage(img, 0, 0, a.w, a.h);
      if (textures.exists(key)) textures.remove(key);
      textures.addCanvas(key, canvas);
      resolve();
    };
    img.onerror = () => {
      console.error(`Drawing failed to load: ${key}`);
      resolve();
    };
    img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(sized)}`;
  });
}

function painted(key: string, textures: Phaser.Textures.TextureManager): Promise<void> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      if (textures.exists(key)) textures.remove(key);
      textures.addImage(key, img);
      resolve();
    };
    img.onerror = () => {
      console.error(`Picture failed to load: ${key}`);
      resolve();
    };
    img.src = `art/${key}.webp`;
  });
}

/** The painted pictures in public/art. Each one replaces the code drawing with the same key. */
async function paintedKeys(): Promise<string[]> {
  try {
    const res = await fetch('art/index.json');
    if (!res.ok) return [];
    const list = (await res.json()) as { keys?: string[] };
    return list.keys ?? [];
  } catch {
    return [];
  }
}

/** Turns every drawing into a texture. Calls `onProgress` with a value from 0 to 1. */
export async function loadArt(textures: Phaser.Textures.TextureManager, onProgress: (p: number) => void): Promise<void> {
  const pictures = await paintedKeys();
  const skip = new Set(pictures);
  const entries = Object.entries(buildArt()).filter(([key]) => !skip.has(key));
  const total = entries.length + pictures.length;
  let done = 0;
  const batch = 8;
  for (let i = 0; i < entries.length; i += batch) {
    await Promise.all(
      entries.slice(i, i + batch).map(([key, a]) =>
        raster(key, a, textures).then(() => {
          done++;
          onProgress(done / total);
        }),
      ),
    );
  }
  for (let i = 0; i < pictures.length; i += batch) {
    await Promise.all(
      pictures.slice(i, i + batch).map((key) =>
        painted(key, textures).then(() => {
          done++;
          onProgress(done / total);
        }),
      ),
    );
  }
}
