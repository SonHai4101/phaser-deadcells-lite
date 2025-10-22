import Phaser from 'phaser';

export default class Player extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y) {
    super(scene, x, y, 'player', 0);
    scene.add.existing(this);
    scene.physics.add.existing(this);

    this.body.setSize(28, 40);
    this.setDepth(10);
    this.setCollideWorldBounds(true);

    // stats
    this.speed = 220;
    this.jumpSpeed = -460;
    this.isAttacking = false;
    this.attackCooldown = 300; // ms
    this.lastAttack = 0;
    this.hp = 3;
    this.isDead = false;

    // input
    this.keys = scene.input.keyboard.addKeys({
      left: 'A', right: 'D', up: 'W', down: 'S', attack: 'J', dash: 'K'
    });

    // create animations (ensure frames exist)
    this._createAnimations(scene);
  }

  _createAnimations(scene) {
    // running
    scene.anims.create({
      key: 'run',
      frames: scene.anims.generateFrameNumbers('player', { start: 4, end: 7 }),
      frameRate: 12,
      repeat: -1
    });
    // idle
    scene.anims.create({
      key: 'idle',
      frames: [{ key: 'player', frame: 0 }],
      frameRate: 1
    });
    // jump
    scene.anims.create({
      key: 'jump',
      frames: [{ key: 'player', frame: 8 }],
      frameRate: 1
    });
    // attack (simple)
    scene.anims.create({
      key: 'attack',
      frames: scene.anims.generateFrameNumbers('player', { start: 12, end: 15 }),
      frameRate: 18,
      repeat: 0
    });
  }

  preUpdate(time, delta) {
    super.preUpdate(time, delta);
    if (this.isDead) return;

    const left = this.keys.left.isDown;
    const right = this.keys.right.isDown;
    const up = Phaser.Input.Keyboard.JustDown(this.keys.up);
    const atk = Phaser.Input.Keyboard.JustDown(this.keys.attack);

    // horizontal movement
    if (left) {
      this.setVelocityX(-this.speed);
      this.setFlipX(true);
      if (this.body.onFloor()) this.anims.play('run', true);
    } else if (right) {
      this.setVelocityX(this.speed);
      this.setFlipX(false);
      if (this.body.onFloor()) this.anims.play('run', true);
    } else {
      this.setVelocityX(0);
      if (this.body.onFloor()) this.anims.play('idle', true);
    }

    // jump
    if (up && this.body.onFloor()) {
      this.setVelocityY(this.jumpSpeed);
      this.scene.sound?.play('jump');
      this.anims.play('jump', true);
    }

    // attack
    if (atk && time - this.lastAttack > this.attackCooldown) {
      this.lastAttack = time;
      this._attack();
    }

    // idle in air
    if (!this.body.onFloor() && this.anims.currentAnim?.key !== 'attack') {
      this.anims.play('jump', true);
    }
  }

  _attack() {
    this.anims.play('attack', true);
    // create a short-lived hitbox
    const range = 32;
    const dir = this.flipX ? -1 : 1;
    const hitBox = this.scene.add.zone(this.x + dir * (range), this.y).setSize(40, 30);
    this.scene.physics.world.enable(hitBox);
    hitBox.body.allowGravity = false;
    hitBox.body.setVelocityX(0);

    // check enemies overlap
    this.scene.physics.add.overlap(hitBox, this.scene.enemies, (hb, enemy) => {
      if (enemy && enemy.takeDamage) enemy.takeDamage(1, dir);
    });

    this.scene.time.delayedCall(80, () => {
      hitBox.destroy();
    });
  }

  takeDamage(amount) {
    if (this._invincible) return;
    this.hp -= amount;
    this._invincible = true;
    this.setTint(0xff0000);
    this.scene.time.delayedCall(600, () => {
      this._invincible = false;
      this.clearTint();
    });
    if (this.hp <= 0) {
      this.die();
    }
  }

  die() {
    this.isDead = true;
    this.setVelocity(0, 0);
    this.anims.play('idle');
    // optional: play death animation, then emit event
    this.scene.time.delayedCall(500, () => {
      this.scene.scene.restart();
    });
  }
}
