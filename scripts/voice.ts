/**
 * Records every spoken line of the game as an MP3 file in public/voice, with an English neural voice.
 * Run: npm run voice. Files that already exist are kept, so the run can be repeated.
 */
import { createWriteStream, existsSync, mkdirSync, readFileSync, readdirSync, statSync, unlinkSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { MsEdgeTTS, OUTPUT_FORMAT } from 'msedge-tts';
import { lineKey } from '../src/core/lineKey';
import { SAY } from '../src/core/math';
import { FOOD_NAMES, ISLAND_LIST, SHOP } from '../src/data/islands';

const VOICE = 'en-US-JennyNeural';
const WORKERS = 6;
const OUT = join(process.cwd(), 'public', 'voice');
const SRC = join(process.cwd(), 'src');

const lines = new Set<string>();
const family = new Map<string, string>();

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const p = join(dir, name);
    return statSync(p).isDirectory() ? walk(p) : p.endsWith('.ts') ? [p] : [];
  });
}

/** Whole sentences written in the code are the fixed lines of the game. */
const SENTENCE = /^[A-Z][^${}<>=;\\]* [^${}<>=;\\]*[.!?]$/;
const LITERAL = /'([^'\n]+)'|"([^"\n]+)"/g;
for (const file of walk(SRC)) {
  for (const m of readFileSync(file, 'utf8').matchAll(LITERAL)) {
    const text = m[1] ?? m[2] ?? '';
    if (!SENTENCE.test(text)) continue;
    lines.add(text);
    family.set(lineKey(text), text);
  }
}

for (let a = 1; a <= 19; a++) for (let b = 1; a + b <= 20; b++) lines.add(SAY.add(a, b));
for (let a = 2; a <= 20; a++) for (let b = 1; b < a; b++) lines.add(SAY.sub(a, b));
for (let total = 3; total <= 10; total++) for (let have = 1; have < total; have++) lines.add(SAY.missing(total, have));
for (const a of [5, 10, 20]) for (let b = 1; b < a; b++) lines.add(SAY.change(a, b));
for (let n = 1; n <= 20; n++) lines.add(SAY.next(n));
for (let n = 1; n <= 6; n++) {
  lines.add(`Build the rocket by the numbers. Drag or tap part number ${n}.`);
  lines.add(`First, part number ${n}.`);
  lines.add(`You got part number ${n}.`);
}
for (const isl of ISLAND_LIST) {
  lines.add(`Your light: ${isl.light}. You earned a giant diamond.`);
  lines.add(`${isl.friendName} grew bigger!`);
  lines.add(isl.friendName);
}
for (const food of FOOD_NAMES) lines.add(`No ${food} right now. Collect more in the levels.`);
for (const item of SHOP) lines.add(`You need ${item.price} coins. Collect more in the levels.`);
for (let mask = 0; mask < 1 << ISLAND_LIST.length; mask++) {
  const lights = ISLAND_LIST.filter((_, i) => mask & (1 << i)).map((isl) => isl.light);
  lines.add(`Everyone is a little light. Omer's lights: ${lights.join(', ')}.`);
}

/** Spellings that make the voice say the names the way the family does. */
const spoken = (text: string): string => text.replace(/Namnam/g, 'Nahm-nahm').replace(/Bargi/g, 'Bar-ghee').replace(/Loli/g, 'Lolly');

async function connect(): Promise<MsEdgeTTS> {
  const tts = new MsEdgeTTS();
  await tts.setMetadata(VOICE, OUTPUT_FORMAT.AUDIO_24KHZ_48KBITRATE_MONO_MP3);
  return tts;
}

async function record(tts: MsEdgeTTS, text: string, file: string): Promise<void> {
  const { audioStream } = await tts.toStream(text, { rate: 0.88, pitch: '+4%' });
  await new Promise<void>((resolve, reject) => {
    const out = createWriteStream(file);
    audioStream.on('error', reject);
    out.on('error', reject);
    out.on('finish', resolve);
    audioStream.pipe(out);
  });
  if (statSync(file).size < 800) {
    unlinkSync(file);
    throw new Error('empty audio');
  }
}

async function main(): Promise<void> {
  mkdirSync(OUT, { recursive: true });
  const fileOf = (shown: string): string => join(OUT, `${lineKey(shown)}.mp3`);
  const todo = [...lines].filter((shown) => !existsSync(fileOf(shown)));
  let made = 0;
  const failed: string[] = [];
  const worker = async (): Promise<void> => {
    let tts = await connect();
    for (let shown = todo.pop(); shown; shown = todo.pop()) {
      let ok = false;
      for (let attempt = 0; attempt < 3 && !ok; attempt++) {
        try {
          await record(tts, spoken(shown), fileOf(shown));
          ok = true;
        } catch {
          tts.close();
          tts = await connect();
        }
      }
      if (!ok) failed.push(shown);
      else if (++made % 50 === 0) console.log(`recorded ${made}`);
    }
    tts.close();
  };
  await Promise.all(Array.from({ length: WORKERS }, worker));
  const keys = [...lines].map(lineKey).filter((k) => existsSync(join(OUT, `${k}.mp3`)));
  writeFileSync(join(OUT, 'index.json'), JSON.stringify({ keys, family: [...family] }));
  console.log(`lines ${lines.size}, new ${made}, files ${keys.length}, failed ${failed.length}`);
  failed.forEach((f) => console.log(`failed: ${f}`));
}

void main();
