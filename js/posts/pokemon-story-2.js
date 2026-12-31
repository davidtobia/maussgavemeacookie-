/* Story, chapter 2: out of the office. This file has what the whole chapter shares, the room with the broken window,
   and the rope. The floors are in pokemon-story-3.js, and the roof and the getaways in pokemon-story-4.js. */
(() => {
  const S = PokemonStory, M = PokemonMinis, { make, button, dialog, toast, any, art, nameOf } = M;
  const { HERO } = S;
  S.chapter({ n: 2, name: 'Chapter 2', ready(g, key) {
    g.flag('blast', 'ironed', 'dressed', 'fitted');
    if (key === 'escape') { g.unflag('rope', 'lighter', 'clips', 'strong', 'stole', 'lit', 'mfire', 'mwater', 'mice', 'mspark', 'mmind', 'hid', 'knows'); ['rope', 'clips', 'lighter', 'scissors'].forEach(k => g.num('b' + k, 0)); ['want', 'hits', 'look'].forEach(n => g.num(n, 0)); }
    else { g.flag('rope', 'clips'); g.num('bclips', 1); }
    if (key === 'floors' || key === 'escape') { g.num('lv', 4); g.unflag('goup', 'godown', 'seen'); S.fresh(); }
  } });
  S.lines({
    'room.start': 'Alone in the room. Someone will have heard that', 'room.window': 'Looking out of the broken window', 'room.desk': 'Searching the desk', 'room.shelf': 'Looking at the books', 'room.learned': 'After learning a new move', 'room.fire': 'Looking at the full wastebasket', 'room.lit': 'The fire is burning', 'room.closet': 'Looking in the closet', 'room.rope': 'The rope is ready', 'room.door': 'Listening at the door',
    'rope.down': 'Starting down the rope', 'rope.up': 'Starting up the rope', 'rope.cops': 'The police shout through a window', 'alley.start': 'Landing in the alley behind the tower'
  });

  /* ---------- skills ---------- */
  const SKILLS = { ka: 'Agility', ki: 'Intellect', ks: 'Strength', kf: 'Focus', kh: 'Stealth' };
  const train = (g, k, n = 1) => { const now = Math.min(9, g.num(k) + n); g.num(k, now); M.sound('coin'); return g.flash(`${SKILLS[k]} +${n}`); };

  /* ---------- moves ---------- */
  const KINDS = {
    fire: { name: 'Fire', color: '#ff8038', note: 'Spreads to people close by. The smoke blocks their view.' }, water: { name: 'Water', color: '#4aa4f8', note: 'Soaks everyone close by and slows them down.' }, ice: { name: 'Ice', color: '#8ce8f0', note: 'Freezes someone, and anyone wet beside them.' },
    spark: { name: 'Electric', color: '#ffe048', note: 'Jumps from person to person. Much stronger if they\u2019re wet.' }, mind: { name: 'Mystery', color: '#e878d8', note: 'Confuses someone so they turn on the others.' }, force: { name: 'Force', color: '#f0e8d0', note: 'Hits one person hard.' }
  };
  const OWN = ['force', 'force', 'force', 'mind', 'force', 'force', 'mind', 'mind', 'force', 'fire', 'water', 'force', 'spark', 'mind', 'ice', 'fire', 'mind', 'mind'];
  const own = id => OWN[POKEMON[id - 1][3][0]];
  const moves = g => [...new Set([own(g.hero), ...Object.keys(KINDS).filter(k => g.has('m' + k) || g.has('g' + k))])];
  // The row of moves along the bottom. .now is the one to use.
  function bar(g, extra = []) {
    const list = moves(g), b = { now: list[0] };
    const draw = () => el.replaceChildren(...list.map(k => { const x = button(KINDS[k].name, 'move', () => { b.now = k; M.sound('tap'); draw(); }); x.style.setProperty('--k', KINDS[k].color); x.setAttribute('aria-pressed', b.now === k); return x; }), ...extra);
    const el = g.panel();
    el.className = 'moves-bar';
    draw();
    b.el = el;
    // After learning something new.
    b.redo = () => { moves(g).forEach(k => { if (!list.includes(k)) list.push(k); }); draw(); };
    return b;
  }
  // Use a move on someone. foes: { x, y, hp } and timers. near: how far it reaches. Gives back the lines to draw between people.
  function strike(kind, foe, foes, near, more = 0) {
    near *= 1 + more * .15; foe.hp -= more * .7;
    const alive = foes.filter(f => f.hp > 0), far = (a, b) => Math.hypot(a.x - b.x, a.y - b.y), round = d => alive.filter(f => f !== foe && far(f, foe) < d), links = [];
    if (kind === 'fire') { foe.hp -= 1; foe.blind = 4; round(near).forEach(f => { f.burn = .7; }); }
    if (kind === 'water') [foe, ...round(near)].forEach(f => { f.wet = 10; f.slow = 3; });
    if (kind === 'ice') [foe, ...(foe.wet > 0 ? round(near).filter(f => f.wet > 0) : [])].forEach(f => { f.cold = 5; });
    if (kind === 'spark') {
      const hit = [foe], reach = f => near * (f.wet > 0 ? 1.7 : .9), most = foe.wet > 0 ? 7 : 2;
      for (let i = 0; i < hit.length && hit.length < most + 1; i++) alive.filter(f => !hit.includes(f) && far(f, hit[i]) < reach(hit[i])).sort((a, b) => far(a, hit[i]) - far(b, hit[i])).slice(0, 2).forEach(f => { if (hit.length < most + 1) { hit.push(f); links.push([hit[i], f]); } });
      hit.forEach(f => { f.hp -= f.wet > 0 ? 3 : 1; f.slow = 1.5; });
    }
    if (kind === 'mind') { foe.mad = 5; foe.next = .7; }
    if (kind === 'force') { foe.hp -= 2; foe.slow = 1; }
    return links;
  }
  // Time passing for everyone who's been hit. Gives back the lines to draw.
  function carry(foes, near, dt) {
    const links = [];
    foes.forEach(f => {
      if (f.hp <= 0) return;
      ['blind', 'wet', 'slow', 'cold', 'mad'].forEach(k => { if (f[k] > 0) f[k] -= dt; });
      if (f.burn > 0 && (f.burn -= dt) <= 0) { f.hp -= 1; f.blind = 4; }
      if (f.mad > 0 && (f.next -= dt) < 0) { f.next = 1; const o = foes.filter(o => o !== f && o.hp > 0).sort((a, b) => Math.hypot(a.x - f.x, a.y - f.y) - Math.hypot(b.x - f.x, b.y - f.y))[0]; if (o && Math.hypot(o.x - f.x, o.y - f.y) < near * 1.8) { o.hp -= 1; links.push([f, o]); } if (f.mad <= 1) f.hp = 0; }
    });
    return links;
  }
  const can = f => !(f.blind > 0 || f.cold > 0 || f.mad > 0);

  // A move on its way from one place to another. q runs from 0 to 1.
  function shot(k, kind, x0, y0, x1, y1, q, t) {
    const { c } = k, col = KINDS[kind].color, x = x0 + (x1 - x0) * q, y = y0 + (y1 - y0) * q, a = Math.atan2(y1 - y0, x1 - x0);
    c.save();
    if (kind === 'spark') { c.globalAlpha = 1 - q * .6; for (const [w, color] of [[9, col], [3, '#fff']]) { const pts = [[x0, y0]]; for (let i = 1; i < 6; i++) pts.push([x0 + (x1 - x0) * i / 6 + Math.sin(i * 7 + Math.floor(t * 30)) * 14, y0 + (y1 - y0) * i / 6 + Math.cos(i * 5 + Math.floor(t * 30)) * 14]); pts.push([x1, y1]); k.line(color, w, ...pts); } }
    else if (kind === 'mind') { for (let i = 0; i < 3; i++) { c.strokeStyle = col; c.globalAlpha = 1 - i * .28; c.lineWidth = 5; c.beginPath(); c.arc(x - Math.cos(a) * i * 20, y - Math.sin(a) * i * 20, 13 + i * 5 + Math.sin(t * 20) * 2, 0, 7); c.stroke(); } }
    else for (let i = 0; i < 7; i++) { const b = Math.max(0, q - i * .06), X = x0 + (x1 - x0) * b, Y = y0 + (y1 - y0) * b + Math.sin(i * 3 + t * 20) * 4, s = 17 - i * 2; c.globalAlpha = 1 - i * .12; if (kind === 'ice') { c.save(); c.translate(X, Y); c.rotate(a + i); k.poly(i ? col : '#fff', [-s, 0], [0, -s * .5], [s, 0], [0, s * .5]); c.restore(); } else { k.oval(kind === 'fire' ? ['#fff0a0', '#ffc040', '#ff8038', '#e84828'][Math.min(3, i)] : i ? col : '#fff', X, Y, s, s); } }
    c.restore();
  }
  // What's happening to someone, drawn over them.
  function marks(k, f, x, y, size, t) {
    const { c } = k;
    if (f.wet > 0) for (let i = 0; i < 4; i++) { const q = (t * 1.3 + i * .27) % 1; k.oval('rgba(90,170,255,.9)', x + Math.sin(i * 9) * size * .3, y - size * (.85 - q * .8), 3, 5); }
    if (f.blind > 0) for (let i = 0; i < 5; i++) k.oval(`rgba(70,70,82,${Math.min(.75, f.blind * .3)})`, x + Math.sin(i * 4 + t) * size * .3, y - size * (.45 + i * .1) - Math.sin(t * 2 + i) * 6, size * .25, size * .2);
    if (f.cold > 0) { c.save(); c.globalAlpha = Math.min(.8, f.cold); k.round('#a8ecf8', x - size * .36, y - size * 1.02, size * .72, size * 1.04, 8); k.poly('rgba(255,255,255,.8)', [x - size * .28, y - size * .9], [x - size * .1, y - size * .9], [x - size * .3, y - size * .4]); c.restore(); }
    if (f.mad > 0) for (let i = 0; i < 3; i++) { const a = t * 5 + i * 2.1; k.text('?', x + Math.cos(a) * size * .34, y - size * 1.05 + Math.sin(a) * 7, 20, '#ff9cf0'); }
  }

  /* ---------- people ---------- */
  // Someone who isn't a Pokemon, with their feet at x, y. kind: 'cop', 'worker' or 'salary'.
  const SKIN = ['#f2c9a0', '#e0ac7c', '#c98d5e', '#a06a42'], HAIR = ['#26222a', '#3a2a22', '#4a4a52'];
  function person(k, x, y, size, { kind = 'worker', flip, walk = 0, arm = 0, who = 0, turn = 0, back = false, only = false } = {}) {
    const { c } = k, s = size / 100, skin = SKIN[who % 4], coat = { cop: '#2c4a86', worker: '#eef0ee', salary: '#33363f' }[kind], legs = { cop: '#1f2f56', worker: '#4a5060', salary: '#282a32' }[kind], ink = '#22222b', step = Math.sin(walk * 10) * (walk ? 1 : 0);
    c.save();
    c.translate(x, y); c.rotate(turn); c.scale(flip ? -s : s, s);
    c.lineJoin = 'round';
    const shape = (color, path) => { c.beginPath(); path(); c.closePath(); c.lineWidth = 3.4; c.strokeStyle = ink; c.stroke(); c.fillStyle = color; c.fill(); };
    if (!only) { [[-9, step], [9, -step]].forEach(([lx, q]) => { shape(legs, () => c.roundRect(lx - 6, -32 - Math.max(0, q) * 5, 12, 28, 3)); shape('#1a1a20', () => c.ellipse(lx + 2, -3 - Math.max(0, q) * 6, 9, 4, 0, 0, 7)); }); }
    shape(coat, () => { c.moveTo(-17, -60); c.quadraticCurveTo(0, -67, 17, -60); c.lineTo(19, -28); c.lineTo(-19, -28); });
    if (kind === 'cop') { k.box('#1a1a20', -19, -34, 38, 6); k.box('#e8c040', -4, -34, 8, 6); k.poly('#f0c840', [8, -54], [13, -51], [10, -45], [6, -47]); }
    if (kind !== 'cop' && !back) { k.poly('#fff', [-6, -63], [6, -63], [0, -46]); k.poly(kind === 'salary' ? '#a83040' : '#3868b0', [-3, -61], [3, -61], [4, -42], [0, -37], [-4, -42]); }
    [[-19, -step * .5 - .15], [19, arm ? -arm : step * .5 + .15]].forEach(([ax, q]) => { c.save(); c.translate(ax * .9, -57); c.rotate(q * (ax > 0 ? 1 : 1)); shape(coat, () => c.roundRect(-5, 0, 10, 25, 4)); shape(skin, () => c.arc(0, 28, 5, 0, 7)); c.restore(); });
    shape(skin, () => c.ellipse(0, -80, 16, 17, 0, 0, 7));
    const hair = HAIR[(who >> 2) % 3];
    k.fill(hair, () => { c.moveTo(-17, -78); c.quadraticCurveTo(-19, -99, 0, -99); c.quadraticCurveTo(19, -99, 17, back ? -68 : -80); if (back) c.lineTo(-17, -68); else { c.quadraticCurveTo(10, -90, -4, -89); c.quadraticCurveTo(-13, -88, -17, -78); } });
    if (!back) { k.oval(ink, 4, -79, 2.1, 3); k.oval(ink, 12, -79, 2, 3); k.line(ink, 2, [5, -70], [11, -70]); if (kind === 'salary') { c.strokeStyle = ink; c.lineWidth = 1.8; c.strokeRect(-1, -84, 9, 9); c.strokeRect(9, -84, 7, 9); } }
    if (kind === 'cop') { shape('#2c4a86', () => { c.moveTo(-18, -88); c.quadraticCurveTo(-20, -104, 0, -104); c.quadraticCurveTo(20, -104, 18, -88); }); if (!back) shape('#1a1a20', () => c.ellipse(6, -88, 16, 4, .05, 0, 7)); k.oval('#f0c840', 3, -96, 4, 4); }
    c.restore();
  }
  const DOGS = [58, 59, 67, 57, 17], dogs = g => DOGS.map(id => id === g.hero ? 58 : id), dog = (g, i) => { const list = DOGS.filter(id => id !== g.hero); return { id: list[i % list.length], outfit: 'bomber', color: 'blue', hat: 'cap', hatColor: 'blue' }; };

  // Hearts beside the goal.
  // Three more each time the same part is tried again.
  const tries = {};
  function hearts(g, n) {
    n = Math.min(12, n + 3 + (tries[g.story.now] || 0) * 3);
    const el = make('span', { className: 'hearts' }), h = { n, most: n, safe: 0, draw() { el.textContent = '\u2665'.repeat(Math.max(0, h.n)) + '\u2661'.repeat(Math.max(0, h.most - h.n)); }, hit() { if (h.safe > 0 || h.n <= 0) return false; h.n--; h.safe = 2; g.num('hits', g.num('hits') + 1); h.draw(); M.sound('bad'); return true; } };
    h.draw();
    g.tools = [el];
    return h;
  }
  // Out of hearts: the same scene again, or the menu.
  const over = (g, scene) => { tries[scene] = (tries[scene] || 0) + 1; const skip = g.skip || S.scenes[scene].skip, card = make('div', { className: 'race-card' }, make('h2', { textContent: 'You got caught' }), button('Try again', 'main-button', () => g.go(scene)), ...(skip ? [button('Skip this part', 'wide-button', () => { card.remove(); skip(g); })] : []), button('Menu', 'plain wide', g.menu)); g.layer.append(card); M.sound('lose'); };
  const wanted = (g, n = 1) => { g.num('want', Math.min(5, g.num('want') + n)); };
  const stars = g => make('span', { className: 'stars', textContent: `Wanted ${'\u2605'.repeat(g.num('want'))}${'\u2606'.repeat(5 - g.num('want'))}` });
  // What there is to wear and what you know, from a button beside the goal.
  function pack(g) {
    return button('Skills', 'small-button', () => {
      const have = [['rope', 'Rope'], ['clips', 'Paper clips'], ['lighter', 'Lighter']].filter(([f]) => g.has(f)).map(([, n]) => n);
      const d = dialog('Skills', ...Object.entries(SKILLS).map(([k, n]) => make('div', { className: 'skill' }, make('span', { textContent: n }), make('b', { textContent: '\u25a0'.repeat(g.num(k)) || '\u2013' }))),
        make('h3', { textContent: 'Moves' }), ...moves(g).map(k => make('p', { className: 'small', textContent: `${KINDS[k].name}: ${KINDS[k].note}` })), make('h3', { textContent: 'Items' }), make('p', { className: 'small', textContent: have.join(', ') || 'None' }), button('Close', 'main-button', () => d.close()));
    });
  }
  // How they're dressed now, disguise and all. The number is where it is in this list.
  const LOOKS = [null, { name: 'Suit and glasses', outfit: 'pinstripe', color: 'black', extra: 'round' }, { name: 'Overalls and cap', outfit: 'overalls', color: 'blue', hat: 'cap', hatColor: 'blue' }, { name: 'Raincoat', outfit: 'raincoat', color: 'yellow' }, { name: 'Jacket and shades', outfit: 'bomber', color: 'blue', extra: 'shades', hat: 'cap', hatColor: 'blue' }];
  const wear = g => { const l = LOOKS[g.num('look')]; if (!l) return HERO(g); const { name, ...w } = l; return w; };
  Object.assign(S, { SKILLS, train, KINDS, own, moves, bar, strike, carry, can, shot, marks, person, dog, dogs, hearts, over, wanted, stars, pack, LOOKS, wear });

  // Pick something to wear. Resolves to its number in LOOKS.
  S.dressUp = g => new Promise(done => {
    let n = g.num('look') || 1;
    const show = make('canvas', { width: 540, height: 540 }), names = make('strong', {}), step = by => { n = (n - 1 + by + LOOKS.length - 1) % (LOOKS.length - 1) + 1; draw(); M.sound('tap'); };
    const draw = async () => { const { name, ...w } = LOOKS[n], now = n, look = await g.look({ id: g.hero, ...w }); names.textContent = name; if (now !== n || !look) return; const c = show.getContext('2d'); c.clearRect(0, 0, 540, 540); c.drawImage(look.art, 0, 0, 540, 540); };
    const card = make('div', { className: 'race-card dress-up' }, make('h2', { textContent: 'Put on a disguise' }), show, make('div', { className: 'counter' }, button('\u25c0', 'small-button square', () => step(-1)), names, button('\u25b6', 'small-button square', () => step(1))), button('Wear it', 'main-button', () => { card.remove(); g.num('look', n); M.sound('good'); done(n); }));
    draw();
    g.layer.append(card);
  });

  /* ---------- the room ---------- */
  const ROOM = 1560;
  function office(k, w) {
    const { c } = k;
    k.wash(0, 430, '#8fb8e4', '#dce8f0'); S.towers(k, -30, 620, 430, 250); k.box('rgba(200,226,246,.25)', 0, 0, 620, 430);
    for (let x = 0; x < 620; x += 206) k.box('#3a4152', x, 0, 14, 430); k.box('#3a4152', 0, 0, 620, 18); k.box('#4a5266', 0, 424, 620, 18);
    S.hole(k, 310, 210);
    // The wall with everything along it.
    k.box('#c9c2b4', 612, 0, w - 612, 442); k.box('#b3ab9a', 612, 330, w - 612, 112); k.box('#8f8676', 612, 326, w - 612, 7); k.box('#8f8676', 612, 430, w - 612, 12); k.box('#3a4152', 606, 0, 16, 442);
    k.wash(442, 600, '#7a3f3a', '#5c2d2c'); for (let x = 0; x < w; x += 80) k.box('rgba(255,255,255,.04)', x, 442, 40, 160);
    for (let i = 0; i < 26; i++) { const x = 170 + k.r() * 290, y = 460 + k.r() * 120, s = 4 + k.r() * 12; k.poly('rgba(220,240,252,.8)', [x, y], [x + s, y - s * .7], [x + s * 1.3, y + s * .3]); }
    // Desk, with a screen and papers.
    k.round('#6b4a30', 660, 372, 230, 22, 5); k.box('#5a3d28', 674, 394, 74, 90); k.box('#5a3d28', 802, 394, 74, 90); for (const x of [680, 808]) for (const y of [402, 442]) { k.box('#72513a', x, y, 62, 34); k.oval('#d8b860', x + 31, y + 17, 5, 4); } k.round('#1c202a', 726, 296, 96, 64, 5); k.box('#2f5f94', 733, 303, 82, 50); k.line('#7ff0a0', 3, [738, 342], [752, 330], [764, 336], [780, 316], [796, 322], [810, 308]); k.box('#1c202a', 768, 360, 12, 12); k.box('#f4f4ee', 842, 364, 34, 8);
    // Shelves of books.
    k.box('#5a3d28', 940, 110, 190, 376); for (let r = 0; r < 4; r++) { k.box('#3c281a', 952, 124 + r * 90, 166, 76); let x = 954; while (x < 1106) { const b = 9 + k.r() * 13, h = 48 + k.r() * 24; k.box(['#b84a3c', '#3f74cc', '#38a060', '#d8a030', '#8453b8', '#e6d3ac', '#48b0c0'][Math.floor(k.r() * 7)], x, 200 + r * 90 - h, b, h); k.box('rgba(255,255,255,.35)', x + 2, 200 + r * 90 - h + 8, b - 4, 4); x += b + 1.5; } }
    // The wastebasket, full of paper.
    k.poly('#7d8792', [1180, 414], [1240, 414], [1232, 486], [1188, 486]); for (let i = 0; i < 6; i++) k.line('rgba(40,46,56,.5)', 2, [1184 + i * 10, 416], [1190 + i * 8, 484]); for (let i = 0; i < 7; i++) k.oval(i % 2 ? '#fff' : '#e4e4dc', 1186 + i * 8, 408 - (i % 3) * 8, 11, 10);
    k.round('#e8e2cf', 1172, 210, 76, 100, 3); k.box('#c23b3b', 1180, 218, 60, 24); k.sign('売上', 'Sales are up 12%', 1210, 231, 17); k.text('+12%', 1210, 268, 20, '#38a060', ''); S.calendar(k, 626, 176, .56, ['12月', '31', '木曜日', 'Thursday, December 31']); k.line('#38a060', 3, [1182, 300], [1198, 290], [1212, 294], [1238, 276]);
    // The closet.
    k.box('#4a3322', 1290, 130, 130, 356); k.box('#6b4a30', 1298, 138, 55, 342); k.box('#6b4a30', 1357, 138, 55, 342); k.oval('#d8b860', 1346, 320, 4, 9); k.oval('#d8b860', 1364, 320, 4, 9);
    // The door.
    k.box('#3f2c1e', 1448, 130, 104, 356); k.box('#83603f', 1456, 138, 88, 348); k.box('#74543a', 1466, 156, 68, 130); k.oval('#e8c860', 1530, 330, 7, 7);
  }
  S.scene('escape', { chapter: 2, step: 20, name: 'The broken window', async run(g) {
    let fire = g.has('lit') ? 1 : 0, noise = 0;
    const status = () => { g.goal(''); g.tools = [stars(g), pack(g)]; };
    status();
    const place = g.walk({ wide: ROOM, start: 420, wear: () => wear(g), back: { name: 'escape', paint: office }, floor: 545,
      draw(k, t, dt) {
        for (let i = 0; i < 5; i++) { const q = (t * .5 + i * .21) % 1; k.line(`rgba(255,255,255,${.4 * (1 - q)})`, 3, [180 + q * 260, 130 + i * 40], [230 + q * 260, 126 + i * 40]); }
        if (fire) S.flames(k, 1210, 412, 74, t);
        if (g.has('rope')) { k.line('#c8a468', 8, [690, 486], [560, 500], [420, 470], [330, 330]); }
        // Someone outside the door, sooner the more they want you.
        noise += dt; const near = Math.max(0, Math.sin(noise * .9)); if (g.num('want') > 1) k.box(`rgba(20,20,30,${near * .5})`, 1462, 480, 40, 6);
      },
      hint: () => g.has('rope') ? 'I can climb out of the window with the rope, or go out the door.' : 'The curtains in the closet could make a rope. Or I could go out the door.',
      things: () => [{ x: 310, y: 60, box: [186, 70, 446, 352], exit: true, next: g.has('rope'), label: 'Window', run: win }, { x: 775, y: 230, box: [660, 292, 890, 486], label: g.has('clips') ? 'Desk' : 'Search the desk', run: desk }, { x: 1035, y: 56, box: [940, 110, 1130, 486], label: 'Books', run: books }, { x: 1210, y: 330, box: [1174, 390, 1246, 488], label: g.has('lit') ? 'Fire' : 'Wastebasket', run: basket }, { x: 1355, y: 70, box: [1290, 130, 1420, 486], next: !g.has('rope'), label: 'Closet', run: closet }, { x: 1500, y: 70, box: [1450, 132, 1550, 486], exit: true, label: 'Door', run: door }] });
    g.useRope = () => place.busy(win);
    g.lightIt = () => { if (!g.has('lit') && Math.abs(place.x - 1210) < 90) place.busy(basket); };
    async function win() {
      g.num('lv', 4);
      await g.say('room.window', g.hero);
      if (!g.has('rope')) return g.flash('You need a rope.');
      const to = await g.ask('', [['up', 'Climb up to the roof'], ['down', 'Climb down to the street'], ['no', 'Stay here']]);
      if (to !== 'no') g.go(to);
    }
    async function desk() {
      if (g.has('clips')) return g.flash('Empty.');
      await g.say('room.desk', g.hero);
      g.flag('clips', 'lighter');
      g.carry('clips'); g.carry('lighter');
      M.sound('coin');
      await g.flash('You found paper clips and a lighter');
      if (await g.ask('Cash, \u00a53,000', [['take', 'Take it'], ['leave', 'Leave it']]) === 'take') { g.pay(-3000); g.flag('stole'); M.sound('coin'); }
    }
    async function books() {
      const know = Object.keys(KINDS).filter(k => g.has('m' + k)).length;
      if (know >= 2) return g.flash('There\u2019s only time for two books.');
      await g.say('room.shelf', g.hero);
      const mine = moves(g), pick = await g.ask('Learn a move', [...Object.keys(KINDS).filter(k => k !== 'force' && !mine.includes(k)).map(k => [k, KINDS[k].name]), ['no', 'Not now']]);
      if (pick === 'no') return;
      await study(g, pick);
      g.flag('m' + pick);
      wanted(g, know ? 1 : 0);
      status();
      await train(g, 'ki');
      await g.say('room.learned', g.hero);
    }
    async function basket() {
      if (g.has('lit')) return;
      await g.say('room.fire', g.hero);
      if (!g.has('lighter') && own(g.hero) !== 'fire' && !g.has('mfire')) return g.flash('You need something to light it with.');
      if (await g.ask('It will set off the alarm, and bring some of them here.', [['yes', 'Light a fire'], ['no', 'Leave it']]) !== 'yes') return;
      await kindle(g);
      fire = 1;
      g.flag('lit');
      wanted(g);
      status();
      await train(g, 'kf');
      await g.say('room.lit', g.hero);
    }
    async function closet() {
      await g.say('room.closet', g.hero);
      const what = await g.ask('', [...(g.has('rope') ? [] : [['rope', 'Tie the curtains into a rope']]), ['wear', 'Put on a disguise'], ['no', 'Close it']]);
      if (what === 'wear') { const first = !g.num('look'); await S.dressUp(g); if (first) await train(g, 'kh'); }
      if (what === 'rope') { const good = await knots(g); g.flag('rope'); g.carry('rope'); if (good || g.num('bscissors')) g.flag('strong'); await train(g, 'ks'); await g.say('room.rope', g.hero); }
    }
    async function door() { await g.say('room.door', g.hero); if (await g.ask('', [['go', 'Go out the door'], ['no', 'Stay here']]) === 'go') { g.num('lv', 4); S.fresh(); g.go('floors'); } }
    if (!g.has('knows')) await place.busy(async () => { await g.wait(500); await g.say('room.start', g.hero); g.flag('knows'); });
  } });
  S.flames = (k, x, y, size, t) => { const { c } = k; k.glow(x, y - size * .4, size * 1.5, '255,150,60', .35 + Math.sin(t * 13) * .05); [['#e84828', 1], ['#ff8838', .74], ['#ffd050', .46]].forEach(([color, s], j) => k.fill(color, () => { const w = size * .5 * s, h = size * s; c.moveTo(x - w, y); for (let i = 0; i <= 4; i++) { const q = i / 4, X = x - w + q * w * 2; c.quadraticCurveTo(X - w * .25, y - h * (.5 + Math.sin(q * 3.14) * .5) * (1 + Math.sin(t * 11 + i * 2 + j) * .14), X, y - h * .2 * Math.sin(q * 3.14)); } })); for (let i = 0; i < 5; i++) { const q = (t * .45 + i * .2) % 1; k.oval(`rgba(80,80,90,${.35 * (1 - q)})`, x + Math.sin(i * 3 + t) * 16, y - size - q * 170, 14 + q * 34, 12 + q * 28); } };

  // Four marks in a book light up. Repeat them.
  function study(g, kind) {
    return new Promise(done => {
      const hint = g.panel(make('p', { textContent: 'Watch, then tap them in the same order.' })), back = g.hold(), col = KINDS[kind].color;
      hint.classList.add('low');
      let order = [], at = 0, lit = -1, off = 0, watching = true, round = 0;
      const spots = () => { const m = g.W / 2, s = Math.min(g.W * .21, 105); return [[m - s, 190], [m + s, 190], [m - s, 360], [m + s, 360]]; };
      async function show() { watching = true; hint.firstChild.textContent = 'Watch'; at = 0; await g.wait(650); for (const i of order) { lit = i; M.sound('tick'); await g.wait(420); lit = -1; await g.wait(170); } watching = false; hint.firstChild.textContent = 'Now you'; }
      const next = () => { round++; order = Array.from({ length: 3 + round }, () => Math.floor(Math.random() * 4)); show(); };
      g.stage((k, t, dt) => {
        const { c } = k, v = g.W, m = v / 2, w = Math.min(v * .47, 250);
        if (off > 0 && (off -= dt) <= 0 && !watching) lit = -1;
        k.wash(0, 600, '#5a3d28', '#3c281a');
        k.round('#8c3030', m - w - 10, 70, w * 2 + 20, 424, 10); [-1, 1].forEach(s => { k.fill('#f8f2e0', () => { c.moveTo(m, 92); c.quadraticCurveTo(m + s * w * .5, 66, m + s * w, 86); c.lineTo(m + s * w, 478); c.quadraticCurveTo(m + s * w * .5, 458, m, 482); }); }); k.box('rgba(80,60,40,.25)', m - 3, 92, 6, 390);
        spots().forEach(([x, y], i) => { const on = lit === i; k.oval(on ? col : '#e6dcc2', x, y, 62, 62); if (on) k.glow(x, y, 110, '255,255,255', .7); c.strokeStyle = '#30303c'; c.lineWidth = 5; c.beginPath(); if (i === 0) c.arc(x, y, 26, 0, 7); if (i === 1) c.rect(x - 24, y - 24, 48, 48); if (i === 2) { c.moveTo(x, y - 30); c.lineTo(x + 30, y + 22); c.lineTo(x - 30, y + 22); c.closePath(); } if (i === 3) { c.moveTo(x - 24, y - 24); c.lineTo(x + 24, y + 24); c.moveTo(x + 24, y - 24); c.lineTo(x - 24, y + 24); } c.stroke(); });
      }, { down(x, y) {
        if (watching) return;
        const i = spots().findIndex(([a, b]) => Math.hypot(a - x, b - y) < 74);
        if (i < 0) return;
        lit = i; off = .25;
        if (order[at] !== i) { M.sound('bad'); hint.firstChild.textContent = 'Not that one. Watch again.'; watching = true; g.wait(800).then(() => { lit = -1; show(); }); return; }
        M.sound('tick');
        if (++at === order.length) { M.sound('good'); watching = true; if (round === 2) g.wait(600).then(() => { hint.remove(); back(); done(); }); else g.wait(700).then(next); }
      } });
      next();
    });
  }
  S.study = study;

  // Tap when the ring fits, three times. True when at least two were close.
  function knots(g) {
    return new Promise(done => {
      const hint = g.panel(make('p', { textContent: 'Tap when the ring fits the knot.' })), back = g.hold(), tied = [];
      hint.classList.add('low');
      let size = 1, said = '', gone = 0;
      g.stage((k, t, dt) => {
        const v = g.W, m = v / 2, d = Math.min(v * .29, 170), n = tied.length;
        k.wash(0, 600, '#4a3322', '#2e2018'); for (let x = 0; x < v; x += 60) k.box('rgba(255,255,255,.03)', x, 0, 30, 600);
        k.line('#8c3a44', 44, [0, 260], [m - d, 270], [m, 260], [m + d, 270], [v, 260]); k.line('#b04c58', 26, [0, 256], [m - d, 266], [m, 256], [m + d, 266], [v, 256]); for (let x = 0; x < v; x += 26) k.line('rgba(60,20,28,.4)', 3, [x, 244], [x + 12, 276]);
        [m - d, m, m + d].forEach((x, i) => { if (i < n) { k.oval('#8c3a44', x, 266, 40, 36); k.oval('#b85664', x - 4, 260, 30, 25); k.line('#7a303a', 6, [x - 22, 248], [x + 18, 280]); k.line('#7a303a', 6, [x - 16, 282], [x + 22, 252]); } else if (i === n) { k.c.strokeStyle = '#fff'; k.c.lineWidth = 6; k.c.beginPath(); k.c.arc(x, 266, 42, 0, 7); k.c.stroke(); } });
        if (n < 3) { size = 1.6 + Math.cos(t * (2.6 + n * .7)) * 1.05; k.c.strokeStyle = '#f8d038'; k.c.lineWidth = 6; k.c.beginPath(); k.c.arc([m - d, m, m + d][n], 266, 42 * Math.max(.3, size), 0, 7); k.c.stroke(); }
        if ((gone -= dt) > 0) k.text(said, m, 140, 34, '#fff');
      }, { down() { if (tied.length > 2) return; const off = Math.abs(size - 1); tied.push(off < .2); said = off < .09 ? 'Tight' : off < .2 ? 'Good' : 'Loose'; gone = .8; M.sound(off < .2 ? 'good' : 'bad'); if (tied.length === 3) g.wait(900).then(() => { hint.remove(); back(); done(tied.filter(Boolean).length > 1); }); } });
    });
  }

  S.knots = knots;

  // Hold to blow on the sparks, and keep the heat in the green until it catches.
  function kindle(g) {
    return new Promise(done => {
      const hint = g.panel(make('p', { textContent: 'Hold to blow. Keep the heat in the green.' })), back = g.hold();
      hint.classList.add('low');
      let heat = .1, speed = 0, held = false, kept = 0, end = false;
      g.stage((k, t, dt) => {
        const v = g.W, m = v / 2, w = Math.min(v * .8, 420), x = m - w / 2;
        speed += ((held ? 1.5 : -1.3) - speed * 1.4) * dt; heat = Math.max(0, Math.min(1, heat + speed * dt)); if (heat <= 0 || heat >= 1) speed = 0;
        const good = heat > .52 && heat < .8;
        if (!end) kept = Math.max(0, kept + (good ? dt : -dt * .35));
        k.wash(0, 600, '#c9c2b4', '#8f8676'); k.wash(430, 600, '#7a3f3a', '#5c2d2c'); k.poly('#7d8792', [m - 100, 330], [m + 100, 330], [m + 78, 520], [m - 78, 520]); for (let i = 0; i < 9; i++) k.line('rgba(40,46,56,.5)', 4, [m - 92 + i * 23, 334], [m - 72 + i * 18, 516]); for (let i = 0; i < 11; i++) k.oval(i % 2 ? '#fff' : '#e4e4dc', m - 82 + i * 16, 326 - (i % 3) * 16, 24, 20);
        const f = Math.min(1, kept / 3.2); if (heat > .1 || f) S.flames(k, m, 318, 30 + f * 150 + heat * 26, t);
        k.box('#282830', x - 4, 82, w + 8, 34); k.box('#585868', x, 86, w, 26); k.box('#38b060', x + w * .52, 86, w * .28, 26); k.box('#e04838', x + w * .8, 86, w * .2, 26); k.poly('#fff', [x + heat * w, 84], [x + heat * w - 13, 62], [x + heat * w + 13, 62]); k.box('#fff', x + heat * w - 2, 82, 4, 34);
        k.box('#282830', x - 4, 126, w + 8, 14); k.box('#f8d038', x, 129, w * f, 8);
        if (f >= 1 && !end) { end = true; M.sound('win'); g.wait(900).then(() => { hint.remove(); back(); done(); }); }
      }, { down() { held = true; }, up() { held = false; } });
    });
  }
  S.kindle = kindle;

  /* ---------- the rope ---------- */
  const ROW = 172;
  function climb(g, dir, name) {
    // Every fourth row is another company's floor, with one window open to climb in by.
    const level = Math.max(1, Math.min(7, g.num('lv') || 4)), gap = dir > 0 ? level : 8 - level, rows = gap * 4 + Math.floor(g.num('want') / 2), ways = Array.from({ length: gap }, () => Math.floor(Math.random() * 3)), h = hearts(g, 3 + (g.has('strong') ? 1 : 0) + Math.floor(g.num('ks') / 2)), b = bar(g), cells = [], things = [], shots = [], links = [], glass = [], far = make('span', {});
    g.tools = [...g.tools, far];
    for (let i = 0; i < rows + 3; i++) for (let j = 0; j < 3; j++) {
      const n = i / 4;
      if (n && n < gap && n % 1 === 0 && ways[n] === j) { cells.push({ i, j, into: level - dir * n, x: 0, y: 0, hp: 0, broken: true, lit: true }); continue; }
      const p = i / rows, r = Math.random(), foe = i > 0 && i < rows && r < .16 + p * .2;
      cells.push({ i, j, foe, kind: foe ? Math.random() < .42 ? 'mon' : 'cop' : r > .8 ? 'worker' : '', who: Math.floor(Math.random() * 24), look: Math.floor(Math.random() * 4), hp: foe ? 2 : 0, aim: -Math.random() * .8, lit: Math.random() < .6, broken: false, x: 0, y: 0 });
    }
    S.rope = { h };
    let y = 0, x = 0, vx = 0, want = 0, from = null, moved = false, ready = 0, ended = false, drop = 3;
    const size = () => { const v = g.W, w = Math.min(v - 16, 620); return [(v - w) / 2, w]; }, HY = dir > 0 ? 250 : 400;
    const keys = e => { if (!b.el.isConnected) return removeEventListener('keydown', keys); if (e.key === 'ArrowLeft') want = Math.max(-1, want - .4); if (e.key === 'ArrowRight') want = Math.min(1, want + .4); };
    addEventListener('keydown', keys);
    const burst = (gx, gy) => { for (let i = 0; i < 12; i++) glass.push({ x: gx + (Math.random() - .5) * 70, y: gy + (Math.random() - .5) * 60, vx: (Math.random() - .5) * 240, vy: -Math.random() * 160, s: 4 + Math.random() * 11, a: Math.random() * 6 }); };
    function use(px, py) {
      if (ready > 0 || ended) return;
      const [x0, w] = size(), cw = w / 3, cell = cells.find(q => Math.abs(q.x - px) < cw / 2 && Math.abs(q.y - py) < ROW / 2 && q.y > -40);
      if (!cell) return;
      if (cell.into) {
        if (Math.abs(cell.y - HY) > 215) return;
        ended = true; M.sound('jump'); b.el.remove();
        return void g.wait(350).then(() => S.enter(g, cell.into, 'W'));
      }
      ready = .42;
      shots.push({ kind: b.now, x0: x0 + w / 2 + x * w * .42, y0: HY - 40, cell, q: 0 });
      M.sound('flip');
    }
    g.stage((k, t, dt) => {
      const { c } = k, v = g.W, [x0, w] = size(), cw = w / 3, m = v / 2, prog = Math.min(1, y / (rows * ROW));
      if (h.n > 0 && !ended) y += dt * (38 + prog * 10) * (h.safe > .6 ? .2 : 1);
      ready -= dt; h.safe -= dt;
      vx += ((want - x) * 26 - vx * 4.2) * dt; x += vx * dt;
      const hx = m + x * w * .42, hy = HY + Math.sin(t * 2) * 4;
      { const n = level - dir * prog * gap, low = Math.floor(n), a = S.numberOf(g, low), z = S.numberOf(g, Math.min(8, low + 1)); far.textContent = `${Math.round(a + (z - a) * (n - low))}F`; }
      // The city behind, then the building.
      k.wash(0, 600, '#6f9ad0', '#c4dcf0'); if (x0 > 8) { k.c.save(); k.c.translate(0, dir * -prog * 60 + 40); g.lay('city', 0, v, (q, W) => { S.towers(q, -20, W, 600, 380); }); k.c.restore(); }
      k.box('#39465e', x0 - 8, 0, w + 16, 600); k.box('#4a5a78', x0, 0, w, 600);
      const wy = i => dir > 0 ? 500 + i * ROW - y : 170 - i * ROW + y;
      for (let j = 0; j < 4; j++) k.box('#2c3850', x0 + j * cw - 5, 0, 10, 600);
      cells.forEach(q => {
        q.x = x0 + (q.j + .5) * cw; q.y = wy(q.i);
        if (q.y < -120 || q.y > 720) return;
        const a = q.x - cw / 2 + 12, W = cw - 24, top = q.y - 58;
        if (q.into) {
          const F = S.FLOORS[q.into], near = Math.abs(hy - q.y) < 215 && !ended;
          k.box('#2c3850', x0, q.y + 66, w, 10); k.box(F.tone[2], x0, q.y - 88, w, 26); k.sign(`${S.numberOf(g, q.into)}階　${F.ja}`, F.name, m, q.y - 74, Math.min(20, w / 15), '#fff', { edge: '#282830' }); k.box('#fff4c8', a, top, W, 118); k.box(F.tone[0], a, top + 78, W, 40); k.box(F.tone[2], a, top + 72, W, 6);
          for (const s of [-1, 1]) { const sway = Math.sin(t * 3 + s) * 7, X = q.x + s * W / 2; k.poly('#f4f0fa', [X, top], [X - s * W * .24, top], [X - s * (W * .16 + sway), top + 112], [X, top + 112]); }
          if (near) S.rope.near = [q.x, q.y];
          c.strokeStyle = near ? '#f8d038' : '#e8edf4'; c.lineWidth = near ? 7 : 5; c.strokeRect(a, top, W, 118); if (near) k.text('Climb in', q.x, q.y + 6, Math.min(22, W / 5), '#f8d038');
          return;
        }
        k.box('#2c3850', q.x - cw / 2, q.y + 66, cw, 10); k.box(q.i >= rows ? '#d8b050' : q.lit ? '#f4e6b0' : '#33405c', a, top, W, 118); if (q.lit) { k.box('rgba(120,90,40,.22)', a, top + 74, W, 44); k.box('rgba(255,255,255,.5)', a + W * .2, top + 8, W * .6, 5); }
        c.save(); c.beginPath(); c.rect(a, top - 4, W, 122); c.clip();
        const alive = q.hp > 0;
        if (q.kind === 'worker') person(k, q.x, top + 142 + (Math.abs(hy - q.y) < 200 ? -10 + Math.abs(Math.sin(t * 8 + q.i)) * -6 : 0), 118, { who: q.who, kind: q.look % 2 ? 'salary' : 'worker', flip: hx < q.x, arm: Math.abs(hy - q.y) < 200 ? 2.6 : 0 });
        else if (q.foe) {
          const show = alive ? Math.min(1, Math.max(0, (560 - q.y) / 90)) : Math.max(0, 1 - (q.out = (q.out || 0) + dt) * 2.5), Y = top + 124 + (1 - show) * 130;
          if (q.kind === 'mon') k.mon(g.ready(dog(g, q.look)), q.x, Y, 112, { flip: hx > q.x, shadow: false }); else person(k, q.x, Y + 6, 116, { kind: 'cop', who: q.who, flip: hx < q.x, arm: q.aim > .3 ? 1.6 + Math.min(1, q.aim) * 1.1 : 0 });
          if (alive) marks(k, q, q.x, Y, 104, t);
        }
        c.restore();
        if (!q.broken) { k.poly('rgba(255,255,255,.16)', [a + W * .1, top], [a + W * .35, top], [a + W * .12, top + 118], [a - W * .02 + 4, top + 118]); } else { c.strokeStyle = 'rgba(230,244,255,.9)'; c.lineWidth = 3; c.beginPath(); for (let i = 0; i <= 12; i++) { const an = i / 12 * 6.283, r = .82 + (i % 2) * .2; c.lineTo(q.x + Math.cos(an) * W * .5 * r, q.y + Math.sin(an) * 59 * r); } c.stroke(); }
        // Aim, then throw.
        if (alive && !ended && h.n > 0 && q.y > 60 && q.y < 540 && can(q)) {
          q.aim += dt * (q.slow > 0 ? .2 : .36 + prog * .14);
          if (q.aim > 0) { k.oval('#282830', q.x + W * .32, top + 14, 15, 15); c.strokeStyle = '#f8d038'; c.lineWidth = 5; c.beginPath(); c.arc(q.x + W * .32, top + 14, 11, -1.57, -1.57 + Math.min(1, q.aim) * 6.283); c.stroke(); k.text('!', q.x + W * .32, top + 15, 18, '#ff6048', ''); }
          if (q.aim >= 1) { q.aim = -.9; q.broken = true; const d = Math.hypot(hx - q.x, hy - 40 - q.y), s = 200 + prog * 70; things.push({ x: q.x, y: q.y, vx: (hx - q.x) / d * s, vy: (hy - 40 - q.y) / d * s, a: 0, cuffs: true }); M.sound('tick'); }
        }
      });
      if (dir < 0 && (drop -= dt) < 0 && !ended) { drop = 2.6 - prog; things.push({ x: x0 + (Math.floor(Math.random() * 3) + .5) * cw, y: -60, vx: 0, vy: 150, a: 0, warn: .8 }); }
      const foes = cells.filter(q => q.foe && q.y > -60 && q.y < 660);
      carry(foes, cw * 1.35, dt).forEach(l => links.push({ l, q: 0, color: '#ff9cf0' }));
      foes.forEach(q => { if (q.hp <= 0 && !q.gone) { q.gone = true; q.broken = true; burst(q.x, q.y); M.sound('good'); } });
      // The rope and who's on it.
      k.line('#8a6a3c', 11, [m, -10], [m + (hx - m) * .5, hy * .45], [hx + 4, hy - 90]); k.line('#d8b478', 7, [m, -10], [m + (hx - m) * .5, hy * .45], [hx + 4, hy - 90]); if (dir < 0) k.line('#d8b478', 7, [hx + 4, hy], [hx - vx * 20, hy + 120], [hx - vx * 40, 620]); else k.line('#d8b478', 7, [hx, hy], [hx - vx * 14, hy + 60], [hx - vx * 24, hy + 96]);
      if (!(h.safe > 0 && Math.sin(t * 40) > 0)) k.mon(g.ready({ id: g.hero, ...wear(g) }), hx, hy + 14, 112, { shadow: false, turn: -vx * .16, flip: want > x });
      // Moves in the air.
      for (const s of [...shots]) { s.q += dt * 4.4; shot(k, s.kind, s.x0, s.y0, s.cell.x, s.cell.y, Math.min(1, s.q), t); if (s.q >= 1) { shots.splice(shots.indexOf(s), 1); if (!s.cell.broken) { s.cell.broken = true; burst(s.cell.x, s.cell.y); } if (s.cell.foe && s.cell.hp > 0) strike(s.kind, s.cell, foes, cw * 1.35, g.num('p' + s.kind)).forEach(l => links.push({ l, q: 0, color: KINDS.spark.color })); else M.sound('bad'); } }
      for (const l of [...links]) { l.q += dt * 2.4; shot(k, l.color === KINDS.spark.color ? 'spark' : 'mind', l.l[0].x, l.l[0].y, l.l[1].x, l.l[1].y, Math.min(1, l.q), t); if (l.q >= 1) links.splice(links.indexOf(l), 1); }
      for (const o of [...things]) {
        if (o.warn > 0) { o.warn -= dt; k.text('!', o.x, 74, 44, '#ff6048'); continue; }
        if (!o.cuffs) o.vy += 260 * dt; o.x += o.vx * dt; o.y += o.vy * dt; o.a += dt * 8;
        c.save(); c.translate(o.x, o.y); c.rotate(o.a); if (o.cuffs) { c.strokeStyle = '#282830'; c.lineWidth = 8; [-11, 11].forEach(q => { c.beginPath(); c.arc(q, 0, 9, 0, 7); c.stroke(); }); c.strokeStyle = '#e4ecf4'; c.lineWidth = 4; [-11, 11].forEach(q => { c.beginPath(); c.arc(q, 0, 9, 0, 7); c.stroke(); }); } else { k.poly('#b8643c', [-18, -8], [18, -8], [12, 20], [-12, 20]); k.box('#d07c50', -20, -14, 40, 9); k.oval('#48a058', -8, -24, 10, 13); k.oval('#58b868', 8, -26, 10, 14); } c.restore();
        if (Math.hypot(o.x - hx, o.y - (hy - 36)) < 44 && !ended) { things.splice(things.indexOf(o), 1); if (h.hit() && h.n <= 0) { ended = true; g.wait(700).then(() => over(g, name)); } continue; }
        if (o.y > 680 || o.y < -140 || o.x < -60 || o.x > v + 60) things.splice(things.indexOf(o), 1);
      }
      for (const s of [...glass]) { s.vy += 700 * dt; s.x += s.vx * dt; s.y += s.vy * dt; s.a += dt * 8; if (s.y > 660) { glass.splice(glass.indexOf(s), 1); continue; } c.save(); c.translate(s.x, s.y); c.rotate(s.a); k.poly('rgba(220,242,255,.85)', [-s.s, 0], [0, -s.s], [s.s, s.s * .4]); c.restore(); }
      if (prog >= 1 && !ended) { ended = true; M.sound('win'); g.wait(900).then(async () => { b.el.remove(); await train(g, 'ka'); g.num('lv', dir > 0 ? 1 : 7); g.go(dir > 0 ? 'alley' : 'roof'); }); }
    }, {
      down(px, py) { from = [px, py, x]; moved = false; },
      move(px, py) { if (!from) return; if (Math.hypot(px - from[0], py - from[1]) > 14) moved = true; if (moved) want = Math.max(-1, Math.min(1, (px - g.W / 2) / (size()[1] * .42))); },
      up(px, py) { if (from && !moved) use(px, py); from = null; }
    });
  }
  const rope = dir => async g => {
    const name = dir > 0 ? 'down' : 'up';
    g.goal('Tap a window to use your move. Drag to swing. Tap an open window to climb in.');
    climb(g, dir, name);
    g.wait(7000).then(() => { g.goalText = ''; const keep = g.tools; g.tools = keep; });
  };
  S.scene('down', { skip: g => g.go('alley'), chapter: 2, step: 21, name: 'Down the rope', run: rope(1) });
  S.scene('up', { skip: g => g.go('roof'), chapter: 2, step: 21, name: 'Up the rope', run: rope(-1) });
})();
