import Phaser from 'phaser';

export default class UIScene extends Phaser.Scene {
  constructor() {
    super('UIScene');
  }

  create() {
    this.cells = 0;
    this.text = this.add.text(12, 12, 'Cells: 0', { font: '18px Arial', fill: '#fff' }).setScrollFactor(0);
    // hp display
    this.hpText = this.add.text(12, 36, 'HP: 3', { font: '16px Arial', fill: '#f88' }).setScrollFactor(0);

    // listen to events
    const game = this.scene.get('GameScene');
    game.events.on('collected-cell', (v) => {
      this.cells += v;
      this.text.setText('Cells: ' + this.cells);
    });

    // update HP on a short timer, reading player's hp each frame
    this.time.addEvent({
      loop: true,
      delay: 150,
      callback: () => {
        const p = game.player;
        if (p) this.hpText.setText('HP: ' + (p.hp ?? 0));
      }
    });
  }
}
