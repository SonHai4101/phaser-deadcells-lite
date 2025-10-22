import Phaser from 'phaser';
import Player from '../prefabs/Player.js';
import Enemy from '../prefabs/Enemy.js';

export default class GameScene extends Phaser.Scene {
  constructor() {
    super('GameScene');
    this.player = null;
    this.enemies = null;
    this.cellsGroup = null;
  }

  create() {
    // build world from "rooms" (arrays)
    const tileSize = 32;
    const rooms = this._generateRooms(); // returns 2D array of numbers
    const rows = rooms.length;
    const cols = rooms[0].length;

    // create blank tilemap (dynamic)
    const map = this.make.tilemap({ tileWidth: tileSize, tileHeight: tileSize, width: cols, height: rows });
    const tileset = map.addTilesetImage('tiles');
    const layer = map.createBlankLayer('layer1', tileset).setCollisionByExclusion([-1]);

    // fill layer with tiles array
    for (let r=0;r<rows;r++){
      for(let c=0;c<cols;c++){
        const tileIndex = rooms[r][c]; // -1 for empty
        if (tileIndex >= 0) {
          map.putTileAt(tileIndex, c, r, false, 'layer1');
        }
      }
    }

    // world bounds & camera
    const worldWidth = cols * tileSize;
    const worldHeight = rows * tileSize;
    this.physics.world.setBounds(0, 0, worldWidth, worldHeight);
    this.cameras.main.setBounds(0, 0, worldWidth, worldHeight);

    // groups
    this.enemies = this.physics.add.group({ classType: Enemy, runChildUpdate: true });
    this.cellsGroup = this.physics.add.group({ allowGravity: false });

    // create player at start coordinate (find floor tile for spawn)
    const spawnX = 120; const spawnY = 200;
    this.player = new Player(this, spawnX, spawnY);
    this.add.existing(this.player);
    this.physics.add.existing(this.player);

    // collisions
    this.physics.add.collider(this.player, layer);
    this.physics.add.collider(this.enemies, layer);
    this.physics.add.collider(this.player, this.enemies, this.onPlayerHit, null, this);

    // pickups
    this.physics.add.overlap(this.player, this.cellsGroup, this.collectCell, null, this);

    // camera follow
    this.cameras.main.startFollow(this.player, true, 0.08, 0.08);

    // spawn an enemy for demo
    const e = this.enemies.get();
    e.spawn(400, 200);
    this.add.existing(e);

    // UI communicates via events
    this.events.emit('update-cells', 0);

    // input: optional restart key
    this.input.keyboard.on('keydown-R', () => {
      this.scene.restart();
    });
  }

  update(time, delta) {
    // game loop - player logic in prefab; enemies runChildUpdate
    if (this.player && this.player.isDead) {
      this.scene.restart();
    }
  }

  collectCell(player, cell) {
    cell.destroy();
    this.events.emit('collected-cell', 1); // UI can listen
  }

  onPlayerHit(player, enemy) {
    player.takeDamage(1);
  }

  _generateRooms() {
    // Very simple: create rows x cols grid filled with -1 (empty)
    const rows = 17;
    const cols = 100;
    const arr = Array.from({length: rows}, () => Array.from({length: cols}, () => -1));
    // floor: bottom row fill with tile 1
    for (let c=0;c<cols;c++){
      arr[rows-3][c] = 1; // using tile index 1 as ground
    }
    // add some platforms
    for (let i=20;i<cols;i+=15){
      arr[rows-6][i] = 1;
      arr[rows-6][i+1] = 1;
      arr[rows-9][i+4] = 1;
      arr[rows-9][i+5] = 1;
    }
    // return arr
    return arr;
  }
}
