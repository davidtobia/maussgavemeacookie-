/* Story, training: fire. Six puzzle rooms in a temple on a lava lake, seen from above. You hop one square at a time and the fire only moves
   when you do. Stones block fire and fill lava, ice cools it, a switch changes which fire is on, mirrors bend it. */
(() => {
  const S = PokemonStory, M = PokemonMinis, W3 = PokemonWorld, { hex, mix, hold, smooth, noise, hash, place } = W3, say = Math.random;

  /* ---------- the rules ---------- */
  // A room is a map. # wall, ~ lava, @ start, X the way out, O stone, I ice, / \ mirrors, K key, S switch, T torch, > < ^ v fire from a wall,
  // ) ( n u blue fire (on while the orange fire is off), R L U D a fire Pokemon and which way it goes first.
  const STEP = { u: [0, -1], d: [0, 1], l: [-1, 0], r: [1, 0] }, BACK = { u: 'd', d: 'u', l: 'r', r: 'l' }, JETS = { '>': 'r', '<': 'l', '^': 'u', v: 'd', ')': 'r', '(': 'l', n: 'u', u: 'd' }, BEND = { '/': { r: 'u', u: 'r', l: 'd', d: 'l' }, '\\': { r: 'd', d: 'r', l: 'u', u: 'l' } };
  function read(map) {
    const w = map[0].length, h = map.length, cells = map.join(''), R = { w, h, cells, jets: [], torches: [], keys: [], start: 0, exit: 0, move: { u: -w, d: w, l: -1, r: 1 } }, s = { h: 0, key: 0, flip: 0, lit: 0, b: Array(w * h).fill(''), r: Array(w * h).fill(0), w: [] };
    [...cells].forEach((c, p) => { if (JETS[c]) R.jets.push({ p, dir: JETS[c], blue: ')(nu'.includes(c) }); else if (c === 'T') R.torches.push(p); else if (c === '@') R.start = s.h = p; else if (c === 'X') R.exit = p; else if ('OI/\\'.includes(c)) s.b[p] = c; else if ('RLUD'.includes(c)) s.w.push({ p, d: c.toLowerCase() }); else if (c === 'K') R.keys.push(p); });
    R.wall = [...cells].map(c => c === '#' || c === 'T' || !!JETS[c]); R.lava = [...cells].map(c => c === '~'); s.key = R.keys.length ? 0 : 1; R.first = s; beams(R, s); return R;
  }
  const isOpen = (R, s) => !!s.key && s.lit === (1 << R.torches.length) - 1;
  // Where the fire goes. It melts ice and lights torches on its way; gives back every square that burns.
  function beams(R, s, melted = []) {
    const out = [];
    for (const j of R.jets) {
      if (j.blue !== !!s.flip) continue; let p = j.p, d = j.dir;
      for (let i = 0; i < 90; i++) { p += R.move[d]; const t = R.torches.indexOf(p); if (t >= 0) s.lit |= 1 << t; if (R.wall[p] || p === R.exit) break; const b = s.b[p]; if (b === 'I') { s.b[p] = ''; melted.push(p); } if (b === 'O') break; const turn = BEND[b]?.[d]; out.push({ p, from: d, to: turn || d, blue: j.blue }); if (turn) d = turn; }
    }
    return out;
  }
  // Where a fire Pokemon goes next: straight on, or back when something is in the way.
  function wander(R, s, o) { const can = q => !R.wall[q] && q !== R.exit && !s.b[q]; if (!can(o.p + R.move[o.d])) o.d = BACK[o.d]; if (can(o.p + R.move[o.d])) o.p += R.move[o.d]; return o; }
  // One hop. null when there's no room for it; burn when it ends in the fire.
  function hop(R, S0, dir) {
    const m = R.move[dir], n = S0.h + m, ev = []; if (n === R.exit) return isOpen(R, S0) ? { s: { ...S0, h: n }, won: true, ev } : { shut: true };
    if (R.wall[n] || (R.lava[n] && !S0.r[n])) return null;
    const s = { ...S0, b: S0.b, r: S0.r, w: S0.w.map(o => ({ ...o })) }, hot = S0.b.includes('I') ? new Set(beams(R, { ...S0, b: [...S0.b] }).map(o => o.p)) : null;
    const free = q => !R.wall[q] && q !== R.exit && !s.b[q] && R.cells[q] !== 'S' && !(R.cells[q] === 'K' && !s.key) && !s.w.some(o => o.p === q);
    if (s.b[n]) {
      const kind = s.b[n]; let q = n + m; if (!free(q)) return null; s.b = [...s.b]; s.b[n] = '';
      if (kind === 'I') { while (!(R.lava[q] && !s.r[q]) && !hot.has(q) && free(q + m)) q += m; }
      if (R.lava[q] && !s.r[q]) { s.r = [...s.r]; s.r[q] = 1; const all = [q]; if (kind === 'I') for (const k of Object.values(R.move)) if (R.lava[q + k] && !s.r[q + k]) { s.r[q + k] = 1; all.push(q + k); } ev.push({ what: 'sink', from: n, to: q, kind, all }); }
      else if (kind === 'I' && hot.has(q)) ev.push({ what: 'melt', from: n, to: q });
      else { s.b[q] = kind; ev.push({ what: 'push', from: n, to: q, kind }); }
    }
    s.h = n; if (R.cells[n] === 'K' && !s.key) { s.key = 1; ev.push({ what: 'key' }); } if (R.cells[n] === 'S') { s.flip = 1 - s.flip; ev.push({ what: 'flip' }); }
    let burn = false;
    for (const o of s.w) { const was = o.p; wander(R, s, o); if (o.p === n || (was === n && o.p === S0.h)) burn = true; }
    const melted = [], lit = s.lit; s.b = [...s.b]; const fire = beams(R, s, melted); melted.forEach(p => ev.push({ what: 'gone', p })); if (s.lit !== lit) ev.push({ what: 'lit', was: lit }); if (fire.some(o => o.p === n)) burn = true;
    return { s, burn, ev };
  }
  const keyOf = s => { let k = `${s.h},${s.key}${s.flip}${s.lit}`; for (let i = 0; i < s.b.length; i++) if (s.b[i]) k += s.b[i] + i; k += '|'; for (let i = 0; i < s.r.length; i++) if (s.r[i]) k += '.' + i; for (const o of s.w) k += o.d + o.p; return k; };
  // The shortest way out from s: 'uurl...', '' when there's none, null when it takes too long to look.
  function solve(R, s, most = 400000) {
    const seen = new Set([keyOf(s)]), list = [{ s, up: -1, d: '' }];
    for (let i = 0; i < list.length; i++) { for (const d of 'uldr') { const r = hop(R, list[i].s, d); if (!r || r.shut || r.burn) continue; if (r.won) { let way = d; for (let q = i; q > 0; q = list[q].up) way = list[q].d + way; return way; } const k = keyOf(r.s); if (seen.has(k)) continue;  seen.add(k); list.push({ s: r.s, up: i, d }); } if (list.length > most) return null; }
    return '';
  }

  /* ---------- the rooms ---------- */
  const ROOMS = S.fireRooms = [
    { say: ['Push stones to block the fire'], best: 15, map: [
      '####X####', '>....#..#', '#.......#', '#......##', '>.O..#..#', '#.......#', '#.......#', '#..OO...#', '##...##.#', '#...@.#.#', '###^#####'] },
    { say: ['Fill the lava with stones', 'Get the key'], best: 23, map: [
      '####X####', '##.#....#', '#~~~~~~~#', '#.....#.#', '#..#..K.#', '#~~#....#', '#~~~~~~~#', '#....O..<', '#...OO..#', '#...@O..#', '#########'] },
    { say: ['They move when you move', 'Get the key'], best: 23, map: [
      '####X####', '#.......#', '#...##..#', '##...#D.#', '##......#', '#.R.....#', '#.#.##K.#', '##....#.#', '###..D..#', '#..#@.R.#', '#########'] },
    { say: ['Ice slides and cools lava', 'Fire melts ice'], best: 29, map: [
      '####X####', '#..#....#', '#~~~~~~~#', '>~~~~~~~#', '#.O.....#', '#.....I.#', '>..#.#..#', '#~~~~~~~#', '#.#I.#.##', '#.#.@...#', '#########'] },
    { say: ['The switch changes', 'which fire is on'], best: 29, map: [
      '####X##v#', '#.......#', '>...#...#', '#....##.#', '#....#..#', ').S...S.#', ')...#.K.#', '#.O.O..##', '#...#...#', '##..@...#', '##^###n##'] },
    { say: ['Mirrors bend the fire', 'Light both torches'], best: 31, bird: true, map: [
      '##v#X####', '##.....\\#', '#.\\T.#..#', '#.......#', '#.......#', '#......T#', '#~~~~~~~#', '#...O#..#', '#./...###', '#...@...#', '#########'] }
  ];
  S.fireRules = { read, hop, solve, beams };
  S.how.fire = { score: [['Rooms', 50], ['Moves', 30, 'Use few'], ['Burns', 10, '\u22122 each'], ['Hints', 10, '\u22122 each']], goal: 'Get out of each room. The fire only moves when you do.', line: 'Puzzle rooms full of fire', rows: [['slide', 'Swipe to move one square', '← ↑ ↓ →', 'Move one square'], [['button', 'Undo', '#3f78d0'], 'Undo a move', 'Z', 'Undo a move'], [['button', 'Hint', '#c08a18'], 'Show the way', 'H', 'Show the way']] };

  /* ---------- the game ---------- */
  const Q = 2, GAP = 40, PITCH = .98, UP = 1.75, WIDE = .5, TURN = { u: 0, r: Math.PI / 2, d: Math.PI, l: -Math.PI / 2 };
  const FLOOR = hex('#8478a0'), FLOOR2 = hex('#746890'), WALL = hex('#7c3c4c'), WALL2 = hex('#b06a68'), DARK = hex('#3b3450'), BASALT = hex('#4a4560'), STONE = hex('#e0c890'), STONE2 = hex('#b89a64'), GOLD = hex('#ffd850'), RED = hex('#ff6a20'), HOT = hex('#ffd860'), PALE = hex('#fff4c0'), BLUE = hex('#3f8cff'), SKY = hex('#a8e8ff'), WHITE = [1, 1, 1];
  const fireOf = blue => blue ? [WHITE, SKY, BLUE] : [PALE, HOT, RED];
  S.trainings.fire = g => new Promise(done => {
    const tint = [1.06, .98, 1], land = (d, z) => { const a = Math.abs(d); return -7 + smooth(15, 40, a) * 24 * (.45 + noise(d / 7, z / 8)); };
    const A = S.arena(g, { ground: land, water: -1.1, waves: .35, step: 4, reach: 1, fog: [110, 260], cols: [-120, -80, -60, -48, -40, -34, -28, -23, -19, -15, 0, 15, 19, 23, 28, 34, 40, 48, 60, 80, 120], sky: () => ({ s0: hex('#7a2c34'), s1: hex('#5a2438'), s2: hex('#2a1838'), sun: hex('#ffb060'), tint, star: 0, lo: hex('#b82c10'), hi: hex('#f07820') }), paint: (d, z, y) => { const n = noise(d / 3, z / 3); return Math.abs(noise(d / 6 + 9, z / 5) - .5) < .035 && y > 0 ? [...mix(RED, HOT, n), .9] : mix(hex('#4a3048'), hex('#7a4a58'), n); } });
    if (!A) return done(60);
    const { world, b } = A, rooms = ROOMS.map(o => read(o.map)), LAST = rooms.length - 1;
    const xOf = p => (p % 9 - 4) * Q, zOf = (p, i) => i * GAP + (10 - Math.floor(p / 9)) * Q;
    /* the things in a room */
    const slab = (s, x, y, z, w, h, c, top) => { s.box(x, y, z, w, h, w, c, { top, taper: .9 }); };
    const M3 = {
      stone: world.model(s => { s.box(0, 0, 0, 1.72, 1.1, 1.72, STONE2, { top: STONE, taper: .94 }); s.box(0, 1.1, 0, 1.1, .12, 1.1, STONE, { top: hex('#f4e2b0') }); }),
      ice: world.model(s => { s.box(0, 0, 0, 1.7, 1.2, 1.7, hex('#8cd8f4'), { top: hex('#e4fbff'), glow: .55, taper: .9 }); s.quad([-.5, 1.23, -.5], [-.2, 1.23, .5], [0, 1.23, .5], [-.3, 1.23, -.5], WHITE, 1); }),
      '/': world.model(s => mirror(s, 1)), '\\': world.model(s => mirror(s, -1)),
      rock: world.model(s => { s.box(0, -2, 0, 1.98, 1.86, 1.98, DARK, { top: BASALT }); s.box(.2, -.14, .1, 1.1, .08, 1, BASALT, { top: hex('#5c5674'), a: .4 }); }),
      door: world.model(s => { s.box(0, 0, 0, 1.9, 2, .5, hex('#8a3c30'), { top: GOLD }); for (const x of [-.6, 0, .6]) s.box(x, 0, -.28, .12, 2, .08, GOLD); }),
      key: world.model(s => { for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283; s.box(Math.cos(a) * .42, 1.25 + Math.sin(a) * .42, 0, .26, .26, .22, GOLD, { glow: .5, bottom: true }); } s.box(0, 0, 0, .2, .95, .2, GOLD, { glow: .5, bottom: true }); s.box(.28, .05, 0, .4, .18, .18, GOLD, { glow: .5, bottom: true }); s.box(.24, .38, 0, .32, .18, .18, GOLD, { glow: .5, bottom: true }); }),
      plate: world.model(s => s.box(0, .02, 0, 1.3, .16, 1.3, WHITE, { glow: 0, taper: .86 })), ring: world.model(s => s.box(0, 0, 0, 1.75, .08, 1.75, DARK, { top: GOLD })),
      glow: world.model(s => s.quad([-.96, .04, -.96], [-.96, .04, .96], [.96, .04, .96], [.96, .04, -.96], WHITE)), 
      arrow: world.model(s => { s.tri([-.62, .12, .05], [0, .12, .8], [.62, .12, .05], WHITE, 1); s.quad([-.24, .12, -.7], [-.24, .12, .05], [.24, .12, .05], [.24, .12, -.7], WHITE, 1); }),
      torch: world.model(s => { s.cone(0, 0, 0, .62, 1, hex('#8a7a9c'), { sides: 8, top: .4 }); s.cone(0, 1, 0, .5, .45, GOLD, { sides: 8, top: .85 }); }),
      head: world.model(s => head(s, RED)), blue: world.model(s => head(s, BLUE))
    };
    function mirror(s, q) { const a = q * Math.PI / 4; s.box(0, 0, 0, 1.7, .4, 1.7, hex('#6c7894'), { top: hex('#8c9ab8') }); s.box(0, .4, 0, .34, 1, 2.05, hex('#7fa8d0'), { a, top: WHITE, glow: .35 }); s.box(0, 1.38, 0, .46, .12, 2.15, GOLD, { a, top: hex('#fff0a0') }); }
    function head(s, c) { const low = c.map(v => v * .62); s.box(0, 0, 0, 1.9, 1.2, 1.9, DARK, { top: hex('#544a6c') }); s.box(0, .5, .1, 1.5, 1.1, 1.5, low, { top: c, taper: .85 }); s.box(0, .3, 1, 1.05, .75, .9, low, { top: c, taper: .9 }); s.box(0, .42, 1.42, .75, .42, .1, HOT, { glow: 1 }); for (const x of [-.42, .42]) { s.box(x, 1.56, .42, .34, .16, .4, WHITE, { glow: 1 }); s.box(x, 1.7, .52, .16, .06, .18, DARK, { glow: 1 }); s.cone(x * 1.35, 1.4, -.45, .24, 1, PALE, { sides: 5 }); } }
    const built = rooms.map((R, i) => world.model(s => { [...R.cells].forEach((c, p) => { const x = xOf(p), z = zOf(p, 0), row = Math.floor(p / 9), n = hash(p, i); if (c === '~') return; s.box(x, -3, z, Q, 3, Q, DARK, { top: ((p % 9) + row) % 2 ? FLOOR : FLOOR2 }); if (c === '#') { const h = row === 10 ? .55 : row && p % 9 && p % 9 < 8 ? 1.15 : 1.3, k = .92 + n * .14; s.box(x, 0, z, 2, h - .22, 2, WALL.map(v => v * k)); s.box(x, h - .22, z, 1.94, .22, 1.94, WALL2.map(v => v * k), { taper: .94 }); } if (p === R.exit) { for (const q of [-1.15, 1.15]) s.box(x + q, 0, z, .5, 2.6, .9, hex('#d8b070')); s.box(x, 2.5, z, 3.2, .45, 1.1, GOLD); } if (p === R.start) s.box(x, .01, z, 1.5, .05, 1.5, GOLD, { top: hex('#8a7cac') }); }); for (const x of [-8, 8]) for (const z of [0, 20]) s.cone(x, z ? 1.3 : .55, z, .5, .6, GOLD, { sides: 7, top: .85 }); }));

    let at = 0, R = rooms[0], s = R.first, n = 0, past = [], fires = beams(R, { ...s, b: [...s.b] }), clock = 0, over = false, move = null, queue = '', burnt = 0, jump = 0, hits = 0, burns = 0, hints = 0, tips = [], doors = 0, shake = 0, camZ = 0, stuck = false, ended = 0; const scores = [], tallied = { n: 0, best: 0, burns: 0, hints: 0 };
    const dead = (q, o) => ({ ...o, b: [...o.b], w: o.w.map(v => ({ ...v })) }); // a copy that's safe to change
    const stand = () => { b.d = xOf(s.h); b.z = zOf(s.h, at); b.y = 0; }; stand();
    const look = () => { fires = beams(R, dead(0, s)); };

    /* the buttons */
    if (!document.getElementById('fire-style')) { const e = document.createElement('style'); e.id = 'fire-style'; e.textContent = '.run-pad.fire-pad{left:0;right:0;bottom:max(.9rem,env(safe-area-inset-bottom));grid-template:"a1 a2 a3" auto/76px 76px 76px;justify-content:center;gap:.9rem}.fire-pad .run-button{width:74px;height:74px;font-size:.95rem;transition:transform .2s,opacity .2s}.fire-pad .run-button.away{opacity:0;transform:scale(.4);pointer-events:none}.fire-pad .run-button.lit{animation:ready .5s ease-in-out infinite alternate;box-shadow:inset 0 0 0 4px #fff,0 0 0 4px rgb(20 24 44/.8),0 0 26px 8px #fff}@media (max-height:600px){.run-pad.fire-pad{gap:.6rem;bottom:.5rem}.fire-pad .run-button{width:64px;height:64px}}@media (min-aspect-ratio:1/1){.run-pad.fire-pad{left:auto;right:1.2rem;grid-template:"a1" auto "a2" auto "a3" auto/80px;}}'; document.head.append(e); }
    const T = A.thumbs = S.thumbs(g, [{ at: 'a1', name: 'Undo', key: ['z', 'Z', 'Backspace'], color: '#3f78d0', down: undo }, { at: 'a2', name: 'Restart', key: ['r', 'R'], color: '#8a5ac0', down: again }, { at: 'a3', name: 'Hint', key: ['h', 'H'], color: '#c08a18', down: hint }], 'left fire-pad');
    const show = () => { T.on.Undo.el.classList.toggle('away', !past.length); T.on.Restart.el.classList.toggle('away', !n); T.on.Undo.el.classList.toggle('lit', stuck); }; show();
    const idle = () => !over && !jump && !burnt && !g.paused;
    function undo() { if (!idle() || !past.length) return; ({ s, n } = past.pop()); move = null; queue = ''; tips = []; stuck = false; look(); stand(); M.sound('flip'); show(); }
    function again() { if (!idle() || !n) return; past.push({ s, n }); s = R.first; n = 0; move = null; queue = ''; tips = []; stuck = false; look(); stand(); M.sound('flip'); show(); }
    function hint() {
      if (!idle() || tips.length) return; const way = solve(R, s, 60000);
      if (!way) { stuck = true; M.sound('bad'); A.pop('Undo some moves', '#fff'); A.pop('No way out from here', '#ff9078'); show(); return; }
      hints++; M.sound('chime'); let o = s; for (const d of way.slice(0, 3)) { tips.push({ p: o.h, d }); o = hop(R, o, d).s; }
    }

    /* moving */
    function go(d) {
      if (over || jump || burnt) return; if (move) { if (queue.length < 2) queue += d; return; }
      if (d === 'l' || d === 'r') b.face = d === 'r' ? 1 : -1; const r = hop(R, s, d);
      if (!r || r.shut) { move = { bump: d, t: 0, long: .16, from: s, ev: [] }; M.sound(r ? 'bad' : 'clunk'); if (r) A.pop(s.key ? 'Light the torches' : 'Get the key', '#ffd860'); return; }
      const from = s, was = fires; past.push({ s, n }); s = r.s; n++; stuck = false; if (tips.length) { if (tips[0].d === d && tips[0].p === from.h) tips.shift(); else tips = []; }
      const slid = r.ev.find(e => e.from !== undefined), far = slid ? Math.abs(xOf(slid.to) - xOf(slid.from)) / Q + Math.abs(zOf(slid.to, 0) - zOf(slid.from, 0)) / Q : 1;
      move = { t: 0, long: .17 + Math.max(0, far - 1) * .05, from, was, ev: r.ev, burn: r.burn, won: r.won, slid }; if (!r.won) look(); M.sound(slid ? 'clunk' : 'flip'); show();
    }
    function landed() {
      const m = move; move = null; if (m.bump) return; const X = p => [xOf(p), zOf(p, at)];
      for (const e of m.ev) {
        if (e.what === 'sink') { M.sound(e.kind === 'I' ? 'gush' : 'splash'); shake = .5; for (const p of e.all) { const [x, z] = X(p); A.burst(x, 0, z, 9, e.kind === 'I' ? WHITE : HOT, 8); } }
        if (e.what === 'melt' || e.what === 'gone') { const [x, z] = X(e.to ?? e.p); M.sound('gush'); for (let i = 0; i < 12; i++) A.puff({ x: x + say() - .5, y: .6, z: z + say() - .5, vy: 3 + say() * 3, r: 1.1, life: .9, color: WHITE, soft: true }); }
        if (e.what === 'key') { M.sound('crown'); A.burst(...[b.d, 1.2, b.z], 14, GOLD); if (isOpen(R, s)) A.pop('The gate is open', '#7df0a0'); }
        if (e.what === 'flip') { M.sound('blaze'); shake = .25; }
        if (e.what === 'lit') { M.sound('blaze'); R.torches.forEach((p, i) => { if ((s.lit ^ e.was) >> i & 1) { const [x, z] = X(p); A.burst(x, 1.8, z, 18, HOT, 10); } }); if (isOpen(R, s)) { M.sound('crown'); A.pop('The gate is open', '#7df0a0'); } }
      }
      if (m.won) return leave();
      if (m.burn) { burnt = .001; burns++; hits++; shake = 1; queue = ''; M.sound('blaze'); M.sound('punch'); A.burst(b.d, 1, b.z, 20, RED, 11); A.pop('Burned', '#ff9078'); return; }
      if (queue) { const d = queue[0]; queue = queue.slice(1); go(d); }
    }
    // Out of the gate: how good was it, then a long jump into the next room.
    function leave() {
      const best = ROOMS[at].best, more = Math.max(0, n / best - 1.1 - g.num('ka') * .02); scores.push(Math.max(0, 30 - more * 18)); tallied.n += n; tallied.best += best; tallied.burns += burns; tallied.hints += hints;
      M.sound(at < LAST ? 'good' : 'crown'); A.burst(b.d, 1.5, b.z, 16, GOLD, 10); A.pop(n <= best ? 'Best possible' : `${n} moves`, '#f8d038');
      if (at === LAST) { over = true; const all = scores.length || 1; A.end(done, S.tally([['Rooms', `${ROOMS.length} of ${ROOMS.length}`, 50, 50], ['Moves', `${tallied.n} (best ${tallied.best})`, scores.reduce((p, q) => p + q, 0) / all, 30], ['Burns', tallied.burns, 10 - tallied.burns * 2, 10], ['Hints', tallied.hints, 10 - tallied.hints * 2, 10]])); return; }
      jump = .001; queue = ''; tips = []; T.el.style.visibility = 'hidden';
    }
    function arrive() { at++; R = rooms[at]; s = R.first; n = 0; past = []; burns = hints = 0; doors = 0; jump = 0; look(); stand(); shake = .4; M.sound('clunk'); for (let i = 0; i < 10; i++) A.puff({ y: .2, vx: (say() - .5) * 9, vz: (say() - .5) * 9, r: .8, life: .5, color: hex('#c8b8d8'), soft: true }); T.el.style.visibility = ''; show(); }

    /* fingers and keys */
    let down = null; const hands = {
      down(x, y, id) { if (!down) down = { x, y, id, t: performance.now() }; },
      move(x, y, id) { if (!down || down.id !== id || down.used) return; const dx = x - down.x, dy = y - down.y; if (Math.hypot(dx, dy) < 17) return; down.used = true; go(Math.abs(dx) > Math.abs(dy) ? dx > 0 ? 'r' : 'l' : dy > 0 ? 'd' : 'u'); },
      up(x, y, id) { if (!down || down.id !== id) return; const o = down; down = null; if (o.used || performance.now() - o.t > 500) return; for (const d of 'uldr') { const p = s.h + R.move[d], c = world.spot(xOf(p), .3, zOf(p, at)); if (c && Math.hypot(c[0] * g.W - x, c[1] * 600 - y) < cell * .55) return go(d); } }
    };
    const KEYS = { ArrowUp: 'u', w: 'u', W: 'u', ArrowDown: 'd', s: 'd', S: 'd', ArrowLeft: 'l', a: 'l', A: 'l', ArrowRight: 'r', d: 'r', D: 'r' }, keys = e => { if (!T.el.isConnected) return removeEventListener('keydown', keys); const d = KEYS[e.key]; if (!d || e.ctrlKey || e.metaKey || g.paused || e.target.matches?.('textarea,input')) return; e.preventDefault(); if (!e.repeat) go(d); }; addEventListener('keydown', keys);

    /* the camera: as close as it can be with the whole room in the picture */
    let cam = null, cell = 30, seen = '';
    function fit() {
      const slim = g.W < 620, key = Math.round(g.W); if (seen === key) return; seen = key;
      const [y0, y1, m] = slim ? [128, g.W < 300 ? 498 : 480, 5] : [34, 590, 190], sin = Math.sin(PITCH), cos = Math.cos(PITCH), lens = 300 / Math.tan(WIDE / 2), pts = [-9.1, 9.1].flatMap(x => [[x, 0, -1], [x, 1.3, 21], [x, 2.9, 20]]);
      let D = 30, Z = 10; for (; D < 260; D += 1) { let lo, hi, wide; for (let i = 0; i < 5; i++) { lo = 1e9; hi = -1e9; wide = 0; for (const [x, y, z] of pts) { const a = y - D * sin, c = z - Z + D * cos, far = -a * sin + c * cos, up = a * cos + c * sin, py = 300 - up / far * lens; lo = Math.min(lo, py); hi = Math.max(hi, py); wide = Math.max(wide, Math.abs(x) / far * lens); } Z -= ((y0 + y1) / 2 - (lo + hi) / 2) * D / lens / sin * -1; } if (hi - lo <= y1 - y0 && wide <= g.W / 2 - m) break; }
      cam = { D, Z, y: D * sin, z: -D * cos }; cell = Q / D * lens;
    }

    const flame = (x, y, z, size, blue, t, k = 0) => { const c = fireOf(blue); for (let j = 2; j >= 0; j--) for (let i = 0; i < 6; i++) { const u = (t * 1.5 + i / 6 + k) % 1, far = (.5 + j * .5) * u; world.dot(x + Math.sin(t * 7 + i * 2 + k * 9) * .22 * size * u, y + far * 1.7 * size, z, (.55 + j * .3) * (1.15 - u) * size, c[j], .95 - u * .3); } };
    function room(i, t, dt) {
      const now = i === at, r = rooms[i], o = now ? s : r.first, q = now && move && !move.bump ? hold(move.t / move.long, 0, 1) : 1, from = q < 1 ? move.from : o, e = q * q * (3 - 2 * q), slid = q < 1 ? move.slid : null, X = p => xOf(p), Z = p => zOf(p, i);
      world.add(built[i], place(0, 0, i * GAP));
      for (const x of [-8, 8]) for (const z of [0, 20]) flame(x, z ? 2 : 1.2, i * GAP + z, .7, false, t, x + z);
      const rocks = slid ? from.r : o.r; rocks.forEach((v, p) => { if (v) world.add(M3.rock, place(X(p), 0, Z(p))); });
      const look3 = { O: M3.stone, I: M3.ice, '/': M3['/'], '\\': M3['\\'] };
      const early = q < 1 ? move.ev.filter(v => v.what === 'gone').map(v => v.p) : [];
      o.b.forEach((c, p) => { if (!c || (slid && slid.to === p)) return; world.add(look3[c], place(X(p), 0, Z(p))); world.shadow(X(p), 0, Z(p), 1.3, .5); }); early.forEach(p => { if (slid?.to !== p) world.add(M3.ice, place(X(p), 0, Z(p), 0, 0, 0, 1 - e * .5)); });
      if (slid) { const kind = from.b[slid.from]; world.add(look3[kind], place(X(slid.from) + (X(slid.to) - X(slid.from)) * e, slid.what === 'sink' ? -2 * Math.max(0, q - .7) / .3 : 0, Z(slid.from) + (Z(slid.to) - Z(slid.from)) * e)); }
      [...r.cells].forEach((c, p) => { if (c === 'S') { world.add(M3.ring, place(X(p), 0, Z(p))); world.add(M3.plate, place(X(p), o.h === p && now ? -.06 : .06, Z(p)), o.flip ? BLUE.map(v => v * 1.5) : RED.map(v => v * 1.4)); } if (c === 'K' && !(q < 1 ? from : o).key) { world.add(M3.key, place(X(p), .5 + Math.sin(t * 3) * .12, Z(p), Math.sin(t * 1.6) * .5, .8, 0, 1.35)); world.dot(X(p), 1.2, Z(p), 3.2, GOLD, .16); world.shadow(X(p), 0, Z(p), .8); } });
      r.torches.forEach((p, k) => { world.add(M3.torch, place(X(p), 0, Z(p))); if (o.lit >> k & 1) flame(X(p), 1.5, Z(p), 1.15, false, t, k); });
      if (now) doors += ((isOpen(r, o) ? 1 : 0) - doors) * Math.min(1, dt * 5); const open = now ? doors : i < at ? 1 : 0; if (open < .97) world.add(M3.door, place(X(r.exit), -2.1 * open, Z(r.exit))); if (open > .5) for (let k = 0; k < 4; k++) world.dot(X(r.exit), .5 + k * .4, Z(r.exit), 1.6, PALE, .28 + Math.sin(t * 4 + k) * .08);
      // The fire: what burns now, and faintly where the other one would burn.
      const burning = now ? fires : i === at + 1 ? r.shown ||= beams(r, dead(0, r.first)) : [];
      for (const j of r.jets) { const on = j.blue === !!o.flip; if (ROOMS[i].bird) { const x = X(j.p), z = Z(j.p); world.mon(g.ready({ id: 146 }), x, .7 + Math.sin(t * 2) * .15, z + .6, 4.6, { squash: UP }); world.shadow(x, 1.3, z, 1.8); } else world.add(j.blue ? M3.blue : M3.head, place(X(j.p), 0, Z(j.p), TURN[j.dir], 0, 0), on ? null : [.55, .55, .62]); }
      burning.forEach((o2, k) => { const [c0, c1, c2] = fireOf(o2.blue), x = X(o2.p), z = Z(o2.p), y = r.lava[o2.p] && !o.r[o2.p] ? -.5 : 0; world.add(M3.glow, place(x, y, z), c2.map(v => v * 1.6), .55);  });
      for (let j = 2; j >= 0; j--) burning.forEach((v, k) => { const c = fireOf(v.blue)[j], x = X(v.p), z = Z(v.p); for (let f = 0; f < 7; f++) { const u = (t * 2.2 + f / 7) % 1, d = u < .5 ? v.from : v.to, L = (u - .5) * Q, m = STEP[d], w = Math.sin(t * 15 + f * 2.4 + k * 1.3) * (.1 + j * .13); world.dot(x + m[0] * L + m[1] * w, .5 + j * .12 + Math.sin(t * 11 + f * 1.7 + k) * .1 * (j + 1), z - m[1] * L + m[0] * w, (.4 + j * .24) * (1 + Math.sin(t * 19 + f * 3 + k) * .22), c, .92); } });
      if (now && r.jets.some(j => j.blue)) { const other = beams(r, { ...dead(0, o), flip: 1 - o.flip }); for (const v of other) for (const k of [-.5, .5]) world.dot(X(v.p) + STEP[v.from][0] * k, .12, Z(v.p) + STEP[v.from][1] * k, .27, v.blue ? SKY : HOT, .9); }
      o.w.forEach((v, k) => { const f = from.w[k], x = X(f.p) + (X(v.p) - X(f.p)) * e, z = Z(f.p) + (Z(v.p) - Z(f.p)) * e; world.mon(g.ready({ id: 218 }), x, .05, z, 2.5, { flip: v.d === 'r', squash: UP * (1 + Math.sin(t * 6 + k) * .04) }); world.shadow(x, 0, z, 1.1); world.dot(x, .5, z, 2.6, RED, .22); if (q >= 1) { const c = wander(r, o, { ...v }); if (c.p !== v.p) { world.add(M3.glow, place(X(c.p), 0, Z(c.p)), [1.7, .5, .25], .5 + Math.sin(t * 5) * .12); world.add(M3.arrow, place(X(c.p), 0, Z(c.p), TURN[c.d], 0, 0, .8), [1, .75, .4]); } } });
    }
    function show3(k, t, dt) {
      fit(); shake = Math.max(0, shake - dt * 2.5); const want = jump ? (at + smooth(.15, .95, jump)) * GAP : at * GAP; camZ = jump ? want : camZ + (want - camZ) * Math.min(1, dt * 8);
      for (let i = Math.max(0, at - 1); i <= Math.min(LAST, at + 1); i++) room(i, t, dt);
      // Where you are: on a square, on the way to the next, or in the air to the next room.
      let lift = 0, squash = 1; if (move) { const q = hold(move.t / move.long, 0, 1); if (move.bump) { const u = Math.sin(q * 3.14) * .35, m = STEP[move.bump]; b.d = xOf(s.h) + m[0] * u; b.z = zOf(s.h, at) - m[1] * u; } else { const h = hold(move.t / .17, 0, 1), a = move.from.h; b.d = xOf(a) + (xOf(s.h) - xOf(a)) * h; b.z = zOf(a, at) + (zOf(s.h, at) - zOf(a, at)) * h; lift = Math.sin(h * 3.14) * (move.slid ? .12 : .6); } }
      if (jump) { const a = rooms[at].exit, c = rooms[at + 1].start, u = smooth(.05, 1, jump); b.d = xOf(a) + (xOf(c) - xOf(a)) * u; b.z = zOf(a, at) + (zOf(c, at + 1) - zOf(a, at)) * u; lift = Math.sin(u * 3.14) * 9; squash = 1.08; }
      if (over) { ended += dt; lift = Math.abs(Math.sin(ended * 8)) * .8; }
      const low = burnt ? .8 : 1; b.safe = burnt ? 1 : 0; world.shadow(b.d, 0, b.z, jump ? .7 : .95, .9); const size = { tall: 2.8, lift: lift + .04, squash: UP * low * squash, lean: burnt ? Math.sin(t * 30) * .2 : 0 };
      // A lit square and a white edge, so it's always clear which one is you.
      if (!S.still) { const me = g.ready({ id: g.hero, ...S.wear(g) }), on = .5 + Math.sin(t * 4) * .15; if (!jump) { world.add(M3.glow, place(b.d, .03, b.z), [1, .96, .55], on); for (let i = 0; i < 20; i++) { const u = i / 5, e = Math.floor(u), v = (u - e) * 1.9 - .95, [x, z] = [[v, -.95], [.95, v], [-v, .95], [-.95, -v]][e]; world.dot(b.d + x, .12, b.z + z, .3, WHITE, .95); } } for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283; world.mon(me, b.d + Math.cos(a) * .1, size.lift + Math.sin(a) * .15, b.z + .06, size.tall, { flip: b.face > 0, lean: size.lean, squash: size.squash, flash: [2.5, 2.5, 2.5] }); } }
      A.hero(size);
      tips.forEach(({ p, d }, i) => { const m = STEP[d]; world.add(M3.arrow, place(xOf(p) + m[0] * 1.3, .1 + Math.sin(t * 6 - i) * .06, zOf(p, at) - m[1] * 1.3, TURN[d], 0, 0, 1), i ? [.95, .8, .3] : [1.2, 1.15, .5]); });
      for (let i = 0; i < 24; i++) world.dot(((i * 7.7 + Math.sin(t * .4 + i) * 2) % 40) - 20, (t * 1.3 + i * 1.9) % 9, camZ - 4 + (i * 5.3) % 30, .26, i % 2 ? HOT : RED, .75);
      A.bits(dt); const j = () => (say() - .5) * shake * .5; world.draw(dt, [j(), cam.y + j(), camZ + cam.Z + cam.z], [0, 0, camZ + cam.Z], { wide: WIDE, z: camZ });
      const side = g.W >= 620, wide = side ? g.W / 2 - cell * 5.4 : g.W, m = wide / 2, line = (text, y, size, color) => { k.c.font = '24px "DotGothic16", monospace'; k.text(text, m, y, Math.min(size, (wide - 16) / text.length / .66), color); };
      if (side) [`Room ${at + 1} of ${rooms.length}`, `Moves ${n}`, `Best ${ROOMS[at].best}`].forEach((v, i) => line(v, 130 + i * 34, 30, '#f8d038')); else line(`Room ${at + 1} of ${rooms.length}  Moves ${n}  Best ${ROOMS[at].best}`, 76, 20, '#f8d038'); if (!jump && !over) { const says = side ? ROOMS[at].say.flatMap(v => { if (v.length < 18) return [v]; const w = v.split(' '), h = Math.ceil(w.length / 2); return [w.slice(0, h).join(' '), w.slice(h).join(' ')]; }) : ROOMS[at].say, long = Math.max(...says.map(v => v.length)), z = Math.min(side ? 27 : 19, (wide - 16) / long / .66); says.forEach((v, i) => line(v, side ? 250 + i * 32 : 99 + i * 20, z, '#fff')); }
      A.words(k, dt, 9, []);
    }
    g.stage((k, t, dt) => {
      clock += dt; if (move && (move.t += dt) >= move.long) landed();
      if (burnt && (burnt += dt) > .6) { burnt = 0; ({ s, n } = past.pop()); tips = []; look(); stand(); show(); }
      if (jump && (jump += dt / 1.25) >= 1) arrive();
      show3(k, t, dt);
    }, hands);
    S.course.now = { kind: 'fire', b, go, undo, again, hint, rooms, get at() { return at; }, get s() { return s; }, get n() { return n; }, get idle() { return idle() && !move; }, get tips() { return tips; }, get stuck() { return stuck; }, get hits() { return hits; }, get got() { return scores.map(Math.round); }, get clock() { return clock; }, set clock(v) { clock = v; }, set at(v) { at = v - 1; arrive(); camZ = at * GAP; } };
  });
})();
