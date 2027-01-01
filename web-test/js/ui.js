window.TT = window.TT || {};

TT.UI = {
  bar(ctx, x, y, w, h, ratio, color, bg) {
    ctx.fillStyle = bg;
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = color;
    ctx.fillRect(x, y, w * TT.utils.clamp(ratio, 0, 1), h);
    ctx.strokeStyle = 'rgba(0,0,0,0.6)';
    ctx.lineWidth = 1;
    ctx.strokeRect(x - 0.5, y - 0.5, w + 1, h + 1);
  },

  text(ctx, str, x, y, size, color, align, serif) {
    ctx.font = 'bold ' + size + 'px ' + (serif ? '"Times New Roman", serif' : '"Segoe UI", Arial, sans-serif');
    ctx.textAlign = align || 'left';
    ctx.fillStyle = 'rgba(0,0,0,0.7)';
    ctx.fillText(str, x + 1, y + 1);
    ctx.fillStyle = color;
    ctx.fillText(str, x, y);
  },

  formatTime(t) {
    const m = Math.floor(t / 60);
    const s = Math.floor(t % 60);
    return m + ':' + String(s).padStart(2, '0');
  },

  drawHUD(ctx, game, w, h) {
    const C = TT.COLORS;
    const p = game.player;
    const realm = TT.REALMS[p.realm];
    this.text(ctx, 'Cảnh giới: ' + realm.name, 14, 24, 16, C.gold, 'left', true);
    this.bar(ctx, 14, 32, 180, 12, p.hp / p.maxHp, C.hp, C.hpBg);
    this.text(ctx, Math.ceil(p.hp) + ' / ' + p.maxHp, 104, 42, 10, '#ffffff', 'center');
    this.bar(ctx, 14, 48, 180, 10, p.mp / p.maxMp, C.mp, C.mpBg);
    this.text(ctx, Math.floor(p.mp) + ' / ' + p.maxMp, 104, 57, 9, '#ffffff', 'center');
    const need = realm.exp === Infinity ? 1 : realm.exp;
    this.bar(ctx, 14, 62, 180, 6, p.exp / need, C.exp, C.expBg);
    this.text(ctx, 'Tu vi: ' + Math.floor(p.exp) + (need === 1 ? '' : ' / ' + need), 14, 82, 11, C.exp);

    const rx = w - 14;
    this.text(ctx, 'Linh thạch: ' + game.stones, rx, 24, 15, C.gold, 'right');
    this.text(ctx, 'Đã diệt: ' + game.kills, rx, 44, 13, C.text, 'right');
    this.text(ctx, 'Thời gian: ' + this.formatTime(game.time), rx, 62, 13, C.text, 'right');

    const box = 40;
    const gap = 8;
    const total = 4 * box + 3 * gap;
    const x0 = w / 2 - total / 2;
    const y0 = h - box - 14;
    const icons = ['iconVanKiem', 'iconHoaCau', 'iconKimChung', 'iconLoiPhat'];
    for (let i = 0; i < 4; i++) {
      const skill = TT.SKILLS[i];
      const x = x0 + i * (box + gap);
      ctx.fillStyle = 'rgba(10,10,18,0.85)';
      ctx.fillRect(x, y0, box, box);
      ctx.strokeStyle = p.mp >= skill.mp ? 'rgba(232,200,106,0.8)' : 'rgba(120,60,60,0.8)';
      ctx.strokeRect(x + 0.5, y0 + 0.5, box - 1, box - 1);
      ctx.drawImage(TT.Sprites.list[icons[i]], x + 4, y0 + 4, 32, 32);
      const cd = p.skillCds[i];
      if (cd > 0) {
        const ratio = cd / skill.cooldown;
        ctx.fillStyle = 'rgba(0,0,0,0.6)';
        ctx.beginPath();
        ctx.moveTo(x + box / 2, y0 + box / 2);
        ctx.arc(x + box / 2, y0 + box / 2, box, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * ratio);
        ctx.closePath();
        ctx.fill();
        this.text(ctx, cd.toFixed(1), x + box / 2, y0 + box / 2 + 4, 12, '#ffffff', 'center');
      }
      this.text(ctx, skill.key, x + 4, y0 + 12, 11, C.gold, 'left');
      this.text(ctx, String(skill.mp), x + box - 4, y0 + box - 4, 10, p.mp >= skill.mp ? '#7fa8e8' : '#c96a6a', 'right');
    }

    this.text(ctx, 'WASD di chuyển | J/chuột công kích | Space ngự phong | 1-4 công pháp | Esc tạm dừng | M tắt tiếng',
      14, h - 12, 11, 'rgba(232,228,216,0.55)');

    const elite = game.elite;
    if (game.eliteEngaged && elite && !elite.dead) {
      const bw = 300;
      const bx = w / 2 - bw / 2;
      this.text(ctx, elite.def.name, w / 2, 26, 16, C.danger, 'center', true);
      this.bar(ctx, bx, 34, bw, 10, elite.hp / elite.maxHp, C.danger, '#2a1414');
    }

    if (game.banner) {
      const b = game.banner;
      const alpha = Math.min(1, b.t);
      ctx.globalAlpha = alpha;
      this.text(ctx, b.title, w / 2, h * 0.3, 34, C.gold, 'center', true);
      this.text(ctx, b.sub, w / 2, h * 0.3 + 28, 17, C.text, 'center', true);
      ctx.globalAlpha = 1;
    }
  },

  drawTitle(ctx, game, w, h) {
    ctx.fillStyle = 'rgba(7,7,13,0.88)';
    ctx.fillRect(0, 0, w, h);
    this.text(ctx, 'TU TIÊN', w / 2, h * 0.28, 64, TT.COLORS.gold, 'center', true);
    this.text(ctx, 'K H Ở I   N G U Y Ê N', w / 2, h * 0.28 + 40, 24, TT.COLORS.jade, 'center', true);
    this.text(ctx, 'Bản test web — Đại náo Thanh Vân Sơn', w / 2, h * 0.28 + 72, 15, TT.COLORS.text, 'center');

    const blink = 0.55 + 0.45 * Math.sin(game.time * 4 + performance.now() / 300);
    ctx.globalAlpha = blink;
    this.text(ctx, 'Nhấn ENTER hoặc click để bắt đầu', w / 2, h * 0.55, 20, '#ffffff', 'center');
    ctx.globalAlpha = 1;

    const lines = [
      'WASD / mũi tên: di chuyển',
      'J hoặc chuột trái: vung kiếm',
      'Space / Shift: ngự phong lướt (né đòn)',
      '1: Vạn Kiếm Quy Tông   2: Hỏa Cầu Thuật',
      '3: Kim Chung Tráo   4: Lôi Phạt',
      'Nhặt linh khí để tăng tu vi, đột phá cảnh giới',
      'Esc: tạm dừng   M: tắt tiếng',
    ];
    lines.forEach((line, i) => {
      this.text(ctx, line, w / 2, h * 0.66 + i * 22, 14, 'rgba(232,228,216,0.85)', 'center');
    });
    this.text(ctx, 'Dựa theo Master Prompt: Tu Tiên Pixel Art', w / 2, h - 20, 12, 'rgba(232,228,216,0.4)', 'center');
  },

  drawPause(ctx, game, w, h) {
    ctx.fillStyle = 'rgba(0,0,0,0.6)';
    ctx.fillRect(0, 0, w, h);
    this.text(ctx, 'TẠM DỪNG', w / 2, h / 2 - 10, 40, TT.COLORS.gold, 'center', true);
    this.text(ctx, 'Nhấn Esc để tiếp tục', w / 2, h / 2 + 30, 16, TT.COLORS.text, 'center');
  },

  stats(ctx, game, w, h, y0) {
    const p = game.player;
    const lines = [
      'Cảnh giới đạt: ' + TT.REALMS[p.realm].name,
      'Quái đã diệt: ' + game.kills,
      'Linh thạch: ' + game.stones,
      'Thời gian: ' + this.formatTime(game.time),
    ];
    lines.forEach((line, i) => {
      this.text(ctx, line, w / 2, y0 + i * 26, 17, TT.COLORS.text, 'center');
    });
  },

  drawDead(ctx, game, w, h) {
    ctx.fillStyle = 'rgba(30,0,0,0.78)';
    ctx.fillRect(0, 0, w, h);
    this.text(ctx, 'ĐẠO TÂM VỠ', w / 2, h * 0.3, 52, TT.COLORS.danger, 'center', true);
    this.text(ctx, 'Tọa hóa... hồn đăng lụi tắt', w / 2, h * 0.3 + 36, 17, TT.COLORS.text, 'center', true);
    this.stats(ctx, game, w, h, h * 0.5);
    this.text(ctx, 'Nhấn ENTER để Luân Hồi (chơi lại)', w / 2, h * 0.82, 18, '#ffffff', 'center');
  },

  drawVictory(ctx, game, w, h) {
    ctx.fillStyle = 'rgba(30,24,8,0.85)';
    ctx.fillRect(0, 0, w, h);
    this.text(ctx, 'PHI THĂNG TIÊN GIỚI', w / 2, h * 0.3, 46, TT.COLORS.gold, 'center', true);
    this.text(ctx, 'Độ kiếp thành công — Đạo tâm bất diệt', w / 2, h * 0.3 + 36, 17, TT.COLORS.jade, 'center', true);
    this.stats(ctx, game, w, h, h * 0.5);
    this.text(ctx, 'Nhấn ENTER để bắt đầu đạo trình mới', w / 2, h * 0.82, 18, '#ffffff', 'center');
  },
};
