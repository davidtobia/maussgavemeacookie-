/* Story, the end of chapter 2: the alley, the roof, the helicopter, and the four ways to get away. */
(() => {
  const S = PokemonStory, M = PokemonMinis, { make, button, art, nameOf, any } = M;
  const { KINDS, shot, person, dog, hearts, over, wear, bar, train } = S;
  S.lines({
    'alley.bike': 'Looking at the motorcycle', 'alley.train': 'Looking at the train', 'roof.start': 'Coming out on the roof', 'roof.copter': 'Getting into the helicopter', 'fly.start': 'Taking off over the city', 'fly.where': 'Deciding where to go',
    'ski.start': 'Starting down Mount Fuji', 'boat.start': 'Heading out to sea', 'dive.start': 'About to jump out of the helicopter', 'rails.start': 'On top of the train', 'bike.start': 'Riding out of the city', 'away.end': 'You got away'
  });
  const mark = (g, way) => { g.unflag('byski', 'byboat', 'bytrain', 'bybike'); g.flag('by' + way); };

  /* ---------- the alley ---------- */
  function motorbike(k, x, y, s = 1) { // from the side
    const { c } = k; c.save(); c.translate(x, y); c.scale(s, s); [-52, 52].forEach(q => { k.oval('#1c1c22', q, -24, 25, 25); k.oval('#9aa2ae', q, -24, 14, 14); k.oval('#1c1c22', q, -24, 5, 5); }); k.line('#5a626e', 8, [-52, -24], [-20, -52], [28, -52], [52, -24]); k.poly('#c8322e', [-34, -54], [34, -58], [26, -78], [-10, -74]); k.round('#22222a', -62, -72, 50, 13, 6); k.round('#8a929e', -22, -50, 38, 28, 6); k.line('#c8ccd4', 7, [-10, -20], [-66, -16]); k.line('#2a2a32', 6, [40, -40], [30, -90], [18, -96]); k.oval('#fff0b0', 46, -72, 8, 10); c.restore();
  }
  S.scene('alley', { chapter: 2, step: 26, name: 'The alley', async run(g) {
    g.tools = [S.stars(g), S.pack(g)];
    const place = g.walk({ wide: 1300, start: 120, wear: () => wear(g), floor: 545, back: { name: 'alley', paint(k, w) {
      k.wash(0, 480, '#3a4a6a', '#8a7a8c', '#c89a80'); k.box('#4a4450', 0, 0, 700, 480); for (let y = 10; y < 480; y += 22) for (let x = (y / 22 % 2) * 24; x < 700; x += 48) k.box('rgba(255,255,255,.045)', x, y, 45, 19);
      k.line('#c8a468', 8, [120, 0], [124, 330]); k.line('#22222a', 7, [230, 60], [230, 380]); for (let i = 0; i < 4; i++) { k.box('#2c2a34', 226, 70 + i * 84, 190, 8); for (let x = 232; x < 416; x += 16) k.box('#2c2a34', x, 36 + i * 84, 4, 36); k.line('#2c2a34', 6, [i % 2 ? 236 : 408, 78 + i * 84], [i % 2 ? 408 : 236, 154 + i * 84]); }
      k.round('#3f6b52', 470, 392, 150, 96, 5); k.box('#345a45', 470, 392, 150, 18); k.oval('#22222a', 490, 490, 9, 9); k.oval('#22222a', 600, 490, 9, 9); for (let i = 0; i < 4; i++) k.round('#26242c', 640 + i * 14 - (i % 2) * 8, 440 + (i % 2) * 14, 40, 44, 14);
      k.box('#7a6a72', 700, 330, w - 700, 150); S.towers(k, 700, w, 340, 200, false); k.box('#d8d4c8', 990, 200, 260, 280); k.box('#3f6fa8', 990, 200, 260, 40); k.sign('駅', 'Station', 1120, 221, 30); k.box('#f0dc98', 1040, 290, 160, 190); for (let i = 0; i < 6; i++) k.box('#b8b4a8', 1030 - i * 3, 470 - i * 8, 180 + i * 6, 6);
      for (const x of [1016, 1226]) S.kadomatsu(k, x, 482, .8); S.notice(k, 940, 300, 78, 80, [['大晦日'], ['終夜運転']], 'New Year\u2019s Eve: trains run all night', { head: '#3f6fa8', tape: false }); k.box('#8a8f98', 937, 380, 6, 100);
      k.wash(480, 600, '#5a5660', '#3e3b46'); for (let i = 0; i < 6; i++) k.oval('rgba(150,170,210,.18)', 60 + i * 230, 530 + (i % 3) * 20, 70, 9);
    } }, draw(k) { motorbike(k, 850, 520, 1.15); }, things: () => [{ x: 320, y: 60, box: [226, 60, 416, 400], label: 'Back inside', run: () => S.enter(g, 1, 'T') }, ...(g.has('dmp') ? [] : [{ x: 545, y: 300, box: [470, 392, 620, 490], small: true, label: 'Look inside', run: async () => { if (await S.learn(g)) g.flag('dmp'); } }]), { x: 850, y: 260, next: true, exit: true, label: 'Motorcycle', run: bike }, { x: 1120, y: 130, next: true, exit: true, label: 'Train', run: rails }] });
    async function bike() { await g.say('alley.bike', g.hero); const a = await g.ask('', [['pay', 'Leave \u00a52,000 for it'], ['take', 'Just take it'], ['no', 'Not that one']]); if (a === 'no') return; if (a === 'pay') g.pay(2000); else { g.flag('stole'); S.wanted(g); } g.go('bike'); }
    async function rails() { await g.say('alley.train', g.hero); if (await g.ask('', [['yes', 'Climb on top of the train'], ['no', 'Not that one']]) === 'yes') g.go('rails'); }
    await place.busy(async () => { await g.wait(400); await g.say('alley.start', g.hero); });
  } });

  /* ---------- the roof and the helicopter ---------- */
  function copter(k, x, y, s, t, { color = '#d8483c', id, look, flip } = {}) {
    const { c } = k; c.save(); c.translate(x, y); c.scale(flip ? -s : s, s);
    k.poly('#22222b', [-30, -34], [-150, -52], [-152, -38], [-30, -6]); k.poly(color, [-30, -31], [-148, -49], [-149, -41], [-30, -10]); k.poly('#22222b', [-138, -48], [-164, -86], [-146, -86], [-124, -48]); const a = t * 30; k.line('#c8d0d8', 4, [-152 + Math.cos(a) * 20, -62 + Math.sin(a) * 20], [-152 - Math.cos(a) * 20, -62 - Math.sin(a) * 20]);
    k.fill('#22222b', () => c.ellipse(8, -26, 66, 43, 0, 0, 7)); k.fill(color, () => c.ellipse(8, -26, 62, 39, 0, 0, 7)); k.fill('#bfe4f8', () => { c.moveTo(14, -58); c.quadraticCurveTo(62, -54, 66, -20); c.lineTo(14, -20); });
    if (look) { c.save(); c.beginPath(); c.rect(-22, -110, 84, 92); c.clip(); k.mon(look, 34, -10, 66, { flip: true, shadow: false }); c.restore(); k.poly('rgba(255,255,255,.35)', [44, -52], [54, -46], [36, -20], [26, -20]); }
    if (color === '#2c4a86') k.box('#fff', -40, -20, 60, 7);
    k.line('#22222b', 5, [-30, 24], [58, 24], [70, 16]); k.line('#22222b', 4, [-14, 8], [-18, 24]); k.line('#22222b', 4, [34, 10], [38, 24]); k.box('#22222b', 2, -78, 8, 14); const r = Math.abs(Math.cos(t * 26)) * 112 + 12; k.box('rgba(40,44,56,.85)', 6 - r, -83, r * 2, 5); k.box('rgba(200,214,230,.25)', -108, -84, 228, 7); c.restore();
  }
  S.copter = copter;
  S.scene('roof', { chapter: 2, step: 26, name: 'The roof', async run(g) {
    g.tools = [S.stars(g), S.pack(g)];
    const place = g.walk({ wide: 1150, start: 110, wear: () => wear(g), floor: 540, back: { name: 'roof', paint(k, w) {
      k.wash(0, 480, '#2c3a72', '#b0648c', '#f8b478'); k.oval('#ffe0a0', 900, 330, 46, 46); S.towers(k, -20, w, 480, 190, false); k.line('#e85838', 5, [560, 470], [590, 250], [620, 470]); k.line('#f8f0e8', 4, [570, 400], [610, 400]); k.line('#e85838', 4, [590, 250], [590, 200]);
      k.box('#5a5868', 0, 440, w, 12); for (let x = 0; x < w; x += 60) k.box('#5a5868', x, 410, 6, 34); k.box('#5a5868', 0, 406, w, 6); k.box('#8d8a96', 40, 290, 130, 190); k.box('#5b6167', 70, 340, 70, 140);
      k.wash(480, 600, '#8b8794', '#6b6874'); c0(k);
    } }, draw(k, t) { copter(k, 830, 512, 1.35, t); if (Math.sin(t * 5) > 0) k.oval('#ff6050', 590, 200, 6, 6); }, things: () => [{ x: 105, y: 210, box: [70, 340, 140, 480], label: 'Back inside', run: () => S.enter(g, 7, 'U') }, { x: 830, y: 270, next: true, exit: true, label: 'Helicopter', run: async () => { await g.say('roof.copter', g.hero); g.go('fly'); } }] });
    function c0(k) { k.c.strokeStyle = '#f0ece0'; k.c.lineWidth = 7; k.c.beginPath(); k.c.ellipse(830, 545, 190, 42, 0, 0, 7); k.c.stroke(); k.text('H', 830, 548, 60, '#f0ece0', ''); }
    await place.busy(async () => { await g.wait(400); await g.say('roof.start', g.hero); });
  } });

  // Hold to climb, let go to sink. Out over the city and between the towers.
  S.scene('fly', { skip: true, chapter: 2, step: 27, name: 'Flying out', async run(g) {
    const LONG = 24, h = hearts(g, 3 + Math.floor(g.num('kf') / 2)), towers = [], cops = [], left = make('span', {});
    let y = 250, vy = 0, held = false, x = 0, next = 700, copAt = 5, over_ = false, playing = false;
    g.goal('Hold to go up. Let go to go down.');
    g.tools = [...g.tools, left];
    g.stage((k, t, dt) => {
      const { c } = k, v = g.W, hx = Math.min(150, v * .3), q = Math.min(1, x / (LONG * 230)), dusk = Math.min(1, q * 1.4);
      if (playing && !over_) { x += dt * 230; vy += (held ? -620 : 460) * dt; vy = Math.max(-250, Math.min(260, vy)); y += vy * dt; if (y < 70) { y = 70; vy = 0; } }
      h.safe -= dt; left.textContent = `${Math.round(q * 100)}%`;
      k.wash(0, 600, ['#2c3a72', '#38306a'][+(dusk > .5)], '#b0648c', '#f8b478');
      for (let i = 0; i < 30; i++) k.oval('rgba(255,255,255,.7)', (i * 137.5) % v, (i * 61) % 170, 1.4, 1.4);
      k.oval('#ffe0a0', v * .74, 400, 54, 54); k.poly('#7a5a92', [v * .3 - x * .008, 470], [v * .56 - x * .008, 330], [v * .62 - x * .008, 330], [v * .92 - x * .008, 470]); k.poly('#e8dcf0', [v * .5 - x * .008, 362], [v * .56 - x * .008, 330], [v * .62 - x * .008, 330], [v * .68 - x * .008, 362], [v * .62 - x * .008, 352], [v * .57 - x * .008, 364]);
      [[.22, 130, '#6a4a80', 90], [.5, 180, '#4a3a70', 120]].forEach(([s, tall, color, step], j) => { const o = x * s; for (let i = Math.floor(o / step) - 1; i < (o + v) / step + 1; i++) { const r = Math.abs(Math.sin(i * 77.7 + j) * 9301) % 1, H = (60 + r * tall) * (1 - q * .75); k.box(color, i * step - o, 600 - H, step * (.6 + r * .4), H); if (j) for (let a = 0; a < 4; a++) if ((i + a) % 3) k.box('rgba(255,226,140,.7)', i * step - o + 10 + (a % 2) * 26, 612 - H + a * 24, 9, 9); } });
      if (playing && x + v > next && q < .93) { const top = 330 + Math.random() * 190 - q * 40; towers.push({ x: next + 60, w: 76 + Math.random() * 50, y: top, c: Math.floor(Math.random() * 4) }); next += 320 + Math.random() * 170 - q * 60; }
      towers.forEach(b => { const X = b.x - x; if (X < -200 || X > v + 40) return; k.box('#1c1838', X - 4, b.y - 4, b.w + 8, 700); k.box(['#3d3270', '#2f3a78', '#50306a', '#28406c'][b.c], X, b.y, b.w, 700); for (let a = 12; a < 280; a += 24) for (let d = 10; d < b.w - 12; d += 20) if ((a * 7 + d * 3 + b.c) % 5) k.box('#ffe28c', X + d, b.y + a, 10, 12); k.line('#1c1838', 4, [X + b.w / 2, b.y], [X + b.w / 2, b.y - 26]); if (Math.sin(t * 5 + b.x) > 0) k.oval('#ff6050', X + b.w / 2, b.y - 28, 5, 5); if (X < hx + 50 && X + b.w > hx - 60 && y + 22 > b.y && !over_) { vy = -240; y = b.y - 24; h.hit(); } });
      if (playing && t > copAt && q < .9) { copAt = t + 6 - q * 1.6; cops.push({ x: v + 120, y: 100 + Math.random() * 230, a: Math.random() * 6 }); }
      for (const o of [...cops]) { o.x -= dt * 170; const Y = o.y + Math.sin(t * 2 + o.a) * 26; k.poly('rgba(255,250,200,.16)', [o.x - 40, Y], [o.x - 330, Y + 90], [o.x - 300, Y + 170]); copter(k, o.x, Y, .62, t, { color: '#2c4a86', flip: true }); if (Math.abs(o.x - hx) < 74 && Math.abs(Y - y) < 44 && !over_) h.hit(); if (o.x < -140) cops.splice(cops.indexOf(o), 1); }
      if (y > 560) { y = 560; vy = -260; h.hit(); }
      if (h.n <= 0 && !over_) { over_ = true; g.wait(600).then(() => over(g, 'fly')); }
      if (!(h.safe > 0 && Math.sin(t * 40) > 0)) { c.save(); c.translate(hx, y); c.rotate(Math.max(-.2, Math.min(.24, vy * .0008)) + .05); copter(k, 0, 0, .86, t, { look: g.ready({ id: g.hero, ...wear(g) }) }); c.restore(); }
      if (q >= 1 && !over_) { over_ = true; M.sound('win'); where(); }
    }, { down() { held = true; }, up() { held = false; } });
    const keys = e => { if (!left.isConnected) { removeEventListener('keydown', keys); removeEventListener('keyup', keys); return; } if (e.key === 'ArrowUp' || e.key === ' ') { e.preventDefault(); held = e.type === 'keydown'; } };
    addEventListener('keydown', keys); addEventListener('keyup', keys);
    g.skip = () => { over_ = true; playing = false; g.layer.replaceChildren(); g.skip = () => 0; where(); };
    async function where() {
      await g.say('fly.where', g.hero);
      const to = await g.ask('', [['ski', 'Land on Mount Fuji and ski'], ['boat', 'Land by the ocean and take a boat'], ['train', 'Skydive onto a train'], ['bike', 'Skydive onto a motorcycle']]);
      if (to === 'ski' || to === 'boat') return g.go(to);
      g.unflag('totrain', 'tobike'); g.flag('to' + to); g.go('dive');
    }
    await g.wait(500);
    await g.say('fly.start', g.hero);
    playing = true;
  } });

  /* ---------- skydiving ---------- */
  S.scene('dive', { skip: g => g.go(g.has('tobike') ? 'bike' : 'rails'), chapter: 2, step: 28, name: 'Skydiving', async run(g) {
    const bike = g.has('tobike'), LONG = 15, h = hearts(g, 3), birds = [], clouds = Array.from({ length: 9 }, () => ({ x: Math.random(), y: Math.random() * 700, s: .6 + Math.random() }));
    let fall = 0, px = 0, py = 300, wx = 0, from = null, next = 1.5, end = false, playing = false;
    g.goal(`Drag to steer onto the ${bike ? 'motorcycle' : 'train'}.`);
    g.stage((k, t, dt) => {
      const { c } = k, v = g.W, m = v / 2;
      if (playing && !end) fall = Math.min(1, fall + dt / LONG);
      h.safe -= dt;
      const z = .16 + fall ** 2.2 * 1.25, drift = Math.sin(t * .55) * v * .24 + Math.sin(t * 1.3) * 26, tx = m + drift, ty = 290 + Math.sin(t * .8) * 40, go = t * 260 * z;
      // The ground, from above.
      k.wash(0, 600, '#5f9a58', '#5f9a58'); const cell = 210 * z + 16; for (let i = -2; i < v / cell + 3; i++) for (let j = -2; j < 600 / cell + 2; j++) { const J = j - Math.floor(go / cell), n = Math.abs((i * 73 + J * 151) % 7), X = i * cell + (drift * .4) % cell, Y = j * cell + go % cell; k.box(['#6faa5e', '#88b45c', '#5a9450', '#a8b860', '#c8b070', '#549058', '#78a868'][n], X, Y, cell - 3 * z, cell - 3 * z); if (n === 3 || n === 5) for (let q = 0; q < 4; q++) k.oval('#3c7a48', X + cell * (.25 + (q % 2) * .5), Y + cell * (.25 + (q >> 1) * .5), cell * .13, cell * .13); if (n === 6) { k.box('#b85848', X + cell * .3, Y + cell * .3, cell * .4, cell * .3); k.box('#d87860', X + cell * .3, Y + cell * .3, cell * .4, cell * .14); } }
      if (bike) { k.box('#5b5e68', tx - 62 * z, 0, 124 * z, 600); for (let y = -40; y < 640; y += 60 * z + 8) k.box('#f0ecd8', tx - 3 * z, y + go % (60 * z + 8), 6 * z, 30 * z); c.save(); c.translate(tx, ty); c.scale(z, z); k.round('#1c1c22', -9, -62, 18, 40, 8); k.round('#1c1c22', -9, 24, 18, 40, 8); k.round('#c8322e', -15, -34, 30, 62, 10); k.round('#22222a', -11, 4, 22, 34, 8); k.line('#2a2a32', 7, [-34, -30], [0, -40], [34, -30]); c.restore(); }
      else { k.box('#8a8478', tx - 52 * z, 0, 104 * z, 600); for (let y = -30; y < 640; y += 22 * z + 5) k.box('#5a4a3c', tx - 44 * z, y + go % (22 * z + 5), 88 * z, 8 * z); for (let i = -2; i < 3; i++) { const Y = ty + i * 250 * z; k.round('#e8ecf0', tx - 40 * z, Y - 118 * z, 80 * z, 236 * z, 10 * z); k.box('#38a060', tx - 40 * z, Y - 118 * z, 9 * z, 236 * z); k.box('#38a060', tx + 31 * z, Y - 118 * z, 9 * z, 236 * z); k.round('#b8c0c8', tx - 20 * z, Y - 70 * z, 40 * z, 50 * z, 5 * z); k.round('#b8c0c8', tx - 20 * z, Y + 20 * z, 40 * z, 50 * z, 5 * z); } }
      const target = fall > .55; if (target) { c.strokeStyle = '#f8d038'; c.lineWidth = 5; c.setLineDash([14, 10]); c.beginPath(); c.arc(tx, ty, 46 + (1 - fall) * 90, t * 2, t * 2 + 6.283); c.stroke(); c.setLineDash([]); }
      // Clouds rushing up past.
      clouds.forEach(o => { o.y -= dt * (playing ? 420 : 60) * o.s; if (o.y < -140) { o.y = 760; o.x = Math.random(); } if (fall < .7) for (let i = 0; i < 4; i++) k.oval(`rgba(255,255,255,${.5 * (1 - fall)})`, o.x * v + i * 34 * o.s, o.y + (i % 2) * 14, 46 * o.s, 26 * o.s); });
      if (playing && !end && (next -= dt) < 0 && fall < .86) { next = 1.5 - fall * .5; const side = Math.random() < .5 ? -1 : 1; birds.push({ id: [16, 17, 21, 41][Math.floor(Math.random() * 4)], x: side < 0 ? -70 : v + 70, y: 90 + Math.random() * 380, s: side, v: 130 + Math.random() * 90 }); }
      wx *= .96;
      if (from) { px += (from[2] - px) * Math.min(1, dt * 6); py += (from[3] - py) * Math.min(1, dt * 6); }
      px += (wx + Math.sin(t * .9) * 22) * dt; px = Math.max(-m + 40, Math.min(m - 40, px)); py = Math.max(110, Math.min(540, py));
      const X = m + px, chute = fall > .6 ? Math.min(1, (fall - .6) * 8) : 0;
      for (const b of [...birds]) { b.x -= b.s * b.v * dt; k.mon(g.ready({ id: b.id }), b.x, b.y + 34 + Math.sin(t * 8 + b.v) * 8, 76, { flip: b.s < 0, shadow: false }); if (Math.hypot(b.x - X, b.y - py + 30) < 52 && !end && h.hit()) wx = -b.s * 420; if (b.x < -120 || b.x > v + 120) birds.splice(birds.indexOf(b), 1); }
      if (chute) { k.oval('rgba(20,30,20,.25)', X + 40 * (1 - fall), py + 60 * (1 - fall), 40, 18); for (const q of [-1, -.4, .4, 1]) k.line('#f0f0f0', 2, [X, py - 60], [X + q * 78 * chute, py - 150]); k.fill('#d8483c', () => { c.moveTo(X - 88 * chute, py - 146); c.quadraticCurveTo(X, py - 262, X + 88 * chute, py - 146); c.quadraticCurveTo(X, py - 172, X - 88 * chute, py - 146); }); k.fill('#f8f0e0', () => { c.moveTo(X - 30 * chute, py - 158); c.quadraticCurveTo(X, py - 250, X + 30 * chute, py - 158); }); }
      if (!(h.safe > 0 && Math.sin(t * 40) > 0)) k.mon(g.ready({ id: g.hero, ...wear(g) }), X, py + 20, 112, { shadow: false, turn: chute ? Math.sin(t * 3) * .1 : Math.sin(t * 4) * .3 });
      if (h.n <= 0 && !end) { end = true; g.wait(600).then(() => over(g, 'dive')); }
      if (fall >= 1 && !end) { end = true; const off = Math.hypot(X - tx, (py - ty) * .6); { M.sound('win'); g.flash(off < 45 ? 'Perfect landing' : 'You landed', 1500).then(() => g.go(bike ? 'bike' : 'rails')); } }
    }, { down(x, y) { from = [x, y, px, py]; }, move(x, y) { if (from) { from[2] = Math.max(-g.W / 2 + 40, Math.min(g.W / 2 - 40, from[2] + x - from[0])); from[3] = Math.max(110, Math.min(540, from[3] + y - from[1])); from[0] = x; from[1] = y; } }, up() { from = null; } });
    await g.wait(400);
    await g.say('dive.start', g.hero);
    playing = true;
  } });

  /* ---------- skiing, the boat and the motorcycle: one road running away from you, three ways ---------- */
  const pine = (k, x, y, s) => { k.box('#5a3d28', x - 7 * s, y - 24 * s, 14 * s, 24 * s); [[58, 20, 74], [48, 62, 66], [36, 100, 56]].forEach(([w, up, tall]) => { k.poly('#22222b', [x - (w + 4) * s, y - (up - 3) * s], [x + (w + 4) * s, y - (up - 3) * s], [x, y - (up + tall + 7) * s]); k.poly('#2f7050', [x - w * s, y - up * s], [x + w * s, y - up * s], [x, y - (up + tall) * s]); k.poly('#f4faff', [x - w * .5 * s, y - (up + tall * .5) * s], [x + w * .5 * s, y - (up + tall * .5) * s], [x, y - (up + tall) * s]); }); };
  const rock = (k, x, y, s, wet) => { k.poly('#22222b', [x - 56 * s, y + 3 * s], [x - 40 * s, y - 48 * s], [x + 4 * s, y - 70 * s], [x + 46 * s, y - 42 * s], [x + 58 * s, y + 3 * s]); k.poly('#7a8290', [x - 51 * s, y], [x - 37 * s, y - 45 * s], [x + 4 * s, y - 65 * s], [x + 42 * s, y - 39 * s], [x + 53 * s, y]); k.poly(wet ? '#a8b4c4' : '#f4faff', [x - 37 * s, y - 45 * s], [x + 4 * s, y - 65 * s], [x + 42 * s, y - 39 * s], [x + 6 * s, y - 46 * s]); if (wet) k.oval('rgba(255,255,255,.75)', x, y, 66 * s, 7 * s); };
  const car = (k, x, y, s, color, police, t = 0) => { k.oval('rgba(0,0,0,.35)', x, y, 66 * s, 9 * s); k.round('#22222b', x - 62 * s, y - 62 * s, 124 * s, 60 * s, 12 * s); k.round(color, x - 58 * s, y - 58 * s, 116 * s, 50 * s, 10 * s); k.poly('#22222b', [x - 48 * s, y - 56 * s], [x - 36 * s, y - 96 * s], [x + 36 * s, y - 96 * s], [x + 48 * s, y - 56 * s]); k.poly('#8fb8dc', [x - 38 * s, y - 60 * s], [x - 30 * s, y - 88 * s], [x + 30 * s, y - 88 * s], [x + 38 * s, y - 60 * s]); k.round('#e03a30', x - 52 * s, y - 46 * s, 22 * s, 12 * s, 3); k.round('#e03a30', x + 30 * s, y - 46 * s, 22 * s, 12 * s, 3); k.box('#f0f0e8', x - 16 * s, y - 34 * s, 32 * s, 12 * s); if (police) { k.box('#1c1c26', x - 58 * s, y - 30 * s, 116 * s, 22 * s); const on = Math.sin(t * 14) > 0; k.box(on ? '#ff4038' : '#702020', x - 26 * s, y - 106 * s, 26 * s, 11 * s); k.box(on ? '#203070' : '#4080ff', x, y - 106 * s, 26 * s, 11 * s); } };
  const WAYS = {
    ski: { name: 'Skiing down', back(k, v) { k.wash(0, 230, '#5a9ae0', '#c8e4f8'); k.poly('#8aa4cc', [v / 2 - 330, 232], [v / 2 - 50, 60], [v / 2 + 50, 60], [v / 2 + 330, 232]); k.poly('#fff', [v / 2 - 176, 137], [v / 2 - 50, 60], [v / 2 + 50, 60], [v / 2 + 176, 137], [v / 2 + 110, 124], [v / 2 + 60, 158], [v / 2, 126], [v / 2 - 66, 156], [v / 2 - 108, 122]); for (let i = 0; i < v / 26; i++) k.poly(i % 2 ? '#3f7a60' : '#356a54', [i * 26 - 4, 232], [i * 26 + 13, 190 - (i * 7) % 18], [i * 26 + 30, 232]); },
      ground: ['#f6faff', '#e4eefa'], side: ['#d4e4f4', '#c6daee'], things: ['pine', 'pine', 'rock', 'cop'],
      draw(k, o, x, y, s, t) { if (o.kind === 'pine') pine(k, x, y, s); else if (o.kind === 'rock') rock(k, x, y, s); },
      me(k, look, x, y, lean, t) { [-1, 1].forEach(q => { k.line('#22222b', 13, [x + q * 20 - lean * 30, y + 14], [x + q * 13 + lean * 26, y - 40]); k.line('#e04848', 7, [x + q * 20 - lean * 30, y + 14], [x + q * 13 + lean * 26, y - 40]); }); for (let i = 0; i < 6; i++) k.oval('rgba(255,255,255,.9)', x + Math.sin(t * 20 + i * 2) * 34 - lean * 30, y + 14 + (i % 3) * 9, 9 - i, 7 - i * .7); k.mon(look, x, y, 128, { shadow: false, turn: lean * .3 }); }, police(k, look, x, y, s) { k.line('#22222b', 6 * s, [x - 20 * s, y + 4 * s], [x - 14 * s, y - 26 * s]); k.line('#22222b', 6 * s, [x + 20 * s, y + 4 * s], [x + 14 * s, y - 26 * s]); } },
    boat: { name: 'The boat', back(k, v) { k.wash(0, 230, '#4a5aa8', '#e08a8c', '#ffd49a'); k.oval('#fff0c0', v / 2 + 60, 196, 40, 40); S.towers(k, -20, v * .36, 232, 90, false); k.poly('#8a6a9c', [v * .52, 232], [v * .7, 150], [v * .75, 150], [v * .96, 232]); k.poly('#f0e4f4', [v * .655, 170], [v * .7, 150], [v * .75, 150], [v * .79, 170], [v * .74, 163], [v * .7, 172]); },
      ground: ['#2f7cb0', '#2a72a6'], side: ['#2f7cb0', '#2a72a6'], things: ['rock', 'buoy', 'buoy', 'cop'],
      draw(k, o, x, y, s, t) { if (o.kind === 'rock') rock(k, x, y, s, true); else { const b = Math.sin(t * 4 + o.x * 9) * 5 * s; k.oval('rgba(255,255,255,.6)', x, y, 34 * s, 6 * s); k.poly('#22222b', [x - 26 * s, y], [x - 12 * s, y - 70 * s + b], [x + 12 * s, y - 70 * s + b], [x + 26 * s, y]); k.poly('#e85838', [x - 21 * s, y - 2 * s], [x - 9 * s, y - 66 * s + b], [x + 9 * s, y - 66 * s + b], [x + 21 * s, y - 2 * s]); k.poly('#fff', [x - 17 * s, y - 24 * s], [x - 13 * s, y - 44 * s + b], [x + 13 * s, y - 44 * s + b], [x + 17 * s, y - 24 * s]); } },
      me(k, look, x, y, lean, t) { const { c } = k; for (let i = 0; i < 9; i++) k.oval(`rgba(255,255,255,${.7 - i * .07})`, x + (i % 2 ? 1 : -1) * (30 + i * 8) - lean * 20, y + 12 + i * 8, 24 + i * 2, 7); k.mon(look, x, y - 22, 118, { shadow: false, turn: lean * .16 }); c.save(); c.translate(x, y + Math.sin(t * 7) * 3); c.rotate(lean * .16); k.poly('#22222b', [-78, -42], [78, -42], [60, 18], [-60, 18]); k.poly('#f4f0e4', [-73, -38], [73, -38], [56, 14], [-56, 14]); k.poly('#c8322e', [-69, -26], [69, -26], [65, -12], [-65, -12]); k.round('#30343e', -15, -20, 30, 38, 5); k.box('#5a626e', -10, -14, 20, 9); c.restore(); }, police(k, look, x, y, s) { k.oval('rgba(255,255,255,.6)', x, y, 66 * s, 9 * s); k.poly('#22222b', [x - 62 * s, y - 34 * s], [x + 62 * s, y - 34 * s], [x + 44 * s, y + 3 * s], [x - 44 * s, y + 3 * s]); k.poly('#e8ecf4', [x - 57 * s, y - 30 * s], [x + 57 * s, y - 30 * s], [x + 41 * s, y], [x - 41 * s, y]); k.box('#2c4a86', x - 52 * s, y - 22 * s, 104 * s, 8 * s); }, over: true },
    bike: { name: 'The motorcycle', back(k, v) { k.wash(0, 230, '#1c2250', '#7a4a80', '#f0986c'); for (let i = 0; i < 30; i++) k.oval('rgba(255,255,255,.8)', k.r() * v, k.r() * 120, 1.4, 1.4); S.towers(k, -20, v + 20, 232, 130, false); },
      ground: ['#565a66', '#50545f'], side: ['#4c7050', '#44664a'], lines: true, things: ['car', 'car', 'barrier', 'cop'],
      draw(k, o, x, y, s) { if (o.kind === 'car') car(k, x, y, s, ['#d8a030', '#38a060', '#e8e8ec', '#8453b8'][Math.abs(Math.floor(o.x * 40)) % 4]); else { k.box('#22222b', x - 62 * s, y - 52 * s, 124 * s, 30 * s); for (let i = 0; i < 5; i++) k.poly(i % 2 ? '#fff' : '#e8682c', [x + (-58 + i * 23) * s, y - 26 * s], [x + (-48 + i * 23) * s, y - 48 * s], [x + (-25 + i * 23) * s, y - 48 * s], [x + (-35 + i * 23) * s, y - 26 * s]); k.box('#22222b', x - 50 * s, y - 22 * s, 8 * s, 22 * s); k.box('#22222b', x + 42 * s, y - 22 * s, 8 * s, 22 * s); } },
      me(k, look, x, y, lean, t) { const { c } = k; c.save(); c.translate(x, y); c.rotate(lean * .34); k.oval('rgba(0,0,0,.35)', 0, 14, 40, 8); k.round('#1c1c22', -13, -50, 26, 64, 11); k.mon(look, 0, -20, 120, { shadow: false }); k.round('#22222b', -31, -48, 62, 30, 9); k.round('#c8322e', -27, -45, 54, 23, 7); k.round('#ff6050', -16, -40, 32, 9, 4); k.line('#c8ccd4', 8, [-25, -14], [-29, 4]); k.line('#c8ccd4', 8, [25, -14], [29, 4]); if (Math.sin(t * 30) > 0) k.oval('rgba(220,220,230,.5)', 32, 12, 9, 6); c.restore(); }, police(k, look, x, y, s, t) { car(k, x, y, s, '#f0f0f4', true, t); }, over: true, car: true }
  };
  function chase(key) {
    const way = WAYS[key];
    return async g => {
      mark(g, key);
      const LONG = 26, h = hearts(g, 3 + Math.floor(g.num('ka') / 2)), b = bar(g), left = make('span', {}), list = [], shots = [], coins = make('span', { className: 'yen' });
      let x = 0, to = 0, lean = 0, dist = 0, time = 0, next = 6, from = null, moved = false, ready = 0, end = false, playing = false, got = 0;
      g.goal('Drag to steer. Tap to use your move.');
      g.tools = [...g.tools, left];
      const HZ = 230, Y = z => HZ + 350 / z, HERO_Z = 1.22, half = () => Math.min(g.W * .4, 300) * HERO_Z;
      const keys = e => { if (!b.el.isConnected) return removeEventListener('keydown', keys); if (e.key === 'ArrowLeft') to = Math.max(-1, to - .3); if (e.key === 'ArrowRight') to = Math.min(1, to + .3); if (e.key === ' ') { e.preventDefault(); fire(); } };
      addEventListener('keydown', keys);
      function fire() { if (ready > 0 || end || !playing) return; const o = list.filter(o => !o.coin && !o.gone && o.z > 1.5 && o.z < 16 && Math.abs(o.x - x) < .5).sort((p, q) => p.z - q.z)[0]; ready = 1.1; M.sound('flip'); shots.push({ kind: b.now, q: 0, o, x }); }
      g.stage((k, t, dt) => {
        const { c } = k, v = g.W, m = v / 2, prog = Math.min(1, time / LONG), speed = playing && !end ? 8.5 + prog * 4 : end ? 5 : 3, bend = Math.sin(dist / 60) * 60;
        if (playing && !end) time += dt;
        dist += speed * dt; h.safe -= dt; ready -= dt;
        const was = x; x += (to - x) * Math.min(1, dt * 7); lean += (Math.max(-1, Math.min(1, (x - was) / Math.max(dt, .001) * .5)) - lean) * Math.min(1, dt * 10);
        left.textContent = `${Math.round(prog * 100)}%`;
        g.lay('way' + key, 0, v, (q, W) => way.back(q, W));
        const at = z => m + bend * ((z / 30) ** 1.3) - x * half() * .25 / z, X = (ox, z) => at(z) + ox * half() / z;
        for (let y = HZ; y < 604; y += 4) { const z = 350 / Math.max(2, y + 2 - HZ), n = Math.floor((z + dist) / 1.6) % 2, w = half() * 1.32 / z, mid = at(z); c.fillStyle = way.side[n]; c.fillRect(0, y, v, 4.6); c.fillStyle = way.ground[n]; c.fillRect(mid - w, y, w * 2, 4.6); if (way.lines) { c.fillStyle = '#f0ecd8'; const e = 9 / z; c.fillRect(mid - w, y, e, 4.6); c.fillRect(mid + w - e, y, e, 4.6); if (n) { c.fillRect(mid - w / 3 - e / 2, y, e, 4.6); c.fillRect(mid + w / 3 - e / 2, y, e, 4.6); } } }
        if (key === 'boat') for (let i = 0; i < 26; i++) { const z = 1 + ((i * 1.7 - dist) % 26 + 26) % 26; k.oval('rgba(255,255,255,.35)', X(Math.sin(i * 5) * 1.7, z), Y(z), 60 / z, 5 / z); }
        if (playing && !end && dist > next && prog < .94) {
          next = dist + 5.8 - prog * 1.2;
          const lane = Math.random() * 1.9 - .95, kind = way.things[Math.floor(Math.random() * way.things.length)];
          list.push({ z: 26, x: lane, kind, vx: kind === 'cop' ? (Math.random() < .5 ? -1 : 1) * .22 : 0, who: Math.floor(Math.random() * 24), mon: Math.random() < .5, own: kind === 'cop' || kind === 'car' ? 2.6 : 0 });
          if (Math.random() < .5) { const l = lane > 0 ? lane - .95 : lane + .95; for (let i = 0; i < 4; i++) list.push({ z: 27 + i * 1.2, x: l, coin: true }); }
          if (key === 'ski' || key === 'bike') [-1, 1].forEach(s => list.push({ z: 27, x: s * (1.7 + Math.random() * .8), kind: 'pine', deco: true }));
        }
        list.sort((p, q) => q.z - p.z);
        let drawn = false;
        const me = () => { drawn = true; if (!(h.safe > 0 && Math.sin(t * 40) > 0)) way.me(k, g.ready({ id: g.hero, ...wear(g) }), m + x * half() * .75 / HERO_Z, Y(HERO_Z) - 10, lean, t); };
        for (const o of [...list]) {
          o.z -= dt * (speed - (o.gone ? 0 : o.own || 0));
          if (o.vx) { o.x += o.vx * dt * 2 + (o.z < 9 ? Math.sign(x - o.x) * .24 * dt : 0); if (Math.abs(o.x) > .95) o.vx *= -1; }
          if (o.z < .55) { list.splice(list.indexOf(o), 1); continue; }
          if (o.z < HERO_Z && !drawn) me();
          const sx = X(o.x, o.z), sy = Y(o.z), s = 1.3 / o.z * Math.min(1.25, half() / 230);
          if (o.gone) { o.gone += dt; if (o.gone > 1.5) { list.splice(list.indexOf(o), 1); continue; } c.save(); c.translate(sx, sy - o.gone * 260 * s); c.rotate(o.gone * 9); thing(k, o, 0, 0, s * Math.max(.1, 1 - o.gone * .6), t); c.restore(); continue; }
          if (o.coin) { const w = Math.abs(Math.cos(t * 5 + o.z)) * 20 * s + 2; k.oval('#8a6a18', sx, sy - 40 * s, w + 3 * s, 23 * s); k.oval('#f8d038', sx, sy - 40 * s, w, 20 * s); }
          else thing(k, o, sx, sy, s, t);
          if (!o.deco && !o.done && o.z < HERO_Z + .28 && o.z > HERO_Z - .3 && !end && Math.abs(o.x - x * .93) < (o.coin ? .36 : .26)) { o.done = true; if (o.coin) { got += 50; g.story.money += 50; M.sound('tick'); list.splice(list.indexOf(o), 1); } else if (h.hit()) { g.hud(); if (h.n <= 0) { end = true; g.wait(700).then(() => over(g, key)); } } }
        }
        if (!drawn) me();
        for (const s of [...shots]) { s.q += dt * 3.4; const z = s.o ? Math.max(.8, s.o.z) : 9, x1 = X(s.o ? s.o.x : s.x, z), y1 = Y(z) - 40 / z; shot(k, s.kind, m + s.x * half() * .75 / HERO_Z, Y(HERO_Z) - 90, x1, y1, Math.min(1, s.q), t); if (s.q >= 1) { shots.splice(shots.indexOf(s), 1); if (s.o && !s.o.gone) { s.o.gone = .01; M.sound('good'); if (s.kind === 'spark' || s.kind === 'fire') list.filter(o => o !== s.o && !o.coin && !o.deco && Math.abs(o.z - s.o.z) < 4).forEach(o => { o.gone = .01; }); } } }
        if (ready > 0) { k.box('#282830', m - 52, 578 - 96, 104, 8); k.box('#f8d038', m - 50, 580 - 96, 100 * (1 - ready / 1.1), 4); }
        if (prog >= 1 && !end) { end = true; M.change(p => { p.story.money = g.story.money; }); M.sound('win'); b.el.remove(); g.wait(1500).then(() => g.go('away')); }
      }, { down(px, py) { from = [px, py, to]; moved = false; }, move(px, py) { if (!from) return; if (Math.hypot(px - from[0], py - from[1]) > 10) moved = true; if (moved) to = Math.max(-1, Math.min(1, from[2] + (px - from[0]) / (half() * .72))); }, up() { if (from && !moved) fire(); from = null; } });
      function thing(k, o, sx, sy, s, t) {
        if (o.kind !== 'cop') return o.kind === 'pine' ? pine(k, sx, sy, s) : way.draw(k, o, sx, sy, s, t);
        const who = () => o.mon ? k.mon(g.ready(dog(g, o.who)), sx, sy - (way.car ? 60 : way.over ? 24 : 0) * s, 112 * s, { shadow: !way.over }) : person(k, sx, sy - (way.car ? 56 : way.over ? 20 : 0) * s, 122 * s, { kind: 'cop', who: o.who, back: !way.over && false });
        if (way.car) return way.police(k, null, sx, sy, s, t);
        if (way.over) { who(); way.police(k, null, sx, sy, s, t); } else { way.police(k, null, sx, sy, s, t); who(); }
      }
      await g.wait(500);
      await g.say(`${key}.start`, g.hero);
      playing = true;
      await g.wait(6000);
      g.goal('');
    };
  }
  S.scene('ski', { skip: g => g.go('away'), chapter: 2, step: 28, name: WAYS.ski.name, run: chase('ski') });
  S.scene('boat', { skip: g => g.go('away'), chapter: 2, step: 28, name: WAYS.boat.name, run: chase('boat') });
  S.scene('bike', { skip: g => g.go('away'), chapter: 2, step: 29, name: WAYS.bike.name, run: chase('bike') });

  /* ---------- on top of the train ---------- */
  S.scene('rails', { skip: g => g.go('away'), chapter: 2, step: 29, name: 'On top of the train', async run(g) {
    mark(g, 'train');
    const LONG = 26, h = hearts(g, 3 + Math.floor(g.num('ka') / 2)), left = make('span', {}), list = [], gaps = [], shots = [], FLOOR = 430;
    let far = 0, y = 0, vy = 0, duck = 0, time = 0, next = 900, end = false, playing = false, ready = 0, kind = S.moves(g)[0], fall = 0;
    g.goal('Jump the gaps. Duck the signals.');
    g.tools = [...g.tools, left];
    const jump = () => { if (y <= 0 && !end && playing && !fall) { vy = 640; M.sound('jump'); } }, low = () => { if (playing) duck = .75; }, use = () => { if (ready > 0 || end || !playing) return; ready = .9; M.sound('flip'); const at = Math.min(130, g.W * .26); shots.push({ q: 0, x: at + 30, o: list.filter(o => o.cop && !o.gone && o.x - far > 0 && o.x - far < g.W).sort((a, b) => a.x - b.x)[0] }); };
    const kinds = S.moves(g), swap = button(KINDS[kind].name, 'move', () => { use(); }), other = kinds.length > 1 ? button('Change', 'move', () => { kind = kinds[(kinds.indexOf(kind) + 1) % kinds.length]; swap.textContent = KINDS[kind].name; swap.style.setProperty('--k', KINDS[kind].color); M.sound('tap'); }) : null;
    const el = g.panel(); el.className = 'moves-bar'; [['Jump', '#58c070', jump], ['Duck', '#d8a030', low]].forEach(([n, color, run]) => { const b = button(n, 'move', () => {}); b.style.setProperty('--k', color); b.addEventListener('pointerdown', e => { e.preventDefault(); run(); }); b.addEventListener('keydown', e => { if (e.key === 'Enter') run(); }); el.append(b); });
    swap.style.setProperty('--k', KINDS[kind].color); el.append(swap); if (other) { other.style.setProperty('--k', '#8d93a3'); el.append(other); }
    const keys = e => { if (!el.isConnected) return removeEventListener('keydown', keys); if (e.key === 'ArrowUp') jump(); if (e.key === 'ArrowDown') low(); if (e.key === 'ArrowRight') use(); };
    addEventListener('keydown', keys);
    g.stage((k, t, dt) => {
      const { c } = k, v = g.W, hx = Math.min(130, v * .26), prog = Math.min(1, time / LONG), speed = (end ? 200 : 300 + prog * 90) * (playing ? 1 : .8);
      if (playing && !end) time += dt;
      far += speed * dt; ready -= dt; h.safe -= dt; duck -= dt;
      left.textContent = `${Math.round(prog * 100)}%`;
      k.wash(0, 600, '#6fa8d8', '#d4e8f0', '#e8e4c8'); k.poly('#8aa0c8', [v * .4 - far * .004, 330], [v * .66 - far * .004, 190], [v * .72 - far * .004, 190], [v - far * .004, 330]); k.poly('#fff', [v * .595 - far * .004, 224], [v * .66 - far * .004, 190], [v * .72 - far * .004, 190], [v * .78 - far * .004, 224], [v * .72 - far * .004, 212], [v * .66 - far * .004, 228]);
      [[.12, 300, '#8fb890', 170, 60], [.3, 350, '#6ea070', 120, 70]].forEach(([s, base, color, step, amp]) => { const o = far * s; k.fill(color, () => { c.moveTo(0, 600); for (let x = 0; x <= v + 20; x += 20) c.lineTo(x, base + Math.sin((x + o) / step) * amp * .4 + Math.sin((x + o) / 47) * 8); c.lineTo(v, 600); }); }); { const o = far * .55; for (let i = Math.floor(o / 150); i < (o + v) / 150 + 1; i++) { const X = i * 150 - o, r = Math.abs(i * 37) % 5; if (r < 3) { k.box('#5a3d28', X, 380, 8, 50); k.oval('#4a8a50', X + 4, 370, 28, 34); } else { k.box('#d8c8a8', X - 10, 380, 60, 60); k.poly('#7a5048', [X - 20, 382], [X + 20, 350], [X + 60, 382]); } } }
      // The carriages, with gaps between them.
      const CAR = 1150, GAP = 105, inGap = x => { const p = (x % CAR + CAR) % CAR; return p > CAR - GAP; };
      k.box('#8a8478', 0, 560, v, 40); for (let x = -(far * 1.3 % 40); x < v; x += 40) k.box('#5a4a3c', x, 566, 22, 10);
      for (let i = Math.floor(far / CAR); i * CAR < far + v; i++) { const X = i * CAR - far, W = CAR - GAP; k.box('#22222b', X + W - 4, 510, GAP + 8, 12); k.round('#22222b', X - 4, FLOOR - 4, W + 8, 128, 14); k.round('#e8ecf0', X, FLOOR, W, 120, 11); k.box('#38a060', X, FLOOR + 74, W, 14); k.box('#b8c0c8', X, FLOOR, W, 10); for (let a = 30; a < W - 60; a += 84) k.round('#3a4a60', X + a, FLOOR + 22, 60, 40, 5); for (let a = 50; a < W - 90; a += 270) k.round('#a8b0b8', X + a, FLOOR - 8, 70, 12, 3); [90, 200, W - 200, W - 90].forEach(a => k.oval('#22222b', X + a, 552, 17, 17)); }
      if (playing && !end && far + v > next && prog < .92) { const spot = next + 130; if (!inGap(spot) && !inGap(spot + 200) && !inGap(spot - 200)) list.push(Math.random() < .46 ? { x: spot, cop: true, who: Math.floor(Math.random() * 24), mon: Math.random() < .5 } : { x: spot, gate: true }); next += 540 + Math.random() * 190 - prog * 60; }
      // The one running.
      const over_ = inGap(far + hx);
      if (y > 0 || vy > 0 || over_ && !fall) { vy -= 1750 * dt; y += vy * dt; if (y <= 0) { if (over_) { fall = 1; if (h.hit() || true) { y = 60; vy = 520; fall = 0; if (h.n <= 0 && !end) { end = true; g.wait(600).then(() => over(g, 'rails')); } } } else { y = 0; vy = 0; } } }
      const down = duck > 0 && y <= 0;
      if (!(h.safe > 0 && Math.sin(t * 40) > 0)) k.mon(g.ready({ id: g.hero, ...wear(g) }), hx, FLOOR - y, 112, { flip: true, shadow: y <= 0 && !over_, tall: down ? .52 : 1, wide: down ? 1.2 : 1, turn: y > 0 ? -.12 : Math.sin(t * 16) * .05, lift: y > 0 || down ? 0 : Math.abs(Math.sin(t * 14)) * 7 });
      for (const o of [...list]) {
        if (o.cop && !o.gone) o.x -= 40 * dt;
        const X = o.x - far;
        if (X < -160) { list.splice(list.indexOf(o), 1); continue; }
        if (X > v + 140) continue;
        if (o.gate) { k.box('#22222b', X - 7, 60, 15, FLOOR + 130); k.box('#f0f0e8', X - 3, 60, 7, FLOOR + 130); k.round('#22222b', X - 54, FLOOR - 142, 108, 66, 7); k.round('#f8d038', X - 49, FLOOR - 137, 98, 56, 5); for (let i = 0; i < 4; i++) k.poly('#22222b', [X - 49 + i * 27, FLOOR - 81], [X - 35 + i * 27, FLOOR - 137], [X - 22 + i * 27, FLOOR - 137], [X - 36 + i * 27, FLOOR - 81]); if (Math.abs(X - hx) < 60 && !down && !end && !o.done) { o.done = true; h.hit(); } }
        else { const up = o.gone ? (o.gone += dt) * 420 : 0; if (o.mon) k.mon(g.ready(dog(g, o.who)), X, FLOOR - up, 108, { turn: up * .02, shadow: !up }); else person(k, X, FLOOR - up, 116, { kind: 'cop', who: o.who, flip: true, walk: t + o.x, turn: up * .02 }); if (!o.gone && Math.abs(X - hx) < 52 && y < 92 && !end && !o.done) { o.done = true; h.hit(); } if (o.gone > 1.4) list.splice(list.indexOf(o), 1); }
      }
      for (const s of [...shots]) { s.q += dt * 3.2; const X = s.o ? s.o.x - far : v; shot(k, kind, s.x, FLOOR - 60 - y * .5, X, FLOOR - 56, Math.min(1, s.q), t); if (s.q >= 1) { shots.splice(shots.indexOf(s), 1); if (s.o) { s.o.gone = .01; M.sound('good'); } } }
      if (h.n <= 0 && !end) { end = true; g.wait(600).then(() => over(g, 'rails')); }
      if (prog >= 1 && !end) { end = true; el.remove(); M.sound('win'); g.wait(1500).then(() => g.go('away')); }
    }, { down: jump });
    await g.wait(500);
    await g.say('rails.start', g.hero);
    playing = true;
    await g.wait(6000);
    g.goal('');
  } });

  /* ---------- how it went ---------- */
  const GRADES = ['', 'D', 'C', 'B', 'A'];
  S.GRADES = GRADES;
  // A temple bell under its own small roof, with the log that strikes it.
  function temple(k, x, y, s, swing) { const { c } = k; for (const q of [-1, 1]) { k.box('#3a2430', x + q * 52 * s - 5 * s, y - 118 * s, 10 * s, 118 * s); } k.box('#4a3040', x - 66 * s, y - 8 * s, 132 * s, 10 * s); k.box('#4a3040', x - 60 * s, y - 122 * s, 120 * s, 9 * s); k.poly('#241c34', [x - 88 * s, y - 116 * s], [x - 34 * s, y - 162 * s], [x + 34 * s, y - 162 * s], [x + 88 * s, y - 116 * s]); c.save(); c.translate(x, y - 116 * s); c.rotate(swing); k.box('#8a7a4a', -3 * s, 0, 6 * s, 12 * s); k.fill('#5f7a5c', () => { c.moveTo(-24 * s, 78 * s); c.quadraticCurveTo(-24 * s, 12 * s, 0, 11 * s); c.quadraticCurveTo(24 * s, 12 * s, 24 * s, 78 * s); c.closePath(); }); k.box('#48604a', -26 * s, 68 * s, 52 * s, 10 * s); k.box('#7c987a', -21 * s, 40 * s, 42 * s, 4 * s); k.oval('#c8b060', 0, 58 * s, 6 * s, 6 * s); c.restore(); }
  S.scene('away', { chapter: 2, step: 30, name: 'How it went', async run(g) {
    const way = ['ski', 'boat', 'train', 'bike'].find(w => g.has('by' + w)) || 'ski';
    g.tools = null;
    // The last minute of 2026, then midnight: fireworks behind Mount Fuji and the temple bell.
    const sparks = [], BURST = ['#ffd84a', '#ff6a8c', '#6ad8ff', '#8cf09a', '#d09aff', '#fff4d8'], LATE = 3.4; let next = LATE, rang = LATE - .4, glow = 0;
    const boom = (x, y, big) => { const color = any(BURST), two = any(BURST), n = big ? 54 : 34, kind = Math.random(); for (let i = 0; i < n && sparks.length < 420; i++) { const a = i / n * 6.283, v = (kind < .4 ? 1 : i % 2 ? 1 : .55) * (big ? 330 : 230); sparks.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 0, life: 1.5 + Math.random() * .7, color: i % 2 ? color : two }); } glow = 1; };
    g.stage((k, t, dt) => {
      const v = g.W, { c } = k, past = t > LATE; glow = Math.max(0, glow - dt * 1.6);
      k.wash(0, 600, '#0c1236', '#262a62', '#5a4478'); for (let i = 0; i < 60; i++) { c.globalAlpha = .4 + Math.sin(t * 2 + i) * .3; k.oval('#fff', i * 137 % v, i * 71 % 300, 1.3 + i % 3 * .4, 1.3 + i % 3 * .4); } c.globalAlpha = 1;
      if (past && (next -= dt) < LATE - .27) { next = LATE; boom(v * (.08 + Math.random() * .84), 80 + Math.random() * 230, Math.random() < .35); } if (t > rang && t < 24) { rang += 4.2; M.sound('gong'); }
      for (const p of [...sparks]) { p.t += dt; if (p.t > p.life) { sparks.splice(sparks.indexOf(p), 1); continue; } const drag = Math.exp(-dt * 1.5); p.vx *= drag; p.vy = p.vy * drag + 42 * dt; p.x += p.vx * dt; p.y += p.vy * dt; c.globalAlpha = Math.min(1, (p.life - p.t) * 1.6); k.line(p.color, 3.6, [p.x - p.vx * .07, p.y - p.vy * .07], [p.x, p.y]); } c.globalAlpha = 1; if (glow > 0) k.box(`rgba(255,220,190,${glow * .07})`, 0, 0, v, 600);
      k.poly('#2c2a5a', [v / 2 - 420, 480], [v / 2 - 70, 210], [v / 2 + 60, 210], [v / 2 + 420, 480]); k.poly('#a8b0dc', [v / 2 - 174, 290], [v / 2 - 70, 210], [v / 2 + 60, 210], [v / 2 + 170, 290], [v / 2 + 90, 268], [v / 2 + 20, 304], [v / 2 - 60, 266]);
      k.wash(470, 600, way === 'boat' ? '#2f6c9c' : way === 'ski' ? '#a8b4dc' : '#2e3c48', way === 'boat' ? '#24547c' : way === 'ski' ? '#7c8cc0' : '#1e2834'); temple(k, v / 2 + Math.min(210, v * .36), 482, .95, past ? Math.sin((t - rang) * 7) * Math.max(0, 1 - (t - rang + 4.2) / 2.4) * .12 : 0); k.mon(g.ready({ id: g.hero, ...wear(g) }), v / 2 - 40, 560, 170, { flip: true, tall: 1 + Math.sin(t * 2) * .01 });
      const fit = Math.min(1, v / 400); if (!past) { k.text('12月31日　23:59', v / 2, 130, 34 * fit, '#fff'); k.text('December 31, 11:59 PM', v / 2, 166, 20 * fit, '#fff'); } else { const z = 1 + Math.max(0, .5 - (t - LATE)) * 1.4; k.text('2027', v / 2, 118, 78 * fit * z, '#ffe28c'); k.text('あけましておめでとうございます', v / 2, 178, 25 * fit, '#fff'); k.text('Happy New Year', v / 2, 208, 20 * fit, '#fff'); }
    });
    await g.wait(6200);
    await g.say('away.midnight', g.hero);
    await g.say('away.end', g.hero);
    const hits = g.num('hits'), want = g.num('want'), skills = Object.keys(S.SKILLS).reduce((n, k) => n + g.num(k), 0), score = 82 - hits * 6 - want * 5 + Math.min(20, skills * 3), rank = score >= 80 ? 4 : score >= 64 ? 3 : score >= 46 ? 2 : 1;
    g.num('rank', rank);
    const row = (a, b) => make('div', {}, make('dt', { textContent: a }), make('dd', { textContent: b }));
    M.sound('win');
    const card = make('div', { className: 'race-card' }, make('h2', { textContent: `Escape: ${GRADES[rank]}` }), make('dl', { className: 'end-rows' }, row('Times hit', hits), row('Wanted level', want), row('Skill points', skills), ...(g.num('pnt') ? [row('Points', g.num('pnt').toLocaleString('en-US'))] : []), row('Bonus training points', rank)), ...(g.num('pnt') ? [button('Spend points', 'wide-button', () => g.shop())] : []), button(S.scenes.mentor ? 'Next' : 'Done', 'main-button', () => S.scenes.mentor ? g.go('mentor') : g.menu()));
    g.layer.append(card);
  } });
})();
