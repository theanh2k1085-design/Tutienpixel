window.TT = window.TT || {};

TT.Input = class {
  constructor() {
    this.keys = new Set();
    this.pressed = new Set();
    this.mouse = { x: 0, y: 0, down: false, active: false };
    this.mousePressed = false;
    window.addEventListener('keydown', (e) => {
      if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Tab'].includes(e.code)) {
        e.preventDefault();
      }
      this.onKeyDown(e.code);
    });
    window.addEventListener('keyup', (e) => this.onKeyUp(e.code));
    window.addEventListener('mousemove', (e) => {
      this.mouse.x = e.clientX;
      this.mouse.y = e.clientY;
      this.mouse.active = true;
    });
    window.addEventListener('mousedown', (e) => {
      if (e.button === 0) {
        this.mouse.down = true;
        this.mousePressed = true;
      }
    });
    window.addEventListener('mouseup', (e) => {
      if (e.button === 0) this.mouse.down = false;
    });
  }

  onKeyDown(code) {
    if (!this.keys.has(code)) this.pressed.add(code);
    this.keys.add(code);
  }

  onKeyUp(code) {
    this.keys.delete(code);
  }

  wasPressed(code) {
    return this.pressed.has(code);
  }

  endFrame() {
    this.pressed.clear();
    this.mousePressed = false;
  }
};

