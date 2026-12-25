import { halo, lg, range, rg, svg } from './kit';

const STAR4 = 'M50 4L61 39L96 50L61 61L50 96L39 61L4 50L39 39Z';

export const coin = (): string =>
  svg(
    100,
    100,
    `<circle cx="50" cy="50" r="44" fill="url(#g)" stroke="#B8791A" stroke-width="5"/><circle cx="50" cy="50" r="32" fill="none" stroke="#FFF1A8" stroke-width="4" opacity="0.8"/>` +
      `<path d="M50 26l7 16l17 2l-13 12l4 17l-15-9l-15 9l4-17l-13-12l17-2z" fill="#FFF6C4" stroke="#D9981F" stroke-width="2"/><path d="M24 34q10-16 28-18" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity="0.7"/>`,
    rg('g', '#FFE46B', '#E8A51C'),
  );

export const spark = (): string =>
  svg(100, 100, `<circle cx="50" cy="50" r="50" fill="url(#h)"/><path d="${STAR4}" fill="#FFF6B0"/><path d="M50 22L57 43L78 50L57 57L50 78L43 57L22 50L43 43Z" fill="#fff"/>`, halo('h', '#FFE98A', 0.9));

export const glow = (): string => svg(100, 100, `<circle cx="50" cy="50" r="50" fill="url(#h)"/>`, halo('h', '#FFFFFF', 0.9));

/** Darkens (f below 1) or lightens (f above 1) a hex colour. */
export function shade(hex: string, f: number): string {
  const n = parseInt(hex.slice(1), 16);
  const ch = (v: number): number => Math.max(0, Math.min(255, Math.round(f >= 1 ? v + (255 - v) * (f - 1) : v * f)));
  return `rgb(${ch(n >> 16)},${ch((n >> 8) & 255)},${ch(n & 255)})`;
}

export const gem = (c: string): string =>
  svg(
    100,
    100,
    `<path d="M50 6L88 30V70L50 94L12 70V30Z" fill="${c}" stroke="${shade(c, 0.55)}" stroke-width="4" stroke-linejoin="round"/>` +
      `<path d="M50 6L88 30L50 44L12 30Z" fill="${shade(c, 1.5)}"/><path d="M50 44L88 30V70L50 94Z" fill="${shade(c, 0.75)}"/><path d="M50 44V94L12 70V30Z" fill="${shade(c, 1.15)}"/>` +
      `<path d="M26 28l20-12" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity="0.85"/><circle cx="70" cy="24" r="4" fill="#fff"/>`,
  );

const diamondShape = (c: string): string =>
  `<path d="M26 20H74L94 44L50 94L6 44Z" fill="${c}" stroke="${shade(c, 0.5)}" stroke-width="4" stroke-linejoin="round"/>` +
  `<path d="M26 20L38 44H6ZM74 20L62 44H94Z" fill="${shade(c, 1.6)}"/><path d="M26 20H74L62 44H38Z" fill="${shade(c, 1.85)}"/><path d="M38 44H62L50 94Z" fill="${shade(c, 1.3)}"/><path d="M62 44H94L50 94Z" fill="${shade(c, 0.8)}"/>` +
  `<path d="M30 26l8 12" stroke="#fff" stroke-width="4" stroke-linecap="round"/>`;

export const diamond = (): string => svg(100, 100, `<circle cx="50" cy="52" r="50" fill="url(#h)"/>${diamondShape('#6FE3FF')}`, halo('h', '#BFF4FF', 0.8));

export const giant = (c: string): string =>
  svg(
    100,
    100,
    `<circle cx="50" cy="52" r="50" fill="url(#h)"/>${diamondShape(c)}<path d="M82 8l3 8l8 3l-8 3l-3 8l-3-8l-8-3l8-3zM14 62l2 6l6 2l-6 2l-2 6l-2-6l-6-2l6-2z" fill="#fff"/>`,
    halo('h', c, 0.75),
  );

