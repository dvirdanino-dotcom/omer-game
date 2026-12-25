import type { Island } from '../data/islands';
import { shade } from './items';
import { gray, halo, lg, range, rg, svg } from './kit';

const FW = 1024;

const FADES =
  '<linearGradient id="gs" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity="0.2"/><stop offset="1" stop-color="#000" stop-opacity="0"/></linearGradient>' +
  '<linearGradient id="gd" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="0.22"/></linearGradient>';

/** A wave that repeats every 512 pixels, so the layer tiles without a seam. */
const wave = (y: number, amp: number, fill: string, h: number): string =>
  `<path d="M0 ${y}Q128 ${y - amp} 256 ${y}T512 ${y}T768 ${y}T1024 ${y}V${h}H0Z" fill="${fill}"/>`;

const floaty = (x: number, y: number, s: number, c: string): string =>
  `<g transform="translate(${x} ${y}) scale(${s})" opacity="0.75"><path d="M-50 0h100l-28 44q-22 22-44 0z" fill="${shade(c, 0.75)}"/><ellipse rx="52" ry="12" fill="${shade(c, 1.25)}"/></g>`;

const palm = (x: number, y: number, s: number): string =>
  `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 0q-14-70 6-130" fill="none" stroke="#8A5A32" stroke-width="13" stroke-linecap="round"/>` +
  [-150, -110, -70, -30, 10].map((a) => `<path d="M6-130q40-26 76 4q-40-8-76-4z" fill="#3FB56B" transform="rotate(${a} 6 -130)"/>`).join('') +
  `<circle cx="2" cy="-124" r="7" fill="#7A4A22"/><circle cx="12" cy="-120" r="7" fill="#7A4A22"/></g>`;

const roundTree = (x: number, y: number, r: number, c: string): string =>
  `<rect x="${x - r * 0.12}" y="${y - r}" width="${r * 0.24}" height="${r * 1.2}" rx="6" fill="#6B4A2A"/><circle cx="${x}" cy="${y - r * 1.4}" r="${r}" fill="${c}"/>` +
  `<circle cx="${x - r * 0.3}" cy="${y - r * 1.7}" r="${r * 0.42}" fill="#fff" opacity="0.14"/><path d="M${x - r * 0.6} ${y - r * 1.1}q${r * 0.6} ${r * 0.4} ${r * 1.2} 0" fill="none" stroke="#000" stroke-width="4" opacity="0.08"/>`;

function farLayer(isl: Island): string {
  const c = isl.far;
  const light = shade(c, 1.25);
  const isles = floaty(180, 70, 0.9, c) + floaty(620, 110, 0.6, c) + floaty(880, 50, 0.75, c);
  switch (isl.deco) {
    case 'dunes':
      return isles + wave(210, 70, light, 360) + wave(260, 46, c, 360);
    case 'forest':
      return isles + range(8).map((i) => `<circle cx="${64 + i * 128}" cy="${220 - (i % 2) * 26}" r="92" fill="${light}"/>`).join('') + range(8).map((i) => `<circle cx="${i * 128}" cy="${270 + (i % 2) * 18}" r="88" fill="${c}"/>`).join('') + `<circle cx="1024" cy="270" r="88" fill="${c}"/><rect y="280" width="${FW}" height="80" fill="${c}"/>`;
    case 'mountain':
      return isles + `<path d="M0 240L120 90L210 190L330 40L470 210L560 130L700 250L820 70L930 200L1024 240V360H0Z" fill="${light}"/><path d="M330 40l-36 60l30-12l20 18l22-10zM820 70l-30 52l28-10l18 14l14-8z" fill="#fff" opacity="0.8"/>` +
        `<path d="M0 280L140 180L260 270L400 170L540 280L680 190L800 280L920 200L1024 280V360H0Z" fill="${c}"/><path d="M600 20l-22 44h20l-14 40l40-56h-22l14-28z" fill="#FFE98A" opacity="0.85"/>`;
    case 'bay':
      return isles + `<path d="M0 260h80v-60h70v-50h60v80h90V150h30v-70h14v70h40v110h110v-70h80v-50h70v90h90v-40l60-50v120h60V200h80v60h40V360H0Z" fill="${light}"/>` +
        `<circle cx="560" cy="250" r="70" fill="none" stroke="${c}" stroke-width="26" stroke-dasharray="26 18"/><path d="M0 290h${FW}v70H0z" fill="${c}"/>` + wave(300, 10, shade(c, 0.85), 360);
    case 'palace':
      return range(5).map((i) => { const x = 60 + i * 205; const h = 150 + (i % 3) * 50; return `<rect x="${x}" y="${330 - h}" width="76" height="${h}" rx="10" fill="${light}"/><path d="M${x - 8} ${332 - h}q46-80 92 0z" fill="${shade(c, 1.5)}"/><rect x="${x + 26}" y="${360 - h}" width="24" height="38" rx="12" fill="#FFE98A" opacity="0.9"/>`; }).join('') +
        range(9).map((i) => `<circle cx="${i * 128}" cy="330" r="76" fill="${c}"/>`).join('');
  }
}