TT.Game = class {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.off = document.createElement('canvas');
    this.off.width = TT.CONFIG.VIEW_W;
    this.off.height = TT.CONFIG.VIEW_H;
    this.octx = this.off.getContext('2d');
    this.octx.imageSmoothingEnabled = false;
    TT.Sprites.build();
    this.input = new TT.Input();
    this.view = { scale: 1, ox: 0, oy: 0 };
    this.resize();
    window.addEventListener('resize', () => this.resize());
    this.reset();
    this.state = 'title';
  }

  resize() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    this.canvas.width = w;
    this.canvas.height = h;
    const scale = Math.max(1, Math.floor(Math.min(w / TT.CONFIG.VIEW_W, h / TT.CONFIG.VIEW_H)));
    this.view = {
      scale,
      ox: Math.floor((w - TT.CONFIG.VIEW_W * scale) / 2),
      oy: Math.floor((h - TT.CONFIG.VIEW_H * scale) / 2),
    };
  }

  reset() {
    this.world = new TT.World();
    this.player = new TT.Player(this.world.w / 2, this.world.h / 2 + 60);
    this.enemies = [];
    this.projectiles = [];
    this.pickups = [];
    this.effects = [];
    this.cam = { x: 0, y: 0 };
    this.shakeAmt = 0;
    this.hitstop = 0;
    this.kills = 0;
    this.stones = 0;
    this.time = 0;
    this.banner = null;
    this.eliteEngaged = false;
    this.spawnTimer = 4;
    for (let i = 0; i < 8; i++) this.spawnEnemy();
    this.elite = new TT.Enemy('elite', this.world.w / 2, 120);
    this.enemies.push(this.elite);
    this.updateCamera(1);
  }

  start() {
    TT.audio.init();
    this.state = 'playing';
  }

  get mouseWorld() {
    const v = this.view;
    return {
      x: (this.input.mouse.x - v.ox) / v.scale + this.cam.x,
      y: (this.input.mouse.y - v.oy) / v.scale + this.cam.y,
    };
  }

  spawnEnemy(type) {
    if (!type) {
      const r = Math.random();
      type = r < 0.45 ? 'wolf' : r < 0.75 ? 'snake' : 'wisp';
    }
    let x = 0;
    let y = 0;
    let tries = 0;
    do {
      x = TT.utils.rand(40, this.world.w - 40);
      y = TT.utils.rand(40, this.world.h - 40);
      tries++;
    } while (TT.utils.dist(x, y, this.player.x, this.player.y) < 260 && tries < 20);
    this.enemies.push(new TT.Enemy(type, x, y));
  }

  update(dt) {
    const input = this.input;
    if (input.wasPressed('KeyM')) TT.audio.toggleMute();

    if (this.state === 'title') {
      this.time += dt;
      if (input.wasPressed('Enter') || input.mousePressed) this.start();
      input.endFrame();
      return;
    }
    if (this.state === 'dead' || this.state === 'victory') {
      if (input.wasPressed('Enter') || input.mousePressed) {
        this.reset();
        this.state = 'playing';
      }
      input.endFrame();
      return;
    }
    if (input.wasPressed('Escape') || input.wasPressed('KeyP')) {
      this.state = this.state === 'paused' ? 'playing' : 'paused';
      input.endFrame();
      return;
    }
    if (this.state === 'paused') {
      input.endFrame();
      return;
    }
    if (this.hitstop > 0) {
      this.hitstop -= dt;
      return;
    }

    this.time += dt;
    this.player.update(dt, this);
    for (const e of this.enemies) e.update(dt, this);
    this.enemies = this.enemies.filter((e) => !e.dead);
    for (const p of this.projectiles) p.update(dt, this);
    this.projectiles = this.projectiles.filter((p) => !p.dead);
    for (const p of this.pickups) p.update(dt, this);
    this.pickups = this.pickups.filter((p) => !p.dead);
    this.updateHerbs(dt);
    this.updateEffects(dt);

    this.spawnTimer -= dt;
    if (this.spawnTimer <= 0) {
      this.spawnTimer = 3.5;
      if (this.enemies.length < TT.CONFIG.MAX_ENEMIES) this.spawnEnemy();
    }

    if (this.banner) {
      this.banner.t -= dt;
      if (this.banner.t <= 0) this.banner = null;
    }
    this.shakeAmt = Math.max(0, this.shakeAmt - dt * 12);
    this.updateCamera(dt);
    input.endFrame();
  }

  updateHerbs(dt) {
    const p = this.player;
    for (const h of this.world.herbs) {
      if (!h.active) {
        h.timer -= dt;
        if (h.timer <= 0) h.active = true;
        continue;
      }
      if (TT.utils.dist(h.x, h.y, p.x, p.y) < p.r + 6) {
        h.active = false;
        h.timer = 45;
        p.hp = Math.min(p.maxHp, p.hp + 15);
        this.addText(h.x, h.y - 8, '+15', '#7fc8a0');
        TT.audio.pickup();
      }
    }
  }

  updateCamera(dt) {
    const p = this.player;
    const tx = TT.utils.clamp(p.x - TT.CONFIG.VIEW_W / 2, 0, this.world.w - TT.CONFIG.VIEW_W);
    const ty = TT.utils.clamp(p.y - TT.CONFIG.VIEW_H / 2, 0, this.world.h - TT.CONFIG.VIEW_H);
    const k = 1 - Math.pow(0.001, dt);
    this.cam.x = TT.utils.lerp(this.cam.x, tx, k);
    this.cam.y = TT.utils.lerp(this.cam.y, ty, k);
  }

  playerAttack() {
    const p = this.player;
    if (p.attackCd > 0) return;
    p.attackCd = TT.CONFIG.ATTACK_CD;
    TT.audio.swing();
    const aim = p.aim;
    const angle = Math.atan2(aim.y, aim.x);
    this.addEffect({
      kind: 'slash', x: p.x + aim.x * 10, y: p.y + aim.y * 10, angle, t: 0, life: 0.15,
    });
    let hitAny = false;
    let anyCrit = false;
    for (const e of this.enemies) {
      if (e.dead) continue;
      const d = TT.utils.dist(p.x, p.y, e.x, e.y);
      if (d > TT.CONFIG.ATTACK_RANGE + e.r) continue;
      const a = Math.atan2(e.y - p.y, e.x - p.x);
      if (Math.abs(TT.utils.angleDiff(a, angle)) > TT.CONFIG.ATTACK_ARC / 2) continue;
      const crit = Math.random() < 0.1;
      anyCrit = anyCrit || crit;
      e.hurt((10 + p.realm * 3) * (crit ? 2 : 1), this, crit);
      const kb = TT.utils.norm(e.x - p.x, e.y - p.y);
      e.knockback.x = kb.x * 120;
      e.knockback.y = kb.y * 120;
      hitAny = true;
    }
    if (hitAny) {
      this.hitstop = Math.max(this.hitstop, 0.05);
      this.shake(2);
      if (anyCrit) TT.audio.crit();
      else TT.audio.hit();
    }
  }

  castSkill(i) {
    const p = this.player;
    const skill = TT.SKILLS[i];
    if (p.skillCds[i] > 0) return;
    if (p.mp < skill.mp) {
      TT.audio.deny();
      this.addText(p.x, p.y - 16, 'Không đủ linh lực', '#7fa8e8');
      return;
    }
    p.mp -= skill.mp;
    p.skillCds[i] = skill.cooldown;
    const aim = p.aim;
    const angle = Math.atan2(aim.y, aim.x);

    if (skill.id === 'van_kiem') {
      for (let k = -1; k <= 1; k++) {
        const a = angle + k * 0.2;
        this.projectiles.push(new TT.Projectile({
          x: p.x,
          y: p.y,
          vx: Math.cos(a) * 280,
          vy: Math.sin(a) * 280,
          r: 4,
          damage: 8 + p.realm * 2,
          friendly: true,
          kind: 'sword',
          life: 1.2,
        }));
      }
      TT.audio.shoot();
    } else if (skill.id === 'hoa_cau') {
      this.projectiles.push(new TT.Projectile({
        x: p.x,
        y: p.y,
        vx: aim.x * 190,
        vy: aim.y * 190,
        r: 5,
        damage: 10,
        friendly: true,
        kind: 'fire',
        life: 1.4,
        explodeRadius: 34,
        explodeDamage: 24 + p.realm * 4,
      }));
      TT.audio.shoot();
    } else if (skill.id === 'kim_chung') {
      p.shieldHp = 25 + p.realm * 10;
      p.shieldTime = 5;
      TT.audio.shield();
      this.addText(p.x, p.y - 16, 'Kim Chung Tráo!', '#7fc8a0');
    } else if (skill.id === 'loi_phat') {
      const point = this.input.mouse.active
        ? this.mouseWorld
        : { x: p.x + aim.x * 70, y: p.y + aim.y * 70 };
      const candidates = this.enemies
        .filter((e) => !e.dead && TT.utils.dist(e.x, e.y, point.x, point.y) < 90)
        .sort((a, b) => TT.utils.dist(a.x, a.y, point.x, point.y) - TT.utils.dist(b.x, b.y, point.x, point.y))
        .slice(0, 3);
      if (candidates.length === 0) candidates.push({ x: point.x, y: point.y });
      for (const e of candidates) {
        this.addEffect({
          kind: 'lightning', x: e.x, y: e.y, t: 0, struck: false,
          damage: 35 + p.realm * 5, radius: 20,
        });
      }
    }
  }

  spawnEnemyProjectile(e, dir) {
    this.projectiles.push(new TT.Projectile({
      x: e.x,
      y: e.y,
      vx: dir.x * 110,
      vy: dir.y * 110,
      r: 4,
      damage: e.def.damage,
      friendly: false,
      kind: 'enemyFire',
      life: 3,
    }));
    TT.audio.shoot();
  }

  eliteSlam(e) {
    this.addEffect({
      kind: 'slam', x: e.x, y: e.y, t: 0, struck: false,
      damage: e.def.damage, radius: 34,
    });
  }

  eliteBurst(e) {
    const n = 8;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + this.time;
      this.projectiles.push(new TT.Projectile({
        x: e.x,
        y: e.y,
        vx: Math.cos(a) * 90,
        vy: Math.sin(a) * 90,
        r: 4,
        damage: 10,
        friendly: false,
        kind: 'enemyFire',
        life: 3,
      }));
    }
    TT.audio.shoot();
  }

  explode(x, y, radius, damage, friendly) {
    this.addEffect({ kind: 'explosion', x, y, t: 0, life: 0.4, radius });
    this.shake(3);
    TT.audio.explosion();
    if (friendly) {
      for (const e of this.enemies) {
        if (e.dead) continue;
        if (TT.utils.dist(x, y, e.x, e.y) < radius + e.r) {
          const crit = Math.random() < 0.1;
          e.hurt(damage * (crit ? 2 : 1), this, crit);
        }
      }
    } else {
      const p = this.player;
      if (TT.utils.dist(x, y, p.x, p.y) < radius + p.r) p.hurt(damage, this, x, y);
    }
  }

  gainExp(n) {
    const p = this.player;
    p.exp += n;
    while (p.realm < TT.REALMS.length - 1 && p.exp >= TT.REALMS[p.realm].exp) {
      p.exp -= TT.REALMS[p.realm].exp;
      p.realm++;
      p.maxHp += 12;
      p.maxMp += 6;
      p.hp = Math.min(p.maxHp, p.hp + 30);
      p.mp = p.maxMp;
      this.banner = {
        title: 'ĐỘT PHÁ THÀNH CÔNG',
        sub: 'Cảnh giới: ' + TT.REALMS[p.realm].name,
        t: 3,
      };
      this.addEffect({ kind: 'ring', x: p.x, y: p.y, t: 0, life: 0.9 });
      this.addEffect({ kind: 'flash', x: 0, y: 0, t: 0, life: 0.4, color: '#fff0c0' });
      TT.audio.levelup();
      if (p.realm >= TT.REALMS.length - 1) this.state = 'victory';
    }
  }

  onPlayerDeath() {
    this.state = 'dead';
    this.addEffect({ kind: 'flash', x: 0, y: 0, t: 0, life: 0.6, color: '#c94f4f' });
  }

  shake(n) {
    this.shakeAmt = Math.max(this.shakeAmt, n);
  }

  addEffect(e) {
    if (!e.life) {
      e.life = { spark: 0.35, lightning: 0.6, slam: 0.5 }[e.kind] || 0.5;
    }
    this.effects.push(e);
  }

  addText(x, y, text, color, big) {
    this.effects.push({ kind: 'text', x, y, text, color, big: !!big, t: 0, life: 0.8 });
  }

  updateEffects(dt) {
    const p = this.player;
    for (const e of this.effects) {
      e.t += dt;
      if (e.kind === 'text') e.y -= 22 * dt;
      if (e.kind === 'lightning' && !e.struck && e.t >= 0.35) {
        e.struck = true;
        TT.audio.lightning();
        this.shake(3);
        for (const en of this.enemies) {
          if (!en.dead && TT.utils.dist(e.x, e.y, en.x, en.y) < e.radius + en.r) {
            en.hurt(e.damage, this, false);
          }
        }
        this.addEffect({ kind: 'spark', x: e.x, y: e.y, color: '#f0d84a', count: 8 });
      }
      if (e.kind === 'slam' && !e.struck && e.t >= 0.35) {
        e.struck = true;
        if (TT.utils.dist(e.x, e.y, p.x, p.y) < e.radius + p.r) {
          p.hurt(e.damage, this, e.x, e.y);
        }
        this.shake(4);
      }
    }
    this.effects = this.effects.filter((e) => e.t < e.life);
  }

  render() {
    const ctx = this.ctx;
    const v = this.view;
    const octx = this.octx;
    const C = TT.CONFIG;
    const w = this.canvas.width;
    const h = this.canvas.height;
    const shakeX = this.shakeAmt ? TT.utils.rand(-this.shakeAmt, this.shakeAmt) : 0;
    const shakeY = this.shakeAmt ? TT.utils.rand(-this.shakeAmt, this.shakeAmt) : 0;
    const camX = TT.utils.clamp(Math.round(this.cam.x + shakeX), 0, this.world.w - C.VIEW_W);
    const camY = TT.utils.clamp(Math.round(this.cam.y + shakeY), 0, this.world.h - C.VIEW_H);

    this.world.drawGround(octx, camX, camY);
    octx.save();
    octx.translate(-camX, -camY);

    const drawables = [];
    for (const p of this.world.props) {
      if (p.x < camX - 40 || p.x > camX + C.VIEW_W + 40 || p.y < camY - 60 || p.y > camY + C.VIEW_H + 60) continue;
      drawables.push({ y: p.y, obj: p, kind: 'prop' });
    }
    for (const hr of this.world.herbs) {
      if (!hr.active) continue;
      if (hr.x < camX - 20 || hr.x > camX + C.VIEW_W + 20 || hr.y < camY - 20 || hr.y > camY + C.VIEW_H + 20) continue;
      drawables.push({ y: hr.y, obj: hr, kind: 'herb' });
    }
    for (const e of this.enemies) {
      drawables.push({ y: e.y + e.r, obj: e, kind: 'enemy' });
    }
    const p = this.player;
    drawables.push({ y: p.y + p.r, obj: p, kind: 'player' });
    drawables.sort((a, b) => a.y - b.y);
    for (const d of drawables) {
      if (d.kind === 'prop') {
        const img = TT.Sprites.list[d.obj.kind];
        octx.drawImage(img, Math.round(d.obj.x - img.width / 2), Math.round(d.obj.y - img.height));
      } else if (d.kind === 'herb') {
        const spr = TT.Sprites.list.herb;
        const img = spr.frames[Math.floor(this.time * 3) % spr.frames.length];
        octx.drawImage(img, Math.round(d.obj.x - img.width / 2), Math.round(d.obj.y - img.height));
      } else {
        d.obj.draw(octx);
      }
    }

    for (const pk of this.pickups) pk.draw(octx);
    for (const pr of this.projectiles) pr.draw(octx);
    this.drawEffects(octx, camX, camY);
    octx.restore();

    ctx.fillStyle = '#07070d';
    ctx.fillRect(0, 0, w, h);
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(this.off, 0, 0, C.VIEW_W, C.VIEW_H, v.ox, v.oy, C.VIEW_W * v.scale, C.VIEW_H * v.scale);

    if (this.state === 'title') {
      TT.UI.drawTitle(ctx, this, w, h);
    } else {
      TT.UI.drawHUD(ctx, this, w, h);
      if (this.state === 'paused') TT.UI.drawPause(ctx, this, w, h);
      if (this.state === 'dead') TT.UI.drawDead(ctx, this, w, h);
      if (this.state === 'victory') TT.UI.drawVictory(ctx, this, w, h);
    }
  }

  drawEffects(ctx, camX, camY) {
    const C = TT.CONFIG;
    for (const e of this.effects) {
      const k = e.t / e.life;
      if (e.kind === 'slash') {
        ctx.strokeStyle = 'rgba(232,248,255,' + (1 - k) + ')';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(e.x, e.y, 20, e.angle - 0.5, e.angle + 0.5);
        ctx.stroke();
      } else if (e.kind === 'spark') {
        ctx.fillStyle = e.color;
        ctx.globalAlpha = 1 - k;
        for (let i = 0; i < e.count; i++) {
          const a = (i / e.count) * Math.PI * 2 + e.x;
          const d = k * 16;
          ctx.fillRect(e.x + Math.cos(a) * d, e.y + Math.sin(a) * d, 2, 2);
        }
        ctx.globalAlpha = 1;
      } else if (e.kind === 'explosion') {
        const r = e.radius * k;
        ctx.fillStyle = 'rgba(255,216,106,' + (0.4 * (1 - k)) + ')';
        ctx.beginPath();
        ctx.arc(e.x, e.y, r * 0.7, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = 'rgba(255,168,56,' + (1 - k) + ')';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(e.x, e.y, r, 0, Math.PI * 2);
        ctx.stroke();
      } else if (e.kind === 'ring') {
        ctx.strokeStyle = 'rgba(232,200,106,' + (1 - k) + ')';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(e.x, e.y, 10 + k * 40, 0, Math.PI * 2);
        ctx.stroke();
      } else if (e.kind === 'flash') {
        ctx.globalAlpha = 0.5 * (1 - k);
        ctx.fillStyle = e.color;
        ctx.fillRect(camX, camY, C.VIEW_W, C.VIEW_H);
        ctx.globalAlpha = 1;
      } else if (e.kind === 'text') {
        ctx.font = 'bold ' + (e.big ? 10 : 8) + 'px monospace';
        ctx.textAlign = 'center';
        ctx.globalAlpha = 1 - k;
        ctx.fillStyle = '#000000';
        ctx.fillText(e.text, e.x + 1, e.y + 1);
        ctx.fillStyle = e.color;
        ctx.fillText(e.text, e.x, e.y);
        ctx.globalAlpha = 1;
      } else if (e.kind === 'lightning') {
        if (!e.struck) {
          ctx.strokeStyle = 'rgba(240,216,74,' + (0.4 + 0.4 * Math.sin(e.t * 30)) + ')';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.arc(e.x, e.y, e.radius * (1 - (e.t / 0.35) * 0.5), 0, Math.PI * 2);
          ctx.stroke();
        } else {
          const bt = (e.t - 0.35) / 0.25;
          if (bt <= 1) {
            ctx.strokeStyle = 'rgba(240,248,255,' + (1 - bt) + ')';
            ctx.lineWidth = 2;
            ctx.beginPath();
            let xx = e.x + 6;
            let yy = e.y - 120;
            ctx.moveTo(xx, yy);
            while (yy < e.y) {
              yy += 12;
              xx = e.x + TT.utils.rand(-6, 6);
              ctx.lineTo(xx, yy);
            }
            ctx.stroke();
            ctx.fillStyle = 'rgba(240,248,255,' + (1 - bt) + ')';
            ctx.beginPath();
            ctx.arc(e.x, e.y, e.radius * 0.6, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      } else if (e.kind === 'slam') {
        if (!e.struck) {
          ctx.fillStyle = 'rgba(201,79,79,0.25)';
          ctx.beginPath();
          ctx.arc(e.x, e.y, e.radius, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.strokeStyle = 'rgba(201,79,79,' + (1 - k) + ')';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(e.x, e.y, e.radius * k, 0, Math.PI * 2);
          ctx.stroke();
        }
      } else if (e.kind === 'afterimage') {
        const img = TT.Sprites.list.player.frames[e.frame];
        ctx.globalAlpha = 0.35 * (1 - k);
        ctx.drawImage(img, e.x - img.width / 2, e.y + 6 - img.height);
        ctx.globalAlpha = 1;
      }
    }
  }
};
