import { eye, halo, lg, range, rg, shadow, svg } from './kit';

export type OmerPose = 'stand' | 'run1' | 'run2' | 'jump' | 'cheer';

const POSE: Record<OmerPose, { l1: number; l2: number; back: number; front: number }> = {
  stand: { l1: 4, l2: -4, back: 12, front: -38 },
  run1: { l1: -40, l2: 34, back: 48, front: -62 },
  run2: { l1: 32, l2: -38, back: -34, front: -44 },
  jump: { l1: -52, l2: 24, back: -140, front: -118 },
  cheer: { l1: 8, l2: -8, back: -152, front: -148 },
};

/** Omer faces right. Short dark hair with a straight fringe, dark brown eyes, a tie-dye blue shirt, grey shorts, an orange scarf and a brass lantern. */
export function omer(pose: OmerPose): string {
  const p = POSE[pose];
  const leg = (a: number, shade: string, back: boolean): string =>
    `<g transform="rotate(${a} 100 186)"><rect x="90" y="186" width="20" height="42" rx="10" fill="${shade}"/><rect x="86" y="174" width="28" height="30" rx="9" fill="${back ? '#2E323C' : 'url(#pants)'}"/>` +
    `<path d="M87 224h24q14 0 14 10q0 8-8 8h-30z" fill="#fff" stroke="#C5CFD9" stroke-width="2.5"/><path d="M92 233h26" stroke="#FF6B4A" stroke-width="3" stroke-linecap="round"/></g>`;
  const arm = (a: number, sx: number, shade: string, lantern: boolean): string =>
    `<g transform="rotate(${a} ${sx} 134)"><rect x="${sx - 9}" y="126" width="18" height="44" rx="9" fill="${shade}"/><circle cx="${sx}" cy="174" r="10" fill="#EDBA90"/>` +
    (lantern
      ? `<g transform="translate(${sx} 180) rotate(${-a})"><circle r="46" fill="url(#lamp)"/><path d="M-8 0q8-16 16 0" fill="none" stroke="#B8862B" stroke-width="3.5"/>` +
        `<rect x="-12" y="4" width="24" height="26" rx="5" fill="#FFF6C4" stroke="#B8862B" stroke-width="4"/><rect x="-14" y="-1" width="28" height="7" rx="3" fill="#D9A93B"/>` +
        `<rect x="-14" y="28" width="28" height="7" rx="3" fill="#D9A93B"/><path d="M0 12l3 6l6 1l-5 4l2 6l-6-4l-6 4l2-6l-5-4l6-1z" fill="#FFD23F"/></g>`
      : '') +
    `</g>`;
  const mouth =
    pose === 'cheer' || pose === 'jump'
      ? `<path d="M80 93q20 30 42 0z" fill="#7A2B2B"/><path d="M84 95q16 8 34 0l-2 5q-15 5-30 0z" fill="#fff"/><ellipse cx="101" cy="109" rx="9" ry="5" fill="#F08A8A"/>`
      : `<path d="M82 94q19 22 38 0q-19 8-38 0z" fill="#7A2B2B"/><path d="M86 96q15 6 30 0l-2 4q-13 4-26 0z" fill="#fff"/>`;
  const body =
    shadow(100, 246, 52) +
    arm(p.back, 82, '#58B4E0', false) +
    leg(p.l2, '#D49A6E', true) +
    leg(p.l1, '#EDBA90', false) +
    `<path d="M73 126q27-12 54 0l5 52q-32 10-64 0z" fill="url(#shirt)"/><path d="M78 138q10-8 18 2q-6 10-16 6zM108 156q12-6 18 6q-10 8-20 2zM84 164q8-4 12 4q-8 6-14 0zM112 132q8-2 10 6q-8 4-12-2z" fill="#fff" opacity="0.5"/>` +
    `<path d="M70 168q30 10 60 0l2 22q-32 11-64 0z" fill="url(#pants)"/>` +
    `<path d="M78 122q-28 6-44-10q5 17-5 28q28 4 52-9z" fill="#F57600"/><path d="M72 114q28 15 56 0l3 13q-31 15-62 0z" fill="#FF8F26"/>` +
    `<circle cx="56" cy="76" r="9" fill="#DDA176"/><circle cx="100" cy="70" r="47" fill="url(#skin)"/>` +
    `<path d="M52 76q-8-58 48-60q56 2 49 60q-3-16-9-27l-7 5l-5-7l-8 6l-6-7l-8 6l-7-6l-8 6l-7-6l-8 7l-6-5q-6 10-7 27z" fill="url(#hair)"/>` +
    `<path d="M68 32q26-16 60 0" fill="none" stroke="#8A6444" stroke-width="5" opacity="0.55" stroke-linecap="round"/><path d="M78 54l6-14M100 58l4-16M122 54l2-14" fill="none" stroke="#120B07" stroke-width="2.5" opacity="0.5" stroke-linecap="round"/>` +
    `<path d="M84 150q16 8 32 0" fill="none" stroke="#fff" stroke-width="4" opacity="0.35" stroke-linecap="round"/><path d="M96 142q-6 3-8 0q5-6 9-2q4-5 9 0q5-4 9 2q-3 3-8 0" fill="none" stroke="#2F7FB5" stroke-width="2.5" stroke-linecap="round"/>` +
    eye(83, 80, 11, '#3B2414') + eye(118, 80, 11, '#3B2414') +
    `<path d="M71 66q10-6 21-2M108 64q11-4 21 2" fill="none" stroke="#1C120C" stroke-width="5" stroke-linecap="round"/>` +
    `<circle cx="68" cy="98" r="11" fill="#F08A6E" opacity="0.5"/><circle cx="133" cy="98" r="11" fill="#F08A6E" opacity="0.5"/>` +
    `<path d="M99 86q4 4 8 0" fill="none" stroke="#D99A6C" stroke-width="2.5" stroke-linecap="round"/>` +
    mouth +
    arm(p.front, 116, 'url(#shirt)', true);
  return svg(
    200,
    260,
    body,
    rg('skin', '#F2C59C', '#D49A6E') + lg('hair', '#33231A', '#140D09') + lg('shirt', '#A9DBF5', '#6FB6E0') + lg('pants', '#5A606E', '#3A3F4B') + halo('lamp', '#FFE98A', 0.85),
  );
}