function nearLayer(isl: Island): string {
  const c = isl.near;
  const light = shade(c, 1.2);
  switch (isl.deco) {
    case 'dunes':
      return wave(200, 40, c, 300) + palm(150, 210, 1.1) + palm(620, 224, 0.9) + palm(900, 200, 1.25) + `<path d="M380 226v-40q0-10 9-10t9 10v40zM398 200h12q8 0 8-10" fill="none" stroke="#4FB56B" stroke-width="12" stroke-linecap="round"/>`;
    case 'forest':
      return roundTree(130, 250, 92, light) + roundTree(420, 260, 110, c) + roundTree(720, 250, 84, light) + roundTree(940, 262, 100, c) +
        `<path d="M300 0q30 110-10 190M610 0q-24 90 14 160" fill="none" stroke="#2A7A5E" stroke-width="7" stroke-linecap="round"/>` + wave(250, 14, shade(c, 0.85), 300);
    case 'mountain':
      return `<path d="M0 220l70-110l50 60l60-130l80 180zM420 230l60-150l40 70l50-40l60 120zM780 230l50-90l60 30l40-110l94 170z" fill="${c}"/><path d="M180 40l-22 48l26-8l18 14zM930 60l-16 40l22-6l14 12z" fill="#fff" opacity="0.35"/>` +
        `<path d="M330 230l18-64l22 64zM700 236l14-50l18 50z" fill="#8FE3FF" opacity="0.85"/>` + wave(226, 10, shade(c, 0.85), 300);
    case 'bay':
      return `<rect x="60" y="150" width="90" height="80" rx="6" fill="${light}"/><path d="M60 150l90 80M150 150l-90 80" stroke="${shade(c, 0.8)}" stroke-width="6"/><rect x="160" y="186" width="60" height="44" rx="5" fill="${c}"/>` +
        `<g transform="translate(470 196)">${range(8).map((i) => `<rect x="-10" y="-70" width="20" height="24" rx="4" fill="${light}" transform="rotate(${i * 45})"/>`).join('')}<circle r="50" fill="${light}"/><circle r="18" fill="${shade(c, 0.8)}"/></g>` +
        `<path d="M760 230V60M760 70h90l-20 30h-70" fill="none" stroke="${c}" stroke-width="12" stroke-linejoin="round"/><rect x="860" y="170" width="110" height="60" rx="8" fill="${light}"/><circle cx="890" cy="200" r="12" fill="${shade(c, 0.8)}"/><circle cx="940" cy="200" r="12" fill="${shade(c, 0.8)}"/>` +
        wave(232, 8, shade(c, 0.85), 300);
    case 'palace':
      return range(4).map((i) => `<rect x="${110 + i * 256}" y="40" width="44" height="200" rx="14" fill="${light}"/><rect x="${98 + i * 256}" y="26" width="68" height="26" rx="10" fill="${shade(c, 1.4)}"/><path d="M${132 + i * 256} 80v120" stroke="#fff" stroke-width="5" opacity="0.3"/>`).join('') +
        range(9).map((i) => `<circle cx="${i * 128}" cy="262" r="58" fill="${shade(c, 1.35)}"/>`).join('') +
        `<path d="M300 90l4 10l10 2l-8 7l2 10l-8-6l-8 6l2-10l-8-7l10-2zM820 60l3 8l8 1l-6 6l2 8l-7-4l-7 4l2-8l-6-6l8-1z" fill="#FFE98A"/>`;
  }
}

