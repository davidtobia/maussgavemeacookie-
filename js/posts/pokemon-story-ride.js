/* Story: the ride out of the city on the motorcycle, through open country. Hold anywhere for gas and slide to steer.
   There are ramps, rooftops and bridges to find, others racing, and police to shoot at. Nothing here can be lost: getting hit costs
   points and time. The world it's drawn in is pokemon-world.js. */
(() => {
  const S = PokemonStory, M = PokemonMinis, W3 = PokemonWorld, { any, mix: shuffle } = M;
  const { KINDS, moves, dog, wear } = S, { hex, mix, hold, smooth, noise, hash, place } = W3;
  const old = S.scenes.bike;
  const C = Object.fromEntries(Object.entries({ road: '#50526a', line: '#f4f0dc', walk: '#8f8da6', lot: '#6a6884', grass: '#86b85a', grass2: '#a5c862', rice: '#8fcf6e', paddy: '#8cc4d6', dirt: '#b98f62', moss: '#5d9a58', moss2: '#74ad5c', cliff: '#a87f62', sand: '#ecd3a0', snow: '#f1f5ff', ice: '#c4dcf2', rock: '#7d86a4', wood: '#b9804a', wood2: '#8a5a34', red: '#d8402f', dark: '#2a2c3c', concrete: '#a3a2b4', white: '#f6f4ec', gold: '#f8d038' }).map(([k, v]) => [k, hex(v)]));
  const G = 15.5, LONG = 2300;

  /* ---------- where it goes ---------- */
  const EDGE = [470, 950, 1420, 1880];
  // How much of each part there is at z: city, fields, forest, coast, snow.
  const parts = z => { const s = EDGE.map(e => smooth(e - 35, e + 35, z)); return [1 - s[0], s[0] * (1 - s[1]), s[1] * (1 - s[2]), s[2] * (1 - s[3]), s[3]]; };
  const line = z => (Math.sin(z * .0052) * 46 + Math.sin(z * .0131 + 1) * 15) * smooth(60, 320, z);
  const high = z => 5 - 2 * smooth(440, 540, z) + 22 * smooth(940, 1380, z) + 3.2 * Math.sin(z * .024) * smooth(960, 1010, z) * (1 - smooth(1370, 1430, z)) - 9 * smooth(1400, 1500, z) + 44 * smooth(1880, 2280, z);
  const between = (a, b, z, s = 7) => smooth(a - s, a, z) * (1 - smooth(b, b + s, z));
  function ground(d, z) {
    const a = Math.abs(d), p = parts(z);
    let y = 0;
    if (p[1]) y += p[1] * (-.45 * smooth(9, 13, a) + 46 * smooth(110, 260, a) * (.4 + noise(d / 60, z / 70)));
    if (p[2]) y += p[2] * (smooth(9, 42, a) * (noise(d / 28, z / 30) * 9 - 2) + 60 * smooth(70, 240, a));
    if (p[3]) y += p[3] * (d > 0 ? -21 * smooth(15, 36, d) - 12 * smooth(60, 120, d) : 25 * smooth(20, 62, a) * (.5 + noise(d / 24, z / 26)) + 50 * smooth(90, 220, a));
    if (p[4]) y += p[4] * (smooth(10, 60, a) * 20 * (.4 + noise(d / 30, z / 40)) + 80 * smooth(60, 230, a) + smooth(9, 14, a) * noise(d / 7, z / 9) * 1.6);
    const river = between(694, 738, z), cove = between(1558, 1598, z) * smooth(-17, -11, d), gorge = between(2142, 2186, z);
    if (river) y += (-high(z) - 3 - y) * river;
    if (cove) y += (-high(z) - 5 - y) * cove;
    if (gorge) y += (-34 - y) * gorge;
    return y;
  }
  function paint(d, z, y, steep) {
    const a = Math.abs(d), p = parts(z), n = noise(d / 9, z / 11);
    if (y < .5 && p[4] < .5) return p[3] > .5 && y > -4 ? C.sand : C.dirt;
    const cut = between(694, 738, z, 2) + between(1558, 1598, z, 2) + between(2142, 2186, z, 2);
    if (a < 7.7 && cut < .5) { if (a > 7) return p[2] > .5 ? C.dirt : p[4] > .5 ? C.snow : C.line; return mix(mix(C.road, C.dirt, p[2]), C.ice, p[4] * .9); }
    const city = a < 13 ? C.walk : C.lot, k = Math.floor(d / 13) * 7 + Math.floor(z / 17) * 13, field = a < 13 ? C.grass : a > 105 ? mix(C.moss, C.grass, n) : [C.rice, C.paddy, C.grass2, C.rice, C.paddy][((k % 5) + 5) % 5], forest = steep > .9 ? C.cliff : mix(C.moss, C.moss2, n), coast = steep > .75 ? mix(C.cliff, C.sand, n * .5) : mix(C.grass, C.grass2, n), snow = steep > 1.1 ? C.rock : mix(C.snow, C.ice, n * .5);
    return [city, field, forest, coast, snow].reduce((o, c, i) => o.map((v, j) => v + c[j] * p[i]), [0, 0, 0]);
  }
  const SKY = [['#f59a7c', '#935a9e', '#2f2c68', .5, [.9, .82, 1.04], '#ff9a70'], ['#ffdca6', '#f7a886', '#6f83c8', 0, [1.1, 1.02, .92], '#ffcf90'], ['#f8cdd6', '#c096cc', '#586cc0', 0, [1.04, .98, 1.02], '#ffc4b0'], ['#ffd08c', '#ff8e74', '#5660b6', .1, [1.12, .97, .9], '#ffb870'], ['#c3dcf6', '#86a4e6', '#2b3a88', 1, [.96, 1.02, 1.14], '#ffe6c8']].map(s => [hex(s[0]), hex(s[1]), hex(s[2]), s[3], s[4], hex(s[5])]);
  const sky = z => { const p = parts(z), of = i => [0, 1, 2].map(j => p.reduce((n, w, k) => n + w * SKY[k][i][j], 0)); return { s0: of(0), s1: of(1), s2: of(2), star: p.reduce((n, w, k) => n + w * SKY[k][3], 0), tint: of(4), sun: of(5), lo: hex('#2b6a94') }; };

  // Everything built along the way.
  function layout() {
    const solids = [], bumps = [], coins = [], gates = [], add = (d, w, z0, z1, y0, y1, o = {}) => { const s = { d, w, z0, z1, y0, y1, ...o }; solids.push(s); return s; };
    const deck = { under: 1.1, color: C.road, side: C.concrete, stripe: C.line }, planks = { under: .5, color: C.wood, side: C.wood2 }, arrows = { color: C.wood, side: C.wood2, build: chevrons };
    // A row of coins, and the arc a jump makes from the end of a ramp.
    const row = (d, z0, z1, h = 1.2, step = 7) => { for (let z = z0; z <= z1; z += step) coins.push({ d, z, h }); };
    const arc = (d, z, y, slope, v = 37, n = 8) => { for (let i = 1; i <= n; i++) { const s = i * 6.2, h = y + 1.2 + slope * s - .5 * G * (s / v) ** 2; if (h > .8) coins.push({ d, z: z + s, h, rel: true }); } };
    const ramp = (d, w, z0, z1, y, o = arrows, coinsToo = true, from = 0) => { add(d, w, z0, z1, from, y, o); if (coinsToo) arc(d, z1, y, (y - from) / (z1 - z0)); };
    // The city: the expressway on the right, roofs on the left, towers behind.
    ramp(11, 8, 112, 160, 9, { ...arrows, color: C.road, side: C.concrete }, false); add(12, 12, 160, 258, 9, 9, deck); row(12, 168, 250, 1.2); add(12, 8, 244, 258, 9, 11.2, arrows); add(12, 12, 282, 372, 8, 8, deck); row(13, 292, 350); add(12, 8, 358, 372, 8, 10, arrows); add(12, 12, 396, 440, 7, 7, deck); add(12, 12, 440, 492, 7, 0, { ...deck, under: undefined });
    ramp(-14, 10, 74, 112, 6, arrows, false); const roofs = [[112, 158, 6], [176, 222, 6.6], [242, 288, 5.6], [306, 352, 6.4]]; roofs.forEach(([a, b, y], i) => { add(-20, 17, a, b, y, y, { color: hex(['#c9b6d6', '#b9c6e0', '#e0c0b4', '#bcd4c8'][i]), side: hex(['#7a5f96', '#56689c', '#a8685c', '#5c8a7c'][i]), build: windows }); add(-20, 17, b - 11, b, y, y + 2, arrows); row(-19, a + 8, b - 14); });
    for (let i = 0; i < 40; i++) { const right = i % 2, z = 20 + (i >> 1) * 23 + hash(i, 3) * 8, left = !right && z > 70 && z < 366; add(right ? 30 + hash(i, 1) * 12 : left ? -46 - hash(i, 1) * 8 : -26 - hash(i, 1) * 10, 15 + hash(i, 4) * 6, z, z + 15 + hash(i, 5) * 5, 16 + hash(i, 2) * 44, 0, { flat: true, color: hex(['#5c5486', '#4a5c94', '#7c527c', '#4c6a8c', '#8a5a68'][i % 5]), side: hex(['#6e6498', '#566aa6', '#8c5e8c', '#587aa0', '#9c6876'][i % 5]), build: windows }); }
    for (let i = 0; i < 26; i++) { const s = i % 2 ? 1 : -1, z = 10 + i * 18; add(s * (58 + hash(i, 8) * 40), 24, z, z + 20, 24 + hash(i, 9) * 60, 0, { flat: true, color: hex('#4c4a80'), side: hex(['#565492', '#4a5890', '#6c4e82'][i % 3]), build: windows }); }
    // Fields: hay, a broken bridge, and a small one that isn't.
    ramp(-3.5, 6, 556, 574, 3.6); ramp(9, 6, 604, 624, 4); ramp(0, 9, 664, 692, 5, { ...arrows, color: C.red, side: hex('#a02c24') }); add(0, 8, 708, 724, 3.4, 3.4, { ...planks, color: C.red, side: hex('#a02c24') }); add(-36, 7, 682, 750, .3, .3, { ...planks, color: C.wood }); row(-36, 686, 746, 1.2, 9);
    gates.push({ d: 0, z: 812 }, { d: 0, z: 830 }, { d: 0, z: 848 }); row(0, 780, 806); ramp(5, 6, 872, 890, 3.8); row(-22, 880, 930);
    // The forest: a path of planks up in the trees, and a tunnel of gates.
    ramp(13, 6, 1030, 1060, 7.5, arrows, false); add(13, 6, 1060, 1122, 7.5, 7.5, planks); row(13, 1066, 1108); add(13, 6, 1110, 1122, 7.5, 9.3, arrows); add(13, 7, 1142, 1200, 7, 7, planks); row(13, 1150, 1184); add(13, 7, 1188, 1200, 7, 9, arrows);
    ramp(-5, 6, 1000, 1018, 3.6); for (let z = 1244; z < 1330; z += 9) gates.push({ d: 0, z, quiet: z > 1250 }); row(0, 1250, 1326, 1.2, 9); ramp(3, 7, 1350, 1370, 4.4);
    // The coast: a jump over the cove, and rocks out in the water.
    row(-5, 1450, 1510); ramp(1, 9, 1530, 1558, 5.6); row(-22, 1552, 1606);
    ramp(11, 6, 1622, 1644, 3.4, arrows, false); [[27, 1664, 1692, -4], [30, 1712, 1740, -5], [25, 1760, 1790, -5]].forEach(([d, a, b, y], i) => { add(d, 14, a, b, y, y, { color: C.grass, side: C.cliff }); add(d, 7, b - 10, b, y, y + 2.2, arrows); row(d, a + 6, b - 8); }); ramp(-4, 7, 1690, 1712, 4.6); gates.push({ d: 0, z: 1800 }); row(0, 1806, 1850);
    // The mountain: snow, and one last jump.
    ramp(-6, 6, 1930, 1950, 4); ramp(6, 6, 1996, 2018, 4.6); gates.push({ d: 0, z: 2076 }, { d: 0, z: 2090 }); ramp(0, 11, 2102, 2143, 10, { ...arrows, color: C.ice, side: hex('#8fb4dc') }); add(26, 8, 2134, 2196, .2, .2, { under: 2.4, color: C.ice, side: hex('#8fb4dc') }); row(26, 2140, 2190, 1.2, 9); row(0, 2230, 2290);
    // Trees and rocks to go around.
    for (let i = 0; i < 520; i++) { const z = 480 + hash(i, 11) * (LONG - 440), p = parts(z), s = hash(i, 12) < .5 ? -1 : 1, d = s * (12 + hash(i, 13) ** 1.6 * 95); if (solids.some(o => z > o.z0 - 4 && z < o.z1 + 26 && Math.abs(d - o.d) < o.w / 2 + 3)) continue; if (ground(d, z) + high(z) < 1.2 || p[1] > .5 && hash(i, 14) < .72 || p[3] > .5 && hash(i, 14) < .55 || p[1] > .5 && Math.abs(d) > 60) continue; bumps.push({ d, z, r: .7, h: 6, kind: p[4] > .5 ? 'pine' : p[2] > .5 ? hash(i, 15) < .45 ? 'pink' : hash(i, 15) < .8 ? 'round' : 'pine' : hash(i, 15) < .5 ? 'round' : 'rock', s: .8 + hash(i, 16) * .7 }); }
    for (const o of solids) if (o.flat) o.y1 = o.y0;
    return { solids, bumps, coins, gates };
  }
  function chevrons(s, o, a, b, top) { const at = (z, q) => [line(z) + o.d + q * o.w / 2, top(o, z) + .06, z]; if (a !== o.z0 && o.z1 - o.z0 < 60) return; for (let z = o.z0 + 2; z < o.z1 - 3; z += 5) { const c = C.gold; s.quad(at(z, -.8), at(z + 1.6, -.8), at(z + 3.4, 0), at(z + 1.8, 0), c, .8); s.quad(at(z + 1.8, 0), at(z + 3.4, 0), at(z + 1.6, .8), at(z, .8), c, .8); } }
  function windows(s, o, a, b, top) {
    const X = z => line(z) + o.d, n = Math.floor(o.y0 / 3.4), glow = [hex('#ffe09a'), hex('#ffc878'), hex('#9fd8ff')];
    for (let j = 0; j < n; j++) { const y = high(o.z0) + 1.6 + j * 3.4; if (y + 1.6 > top(o, a)) break;
      if (a === o.z0) for (let q = -o.w / 2 + 1.4; q < o.w / 2 - 2; q += 2.9) { if (hash(q * 7 + o.d, j + a) < .42) continue; const c = glow[Math.floor(hash(q, j * 3 + a) * 3)], x = X(a) + q, z = a - .06; s.quad([x, y, z], [x, y + 1.7, z], [x + 1.6, y + 1.7, z], [x + 1.6, y, z], c, 1); }
      const side = o.d > 0 ? -1 : 1; for (let z = a + 1.4; z < b - 2; z += 3.1) { if (hash(z * 3 + o.d, j) < .42) continue; const x = X(z) + side * (o.w / 2 + .06) , x2 = X(z + 1.6) + side * (o.w / 2 + .06), c = glow[Math.floor(hash(z, j * 5) * 3)]; s.quad([x, y, z], [x, y + 1.7, z], [x2, y + 1.7, z + 1.6], [x2, y, z + 1.6], c, 1); } }
    // A sign down the front of some.
    if (a === o.z0 && o.y0 > 14 && hash(o.d, a) < .6) { const x = X(a) + (o.d > 0 ? -1 : 1) * o.w * .5, c = [hex('#ff5a7c'), hex('#5ad8ff'), hex('#ffd040'), hex('#7df0a0')][Math.floor(hash(a, 2) * 4)], y = high(a) + 5; s.box(x + (o.d > 0 ? -.8 : .8), y, a + 2, 1.5, 7, .5, c, { glow: 1 }); for (let i = 0; i < 4; i++) s.box(x + (o.d > 0 ? -.8 : .8), y + .7 + i * 1.6, a + 1.72, .8, .8, .1, C.white, { glow: 1 }); }
  }
  function torii(s, x, y, z, k = 1) { const r = C.red; [-1, 1].forEach(q => { s.cone(x + q * 4.6 * k, y, z, .42 * k, 7 * k, r, { sides: 6, top: .34 * k }); s.box(x + q * 4.6 * k, y, z, 1.1 * k, .6, 1.1 * k, C.dark); }); s.box(x, y + 5.4 * k, z, 10.6 * k, .55 * k, .5, r); s.box(x, y + 7 * k, z, 12.6 * k, .75 * k, .8, r); s.box(x, y + 7.7 * k, z, 13.4 * k, .4 * k, 1.1, C.dark); }
  function tree(s, b) {
    const x = line(b.z) + b.d, y = high(b.z) + ground(b.d, b.z) - .2, k = b.s, z = b.z;
    if (b.kind === 'rock') { s.ball(x, y + .5 * k, z, 1.5 * k, hex('#9a94a4'), { flat: .75, seed: b.d }); return; }
    s.cone(x, y, z, .34 * k, 2.6 * k, C.wood2, { sides: 5, top: .24 * k });
    if (b.kind === 'pine') { const snow = parts(z)[4] > .5, c = snow ? hex('#5d8a94') : hex('#3f7f58'); [[2.1, 1.5, 2.8], [1.7, 3.2, 2.5], [1.2, 4.8, 2.4]].forEach(([r, h, t], i) => { s.cone(x, y + h * k, z, r * k, t * k, c.map(v => v + i * .04), { sides: 7, a: i }); if (snow) s.cone(x, y + (h + t * .45) * k, z, r * .58 * k, t * .57 * k, C.snow, { sides: 7, a: i }); }); }
    else { const c = b.kind === 'pink' ? [hex('#f4a6c4'), hex('#fbc6da')] : [hex('#6fae52'), hex('#8cc460')]; s.ball(x, y + 3.9 * k, z, 1.9 * k, c[0], { seed: b.z }); s.ball(x + 1.1 * k, y + 3.3 * k, z + .5, 1.35 * k, c[1], { seed: b.d }); s.ball(x - 1.1 * k, y + 3.5 * k, z - .4, 1.4 * k, c[1], { seed: b.d + 1 }); }
  }
  const scenery = map => (z0, z1, s) => {
    map.bumps.filter(b => b.z >= z0 && b.z < z1).forEach(b => tree(s, b));
    map.gates.filter(g => g.z >= z0 && g.z < z1).forEach(g => torii(s, line(g.z) + g.d, high(g.z), g.z));
    const p = parts((z0 + z1) / 2), flat = (d0, d1, a, b, c, glow = .4) => s.quad([line(a) + d0, high(a) + .05, a], [line(b) + d0, high(b) + .05, b], [line(b) + d1, high(b) + .05, b], [line(a) + d1, high(a) + .05, a], c, glow);
    if (p[2] < .5 && p[4] < .5) for (let z = Math.ceil(z0 / 10) * 10; z < z1; z += 10) if (between(690, 742, z) + between(1552, 1602, z) < .1) flat(-.16, .16, z, z + 4.5, C.line);
    if (p[0] > .5) { for (let z = Math.ceil(z0 / 20) * 20; z < z1; z += 20) { for (const q of [-9.2, 9.2]) { const x = line(z) + q, y = high(z); s.cone(x, y, z, .14, 6, C.dark, { sides: 5, top: .1 }); s.box(x - Math.sign(q) * .9, y + 5.9, z, 2, .16, .16, C.dark); s.ball(x - Math.sign(q) * 1.7, y + 5.7, z, .34, hex('#ffe6a8'), { glow: 1 }); } } for (let z = Math.ceil(z0 / 24) * 24; z < z1; z += 24) if (z > 164 && z < 436) s.box(line(z) + 12, high(z) - 1, z, 1.4, 8.4, 1.4, C.concrete); }
    if (p[1] > .5) { for (let i = 0; i < 5; i++) { const z = z0 + hash(i, z0) * 70, q = hash(i, z0 + 1) < .5 ? -1 : 1, d = q * (26 + hash(i, z0 + 2) * 50); if (between(670, 760, z, 1)) continue; const x = line(z) + d, y = high(z) - .6, w = hash(i, z0 + 3); if (w < .55) { s.box(x, y, z, 8, 3.4, 10, C.white); s.box(x, y + .8, z - 5.05, 2, 1.5, .1, hex('#ffd890'), { glow: 1 }); s.roof(x, y + 3.4, z, 11, 3.2, 12, hex(w < .28 ? '#5c6a8c' : '#a05848')); } else { s.cone(x, y, z, 1.6, 2.2, hex('#e8c860'), { sides: 7, top: 1.2 }); s.cone(x, y + 2.2, z, 1.5, 1.2, hex('#d8b04c'), { sides: 7 }); } } }
    if (p[3] > .5) { for (let i = 0; i < 3; i++) { const z = z0 + hash(i, z0 + 5) * 80, x = line(z) + 80 + hash(i, z0) * 110; s.ball(x, -1, z, 6 + hash(i, z0 + 7) * 9, hex('#8f7a80'), { flat: 1.5, seed: i }); } if (z0 <= 1640 && z1 > 1640) { const x = line(1640) + 58, z = 1660; s.ball(x, 0, z, 11, C.cliff, { flat: .5 }); for (let i = 0; i < 5; i++) s.cone(x, 4 + i * 4, z, 3 - i * .28, 4, i % 2 ? C.red : C.white, { sides: 9, top: 2.72 - i * .28 }); s.cone(x, 24, z, 1.4, 2.4, hex('#fff2b0'), { sides: 8, top: 1.4, glow: 1 }); s.cone(x, 26.4, z, 2, 1.8, C.red, { sides: 8 }); } }
    if (z0 <= LONG && z1 > LONG) torii(s, line(LONG), high(LONG), LONG, 1.7);
  };

  /* ---------- what rides ---------- */
  function wheel(s, x, y, z, r, w, color) { const n = 10; for (let i = 0; i < n; i++) { const a = i / n * 6.2832, b = (i + 1) / n * 6.2832, P = (q, t, k = 1) => [x + q * w / 2, y + Math.sin(t) * r * k, z + Math.cos(t) * r * k]; s.quad(P(-1, a), P(-1, b), P(1, b), P(1, a), color); for (const q of [-1, 1]) { s.tri(P(q, a), P(q, b), [x + q * w / 2, y, z], color); s.tri(P(q * 1.04, a, .55), P(q * 1.04, b, .55), [x + q * w * .54, y, z], hex('#c4ccd8')); } } }
  const bikeOf = color => s => { wheel(s, 0, .42, -.85, .42, .26, C.dark); wheel(s, 0, .42, .9, .42, .22, C.dark); s.box(0, .5, 0, .42, .42, 1.3, hex('#70788c')); s.box(0, .78, .25, .56, .34, .9, color, { taper: .85 }); s.box(0, .82, -.65, .5, .2, .7, C.dark); s.box(0, .92, -1, .46, .22, .36, color); s.box(0, .96, -1.2, .34, .12, .06, hex('#ff5048'), { glow: 1 }); s.box(0, .9, .86, .4, .44, .3, color); s.box(0, 1.02, 1.03, .28, .2, .06, hex('#fff4c0'), { glow: 1 }); s.box(0, 1.2, .62, 1.1, .08, .08, C.dark); [-1, 1].forEach(q => { s.box(q * .3, .32, -.7, .14, .14, .9, hex('#d8dee8')); s.box(q * .5, 1.18, .58, .16, .14, .2, C.dark); }); };
  const carOf = s => { [[-1, -1.5], [1, -1.5], [-1, 1.5], [1, 1.5]].forEach(([q, z]) => wheel(s, q, .45, z, .45, .34, C.dark)); s.box(0, .42, 0, 2.2, .75, 4.7, C.white); s.box(0, .44, 0, 2.26, .34, 4.74, hex('#22263c')); s.box(0, 1.17, -.2, 1.9, .72, 2.4, hex('#7cb4dc'), { taper: .82, top: C.white }); s.box(-.45, 1.9, -.2, .7, .22, .4, hex('#ff4038'), { glow: 1 }); s.box(.45, 1.9, -.2, .7, .22, .4, hex('#4080ff'), { glow: 1 }); [-1, 1].forEach(q => { s.box(q * .8, .7, -2.38, .4, .2, .06, hex('#ff5048'), { glow: 1 }); s.box(q * .8, .7, 2.38, .4, .2, .06, hex('#fff4c0'), { glow: 1 }); }); };
  const heliOf = s => { s.ball(0, 0, 0, 1.7, hex('#33508c'), { flat: .9 }); s.box(0, -.5, .9, 1.9, 1.1, 1.5, hex('#a4d4f4'), { taper: .8 }); s.box(0, .1, -3, .5, .5, 4, hex('#33508c')); s.box(0, .3, -5, .2, 1.6, .7, hex('#33508c')); s.box(0, 1.4, 0, .3, .6, .3, C.dark); [-1, 1].forEach(q => s.box(q, -1.9, 0, .16, .16, 3.4, C.dark)); };
  const bladeOf = s => { s.box(0, 0, 0, 9.4, .08, .4, hex('#4a4e60')); s.box(0, 0, 0, .4, .08, 9.4, hex('#4a4e60')); };
  const coinOf = s => { const n = 12; for (const q of [-1, 1]) for (let i = 0; i < n; i++) { const a = i / n * 6.2832, b = (i + 1) / n * 6.2832; s.tri([Math.cos(a) * .62, Math.sin(a) * .62, q * .09], [Math.cos(b) * .62, Math.sin(b) * .62, q * .09], [0, 0, q * .14], i % 2 ? hex('#ffe068') : hex('#f8c828'), .7); } };
  const fujiOf = s => { const n = 14, R = 250, P = (i, r, y) => { const a = i / n * 6.2832; return [Math.cos(a) * r, y, Math.sin(a) * r]; }; for (let i = 0; i < n; i++) { const w = i % 2 ? 1 : .94, j = i % 2 ? 78 : 92, J = i % 2 ? 92 : 78, r = y => R * (1 - y / 140) ** 1.25 + 14; s.quad(P(i, R, 0), P(i, r(j), j), P(i + 1, r(J), J), P(i + 1, R, 0), hex('#8a7cb8').map(v => v * w), 1); s.quad(P(i, r(j), j), P(i, 24, 122), P(i + 1, 24, 122), P(i + 1, r(J), J), C.white.map(v => v * (.9 + .1 * w)), 1); } };

  /* ---------- the ride ---------- */
  S.scene('bike', { chapter: 2, step: 29, name: 'The motorcycle', skip: g => g.go('away'), async run(g) {
    const map = layout(), world = W3.open(g.root, { line, high, ground, paint, sky, water: 0, waves: .35, fog: [120, 430], reach: 6, solids: map.solids, bumps: map.bumps, things: scenery(map) });
    if (!world) return old.run(g);
    g.unflag('byski', 'byboat', 'bytrain', 'bybike'); g.flag('bybike');
    g.see = true;
    g.leave = () => world.close();
    const model = { me: world.model(bikeOf(hex('#e0402f'))), car: world.model(carOf), cop: world.model(bikeOf(hex('#f0f2f8'))), heli: world.model(heliOf), blade: world.model(bladeOf), coin: world.model(coinOf), fuji: world.model(fujiOf) }, TEAM = ['#3f8ae0', '#38b060', '#e8a820'], racerBikes = TEAM.map(c => world.model(bikeOf(hex(c))));
    const bar = S.bar(g), pops = [], shots = [], bits = [], foes = [], nets = [];
    const b = { x: line(8), y: high(8), z: 8, v: 0, vy: 0, yaw: 0, air: 0, spin: 0, turn: 0, lean: 0, pitch: 0, squash: 0, boost: 0, safe: 0, slope: 0 };
    const riders = shuffle(g.deck.who.filter(id => id !== g.hero)).slice(0, 3).map((id, i) => ({ id, i, z: 14 + i * 5, d: [-4.5, 4.5, -1.5][i], x: 0, y: 5, v: 0, base: 33.5 + i * 1.4, out: 0, vy: 0 }));
    let gas = false, steer = 0, from = null, points = 0, shown = 0, playing = false, over = false, next = 150, fire = 0, cam = null, shake = 0, wide = 1.3, still = 0, best = 0, high_ = null, cx = 0, done = 0, told = 0;
    const tag = document.createElement('span'); tag.className = 'yen'; g.tools = [tag];
    const pop = (text, n = 0, color = '#fff') => { points = Math.max(0, points + n); pops.unshift({ text: n ? `${text ? text + ' ' : ''}${n > 0 ? '+' : '\u2212'}${Math.abs(n)}` : text, t: 0, color }); if (pops.length > 4) pops.pop(); };
    const burst = (x, y, z, n, color, s = 9, r = .5) => { for (let i = 0; i < n && bits.length < 260; i++) bits.push({ x, y, z, vx: (Math.random() - .5) * s * 2, vy: Math.random() * s, vz: (Math.random() - .5) * s * 2 + b.v * .5, r: r * (.5 + Math.random()), t: 0, life: .5 + Math.random() * .5, color }); };
    const kindColor = k => hex(KINDS[k].color);

    /* ---------- moves ---------- */
    const targets = () => [...foes.filter(f => !f.gone), ...riders.filter(r => !(r.out > 0))].filter(f => f.z - b.z > -4 && f.z - b.z < 62);
    function attack(o) { shots.push({ kind: bar.now, q: 0, x: b.x, y: b.y + 1.6, z: b.z, o }); M.sound('flick'); }
    function land(s) {
      const f = s.o, c = kindColor(s.kind);
      burst(f.x, f.y + 1, f.z, 12, c, 8, .6);
      if (f.id) { if (f.out > 0) return; f.out = 2.4; pop(M.nameOf(f.id), 100, KINDS[s.kind].color); return; }
      const hurt = (o, n) => { o.hp -= n; o.hit = .2; if (o.hp <= 0 && !o.gone) { o.gone = .01; o.vy = 12; burst(o.x, o.y + 1, o.z, 26, hex('#ffb040'), 13, 1.1); burst(o.x, o.y + 1, o.z, 12, hex('#fff4c0'), 9, .8); shake = Math.max(shake, .5); pop('', { car: 250, cop: 200, heli: 350 }[o.kind], '#f8d038'); M.sound('punch'); } };
      hurt(f, s.kind === 'force' ? 2 : 1.4);
      if (s.kind === 'spark') foes.filter(o => o !== f && !o.gone && Math.hypot(o.x - f.x, o.z - f.z) < 16).forEach(o => { hurt(o, 1); for (let i = 0; i < 7; i++) bits.push({ x: f.x + (o.x - f.x) * i / 7, y: f.y + 1.5, z: f.z + (o.z - f.z) * i / 7, vx: 0, vy: 0, vz: b.v * .8, r: .7, t: 0, life: .3, color: c }); });
      if (s.kind === 'fire') f.burn = 2; if (s.kind === 'ice') f.cold = 2.2; if (s.kind === 'water') f.push = Math.sign(f.x - b.x) || 1; if (s.kind === 'mind') f.lost = 2.5;
    }
    const tapAt = (px, py) => targets().map(o => { const s = world.spot(o.x, o.y + 1, o.z); return s && [o, Math.hypot(s[0] * g.W - px, s[1] * 600 - py)]; }).filter(s => s && s[1] < 64).sort((a, c) => a[1] - c[1])[0]?.[0];

    /* ---------- riding ---------- */
    function back() { const z = b.z + 14; let to = z; while (ground(0, to) < -1.5) to += 6; b.z = to; b.x = line(to); b.y = high(to) + 3; b.vy = 0; b.v = 16; b.yaw = 0; b.safe = 2; b.spin = 0; }
    function crash(side, soft) { if (b.safe > 0) return; b.safe = 1.1; b.v *= soft ? .72 : .4; b.yaw = hold(b.yaw + side * .35, -1, 1); shake = .8; M.sound('punch'); burst(b.x, b.y + 1, b.z, 10, C.gold, 8); if (points > 0) pop('', -Math.min(points, 30), '#ff8078'); }
    function ride(dt) {
      const top = b.boost > 0 ? 58 : 41, air = b.air > 0;
      b.boost -= dt; b.safe -= dt;
      const off = Math.abs(b.x - line(b.z)) > 8.5 && !b.on, grip = off && !air ? .84 : 1;
      if (!air) b.v += (gas || b.boost > 0 ? 24 * Math.max(0, 1 - b.v / (top * grip)) - (b.v > top * grip ? 10 : 0) : -11) * dt; b.v = Math.max(0, b.v);
      const road = Math.atan2(line(b.z + 6) - line(b.z - 2), 8);
      b.turn += (steer - b.turn) * Math.min(1, dt * 9);
      b.yaw += b.turn * (air ? .55 : 1.75) * Math.min(1, b.v / 9) * dt;
      if (Math.abs(steer) < .12) b.yaw += (road - b.yaw) * Math.min(1, dt * 1.5);
      b.yaw = hold(b.yaw, road - 1.05, road + 1.05);
      const nx = b.x + Math.sin(b.yaw) * b.v * dt, nz = b.z + Math.cos(b.yaw) * b.v * dt, hit = world.wall(nx, nz, b.y);
      if (hit) { if (hit.o.kind) { crash(hit.side, true); hit.o.gone = true; setTimeout(() => { hit.o.gone = false; }, 900); } else { const edge = line(nz) + hit.o.d + hit.side * (hit.o.w / 2 + .9); if (b.z > hit.o.z0) { b.x = edge; b.z = nz; b.v *= 1 - dt * .9; b.yaw += (road + hit.side * .06 - b.yaw) * Math.min(1, dt * 9); if (Math.random() < dt * 30) burst(b.x - hit.side * .8, b.y + .8, b.z, 1, C.gold, 5, .4); } else if (world.topOf(hit.o, hit.o.z0) - b.y < 3.2 && b.air > 0) { b.y = world.topOf(hit.o, hit.o.z0) + .1; b.vy = Math.max(b.vy, 2); b.x = nx; b.z = Math.max(nz, hit.o.z0 + .1); } else { crash(hit.side); b.x += hit.side * 48 * dt; b.z -= .5; } } }
      else { b.x = nx; b.z = nz; }
      const d = b.x - line(b.z); if (Math.abs(d) > 118) { b.x = line(b.z) + Math.sign(d) * 118; b.yaw += (road - b.yaw) * dt * 4; }
      const f = world.floor(b.x, b.z, b.y + 1.2), under = f.y;
      if (!air) {
        const drop = b.y - under;
        if (drop > .32 + b.v * dt * .35) { b.air = .001; b.vy = Math.max(-2, b.slope * b.v); b.vy = Math.min(b.vy, 17); b.spin = 0; if (b.vy > 3) M.sound('jump'); }
        else { b.slope += ((under - b.y) / Math.max(.004, b.v * dt || 1) - b.slope) * Math.min(1, dt * 16); b.slope = hold(b.slope, -1, .62); b.y = under; b.on = f.what; if (f.what && f.what !== high_ && f.what.y0 > 3 && !f.what.found) { f.what.found = true; pop('', 100, '#7df0a0'); M.sound('coin'); } high_ = f.what; }
      }
      if (b.air > 0) {
        b.air += dt; b.vy -= (gas ? G : 23) * dt; b.y += b.vy * dt; b.spin += b.turn * 6.2 * dt * (Math.abs(steer) > .55 ? 1 : 0); b.on = null;
        if (b.y <= under) {
          const t = b.air, turns = Math.floor(Math.abs(b.spin) / 6.283 + .22);
          b.y = under; b.air = 0; b.squash = Math.min(.4, -b.vy * .022); b.slope = 0; b.spin = 0; burst(b.x, b.y + .3, b.z, 9, [.95, .9, .82], 5, .7); M.sound('clunk');
          if (t > .75) { pop('Jump', Math.round(t * 60) * (turns ? 2 : 1), '#8cdcff'); best = Math.max(best, t); }
          if (turns) { pop(`${turns * 360}\u00b0`, 200 * turns, '#f8d038'); M.sound('win'); }
        }
      }
      // In the water, or down the gorge.
      if (b.y < .1 && under < 0 || b.y < high(b.z) - 20 && between(2142, 2186, b.z, 3) > .5) { burst(b.x, .5, b.z, 40, hex('#d8f0ff'), 12, .9); M.sound('splash'); if (points > 0) pop('', -Math.min(points, 50), '#ff8078'); back(); }
      map.gates.forEach(q => { if (!q.hit && b.z > q.z && b.z - q.z < 4 && Math.abs(b.x - line(q.z) - q.d) < 5 && b.y - high(q.z) < 7) { q.hit = true; b.boost = 1.7; if (!q.quiet) { pop('Boost', 50, '#ff8c78'); M.sound('crown'); } } });
      for (const q of map.coins) { if (q.got || q.z < b.z - 6 || q.z > b.z + 6) continue; const y = high(q.z) + q.h + (q.rel ? 0 : world.floor(line(q.z) + q.d, q.z, high(q.z) + 12).y - high(q.z)); if (Math.hypot(line(q.z) + q.d - b.x, y - b.y - .8, q.z - b.z) < 2.7) { q.got = true; points += 10; M.sound('coin'); burst(b.x, y, q.z, 4, C.gold, 5, .35); } }
      if (!air && gas && b.v > 6 && Math.random() < dt * 26) bits.push({ x: b.x - Math.sin(b.yaw) * 1.1, y: b.y + .25, z: b.z - Math.cos(b.yaw) * 1.1, vx: (Math.random() - .5) * 2, vy: 1 + Math.random() * 1.6, vz: b.v * .3, r: .3 + Math.random() * .3, t: 0, life: .4, color: off ? parts(b.z)[4] > .5 ? [1, 1, 1] : [.8, .7, .5] : [.86, .84, .9], soft: true });
      if (b.boost > 0) bits.push({ x: b.x - Math.sin(b.yaw) * 1.3, y: b.y + .5, z: b.z - Math.cos(b.yaw) * 1.3, vx: 0, vy: .4, vz: b.v * .5, r: .8, t: 0, life: .3, color: hex(Math.random() < .5 ? '#ffb040' : '#7cd8ff') });
    }

    /* ---------- the others ---------- */
    function others(dt, t) {
      riders.forEach(r => {
        r.out -= dt; const gap = r.z - b.z, want = playing ? r.out > 0 ? 9 : hold(r.base - gap * .16, 17, 47) : 0;
        r.v += (want - r.v) * Math.min(1, dt * 1.4); r.z += r.v * dt; const D = r.d + Math.sin(t * .5 + r.i * 2) * 1.8; r.x = line(r.z) + D;
        const f = world.floor(r.x, r.z, r.y + 1.4).y, gapHere = ground(D, r.z) < -2 && f < high(r.z) - 2; const to = gapHere ? high(r.z) + 2.4 : f; if (r.y > to + .1 || gapHere) { r.vy -= G * dt; r.y += r.vy * dt; if (r.y < to) { r.y = to; r.vy = gapHere ? 3 : 0; } } else { r.vy = hold((to - r.y) / Math.max(dt, .004), -2, 11); r.y = to; }
      });
      if (playing && !over && b.z > next && foes.filter(f => !f.gone).length < 3) { next = b.z + 95 + Math.random() * 50; const kind = b.z > 420 && Math.random() < .3 ? 'heli' : Math.random() < .5 ? 'cop' : 'car', side = Math.random() < .5 ? -1 : 1; foes.push({ kind, hp: { car: 3, cop: 2, heli: 3 }[kind], z: b.z - 16, d: b.x - line(b.z) + side * 5, x: b.x, y: b.y, v: b.v + 14, vy: 0, side, go: 12 + Math.random() * 12, wait: 3 + Math.random() * 3, who: Math.floor(Math.random() * 8), hit: 0, turn: 0 }); M.sound('bad'); }
      for (const f of [...foes]) {
        f.hit -= dt; f.t = (f.t || 0) + dt;
        if (f.gone) { f.gone += dt; f.vy -= 20 * dt; f.y += f.vy * dt; f.z += b.v * .6 * dt; f.turn += dt * 9; if (f.gone > 1.5) foes.splice(foes.indexOf(f), 1); continue; }
        ['burn', 'cold', 'lost'].forEach(k => { if (f[k] > 0) { f[k] -= dt; if (k === 'burn') { if (Math.random() < .5) bits.push({ x: f.x, y: f.y + 1.5, z: f.z, vx: 0, vy: 3, vz: f.v * .8, r: .8, t: 0, life: .4, color: hex('#ff8038') }); if (f.burn <= 0) f.hp -= 1; } } });
        if (f.hp <= 0) { f.hp = 0; land({ o: f, kind: 'fire' }); continue; }
        const me = b.x - line(b.z); f.wait -= dt;
        const ramming = f.kind !== 'heli' && f.wait < 0 && f.wait > -1.4; if (f.wait < -1.4) { f.wait = 4 + Math.random() * 3; f.side *= -1; }
        const wz = f.cold > 0 ? -30 : ramming && f.wait < -.6 ? 1 : f.go, wd = f.lost > 0 ? f.d + Math.sin(t * 5) * 9 : f.push ? f.d + f.push * 16 : ramming ? me : me * .4 + f.side * 5 + Math.sin(t * .9 + f.who) * 3; if (f.push && Math.abs(f.d) > 26) f.hp = 0, f.push = 0;
        f.v += (hold(b.v + (b.z + wz - f.z) * 1.1, 5, 62) - f.v) * Math.min(1, dt * 3); f.z += f.v * dt; f.d += hold(wd - f.d, -11 * dt, 11 * dt); f.d = hold(f.d, -40, f.kind === 'heli' ? 40 : 12); f.x = line(f.z) + f.d;
        if (f.kind === 'heli') { f.y += (Math.max(b.y, high(f.z)) + 9.5 + Math.sin(t * 2) - f.y) * Math.min(1, dt * 2); if (f.wait < 0 && f.wait > -dt * 2) { nets.push({ x: b.x + Math.sin(b.yaw) * b.v * 1.3, z: b.z + Math.cos(b.yaw) * b.v * 1.3, y: f.y, t: 0, from: [f.x, f.y, f.z] }); f.wait = 3.4; } }
        else { const y = world.floor(f.x, f.z, Math.max(f.y, b.y) + 1.4).y, low = Math.max(y, high(f.z) - 1); if (f.y > low + .1) { f.vy -= G * dt; f.y = Math.max(low, f.y + f.vy * dt); } else { f.vy = hold((low - f.y) / Math.max(dt, .004), -2, 11); f.y = low; }
          if (Math.abs(f.x - b.x) < (f.kind === 'car' ? 2 : 1.4) && Math.abs(f.z - b.z) < 2.6) { if (b.y > f.y + 1.1 && b.air > 0) { f.hp = 0; b.vy = 9; pop('Stomp', 0); } else if (Math.abs(b.y - f.y) < 1.4) crash(Math.sign(b.x - f.x) || 1, true); } }
        if (b.z - f.z > 60) foes.splice(foes.indexOf(f), 1);
      }
      for (const n of [...nets]) { n.t += dt; if (n.t > 1.3) { nets.splice(nets.indexOf(n), 1); burst(n.x, high(n.z) + .5, n.z, 8, [1, 1, 1], 5); if (Math.hypot(n.x - b.x, n.z - b.z) < 3.2 && b.y < high(n.z) + 3) crash(1, true); } }
    }

    /* ---------- drawing ---------- */
    function show(k, dt, t) {
      const hero = g.ready({ id: g.hero, ...wear(g) }), s = b.air > 0 ? 0 : Math.sin(t * 34) * .02 * Math.min(1, b.v / 20);
      b.lean += (b.turn * Math.min(1, b.v / 14) * .5 - b.lean) * Math.min(1, dt * 10); b.pitch += ((b.air > 0 ? hold(-b.vy * .03, -.45, .4) : -Math.atan(b.slope)) - b.pitch) * Math.min(1, dt * 9); b.squash = Math.max(0, b.squash - dt * 1.6);
      const yaw = b.yaw + b.spin, blink = b.safe > 0 && Math.sin(t * 36) > .3;
      if (!blink) { world.add(model.me, place(b.x, b.y + s, b.z, yaw, b.pitch, -b.lean, 1.15)); const c = Math.cos(b.spin); world.mon(hero, b.x + Math.sin(b.lean) * 1.2, b.y + .72 + s - b.pitch * .2, b.z, 2.15, { flip: c < 0, lean: b.lean * 1.1, squash: 1 - b.squash, wide: 1 + b.squash * .5, front: .75 }); }
      const low = world.floor(b.x, b.z, b.y + .5).y; world.shadow(b.x, Math.max(0, low), b.z, 1.7 - Math.min(1, (b.y - low) * .06), 1 - Math.min(.7, (b.y - low) * .05));
      riders.forEach(r => { if (Math.abs(r.z - b.z) > 220) return; const a = Math.atan2(line(r.z + 5) - line(r.z), 5), spin = r.out > 0 ? r.out * 7 : 0; world.add(racerBikes[r.i], place(r.x, r.y, r.z, a + spin, 0, 0, 1.15)); world.mon(g.ready({ id: r.id }), r.x, r.y + .72, r.z, 2.1, { front: .7, lean: spin ? Math.sin(spin) * .3 : 0 }); world.shadow(r.x, r.y, r.z, 1.6); });
      foes.forEach(f => {
        const a = Math.atan2(line(f.z + 5) - line(f.z), 5) + hold((b.x - f.x) * (f.wait < 0 ? .06 : 0), -.4, .4), white = f.hit > 0 ? [2, 2, 2] : f.cold > 0 ? [.7, 1.3, 1.8] : null;
        if (f.kind === 'heli') { const m = f.turn; world.add(model.heli, place(f.x, f.y, f.z, Math.PI + m * .4, m ? m * .3 : -.12, m, 1.25), white); world.add(model.blade, place(f.x, f.y + 2.5, f.z, t * 24, 0, 0, 1.25), null, .5); world.mon(g.ready(dog(g, f.who)), f.x, f.y - .9, f.z, 1.7, { front: 1.8 }); }
        else { world.add(model[f.kind], place(f.x, f.y, f.z, a, f.turn * .7, f.turn, f.kind === 'cop' ? 1.15 : 1), white); if (f.kind === 'cop') world.mon(g.ready(dog(g, f.who)), f.x, f.y + .72, f.z, 2.1, { front: .7, lean: f.turn }); else world.mon(g.ready(dog(g, f.who)), f.x, f.y + 1.62, f.z + .6, 1.35, { lean: f.turn }); if (!f.gone) world.shadow(f.x, f.y, f.z, f.kind === 'car' ? 2.8 : 1.6); if (f.kind === 'car') { const on = Math.sin(t * 16) > 0; world.dot(f.x + (on ? .45 : -.45), f.y + 2.1, f.z - .2, 1.6, on ? hex('#5090ff') : hex('#ff5048'), .55); } }
      });
      nets.forEach(n => { const q = n.t / 1.3, y = Math.max(0, high(n.z) + ground(n.x - line(n.z), n.z)); for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283 + t * 2; world.dot(n.x + Math.cos(a) * 3, y + .3, n.z + Math.sin(a) * 3, .35, hex('#ff5a48'), .9); } for (let i = 0; i < 5; i++) world.dot(n.from[0] + (n.x - n.from[0]) * q + (i - 2) * .5, n.from[1] + (y - n.from[1]) * q, n.from[2] + (n.z - n.from[2]) * q, .5, [1, 1, 1], .9); });
      for (const q of map.coins) if (!q.got && q.z > b.z - 8 && q.z < b.z + 150) { q.y ??= q.rel ? high(q.z) + q.h : world.floor(line(q.z) + q.d, q.z, high(q.z) + 12).y + q.h; world.add(model.coin, place(line(q.z) + q.d, q.y + Math.sin(t * 3 + q.z) * .12, q.z, t * 3 + q.z * .1, 0, 0, 1)); }
      for (const p of [...bits]) { p.t += dt; if (p.t > p.life) { bits.splice(bits.indexOf(p), 1); continue; } if (!p.soft) p.vy -= 14 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; const q = p.t / p.life; world.dot(p.x, p.y, p.z, p.r * (p.soft ? 1 + q * 1.6 : 1 - q * .6) * 1.7, p.color, (1 - q) * (p.soft ? .28 : 1)); }
      for (const s2 of [...shots]) { s2.q += dt * 3.6; const o = s2.o, col = kindColor(s2.kind); s2.x += b.v * Math.sin(b.yaw) * dt; s2.z += b.v * dt * .96; for (let i = 0; i < 9; i++) { const q = Math.max(0, Math.min(1, s2.q) - i * .035), w = s2.kind === 'spark' ? Math.sin(q * 40 + i * 9) * .9 : 0; world.dot(s2.x + (o.x - s2.x) * q + w, s2.y + (o.y + 1 - s2.y) * q + Math.sin(q * 3.14) * 1.6 + w * .4, s2.z + (o.z - s2.z) * q, (1.25 - i * .1), i < 2 ? [1, 1, 1] : col, 1 - i * .08); } if (s2.q >= 1) { shots.splice(shots.indexOf(s2), 1); land(s2); } }
      // The camera hangs behind, looking a little into the turn.
      const tall = g.W / 600 < 1, far = (tall ? 9.6 : 8.6) + b.v * .035, wantYaw = over ? b.yaw + done * .9 : b.yaw * .82 + b.turn * .1; cx += (wantYaw - cx) * Math.min(1, dt * 5.5);
      const want = [b.x - Math.sin(cx) * far, b.y + 3.9 + Math.min(3, b.air * 1.4), b.z - Math.cos(cx) * far]; if (!cam) cam = want; const q = Math.min(1, dt * 9); cam = [cam[0] + (want[0] - cam[0]) * Math.min(1, dt * 14), cam[1] + (want[1] - cam[1]) * q * .6, want[2]];
      const block = world.wall(cam[0], cam[2], cam[1] - .6, .5); if (block && !block.o.kind) { const side = Math.sign(b.x - line(b.z) - block.o.d) || 1, edge = line(cam[2]) + block.o.d + side * (block.o.w / 2 + .9); if ((edge - cam[0]) * side > 0) cam[0] = edge; }
      const under = world.floor(cam[0], cam[2], cam[1] + 2).y; if (cam[1] < under + 1.6) cam[1] = under + 1.6; if (cam[1] < 1.4) cam[1] = 1.4;
      shake = Math.max(0, shake - dt * 2.6); wide += ((tall ? 1.36 : 1.02) + b.v * .0032 + (b.boost > 0 ? .13 : 0) - wide) * Math.min(1, dt * 4); const j = () => (Math.random() - .5) * shake * .7;
      const eye = [cam[0] + j(), cam[1] + j(), cam[2]], at = [b.x + Math.sin(cx) * 7, b.y + 1.9 + b.vy * .03, b.z + Math.cos(cx) * 7];
      world.add(model.fuji, place(cam[0] - 90, Math.min(cam[1] - 34, high(b.z) - 26), cam[2] + 560));
      world.draw(dt, eye, at, { wide, roll: b.lean * -.12, z: b.z });
      hud(k, t, dt);
    }
    function hud(k, t, dt) {
      const { c } = k, v = g.W, m = v / 2;
      if (b.boost > 0 || b.v > 38) for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283 + Math.floor(t * 20) * 1.7, r = 260 + (i * 53 % 90); k.line('rgba(255,255,255,.4)', 3, [m + Math.cos(a) * r, 300 + Math.sin(a) * r], [m + Math.cos(a) * (r + 90), 300 + Math.sin(a) * (r + 90)]); }
      foes.forEach(f => { if (f.gone || !(f.wait < .5) || f.kind === 'heli') return; const s = world.spot(f.x, f.y + 3.6, f.z); if (s) k.text('!', s[0] * v, s[1] * 600, 38, '#ff6050'); });
      shown += (points - shown) * Math.min(1, dt * 9); k.text(Math.round(shown).toLocaleString('en-US'), m, 104, 34, '#f8d038');
      const at = [b, ...riders].sort((p, q) => q.z - p.z).indexOf(b) + 1; tag.textContent = ['1st', '2nd', '3rd', '4th'][at - 1];
      pops.forEach((p, i) => { p.t += dt; c.globalAlpha = hold((1.7 - p.t) * 3, 0, 1); k.text(p.text, m, 146 + i * 34, 27 * Math.min(1, .5 + p.t * 6), p.color); c.globalAlpha = 1; }); while (pops.length && pops.at(-1).t > 1.7) pops.pop();
      // How far along everyone is.
      const w = Math.min(v - 40, 380), x0 = m - w / 2; k.round('rgba(20,24,44,.55)', x0 - 4, 66, w + 8, 10, 5); SKY.forEach((s, i) => { const a = [0, ...EDGE][i] / LONG, e = [...EDGE, LONG][i] / LONG; k.box(`rgb(${s[1].map(n => Math.round(n * 255)).join()})`, x0 + a * w, 68, (e - a) * w, 6); }); riders.forEach(r => k.oval(TEAM[r.i], x0 + hold(r.z / LONG, 0, 1) * w, 71, 5, 5)); k.oval('#fff', x0 + hold(b.z / LONG, 0, 1) * w, 71, 7, 7); k.oval('#e0402f', x0 + hold(b.z / LONG, 0, 1) * w, 71, 5, 5);
      if (over) return;
      // The gas. It lights up while it's held, wherever the thumb is.
      const X = from ? hold(from[0], 70, v - 70) : m, Y = from ? hold(from[1], 300, 500) : 466, R = from ? 34 : 44;
      if (!from) { still += dt; } else still = 0;
      c.globalAlpha = from ? .6 : 1; k.oval('rgba(20,24,44,.6)', X, Y, R + 9, R + 9); k.oval(gas ? '#38c870' : '#e0402f', X, Y, R, R); k.oval('rgba(255,255,255,.25)', X, Y - R * .4, R * .7, R * .4); k.text('GAS', X, Y + 1, from ? 18 : 24, '#fff');
      if (from) { c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 7; c.beginPath(); c.arc(X, Y, R + 20, -1.57 + Math.min(0, steer * 1.4), -1.57 + Math.max(0, steer * 1.4)); c.stroke(); k.poly('#fff', [X - R - 34, Y], [X - R - 18, Y - 13], [X - R - 18, Y + 13]); k.poly('#fff', [X + R + 34, Y], [X + R + 18, Y - 13], [X + R + 18, Y + 13]); } c.globalAlpha = 1;
      if (!from && playing && still > .25) { const r = (t * 1.2) % 1; c.strokeStyle = `rgba(255,255,255,${1 - r})`; c.lineWidth = 5; c.beginPath(); c.arc(X, Y, R + 9 + r * 34, 0, 7); c.stroke(); k.text('Hold to go', m, 222, 38); k.text('Slide to steer', m, 258, 25); }
    }
    g.stage((k, t, dt) => {
      if (playing && !over) { ride(dt); if ((fire -= dt) < 0) { const o = targets().filter(f => !f.id || told > 25).sort((p, q) => Math.abs(p.z - b.z) + (p.id ? 40 : 0) - Math.abs(q.z - b.z) - (q.id ? 40 : 0))[0]; if (o) { attack(o); fire = Math.max(.45, 1 - g.num('kf') * .05); } else fire = .15; } told += dt; }
      if (over) { done += dt; b.v += (12 - b.v) * dt * 2; b.x += Math.sin(b.yaw) * b.v * dt; b.z += Math.cos(b.yaw) * b.v * dt; b.y = world.floor(b.x, b.z, b.y + 2).y; b.yaw *= .96; }
      others(dt, t); show(k, dt, t);
      if (b.z > LONG && !over) finish();
    }, { down(x, y) { from = [x, y, x]; gas = true; const o = tapAt(x, y); if (o) attack(o); }, move(x) { if (!from) return; const w = Math.min(g.W * .2, 90); if (x - from[2] > w) from[2] = x - w; if (from[2] - x > w) from[2] = x + w; const n = (x - from[2]) / w; steer = Math.abs(n) < .1 ? 0 : n; }, up() { from = null; gas = false; steer = 0; } });
    const held = new Set(), keys = e => { if (!tag.isConnected) { removeEventListener('keydown', keys); removeEventListener('keyup', keys); return; } const n = { ArrowUp: 'g', w: 'g', ArrowLeft: 'l', a: 'l', ArrowRight: 'r', d: 'r', ' ': 'f' }[e.key]; if (!n || e.target.matches?.('textarea,input')) return; e.preventDefault(); if (e.type === 'keydown') held.add(n); else held.delete(n); gas = held.has('g'); steer = (held.has('r') ? 1 : 0) - (held.has('l') ? 1 : 0); if (gas) still = 0; if (n === 'f' && e.type === 'keydown' && !e.repeat) { const o = targets().sort((p, q) => p.z - q.z)[0]; if (o) attack(o); } };
    addEventListener('keydown', keys); addEventListener('keyup', keys);
    async function finish() {
      const at = [b, ...riders].sort((p, q) => q.z - p.z).indexOf(b) + 1;
      over = true; bar.el.remove(); foes.length = nets.length = 0;
      pop(['1st', '2nd', '3rd', '4th'][at - 1], [600, 400, 250, 100][at - 1], '#f8d038'); M.sound('win');
      g.num('pnt', Math.min(99999, g.num('pnt') + Math.round(points)));
      await g.wait(3600);
      g.go('away');
    }
    S.riding = { b, foes, riders, map, get points() { return points; }, world, set gas(v) { gas = v; }, set steer(v) { steer = v; } };
    await g.wait(400);
    await g.say('bike.start', g.hero);
    playing = true;
    b.v = 6;
  } });
})();
