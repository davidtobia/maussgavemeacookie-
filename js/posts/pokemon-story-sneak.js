/* Story, training: sneaking. A castle garden at night, seen from above, that you explore in every direction. Guards walk their rounds and see
   what's drawn on the ground in front of them. Noise brings them over, bushes and barrels hide you, lanterns can be put out with a stone.
   Five scrolls, then out through the gate. */
(() => {
  const S = PokemonStory, M = PokemonMinis, W3 = PokemonWorld, { hex, mix, hold, noise, hash, place } = W3, { C, builder, coinOf } = S.kit, say = Math.random;
  /* The garden, two steps to a square, north at the top. # wall  S paper wall  C crates  T tree  L lantern  O gong  b bush  o barrel  ~ water
     . grass  , gravel (loud)  : stone  = wood  1-5 scrolls  K the one with the key  D needs the key  B, E barred from one side  h tunnel  G gate */
  const MAP = [
    '############GGG############',
    '#TTb,,,T#T..:::..T#=======#',
    '#T,,,,,,#b.L:::L.b#=4=S===#',
    '#,,...,,#...:::...#===S=L=#',
    '#,,.K.,,#...:::...#C=CS===#',
    '#,,...,,#.CC:::CC.#===S==C#',
    '#,,,,,,,#.C.....C.#=======#',
    '#b,,,,,bB.C..5..C.D=======#',
    '#,,CCC,,#.C.....C.#==C=C==#',
    '#,,,,,,,#.CC:::CC.#=======#',
    '#.b...b.#b.O:::L.b#=SS=SS=#',
    '#..h....#...:::...#o=====O#',
    '####.#######:::#######E####',
    '#O,,.,,,#...:::...#===S===#',
    '#,b,,,b,#b~~~:~~~b#=S=S=3=#',
    '#,,,,,,,#.~~~:~~~.#=S=S===#',
    '#CC,,,CC#.~~:::~~.#=S=====#',
    '#,,,2,,,#L~~:L:~~L#=SSS=S=#',
    '#,,,,,,,#.~~:::~~.#===L===#',
    '#CC,,,CC#.~~~:~~~.#SS=S=SS#',
    '#,,,,,,,#b~~~:~~~b#=======#',
    '#,b,,,b,:...:::...:=======#',
    '#,,,,,,,#....:....#O==C==o#',
    '####,#######:::#######=####',
    '#..b....T....:....T....Ob.#',
    '#.....L......:......L.....#',
    '#.b......CC..:..CC......b.#',
    '#:::::::::::::::::::::::::#',
    '#..b..T....b.:.b....T..b..#',
    '#....C.......:.......C....#',
    '#.1..C..L....:....b..C..h.#',
    '#....C.......:.......C....#',
    '#.b.....b....:....b.....b.#',
    '#T.........o.@...........T#',
    '###########################'];
  const COLS = 27, ROWS = MAP.length, LONG = ROWS * 2, HALF = .52, ALL = 5;
  const GRASS = hex('#5f9a5a'), GRASS2 = hex('#79b066'), GRAVEL = hex('#c8c4b8'), GRAVEL2 = hex('#aca898'), STONE = hex('#9a96aa'), STONE2 = hex('#827e96'), WOOD = hex('#cf9a60'), WOOD2 = hex('#bb8450'), WATER = hex('#2a5c94'), WATER2 = hex('#3a78b0'), WARM = hex('#ffc060'), PLASTER = hex('#ece4d2'), TILE = hex('#4c4a6c'), VERM = hex('#c8402f');
  // Who walks where, by square. A stop with one of them turns: [column, row, which ways to look]. ears: how well they hear.
  const GUARDS = [
    { id: 97, way: [[2, 27], [24, 27]] }, { id: 67, way: [[4, 28], [7, 28], [7, 32], [4, 32]] }, { id: 67, way: [[23, 25], [17, 25], [17, 29], [23, 28]] },
    { id: 58, tall: 2, near: 5, ears: 1.5, quick: .4, way: [[4, 14], [4, 18], [1, 18], [4, 18], [7, 18], [4, 18], [4, 22], [4, 18]] },
    { id: 93, fly: true, way: [[10, 15], [16, 15], [16, 20], [10, 20]] }, { id: 97, way: [[17, 13], [9, 13], [9, 21], [9, 13]] },
    { id: 97, way: [[21, 20], [21, 18], [19, 18], [19, 13], [21, 13], [21, 16], [23, 16], [23, 20]] }, { id: 67, stand: [2.4, 3.9, 3.1], way: [[25, 13]] },
    { id: 67, way: [[19, 7], [25, 7], [25, 1], [23, 1], [23, 7]] }, { id: 58, tall: 2, near: 5, ears: 1.5, quick: .4, stand: [0, 1.5, 3.1, .3], way: [[20, 3]] },
    { id: 67, way: [[9, 4], [17, 4], [17, 11], [9, 11]] }, { id: 97, at: 2, way: [[9, 4], [17, 4], [17, 11], [9, 11]] },
    { id: 143, tall: 4, sleep: true, slow: .62, near: 5, stand: [3.14], way: [[4, 4]] }];
  const COINS = [[7, 4], [1, 11], [7, 13], [1, 22], [9, 17.5], [17, 17.5], [13, 15], [25, 15], [19, 14], [25, 9.4], [25, 2], [1, 24], [25, 24], [25, 32], [1, 32], [11, 7], [15, 7]];
  const STONES = [[8, 33], [18, 30], [2, 24], [7, 22], [1, 20], [1, 9], [17, 22], [10, 13], [16, 1], [19, 9], [24, 7], [19, 21], [25, 18]], MOST = 6;
  const at = (c, r) => [(c - 13) * 2, (ROWS - 1 - r) * 2 + 1], cellOf = (x, z) => [Math.floor(x / 2 + 13.5), ROWS - 1 - Math.floor(z / 2)];
  const turn = (a, b) => { let d = (b - a) % 6.2832; if (d > 3.1416) d -= 6.2832; if (d < -3.1416) d += 6.2832; return d; };
  const scroll = s => { s.cone(0, .2, 0, .34, 1.5, hex('#fff2c8'), { sides: 8, top: .34, glow: .7 }); for (const y of [0, 1.7]) s.cone(0, y, 0, .46, .26, hex('#e84838'), { sides: 8, top: .46, glow: .6 }); s.cone(0, .8, 0, .38, .3, hex('#3f78d0'), { sides: 8, top: .38, glow: .7 }); };
  const MODELS = {
    coin: coinOf, scroll,
    barrel: s => { s.cone(0, 0, 0, .78, .5, C.wood2, { sides: 10, top: .92 }); s.cone(0, .5, 0, .96, .75, C.wood, { sides: 10, top: .96 }); s.cone(0, 1.25, 0, .92, .5, C.wood2, { sides: 10, top: .78 }); for (const y of [.42, 1.2]) s.cone(0, y, 0, 1, .14, hex('#5a6078'), { sides: 10, top: 1 }); },
    bush: s => { for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283; s.ball(Math.cos(a) * .72, .5, Math.sin(a) * .72 - .1, .62 + hash(i, 5) * .18, i % 2 ? hex('#3f8a4c') : hex('#57a656'), { seed: i }); } s.ball(0, .3, 0, .7, hex('#2f7040'), { seed: 9 }); },
    lamp: s => { s.box(0, 0, 0, 1.1, .3, 1.1, STONE); s.box(0, .3, 0, .4, .9, .4, STONE2); s.box(0, 1.2, 0, 1, .2, 1, STONE); s.box(0, 1.4, 0, .7, .6, .7, hex('#fff0b0'), { glow: 1 }); s.cone(0, 2, 0, .95, .5, TILE, { sides: 6 }); },
    dark: s => { s.box(0, 0, 0, 1.1, .3, 1.1, STONE); s.box(0, .3, 0, .4, .9, .4, STONE2); s.box(0, 1.2, 0, 1, .2, 1, STONE); s.box(0, 1.4, 0, .7, .6, .7, hex('#3a3850')); s.cone(0, 2, 0, .95, .5, TILE, { sides: 6 }); },
    gong: s => { for (const q of [-.85, .85]) s.box(q, 0, 0, .2, 2.5, .3, VERM); s.box(0, 2.4, 0, 2.3, .22, .4, VERM); }, disc: s => { for (const [d, y, c] of [[.62, 0, hex('#d8a030')], [.4, -.1, hex('#f8d060')], [.16, -.14, hex('#b87820')]]) for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283, b = (i + 1) / 14 * 6.283; s.tri([Math.cos(a) * d, Math.sin(a) * d - .75, y], [Math.cos(b) * d, Math.sin(b) * d - .75, y], [0, -.75, y], c, .6); } s.box(0, -.2, 0, .06, .3, .06, C.dark); },
    pile: s => { for (const [x, y, z, q] of [[-.3, .2, 0, .3], [.3, .18, .1, .28], [0, .2, -.3, .27], [.02, .5, -.05, .25]]) s.ball(x, y, z, q, hex('#d8d4e4'), { seed: q * 9, glow: .3 }); },
    stone: s => s.ball(0, 0, 0, .32, hex('#d8d4e4'), { seed: 2, glow: .4 }), bit: s => s.ball(0, 0, 0, .3, STONE, { seed: 1 }),
    door: s => { s.box(0, 0, 0, 2, 2.1, .4, C.wood2); s.box(0, 0, 0, .14, 2.1, .5, C.dark); for (const y of [.5, 1.5]) s.box(0, y, 0, 2, .16, .5, hex('#5a6078')); },
    lock: s => { s.box(0, .7, 0, .7, .7, .8, C.gold, { glow: .7 }); s.box(0, 1.4, 0, .5, .16, .4, C.gold, { glow: .7 }); s.box(0, .9, 0, .16, .3, .86, C.dark); },
    beam: s => { s.box(0, .9, 0, 2.2, .34, .24, hex('#d8a860'), { glow: .3 }); },
    gate: s => { for (const q of [-1.5, 1.5]) { s.box(q, 0, 0, 2.9, 2.8, .4, VERM); for (const y of [.5, 1.9]) s.box(q, y, 0, 2.9, .22, .5, C.gold); } },
    hole: s => { s.cone(0, .02, 0, 1, .16, hex('#8a6a4c'), { sides: 10, top: .8 }); for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283, b = (i + 1) / 10 * 6.283; s.tri([Math.cos(a) * .72, .2, Math.sin(a) * .72], [Math.cos(b) * .72, .2, Math.sin(b) * .72], [0, .2, 0], hex('#120e1c'), 1); } },
    key: s => { for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283; s.box(Math.cos(a) * .36, .9 + Math.sin(a) * .36, 0, .22, .22, .16, C.gold, { glow: .8 }); } s.box(0, -.3, 0, .18, .95, .16, C.gold, { glow: .8 }); s.box(.2, -.28, 0, .3, .16, .16, C.gold, { glow: .8 }); s.box(.2, .02, 0, .24, .14, .16, C.gold, { glow: .8 }); },
    ring: s => { for (let i = 0; i < 28; i++) { const a = i / 28 * 6.283, b = (i + 1) / 28 * 6.283, P = (q, r) => [Math.cos(q) * r, 0, Math.sin(q) * r]; s.quad(P(a, .93), P(a, 1), P(b, 1), P(b, .93), C.white, 1); } }
  };
  S.how.sneak = { goal: 'Take the 5 scrolls and leave by the gate. Stay out of the guards\u2019 sight.', line: 'Take the scrolls, stay out of sight', rows: [
    ['slide', 'Slide a little to walk quietly. Slide far to run', '\u2190 \u2191 \u2193 \u2192', 'Walk quietly. Hold Shift to run'], ['tap', 'Tap the ground to throw a stone. Guards go to the noise', 'Click', 'Throw a stone. Guards go to the noise'],
    ['tap', 'Tap a lantern to put it out, or a gong to ring it', 'Click', 'Put out a lantern or ring a gong'], [['button', 'Hide', '#3f78d0'], 'Hide in a barrel. Bushes hide you too', 'X', 'Hide in a barrel. Bushes hide you too']] };

  let learned = false;
  S.trainings.sneak = g => new Promise(done => {
    const grid = MAP.map(r => [...r]), open = { D: false, B: false, E: false, G: false }, lamps = [], lit = new Uint8Array(COLS * 2 * LONG), things_ = {}, bushes = [], holes = [], scrolls = [], barrels = [], gongs = [];
    const get = (c, r) => grid[r]?.[c] ?? '#', each = f => { for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) f(grid[r][c], c, r, ...at(c, r)); };
    each((q, c, r, x, z) => { if (q === 'L') lamps.push({ x, z, on: true }); if (q === 'O') gongs.push({ x, z, ring: 9 }); if (q === 'b') bushes.push([x, z]); if (q === 'h') holes.push([x, z]); if (q === 'o') { barrels.push({ x, z, a: 0 }); } if (q >= '1' && q <= '5') scrolls.push({ x, z }); if ('DBEG@K'.includes(q)) (things_[q] ||= []).push([x, z]); });
    // What stops a step, and what stops a look.
    const shut = q => q in open && !open[q], blind = q => q === '#' || q === 'S' || q === 'C' || shut(q), solid = (q, fly) => blind(q) || q === 'T' || q === 'L' || q === 'O' || q === '~' && !fly;
    const block = (x, z, fly) => { const [c, r] = cellOf(x, z), q = get(c, r); if (q === 'T' || q === 'L' || q === 'O') { const p = at(c, r); return Math.hypot(x - p[0], z - p[1]) < .75; } return solid(q, fly); };
    const wide = (x, z, fly, R = HALF) => block(x - R, z - R, fly) || block(x + R, z - R, fly) || block(x - R, z + R, fly) || block(x + R, z + R, fly);
    const line = (x, z, X, Z, stop) => { const n = Math.ceil(Math.hypot(X - x, Z - z) / .4); for (let i = 1; i < n; i++) if (stop(x + (X - x) * i / n, z + (Z - z) * i / n)) return false; return true; };
    const sees = (x, z) => blind(get(...cellOf(x, z))), look = (x, z, X, Z) => line(x, z, X, Z, sees);
    const spotAt = (x, z) => Math.floor(z) * COLS * 2 + Math.floor(x + COLS), bright = (x, z) => x > -COLS && x < COLS && z > 0 && z < LONG ? lit[spotAt(x, z)] / 255 : 0;
    function light() { lit.fill(0); for (const l of lamps) if (l.on) for (let z = Math.floor(l.z) - 6; z < l.z + 6; z++) for (let x = Math.floor(l.x) - 6; x < l.x + 6; x++) { const X = x + .5, Z = z + .5, d = Math.hypot(X - l.x, Z - l.z); if (d < 5.4 && X > -COLS && X < COLS && Z > 0 && Z < LONG && look(l.x, l.z, X, Z)) lit[spotAt(X, Z)] = Math.max(lit[spotAt(X, Z)], 255 * (1 - d / 8)); } }
    light();
    const floorOf = (x, z) => { const [c, r] = cellOf(x, z), q = get(c, r); if (',2'.includes(q)) return 'gravel'; if ('=34SE'.includes(q) || (q === 'L' || q === 'C' || q === 'o' || q === 'O') && c > 18 && r < 23) return 'wood'; if (':GBD'.includes(q)) return 'stone'; if (q === 'L' && c === 13) return 'stone'; if ((q === 'C' || q === 'O') && c < 8 && r < 23 || q === 'b' && c < 8 && r < 22 && r !== 10) return 'gravel'; return q === '~' ? 'water' : 'grass'; };
    const inside = (x, z) => x > -COLS && x < COLS && z > 0 && z < LONG, wet = (x, z) => inside(x, z) && get(...cellOf(x, z)) === '~';
    const paint = (d, z) => {
      if (!inside(d, z)) return mix(hex('#3f6f50'), hex('#54845a'), noise(d / 5, z / 5)); const n = hash(Math.floor(d) * 1.7, Math.floor(z) * 2.3), k = floorOf(d, z), l = bright(d, z);
      const c = k === 'gravel' ? mix(GRAVEL, GRAVEL2, n > .6 ? 1 : n * .4) : k === 'wood' ? (Math.floor(z) % 2 ? WOOD : WOOD2) : k === 'stone' ? mix(STONE, STONE2, n) : k === 'water' ? mix(WATER, WATER2, noise(d / 2, z / 2)) : mix(GRASS, GRASS2, noise(d / 2.5, z / 2.5));
      return l > 0 ? [...mix(c, WARM, l * (k === 'water' ? .22 : .5)).map(v => v * (.75 + l * .45)), .35 + l * .6] : [...c, k === 'water' ? .3 : 0];
    };
    const kit = builder({ line: () => 0, high: () => 0, ground: () => 0 }), edge = [...Array(COLS * 2 + 1).keys()].map(i => i - COLS);
    const A = S.arena(g, { ground: (d, z) => wet(d, z) && wet(d - .5, z) && wet(d + .5, z) && wet(d, z - .5) && wet(d, z + .5) ? -.6 : 0, paint, cols: [-120, -70, -45, -33, ...edge, 33, 45, 70, 120], step: 1, reach: 1, fog: [60, 190], sky: () => ({ s0: hex('#2c3462'), s1: hex('#1c2450'), s2: hex('#0c1030'), sun: hex('#c8d4ff'), tint: [.7, .75, 1], star: 1 }), things(z0, z1, s) {
      if (z0 === 0) each((q, c, r, x, z) => {
        const E = get(c + 1, r), W = get(c - 1, r), N = get(c, r - 1), O = get(c, r + 1), wallish = k => k === '#';
        if (q === '#') { s.box(x, 0, z, 2, 1.7, 2, PLASTER); s.box(x, 0, z, 2.04, .4, 2.04, STONE); const across = wallish(E) || wallish(W), along = wallish(N) || wallish(O); if (across && !along) { s.box(x, 1.7, z, 2, .22, 2.3, TILE); s.box(x, 1.92, z, 2, .3, .7, TILE.map(v => v * 1.35)); } else if (along && !across) { s.box(x, 1.7, z, 2.3, .22, 2, TILE); s.box(x, 1.92, z, .7, .3, 2, TILE.map(v => v * 1.35)); } else { s.box(x, 1.7, z, 2.3, .22, 2.3, TILE); s.box(x, 1.92, z, across ? 2 : .7, .3, .7, TILE.map(v => v * 1.35)); s.box(x, 1.92, z, .7, .3, along ? 2 : .7, TILE.map(v => v * 1.35)); } }
        if (q === 'S') { s.box(x, 0, z, 1.96, 1.6, 1.96, hex('#f4ead0')); s.box(x, 1.6, z, 2, .16, 2, C.wood2); s.box(x, 1.76, z, get(c + 1, r) === 'S' || get(c - 1, r) === 'S' ? 2 : 1.5, .05, get(c, r + 1) === 'S' || get(c, r - 1) === 'S' ? 2 : 1.5, hex('#e8d8b0')); for (const k of [-.96, 0, .96]) { s.box(x + k, 0, z - .98, .1, 1.6, .08, C.wood2); s.box(x - .98, 0, z + k, .08, 1.6, .1, C.wood2); s.box(x + .98, 0, z + k, .08, 1.6, .1, C.wood2); } s.box(x, .8, z - .98, 2, .1, .08, C.wood2); }
        if (q === 'C') { const h = 1.5 + hash(c, r) * .3; s.box(x, 0, z, 1.8, h, 1.8, C.wood, { top: hex('#d09a60') }); for (const k of [-.8, .8]) { s.box(x + k, 0, z - .92, .16, h, .08, C.wood2); s.box(x + k, h, z, .16, .06, 1.8, C.wood2); } s.box(x, h * .45, z - .92, 1.8, .16, .08, C.wood2); }
        if (q === 'T') kit.tree(s, { d: x, z, kind: 'round', s: .55 });
        if (q === '~' && hash(c, r) > .72) for (let i = 0; i < 6; i++) { const a = i, b = i + 1; s.tri([x + Math.cos(a) * .6, -.3, z + Math.sin(a) * .6], [x + Math.cos(b) * .6, -.3, z + Math.sin(b) * .6], [x, -.3, z], hex('#4a9a58'), .2); }
      });
      if (z0 === 0) { const [x, z] = at(13, 0); for (const q of [-3.5, 3.5]) s.box(x + q, 0, z, .8, 3.6, 1.4, VERM); s.roof(x, 3.5, z, 9.6, 1.5, 3, TILE); s.box(x, 3.2, z, 8.6, .4, 1.6, C.gold); }
      for (let i = 0; i < 70; i++) { const z = z0 + hash(i, z0) * 80, d = (hash(i, z0 + 1) - .5) * 150; if (Math.abs(d) < 33 && z > -5 && z < LONG + 6) continue; kit.tree(s, { d, z, kind: hash(i, 7) < .4 ? 'pine' : 'round', s: 1 + hash(i, 9) * .8 }); }
    } });
    if (!A) return done(60);
    const { world, b } = A, model = Object.fromEntries(Object.entries(MODELS).map(([k, f]) => [k, world.model(f)])), cones = world.model(s => s.tri([0, 0, 0], [0, 0, 1], [1, 0, 0], C.white, 1));
    const guards = GUARDS.map((o, i) => { const n = o.at || 0, p = at(...o.way[n]); return { near: 7, far: 11.5, tall: 2.9, ears: 1, slow: 1, ...o, i, x: p[0], z: p[1], n, a: o.stand?.[0] || 0, face: 1, mode: o.sleep ? 'sleep' : 'walk', wait: 0, sure: 0, lost: 9, t: 0, path: null, step: 0 }; });
    const coins = COINS.map(([c, r]) => { const p = at(c, r); return { x: p[0], z: p[1] }; }), rings = [], stones = [], piles = STONES.map(q => { const p = at(...q); return { x: p[0], z: p[1], n: 2, back: 0, stay: true }; }), start = things_['@'][0];
    // Where you wake up when they catch you: the closest bush or quiet corner that isn't right there.
    const safe = [...bushes, ...[[13, 33], [19, 11], [24, 22]].map(q => at(...q))], back = () => safe.map(q => { const way = route({ x: b.d, z: b.z }, ...q); return { q, n: way.length }; }).filter(o => o.n > 3).sort((p, q) => p.n - q.n)[0]?.q || start;
    Object.assign(b, { d: start[0], z: start[1], y: 0, vd: 0, vz: 0, in: null, bush: false, crawl: 0, still: 0 });
    let got = 0, money = 0, alarms = 0, hits = 0, clock = -3, over = false, shake = 0, key = false, rocks = 3, foot = 0, dark = 0, demo = null, known = false, run = false, act = null, said = 0, end = 0, zoom = 0, last = null; const cam = { x: b.d, z: b.z };
    const pad = A.pad({ tap: touch }), T = A.thumbs = S.thumbs(g, [{ at: 'a1', name: 'Hide', key: ['x', 'Enter', ' '], big: true, color: '#3f78d0', down: () => act?.go() }]), button = T.on.Hide, label = button.el.querySelector('span');
    const keys = e => { if (!pad.el.isConnected) { removeEventListener('keydown', keys); removeEventListener('keyup', keys); return; } if (e.key === 'Shift') run = e.type === 'keydown'; }; addEventListener('keydown', keys); addEventListener('keyup', keys);
    const tell = (text, color) => { if (clock - said < 1.6 && last === text) return; said = clock; last = text; A.pop(text, color); };
    const hidden = () => (b.bush || b.in && b.still > .25) && !known;

    /* ---------- noise and stones ---------- */
    // Everyone who hears it goes to look.
    function hear(x, z, r, gong = false) { rings.push({ x, z, r, t: 0 }); for (const f of guards) { if (demo && !demo.cast.includes(f)) continue; if (f.mode === 'chase' || Math.hypot(f.x - x, f.z - z) > r * f.ears) continue; if (f.mode === 'sleep') { if (Math.hypot(f.x - x, f.z - z) > (gong ? 12 : r * .8)) continue; tell('It woke up', '#ff8078'); } if (f.mode !== 'check') { M.sound('spot'); f.wait = .45; } f.mode = 'check'; f.rush = gong; f.to = gong ? near(x + (say() - .5) * 7, z + (say() - .5) * 7, f.fly) : near(x, z, f.fly); f.path = null; f.t = 0; } }
    // The closest square they can stand on.
    function near(x, z, fly) { const [c, r] = cellOf(x, z); let best = null, most = 1e9; for (let i = -3; i <= 3; i++) for (let j = -3; j <= 3; j++) { const q = get(c + i, r + j); if (c + i < 1 || solid(q, fly)) continue; const p = at(c + i, r + j), l = Math.hypot(p[0] - x, p[1] - z); if (l < most) { most = l; best = p; } } return best || [x, z]; }
    // The place on the ground under a finger.
    function ground(x, y) { let X = b.d, Z = b.z; for (let i = 0; i < 12; i++) { const s = world.spot(X, 0, Z), u = world.spot(X + .5, 0, Z), v = world.spot(X, 0, Z + .5); if (!s || !u || !v) return null; const ex = x / g.W - s[0], ey = y / 600 - s[1], a = u[0] - s[0], c = u[1] - s[1], d = v[0] - s[0], e = v[1] - s[1], D = a * e - d * c || 1e-6; X += hold((ex * e - ey * d) / D * .5, -8, 8); Z += hold((ey * a - ex * c) / D * .5, -8, 8); } return [X, Z]; }
    function touch(x, y) {
      if (demo || over || clock < 0 || b.crawl > 0 || dark > 0) return; if (b.in) return tell('Get out first', '#ffd070'); if (rocks < 1) return tell('No stones left. Pick some up', '#ffd070');
      const lamp = [...lamps.filter(l => l.on), ...gongs].map(l => { const s = world.spot(l.x, 1.4, l.z); return { l, n: s ? Math.hypot(s[0] * g.W - x, s[1] * 600 - y) : 999 }; }).sort((p, q) => p.n - q.n)[0]; let p = ground(x, y), l = null; if (lamp?.n < 34) { l = lamp.l; p = [l.x, l.z]; } if (!p) return;
      const n = Math.hypot(p[0] - b.d, p[1] - b.z); if (n < 1.2 && !l) return; if (n > 17) { if (l) return tell('Too far away', '#ffd070'); p = [b.d + (p[0] - b.d) / n * 17, b.z + (p[1] - b.z) / n * 17]; }
      toss(p[0], p[1], l);
    }
    function toss(X, Z, lamp = null) { rocks--; b.face = Math.sign(X - b.d) || b.face; stones.push({ x: b.d, z: b.z, X, Z, t: 0, long: .35 + Math.min(17, Math.hypot(X - b.d, Z - b.z)) * .035, lamp }); M.sound('jump'); }
    function land(q) {
      A.burst(q.X, .4, q.Z, 7, hex('#e8e4f4'), 6); if (q.lamp?.on) { q.lamp.on = false; light(); world.redo(0, 1); M.sound('punch'); for (let i = 0; i < 5; i++) A.chips.push({ x: q.X, y: 1.6, z: q.Z, vx: (say() - .5) * 7, vy: 3 + say() * 4, vz: (say() - .5) * 7, t: 0, spin: say() * 9, model: model.bit }); tell('Lantern out', '#a0c8ff'); } else if (gongs.includes(q.lamp)) { q.lamp.ring = 0; M.sound('gong'); shake = .5; demo || tell('The guards run to the gong', '#f8d038'); } else M.sound(wet(q.X, q.Z) ? 'gush' : 'clunk');
      // A stone stays where it fell, so you can pick it up again.
      if (!wet(q.X, q.Z)) { const l = Math.hypot(q.x - q.X, q.z - q.Z) || 1, X = q.X + (q.lamp ? (q.x - q.X) / l * 1.5 : 0), Z = q.Z + (q.lamp ? (q.z - q.Z) / l * 1.5 : 0), p = wide(X, Z) ? near(X, Z) : [X, Z]; piles.push({ x: p[0], z: p[1], n: 1, back: 0, late: .8 }); }
      hear(q.X, q.Z, gongs.includes(q.lamp) ? 27 : 9, gongs.includes(q.lamp));
    }

    /* ---------- the guards ---------- */
    // The way from one square to another, around everything.
    function route(f, X, Z) { const [c, r] = cellOf(f.x, f.z), [C2, R2] = cellOf(X, Z), from = new Map([[r * COLS + c, -1]]), q = [[c, r]]; for (let i = 0; i < q.length; i++) { const [x, y] = q[i]; if (x === C2 && y === R2) break; for (const [a, d] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const n = (y + d) * COLS + x + a; if (from.has(n) || solid(get(x + a, y + d), f.fly)) continue; from.set(n, y * COLS + x); q.push([x + a, y + d]); } } let n = R2 * COLS + C2; if (!from.has(n)) return []; const way = []; while (n >= 0 && from.get(n) !== -1) { way.unshift(at(n % COLS, Math.floor(n / COLS))); n = from.get(n); } return way; }
    // One step towards a place. True when they're there.
    function go(f, X, Z, fast, dt) {
      const L = Math.hypot(X - f.x, Z - f.z); if (L < .3) return true; let tx = X, tz = Z;
      if (!line(f.x, f.z, X, Z, (x, z) => wide(x, z, f.fly, .6))) { const [c, r] = cellOf(X, Z), goal = r * COLS + c; if (!f.path || f.goal !== goal) { f.path = route(f, X, Z); f.goal = goal; } while (f.path.length && Math.hypot(f.path[0][0] - f.x, f.path[0][1] - f.z) < .35) f.path.shift(); if (!f.path.length) return true; [tx, tz] = f.path[0]; } else f.path = null;
      const x = tx - f.x, z = tz - f.z, l = Math.hypot(x, z) || 1, way = Math.atan2(x, z), off = turn(f.a, way); f.a += hold(off, -dt * 6.5, dt * 6.5); const pace = Math.abs(off) > 1.2 ? 0 : fast, s = Math.min(l, pace * dt); f.x += x / l * s; f.z += z / l * s; f.step += s; return false;
    }
    // How sure they are that it's you: 0 can't see, 1 can.
    function spies(f) { if (S.still || demo || f.mode === 'sleep' || over || b.crawl > 0 || dark > 0 || b.safe > 0 || hidden()) return false; const x = b.d - f.x, z = b.z - f.z, l = Math.hypot(x, z); if (l < 1.3) return true; const N = sight(f); if (l > f.far || l > N && bright(b.d, b.z) < .1) return false; return Math.abs(turn(f.a, Math.atan2(x, z))) < .52 && look(f.x, f.z, b.d, b.z); }
    const sight = f => f.near - g.num('kh') * .22 + (f.mode === 'chase' ? 3 : 0);
    function guard(f, dt) {
      const see = spies(f), l = Math.hypot(b.d - f.x, b.z - f.z), was = f.sure; f.t += dt; f.lost = see ? 0 : f.lost + dt;
      if (f.mode !== 'chase') { f.sure = hold(f.sure + (see ? dt / (.32 + l / f.far * .85) * (b.in || b.bush ? .5 : 1) : -dt * .55), 0, 1); if (was < .3 && f.sure >= .3) M.sound('tick'); if (f.sure >= 1) { f.mode = 'chase'; f.path = null; f.t = 0; alarms++; M.sound('bad'); shake = .5; tell('They saw you. Run', '#ff8078'); if (f.id === 58) hear(f.x, f.z, 9); } else if (see && f.sure > .2) { f.a += hold(turn(f.a, Math.atan2(b.d - f.x, b.z - f.z)), -dt * 2.4, dt * 2.4); return; } }
      if (f.mode === 'walk') { if (f.wait > 0) { f.wait -= dt; const base = f.stand ? f.stand[f.n % f.stand.length] : f.rest; f.a += hold(turn(f.a, base + Math.sin(f.t * 2.2) * (f.stand ? .25 : .7)), -dt * 2.2, dt * 2.2); return; } const p = at(...f.way[f.n % f.way.length]); if (go(f, p[0], p[1], 2.7 * f.slow, dt)) { f.n = f.stand ? f.n + 1 : (f.n + 1) % f.way.length; f.path = null; f.rest = f.a; f.t = 0; f.wait = f.stand ? 2.6 : 1.1; if (f.sleep) { f.mode = 'sleep'; f.a = 3.14; } } }
      else if (f.mode === 'check') { if (f.wait > 0) { f.wait -= dt; f.a += hold(turn(f.a, Math.atan2(f.to[0] - f.x, f.to[1] - f.z)), -dt * 7, dt * 7); return; } if (go(f, f.to[0], f.to[1], (f.rush ? 6.4 : 4.1) * f.slow, dt)) { f.mode = 'search'; f.t = 0; f.rest = f.a; } }
      else if (f.mode === 'search') { f.a += hold(turn(f.a, f.rest + Math.sin(f.t * 1.7) * 1.7), -dt * 3, dt * 3); if (f.t > (f.rush ? 5 : 3.6)) { f.mode = 'walk'; f.path = null; f.wait = 0; } }
      else if (f.mode === 'chase') { f.sure = 1; if (f.lost < .5 || known) f.to = near(b.d, b.z, f.fly); const there = go(f, f.lost < .1 && line(f.x, f.z, b.d, b.z, (x, z) => wide(x, z, f.fly, .5)) ? b.d : f.to[0], f.lost < .1 && line(f.x, f.z, b.d, b.z, (x, z) => wide(x, z, f.fly, .5)) ? b.z : f.to[1], (6.3 + (f.quick || 0)) * f.slow, dt); if (l < 1.35 && b.safe <= 0 && b.crawl <= 0 && !hidden()) return caught(); if (there && f.lost > .6 || f.lost > 4.5) { f.mode = 'search'; f.t = 0; f.rest = f.a; f.sure = .3; if (!guards.some(o => o.mode === 'chase')) { tell('You got away', '#7df0a0'); known = false; } } }
    }
    function caught() { if (dark > 0 || over) return; hits++; dark = 1.5; M.sound('punch'); shake = 1; tell('Caught', '#ff8078'); }
    function wake() { [b.d, b.z] = back(); b.vd = b.vz = 0; if (b.in) { Object.assign(b.in, { x: b.in.from[0], z: b.in.from[1] }); b.in = null; } b.safe = 2.2; known = false; for (const f of guards) { const p = at(...f.way[(f.at || 0) % f.way.length]); if (f.mode !== 'walk' && f.mode !== 'sleep' || Math.hypot(f.x - b.d, f.z - b.z) < 9) { f.x = p[0]; f.z = p[1]; f.n = f.at || 0; } f.mode = f.sleep ? 'sleep' : 'walk'; f.sure = 0; f.path = null; f.wait = 0; f.lost = 9; } cam.x = b.d; cam.z = b.z; }

    /* ---------- you ---------- */
    function move(dt) {
      b.safe -= dt; 
      if (dark > 0) { const was = dark; dark -= dt; if (was > .75 && dark <= .75) wake(); return; }
      if (b.crawl > 0) { const was = b.crawl; b.crawl -= dt; if (was > .5 && b.crawl <= .5) { const [x, z] = holes.find(h => Math.hypot(h[0] - b.d, h[1] - b.z) > 3); b.d = x; b.z = z; cam.x = x; cam.z = z; M.sound('tap'); } return; }
      const l = Math.hypot(pad.steer, pad.lift), push = pad.at ? Math.min(1, l) : l ? run ? 1 : .55 : 0, top = 7.2 + g.num('ka') * .07, fast = (push > .62 ? top * (.62 + (push - .62)) : push * 6.9) * (b.in ? .4 : b.bush ? .6 : 1), X = l ? pad.steer / l * fast : 0, Z = l ? -pad.lift / l * fast : 0;
      b.vd += (X - b.vd) * Math.min(1, dt * 12); b.vz += (Z - b.vz) * Math.min(1, dt * 12); const nx = b.d + b.vd * dt, nz = b.z + b.vz * dt; if (!wide(nx, b.z)) b.d = nx; else slip(dt, 1); if (!wide(b.d, nz)) b.z = nz; else slip(dt, 0);
      const speed = Math.hypot(b.vd, b.vz); if (Math.abs(b.vd) > .6) b.face = Math.sign(b.vd); b.still = speed < .5 ? b.still + dt : 0; if (b.in) { b.in.x = b.d; b.in.z = b.z; }
      // Running can be heard, and gravel always can.
      foot += speed * dt; if (foot > 2.1) { foot = 0; const k = floorOf(b.d, b.z), loud = speed > 4.6 && !b.in; if (loud) { hear(b.d, b.z, k === 'gravel' ? 8 : k === 'wood' ? 6.5 : k === 'grass' ? 4 : 5.5); M.sound('tick'); for (let i = 0; i < 3; i++) A.puff({ y: .2, vx: (say() - .5) * 3, vy: 1, r: .4 }); } else if (k === 'gravel' && speed > 1.9) hear(b.d, b.z, 2.7); }
      const [c, r] = cellOf(b.d, b.z), was = hidden() || b.bush; b.bush = !b.in && get(c, r) === 'b'; if (!was && (b.bush || b.in && b.still > .25)) known = guards.some(f => f.mode === 'chase' && f.lost < .45); if (!b.bush && !b.in) known = false; if (known && !guards.some(f => f.mode === 'chase')) known = false;
      for (const q of scrolls) if (!q.got && Math.hypot(b.d - q.x, b.z - q.z) < 1.5) { q.got = true; got++; M.sound('crown'); A.burst(q.x, 1, q.z, 16, C.gold); A.pop(got === ALL ? 'The gate is open' : `${got} of ${ALL} scrolls`, '#f8d038'); if (got === ALL) { open.G = true; M.sound('gong'); } }
      for (const q of coins) if (!q.got && Math.hypot(b.d - q.x, b.z - q.z) < 1.3) { q.got = true; money++; M.sound('coin'); A.burst(q.x, 1, q.z, 4, C.gold); }
      for (const q of [...piles]) { q.back -= dt; q.late -= dt; if (q.back > 0 || q.late > 0 || rocks >= MOST || b.in || Math.hypot(b.d - q.x, b.z - q.z) > 1.3) continue; rocks = Math.min(MOST, rocks + q.n); M.sound('tap'); A.burst(q.x, .5, q.z, 3, hex('#d8d4e4'), 4); A.pop(rocks === 1 ? '1 stone' : `${rocks} stones`, '#d8d4e4'); if (q.stay) q.back = 45; else piles.splice(piles.indexOf(q), 1); }
      const s = guards.find(f => f.sleep); if (!key && Math.hypot(b.d - s.x, b.z - s.z) < 2.6 && s.mode !== 'chase' && !b.in) { key = true; M.sound('chime'); A.pop('You have the key', '#f8d038'); A.burst(s.x, 1.5, s.z - 1, 12, C.gold); }
      for (const [k, [[x, z]]] of Object.entries(things_)) { if (!(k in open) || open[k] || Math.hypot(b.d - x, b.z - z) > (k === 'G' ? 3.6 : 2)) continue; if (k === 'G') { tell('Get all 5 scrolls first', '#ffd070'); continue; } if (k === 'D' && !key) { tell('Locked. The sleeping guard has the key', '#ffd070'); continue; } if (k === 'B' && b.d > x || k === 'E' && b.z < z) { tell('Barred on the other side', '#ffd070'); continue; } open[k] = true; for (const f of guards) f.path = null; M.sound('clunk'); A.pop('Door open', '#7df0a0'); }
      const tub = barrels.find(o => Math.hypot(o.x - b.d, o.z - b.z) < 1.9), hole = holes.find(h => Math.hypot(h[0] - b.d, h[1] - b.z) < 1.5);
      act = b.in ? { name: 'Get out', go() { b.in = null; M.sound('tap'); } } : tub ? { name: 'Hide', go() { b.in = tub; tub.from ||= [tub.x, tub.z]; if (!wide(tub.x, tub.z)) { b.d = tub.x; b.z = tub.z; } b.vd = b.vz = 0; known = guards.some(f => f.mode === 'chase' && f.lost < .45); M.sound('clunk'); } } : hole ? { name: 'Crawl', go() { b.crawl = 1; b.vd = b.vz = 0; known = false; M.sound('jump'); } } : null;
      if (b.z > (ROWS - 1) * 2 + .2) finish();
    }
    // Slides you around a corner you've only just caught.
    function slip(dt, side) { const v = side ? b.vd : b.vz; if (Math.abs(v) < 1.5) return; for (const q of [-.7, .7]) if (side ? !wide(b.d + Math.sign(v) * .3, b.z + q) && !wide(b.d, b.z + q * .3) : !wide(b.d + q, b.z + Math.sign(v) * .3) && !wide(b.d + q * .3, b.z)) { if (side) b.z += Math.sign(q) * 3 * dt; else b.d += Math.sign(q) * 3 * dt; return; } }

    /* ---------- the tutorial ---------- */
    // Three little scenes acted out in the garden itself, once per visit: a stone, a bush, a gong. Afterwards everything goes back where it was.
    // hero: where you start. cast: which guards are there, where, and which way they look. steps: [when, what]. go is where you're walking.
    const SCENES = [
      { text: ['Tap the ground to throw a stone', 'Guards go to the noise'], when: 2.2, long: 7, hero: [0, 5], cast: [[0, 0, 16, 3.14, true]], tap: [5.5, 9, 0, .5], steps: [[1.3, () => toss(5.5, 9)], [3.9, d => { d.go = [0, 21]; }]] },
      { text: ['Hide in a bush or a barrel', 'Guards walk past you'], when: 2.6, long: 6.6, hero: [-4, 6], cast: [[0, -13, 15, 1.57]], steps: [[.5, d => { d.go = [-4, 13]; }]] },
      { text: ['Tap a gong to throw a stone at it', 'Every guard nearby runs to it'], when: 2.4, long: 6.2, up: 5, hero: [14, 9], cast: [[0, 6, 15, 1.57, true], [2, 20, 12, 3.6, true]], tap: [20, 21, 1.4, .5], steps: [[1.3, () => toss(20, 21, gongs.find(o => o.x === 20 && o.z === 21))]] }];
    function teach(n) {
      const o = SCENES[n]; demo ||= { was: guards.map(f => ({ ...f })), rocks }; if (!o) return taught();
      Object.assign(demo, { n, o, t: 0, step: 0, go: null, cast: o.cast.map(([i, x, z, a, still]) => Object.assign(guards[i], { ...demo.was[i], x, z, a, rest: a, mode: 'walk', wait: still ? 99 : 0, n: 1, path: null })) });
      guards.forEach(f => { if (!demo.cast.includes(f)) f.z = -99; }); clear(); [b.d, b.z] = o.hero; [cam.x, cam.z] = o.hero; cam.z = Math.max(13, cam.z) + (o.up || 0); b.face = 1;
    }
    const clear = () => { stones.length = rings.length = 0; for (const q of [...piles]) if (!q.stay) piles.splice(piles.indexOf(q), 1); b.vd = b.vz = 0; b.bush = false; };
    function taught() { if (!demo) return; guards.forEach((f, i) => Object.assign(f, { rush: false, to: null, rest: 0 }, demo.was[i])); rocks = demo.rocks; demo = null; learned = true; act = null; clear(); [b.d, b.z] = start; [cam.x, cam.z] = start; b.face = 1; last = null; gongs.forEach(o => { o.ring = 9; }); }
    function acted(dt) {
      const d = demo, o = d.o; act = { name: 'Skip', go: taught }; d.t += dt; while (o.steps[d.step] && d.t > o.steps[d.step][0]) o.steps[d.step++][1](d);
      const x = d.go ? d.go[0] - b.d : 0, z = d.go ? d.go[1] - b.z : 0, l = Math.hypot(x, z), v = l > .15 ? 5 / l : 0; b.vd = x * v; b.vz = z * v; b.d += b.vd * dt; b.z += b.vz * dt; b.bush = get(...cellOf(b.d, b.z)) === 'b';
      for (const f of d.cast) guard(f, dt); if (d.t > o.long) teach(d.n + 1);
    }
    const HAND = new Path2D('M13 27V8a4 4 0 0 1 8 0v12l10 2.6a5 5 0 0 1 3.7 5.7L33 39a7 7 0 0 1-7 6h-7a9 9 0 0 1-7.4-3.9L4.600 31.500a3.600 3.600 0 0 1 5.600-4.500z');
    function lesson(k) {
      const { o, t } = demo, m = g.W / 2, { c } = k, text = o.text[t < o.when ? 0 : 1], size = Math.min(27, (g.W - 44) / text.length / .56); c.font = '24px "DotGothic16", monospace';
      const w = Math.min(g.W - 16, text.length * size * .56 + 36); k.round('rgba(20,24,44,.82)', m - w / 2, 112, w, 54, 14); k.text(text, m, 148, size, '#fff'); for (let i = 0; i < SCENES.length; i++) { c.globalAlpha = i === demo.n ? 1 : .4; k.oval('#fff', m + (i - 1) * 18, 182, 5, 5); c.globalAlpha = 1; }
      if (o.tap) { const [x, z, y, at] = o.tap, s = world.spot(x, y, z), u = t - at; if (s && u > -.4 && u < 1.6) { const X = s[0] * g.W, Y = s[1] * 600, down = hold(1 - Math.abs(u - .7) * 4, 0, 1), away = hold(-u * 2.5, 0, 1) + hold((u - 1.2) * 2.5, 0, 1); c.globalAlpha = 1 - away; if (u > .7) { c.strokeStyle = '#fff'; c.lineWidth = 4; c.beginPath(); c.arc(X, Y, 8 + (u - .7) * 50, 0, 7); c.stroke(); } c.save(); c.translate(X - 24, Y - 4 + (1 - down) * 16); c.scale(1.5, 1.5); c.fillStyle = '#fff'; c.strokeStyle = '#1c2440'; c.lineWidth = 2.6; c.lineJoin = 'round'; c.fill(HAND); c.stroke(HAND); c.restore(); c.globalAlpha = 1; } }
      const dim = Math.max(1 - t * 3.5, (t - o.long) * 3.5 + 1); if (dim > 0) { c.fillStyle = `rgba(12,14,36,${hold(dim, 0, 1)})`; c.fillRect(0, 0, g.W, 600); }
    }

    /* ---------- drawing ---------- */
    // What they can see right now, exactly: everything close, and further where there's light.
    function draw(s) {
      for (const f of guards) {
        if (f.mode === 'sleep' || Math.abs(f.x - cam.x) > 34 || Math.abs(f.z - cam.z) > 34) continue; const N = sight(f), n = 22, c = f.mode === 'chase' ? hex('#ff4838') : f.sure > .2 || f.mode === 'check' || f.mode === 'search' ? hex('#ff9a40') : hex('#c8f6ff'), rays = [];
        for (let i = 0; i <= n; i++) { const a = f.a - .52 + i / n * 1.04, x = Math.sin(a), z = Math.cos(a), bits = []; let L = 0, from = 0; for (let q = .4; q <= f.far; q += .4) { const X = f.x + x * q, Z = f.z + z * q; if (sees(X, Z)) break; if (q <= N || bright(X, Z) > .1) { L = q; continue; } if (L > from) bits.push([from, L]); from = L = q; } if (L > from) bits.push([from, L]); rays.push({ x, z, bits }); }
        for (let i = 0; i < n; i++) { const p = rays[i], q = rays[i + 1], P = (o, l) => [f.x + o.x * l, .12, f.z + o.z * l]; p.bits.forEach((k, j) => { const m = q.bits[j]; if (!m) return; if (j && Math.abs(m[0] - k[0]) > 2.5) return; s.quad(P(p, k[0]), P(p, k[1]), P(q, m[1]), P(q, m[0]), c, 1); }); }
      }
    }
    function show(k, t, dt) {
      const slim = A.slim(), H = slim ? 25 : 20, B = slim ? 17.5 : 14; shake = Math.max(0, shake - dt * 1.6); zoom += ((guards.some(f => f.mode === 'chase') ? 1 : 0) - zoom) * Math.min(1, dt * 3); end = over ? end + dt : 0;
      const seen = (x, z) => Math.abs(x - cam.x) < 30 && z > cam.z - 24 && z < cam.z + 40;
      for (const l of lamps) if (seen(l.x, l.z)) { world.add(l.on ? model.lamp : model.dark, place(l.x, 0, l.z)); if (l.on) { world.dot(l.x, 1.7, l.z, 2.4, hex('#ffd070'), .3 + Math.sin(t * 7 + l.x) * .04); world.dot(l.x, 1.7, l.z, 5, hex('#ffb050'), .1); } }
      for (const [x, z] of bushes) if (seen(x, z)) { const me = b.bush && Math.hypot(x - b.d, z - b.z) < 1.5; world.add(model.bush, place(x, 0, z, x, me ? Math.sin(t * 20) * .03 * Math.min(1, Math.hypot(b.vd, b.vz)) : 0, 0, 1.12)); }
      for (const [x, z] of holes) if (seen(x, z)) { world.add(model.hole, place(x, .02, z)); if (Math.hypot(x - b.d, z - b.z) < 8) world.dot(x, .5, z, 2.2, hex('#a0c8ff'), .14 + Math.sin(t * 4) * .06); }
      for (const o of barrels) if (seen(o.x, o.z)) { const me = b.in === o, v = me ? Math.hypot(b.vd, b.vz) : 0; world.add(model.barrel, place(o.x, me && v > .5 ? Math.abs(Math.sin(t * 11)) * .22 : 0, o.z, 0, 0, me ? Math.sin(t * 11) * .1 * Math.min(1, v) : 0)); if (me) for (const q of [-.25, .25]) world.dot(o.x + q, 1.1, o.z - 1, .3, [1, 1, 1], .95); }
      for (const q of scrolls) if (!q.got && seen(q.x, q.z)) { world.add(model.scroll, place(q.x, .3 + Math.sin(t * 2.4) * .15, q.z, t * 1.4, .3)); world.dot(q.x, 1.1, q.z, 3.4, C.gold, .2 + Math.sin(t * 3) * .05); for (let i = 0; i < 6; i++) world.dot(q.x, 2.4 + i * .8, q.z, .4, C.gold, (1 - i / 6) * .7); }
      for (const o of gongs) if (seen(o.x, o.z)) { o.ring += dt; const a = o.ring < 5 ? Math.sin(o.ring * 9) * .55 * Math.exp(-o.ring * .8) : 0; world.shadow(o.x, .02, o.z, 1.1, .8); world.add(model.gong, place(o.x, 0, o.z)); world.add(model.disc, place(o.x, 2.35, o.z, 0, a, 0, 1.15)); if (o.ring < 1) world.dot(o.x, 1.5, o.z - .3, 5 * o.ring + 1, C.gold, .5 * (1 - o.ring)); }
      for (const q of piles) if (q.back <= 0 && seen(q.x, q.z)) { if (q.stay) world.add(model.pile, place(q.x, 0, q.z, q.x)); else world.add(model.stone, place(q.x, .25, q.z, q.x)); if (Math.hypot(q.x - b.d, q.z - b.z) < 9) world.dot(q.x, .5, q.z, 1.8, C.white, .1 + Math.sin(t * 4 + q.x) * .06); }
      for (const q of coins) if (!q.got && seen(q.x, q.z)) world.add(model.coin, place(q.x, .9 + Math.sin(t * 3 + q.x) * .1, q.z, t * 3 + q.x, 0, 0, .8));
      { const [x, z] = things_.D[0]; world.add(model.door, place(x + (open.D ? .8 : 0), 0, z + (open.D ? .9 : 0), open.D ? 0 : 1.571)); if (!open.D) world.add(model.lock, place(x, 0, z, 1.571)); const [X, Z] = things_.B[0]; world.add(model.door, place(X - (open.B ? .8 : 0), 0, Z + (open.B ? .9 : 0), open.B ? 0 : 1.571)); if (!open.B) world.add(model.beam, place(X - .35, 0, Z, 1.571)); const [u, v] = things_.E[0]; world.add(model.door, place(u + (open.E ? .9 : 0), 0, v + (open.E ? .8 : 0), open.E ? 1.571 : 0)); if (!open.E) world.add(model.beam, place(u, 0, v + .35)); }
      { const [x, z] = at(13, 0); b.gate = (b.gate || 0) + ((open.G ? 1 : 0) - (b.gate || 0)) * Math.min(1, dt * 1.6); world.add(model.gate, place(x, -3 * b.gate, z)); if (open.G) for (let i = 0; i < 8; i++) world.dot(x + (i - 3.5) * .8, .5 + (t * 1.5 + i * .37) % 2.4, z - 1, .5, C.gold, .8); }
      world.remake(cones, s => { draw(s); if (!s.count) s.tri([0, -9, 0], [0, -9, 1], [1, -9, 0], C.white, 1); }); world.add(cones, place(0, 0, 0), null, .42);
      for (const q of [...rings]) { q.t += dt; const u = q.t / .6; if (u >= 1) { rings.splice(rings.indexOf(q), 1); continue; } world.add(model.ring, place(q.x, .16, q.z, 0, 0, 0, q.r * (.2 + .8 * u)), null, .75 * (1 - u)); }
      for (const q of [...stones]) { q.t += dt / q.long; if (q.t >= 1) { stones.splice(stones.indexOf(q), 1); if (!over) land(q); continue; } const u = q.t, x = q.x + (q.X - q.x) * u, z = q.z + (q.Z - q.z) * u; world.add(model.stone, place(x, 1.3 * (1 - u) + (q.lamp ? 1.6 * u : 0) + Math.sin(u * 3.1416) * 4, z, t * 9, t * 7)); world.shadow(x, .02, z, .5); world.add(model.ring, place(q.X, .16, q.Z, 0, 0, 0, .8), null, .8); }
      const up = 1.42;
      for (const f of guards) {
        if (!seen(f.x, f.z)) continue; const moving = f.mode === 'chase' ? 1 : f.mode === 'check' && f.wait <= 0 ? .8 : f.mode === 'walk' && f.wait <= 0 && !f.stand ? .5 : 0, fx = Math.sin(f.a); if (Math.abs(fx) > .25) f.face = Math.sign(fx); const nap = f.mode === 'sleep';
        world.shadow(f.x, .02, f.z, f.tall * .5); world.mon(g.ready({ id: f.id }), f.x, (f.fly ? .5 + Math.sin(t * 2 + f.i) * .15 : Math.abs(Math.sin(f.step * 2.2)) * .22 * moving), f.z, f.tall, { flip: f.face > 0, squash: up * (nap ? .96 + Math.sin(t * 1.6) * .05 : 1), lean: Math.sin(f.step * 2.2) * .06 * moving, front: .1 });
        if (nap) for (let i = 0; i < 3; i++) { const u = (t * .35 + i / 3) % 1; world.dot(f.x + 1 + u * 1.2, 3 + u * 2.6, f.z, .3 + u * .35, hex('#c8d8ff'), 1 - u); }
        if (f.sleep && !key) { world.add(model.key, place(f.x - .2, 1 + Math.sin(t * 3) * .1, f.z - 1.5, Math.sin(t * 1.4) * .5, .5)); world.dot(f.x - .2, 1.4, f.z - 1.6, 2.4, C.gold, .25); }
      }
      if (b.crawl > .5 || b.crawl > 0 && b.crawl < .3) A.puff({ y: .3, vx: (say() - .5) * 5, vy: 2, vz: (say() - .5) * 4, r: .5, color: hex('#a08060') });
      const speed = Math.hypot(b.vd, b.vz), fast = speed > 4.6; if (!b.in && b.crawl <= 0 && !S.still) { world.shadow(b.d, .02, b.z, 1.1); A.hero({ tall: 3, squash: up * (b.bush ? .82 : fast ? 1 : .94), lift: Math.abs(Math.sin(t * (fast ? 15 : 8))) * .2 * Math.min(1, speed / 4), lean: b.vd * .018 + Math.sin(t * (fast ? 15 : 8)) * .06 * Math.min(1, speed / 3) }); }
      for (let i = 0; i < 14; i++) { const x = cam.x + Math.sin(i * 77 + t * .23) * 13, z = cam.z + Math.cos(i * 31 + t * .19) * 15; world.dot(x, 1.2 + Math.sin(t + i) * .8, z, .22, hex('#d8ff90'), .35 + Math.sin(t * 2.4 + i * 2) * .35); }
      A.bits(dt); const side = slim ? 15.5 : 11; cam.x += (hold(b.d, -side, side) - cam.x) * Math.min(1, dt * 6); cam.z += (hold(b.z + (demo?.o.up || 0), slim ? 13 : 9, LONG - 9) + (over ? 4 : 0) - cam.z) * Math.min(1, dt * 6); const j = () => (say() - .5) * shake * .5, q = 1 + zoom * .08;
      world.draw(dt, [cam.x + j(), H * q + j(), cam.z - B * q], [cam.x, 0, cam.z + .5], { wide: slim ? .98 : .92, z: 0 });
      hud(k, t);
    }
    function hud(k, t) {
      const m = g.W / 2, { c } = k;
      // Over each head: how sure they are, then ! or ?.
      for (const f of guards) { if (f.mode === 'sleep') continue; const s = world.spot(f.x, f.tall * 1.42 + .7, f.z); const mark = f.mode === 'chase' ? '!' : f.mode === 'check' || f.mode === 'search' ? '?' : ''; if (!s || !mark && f.sure < .06) continue; const x = s[0] * g.W, y = s[1] * 600; if (x < 0 || x > g.W || y < 50 || y > 600) continue; k.oval('rgba(20,24,44,.75)', x, y, 17, 17); if (mark) k.text(mark, x, y + 10, 29, mark === '!' ? '#ff6858' : '#ffd070'); if (f.sure > .05 && f.mode !== 'chase') { c.strokeStyle = f.sure > .6 ? '#ff6858' : '#ffd070'; c.lineWidth = 5; c.beginPath(); c.arc(x, y, 15, -1.571, -1.571 + f.sure * 6.283); c.stroke(); } }
      if (over) return A.words(k, 0, 9, []);
      if (button.was !== act?.name) { button.was = act?.name; if (act) label.textContent = act.name; button.el.classList.toggle('ready', !!act); }
      if (demo) { lesson(k); if (hidden()) k.text('Hidden', m, 545, 24, '#a0e8b0'); return; }
      const w = 32; k.round('rgba(20,24,44,.55)', m - 100, 64, 200, 40, 20); for (let i = 0; i < ALL; i++) { const x = m + (i - 2) * w, on = i < got; c.globalAlpha = on ? 1 : .32; k.round(on ? '#fff2c8' : '#fff', x - 6, 74, 12, 20, 2); k.round(on ? '#e84838' : '#fff', x - 9, 71, 18, 5, 2); k.round(on ? '#e84838' : '#fff', x - 9, 92, 18, 5, 2); c.globalAlpha = 1; }
      if (key && !open.D) { k.oval('#f8d038', m + 122, 78, 8, 8); k.oval('#2c3462', m + 122, 78, 3.5, 3.5); k.round('#f8d038', m + 120, 84, 4, 16, 1); k.round('#f8d038', m + 122, 94, 8, 4, 1); }
      for (let i = 0; i < MOST; i++) { c.globalAlpha = i < rocks ? 1 : .28; k.oval('#1c2440', m + (i - 2.5) * 17, 117, 6.500, 6); k.oval('#d8d4e4', m + (i - 2.5) * 17, 117, 5, 4.500); c.globalAlpha = 1; }
      // The way to the closest scroll, or the gate, and to anyone who's after you.
      const point = (x, z, color, big) => { const s = world.spot(x, .5, z), X = s ? s[0] * g.W : -9, Y = s ? s[1] * 600 : -9; if (X > 6 && X < g.W - 6 && Y > 60 && Y < 594) return; const a = Math.atan2(-(z - b.z), x - b.d), r = Math.min(m - 26, 230), px = m + Math.cos(a) * r, py = 330 + Math.sin(a) * Math.min(205, r * 1.35), T_ = (e, n) => [px + Math.cos(a + e) * n, py + Math.sin(a + e) * n]; k.poly('rgba(20,24,44,.6)', T_(0, big + 5), T_(2.4, big + 4), T_(-2.4, big + 4)); k.poly(color, T_(0, big), T_(2.4, big - 1), T_(-2.4, big - 1)); };
      const next = scrolls.filter(q => !q.got).sort((p, q) => Math.hypot(p.x - b.d, p.z - b.z) - Math.hypot(q.x - b.d, q.z - b.z))[0]; if (next) point(next.x, next.z, '#f8d038', 14); else point(...at(13, 0), '#7df0a0', 17); for (const f of guards) if (f.mode === 'chase') point(f.x, f.z, '#ff5848', 17);
      if (dark > 0) { c.fillStyle = `rgba(12,14,36,${hold(dark > .75 ? (1.5 - dark) * 2 : dark * 1.4, 0, 1)})`; c.fillRect(0, 0, g.W, 600); } if (b.crawl > 0) { c.fillStyle = `rgba(12,14,36,${1 - Math.abs(b.crawl - .5) * 2})`; c.fillRect(0, 0, g.W, 600); }
      if (hidden() && clock > 0) k.text('Hidden', m, 545, 24, '#a0e8b0');
    }
    if (!learned && !S.still) teach(0);
    g.stage((k, t, dt) => { if (demo) { acted(dt); show(k, t, dt); return; } clock += dt; if (clock > 0 && !over) { pad.tick(dt); move(dt); if (dark <= 0) for (const f of guards) guard(f, dt); } if (over) { b.z += 4 * dt; } show(k, t, dt); if (!over) A.words(k, dt, clock, ['Stay out of the guards\u2019 sight', 'Go around, hide or throw a stone']); }, pad.hands);
    S.course.now = { kind: 'sneak', b, pad, T, guards, grid, get, at, cellOf, solid, blind, scrolls, holes, barrels, lamps, coins, open, bright, look, sight, spies, guard, hear, touch, world, hidden, piles, gongs, skip: taught, get demo() { return demo; }, get rocks() { return rocks; }, set rocks(v) { rocks = v; }, get act() { return act; }, get key() { return key; }, get hits() { return hits; }, get alarms() { return alarms; }, get got() { return got; }, get money() { return money; }, get clock() { return demo ? demo.n * 9 + demo.t - 40 : clock; }, set clock(v) { clock = v; } };
    function finish() { if (over) return; over = true; const n = 92 - alarms * 4 - hits * 8 - Math.max(0, clock - 300) / 15 + Math.min(12, money); A.end(done, hits > 9 ? Math.min(28, n) : Math.max(32, n)); }
  });
})();
