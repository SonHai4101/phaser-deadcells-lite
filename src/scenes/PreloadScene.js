import Phaser from 'phaser';

export default class PreloadScene extends Phaser.Scene {
  constructor() {
    super('PreloadScene');
  }
  preload() {
    // show progress
    const w = this.scale.width;
    const h = this.scale.height;
    const logo = this.add.text(w/2, h/2 - 20, 'Loading...', { font: '20px Arial', fill: '#fff' }).setOrigin(0.5);

    // --- ASSETS ---
    // Tileset and tilemap (we'll build tilemap procedurally, so only tileset image)
    this.load.image('tiles', '/src/assets/sky.png');

    // Player spritesheet (example: width 48, height 48)
    this.load.spritesheet('player', '/src/assets/dude.png', { frameWidth: 48, frameHeight: 48 });

    // Enemy
    this.load.spritesheet('slime', '/src/assets/Mushroom-Idle.png', { frameWidth: 32, frameHeight: 32 });

    // Simple coin/cell pickup
    this.load.image('cell', '/src/assets/star.png');

    // optional—sound
    // this.load.audio('hit', 'src/assets/hit.wav');
    // this.load.audio('jump', 'src/assets/jump.wav');

    // progress events
    this.load.on('progress', (p) => {
      logo.setText(`Loading... ${Math.round(p*100)}%`);
    });
  }
  create() {
    this.scene.start('GameScene');
    this.scene.launch('UIScene'); // UI runs in parallel
  }
}
