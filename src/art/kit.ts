export interface Art {
  svg: string;
  w: number;
  h: number;
}

export const svg = (w: number, h: number, body: string, defs = ''): string =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}"><defs>${defs}</defs>${body}</svg>`;

/** Linear gradient, top to bottom by default. */
export const lg = (id: string, c1: string, c2: string, horizontal = false): string =>
  `<linearGradient id="${id}" x1="0" y1="0" x2="${horizontal ? 1 : 0}" y2="${horizontal ? 0 : 1}"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient>`;

/** Radial gradient with the highlight up and to the left, for a soft 3D look. */
export const rg = (id: string, c1: string, c2: string, cx = 0.35, cy = 0.3, r = 0.8): string =>
  `<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${r}"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></radialGradient>`;

/** Glow that fades to nothing. */
export const halo = (id: string, c: string, inner = 0.9): string =>
  `<radialGradient id="${id}" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="${c}" stop-opacity="${inner}"/><stop offset="0.45" stop-color="${c}" stop-opacity="${inner * 0.35}"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`;

export const eye = (x: number, y: number, r: number, iris = '#5A3A1E'): string =>
  `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 1.12}" fill="#fff"/>` +
  `<circle cx="${x + r * 0.12}" cy="${y + r * 0.1}" r="${r * 0.68}" fill="${iris}"/>` +
  `<circle cx="${x + r * 0.12}" cy="${y + r * 0.1}" r="${r * 0.36}" fill="#1b1210"/>` +
  `<circle cx="${x - r * 0.18}" cy="${y - r * 0.28}" r="${r * 0.26}" fill="#fff"/>` +
  `<circle cx="${x + r * 0.36}" cy="${y + r * 0.34}" r="${r * 0.12}" fill="#fff" opacity="0.8"/>`;

export const shadow = (cx: number, cy: number, rx: number): string =>
  `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${rx * 0.16}" fill="#000" opacity="0.16"/>`;

export const gray = (body: string): string =>
  `<filter id="gray"><feColorMatrix type="saturate" values="0.08"/><feComponentTransfer><feFuncR type="linear" slope="0.86" intercept="0.1"/><feFuncG type="linear" slope="0.86" intercept="0.1"/><feFuncB type="linear" slope="0.86" intercept="0.11"/></feComponentTransfer></filter><g filter="url(#gray)">${body}</g>`;

export const range = (n: number): number[] => Array.from({ length: n }, (_, i) => i);

/**
 * Cartoon finish for a drawing: a dark outline, a soft shade on the lower right and a sheen on the upper left.
 * `u` is the outline width in drawing units. Faint parts such as glows and ground shadows are left alone.
 */
export function polish(s: string, u = 2.4): string {
  const filter =
    `<filter id="pol" x="-8%" y="-8%" width="116%" height="116%" color-interpolation-filters="sRGB">` +
    `<feComponentTransfer in="SourceAlpha" result="a"><feFuncA type="linear" slope="6" intercept="-3"/></feComponentTransfer>` +
    `<feMorphology in="a" operator="dilate" radius="${u}" result="d"/>` +
    `<feFlood flood-color="#2A1B3D" flood-opacity="0.9"/><feComposite in2="d" operator="in" result="line"/>` +
    `<feOffset in="a" dx="${-u * 1.6}" dy="${-u * 2.2}" result="o"/><feComposite in="a" in2="o" operator="out"/><feGaussianBlur stdDeviation="${u * 1.5}" result="eb"/>` +
    `<feFlood flood-color="#3A1E55" flood-opacity="0.4"/><feComposite in2="eb" operator="in"/><feComposite in2="a" operator="in" result="shade"/>` +
    `<feOffset in="a" dx="${u * 1.6}" dy="${u * 2.2}" result="o2"/><feComposite in="a" in2="o2" operator="out"/><feGaussianBlur stdDeviation="${u * 1.2}" result="eb2"/>` +
    `<feFlood flood-color="#fff" flood-opacity="0.42"/><feComposite in2="eb2" operator="in"/><feComposite in2="a" operator="in" result="sheen"/>` +
    `<feMerge><feMergeNode in="line"/><feMergeNode in="SourceGraphic"/><feMergeNode in="shade"/><feMergeNode in="sheen"/></feMerge></filter>`;
  return s.replace('<defs>', `<defs>${filter}`).replace('</defs>', '</defs><g filter="url(#pol)">').replace(/<\/svg>$/, '</g></svg>');
}
