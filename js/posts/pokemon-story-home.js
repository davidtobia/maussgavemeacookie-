/* Story, chapter 1: the flat in 3D, seen from just above the floor behind the main character. They're small and the room is huge.
   What happens here is S.homeBeats in pokemon-story-1.js. The drawn room there is still used without WebGL, and by the opening.
   x goes right, y up, and z from the front door (-10) to the window (50). */
(() => {
  const S = PokemonStory, M = PokemonMinis, W3 = PokemonWorld, { hex, mix, hold, hash, place } = W3, { sin, cos, PI, hypot, abs, min, max } = Math, say = Math.random;
  const flat = S.scenes.home.run;
  const H = Object.fromEntries(Object.entries({ wall: '#dccfa6', wall2: '#cdbf95', post: '#7d5a38', post2: '#64462a', ceil: '#a5815a', ceil2: '#96734e', mat: '#c3bd72', mat2: '#b5ae64', edge: '#5f7048', ink: '#262236', cream: '#f1e8cf', white: '#f8f5ea', blue: '#6b90cc', blue2: '#86a8de', wood: '#b8763f', wood2: '#96592c', bag: '#545d76', bag2: '#e6e9f1', red: '#e0483a', sky: '#3f8ee0', green: '#3fa668', gold: '#f8cc38', steel: '#c3ccd6', steel2: '#9aa6b4', foam: '#fffaf0', tan: '#dcb488', cola: '#6a3620', stone: '#a9a7b0', stone2: '#98969f', door: '#6f8c9c', door2: '#5c7686', glass: '#e4f0f4', glow: '#ffe6a0', pink: '#e88aa4', plum: '#8f6bb4' }).map(([k, v]) => [k, hex(v)]));

  /* ---------- shapes with flat bands of light and a dark outline ---------- */
  const LIGHT = [-.3, .87, -.39], SHADE = [.9, .92, 1.06];
  const band = (c, n) => { const l = n[0] * LIGHT[0] + n[1] * LIGHT[1] + n[2] * LIGHT[2]; return l > .55 ? c.map(v => min(1, v * 1.05)) : l > .02 ? c.map(v => v * .9) : c.map((v, i) => v * .74 * SHADE[i]); };
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], crossed = (u, v) => [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], unit = v => { const l = hypot(...v) || 1; return v.map(n => n / l); };
  // s gets the colored sides, o the outline. line: how thick it is.
  function kit(s, o) {
    const B = {
      // A solid thing from corner points and sides, each side a list of points turned away from the middle.
      solid(pts, sides, color, { line = .09, glow = 0, mid } = {}) {
        const c = mid || [0, 1, 2].map(i => pts.reduce((a, p) => a + p[i], 0) / pts.length), push = pts.map(() => [0, 0, 0]);
        sides = sides.map((f, j) => { const n = unit(crossed(sub(pts[f[1]], pts[f[0]]), sub(pts[f[2]], pts[f[0]]))), m = [0, 1, 2].map(i => f.reduce((a, q) => a + pts[q][i], 0) / f.length), out = (m[0] - c[0]) * n[0] + (m[1] - c[1]) * n[1] + (m[2] - c[2]) * n[2] >= 0, N = out ? n : n.map(v => -v), F = out ? f : [...f].reverse(); F.forEach(q => N.forEach((v, i) => { push[q][i] += v; })); return [F, N, Array.isArray(color[0]) ? color[j] : color]; });
        for (const [f, n, col] of sides) for (let i = 1; i < f.length - 1; i++) s.tri(pts[f[0]], pts[f[i]], pts[f[i + 1]], glow ? col : band(col, n), glow || .004);
        if (!line || !o) return;
        const fat = pts.map((p, i) => { const u = unit(push[i]); return p.map((v, j) => v + u[j] * line * 1.35); });
        for (const [f] of sides) for (let i = 1; i < f.length - 1; i++) o.tri(fat[f[0]], fat[f[i]], fat[f[i + 1]], H.ink, .004);
      },
      // A box standing on y. a turns it, tip leans it over, top is the color on top, taper narrows it upwards.
      box(x, y, z, w, h, l, color, { a = 0, tip = 0, top, taper = 1, ...more } = {}) {
        const C = cos(a), D = sin(a), c = cos(tip), d = sin(tip), at = (p, q, r) => { const Y = q * c - p * d, P = p * c + q * d; return [x + P * C + r * D, y + Y, z + r * C - P * D]; }, W = w / 2, L = l / 2, t = taper;
        B.solid([at(-W, 0, -L), at(W, 0, -L), at(W, 0, L), at(-W, 0, L), at(-W * t, h, -L * t), at(W * t, h, -L * t), at(W * t, h, L * t), at(-W * t, h, L * t)], [[0, 1, 2, 3], [4, 5, 6, 7], [0, 1, 5, 4], [1, 2, 6, 5], [2, 3, 7, 6], [3, 0, 4, 7]], top ? [color, top, color, color, color, color] : color, more);
      },
      // Turned on a wheel: profile is [radius, height] from the bottom up. axis 'x' lays it down.
      lathe(x, y, z, profile, color, { n = 12, axis = 'y', a = 0, rough = 0, ...more } = {}) {
        const pts = [], sides = [], cols = [], C = cos(a), D = sin(a);
        profile.forEach(([r, h], j) => { for (let i = 0; i < n; i++) { const t = i / n * 2 * PI, q = r * (1 + (rough ? (hash(i * 1.7 + x, j + z) - .5) * rough : 0)), u = cos(t) * q, v = sin(t) * q, p = axis === 'x' ? [h, u, v] : [u, h, v]; pts.push([x + p[0] * C + p[2] * D, y + p[1], z + p[2] * C - p[0] * D]); } });
        for (let j = 0; j < profile.length - 1; j++) for (let i = 0; i < n; i++) { const k = (i + 1) % n; sides.push([j * n + i, j * n + k, j * n + n + k, j * n + n + i]); cols.push(typeof color === 'function' ? color(j, i) : color); }
        for (const j of [0, profile.length - 1]) { sides.push(Array.from({ length: n }, (_, i) => j * n + i)); cols.push(typeof color === 'function' ? color(j ? j - 1 : 0, -1) : color); }
        B.solid(pts, sides, cols, more);
      },
      // Something soft with rounded corners, like bedding or folded clothes.
      puff(x, y, z, w, h, l, color, { a = 0, n = 12, m = 6, pow = .45, rough = 0, ...more } = {}) {
        const pts = [], sides = [], cols = [], C = cos(a), D = sin(a), e = v => Math.sign(v) * abs(v) ** pow;
        for (let j = 0; j <= m; j++) for (let i = 0; i < n; i++) { const u = (i + .5) / n * 2 * PI, v = -PI / 2 + (j + .0001) / m * PI * .9999, q = 1 + (hash(i * 2.3 + x, j * 1.3 + z) - .5) * rough, r = e(cos(v)), X = e(cos(u)) * r * w / 2 * q, Y = (e(sin(v)) + 1) * h / 2, Z = e(sin(u)) * r * l / 2 * q; pts.push([x + X * C + Z * D, y + Y, z + Z * C - X * D]); }
        for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const k = (i + 1) % n; sides.push([j * n + i, j * n + k, j * n + n + k, j * n + n + i]); cols.push(typeof color === 'function' ? color(j, i) : color); }
        B.solid(pts, sides, cols, more);
      },
      // Flat on the floor or a wall, without an outline.
      flat(a, b, c, d, color) { s.quad(a, b, c, d, color, .004); },
      floor(x0, z0, x1, z1, color, y = .02) { B.flat([x0, y, z0], [x0, y, z1], [x1, y, z1], [x1, y, z0], color); },
      spill(x, z, r, color, y = .05, seed = 1, n = 18) { const P = i => { const a = i / n * 2 * PI, q = r * (.8 + hash(i % n, seed) * .35); return [x + cos(a) * q, y, z + sin(a) * q]; }; for (let i = 0; i < n; i++) s.tri([x, y, z], P(i + 1), P(i), color, .004); }
    };
    return B;
  }
  const made = (world, make) => { let o = W3Shapes(world), m; m = world.model(s => make(kit(s, o))); return { m, o: world.model(s => o.copy(s)) }; };
  // The outline is made along with the shape, then handed over.
  const W3Shapes = world => { const t = []; return { tri: (...p) => t.push(p), copy: s => t.forEach(p => s.tri(...p)) }; };

  /* ---------- the room ---------- */
  const X = 24, Z0 = -10, Z1 = 50, TOP = 30, TABLE = 7.4, WIN = { x0: -12, x1: 6, y0: 8, y1: 25 }, HOLE = [1.4, 18.6], PHONE = [-3.4, 16.4];
  // What can be stood on or is in the way. soft: it bounces.
  const SOLIDS = [
    { id: 'futon', x0: -20.5, x1: -7, z0: 3, z1: 25, y1: 1.6 }, { x0: -21, x1: -7.8, z0: 3.4, z1: 17.8, y1: 2.75, soft: .3 }, { id: 'pillow', x0: -18, x1: -9.6, z0: 20, z1: 24.6, y1: 3, soft: .5 },
    { x0: -6.4, x1: -2.6, z0: 28, z1: 32, y1: 2.6 }, { x0: -6.2, x1: -2.4, z0: 32.4, z1: 36.4, y1: 5.1 },
    { id: 'table', x0: -2, x1: 12.5, z0: 22, z1: 35, y0: 6.2, y1: TABLE }, ...[[-1, 23], [11.5, 23], [-1, 34], [11.5, 34]].map(([x, z]) => ({ x0: x - .9, x1: x + .9, z0: z - .9, z1: z + .9, y1: 6.3 })),
    { id: 'chest', x0: -24, x1: -16, z0: 38.5, z1: 50, y1: 5 }, { id: 'sill', x0: -13, x1: 7, z0: 47.4, z1: 50, y1: 8 },
    { id: 'counter', x0: 10, x1: 24, z0: 42.6, z1: 50, y1: 9 }, { id: 'sponge', x0: 11, x1: 14.2, z0: 43.4, z1: 45.6, y0: 9, y1: 10.2, soft: 1 }, { x0: 19.9, x1: 22.1, z0: 46.9, z1: 49.1, y0: 17, y1: 19.9 }, { id: 'shelf', x0: 10, x1: 24, z0: 46.4, z1: 50, y0: 16.4, y1: 17 },
    { x0: 16, x1: 24, z0: 26, z1: 38, y1: 30 }, { x0: 16, x1: 24, z0: 11.2, z1: 12, y1: 30 },
    { x0: 17.4, x1: 23.6, z0: 12.6, z1: 16.6, y1: 3 }, { x0: 17.4, x1: 23.6, z0: 16.8, z1: 21, y1: 5.9 }, { x0: 17.4, x1: 23.6, z0: 21.2, z1: 25.6, y1: 8.8 }, { id: 'upper', x0: 16.4, x1: 24, z0: 12, z1: 19.6, y0: 10.9, y1: 11.7 },
    { x0: 12.4, x1: 16.6, z0: 14, z1: 20, y1: 1.3 },
    { x0: -22.5, x1: -15.5, z0: Z0, z1: -5, y1: 5.5 }, { x0: -8.1, x1: -2.7, z0: Z0, z1: -5, y1: 4 }, { x0: -22.2, x1: -16.6, z0: Z0, z1: -5, y1: 9.9 },
    { id: 'board', x0: 2.5, x1: 11.5, z0: 9.1, z1: 12.9, y1: 2.3 }, { id: 'step', x0: 5, x1: 24, z0: -3, z1: -2, y1: .7 }
  ];
  const BAGS = [[-19, 33.4, 4.3, 4.3, 0, 0], [-20, 45, 3.5, 3.6, 5, 1], [-9.6, 43.6, 3.8, 4, 0, 0], [-2, 44.6, 3.1, 3.2, 0, 1], [6.6, 42, 3.5, 3.9, 0, 0], [-11, -6.2, 3.7, 3.8, 0, 1], [-15.6, 1, 2.4, 2.4, 0, 1], [20.4, 5.6, 3.3, 3.4, 0, 1], [1.2, -7, 2.8, 2.9, 0, 0]].map(([x, z, r, h, y0, white]) => ({ x, z, r, h, y0, white, soft: 1, sq: 0, sv: 0 }));
  const WET = [[-8, 6, 3.4], [-5.4, 9.4, 3], [-4.2, 12.6, 2.4], [-9, 2.6, 2.2]];

  function build(world) {
    const R = {}, can = color => b => b.lathe(0, 0, 0, [[.8, -1.55], [1, -1.35], [1, 1.25], [.78, 1.5], [.78, 1.56]], (j, i) => i < 0 || j !== 1 ? H.steel : i === 1 ? H.white : color, { axis: 'x', n: 10 });
    const W = (name, make) => { R[name] = made(world, make); };
    W('floor', b => {
      // Six mats, the way they're laid in a real room, with the weave drawn in strips.
      b.floor(-X, Z0, X, Z1, H.edge, 0);
      for (const [x0, z0, x1, z1, across] of [[-24, -10, 0, 2], [-24, 2, -8, 26], [-8, 2, 8, 26], [8, 2, 24, 26, 0], [-24, 26, 0, 38, 1], [0, 26, 24, 38, 1], [-24, 38, 0, 50, 1], [0, 38, 24, 50, 1], [0, -2, 24, 2, 1]]) { const e = .55, n = Math.round((across ? z1 - z0 : x1 - x0) / .8); for (let i = 0; i < n; i++) { const q = i / n, r = (i + 1) / n, c = i % 2 ? H.mat : H.mat2; if (across) b.floor(x0, z0 + e + (z1 - z0 - 2 * e) * q, x1, z0 + e + (z1 - z0 - 2 * e) * r, c); else b.floor(x0 + e + (x1 - x0 - 2 * e) * q, z0, x0 + e + (x1 - x0 - 2 * e) * r, z1, c); } }
      b.spill(3.4, 7, 2.6, mix(H.mat2, H.wood, .3), .04, 5); b.spill(3.4, 7, 1.7, mix(H.mat, H.wood, .16), .05, 8);
      // Where shoes come off.
      for (let x = 5; x < 24; x += 3.8) for (let z = -10; z < -3; z += 3.5) b.floor(x, z, min(24, x + 3.8), min(-3, z + 3.5), (x * 10 + z * 2 | 0) % 2 ? H.stone : H.stone2, .05);
      b.box(14.5, 0, -2.5, 19, .7, 1, H.wood2, { top: H.wood });
      for (const [x, a] of [[9, .2], [11.6, -.12]]) { b.puff(x, .1, -6.4, 2, .6, 5, H.wood2, { a }); b.puff(x + .2 * sin(a), .5, -4.9, 2.2, 1.3, 2.2, H.red, { a }); }
      // The spilled cola, and the foam on it.
      WET.forEach(([x, z, r], i) => b.spill(x, z, r * 1.25, H.cola, .07 + i * .004, i + 3));
      for (let i = 0; i < 46; i++) { const [x, z, r] = WET[i % 4], a = hash(i, 2) * 6.3, d = r * hash(i, 5) ** .6, q = .35 + hash(i, 8) * .75; b.puff(x + cos(a) * d, 0, z + sin(a) * d, q * 2, q * 1.1, q * 2, i % 4 ? H.foam : H.tan, { pow: 1, n: 7, m: 4, line: .05 }); }
      // Flat garbage.
      for (const [x, z, a, c] of [[-3, 1, .4, H.white], [4, 18, -.5, H.white], [11, 38.6, .2, H.cream], [-12, 36, .9, H.white], [13.4, 7.4, -.3, H.white], [-3, 38.5, .3, H.cream]]) b.box(x, .06, z, 2.7, .05, 3.6, c, { a, line: .05 });
      b.box(8.4, .05, 20, 6, .7, 6, H.cream, { a: .5 }); b.box(8.4, .76, 20, 4.2, .05, 4.2, H.red, { a: .5, line: 0 });
      b.box(-1, .05, 38, 4.4, .8, 3, H.ink, { a: -.4, top: hex('#3d3852') }); b.box(-1, .86, 38, 3.6, .1, 2.2, H.red, { a: -.4, line: 0 }); for (const q of [-.2, .3]) b.box(-.4 + q, 1, 38.2 + q, 5.4, .16, .2, H.tan, { a: -.1 + q, line: .05 });
      for (const [x, z, a] of [[1, 12.6, .3], [4.4, 38.6, 1.2]]) { b.box(x, 0, z, 2.8, .5, 3.8, H.sky, { a, top: H.gold }); }
      for (const [x, z, c] of [[13.4, 24, H.pink], [17, 40, H.sky], [13, 11.2, H.green]]) b.puff(x, 0, z, 4, .7, 3, c, { rough: .5, a: x });
    });
    W('bed', b => {
      b.puff(-13.75, 0, 14, 13.6, 1.7, 22, H.white, { pow: .2, n: 16 }); b.puff(-13.8, 1.1, 22.3, 8.6, 2.2, 5, H.cream, { pow: .5 });
      b.puff(-14.4, 1.2, 10.6, 13.8, 1.6, 15, (j, i) => j > 3 && (i + 1) % 4 < 2 ? H.blue2 : H.blue, { pow: .32, n: 20, rough: .1, a: .06 });
      for (let i = 0; i < 26; i++) { const q = .35 + hash(i, 1) * .6, d = hash(i, 3); b.puff(-8 - d * 4.6, 2.3 + hash(i, 6) * .3, 4.5 + hash(i, 4) * 7 * (1 - d * .5), q * 2, q * 1.2, q * 2, i % 4 ? H.foam : H.tan, { pow: 1, n: 8, m: 4, line: .06 }); }
    });
    // Tipped over, with the mouth toward the bed.
    W('glass', b => b.lathe(-1, 1.75, 4.4, [[1.45, -3], [1.45, -2.7], [1.75, 2.8]], H.glass, { axis: 'x', a: PI + .25, n: 14 }));
    W('cola', b => { b.lathe(-1, 1.3, 4.4, [[1.05, -2.5], [1.15, 1.5]], H.cola, { axis: 'x', a: PI + .25, line: 0 }); });
    W('table', b => { b.box(5.25, 6.2, 28.5, 14.9, 1.2, 13.4, H.wood2, { top: H.wood, line: .13 }); for (let i = 1; i < 6; i++) b.box(5.25, 7.41, 22 + i * 2.2, 14.1, .02, .1, H.wood2, { line: 0 }); b.box(5.25, 5.3, 23.3, 12, .9, .7, H.wood2); b.box(5.25, 5.3, 33.7, 12, .9, .7, H.wood2); for (const [x, z] of [[-1, 23], [11.5, 23], [-1, 34], [11.5, 34]]) b.box(x, 0, z, 1.7, 6.2, 1.7, H.wood2, { line: .12 });
      b.box(6, TABLE, 24.6, 1.5, .5, 4.6, H.ink, { a: .9, top: hex('#454158') }); for (let i = 0; i < 6; i++) b.box(4.7 + i * .46, TABLE + .5, 25.6 - i * .36, .3, .12, .3, i ? H.steel : H.red, { a: .9, line: 0 });
      b.lathe(10.2, TABLE, 32.6, [[1.2, 0], [1.6, 2.6], [1.7, 2.7]], (j, i) => i % 4 < 2 ? H.red : H.white, { n: 12 }); b.box(10.4, TABLE + 1, 32.2, .18, 3.6, .18, H.tan, { tip: .4, line: .05 });
      // Two piles of comics to climb up on.
      const pile = (x, z, n, h, seed) => { for (let i = 0; i < n; i++) b.box(x + (hash(i, seed) - .5) * .5, i * h, z + (hash(seed, i) - .5) * .5, 3.7, h - .03, 3.9, [H.red, H.sky, H.gold, H.green, H.plum, H.pink][(i + seed) % 6], { a: (hash(i, seed + 2) - .5) * .22, line: .06 }); }; pile(-4.5, 30, 4, .65, 1); pile(-4.3, 34.4, 8, .64, 4); });
    W('mug', b => { b.lathe(0, 0, 0, [[1, 0], [1.1, .2], [1.1, 2], [1.15, 2.1]], H.cream, { n: 12 }); b.lathe(0, .9, 0, [[1.12, 0], [1.12, .5]], H.sky, { line: 0 }); b.box(1.5, .5, 0, .8, .35, .4, H.cream); b.box(1.5, 1.4, 0, .8, .35, .4, H.cream); b.box(1.8, .5, 0, .35, 1.25, .4, H.cream); });
    W('tea', b => b.lathe(0, 2, 0, [[.95, 0], [.95, .14]], hex('#9ab04a'), { line: 0 }));
    W('scissors', b => { b.box(0, 0, 1.1, .36, .2, 3, H.steel, { a: .18 }); b.box(0, .1, 1.1, .36, .2, 3, H.steel, { a: -.18 }); for (const q of [-1, 1]) b.lathe(q * .6, 0, -1, [[.62, 0], [.62, .32]], H.red, { n: 10 }); for (const q of [-1, 1]) b.lathe(q * .6, .33, -1, [[.3, 0], [.3, .02]], H.ink, { line: 0 }); });
    // Each wall goes away when the camera is behind it.
    W('back', b => { wall(b, [[-24, 24, 0, TOP]], 0); b.box(14, 0, Z0 + .3, 12.4, 20, .9, H.post2); b.box(14, 0, Z0 + .5, 10.8, 19.2, .9, H.door, { line: .1 }); b.box(14, 11, Z0 + 1.1, 8.6, 6.6, .3, H.door2); b.box(14, 8, Z0 + 1.1, 4, .7, .4, H.steel); b.box(18.2, 8.6, Z0 + 1.3, .8, 2.6, .5, H.gold); b.lathe(14, 14.4, Z0 + 1.3, [[.35, 0], [.35, .3]], H.ink, { axis: 'x', a: PI / 2 });
      for (const [x, y, w, h, c] of [[-19, 0, 7, 5.5, H.tan], [-19.4, 5.5, 5.6, 4.4, H.cream], [-5.4, 0, 5.4, 4, H.tan]]) { b.box(x, y, -7.4, w, h, 4.6, mix(c, H.wood, .28)); b.box(x, y + h, -7.4, 1, .03, 4.6, H.cream, { line: 0 }); } });
    W('left', b => { wall(b, [[Z0, Z1, 0, TOP]], 1);
      b.box(-20, 0, 44.2, 8, 5, 11.4, H.wood2, { top: H.wood, line: .11 }); for (let i = 0; i < 3; i++) for (const y of [.5, 2.7]) { b.box(-15.95, y, 40.4 + i * 3.8, .2, 1.8, 3.3, H.wood); b.box(-15.75, y + .7, 40.4 + i * 3.8, .3, .4, 1.1, H.ink, { line: 0 }); } });
    W('front', b => {
      const { x0, x1, y0, y1 } = WIN; wall(b, [[-24, x0, 0, TOP], [x1, 24, 0, TOP], [x0, x1, 0, y0], [x0, x1, y1, TOP]], 2);
      b.box(-3, y0 - .9, Z1 - 1.2, 20, .9, 2.8, H.wood2, { top: H.wood, line: .11 }); b.box(-3, y1, Z1, 20, 1, 1.4, H.post); for (const x of [x0 - .5, x1 + .5]) b.box(x, y0, Z1, 1, y1 - y0, 1.4, H.post); b.box(-3, y0 + 11.4, Z1 + .2, 18, .5, .5, H.post2, { line: .05 });
      // Curtain rail.
      b.lathe(-3, y1 + 1.6, Z1 - 1.4, [[.25, -13.5], [.25, 13.5]], H.gold, { axis: 'x', n: 8 });
    });
    W('kitchen', b => {
      b.box(17, 0, 46.6, 14, 8.3, 6.6, H.cream); b.box(17, 8.3, 46.3, 14.2, .7, 7.4, H.steel, { line: .1 }); for (const x of [12.3, 17, 21.7]) { b.box(x, .8, 43.1, 4.2, 6.8, .3, H.white); b.box(x + 1.4, 6, 42.9, .9, .4, .4, H.steel2, { line: .05 }); }
      b.box(18, 9.01, 45.8, 5, .03, 4, H.steel2, { line: 0 }); b.box(18, 9.05, 45.8, 4.2, .03, 3.2, hex('#7c8a9a'), { line: 0 }); b.lathe(18, 9, 48.9, [[.5, 0], [.4, .4], [.3, 4]], H.steel); b.box(18, 12.8, 47.6, .5, .5, 3, H.steel); b.box(18, 12, 46.3, .5, .9, .5, H.steel); b.lathe(19.3, 9, 48.9, [[.5, 0], [.5, .9]], H.red);
      for (let i = 0; i < 3; i++) b.lathe(21.8, 9 + i * .5, 44.6, [[1, 0], [1.6, .4], [1.6, .5]], i % 2 ? H.sky : H.white, { line: .06 });
      b.box(17, 16.4, 48.2, 14, .6, 3.6, H.wood2, { top: H.wood }); for (const x of [11, 23]) b.box(x, 14.6, 48.8, .5, 1.8, 2.2, H.wood2); b.lathe(12, 17, 48, [[1, 0], [1, 2.4], [.8, 2.7]], H.green); b.lathe(14.6, 17, 48.2, [[1.1, 0], [1.1, 1.7], [1.2, 2]], H.red);
      for (let x = 10; x < 24; x += 1.75) for (let y = 9.2; y < 16; y += 1.75) b.flat([x + .08, y, Z1 - .12], [x + .08, y + 1.6, Z1 - .12], [x + 1.67, y + 1.6, Z1 - .12], [x + 1.67, y, Z1 - .12], hash(x, y) < .2 ? hex('#c8dce0') : hex('#dfeaea'));
      // Rice cakes with an orange on top, on the counter for New Year's.
      b.box(14.9, 9, 48.6, 2.6, .5, 2.2, H.tan); b.puff(14.9, 9.5, 48.6, 2.6, 1, 2.2, H.white, { pow: .8 }); b.puff(14.9, 10.4, 48.6, 1.9, .8, 1.6, H.white, { pow: .8 }); b.puff(14.9, 11.1, 48.6, 1, .9, 1, hex('#f49a2c'), { pow: 1, line: .07 }); b.box(15, 11.9, 48.6, .5, .1, .3, H.green, { line: .04 });
    });
    W('sponge', b => { b.box(0, 0, 0, 3.2, .85, 2.2, H.gold, { line: .1 }); b.box(0, .85, 0, 3.2, .35, 2.2, H.green, { line: .1 }); });
    W('right', b => wall(b, [[Z0, Z1, 0, TOP]], 3));
    W('closet', b => {
      const open = hex('#5b4a4c');
      b.flat([23.8, 0, 12], [23.8, 30, 12], [23.8, 30, 26], [23.8, 0, 26], open); b.floor(16.4, 12, 24, 26, H.wood2, .1);
      b.box(20, 0, 11.6, 8.2, TOP, .8, H.wall2); b.box(16, 0, 11.6, 1, TOP, 1, H.post); b.box(16, 0, 38, 1, TOP, 1, H.post); b.box(16, 23.6, 25, 1.1, 1.1, 26, H.post); b.box(16.3, 24.6, 25, .3, 5.4, 26, H.wall, { line: 0 }); b.box(16.4, 0, 25, 1.2, .5, 26, H.post);
      b.box(20, 0, 26.2, 7.4, 23.6, .4, H.wall2);
      for (const [x, z] of [[16.9, 29.4], [16.3, 34.5]]) { b.box(x, .5, z, .4, 23.1, 6.6, H.ink, { line: .05 }); b.box(x - .1, 1, z, .4, 22.1, 5.9, H.cream, { line: 0 }); b.box(x - .16, 9, z, .4, 3, 5.9, hex('#8fa6b8'), { line: 0 }); b.lathe(x - .35, 10.5, z + (x > 16.5 ? 2 : -2), [[.6, 0], [.6, .1]], H.ink, { axis: 'x', line: 0 }); }
      b.box(20.2, 10.9, 15.8, 7.4, .8, 7.6, H.wood2, { top: H.wood });
      const C = [H.pink, H.sky, H.cream, H.green, H.plum, H.gold, H.blue2, H.red, H.tan], stack = (z, n, h, seed) => { for (let i = 0; i < n; i++) b.puff(20.5 + (hash(i, seed) - .5) * .7, i * h, z, 6.2, h * 1.12, 4.1, C[(i * 2 + seed) % 9], { pow: .35, rough: .06, n: 14, line: .07 }); };
      stack(14.6, 3, 1, 1); stack(18.9, 6, .98, 4); stack(23.4, 9, .975, 2);
      b.puff(21.6, 11.7, 13.9, 4, 2.2, 3, H.cream, { pow: .4 }); b.puff(21.6, 13.7, 13.9, 3.8, 1.8, 2.8, H.plum, { pow: .4 });
      b.lathe(20, 22, 19, [[.2, -6.8], [.2, 6.8]], H.steel, { axis: 'x', a: PI / 2, n: 8 });
      // Sleeves and things falling out.
      b.puff(14.6, 0, 17, 4.6, 1.5, 6.4, H.plum, { rough: .3 }); b.puff(13.6, .5, 15.4, 3, 1.1, 2.6, H.gold, { rough: .4, a: .5 }); b.puff(16.5, 1.2, 15, 1.6, 2, 2.2, H.sky, { rough: .3 });
      // The mirror.
      b.box(15.8, 1, 32, .5, 12.6, 5.6, H.wood2, { line: .1 }); b.box(15.5, 1.7, 32, .3, 11.2, 4.4, hex('#bfe0ec'), { line: 0 }); for (const q of [0, 1.1]) b.flat([15.33, 3 + q, 30.6], [15.33, 6.4 + q, 33], [15.33, 7.1 + q, 33], [15.33, 3.7 + q, 30.6], H.white);
    });
    W('ceiling', b => { for (let i = 0; i < 12; i++) b.flat([-X + i * 4, TOP, Z0], [-X + i * 4 + 4, TOP, Z0], [-X + i * 4 + 4, TOP, Z1], [-X + i * 4, TOP, Z1], i % 2 ? H.ceil : H.ceil2); for (const z of [5, 20, 35]) b.box(0, TOP - .5, z, 48, .5, .7, H.post); });
    W('lamp', b => { b.box(0, 0, 0, .14, 6, .14, H.ink, { line: 0 }); b.lathe(0, -2, 0, [[4.2, 0], [4.2, .5], [1, 2.2]], H.cream, { n: 16 }); });
    W('bulb', b => b.puff(0, -2.8, 0, 2, 1.7, 2, H.glow, { pow: 1, glow: 1 }));
    W('cord', b => { b.box(0, -11.8, 0, .1, 11.8, .1, H.white, { line: 0 }); b.lathe(0, -13, 0, [[.16, 1.3], [.5, .3], [.3, 0]].reverse(), H.gold, { n: 8 }); });
    W('shirt', b => { const P = [[-1, 0], [1, 0], [2, -.5], [4, -3.2], [2.9, -4.3], [1.9, -3], [1.9, -8], [-1.9, -8], [-1.9, -3], [-2.9, -4.3], [-4, -3.2], [-2, -.5]]; slab(b, P, .5, H.white); b.box(-.3, -1.6, 0, .05, 1.6, 1.2, H.steel, { line: 0 }); for (let i = 0; i < 4; i++) b.box(-.28, -2.6 - i * 1.5, 0, .1, .3, .3, H.steel2, { line: 0 }); for (const [y, z, a] of [[-3, 1, .7], [-4.6, -1, -.6], [-6.2, .9, .5], [-7, -.8, -.4]]) b.box(-.28, y, z, .06, .14, 1.5, H.steel2, { line: 0 }); b.box(0, 0, 0, .2, 1.3, .2, H.ink, { line: 0 }); });
    W('board', b => { b.box(0, 1.7, 0, 9, .6, 3.8, H.steel, { top: H.blue2, line: .11 }); for (const q of [-1, 1]) { b.box(q * 3, 0, 0, .4, 1.7, 3, H.steel2); } });
    W('laid', b => { b.puff(-.4, 2.2, 0, 5.4, .5, 3, H.white, { pow: .3 }); b.puff(2.9, 2.2, 0, 1.4, .6, 1.4, H.white); for (const [x, z, a] of [[-2, .5, .5], [0, -.6, -.4], [1, .7, .9]]) b.box(x, 2.72, z, 1.3, .04, .13, H.steel2, { a, line: 0 }); });
    W('iron', b => { b.puff(0, 0, 0, 3.4, .5, 2, H.steel); b.puff(-.1, .4, 0, 3, 1.1, 1.7, H.red); b.box(-.2, 1.9, 0, 2, .35, .5, H.ink); b.box(-1, 1.3, 0, .35, .8, .4, H.ink); });
    for (const [n, c] of [['canRed', H.red], ['canBlue', H.sky], ['canGreen', H.green]]) W(n, can(c));
    W('cap', b => b.lathe(0, 0, 0, [[.62, -.16], [.5, .16]], H.gold, { n: 10, line: .07 }));
    W('paper', b => b.puff(0, -.6, 0, 1.3, 1.2, 1.3, H.white, { pow: .9, rough: .5, n: 7, m: 5, line: .07 }));
    W('cup', b => b.lathe(0, 0, 0, [[.75, -1], [1.05, 1], [1.1, 1.1]], (j, i) => i < 0 || i % 3 ? H.white : H.red, { axis: 'x', n: 12 }));
    for (const white of [0, 1]) W('bag' + white, b => { const c = white ? H.bag2 : H.bag, d = mix(c, H.ink, white ? .14 : .3); b.lathe(0, 0, 0, [[.84, 0], [1, .2], [.99, .46], [.84, .72], [.55, .91], [.2, 1], [.13, 1.06], [.13, 1.1]], (j, i) => (i * 5 + j * 3) % 7 ? c : d, { n: 14, rough: .09, line: .035 }); for (const q of [-1, 1]) b.solid([[0, 1.04, -.07], [0, 1.04, .07], [q * .34, 1.28, .1], [q * .3, 1.34, -.08], [q * .1, 1.16, 0]], [[0, 1, 2, 3], [0, 3, 4], [1, 2, 4], [0, 1, 4], [2, 3, 4]], c, { line: .03 }); if (white) for (const [x, y, z, k] of [[.5, .5, -.72, H.red], [-.55, .4, -.7, H.sky], [0, .3, -.9, H.green]]) b.puff(x, y, z, .26, .2, .2, mix(k, c, .5), { line: 0, n: 6, m: 4 }); });
    W('phone', b => { b.box(0, 0, 0, 1.7, .3, 3.2, H.ink, { line: .1 }); });
    W('screen', b => b.box(0, .31, 0, 1.4, .03, 2.7, hex('#8fe0ff'), { glow: 1, line: 0 }));
    W('jar', b => b.lathe(0, 0, 0, [[1.1, 0], [1.25, .3], [1.25, 2.2], [.9, 2.6]], H.glass, { n: 12 }));
    W('lid', b => b.lathe(0, 2.6, 0, [[1, 0], [1, .5]], H.red, { n: 12 })); W('coins', b => { for (let i = 0; i < 7; i++) b.lathe((hash(i, 1) - .5) * 1.1, .15 + i * .18, (hash(i, 2) - .5) * 1.1, [[.5, 0], [.5, .17]], H.gold, { n: 8, line: .03 }); });
    for (const side of [0, 1]) W('pane' + side, b => { b.box(0, 0, 0, 9, 17, .1, H.glass, { line: 0 }); });
    // The pane with the hole: glass all around a circle, and the cracks.
    const [hx, hy] = HOLE, P0 = [-3, WIN.y0], P1 = [6, WIN.y1], n = 28;
    R.broken = { m: world.model(s => { const ray = a => { const u = cos(a), v = sin(a), t = min(u > 0 ? (P1[0] - hx) / u : u < 0 ? (P0[0] - hx) / u : 1e9, v > 0 ? (P1[1] - hy) / v : v < 0 ? (P0[1] - hy) / v : 1e9); return [hx + u * t, hy + v * t, 0]; }, corner = [[P1[0], P1[1]], [P0[0], P1[1]], [P0[0], P0[1]], [P1[0], P0[1]]].map(([x, y]) => (Math.atan2(y - hy, x - hx) + 2 * PI) % (2 * PI)), as = [...Array.from({ length: n }, (_, i) => i / n * 2 * PI), ...corner].sort((a, b) => a - b), rim = i => { const a = as[i % as.length], r = i % 2 ? .78 : 1.05; return [hx + cos(a) * r, hy + sin(a) * r, 0]; }; as.forEach((a, i) => { const b = as[(i + 1) % as.length]; s.quad(rim(i), ray(a), ray(b), rim(i + 1), H.glass, .004); }); }) };
    R.cracks = { m: world.model(s => { const thin = (a, b, w) => { const u = unit([b[1] - a[1], a[0] - b[0], 0]).map(v => v * w); s.quad([a[0] - u[0], a[1] - u[1], 0], [a[0] + u[0], a[1] + u[1], 0], [b[0] + u[0] * .3, b[1] + u[1] * .3, 0], [b[0] - u[0] * .3, b[1] - u[1] * .3, 0], H.white, 1); }; for (let i = 0; i < 9; i++) { const a = i * .7 + .2, p = (q, r) => [hx + cos(q) * r, hy + sin(q) * r, 0]; thin(p(a, .85), p(a + .2, 2.2), .07); thin(p(a + .2, 2.2), p(a + .04, 3.3 + hash(i, 3) * 2.6), .05); if (i % 2) thin(p(a + .2, 2.2), p(a + .62, 2.9), .04); } for (let i = 0; i < 16; i++) { const a = i / 16 * 2 * PI, b = (i + 1) / 16 * 2 * PI; thin([hx + cos(a) * .95, hy + sin(a) * .95], [hx + cos(b) * .95, hy + sin(b) * .95], .08); } }) };
    // Light through the hole, down to the floor.
    R.beam = { m: world.model(s => { const n = 10, a = [hx, hy, Z1 - .1], e = [PHONE[0] - .6, .1, PHONE[1]], P = (o, r, r2, i) => { const t = i / n * 2 * PI; return [o[0] + cos(t) * r, o[1] + sin(t) * r2, o[2] + (r2 < .2 ? sin(t) * r * 1.5 : 0)]; }; for (let i = 0; i < n; i++) s.quad(P(a, .8, .8, i), P(a, .8, .8, i + 1), P(e, 2.7, 0, i + 1), P(e, 2.7, 0, i), hex('#fff0b8'), 1); }) };
    R.patch = { m: world.model(s => { const n = 20; for (let i = 0; i < n; i++) { const P = q => { const t = q / n * 2 * PI; return [PHONE[0] - .6 + cos(t) * 2.7, .1, PHONE[1] + sin(t) * 4]; }; s.tri([PHONE[0] - .6, .1, PHONE[1]], P(i), P(i + 1), hex('#fff0b0'), 1); } }) };
    R.under = { m: world.model(s => { const b = kit(s), c = hex('#1c1830'); b.floor(-1.4, 23, 13.1, 36.4, c, .09); b.floor(13, 11, 24, 38, c, .085); b.floor(-20, 2.4, -6.2, 27, c, .03); b.floor(9, 41.4, 24, 50, c, .08); b.floor(-24, 37.6, -15, 50, c, .08); }) };
    // Outside: gray blocks across the street, and the wires.
    R.outside = { m: world.model(s => { const b = kit(s); for (let i = 0; i < 16; i++) { const x = -78 + i * 11, h = 14 + hash(i, 1) * 26, z = 96 + hash(i, 2) * 36, c = mix(hex('#8b95a6'), hex('#747e92'), hash(i, 3)); b.box(x, -40, z, 11, 40 + h, 12, c, { line: 0 }); for (let y = -4; y < h - 3; y += 4.4) for (let q = -1; q < 2; q++) { const lit = hash(i * 7 + q, y) < .16; b.flat([x + q * 3.2 - .9, y, z - 6.1], [x + q * 3.2 - .9, y + 2.4, z - 6.1], [x + q * 3.2 + .9, y + 2.4, z - 6.1], [x + q * 3.2 + .9, y, z - 6.1], lit ? hex('#f4dfa0') : hex('#5c667a')); } } for (let j = 0; j < 3; j++) for (let i = 0; i < 20; i++) { const P = q => [-60 + q * 6, 19 + j * 2.6 - sin(q / 20 * PI) * 5, 66 + j]; const a = P(i), e = P(i + 1); s.quad(a, [a[0], a[1] + .22, a[2]], [e[0], e[1] + .22, e[2]], e, H.ink, .004); } b.box(-24, -40, 67, 1.6, 70, 1.6, hex('#6c6a72'), { line: 0 }); b.box(-24, 22, 67, 9, .8, .8, hex('#6c6a72'), { line: 0 }); }) };
    return R;
  }
  // One wall made of pieces [from, to, bottom, top]. side: 0 behind, 1 left, 2 window, 3 right.
  function wall(b, pieces, side) {
    const at = (u, y, off = 0) => side === 0 ? [u, y, Z0 + off] : side === 2 ? [u, y, Z1 - off] : side === 1 ? [-X + off, y, u] : [X - off, y, u];
    for (const [a, e, lo, hi] of pieces) { b.flat(at(a, lo), at(a, hi), at(e, hi), at(e, lo), H.wall); if (lo < 1) b.flat(at(a, 0, .04), at(a, min(hi, 3.2), .04), at(e, min(hi, 3.2), .04), at(e, 0, .04), H.wall2); }
    const bar = (u, y, w, h, t = .5) => { const p = at(u, y, t / 2); b.box(p[0], y, p[2], side % 2 ? t : w, h, side % 2 ? w : t, H.post, { line: .07 }); };
    const [a, e] = side % 2 ? [Z0, Z1] : [-24, 24], mid = (a + e) / 2; bar(mid, 25.4, e - a, 1); for (const u of side % 2 ? [Z0 + .6, 2, 22, 36, Z1 - .6] : [-23.4, 23.4]) bar(u, 0, 1.2, TOP, .7);
    for (const [q, w, lo, hi] of pieces) if (lo < 1) bar((q + w) / 2, 0, w - q, .9, .3);
    if (side === 1) for (const [z, y, r] of [[3, 20, 3], [5.6, 22, 2.2], [46, 27, 3]]) for (let i = 0; i < 14; i++) { const P = k => { const t = k / 14 * 2 * PI, s = r * (.8 + hash(k % 14, z) * .35); return [-X + .05, y + sin(t) * s, z + cos(t) * s]; }; b.flat(P(i), P(i + 1), [-X + .05, y, z], [-X + .05, y, z], mix(H.wall, H.wall2, .8)); }
  }
  function slab(b, P, t, color) { const n = P.length, pts = [...P.map(([z, y]) => [-t / 2, y, z]), ...P.map(([z, y]) => [t / 2, y, z])]; // Cut into pieces that don't fold in, so the outline comes out right.
    const part = list => { const p = [...list.map(i => pts[i]), ...list.map(i => pts[i + n])], m = list.length; b.solid(p, [list.map((_, i) => i), list.map((_, i) => i + m), ...list.map((_, i) => [i, (i + 1) % m, (i + 1) % m + m, i + m])], color, { line: .1 }); }; part([0, 1, 2, 5, 6, 7, 8, 11]); part([2, 3, 4, 5]); part([8, 9, 10, 11]); }

  // The calendar page, drawn flat and hung on the wall.
  const page = () => { const art = document.createElement('canvas'); art.width = 240; art.height = 330; const c = art.getContext('2d'), k = PokemonScenes.kit(c, 240, 330, 1); k.box = (f, x, y, w, h) => { c.fillStyle = f; c.fillRect(x, y, w, h); }; k.round = (f, x, y, w, h, r) => { c.fillStyle = f; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); }; k.sign = (ja, en, x, y, size, color = '#fff') => { c.font = `${size}px DotGothic16, monospace`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = color; c.fillText(ja, x, y); }; k.box('#262236', 0, 8, 240, 322); S.calendar(k, 8, 24, 4.1, ['12月', '31', '木曜日', '']); return { art, box: [0, 0, 360, 495] }; };

  /* ---------- playing it ---------- */
  const STEP = 1.5, G = 32, TALL = 2.7;
  const stretch = (m, y) => { for (const i of [4, 5, 6]) m[i] *= y; return m; };
  function room3d(g) {
    const sky = { s0: hex('#c9d0d6'), s1: hex('#a9b6c6'), s2: hex('#8b9bb2'), sun: hex('#30302c'), at: [.1, .2, -1], tint: [1, 1, 1], star: 0 };
    const A = S.arena(g, { ground: () => -40, paint: () => hex('#6c7282'), cols: [-90, 0, 90], step: 40, reach: 1, fog: [90, 260], sky: () => sky });
    if (!A) return false;
    const { world, b } = A, R = build(world), calendar = page(), keyed = matchMedia('(hover: hover) and (pointer: fine)').matches; world.sharp = 2;
    g.tools = g.has('read') ? [S.phoneButton(g)] : [];

    /* what to do next, shown for a moment and again when nothing has happened for a while */
    const aim = () => !g.has('ironed') ? g.has('iron') ? 'Iron the shirt' : g.has('needsiron') ? 'Borrow an iron' : 'Get dressed' : !g.has('fitted') ? g.has('suit') ? 'Try on the suit' : 'Borrow a suit' : 'Go to the station';
    let told = 0, idle = 0; const goals = () => { told = 6; g.goal(aim()); };
    const beats = S.homeBeats(g, goals);
    const wantsShirt = () => !g.has('ironed') && !g.has('iron'), wantsOut = () => g.has('fitted') || g.has('needsiron') && !g.has('iron') && !g.has('ironed') || g.has('ironed') && !g.has('suit') && !g.has('dressed');
    const board = () => g.has('iron') || g.has('ironed'), there = o => o.id !== 'board' || board();

    /* state */
    const fresh = !g.has('awake'), inBed = fresh || !['needsiron', 'iron', 'ironed'].some(g.has); Object.assign(b, inBed ? { d: -14, z: 11.5, y: 2.75 } : { d: 14, z: -5.4, y: 0 }, { vx: 0, vy: 0, vz: 0, face: 1, shown: 0, ground: true, sq: 0, sv: 0, step: 0, air: 0, drip: inBed ? 25 : 0 }); b.shown = b.y;
    let open = false, slid = 0, dark = false, swing = 0, swingV = 0, pull = 0, water = 0, busy = 0, near = null, jump = 0, walked = 0, goTo = null, buzz = 0, focus = null, zoom = inBed ? 0 : .35, t0 = 0, kicked = 0, steps = 0, spare = null;
    const cam = { yaw: inBed ? .42 : 0, up: 0, x: 0, y: 0, z: 0, tx: 0, ty: 0, tz: 0, set: false };
    const items = [['canRed', 1.6, 20], ['canBlue', 5.6, 15.6], ['canGreen', 7.4, 31], ['canRed', 11.4, 39.4], ['canBlue', -9, 29.4], ['canRed', 4, 2], ['canGreen', -6, -2], ['canRed', -5, 20], ['cap', 0, 9.4], ['cap', 9, 5], ['cap', 3, 40.4], ['paper', 2.6, 24.4], ['paper', -11, 31], ['paper', 11.4, 2], ['paper', -5.4, 40.4], ['cup', 9.4, 26.4], ['cup', -14, 30], ['cup', 17.6, 1]].map(([kind, x, z], i) => ({ kind, x, z, y: 0, vx: 0, vy: 0, vz: 0, r: { cap: .18, paper: .6 }[kind] || 1, yaw: i * 1.9, roll: 0, flat: kind === 'cap' }));

    /* standing and bumping */
    const over = (o, x, z, q = 0) => o.r ? hypot(x - o.x, z - o.z) < o.r : x > o.x0 - q && x < o.x1 + q && z > o.z0 - q && z < o.z1 + q;
    const topOf = (o, x, z) => o.r ? o.y0 + o.h * (1 - (hypot(x - o.x, z - o.z) / o.r) ** 3) : o.y1;
    const all = [...SOLIDS, ...BAGS];
    function under(x, z, y) { let best = 0, what = null; for (const o of all) { if (!there(o) || !over(o, x, z)) continue; const t = topOf(o, x, z); if (t <= y + STEP && t > best) { best = t; what = o; } } return { y: best, what }; }
    function push(p, r, tall) {
      for (let n = 0; n < 2; n++) for (const o of all) {
        if (!there(o) || (o.y0 || 0) > p.y + tall) continue;
        if (o.r) { const d = hypot(p.x - o.x, p.z - o.z), q = hold((p.y + STEP - o.y0) / o.h, 0, 1), edge = o.r * Math.cbrt(1 - q); if (q < 1 && d < edge) { const k = edge / (d || .01); p.x = o.x + (p.x - o.x) * k; p.z = o.z + (p.z - o.z) * k; p.hit = o; } }
        else if (o.y1 > p.y + STEP && o.x1 - o.x0 < 2.5) { const x = (o.x0 + o.x1) / 2, z = (o.z0 + o.z1) / 2, d = hypot(p.x - x, p.z - z), k = (o.x1 - o.x0) / 2 + r; if (d < k) { p.x = x + (p.x - x) / (d || .01) * k; p.z = z + (p.z - z) / (d || .01) * k; p.hit = o; } } // a table leg, which is easy to slip past
        else if (o.y1 > p.y + STEP && over(o, p.x, p.z, r)) { const gaps = [p.x - (o.x0 - r), o.x1 + r - p.x, p.z - (o.z0 - r), o.z1 + r - p.z], i = gaps.indexOf(min(...gaps)); if (i < 2) p.x += i ? gaps[1] : -gaps[0]; else p.z += i > 2 ? gaps[3] : -gaps[2]; p.hit = o; p.side = i; }
      }
      p.x = hold(p.x, -X + r, X - r); p.z = hold(p.z, Z0 + r, Z1 - r);
    }

    /* things to use: one button shows when they're close, and nothing happens until it's pressed */
    const SPOTS = [
      { name: 'Read', at: [PHONE[0], 0, PHONE[1]], r: 2.6, on: () => !g.has('read'), look: [[-4, 4.5, 11], [PHONE[0], .2, PHONE[1]]], async run() { S.openMessages(g); await g.wait(60); g.tools = [S.phoneButton(g)]; } },
      { name: 'Look', at: [19.4, 11.7, 16], r: 4, on: wantsShirt, look: [[10.6, 15, 18], [20, 17, 16]], run: () => beats.closet() },
      { name: 'Iron', at: [7, 0, 11], r: 6, on: () => g.has('iron') && !g.has('ironed'), look: [[7, 8, 4], [7, 2, 11]], run: () => beats.closet() },
      { name: 'Try on', at: [13.6, 0, 32], r: 3.4, on: () => g.has('ironed') && !g.has('fitted') && (g.has('suit') || g.has('dressed')), look: [[6, 4.6, 32], [14, 3.4, 32]], run: () => beats.closet() },
      { name: 'Go out', at: [14, 0, -7.4], r: 4, look: [[14, 4, 4], [14, 7, -10]], run: () => beats.door() },
      { get name() { return open ? 'Close' : 'Open'; }, at: [-3, 8, 48.6], r: 5.5, look: [[-5, 13, 33], [-3, 15, 50]], async run() { open = !open; M.sound('clunk'); if (open) { await g.wait(700); await g.say('home.window', g.hero); } } },
      { name: 'Look', at: [-22, 0, 29.4], r: 3, look: [[-12, 11, 29.4], [-24, 13, 29.4]], run: () => g.say('home.calendar', g.hero) },
      { name: 'Look', at: [-13.8, 2.6, 20.4], r: 2.6, look: [[-9, 9, 8], [-13, 1, 17]], run: () => g.say('home.futon', g.hero) },
      { name: 'Drink', at: [2, TABLE, 31], r: 2.6, on: () => !g.has('tea'), async run() { M.sound('glug'); g.flag('tea'); g.num('buzz', min(6, g.num('buzz') + 1)); } },
      { name: 'Take', at: [9.2, TABLE, 30.6], r: 2.6, on: () => !g.num('bscissors'), async run() { g.carry('scissors'); M.sound('flick'); A.burst(9.2, TABLE + .5, 30.6, 8, H.gold, 6); } },
      { name: 'Drink', at: [18, 9, 45.2], r: 2.8, look: [[17, 14, 37], [18, 11, 47]], async run() { water = 1.4; M.sound('glug'); g.num('tummy', max(0, g.num('tummy') - 2)); await g.wait(1100); } },
      { name: 'Look', at: [21, 17, 48], r: 3.8, on: () => !g.has('jar'), look: [[19, 20, 39], [21, 18.4, 48]], async run() { if (await beats.jar()) A.burst(21, 19, 47.6, 16, H.gold, 9); } }
    ];
    async function use(o) {
      if (busy) return; busy++; near = null; goTo = null; b.vx = b.vz = 0; focus = o.look || null; label();
      await g.wait(o.look ? 350 : 0); await o.run(); busy--; focus = null; idle = 0; told = max(told, 1.5); label();
    }
    g.tryOn = () => { if (!busy && g.has('ironed') && !g.has('fitted')) use(SPOTS[3]); };
    g.ironing = () => { if (!busy && near === SPOTS[2]) use(near); };

    /* controls: slide to walk, a button to jump, and one to use what's close */
    const pad = A.pad({ quiet: false, tap });
    const leap = () => { jump = .18; }, T = A.thumbs = S.thumbs(g, [{ at: 'a1', name: 'Jump', key: [' '], big: true, color: '#38a060', down: leap }, { at: 'b1', name: 'Use', key: ['Enter', 'x', 'e'], big: true, color: '#f0882c', down: () => near && use(near) }]);
    T.el.classList.add('flat-pad'); const useB = T.on.Use.el, word = useB.querySelector('span');
    if (!document.getElementById('flat-style')) document.head.append(M.make('style', { id: 'flat-style', textContent: '.flat-pad .run-button:first-child { visibility: visible !important; transform: none !important; opacity: .82; width: 84px !important; height: 84px !important; } .flat-pad .run-button:first-child.down { transform: scale(.93) !important; opacity: 1; } .flat-pad.off, .held .flat-pad { display: none; }' }));
    function label() { T.el.classList.toggle('off', busy > 0); pad.el.hidden = busy > 0; useB.classList.toggle('ready', !!near && !busy); if (near && word.textContent !== near.name) word.textContent = near.name; useB.setAttribute('aria-label', near ? near.name : 'Use'); useB.tabIndex = near ? 0 : -1; }
    // Another finger, or the other mouse button, looks around.
    const hands = { ...pad.hands, down(x, y, n) { if (busy) return; if (pad.from) { spare = [n, x]; return; } pad.hands.down(x, y, n); }, move(x, y, n) { if (spare?.[0] === n) { cam.yaw += (x - spare[1]) * .007; spare[1] = x; return; } pad.hands.move(x, y, n); }, up(x, y, n) { if (spare?.[0] === n) { spare = null; return; } pad.hands.up(x, y, n); } };
    // A tap on the floor, or on top of something, walks there.
    function tap(px, py) {
      if (busy || !cam.ray) return; const d = cam.ray(px / g.W * 2 - 1, 1 - py / 300);
      for (let s = 2; s < 80; s += .25) { const x = cam.x + d[0] * s, y = cam.y + d[1] * s, z = cam.z + d[2] * s; if (abs(x) > X || z < Z0 || z > Z1) return; if (y <= under(x, z, y + .3 - STEP).y + .05) { goTo = { x, z, t: 0, best: 1e9 }; return; } }
    }

    function move(dt) {
      pad.tick(dt); jump -= dt; kicked -= dt; if (busy) { pad.steer = pad.lift = 0; jump = 0; }
      const l = min(1, hypot(pad.steer, pad.lift)), fx = sin(cam.yaw), fz = cos(cam.yaw); let wx = 0, wz = 0;
      if (l > .05) { goTo = null; const a = pad.steer, f = -pad.lift, k = l / hypot(a, f); wx = (fx * f + fz * a) * k; wz = (fz * f - fx * a) * k; walked += dt; }
      else if (goTo) { const dx = goTo.x - b.d, dz = goTo.z - b.z, d = hypot(dx, dz); goTo.t += dt; if (d < goTo.best - .3) { goTo.best = d; goTo.t = 0; } if (d < .7 || goTo.t > .8) goTo = null; else { wx = dx / d; wz = dz / d; walked += dt; } }
      const wet = b.ground && b.y < .3 && WET.some(([x, z, r]) => hypot(b.d - x, b.z - z) < r), top = 11.5 * g.speed(), grip = (b.ground ? wet ? 2.2 : 11 : 6) * dt;
      b.vx += (wx * top - b.vx) * min(1, grip); b.vz += (wz * top - b.vz) * min(1, grip);
      const fast = hypot(b.vx, b.vz), side = b.vx * fz - b.vz * fx; if (abs(side) > 1.2) b.face = Math.sign(side);
      if (l > .05 || goTo || jump > 0) idle = 0; else idle += dt;
      // Up in the air, and back down.
      if (jump > 0 && (b.ground || b.air < .1)) { const s = b.on?.soft; b.vy = s ? 15 + 8 * s : 14.6; b.ground = false; b.air = 1; jump = 0; b.sv = 7; M.sound(s ? 'boing' : 'flick'); if (s) b.on.sv = -7; }
      b.vy -= G * dt; b.air += dt; const was = b.y, p = { x: b.d + b.vx * dt, z: b.z + b.vz * dt, y: b.y }; push(p, .8, TALL); b.d = p.x; b.z = p.z; b.y += b.vy * dt;
      if (b.vy > 0) for (const o of all) if (o.y0 && !o.r && there(o) && over(o, b.d, b.z) && was + TALL <= o.y0 + .1 && b.y + TALL > o.y0) { b.y = o.y0 - TALL; b.vy = 0; }
      const u = under(b.d, b.z, max(was, b.y)); b.on = b.ground ? u.what : null;
      if (b.y <= u.y && (b.vy <= 0 || u.y > was + .2)) {
        const hard = -b.vy; if (!b.ground || u.what?.soft) { if (u.what?.soft && hard > 7) { b.vy = jump > 0 ? 15 + 8 * u.what.soft : min(15, hard * .72); if (jump > 0) jump = 0; u.what.sv = -min(9, hard * .5); b.ground = false; b.air = 1; b.sv = 5; M.sound('boing'); b.y = u.y; return; } if (hard > 8) { b.sv = -hard * .35; M.sound('tap'); for (let i = 0; i < 6; i++) A.puff({ x: b.d, y: u.y + .2, z: b.z, vx: (say() - .5) * 8, vy: 1, vz: (say() - .5) * 8, r: .5, life: .4, color: H.cream, soft: true }); } if (u.what?.r && hard > 2) u.what.sv = -hard * .3; }
        b.y = u.y; b.vy = 0; b.ground = true; b.air = 0; b.on = u.what;
      } else if (b.ground && b.y - u.y < .9 && b.vy <= 0) { b.y = u.y; b.vy = 0; b.air = 0; b.on = u.what; } else b.ground = false;
      // Steps, and what's stuck to their feet.
      if (b.ground && fast > 2) { b.step += dt * fast * .95; if (Math.floor(b.step / PI) !== steps) { steps = Math.floor(b.step / PI); M.sound(wet ? 'plip' : 'step'); if (wet) { b.drip = 20; for (let i = 0; i < 5; i++) A.puff({ x: b.d, y: .3, z: b.z, vx: (say() - .5) * 6, vy: 2 + say() * 3, vz: (say() - .5) * 6, r: .45, life: .5, color: say() < .3 ? H.tan : H.foam }); } } } else b.step = 0;
      b.drip -= dt; if (b.drip > 0 && say() < dt * 5) A.puff({ x: b.d + (say() - .5) * 1.4, y: b.shown + 1 + say(), z: b.z, vy: -4, r: .22, life: .4, color: H.cola });
      // The cord over the table.
      const c = cordEnd(); if (pull <= 0 && hypot(c[0] - b.d, c[2] - b.z) < 1.5 && b.y + TALL > c[1] && b.y < c[1] + 1) { pull = .7; dark = !dark; swingV += 2.4 * (Math.sign(b.vx) || 1); M.sound('tick'); } pull -= dt;
      swingV += (-swing * 9 - swingV * .7) * dt; swing += swingV * dt;
    }
    const cordEnd = () => [7.6 + sin(swing) * 12.6, 25.4 - cos(swing) * 12.8 - (pull > .45 ? .6 : 0), 28];
    function roll(dt) {
      for (const o of items) {
        const dx = o.x - b.d, dz = o.z - b.z, d = hypot(dx, dz), v = hypot(b.vx, b.vz);
        if (d < o.r + .95 && abs(b.y - o.y) < 1.6 && v > 1) { const k = o.kind === 'paper' ? 1.1 : 1.35; o.vx = dx / (d || 1) * v * .7 + b.vx * k * .6; o.vz = dz / (d || 1) * v * .7 + b.vz * k * .6; o.vy = o.kind === 'cap' ? 5 : o.kind === 'paper' ? 4 : 2; o.yaw = Math.atan2(o.vx, o.vz); if (kicked < 0) { kicked = .18; M.sound(o.kind === 'paper' ? 'flick' : o.kind === 'cap' ? 'tick' : 'can'); } }
        const s = hypot(o.vx, o.vz); if (s < .05 && o.y <= 0) continue;
        o.vy -= G * dt; o.x += o.vx * dt; o.z += o.vz * dt; o.y += o.vy * dt; if (o.y < 0) { o.y = 0; o.vy = o.vy < -3 ? -o.vy * .4 : 0; }
        const p = { x: o.x, z: o.z, y: o.y - STEP + .2 }; push(p, o.r, 1.6); if (abs(p.x - o.x) > .001) { o.vx *= -.5; o.x = p.x; } if (abs(p.z - o.z) > .001) { o.vz *= -.5; o.z = p.z; } if ((p.hit || abs(o.x) > X - 1.2) && s > 4 && kicked < 0) { kicked = .2; M.sound(o.kind === 'paper' ? 'flick' : 'can'); }
        const drag = max(0, 1 - dt * (o.kind === 'paper' ? 1.8 : .75)); o.vx *= drag; o.vz *= drag; if (s < .5) { o.vx *= .9; o.vz *= .9; } o.roll += s * dt / o.r; if (s > 1) o.yaw = Math.atan2(o.vx, o.vz);
      }
      for (const o of [...BAGS, b, ...SOLIDS.filter(o => o.soft)]) { o.sq ||= 0; o.sv ||= 0; o.sv += (-o.sq * 190 - o.sv * 11) * dt; o.sq = hold(o.sq + o.sv * dt, -.4, .35); }
    }

    /* the camera: low, behind them, turning to where they're going */
    const ZONES = [[13, 25, 11, 26.5, PI / 2], [13, 24, 27, 37, PI / 2], [5, 24, -10, -3.5, PI], [9, 24, 40, 50, .12], [-14, 8, 45, 50, 0, 3.4]];
    function look(dt) {
      const slim = g.W < 480, zone = ZONES.find(([x0, x1, z0, z1]) => b.d > x0 && b.d < x1 && b.z > z0 && b.z < z1), side = hold(pad.steer, -1, 1), turn = a => { while (a > PI) a -= 2 * PI; while (a < -PI) a += 2 * PI; return a; };
      if (!busy) { if (zone && !spare && (zone[4] !== PI || b.vz < -1 || cam.door)) { cam.yaw += turn(zone[4] - cam.yaw) * min(1, dt * 2.2); if (zone[4] === PI) cam.door = true; } else { cam.door = false; cam.yaw += side * dt * 1.55 * (pad.lift > .6 ? .35 : 1); if (goTo) cam.yaw += turn(Math.atan2(goTo.x - b.d, goTo.z - b.z) - cam.yaw) * min(1, dt * 1.6); } }
      zoom = min(1, zoom + dt * .55); const ease = zoom * zoom * (3 - 2 * zoom), back = (slim ? 13.6 : 11) * (.55 + .45 * ease), fx = sin(cam.yaw), fz = cos(cam.yaw);
      b.shown += (b.y - b.shown) * min(1, dt * 16); cam.up += ((zone?.[5] || 0) - cam.up) * min(1, dt * 3); cam.hy = cam.hy === undefined ? b.shown : cam.hy + (b.shown - cam.hy) * min(1, dt * 6);
      let to = [b.d - fx * back, cam.hy + (slim ? 4.7 : 3.9), b.z - fz * back], at = [b.d + fx * 5, cam.hy + (slim ? 4.6 : 3.7) + cam.up, b.z + fz * 5];
      // Over whatever is behind them, never inside it, and not up through the table.
      let low = 0; for (const o of all) if (there(o) && over(o, to[0], to[2], .6) && !(o.y0 && !o.r && to[1] < o.y0)) { const top = o.r ? o.y0 + o.h * 1.15 : o.y1; if (top < 20) low = max(low, top + 2.2); } cam.low = (cam.low || 0) + (low - (cam.low || 0)) * min(1, dt * 5); if (to[1] < cam.low) { at[1] -= (cam.low - to[1]) * .4; to[1] = cam.low; }
      to[1] = min(to[1], TOP - 1);
      if (focus) [to, at] = focus.map(p => [...p]);
      const k = cam.set ? min(1, dt * (focus ? 3.4 : 9)) : 1; cam.set = true; cam.x += (to[0] - cam.x) * k; cam.y += (to[1] - cam.y) * k; cam.z += (to[2] - cam.z) * k; cam.tx += (at[0] - cam.tx) * k; cam.ty += (at[1] - cam.ty) * k; cam.tz += (at[2] - cam.tz) * k;
      cam.wide = slim ? 1.36 : 1.12; const f = unit([cam.tx - cam.x, cam.ty - cam.y, cam.tz - cam.z]), r = unit(crossed([0, 1, 0], f)), u = crossed(f, r), h = Math.tan(cam.wide / 2), w = h * g.W / 600; cam.ray = (x, y) => unit(f.map((v, i) => v + r[i] * x * w + u[i] * y * h));
    }

    const add = (n, m, alpha = 1) => { if (R[n].m) world.add(R[n].m, m, null, alpha); if (R[n].o && alpha >= 1) world.add(R[n].o, m, null, 1, true); }, ZERO = place(0, 0, 0);
    function draw(k, t, dt) {
      sky.tint = mix([1, 1, 1], [.52, .58, .86], t0 += ((dark ? 1 : 0) - t0) * min(1, dt * 7)); slid += ((open ? 1 : 0) - slid) * min(1, dt * 4); water -= dt; buzz -= dt;
      const inX = cam.x < X - .2 && cam.x > -X + .2; world.add(R.outside.m, ZERO);
      add('floor', ZERO); add('bed', ZERO); add('table', ZERO); if (cam.y < TOP) add('ceiling', ZERO);
      if (cam.z > Z0 + 1.6) add('back', wantsOut() ? place(0, 0, sin(t * 40) * (sin(t * 1.9) > .86 ? .05 : 0)) : ZERO); if (cam.x > -X + .3) add('left', ZERO); if (cam.x < X - .3) add('right', ZERO); if (cam.z < Z1 - .3) { add('front', ZERO); } if (!(cam.x > 9 && cam.z > 42)) add('kitchen', ZERO);
      if (!(cam.x > 15.4 && cam.z > 11 && cam.z < 38.6)) add('closet', ZERO);
      add('lamp', place(7, 24, 28)); if (!dark) add('bulb', place(7, 24, 28)); add('cord', place(7.6, 25.4 - (pull > .45 ? .6 : 0), 28, 0, 0, swing));
      if (!dark) world.dot(7, 22, 28, 11, H.glow, .16);
      for (const o of BAGS) add('bag' + o.white, stretch(place(o.x, o.y0, o.z, o.x * 3, 0, 0, o.r), o.h / o.r * (1 + o.sq))); const sp = SOLIDS.find(o => o.id === 'sponge'); add('sponge', stretch(place(12.6, 9, 44.5), 1 + sp.sq));
      for (const o of items) add(o.kind, o.flat ? place(o.x, o.y + .2, o.z, o.yaw, o.y > .05 ? o.roll : 0) : place(o.x, o.y + (o.kind === 'paper' ? .6 : 1), o.z, o.yaw, o.roll));
      // The shirt sways when it's what to look for. On the board it waits for the iron.
      if (wantsShirt()) { const a = g.has('needsiron') ? .05 : .16; add('shirt', place(20, 21.9, 16, .1 + sin(t * 1.3) * a, 0, sin(t * 1.9) * a * .6)); }
      if (board()) { add('board', place(7, 0, 11)); if (!g.has('ironed')) add('laid', place(7, 0, 11)); add('iron', g.has('ironed') ? place(9.4, 2.3, 11) : place(4, 2.7, 11 + (near === SPOTS[2] ? sin(t * 5) * .25 : 0))); }
      add('mug', place(2, TABLE, 31, .6)); if (!g.has('tea')) { add('tea', place(2, TABLE, 31)); for (let i = 0; i < 3; i++) { const q = (t * .4 + i / 3) % 1; world.dot(2 + sin(t * 2 + i * 2) * .3, TABLE + 2.4 + q * 2.6, 31, .9, [1, 1, 1], .4 * (1 - q)); } }
      if (!g.num('bscissors')) add('scissors', place(9.2, TABLE, 30.6, .7));
      if (!g.has('read')) { const on = t % 2.4 < .9, j = on ? sin(t * 90) * .09 : 0; add('phone', place(PHONE[0] + j, .1, PHONE[1], .5 + j)); add('screen', place(PHONE[0] + j, .1, PHONE[1], .5 + j)); if (on) { world.dot(PHONE[0], .8, PHONE[1], 2.6, hex('#8fe0ff'), .3); if (buzz < 0 && !busy) { buzz = 2.2; const d = hypot(b.d - PHONE[0], b.z - PHONE[1]); if (d < 26) M.sound('buzz'); } } }
      add('jar', place(21, 17, 48), .35); world.add(R.jar.o, place(21, 17, 48), null, 1, true); add('lid', place(21, 17, 48)); if (!g.has('jar')) { add('coins', place(21, 17, 48)); }
      if (water > 0) for (let i = 0; i < 10; i++) world.dot(18, 9.2 + (i + 1) * .29 - t * 9 % .29, 46.3, .5, hex('#9fdcff'), .9);
      world.card(calendar, [[-23.9, 8.4, 26.4], [-23.9, 8.4, 32.4], [-23.9, 16.6, 32.4], [-23.9, 16.6, 26.4]]);
      // Glass, and the window sliding open.
      const gx = slid * 8.4; add('cola', ZERO); add('glass', ZERO, .3); world.add(R.glass.o, ZERO, null, 1, true);
      if (cam.z < Z1 - .3) { add('pane0', place(-7.5 + gx, WIN.y0, Z1 + .5), .2); world.add(R.broken.m, place(0, 0, Z1 + .2), null, .24); world.add(R.cracks.m, place(0, 0, Z1 + .1)); frame(-7.5 + gx, Z1 + .5); frame(1.5, Z1 + .2); curtains(t); }
      world.add(R.under.m, ZERO, null, .2); world.add(R.patch.m, ZERO, null, .42); world.add(R.beam.m, ZERO, null, .13 + sin(t * .7) * .02); const e = [PHONE[0] - .6, .1, PHONE[1]]; for (let i = 0; i < 16; i++) { const q = (hash(i, 2) + t * .012 * (1 + hash(i, 4))) % 1, w = .8 + q * 1.4; world.dot(mix([HOLE[0]], [e[0]], q)[0] + sin(t * .4 + i * 2) * w, HOLE[1] * (1 - q) + cos(t * .33 + i) * w, Z1 + (e[2] - Z1) * q, .13, [1, .97, .85], .75); }
      if (slid > .1) for (let i = 0; i < 5; i++) { const q = (t * .5 + i / 5) % 1; A.puff({ x: -8 + i * 1.4, y: 11 + i * 2, z: 49 - q * 20, vz: -14, r: .07, life: .5, color: [1, 1, 1], soft: true }); }
      // Themselves.
      const look3 = g.ready({ id: g.hero, ...S.HERO(g) }), hop = b.ground ? abs(sin(b.step)) * .32 : 0, hidden = focus === SPOTS[2].look; if (!hidden) { const u = under(b.d, b.z, b.y); world.shadow(b.d, u.y, b.z, 1.5, .9 * hold(1 - (b.y - u.y) / 14, .25, 1)); world.mon(look3, b.d, b.shown + hop, b.z, TALL, { flip: b.face > 0, squash: 1 + b.sq * .7, wide: 1 - b.sq * .5, lean: b.ground ? sin(b.step) * .05 : 0 }); }
      for (const o of items) world.shadow(o.x, 0, o.z, o.r * 1.5, .6);
      if (goTo) for (let i = 0; i < 10; i++) { const a = i / 10 * 2 * PI + t * 2; world.dot(goTo.x + cos(a) * .9, under(goTo.x, goTo.z, 40).y + .2, goTo.z + sin(a) * .9, .25, H.gold); }
      A.bits(dt); world.draw(dt, [cam.x, cam.y, cam.z], [cam.tx, cam.ty, cam.tz], { wide: cam.wide, z: 0 });
      // What they're carrying, and how to walk, the first time.
      const it = S.items[g.hand], s = it && !hidden && world.spot(b.d, b.shown + 1, b.z); if (s) { const { c } = k, size = TALL / s[2] * 300 / Math.tan(cam.wide / 2); c.save(); c.translate(s[0] * g.W + b.face * size * .36, s[1] * 600); c.scale(b.face * size / 130, size / 130); it.draw(k, g, t); c.restore(); }
      if (walked < 1.2 && !busy && t > 1 && inBed) { k.c.globalAlpha = hold(1.2 - walked, 0, 1); k.text(keyed ? 'Arrow keys to walk' : 'Slide to walk', g.W / 2, 470, 24); k.c.globalAlpha = 1; }
    }
    function frame(x, z) { R.sash ||= made(world, b => { for (const q of [-1, 1]) { b.box(q * 4.3, 0, 0, .5, 17, .4, H.post, { line: .06 }); b.box(0, q < 0 ? 0 : 16.5, 0, 9, .5, .4, H.post, { line: .06 }); } }); add('sash', place(x, WIN.y0, z)); }
    // Two curtains in folds, blown in when the window is open. Even closed, some wind comes through the hole.
    function curtains(t) {
      R.cloth ||= { m: world.model(() => {}), o: world.model(() => {}) }; const edge = [], n = 7, rows = 6;
      world.remake(R.cloth.m, s => { const B = kit(s, { tri: (...p) => edge.push(p) }); for (const q of [-1, 1]) { const P = (i, j, back) => { const u = i / n, v = j / rows, w = (slid * (3 + sin(t * 3.1 + i * .4) * 1.6) + .35 * sin(t * 1.4 + i * .6)) * v * v, narrow = 1 - .18 * sin(v * PI); return [-3 + q * (12.6 - u * 5 * narrow) - q * w * .5, 26.5 - v * 21.5, Z1 - 1.4 - w * 1.5 + (i % 2 ? .45 : -.45) * (.6 + v * .5) + back]; }; const pts = [], sides = []; for (const back of [0, .3]) for (let j = 0; j <= rows; j++) for (let i = 0; i <= n; i++) pts.push(P(i, j, back)); const at = (i, j) => j * (n + 1) + i; for (let j = 0; j < rows; j++) for (let i = 0; i < n; i++) s.quad(pts[at(i, j)], pts[at(i, j + 1)], pts[at(i + 1, j + 1)], pts[at(i + 1, j)], i % 2 ? hex('#a5bdb2') : hex('#8ea89c'), .004); for (const i of [0, n]) for (let j = 0; j < rows; j++) { const a = pts[at(i, j)], b = pts[at(i, j + 1)]; s.quad([a[0] - .09, a[1], a[2] - .03], [b[0] - .09, b[1], b[2] - .03], [b[0] + .09, b[1], b[2] - .03], [a[0] + .09, a[1], a[2] - .03], H.ink, .004); } for (let i = 0; i < n; i++) { const a = pts[at(i, rows)], b = pts[at(i + 1, rows)]; s.quad(a, [a[0], a[1] - .16, a[2]], [b[0], b[1] - .16, b[2]], b, H.ink, .004); } } });
      world.add(R.cloth.m, ZERO);
    }

    label(); goals();
    g.stage((k, t, dt) => {
      if (dt > 0) { for (let left = dt; left > .0001; left -= .017) { const d = min(.017, left); move(d); roll(d); } }
      const was = near; near = busy ? null : SPOTS.filter(o => (!o.on || o.on()) && abs(b.y - o.at[1]) < 2.8 && hypot(b.d - o.at[0], b.z - o.at[2]) < o.r).sort((p, q) => hypot(b.d - p.at[0], b.z - p.at[2]) - hypot(b.d - q.at[0], b.z - q.at[2]))[0] || null; if (was !== near) label();
      if (!busy) g.live(dt); if (told > 0 && !busy && (told -= dt) <= 0) g.goal(''); if (idle > 14) { idle = 0; goals(); }
      look(dt); draw(k, t, dt);
    }, hands);
    S.course.now = { kind: 'home', g, b, pad, cam, world, items, SPOTS, T, use, get near() { return near; }, get busy() { return busy; }, jump: leap, under };
    if (fresh) { busy++; label(); (async () => { await g.wait(700); await g.say('home.wake', g.hero); g.flag('awake'); busy--; idle = 0; told = 6; label(); })(); }
    return true;
  }
  S.scenes.home.run = async g => { if (!room3d(g)) return flat(g); };
})();
