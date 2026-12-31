/* What the story's rides share: colors, things to build a landscape from, things to ride, and the points, moves and sparks. */
(() => {
  const S = PokemonStory, M = PokemonMinis, { KINDS } = S, { hex, mix, hold, smooth, noise, hash } = PokemonWorld;
  const C = Object.fromEntries(Object.entries({ road: '#50526a', line: '#f4f0dc', walk: '#8f8da6', lot: '#6a6884', grass: '#86b85a', grass2: '#a5c862', rice: '#8fcf6e', paddy: '#8cc4d6', dirt: '#b98f62', moss: '#5d9a58', moss2: '#74ad5c', cliff: '#a87f62', sand: '#ecd3a0', snow: '#f1f5ff', ice: '#c4dcf2', rock: '#7d86a4', wood: '#b9804a', wood2: '#8a5a34', red: '#d8402f', dark: '#2a2c3c', concrete: '#a3a2b4', white: '#f6f4ec', gold: '#f8d038' }).map(([k, v]) => [k, hex(v)]));

  /* ---------- building ---------- */
  // Everything here stands on one way through the world, given by line, high and ground.
  function builder({ line, high, ground }) {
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
      if (b.kind === 'pine') { const snow = b.snow, c = snow ? hex('#5d8a94') : hex('#3f7f58'); [[2.1, 1.5, 2.8], [1.7, 3.2, 2.5], [1.2, 4.8, 2.4]].forEach(([r, h, t], i) => { s.cone(x, y + h * k, z, r * k, t * k, c.map(v => v + i * .04), { sides: 7, a: i }); if (snow) s.cone(x, y + (h + t * .45) * k, z, r * .58 * k, t * .57 * k, C.snow, { sides: 7, a: i }); }); }
      else { const c = b.kind === 'snowy' ? [hex('#dfe9f6'), hex('#f6faff')] : [hex('#5f9a56'), hex('#79ae60')]; s.ball(x, y + 3.9 * k, z, 1.9 * k, c[0], { seed: b.z }); s.ball(x + 1.1 * k, y + 3.3 * k, z + .5, 1.35 * k, c[1], { seed: b.d }); s.ball(x - 1.1 * k, y + 3.5 * k, z - .4, 1.4 * k, c[1], { seed: b.d + 1 }); }
    }
    // Coins in a row, and along the arc a jump makes from the end of a ramp.
    return { chevrons, windows, torii, tree };
  }

  /* ---------- things that move ---------- */
  function wheel(s, x, y, z, r, w, color) { const n = 10; for (let i = 0; i < n; i++) { const a = i / n * 6.2832, b = (i + 1) / n * 6.2832, P = (q, t, k = 1) => [x + q * w / 2, y + Math.sin(t) * r * k, z + Math.cos(t) * r * k]; s.quad(P(-1, a), P(-1, b), P(1, b), P(1, a), color); for (const q of [-1, 1]) { s.tri(P(q, a), P(q, b), [x + q * w / 2, y, z], color); s.tri(P(q * 1.04, a, .55), P(q * 1.04, b, .55), [x + q * w * .54, y, z], hex('#c4ccd8')); } } }
  const bikeOf = color => s => { wheel(s, 0, .42, -.85, .42, .26, C.dark); wheel(s, 0, .42, .9, .42, .22, C.dark); s.box(0, .5, 0, .42, .42, 1.3, hex('#70788c')); s.box(0, .78, .25, .56, .34, .9, color, { taper: .85 }); s.box(0, .82, -.65, .5, .2, .7, C.dark); s.box(0, .92, -1, .46, .22, .36, color); s.box(0, .96, -1.2, .34, .12, .06, hex('#ff5048'), { glow: 1 }); s.box(0, .9, .86, .4, .44, .3, color); s.box(0, 1.02, 1.03, .28, .2, .06, hex('#fff4c0'), { glow: 1 }); s.box(0, 1.2, .62, 1.1, .08, .08, C.dark); [-1, 1].forEach(q => { s.box(q * .3, .32, -.7, .14, .14, .9, hex('#d8dee8')); s.box(q * .5, 1.18, .58, .16, .14, .2, C.dark); }); };
  const carOf = s => { [[-1, -1.5], [1, -1.5], [-1, 1.5], [1, 1.5]].forEach(([q, z]) => wheel(s, q, .45, z, .45, .34, C.dark)); s.box(0, .42, 0, 2.2, .75, 4.7, C.white); s.box(0, .44, 0, 2.26, .34, 4.74, hex('#22263c')); s.box(0, 1.17, -.2, 1.9, .72, 2.4, hex('#7cb4dc'), { taper: .82, top: C.white }); s.box(-.45, 1.9, -.2, .7, .22, .4, hex('#ff4038'), { glow: 1 }); s.box(.45, 1.9, -.2, .7, .22, .4, hex('#4080ff'), { glow: 1 }); [-1, 1].forEach(q => { s.box(q * .8, .7, -2.38, .4, .2, .06, hex('#ff5048'), { glow: 1 }); s.box(q * .8, .7, 2.38, .4, .2, .06, hex('#fff4c0'), { glow: 1 }); }); };
  const heliOf = s => { s.ball(0, 0, 0, 1.7, hex('#33508c'), { flat: .9 }); s.box(0, -.5, .9, 1.9, 1.1, 1.5, hex('#a4d4f4'), { taper: .8 }); s.box(0, .1, -3, .5, .5, 4, hex('#33508c')); s.box(0, .3, -5, .2, 1.6, .7, hex('#33508c')); s.box(0, 1.4, 0, .3, .6, .3, C.dark); [-1, 1].forEach(q => s.box(q, -1.9, 0, .16, .16, 3.4, C.dark)); };
  const bladeOf = s => { s.box(0, 0, 0, 9.4, .08, .4, hex('#4a4e60')); s.box(0, 0, 0, .4, .08, 9.4, hex('#4a4e60')); };
  const coinOf = s => { const n = 12; for (const q of [-1, 1]) for (let i = 0; i < n; i++) { const a = i / n * 6.2832, b = (i + 1) / n * 6.2832; s.tri([Math.cos(a) * .62, Math.sin(a) * .62, q * .09], [Math.cos(b) * .62, Math.sin(b) * .62, q * .09], [0, 0, q * .14], i % 2 ? hex('#ffe068') : hex('#f8c828'), .7); } };
  const fujiOf = s => { const n = 14, R = 250, P = (i, r, y) => { const a = i / n * 6.2832; return [Math.cos(a) * r, y, Math.sin(a) * r]; }; for (let i = 0; i < n; i++) { const w = i % 2 ? 1 : .94, j = i % 2 ? 78 : 92, J = i % 2 ? 92 : 78, r = y => R * (1 - y / 140) ** 1.25 + 14; s.quad(P(i, R, 0), P(i, r(j), j), P(i + 1, r(J), J), P(i + 1, R, 0), hex('#8a7cb8').map(v => v * w), 1); s.quad(P(i, r(j), j), P(i, 24, 122), P(i + 1, 24, 122), P(i + 1, r(J), J), C.white.map(v => v * (.9 + .1 * w)), 1); } };

  /* ---------- what every outing has ---------- */
  const PAY = { car: 250, cop: 200, heli: 350, jet: 200, drone: 120, bird: 60, boat: 250 };
  // b is whoever is being steered: x, y, z, v. riders are the others racing.
  S.outing = (g, world, b, { riders = [], reach = 62 } = {}) => {
    const pops = [], shots = [], bits = [], foes = [], out = { points: 0, shake: 0, beaten: 0, bar: null, more: () => [], aim: null, foes, shots, bits, shown: 0, fire: 0 };
    const pop = (text, n = 0, color = '#fff') => { out.points = Math.max(0, out.points + n); pops.unshift({ text: n ? `${text ? text + ' ' : ''}${n > 0 ? '+' : '\u2212'}${Math.abs(n)}` : text, t: 0, color }); if (pops.length > 4) pops.pop(); };
    const burst = (x, y, z, n, color, s = 9, r = .5) => { for (let i = 0; i < n && bits.length < 260; i++) bits.push({ x, y, z, vx: (Math.random() - .5) * s * 2, vy: Math.random() * s, vz: (Math.random() - .5) * s * 2 + b.v * .5, r: r * (.5 + Math.random()), t: 0, life: .5 + Math.random() * .5, color }); };
    const kindColor = k => hex(KINDS[k].color);

    /* moves */
    const targets = () => [...foes.filter(f => !f.gone), ...out.more().filter(f => !f.gone), ...riders.filter(r => !(r.out > 0))].filter(f => f.z - b.z > -4 && f.z - b.z < reach);
    // What a shot goes for: the nearest thing roughly ahead. With nothing there it flies straight on.
    const seek = () => targets().filter(o => o.z - b.z > 1 && Math.abs(o.x - b.x - Math.tan(b.yaw || 0) * (o.z - b.z)) < 7 + (o.z - b.z) * .32).sort((p, q) => p.z - q.z + (p.id ? 14 : 0) - (q.id ? 14 : 0))[0] || null;
    function attack(o = seek()) { const far = b.v * .5 + 45, to = o || { x: b.x + Math.sin(b.yaw || 0) * far, y: b.y + .6, z: b.z + Math.cos(b.yaw || 0) * far, air: true }; shots.push({ kind: out.bar.now, q: 0, x: b.x, y: b.y + 1.6, z: b.z + .8, o: to, side: Math.random() - .5 }); out.kick = .16; burst(b.x, b.y + 1.7, b.z + 1.2, 3, kindColor(out.bar.now), 3, .6); M.sound(SHOTS[out.bar.now] || 'zap'); }
    function land(s) {
      const f = s.o, c = kindColor(s.kind);
      if (f.air) return;
      burst(f.x, f.y + 1, f.z, 14, c, 9, .55);
      if (f.id) { if (f.out > 0) return; f.out = 2.4; pop(M.nameOf(f.id), 100, KINDS[s.kind].color); return; }
      const hurt = (o, n) => { o.hp -= n; o.hit = .2; if (o.hp <= 0 && !o.gone) { o.gone = .01; o.vy = 12; out.beaten++; burst(o.x, o.y + 1, o.z, 20, hex('#ffb040'), 13, .95); burst(o.x, o.y + 1, o.z, 12, hex('#fff4c0'), 9, .8); out.shake = Math.max(out.shake, .5); pop('', PAY[o.kind] || 150, '#f8d038'); M.sound('punch'); } };
      const more = 1 + g.num('p' + s.kind) * .4; hurt(f, (s.kind === 'force' ? 2 : 1.4) * more);
      if (s.kind === 'spark') foes.filter(o => o !== f && !o.gone && Math.hypot(o.x - f.x, o.z - f.z) < 12 + more * 4).forEach(o => { hurt(o, 1); for (let i = 0; i < 7; i++) bits.push({ x: f.x + (o.x - f.x) * i / 7, y: f.y + 1.5, z: f.z + (o.z - f.z) * i / 7, vx: 0, vy: 0, vz: b.v * .8, r: .7, t: 0, life: .3, color: c }); });
      if (s.kind === 'fire') f.burn = 2; if (s.kind === 'ice') f.cold = 2.2; if (s.kind === 'water') f.push = Math.sign(f.x - b.x) || 1; if (s.kind === 'mind') f.lost = 2.5;
    }
    const tapAt = (px, py) => targets().map(o => { const s = world.spot(o.x, o.y + 1, o.z); return s && [o, Math.hypot(s[0] * g.W - px, s[1] * 600 - py)]; }).filter(s => s && s[1] < 64).sort((a, c) => a[1] - c[1])[0]?.[0];


    // Moves go off by themselves at whatever is nearest.
    function auto(dt, pick = () => true, fast = 1) { if ((out.fire -= dt) > 0) return; const o = targets().filter(pick).sort((p, q) => Math.abs(p.z - b.z) + (p.id ? 40 : 0) - Math.abs(q.z - b.z) - (q.id ? 40 : 0))[0]; if (o) { attack(o); out.fire = Math.max(.4, 1 - g.num('kf') * .05) / fast; } else out.fire = .15; }
    function draw(dt, vx, vz) {
      for (const p of [...bits]) { p.t += dt; if (p.t > p.life) { bits.splice(bits.indexOf(p), 1); continue; } if (!p.soft) p.vy -= 14 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; const q = p.t / p.life; world.dot(p.x, p.y, p.z, p.r * (p.soft ? 1 + q * 1.6 : 1 - q * .6) * 1.7, p.color, (1 - q) * (p.soft ? .28 : 1)); }
      for (const s2 of [...shots]) {
        s2.q += dt * 3.9; const o = s2.o, col = kindColor(s2.kind), q0 = Math.min(1, s2.q); s2.x += vx * dt; s2.z += vz * dt; if (o.air) { o.x += vx * dt; o.z += vz * dt; }
        const at = q => [s2.x + (o.x - s2.x) * q + Math.sin(q * 3.14) * s2.side * 4, s2.y + (o.y + 1 - s2.y) * q + Math.sin(q * 3.14) * 1.4, s2.z + (o.z - s2.z) * q];
        if (s2.kind === 'spark') for (let i = 0; i < 18; i++) { const [x, y, z] = at(q0 * i / 17), w = i && i < 17 ? 1.5 : 0; world.dot(x + (Math.random() - .5) * w, y + (Math.random() - .5) * w, z, .95, i % 3 ? col : [1, 1, 1], .95); }
        else for (let i = 0; i < 13; i++) { const q = Math.max(0, q0 - i * .026), [x, y, z] = at(q), a = world.time * 22 + i * .9, w = i * .07; world.dot(x + Math.cos(a) * w, y + Math.sin(a) * w, z, 2.1 - i * .13, i < 2 ? [1, 1, 1] : col, 1 - i * .07); }
        if (s2.q >= 1) { shots.splice(shots.indexOf(s2), 1); land(s2); }
      }
    }
    // The points in the middle, and what they were for underneath.
    function score(k, dt) {
      const { c } = k, m = g.W / 2;
      out.shown += (out.points - out.shown) * Math.min(1, dt * 9); k.text(Math.round(out.shown).toLocaleString('en-US'), m, 104, 34, '#f8d038');
      pops.forEach((p, i) => { p.t += dt; c.globalAlpha = hold((1.7 - p.t) * 3, 0, 1); k.text(p.text, m, 146 + i * 34, 27 * Math.min(1, .5 + p.t * 6), p.color); c.globalAlpha = 1; }); while (pops.length && pops.at(-1).t > 1.7) pops.pop();
    }
    const rush = k => { const m = g.W / 2, t = world.time; for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283 + Math.floor(t * 20) * 1.7, r = 260 + (i * 53 % 90); k.line('rgba(255,255,255,.4)', 3, [m + Math.cos(a) * r, 300 + Math.sin(a) * r], [m + Math.cos(a) * (r + 90), 300 + Math.sin(a) * (r + 90)]); } };
    // Corners around what a shot would go for.
    function mark(k) { const o = out.aim = seek(); if (!o) return; const s = world.spot(o.x, o.y + (o.mid || 1.2), o.z); if (!s) return; const { c } = k, x = s[0] * g.W, y = s[1] * 600, r = hold(900 / s[2], 20, 74) * (1 + Math.sin(world.time * 9) * .06); c.strokeStyle = '#fff'; c.lineWidth = 5; c.lineCap = 'round'; for (const [i, j] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { c.beginPath(); c.moveTo(x + i * r, y + j * r * .5); c.lineTo(x + i * r, y + j * r); c.lineTo(x + i * r * .5, y + j * r); c.stroke(); } }
    const keep = () => { g.num('pnt', Math.min(99999, g.num('pnt') + Math.round(out.points))); };
    return Object.assign(out, { pop, burst, kindColor, targets, attack, land, tapAt, auto, draw, score, rush, keep, mark, seek });
  };
  /* ---------- the controls ---------- */
  const SHOTS = { spark: 'zap', fire: 'blaze', water: 'gush', ice: 'chime' };
  // The bike goes by itself. One thumb anywhere on the picture steers. The other one has buttons: attack, change gear, use an item.
  const AUTO = 'pokemon-gears';
  S.pad = (g, out, { gears = false, bag = null, all = false, jump = false, flick = false, quiet = false, tap = null, fire: hits = true } = {}) => {
    const { make } = M, list = S.moves(g), pad = { steer: 0, pull: 0, lift: 0, jump: 0, duck: 0, dx: 0, at: null, firing: false, from: null, still: 9, now: list[0], shift: 0, auto: true, rev: 0, gear: 1 }, el = make('div', { className: 'ride-pad' });
    const press = (b, down, up) => { b.type = 'button'; b.addEventListener('pointerdown', e => { e.preventDefault(); try { b.setPointerCapture(e.pointerId); } catch { /* fine without */ } b.classList.add('down'); down(); }); ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(n => b.addEventListener(n, () => { b.classList.remove('down'); up?.(); })); b.addEventListener('contextmenu', e => e.preventDefault()); return b; };
    out.bar = pad;
    const name = make('small'), fire = press(make('button', { className: 'ride-fire' }, 'Attack', name), () => { pad.firing = true; }, () => { pad.firing = false; }), swap = press(make('button', { className: 'ride-swap', textContent: 'Switch' }), () => { pad.now = list[(list.indexOf(pad.now) + 1) % list.length]; M.sound('tap'); paint(); });
    const paint = () => { name.textContent = KINDS[pad.now].name; fire.style.setProperty('--k', KINDS[pad.now].color); };
    paint(); if (hits) { el.append(fire); if (list.length > 1) el.append(swap); }
    if (gears) {
      try { pad.auto = localStorage.getItem(AUTO) === 'auto'; } catch { pad.auto = false; }
      const num = make('b'), word = make('small'), gear = press(make('button', { className: 'ride-gear' }, word, num), () => { if (!pad.auto) pad.shift = .3; }), way = press(make('button', { className: 'ride-swap ride-auto' }), () => { pad.auto = !pad.auto; try { localStorage.setItem(AUTO, pad.auto ? 'auto' : 'tap'); } catch { /* only for now */ } M.sound('tap'); set(); }), set = () => { way.textContent = pad.auto ? 'Automatic' : 'Manual'; word.textContent = pad.auto ? 'Auto' : 'Gear'; gear.classList.toggle('auto', pad.auto); };
      set(); el.append(gear, way);
      let was = ''; pad.dial = () => { const now = `${pad.gear}/${Math.round(pad.rev * 40)}`; if (now === was) return; was = now; num.textContent = pad.gear; gear.style.setProperty('--rev', `${Math.round(hold(pad.rev, 0, 1) * 270)}deg`); gear.classList.toggle('now', !pad.auto && pad.rev > .8 && pad.gear < 6); };
    }
    if (jump) el.append(press(make('button', { className: 'ride-gear ride-jump', textContent: 'Jump' }), () => { pad.jump = .18; }));
    if (bag) { const b = press(make('button', { className: 'ride-item' }, bag.face, bag.count), () => bag.use()); b.setAttribute('aria-label', 'Item'); bag.button = b; el.append(b); }
    g.layer.append(el); pad.el = el;
    let id = null;
    const span = () => Math.min(g.W * .16, 76);
    // A quick swipe up jumps and a quick one down ducks, also in the middle of steering.
    let track = [], ready = true, began = [0, 0, 0];
    const swipe = (x, y) => { const now = performance.now(); track = track.filter(p => now - p[2] < 180); track.push([x, y, now]); const [x0, y0] = track[0], dy = y - y0, dx = x - x0; if (!ready) { if (Math.abs(dy) < 9) ready = true; return; } if (Math.abs(dy) > 30 && Math.abs(dy) > Math.abs(dx) * 1.2) { ready = false; track = [[x, y, now]]; if (dy < 0) pad.jump = .2; else pad.duck = .7; } };
    pad.hands = {
      down(x, y, n) { if (id !== null) { const o = out.tapAt(x, y); if (o) out.attack(o); return; } id = n; track = [[x, y, performance.now()]]; ready = true; began = [x, y, performance.now()]; pad.at = [x, y]; pad.dx = 0; if (quiet) return; pad.from = [x, y, x, y]; const o = out.tapAt(x, y); if (o && !o.id) out.attack(o); },
      move(x, y, n) { if (n !== id) return; if (quiet) { pad.dx += x - pad.at[0]; pad.at = [x, y]; if (flick) swipe(x, y); return; } if (!pad.from) return; const w = span(), f = pad.from; f[2] = hold(f[2], x - w, x + w); f[3] = hold(f[3], y - w, y + w); f[0] = x; f[1] = y; const a = (x - f[2]) / w, b = (y - f[3]) / w; pad.steer = Math.abs(a) < .08 ? 0 : a; pad.lift = Math.abs(b) < .08 ? 0 : b; pad.pull = Math.abs(b) < .5 ? 0 : (b - Math.sign(b) * .5) / .5; if (flick) swipe(x, y); },
      up(x, y, n) { if (n !== id) return; id = null; pad.at = null; if (tap && performance.now() - began[2] < 320 && Math.hypot(x - began[0], y - began[1]) < 16) tap(x, y); pad.from = null; pad.steer = pad.pull = pad.lift = 0; }
    };
    const held = new Set(), KEYS = { ArrowLeft: 'l', a: 'l', ArrowRight: 'r', d: 'r', ArrowDown: 'b', s: 'b', ArrowUp: 'u', w: 'u', ' ': 'f', Shift: 'g', Enter: 'i', x: 'i' }, keys = e => { if (!el.isConnected) { removeEventListener('keydown', keys); removeEventListener('keyup', keys); return; } const n = KEYS[e.key]; if (!n || e.target.matches?.('textarea,input')) return; e.preventDefault(); const fresh = e.type === 'keydown' && !e.repeat; if (e.type === 'keydown') held.add(n); else held.delete(n); pad.steer = (held.has('r') ? 1 : 0) - (held.has('l') ? 1 : 0); pad.lift = pad.pull = held.has('b') ? 1 : held.has('u') ? -1 : 0; pad.firing = held.has('f'); if (fresh && n === 'g') { if (jump) pad.jump = .18; else if (!pad.auto) pad.shift = .3; } if (fresh && n === 'i') bag?.use(); if (held.size) pad.still = 0; };
    addEventListener('keydown', keys); addEventListener('keyup', keys);
    pad.tick = dt => { if (pad.from || pad.at) pad.still = 0; else pad.still += dt; pad.shift -= dt; pad.jump -= dt; pad.duck -= dt; bag?.tick(dt); pad.dial?.(); if (pad.firing && (out.fire -= dt) <= 0) { out.attack(); out.fire = Math.max(.2, .34 - g.num('kf') * .015); } else if (!pad.firing) out.fire = Math.min(out.fire, .05); };
    // Where the thumb is and how far it's turned.
    pad.draw = k => { const f = pad.from; if (!f) return; if (all) { const { c } = k, w = span(), X = f[2], Y = f[3]; c.globalAlpha = .32; k.oval('rgba(20,24,44,.6)', X, Y, w + 22, w + 22); for (const [i, j] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) { const r = w + 14, q = w + 2; k.poly('#fff', [X + i * r, Y + j * r], [X + i * q - j * 9, Y + j * q - i * 9], [X + i * q + j * 9, Y + j * q + i * 9]); } c.globalAlpha = .85; const x = hold(f[0], X - w, X + w), y = hold(f[1], Y - w, Y + w); k.oval('#fff', x, y, 23, 23); k.oval('#4a8cf0', x, y, 18, 18); c.globalAlpha = 1; return; } const { c } = k, w = span(), X = f[2], Y = f[3], x = hold(f[0], X - w, X + w), y = hold(f[1], Y - w, Y + w); c.globalAlpha = .5; k.round('rgba(20,24,44,.6)', X - w - 26, Y - 24, w * 2 + 52, 48, 24); for (const i of [-1, 1]) k.poly('#fff', [X + i * (w + 18), Y], [X + i * (w + 4), Y - 10], [X + i * (w + 4), Y + 10]); c.globalAlpha = .85; k.oval('#fff', x, y, 23, 23); k.oval(pad.pull > .3 ? '#ff5a48' : '#4a8cf0', x, y, 18, 18); c.globalAlpha = 1; };
    return pad;
  };

  // Round buttons for the other thumb. list: [{ at, name, key, down, up, big, color }]; at is its place, like 'a1' (from the bottom right).
  S.thumbs = (g, list, side = '') => {
    const el = M.make('div', { className: `run-pad ${side}` }), on = {}, held = new Set();
    for (const o of list) { const b = M.make('button', { className: `run-button${o.big ? ' big' : ''}`, type: 'button' }, M.make('span', { textContent: o.name }), o.small = M.make('small')); b.style.gridArea = o.at; b.style.setProperty('--c', o.color); b.addEventListener('pointerdown', e => { e.preventDefault(); try { b.setPointerCapture(e.pointerId); } catch { /* fine without */ } b.classList.add('down'); o.down?.(); }); ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(n => b.addEventListener(n, () => { if (b.classList.contains('down')) { b.classList.remove('down'); o.up?.(); } })); b.addEventListener('contextmenu', e => e.preventDefault()); on[o.name] = o; o.el = b; el.append(b); }
    const keys = e => { if (!el.isConnected) { removeEventListener('keydown', keys); removeEventListener('keyup', keys); return; } const o = list.find(o => o.key?.includes(e.key)); if (!o || e.target.matches?.('textarea,input')) return; e.preventDefault(); if (e.type === 'keydown') { if (!held.has(o)) { held.add(o); o.el.classList.add('down'); o.down?.(); } } else { held.delete(o); o.el.classList.remove('down'); o.up?.(); } };
    addEventListener('keydown', keys); addEventListener('keyup', keys); g.layer.append(el); return { el, on };
  };

  /* ---------- items ---------- */
  // Each one is a little picture, used on its button and standing in the world.
  const picture = paint => { const el = M.make('canvas', { width: 128, height: 128 }), c = el.getContext('2d'); c.lineJoin = c.lineCap = 'round'; const oval = (f, x, y, a, b = a) => { c.fillStyle = f; c.beginPath(); c.ellipse(x, y, a, b, 0, 0, 7); c.fill(); }, path = (f, line, ...p) => { c.beginPath(); p.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); if (f) { c.fillStyle = f; c.fill(); } if (line) { c.strokeStyle = line; c.lineWidth = 6; c.stroke(); } }; paint(c, oval, path); return el; };
  const ART = {
    box: (c, oval) => { const g = c.createLinearGradient(0, 0, 128, 128); ['#ff8a70', '#ffd050', '#70e0a0', '#60b0ff', '#c080ff'].forEach((s, i) => g.addColorStop(i / 4, s)); c.fillStyle = '#1c2440'; c.beginPath(); c.roundRect(4, 4, 120, 120, 26); c.fill(); c.fillStyle = g; c.beginPath(); c.roundRect(11, 11, 106, 106, 20); c.fill(); c.fillStyle = 'rgba(255,255,255,.45)'; c.beginPath(); c.roundRect(18, 17, 92, 32, 14); c.fill(); c.font = '900 84px system-ui, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = 12; c.strokeStyle = '#1c2440'; c.strokeText('?', 64, 70); c.fillStyle = '#fff'; c.fillText('?', 64, 70); },
    speed: (c, oval, path) => { path('#1c2440', '#1c2440', [30, 54], [98, 54], [98, 116], [30, 116]); path('#4a90f0', null, [33, 57], [95, 57], [95, 113], [33, 113]); path('#d8dee8', '#1c2440', [46, 30], [82, 30], [90, 54], [38, 54]); path('#d8dee8', '#1c2440', [54, 12], [74, 12], [74, 30], [54, 30]); path('#fff', null, [40, 66], [62, 85], [40, 104]); path('#fff', null, [64, 66], [88, 85], [64, 104]); },
    ball: (c, oval) => { oval('#1c2440', 64, 64, 56); c.save(); c.beginPath(); c.arc(64, 64, 50, 0, 7); c.clip(); c.fillStyle = '#f6f6fa'; c.fillRect(0, 0, 128, 128); c.fillStyle = '#e8402f'; c.fillRect(0, 0, 128, 64); c.fillStyle = '#1c2440'; c.fillRect(0, 58, 128, 13); c.restore(); oval('#1c2440', 64, 64, 19); oval('#fff', 64, 64, 12); oval('rgba(255,255,255,.55)', 44, 36, 13, 8); },
    voltorb: (c, oval) => { oval('#1c2440', 64, 64, 56); c.save(); c.beginPath(); c.arc(64, 64, 50, 0, 7); c.clip(); c.fillStyle = '#f6f6fa'; c.fillRect(0, 0, 128, 128); c.fillStyle = '#e8402f'; c.fillRect(0, 0, 128, 68); c.restore(); c.strokeStyle = '#1c2440'; c.lineWidth = 8; c.beginPath(); c.moveTo(26, 32); c.lineTo(52, 46); c.moveTo(102, 32); c.lineTo(76, 46); c.stroke(); oval('#fff', 42, 54, 11, 9); oval('#fff', 86, 54, 11, 9); oval('#1c2440', 44, 55, 4); oval('#1c2440', 84, 55, 4); },
    berry: (c, oval) => { for (const [a, r] of [[-.5, 0], [0, 6], [.5, 0]]) { c.save(); c.translate(64, 26); c.rotate(a); c.fillStyle = '#1c2440'; c.beginPath(); c.ellipse(0, 46 + r, 19, 48, 0, 0, 7); c.fill(); c.fillStyle = a ? '#f0a0c0' : '#f8bcd4'; c.beginPath(); c.ellipse(0, 46 + r, 13, 42, 0, 0, 7); c.fill(); c.fillStyle = 'rgba(255,255,255,.5)'; c.beginPath(); c.ellipse(-4, 36 + r, 3, 20, 0, 0, 7); c.fill(); c.restore(); } oval('#1c2440', 64, 22, 17, 13); oval('#58a850', 64, 21, 11, 8); },
    star: (c, oval, path) => { const p = Array.from({ length: 10 }, (_, i) => { const a = i / 10 * 6.2832 - 1.5708, r = i % 2 ? 25 : 56; return [64 + Math.cos(a) * r, 68 + Math.sin(a) * r]; }); path('#f8d038', '#1c2440', ...p); path('#fff0a0', null, ...p.map(([x, y]) => [64 + (x - 64) * .5 - 5, 68 + (y - 68) * .5 - 6])); },
    bolt: (c, oval, path) => { path('#58b878', '#1c2440', [30, 14], [98, 14], [118, 58], [64, 120], [10, 58]); path('#90dca0', null, [38, 22], [90, 22], [100, 44], [28, 44]); path('#f8e050', '#1c2440', [72, 30], [40, 72], [60, 72], [50, 104], [90, 58], [68, 58]); },
    repel: (c, oval, path) => { path('#e8c040', '#1c2440', [34, 44], [94, 44], [94, 118], [34, 118]); path('#f8e8a0', null, [40, 62], [88, 62], [88, 98], [40, 98]); path('#c8d0dc', '#1c2440', [44, 24], [84, 24], [90, 44], [38, 44]); path('#d84838', '#1c2440', [54, 8], [74, 8], [74, 24], [54, 24]); path('#d84838', null, [50, 72], [78, 72], [64, 92]); }
  }, pics = {};
  const icon = name => pics[name] ||= picture(ART[name]), stand = name => (icon(name).look ||= { art: icon(name), box: [0, 0, 192, 192] });
  const ITEMS = { speed: 'X Speed', ball: 'Pok\u00e9 Ball', voltorb: 'Voltorb', berry: 'Nanab Berry', star: 'Star Piece', bolt: 'Thunder Stone', repel: 'Repel' };
  // What you're carrying. get(place) spins through them and stops on one; the further behind, the better.
  S.bag = use => {
    const bag = { now: null, n: 0, spin: 0, face: M.make('canvas', { width: 128, height: 128 }), count: M.make('small') }, c = bag.face.getContext('2d'), show = name => { c.clearRect(0, 0, 128, 128); if (name) c.drawImage(icon(name), 0, 0); }, keys = Object.keys(ITEMS);
    const label = () => { bag.count.textContent = bag.spin > 0 || !bag.now ? '' : `${ITEMS[bag.now]}${bag.n > 1 ? ` \u00d7${bag.n}` : ''}`; bag.button?.classList.toggle('full', !!bag.now && bag.spin <= 0); };
    bag.get = place => { if (bag.now) return false; const odds = [['berry', 3], ['repel', 3], ['ball', 4], ['voltorb', 3], ['speed', 1 + place], ['bolt', place - 1], ['star', (place - 1) * 1.2]].flatMap(([k, n]) => Array(Math.round(n * 2)).fill(k)); bag.now = M.any(odds); bag.n = bag.now === 'ball' ? 3 : bag.now === 'berry' ? 2 : 1; bag.spin = .9; label(); return true; };
    bag.tick = dt => { if (bag.spin <= 0) return; bag.spin -= dt; const i = Math.floor(bag.spin * 14); if (i !== bag.last) { bag.last = i; show(keys[(i + 70) % 7]); M.sound('tick'); } if (bag.spin <= 0) { show(bag.now); label(); M.sound('good'); } };
    bag.use = () => { if (!bag.now || bag.spin > 0) return; const name = bag.now; if (--bag.n <= 0) { bag.now = null; show(null); } label(); use(name); };
    return bag;
  };
  // The sound of an engine, from how fast it turns (0-1) and whether it's pulling.
  S.motor = () => {
    let on = false, a, b, low, vol;
    const start = () => { try { if (localStorage.getItem('pokemon-song') === 'off') return; const x = PokemonSound.wake(); a = x.createOscillator(); b = x.createOscillator(); low = x.createBiquadFilter(); vol = x.createGain(); a.type = 'sawtooth'; b.type = 'square'; low.type = 'lowpass'; vol.gain.value = 0; a.connect(low); b.connect(low); low.connect(vol).connect(x.destination); a.start(); b.start(); on = x; } catch { on = false; } };
    return { set(rev, pull) { if (!on) { if (rev > .03 && on === false) { on = null; start(); } return; } const t = on.currentTime, f = 42 + rev * 118; a.frequency.setTargetAtTime(f, t, .04); b.frequency.setTargetAtTime(f / 2, t, .04); low.frequency.setTargetAtTime(260 + rev * 900 + pull * 500, t, .06); vol.gain.setTargetAtTime(.012 + pull * .016, t, .08); }, stop() { try { vol.gain.setTargetAtTime(0, on.currentTime, .05); a.stop(on.currentTime + .4); b.stop(on.currentTime + .4); } catch { /* never started */ } on = 'done'; } };
  };

  const cityCar = color => s => { [[-.95, -1.4], [.95, -1.4], [-.95, 1.4], [.95, 1.4]].forEach(([q, z]) => wheel(s, q, .42, z, .42, .3, C.dark)); s.box(0, .4, 0, 2.05, .75, 4.4, color); s.box(0, 1.15, -.2, 1.8, .7, 2.3, hex('#8cc0e0'), { taper: .8, top: color }); [-1, 1].forEach(q => { s.box(q * .72, .72, -2.23, .4, .2, .06, hex('#ff5048'), { glow: 1 }); s.box(q * .72, .72, 2.23, .4, .2, .06, hex('#fff4c0'), { glow: 1 }); }); };
  // A flatbed with a ramp down at the back. It starts at z 0, where the ramp touches the road.
  const truckOf = s => { const w = 1.65, red = hex('#d8402f'), gold = C.gold; [6, 8, 13.5].forEach(z => [-1.2, 1.2].forEach(q => wheel(s, q, .5, z, .5, .4, C.dark))); s.quad([-w, .15, 0], [-w, 2.4, 5], [w, 2.4, 5], [w, .15, 0], hex('#8a92a8')); for (let i = 0; i < 3; i++) { const z = .8 + i * 1.4, y = z * .45 + .22; s.quad([-1, y, z], [0, y + .32, z + .7], [0, y + .62, z + 1.3], [-1, y + .3, z + .6], gold, .8); s.quad([0, y + .32, z + .7], [1, y, z], [1, y + .3, z + .6], [0, y + .62, z + 1.3], gold, .8); } s.box(0, 1.5, 8.5, 3.3, .9, 7, hex('#6a7288')); s.quad([-w, 2.42, 12], [-w, 3.8, 15], [w, 3.8, 15], [w, 2.42, 12], red); s.quad([-w, 1.5, 12], [w, 1.5, 12], [w, 3.8, 15], [-w, 3.8, 15], red); s.box(0, .6, 13.6, 3, 2, 2.4, red); s.box(0, 1.4, 14.85, 2.7, 1, .1, hex('#a4d4f4')); [-1, 1].forEach(q => s.box(q * 1.3, 1.2, 1.2 + 3.8, .4, .25, .1, hex('#ff5048'), { glow: 1 })); };
  const trainOf = nose => s => { const w = hex('#f2f4f8'), blue = hex('#2f6ad0'); s.box(0, .5, 12, 3.4, 2.7, nose ? 18 : 23.6, w); s.box(0, 3.2, 12, 3, .4, nose ? 18 : 23.6, hex('#d4dae6')); s.box(0, 1.1, 12, 3.46, .5, nose ? 18 : 23.62, blue); for (let z = 4.5; z < 20; z += 2.2) s.box(0, 2, z, 3.48, .8, 1.3, hex('#ffe9a8'), { glow: 1 }); if (nose) { s.quad([-1.7, .5, 21], [-1.5, 3.4, 21], [-.6, 1.1, 27], [-.6, .5, 27], w); s.quad([1.5, 3.4, 21], [1.7, .5, 21], [.6, .5, 27], [.6, 1.1, 27], w); s.quad([-1.5, 3.4, 21], [1.5, 3.4, 21], [.6, 1.1, 27], [-.6, 1.1, 27], hex('#5a7298')); s.quad([-.6, .5, 27], [-.6, 1.1, 27], [.6, 1.1, 27], [.6, .5, 27], w); } };
  const crateOf = s => { s.box(0, 0, 0, 1.5, 1.5, 1.5, C.wood); s.box(0, .15, -.78, 1.5, .2, .06, C.wood2); s.box(0, 1.15, -.78, 1.5, .2, .06, C.wood2); }, coneOf = s => { s.box(0, 0, 0, .9, .1, .9, C.dark); s.cone(0, .1, 0, .38, 1.1, hex('#ff7028'), { sides: 8, top: .08 }); s.cone(0, .5, 0, .29, .22, C.white, { sides: 8, top: .23 }); }, barrelOf = s => { s.cone(0, 0, 0, .6, 1.3, hex('#3f8ad0'), { sides: 9, top: .6 }); s.cone(0, .5, 0, .64, .3, C.white, { sides: 9, top: .64 }); };
  const ringOf = s => { const n = 18, P = (i, r, z) => { const a = i / n * 6.2832; return [Math.cos(a) * r, Math.sin(a) * r, z]; }; for (let i = 0; i < n; i++) { const c = i % 2 ? hex('#ffe068') : hex('#f8b828'); s.quad(P(i, 4.6, -.3), P(i, 5.5, -.3), P(i + 1, 5.5, -.3), P(i + 1, 4.6, -.3), c, .75); s.quad(P(i, 4.6, -.3), P(i, 4.6, .4), P(i + 1, 4.6, .4), P(i + 1, 4.6, -.3), c.map(v => v * .8), .75); s.quad(P(i, 5.5, -.3), P(i, 5.5, .4), P(i + 1, 5.5, .4), P(i + 1, 5.5, -.3), c.map(v => v * .7), .75); } };
  const balloonOf = (a, b) => s => { const n = 12, R = [[0, 1.1], [2, 3], [5, 4.7], [8, 5], [11, 3.7], [12.8, 1.4], [13.2, 0]], P = (i, r, y) => { const q = i / n * 6.2832; return [Math.cos(q) * r, y, Math.sin(q) * r]; }; for (let j = 0; j < R.length - 1; j++) for (let i = 0; i < n; i++) s.quad(P(i, R[j][1], R[j][0]), P(i, R[j + 1][1], R[j + 1][0]), P(i + 1, R[j + 1][1], R[j + 1][0]), P(i + 1, R[j][1], R[j][0]), (j === 3 ? C.white : i % 2 ? a : b).map(v => v * (.86 + j * .04))); s.box(0, -4.4, 0, 2, 1.6, 2, C.wood); [[-.9, -.9], [.9, -.9], [.9, .9], [-.9, .9]].forEach(([x, z]) => s.box(x, -2.9, z, .1, 3.2, .1, C.dark)); };
  const chuteOf = s => { const n = 8, P = (i, q) => { const a = (i / n - .5) * 2.5; return [Math.sin(a) * 4.6, Math.cos(a) * 2.6 + 1.6, q * 1.5]; }; for (let i = 0; i < n; i++) { const c = i % 2 ? C.white : hex('#e0402f'); s.quad(P(i, -1), P(i, 1), P(i + 1, 1), P(i + 1, -1), c); s.quad(P(i, -1), P(i + 1, -1), P(i + 1, -1).map((v, k) => k === 1 ? v - .5 : v), P(i, -1).map((v, k) => k === 1 ? v - .5 : v), c.map(v => v * .8)); } for (const i of [0, 2, 6, 8]) { const p = P(i, 0); s.quad([0, -1.4, 0], [p[0], p[1], 0], [p[0] + .07, p[1], 0], [.07, -1.4, 0], C.dark); } };
  const copterOf = s => { s.box(0, -.9, .1, 2.3, 1.2, 3.4, hex('#d8402f'), { taper: 1.05 }); s.box(0, -.2, 1.5, 2.2, .9, .5, hex('#a4d4f4')); s.box(0, -.5, -2.9, .5, .5, 3.6, hex('#d8402f')); s.box(0, -.2, -4.6, .2, 1.7, .8, C.white); [-1, 1].forEach(q => { s.box(q * 1.25, .2, -.6, .14, 2.9, .14, C.dark); s.box(q * .6, 3, -.6, 1.3, .14, .14, C.dark); s.box(q * 1.1, -1.8, .2, .16, .16, 3.8, C.dark); s.box(q * 1.1, -1.7, .9, .1, .9, .1, C.dark); s.box(q * 1.1, -1.7, -.6, .1, .9, .1, C.dark); }); };
  const droneOf = s => { s.box(0, 0, 0, 1.1, .5, 1.1, hex('#3a4668')); s.box(0, .1, -.6, .5, .3, .1, hex('#ff4038'), { glow: 1 }); [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([x, z]) => { s.box(x * .8, .3, z * .8, .2, .2, .2, C.dark); s.box(x * .8, .55, z * .8, 1.1, .05, .2, hex('#a0a8bc')); }); };
  const jetOf = s => { [-1, 1].forEach(q => { s.cone(q * .42, 0, 0, .32, 1.2, hex('#c4ccd8'), { sides: 7, top: .28 }); s.cone(q * .42, 1.2, 0, .28, .4, hex('#e0402f'), { sides: 7 }); }); s.box(0, .5, 0, .6, .3, .3, C.dark); };
  S.kit = { ringOf, balloonOf, chuteOf, copterOf, droneOf, jetOf, ITEMS, stand, cityCar, truckOf, trainOf, crateOf, coneOf, barrelOf, C, builder, wheel, bikeOf, carOf, heliOf, bladeOf, coinOf, fujiOf };
})();
