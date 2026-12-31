/* Story: the parts in the air. Out over the city in the helicopter, and the jump down a mountain. Slide anywhere to fly there.
   Moves go off by themselves at what's around, and there are items like on the motorcycle. S.flight runs both of them. */
(() => {
  const S = PokemonStory, M = PokemonMinis, W3 = PokemonWorld, { any, mix: shuffle } = M;
  const { dog, wear, KINDS } = S, { hex, mix, hold, smooth, noise, hash, place } = W3;
  const { C, stand, ringOf, balloonOf, chuteOf, copterOf, droneOf, jetOf, heliOf, bladeOf, coinOf, fujiOf, bikeOf, trainOf } = S.kit;
  const FLYING = 'Flying', say = Math.random;
  const between = (a, b, z, s = 10) => smooth(a - s, a, z) * (1 - smooth(b, b + s, z));

  /* trip: the plan of a world (line, high, ground, paint, sky, water, solids, bumps, things), LONG, speed, side (how far out), top (how high),
     from (the height at the start), rings, coins, boxes, balloons, foes (which kinds), hearts, me(world, ...) to draw whoever is flying, end(...) */
  S.flight = async (g, trip) => {
    const world = W3.open(g.root, { fog: [150, 470], reach: 6, ...trip });
    if (!world) return false;
    g.see = true;
    g.leave = () => world.close();
    const { line, high, LONG } = trip, made = f => world.model(f), model = { ring: made(ringOf), chute: made(chuteOf), copter: made(copterOf), drone: made(droneOf), jet: made(jetOf), heli: made(heliOf), blade: made(bladeOf), coin: made(coinOf), fuji: made(fujiOf), balloons: [['#e0483a', '#f8d060'], ['#3f8ae0', '#f4f0e0'], ['#9a5ad0', '#f8a0c0'], ['#38b078', '#f8e8a0']].map(([a, b]) => made(balloonOf(hex(a), hex(b)))) };
    const b = { x: line(0), y: high(0) + trip.from, z: 0, d: 0, h: trip.from, v: trip.speed * .6, vd: 0, vh: 0, yaw: 0, roll: 0, boost: 0, safe: 1, star: 0, shield: 0, out: 0, friend: 0, slope: 0, low: 0 };
    const riders = trip.race ? shuffle(g.deck.who.filter(id => id !== g.hero)).slice(0, 3).map((id, i) => ({ id, i, z: 14 + i * 9, d: [-14, 13, 3][i], h: trip.from + [4, -5, 9][i], x: 0, y: 0, v: trip.speed, out: 0, ball: 0, item: 0, rush: 0 })) : [];
    let playing = false, over = false, next = 90, cam = null, cx = 0, cy = 0, wide = 1.3, done = 0, told = 0, lately = 99, count = '';
    const tag = M.make('span', { className: 'yen' }), out = S.outing(g, world, b, { riders, reach: 95 }), { pop, burst, foes, bits } = out, bag = S.bag(use), pad = S.pad(g, out, { bag, all: true });
    const lives = trip.hearts ? { n: trip.hearts, most: trip.hearts } : null, hearts = M.make('span', { className: 'hearts' }), drawHearts = () => { if (lives) hearts.textContent = '\u2665'.repeat(Math.max(0, lives.n)) + '\u2661'.repeat(Math.max(0, lives.most - lives.n)); };
    drawHearts(); g.tools = lives ? [hearts] : [tag];
    const shots = [], thrown = [], drops = [], bolts = [], ups = (trip.ups || []).map(u => ({ ...u })), coins = trip.coins.map(q => ({ ...q })), rings = trip.rings.map(q => ({ ...q })), boxes = trip.boxes.map(q => ({ ...q })), balloons = (trip.balloons || []).map((q, i) => ({ ...q, c: i % 4 })), beasts = [], wild = (trip.wild || []).map(e => ({ ...e }));
    out.more = () => beasts.filter(o => o.hp > 0);
    wild.forEach(e => g.ready({ id: e.id })); g.ready({ id: 16 });
    // Who comes when called: the strongest that can fly.
    const pal = (g.deck.who.filter(id => id !== g.hero && POKEMON[id - 1][3].some(t => PokemonStore.TYPES?.[t]?.[0] === FLYING || t === FLYING)).sort((p, q) => M.total(q) - M.total(p))[0]) || 18;
    g.ready({ id: pal });
    const puff = o => { if (bits.length < 300) bits.push({ x: b.x, y: b.y, z: b.z, vx: 0, vy: 0, vz: 0, r: .5, t: 0, life: .5, color: [1, 1, 1], ...o }); };
    const lose = n => { if (out.points > 0) pop('', -Math.min(out.points, n), '#ff8078'); };

    /* ---------- a friend ---------- */
    const call = document.createElement('button'); call.type = 'button'; call.className = 'ride-call'; call.textContent = 'Call a friend'; call.hidden = true; call.addEventListener('pointerdown', e => { e.preventDefault(); friend(); }); pad.el.after(call);
    function friend() { if (b.friend > 0 || over) return; b.friend = 7.5; b.safe = 0; call.hidden = true; lately = 0; M.sound('crown'); pop(M.nameOf(pal), 0, '#8cdcff'); burst(b.x, b.y, b.z, 30, [1, 1, 1], 12, 1); }

    /* ---------- getting hit ---------- */
    const guarded = () => { if (b.star > 0 || b.friend > 0) return true; if (b.shield > 0) { b.shield = 0; b.safe = 1; burst(b.x, b.y, b.z, 24, hex('#ffe070'), 10, .7); M.sound('clunk'); return true; } return b.safe > 0 || over; };
    function hurt(side = 0, up = 0) {
      if (side) b.vd = side * 26; if (up) b.vh = up * 18;
      if (guarded()) return false;
      b.safe = 1.6; b.v *= .7; out.shake = 1; M.sound('punch'); burst(b.x, b.y, b.z, 14, C.gold, 9); lose(30);
      if (lives) { lives.n--; drawHearts(); if (lives.n <= 0) { lives.n = 0; friend(); } }
      return true;
    }
    const knock = o => { if (o.id && !o.hp) { if (o.out > 0) return; o.out = 2.4; pop(M.nameOf(o.id), 100, '#f8d038'); } else if (o.hp > 0) { o.hp = 0; out.land({ o, kind: 'force' }); } };
    const everyone = () => [...riders.filter(o => !(o.out > 0 || o.ball > 0)), ...foes.filter(o => !o.gone), ...out.more().filter(o => !o.gone)];
    function use(name) {
      if (over) return; M.sound('flick');
      if (name === 'speed') { b.boost = 2.4; M.sound('crown'); } if (name === 'star') { b.star = 6.5; M.sound('crown'); } if (name === 'repel') { b.shield = 14; M.sound('good'); }
      if (name === 'ball') { const o = everyone().filter(o => o.z > b.z).sort((p, q) => p.z - q.z)[0]; thrown.push({ what: 'ball', to: o, x: b.x, y: b.y + .5, z: b.z + 1, t: 0 }); }
      if (name === 'voltorb') { const o = everyone().filter(o => o.z > b.z).sort((p, q) => p.z - q.z)[0]; thrown.push({ what: 'voltorb', to: o, x: b.x, y: b.y, z: b.z + 1, t: 0 }); }
      if (name === 'berry') { b.shield = Math.max(b.shield, 0); drops.push({ t: 0, a: 0 }); }
      if (name === 'bolt') { everyone().filter(o => o.z < b.z + 190).forEach(o => { bolts.push({ o, t: 0 }); knock(o); }); out.shake = 1; M.sound('zap'); M.sound('punch'); }
    }

    /* ---------- flying ---------- */
    function fly(dt, t) {
      b.boost -= dt; b.safe -= dt; b.star -= dt; b.friend -= dt; b.shield -= dt; lately += dt;
      const fast = b.boost > 0 || b.star > 0 || b.friend > 0, want = trip.speed * (b.boost > 0 ? 1.75 : b.friend > 0 ? 1.6 : b.star > 0 ? 1.3 : 1) * (trip.dive ? 1 + pad.lift * .3 : 1);
      b.v += (want - b.v) * Math.min(1, dt * (fast ? 4 : 1.6));
      let sx = pad.steer, sy = pad.lift;
      // The friend goes for whoever is near by itself.
      if (b.friend > 0) { const o = everyone().filter(o => o.z > b.z && o.z < b.z + 70).sort((p, q) => p.z - q.z)[0]; if (o) { sx = hold((o.x - b.x) * .16, -1.4, 1.4); sy = hold((b.y - o.y) * .16, -1.4, 1.4); } }
      b.vd += (sx * 29 - b.vd) * Math.min(1, dt * 5.5); b.vh += (-sy * 23 - b.vh) * Math.min(1, dt * 5.5);
      b.z += b.v * dt; b.d += b.vd * dt; b.h += b.vh * dt;
      const side = trip.side(b.z), top = trip.top(b.z); if (Math.abs(b.d) > side) { b.d += (Math.sign(b.d) * side - b.d) * Math.min(1, dt * 8); b.vd *= .8; } if (b.h > top) { b.h += (top - b.h) * Math.min(1, dt * 5); b.vh = Math.min(b.vh, 0); }
      b.x = line(b.z) + b.d; b.y = high(b.z) + b.h; b.slope += ((high(b.z + 12) - high(b.z)) / 12 - b.slope) * Math.min(1, dt * 4); b.yaw = Math.atan2(line(b.z + 8) - line(b.z), 8) + b.vd * .012;
      const f = world.floor(b.x, b.z, b.y + 1), ground = Math.max(f.y, trip.water ?? -1e9);
      if (b.y < ground + 1.3) { b.h = ground + 1.3 - high(b.z); if (ground === trip.water) { b.vh = 6; for (let i = 0; i < 3; i++) puff({ x: b.x + (say() - .5) * 3, y: ground + .3, z: b.z - 1, vx: (say() - .5) * 8, vy: 5, vz: b.v * .5, r: .8, color: hex('#dff2ff') }); } else hurt(0, .7); }
      const hit = world.wall(b.x, b.z, b.y - .4, 1); if (hit) { if (b.friend > 0 && hit.o.kind) hit.o.gone = true; else hurt(hit.side, 0); if (!hit.o.kind) { const edge = hit.o.d + hit.side * (hit.o.w / 2 + 1.2); if (Math.abs(b.d - hit.o.d) < hit.o.w / 2 + 1.2) { const over_ = world.topOf(hit.o, b.z) - b.y; if (over_ < 5) b.h += over_ + 1.5; else b.d = edge; } } }
      // Close to the ground or a wall: points for as long as it lasts.
      const near = b.y - f.y < 5 || world.wall(b.x, b.z, b.y - .4, 5); if (near && b.safe <= 0) { b.low += dt; if (b.low > .7) { b.low = 0; pop('Close', 25, '#ffffff'); } } else b.low = Math.max(0, b.low - dt);

      for (const q of rings) if (!q.hit && b.z > q.z && b.z - q.z < 4) { q.hit = true; if (Math.hypot(b.d - q.d, b.h - q.h) < 6.4) { q.got = true; b.boost = Math.max(b.boost, .9); pop('Ring', 50, '#f8d038'); M.sound('crown'); burst(b.x, b.y, q.z, 18, C.gold, 12, .7); } }
      for (const q of coins) if (!q.got && Math.abs(q.z - b.z) < 3 && Math.hypot(b.d - q.d, b.h - q.h) < 3.4) { q.got = true; out.points += 10; M.sound('coin'); burst(b.x, b.y, q.z, 4, C.gold, 5, .35); }
      for (const q of boxes) if (!q.got && Math.abs(q.z - b.z) < 3 && Math.hypot(b.d - q.d, b.h - q.h) < 3.6) { q.got = true; burst(b.x, b.y, q.z, 16, hex('#ffe070'), 9, .7); M.sound('coin'); if (!bag.get(riders.length ? 1 + riders.filter(r => r.z > b.z).length : 3)) out.points += 10; }
      for (const q of ups) if (!q.got && Math.abs(q.z - b.z) < 3 && Math.hypot(b.d - q.d, b.h - q.h) < 4) { q.got = true; burst(b.x, b.y, q.z, 22, hex(UPS[q.kind].color), 11, .8); M.sound('good'); pop(UPS[q.kind].name, 0, UPS[q.kind].color); if (q.kind === 'heart' && lives) { lives.n = Math.min(lives.most, lives.n + 1); drawHearts(); } if (q.kind === 'shield') b.shield = 16; if (q.kind === 'fast') b.quick = 10; if (q.kind === 'friend') friend(); }
      for (const q of balloons) { const D = Math.hypot(b.d - q.d, b.z - q.z), Y = b.h - q.h; if (D < 5.2 && Y > -5 && Y < 13 && !q.hit) { q.hit = true; hurt(Math.sign(b.d - q.d) || 1, 0); q.push = 1; } if (q.push) { q.d -= Math.sign(b.vd || 1) * dt * 3; } }
      b.quick -= dt; out.auto(dt, f => !f.id || told > 6, b.quick > 0 ? 2.2 : 1.25); told += dt;
      if (lives && lives.n <= 2 && b.friend <= 0 && lately > 9) call.hidden = false;
      if (b.friend > 0 && b.friend - dt <= 0 && lives) { lives.n = Math.min(lives.most, lives.n + 2); drawHearts(); b.safe = 1.5; lately = 0; }
      b.roll += (hold(b.vd * .026, -.85, .85) - b.roll) * Math.min(1, dt * 8);
      if (fast && b.friend <= 0 && say() < .8) puff({ x: b.x + (say() - .5) * 2, y: b.y + (say() - .5), z: b.z - 2, vz: b.v * .5, r: .55, life: .3, color: b.star > 0 ? hex(any(['#ffe050', '#ff80b0', '#70e0ff'])) : b.friend > 0 ? [1, 1, 1] : hex('#ffb040') });
    }

    /* ---------- everyone else ---------- */
    const PAYS = { heli: 3, jet: 1.4, drone: 1, bird: .5 };
    function others(dt, t) {
      riders.forEach(r => { r.out -= dt; r.ball -= dt; r.rush -= dt; const gap = r.z - b.z, want = playing ? r.out > 0 || r.ball > 0 ? trip.speed * .55 : hold(trip.speed * 1.03 - gap * .1, trip.speed * .6, trip.speed * 1.5) : trip.speed * .5; r.v += (want - r.v) * Math.min(1, dt * 1.5); r.z += r.v * dt; const s = trip.side(r.z) * .55, top = trip.top(r.z); r.D = hold(Math.sin(t * .42 + r.i * 2.2) * s, -s, s); r.H = top * (.45 + Math.sin(t * .6 + r.i * 1.7) * .25); r.d += (r.D - r.d) * dt * .9; r.h += (r.H - r.h) * dt * .9; r.x = line(r.z) + r.d; r.y = high(r.z) + r.h; const f = world.floor(r.x, r.z, r.y + 3).y + 3; if (r.y < f) { r.y = f; r.h = f - high(r.z); } });
      if (playing && !over && b.z > next && b.z < LONG - 200 && foes.filter(f => !f.gone).length < 4) {
        next = b.z + 62 + say() * 40; const kind = any(trip.foes), n = kind === 'bird' ? 3 : kind === 'drone' ? 2 : 1, d = b.d + (say() - .5) * 40, h = hold(b.h + (say() - .4) * 16, 5, trip.top(b.z));
        for (let i = 0; i < n; i++) foes.push({ kind, hp: PAYS[kind], z: b.z + 115 + i * 5, d: d + i * 5, h: h + i * 2, x: 0, y: 0, go: 26 + say() * 16, off: [(say() - .5) * 26, (say() - .4) * 12], wait: 2 + say() * 2.4, who: Math.floor(say() * 8), hit: 0, turn: 0, vy: 0, life: kind === 'bird' ? 9 : 13, s: say() < .5 ? -1 : 1, t: say() * 5 });
      }
      for (const f of [...foes]) {
        f.hit -= dt; f.t += dt; f.life -= dt; const drop = () => foes.splice(foes.indexOf(f), 1);
        if (f.gone) { f.gone += dt; f.vy -= 24 * dt; f.y += f.vy * dt; f.z += b.v * .5 * dt; f.turn += dt * 8; if (say() < .6) puff({ x: f.x, y: f.y, z: f.z, r: 1.1, life: .7, soft: true, color: [.35, .33, .4] }); if (f.gone > 1.6) drop(); continue; }
        ['burn', 'cold', 'lost'].forEach(k => { if (f[k] > 0) { f[k] -= dt; if (k === 'burn') { if (say() < .5) puff({ x: f.x, y: f.y + 1, z: f.z, vy: 3, vz: b.v * .8, r: .8, life: .4, color: hex('#ff8038') }); if (f.burn <= 0) f.hp -= 1; } } });
        if (f.hp <= 0) { f.hp = 0; out.land({ o: f, kind: 'fire' }); continue; }
        if (f.kind === 'bird') { f.z += b.v * .35 * dt; f.d += f.s * 13 * dt; } else { const zz = b.z + (f.life < 0 ? 160 : f.go); f.z += hold(zz - f.z, -34 * dt, (b.v + 26) * dt) + (f.cold > 0 ? -20 * dt : 0); f.d += hold(b.d * .6 + f.off[0] + Math.sin(f.t * 1.1) * 7 + (f.lost > 0 ? Math.sin(t * 6) * 14 : 0) + (f.push || 0) * 22 - f.d, -19 * dt, 19 * dt); f.h += hold(Math.max(4, b.h * .75 + f.off[1] + Math.sin(f.t * 1.4) * 3) - f.h, -13 * dt, 13 * dt); }
        f.x = line(f.z) + f.d; f.y = high(f.z) + f.h; const low = world.floor(f.x, f.z, f.y + 6).y + 2.5; if (f.y < low) { f.y = low; f.h = low - high(f.z); }
        const D = Math.hypot(f.x - b.x, f.y - b.y, f.z - b.z); if (D < (f.kind === 'heli' ? 3.6 : 2.2) + (b.friend > 0 ? 6 : 0)) { if (b.friend > 0 || b.star > 0) { f.hp = 0; out.land({ o: f, kind: 'force' }); pop('Smash', 100, '#ffb040'); } else if (hurt(Math.sign(b.x - f.x) || 1)) knock(f); }
        if (f.kind !== 'bird' && playing && !over && f.life > 0 && (f.wait -= dt) < 0 && f.z - b.z > 12) { f.wait = f.kind === 'heli' ? 2.6 : 3.4; shots.push({ from: [f.d, f.h, f.z - b.z], to: [b.d + b.vd * .25, b.h + b.vh * .25], t: 0 }); M.sound('flick'); }
        if (f.z < b.z - 14 || f.z > b.z + 150) drop();
      }
      // Slow shots to get out of the way of. The ring shows where one will be.
      for (const s of [...shots]) { s.t += dt / 1.45; if (s.t >= 1) { shots.splice(shots.indexOf(s), 1); if (Math.hypot(b.d - s.to[0], b.h - s.to[1]) < 2.7) hurt(Math.sign(b.d - s.to[0]) || 1); continue; } const q = s.t, z = b.z + s.from[2] * (1 - q), d = s.from[0] + (s.to[0] - s.from[0]) * q, h = s.from[1] + (s.to[1] - s.from[1]) * q; for (let i = 0; i < 5; i++) world.dot(line(z + i * .9) + d, high(z) + h, z + i * .9, 1.9 - i * .3, i ? hex('#ff5040') : [1, .9, .8], 1 - i * .18); for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283 + t * 3, r = 2.6 + (1 - q) * 3; world.dot(line(b.z + 2) + s.to[0] + Math.cos(a) * r, high(b.z + 2) + s.to[1] + Math.sin(a) * r, b.z + 2, .34, hex('#ff5040'), q); } }
      for (const o of [...thrown]) { o.t += dt; const q = o.to && !o.to.gone ? o.to : null, T = q ? [q.x, q.y + .6, q.z] : [o.x, o.y, o.z + 60], D = Math.hypot(T[0] - o.x, T[1] - o.y, T[2] - o.z) || 1, v = (b.v + 45) * dt; o.x += (T[0] - o.x) / D * Math.min(D, v); o.y += (T[1] - o.y) / D * Math.min(D, v); o.z += (T[2] - o.z) / D * Math.min(D, v) + b.v * .4 * dt; world.mon(stand(o.what), o.x, o.y - .6, o.z, 1.6, { lean: o.t * 14 }); puff({ x: o.x, y: o.y, z: o.z, vz: b.v, r: .5, life: .25 }); if (q && D < 3 || o.t > 2.6) { thrown.splice(thrown.indexOf(o), 1); if (o.what === 'voltorb') { burst(o.x, o.y, o.z, 40, hex('#ffb040'), 18, 1.5); out.shake = .9; M.sound('punch'); everyone().filter(e => Math.hypot(e.x - o.x, e.y - o.y, e.z - o.z) < 24).forEach(knock); } else if (q) { burst(o.x, o.y, o.z, 18, hex('#ff8070'), 8, .8); M.sound('clunk'); if (q.id && !q.hp) { q.ball = 2.6; pop(M.nameOf(q.id), 100, '#ff8c78'); } else { const i = foes.indexOf(q); if (i >= 0) { foes.splice(i, 1); pop('Caught', 250, '#ff8c78'); } else knock(q); } } } }
      // Berries circle around and hit what comes near.
      for (const o of [...drops]) { o.t += dt; const a = t * 5, x = b.x + Math.cos(a) * 3.4, y = b.y + Math.sin(a) * 3.4, z = b.z + 1; world.mon(stand('berry'), x, y - .7, z, 1.5, { lean: a }); const f = everyone().find(e => Math.hypot(e.x - b.x, e.y - b.y, e.z - b.z) < 9); if (f) { drops.splice(drops.indexOf(o), 1); knock(f); } else if (o.t > 14) drops.splice(drops.indexOf(o), 1); }
      for (const o of [...bolts]) { o.t += dt; for (let i = 0; i < 26; i++) world.dot(o.o.x + (say() - .5) * 1.4, o.o.y + i * 1.3, o.o.z + (say() - .5), 1.6, i % 3 ? hex('#ffe85a') : [1, 1, 1], 1 - o.t * 2); if (o.t > .45) bolts.splice(bolts.indexOf(o), 1); }
      // Big ones that live here.
      for (const e of wild) { const gap = e.z - b.z; if (e.over || gap > (e.near || 130) || gap < -30) continue; if (!e.o) { e.t = 0; e.o = { hp: 5, kind: 'leap', hit: 0, mid: e.tall * .4, x: 0, y: 0, z: e.z }; beasts.push(e.o); } const o = e.o; if (o.gone) { e.over = true; continue; } e.t += dt; o.hit -= dt; const p = e.path(e.t, b); if (!p) { e.over = true; o.gone = .01; continue; } o.z = p[2] ?? e.z; o.x = line(o.z) + p[0]; o.y = high(o.z) + p[1]; world.mon(g.ready({ id: e.id }), o.x, o.y, o.z, e.tall, { flip: p[3] > 0, lean: p[4] || 0, squash: 1 + Math.sin(t * 6 + e.z) * .05, flash: o.hit > 0 ? [1, 1, 1] : null }); if (e.trail) puff({ x: o.x + (say() - .5) * e.tall * .6, y: o.y + say() * e.tall * .7, z: o.z, vy: -1, vz: 0, r: .9, life: .9, color: hex(e.trail) }); if (Math.hypot(b.x - o.x, b.y - o.y - e.tall * .4, (b.z - o.z) * 1.4) < e.tall * .36) { if (b.friend > 0 || b.star > 0) knock(o); else hurt(Math.sign(b.x - o.x) || 1); } }
    }

    /* ---------- drawing ---------- */
    function show(k, dt, t) {
      const face = g.ready({ id: g.hero, ...wear(g) }), blink = b.safe > 0 && playing && !over && Math.sin(t * 36) > .3;
      if (b.friend > 0) { world.mon(g.ready({ id: pal }), b.x, b.y - 2.6, b.z + .6, 7, { lean: b.roll * .7, squash: 1 + Math.sin(t * 14) * .1 }); world.mon(face, b.x + Math.sin(b.roll) * 1.2, b.y + 1.9 + Math.sin(t * 14) * .2, b.z - .3, 2.1, { lean: b.roll * .7, front: .5 }); if (say() < .5) puff({ x: b.x + (say() < .5 ? -4.5 : 4.5), y: b.y + 1 + say() * 2, z: b.z, vz: b.v * .3, r: .3, life: .35 }); }
      else if (!blink) trip.me({ world, model, b, t, face, dt, over, done });
      const low = world.floor(b.x, b.z, b.y + 1).y; if (b.y - low < 34) world.shadow(b.x, Math.max(low, trip.water ?? low), b.z, 1.6 + (b.y - low) * .05, 1 - (b.y - low) / 40);
      riders.forEach(r => { if (Math.abs(r.z - b.z) > 220) return; if (r.ball > 0) { world.mon(stand('ball'), r.x, r.y, r.z, 1.8, { lean: Math.sin(t * 13) * .4 }); return; } world.mon(g.ready({ id: r.id }), r.x, r.y - 1, r.z, 2.4, { lean: Math.sin(t * 2 + r.i) * .35 + (r.out > 0 ? r.out * 7 : 0) }); world.shadow(r.x, world.floor(r.x, r.z, r.y).y, r.z, 1.8, .7); });
      foes.forEach(f => { const white = f.hit > 0 ? [2, 2, 2] : f.cold > 0 ? [.7, 1.3, 1.8] : null; if (f.kind === 'heli') { const m = f.turn; world.add(model.heli, place(f.x, f.y, f.z, Math.PI + m * .4, m ? m * .3 : -.1, m + Math.sin(f.t) * .12, 1.3), white); world.add(model.blade, place(f.x, f.y + 2.6, f.z, t * 24, 0, 0, 1.3), null, .5); world.mon(g.ready(dog(g, f.who)), f.x, f.y - .9, f.z, 1.8, { front: 1.9 }); } else if (f.kind === 'jet') { world.add(model.jet, place(f.x, f.y - .3, f.z + .5, Math.PI, .2, f.turn, 1.1), white); world.mon(g.ready(dog(g, f.who)), f.x, f.y - 1.1, f.z, 2.5, { lean: f.turn + Math.sin(f.t * 2) * .2 }); for (const q of [-.45, .45]) world.dot(f.x + q, f.y - 1.2 - say() * .5, f.z + .5, 1.3, hex(say() < .5 ? '#ffb040' : '#7cd8ff'), .9); } else if (f.kind === 'drone') { world.add(model.drone, place(f.x, f.y, f.z, t * 2, 0, f.turn + Math.sin(f.t * 3) * .2, 1.6), white); world.dot(f.x, f.y + .3, f.z - 1, 1.2, hex('#ff4038'), .5 + Math.sin(t * 12) * .4); } else world.mon(g.ready({ id: trip.bird || 16 }), f.x, f.y - .8, f.z, 2, { flip: f.s > 0, squash: 1 + Math.sin(t * 15 + f.t) * .14, lean: f.turn }); });
      rings.forEach(q => { if (q.z > b.z - 6 && q.z < b.z + 260 && !q.hit) world.add(model.ring, place(line(q.z) + q.d, high(q.z) + q.h, q.z, Math.atan2(line(q.z + 6) - line(q.z), 6), 0, t * .8)); });
      coins.forEach(q => { if (!q.got && q.z > b.z - 6 && q.z < b.z + 170) world.add(model.coin, place(line(q.z) + q.d, high(q.z) + q.h, q.z, t * 3 + q.z * .1, 0, 0, 1.15)); });
      boxes.forEach(q => { if (!q.got && q.z > b.z - 6 && q.z < b.z + 200) world.mon(stand('box'), line(q.z) + q.d, high(q.z) + q.h - 1.1, q.z, 2.3, { wide: .72 + Math.abs(Math.sin(t * 2.4 + q.d)) * .28 }); });
      ups.forEach(q => { if (q.got || q.z < b.z - 6 || q.z > b.z + 220) return; const x = line(q.z) + q.d, y = high(q.z) + q.h + Math.sin(t * 2 + q.z) * .5; for (let i = 0; i < 18; i++) { const a = i / 18 * 6.283 + t; world.dot(x + Math.cos(a) * 2.3, y + Math.sin(a) * 2.3, q.z, .5, hex(UPS[q.kind].color), .9); } world.dot(x, y, q.z, 4.4, hex(UPS[q.kind].color), .25); world.mon(upLook(q.kind), x, y - 1.3, q.z - .1, 2.6); });
      balloons.forEach(q => { if (q.z > b.z - 14 && q.z < b.z + 330) world.add(model.balloons[q.c], place(line(q.z) + q.d, high(q.z) + q.h + Math.sin(t * .8 + q.z) * .8, q.z, q.z, 0, Math.sin(t + q.z) * .05)); });
      if (b.star > 0) for (let i = 0; i < 3; i++) puff({ x: b.x + (say() - .5) * 3, y: b.y + (say() - .5) * 3, z: b.z, vy: 2, vz: b.v * .8, r: .55, color: hex(any(['#ffe050', '#ff80b0', '#70e0ff', '#a0ff90'])) });
      if (b.shield > 0) for (let i = 0; i < 22; i++) { const a = i / 22 * 6.283 + t * 3; world.dot(b.x + Math.cos(a) * 2.8, b.y + Math.sin(a) * 2.8, b.z + Math.sin(a * 2 + t) * .8, .45, hex('#ffe070'), b.shield < 3 ? .5 + Math.sin(t * 16) * .4 : .9); }
      trip.air?.({ world, b, t, line, high });
      out.draw(dt, b.vd, b.v);

      // The camera: behind and a little above, nose down on the way down.
      const tall = g.W / 600 < 1, fast = b.boost > 0 || b.star > 0 || b.friend > 0, far = (tall ? 12.5 : 11) + (b.friend > 0 ? 6 : 0) + (over ? done * 1.5 : 0), pitch = Math.atan(b.slope) * .92 - b.vh * -.006;
      cx += (b.yaw * .8 - cx) * Math.min(1, dt * 5); cy += (pitch - cy) * Math.min(1, dt * 4);
      const want = [b.x - Math.sin(cx) * far * Math.cos(cy), b.y + 3.1 - Math.sin(cy) * far, b.z - Math.cos(cx) * far * Math.cos(cy)]; if (!cam) cam = want; cam[0] += (want[0] - cam[0]) * Math.min(1, dt * 7); cam[1] += (want[1] - cam[1]) * Math.min(1, dt * 8); cam[2] = want[2];
      const under = Math.max(world.floor(cam[0], cam[2], cam[1] + 3).y, trip.water ?? -1e9); if (cam[1] < under + 1.5) cam[1] = under + 1.5;
      out.shake = Math.max(0, out.shake - dt * 2.4); wide += ((tall ? 1.32 : 1.05) + b.v * .003 + (fast ? .2 : 0) - wide) * Math.min(1, dt * 4); const j = () => (say() - .5) * (out.shake * .9 + (fast ? .08 : trip.dive ? .05 : 0));
      if (trip.fuji) world.add(model.fuji, place(cam[0] + trip.fuji[0], cam[1] + trip.fuji[1], cam[2] + 620, 0, 0, 0, 1.2));
      world.draw(dt, [cam[0] + j(), cam[1] + j(), cam[2]], [b.x + Math.sin(cx) * 10, b.y + .8 + Math.sin(cy) * 10, b.z + 10], { wide, roll: b.roll * -.22, z: b.z });
      const { c } = k, v = g.W, m = v / 2;
      if (fast || trip.dive && playing && !over) out.rush(k);
      out.score(k, dt);
      if (riders.length) { const at = [b, ...riders].sort((p, q) => q.z - p.z).indexOf(b) + 1; tag.textContent = ['1st', '2nd', '3rd', '4th'][at - 1]; }
      const w = Math.min(v - 40, 380), x0 = m - w / 2; k.round('rgba(20,24,44,.55)', x0 - 4, 66, w + 8, 10, 5); k.box('#8cb4f0', x0, 68, w * hold(b.z / LONG, 0, 1), 6); riders.forEach(r => k.oval(['#3f8ae0', '#38b060', '#e8a820'][r.i], x0 + hold(r.z / LONG, 0, 1) * w, 71, 5, 5)); k.oval('#fff', x0 + hold(b.z / LONG, 0, 1) * w, 71, 7, 7); k.oval('#e0402f', x0 + hold(b.z / LONG, 0, 1) * w, 71, 5, 5);
      if (over) return;
      pad.draw(k); if (count) k.text(count, m, 205, count === 'Go' ? 84 : 76, '#fff');
      if (!playing || pad.still > 2.5 && b.z < 160) ['Slide anywhere to fly there', 'Moves go off by themselves'].forEach((s, i) => k.text(s, m, 262 + i * 31, 23));
    }
    g.stage((k, t, dt) => {
      if (playing && !over) { pad.tick(dt); fly(dt, t); } else if (!playing) { b.z += b.v * dt * .4; b.x = line(b.z) + b.d; b.y = high(b.z) + b.h + Math.sin(t * 2) * .3; b.slope = (high(b.z + 12) - high(b.z)) / 12; }
      if (over) { done += dt; trip.after({ b, dt, done, world, model, t, line, high }); }
      others(dt, t); show(k, dt, t);
      if (b.z > LONG && !over) finish();
    }, pad.hands);
    let ended; const end = new Promise(ok => { ended = ok; });
    async function finish() {
      over = true; pad.el.remove(); call.remove(); foes.length = shots.length = 0; b.friend = 0; b.safe = 0;
      if (riders.length) { const at = [b, ...riders].sort((p, q) => q.z - p.z).indexOf(b) + 1; pop(['1st', '2nd', '3rd', '4th'][at - 1], [600, 400, 250, 100][at - 1], '#f8d038'); }
      out.keep(); M.sound('win'); await g.wait(trip.stay || 2200); ended(true);
    }
    S.flying = { b, foes, riders, pad, out, bag, use, friend, trip, world, lives, get points() { return out.points; } };
    await g.wait(400);
    await g.say(trip.talk, g.hero);
    for (const n of ['3', '2', '1']) { count = n; M.sound('tap'); await g.wait(600); }
    count = 'Go'; M.sound('crown'); playing = true; await g.wait(650); count = '';
    return end;
  };

  /* ---------- what floats in bubbles ---------- */
  const UPS = { heart: { name: 'Heart', color: '#ff6a70' }, shield: { name: 'Shield', color: '#ffe070' }, fast: { name: 'Fast moves', color: '#70e0ff' }, friend: { name: 'Friend', color: '#a0ff90' } }, looks = {};
  const upLook = kind => looks[kind] ||= (() => { const el = M.make('canvas', { width: 128, height: 128 }), c = el.getContext('2d'); c.lineJoin = 'round'; c.lineWidth = 9; c.strokeStyle = '#1c2440'; c.fillStyle = UPS[kind].color; c.beginPath(); if (kind === 'heart') { c.moveTo(64, 112); c.bezierCurveTo(-6, 62, 22, 8, 64, 40); c.bezierCurveTo(106, 8, 134, 62, 64, 112); } if (kind === 'shield') { c.moveTo(64, 14); c.lineTo(110, 32); c.quadraticCurveTo(108, 92, 64, 116); c.quadraticCurveTo(20, 92, 18, 32); c.closePath(); } if (kind === 'fast') { c.moveTo(74, 10); c.lineTo(26, 72); c.lineTo(58, 72); c.lineTo(48, 118); c.lineTo(102, 50); c.lineTo(68, 50); c.closePath(); } if (kind === 'friend') { c.moveTo(64, 74); c.quadraticCurveTo(34, 22, 6, 34); c.quadraticCurveTo(18, 78, 50, 88); c.lineTo(64, 112); c.lineTo(78, 88); c.quadraticCurveTo(110, 78, 122, 34); c.quadraticCurveTo(94, 22, 64, 74); c.closePath(); } c.stroke(); c.fill(); return { art: el, box: [0, 0, 192, 192] }; })();
  const cloud = (world, x, y, z, s, a, color = [1, 1, 1]) => { for (let i = 0; i < 7; i++) world.dot(x + (hash(i, z) - .5) * 17 * s, y + (hash(i, z + 1) - .5) * 4.5 * s, z + (hash(i, z + 2) - .5) * 8 * s, (6 + hash(i, z + 3) * 6) * s, color, a); };
  const curve = (list, from, to, step, f) => { for (let z = from; z <= to; z += step) list.push({ z, ...f((z - from) / (to - from), z) }); };

  /* ---------- the jump: down a mountain, from snow through a red canyon and a forest to the fields ---------- */
  function diveTrip(bike) {
    const LONG = 1640, EDGE = [420, 860, 1240];
    const parts = z => { const s = EDGE.map(e => smooth(e - 40, e + 40, z)); return [1 - s[0], s[0] * (1 - s[1]), s[1] * (1 - s[2]), s[2]]; };
    const line = z => (Math.sin(z * .0062) * 52 + Math.sin(z * .015 + 2) * 13) * smooth(40, 260, z) * (1 - smooth(1380, 1640, z) * .55);
    const high = z => { const q = 1400 - z; return 5 + (q + Math.sqrt(q * q + 6400)) / 2 * .46 + Math.sin(z * .021) * 5 * (1 - smooth(1100, 1300, z)); };
    function ground(d, z) {
      const a = Math.abs(d), p = parts(z); let y = 0;
      if (p[0]) y += p[0] * (62 * smooth(16, 74, a) * (.55 + noise(d / 26, z / 30) * .8) + noise(d / 9, z / 12) * 2.4 + 40 * smooth(80, 220, a));
      if (p[1]) { const w = 21 + Math.sin(z * .03) * 6; y += p[1] * (66 * smooth(w, w + 13, a) * (.72 + noise(d / 40, z / 24) * .6) + noise(d / 11, z / 13) * 1.8 + (a < 6 ? -1.6 * (1 - a / 6) : 0)); }
      if (p[2]) y += p[2] * (36 * smooth(30, 110, a) * (.5 + noise(d / 30, z / 34)) + noise(d / 13, z / 15) * 2.4 + 40 * smooth(100, 240, a));
      if (p[3]) y += p[3] * (30 * smooth(80, 240, a) * (.4 + noise(d / 50, z / 60)));
      return y;
    }
    function paint(d, z, y, steep) {
      const a = Math.abs(d), p = parts(z), n = noise(d / 9, z / 11), band = Math.sin(y * .55 + n * 2) > .1;
      const snow = steep > 1.15 ? mix(C.rock, C.snow, .25 + n * .3) : mix(C.snow, C.ice, n * .55), canyon = a < 5 ? hex('#5fc4d8') : steep > .8 ? (band ? hex('#c8683e') : hex('#e08a50')) : mix(hex('#d89058'), hex('#b8a858'), n), forest = mix(C.moss, C.moss2, n), k = Math.floor(d / 14) * 7 + Math.floor(z / 19) * 13, field = a < 7.7 && z > 1390 ? (a > 7 ? C.line : bike ? C.road : hex('#8f8878')) : [C.rice, C.paddy, C.grass2, C.grass, C.gold.map(v => v * .85)][((k % 5) + 5) % 5];
      return [snow, canyon, forest, field].reduce((o, c, i) => o.map((v, j) => v + c[j] * p[i]), [0, 0, 0]);
    }
    const SKY = [['#ffd9c4', '#8fb4ea', '#2c4aa8', .7, [1, 1, 1.12], '#fff0c8'], ['#ffd09a', '#f09a7a', '#5a6cc0', 0, [1.12, .98, .9], '#ffc880'], ['#f8d4dc', '#b0a4dc', '#5878c8', 0, [1.02, 1, 1], '#ffd8c0'], ['#ffe2a8', '#8cc8f0', '#3f78d0', 0, [1.08, 1.04, .94], '#fff0c0']].map(s => [hex(s[0]), hex(s[1]), hex(s[2]), s[3], s[4], hex(s[5])]);
    const sky = z => { const p = parts(z), of = i => [0, 1, 2].map(j => p.reduce((n, w, k) => n + w * SKY[k][i][j], 0)); return { s0: of(0), s1: of(1), s2: of(2), star: p[0] * .7, tint: of(4), sun: of(5) }; };
    const solids = [], bumps = [], coins = [], rings = [], boxes = [], balloons = [];
    const arch = (z, h, w = 60, color = hex('#d87848'), side = hex('#b0562f'), t = 7) => solids.push({ d: 0, w, z0: z, z1: z + 13, y0: h + t, y1: h + t, under: t, color, side });
    const post = (z, d, w, h, color = hex('#e08a50'), side = hex('#b0562f')) => solids.push({ d, w, z0: z, z1: z + w, y0: h, y1: h - 1, color, side });
    // Bridges of ice, then stone arches and towers in the canyon.
    arch(168, 20, 90, C.snow, hex('#a8c8ea'), 5); arch(268, 13, 80, C.snow, hex('#a8c8ea'), 6); post(330, -9, 8, 24, C.snow, hex('#a8c8ea')); post(372, 11, 9, 30, C.snow, hex('#a8c8ea'));
    arch(486, 17); post(546, -8, 7, 34); post(576, 9, 8, 26); arch(632, 11); arch(690, 22); post(736, 3, 8, 21); arch(786, 14); arch(806, 34);
    for (let i = 0; i < 300; i++) { const z = 300 + hash(i, 31) * 1300, p = parts(z), s = hash(i, 32) < .5 ? -1 : 1; if (p[1] > .3) continue; const d = s * ((p[2] > .5 ? 6 : 15) + hash(i, 33) ** 1.4 * (p[3] > .5 ? 95 : 72)), giant = p[2] > .5 && hash(i, 34) < .3; bumps.push({ d, z, r: giant ? 1.9 : .8, h: giant ? 25 : 7, kind: p[0] > .5 ? 'pine' : hash(i, 35) < .5 ? 'snowy' : 'round', giant, snow: p[0] > .5, s: giant ? 4.2 : 1 + hash(i, 36) * .9 }); }
    const at = (z, d, h) => { rings.push({ z, d, h }); };
    at(70, 0, 34); at(125, 9, 24); at(176, 0, 11); at(232, -12, 12); at(275, 4, 7); at(345, 6, 13); at(430, -6, 12); at(493, 0, 9); at(560, 1, 12); at(639, 3, 6); at(697, -5, 12); at(746, -9, 11); at(793, 0, 7); at(812, 4, 25); at(905, -12, 16); at(985, 13, 12); at(1070, -4, 9); at(1150, 14, 17); at(1236, 0, 12); at(1330, -16, 14); at(1430, 6, 10);
    rings.slice(0, -1).forEach((q, i) => { const n = rings[i + 1]; if (n.z - q.z > 45) curve(coins, q.z + 14, n.z - 12, 8, s => ({ d: q.d + (n.d - q.d) * smooth(0, 1, s), h: q.h + (n.h - q.h) * smooth(0, 1, s) })); });
    [100, 210, 312, 455, 600, 716, 850, 945, 1035, 1120, 1200, 1290, 1385].forEach((z, i) => [-7, 7].forEach(q => boxes.push({ z, d: q + Math.sin(i * 2) * 6, h: 9 + (i * 7) % 9 })));
    [[1015, -26, 20], [1062, 24, 15], [1128, -22, 22], [1186, 30, 24], [1262, -12, 26], [1310, 22, 18], [1364, -34, 22], [1418, 32, 24], [880, 18, 30]].forEach(([z, d, h]) => balloons.push({ z, d, h }));
    const { torii, tree } = S.kit.builder({ line, high, ground });
    const things = (z0, z1, s) => {
      bumps.filter(o => o.z >= z0 && o.z < z1).forEach(o => tree(s, o));
      const p = parts((z0 + z1) / 2), Q = (d, z, up = 0) => [line(z) + d, high(z) + ground(d, z) + up, z];
      // Waterfalls down the walls of the canyon.
      if (p[1] > .4) for (let i = 0; i < 4; i++) { const z = z0 + 8 + i * 19 + hash(i, z0) * 8, q = hash(i, z0 + 1) < .5 ? -1 : 1, w = 3 + hash(i, z0 + 2) * 4, steps = [18, 22, 26, 30, 34, 38, 42]; for (let j = 0; j < steps.length - 1; j++) for (let n = 0; n < 3; n++) { const a = steps[j] * q, b = steps[j + 1] * q, za = z + n * w / 3, zb = z + (n + 1) * w / 3; s.quad(Q(a, za, .9), Q(b, za, .9), Q(b, zb, .9), Q(a, zb, .9), [hex('#a8e4f4'), hex('#e4f8ff'), hex('#8cd4ec')][n], .8); } }
      if (p[2] > .5 && z0 < 1100) for (const z of [930, 1050, 1160]) if (z >= z0 && z < z1) torii(s, line(z), high(z) + ground(0, z), z, 3.2);
      if (p[3] > .5) { for (let i = 0; i < 6; i++) { const z = z0 + hash(i, z0) * 78, q = hash(i, z0 + 1) < .5 ? -1 : 1, d = q * (24 + hash(i, z0 + 2) * 60), x = line(z) + d, y = high(z) + ground(d, z); s.box(x, y, z, 8, 3.4, 10, C.white); s.box(x, y + .8, z - 5.05, 2, 1.5, .1, hex('#ffd890'), { glow: 1 }); s.roof(x, y + 3.4, z, 11, 3.2, 12, hex(hash(i, z0 + 3) < .5 ? '#5c6a8c' : '#a05848')); } if (z1 > 1400) for (let z = Math.max(1400, z0); z < z1; z += bike ? 10 : 3) { const x = line(z), y = high(z) + .08; if (bike) s.quad([x - .16, y, z], [x - .16, y, z + 4.5], [x + .16, y, z + 4.5], [x + .16, y, z], C.line, .4); else { s.box(x, y - .1, z, 3.6, .2, .8, C.wood2); [-1, 1].forEach(q => s.box(x + q, y, z + 1.5, .16, .25, 3.1, hex('#d8dee8'))); } } }
    };
    let mine = null;
    const glide = (id, z, tall, trail, side = 1) => ({ id, z, tall, trail, near: 60, path: (t, b) => t > 7 ? null : [side * (26 - t * 5.4) + Math.sin(t) * 5, 17 + Math.sin(t * 1.4) * 6, b.z + 34 - t * 3.5, side] });
    return { line, high, ground, paint, sky, solids, bumps, things, fog: [170, 520], LONG, speed: 41, dive: true, race: true, from: 52, side: z => 24 + 14 * smooth(860, 960, z) + 20 * (1 - smooth(60, 260, z)), top: z => 26 + 34 * (1 - smooth(20, 190, z)) + 10 * smooth(860, 980, z), rings, coins, boxes, balloons, foes: ['jet', 'jet', 'drone', 'bird', 'heli'], ups: [{ kind: 'friend', z: 760, d: 8, h: 14 }, { kind: 'fast', z: 380, d: -3, h: 11 }, { kind: 'shield', z: 1000, d: 0, h: 12 }], wild: [glide(144, 300, 11, '#d8f4ff'), glide(6, 700, 10, '#ffb060', -1), glide(149, 1180, 10, '#c8f0ff')], stay: 2600,
      me({ world, model, b, t, face, over, done }) {
        const open = smooth(LONG - 150, LONG - 90, b.z), flap = Math.sin(t * 24) * .05;
        world.mon(face, b.x, b.y - 1, b.z, 2.5, { lean: b.roll * (over ? .4 : 1.1) + flap * (1 - open), wide: 1.06 + flap, squash: 1 - flap });
        if (open > .02 && done < 1) world.add(model.chute, place(b.x, b.y + 2 + (1 - open) * -1.4, b.z, b.yaw, 0, -b.roll * .5, .5 + open * .75));
        // What to land on, already on its way.
        mine ||= { ride: world.model(bike ? bikeOf(hex('#e0402f')) : trainOf(false)), nose: world.model(trainOf(true)) };
        if (b.z > 1330) { const z = Math.max(b.z + 3 + (LONG - Math.min(b.z, LONG)) * .22, 1420), a = Math.atan2(line(z + 6) - line(z), 6); if (bike) world.add(mine.ride, place(line(z), high(z), z, a, 0, 0, 1.15)); else for (let i = -1; i < 3; i++) { const q = z + i * 24 - 12; world.add(i === 2 ? mine.nose : mine.ride, place(line(q), high(q) + .2, q, a)); } if (!over) for (let i = 0; i < 20; i++) { const q = i / 20 * 6.283 + t * 2, r = 3.4 + (LONG - b.z) * .02; world.dot(line(z) + Math.cos(q) * r, high(z) + (bike ? .4 : 4.2), z + Math.sin(q) * r, .5, C.gold, .9); } }
      },
      air({ world, b, line, high }) { for (let i = 0; i < 16; i++) { const z = 20 + i * 23 + hash(i, 1) * 12; if (z > b.z - 5 && z < b.z + 260) cloud(world, line(z) + (hash(i, 2) - .5) * 90, high(z) + 10 + hash(i, 3) * 26, z, 1.5, .2); } if (parts(b.z)[1] > .3) for (let i = 0; i < 10; i++) { const z = b.z + 10 + i * 11, q = i % 2 ? 1 : -1; world.dot(line(z) + q * 19, high(z) + 1.5, z, 5, [.92, .98, 1], .18); } if (parts(b.z)[2] > .3) for (let i = 0; i < 26; i++) { const z = Math.floor(b.z / 6) * 6 + i * 6, a = world.time * .8 + i * 2; world.dot(line(z) + Math.sin(a + i) * 24, high(z) + ((i * 7.3 - world.time * 3) % 24 + 24) % 24, z, .4, hex('#ffc0d8'), .95); } },
      after({ b, dt, done, line, high }) { const q = Math.min(1, dt * 5); b.v += (26 - b.v) * dt * 2; b.z += b.v * dt; b.d += -b.d * q; b.h += ((bike ? 1.75 : 5) - b.h) * q; b.x = line(b.z) + b.d; b.y = high(b.z) + b.h; b.roll *= 1 - q; b.vd = 0; if (done > .8 && !b.down) { b.down = true; M.sound('clunk'); } }
    };
  }

  /* ---------- the helicopter: over the city at sunset, across the bay with its lanterns, to the islands ---------- */
  function flyTrip() {
    const LONG = 1520, parts = z => { const a = smooth(600, 680, z), b = smooth(1160, 1260, z); return [1 - a, a * (1 - b), b]; };
    const line = z => (Math.sin(z * .0048) * 44 + Math.sin(z * .012) * 12) * smooth(60, 300, z), high = z => 5 - 3 * smooth(600, 680, z);
    function ground(d, z) { const p = parts(z), a = Math.abs(d); return p[1] * (-14 + 0) + p[2] * (-12 + 46 * noise(d / 34, z / 40) * smooth(8, 40, a) + 30 * smooth(70, 200, a)); }
    function paint(d, z, y, steep) { const p = parts(z), a = Math.abs(d), n = noise(d / 9, z / 11), city = a < 7.7 ? (a > 7 ? C.line : C.road) : a < 13 ? C.walk : C.lot, isle = y < 1.4 ? C.sand : steep > .9 ? C.cliff : mix(C.moss, C.grass, n); return [city, hex('#3a7a9c'), isle].reduce((o, c, i) => o.map((v, j) => v + c[j] * p[i]), [0, 0, 0]); }
    const SKY = [['#ff9a78', '#a85a9c', '#2c2c6c', .5, [.92, .82, 1.02], '#ff9a70'], ['#ff8c8c', '#7a4a9c', '#1c2058', .9, [.86, .8, 1.06], '#ff9a80'], ['#ffc894', '#e07a90', '#3c4098', .4, [1.06, .92, .96], '#ffc080']].map(s => [hex(s[0]), hex(s[1]), hex(s[2]), s[3], s[4], hex(s[5])]);
    const sky = z => { const p = parts(z), of = i => [0, 1, 2].map(j => p.reduce((n, w, k) => n + w * SKY[k][i][j], 0)); return { s0: of(0), s1: of(1), s2: of(2), star: p.reduce((n, w, k) => n + w * SKY[k][3], 0), tint: of(4), sun: of(5), lo: hex('#1e3f74') }; };
    const { windows, tree } = S.kit.builder({ line, high, ground }), solids = [], bumps = [], coins = [], rings = [], boxes = [], tone = [['#5c5486', '#6e6498'], ['#4a5c94', '#566aa6'], ['#7c527c', '#8c5e8c'], ['#4c6a8c', '#587aa0'], ['#8a5a68', '#9c6876']];
    const tower = (d, w, z, long, h, i) => { const [a, b] = tone[((i % 5) + 5) % 5]; solids.push({ d, w, z0: z, z1: z + long, y0: h, y1: h, color: hex(a), side: hex(b), build: windows }); };
    for (let i = 0; i < 44; i++) { const s = i % 2 ? 1 : -1, z = 20 + (i >> 1) * 28 + hash(i, 3) * 9; if (z < 560 && !(s > 0 && z > 330 && z < 430)) tower(s * (23 + hash(i, 1) * 9), 15 + hash(i, 4) * 6, z, 16 + hash(i, 5) * 6, 16 + hash(i, 2) * 40, i); }
    for (let i = 0; i < 30; i++) { const s = i % 2 ? 1 : -1, z = 8 + i * 18; if (z < 570) tower(s * (56 + hash(i, 8) * 36), 23, z, 20, 26 + hash(i, 9) * 58, i + 2); }
    [[118, -3, 12, 9], [196, 4, 11, 15], [262, -5, 12, 21], [320, 3, 13, 12], [392, -4, 12, 25], [452, 5, 12, 14], [508, -2, 14, 19]].forEach(([z, d, w, h], i) => tower(d, w, z, 13, h, i + 1));
    bumps.push({ d: 31, z: 380, r: 5, h: 74 });
    // The bridge across the bay: a deck to go over or under, between two towers.
    solids.push({ d: 0, w: 220, z0: 772, z1: 786, y0: 17, y1: 17, under: 2.2, color: C.road, side: hex('#c8d0e4') }); [-30, 30].forEach(d => solids.push({ d, w: 5, z0: 774, z1: 784, y0: 58, y1: 58, color: C.white, side: hex('#d8deee') }));
    const at = (z, d, h) => rings.push({ z, d, h }); at(80, 0, 16); at(150, 8, 20); at(228, -9, 24); at(296, 7, 15); at(384, 12, 27); at(476, -8, 22); at(560, 0, 14); at(690, 10, 9); at(779, 0, 8); at(860, -14, 16); at(945, 12, 24); at(1030, -8, 12); at(1110, 9, 20); at(1210, 0, 14); at(1300, -12, 22); at(1390, 8, 15);
    rings.slice(0, -1).forEach((q, i) => { const n = rings[i + 1]; curve(coins, q.z + 14, n.z - 12, 8.5, s => ({ d: q.d + (n.d - q.d) * smooth(0, 1, s), h: q.h + (n.h - q.h) * smooth(0, 1, s) + Math.sin(s * 3.14) * 4 })); });
    [112, 250, 350, 432, 600, 730, 826, 905, 990, 1075, 1160, 1255, 1345].forEach((z, i) => [-8, 8].forEach(q => boxes.push({ z, d: q + Math.sin(i * 2) * 5, h: 12 + (i * 7) % 13 })));
    for (let i = 0; i < 160; i++) { const z = 1200 + hash(i, 41) * 420, d = (hash(i, 42) - .5) * 180, y = ground(d, z) + high(z); if (y > 2.2) bumps.push({ d, z, r: .8, h: 6, kind: hash(i, 43) < .4 ? 'snowy' : hash(i, 43) < .75 ? 'round' : 'pine', s: 1 + hash(i, 44) * .8 }); }
    const things = (z0, z1, s) => {
      bumps.filter(o => o.kind && o.z >= z0 && o.z < z1).forEach(o => tree(s, o));
      const p = parts((z0 + z1) / 2);
      if (p[0] > .5) for (let z = Math.ceil(z0 / 10) * 10; z < z1; z += 10) { const x = line(z), y = high(z) + .05; s.quad([x - .16, y, z], [x - .16, y, z + 4.5], [x + .16, y, z + 4.5], [x + .16, y, z], C.line, .4); if (hash(z, 1) < .5) { const q = hash(z, 2) < .5 ? -3.4 : 3.4; s.box(x + q, y, z, 2, 1.1, 4.2, tone.map(t => hex(t[0]))[Math.abs(z / 10) % 5]); s.box(x + q, y + .5, z + (q < 0 ? -2.2 : 2.2), 1.5, .3, .1, q < 0 ? hex('#ff5048') : hex('#fff4c0'), { glow: 1 }); } }
      // A red and white tower with its lights on.
      if (z0 <= 380 && z1 > 380) { const x = line(380) + 31, y = high(380), red = hex('#ff6038'); [[0, 9, 14], [14, 5.6, 16], [30, 3.6, 16], [46, 2, 16], [62, .9, 12]].forEach(([h, r, t], i) => { const n = [5.6, 3.6, 2, .9, .1][i]; for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) s.quad([x + a * r, y + h, 380 + b * r], [x + a * n, y + h + t, 380 + b * n], [x + a * n + .5, y + h + t, 380 + b * n], [x + a * r + .7, y + h, 380 + b * r], i % 2 ? C.white : red, .75); s.box(x, y + h + t - .8, 380, n * 2.5, .9, n * 2.5, i % 2 ? red : C.white, { glow: .8 }); for (let j = 1; j < 4; j++) { const q = r + (n - r) * j / 4; s.box(x, y + h + t * j / 4, 380 - q, q * 2, .3, .3, i % 2 ? C.white : red, { glow: .7 }); } }); }
      // A big wheel by the water, and the bridge's cables.
      if (z0 <= 640 && z1 > 640) { const x = line(640) - 44, y = 26, n = 20; for (let i = 0; i < n; i++) { const a = i / n * 6.2832, b = (i + 1) / n * 6.2832, P = (q, r) => [x + Math.cos(q) * r, y + Math.sin(q) * r, 640]; s.quad(P(a, 20), P(a, 21), P(b, 21), P(b, 20), [hex('#ff70a0'), hex('#70d0ff'), hex('#ffe070')][i % 3], 1); s.quad([x, y, 640], P(a, 20), P(a + .03, 20), [x, y + .2, 640], C.white, .8); s.box(x + Math.cos(a) * 21, y + Math.sin(a) * 21 - 1.8, 640, 1.8, 1.8, 1.8, hex('#fff0c0'), { glow: 1 }); } [-1, 1].forEach(q => s.quad([x + q * 12, 0, 640], [x, y, 640], [x + .8, y, 640], [x + q * 12 + 1, 0, 640], C.white, .6)); }
      if (z0 <= 780 && z1 > 780) for (const q of [-1, 1]) for (let i = 0; i < 16; i++) { const f = d => high(780) + 58 - Math.sin(hold((Math.abs(d) < 30 ? 30 - Math.abs(d) : Math.abs(d) - 30) / (Math.abs(d) < 30 ? 60 : 80), 0, 1) * 1.57) * 38, a = -90 + i * 11.4, b = a + 11.4, x = line(780), z = 780 + q * 4; s.quad([x + a, f(a), z], [x + b, f(b), z], [x + b, f(b) + .5, z], [x + a, f(a) + .5, z], C.white, .7); s.box(x + a, high(780) + 17, z, .25, f(a) - high(780) - 17, .25, C.white, { glow: .5 }); s.ball(x + a, f(a) + .4, z, .7, hex('#ffe8a0'), { glow: 1 }); }
      // Boats with their lights on.
      if (p[1] > .5) for (let i = 0; i < 3; i++) { const z = z0 + 10 + i * 25, d = (hash(i, z0) - .5) * 150, x = line(z) + d; if (Math.abs(z - 780) < 14) continue; s.box(x, -.4, z, 4, 1.7, 12, C.wood2, { taper: 1.15 }); s.box(x, 1.4, z, 3, 1.8, 6, hex('#e0402f')); s.roof(x, 3.2, z, 4, 1.4, 7, C.dark); for (let j = 0; j < 4; j++) for (const q of [-1.9, 1.9]) s.ball(x + q, 2.6, z - 3 + j * 2, .5, hex('#ffb050'), { glow: 1 }); }
    };
    const glow = Array.from({ length: 150 }, (_, i) => ({ z: 640 + hash(i, 51) * 760, d: (hash(i, 52) - .5) * 150, h: 4 + hash(i, 53) * 60, s: hash(i, 54) }));
    return { line, high, ground, paint, sky, solids, bumps, things, water: 0, waves: .5, fog: [170, 480], fuji: [-60, -46], LONG, speed: 35, from: 20, hearts: 5, side: z => 15 + 22 * smooth(620, 720, z), top: () => 40, rings, coins, boxes, foes: ['heli', 'heli', 'jet', 'drone'], bird: 278,
      ups: [{ kind: 'fast', z: 170, d: -6, h: 23 }, { kind: 'heart', z: 276, d: 9, h: 20 }, { kind: 'shield', z: 420, d: 0, h: 31 }, { kind: 'heart', z: 540, d: -9, h: 12 }, { kind: 'friend', z: 850, d: 6, h: 20 }, { kind: 'heart', z: 960, d: -6, h: 16 }, { kind: 'fast', z: 1050, d: 8, h: 12 }, { kind: 'shield', z: 1140, d: -4, h: 24 }, { kind: 'heart', z: 1250, d: 6, h: 18 }],
      wild: [{ id: 130, z: 730, tall: 19, near: 96, path: t => t > 2.8 ? null : [30 - Math.sin(t / 2.8 * 3.14) * 34, -8 + Math.sin(t / 2.8 * 3.14) * 30, 730, 0, -Math.cos(t / 2.8 * 3.14) * .8], trail: '#c8ecff' }, { id: 130, z: 1090, tall: 19, near: 96, path: t => t > 2.8 ? null : [-30 + Math.sin(t / 2.8 * 3.14) * 34, -8 + Math.sin(t / 2.8 * 3.14) * 30, 1090, 1, Math.cos(t / 2.8 * 3.14) * .8], trail: '#c8ecff' }, { id: 146, z: 1010, tall: 11, near: 70, path: (t, b) => t > 8 ? null : [-28 + t * 7, 22 + Math.sin(t) * 6, b.z + 40 - t * 2, 1], trail: '#ffa040' }],
      me({ world, model, b, t, face }) { world.add(model.copter, place(b.x, b.y, b.z, b.yaw, .1 + b.vh * -.012, -b.roll * .75)); world.add(model.blade, place(b.x + Math.sin(b.roll * .75) * 2.6, b.y + 2.7, b.z - 1, t * 26, 0, 0, .85), null, .5); world.mon(face, b.x + Math.sin(b.roll * .75) * .5, b.y + .1, b.z - .1, 2.5, { lean: b.roll * .7, front: 3.4 }); },
      air({ world, b, t, line, high }) { for (const o of glow) { if (o.z < b.z - 4 || o.z > b.z + 300) continue; const x = line(o.z) + o.d + Math.sin(t * .4 + o.s * 9) * 2, y = high(o.z) + o.h + Math.sin(t * .6 + o.s * 7) * 1.6; world.dot(x, y, o.z, 2.2, hex('#ffb050'), .95); world.dot(x, y + .3, o.z, 6, hex('#ff8a40'), .18); } if (Math.sin(t * 5) > 0) world.dot(line(380) + 31, high(380) + 75, 380, 2.4, hex('#ff5040'), 1); },
      after({ b, dt, line, high }) { b.v += (30 - b.v) * dt; b.z += b.v * dt; b.h += (24 - b.h) * dt; b.d += -b.d * dt; b.x = line(b.z) + b.d; b.y = high(b.z) + b.h; b.roll *= 1 - dt * 3; b.vd = b.vh = 0; }
    };
  }

  /* ---------- the two parts of the story ---------- */
  const oldFly = S.scenes.fly, oldDive = S.scenes.dive;
  async function where(g) {
    g.layer.replaceChildren();
    await g.say('fly.where', g.hero);
    const to = await g.ask('', [['ski', 'Land on Mount Fuji and ski'], ['boat', 'Land by the ocean and take a boat'], ['train', 'Skydive onto a train'], ['bike', 'Skydive onto a motorcycle']]);
    if (to === 'ski' || to === 'boat') return g.go(to);
    g.unflag('totrain', 'tobike'); g.flag('to' + to); g.go('dive');
  }
  S.scene('fly', { chapter: 2, step: 27, name: 'Flying out', skip: g => where(g), async run(g) { if (!(await S.flight(g, { ...flyTrip(), talk: 'fly.start' }))) return oldFly.run(g); await where(g); } });
  S.scene('dive', { chapter: 2, step: 28, name: 'Skydiving', skip: g => g.go(g.has('totrain') ? 'rails' : 'bike'), async run(g) { const bike = !g.has('totrain'); if (!(await S.flight(g, { ...diveTrip(bike), talk: 'dive.start' }))) return oldDive.run(g); g.go(bike ? 'bike' : 'rails'); } });
})();
