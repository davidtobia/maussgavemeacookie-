/* Story, the places in chapter 1 that are seen from just above the floor behind a small main character.
   S.small has the colors, the shapes and S.small.explore, which does the walking, jumping, bouncing, kicking, the camera, the
   slots for what's being carried, and the dots on what can be used. pokemon-story-home.js and pokemon-story-hall.js are the places. */
(() => {
  const S = PokemonStory, M = PokemonMinis, W3 = PokemonWorld, { hex, mix, hold, hash, place } = W3, { sin, cos, PI, hypot, abs, min, max } = Math, say = Math.random;
  const H = Object.fromEntries(Object.entries({ wall: '#dccfa6', wall2: '#cdbf95', post: '#7d5a38', post2: '#64462a', ceil: '#a5815a', ceil2: '#96734e', mat: '#c3bd72', mat2: '#b5ae64', edge: '#5f7048', ink: '#262236', cream: '#f1e8cf', white: '#f8f5ea', blue: '#6b90cc', blue2: '#86a8de', wood: '#b8763f', wood2: '#96592c', bag: '#545d76', bag2: '#e6e9f1', red: '#e0483a', sky: '#3f8ee0', green: '#3fa668', gold: '#f8cc38', steel: '#c3ccd6', steel2: '#9aa6b4', foam: '#fffaf0', tan: '#dcb488', cola: '#6a3620', stone: '#a9a7b0', stone2: '#98969f', door: '#6f8c9c', door2: '#5c7686', glass: '#e4f0f4', glow: '#ffe6a0', pink: '#e88aa4', plum: '#8f6bb4' }).map(([k, v]) => [k, hex(v)]));

  /* ---------- shapes with flat bands of light and a dark outline ---------- */
  const LIGHT = [-.3, .87, -.39], SHADE = [.9, .92, 1.06];
  const band = (c, n) => { const l = n[0] * LIGHT[0] + n[1] * LIGHT[1] + n[2] * LIGHT[2]; return l > .55 ? c.map(v => min(1, v * 1.05)) : l > .02 ? c.map(v => v * .9) : c.map((v, i) => v * .74 * SHADE[i]); };
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], crossed = (u, v) => [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], unit = v => { const l = hypot(...v) || 1; return v.map(n => n / l); };
  // s gets the colored sides, o the outline. line: how thick it is.
  function kit(s, o) {
    const B = {
      // A solid thing from corner points and sides, each side a list of points turned away from the middle.
      solid(pts, sides, color, { line = .09, glow = 0, mid } = {}) {
        const c = mid || [0, 1, 2].map(i => pts.reduce((a, p) => a + p[i], 0) / pts.length), push = pts.map(() => [0, 0, 0]);
        sides = sides.map((f, j) => { const n = unit(crossed(sub(pts[f[1]], pts[f[0]]), sub(pts[f[2]], pts[f[0]]))), m = [0, 1, 2].map(i => f.reduce((a, q) => a + pts[q][i], 0) / f.length), out = (m[0] - c[0]) * n[0] + (m[1] - c[1]) * n[1] + (m[2] - c[2]) * n[2] >= 0, N = out ? n : n.map(v => -v), F = out ? f : [...f].reverse(); F.forEach(q => N.forEach((v, i) => { push[q][i] += v; })); return [F, N, Array.isArray(color[0]) ? color[j] : color]; });
        for (const [f, n, col] of sides) for (let i = 1; i < f.length - 1; i++) s.tri(pts[f[0]], pts[f[i]], pts[f[i + 1]], glow ? col : band(col, n), glow || .004);
        if (!line || !o) return;
        const fat = pts.map((p, i) => { const u = unit(push[i]); return p.map((v, j) => v + u[j] * line * 1.35); });
        for (const [f] of sides) for (let i = 1; i < f.length - 1; i++) o.tri(fat[f[0]], fat[f[i]], fat[f[i + 1]], H.ink, .004);
      },
      // A box standing on y. a turns it, tip leans it over, top is the color on top, taper narrows it upwards.
      box(x, y, z, w, h, l, color, { a = 0, tip = 0, top, taper = 1, ...more } = {}) {
        const C = cos(a), D = sin(a), c = cos(tip), d = sin(tip), at = (p, q, r) => { const Y = q * c - p * d, P = p * c + q * d; return [x + P * C + r * D, y + Y, z + r * C - P * D]; }, W = w / 2, L = l / 2, t = taper;
        B.solid([at(-W, 0, -L), at(W, 0, -L), at(W, 0, L), at(-W, 0, L), at(-W * t, h, -L * t), at(W * t, h, -L * t), at(W * t, h, L * t), at(-W * t, h, L * t)], [[0, 1, 2, 3], [4, 5, 6, 7], [0, 1, 5, 4], [1, 2, 6, 5], [2, 3, 7, 6], [3, 0, 4, 7]], top ? [color, top, color, color, color, color] : color, more);
      },
      // Turned on a wheel: profile is [radius, height] from the bottom up. axis 'x' lays it down.
      lathe(x, y, z, profile, color, { n = 12, axis = 'y', a = 0, rough = 0, ...more } = {}) {
        const pts = [], sides = [], cols = [], C = cos(a), D = sin(a);
        profile.forEach(([r, h], j) => { for (let i = 0; i < n; i++) { const t = i / n * 2 * PI, q = r * (1 + (rough ? (hash(i * 1.7 + x, j + z) - .5) * rough : 0)), u = cos(t) * q, v = sin(t) * q, p = axis === 'x' ? [h, u, v] : [u, h, v]; pts.push([x + p[0] * C + p[2] * D, y + p[1], z + p[2] * C - p[0] * D]); } });
        for (let j = 0; j < profile.length - 1; j++) for (let i = 0; i < n; i++) { const k = (i + 1) % n; sides.push([j * n + i, j * n + k, j * n + n + k, j * n + n + i]); cols.push(typeof color === 'function' ? color(j, i) : color); }
        for (const j of [0, profile.length - 1]) { sides.push(Array.from({ length: n }, (_, i) => j * n + i)); cols.push(typeof color === 'function' ? color(j ? j - 1 : 0, -1) : color); }
        B.solid(pts, sides, cols, more);
      },
      // Something soft with rounded corners, like bedding or folded clothes.
      puff(x, y, z, w, h, l, color, { a = 0, n = 12, m = 6, pow = .45, rough = 0, ...more } = {}) {
        const pts = [], sides = [], cols = [], C = cos(a), D = sin(a), e = v => Math.sign(v) * abs(v) ** pow;
        for (let j = 0; j <= m; j++) for (let i = 0; i < n; i++) { const u = (i + .5) / n * 2 * PI, v = -PI / 2 + (j + .0001) / m * PI * .9999, q = 1 + (hash(i * 2.3 + x, j * 1.3 + z) - .5) * rough, r = e(cos(v)), X = e(cos(u)) * r * w / 2 * q, Y = (e(sin(v)) + 1) * h / 2, Z = e(sin(u)) * r * l / 2 * q; pts.push([x + X * C + Z * D, y + Y, z + Z * C - X * D]); }
        for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const k = (i + 1) % n; sides.push([j * n + i, j * n + k, j * n + n + k, j * n + n + i]); cols.push(typeof color === 'function' ? color(j, i) : color); }
        B.solid(pts, sides, cols, more);
      },
      // Flat on the floor or a wall, without an outline.
      flat(a, b, c, d, color) { s.quad(a, b, c, d, color, .004); },
      floor(x0, z0, x1, z1, color, y = .02) { B.flat([x0, y, z0], [x0, y, z1], [x1, y, z1], [x1, y, z0], color); },
      spill(x, z, r, color, y = .05, seed = 1, n = 18) { const P = i => { const a = i / n * 2 * PI, q = r * (.8 + hash(i % n, seed) * .35); return [x + cos(a) * q, y, z + sin(a) * q]; }; for (let i = 0; i < n; i++) s.tri([x, y, z], P(i + 1), P(i), color, .004); }
    };
    return B;
  }
  const made = (world, make) => { let o = W3Shapes(world), m; m = world.model(s => make(kit(s, o))); return { m, o: world.model(s => o.copy(s)) }; };
  // The outline is made along with the shape, then handed over.
  const W3Shapes = world => { const t = []; return { tri: (...p) => t.push(p), copy: s => t.forEach(p => s.tri(...p)) }; };

  function slab(b, P, t, color) { const n = P.length, pts = [...P.map(([z, y]) => [-t / 2, y, z]), ...P.map(([z, y]) => [t / 2, y, z])]; // Cut into pieces that don't fold in, so the outline comes out right.
    const part = list => { const p = [...list.map(i => pts[i]), ...list.map(i => pts[i + n])], m = list.length; b.solid(p, [list.map((_, i) => i), list.map((_, i) => i + m), ...list.map((_, i) => [i, (i + 1) % m, (i + 1) % m + m, i + m])], color, { line: .1 }); }; part([0, 1, 2, 5, 6, 7, 8, 11]); part([2, 3, 4, 5]); part([8, 9, 10, 11]); }


  /* ---------- what's being carried ---------- */
  // Slots along the top, with empty hands first. Tapping what's held puts it away. Tapping another one holds what's in it, and a blue button does something with it. extra: more things that aren't items.
  const SLOTS = 4, CSS = `.pockets { position: absolute; z-index: 1; left: .4rem; top: 3rem; display: flex; flex-wrap: wrap; gap: .25rem; max-width: calc(100% - 4.4rem); } .story-hud:has(.stock) + .story-layer .pockets { top: 5.5rem; }
.pocket { position: relative; display: grid; place-items: center; width: 46px; height: 46px; padding: 0; border: 2px solid rgb(255 255 255 / .45); border-radius: 11px; background: rgb(24 28 48 / .62); cursor: pointer; } .pocket:disabled { cursor: default; border-color: rgb(255 255 255 / .22); background: rgb(24 28 48 / .36); } .pocket canvas { width: 40px; height: 40px; } .pocket.held { border-color: #fff; background: #3f78d0; } .pocket.new { animation: pocket .5s ease-out 2; } @keyframes pocket { 40% { transform: scale(1.35); } }
.pocket i { position: absolute; left: 4px; right: 4px; bottom: 3px; height: 4px; border-radius: 2px; background: rgb(255 255 255 / .3); } .pocket i b { display: block; height: 100%; border-radius: 2px; background: #7fe0a0; }
.pocket-name { position: absolute; left: 0; top: calc(100% + 6px); padding: .1rem .5rem; border-radius: 8px; background: rgb(24 28 48 / .8); color: #fff; font-size: 1rem; white-space: nowrap; pointer-events: none; }
.tasks { position: absolute; left: .4rem; top: calc(3rem + var(--pockets, 50px) + 4px); max-width: min(19rem, 74vw); margin: 0; padding: .3rem .7rem .35rem .5rem; border-radius: 11px; background: rgb(24 28 48 / .78); color: #fff; font-size: 1rem; line-height: 1.25; list-style: none; pointer-events: none; opacity: 0; transition: opacity .4s; } .tasks.on { opacity: 1; } .tasks li { position: relative; padding-left: 1.5rem; } .tasks li + li { margin-top: .25rem; } .tasks li::before { content: ''; position: absolute; left: 0; top: .12rem; width: .8rem; height: .8rem; border: 2px solid #fff; border-radius: 4px; } .tasks li.done { opacity: .75; } .tasks li.done::before { background: #58c070; } .tasks li.done::after { content: ''; position: absolute; left: .32rem; top: .22rem; width: .25rem; height: .5rem; border: solid #fff; border-width: 0 2.5px 2.5px 0; transform: rotate(42deg); }
.story-hud:has(.stock) + .story-layer .tasks { top: calc(5.5rem + var(--pockets, 50px) + 4px); } .pockets:has(.pocket-name:not([hidden])) ~ .tasks { opacity: 0; }
.happens { position: absolute; z-index: 2; left: 0; top: calc(3rem + var(--pockets, 50px) + 8px); display: grid; grid-template-columns: auto 1fr; align-items: center; gap: .35rem .6rem; width: max-content; max-width: min(17rem, 72vw); padding: .5rem .7rem .6rem .6rem; border: 3px solid #fff; border-left: 0; border-radius: 0 14px 14px 0; background: #2a3350; color: #fff; box-shadow: 0 4px 12px rgb(0 0 0 / .35); animation: happens .3s ease-out; } .happens[hidden] { display: none; } @keyframes happens { from { transform: translateX(-100%); } }
.happens canvas { width: 46px; height: 46px; } .happens.loud canvas { animation: happens-buzz .8s infinite; } @keyframes happens-buzz { 0%, 50%, 100% { transform: none; } 10%, 30% { transform: rotate(-11deg); } 20%, 40% { transform: rotate(11deg); } } .happens p { margin: 0; font-size: 1.15rem; line-height: 1.2; } .happens p:first-child { grid-column: 1 / -1; } .happens div { grid-column: 1 / -1; display: flex; gap: .5rem; }
.happens button { flex: 1; min-height: 44px; padding: 0 .9rem; border: 2px solid rgb(255 255 255 / .6); border-radius: 10px; background: rgb(255 255 255 / .12); color: #fff; font: inherit; font-size: 1.1rem; white-space: nowrap; cursor: pointer; } .happens button.strong { border-color: #fff; background: #d86a14; } .happens:not([hidden]) ~ .tasks { opacity: 0; } .story-hud:has(.stock) + .story-layer .happens { top: calc(5.5rem + var(--pockets, 50px) + 8px); }
.story-layer:has(.talk, .ask-story, .race-card, .call) .happens, .held .happens { display: none; }
.story-layer:has(.talk, .ask-story, .race-card) .tasks, .held .tasks { display: none; }
.story-layer:has(.talk, .ask-story, .race-card) .pockets, .held .pockets { display: none; }
.flat-pad .run-button:first-child { visibility: visible !important; transform: none !important; opacity: .82; width: 66px !important; height: 66px !important; } .flat-pad .run-button:nth-child(2) { width: 96px !important; height: 96px !important; line-height: 1.05; } .flat-pad .run-button:nth-child(2) small { display: block; font-size: .95rem; line-height: 1.05; } .flat-pad .run-button:nth-child(2) small:empty { display: none; } .flat-pad .run-button:first-child.down { transform: scale(.93) !important; opacity: 1; } .flat-pad .run-button:nth-child(3) { width: 76px !important; height: 76px !important; animation: none !important; } .flat-pad .run-button:nth-child(3) canvas { display: block; width: 38px; height: 38px; margin: -4px auto -3px; } .flat-pad .run-button:nth-child(3) span { font-size: 1rem; line-height: 1; } .flat-pad.tapped .run-button:first-child { display: none; } .flat-pad.off, .held .flat-pad { display: none; }
@media (max-width: 350px) { .pocket { width: 42px; height: 42px; } } @media (max-height: 460px) { .pockets { top: 2.9rem; } }`;
  function pockets(g, extra, changed) {
    const el = M.make('div', { className: 'pockets' }), name = M.make('span', { className: 'pocket-name', hidden: true }), hand = M.make('button', { type: 'button', className: 'pocket hand' }); let picked = '', had = null, left = 0;
    const pen = c => { const k = PokemonScenes.kit(c, 88, 88, 1); return Object.assign(k, { box: (f, x, y, w, h) => { c.fillStyle = f; c.fillRect(x, y, w, h); }, round: (f, x, y, w, h, r = 6) => { c.fillStyle = f; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); }, line: (f, w, ...p) => { c.strokeStyle = f; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.beginPath(); p.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.stroke(); } }); };
    const thing = key => extra[key] || S.items[key], list = () => [...Object.keys(extra).filter(k => extra[k].on()), ...Object.keys(S.items).filter(k => g.num('b' + k))], now = () => list().includes(picked) ? picked : g.hand;
    { const pic = M.make('canvas', { width: 88, height: 88 }), c = pic.getContext('2d'), k = pen(c); c.translate(46, 46); for (const [col, w] of [['#22222b', 15], ['#fff', 9]]) { k.line(col, w, [-11, -4], [-13, -22]); k.line(col, w, [-2, -5], [-2, -28]); k.line(col, w, [8, -4], [9, -25]); k.line(col, w, [17, 2], [20, -14]); k.line(col, w, [-12, 14], [-27, 2]); k.round(col, -18 + (15 - w) / 2, -8 + (15 - w) / 2, 42 - (15 - w), 36 - (15 - w), 12); } hand.append(pic); hand.setAttribute('aria-label', 'Empty hands'); hand.addEventListener('pointerdown', e => e.stopPropagation()); hand.addEventListener('click', () => { M.sound('tap'); rest(); }); }
    const rest = () => { picked = ''; g.rest(); draw(); name.textContent = 'Empty hands'; name.hidden = false; left = 2; };
    const tell = key => { name.textContent = thing(key).name; name.hidden = false; left = 2; };
    function draw() {
      const all = list(), fresh = had ? all.filter(k => !had.includes(k)) : []; had = all; if (fresh[0]) { picked = extra[fresh[0]] ? fresh[0] : ''; } const held = now();
      hand.classList.toggle('held', !held); el.replaceChildren(hand, ...Array.from({ length: max(SLOTS, all.length) }, (_, i) => {
        const key = all[i], b = M.make('button', { type: 'button', className: 'pocket' }); if (!key) { b.disabled = true; b.setAttribute('aria-label', 'Empty'); return b; }
        const it = thing(key), pic = M.make('canvas', { width: 88, height: 88 }), c = pic.getContext('2d'); c.translate(44, 46); c.scale(1.4, 1.4); it.draw(pen(c), g, 0); b.append(pic); b.setAttribute('aria-label', it.name); b.classList.toggle('held', key === held); b.classList.toggle('new', fresh.includes(key));
        if (it.full) b.append(M.make('i', {}, M.make('b', { style: `width:${max(0, (g.num('b' + key) - 1) / (it.full - 1) * 100)}%` })));
        b.addEventListener('pointerdown', e => e.stopPropagation()); b.addEventListener('click', () => { M.sound('tap'); if (key === now()) return rest(); if (extra[key]) picked = key; else { picked = ''; g.carry(key, g.num('b' + key)); } draw(); tell(key); }); return b;
      }), name); if (fresh[0]) tell(fresh[0]); changed(); g.layer.style.setProperty('--pockets', `${max(50, el.offsetHeight + 4)}px`);
    }
    g.layer.append(el); g.handed = draw;
    return { el, draw, now, thing, pen, tick(dt) { if (left > 0 && (left -= dt) <= 0) name.hidden = true; }, pick(i) { el.children[i]?.click?.(); } };
  }
  const style = () => { if (!document.getElementById('flat-style')) document.head.append(M.make('style', { id: 'flat-style', textContent: CSS })); };

  /* ---------- finding the way ---------- */
  // From one place to another over everything that can be stood on, one step at a time, with hops up, over and down.
  // place: { edge, all, there, over, topOf, floor }. ends(x, y, z) says if that's close enough. Gives [{ x, y, z, hop }], as near as it gets if there's no way.
  const CELL = 1, MAXUP = 4.6;
  function findWay({ edge: [X0, X1, Z0, Z1], all, there, over, topOf, floor }, from, to, ends) {
    const solids = all.filter(there), nx = Math.floor((X1 - X0) / CELL), nz = Math.floor((Z1 - Z0) / CELL), cells = new Map(), px = i => X0 + (i + .5) * CELL, pz = j => Z0 + (j + .5) * CELL;
    const around = new Map(), near = (x, z) => { const k = Math.floor(x / 6) * 999 + Math.floor(z / 6); let l = around.get(k); if (!l) { const a = Math.floor(x / 6) * 6, b = Math.floor(z / 6) * 6; l = solids.filter(s => s.r ? s.x + s.r > a - 1 && s.x - s.r < a + 7 && s.z + s.r > b - 1 && s.z - s.r < b + 7 : s.x1 > a - 1 && s.x0 < a + 7 && s.z1 > b - 1 && s.z0 < b + 7); around.set(k, l); } return l; };
    // Is there room for them at x, z with their feet at y?
    const free = (x, y, z) => { if (x < X0 + .8 || x > X1 - .8 || z < Z0 + .8 || z > Z1 - .8) return false; for (const s of near(x, z)) { if (s.slope || (s.y0 || 0) > y + TALL) continue; if (s.r) { const q = hold((y + STEP - s.y0) / s.h, 0, 1); if (q < 1 && hypot(x - s.x, z - s.z) < s.r * Math.cbrt(1 - q)) return false; } else if (s.y1 > y + STEP && over(s, x, z, .78)) return false; } return true; };
    const levels = (i, j) => { const k = i * 1000 + j; let l = cells.get(k); if (!l) { const x = px(i), z = pz(j), at = [[floor ? floor(x, z) : 0, null]]; for (const s of near(x, z)) if (over(s, x, z)) at.push([topOf(s, x, z), s]); l = []; for (const [y, what] of at) if (!l.some(n => abs(n.y - y) < .3) && free(x, y, z)) l.push({ i, j, x, y, z, what, g: 1e9, f: 1e9, prev: null, hop: false, done: false }); cells.set(k, l); } return l; };
    const inside = (i, j) => i >= 0 && j >= 0 && i < nx && j < nz, guess = n => hypot(n.x - to.x, n.z - to.z) + abs(n.y - to.y) * .6, heap = [];
    const add = n => { let i = heap.length; heap.push(n); while (i && heap[(i - 1) >> 1].f > heap[i].f) { const p = (i - 1) >> 1; [heap[p], heap[i]] = [heap[i], heap[p]]; i = p; } }, take = () => { const t = heap[0], e = heap.pop(); if (heap.length) { heap[0] = e; let i = 0; for (;;) { let m = i * 2 + 1; if (m >= heap.length) break; if (m + 1 < heap.length && heap[m + 1].f < heap[m].f) m++; if (heap[m].f >= heap[i].f) break; [heap[m], heap[i]] = [heap[i], heap[m]]; i = m; } } return t; };
    // Nothing in the way of a hop: checked along its arc, apart from what it starts from and lands on.
    const clear = (a, b) => { if (b.what && b.what.y0 > 0 && a.y < b.what.y0 && over(b.what, a.x, a.z)) return false; const h = 1.2 + abs(b.y - a.y) * .25; for (const q of [.2, .4, .6, .8]) { const x = a.x + (b.x - a.x) * q, z = a.z + (b.z - a.z) * q, y = a.y + (b.y - a.y) * q + 4 * h * q * (1 - q); for (const s of near(x, z)) if (s !== a.what && s !== b.what && !s.slope && over(s, x, z, .2) && topOf(s, x, z) > y + .7 && (s.y0 || 0) < y + TALL * .8) return false; } return true; };
    const I = hold(Math.floor((from.x - X0) / CELL), 0, nx - 1), J = hold(Math.floor((from.z - Z0) / CELL), 0, nz - 1); let first = null, close = 1e9;
    for (let i = I - 3; i <= I + 3; i++) for (let j = J - 3; j <= J + 3; j++) if (inside(i, j)) for (const n of levels(i, j)) { const d = hypot(n.x - from.x, n.z - from.z) + abs(n.y - from.y) * 2; if (d < close) { close = d; first = n; } }
    if (!first) return []; first.g = 0; first.f = guess(first); add(first); let best = first, end = null, count = 0;
    const open = (n, m, cost, hop) => { if (m.done || n.g + cost >= m.g) return; m.g = n.g + cost; m.f = m.g + guess(m); m.prev = n; m.hop = hop; add(m); };
    while (heap.length && count++ < 30000) {
      const n = take(); if (n.done) continue; n.done = true; if (ends(n.x, n.y, n.z)) { end = n; break; } if (guess(n) < guess(best)) best = n;
      let plain = true; for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) { if (!a && !b) continue; if (!inside(n.i + a, n.j + b)) { plain = false; continue; } const l = levels(n.i + a, n.j + b); let flat = false; for (const m of l) if (abs(m.y - n.y) < STEP - .1) { flat = true; if (!a || !b || free(n.x + a * CELL, n.y, n.z) && free(n.x, n.y, n.z + b * CELL)) open(n, m, hypot(a, b) * CELL, false); } if (!flat || l.length > 1) plain = false; }
      if (plain) continue;
      const up = n.what?.soft ? (15 + 8 * n.what.soft) ** 2 / 64 + .6 : MAXUP; for (let a = -5; a < 6; a++) for (let b = -5; b < 6; b++) { const d = hypot(a, b); if (d < .5 || d > 5.2 || !inside(n.i + a, n.j + b)) continue; for (const m of levels(n.i + a, n.j + b)) { const dy = m.y - n.y; if (m.done || dy > up || dy < -14 || abs(dy) < STEP - .1 && d < 1.6) continue; const cost = d + 2.5 + max(0, dy) * .5; if (n.g + cost < m.g && clear(n, m)) open(n, m, cost, true); } }
    }
    const way = []; for (let n = end || best; n; n = n.prev) way.unshift(n); way.reached = !!end;
    // Straight lines where nothing's in between.
    const line = (a, b) => { const d = hypot(b.x - a.x, b.z - a.z), n = Math.ceil(d / .7); let y = a.y; for (let i = 1; i <= n; i++) { const x = a.x + (b.x - a.x) * i / n, z = a.z + (b.z - a.z) * i / n; let t = floor ? floor(x, z) : 0; for (const s of near(x, z)) if (over(s, x, z)) { const h = topOf(s, x, z); if (h <= y + STEP - .1 && h > t) t = h; } if (abs(t - y) > STEP - .1 || !free(x, t, z)) return false; y = t; } return abs(y - b.y) < .4; };
    const out = Object.assign([], { reached: way.reached }); for (let i = 0; i < way.length; i++) { out.push(way[i]); let k = i + 1; while (k < way.length && !way[k].hop && k - i < 40 && line(way[i], way[k])) k++; if (k - 1 > i) i = k - 2; } return out;
  }

  /* ---------- a place to explore ---------- */
  const STEP = 1.5, G = 32, TALL = 2.7;
  const stretch = (m, y) => { for (const i of [4, 5, 6]) m[i] *= y; return m; }, ZERO = place(0, 0, 0);
  /* o: { sky, ground, edge: [x0, x1, z0, z1], top: the ceiling, solids, bags, wet, loose: things to kick, zones: [x0, x1, z0, z1, which way to look, up],
       start: { d, y, z, yaw, near, drip }, aim(): what to do now, tasks(): a list of [what, done] shown with it, hint: show how to walk, spots(E), build(world, W), draw(E, t, dt), step(E, dt) }
     keep: [x0, x1, z0, z1] the camera stays in, glide: an item that slows a fall, and then E.gliding is true. solids: boxes { x0, x1, z0, z1, y0, y1, soft, on() }. bags: round hills { x, z, r, h, y0, soft }.
     spots: { name, at, r, on(), next(), dot, look: [camera, what it looks at], wide, story, what, run() }. story: it moves the story along, so its dot is slightly warmer. what: the word after the name on the button. name can be a getter, wide is how far from its dot a tap still counts.
     events: things that happen, { on(), text, draw(k), choices: [[label, run, strong]] }, shown on a card at the side while they last. */
  function explore(g, o) {
    const { sky } = o, A = S.arena(g, { ground: () => -40, paint: () => o.ground || hex('#6c7282'), cols: [-90, 0, 90], step: 40, reach: 1, fog: [90, 260], sky: () => sky }); if (!A) return null;
    const { world, b } = A, R = {}, [X0, X1, Z0, Z1] = o.edge, { bags = [], wet: puddles = [], zones = [], loose: items = [] } = o, all = [...o.solids, ...bags], there = s => !s.on || s.on(), keyed = matchMedia('(hover: hover) and (pointer: fine)').matches;
    world.sharp = 2; style(); g.tools = [];
    Object.assign(b, { d: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, face: 1, ground: true, sq: 0, sv: 0, step: 0, air: 0, drip: 0 }, o.start); b.shown = b.y;
    let busy = 0, near = null, jump = 0, walked = 0, goTo = null, leap = null, tapped = false, card = null, shutUntil = 0, clock = 0, focus = null, zoom = o.start.near ? 0 : .35, kicked = 0, steps = 0, spare = null, told = 0, idle = 0, need = null;
    const cam = { yaw: o.start.yaw || 0, up: 0, x: 0, y: 0, z: 0, tx: 0, ty: 0, tz: 0, set: false };
    const goals = () => { told = 6; g.goal(o.aim()); if (tasks) tasks.replaceChildren(...o.tasks().map(([text, done]) => M.make('li', { className: done ? 'done' : '', textContent: text }))); };
    const tasks = o.tasks && M.make('ul', { className: 'tasks' });
    const E = { g, A, world, R, b, cam, items, goals, all, under, push, W(name, make) { R[name] = made(world, make); }, add(n, m = ZERO, alpha = 1) { if (R[n].m) world.add(R[n].m, m, null, alpha); if (R[n].o && alpha >= 1) world.add(R[n].o, m, null, 1, true); }, use, leap: () => { jump = .18; }, need(key) { need = { key, t: 1.8 }; M.sound('bad'); }, get near() { return near; }, get busy() { return busy; }, get focus() { return focus; }, async busily(run) { busy++; near = null; label(); await run(); busy--; idle = 0; told = 6; label(); } };

    /* standing and bumping */
    const over = (s, x, z, q = 0) => s.r ? hypot(x - s.x, z - s.z) < s.r : x > s.x0 - q && x < s.x1 + q && z > s.z0 - q && z < s.z1 + q;
    const topOf = (s, x, z) => s.r ? s.y0 + s.h * (1 - (hypot(x - s.x, z - s.z) / s.r) ** 3) : s.slope ? s.y0 + (s.y1 - s.y0) * hold(s.slope(x, z), 0, 1) : s.y1;
    function under(x, z, y) { let best = o.floor ? o.floor(x, z) : 0, what = null; for (const s of all) { if (!there(s) || !over(s, x, z)) continue; const t = topOf(s, x, z); if (t <= y + STEP && t > best) { best = t; what = s; } } return { y: best, what }; }
    function push(p, r, tall) {
      for (let n = 0; n < 2; n++) for (const s of all) {
        if (s === p.skip || !there(s) || s.slope || (s.y0 || 0) > p.y + tall) continue;
        if (s.r) { const d = hypot(p.x - s.x, p.z - s.z), q = hold((p.y + STEP - s.y0) / s.h, 0, 1), edge = s.r * Math.cbrt(1 - q); if (q < 1 && d < edge) { const k = edge / (d || .01); p.x = s.x + (p.x - s.x) * k; p.z = s.z + (p.z - s.z) * k; p.hit = s; } }
        else if (s.y1 > p.y + STEP && s.x1 - s.x0 < 2.5 && s.z1 - s.z0 < 2.5) { const x = (s.x0 + s.x1) / 2, z = (s.z0 + s.z1) / 2, d = hypot(p.x - x, p.z - z), k = (s.x1 - s.x0) / 2 + r; if (d < k) { p.x = x + (p.x - x) / (d || .01) * k; p.z = z + (p.z - z) / (d || .01) * k; p.hit = s; } } // something thin, like a table leg, is easy to slip past
        else if (s.y1 > p.y + STEP && over(s, p.x, p.z, r)) { const gaps = [p.x - (s.x0 - r), s.x1 + r - p.x, p.z - (s.z0 - r), s.z1 + r - p.z], i = gaps.indexOf(min(...gaps)); if (i < 2) p.x += i ? gaps[1] : -gaps[0]; else p.z += i > 2 ? gaps[3] : -gaps[2]; p.hit = s; }
      }
      const x = hold(p.x, X0 + r, X1 - r), z = hold(p.z, Z0 + r, Z1 - r); if (x !== p.x || z !== p.z) p.edge = true; p.x = x; p.z = z;
    }

    /* using things: one button shows what's close, and nothing happens until it's pressed */
    async function use(s) {
      if (busy) return; busy++; near = null; goTo = null; b.vx = b.vz = 0; focus = s.look || null; label();
      await g.wait(s.look ? 350 : 0); await s.run(); busy--; focus = null; idle = 0; told = max(told, 1.5); bag.draw(); label();
    }
    const pad = A.pad({ quiet: false, tap }), T = A.thumbs = S.thumbs(g, [{ at: 'a1', name: 'Jump', key: [' '], big: true, color: '#38a060', down() { goTo = null; E.leap(); } }, { at: 'b1', name: 'Use', key: ['Enter', 'x', 'e'], big: true, color: '#f0882c', down: () => { if (near) { goTo = null; use(near); } } }, { at: 'c1', name: 'Item', key: ['q'], big: true, color: '#3f78d0', down: act }]);
    T.el.classList.add('flat-pad'); T.el.classList.toggle('tapped', !keyed); const useB = T.on.Use.el, itemB = T.on.Item.el, word = el => el.querySelector('span');
    // What the thing in their hand does here. A thing with nothing to do gets no button.
    const PHONE = { name: 'Phone', on: () => g.has('read'), draw(k) { k.round('#22222b', -14, -25, 28, 50, 6); k.round('#8fe0ff', -10, -20, 20, 36, 3); k.box('#fff', -7, -15, 14, 4); k.box('#fff', -7, -8, 10, 4); k.oval('#5a6070', 0, 20, 2.5, 2.5); }, does: 'Read', run: () => S.openMessages(g) };
    const DOES = { coffee: 'Drink', water: 'Drink', soda: 'Drink', orange: 'Eat', ...o.does };
    function job() { const key = bag.now(), it = key && bag.thing(key); if (!it) return null; if (it.run) return [it.does, it.run]; const does = typeof DOES[key] === 'function' ? DOES[key]() : DOES[key]; return does ? [it.drink && g.num('b' + key) < 2 ? 'Throw away' : does, () => it.use(g)] : null; }
    function act() { if (busy) return; const j = job(); if (!j) return; idle = 0; j[1](); bag.draw(); }
    const bag = E.bag = pockets(g, { phone: PHONE, ...o.extra }, () => label());
    const full = s => s.what ? `${s.name} ${s.what}` : s.name;
    function label() { if (!E.bag) return; T.el.classList.toggle('off', busy > 0); pad.el.hidden = busy > 0; bag.el.inert = busy > 0; useB.classList.toggle('ready', !!near && !busy); if (near && word(useB).textContent !== near.name) word(useB).textContent = near.name; T.on.Use.small.textContent = near?.what || ''; useB.setAttribute('aria-label', near ? full(near) : 'Use'); useB.tabIndex = near ? 0 : -1; const j = job(); itemB.classList.toggle('ready', !!j && !busy && (j[0] !== near?.name || !!near.what)); if (j) { word(itemB).textContent = j[0]; const key = bag.now(); if (itemB.key !== key) { itemB.key = key; const pic = M.make('canvas', { width: 88, height: 88 }), c = pic.getContext('2d'); c.translate(44, 46); c.scale(1.4, 1.4); bag.thing(key).draw(bag.pen(c), g, 0); itemB.querySelector('canvas')?.remove(); itemB.prepend(pic); } } itemB.tabIndex = j ? 0 : -1; }
    const digits = e => { if (!pad.el.isConnected) return removeEventListener('keydown', digits); if (/^[0-9]$/.test(e.key) && !busy && !e.target.matches?.('textarea,input')) bag.pick(+e.key); }; addEventListener('keydown', digits);
    // Another finger looks around.
    const hands = { ...pad.hands, down(x, y, n) { if (busy) return; if (pad.from) { spare = [n, x]; return; } pad.hands.down(x, y, n); }, move(x, y, n) { if (spare?.[0] === n) { cam.yaw += (x - spare[1]) * .007; spare[1] = x; return; } pad.hands.move(x, y, n); }, up(x, y, n) { if (spare?.[0] === n) { spare = null; return; } pad.hands.up(x, y, n); } };
    // A tap on something walks there and uses it. A tap on the floor, or on top of something, only walks there.
    const clearTo = (x, y, z) => { for (let q = .06; q < .97; q += .03) { const X = cam.x + (x - cam.x) * q, Y = cam.y + (y - cam.y) * q, Z = cam.z + (z - cam.z) * q; if (hypot(X - x, Y - y, Z - z) < 2.2) break; for (const s of all) if (there(s) && !s.slope && over(s, X, Z, -.15) && Y > (s.y0 || 0) + .1 && Y < topOf(s, X, Z) - .15) return false; } return true; };
    const dotOf = s => s.dot || [s.at[0], s.at[1] + 1, s.at[2]];
    function picked(px, py) {
      const fit = el => 600 / (g.root?.getBoundingClientRect().height || 600), reach = 54 * fit(); let best = null, score = 1;
      for (const s of spots) { if (s.on && !s.on()) continue; const p = world.spot(...dotOf(s)); if (!p) continue; const d = hypot(p[0] * g.W - px, p[1] * 600 - py) / reach; if (d < score && clearTo(...dotOf(s))) { score = d; best = s; } } if (best && score < .5) return { spot: best };
      const dotted = best && { spot: best }; best = null;
      const d = cam.ray(px / g.W * 2 - 1, 1 - py / 300);
      let been = false; for (let q = 1; q < 140; q += .2) {
        const x = cam.x + d[0] * q, y = cam.y + d[1] * q, z = cam.z + d[2] * q, out = x < X0 || x > X1 || z < Z0 || z > Z1, base = o.floor ? o.floor(x, z) : 0; if (!out) been = true; else if (!been) continue; let hit = y <= base ? null : undefined; if (q > 2 && hit === undefined) for (const s of all) if (there(s) && over(s, x, z) && y >= (s.y0 || 0) && y <= topOf(s, x, z)) { hit = s; break; }
        if (hit === undefined && !out) continue; const top = hit === null || hit && !out && topOf(hit, x, z) - y < .5;
        score = 1; for (const s of spots) { if (s.on && !s.on()) continue; const [a, b, c] = dotOf(s), n = hypot(a - x, (b - y) * .7, c - z) / (top ? 1.7 : s.wide || 3); if (n < score) { score = n; best = s; } }
        if (best || dotted) return best ? { spot: best } : dotted; if (out && y > 16) return null; return out ? { at: [hold(x, X0 + 1, X1 - 1), y, hold(z, Z0 + 1, Z1 - 1)] } : { hit, at: [x, hit ? topOf(hit, x, z) : base, z] };
      }
      return dotted;
    }
    const nav = { edge: o.edge, all, there, over: (s, x, z, q) => over(s, x, z, q), topOf: (s, x, z) => topOf(s, x, z), floor: o.floor };
    // Starts them off. What's tapped can move, like the vacuum, so the way is looked for again when it does.
    function head(t) {
      if (busy || !t) return false; const at = t.spot ? t.spot.at : t.at, go = { ...t, x: at[0], y: at[1], z: at[2], t: 0, best: 1e9, tries: t.tries || 0, n: 1 };
      go.way = findWay(nav, { x: b.d, y: b.y, z: b.z }, go, t.spot ? (x, y, z) => hypot(x - go.x, z - go.z) < t.spot.r * .72 && abs(y - go.y) < 2.3 : (x, y, z) => hypot(x - go.x, z - go.z) < 1 && abs(y - go.y) < 1.5);
      if (!t.spot && !go.way.reached) { const e = go.way[go.way.length - 1]; if (e) { go.x = e.x; go.y = e.y; go.z = e.z; } }
      goTo = go; tapped = true; return true;
    }
    function tap(px, py) { if (busy || leap || !cam.ray) return; if (arrow && hypot(px - arrow.x, py - arrow.y) < 40) { const { s } = arrow; if (head({ spot: s })) M.sound('tick'); return; } if (tag && (abs(px - tag.x) < tag.w / 2 + 10 && abs(py - tag.y) < 26 || hypot(px - tag.at[0], py - tag.at[1]) < 34)) { if (head({ spot: tag.s })) M.sound('tick'); return; } const me = world.spot(b.d, b.shown + TALL / 2, b.z), t = picked(px, py); if (me && !(t?.spot && t.spot !== near) && hypot(me[0] * g.W - px, me[1] * 600 - py) < TALL / me[2] * 300 / Math.tan(cam.wide / 2) * .55) { goTo = null; if (b.ground) jump = .18; return; } if (t && !t.spot && t.hit?.soft && b.on === t.hit) { goTo = null; jump = .3; return; } if (head(t)) M.sound('tick'); }
    // One frame of walking there by themselves. Gives the way to go, or nothing when they're there.
    function drive(dt) {
      const t = goTo, s = t.spot; if (s?.on && !s.on()) { goTo = null; return null; }
      if (s && hypot(s.at[0] - t.x, s.at[2] - t.z) > 1.4) { head({ spot: s, tries: t.tries }); return null; }
      if (s && b.ground && hypot(b.d - s.at[0], b.z - s.at[2]) < s.r * .8 && abs(b.y - s.at[1]) < 2.6) { goTo = null; if (abs(s.at[0] - b.d) > .4) { const e = (s.at[0] - b.d) * cos(cam.yaw) - (s.at[2] - b.z) * sin(cam.yaw); if (abs(e) > .5) b.face = Math.sign(e); } use(s); return null; }
      let n = t.way[t.n]; if (!n && s && t.t < 1) { t.t += dt; if (!b.ground) return [0, 0]; const dx = s.at[0] - b.d, dz = s.at[2] - b.z, d = hypot(dx, dz) || 1; return [dx / d * .6, dz / d * .6]; } if (!n) { goTo = null; if (t.hit?.soft && b.on === t.hit) jump = .3; return null; }
      if (n.hop && b.ground) { const p = t.way[t.n - 1], d = hypot(p.x - b.d, p.z - b.z); if (d < .7 || t.t > .6) { jumpTo(n); t.n++; t.t = 0; t.best = 1e9; return null; } n = p; }
      const dx = n.x - b.d, dz = n.z - b.z, d = hypot(dx, dz); t.t += dt; if (d < t.best - .2) { t.best = d; t.t = 0; }
      if (!n.hop && d < (t.n === t.way.length - 1 ? .3 : .6) && n === t.way[t.n]) { t.n++; t.best = 1e9; t.t = 0; return drive(dt); }
      if (t.t > .9) { if (t.tries > 5) { goTo = null; return null; } if (t.tries > 1) { jumpTo(n); if (n === t.way[t.n]) t.n++; t.tries++; t.t = 0; t.best = 1e9; return null; } head({ spot: s, at: t.at, tries: t.tries + 1 }); return null; }
      const slow = t.n === t.way.length - 1 && !s ? min(1, d / 2 + .3) : 1; return [dx / (d || 1) * slow, dz / (d || 1) * slow];
    }
    // A hop that always lands where it's meant to.
    function jumpTo(n) { const d = hypot(n.x - b.d, n.z - b.z), h = 1.3 + max(0, n.y - b.y) * .22; leap = { x: b.d, y: b.y, z: b.z, n, h, t: 0, long: .34 + d * .035 + abs(n.y - b.y) * .028 }; const side = (n.x - b.d) * cos(cam.yaw) - (n.z - b.z) * sin(cam.yaw); if (abs(side) > .6) b.face = Math.sign(side); b.ground = false; b.sv = 7; if (b.on?.soft) b.on.sv = -7; M.sound(b.on?.soft && n.y - b.y > 4 ? 'boing' : 'jump'); }
    function flying(dt) { const l = leap, q = l.t = min(1, l.t + dt / l.long), x = l.x + (l.n.x - l.x) * q, z = l.z + (l.n.z - l.z) * q; b.vx = (x - b.d) / dt; b.vz = (z - b.z) / dt; b.d = x; b.z = z; b.y = l.y + (l.n.y - l.y) * q + 4 * l.h * q * (1 - q); b.air += dt; if (q < 1) return; const u = under(b.d, b.z, l.n.y + .2); leap = null; b.y = u.y; b.vy = 0; b.ground = true; b.air = 0; b.on = u.what; b.sv = -3; if (u.what?.r || u.what?.soft) u.what.sv = -3; M.sound('step'); }

    function move(dt) {
      pad.tick(dt); jump -= dt; kicked -= dt; if (leap) { jump = 0; return flying(dt); } if (busy) { pad.steer = pad.lift = 0; jump = 0; } if (jump > 0) goTo = null;
      const l = min(1, hypot(pad.steer, pad.lift)), fx = sin(cam.yaw), fz = cos(cam.yaw); let wx = 0, wz = 0;
      if (l > .05) { goTo = null; const a = pad.steer, f = -pad.lift, k = l / hypot(a, f); wx = (fx * f + fz * a) * k; wz = (fz * f - fx * a) * k; walked += dt; }
      else if (goTo) { const way = drive(dt); if (leap) return; if (way) { [wx, wz] = way; walked += dt; } }
      const wet = b.ground && b.y < .3 && puddles.some(([x, z, r]) => hypot(b.d - x, b.z - z) < r), top = 11.5 * g.speed(), grip = (b.ground ? wet ? 2.2 : 11 : 6) * dt;
      b.vx += (wx * top - b.vx) * min(1, grip); b.vz += (wz * top - b.vz) * min(1, grip);
      const fast = hypot(b.vx, b.vz), side = b.vx * fz - b.vz * fx; if (abs(side) > 1.2) b.face = Math.sign(side);
      if (l > .05 || goTo || jump > 0) idle = 0; else idle += dt;
      // Up in the air, and back down. Melon soda makes them jump higher.
      const hop = g.body.hop > 0 ? 1.28 : 1;
      if (jump > 0 && (b.ground || b.air < .1)) { const s = b.on?.soft; b.vy = (s ? 15 + 8 * s : 14.6) * hop; b.ground = false; b.air = 1; jump = 0; b.sv = 7; M.sound(s ? 'boing' : 'jump'); if (s) b.on.sv = -7; }
      b.vy -= G * dt; b.air += dt; E.gliding = !!o.glide && !b.ground && b.vy < 1.5 && bag.now() === o.glide; if (E.gliding) b.vy = max(b.vy, -3.6); const was = b.y, p = { x: b.d + b.vx * dt, z: b.z + b.vz * dt, y: b.y }; if (b.ground && b.on?.dx !== undefined) { p.x += b.on.dx; p.z += b.on.dz; } push(p, .8, TALL); b.d = p.x; b.z = p.z; b.y += b.vy * dt;
      if (b.vy > 0) { for (const s of all) if (s.y0 && !s.r && !s.slope && there(s) && over(s, b.d, b.z) && was + TALL <= s.y0 + .1 && b.y + TALL > s.y0) { b.y = s.y0 - TALL; b.vy = 0; } if (o.top && b.y + TALL > o.top) { b.y = o.top - TALL; b.vy = 0; } }
      const u = under(b.d, b.z, max(was, b.y)); b.on = b.ground ? u.what : null;
      if (b.y <= u.y && (b.vy <= 0 || u.y > was + .2)) {
        const hard = -b.vy; if (!b.ground || u.what?.soft) { if (u.what?.soft && hard > 7) { b.vy = jump > 0 ? (15 + 8 * u.what.soft) * hop : min(15, hard * .72); if (jump > 0) jump = 0; u.what.sv = -min(9, hard * .5); b.ground = false; b.air = 1; b.sv = 5; M.sound('boing'); b.y = u.y; return; } if (hard > 8) { b.sv = -hard * .35; M.sound('tap'); for (let i = 0; i < 6; i++) A.puff({ x: b.d, y: u.y + .2, z: b.z, vx: (say() - .5) * 8, vy: 1, vz: (say() - .5) * 8, r: .5, life: .4, color: H.cream, soft: true }); } if (u.what?.r && hard > 2) u.what.sv = -hard * .3; }
        b.y = u.y; b.vy = 0; b.ground = true; b.air = 0; b.on = u.what;
      } else if (b.ground && b.y - u.y < .9 && b.vy <= 0) { b.y = u.y; b.vy = 0; b.air = 0; b.on = u.what; } else b.ground = false;
      // Steps, and what's stuck to their feet.
      if (b.ground && fast > 2) { b.step += dt * fast * .95; if (Math.floor(b.step / PI) !== steps) { steps = Math.floor(b.step / PI); M.sound(wet ? 'plip' : 'step'); if (wet) { b.drip = 20; for (let i = 0; i < 5; i++) A.puff({ x: b.d, y: .3, z: b.z, vx: (say() - .5) * 6, vy: 2 + say() * 3, vz: (say() - .5) * 6, r: .45, life: .5, color: say() < .3 ? H.tan : H.foam }); } } } else b.step = 0;
      b.drip -= dt; if (b.drip > 0 && say() < dt * 5) A.puff({ x: b.d + (say() - .5) * 1.4, y: b.shown + 1 + say(), z: b.z, vy: -4, r: .22, life: .4, color: H.cola });
    }
    // Loose things roll, bounce and can be kicked. bounce: how much of a fall comes back.
    const KICK = { slipR: [1.1, 5, 'step'], slipB: [1.1, 5, 'step'], paper: [1.1, 4, 'flick'], cap: [1.35, 5, 'tick'], ball: [1.5, 7, 'boing'], nut: [1.2, 5, 'step'] };
    function roll(dt) {
      for (const i of items) {
        const dx = i.x - b.d, dz = i.z - b.z, d = hypot(dx, dz), v = hypot(b.vx, b.vz), [k, up, noise] = KICK[i.kind] || [1.35, 2, 'can'], floor = i.base ?? 0;
        if (d < i.r + .95 && abs(b.y - i.y) < 1.6 + (i.kind === 'ball' ? 1 : 0) && v > 1) { i.vx = dx / (d || 1) * v * .7 + b.vx * k * .6; i.vz = dz / (d || 1) * v * .7 + b.vz * k * .6; i.vy = up; i.yaw = Math.atan2(i.vx, i.vz); if (kicked < 0) { kicked = .18; M.sound(noise); } }
        const s = hypot(i.vx, i.vz); if (s < .05 && i.y <= floor && abs(i.vy) < .5) continue;
        i.vy -= G * dt; i.x += i.vx * dt; i.z += i.vz * dt; i.y += i.vy * dt; const low = o.floor ? o.floor(i.x, i.z) : 0; i.base = low; if (i.y < low) { i.y = low; i.vy = i.vy < -3 ? -i.vy * (i.bounce || .4) : 0; }
        const p = { x: i.x, z: i.z, y: i.y - STEP + .2 }; push(p, i.r, 1.6); if (abs(p.x - i.x) > .001) { i.vx *= -.5; i.x = p.x; } if (abs(p.z - i.z) > .001) { i.vz *= -.5; i.z = p.z; } if ((p.hit || p.edge) && s > 4 && kicked < 0) { kicked = .2; M.sound(noise); }
        const drag = max(0, 1 - dt * (i.kind === 'paper' || i.kind === 'nut' ? 1.8 : i.kind === 'ball' ? .5 : .75)); i.vx *= drag; i.vz *= drag; if (s < .5) { i.vx *= .9; i.vz *= .9; } i.roll += s * dt / i.r; if (s > 1) i.yaw = Math.atan2(i.vx, i.vz);
      }
      for (const s of [...bags, b, ...o.solids.filter(s => s.soft)]) { s.sq ||= 0; s.sv ||= 0; s.sv += (-s.sq * 190 - s.sv * 11) * dt; s.sq = hold(s.sq + s.sv * dt, -.4, .35); }
    }

    /* the camera: low, behind them, turning to where they're going */
    function look(dt) {
      const slim = g.W < 480, zone = zones.find(([x0, x1, z0, z1]) => b.d > x0 && b.d < x1 && b.z > z0 && b.z < z1), side = hold(pad.steer, -1, 1), turn = a => { while (a > PI) a -= 2 * PI; while (a < -PI) a += 2 * PI; return a; };
      if (!busy) { if (zone && !spare && (zone[4] !== PI || b.vz < -1 || cam.door)) { cam.yaw += turn(zone[4] - cam.yaw) * min(1, dt * 2.2); if (zone[4] === PI) cam.door = true; } else { cam.door = false; cam.yaw += side * dt * 1.55 * (pad.lift > .6 ? .35 : 1); if (goTo) { const n = goTo.way[min(goTo.n, goTo.way.length - 1)], far = n && hypot(n.x - b.d, n.z - b.z) > 2 ? n : goTo; if (hypot(far.x - b.d, far.z - b.z) > 1.5) cam.yaw += turn(Math.atan2(far.x - b.d, far.z - b.z) - cam.yaw) * min(1, dt * 2.6); }
        // Standing still, it turns to what's next by itself, until that's in view.
        else if (!pad.from && !spare && idle > 2.5 && idle < 12) { const n = spots.find(s => s.next?.() && (!s.on || s.on())), p = n && world.spot(...dotOf(n)); if (n && n !== near && !(p && p[0] > .16 && p[0] < .84)) cam.yaw += turn(Math.atan2(n.at[0] - b.d, n.at[2] - b.z) - cam.yaw) * min(1, dt * 1.5); } } }
      zoom = min(1, zoom + dt * .55); const ease = zoom * zoom * (3 - 2 * zoom), back = (slim ? 18.5 : 15) * (.55 + .45 * ease), fx = sin(cam.yaw), fz = cos(cam.yaw);
      b.shown += (b.y - b.shown) * min(1, dt * 16); cam.up += ((zone?.[5] || 0) - cam.up) * min(1, dt * 3); cam.hy = cam.hy === undefined ? b.shown : cam.hy + (b.shown - cam.hy) * min(1, dt * 6);
      let to = [b.d - fx * back, cam.hy + (slim ? 11 : 8.4) * (.5 + .5 * ease), b.z - fz * back], at = [b.d + fx * 5, cam.hy + (slim ? 3 : 2.6) * (1.5 - .5 * ease) + cam.up, b.z + fz * 5];
      // Where it may not go, it stays closer and looks from higher up.
      if (o.keep) { const [x0, x1, z0, z1] = o.keep, part = (a, v, lo, hi) => v > hi ? (hi - a) / (v - a) : v < lo ? (a - lo) / (a - v) : 1, q = hold(min(part(b.d, to[0], x0, x1), part(b.z, to[2], z0, z1)), .3, 1); if (q < 1) to = [b.d + (to[0] - b.d) * q, to[1] + (1 - q) * 5, b.z + (to[2] - b.z) * q]; }
      // Over whatever is behind them, never inside it, and not up through the table.
      let low = 0; for (const s of all) if (there(s) && over(s, to[0], to[2], .6) && !(s.y0 && !s.r && to[1] < s.y0)) { const top = s.r ? s.y0 + s.h * 1.15 : s.y1; if (top < 20) low = max(low, top + 2.2); }
      // And high enough to see them over what's in between.
      const eye = b.shown + 1.6; for (const q of [.25, .4, .55, .7, .85]) { const x = b.d + (to[0] - b.d) * q, z = b.z + (to[2] - b.z) * q, y = eye + (to[1] - eye) * q; for (const s of all) if (there(s) && !s.slope && over(s, x, z, .3) && (s.y0 || 0) < y + 3) { const top = s.r ? s.y0 + s.h * 1.05 : s.y1; if (top > y && top < 20) low = max(low, min(to[1] + 9, eye + (top + .3 - eye) / q)); } }
      cam.low = (cam.low || 0) + (low - (cam.low || 0)) * min(1, dt * 5); if (to[1] < cam.low) { at[1] -= (cam.low - to[1]) * .4; to[1] = cam.low; }
      if (o.top) to[1] = min(to[1], o.top - 1);
      // Up a bit when what they're going to, or what's next, is high.
      const aimAt = goTo?.spot || (idle > 1.5 && spots.find(s => s.next?.() && (!s.on || s.on()))), high = aimAt && world.spot(...dotOf(aimAt)), peek = cam.peek || 0; cam.peek = hold(high && high[0] > 0 && high[0] < 1 && high[1] < .27 ? peek + dt * 9 : high && high[1] < .36 ? peek : peek - dt * 7, 0, 13); at[1] += cam.peek;
      if (focus) [to, at] = focus.map(p => [...p]);
      const k = cam.set ? min(1, dt * (focus ? 3.4 : 9)) : 1; cam.set = true; cam.x += (to[0] - cam.x) * k; cam.y += (to[1] - cam.y) * k; cam.z += (to[2] - cam.z) * k; cam.tx += (at[0] - cam.tx) * k; cam.ty += (at[1] - cam.ty) * k; cam.tz += (at[2] - cam.tz) * k;
      cam.wide = slim ? 1.36 : 1.12; const f = unit([cam.tx - cam.x, cam.ty - cam.y, cam.tz - cam.z]), r = unit(crossed([0, 1, 0], f)), u = crossed(f, r), h = Math.tan(cam.wide / 2), w = h * g.W / 600; cam.f = f; cam.r = r; cam.ray = (x, y) => unit(f.map((v, i) => v + r[i] * x * w + u[i] * y * h));
    }

    // A small white dot on everything with a button, hidden behind whatever is in front of it. Farther ones are fainter, and it goes when there's nothing left to do.
    function marks(t) {
      if (busy) return;
      for (const s of spots) {
        if (s.on && !s.on()) continue; const [x, y, z] = s.dot || [s.at[0], s.at[1] + 1, s.at[2]], v = unit([cam.x - x, cam.y - y, cam.z - z]), P = [x + v[0] * .5, y + v[1] * .5, z + v[2] * .5], far = (P[0] - cam.x) * cam.f[0] + (P[1] - cam.y) * cam.f[1] + (P[2] - cam.z) * cam.f[2]; if (far < 1.5) continue;
        const next = s.next?.(), here = s === near || goTo?.spot === s, clear = here ? 1 : next ? .95 : hold(1.5 - far / 30, .28, .85), size = far * Math.tan(cam.wide / 2) * (here ? .034 + sin(t * 7) * .004 : next ? .027 + sin(t * 4) * .004 : .02);
        const c = here ? hex('#ffa040') : s.story ? hex('#ffe48a') : [1, 1, 1]; world.dot(...P, size * 1.45, H.ink, clear * .8); for (const q of [.05, .1]) world.dot(...P.map((n, i) => n + v[i] * q), size * 1.05, c, clear);
      }
    }
    function show(k, t, dt) {
      o.draw(E, t, dt);
      for (const s of bags) E.add('bag' + s.white, stretch(place(s.x, s.y0, s.z, s.x * 3, 0, 0, s.r), s.h / s.r * (1 + s.sq)));
      for (const i of items) { E.add(i.kind, i.flat ? place(i.x, i.y + .2, i.z, i.yaw, i.y > (i.base || 0) + .05 ? i.roll : 0) : place(i.x, i.y + (i.lift ?? i.r), i.z, i.yaw, i.roll)); world.shadow(i.x, i.base || 0, i.z, i.r * 1.5, .6); }
      const u = under(b.d, b.z, b.y); if (!E.hide) { world.shadow(b.d, u.y, b.z, 1.5, .9 * hold(1 - (b.y - u.y) / 14, .25, 1)); world.mon(g.ready({ id: g.hero, ...S.HERO(g) }), b.d, b.shown + (b.ground ? abs(sin(b.step)) * .32 : 0), b.z, TALL, { flip: b.face > 0, squash: 1 + b.sq * .7, wide: 1 - b.sq * .5, lean: b.ground ? sin(b.step) * .05 : 0 }); }
      if (goTo && !goTo.spot) for (let i = 0; i < 10; i++) { const a = i / 10 * 2 * PI + t * 2; world.dot(goTo.x + cos(a) * .9, under(goTo.x, goTo.z, 40).y + .2, goTo.z + sin(a) * .9, .25, H.gold); }
      A.bits(dt); marks(t); world.draw(dt, [cam.x, cam.y, cam.z], [cam.tx, cam.ty, cam.tz], { wide: cam.wide, z: 0 });
      // What's in their hand, what's missing, and how to walk the first time.
      const key = bag.now(), it = key && bag.thing(key), s = !E.hide && world.spot(b.d, b.shown + 1, b.z), { c } = k, size = s && TALL / s[2] * 300 / Math.tan(cam.wide / 2);
      if (it && s && !busy && !E.gliding) { c.save(); c.translate(s[0] * g.W + b.face * size * .36, s[1] * 600); c.scale(b.face * size / 130, size / 130); it.draw(k, g, t); c.restore(); }
      if (need && s) { need.t -= dt; const x = s[0] * g.W, y = s[1] * 600 - size - 26 + sin(t * 30) * max(0, need.t - 1.4) * 8; c.globalAlpha = hold(need.t * 3, 0, 1); k.round('#262236', x - 35, y - 37, 70, 70, 18); k.round('#fff', x - 31, y - 33, 62, 62, 15); k.poly('#fff', [x - 9, y + 27], [x + 9, y + 27], [x, y + 41]); c.save(); c.translate(x, y - 2); c.globalAlpha *= .5; S.items[need.key].draw(k, g, 0); c.restore(); k.text('?', x + 20, y + 14, 30, '#e0483a', '#fff'); c.globalAlpha = 1; if (need.t <= 0) need = null; }
      if (!tapped && walked < 2.5 && !busy && t > 1 && o.hint) k.text(keyed ? 'Click a dot' : 'Tap a dot', g.W / 2, 440, 24);
      if (!busy) guide(k, t);
    }
    
    // The name over what they're walking to, or what to do next. When that's out of sight, an arrow at the side points to it, and a tap there goes.
    let arrow = null, tag = null;
    function guide(k, t) {
      const { c } = k, s = goTo?.spot || spots.find(s => s.next?.() && (!s.on || s.on())); arrow = tag = null; if (!s || s === near) return; const at = dotOf(s), p = world.spot(...at), seen = p && p[0] > .05 && p[0] < .95 && p[1] > .19 && p[1] < .9;
      if (seen) { if (goTo?.spot !== s && !o.names) return; c.font = '20px DotGothic16, monospace'; const w = c.measureText(full(s)).width + 18, x = hold(p[0] * g.W, w / 2 + 6, g.W - w / 2 - 6), y = max(150, p[1] * 600 - 34); k.round('rgba(24,28,48,.82)', x - w / 2, y - 15, w, 30, 9); k.text(full(s), x, y + 1, 20, '#fff', ''); tag = { x, y, w, s, at: [p[0] * g.W, p[1] * 600] }; return; }
      if (goTo) return; const dx = at[0] - cam.x, dz = at[2] - cam.z, side = dx * cam.r[0] + dz * cam.r[2] > 0 ? 1 : -1, x = side > 0 ? g.W - 30 - sin(t * 5) * 4 : 30 + sin(t * 5) * 4, y = 330; arrow = { x, y, s }; k.oval('#262236', x, y, 25, 25); k.oval('#f0882c', x, y, 21, 21); k.poly('#fff', [x - side * 7, y - 11], [x + side * 11, y], [x - side * 7, y + 11]);
    }
    // What's happening right now, with what they can do about it. When nothing is and they've stood still for a while, it's what to do next.
    const side = M.make('div', { className: 'happens', hidden: true });
    const later = () => { shutUntil = clock + 45; }, aimed = { on: () => false, get text() { return o.aim(); }, choices: [['Go', () => head({ spot: spots.find(s => s.next?.() && (!s.on || s.on())) }), true], ['Later', later]] };
    aimed.on = () => idle > 7 && clock > shutUntil && !!o.aim() && spots.some(s => s.next?.() && (!s.on || s.on()));
    const events = [...(o.events?.(E) || []), aimed];
    function happens(dt) {
      clock += dt; const now = busy || goTo || leap ? null : events.find(e => e.on()) || null, key = now && `${events.indexOf(now)}${now.text}`; if (key === card) return; const was = card; card = key; side.hidden = !now; if (!now) return;
      const pic = now.draw && M.make('canvas', { width: 88, height: 88 }); if (pic) { const c = pic.getContext('2d'); c.translate(44, 44); c.scale(1.35, 1.35); now.draw(bag.pen(c)); }
      side.replaceChildren(...(pic ? [pic] : []), M.make('p', { textContent: now.text }), M.make('div', {}, ...now.choices.map(([label, run, strong]) => { const e = M.make('button', { type: 'button', className: strong ? 'strong' : '', textContent: label }); e.addEventListener('pointerdown', v => v.stopPropagation()); e.addEventListener('click', () => { if (busy) return; M.sound('tap'); idle = 0; run(); }); return e; }))); side.classList.toggle('loud', !!now.draw); side.style.animation = 'none'; void side.offsetWidth; side.style.animation = ''; if (now !== aimed && was !== key) M.sound('flip');
    }
    E.head = head; E.go = name => head({ spot: spots.find(s => s.name === name && (!s.on || s.on())) });
    if (tasks) bag.el.after(tasks); bag.el.after(side); o.build(world, E.W, R); const spots = E.spots = o.spots(E); bag.draw(); label(); goals();
    g.stage((k, t, dt) => {
      if (dt > 0) for (let left = dt; left > .0001; left -= .017) { const d = min(.017, left); o.step?.(E, d); move(d); roll(d); }
      const was = near, name = near?.name; near = busy ? null : spots.filter(s => (!s.on || s.on()) && abs(b.y - s.at[1]) < 2.8 && hypot(b.d - s.at[0], b.z - s.at[2]) < s.r).sort((p, q) => hypot(b.d - p.at[0], b.z - p.at[2]) - hypot(b.d - q.at[0], b.z - q.at[2]))[0] || null; if (was !== near || near && near.name !== word(useB).textContent) label();
      bag.tick(dt); if (!busy) g.live(dt); if (told > 0 && !busy && (told -= dt) <= 0) g.goal(''); if (idle > 14) { idle = 0; goals(); }
      happens(dt); tasks?.classList.toggle('on', told > 0 && !busy); look(dt); show(k, t, dt);
    }, hands);
    S.course.now = { kind: o.kind, g, b, pad, cam, world, items, SPOTS: spots, T, use, bag, under, jump: E.leap, head, tap, picked, get arrow() { return arrow; }, get goTo() { return goTo; }, get leap() { return leap; }, get near() { return near; }, get busy() { return busy; } };
    return E;
  }
  S.small = { pockets, style, H, kit, made, slab, unit, crossed, stretch, ZERO, STEP, TALL, explore };
})();
