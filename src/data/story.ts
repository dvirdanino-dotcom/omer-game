export type ActorAnim = 'bob' | 'shake' | 'float' | 'pulse' | 'in';

export interface Actor {
  k: string;
  x: number;
  y: number;
  h: number;
  flip?: boolean;
  anim?: ActorAnim;
}

export interface Beat {
  say: string;
  bg: number | 'room';
  gray?: boolean;
  dark?: number;
  actors: Actor[];
}

const omer = (x: number, k = 'omer_stand'): Actor => ({ k, x, y: 600, h: 230, anim: 'bob' });
const namnam = (k = 'namnam_grumpy', x = 980, y = 330): Actor => ({ k, x, y, h: 300, anim: 'float' });
const jar: Actor = { k: 'jar_empty', x: 820, y: 600, h: 130, anim: 'pulse' };

export const STORIES: Record<string, Beat[]> = {
  intro: [
    { bg: 'room', dark: 0.25, say: 'One night, Omer found a tiny sparkling lantern under his pillow.', actors: [{ k: 'spark', x: 470, y: 470, h: 110, anim: 'pulse' }] },
    { bg: 'room', say: 'He turned the lantern on, and the wall opened into a path of light.', actors: [omer(520, 'omer_cheer'), { k: 'glow', x: 900, y: 700, h: 560, anim: 'pulse' }] },
    { bg: 0, gray: true, say: 'Omer arrived at the Glow Islands. Namnam, a giant sleepy cloud, had sucked up all the sparks, and the colors were gone.', actors: [omer(300), namnam()] },
    { bg: 0, gray: true, say: "This is Zip. His skates lit up from the lantern's light. Let's collect sparks and bring the colors back. Tap the screen to jump.", actors: [omer(420), { k: 'zip', x: 760, y: 600, h: 250, flip: true, anim: 'bob' }] },
  ],
  'arrive-1': [
    { bg: 1, gray: true, say: 'In the Bouncy Forest the trees stopped bouncing, and shy Loli is hiding up high.', actors: [omer(360), { k: 'loli', x: 900, y: 300, h: 190, flip: true, anim: 'shake' }] },
    { bg: 1, gray: true, say: 'Hold your finger on the screen to grab on, and let go to fly forward.', actors: [omer(420, 'omer_jump'), { k: 'anchor', x: 640, y: 200, h: 150, anim: 'pulse' }, { k: 'hand', x: 700, y: 520, h: 130, anim: 'pulse' }] },
  ],
  'arrive-2': [
    { bg: 2, gray: true, say: 'On Thunder Mountain, rocks blocked the path. Bombo is strong, and you will help him.', actors: [omer(330), { k: 'bombo', x: 640, y: 610, h: 230, anim: 'bob' }, { k: 'rock', x: 980, y: 610, h: 230 }] },
    { bg: 2, gray: true, say: 'Tap the rock fast until it breaks.', actors: [{ k: 'rock', x: 640, y: 610, h: 300, anim: 'shake' }, { k: 'hand', x: 700, y: 470, h: 140, anim: 'pulse' }] },
  ],
  'arrive-3': [
    { bg: 3, gray: true, say: "In Scrap Bay, Bargi's rocket fell apart. Let's rebuild it by the numbers, and fly.", actors: [omer(340), { k: 'bargi', x: 660, y: 610, h: 190, anim: 'bob' }, { k: 'rocket', x: 980, y: 610, h: 330, anim: 'shake' }] },
  ],
  'boss-0': [
    { bg: 0, dark: 0.35, say: 'Namnam yawns and blows a sandstorm. Only your lantern lights the way.', actors: [omer(320), namnam('namnam_blow')] },
    { bg: 0, say: 'Look, an empty jar and a little blanket. Whose are they?', actors: [omer(380), jar] },
  ],
  'boss-1': [
    { bg: 1, dark: 0.3, say: 'Namnam spread sticky fog in the forest. Nice and slow, from tree to tree.', actors: [omer(320), namnam('namnam_blow')] },
    { bg: 1, say: 'Another empty jar. I wonder why Namnam needs it.', actors: [omer(380), jar] },
  ],
  'boss-2': [
    { bg: 2, dark: 0.3, say: 'Namnam tosses and turns, and the rocks are rolling. Tap them before they get here.', actors: [omer(320), namnam('namnam_grumpy'), { k: 'rock', x: 700, y: 610, h: 180, anim: 'shake' }] },
    { bg: 2, say: 'An empty jar here too. Maybe Namnam collects night lights?', actors: [omer(380), jar] },
  ],
  'boss-3': [
    { bg: 3, dark: 0.3, say: 'Namnam sneezed, and the rocket parts flew everywhere. Collect them all as you fly.', actors: [omer(320), namnam('namnam_blow'), { k: 'part3', x: 640, y: 420, h: 220, anim: 'float' }] },
    { bg: 3, say: 'A fourth jar, with a blanket next to it. Namnam must be very tired.', actors: [omer(380), jar] },
  ],
  prepalace: [
    { bg: 3, dark: 0.6, say: "Suddenly, Omer's lantern grew dim.", actors: [omer(640)] },
    { bg: 3, dark: 0.5, say: 'Zip said: You are a good friend. You waited for me.', actors: [omer(520), { k: 'zip', x: 820, y: 600, h: 250, flip: true, anim: 'bob' }] },
    { bg: 3, dark: 0.4, say: 'Loli said: You are funny. Thanks to you, I came down from the tree.', actors: [omer(520), { k: 'loli', x: 820, y: 600, h: 210, flip: true, anim: 'bob' }] },
    { bg: 3, dark: 0.3, say: 'Bombo said: You are a helper. You opened the path for everyone.', actors: [omer(480), { k: 'bombo', x: 840, y: 610, h: 230, flip: true, anim: 'bob' }] },
    { bg: 3, dark: 0.2, say: 'Bargi said: You are smart and hardworking. You built the rocket.', actors: [omer(520), { k: 'bargi', x: 820, y: 610, h: 190, flip: true, anim: 'bob' }] },
    { bg: 4, say: 'The lantern shone brighter than ever. The four diamonds opened the Cloud Palace.', actors: [omer(400, 'omer_cheer'), { k: 'giant0', x: 640, y: 300, h: 110, anim: 'float' }, { k: 'giant1', x: 770, y: 260, h: 110, anim: 'float' }, { k: 'giant2', x: 900, y: 300, h: 110, anim: 'float' }, { k: 'giant3', x: 1030, y: 260, h: 110, anim: 'float' }] },
  ],
};
