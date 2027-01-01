/* Story, training: hurdles. Climb a steep hill while logs roll down it. The hill has five lanes and every log is five pieces, one for each lane:
   '=' smooth, jump it; 'Y' with branches, too high to jump; '.' missing, stand there; 'R' a red one that can be kicked back up.
   Rocks break the piece that hits them, so there's a gap below them. Low branches over the hill stop a jump. Six stretches with a ledge after each. */
(() => {
  const S = PokemonStory, M = PokemonMinis, W3 = PokemonWorld, { hex, mix, hold, smooth, noise, hash, place } = W3, { C, builder, coinOf } = S.kit, say = Math.random, G = 25;
  const LANE = 2.3, EDGE = 5.45, STEEP = .52, PITCH = -Math.atan(STEEP), LONG = 36, REST = 8, FIRST = 8, R = .7, HIGH = 1.05, TALL = 1.7;
  const laneX = i => (i - 2) * LANE, laneOf = d => hold(Math.round(d / LANE) + 2, 0, 4);
  /* u is how far up the stretch. rocks [lane, u]; boughs [first lane, last lane, u]; hollow [lane, u from] (6 long);
     walls [u, open lane, what's in the opening: 'stone' to push aside, 'door' to break]; waves come one after another, every so many seconds. */
  const HILL = [
    { say: 'Jump the logs', who: [66], every: 3.5, v: 5.6, waves: ['=====', '==.==', '=====', '.====', '===.='], rocks: [[2, 20]], boughs: [[0, 1, 13], [3, 4, 27]], coins: [[2, 7, 1], [0, 13], [2, 17], [4, 27], [2, 32, 1]] },
    { say: 'Jump where there are no branches', who: [56], every: 3.6, v: 6, waves: ['YY=YY', '=YYYY', 'YYY=Y', 'YY.YY', 'YYYY=', 'Y==YY'], rocks: [[1, 13], [3, 25]], boughs: [[3, 4, 14], [0, 1, 25]], coins: [[2, 6, 1], [1, 10], [4, 18], [3, 22], [0, 31]] },
    { say: 'Hide in the hollow logs', who: [67], every: 4, v: 6.2, waves: ['YYYYY', 'Y=YYY', 'YYYYY', 'YYY=Y'], rocks: [[4, 32]], boughs: [[0, 2, 15], [2, 4, 25]], hollow: [[3, 5], [1, 19]], coins: [[3, 8], [4, 15], [1, 22], [0, 28], [4, 29]] },
    { say: 'Push the stones and hide behind them', who: [67], every: 4.6, v: 6, waves: ['YYYYY', 'YYYYY', 'YY=YY'], walls: [[10, 1, 'stone'], [21, 3, 'stone'], [32, 2, 'stone']], coins: [[4, 7], [1, 13], [0, 18], [4, 24], [2, 28]] },
    { say: 'Kick a red log to break the door', who: [57], every: 2.5, v: 6, waves: ['R....', '...R.', 'YY=YY', '..R..', '...R.', '.R...', 'Y=YYY', '...R.', '....R'], rocks: [[1, 11], [3, 19]], boughs: [[2, 2, 13]], walls: [[33, 3, 'door']], coins: [[0, 8], [1, 8], [4, 18], [2, 23], [0, 29]] },
    { say: 'Kick the red logs back at them', who: [57, 68, 62], boss: true, every: 5.4, v: 6.2, waves: ['==.==', 'YY=YY', '=YYY=', 'Y=.=Y'], rocks: [[2, 13]], boughs: [[0, 0, 20], [4, 4, 9]], walls: [[33, 2, 'gate']], coins: [[2, 9], [0, 14], [4, 20], [1, 25], [3, 28]] }
  ];
  const start = i => FIRST + i * (LONG + REST), TOP = start(HILL.length) - REST, END = TOP + 13;
  // How high the hill is at z.
  const rise = z => { let h = 0; for (let i = 0; i < HILL.length; i++) h += hold(z - start(i), 0, LONG) * STEEP; return h; }, slope = z => { const u = (z - FIRST) % (LONG + REST); return z > FIRST && z < TOP && u < LONG ? PITCH : 0; };

  const BARK = hex('#a8703c'), BARK2 = hex('#c08a50'), DARK = hex('#5e4030'), CUT = hex('#f0cf94'), LEAF = hex('#4f9a48'), LEAF2 = hex('#78bc58'), RED = hex('#d8402f'), RED2 = hex('#f06848'), ROCK = hex('#928a9c'), BLUE = hex('#7c9cc4');
  // A thin stick from a to b, thinner at the end.
  const stick = (s, a, b, r, color, end = .35) => { const f = b.map((v, i) => v - a[i]), l = Math.hypot(...f), n = f.map(v => v / l), up = Math.abs(n[1]) > .9 ? [1, 0, 0] : [0, 1, 0], x = [up[1] * n[2] - up[2] * n[1], up[2] * n[0] - up[0] * n[2], up[0] * n[1] - up[1] * n[0]], y = [n[1] * x[2] - n[2] * x[1], n[2] * x[0] - n[0] * x[2], n[0] * x[1] - n[1] * x[0]], P = (o, i, q) => { const t = i / 4 * 6.2832; return o.map((v, j) => v + (x[j] * Math.cos(t) + y[j] * Math.sin(t)) * q); }; for (let i = 0; i < 4; i++) s.quad(P(a, i, r), P(b, i, r * end), P(b, i + 1, r * end), P(a, i + 1, r), color); };
  // A log lying across the hill. The strips have two colors, so you can see it roll.
  const round = (s, w, r, one, two, glow = 0) => { const n = 10, P = (q, i, k = 1) => { const t = i / n * 6.2832; return [q * w / 2, Math.sin(t) * r * k, Math.cos(t) * r * k]; }; for (let i = 0; i < n; i++) { s.quad(P(-1, i), P(-1, i + 1), P(1, i + 1), P(1, i), i % 5 < 2 ? two : one, glow); for (const q of [-1, 1]) { s.tri(P(q, i), P(q, i + 1), [q * w / 2, 0, 0], one); const o = q * 1.01; s.tri(P(o, i, .84), P(o, i + 1, .84), [o * w / 2, 0, 0], i % 2 ? CUT : CUT.map(v => v * .9)); } } };
  const MODELS = {
    '=': s => round(s, LANE, R, BARK2, hex('#d8a468')),
    Y: s => { round(s, LANE, R * .92, DARK, hex('#74503c')); for (let i = 0; i < 9; i++) { const t = i * 2.4, x = -.9 + (i * .53) % 1.8, c = Math.cos(t), q = Math.sin(t), l = 1.75 + (i % 3) * .18; stick(s, [x, q * .5, c * .5], [x + (i % 2 ? .3 : -.3), q * l, c * l], .15, DARK); s.ball(x + (i % 2 ? .3 : -.3), q * l, c * l, .36, i % 2 ? LEAF : LEAF2, { seed: i }); } },
    R: s => { round(s, LANE * .86, R * 1.05, RED, RED2, .35); for (const q of [-.6, .6]) { const n = 10; for (let i = 0; i < n; i++) { const P = (x, j) => { const t = j / n * 6.2832; return [x, Math.sin(t) * R * 1.12, Math.cos(t) * R * 1.12]; }; s.quad(P(q - .13, i), P(q - .13, i + 1), P(q + .13, i + 1), P(q + .13, i), C.white, .25); } } },
    rock: s => { s.ball(0, .7, 0, 1.25, ROCK, { flat: 1.05, seed: 2 }); s.ball(.6, .3, -.5, .6, ROCK.map(v => v * .9), { seed: 5 }); },
    stone: s => { s.ball(0, 0, 0, 1.12, BLUE, { seed: 0 }); for (const y of [-.12]) s.cone(0, y, 0, 1.17, .26, hex('#f8d038'), { sides: 12, top: 1.17, glow: .3 }); },
    hollow: s => { const n = 12, L = 6, P = (r, i, z) => { const t = i / n * 6.2832; return [Math.cos(t) * r, .95 + Math.sin(t) * r, z]; }; for (let i = 0; i < n; i++) { const c = i % 2 ? BARK : BARK2; s.quad(P(1.32, i, 0), P(1.32, i, L), P(1.32, i + 1, L), P(1.32, i + 1, 0), c); s.quad(P(1.05, i + 1, 0), P(1.05, i + 1, L), P(1.05, i, L), P(1.05, i, 0), DARK.map(v => v * .75)); for (const z of [0, L]) s.quad(P(1.05, i, z), P(1.32, i, z), P(1.32, i + 1, z), P(1.05, i + 1, z), CUT); } s.ball(-1.1, 1.8, 2, .45, LEAF2, { seed: 4 }); s.ball(1, 1.9, 4.4, .4, LEAF, { seed: 7 }); },
    wall: s => { for (let i = 0; i < 4; i++) { const x = (i - 1.5) * LANE / 4; s.cone(x, -.5, 0, .31, 2.1 + (i % 2) * .16, i % 2 ? BARK : BARK2, { sides: 6, top: .28 }); s.cone(x, 1.6 + (i % 2) * .16, 0, .28, .42, CUT, { sides: 6 }); } s.box(0, .75, -.34, LANE, .2, .12, DARK); },
    door: s => { for (let i = 0; i < 4; i++) s.box((i - 1.5) * .56, -.3, 0, .5, 2.1, .16, hex(i % 2 ? '#f0b040' : '#e09830')); stick(s, [-1, .1, -.16], [1, 1.6, -.16], .13, RED, 1); stick(s, [1, .1, -.18], [-1, 1.6, -.18], .13, RED, 1); },
    bit: s => s.box(0, -.15, 0, .3, .3, .7, BARK2), leaf: s => s.ball(0, 0, 0, .3, LEAF2), redbit: s => s.box(0, -.15, 0, .3, .3, .7, RED2), pebble: s => s.ball(0, 0, 0, .3, ROCK), coin: coinOf,
    flag: s => { s.cone(0, 0, 0, .1, 3.4, C.white, { sides: 5, top: .08 }); s.tri([0, 3.3, 0], [1.3, 2.85, 0], [0, 2.4, 0], RED, .3); s.tri([0, 3.3, .01], [0, 2.4, .01], [1.3, 2.85, .01], RED, .3); }
  };
  // A tree at the side with one long low branch over some lanes.
  const boughOf = (a, b) => s => { const left = a === 0, q = left ? -1 : 1, x0 = q * 7.6, x1 = left ? laneX(b) + LANE / 2 - .1 : laneX(a) - LANE / 2 + .1, n = Math.max(2, Math.round(Math.abs(x1 - x0) / 1.05)); s.cone(x0, -2, 0, .75, 6, DARK, { sides: 7, top: .5 }); s.ball(x0, 5.2, 0, 2.3, LEAF, { seed: 3 }); s.ball(x0 + q, 6.5, .6, 1.6, LEAF2, { seed: 1 }); stick(s, [x0, 2.5, 0], [x1, 2.75, 0], .36, DARK, .5); for (let i = 1; i <= n; i++) { const x = x0 + (x1 - x0) * i / n - q * .2 * (i === n ? -1 : 0); for (const z of [-1, 1]) { stick(s, [x, 2.65, 0], [x - q * .5, 2.35, z * 1.6], .13, DARK); s.ball(x - q * .4, 2.45, z * 1.45, .52, i % 2 ? LEAF : LEAF2, { flat: .7, seed: i + z }); } s.ball(x, 2.95, 0, .6, i % 2 ? LEAF2 : LEAF, { flat: .7, seed: i }); } };

  // Points: getting to the top, not being hit, and coins (20 of the 30 is enough). Time doesn't count.
  const SCORE = { top: 50, hits: 30, hit: 3, coins: 20 };
  S.how.hurdles = {
    score: [['Reach the top', SCORE.top, ''], ['Hits', SCORE.hits, `-${SCORE.hit} each`], ['Coins', SCORE.coins, '+1 each']],
    goal: 'Climb the hill and get past the rolling logs.', line: 'Climb past rolling logs',
    rows: [['slide', 'Slide to walk', '← ↑ ↓ →', 'Walk'], ['up', 'Swipe up to jump', 'Space', 'Jump a log'], [() => {
      const el = M.make('canvas', { width: 160, height: 160 }), c = el.getContext('2d'); c.fillStyle = '#1c2440'; c.beginPath(); c.roundRect(6, 50, 148, 60, 22); c.fill(); c.fillStyle = '#30a060'; c.beginPath(); c.roundRect(58, 56, 44, 48, 14); c.fill(); c.fillStyle = '#fff'; c.fillRect(24, 70, 20, 20); for (const [x, n] of [[74, 1], [110, 2]]) for (let i = 0; i < n; i++) { c.beginPath(); c.moveTo(x + i * 16, 68); c.lineTo(x + 16 + i * 16, 80); c.lineTo(x + i * 16, 92); c.fill(); } return el;
    }, 'Tap the bar to keep walking', '1 2 3', 'Change your speed'], [() => {
      const el = M.make('canvas', { width: 160, height: 160 }), c = el.getContext('2d'); c.lineCap = 'round'; const line = (color, w, ...p) => { c.strokeStyle = color; c.lineWidth = w; c.beginPath(); p.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.stroke(); };
      for (const [x, y] of [[34, 40], [56, 32], [116, 40], [136, 50], [32, 122], [128, 124]]) { line('#5e4030', 8, [x, 82], [x, y]); c.fillStyle = '#58a850'; c.beginPath(); c.arc(x, y, 13, 0, 7); c.fill(); } line('#5e4030', 34, [28, 84], [58, 84]); line('#5e4030', 34, [104, 84], [134, 84]); c.lineCap = 'butt'; line('#d8a468', 34, [60, 84], [102, 84]); c.lineCap = 'round'; line('#f8d038', 9, [81, 54], [81, 20]); line('#f8d038', 9, [68, 33], [81, 18], [94, 33]); return el;
    }, 'Branches block your jump', '', 'Branches block your jump'], [['button', 'Kick', '#d8402f'], 'Kick a red log back up', 'X', 'Kick a red log back up']]
  };

  // The bar for how fast to keep walking.
  const PACES = [['Stop', 0], ['Slow', .5], ['Normal', 1]];
  const css = () => { if (document.getElementById('pace-css')) return; document.head.append(M.make('style', { id: 'pace-css', textContent: `.pace { touch-action: none; pointer-events: auto; position: absolute; left: .6rem; bottom: 1.1rem; display: flex; padding: 4px; border-radius: 16px; background: rgb(20 24 44 / .72); box-shadow: 0 4px 10px rgb(10 14 34 / .4); } .story-layer:has(.talk, .ask-story, .race-card) .pace { visibility: hidden; }
.pace button { width: 60px; height: 48px; padding: 0; border: 0; border-radius: 12px; background: none; color: #fff; font: 1rem/1 var(--font-sans); touch-action: none; user-select: none; -webkit-user-select: none; cursor: pointer; } .pace button[aria-pressed=true] { background: linear-gradient(rgb(255 255 255 / .3), transparent 55%), var(--c); box-shadow: inset 0 0 0 2px rgb(255 255 255 / .8); } @media (max-height: 460px) { .pace { bottom: .6rem; } .pace button { height: 44px; } }` })); };

  S.trainings.hurdles = g => new Promise(done => {
    const hillAt = (d, z) => { const a = Math.abs(d); return smooth(6.2, 9, a) * 1.6 + smooth(9, 34, a) * (4 + noise(d / 12, z / 14) * 6) + smooth(34, 120, a) * 46 * (.4 + noise(d / 34, z / 40)); }, ground = (d, z) => rise(z) + hillAt(d, z), kit = builder({ line: () => 0, high: () => 0, ground });
    const cols = [6.4, 9, 13, 19, 27, 38, 54, 78, 120, 190], sides = [.5, 1.5, 2.5].map(n => n * LANE);
    const A = S.arena(g, { ground, step: 2, cols: [...cols.map(n => -n).reverse(), ...sides.map(n => -n).reverse(), ...sides, ...cols], reach: 3, fog: [80, 250], sky: () => ({ s0: hex('#ffe4c4'), s1: hex('#a4ccf0'), s2: hex('#4c88d4'), sun: hex('#fff2c8'), tint: [1.04, 1.01, .98], star: 0 }),
      paint(d, z) { const a = Math.abs(d), n = noise(d / 3, z / 3); if (a > 5.9) return a < 7 ? mix(hex('#8c7a54'), hex('#7a9a58'), n) : mix(hex('#5c9c50'), hex('#9ccc74'), noise(d / 6, z / 6)); if (slope(z) === 0) return mix(hex('#a8c878'), hex('#bcd68c'), n); return mix(laneOf(d) % 2 ? hex('#d4b07c') : hex('#e4c894'), hex('#c8a470'), n * .5); },
      things(z0, z1, s) {
        for (let i = 0; i < 46; i++) { const z = z0 + hash(i, z0) * 80, d = (i % 2 ? 1 : -1) * (11.5 + hash(i, z0 + 3) * 36); kit.tree(s, { d, z, kind: ['pine', 'round', 'pine', 'snowy'][Math.floor(hash(i, 7) * 4)], s: 1 + hash(i, 9) * .8 }); }
        // Where the logs of each stretch end: a ditch with a stone edge.
        for (let i = 0; i < HILL.length; i++) { const z = start(i); if (z < z0 || z >= z1) continue; const y = rise(z); s.quad([-6, y + .03, z - 1.4], [-6, y + .03, z - .1], [6, y + .03, z - .1], [6, y + .03, z - 1.4], hex('#4c4048')); for (let j = 0; j < 9; j++) s.box(-5.4 + j * 1.35, y - .1, z - 1.7, 1.25, .28, .5, j % 2 ? ROCK : ROCK.map(v => v * 1.1)); }
        if (END - 3 >= z0 && END - 3 < z1) kit.torii(s, 0, rise(END), END - 3, 1.35);
      } });
    if (!A) return done(60);
    const { world, b } = A, model = Object.fromEntries(Object.entries(MODELS).map(([k, f]) => [k, world.model(f)])), shade = world.model(s => s.quad([-LANE / 2, .05, -2], [-LANE / 2, .05, 2], [LANE / 2, .05, 2], [LANE / 2, .05, -2], hex('#6c5c50')));
    const groove = world.model(s => { s.quad([-5.8, .04, -.45], [-5.8, .04, .45], [5.8, .04, .45], [5.8, .04, -.45], hex('#8c6c50')); for (const z of [-.6, .48]) s.box(0, -.05, z, 11.6, .17, .14, DARK); });
    const rocks = [], boughs = [], hollows = [], walls = [], stones = [], coins = [], logs = [], foes = [];
    HILL.forEach((h, i) => {
      const z = start(i); h.rocks?.forEach(([l, u]) => rocks.push({ d: laneX(l), z: z + u })); h.boughs?.forEach(([a, c, u]) => boughs.push({ a, c, z: z + u, model: world.model(boughOf(a, c)) })); h.hollow?.forEach(([l, u]) => hollows.push({ d: laneX(l), z: z + u, end: z + u + 6 }));
      h.walls?.forEach(([u, open, what]) => { const w = { z: z + u, open, what, shut: what !== 'stone', i }; walls.push(w); if (what === 'stone') stones.push({ d: laneX(open), z: z + u - 1.75, roll: 0 }); }); h.coins.forEach(([l, u, up]) => coins.push({ d: laneX(l), z: z + u, y: up ? 2.3 : 1 })); h.who.forEach((id, j) => foes.push({ id, i, d: h.boss ? laneX(j * 2) : 0, lane: j * 2, z: z + LONG + (h.boss ? 1 : 2.2), y: 0, next: 2 + j * 1.5, boss: h.boss }));
    });
    Object.assign(b, { d: 0, z: 0, y: 0, h: 0, vd: 0, vz: 0, vh: 0, air: false, out: 0, kick: 0, want: 0, squash: 0, base: 0 });
    let hits = 0, got = 0, clock = -3, over = false, shake = 0, cam = 0, end = 0, at = -1, since = 0, count = 0, told = 0, camD = 0, kicks = 0;

    /* ---------- hands: one finger walks, a fast swipe up with any finger jumps, a tap kicks ---------- */
    const pad = A.pad({ quiet: true }), fingers = new Map(), stickAt = { x: 0, y: 0 }; let lead = null;
    const px = () => (g.root.clientHeight || 600) / 600, leap = () => { b.jump = .2; }, kick = () => { if (over || clock <= 0) return; if (T.near) { b.want = 1.7; M.sound('tick'); } else { b.want = .4; if (b.kick <= 0) b.kick = .3; } }; // tapped early: it's kicked when it gets here
    const hands = {
      down(x, y, n) { fingers.set(n, { x, y, t: performance.now(), track: [[x, y, performance.now()]], ready: true, far: 0 }); if (lead === null) { lead = n; stickAt.x = x; stickAt.y = y; pad.at = [x, y]; } },
      move(x, y, n) {
        const f = fingers.get(n); if (!f) return; const now = performance.now(), p = px(); f.far = Math.max(f.far, Math.hypot(x - f.x, y - f.y) * p); f.track = f.track.filter(q => now - q[2] < 130); f.track.push([x, y, now]);
        const [x0, y0] = f.track[0], up = (y0 - y) * p, side = Math.abs(x - x0) * p; if (f.ready && up > 46 && up > side * 1.3) { f.ready = false; f.leapt = true; leap(); } else if (!f.ready && up < 12) f.ready = true;
        if (n !== lead) return; const w = 46 / p; stickAt.x = hold(stickAt.x, x - w, x + w); stickAt.y = hold(stickAt.y, y - w, y + w); const a = (x - stickAt.x) / w, c = (y - stickAt.y) / w, l = Math.hypot(a, c); pad.steer = l < .2 ? 0 : a / Math.max(1, l); pad.lift = l < .2 ? 0 : c / Math.max(1, l);
      },
      up(x, y, n) { const f = fingers.get(n); fingers.delete(n); if (n === lead) { lead = null; pad.at = null; pad.steer = pad.lift = 0; } if (!f) return; const ms = performance.now() - f.t, p = px(), rose = (f.y - y) * p; if (ms < 300 && f.far < 14) kick(); else if (!f.leapt && ms < 600 && rose > 34 && rose / ms > .17 && rose > Math.abs(x - f.x) * p * 1.3) leap(); } // a short swipe counts too, when the phone was too slow to see how fast it was
    };
    const T = A.thumbs = S.thumbs(g, [{ at: 'a1', name: 'Kick', key: ['x', 'e', 'Enter'], big: true, color: '#d8402f', down: kick }]), keys = e => { if (!pad.el.isConnected) return removeEventListener('keydown', keys); if (e.key === ' ' && !e.repeat) { e.preventDefault(); leap(); } }; addEventListener('keydown', keys);

    // The pace: walks up the hill by itself. Pulling back, or being hit, sets it to Stop.
    css(); let pace = 0; const paces = M.make('div', { className: 'pace' }), setPace = n => { pace = n; [...paces.children].forEach((el, i) => el.setAttribute('aria-pressed', i === n)); }; A.left = { el: paces }; paces.setAttribute('role', 'group'); paces.setAttribute('aria-label', 'Walking pace');
    PACES.forEach(([name], i) => { const el = M.make('button', { type: 'button', textContent: name }); el.style.setProperty('--c', ['#5a6480', '#c08a20', '#30a060'][i]); el.addEventListener('click', e => { if (!e.detail) setPace(i); }); paces.append(el); }); setPace(0); g.layer.append(paces);
    // A tap picks a pace. A slide that begins on the bar still walks.
    let from = null; const spot = e => { const q = g.root.getBoundingClientRect(), p = px(); return [(e.clientX - q.left) / p, (e.clientY - q.top) / p, `pace${e.pointerId}`]; }, drop = e => { if (!from || e.pointerId !== from.id) return; if (from.slid) hands.up(...spot(e)); else if (e.type === 'pointerup' && from.n >= 0) { M.sound('tap'); setPace(from.n); } from = null; };
    paces.addEventListener('pointerdown', e => { e.preventDefault(); if (from) return; from = { id: e.pointerId, n: [...paces.children].indexOf(e.target), at: spot(e), x: e.clientX, y: e.clientY }; try { paces.setPointerCapture(e.pointerId); } catch { /* fine without */ } }); paces.addEventListener('pointerup', drop); paces.addEventListener('pointercancel', drop); paces.addEventListener('contextmenu', e => e.preventDefault());
    paces.addEventListener('pointermove', e => { if (!from || e.pointerId !== from.id) return; if (!from.slid && Math.hypot(e.clientX - from.x, e.clientY - from.y) > 14) { from.slid = true; hands.down(...from.at); } if (from.slid) hands.move(...spot(e)); });
    const paceKeys = e => { if (!paces.isConnected) return removeEventListener('keydown', paceKeys); if (['1', '2', '3'].includes(e.key) && !e.target.matches?.('textarea,input')) setPace(e.key - 1); }; addEventListener('keydown', paceKeys);

    /* ---------- the logs ---------- */
    const chip = (x, y, z, kind, n) => { for (let i = 0; i < n && A.chips.length < 90; i++) A.chips.push({ x: x + (say() - .5) * 1.8, y, z, vx: (say() - .5) * 8, vy: 3 + say() * 6, vz: (say() - .6) * 7, t: 0, spin: say() * 9, model: model[kind] }); };
    function crack(o, l) { const kind = o.mask[l]; if (kind === '.') return; o.mask[l] = '.'; const x = laneX(l), y = rise(o.z) + 1; chip(x, y, o.z, kind === 'R' ? 'redbit' : 'bit', 4); if (kind === 'Y') chip(x, y, o.z, 'leaf', 3); if (o.z - b.z < 24 && o.z > b.z - 8) M.sound('clunk'); if (o.mask.every(m => m === '.')) o.gone = true; }
    // Logs go up and over walls and hollow logs.
    const liftAt = z => { let h = 0; for (const o of hollows) h = Math.max(h, 2.75 * smooth(o.z - 1.8, o.z - .1, z) * (1 - smooth(o.end + .1, o.end + 1.8, z))); for (const o of walls) h = Math.max(h, 2.5 * smooth(o.z - 2.4, o.z - .5, z) * (1 - smooth(o.z + .5, o.z + 2.4, z))); return h; };
    const roll = (i, mask) => logs.push({ i, z: start(i) + LONG + (HILL[i].walls ? .6 : 0), mask: [...mask], v: HILL[i].v, t: 0, drop: 1 });
    function spawn(dt) {
      const i = HILL.findIndex((_, j) => b.z > start(j) - 6 && b.z < start(j) + LONG - 5); if (i !== at) { if (i > told - 1) { told = i + 1; since = 0; } at = i; count = 0; b.wave = 1; } if (i < 0) return;
      const h = HILL[i], left = foes.filter(f => f.i === i && !f.gone); if (!left.length) return; b.wave -= dt; if (b.wave <= 0) { b.wave = h.every; roll(i, h.waves[count++ % h.waves.length]); left[0].push = .4; }
      if (h.boss) for (const f of left) { f.next -= dt; if (f.next <= 0) { f.next = 3.4 + left.length * .8; f.push = .4; const mask = [...'.....']; mask[laneOf(f.d)] = 'R'; roll(i, mask); } }
    }
    function beat(f) { if (f.gone) return; f.gone = .01; f.vx = (f.d < 0 ? -1 : 1) * 8; f.vy = 10; M.sound('punch'); A.burst(f.d, rise(f.z) + 1.4, f.z, 16, hex('#fff0a0')); shake = Math.max(shake, .5); if (!f.boss) return; A.pop('Knocked off', '#7df0a0'); if (!foes.some(o => o.boss && !o.gone)) { const w = walls.find(o => o.what === 'gate'); open(w); logs.forEach(o => { if (o.i === f.i) [0, 1, 2, 3, 4].forEach(l => crack(o, l)); }); } }
    function open(w) { if (!w.shut) return; w.shut = false; M.sound('boom'); shake = 1; chip(laneX(w.open), rise(w.z) + 1, w.z, 'bit', 12); A.burst(laneX(w.open), rise(w.z) + 1, w.z, 12, C.gold); A.pop('Open', '#7df0a0'); }
    function moveLogs(dt) {
      for (const o of [...logs]) {
        if (o.gone) { logs.splice(logs.indexOf(o), 1); continue; } const was = o.z; o.t += dt; o.drop = Math.max(0, o.drop - dt * 4); o.z += (o.up ? 15 : -o.v) * dt; const lo = Math.min(was, o.z), hi = Math.max(was, o.z);
        for (const r of rocks) if (r.z > lo && r.z <= hi) crack(o, laneOf(r.d)); for (const r of stones) if (r.z > lo && r.z <= hi) for (let l = 0; l < 5; l++) if (Math.abs(laneX(l) - r.d) < 1.5) crack(o, l);
        if (o.up) { // a red one going back up breaks whatever it meets
          const l = o.mask.indexOf('R'); if (l < 0) continue; for (const q of logs) if (q !== o && !q.up && q.mask[l] !== '.' && Math.abs(q.z - o.z) < 1.2) { crack(q, l); if (q.gone) continue; }
          for (const w of walls) if (w.z - .8 > lo && w.z - .8 <= hi) { if (w.what === 'gate') { const f = foes.find(f => f.boss && !f.gone && Math.abs(f.d - laneX(l)) < 1.6); if (f) beat(f); } else if (w.what === 'door' && w.open === l) open(w); crack(o, l); }
          if (o.z > start(o.i) + LONG) crack(o, l);
        } else if (o.z < start(o.i) - .7) for (let l = 0; l < 5; l++) crack(o, l);
      }
    }

    /* ---------- walking, jumping, being hit ---------- */
    const under = () => boughs.find(o => Math.abs(b.z - o.z) < 2 && b.d > laneX(o.a) - LANE / 2 - .1 && b.d < laneX(o.c) + LANE / 2 + .1), inside = () => hollows.find(o => b.z > o.z - .1 && b.z < o.end + .1 && Math.abs(b.d - o.d) < 1.1);
    function hurt(text) { if (b.safe > 0 || over) return; hits++; b.safe = 2.1; b.out = .75; b.vz = -11; b.vd *= .3; b.vh = 5; b.air = true; shake = 1; setPace(0); M.sound('punch'); A.burst(b.d, b.y + 1, b.z, 12, C.gold); A.pop(text, '#ff8078'); }
    function solid(dt, wasD, wasZ) {
      for (const o of rocks) { const x = b.d - o.d, z = b.z - o.z, l = Math.hypot(x, z) || 1; if (l < 1.35) { b.d = o.d + x / l * 1.35; b.z = o.z + z / l * 1.35; } }
      for (const o of stones) { // walk against its side to push it along the groove
        const x = b.d - o.d, z = b.z - o.z, L = 1.4; o.hot = false; if (Math.hypot(x, z) < L) { if (Math.abs(x) > .7 && pad.steer * x < -.2 * Math.abs(x) && !b.air) { const to = hold(o.d - Math.sign(x) * 3.8 * dt, -4.6, 4.6); o.roll += Math.abs(to - o.d); if (Math.floor(o.roll * 1.2) !== Math.floor((o.roll - Math.abs(to - o.d)) * 1.2)) { M.sound('rumble'); A.puff({ x: o.d, y: rise(o.z) + .2, z: o.z, r: .9, life: .5, color: hex('#d8c8a8') }); } o.d = to; o.hot = true; b.d = o.d + Math.sign(x) * Math.sqrt(Math.max(.01, L * L - z * z)); } else { const l = Math.hypot(x, z) || 1; b.d = o.d + x / l * L; b.z = o.z + z / l * L; } }
        if (!o.hot) o.d += (laneX(laneOf(o.d)) - o.d) * Math.min(1, dt * 5); }
      for (const o of walls) { const free = !o.shut && Math.abs(b.d - laneX(o.open)) < .95; if (Math.abs(b.z - o.z) < .75) { if (!free) { if (Math.abs(wasZ - o.z) < .74 && !o.shut) b.d = laneX(o.open) + hold(b.d - laneX(o.open), -.94, .94); else b.z = o.z + (wasZ < o.z ? -.75 : .75); } } }
      for (const o of hollows) if (b.z > o.z - .3 && b.z < o.end + .3) { const x = b.d - o.d, was = Math.abs(wasD - o.d) < 1.1 && wasZ > o.z - .3 && wasZ < o.end + .3; if (was) { if (b.z > o.z && b.z < o.end) b.d = o.d + hold(x, -.65, .65); } else if (Math.abs(x) < 1.6) { if (wasZ <= o.z - .3 || wasZ >= o.end + .3) { if (Math.abs(x) > .95) b.z = wasZ; else b.d = o.d + hold(x, -.65, .65); } else b.d = o.d + Math.sign(x || 1) * 1.6; } }
      b.d = hold(b.d, -EDGE, EDGE); b.z = Math.max(b.base, b.z);
    }
    function move(dt) {
      for (const k of ['safe', 'out', 'kick', 'want']) b[k] -= dt; const go = 6 + g.num('ka') * .14, wasD = b.d, wasZ = b.z, back = pad.lift > .5 && pad.lift > Math.abs(pad.steer); if (pace && back) setPace(0); const lift = pace ? Math.min(-PACES[pace][1], pad.lift < -.5 ? pad.lift : 0) : pad.lift, held = lead !== null || pad.steer || lift;
      if (b.out > 0) { b.vz *= 1 - dt * 1.4; } else if (!b.air || held) { const q = Math.min(1, dt * (b.air ? 6 : 13)); b.vd += (pad.steer * go * 1.1 - b.vd) * q; b.vz += (-lift * go * (lift > 0 ? 1.15 : 1) - b.vz) * q; }
      b.d += b.vd * dt; b.z += b.vz * dt; if (Math.abs(b.vd) > 1) b.face = Math.sign(b.vd); solid(dt, wasD, wasZ);
      if (b.jump > 0 && !b.air && b.out <= 0) { b.jump = 0; b.air = true; b.vh = 10.4; M.sound('jump'); for (let i = 0; i < 4; i++) A.puff({ vx: (say() - .5) * 5, r: .6 }); }
      b.jump -= dt; if (b.air) { b.vh -= G * dt; b.h += b.vh * dt; const roof = inside() ? .1 : under() ? .62 : 99; if (b.h > roof && b.vh > 0 && b.out <= 0) { b.h = roof; b.vh = -1; M.sound('clunk'); if (roof > .5) { chip(b.d, b.y + 2.4, b.z, 'leaf', 5); if (!(b.bonk > clock)) A.pop('A branch is in the way', '#ffd070'); b.bonk = clock + 2; } } if (b.h <= 0 && b.vh < 0) { b.h = 0; b.air = false; b.vh = 0; b.squash = .28; M.sound('tick'); } }
      b.y = rise(b.z) + b.h; const i = HILL.findIndex((_, j) => b.z > start(j) - REST + 1 && b.z < start(j) + LONG); if (i >= 0) b.base = Math.max(b.base, start(i) - REST + 1.5); if (b.z > TOP) b.base = Math.max(b.base, TOP + .5);
      for (const f of foes) if (!f.boss && !f.gone && b.z > f.z - 3.4) beat(f);
      const mine = o => { const l = o.mask.indexOf('R'); return l >= 0 && !o.up && Math.abs(laneX(l) - b.d) < 1.75 ? l : -1; };
      if (b.want > 0 && b.out <= 0) for (const o of logs) if (mine(o) >= 0 && o.z - b.z > -.6 && o.z - b.z < 3.3) { b.want = 0; b.kick = .3; o.up = true; kicks++; b.safe = Math.max(b.safe, .35); M.sound('punch'); shake = Math.max(shake, .45); A.burst(laneX(mine({ ...o, up: false })), rise(o.z) + .8, o.z, 12, hex('#ffd0a0')); break; }
      const red = logs.filter(o => mine(o) >= 0 && o.z - b.z > -.4 && o.z - b.z < 9).sort((p, q) => p.z - q.z)[0], near = !!red; T.red = red; if (!near && b.want > .4) b.want = 0; if (T.near !== near) { T.near = near; T.on.Kick.el.classList.toggle('ready', near); }
      if (b.safe <= 0 && !over) for (const o of logs) { if (o.up || Math.abs(o.z - b.z) > 1.7) continue; const hide = inside(); if (hide) continue; const up = liftAt(o.z); for (let l = 0; l < 5; l++) { const kind = o.mask[l]; if (kind === '.' || Math.abs(laneX(l) - b.d) > LANE / 2 + .18) continue; const tall = kind === 'Y' ? 1.95 : R, deep = kind === 'Y' ? 1.15 : .72; if (Math.abs(o.z - b.z) < deep && b.h < up + R + (kind === 'Y' ? tall : HIGH - R) && b.h + TALL > up + R - tall) { hurt(kind === 'Y' && b.air ? 'Too high to jump' : 'Hit'); break; } } }
      for (const q of coins) if (!q.got && Math.hypot(b.d - q.d, b.z - q.z) < 1.3 && Math.abs(b.h + 1 - q.y) < 1.25) { q.got = true; got++; M.sound('coin'); A.burst(q.d, rise(q.z) + q.y, q.z, 4, C.gold); }
      if (b.z > END - 3) finish();
    }

    /* ---------- drawing ---------- */
    function show(k, t, dt) {
      const near = z => z > b.z - 16 && z < b.z + 85; b.squash = Math.max(0, b.squash - dt * 1.8); shake = Math.max(0, shake - dt * 2.6);
      for (const o of rocks) if (near(o.z)) world.add(model.rock, place(o.d, rise(o.z), o.z, o.z)); for (const o of stones) if (near(o.z)) { world.add(groove, place(0, rise(o.z), o.z, 0, PITCH)); world.add(model.stone, place(o.d, rise(o.z) + 1, o.z, 0, PITCH * .5, -o.d / 1.1 * .35)); world.shadow(o.d, rise(o.z) + .3, o.z, 1.6); }
      for (const o of walls) if (near(o.z)) for (let l = 0; l < 5; l++) if (l !== o.open) world.add(model.wall, place(laneX(l), rise(o.z), o.z)); else if (o.shut) world.add(model.door, place(laneX(l), rise(o.z), o.z, 0, o.what === 'door' ? Math.sin(t * 4) * .03 : 0), o.what === 'door' ? [1.1 + Math.sin(t * 5) * .15, 1.1, 1] : [.8, .8, .9]);
      for (const o of hollows) if (near(o.z)) world.add(model.hollow, place(o.d, rise(o.z), o.z, 0, PITCH), null, inside() === o ? .38 : 1);
      for (const o of boughs) if (near(o.z)) { for (let l = o.a; l <= o.c; l++) world.add(shade, place(laneX(l), rise(o.z), o.z, 0, PITCH), null, .42); const hide = b.z > o.z - 1.5 && b.z < o.z + 7 && b.d > laneX(o.a) - 2 && b.d < laneX(o.c) + 2; o.see = (o.see ?? 1) + ((hide ? .4 : 1) - (o.see ?? 1)) * Math.min(1, dt * 9); world.add(o.model, place(0, rise(o.z), o.z), null, o.see > .98 ? 1 : o.see); }
      for (const o of logs) { if (!near(o.z)) continue; const y = rise(o.z) + R + liftAt(o.z) + o.drop * 1.2; for (let l = 0; l < 5; l++) if (o.mask[l] !== '.') { world.add(model[o.mask[l]], place(laneX(l), y, o.z, 0, (o.up ? 20 : -o.v / R) * o.t), o.mask[l] === 'R' ? [1.05 + Math.sin(t * 9) * .12, 1.05, 1.05] : null); world.shadow(laneX(l), rise(o.z) + .3, o.z, 1.5, .55); } }
      for (const f of foes) {
        if (!near(f.z)) continue; const y = rise(f.z); if (f.gone) { f.gone += dt; f.vy -= 22 * dt; f.y += f.vy * dt; f.d += f.vx * dt; if (f.gone < 2.4) world.mon(g.ready({ id: f.id }), f.d, y + f.y, f.z, f.boss ? 3.2 : 2.5, { lean: f.gone * 8 }); continue; }
        f.push = (f.push || 0) - dt; if (f.boss && f.push < -1) { f.turn = (f.turn ?? 5) - dt; if (f.turn < 0) { f.turn = 6; const all = foes.filter(o => o.boss && o !== f && !o.gone).map(o => o.lane); f.lane = [f.lane - 1, f.lane + 1, f.lane + 2, f.lane - 2].find(l => l >= 0 && l < 5 && !all.includes(l)) ?? f.lane; } f.d += hold(laneX(f.lane) - f.d, -3 * dt, 3 * dt); }
        const p = Math.max(0, f.push) / .4; world.mon(g.ready({ id: f.id }), f.d, y + Math.abs(Math.sin(t * 5 + f.d)) * .12, f.z, f.boss ? 3.4 : 2.6, { squash: 1 - p * .16, wide: 1 + p * .12, flip: b.d > f.d }); world.shadow(f.d, y, f.z, 1.5);
      }
      for (let i = 1; i <= HILL.length; i++) { const z = start(i) - REST + 1.5; if (near(z)) for (const q of [-5.7, 5.7]) world.add(model.flag, place(q, rise(z), z, Math.sin(t * 3 + i) * .25)); }
      for (const q of coins) if (!q.got && near(q.z)) world.add(model.coin, place(q.d, rise(q.z) + q.y + Math.sin(t * 3 + q.z) * .1, q.z, t * 3 + q.z));
      const go = Math.min(1, Math.hypot(b.vd, b.vz) / 6), jab = Math.max(0, b.kick) / .3; A.hero({ lift: b.air ? 0 : Math.abs(Math.sin(t * 14)) * .18 * go, lean: b.out > 0 ? b.out * 12 : b.vd * .02 + Math.sin(t * 14) * .06 * go - jab * .5 * b.face, squash: 1 - b.squash, wide: 1 + b.squash * .5 + jab * .15 }); if (!S.still) world.shadow(b.d, rise(b.z) + .12, b.z, 1.15 - Math.min(.5, b.h * .2)); if (b.out > 0 && say() < dt * 30) A.puff({ r: .9, y: b.y + .4, color: hex('#d8c8a8') });
      A.bits(dt); end = over ? Math.min(3, end + dt * 2) : 0; const base = rise(b.z); cam = cam === 0 ? base : cam + (base + b.h * .15 - cam) * Math.min(1, dt * 7); camD += (b.d * (A.slim() ? .7 : .4) - camD) * Math.min(1, dt * 7); const j = () => (say() - .5) * shake * .5, slim = A.slim();
      world.draw(dt, [camD + j(), cam + (slim ? 7.6 : 6.6) + j(), b.z - (slim ? 11.5 : 10) + end * .6], [camD * .93, cam + (slim ? 3.4 : 2.3), b.z + 7.5], { wide: slim ? 1.2 : 1, z: b.z });
      A.bar(k, hold(b.z / (END - 3), 0, 1), `${got} / ${coins.length} coins`); if (over) return; tapTip(k, t); since += dt; const h = HILL[told - 1]; if (h && since < 5 && !T.near) lines(k, h.say); A.words(k, dt, clock, []);
    }
    // A ring around the red log you can kick, with a finger tapping it until you've done it a few times.
    const HAND = new Path2D('M13 27V8a4 4 0 0 1 8 0v12l10 2.6a5 5 0 0 1 3.7 5.7L33 39a7 7 0 0 1-7 6h-7a9 9 0 0 1-7.400-3.900L4.600 31.500a3.600 3.600 0 0 1 5.600-4.500z'), WORD = matchMedia('(hover: hover) and (pointer: fine)').matches ? 'Click' : 'Tap';
    function tapTip(k, t) {
      const o = T.red; if (!o || o.up || o.gone) return; const l = o.mask.indexOf('R'); if (l < 0) return; const s = world.spot(laneX(l), rise(o.z) + R + liftAt(o.z), o.z); if (!s) return;
      const { c } = k, x = s[0] * g.W, y = s[1] * 600, set = b.want > 0, q = (t * 1.8) % 1, size = hold(900 / s[2], 40, 74); c.save(); c.lineWidth = 6; c.strokeStyle = set ? '#7df0a0' : '#ffe060'; c.beginPath(); c.arc(x, y, size * (set ? 1 : 1.15 - q * .2), 0, 7); c.stroke();
      if (kicks < 4 && !set) { const push = Math.max(0, Math.sin(q * 6.2832)) * 9; k.text(WORD, x, y - size - 20, 30, '#ffe060'); c.translate(x - 20, y - 6 + 9 - push); c.scale(1.35, 1.35); c.fillStyle = '#fff'; c.strokeStyle = '#1c2440'; c.lineWidth = 2.6; c.lineJoin = 'round'; c.fill(HAND); c.stroke(HAND); } c.restore();
    }
    // What this stretch asks for, on as many lines as it needs.
    const lines = (k, text) => { const size = 25, most = Math.max(12, Math.floor((g.W - 24) / size / .62)), rows = ['']; for (const w of text.split(' ')) { const last = rows.length - 1; if ((rows[last] + ' ' + w).trim().length > most) rows.push(w); else rows[last] = (rows[last] + ' ' + w).trim(); } k.c.font = '24px "DotGothic16", monospace'; const wide = Math.min(g.W - 8, Math.max(...rows.map(r => r.length)) * size * .56 + 30); k.round('rgba(20,24,44,.62)', g.W / 2 - wide / 2, 212, wide, rows.length * 31 + 14, 12); rows.forEach((r, i) => k.text(r, g.W / 2, 243 + i * 31, size, '#fff')); };
    g.stage((k, t, dt) => { clock += dt; if (clock > 0 && !over) { pad.tick(dt); spawn(dt); move(dt); } if (clock > 0) moveLogs(dt); if (over) { b.z = Math.min(END + 2, b.z + 4 * dt); b.h = Math.max(0, b.h - 6 * dt); b.y = rise(b.z) + b.h; } show(k, t, dt); }, hands);
    S.course.now = { kind: 'hurdles', b, pad, logs, stones, walls, rocks, boughs, hollows, foes, coins, world, kick, leap, setPace, get pace() { return pace; }, HILL, start, laneX, laneOf, get hits() { return hits; }, get got() { return got; }, get clock() { return clock; }, set clock(v) { b.z = v; b.d = 0; } };
    function finish() { if (over) return; over = true; const safe = Math.max(0, SCORE.hits - hits * SCORE.hit), rich = Math.min(SCORE.coins, got); S.course.now.parts = [['Reach the top', '', SCORE.top, SCORE.top], ['Hits', String(hits), safe, SCORE.hits], ['Coins', `${got} / ${coins.length}`, rich, SCORE.coins]]; A.end(done, SCORE.top + safe + rich); }
  });
})();