export const choc = (): string =>
  svg(
    100,
    100,
    `<g transform="rotate(-14 50 50)"><rect x="18" y="10" width="64" height="80" rx="8" fill="url(#c)" stroke="#4A2410" stroke-width="4"/>` +
      range(6).map((i) => `<rect x="${24 + (i % 2) * 28}" y="${16 + Math.floor(i / 2) * 20}" width="24" height="16" rx="4" fill="#9A5A2E" stroke="#5A2E14" stroke-width="2"/>`).join('') +
      `<path d="M14 62h72v24q0 8-8 8h-56q-8 0-8-8z" fill="#FF5E7A"/><path d="M14 62l10 8l10-8l10 8l10-8l10 8l10-8l12 8" fill="none" stroke="#fff" stroke-width="4"/></g>`,
    lg('c', '#8A4B22', '#5A2E14'),
  );

export const kabanos = (): string =>
  svg(
    100,
    100,
    `<path d="M14 76Q40 20 88 22" fill="none" stroke="#5A1E12" stroke-width="22" stroke-linecap="round"/><path d="M14 76Q40 20 88 22" fill="none" stroke="url(#k)" stroke-width="16" stroke-linecap="round"/>` +
      `<path d="M22 62Q42 28 76 24" fill="none" stroke="#F2A07A" stroke-width="4" stroke-linecap="round" opacity="0.8"/><circle cx="34" cy="56" r="2.5" fill="#FFD9C2"/><circle cx="50" cy="40" r="2.5" fill="#FFD9C2"/><circle cx="68" cy="30" r="2.5" fill="#FFD9C2"/>`,
    lg('k', '#C2472B', '#8A2A16'),
  );

export const candy = (): string =>
  svg(
    100,
    100,
    `<path d="M26 50L4 30v40zM74 50l22-20v40z" fill="#FF9AD5" stroke="#D9488F" stroke-width="3" stroke-linejoin="round"/><circle cx="50" cy="50" r="28" fill="url(#c)" stroke="#D9488F" stroke-width="4"/>` +
      `<path d="M50 50m-18 0a18 18 0 1 1 18 18a11 11 0 1 1 -11-11" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/><circle cx="38" cy="36" r="5" fill="#fff" opacity="0.8"/>`,
    rg('c', '#FFB8E2', '#FF5FAE'),
  );

export const ribs = (): string =>
  svg(
    100,
    100,
    range(4).map((i) => `<rect x="${17 + i * 19}" y="8" width="9" height="84" rx="4.5" fill="#FFF6E6" stroke="#D9C7A8" stroke-width="2"/>`).join('') +
      `<path d="M8 26q42-12 84 0v46q-42 12-84 0z" fill="url(#r)" stroke="#5A1E12" stroke-width="4" stroke-linejoin="round"/>` +
      range(3).map((i) => `<path d="M${31 + i * 19} 22v54" stroke="#6B2412" stroke-width="3" opacity="0.6"/>`).join('') +
      `<path d="M16 34q34-8 68 0" fill="none" stroke="#FFB37A" stroke-width="5" stroke-linecap="round" opacity="0.8"/>`,
    lg('r', '#C9552B', '#8A2E14'),
  );

export const cactus = (): string =>
  svg(
    100,
    140,
    `<ellipse cx="50" cy="132" rx="38" ry="7" fill="#000" opacity="0.15"/><path d="M22 86V60q0-10 10-10t10 10v16M78 76V46q0-10-10-10T58 46v20" fill="none" stroke="url(#c)" stroke-width="18" stroke-linecap="round"/>` +
      `<rect x="34" y="18" width="32" height="116" rx="16" fill="url(#c)"/><path d="M44 30v92M56 30v92" stroke="#2F8A4A" stroke-width="3" opacity="0.5"/>` +
      `<circle cx="50" cy="16" r="10" fill="#FF7FB5"/><circle cx="50" cy="16" r="4" fill="#FFE98A"/>`,
    lg('c', '#6FD67A', '#2F9A52'),
  );

