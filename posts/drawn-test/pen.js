/* A pen that can't draw a straight line. Sizes are in meters, x goes right and y goes down from the top left corner of the thing. */
window.Pen = (() => {
  const C = SWAP.colors, rand = s => () => (s = (s * 16807 + 11) % 2147483647) / 2147483647;
  const num = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)), mix = (a, b, t) => { a = num(a); b = num(b); return '#' + a.map((v, i) => Math.round(v + (b[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
  const dark = (c, t = .2) => mix(c, C.ink, t), pale = (c, t = .3) => mix(c, C.paper, t), pages = {};
  // Slow noise along a line, from -1 to 1.
  const drift = r => { const a = Array.from({ length: 4 }, () => [r() * 6.3, .7 + r() * 1.1]); return d => (Math.sin(d * 5 * a[0][1] + a[0][0]) + Math.sin(d * 11 * a[1][1] + a[1][0]) * .6 + Math.sin(d * 23 * a[2][1] + a[2][0]) * .35) / 1.95; };
  function dots(pts, closed, step = .025) { const out = []; let far = 0; for (let i = 0; i < pts.length - (closed ? 0 : 1); i++) { const a = pts[i], b = pts[(i + 1) % pts.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.ceil(L / step)); for (let k = 0; k < n; k++) out.push([a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n, far + L * k / n]); far += L; } const e = closed ? pts[0] : pts[pts.length - 1]; out.push([e[0], e[1], far]); return out; }
  // A smooth line through the points.
  function curve(pts, closed = true, n = 7) { const out = [], N = pts.length, at = i => closed ? pts[(i + N) % N] : pts[Math.max(0, Math.min(N - 1, i))]; for (let i = 0; i < N - (closed ? 0 : 1); i++) { const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)]; for (let k = 0; k < n; k++) { const t = k / n, q = j => .5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t); out.push([q(0), q(1)]); } } if (!closed) out.push(pts[N - 1]); return out; }
  const round = (x, y, rx, ry = rx, n = 10, a0 = 0) => curve(Array.from({ length: n }, (_, i) => { const a = a0 + i / n * Math.PI * 2; return [x + Math.cos(a) * rx, y + Math.sin(a) * ry]; }), true, 4), rect = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];

  // turn: 0 or 1, which of the two drawings. The color is the same in both and only the lines differ.
  return Object.assign(function (w, h, seed, turn, ppm = 190, m = .09) {
    const can = document.createElement('canvas'); can.width = Math.ceil((w + m * 2) * ppm); can.height = Math.ceil((h + m * 2) * ppm); const g = can.getContext('2d'); g.scale(can.width / (w + m * 2), can.height / (h + m * 2)); g.translate(m, m); g.lineCap = g.lineJoin = 'round';
    const same = rand(seed * 7919 + 3), mine = rand(seed * 104729 + 17 + turn * 991);
    const p = { g, w, h, r: same, can };
    const trace = pts => { g.beginPath(); pts.forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); };
    // One stroke. It's thicker where the hand is slow, and it goes past its ends a little.
    p.line = (pts, wide = .03, color = C.ink, { over = .012, wob = 1, closed = false } = {}) => {
      const a = drift(same), b = drift(same), c = drift(mine), d = drift(mine), e = drift(same), q = dots(pts, closed), n = q.length; if (n < 2) return p; g.strokeStyle = color;
      const k = .011 * wob, s = .0055 * wob, o = q.map(([x, y, t]) => [x + a(t) * k + c(t) * s, y + b(t) * k + d(t) * s, t]);
      if (over && !closed) for (const [i, j] of [[0, 1], [n - 1, n - 2]]) { const L = Math.hypot(o[i][0] - o[j][0], o[i][1] - o[j][1]) || 1, v = over * (same() * 1.5 - .2); o[i][0] += (o[i][0] - o[j][0]) / L * v; o[i][1] += (o[i][1] - o[j][1]) / L * v; }
      for (let i = 1; i < n; i++) { const end = closed ? 1 : Math.min(1, .45 + Math.min(i, n - i) * .14); g.lineWidth = wide * (.78 + e(o[i][2] * .8) * .36) * end; g.beginPath(); g.moveTo(o[i - 1][0], o[i - 1][1]); g.lineTo(o[i][0], o[i][1]); g.stroke(); }
      return p;
    };
    // Color, laid down a little to one side, in strokes you can see.
    p.fill = (pts, color, { miss = 1, page = null, way = .5, wash = 1, alpha = 1, under = true } = {}) => {
      if (under) { trace(pts); g.closePath(); g.fillStyle = C.paper; g.fill(); }
      const ox = (same() - .5) * .034 * miss, oy = (same() - .5) * .034 * miss, a = drift(same), b = drift(same), q = dots(pts, true).map(([x, y, t]) => [x + ox + a(t * 1.4) * .012 * miss, y + oy + b(t * 1.4) * .012 * miss]);
      g.save(); g.globalAlpha = alpha; trace(q); g.closePath(); g.fillStyle = color; g.fill(); g.clip();
      let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const [x, y] of q) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
      if (pages[page]) { const t = pages[page], s = 1.6 / t.width; g.globalCompositeOperation = 'multiply'; for (let x = x0; x < x1; x += 1.6) for (let y = y0; y < y1; y += t.height * s) g.drawImage(t, x, y, 1.6, t.height * s); }
      else if (wash) { const R = Math.hypot(x1 - x0, y1 - y0) / 2, cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, u = Math.cos(way), v = Math.sin(way); for (let k = -R; k < R; k += .05 + same() * .05) { const n = drift(same), light = same() < .45; g.strokeStyle = light ? C.paper : C.ink; g.globalAlpha = alpha * wash * (light ? .09 + same() * .13 : .03 + same() * .05); g.lineWidth = .02 + same() * .05; g.beginPath(); const s = -R + same() * R * .5, e = R - same() * R * .5; for (let t = s; t < e; t += .09) { const j = k + n(t * .5) * .016; g.lineTo(cx + u * t - v * j, cy + v * t + u * j); } g.stroke(); } }
      g.restore(); return p;
    };
    // A shape with corners: every side is its own stroke, so the corners cross.
    p.shape = (pts, color, o = {}) => { if (color) p.fill(pts, color, o); if (o.line !== 0) pts.forEach((a, i) => p.line([a, pts[(i + 1) % pts.length]], o.line || .03)); return p; };
    p.box = (x, y, w2, h2, color, o) => p.shape(rect(x, y, w2, h2), color, o);
    // A shape without corners: one stroke that overlaps where it ends.
    p.blob = (pts, color, o = {}) => { if (color) p.fill(pts, color, o); if (o.line !== 0) { const k = Math.floor(same() * pts.length), q = [...pts.slice(k), ...pts.slice(0, k)]; p.line([...q, ...q.slice(0, Math.max(2, Math.ceil(q.length * .06)))], o.line || .03); } return p; };
    p.oval = (x, y, rx, ry, color, o) => p.blob(round(x, y, rx, ry), color, o);
    // Shading, as quick lines inside a shape.
    p.hatch = (pts, { way = -.9, gap = .055, wide = .014, color = C.ink, alpha = .55 } = {}) => { let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const [x, y] of pts) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } g.save(); trace(pts); g.closePath(); g.clip(); g.globalAlpha = alpha; const R = Math.hypot(x1 - x0, y1 - y0) / 2, cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, u = Math.cos(way), v = Math.sin(way); for (let k = -R; k < R; k += gap * (.7 + same() * .6)) p.line([[cx - u * R - v * k, cy - v * R + u * k], [cx + u * R - v * k, cy + v * R + u * k]], wide * (.7 + same() * .6), color, { over: 0 }); g.restore(); return p; };
    return p;
  }, { C, mix, dark, pale, curve, round, rect, rand, pages });
})();
