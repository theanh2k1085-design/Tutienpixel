window.TT = window.TT || {};

TT.utils = {
  clamp(v, min, max) {
    return v < min ? min : v > max ? max : v;
  },
  lerp(a, b, t) {
    return a + (b - a) * t;
  },
  dist(ax, ay, bx, by) {
    return Math.hypot(bx - ax, by - ay);
  },
  rand(min, max) {
    return min + Math.random() * (max - min);
  },
  randInt(min, max) {
    return Math.floor(min + Math.random() * (max - min + 1));
  },
  pick(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  },
  norm(x, y) {
    const l = Math.hypot(x, y) || 1;
    return { x: x / l, y: y / l };
  },
  angleDiff(a, b) {
    let d = a - b;
    while (d > Math.PI) d -= Math.PI * 2;
    while (d < -Math.PI) d += Math.PI * 2;
    return d;
  },
  resolveCircleRect(cx, cy, r, rx, ry, rw, rh) {
    const nx = TT.utils.clamp(cx, rx, rx + rw);
    const ny = TT.utils.clamp(cy, ry, ry + rh);
    let dx = cx - nx;
    let dy = cy - ny;
    let d = Math.hypot(dx, dy);
    if (d >= r) return null;
    if (d === 0) {
      const left = cx - rx;
      const right = rx + rw - cx;
      const top = cy - ry;
      const bottom = ry + rh - cy;
      const m = Math.min(left, right, top, bottom);
      if (m === left) return { x: rx - r, y: cy };
      if (m === right) return { x: rx + rw + r, y: cy };
      if (m === top) return { x: cx, y: ry - r };
      return { x: cx, y: ry + rh + r };
    }
    const push = (r - d) / d;
    return { x: cx + dx * push, y: cy + dy * push };
  },
};