/** Zip the ostrich: turquoise and cream, on wooden roller skates. */
export function zip(): string {
  const skate = (x: number): string =>
    `<rect x="${x - 24}" y="226" width="50" height="11" rx="5" fill="url(#wood)"/><circle cx="${x - 13}" cy="243" r="9" fill="#FF7A59" stroke="#B5462E" stroke-width="2.5"/><circle cx="${x + 15}" cy="243" r="9" fill="#FF7A59" stroke="#B5462E" stroke-width="2.5"/><circle cx="${x - 13}" cy="243" r="3" fill="#FFE98A"/><circle cx="${x + 15}" cy="243" r="3" fill="#FFE98A"/>`;
  const body =
    shadow(105, 252, 64) +
    `<path d="M40 150q-34-18-30-46q14 16 30 14q-18-22-8-44q16 26 36 30z" fill="#1FA7A0"/>` +
    `<path d="M88 196l-4 32M120 196l6 32" stroke="#F2A65A" stroke-width="9" stroke-linecap="round"/>` +
    skate(84) + skate(128) +
    `<path d="M132 138q12-40 16-78l22 4q-2 46-14 92z" fill="url(#neck)"/>` +
    `<ellipse cx="100" cy="150" rx="62" ry="50" fill="url(#zbody)"/><ellipse cx="108" cy="170" rx="40" ry="27" fill="#FFF3D6" opacity="0.92"/>` +
    `<path d="M52 140q30-26 66-4q-22 34-60 26z" fill="#178F8A"/><path d="M62 150q22-10 44 0" stroke="#5FE0D8" stroke-width="3" fill="none" stroke-linecap="round"/>` +
    `<circle cx="164" cy="50" r="27" fill="url(#zbody)"/>` +
    `<path d="M150 26q-4-18 6-22q0 12 8 18M164 24q2-18 12-18q-4 12 0 20" fill="#1FA7A0"/>` +
    `<path d="M186 46l30 8l-30 12z" fill="#FFB03B"/><path d="M186 56l26-2" stroke="#C97B14" stroke-width="2"/>` +
    eye(170, 46, 10, '#3A2A6B') +
    `<path d="M160 34q10-6 20 0" fill="none" stroke="#0E6F6B" stroke-width="3" stroke-linecap="round"/><circle cx="154" cy="62" r="6" fill="#FF9E8A" opacity="0.6"/>`;
  return svg(220, 260, body, rg('zbody', '#5FE0D8', '#1FA7A0') + lg('neck', '#FFF6DE', '#F2DDB0') + lg('wood', '#D9A066', '#A86B32'));
}

