/* Story: along the roofs of four trains on their way out of the city. You can run anywhere on them, jump from one to the next and fight
   the police up there. Nothing can be lost: getting hit or falling off costs points and time. */
(() => {
  const S = PokemonStory, M = PokemonMinis, W3 = PokemonWorld, { hex, mix, hold, smooth, noise, hash, place } = W3, { dog, wear } = S;
  const { C, stand, trainOf, heliOf, bladeOf, coinOf, fujiOf, builder } = S.kit, old = S.scenes.rails, say = Math.random;
  const LONG = 2320, EDGE = [430, 860, 1300, 1620], SPEED = 40, TRACKS = [-9.3, -3.1, 3.1, 9.3], CAR = 24, WIDE = 3.4, G = 23;
  const parts = z => { const s = EDGE.map(e => smooth(e - 35, e + 35, z)); return [1 - s[0], s[0] * (1 - s[1]), s[1] * (1 - s[2]), s[2] * (1 - s[3]), s[3]]; };
  const line = z => (Math.sin(z * .0036) * 60 + Math.sin(z * .0091 + 1) * 14) * smooth(60, 360, z), high = () => 9;
  const between = (a, b, z, s = 7) => smooth(a - s, a, z) * (1 - smooth(b, b + s, z)), CAVE = [1330, 1585], inside = z => between(CAVE[0], CAVE[1], z, 12), over_ = z => between(EDGE[0] + 18, EDGE[1] - 18, z, 10);
  function ground(d, z) {
    const a = Math.abs(d), p = parts(z); let y = 0;
    y += p[0] * 1.2 * smooth(18, 24, a); y -= 30 * over_(z) * smooth(16.4, 17.6, a);
    y += p[2] * (smooth(18, 60, a) * noise(d / 24, z / 30) * 15 + 34 * smooth(80, 230, a));
    y += Math.max(p[3], inside(z)) * (58 * smooth(17, 34, a) + 30 * smooth(34, 90, a) * noise(d / 20, z / 26));
    y += p[4] * (1 - inside(z)) * (d > 0 ? -16 * smooth(19, 38, a) : 40 * smooth(20, 90, a) * (.5 + noise(d / 26, z / 30) * .8));
    return y;
  }
  function paint(d, z, y, steep) {
    const p = parts(z), n = noise(d / 6, z / 6), a = Math.abs(d); if (a < 17) return mix(hex('#8a8494'), hex('#a49cab'), n);
    if (p[0] > .5) return mix(C.lot, C.walk, n * .6); if (over_(z) > .4) return C.concrete; if (steep > 1.1) return p[4] > .5 ? C.rock : C.cliff;
    if (p[4] > .5 || p[3] > .5) return mix(C.snow, C.ice, n * .5); return mix(C.moss, C.grass, n);
  }
  const SKY = [['#ffc49c', '#c07ab0', '#38387c', .5, [1.02, .92, 1.02], '#ffd0a0'], ['#ffd8a8', '#f094a0', '#5a62b8', .15, [1.1, .98, .94], '#ffe0a0'], ['#e4f4f8', '#90ccf0', '#3c80d0', 0, [1.04, 1.03, 1], '#fff4d0'], ['#a8bcdc', '#6c84b4', '#30406c', 0, [.9, .94, 1.06], '#dce8ff'], ['#fce0d8', '#c8a8e0', '#4c70cc', .1, [1.04, .99, 1.06], '#ffe8c8']].map(s => [hex(s[0]), hex(s[1]), hex(s[2]), s[3], s[4], hex(s[5])]);
  const sky = z => { const p = parts(z), of = i => [0, 1, 2].map(j => p.reduce((n, w, k) => n + w * SKY[k][i][j], 0)), o = { s0: of(0), s1: of(1), s2: of(2), star: p.reduce((n, w, k) => n + w * SKY[k][3], 0), tint: of(4), sun: of(5), lo: hex('#2c6c98') }, q = inside(z); if (q) { const dark = hex('#1c1830'); for (const k of ['s0', 's1', 's2']) o[k] = mix(o[k], dark, q * .94); o.tint = mix(o.tint, [.62, .56, .72], q); o.sun = mix(o.sun, dark, q); } return o; };

  /* ---------- what stands along the way ---------- */
  // Signal bridges: a beam hangs low over some of the tracks. Jump it, duck under it, or be somewhere else.
  const LOW = 5.15, HIGH = 5.95, BEAMS = [[190, 1, 2], [282, 0, 1], [372, 2, 3], [470, 1, 2], [560, 0, 2], [655, 1, 3], [745, 0, 1], [820, 2, 3], [930, 1, 2], [1016, 0, 2], [1100, 1, 3], [1190, 0, 1], [1262, 2, 3], [1690, 0, 2], [1780, 1, 3], [1866, 1, 2], [1956, 0, 1], [2040, 0, 3], [2130, 2, 3], [2220, 1, 2]].map(([z, a, b]) => ({ z, a, b }));
  const layout = () => {
    const solids = [], bumps = [], kit = builder({ line, high, ground });
    for (let z = 10; z < 400; z += 26) for (const q of [-1, 1]) { const n = hash(z, q + 3), d = q * (31 + n * 6); solids.push({ d, w: 16 + n * 6, z0: z, z1: z + 23, y0: 11 + hash(z, q + 7) * 26, y1: 0, flat: true, color: hex(['#5c5a80', '#6e6490', '#4e5678', '#7a6a88'][Math.floor(n * 4)]), side: hex(['#706c98', '#8478a4', '#60698e', '#907e9e'][Math.floor(n * 4)]), build: kit.windows }); } solids.forEach(o => { o.y1 = o.y0; });
    for (let i = 0; i < 420; i++) { const z = 880 + hash(i, 51) * (LONG - 800), p = parts(z), q = hash(i, 52) < .5 ? -1 : 1, d = q * (21 + hash(i, 53) ** 1.4 * 80); if (inside(z) || p[4] > .5 && d > 0 || p[3] > .3) continue; bumps.push({ d, z, r: .7, h: 6, kind: p[4] > .5 ? 'pine' : hash(i, 54) < .4 ? 'snowy' : hash(i, 54) < .75 ? 'round' : 'pine', s: 1 + hash(i, 55) * .9, snow: p[4] > .5 }); }
    return { solids, bumps, kit };
  };
  const scenery = map => (z0, z1, s) => {
    map.bumps.filter(b => b.z >= z0 && b.z < z1).forEach(b => map.kit.tree(s, b));
    const X = (z, d) => line(z) + d, Y = high(0), rib = (d0, y0, d1, y1, a, b, c, glow = 0) => s.quad([X(a, d0), Y + y0, a], [X(b, d0), Y + y0, b], [X(b, d1), Y + y1, b], [X(a, d1), Y + y1, a], c, glow);
    // Rails and sleepers.
    for (let z = z0; z < z1; z += 10) { for (const D of [...TRACKS, 15.4, -15.4]) for (const q of [-.8, .8]) rib(D + q - .1, .22, D + q + .1, .22, z, z + 10, hex('#dfe4f0'), .4); for (let i = 0; i < 10; i += 2.5) for (const D of TRACKS) rib(D - 1.4, .1, D + 1.4, .1, z + i, z + i + .8, C.wood2); }
    // Poles with wires, passing all the time.
    for (let z = Math.ceil(z0 / 30) * 30; z < z1; z += 30) { if (inside(z) > .1) continue; for (const q of [-17, 17]) { s.cone(X(z, q), Y - (over_(z) > .5 ? 1 : 0), z, .24, 9.4, C.dark, { sides: 5, top: .18 }); s.box(X(z, q - Math.sign(q) * 1.6), Y + 8.6, z, 3.4, .18, .18, C.dark); if (inside(z + 30) < .1) for (let i = 0; i < 4; i++) { const h = t => 8.5 - Math.sin(t * 3.14) * .8; const a = z + i * 7.5, b = a + 7.5, D = q - Math.sign(q) * 3; s.quad([X(a, D), Y + h(i / 4), a], [X(b, D), Y + h((i + 1) / 4), b], [X(b, D), Y + h((i + 1) / 4) + .08, b], [X(a, D), Y + h(i / 4) + .08, a], C.dark, .3); } } }
    for (const b of BEAMS) if (b.z >= z0 && b.z < z1) {
      const x = X(b.z, 0), a = TRACKS[b.a] - 2.6, e = TRACKS[b.b] + 2.6; for (const q of [-13.6, 13.6]) s.box(x + q, Y, b.z, .6, 9.8, .6, C.concrete); s.box(x, Y + 9.2, b.z, 27.6, .5, .6, C.concrete); s.box(x, Y + 8.2, b.z, 27.6, .16, .3, C.concrete);
      for (const D of [a + .2, e - .2]) s.box(x + D, Y + HIGH, b.z, .24, 9.2 - HIGH, .24, C.dark);
      const n = Math.round((e - a) / 1.3), w = (e - a) / n; for (let i = 0; i < n; i++) s.box(x + a + (i + .5) * w, Y + LOW, b.z, w, HIGH - LOW, .5, i % 2 ? C.white : hex('#e8402f'), { glow: .5 }); for (const D of [a, (a + e) / 2, e]) s.ball(x + D, Y + HIGH + .4, b.z, .4, hex('#ff5038'), { glow: 1 });
    }
    // The long bridge: red arches over the trains.
    for (let z = Math.ceil(z0 / 22) * 22; z < z1; z += 22) if (over_(z) > .6) { for (const q of [-16.8, 16.8]) { const x = X(z, q), x2 = X(z + 22, q); s.box(x, Y - 26, z, 1.3, 26, 1.6, C.concrete); s.box(x, Y, z, .8, 13.5, .9, C.red); if (over_(z + 22) > .6) { s.quad([x, Y, z], [x2, Y + 13, z + 22], [x2, Y + 13.7, z + 22], [x, Y + .7, z], hex('#c43a30')); s.quad([x, Y + 13, z], [x2, Y, z + 22], [x2, Y + .7, z + 22], [x, Y + 13.7, z], hex('#c43a30')); s.quad([x, Y + 13, z], [x2, Y + 13, z + 22], [x2, Y + 13.9, z + 22], [x, Y + 13.9, z], C.red); } } s.box(X(z, 0), Y + 13, z, 34, .8, .9, C.red); }
    // Towers and signs beside the tracks in the city.
    if (z0 < 400) for (let z = Math.ceil(Math.max(0, z0) / 48) * 48; z < Math.min(z1, 400); z += 48) { const q = z % 96 ? -1 : 1, x = X(z, q * 19.5), c = [hex('#ff5a7c'), hex('#5ad8ff'), hex('#ffd040'), hex('#7df0a0')][z / 48 % 4]; s.cone(x, Y, z, .3, 11, C.dark, { sides: 5 }); s.box(x, Y + 8, z, 3.4, 5.6, .4, c, { glow: 1 }); for (let i = 0; i < 3; i++) s.box(x, Y + 8.6 + i * 1.7, z - .24, 1.7, 1, .1, C.white, { glow: 1 }); }
    // Through the mountain.
    if (z1 > CAVE[0] && z0 < CAVE[1]) { const R = [[-16.5, 0], [-16.5, 7], [-12, 11], [0, 12.6], [12, 11], [16.5, 7], [16.5, 0]], a0 = Math.max(z0, CAVE[0]), a1 = Math.min(z1, CAVE[1]); for (let z = a0; z < a1 - .01; z += 8) { const e = Math.min(a1, z + 8), dark = Math.floor((z - CAVE[0]) / 8) % 2; for (let i = 0; i < 6; i++) rib(R[i][0], R[i][1], R[i + 1][0], R[i + 1][1], z, e, hex(dark ? '#6a6078' : '#5c546c')); }
      for (let z = Math.ceil(a0 / 16) * 16; z < a1; z += 16) for (const q of [-1, 1]) { s.box(X(z, q * 15.9), Y + 6, z, .5, .7, 3, hex('#ffe0a0'), { glow: 1 }); s.box(X(z, q * 6), Y + 11.4, z, .6, .3, 3, hex('#ffe8b8'), { glow: 1 }); }
      for (const z of CAVE) if (z >= z0 && z <= z1) { const x = X(z, 0); for (let i = 0; i < 6; i++) { const [a, b] = [R[i], R[i + 1]], k = 1.16; s.quad([x + a[0], Y + a[1], z], [x + a[0] * k, Y + a[1] * k + .8, z], [x + b[0] * k, Y + b[1] * k + .8, z], [x + b[0], Y + b[1], z], C.concrete, .2); s.quad([x + a[0] * k, Y + a[1] * k + .8, z], [x + a[0] * 2.6, Y + a[1] * 3 + 22, z], [x + b[0] * 2.6, Y + b[1] * 3 + 22, z], [x + b[0] * k, Y + b[1] * k + .8, z], hex('#7d7488')); } } }
    if (z0 <= LONG && z1 > LONG) map.kit.torii(s, line(LONG), high(LONG), LONG, 2.5);
  };

  /* ---------- the trains ---------- */
  // How high the roof is, q along the car. Some have more than one level.
  const KINDS_ = { pass: () => 3.6, coal: () => 3.2, tank: q => q > 2 && q < 22 ? 3.5 : 1.3, box: q => q < 11.6 ? 3.9 : 3.9, half: q => q > 1.5 && q < 12.5 ? 3.9 : 1.3, tall: q => q < 9 ? 3.7 : 4.9, logs: () => 2.7, nap: q => q > 8 && q < 16 ? 4.6 : 1.3 };
  const PICK = ['pass', 'pass', 'pass', 'box', 'pass', 'half', 'tall', 'coal', 'box', 'tank', 'logs', 'pass'], from = (k, q) => k === 'pass' ? q >= 0 && q <= 24 : q >= .8 && q <= 23.2;
  const wheels = s => { for (const z of [3, 5.4, 18.6, 21]) for (const q of [-1, 1]) S.kit.wheel(s, q * 1.1, .55, z, .5, .24, C.dark); }, bed = s => { wheels(s); s.box(0, .9, 12, 3.4, .4, 22.4, hex('#4a5068')); s.box(0, .9, .3, .5, .3, 1, C.dark); }, chest = (s, z, l, y, h, c) => { s.box(0, y, z, 3.4, h, l, c); for (let i = 1; i < l / 1.2 - .5; i++) for (const q of [-1, 1]) s.box(q * 1.72, y + .2, z - l / 2 + i * 1.2, .06, h - .4, .3, c.map(v => v * .8)); s.box(0, y + .3, z - l / 2 - .04, 2.8, h - .6, .06, c.map(v => v * .85)); };
  const MAKE = {
    pass: trainOf(false), nose: trainOf(true),
    coal: s => { bed(s); s.box(0, 1.2, 12, 3.4, 1.8, 22.2, hex('#7a4a3c'), { top: C.dark }); for (let i = 0; i < 7; i++) s.ball((i % 2 ? .5 : -.5), 2.6, 2.8 + i * 3, 1.3, hex('#34323f'), { flat: .5, seed: i }); },
    tank: s => { bed(s); const n = 10, P = (i, z) => { const a = i / n * 6.283; return [Math.cos(a) * 1.6, 2.6 + Math.sin(a) * 1.12, z]; }; for (let i = 0; i < n; i++) { for (const [a, b, c] of [[2, 8, C.white], [8, 10, hex('#e8a020')], [10, 22, C.white]]) s.quad(P(i, a), P(i, b), P(i + 1, b), P(i + 1, a), c); s.tri(P(i, 2), P(i + 1, 2), [0, 2.6, 1.8], C.concrete); s.tri(P(i, 22), P(i + 1, 22), [0, 2.6, 22.2], C.concrete); } s.box(0, 3.45, 12, 1.9, .12, 19.6, hex('#8a90a4')); s.box(0, 3.5, 12, 1.1, .3, 1.1, C.dark); },
    box: s => { bed(s); chest(s, 6.3, 10.6, 1.3, 2.6, hex('#d8503c')); chest(s, 17.6, 10.6, 1.3, 2.6, hex('#3f78c0')); }, half: s => { bed(s); chest(s, 7, 11, 1.3, 2.6, hex('#48a068')); }, tall: s => { bed(s); chest(s, 4.9, 8.2, 1.3, 2.4, hex('#e0a030')); chest(s, 16.2, 14, 1.3, 3.6, hex('#8a5ab0')); },
    logs: s => { bed(s); for (let i = 0; i < 3; i++) for (let j = 0; j < 2 - (i % 2 ? 1 : 0) + 1; j++) { const x = (j - (i % 2 ? .5 : 1)) * 1.12, y = 1.3 + i * .48; s.box(x, y, 12, 1.05, .48, 20.6, i % 2 ? C.wood : hex('#a46e42')); s.box(x, y + .06, 1.66, .8, .34, .06, hex('#ecc890')); } for (const z of [4, 12, 20]) for (const q of [-1, 1]) s.box(q * 1.66, 1.2, z, .14, 1.9, .2, C.dark); }, nap: bed
  };

  S.scene('rails', { skip: g => g.go('away'), chapter: 2, step: 29, name: 'On top of the train', async run(g) {
    const map = layout(), world = W3.open(g.root, { line, high, ground, paint, sky, water: 0, waves: .5, fog: [130, 430], reach: 6, solids: map.solids, bumps: map.bumps, things: scenery(map) });
    if (!world) return old.run(g);
    g.unflag('byski', 'byboat', 'bytrain', 'bybike'); g.flag('bytrain'); g.see = true; g.leave = () => world.close();
    const model = Object.fromEntries(Object.entries(MAKE).map(([k, f]) => [k, world.model(f)])); for (const [k, f] of [['heli', heliOf], ['blade', bladeOf], ['coin', coinOf], ['fuji', fujiOf]]) model[k] = world.model(f);
    // Each track has an endless train on it, a little faster or slower than the others. n picks what a car is.
    const seed = Math.floor(say() * 900), rows = TRACKS.map((d, i) => ({ d, i, z: 0, v: SPEED, cars: new Map() })), b = { x: 0, y: high(0) + 6, z: 60, d: TRACKS[1], v: SPEED, vd: 0, run: 0, vy: 0, air: 0, on: null, yaw: 0, safe: 0, out: 0, boost: 0, star: 0, shield: 0, squash: 0, flip: 0, duck: 0, back: 0 };
    const carOf_ = (r, n) => { let c = r.cars.get(n); if (!c) { const q = hash(n + seed, r.i * 7 + 1), outer = r.i % 3 === 0, none = n > 4 && (outer ? hash(Math.floor(n / 2) + seed, r.i + 40) < .2 : q < .07 && n % 3 === r.i % 3), type = none ? null : n < 5 ? r.i === 1 ? 'pass' : ['pass', 'box', 'pass', 'half'][(n + r.i) % 4] : hash(n, r.i + 90 + seed) < .06 ? 'nap' : PICK[Math.floor(q * 97) % PICK.length], coins = []; if (type && type !== 'nap' && n > 2 && hash(n, r.i + seed) < .5) { const w = hash(n, r.i + 5) < .5 ? 0 : 1; for (let i = 0; i < 6; i++) coins.push({ q: 3 + i * 3.4, d: w ? Math.sin(i * 1.1) : 0 }); } c = { n, type, coins, item: type && type !== 'nap' && n > 3 && hash(n + seed, r.i + 23) < .22 ? { q: 17 } : null }; r.cars.set(n, c); } return c; };
    const at = (r, z) => { const n = Math.floor((z - r.z) / CAR); return { c: carOf_(r, n), n, q: z - r.z - n * CAR }; }, near = d => rows.reduce((a, r) => Math.abs(r.d - d) < Math.abs(a.d - d) ? r : a);
    // The roof under d, z: how high, and whose. Zero is the ground.
    const roof = (d, z) => { const r = near(d); if (Math.abs(r.d - d) > WIDE / 2 + .3) return { y: 0 }; const { c, q } = at(r, z); return c.type && from(c.type, q) ? { y: KINDS_[c.type](q), r, c, q } : { y: 0 }; };
    let playing = false, over = false, done = 0, cam = null, wide = 1.3, cop = 200, chopper = 640, express = 8, side = null, cd = b.d, told = 0;
    const out = S.outing(g, world, b, { reach: 75 }), { pop, burst, foes, bits } = out, bag = S.bag(use), pad = S.pad(g, out, { bag, all: true, jump: true }), balls = [], thrown = [], nets = [], birds = [];
    for (const id of [16, 100, 143, 12, 130, 78, 144]) g.ready({ id }); const Y = high(0), puff = o => { if (bits.length < 300) bits.push({ x: b.x, y: b.y + .3, z: b.z, vx: 0, vy: 1, vz: 0, r: .5, t: 0, life: .5, color: [1, 1, 1], ...o }); };
    const lose = n => { if (out.points > 0) pop('', -Math.min(out.points, n), '#ff8078'); };
    function hurt(back = 0) { if (b.star > 0 || b.safe > 0 || over) return false; if (b.shield > 0) { b.shield = 0; b.safe = 1; burst(b.x, b.y + 1.2, b.z, 24, hex('#ffe070'), 10, .7); M.sound('clunk'); return false; } b.safe = 1.7; b.out = .55; b.back = back; out.shake = 1; M.sound('punch'); burst(b.x, b.y + 1, b.z, 14, C.gold, 9); lose(30); return true; }
    const boom = (x, y, z) => { burst(x, y + 1, z, 34, hex('#ffb040'), 14, 1.4); burst(x, y + 1, z, 18, hex('#fff4c0'), 10, 1); out.shake = Math.max(out.shake, .8); M.sound('punch'); };
    const beat = f => { if (f.gone) return; f.hp = 0; out.land({ o: f, kind: 'force' }); };
    function use(name) {
      if (over) return; M.sound('flick');
      if (name === 'speed') { b.boost = 2.2; M.sound('crown'); } if (name === 'star') { b.star = 6.5; M.sound('crown'); } if (name === 'repel') { b.shield = 14; M.sound('good'); }
      if (name === 'bolt') { foes.filter(f => !f.gone).forEach(f => { for (let i = 0; i < 22; i++) bits.push({ x: f.x + (say() - .5), y: f.y + i * 1.2, z: f.z, vx: 0, vy: 0, vz: SPEED, r: 1, t: 0, life: .4, soft: true, color: hex('#ffe85a') }); beat(f); }); out.shake = 1; M.sound('zap'); }
      if (['ball', 'voltorb', 'berry'].includes(name)) thrown.push({ what: name, to: foes.filter(f => !f.gone).sort((p, q) => Math.hypot(p.x - b.x, p.z - b.z) - Math.hypot(q.x - b.x, q.z - b.z))[0], x: b.x, y: b.y + 1.6, z: b.z + 1, t: 0 });
    }
    // Back up onto the closest roof there is.
    function climb() { let best = null; for (const r of rows) for (let i = -2; i < 5; i++) { const z = b.z + i * 6, { c, q } = at(r, z); if (!c.type || c.type === 'nap' || q < 4 || q > 20 || beamAt(r, z)) continue; const far = Math.abs(r.d - b.d) + Math.abs(i) * 3; if (!best || far < best.far) best = { far, r, z, y: KINDS_[c.type](q) }; } if (best) { b.d = best.r.d; b.z = best.z; b.y = Y + best.y + 5; b.v = best.r.v; } else b.y = Y + 9; b.vy = 0; b.run = b.vd = 0; b.air = .01; b.safe = 2; }
    const beamAt = (r, z) => BEAMS.some(o => r.i >= o.a && r.i <= o.b && o.z > z - 6 && o.z < z + 40);
    const tall = () => b.duck > .5 ? .95 : 1.75;

    function move(dt) {
      const steer = b.out > 0 ? 0 : pad.steer, lift = b.out > 0 ? 0 : pad.lift, fast = b.boost > 0 || b.star > 0, air = b.air > 0;
      for (const k of ['safe', 'boost', 'out']) b[k] -= dt; if (b.shield > 0) b.shield -= dt;
      const low = !air && lift > .5; b.duck += ((low ? 1 : 0) - b.duck) * Math.min(1, dt * 16);
      const want = (lift < 0 ? -lift * 10 : -lift * 5) + (b.boost > 0 ? 15 : b.star > 0 ? 5 : 0) - (b.out > 0 ? b.back : 0);
      b.run += (want - b.run) * Math.min(1, dt * (air ? 3 : 9)); b.vd += (steer * (fast ? 14 : 11.5) - b.vd) * Math.min(1, dt * (air ? 5 : 12));
      if (b.on) b.v = b.on.v; const nz = b.z + (b.v + b.run) * dt, nd = hold(b.d + b.vd * dt, -15, 15), up = b.y - Y + .75;
      // Something higher than a step is in the way.
      const A = roof(nd, b.z + (b.v) * dt), B = roof(b.d, nz); if (A.y <= up) b.d = nd; else b.vd = 0; if (B.y <= up) b.z = nz; else { b.z += b.v * dt; if (B.r && B.r.v < b.v || b.run > 0) b.z = Math.min(b.z, b.z); b.run = Math.min(0, b.run); const C_ = roof(b.d, b.z); if (C_.y > up) { const back = C_.r.v < b.v ? -1 : 1; b.z += back * 14 * dt; } }
      const f = roof(b.d, b.z), under = Y + f.y; if (pad.jump > 0 && (!air || b.air < .16 && !b.jumped) && b.out <= 0) { pad.jump = 0; b.vy = 11.6; b.air = .001; b.jumped = true; b.from = b.on || b.from; b.flip = Math.abs(b.vd) > 5 ? -Math.sign(b.vd) : 0; b.on = null; M.sound('jump'); for (let i = 0; i < 6; i++) puff({ vx: (say() - .5) * 5, vz: b.v - 3, r: .6, soft: true }); }
      if (!(b.air > 0)) { if (b.y - under > .75) { b.air = .001; b.jumped = false; b.from = b.on; b.vy = 0; b.on = null; } else { b.y = under; b.on = f.r || b.on; } }
      if (b.air > 0) {
        b.air += dt; b.vy -= G * dt; b.y += b.vy * dt;
        if (b.y <= under && b.vy <= 0 || b.y <= Y) {
          if (!f.r) { burst(b.x, Y + .4, b.z, 20, [.8, .76, .8], 9, .9); M.sound('bad'); b.safe = Math.min(b.safe, 0); if (b.star <= 0) lose(50); out.shake = .8; climb(); return; }
          if (f.c.type === 'nap' && f.y > 3) { b.y = under; b.vy = 18; b.air = .02; b.jumped = true; b.on = null; f.c.hop = 1; pop('Bounce', 100, '#8cdcff'); M.sound('boing'); return; }
          const t = b.air; b.y = under; b.air = 0; b.squash = Math.min(.4, -b.vy * .028); b.vy = 0; b.flip = 0; if (b.jumped && b.from && b.from !== f.r) { pop('Jump', 50 + Math.round(Math.max(0, t - 1) * 80), '#8cdcff'); } b.on = f.r; M.sound('clunk'); for (let i = 0; i < 6; i++) puff({ vx: (say() - .5) * 6, vz: b.v - 2, r: .6, soft: true });
        }
      }
      b.x = line(b.z) + b.d; if (!b.air && Math.abs(b.run) + Math.abs(b.vd) > 4 && say() < dt * 16) puff({ vx: 0, vz: b.v - 5, r: .4, soft: true });
      if (b.star > 0) { b.star -= dt; for (let i = 0; i < 2; i++) puff({ x: b.x + (say() - .5) * 2, y: b.y + say() * 2.4, vz: b.v, vy: 2, color: hex(['#ffe050', '#ff80b0', '#70e0ff', '#a0ff90'][Math.floor(say() * 4)]) }); }
      if (b.boost > 0) puff({ y: b.y + .8, vz: b.v - 12, r: .9, life: .3, color: hex(say() < .5 ? '#ffb040' : '#ff7030') });
      // The low beams.
      for (const o of BEAMS) { if (o.done || b.z < o.z - 1.2) continue; o.done = true; if (b.z > o.z + 6 || b.d < TRACKS[o.a] - 2.6 || b.d > TRACKS[o.b] + 2.6) continue; const lo = b.y - Y, hi = lo + tall(); if (hi > LOW && lo < HIGH - .15) { if (hurt(9)) M.sound('clunk'); } else pop(lo >= HIGH - .15 ? 'Jump' : 'Duck', 80, '#7df0a0'), M.sound('coin'); }
      // Coins and items on the roofs.
      const r = near(b.d); for (const n of [-1, 0, 1]) { const N = Math.floor((b.z - r.z) / CAR) + n, c = carOf_(r, N); for (const q of c.coins) { if (q.got) continue; const z = r.z + N * CAR + q.q; if (Math.abs(z - b.z) < 1.5 && Math.abs(r.d + q.d - b.d) < 1.7 && Math.abs(b.y - Y - KINDS_[c.type](q.q)) < 2.6) { q.got = true; out.points += 10; M.sound('coin'); burst(b.x, b.y + 1, b.z, 4, C.gold, 5, .35); } } if (c.item && !c.item.got) { const z = r.z + N * CAR + c.item.q; if (Math.abs(z - b.z) < 1.6 && Math.abs(r.d - b.d) < 1.9 && Math.abs(b.y - Y - KINDS_[c.type](c.item.q)) < 3) { c.item.got = true; burst(b.x, b.y + 1.4, b.z, 16, hex('#ffe070'), 9, .7); M.sound('coin'); if (!bag.get(3)) out.points += 10; } } }
    }

    function others(dt, t) {
      rows.forEach((r, i) => { r.v = playing ? SPEED + [2.6, 1.6, -1.8, -2.8][i] * Math.sin(t * (.21 + i * .05) + i * 1.9) : 14; r.z += r.v * dt; });
      if (!playing) return;
      const alive = foes.filter(f => !f.gone).length;
      // Police come running along the roofs. Voltorbs roll.
      if (!over && b.z > cop && alive < 4 && !(inside(b.z) > .5 && alive > 1)) { cop = b.z + 100 + say() * 60; const r = say() < .5 ? near(b.d) : rows[Math.floor(say() * 4)], z = b.z + 44 + say() * 14, h = roof(r.d, z); if (h.r && h.c.type !== 'nap') { const kind = b.z > 420 && say() < .3 ? 'volt' : 'cop'; foes.push({ kind, hp: kind === 'cop' ? 2 : 1, r, d: r.d, z, y: Y + h.y, x: 0, vy: 0, wait: 1.2 + say(), who: Math.floor(say() * 8), hit: 0, turn: 0 }); if (kind === 'cop') M.sound('spot'); } else cop = b.z + 12; }
      if (!over && b.z > chopper && b.z < LONG - 130 && !inside(b.z + 150) && !inside(b.z) && !foes.some(f => f.kind === 'heli')) { chopper = b.z + 330; foes.push({ kind: 'heli', hp: 3, d: say() < .5 ? -20 : 20, z: b.z + 6, y: b.y + 16, x: 0, vy: 0, wait: 3, who: 3, hit: 0, turn: 0 }); M.sound('bad'); }
      for (const f of [...foes]) {
        f.hit -= dt; f.t = (f.t || 0) + dt; f.x = line(f.z) + f.d;
        if (f.gone) { f.gone += dt; f.vy -= 20 * dt; f.y += f.vy * dt; f.z += (SPEED - 12) * dt; f.d += (f.side ||= say() < .5 ? -1 : 1) * 9 * dt; f.turn += dt * 9; if (f.kind === 'volt' && !f.boom) { f.boom = true; boom(f.x, f.y, f.z); foes.forEach(o => { if (o !== f && !o.gone && Math.hypot(o.x - f.x, o.z - f.z) < 9) beat(o); }); if (Math.hypot(b.x - f.x, b.z - f.z) < 3.4) hurt(8); } if (f.gone > 1.4) foes.splice(foes.indexOf(f), 1); continue; }
        if (f.burn > 0) { f.burn -= dt; if (f.burn <= 0) f.hp -= 1; } if (f.cold > 0) f.cold -= dt; if (f.lost > 0) f.lost -= dt; if (f.hp <= 0) { beat(f); continue; }
        if (f.kind === 'heli') {
          f.z += (SPEED + hold((b.z + 17 - f.z) * 1.2, -20, 24)) * dt; f.d += hold(b.d * .6 + Math.sin(t * .8) * 6 - f.d, -9 * dt, 9 * dt); f.y += (Y + 14.5 + Math.sin(t * 2) - f.y) * Math.min(1, dt * 2); f.wait -= dt; if (inside(b.z + 70)) { f.y += 30 * dt; if ((f.away = (f.away || 0) + dt) > 1.6) { foes.splice(foes.indexOf(f), 1); continue; } }
          else if (f.wait < 0 && f.cold > 0 === false) { f.wait = 2.6; nets.push({ d: hold(b.d + b.vd * .5, -12, 12), z: b.z + b.run * .6, y: b.y, t: 0, f }); M.sound('flick'); }
          continue;
        }
        const gap = f.z - b.z, on = roof(f.d, f.z), near_ = Math.abs(gap) < 30;
        if (f.r === undefined) f.r = near(f.d);
        const run = f.cold > 0 ? 0 : f.kind === 'volt' ? -7 : f.lost > 0 ? 5 : hold(-gap, -6.5, 6.5) * (Math.abs(f.d - b.d) > 3 && Math.abs(gap) < 6 ? .2 : 1); f.z += (f.r.v + run) * dt;
        // From one train to the next, after you.
        if (f.kind === 'cop' && !f.leap && near_ && near(b.d) !== f.r && f.cold > 0 === false && (f.hop = (f.hop || 0) + dt) > 1.1) { const to = rows[f.r.i + Math.sign(b.d - f.d)]; if (to && roof(to.d, f.z).y > 1 && roof(to.d, f.z).y < f.y - Y + 2.4) { f.leap = to; f.vy = 10.5; f.hop = 0; } else f.hop = .7; }
        if (f.push) { f.d += f.push * 15 * dt; } else if (f.leap) { f.d += hold(f.leap.d - f.d, -8 * dt, 8 * dt); if (Math.abs(f.leap.d - f.d) < .1) { f.r = f.leap; f.leap = null; } } else if (near(b.d) === f.r) f.d += hold(hold(b.d, f.r.d - 1.3, f.r.d + 1.3) - f.d, -3 * dt, 3 * dt);
        const g_ = Y + on.y; if (f.y > g_ + .1 || f.vy > 0) { f.vy -= G * dt; f.y += f.vy * dt; if (f.y <= g_ && f.vy < 0) { f.y = g_; f.vy = 0; } } else if (g_ - f.y < 1.4) f.y = g_; else if (f.kind === 'volt') { beat(f); continue; } else { f.vy = 11.6; } if (f.y < Y + .5) { beat(f); continue; }
        if (f.kind === 'cop' && !(f.cold > 0)) { f.wait -= dt; if (f.wait < 0 && gap > 5 && gap < 48) { f.wait = 2.6 + say() * 1.4; f.arm = .3; balls.push({ x: f.x, y: f.y + 1.6, z: f.z - .6, d: f.d, vd: (b.d - f.d) / (gap / 17), dz: -17, t: 0, y0: f.y + 1.5, y1: b.y + .9, gap }); M.sound('flick'); } }
        if (Math.abs(f.d - b.d) < 1.3 && Math.abs(gap) < 1.4) { if (b.y > f.y + 1 && b.vy <= 0) { beat(f); b.vy = 11; b.air = .01; b.jumped = true; b.on = null; pop('Stomp', 50); } else if (b.star > 0 || b.boost > 0) { beat(f); pop('Smash', 100, '#ffb040'); } else if (Math.abs(b.y - f.y) < 1.5) { if (f.kind === 'volt') beat(f); else { if (hurt(9)) { f.z += 1.5; f.wait = 2; } } } }
        if (f.kind === 'volt' && gap < -4) beat(f); if (gap < -34 || gap > 130) foes.splice(foes.indexOf(f), 1);
      }
      // What they throw: it comes straight, and can be jumped, ducked or stepped around.
      for (const o of [...balls]) { o.t += dt; o.d += o.vd * dt; o.z += (SPEED + o.dz) * dt; o.x = line(o.z) + o.d; const q = hold(o.t * 17 / o.gap, 0, 1); o.y = o.y0 + (o.y1 - o.y0) * q + Math.sin(q * 3.14) * .5; if (Math.abs(o.d - b.d) < .95 && Math.abs(o.z - b.z) < .9 && o.y > b.y - .2 && o.y < b.y + tall() + .1) { balls.splice(balls.indexOf(o), 1); hurt(6); continue; } if (o.z < b.z - 8 || o.t > 4) balls.splice(balls.indexOf(o), 1); world.mon(stand('ball'), o.x, o.y - .5, o.z, 1.15, { lean: o.t * 14 }); }
      for (const n of [...nets]) { n.t += dt; n.z += SPEED * dt; n.x = line(n.z) + n.d; const q = n.t / 1.35, y = Y + Math.max(1.3, roof(n.d, n.z).y); for (let i = 0; i < 18; i++) { const a = i / 18 * 6.283 + t * 2; world.dot(n.x + Math.cos(a) * 2.5, y + .2, n.z + Math.sin(a) * 2.5, .34, hex('#ff5a48'), .9); } world.mon(stand('voltorb'), n.f.x + (n.x - n.f.x) * q, n.f.y + (y - n.f.y) * q, n.f.z + (n.z - n.f.z) * q, 1.3, { lean: n.t * 9 }); if (q >= 1) { nets.splice(nets.indexOf(n), 1); boom(n.x, y, n.z); if (Math.hypot(n.d - b.d, n.z - b.z) < 2.9 && b.y < y + 2.6) hurt(4); foes.forEach(f => { if (!f.gone && f.kind !== 'heli' && Math.hypot(f.d - n.d, f.z - n.z) < 3) beat(f); }); } }
      for (const o of [...thrown]) { o.t += dt; const f = o.to && !o.to.gone ? o.to : null, D = f ? Math.hypot(f.x - o.x, f.y + 1 - o.y, f.z - o.z) : 9; o.z += SPEED * dt; if (f) { const s = Math.min(1, 38 * dt / Math.max(D, .1)); o.x += (f.x - o.x) * s; o.y += (f.y + 1 - o.y) * s; o.z += (f.z - o.z) * s; } else { o.z += 26 * dt; o.y -= 3 * dt; } world.mon(stand(o.what), o.x, o.y - .5, o.z, 1.25, { lean: o.t * 13 }); if (f && D < 1.8 || o.t > 1.8) { thrown.splice(thrown.indexOf(o), 1); if (o.what === 'voltorb') { boom(o.x, o.y, o.z); foes.forEach(q => { if (!q.gone && Math.hypot(q.x - o.x, q.z - o.z) < 13) beat(q); }); } else if (f && o.what === 'ball') { foes.splice(foes.indexOf(f), 1); burst(o.x, o.y, o.z, 18, hex('#ff8070'), 8, .8); pop('Caught', 250, '#ff8c78'); M.sound('clunk'); } else if (f) beat(f); } }
      // A fast one comes the other way.
      if (!over && (express -= dt) < 0) { express = 9 + say() * 6; side = { z: b.z + 330, d: say() < .5 ? -15.4 : 15.4 }; } if (side) { side.z -= 46 * dt; if (!side.near && side.z < b.z + 30) { side.near = true; M.sound('grr'); out.shake = Math.max(out.shake, .3); } if (side.z < b.z - 170) side = null; }
      wild(dt, t);
    }
    // Others on the way: birds alongside, Rapidash racing the train, Gyarados over the bridge, Articuno in the snow.
    const EVENTS = [{ what: 'birds', id: 16, z: 150, n: 6 }, { what: 'leap', id: 130, z: 575 }, { what: 'leap', id: 130, z: 770 }, { what: 'race', id: 78, z: 930, n: 4 }, { what: 'birds', id: 12, z: 1110, n: 7 }, { what: 'glide', id: 144, z: 1730 }, { what: 'birds', id: 16, z: 1990, n: 7 }];
    function wild(dt, t) {
      for (const e of EVENTS) {
        if (e.over || b.z < e.z - (e.what === 'leap' ? 85 : 0)) continue; e.t = (e.t || 0) + dt; const q = e.t, look = g.ready({ id: e.id });
        if (e.what === 'birds') { if (!e.made) { e.made = true; for (let i = 0; i < e.n; i++) foes.push({ kind: 'bird', id_: e.id, hp: 1, d: (i % 2 ? 1 : -1) * (17 + i * 2), to: (i - e.n / 2) * 3.4, z: b.z - 12 - i * 3, y: b.y + 6 + i % 3 * 1.6, x: 0, vy: 0, hit: 0, turn: 0, i }); } e.over = true; }
        if (e.what === 'leap') { if (!e.said) { e.said = true; M.sound('splash'); } const s = hold(q / 2.6, 0, 1), up = Math.sin(s * 3.1416), x = line(e.z) + 40 - s * 80; world.mon(look, x, -4 + up * (Y + 19), e.z + 4, 17, { lean: -Math.cos(s * 3.1416) * .9 }); for (let i = 0; i < 2; i++) puff({ x: x + (say() - .5) * 8, y: -2 + up * (Y + 20), z: e.z + 4, r: .9, life: .8, color: hex('#c8ecff') }); if (s >= 1) e.over = true; }
        if (e.what === 'race') { for (let i = 0; i < e.n; i++) { const z = b.z + 24 + i * 6 - q * 2.2 + Math.sin(t + i) * 2, d = (i % 2 ? 1 : -1) * (20 + i), y = Y + ground(d, z); world.mon(look, line(z) + d, y + Math.abs(Math.sin(t * 9 + i)) * .8, z, 3.6, { flip: i % 2 === 0, lean: Math.sin(t * 9 + i) * .08 }); world.shadow(line(z) + d, y, z, 2); if (say() < .5) puff({ x: line(z) + d, y: y + 2.4, z, vz: SPEED - 9, vy: 2, r: .7, color: hex(say() < .5 ? '#ffb040' : '#ff7030') }); } if (q > 9) e.over = true; }
        if (e.what === 'glide') { const z = b.z + 24 - q * 1.2; world.mon(look, line(z) + 18 - q * 5, b.y + 10 + Math.sin(t * 2) * 1.4, z, 10, { squash: 1 + Math.sin(t * 7) * .06 }); for (let i = 0; i < 2; i++) puff({ x: line(z) + 18 - q * 5 + (say() - .5) * 8, y: b.y + 11 + say() * 4, z, vy: -1, vz: SPEED - 8, r: .5, life: 1, color: hex('#d8f4ff') }); if (q > 7) e.over = true; }
      }
      for (const f of [...foes]) if (f.kind === 'bird' && !f.gone) { f.t2 = (f.t2 || 0) + dt; f.d += (f.to + Math.sin(t * 1.3 + f.i) * 2 - f.d) * Math.min(1, dt * .8); f.z += (hold(b.z + 15 + f.i * 2 - f.z, -10, 14)) * dt + 40 * dt; f.y += (b.y + 5.4 + Math.sin(t * 2.2 + f.i) * 1.3 + (f.t2 > 11 ? (f.t2 - 11) * 8 : 0) - f.y) * Math.min(1, dt * 2); if (f.t2 > 14) foes.splice(foes.indexOf(f), 1); }
    }

    /* ---------- drawing ---------- */
    function show(k, dt, t) {
      for (const r of rows) for (let n = Math.floor((b.z - 40 - r.z) / CAR); n * CAR + r.z < b.z + 230; n++) {
        const c = carOf_(r, n); if (!c.type) continue; const z = r.z + n * CAR, x = line(z) + r.d, x2 = line(z + CAR) + r.d, a = Math.atan2(x2 - x, CAR), last = c.type === 'pass' && !carOf_(r, n + 1).type;
        world.add(model[last ? 'nose' : c.type], place(x, Y, z, a)); if (z > b.z + 120) continue;
        if (c.type === 'nap') { c.hop = Math.max(0, (c.hop || 0) - dt * 2); const Z = z + 12; world.mon(g.ready({ id: 143 }), line(Z) + r.d, Y + 1.2, Z, 4.4, { squash: 1 + Math.sin(t * 1.6) * .03 - Math.sin(c.hop * 9) * .16 * c.hop, wide: 1.05 }); }
        for (const q of c.coins) if (!q.got) { const Z = z + q.q; world.add(model.coin, place(line(Z) + r.d + q.d, Y + KINDS_[c.type](q.q) + 1.1, Z, t * 3 + q.q * .3, 0, 0, .85)); }
        if (c.item && !c.item.got) { const Z = z + c.item.q, y = Y + KINDS_[c.type](c.item.q); world.mon(stand('box'), line(Z) + r.d, y + .6 + Math.sin(t * 3 + n) * .14, Z, 1.8, { wide: .72 + Math.abs(Math.sin(t * 2.4)) * .28 }); world.shadow(line(Z) + r.d, y, Z, 1); }
      }
      if (side) for (let i = 0; i < 6; i++) { const z = side.z + i * CAR; if (z > b.z - 40 && z < b.z + 260) world.add(model[i ? 'pass' : 'nose'], i ? place(line(z) + side.d, Y, z, Math.atan2(line(z + CAR) - line(z), CAR)) : place(line(z + CAR) + side.d, Y, z + CAR, Math.PI + Math.atan2(line(z + CAR) - line(z), CAR))); }
      foes.forEach(f => {
        f.x = line(f.z) + f.d; const white = f.hit > 0 ? [2, 2, 2] : f.cold > 0 ? [.7, 1.3, 1.8] : null;
        if (f.kind === 'heli') { world.add(model.heli, place(f.x, f.y, f.z, Math.PI, f.turn ? f.turn * .3 : .1, f.turn, 1.15), white); world.add(model.blade, place(f.x, f.y + 2.3, f.z, t * 24, 0, 0, 1.15), null, .5); world.mon(g.ready(dog(g, f.who)), f.x, f.y - .9, f.z, 1.7, { front: 1.8 }); return; }
        if (f.kind === 'bird') { world.mon(g.ready({ id: f.id_ }), f.x, f.y, f.z, 2.2, { squash: 1 + Math.sin(t * 22 + f.i) * .12, lean: f.turn, flash: white && [1, 1, 1] }); return; }
        const y = roof(f.d, f.z).y, step = Math.abs(Math.sin(t * 13 + f.who)) * .16; f.arm = Math.max(0, (f.arm || 0) - dt);
        if (f.kind === 'volt') world.mon(g.ready({ id: 100 }), f.x, f.y, f.z, 1.6, { lean: -t * 7, flash: f.z - b.z < 9 && Math.sin(t * 30) > 0 ? [1, 1, 1] : null }); else world.mon(g.ready(dog(g, f.who)), f.x, f.y + (f.cold > 0 ? 0 : step), f.z, 2.15, { flip: Math.sin(t * 6 + f.who) > 0 && f.arm <= 0, lean: f.gone ? f.turn : (f.arm > 0 ? .25 : Math.sin(t * 13) * .05), flash: f.hit > 0 ? [1, 1, 1] : f.cold > 0 ? [.6, .85, 1] : null });
        if (!f.gone && y) world.shadow(f.x, Y + y, f.z, 1.2);
      });
      const hero = g.ready({ id: g.hero, ...wear(g) }), moving = b.air > 0 ? 0 : Math.min(1, (Math.abs(b.run) + Math.abs(b.vd)) / 7), step = Math.abs(Math.sin(t * 15)) * .22 * moving, blink = b.safe > 0 && Math.sin(t * 36) > .3; b.squash = Math.max(0, b.squash - dt * 1.8);
      const turn = b.flip && b.air > .1 ? b.flip * Math.min(6.283, (b.air - .1) * 8.4) : 0, mid = turn ? 1 : 0, lean = b.out > 0 ? b.out * 12 : -b.vd * -.022 + Math.sin(t * 15) * .06 * moving; if (Math.abs(b.vd) > 1.5) told = b.vd > 0;
      if (!blink) world.mon(hero, b.x + (mid ? -Math.sin(turn) * 1 : 0), b.y + step + (mid ? (1 - Math.cos(turn)) * 1 : 0), b.z, 2.1, { flip: !!told, lean: turn || lean, squash: (1 - b.squash) * (1 - b.duck * .46), wide: 1 + b.squash * .5 + b.duck * .24, front: .3 });
      const low = Y + roof(b.d, b.z).y; world.shadow(b.x, low, b.z, 1.4 - Math.min(.7, (b.y - low) * .07), 1 - Math.min(.6, (b.y - low) * .07)); if (b.shield > 0) for (let i = 0; i < 18; i++) { const a = i / 18 * 6.283 + t * 3; world.dot(b.x + Math.cos(a) * 1.6, b.y + 1.1 + Math.sin(a * 2 + t) * .6, b.z + Math.sin(a) * 1.6, .4, hex('#ffe070'), .9); }
      // Wind, and snow at the end.
      const p = parts(b.z); if (p[4] > .3) for (let i = 0; i < 40; i++) world.dot(b.x + Math.sin(i * 91.7) * 16, b.y + 9 - ((t * 5 + i * 3.1) % 12), b.z - 4 + ((i * 7.3 - t * 34) % 34 + 34) % 34, .26, [1, 1, 1], .85 * p[4]);
      out.draw(dt, 0, b.v);

      const slim = g.W / 600 < 1, fast = b.star > 0 || b.boost > 0, far = (slim ? 8.6 : 8) + (fast ? 1.2 : 0) + done * 2.4; cd += (b.d - cd) * Math.min(1, dt * 7); if (!cam) cam = { y: b.y + 4 }; const h = Math.max(b.y, low) * .55 + (b.air > 0 ? low : b.y) * .45; cam.y += (h + 3.7 + done * 2.2 - cam.y) * Math.min(1, dt * 5); cam.y = Math.min(cam.y, inside(b.z - 4) > .4 ? Y + 9.8 : 99);
      out.shake = Math.max(0, out.shake - dt * 2.6); out.kick = Math.max(0, (out.kick || 0) - dt); wide += ((slim ? 1.3 : 1.02) + (fast ? .2 : 0) - wide) * Math.min(1, dt * 5); const j = () => (say() - .5) * (out.shake * .6 + .02), z = b.z - far, X = line(z) + cd * .92, za = b.z + 9;
      world.add(model.fuji, place(X - 60, Math.min(cam.y - 40, -18), z + 560)); world.draw(dt, [X + j(), cam.y + j(), z], [line(za) + cd * .84 + j(), h + 1.1, za], { wide, roll: b.vd * .0028, z: b.z });
      hud(k, t, dt);
    }
    function hud(k, t, dt) {
      const v = g.W, m = v / 2; if (b.boost > 0 || b.star > 0) out.rush(k);
      if (playing && !over) out.mark(k);
      out.score(k, dt);
      const w = Math.min(v - 40, 380), x0 = m - w / 2; k.round('rgba(20,24,44,.55)', x0 - 4, 66, w + 8, 10, 5); SKY.forEach((s, i) => { const a = [0, ...EDGE][i] / LONG, e = [...EDGE, LONG][i] / LONG; k.box(`rgb(${s[1].map(n => Math.round(n * 255)).join()})`, x0 + a * w, 68, (e - a) * w, 6); }); k.oval('#fff', x0 + hold(b.z / LONG, 0, 1) * w, 71, 7, 7); k.oval('#e0402f', x0 + hold(b.z / LONG, 0, 1) * w, 71, 5, 5);
      if (over) return;
      // A low beam ahead over this track.
      const o = BEAMS.find(o => !o.done && o.z > b.z && o.z < b.z + 70); if (o && playing && b.d > TRACKS[o.a] - 2.6 && b.d < TRACKS[o.b] + 2.6 && b.y - Y + 1.75 > LOW && b.y - Y < HIGH && Math.sin(t * 20) > -.4) { const s = world.spot(b.x, b.y + 3, b.z); if (s) { k.oval('#d83428', s[0] * v, s[1] * 600, 22, 22); k.text('!', s[0] * v, s[1] * 600 + 1, 32, '#fff'); } }
      pad.draw(k); if (!playing || pad.still > 2.5 && b.z < 230) ['Slide anywhere to run', 'Pull down to duck'].forEach((s, i) => k.text(s, m, 262 + i * 31, 23));
    }
    g.stage((k, t, dt) => {
      if (playing && !over) { pad.tick(dt); move(dt); } others(dt, t);
      if (!playing || over) { b.v = b.on?.v || rows[1].v; b.z += b.v * dt; if (over) { done = Math.min(2, done + dt); b.vd = b.run = 0; b.duck = 0; } const f = roof(b.d, b.z); b.y = f.y ? Math.max(Y + f.y, b.y - 12 * dt) : b.y; b.x = line(b.z) + b.d; }
      show(k, dt, t); if (b.z > LONG && !over) finish();
    }, pad.hands);
    async function finish() { over = true; pad.el.remove(); foes.length = nets.length = balls.length = 0; b.air = 0; b.safe = 0; b.star = b.boost = 0; if (!roof(b.d, b.z).y) climb(); b.air = 0; b.safe = 0; M.sound('win'); out.keep(); await g.wait(3400); g.go('away'); }
    BEAMS.forEach(o => { o.done = false; });
    S.riding = { b, foes, rows, pad, out, world, bag, use, roof, balls, nets, BEAMS, TRACKS, get points() { return out.points; } };
    await g.wait(400);
    await g.say('rails.start', g.hero);
    playing = true; M.sound('crown');
  } });
})();
