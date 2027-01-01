window.TT = window.TT || {};

TT.World = class {
  constructor() {
    this.w = TT.CONFIG.MAP_W;
    this.h = TT.CONFIG.MAP_H;
    this.props = [];
    this.herbs = [];
    this.ground = document.createElement('canvas');
    this.ground.width = this.w;
    this.ground.height = this.h;
    this.generate();
  }

  generate() {
    const g = this.ground.getContext('2d');
    g.imageSmoothingEnabled = false;
    const T = TT.CONFIG.TILE;
    const cols = this.w / T;
    const rows = this.h / T;
    const grasses = ['#3f6b46', '#3a6340', '#447348', '#39603f'];
    for (let ty = 0; ty < rows; ty++) {
      for (let tx = 0; tx < cols; tx++) {
        g.fillStyle = TT.utils.pick(grasses);
        g.fillRect(tx * T, ty * T, T, T);
      }
    }
    for (let i = 0; i < 900; i++) {
      g.fillStyle = Math.random() < 0.5 ? '#35593c' : '#4a7a4e';
      g.fillRect(Math.random() * this.w, Math.random() * this.h, 2, 2);
    }
    for (let x = 0; x < this.w; x += 4) {
      const y = this.h * 0.55 + Math.sin(x / 180) * 60;
      g.fillStyle = '#8a7a58';
      g.fillRect(x, y - 12, 4, 24);
      g.fillStyle = '#7a6a4a';
      g.fillRect(x, y - 12, 4, 2);
      g.fillRect(x, y + 10, 4, 2);
    }
    const pond = { x: this.w * 0.76, y: this.h * 0.28, rx: 130, ry: 85 };
    this.pond = pond;
    g.fillStyle = '#3f7390';
    g.beginPath();
    g.ellipse(pond.x, pond.y, pond.rx + 6, pond.ry + 6, 0, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = '#2f5d7c';
    g.beginPath();
    g.ellipse(pond.x, pond.y, pond.rx, pond.ry, 0, 0, Math.PI * 2);
    g.fill();

    const clearOf = (x, y) => {
      if (TT.utils.dist(x, y, this.w / 2, this.h / 2) < 130) return false;
      const pd = Math.hypot((x - pond.x) / (pond.rx + 20), (y - pond.y) / (pond.ry + 20));
      return pd >= 1;
    };
    for (let i = 0; i < 110; i++) {
      const x = TT.utils.rand(20, this.w - 20);
      const y = TT.utils.rand(30, this.h - 10);
      if (!clearOf(x, y)) continue;
      this.props.push({
        kind: Math.random() < 0.5 ? 'bamboo' : 'bamboo2',
        x,
        y,
        solid: { ox: -4, oy: -6, w: 8, h: 6 },
      });
    }
    for (let i = 0; i < 45; i++) {
      const x = TT.utils.rand(20, this.w - 20);
      const y = TT.utils.rand(20, this.h - 10);
      if (!clearOf(x, y)) continue;
      this.props.push({ kind: 'rock', x, y, solid: { ox: -5, oy: -7, w: 10, h: 7 } });
    }
    for (let i = 0; i < 14; i++) {
      const x = TT.utils.rand(40, this.w - 40);
      const y = TT.utils.rand(40, this.h - 40);
      if (!clearOf(x, y)) continue;
      this.herbs.push({ x, y, active: true, timer: 0 });
    }
  }

  collideCircle(e) {
    e.x = TT.utils.clamp(e.x, e.r, this.w - e.r);
    e.y = TT.utils.clamp(e.y, e.r, this.h - e.r);
    for (const p of this.props) {
      if (Math.abs(p.x - e.x) > 30 || Math.abs(p.y - e.y) > 30) continue;
      const s = p.solid;
      const res = TT.utils.resolveCircleRect(e.x, e.y, e.r, p.x + s.ox, p.y + s.oy, s.w, s.h);
      if (res) {
        e.x = res.x;
        e.y = res.y;
      }
    }
  }

  drawGround(ctx, camX, camY) {
    ctx.drawImage(
      this.ground,
      camX, camY, TT.CONFIG.VIEW_W, TT.CONFIG.VIEW_H,
      0, 0, TT.CONFIG.VIEW_W, TT.CONFIG.VIEW_H,
    );
  }
};