export const barrel = (): string =>
  svg(
    100,
    100,
    `<circle cx="50" cy="50" r="46" fill="url(#b)" stroke="#5A2E14" stroke-width="5"/><circle cx="50" cy="50" r="30" fill="none" stroke="#5A2E14" stroke-width="4" opacity="0.6"/>` +
      `<path d="M50 4v92M4 50h92" stroke="#5A2E14" stroke-width="4" opacity="0.45"/><circle cx="50" cy="50" r="8" fill="#FFD77A" stroke="#8A5A1A" stroke-width="3"/>`,
    rg('b', '#D99A5A', '#8A4B22'),
  );

export const rock = (cracked: boolean): string =>
  svg(
    200,
    180,
    `<ellipse cx="100" cy="170" rx="86" ry="9" fill="#000" opacity="0.18"/><path d="M22 150L10 96L44 34L104 10L164 34L192 100L174 156L100 170Z" fill="url(#r)" stroke="#5A4A66" stroke-width="5" stroke-linejoin="round"/>` +
      `<path d="M44 34L104 10L164 34L112 62Z" fill="#fff" opacity="0.25"/><path d="M112 62L164 34L192 100L174 156Z" fill="#000" opacity="0.12"/>` +
      (cracked ? `<path d="M96 20l-12 34l22 22l-18 34l14 46M84 54l-34 14M106 76l40 10M88 110l-36 20" fill="none" stroke="#3A2E44" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>` : `<path d="M60 120l18 8M132 50l14 18" stroke="#5A4A66" stroke-width="4" stroke-linecap="round" opacity="0.6"/>`),
    lg('r', '#B9A9C9', '#7E6E92'),
  );

export const stone = (): string =>
  svg(100, 70, `<rect x="6" y="8" width="88" height="56" rx="18" fill="url(#s)" stroke="#6B5B80" stroke-width="4"/><path d="M20 22q26-10 52 0" stroke="#fff" stroke-width="5" opacity="0.5" fill="none" stroke-linecap="round"/>`, lg('s', '#C9BCD9', '#8E7EA6'));

/** A springy rubber-tree knob Omer hangs from. */
export const anchor = (): string =>
  svg(
    140,
    140,
    `<path d="M70 0v44" stroke="#6B4A2A" stroke-width="12" stroke-linecap="round"/><circle cx="70" cy="76" r="44" fill="url(#h)"/>` +
      `<path d="M30 60q-22-26 6-44q10 26 30 30zM110 60q22-26-6-44q-10 26-30 30z" fill="#3FB56B"/><circle cx="70" cy="76" r="30" fill="url(#a)" stroke="#B5462E" stroke-width="4"/>` +
      `<circle cx="70" cy="76" r="12" fill="#5A1E12" opacity="0.5"/><path d="M52 62q8-10 20-10" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity="0.8"/>`,
    rg('a', '#FF9E6B', '#E0522E') + halo('h', '#FFF6B0', 0.7),
  );

export const platform = (): string =>
  svg(
    300,
    120,
    `<path d="M10 30q140-34 280 0l-16 70q-124 26-248 0z" fill="url(#w)" stroke="#5A3A1E" stroke-width="5" stroke-linejoin="round"/><path d="M10 30q140-34 280 0q-140 30-280 0z" fill="url(#t)"/>` +
      `<path d="M60 60v40M150 66v44M240 60v40" stroke="#5A3A1E" stroke-width="4" opacity="0.5"/>`,
    lg('w', '#B5793D', '#7A4A22') + lg('t', '#9BE07A', '#4FAE5E'),
  );

const ROCKET_DEFS = lg('card', '#E3B985', '#B98850') + lg('red', '#FF7A6B', '#D9402E') + rg('win', '#DDF6FF', '#7FC8F0');

