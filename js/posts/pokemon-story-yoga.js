/* Story, training: yoga at sunrise on a lake. A bearded goat, drawn here from simple shapes, shows each pose and your Pokemon copies it.
   A pose is a point: x is bending left or right, y is reaching up or folding down, both from -1 to 1. Sliding a finger sets yours.
   Four parts: copy one pose at a time, move along without stopping, repeat poses from memory, and balance on one leg in the wind.
   It keeps the key 'breath' of the waterfall it replaces, so grades saved before still count. */
(() => {
  const S = PokemonStory, M = PokemonMinis, W3 = PokemonWorld, { hex, mix, hold, smooth, noise, place } = W3, { C } = S.kit, say = Math.random, sin = Math.sin, cos = Math.cos;
  S.how.breath = { goal: 'Copy Bramble the goat.', line: 'Copy the poses', score: [['Finish', 30], ['Copying', 30], ['Memory', 20, '\u22124 each miss'], ['Balance', 20]], rows: [['slide', 'Slide and hold to pose', '\u2190 \u2191 \u2193 \u2192', 'Hold to pose']] };

  const POSE = { up: [0, 1], down: [0, -1], left: [-1, 0], right: [1, 0], upleft: [-.7, .7], upright: [.7, .7] };
  const FIRST = [['up', 'Slide up'], ['down', 'Slide down'], ['left', 'Slide left'], ['right', 'Slide right'], ['upleft', ''], ['down', ''], ['upright', '']], MOVE = 1.5, KEEP = 2.9, FLOW = 17, WIND = 17, ASK = [3, 4];

  /* ---------- the place ---------- */
  const SAND = hex('#e8cfa8'), STONE = hex('#9c94a4'), STONE2 = hex('#c0b4b0'), PINK = hex('#f8a8c0'), PINK2 = hex('#ffd0dc'), BARK = hex('#6c4850'), LEAF = hex('#5c9a78');
  const PLAN = { water: -.5, waves: .12, fog: [70, 330], reach: 4, cols: undefined,
    sky: () => ({ s0: hex('#ffd0a0'), s1: hex('#f4a0b0'), s2: hex('#7088c8'), sun: hex('#b89868'), at: [-.6, .24, 1], tint: [1.1, .99, .98], star: .1, lo: hex('#4c80a8'), hi: hex('#d8a0b0') }),
    ground: (d, z) => { const a = Math.abs(d), side = smooth(16, 46, a + z * .1), far = smooth(95, 190, z); return -5 + side * (9 + noise(d / 11, z / 13) * 13) + far * (10 + noise(d / 26 + 4, z / 40) * 62) * smooth(4, 50, a + 12); },
    paint: (d, z, y) => y < .8 ? SAND : y > 34 ? mix(hex('#fff4f0'), hex('#f0c8d0'), noise(d / 6, z / 6)) : z > 110 ? mix(hex('#8878a8'), hex('#b090b0'), noise(d / 9, z / 9)) : mix(LEAF, hex('#a8c078'), noise(d / 6, z / 6)) };
  const MODELS = {
    deck: s => { s.cone(0, -3, 0, 5.4, 3, STONE, { sides: 14, top: 4.9 }); s.cone(0, 0, 0, 4.5, .06, STONE2, { sides: 14, top: 4.4 }); for (let i = 0; i < 7; i++) s.ball(cos(i * 2.1) * 5.3, -.5, sin(i * 2.1) * 5.3, .7, i % 2 ? STONE : hex('#9c8c9c'), { seed: i, flat: .7 }); },
    rock: s => { s.cone(0, -3, 0, 2.9, 4.7, hex('#a090a0'), { sides: 9, top: 2.2 }); s.cone(0, 1.7, 0, 2.1, .07, hex('#48a098'), { sides: 9, top: 2 }); s.ball(-2.3, .3, -.6, 1, STONE, { seed: 2 }); s.ball(2.3, 0, -.4, .9, STONE, { seed: 4 }); },
    mat: s => s.box(0, .07, 0, 2.5, .07, 1.7, hex('#e87868'), { top: hex('#f09080') }),
    tree: s => { s.cone(0, -1, 0, .5, 4.4, BARK, { sides: 6, top: .3 }); s.cone(.2, 2.8, 0, .28, 2, BARK, { sides: 5, top: .12, a: 1 }); [[0, 5.3, 0, 2], [-1.7, 4.5, .4, 1.5], [1.8, 4.7, -.3, 1.6], [.5, 6.3, .5, 1.3], [-.8, 5.9, -.7, 1.2]].forEach(([x, y, z, r], i) => s.ball(x, y, z, r, i % 2 ? PINK2 : PINK, { seed: i, flat: .8 })); },
    fall: s => { for (let i = 0; i < 7; i++) s.quad([i * .8 - 2.8, 0, 0], [i * .8 - 2.8, 17, 1.4], [i * .8 - 2, 17, 1.4], [i * .8 - 2, 0, 0], i % 2 ? hex('#f4fcff') : hex('#c4e4f4'), .55); for (const q of [-1, 1]) for (let i = 0; i < 4; i++) s.ball(q * (3.9 + i % 2 * .6), 2 + i * 4.6, 1, 2.5, i % 2 ? hex('#8c7c94') : hex('#a090a4'), { seed: i + q, flat: 1.2 }); },
    lily: s => { s.cone(0, 0, 0, .8, .05, hex('#68b080'), { sides: 8, top: .8 }); s.cone(.1, .05, 0, .3, .32, PINK2, { sides: 6, top: .1 }); },
    hut: s => { for (const x of [-1.6, 1.6]) for (const z of [-1.2, 1.2]) s.box(x, -3, z, .24, 5.6, .24, BARK); s.box(0, 0, 0, 4, .25, 3.2, hex('#a87860')); s.roof(0, 2.6, 0, 5, 1.7, 4.2, hex('#58789c')); }
  };

  /* ---------- the goat ---------- */
  const WOOL = hex('#b07c58'), WOOL2 = hex('#986848'), FACE = hex('#f0d8bc'), BEARD = hex('#fffaf0'), HORN = hex('#8c6048'), ROBE = hex('#3c9c98'), SASH = hex('#f0b040'), HOOF = hex('#4c3840'), INK = hex('#2c2030');
  const lerp = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t), add = (a, b, m = 1) => a.map((v, i) => v + b[i] * m);
  // A limb from a to b with its own thickness at each end.
  function limb(s, a, b, r, q, color, n = 6) {
    const f = add(b, a, -1), l = Math.hypot(...f) || 1, d = f.map(v => v / l), up = Math.abs(d[1]) > .9 ? [1, 0, 0] : [0, 1, 0]; let x = [up[1] * d[2] - up[2] * d[1], up[2] * d[0] - up[0] * d[2], up[0] * d[1] - up[1] * d[0]]; const m = Math.hypot(...x); x = x.map(v => v / m);
    const y = [d[1] * x[2] - d[2] * x[1], d[2] * x[0] - d[0] * x[2], d[0] * x[1] - d[1] * x[0]], P = (o, i, w) => { const t = i / n * 6.2832; return o.map((v, j) => v + (x[j] * cos(t) + y[j] * sin(t)) * w); };
    for (let i = 0; i < n; i++) { s.quad(P(a, i + 1, r), P(b, i + 1, q), P(b, i, q), P(a, i, r), color); s.tri(P(b, i + 1, q), add(b, d, q * .5), P(b, i, q), color); s.tri(P(a, i, r), add(a, d, -r * .5), P(a, i + 1, r), color); }
  }
  // p: the pose. leg: -1 or 1 lifts that foot to the other knee. shut: eyes closed. It faces the camera, which is towards -z.
  function goat(s, p, leg, shut, t) {
    const [x, y] = p, low = Math.max(0, -y), high = Math.max(0, y), side = Math.abs(x), L = Math.abs(leg), puff = 1 + sin(t * 1.9) * .025;
    const hip = [-x * .2 * (1 - L) - leg * .1, .98 - low * .2 - side * .1, low * .3], f = low * 1.45, a = x * .8, way = [sin(a) * cos(f * .6), cos(a) * cos(f), -sin(f)], neck = add(hip, way, .82), chest = add(hip, way, .5);
    for (const q of [-1, 1]) {
      const lift = hold(leg * q, 0, 1), stand = [q * (.27 + side * .28) * (1 - L * .55) - leg * .12, .08, 0], foot = lerp(stand, [-q * .06 - leg * .05, .62, -.16], lift), top = add(hip, [q * .17, 0, 0]), mid = lerp(top, foot, .5), knee = add(mid, lerp([q * .08, 0, -.1 - low * .12], [q * .5, .04, -.05], lift));
      limb(s, top, knee, .22, .17, ROBE); limb(s, knee, lerp(knee, foot, .55), .18, .15, ROBE); limb(s, lerp(knee, foot, .5), foot, .1, .09, WOOL2); limb(s, foot, add(foot, [0, -.06, -.1]), .11, .12, HOOF);
    }
    limb(s, hip, chest, .3, .36 * puff, WOOL, 8); limb(s, chest, neck, .36 * puff, .24, WOOL, 8); limb(s, add(hip, way, .1), add(hip, way, .22), .36, .35, SASH, 8);
    // Arms: palms together at rest, along the body when reaching or bending, hanging when folding.
    const open = Math.max(high, side), flat = Math.max(0, 1 - open - low);
    for (const q of [-1, 1]) {
      const top = add(neck, [q * .25 * cos(a), -.1 - q * .25 * sin(a), 0]), rest = add(neck, [q * .05, -.3, -.42]), reach = add(top, [way[0] * .95 - q * .12 * high + q * .1 * side, way[1] * .95, -.05]), hang = [q * .34 + hip[0], .16, top[2] - .12], n = flat + open + low || 1;
      const hand = [0, 1, 2].map(i => (rest[i] * flat + reach[i] * open + hang[i] * low) / n), elbow = add(lerp(top, hand, .5), [q * (.1 + flat * .24), -flat * .1, 0]);
      limb(s, top, elbow, .13, .11, WOOL); limb(s, elbow, hand, .11, .08, WOOL2); limb(s, hand, add(hand, [0, .02, -.02]), .1, .1, HOOF);
    }
    // The head, always looking at you, with a long beard that hangs straight down.
    const tilt = a * .6, H = add(neck, way, .3), at = (u, v, w) => [H[0] + u * cos(tilt) + v * sin(tilt), H[1] + v * cos(tilt) - u * sin(tilt), H[2] + w];
    limb(s, neck, H, .17, .2, WOOL); limb(s, at(0, .16, .06), at(0, -.06, -.06), .27, .24, WOOL, 8); limb(s, at(0, .02, -.16), at(0, -.13, -.44), .19, .14, FACE, 7); limb(s, at(0, -.1, -.5), at(0, -.12, -.53), .07, .05, INK);
    s.ball(...at(0, .36, 0), .2, BEARD, { flat: .7, seed: 1 });
    for (const q of [-1, 1]) {
      limb(s, at(q * .24, .12, 0), at(q * .56, .02, .02), .1, .03, FACE, 5);
      let was = at(q * .13, .34, .04); for (let i = 1; i < 7; i++) { const c = i * .62, to = at(q * (.13 + sin(c * .8) * .36), .34 + sin(c) * .3 + .04, .04 + (1 - cos(c)) * .2); limb(s, was, to, .1 - i * .012, .09 - i * .012, i % 2 ? HORN : hex('#b08860'), 5); was = to; }
      const e = at(q * .13, .1, -.27); if (shut) s.box(e[0], e[1], e[2] - .02, .13, .03, .05, INK); else { s.ball(...e, .07, hex('#fff0b0'), { glow: .6 }); s.box(e[0], e[1] - .025, e[2] - .08, .08, .05, .03, INK, { glow: .5 }); }
      limb(s, at(q * .04, .22, -.25), at(q * .24, .25, -.2), .045, .03, BEARD, 4);
    }
    const chin = at(0, -.22, -.36); let was = chin; for (let i = 1; i < 6; i++) { const to = [chin[0] + sin(t * 1.5 - i * .5) * .025 * i - x * .03 * i, chin[1] - i * .14 * (1 - low * .45), chin[2] - .03 * i]; limb(s, was, to, .21 - i * .024, .19 - i * .03, i % 2 ? BEARD : hex('#ece4e0'), 6); was = to; }
  }

  /* ---------- the game ---------- */
  S.trainings.breath = g => new Promise(done => {
    const A = S.arena(g, PLAN); if (!A) return S.drill(g, 'breath').then(done);
    const { world, b } = A, model = Object.fromEntries(Object.entries(MODELS).map(([k, f]) => [k, world.model(f)])), body = world.model(s => goat(s, [0, 0], 0, false, 0));
    const pad = A.pad({ quiet: true }), from = { x: 0, y: 0 }, me = [0, 0], it = [0, 0], petals = Array.from({ length: 46 }, () => ({ x: (say() - .5) * 22, y: say() * 10, z: say() * 22 - 4, s: say() * 6 }));
    let finger = null, clock = 0, over = false, part = 'copy', time = 0, n = 0, good = 0, all = 0, still = 0, outOf = 0, leg = 0, legTo = 0, wind = 0, windTo = 0, gust = 0, glow = 0, ring = 0, misses = 0, round = 0, list = [], step = 0, held = 0, ready = true, idle = 0, bad = 0, nod = 0, paid = false, note = '', shut = false;
    const px = () => (g.root.clientHeight || 600) / 600;
    const hands = {
      down(x, y, id) { if (finger !== null) return; finger = id; from.x = x; from.y = y; pad.at = [x, y]; },
      move(x, y, id) { if (id !== finger) return; const w = 62 / px(); let a = (x - from.x) / w, c = (y - from.y) / w; const l = Math.hypot(a, c); if (l > 1) { from.x = x - a / l * w; from.y = y - c / l * w; a /= l; c /= l; } pad.steer = a; pad.lift = c; pad.at = [x, y]; },
      up(x, y, id) { if (id !== finger) return; finger = null; pad.at = null; pad.steer = pad.lift = 0; }
    };
    const far = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]), want = [0, 0], aim = p => { want[0] = p[0]; want[1] = p[1]; }, next = name => { part = name; time = n = held = idle = 0; };
    const deal = () => { const keys = ['up', 'down', 'left', 'right']; list = []; while (list.length < ASK[round]) { const k = keys[say() * 4 | 0]; if (k !== list.at(-1)) list.push(k); } bad = 0; };
    const SHOW = 1.35;
    const PARTS = {
      // One pose at a time: move there, then stay.
      copy(dt) {
        const [key, tip] = FIRST[n]; aim(POSE[key]); note = tip; const ok = far(me, want) < .42;
        if (time > MOVE) { still += dt; if (ok) { good += dt; ring = Math.min(1, ring + dt / (KEEP * .8)); if (ring >= 1 && !paid) { paid = true; M.sound('chime'); bloom(); } } else ring = Math.max(0, ring - dt * .4); }
        if (time > MOVE + KEEP) { time = ring = 0; paid = false; if (++n >= FIRST.length) { next('flow'); A.pop('Keep moving', '#ffe8a0'); } }
      },
      flow(dt) { note = ''; const q = time * .82, w = smooth(0, 2, time); aim([sin(q) * .92 * w, sin(q * 1.5 + .6) * .75 * w]); if (time > 1) { still += dt; const ok = far(me, want) < .52; if (ok) good += dt; ring = hold(ring + (ok ? dt : -dt) * .5, 0, 1); } if (time > FLOW) { ring = 0; round = 0; deal(); next('show'); } },
      // The goat shows some poses, then waits with its eyes closed.
      show() { note = 'Remember these'; const i = Math.floor((time - 1) / SHOW); if (time < 1 || i >= list.length) aim([0, 0]); else { const q = (time - 1) % SHOW; if (i !== n - 1) { n = i + 1; M.sound('tick'); } aim(q < SHOW * .72 ? POSE[list[i]] : [0, 0]); } if (time > 1.5 + list.length * SHOW) { next('repeat'); step = 0; ready = false; } },
      repeat(dt) {
        note = 'Your turn'; shut = nod <= 0; if (nod <= 0) aim([0, 0]); const l = Math.hypot(...me); if (l < .4) ready = true; idle += dt;
        const key = Math.abs(me[0]) > Math.abs(me[1]) ? me[0] > 0 ? 'right' : 'left' : me[1] > 0 ? 'up' : 'down'; if (key !== b.key) { b.key = key; held = 0; if (l > .7) ready = true; }
        if (l > .7 && ready) { held += dt; idle = 0; } else held = 0;
        if (held > .4) { held = 0; ready = false; if (key === list[step]) { aim(POSE[key]); nod = .7; step++; M.sound('chime'); bloom(); if (step >= list.length) { if (++round < ASK.length) { deal(); next('show'); time = -.8; } else { next('wind'); A.pop('Stay upright', '#ffe8a0'); } } } else { misses++; M.sound('bad'); if (++bad > 2) { if (++round < ASK.length) { deal(); next('show'); } else next('wind'); } else { A.pop('Watch again', '#ffc0a8'); next('show'); } } }
        if (idle > 9) next('show');
      },
      // On one leg. The wind pushes you over and you lean against it.
      wind(dt) {
        note = 'Lean against the wind'; aim([0, 0]); legTo = time > WIND - .8 ? 0 : time < WIND / 2 ? 1 : -1; if ((gust -= dt) < 0) { gust = 2.3 + say() * 1.1; windTo = (windTo > 0 ? -1 : 1) * (.55 + say() * .3); if (time > 1) M.sound('flick'); }
        if (time > 1.6) { all += dt; const ok = Math.abs(me[0]) < .36; if (ok) outOf += dt; ring = hold(ring + (ok ? dt : -dt) * .5, 0, 1); } if (time > WIND) finish();
      }
    };
    const bloom = () => { for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283; A.puff({ x: b.d + cos(a) * 1.1, y: b.y + .3, z: b.z + sin(a) * .8, vx: cos(a) * 1.6, vy: 1.6 + say(), vz: sin(a), r: .3, life: 1.1, color: i % 2 ? PINK2 : hex('#ffe8a0') }); } };
    function finish() { if (over) return; over = true; legTo = windTo = 0; note = ''; aim([0, 1]); const c = good / Math.max(1, still), w = outOf / Math.max(1, all); A.end(done, S.tally([['Finish', '', 30, 30], ['Copying', `${Math.round(c * 100)}%`, c * 36, 30], ['Memory', misses ? `${misses} missed` : '', 20 - misses * 4, 20], ['Balance', `${Math.round(w * 100)}%`, w * 25, 20]])); }
    const along = () => over ? 1 : part === 'copy' ? (n + time / (MOVE + KEEP)) / FIRST.length * .34 : part === 'flow' ? .34 + time / FLOW * .2 : part === 'wind' ? .8 + time / WIND * .2 : .54 + (round + (part === 'repeat' ? .5 : 0)) * .13;

    function show(k, t, dt) {
      const slim = A.slim(), G = slim ? [0, 1.77, 4.6, 1.72] : [-2.4, .6, 1.8, 1.45]; b.d = slim ? 0 : 2.3; b.z = slim ? -1.2 : -.4; b.y = .12; const rockY = G[1] - 1.77;
      world.add(model.deck, place(slim ? 0 : 1.2, 0, 0)); world.add(model.mat, place(b.d, 0, b.z)); world.add(model.rock, place(G[0], rockY, G[2]));
      for (const [x, z, s, a] of slim ? [[-6.4, 9, 1.25, 0], [6.6, 11, 1.4, 2]] : [[-9.5, 7, 1.3, 0], [9, 9, 1.4, 2], [-15, 20, 1.5, 1]]) world.add(model.tree, place(x, -.6, z, a, 0, sin(t * .7 + x) * .015, s));
      world.add(model.fall, place(slim ? -13 : -25, -.6, 54, .15, 0, 0, 1.15)); world.add(model.hut, place(slim ? 13 : 20, .2, 40, -.4)); for (let i = 0; i < 8; i++) { const x = (i % 2 ? 1 : -1) * (6 + i * 1.3), z = 4 + i * 3.1; world.add(model.lily, place(x, world.wave(x, z) + .03, z, i, 0, 0, 1 + i % 3 * .3)); }
      world.remake(body, s => goat(s, it, leg, shut, t)); world.add(body, place(...G.slice(0, 3), 0, 0, 0, G[3])); world.shadow(G[0], G[1] + .05, G[2], 1.3, .7);
      // Your Pokemon stretches, folds and bends its own way.
      const [x, y] = me, hop = Math.abs(leg) * (.16 + Math.max(0, Math.abs(x) - .36) * Math.abs(sin(t * 13)) * .5); glow += (ring - glow) * Math.min(1, dt * 4);
      for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283 + t * .4; if (i / 16 < ring) world.dot(b.d + cos(a) * 1.5, b.y + .1, b.z + sin(a) * 1.1, .26, hex('#fff0a0'), .9); } if (glow > .05) world.dot(b.d, b.y + 1.1, b.z + .6, 3.6, hex('#ffe8a0'), glow * .22);
      A.hero({ tall: 2.5, lift: hop, lean: x * .62 + sin(t * 9) * .03 * Math.abs(leg), squash: (1 + (y > 0 ? y * .3 : y * .36)) * (1 + sin(t * 1.9) * .012), wide: 1 - (y > 0 ? y * .14 : y * .2) }); if (!S.still) world.shadow(b.d, b.y, b.z, 1.25);
      for (const p of petals) { p.x += (.5 + wind * 11) * dt; p.y -= (.5 + sin(t + p.s) * .2) * dt; if (p.y < -.4) { p.y = 9; } if (p.x > 12) p.x -= 23; if (p.x < -12) p.x += 23; world.dot(p.x + sin(t * 1.3 + p.s) * .4, p.y, p.z, .14, p.s > 3 ? PINK2 : PINK, .9); }
      A.bits(dt); const sway = sin(t * .16) * .5;
      world.draw(dt, slim ? [sway, 3.9, -9.4] : [sway, 2.7, -7.8], slim ? [0, 2.75, 5] : [0, 2.15, 3], { wide: slim ? 1.06 : .9, z: 0 });
      A.bar(k, hold(along(), 0, 1), part === 'repeat' ? `${step} / ${list.length}` : ''); if (note && !over) label(k, note, 548); A.words(k, dt, 9, []);
    }
    const label = (k, text, y) => { const size = Math.min(26, (g.W - 40) / text.length / .58), w = text.length * size * .56 + 34; k.round('rgba(20,24,44,.6)', g.W / 2 - w / 2, y - 21, w, 42, 14); k.text(text, g.W / 2, y + 1, size, '#fff'); };
    g.stage((k, t, dt) => {
      clock += dt; time += dt; nod -= dt; shut = false; if (!over) { pad.tick(dt); PARTS[part](dt); }
      const ease = Math.min(1, dt * 3.4), quick = Math.min(1, dt * 9); wind += (windTo - wind) * Math.min(1, dt * 1.5); leg += (legTo - leg) * Math.min(1, dt * 4); let a = pad.steer, c = -pad.lift; const l = Math.hypot(a, c); if (l > 1) { a /= l; c /= l; } if (over) { a = 0; c = 1; }
      me[0] += (hold(a + wind, -1, 1) - me[0]) * quick; me[1] += (c - me[1]) * quick; for (const i of [0, 1]) it[i] += (want[i] - it[i]) * ease; show(k, t, dt);
    }, hands);
    S.course.now = { kind: 'breath', b, pad, me, want, world, get part() { return part; }, set part(v) { if (v === 'show') deal(); next(v); }, get wind() { return wind; }, get list() { return list; }, get step() { return step; }, get hits() { return misses; }, get got() { return still ? Math.round(good / still * 100) : 0; }, get clock() { return clock; }, set clock(v) { clock = v; } };
  });
})();
