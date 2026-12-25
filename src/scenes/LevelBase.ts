import * as Phaser from 'phaser';
import { H, W } from '../config';
import { seeded, type ProblemKind, type Rnd } from '../core/math';
import { completeLevel } from '../core/save';
import { S, persist } from '../core/state';
import { sfx, speak, stopSpeak } from '../core/voice';
import { FOODS, island, type Island } from '../data/islands';
import { getLevel, SCENE_FOR, type LevelDef, type Segment } from '../data/levels';
import { bob, burst, caption, img, type Box, type Img } from '../ui/kit';
import { mathPanel, resultPanel } from '../ui/panels';
import { Backdrop, Hero, Hud } from '../ui/world';
import { afterLevel, launchLevel, type RunData } from './flow';

export type ItemKind = 'coin' | 'spark' | 'gem' | 'diamond' | 'food';

export interface Item {
  kind: ItemKind;
  im: Img;
  x: number;
  y: number;
  taken: boolean;
  food: number;
}

/** Everything the four kinds of level share: backdrop, loot, falls, maths gates and the ending. */
export abstract class LevelBase extends Phaser.Scene {
  protected data0!: RunData;
  protected def!: LevelDef;
  protected seg!: Segment;
  protected isl!: Island;
  protected rnd!: Rnd;
  protected back!: Backdrop;
  protected hud!: Hud;
  protected world!: Box;
  protected hero!: Hero;
  protected items: Item[] = [];
  protected frozen = false;
  protected ended = false;
  protected midDone = false;
  protected falls = 0;
  protected assist = false;
  protected power = 0;
  protected camX = 0;
  private total = 0;
  private got = 0;
  private planned = false;
  private colorBase = 0;
  private colorSpan = 0;
  private dark: Img | null = null;
  private note: Box | null = null;

  init(d: RunData): void {
    this.data0 = d;
    this.def = getLevel(d.island, d.idx);
    const seg = this.def.segs[d.seg];
    if (!seg) throw new Error('Level has no such segment');
    this.seg = seg;
    this.isl = island(d.island);
    this.rnd = seeded(d.island * 1000 + d.idx * 100 + d.seg * 10 + 7);
    this.items = [];
    this.frozen = false;
    this.ended = false;
    this.midDone = false;
    this.falls = 0;
    this.assist = false;
    this.power = 0;
    this.camX = 0;
    this.total = 0;
    this.got = 0;
    this.planned = false;
    this.dark = null;
    this.note = null;
  }

