/* Story, chapter 1: the walk from the apartment to the station, a side scroll drawn in layers. It opens with a wide shot of the building,
   then follows whoever is walking. One thumb: a tap on the ground walks there, a tap on a thing walks there and uses it.
   Numbers are in the street's own units: whoever is walking is 104 tall, y 0 is where the buildings meet the ground, and up is negative.
   Groceries: grocyes is set in the hall when the player says yes. Here grocgot is set, and the bag is carried as S.items.groceries. */
(() => {
  const S = PokemonStory, M = PokemonMinis, { hash, hold, smooth } = PokemonWorld, { sin, cos, abs, min, max, floor, PI } = Math, INK = '#262236';
  const lerp = (a, b, q) => a + (b - a) * q, TALL = 104, FEET = 32, END = 3330, STOP = 2985, STAIR = { x0: 436, x1: 676, y: -214 };
  S.lines({ 'street.groceries': 'After picking up the groceries for the neighbor' });

  /* ---------- shapes with a dark outline ---------- */
  const E = 3.2;
  const box = (k, color, x, y, w, h, r = 0, e = E) => { const { c } = k; c.fillStyle = INK; c.beginPath(); c.roundRect(x - e, y - e, w + e * 2, h + e * 2, r ? r + e : 1.5); c.fill(); c.fillStyle = color; if (r) { c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); } else c.fillRect(x, y, w, h); };
  const poly = (k, color, ...p) => { const { c } = k; c.beginPath(); p.forEach(([x, y]) => c.lineTo(x, y)); c.closePath(); c.strokeStyle = INK; c.lineWidth = E * 2; c.lineJoin = 'round'; c.stroke(); c.fillStyle = color; c.fill(); };
  const oval = (k, color, x, y, a, b = a, e = E) => { k.oval(INK, x, y, a + e, b + e); k.oval(color, x, y, a, b); };
  const line = (k, color, w, ...p) => { k.line(INK, w + E * 2, ...p); k.line(color, w, ...p); };
  const DARK = 'rgba(38,30,70,.16)', PALE = 'rgba(255,255,255,.3)';
  function glass(k, x, y, w, h, { frame = '#e8ecee', lit, curtain, bars } = {}) {
    box(k, frame, x, y, w, h); const a = x + 5, b = y + 5, v = w - 10, t = h - 10; k.box(lit || '#5f86a8', a, b, v, t); if (!lit) { k.box('#7fa6c6', a, b, v, t * .45); k.poly('rgba(255,255,255,.35)', [a + v * .14, b + t], [a + v * .46, b], [a + v * .62, b], [a + v * .3, b + t]); }
    if (curtain) { k.box(curtain, a, b, v * .3, t); k.box(curtain, a + v * .7, b, v * .3, t); } k.box(frame, x + w / 2 - 2.5, y, 5, h); k.box(DARK, a, b, v, 5); if (bars) for (let i = 1; i < 6; i++) k.box(INK, x + w * i / 6 - 1.5, y - 2, 3, h + 4);
  }
  const shutter = (k, x, y, w, h, color = '#b9c0c6') => { box(k, color, x, y, w, h); for (let i = y + 9; i < y + h - 4; i += 11) { k.box('rgba(38,34,54,.26)', x, i, w, 3); k.box(PALE, x, i + 3, w, 2); } k.box(DARK, x, y, w, 9); box(k, '#8d949c', x, y + h - 8, w, 8, 0, 2); k.box(INK, x + w / 2 - 9, y + h - 6, 18, 4); };
  const awning = (k, x, y, w, color, deep = 42) => { const n = max(3, Math.round(w / 34)), v = w / n; poly(k, color, [x + 6, y], [x + w - 6, y], [x + w + 10, y + deep], [x - 10, y + deep]); for (let i = 0; i < n; i += 2) k.poly('#fff6e4', [x + 6 + i * (w - 12) / n, y], [x + 6 + (i + 1) * (w - 12) / n, y], [x - 10 + (i + 1) * (w + 20) / n, y + deep], [x - 10 + i * (w + 20) / n, y + deep]); for (let i = 0; i < n; i++) { const X = x - 10 + i * (w + 20) / n, V = (w + 20) / n; k.fill(INK, () => k.c.ellipse(X + V / 2, y + deep, V / 2 + 1, 12, 0, 0, PI)); k.fill(i % 2 ? color : '#fff6e4', () => k.c.ellipse(X + V / 2, y + deep - 1, V / 2 - 2, 10, 0, 0, PI)); } k.box(DARK, x - 2, y + deep - 7, w + 4, 6); };
  const pot = (k, x, y, s = 1, leaf = '#4f9a4c') => { for (let i = 0; i < 7; i++) { const a = -2.7 + i * .38; line(k, i % 2 ? leaf : '#3c8240', 5 * s, [x, y - 24 * s], [x + cos(a) * 24 * s, y - 30 * s + sin(a) * 30 * s]); } poly(k, '#c8643a', [x - 15 * s, y - 24 * s], [x + 15 * s, y - 24 * s], [x + 11 * s, y], [x - 11 * s, y]); k.box('#dd7c50', x - 15 * s, y - 24 * s, 30 * s, 6 * s); };
  const ac = (k, x, y) => { box(k, '#dfe3e2', x, y, 60, 40, 4); oval(k, '#8d969c', x + 22, y + 20, 14, 14, 2); for (const a of [0, 1.05, 2.1]) k.line('#c4ccd0', 3, [x + 22 - cos(a) * 12, y + 20 - sin(a) * 12], [x + 22 + cos(a) * 12, y + 20 + sin(a) * 12]); for (let i = 0; i < 3; i++) k.box('#9aa3a8', x + 43, y + 8 + i * 9, 11, 3); };
  function pole(k, x, top = -500) { box(k, '#a3a19c', x - 8, top, 16, -top + 2); k.box(DARK, x + 2, top, 6, -top); for (const [y, w] of [[top + 30, 112], [top + 66, 84]]) { box(k, '#8a8880', x - w / 2, y, w, 9); for (const q of [-.42, -.16, .2, .42]) box(k, '#f0eee4', x + q * w - 3, y - 9, 6, 9, 2, 2); } box(k, '#8f9aa6', x + 14, top + 100, 32, 50, 6); k.box(PALE, x + 18, top + 106, 6, 36); for (let i = 0; i < 5; i++) { k.box('#f0c030', x - 8, -130 + i * 16, 16, 8); k.box(INK, x - 8, -122 + i * 16, 16, 8); } }

  /* ---------- what stands along the street, from left to right ---------- */
  function apartment(k) {
    const Y = STAIR.y;
    // The roof is rusty and the walls are cream, the same as in the hallway.
    box(k, '#eadfae', 6, -420, 556, 420); k.box('#d9cb96', 6, Y, 556, -Y); k.box('#a8703c', 6, -62, 556, 62); for (let x = 26; x < 560; x += 22) k.box('rgba(70,40,20,.35)', x, -62, 3, 62); k.box(INK, 6, -65, 556, 3);
    for (const [x, y, w, h] of [[24, -398, 46, 30], [470, -392, 60, 24], [60, -130, 44, 26], [500, -170, 40, 46]]) k.oval('rgba(150,120,60,.18)', x + w / 2, y + h / 2, w, h);
    for (const x of [6, 190, 374, 548]) box(k, '#8a5730', x, -420, 14, 420, 0, 2); box(k, '#8a5730', 6, -424, 556, 12, 0, 2);
    poly(k, '#a5644c', [-34, -412], [602, -412], [548, -496], [26, -496]); for (let i = 1; i < 26; i++) { const q = i / 26; k.line('rgba(60,26,26,.32)', 4, [lerp(26, 548, q), -493], [lerp(-34, 602, q), -415]); } for (const [x, w] of [[90, 70], [300, 110], [470, 50]]) k.poly('rgba(120,140,160,.5)', [x, -490], [x + w, -490], [x + w * 1.06, -452], [x - 6, -452]); k.box(DARK, 6, -411, 556, 14);
    // Upstairs: 201, 202 and a window for each.
    const door = (x, color, n) => { box(k, color, x, -374, 66, 146); k.box(DARK, x, -374, 10, 146); k.box(PALE, x + 14, -364, 38, 4); oval(k, '#f0d060', x + 55, -296, 4, 4, 2); box(k, '#d8dce0', x + 20, -326, 26, 7, 0, 2); box(k, '#f2efe4', x + 16, -396, 34, 15, 2, 2); k.text(n, x + 33, -388, 14, INK, ''); };
    door(46, '#71889a', '201'); door(232, '#a85848', '202'); S.notice(k, 78, -358, 34, 42, [['退去', 13], ['通知', 13]], 'Notice to vacate', { tape: false }); glass(k, 128, -364, 50, 70, { bars: true }); glass(k, 314, -364, 50, 70, { lit: '#ffe2a0', bars: true }); glass(k, 408, -364, 118, 84, { curtain: '#a8c0b0' });
    for (const x of [196, 384]) { box(k, '#8f9aa6', x + 2, -350, 24, 34, 4, 2); oval(k, '#e8eef0', x + 14, -338, 7, 7, 2); }
    // Downstairs: dark windows and somebody's things.
    box(k, '#7c6450', 214, -150, 72, 150); k.box(DARK, 214, -150, 12, 150); oval(k, '#f0d060', 274, -74, 4, 4, 2); glass(k, 42, -158, 128, 84, { curtain: '#d8c8a0' }); glass(k, 400, -158, 120, 84); ac(k, 312, -42); k.line(INK, 9, [342, -44], [342, -96], [392, -96]); k.line('#d8d4c8', 4, [342, -44], [342, -96], [392, -96]);
    // The walkway.
    k.box('rgba(38,30,70,.3)', 6, Y + 14, 556, 26); box(k, '#8a5730', -14, Y, 590, 15); k.box('#b87f4c', -14, Y, 590, 5); for (const x of [-4, 180, 366]) { box(k, '#8a5730', x, Y + 15, 12, -Y - 15); k.box(DARK, x + 7, Y + 15, 5, -Y - 15); }
    for (let x = -6; x < 424; x += 19) box(k, '#a86e3a', x, Y - 54, 6, 54, 0, 2); box(k, '#c28a55', -14, Y - 62, 446, 10); box(k, '#a86e3a', 560, Y - 62, 14, 62); box(k, '#c28a55', 500, Y - 62, 74, 10); for (let x = 506; x < 560; x += 19) box(k, '#a86e3a', x, Y - 54, 6, 54, 0, 2);
    // A bicycle, and plants.
    for (const x of [70, 142]) { k.c.strokeStyle = INK; k.c.lineWidth = 9; k.c.beginPath(); k.c.arc(x, -24, 23, 0, 7); k.c.stroke(); k.c.strokeStyle = '#d8dce0'; k.c.lineWidth = 2.5; k.c.stroke(); k.oval(INK, x, -24, 4, 4); } line(k, '#3f8ad0', 5, [70, -24], [92, -62], [132, -62], [106, -24], [70, -24]); line(k, '#3f8ad0', 5, [142, -24], [130, -78]); line(k, '#3f8ad0', 5, [106, -24], [90, -72]); line(k, '#2a2c3c', 5, [78, -74], [100, -74]); line(k, '#2a2c3c', 4, [118, -84], [132, -80]); poly(k, '#d8dce0', [134, -76], [168, -76], [163, -50], [139, -50]);
    pot(k, 196, 0, 1.1); pot(k, 388, 0, .9, '#6aa850');
  }
  // Red iron stairs, on their own so that someone can be seen coming down them.
  function stairs(k) {
    const { x0, x1, y } = STAIR, n = 11, at = q => [lerp(x0, x1, q), lerp(y, 0, q)], red = '#c8402f', deep = '#a03226';
    line(k, deep, 9, [x0 + 4, y + 8], [x1 + 4, 6]); for (let i = 0; i < n; i++) { const [x, Y] = at((i + .5) / n); box(k, '#d85c48', x - 15, Y, 31, 7, 0, 2.5); }
    box(k, red, x0 - 9, y - 66, 9, 70); box(k, red, 556, -130, 10, 130);
  }
  function rails(k) { const { x0, x1, y } = STAIR, red = '#c8402f', at = q => [lerp(x0, x1, q), lerp(y, 0, q)]; for (let i = 0; i <= 9; i++) { const [x, Y] = at(i / 9); line(k, red, 3.5, [x, Y - 62], [x, Y + 4]); } line(k, '#e0604c', 7, [x0 - 4, y - 64], [x1 + 2, -62]); line(k, red, 4, [x0, y - 30], [x1, -30]); box(k, red, x1 - 4, -70, 11, 72); }

  // A wall, somebody's tree over it, and where the garbage goes.
  function lane(k) {
    for (const [x, y, r] of [[952, -196, 54], [1006, -224, 62], [1058, -186, 48]]) oval(k, '#5c9c58', x, y, r, r * .86); for (const [x, y, r] of [[940, -214, 30], [1000, -250, 34], [1052, -204, 26]]) k.oval('#7ab668', x, y, r, r * .7); for (const [x, y] of [[968, -180], [1020, -196], [990, -232], [1046, -222], [930, -196]]) oval(k, '#f49a2c', x, y, 8, 8, 2.5);
    box(k, '#b4b6b4', 686, -138, 404, 138); for (let j = 0; j < 4; j++) { k.box('rgba(38,34,54,.22)', 686, -138 + j * 35, 404, 3); for (let x = 686 + (j % 2) * 34; x < 1088; x += 68) k.box('rgba(38,34,54,.22)', x, -138 + j * 35, 3, 35); } box(k, '#cfd0cc', 680, -148, 416, 12); k.poly('rgba(60,80,60,.2)', [890, 0], [906, -70], [960, -40], [980, 0]);
    pole(k, 714);
    // The vending machine is the brightest thing on this side of the street.
    k.oval('rgba(38,30,70,.3)', 800, 4, 66, 7); box(k, '#d83c3c', 748, -176, 104, 172, 7); k.box('#f06050', 748, -170, 8, 160); box(k, '#f6f6ee', 760, -164, 80, 76, 3, 2); for (let i = 0; i < 12; i++) k.round(['#8a5a34', '#3f74cc', '#38a060', '#e8a830', '#d84a68'][i * 3 % 5], 766 + i % 6 * 12, -158 + (i / 6 | 0) * 36, 8.5, 24, 3); for (let i = 0; i < 2; i++) for (let j = 0; j < 6; j++) k.box(j % 3 ? '#3f74cc' : '#e84838', 767 + j * 12, -131 + i * 36, 7, 4); k.sign('あったか〜い', 'Hot drinks', 800, -76, 12, '#fff'); box(k, '#2c2e3c', 764, -40, 56, 24, 3, 2); box(k, '#d8dce4', 826, -66, 15, 32, 2, 2);
    // The sign for the garbage.
    box(k, '#8a8f98', 1036, -116, 6, 116, 0, 2); box(k, '#fffdf2', 1006, -132, 66, 52, 2, 2.5); k.box('#3f9a5c', 1006, -132, 66, 13); k.sign('年内', 'No more garbage collection this year', 1039, -109, 16, INK); k.sign('収集終了', '', 1039, -92, 14, '#c8322e');
  }
  // The only shop that's open, and the only warm light on the street.
  const SHOP = { x: 1130, w: 400, door: 1426 };
  function grocer(k) {
    const { x, w, door } = SHOP; box(k, '#d8b48c', x, -380, w, 380); k.box('#e6c8a2', x, -380, w, 30); k.box(DARK, x, -380, 16, 380); box(k, '#b88c68', x - 10, -396, w + 20, 18); for (const i of [0, 1, 2]) glass(k, x + 36 + i * 120, -344, 88, 72, i === 1 ? { lit: '#ffe2a0', curtain: '#f0b8a0' } : { curtain: '#dce4e8' });
    box(k, '#2f8a56', x + 6, -248, w - 12, 54, 4); k.box('#4aa870', x + 6, -248, w - 12, 8); k.sign('食料品', 'Groceries', x + w / 2, -219, 38, '#fffbe8'); for (const q of [-1, 1]) oval(k, '#f8d038', x + w / 2 + q * 110, -220, 15, 15, 2);
    box(k, '#ffe9b4', x + 14, -190, w - 28, 190); k.wash;
    // Shelves inside, full for New Year's.
    for (let j = 0; j < 3; j++) { for (let i = 0; i < 15; i++) { const X = x + 24 + i * 24, h = 20 + hash(i, j) * 16; if (X > door - 62 && X < door + 50) continue; k.round(['#e0584a', '#f0b838', '#48a878', '#3f8ad0', '#fff8e8', '#c878b8'][floor(hash(i * 3, j) * 6)], X, -128 + j * 46 - h, 18, h, 3); } k.box('#b07a48', x + 14, -128 + j * 46, w - 28, 6); }
    k.box('#fff8dc', x + 30, -184, w - 60, 7);
    awning(k, x, -192, w, '#38a068', 36);
    // Crates out front.
    const crate = (X, Y, color, r) => { box(k, '#c89858', X, Y, 82, 30); k.box('#a87840', X, Y + 13, 82, 4); for (let i = 0; i < 5; i++) oval(k, color, X + 10 + i * 15.5, Y - 3, r, r, 2); }; crate(x + 22, -34, '#f49a2c', 9); crate(x + 112, -34, '#d84a3c', 9); crate(x + 36, -72, '#8cc458', 10);
    for (let i = 0; i < 5; i++) { const X = x + 124 + i * 14; line(k, '#fffdf4', 8, [X, -42], [X + 3, -78]); line(k, '#58a850', 5, [X + 3, -80], [X + 9, -98]); }
    S.kadomatsu(k, x + w - 16, 2, .8);
  }
  // Two doors that slide apart. open: 0 to 1.
  const doors = (k, open) => { const { door } = SHOP, y = -144; k.box(INK, door - 51, y - 4, 102, 148); k.box('#ffdf9a', door - 46, y, 92, 144); k.box('#f4c878', door - 46, -20, 92, 20); for (const [i, color] of ['#48a878', '#e0584a', '#f0b838'].entries()) k.round(color, door - 34 + i * 24, -62, 18, 32, 3); k.box('#b07a48', door - 46, -30, 92, 6); for (const q of [-1, 1]) { const X = door + (q < 0 ? -46 : 2) + q * open * 34, v = 44 - open * 20; box(k, '#e8f0f0', X + (q < 0 ? 0 : open * 20 - open * 34), y, v, 144, 0, 2.5); k.box('#a8d0dc', X + 6 + (q < 0 ? 0 : open * 20 - open * 34), y + 8, v - 12, 126); k.poly('rgba(255,255,255,.5)', [X + 9 + (q < 0 ? 0 : -open * 14), y + 90], [X + v - 9 + (q < 0 ? 0 : -open * 14), y + 30], [X + v - 9 + (q < 0 ? 0 : -open * 14), y + 50], [X + 9 + (q < 0 ? 0 : -open * 14), y + 110]); } box(k, '#e0483a', door - 46, y - 2, 92, 20, 0, 2); for (let i = 1; i < 4; i++) k.box(INK, door - 46 + i * 23, y + 4, 2, 14); k.sign('営業中', 'Open', door, y + 9, 14, '#fff'); };

  function closed(k) {
    // A tall one with balconies. It's New Year's, so the quilts are out.
    box(k, '#c4ccd6', 1842, -640, 300, 640); k.box('#d6dce4', 1842, -640, 22, 640); k.box(DARK, 2112, -640, 30, 640); box(k, '#a8b2be', 1832, -654, 320, 16); box(k, '#d0d4d8', 2040, -700, 56, 46); line(k, '#8a929c', 3, [1890, -654], [1890, -730]); line(k, '#8a929c', 3, [1872, -716], [1908, -716]); line(k, '#8a929c', 3, [1876, -700], [1904, -700]);
    for (let j = 0; j < 4; j++) { const y = -616 + j * 108; for (let i = 0; i < 2; i++) { const x = 1876 + i * 126; glass(k, x, y, 100, 74, { curtain: ['#e8d0b0', '#b8c8d8', '#d8b8b8'][(i + j) % 3], lit: i + j === 3 ? '#ffe2a0' : '' }); } for (let i = 0; i < 2; i++) { const x = 1870 + i * 126; box(k, '#e4e8ec', x, y + 46, 114, 38); for (let q = 1; q < 8; q++) k.box('rgba(38,34,54,.24)', x + q * 14, y + 46, 3, 38); if ((i * 2 + j) % 3 === 0) { box(k, ['#f0a8b8', '#8fb8e8', '#f0d070'][j % 3], x + 16, y + 42, 50, 46, 4); for (const q of [0, 1, 2]) k.box(PALE, x + 22 + q * 15, y + 42, 7, 46); } } }
    const shop = (x, w, h, wall, top, color, [ja, en], board) => { box(k, wall, x, -h, w, h); k.box(DARK, x + w - 16, -h, 16, h); box(k, top, x - 8, -h - 14, w + 16, 16); const n = floor(w / 104); for (let i = 0; i < n; i++) glass(k, x + (w - n * 104) / 2 + 14 + i * 104, 26 - h, 76, 62, { curtain: i % 2 ? '' : '#dcd4c0' }); box(k, board, x + w / 2 - 74, -232, 148, 46, 4); k.sign(ja, en, x + w / 2, -208, 32, '#fffbe8'); shutter(k, x + 20, -142, w - 40, 142); awning(k, x, -178, w, color, 36); };
    shop(1566, 266, 352, '#a9b8c4', '#8494a2', '#3f78b8', ['薬局', 'Drugstore'], '#3f68a0'); shop(1850, 284, 250, '#c0a48c', '#96785f', '#a8584a', ['本屋', 'Bookstore'], '#8a4a3c');
    S.notice(k, 1652, -110, 92, 74, ['年末年始休業', '12/30〜1/3'], 'Closed for New Year\u2019s, December 30 to January 3'); S.notice(k, 1990, -110, 92, 74, ['本年もありがとう', 'ございました'], 'Thank you for this year'); S.rope(k, 1992, -130, 190, .8); pole(k, 1548); pot(k, 1584, 0, 1.1, '#6aa850');
    // An air pipe and steam come from behind here.
    box(k, '#9aa3ab', 2150, -330, 16, 330); box(k, '#c8ccd0', 2142, -344, 32, 14);
  }
  // An empty lot, and the city behind it.
  const LOT = [2186, 2590];
  function lot(k) {
    const [a, b] = LOT; for (let i = 0; i < 46; i++) { const x = a + i * 9, h = 16 + hash(i, 1) * 34; k.poly(i % 3 ? '#a8a45c' : '#8f9a54', [x - 5, 2], [x + (hash(i, 2) - .5) * 18, -h], [x + 6, 2]); } k.oval('#8a7a5c', a + 120, -4, 74, 12); box(k, '#e8eaf0', a + 206, -34, 62, 34, 3); k.box('#c4c8d0', a + 206, -34, 62, 8);
    for (let x = a; x < b; x += 18) { k.line('rgba(60,64,80,.75)', 2, [x, -120], [x + 18, -60], [x, 0]); k.line('rgba(60,64,80,.75)', 2, [x + 18, -120], [x, -60], [x + 18, 0]); } for (let x = a; x <= b + 2; x += 101) box(k, '#8f98a4', x - 4, -130, 8, 132); box(k, '#b4bcc6', a - 4, -130, b - a + 8, 7); k.box('#8f98a4', a, -5, b - a, 4);
    S.notice(k, a + 140, -112, 80, 78, [['初詣', 28], ['一月一日']], 'First shrine visit of the year, January 1', { tape: false }); S.notice(k, a + 330, -112, 78, 74, [['大晦日'], ['終夜運転']], 'New Year\u2019s Eve: trains run all night', { head: '#3f6fa8', tape: false }); pole(k, b + 26);
  }
  function station(k) {
    const x = 2660; // The track runs over it.
    for (const X of [x, x + 590]) { box(k, '#c2c6c8', X, -300, 66, 300); k.box(DARK, X + 44, -300, 22, 300); } box(k, '#dfe3e2', x + 40, -286, 570, 286); k.box(DARK, x + 66, -250, 530, 14); box(k, '#cfd3d4', x - 60, -336, 800, 52); k.box('#e8ecec', x - 60, -336, 800, 10); for (let i = 0; i < 9; i++) k.box('rgba(38,34,54,.18)', x - 30 + i * 90, -326, 4, 42);
    // The platform on top, with a roof.
    for (let i = 0; i < 5; i++) box(k, '#a8b0b8', x + 20 + i * 150, -480, 12, 146); box(k, '#eef0ee', x - 40, -372, 760, 36); k.box('#f0c030', x - 40, -344, 760, 6); poly(k, '#3f78b8', [x - 60, -480], [x + 740, -480], [x + 716, -516], [x - 36, -516]); k.box('#6a9cd4', x - 42, -510, 764, 8);
    box(k, '#3f6fa8', x + 40, -272, 570, 52); k.box('#5a8cc8', x + 40, -272, 570, 7); k.sign('駅', 'Station', x + 325, -245, 40); for (const q of [-1, 1]) k.box('#f8f4e8', x + 325 + q * 130 - 60, -248, 120, 5);
    // The way in, with gates and light.
    box(k, '#3a4052', x + 226, -200, 200, 200); k.box('#ffe9b4', x + 234, -192, 184, 192); k.box('#fff8dc', x + 246, -186, 160, 8); k.box('#e0c890', x + 234, -38, 184, 38); for (let i = 0; i < 4; i++) { box(k, '#a8b2bc', x + 244 + i * 48, -58, 20, 58, 4, 2.5); k.box(i === 1 ? '#e04838' : '#48c070', x + 249 + i * 48, -50, 10, 7); }
    box(k, '#262a38', x + 268, -170, 116, 50, 3); k.sign('渋谷', 'To Shibuya, 11:42', x + 326, -155, 19, '#f8c048'); k.text('11:42', x + 326, -133, 19, '#f8c048', '');
    // Ticket machines and a map.
    for (const X of [x + 92, x + 150]) { box(k, '#48a878', X, -124, 46, 124, 4); box(k, '#14202c', X + 7, -112, 32, 26, 2, 2); k.box('#8fe0ff', X + 10, -108, 26, 18); k.box('#f8d038', X + 9, -76, 12, 6); k.box(INK, X + 26, -76, 11, 4); k.box(INK, X + 10, -46, 26, 12); } box(k, '#fffdf4', x + 88, -196, 112, 56, 2); for (const [col, p] of [['#48a878', [[96, -170], [130, -184], [190, -180]]], ['#e0584a', [[98, -152], [140, -160], [192, -150]]], ['#f0b838', [[120, -190], [150, -166], [164, -146]]]]) k.line(col, 4, ...p.map(([a, b]) => [x + a, b]));
    for (const q of [212, 440]) S.kadomatsu(k, x + q, 2, .95); box(k, '#8aa0b4', x + 486, -44, 92, 12); for (const q of [494, 564]) box(k, '#6c7c8c', x + q, -32, 7, 32, 0, 2); glass(k, x + 474, -196, 112, 74, { frame: '#d8dce0' });
  }
  function road(k, a, b) {
    k.box('#c2c0ba', a, 0, b - a, 16); k.box(INK, a, -1.5, b - a, 3); k.box('#9f9ea0', a, 14, b - a, 6); k.box('#73758a', a, 20, b - a, 700); k.box('#7f9a84', a, 24, b - a, 30); k.box('#f2efe4', a, 58, b - a, 7); k.box('#5f6178', a, 210, b - a, 510); k.box('#f2efe4', a, 196, b - a, 7); k.box('#8a8a98', a, 203, b - a, 10);
    for (let x = floor(a / 40) * 40; x < b; x += 40) { if (x < a) continue; k.box('rgba(38,34,54,.25)', x, 0, 2.5, 15); if (hash(x, 1) < .12) { box(k, '#8d8f98', x + 4, 3, 32, 9, 1, 2); for (let i = 0; i < 5; i++) k.box(INK, x + 8 + i * 6, 4, 2.5, 7); } if (hash(x, 2) < .2) k.line('rgba(38,34,54,.28)', 2.5, [x, 84 + hash(x, 3) * 80], [x + 16, 92 + hash(x, 3) * 80], [x + 34, 86 + hash(x, 3) * 80]); }
    for (const [x, ch] of [[1180, '止'], [1240, 'ま'], [1300, 'れ']]) if (x > a && x < b) { k.c.save(); k.c.translate(x, 132); k.c.scale(1, .8); k.sign(ch, ch === '止' ? 'Stop' : '', 0, 0, 58, 'rgba(242,239,228,.85)'); k.c.restore(); } for (const x of [560, 2100]) if (x > a && x < b) { oval(k, '#8a8c9c', x, 112, 34, 12, 2.5); k.oval('#73758a', x, 112, 24, 7); }
  }
  const PAINT = [[-60, 690, apartment], [676, 1110, lane], [1110, 1550, grocer], [1500, 2190, closed], [2180, 2650, lot], [2590, 3420, station]];

  /* ---------- what moves ---------- */
  // The city far away, the houses behind, and a train on the line that goes to Shibuya. Each layer goes by at its own speed.
  function behind(k, cam, v, t) {
    const { c } = k, far = (q, draw) => { c.save(); c.translate(cam * (1 - q), 0); draw(cam * q - v / 2, cam * q + v / 2); c.restore(); };
    far(.06, (a, b) => { k.oval('#fff6d8', 250, -560, 46, 46); for (let i = 0; i < 9; i++) { const x = ((i * 290 + t * 7) % 2400) - 800, y = -760 + hash(i, 4) * 430, s = .7 + hash(i, 5) * .8; if (x < a - 200 || x > b + 200) continue; k.round('rgba(255,255,255,.85)', x - 90 * s, y, 180 * s, 26 * s, 13 * s); k.round('rgba(255,255,255,.85)', x - 50 * s, y - 20 * s, 96 * s, 40 * s, 20 * s); } });
    far(.14, (a, b) => { for (let i = floor(a / 46) - 1; i < b / 46 + 1; i++) { const h = 170 + hash(i, 7) ** 2 * 330; k.box(hash(i, 9) < .5 ? '#a9c2dc' : '#b8cee4', i * 46, -h, 44, h + 10); } const x = 360; k.poly('#e0705c', [x - 60, 0], [x - 6, -520], [x + 6, -520], [x + 60, 0], [x + 40, 0], [x, -330], [x - 40, 0]); k.box('#f4f0e8', x - 34, -240, 68, 18); k.box('#f4f0e8', x - 15, -400, 30, 11); k.box('#e0705c', x - 2, -620, 4, 102); });
    far(.34, (a, b) => { for (let i = floor(a / 78) - 1; i < b / 78 + 1; i++) { const h = 150 + hash(i, 17) ** 2 * 300, x = i * 78, col = ['#8fa4bc', '#a0aec0', '#98a0b8', '#b0a8b4'][floor(hash(i, 19) * 4)]; k.box(col, x, -h, 74, h + 10); k.box('rgba(255,255,255,.18)', x, -h, 74, 7); for (let j = 0; j < h / 34 - 1; j++) for (let q = 0; q < 3; q++) k.box(hash(i + q, j) < .16 ? '#ffe6a8' : 'rgba(60,76,110,.4)', x + 10 + q * 21, -h + 20 + j * 34, 13, 17); } });
    far(.62, (a, b) => {
      // The track, and a train every so often.
      const T = (t + 5) % 15, x = lerp(-900, 3400, T / 7), G = '#48a878'; if (T < 8) for (let i = 0; i < 6; i++) { const X = x - i * 212; if (X > b || X < a - 212) continue; box(k, '#e4e8ec', X, -366, 206, 66, 8); k.box(G, X, -318, 206, 13); for (let q = 0; q < 5; q++) k.box('#47607c', X + 12 + q * 39, -354, 27, 24); k.box(PALE, X, -363, 206, 5); }
      box(k, '#aab2bc', a - 9, -300, b - a + 18, 30); k.box('#c4ccd4', a - 9, -300, b - a + 18, 8); for (let i = floor(a / 250); i < b / 250 + 1; i++) { box(k, '#9aa4b0', i * 250, -270, 38, 280); k.box('rgba(38,30,70,.14)', i * 250 + 24, -270, 14, 280); }
      for (let i = floor(a / 190) - 1; i < b / 190 + 1; i++) { const X = i * 190 + hash(i, 31) * 30, h = 120 + hash(i, 33) * 70, wall = ['#d8c8b0', '#c8c4c0', '#d8b8a0', '#bcc8cc'][floor(hash(i, 35) * 4)], roof = ['#5a7388', '#7a5148', '#4f6a5c'][floor(hash(i, 37) * 3)]; box(k, wall, X, -h, 150, h + 10); poly(k, roof, [X - 16, -h], [X + 166, -h], [X + 128, -h - 46], [X + 22, -h - 46]); k.box('#6c8aa4', X + 26, -h + 24, 34, 30); k.box('#6c8aa4', X + 92, -h + 24, 34, 30); k.box(DARK, X, -h, 150, 9); }
    });
  }
  const wires = (k, t, a, b) => { const P = [-180, 714, 1548, 2616, 3500], { c } = k; c.strokeStyle = INK; c.lineWidth = 2.6; for (let i = 0; i < 4; i++) { if (P[i] > b || P[i + 1] < a) continue; for (const [dx, y, s] of [[-46, -478, 46], [-18, -478, 58], [24, -478, 52], [34, -442, 66]]) { c.beginPath(); c.moveTo(P[i] + dx, y); c.quadraticCurveTo((P[i] + P[i + 1]) / 2 + dx, y + s * 2 + sin(t * 1.3 + i + dx) * 5, P[i + 1] + dx, y); c.stroke(); } } };
  const bin = (k, x, y, s, color) => { k.fill(INK, () => { const { c } = k; c.moveTo(x - 30 * s, y + 3); c.bezierCurveTo(x - 38 * s, y - 40 * s, x - 14 * s, y - 42 * s, x - 7 * s, y - 62 * s); c.lineTo(x + 9 * s, y - 62 * s); c.bezierCurveTo(x + 16 * s, y - 42 * s, x + 38 * s, y - 38 * s, x + 30 * s, y + 3); }); k.fill(color, () => { const { c } = k; c.moveTo(x - 26 * s, y); c.bezierCurveTo(x - 33 * s, y - 37 * s, x - 11 * s, y - 40 * s, x - 4 * s, y - 54 * s); c.lineTo(x + 6 * s, y - 54 * s); c.bezierCurveTo(x + 13 * s, y - 40 * s, x + 33 * s, y - 35 * s, x + 26 * s, y); }); k.line(PALE, 4 * s, [x - 15 * s, y - 28 * s], [x - 18 * s, y - 10 * s]); };
  // Close to us, and quicker than everything else.
  function front(k, cam, v) { const { c } = k, q = 1.5; c.save(); c.translate(cam * (1 - q), 0); const a = cam * q - v / 2 - 200, b = cam * q + v / 2 + 200; for (const [x, kind] of [[420, 0], [1260, 1], [1900, 2], [2640, 0], [3420, 1], [4160, 2], [4800, 0]]) { if (x < a || x > b) continue; if (kind === 1) { for (const X of [0, 130, 260]) box(k, '#f4f6f8', x + X, 226, 16, 200); for (const y of [240, 272]) box(k, '#f4f6f8', x - 20, y, 316, 14, 7); } else if (kind === 2) { poly(k, '#f0742c', [x - 12, 220], [x + 12, 220], [x + 34, 330], [x - 34, 330]); k.poly('#fff', [x - 18, 250], [x + 18, 250], [x + 24, 280], [x - 24, 280]); box(k, '#d85c1c', x - 48, 328, 96, 14); } else for (let i = 0; i < 11; i++) { const A = -2.8 + i * .25; line(k, i % 2 ? '#3f7a4c' : '#2f6640', 15, [x, 400], [x + cos(A) * 120, 340 + sin(A) * 110]); } } c.restore(); }

  /* ---------- groceries ---------- */
  // What's on the shelves. Each is about 50 tall, around 0, 0. The first four are the ones to get: change that list for other groceries.
  const FOOD = {
    milk: k => { poly(k, '#f8fbff', [-15, -10], [15, -10], [15, 26], [-15, 26]); poly(k, '#dfeaf6', [-15, -10], [-8, -25], [8, -25], [15, -10]); k.box('#3f8ad0', -15, 2, 30, 12); },
    eggs: k => { for (const x of [-17, 0, 17]) oval(k, '#f8e6cc', x, -3, 9, 12, 2.5); poly(k, '#b8c4cc', [-30, 0], [30, 0], [25, 18], [-25, 18]); },
    leek: k => { for (const x of [-7, 6]) { line(k, '#fffdf4', 8, [x - 4, 26], [x, -2]); line(k, '#58a850', 8, [x, -4], [x + 6, -26]); } k.box('#e04848', -18, 6, 26, 6); },
    noodles: k => { box(k, '#8a5a3c', -19, -24, 38, 50, 4); box(k, '#fffdf0', -12, -16, 24, 30, 2, 0); k.text('そば', 0, -1, 12, INK, ''); },
    daikon: k => { k.fill(INK, () => k.c.ellipse(0, 6, 15, 25, 0, 0, 7)); k.oval('#fffef6', 0, 6, 11.5, 21.5); for (const x of [-9, 0, 9]) line(k, '#58a850', 5, [0, -14], [x, -28]); },
    apple: k => { oval(k, '#d84a3c', 0, 5, 19, 18); k.oval('#f08070', -7, -2, 5, 4); line(k, '#7a5030', 3, [0, -12], [4, -22]); },
    tea: k => { box(k, '#4f9a5c', -11, -16, 22, 42, 5); box(k, '#fff', -5, -26, 10, 9, 2, 2.5); k.box('#f4f8e8', -11, -2, 22, 14); },
    bread: k => { box(k, '#d89a50', -24, -12, 48, 34, 12); k.round('#f4d8a0', -18, -6, 36, 22, 8); },
    fish: k => { poly(k, '#6a9cc8', [-26, 2], [-8, -13], [14, -4], [26, -14], [26, 16], [14, 7], [-8, 17]); k.oval('#fff', -14, 0, 4, 4); k.oval(INK, -14, 0, 2, 2); }
  }, WANT = ['milk', 'eggs', 'leek', 'noodles'], SHELF = ['daikon', 'milk', 'apple', 'noodles', 'bread', 'eggs', 'tea', 'leek', 'fish'];
  const bagOf = k => { line(k, '#58a850', 7, [10, -14], [17, -32]); line(k, '#fffdf4', 6, [5, 0], [10, -16]); box(k, '#8a5a3c', -13, -24, 15, 20, 2, 2.5); poly(k, '#f4f6f8', [-20, -10], [20, -10], [17, 22], [-17, 22]); k.box('#38a068', -12, 2, 24, 9); };
  S.items.groceries = { name: 'Groceries', verb: 'For the neighbor', use() { M.sound('flick'); }, draw: bagOf };

  /* ---------- playing it ---------- */
  const CSS = `.street-item { position: absolute; right: .9rem; bottom: 1.1rem; display: grid; justify-items: center; align-content: center; width: 76px; height: 76px; padding: 0; border: 0; border-radius: 50%; background: linear-gradient(rgb(255 255 255 / .38), rgb(255 255 255 / .04) 48%, rgb(0 0 0 / .14) 50%, transparent), #3f78d0; box-shadow: inset 0 0 0 3px rgb(255 255 255 / .75), 0 0 0 3px rgb(20 24 44 / .75), 0 5px 10px rgb(10 14 34 / .45); color: #fff; font: 1rem/1 var(--font-sans); text-shadow: var(--under-dark); cursor: pointer; } .street-item canvas { width: 38px; height: 38px; margin: -4px 0 -3px; } .street-item[hidden], .street-x[hidden] { display: none; }
.story-layer:has(.talk, .ask-story, .race-card) .street-item { display: none; } .street-x { position: absolute; left: 50%; bottom: .7rem; margin: 0; transform: translateX(-50%); width: auto; min-width: 8rem; min-height: 44px; } .close-up .pockets, .close-up .tasks, .close-up .street-item { display: none; } .street-keys { position: absolute; left: .5rem; bottom: .5rem; display: flex; gap: .3rem; } .street-keys button { position: absolute; left: 0; bottom: 0; min-height: 44px; padding: 0 1rem; border: 2px solid #fff; border-radius: 11px; background: #181c30; color: #fff; font: inherit; white-space: nowrap; opacity: 0; pointer-events: none; } .street-keys button:focus-visible { opacity: 1; }`;
  const hero = g => ({ id: g.hero, ...S.HERO(g) });
  async function run(g) {
    if (!document.getElementById('street-style')) document.head.append(M.make('style', { id: 'street-style', textContent: CSS })); S.small.style();
    let x = STAIR.x0, y = STAIR.y, to = null, face = 1, pace = 0, steps = 0, then = null, busy = 1, mark = null, held = null, close = null, hidden = false, clock = 0, told = 0, said = {}, ring = 0, rattle = [0, 0], fence = 0, door = 0, slide = 0, near = null, arrow = null, tag = null, up = 0, drawn = null, scale = 0;
    const cam = { x: 320, z: 0, y: 0 }, intro = { on: true, q: 0, t: 0 }, crow = { x: 905, y: -44, t: 0, gone: 0 }, birds = [[2290, -130], [2322, -130], [2476, -130]].map(([X, Y], i) => ({ x: X, y: Y, i, gone: 0 })), bits = [], wants = () => g.has('grocyes') && !g.has('grocgot');
    const layer = g.layer, item = M.make('button', { type: 'button', className: 'street-item', hidden: true }), shut = M.button('Close', 'main-button street-x', () => close?.done()), tasks = M.make('ul', { className: 'tasks' }), keys = M.make('div', { className: 'street-keys' }); shut.hidden = true;
    const PHONE = { name: 'Phone', on: () => g.has('read'), draw(k) { k.round('#22222b', -14, -25, 28, 50, 6); k.round('#8fe0ff', -10, -20, 20, 36, 3); k.box('#fff', -7, -15, 14, 4); k.box('#fff', -7, -8, 10, 4); k.oval('#5a6070', 0, 20, 2.5, 2.5); } };
    const job = () => { const key = bag?.now(); return key === 'phone' ? ['Read', () => S.openMessages(g)] : S.items[key]?.drink ? [g.num('b' + key) < 2 ? 'Throw away' : 'Drink', () => g.useHand()] : null; };
    function label() { const j = job(); item.hidden = !j || busy > 0; if (!j) return; const pic = M.make('canvas', { width: 88, height: 88 }), c = pic.getContext('2d'), key = bag.now(); c.translate(44, 46); c.scale(1.4, 1.4); bag.thing(key).draw(bag.pen(c), g, 0); item.replaceChildren(pic, M.make('span', { textContent: j[0] })); }
    let bag = null; bag = S.small.pockets(g, { phone: PHONE }, () => label()); item.addEventListener('click', () => { if (busy) return; M.sound('tap'); job()?.[1](); bag.draw(); });
    const goals = () => { g.goal('Go to the station'); const list = (S.tasks?.(g) || []).filter(([s]) => /grocer/i.test(s)); if (!list.length && g.has('grocyes')) list.push(['Pick up groceries', g.has('grocgot')]); tasks.replaceChildren(...list.map(([text, done]) => M.make('li', { className: done ? 'done' : '', textContent: text }))); told = list.length ? 7 : 0; };
    layer.append(item, shut, keys); bag.el.after(tasks); g.tools = []; goals(); bag.draw();
    const once = async key => { if (said[key]) return; said[key] = true; await g.say(key, g.hero); };
    async function busily(go) { busy++; near = null; label(); await go(); busy--; label(); }

    /* things to use: at is where the dot is, box is what a tap has to hit, stand is where they go */
    const THINGS = [
      { name: 'Bicycle', at: [126, -90], box: [40, -100, 176, 4], stand: 214, turn: -1, async run() { for (let i = 0; i < 2; i++) { ring = .5; M.sound('good'); await g.wait(260); } } },
      { name: 'Vending machine', at: [800, -126], box: [744, -182, 856, 2], stand: 800, zoom: 1.2, run: machine },
      { name: 'Garbage', at: [905, -72], box: [862, -98, 972, 2], stand: 850, turn: 1, on: () => !crow.gone, async run() { crow.gone = .01; M.sound('flick'); await g.wait(500); } },
      { name: 'Groceries', story: true, at: [SHOP.door, -96], box: [SHOP.x, -250, SHOP.x + SHOP.w, 2], stand: SHOP.door, next: wants, run: shop },
      { name: 'Closed shop', at: [1700, -62], box: [1586, -142, 1812, 2], stand: 1700, async run() { rattle[0] = .7; M.sound('clunk'); await g.wait(650); await once('street.shop'); } },
      { name: 'Closed shop', at: [1936, -62], box: [1870, -142, 2114, 2], stand: 1936, async run() { rattle[1] = .7; M.sound('clunk'); await g.wait(650); await once('street.shop'); } },
      { name: 'Fence', at: [2400, -76], box: [LOT[0], -140, LOT[1], 2], stand: 2400, async run() { fence = .8; M.sound('clunk'); birds.forEach((b, i) => { b.gone ||= .01 + i * .02; }); await g.wait(600); } },
      { name: 'Station', story: true, at: [STOP, -92], box: [2700, -336, 3270, 2], stand: STOP, next: () => true, run: train }
    ].map(s => ({ on: () => true, ...s }));
    const next = () => THINGS.find(s => s.next?.() && (s.name !== 'Groceries' || x < SHOP.x + SHOP.w + 60));
    keys.append(...THINGS.map(s => M.button(s.name, '', () => visit(s))));
    function visit(s) { if (busy || !s.on()) return; to = s.stand; then = s; held = null; mark = null; M.sound('tap'); }
    async function use(s) { await busily(async () => { if (s.turn) face = s.turn; await s.run(); }); }

    async function train() {
      await once('street.station'); M.sound('coin'); g.pay(480); g.flash('Train fare: \u00a5480', 1100); slide = .01; await g.wait(1100); g.go('train');
    }
    // Close to the machine: three drinks, each with a button.
    async function machine() {
      await once('street.machine'); const what = await front_(drinks); if (!what) return;
      await g.wait(200); g.carry(what, 6); bag.draw(); M.sound('good');
    }
    async function shop() {
      if (!wants()) { door = 1; M.sound('chime'); await g.wait(900); return; }
      door = 1; M.sound('chime'); await g.wait(450); hidden = true; await g.wait(300); const all = await front_(shelves); door = 1; await g.wait(200); hidden = false;
      if (!all) return; g.flag('grocgot'); g.carry('groceries'); bag.draw(); M.sound('win'); goals(); await g.wait(500); await once('street.groceries');
    }
    /* close ups: drawn over the street, 600 high. They give back what was picked, or nothing when they're closed. */
    const front_ = kind => new Promise(done => { close = { kind, in: 0, got: [], fly: [], no: {}, over: false, end: null, done(what) { if (close.over) return; close.over = true; shut.hidden = true; layer.classList.remove('close-up'); close.end = what; setTimeout(() => { close = null; done(what); }, 260); } }; shut.hidden = false; layer.classList.add('close-up'); });
    const DRINKS = [['coffee', 130], ['water', 110], ['soda', 150]], Q = () => min(.88, g.W / 290);
    const drinks = {
      spot: n => [-72 + n * 72, n < 3 ? -90 : 999],
      draw(k, t, o) {
        box(k, '#d83c3c', -132, -210, 264, 430, 14); k.round('#f06050', -128, -204, 12, 418, 6); box(k, '#f6f6ee', -112, -190, 224, 190, 6); k.round('#fff', -104, -182, 208, 10, 4);
        DRINKS.forEach(([key, cost], i) => { const X = -72 + i * 72; if (!(o.what === key && o.drop > .12)) { k.c.save(); k.c.translate(X, -98); k.c.scale(2.1, 2.1); S.items[key].draw(k, g, t); k.c.restore(); } k.box('#c4c8c8', -104, -44, 208, 5); k.text(`\u00a5${cost}`, X, -26, 17, INK, ''); box(k, o.what === key ? '#fff2a0' : '#3f74cc', X - 27, -16 + 2, 54, 20, 7); if (!o.what) k.round('rgba(255,255,255,.45)', X - 22, -11, 44, 6, 3); });
        box(k, '#b02c30', -112, 26, 224, 48, 6); k.sign('あったか〜い', 'Hot drinks', 0, 50, 24, '#fff'); box(k, '#d8dce4', 70, 92, 36, 62, 4); k.box(INK, 86, 102, 4, 18); oval(k, '#c0c4cc', 88, 138, 8, 8, 2); box(k, '#2c2e3c', -108, 112, 160, 76, 8); k.round('#484c60', -100, 118, 144, 22, 6);
        if (o.what) { const q = hold((o.drop - .25) / .4, 0, 1), Y = lerp(108, 160, q * q); k.c.save(); k.c.beginPath(); k.c.rect(-108, 112, 160, 76); k.c.clip(); k.c.translate(-28, Y); k.c.rotate(1.57 + (1 - q) * .8); k.c.scale(1.5, 1.5); S.items[o.what].draw(k, g, t); k.c.restore(); }
      },
      step(o, dt) { if (o.what) { o.drop += dt; if (o.drop > 1.15) o.done(o.what); } },
      tap(X, Y, o) { if (o.what || Y < -195 || Y > 12 || abs(X) > 112) return; const [key, cost] = DRINKS[hold(Math.round((X + 72) / 72), 0, 2)]; if (g.story.money < cost) return M.sound('bad'); g.pay(cost); o.what = key; o.drop = 0; shut.hidden = true; M.sound('coin'); setTimeout(() => M.sound('clunk'), 480); }
    };
    const cell = i => [-84 + i % 3 * 84, -112 + floor(i / 3) * 96], basket = [0, 222];
    const shelves = {
      spot: cell,
      draw(k, t, o) {
        box(k, '#b07a48', -136, -176, 272, 300, 10); k.round('#ffe9b4', -126, -166, 252, 280, 6);
        for (let j = 0; j < 3; j++) { k.box(DARK, -126, -166 + j * 96, 252, 12); box(k, '#c89058', -130, -78 + j * 96, 260, 9, 0, 2.5); }
        // The list, without a word: what's still to get, and a check on what's been found.
        box(k, '#fffdf2', -110, -262, 220, 66, 4); k.box('#f0a8a0', -110, -262, 220, 7); WANT.forEach((key, i) => { const X = -81 + i * 54; k.c.save(); k.c.translate(X, -226); k.c.scale(.72, .72); FOOD[key](k); k.c.restore(); if (o.got.includes(key)) { k.round('rgba(255,253,242,.55)', X - 25, -252, 50, 52, 4); k.line(INK, 11, [X - 11, -226], [X - 3, -216], [X + 13, -238]); k.line('#48b060', 6, [X - 11, -226], [X - 3, -216], [X + 13, -238]); } });
        SHELF.forEach((key, i) => { if (o.got.includes(key)) return; const [X, Y] = cell(i); k.c.save(); k.c.translate(X + (o.no[key] > 0 ? sin(t * 50) * 5 * o.no[key] : 0), Y); k.c.scale(1.15, 1.15); FOOD[key](k); k.c.restore(); });
        const [bx, by] = basket; k.c.strokeStyle = INK; k.c.lineWidth = 12; k.c.beginPath(); k.c.ellipse(bx, by - 26, 62, 52, 0, PI, 0); k.c.stroke(); k.c.strokeStyle = '#d8dce4'; k.c.lineWidth = 5; k.c.stroke();
        o.got.forEach((key, i) => { const f = o.fly.find(f => f.key === key), q = f ? smooth(0, 1, f.t / .45) : 1, [X, Y] = cell(SHELF.indexOf(key)), A = -45 + i * 30; k.c.save(); k.c.translate(lerp(X, A, q), lerp(Y, by - 26, q) - sin(q * PI) * 60); k.c.scale(1, 1); FOOD[key](k); k.c.restore(); });
        poly(k, '#e0584a', [bx - 74, by - 26], [bx + 74, by - 26], [bx + 60, by + 34], [bx - 60, by + 34]); k.box('#f08070', bx - 72, by - 26, 144, 8); for (let i = -3; i < 4; i++) k.round('rgba(80,20,30,.4)', bx + i * 18 - 4, by - 8, 8, 30, 4);
      },
      step(o, dt) { for (const f of o.fly) f.t += dt; for (const key in o.no) o.no[key] -= dt * 2; if (o.got.length === WANT.length && o.fly.at(-1).t > .9) o.done(true); },
      tap(X, Y, o) { const i = SHELF.findIndex((key, i) => { const [a, b] = cell(i); return abs(X - a) < 42 && abs(Y - b) < 48; }), key = SHELF[i]; if (!key || o.got.includes(key)) return; if (!WANT.includes(key)) { o.no[key] = 1; return M.sound('bad'); } o.got.push(key); o.fly.push({ key, t: 0 }); M.sound('plip'); if (o.got.length === WANT.length) shut.hidden = true; }
    };

    /* the camera */
    const size = () => hold(g.W / 430, .62, 1.06), base = () => g.W > 700 ? 500 : 492, W2S = (X, Y, z = cam.z) => [g.W / 2 + (X - cam.x) * z, base() + Y * z];
    // The still parts, painted in pieces as they come into view.
    const pieces = new Map();
    function piece(i) {
      if (pieces.has(i)) return pieces.get(i); const a = i * 480, s = scale, el = document.createElement('canvas'); el.width = Math.ceil(480 * s); el.height = Math.ceil(780 * s); const c = el.getContext('2d'); c.setTransform(s, 0, 0, s, -a * s, 750 * s); const pen = g.brush(c, 480, 23); pen.signs = []; for (const [p, q, paint] of PAINT) if (q + 30 > a && p - 30 < a + 480) paint(pen);
      const signs = pen.signs.map(o => ({ en: o.en, x: o.x / s + a })).filter(o => o.en); const made = { el, signs }; pieces.set(i, made); return made;
    }
    const screen = (px, py) => [(px - g.W / 2) / cam.z + cam.x, (py + up - base()) / cam.z];

    g.stage((k, t, dt) => {
      const { c } = k, m = c.getTransform(), v = g.W; up = -m.f / m.d; clock += dt; drawn = k;
      const Z = size(); if (!scale) scale = min(2.2, m.a * Z);
      /* moving */
      if (intro.on) {
        intro.t += dt; const q = hold((intro.t - .9) / 2.1, 0, 1); x = lerp(STAIR.x0 - 130, STAIR.x0, hold(intro.t / .9, 0, 1)); y = STAIR.y; if (q > 0) { x = lerp(STAIR.x0, STAIR.x1 + 14, q); y = min(0, lerp(STAIR.y, 0, (x - STAIR.x0) / (STAIR.x1 - STAIR.x0))); } steps += dt; pace = 1; if (q >= 1) { intro.on = false; pace = 0; y = 0; begin(); }
      } else {
        if (held && !busy) to = hold(screen(held[0], held[1])[0], 60, STOP + 55); const speed = 350 * g.speed(), gap = to === null ? 0 : to - x; if (!busy && abs(gap) > 4) { pace = min(1, pace + dt * 5); const d = Math.sign(gap) * min(abs(gap), speed * pace * dt); x += d; face = Math.sign(d); steps += dt * g.speed(); } else { pace = max(0, pace - dt * 8); if (!held) { to = null; mark = null; } if (then && !busy) { const s = then; then = null; use(s); } }
      }
      g.live(busy ? 0 : dt); bag.tick(dt); ring -= dt; rattle = rattle.map(n => n - dt); fence -= dt; told -= dt; tasks.classList.toggle('on', told > 0 && !busy);
      door = hidden || busy && door > 0 || abs(x - SHOP.door) < 46 ? 1 : 0; drawnDoor += (door - drawnDoor) * min(1, dt * 9);
      if (slide) slide += dt;
      near = busy ? null : THINGS.filter(s => s.on() && abs(s.stand - x) < 60).sort((p, q) => abs(p.stand - x) - abs(q.stand - x))[0] || null;
      /* the camera: wide for the building, then ahead of whoever is walking */
      const wide = min(Z * .92, v / 800), push_ = intro.on ? smooth(1.3, 3, intro.t) : 1, zTo = intro.on ? lerp(wide, Z, push_) : Z * (1 - pace * .05) * (busy && near === null && then === null && !close ? 1.08 : 1); cam.z = cam.z && !intro.on ? cam.z + (zTo - cam.z) * min(1, dt * 3) : zTo;
      const half = v / 2 / cam.z, aim = intro.on ? lerp(330, x + 40, push_) : x + face * (30 + pace * min(150, half * .42)); cam.x = intro.on ? aim : cam.x + (aim - cam.x) * min(1, dt * 3.2); const X = hold(cam.x, half - 150, max(half - 150, END - half)); cam.x = intro.on && push_ < 1 ? max(cam.x, lerp(cam.x, half - 150, push_)) : X;
      /* drawing */
      c.save(); const sky = c.createLinearGradient(0, -up, 0, base()); sky.addColorStop(0, '#6fb0e4'); sky.addColorStop(.6, '#b4d8f0'); sky.addColorStop(1, '#eef0e4'); c.fillStyle = sky; c.fillRect(0, 0, v + 2, 800);
      c.translate(v / 2, base()); c.scale(cam.z, cam.z); c.translate(-cam.x, 0); const a = cam.x - half, b = cam.x + half; behind(k, cam.x, half * 2, t); road(k, a - 10, b + 10);
      const near_ = []; for (let i = floor(a / 480); i <= floor(b / 480); i++) { if (i < -1 || i > 7) continue; const p = piece(i); c.drawImage(p.el, i * 480, -750, p.el.width / scale, p.el.height / scale); near_.push(...p.signs); }
      k.signs = near_.filter(o => abs(o.x - x) < 120 && o.en !== (then || next())?.name && pace < .1 && !intro.on && !close).map(o => ({ en: o.en, x: W2S(o.x, 0)[0] * m.a }));
      const keep = k.signs; k.signs = []; live(k, t, dt); k.signs = keep; wires(k, t, a, b);
      stairs(k); const look = g.ready(hero(g)); if (intro.on) me(k, look, t);
      rails(k); if (!intro.on && !hidden) { const into = slide ? min(1, slide / .9) : 0; if (into < 1) me(k, look, t, into); }
      front(k, cam.x, half * 2); c.restore();
      if (mark) { const [px, py] = W2S(mark, FEET + 4); c.strokeStyle = '#f8d038'; c.lineWidth = 4; c.beginPath(); c.ellipse(px, py, 15 + sin(t * 8) * 4, 5, 0, 0, 7); c.stroke(); }
      arrow = tag = null; if (!busy && !close) dots(k, t);
      if (intro.on) { const q = hold(1 - intro.t / .45, 0, 1); if (q > 0) k.box(`rgba(16,14,28,${q})`, 0, 0, v + 2, 800); }
      if (close) { const o = close; o.in = hold(o.in + (o.over ? -dt : dt) * 5, 0, 1); o.kind.step(o, dt); k.box(`rgba(20,18,36,${o.in * .72})`, 0, 0, v + 2, 800); const s = Q(); c.save(); c.translate(v / 2, 305 + (1 - smooth(0, 1, o.in)) * 620); c.scale(s, s); o.kind.draw(k, t, o); c.restore(); }
      if (k.signs.length && close) k.signs = []; g.at_ = W2S(x, 0)[0];
    }, {
      down(px, py) {
        if (close) { const s = Q(); return close.in > .9 && !close.over && close.kind.tap((px - g.W / 2) / s, (py + up - 305) / s, close); }
        if (busy) return; if (arrow && Math.hypot(px - arrow.x, py + up - arrow.y) < 44) return visit(arrow.s); const [X, Y] = screen(px, py); if (abs(X - x) < TALL * .4 && Y > FEET - TALL && Y < FEET + 8 && S.items[bag.now()]?.drink) { M.sound('tap'); g.useHand(); return bag.draw(); }
        if (tag && abs(px - tag.x) < tag.w / 2 + 6 && abs(py + up - tag.y) < 24) return visit(tag.s);
        const pad = 10, hit = THINGS.filter(s => s.on() && X > s.box[0] - pad && X < s.box[2] + pad && Y > s.box[1] - pad && Y < s.box[3] + pad).sort((p, q) => (p.box[2] - p.box[0]) - (q.box[2] - q.box[0]))[0]; if (hit) return visit(hit);
        then = null; to = mark = hold(X, 60, STOP + 55); held = [px, py]; heldAt = clock;
      },
      move(px, py) { if (held) { held = [px, py]; mark = null; } },
      up() { if (held) { if (clock - heldAt > .3) to = x; held = null; } }
    });
    let heldAt = 0, drawnDoor = 0;
    // Whoever is walking. into: how far they've gone in through the gates.
    function me(k, look, t, into = 0) { const walk = pace > .05 || into > 0, s = into || walk ? (into ? t : steps) : 0; k.c.globalAlpha = 1 - max(0, into - .6) * 2.4; g.me(k, look, x, lerp(FEET, 2, into) + (intro.on ? y - lerp(FEET, 0, hold((-y) / 40, 0, 1)) : 0), TALL * (1 - into * .18), { flip: face > 0, lift: walk ? abs(sin(s * 11)) * 8 * (g.body.hop > 0 ? 3.2 : 1) : 0, turn: walk ? sin(s * 11) * .05 : 0, tall: 1 + sin(t * 2.4) * .008 }); k.c.globalAlpha = 1; if (g.num('buzz') > 1 && walk) for (let i = 0; i < 3; i++) k.line('rgba(255,255,255,.75)', 3, [x - face * (54 + i * 8), FEET - 22 - i * 20], [x - face * (80 + i * 8 + g.num('buzz') * 5), FEET - 22 - i * 20]); }
    // Things that move: the birds, doors, a banner, steam, leaves and paper in the wind.
    function live(k, t, dt) {
      const { c } = k; doors(k, drawnDoor); k.glow(SHOP.door - 90, -60, 300, '255,220,140', .16); k.glow(800, -120, 110, '255,240,220', .2 + (sin(t * 23) > .96 ? -.15 : 0));
      if (ring > 0) for (let i = 0; i < 3; i++) { const r = 10 + i * 9 + (1 - ring * 2) * 12; c.strokeStyle = `rgba(255,216,80,${ring * 1.6})`; c.lineWidth = 4; c.beginPath(); c.arc(124, -86, r, -2.4, -.7); c.stroke(); }
      for (const [i, [X, w]] of [[1586, 226], [1870, 244]].entries()) if (rattle[i] > 0) { for (let Y = -133; Y < -12; Y += 11) k.box('rgba(38,34,54,.35)', X + sin(t * 60 + Y) * 4, Y, w, 3); for (let j = 0; j < 8; j++) k.oval(`rgba(240,232,214,${rattle[i]})`, X + 14 + j * 28, -6 - (.7 - rattle[i]) * 50 - j % 3 * 9, 9, 7); }
      if (fence > 0) for (let X = LOT[0]; X < LOT[1]; X += 18) k.line(`rgba(255,255,255,${fence * .6})`, 2, [X + sin(t * 50 + X) * 3, -120], [X + 18, -60], [X, 0]);
      // The banner for the sale.
      box(k, '#8a8f98', 1118, -262, 6, 264, 0, 2); const wave = j => sin(t * 2.6 - j * .8) * (3 + j * 1.5); poly(k, '#d8342c', [1124, -256], ...[0, 1, 2, 3, 4].map(j => [1162 + wave(j), -256 + j * 46]), [1124, -72]); k.sign('歳末大売出し', 'Year-end sale', 1143, -234, 26, '#fff4d0', { down: true });
      // Garbage, and who's in it.
      bin(k, 948, 2, .95, '#e8eaf0'); bin(k, 892, 4, 1.05, '#5c6474'); bin(k, 928, 10, .8, '#dfe8f4'); if (crow.gone) crow.gone += dt; { const q = min(1, crow.gone / 1.6), X = 912 + q * 620, Y = crow.y - 8 - q * 520 - sin(q * PI) * 40; if (q < 1) k.mon(g.ready({ id: 198 }), X, Y, 62, { flip: crow.gone > 0 || sin(t * .9) > 0, shadow: false, tall: crow.gone ? 1 + sin(t * 32) * .18 : 1 + max(0, sin(t * 5)) * .04, turn: crow.gone ? .2 : max(0, sin(t * 1.9) - .7) * 1.1 }); }
      for (const b of birds) { if (b.gone) b.gone += dt; const q = b.gone / 1.8; if (q < 1) k.mon(g.ready({ id: 16 }), b.x + q * (b.i % 2 ? 420 : -340), b.y - q * 520, 44, { flip: b.i % 2 === 1, shadow: false, tall: b.gone ? 1 + sin(t * 34 + b.i) * .2 : 1 + max(0, sin(t * 3 + b.i * 2)) * .05 }); }
      for (let i = 0; i < 4; i++) { const q = (t * .35 + i / 4) % 1; k.oval(`rgba(255,255,255,${.6 * (1 - q)})`, 2158 + sin(q * 5 + i) * 12 + q * 26, -350 - q * 90, 9 + q * 18, 8 + q * 14); }
      for (let i = 0; i < 12; i++) { const s = 90 + hash(i, 41) * 80, X = END - ((t * s + hash(i, 42) * 3600) % 3600), Y = 40 + hash(i, 43) * 120 - abs(sin(t * (1.2 + hash(i, 44)) + i)) * (20 + hash(i, 45) * 50); c.save(); c.translate(X, Y); c.rotate(t * (1 + hash(i, 46) * 2)); if (i % 5) { k.oval(INK, 0, 0, 8.5, 5); k.oval(['#e8a030', '#d86a34', '#c8a848'][i % 3], 0, 0, 6.5, 3); } else { k.box(INK, -12, -8, 24, 16); k.box('#f8f4e8', -10, -6, 20, 12); } c.restore(); }
    }
    // A small dot on what can be used. What's next has its name over it, or an arrow at the side when it's out of sight.
    function dots(k, t) {
      const want = then || next(); for (const s of THINGS) { if (!s.on() || s === then) continue; const [X, Y] = W2S(...s.at); if (X < -20 || X > g.W + 20) continue; const n = 4.4 + sin(t * 2.6 + X * .02) * .9; k.c.globalAlpha = .9; k.oval('rgba(20,24,44,.5)', X, Y, n + 2.4, n + 2.4); k.oval(s.next?.() ? '#ffe28c' : '#fff', X, Y, n, n); k.c.globalAlpha = 1; }
      if (!want) return; const [X, Y] = W2S(...want.at); if (X > 12 && X < g.W - 12) { k.c.font = '20px DotGothic16, monospace'; const w = k.c.measureText(want.name).width + 18, px = hold(X, w / 2 + 6, g.W - w / 2 - 6), py = max(150, Y - 30); k.round('rgba(24,28,48,.84)', px - w / 2, py - 15, w, 30, 9); k.text(want.name, px, py + 1, 20, '#fff', ''); tag = { x: px, y: py, w, s: want }; return; }
      if (then) return; const d = X > 0 ? 1 : -1, px = d > 0 ? g.W - 30 - sin(t * 5) * 4 : 30 + sin(t * 5) * 4, py = 330; arrow = { x: px, y: py, s: want }; k.oval(INK, px, py, 25, 25); k.oval('#f0882c', px, py, 21, 21); k.poly('#fff', [px - d * 7, py - 11], [px + d * 11, py], [px - d * 7, py + 11]);
    }
    async function begin() { await once('street.start'); busy--; label(); goals(); }
    const press = e => { if (e.target.matches?.('textarea,input') || document.querySelector('dialog[open]') || e.type === 'keydown' && busy && !close) return; if (close) { const o = close, n = +e.key - 1; if (e.type === 'keydown' && n >= 0 && o.in > .9 && !o.over) o.kind.tap(...o.kind.spot(n), o); return; } const d = { ArrowLeft: -1, a: -1, ArrowRight: 1, d: 1 }[e.key]; if (d) { e.preventDefault(); then = null; held = null; mark = null; to = e.type === 'keydown' ? hold(x + d * 4000, 60, STOP + 55) : x; } else if (e.type === 'keydown' && ['Enter', ' ', 'e'].includes(e.key) && e.target.tagName !== 'BUTTON') { e.preventDefault(); visit(near || next()); } else if (e.type === 'keydown' && e.key === 'q' && !item.hidden) item.click(); };
    addEventListener('keydown', press); addEventListener('keyup', press); g.leave = () => { removeEventListener('keydown', press); removeEventListener('keyup', press); layer.classList.remove('close-up'); pieces.clear(); }; g.resized = () => { pieces.clear(); scale = 0; };
    S.street = { get x() { return x; }, get busy() { return busy || !!then; }, get close() { return close; }, THINGS, at: (X, Y) => W2S(X, Y), cell, Q, base };
  }
  S.scene('street', { chapter: 1, step: 2, name: 'The walk', run });
})();