const ROCKET_PARTS: string[] = [
  `<path d="M56 250h88l12 34h-112z" fill="#8A8FA0" stroke="#4A4F60" stroke-width="5" stroke-linejoin="round"/><path d="M66 262h68" stroke="#C5CAD9" stroke-width="5" stroke-linecap="round"/>`,
  `<path d="M52 180L10 262l46-14zM148 180l42 82l-46-14z" fill="url(#red)" stroke="#8A2416" stroke-width="5" stroke-linejoin="round"/>`,
  `<rect x="50" y="100" width="100" height="152" rx="10" fill="url(#card)" stroke="#7A5226" stroke-width="5"/><path d="M50 200h100M64 100v152M136 100v152" stroke="#8A6030" stroke-width="3" opacity="0.5"/><rect x="88" y="212" width="48" height="16" rx="3" fill="#F2E2C2" opacity="0.9" transform="rotate(-8 112 220)"/>`,
  `<circle cx="100" cy="150" r="30" fill="url(#win)" stroke="#D9A93B" stroke-width="9"/><path d="M84 138q8-10 20-10" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/>`,
  `<path d="M100 10Q150 50 150 102H50Q50 50 100 10Z" fill="url(#red)" stroke="#8A2416" stroke-width="5" stroke-linejoin="round"/><path d="M76 60q8-22 24-34" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity="0.6"/>`,
];

/** One piece of the cardboard rocket. All pieces share one canvas so they stack without offsets. */
export const rocketPart = (i: number): string => svg(200, 300, ROCKET_PARTS[i] ?? '', ROCKET_DEFS);

export const rocket = (): string => svg(200, 300, ROCKET_PARTS.join(''), ROCKET_DEFS);

export const rocketShadow = (): string => svg(200, 300, `<g opacity="0.3" fill="#1b1230" stroke="#1b1230">${ROCKET_PARTS.join('').replace(/fill="[^"]*"/g, '').replace(/stroke="[^"]*"/g, '')}</g>`);

export const flame = (): string =>
  svg(100, 140, `<path d="M50 136Q4 80 22 34Q32 58 42 50Q40 22 54 4Q62 34 78 44Q96 84 50 136Z" fill="url(#f)"/><path d="M50 122Q26 86 40 58Q48 76 54 60Q70 90 50 122Z" fill="#FFF6B0"/>`, lg('f', '#FFD23F', '#FF5E2E'));

export const ring = (): string =>
  svg(100, 160, `<ellipse cx="50" cy="80" rx="34" ry="68" fill="none" stroke="#B8791A" stroke-width="16"/><ellipse cx="50" cy="80" rx="34" ry="68" fill="none" stroke="url(#g)" stroke-width="10"/><path d="M24 40q6-18 20-24" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/>`, lg('g', '#FFE98A', '#F0A51C'));

export const gear = (): string =>
  svg(
    120,
    120,
    `<g transform="translate(60 60)">${range(8).map((i) => `<rect x="-11" y="-58" width="22" height="26" rx="5" fill="#8A93A6" stroke="#4A5266" stroke-width="3" transform="rotate(${i * 45})"/>`).join('')}` +
      `<circle r="42" fill="url(#g)" stroke="#4A5266" stroke-width="4"/><circle r="16" fill="#4A5266"/><circle r="7" fill="#C5CCD9"/></g>`,
    rg('g', '#C5CCD9', '#7A8396'),
  );

export const chest = (open: boolean): string =>
  svg(
    200,
    180,
    `<ellipse cx="100" cy="168" rx="86" ry="9" fill="#000" opacity="0.18"/>` +
      (open
        ? `<circle cx="100" cy="76" r="76" fill="url(#h)"/><path d="M24 70q76-70 152 0l-10 20h-132z" fill="url(#w)" stroke="#5A2E14" stroke-width="5" stroke-linejoin="round" transform="rotate(-8 100 60) translate(0 -34)"/>` +
          `<path d="M40 92l14-26l12 22l16-30l14 30l16-26l12 26l14-16l12 22H40z" fill="#FFE46B" stroke="#D9981F" stroke-width="3" stroke-linejoin="round"/>`
        : `<path d="M22 86q78-74 156 0z" fill="url(#w)" stroke="#5A2E14" stroke-width="5" stroke-linejoin="round"/><path d="M60 48v38M140 48v38" stroke="#FFD77A" stroke-width="10"/>`) +
      `<rect x="22" y="86" width="156" height="78" rx="8" fill="url(#w)" stroke="#5A2E14" stroke-width="5"/><path d="M60 86v78M140 86v78" stroke="#FFD77A" stroke-width="10"/>` +
      `<rect x="86" y="${open ? 96 : 76}" width="28" height="34" rx="6" fill="#FFD77A" stroke="#8A5A1A" stroke-width="4"/><circle cx="100" cy="${open ? 110 : 90}" r="5" fill="#5A2E14"/>`,
    lg('w', '#C97B3D', '#8A4B22') + halo('h', '#FFF6B0', 0.9),
  );

