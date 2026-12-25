export type Mode = 'run' | 'swing' | 'smash' | 'fly';
export type Deco = 'dunes' | 'forest' | 'mountain' | 'bay' | 'palace';
export type Friend = 'zip' | 'loli' | 'bombo' | 'bargi';

export interface Island {
  id: number;
  name: string;
  friend: Friend;
  friendName: string;
  mode: Mode;
  food: number;
  gem: string;
  sky: [string, string];
  far: string;
  near: string;
  ground: [string, string];
  deco: Deco;
  light: string;
}

export const FRIENDS: Friend[] = ['zip', 'loli', 'bombo', 'bargi'];
export const FOODS = ['choc', 'kabanos', 'candy', 'ribs'] as const;
export const FOOD_NAMES = ['chocolate', 'kabanos', 'candy', 'ribs'];

export const ISLAND_LIST: Island[] = [
  {
    id: 0, name: 'Wind Sands', friend: 'zip', friendName: 'Zip', mode: 'run', food: 0, gem: '#FFB347',
    sky: ['#6FD3D6', '#FFD2A6'], far: '#F2B58A', near: '#EE9C66', ground: ['#FADCA4', '#E8B06A'], deco: 'dunes', light: 'a good friend',
  },
  {
    id: 1, name: 'Bouncy Forest', friend: 'loli', friendName: 'Loli', mode: 'swing', food: 1, gem: '#3DDC84',
    sky: ['#7FD9CB', '#FFE3BC'], far: '#63BC9E', near: '#2F9E7E', ground: ['#86D27C', '#3F9A5E'], deco: 'forest', light: 'funny',
  },
  {
    id: 2, name: 'Thunder Mountain', friend: 'bombo', friendName: 'Bombo', mode: 'smash', food: 3, gem: '#F0564F',
    sky: ['#A999E6', '#FFC7A6'], far: '#9684CC', near: '#775FAE', ground: ['#D39A74', '#9A6247'], deco: 'mountain', light: 'a helper',
  },
  {
    id: 3, name: 'Scrap Bay', friend: 'bargi', friendName: 'Bargi', mode: 'fly', food: 2, gem: '#4D9BFF',
    sky: ['#62BDE8', '#FFD9C2'], far: '#74A9CC', near: '#4D86B0', ground: ['#9CC6D6', '#5C8AA3'], deco: 'bay', light: 'smart and hardworking',
  },
  {
    id: 4, name: 'Cloud Palace', friend: 'zip', friendName: 'Everyone', mode: 'run', food: 0, gem: '#C77DFF',
    sky: ['#33286A', '#9A72C4'], far: '#6B58A8', near: '#8D7ACB', ground: ['#EDE6FF', '#B9A9EA'], deco: 'palace', light: 'a heart of gold',
  },
];

export function island(id: number): Island {
  const found = ISLAND_LIST[id];
  if (!found) throw new Error(`Unknown island ${id}`);
  return found;
}

export const STICKER_ART = [
  'zip', 'choc', 'coin', 'cactus', 'loli', 'kabanos', 'gem1', 'anchor', 'bombo', 'ribs',
  'rock', 'gem2', 'bargi', 'candy', 'rocket', 'ring', 'jar_full', 'diamond', 'namnam_sleep', 'omer_cheer',
];

export interface ShopItem {
  id: string;
  kind: 'hat' | 'cape' | 'lantern';
  art: string;
  price: number;
  tint?: number;
}

export const SHOP: ShopItem[] = [
  { id: 'hat_cap', kind: 'hat', art: 'hat_cap', price: 20 },
  { id: 'hat_star', kind: 'hat', art: 'hat_star', price: 40 },
  { id: 'hat_crown', kind: 'hat', art: 'hat_crown', price: 80 },
  { id: 'cape_red', kind: 'cape', art: 'cape_red', price: 30 },
  { id: 'cape_green', kind: 'cape', art: 'cape_green', price: 50 },
  { id: 'cape_night', kind: 'cape', art: 'cape_night', price: 90 },
  { id: 'gold', kind: 'lantern', art: 'spark', price: 0, tint: 0xffe98a },
  { id: 'aqua', kind: 'lantern', art: 'spark', price: 25, tint: 0x7ff5ff },
  { id: 'pink', kind: 'lantern', art: 'spark', price: 45, tint: 0xff9ad5 },
  { id: 'green', kind: 'lantern', art: 'spark', price: 70, tint: 0x9dff8a },
];

export function lanternTint(id: string): number {
  return SHOP.find((i) => i.kind === 'lantern' && i.id === id)?.tint ?? 0xffe98a;
}
