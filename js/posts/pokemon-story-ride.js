/* Story: the engine the skis and the boat run on (S.race). Slide to steer. There are others racing, and police to shoot at.
   Nothing here can be lost: getting hit costs points and time. The rides are in pokemon-story-wild.js and the world they're drawn in is
   pokemon-world.js. The motorcycle has its own: pokemon-story-bike.js. */
(() => {
  const S = PokemonStory, M = PokemonMinis, W3 = PokemonWorld, { mix: shuffle } = M;
  const { dog, wear } = S, { hex, hold, hash, place } = W3;
  const { C, stand, cityCar, truckOf, trainOf, crateOf, coneOf, barrelOf, bikeOf, carOf, heliOf, bladeOf, coinOf, fujiOf } = S.kit, G = 15.5;

  /* ---------- the ride ---------- */
  /* R says what's different about each way out: the land (line, high, ground, paint, sky, layout, scenery), what's ridden (models, seat),
     how it moves (gears, top, slick, sea, sink), and who turns up (events, movers, traffic, chase). */
  S.race = async (g, R) => {
    const { LONG, EDGE, SKY, line, high, ground } = R, map = R.layout(), world = W3.open(g.root, { line, high, ground, paint: R.paint, sky: R.sky, water: 0, waves: .35, fog: [120, 430], reach: 6, solids: map.solids, bumps: map.bumps, things: R.scenery(map), ...R.world });
    if (!world) return R.old.run(g);
    // On the sea, what's under the boat is a wave.
    if (R.sea) { const land = world.floor; world.floor = (x, z, y) => { const f = land(x, z, y), w = world.wave(x, z); if (w > f.y) { f.y = w; f.what = null; } return f; }; }
    g.unflag('byski', 'byboat', 'bytrain', 'bybike'); g.flag(R.flag);
    g.see = true;
    const motor = R.quiet ? { set() {}, stop() {} } : S.motor(), slope = z => (high(z + 9) - high(z)) / 9;
    g.leave = () => { motor.stop(); world.close(); };
    const TEAM = ['#3f8ae0', '#38b060', '#e8a820'], PAINT = ['#e8e8ee', '#3f7ac8', '#e0b030', '#4fa870', '#b05a90'], made = f => world.model(f), model = { me: made(bikeOf(hex('#e0402f'))), car: made(carOf), cop: made(bikeOf(hex('#f0f2f8'))), heli: made(heliOf), blade: made(bladeOf), coin: made(coinOf), fuji: made(fujiOf), truck: made(truckOf), wagon: made(trainOf(false)), nose: made(trainOf(true)), crate: made(crateOf), cone: made(coneOf), barrel: made(barrelOf), traffic: PAINT.map(c => made(cityCar(hex(c)))), ...R.models?.(made) }, racerBikes = TEAM.map(c => made((R.racer || bikeOf)(hex(c))));
    const nets = [], cars = [], b = { x: line(8), y: high(8), z: 8, v: 0, vy: 0, yaw: 0, dir: 0, air: 0, spin: 0, flip: 0, turn: 0, lean: 0, pitch: 0, squash: 0, boost: 0, safe: 0, slope: 0, drift: 0, charge: 0, hard: 0, wheelie: 0, up: 0, gear: 1, star: 0, shield: 0, out: 0 };
    const riders = shuffle(g.deck.who.filter(id => id !== g.hero)).slice(0, 3).map((id, i) => ({ id, i, z: 14 + i * 5, d: [-4.5, 4.5, -1.5][i], x: 0, y: 5, v: 0, base: 40 + i * 1.7, out: 0, vy: 0, ball: 0, rush: 0, item: 0 }));
    // Trucks to ride up on, and the train that comes alongside.
    const movers = (R.movers || []).map(m => ({ ...m, w: 3.4, long: 15, base: 0, h: q => q < 5 ? .15 + q * .45 : q > 12 ? 2.42 + (q - 12) * .46 : 2.42 })), train = { d: 24, z: 380, v: 0, w: 3.6, long: 120, base: 4.2, h: () => 3.6, train: true }, rolling = R.train ? [...movers, train] : movers;
    const events = R.events.map(e => ({ ...e, t: 0, list: [] })), beasts = [];
    const stuff = Array.from({ length: 92 }, (_, i) => { const z = 60 + i * 22.5 + hash(i, 21) * 12, s = hash(i, 22) < .5 ? -1 : 1, n = 1 + Math.floor(hash(i, 23) * 3); return Array.from({ length: n }, (_, j) => ({ z: z + j * .3, d: s * (4.6 + hash(i, 24) * 6) + j * 1.7, kind: R.stuff(z, i) })); }).flat().filter(o => !map.solids.some(q => o.z > q.z0 - 3 && o.z < q.z1 + 3 && Math.abs(o.d - q.d) < q.w / 2 + 1.5) && (R.sea || ground(o.d, o.z) + high(o.z) > .5));
    let playing = false, over = false, next = 130, nextCar = 60, cam = null, wide = 1.3, best = 0, roof = null, cx = 0, done = 0, pull = 0, told = 0, go = 9, count = '';
    const tag = document.createElement('span'); tag.className = 'yen'; g.tools = [tag];
    const out = S.outing(g, world, b, { riders, reach: 85 }), { pop, burst, land, foes, bits } = out, bag = S.bag(use), pad = S.pad(g, out, { gears: !!R.gears, bag });
    // Item boxes, three across the road and some in places that are harder to get to.
    const boxes = R.boxes.flatMap(z => [-4.6, 0, 4.6].map(d => ({ z, d }))).concat(R.far.map(([z, d]) => ({ z, d }))).filter(o => !map.solids.some(q => q.y0 < 3 && o.z > q.z0 - 1 && o.z < q.z1 + 1 && Math.abs(o.d - q.d) < q.w / 2 + 1));
    const thrown = [], drops = [], bolts = [];
    out.more = () => beasts.filter(o => o.hp > 0);
    R.events.forEach(e => g.ready({ id: e.id }));
    const turnTo = (a, b_, q) => a + (b_ - a) * hold(q, 0, 1), roadAt = z => Math.atan2(line(z + 6) - line(z - 2), 8), say = Math.random;
    const puff = (o, more = {}) => { if (bits.length < 300) bits.push({ x: b.x, y: b.y + .3, z: b.z, vx: 0, vy: 1, vz: 0, r: .5, t: 0, life: .5, color: [1, 1, 1], ...o, ...more }); };

    // What's under x, z: the ground, something built, or something moving.
    function floor(x, z, y) {
      const f = world.floor(x, z, y), d = x - line(z);
      for (const m of rolling) { const q = z - m.z; if (q < 0 || q > m.long || Math.abs(d - m.d) > m.w / 2 + .25 || m.train && (z < 503 || z > 950)) continue; const t = high(z) + m.base + m.h(q); if (t <= y && t > f.y) { f.y = t; f.what = m; } }
      return f;
    }

    /* ---------- riding ---------- */
    function back() { let to = b.z + 14; while (!R.sea && ground(0, to) < -1.5) to += 6; b.z = to; b.x = line(to); b.y = high(to) + 3; b.vy = 0; b.v = 20; b.yaw = b.dir = roadAt(to); b.safe = 2; b.spin = b.flip = 0; b.air = .01; }
    function lose(n) { if (out.points > 0) pop('', -Math.min(out.points, n), '#ff8078'); }
    const safe = () => { if (b.star > 0) return true; if (b.shield > 0) { b.shield = 0; b.safe = 1; burst(b.x, b.y + 1.2, b.z, 24, hex('#ffe070'), 10, .7); M.sound('clunk'); return true; } return b.safe > 0; };
    function crash(side, soft) { if (safe()) return; b.safe = 1.2; b.v *= soft ? .78 : .45; b.yaw = b.dir = hold(b.dir + side * .3, -1.2, 1.2); b.drift = b.charge = b.wheelie = 0; out.shake = 1; M.sound('punch'); burst(b.x, b.y + 1, b.z, 14, C.gold, 9); lose(30); }
    // Slipping or being caught: a spin on the spot, then on again.
    function slip() { if (safe()) return; b.out = 1; b.safe = 2; b.drift = b.wheelie = 0; out.shake = .8; M.sound('bad'); lose(30); }

    /* ---------- items ---------- */
    const everyone = () => [...riders.filter(o => !(o.out > 0 || o.ball > 0)), ...foes.filter(o => !o.gone), ...out.more().filter(o => !o.gone)];
    const boom = (x, y, z) => { burst(x, y + 1, z, 34, hex('#ffb040'), 16, 1.5); burst(x, y + 1, z, 18, hex('#fff4c0'), 11, 1); out.shake = Math.max(out.shake, .8); M.sound('punch'); };
    const knock = (o, by) => { if (o.id && !o.hp) { if (o.out > 0) return; o.out = 2.4; o.vy = 7; if (by === b) pop(M.nameOf(o.id), 100, '#f8d038'); } else if (o.hp > 0) { o.hp = 0; land({ o, kind: 'force' }); } };
    function use(name) {
      if (over) return; M.sound('flick');
      if (name === 'speed') { b.boost = 2.2; M.sound('crown'); } if (name === 'star') { b.star = 6.5; M.sound('crown'); } if (name === 'repel') { b.shield = 14; M.sound('good'); }
      if (name === 'ball') { const o = everyone().filter(o => o.z > b.z + 1 && o.z < b.z + 90 && o.kind !== 'leap').sort((p, q) => p.z - q.z)[0] || everyone().filter(o => Math.abs(o.z - b.z) < 20 && o.kind !== 'leap')[0]; thrown.push({ what: 'ball', by: b, to: o, x: b.x, y: b.y + 1.6, z: b.z + 1, t: 0, a: b.dir, v: b.v + 42 }); }
      if (name === 'voltorb') thrown.push({ what: 'voltorb', by: b, x: b.x, y: b.y + .4, z: b.z + 2, t: 0, a: b.dir, v: b.v + 20, d: b.x - line(b.z) });
      if (name === 'berry') drops.push({ x: b.x, y: b.y, z: b.z - 3, by: b, t: 0 });
      if (name === 'bolt') { everyone().filter(o => o.z > b.z - 40 && o.z < b.z + 190).forEach(o => { bolts.push({ o, t: 0 }); knock(o, b); }); out.shake = 1; M.sound('zap'); M.sound('punch'); }
    }
    // One of the racers uses something: on you when they're behind, for the road behind them when they're ahead.
    function theirs(r) { const gap = r.z - b.z; if (gap < -2 && gap > -70 && say() < .75) { thrown.push({ what: 'ball', by: r, to: b, x: r.x, y: r.y + 1.6, z: r.z + 1, t: 0, a: 0, v: b.v + 30 }); M.sound('bad'); } else if (gap > 4 && gap < 90 && say() < .7) drops.push({ x: r.x, y: r.y, z: r.z - 3, by: r, t: 0 }); else r.rush = 2; }
    function items(dt, t) {
      const place = [b, ...riders].sort((p, q) => q.z - p.z).indexOf(b) + 1;
      for (const o of boxes) {
        if (o.got > 0) { o.got -= dt; continue; } if (o.z < b.z - 40 || o.z > b.z + 170) continue;
        o.x = line(o.z) + o.d; o.y ??= floor(o.x, o.z, high(o.z) + 14).y + (o.d === 24 ? 3.6 : 0);
        if (Math.abs(o.z - b.z) < 2.4 && Math.abs(o.x - b.x) < 2 && Math.abs(o.y - b.y) < 3) { o.got = 3; burst(o.x, o.y + 1.4, o.z, 16, hex('#ffe070'), 9, .7); M.sound('coin'); if (!bag.get(place)) out.points += 10; continue; }
        for (const r of riders) if (!(r.out > 0) && !r.item && Math.abs(o.z - r.z) < 1.6 && Math.abs(o.x - r.x) < 2.6) { o.got = 3; r.item = 1.5 + say() * 4; }
        world.mon(stand('box'), o.x, o.y + .7 + Math.sin(t * 3 + o.z) * .16, o.z, 1.9, { wide: .72 + Math.abs(Math.sin(t * 2.4 + o.d)) * .28 }); world.shadow(o.x, o.y, o.z, 1);
      }
      for (const r of riders) if (r.item && !(r.out > 0) && (r.item -= dt) <= 0) { r.item = 0; theirs(r); }
      for (const o of [...thrown]) {
        o.t += dt; const end = () => thrown.splice(thrown.indexOf(o), 1), mine = o.by === b;
        if (o.what === 'ball') {
          const q = o.to; if (q && !q.gone && (mine || o.t < .9)) { const D = Math.max(.1, Math.hypot(q.x - o.x, q.z - o.z)), step = Math.min(D, o.v * dt), up = (q.v || 0) * dt; o.x += (q.x - o.x) / D * step; o.z += (q.z - o.z) / D * step + (mine ? up * .5 : 0); o.y += (q.y + 1.2 - o.y) * Math.min(1, dt * 7); o.a = Math.atan2(q.x - o.x, q.z - o.z); if (D < 2.2) { end(); if (q === b) slip(); else grab(q); continue; } }
          else { o.x += Math.sin(o.a) * o.v * dt; o.z += Math.cos(o.a) * o.v * dt; o.y = Math.max(floor(o.x, o.z, o.y + 2).y + .7, o.y - dt * 4); if (!mine && Math.hypot(b.x - o.x, b.z - o.z) < 1.5 && Math.abs(b.y - o.y) < 2.4) { end(); slip(); continue; } }
          world.mon(stand('ball'), o.x, o.y - .5, o.z, 1.25, { lean: o.t * 14 }); puff({ x: o.x, y: o.y, z: o.z, vz: o.v * .4, vy: 0, r: .5, life: .3, color: mine ? [1, 1, 1] : hex('#ff6050') }); if (o.t > 3) end();
        } else {
          o.z += o.v * dt; o.d *= 1 - dt * .2; o.x = line(o.z) + o.d; const f = floor(o.x, o.z, o.y + 2).y; o.y = Math.max(f, o.y - dt * 9); world.mon(g.ready({ id: 100 }) || stand('voltorb'), o.x, o.y, o.z, 1.9, { lean: o.t * 12, flash: o.t > 1.6 && Math.sin(t * 40) > 0 ? [1, 1, 1] : null }); world.shadow(o.x, f, o.z, 1.2);
          const close = everyone().filter(q => Math.hypot(q.x - o.x, q.z - o.z) < 13 && Math.abs(q.y - o.y) < 14); if (close.some(q => Math.hypot(q.x - o.x, q.z - o.z) < 4) || cars.some(q => !q.gone && Math.hypot(q.x - o.x, q.z - o.z) < 3) || o.t > 2.3) { boom(o.x, o.y, o.z); close.forEach(q => knock(q, b)); cars.forEach(q => { if (!q.gone && Math.hypot(q.x - o.x, q.z - o.z) < 12) { q.gone = .01; q.vy = 15; q.go = (Math.sign(q.x - o.x) || 1) * 8; pop('', 50, '#ffb040'); } }); end(); }
        }
      }
      for (const o of [...drops]) { o.t += dt; if (o.z < b.z - 90) { drops.splice(drops.indexOf(o), 1); continue; } world.mon(stand('berry'), o.x, o.y, o.z, 1.5, { squash: 1 + Math.sin(t * 5) * .05 }); world.shadow(o.x, o.y, o.z, .9); const over_ = q => (q !== o.by || o.t > 1.5) && Math.abs(q.x - o.x) < 1.5 && Math.abs(q.z - o.z) < 1.8 && Math.abs(q.y - o.y) < 1.5, hit = over_(b) ? b : [...riders.filter(q => !(q.out > 0)), ...foes.filter(q => !q.gone && q.kind !== 'heli')].find(over_); if (hit) { drops.splice(drops.indexOf(o), 1); burst(o.x, o.y + .5, o.z, 10, hex('#f8bcd4'), 7, .6); if (hit === b) slip(); else knock(hit, o.by); } }
      for (const o of [...bolts]) { o.t += dt; for (let i = 0; i < 26; i++) world.dot(o.o.x + (say() - .5) * 1.4, o.o.y + i * 1.3, o.o.z + (say() - .5), 1.6, i % 3 ? hex('#ffe85a') : [1, 1, 1], 1 - o.t * 2); if (o.t > .45) bolts.splice(bolts.indexOf(o), 1); }
      // The star's sparkle and the shield's ring.
      if (b.star > 0) { b.star -= dt; for (let i = 0; i < 3; i++) puff({ x: b.x + (say() - .5) * 2, y: b.y + say() * 2.6, z: b.z + (say() - .5) * 2, vx: 0, vy: 2, vz: b.v * .7, r: .55, life: .5, color: hex(['#ffe050', '#ff80b0', '#70e0ff', '#a0ff90'][Math.floor(say() * 4)]) }); }
      if (b.shield > 0) { b.shield -= dt; for (let i = 0; i < 20; i++) { const a = i / 20 * 6.283 + t * 3; world.dot(b.x + Math.cos(a) * 1.9, b.y + 1.3 + Math.sin(a * 2 + t) * .7, b.z + Math.sin(a) * 1.9, .42, hex('#ffe070'), b.shield < 3 ? .5 + Math.sin(t * 16) * .4 : .9); } }
    }
    // Into the ball they go. The police stay in it.
    function grab(o) { burst(o.x, o.y + 1, o.z, 18, hex('#ff8070'), 8, .8); M.sound('clunk'); if (o.id && !o.hp) { o.ball = 2.6; pop(M.nameOf(o.id), 100, '#ff8c78'); } else if (o.kind === 'heli' || o.kind === 'car' || o.kind === 'cop') { const i = foes.indexOf(o); if (i >= 0) foes.splice(i, 1); drops.caught = [...(drops.caught || []), { x: o.x, y: o.y, z: o.z, t: 0, vy: 8 }]; pop('Caught', 250, '#ff8c78'); } else { o.hp = 0; land({ o, kind: 'force' }); } }
    function smash(o) { o.gone = true; burst(o.x, o.y + .8, o.z, 12, o.kind === 'cone' ? hex('#ff7028') : o.kind === 'barrel' ? hex('#3f8ad0') : C.wood, 9, .7); out.points += 20; M.sound('clunk'); }
    function ride(dt) {
      const air = b.air > 0, road = roadAt(b.z), off = !R.open && !b.on && Math.abs(b.x - line(b.z)) > 8.5, icy = R.icy(b.z), gas = !(pad.pull > .3);
      b.safe -= dt;
      b.boost -= dt; b.out -= dt;
      const steer = b.out > 0 ? 0 : pad.steer, brake = pad.pull > .3, fast = b.boost > 0 || b.star > 0;
      // Six gears. Each has its own top speed and pulls hardest when the engine turns fast. Changing up just before the top gives a push.
      const was = b.v; let limit, rev;
      if (!R.gears) { limit = R.top + (pad.pull < -.3 ? 9 : 0); rev = b.v / limit; b.gear = 4; } else {
      const TOP = [14, 23, 31, 39, 46, 54]; b.shift = (b.shift || 0) - dt;
      const up = () => { b.gear++; b.shift = .12; b.jolt = .16; M.sound('tick'); };
      if (b.v < (TOP[b.gear - 2] || 0) * .74) b.gear--;
      if (fast && b.gear < 6 && b.v > TOP[b.gear - 1] * .9) b.gear++;
      limit = TOP[b.gear - 1] * (off && !fast ? .84 : 1); rev = b.v / limit;
      if (pad.auto) { if (rev > .93 && b.gear < 5 && b.shift < 0) up(); } else if ((b.late = rev > .95 && b.gear < 5 ? (b.late || 0) + dt : 0) > 2.2) { b.late = 0; up(); }
      else if (pad.shift > 0 && b.gear < 6 && b.shift < 0) { pad.shift = 0; up(); if (rev > .8) { b.boost = Math.max(b.boost, .4); told++; if (told < 4 || told % 5 === 0) pop('Good shift', 20, '#7df0a0'); else out.points += 20; M.sound('coin'); } }
      }
      if (!air) {
        if (b.out > 0) b.v -= b.v * 1.5 * dt; else if (fast) b.v += 44 * Math.max(0, 1 - b.v / (b.boost > 0 ? 66 : 58)) * dt; else if (brake) b.v -= 34 * pad.pull * dt;
        else if (b.v < limit) b.v += [30, 23, 19, 16, 13, 10][b.gear - 1] * hold(.4 + rev * .9, .4, 1.15) * Math.min(1, (1 - b.v / limit) * 9 + .1) * (b.shift > 0 ? .1 : 1) * dt; else b.v -= 13 * dt;
        b.v -= Math.sin(Math.atan(b.slope)) * 7 * dt; if (b.drift) b.v -= 2.5 * dt;
      }
      b.v = Math.max(0, b.v); pad.gear = b.gear; pad.rev = rev;
      pull += ((b.v - was) / Math.max(dt, .004) - pull) * Math.min(1, dt * 6);
      // Steering turns the bike. The way it's going follows as fast as the tires can hold.
      b.turn += (Math.sign(steer) * Math.abs(steer) ** 1.35 - b.turn) * Math.min(1, dt * 11);
      b.hard = Math.abs(steer) > .7 ? b.hard + dt : 0;
      if (!air && !b.drift && b.v > 21 && (b.hard > .3 || brake && Math.abs(steer) > .4)) { b.drift = Math.sign(steer); b.charge = 0; M.sound('flick'); }
      if (b.drift && (Math.abs(steer) < .3 || b.v < 14 || Math.sign(steer) !== b.drift || air)) { if (b.charge > .55 && !air) { const n = b.charge > 1.4 ? 2 : 1; b.boost = n * .65; pop('Drift', 60 * n + Math.round(b.charge * 20), n > 1 ? '#ffb040' : '#8cdcff'); M.sound('coin'); } b.drift = 0; }
      if (b.drift) b.charge += dt * Math.abs(steer);
      b.yaw += b.turn * (air ? .6 : b.drift ? 2.5 : 1.75 - b.v * .009) * Math.min(1, b.v / 7) * (1 - b.wheelie * .7) * dt;
      if (Math.abs(steer) < .1 && !air) b.yaw += (road - b.yaw) * Math.min(1, dt * (off ? .5 : 1.7));
      b.yaw = hold(b.yaw, road - 1.2, road + 1.2);
      b.dir = turnTo(b.dir, b.yaw, dt * (air ? 2 : b.drift ? 2.3 : R.slick || (icy ? 5 : 11)));
      // Pulling up lifts the front wheel.
      const lift = R.gears && !air && !brake && pad.pull < -.35 && b.v > 8 && !b.drift; b.wheelie = turnTo(b.wheelie, lift ? .62 : 0, dt * 6); if (lift && b.wheelie > .3) { b.up += dt; } else if (b.up > 0) { if (b.up > .7) pop('Wheelie', Math.round(b.up * 50), '#c8a8ff'); b.up = 0; }

      const nx = b.x + Math.sin(b.dir) * b.v * dt, nz = b.z + Math.cos(b.dir) * b.v * dt, hit = world.wall(nx, nz, b.y);
      if (hit?.o.kind) { crash(hit.side, true); hit.o.gone = true; setTimeout(() => { hit.o.gone = false; }, 900); b.x = nx; b.z = nz; }
      else if (hit) {
        const edge = line(nz) + hit.o.d + hit.side * (hit.o.w / 2 + .9), front = world.topOf(hit.o, hit.o.z0);
        if (b.z > hit.o.z0) { b.x = edge; b.z = nz; b.v *= 1 - dt * .9; b.dir += (road - b.dir) * Math.min(1, dt * 12); b.yaw += (road + hit.side * .06 - b.yaw) * Math.min(1, dt * 9); if (say() < dt * 30) burst(b.x - hit.side * .8, b.y + .8, b.z, 1, C.gold, 5, .4); }
        else if (front - b.y < 3.2 && air) { b.y = front + .1; b.vy = Math.max(b.vy, 2); b.x = nx; b.z = Math.max(nz, hit.o.z0 + .1); }
        else { crash(hit.side); b.x += hit.side * 48 * dt; b.z -= .5; }
      } else { b.x = nx; b.z = nz; }
      // The side or the back of something moving.
      for (const m of rolling) { const q = b.z - m.z, d = b.x - line(b.z) - m.d; if (q < -.6 || q > m.long || Math.abs(d) > m.w / 2 + .7 || m.train && (b.z < 503 || b.z > 950)) continue; const t = high(b.z) + m.base + m.h(hold(q, 0, m.long)); if (t > b.y + 1.3 && t - m.base < b.y + 9 && b.y > high(b.z) + m.base - 2) { const s = Math.sign(d) || 1; b.x = line(b.z) + m.d + s * (m.w / 2 + .8); b.v *= 1 - dt; if (say() < .3) burst(b.x - s, b.y + 1, b.z, 1, C.gold, 5, .4); } }
      const d = b.x - line(b.z); if (Math.abs(d) > 118) { b.x = line(b.z) + Math.sign(d) * 118; b.yaw += (road - b.yaw) * dt * 4; }

      const f = floor(b.x, b.z, b.y + 1.2), under = f.y;
      if (!air) {
        const drop = b.y - under;
        if (drop > .32 + b.v * dt * .35) { b.air = .001; b.vy = hold(b.slope * b.v * 1.08, -2, 19); b.spin = b.flip = 0; if (b.vy > 3) M.sound('jump'); }
        else { b.slope += ((under - b.y) / Math.max(.004, b.v * dt || 1) - b.slope) * Math.min(1, dt * 16); b.slope = hold(b.slope, -1, .62); b.y = under; b.on = f.what; if (f.what && f.what !== roof && !f.what.found && (f.what.train || f.what.long || f.what.y0 > 3)) { f.what.found = true; pop(f.what.train ? 'Train' : '', f.what.train ? 500 : 100, '#7df0a0'); M.sound('coin'); } roof = f.what; }
      }
      if (b.air > 0) {
        b.air += dt; b.vy -= (gas ? G : 23) * dt; b.y += b.vy * dt; b.on = null;
        if (Math.abs(steer) > .55) b.spin += b.turn * 6.2 * dt; if (Math.abs(pad.pull) > .3) b.flip += pad.pull * 7.4 * dt;
        if (b.y <= under) {
          const t = b.air, turns = Math.floor(Math.abs(b.spin) / 6.283 + .25), flips = Math.floor(Math.abs(b.flip) / 6.283 + .3);
          b.y = under; b.air = 0; b.squash = Math.min(.45, -b.vy * .024); b.slope = 0; b.spin = b.flip = 0; burst(b.x, b.y + .3, b.z, 12, [.95, .9, .82], 6, .7); out.shake = Math.max(out.shake, Math.min(.7, -b.vy * .03)); M.sound('clunk');
          if (t > .75) { pop('Jump', Math.round(t * 60) * (1 + turns + flips), '#8cdcff'); best = Math.max(best, t); }
          if (turns) pop(`${turns * 360}\u00b0`, 200 * turns, '#f8d038'); if (flips) pop('Flip', 300 * flips, '#f8d038'); if (turns || flips) { b.boost = .8; M.sound('win'); }
        }
      }
      R.each?.({ g, b, dt, t: world.time, world, out, pad, slip, crash, puff, burst, pop, riders, playing });
      if (R.sink(b, under)) { burst(b.x, .5, b.z, 40, hex('#d8f0ff'), 12, .9); M.sound('splash'); lose(50); back(); }

      // Gates, coins, and things to ride through.
      map.gates.forEach(q => { if (!q.hit && b.z > q.z && b.z - q.z < 4 && Math.abs(b.x - line(q.z) - q.d) < 5 && b.y - high(q.z) < 7) { q.hit = true; b.boost = 1.3; if (!q.quiet) { pop('Boost', 50, '#ff8c78'); M.sound('crown'); } } });
      for (const q of map.coins) { if (q.got || Math.abs(q.z - b.z) > 6) continue; const y = high(q.z) + q.h + (q.rel ? 0 : world.floor(line(q.z) + q.d, q.z, high(q.z) + 12).y - high(q.z)); if (Math.hypot(line(q.z) + q.d - b.x, y - b.y - .8, q.z - b.z) < 2.9) { q.got = true; out.points += 10; M.sound('coin'); burst(b.x, y, q.z, 4, C.gold, 5, .35); } }
      for (const o of stuff) if (!o.gone && Math.abs(o.z - b.z) < 2.2) { o.x = line(o.z) + o.d; if (Math.abs(o.x - b.x) < 1.6 && Math.abs(o.y - b.y) < 1.6) smash(o); }

      // Smoke, sparks and flames from the back wheel.
      const bx = b.x - Math.sin(b.yaw) * 1.1, bz = b.z - Math.cos(b.yaw) * 1.1, vz = b.v * .3;
      if (b.drift) { for (let i = 0; i < 2; i++) puff({ x: bx, z: bz, vx: (say() - .5) * 3 - b.drift * 3, vy: 1.4, vz, r: .8 + say() * .6, life: .6, soft: true, color: R.dust || (icy ? [1, 1, 1] : [.9, .88, .94]) }); if (b.charge > .55) puff({ x: bx, z: bz, vx: -b.drift * 6 + (say() - .5) * 4, vy: 3 + say() * 3, vz: b.v * .7, r: .45, life: .35, color: b.charge > 1.4 ? hex('#ff9030') : hex('#58c8ff') }); }
      else if (!air && gas && b.v > 5 && say() < dt * (b.v < 20 ? 50 : 24)) puff({ x: bx, z: bz, vx: (say() - .5) * 2, vy: 1 + say() * 1.6, vz, r: .3 + say() * (b.v < 20 ? .6 : .3), life: .4, soft: true, color: R.dust || (icy ? [1, 1, 1] : off ? [.8, .72, .52] : [.86, .84, .9]) });
      if (fast) for (let i = 0; i < 2; i++) puff({ x: bx - Math.sin(b.yaw) * .4, y: b.y + .5, z: bz - .4, vx: (say() - .5) * 1.4, vy: .4, vz: b.v * .55, r: .9, life: .3, color: hex(b.star > 0 ? say() < .5 ? '#ffe050' : '#70e0ff' : say() < .5 ? '#ffb040' : '#ff7030') });
      // A close pass.
      for (const o of [...cars, ...foes]) { const gap = o.z - b.z; if (o.gap > 0 && gap <= 0 && !o.near && Math.abs(o.x - b.x) < 3.7 && Math.abs(o.y - b.y) < 2 && b.safe <= 0) { o.near = true; pop('Close', 40, '#ffffff'); } o.gap = gap; }
    }

    /* ---------- the others ---------- */
    function others(dt, t) {
      riders.forEach(r => {
        r.out -= dt; r.ball -= dt; r.rush -= dt; const gap = r.z - b.z, want = playing ? r.ball > 0 ? 0 : r.out > 0 ? 9 : hold(r.base - gap * .15, 20, 55) + (r.rush > 0 ? 15 : 0) : 0;
        r.v += (want - r.v) * Math.min(1, dt * (r.ball > 0 ? 5 : r.rush > 0 ? 3 : 1.4)); r.z += r.v * dt; const D = r.d + Math.sin(t * .5 + r.i * 2) * 1.8; r.x = line(r.z) + D;
        const f = world.floor(r.x, r.z, r.y + 1.4).y, hole = ground(D, r.z) < -2 && f < high(r.z) - 2, to = hole ? high(r.z) + 2.4 : f; if (r.y > to + .1 || hole) { r.vy -= G * dt; r.y += r.vy * dt; if (r.y < to) { r.y = to; r.vy = hole ? 3 : 0; } } else { r.vy = hold((to - r.y) / Math.max(dt, .004), -2, 11); r.y = to; }
      });
      for (const m of movers) if (b.z > m.z - 150 || m.go) { m.go = true; m.z += m.v * dt; }
      if (R.train && b.z > 515) { train.v = b.z > 905 ? 60 : hold(b.v + (b.z - 42 - train.z) * .5, 24, 80); train.z += train.v * dt; }
      // Traffic, both ways.
      if (R.traffic && playing && b.z > nextCar) { nextCar = b.z + 34 + say() * 38; const z = b.z + 235, side = say() < .5 ? -1 : 1; if (R.traffic(z)) cars.push({ z, d: side * 3.5, v: side > 0 ? -15 : 17, c: Math.floor(say() * 5), x: 0, y: 0, turn: 0 }); }
      for (const o of [...cars]) {
        if (o.gone) { o.gone += dt; o.vy -= 22 * dt; o.y += o.vy * dt; o.z += b.v * .5 * dt; o.x += o.go * dt; o.turn += dt * 8; if (o.gone > 1.6) cars.splice(cars.indexOf(o), 1); continue; }
        const z = o.z + o.v * dt; if (!movers.some(m => m.go && Math.abs(m.d - o.d) < 2 && z > m.z - 6 && z < m.z + 21)) o.z = z; o.x = line(o.z) + o.d; const f = world.floor(o.x, o.z, high(o.z) + 1); o.y = f.y; if (f.y < high(o.z) - 1.5 || o.z < b.z - 40) { cars.splice(cars.indexOf(o), 1); continue; }
        if (playing && Math.abs(o.x - b.x) < 1.75 && Math.abs(o.z - b.z) < 2.9 && b.y < o.y + 2) { if (b.y > o.y + .9 && b.air > 0) { b.vy = 11; b.y = o.y + 2.1; pop('Bounce', 60, '#8cdcff'); M.sound('jump'); } else if (b.star > 0 || b.boost > 0) { o.gone = .01; o.vy = 13; o.go = (Math.sign(o.x - b.x) || 1) * 9; burst(o.x, o.y + 1, o.z, 18, C.gold, 12, .9); pop('Smash', 80, '#ffb040'); out.shake = .7; M.sound('punch'); } else crash(Math.sign(b.x - o.x) || 1, true); }
      }
      if (playing && !over && b.z > next && foes.filter(f => !f.gone).length < 3) { next = b.z + 85 + say() * 45; const kind = b.z > (R.heli || 420) && say() < .3 ? 'heli' : say() < .5 ? 'cop' : 'car', side = say() < .5 ? -1 : 1; foes.push({ kind, hp: { car: 3, cop: 2, heli: 3 }[kind], z: b.z - 16, d: b.x - line(b.z) + side * 5, x: b.x, y: b.y, v: b.v + 14, vy: 0, side, go: 12 + say() * 12, wait: 3 + say() * 3, who: Math.floor(say() * 8), hit: 0, turn: 0 }); M.sound('bad'); }
      for (const f of [...foes]) {
        f.hit -= dt; f.t = (f.t || 0) + dt;
        if (f.gone) { f.gone += dt; f.vy -= 20 * dt; f.y += f.vy * dt; f.z += b.v * .6 * dt; f.turn += dt * 9; if (f.gone > 1.5) foes.splice(foes.indexOf(f), 1); continue; }
        ['burn', 'cold', 'lost'].forEach(k => { if (f[k] > 0) { f[k] -= dt; if (k === 'burn') { if (say() < .5) bits.push({ x: f.x, y: f.y + 1.5, z: f.z, vx: 0, vy: 3, vz: f.v * .8, r: .8, t: 0, life: .4, color: hex('#ff8038') }); if (f.burn <= 0) f.hp -= 1; } } });
        if (f.hp <= 0) { f.hp = 0; land({ o: f, kind: 'fire' }); continue; }
        const me = b.x - line(b.z); f.wait -= dt;
        const ramming = f.kind !== 'heli' && f.wait < 0 && f.wait > -1.4; if (f.wait < -1.4) { f.wait = 4 + say() * 3; f.side *= -1; }
        const wz = f.cold > 0 ? -30 : ramming && f.wait < -.6 ? 1 : f.go, wd = f.lost > 0 ? f.d + Math.sin(t * 5) * 9 : f.push ? f.d + f.push * 16 : ramming ? me : me * .4 + f.side * 5 + Math.sin(t * .9 + f.who) * 3; if (f.push && Math.abs(f.d) > 26) { f.hp = 0; f.push = 0; }
        f.v += (hold(b.v + (b.z + wz - f.z) * 1.1, 5, 70) - f.v) * Math.min(1, dt * 3); f.z += f.v * dt; f.d += hold(wd - f.d, -11 * dt, 11 * dt); f.d = hold(f.d, -40, f.kind === 'heli' ? 40 : 12); f.x = line(f.z) + f.d;
        if (f.kind === 'heli') { f.y += (Math.max(b.y, high(f.z)) + 9.5 + Math.sin(t * 2) - f.y) * Math.min(1, dt * 2); if (f.wait < 0 && f.wait > -dt * 2) { nets.push({ x: b.x + Math.sin(b.dir) * b.v * 1.3, z: b.z + Math.cos(b.dir) * b.v * 1.3, y: f.y, t: 0, from: [f.x, f.y, f.z] }); f.wait = 3.4; } }
        else { const low = Math.max(world.floor(f.x, f.z, Math.max(f.y, b.y) + 1.4).y, high(f.z) - 1); if (f.y > low + .1) { f.vy -= G * dt; f.y = Math.max(low, f.y + f.vy * dt); } else { f.vy = hold((low - f.y) / Math.max(dt, .004), -2, 11); f.y = low; }
          if (Math.abs(f.x - b.x) < (f.kind === 'car' ? 2 : 1.4) && Math.abs(f.z - b.z) < 2.6) { if (b.y > f.y + 1.1 && b.air > 0) { f.hp = 0; b.vy = 11; pop('Stomp', 50); } else if (b.star > 0 || b.boost > .3) { f.hp = 0; pop('Smash', 100, '#ffb040'); out.shake = .7; } else if (Math.abs(b.y - f.y) < 1.4) crash(Math.sign(b.x - f.x) || 1, true); } }
        if (b.z - f.z > 60) foes.splice(foes.indexOf(f), 1);
      }
      for (const n of [...nets]) { n.t += dt; if (n.t > 1.3) { nets.splice(nets.indexOf(n), 1); burst(n.x, high(n.z) + .5, n.z, 8, [1, 1, 1], 5); if (Math.hypot(n.x - b.x, n.z - b.z) < 3.2 && b.y < high(n.z) + 3) crash(1, true); } }
      wild(dt, t); items(dt, t);
      for (const o of [...(drops.caught || [])]) { o.t += dt; o.vy -= 20 * dt; o.y = Math.max(world.floor(o.x, o.z, o.y + 2).y, o.y + o.vy * dt); o.z += b.v * .5 * dt; world.mon(stand('ball'), o.x, o.y, o.z, 1.7, { lean: o.t * 6 }); if (o.t > 1.6) drops.caught.splice(drops.caught.indexOf(o), 1); }
    }

    /* ---------- wild ones on the way ---------- */
    function wild(dt, t) {
      for (const e of events) {
        const gap = e.z - b.z, near = { flock: 34, herd: 105, asleep: 200, leap: 84, boulder: 96, glide: 60 }[e.what];
        if (gap > near || gap < -90 || e.over) continue;
        const X = d => line(e.z) + d, H = high(e.z), touch = (o, r, tall) => { if (playing && Math.abs(o.x - b.x) < r && Math.abs(o.z - b.z) < r && b.y < o.y + tall && b.y > o.y - 3) crash(Math.sign(b.x - o.x) || 1, true); };
        if (!e.t) { if (e.what === 'flock') e.list = Array.from({ length: e.n }, (_, i) => ({ d: (i - e.n / 2) * 2 + say(), z: e.z + say() * 9, s: say() < .5 ? -1 : 1, v: 5 + say() * 6 })); if (e.what === 'herd') e.list = Array.from({ length: e.n }, (_, i) => ({ d: -21 - i * 4, z: e.z + (i % 3) * 5 - 5 })); if (['leap', 'boulder', 'asleep'].includes(e.what)) { const o = { x: X(0), y: 0, z: e.z, hp: { leap: 5, boulder: 2.5, asleep: 0 }[e.what], kind: e.what, mid: { leap: 6, boulder: 2 }[e.what], hit: 0 }; e.list = [o]; beasts.push(o); } if (e.what === 'leap') M.sound('splash'); }
        e.t += dt; const look = g.ready({ id: e.id }), q = e.t;
        if (e.what === 'flock') for (const o of e.list) { const y = world.floor(X(o.d), o.z, H + 12).y; world.mon(look, X(o.d) + o.s * o.v * q * .8, y + (q > .15 ? (q - .15) * o.v * 1.3 : 0), o.z + q * 13, 1.5, { flip: o.s > 0, squash: 1 + Math.sin(t * 28 + o.v) * .12 }); }
        if (e.what === 'herd') for (const o of e.list) { o.d += 11 * dt; o.x = line(o.z) + o.d; o.y = Math.max(.2, world.floor(o.x, o.z, H + 1).y); world.mon(look, o.x, o.y + Math.abs(Math.sin(t * 11 + o.z)) * .5, o.z, 2.8, { flip: true, lean: Math.sin(t * 11 + o.z) * .1 }); world.shadow(o.x, o.y, o.z, 1.7); if (say() < dt * 9) puff({ x: o.x - 1, y: o.y, z: o.z, r: 1, soft: true, color: [.85, .75, .55] }); touch(o, 1.7, 2); }
        if (e.what === 'asleep') { const o = e.list[0]; o.x = X(e.d); o.y = H; world.mon(look, o.x, H - .2, e.z, 9.5, { squash: 1 + Math.sin(t * 1.6) * .03, wide: 1.06 }); world.shadow(o.x, H, e.z, 6); touch(o, 3.6, 4.6); }
        if (e.what === 'leap') {
          const o = e.list[0], s = hold(q / 2.7, 0, 1), up = Math.sin(s * 3.1416); if (o.gone) { e.over = true; continue; } o.hit -= dt; o.x = X(47 - up * 54); o.y = -4 + up * (H + 13); o.mid = 6; const a = Math.cos(s * 3.1416);
          world.mon(look, o.x, o.y, e.z + 4, 16, { lean: -a * .9, flash: o.hit > 0 ? [1, 1, 1] : null }); for (let i = 0; i < 2; i++) puff({ x: o.x + (say() - .5) * 8, y: o.y + 2 + say() * 5, z: e.z + 4, vx: (say() - .5) * 4, vy: 1, r: .9, life: .8, color: hex('#c8ecff') }); if (s < .15 || s > .85) burst(X(45), .5, e.z + 4, 4, hex('#e0f4ff'), 14, 1.6); if (s >= 1) { o.gone = .01; e.over = true; M.sound('splash'); }
        }
        if (e.what === 'boulder') { const o = e.list[0]; if (o.gone) { if (o.gone === .01) burst(o.x, o.y + 2, o.z, 30, hex('#a89c94'), 13, 1.4); e.over = true; continue; } o.hit -= dt; const D = e.side * (46 - q * 20), y = world.floor(X(D), e.z, H + 40).y; o.x = X(D); o.y = y + Math.abs(Math.sin(q * 5)) * 2.2; world.mon(look, o.x, o.y, e.z, 4.6, { lean: -e.side * q * 7, flash: o.hit > 0 ? [1, 1, 1] : null }); world.shadow(o.x, y, e.z, 2.4); if (say() < dt * 30) puff({ x: o.x, y: y + .3, z: e.z, vx: e.side * 3, vy: 2, r: 1.1, soft: true }); touch(o, 2.4, 3); if (q > 5) e.over = true; }
        if (e.what === 'glide') { const z = b.z + 20 - q * 1.5; world.mon(look, line(z) + 16 - q * 6, b.y + 9 + Math.sin(t * 2) * 1.4, z, 10, { squash: 1 + Math.sin(t * 7) * .06 }); for (let i = 0; i < 2; i++) puff({ x: line(z) + 16 - q * 6 + (say() - .5) * 8, y: b.y + 10 + say() * 4, z, vy: -1, vz: b.v * .5, r: .5, life: 1, color: hex('#d8f4ff') }); if (q > 6) e.over = true; }
      }
      for (const o of [...beasts]) if (o.z < b.z - 80) beasts.splice(beasts.indexOf(o), 1);
    }

    /* ---------- drawing ---------- */
    function show(k, dt, t) {
      const air = b.air > 0, hero = g.ready({ id: g.hero, ...wear(g) }), s = air ? 0 : Math.sin(t * 34) * .025 * Math.min(1, b.v / 20);
      b.lean += (b.turn * Math.min(1, b.v / 13) * (b.drift ? .78 : .62) - b.lean) * Math.min(1, dt * 9); b.pitch += ((air ? hold(-b.vy * .03, -.45, .4) : -Math.atan(b.slope) - b.wheelie - hold(pull * .006, -.16, .14)) - b.pitch) * Math.min(1, dt * 10); b.squash = Math.max(0, b.squash - dt * 1.8);
      const yaw = b.yaw + b.spin + (b.out > 0 ? b.out * 12.6 : 0), blink = b.safe > 0 && Math.sin(t * 36) > .3, C2 = Math.cos(b.flip);
      if (!blink) { const y = b.y + s + (b.flip ? 1 - C2 : 0) * .9; world.add(model.me, place(b.x, y, b.z, yaw, b.pitch + b.flip, -b.lean, 1.15), b.star > 0 ? [1.2 + Math.sin(t * 9) * .7, 1.2 + Math.sin(t * 9 + 2) * .7, 1.2 + Math.sin(t * 9 + 4) * .7] : null); world.mon(hero, b.x + Math.sin(b.lean) * 1.3 - Math.sin(yaw) * b.wheelie * .7, y + (R.seat || .72) + b.wheelie * .55, b.z, 2.15, { flip: Math.cos(b.spin + (b.out > 0 ? b.out * 12.6 : 0)) < 0, lean: b.lean * 1.15 + (b.yaw - b.dir) * .3, squash: (1 - b.squash) * (Math.abs(C2) < .2 ? .2 : C2), wide: 1 + b.squash * .5, front: .75 }); }
      const low = floor(b.x, b.z, b.y + .5).y; world.shadow(b.x, Math.max(0, low), b.z, 1.7 - Math.min(1, (b.y - low) * .06), 1 - Math.min(.7, (b.y - low) * .05));
      riders.forEach(r => { if (Math.abs(r.z - b.z) > 220) return; if (r.ball > 0) { world.mon(stand('ball'), r.x, r.y, r.z, 1.7, { lean: Math.sin(t * 13) * .4 * (Math.sin(t * 3) > 0 ? 1 : 0) }); world.shadow(r.x, r.y, r.z, 1.2); return; } const a = roadAt(r.z), spin = r.out > 0 ? r.out * 7 : 0; world.add(racerBikes[r.i], place(r.x, r.y, r.z, a + spin, 0, 0, 1.15)); world.mon(g.ready({ id: r.id }), r.x, r.y + (R.seat || .72), r.z, 2.1, { front: .7, lean: spin ? Math.sin(spin) * .3 : 0 }); world.shadow(r.x, r.y, r.z, 1.6); });
      for (const m of movers) if (Math.abs(m.z - b.z) < 260) { const z = m.z + 7, x = line(z) + m.d, a = Math.atan2(line(m.z + 15) - line(m.z), 15), p = Math.atan2(high(m.z + 15) - high(m.z), 15); world.add(model.truck, place(line(m.z) + m.d, high(m.z), m.z, a, -p)); world.shadow(x, high(z), z, 5); }
      if (R.train && b.z > 400 && b.z < 1000) for (let i = 0; i < 5; i++) { const z = train.z + i * 24, mid = z + 12; if (mid < 496 || mid > 960) continue; world.add(i === 4 ? model.nose : model.wagon, place(line(z) + train.d, high(z) + 4.2, z, Math.atan2(line(z + 24) - line(z), 24))); }
      cars.forEach(o => { if (Math.abs(o.z - b.z) > 300) return; world.add(model.traffic[o.c], place(o.x, o.y, o.z, roadAt(o.z) + (o.v < 0 ? Math.PI : 0), o.turn * .8, o.turn)); if (!o.gone) world.shadow(o.x, o.y, o.z, 2.6); });
      for (const o of stuff) if (!o.gone && o.z > b.z - 8 && o.z < b.z + 150) { o.x = line(o.z) + o.d; o.y ??= world.floor(o.x, o.z, high(o.z) + 2).y; world.add(model[o.kind], place(o.x, o.y, o.z, o.d)); }
      foes.forEach(f => {
        const a = roadAt(f.z) + hold((b.x - f.x) * (f.wait < 0 ? .06 : 0), -.4, .4), white = f.hit > 0 ? [2, 2, 2] : f.cold > 0 ? [.7, 1.3, 1.8] : null;
        if (f.kind === 'heli') { const m = f.turn; world.add(model.heli, place(f.x, f.y, f.z, Math.PI + m * .4, m ? m * .3 : -.12, m, 1.25), white); world.add(model.blade, place(f.x, f.y + 2.5, f.z, t * 24, 0, 0, 1.25), null, .5); world.mon(g.ready(dog(g, f.who)), f.x, f.y - .9, f.z, 1.7, { front: 1.8 }); }
        else { world.add(model[f.kind], place(f.x, f.y, f.z, a, f.turn * .7, f.turn, f.kind === 'cop' ? 1.15 : 1), white); if (f.kind === 'cop') world.mon(g.ready(dog(g, f.who)), f.x, f.y + .72, f.z, 2.1, { front: .7, lean: f.turn }); else world.mon(g.ready(dog(g, f.who)), f.x, f.y + (R.cab || 1.62), f.z + (R.cab ? 0 : .6), R.cab ? 2 : 1.35, { lean: f.turn }); if (!f.gone) world.shadow(f.x, f.y, f.z, f.kind === 'car' ? 2.8 : 1.6); if (f.kind === 'car') { const on = Math.sin(t * 16) > 0; world.dot(f.x + (on ? .45 : -.45), f.y + 2.1, f.z - .2, 1.6, on ? hex('#5090ff') : hex('#ff5048'), .55); } }
      });
      nets.forEach(n => { const q = n.t / 1.3, y = Math.max(0, high(n.z) + ground(n.x - line(n.z), n.z)); for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283 + t * 2; world.dot(n.x + Math.cos(a) * 3, y + .3, n.z + Math.sin(a) * 3, .35, hex('#ff5a48'), .9); } for (let i = 0; i < 5; i++) world.dot(n.from[0] + (n.x - n.from[0]) * q + (i - 2) * .5, n.from[1] + (y - n.from[1]) * q, n.from[2] + (n.z - n.from[2]) * q, .5, [1, 1, 1], .9); });
      for (const q of map.coins) if (!q.got && q.z > b.z - 8 && q.z < b.z + 150) { q.y ??= q.rel ? high(q.z) + q.h : world.floor(line(q.z) + q.d, q.z, high(q.z) + 12).y + q.h; world.add(model.coin, place(line(q.z) + q.d, q.y + Math.sin(t * 3 + q.z) * .12, q.z, t * 3 + q.z * .1, 0, 0, 1)); }
      out.draw(dt, b.v * Math.sin(b.dir), b.v * .96);

      // The camera is on a spring: it drops back when the bike pulls away, comes close under braking, and follows the way it's going.
      const tall = g.W / 600 < 1, fast = b.star > 0 || b.boost > 0, far = (tall ? 7.6 : 7) + b.v * .035 + hold(pull * .05, -1.8, 1.6) + (fast ? 1 : 0); cx += ((over ? b.yaw + done * .9 : b.dir * .85 + b.turn * .08) - cx) * Math.min(1, dt * (b.drift ? 4 : 6));
      b.jolt = Math.max(0, (b.jolt || 0) - dt); out.kick = Math.max(0, (out.kick || 0) - dt);
      const want = [b.x - Math.sin(cx) * far, b.y + 3 + Math.min(3.4, b.air * 1.6) - b.jolt * 1.4, b.z - Math.cos(cx) * far]; if (!cam) cam = [...want, far]; cam[3] += (far - cam[3]) * Math.min(1, dt * 4); cam[0] += (want[0] - cam[0]) * Math.min(1, dt * 13); cam[1] += (want[1] - cam[1]) * Math.min(1, dt * 6); cam[2] = b.z - Math.cos(cx) * cam[3];
      const block = world.wall(cam[0], cam[2], cam[1] - .6, .5); if (block && !block.o.kind) { const side = Math.sign(b.x - line(b.z) - block.o.d) || 1, edge = line(cam[2]) + block.o.d + side * (block.o.w / 2 + .9); if ((edge - cam[0]) * side > 0) cam[0] = edge; }
      const under = world.floor(cam[0], cam[2], cam[1] + 2).y; if (cam[1] < under + 1.5) cam[1] = under + 1.5; if (cam[1] < 1.4) cam[1] = 1.4;
      out.shake = Math.max(0, out.shake - dt * 2.6); wide += ((tall ? 1.3 : 1) + b.v * .006 + (b.boost > 0 ? .22 : b.star > 0 ? .14 : 0) - wide) * Math.min(1, dt * 5); const j = () => (Math.random() - .5) * (out.shake * .7 + (fast ? .06 : 0));
      const eye = [cam[0] + j(), cam[1] + j(), cam[2] - out.kick * 1.5], at = [b.x + Math.sin(cx) * 7, b.y + 1.9 + b.vy * .03 + (R.steep ? slope(b.z) * 9 : 0), b.z + Math.cos(cx) * 7];
      R.draw?.({ world, model, b, t, dt, cam, place, puff, playing }); if (!R.noFuji) world.add(model.fuji, place(cam[0] - 90, Math.min(cam[1] - 34, high(b.z) - 26), cam[2] + 560));
      world.draw(dt, eye, at, { wide, roll: b.lean * -.2, z: b.z });
      hud(k, t, dt);
    }
    function hud(k, t, dt) {
      const { c } = k, v = g.W, m = v / 2;
      if (b.star > 0 || b.boost > 0 || b.v > 43) out.rush(k);
      foes.forEach(f => { if (f.gone || !(f.wait < .5) || f.kind === 'heli') return; const s = world.spot(f.x, f.y + 3.6, f.z); if (s) k.text('!', s[0] * v, s[1] * 600, 38, '#ff6050'); });
      if (playing && !over) out.mark(k);
      out.score(k, dt);
      const at = [b, ...riders].sort((p, q) => q.z - p.z).indexOf(b) + 1; tag.textContent = ['1st', '2nd', '3rd', '4th'][at - 1];
      const w = Math.min(v - 40, 380), x0 = m - w / 2; k.round('rgba(20,24,44,.55)', x0 - 4, 66, w + 8, 10, 5); SKY.forEach((s, i) => { const a = [0, ...EDGE][i] / LONG, e = [...EDGE, LONG][i] / LONG; k.box(`rgb(${s[1].map(n => Math.round(n * 255)).join()})`, x0 + a * w, 68, (e - a) * w, 6); }); riders.forEach(r => k.oval(TEAM[r.i], x0 + hold(r.z / LONG, 0, 1) * w, 71, 5, 5)); k.oval('#fff', x0 + hold(b.z / LONG, 0, 1) * w, 71, 7, 7); k.oval('#e0402f', x0 + hold(b.z / LONG, 0, 1) * w, 71, 5, 5);
      if (over) return;
      // How fast it's going, and a warning when something is coming from behind.
      k.text(Math.round(b.v * 3.6), 48, 552, 38, '#fff'); k.text('km/h', 48, 578, 15, '#fff'); motor.set(playing ? .12 + Math.min(1.1, pad.rev) * .5 + b.v * .005 : .12, pad.pull > .3 ? 0 : 1);
      const chased = thrown.find(o => o.to === b); if (chased && Math.sin(t * 22) > -.3) { const s = world.spot(b.x, b.y + 3.4, b.z); if (s) { k.oval('#d83428', s[0] * v, s[1] * 600, 24, 24); k.text('!', s[0] * v, s[1] * 600 + 1, 34, '#fff'); } }
      pad.draw(k);
      if (count) k.text(count, m, 205, count === 'Go' ? 84 : 76, '#fff');
      if (!playing || pad.still > 2.5 && b.z < 160) R.hints(pad).forEach((s, i) => k.text(s, m, 262 + i * 31, 23));
    }
    g.stage((k, t, dt) => {
      if (playing && !over) { pad.tick(dt); ride(dt); }
      if (over) { done += dt; b.v += (12 - b.v) * dt * 2; b.x += Math.sin(b.yaw) * b.v * dt; b.z += Math.cos(b.yaw) * b.v * dt; b.y = world.floor(b.x, b.z, b.y + 2).y; b.yaw *= .96; b.wheelie = b.drift = 0; }
      others(dt, t); show(k, dt, t);
      if (b.z > LONG && !over) finish();
    }, pad.hands);
    async function finish() {
      const at = [b, ...riders].sort((p, q) => q.z - p.z).indexOf(b) + 1;
      over = true; pad.el.remove(); motor.stop(); foes.length = nets.length = 0;
      pop(['1st', '2nd', '3rd', '4th'][at - 1], [600, 400, 250, 100][at - 1], '#f8d038'); M.sound('win');
      out.keep();
      await g.wait(3600);
      g.go('away');
    }
    S.riding = { b, foes, riders, map, pad, out, train, movers, cars, events, world, bag, use, boxes, thrown, drops, get points() { return out.points; } };
    await g.wait(400);
    await g.say(R.say, g.hero);
    // The start. Changing gear right on Go gives a push.
    for (const n of ['3', '2', '1']) { count = n; M.sound('tap'); await g.wait(650); }
    count = 'Go'; M.sound('crown'); playing = true; b.v = 4; if (R.gears && pad.shift > -.35 && pad.shift !== 0) { b.boost = 1; pop('Fast start', 50, '#7df0a0'); }
    await g.wait(700); count = '';
  };
})();
