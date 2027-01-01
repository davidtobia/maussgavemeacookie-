/* Story: the training done on the spot or from the side: vines, two puzzles, four tests of strength and the waterfall.
   S.drill(g, 'vines') plays one and gives back 0-100. */
(() => {
  const S = PokemonStory, M = PokemonMinis, { make, button, any, mix } = M, { wear } = S, hold = (v, a, b) => Math.max(a, Math.min(b, v)), say = Math.random, TAU = 6.2832;
  // Black, blue, brown, gray, green, pink, purple, red, white and yellow, for an arm that matches.
  const SKIN = ['#4a4c60', '#6cb0e8', '#b88858', '#a4acbc', '#78c078', '#f0a0c0', '#a880d0', '#e86850', '#f0ece0', '#f8c848'], skin = id => SKIN[POKEMON[id - 1][9] - 1];
  const hero = g => S.still ? null : g.ready({ id: g.hero, ...wear(g) });

  /* ---------- the rooms ---------- */
  // Inside the dojo: paper screens, a scroll and straw mats.
  function room(k, w) {
    k.wash(0, 420, '#e8d4a8', '#d4b888'); k.box('#6a4630', 0, 0, w, 26); k.box('#6a4630', 0, 92, w, 12);
    for (let x = -20; x < w; x += 172) { k.round('#6a4630', x, 104, 160, 316, 3); k.box('#fbf6e4', x + 8, 112, 144, 300); for (let i = 1; i < 4; i++) k.box('#a88460', x + 8 + i * 36, 112, 4, 300); for (let i = 1; i < 6; i++) k.box('#a88460', x + 8, 112 + i * 50, 144, 4); k.box('rgba(255,220,150,.22)', x + 8, 112, 144, 300); }
    k.wash(420, 600, '#c8c070', '#a89c50'); for (let i = 0; i < 9; i++) { const x = (i - 1) * 130; k.line('#5a6a3a', 5, [w / 2 + (x - w / 2) * .8, 420], [w / 2 + (x - w / 2) * 1.7, 600]); } k.box('#5a6a3a', 0, 496, w, 5); k.box('#7a5438', 0, 414, w, 9);
  }
  function woods(k, w) {
    k.wash(0, 600, '#bfe8c8', '#7cc49c', '#3c7c68'); for (let j = 0; j < 3; j++) for (let i = 0; i < w / 46; i++) { const x = i * 46 + j * 17 + (i * 37 % 19), c = ['#8cc8a0', '#5ea47c', '#3f8060'][j], n = 8 + j * 4; k.box(c, x, 0, n, 600); for (let y = 30 + (i * 53 % 60); y < 600; y += 92) k.box('rgba(255,255,255,.22)', x, y, n, 4); }
    k.wash(560, 600, '#2c6450', '#1c4438');
  }
  function falls(k, w) {
    const m = w / 2; k.wash(0, 600, '#8cb8c8', '#4c7c90', '#2c5868'); k.poly('#54606c', [0, 0], [m - 130, 0], [m - 110, 420], [m - 170, 600], [0, 600]); k.poly('#54606c', [w, 0], [m + 130, 0], [m + 110, 420], [m + 170, 600], [w, 600]); for (let i = 0; i < 26; i++) { const q = i % 2 ? 1 : -1, x = m + q * (140 + i * 37 % 220), y = i * 71 % 560; k.poly(i % 3 ? '#64727e' : '#465260', [x, y], [x + 60, y + 14], [x + 44, y + 66], [x - 12, y + 50]); } for (let i = 0; i < 12; i++) k.oval('#4a9060', m + (i % 2 ? 1 : -1) * (150 + i * 29 % 160), 30 + i * 97 % 470, 34, 15); k.wash(500, 600, '#5ca4bc', '#34748c');
  }

  /* ---------- how each one starts and ends ---------- */
  function setup(g, text, tools) {
    const back = g.hold(), kids = [], note = g.panel(make('p', { textContent: text }), ...(tools || [])); note.classList.add('low'); g.tools = []; if (!tools) g.wait(5000).then(() => { note.hidden = true; });
    return { note, say(t) { note.hidden = false; note.firstChild.textContent = t; }, add(el) { kids.push(el); g.layer.append(el); return el; }, async end(ms = 900) { await g.wait(ms); note.remove(); kids.forEach(el => el.remove()); back(); } };
  }
  const meter = (k, x, y, w, q, color) => { k.round('#20222c', x - 4, y - 4, w + 8, 24, 11); k.round('#4a5068', x, y, w, 16, 8); if (q > .02) k.round(color, x, y, Math.max(12, w * hold(q, 0, 1)), 16, 8); };
  const floats = () => { const list = []; return { add(text, x, y, color = '#f8d038') { list.push({ text, x, y, color, t: 0 }); }, draw(k, dt) { for (const p of [...list]) { p.t += dt; if (p.t > .9) { list.splice(list.indexOf(p), 1); continue; } k.c.globalAlpha = Math.min(1, (0.9 - p.t) * 3); k.text(p.text, p.x, p.y - p.t * 46, 27, p.color); k.c.globalAlpha = 1; } } }; };

  const DRILLS = {
    /* Swing from vine to vine. A tap lets go; the next one is caught by itself. */
    vines: g => new Promise(done => {
      const ui = setup(g, 'Tap to let go.'), N = 22, vines = Array.from({ length: N }, (_, i) => ({ x: 200 + i * 225 + (i > 3 ? (i * 53 % 40) : 0), len: 300 - (i * 37 % 60), a: 0, w: 0 })), END = vines[N - 1].x + 260, f = floats(), coins = vines.slice(1).map((v, i) => ({ x: (v.x + vines[i].x) / 2 + 8, y: 262 - i % 3 * 22 }));
      let on = vines[0], th = -.85, om = 0, L = 250, x = 0, y = 0, vx = 0, vy = 0, last = on, falls_ = 0, got = 0, time = 0, over = false, cam = 0, spin = 0, held = .4; const P = 36, TOP = 20;
      const pos = () => { x = on.x + Math.sin(th) * L; y = TOP + Math.cos(th) * L; };
      pos();
      function finish() { over = true; M.sound('win'); ui.end(1100).then(() => done(Math.round(hold(100 - falls_ * 13 - (coins.length - got) * 1.6 - Math.max(0, time - 40) * .8, 0, 100)))); }
      g.stage((k, t, dt) => {
        const { c } = k, v = g.W; if (!over) time += dt; held -= dt;
        if (on) { const amp = om * om / 2 + (640 / L) * (1 - Math.cos(th)), want = (640 / L) * (1 - Math.cos(1.05)); om += (-(640 / L) * Math.sin(th) + Math.sign(om || 1) * (amp < want ? .9 : -.6)) * dt; th += om * dt; L += (hold(L, 190, 285) - L) * Math.min(1, dt * 4); pos(); on.a = th; }
        else { vy += 1050 * dt; x += vx * dt; y += vy * dt; spin += dt * 9;
          if (!over) for (const q of vines) { if (q === last && held > 0) continue; const tip = [q.x + Math.sin(q.a) * q.len, TOP + Math.cos(q.a) * q.len], h = hold((y - TOP) / (tip[1] - TOP), .3, 1), X = q.x + (tip[0] - q.x) * h; if (Math.abs(x - X) < 34 && y > 120 && y < tip[1] + 46) { on = last = q; L = hold(Math.hypot(x - q.x, y - TOP), 150, 300); th = Math.atan2(x - q.x, y - TOP); om = hold((vx * Math.cos(th) - vy * Math.sin(th)) / L, -1.75, 1.75); spin = 0; M.sound('tick'); f.add('+', x, y - 40); break; } }
          if (y > 640 && !over) { falls_++; M.sound('bad'); f.add('Fell', x, 480, '#ff8078'); on = last; th = -.85; om = 0; L = 250; pos(); }
          if (x > END && !over && y > 430) { y = 430; vy = -200; vx = 120; finish(); } if (over && y > 520) { y = 520; vy = 0; vx *= .9; } }
        vines.forEach(q => { if (q !== on) { q.w += (-3 * Math.sin(q.a) - q.w * .5) * dt; q.a += q.w * dt; } });
        coins.forEach(q => { if (!q.got && Math.hypot(q.x - x, q.y - y) < 58) { q.got = true; got++; M.sound('coin'); f.add('+1', q.x, q.y); } });
        cam += (Math.max(-40, x - v * .36) - cam) * Math.min(1, dt * 6);
        c.save(); c.translate(-(cam * .3 % 460), 0); g.lay('woods', 0, v + 470, woods); c.restore(); c.save(); c.translate(-cam, 0);
        k.box('#4a3426', -300, 0, END + 1200, 26); for (let i = Math.floor(cam / 90); i < (cam + v) / 90 + 1; i++) k.oval(i % 2 ? '#3f8a58' : '#56a468', i * 90, 22, 62, 30 + i * 7 % 12);
        k.box('#6a4630', END - 20, 520, 700, 90); k.round('#b0805a', END - 34, 506, 720, 20, 6); for (let i = 0; i < 6; i++) k.box('#d8452f', END + 40 + i * 110, 420, 10, 88);
        vines.forEach((q, i) => { if (Math.abs(q.x - cam - v / 2) > v / 2 + 340) return; const l = q === on ? Math.max(L + 26, q.len) : q.len, X = q.x + Math.sin(q.a) * l, Y = TOP + Math.cos(q.a) * l; k.line('#1f4a34', 13, [q.x, TOP], [X, Y]); k.line('#6cb860', 7, [q.x, TOP], [X, Y]); for (let j = 1; j < 5; j++) k.oval('#8cd070', q.x + (X - q.x) * j / 5 + (j % 2 ? 9 : -9), TOP + (Y - TOP) * j / 5, 9, 5); k.oval('#1f4a34', X, Y, 11, 11); k.oval('#8cd070', X, Y, 7, 7); });
        coins.forEach(q => { if (q.got) return; const w = Math.abs(Math.cos(t * 3 + q.x)) * 13 + 3; k.oval('#8a5a10', q.x, q.y, w + 3, 17); k.oval('#f8d038', q.x, q.y, w, 14); });
        k.mon(hero(g), x, y + 78, 100, { flip: om >= 0 || !on, turn: on ? -th * .6 : Math.sin(spin) * .5, shadow: false }); f.draw(k, dt); c.restore();
        meter(k, v / 2 - 110, 66, 220, x / END, '#f8d038'); k.text(`${got} of ${coins.length}`, v / 2, 108, 24, '#f8d038');
      }, { down() { if (!on || over) return; vx = Math.cos(th) * om * L * 1.18 + 40; vy = -Math.sin(th) * om * L * 1.18 - 90; last = on; on = null; held = .5; M.sound('flick'); } });
      if (S.drill.test) S.drill.now = { get s() { return { x, th, om, on: !!on, got, falls: falls_, time }; } };
    }),

    /* A picture in nine pieces with one missing. */
    tiles: g => new Promise(done => {
      const ui = setup(g, 'Tap a piece to slide it.', [button('Stop', 'small-button quiet', () => { if (!over) { over = true; ui.end(100).then(() => done(null)); } })]), id = any(g.deck.who), order = [0, 1, 2, 3, 4, 5, 6, 7, 8], at = order.map(i => [i % 3, i / 3 | 0]);
      let time = 0, over = false, moves = 0, last = -1; const near = i => { const h = order.indexOf(8), [a, b] = [i % 3 - h % 3, (i / 3 | 0) - (h / 3 | 0)]; return Math.abs(a) + Math.abs(b) === 1; };
      for (let i = 0; i < 44;) { const n = Math.floor(say() * 9); if (!near(n) || n === last) continue; const h = order.indexOf(8); [order[n], order[h]] = [order[h], order[n]]; last = h; i++; } if (order.every((n, i) => n === i)) [order[0], order[1], order[3], order[4]] = [order[1], order[4], order[0], order[3]];
      const pic = make('canvas', { width: 480, height: 480 }), x = pic.getContext('2d'), img = new Image(); let ready = false; img.onload = () => { const q = x.createRadialGradient(240, 240, 40, 240, 240, 330); q.addColorStop(0, '#fff4c8'); q.addColorStop(1, '#f0a860'); x.fillStyle = q; x.fillRect(0, 0, 480, 480); for (let i = 0; i < 12; i++) { x.fillStyle = 'rgba(255,255,255,.28)'; x.beginPath(); x.moveTo(240, 240); x.arc(240, 240, 400, i / 12 * TAU, i / 12 * TAU + .26); x.fill(); } x.drawImage(img, 22, 22, 436, 436); ready = true; }; img.src = `art/${id}.webp`;
      const size = () => Math.min(g.W * .29, 142), box = () => [g.W / 2 - size() * 1.5, 96];
      g.stage((k, t, dt) => {
        const { c } = k, s = size(), [x0, y0] = box(); if (!over) time += dt; g.lay('room', 0, g.W, room); k.round('#3c281a', x0 - 18, y0 - 18, s * 3 + 36, s * 3 + 36, 14); k.round('#8a5c3c', x0 - 11, y0 - 11, s * 3 + 22, s * 3 + 22, 10); k.box('#2a1c14', x0, y0, s * 3, s * 3);
        order.forEach((n, i) => { const p = at[n]; p[0] += (i % 3 - p[0]) * Math.min(1, dt * 18); p[1] += ((i / 3 | 0) - p[1]) * Math.min(1, dt * 18); if (n === 8 && !over || !ready) return; const X = x0 + p[0] * s, Y = y0 + p[1] * s, gap = over ? 0 : 2.5; c.drawImage(pic, n % 3 * 160, (n / 3 | 0) * 160, 160, 160, X + gap, Y + gap, s - gap * 2, s - gap * 2); if (!over) { k.box('rgba(255,255,255,.35)', X + gap, Y + gap, s - gap * 2, 4); k.box('rgba(0,0,0,.25)', X + gap, Y + s - gap - 5, s - gap * 2, 5); } });
        k.text(`${Math.floor(time / 60)}:${String(Math.floor(time % 60)).padStart(2, '0')}`, g.W / 2, y0 + s * 3 + 46, 28, time < 50 ? '#7df0a0' : '#f8d038');
      }, { down(px, py) { if (over) return; const s = size(), [x0, y0] = box(), a = Math.floor((px - x0) / s), b = Math.floor((py - y0) / s); if (a < 0 || b < 0 || a > 2 || b > 2) return; const i = b * 3 + a, h = order.indexOf(8); if (i === h || a !== h % 3 && b !== (h / 3 | 0)) return; const step = a === h % 3 ? Math.sign(i - h) * 3 : Math.sign(i - h); for (let q = h; q !== i; q += step) { [order[q], order[q + step]] = [order[q + step], order[q]]; } moves++; ui.note.firstChild.hidden = true; M.sound('tick'); if (order.every((n, j) => n === j)) { over = true; M.sound('win'); ui.end(1500).then(() => done(S.tally([['Finish', '', 60, 60], ['Time', `${Math.floor(time / 60)}:${String(Math.floor(time % 60)).padStart(2, '0')}`, 40 - Math.max(0, time - 50) * .4, 40]]))); } } });
      if (S.drill.test) S.drill.now = { order, near, box, size };
    }),

    /* Get the red car out of the car park. */
    cars: g => new Promise(done => {
      const LOTS = [[[2, 1, 2, 0], [3, 4, 2, 0], [0, 5, 3, 1], [0, 2, 3, 0], [3, 3, 3, 1], [3, 0, 2, 1], [1, 0, 3, 0]], [[2, 0, 2, 0], [0, 2, 3, 1], [4, 2, 2, 0], [2, 4, 2, 1], [1, 4, 2, 0], [2, 5, 2, 1], [3, 1, 3, 1], [5, 4, 2, 0]], [[2, 1, 2, 0], [5, 2, 3, 0], [4, 2, 2, 0], [0, 2, 3, 0], [0, 0, 2, 1], [2, 4, 3, 1], [1, 3, 2, 1], [4, 1, 2, 1]], [[2, 0, 2, 0], [0, 2, 3, 0], [4, 0, 3, 0], [1, 2, 2, 1], [1, 4, 2, 1], [3, 5, 2, 1], [1, 5, 2, 1]]];
      const ui = setup(g, 'Get the red car out on the right.', [button('Start again', 'small-button quiet', () => { if (!over) { cars.forEach((q, i) => { q.at = first[i]; }); moves += 2; } }), button('Stop', 'small-button quiet', () => { if (!over) { over = true; ui.end(100).then(() => done(null)); } })]), COLORS = ['#e0402f', '#3f7ac8', '#e0a830', '#48a868', '#8a5ab0', '#e078a0', '#48b0b8', '#7a8498'], who = mix(g.deck.who.filter(id => id !== g.hero));
      const cars = any(LOTS).map(([r, c, n, d], i) => ({ r, c, n, down: d, at: d ? r : c, x: d ? r : c, color: COLORS[i], id: i ? who[i % who.length] : g.hero })), first = cars.map(q => q.at);
      let over = false, moves = 0, time = 0, held = null, away = 0;
      // The fewest moves there are, to measure against.
      const par = (() => { const start = first.join(''), seen = new Set([start]); let row = [first], n = 0; const room_ = (a, i, to) => { const g_ = new Set(); a.forEach((p, j) => { if (j === i) return; const q = cars[j]; for (let m = 0; m < q.n; m++) g_.add(q.down ? (p + m) * 6 + q.c : q.r * 6 + p + m); }); const q = cars[i], step = Math.sign(to - a[i]); for (let p = a[i]; p !== to; p += step) { const cell = step > 0 ? p + q.n : p - 1; if (cell < 0 || cell > 5 || g_.has(q.down ? cell * 6 + q.c : q.r * 6 + cell)) return false; } return true; }; while (row.length && n < 40) { n++; const next = []; for (const a of row) for (let i = 0; i < cars.length; i++) for (let p = 0; p <= 6 - cars[i].n; p++) { if (p === a[i] || !room_(a, i, p)) continue; const b = [...a]; b[i] = p; const key = b.join(''); if (seen.has(key)) continue; if (i === 0 && p === 4) return n; seen.add(key); next.push(b); } row = next; } return 20; })();
      const size = () => Math.min(g.W * .148, 68), box = () => [g.W / 2 - size() * 3 - (g.W < 420 ? 8 : 0), 112], taken = (q, i) => cars.some(o => o !== q && (q.down ? (o.down ? o.c === q.c && i >= o.at && i < o.at + o.n : i === o.r && q.c >= o.at && q.c < o.at + o.n) : (o.down ? o.c === i && q.r >= o.at && q.r < o.at + o.n : o.r === q.r && i >= o.at && i < o.at + o.n)));
      const range = q => { let a = q.at, b = q.at; while (a > 0 && !taken(q, a - 1)) a--; while (b + q.n < 6 && !taken(q, b + q.n)) b++; return [a, b]; };
      g.stage((k, t, dt) => {
        const { c } = k, s = size(), [x0, y0] = box(); if (!over) time += dt; else if (cars[0].at >= 4) away += dt; g.lay('room', 0, g.W, room); k.round('#2c2f3e', x0 - 14, y0 - 14, s * 6 + 28, s * 6 + 28, 12); k.box('#565a70', x0, y0, s * 6, s * 6); for (let i = 1; i < 6; i++) { k.box('rgba(255,255,255,.12)', x0 + i * s - 1, y0, 2, s * 6); k.box('rgba(255,255,255,.12)', x0, y0 + i * s - 1, s * 6, 2); }
        k.box('#565a70', x0 + s * 6 - 1, y0 + s * 2, 17, s); const ar = x0 + s * 6 + 14 + Math.sin(t * 5) * 3; k.poly('#f8d038', [ar - 4, y0 + s * 2.25], [ar + 14, y0 + s * 2.5], [ar - 4, y0 + s * 2.75]);
        cars.forEach((q, i) => { q.x += ((held?.q === q ? held.p : q.at) + (i === 0 ? away * away * 9 : 0) - q.x) * Math.min(1, dt * 22); const l = q.n * s, X = x0 + (q.down ? q.c : q.x) * s, Y = y0 + (q.down ? q.x : q.r) * s, [w, h] = q.down ? [s, l] : [l, s], p = 4;
          k.round('#1a1c26', X + p - 2, Y + p - 1, w - p * 2 + 4, h - p * 2 + 5, 13); k.round(q.color, X + p, Y + p, w - p * 2, h - p * 2 - 3, 11); c.globalAlpha = .28; k.round('#fff', X + p + 5, Y + p + 4, w - p * 2 - 10, h * .16, 5); c.globalAlpha = 1; const m = [X + w / 2, Y + h / 2], r = s * .37; if (q.down) { k.round('#bfe4f8', X + s * .2, m[1] - r - s * .2, s * .6, s * .2, 5); } else k.round('#bfe4f8', m[0] + r - 1, Y + s * .2, s * .2, s * .6, 5); k.oval('rgba(20,24,44,.35)', ...m, r + 2, r + 2); k.oval('#fff8e8', ...m, r, r); const e = q.down ? [[X + s * .24, Y + 9], [X + s * .76, Y + 9]] : [[X + l - 11, Y + s * .24], [X + l - 11, Y + s * .72]]; e.forEach(a => k.oval('#fff2b0', ...a, 5, 5)); k.mon(g.ready({ id: q.id }), m[0], m[1] + r * .85, r * 1.75, { shadow: false }); });
        k.text(`Moves: ${moves}`, g.W / 2, y0 + s * 6 + 44, 26, moves <= par + 3 ? '#7df0a0' : '#f8d038');
      }, {
        down(px, py) { if (over) return; const s = size(), [x0, y0] = box(), a = (px - x0) / s, b = (py - y0) / s, q = cars.find(q => q.down ? Math.floor(a) === q.c && b >= q.at && b < q.at + q.n : Math.floor(b) === q.r && a >= q.at && a < q.at + q.n); if (q) held = { q, from: q.down ? py : px, p: q.at, r: range(q) }; },
        move(px, py) { if (!held) return; const { q, from, r } = held; held.p = hold(q.at + ((q.down ? py : px) - from) / size(), r[0], r[1]); },
        up() { if (!held) return; const { q, p } = held, to = Math.round(p); held = null; if (to !== q.at) { q.at = to; moves++; ui.note.firstChild.hidden = true; M.sound('tick'); } if (q === cars[0] && to === 4) { over = true; M.sound('win'); ui.end(1300).then(() => done(S.tally([['Finish', '', 50, 50], ['Moves', `${moves} (best ${par})`, 30 - Math.max(0, moves - par - 1) * 2, 30], ['Time', `${Math.floor(time / 60)}:${String(Math.floor(time % 60)).padStart(2, '0')}`, 20 - Math.max(0, time - 75) * .2, 20]]))); } }
      });
      if (S.drill.test) S.drill.now = { cars, box, size, range, par };
    }),

    /* Hit the pads as the rings close. Red ones are left alone. */
    pads: g => new Promise(done => {
      const ui = setup(g, 'Tap when the ring closes. Skip the red ones.'), N = 40, f = floats(), pads = []; let next = 1.2, n = 0, points = 0, most = 0, over = false, last = -1, jab = 0, streak = 0, bump = 0; const LIFE = () => Math.max(.82, 1.35 - n * .014);
      const spots = () => { const m = g.W / 2, a = Math.min(g.W * .32, 190); return [[m - a, 170], [m + a, 170], [m - a * 1.02, 290], [m + a * 1.02, 290], [m - a * .72, 408], [m + a * .72, 408]]; };
      const score = () => Math.round(hold(points / most * 100, 0, 100));
      g.stage((k, t, dt) => {
        const { c } = k, v = g.W, m = v / 2; g.lay('room', 0, v, room); jab = Math.max(0, jab - dt * 5); bump = Math.max(0, bump - dt * 4);
        if (n < N && (next -= dt) < 0) { let i; do i = Math.floor(say() * 6); while (i === last || pads.some(p => p.i === i && !p.done)); last = i; const red = n > 6 && say() < .2; pads.push({ i, t: 0, life: LIFE(), red }); n++; if (!red) most += 3; next = Math.max(.4, .86 - n * .011) * (say() < .16 ? .55 : 1); }
        if (n >= N && !pads.length && !over) { over = true; M.sound('win'); ui.end(900).then(() => done(S.tally([['Finish', '', 30, 30], ['Timing', '', score() * .7, 70]]))); }
        k.mon(g.ready({ id: 107 }), m, 470, 300, { turn: Math.sin(t * 3) * .02 + (jab ? .04 : 0), tall: 1 + Math.sin(t * 6) * .012, wide: 1 + bump * .04 }); 
        for (const p of [...pads]) { p.t += dt; const [x, y] = spots()[p.i], q = p.t / p.life; if (p.done) { p.done += dt; if (p.done > .25) { pads.splice(pads.indexOf(p), 1); continue; } c.globalAlpha = 1 - p.done * 4; k.oval('#fff', x, y, 46 + p.done * 130, 46 + p.done * 130); c.globalAlpha = 1; continue; } if (q > 1.22) { pads.splice(pads.indexOf(p), 1); if (!p.red) { streak = 0; f.add('Miss', x, y, '#ff8078'); M.sound('bad'); } continue; }
          const s = Math.min(1, p.t * 9); k.oval('#20222c', x, y + 4, 47 * s, 47 * s); k.oval(p.red ? '#d8342c' : '#3f7ae0', x, y, 43 * s, 43 * s); k.oval(p.red ? '#ff8a78' : '#8cc0ff', x, y, 27 * s, 27 * s); k.oval('#fff', x, y, 11 * s, 11 * s); if (p.red) { k.line('#fff', 8, [x - 16, y - 16], [x + 16, y + 16]); k.line('#fff', 8, [x + 16, y - 16], [x - 16, y + 16]); } else { c.strokeStyle = Math.abs(q - 1) < .13 ? '#f8d038' : '#fff'; c.lineWidth = 6; c.beginPath(); c.arc(x, y, 43 + Math.max(0, 1 - q) * 62, 0, TAU); c.stroke(); } }
        const [hx] = [m + Math.sin(t * 2) * 14]; k.mon(hero(g), hx, 590, 150, { flip: jab ? last % 2 : Math.sin(t * 2) > 0, lift: jab * 34, turn: jab * (last % 2 ? .2 : -.2) }); f.draw(k, dt); meter(k, m - 110, 66, 220, n / N, '#f8d038'); if (streak > 4) k.text(`${streak} in a row`, m, 112, 24, '#7df0a0');
      }, { down(px, py) { const p = pads.filter(p => !p.done).map(p => [p, Math.hypot(spots()[p.i][0] - px, spots()[p.i][1] - py)]).filter(a => a[1] < 66).sort((a, b) => a[1] - b[1])[0]?.[0]; if (!p) return; const [x, y] = spots()[p.i], q = Math.abs(p.t / p.life - 1); jab = 1; last = p.i; p.done = .01; if (p.red) { points -= 3; streak = 0; f.add('Not that one', x, y, '#ff8078'); M.sound('bad'); return; } const good = q < .12 ? 3 : q < .25 ? 2 : q < .42 ? 1 : 0; points += good; streak = good > 1 ? streak + 1 : 0; bump = 1; f.add(['Early', 'OK', 'Good', 'Perfect'][good], x, y, good > 1 ? '#7df0a0' : '#f8d038'); M.sound(good ? 'punch' : 'tick'); } });
      if (S.drill.test) S.drill.now = { pads, spots };
    }),

    /* Arm wrestling: hold to push. Keep the marker on the green and the arm goes down. */
    arm: g => new Promise(done => {
      const ui = setup(g, 'Hold to push up. Stay on the green.'); let at = .3, v = 0, down = false, zone = .45, zt = .5, zv = 0, wait = 2.2, push = .45, time = 0, over = false, inside = false, clash = 0;
      g.stage((k, t, dt) => {
        const { c } = k, W = g.W, m = W / 2; g.lay('room', 0, W, room);
        if (!over && t > .5) { time += dt; v += ((down ? 2.5 : -2.3) - v * 1.5) * dt; at += v * dt; if (at < 0 || at > 1) { at = hold(at, 0, 1); v *= -.25; } if ((wait -= dt) < 0) { wait = .8 + say() * 1.2; zt = .13 + say() * .74; } zv += ((zt - zone) * 9 - zv * 3.6) * dt; zone = hold(zone + zv * dt, .1, .9); const half = .135 - Math.min(.045, time * .0016); inside = Math.abs(at - zone) < half; push = hold(push + (inside ? .083 : -.07) * dt, 0, 1); if (inside && Math.floor(time * 5) !== Math.floor((time - dt) * 5)) M.sound('tick'); if (push >= 1 || push <= 0 || time > 45) { over = true; const won = push >= .98; M.sound(won ? 'win' : 'bad'); ui.say(won ? 'You won' : 'You lost'); ui.end(1500).then(() => done(S.tally([['Finish', '', 30, 30], [won ? 'Win' : 'Close to winning', '', won ? 40 : push * 30, 40], ['Speed', `${Math.floor(time / 60)}:${String(Math.floor(time % 60)).padStart(2, '0')}`, won ? 32 - Math.max(0, time - 9) : 0, 30]]))); } }
        clash += ((inside ? 1 : 0) - clash) * Math.min(1, dt * 8); const lean = (push - .5) * 1.5, j = Math.sin(t * 41) * (over ? 0 : 2.4); k.mon(g.ready({ id: 68 }), m + 90, 430, 270, { turn: lean * .16, wide: 1 }); k.mon(hero(g), m - 105, 430, 180, { flip: true, turn: lean * .16 });
        k.round('#3c281a', m - 190, 388, 380, 40, 10); k.round('#a8744a', m - 186, 384, 372, 34, 9); k.box('#6a4630', m - 150, 428, 26, 104); k.box('#6a4630', m + 124, 428, 26, 104);
        // The two arms, locked in the middle.
        const a = lean * .95, X = m + Math.sin(a) * 92 + j, Y = 384 - Math.cos(a) * 92; k.line('#20222c', 40, [m + 62, 380], [X + 6, Y]); k.line('#8c9cb8', 30, [m + 62, 380], [X + 6, Y]); k.line('#20222c', 32, [m - 62, 380], [X - 6, Y]); k.line(skin(g.hero), 23, [m - 62, 380], [X - 6, Y]); k.oval('#20222c', X, Y, 27, 25); k.oval('#f4e0b8', X, Y, 22, 20); if (clash > .5) for (let i = 0; i < 5; i++) { const q = t * 5 + i * 1.3; k.line('#f8d038', 4, [X + Math.cos(q) * 34, Y + Math.sin(q) * 34], [X + Math.cos(q) * 48, Y + Math.sin(q) * 48]); }
        const bx = Math.min(W - 54, m + 250), top = 130, tall = 330, half = .135 - Math.min(.045, time * .0016); k.round('#20222c', bx - 22, top - 8, 44, tall + 16, 18); k.round('#4a5068', bx - 15, top, 30, tall, 13); k.round(inside ? '#7df0a0' : '#38a060', bx - 15, top + (1 - zone - half) * tall, 30, half * 2 * tall, 10); k.round('#fff', bx - 24, top + (1 - at) * tall - 7, 48, 14, 6); meter(k, m - 130, 70, 260, push, '#f8d038');
      }, { down() { down = true; }, up() { down = false; } });
      if (S.drill.test) S.drill.now = { get s() { return { at, zone, v, zv, push, time }; } };
    }),

    /* Lifting: hold left or right to keep the bar level while the weights go on. */
    lift: g => new Promise(done => {
      const ui = setup(g, 'Hold left or right to keep it level.'), f = floats(); let a = .05, w = 0, side = 0, time = 0, over = false, load = 1, gust = 0, wait = 1.5, rough = 0; const LONG = 32;
      const keys = e => { if (!ui.note.isConnected) { removeEventListener('keydown', keys); removeEventListener('keyup', keys); return; } if (e.key === 'ArrowLeft') side = e.type === 'keydown' ? -1 : 0; if (e.key === 'ArrowRight') side = e.type === 'keydown' ? 1 : 0; }; addEventListener('keydown', keys); addEventListener('keyup', keys);
      g.stage((k, t, dt) => {
        const { c } = k, W = g.W, m = W / 2; g.lay('room', 0, W, room);
        if (!over && t > 1) { time += dt; const n = 1 + Math.floor(time / 5.4); if (n > load) { load = n; M.sound('clunk'); gust = (say() < .5 ? -1 : 1) * (1 + load * .15); f.add('Heavier', m, 170); } if ((wait -= dt) < 0) { wait = 1.1 + say(); gust = (say() - .5) * (1.6 + load * .4); } gust *= 1 - dt * 1.5; w += (a * (1.9 + load * .3) + gust * .8 + side * (2.5 + load * .22) - w * .9) * dt; a += w * dt; rough += Math.abs(a) * dt; if (Math.abs(a) > .62 || time > LONG) { over = true; const won = time > LONG; M.sound(won ? 'win' : 'punch'); ui.say(won ? 'You held it' : 'It fell'); ui.end(1300).then(() => done(S.tally([['Finish', '', 30, 30], ['Time held', `${Math.floor(time / 60)}:${String(Math.floor(time % 60)).padStart(2, '0')}`, Math.min(1, time / LONG) * 45, 45], ['Steady', '', won ? 28 - rough * 4 : 0, 25]]))); } }
        k.mon(g.ready({ id: 67 }), m + Math.min(W * .34, 220), 440, 190, { turn: Math.sin(t * 2) * .02 }); const strain = Math.sin(t * 38) * load * .4; k.mon(hero(g), m + strain, 560, 210, { flip: a > 0, turn: a * .25, wide: 1 + load * .008, tall: 1 - load * .012 });
        c.save(); c.translate(m + strain, 330 + load * 3 + (over && Math.abs(a) > .6 ? 160 : 0)); c.rotate(a); const L = Math.min(W * .42, 250); k.line('#20222c', 17, [-L, 0], [L, 0]); k.line('#c8d0dc', 9, [-L, 0], [L, 0]); for (const q of [-1, 1]) for (let i = 0; i < load; i++) { const h = 88 - i * 4, x = q * (L - 26 - i * 17); k.round('#20222c', x - 9, -h / 2 - 3, 18, h + 6, 6); k.round(['#e0402f', '#3f7ac8', '#e0a830', '#48a868', '#8a5ab0', '#e078a0'][i % 6], x - 6, -h / 2, 12, h, 4); } c.restore();
        const ok = Math.abs(a) < .2; k.round('#20222c', m - 114, 98, 228, 26, 13); k.round('#38a060', m - 38, 102, 76, 18, 6); k.oval(ok ? '#fff' : '#ff8078', m + hold(a / .62, -1, 1) * 98, 111, 11, 11); meter(k, m - 110, 66, 220, time / LONG, '#f8d038'); f.draw(k, dt);
        for (const q of [-1, 1]) { const x = m + q * Math.min(W * .36, 210), on = side === q; c.globalAlpha = on ? .95 : .5; k.oval('#20222c', x, 480, 41, 41); k.oval(on ? '#f8d038' : '#4a68a0', x, 480, 36, 36); k.poly('#fff', [x + q * 17, 480], [x - q * 9, 464], [x - q * 9, 496]); c.globalAlpha = 1; }
      }, { down(x) { side = x < g.W / 2 ? -1 : 1; }, move(x) { if (side) side = x < g.W / 2 ? -1 : 1; }, up() { side = 0; } });
      if (S.drill.test) S.drill.now = { set side(n) { side = n; }, get s() { return { a, w, time }; } };
    }),

    /* Breaking boards: tap when the meter is full. The stack grows. */
    boards: g => new Promise(done => {
      const ui = setup(g, 'Tap when the bar is at the top.'), f = floats(), bits = []; let n = 1, q = 0, dir = 1, over = false, fails = 0, hit = 0, sum = 0, tries = 0, still = 0, cracked = 0; const MOST = 9, need = () => .5 + n * .047, speed = () => 1.05 + n * .16;
      const end = () => { over = true; M.sound(n > MOST ? 'win' : 'bad'); ui.end(1100).then(() => done(S.tally([['Finish', '', 30, 30], ['Boards', `${n - 1} of ${MOST}`, (n - 1) * 5, 45], ['Power', '', sum / Math.max(1, tries) * 20, 15], ['Misses', fails, 10 - fails * 3, 10]]))); };
      g.stage((k, t, dt) => {
        const { c } = k, W = g.W, m = W / 2; g.lay('room', 0, W, room); hit = Math.max(0, hit - dt * 2.6); if (still > 0) { still -= dt; if (still <= 0 && !over) { cracked = 0; if (n > MOST || fails > 2) end(); } } else if (!over) { q += dir * speed() * dt; if (q > 1) { q = 1; dir = -1; } if (q < 0) { q = 0; dir = 1; } }
        k.mon(g.ready({ id: 62 }), m + Math.min(W * .33, 210), 452, 200, { flip: false, turn: Math.sin(t * 2) * .02 }); const y0 = 520; for (const s of [-1, 1]) { k.round('#5c5a68', m + s * 92 - 26, y0 - 70, 52, 90, 6); k.round('#8a8898', m + s * 92 - 22, y0 - 66, 44, 26, 5); }
        const show = Math.min(MOST, n - (cracked === 1 ? 1 : 0)); for (let i = 0; i < show; i++) { const y = y0 - 84 - i * 15; if (cracked === 1) { const o = (.8 - still) * 90; c.save(); c.translate(m, y); for (const s of [-1, 1]) { c.save(); c.translate(s * 44, o * .9); c.rotate(s * o * .012); k.round('#6a4630', -46, -2, 92, 15, 3); k.round('#d8a468', -44, 0, 88, 10, 2); c.restore(); } c.restore(); } else { k.round('#6a4630', m - 112, y - 2, 224, 15, 3); k.round(i % 2 ? '#d8a468' : '#c8925a', m - 110, y, 220, 10, 2); } }
        const top = y0 - 90 - show * 15, up = hit > .55 ? 0 : 1; k.mon(hero(g), m - 6, cracked === 1 ? y0 - 66 : top + 4, 165, { flip: true, lift: still > .8 || !still ? 60 + Math.sin(t * 5) * 7 : 0, shadow: false, turn: still ? .3 : 0 });
        for (const p of [...bits]) { p.t += dt; if (p.t > .8) { bits.splice(bits.indexOf(p), 1); continue; } p.vy += 900 * dt; p.x += p.vx * dt; p.y += p.vy * dt; k.box('#d8a468', p.x, p.y, 13, 6); }
        const bx = Math.max(46, m - 250), T = 130, H = 320; k.round('#20222c', bx - 22, T - 8, 44, H + 16, 18); k.round('#4a5068', bx - 15, T, 30, H, 13); k.round('#38a060', bx - 15, T, 30, (1 - need()) * H, 10); k.box(q > need() ? '#7df0a0' : '#f8d038', bx - 11, T + (1 - q) * H, 22, q * H); k.round('#fff', bx - 23, T + (1 - q) * H - 5, 46, 10, 5);
        k.text(`${Math.min(n, MOST)} of ${MOST}`, m, 104, 27, '#f8d038'); for (let i = 0; i < 3; i++) k.oval(i < 3 - fails ? '#ff6a5c' : '#4a5068', m - 26 + i * 26, 74, 9, 9); f.draw(k, dt);
      }, { down() { if (over || still > 0) return; tries++; hit = 1; const good = q >= need(), m = g.W / 2; still = .8; if (good) { sum += (q - need()) / (1 - need()); cracked = 1; M.sound('punch'); for (let i = 0; i < 22; i++) bits.push({ x: m + (say() - .5) * 200, y: 430 - say() * n * 14, vx: (say() - .5) * 420, vy: -say() * 420, t: 0 }); f.add(q > .95 ? 'Perfect' : 'Broken', m, 240, '#7df0a0'); n++; } else { fails++; cracked = 2; M.sound('bad'); f.add('Harder', m, 240, '#ff8078'); } } });
      if (S.drill.test) S.drill.now = { get s() { return { q, dir, n, fails, need: need() }; } };
    }),

    /* The waterfall: hold to breathe in and let go to breathe out, with the ring. */
    breath: g => new Promise(done => {
      const ui = setup(g, 'Hold to breathe in. Follow the ring.'), LONG = 38, pass = []; let r = .4, down = false, time = 0, good = 0, over = false, calm = 0, next = 9, w = 1.15, ph = 0;
      g.stage((k, t, dt) => {
        const { c } = k, W = g.W, m = W / 2; g.lay('falls', 0, W, falls); const top = t > 1.2 && !over; if (top) { time += dt; w = 1.15 + Math.sin(time * .23) * .35 + time * .008; ph += w * dt; }
        const want = .5 - .34 * Math.cos(ph); if (top) { r = hold(r + (down ? .46 : -.46) * w * dt * 1.18, .05, .95); const ok = Math.abs(r - want) < .115; if (ok) good += dt; calm += ((ok ? 1 : 0) - calm) * Math.min(1, dt * 3); if (time > LONG) { over = true; M.sound('win'); ui.end(1200).then(() => done(S.tally([['Finish', '', 30, 30], ['On the ring', `${Math.round(good / LONG * 100)}%`, good / LONG * 76, 70]]))); } }
        // The water, falling on their head and splashing off.
        for (let i = 0; i < 26; i++) { const x = m - 104 + i * 8.2, q = (t * (1.1 + i % 5 * .14) + i * .37) % 1; k.box(i % 3 ? 'rgba(226,246,255,.5)' : 'rgba(255,255,255,.75)', x, q * 760 - 260, 6, 230); } c.globalAlpha = .28; k.box('#cfeefa', m - 108, 0, 216, 500); c.globalAlpha = 1; k.oval('#5a6672', m, 512, 130, 34); k.oval('#74828e', m, 504, 122, 28);
        const R = 62 + r * 108, Q = 62 + want * 108, cy = 380; k.glow(m, cy, 190, '190,240,255', .3 + calm * .5); k.mon(hero(g), m, 506, 190, { shadow: false, wide: 1 + (r - .5) * .1, tall: 1 + (r - .5) * .05 }); for (let i = 0; i < 9; i++) { const q = (t * 1.7 + i / 9) % 1, s = i % 2 ? 1 : -1; k.oval(`rgba(240,252,255,${1 - q})`, m + s * (30 + q * 92), 318 - Math.sin(q * 3.1) * 30 + q * 90, 7 - q * 4, 7 - q * 4); }
        c.lineWidth = 15; c.strokeStyle = 'rgba(20,40,60,.35)'; c.beginPath(); c.arc(m, cy, Q, 0, TAU); c.stroke(); c.lineWidth = 9; c.strokeStyle = '#fff'; c.beginPath(); c.arc(m, cy, Q, 0, TAU); c.stroke(); c.lineWidth = 7; c.strokeStyle = Math.abs(r - want) < .115 ? '#58e098' : '#f8a040'; c.beginPath(); c.arc(m, cy, R, 0, TAU); c.stroke();
        // Someone comes by to look.
        if (top && (next -= dt) < 0) { next = 7 + say() * 4; pass.push({ id: any([54, 16, 60, 118, 12, 39]), s: say() < .5 ? -1 : 1, t: 0, y: 150 + say() * 60 }); } for (const p of [...pass]) { p.t += dt; const x = p.s > 0 ? -80 + p.t * 130 : W + 80 - p.t * 130; if (p.t * 130 > W + 180) { pass.splice(pass.indexOf(p), 1); continue; } k.mon(g.ready({ id: p.id }), x, p.y + Math.sin(p.t * 5) * 16 + 60, 110, { flip: p.s > 0, shadow: false }); }
        meter(k, m - 110, 66, 220, time / LONG, '#f8d038'); if (top) k.text(Math.sin(ph) > 0 ? 'In' : 'Out', m, 112, 30, '#fff');
      }, { down() { down = true; }, up() { down = false; } });
      if (S.drill.test) S.drill.now = { get s() { return { r, want: .5 - .34 * Math.cos(ph), ph }; } };
    })
  };
  S.drill = (g, kind) => DRILLS[kind](g);
})();
