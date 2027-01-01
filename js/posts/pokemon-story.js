/* Story mode: the part every chapter runs on. The chapters are pokemon-story-1.js and on.
   David writes all the dialogue. Every place for it is a slot with a key and a note on what goes there. An empty one
   shows "In progress" and can be written in while playing. What's typed stays in this browser until it's copied out;
   once it's final it goes in WORDS here. In the words, {me}, {neighbor} and {interviewer} turn into names. */
const PokemonStory = (() => {
  const M = PokemonMinis, { make, button, dialog, toast, nameOf, art, any, mix } = M;
  const WORDS = {
    'call.owe': ['You owe me \u00a5240,000!'], 'call.out': ['Or out!'], 'call.tonight': ['Tonight, midnight, Happy New Year!'],
    'home.wake': ['December 31', 'You wake up covered in mentos and diet coke. It tastes pretty good.', 'The power must have gone out overnight because your alarm clock is flashing.', 'You have that interview at some point today. If that goes well, you might be able to stay here after all.'],
    'opening.boss1': ['Stupid people enjoying their \u201cday off.\u201d'], 'opening.boss2': ['I love when they give me their money,'], 'opening.boss3': ['but lately it\u2019s not enough.'],
    'opening.trade': ['I trade them money for labor'], 'opening.back': ['and then they turn right back and give me more money.'], 'opening.milk': ['I milk these creatures,'], 'opening.drink': ['but this drink no longer brings joy.'], 'opening.wrong': ['I need them to understand why they are wrong.'],
    'opening.boss4': ['Maybe one more night of fun before we all need to go back to work.'], 'opening.eyes': ['I want to stare into their hopeless eyes'], 'opening.drain': ['and drain those final seconds.'],
    'opening.boss5': ['Happy New Year']
  };
  const DRAFT = 'pokemon-story-words', BACK = 'pokemon-story-back';
  const slots = new Map(), scenes = {}, chapters = [], items = {};
  const draft = () => { try { return JSON.parse(localStorage.getItem(DRAFT)) || {}; } catch { return {}; } };
  const written = key => { const d = draft(); return d[key]?.length ? d[key] : WORDS[key] || null; };
  function write(key, lines) { const d = draft(); if (lines.length) d[key] = lines; else delete d[key]; try { localStorage.setItem(DRAFT, JSON.stringify(d)); } catch { toast('This browser isn\u2019t saving. Copy your words before you leave.'); } }
  // Everything there is to write, with what's written so far, to send on.
  const script = () => [...slots].map(([key, note]) => `[${key}] ${note}\n${(written(key) || ['']).join('\n\n')}\n`).join('\n');

  // Where the savings can go, and how each moves: slow and steady, small gains until it drops, or all or nothing.
  const rnd = (a, b) => a + Math.random() * (b - a);
  const FUNDS = [['Nikkei index', () => Math.random() < .2 ? rnd(.93, .98) : rnd(1.02, 1.08)], ['Carry trade', () => Math.random() < .12 ? rnd(.3, .5) : rnd(1.06, 1.12)], ['SoftBank', age => age < 4 ? rnd(.6, 1.7) : age > 4 ? rnd(.85, 1.2) : Math.random() < .4 ? 4 : 0]];

  /* ---------- drawing ---------- */
  // Every scene is drawn 600 units high. k.mon draws someone standing with their feet at x, y.
  const HIGH = 600;
  function brush(c, W, seed = 7) {
    const k = PokemonScenes.kit(c, W, HIGH, seed);
    k.box = (color, x, y, w, h) => { c.fillStyle = color; c.fillRect(x, y, w, h); };
    k.round = (color, x, y, w, h, r = 6) => { c.fillStyle = color; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); };
    k.line = (color, wide, ...pts) => { c.strokeStyle = color; c.lineWidth = wide; c.lineCap = c.lineJoin = 'round'; c.beginPath(); pts.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.stroke(); };
    k.text = (words, x, y, size, color = '#fff', edge = '#282830', align = 'center') => { c.font = `${size}px DotGothic16, monospace`; c.textAlign = align; c.textBaseline = 'middle'; if (edge) { c.lineWidth = Math.max(3, size * .18); c.lineJoin = 'round'; c.strokeStyle = edge; c.strokeText(words, x, y); } c.fillStyle = color; c.fillText(words, x, y); };
    // Writing in the story's world: Japanese on the sign, and its English kept for the subtitle. down: from top to bottom.
    k.signs = [];
    k.sign = (ja, en, x, y, size, color = '#fff', { down, edge = '' } = {}) => { const all = [...ja]; if (down) all.forEach((ch, i) => k.text(ch === '\u30fc' ? '\uff5c' : ch, x, y + i * size * 1.14, size, color, edge)); else k.text(ja, x, y, size, color, edge); if (en) { const m = c.getTransform(); k.signs.push({ x: m.a * x + m.c * y + m.e, en }); } };
    k.mon = (look, x, y, size, { flip, turn = 0, wide = 1, tall = 1, lift = 0, shadow = true, alpha = 1 } = {}) => {
      if (!look) return 0;
      const [x0, y0, x1, y1] = look.box, s = size / Math.max(x1 - x0, y1 - y0);
      if (shadow) { c.fillStyle = `rgba(10,14,30,${.28 * (1 - Math.min(.7, lift / size))})`; c.beginPath(); c.ellipse(x, y, (x1 - x0) * s * .42, size * .06, 0, 0, 7); c.fill(); }
      c.save();
      c.globalAlpha = alpha;
      c.translate(x, y - lift);
      c.rotate(turn);
      c.scale((flip ? -1 : 1) * wide, tall);
      c.drawImage(look.art, -(x0 + x1) / 2 * s, -y1 * s, look.art.width * s * 1.5, look.art.height * s * 1.5);
      c.restore();
      return (y1 - y0) * s;
    };
    return k;
  }

  /* ---------- playing it ---------- */
  function open({ root, deck, quit, head, part }) {
    let rise = 0, tools = [], live = true, token = 0, frame = 0, drawing = null, last = 0, W = 600, H = 600, ratio = 1, k, story = null, hands = {};
    const el = make('canvas', { className: 'race' }), layer = make('div', { className: 'story-layer' }), hud = make('div', { className: 'story-hud' });
    const c = el.getContext('2d'), looks = new Map(), backs = new Map();
    const view = () => W / H * HIGH, held = [], open_ = PokemonStory.menuButton(pause), journal_ = PokemonJournal.button('story-journal');
    let halted = false;
    function size() {
      const b = root.getBoundingClientRect();
      if (!b.width || !b.height || !el.isConnected) return;
      ratio = Math.min(2, devicePixelRatio || 1);
      W = b.width; H = b.height;
      el.width = Math.round(W * ratio); el.height = Math.round(H * ratio);
      k = brush(c, view());
      backs.clear();
      g.resized?.();
    }
    const watch = new ResizeObserver(size);
    watch.observe(root);
    function loop(t) {
      if (!live) return;
      frame = requestAnimationFrame(loop);
      // Everything waits while the menu, or something opened from it, is up.
      if (halted) { last = t; if (document.querySelector('dialog[open]')) return; halted = false; held.splice(0).forEach(f => f()); open_.classList.toggle('due', document.getElementById('save').classList.contains('due')); }
      const dt = g.paused ? 0 : Math.min(.05, (t - last) / 1000 || 0);
      last = t;
      if (!drawing || !k) return;
      const s = H / HIGH * ratio;
      c.setTransform(s, 0, 0, s, 0, 0);
      c.imageSmoothingQuality = 'high';
      g.t += dt;
      // The picture moves up while there are words at the bottom, so nobody is behind them.
      const words = layer.querySelector('.talk, .ask-story, .raise'), up = words ? Math.max(0, words.offsetHeight / H * HIGH - 22) : 0;
      rise += (up - rise) * Math.min(1, dt * 9);
      // A ride draws its own world underneath.
      if (g.see) c.clearRect(0, 0, view() + 2, HIGH + 2); else { c.fillStyle = '#20222c'; c.fillRect(0, 0, view(), HIGH); }
      c.translate(0, -rise);
      k.signs = [];
      drawing(k, g.t, dt);
      subtitle();
    }
    // The English for what's written in the picture: the sign closest to whoever is walking, or each in turn.
    const under = make('p', { className: 'subtitle' });
    let said = '', saidAt = 0, turn = 0;
    function subtitle() {
      const n = H / HIGH * ratio, seen = [...new Map(k.signs.map(o => [o.en, { en: o.en, x: o.x / n }])).values()].filter(o => o.x > 8 && o.x < view() - 8), at = g.at_;
      let text = '';
      if (at === null) { if (seen.length) { if (g.t - saidAt > 2.6 || g.t < saidAt || !seen.some(o => o.en === said)) { turn++; saidAt = g.t; } text = seen.some(o => o.en === said) && saidAt !== g.t ? said : seen[turn % seen.length].en; } }
      else { const near = seen.map(o => ({ ...o, d: Math.abs(o.x - at) })).sort((a, b) => a.d - b.d)[0]; if (near && near.d < 190) text = near.en; }
      g.at_ = null;
      if (text !== said) { said = text; under.textContent = text; }
      if (text && !under.isConnected) layer.prepend(under); else if (!text && under.isConnected) under.remove();
    }
    const spot = e => { const b = el.getBoundingClientRect(); return [(e.clientX - b.left) / H * HIGH, (e.clientY - b.top) / H * HIGH]; };
    el.addEventListener('pointerdown', e => { e.preventDefault(); try { el.setPointerCapture(e.pointerId); } catch { /* fine without */ } hands.down?.(...spot(e), e.pointerId); });
    el.addEventListener('pointermove', e => { hands.move?.(...spot(e), e.pointerId); if (e.pointerType === 'mouse') hands.hover?.(...spot(e)); });
    ['pointerup', 'pointercancel'].forEach(kind => el.addEventListener(kind, e => hands.up?.(...spot(e), e.pointerId)));

    const save = () => M.change(p => { p.story = JSON.parse(JSON.stringify(story)); });
    // Parts for others, always the same ones: kept as flags like n25 for the neighbor.
    // The neighbor is always the same mother. In an older save somebody else lived there, so the two trade places.
    function settle() {
      const { mom } = PokemonStory.family(story.hero), lord = PokemonStory.landlord(story.hero), at = story.flags.find(f => /^n\d+$/.test(f)), was = at ? +at.slice(1) : 0;
      if (was === mom) return;
      const old = was && was !== lord && was !== story.hero ? was : any(deck.who.filter(id => ![story.hero, lord, mom].includes(id) && !story.flags.some(f => /^[irc]\d+$/.test(f) && +f.slice(1) === id))) || mom;
      const trade = f => { const [, part, id] = f.match(/^([ircu])(\d+)$/) || []; return !part ? f : +id === mom ? part + old : part === 'u' && +id === was ? 'u' + mom : f; };
      story.flags = [...new Set([...story.flags.filter(f => f !== at).map(trade), 'n' + mom])];
      save();
    }
    function cast(part) {
      settle();
      if (part === 'n') return PokemonStory.family(story.hero).mom;
      const have = story.flags.find(f => new RegExp(`^${part}\\d+$`).test(f)), lord = PokemonStory.landlord(story.hero);
      if (have && +have.slice(part.length) !== lord) return +have.slice(part.length);
      const taken = [lord, ...story.flags.filter(f => /^(n|i|r|c)\d+$/.test(f)).map(f => +f.slice(1))], id = any(deck.who.filter(id => id !== story.hero && !taken.includes(id)));
      // Too few to choose from, so whoever had the part keeps it.
      if (!id) { const same = have ? +have.slice(part.length) : any(deck.who); if (!have) { story.flags.push(part + same); save(); } return same; }
      story.flags = story.flags.filter(f => f !== have);
      story.flags.push(part + id);
      save();
      return id;
    }
    const names = text => text.replace(/\{me\}/g, nameOf(story.hero)).replace(/\{neighbor\}/g, () => nameOf(cast('n'))).replace(/\{interviewer\}/g, () => nameOf(cast('i'))).replace(/\{mentor\}/g, 'Squirtle');

    const g = {
      t: 0, at_: null, root, deck, layer, cast, HIGH, view, nameOf, brush,
      get story() { return story; }, get hero() { return story.hero; }, get W() { return view(); },
      // Buttons beside the goal. null hides the whole row.
      get tools() { return tools; }, set tools(list) { tools = list; g.hud(); },
      has: f => story.flags.includes(f),
      flag(...list) { list.forEach(f => { if (!story.flags.includes(f)) story.flags.push(f); }); save(); },
      unflag(...list) { story.flags = story.flags.filter(f => !list.includes(f)); save(); },
      // A number kept as a flag, like want3. 0 until it's set.
      num(name, n) {
        const at = story.flags.findIndex(f => f.startsWith(name) && /^\d+$/.test(f.slice(name.length)));
        if (n === undefined) return at < 0 ? 0 : +story.flags[at].slice(name.length);
        if (at >= 0) story.flags.splice(at, 1);
        if (n > 0) story.flags.push(name + Math.round(n));
        save();
        return n;
      },
      pay(n) { story.money = Math.max(0, Math.min(999999, story.money - n)); save(); g.hud(); },
      // Never finishes once the scene it was asked in is over.
      wait(ms) { const mine = token; return new Promise(done => { const end = () => { if (halted) return held.push(end); if (live && mine === token) done(); }; setTimeout(end, ms); }); },
      // Like wait, it never finishes once its scene is over. Otherwise a scene that was skipped while loading would start on top of the next one.
      async look(w) { const mine = token, key = JSON.stringify(w); if (!looks.has(key)) looks.set(key, PokemonPlaces.dress(w).catch(() => { setTimeout(() => looks.delete(key), 1500); return null; })); const p = looks.get(key), l = await p; p.now = l; return live && mine === token ? l : new Promise(() => {}); },
      // The look if it's ready, for drawing every frame.
      ready(w) { const key = JSON.stringify(w); if (!looks.has(key)) g.look(w); return looks.get(key).now; },
      // A scene's still parts, painted once for each size.
      back(name, wide, paint) {
        if (!backs.has(name)) {
          const s = H / HIGH * ratio, b = document.createElement('canvas');
          b.width = Math.ceil(wide * s);
          b.height = Math.ceil(HIGH * s);
          const x = b.getContext('2d');
          x.scale(s, s);
          const pen = brush(x, wide, 23);
          paint(pen, wide);
          b.signs = pen.signs;
          backs.set(name, b);
        }
        return backs.get(name);
      },
      lay(name, x, wide, paint) { const b = g.back(name, wide, paint), m = c.getTransform(); b.signs.forEach(o => k.signs.push({ x: o.x + m.e + x * m.a, en: o.en })); c.drawImage(b, x, 0, b.width / (H / HIGH * ratio), b.height / (H / HIGH * ratio)); },
      // For a mini game in the middle of a scene: call what this gives back to return to the scene.
      hold() { const was = [drawing, hands]; layer.classList.add('held'); return () => { [drawing, hands] = was; layer.classList.remove('held'); }; },
      stage(draw, touch = {}) { drawing = draw; hands = touch; g.t = 0; },
      go(name) {
        token++;
        g.leave?.();
        g.leave = null;
        g.see = g.paused = false;
        const scene = scenes[name];
        PokemonMusic.scene(SCORE[name] || 'home', SCORE[NEXT[name]] || (name === 'floors' ? 'sky' : null));
        drawing = null;
        hands = {};
        g.resized = null;
        g.goalText = '';
        g.handed = g.ironing = g.tryOn = g.lightIt = g.useRope = null;
        el.style.cursor = '';
        tools = [];
        layer.replaceChildren();
        layer.classList.remove('held');
        rise = 0;
        root.replaceChildren(el, hud, layer, open_, journal_);
        journal_.hidden = !CALM.includes(name);
        document.body.classList.add('campaign');
        document.body.classList.remove('choosing');
        size();
        const later = scene.step > story.step;
        if (later) { story.step = scene.step; save(); }
        story.now = PokemonStory.now = name;
        g.skip = null;
        head();
        g.hud();
        if (later) market();
        Promise.resolve(scene.run(g)).catch(e => { if (live) console.error(e); });
      },
      goal(text) { g.goalText = text; g.hud(); },
      hud() {
        if (!tools) return hud.replaceChildren();
        hud.replaceChildren(make('span', { className: 'yen', textContent: yen(story.money) }), ...(g.num('stk') ? [button(`${g.has('dip') ? '\u25bc' : '\u25b2'} ${yen(g.num('stk'))}`, `stock${g.has('dip') ? ' down' : ''}`, sell)] : []), ...(g.num('pnt') && CALM.includes(story.now) ? [pointsButton()] : []), ...(g.goalText ? [make('span', { className: 'goal', textContent: g.goalText })] : []), ...tools);
      },
      // Someone says the words in a slot, or its note while there are none. who: an id, or nothing for no portrait.
      // pic: a drawing to use as the portrait instead.
      say(key, who, pic) {
        const mine = token, box = make('div', { className: 'talk' });
        if (!slots.has(key)) slots.set(key, '');
        let i = 0;
        return new Promise(done => {
          const draw = () => {
            const lines = written(key), text = lines ? names(lines[i]) : `In progress: ${slots.get(key)}`;
            const edit = button('Write', 'small-button', e => { e.stopPropagation(); author(key, () => { i = 0; draw(); }); });
            box.replaceChildren(...(who ? [pic ? make('img', { src: pic, alt: nameOf(who) }) : art(who)] : []), make('div', { className: 'talk-box' }, ...(who ? [make('strong', { textContent: nameOf(who) })] : []), make('p', { className: lines ? '' : 'unwritten', textContent: text }), edit, make('span', { className: 'next' })));
          };
          const go = () => { if (!live || mine !== token) return; if (written(key)?.[i + 1]) { i++; M.sound('tick'); return draw(); } box.remove(); M.sound('tick'); done(); };
          box.addEventListener('click', go);
          box.tabIndex = 0;
          box.addEventListener('keydown', e => { if (e.target === box && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); go(); } });
          draw();
          layer.append(box);
          box.focus({ preventScroll: true });
        });
      },
      // options: [value, label] for plain instructions, or [value, null, key] for one that's a slot.
      ask(title, options) {
        const mine = token, box = make('div', { className: 'ask-story' });
        return new Promise(done => {
          const draw = () => box.replaceChildren(...(title ? [make('p', { textContent: title })] : []), ...options.map(([value, label, key]) => {
            const lines = key && written(key), b = button(label || (lines ? names(lines[0]) : `In progress: ${slots.get(key)}`), 'wide-button', () => { if (!live || mine !== token) return; box.remove(); M.sound('tap'); done(value); });
            return key ? make('div', { className: 'row' }, b, button('Write', 'small-button quiet', () => author(key, draw, true))) : b;
          }));
          draw();
          layer.append(box);
        });
      },
      // Words that are only instructions, across the middle for a moment.
      async flash(text, ms = 1400) { const el = make('div', { className: 'flash', textContent: text }); layer.append(el); await g.wait(ms); el.remove(); },
      panel(...kids) { const p = make('div', { className: 'story-panel' }, ...kids); layer.append(p); return p; },
      // Someone joins. They're there in later chapters.
      async join(id) {
        if (g.has('u' + id)) return;
        g.flag('u' + id);
        M.sound('win');
        const card = make('div', { className: 'race-card joined' }, art(id), make('h2', { textContent: `${nameOf(id)} joined you` }));
        layer.append(card);
        await new Promise(done => card.append(button('OK', 'main-button', () => { card.remove(); done(); })));
      },
      friends: () => (settle(), story.flags).filter(f => /^u\d+$/.test(f)).map(f => +f.slice(1)),
      menu, quit
    };

    /* ---------- savings that are invested ---------- */
    // The amount is the number stk, and what it's in is inv. It moves once for every new part of the story.
    const yen = n => `\u00a5${n.toLocaleString('en-US')}`;
    g.yen = yen;
    g.invest = (kind, n) => { g.num('inv', kind); g.num('stk', n); g.num('tik', 0); g.unflag('dip'); g.hud(); };
    function market() {
      const kind = g.num('inv'), was = g.num('stk'), [name, move] = FUNDS[kind - 1] || [];
      if (!was || !name) return;
      const age = g.num('tik') + 1, now = Math.min(99999, Math.round(was * move(age) / 10) * 10), by = Math.round((now / was - 1) * 100), strip = make('div', { className: 'market' + (now < was ? ' down' : ''), textContent: `${name} ${by < 0 ? '\u2212' : '+'}${Math.abs(by)}%: ${yen(now)}` });
      g.num('tik', age);
      g.num('stk', now);
      if (now < was) g.flag('dip'); else g.unflag('dip');
      if (!now) g.num('inv', 0);
      g.hud();
      layer.append(strip);
      M.sound(now < was ? 'bad' : 'coin');
      setTimeout(() => strip.remove(), 5200);
    }
    // Points, and what to spend them on. Not shown while there's something to dodge.
    const CALM = ['home', 'hall', 'street', 'shibuya', 'lobby', 'wrong', 'office', 'choice', 'escape', 'alley', 'roof', 'away', 'mentor', 'dojo'];
    function pointsButton() { const b = button('', 'stock points', () => g.shop()); b.append(M.suitMark(4), g.num('pnt').toLocaleString('en-US')); b.setAttribute('aria-label', `${g.num('pnt')} points`); return b; }
    g.shop = first => PokemonStory.shop(g, first);
    function sell() {
      const n = g.num('stk'), d = dialog(FUNDS[g.num('inv') - 1][0], make('p', { textContent: `Worth ${yen(n)}.` }), button(`Sell for ${yen(n)}`, 'main-button', () => { d.close(); g.num('stk', 0); g.num('inv', 0); g.pay(-n); M.sound('coin'); }), button('Keep it', 'plain wide', () => d.close()));
    }

    /* ---------- what you're carrying, and what it does to you ---------- */
    // Things you own are flags like bcoffee6, with how much is left. The one in your hand is xcoffee.
    const body = { sip: 0, next: 9, rumble: 0, growl: 8, hop: 0, puff: 0, ease: 0 };
    g.body = body;
    Object.defineProperty(g, 'hand', { get: () => Object.keys(items).find(key => g.has('x' + key)) || '' });
    const owned = () => Object.keys(items).filter(key => g.num('b' + key));
    const holdIt = key => { story.flags = story.flags.filter(f => !(f[0] === 'x' && items[f.slice(1)])); if (key) story.flags.push('x' + key); save(); g.handed?.(); };
    g.carry = (key, n = 1) => { g.num('b' + key, n); holdIt(key); };
    g.lose = key => { g.num('b' + key, 0); holdIt(g.hand === key ? owned()[0] : g.hand); };
    // Put away what's in their hand. It stays with them.
    g.rest = () => holdIt('');
    g.useHand = () => { const key = g.hand; if (key && body.sip <= 0) items[key].use?.(g); };
    // A sip: more coffee means faster, and a stomach that complains.
    g.sip = key => { const it = items[key], left = g.num('b' + key); if (left < 2) return; body.sip = .8; body.next = 11; M.sound('glug'); g.num('b' + key, left - 1); g.num('buzz', Math.max(0, Math.min(6, g.num('buzz') + (it.buzz || 0)))); g.num('tummy', Math.max(0, Math.min(8, g.num('tummy') + (it.tummy || 0)))); if (it.hop) body.hop = 12; g.handed?.(); };
    g.speed = () => (1 + g.num('buzz') * .13) * (body.rumble > 0 ? .4 : 1) * (items[g.hand]?.heavy ? .82 : 1);
    g.live = living;
    g.words = (key, otherwise) => { const w = written(key); return w ? names(w.join(' ')) : otherwise; };
    function living(dt) {
      body.sip -= dt; body.rumble -= dt; body.hop -= dt; body.puff -= dt; body.ease += dt;
      const key = g.hand;
      if (items[key]?.drink && g.num('b' + key) > 1 && (body.next -= dt) < 0) g.sip(key);
      if (body.ease > 24) { body.ease = 0; if (g.num('buzz')) g.num('buzz', g.num('buzz') - 1); }
      const t = g.num('tummy');
      if (t >= 3 && (body.growl -= dt) < 0) { body.growl = 15 - t; body.rumble = 1.4; M.sound('grr'); }
    }
    // The main character, with what's in their hand, shaking when their stomach does.
    g.me = (k, look, x, y, size, o = {}) => {
      const face = o.flip === false ? -1 : 1, key = g.hand, it = items[key], shake = body.rumble > 0 ? Math.sin(g.t * 46) * 3 : 0, drinking = body.sip > 0 && it?.drink;
      k.mon(look, x + shake, y, size, { ...o, turn: (o.turn || 0) - (drinking ? face * .13 : 0), tall: (o.tall || 1) * (body.rumble > 0 ? .94 : 1) });
      if (it) { const { c } = k; c.save(); c.translate(x + face * size * (drinking ? .24 : .34) + shake, y - (o.lift || 0) - size * (drinking ? .62 : .36)); c.scale(face * size / 150, size / 150); if (drinking) c.rotate(-1.1); it.draw(k, g, g.t); c.restore(); }
      if (body.rumble > 0) for (let i = 0; i < 3; i++) { const { c } = k, q = (g.t * 1.4 + i / 3) % 1, X = x + (i - 1) * size * .3, Y = y - size * .35 - q * 34; c.globalAlpha = 1 - q; k.line('#22222b', 7, [X - 9, Y], [X - 3, Y - 7], [X + 3, Y + 5], [X + 9, Y - 3]); k.line('#f8b038', 3.5, [X - 9, Y], [X - 3, Y - 7], [X + 3, Y + 5], [X + 9, Y - 3]); c.globalAlpha = 1; }
    };
    // What's in your hand, along the bottom: tap it to use it.
    function handBar() {
      const el = make('div', { className: 'in-hand' });
      const draw = () => {
        const key = g.hand, it = items[key], bag = owned();
        el.hidden = !bag.length;
        if (!it) { if (bag.length) el.replaceChildren(button('Take out', 'small-button', () => { holdIt(bag[0]); M.sound('tap'); })); return; }
        const pic = make('canvas', { width: 88, height: 88 }), x = pic.getContext('2d'), left = g.num('b' + key), verb = typeof it.verb === 'function' ? it.verb(g) : it.verb;
        x.translate(44, 46); x.scale(1.35, 1.35); it.draw(brush(x, 88), g, 0);
        const use = button('', 'use', g.useHand);
        use.append(pic, make('span', {}, make('strong', { textContent: it.name }), make('small', { textContent: verb })), ...(it.full ? [make('i', { className: 'fill' }, make('b', { style: `height:${(left - 1) / (it.full - 1) * 100}%` }))] : []));
        el.replaceChildren(use, button(bag.length > 1 ? 'Change' : 'Put away', 'small-button', () => { holdIt([...bag, ''][bag.indexOf(key) + 1]); M.sound('tap'); }));
      };
      g.handed = draw;
      draw();
      return el;
    }

    /* A place to walk around in. things(): [{ x, y, label, run, box, exit, next, small }]. Tapping something, or its label,
       walks there and uses it. box: where it is, x0 y0 x1 y1. exit: it leads somewhere. next: it's what to do now, with a yellow dot.
       small: something to try, with a fainter dot. hint(): what they think when nothing's happened for a while. */
    g.walk = function ({ wide, start, wear, size: tall = 150, floor = 520, back, draw, front, things, speed = 260, low = 40, high, hint }) {
      let x = start, to = start, then = null, face = 1, busy = 0, stepping = 0, tags = [], cam = 0, over = null, idle = 0, spot = null, slide = 0, thought = null;
      const world = () => Math.max(wide, view()), end = () => high ?? wide - 40;
      const dressed = () => ({ id: story.hero, ...wear() });
      const layerOf = make('div', { className: 'tags' }), edges = [-1, 1].map(s => { const b = button(s < 0 ? '\u25c0' : '\u25b6', 'edge ' + (s < 0 ? 'to-left' : 'to-right'), () => { if (busy) return; idle = 0; then = null; to = Math.max(low, Math.min(end(), x + s * view() * .62)); }); b.setAttribute('aria-label', s < 0 ? 'Walk left' : 'Walk right'); return b; });
      const holding = handBar(), boxOf = o => o.box || [o.x - 60, (o.y ?? 250) + 44, o.x + 60, floor];
      layer.append(layerOf);
      const by = o => o.stand ?? o.x; // where to stand to reach it
      const visit = thing => { if (busy) return; idle = 0; to = Math.max(low, Math.min(end(), by(thing))); then = thing; spot = null; };
      async function run(thing) { busy++; layerOf.hidden = true; await thing.run(); busy--; layerOf.hidden = busy > 0; idle = 0; fresh(); }
      function fresh() {
        tags = things().map(thing => { const b = button(thing.label, 'tag', () => visit(thing)); b.thing = thing; return b; });
        thought = null;
        layerOf.replaceChildren(...tags, ...edges, holding);
        holding.isConnected && g.handed();
      }
      fresh();
      // A thought over their head. Tapping it does something about it.
      const think = (text, act) => { thought?.remove(); thought = button(text, 'thought', () => { thought?.remove(); thought = null; idle = 0; act?.(); }); layerOf.append(thought); };
      const found = (px, py) => tags.map(b => b.thing).filter(o => { const [a, b, c, d] = boxOf(o); return px > a - 8 && px < c + 8 && py > b - 8 && py < d + 8; }).sort((p, q) => { const [a, b, c, d] = boxOf(p), [e, f, h, i] = boxOf(q); return (c - a) * (d - b) - (h - e) * (i - f); })[0];
      // The one thing close enough to say what it does. The rest only have a small dot.
      const close = () => over || (busy ? null : then || tags.map(b => b.thing).filter(o => Math.abs(by(o) - x) < 95).sort((p, q) => Math.abs(by(p) - x) - Math.abs(by(q) - x))[0]) || null;
      const dot = (k, thing, t) => { const { c } = k, [a, q, d, e] = boxOf(thing), X = (a + d) / 2, Y = Math.max(q + 14, Math.min((q + e) / 2, q + 90)), n = 3.4 + Math.sin(t * 2.6 + a) * .8; c.globalAlpha = thing.small ? .5 : .8; k.oval('rgba(20,24,44,.55)', X, Y, n + 2, n + 2); k.oval(thing.next ? '#ffe28c' : '#fff', X, Y, n, n); c.globalAlpha = 1; };
      g.stage((k, t, dt) => {
        const quick = speed * g.speed();
        if (Math.abs(to - x) > 4) { const step = Math.sign(to - x) * Math.min(Math.abs(to - x), quick * dt); x += step; face = Math.sign(step) || face; stepping += dt * g.speed(); idle = 0; } else { stepping = 0; spot = null; if (then && !busy) { const thing = then; then = null; if (thing.stand) face = Math.sign(thing.x - x) || face; run(thing); } }
        if (!busy) { living(dt); idle += dt; if (idle > 12 && !thought && hint) { const h = hint(); if (h) think(...[].concat(h)); } }
        const v = view(), room = world();
        cam = Math.max(0, Math.min(room - v, x - v / 2));
        slide = room > wide ? 0 : cam;
        PokemonStory.where = () => slide;
        g.lay(back.name, -slide, room, back.paint);
        c.save();
        c.translate(-slide, 0);
        draw?.(k, t, dt, x);
        const near = close();
        if (!busy) tags.forEach(b => { if (b.thing !== near) dot(k, b.thing, t); });
        if (spot !== null) { c.strokeStyle = '#f8d038'; c.lineWidth = 5; c.beginPath(); c.ellipse(spot, floor + 4, 20 + Math.sin(t * 8) * 5, 7, 0, 0, 7); c.stroke(); }
        const hop = body.hop > 0 ? 3.2 : 1;
        if (stepping && g.num('buzz') > 1) for (let i = 0; i < 3; i++) k.line('rgba(255,255,255,.75)', 4, [x - face * (70 + i * 10), floor - 34 - i * 28], [x - face * (104 + i * 10 + g.num('buzz') * 7), floor - 34 - i * 28]);
        g.me(k, g.ready(dressed()), x, floor, tall, { flip: face > 0, lift: stepping ? Math.abs(Math.sin(stepping * 11)) * 8 * hop : 0, turn: stepping ? Math.sin(stepping * 11) * .04 : 0, tall: 1 + Math.sin(t * (2.4 + g.num('buzz'))) * .008 });
        front?.(k, t, dt, x);
        c.restore();
        g.at_ = x - slide;
        // Only the label of what's close shows, just over it.
        const scale = H / HIGH;
        tags.forEach(b => {
          const mine = b.thing === near;
          b.classList.toggle('near', mine);
          if (!mine && document.activeElement !== b) return;
          const w = b.offsetWidth, h = b.offsetHeight, px = (b.thing.x - slide) * scale, top = Math.max(52, Math.min((b.thing.y ?? 250) * scale + 6, (Math.abs(b.thing.x - x) < tall ? floor - tall - 14 : floor - 30) * scale - h));
          b.style.transform = `translate(${Math.max(6, Math.min(W - w - 6, px - w / 2))}px, ${top}px)`;
        });
        edges[0].hidden = slide < 12 || wide <= v; edges[1].hidden = slide > room - v - 12 || wide <= v;
        if (thought) { const w = thought.offsetWidth, px = (x - slide) * scale; thought.style.transform = `translate(${Math.max(6, Math.min(W - w - 6, px - w * .3))}px, ${Math.max(50, (floor - tall) * scale - thought.offsetHeight - 26)}px)`; }
      }, {
        down(px, py) { if (busy) return; idle = 0; py += rise; const wx = px + slide; if (Math.abs(wx - x) < tall * .34 && py > floor - tall && py < floor + 10 && g.hand) return g.useHand(); const thing = found(wx, py); if (thing) return visit(thing); then = null; to = spot = Math.max(low, Math.min(end(), wx)); },
        hover(px, py) { over = busy ? null : found(px + slide, py + rise) || null; el.style.cursor = over ? 'pointer' : ''; }
      });
      return { fresh, think, get x() { return x; }, set x(n) { x = to = n; }, limit(n) { high = n; }, async busy(run) { busy++; layerOf.hidden = true; await run(); busy--; layerOf.hidden = busy > 0; idle = 0; fresh(); } };
    };

    /* ---------- writing ---------- */
    function author(key, done, one = false) {
      const area = make('textarea', { value: (written(key) || []).join('\n\n'), rows: one ? 2 : 6 });
      area.setAttribute('aria-label', 'Dialogue');
      const d = dialog(slots.get(key) || key, area, make('p', { className: 'small', textContent: one ? 'Names: {me} {neighbor} {interviewer}' : 'Leave an empty line to start a new box. Names: {me} {neighbor} {interviewer}' }),
        button('Save', 'main-button', () => { const text = area.value.replace(/\r/g, ''); write(key, one ? [text.replace(/\s*\n\s*/g, ' ').trim()].filter(Boolean) : text.split(/\n\s*\n/).map(s => s.trim()).filter(Boolean)); d.close(); done(); }), button('Cancel', 'plain wide', () => d.close()));
      area.focus();
    }
    function allWords() {
      const list = make('div', { className: 'all-words' }), box = make('textarea', { readOnly: true, hidden: true }), count = make('p', { className: 'small' });
      const draw = () => { count.textContent = `${[...slots.keys()].filter(written).length} of ${slots.size} written`; list.replaceChildren(...[...slots].map(([key, note]) => { const b = button('', 'wide-button', () => author(key, draw, /\.pick\d*/.test(key))); b.append(make('strong', { textContent: note }), make('small', { textContent: written(key)?.join(' ') || 'In progress' })); return b; })); };
      draw();
      const d = dialog('Dialogue', count, list, button('Copy all', 'main-button', async () => { try { await navigator.clipboard.writeText(script()); toast('Copied.'); } catch { box.hidden = false; box.value = script(); box.select(); } }), box, button('Done', 'plain wide', () => d.close()));
      d.classList.add('words-box');
    }

    /* ---------- the menu ---------- */
    // While a part is played, all of this is behind one button.
    function pause() {
      if (halted || document.querySelector('dialog[open]')) return;
      halted = true;
      PokemonStory.openMenu(g, { jump: jumpTo, chapters: menu, words: allWords, skip: () => (g.skip || scenes[story.now].skip || onward)(g), hero: become, deck() { try { sessionStorage.setItem(BACK, story.now); } catch { /* then it comes back to the chapters */ } location.hash = 'deck'; } });
    }
    // Someone else takes over. The floor stays the same, and if they already had a part, the one before them takes it.
    function become(id) {
      const floor = PokemonStory.floorOf(g), was = story.hero;
      if (!g.num('flr')) g.num('flr', floor);
      story.flags = story.flags.map(f => /^[nircu]\d+$/.test(f) && +f.slice(1) === id ? f[0] + was : f);
      story.hero = id;
      settle();
      save();
      if (CALM.includes(story.now)) g.hud(); else g.go(story.now);
    }
    // The journal stops the story while it's open, the way the menu does.
    PokemonStory.freeze = () => { halted = true; };
    const keys = e => { if (e.key === 'Escape' && document.body.classList.contains('campaign') && !document.querySelector('dialog[open]')) { e.preventDefault(); pause(); } };
    addEventListener('keydown', keys);
    function begin() {
      let me = 0;
      const most = reached();
      const who = make('div', { className: 'who-now' }), start = button('Start', 'main-button', () => { story = { hero: me, step: 0, money: 1840, flags: (story?.flags || []).filter(f => /^(pnt|top)\d+$/.test(f)) };
        g.num('top', most); save(); g.go('opening'); });
      start.disabled = true;
      head();
      // The bars above and below go, so there's room to see everyone. What's picked shows along the bottom.
      document.body.classList.add('choosing');
      const foot = make('div', { className: 'panel who-foot', hidden: true }, who, start);
      root.replaceChildren(make('div', { className: 'who-head' }, button('Back', 'small-button quiet', () => story ? menu() : quit()), make('h2', { textContent: 'Pick your main character' })), PokemonStory.whoPicker(0, id => { me = id; foot.hidden = start.disabled = false; PokemonStory.whoNow(who, id); }), foot);
    }
    // Parts open up as they're reached, and stay open after starting over (the number top).
    // #play=story.test opens all of them in this browser, for trying things out. story.testoff undoes that.
    const TEST = 'pokemon-story-test', testing = () => { try { return !!localStorage.getItem(TEST); } catch { return false; } };
    const reached = () => story ? Math.max(story.step, g.num('top')) : 0, open_to = s => testing() || s.step <= reached();
    // A part's buttons, or a lock for a chapter that hasn't been reached.
    const LOCK = '<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M4 0h4v1H4zM3 1h2v4H3zM7 1h2v4H7zM1 5h10v7H1z"/></svg>';
    const chapterList = (ch, each) => { const list = parts(ch).filter(([, s]) => open_to(s)); if (list.length) return list.map(each); const p = make('p', { className: 'chapter-locked' }); p.innerHTML = LOCK; p.append('Locked'); return [p]; };
    // Every part, in order, to go straight to.
    const parts = ch => Object.entries(scenes).filter(([, s]) => s.chapter === ch.n).sort((a, b) => a[1].step - b[1].step), to = (ch, key) => { ch.ready?.(g, key); g.go(key); };
    // Skipping goes to the next part in the order they're played.
    // Which piece of music each part has.
    const SCORE = { opening: 'commute', home: 'home', hall: 'home', street: 'commute', train: 'commute', shibuya: 'commute', lobby: 'office', wrong: 'office', office: 'office', interview: 'interview', battle: 'battle', choice: 'choice', escape: 'escape', down: 'escape', up: 'escape', floors: 'escape', alley: 'escape', roof: 'escape', fly: 'sky', dive: 'sky', ski: 'sky', boat: 'chase', bike: 'chase', rails: 'chase', away: 'away', mentor: 'dojo', dojo: 'dojo', attack: 'attack' };
    const NEXT = { opening: 'home', home: 'street', hall: 'street', street: 'train', train: 'shibuya', shibuya: 'lobby', lobby: 'office', wrong: 'office', office: 'interview', interview: 'battle', battle: 'choice', choice: 'escape', escape: 'floors', alley: 'bike', roof: 'fly', away: 'mentor', mentor: 'dojo', dojo: 'attack' };
    const onward = () => { const key = NEXT[story.now]; if (!key || !scenes[key]) return menu(); const ch = chapters.find(ch => ch.n === scenes[key].chapter); if (scenes[key].chapter !== scenes[story.now].chapter || key === 'street') to(ch, key); else g.go(key); };
    function jumpTo() {
      const d = dialog('Jump to', make('div', { className: 'jump-list' }, ...chapters.flatMap(ch => [make('h3', { textContent: ch.name }), ...chapterList(ch, ([key, s]) => { const b = button(s.name, 'wide-button', () => { d.close(); to(ch, key); }); b.setAttribute('aria-current', key === story.now); return b; })])), button('Cancel', 'plain wide', () => d.close()));
      d.querySelector('[aria-current=true]')?.scrollIntoView({ block: 'center' });
    }
    // The furthest part reached.
    const latest = () => Object.entries(scenes).filter(([, s]) => s.step <= story.step).sort((a, b) => b[1].step - a[1].step)[0][0];
    function menu() {
      token++;
      document.body.classList.remove('campaign', 'choosing');
      PokemonMusic.scene('home');
      g.leave?.();
      g.leave = null;
      drawing = null;
      story = PokemonStore.load().play?.story || null;
      if (!story) return begin();
      const last = latest();
      head();
      root.replaceChildren(make('div', { className: 'story-menu' }, make('div', { className: 'window story-who' }, art(story.hero), make('div', {}, make('strong', { textContent: nameOf(story.hero) }), make('small', { textContent: `\u00a5${story.money.toLocaleString('en-US')}` }), make('div', { className: 'faces-row' }, ...g.friends().slice(0, 8).map(id => art(id))))),
        button('Continue', 'main-button', () => g.go(last)), button(`Points: ${g.num('pnt').toLocaleString('en-US')}`, 'wide-button', () => g.shop().then(menu)), button('Write the dialogue', 'wide-button', allWords),
        make('p', { className: 'mini-status', textContent: 'Under construction' }),
        ...chapters.map(ch => make('section', {}, make('h2', { textContent: ch.name }), make('div', { className: 'theme-list' }, ...chapterList(ch, ([key, s]) => button(s.name, 'wide-button', () => to(ch, key)))))),
        button('Start over', 'plain wide', () => { const d = dialog('Start over?', make('p', { textContent: 'You\u2019ll go back to the beginning. Your dialogue stays.' }), button('Start over', 'main-button', () => { d.close(); begin(); }), button('Cancel', 'plain wide', () => d.close())); })));
    }
    if (/^test(off)?$/.test(part)) { try { if (part === 'test') localStorage.setItem(TEST, '1'); else localStorage.removeItem(TEST); } catch { /* then it stays as it was */ } toast(part === 'test' ? 'Every part is open in this browser.' : 'Parts are locked again.'); part = ''; }
    frame = requestAnimationFrame(loop);
    menu();
    // Back from the deck, to the part that was being played.
    let back = null;
    try { back = sessionStorage.getItem(BACK); sessionStorage.removeItem(BACK); } catch { /* nothing kept */ }
    if (!part && story && scenes[back]) g.go(back);
    // Straight to one part, from a link.
    // floors7 is the seventh of the floors.
    const level = +(/^floors([1-7])$/.exec(part) || [])[1];
    if (part === 'now' && story) g.go(latest());
    if (part === 'points' && story) g.shop().then(menu);
    if (level) part = 'floors';
    // Without a main character, or not that far yet, a link ends at the page before it.
    if (scenes[part] && (story ? open_to(scenes[part]) : testing())) { if (!story) { story = { hero: any(deck.who), step: 0, money: 1840, flags: [] }; save(); } chapters.find(ch => ch.n === scenes[part].chapter)?.ready?.(g, part); if (level) g.num('lv', level); g.go(part); }
    return () => { live = false; token++; PokemonStory.freeze = null; removeEventListener('keydown', keys); document.body.classList.remove('campaign', 'choosing'); g.leave?.(); PokemonMusic.scene(null); cancelAnimationFrame(frame); watch.disconnect(); };
  }

  M.add('story', { name: 'Story', need: 0, color: '#5a4a8c', note: 'Under construction', how: ['Tap where you want to go.'], start: open,
    icon: ['............', '.....##.....', '....####....', '...######...', '..########..', '.##########.', '..########..', '..##.##.##..', '..##.##.##..', '..######.#..', '..######.#..', '............'] });
  return { slots, items, FUNDS, lines(list) { Object.entries(list).forEach(([key, note]) => slots.set(key, note)); }, scene(key, s) { scenes[key] = s; }, chapter(ch) { chapters.push(ch); }, scenes, script };
})();
