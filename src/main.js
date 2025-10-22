import Phaser from 'phaser';
import config from './config.js';
import BootScene from './scenes/BootScene.js';
import PreloadScene from './scenes/PreloadScene.js';
import GameScene from './scenes/GameScene.js';
import UIScene from './scenes/UIScene.js';

const gameConfig = {
  ...config,
  scene: [BootScene, PreloadScene, GameScene, UIScene]
};

window.game = new Phaser.Game(gameConfig);