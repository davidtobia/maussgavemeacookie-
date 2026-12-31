/* Story, chapter 2: out the door. Seven floors seen from above, with people who mustn't see you. The floors are in pokemon-story-floors.js.
   Stairs, the elevator and the windows join them up, to the rope outside, the roof and the alley. */
(() => {
  const S = PokemonStory, M = PokemonMinis, { make, button } = M;
  const { KINDS, shot, marks, person, dog, hearts, over, wear, bar, strike, carry, can, train, wanted, stars, FLOORS, POLICE, police, STUFF } = S;
  S.lines({ 'floors.start': 'Slipping out of the door into the office', 'floors.seen': 'The first time someone sees you', 'floors.stairs': 'At the stairs for the first time', 'floors.last': 'Out of the last floor' });
  const T = 74, looked = {};
  // Where you come from decides where you start. A floor remembers what's been searched until the chapter starts over.
  let came = null, nudged = 0;
  S.enter = (g, level, by) => { g.num('lv', level); came = by; g.go('floors'); };
  S.fresh = () => { came = null; nudged = 0; Object.keys(looked).forEach(k => delete looked[k]); };
  S.scene('floors', { skip: g => g.go(g.has('godown') ? 'alley' : 'roof'), chapter: 2, step: 22, name: 'Out the door', async run(g) {
    const level = Math.max(1, Math.min(7, g.num('lv') || 4)), F = FLOORS[level], first = level === 4 && !g.has('seen') && !came, map = F.map.map(r => [...r]), ROWS = map.length, COLS = map[0].length, at = (x, y) => map[y]?.[x] ?? '#';
    const h = hearts(g, 3 + Math.floor(g.num('ks') / 2)), b = bar(g), foes = [], shots = [], links = [], fires = [], searched = looked[level] ||= new Set(), pops = [];
    const mid = n => (n + .5) * T, cell = n => Math.floor(n / T), star = make('span', { className: 'stars' }), quiet = g.num('want');
    let me = { x: 0, y: 0 }, path = [], then = null, face = 1, moving = 0, hidden = null, seen = 0, ended = false, paused = true, camX = 0, camY = 0, more = 24, alarm = 0, ready = 0, told = g.has('seen'), sniff = 0, riding = false, time = 0;
    const tell = () => { star.textContent = `Wanted ${'\u2605'.repeat(g.num('want'))}${'\u2606'.repeat(5 - g.num('want'))}`; };
    g.tools = [...g.tools, star];
    tell();
    const number = n => S.numberOf(g, n), sign = `${number(level)}F  ${F.name}`, NEAR = [[0, 1], [0, -1], [1, 0], [-1, 0]];
    g.goal(sign);
    const solid = (x, y) => '#ADCBLTUEWKVNQGXY'.includes(at(x, y)), blind = (x, y) => '#ACLWKVG'.includes(at(x, y)) || F.bare && at(x, y) === 'X', high = (x, y) => '#ALWTUEKV'.includes(at(x, y));
    const spots = {}; map.forEach((r, y) => r.forEach((t, x) => { if ('STUEW'.includes(t)) (spots[t] ||= []).push([x, y]); if (t === 'S' || t === 'O') map[y][x] = '.'; }));
    { const free = ([x, y]) => NEAR.some(([a, c]) => !solid(x + a, y + c)), from = spots[came]?.find(free) || spots.S?.[0] || (g.has('godown') ? spots.U : spots.T)[0], [x, y] = [[0, 0], ...NEAR].map(([a, c]) => [from[0] + a, from[1] + c]).find(([a, c]) => !solid(a, c)) || from; me = { x: mid(x), y: mid(y) }; }
    const solidOf = solid;
    // The way from one square to another, or next to it when it can't be stood on.
    function way(from, to, fly) {
      const solid = fly ? high : solidOf, [a, c] = from, [d, e] = to, prev = new Map([[a + ',' + c, null]]), list = [[a, c]], goal = solid(d, e) ? (x, y) => Math.abs(x - d) + Math.abs(y - e) === 1 : (x, y) => x === d && y === e;
      while (list.length) { const [x, y] = list.shift(); if (goal(x, y)) { const out = []; for (let k = x + ',' + y; k; k = prev.get(k)) out.unshift(k.split(',').map(Number)); return out; } [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([p, q]) => { const k = (x + p) + ',' + (y + q); if (!prev.has(k) && !solid(x + p, y + q)) { prev.set(k, x + ',' + y); list.push([x + p, y + q]); } }); }
      return null;
    }
    const clear = (a, b) => { const d = Math.hypot(b.x - a.x, b.y - a.y), n = Math.ceil(d / 14); for (let i = 1; i < n; i++) if (blind(cell(a.x + (b.x - a.x) * i / n), cell(a.y + (b.y - a.y) * i / n))) return false; return true; };
    const open = [];
    map.forEach((r, y) => r.forEach((t, x) => { if (t === '.') open.push([x, y]); }));
    const farOff = open.filter(([x, y]) => Math.hypot(mid(x) - me.x, mid(y) - me.y) > T * 4.6);
    const add = (kind, spot) => { const [x, y] = spot || M.any(farOff.length ? farOff : open), id = kind === 'mon' ? S.dogs(g)[Math.floor(Math.random() * 5)] : 0; foes.push({ id, ...POLICE[id], hp: POLICE[id]?.hp || 2, x: mid(x), y: mid(y), kind, who: Math.floor(Math.random() * 24), look: Math.floor(Math.random() * 4), a: Math.random() * 6, path: [], rest: Math.random() * 2, chase: 0, walk: 0 }); };
    F.cops.slice(g.has('lit') && level === 4 ? 1 : 0).forEach(kind => add(kind));
    F.mons.forEach(id => { add('mon'); Object.assign(foes.at(-1), { id, nose: false, wings: false, fast: 1, strong: 0, hp: 2 }, POLICE[id]); });
    for (let i = 0; i < Math.floor(g.num('want') / 2); i++) add(i % 2 ? 'cop' : 'mon');
    for (let i = 0; i < (F.people || 0); i++) add('worker');
    M.mix(F.staff).slice(0, 4).forEach(([id, outfit, color], i) => { add('worker'); Object.assign(foes.at(-1), { mon: { id: id === g.hero ? 132 : id, outfit, color, ...F.food && { hat: 'bucket', hatColor: 'white' } }, ride: F.ride && i < 2 }); });
    // The bank has cameras. They turn slowly, and any move breaks one.
    F.map.forEach((r, y) => [...r].forEach((t, x) => { if (t === 'O') { add('worker', [x, y]); Object.assign(foes.at(-1), { kind: 'cam', hp: 1, base: Math.random() * 6 }); } }));
    const calmly = f => f.kind === 'worker' || f.kind === 'cam';
    const send = (x, y, near = 99) => foes.forEach(f => { if (f.hp > 0 && can(f) && !calmly(f) && Math.hypot(f.x - x, f.y - y) < near * T) { const p = way([cell(f.x), cell(f.y)], [cell(x), cell(y)], f.wings); if (p) { f.path = p.slice(1); f.look_ = 3.5; f.chase = 0; f.rest = 0; } } });
    // An alarm brings everyone, locks doors behind them, and makes them want you more.
    function ring(x, y) {
      alarm = 5; wanted(g); tell(); M.sound('bad'); send(x, y);
      const doors = []; map.forEach((r, j) => r.forEach((t, i) => { if (t === 'd' && Math.hypot(mid(i) - me.x, mid(j) - me.y) > T * 1.5 && !foes.some(f => cell(f.x) === i && cell(f.y) === j)) doors.push([i, j]); }));
      M.mix(doors).slice(0, 2).forEach(([i, j]) => { map[j][i] = 'L'; });
      g.flash('The alarm is on. Some doors locked.', 1700);
    }
    function burn(x, y) { if (fires.some(f => f.x === x && f.y === y)) return; fires.push({ x, y, t: 13 }); M.sound('flick'); send(mid(x), mid(y), 6); wanted(g); tell(); if (fires.length > 1 && !alarm) ring(mid(x), mid(y)); }
    const NAMES = { D: 'Search', C: 'Hide', B: 'Set it on fire', L: 'Pick the lock', T: 'Stairs down', U: 'Stairs up', E: 'Elevator', A: 'Alarm', W: 'Window', K: 'Books', V: 'Open the vault', Q: 'Scooter', G: 'Tip it over', N: 'Nap' };
    const named = (x, y) => at(x, y) === 'N' && y < 5 ? null : NAMES[at(x, y)];
    async function use(x, y) {
      const t = at(x, y), key = x + ',' + y;
      if (ended || paused) return;
      if (t === 'D') {
        // Both halves of a desk are the same desk.
        if (searched.has(key)) return;
        searched.add(key); M.sound('tick');
        const r = Math.random();
        if (r < .5) { const n = 300 + Math.floor(Math.random() * 12) * 100; g.pay(-n); g.flag('stole'); M.sound('coin'); pops.push({ x: mid(x), y: mid(y), text: `\u00a5${n}`, t: 1.3 }); }
        else if (r < .66) { const key = Math.random() < .5 ? 'coffee' : 'water'; g.num('b' + key, 6); if (h.n < h.most) { h.n++; h.draw(); } M.sound('glug'); pops.push({ x: mid(x), y: mid(y), text: key === 'coffee' ? 'Coffee' : 'Water', t: 1.3 }); g.num('buzz', Math.min(6, g.num('buzz') + (key === 'coffee' ? 2 : 0))); }
        else pops.push({ x: mid(x), y: mid(y), text: 'Empty', t: 1 });
      }
      if (t === 'C') { if (foes.some(f => f.chase > 0 && f.hp > 0 && clear(f, me))) return pops.push({ x: mid(x), y: mid(y), text: 'They saw you', t: 1.2 }); hidden = [x, y]; M.sound('boing'); PokemonMusic.muffle(true); menuFor(); }
      if (t === 'B') { if (!S.moves(g).includes('fire') && !g.has('lighter')) return pops.push({ x: mid(x), y: mid(y), text: 'Nothing to light it with', t: 1.4 }); burn(x, y); }
      if (t === 'A') ring(mid(x), mid(y));
      if (t === 'L') { paused = true; if (await pick(g)) { map[y][x] = 'd'; M.sound('win'); } paused = false; }
      if (t === 'T') leave(level - 1, 'U');
      if (t === 'U') leave(level + 1, 'T');
      if (t === 'E') { paused = true; const to = await g.ask('', [...[6, 4, 2].filter(n => n !== level).map(n => [n, `${number(n)}F  ${FLOORS[n].name}`]), ['no', 'Stay here']]); paused = false; if (to !== 'no') leave(to, 'E'); }
      if (t === 'W') out();
      if (t === 'K') { if (searched.has(key)) return; paused = true; if (await S.learn(g)) { searched.add(key); b.redo(); } paused = false; }
      if (t === 'V') { if (searched.has(key)) return; paused = true; if (await pick(g)) { F.map.forEach((r, j) => [...r].forEach((q, i) => { if (q === 'V') searched.add(i + ',' + j); })); g.pay(-20000); g.flag('stole'); M.sound('crown'); await g.flash(`You got ${g.yen(20000)}`); ring(me.x, me.y); } paused = false; }
      if (t === 'Q') { map[y][x] = '.'; riding = true; M.sound('jump'); pops.push({ x: mid(x), y: mid(y), text: 'Faster', t: 1.2 }); }
      if (t === 'G') tip(x, y);
      if (t === 'N') { if (y < 5 || searched.has(key)) return; if (foes.some(f => f.chase > 0 && f.hp > 0)) return pops.push({ x: mid(x), y: mid(y), text: 'They saw you', t: 1.2 }); searched.add(key); if (h.n < h.most) { h.n++; h.draw(); } M.sound('good'); pops.push({ x: mid(x), y: mid(y), text: '+\u2665', t: 1.4 }); }
    }
    // A vat goes over: ketchup on the floor around it, and anyone who runs through it falls.
    function tip(x, y) {
      map[y][x] = 'p'; M.sound('boing');
      for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) if (at(x + i, y + j) === '.') map[y + j][x + i] = 'p';
      send(mid(x), mid(y), 7);
    }
    // Out of a window, onto the rope. Without one the blinds will do.
    async function out() {
      if (ended) return;
      paused = true;
      if (!g.has('rope')) { if (await g.ask('You need a rope.', [['yes', 'Tie the blinds into a rope'], ['no', 'Not now']]) !== 'yes') { paused = false; return; } const good = await S.knots(g); g.flag('rope'); g.carry('rope'); if (good) g.flag('strong'); await train(g, 'ks'); }
      const to = await g.ask('', [['up', 'Climb up'], ['down', 'Climb down'], ['no', 'Stay here']]);
      paused = false;
      if (to === 'no' || await stay()) return;
      ended = true; b.el.remove(); g.go(to);
    }
    // Leaving quickly, with a lot still to find.
    async function stay() {
      const left = new Set(); F.map.forEach((r, y) => [...r].forEach((t, x) => { if ('DKV'.includes(t) && !searched.has(x + ',' + y)) left.add(t === 'D' ? `D${x >> 1},${y >> 1}` : t); }));
      if (nudged > 2 || time > 40 || foes.some(f => f.chase > 0 && f.hp > 0)) return false;
      paused = true; const yes = await S.nudge(g, 'floor' + level, left.size); paused = false; if (yes) nudged++;
      return yes;
    }
    // In a closet: stay, change, or come out.
    let closet = null;
    function menuFor() {
      closet?.remove(); closet = null;
      if (!hidden) return;
      closet = g.panel(button('Come out', 'main-button', () => { hidden = null; menuFor(); PokemonMusic.muffle(false); M.sound('clunk'); }), button('Change clothes', 'wide-button', async () => { paused = true; closet.hidden = true; const first = !g.num('look'); await S.dressUp(g); if (first) await train(g, 'kh'); seen = 0; foes.forEach(f => { f.chase = 0; }); paused = false; if (closet) closet.hidden = false; }));
      closet.classList.add('closet');
    }
    async function leave(next, by) {
      if (ended || await stay()) return;
      ended = true;
      b.el.remove();
      if (!g.has('goup') && !g.has('godown')) await g.say('floors.stairs', g.hero);
      g.unflag('goup', 'godown'); g.flag(next > level ? 'goup' : 'godown');
      M.sound('win');
      if (g.num('want') <= quiet) await train(g, 'kh');
      if (next > 7 || next < 1) { await g.say('floors.last', g.hero); return g.go(next > 7 ? 'roof' : 'alley'); }
      S.enter(g, next, by);
    }
    // One of the police Pokemon got hold of you.
    async function fight(f) {
      paused = true; path = []; then = null;
      const how = await S.battle(g, police(g, f.id), { strong: (f.strong || 0) + (F.strict ? 1 : 0) });
      f.chase = 0; f.path = []; b.redo();
      if (how === 'win') { f.hp = 0; g.num('pnt', Math.min(99999, g.num('pnt') + 100)); }
      else { f.slow = 3; f.rest = 3; f.a += Math.PI; if (how === 'lose') { h.safe = 0; h.hit(); } h.safe = 3; }
      if (h.n <= 0) { ended = true; g.num('want', quiet); await g.wait(500); return over(g, 'floors'); }
      paused = false;
    }
    function fire(target) {
      if (ready > 0) return;
      ready = .5; M.sound('flip');
      face = Math.sign(target.x - me.x) || face;
      shots.push({ kind: b.now, x0: me.x, y0: me.y - 34, to: target, q: 0 });
    }
    function tap(px, py) {
      if (ended || paused) return;
      if (hidden) { hidden = null; menuFor(); M.sound('clunk'); return; }
      const x = px + camX, y = py + camY, foe = foes.filter(f => f.hp > 0 && Math.abs(f.x - x) < 44 && y > f.y - 92 && y < f.y + 30).sort((p, q) => Math.hypot(p.x - x, p.y - y) - Math.hypot(q.x - x, q.y - y))[0];
      if (foe) { if (Math.hypot(foe.x - me.x, foe.y - me.y) < T * 5 && clear(me, foe)) return fire(foe); return pops.push({ x: foe.x, y: foe.y - 90, text: 'Too far', t: .8 }); }
      const i = cell(x), j = cell(y), t = at(i, j), near = Math.abs(mid(i) - me.x) + Math.abs(mid(j) - me.y) < T * 1.6;
      // A move works on alarms and bins from across the room.
      if ((t === 'A' || t === 'B' && b.now === 'fire') && !near && Math.hypot(mid(i) - me.x, mid(j) - me.y) < T * 5) return fire({ x: mid(i), y: mid(j) + 10, spot: [i, j] });
      const p = way([cell(me.x), cell(me.y)], [i, j]);
      if (!p) return;
      path = p.length > 1 ? p.slice(1) : p;
      then = named(i, j) ? [i, j] : null;
    }
    const keys = e => { if (!star.isConnected) return removeEventListener('keydown', keys); const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (!d || ended || paused || hidden) return; e.preventDefault(); const x = cell(me.x) + d[0], y = cell(me.y) + d[1]; if (named(x, y)) { path = []; use(x, y); } else if (!solid(x, y)) { path = [[x, y]]; then = null; } };
    addEventListener('keydown', keys);
    S.inside = { level, foes, map, me, use, fight, get hidden() { return hidden; }, get paused() { return paused; }, set safe(n) { h.safe = n; }, get hearts() { return h.n; } };

    /* ---------- drawing the floor ---------- */
    const TONE = F.tone, wall = t => t === '#' || t === 'A' || t === 'W';
    function block(k, x, y, t) {
      const X = x * T, Y = y * T, face_ = !wall(at(x, y + 1));
      if (STUFF[t] && t !== 'W' && STUFF[t](k, X, Y, x, y, F, at, g.t, hidden && hidden[0] === x && hidden[1] === y, searched.has(x + ',' + y), g) !== false) { if (t === 'D' && searched.has(x + ',' + y)) k.box('rgba(0,0,0,.25)', X + 22, Y + 44, 30, 9); return; }
      if (wall(t)) { k.box(TONE[2], X, Y - 30, T + .5, T + .5); if (face_) { k.box(TONE[3], X, Y + T - 34, T + .5, 34); k.box('rgba(0,0,0,.16)', X, Y + T - 6, T + .5, 6); } k.box('rgba(255,255,255,.35)', X, Y - 30, T + .5, 3); if (t === 'A') { k.round('#22222b', X + T / 2 - 17, Y + T / 2 - 18, 34, 34, 7); k.round(alarm > 0 && Math.sin(g.t * 16) > 0 ? '#fff' : '#f0f0ee', X + T / 2 - 14, Y + T / 2 - 15, 28, 28, 5); k.oval(alarm > 0 && Math.sin(g.t * 16) > 0 ? '#ff8070' : '#e03a30', X + T / 2, Y + T / 2 - 1, 9, 9); } if (t === 'W') STUFF.W(k, X, Y); }
      if (t === 'D') { const l = at(x - 1, y) === 'D', r = at(x + 1, y) === 'D', up = at(x, y - 1) === 'D'; k.box('rgba(0,0,0,.16)', X + (l ? 0 : 4), Y + T - 10, T - (l ? 0 : 4) - (r ? 0 : 4), 10); k.box('#6b4a30', X + (l ? 0 : 4), Y + 22, T - (l ? 0 : 4) - (r ? 0 : 4), T - 28); k.box('#93704a', X + (l ? 0 : 4), Y + 4, T - (l ? 0 : 4) - (r ? 0 : 4), 34); k.box('#a8845c', X + (l ? 0 : 4), Y + 4, T - (l ? 0 : 4) - (r ? 0 : 4), 4); if ((x + y) % 2) { k.round('#22222b', X + 18, Y - 18, 38, 28, 4); k.box('#6ab0e8', X + 22, Y - 14, 30, 19); k.box('#22222b', X + 33, Y + 10, 8, 7); } else { k.box('#f4f4ee', X + 18, Y + 12, 24, 15); k.box('#c8d0dc', X + 24, Y + 16, 12, 2); k.box('#e04848', X + 48, Y + 10, 8, 12); } if (searched.has(x + ',' + y)) k.box('#3c281a', X + 20, Y + 46, 34, 12); else { k.box('#7d5a3c', X + 20, Y + 46, 34, 12); k.oval('#e8c860', X + 37, Y + 52, 4, 3); } }
      if (t === 'C') { const here = hidden && hidden[0] === x && hidden[1] === y, s = here ? Math.sin(g.t * 9) * 1.6 : 0; k.box('rgba(0,0,0,.18)', X + 4, Y + T - 8, T - 8, 9); k.box('#22222b', X + 5 + s, Y - 40, T - 10, T + 38); k.box('#8a6444', X + 9 + s, Y - 36, T / 2 - 11, T + 30); k.box('#8a6444', X + T / 2 + 2 + s, Y - 36, T / 2 - 11, T + 30); for (let i = 0; i < 4; i++) k.box('rgba(0,0,0,.2)', X + 14 + s, Y - 26 + i * 8, T - 28, 3); k.oval('#e8c860', X + T / 2 - 5 + s, Y + 24, 3, 6); k.oval('#e8c860', X + T / 2 + 5 + s, Y + 24, 3, 6); if (here) { k.oval('#fff', X + T / 2 - 9, Y - 2, 6, 7); k.oval('#fff', X + T / 2 + 9, Y - 2, 6, 7); k.oval('#22222b', X + T / 2 - 9 + Math.sin(g.t) * 3, Y - 1, 3, 4); k.oval('#22222b', X + T / 2 + 9 + Math.sin(g.t) * 3, Y - 1, 3, 4); } }
      if (t === 'B') { k.oval('rgba(0,0,0,.18)', X + T / 2, Y + T - 16, 24, 7); k.poly('#7d8792', [X + 16, Y + 18], [X + T - 16, Y + 18], [X + T - 22, Y + T - 14], [X + 22, Y + T - 14]); for (let i = 0; i < 5; i++) k.oval(i % 2 ? '#fff' : '#dcdcd4', X + 20 + i * 8.5, Y + 15 - (i % 2) * 7, 9, 8); const f = fires.find(f => f.x === x && f.y === y); if (f && f.t > 0) S.flames(k, X + T / 2, Y + 18, 60, g.t); }
      if (t === 'd' || t === 'L') { const side = '#ALd'.includes(at(x, y - 1)) && at(x, y - 1) !== '.' && '#A'.includes(at(x, y + 1)); if (t === 'L') { if (side) { k.box('#22222b', X + T / 2 - 12, Y - 34, 24, T + 34); k.box('#8a5a34', X + T / 2 - 9, Y - 31, 18, T + 28); } else { k.box('#22222b', X, Y - 30, T, T + 28); k.box('#8a5a34', X + 4, Y - 26, T - 8, T + 20); } k.round('#22222b', X + T / 2 - 15, Y + 8, 30, 26, 5); k.round('#f8c838', X + T / 2 - 12, Y + 11, 24, 20, 4); k.c.strokeStyle = '#22222b'; k.c.lineWidth = 5; k.c.beginPath(); k.c.arc(X + T / 2, Y + 9, 8, Math.PI, 0); k.c.stroke(); k.oval('#22222b', X + T / 2, Y + 20, 3, 4); } else if (side) { k.box('#6b4a30', X, Y - 30, T, 12); k.box('rgba(0,0,0,.12)', X, Y, T, T); } else { k.box('#6b4a30', X, Y - 26, 9, T + 24); k.box('#6b4a30', X + T - 9, Y - 26, 9, T + 24); k.box('rgba(0,0,0,.12)', X + 9, Y, T - 18, T); } }
      if (t === 'T' || t === 'U') { const up = t === 'U'; k.box('#22222b', X, Y, T, T); for (let i = 0; i < 6; i++) k.box(['#dfe4ea', '#c8ced8', '#b0b8c4', '#98a2b0', '#808a9a', '#687284'][up ? 5 - i : i], X + 5, Y + 4 + i * 11, T - 10, 9); k.poly('#22222b', ...(up ? [[X + T / 2, Y - 40], [X + T / 2 + 27, Y - 9], [X + T / 2 - 27, Y - 9]] : [[X + T / 2, Y - 6], [X + T / 2 + 27, Y - 37], [X + T / 2 - 27, Y - 37]])); k.poly('#48d070', ...(up ? [[X + T / 2, Y - 34], [X + T / 2 + 20, Y - 12], [X + T / 2 - 20, Y - 12]] : [[X + T / 2, Y - 12], [X + T / 2 + 20, Y - 34], [X + T / 2 - 20, Y - 34]])); }
      if (t === 'E') { k.box('#c9a23c', X + 3, Y - 40, T - 6, T + 38); k.box('#a9b0bc', X + 8, Y - 34, T / 2 - 9, T + 30); k.box('#a9b0bc', X + T / 2 + 1, Y - 34, T / 2 - 9, T + 30); k.box('rgba(255,255,255,.4)', X + 12, Y - 34, 4, T + 30); }
    }
    g.stage((k, t, dt) => {
      const { c } = k, v = g.W, w = COLS * T, tall = ROWS * T, go = !paused && !ended;
      ready -= dt; h.safe -= dt; alarm = Math.max(0, alarm - dt);
      if (go) {
        g.live(dt);
        // Walking.
        time += dt;
        const pace = 235 * (riding ? 1.55 : 1) * (at(cell(me.x), cell(me.y)) === 'p' ? 1.4 : 1) * (1 + g.num('ka') * .05) * Math.min(1.35, g.speed()) * dt;
        if (path.length && !hidden) {
          const [i, j] = path[0], dx = mid(i) - me.x, dy = mid(j) - me.y, d = Math.hypot(dx, dy);
          if (solid(i, j)) path = [];
          else if (d <= pace) { me.x = mid(i); me.y = mid(j); path.shift(); if (!path.length && then) { const q = then; then = null; use(...q); } }
          else { me.x += dx / d * pace; me.y += dy / d * pace; if (Math.abs(dx) > 2) face = Math.sign(dx); }
          moving += dt;
        } else moving = 0;
        // Everyone else.
        let watched = 0;
        carry(foes.filter(f => f.kind !== 'cam'), T * 1.7, dt).forEach(l => links.push({ l, q: 0, kind: 'mind' }));
        fires.forEach(f => { f.t -= dt; if (f.t > 0) foes.forEach(o => { if (Math.hypot(o.x - mid(f.x), o.y - mid(f.y)) < T * 2.1) o.blind = Math.max(o.blind || 0, .5); }); });
        for (const f of [...foes]) {
          if (f.kind === 'cam') { if (f.hp <= 0) { if (!f.out) { f.out = 1; M.sound('zap'); send(f.x, f.y, 6); } continue; } f.a = f.base + Math.sin(t * .5 + f.who) * 1.5; }
          if (f.hp <= 0) { f.out = (f.out || 0) + dt; if (f.out === dt) M.sound('good'); if (f.out > 2.2) foes.splice(foes.indexOf(f), 1); continue; }
          if (!can(f)) continue;
          // Slipping on ketchup.
          f.dry = Math.max(0, (f.dry || 0) - dt); if (f.slip > 0) { f.slip -= dt; if (f.slip <= 0) f.dry = 2; continue; } if (!f.wings && !f.dry && f.kind !== 'cam' && at(cell(f.x), cell(f.y)) === 'p') { f.slip = f.chase > 0 ? 2.2 : 1.3; M.sound('boing'); continue; }
          const d = Math.hypot(me.x - f.x, me.y - f.y), look = Math.atan2(me.y - f.y, me.x - f.x), gap = Math.abs(((look - f.a + Math.PI * 3) % (Math.PI * 2)) - Math.PI), reach = T * (f.chase > 0 ? 6 : f.kind === 'worker' ? 2.6 : f.kind === 'cam' ? 3.4 : 3.7), sees = !hidden && d < reach && gap < (f.chase > 0 ? 1.4 : .62) && clear(f, me);
          f.sees = sees;
          if (sees && calmly(f)) { watched = Math.max(watched, .5); }
          else if (sees) watched = Math.max(watched, d < T * 1.5 ? 1.8 : .85);
          // A good nose finds you without seeing you, and gets you out of a closet if you stay.
          if (f.nose && !f.chase && d < T * 3.4) { f.nosy = (f.nosy || 0) - dt; if (f.nosy <= 0) { f.nosy = 2.4; const p = way([cell(f.x), cell(f.y)], [cell(me.x), cell(me.y)]); if (p && p.length < 7) { f.path = p.slice(1); f.look_ = 1.4; pops.push({ x: f.x, y: f.y - 70, text: 'Sniff', t: 1 }); } } }
          if (f.nose && hidden && d < T * 1.7) { sniff += dt; if (sniff > 3.4) { sniff = 0; hidden = null; menuFor(); PokemonMusic.muffle(false); f.chase = 3.2; M.sound('spot'); } }
          if (f.chase > 0) { f.chase = sees ? 3.2 : f.chase - dt; f.think = (f.think || 0) - dt; if (f.think <= 0) { f.think = .3; const p = way([cell(f.x), cell(f.y)], [cell(me.x), cell(me.y)], f.wings); if (p) f.path = p.slice(1); } if (d < 46 && !hidden && f.kind === 'mon' && h.safe <= 0) { fight(f); return; } if (d < 46 && !hidden) { if (h.hit()) { f.cold = 0; f.slow = 2; f.chase = 0; f.path = []; f.rest = 2.4; f.a += Math.PI; if (h.n <= 0) { ended = true; g.num('want', quiet); g.wait(700).then(() => over(g, 'floors')); } } } }
          if (f.kind === 'cam') continue;
          const sp = (f.chase > 0 ? 165 : f.ride ? 185 : 82) * (f.fast || 1) * (f.slow > 0 ? .4 : 1) * dt;
          if (f.path.length) { const [i, j] = f.path[0], dx = mid(i) - f.x, dy = mid(j) - f.y, D = Math.hypot(dx, dy); if ((f.wings ? high : solid)(i, j)) f.path = []; else { if (D <= sp) { f.x = mid(i); f.y = mid(j); f.path.shift(); if (!f.path.length) f.rest = f.look_ || 1 + Math.random() * 1.6; f.look_ = 0; } else { f.x += dx / D * sp; f.y += dy / D * sp; } const aim = Math.atan2(dy, dx), turn = ((aim - f.a + Math.PI * 3) % (Math.PI * 2)) - Math.PI; f.a += turn * Math.min(1, dt * 7); } f.walk += dt; }
          else { f.walk = 0; f.rest -= dt; f.a += Math.sin(t * 1.1 + f.who) * dt * .9; if (f.rest <= 0) { const spot = M.any(open), p = way([cell(f.x), cell(f.y)], spot, f.wings); if (p && p.length < (f.ride ? 30 : 16)) f.path = p.slice(1); f.rest = .4; } }
        }
        // Being noticed fills up. A disguise and stealth slow it down.
        const calm = (g.num('look') ? .5 : 1) * Math.max(.45, 1 - g.num('kh') * .1);
        seen = Math.max(0, Math.min(1, seen + (watched ? watched * calm : -.55) * dt));
        if (seen >= 1) { seen = 0; const who = foes.filter(f => f.sees && f.hp > 0), guard = who.filter(f => !calmly(f)); if (guard.length) { guard.forEach(f => { f.chase = 3.2; }); foes.filter(f => !calmly(f) && guard.some(o => Math.hypot(o.x - f.x, o.y - f.y) < T * 3.4)).forEach(f => { f.chase = 3.2; }); wanted(g); tell(); M.sound('spot'); } else if (who.length) ring(who[0].x, who[0].y); if (!told) { told = true; g.flag('seen'); paused = true; g.say('floors.seen', g.hero).then(() => { paused = false; }); } }
        // The more they want you, the sooner more of them come.
        if (g.num('want') > 1 && (more -= dt) < 0 && foes.length < 9) { more = 30 - g.num('want') * 4; const door = []; map.forEach((r, y) => r.forEach((q, x) => { if (q === 'T' || q === 'U') door.push([x, y]); })); if (F.bare && foes.length > 5) return; const p = open.filter(([x, y]) => door.some(([a, c]) => Math.abs(a - x) + Math.abs(c - y) === 1))[0]; if (p && Math.hypot(mid(p[0]) - me.x, mid(p[1]) - me.y) > T * 3) { add(Math.random() < .4 ? 'mon' : 'cop', p); M.sound('tick'); } }
      }
      const low = 86; camX += (Math.max(0, Math.min(w - v, me.x - v / 2)) - camX) * Math.min(1, dt * 8 + (t < .1 ? 1 : 0)); camY += (Math.max(-50, Math.min(tall - 600 + low, me.y - 300)) - camY) * Math.min(1, dt * 8 + (t < .1 ? 1 : 0)); if (w < v) camX = (w - v) / 2;
      k.box('#20222c', 0, 0, v, 600);
      c.save(); c.translate(-camX, -camY);
      for (let y = Math.max(0, cell(camY)); y < Math.min(ROWS, cell(camY + 640) + 1); y++) for (let x = Math.max(0, cell(camX)); x < Math.min(COLS, cell(camX + v) + 1); x++) { k.box((x + y) % 2 ? TONE[0] : TONE[1], x * T, y * T, T + .5, T + .5); }
      map.forEach((r, y) => r.forEach((q, x) => { if (q === 'p') STUFF.p(k, x * T, y * T, x, y); }));
      // Where each of them can see.
      foes.forEach(f => { if (f.hp <= 0 || !can(f) || f.slip > 0) return; const R = T * (f.chase > 0 ? 6 : f.kind === 'worker' ? 2.6 : f.kind === 'cam' ? 3.4 : 3.7), W = f.chase > 0 ? 1.1 : .62; const gr = c.createRadialGradient(f.x, f.y, 10, f.x, f.y, R); const rgb = f.chase > 0 ? '255,80,60' : calmly(f) ? '140,220,255' : '255,236,130'; gr.addColorStop(0, `rgba(${rgb},.62)`); gr.addColorStop(1, `rgba(${rgb},.08)`); c.fillStyle = gr; c.beginPath(); c.moveTo(f.x, f.y); for (let i = 0; i <= 12; i++) { const a = f.a - W + i / 12 * W * 2; let r = 0; while (r < R && !blind(cell(f.x + Math.cos(a) * r), cell(f.y + Math.sin(a) * r))) r += 12; c.lineTo(f.x + Math.cos(a) * Math.min(R, r), f.y + Math.sin(a) * Math.min(R, r)); } c.closePath(); c.fill(); });
      if (path.length) { const [i, j] = path.at(-1); c.strokeStyle = '#f8d038'; c.lineWidth = 5; c.beginPath(); c.ellipse(mid(i), mid(j) + 18, 22 + Math.sin(t * 8) * 4, 11, 0, 0, 7); c.stroke(); }
      // Row by row from the back, so what's in front covers what's behind.
      const dressedOf = f => f.mon || f.kind === 'mon' && police(g, f.id);
      const drawFoe = f => { const y = f.y + 24, left = Math.cos(f.a) < 0; if (f.hp <= 0) { const q = Math.min(1, f.out * 3); c.globalAlpha = Math.max(0, 1 - Math.max(0, f.out - 1.4) * 1.3); if (f.kind === 'cam') { camera(k, f, t); return; } if (dressedOf(f)) k.mon(g.ready(dressedOf(f)), f.x, y, 84, { turn: q * 1.5 }); else person(k, f.x, y, 88, { kind: f.kind === 'guard' ? 'salary' : f.kind, who: f.who, turn: q * 1.5 }); c.globalAlpha = 1; return; } if (f.kind === 'cam') return camera(k, f, t); if (f.ride) S.scooter(k, f.x, y + 4, left ? -1 : 1); if (dressedOf(f)) k.mon(g.ready(dressedOf(f)), f.x, y - (f.ride ? 8 : 0), 86, { flip: !left, turn: f.slip > 0 ? 1.4 : 0, lift: f.wings ? 34 + Math.sin(t * 7 + f.who) * 6 : f.walk && !f.ride ? Math.abs(Math.sin(t * 10)) * 5 : 0 }); else { k.oval('rgba(10,14,30,.25)', f.x, y, 26, 6); person(k, f.x, y, 90, { kind: f.kind === 'guard' ? 'salary' : f.kind, who: f.who, flip: left, walk: f.walk, turn: f.slip > 0 ? 1.4 : 0, back: Math.sin(f.a) < -.8, arm: f.chase > 0 ? 2.2 : 0 }); } marks(k, f, f.x, y, 84, t); if (f.chase > 0) k.text('!', f.x, y - 108, 34, '#ff5a48'); };
      for (let y = 0; y < ROWS; y++) {
        if (y * T > camY + 700 || y * T < camY - 160) continue;
        for (let x = 0; x < COLS; x++) if (at(x, y) !== '.' && at(x, y) !== 'p') block(k, x, y, at(x, y));
        foes.filter(f => cell(f.y) === y).forEach(drawFoe);
        if (cell(me.y) === y && !hidden) { if (!(h.safe > 0 && Math.sin(t * 40) > 0)) { if (riding) S.scooter(k, me.x, me.y + 28, face); g.me(k, g.ready({ id: g.hero, ...wear(g) }), me.x, me.y + (riding ? 16 : 24), 92, { flip: face > 0, lift: moving && !riding ? Math.abs(Math.sin(moving * 12)) * 6 : 0, turn: moving && !riding ? Math.sin(moving * 12) * .05 : 0 }); } if (seen > 0) { k.oval('#22222b', me.x, me.y - 92, 18, 18); c.strokeStyle = seen > .6 ? '#ff5a48' : '#f8d038'; c.lineWidth = 7; c.beginPath(); c.arc(me.x, me.y - 92, 12, -1.57, -1.57 + seen * 6.283); c.stroke(); k.text('!', me.x, me.y - 91, 18, '#fff', ''); } }
      }
      // What's in reach.
      if (go && !hidden) for (const [p, q] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) { const x = cell(me.x) + p, y = cell(me.y) + q, n = named(x, y); if (n && !path.length && !searched.has(x + ',' + y)) { k.text(n, mid(x), y * T - 48 < camY + 96 ? y * T + 98 : y * T - 48 + (q > 0 ? 90 : 0), 21, '#f8d038'); } }
      for (const s of [...shots]) { s.q += dt * 4; shot(k, s.kind, s.x0, s.y0, s.to.x, s.to.y - (s.to.spot ? 0 : 34), Math.min(1, s.q), t); if (s.q >= 1) { shots.splice(shots.indexOf(s), 1); if (s.to.spot) { const [i, j] = s.to.spot; if (at(i, j) === 'A') ring(mid(i), mid(j)); else burn(i, j); } else if (s.to.hp > 0) { strike(s.kind, s.to, foes, T * 1.9, g.num('p' + s.kind)).forEach(l => links.push({ l, q: 0, kind: 'spark' })); if (s.to.hp > 0 && can(s.to) && !calmly(s.to)) s.to.chase = 3.2; } } }
      for (const l of [...links]) { l.q += dt * 2.4; shot(k, l.kind, l.l[0].x, l.l[0].y - 34, l.l[1].x, l.l[1].y - 34, Math.min(1, l.q), t); if (l.q >= 1) links.splice(links.indexOf(l), 1); }
      for (const p of [...pops]) { p.t -= dt; k.text(p.text, p.x, p.y - 40 - (1.3 - p.t) * 30, 25, '#fff'); if (p.t <= 0) pops.splice(pops.indexOf(p), 1); }
      c.restore();
      if (alarm > 0) { c.fillStyle = `rgba(255,50,40,${.12 + Math.sin(t * 10) * .1})`; c.fillRect(0, 0, v, 600); }
      // Which way the stairs are, when they're out of sight.
      map.forEach((r, y) => r.forEach((q, x) => { if (q !== 'T' && q !== 'U') return; const X = mid(x) - camX, Y = mid(y) - camY; if (X > 0 && X < v && Y > 60 && Y < 510) return; const a = Math.atan2(Y - 290, X - v / 2), R = Math.min(v / 2 - 34, 340), px = v / 2 + Math.cos(a) * R, py = 290 + Math.sin(a) * 200; c.save(); c.translate(px, py); c.rotate(a); k.poly('#22222b', [26, 0], [-16, -20], [-16, 20]); k.poly('#48d070', [20, 0], [-12, -14], [-12, 14]); c.restore(); k.text(q === 'U' ? 'Up' : 'Down', px - Math.cos(a) * 44, py - Math.sin(a) * 34, 19, '#fff'); }));
    }, { down: tap });
    await g.wait(300);
    if (first) { await g.say('floors.start', g.hero); g.flash('Stay out of the light. Tap someone to use your move.', 2600); }
    paused = false;
  } });

  // A camera on a pole, looking where it's turned. Broken, it hangs.
  function camera(k, f, t) { const { c } = k, y = f.y + 24, off = f.hp <= 0, a = off ? 1.4 : f.a; k.oval('rgba(0,0,0,.2)', f.x, y, 14, 5); k.line('#22222b', 9, [f.x, y], [f.x, y - 74]); k.line('#aab4c4', 4, [f.x, y], [f.x, y - 74]); c.save(); c.translate(f.x, y - 80); c.rotate(a); k.round('#22222b', -18, -12, 40, 24, 5); k.round('#e8edf4', -15, -9, 31, 18, 3); k.box('#22222b', 16, -6, 9, 12); c.restore(); if (!off && Math.sin(t * 6) > 0) k.oval('#ff5040', f.x, y - 98, 4, 4); if (off) S.flames && k.oval('rgba(70,70,82,.5)', f.x + Math.sin(t) * 5, y - 108, 12, 10); }

  // Three pins. Tap each one while it's in the gold.
  function pick(g) {
    return new Promise(done => {
      const hint = g.panel(make('p', { textContent: 'Tap when the pin is in the gold.' }), button('Stop', 'wide-button', () => finish(false))), back = g.hold();
      hint.classList.add('low');
      let at = 0, over_ = false, bad = 0; const spot = [.3, .55, .42].map(n => n + Math.random() * .2), size = .16 + g.num('ki') * .015, pos = [0, 0, 0], start = Math.random() * 6;
      const finish = ok => { if (over_) return; over_ = true; g.wait(ok ? 500 : 50).then(() => { hint.remove(); back(); done(ok); }); };
      g.stage((k, t, dt) => {
        const v = g.W, m = v / 2, w = Math.min(v * .86, 400); bad -= dt;
        k.wash(0, 600, '#6b4a30', '#3c281a'); k.round('#22222b', m - w / 2 - 6, 104, w + 12, 312, 22); k.round('#c9a23c', m - w / 2, 110, w, 300, 18); k.round('#e0bc58', m - w / 2 + 8, 118, w - 16, 284, 14);
        for (let i = 0; i < 3; i++) { const x = m + (i - 1) * w * .29, y = 140, H = 220; k.round('#22222b', x - 25, y, 50, H, 10); k.round('#3a3f4c', x - 21, y + 4, 42, H - 8, 8); k.box('#f8d038', x - 21, y + H * (spot[i] - size / 2), 42, H * size); if (i === at && !over_) pos[i] = .5 + Math.sin(t * (2.3 + i * .6) + start + i) * .44; else if (i > at) pos[i] = .95; const Y = y + H * pos[i]; k.round(i < at ? '#58d080' : bad > 0 && i === at ? '#ff6050' : '#e8edf4', x - 19, Y - 7, 38, 14, 5); k.line('#aab4c4', 6, [x, Y + 7], [x, y + H - 6]); }
        k.line('#22222b', 11, [m - w * .5, 460], [m + (at - 1) * w * .29, 440], [m + (at - 1) * w * .29, 372]); k.line('#d0d6de', 5, [m - w * .5, 460], [m + (at - 1) * w * .29, 440], [m + (at - 1) * w * .29, 372]);
      }, { down() { if (over_) return; if (Math.abs(pos[at] - spot[at]) < size / 2 + .025) { M.sound('tick'); if (++at === 3) { at = 2; finish(true); } } else { M.sound('bad'); bad = .4; at = Math.max(0, at - 1); } } });
    });
  }
  S.pickLock = pick;
})();
