/* Story: down Mount Fuji on skis, and out to sea in a boat. Both are rides like the motorcycle's in pokemon-story-ride.js, which has
   the engine (S.race). Here is the land, the weather and who lives there. */
(() => {
  const S = PokemonStory, W3 = PokemonWorld, { hex, mix, hold, smooth, noise, hash, place } = W3;
  const { C, wheel, coneOf, barrelOf, crateOf } = S.kit, say = Math.random;
  const between = (a, b, z, s = 7) => smooth(a - s, a, z) * (1 - smooth(b, b + s, z));
  // How much of each part there is at z.
  const partsOf = (EDGE, wide = 35) => z => { const s = EDGE.map(e => smooth(e - wide, e + wide, z)); return [1 - s[0], s[0] * (1 - s[1]), s[1] * (1 - s[2]), s[2] * (1 - s[3]), s[3]]; };
  const skies = list => list.map(s => [hex(s[0]), hex(s[1]), hex(s[2]), s[3], s[4], hex(s[5])]);
  const skyOf = (SKY, parts, lo, more) => z => { const p = parts(z), of = i => [0, 1, 2].map(j => p.reduce((n, w, k) => n + w * SKY[k][i][j], 0)), o = { s0: of(0), s1: of(1), s2: of(2), star: p.reduce((n, w, k) => n + w * SKY[k][3], 0), tint: of(4), sun: of(5), lo: hex(lo) }; more?.(o, p); return o; };
  const maker = ({ line, high, ground, EDGE, LONG }) => {
    const solids = [], bumps = [], coins = [], gates = [], kit = S.kit.builder({ line, high, ground }), arrows = { color: C.wood, side: C.wood2, build: kit.chevrons };
    const add = (d, w, z0, z1, y0, y1, o = {}) => { const s = { d, w, z0, z1, y0, y1, ...o }; solids.push(s); return s; };
    const row = (d, z0, z1, h = 1.2, step = 7) => { for (let z = z0; z <= z1; z += step) coins.push({ d, z, h }); };
    // Coins along the arc of a jump.
    const arc = (d, z, y, slope, v = 40, n = 8, down = 0) => { for (let i = 1; i <= n; i++) { const s = i * 6.2, h = y + 1.2 + slope * s + down * s - 7.75 * (s / v) ** 2; if (h > .8) coins.push({ d, z: z + s, h, rel: true }); } };
    const ramp = (d, w, z0, z1, y, o = arrows, down = 0) => { add(d, w, z0, z1, 0, y, o); arc(d, z1, y, y / (z1 - z0), 40, 8, down); };
    return { solids, bumps, coins, gates, add, row, ramp, arrows, kit };
  };

  /* ---------- the mountain ---------- */
  const ski = (() => {
    const LONG = 2140, EDGE = [430, 860, 1300, 1740], parts = partsOf(EDGE);
    const line = z => (Math.sin(z * .0061) * 44 + Math.sin(z * .0143 + 2) * 13) * smooth(40, 300, z);
    const high = z => 468 - .2 * z + 2.6 * Math.sin(z * .021) * smooth(80, 200, z) - 11 * smooth(395, 440, z) - 12 * smooth(1690, 1735, z);
    const GAPS = [[968, 988], [1090, 1112], [1212, 1236]];
    function ground(d, z) {
      const a = Math.abs(d), p = parts(z); let y = (noise(d / 7, z / 9) - .4) * .9 * smooth(3, 12, a);
      y += p[0] * (12 * smooth(16, 60, a) * (.3 + noise(d / 30, z / 40)) + 34 * smooth(80, 200, a));
      y += p[1] * (smooth(10, 50, a) * noise(d / 24, z / 28) * 9 + 60 * smooth(75, 220, a));
      // Between walls of ice: the sides curve up, and can be ridden.
      y += p[2] * (Math.min(34, (Math.max(0, a - 7) / 7.5) ** 2 * 2) + 60 * smooth(40, 130, a));
      y += p[3] * (6 * smooth(14, 50, a) * noise(d / 20, z / 30) + 70 * smooth(80, 230, a));
      y += p[4] * (4 * smooth(16, 60, a) * noise(d / 26, z / 30) + 46 * smooth(90, 230, a));
      for (const [i, j] of GAPS) { const g = between(i, j, z, 3); if (g) y += (-46 - y) * g; }
      return y;
    }
    function paint(d, z, y, steep) {
      const p = parts(z), n = noise(d / 8, z / 10), a = Math.abs(d); if (GAPS.some(([i, j]) => between(i, j, z, 2) > .4)) return hex('#7fb2e4');
      const snow = mix(C.snow, C.ice, n * .45), wall = mix(hex('#a9d2f4'), hex('#d9eefc'), n); if (steep > 1.15 && p[2] < .5) return C.rock;
      // Tracks others left, and the packed snow in the middle.
      const base = p[2] > .5 && a > 9 ? wall : snow; return a < 6.5 && Math.floor((d + 20 + Math.sin(z * .05) * 2) / 1.6) % 2 ? base.map(v => v * .965) : base;
    }
    const SKY = skies([['#ffd8b0', '#f0a0b8', '#4a58b8', .35, [1.08, .98, 1], '#fff0c0'], ['#dcecfc', '#8cc0f0', '#3a78d0', 0, [1, 1.02, 1.08], '#fff6d8'], ['#c8e8fc', '#7cb8ec', '#2c60b8', 0, [.9, 1, 1.16], '#e8f8ff'], ['#e0e4f0', '#a4b0cc', '#5c6c98', 0, [.96, .98, 1.06], '#f4f0e8'], ['#ffc898', '#d8809c', '#3c3c88', .6, [1.1, .94, .96], '#ffb880']]);
    const sky = skyOf(SKY, parts, '#5a88b0');
    function layout() {
      const m = maker({ line, high, ground }), { add, row, ramp, arrows, gates, bumps, solids, coins } = m, ice = { ...arrows, color: C.ice, side: hex('#8fb4dc') }, deck = { under: .5, color: C.wood, side: C.wood2 }, roof = { color: hex('#a04838'), side: hex('#e8dcc8'), build: m.kit.windows };
      // The top: wide open, with kickers and the first gates.
      ramp(0, 9, 92, 112, 4.4, ice, -.2); row(-12, 130, 180); row(12, 180, 230); [150, 176, 202, 228, 254, 280].forEach((z, i) => gates.push({ d: i % 2 ? 6 : -6, z, quiet: i % 3 > 0 }));
      ramp(-14, 8, 262, 284, 6, ice, -.2); ramp(12, 8, 312, 334, 5.4, ice, -.2); row(0, 300, 380); ramp(0, 16, 384, 402, 3.6, ice, -.2);
      // The forest: logs to slide along, a bridge in the trees.
      add(8, 1.8, 500, 540, 1, 2.2, deck); row(8, 504, 538); add(-7, 1.8, 566, 612, 1, 1.6, deck); row(-7, 570, 610); ramp(3, 6, 632, 652, 5, arrows, -.2); add(3, 6, 676, 736, 9, 3, deck); row(3, 682, 730); [752, 768, 784, 800].forEach((z, i) => gates.push({ d: i % 2 ? -5 : 5, z, quiet: i > 0 })); ramp(-4, 7, 822, 842, 4.6, arrows, -.2);
      // The ice: three gaps, and coins up on the walls.
      GAPS.forEach(([a], i) => ramp([0, -2, 2][i], 12, a - 24, a, 4.6 + i * .8, ice, -.2)); row(20, 890, 940); row(-20, 1010, 1066); row(20, 1130, 1186); row(-18, 1250, 1290); gates.push({ d: 0, z: 924 }, { d: 0, z: 1044 }, { d: 0, z: 1164 });
      // In front of the avalanche.
      [1340, 1366, 1392, 1418].forEach((z, i) => gates.push({ d: i % 2 ? 5 : -5, z, quiet: i > 0 })); ramp(0, 10, 1452, 1472, 5, ice, -.2); row(-8, 1500, 1540); row(8, 1548, 1590); ramp(6, 8, 1604, 1626, 6, ice, -.2); gates.push({ d: 0, z: 1662 }); ramp(0, 18, 1680, 1696, 3.4, ice, -.2);
      // The village at the foot: roofs one after another.
      ramp(-13, 8, 1764, 1790, 5.6, arrows, -.2); [[1790, 1822, 5.6], [1840, 1872, 6.4], [1890, 1926, 6]].forEach(([a, b, y], i) => { add(-13, 13, a, b, y, y, { ...roof, color: [C.snow, hex('#e6eefa'), C.snow][i] }); add(-13, 13, b - 8, b, y, y + 1.6, ice); row(-13, a + 6, b - 10); }); ramp(9, 7, 1850, 1870, 4.4, ice, -.2); add(12, 1.8, 1920, 1966, 1, 1.4, deck); row(12, 1924, 1964); gates.push({ d: 0, z: 1996 }, { d: 0, z: 2012 }); ramp(0, 10, 2030, 2050, 5, ice, -.2); row(0, 2084, 2130);
      for (let i = 0; i < 560; i++) { const z = 60 + hash(i, 31) * (LONG + 60), p = parts(z), q = hash(i, 32) < .5 ? -1 : 1, d = q * ((p[1] > .5 ? 8 : 15) + hash(i, 33) ** 1.5 * 90), keep = p[1] > .5 ? 1 : p[0] > .5 ? .16 : p[2] > .5 ? 0 : p[3] > .5 ? .35 : .4; if (hash(i, 34) > keep || solids.some(o => z > o.z0 - 6 && z < o.z1 + 30 && Math.abs(d - o.d) < o.w / 2 + 3) || gates.some(o => Math.abs(o.z - z) < 6 && Math.abs(o.d - d) < 6)) continue; bumps.push({ d, z, r: .7, h: 6, kind: p[0] > .5 ? 'rock' : 'pine', s: .85 + hash(i, 35) * .8, snow: true }); }
      return { solids, bumps, coins, gates, kit: m.kit };
    }
    const flagGate = (s, x, y, z, i) => { const c = i % 2 ? hex('#e8402f') : hex('#3070e0'); [-4.4, 4.4].forEach(q => { s.cone(x + q, y - .4, z, .1, 4.4, c, { sides: 5, top: .1 }); }); s.quad([x - 4.4, y + 2.6, z], [x - 4.4, y + 3.9, z], [x + 4.4, y + 3.9, z], [x + 4.4, y + 2.6, z], c, .6); for (let j = 0; j < 5; j++) s.box(x - 3.2 + j * 1.6, y + 2.95, z - .1, .6, .6, .06, C.white, { glow: .6 }); };
    const house = (s, x, y, z, k, i) => { s.box(x, y - 2, z, 9 * k, 5.6 * k, 8 * k, hex(['#8a5c40', '#a07050', '#6e4a38'][i % 3])); s.box(x, y + 1 * k, z - 4.05 * k, 2, 1.6, .1, hex('#ffd890'), { glow: 1 }); s.box(x + 3 * k, y + 1 * k, z - 4.05 * k, 1.4, 1.4, .1, hex('#ffd890'), { glow: 1 }); s.roof(x, y + 3.6 * k, z, 12 * k, 5 * k, 10 * k, C.snow); };
    const scenery = map => (z0, z1, s) => {
      map.bumps.filter(b => b.z >= z0 && b.z < z1).forEach(b => map.kit.tree(s, b));
      map.gates.forEach((g, i) => { if (g.z >= z0 && g.z < z1) flagGate(s, line(g.z) + g.d, high(g.z) + Math.max(0, ground(g.d, g.z)), g.z, i); });
      const p = parts((z0 + z1) / 2);
      // The ski lift, all the way down one side.
      for (let z = Math.ceil(z0 / 44) * 44; z < z1; z += 44) if (z > 40 && z < 1720 && p[2] < .5) { const d = 30, x = line(z) + d, y = high(z) + ground(d, z), x2 = line(z + 44) + d, y2 = high(z + 44) + ground(d, z + 44); s.cone(x, y - 2, z, .3, 13, hex('#5a6480'), { sides: 6, top: .22 }); s.box(x, y + 10.6, z, 4, .3, .4, hex('#5a6480')); if (z + 44 < 1720 && parts(z + 44)[2] < .5) for (const q of [-1.8, 1.8]) { s.quad([x + q, y + 10.5, z], [x2 + q, y2 + 10.5, z + 44], [x2 + q, y2 + 10.62, z + 44], [x + q, y + 10.62, z], C.dark, .3); const X = (x + x2) / 2 + q, Y = (y + y2) / 2 + 10.5; s.box(X, Y - 2.4, z + 22, .08, 2.4, .08, C.dark); s.box(X, Y - 3, z + 22, 1.7, .16, .8, hex('#e8a020')); s.box(X, Y - 3, z + 22.4, 1.7, 1, .12, hex('#e8a020')); } }
      if (p[2] > .5) for (let i = 0; i < 9; i++) { const z = z0 + hash(i, z0) * (z1 - z0), q = i % 2 ? -1 : 1, d = q * (27 + hash(i, z0 + 1) * 14); if (GAPS.some(([a, b]) => between(a, b, z, 8))) continue; s.cone(line(z) + d, high(z) + ground(d, z) - 2, z, 2 + hash(i, z0 + 2) * 2.4, 9 + hash(i, z0 + 3) * 13, hash(i, 5) < .5 ? hex('#9fd4f8') : hex('#c8ecff'), { sides: 5, a: i, glow: .25 }); }
      if (p[4] > .5) { for (let i = 0; i < 6; i++) { const z = z0 + hash(i, z0 + 9) * (z1 - z0), q = i % 2 ? -1 : 1, d = q * (32 + hash(i, z0 + 8) * 46); house(s, line(z) + d, high(z) + ground(d, z), z, .8 + hash(i, 3) * .5, i); } for (let z = Math.ceil(z0 / 24) * 24; z < z1; z += 24) for (const q of [-7.6, 7.6]) { const x = line(z) + q, y = high(z) + ground(q, z); s.box(x, y - .3, z, .8, 1.4, .8, hex('#9a94a4')); s.box(x, y + 1.1, z, .6, .6, .6, hex('#ffe08a'), { glow: 1 }); s.roof(x, y + 1.7, z, 1.3, .6, 1.3, C.snow); } }
      if (z0 <= LONG && z1 > LONG) map.kit.torii(s, line(LONG), high(LONG), LONG, 1.7);
    };
    const skiOf = color => s => { for (const q of [-.42, .42]) { s.box(q, .02, 0, .3, .1, 2.9, color); s.quad([q - .15, .1, 1.45], [q - .12, .5, 1.95], [q + .12, .5, 1.95], [q + .15, .1, 1.45], color); s.box(q, .12, -.1, .3, .16, .6, C.dark); } for (const q of [-1, 1]) { s.cone(q, .1, -.5, .05, 1.7, hex('#c8d0dc'), { sides: 4, top: .05 }); s.box(q, .24, -.5, .34, .05, .34, C.dark); } };
    // What the police come down on: a snowmobile, and a bigger one with a roof.
    const sledOf = s => { for (const q of [-.5, .5]) { s.box(q, .04, .8, .24, .1, 1.5, hex('#3a4460')); s.box(q, .1, .8, .1, .5, .1, C.dark); } s.box(0, .1, -.6, .7, .5, 1.6, C.dark); s.box(0, .5, .1, .8, .4, 2, C.white, { taper: .8 }); s.box(0, .52, .5, .86, .16, 1.2, hex('#2c4a86')); s.box(0, .9, .7, 1.1, .08, .08, C.dark); s.box(0, .75, 1.12, .4, .2, .06, hex('#fff4c0'), { glow: 1 }); };
    const catOf = s => { for (const q of [-1.1, 1.1]) { s.box(q, .1, 0, .7, .9, 4.4, C.dark); for (let z = -2; z < 2; z += .7) s.box(q, 1, z, .74, .08, .2, hex('#6a7288')); } s.box(0, .7, 0, 1.7, .7, 4.2, C.white); s.box(0, 1.4, .3, 1.7, .8, 2, hex('#7cb4dc'), { taper: .85, top: C.white }); s.box(-.4, 2.2, .3, .6, .2, .4, hex('#ff4038'), { glow: 1 }); s.box(.4, 2.2, .3, .6, .2, .4, hex('#4080ff'), { glow: 1 }); s.box(0, .3, 2.6, 3, 1, .2, hex('#2c4a86')); };
    // The avalanche starts at the top of the steep part and follows until the village.
    let slide = null, told = false;
    return {
      LONG, EDGE, SKY, line, high, ground, paint, sky, layout: () => { slide = null; told = false; return layout(); }, scenery, old: S.scenes.ski, flag: 'byski', say: 'ski.start', open: true, slick: 6.5, top: 45, steep: true, seat: .22, quiet: true, noFuji: true, dust: [1, 1, 1], heli: 520, racer: skiOf, world: { waves: .2 },
      models: made => ({ me: made(skiOf(hex('#e0402f'))), cop: made(sledOf), car: made(catOf) }),
      events: [{ what: 'flock', id: 16, z: 128, n: 7 }, { what: 'boulder', id: 76, z: 330, side: 1 }, { what: 'boulder', id: 75, z: 372, side: -1 }, { what: 'herd', id: 86, z: 470, n: 7 }, { what: 'asleep', id: 143, z: 716, d: -9 }, { what: 'flock', id: 163, z: 760, n: 8 }, { what: 'glide', id: 144, z: 1000 }, { what: 'boulder', id: 124, z: 1150, side: 1 }, { what: 'herd', id: 87, z: 1560, n: 5 }, { what: 'herd', id: 58, z: 1960, n: 5 }],
      boxes: [76, 214, 356, 476, 614, 744, 880, 1016, 1140, 1262, 1350, 1484, 1640, 1756, 1884, 1980, 2066], far: [[130, -14], [300, -14], [344, 12], [520, 8], [700, 3], [920, 20], [1040, -20], [1160, 20], [1800, -13], [1856, -13], [1906, -13]],
      stuff: (z, i) => parts(z)[4] > .5 ? ['barrel', 'crate'][i % 2] : 'crate', icy: () => true,
      sink: (b, under) => b.y < high(b.z) - 13 && GAPS.some(([i, j]) => between(i, j, b.z, 4) > .3), hints: () => ['Slide anywhere to steer', 'Up to go faster', 'Down to brake'],
      each({ b, dt, crash, pop, out, playing }) {
        if (!slide && b.z > EDGE[2] - 10 && b.z < EDGE[3] - 120) { slide = { z: b.z - 62, t: 0 }; PokemonMinis.sound('grr'); }
        if (!slide || !playing) return;
        slide.t += dt; if (b.z > EDGE[3] + 6) { if (!told) { told = true; pop('Avalanche', 400, '#8cdcff'); PokemonMinis.sound('win'); } slide.z += dt * Math.max(0, 26 - slide.t); slide.end = (slide.end || 0) + dt; return; }
        slide.z = Math.max(slide.z + 38 * dt, b.z - 66); out.shake = Math.max(out.shake, hold(.34 - (b.z - slide.z) * .008, 0, .3)); if (Math.floor(slide.t * .8) !== Math.floor((slide.t - dt) * .8)) PokemonMinis.sound('grr');
        if (slide.z > b.z - 3) { crash(0, true); slide.z = b.z - 34; b.v = Math.max(b.v, 26); }
      },
      draw({ world, t, b, puff }) {
        if (!slide || slide.end > 2.4) return; const fade = slide.end ? 1 - slide.end / 2.4 : 1;
        for (let i = 0; i < 72; i++) { const d = (i % 24 - 11.5) * 5.6 + Math.sin(t * 3 + i) * 2, a = Math.abs(d), ahead = smooth(13, 32, a) * 128 * hold(slide.t / 3, 0, 1), up = Math.abs(Math.sin(t * (2 + i % 5 * .4) + i * 1.7)) * (4 + i % 4 * 2.2), z = slide.z + ahead - Math.floor(i / 24) * 5 + Math.sin(i * 7 + t * 2) * 3, x = line(z) + d; world.dot(x, high(z) + ground(d, z) + up * .8 + 1, z, 7 + i % 3 * 2, i % 4 ? [1, 1, 1] : hex('#c8dcf4'), .9 * fade); }
        if (fade === 1) for (let i = 0; i < 2; i++) puff({ x: line(slide.z) + (say() - .5) * 50, y: high(slide.z) + 3 + say() * 6, z: slide.z + 3, vx: (say() - .5) * 6, vy: 5, vz: 40, r: 1.4, life: .7, color: [1, 1, 1] });
      }
    };
  })();
  S.scene('ski', { chapter: 2, step: 28, name: 'Skiing down', skip: g => g.go('away'), run: g => S.race(g, ski) });

  /* ---------- the sea ---------- */
  const boat = (() => {
    const LONG = 2200, EDGE = [420, 880, 1320, 1800], parts = partsOf(EDGE, 60);
    const line = z => (Math.sin(z * .0048) * 50 + Math.sin(z * .0121 + 1) * 14) * smooth(60, 320, z), high = () => 0;
    // d, z, how wide, how tall
    const ISLANDS = [[-34, 474, 24, 14], [36, 536, 26, 19], [-22, 610, 15, 7], [40, 650, 20, 12], [-44, 700, 30, 24], [20, 730, 12, 5], [-18, 800, 13, 6], [44, 826, 26, 17], [-60, 1000, 34, 26], [64, 1130, 34, 22], [-30, 1286, 15, 9], [28, 1420, 13, 12], [-26, 1500, 12, 14], [30, 1590, 14, 15], [-34, 1690, 16, 12], [40, 1880, 26, 16], [-44, 1930, 30, 20], [30, 2020, 16, 7], [-30, 2080, 18, 9]];
    function ground(d, z) {
      let y = -8; for (const [a, c, r, h] of ISLANDS) { if (Math.abs(z - c) > r) continue; const q = Math.hypot(d - a, z - c) / r; if (q < 1) y = Math.max(y, -8 + (h + 8) * (1 - q * q) ** 1.2 + (noise(d / 5, z / 5) - .5) * 3 * (1 - q)); }
      // The harbor walls at the start, and the coast at the end.
      y = Math.max(y, -8 + 11 * smooth(26, 30, Math.abs(d)) * (1 - smooth(150, 190, z))); const end = smooth(2140, 2230, z); return Math.max(y, -8 + end * (Math.abs(d) < 12 ? 6 : 6 + 34 * smooth(12, 70, Math.abs(d)) * (.5 + noise(d / 20, z / 20))));
    }
    function paint(d, z, y, steep) { const n = noise(d / 6, z / 6); if (z < 190 && Math.abs(d) > 25) return y > 2 ? mix(C.concrete, C.lot, n * .5) : C.concrete; if (y < 1.6) return C.sand; if (steep > 1.1) return C.cliff; return mix(C.moss, C.grass, n); }
    const SKY = skies([['#ffcc98', '#e88a98', '#4858b0', .2, [1.08, .96, .96], '#ffc080'], ['#d8f0fc', '#8cd0f4', '#3c88d8', 0, [1.04, 1.04, 1], '#fff4d0'], ['#c4ecf8', '#68bcec', '#2468c4', 0, [1, 1.04, 1.06], '#fffbe0'], ['#8a94b0', '#4c5880', '#20284c', 0, [.76, .82, 1], '#c0c8e8'], ['#ffb070', '#e06a80', '#3a3484', .7, [1.14, .92, .9], '#ffa060']]);
    let flash = 0, next = 3;
    const sky = skyOf(SKY, parts, '#1f6fa0', (o, p) => { o.lo = mix(hex('#1f7fb0'), hex('#1c3458'), p[3]); if (flash > 0) { const f = flash * p[3]; ['s0', 's1', 's2'].forEach(k => { o[k] = o[k].map(v => v + f * .55); }); o.tint = o.tint.map(v => v + f * .5); } });
    function layout() {
      const m = maker({ line, high, ground }), { add, row, ramp, arrows, gates, bumps, solids, coins } = m, planks = { under: .8, color: C.wood, side: C.wood2 }, float = { ...arrows, under: undefined }, red = { ...arrows, color: C.red, side: hex('#a02c24') };
      // The harbor: piers, and warehouses behind them.
      for (let i = 0; i < 12; i++) { const q = i % 2 ? 1 : -1, z = 8 + (i >> 1) * 28; add(q * (40 + hash(i, 1) * 5), 15, z, z + 22, 11 + hash(i, 2) * 12, 0, { flat: true, color: hex(['#b05a48', '#5a7a9c', '#8a8a72'][i % 3]), side: hex(['#c47058', '#6c8cb0', '#9c9c84'][i % 3]), build: m.kit.windows }); }
      ramp(-9, 6, 74, 94, 4, float); row(8, 60, 120); ramp(10, 6, 150, 172, 5, float); row(0, 190, 260); gates.push({ d: 0, z: 236 }, { d: 0, z: 262 }); add(-13, 7, 280, 350, 3.4, 3.4, planks); add(-13, 7, 262, 280, 0, 3.4, arrows); row(-13, 286, 340); add(-13, 7, 338, 350, 3.4, 5.6, arrows); ramp(8, 7, 372, 394, 4.4, float);
      // Between the islands.
      gates.push({ d: 0, z: 500 }, { d: 8, z: 580 }, { d: -4, z: 668 }); row(0, 520, 566); ramp(6, 7, 604, 626, 5.4, red); row(8, 690, 716); ramp(-3, 7, 740, 762, 4.8, float); add(18, 6, 770, 850, 4.6, 4.6, planks); ramp(18, 6, 744, 770, 4.6, arrows); row(18, 776, 836); add(18, 6, 838, 850, 4.6, 6.8, arrows); gates.push({ d: 0, z: 858 });
      // The open sea.
      [940, 966, 992].forEach((z, i) => gates.push({ d: i * 7 - 7, z, quiet: i > 0 })); ramp(-8, 8, 1036, 1062, 7, red); row(4, 1080, 1130); ramp(8, 8, 1176, 1198, 5.4, float); gates.push({ d: 0, z: 1240 }); row(-6, 1252, 1300);
      // The storm.
      ramp(0, 9, 1398, 1420, 5, float); gates.push({ d: -2, z: 1470 }, { d: 2, z: 1550 }, { d: 0, z: 1640 }); ramp(-6, 8, 1604, 1628, 6, red); row(0, 1710, 1770);
      // Evening, and land.
      ramp(5, 8, 1846, 1868, 5.4, float); [1950, 1974, 1998, 2022].forEach((z, i) => gates.push({ d: 0, z, quiet: i > 0 })); ramp(0, 11, 2050, 2074, 7, red); row(0, 2110, 2180);
      // Rocks in the water, and trees on the islands.
      for (let i = 0; i < 90; i++) { const z = 210 + hash(i, 41) * 1860, d = (hash(i, 42) < .5 ? -1 : 1) * (9 + hash(i, 43) * 50); if (ground(d, z) > -3 || solids.some(o => z > o.z0 - 10 && z < o.z1 + 34 && Math.abs(d - o.d) < o.w / 2 + 5) || gates.some(o => Math.abs(o.z - z) < 14 && Math.abs(o.d - d) < 10)) continue; bumps.push({ d, z, r: 2.1, h: 11, kind: 'reef', s: 1 + hash(i, 44) * .9 }); }
      for (const [a, c, r, h] of ISLANDS) for (let i = 0; i < r / 2; i++) { const an = hash(i, c) * 6.28, q = Math.sqrt(hash(i, c + 1)) * r * .62, d = a + Math.cos(an) * q, z = c + Math.sin(an) * q; if (ground(d, z) > 1.6) bumps.push({ d, z, r: .7, h: 6, kind: h > 13 && i % 3 ? 'pine' : i % 2 ? 'palm' : 'pink', s: .9 + hash(i, c + 2) * .5 }); }
      return { solids, bumps, coins, gates, kit: m.kit };
    }
    const palm = (s, x, y, z, k) => { s.cone(x, y - .3, z, .3 * k, 5 * k, hex('#a87c50'), { sides: 6, top: .18 * k }); for (let i = 0; i < 7; i++) { const a = i / 7 * 6.283 + x, c = Math.cos(a), n = Math.sin(a), T = y + 4.7 * k; s.quad([x, T, z], [x + c * 1.4 * k - n * .5 * k, T + .6 * k, z + n * 1.4 * k + c * .5 * k], [x + c * 3 * k, T - .7 * k, z + n * 3 * k], [x + c * 1.4 * k + n * .5 * k, T + .4 * k, z + n * 1.4 * k - c * .5 * k], hex(i % 2 ? '#58a850' : '#70c060'), .15); } };
    const buoy = (s, x, z, c) => { s.cone(x, -.8, z, .9, 1.6, c, { sides: 8, top: .7 }); s.cone(x, .8, z, .5, 1.5, C.white, { sides: 8, top: .16 }); s.ball(x, 2.5, z, .28, hex('#fff0a0'), { glow: 1 }); };
    const scenery = map => (z0, z1, s) => {
      map.bumps.filter(b => b.z >= z0 && b.z < z1).forEach(b => { const x = line(b.z) + b.d, y = ground(b.d, b.z); if (b.kind === 'reef') { s.ball(x, -.6, b.z, 2.5 * b.s, hex('#7c7488'), { flat: 1.25, seed: b.d }); s.ball(x + 1.7, -.8, b.z + 1, 1.5 * b.s, hex('#948c9c'), { seed: b.z }); } else if (b.kind === 'palm') palm(s, x, y, b.z, b.s); else map.kit.tree(s, b); });
      map.gates.filter(g => g.z >= z0 && g.z < z1).forEach(g => map.kit.torii(s, line(g.z) + g.d, -1.2, g.z, 1.15));
      for (let z = Math.ceil(z0 / 38) * 38; z < z1; z += 38) if (z > 180 && z < 2130) for (const q of [-23, 23]) if (ground(q, z) < -3) buoy(s, line(z) + q, z, q < 0 ? C.red : hex('#38a868'));
      if (z0 < 160) for (let z = Math.ceil(z0 / 20) * 20; z < Math.min(z1, 160); z += 20) for (const q of [-25, 25]) { const x = line(z) + q; s.cone(x, 0, z, .5, 4, C.wood2, { sides: 6 }); s.box(x, 3.4, z, .5, .5, .5, hex('#ffe08a'), { glow: 1 }); }
      if (z0 <= 826 && z1 > 826) { const x = line(826) + 44, y = 15; for (let i = 0; i < 5; i++) s.cone(x, y + i * 4, 826, 3 - i * .28, 4, i % 2 ? C.red : C.white, { sides: 9, top: 2.72 - i * .28 }); s.cone(x, y + 20, 826, 1.4, 2.4, hex('#fff2b0'), { sides: 8, top: 1.4, glow: 1 }); s.cone(x, y + 22.4, 826, 2, 1.8, C.red, { sides: 8 }); }
      if (z0 <= LONG && z1 > LONG) map.kit.torii(s, line(LONG), -1, LONG, 2);
    };
    const hull = (s, w, l, h, color, trim) => { const f = l * .5; for (const [y0, y1, k, c] of [[-.7, h * .55, .84, trim], [h * .55, h, 1, color]]) { const K = k * w / 2, P = q => [[q * K, y0, -f], [q * K, y0, f * .3], [0, y0, f * (.8 + k * .2)]], Q = q => [[q * w / 2, y1, -f], [q * w / 2, y1, f * .3], [0, y1 + h * .3, f * 1.12]]; for (const q of [-1, 1]) { const a = P(q), b = Q(q); s.quad(a[0], b[0], b[1], a[1], c); s.quad(a[1], b[1], b[2], a[2], c); } s.quad([-K, y0, -f], [K, y0, -f], [w / 2, y1, -f], [-w / 2, y1, -f], c); } s.quad([-w / 2, h * .9, -f], [-w / 2, h * .9, f * .3], [w / 2, h * .9, f * .3], [w / 2, h * .9, -f], C.wood); s.tri([-w / 2, h * .9, f * .3], [0, h, f * 1.08], [w / 2, h * .9, f * .3], C.wood); };
    const boatOf = color => s => { hull(s, 2, 4.4, 1, C.white, color); s.box(0, .9, .9, 1.3, .5, .1, hex('#a4d4f4')); s.box(0, .5, -2.4, .6, 1, .5, C.dark); s.box(0, 1.4, -2.4, .7, .4, .7, color); };
    const jetOf = s => { hull(s, 1.2, 2.8, .7, C.white, hex('#2c4a86')); s.box(0, .7, .4, .5, .6, .5, hex('#2c4a86')); s.box(0, 1.2, .3, 1, .08, .08, C.dark); };
    const patrolOf = s => { hull(s, 2.6, 6, 1.1, C.white, hex('#2c4a86')); s.box(0, 1, .4, 1.7, 1, 1.4, hex('#7cb4dc'), { taper: .86, top: C.white }); s.box(-.4, 2, .4, .6, .2, .4, hex('#ff4038'), { glow: 1 }); s.box(.4, 2, .4, .6, .2, .4, hex('#4080ff'), { glow: 1 }); };
    const fisherOf = color => s => { hull(s, 3, 7.4, 1.4, color, C.white); s.box(0, 1.3, -1.4, 1.9, 1.7, 2, C.white, { top: color }); s.box(0, 1.9, -.36, 1.2, .7, .1, hex('#ffe9a8'), { glow: 1 }); s.cone(0, 1.3, 1, .1, 4.6, C.wood2, { sides: 5, top: .07 }); for (let i = 0; i < 4; i++) s.ball(0, 5.4 - i * .8, .6 - i * .5, .22, hex('#ffe08a'), { glow: 1 }); };
    // A barge with its ramp down at the back, the same shape as the truck on the road.
    const bargeOf = s => { const w = 1.65; s.box(0, -.9, 8.6, 4.2, 1.9, 14, hex('#8a4a3c')); s.box(0, .9, 8.6, 4.3, .2, 14.1, C.white); s.quad([-w, -.3, 0], [-w, 2.4, 5], [w, 2.4, 5], [w, -.3, 0], C.wood); for (let i = 0; i < 3; i++) { const z = .8 + i * 1.4, y = z * .5; s.quad([-1, y, z], [0, y + .36, z + .7], [0, y + .66, z + 1.3], [-1, y + .32, z + .6], C.gold, .8); s.quad([0, y + .36, z + .7], [1, y, z], [1, y + .32, z + .6], [0, y + .66, z + 1.3], C.gold, .8); } s.box(0, 1, 8.5, 3.3, 1.4, 7, C.wood); s.quad([-w, 2.42, 12], [-w, 3.8, 15], [w, 3.8, 15], [w, 2.42, 12], C.red); s.box(0, 1, 13.6, 3.2, 1.4, 2.6, C.red); };
    return {
      LONG, EDGE, SKY, line, high, ground, paint, sky, layout: () => { flash = 0; next = 3; return layout(); }, scenery, old: S.scenes.boat, flag: 'byboat', say: 'boat.start', open: true, sea: true, slick: 3.6, top: 45, seat: .85, cab: 1.1, dust: hex('#e4f4ff'), heli: 460, racer: boatOf, world: { waves: .7 },
      models: made => ({ me: made(boatOf(hex('#e0402f'))), cop: made(jetOf), car: made(patrolOf), truck: made(bargeOf), traffic: ['#e8e8ee', '#3f7ac8', '#e0b030', '#4fa870', '#b05a90'].map(c => made(fisherOf(hex(c)))) }),
      movers: [{ d: -4, z: 330, v: 19 }, { d: 5, z: 900, v: 20 }, { d: -4, z: 1330, v: 20 }, { d: 4, z: 1790, v: 20 }],
      events: [{ what: 'flock', id: 16, z: 130, n: 9 }, { what: 'flock', id: 129, z: 456, n: 8 }, { what: 'asleep', id: 131, z: 566, d: 14 }, { what: 'leap', id: 119, z: 700 }, { what: 'leap', id: 130, z: 930 }, { what: 'asleep', id: 143, z: 1100, d: 6 }, { what: 'leap', id: 73, z: 1150 }, { what: 'herd', id: 87, z: 1226, n: 6 }, { what: 'leap', id: 130, z: 1370 }, { what: 'glide', id: 145, z: 1450 }, { what: 'leap', id: 130, z: 1530 }, { what: 'leap', id: 73, z: 1660 }, { what: 'flock', id: 129, z: 1830, n: 9 }, { what: 'glide', id: 149, z: 1930 }],
      boxes: [110, 220, 320, 440, 540, 640, 720, 820, 920, 1020, 1140, 1260, 1360, 1446, 1580, 1680, 1800, 1900, 2030, 2140], far: [[300, -13], [324, -13], [790, 18], [820, 18], [606, 16], [1090, -14], [1200, 18], [1500, 12], [1960, 16]],
      stuff: (z, i) => ['barrel', 'crate'][i % 2], icy: () => false, sink: () => false, traffic: z => z < 2000 && ground(-3.5, z) < -3 && ground(3.5, z) < -3 && parts(z)[3] < .5, hints: () => ['Slide anywhere to steer', 'Up to go faster', 'Down to brake'],
      each({ b, dt, world, crash, puff, out, playing }) {
        const p = parts(b.z); world.plan.waves = .6 + p[2] * .5 + p[3] * 1.7 + p[4] * .1 - p[0] * .25;
        // Aground: pushed off again.
        const land = ground(b.x - line(b.z), b.z); if (land > -.6 && b.y < land + 1.6 && !b.on) { const d = b.x - line(b.z), e = 2, side = Math.sign(ground(d - e, b.z) - ground(d + e, b.z)) || 1; b.x += side * 26 * dt; b.v *= 1 - 1.6 * dt; b.dir += side * dt * 2.4; b.yaw += side * dt * 2.4; if (land > .4) crash(side, true); }
        // Spray from the sides, and the wake behind.
        if (playing && !(b.air > 0) && b.v > 8) for (const q of [-1, 1]) if (say() < dt * 60) puff({ x: b.x + q * 1.1, y: b.y + .4, z: b.z + .6, vx: q * (2 + b.v * .09) + (say() - .5) * 2, vy: 1.6 + say() * b.v * .07, vz: b.v * .4, r: .5 + say() * .5, life: .55, color: say() < .4 ? hex('#a8dcf4') : [1, 1, 1] });
        flash = Math.max(0, flash - dt * 2.6); if (p[3] > .6 && (next -= dt) < 0) { next = 2.4 + say() * 4; flash = 1; out.shake = Math.max(out.shake, .3); PokemonMinis.sound('zap'); PokemonMinis.sound('grr'); }
      },
      draw({ world, b, t }) {
        // Foam on the water behind, rain and lightning in the storm.
        if (!(b.air > 0)) for (let i = 1; i < 16; i++) for (const q of [-1, 1]) { const z = b.z - Math.cos(b.dir) * i * 2.2, x = b.x - Math.sin(b.dir) * i * 2.2 + q * (.7 + i * .26); world.dot(x, world.wave(x, z) + .12, z, 1.1 + i * .1, [1, 1, 1], hold(b.v / 40, 0, 1) * (1 - i / 16) * .75); }
        const storm = parts(b.z)[3]; if (storm > .3) for (let i = 0; i < 46; i++) { const x = b.x + Math.sin(i * 91.7) * 15, z = b.z + 2 + (i * 7.3) % 26, y = b.y + 13 - ((t * 34 + i * 5.1) % 15); for (let j = 0; j < 3; j++) world.dot(x + j * .1, y + j * .5, z, .22, hex('#c4dcf8'), storm * .7); }
        if (flash > .5) { const z = b.z + 170, x = line(z) + Math.sin(next * 40) * 90; let X = x; for (let i = 0; i < 34; i++) { X += Math.sin(i * 3.3 + next * 9) * 2.6; world.dot(X, 78 - i * 2.4, z, 3.6, i % 3 ? hex('#fff4a0') : [1, 1, 1], flash); } }
      }
    };
  })();
  S.scene('boat', { chapter: 2, step: 28, name: 'The boat', skip: g => g.go('away'), run: g => S.race(g, boat) });
})();