function groundLayer(isl: Island): string {
  const [c1, c2] = isl.ground;
  const lip = shade(c1, 1.25);
  const deco =
    isl.deco === 'forest'
      ? range(16).map((i) => `<path d="M${i * 32 + 6} 16q6-22 12 0z" fill="${shade(c1, 0.85)}"/>`).join('')
      : isl.deco === 'palace'
        ? range(4).map((i) => `<path d="M${i * 128} 14h128" stroke="#fff" stroke-width="3" opacity="0.5"/><path d="M${i * 128 + 64} 14v136" stroke="${shade(c2, 0.9)}" stroke-width="3" opacity="0.5"/>`).join('')
        : range(10).map((i) => `<ellipse cx="${(i * 97) % 512}" cy="${50 + ((i * 41) % 80)}" rx="${10 + (i % 3) * 5}" ry="5" fill="${shade(c2, 0.88)}" opacity="0.6"/>`).join('');
  const tufts = range(13).map((i) => `<path d="M${i * 40 + 8} 15q3-13 7-1q2-10 7 1z" fill="${shade(lip, 1.08)}"/>`).join('');
  return `<rect y="10" width="512" height="140" fill="url(#g)"/><rect y="24" width="512" height="34" fill="url(#gs)"/><rect y="96" width="512" height="54" fill="url(#gd)"/>${tufts}<path d="M0 14Q64 0 128 12T256 12T384 12T512 14V26H0Z" fill="${lip}"/><path d="M0 26h512" stroke="${shade(c2, 0.9)}" stroke-width="3" opacity="0.4"/>${deco}`;
}

export function layer(isl: Island, kind: 'far' | 'near' | 'ground' | 'sky', grey: boolean): { svg: string; w: number; h: number } {
  if (kind === 'sky') {
    const body = `<rect width="16" height="720" fill="url(#s)"/>`;
    return { svg: svg(16, 720, grey ? gray(body) : body, lg('s', isl.sky[0], isl.sky[1])), w: 16, h: 720 };
  }
  if (kind === 'ground') {
    const body = groundLayer(isl);
    return { svg: svg(512, 150, grey ? gray(body) : body, lg('g', isl.ground[0], isl.ground[1]) + FADES), w: 512, h: 150 };
  }
  const h = kind === 'far' ? 360 : 300;
  const body = kind === 'far' ? farLayer(isl) : nearLayer(isl);
  return { svg: svg(FW, h, grey ? gray(body) : body), w: FW, h };
}

