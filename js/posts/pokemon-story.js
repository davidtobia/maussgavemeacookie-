/* Story mode: the part every chapter runs on. The chapters are pokemon-story-1.js and on.
   David writes all the dialogue. Every place for it is a slot with a key and a note on what goes there. An empty one
   shows "In progress" and can be written in while playing. What's typed stays in this browser until it's copied out;
   once it's final it goes in WORDS here. In the words, {me}, {neighbor} and {interviewer} turn into names. */
const PokemonStory = (() => {
  const M = PokemonMinis, { make, button, dialog, toast, nameOf, art, any, mix } = M;
  const WORDS = {};
  const DRAFT = 'pokemon-story-words';
  const slots = new Map(), scenes = {}, chapters = [];
  const draft = () => { try { return JSON.parse(localStorage.getItem(DRAFT)) || {}; } catch { return {}; } };
  const written = key => { const d = draft(); return d[key]?.length ? d[key] : WORDS[key] || null; };
  function write(key, lines) { const d = draft(); if (lines.length) d[key] = lines; else delete d[key]; try { localStorage.setItem(DRAFT, JSON.stringify(d)); } catch { toast('This browser isn\u2019t saving. Copy your words before you leave.'); } }
  // Everything there is to write, with what's written so far, to send on.
  const script = () => [...slots].map(([key, note]) => `[${key}] ${note}\n${(written(key) || ['']).join('\n\n')}\n`).join('\n');

  /* ---------- drawing ---------- */
  // Every scene is drawn 600 units high. k.mon draws someone standing with their feet at x, y.
  const HIGH = 600;
  function brush(c, W, seed = 7) {
    const k = PokemonScenes.kit(c, W, HIGH, seed);
    k.box = (color, x, y, w, h) => { c.fillStyle = color; c.fillRect(x, y, w, h); };
    k.round = (color, x, y, w, h, r = 6) => { c.fillStyle = color; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); };
    k.line = (color, wide, ...pts) => { c.strokeStyle = color; c.lineWidth = wide; c.lineCap = c.lineJoin = 'round'; c.beginPath(); pts.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.stroke(); };
    k.text = (words, x, y, size, color = '#fff', edge = '#282830', align = 'center') => { c.font = `${size}px DotGothic16, monospace`; c.textAlign = align; c.textBaseline = 'middle'; if (edge) { c.lineWidth = Math.max(3, size * .18); c.lineJoin = 'round'; c.strokeStyle = edge; c.strokeText(words, x, y); } c.fillStyle = color; c.fillText(words, x, y); };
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
  function open({ root, deck, quit, head }) {
    let rise = 0, tools = [], live = true, token = 0, frame = 0, drawing = null, last = 0, W = 600, H = 600, ratio = 1, k, story = null, hands = {};
    const el = make('canvas', { className: 'race' }), layer = make('div', { className: 'story-layer' }), hud = make('div', { className: 'story-hud' });
    const c = el.getContext('2d'), looks = new Map(), backs = new Map();
    const view = () => W / H * HIGH;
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
      const dt = Math.min(.05, (t - last) / 1000 || 0);
      last = t;
      if (!drawing || !k) return;
      const s = H / HIGH * ratio;
      c.setTransform(s, 0, 0, s, 0, 0);
      c.imageSmoothingQuality = 'high';
      g.t += dt;
      // The picture moves up while there are words at the bottom, so nobody is behind them.
      const words = layer.querySelector('.talk, .ask-story, .raise'), up = words ? Math.max(0, words.offsetHeight / H * HIGH - 22) : 0;
      rise += (up - rise) * Math.min(1, dt * 9);
      c.fillStyle = '#20222c';
      c.fillRect(0, 0, view(), HIGH);
      c.translate(0, -rise);
      drawing(k, g.t, dt);
    }
    const spot = e => { const b = el.getBoundingClientRect(); return [(e.clientX - b.left) / H * HIGH, (e.clientY - b.top) / H * HIGH]; };
    el.addEventListener('pointerdown', e => { e.preventDefault(); try { el.setPointerCapture(e.pointerId); } catch { /* fine without */ } hands.down?.(...spot(e)); });
    el.addEventListener('pointermove', e => hands.move?.(...spot(e)));
    ['pointerup', 'pointercancel'].forEach(kind => el.addEventListener(kind, e => hands.up?.(...spot(e))));

    const save = () => M.change(p => { p.story = JSON.parse(JSON.stringify(story)); });
    // Parts for others, always the same ones: kept as flags like n25 for the neighbor.
    function cast(part) {
      const have = story.flags.find(f => new RegExp(`^${part}\\d+$`).test(f));
      if (have) return +have.slice(part.length);
      const taken = story.flags.filter(f => /^(n|i|r|c)\d+$/.test(f)).map(f => +f.slice(1)), id = any(deck.who.filter(id => id !== story.hero && !taken.includes(id))) || any(deck.who);
      story.flags.push(part + id);
      save();
      return id;
    }
    const names = text => text.replace(/\{me\}/g, nameOf(story.hero)).replace(/\{neighbor\}/g, () => nameOf(cast('n'))).replace(/\{interviewer\}/g, () => nameOf(cast('i'))).replace(/\{mentor\}/g, 'Squirtle');

    const g = {
      t: 0, root, deck, layer, cast, HIGH, view, nameOf, brush,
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
      wait(ms) { const mine = token; return new Promise(done => setTimeout(() => { if (live && mine === token) done(); }, ms)); },
      async look(w) { const key = JSON.stringify(w); if (!looks.has(key)) looks.set(key, PokemonPlaces.dress(w).catch(() => null)); const l = await looks.get(key); looks.get(key).now = l; return l; },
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
          paint(brush(x, wide, 23), wide);
          backs.set(name, b);
        }
        return backs.get(name);
      },
      lay(name, x, wide, paint) { const b = g.back(name, wide, paint); c.drawImage(b, x, 0, b.width / (H / HIGH * ratio), b.height / (H / HIGH * ratio)); },
      // For a mini game in the middle of a scene: call what this gives back to return to the scene.
      hold() { const was = [drawing, hands]; layer.classList.add('held'); return () => { [drawing, hands] = was; layer.classList.remove('held'); }; },
      stage(draw, touch = {}) { drawing = draw; hands = touch; g.t = 0; },
      go(name) {
        token++;
        const scene = scenes[name];
        drawing = null;
        hands = {};
        g.resized = null;
        g.goalText = '';
        tools = [];
        layer.replaceChildren();
        layer.classList.remove('held');
        rise = 0;
        root.replaceChildren(el, hud, layer);
        size();
        if (scene.step > story.step) { story.step = scene.step; save(); }
        story.now = name;
        head(button('Menu', 'small-button', menu));
        g.hud();
        Promise.resolve(scene.run(g)).catch(e => { if (live) console.error(e); });
      },
      goal(text) { g.goalText = text; g.hud(); },
      hud() {
        if (!tools) return hud.replaceChildren();
        hud.replaceChildren(make('span', { className: 'yen', textContent: `\u00a5${story.money.toLocaleString('en-US')}` }), ...(g.goalText ? [make('span', { className: 'goal', textContent: g.goalText })] : []), ...tools);
      },
      // Someone says the words in a slot, or its note while there are none. who: an id, or nothing for no portrait.
      say(key, who) {
        const mine = token, box = make('div', { className: 'talk' });
        if (!slots.has(key)) slots.set(key, '');
        let i = 0;
        return new Promise(done => {
          const draw = () => {
            const lines = written(key), text = lines ? names(lines[i]) : `In progress: ${slots.get(key)}`;
            const edit = button('Write', 'small-button', e => { e.stopPropagation(); author(key, () => { i = 0; draw(); }); });
            box.replaceChildren(...(who ? [art(who)] : []), make('div', { className: 'talk-box' }, ...(who ? [make('strong', { textContent: nameOf(who) })] : []), make('p', { className: lines ? '' : 'unwritten', textContent: text }), edit, make('span', { className: 'next' })));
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
      // Someone from the deck joins. They're there in later chapters.
      async join(id) {
        if (g.has('u' + id)) return;
        g.flag('u' + id);
        M.sound('win');
        const card = make('div', { className: 'race-card joined' }, art(id), make('h2', { textContent: `${nameOf(id)} joined you` }));
        layer.append(card);
        await new Promise(done => card.append(button('OK', 'main-button', () => { card.remove(); done(); })));
      },
      friends: () => story.flags.filter(f => /^u\d+$/.test(f)).map(f => +f.slice(1)),
      menu, quit
    };

    /* A place to walk around in. things(): [{ x, label, y, run }], and tapping one walks there first. */
    g.walk = function ({ wide, start, wear, size: tall = 150, floor = 520, back, draw, front, things, speed = 260, low = 40, high }) {
      let x = start, to = start, then = null, face = 1, busy = 0, stepping = 0, tags = [], cam = 0;
      const world = () => Math.max(wide, view()), end = () => high ?? wide - 40;
      const dressed = () => ({ id: story.hero, ...wear() });
      const layerOf = make('div', { className: 'tags' });
      layer.append(layerOf);
      async function run(thing) { busy++; layerOf.hidden = true; await thing.run(); busy--; layerOf.hidden = busy > 0; fresh(); }
      function fresh() {
        tags = things().map(thing => { const b = button(thing.label, 'tag', () => { if (busy) return; to = Math.max(low, Math.min(end(), thing.x)); then = thing; }); b.thing = thing; return b; });
        layerOf.replaceChildren(...tags);
      }
      fresh();
      g.stage((k, t, dt) => {
        if (Math.abs(to - x) > 4) { const step = Math.sign(to - x) * Math.min(Math.abs(to - x), speed * dt); x += step; face = Math.sign(step) || face; stepping += dt; } else { stepping = 0; if (then && !busy) { const thing = then; then = null; run(thing); } }
        const v = view(), room = world();
        cam = Math.max(0, Math.min(room - v, x - v / 2));
        const slide = room > wide ? 0 : cam;
        g.lay(back.name, -slide, room, back.paint);
        c.save();
        c.translate(-slide, 0);
        draw?.(k, t, dt, x);
        k.mon(g.ready(dressed()), x, floor, tall, { flip: face > 0, lift: stepping ? Math.abs(Math.sin(stepping * 11)) * 8 : 0, turn: stepping ? Math.sin(stepping * 11) * .04 : 0, tall: 1 + Math.sin(t * 2.4) * .008 });
        front?.(k, t, dt, x);
        c.restore();
        // Labels off to the side wait at the edge, and none covers another.
        const put = [], scale = H / HIGH;
        tags.map(b => ({ b, px: (b.thing.x - slide) * scale })).sort((p, q) => Math.abs(p.px - W / 2) - Math.abs(q.px - W / 2)).forEach(({ b, px }) => {
          const w = b.offsetWidth, h = b.offsetHeight, left = Math.max(4, Math.min(W - w - 4, px - w / 2));
          let top = Math.max(52, (b.thing.y ?? 250) * scale);
          for (let n = 0; n < 14 && put.some(o => left < o[0] + o[2] + 4 && left + w + 4 > o[0] && top < o[1] + h + 4 && top + h + 4 > o[1]); n++) top += 8 + h * .5;
          put.push([left, top, w]);
          b.style.transform = `translate(${left}px, ${top}px)`;
          b.classList.toggle('left', px < -10);
          b.classList.toggle('right', px > W + 10);
        });
      }, { down(px) { if (busy) return; then = null; const slide = world() > wide ? 0 : cam; to = Math.max(low, Math.min(end(), px + slide)); } });
      return { fresh, get x() { return x; }, set x(n) { x = to = n; }, limit(n) { high = n; }, async busy(run) { busy++; layerOf.hidden = true; await run(); busy--; layerOf.hidden = busy > 0; fresh(); } };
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
    function begin() {
      let me = 0;
      const start = button('Start', 'main-button', () => { story = { hero: me, step: 0, money: 1840, flags: [] }; save(); g.go('home'); }), tiles = make('div', { className: 'race-pick' }, ...deck.who.map(id => { const b = make('button', { type: 'button', className: 'who' }, art(id), make('small', { textContent: nameOf(id) })); b.addEventListener('click', () => { me = id; start.disabled = false; [...tiles.children].forEach(x => x.setAttribute('aria-pressed', x === b)); M.sound('tap'); }); return b; }));
      start.disabled = true;
      head();
      root.replaceChildren(make('h2', { className: 'ask', textContent: 'Pick your main character' }), tiles, make('div', { className: 'panel' }, start, ...(story ? [button('Cancel', 'plain wide', menu)] : [])));
    }
    function menu() {
      token++;
      drawing = null;
      story = PokemonStore.load().play?.story || null;
      if (!story) return begin();
      const last = Object.entries(scenes).filter(([, s]) => s.step <= story.step).sort((a, b) => b[1].step - a[1].step)[0][0];
      head();
      root.replaceChildren(make('div', { className: 'story-menu' }, make('div', { className: 'window story-who' }, art(story.hero), make('div', {}, make('strong', { textContent: nameOf(story.hero) }), make('small', { textContent: `\u00a5${story.money.toLocaleString('en-US')}` }), make('div', { className: 'faces-row' }, ...g.friends().slice(0, 8).map(id => art(id))))),
        button('Continue', 'main-button', () => g.go(last)), button('Write the dialogue', 'wide-button', allWords),
        make('p', { className: 'mini-status', textContent: 'Under construction. Every scene can be opened for testing.' }),
        ...chapters.map(ch => make('section', {}, make('h2', { textContent: ch.name }), make('div', { className: 'theme-list' }, ...Object.entries(scenes).filter(([, s]) => s.chapter === ch.n).sort((a, b) => a[1].step - b[1].step).map(([key, s]) => button(s.name, 'wide-button', () => { ch.ready?.(g, key); g.go(key); }))))),
        button('Start over', 'plain wide', () => { const d = dialog('Start over?', make('p', { textContent: 'The story goes back to the beginning. Your dialogue stays.' }), button('Start over', 'main-button', () => { d.close(); begin(); }), button('Cancel', 'plain wide', () => d.close())); })));
    }
    frame = requestAnimationFrame(loop);
    menu();
    return () => { live = false; token++; cancelAnimationFrame(frame); watch.disconnect(); };
  }

  M.add('story', { name: 'Story', need: 8, color: '#5a4a8c', note: 'Under construction', how: ['Pick one Pok\u00e9mon as the main character. Tap where you want to walk, or tap a label to go there.'], start: open,
    icon: ['............', '.....##.....', '....####....', '...######...', '..########..', '.##########.', '..########..', '..##.##.##..', '..##.##.##..', '..######.#..', '..######.#..', '............'] });
  return { slots, lines(list) { Object.entries(list).forEach(([key, note]) => slots.set(key, note)); }, scene(key, s) { scenes[key] = s; }, chapter(ch) { chapters.push(ch); }, scenes, script };
})();
