window.TT = window.TT || {};

TT.Player = class {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.r = 6;
    this.maxHp = 100;
    this.hp = 100;
    this.maxMp = 50;
    this.mp = 50;
    this.exp = 0;
    this.realm = 0;
    this.speed = TT.CONFIG.PLAYER_SPEED;
    this.facing = { x: 1, y: 0 };
    this.aim = { x: 1, y: 0 };
    this.faceLeft = false;
    this.moving = false;
    this.animTime = 0;
    this.attackCd = 0;
    this.dashCd = 0;
    this.dashTime = 0;
    this.dashDir = { x: 1, y: 0 };
    this.iframes = 0;
    this.flash = 0;
    this.shieldHp = 0;
    this.shieldTime = 0;
    this.skillCds = [0, 0, 0, 0];
    this.knockback = { x: 0, y: 0 };
  }

  get dashing() {
    return this.dashTime > 0;
  }

  update(dt, game) {
    const input = game.input;
    const C = TT.CONFIG;
    this.attackCd = Math.max(0, this.attackCd - dt);
    this.dashCd = Math.max(0, this.dashCd - dt);
    this.iframes = Math.max(0, this.iframes - dt);
    this.flash = Math.max(0, this.flash - dt);
    this.shieldTime = Math.max(0, this.shieldTime - dt);
    if (this.shieldTime <= 0) this.shieldHp = 0;
    for (let i = 0; i < this.skillCds.length; i++) {
      this.skillCds[i] = Math.max(0, this.skillCds[i] - dt);
    }
    this.mp = Math.min(this.maxMp, this.mp + C.MP_REGEN * dt);

    let dx = 0;
    let dy = 0;
    if (input.keys.has('KeyA') || input.keys.has('ArrowLeft')) dx -= 1;
    if (input.keys.has('KeyD') || input.keys.has('ArrowRight')) dx += 1;
    if (input.keys.has('KeyW') || input.keys.has('ArrowUp')) dy -= 1;
    if (input.keys.has('KeyS') || input.keys.has('ArrowDown')) dy += 1;
    const dir = TT.utils.norm(dx, dy);
    this.moving = dx !== 0 || dy !== 0;
    this.animTime += dt * (this.moving ? 1 : 0.4);
    if (this.moving && !this.dashing) this.facing = dir;

    if ((input.wasPressed('Space') || input.wasPressed('ShiftLeft')) && this.dashCd <= 0) {
      this.dashCd = C.DASH_CD;
      this.dashTime = C.DASH_TIME;
      this.iframes = Math.max(this.iframes, C.DASH_TIME + 0.08);
      this.dashDir = this.moving ? dir : this.facing;
      TT.audio.dash();
      this.addAfterimage(game);
    }

    let vx = 0;
    let vy = 0;
    if (this.dashing) {
      this.dashTime -= dt;
      vx = this.dashDir.x * C.DASH_SPEED;
      vy = this.dashDir.y * C.DASH_SPEED;
      if (Math.random() < 0.6) this.addAfterimage(game);
    } else {
      vx = dir.x * this.speed;
      vy = dir.y * this.speed;
    }
    vx += this.knockback.x;
    vy += this.knockback.y;
    this.knockback.x *= Math.pow(0.001, dt);
    this.knockback.y *= Math.pow(0.001, dt);

    this.x += vx * dt;
    this.y += vy * dt;
    game.world.collideCircle(this);

    if (input.mouse.active) {
      const m = game.mouseWorld;
      this.aim = TT.utils.norm(m.x - this.x, m.y - this.y);
    } else {
      this.aim = this.facing;
    }
    if (Math.abs(this.aim.x) > 0.25) this.faceLeft = this.aim.x < 0;

    if (input.wasPressed('KeyJ') || input.mouse.down) game.playerAttack();
    for (let i = 0; i < 4; i++) {
      if (input.wasPressed('Digit' + (i + 1))) game.castSkill(i);
    }
  }

  addAfterimage(game) {
    const frame = this.moving || this.dashing ? 1 + (Math.floor(this.animTime * 10) % 4) : 0;
    game.addEffect({
      kind: 'afterimage', x: this.x, y: this.y, t: 0, life: 0.25, frame,
    });
  }

  hurt(dmg, game, sx, sy) {
    if (this.iframes > 0 || this.dashing) return false;
    if (this.shieldHp > 0) {
      const absorbed = Math.min(this.shieldHp, dmg);
      this.shieldHp -= absorbed;
      dmg -= absorbed;
      game.addEffect({ kind: 'spark', x: this.x, y: this.y, color: '#7fc8a0', count: 5 });
      TT.audio.shield();
      if (dmg <= 0) {
        this.iframes = 0.3;
        return true;
      }
    }
    this.hp -= dmg;
    this.iframes = 0.7;
    this.flash = 0.15;
    const away = TT.utils.norm(this.x - sx, this.y - sy);
    this.knockback.x = away.x * 160;
    this.knockback.y = away.y * 160;
    game.addText(this.x, this.y - 12, '-' + Math.round(dmg), '#e05a4f');
    game.shake(4);
    TT.audio.hurt();
    if (this.hp <= 0) {
      this.hp = 0;
      game.onPlayerDeath();
    }
    return true;
  }

  draw(ctx) {
    if (this.iframes > 0 && this.flash <= 0 && Math.floor(this.iframes * 20) % 2 === 0) return;
    const L = TT.Sprites.list;
    const moving = this.moving || this.dashing;
    const frame = moving ? 1 + (Math.floor(this.animTime * 10) % 4) : 0;
    const img = this.flash > 0 ? L.player.white[frame] : L.player.frames[frame];
    const dx = this.x - img.width / 2;
    const dy = this.y + this.r - img.height;
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    ctx.beginPath();
    ctx.ellipse(this.x, this.y + this.r - 1, this.r + 2, 3, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.save();
    if (this.faceLeft) {
      ctx.translate(dx + img.width, dy);
      ctx.scale(-1, 1);
      ctx.drawImage(img, 0, 0);
    } else {
      ctx.drawImage(img, dx, dy);
    }
    ctx.restore();
    if (this.shieldHp > 0) {
      ctx.strokeStyle = 'rgba(127,200,160,' + (0.5 + 0.3 * Math.sin(this.animTime * 6)) + ')';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.r + 5, 0, Math.PI * 2);
      ctx.stroke();
    }
  }
};