/** Small floating island for the map. */
export function isle(isl: Island, grey: boolean): string {
  const [c1, c2] = isl.ground;
  const top = {
    dunes: palm(110, 118, 0.62) + palm(206, 126, 0.48) + `<path d="M70 120q40-40 90-4z" fill="${shade(c1, 1.15)}"/>`,
    forest: roundTree(96, 126, 34, '#2F9E7E') + roundTree(156, 120, 44, '#3FB56B') + roundTree(214, 128, 30, '#2F9E7E'),
    mountain: `<path d="M70 126L150 26L230 126Z" fill="#8E7CC4"/><path d="M150 26l-22 28l22-8l18 12z" fill="#fff"/><path d="M196 30l-14 28h12l-8 24l26-36h-14l8-16z" fill="#FFE98A"/>`,
    bay: `<rect x="74" y="88" width="42" height="38" rx="5" fill="#74A9CC"/><circle cx="210" cy="104" r="24" fill="none" stroke="#4D86B0" stroke-width="10" stroke-dasharray="9 7"/><path d="M150 126V70q10-22 20 0v56z" fill="#E3B985"/><path d="M150 76q10-28 20 0z" fill="#FF7A6B"/>`,
    palace: `<rect x="92" y="60" width="34" height="68" rx="6" fill="#fff"/><rect x="134" y="30" width="38" height="98" rx="6" fill="#F4EEFF"/><rect x="180" y="66" width="34" height="62" rx="6" fill="#fff"/><path d="M88 62q21-36 42 0zM130 32q23-40 46 0zM176 68q21-36 42 0z" fill="#C77DFF"/><rect x="146" y="92" width="14" height="36" rx="7" fill="#FFE98A"/>`,
  }[isl.deco];
  const body =
    `<ellipse cx="150" cy="150" rx="150" ry="100" fill="url(#aura)"/><path d="M26 132h248q-18 70-74 92q-50 28-100 0q-56-22-74-92z" fill="url(#rock)"/><path d="M70 170l20 30M150 180v44M220 168l-16 34" stroke="#000" stroke-width="5" opacity="0.14" stroke-linecap="round"/>` +
    top +
    `<ellipse cx="150" cy="130" rx="130" ry="26" fill="url(#top)"/><ellipse cx="120" cy="124" rx="70" ry="9" fill="#fff" opacity="0.25"/>`;
  return svg(300, 260, grey ? gray(body) : body, lg('rock', shade(isl.near, 0.9), shade(isl.near, 0.5)) + lg('top', c1, c2) + halo('aura', '#FFFFFF', 0.35));
}

export const sun = (): string => svg(200, 200, `<circle cx="100" cy="100" r="100" fill="url(#h)"/><circle cx="100" cy="100" r="46" fill="url(#s)"/>`, halo('h', '#FFF1B8', 0.9) + rg('s', '#FFFBE0', '#FFD98A', 0.5, 0.5, 0.6));

