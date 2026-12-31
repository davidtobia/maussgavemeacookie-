/* Story: what every training in 3D shares. Each game puts itself in S.trainings and gives back 0-100; S.course(g, 'swim') plays one. */
(() => {
  const S = PokemonStory, M = PokemonMinis, W3 = PokemonWorld, { hex, hold, place } = W3, say = Math.random;
  S.trainings = {};
  S.course = (g, kind) => { S.course.now = null; return new Promise(done => S.trainings[kind](g).then(done)); };
  /* Opens a world and gives back what a game needs: the player (b), sparks, small words that pop up, the bar at the top and the end. */
  S.arena = (g, plan) => {
    const world = W3.open(g.root, { line: () => 0, high: () => 0, ...plan }); if (!world) return null;
    const leave = g.leave, bits = [], pops = [], chips = [], b = { d: 0, y: 0, z: 0, face: 1, safe: 0, out: 0 }; let hint = 0;
    g.see = true; g.tools = []; g.leave = () => { world.close(); g.see = false; g.leave = leave; leave?.(); };
    const A = { world, b, chips, slim: () => g.W / 600 < 1,
      puff(o) { if (bits.length < 380) bits.push({ x: b.d, y: b.y, z: b.z, vx: 0, vy: 0, vz: 0, r: .5, t: 0, life: .5, color: [1, 1, 1], ...o }); },
      burst(x, y, z, n, color, fast = 9) { for (let i = 0; i < n; i++) A.puff({ x, y, z, vx: (say() - .5) * fast, vy: say() * fast, vz: (say() - .5) * fast, r: .8, life: .4 + say() * .5, color }); },
      pop(text, color = '#fff') { pops.unshift({ text, color, t: 0 }); pops.length = Math.min(3, pops.length); },
      pad(o = {}) { const out = { fire: 9, attack() {}, tapAt() {} }, pad = S.pad(g, out, { all: true, fire: false, ...o }); A.el = pad.el; return pad; },
      hero({ lift = 0, lean = 0, squash = 1, wide = 1, tall = 1.95 } = {}) { if (S.still) return; if (b.safe > 0 && Math.sin(world.time * 36) > .3) return; world.mon(g.ready({ id: g.hero, ...S.wear(g) }), b.d, b.y + lift, b.z, tall, { flip: b.face > 0, lean, squash, wide, front: .3 }); },
      bits(dt) {
        for (const p of [...bits]) { p.t += dt; if (p.t > p.life) { bits.splice(bits.indexOf(p), 1); continue; } p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; const q = p.t / p.life; world.dot(p.x, p.y, p.z, p.r * 1.6 * (p.soft ? .7 + q : 1 - q * .6), p.color, (1 - q) * (p.soft ? .5 : .9)); }
        for (const p of [...chips]) { p.t += dt; if (p.t > 1.7) { chips.splice(chips.indexOf(p), 1); continue; } p.vy -= 20 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; world.add(p.model, place(p.x, p.y, p.z, p.t * p.spin, p.t * p.spin * 1.3, 0, (1 - p.t / 1.7) * (p.size || 1.3))); }
      },
      bar(k, q, text) { const m = g.W / 2, w = Math.min(g.W - 40, 380), x = m - w / 2; k.round('rgba(20,24,44,.55)', x - 4, 66, w + 8, 10, 5); k.round('#f8d038', x, 68, Math.max(6, q * w), 6, 3); k.oval('#fff', x + q * w, 71, 7, 7); k.text(text, m, 100, 28, '#f8d038'); },
      // How to play, for a few seconds, then what just happened.
      words(k, dt, clock, hints) { const m = g.W / 2; pops.forEach((p, i) => { p.t += dt; if (p.t < 1.5) fit(k, p.text, m, 140 + i * 31, 25, p.color); }); if (clock < 3.4) hints.forEach((s, i) => fit(k, s, m, 238 + i * 31, 24)); if (clock < 0) k.text(String(Math.ceil(-clock)), m, 330, 76); },
      async end(done, score, won = true) { A.el?.remove(); [A.thumbs, A.left].forEach(o => o?.el.remove()); M.sound(won ? 'win' : 'good'); await g.wait(1500); world.close(); g.see = false; g.leave = leave; done(Math.round(hold(score, 0, 100))); }
    };
    // Smaller when the screen is too narrow for it.
    const fit = (k, text, x, y, size, color = '#fff') => { k.c.font = '24px "DotGothic16", monospace'; k.text(text, x, y, Math.min(size, (g.W - 16) / Math.max(1, text.length) / .62), color); };
    return A;
  };
})();

/* Story: the training you run, swim or sneak through, seen from behind: hurdles, fire, swinging logs, the pond and the lanterns.
   S.course(g, 'hurdles') plays one and gives back 0-100. Every one of them is a stretch of land and a list of things in the way. */