/** Loli the lemur: pink, shy, with a striped springy tail. */
export function loli(): string {
  const tail = 'M70 196q-56 6-52-34q4-34 40-28q28 6 22 30q-6 20-26 14q-14-6-8-20';
  const body =
    shadow(120, 232, 56) +
    `<path d="${tail}" fill="none" stroke="#F06AA8" stroke-width="20" stroke-linecap="round"/><path d="${tail}" fill="none" stroke="#FFF0F7" stroke-width="20" stroke-dasharray="11 15" stroke-linecap="butt"/>` +
    `<ellipse cx="96" cy="216" rx="18" ry="10" fill="#E0559A"/><ellipse cx="144" cy="216" rx="18" ry="10" fill="#E0559A"/>` +
    `<path d="M82 132q38-20 76 0q14 48-6 84q-32 12-64 0q-20-36-6-84z" fill="url(#lbody)"/><ellipse cx="120" cy="178" rx="26" ry="32" fill="#FFE6F1"/>` +
    `<path d="M84 150q-22 12-18 40M156 150q22 12 18 40" fill="none" stroke="#F06AA8" stroke-width="15" stroke-linecap="round"/>` +
    `<path d="M66 52l-12-34l36 14zM174 52l12-34l-36 14z" fill="#F06AA8"/><path d="M68 44l-6-16l18 8zM172 44l6-16l-18 8z" fill="#FFD0E4"/>` +
    `<circle cx="120" cy="82" r="56" fill="url(#lbody)"/><path d="M72 88q6-38 48-18q42-20 48 18q-4 40-48 44q-44-4-48-44z" fill="#FFF0F7"/>` +
    `<circle cx="96" cy="84" r="21" fill="#D9488F" opacity="0.35"/><circle cx="144" cy="84" r="21" fill="#D9488F" opacity="0.35"/>` +
    eye(96, 84, 15, '#E8A015') + eye(144, 84, 15, '#E8A015') +
    `<path d="M112 108q8-6 16 0l-8 8z" fill="#7A2B55"/><path d="M108 120q12 10 24 0" fill="none" stroke="#7A2B55" stroke-width="3" stroke-linecap="round"/>` +
    `<circle cx="78" cy="110" r="7" fill="#FF7FB5" opacity="0.7"/><circle cx="162" cy="110" r="7" fill="#FF7FB5" opacity="0.7"/>`;
  return svg(220, 240, body, rg('lbody', '#FF9CC8', '#EE5FA2'));
}

/** Bombo the hippo: orange sandstone with moss on his back. */
export function bombo(): string {
  const leg = (x: number): string => `<rect x="${x}" y="158" width="40" height="50" rx="16" fill="url(#bleg)"/><path d="M${x + 6} 204h28" stroke="#FFE2BD" stroke-width="5" stroke-linecap="round"/>`;
  const body =
    shadow(140, 208, 110) +
    leg(36) + leg(150) +
    `<path d="M22 110q0-62 84-66q72-2 92 44q10 66-18 84q-70 16-140 0q-18-20-18-62z" fill="url(#bbody)"/>` +
    leg(74) + leg(112) +
    `<path d="M36 78q20-44 76-40q40 2 62 26q-34-18-64-8q-26-12-44 4q-18 2-30 18z" fill="url(#moss)"/>` +
    `<circle cx="74" cy="52" r="6" fill="#FFF3B0"/><circle cx="74" cy="52" r="2.5" fill="#FF9E3D"/><circle cx="120" cy="42" r="5" fill="#FFD0E4"/><circle cx="120" cy="42" r="2" fill="#FF7FB5"/>` +
    `<path d="M60 120l14 18l-8 20M112 104l10 22M30 132l16 8" fill="none" stroke="#B5602A" stroke-width="3" stroke-linecap="round" opacity="0.6"/>` +
    `<circle cx="176" cy="38" r="13" fill="url(#bbody)"/><circle cx="176" cy="38" r="6" fill="#C9682B"/><circle cx="222" cy="40" r="13" fill="url(#bbody)"/><circle cx="222" cy="40" r="6" fill="#C9682B"/>` +
    `<path d="M150 96q0-52 50-52q46 0 52 40q22 8 22 42q0 40-62 40q-62 0-62-36z" fill="url(#bbody)"/>` +
    `<path d="M168 122q44-22 92 0q8 40-46 40q-52 0-46-40z" fill="#FFC48A"/>` +
    `<ellipse cx="200" cy="120" rx="7" ry="5" fill="#A8521F"/><ellipse cx="236" cy="120" rx="7" ry="5" fill="#A8521F"/>` +
    `<path d="M180 140q34 20 70 0" fill="none" stroke="#8A3F16" stroke-width="4" stroke-linecap="round"/><rect x="192" y="144" width="12" height="15" rx="4" fill="#fff"/><rect x="228" y="144" width="12" height="15" rx="4" fill="#fff"/>` +
    eye(186, 76, 11, '#3E2A1A') + eye(226, 78, 11, '#3E2A1A') +
    `<circle cx="166" cy="104" r="8" fill="#FF8A5C" opacity="0.5"/>`;
  return svg(280, 220, body, rg('bbody', '#FFB76B', '#D97A2B') + lg('bleg', '#E58A3A', '#B5602A') + lg('moss', '#8FD66B', '#3F9A4A'));
}

