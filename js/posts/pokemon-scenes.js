/* Settings for the Pokemon game, painted in code so they fit any screen.
   Each scene: name, the line shown on arrival, the types met there (indexes into
   PokemonStore.TYPES), drifting particles, and paint(). */
const PokemonScenes = (() => {
  // Small seeded random, so a scene looks the same after the phone is turned.
  const seeded = seed => () => {
    seed = (seed + 0x6D2B79F5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };

  function kit(c, W, H, seed) {
    const r = seeded(seed), u = Math.min(W, H * 0.62) / 400;
    const k = {
      c, W, H, r, u, G: H * 0.6, foot: H * 0.72,
      between: (a, b) => a + r() * (b - a),
      fill(color, path) { c.fillStyle = color; c.beginPath(); path(); c.fill(); },
      wash(y0, y1, ...stops) {
        const g = c.createLinearGradient(0, y0, 0, y1);
        stops.forEach((s, i) => g.addColorStop(i / (stops.length - 1), s));
        c.fillStyle = g;
        c.fillRect(0, y0, W, y1 - y0 + 1);
      },
      glow(x, y, rad, rgb, a) {
        const g = c.createRadialGradient(x, y, 0, x, y, rad);
        g.addColorStop(0, `rgba(${rgb},${a})`);
        g.addColorStop(1, `rgba(${rgb},0)`);
        c.fillStyle = g;
        c.fillRect(x - rad, y - rad, rad * 2, rad * 2);
      },
      oval(color, x, y, rx, ry) { k.fill(color, () => c.ellipse(x, y, rx, ry, 0, 0, 7)); },
      poly(color, ...pts) { k.fill(color, () => pts.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y))); },
      // A skyline from (0,y) to (W,y), filled down to `to`. jag 0 = soft hills, 1 = rock.
      ridge(color, y, amp, step, jag, to = H) {
        const a = r() * 9, b = r() * 9;
        k.fill(color, () => {
          c.moveTo(-5, to);
          for (let x = -5; x <= W + step; x += step) {
            const soft = Math.sin(x / (90 * u) + a) * 0.6 + Math.sin(x / (37 * u) + b) * 0.4;
            c.lineTo(x, y + amp * (soft * (1 - jag) + (r() * 2 - 1) * jag));
          }
          c.lineTo(W + step, to);
        });
      },
      // Repeat across the width with a little wobble.
      across(gap, draw) {
        const n = Math.max(1, Math.round(W / gap));
        for (let i = 0; i <= n; i++) draw((i + (r() - 0.5) * 0.5) * W / n, i, n);
      },
      vignette(rgb, a) {
        const g = c.createRadialGradient(W / 2, H * 0.55, Math.min(W, H) * 0.35, W / 2, H * 0.55, Math.max(W, H) * 0.75);
        g.addColorStop(0, `rgba(${rgb},0)`);
        g.addColorStop(1, `rgba(${rgb},${a})`);
        c.fillStyle = g;
        c.fillRect(0, 0, W, H);
      }
    };
    return k;
  }

  const leaf = (k, color, x, y, len, wide, angle) => {
    const { c } = k;
    c.save(); c.translate(x, y); c.rotate(angle);
    k.fill(color, () => { c.moveTo(0, 0); c.quadraticCurveTo(len * 0.4, -wide, len, 0); c.quadraticCurveTo(len * 0.4, wide, 0, 0); });
    c.restore();
  };
  const pine = (k, x, y, h, dark, snow) => {
    for (let i = 0; i < 4; i++) {
      const top = y - h + i * h * 0.2, wide = h * (0.13 + i * 0.065), low = top + h * 0.36;
      k.poly(dark, [x, top], [x + wide, low], [x - wide, low]);
      if (snow) k.poly(snow, [x, top], [x + wide * 0.62, top + h * 0.2], [x + wide * 0.2, top + h * 0.17], [x - wide * 0.15, top + h * 0.23], [x - wide * 0.62, top + h * 0.2]);
    }
  };

  const SCENES = [
    { name: 'The Stadium', arrive: 'The crowd is on its feet', types: [0, 1, 15], drift: ['#ffd34d', '#f2f2f2', '#e8604c'], motion: 'fall',
      paint(k) {
        const { c, W, H, G, u, r } = k;
        k.wash(0, G, '#0c1738', '#23396f', '#4a659c');
        const rim = H * 0.27, wall = G - 26 * u, dip = 34 * u;
        const curve = (y, d) => { c.moveTo(-5, y - d); c.quadraticCurveTo(W / 2, y + d, W + 5, y - d); };
        const lamps = Math.max(2, Math.round(W / (190 * u)));
        for (let i = 0; i < lamps; i++) {
          const x = W * (i + 0.5) / lamps, y = rim - 62 * u;
          k.poly('#0a1230', [x - 4 * u, y], [x + 4 * u, y], [x + 6 * u, rim + 40 * u], [x - 6 * u, rim + 40 * u]);
          k.glow(x, y, 150 * u, '225,238,255', 0.6);
          k.fill('#0a1230', () => c.roundRect(x - 38 * u, y - 19 * u, 76 * u, 36 * u, 4 * u));
          for (let a = 0; a < 5; a++) for (let b = 0; b < 2; b++) k.oval('#fdfdf2', x + (a - 2) * 14 * u, y + (b * 15 - 8.5) * u, 5.2 * u, 5.2 * u);
        }
        k.fill('#1c2a52', () => { curve(rim, dip); c.lineTo(W + 5, G); c.lineTo(-5, G); });
        const colors = ['#e9c46a', '#e76f51', '#f1f1ee', '#7fb2e5', '#d9a5b3', '#56749f', '#3d5688', '#3d5688'];
        const rows = 15;
        for (let i = 0; i < rows; i++) {
          const t = i / rows, y0 = rim + 13 * u + (wall - rim - 13 * u) * t, size = (2.4 + t * 2.4) * u, d = dip * (1 - t * 0.75);
          if (i === 7) { k.fill('#0f1a3a', () => { curve(y0 - 5 * u, d); c.lineTo(W + 5, y0 - d + 6 * u); c.quadraticCurveTo(W / 2, y0 + d + 6 * u, -5, y0 - d + 6 * u); }); continue; }
          for (let x = r() * 6; x < W; x += size * 2.5) {
            const n = x / W * 2 - 1, y = y0 - d * n * n + (r() - 0.5) * 2 * u;
            k.oval(colors[Math.floor(r() * colors.length)], x, y, size, size * 1.15);
          }
        }
        k.wash(wall, G, '#f4efe2', '#d8d0bd');
        for (let x = 0, i = 0; x < W; x += 62 * u, i++) { c.fillStyle = ['#a8431f', '#274b86', '#c9962c'][i % 3]; c.fillRect(x + 4 * u, wall + 5 * u, 54 * u, 16 * u); }
        k.wash(G, H, '#4f9a4a', '#2c6b34');
        const bands = 14;
        for (let i = -bands; i < bands; i += 2) k.poly('rgba(255,255,255,.09)', [W / 2 + i * 26 * u, G], [W / 2 + (i + 1) * 26 * u, G], [W / 2 + (i + 1) * 95 * u, H], [W / 2 + i * 95 * u, H]);
        c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 4 * u;
        c.beginPath(); c.ellipse(W / 2, k.foot, 172 * u, 40 * u, 0, 0, 7); c.moveTo(0, k.foot); c.lineTo(W / 2 - 172 * u, k.foot); c.moveTo(W / 2 + 172 * u, k.foot); c.lineTo(W, k.foot); c.stroke();
        k.vignette('6,12,34', 0.5);
      } },

    { name: 'The Jungle', arrive: 'Something rustles in the leaves', types: [6, 11, 3], drift: ['#d8ef9a', '#f6f3c0'], motion: 'float',
      paint(k) {
        const { c, W, H, G, u, r } = k;
        k.wash(0, H, '#cfe6a2', '#9ccb83', '#4b8b57', '#1d4a33');
        k.glow(W * 0.55, H * 0.24, 300 * u, '255,250,205', 0.9);
        ['#8fbf83', '#5f9d69', '#357351'].forEach((color, d) => {
          k.across((95 + d * 45) * u, x => {
            const w = (9 + d * 9) * u;
            if (d === 2 && Math.abs(x - W / 2) < 110 * u) return;
            k.fill(color, () => { c.moveTo(x - w, 0); c.quadraticCurveTo(x - w * 0.5, G * 0.6, x - w * 1.8, G + 26 * u); c.lineTo(x + w * 1.8, G + 26 * u); c.quadraticCurveTo(x + w * 0.5, G * 0.6, x + w, 0); });
          });
          k.across(26 * u, x => k.oval(color, x, G + (d - 1) * 14 * u, k.between(18, 34) * u, k.between(14, 30) * u));
        });
        c.save(); c.globalCompositeOperation = 'soft-light';
        for (let i = 0; i < 6; i++) { const x = W * (i + r()) / 6; k.poly('rgba(255,253,214,.55)', [x, 0], [x + 34 * u, 0], [x - 60 * u, H * 0.75], [x - 130 * u, H * 0.75]); }
        c.restore();
        k.ridge('#2c6a40', G + 14 * u, 8 * u, 14, 0);
        k.oval('#5c8f4a', W / 2, k.foot, 190 * u, 40 * u);
        k.oval('#79a857', W / 2, k.foot - 4 * u, 150 * u, 27 * u);
        c.lineCap = 'round';
        k.across(105 * u, x => {
          c.strokeStyle = '#2b6138'; c.lineWidth = 3.5 * u;
          const end = H * k.between(0.2, 0.42), sway = k.between(-24, 24) * u;
          c.beginPath(); c.moveTo(x, 0); c.quadraticCurveTo(x + sway, end / 2, x + sway * 0.4, end); c.stroke();
          for (let t = 0.2; t < 1; t += 0.16) leaf(k, '#3b7c45', x + sway * 1.6 * t * (1 - t * 0.7), end * t, 17 * u, 7 * u, t * 20 % 3);
        });
        for (let layer = 0; layer < 2; layer++) k.across(44 * u, x => { for (let j = 0; j < 4; j++) leaf(k, layer ? '#17452f' : '#25603c', x, -10 * u, k.between(90, 150) * u * (layer ? 0.75 : 1), 21 * u, 0.5 + j * 0.7 + r() * 0.3); });
        [[-1, 0], [1, W]].forEach(([side, x0]) => {
          for (let j = 0; j < 13; j++) {
            const angle = -Math.PI / 2 - side * (0.05 + j * 0.115);
            leaf(k, j % 2 ? '#1b5134' : '#2f7a45', x0, H * 0.84, k.between(130, 185) * u, 17 * u, angle);
          }
        });
        k.across(30 * u, x => { for (let j = -2; j < 3; j++) leaf(k, j % 2 ? '#123b28' : '#1b5134', x, H + 8 * u, k.between(60, 105) * u, 9 * u, -Math.PI / 2 + j * 0.34); });
      } },

    { name: 'The Cave', arrive: 'Your footsteps echo', types: [4, 5, 8], drift: ['#bfeaf0', '#d8c7ea'], motion: 'float',
      paint(k) {
        const { c, W, H, G, u, r } = k;
        k.wash(0, H, '#1a1426', '#3a2b4d', '#2a2036', '#17111f');
        k.glow(W / 2, G - 60 * u, 300 * u, '255,214,160', 0.75);
        k.oval('#f5d9a6', W / 2, G - 40 * u, 78 * u, 98 * u);
        k.oval('#fbeccb', W / 2, G - 34 * u, 56 * u, 76 * u);
        const spikes = (color, down, gap, lo, hi, base, clear) => k.across(gap * u, x => {
          const near = Math.abs(x - W / 2);
          const h = k.between(lo, hi) * u * (near < clear * u ? 0.35 : 1), w = k.between(0.13, 0.22) * h + 8 * u;
          k.poly(color, [x - w, base], [x - w * 0.35, base + (down ? h : -h) * 0.55], [x + (r() - 0.5) * 6 * u, base + (down ? h : -h)], [x + w * 0.4, base + (down ? h : -h) * 0.5], [x + w, base]);
        });
        spikes('#574267', true, 38, 120, 250, 0, 70);
        spikes('#574267', false, 40, 40, 120, G + 10 * u, 100);
        k.ridge('#574267', G + 4 * u, 6 * u, 16, 0.6);
        spikes('#3b2c4b', true, 52, 90, 230, 0, 120);
        k.wash(G + 14 * u, H, '#54405f', '#2b2036');
        k.ridge('#4a3857', G + 24 * u, 6 * u, 20, 0.5);
        k.oval('#6d5677', W / 2, k.foot, 196 * u, 40 * u);
        k.oval('#836a8c', W / 2, k.foot - 4 * u, 156 * u, 27 * u);
        const gem = (x, y, s, a, b, rgb) => {
          k.glow(x, y - 30 * s, 95 * s, rgb, 0.55);
          [[-20, 38, -0.4], [18, 46, 0.35], [0, 72, 0]].forEach(([dx, h, tilt]) => {
            c.save(); c.translate(x + dx * s, y); c.rotate(tilt);
            k.poly(a, [-9 * s, 0], [-9 * s, -h * 0.72 * s], [0, -h * s], [0, 0]);
            k.poly(b, [9 * s, 0], [9 * s, -h * 0.72 * s], [0, -h * s], [0, 0]);
            c.restore();
          });
        };
        gem(W * 0.1, G + 52 * u, 0.95 * u, '#bff3f2', '#5cc0cb', '110,225,235');
        gem(W * 0.92, G + 34 * u, 0.8 * u, '#e6c8f7', '#a678d0', '200,140,245');
        gem(W * 0.86, H * 0.83, 1.35 * u, '#bff3f2', '#4aaebb', '110,225,235');
        spikes('#1f1729', true, 74, 70, 190, 0, 130);
        spikes('#1f1729', false, 60, 40, 120, H, 200);
        k.vignette('12,8,18', 0.7);
      } },

    { name: 'The Beach', arrive: 'Waves roll in', types: [10], drift: ['#ffffff'], motion: 'float',
      paint(k) {
        const { c, W, H, G, u, r } = k;
        const sea = H * 0.42;
        k.wash(0, sea, '#4fa9d8', '#9fd6ea', '#fdeccb');
        k.glow(W * 0.72, H * 0.2, 190 * u, '255,250,220', 0.95);
        k.oval('#fffbe6', W * 0.72, H * 0.2, 28 * u, 28 * u);
        k.across(170 * u, x => { const y = k.between(0.08, 0.32) * H; for (let j = 0; j < 5; j++) k.oval('rgba(255,255,255,.75)', x + (j - 2) * 20 * u, y - Math.sin(j / 4 * 3.1) * 11 * u, 22 * u, 12 * u); });
        k.fill('#6f9f97', () => { c.moveTo(W * 0.02, sea); c.quadraticCurveTo(W * 0.16, sea - 74 * u, W * 0.27, sea - 22 * u); c.quadraticCurveTo(W * 0.36, sea - 44 * u, W * 0.46, sea); });
        k.wash(sea, G + 20 * u, '#2787ad', '#3fb0bd', '#93dcd0');
        for (let i = 0; i < 70 * W / 400 / u; i++) { const t = r(); k.oval('rgba(255,255,255,.5)', r() * W, sea + 4 + t * (G - sea), (5 + t * 20) * u, (0.6 + t * 1.3) * u); }
        const shore = (color, y) => k.fill(color, () => { c.moveTo(0, y); for (let x = 0; x <= W + 8; x += 8) c.lineTo(x, y + Math.sin(x / (62 * u)) * 7 * u + Math.sin(x / (23 * u)) * 2 * u); c.lineTo(W + 8, H); c.lineTo(0, H); });
        shore('#ffffff', G + 4 * u); shore('#d2b585', G + 13 * u); shore('#eed5a2', G + 34 * u);
        k.oval('#f7e3b8', W / 2, k.foot, 196 * u, 38 * u);
        for (let i = 0; i < 90; i++) k.oval('rgba(150,112,62,.28)', r() * W, k.between(G + 50 * u, H), 1.6 * u, u);
        const palm = (x, y, s, lean) => {
          c.strokeStyle = '#8b6239'; c.lineCap = 'round'; c.lineWidth = 13 * s;
          const tx = x + lean * 74 * s, ty = y - 268 * s;
          c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + lean * 8 * s, y - 150 * s, tx, ty); c.stroke();
          for (let j = 0; j < 9; j++) { const a = -2.9 + j * 0.72; leaf(k, j % 2 ? '#2f7f4b' : '#47a05c', tx, ty, (92 + (j % 3) * 14) * s, 17 * s, a); }
          k.oval('#6b4526', tx - 6 * s, ty + 9 * s, 8 * s, 8 * s); k.oval('#7d5430', tx + 8 * s, ty + 9 * s, 8 * s, 8 * s);
        };
        palm(-4 * u, G + 74 * u, 1.05 * u, 0.8);
        if (W > 700) palm(W * 0.93, G + 60 * u, 1.1 * u, -0.7);
        k.fill('#e9836b', () => { for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - 1.57, d = (i % 2 ? 8 : 19) * u; c.lineTo(W * 0.86 + Math.cos(a) * d, H * 0.81 + Math.sin(a) * d * 0.6); } });
      } },

    { name: 'The Volcano', arrive: 'The ground is warm underfoot', types: [9, 15, 4], drift: ['#ffb347', '#ff7a3c', '#ffd98a'], motion: 'rise',
      paint(k) {
        const { c, W, H, G, u, r } = k;
        k.wash(0, G, '#2a0f1c', '#7a2320', '#e0702f');
        const x = W / 2, top = H * 0.27;
        k.glow(x, top, 260 * u, '255,150,60', 0.8);
        for (let i = 0; i < 15; i++) k.oval(`rgba(54,26,34,${0.6 - i * 0.03})`, x + (i * i * 1.1 + (r() - 0.5) * 34) * u, top - i * 17 * u, (26 + i * 5) * u, (18 + i * 3) * u);
        k.ridge('#8d3527', G - 36 * u, 30 * u, 22, 0.8);
        k.fill('#48202a', () => { c.moveTo(x - 330 * u, G + 6 * u); c.quadraticCurveTo(x - 100 * u, G - 80 * u, x - 50 * u, top); c.lineTo(x - 18 * u, top + 9 * u); c.lineTo(x + 20 * u, top + 7 * u); c.lineTo(x + 50 * u, top); c.quadraticCurveTo(x + 100 * u, G - 80 * u, x + 330 * u, G + 6 * u); });
        const stream = (pts, w) => ['#e2491c', '#ffb443'].forEach((color, i) => {
          c.strokeStyle = color; c.lineWidth = w * (i ? 0.45 : 1) * u; c.lineCap = c.lineJoin = 'round';
          c.beginPath(); pts.forEach(([a, b], n) => n ? c.lineTo(a, b) : c.moveTo(a, b)); c.stroke();
        });
        const drop = G - top;
        stream([[x - 10 * u, top + 10 * u], [x - 20 * u, top + drop * 0.3], [x - 2 * u, top + drop * 0.5], [x - 34 * u, G]], 13);
        stream([[x + 22 * u, top + 9 * u], [x + 48 * u, top + drop * 0.35], [x + 44 * u, top + drop * 0.6], [x + 92 * u, G]], 8);
        stream([[x - 34 * u, top + 6 * u], [x - 68 * u, top + drop * 0.45], [x - 122 * u, G]], 6);
        k.wash(G, H, '#3a1b23', '#1a0d14');
        k.ridge('#34191f', G + 4 * u, 8 * u, 15, 0.8);
        for (let i = 0; i < 9 * Math.max(1, W / 500); i++) {
          let a = r() * W, b = G + 24 * u + r() * (H - G - 40 * u);
          const pts = [[a, b]];
          for (let j = 0; j < 4; j++) pts.push([a += k.between(-46, 46) * u, b += k.between(2, 15) * u]);
          stream(pts, 2 + (b - G) / (H - G) * 5);
        }
        k.glow(W / 2, k.foot, 230 * u, '255,120,50', 0.35);
        k.oval('#2a141b', W / 2, k.foot + 6 * u, 190 * u, 40 * u);
        k.oval('#5a3036', W / 2, k.foot, 182 * u, 34 * u);
        [[0, 1], [W, -1]].forEach(([e, s]) => { k.poly('#170b11', [e, H * 0.52], [e + s * 34 * u, H * 0.56], [e + s * 48 * u, H * 0.68], [e + s * 86 * u, H * 0.8], [e + s * 96 * u, H], [e, H]); });
      } },

    { name: 'The Snowy Peaks', arrive: 'The air turns crisp', types: [14, 2, 8], drift: ['#ffffff'], motion: 'fall',
      paint(k) {
        const { c, W, H, G, u } = k;
        k.wash(0, G, '#5f94c9', '#a9cfe8', '#e9f2f5');
        k.glow(W * 0.25, H * 0.16, 170 * u, '255,255,240', 0.8);
        const peak = (x, h, w, rock, shade, snow) => {
          const b = G + 12 * u, t = b - h;
          k.poly(rock, [x - w, b], [x, t], [x + w, b]);
          k.poly(shade, [x, t], [x + w, b], [x + w * 0.12, b], [x - w * 0.06, t + h * 0.5]);
          k.poly(snow, [x, t], [x - w * 0.38, t + h * 0.38], [x - w * 0.24, t + h * 0.33], [x - w * 0.14, t + h * 0.44], [x - w * 0.02, t + h * 0.32], [x + w * 0.1, t + h * 0.46], [x + w * 0.22, t + h * 0.33], [x + w * 0.38, t + h * 0.38]);
        };
        k.across(150 * u, x => peak(x, k.between(150, 215) * u, 135 * u, '#a5bfd8', '#94b0cd', '#f0f6fa'));
        k.across(230 * u, (x, i) => peak(x + 60 * u, k.between(190, 285) * u, 165 * u, '#6f8fb3', '#5b7aa0', '#ffffff'));
        k.ridge('#d6e5f0', G - 4 * u, 12 * u, 10, 0);
        k.across(27 * u, x => pine(k, x, G + k.between(0, 12) * u, k.between(42, 72) * u, '#4a7389'));
        k.wash(G + 10 * u, H, '#e4eef5', '#c3d8e8');
        k.ridge('#eef5f9', G + 18 * u, 10 * u, 10, 0);
        k.oval('#c5d9e8', W / 2, k.foot + 7 * u, 196 * u, 40 * u);
        k.oval('#fbfdfe', W / 2, k.foot, 192 * u, 36 * u);
        const sides = W > 700 ? [0.04, 0.13, 0.22, 0.78, 0.87, 0.96] : [0.02, 0.99];
        sides.forEach((p, i) => pine(k, W * p, H * (0.735 + (i % 2) * 0.035), (205 + (i % 3) * 30) * u, '#28505f', '#f6fafc'));
        k.ridge('#ffffff', H * 0.86, 9 * u, 10, 0);
      } },

    { name: 'The Haunted Woods', arrive: 'You are not alone here', types: [7, 16, 13], drift: ['#d9f27a', '#f7e08a'], motion: 'float',
      paint(k) {
        const { c, W, H, G, u, r } = k;
        k.wash(0, G, '#120f2c', '#352a62', '#7a5c96');
        for (let i = 0; i < 80 * Math.max(1, W / 500); i++) k.oval(`rgba(255,250,230,${k.between(0.3, 0.9)})`, r() * W, r() * H * 0.4, 1.1 * u, 1.1 * u);
        const mx = W * 0.68, my = H * 0.27;
        k.glow(mx, my, 210 * u, '245,232,190', 0.6);
        k.oval('#f5eac6', mx, my, 58 * u, 58 * u);
        [[-20, -12, 11], [16, 14, 15], [18, -24, 7], [-14, 24, 7]].forEach(([a, b, s]) => k.oval('#e2d3a5', mx + a * u, my + b * u, s * u, s * u));
        k.ridge('#4e3f77', G - 30 * u, 22 * u, 10, 0);
        const hx = W * 0.27, hy = G - 14 * u, ink = '#211a3b';
        k.poly(ink, [hx - 56 * u, hy], [hx - 56 * u, hy - 72 * u], [hx - 66 * u, hy - 72 * u], [hx - 14 * u, hy - 116 * u], [hx + 38 * u, hy - 72 * u], [hx + 32 * u, hy - 72 * u], [hx + 32 * u, hy]);
        k.poly(ink, [hx + 22 * u, hy], [hx + 22 * u, hy - 118 * u], [hx + 14 * u, hy - 118 * u], [hx + 40 * u, hy - 178 * u], [hx + 66 * u, hy - 118 * u], [hx + 58 * u, hy - 118 * u], [hx + 58 * u, hy]);
        [[-40, -54], [-12, -54], [-12, -86], [34, -100], [34, -54]].forEach(([a, b]) => { k.glow(hx + (a + 6) * u, hy + (b + 9) * u, 25 * u, '255,205,100', 0.6); k.fill('#ffd479', () => c.roundRect(hx + a * u, hy + b * u, 12 * u, 18 * u, [6 * u, 6 * u, 0, 0])); });
        k.ridge('#2b2148', G - 6 * u, 10 * u, 10, 0);
        const tree = (x, y, len, angle, w, color) => {
          if (len < 9 * u) return;
          const x2 = x + Math.cos(angle) * len, y2 = y + Math.sin(angle) * len;
          c.strokeStyle = color; c.lineWidth = w; c.lineCap = 'round';
          c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + Math.cos(angle) * len * 0.5 + (r() - 0.5) * len * 0.3, y + Math.sin(angle) * len * 0.5, x2, y2); c.stroke();
          const n = r() < 0.35 ? 3 : 2;
          for (let i = 0; i < n; i++) tree(x2, y2, len * k.between(0.62, 0.8), angle + (i - (n - 1) / 2) * k.between(0.6, 0.95), w * 0.64, color);
        };
        k.across(120 * u, x => { if (Math.abs(x - W / 2) > 60 * u) tree(x, G + 8 * u, 46 * u, -1.57, 9 * u, '#352a56'); });
        k.wash(G + 8 * u, H, '#362b55', '#171229');
        k.oval('#4b3d70', W / 2, k.foot, 192 * u, 38 * u);
        k.oval('#5d4d84', W / 2, k.foot - 3 * u, 152 * u, 26 * u);
        for (let i = 0; i < 9; i++) { c.save(); c.translate(k.between(0, W), k.between(G - 10 * u, G + 50 * u)); c.scale(1, 0.16); k.glow(0, 0, 190 * u, '205,195,240', 0.28); c.restore(); }
        tree(W * 0.02, H * 0.83, 92 * u, -1.62, 24 * u, '#130e24');
        tree(W * 0.99, H * 0.86, 84 * u, -1.5, 21 * u, '#130e24');
        k.vignette('10,7,24', 0.55);
      } },

    { name: 'The City at Dusk', arrive: 'The lights flicker on', types: [12, 17, 0, 8], drift: ['#ffe9a8', '#ffc4d8'], motion: 'rise',
      paint(k) {
        const { c, W, H, G, u, r } = k;
        k.wash(0, G, '#2d2f6b', '#a2558f', '#f59b72', '#ffd69a');
        k.glow(W / 2, G - 10 * u, 270 * u, '255,226,160', 0.8);
        [['#8d5a90', 170, 270, 46], ['#5b4180', 110, 230, 60], ['#33295c', 60, 200, 84]].forEach(([color, lo, hi, gap], d) => k.across(gap * u, x => {
          const near = Math.min(1, Math.abs(x - W / 2) / (190 * u));
          const h = k.between(lo, hi) * u * (d ? 0.35 + 0.8 * near : 1), w = gap * k.between(0.42, 0.62) * u;
          c.fillStyle = color; c.fillRect(x - w, G - h, w * 2, h + 12 * u);
          if (r() < 0.4) c.fillRect(x - 1.5 * u, G - h - 24 * u, 3 * u, 24 * u);
          if (!d) return;
          for (let a = -w + 7 * u; a < w - 9 * u; a += 12 * u) for (let b = G - h + 10 * u; b < G - 14 * u; b += 15 * u) if (r() < 0.48) { c.fillStyle = r() < 0.8 ? '#ffd98c' : '#a8e3ee'; c.fillRect(x + a, b, 6 * u, 8 * u); }
        }));
        k.wash(G, H, '#6d5683', '#3b3059');
        k.poly('#3a3157', [W / 2 - 60 * u, G], [W / 2 + 60 * u, G], [W / 2 + 330 * u, H], [W / 2 - 330 * u, H]);
        for (let i = 0; i < 7; i++) { const t = (i / 7) ** 1.6, y = G + 6 * u + t * (H - G), s = 1 + t * 5; k.poly('#f3cf7a', [W / 2 - 1.6 * s * u, y], [W / 2 + 1.6 * s * u, y], [W / 2 + 2 * s * u, y + 7 * s * u], [W / 2 - 2 * s * u, y + 7 * s * u]); }
        k.oval('rgba(255,220,150,.2)', W / 2, k.foot, 196 * u, 40 * u);
        k.oval('rgba(255,228,170,.28)', W / 2, k.foot, 150 * u, 28 * u);
        const lamp = (x, y, s, side) => {
          c.strokeStyle = '#1b1636'; c.lineCap = 'round'; c.lineWidth = 7 * s;
          c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - 235 * s); c.quadraticCurveTo(x, y - 270 * s, x + side * 40 * s, y - 266 * s); c.stroke();
          k.glow(x + side * 44 * s, y - 254 * s, 100 * s, '255,225,150', 0.85);
          k.oval('#fff3cf', x + side * 44 * s, y - 256 * s, 13 * s, 8 * s);
        };
        lamp(W / 2 - 100 * u, G + 24 * u, 0.42 * u, 1); lamp(W / 2 + 100 * u, G + 24 * u, 0.42 * u, -1);
        lamp(Math.max(16 * u, W / 2 - 270 * u), H * 0.8, 1.15 * u, 1); lamp(Math.min(W - 16 * u, W / 2 + 270 * u), H * 0.8, 1.15 * u, -1);
        k.vignette('24,16,50', 0.4);
      } }
  ];

  return {
    SCENES,
    paint(canvas, index, W, H) {
      const ratio = Math.min(2, devicePixelRatio || 1);
      canvas.width = Math.round(W * ratio);
      canvas.height = Math.round(H * ratio);
      const c = canvas.getContext('2d');
      c.scale(ratio, ratio);
      SCENES[index].paint(kit(c, W, H, 11 + index * 97));
    }
  };
})();