(() => {
  const S = PokemonStory, M = PokemonMinis, W3 = PokemonWorld, { hex, mix, hold, smooth, noise, hash, place } = W3, { wear } = S, { C, builder, wheel, coinOf } = S.kit, say = Math.random, G = 25;
  const MOSS = hex('#6fa860'), PATH = hex('#d8c49c'), PATH2 = hex('#c4ad84'), STONE = hex('#a49cae'), VERM = hex('#d8452f');
  const skyOf = (a, b, c, sun, tint = [1, 1, 1], star = 0) => () => ({ s0: hex(a), s1: hex(b), s2: hex(c), sun: hex(sun), tint, star, lo: hex('#3c88b8') });

  /* ---------- the places ---------- */
  // wide: how far to each side there's room. base: the speed without pushing. cost: what a hit takes off. coins: how much missing all of them takes off.
  const LANDS = {
    hurdles: { long: 330, wide: 7, base: 11.5, cost: 9, coins: 26, hints: ['Jump the fences', 'Pull down to duck the bars'], sky: skyOf('#ffe0c0', '#a8c8f0', '#5088d0', '#fff0c8', [1.05, 1.01, .97]), ground: (d, z) => { const a = Math.abs(d); return smooth(8, 26, a) * (2 + noise(d / 12, z / 14) * 5) + 40 * smooth(40, 130, a) * (.5 + noise(d / 40, z / 40)); }, paint: (d, z) => Math.abs(d) < 7.6 ? mix(PATH, PATH2, noise(d / 2, z / 3)) : mix(MOSS, hex('#94c470'), noise(d / 5, z / 5)) },
    fire: { long: 300, wide: 7.5, base: 10.5, cost: 9, coins: 24, hints: ['Go around the flames', 'Jump the spinning ones'], sky: skyOf('#ff9a5c', '#a8405c', '#2a1838', '#ffd070', [1.12, .88, .84], .2), ground: (d, z) => { const a = Math.abs(d); return -3 * smooth(8, 10, a) + 26 * smooth(20, 44, a) * (.5 + noise(d / 9, z / 11)); }, paint: (d, z, y) => { const a = Math.abs(d), n = noise(d / 3, z / 3); return a > 8.4 && a < 21 ? mix(hex('#ff7a28'), hex('#ffd050'), noise(d / 2.4, z / 3.4)) : a < 8.4 ? mix(hex('#6c5a68'), hex('#857080'), n) : mix(hex('#5a3a48'), hex('#7c5058'), n); } },
    ropes: { long: 250, wide: 1.9, base: 6.5, push: 6.5, cost: 13, coins: 24, falls: true, hints: ['Go when the log has passed', 'Up to run, down to stop'], sky: skyOf('#dcecf4', '#98c0e0', '#4878b8', '#fffbe0'), ground: (d, z) => { const a = Math.abs(d); return z < 6 || z > 252 ? 40 * smooth(20, 60, a) : -46 + 86 * smooth(16, 40, a) * (.6 + noise(d / 14, z / 16) * .7); }, paint: (d, z, y) => y < -6 ? mix(hex('#5c84a0'), hex('#a4c4d4'), noise(d / 8, z / 8)) : mix(MOSS, C.cliff, noise(d / 6, z / 6)), beam: true },
    swim: { long: 300, wide: 9, base: 10, cost: 9, coins: 40, swim: true, fog: [22, 120], hints: ['Swim through the rings', 'Slide anywhere to steer'], sky: skyOf('#3c9cc8', '#6cc8e4', '#c8f4fc', '#ffffff', [.86, 1.02, 1.1]), ground: (d, z) => -6 + noise(d / 7, z / 8) * 2.6 + smooth(9, 24, Math.abs(d)) * 12, paint: (d, z, y) => mix(hex('#e8d8a0'), hex('#7cb8a0'), noise(d / 5, z / 5)) },
    sneak: { long: 190, wide: 9, base: 0, push: 7.5, cost: 0, coins: 24, night: true, hints: ['Stay out of the light', 'Slide anywhere to sneak'], sky: skyOf('#2c3462', '#1c2450', '#0c1030', '#c8d4ff', [.52, .58, .86], 1), ground: (d, z) => { const a = Math.abs(d); return 2.4 * smooth(10, 11, a) + smooth(14, 40, a) * 9; }, paint: (d, z) => Math.abs(d) < 10.4 ? Math.sin(z * 1.6 + Math.sin(d * .7) * 1.5) > .4 ? hex('#d8d4c4') : hex('#c4c0b2') : mix(MOSS, hex('#3f7050'), noise(d / 5, z / 5)) }
  };

  /* ---------- things in the way ---------- */
  const MODELS = {
    fence: s => { for (const q of [-1.7, 1.7]) s.box(q, 0, 0, .22, 1.15, .3, VERM); s.box(0, .78, 0, 3.7, .2, .16, C.white); s.box(0, .4, 0, 3.7, .16, .14, VERM); },
    bar: s => { for (const q of [-1.8, 1.8]) s.box(q, 0, 0, .26, 2.6, .3, C.wood2); s.box(0, 1.3, 0, 3.9, .5, .26, C.gold); for (let i = 0; i < 4; i++) s.box(-1.45 + i * .97, 1.3, -.15, .42, .5, .04, C.dark); s.box(0, 2.5, 0, 4.3, .2, .4, VERM); },
    roll: s => { wheel(s, 0, .62, 0, .62, 5.2, C.wood); for (const q of [-1.6, 0, 1.6]) wheel(s, q, .62, 0, .66, .2, C.wood2); },
    swing: s => { s.box(0, 0, -.7, .1, 9, .1, C.gold); s.box(0, 0, .7, .1, 9, .1, C.gold); s.cone(0, -1.1, 0, .85, 1.9, C.wood, { sides: 9, top: .85 }); s.cone(0, -.9, 0, .92, .26, VERM, { sides: 9, top: .92 }); s.cone(0, .3, 0, .92, .26, VERM, { sides: 9, top: .92 }); },
    post: s => { s.cone(0, 0, 0, .8, 1.5, STONE, { sides: 8, top: .6 }); s.ball(0, 1.7, 0, .6, hex('#ff9030'), { glow: 1 }); },
    ring: s => { const n = 16, P = (i, r) => { const a = i / n * 6.283; return [Math.cos(a) * r, Math.sin(a) * r, 0]; }; for (let i = 0; i < n; i++) { s.quad(P(i, 1.75), P(i, 2.2), P(i + 1, 2.2), P(i + 1, 1.75), i % 2 ? hex('#ffe068') : C.white, 1); s.quad(P(i + 1, 1.75), P(i + 1, 2.2), P(i, 2.2), P(i, 1.75), i % 2 ? hex('#ffe068') : C.white, 1); } },
    kelp: s => { for (let j = 0; j < 3; j++) for (let i = 0; i < 6; i++) { const x = (j - 1) * .7 + Math.sin(i + j) * .3, y = i * 1.3; s.quad([x - .22, y, j * .4], [x + .2, y + 1.4, j * .4], [x + .62, y + 1.4, j * .4], [x + .2, y, j * .4], hex(i % 2 ? '#3f9a68' : '#58b878'), .2); } },
    stone: s => { s.box(0, 0, 0, 1.3, .5, 1.3, STONE); s.box(0, .5, 0, .6, 1.1, .6, STONE); s.box(0, 1.6, 0, 1.1, .8, 1.1, hex('#ffd890'), { glow: 1 }); s.roof(0, 2.4, 0, 2, .8, 2, hex('#6a6478')); },
    screen: s => { s.box(0, 0, 0, 5, 2.5, .3, C.white); s.box(0, 2.4, 0, 5.3, .24, .5, C.wood2); for (let i = 0; i < 6; i++) s.box(-2.5 + i, 0, -.18, .14, 2.5, .08, C.wood2); for (const y of [.8, 1.6]) s.box(0, y, -.18, 5, .1, .08, C.wood2); }
  };
  // Where everything is. The first ones are easy, the last ones come together.
  const LAYOUT = {
    hurdles: () => { const L = [], put = (what, z, ...ds) => ds.forEach(d => L.push({ what, z, d })); put('fence', 26, -4, 0, 4); put('fence', 46, -5, -1); put('bar', 66, 0, 4.2, -4.2); put('roll', 92, 0); put('fence', 104, 1, 5); put('bar', 122, -4, .2); put('fence', 138, -4, 0, 4); put('fence', 149, -4, 0, 4); put('roll', 176, 3); put('roll', 188, -3); put('bar', 196, 0, 4.2, -4.2); put('fence', 206, -4, 0, 4); put('fence', 224, 2, -2); put('bar', 236, 4.2, -4.2, 0); put('fence', 245, -4, 0, 4); put('roll', 272, -2.4); put('roll', 278, 2.4); put('bar', 288, -4.2, 0, 4.2); put('fence', 297, -4, 0, 4); put('bar', 306, -4.2, 0, 4.2); put('fence', 316, -4, 0, 4); return L; },
    fire: () => { const L = []; [30, 44, 58].forEach((z, i) => [-5, -1.7, 1.7, 5].forEach((d, j) => (i + j) % 2 && L.push({ what: 'jet', z, d, p: i + j * .4, r: 1.2 }))); L.push({ what: 'spin', z: 80, d: 0, w: 1.5 }); [98, 108, 118].forEach((z, i) => [-5, -1.7, 1.7, 5].forEach((d, j) => L.push({ what: 'jet', z, d, p: j * 1.57 + i, r: 1.2 }))); L.push({ what: 'breath', z: 138, id: 126, side: -1 }, { what: 'spin', z: 158, d: -3.4, w: -1.7 }, { what: 'spin', z: 166, d: 3.4, w: 1.7 }, { what: 'breath', z: 188, id: 59, side: 1 }, { what: 'breath', z: 200, id: 126, side: -1 }); [220, 229, 238, 247].forEach((z, i) => [-5.6, -2.8, 0, 2.8, 5.6].forEach((d, j) => (j + i * 2) % 5 !== 1 && L.push({ what: 'jet', z, d, p: j * .5 + i * 1.1, r: 1.15 }))); L.push({ what: 'spin', z: 264, d: 0, w: 2 }, { what: 'breath', z: 280, id: 6, side: 1, big: true }); return L; },
    ropes: () => [22, 38, 52, 66, 84, 91, 110, 124, 131, 150, 164, 171, 178, 198, 206, 214, 228, 235].map((z, i) => ({ what: 'swing', z, w: 1.5 + i * .035, p: i * 1.9 })),
    swim: () => { const L = [], ids = [72, 129, 120, 73, 129, 72, 117, 118]; for (let i = 0; i < 24; i++) L.push({ what: 'fish', id: ids[i % 8], z: 34 + i * 10.6, p: i * 1.7, r: ids[i % 8] === 73 ? 1.9 : 1.2, w: .7 + i * .025, up: i % 3 === 0 }); L.push({ what: 'dash', id: 130, z: 150, side: 1 }, { what: 'dash', id: 130, z: 236, side: -1 }); return L; },
    sneak: () => [{ z: 26, w: .8, p: 0 }, { z: 46, w: 1, p: 2 }, { z: 62, w: 1, p: 5, d: 4, up: true }, { z: 82, w: 1.1, p: 1 }, { z: 96, w: 1.1, p: 4.2 }, { z: 112, w: 1.05, p: 3, d: -4, up: true }, { z: 128, w: 1.2, p: 0 }, { z: 140, w: 1.2, p: 3.1 }, { z: 158, w: 1.25, p: 1.5 }, { z: 170, w: 1.25, p: 4.7 }].map((o, i) => ({ what: 'guard', id: [97, 93, 97, 93][i % 4], r: 4.3, ...o }))
  };
  const COINS = {
    hurdles: () => [[0, 26], [-1, 46], [3, 58], [0, 76], [0, 104], [4.4, 122], [0, 138], [0, 149], [-3, 164], [4, 206], [-4.6, 224], [0, 245], [4, 262], [0, 297], [0, 316]].map(([d, z], i) => ({ d, z, y: [26, 46, 104, 138, 149, 206, 224, 245, 297, 316].includes(z) ? 2.5 : 1 })),
    fire: () => [[-5, 30], [1.7, 44], [-5, 58], [0, 70], [4, 80], [-1.7, 98], [5, 108], [0, 118], [0, 130], [0, 148], [3.4, 158], [-3.4, 166], [0, 180], [0, 210], [-2.8, 220], [2.8, 229], [-5.6, 238], [0, 247], [-4, 264], [0, 290]].map(([d, z]) => ({ d, z, y: z === 80 || z === 264 || z === 158 || z === 166 ? 2.4 : 1 })),
    ropes: () => Array.from({ length: 17 }, (_, i) => ({ d: Math.sin(i * 2) * 1.1, z: 15 + i * 14, y: 1 })), swim: () => [], sneak: () => Array.from({ length: 14 }, (_, i) => ({ d: Math.sin(i * 1.9) * 7, z: 18 + i * 12.4, y: 1 }))
  };

  for (const kind of Object.keys(LANDS)) S.trainings[kind] = g => new Promise(async done => {
    const R = LANDS[kind], line = () => 0, high = () => 12, ground = R.ground, solids = [], bumps = [], kit = builder({ line, high, ground }), Y = 12;
    if (R.beam) for (let z = 0, i = 0; z < R.long + 6; z += 14.2, i++) solids.push({ d: 0, w: i % 4 === 3 ? 2.6 : 3.8, z0: z - 1, z1: z + 13, y0: 0, y1: 0, under: .5, color: C.wood, side: C.wood2 });
    if (kind === 'hurdles' || kind === 'sneak') for (let i = 0; i < 150; i++) { const z = hash(i, 71) * (R.long + 80) - 20, d = (hash(i, 72) < .5 ? -1 : 1) * (R.wide + 6 + hash(i, 73) * 44); bumps.push({ d, z, r: .7, h: 6, kind: hash(i, 74) < .5 ? 'snowy' : hash(i, 74) < .8 ? 'round' : 'pine', s: 1 + hash(i, 75) * .8 }); }
    // Bamboo, a wall, lanterns along the way and a gate at the end.
    const things = (z0, z1, s) => {
      bumps.filter(b => b.z >= z0 && b.z < z1).forEach(b => kit.tree(s, b));
      if (kind === 'swim') for (let i = 0; i < 26; i++) { const z = z0 + hash(i, z0) * (z1 - z0), d = (hash(i, z0 + 1) - .5) * 44, y = Y + ground(d, z), c = [hex('#ff8a7a'), hex('#ffb0c8'), hex('#f8c860'), hex('#b088e0')][i % 4]; if (i % 3) s.cone(d, y - .3, z, .8 + hash(i, 4) * .7, .6 + hash(i, 5) * 1.6, c, { sides: 6, top: 1.2 }); else s.ball(d, y, z, 1 + hash(i, 6) * 1.4, STONE, { flat: .7, seed: i }); }
      if (kind === 'fire') for (let z = Math.ceil(z0 / 24) * 24; z < z1; z += 24) for (const q of [-9.4, 9.4]) { s.box(q, Y - 3, z, 1.5, 6, 1.5, hex('#5c4854')); s.cone(q, Y + 3, z, .9, .7, C.dark, { sides: 7, top: 1.2 }); s.ball(q, Y + 4, z, .75, hex('#ffb040'), { glow: 1 }); }
      if (kind === 'ropes') for (let z = Math.ceil(z0 / 14) * 14; z < z1; z += 14) if (z < R.long) { for (const q of [-7, 7]) s.box(q, Y - 40, z, .7, 50, .7, VERM); s.box(0, Y + 9.6, z, 16.6, .6, .7, VERM); s.box(0, Y + 10.4, z, 18, .4, 1, C.dark); }
      if (kind === 'sneak') for (let z = Math.ceil(z0 / 20) * 20; z < z1; z += 20) for (const q of [-10.8, 10.8]) { s.box(q, Y, z + 10, .5, 2.6, 20, C.white); s.box(q, Y + 2.6, z + 10, 1.4, .3, 20, hex('#5a5470')); }
      if (kind === 'hurdles') for (let z = Math.ceil(z0 / 22) * 22; z < z1; z += 22) for (const q of [-8.6, 8.6]) { s.cone(q, Y, z, .12, 5, C.wood2, { sides: 5 }); s.quad([q, Y + 2.2, z], [q, Y + 4.8, z], [q + .05, Y + 4.8, z + 1.5], [q + .05, Y + 2.2, z + 1.5], z / 22 % 2 ? VERM : hex('#3f6fc0'), .4); }
      if (z0 <= R.long && z1 > R.long && kind !== 'swim') kit.torii(s, 0, Y, R.long, 1.5);
    };
    const world = W3.open(g.root, { line, high, ground, paint: R.paint, sky: R.sky, fog: R.fog || [90, 330], reach: 4, solids, bumps, things });
    if (!world) return done(60);
    g.see = true; const leave = g.leave; g.leave = () => { world.close(); g.see = false; g.leave = leave; leave?.(); };
    const model = Object.fromEntries(Object.entries(MODELS).map(([k, f]) => [k, world.model(f)])); model.coin = world.model(coinOf);
    const list = LAYOUT[kind]().map(o => ({ ...o })), coins = COINS[kind](), rings = kind === 'swim' ? Array.from({ length: 20 }, (_, i) => ({ z: 24 + i * 13.4, d: Math.sin(i * 1.3) * 5.6, y: 2.6 + Math.sin(i * 2.1) * 2.4 })) : [], covers = kind === 'sneak' ? [[-5, 36], [4, 54], [-3, 72], [5, 89], [-5, 104], [1, 120], [-6, 134], [5, 149], [-1, 164]].map(([d, z]) => ({ d, z })) : [];
    const b = { d: 0, y: Y, z: 2, x: 0, v: 0, vd: 0, vy: 0, air: 0, duck: 0, safe: 0, out: 0, squash: 0 }, bits = [], pops = [], START = 3.2;
    let hits = 0, got = 0, over = false, seen = 0, caught = 0, face = 1, cam = Y + 3.4, shake = 0, end = 0, spotted = false, clock = 0;
    const out = { fire: 9, attack() {}, tapAt() {} }, pad = S.pad(g, out, { all: true, jump: !R.swim && !R.night, fire: false });
    const puff = o => { if (bits.length < 260) bits.push({ x: b.d, y: b.y + .3, z: b.z, vx: 0, vy: 1, vz: 0, r: .5, t: 0, life: .5, color: [1, 1, 1], ...o }); }, burst = (n, c) => { for (let i = 0; i < n; i++) puff({ y: b.y + 1, vx: (say() - .5) * 12, vy: say() * 8, vz: (say() - .5) * 8, r: .7, life: .6, color: c }); }, pop = (text, color) => { pops.unshift({ text, color, t: 0 }); pops.length = Math.min(3, pops.length); };
    function hurt(o) { if (b.safe > 0 || over) return; hits++; b.safe = 1.5; b.out = .5; b.v = -3; shake = 1; M.sound('punch'); burst(12, C.gold); pop('Hit', '#ff8078'); if (o) o.hit = .01; }
    const ground_ = () => world.floor(b.d, b.z, b.y + .7).y, tall = () => b.duck > .5 ? .95 : 1.7;
    const guardAt = (o, t) => ({ d: o.up ? o.d : Math.sin(t * o.w * .8 + o.p) * 6.6, z: o.up ? o.z + Math.sin(t * o.w * .7 + o.p) * 8 : o.z });

    function move(dt) {
      for (const k of ['safe', 'out']) b[k] -= dt; const steer = b.out > 0 ? 0 : pad.steer, lift = b.out > 0 ? 0 : pad.lift, push = R.push || 3.5;
      if (b.out <= 0) b.v += (R.base + (lift < 0 ? -lift * push : -lift * (R.falls ? R.base : R.night ? push : 0)) - b.v) * Math.min(1, dt * 6); b.duck += ((!R.swim && !R.night && !R.falls && lift > .45 && !b.air ? 1 : 0) - b.duck) * Math.min(1, dt * 16);
      if (R.swim) b.v += (R.base - b.v) * Math.min(1, dt * 3);
      b.vd += (steer * (R.falls ? 4.5 : R.night ? 7.5 : 11) - b.vd) * Math.min(1, dt * 11); b.d = hold(b.d + b.vd * dt, -R.wide, R.wide); if (Math.abs(b.vd) > 1) face = Math.sign(b.vd);
      let nz = Math.max(1, b.z + b.v * dt); for (const c of covers) if (Math.abs(b.d - c.d) < 2.8 && (b.z - c.z) * (nz - c.z) < .5 && Math.abs(nz - c.z) < .7) nz = b.z; b.z = nz;
      if (R.swim) { b.vy += (-lift * 7.5 - b.vy) * Math.min(1, dt * 7); b.y = hold(b.y + b.vy * dt, Y + ground(b.d, b.z) + .3, Y + 7); if (say() < dt * 12) puff({ y: b.y + 1.4, vy: 3, r: .3, life: 1.1, color: hex('#e0f8ff') }); return; }
      const under = ground_(); if (pad.jump > 0 && (!b.air || b.air < .12) && b.out <= 0) { pad.jump = 0; b.vy = 11.4; b.air = .13; M.sound('jump'); }
      if (!b.air) { if (b.y - under > .8) b.air = .001; else b.y = under; }
      if (b.air) { b.air += dt; b.vy -= G * dt; b.y += b.vy * dt; if (b.y <= under && b.vy < 0) { b.y = under; b.air = 0; b.squash = .3; b.vy = 0; M.sound('clunk'); for (let i = 0; i < 5; i++) puff({ vx: (say() - .5) * 6, r: .6 }); } }
      if (b.y < Y - 9) { hits++; b.y = Y + 4; b.d = 0; b.z = Math.max(3, b.z - 8); b.vy = 0; b.air = .2; b.v = 0; b.safe = 1.5; pop('Fell', '#ff8078'); M.sound('bad'); }
    }
    // Each kind of thing: moves it, draws it, and hits you if you're in the way.
    const DO = {
      fence(o) { if (!o.hit && Math.abs(b.z - o.z) < .55 && Math.abs(b.d - o.d) < 2.1 && b.y - Y < .85) hurt(o); world.add(model.fence, place(o.d, Y, o.z, 0, o.hit ? Math.min(1.5, o.hit * 6) : 0)); },
      bar(o) { if (!o.hit && Math.abs(b.z - o.z) < .55 && Math.abs(b.d - o.d) < 2.2 && b.y - Y + tall() > 1.35 && b.y - Y < 1.8) hurt(o); world.add(model.bar, place(o.d, Y, o.z, 0, o.hit ? Math.min(.5, o.hit * 3) : 0)); },
      roll(o, t, dt) { if (o.z - b.z < 62 && clock > 0) { o.go = (o.go || 0) + dt; o.z -= 6.5 * dt; } world.add(model.roll, place(o.d, Y, o.z, 0, -(o.go || 0) * 9)); world.shadow(o.d, Y, o.z, 2.2, .7); if (Math.abs(b.z - o.z) < .8 && Math.abs(b.d - o.d) < 2.9 && b.y - Y < 1.05) hurt(); },
      jet(o, t) { const q = (t * .9 + o.p) % 3.14, on = q < 1.35, soon = q > 2.6; if (on) for (let i = 0; i < 7; i++) world.dot(o.d + Math.sin(t * 19 + i * 2) * .35, Y + .3 + i * .62, o.z, 2.7 - i * .26, i < 3 ? hex('#fff0a0') : i < 5 ? hex('#ffb040') : hex('#ff6830'), .9); else for (let i = 0; i < (soon ? 5 : 2); i++) world.dot(o.d + Math.sin(t * 23 + i * 3) * .5, Y + .25 + i * .15, o.z, soon ? .9 : .5, hex('#ff8038'), .9); world.shadow(o.d, Y, o.z, 1.5, 1); if (on && Math.hypot(b.d - o.d, b.z - o.z) < o.r && b.y - Y < 4) hurt(); },
      spin(o, t) { world.add(model.post, place(o.d, Y, o.z)); const a = t * o.w, L = 6; for (const s of [1, -1]) for (let i = 1; i < 11; i++) { const r = i * L / 10 * s, x = o.d + Math.cos(a) * r, z = o.z + Math.sin(a) * r; world.dot(x, Y + .75, z, 1.5, i % 2 ? hex('#ffd860') : hex('#ff7a30'), .95); if (Math.hypot(b.d - x, b.z - z) < .75 && b.y - Y < 1.15) hurt(); } },
      breath(o, t) { const q = (t + o.z) % 3.2, on = q < 1.5, x = o.side * 9.6, n = o.big ? 4.2 : 2.6, look = g.ready({ id: o.id }); world.mon(look, x, Y - (o.big ? 1 : .4), o.z, n, { flip: o.side < 0, lean: on ? o.side * .1 : 0, squash: 1 + (q > 2.5 ? Math.sin(t * 30) * .05 : 0) }); const far = on ? Math.min(1, q * 2.6) * 17 : 0; if (q > 2.5) world.dot(x - o.side * 1.4, Y + n * .6, o.z, 1.4, hex('#ffe070'), .9); for (let i = 0; i < far * 1.3; i++) { const X = x - o.side * (1.4 + i / 1.3); world.dot(X, Y + .8 + Math.sin(t * 20 + i) * .22, o.z + Math.sin(i * 1.7 + t * 16) * .3, 1.9 + i * .03, i % 3 ? hex('#ff8a30') : hex('#ffe480'), .85); } if (on && Math.abs(b.z - o.z) < 1 && Math.abs(b.d - x) < far && b.y - Y < 1.6) hurt(); },
      swing(o, t) { const a = Math.sin(t * o.w + o.p) * .95, x = Math.sin(a) * 8.2, y = Y + 9.6 - Math.cos(a) * 8.2; world.add(model.swing, place(x, y, o.z, 0, 0, a)); if (Math.abs(b.d - x) < 1.25 && Math.abs(b.z - o.z) < 1.1 && b.y < y + .8 && b.safe <= 0) { hurt(); b.vd = -Math.sign(b.d - x || 1) * -9; } },
      fish(o, t) { const q = t * o.w + o.p, d = o.up ? Math.sin(o.p) * 5 : Math.sin(q) * 7, y = Y + (o.up ? 1.5 + Math.sin(q) * 3.4 : 1.4 + Math.sin(o.p * 3) * 2.6); world.mon(g.ready({ id: o.id }), d, y - .9, o.z, o.r * 1.9, { flip: Math.cos(q) > 0, lean: Math.sin(t * 5 + o.p) * .1 }); if (Math.hypot(b.d - d, b.z - o.z, b.y + .8 - y) < o.r) hurt(); },
      dash(o, t, dt) { if (o.z - b.z < 34 && clock > 0) o.go = (o.go || 0) + dt; if (!o.go) return; const d = o.side * (20 - o.go * 15), y = Y + 2.4; world.mon(g.ready({ id: o.id }), d, y - 3, o.z, 8, { flip: o.side < 0, lean: Math.sin(t * 4) * .08 }); for (let i = 0; i < 2; i++) puff({ x: d + (say() - .5) * 5, y: y + (say() - .5) * 5, z: o.z, vy: 3, r: .5, life: 1, color: hex('#e0f8ff') }); if (Math.hypot((b.d - d) * .7, b.z - o.z, (b.y - y) * .9) < 2.5) hurt(); },
      guard(o, t, dt) {
        const p = guardAt(o, t), lit = Math.hypot(b.d - p.d, b.z - p.z) < o.r && !covers.some(c => Math.abs(b.d - c.d) < 2.7 && (b.z - c.z) * (p.z - c.z) < 0 && Math.abs(b.z - c.z) < 3.4); o.lit = (o.lit || 0) + ((lit ? 1 : 0) - (o.lit || 0)) * Math.min(1, dt * 9);
        for (let i = 0; i < 3; i++) world.dot(p.d, Y + .12, p.z, o.r * (2.1 - i * .55), hex(lit ? '#ff9a70' : '#ffd880'), .17); for (let i = 0; i < 22; i++) { const a = i / 22 * 6.283; world.dot(p.d + Math.cos(a) * o.r, Y + .15, p.z + Math.sin(a) * o.r, .4, hex(lit ? '#ff7a58' : '#ffe6a0'), .8); }
        world.mon(g.ready({ id: o.id }), p.d, Y + Math.abs(Math.sin(t * 4 + o.p)) * .15, p.z, 2.5, { flip: o.up ? false : Math.cos(t * o.w * .8 + o.p) > 0 }); world.dot(p.d + .9, Y + 1.6, p.z - .1, 1.1, hex('#ffe8a0'), 1); world.shadow(p.d, Y, p.z, 1.3); if (lit && clock > 0 && !over) spotted = true;
      }
    };
    function show(k, t, dt) {
      spotted = false; for (const o of list) { if (o.hit) o.hit += dt; if (o.z > b.z - 14 && o.z < b.z + 95) DO[o.what](o, t, dt); }
      if (R.night && clock > 0 && !over) { if (spotted) { seen += dt; caught += dt; if (Math.floor(seen * 4) !== Math.floor((seen - dt) * 4)) M.sound('tick'); if (caught > 1.1) { caught = 0; hits++; pop('They saw you', '#ff8078'); M.sound('bad'); b.z = Math.max(2, b.z - 14); b.safe = 1; shake = .7; } } else caught = Math.max(0, caught - dt * 1.4); }
      for (const c of covers) if (c.z > b.z - 10 && c.z < b.z + 90) { world.add(model.screen, place(c.d, Y, c.z)); world.shadow(c.d, Y, c.z, 2.6, .7); }
      for (const q of coins) { if (q.got || q.z < b.z - 6 || q.z > b.z + 90) continue; const y = Y + q.y; world.add(model.coin, place(q.d, y + Math.sin(t * 3 + q.z) * .1, q.z, t * 3 + q.z)); if (Math.hypot(b.d - q.d, b.z - q.z) < 1.5 && Math.abs(b.y + .8 - y) < 1.7) { q.got = true; got++; M.sound('coin'); burst(3, C.gold); } }
      for (const q of rings) { if (q.z < b.z - 2.5 || q.z > b.z + 90) continue; const now = Y + q.y; if (!q.done && b.z > q.z) { q.done = true; if (Math.hypot(b.d - q.d, b.y + .8 - now) < 2.3) { q.got = true; got++; M.sound('coin'); burst(10, hex('#ffe890')); } } world.add(model.ring, place(q.d, now, q.z, 0, 0, t * .6, q.got ? 1 + Math.min(.6, (b.z - q.z) * .1) : 1), q.got ? [1.4, 1.4, 1] : null); }
      const hero = g.ready({ id: g.hero, ...wear(g) }), go = Math.min(1, (Math.abs(b.v) + Math.abs(b.vd)) / 8), step = b.air || R.swim ? 0 : Math.abs(Math.sin(t * (R.night ? 9 : 15))) * .2 * go; b.squash = Math.max(0, b.squash - dt * 1.8);
      if (!(b.safe > 0 && Math.sin(t * 36) > .3)) if (!S.still) world.mon(hero, b.d, b.y + step + (R.swim ? Math.sin(t * 4) * .08 : 0), b.z, 1.95, { flip: face > 0, lean: R.swim ? b.vd * .05 + Math.sin(t * 8) * .08 : b.out > 0 ? b.out * 12 : b.vd * .02 + Math.sin(t * 15) * .06 * go, squash: (1 - b.squash) * (1 - b.duck * .46), wide: 1 + b.duck * .25 + b.squash * .5, front: .3 });
      if (!R.swim) { const low = ground_(); world.shadow(b.d, low, b.z, 1.3 - Math.min(.6, (b.y - low) * .08)); }
      if (kind === 'fire') for (let i = 0; i < 22; i++) world.dot(b.d + Math.sin(i * 77) * 13, Y + (t * 2 + i * 1.7) % 9, b.z + (i * 5.3) % 34, .28, hex(i % 2 ? '#ffb040' : '#ff7030'), .8); if (R.swim) for (let i = 0; i < 26; i++) world.dot(b.d + Math.sin(i * 77) * 12, Y - 4 + (t * 1.4 + i * 1.7) % 13, b.z + ((i * 5.3 - b.z) % 36 + 36) % 36, .22, hex('#e8fcff'), .6); if (R.night) for (let i = 0; i < 12; i++) world.dot(b.d + Math.sin(i * 77 + t * .5) * 9, Y + 1.4 + Math.sin(t + i) * .9, b.z + 4 + i * 2.6, .3, hex('#d8ff90'), .4 + Math.sin(t * 3 + i * 2) * .4);
      for (const p of [...bits]) { p.t += dt; if (p.t > p.life) { bits.splice(bits.indexOf(p), 1); continue; } p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; world.dot(p.x, p.y, p.z, p.r * (1 - p.t / p.life * .6) * 1.6, p.color, (1 - p.t / p.life) * .9); }
      shake = Math.max(0, shake - dt * 2.6); const slim = g.W / 600 < 1, h = R.swim ? b.y : Math.max(Y, b.y * .4 + Y * .6); cam += (h + (R.night ? 6.4 : R.swim ? 1.8 : 3.5) - cam) * Math.min(1, dt * 6); const j = () => (say() - .5) * shake * .6, far = R.night ? 10 : 8.2;
      world.draw(dt, [b.d * .8 + j(), cam + j(), b.z - far - end], [b.d * .72, h + (R.night ? .2 : 1), b.z + (R.night ? 6 : 9)], { wide: slim ? 1.28 : 1.02, roll: b.vd * .003, z: b.z });
      const v = g.W, m = v / 2, w = Math.min(v - 40, 380), x0 = m - w / 2; k.round('rgba(20,24,44,.55)', x0 - 4, 66, w + 8, 10, 5); k.round('#f8d038', x0, 68, hold(b.z / R.long, 0, 1) * w + 6, 6, 3); k.oval('#fff', x0 + hold(b.z / R.long, 0, 1) * w, 71, 7, 7);
      const all = coins.length + rings.length; k.text(`${got} of ${all}`, m, 100, 28, '#f8d038'); pops.forEach((p, i) => { p.t += dt; if (p.t < 1.3) k.text(p.text, m, 140 + i * 32, 26, p.color); });
      if (R.night && caught > .02) { k.round('rgba(20,24,44,.7)', m - 74, 170, 148, 20, 10); k.round('#ff7a58', m - 70, 174, Math.max(8, 140 * hold(caught / 1.1, 0, 1)), 12, 6); }
      if (over) return; pad.draw(k); if (clock < 2.6) R.hints.forEach((s, i) => k.text(s, m, 238 + i * 31, 23)); if (clock < 0) k.text(String(Math.ceil(-clock)), m, 330, 76);
    }
    clock = -START; g.tools = [];
    g.stage((k, t, dt) => { clock += dt; if (clock > 0 && !over) { pad.tick(dt); move(dt); } if (over) { end += dt * 3; b.z += 5 * dt; if (!R.swim) b.y += (ground_() - b.y) * Math.min(1, dt * 9); } show(k, t, dt); if (b.z > R.long && !over) finish(); }, pad.hands);
    S.course.now = { b, pad, list, coins, rings, covers, guardAt, world, get hits() { return hits; }, get t() { return world.time; }, get got() { return got; } };
    async function finish() { over = true; pad.el.remove(); M.sound('win'); const all = coins.length + rings.length, score = Math.round(hold(100 - hits * (R.night ? 14 : R.cost) - (1 - got / all) * R.coins - (R.night ? Math.max(0, clock - 42) : 0), 0, 100)); await g.wait(1300); world.close(); g.see = false; g.leave = leave; done(score); }
  });
})();
