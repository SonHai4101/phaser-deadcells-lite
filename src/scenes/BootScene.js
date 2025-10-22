import Phaser from 'phaser';

export default class BootScene extends Phaser.Scene {
  constructor() {
    super('BootScene');
  }
  preload() {
    // small progress text so user knows files loading
    this.add.text(10, 10, 'Booting...', { font: '16px Arial', fill: '#fff' });
  }
  create() {
    this.scene.start('PreloadScene');
  }
}