/** Bargi the inventor snail: purple, with a gear shell and goggles. */
export function bargi(): string {
  const teeth = range(10)
    .map((i) => `<rect x="-10" y="-74" width="20" height="24" rx="5" fill="url(#brass)" transform="rotate(${i * 36})"/>`)
    .join('');
  const body =
    shadow(120, 190, 98) +
    `<path d="M14 172q-8-22 26-24l150-4q22-52 34-94l26 8q-8 62-22 108q-8 22-40 22h-150q-20 0-24-16z" fill="url(#pbody)"/>` +
    `<path d="M30 180h170" stroke="#C9A6FF" stroke-width="6" stroke-linecap="round" opacity="0.7"/>` +
    `<g transform="translate(100 104)">${teeth}<circle r="58" fill="url(#brass)"/><circle r="44" fill="#8A5A1A" opacity="0.35"/>` +
    `<path d="M0 0m-34 0a34 34 0 1 1 34 34a24 24 0 1 1 -24-24a14 14 0 1 1 14 14" fill="none" stroke="#FFE39A" stroke-width="7" stroke-linecap="round"/>` +
    `<circle r="7" fill="#6B4413"/></g>` +
    `<path d="M214 56l-10-40M238 60l10-38" stroke="#8E5FD9" stroke-width="7" stroke-linecap="round"/><circle cx="203" cy="14" r="8" fill="#B58BFF"/><circle cx="249" cy="20" r="8" fill="#B58BFF"/>` +
    `<path d="M186 78q30-14 62 0" stroke="#5A3A1E" stroke-width="7" fill="none"/>` +
    `<circle cx="206" cy="82" r="19" fill="#DDF6FF" stroke="url(#brass)" stroke-width="7"/><circle cx="240" cy="86" r="17" fill="#DDF6FF" stroke="url(#brass)" stroke-width="7"/>` +
    `<circle cx="209" cy="84" r="9" fill="#2B1D4A"/><circle cx="243" cy="88" r="8" fill="#2B1D4A"/><circle cx="205" cy="79" r="3.5" fill="#fff"/><circle cx="239" cy="83" r="3" fill="#fff"/>` +
    `<path d="M212 116q14 12 28 2" fill="none" stroke="#4A2A8A" stroke-width="4" stroke-linecap="round"/><circle cx="198" cy="112" r="7" fill="#FF9AD5" opacity="0.6"/>`;
  return svg(270, 200, body, rg('pbody', '#C29BFF', '#8552D9') + lg('brass', '#FFD77A', '#C28A2A'));
}

export type NamnamMood = 'grumpy' | 'blow' | 'sad' | 'sleep';