TT.Enemy = class {
  constructor(type, x, y) {
    const t = TT.ENEMY_TYPES[type];
    this.type = type;
    this.def = t;
    this.x = x;
    this.y = y;
    this.r = t.radius;
    this.hp = t.hp;
    this.maxHp = t.hp;
    this.attackCd = TT.utils.rand(0, t.attackCd);
    this.specialCd = 3;
    this.animTime = Math.random() * 10;
    this.flash = 0;
    this.knockback = { x: 0, y: 0 };
    this.aggro = false;
    this.dead = false;
    this.faceLeft = false;
    this.wanderTime = 0;
    this.wanderDir = { x: 0, y: 0 };
    this.wandering = false;
  }

  update(dt, game) {
    const p = game.player;
    const d = TT.utils.dist(this.x, this.y, p.x, p.y);
    this.animTime += dt;
    this.flash = Math.max(0, this.flash - dt);
    this.attackCd -= dt;
    this.specialCd -= dt;
    if (d < this.def.aggro) this.aggro = true;
    if (this.aggro && d > this.def.aggro * 1.6) this.aggro = false;
    if (this.aggro) this.faceLeft = p.x < this.x;

    let vx = 0;
    let vy = 0;
    const toP = TT.utils.norm(p.x - this.x, p.y - this.y);
    const beh = this.def.behavior;
    const enraged = this.type === 'elite' && this.hp < this.maxHp * 0.5;

    if (!this.aggro) {
      this.wanderTime -= dt;
      if (this.wanderTime <= 0) {
        this.wanderTime = TT.utils.rand(1, 3);
        const a = Math.random() * Math.PI * 2;
        this.wanderDir = { x: Math.cos(a), y: Math.sin(a) };
        this.wandering = Math.random() < 0.6;
      }
      if (this.wandering) {
        vx = this.wanderDir.x * this.def.speed * 0.3;
        vy = this.wanderDir.y * this.def.speed * 0.3;
      }
    } else if (beh === 'chase') {
      let dir = toP;
      if (this.def.zigzag) {
        const perp = { x: -toP.y, y: toP.x };
        const s = Math.sin(this.animTime * 6) * 0.6;
        dir = TT.utils.norm(toP.x + perp.x * s, toP.y + perp.y * s);
      }
      if (d > this.def.attackRange * 0.8) {
        vx = dir.x * this.def.speed;
        vy = dir.y * this.def.speed;
      }
      if (d < this.def.attackRange + p.r && this.attackCd <= 0) {
        this.attackCd = this.def.attackCd;
        p.hurt(this.def.damage, game, this.x, this.y);
      }
    } else if (beh === 'ranged') {
      if (d < this.def.keepDistance) {
        vx = -toP.x * this.def.speed;
        vy = -toP.y * this.def.speed;
      } else if (d > this.def.attackRange) {
        vx = toP.x * this.def.speed;
        vy = toP.y * this.def.speed;
      }
      if (d < this.def.attackRange && this.attackCd <= 0) {
        this.attackCd = this.def.attackCd;
        game.spawnEnemyProjectile(this, toP);
      }
    } else if (beh === 'elite') {
      const speed = this.def.speed * (enraged ? 1.35 : 1);
      if (d > this.def.attackRange * 0.8) {
        vx = toP.x * speed;
        vy = toP.y * speed;
      }
      if (d < this.def.attackRange + p.r && this.attackCd <= 0) {
        this.attackCd = this.def.attackCd;
        game.eliteSlam(this);
      }
      if (this.specialCd <= 0) {
        this.specialCd = enraged ? 2.5 : 4;
        game.eliteBurst(this);
      }
    }

    vx += this.knockback.x;
    vy += this.knockback.y;
    this.knockback.x *= Math.pow(0.002, dt);
    this.knockback.y *= Math.pow(0.002, dt);
    this.x += vx * dt;
    this.y += vy * dt;
    game.world.collideCircle(this);

    if (this.type === 'elite' && !game.eliteEngaged && d < 220) game.eliteEngaged = true;
  }

  hurt(dmg, game, crit) {
    if (this.dead) return;
    this.hp -= dmg;
    this.flash = 0.12;
    this.aggro = true;
    game.addText(this.x, this.y - this.r - 8, String(Math.round(dmg)), crit ? '#f0d84a' : '#e8e4d8', crit);
    if (this.hp <= 0) {
      this.dead = true;
      this.die(game);
    }
  }

  die(game) {
    game.kills++;
    const n = TT.utils.clamp(Math.round(this.def.exp / 10), 1, 4);
    for (let i = 0; i < n; i++) {
      game.pickups.push(new TT.Pickup('exp', this.x, this.y, Math.max(1, Math.round(this.def.exp / n))));
    }
    const stoneChance = this.type === 'elite' ? 1 : 0.25;
    if (Math.random() < stoneChance) {
      const cnt = this.type === 'elite' ? 15 : TT.utils.randInt(1, 3);
      for (let i = 0; i < cnt; i++) game.pickups.push(new TT.Pickup('stone', this.x, this.y));
    }
    game.addEffect({ kind: 'spark', x: this.x, y: this.y, color: '#c94f4f', count: 10 });
    if (this.type === 'elite') {
      game.eliteEngaged = false;
      game.banner = { title: 'ĐÃ HẠ GỤC YÊU VƯƠNG', sub: 'Thu hoạch yêu đan +150 tu vi', t: 3 };
      game.shake(8);
    }
    TT.audio.hit();
  }

  draw(ctx) {
    const spr = TT.Sprites.list[this.type];
    const frame = Math.floor(this.animTime * (this.aggro ? 8 : 4)) % spr.frames.length;
    const img = this.flash > 0 ? spr.white[frame] : spr.frames[frame];
    const dx = this.x - img.width / 2;
    const dy = this.y + this.r - img.height;
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    ctx.beginPath();
    ctx.ellipse(this.x, this.y + this.r - 1, this.r + 1, 2.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.save();
    if (this.faceLeft) {
      ctx.translate(dx + img.width, dy);
      ctx.scale(-1, 1);
      ctx.drawImage(img, 0, 0);
    } else {
      ctx.drawImage(img, dx, dy);
    }
    ctx.restore();
  }
};

TT.Projectile = class {
  constructor(opts) {
    this.x = 0;
    this.y = 0;
    this.vx = 0;
    this.vy = 0;
    this.r = 3;
    this.damage = 10;
    this.life = 2;
    this.friendly = true;
    this.kind = 'sword';
    this.explodeRadius = 0;
    this.explodeDamage = 0;
    this.dead = false;
    Object.assign(this, opts);
  }

  update(dt, game) {
    this.life -= dt;
    this.x += this.vx * dt;
    this.y += this.vy * dt;
    const outOfMap = this.x < 0 || this.y < 0 || this.x > game.world.w || this.y > game.world.h;
    if (this.life <= 0 || outOfMap) {
      this.dead = true;
      if (this.explodeRadius) game.explode(this.x, this.y, this.explodeRadius, this.explodeDamage, this.friendly);
      return;
    }
    if (this.friendly) {
      for (const e of game.enemies) {
        if (e.dead) continue;
        if (TT.utils.dist(this.x, this.y, e.x, e.y) < this.r + e.r) {
          this.dead = true;
          if (this.explodeRadius) {
            game.explode(this.x, this.y, this.explodeRadius, this.explodeDamage, true);
          } else {
            const crit = Math.random() < 0.1;
            e.hurt(this.damage * (crit ? 2 : 1), game, crit);
            e.knockback.x = this.vx * 0.15;
            e.knockback.y = this.vy * 0.15;
            game.addEffect({ kind: 'spark', x: this.x, y: this.y, color: '#bfe8ff', count: 4 });
            game.hitstop = Math.max(game.hitstop, 0.03);
            TT.audio.hit();
          }
          break;
        }
      }
    } else {
      const p = game.player;
      if (TT.utils.dist(this.x, this.y, p.x, p.y) < this.r + p.r) {
        this.dead = true;
        p.hurt(this.damage, game, this.x - this.vx, this.y - this.vy);
      }
    }
  }

  draw(ctx) {
    const L = TT.Sprites.list;
    const img = this.kind === 'sword' ? L.projSword : this.kind === 'fire' ? L.projFire : L.projEnemyFire;
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(Math.atan2(this.vy, this.vx));
    ctx.drawImage(img, -img.width / 2, -img.height / 2);
    ctx.restore();
  }
};

TT.Pickup = class {
  constructor(kind, x, y, value) {
    this.kind = kind;
    this.x = x + TT.utils.rand(-6, 6);
    this.y = y + TT.utils.rand(-6, 6);
    this.value = value || 1;
    this.t = Math.random() * 5;
    this.dead = false;
  }

  update(dt, game) {
    this.t += dt;
    const p = game.player;
    const d = TT.utils.dist(this.x, this.y, p.x, p.y);
    const magnet = this.kind === 'exp' ? 48 : 36;
    if (d < magnet) {
      const dir = TT.utils.norm(p.x - this.x, p.y - this.y);
      const sp = 140 * (1 - d / magnet) + 40;
      this.x += dir.x * sp * dt;
      this.y += dir.y * sp * dt;
    }
    if (d < p.r + 5) {
      this.dead = true;
      if (this.kind === 'exp') {
        game.gainExp(this.value);
        TT.audio.pickup();
        game.addEffect({ kind: 'spark', x: this.x, y: this.y, color: '#7fe8e0', count: 3 });
      } else {
        game.stones += this.value;
        TT.audio.stone();
      }
    }
  }

  draw(ctx) {
    let img;
    if (this.kind === 'exp') {
      const spr = TT.Sprites.list.orbExp;
      img = spr.frames[Math.floor(this.t * 4) % spr.frames.length];
    } else {
      img = TT.Sprites.list.orbStone;
    }
    ctx.drawImage(img, Math.round(this.x - 3), Math.round(this.y - 3 + Math.sin(this.t * 4)));
  }
};