  /** Builds the backdrop, the scrolling world and the HUD. */
  protected setup(withGround: boolean): void {
    const { island: i, idx, seg } = this.data0;
    this.back = new Backdrop(this, i, withGround);
    if (i === 4) {
      this.colorBase = ((idx * 2 + seg) / 4) * 0.45;
      this.colorSpan = 0.1;
    } else if (this.def.boss) {
      this.colorBase = 1;
      this.colorSpan = 0;
    } else {
      this.colorBase = idx / 3;
      this.colorSpan = 1 / 3;
    }
    this.back.setColor(this.colorBase);
    if (this.def.boss) bob(this, img(this, 1060, 190, this.seg.mode === 'smash' ? 'namnam_grumpy' : 'namnam_blow', 250).setAlpha(0.95), 14, 1300);
    this.world = this.add.container(0, 0).setDepth(10);
    if (this.seg.dark) this.dark = this.add.image(W / 2, H / 2, 'darkhole').setDisplaySize(W * 2.4, H * 2.4).setDepth(40);
    this.hud = new Hud(this, () => {
      stopSpeak();
      this.scene.start('Map');
    });
    this.hud.setCoins(this.data0.loot.coins);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.input.removeAllListeners());
  }

  protected setCam(x: number): void {
    this.camX = x;
    this.world.x = -x;
    this.back.scroll(x);
  }

  /** Keeps the lit circle on Omer in dark levels. Coordinates are on screen. */
  protected light(sx: number, sy: number): void {
    this.dark?.setPosition(sx, sy);
  }

  protected say(text: string, ms = 3200): void {
    this.note?.destroy();
    const c = caption(this, text, 130);
    this.note = c;
    speak(text);
    this.time.delayedCall(ms, () => {
      if (this.note === c) this.note = null;
      c.destroy();
    });
  }

  protected item(kind: ItemKind, x: number, y: number, food = 0): Item {
    const key = kind === 'gem' ? `gem${this.isl.id}` : kind === 'food' ? (FOODS[food] ?? 'choc') : kind;
    const h = { coin: 46, spark: 70, gem: 58, diamond: 78, food: 74 }[kind];
    const im = img(this, x, y, key, h);
    this.world.add(im);
    if (kind !== 'coin') bob(this, im, 7, 600 + this.rnd() * 300);
    else this.tweens.add({ targets: im, scaleX: im.scaleX * 0.18, duration: 380, delay: this.rnd() * 500, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    if (kind === 'spark' || kind === 'diamond') this.tweens.add({ targets: im, angle: 14, duration: 700, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    const it: Item = { kind, im, x, y, taken: false, food };
    this.items.push(it);
    if (kind === 'spark' && !this.planned) this.total++;
    return it;
  }

  /** For levels that hand out sparks one by one: sets how many there will be. */
  protected plan(sparks: number): void {
    this.planned = true;
    this.total = sparks;
    this.hud.setSparks(0, sparks);
  }

  /** Creates a reward at a point and collects it straight away. */
  protected grant(kind: ItemKind, x: number, y: number, food = 0): void {
    this.take(this.item(kind, x, y, food));
  }

  /** Picks up everything within `r` of the point. Returns what was taken. */
  protected collect(px: number, py: number, r: number): Item[] {
    const out: Item[] = [];
    for (const it of this.items) {
      if (it.taken || Math.abs(it.x - px) > r || Math.abs(it.y - py) > r) continue;
      this.take(it);
      out.push(it);
    }
    return out;
  }

  protected take(it: Item): void {
    if (it.taken) return;
    it.taken = true;
    const loot = this.data0.loot;
    switch (it.kind) {
      case 'coin':
        loot.coins++;
        sfx('coin');
        break;
      case 'spark':
        loot.sparks++;
        this.got++;
        sfx('spark');
        this.hud.setSparks(this.got, this.total);
        this.back.setColor(this.colorBase + (this.got / Math.max(1, this.total)) * this.colorSpan);
        break;
      case 'gem':
        loot.gems++;
        sfx('gem');
        break;
      case 'diamond':
        loot.diamond = true;
        sfx('win');
        this.say('You found a hidden diamond!', 2200);
        break;
      case 'food':
        loot.foods[it.food] = (loot.foods[it.food] ?? 0) + 1;
        sfx('power');
        break;
    }
    this.hud.setCoins(loot.coins);
    this.tweens.killTweensOf(it.im);
    this.tweens.add({ targets: it.im, y: it.y - 70, alpha: 0, scale: it.im.scale * 1.5, duration: 320, onComplete: () => it.im.destroy() });
    if (it.kind !== 'coin') burst(this, it.x, it.y, 'spark', 6, 30, this.world);
  }

  /** Counts a fall. After three, the friend starts helping. Returns true when help has just begun. */
  protected fell(helpLine: string): boolean {
    this.falls++;
    sfx('bubble');
    if (this.falls === 3 && !this.assist) {
      this.assist = true;
      this.say(helpLine);
      return true;
    }
    return false;
  }

  protected gate(kind: ProblemKind, then: () => void): void {
    this.frozen = true;
    mathPanel(this, kind, this.isl.id, () => {
      this.frozen = false;
      then();
    });
  }

  /** Opens the middle question once the level is half done. Levels with two parts ask between the parts. */
  protected tryMid(progress: number): void {
    if (this.midDone || this.ended || this.def.segs.length > 1 || progress < 0.5) return;
    this.midDone = true;
    this.gate(this.def.mid, () => undefined);
  }

  /** Call when Omer reaches the end of this part. */
  protected finish(): void {
    if (this.ended) return;
    this.ended = true;
    this.frozen = true;
    const { island: i, idx, seg, loot } = this.data0;
    const next = this.def.segs[seg + 1];
    if (next) {
      mathPanel(this, this.def.mid, i, () => {
        const data: RunData = { island: i, idx, seg: seg + 1, loot };
        this.scene.start(SCENE_FOR[next.mode], data);
      });
      return;
    }
    const chest = img(this, W / 2, 330, 'chest', 220).setDepth(150).setScale(0);
    this.tweens.add({ targets: chest, scale: 220 / chest.height, duration: 350, ease: 'Back.easeOut' });
    this.time.delayedCall(900, () => {
      mathPanel(this, this.def.chest, i, () => {
        chest.destroy();
        const done = completeLevel(S.data, i, idx, loot);
        S.played++;
        persist();
        resultPanel(this, {
          loot,
          island: i,
          sticker: done.sticker,
          suggestBreak: S.played > 0 && S.played % 3 === 0,
          onNext: () => afterLevel(this, i, idx),
          onReplay: () => launchLevel(this, i, idx),
          onRest: () => {
            stopSpeak();
            this.scene.start('TreeHouse');
          },
        });
      });
    });
  }
}