export const bubble = (): string =>
  svg(200, 200, `<circle cx="100" cy="100" r="94" fill="url(#b)" stroke="#fff" stroke-width="4" opacity="0.9"/><path d="M44 70q14-34 50-40" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round" opacity="0.9"/><circle cx="150" cy="140" r="8" fill="#fff" opacity="0.7"/>`,
    `<radialGradient id="b" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#BFF4FF" stop-opacity="0.08"/><stop offset="0.8" stop-color="#9FE8FF" stop-opacity="0.3"/><stop offset="1" stop-color="#7FD8FF" stop-opacity="0.7"/></radialGradient>`);

export const jar = (full: boolean): string =>
  svg(
    120,
    160,
    (full ? `<circle cx="60" cy="96" r="60" fill="url(#h)"/>` : '') +
      `<rect x="34" y="8" width="52" height="20" rx="6" fill="#B98850" stroke="#7A5226" stroke-width="4"/><path d="M26 44q0-16 16-16h36q16 0 16 16v90q0 16-16 16H42q-16 0-16-16z" fill="#DDF6FF" fill-opacity="0.45" stroke="#9FD0E8" stroke-width="5"/>` +
      `<path d="M38 50v70" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity="0.8"/>` +
      (full ? `<path d="M60 66L67 89L90 96L67 103L60 126L53 103L30 96L53 89Z" fill="#FFF6B0" stroke="#FFD23F" stroke-width="2"/>` : `<path d="M30 150q30-22 60 0v8H30z" fill="#9AB8FF" opacity="0.8"/>`),
    halo('h', '#FFE98A', 0.9),
  );

export const hat = (kind: 'cap' | 'star' | 'crown'): string => {
  const body = {
    cap: `<path d="M20 62Q20 14 62 14Q102 14 104 62Z" fill="#FF5E5E" stroke="#B52E2E" stroke-width="4"/><path d="M98 54q24-2 34 12q-22 6-40-2z" fill="#D94040" stroke="#B52E2E" stroke-width="4" stroke-linejoin="round"/><circle cx="62" cy="14" r="6" fill="#fff"/>`,
    star: `<path d="M22 70L62 2L104 70Z" fill="#7C5FD9" stroke="#4A3A9A" stroke-width="4" stroke-linejoin="round"/><ellipse cx="62" cy="70" rx="58" ry="10" fill="#5A45B5"/><path d="M62 26l5 11l12 1l-9 8l3 12l-11-7l-11 7l3-12l-9-8l12-1z" fill="#FFE46B"/>`,
    crown: `<path d="M18 72V24l22 22L62 12l22 34l22-22v48Z" fill="#FFD23F" stroke="#B8791A" stroke-width="4" stroke-linejoin="round"/><circle cx="62" cy="54" r="8" fill="#F0564F"/><circle cx="34" cy="58" r="5" fill="#4D9BFF"/><circle cx="90" cy="58" r="5" fill="#3DDC84"/>`,
  }[kind];
  return svg(140, 84, body);
};