export const cloud = (): string =>
  svg(300, 140, [[70, 90, 46], [130, 66, 56], [200, 80, 50], [246, 100, 34], [150, 100, 44]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="url(#c)"/>`).join(''), rg('c', '#FFFFFF', '#E6E0FA', 0.4, 0.3, 0.9));

/** Omer's bedroom at night. */
export function room(): string {
  const stars = range(7).map((i) => `<circle cx="${800 + ((i * 53) % 230)}" cy="${120 + ((i * 71) % 210)}" r="${3 + (i % 3)}" fill="#FFF6C4"/>`).join('');
  return svg(
    1280,
    720,
    `<rect width="1280" height="720" fill="url(#wall)"/><rect y="560" width="1280" height="160" fill="url(#floor)"/><path d="M0 560h1280" stroke="#1B1238" stroke-width="6" opacity="0.5"/>` +
      `<rect x="770" y="80" width="300" height="300" rx="20" fill="url(#night)" stroke="#E3B985" stroke-width="16"/><path d="M920 80v300M770 230h300" stroke="#E3B985" stroke-width="10"/>${stars}<circle cx="990" cy="160" r="44" fill="#FFF6C4"/><circle cx="1008" cy="148" r="40" fill="#2A2E6E"/>` +
      `<rect x="120" y="430" width="560" height="170" rx="26" fill="#8A5A32"/><rect x="120" y="330" width="70" height="270" rx="20" fill="#A86B32"/>` +
      `<path d="M190 470q250-60 490 0v110H190z" fill="url(#blanket)"/><path d="M190 500q250-50 490 0" fill="none" stroke="#fff" stroke-width="8" opacity="0.35"/>` +
      `<rect x="196" y="410" width="190" height="80" rx="34" fill="#fff"/><ellipse cx="640" cy="640" rx="330" ry="46" fill="#FF9E6B" opacity="0.5"/>` +
      `<rect x="1110" y="420" width="120" height="16" rx="6" fill="#A86B32"/><rect x="1130" y="370" width="26" height="50" rx="4" fill="#FF7A6B"/><rect x="1160" y="360" width="22" height="60" rx="4" fill="#6FD3D6"/><rect x="1186" y="378" width="24" height="42" rx="4" fill="#FFD23F"/>`,
    lg('wall', '#3B3A8A', '#2A2560') + lg('floor', '#5A3F7A', '#3A2A5A') + lg('night', '#1B1B4A', '#3B3A8A') + lg('blanket', '#6FD3D6', '#3F9AC2'),
  );
}

/** The tree house where the friends live. */
export function treehouse(): string {
  const leaves = range(11).map((i) => `<circle cx="${i * 128}" cy="${10 + (i % 2) * 34}" r="${96 + (i % 3) * 12}" fill="${i % 2 ? '#3FB56B' : '#2F9E7E'}"/>`).join('');
  const planks = range(9).map((i) => `<path d="M${i * 160} 560v160" stroke="#6B3F1E" stroke-width="5" opacity="0.5"/>`).join('');
  const lamps = [250, 640, 1030].map((x) => `<path d="M${x} 100v90" stroke="#5A3A1E" stroke-width="5"/><circle cx="${x}" cy="224" r="70" fill="url(#lamp)"/><rect x="${x - 18}" y="190" width="36" height="46" rx="8" fill="#FFF6C4" stroke="#B8862B" stroke-width="5"/>`).join('');
  return svg(
    1280,
    720,
    `<rect width="1280" height="720" fill="url(#sky)"/><circle cx="1000" cy="330" r="150" fill="url(#lamp)"/>` +
      `<rect x="-40" y="0" width="170" height="720" fill="url(#trunk)"/><rect x="1150" y="0" width="170" height="720" fill="url(#trunk)"/>` +
      `<rect x="130" y="150" width="1020" height="330" rx="20" fill="#C98F52" opacity="0.92"/>` + range(5).map((i) => `<path d="M130 ${210 + i * 60}h1020" stroke="#8A5A32" stroke-width="4" opacity="0.5"/>`).join('') +
      `<rect x="480" y="210" width="320" height="200" rx="150" fill="url(#sky)" stroke="#8A5A32" stroke-width="14"/><path d="M640 212v198M482 320h316" stroke="#8A5A32" stroke-width="9"/>` +
      leaves + lamps +
      `<rect y="560" width="1280" height="160" fill="url(#floor)"/><path d="M0 562h1280" stroke="#FFD9A6" stroke-width="7" opacity="0.6"/>${planks}` +
      `<rect x="0" y="470" width="1280" height="16" rx="8" fill="#8A5A32"/>` + range(14).map((i) => `<rect x="${30 + i * 94}" y="480" width="12" height="84" rx="5" fill="#A86B32"/>`).join(''),
    lg('sky', '#6FD3D6', '#FFC79A') + lg('trunk', '#8A5A32', '#5A3A1E', true) + lg('floor', '#C98F52', '#8A5A32') + halo('lamp', '#FFE98A', 0.8),
  );
}

/** Soft mist between the far and the near hills. It gives the scene depth. */
export const haze = (): string =>
  svg(16, 200, '<rect width="16" height="200" fill="url(#z)"/>', '<linearGradient id="z" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="0.75" stop-color="#fff" stop-opacity="0.5"/><stop offset="1" stop-color="#fff" stop-opacity="0.2"/></linearGradient>');

/** Darker corners that pull the eye to the middle of the screen. */
export const vignette = (): string =>
  svg(320, 180, '<rect width="320" height="180" fill="url(#v)"/>', '<radialGradient id="v" cx="0.5" cy="0.5" r="0.75"><stop offset="0.55" stop-color="#1B1238" stop-opacity="0"/><stop offset="1" stop-color="#1B1238" stop-opacity="0.5"/></radialGradient>');
