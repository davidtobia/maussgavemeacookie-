/* Story: the jump out of the helicopter, in a wingsuit. Down the mountains in any direction, close to the rocks and through the gaps in them.
   The land is cut out of one big mountain by WAYS, so a gap is real: there's rock on both sides and another way around it.
   The camera follows where you've been, never tips over and never shakes. Nobody can lose: touching rock only costs speed and points. */
(() => {
  const S = PokemonStory, M = PokemonMinis, W3 = PokemonWorld, { any, mix: shuffle } = M, { dog, wear, KINDS } = S;
  const { hex, mix, hold, smooth, noise, hash, place } = W3, { C, ringOf, chuteOf, copterOf, droneOf, jetOf, bladeOf, coinOf, bikeOf, trainOf, balloonOf } = S.kit;
  const say = Math.random, LONG = 2780, EDGE = [870, 1560, 2160, 2500];

  /* ---------- the ways down ---------- */
  // at: [z, x, half as wide, how high its floor is]. edge: how far its walls take to rise. roof: [from, to, how high] makes a tunnel, pay: points for finding it.
  const WAYS = [
    { at: [[-200, 0, 72, 0], [290, 0, 58, 0], [430, 0, -50, 0]], edge: 50 },
    { name: 'Ice crack', pay: 300, at: [[270, -30, 20, 0], [400, -56, 8, 0], [480, -49, 6.5, 0], [570, -65, 6.5, 2], [660, -52, 7, 0], [780, -28, 18, 0], [850, -18, 30, 0]], edge: 9 },
    { name: 'Ridge', pay: 150, at: [[270, 0, 20, 0], [390, 2, 15, 6], [500, 8, 13, 34], [590, 2, 13, 36], [690, -4, 14, 12], [780, 0, 18, 0], [850, 0, 30, 0]], edge: 16 },
    { name: 'Ice cave', pay: 200, at: [[270, 30, 20, 0], [400, 54, 12, 0], [480, 61, 11, -2], [600, 50, 11, 0], [680, 58, 11, 0], [780, 26, 18, 0], [850, 18, 30, 0]], edge: 10, roof: [446, 668, 20] },
    { at: [[690, 0, -45, 0], [800, 0, 30, 0], [940, 0, 42, 0], [1060, 0, -40, 0]], edge: 40 },
    { name: 'Narrow canyon', pay: 300, at: [[900, -28, 18, 0], [1020, -62, 8, 0], [1100, -54, 6.5, 0], [1190, -76, 6.5, 0], [1290, -58, 6.5, 0], [1390, -70, 8, 0], [1470, -36, 18, 0], [1545, -20, 30, 0]], edge: 7 },
    { name: 'River', pay: 150, at: [[900, 0, 20, 0], [1020, -6, 19, 0], [1130, 12, 16, 0], [1250, -10, 18, 0], [1370, 10, 16, 0], [1470, 0, 22, 0], [1545, 0, 30, 0]], edge: 9 },
    { name: 'High road', pay: 200, at: [[900, 28, 18, 1], [1000, 50, 14, 17], [1095, 63, 15, 43], [1300, 59, 16, 46], [1400, 50, 16, 40], [1490, 26, 18, 4], [1545, 16, 28, 0]], edge: 8 },
    { at: [[1420, 0, -45, 0], [1530, 0, 36, 0], [1640, 0, 40, 0], [1770, 0, -40, 0]], edge: 40 },
    { name: 'Temple', pay: 200, at: [[1590, -26, 18, 0], [1700, -58, 14, 22], [1850, -66, 15, 30], [2000, -54, 15, 22], [2110, -26, 20, 2], [2190, -20, 40, 0]], edge: 14 },
    { name: 'Forest', pay: 150, at: [[1590, 0, 20, 0], [1720, 6, 21, 0], [1900, -6, 21, 0], [2050, 4, 24, 0], [2190, 0, 45, 0]], edge: 14 },
    { name: 'Behind the waterfall', pay: 500, secret: true, at: [[1590, 28, 18, 0], [1680, 58, 12, 0], [1740, 66, 11, 0], [1900, 61, 11, -2], [1990, 64, 12, 0], [2090, 36, 18, 0], [2190, 20, 40, 0]], edge: 9, roof: [1738, 1984, 21] },
    { at: [[2070, 0, -60, 0], [2200, 0, 76, 0], [2480, 0, 84, 0], [3500, 0, 100, 0]], edge: 60 }
  ];
  const NAMED = WAYS.filter(w => w.name), [CRACK, , CAVE, SLOT, RIVER, MESA, TEMPLE, FOREST, HIDDEN] = NAMED;
  const put = (w, z) => { const p = w.at; let i = 0; while (i < p.length - 2 && z > p[i + 1][0]) i++; const a = p[i], b = p[i + 1], q = smooth(a[0], b[0], z); return { way: w, x: a[1] + (b[1] - a[1]) * q, w: a[2] + (b[2] - a[2]) * q, f: a[3] + (b[3] - a[3]) * q }; };
  let lastZ = NaN, lastList = [];
  // Every way that exists at z.
  const open = z => { if (z !== lastZ) { lastZ = z; lastList = WAYS.filter(w => z >= w.at[0][0] && z <= w.at.at(-1)[0]).map(w => put(w, z)); } return lastList; };
  const nearest = (x, z) => open(z).filter(o => o.w > 0).sort((a, b) => Math.abs(x - a.x) - a.w - Math.abs(x - b.x) + b.w)[0];

  /* ---------- the land ---------- */
  const DROP = [[-300, 410], [0, 356], [300, 302], [780, 238], [930, 168], [1500, 116], [1610, 66], [2110, 9], [2190, 4], [3600, 4]];
  const LEAN = DROP.map((p, i) => { const a = DROP[i - 1], b = DROP[i + 1]; if (!a || !b) return 0; const m = (p[1] - a[1]) / (p[0] - a[0]), n = (b[1] - p[1]) / (b[0] - p[0]); return m * n > 0 ? 2 * m * n / (m + n) : 0; });
  const high = z => { let i = 0; while (i < DROP.length - 2 && z > DROP[i + 1][0]) i++; const [z0, y0] = DROP[i], [z1, y1] = DROP[i + 1], L = z1 - z0, t = hold((z - z0) / L, 0, 1), T = t * t, U = T * t; return (2 * U - 3 * T + 1) * y0 + (U - 2 * T + t) * L * LEAN[i] + (3 * T - 2 * U) * y1 + (U - T) * L * LEAN[i + 1]; };
  // How much of each part there is: snow, red canyon, forest, lake, fields.
  const parts = z => { const s = EDGE.map(e => smooth(e - 35, e + 35, z)); return [1 - s[0], s[0] * (1 - s[1]), s[1] * (1 - s[2]), s[2] * (1 - s[3]), s[3]]; };
  const peak = (d, z) => 1 - Math.abs(2 * noise(d / 40 + 9, z / 46) - 1);
  function rock(d, z) {
    const a = Math.abs(d), p = parts(z), far = smooth(105, 210, a) * (.5 + noise(d / 50, z / 60)); let y = 0;
    if (p[0]) y += p[0] * (62 + 46 * peak(d, z) + far * 70);
    if (p[1]) y += p[1] * (72 + Math.round(noise(d / 34, z / 40) * 3) * 7 + far * 34);
    if (p[2]) y += p[2] * (50 + 24 * noise(d / 30, z / 34) + far * 50);
    if (p[3]) y += p[3] * (26 + 26 * noise(d / 30, z / 34) + far * 40);
    if (p[4]) y += p[4] * (12 + 24 * noise(d / 44, z / 50) + far * 30);
    return y;
  }
  function ground(d, z) {
    const top = rock(d, z), p = parts(z); let y = top;
    for (const o of open(z)) {
      let t = smooth(o.w, o.w + o.way.edge, Math.abs(d - o.x)); if (t >= 1) continue;
      if (p[1] > .5) t = hold(t + Math.sin(t * 18.8) * .05, 0, 1); // steps in the canyon's walls
      y = Math.min(y, o.f + (top - o.f) * t);
    }
    y += (noise(d / 8, z / 10) - .4) * (p[0] * 2.6 + p[1] * 1.6 + p[2] * 2.4);
    if (p[3]) y -= p[3] * 11 * (1 - smooth(62, 88, Math.abs(d))) * (1 - 1.9 * smooth(.74, .84, noise(d / 15 + 4, z / 17)) * smooth(18, 26, Math.abs(d)));
    return y;
  }
  const BANDS = ['#b9532f', '#d9784a', '#e89a62', '#c8633a', '#f0b27c', '#cf7044'].map(hex), FIELDS = [C.rice, hex('#b4d66a'), C.grass2, C.grass, hex('#e0c45a')];
  const bikeWay = { on: true };
  function paint(d, z, y, steep) {
    const p = parts(z), up = y - high(z), n = noise(d / 9, z / 11), deep = .74 + .26 * smooth(-4, 46, up), out = [0, 0, 0]; let glow = 0;
    const add = (c, q, g = 0) => { for (let i = 0; i < 3; i++) out[i] += c[i] * q; glow += g * q; };
    if (p[0]) { const o = put(CRACK, z), i = put(CAVE, z), ice = z > 330 && z < 740 && Math.abs(d - o.x) < o.w + 10 || z > CAVE.roof[0] && z < CAVE.roof[1] && Math.abs(d - i.x) > i.w - 1 && Math.abs(d - i.x) < i.w + 12; add(ice ? mix(hex('#58b4e8'), hex('#c8f0ff'), noise(d / 3, z / 7 + up / 9)).map(v => v * (.8 + deep * .2)) : steep > 1.25 ? mix(hex('#6d7bb0'), hex('#a9b8de'), noise(d / 5, up / 7 + z / 20)).map(v => v * deep) : mix(C.snow, hex('#cfe0fa'), n * .8), p[0], ice ? .35 : 0); }
    if (p[1]) { const o = put(RIVER, z), a = Math.abs(d - o.x); add(a < 5.5 && up < 6 ? mix(hex('#3fc0d8'), hex('#8ceaf0'), noise(d / 2, z / 6)) : steep > .7 ? BANDS[((Math.floor((up + n * 5) / 5.5) % 6) + 6) % 6].map(v => v * deep) : up > 30 ? mix(hex('#e6a468'), hex('#b9b860'), n * .9) : mix(hex('#dc9a62'), hex('#c8b070'), n), p[1], a < 5.5 && up < 6 ? .3 : 0); }
    if (p[2]) { const o = put(FOREST, z), a = Math.abs(d - o.x + Math.sin(z / 24) * 7); add(a < 4 && up < 7 && z < 2120 ? hex('#6cc8dc') : steep > 1.2 ? mix(hex('#77807c'), hex('#8fa086'), n).map(v => v * deep) : mix(hex('#4f9a54'), hex('#9ccb62'), n), p[2], a < 4 && up < 7 ? .25 : 0); }
    { const o = z > HIDDEN.roof[0] && z < HIDDEN.roof[1] && put(HIDDEN, z); if (o && Math.abs(d - o.x) < o.w + 8) { for (let i = 0; i < 3; i++) out[i] = 0; glow = 0; add(mix(up < 3 ? hex('#3c6cb8') : hex('#5a4a9c'), up < 3 ? hex('#68d0d8') : hex('#8a68c8'), noise(d / 3, z / 5 + up / 6)), 1, .4); } }
    if (p[3]) add(y < 1.6 ? C.sand : steep > 1 ? C.cliff : mix(C.moss, hex('#a8cf68'), n), p[3]);
    if (p[4]) { const a = Math.abs(d), k = Math.floor(d / 15) * 7 + Math.floor(z / 21) * 13; add(a < 7.7 ? a > 7 ? C.line : bikeWay.on ? C.road : hex('#8f8878') : up > 9 ? mix(C.moss, C.grass2, n) : FIELDS[((k % 5) + 5) % 5], p[4]); }
    out[3] = glow; return out;
  }
  const SKY = [['#ffd6dc', '#9cbcf4', '#3f62c4', .25, [1.02, 1.02, 1.12], '#fff0d0'], ['#ffdc9c', '#f8a878', '#6a78c8', 0, [1.14, 1, .9], '#ffd890'], ['#e4f4dc', '#9cd4ec', '#4c8cd8', 0, [1.03, 1.06, .98], '#fff8d0'], ['#ffc488', '#f08c94', '#5c58b0', .1, [1.12, .96, .96], '#ffd080'], ['#ffd894', '#f4a09c', '#6868c0', .1, [1.14, 1, .92], '#ffdc90']].map(s => [hex(s[0]), hex(s[1]), hex(s[2]), s[3], s[4], hex(s[5])]);

  /* ---------- roofs: caves, and arches of rock ---------- */
  // An arch is a short roof that's thin enough to fly over.
  const ROOFS = [...NAMED.filter(w => w.roof).map(w => ({ way: w, z0: w.roof[0], z1: w.roof[1], h: w.roof[2] })), { way: CRACK, z0: 520, z1: 530, h: 15, thick: 5 }, { way: CRACK, z0: 618, z1: 630, h: 17, thick: 6 }, { way: RIVER, z0: 1040, z1: 1054, h: 25, thick: 8 }, { way: RIVER, z0: 1190, z1: 1202, h: 18, thick: 7 }, { way: RIVER, z0: 1340, z1: 1356, h: 24, thick: 9 }, { way: SLOT, z0: 1136, z1: 1146, h: 16, thick: 5 }, { way: SLOT, z0: 1240, z1: 1262, h: 17, thick: 6 }, { way: MESA, z0: 1180, z1: 1190, h: 20, thick: 6 }, { way: MESA, z0: 1290, z1: 1300, h: 18, thick: 6 }];
  const under = (r, x, z) => { const o = put(r.way, z), u = (x - o.x) / (o.w + 4); return Math.abs(u) >= 1 ? null : high(z) + o.f + r.h * Math.sqrt(1 - u * u) * (1 - .1 * hash(Math.round(u * 5), Math.floor(z / 5))); };
  function roofs(s, z0, z1) {
    for (const r of ROOFS) {
      if (r.z1 <= z0 || r.z0 >= z1) continue; const a = Math.max(z0, r.z0), b = Math.min(z1, r.z1), N = 14, n = Math.max(1, Math.round((b - a) / 5));
      const ice = r.z0 < 800, red = r.z0 > 900 && r.z0 < 1500;
      const col = (i, z) => { const o = put(r.way, z), half = o.w + r.way.edge + 3, x = o.x - half + 2 * half * i / N, lo = under(r, x, z) ?? high(z) + o.f - 2, hi = r.thick ? high(z) + o.f + r.h + r.thick * (.8 + .5 * hash(i, r.z0)) : Math.max(lo + 4, high(z) + rock(x, z) * .96); return [x, lo, hi]; };
      const inner = (i, j) => ice ? mix(hex('#3f9ade'), hex('#b4ecff'), hash(i, j)) : red ? BANDS[(i * 2 + j) % 6].map(v => v * .72) : mix(hex('#4a5c84'), hex('#7c8cb4'), hash(i, j)), outer = i => ice ? mix(hex('#8fa4d4'), C.snow, hash(i, 3)) : red ? BANDS[i % 6] : mix(hex('#66806c'), hex('#8ca478'), hash(i, 3));
      for (let j = 0; j < n; j++) {
        const z = a + (b - a) * j / n, Z = a + (b - a) * (j + 1) / n, J = Math.round(z / 5);
        for (let i = 0; i < N; i++) { const p = col(i, z), q = col(i + 1, z), P = col(i, Z), Q = col(i + 1, Z); s.quad([p[0], p[1], z], [q[0], q[1], z], [Q[0], Q[1], Z], [P[0], P[1], Z], inner(i, J), ice ? .55 : .3); s.quad([p[0], p[2], z], [P[0], P[2], Z], [Q[0], Q[2], Z], [q[0], q[2], z], ice ? C.snow : red ? hex('#e6a468') : hex('#7fb45c')); }
      }
      for (const [z, on] of [[a, a === r.z0], [b, b === r.z1]]) if (on) for (let i = 0; i < N; i++) { const p = col(i, z), q = col(i + 1, z), k = Math.max(1, Math.round((Math.max(p[2], q[2]) - Math.min(p[1], q[1])) / 11)); for (let j = 0; j < k; j++) { const y = (c, t) => c[1] + (c[2] - c[1]) * t; s.quad([p[0], y(p, j / k), z], [p[0], y(p, (j + 1) / k), z], [q[0], y(q, (j + 1) / k), z], [q[0], y(q, j / k), z], outer(i * 3 + j)); } }
    }
  }

  /* ---------- what stands around ---------- */
  // posts: things to fly around. tall: how high they reach above the floor they stand on.
  const POSTS = [];
  const post = (kind, z, x, r, tall, more = {}) => POSTS.push({ kind, z, x, r, y: high(z) + ground(x, z), tall, ...more });
  [[70, -34], [120, 26], [165, -10], [205, 42], [232, -40], [262, 14], [318, -14], [330, 16]].forEach(([z, x], i) => post('needle', z, x, 4.5 + i % 3, 34 + (i * 11) % 22));
  [[880, -20], [905, 24], [962, -4]].forEach(([z, x], i) => post('hoodoo', z, x, 4, 26 + i * 5));
  [[1085, 8], [1150, 2], [1225, -18], [1290, 2], [1400, 16], [1440, -8]].forEach(([z, x], i) => post('hoodoo', z, x, 3, 24 + (i * 7) % 14));
  [[1080, 70], [1110, 56], [1142, 66], [1216, 54], [1246, 68], [1330, 62], [1362, 48]].forEach(([z, x], i) => post('hoodoo', z, x, 2.6, 13 + (i * 5) % 9));
  [[1560, -22], [1580, 18], [1625, -8], [1655, 14], [1690, 18], [1722, -8], [1755, 10], [1790, 20], [1812, -10], [1850, -18], [1905, -12], [1935, 8], [1965, -14], [1995, 14], [2030, -6], [2062, 18], [2100, -14], [2128, 10]].forEach(([z, x], i) => post('tree', z, x, 2.2, 30 + (i * 7) % 12));
  [[2215, -24], [2240, 28], [2290, -12], [2330, 22], [2372, -30], [2420, 12]].forEach(([z, x], i) => post('stack', z, x, 5, 20 + (i * 9) % 16, { y: -2 }));
  const GATES = [[1715, FOREST, 2.3], [1880, FOREST, 2.3], [2020, FOREST, 2.3], [2265, null, 2.8], [2350, null, 2.8], [2440, null, 2.8]].map(([z, w, k]) => ({ z, x: w ? put(w, z).x : 0, k, y: w ? high(z) + ground(put(w, z).x, z) : -3 }));
  const LOG = { x: -5, z0: 1822, z1: 1868, r: 6.4 }; LOG.y = high(1845) + 7.2;
  function scenery(z0, z1, s, { tree, torii }) {
    const flat = (d, z) => Math.abs(ground(d + 2, z) - ground(d - 2, z)) < 3.4 && Math.abs(ground(d, z + 2) - ground(d, z - 2)) < 4, p = parts((z0 + z1) / 2), inside = (d, z) => open(z).some(o => o.way.roof && Math.abs(d - o.x) < o.w + o.way.edge + 2);
    roofs(s, z0, z1);
    for (const o of POSTS) if (o.z >= z0 && o.z < z1) {
      if (o.kind === 'needle') { s.cone(o.x, o.y - 3, o.z, o.r * 1.5, o.tall * .5, hex('#8090c0'), { sides: 6, top: o.r * .9, a: o.z }); s.cone(o.x, o.y - 3 + o.tall * .5, o.z, o.r * .9, o.tall * .62, C.snow, { sides: 6, a: o.z }); s.cone(o.x + o.r * 1.2, o.y - 2, o.z + 2, o.r * .7, o.tall * .5, hex('#b8c8ec'), { sides: 5, a: 1 }); }
      if (o.kind === 'hoodoo') { const n = 5; for (let i = 0; i < n; i++) { const r = o.r * [1.35, 1.05, .8, 1.15, .7][i], R = o.r * [1.05, .8, .95, .8, .5][i]; s.cone(o.x, o.y - 1 + o.tall * i / n, o.z, r, o.tall / n + .1, BANDS[(i + (o.z | 0)) % 6], { sides: 7, top: R, a: i + o.z }); } }
      if (o.kind === 'tree') { s.cone(o.x, o.y - 2, o.z, o.r * 1.5, 7, C.wood2, { sides: 7, top: o.r }); s.cone(o.x, o.y + 5, o.z, o.r, o.tall - 8, C.wood2, { sides: 7, top: o.r * .7 }); const pink = hash(o.z, 1) < .4, c = pink ? ['#f4a8c8', '#ffd0e0'] : ['#3f8a50', '#68ac58']; for (let i = 0; i < 5; i++) { const a = i * 1.26 + o.z; s.ball(o.x + Math.cos(a) * 5, o.y + o.tall - 4 + (i % 2) * 4, o.z + Math.sin(a) * 5, 5.4, hex(c[i % 2]), { seed: o.z + i, flat: .7 }); } s.ball(o.x, o.y + o.tall + 4, o.z, 6, hex(c[1]), { seed: o.z, flat: .7 }); }
      if (o.kind === 'stack') { s.cone(o.x, o.y - 6, o.z, o.r * 1.5, o.tall * .6, hex('#8a7a90'), { sides: 7, top: o.r, a: o.z }); s.cone(o.x, o.y - 6 + o.tall * .6, o.z, o.r, o.tall * .45, hex('#a08c9c'), { sides: 7, top: o.r * .7, a: o.z + 1 }); s.ball(o.x, o.y - 5 + o.tall, o.z, o.r * 1.05, C.moss2, { flat: .5, seed: o.z }); tree(s, { x: 0, d: o.x, z: o.z, s: 0 }); }
    }
    for (const o of GATES) if (o.z >= z0 && o.z < z1) torii(s, o.x, o.y, o.z, o.k);
    // Trees, rocks and crystals where it's flat enough.
    for (let i = 0; i < 46; i++) {
      const z = z0 + hash(i, z0) * (z1 - z0), d = (hash(i, z0 + 1) - .5) * 236; if (!flat(d, z) || inside(d, z) || open(z).some(o => Math.abs(d - o.x) < (o.way.name ? o.w + 1 : 20))) continue; const q = parts(z), k = 1 + hash(i, z0 + 2) * 1.1, x = d, y = high(z) + ground(d, z);
      if (q[0] > .5) { if (hash(i, 3) < .75) tree(s, { kind: 'pine', snow: true, d, z, s: k }); else s.ball(x, y, z, 1.6 * k, hex('#98a8d0'), { flat: .7, seed: i }); }
      else if (q[1] > .5) { if (hash(i, 4) < .5) s.ball(x, y, z, 1.3 * k, BANDS[i % 6], { flat: .7, seed: i }); else { const g = hex('#5f9a58'); s.cone(x, y, z, .35 * k, 2.8 * k, g, { sides: 6, top: .3 * k }); s.box(x + .7 * k, y + 1.1 * k, z, 1.1 * k, .35 * k, .35 * k, g); s.box(x + 1.1 * k, y + 1.1 * k, z, .35 * k, 1.2 * k, .35 * k, g); } }
      else if (q[2] > .5) tree(s, { kind: hash(i, 5) < .35 ? 'snowy' : hash(i, 5) < .8 ? 'round' : 'pine', d, z, s: k * 1.1 });
      else if (q[3] > .5) { if (y > 1.5) tree(s, { kind: hash(i, 5) < .5 ? 'round' : 'pine', d, z, s: k }); }
      else if (Math.abs(d) > 20 && ground(d, z) < 9) { if (i % 4) { if (i % 3) tree(s, { kind: 'snowy', d, z, s: k }); } else { s.box(x, y, z, 8, 3.4, 10, C.white); s.box(x, y + .8, z - 5.05, 2, 1.5, .1, hex('#ffd890'), { glow: 1 }); s.roof(x, y + 3.4, z, 11, 3.2, 12, hex(hash(i, z0 + 3) < .5 ? '#5c6a8c' : '#a05848')); } }
    }
    // Crystals in the ice cave, and brighter ones in the hidden cave.
    for (const w of [CAVE, HIDDEN]) for (let z = Math.ceil(z0 / 9) * 9; z < z1; z += 9) if (z > w.roof[0] + 4 && z < w.roof[1] - 4) { const o = put(w, z); for (const q of [-1, 1]) { const x = o.x + q * (o.w - 1 + hash(z, q) * 2), y = high(z) + ground(x, z) - .5, c = w === CAVE ? [hex('#8ce4ff'), hex('#d8f8ff')] : [[hex('#ff8ce0'), hex('#8cf0ff')], [hex('#ffe070'), hex('#b08cff')]][z / 9 % 2]; for (let i = 0; i < 3; i++) s.cone(x + (i - 1) * 1.3, y, z + i, .7, 2.4 + hash(z + i, q) * 4, c[i % 2], { sides: 5, glow: .85, a: i }); } }
    // Waterfalls down the walls by the river.
    if (p[1] > .4) for (let i = 0; i < 2; i++) { const z = z0 + 14 + i * 40, q = hash(i, z0 + 1) < .5 ? -1 : 1, o = put(RIVER, z), w = 5; if (z < 980 || z > 1440) continue; for (let j = 0; j < 7; j++) for (let n = 0; n < 3; n++) { const A = o.x + q * (o.w - 1 + j * 1.9), B = o.x + q * (o.w - 1 + (j + 1) * 1.9), a = z + n * w / 3, b = z + (n + 1) * w / 3, Q = (d, zz) => [d, high(zz) + ground(d, zz) + .9, zz]; s.quad(Q(A, a), Q(B, a), Q(B, b), Q(A, b), [hex('#a8e4f4'), hex('#e4f8ff'), hex('#8cd4ec')][n], .8); } }
    // Rope bridges across the narrow canyon.
    for (const z of [1090, 1180, 1320]) if (z >= z0 && z < z1) { const o = put(SLOT, z), y = high(z) + 27, W = o.w + 6; for (let i = 0; i < 12; i++) { const u = i / 11 * 2 - 1, v = y + u * u * 3; s.box(o.x + u * W, v, z, W / 7, .3, 2.2, C.wood); for (const q of [-1.1, 1.1]) s.box(o.x + u * W, v, z + q, .12, 1.6, .12, C.wood2); } }
    // The temple on its hill: pagodas and rows of lanterns.
    if (p[2] > .5) {
      for (const [z, q] of [[1790, 1], [1900, -1], [1965, 1]]) if (z >= z0 && z < z1) { const o = put(TEMPLE, z), x = o.x + q * 11, y = high(z) + ground(x, z) - 1; for (let i = 0; i < 4; i++) { const w = 8 - i * 1.4; s.box(x, y + i * 5, z, w, 3.6, w, i ? hex('#e8d8c0') : hex('#c84838')); s.box(x, y + i * 5 + 1, z - w / 2 - .05, w * .5, 1.4, .1, hex('#ffd880'), { glow: 1 }); s.box(x, y + i * 5 + 3.5, z, w + 4.5, 1.5, w + 4.5, hex('#3c5468'), { taper: .62 }); } s.cone(x, y + 20, z, .5, 5, C.gold, { sides: 5, glow: .5 }); }
      for (let z = Math.ceil(z0 / 13) * 13; z < z1; z += 13) if (z > 1720 && z < 2030) { const o = put(TEMPLE, z); for (const q of [-1, 1]) { const x = o.x + q * 6, y = high(z) + ground(x, z); s.box(x, y, z, .5, 1.8, .5, hex('#a49cae')); s.box(x, y + 1.8, z, 1.1, 1, 1.1, hex('#ffc860'), { glow: 1 }); s.roof(x, y + 2.8, z, 1.9, .8, 1.9, hex('#6a6478')); } }
    }
    // A fallen giant tree with nothing inside it.
    if (z0 < LOG.z1 && z1 > LOG.z0) { const N = 14, a = Math.max(z0, LOG.z0), b = Math.min(z1, LOG.z1), P = (i, r, z) => { const q = i / N * 6.2832; return [LOG.x + Math.cos(q) * r, LOG.y + Math.sin(q) * r, z]; }; for (let i = 0; i < N; i++) { s.quad(P(i, LOG.r, a), P(i, LOG.r, b), P(i + 1, LOG.r, b), P(i + 1, LOG.r, a), i % 2 ? hex('#c89058') : hex('#b47c48'), .25); const o = i > 1 && i < 6 ? hex('#6aa050') : C.wood2; s.quad(P(i, LOG.r + 1.4, a), P(i + 1, LOG.r + 1.4, a), P(i + 1, LOG.r + 1.4, b), P(i, LOG.r + 1.4, b), o); for (const z of [a, b]) if (z === LOG.z0 || z === LOG.z1) s.quad(P(i, LOG.r, z), P(i, LOG.r + 1.4, z), P(i + 1, LOG.r + 1.4, z), P(i + 1, LOG.r, z), hex('#e8c088')); } }
    // Boats on the lake, and the road or the rails at the end.
    if (p[3] > .5) for (let i = 0; i < 3; i++) { const z = z0 + 10 + i * 25, x = (hash(i, z0) < .5 ? -1 : 1) * (36 + hash(i, z0 + 5) * 22); if (ground(x, z) > -6) continue; s.box(x, -.4, z, 4, 1.7, 12, C.wood2, { taper: 1.15 }); s.box(x, 1.4, z, 3, 1.8, 6, hex('#e0402f')); s.roof(x, 3.2, z, 4, 1.4, 7, C.dark); for (let j = 0; j < 4; j++) for (const q of [-1.9, 1.9]) s.ball(x + q, 2.6, z - 3 + j * 2, .5, hex('#ffb050'), { glow: 1 }); }
    if (z1 > 2540) for (let z = Math.max(2540, z0); z < z1; z += bikeWay.on ? 10 : 3) { const y = high(z) + .1; if (bikeWay.on) s.quad([-.16, y, z], [-.16, y, z + 4.5], [.16, y, z + 4.5], [.16, y, z], C.line, .4); else { s.box(0, y - .1, z, 3.6, .2, .8, C.wood2); [-1, 1].forEach(q => s.box(q, y, z + 1.5, .16, .25, 3.1, hex('#d8dee8'))); } }
  }

  /* ---------- the suit ---------- */
  // Head forward along z. The cloth goes from wrist to hip and between the legs.
  const suitOf = (main, light) => s => {
    const dark = C.dark, P = (q, x, y, z) => [q * x, y, z];
    for (const q of [-1, 1]) {
      const neck = P(q, .25, .1, .75), wrist = P(q, 2.5, .28, .5), tip = P(q, 2.35, .24, .05), mid = P(q, 1.2, .1, -.5), hip = P(q, .4, .05, -.75), ankle = P(q, 1, .1, -2.1);
      s.tri(neck, hip, mid, main); s.tri(neck, mid, P(q, 1.5, .18, .1), light); s.tri(neck, P(q, 1.5, .18, .1), P(q, 1.5, .2, .68), main); s.quad(P(q, 1.5, .2, .68), P(q, 1.5, .18, .1), tip, wrist, main); s.tri(P(q, 1.5, .18, .1), mid, tip, light);
      s.quad(P(q, .25, .16, .82), P(q, .25, .2, .68), P(q, 2.5, .36, .46), P(q, 2.5, .32, .6), dark); s.ball(q * 2.55, .32, .52, .16, C.white);
      s.tri([0, .12, -.6], hip, ankle, main); s.tri([0, .12, -.6], ankle, [0, .08, -1.75], light); s.box(q * 1.02, 0, -2.15, .3, .24, .42, dark);
    }
    s.ball(0, .12, .1, .5, main, { flat: .7 }); s.ball(0, .12, -.4, .42, main, { flat: .7 }); s.box(0, .42, 0, .55, .3, .75, dark, { taper: .8 }); s.box(0, .7, 0, .2, .06, .76, light);
  };
  const cloudOf = s => [[0, 0, 0, 7], [7, -1, 1, 5.5], [-7, -1, -1, 5.8], [3, 2.4, 2, 5], [-3.5, 2, 1, 4.6], [12, -2, 0, 3.6], [-12, -2, 0, 3.8]].forEach(([x, y, z, r], i) => s.ball(x, y, z, r, C.white.map(v => v * (.94 + (i % 3) * .03)), { flat: .55, seed: i, glow: .75 }));
  // Peaks far away, always the same distance from you.
  const farOf = s => { for (let i = 0; i < 15; i++) { const x = (i - 7) * 92 + hash(i, 1) * 40, h = 70 + hash(i, 2) * 110 * (i % 2 ? 1 : .6), w = h * .95, z = hash(i, 3) * 60, c = mix(hex('#8c94d0'), hex('#a8b4e4'), hash(i, 4)), q = .55; s.tri([x - w, -60, z], [x, h, z], [x + w * .2, -60, z - 20], c, 1); s.tri([x + w * .2, -60, z - 20], [x, h, z], [x + w, -60, z], c.map(v => v * .88), 1); s.tri([x - w * (1 - q) * .8, h * q + 4, z - 1], [x, h, z - 1], [x + w * .09, h * .5, z - 11], C.white, 1); s.tri([x + w * .09, h * .5, z - 11], [x, h, z - 1], [x + w * (1 - q) * .8, h * q + 6, z - 1], hex('#d4dcf8'), 1); } };
  const boulderOf = ice => s => { s.ball(0, 0, 0, 3.6, ice ? hex('#a4dcff') : hex('#a86840'), { seed: 3, glow: ice ? .4 : 0 }); s.ball(1.6, 1.2, -1.4, 2, ice ? hex('#dcf6ff') : hex('#c88050'), { seed: 5, glow: ice ? .4 : 0 }); s.ball(-1.9, -.9, -1.2, 1.9, ice ? hex('#84c8f4') : hex('#905430'), { seed: 8, glow: ice ? .4 : 0 }); };

  /* ---------- the flight ---------- */
  const PAY = { jet: 200, drone: 120, boulder: 100, onix: 400, bird: 60 }, COATS = [['#3f78e0', '#ffffff'], ['#2fa868', '#f8e070'], ['#9a5ad8', '#ffb0d8']];
  async function wing(g, bike) {
    bikeWay.on = bike; [...ROOFS, ...GATES, LOG].forEach(o => { o.got = false; });
    const sky = z => { const p = parts(z), of = i => [0, 1, 2].map(j => p.reduce((n, w, k) => n + w * SKY[k][i][j], 0)), k = 1 - dim * .3; return { s0: of(0), s1: of(1), s2: of(2), star: p.reduce((n, w, i) => n + w * SKY[i][3], 0), tint: of(4).map((v, i) => v * (k + (i === 2 ? dim * .16 : 0))), sun: of(5), lo: hex('#2c6c9c'), at: [-.25, .2, 1] }; };
    let dim = 0, kit;
    const cols = []; for (let d = -124; d <= 124; d += 4) cols.push(d); cols.unshift(-270, -230, -195, -168, -145); cols.push(145, 168, 195, 230, 270);
    const plan = { line: () => 0, high, ground, paint, sky, cols, step: 4, water: 0, waves: .35, fog: [210, 690], reach: 8, things: (z0, z1, s) => scenery(z0, z1, s, kit ||= S.kit.builder(plan)) };
    const world = W3.open(g.root, plan); if (!world) return false;
    g.see = true; g.leave = () => world.close();
    const made = f => world.model(f), model = { ring: made(ringOf), chute: made(chuteOf), copter: made(copterOf), blade: made(bladeOf), drone: made(droneOf), jet: made(jetOf), coin: made(coinOf), cloud: made(cloudOf), far: made(farOf), ice: made(boulderOf(true)), stone: made(boulderOf(false)), suit: made(suitOf(hex('#f04a30'), hex('#ffd040'))), coats: COATS.map(c => made(suitOf(hex(c[0]), hex(c[1])))), ride: made(bike ? bikeOf(hex('#e0402f')) : trainOf(false)), nose: made(trainOf(true)), balloons: [['#e0483a', '#f8d060'], ['#3f8ae0', '#f4f0e0'], ['#38b078', '#f8e8a0']].map(([a, b]) => made(balloonOf(hex(a), hex(b)))) };
    const land = (x, z) => high(z) + ground(x, z);
    const b = { x: 0, y: high(0) + 46, z: 0, v: 30, yaw: 0, vy: 0, roll: 0, safe: 1, boost: 0, spin: 0, turn: 0, near: 0, slope: 0, push: 0 };
    const riders = shuffle(g.deck.who.filter(id => id !== g.hero)).slice(0, 3).map((id, i) => ({ id, i, x: [-14, 12, 24][i], y: high(20) + 40, z: 16 + i * 8, v: 36, out: 0, roll: 0, go: [0, 1, 2].map(() => Math.floor(say() * 3)) }));
    const moves = S.moves(g), bits = [], pops = [], shots = [], foes = [], trail = [], found = new Set(), out = { points: 0, tapAt, attack(o) { if (o) { shoot(o); tapped = world.time; } } };
    let playing = false, over = false, done = 0, shown = 0, count = '', fire = 1, turn = 0, tapped = -9, was = false, cam = null, look = null, hits = 0, smashed = 0, flow = 0, flowFor = 0, idle = 0, landed = '', bounce = 0;
    const pad = S.pad(g, out, { all: true, fire: false, tap() { if (world.time - tapped > .4) spin(); } }), tag = M.make('span', { className: 'yen' }); g.tools = [tag];
    const puff = o => { if (bits.length < 260) bits.push({ x: b.x, y: b.y, z: b.z, vx: 0, vy: 0, vz: 0, r: .4, t: 0, life: .5, color: [1, 1, 1], ...o }); }, burst = (x, y, z, n, color, s = 8, r = .4) => { for (let i = 0; i < n; i++) puff({ x, y, z, vx: (say() - .5) * s * 2, vy: (say() - .3) * s, vz: (say() - .5) * s + b.v * .6, r: r * (.6 + say()), life: .4 + say() * .5, color }); };
    const pop = (text, n = 0, color = '#fff') => { out.points = Math.max(0, out.points + n); pops.unshift({ text: n ? `${text ? text + ' ' : ''}${n > 0 ? '+' : '\u2212'}${Math.abs(n)}` : text, t: 0, color }); pops.length = Math.min(2, pops.length); };

    /* what there is to get, and who is out here */
    const coins = [], rings = [], lifts = [[330, 2], [985, 44], [1640, -38]].map(([z, x]) => ({ x, z, r: 9 }));
    for (const w of NAMED) { const a = w.at[1][0] - 50, e = w.at.at(-2)[0]; for (let z = a, i = 0; z < e; z += 9, i++) if (i % 9 < 6) { const o = put(w, z), x = o.x + Math.sin(i * .45) * Math.max(0, o.w - 5) * .55; if (POSTS.some(p => Math.hypot(p.x - x, p.z - z) < p.r + 3)) continue; coins.push({ x, z, y: Math.max(land(x, z) + 3, high(z) + o.f + 6 + Math.sin(i * .3) * 2.5), big: w.secret }); } rings.push({ x: put(w, a + 64).x, z: a + 64, y: high(a + 64) + put(w, a + 64).f + 9 }); }
    [[90, 0, 30], [150, -18, 20], [215, 12, 15], [840, 0, 14], [1565, 0, 13], [2205, 0, 11], [2310, 6, 7], [2400, -12, 7], [2475, 0, 9]].forEach(([z, x, h], i, L) => { rings.push({ x, z, y: high(z) + h }); const n = L[i + 1]; if (n && n[0] - z < 110) for (let q = .2; q < .9; q += .14) coins.push({ x: x + (n[1] - x) * smooth(0, 1, q), z: z + (n[0] - z) * q, y: high(z + (n[0] - z) * q) + h + (n[2] - h) * q }); });
    const rocks = [[CRACK, 455, 4], [CRACK, 590, 5], [CAVE, 540, 5], [SLOT, 1062, 4], [SLOT, 1215, 5], [SLOT, 1345, 5], [HIDDEN, 1830, 5], [HIDDEN, 1930, 5]].map(([w, z, h], i) => { const o = put(w, z); return { kind: 'boulder', ice: z < 800, hp: 2, hit: 0, x: o.x + (i % 2 ? 2.5 : -2.5), y: high(z) + o.f + h + 2, z, r: 3.6, a: i }; });
    const onix = { kind: 'onix', hp: 6, hit: 0, x: put(RIVER, 1285).x, y: 0, z: 1285, r: 5, up: 0 };
    const WAVES = [[140, 'jet', 1], [360, 'drone', 2], [700, 'bird', 4], [880, 'jet', 2], [1100, 'drone', 2], [1420, 'jet', 2], [1620, 'bird', 5], [1780, 'drone', 2], [2000, 'jet', 2], [2180, 'bird', 5], [2280, 'jet', 2], [2400, 'drone', 3]].map(([z, kind, n]) => ({ z, kind, n }));
    const friends = [{ id: 144, z: 250, tall: 10, side: -1, color: '#d8f4ff' }, { id: 142, z: 1120, tall: 8, side: 1 }, { id: 149, z: 1680, tall: 8, side: -1, color: '#ffe8b0' }, { id: 130, z: 2330, x: 30, tall: 20, leap: true }, { id: 130, z: 2440, x: -28, tall: 20, leap: true }];
    [16, 95, 143, 131].forEach(id => g.ready({ id })); friends.forEach(f => g.ready({ id: f.id }));
    const SLEEPER = { x: 8, z: 1965 }; SLEEPER.y = land(SLEEPER.x, SLEEPER.z);
    const targets = () => [...foes, ...rocks, onix].filter(o => !o.gone && (o !== onix || o.up > .5) && o.z - b.z > 2 && o.z - b.z < 92 && Math.abs(o.x - b.x) < 30);
    function tapAt(x, y) { if (!playing || over) return null; return [...targets(), ...riders.filter(r => r.out <= 0 && Math.abs(r.z - b.z - 30) < 50)].map(o => { const s = world.spot(o.x, o.y + .6, o.z); return s && [o, Math.hypot(s[0] * g.W - x, s[1] * 600 - y)]; }).filter(s => s && s[1] < 46).sort((p, q) => p[1] - q[1])[0]?.[0] || null; }

    /* moves */
    function shoot(o) { const kind = moves[turn++ % moves.length]; shots.push({ kind, o, q: 0, x: b.x, y: b.y + .5, z: b.z + 1, side: (say() - .5) * 5 }); M.sound({ spark: 'zap', fire: 'blaze', water: 'gush', ice: 'chime' }[kind] || 'zap'); }
    function strike(o, kind) {
      const c = hex(KINDS[kind].color); burst(o.x, o.y + .5, o.z, 8, c, 6, .35);
      if (o.id) { if (o.out <= 0) { o.out = 2; pop(M.nameOf(o.id), 100, KINDS[kind].color); } return; }
      o.hp -= 1 + g.num('p' + kind) * .4; o.hit = .18; if (o.hp <= 0 && !o.gone) crush(o);
    }
    function crush(o) { o.gone = .01; o.vy = 6; smashed++; pop('', PAY[o.kind], '#f8d038'); M.sound('punch'); const c = o.kind === 'boulder' ? hex(o.ice ? '#c8f0ff' : '#c88050') : hex('#ffb040'); burst(o.x, o.y, o.z, 16, c, 11, .6); }
    // A tap: once around. It knocks away whatever is close, and it's worth more next to rock.
    function spin() { if (!playing || over || b.spin > 0) return; b.spin = .62; b.turn = pad.steer < -.1 ? -1 : 1; M.sound('flick'); if (b.near > 0) pop('Close spin', 60, '#8cf0ff'); else out.points += 10; targets().filter(o => Math.hypot(o.x - b.x, o.y - b.y, o.z - b.z) < 9).forEach(crush); }
    function bump(side) { if (b.safe > 0 || over) return; if (b.spin > 0) { b.safe = .5; return; } hits++; b.safe = 1.4; b.v *= .62; b.push = side * 17; flowFor = flow = 0; M.sound('punch'); burst(b.x, b.y, b.z, 10, [1, 1, 1], 7); pop('', -Math.min(out.points, 30), '#ff8078'); }

    /* flying */
    const curve = n => Math.sign(n) * Math.abs(n) ** 1.35;
    function fly(dt) {
      for (const k of ['boost', 'safe', 'spin', 'near']) b[k] -= dt;
      if (pad.firing && !was) spin(); was = pad.firing;
      const sx = curve(hold(pad.steer, -1, 1)), sy = curve(hold(pad.lift, -1, 1)), way = nearest(b.x, b.z), drop = smooth(LONG - 190, LONG - 60, b.z); idle = Math.abs(sx) > .05 ? 0 : idle + dt;
      // With no thumb on it, it follows a narrow gap by itself.
      let want = sx * .72; if (idle > .15 && way && way.w < 16 && way.way.name) { const on = put(way.way, b.z + 16); want = hold(Math.atan2(on.x - b.x, 24), -.5, .5) * smooth(.15, .6, idle); }
      // Rock ahead: lean away from it, towards the nearest gap.
      let rise = -1e9; for (const t of [.2, .45, .75]) { const z = b.z + Math.cos(b.yaw) * b.v * t, x = b.x + Math.sin(b.yaw) * b.v * t, high_ = land(x, z) + 2 - b.y; rise = Math.max(rise, (high_ + (high(b.z) - high(z)) * 0) / t); if (high_ > 5) { const on = nearest(x, z); if (on) want += hold((on.x - x) * .05, -1, 1) * hold(high_ / 14, 0, 1) * (1.15 - t) * .9; } }
      for (const o of POSTS) { const ahead = o.z - b.z; if (ahead > 0 && ahead < 26 && b.y < o.y + o.tall) { const off = b.x + Math.tan(b.yaw) * ahead - o.x, r = o.r + 2.4; if (Math.abs(off) < r) want += (Math.sign(off) || 1) * (1 - Math.abs(off) / r) * .5 * (1 - ahead / 30); } }
      want = hold(want, -.95, .95); b.yaw += (want * (1 - drop * .4) - b.yaw) * Math.min(1, dt * 4.2);
      const fast = 37 + (sy > 0 ? sy * 9 : sy * 5) + (b.boost > 0 ? 15 : 0); b.v += (fast * (1 - drop * .36) - b.v) * Math.min(1, dt * 1.7);
      b.push *= 1 - Math.min(1, dt * 3.5);
      const z0 = b.z; b.z += Math.cos(b.yaw) * b.v * dt; b.x += (Math.sin(b.yaw) * b.v + b.push) * dt;
      b.slope += ((high(b.z + 8) - high(b.z)) / 8 - b.slope) * Math.min(1, dt * 4);
      // Up and down is against the land as it falls away, so letting go keeps you at the same height above it.
      let up = -sy * 19; for (const l of lifts) if (Math.hypot(b.x - l.x, b.z - l.z) < l.r) { b.lift = .9; } if ((b.lift -= dt) > 0) up = 24; if (bounce > 0) { bounce -= dt; up = 26; }
      const over_ = way ? Math.max(0, Math.abs(b.x - way.x) - way.w) : 40, top = high(b.z) + (way ? way.f : 0) + 32 + 18 * (1 - smooth(60, 240, b.z)) - Math.min(6, over_ * .3); if (b.y > top - 6) up = Math.min(up, (top - b.y) * 2.5);
      if (drop > 0) up += (high(b.z) + 3 + 26 * (1 - drop) - b.y) * .9 * drop;
      b.vy += (up - b.vy) * Math.min(1, dt * 5);
      b.y += b.vy * dt + high(b.z) - high(z0);
      if (rise > b.vy + (b.slope * b.v) && rise < 46) b.y += Math.max(0, (rise - Math.max(0, b.vy)) * dt * .8);
      // Touching: along the ground is fine, a wall pushes you back.
      const sea = b.z > 2150 && b.z < 2520 ? .9 : -1e9, low = Math.max(land(b.x, b.z), sea) + 1.15;
      if (b.y < low) { const deep = low - b.y; if (deep > 2.6) { const s = Math.sign((way?.x ?? 0) - b.x) || 1; bump(s); for (let i = 0; i < 12 && land(b.x, b.z) + 1 > b.y; i++) b.x += s * .5; b.y = Math.max(b.y, Math.min(low, b.y + dt * 60)); } else { b.y = low; b.vy = Math.max(0, b.vy); } }
      // Coming up to a cave: down to its mouth in good time.
      for (const r of ROOFS) { const gap = r.z0 - b.z; if (r.thick || gap < 0 || gap > 46) continue; const o = put(r.way, r.z0), y = high(r.z0) + o.f + r.h * .62 + gap * .55; if (Math.abs(b.x - o.x) < o.w + 8 && b.y > y) { b.y += (y - b.y) * Math.min(1, dt * 7); b.vy = Math.min(0, b.vy); } }
      for (const r of ROOFS) if (b.z > r.z0 - 1 && b.z < r.z1 + 1) { const y = under(r, b.x, b.z); if (y === null) continue; if (r.thick && b.y > y + r.thick * .45) { const o = put(r.way, b.z), t = high(b.z) + o.f + r.h + r.thick * 1.3 + 1.2; if (b.y < t) b.y += (t - b.y) * Math.min(1, dt * 14); } else if (b.y > y - 1.3) { b.y += (y - 1.3 - b.y) * Math.min(1, dt * 14); b.vy = Math.min(0, b.vy); } if (!r.got && r.thick && b.y < y) { r.got = r.seen = b.z; pop('Under the arch', 50, '#ffe8a0'); M.sound('coin'); } }
      for (const o of POSTS) { const D = Math.hypot(b.x - o.x, b.z - o.z), r = o.r * (o.kind === 'needle' ? 1.25 - .9 * hold((b.y - o.y) / o.tall, 0, 1) : 1); if (b.y > o.y + o.tall + 2) continue; if (D < r + .9) { bump(Math.sign(b.x - o.x) || 1); b.x = o.x + (Math.sign(b.x - o.x) || 1) * (r + 1); } else if (D < r + 4.6) b.near = .25; }
      { const L = LOG, D = Math.hypot(b.x - L.x, b.y - L.y); if (b.z > L.z0 - 1 && b.z < L.z1) { if (D < L.r + 1) { const k = L.r - 1.3; if (D > k) { b.x = L.x + (b.x - L.x) * k / D; b.y = L.y + (b.y - L.y) * k / D; } b.near = .25; if (!L.got) { L.got = true; pop('Hollow tree', 150, '#ffe8a0'); M.sound('crown'); } } else if (D < L.r + 2.6) { b.y += (L.r + 2.8 - D) * dt * 12; } } }
      for (const o of GATES) if (!o.got && b.z > o.z && b.z - o.z < 4) { o.got = true; if (Math.abs(b.x - o.x) < 4.4 * o.k && b.y < o.y + 7 * o.k) { pop('Gate', 50, '#ffb090'); M.sound('coin'); } }
      if (b.z > SLEEPER.z - 6 && b.z < SLEEPER.z + 6 && Math.abs(b.x - SLEEPER.x) < 9 && b.y < SLEEPER.y + 12 && bounce <= 0) { bounce = .7; pop('Bounce', 150, '#a0f0c0'); M.sound('boing'); SLEEPER.hit = .5; }
      // Close to rock: the longer, the more it's worth.
      const wall = Math.max(land(b.x - 5, b.z), land(b.x + 5, b.z)) > b.y + .4 ? Math.sign(land(b.x + 5, b.z) - land(b.x - 5, b.z)) : 0; if (wall || b.y - low < 2.6 && way?.way.name) b.near = .25; b.wall = wall;
      if (b.near > 0 && b.safe <= 0) { const n = Math.floor(flowFor * 2); flowFor += dt; if (Math.floor(flowFor * 2) > n) { const k = Math.min(5, 1 + Math.floor(flowFor / 1.5)); flow += 5 * k; if (n % 2) M.sound('tick'); } for (const q of wall ? [wall] : [-1, 1]) if (say() < .7) puff({ x: b.x + q * 3, y: b.y - .5, z: b.z - .5, vy: 2, vz: b.v * .9, r: .2, life: .35, color: b.z < 870 ? [.9, .97, 1] : hex('#ffe0b0') }); }
      else if (flowFor > 0 && b.near < -.5) { if (flow >= 15) pop('Close', flow, '#8cf0ff'); flow = flowFor = 0; }
      // The ways, once you're well into one.
      for (const w of NAMED) { const mid = w.roof ? w.roof[0] + 30 : w.at[2][0]; if (z0 < mid && b.z >= mid) { const o = put(w, mid); if (Math.abs(b.x - o.x) < o.w + 5 && !found.has(w.name)) { found.add(w.name); pop(w.name, w.pay, w.secret ? '#ff9ce8' : '#a0ffb0'); M.sound(w.secret ? 'win' : 'crown'); } } }
      if (b.z > HIDDEN.roof[0] && z0 <= HIDDEN.roof[0] && Math.abs(b.x - put(HIDDEN, b.z).x) < 14) { burst(b.x, b.y, b.z, 40, [.85, .97, 1], 14, .8); M.sound('gush'); }
      for (const q of rings) if (!q.hit && z0 <= q.z && b.z > q.z) { q.hit = true; if (Math.hypot(b.x - q.x, b.y - q.y) < 6.6) { b.boost = 1.3; pop('Ring', 50, '#f8d038'); M.sound('crown'); } }
      for (const q of coins) if (!q.got && Math.abs(q.z - b.z) < 2.6 && Math.hypot(b.x - q.x, b.y - q.y) < 3.6) { q.got = true; out.points += q.big ? 25 : 10; M.sound('coin'); burst(b.x, b.y, q.z, 3, C.gold, 4, .3); }
      b.roll += (hold(b.yaw * 1.1 + (want - b.yaw) * .5, -.95, .95) - b.roll) * Math.min(1, dt * 7);
      if ((fire -= dt) <= 0 && b.z > 120) { const o = targets().sort((p, q) => p.z - q.z)[0]; if (o) { shoot(o); fire = Math.max(.45, .95 - g.num('kf') * .05); } else fire = .15; }
      trail.push([b.x, b.y, b.z]); if (trail.length > 240) trail.shift();
    }

    /* everyone else */
    function others(dt, t) {
      for (const r of riders) { r.out -= dt; const sec = r.z < 860 ? 0 : r.z < 1550 ? 1 : 2, w = NAMED[sec * 3 + r.go[sec]], on = r.z > w.at[0][0] && r.z < w.at.at(-1)[0] ? put(w, r.z) : { x: [-16, 4, 18][r.i], w: 30, f: 0 }, gap = r.z - b.z, want = !playing ? 30 : r.out > 0 ? 20 : hold((36.4 + r.i * .9 - gap * .035) * (1 - .36 * smooth(LONG - 190, LONG - 60, r.z)), 20, 50); r.v += (want - r.v) * Math.min(1, dt * 1.5); r.z += r.v * dt; const tx = on.x + Math.sin(t * .5 + r.i * 2) * on.w * .3, vx = hold((tx - r.x) * 1.4, -20, 20); r.x += vx * dt; r.roll += (vx * .04 - r.roll) * Math.min(1, dt * 4); const ty = Math.max(land(r.x, r.z) + 3, high(r.z) + on.f + 9 + Math.sin(t * .6 + r.i) * 3 + 20 * (1 - smooth(40, 200, r.z))); r.y += (ty - r.y) * Math.min(1, dt * 3); }
      if (playing && !over) for (const w of WAVES) if (!w.done && b.z > w.z) { w.done = true; if (foes.filter(f => !f.gone && f.kind !== 'bird').length < 2) for (let i = 0; i < w.n; i++) { const s = i % 2 ? 1 : -1; foes.push({ kind: w.kind, hp: w.kind === 'jet' ? 2 : 1, hit: 0, s, i, t: i, life: 10, who: Math.floor(say() * 8), x: b.x + s * (24 + i * 5), y: b.y + 8, z: b.z + 60 + i * 8, turn: 0, far: 27 + i * 9, off: s * (5 + i * 2) }); } }
      for (const f of [...foes]) {
        f.t += dt; f.hit -= dt; f.life -= dt; const drop = () => foes.splice(foes.indexOf(f), 1);
        if (f.gone) { f.gone += dt; f.vy -= 24 * dt; f.y += f.vy * dt; f.z += b.v * .5 * dt; f.turn += dt * 7; if (f.gone > 1.4) drop(); continue; }
        if (f.kind === 'bird') { f.z += b.v * .5 * dt; f.x += -f.s * 7 * dt; f.y += Math.sin(f.t * 2) * dt * 3; }
        else { const z = b.z + (f.life < 0 ? 130 : f.far), w = nearest(f.x, f.z); f.z += hold(z - f.z, -30 * dt, (b.v + 24) * dt); const tx = (w && w.w < 20 ? w.x : b.x) + hold(f.off + Math.sin(f.t * .9) * 5, -(w?.w ?? 20) + 3, (w?.w ?? 20) - 3); f.x += hold((tx - f.x) * 2, -24, 24) * dt; f.y += hold((high(f.z) + b.y - high(b.z) + 1 + Math.sin(f.t * 1.3) * 3 - f.y) * 2, -18, 18) * dt; }
        f.y = Math.max(f.y, land(f.x, f.z) + 2.5); if (!over && Math.hypot(f.x - b.x, f.y - b.y, f.z - b.z) < 2.3) { if (b.spin > 0) crush(f); else { bump(Math.sign(b.x - f.x) || 1); f.life = -1; } }
        if (f.z < b.z - 14 || f.z > b.z + 128) drop();
      }
      for (const o of rocks) { o.hit -= dt; if (o.gone) continue; if (Math.hypot(o.x - b.x, o.y - b.y, o.z - b.z) < o.r + .8) { if (b.spin <= 0) bump(Math.sign(b.x - o.x) || 1); crush(o); } }
      if (b.z > onix.z - 120) onix.up = Math.min(1, onix.up + dt * .6); onix.hit -= dt; if (!onix.gone) { onix.y = high(onix.z) + 8; if (onix.up > .5 && Math.abs(b.z - onix.z) < 3 && Math.abs(b.x - onix.x) < 6 && b.y < onix.y + 15) bump(Math.sign(b.x - onix.x) || 1); } else onix.gone += dt;
      for (const s of [...shots]) { s.q += dt * 3.2; s.x += Math.sin(b.yaw) * b.v * dt; s.z += Math.cos(b.yaw) * b.v * dt; const c = hex(KINDS[s.kind].color), o = s.o; for (let i = 0; i < 9; i++) { const q = hold(s.q - i * .03, 0, 1), w = Math.sin(q * 3.14); world.dot(s.x + (o.x - s.x) * q + w * s.side, s.y + (o.y + .5 - s.y) * q + w * 1.5, s.z + (o.z - s.z) * q, 1.3 - i * .11, i < 2 ? [1, 1, 1] : c, .95 - i * .09); } if (s.q >= 1) { shots.splice(shots.indexOf(s), 1); if (!o.gone) strike(o, s.kind); } }
    }

    /* drawing */
    const suited = (who, x, y, z, yaw, roll, suit, alpha = 1) => { world.add(suit, place(x, y - .1, z, yaw, -.62, -roll, .78), null, alpha); world.mon(who, x - Math.sin(roll) * .75, y - .2 - Math.cos(roll) * .75, z - .25, 2.05, { lean: roll, front: .9 }); };
    function show(k, dt, t) {
      const face = g.ready({ id: g.hero, ...wear(g) }), open_ = smooth(LONG - 185, LONG - 140, b.z), flap = Math.sin(t * 21) * .03, roll = b.roll * (1 - open_ * .6) + (b.spin > 0 ? b.turn * (1 - b.spin / .62) * 6.283 : 0);
      if (done > .8) world.mon(face, b.x, b.y - (bike ? .75 : .9), b.z - .2, 2.2, { front: .9 });
      else if (!(b.safe > 0 && playing && !over && Math.sin(t * 30) > .5)) suited(face, b.x, b.y + flap, b.z, b.yaw * (1 - done), roll, model.suit);
      if (open_ > .02 && done < 1) world.add(model.chute, place(b.x, b.y + 2 - (1 - open_) * 1.4, b.z, b.yaw, 0, -b.roll * .4, .5 + open_ * .75));
      // Two thin lines of air from the wings.
      if (!over && open_ < .5) { const hot = b.near > 0; for (const q of [-1, 1]) puff({ x: b.x + Math.cos(roll) * q * 1.9, y: b.y - Math.sin(roll) * q * 1.9 + .1, z: b.z - .3, r: hot ? .2 : .13, life: .24, line: true, color: b.boost > 0 ? C.gold : hot ? hex('#a8f4ff') : [1, 1, 1] }); }
      const low = Math.max(land(b.x, b.z), 0); if (b.y - low < 26) world.shadow(b.x, low + .3, b.z, 2 + (b.y - low) * .04, .8 - (b.y - low) / 34);
      riders.forEach(r => { if (r.z > b.z - 3 && r.z < b.z + 260) suited(g.ready({ id: r.id }), r.x, r.y, r.z, 0, r.roll + (r.out > 0 ? r.out * 6 : 0), model.coats[r.i]); });
      foes.forEach(f => { if (f.z < b.z - 3) return; const white = f.hit > 0 ? [2, 2, 2] : null; if (f.kind === 'jet') { world.add(model.jet, place(f.x, f.y - .3, f.z + .5, Math.PI, .2, f.turn, 1.1), white); world.mon(g.ready(dog(g, f.who)), f.x, f.y - 1.1, f.z, 2.4, { lean: f.turn + Math.sin(f.t * 2) * .15 }); for (const q of [-.45, .45]) world.dot(f.x + q, f.y - 1.3, f.z + .5, 1, hex('#ffb040'), .8); } else if (f.kind === 'drone') world.add(model.drone, place(f.x, f.y, f.z, t * 1.5, 0, f.turn, 1.6), white); else world.mon(g.ready({ id: 16 }), f.x, f.y - .8, f.z, 2, { flip: f.s < 0, squash: 1 + Math.sin(t * 13 + f.t) * .12, lean: f.turn }); });
      rocks.forEach(o => { if (!o.gone && o.z > b.z - 6 && o.z < b.z + 240) world.add(o.ice ? model.ice : model.stone, place(o.x, o.y + Math.sin(t + o.a) * .4, o.z, t * .3 + o.a, t * .2, 0), o.hit > 0 ? [2, 2, 2] : null); });
      if (onix.up > 0 && b.z < onix.z + 20 && !(onix.gone > 1)) world.mon(g.ready({ id: 95 }), onix.x, high(onix.z) - 22 + smooth(0, 1, onix.up) * 21 - (onix.gone || 0) * 30, onix.z, 22, { lean: Math.sin(t * 1.4) * .06, flash: onix.hit > 0 ? [1, 1, 1] : null });
      SLEEPER.hit = Math.max(0, (SLEEPER.hit || 0) - dt); if (Math.abs(SLEEPER.z - b.z - 100) < 190) world.mon(g.ready({ id: 143 }), SLEEPER.x, SLEEPER.y - .6, SLEEPER.z, 11, { squash: 1 + Math.sin(t * 1.6) * .03 - Math.sin(SLEEPER.hit * 12) * .18 * SLEEPER.hit, wide: 1.15 });
      for (const f of friends) { const gap = f.z - b.z; if (gap > 90 && !f.t || f.over) continue; f.t = (f.t || 0) + dt; if (f.leap) { const q = (f.t / 2.6) % 1.5; if (gap < -20) f.over = true; if (q < 1) { const a = q * 3.14; world.mon(g.ready({ id: f.id }), f.x + Math.cos(a) * 20 * Math.sign(f.x), -17 + Math.sin(a) * 24, f.z, f.tall, { flip: f.x < 0, lean: Math.cos(a) * -.6 * Math.sign(f.x) }); if (q < .2 || q > .8) for (let i = 0; i < 2; i++) puff({ x: f.x + Math.cos(a) * 20 * Math.sign(f.x) + (say() - .5) * 8, y: 1, z: f.z, vy: 9, r: .9, life: .7, color: [.9, .97, 1] }); } continue; } if (f.t > 8) { f.over = true; continue; } const z = b.z + 62 + f.t * 2, x = f.side * (48 - f.t * 9), y = high(z) + 30 + Math.sin(f.t * 1.2) * 4 + Math.max(0, f.t - 6) * 12; world.mon(g.ready({ id: f.id }), x, y, z, f.tall, { flip: f.side < 0, squash: 1 + Math.sin(t * 5) * .06 }); if (f.color && say() < .5) puff({ x: x + (say() - .5) * 5, y: y + 2, z, vy: -2, r: .5, life: 1, color: hex(f.color) }); }
      rings.forEach(q => { if (q.z > b.z && q.z < b.z + 230 && !q.hit) world.add(model.ring, place(q.x, q.y, q.z, 0, 0, t * .5, 1.1)); });
      coins.forEach(q => { if (!q.got && q.z > b.z - .5 && q.z < b.z + 150) world.add(model.coin, place(q.x, q.y, q.z, t * 2.6 + q.z * .1, 0, 0, q.big ? 1.7 : 1.1), q.big ? [1.25, .8, 1.3] : null); });
      // Warm air that lifts you: leaves and snow going round and up.
      for (const l of lifts) if (l.z > b.z - 12 && l.z < b.z + 200) for (let i = 0; i < 46; i++) { const q = (i / 46 + t * .22) % 1, a = i * 2.4 + t * 1.6, r = l.r * (.55 + .45 * hash(i, 1)); world.dot(l.x + Math.cos(a) * r, land(l.x, l.z) + q * 42, l.z + Math.sin(a) * r, .8, l.z < 800 ? [1, 1, 1] : hex(l.z < 1500 ? '#ffe2a0' : '#ffc0dc'), Math.sin(q * 3.14) * .9); }
      // The waterfall with the cave behind it.
      { const z = HIDDEN.roof[0] - 1.5; if (z > b.z - 4 && z < b.z + 300) { const o = put(HIDDEN, z), y = high(z); for (let i = 0; i < 90; i++) { const u = (i % 15) / 14 * 2 - 1, q = ((i * .618) % 1 + t * .9 * (.9 + (i % 4) * .08)) % 1; world.dot(o.x + u * (o.w + 1), y + 34 - q * q * 34, z, 4.6, i % 3 ? hex('#a8e0f4') : [1, 1, 1], .62); } for (let i = 0; i < 12; i++) world.dot(o.x + (hash(i, 1) - .5) * 24, y + 1 + Math.sin(t * 2 + i) * .8, z - 2, 6, [1, 1, 1], .35); } }
      // Clouds, petals and whatever else is in the air.
      for (let i = 0; i < 26; i++) { const z = 40 + i * 104, q = i % 2 ? 1 : -1; if (z > b.z - 30 && z < b.z + 640) world.add(model.cloud, place(q * (70 + hash(i, 2) * 90) + Math.sin(t * .05 + i) * 6, high(z) + 62 + hash(i, 3) * 40 - (i < 3 ? 40 : 0), z, i, 0, 0, 1.2 + hash(i, 4)), null, .82); }
      const p = parts(b.z); for (let i = 0; i < 34; i++) { const z = Math.floor(b.z / 4) * 4 + 7 + i * 3.1, x = b.x + Math.sin(i * 77) * 24 + Math.sin(t * .7 + i) * 2, y = b.y + ((i * 7.3 - t * 2.4) % 22 + 22) % 22 - 9; if (p[0] > .5) world.dot(x, y, z, .28, [1, 1, 1], .85); else if (p[2] > .4) world.dot(x, y, z, .36, hex('#ffbcd6'), .9); else if (p[1] > .5 && i < 14) world.dot(x, y, z, .24, hex('#ffe2a8'), .7); }
      if (p[4] + p[3] > .3) [[2260, -48, 40], [2380, 46, 34], [2560, -42, 30], [2640, 38, 36], [2720, -60, 44]].forEach(([z, x, h], i) => { if (z > b.z - 10) world.add(model.balloons[i % 3], place(x, high(z) + h + Math.sin(t * .6 + i), z, i)); });
      if (b.z < 90) { world.add(model.copter, place(6, high(0) + 56, 4 + t * 3, .2, .05, 0, 1.5)); world.add(model.blade, place(6, high(0) + 60.6, 3 + t * 3, t * 26, 0, 0, 1.3), null, .5); }
      // What to land on, already on its way.
      if (b.z > 2480) { const z = Math.max(b.z + 3 * (1 - Math.min(1, done * 1.3)) + (LONG - Math.min(b.z, LONG)) * .24, 2570); if (bike) world.add(model.ride, place(0, high(z), z, 0, 0, 0, 1.15)); else for (let i = -1; i < 3; i++) world.add(i === 2 ? model.nose : model.ride, place(0, high(z) + .2, z + i * 24 - 12)); if (!over) for (let i = 0; i < 20; i++) { const q = i / 20 * 6.283 + t * 2, r = 3.4 + (LONG - b.z) * .02; world.dot(Math.cos(q) * r, high(z) + (bike ? .4 : 4.2), z + Math.sin(q) * r, .5, C.gold, .9); } }
      for (const o of [...bits]) { o.t += dt; if (o.t > o.life) { bits.splice(bits.indexOf(o), 1); continue; } if (!o.line) o.vy -= 12 * dt; o.x += o.vx * dt; o.y += o.vy * dt; o.z += o.vz * dt; world.dot(o.x, o.y, o.z, o.r * 1.7, o.color, (1 - o.t / o.life) * (o.line ? .6 : .9)); }

      // The camera stays level. It's where you were a moment ago, so it goes through the same gap.
      const tall = g.W / 600 < 1, far = (tall ? 12.5 : 11) + done; let at = null; for (let i = trail.length - 1; i >= 0; i--) if (b.z - trail[i][2] >= far * .96) { at = trail[i]; break; }
      const from = at && !over ? [at[0], Math.max(at[1], b.y - 2) + 2.9, b.z - far] : [b.x * .9, b.y + 3.4 + (over ? .6 : 0), b.z - far], ceil = ROOFS.find(r => !r.thick && from[2] > r.z0 && from[2] < r.z1); if (ceil) { const y = under(ceil, from[0], from[2]); if (y) from[1] = Math.min(from[1], y - 1.2); } from[1] = Math.max(from[1], land(from[0], from[2]) + 1.4, 1.6);
      if (!cam) cam = from; cam = [cam[0] + (from[0] - cam[0]) * Math.min(1, dt * 6), cam[1] + (from[1] - cam[1]) * Math.min(1, dt * 5) + (playing ? (high(from[2]) - high(from[2] - b.v * dt)) * .6 : 0), from[2]];
      // Never on the other side of a roof's front.
      if (!over) for (const r of ROOFS) if (cam[2] < r.z0 + 1 && b.z > r.z0 - 16) { const o = put(r.way, r.z0), y = high(r.z0) + o.f + r.h; if (Math.abs(b.x - o.x) > o.w + 3 || r.thick && b.y > y - 1) continue; const q = smooth(-16, -3, b.z - r.z0); cam[1] += Math.min(0, Math.max(b.y + .8, Math.min(cam[1], y * 1 - r.h * .22)) - cam[1]) * q; cam[0] += (hold(cam[0], o.x - o.w * .7, o.x + o.w * .7) - cam[0]) * q; }
      const aim = [b.x + Math.sin(b.yaw * .8) * 13, b.y + b.slope * 9 - .2, b.z + 13]; if (!look) look = aim; look = [look[0] + (aim[0] - look[0]) * Math.min(1, dt * 4.5), look[1] + (aim[1] - look[1]) * Math.min(1, dt * 5), aim[2]];
      { const off = b.x - (cam[0] + (look[0] - cam[0]) * far / (far + 13)), most = tall ? 1.5 : 3; if (Math.abs(off) > most) { const q = (off - Math.sign(off) * most); cam[0] += q * .9; look[0] += q; } }
      const cave = ROOFS.some(r => !r.thick && b.z > r.z0 + 6 && b.z < r.z1 - 4 && under(r, b.x, b.z)); dim += ((cave ? 1 : 0) - dim) * Math.min(1, dt * 3);
      if (b.z < 2000) world.add(model.far, place(cam[0] * .9, cam[1] - 40 - b.z * .02, cam[2] + 800, 0, 0, 0, 1));
      world.draw(dt, cam, look, { wide: tall ? 1.28 : 1.02, z: b.z });
      words(k, dt, t);
    }
    const fit = (k, text, x, y, size, color = '#fff') => { k.c.font = '24px "DotGothic16", monospace'; k.text(text, x, y, Math.min(size, (g.W - 16) / Math.max(1, text.length) / .6), color); };
    function words(k, dt, t) {
      const { c } = k, v = g.W, m = v / 2, w = Math.min(v - 40, 380), x0 = m - w / 2, at = [b, ...riders].sort((p, q) => q.z - p.z).indexOf(b); if (!over) tag.textContent = ['1st', '2nd', '3rd', '4th'][at];
      k.round('rgba(20,24,44,.55)', x0 - 4, 66, w + 8, 10, 5); k.box('#8cb4f0', x0, 68, w * hold(b.z / LONG, 0, 1), 6); riders.forEach(r => k.oval(COATS[r.i][0], x0 + hold(r.z / LONG, 0, 1) * w, 71, 5, 5)); k.oval('#fff', x0 + hold(b.z / LONG, 0, 1) * w, 71, 7, 7); k.oval('#f04a30', x0 + hold(b.z / LONG, 0, 1) * w, 71, 5, 5);
      shown += (out.points - shown) * Math.min(1, dt * 9); k.text(Math.round(shown).toLocaleString('en-US'), m, 104, 34, '#f8d038');
      pops.forEach((p, i) => { p.t += dt; c.globalAlpha = hold((1.6 - p.t) * 3, 0, 1) * (i ? .7 : 1); fit(k, p.text, m, 138 + i * 26, i ? 18 : 23, p.color); c.globalAlpha = 1; }); while (pops.length && pops.at(-1).t > 1.6) pops.pop();
      if (over) { if (done > .9) [landed, `Paths ${found.size} of ${NAMED.length}`, `Smashed ${smashed}`].filter(Boolean).forEach((s, i) => { if (done > .9 + i * .35) fit(k, s, m, 200 + i * 32, 26, i ? '#fff' : '#a0ffb0'); }); return; }
      // Names over the ways ahead.
      if (playing) for (const w of NAMED) { const z = w.at[1][0] + 10, gap = z - b.z; if (w.secret || gap < 25 || gap > 190) continue; const o = put(w, z), s = world.spot(o.x, high(z) + o.f + 24, z); if (!s || s[0] < .02 || s[0] > .98) continue; const Y = Math.max(184, s[1] * 600); c.globalAlpha = hold((190 - gap) / 30, 0, 1) * hold((gap - 25) / 20, 0, 1); k.text(w.name, hold(s[0] * v, w.name.length * 4.6, v - w.name.length * 4.6), Y, 17, '#fff'); k.text(`+${w.pay}`, hold(s[0] * v, 24, v - 24), Y + 19, 15, '#a0ffb0'); c.globalAlpha = 1; }
      if (flow >= 10) { const s = world.spot(b.x, b.y + 2.6, b.z); if (s) k.text(`Close ${flow}`, s[0] * v, s[1] * 600, 18, '#8cf0ff'); }
      if (count) k.text(count, m, 205, 72, '#fff'); if (!playing || b.z < 190 || pad.still > 3 && b.z < 400) ['Slide to fly', 'Tap to spin'].forEach((s, i) => fit(k, s, m, 250 + i * 30, 23));
    }
    g.stage((k, t, dt) => {
      dt = Math.min(dt, .05);
      if (playing && !over) { pad.tick(dt); fly(dt); } else if (!playing) { b.y = high(0) + 46 + Math.sin(t * 1.6) * .4; b.slope = -.16; }
      if (over) { done += dt; const q = Math.min(1, dt * 5); b.v += (26 - b.v) * dt * 2; b.z += b.v * dt; b.x -= b.x * q; b.y += (high(b.z) + (bike ? 1.75 : 5) - b.y) * q; b.roll *= 1 - q; b.yaw *= 1 - q; if (done > .8 && !b.down) { b.down = true; M.sound('clunk'); } }
      if (playing) others(dt, t); show(k, dt, t); if (b.z > LONG && !over) finish();
    }, pad.hands);
    let ended; const end = new Promise(ok => { ended = ok; });
    async function finish() {
      over = true; pad.el.remove(); foes.length = shots.length = 0; b.spin = b.safe = 0; if (flow) out.points += flow;
      const off = Math.abs(b.x), at = [b, ...riders].sort((p, q) => q.z - p.z).indexOf(b); pop(['1st', '2nd', '3rd', '4th'][at], [600, 400, 250, 100][at], '#f8d038'); landed = off < 2.5 ? 'Perfect landing +300' : off < 7 ? 'Good landing +100' : ''; out.points += off < 2.5 ? 300 : off < 7 ? 100 : 0;
      g.num('pnt', Math.min(99999, g.num('pnt') + Math.round(out.points))); M.sound('win'); await g.wait(3800); ended(true);
    }
    // For the test robot.
    S.flying = { b, pad, world, riders, foes, ways: NAMED, put, nearest, spin, get found() { return [...found]; }, get hits() { return hits; }, get points() { return out.points; }, jump(z, x) { b.z = z; const o = open(z).filter(o => o.w > 0)[0]; b.x = x ?? o.x; b.y = high(z) + ground(b.x, z) + 9; trail.length = 0; cam = look = null; riders.forEach(r => { r.z = z + 10; }); } };
    await g.wait(400); await g.say('dive.start', g.hero);
    count = 'Go'; M.sound('crown'); playing = true; await g.wait(700); count = '';
    return end;
  }

  const before = S.scenes.dive;
  S.scene('dive', { chapter: 2, step: 28, name: 'Skydiving', skip: g => g.go(g.has('totrain') ? 'rails' : 'bike'), async run(g) { const bike = !g.has('totrain'); if (!(await wing(g, bike))) return before.run(g); g.go(bike ? 'bike' : 'rails'); } });
})();