export const cape = (kind: 'red' | 'green' | 'night'): string => {
  const [c1, c2] = { red: ['#FF6B6B', '#C22E3E'], green: ['#6BE08A', '#2A9A5A'], night: ['#5A6BE0', '#2A2E8A'] }[kind];
  const stars = kind === 'night' ? `<path d="M50 60l3 7l8 1l-6 5l2 8l-7-4l-7 4l2-8l-6-5l8-1zM96 96l2 5l6 1l-4 4l1 6l-5-3l-5 3l1-6l-4-4l6-1z" fill="#FFE98A"/>` : '';
  return svg(160, 160, `<path d="M96 8Q150 20 150 16Q120 70 10 150Q30 80 96 8Z" fill="url(#c)" stroke="${c2}" stroke-width="4" stroke-linejoin="round"/><path d="M110 24Q80 60 40 120" fill="none" stroke="#fff" stroke-width="5" opacity="0.3" stroke-linecap="round"/>${stars}`, lg('c', c1 ?? '#fff', c2 ?? '#000'));
};

export const hand = (): string =>
  svg(100, 120, `<path d="M38 112q-22-20-26-44q-2-12 8-12t14 14V18q0-10 10-10t10 10v32q2-8 10-8t10 10q2-6 9-5t9 11v30q0 24-18 32z" fill="#fff" stroke="#3A2E5A" stroke-width="5" stroke-linejoin="round"/>`);

export const heart = (): string => svg(100, 100, `<path d="M50 88Q6 56 10 30Q14 10 32 12Q44 14 50 26Q56 14 68 12Q86 10 90 30Q94 56 50 88Z" fill="url(#h)" stroke="#C22E5A" stroke-width="4"/><path d="M24 30q4-10 12-10" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/>`, rg('h', '#FF8FB0', '#F0456F'));

