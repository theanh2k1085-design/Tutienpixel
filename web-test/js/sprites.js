window.TT = window.TT || {};

TT.Sprites = {
  list: {},

  px(g, x, y, w, h, color) {
    g.fillStyle = color;
    g.fillRect(x, y, w, h);
  },

  make(w, h, draw) {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const g = c.getContext('2d');
    g.imageSmoothingEnabled = false;
    draw(g);
    return c;
  },

  makeWhite(src) {
    const c = document.createElement('canvas');
    c.width = src.width;
    c.height = src.height;
    const g = c.getContext('2d');
    g.drawImage(src, 0, 0);
    g.globalCompositeOperation = 'source-in';
    g.fillStyle = '#ffffff';
    g.fillRect(0, 0, c.width, c.height);
    return c;
  },

  pack(frames) {
    return { frames, white: frames.map((f) => TT.Sprites.makeWhite(f)) };
  },

  drawPlayer(g, frame) {
    const hair = '#20202c';
    const skin = '#f0c8a0';
    const robe = '#3b5dbd';
    const robeDark = '#2c4590';
    const trim = '#e8e4d8';
    const belt = '#8a6a3a';
    const boots = '#2a2a34';
    const bob = frame > 0 && frame % 2 === 1 ? -1 : 0;
    const P = TT.Sprites.px;
    P(g, 2, 5 + bob, 2, 2, '#c8d0dc');
    P(g, 3, 7 + bob, 2, 2, '#c8d0dc');
    P(g, 4, 9 + bob, 2, 2, '#8a6a3a');
    P(g, 4, 2 + bob, 3, 6, hair);
    P(g, 5, 2 + bob, 6, 5, skin);
    P(g, 6, 0 + bob, 4, 2, hair);
    P(g, 6, 1 + bob, 4, 1, '#a83a3a');
    P(g, 9, 4 + bob, 1, 2, hair);
    P(g, 4, 7 + bob, 8, 6, robe);
    P(g, 4, 7 + bob, 8, 1, robeDark);
    P(g, 8, 7 + bob, 2, 4, trim);
    P(g, 4, 12 + bob, 8, 1, belt);
    P(g, 3, 13 + bob, 10, 4, robe);
    P(g, 3, 16 + bob, 10, 1, robeDark);
    P(g, 10, 8 + bob, 3, 4, robe);
    P(g, 11, 11 + bob, 2, 2, skin);
    const legs = [
      [[4, 3], [9, 3]],
      [[3, 3], [10, 2]],
      [[4, 3], [9, 3]],
      [[5, 2], [9, 3]],
      [[3, 2], [10, 3]],
    ][frame];
    legs.forEach((l) => P(g, l[0], 17, l[1], 2, boots));
  },

  drawWolf(g, frame) {
    const P = TT.Sprites.px;
    const grey = '#6b6b76';
    const dark = '#26262e';
    P(g, 1, 4, 3, 2, dark);
    P(g, 3, 4, 9, 5, grey);
    P(g, 3, 4, 9, 1, dark);
    P(g, 4, 8, 7, 1, '#8a8a96');
    P(g, 11, 3, 4, 4, grey);
    P(g, 14, 5, 2, 2, dark);
    P(g, 11, 1, 2, 2, dark);
    P(g, 13, 4, 1, 1, '#e05a4f');
    const legs = frame === 0 ? [[4, 9], [9, 9]] : [[3, 9], [10, 9]];
    legs.forEach((l) => P(g, l[0], l[1], 2, 2, dark));
  },

  drawSnake(g, frame) {
    const P = TT.Sprites.px;
    const green = '#4c8c4a';
    const dark = '#2e5a2e';
    const o = frame === 0 ? 0 : 1;
    P(g, 1, 6 - o, 3, 2, green);
    P(g, 3, 4 + o, 3, 2, green);
    P(g, 5, 5 - o, 3, 2, green);
    P(g, 7, 4 + o, 4, 3, green);
    P(g, 1, 7 - o, 2, 1, dark);
    P(g, 9, 5 + o, 1, 1, '#e8d44a');
    P(g, 11, 6 + o, 1, 1, '#c94f4f');
  },

  drawWisp(g, frame) {
    const P = TT.Sprites.px;
    const o = frame === 0 ? 0 : 1;
    P(g, 3, 1 + o, 4, 2, '#ff9838');
    P(g, 2, 3, 6, 4, '#ff9838');
    P(g, 3, 7, 4, 2, '#e07028');
    P(g, 3, 3, 4, 4, '#ffd86a');
    P(g, 4, 4, 2, 2, '#fff0c0');
  },

  drawElite(g, frame) {
    const P = TT.Sprites.px;
    const body = '#2e2438';
    const dark = '#1c1424';
    const mane = '#4a3a5a';
    P(g, 2, 8, 5, 3, body);
    P(g, 1, 7, 2, 2, mane);
    P(g, 6, 10, 16, 10, body);
    P(g, 6, 10, 16, 2, mane);
    P(g, 12, 14, 3, 3, '#7a2a3a');
    P(g, 18, 8, 7, 7, body);
    P(g, 18, 4, 2, 4, '#c8bca0');
    P(g, 23, 4, 2, 4, '#c8bca0');
    P(g, 21, 11, 2, 2, '#ff4a3a');
    P(g, 24, 14, 3, 2, dark);
    const legs = frame === 0 ? [7, 12, 17, 21] : [6, 13, 16, 22];
    legs.forEach((x) => P(g, x, 20, 3, 7, dark));
  },

  build() {
    const S = TT.Sprites;
    const L = S.list;
    L.player = S.pack([0, 1, 2, 3, 4].map((f) => S.make(16, 20, (g) => S.drawPlayer(g, f))));
    L.wolf = S.pack([0, 1].map((f) => S.make(16, 12, (g) => S.drawWolf(g, f))));
    L.snake = S.pack([0, 1].map((f) => S.make(12, 10, (g) => S.drawSnake(g, f))));
    L.wisp = S.pack([0, 1].map((f) => S.make(10, 10, (g) => S.drawWisp(g, f))));
    L.elite = S.pack([0, 1].map((f) => S.make(28, 28, (g) => S.drawElite(g, f))));

    L.projSword = S.make(12, 6, (g) => {
      const P = S.px;
      P(g, 0, 2, 10, 2, '#bfe8ff');
      P(g, 2, 1, 8, 1, '#e8f8ff');
      P(g, 2, 4, 8, 1, '#7fc8e8');
      P(g, 10, 2, 2, 2, '#ffffff');
    });
    L.projFire = S.make(8, 8, (g) => {
      const P = S.px;
      P(g, 3, 0, 2, 8, '#ff9838');
      P(g, 2, 2, 4, 4, '#ff9838');
      P(g, 3, 2, 2, 4, '#ffd86a');
      P(g, 3, 3, 2, 2, '#fff0c0');
    });
    L.projEnemyFire = S.make(8, 8, (g) => {
      const P = S.px;
      P(g, 3, 0, 2, 8, '#c94f8a');
      P(g, 2, 2, 4, 4, '#c94f8a');
      P(g, 3, 2, 2, 4, '#f0a0c0');
    });

    L.orbExp = S.pack([0, 1].map((f) => S.make(6, 6, (g) => {
      const P = S.px;
      P(g, 2, 0, 2, 6, '#7fe8e0');
      P(g, 1, 1, 4, 4, '#7fe8e0');
      P(g, 2, 2, 2, 2, f === 0 ? '#e0fffa' : '#bff4ee');
    })));
    L.orbStone = S.make(6, 6, (g) => {
      const P = S.px;
      P(g, 2, 0, 2, 6, '#e8c86a');
      P(g, 1, 1, 4, 4, '#e8c86a');
      P(g, 2, 2, 2, 2, '#fff0c0');
    });

    L.bamboo = S.make(16, 34, (g) => {
      const P = S.px;
      P(g, 4, 6, 2, 28, '#5a8a4a');
      P(g, 9, 10, 2, 24, '#4a7a3e');
      for (let y = 10; y < 34; y += 6) {
        P(g, 4, y, 2, 1, '#3e6a34');
        P(g, 9, y + 2, 2, 1, '#345c2c');
      }
      P(g, 2, 4, 5, 2, '#6fa05a');
      P(g, 6, 2, 4, 2, '#6fa05a');
      P(g, 8, 6, 5, 2, '#5a8a4a');
      P(g, 10, 8, 4, 2, '#6fa05a');
      P(g, 3, 8, 4, 2, '#5a8a4a');
    });
    L.bamboo2 = S.make(16, 34, (g) => {
      const P = S.px;
      P(g, 5, 4, 2, 30, '#4a7a3e');
      P(g, 10, 8, 2, 26, '#3e6a34');
      for (let y = 8; y < 34; y += 6) {
        P(g, 5, y, 2, 1, '#345c2c');
        P(g, 10, y + 2, 2, 1, '#2e5226');
      }
      P(g, 3, 2, 5, 2, '#5a8a4a');
      P(g, 7, 4, 5, 2, '#4a7a3e');
      P(g, 9, 6, 5, 2, '#5a8a4a');
    });
    L.rock = S.make(12, 9, (g) => {
      const P = S.px;
      P(g, 1, 3, 10, 6, '#7a7a82');
      P(g, 3, 1, 6, 3, '#8a8a92');
      P(g, 1, 8, 10, 1, '#5a5a62');
    });
    L.herb = S.pack([0, 1].map((f) => S.make(10, 8, (g) => {
      const P = S.px;
      P(g, 2, 4, 2, 4, '#4a8a4a');
      P(g, 6, 4, 2, 4, '#4a8a4a');
      P(g, 4, 2, 2, 5, '#5aa05a');
      P(g, 4, 0, 2, 2, f === 0 ? '#7fe8e0' : '#a0f0e8');
    })));

    L.iconVanKiem = S.make(16, 16, (g) => {
      const P = S.px;
      for (let i = 0; i < 9; i++) P(g, 4 + i, 11 - i, 2, 2, '#c8d0dc');
      P(g, 2, 10, 4, 2, '#8a6a3a');
      P(g, 1, 12, 2, 3, '#6a4a2a');
      P(g, 11, 2, 2, 2, '#ffffff');
    });
    L.iconHoaCau = S.make(16, 16, (g) => {
      const P = S.px;
      P(g, 6, 1, 4, 14, '#ff9838');
      P(g, 3, 5, 10, 6, '#ff9838');
      P(g, 6, 4, 4, 8, '#ffd86a');
      P(g, 6, 6, 4, 4, '#fff0c0');
    });
    L.iconKimChung = S.make(16, 16, (g) => {
      const P = S.px;
      P(g, 4, 1, 8, 2, '#7fc8a0');
      P(g, 3, 3, 10, 7, '#7fc8a0');
      P(g, 4, 10, 8, 2, '#5aa07a');
      P(g, 6, 12, 4, 2, '#5aa07a');
      P(g, 7, 4, 2, 6, '#c8f0d8');
    });
    L.iconLoiPhat = S.make(16, 16, (g) => {
      g.fillStyle = '#f0d84a';
      g.beginPath();
      g.moveTo(9, 1);
      g.lineTo(4, 9);
      g.lineTo(7, 9);
      g.lineTo(5, 15);
      g.lineTo(12, 6);
      g.lineTo(9, 6);
      g.closePath();
      g.fill();
    });
  },
};
