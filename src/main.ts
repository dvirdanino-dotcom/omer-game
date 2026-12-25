import '@fontsource/heebo/hebrew-700.css';
import '@fontsource/heebo/hebrew-800.css';
import '@fontsource/heebo/latin-800.css';
import * as Phaser from 'phaser';
import { H, W } from './config';
import { Boot } from './scenes/Boot';
import { Finale } from './scenes/Finale';
import { Fly } from './scenes/Fly';
import { MapScene } from './scenes/Map';
import { Moment } from './scenes/Moment';
import { Run } from './scenes/Run';
import { Smash } from './scenes/Smash';
import { Story } from './scenes/Story';
import { Swing } from './scenes/Swing';
import { Shelf, TreeHouse } from './scenes/TreeHouse';

async function start(): Promise<void> {
  try {
    await Promise.all([document.fonts.load('700 30px Heebo', 'Omer'), document.fonts.load('800 30px Heebo', 'Omer 123')]);
  } catch {
    // The system font is used when Heebo cannot load.
  }
  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game',
    width: W,
    height: H,
    backgroundColor: '#2b2150',
    scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
    input: { activePointers: 2 },
    render: { antialias: true, roundPixels: false },
    scene: [Boot, MapScene, Story, Run, Swing, Smash, Fly, Moment, Finale, TreeHouse, Shelf],
  });
  if (import.meta.env.DEV) (window as unknown as { game: Phaser.Game }).game = game;
}

void start();

if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    void navigator.serviceWorker.register('./sw.js');
  });
}
