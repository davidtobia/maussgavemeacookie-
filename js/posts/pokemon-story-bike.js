/* Story: the motorcycle. The speed takes care of itself. What's left is steering, choosing a way, hitting the others, and tricks.
   The roads and the land are in pokemon-story-bike-land.js. Nothing here can be lost: a fall or a hit costs points and a little time. */
(() => {
  const S = PokemonStory, M = PokemonMinis, W3 = PokemonWorld, { KINDS, wear, dog } = S, { hex, hold, place } = W3, { make } = M, say = Math.random, shuffle = M.mix;
  const { C, stand, cityCar, truckOf, trainOf, bikeOf, coinOf, fujiOf, wheel } = S.kit, old = S.scenes.bike, G = 15.5, TEAM = ['#3f8ae0', '#38b060', '#e8a820', '#b060e0', '#40c0c8'];
  // An open car, so whoever drives it can be seen and hit.
  const openCar = (color, police) => s => { for (const [q, z] of [[-1, -1.5], [1, -1.5], [-1, 1.5], [1, 1.5]]) wheel(s, q, .45, z, .45, .36, C.dark); s.box(0, .42, 0, 2.2, .5, 4.7, color); s.box(0, .9, 1.45, 2.1, .34, 1.8, color, { taper: .94 }); s.box(0, .9, -1.9, 2.1, .42, .9, color); for (const q of [-1, 1]) { s.box(q * 1, .9, -.4, .2, .34, 2.2, color); s.box(q * .75, .72, 2.37, .4, .2, .06, hex('#fff4c0'), { glow: 1 }); s.box(q * .75, .72, -2.37, .4, .2, .06, hex('#ff5048'), { glow: 1 }); } s.box(0, .92, -.4, 1.8, .06, 2, hex('#3a2a30')); s.box(0, 1.2, .62, 1.8, .55, .08, hex('#a8dcf4')); s.box(0, .95, -1.2, 1.7, .8, .3, hex('#8a3a3a')); if (police) { s.box(0, .44, 0, 2.26, .26, 4.74, hex('#22263c')); for (const q of [-1, 1]) { s.box(q, 1.2, -1.6, .12, 1.7, .12, C.dark); s.box(q * .5, 2.9, -1.6, .8, .24, .4, q < 0 ? hex('#ff4038') : hex('#4080ff'), { glow: 1 }); } s.box(0, 2.8, -1.6, 2.1, .12, .12, C.dark); } };
  const TRICKS = { back: 'Backflip', front: 'Frontflip', left: '360', right: '360', roll: 'Roll', free: 'No hands' }, LAST = { back: .78, front: .78, left: .62, right: .62, roll: .72, free: .8 };

  /* ---------- the controls ---------- */
  // Slide to steer. Tap somebody to hit them. In the air a tap or a swipe is a trick.
  function controls(g, act, bag) {
    const list = S.moves(g), pad = { steer: 0, now: list[0], list }, el = make('div', { className: 'ride-pad bike-pad' }), press = (b, down) => { b.type = 'button'; b.addEventListener('pointerdown', e => { e.preventDefault(); try { b.setPointerCapture(e.pointerId); } catch { /* fine without */ } b.classList.add('down'); down(); }); ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(n => b.addEventListener(n, () => b.classList.remove('down'))); b.addEventListener('contextmenu', e => e.preventDefault()); return b; };
    const word = make('span'), name = make('small'), fire = press(make('button', { className: 'ride-fire' }, word, name), () => act.hit()), jump = press(make('button', { className: 'ride-gear ride-jump', textContent: 'Jump' }), () => act.jump()), swap = press(make('button', { className: 'ride-swap', textContent: 'Switch' }), () => { pad.now = list[(list.indexOf(pad.now) + 1) % list.length]; M.sound('tap'); }), item = press(make('button', { className: 'ride-item' }, bag.face, bag.count), () => act.item());
    item.setAttribute('aria-label', 'Item'); bag.button = item; el.append(fire, jump, item); if (list.length > 1) el.append(swap);
    let was = ''; pad.show = (aim, close, air, wait, rail) => { const now = [aim, close, air, rail, pad.now, Math.ceil(wait * 8)].join(); if (now === was) return; was = now; word.textContent = close ? 'Punch' : 'Attack'; name.textContent = close ? '' : KINDS[pad.now].name; fire.style.setProperty('--k', close ? '#ff6a48' : KINDS[pad.now].color); fire.classList.toggle('off', !aim || wait > 0 && !close); fire.classList.toggle('near', !!close); jump.textContent = rail ? 'Grind' : air ? 'Trick' : 'Jump'; jump.classList.toggle('air', air && !rail); jump.classList.toggle('rail', !!rail); };
    if (!document.getElementById('bike-style')) document.head.append(make('style', { id: 'bike-style', textContent: '.bike-pad .ride-fire.off { opacity: .5; box-shadow: 0 0 0 2px rgb(255 255 255 / .4); } .bike-pad .ride-fire.near { box-shadow: 0 0 0 4px #fff, 0 0 26px #ff8a60; animation: bike-near .35s ease-in-out infinite alternate; } .bike-pad .ride-jump.air { background: var(--gloss), #c050d8; box-shadow: 0 0 0 4px #fff, 0 0 26px #ff90ff; } .bike-pad .ride-jump.rail { background: var(--gloss), #e0a010; box-shadow: 0 0 0 4px #fff, 0 0 30px #ffe050; animation: bike-near .35s ease-in-out infinite alternate; } .bike-pad .ride-item:not(.full) { visibility: hidden; } @keyframes bike-near { to { transform: scale(1.07); } }' }));
    g.layer.append(el); pad.el = el;
    let id = null, from = null, began = null, trail = [], ready = true; const span = () => hold(g.W * .17, 42, 84);
    pad.hands = {
      down(x, y, n) { const o = act.at(x, y); if (o) { act.hit(o); if (id !== null) return; } else if (id !== null) { act.tap(); return; } id = n; from = x; began = [x, y, performance.now(), !!o]; trail = [[x, y, began[2]]]; ready = true; },
      move(x, y, n) { if (n !== id) return; const w = span(), now = performance.now(); from = hold(from, x - w, x + w); const a = (x - from) / w; pad.steer = Math.abs(a) < .09 ? 0 : a; trail = trail.filter(p => now - p[2] < 170); trail.push([x, y, now]); const dy = y - trail[0][1], dx = x - trail[0][0]; if (!ready) { if (Math.abs(dy) < 8) ready = true; } else if (Math.abs(dy) > 27 && Math.abs(dy) > Math.abs(dx) * 1.4) { ready = false; began[3] = true; trail = [[x, y, now]]; act.flick(dy < 0 ? 'up' : 'down'); } },
      up(x, y, n) { if (n !== id) return; id = null; pad.steer = 0; if (!began[3] && performance.now() - began[2] < 330 && Math.hypot(x - began[0], y - began[1]) < 14) act.tap(); }
    };
    const held = new Set(), KEYS = { ArrowLeft: 'l', a: 'l', ArrowRight: 'r', d: 'r', ArrowUp: 'u', w: 'u', ArrowDown: 'b', s: 'b', ' ': 'f', x: 'f', Enter: 'i', c: 'i', Shift: 's' }, keys = e => { if (!el.isConnected) { removeEventListener('keydown', keys); removeEventListener('keyup', keys); return; } const n = KEYS[e.key]; if (!n || e.target.matches?.('textarea,input')) return; e.preventDefault(); const fresh = e.type === 'keydown' && !e.repeat; if (e.type === 'keydown') held.add(n); else held.delete(n); if ('lr'.includes(n)) pad.steer = (held.has('r') ? .9 : 0) - (held.has('l') ? .9 : 0); if (fresh) ({ u: () => act.flick('up'), b: () => act.flick('down'), f: () => act.hit(), i: () => act.item(), s: () => swap.isConnected && (pad.now = list[(list.indexOf(pad.now) + 1) % list.length]) })[n]?.(); };
    addEventListener('keydown', keys); addEventListener('keyup', keys);
    return pad;
  }
  S.how.bike = { goal: 'Win the race. Pick your own way.', rows: [['sides', 'Slide to steer', '← →', 'Steer'], ['up', 'Swipe up to jump', '↑', 'Jump'], ['tap', 'Tap a rival to attack', 'Space', 'Attack'], [['button', 'Grind', '#e0a010'], 'Tap Grind next to a rail', '↑', 'Grind next to a rail'], ['tap', 'Tap in the air for tricks', '↑ ↓', 'Tricks in the air']] };

  /* ---------- the ride ---------- */
  async function ride(g) {
    const L = S.bikeLand(), { at, near, main, by, sAt, rails, dark } = L, world = W3.open(g.root, L.plan);
    if (!world) return old.run(g);
    g.unflag('byski', 'byboat', 'bytrain', 'bybike'); g.flag('bybike'); g.see = true; dark.now = 0;
    const motor = S.motor(); g.leave = () => { motor.stop(); world.close(); };
    const made = f => world.model(f), model = { me: made(bikeOf(hex('#e0402f'))), cop: made(bikeOf(hex('#f0f2f8'))), jeep: made(openCar(C.white, true)), coin: made(coinOf), fuji: made(fujiOf), truck: made(truckOf), wagon: made(trainOf(false)), nose: made(trainOf(true)), traffic: ['#e8e8ee', '#3f7ac8', '#e0b030', '#4fa870', '#b05a90'].map(c => made(cityCar(hex(c)))), ice: made(s => { s.box(0, 0, 0, 2.6, 3.6, 3.4, hex('#b8f0ff'), { glow: .5, taper: .85 }); }) }, theirs = TEAM.map((c, i) => made(i % 2 ? openCar(hex(c)) : bikeOf(hex(c))));
    const start = at(main, sAt(main, 8)), b = { x: start.x, y: start.y, z: start.z, v: 0, vy: 0, yaw: 0, dir: 0, air: 0, turn: 0, lean: 0, pitch: 0, squash: 0, boost: 0, safe: 0, slope: 0, drift: 0, charge: 0, hard: 0, star: 0, shield: 0, out: 0, rail: null, trick: null, done: [], next: null, cool: 0, punch: null, stuck: 0, streak: 0, last: -9, near: null, leap: null, on: main, s: sAt(main, 8), d: 0 };
    const pool = shuffle([...new Set([...g.deck.who, 6, 9, 59, 94, 68])].filter(id => id !== g.hero)).slice(0, 5), riders = pool.map((id, i) => ({ id, i, rider: true, car: i % 2 === 1, p: main, s: b.s + 9 + i * 6, d: [-3.4, 3.2, -2.6, 3.8, 0][i], to: [-3.4, 3.2, -2.6, 3.8, 0][i], v: 0, base: 39 + i * .9, x: 0, y: 12, z: 0, hp: 2, out: 0, hit: 0, item: 0, wait: 3 + say() * 5, cold: 0, ball: 0, took: new Set() }));
    const cops = [], cars = [], shots = [], thrown = [], drops = [], bolts = [], found = new Set(), coins = L.coins.map(q => ({ ...q })), boxes = L.boxes.map(q => ({ ...q, got: 0 })), movers = [{ id: 'main', z: 236, d: -3.4, v: 24 }, { id: 'main', z: 1120, d: 3.4, v: 24 }, { id: 'main', z: 2226, d: 3.4, v: 24 }].map(m => ({ p: by[m.id], s: sAt(by[m.id], m.z), d: m.d, v: m.v, w: 3.4, long: 15, h: q => q < 5 ? .15 + q * .45 : q > 12 ? 2.42 + (q - 12) * .46 : 2.42 })), train = { p: by.track, s: 30, d: 0, v: 0, w: 3.8, long: 120, h: () => 3.6, train: true }, rolling = [...movers, train];
    let playing = false, over = false, count = '', cam = null, cx = 0, wide = 1.3, done = 0, aim = null, nextCop = 420, nextCar = 90, tricks = 0, hits = 0, t_ = 0, shout = '', shoutAt = 0, flying = null, flash = 0;
    const tag = make('span', { className: 'yen' }); g.tools = [tag];
    const out = S.outing(g, world, b, {}), { pop, burst, bits } = out, bag = S.bag(use); out.bar = { now: 'force' };
    const signs = L.signs.map(o => ({ ...o, look: signOf(o) })), grindSign = railSign();
    const pad = controls(g, { at: tapAt, hit: strike, tap() { if (b.air > 0 && !b.rail) trick(); else strike(null, true); }, jump() { if (b.near) leap(); else if (b.air > 0 && !b.rail) trick(); else hop(); }, flick(way) { if (b.air > 0 && !b.rail) trick(way === 'up' ? 'back' : 'front'); else if (way === 'up') hop(); }, item() { if (playing && !over) bag.use(); } }, bag);
    const bend = (a, c) => { let d = (c - a) % 6.2832; if (d > 3.1416) d -= 6.2832; if (d < -3.1416) d += 6.2832; return d; }, puff = o => { if (bits.length < 300) bits.push({ x: b.x, y: b.y + .3, z: b.z, vx: 0, vy: 1, vz: 0, r: .5, t: 0, life: .5, color: [1, 1, 1], ...o }); }, others = () => [...riders.filter(o => !(o.out > 0 || o.ball > 0)), ...cops.filter(o => !o.gone)], far = o => Math.hypot(o.x - b.x, o.y - b.y, o.z - b.z), ahead = o => (o.x - b.x) * Math.sin(b.dir) + (o.z - b.z) * Math.cos(b.dir), beside = o => (o.x - b.x) * Math.cos(b.dir) - (o.z - b.z) * Math.sin(b.dir);
    const reach = 4.9 + g.num('ks') * .12, isClose = o => far(o) < reach + 1.4 && Math.abs(o.y - b.y) < 3;

    function floor(x, z, y) { const f = L.floor(x, z, y); for (const m of rolling) { if (Math.abs(at(m.p, m.s).z - z) > 140 || m.train && z < 655) continue; const n = near(m.p, x, z); if (!n) continue; const q = n.s - m.s; if (q < 0 || q > m.long || Math.abs(n.d - m.d) > m.w / 2 + .3) continue; const t = n.y + m.h(q); if (t <= y && t > f.y) { f.y = t; f.what = m; f.on = n; } } return f; }
    const limit = (p, s, v) => { let k = 0; for (let q = 4; q < 16 + v; q += 6) { const i = at(p, s + q).i; k = Math.max(k, p.bend[i]); } return hold(Math.sqrt(27 / Math.max(k, .008)), 25, 43); };
    // The road being followed. At a split it's the one the bike points at.
    function follow() {
      let best = null, low = 1e9; const fx = b.x + Math.sin(b.dir) * 13, fz = b.z + Math.cos(b.dir) * 13;
      for (const p of L.paths) { if (b.z < p.z0 - 6 || b.z > p.z1 + 6) continue; const n = near(p, b.x, b.z); if (!n || n.s > p.long - 9 || Math.abs(n.d) > p.half + 26 || Math.abs(n.y - b.y) > (b.air > 0 ? 40 : 15)) continue; if (p.tubeAt(n.z) && !L.tube(b.x, b.z, b.y)) continue; const f = near(p, fx, fz); if (!f) continue; const score = Math.max(0, Math.abs(f.d) - p.half * .45) + Math.abs(n.d) * .25 + Math.abs(bend(b.dir, f.yaw)) * 9 + Math.abs(n.y - b.y) * .5 - (p === b.on ? 2.5 : 0); if (score < low) { low = score; best = n; } }
      const n = b.force && b.air > 0 && near(b.force, b.x, b.z) || best || near(main, b.x, b.z); if (n) { b.on = n.p; b.s = n.s; b.d = n.d; b.ny = n.y; }
      return n;
    }
    const placeOf = () => [b, ...riders].sort((p, q) => q.z - p.z).indexOf(b) + 1;
    const lose = n => { if (out.points > 0) pop('', -Math.min(out.points, n), '#ff8078'); };
    const safe = () => { if (b.star > 0) return true; if (b.shield > 0) { b.shield = 0; b.safe = 1; burst(b.x, b.y + 1.2, b.z, 24, hex('#ffe070'), 10, .7); M.sound('clunk'); return true; } return b.safe > 0 || over; };
    function crash(side, soft) { if (safe()) return; b.safe = 1.2; b.v *= soft ? .8 : .5; if (b.rail) leave(); b.dir += side * .22; b.yaw = b.dir; b.leap = null; b.drift = b.charge = 0; out.shake = 1; M.sound('punch'); burst(b.x, b.y + 1, b.z, 14, C.gold, 9); lose(25); }
    function slip() { if (safe()) return; b.out = .9; b.safe = 2; b.drift = 0; out.shake = .8; M.sound('bad'); lose(25); }
    // Back on the closest road, a little further on.
    function back() { const p = b.on.tube && !L.tube(b.x, b.z, b.y) ? main : b.on, n = near(p, b.x, b.z) || near(main, b.x, b.z); let s = n.s + 8; while (at(n.p, s).gap && s < n.p.long) s += 5; s += 4; const q = at(n.p, s); flying = { t: 0, from: [b.x, b.y, b.z], to: [q.x, q.y, q.z], yaw: q.yaw }; b.rail = b.trick = b.leap = null; b.done = []; b.on = n.p; lose(50); M.sound('bad'); }

    /* tricks and jumps */
    function hop() { if (!playing || over) return; if (b.rail) { leave(7); return; } if (b.leap) return; if (b.near) { leap(); return; } if (b.air > 0) return; b.vy = Math.max(0, hold(b.slope * b.v, -4, 15)) + 7.4; b.air = .001; b.squash = .2; M.sound('jump'); puff({ r: 1, soft: true }); }
    function trick(kind) { if (!playing || over) return; if (b.trick) { b.next = kind || 'any'; return; } if (!kind || kind === 'any') kind = Math.abs(pad.steer) > .45 ? pad.steer < 0 ? 'left' : 'right' : ['back', 'roll', 'free', 'front'].find(k => !b.done.includes(k)) || M.any(['back', 'roll', 'free']); b.trick = { kind, t: 0 }; M.sound('flick'); }
    function tick(dt) { if (!b.trick) return; b.trick.t += dt / LAST[b.trick.kind]; if (b.trick.t < 1) return; const k = b.trick.kind, n = b.done.push(k); tricks++; pop(TRICKS[k] + (n > 1 ? ` \u00d7${n}` : ''), b.done.indexOf(k) < n - 1 ? 40 : 100 * n, '#f8d038'); M.sound('coin'); b.trick = null; if (b.next) { const q = b.next; b.next = null; trick(q); } }
    function landed(vy, t) { b.squash = Math.min(.45, -vy * .022); burst(b.x, b.y + .3, b.z, 12, [.95, .9, .82], 6, .7); out.shake = Math.max(out.shake, Math.min(.6, -vy * .025)); M.sound('clunk'); if (b.trick && b.trick.t > .2 && b.trick.t < .78) { b.v *= .6; b.out = .35; pop('Too late', 0, '#ff8078'); M.sound('bad'); } else if (b.trick && b.trick.t >= .78) { b.trick.t = 1; tick(0); } if (b.done.length) { b.boost = Math.max(b.boost, .6 + b.done.length * .35); M.sound('win'); } else if (t > 1.1) pop('Jump', Math.round(t * 50), '#8cdcff'); b.trick = b.next = null; b.done = []; }

    /* grinding */
    const path = r => r.loop ? 'Loop' : 'Grind';
    // A rail close enough to get on, and where on it the bike would come down.
    function railBy() {
      if (!playing || over || b.rail || b.leap || flying || b.out > 0) return null; let best = null, low = 1e9;
      for (const r of rails) { if (r.loop || b.z < r.z0 - 24 || b.z > r.z1 || r === b.left && b.since < 1.2) continue; for (let i = 1; i < r.P.length - 5; i++) { const [x, y, z] = r.P[i], f = (x - b.x) * Math.sin(b.dir) + (z - b.z) * Math.cos(b.dir), s = (x - b.x) * Math.cos(b.dir) - (z - b.z) * Math.sin(b.dir); if (f < 5 || f > 22 || Math.abs(s) > 3 + f * .55 || y - b.y > (r.low ? 4.5 : 8) || b.y - y > 16) continue; const q = r.P[i + 1]; if (Math.abs(bend(b.dir, Math.atan2(q[0] - x, q[2] - z))) > 1) continue; const score = Math.abs(f - 12) + Math.abs(s); if (score < low) { low = score; best = { r, i }; } } }
      return best;
    }
    // Straight onto it, wherever the thumb is.
    function leap() { const { r, i } = b.near, p = r.P[i], D = Math.hypot(p[0] - b.x, p[2] - b.z); b.leap = { r, i, t: 0, T: hold(D / Math.max(b.v, 20), .22, .55), from: [b.x, b.y, b.z], yaw: Math.atan2(r.P[i + 1][0] - p[0], r.P[i + 1][2] - p[2]) }; b.near = null; b.drift = 0; b.trick = b.next = null; b.done = []; b.squash = .2; M.sound('jump'); }
    function leaping(dt) { const o = b.leap, p = o.r.P[o.i], q = Math.min(1, (o.t += dt) / o.T); [b.x, b.z] = [o.from[0] + (p[0] - o.from[0]) * q, o.from[2] + (p[2] - o.from[2]) * q]; b.y = o.from[1] + (p[1] + .1 - o.from[1]) * q + Math.sin(q * 3.1416) * 1.8; b.yaw = b.dir += bend(b.dir, o.yaw) * Math.min(1, dt * 12); b.air = .001; b.vy = 0; if (q >= 1) { b.leap = null; mount(o.r, o.i); } }
    function mount(r, i) { b.rail = { r, s: r.L[i], n: 0 }; b.trick = b.next = null; b.done = []; b.air = 0; b.v = Math.max(b.v, r.loop ? 42 : 34); M.sound('clunk'); burst(b.x, b.y, b.z, 14, hex('#ffe060'), 8, .5); if (r.find) discover(r.find, r.secret); }
    function snap() { for (const r of rails) { if (b.z < r.z0 || b.z > r.z1 || r === b.left && b.since < 1.2) continue; const low = b.air > 0 && b.vy < 4; for (let i = 0; i < r.P.length - 3; i++) { const p = r.P[i], first = i < 4 && !r.low; if (!first && !low && !r.low) continue; const w = first && !r.low ? r.loop ? 2.3 : 3.4 : r.low ? 1.5 : 2.6, dy = b.y - p[1]; if (Math.abs(p[2] - b.z) > 2.6 || Math.abs(p[0] - b.x) > w || dy > (first ? 5 : 2) || dy < (first ? -2.6 : -1.5)) continue; const q = r.P[i + 1], yaw = Math.atan2(q[0] - p[0], q[2] - p[2]); if (Math.abs(bend(b.dir, yaw)) > 1) continue; if (b.done.length) b.boost = .5; mount(r, i); return; } } }
    function leave(up = 0) { const { r, s, n } = b.rail, q = L.on(r, s), l = Math.hypot(q.dx, q.dz) || 1; b.left = r; b.since = 0; b.rail = null; b.air = .001; b.vy = hold(q.dy / l * b.v, -6, 14) + up; b.yaw = b.dir = Math.atan2(q.dx, q.dz); b.pitch = 0; if (n > .25) pop(path(r), r.loop ? 250 : Math.round(n * 90), '#ffb040'); if (r.loop) { b.boost = 1; b.air = 0; M.sound('win'); } }
    function grind(dt) { const R = b.rail; R.n += dt; b.v += ((R.r.loop ? 42 : 40) - b.v) * Math.min(1, dt * 2); R.s += b.v * dt; if (R.s >= R.r.long - .5) { R.s = R.r.long - .6; leave(R.r.id === 'lift' ? 3 : R.r.low ? 6 : 0); b.boost = Math.max(b.boost, .8); return; } const q = L.on(R.r, R.s), l = Math.hypot(q.dx, q.dz); b.x = q.x; b.y = q.y + .1; b.z = q.z; if (R.r.loop) { const u = (R.s / R.r.long * R.r.P.length - 4) / 31; R.a = hold(u, 0, 1) * 6.2832; } else { b.yaw = b.dir = Math.atan2(q.dx, q.dz); b.slope = q.dy / (l || 1); R.a = null; for (let i = 0; i < 3; i++) puff({ x: q.x, y: q.y, z: q.z, vx: (say() - .5) * 8, vy: 2 + say() * 5, vz: -4, r: .4, life: .4, color: hex(i ? '#ffd050' : '#ffffff') }); } if (Math.floor(R.n * 9) !== Math.floor((R.n - dt) * 9)) { out.points += 5; M.sound('tick'); } }
    function discover(name, secret) { if (found.has(name)) return; found.add(name); const n = [...found].filter(k => secrets.has(k)).length; pop(name, secret ? 500 : 100, secret ? '#ff9cf0' : '#7df0a0'); if (secret) { flash = 2.6; flashed = `Secret ${n} of ${secrets.size}`; M.sound('crown'); } else M.sound('good'); }
    const secrets = new Set([...L.paths, ...rails].filter(p => p.secret).map(p => p.find)); let flashed = '';

    /* ---------- hitting ---------- */
    function tapAt(px, py) { if (!playing || over) return null; return others().map(o => { const s = world.spot(o.x, o.y + 1.6, o.z); return s && ahead(o) > -6 && [o, Math.hypot(s[0] * g.W - px, s[1] * 600 - py), s[2]]; }).filter(s => s && s[1] < hold(900 / s[2], 44, 110) * (b.air > 0 ? .55 : 1)).sort((p, q) => p[1] - q[1])[0]?.[0] || null; }
    const seek = () => others().filter(o => isClose(o) || ahead(o) > 2 && ahead(o) < 80 && Math.abs(beside(o)) < 7 + ahead(o) * .45 && Math.abs(o.y - b.y) < 16).sort((p, q) => far(p) - far(q))[0] || null;
    function strike(o, loose) {
      if (!playing || over || b.out > 0) return; o ||= seek(); if (!o) { if (!loose) M.sound('tick'); return; }
      if (isClose(o)) { if (b.punch) return; b.punch = { t: 0, o, side: Math.sign(beside(o)) || 1 }; M.sound('flick'); return; }
      if (b.cool > 0) { if (['ball', 'voltorb'].includes(bag.now) && bag.spin <= 0) bag.use(o); return; }
      b.cool = Math.max(.55, 1.25 - g.num('kf') * .07); shots.push({ kind: pad.now, o, q: 0, x: b.x, y: b.y + 1.7, z: b.z, side: say() - .5 }); out.kick = .16; burst(b.x, b.y + 1.7, b.z + 1, 4, hex(KINDS[pad.now].color), 3, .6); M.sound({ spark: 'zap', fire: 'blaze', water: 'gush', ice: 'chime' }[pad.now] || 'zap');
    }
    // What a hit does. Every kind of move looks different on them.
    function hurt(o, kind, n = 1) {
      if (o.out > 0 || o.ball > 0 || o.gone) return; const color = hex(KINDS[kind]?.color || '#fff4c0'); o.hp -= n; o.hit = .2; o.how = kind; burst(o.x, o.y + 1.4, o.z, kind === 'punch' ? 12 : 20, color, 9, .7);
      if (kind === 'water') o.push = (Math.sign(beside(o)) || 1) * 12; if (kind === 'ice') o.cold = 2.4; if (kind === 'punch') o.push = (Math.sign(beside(o)) || 1) * 6;
      if (kind === 'spark') others().filter(q => q !== o && Math.hypot(q.x - o.x, q.z - o.z) < 16).forEach(q => { bolts.push({ a: o, b: q, t: 0 }); q.hp -= 1; q.hit = .2; if (q.hp <= 0) fall(q, 'spark'); });
      if (o.hp > 0) { o.v *= .72; pop('', 50, '#fff'); return; } fall(o, kind);
    }
    // Every one knocked off pays and pushes the bike on. Quickly after each other they're worth more.
    function reward(name, n) { b.streak = t_ - b.last < 6 ? Math.min(5, b.streak + 1) : 1; b.last = t_; pop(name + (b.streak > 1 ? ` \u00d7${b.streak}` : ''), n * b.streak, '#f8d038'); b.boost = Math.max(b.boost, 1 + b.streak * .25); M.sound('crown'); shout = b.streak > 1 ? `Boost \u00d7${b.streak}` : 'Boost'; shoutAt = 1; }
    function fall(o, how) { hits++; o.how = how; out.shake = Math.max(out.shake, .5); burst(o.x, o.y + 1, o.z, 24, hex('#ffb040'), 12, .9); M.sound('punch'); if (o.rider) { o.out = 3.2; o.vy = how === 'mind' ? 5 : 8; if (!over) reward(M.nameOf(o.id), 150); } else { o.gone = .01; o.vy = 12; if (!over) reward('Police', 200); } }
    function fists(dt) { const p = b.punch; if (!p) return; const was = p.t; p.t += dt; if (was < .1 && p.t >= .1 && far(p.o) < reach + 3.4) { hurt(p.o, 'punch', g.num('ks') > 4 ? 2 : 1); M.sound('punch'); out.shake = Math.max(out.shake, .35); p.hit = true; p.word = M.any(['Pow', 'Bam', 'Wham']); } if (p.t > .36) b.punch = null; }

    /* ---------- items ---------- */
    const boom = (x, y, z) => { burst(x, y + 1, z, 34, hex('#ffb040'), 16, 1.5); burst(x, y + 1, z, 18, hex('#fff4c0'), 11, 1); out.shake = Math.max(out.shake, .8); M.sound('boom'); };
    function use(name, o = aim || seek()) {
      if (over) return; M.sound('flick');
      if (name === 'speed') { b.boost = 2.4; M.sound('crown'); } if (name === 'star') { b.star = 6.5; M.sound('crown'); } if (name === 'repel') { b.shield = 14; M.sound('good'); }
      if (name === 'ball' || name === 'voltorb') thrown.push({ what: name, by: b, to: o, x: b.x, y: b.y + 1.7, z: b.z, t: 0, a: b.dir, v: b.v + 44 });
      if (name === 'berry') drops.push({ x: b.x - Math.sin(b.dir) * 3, y: b.y, z: b.z - Math.cos(b.dir) * 3, by: b, t: 0 });
      if (name === 'bolt') { others().filter(q => far(q) < 170).forEach(q => { bolts.push({ b: q, t: 0 }); fall(q, 'spark'); }); flash = Math.max(flash, 0); out.shake = 1; M.sound('zap'); }
    }
    function items(dt, t) {
      for (const o of boxes) { if (o.got > 0) { o.got -= dt; continue; } const D = Math.hypot(o.x - b.x, o.z - b.z); if (D > 150) continue; if (D < 2.7 && Math.abs(o.y - b.y) < 3.4) { o.got = 4; burst(o.x, o.y + 1.4, o.z, 16, hex('#ffe070'), 9, .7); M.sound('coin'); if (!bag.get(placeOf())) out.points += 20; continue; } for (const r of riders) if (!r.item && !(r.out > 0) && Math.hypot(o.x - r.x, o.z - r.z) < 2.4) { o.got = 3; r.item = 2 + say() * 4; } world.mon(stand('box'), o.x, o.y + .7 + Math.sin(t * 3 + o.z) * .16, o.z, 1.9, { wide: .72 + Math.abs(Math.sin(t * 2.4 + o.x)) * .28 }); world.shadow(o.x, o.y, o.z, 1); }
      for (const r of riders) if (r.item && !(r.out > 0) && (r.item -= dt) <= 0) { r.item = 0; const gap = b.z - r.z; if (gap > 3 && gap < 70 && say() < .6 && Math.abs(r.y - b.y) < 12) { thrown.push({ what: 'ball', by: r, to: b, x: r.x, y: r.y + 1.6, z: r.z, t: 0, a: 0, v: b.v + 27 }); M.sound('bad'); } else if (gap < -4 && gap > -90) drops.push({ x: r.x, y: r.y, z: r.z - 2, by: r, t: 0 }); else r.rush = 2; }
      for (const o of [...thrown]) {
        o.t += dt; const q = o.to, mine = o.by === b, end = () => thrown.splice(thrown.indexOf(o), 1); if (q && !q.gone && !(q.out > 0) && (mine || o.t < 1.1)) { const X = q.x - o.x, Z = q.z - o.z, D = Math.hypot(X, Z) || .1, step = Math.min(D, o.v * dt); o.x += X / D * step; o.z += Z / D * step; o.y += (q.y + 1.2 - o.y) * Math.min(1, dt * 7); o.a = Math.atan2(X, Z); if (D < 2.3 && Math.abs(q.y - o.y) < 4) { end(); if (q === b) slip(); else if (o.what === 'voltorb') { boom(o.x, o.y, o.z); others().filter(r => Math.hypot(r.x - o.x, r.z - o.z) < 14).forEach(r => fall(r, 'fire')); } else catchIt(q); continue; } }
        else { o.x += Math.sin(o.a) * o.v * dt; o.z += Math.cos(o.a) * o.v * dt; o.y = Math.max(floor(o.x, o.z, o.y + 2).y + .7, o.y - dt * 7); }
        world.mon(stand(o.what), o.x, o.y - .6, o.z, 1.3, { lean: o.t * 14 }); puff({ x: o.x, y: o.y, z: o.z, vy: 0, r: .5, life: .3, color: mine ? [1, 1, 1] : hex('#ff6050') }); if (o.t > 2.6) { if (o.what === 'voltorb') boom(o.x, o.y, o.z); end(); }
      }
      for (const o of [...drops]) { o.t += dt; if (o.z < b.z - 110 || o.t > 30) { drops.splice(drops.indexOf(o), 1); continue; } world.mon(stand('berry'), o.x, o.y, o.z, 1.5); world.shadow(o.x, o.y, o.z, .9); const hit = [b, ...others()].find(q => (q !== o.by || o.t > 1.5) && Math.hypot(q.x - o.x, q.z - o.z) < 1.9 && Math.abs(q.y - o.y) < 1.5); if (hit) { drops.splice(drops.indexOf(o), 1); burst(o.x, o.y + .5, o.z, 10, hex('#f8bcd4'), 7, .6); if (hit === b) slip(); else if (o.by === b) fall(hit, 'punch'); else if (hit.rider) { hit.out = 2; hit.how = 'punch'; hit.vy = 5; } } }
      for (const o of [...bolts]) { o.t += dt; const e = o.b; for (let i = 0; i < 22; i++) { const q = i / 21; if (o.a) world.dot(o.a.x + (e.x - o.a.x) * q + (say() - .5) * 1.4, o.a.y + 1.5 + (e.y - o.a.y) * q + (say() - .5) * 1.4, o.a.z + (e.z - o.a.z) * q, 1.1, hex('#ffe85a'), 1 - o.t * 2); else world.dot(e.x + (say() - .5) * 1.4, e.y + i * 1.5, e.z + (say() - .5), 1.6, i % 3 ? hex('#ffe85a') : [1, 1, 1], 1 - o.t * 2); } if (o.t > .45) bolts.splice(bolts.indexOf(o), 1); }
      if (b.star > 0) { b.star -= dt; for (let i = 0; i < 3; i++) puff({ x: b.x + (say() - .5) * 2, y: b.y + say() * 2.6, z: b.z + (say() - .5) * 2, vy: 2, r: .55, color: hex(['#ffe050', '#ff80b0', '#70e0ff', '#a0ff90'][Math.floor(say() * 4)]) }); }
      if (b.shield > 0) { b.shield -= dt; for (let i = 0; i < 20; i++) { const a = i / 20 * 6.283 + t * 3; world.dot(b.x + Math.cos(a) * 1.9, b.y + 1.3 + Math.sin(a * 2 + t) * .7, b.z + Math.sin(a) * 1.9, .27, hex('#ffe070'), b.shield < 3 ? .5 + Math.sin(t * 16) * .4 : .9); } }
      // Moves in flight.
      for (const s of [...shots]) { s.q += dt * 3.4; const o = s.o, q0 = Math.min(1, s.q), col = hex(KINDS[s.kind].color), X = Math.sin(b.dir) * b.v * dt * .9, Z = Math.cos(b.dir) * b.v * dt * .9; s.x += X; s.z += Z; const P = q => [s.x + (o.x - s.x) * q + Math.sin(q * 3.14) * s.side * 4, s.y + (o.y + 1.2 - s.y) * q + Math.sin(q * 3.14) * 1.4, s.z + (o.z - s.z) * q]; for (let i = 0; i < 18; i++) { if (s.kind === 'spark') { const [x, y, z] = P(q0 * i / 17), w = i && i < 17 ? 1.5 : 0; world.dot(x + (say() - .5) * w, y + (say() - .5) * w, z, .95, i % 3 ? col : [1, 1, 1], .95); } else { const [x, y, z] = P(Math.max(0, q0 - i * .024)), a = world.time * 22 + i * .9, w = s.kind === 'mind' ? .8 : i * .07; world.dot(x + Math.cos(a) * w, y + Math.sin(a) * w, z, (s.kind === 'force' ? 2.8 : 2.1) - i * .11, i < 2 ? [1, 1, 1] : col, 1 - i * .05); } } if (s.q >= 1) { shots.splice(shots.indexOf(s), 1); hurt(o, s.kind, 2); } }
    }
    function catchIt(o) { burst(o.x, o.y + 1, o.z, 18, hex('#ff8070'), 8, .8); M.sound('clunk'); hits++; if (o.rider) { o.ball = 2.8; reward(M.nameOf(o.id), 150); } else { cops.splice(cops.indexOf(o), 1); reward('Police', 200); } }

    /* ---------- riding ---------- */
    function drive(dt) {
      for (const k of ['safe', 'boost', 'out', 'cool']) b[k] -= dt; b.since = (b.since || 0) + dt; fists(dt); tick(dt);
      if (flying) { const f = flying, q = Math.min(1, (f.t += dt) / .9), e = q * q * (3 - 2 * q); [b.x, b.z] = [f.from[0] + (f.to[0] - f.from[0]) * e, f.from[2] + (f.to[2] - f.from[2]) * e]; b.y = f.from[1] + (f.to[1] - f.from[1]) * e + Math.sin(q * 3.14) * 6; b.yaw = b.dir += bend(b.dir, f.yaw) * Math.min(1, dt * 6); if (q >= 1) { flying = null; b.v = 24; b.vy = 0; b.air = 0; b.slope = 0; b.safe = 1.6; b.stuck = 0; } return; }
      if (b.leap) { leaping(dt); follow(); gather(dt); return; }
      if (b.rail) { grind(dt); follow(); gather(dt); return; }
      const n = follow(), air = b.air > 0, steer = b.out > 0 ? 0 : pad.steer, fast = b.boost > 0 || b.star > 0, off = !air && Math.abs(b.d) > b.on.half + .5, look = at(b.on, b.s + 5 + b.v * .32, hold(b.d, -b.on.half + 1.5, b.on.half - 1.5) * .9), road = Math.atan2(look.x - b.x, look.z - b.z), want = Math.abs(bend(b.dir, road)) < 1.9 ? road : look.yaw;
      // How fast: slower into a bend, slower beside the road, and nothing to hold.
      const top = b.out > 0 ? 16 : fast ? b.boost > 0 ? 60 : 54 : off ? 33 : limit(b.on, b.s, b.v) * (b.drift ? .97 : 1);
      if (!air) { b.v += hold((top - b.v) * (b.v > top ? 1.5 : 2.2), b.out > 0 ? -60 : -24, (fast ? 46 : 21) * hold(1.25 - b.v / 62, .25, 1)) * dt; b.v -= Math.sin(Math.atan(b.slope)) * 6 * dt; }
      b.v = Math.max(3, b.v);
      b.turn += (Math.sign(steer) * Math.abs(steer) ** 1.3 - b.turn) * Math.min(1, dt * 12); b.hard = Math.abs(steer) > .74 ? b.hard + dt : 0;
      if (!air && !b.drift && b.v > 20 && b.hard > .34) { b.drift = Math.sign(steer); b.charge = 0; M.sound('flick'); }
      if (b.drift && (Math.abs(steer) < .3 || Math.sign(steer) !== b.drift || air)) { if (b.charge > .6 && !air) { const k = b.charge > 1.4 ? 2 : 1; b.boost = k * .6; pop('Drift', 60 * k, k > 1 ? '#ffb040' : '#8cdcff'); M.sound('coin'); } b.drift = 0; } if (b.drift) b.charge += dt * Math.abs(steer);
      b.yaw += b.turn * (air ? .75 : b.drift ? 2.25 : 1.75 - b.v * .007) * Math.min(1, b.v / 7) * dt;
      // Hands off, the bike leans the way the road goes, but not enough for a real corner.
      b.yaw += bend(b.yaw, want) * Math.min(1, dt * (Math.abs(steer) < .1 ? air ? 1.5 : 2.1 : .35));
      const swing = bend(look.yaw, b.yaw); if (Math.abs(swing) > 1.35) b.yaw = look.yaw + Math.sign(swing) * 1.35;
      b.dir += bend(b.dir, b.yaw) * Math.min(1, dt * (air ? 2.4 : b.drift ? 2.8 : b.on.kind === 'ice' || b.z > 2660 && b.on === main ? 6 : 11));

      let nx = b.x + Math.sin(b.dir) * b.v * dt, nz = b.z + Math.cos(b.dir) * b.v * dt;
      const wall = world.wall(nx, nz, b.y); if (wall?.o.kind) { crash(wall.side, true); wall.o.gone = true; setTimeout(() => { wall.o.gone = false; }, 900); }
      else if (wall) { const o = wall.o, l = b.x < o.d - o.w / 2 || b.x > o.d + o.w / 2; if (l) { nx = b.x; b.dir += bend(b.dir, 0) * Math.min(1, dt * 14); } else { nz = b.z; b.dir += bend(b.dir, (nx > o.d ? 1 : -1) * 1.45) * Math.min(1, dt * 14); } b.yaw = b.dir; b.v *= 1 - dt * 2.5; b.stuck += dt * 2; if (say() < dt * 30) burst(b.x, b.y + .8, b.z, 1, C.gold, 5, .4); }
      // Railings, and the walls inside a hill.
      const inn = L.tube(nx, nz, b.y), p = n && near(n.p, nx, nz), fence = inn ? inn.p.half - .2 : p && Math.abs(b.y - p.y) < 1.1 && (p.p === main && (p.p.airAt(nz) || nz > 1745 && nz < 1905) || p.p === by.track && p.p.airAt(nz) && !(nz > 790 && nz < 905)) ? p.p.half - .5 : 0, e = inn || p;
      if (fence && Math.abs(e.d) > fence && Math.abs(e.d) < fence + 2.5) { const k = e.d - Math.sign(e.d) * fence, a = e.yaw; nx -= Math.cos(a) * k; nz += Math.sin(a) * k; b.dir += bend(b.dir, a) * Math.min(1, dt * 9); b.yaw += bend(b.yaw, a) * Math.min(1, dt * 9); if (say() < .4) burst(b.x + Math.cos(a) * Math.sign(e.d) * .7, b.y + .7, b.z, 1, C.gold, 5, .4); }
      // The side of a truck, or somehow inside the train.
      for (const m of rolling) { if (Math.abs(at(m.p, m.s + m.long / 2).z - nz) > m.long) continue; const c = near(m.p, nx, nz), u = c && c.s - m.s; if (!c || u < 1 || u > m.long || Math.abs(c.d - m.d) > m.w / 2 + .4) continue; const top_ = c.y + m.h(u); if (b.y > top_ - 1.25 || b.y < c.y - 1.5) continue; if (m.train) { b.y = top_ + .1; b.vy = 7; b.air = .001; M.sound('jump'); } else { const k = Math.sign(c.d - m.d) * (m.w / 2 + .5) - (c.d - m.d); nx += Math.cos(c.yaw) * k; nz -= Math.sin(c.yaw) * k; if (say() < .4) burst(b.x, b.y + .7, b.z, 1, C.gold, 5, .4); } }
      const f = floor(nx, nz, b.y + 1.25), rise = f.y - b.y, fly_ = b.air > 0;
      if (rise > Math.max(1.15, b.v * dt * 1.9) && !f.what) { b.v *= 1 - dt * 5; b.stuck += dt * 1.6; b.yaw += bend(b.yaw, want) * Math.min(1, dt * 8); b.dir = b.yaw; if (air) { b.x -= Math.sin(b.dir) * dt; b.y += b.vy * dt; b.vy -= G * dt; } } else { b.x = nx; b.z = nz; b.stuck = Math.max(0, b.stuck - dt * .7); under(f, dt, fly_); }
      if (b.stuck > 1.1 || b.y < -14) { back(); return; }
      if (b.y < .1 && f.y < .05 && b.on.kind !== 'bed') { burst(b.x, .5, b.z, 40, hex('#d8f0ff'), 12, .9); M.sound('splash'); back(); return; }
      snap(); gather(dt);
      // Dust, smoke and flames.
      const bx = b.x - Math.sin(b.yaw) * 1.1, bz = b.z - Math.cos(b.yaw) * 1.1, vx = Math.sin(b.dir) * b.v, vz = Math.cos(b.dir) * b.v, kind = b.on.kind, wet = kind === 'bed' && b.y < 2, soil = kind === 'dirt' || kind === 'sand' || off;
      if (b.drift && !air) { for (let i = 0; i < 2; i++) puff({ x: bx, z: bz, vx: vx * .3 + (say() - .5) * 3, vy: 1.4, vz: vz * .3, r: .8 + say() * .6, life: .6, soft: true, color: b.z > 2660 ? [1, 1, 1] : [.9, .88, .94] }); if (b.charge > .6) puff({ x: bx, z: bz, vx: vx * .7 + (say() - .5) * 6, vy: 3 + say() * 3, vz: vz * .7, r: .45, life: .35, color: b.charge > 1.4 ? hex('#ff9030') : hex('#58c8ff') }); }
      else if (!air && say() < dt * (wet ? 90 : soil ? 46 : 20)) puff({ x: bx, z: bz, vx: vx * .35 + (say() - .5) * (wet ? 9 : 2), vy: wet ? 4 + say() * 3 : 1.4, vz: vz * .35, r: wet ? .5 : .4 + say() * .5, life: .5, soft: !wet, color: wet ? hex('#c8ecff') : b.z > 2660 ? [1, 1, 1] : soil ? [.82, .7, .5] : [.86, .84, .9] });
      if (fast) for (let i = 0; i < 2; i++) puff({ x: bx - Math.sin(b.dir) * .5 + (say() - .5) * .5, y: b.y + .35, z: bz - Math.cos(b.dir) * .5, vx: vx * .72, vy: .2, vz: vz * .72, r: .42, life: .2, color: hex(b.star > 0 ? say() < .5 ? '#ffe050' : '#70e0ff' : say() < .5 ? '#ffb040' : '#ff7030') });
    }
    function under(f, dt, air) {
      if (!air) {
        const drop = b.y - f.y; if (drop > .3 + b.v * dt * .4) { b.air = .001; b.vy = hold(b.slope * b.v * 1.06, -3, 19); b.force = b.under?.to ? by[b.under.to] : null; if (at(b.on, b.s + 6).gap || at(b.on, b.s).gap) b.v = Math.max(b.v, 41); if (b.vy > 3) { M.sound('jump'); } }
        else { b.slope += ((f.y - b.y) / Math.max(.004, b.v * dt) - b.slope) * Math.min(1, dt * 16); b.slope = hold(b.slope, -1, .75); b.y = f.y; b.under = f.what; if (f.on && f.on.p.find && !found.has(f.on.p.find) && f.on.s > 24 && f.on.s < f.on.p.long * .8 && f.on.z > (f.on.p.at || 0) && !f.what?.train && Math.abs(near(main, b.x, b.z)?.d ?? 99) > 12) discover(f.on.p.find, f.on.p.secret); if (f.what?.train) discover('Train'); }
      }
      if (b.air > 0) { b.air += dt; b.vy -= G * dt; b.y += b.vy * dt; if (b.y <= f.y) { const t = b.air, vy = b.vy; b.y = f.y; b.air = 0; b.slope = 0; landed(vy, t); } }
    }
    function gather() {
      const inn = L.tube(b.x, b.z, b.y + 1); b.inn = inn; for (const q of coins) if (!q.got && Math.abs(q.z - b.z) < 4 && Math.hypot(q.x - b.x, (q.y - b.y - .9) * .8, q.z - b.z) < 3) { q.got = true; out.points += 10; M.sound('coin'); burst(q.x, q.y, q.z, 4, C.gold, 5, .35); }
      for (const q of L.gates) { if (q.hit === b) continue; q.at ||= at(q.p, q.s); if (Math.hypot(q.at.x - b.x, q.at.z - b.z) < 4.6 && Math.abs(q.at.y - b.y) < 7) { q.hit = b; b.boost = Math.max(b.boost, .9); M.sound('good'); out.points += 20; } }
    }

    /* ---------- the others ---------- */
    function rivals(dt, t) {
      for (const r of riders) {
        r.hit -= dt; r.rush = (r.rush || 0) - dt; const gap = r.z - b.z; if (r.out > 0) { r.out -= dt; if (r.out <= 0) { r.hp = 2; r.how = null; } } if (r.ball > 0) r.ball -= dt; if (r.cold > 0) r.cold -= dt;
        // Turning off where the road splits.
        if (r.p === main) for (const f of L.forks) if (r.s > f.s && r.s < f.s + 12 && !r.took.has(f.id)) { r.took.add(f.id); if (say() < (f.id === 'drop' ? .3 : .42)) { const n = near(f.p, r.x, r.z); if (n && n.s < 60) { r.p = f.p; r.s = n.s; r.d = n.d; r.to = (say() - .5) * f.p.w * .5; } } }
        if (r.p !== main && r.s > r.p.long - 3) { const n = near(main, r.x, r.z); r.p = main; r.s = n.s; r.d = n.d; r.to = (say() - .5) * 7; }
        const want = !playing ? 0 : r.ball > 0 || r.cold > 0 ? 0 : r.out > 0 ? 11 : Math.min(limit(r.p, r.s, r.v) * (.95 + r.i * .027), hold(r.base - gap * .13, 20, 50)) + (r.rush > 0 ? 12 : 0);
        r.v += (want - r.v) * Math.min(1, dt * (r.ball > 0 || r.cold > 0 ? 6 : 1.6)); r.s += r.v * dt;
        // Next to the player they come closer for a swing.
        const same = r.p === b.on && Math.abs(r.s - b.s) < 13, side = Math.sign(r.d - b.d) || 1; r.wait -= dt; let to = r.to + Math.sin(t * .6 + r.i * 2) * 1.2; if (same && !(r.out > 0)) { to = b.d + side * (r.wait < 1 ? 2.3 : 3.6); if (r.wait < .7 && r.wait > .0) r.warn = true; else r.warn = false; if (r.wait < 0) { r.wait = 4 + say() * 4; r.swing = .3; if (isClose(r) && b.air <= 0 && !b.rail) crash(-side, true); } } else { r.warn = false; r.wait = Math.max(r.wait, 1.4); }
        r.swing = (r.swing || 0) - dt; if (r.push) { r.d += r.push * dt; r.push *= 1 - dt * 3; } to = hold(to, -r.p.half + 1.2, r.p.half - 1.2); r.d += hold(to - r.d, -6 * dt, 6 * dt);
        const q = at(r.p, r.s, r.d); r.x = q.x; r.z = q.z; r.yaw = q.yaw; r.slope = q.slope; let y = q.y;
        if (q.gap) { if (!r.jump) { let i = q.i; const a = r.p.L[q.i]; while (r.p.gap[i]) i++; r.jump = [a, r.p.L[i], at(r.p, a - .5).y, r.p.Y[i]]; } const [a, e, y0, y1] = r.jump, u = hold((r.s - a) / (e - a), 0, 1); y = y0 + (y1 - y0) * u + (e - a) * .42 * u * (1 - u); } else r.jump = null;
        if (r.out > 0) { r.vy -= G * dt; r.hop = Math.max(0, (r.hop || 0) + r.vy * dt); } else r.hop = 0; r.y = y + (r.how === 'mind' && r.out > .8 ? 3 + Math.sin(t * 3) : r.hop);
        // Shoulder to shoulder.
        if (!(r.out > 0) && playing && !over && !b.rail && Math.abs(r.y - b.y) < 1.8 && far(r) < 2.1) { if (b.star > 0 || b.boost > .2) fall(r, 'force'); else { const s = Math.sign(beside(r)) || 1; b.x -= Math.cos(b.dir) * s * 4 * dt; b.z += Math.sin(b.dir) * s * 4 * dt; r.push = s * 5; if (say() < .3) burst((r.x + b.x) / 2, b.y + 1, (r.z + b.z) / 2, 2, C.gold, 5, .4); } } else if (!(r.out > 0) && b.air > .3 && b.vy < 0 && b.y > r.y + .8 && b.y < r.y + 3.4 && Math.hypot(r.x - b.x, r.z - b.z) < 2.3) { b.vy = 10; fall(r, 'force'); }
      }
      for (const m of movers) if (at(m.p, m.s).z - b.z < 130) m.go = true, m.s += m.v * dt * (m.go ? 1 : 0);
      if (b.z > 640 && playing) { const n = near(by.track, b.x, b.z) || { s: 0 }; train.v = b.z > 1335 ? 62 : hold(b.v + (n.s + 2 - (train.s + 50)) * .5, 16, 74); train.s += train.v * dt; }
      // Traffic, both ways, in the city and on the bridge.
      if (playing && b.z > nextCar) { nextCar = b.z + 46 + say() * 40; const z = b.z + 210; if (z < 1250 && z > 250 || z > 2200 && z < 2560) { const side = say() < .5 ? -1 : 1; cars.push({ s: sAt(main, z), d: side * 3.5, v: side < 0 ? -13 : 18, c: Math.floor(say() * 5), turn: 0 }); } }
      for (const o of [...cars]) { if (o.gone) { o.gone += dt; o.vy -= 22 * dt; o.y += o.vy * dt; o.z += b.v * .5 * dt; o.x += o.go * dt; o.turn += dt * 8; if (o.gone > 1.6) cars.splice(cars.indexOf(o), 1); continue; } o.s += o.v * dt; const q = at(main, o.s, o.d); o.x = q.x; o.y = q.y; o.z = q.z; o.yaw = q.yaw + (o.v < 0 ? Math.PI : 0); if (q.gap || o.z < b.z - 60 || o.z < 20) { cars.splice(cars.indexOf(o), 1); continue; } if (playing && !b.rail && Math.hypot(o.x - b.x, o.z - b.z) < 2.5 && b.y < o.y + 2.2 && b.y > o.y - 1) { if (b.y > o.y + .9 && b.air > 0) { b.vy = 11; b.y = o.y + 2.3; pop('Bounce', 60, '#8cdcff'); M.sound('jump'); } else if (b.star > 0 || b.boost > 0) { o.gone = .01; o.vy = 13; o.go = (Math.sign(o.x - b.x) || 1) * 9; burst(o.x, o.y + 1, o.z, 18, C.gold, 12, .9); pop('Smash', 80, '#ffb040'); out.shake = .7; M.sound('punch'); } else crash(-Math.sign(beside(o)) || 1, true); } }
      // Police, one or two at a time. They come from behind on the road you're on.
      if (playing && !over && b.z > nextCop && b.z < 3100 && cops.length < 2 && !b.rail && b.air <= 0) { nextCop = b.z + 260 + say() * 140; cops.push({ police: true, jeep: say() < .5, hp: 2, p: b.on, s: Math.max(0, b.s - 18), d: 0, side: say() < .5 ? -1 : 1, v: b.v + 10, wait: 3.4, who: Math.floor(say() * 8), hit: 0, turn: 0, x: b.x, y: b.y, z: b.z - 18, lost: 0 }); M.sound('bad'); }
      for (const o of [...cops]) {
        o.hit -= dt; if (o.cold > 0) o.cold -= dt; if (o.gone) { o.gone += dt; o.vy -= 20 * dt; o.y += o.vy * dt; o.z += b.v * .55 * dt; o.turn += dt * 9; if (o.gone > 1.5) cops.splice(cops.indexOf(o), 1); continue; }
        if (o.p !== b.on) { const n = near(b.on, o.x, o.z); if (n && Math.abs(n.d) < b.on.half + 8 && Math.abs(n.y - o.y) < 6) { o.p = b.on; o.s = n.s; o.d = n.d; } else o.lost += dt; } else o.lost = 0;
        o.wait -= dt; const ram = o.wait < 0; if (o.wait < -1.3) { o.wait = 4 + say() * 3; o.side *= -1; } o.warn = o.wait < .7 && o.wait > -1;
        const gap = b.s - o.s, want = o.p === b.on ? hold(b.v + (gap + (o.cold > 0 ? -40 : 2)) * 1.1, 4, 58) : 34; o.v += (want - o.v) * Math.min(1, dt * 3); o.s += o.v * dt; if (o.push) { o.d += o.push * dt; o.push *= 1 - dt * 3; } const to = hold(b.d + o.side * (ram ? .4 : 4.2), -o.p.half + 1, o.p.half - 1); o.d += hold(to - o.d, -8 * dt, 8 * dt);
        const q = at(o.p, o.s, o.d); o.x = q.x; o.z = q.z; o.yaw = q.yaw; if (q.gap) { o.vy = (o.vy || 5) - G * dt; o.y = Math.max(q.y - 2, o.y + o.vy * dt); } else { o.vy = 5; o.y = Math.max(q.y, o.y - 14 * dt); }
        if (playing && !b.rail && Math.hypot(o.x - b.x, o.z - b.z) < (o.jeep ? 2.3 : 1.9)) { if (b.air > 0 && b.y > o.y + 1) { b.vy = 11; fall(o, 'force'); } else if (b.star > 0 || b.boost > .2) fall(o, 'force'); else if (Math.abs(b.y - o.y) < 1.5) { crash(-Math.sign(beside(o)) || 1, true); o.wait = 4; } }
        if (o.lost > 3 || b.z - o.z > 90) cops.splice(cops.indexOf(o), 1);
      }
      wild(dt, t); items(dt, t);
    }

    /* wild ones on the way */
    const EVENTS = [{ what: 'flock', id: 16, p: 'main', z: 128 }, { what: 'stand', id: 88, p: 'pipe', z: 480, d: -2, tall: 3.4, bounce: 9 }, { what: 'herd', id: 128, p: 'main', z: 1000 }, { what: 'stand', id: 143, p: 'main', z: 1172, d: 2.6, tall: 7.5, bounce: 17 }, { what: 'fly', id: 41, p: 'track', z: 1520, n: 9 }, { what: 'stand', id: 95, p: 'track', z: 1700, d: 3, tall: 7, bounce: 0 }, { what: 'soak', id: 56, p: 'falls', z: 1622 }, { what: 'flock', id: 163, p: 'drop', z: 1780 }, { what: 'leap', id: 130, p: 'beach', z: 2290 }, { what: 'leap', id: 130, p: 'beach', z: 2420 }, { what: 'swim', id: 131, p: 'main', z: 2380 }, { what: 'leap', id: 321, p: 'main', z: 2460, wide: 46 }, { what: 'herd', id: 86, p: 'ice', z: 2930 }, { what: 'glide', id: 144, p: 'main', z: 3205 }].map(e => { const p = by[e.p], s = sAt(p, e.z); g.ready({ id: e.id }); return { ...e, p, s, q: at(p, s, e.d || 0), t: 0, n: e.n || 8, list: null }; });
    g.ready({ id: 54 }); g.ready({ id: 79 });
    function wild(dt, t) {
      for (const e of EVENTS) {
        const D = Math.hypot(e.q.x - b.x, e.q.z - b.z), go = { flock: 34, fly: 60, herd: 80, leap: 95, glide: 46 }[e.what] || 170; if (!e.t && D > go || e.over) continue; if (b.z > e.q.z + 110) { e.over = true; continue; } e.t += dt; const look = g.ready({ id: e.id }), q = e.t, a = e.q.yaw, X = (d, f = 0) => e.q.x + Math.cos(a) * d + Math.sin(a) * f, Z = (d, f = 0) => e.q.z - Math.sin(a) * d + Math.cos(a) * f;
        if (e.what === 'flock' || e.what === 'fly') { e.list ||= Array.from({ length: e.n }, (_, i) => ({ d: (i - e.n / 2) * 1.5 + say(), f: say() * 9, s: say() < .5 ? -1 : 1, v: 5 + say() * 6 })); if (q < 5) for (const o of e.list) world.mon(look, X(o.d + o.s * o.v * q * (e.what === 'fly' ? .25 : .8), o.f + q * (e.what === 'fly' ? -9 : 13)), e.q.y + (e.what === 'fly' ? 4 + Math.sin(t * 6 + o.v) : Math.max(0, q - .15) * o.v * 1.3), Z(o.d, o.f + q * (e.what === 'fly' ? -9 : 13)), 1.6, { flip: o.s > 0, squash: 1 + Math.sin(t * 28 + o.v) * .12 }); }
        if (e.what === 'herd') { e.list ||= Array.from({ length: 6 }, (_, i) => ({ d: -24 - i * 5, f: (i % 3) * 5 })); for (const o of e.list) { o.d += 10 * dt; const x = X(o.d, o.f), z = Z(o.d, o.f), y = L.floor(x, z, e.q.y + 6).y; world.mon(look, x, y + Math.abs(Math.sin(t * 11 + o.f)) * .5, z, 2.9, { flip: true, lean: Math.sin(t * 11 + o.f) * .1 }); world.shadow(x, y, z, 1.7); if (playing && Math.hypot(x - b.x, z - b.z) < 1.9 && Math.abs(b.y - y) < 2.2) { if (b.air > 0) { b.vy = 9; M.sound('jump'); } else crash(1, true); } } }
        if (e.what === 'stand') { const s = 1 + Math.sin(t * 1.8) * .03 - (e.hit > 0 ? e.hit : 0); e.hit = Math.max(0, (e.hit || 0) - dt * 1.4); world.mon(look, e.q.x, e.q.y - .1, e.q.z, e.tall, { squash: s, wide: 2 - s }); world.shadow(e.q.x, e.q.y, e.q.z, e.tall * .55); if (playing && !b.rail && D < e.tall * .36 && b.y < e.q.y + e.tall * .7 && b.safe <= 0) { if (e.bounce) { b.y = Math.max(b.y, e.q.y + 1); b.vy = e.bounce; b.air = .001; e.hit = .45; b.safe = 1; pop('Bounce', 100, '#8cdcff'); M.sound('jump'); } else crash(-1, true); } }
        if (e.what === 'soak') for (let i = 0; i < 4; i++) { const x = X(-11 + Math.cos(i * 1.6) * 3.4, Math.sin(i * 1.6) * 3.4), z = Z(-11 + Math.cos(i * 1.6) * 3.4, Math.sin(i * 1.6) * 3.4); world.mon(g.ready({ id: [56, 54, 79, 56][i] }), x, e.q.y - .2 + Math.sin(t * 2 + i) * .1, z, 2.2, { flip: i % 2 }); if (say() < dt * 8) puff({ x, y: e.q.y + .6, z, vy: 2, r: 1.1, life: 1.2, soft: true }); }
        if (e.what === 'swim') { const x = X(-26, Math.sin(t * .2) * 20), z = Z(-26, t * 3 % 60 - 20), y = Math.max(0, world.wave(x, z)); world.mon(look, x, y - .6, z, 7); }
        if (e.what === 'leap') { const s = hold(q / 2.6, 0, 1), up = Math.sin(s * 3.1416), c = Math.cos(s * 3.1416), W = e.wide || 30, x = X(W * c * (e.wide ? 1 : .8) + (e.wide ? 0 : 0)), z = Z(W * c * .8), y = -6 + up * (e.q.y + (e.wide ? 40 : 15)); if (s >= 1) { e.over = true; M.sound('splash'); } if (q - dt <= 0) M.sound('splash'); world.mon(look, x, y, z, e.wide ? 22 : 13, { lean: c * .8, flip: false }); for (let i = 0; i < 2; i++) puff({ x: x + (say() - .5) * 8, y: y + 2 + say() * 5, z, vx: (say() - .5) * 4, r: .9, life: .8, color: hex('#c8ecff') }); if (s < .12 || s > .88) burst(x, .5, z, 4, hex('#e0f4ff'), 14, 1.6); }
        if (e.what === 'glide') { const z = b.z + 24 - q * 1.2, x = b.x + 13 - q * 5; world.mon(look, x, b.y + 7 + Math.sin(t * 2) * 1.4, z, 10, { squash: 1 + Math.sin(t * 7) * .06 }); for (let i = 0; i < 2; i++) puff({ x: x + (say() - .5) * 8, y: b.y + 8 + say() * 4, z, vy: -1, vz: b.v * .5, r: .5, life: 1, color: hex('#d8f4ff') }); if (q > 5) e.over = true; }
      }
    }

    /* ---------- drawing ---------- */
    function show(k, dt, t) {
      const air = b.air > 0, hero = g.ready({ id: g.hero, ...wear(g) }), T = b.trick, u = T ? T.t * T.t * (3 - 2 * T.t) * 6.2832 : 0, flip = (T?.kind === 'back' ? -u : T?.kind === 'front' ? u : 0) + (b.rail?.a ? -b.rail.a : 0), spin = (T?.kind === 'left' ? -u : T?.kind === 'right' ? u : 0) + (b.out > 0 ? b.out * 14 : 0), roll = T?.kind === 'roll' ? u : 0, free = T?.kind === 'free' ? Math.sin(T.t * 3.1416) : 0, P = b.punch, lunge = P ? Math.sin(Math.min(1, P.t / .3) * 3.1416) * P.side : 0;
      b.lean += (b.turn * Math.min(1, b.v / 13) * (b.drift ? .8 : .62) + lunge * .22 - b.lean) * Math.min(1, dt * 9); b.pitch += ((b.rail?.a != null ? 0 : air ? hold(-b.vy * .03, -.5, .4) : -Math.atan(b.slope)) - b.pitch) * Math.min(1, dt * 11); b.squash = Math.max(0, b.squash - dt * 1.8);
      const yaw = b.yaw + spin, blink = b.safe > 0 && b.safe < 1.5 && Math.sin(t * 36) > .3, cf = Math.cos(flip), cr = Math.cos(roll), mid = 1.1 * (1 - cf * cr), upx = Math.sin(flip), rx = Math.cos(b.yaw), rz = -Math.sin(b.yaw);
      if (!blink && S.still !== true) { const y = b.y + (air || b.rail ? 0 : Math.sin(t * 34) * .025) + (b.rail?.a != null ? 0 : mid), side = Math.sin(b.lean) * 1.3 + Math.sin(roll) * 1.1 + lunge * 1.1, tall = 2.2, hy = .72 * cf * cr + free * 1.5; world.add(model.me, place(b.x, y, b.z, yaw, b.pitch + flip, -b.lean - roll, 1.15), b.star > 0 ? [1.2 + Math.sin(t * 9) * .7, 1.2 + Math.sin(t * 9 + 2) * .7, 1.2 + Math.sin(t * 9 + 4) * .7] : null); world.mon(hero, b.x + rx * side + Math.sin(b.yaw) * upx * .7, y + hy, b.z + rz * side + Math.cos(b.yaw) * upx * .7, tall, { flip: Math.cos(spin) < 0, lean: b.lean * 1.15 + roll + bend(b.dir, b.yaw) * .3 + lunge * .5 + free * 1.1, squash: (1 - b.squash) * (Math.abs(cf) < .2 ? .2 * Math.sign(cf || 1) : cf), wide: 1 + b.squash * .5, front: .75 }); }
      if (P?.hit && P.t < .34) { const o = P.o, a = world.spot((o.x + b.x) / 2, b.y + 2.2, (o.z + b.z) / 2); P.at = a; for (let i = 0; i < 8; i++) { const q = i / 8 * 6.283, r = .5 + P.t * 5; world.dot(o.x + Math.cos(q) * r, o.y + 1.6 + Math.sin(q) * r, o.z, .7, i % 2 ? hex('#ffe060') : [1, 1, 1], 1 - P.t * 2.4); } }
      const low = floor(b.x, b.z, b.y + .5).y; world.shadow(b.x, Math.max(0, low), b.z, 1.7 - Math.min(1, (b.y - low) * .05), 1 - Math.min(.65, (b.y - low) * .04));
      for (const r of riders) { const D = Math.hypot(r.x - b.x, r.z - b.z); if (D > 260) continue; if (r.ball > 0) { world.mon(stand('ball'), r.x, r.y, r.z, 1.9, { lean: Math.sin(t * 13) * .4 * (Math.sin(t * 3) > 0 ? 1 : 0) }); world.shadow(r.x, r.y, r.z, 1.2); continue; } seen(r, theirs[r.i], g.ready({ id: r.id }), r.car, t); }
      for (const o of cops) seen(o, o.jeep ? model.jeep : model.cop, g.ready(dog(g, o.who)), o.jeep, t);
      for (const m of movers) { const a = at(m.p, m.s, m.d), e = at(m.p, m.s + 15, m.d); if (Math.hypot(a.x - b.x, a.z - b.z) < 260) { world.add(model.truck, place(a.x, a.y, a.z, Math.atan2(e.x - a.x, e.z - a.z), -Math.atan2(e.y - a.y, 15))); world.shadow((a.x + e.x) / 2, (a.y + e.y) / 2, (a.z + e.z) / 2, 5); } }
      if (b.z > 560 && b.z < 1900) for (let i = 0; i < 5; i++) { const s = train.s + i * 24; if (s + 24 > train.p.long) continue; const a = at(train.p, s), e = at(train.p, s + 24); if (Math.hypot(a.x - b.x, a.z - b.z) < 330) world.add(i === 4 ? model.nose : model.wagon, place(a.x, a.y, a.z, Math.atan2(e.x - a.x, e.z - a.z), -Math.atan2(e.y - a.y, 24))); }
      for (const o of cars) if (Math.hypot(o.x - b.x, o.z - b.z) < 260) { world.add(model.traffic[o.c], place(o.x, o.y, o.z, o.yaw || 0, o.turn * .8, o.turn)); if (!o.gone) world.shadow(o.x, o.y, o.z, 2.6); }
      for (const q of coins) if (!q.got && Math.abs(q.z - b.z - 60) < 90 && Math.abs(q.x - b.x) < 130) world.add(model.coin, place(q.x, q.y + Math.sin(t * 3 + q.z) * .12, q.z, t * 3 + q.z * .1));
      for (const o of signs) if (Math.abs(o.z - b.z - 60) < 130 && ahead(o) > 4) { world.mon(o.look, o.x, o.y, o.z, 6.4); }
      for (const r of rails) if (r.low && b.rail?.r !== r) { const [x, y, z] = r.P[3]; if (Math.hypot(x - b.x, z - b.z) < 120 && (x - b.x) * Math.sin(b.dir) + (z - b.z) * Math.cos(b.dir) > 2) world.mon(grindSign, x, y + 1.3 + Math.sin(t * 6) * .35, z, 4.6); }
      if (b.near && !b.leap) for (let i = 0; i < 12; i++) { const p = b.near.r.P[Math.min(b.near.r.P.length - 1, b.near.i + i)]; world.dot(p[0], p[1] + .25, p[2], .5 + Math.sin(t * 14 - i) * .2, hex('#fff6c0'), .9); }
      out.draw(dt, Math.sin(b.dir) * b.v, Math.cos(b.dir) * b.v);

      // The camera stays behind and a bit above. It drops back at speed and lifts when there's air below.
      const tall = g.W < 600, fast = b.star > 0 || b.boost > 0, loop = b.rail?.a != null, want = (tall ? 8 : 7.4) + b.v * .035 + (fast ? 1 : 0) + Math.min(3, b.air * 1.4) + (loop ? 7 : 0); cx += bend(cx, over ? b.dir + done * .9 : b.dir + b.turn * .07) * Math.min(1, dt * (b.drift ? 4 : 5.5)); out.kick = Math.max(0, (out.kick || 0) - dt);
      const Y = b.y + 3.3 + Math.min(3.6, b.air * 1.7); if (!cam) cam = [want, Y]; cam[0] += (want - cam[0]) * Math.min(1, dt * 4); cam[1] += (Y - cam[1]) * Math.min(1, dt * (loop ? 2.5 : 7)); const ex = b.x - Math.sin(cx) * cam[0], ez = b.z - Math.cos(cx) * cam[0]; let ey = cam[1];
      const inn = L.tube(b.x, b.z, b.y + 1), ci = inn && L.tube(ex, ez, inn.y + 2); if (inn) ey = Math.min(ey, inn.y + inn.p.tube[2] * .8); else ey = Math.max(ey, floor(ex, ez, ey + 5).y + 1.7, 1.4); if (b.rail && !loop) ey = Math.max(ey, L.on(b.rail.r, b.rail.s - cam[0]).y + 2.6); dark.now += ((inn ? .85 : 0) - dark.now) * Math.min(1, dt * 3); if (inn) dark.of = inn.p.id === 'pipe' ? [.2, .5, .36] : inn.p.id === 'falls' ? [.5, .4, .5] : [.36, .28, .66];
      let [X, Z] = [ex, ez]; if (ci && Math.abs(ci.d) > ci.p.half - .6) { const k2 = ci.d - Math.sign(ci.d) * (ci.p.half - .6); X -= Math.cos(ci.yaw) * k2; Z += Math.sin(ci.yaw) * k2; }
      const block = world.wall(X, Z, ey - .6, .4); if (block && !block.o.kind) { X = b.x - Math.sin(cx) * 3.5; Z = b.z - Math.cos(cx) * 3.5; ey = b.y + 3.4; }
      out.shake = Math.max(0, out.shake - dt * 2.6); wide += ((tall ? 1.3 : 1) + b.v * .005 + (b.boost > 0 ? .2 : b.star > 0 ? .13 : 0) - wide) * Math.min(1, dt * 5); const j = () => (say() - .5) * (out.shake * .5 + (fast ? .05 : 0));
      const aimY = loop ? b.y * .6 + cam[1] * .4 : b.y + 1.9 + hold(b.slope, -.5, .5) * 5 + (air ? b.vy * .05 : 0), eye = [X + j(), ey + j(), Z + j()], look = [b.x + Math.sin(cx) * 7, aimY, b.z + Math.cos(cx) * 7];
      if (b.z < 2000) world.add(model.fuji, place(-110, -14, b.z + 620)); b.eye = eye; world.draw(dt, eye, look, { wide, roll: b.lean * -.2, z: b.z }); hud(k, t, dt);
    }
    // Somebody else on wheels. What hit them shows.
    function seen(o, body, look, car, t) {
      if (b.eye && ahead(o) < -2 && Math.hypot(o.x - b.eye[0], o.z - b.eye[2]) < 5.5) return; // right in front of the camera
      const down = o.out > 0 ? o.out : 0, hot = o.how, turn = down ? hot === 'mind' ? t * 2 : down * 7 : 0, tip = o.gone ? o.turn : down && hot !== 'ice' && hot !== 'mind' ? Math.sin(down * 5) * .5 : 0, white = o.hit > 0 ? [2, 2, 2] : o.cold > 0 ? [.7, 1.3, 1.8] : null, k = car ? 1 : 1.15, lean = o.swing > 0 ? (Math.sign(b.x - o.x) || 1) * .6 : 0;
      world.add(body, place(o.x, o.y, o.z, (o.yaw || 0) + turn, -Math.atan(o.slope || 0) + (o.gone ? o.turn * .7 : 0), tip, k), white); world.mon(look, o.x, o.y + (car ? .95 : .72) + (down && hot === 'punch' ? 1 + Math.sin(down * 6) * .4 : 0), o.z, car ? 2.9 : 2.3, { front: car ? 1 : .7, lean: tip + lean, flash: o.hit > 0 ? [1, 1, 1] : null }); if (!o.gone) world.shadow(o.x, o.y, o.z, car ? 2.7 : 1.7);
      if (o.cold > 0) world.add(model.ice, place(o.x, o.y, o.z, o.yaw || 0), null, .55);
      if (down && hot === 'fire' || o.gone && hot === 'fire') for (let i = 0; i < 2; i++) puff({ x: o.x + (say() - .5) * 2, y: o.y + 1, z: o.z, vy: 4, r: 1, life: .45, color: hex(i ? '#ff8038' : '#ffd050') }); if (down && hot === 'mind') for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283 + t * 5; world.dot(o.x + Math.cos(a) * 2, o.y + 1.4, o.z + Math.sin(a) * 2, .6, hex('#e878d8'), .9); } if (down && hot === 'water') puff({ x: o.x, y: o.y + 1, z: o.z, vx: (say() - .5) * 8, vy: 4, r: .7, life: .5, color: hex('#8cd0ff') }); if (down && hot === 'spark' && say() < .5) world.dot(o.x + (say() - .5) * 3, o.y + say() * 3, o.z, 1, hex('#ffe85a'), 1);
    }
    const map = mapOf(L), mapSecret = mapOf(L, true);
    function hud(k, t, dt) {
      const { c } = k, v = g.W, m = v / 2; if (b.star > 0 || b.boost > 0) out.rush(k);
      aim = playing && !over ? seek() : null; const close = aim && isClose(aim); pad.show(!!aim, !!close, b.air > 0 && !b.rail, Math.max(0, b.cool), b.near = railBy()); bag.tick(dt);
      if (aim) { const s = world.spot(aim.x, aim.y + 1.6, aim.z); if (s) { const x = s[0] * v, y = s[1] * 600, r = hold(900 / s[2], 22, close ? 48 : 70) * (1 + Math.sin(t * 9) * .06); c.strokeStyle = close ? '#ff7a50' : '#fff'; c.lineWidth = 5; c.lineCap = 'round'; for (const [i, j] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { c.beginPath(); c.moveTo(x + i * r, y + j * r * .5); c.lineTo(x + i * r, y + j * r); c.lineTo(x + i * r * .5, y + j * r); c.stroke(); } } }
      for (const o of others()) if (o.warn) { const s = world.spot(o.x, o.y + 4, o.z); if (s) k.text('!', s[0] * v, s[1] * 600, 44, '#ff6050'); }
      if (b.punch?.hit && b.punch.at) k.text(b.punch.word, b.punch.at[0] * v, b.punch.at[1] * 600 - b.punch.t * 90, 44, '#ffe060', '#d8402f');
      if (shoutAt > 0) { shoutAt -= dt; c.globalAlpha = hold(shoutAt * 3, 0, 1); k.text(shout, m, 250 - (1 - shoutAt) * 14, 40 * Math.min(1, .5 + (1 - shoutAt) * 5), '#ffb040', '#7a2410'); c.globalAlpha = 1; }
      if (b.rail && !b.rail.r.loop) k.text(`Grind ${Math.round(b.rail.n * 90)}`, m, 292, 30, '#ffe060');
      const near_ = thrown.find(o => o.to === b); if (near_ && Math.sin(t * 22) > -.3) { const s = world.spot(b.x, b.y + 3.6, b.z); if (s) { k.oval('#d83428', s[0] * v, s[1] * 600, 24, 24); k.text('!', s[0] * v, s[1] * 600 + 1, 34, '#fff'); } }
      c.save(); if (v < 420) { c.translate(-38, 20); c.translate(m, 0); c.scale(.74, .74); c.translate(-m, 0); } out.score(k, dt); c.restore(); tag.textContent = ['1st', '2nd', '3rd', '4th', '5th', '6th'][placeOf() - 1];
      if (flash > 0) { flash -= dt; c.globalAlpha = hold(flash * 2, 0, 1); k.text(flashed, m, 300, 27, '#ff9cf0'); c.globalAlpha = 1; }
      // The map: every road but the secret ones, until they're found.
      if (!over) { const w = 74, h = 124, x0 = v - w - 12, y0 = 66, z = MAP; c.save(); c.globalAlpha = .9; k.round('rgba(18,22,46,.62)', x0 - 3, y0 - 3, w + 6, h + 6, 12); c.beginPath(); c.roundRect(x0, y0, w, h, 10); c.clip(); const X = x => x0 + w / 2 + (x - b.x) * z, Y = q => y0 + h * .8 - (q - b.z) * z; for (const pic of [map, ...(b.on.secret && found.has(b.on.find) ? [mapSecret] : [])]) c.drawImage(pic, X(-MAPX), Y(L.LONG + 100), pic.width / 2, pic.height / 2); riders.forEach(r => k.oval(TEAM[r.i], X(r.x), Y(r.z), 4, 4)); cops.forEach(o => k.oval(Math.sin(t * 14) > 0 ? '#ff5048' : '#5090ff', X(o.x), Y(o.z), 4, 4)); c.translate(X(b.x), Y(b.z)); c.rotate(b.dir); k.poly('#fff', [0, -9], [6, 6], [0, 3], [-6, 6]); c.restore(); }
      if (over) return;
      motor.set(playing ? .2 + b.v * .012 + (b.air > 0 ? .25 : 0) : .12, 1);
      if (count) k.text(count, m, 215, count === 'Go' ? 84 : 76, '#fff');
    }
    g.stage((k, t, dt) => {
      t_ = t;
      if (playing && !over) drive(dt);
      if (over) { done += dt; b.v += (14 - b.v) * dt * 2; const q = at(main, (b.s += b.v * dt), b.d *= 1 - dt); b.x = q.x; b.z = q.z; b.y += (q.y - b.y) * Math.min(1, dt * 8); b.dir = b.yaw = q.yaw; b.air = 0; b.trick = b.rail = null; }
      rivals(dt, t); show(k, dt, t); if (b.z > L.LONG && !over) finish();
    }, pad.hands);
    async function finish() {
      const n = placeOf(), secret = [...found].filter(q => secrets.has(q)).length; over = true; follow(); b.on = main; const q = near(main, b.x, b.z); b.s = q.s; b.d = q.d; pad.el.remove(); motor.stop(); cops.length = thrown.length = 0;
      pop(['1st', '2nd', '3rd', '4th', '5th', '6th'][n - 1], [600, 400, 300, 200, 100, 50][n - 1], '#f8d038'); M.sound('win'); out.keep(); await g.wait(1300);
      const list = [['Place', ['1st', '2nd', '3rd', '4th', '5th', '6th'][n - 1]], ['Points', Math.round(out.points).toLocaleString('en-US')], ['Tricks', tricks], ['Knockouts', hits], ['Secrets', `${secret} of ${secrets.size}`]], again = make('button', { type: 'button', className: 'main-button', textContent: 'Go on' }), retry = make('button', { type: 'button', className: 'wide-button plain', textContent: 'Ride again' }), card = make('div', { className: 'race-card bike-end' }, make('h2', { textContent: 'The motorcycle' }), make('ul', { className: 'bike-score' }, ...list.map(([a, c]) => make('li', {}, make('span', { textContent: a }), make('b', { textContent: c })))), again, retry);
      if (!document.getElementById('bike-end')) document.head.append(make('style', { id: 'bike-end', textContent: '.bike-score { list-style: none; margin: 0 0 .7rem; padding: 0; } .bike-score li { display: flex; justify-content: space-between; padding: .28rem .2rem; font-size: 1.15rem; border-bottom: 2px dotted rgb(120 120 140 / .4); } .bike-score b { font-weight: 400; } .bike-end .plain { width: 100%; }' }));
      again.addEventListener('click', () => g.go('away')); retry.addEventListener('click', () => g.go('bike')); g.layer.append(card); again.focus({ preventScroll: true });
    }
    S.riding = { b, L, riders, cops, pad, out, train, cars, events: EVENTS, world, bag, use, boxes, thrown, drops, found, strike, trick, hop, get points() { return out.points; }, get over() { return over; }, get playing() { return playing; } };
    L.gates.forEach(q => { q.hit = null; });
    await g.wait(400); await g.say('bike.start', g.hero); await S.howTo(g, 'bike', 'The motorcycle');
    for (const n of ['3', '2', '1']) { count = n; M.sound('tap'); await g.wait(650); }
    count = 'Go'; M.sound('crown'); playing = true; b.v = 6; b.boost = .8; await g.wait(700); count = '';
  }

  // A sign that always faces the rider: a name, and an arrow to the side it's on.
  function signOf({ name, color, way }) {
    const art = make('canvas', { width: 256, height: 256 }), c = art.getContext('2d'); c.fillStyle = '#2a2c3c'; c.fillRect(116, 130, 24, 126); c.beginPath(); const a = way < 0 ? [[250, 24], [250, 140], [62, 140], [6, 82], [62, 24]] : [[6, 24], [194, 24], [250, 82], [194, 140], [6, 140]]; a.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); c.lineJoin = 'round'; c.lineWidth = 16; c.strokeStyle = '#1c2440'; c.stroke(); c.lineWidth = 8; c.strokeStyle = '#fff'; c.stroke(); c.fillStyle = color; c.fill(); let size = 62; c.textAlign = 'center'; c.textBaseline = 'middle'; do c.font = `${size -= 2}px DotGothic16, sans-serif`; while (c.measureText(name).width > 166); c.fillStyle = '#fff'; c.fillText(name, way < 0 ? 148 : 108, 84); return { art, box: [0, 0, 384, 384] };
  }
  function railSign() { const art = make('canvas', { width: 256, height: 256 }), c = art.getContext('2d'); c.lineJoin = 'round'; c.beginPath(); c.roundRect(14, 24, 228, 112, 26); c.moveTo(74, 136); c.lineTo(182, 136); c.lineTo(128, 226); c.closePath(); c.lineWidth = 22; c.strokeStyle = '#1c2440'; c.stroke(); c.lineWidth = 10; c.strokeStyle = '#fff'; c.stroke(); c.fillStyle = '#e0a010'; c.fill(); c.font = '66px DotGothic16, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#fff'; c.fillText('Grind', 128, 84); return { art, box: [0, 0, 384, 384] }; }
  const MAP = .27, MAPX = 220;
  function mapOf(L, secret) { const e = make('canvas', { width: MAPX * 2 * MAP * 2, height: Math.ceil((L.LONG + 200) * MAP * 2) }), c = e.getContext('2d'); c.scale(MAP * 2, MAP * 2); c.lineJoin = c.lineCap = 'round'; for (const wide of [16, 9]) for (const p of [...L.paths].reverse()) { if (!!p.secret !== !!secret) continue; c.strokeStyle = wide > 9 ? 'rgba(10,14,34,.8)' : secret ? '#ff9cf0' : p === L.main ? '#fff' : { roofs: '#c0a0ff', canal: '#60c0f8', ridge: '#ff8a70', drop: '#f0a860', beach: '#60c0f8', ice: '#90e0ff' }[p.id]; c.lineWidth = wide; c.beginPath(); p.X.forEach((x, i) => c.lineTo(x + MAPX, L.LONG + 100 - p.Z[i])); c.stroke(); } return e; }
  S.scene('bike', { chapter: 2, step: 29, name: 'The motorcycle', skip: g => g.go('away'), run: ride });
})();
