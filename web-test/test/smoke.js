const fs = require('fs');
const path = require('path');
const vm = require('vm');

function makeCtx() {
  const target = {};
  return new Proxy(target, {
    get(t, prop) {
      if (prop in t) return t[prop];
      return () => {};
    },
    set(t, prop, value) {
      t[prop] = value;
      return true;
    },
  });
}

function makeCanvas() {
  const ctx = makeCtx();
  return {
    width: 0,
    height: 0,
    style: {},
    getContext: () => ctx,
  };
}

globalThis.window = globalThis;
globalThis.innerWidth = 960;
globalThis.innerHeight = 540;
globalThis.addEventListener = () => {};
globalThis.document = {
  createElement: () => makeCanvas(),
  getElementById: () => makeCanvas(),
  addEventListener: () => {},
  readyState: 'complete',
};

const root = path.join(__dirname, '..', 'js');
for (const f of ['utils.js', 'data.js', 'audio.js', 'sprites.js', 'entities.js', 'world.js', 'ui.js', 'game.js']) {
  vm.runInThisContext(fs.readFileSync(path.join(root, f), 'utf8'), { filename: f });
}

const assert = require('assert');
const TT = globalThis.TT;

const game = new TT.Game(makeCanvas());
assert.strictEqual(game.state, 'title', 'khởi đầu phải ở title');

game.input.onKeyDown('Enter');
game.update(1 / 60);
game.input.onKeyUp('Enter');
assert.strictEqual(game.state, 'playing', 'Enter phải vào chơi');

const x0 = game.player.x;
game.input.onKeyDown('KeyD');
for (let i = 0; i < 60; i++) game.update(1 / 60);
game.input.onKeyUp('KeyD');
assert.ok(game.player.x > x0 + 20, 'nhân vật phải di chuyển sang phải');

game.input.mouse.active = false;
game.player.facing = { x: 1, y: 0 };
const wolf = new TT.Enemy('wolf', game.player.x + 16, game.player.y);
game.enemies.push(wolf);
game.input.onKeyDown('KeyJ');
game.update(1 / 60);
game.input.onKeyUp('KeyJ');
assert.ok(wolf.hp < wolf.maxHp, 'vung kiếm phải trúng quái');

game.enemies.length = 0;
game.spawnTimer = 9999;
for (let i = 0; i < 10; i++) game.update(1 / 60);
game.player.mp = 200;
game.player.maxMp = 200;
const projBefore = game.projectiles.length;
game.input.onKeyDown('Digit1');
game.update(1 / 60);
game.input.onKeyUp('Digit1');
assert.strictEqual(game.projectiles.length, projBefore + 3, 'Vạn Kiếm phải phóng 3 kiếm khí');

game.input.onKeyDown('Digit2');
game.update(1 / 60);
game.input.onKeyUp('Digit2');
assert.ok(game.projectiles.some((p) => p.kind === 'fire'), 'Hỏa Cầu phải có đạn lửa');

game.input.onKeyDown('Digit3');
game.update(1 / 60);
game.input.onKeyUp('Digit3');
assert.ok(game.player.shieldHp > 0, 'Kim Chung phải tạo khiên');

game.input.onKeyDown('Digit4');
game.update(1 / 60);
game.input.onKeyUp('Digit4');
assert.ok(game.effects.some((e) => e.kind === 'lightning'), 'Lôi Phạt phải có hiệu ứng sét');

const wolf2 = new TT.Enemy('wolf', game.player.x + 30, game.player.y);
game.enemies.push(wolf2);

game.gainExp(30);
assert.strictEqual(game.player.realm, 1, 'đủ tu vi phải đột phá Luyện Khí');
assert.ok(game.banner, 'phải có banner đột phá');

const killsBefore = game.kills;
wolf2.hurt(9999, game, false);
assert.ok(wolf2.dead, 'quái hết máu phải chết');
assert.strictEqual(game.kills, killsBefore + 1, 'phải tăng số quái đã diệt');
assert.ok(game.pickups.length > 0, 'quái chết phải rơi vật phẩm');

game.player.iframes = 0;
game.player.shieldHp = 0;
game.player.hurt(99999, game, game.player.x + 1, game.player.y);
assert.strictEqual(game.state, 'dead', 'hết máu phải vào màn thua');

game.input.onKeyDown('Enter');
game.update(1 / 60);
game.input.onKeyUp('Enter');
assert.strictEqual(game.state, 'playing', 'Enter sau khi thua phải chơi lại');
assert.strictEqual(game.player.hp, game.player.maxHp, 'chơi lại phải hồi đầy máu');

game.input.onKeyDown('Escape');
game.update(1 / 60);
game.input.onKeyUp('Escape');
assert.strictEqual(game.state, 'paused', 'Esc phải tạm dừng');
game.input.onKeyDown('Escape');
game.update(1 / 60);
game.input.onKeyUp('Escape');
assert.strictEqual(game.state, 'playing', 'Esc lần nữa phải tiếp tục');

game.player.realm = TT.REALMS.length - 2;
game.gainExp(TT.REALMS[TT.REALMS.length - 2].exp);
assert.strictEqual(game.state, 'victory', 'đạt cảnh giới cuối phải Phi Thăng');

game.input.onKeyDown('Enter');
game.update(1 / 60);
game.input.onKeyUp('Enter');
assert.strictEqual(game.state, 'playing', 'Enter sau Phi Thăng phải chơi lại');

game.spawnTimer = 4;
for (let i = 0; i < 60 * 90; i++) {
  if (i % 37 === 0) game.input.onKeyDown('KeyD');
  if (i % 53 === 0) game.input.onKeyUp('KeyD');
  if (i % 41 === 0) game.input.onKeyDown('KeyJ');
  if (i % 47 === 0) game.input.onKeyUp('KeyJ');
  if (i % 61 === 0) game.input.onKeyDown('Digit1');
  if (i % 67 === 0) game.input.onKeyUp('Digit1');
  if (i % 71 === 0) game.input.onKeyDown('Space');
  if (i % 73 === 0) game.input.onKeyUp('Space');
  if (game.state === 'dead' || game.state === 'victory') {
    game.input.onKeyDown('Enter');
  } else {
    game.input.onKeyUp('Enter');
  }
  game.update(1 / 60);
  if (i % 10 === 0) game.render();
}

game.state = 'title';
game.render();
game.state = 'paused';
game.render();

console.log('SMOKE OK — tất cả kiểm tra đã vượt qua');
