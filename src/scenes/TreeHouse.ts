import * as Phaser from 'phaser';
import { H, W } from '../config';
import { growthStage, islandUnlocked, levelId, STICKERS } from '../core/save';
import { S, persist } from '../core/state';
import { sfx, speak } from '../core/voice';
import { FOODS, FOOD_NAMES, FRIENDS, ISLAND_LIST, SHOP, STICKER_ART, type ShopItem } from '../data/islands';
import { bob, btn, burst, caption, fit, img, label, num, panel, type Box, type Img, type Txt } from '../ui/kit';
import { Hero } from '../ui/world';

const FLOOR = 612;
const SIZES = [200, 180, 170, 150];
const GROW = [1, 1.2, 1.4];

/** Bargi's shop of hats, capes and lantern colours is switched off for now. Set to true to bring its button back. */
const SHOP_OPEN = false;

/** Home between levels: feed the friends and watch them grow, visit the museum, the album and the shop. */
export class TreeHouse extends Phaser.Scene {
  private selected = 0;
  private friends: (Img | null)[] = [];
  private counts: Txt[] = [];
  private ring!: Phaser.GameObjects.Ellipse;
  private note: Box | null = null;

  constructor() {
    super('TreeHouse');
  }

  create(): void {
    this.note = null;
    this.friends = [];
    this.counts = [];
    this.add.image(0, 0, 'treehouse').setOrigin(0).setDisplaySize(W, H);
    this.ring = this.add.ellipse(0, FLOOR, 190, 40, 0xffe98a, 0.7);
    new Hero(this, 130, FLOOR, 190);
    FRIENDS.forEach((f, i) => {
      if (!islandUnlocked(S.data, i)) {
        this.friends.push(null);
        return;
      }
      const im = fit(this.add.image(330 + i * 215, FLOOR + 4, f).setOrigin(0.5, 1), this.sizeOf(i)).setInteractive();
      im.on('pointerdown', () => this.select(i, true));
      this.friends.push(im);
    });
    this.select(this.friends.findIndex((f) => f !== null), false);

    panel(this, W / 2, 668, 560, 92, 0x2b2150, 0.6);
    FOODS.forEach((key, i) => {
      const x = W / 2 - 195 + i * 130;
      const im = img(this, x - 14, 668, key, 70).setInteractive();
      im.on('pointerdown', () => this.feed(i, im));
      this.counts.push(num(this, x + 40, 672, S.data.foods[i] ?? 0, 34, '#FFE98A'));
    });

    if (S.data.ended) {
      const cloud = img(this, 640, 120, 'namnam_sleep', 150).setInteractive();
      bob(this, cloud, 6, 1700);
      cloud.on('pointerdown', () => {
        const today = new Date().toDateString();
        sfx('spark');
        burst(this, 640, 120, 'spark', 8, 40);
        this.tell(S.data.nightSpark === today ? 'Namnam is sleeping well. Good night, Omer.' : 'You gave Namnam a spark for the night. Good night, Omer.');
        S.data.nightSpark = today;
        persist();
      });
    }

    btn(this, 60, 60, 40, 'ic_home', 0x7c5fd9, () => this.scene.start('Map'));
    btn(this, 1030, 64, 44, 'ic_museum', 0x3fb5d9, () => this.scene.start('Shelf', { tab: 'museum' }));
    btn(this, 1130, 64, 44, 'ic_book', 0xff8f5e, () => this.scene.start('Shelf', { tab: 'album' }));
    if (SHOP_OPEN) btn(this, 1230, 64, 44, 'ic_bag', 0x3fb56b, () => this.scene.start('Shelf', { tab: 'shop' }));
    this.tell('Pick a friend and give them something to eat.');
  }

  private sizeOf(i: number): number {
    return (SIZES[i] ?? 170) * (GROW[growthStage(S.data.fed[i] ?? 0)] ?? 1);
  }

  private tell(text: string): void {
    this.note?.destroy();
    const c = caption(this, text, 150);
    this.note = c;
    speak(text);
    this.time.delayedCall(3000, () => {
      if (this.note === c) this.note = null;
      c.destroy();
    });
  }

  private select(i: number, aloud: boolean): void {
    const f = this.friends[i];
    if (!f) {
      this.ring.setVisible(false);
      return;
    }
    this.selected = i;
    this.ring.setVisible(true).setPosition(f.x, FLOOR);
    this.tweens.add({ targets: f, y: FLOOR - 26, duration: 140, yoyo: true });
    if (aloud) {
      sfx('tap');
      speak(ISLAND_LIST[i]?.friendName ?? '');
    }
  }

  private feed(food: number, from: Img): void {
    const f = this.friends[this.selected];
    if (!f) return;
    if ((S.data.foods[food] ?? 0) <= 0) {
      sfx('soft');
      this.tell(`No ${FOOD_NAMES[food] ?? ''} right now. Collect more in the levels.`);
      return;
    }
    const before = growthStage(S.data.fed[this.selected] ?? 0);
    S.data.foods[food] = (S.data.foods[food] ?? 1) - 1;
    S.data.fed[this.selected] = (S.data.fed[this.selected] ?? 0) + 1;
    persist();
    this.counts[food]?.setText(String(S.data.foods[food] ?? 0));
    const bite = img(this, from.x, from.y, FOODS[food] ?? 'choc', 70);
    this.tweens.add({
      targets: bite,
      x: f.x,
      y: FLOOR - f.displayHeight * 0.6,
      scale: bite.scale * 0.5,
      duration: 380,
      onComplete: () => {
        bite.destroy();
        sfx('good');
        burst(this, f.x, FLOOR - f.displayHeight * 0.7, 'heart', 6, 40);
        const after = growthStage(S.data.fed[this.selected] ?? 0);
        if (after > before) {
          this.tweens.add({ targets: f, scale: this.sizeOf(this.selected) / f.height, duration: 500, ease: 'Back.easeOut' });
          sfx('win');
          this.tell(`${ISLAND_LIST[this.selected]?.friendName ?? ''} grew bigger!`);
        }
      },
    });
  }
}