/** Namnam, the giant tired cloud in a nightcap. */
export function namnam(mood: NamnamMood): string {
  const puffs = [[130, 210, 92], [230, 150, 104], [350, 160, 98], [430, 220, 80], [300, 250, 110], [190, 262, 84], [392, 266, 74]]
    .map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="url(#cloud)"/>`)
    .join('');
  const lids = (x: number): string => `<path d="M${x - 34} 196a34 36 0 0 1 68 0z" fill="#9C8FC9"/>`;
  const eyes =
    mood === 'sleep'
      ? `<path d="M196 206q26 20 52 0M312 206q26 20 52 0" fill="none" stroke="#4A3F7A" stroke-width="8" stroke-linecap="round"/>`
      : eye(222, 204, 30, '#5B4FA0') + eye(338, 204, 30, '#5B4FA0') + (mood === 'sad' ? '' : lids(222) + lids(338)) +
        (mood === 'sad'
          ? `<path d="M186 160q30-18 62 0M310 160q32-18 62 0" fill="none" stroke="#4A3F7A" stroke-width="8" stroke-linecap="round"/><path d="M372 232q10 18 0 28q-12-10 0-28z" fill="#8FD8FF"/>`
          : `<path d="M186 150q34 8 60 22M374 150q-34 8-60 22" fill="none" stroke="#4A3F7A" stroke-width="9" stroke-linecap="round"/>`);
  const mouth = {
    grumpy: `<path d="M240 292q40-26 80 0" fill="none" stroke="#4A3F7A" stroke-width="9" stroke-linecap="round"/>`,
    blow: `<ellipse cx="282" cy="288" rx="24" ry="28" fill="#4A3F7A"/><path d="M330 270h90M336 292h110M330 314h80" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity="0.8"/>`,
    sad: `<path d="M246 296q34-16 68 0" fill="none" stroke="#4A3F7A" stroke-width="8" stroke-linecap="round"/>`,
    sleep: `<path d="M244 280q36 26 72 0" fill="none" stroke="#4A3F7A" stroke-width="8" stroke-linecap="round"/>`,
  }[mood];
  const body =
    `<ellipse cx="280" cy="250" rx="250" ry="120" fill="url(#aura)"/>` +
    puffs +
    `<path d="M170 96q60-90 190-26q40 4 62-40q22 60-34 92q-110-40-218-26z" fill="url(#cap)"/>` +
    `<path d="M214 70q40-20 76-10M300 62q30 2 56 16" stroke="#fff" stroke-width="12" opacity="0.75" fill="none" stroke-linecap="round"/>` +
    `<circle cx="426" cy="30" r="24" fill="#fff"/><circle cx="420" cy="24" r="9" fill="#FFF6C4"/>` +
    `<circle cx="168" cy="250" r="20" fill="#FF9AD5" opacity="0.35"/><circle cx="394" cy="250" r="20" fill="#FF9AD5" opacity="0.35"/>` +
    `<path d="M192 238q30 12 60 0M308 238q30 12 60 0" fill="none" stroke="#8A7DB8" stroke-width="5" opacity="${mood === 'sleep' ? 0 : 0.7}" stroke-linecap="round"/>` +
    eyes + mouth;
  return svg(520, 360, body, rg('cloud', '#F4F0FF', '#B9ADE6', 0.4, 0.25, 0.9) + lg('cap', '#7C6BD9', '#4F3FA8') + halo('aura', '#D9CCFF', 0.5));
}

export const FACES = ['tongue', 'cross', 'puff'] as const;

/** Funny faces Omer pulls for Loli. */
export function face(kind: (typeof FACES)[number]): string {
  const eyes = {
    tongue: `<path d="M34 44q10-12 20 0M66 44q10-12 20 0" fill="none" stroke="#2B1D14" stroke-width="5" stroke-linecap="round"/>`,
    cross: `<circle cx="44" cy="46" r="13" fill="#fff"/><circle cx="50" cy="48" r="6" fill="#2B1D14"/><circle cx="78" cy="46" r="13" fill="#fff"/><circle cx="72" cy="48" r="6" fill="#2B1D14"/>`,
    puff: eye(42, 44, 11) + eye(78, 44, 11),
  }[kind];
  const mouth = {
    tongue: `<path d="M38 70q22 20 44 0z" fill="#7A2B2B"/><path d="M50 76q10 30 22 0z" fill="#FF7F9E"/>`,
    cross: `<path d="M40 78q10-10 20 0q10 10 20 0" fill="none" stroke="#7A2B2B" stroke-width="5" stroke-linecap="round"/>`,
    puff: `<circle cx="60" cy="78" r="8" fill="#7A2B2B"/><circle cx="24" cy="70" r="14" fill="#FF9E8A" opacity="0.7"/><circle cx="96" cy="70" r="14" fill="#FF9E8A" opacity="0.7"/>`,
  }[kind];
  return svg(120, 120, `<circle cx="60" cy="60" r="54" fill="url(#f)" stroke="#fff" stroke-width="6"/>${eyes}${mouth}`, rg('f', '#FFE9A8', '#FFC24A'));
}
