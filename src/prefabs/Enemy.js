import Phaser from 'phaser';

export default class Enemy extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x = 0, y = 0) {
    super(scene, x, y, 'slime', 0);
    this.scene = scene;
    this.hp = 2;
    this.speed = 60;
    this.isAlive = true;

    scene.add.existing(this);
    scene.physics.add.existing(this);
    this.body.setSize(20, 22);
    this.setCollideWorldBounds(true);

    // simple patrol values
    this.patrolLeft = x - 60;
    this.patrolRight = x + 60;
    this.direction = 1;
  }

  spawn(x, y) {
    this.setPosition(x, y);
    this.hp = 2;
    this.isAlive = true;
    this.setActive(true);
    this.setVisible(true);
  }

  takeDamage(amount, dir = 1) {
    this.hp -= amount;
    this.setTint(0xff9999);
    this.scene.time.delayedCall(120, () => this.clearTint());
    this.body.setVelocityX(dir * 180); // knockback
    if (this.hp <= 0) this.die();
  }

  die() {
    this.isAlive = false;
    // spawn a cell on death
    const cell = this.scene.cellsGroup.create(this.x, this.y - 8, 'cell');
    cell.setScale(0.7);
    cell.body.setAllowGravity(false);
    this.destroy();
  }

  preUpdate(time, delta) {
    super.preUpdate(time, delta);
    if (!this.isAlive) return;

    // simple AI: if player is near, chase; else patrol
    const player = this.scene.player;
    if (!player) return;

    const dist = Phaser.Math.Distance.Between(this.x, this.y, player.x, player.y);
    if (dist < 160) {
      // chase horizontally
      const dir = player.x < this.x ? -1 : 1;
      this.setVelocityX(dir * this.speed * 1.8);
      this.setFlipX(dir < 0);
    } else {
      // patrol
      if (this.x < this.patrolLeft) this.direction = 1;
      if (this.x > this.patrolRight) this.direction = -1;
      this.setVelocityX(this.direction * this.speed);
      this.setFlipX(this.direction < 0);
    }
  }
}