type Tab = 'museum' | 'album' | 'shop';

/** The museum, the sticker album and Bargi's shop, one at a time. */
export class Shelf extends Phaser.Scene {
  private tab: Tab = 'museum';

  constructor() {
    super('Shelf');
  }

  init(d: { tab: Tab }): void {
    this.tab = d.tab;
  }

  create(): void {
    this.add.image(0, 0, 'treehouse').setOrigin(0).setDisplaySize(W, H);
    this.add.rectangle(W / 2, H / 2, W, H, 0x1b1238, 0.45);
    panel(this, W / 2, 380, 1140, 600);
    btn(this, 60, 60, 40, 'ic_back', 0x7c5fd9, () => this.scene.start('TreeHouse')).setScale(-1, 1);
    const title = { museum: "Omer's Museum", album: 'Sticker Album', shop: "Bargi's Shop" }[this.tab];
    label(this, W / 2, 128, title, 50, '#FFE98A');
    ({ museum: () => this.museum(), album: () => this.album(), shop: () => this.shop() })[this.tab]();
  }

  private museum(): void {
    ISLAND_LIST.forEach((_isl, i) => {
      const x = 240 + i * 200;
      img(this, x - 26, 240, `gem${i}`, 80);
      num(this, x + 46, 244, S.data.gems[i] ?? 0, 40, '#5a3a1e').setStroke('#ffffff', 6);
      img(this, x, 560, `giant${i}`, 120).setAlpha(S.data.giant[i] ? 1 : 0.18);
      [0, 1, 2].forEach((j) => {
        const found = S.data.diamonds.includes(levelId(i, j));
        img(this, x - 56 + j * 56, 400, 'diamond', 60).setAlpha(found ? 1 : 0.18);
      });
    });
  }

  private album(): void {
    for (let k = 0; k < STICKERS; k++) {
      const x = 190 + (k % 10) * 100;
      const y = 300 + Math.floor(k / 10) * 190;
      this.add.circle(x, y, 44, 0xffffff, 0.9).setStrokeStyle(4, 0xc98f52);
      if (S.data.stickers.includes(k)) {
        const im = this.add.image(x, y, STICKER_ART[k] ?? 'spark');
        im.setScale(Math.min(72 / im.width, 72 / im.height));
      } else {
        num(this, x, y, '?', 44, '#c9bfdf').setStroke('#ffffff', 4);
      }
    }
  }

  private shop(): void {
    const hero = new Hero(this, 200, 640, 250);
    hero.c.setDepth(5);
    img(this, 1050, 128, 'coin', 50);
    num(this, 980, 128, S.data.coins, 40, '#FFE98A');
    SHOP.forEach((item, k) => {
      const x = 430 + (k % 5) * 160;
      const y = 300 + Math.floor(k / 5) * 230;
      const worn = item.kind === 'hat' ? S.data.hat === item.art : item.kind === 'cape' ? S.data.cape === item.art : S.data.lantern === item.id;
      const owned = item.price === 0 || S.data.owned.includes(item.id);
      const card = this.add.graphics();
      card.fillStyle(worn ? 0xffe98a : 0xffffff, 0.95).fillRoundedRect(x - 68, y - 88, 136, 196, 22);
      card.lineStyle(5, worn ? 0xf0a51c : 0xc98f52, 1).strokeRoundedRect(x - 68, y - 88, 136, 196, 22);
      const im = this.add.image(x, y - 22, item.art);
      im.setScale(Math.min(100 / im.width, 100 / im.height));
      if (item.tint) im.setTint(item.tint);
      if (owned) {
        img(this, x, y + 68, worn ? 'heart' : 'spark', 44);
      } else {
        img(this, x + 34, y + 68, 'coin', 38);
        num(this, x - 14, y + 70, item.price, 34, '#5a3a1e').setStroke('#ffffff', 5);
      }
      this.add.zone(x, y + 10, 136, 196).setInteractive({ useHandCursor: true }).on('pointerdown', () => this.pick(item, owned, worn));
    });
  }

  private pick(item: ShopItem, owned: boolean, worn: boolean): void {
    if (!owned) {
      if (S.data.coins < item.price) {
        sfx('soft');
        const line = `You need ${item.price} coins. Collect more in the levels.`;
        caption(this, line, 690);
        speak(line);
        this.time.delayedCall(2200, () => this.scene.restart({ tab: 'shop' }));
        return;
      }
      S.data.coins -= item.price;
      S.data.owned.push(item.id);
      sfx('win');
    } else {
      sfx('tap');
    }
    if (item.kind === 'hat') S.data.hat = owned && worn ? null : item.art;
    else if (item.kind === 'cape') S.data.cape = owned && worn ? null : item.art;
    else S.data.lantern = item.id;
    persist();
    this.scene.restart({ tab: 'shop' });
  }
}
