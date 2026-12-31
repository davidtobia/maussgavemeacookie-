/* Story: a battle, one on one. Choose a move, tap as the ring closes to hit harder, and tap as theirs lands to block.
   S.battle(g, look, { strong }) takes over the screen and gives back 'win', 'lose' or 'run'. S.learn(g) teaches a move. */
(() => {
  const S = PokemonStory, M = PokemonMinis, { make, button, nameOf, any, mix } = M;
  const { KINDS, moves, shot, own } = S;
  // Which types each kind is good and bad against, by their place in PokemonStore.TYPES.
  const GOOD = { fire: [11, 14, 6, 8], water: [9, 4, 5], ice: [11, 4, 2, 15], spark: [10, 2], mind: [1, 3], force: [0, 14, 5, 16, 8] }, BAD = { fire: [9, 10, 5, 15], water: [10, 11, 15], ice: [9, 10, 14, 8], spark: [12, 11, 15, 4], mind: [13, 8, 16], force: [3, 2, 13, 6, 17, 7] };
  const against = (kind, id) => POKEMON[id - 1][3].reduce((n, t) => n * (GOOD[kind].includes(t) ? 1.6 : BAD[kind].includes(t) ? .6 : 1), 1);

  S.battle = async (g, look, { strong = 0 } = {}) => {
    const back = g.hold(), before = PokemonMusic.part, tools = g.tools, others = [...g.layer.children].filter(el => !el.hidden), foeId = look.id;
    others.forEach(el => { el.hidden = true; });
    g.tools = null;
    const me = { id: g.hero, hp: 40 + g.num('ks') * 4 }, foe = { id: foeId, hp: 26 + strong * 9 };
    [me, foe].forEach(o => { o.max = o.shown = o.hp; o.hit = o.lunge = o.burn = 0; o.wet = o.frozen = o.mixed = false; });
    const fx = [], words = make('p', { className: 'fight-words' }), picks = make('div', { className: 'fight-picks' }), box = make('div', { className: 'fight' }, words, picks);
    let ring = null, fly = null, shake = 0, enter = 0, gone = 0, friend = null, called = false, tapAt = null;
    // The buttons cover more of a short screen, so both stand higher there.
    let floor = 392; const lift = () => { const all = g.layer.clientHeight || 600; floor = Math.min(392, Math.max(270, 600 - box.offsetHeight / all * 600 - 22)); };
    const spot = who => { const v = g.W, m = v / 2, d = Math.min(v * .25, 170); return who === foe ? [m + d, floor - 166 + (392 - floor) * .3] : [m - d, floor]; };
    const burst = (x, y, color, n = 12) => { for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, s = 80 + Math.random() * 190; fx.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 60, r: 3 + Math.random() * 6, t: 0, color }); } };
    const say = async (text, ms = 900) => { words.textContent = text; await g.wait(ms); };
    const bar = (k, o, x, y, w) => { k.round('#22222b', x - 3, y - 3, w + 6, 58, 12); k.round('#f6f8fc', x, y, w, 52, 9); const name = o === me ? nameOf(me.id) : nameOf(foe.id); k.c.font = '17px DotGothic16, monospace'; k.text(name, x + 11, y + 16, Math.min(17, 17 * (w - 22) / k.c.measureText(name).width), '#22222b', '', 'left'); k.round('#30343e', x + 10, y + 30, w - 20, 13, 6); const q = Math.max(0, o.shown / o.max); if (q > 0) k.round(q > .5 ? '#48c878' : q > .22 ? '#f0b828' : '#e84838', x + 12, y + 32, Math.max(6, (w - 24) * q), 9, 4); if (o.burn > 0) k.oval('#ff8038', x + w - 14, y + 16, 5, 5); if (o.wet) k.oval('#4aa4f8', x + w - 28, y + 16, 5, 5); if (o.mixed) k.oval('#e878d8', x + w - 42, y + 16, 5, 5); };
    g.stage((k, t, dt) => {
      const { c } = k, v = g.W, e = Math.min(1, enter += dt * 1.5), out = 1 - (1 - e) ** 3;
      shake = Math.max(0, shake - dt * 3);
      c.save();
      c.translate((Math.random() - .5) * 14 * shake, (Math.random() - .5) * 12 * shake);
      k.wash(-20, 270, '#39457c', '#8c7ab8', '#f0b898'); k.wash(250, 620, '#5a5c86', '#34365c');
      for (let i = 0; i < 14; i++) { const x = ((i * 97 - t * (240 + i * 16)) % (v + 200) + v + 200) % (v + 200) - 100; k.line('rgba(255,255,255,.13)', 3, [x, 30 + i * 41], [x + 70 + i * 5, 30 + i * 41]); }
      const [fx0, fy] = spot(foe), [mx, my] = spot(me), X1 = fx0 + (1 - out) * v, X2 = mx - (1 - out) * v;
      [[X1, fy, 104], [X2, my, 122]].forEach(([x, y, r]) => { k.oval('#22222b', x, y + 3, r + 4, r * .27 + 4); k.oval('#b8c4a0', x, y, r, r * .27); k.oval('#d4dcb8', x, y - 3, r * .84, r * .2); });
      [[foe, X1, fy, 150, look, true], [me, X2, my, 156, { id: g.hero, ...S.wear(g) }, false]].forEach(([o, x, y, size, w, theirs]) => {
        o.hit = Math.max(0, o.hit - dt); o.lunge = Math.max(0, o.lunge - dt * 3); o.shown += (o.hp - o.shown) * Math.min(1, dt * 6);
        const way = theirs ? -1 : 1, L = Math.sin(o.lunge * 3.14), dead = o.hp <= 0 ? Math.min(1, gone += dt * 1.4) : 0;
        if (o.hit > 0 && Math.sin(t * 60) > .2) return;
        k.mon(g.ready(w), x + way * L * 46 + (o.hit > 0 ? -way * 12 : 0), y + dead * 70 - L * 14, size, { flip: !theirs, turn: way * L * .16 + (o.mixed ? Math.sin(t * 6) * .12 : 0), tall: (1 + Math.sin(t * 3.4 + (theirs ? 1 : 0)) * .015) * (1 - dead * .7), alpha: 1 - dead });
        if (o.frozen) { c.globalAlpha = .6; k.round('#a8ecf8', x - size * .4, y - size, size * .8, size * 1.04, 10); c.globalAlpha = 1; }
        if (o.burn > 0 && !dead) S.flames(k, x - way * size * .24, y + 4, 40, t);
      });
      if (friend) { friend.t += dt; const q = friend.t, x = q < .5 ? -120 + (fx0 - 60 + 120) * (q / .5) : fx0 - 60 - (q - .5) * v * 1.6; k.mon(g.ready({ id: friend.id }), x, fy + 40 + Math.sin(Math.min(1, q / .5) * 3.14) * -70, 140, { flip: q < .5 }); }
      if (fly) { fly.q = Math.min(1, fly.q + dt / fly.s); const [a, b] = fly.from === me ? [spot(me), spot(foe)] : [spot(foe), spot(me)]; shot(k, fly.kind, a[0], a[1] - 80, b[0], b[1] - 78, fly.q, t); }
      if (ring) { ring.t += dt; const q = ring.t / ring.long, [x, y] = spot(ring.on), r = 40 + (1 - q) * 130; c.lineWidth = 7; c.strokeStyle = '#fff'; c.beginPath(); c.arc(x, y - 74, 40, 0, 7); c.stroke(); c.strokeStyle = Math.abs(q - 1) < .1 ? '#7df0a0' : ring.on === me ? '#6cc4f8' : '#f8d038'; c.beginPath(); c.arc(x, y - 74, Math.max(8, r), 0, 7); c.stroke(); if (q > 1.22) { const d = ring.done; ring = null; d(0); } }
      for (const p of [...fx]) { p.t += dt; if (p.t > (p.text ? 1 : .6)) { fx.splice(fx.indexOf(p), 1); continue; } if (p.text) { k.text(p.text, p.x, p.y - p.t * 46, p.r, p.color); continue; } p.vy += 380 * dt; p.x += p.vx * dt; p.y += p.vy * dt; k.oval(p.color, p.x, p.y, p.r * (1 - p.t), p.r * (1 - p.t)); }
      const w = Math.min(190, v * .5); bar(k, foe, v / 2 - Math.min(v / 2 - 10, 250), 66 - (392 - floor) * .4, w); bar(k, me, v / 2 + Math.min(v / 2 - 10, 250) - w, floor - 92, w);
      c.restore();
      if (e < 1) for (let i = 0; i < 9; i++) k.box('#14162a', (i % 2 ? -1 : 1) * v * e, i * 67, v, 68);
    }, { down() { if (!ring) return; const off = Math.abs(ring.t / ring.long - 1), d = ring.done; ring = null; M.sound(off < .1 ? 'good' : 'tick'); d(off < .1 ? 2 : off < .24 ? 1 : 0); } });
    // A ring closing on someone. 2 is right on time, 1 is close.
    const timing = (on, long) => new Promise(done => { ring = { on, long, t: 0, done }; });
    const throwIt = async (from, kind) => { from.lunge = 1; M.sound('flip'); fly = { from, kind, q: 0, s: .42 }; await g.wait(430); fly = null; };
    function hurt(who, n, color, big) { who.hp = Math.max(0, who.hp - n); who.hit = .45; const [x, y] = spot(who); burst(x, y - 74, color, big ? 22 : 12); fx.push({ x, y: y - 130, t: 0, text: String(n), r: big ? 40 : 30, color: '#fff' }); shake = big ? 1 : .55; M.sound('punch'); }
    const options = () => new Promise(done => {
      const pick = v => { picks.replaceChildren(); M.sound('tap'); done(v); }, list = moves(g), help = g.friends().filter(id => id !== me.id && id !== foe.id);
      const drink = ['water', 'coffee', 'soda'].find(key => g.num('b' + key) > 1);
      picks.replaceChildren(...list.map(kind => { const b = button(KINDS[kind].name, 'move', () => pick(kind)), n = against(kind, foe.id); b.style.setProperty('--k', KINDS[kind].color); if (n !== 1) b.append(make('small', { textContent: n > 1 ? '\u25b2' : '\u25bc' })); return b; }),
        ...(help.length && !called ? [button('Friend', 'move more', () => { called = help; pick('friend'); })] : []), ...(drink && me.hp < me.max ? [button('Drink', 'move more', () => pick('drink'))] : []), button('Run', 'move more', () => pick('run')));
      words.textContent = 'Pick a move';
      lift();
    });
    g.layer.append(box);
    lift();
    M.sound('bad');
    PokemonMusic.scene('battle');
    let result = '';
    const over = () => me.hp <= 0 || foe.hp <= 0;
    await say(`${nameOf(foe.id)} wants to battle`, 1100);
    while (!result) {
      const what = await options();
      if (what === 'run') {
        if (Math.random() < .55 + g.num('ka') * .06) { await say('You got away', 800); result = 'run'; break; }
        await say('You couldn\u2019t get away', 800);
      } else if (what === 'drink') {
        const key = ['water', 'coffee', 'soda'].find(q => g.num('b' + q) > 1), was = me.hp;
        g.sip(key); me.hp = Math.min(me.max, me.hp + 16); fx.push({ x: spot(me)[0], y: spot(me)[1] - 130, t: 0, text: `+${me.hp - was}`, r: 32, color: '#7df0a0' });
        await g.wait(800);
      } else if (what === 'friend') {
        friend = { id: any(called), t: 0 };
        words.textContent = `${nameOf(friend.id)} helps`;
        await g.wait(480); hurt(foe, 12 + g.num('ks'), '#f8d038', true); await g.wait(900); friend = null;
      } else {
        words.textContent = 'Tap when the ring fits';
        const good = await timing(foe, .85), n = against(what, foe.id) * (foe.wet && what === 'spark' ? 1.5 : 1);
        await throwIt(me, what);
        hurt(foe, Math.max(1, Math.round((7 + Math.random() * 3 + g.num('ki') * .6 + g.num('p' + what) * 1.5) * n * [.75, 1.1, 1.55][good])), KINDS[what].color, good === 2);
        if (what === 'fire' && good) foe.burn = 3;
        if (what === 'water') { foe.wet = true; foe.burn = 0; }
        if (what === 'ice' && (good === 2 || foe.wet)) foe.frozen = true;
        if (what === 'mind' && good) foe.mixed = true;
        await say(n > 1.2 ? 'It\u2019s super effective' : n < .8 ? 'It\u2019s not very effective' : ['OK', 'Good', 'Perfect'][good], 750);
      }
      if (over()) break;
      if (foe.burn > 0) { foe.burn--; hurt(foe, 3, '#ff8038'); await g.wait(500); if (over()) break; }
      if (foe.frozen) { foe.frozen = false; await say(`${nameOf(foe.id)} is frozen`, 800); foe.wet = false; continue; }
      if (foe.mixed && Math.random() < .5) { foe.mixed = false; hurt(foe, 7, '#e878d8'); await say(`${nameOf(foe.id)} hit itself`, 850); continue; }
      const kind = own(foe.id);
      words.textContent = 'Tap when the ring fits to block';
      foe.lunge = 1;
      const block = await timing(me, Math.max(.5, .85 - strong * .08));
      await throwIt(foe, kind);
      if (block === 2) { M.sound('good'); fx.push({ x: spot(me)[0], y: spot(me)[1] - 130, t: 0, text: 'Blocked', r: 28, color: '#6cc4f8' }); await g.wait(500); }
      else { hurt(me, Math.max(1, Math.round((7 + strong * 1.7 + Math.random() * 3) * Math.min(1.4, against(kind, me.id)) * (block ? .5 : 1))), KINDS[kind].color, !block); await g.wait(600); }
      if (over()) break;
    }
    if (!result) { result = foe.hp <= 0 ? 'win' : 'lose'; M.sound(result); await say(result === 'win' ? 'You won' : 'You lost', 1200); }
    if (result === 'win') {
      const cash = 400 + strong * 300 + Math.floor(Math.random() * 5) * 100, kind = own(foe.id);
      g.pay(-cash);
      await say(`You got ${g.yen(cash)}`, 900);
      if (kind !== 'force' && !moves(g).includes(kind)) { g.flag('m' + kind); M.sound('crown'); await say(`You learned ${KINDS[kind].name}`, 1300); }
      else { const key = any(['ka', 'ki', 'ks', 'kf']); box.remove(); await S.train(g, key); }
    }
    box.remove();
    PokemonMusic.scene(before);
    others.forEach(el => { el.hidden = false; });
    back();
    g.tools = tools;
    return result;
  };

  // Learn one of two moves they don't know yet, by playing the book game. True if they did.
  S.learn = async g => {
    const left = mix(Object.keys(KINDS).filter(k => k !== 'force' && !moves(g).includes(k))).slice(0, 2);
    if (!left.length) { await g.flash('You know every move.'); return false; }
    const pick = await g.ask('Learn a move', [...left.map(k => [k, KINDS[k].name]), ['no', 'Not now']]);
    if (pick === 'no') return false;
    await S.study(g, pick);
    g.flag('m' + pick);
    await S.train(g, 'ki');
    return true;
  };

  // Leaving with a lot still to find. Only once for each place. True to stay.
  const told = new Set();
  S.nudge = async (g, place, left) => {
    if (left < 2 || told.has(place)) return false;
    told.add(place);
    return await g.ask('You can still find more money and skills here.', [['stay', 'Keep looking'], ['go', 'Leave']]) === 'stay';
  };
})();