export const lock = (): string =>
  svg(
    200,
    150,
    [[60, 90, 44], [104, 70, 54], [146, 94, 42], [100, 104, 46]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="url(#c)"/>`).join('') +
      `<path d="M84 84V70q0-18 16-18t16 18v14" fill="none" stroke="#6B5B9A" stroke-width="8"/><rect x="74" y="82" width="52" height="42" rx="9" fill="#FFD23F" stroke="#B8791A" stroke-width="4"/><circle cx="100" cy="100" r="6" fill="#5A3A1E"/>`,
    rg('c', '#FFFFFF', '#CFC6F0', 0.4, 0.3, 0.9),
  );

export const zzz = (): string => svg(100, 100, `<path d="M14 20h30L14 52h32M52 46h22L52 72h24" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>`);

export const bulb = (on: boolean): string =>
  svg(
    120,
    150,
    (on ? `<circle cx="60" cy="60" r="60" fill="url(#h)"/>` : '') +
      `<path d="M60 14Q98 14 98 54Q98 76 78 92V106H42V92Q22 76 22 54Q22 14 60 14Z" fill="${on ? 'url(#b)' : '#B9B4C9'}" stroke="${on ? '#D9981F' : '#7A7590'}" stroke-width="5"/>` +
      `<rect x="42" y="106" width="36" height="24" rx="6" fill="#8A8FA0" stroke="#4A4F60" stroke-width="4"/><path d="M44 116h32" stroke="#4A4F60" stroke-width="3"/><path d="M40 40q6-14 20-16" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity="0.8"/>`,
    rg('b', '#FFFBD6', '#FFD23F') + halo('h', '#FFE98A', 0.9),
  );

/** Darkness with a soft lit hole in the middle, for sandstorms and the palace. */
export const darkhole = (): string =>
  svg(640, 360, `<rect width="640" height="360" fill="url(#d)"/>`, `<radialGradient id="d" cx="0.5" cy="0.5" r="0.5" gradientTransform="translate(0.5 0.5) scale(0.5625 1) translate(-0.5 -0.5)"><stop offset="0.3" stop-color="#1b1238" stop-opacity="0"/><stop offset="0.62" stop-color="#1b1238" stop-opacity="0.82"/><stop offset="1" stop-color="#1b1238" stop-opacity="0.96"/></radialGradient>`);

export const streaks = (): string =>
  svg(512, 256, range(9).map((i) => `<rect x="${(i * 137) % 400}" y="${14 + i * 27}" width="${70 + ((i * 53) % 90)}" height="5" rx="2.5" fill="#fff" opacity="${0.35 + (i % 3) * 0.2}"/>`).join(''));

export const fog = (): string =>
  svg(512, 200, `<rect width="512" height="200" fill="url(#f)"/>` + range(6).map((i) => `<ellipse cx="${i * 102}" cy="${50 + (i % 2) * 22}" rx="90" ry="40" fill="#fff" opacity="0.5"/>`).join('') + `<ellipse cx="512" cy="50" rx="90" ry="40" fill="#fff" opacity="0.5"/>`,
    `<linearGradient id="f" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="0.45" stop-color="#F4F0FF" stop-opacity="0.85"/><stop offset="1" stop-color="#E6DEFF"/></linearGradient>`);

export const pit = (): string =>
  svg(200, 150, `<path d="M0 0h200l-14 150H14z" fill="url(#p)"/><path d="M0 0h200" stroke="#3A2E5A" stroke-width="6"/>`, lg('p', '#3A2E5A', '#120C24'));

type Icon = 'play' | 'home' | 'tree' | 'book' | 'bag' | 'sound' | 'mute' | 'replay' | 'back' | 'speaker' | 'museum' | 'moon';

const ICONS: Record<Icon, string> = {
  play: `<path d="M34 20L82 50L34 80Z" fill="#fff" stroke="#fff" stroke-width="8" stroke-linejoin="round"/>`,
  home: `<path d="M14 50L50 16L86 50M24 44V84H76V44" fill="none" stroke="#fff" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/><rect x="42" y="60" width="16" height="24" fill="#fff"/>`,
  tree: `<rect x="43" y="54" width="14" height="34" rx="4" fill="#fff"/><circle cx="50" cy="40" r="28" fill="#fff"/><path d="M34 44l16-16l16 16v14H34z" fill="#3F9A5E"/>`,
  book: `<path d="M14 22q18-8 36 4q18-12 36-4v56q-18-8-36 4q-18-12-36-4z" fill="none" stroke="#fff" stroke-width="9" stroke-linejoin="round"/><path d="M50 26v56" stroke="#fff" stroke-width="7"/>`,
  bag: `<path d="M20 36h60l-6 50H26z" fill="#fff"/><path d="M36 40V28q0-14 14-14t14 14v12" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round"/>`,
  sound: `<path d="M14 40h16l22-18v56L30 60H14z" fill="#fff"/><path d="M64 36q10 14 0 28M74 26q18 24 0 48" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round"/>`,
  mute: `<path d="M14 40h16l22-18v56L30 60H14z" fill="#fff"/><path d="M64 38l22 24M86 38L64 62" stroke="#fff" stroke-width="8" stroke-linecap="round"/>`,
  replay: `<path d="M76 50a26 26 0 1 1-10-20" fill="none" stroke="#fff" stroke-width="10" stroke-linecap="round"/><path d="M60 12l12 20l-22 4z" fill="#fff" stroke="#fff" stroke-width="5" stroke-linejoin="round"/>`,
  back: `<path d="M22 50h56M52 24l26 26l-26 26" fill="none" stroke="#fff" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/>`,
  speaker: `<path d="M18 40h14l20-16v52L32 60H18z" fill="#fff"/><path d="M64 38q8 12 0 24" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round"/>`,
  museum: `<path d="M12 38L50 14l38 24z" fill="#fff"/><path d="M22 44v34M40 44v34M60 44v34M78 44v34" stroke="#fff" stroke-width="9"/><rect x="12" y="78" width="76" height="10" rx="3" fill="#fff"/>`,
  moon: `<path d="M66 14a38 38 0 1 0 20 54a30 30 0 0 1-20-54z" fill="#fff"/>`,
};

export const icon = (k: Icon): string => svg(100, 100, ICONS[k]);
export const ICON_KEYS = Object.keys(ICONS) as Icon[];
