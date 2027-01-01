/* Story, chapter 1: the walkway outside the flat in 3D. How it plays is in pokemon-story-small.js, and what the story does here is
   S.hallBeats in pokemon-story-1.js. The drawn hallway there is still used without WebGL.
   The doors are on the left at x -12, the railing is on the right, and z goes from the near end (-14) to the red stairs (88). */
(() => {
  const S = PokemonStory, M = PokemonMinis, W3 = PokemonWorld, { hex, mix, hold, hash, place } = W3, { H, kit, stretch, ZERO } = S.small, { sin, cos, PI, hypot, abs, min, max } = Math, say = Math.random;
  const flat = S.scenes.hall.run;
  const C = Object.fromEntries(Object.entries({ beam: '#a86e3a', beam2: '#8a5730', wall: '#eadfae', wall2: '#d9cb96', floor: '#b87f4c', floor2: '#ad7443', floor3: '#c28a55', gap: '#7c4f2c', sun: '#ffd28a', paint: '#9c8a7c', paint2: '#8b7a6e', under: '#d8cdbb', frame: '#85766b', rust: '#9a7448', neat: '#a0602f', neat2: '#8a4f26', red: '#c8402f', red2: '#a03226', straw: '#dcb868', straw2: '#b08a3e', pot: '#c8643a', leaf: '#4f9a4c', leaf2: '#3c8240', gutter: '#6f7886', tile: '#5a7388', tile2: '#7a5148', tile3: '#4f6a5c', street: '#8d8f98', metal: '#b4b6aa' }).map(([k, v]) => [k, hex(v)]));

  /* ---------- the walkway ---------- */
  const X = 12, Z0 = -14, Z1 = 88, RAIL = 7.4, DOORS = { home: 6, next: 41 }, WIDE = 5.4, HIGH = 19, UP = { x0: 1.4, x1: 11.4, z0: 93, z1: 113, y: 12 }, END = 121, POSTS = [-13, 7.5, 28, 48.5, 69, 87.4];
  // What's in front of the wall, and the stairs: the way down is closed off behind its button.
  const WASHER = { id: 'washer', x0: -11.6, x1: -5.6, z0: 64.4, z1: 70.4, y1: 6.2, soft: 0 };
  const SOLIDS = [
    { id: 'news', x0: -11.4, x1: -7, z0: 19.6, z1: 24.2, y1: 3 }, { id: 'pot', x0: -11.2, x1: -6.8, z0: 26.4, z1: 30.8, y1: 4.4 }, { id: 'stand', x0: -11.6, x1: -8.8, z0: 49.4, z1: 52.6, y1: 4.4 }, { id: 'basket', x0: -11, x1: -6.6, z0: 59.4, z1: 63.4, y1: 2.9 }, WASHER,
    { id: 'rail', x0: 10.7, x1: 14, z0: Z0, z1: Z1, y1: RAIL }, { id: 'near', x0: -X, x1: 14, z0: Z0 - 2, z1: Z0 + 1, y1: RAIL },
    { id: 'down', x0: -X, x1: UP.x0, z0: 93.6, z1: END, y1: 30 }, { id: 'up', x0: UP.x0, x1: 14, z0: UP.z0, z1: UP.z1, y0: 0, y1: UP.y, slope: (x, z) => (z - UP.z0) / (UP.z1 - UP.z0) }, { id: 'top', x0: UP.x0, x1: 14, z0: UP.z1, z1: END, y1: UP.y }
  ];
  const roofAt = x => 26.5 - (x + X) * .17;

  // A flat shape with torn edges on a door. z and y are where its middle is.
  const torn = (b, x, z, y, rz, ry, color, seed, { n = 26, square = .6, rough = .3, dir = 1 } = {}) => { const P = i => { const a = (i % n) / n * 2 * PI, q = 1 - rough * hash(i % n, seed), e = v => Math.sign(v) * abs(v) ** square; return [x, y + e(sin(a)) * ry * q, z + e(cos(a)) * rz * q]; }; for (let i = 0; i < n; i++) b.flat([x, y, z], P(i), P(i + 1), [x, y, z], color); };

  function build(world, W, R) {
    W('floor', b => {
      b.floor(-X, Z0, X + 2, Z1, C.gap, 0); const wide = 2.6;
      for (let i = 0; i < 10; i++) { let z = Z0 - hash(i, 3) * 14; for (let j = 0; z < Z1; j++) { const e = z + 15 + hash(i, j) * 15, q = hash(i * 3.1, j * 1.7), c = q < .4 ? C.floor : q < .72 ? C.floor2 : C.floor3; b.floor(-X + i * wide + .07, max(Z0, z) + .07, min(X + 2, -X + (i + 1) * wide) - .07, min(Z1, e) - .07, c, .02); if (q > .55) { const g = max(Z0, z) + 2 + q * 5; if (g + 6 < min(Z1, e)) b.floor(-X + i * wide + .6 + q, g, -X + i * wide + .74 + q, g + 5, C.gap, .03); } z = e; } }
      b.box(1, -1.2, (Z0 + Z1) / 2, 26, 1.1, Z1 - Z0, C.beam2, { line: 0 });
      b.floor(-10.8, 36.8, -6.4, 45.2, C.straw2, .05); b.floor(-10.4, 37.2, -6.8, 44.8, mix(C.straw2, C.straw, .5), .06);
    });
    // Sun through the railing: one stripe for each gap, and a wide one over the rail, broken by the posts.
    R.sun = { m: world.model(s => { const b = kit(s), lean = .55, band = (z, w, x0, x1, c = C.sun) => { const P = (x, q) => [x, .09, q - (X - x) * lean]; for (let i = 0; i < 1; i++) { if (z - (X - x1) * lean < Z0) continue; b.flat(P(x1, z), P(x1, z + w), P(x0, z + w), P(x0, z), c); } }; for (let z = Z0 + 3; z < Z1 - 2; z += 2.5) if (!POSTS.some(p => p > z - 1 && p < z + 2)) band(z, 1.7, 10.4, 5.2); for (let i = 0; i < POSTS.length - 1; i++) band(POSTS[i] + 2, POSTS[i + 1] - POSTS[i] - 3.4, 4.2, -3.6); }) };
    R.shade = { m: world.model(s => { const b = kit(s), c = hex('#3a2340'); b.floor(-X, Z0, -9.6, Z1, c, .1); b.floor(-X, Z0, -11, Z1, c, .11); for (const [x0, z0, x1, z1] of [[-12, 18.8, -6.2, 25], [-12, 25.6, -6, 31.6], [-12, 63.6, -4.8, 71.4], [-12, 58.6, -5.8, 64]]) b.floor(x0, z0, x1, z1, c, .12); }) };
    W('wall', b => {
      const holes = Object.values(DOORS).map(z => [z - WIDE, z + WIDE]), T = roofAt(-X), at = (z0, z1, y0, y1, c, off = 0) => b.flat([-X + off, y0, z0], [-X + off, y1, z0], [-X + off, y1, z1], [-X + off, y0, z1], c);
      let z = Z0; for (const [a, e] of [...holes, [Z1, Z1]]) { at(z, a, 0, T, C.wall); at(z, a, 0, 3.4, C.wall2, .03); z = e; } for (const [a, e] of holes) at(a, e, HIGH, T, C.wall);
      for (const [q, y, r] of [[18, 10, 2], [32, 17, 3], [55, 4, 2.6], [76, 15, 3.4], [-8, 14, 3]]) torn(b, -X + .05, q, y, r, r * .8, mix(C.wall, C.wall2, .6), q, { square: 1 });
      const bar = (z, y, l, h, t = .7, c = C.beam) => b.box(-X + t / 2, y, z, t, h, l, c, { line: .08 }); for (const p of POSTS.slice(0, 5)) bar(p === 7.5 ? 13.2 : p === 48.5 ? 47.9 : p, 0, 1.5, T, .9); bar(Z1 - .7, 0, 1.4, T, 1); bar((Z0 + Z1) / 2, 20.6, Z1 - Z0, 1.3, .8); z = Z0; for (const [a, e] of [...holes, [Z1, Z1]]) { bar((z + a) / 2, 0, a - z, 1.1, .4, C.beam2); z = e; }
      // The end of the building, past the last post.
      b.box(-X - 8, 0, Z1 - .2, 16, T, .6, C.wall2, { line: .08 });
      // Door 201: old paint coming off, a round knob, a peephole and a mail slot with rust under it.
      const d = DOORS.home, x = -X; for (const q of [-1, 1]) b.box(x + .1, 0, d + q * (WIDE - .1), 1.1, HIGH, .9, C.frame, { line: .1 }); b.box(x + .1, HIGH - .3, d, 1.1, .9, WIDE * 2 + .7, C.frame, { line: .1 });
      b.box(x - .1, .1, d, .6, HIGH - .4, WIDE * 2 - 1, C.under, { line: .07 }); const f = x + .24;
      torn(b, f, d + .1, 9.4, 4.75, 9.1, C.paint, 2, { square: .34, rough: .17, n: 54 }); for (const [z1, y, rz, ry, c, k] of [[-2.2, 12.4, 1.3, 2.3, C.under, 4], [3, 11.2, .55, 1, C.under, 5], [2.3, 3.4, .6, 1.3, C.under, 6], [-1, 17, 1.3, .7, C.paint2, 7], [3.2, 15.2, .8, .6, C.paint2, 8], [-3, 2, .9, .7, C.paint2, 9], [1.2, 6, 1.6, 2.2, mix(C.paint, C.paint2, .35), 10]]) torn(b, f + .03, d + z1, y, rz, ry, c, k, { square: 1, rough: .5, n: 15 });
      torn(b, f + .05, d - .6, 6, .5, 1.6, C.rust, 3, { square: 1, n: 12 }); torn(b, f + .05, d + 4, 7.4, .3, 1.3, C.rust, 5, { square: 1, n: 12 });
      b.box(f + .1, 7.4, d - .6, .3, 1.4, 4, H.cream, { line: .07 }); b.box(f + .28, 7.75, d - .6, .1, .7, 3.2, H.steel2, { line: 0 }); b.box(f + .1, 8.4, d + 4, .25, 2.6, 1, H.steel, { line: .06 }); b.lathe(f + .2, 9.5, d + 4, [[.3, 0], [.3, .5], [.62, .7], [.62, 1.1], [.4, 1.3]], H.steel, { axis: 'x', n: 12, line: .06 }); b.lathe(f, 14.2, d + .2, [[.34, 0], [.34, .15]], H.ink, { axis: 'x', n: 10, line: 0 });
      // Door 202's frame. The door itself moves.
      const e = DOORS.next; for (const q of [-1, 1]) b.box(x + .1, 0, e + q * (WIDE - .1), 1.1, HIGH, .9, C.beam2, { line: .1 }); b.box(x + .1, HIGH - .3, e, 1.1, .9, WIDE * 2 + .7, C.beam2, { line: .1 });
      // Meters, with their pipes up under the roof, and the intercoms.
      for (const z1 of [15.7, 54]) { b.box(x + .5, 11.6, z1, 1, 5.4, 3, C.metal, { line: .09 }); b.box(x + 1.5, 13.3, z1 + .3, 1.1, 2.9, 2.2, H.steel2, { line: .09 }); b.box(x + 2.08, 14.6, z1 + .3, .08, 1, 1.6, H.white, { line: 0 }); b.box(x + 2.08, 13.7, z1 + .3, .08, .3, 1.1, H.ink, { line: 0 }); for (const q of [-.8, .2]) b.lathe(x + .6, 17, z1 + q, [[.26, 0], [.26, 6.2 + q]], C.metal, { n: 8, line: .06 }); }
      b.lathe(x + .7, 23.4, 34, [[.26, -19], [.26, 20]], C.metal, { axis: 'x', a: -PI / 2, n: 8, line: .06 }); b.lathe(x + .7, 22.3, 34, [[.26, -18], [.26, 19.2]], C.metal, { axis: 'x', a: -PI / 2, n: 8, line: .06 }); for (let z1 = 18; z1 < 52; z1 += 6.5) b.box(x + .6, 21.9, z1, .8, 2.1, .5, H.steel2, { line: .05 });
      for (const z1 of [12.3 + .1, 47.9 - .1]) { b.box(x + .9, 8.2, z1, .5, 2.5, 1.3, H.ink, { line: .06 }); for (let i = 0; i < 3; i++) b.box(x + 1.17, 9.6 + i * .3, z1, .06, .12, .8, H.steel2, { line: 0 }); b.box(x + 1.17, 8.7, z1, .08, .5, .5, H.steel, { line: 0 }); }
      // The window with bars.
      b.box(x + .2, 9.6, 77, .6, 8.6, 8.6, C.beam2, { line: .1 }); b.box(x + .5, 10.1, 77, .1, 7.6, 7.6, hex('#8fb0c4'), { line: 0 }); for (let i = 0; i < 9; i++) b.box(x + 1, 9.9, 73.4 + i * .9, .3, 8, .36, H.steel2, { line: .05 });
    });
    R.sheen = { m: world.model(s => { const b = kit(s); for (const q of [0, 2]) b.flat([-X + .6, 11, 74 + q], [-X + .6, 17, 76.6 + q], [-X + .6, 17, 77.5 + q], [-X + .6, 11, 74.9 + q], H.white); }) };
    // The neighbor's door, turning at its far side, with the New Year's wreath on it.
    W('leaf', b => { const z = -WIDE + .5; b.box(0, .1, z, .6, HIGH - .5, WIDE * 2 - 1.1, C.neat, { line: .09 }); b.box(.32, 1.4, z, .08, 6, 7.4, C.neat2, { line: 0 }); b.box(.32, 12.4, z, .08, 5, 7.4, C.neat2, { line: 0 }); b.box(.4, 8.4, z - 4, .25, 2.4, .9, H.steel, { line: .06 }); b.lathe(.5, 9.5, z - 4, [[.3, 0], [.3, .5], [.6, .7], [.6, 1.1], [.4, 1.3]], H.gold, { axis: 'x', n: 12, line: .06 }); b.box(.4, 7.9, z, .2, 1, 3, H.steel, { line: .06 });
      const y = 13.8, r = 1.9; for (let i = 0; i < 14; i++) { const a = i / 14 * 2 * PI; b.puff(.9, y + sin(a) * r - .45, z + cos(a) * r, .8, 1, 1.15, i % 2 ? C.straw : C.straw2, { pow: .8, n: 7, m: 4, line: .06 }); } for (const q of [-1, 1]) { let u = z + q * .8, v = y - 1.8; for (let i = 0; i < 3; i++) { b.box(.95, v - 1, u, .08, 1, .9, H.white, { line: .05 }); v -= .8; u += q * .5 * (i % 2 ? -1 : 1); } for (let i = 0; i < 3; i++) b.box(.9, y + 1.9, z + q * (.5 + i * .5), .15, 1.7 - i * .3, .35, i % 2 ? H.red : C.leaf, { line: .05 }); } b.puff(1.2, y + 1.3, z, 1.5, 1.4, 1.5, hex('#f49a2c'), { pow: 1, n: 10, line: .07 }); b.box(1.2, y + 2.6, z, .2, .3, .6, C.leaf, { line: .04 }); });
    // Behind it: a small, tidy entrance, with a lamp on.
    W('inside', b => { const x = -X - .2, z = DOORS.next, F = x - 15, in1 = z - 8, in2 = z + 8, wall = hex('#f3e3bf');
      b.floor(x - 5, in1, x + .3, in2, H.stone, .03); b.box((F + x - 5) / 2, 0, z, 10.2, .8, 16, C.neat2, { top: H.mat, line: .07 }); b.flat([F, 0, in1], [F, HIGH + 1, in1], [F, HIGH + 1, in2], [F, 0, in2], wall); b.flat([F, 0, in1], [x, 0, in1], [x, HIGH + 1, in1], [F, HIGH + 1, in1], mix(wall, C.wall2, .4)); b.flat([F, 0, in2], [x, 0, in2], [x, HIGH + 1, in2], [F, HIGH + 1, in2], mix(wall, C.wall2, .4)); b.flat([F, HIGH + 1, in1], [x, HIGH + 1, in1], [x, HIGH + 1, in2], [F, HIGH + 1, in2], C.beam2);
      b.box(F + .4, 8, z + 1.4, .4, 7.6, 7, C.neat, { line: .08 }); b.box(F + .66, 8.5, z + 1.4, .1, 6.6, 6, hex('#a8d0e8'), { line: 0 }); b.box(F + .72, 8.5, z + 1.4, .1, 6.6, .3, C.neat, { line: 0 });
      b.box(F + 1.6, .8, z - 4.6, 2.6, 7.4, 5, C.neat2, { top: C.neat }); for (let i = 0; i < 2; i++) for (let j = 0; j < 6; j++) b.box(F + 2.8, 1.5 + i * 3.4, z - 6.6 + j * .72, .5, 2.2 + hash(i, j) * .6, .6, [H.red, H.sky, H.gold, H.green, H.plum, H.cream][(i * 2 + j) % 6], { line: .04 }); b.lathe(F + 1.6, 8.2, z - 4.6, [[.6, 0], [.9, .7], [.6, 1.6]], H.sky, { n: 10 }); b.puff(F + 1.6, 9.6, z - 4.6, 2.2, 2.2, 2.2, H.pink, { pow: 1, rough: .5, line: .06 });
      b.box(F + 7, .8, z + 2.4, 4, 2, 4.6, C.neat, { line: .08 }); b.puff(F + 7, .9, z + 2.4, 5.6, 1.4, 6, H.red, { pow: .4, line: .08 }); b.box(F + 7, 2.5, z + 2.4, 4.2, .5, 4.8, C.neat, { line: .08 }); b.puff(F + 7, 3, z + 2.4, 1.1, .9, 1.1, hex('#f49a2c'), { pow: 1, line: .05 });
      for (const q of [0, 1.5]) b.puff(x - 3, .05, z - 2 + q, 2.4, .8, 1.1, H.green, { pow: .6, line: .05 });
      // Two small children live here: tiny shoes by hers, blocks stacked up, a ball, a bottle on the table, drawings, and the washing hung in a row.
      for (const [q, c] of [[2.9, H.red], [3.8, H.red], [5, H.sky], [5.8, H.sky]]) b.puff(x - 2.6, .05, z - 2 + q, 1.4, .7, .7, c, { pow: .6, line: .05 });
      [[0, 0, H.red], [0, 1.3, H.gold], [1.3, .1, H.sky], [.1, .6, H.green, 1.2], [1.2, .5, H.plum, 1.2], [.6, .5, H.pink, 2.4]].forEach(([p, q, c, up = 0]) => b.box(F + 10.6 + p * .4, .8 + up, z + 5 + q + p * .9, 1.1, 1.15, 1.1, c, { line: .06 })); b.puff(F + 11, .8, z - 6.2, 2.2, 2.2, 2.2, H.gold, { pow: 1, line: .07 });
      b.lathe(F + 8, 3, z + 1.2, [[.4, 0], [.42, 1.1], [.3, 1.3]], H.white, { n: 12, line: .05 }); b.lathe(F + 8, 4.3, z + 1.2, [[.34, 0], [.3, .3], [.12, .4], [.1, .7]], H.pink, { n: 10, line: .04 });
      for (const [q, y, c, d] of [[-6.3, 11.3, H.sky, H.gold], [-4.2, 10.9, H.pink, H.red], [-2.1, 11.4, H.cream, H.green]]) { const e = [F + .12, 0, 0]; b.flat([e[0], y, z + q - .9], [e[0], y + 2.1, z + q - .9], [e[0], y + 2.1, z + q + .9], [e[0], y, z + q + .9], H.white); b.puff(F + .2, y + .5, z + q, .1, 1.1, 1.1, d, { pow: 1, line: 0 }); b.box(F + .2, y + .15, z + q, .08, .25, 1.5, c, { line: 0 }); }
      b.box(x - 6, 15.6, z, .12, .12, 15.6, H.ink, { line: 0 }); for (const [q, c, w] of [[-6, H.sky, 1.7], [-3.8, H.white, 1.4], [-1.8, H.pink, 1.6], [2.2, H.gold, 1.7], [4.3, H.white, 1.4], [6.2, H.green, 1.6]]) { b.box(x - 6, 13.9, z + q, .2, 1.7, w * .7, c, { line: .06 }); b.box(x - 6, 14.8, z + q, .18, .7, w * 1.2, c, { line: .05 }); } });
    W('dark', b => b.flat([-X - .5, 0, DOORS.next - 5.3], [-X - .5, HIGH, DOORS.next - 5.3], [-X - .5, HIGH, DOORS.next + 5.3], [-X - .5, 0, DOORS.next + 5.3], H.ink));
    // Posts, railing, roof.
    W('rail', b => {
      const fence = (x0, z0, x1, z1, tall = RAIL, c = C.beam, c2 = C.beam, gap = 2.5) => { const l = hypot(x1 - x0, z1 - z0), a = Math.atan2(x1 - x0, z1 - z0), mx = (x0 + x1) / 2, mz = (z0 + z1) / 2; b.box(mx, tall - .9, mz, 1.5, .9, l, c, { a, line: .09 }); b.box(mx, .5, mz, .7, .7, l, c2, { a, line: .07 }); for (let q = gap / 2; q < l; q += gap) b.box(x0 + (x1 - x0) * q / l, 1, z0 + (z1 - z0) * q / l, .75, tall - 1.8, .75, c, { a, line: .07 }); };
      for (let i = 0; i < POSTS.length - 1; i++) fence(12.9, POSTS[i] + .6, 12.9, POSTS[i + 1] - .6); fence(-X, Z0 + .3, 12.3, Z0 + .3);
      for (const z of POSTS) b.box(13.2, -3, z, 1.7, roofAt(13.2) + 3, 1.7, C.beam, { line: .1 });
    });
    W('roof', b => {
      const z0 = Z0 - 1, z1 = Z1 + 1, x1 = 18, P = (x, z, o = 0) => [x, roofAt(x) + o, z]; for (let i = 0; i < 8; i++) { const a = -X + i * 3.75, e = a + 3.75; b.flat(P(a, z0), P(e, z0), P(e, z1), P(a, z1), i % 2 ? hex('#8a5c38') : hex('#7d5231')); }
      const n = 22; for (let i = 0; i <= n; i++) { const z = z0 + .6 + (z1 - z0 - 1.2) * i / n, t = .55; b.solid([P(-X, z - .4, -t), P(x1, z - .4, -t), P(x1, z + .4, -t), P(-X, z + .4, -t), P(-X, z - .4), P(x1, z - .4), P(x1, z + .4), P(-X, z + .4)], [[0, 1, 2, 3], [0, 1, 5, 4], [1, 2, 6, 5], [2, 3, 7, 6]], C.beam, { line: .07 }); }
      for (const z of POSTS) { b.box(.6, 20, z, 25.4, 1.5, 1.2, C.beam, { line: .1 }); b.box(.8, 21.4, z, 1.1, roofAt(1) - 21.6, 1.1, C.beam, { line: .07 }); } b.box(.8, roofAt(.8) - 1.5, (z0 + z1) / 2, 1.1, 1, z1 - z0, C.beam, { line: .08 }); b.box(13.2, roofAt(13.2) - 1.5, (z0 + z1) / 2, 1.2, 1.3, z1 - z0, C.beam, { line: .08 });
      b.lathe(x1 + .3, roofAt(x1) - .6, (z0 + z1) / 2, [[.75, -(z1 - z0) / 2], [.75, (z1 - z0) / 2]], C.gutter, { axis: 'x', a: -PI / 2, n: 8, line: .09 }); b.lathe(15.4, -30, 69, [[.5, 0], [.5, roofAt(x1) + 28]], C.gutter, { n: 8, line: .08 }); b.box(16.9, roofAt(x1) - 2.6, 69, 3.8, .9, .9, C.gutter, { line: .07 });
      b.solid([P(-X - 9, z0, -1.4), P(x1, z0, .1), P(x1, z1, .1), P(-X - 9, z1, -1.4), P(-X - 9, z0, .9), P(x1, z0, .9), P(x1, z1, .9), P(-X - 9, z1, .9)], [[4, 5, 6, 7], [0, 1, 5, 4], [1, 2, 6, 5], [2, 3, 7, 6]], C.tile, { line: .1 });
    });
    // The red iron stairs: a landing, a way down on the left and a way up on the right.
    W('stairs', b => {
      const r = C.red, r2 = C.red2, post = (x, z, y0, y1, w = .9) => b.box(x, y0, z, w, y1 - y0, w, r, { line: .08 }); b.box(1, -.9, 91, 26, .9, 6.4, r2, { top: mix(r2, H.ink, .18), line: .08 }); for (let i = 0; i < 12; i++) b.box(1, .01, 88.4 + i * .5, 25, .03, .1, r2, { line: 0 });
      const steps = (x0, x1, z0, z1, y0, y1, n) => { for (let i = 0; i < n; i++) b.box((x0 + x1) / 2, y0 + (y1 - y0) * (i + (y1 > y0 ? 1 : .5)) / n - .35, z0 + (z1 - z0) * (i + .5) / n, x1 - x0, .35, abs(z1 - z0) / n * 1.06, r, { line: .06 }); for (const x of [x0, x1]) { const P = (z, y, o) => [x + o, y, z]; b.solid([P(z0, y0 - .9, -.2), P(z0, y0 - .9, .2), P(z1, y1 - .9, .2), P(z1, y1 - .9, -.2), P(z0, y0 + .5, -.2), P(z0, y0 + .5, .2), P(z1, y1 + .5, .2), P(z1, y1 + .5, -.2)], [[0, 1, 2, 3], [4, 5, 6, 7], [0, 3, 7, 4], [1, 2, 6, 5], [0, 1, 5, 4], [3, 2, 6, 7]], r2, { line: .07 });
        const top = 6; b.solid([P(z0, y0 + top, -.3), P(z0, y0 + top, .3), P(z1, y1 + top, .3), P(z1, y1 + top, -.3), P(z0, y0 + top + .6, -.3), P(z0, y0 + top + .6, .3), P(z1, y1 + top + .6, .3), P(z1, y1 + top + .6, -.3)], [[0, 1, 2, 3], [4, 5, 6, 7], [0, 3, 7, 4], [1, 2, 6, 5], [0, 1, 5, 4], [3, 2, 6, 7]], r, { line: .07 }); for (let i = 0; i <= n; i += 2) b.box(x, y0 + (y1 - y0) * i / n, z0 + (z1 - z0) * i / n, .35, top, .35, r, { line: .05 }); } };
      steps(-10.4, -1, 94, 118, 0, -20, 18); steps(UP.x0, 12.6, UP.z0, UP.z1, 0, UP.y, 12);
      const fence = (x0, z0, x1, z1, y) => { const l = hypot(x1 - x0, z1 - z0), a = Math.atan2(x1 - x0, z1 - z0); b.box((x0 + x1) / 2, y + 6, (z0 + z1) / 2, .6, .6, l, r, { a, line: .07 }); for (let q = .6; q < l; q += 1.9) b.box(x0 + (x1 - x0) * q / l, y, z0 + (z1 - z0) * q / l, .35, 6, .35, r, { a, line: .05 }); };
      fence(13.4, 88.4, 13.4, 93, 0); fence(-X, 88.6, -X, 94, 0); fence(-X, 94, -10.6, 94, 0); fence(-.8, 94, 1.2, 94, 0);
      b.box(7, UP.y - .9, 117, 13, .9, 8.4, r2, { top: mix(r2, H.ink, .18), line: .08 }); fence(.8, 113, .8, 121, UP.y); fence(13.4, 113, 13.4, 121, UP.y); fence(.8, 121, 13.4, 121, UP.y);
      for (const [x, z, t] of [[-X, 94, 26], [1.2, 94, 20], [13.4, 94, 26]]) post(x, z, -40, t); for (const [x, z] of [[.8, 121], [13.4, 121], [.8, 113], [13.4, 113]]) post(x, z, -40, UP.y + 6.6);
    });
    // In front of the doors.
    const slipper = c => b => { b.puff(0, 0, 0, 1.5, .5, 3.2, c === H.red ? hex('#f0a070') : hex('#7ac0a0'), { pow: .7, line: .07 }); b.puff(0, .3, .75, 1.75, 1, 1.5, c, { pow: .7, line: .07 }); }; W('slipR', slipper(H.red)); W('slipB', slipper(H.sky));
    W('news', b => { for (let i = 0; i < 9; i++) b.box(-9.2 + (hash(i, 1) - .5) * .25, i * .33, 21.9 + (hash(i, 2) - .5) * .3, 4.2, .31, 4.4, i % 3 ? hex('#d9d9d4') : hex('#c6c8c6'), { a: (hash(i, 3) - .5) * .09, line: .05 }); b.box(-9.2, 2.98, 21.9, 4.4, .07, .22, H.ink, { line: 0 }); b.box(-9.2, 2.98, 21.9, .22, .07, 4.6, H.ink, { line: 0 }); b.box(-7.02, 0, 21.9, .08, 3, .22, H.ink, { line: 0 }); b.box(-9.2, 0, 19.58, .22, 3, .08, H.ink, { line: 0 }); for (const q of [-1, 1]) b.puff(-9.2 + q * .6, 3, 21.9, 1.1, .5, .6, H.ink, { a: q * .4, line: 0, n: 7, m: 4 }); for (const [x, z, w] of [[-10.4, 20.7, 1.4], [-8, 23.2, 1.5]]) b.box(x, 2.98, z, w, .03, 1, H.steel2, { line: 0 }); });
    W('pot', b => { b.lathe(-9, 0, 28.6, [[2.5, 0], [2.5, .35]], C.pot, { n: 14 }); b.lathe(-9, .3, 28.6, [[1.5, 0], [2, 3.1], [2.3, 3.1], [2.3, 4.1]], C.pot, { n: 14, line: .09 }); b.lathe(-9, 4.05, 28.6, [[1.95, 0], [1.95, .1]], hex('#5a3a24'), { n: 12, line: 0 }); });
    W('plant', b => { b.lathe(0, 0, 0, [[.28, 0], [.2, 8]], hex('#7a5a34'), { n: 7, line: .06 }); for (let i = 0; i < 13; i++) { const a = i * 2.4, y = 1.8 + i * .52, r = 2.9 - i * .13, w = .85, C0 = cos(a), D = sin(a), at = (q, s, h) => [C0 * q - D * s, y + h, D * q + C0 * s]; b.solid([at(.2, 0, 0), at(r * .55, w, .55), at(r, 0, .1), at(r * .55, -w, .55), at(r * .55, 0, .28), at(r * .55, 0, .2)], [[0, 1, 4], [1, 2, 4], [2, 3, 4], [3, 0, 4], [0, 1, 5], [1, 2, 5], [2, 3, 5], [3, 0, 5]], i % 3 ? C.leaf : C.leaf2, { line: .06 }); } });
    W('stand', b => { for (const x of [-11.3, -9.1]) for (const z of [49.7, 52.3]) b.box(x, 0, z, .25, 4.4, .25, H.steel2, { line: .05 }); for (const y of [.5, 4.1]) { for (const z of [49.7, 52.3]) b.box(-10.2, y, z, 2.3, .25, .25, H.steel2, { line: .05 }); for (const x of [-11.3, -9.1]) b.box(x, y, 51, .25, .25, 2.6, H.steel2, { line: .05 }); } b.box(-10.2, .3, 51, 2.2, .2, 2.6, H.steel, { line: 0 }); });
    const closed = c => b => { b.lathe(0, 0, 0, [[.06, 0], [.5, 2.8], [.34, 4.6], [.1, 4.8]], c, { n: 8, line: .06 }); b.box(0, 4.6, 0, .18, 1.6, .18, H.tan, { line: .05 }); b.box(0, 6.1, .3, .2, .25, .8, H.tan, { line: .05 }); b.box(0, 5.6, .65, .2, .6, .2, H.tan, { line: .05 }); }; W('blueShut', closed(hex('#3f78d0'))); W('whiteShut', closed(H.cream));
    W('canopy', b => { const n = 8; b.lathe(0, 0, 0, [[3, 0], [2.5, .95], [1.5, 1.6], [.1, 1.95]], (j, i) => i % 2 ? hex('#3f78d0') : hex('#6a9be8'), { n, line: .09 }); b.box(0, -2.6, 0, .16, 3, .16, H.tan, { line: .04 }); b.box(0, 1.9, 0, .2, .6, .2, H.ink, { line: 0 }); });
    W('basket', b => { b.box(-8.8, 0, 61.4, 4, 2.4, 3.6, hex('#7fc0d8'), { taper: 1.1, line: .09 }); b.puff(-9.3, 1.7, 61, 2.6, 1.3, 2.4, H.white, { rough: .3, line: .06 }); b.puff(-8, 1.8, 62, 2, 1.1, 2, H.pink, { rough: .3, line: .06 }); });
    W('washer', b => { b.puff(0, 0, 0, 6, 6, 6, hex('#eef1f0'), { pow: .16, n: 16, line: .11 }); b.box(-2.3, 6, 0, 1.3, .9, 5.4, hex('#cfd8dc'), { line: .08 }); for (const z of [-1.8, -.9]) b.box(-1.62, 6.3, z, .1, .35, .5, z < -1 ? H.green : H.red, { line: 0 }); b.lathe(3, 3, 0, [[2.1, 0], [2.1, .25], [1.7, .35]], H.steel, { axis: 'x', n: 16, line: .07 }); b.lathe(3.36, 3, 0, [[1.55, 0], [1.55, .04]], hex('#33455e'), { axis: 'x', n: 16, line: 0 }); });
    W('clothes', b => { for (const [a, r, c] of [[0, .8, H.red], [2.1, .9, H.gold], [4.2, .8, H.sky]]) b.puff(0, cos(a) * r - .5, sin(a) * r, .2, 1, 1.1, c, { pow: .8, line: 0, n: 8, m: 4 }); });
    // A crow on the railing.
    W('crow', b => { const c = hex('#2c3040'); b.puff(0, .5, 0, 1, 1.1, 2.1, c, { pow: .9, line: .05 }); b.puff(0, 1.2, .85, .8, .8, .9, c, { pow: 1, line: .05 }); b.box(0, 1.45, 1.55, .22, .22, .7, hex('#555a66'), { line: .03 }); b.box(0, .8, -1.3, .6, .15, 1.1, c, { line: .04 }); for (const q of [-.2, .2]) b.box(q, 0, 0, .09, .55, .09, H.ink, { line: 0 }); for (const q of [-.36, .36]) b.box(q, 1.65, 1.02, .1, .12, .12, H.white, { line: 0 }); });
    W('wing', b => b.box(.95, 0, 0, 1.9, .12, 1.2, hex('#2c3040'), { line: .04 }));
    town(world, R);
  }

  // Below: roofs, a street, poles and wires, and blue towers far off.
  function town(world, R) {
    R.town = { m: world.model(s => {
      const o = [], b = kit(s, { tri: (...p) => o.push(p) }), G = -24, house = (x, z, w, l, h, wall, roof, a = 0) => { b.box(x, G, z, w, h, l, wall, { a, line: .1 }); const C0 = cos(a), D = sin(a), at = (p, y, q) => [x + p * C0 + q * D, G + h + y, z + q * C0 - p * D], W = w / 2 + 1.4, L = l / 2 + 1.4, t = w * .3; b.solid([at(-W, 0, -L), at(W, 0, -L), at(W, 0, L), at(-W, 0, L), at(0, t, -L), at(0, t, L)], [[0, 1, 2, 3], [0, 4, 5, 3], [1, 2, 5, 4], [0, 1, 4], [2, 3, 5]], roof, { line: .14 }); for (const q of [-1, 1]) for (let i = 1; i < 6; i++) { const u = i / 6; b.flat(at(q * W * (1 - u), t * u + .1, -L), at(q * W * (1 - u), t * u + .1, L), at(q * W * (1 - u) - q * .25, t * u + .2, L), at(q * W * (1 - u) - q * .25, t * u + .2, -L), mix(roof, H.ink, .3)); } for (let y = 2.5; y < h - 3; y += 6.5) for (let q = -1; q < 2; q += 2) { b.box(x - (w / 2 + .05) * C0 + q * l * .25 * D, G + y, z + (w / 2 + .05) * D + q * l * .25 * C0, .2, 3, l * .26, hex('#6f8ea6'), { a, line: .07 }); b.box(x + q * w * .25 * C0 - (l / 2) * D, G + y, z - q * w * .25 * D - (l / 2) * C0, w * .26, 3, .2, hex('#6f8ea6'), { a, line: .07 }); } };
      const roofs = [C.tile, C.tile2, C.tile3, hex('#68707e')], walls = [hex('#e4d6b4'), hex('#d8cfc0'), hex('#c8d0cc'), hex('#dcc6a4')];
      b.floor(-160, -90, 240, 300, hex('#a9a692'), G); b.floor(24, -90, 36, 300, C.street, G + .1); for (let z = -80; z < 290; z += 12) b.floor(29.6, z, 30.4, z + 6, H.cream, G + .2); b.floor(-160, 132, 240, 142, C.street, G + .12);
      for (let i = 0; i < 13; i++) for (let j = 0; j < 4; j++) { const z = -66 + i * 23 + hash(i, j) * 5, x = 52 + j * 25 + hash(j, i) * 6; if (z > 124 && z < 150) continue; house(x, z, 15 + hash(i, j + 4) * 4, 15 + hash(i + 3, j) * 4, 9 + Math.floor(hash(i, j + 9) * 2.6) * 5.5, walls[(i + j * 2) % 4], roofs[(i * 3 + j) % 4], (hash(i, j + 7) - .5) * .14); }
      for (const [x, z, w, h, k] of [[-24, 166, 20, 20, 0], [2, 160, 17, 14, 1], [-52, 160, 20, 14, 2], [-8, 196, 22, 20, 3], [20, 190, 16, 14, 2], [-40, 200, 22, 25, 1]]) house(x, z, w, 16, h, walls[k], roofs[(k + 1) % 4], .05);
      for (let i = 0; i < 34; i++) { const a = -1.1 + i * .083, d = 245, h = 20 + hash(i, 1) * 44, x = cos(a) * d * .9, z = 60 + sin(a) * d; b.box(x, G, z, 16, h, 16, mix(hex('#a9c2da'), hex('#93aecb'), hash(i, 2)), { line: 0 }); } for (let i = 0; i < 14; i++) b.box(-130 + i * 17, G, 262, 14, 16 + hash(i, 5) * 42, 12, mix(hex('#a9c2da'), hex('#93aecb'), hash(i, 6)), { line: 0 });
      for (const [x, z] of [[26, 8], [26, 62], [26, 128], [-20, 150]]) { b.lathe(x, G, z, [[.9, 0], [.7, 42]], hex('#9a9a98'), { n: 8, line: .09 }); for (const y of [36, 39]) b.box(x, G + y, z, 7, .5, .6, hex('#8a8a86'), { line: .06 }); b.lathe(x + 1.5, G + 29, z, [[1, 0], [1, 3.6]], H.steel2, { n: 8 }); }
      for (const [z0, z1] of [[-60, 8], [8, 62], [62, 128], [128, 200]]) for (const [q, y] of [[-3, 15.5], [3, 15.5], [-3, 12.5], [3, 12.5]]) for (let i = 0; i < 10; i++) { const P = k => [26 + q, y - sin(k / 10 * PI) * 3.4, z0 + (z1 - z0) * k / 10], a = P(i), e = P(i + 1); b.flat(a, [a[0], a[1] + .2, a[2]], [e[0], e[1] + .2, e[2]], e, H.ink); }
      for (let i = 0; i < 22; i++) b.puff(40 + hash(i, 1) * 4, G, -60 + i * 9, 4, 3 + hash(i, 2) * 3, 5, i % 2 ? C.leaf2 : C.leaf, { rough: .3, line: .1 });
      R.townLines = o;
    }) }; const lines = R.townLines; delete R.townLines; R.town.o = world.model(s => lines.forEach(p => s.tri(...p)));
    R.train = { m: world.model(s => { const b = kit(s); for (let i = 0; i < 4; i++) { b.box(i * 17, 0, 0, 16, 7, 6, hex('#e8ecee'), { line: 0 }); b.box(i * 17, 1.6, 0, 16.1, 1.1, 6.1, H.green, { line: 0 }); for (let q = -2; q < 3; q++) b.box(i * 17 + q * 3, 3.4, 0, 2, 2, 6.1, hex('#4a6078'), { line: 0 }); } }) };
  }

  // The notice on door 201 and the numbers, drawn flat.
  const sheet = (w, h, draw) => { const art = document.createElement('canvas'); art.width = art.height = max(w, h); const c = art.getContext('2d'), text = (s, x, y, size, color) => { c.font = `${size}px DotGothic16, monospace`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = color; c.fillText(s, x, y); }; draw(c, text); return { art, box: [0, 0, w * 1.5, h * 1.5] }; };
  const notice = () => sheet(200, 240, (c, text) => { c.fillStyle = '#262236'; c.fillRect(0, 0, 200, 240); c.fillStyle = '#fffaf0'; c.fillRect(6, 6, 188, 228); text('退去通知書', 100, 44, 32, '#c8322e'); ['二か月以内に', '退去して下さい', '十月三十一日'].forEach((s, i) => text(s, 100, 98 + i * 38, 23, '#30323e')); c.strokeStyle = '#c8322e'; c.lineWidth = 4; c.strokeRect(146, 190, 34, 34); });
  const number = n => sheet(120, 70, (c, text) => { c.fillStyle = '#262236'; c.fillRect(0, 0, 120, 70); c.fillStyle = '#f2efe4'; c.fillRect(6, 6, 108, 58); text(n, 60, 37, 44, '#30323e'); });

  /* ---------- playing it ---------- */
  function hall3d(g) {
    const sky = { s0: hex('#dfeefa'), s1: hex('#a8d2f2'), s2: hex('#78b4e6'), sun: hex('#48402c'), at: [.75, .5, .45], tint: [1, 1, 1], star: 0 }, owns = key => g.num('b' + key) > 0, lord = S.landlord(g.hero), arts = [notice(), number('201'), number('202')];
    let swing = 0, wide = false, spin = 0, run = 0, rattle = 0, bell = 0, far = 0; const leaves = [], crow = { x: 12.9, y: RAIL, z: 33, face: -PI / 2, fly: 0, t: 0 };
    const beats = S.hallBeats(g, () => E.goals(), async yes => { if (yes) { wide = true; M.sound('clunk'); await g.wait(650); } else { wide = false; await g.wait(450); M.sound('clunk'); } }), aim = beats.aim, leave = to => { if (owns('umbrella')) g.lose('umbrella'); g.go(to); };
    const shoe = (kind, x, z, yaw) => ({ kind, x, z, y: 0, vx: 0, vy: 0, vz: 0, r: .9, yaw, roll: 0, flat: true, bounce: .35 }); WASHER.soft = 0;
    const E = S.small.explore(g, {
      kind: 'hall', sky, ground: hex('#a9a692'), edge: [-X, 12.3, Z0, END], top: 24, keep: [-60, 11.6, -40, 200], solids: SOLIDS, loose: [shoe('slipR', -8.4, 14.6, 1.1), shoe('slipB', -8.6, 17, 1.3)], hint: false, aim, tasks: () => S.tasks(g).slice(1), names: true, build, glide: 'umbrella',
      zones: [[2, 12, 94, 113, 0], [UP.x0, 12, 113, END, 0, -1.5]], start: { d: -5, z: 7, y: 0, yaw: .1 }, does: { umbrella: false },
      spots: E => [
        { name: 'Go home', story: true, wide: 7, at: [-9.4, 0, 8.6], r: 3, dot: [-10.4, 9.6, 10], next: () => aim() === 'Go back home', async run() { M.sound('clunk'); leave('home'); } },
        { name: 'Read', story: true, what: 'notice', wide: 4.4, at: [-9.4, 0, 3], r: 3, dot: [-10.8, 13, 4.2], look: [[-2.5, 9, 2.4], [-12, 12.4, 5]], run: beats.notice },
        { name: 'Ring', what: 'bell', at: [-10, 0, 13], r: 2, dot: [-10.6, 9.4, 12.4], async run() { bell = .6; M.sound('good'); await g.wait(400); } },
        { name: 'Look', what: 'at meter', wide: 4, at: [-10.4, 0, 17], r: 2, dot: [-9.6, 15, 16], look: [[-3.6, 11.5, 12], [-11, 14, 16]], async run() { M.sound('tick'); await g.say('hall.meter', g.hero); } },
        { name: 'Shake', what: 'plant', wide: 4, at: [-7, 0, 29], r: 3, dot: [-7.4, 7.6, 28], async run() { rattle = .7; M.sound('flick'); for (let i = 0; i < 7; i++) leaves.push({ x: -9 + (say() - .5) * 4, y: 8 + say() * 3, z: 28.6 + (say() - .5) * 4, t: say() * 6, yaw: say() * 6 }); while (leaves.length > 24) leaves.shift(); await g.wait(500); if (!g.has('plantcoin')) { g.flag('plantcoin'); g.pay(-100); M.sound('coin'); E.A.burst(-7.6, 3, 28.6, 10, H.gold, 8); } } },
        { name: 'Knock', story: true, wide: 8, at: [-9, 0, DOORS.next], r: 4, dot: [-10.4, 9.6, DOORS.next + 1.4], next: () => aim().startsWith('Borrow'), look: [[-1, 6.4, DOORS.next - 6.4], [-12.6, 2.9, DOORS.next + .6]], run: beats.knock },
        { get name() { return owns('umbrella') ? 'Put back' : 'Take'; }, what: 'umbrella', wide: 3.6, at: [-9, 0, 51], r: 2.9, dot: [-10, 6.6, 50.4], async run() { if (owns('umbrella')) { g.lose('umbrella'); M.sound('tick'); } else { g.carry('umbrella'); M.sound('coin'); } } },
        { get name() { return run > 0 ? 'Stop' : 'Start'; }, what: 'washer', wide: 4.4, at: [-5, 0, 67.4], r: 3.2, dot: [-5.4, 5.4, 65.4], async run() { run = run > 0 ? 0 : 14; M.sound(run ? 'grr' : 'tick'); } },
        { name: 'Talk', story: true, wide: 3, at: [3.4, 0, 81], r: 3.4, dot: [3.4, 4.6, 81], look: [[-1, 4.4, 73], [3.2, 2.4, 82]], run: () => g.say('hall.landlord', lord) },
        { name: 'Go down', story: true, wide: 5, at: [-5.6, 0, 91.6], r: 3.6, dot: [-5.6, 3, 94], next: () => g.has('fitted'), async run() { if (g.has('fitted')) return leave('street'); await g.flash(aim()); } },
        { name: 'Look', what: 'at town', wide: 5, at: [7, UP.y, 118.6], r: 3, dot: [7, UP.y + 7.4, 120.6], look: [[8, UP.y + 9, 121.4], [84, -3, 96]], async run() { await g.wait(3200); } }
      ],
      step(E, dt) {
        const { b } = E; run -= dt; rattle -= dt; bell -= dt; swing += ((wide ? 1 : 0) - swing) * min(1, dt * 6); spin += dt * (run > 0 ? 9 : .25); WASHER.soft = run > 0 ? 1 : 0; if (run > 0 && Math.floor(run * 1.4) !== Math.floor((run + dt) * 1.4)) M.sound('grr');
        for (const l of leaves) if (l.y > .15) { l.t += dt; l.y = max(.15, l.y - dt * 2.6); l.x += sin(l.t * 3) * dt * 1.8; l.yaw += dt; }
        // The crow goes when they come close, and sits down somewhere else on the railing.
        crow.t += dt; if (!crow.fly && hypot(b.d - crow.x, b.z - crow.z) < 8) { crow.fly = .01; crow.from = [crow.x, crow.y, crow.z]; crow.to = [12.9, RAIL, b.z > 45 ? 14 + say() * 12 : 60 + say() * 18]; M.sound('flick'); }
        if (crow.fly) { crow.fly += dt / 4; const q = min(1, crow.fly); crow.x = 12.9 + sin(q * PI) * 16; crow.y = RAIL + sin(q * PI) * 7; crow.z = crow.from[2] + (crow.to[2] - crow.from[2]) * (q * q * (3 - 2 * q)); crow.face = q < 1 ? (crow.to[2] > crow.from[2] ? 0 : PI) + cos(q * PI) * .9 * (crow.to[2] > crow.from[2] ? 1 : -1) : -PI / 2; if (q >= 1) crow.fly = 0; }
      },
      draw
    });
    if (!E) return false;
    const { world, R, add, b, cam } = E;
    function draw(E, t, dt) {
      const inWall = cam.x < -X + .4 && cam.z < Z1; far = (t % 26) / 15; E.hide = E.focus === E.spots[1].look;
      world.add(R.town.m, ZERO); world.add(R.town.o, ZERO, null, 1, true); if (far < 1) world.add(R.train.m, place(200 - far * 400, -12, 150)); add('floor'); add('stairs'); add('rail'); if (cam.y < roofAt(cam.x) - .2 || cam.z > Z1) add('roof'); world.add(R.shade.m, ZERO, null, .13); world.add(R.sun.m, ZERO, null, .46 + sin(t * .5) * .03);
      add('news'); add('pot'); add('plant', place(-9, 4, 28.6, 0, 0, rattle > 0 ? sin(t * 32) * .09 * rattle : sin(t * 1.1) * .015)); add('stand'); add('whiteShut', place(-10.6, .5, 51.6, .4, 0, .06)); if (!owns('umbrella')) add('blueShut', place(-9.9, .5, 50.5, -.3, 0, -.07)); add('basket');
      const j = run > 0 ? sin(t * 55) * .09 : 0; add('washer', stretch(place(-8.6 + j, 0, 67.4 - j, j * .3), 1 + (WASHER.sq || 0))); add('clothes', stretch(place(-5.12 + j, 3, 67.4, 0, 0, 0), 1)); if (run > 0) for (let i = 0; i < 5; i++) { const a = spin + i * 1.26; world.dot(-4.9, 3 + sin(a) * 1.05, 67.4 + cos(a) * 1.05, .8, i % 2 ? H.white : hex('#a8d8f8'), .8); }
      if (!inWall) {
        add('wall'); add('leaf', place(-X + .1, 0, DOORS.next + WIDE - .5, -swing * 1.75)); if (swing > .03) { add('inside'); world.dot(-X - 9, 13, DOORS.next, 15, H.glow, .22 * swing); } else add('dark'); world.add(R.sheen.m, ZERO, null, .25);
        const card = (a, z, y, w, h, off = .45) => { const x = -X + off; world.card(a, [[x, y, z - w / 2], [x, y, z + w / 2], [x, y + h, z + w / 2], [x, y + h, z - w / 2]]); }; card(arts[0], DOORS.home - 1.7, 10.4, 4.2, 5.2, .5); card(arts[1], DOORS.home, 20.4, 3, 1.75, 1.3); card(arts[2], DOORS.next, 20.4, 3, 1.75, 1.3);
        if (bell > 0) for (let i = 0; i < 3; i++) world.dot(-10.6, 9.4, 12.4, 2 + (1 - bell) * 5 + i, H.gold, bell * .3);
      }
      for (const l of leaves) { R.fallen ||= { m: world.model(s => { s.tri([-.7, 0, 0], [0, .15, .35], [.7, 0, 0], C.leaf, .004); s.tri([-.7, 0, 0], [.7, 0, 0], [0, .15, -.35], C.leaf2, .004); }) }; world.add(R.fallen.m, place(l.x, l.y, l.z, l.yaw, l.y > .2 ? sin(l.t * 4) * .6 : 0)); }
      add('crow', place(crow.x, crow.y + (crow.fly ? 0 : abs(sin(crow.t * 1.3)) > .97 ? .15 : 0), crow.z, crow.face)); if (crow.fly) for (const q of [0, 1]) add('wing', place(crow.x, crow.y + 1.2, crow.z, crow.face + q * PI, 0, .2 + sin(t * 17) * .8));
      // Who's here: the landlord by the stairs, and the neighbor in the doorway.
      world.shadow(3.4, 0, 82, 1.9, .9); world.mon(g.ready({ id: lord, extra: 'bowtie' }), 3.4, 0, 82, 3.6, { flip: b.d > 3.4, squash: 1 + sin(t * 2.2) * .012 });
      const home = beats.neighbor(); if (swing > .3 && home) { const z = DOORS.next + .5, hop = max(0, sin(t * 3.4)) * .22; world.shadow(-13.2, 0, z, 2.3, .8); world.mon(home.mom, -13.2, 0, z, 5.2, { flip: true, squash: 1 + sin(t * 2) * .01 }); world.shadow(-12.4, 0, z - 3, 1.1, .7); world.mon(home.kid, -12.4, hop, z - 3, 2.5, { flip: true, squash: 1 + sin(t * 3.4) * .03 }); }
      if (E.gliding && !E.busy) add('canopy', place(b.d, b.shown + 4.3, b.z, t * .8, sin(t * 2) * .06, sin(t * 1.7) * .06));
    }
    if (!g.has('notice')) E.busily(async () => { await g.wait(900); await beats.notice(); E.goals(); });
    return true;
  }
  S.scenes.hall.run = async g => { if (!hall3d(g)) return flat(g); };
})();
