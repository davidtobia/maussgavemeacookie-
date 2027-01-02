/* Pokemon game: meet them one at a time in different settings, and rate each one.
   Ratings go straight into PokemonStore, so the sorter always shows the same choices. */
(() => {
  const { labels, offered, marks, REGIONS, TYPES, make, icon } = PokemonStore;
  const { SCENES } = PokemonScenes;
  const GAME_KEY = 'pokemon-game-v1', STINT = 8, REMIND = 25;
  const $ = id => document.getElementById(id);
  const calm = matchMedia('(prefers-reduced-motion: reduce)');

  let state = PokemonStore.load();
  let trip = { scene: 0, again: false, met: [], next: [], skipped: [], card: false, system: false, goal: null };   // next: who is up, for coming back from the sorter
  try {
    const t = JSON.parse(localStorage.getItem(GAME_KEY));
    if (SCENES[t.scene]) trip.scene = t.scene;
    trip.again = t.again === true;
    trip.card = t.card === true;
    if (t.goal?.left > 0 && t.goal.total >= t.goal.left) trip.goal = { left: t.goal.left, total: t.goal.total };   // how many they said they'd do
    trip.system = t.system === true;   // has chosen between thumbs and tiers
    ['met', 'next', 'skipped'].forEach(key => { if (Array.isArray(t[key])) trip[key] = t[key].filter(n => Number.isInteger(n) && POKEMON[n - 1]); });
  } catch { /* first visit */ }
  const keepTrip = () => { try { localStorage.setItem(GAME_KEY, JSON.stringify(trip)); } catch { /* the link still works */ } };

  let queue = [], current = 0, playing = false, remindedAt = 0, hintLeft = 0;
  const undoList = [], skipped = new Set(trip.skipped);   // skipped only lasts for this trip
  const tiered = () => state.scale === 'tiers';

  const inPack = (id, by, value) => by === 'gen' ? POKEMON[id - 1][1] === value : POKEMON[id - 1][2].includes(value);
  const picked = () => state.by === 'gen' ? state.gens : state.games;
  const all = POKEMON.map((_, i) => i + 1);
  const pool = () => all.filter(id => picked().some(v => inPack(id, state.by, v)));
  const waiting = () => {
    const met = new Set(trip.met);
    return pool().filter(id => !skipped.has(id) && (trip.again ? !met.has(id) : !marks(state)[id]));
  };

  // Read fresh before each change, so a sorter open in another tab is never overwritten.
  function change(edit) {
    state = PokemonStore.load();
    edit(state);
    memoryOnly = !PokemonStore.save(state);
    drawSave();
  }
  let memoryOnly = false;
  function drawSave() {
    const due = PokemonStore.unsaved(state) >= 20 || memoryOnly;
    $('save').classList.toggle('due', due);
  }

  /* ---------- the setting ---------- */
  function paintScene() { PokemonScenes.paint($('scene'), trip.scene, innerWidth, innerHeight); }
  let motes = [];
  function resetMotes() {
    const { drift } = SCENES[trip.scene];
    motes = Array.from({ length: 30 }, () => ({ x: Math.random(), y: Math.random(), s: 1.2 + Math.random() * 2.4, v: 0.5 + Math.random(), p: Math.random() * 7, color: drift[Math.floor(Math.random() * drift.length)] }));
  }
  let lastTime = 0;
  function drawMotes(now) {
    requestAnimationFrame(drawMotes);
    if (now - lastTime < 32) return;
    const dt = Math.min(0.1, (now - lastTime) / 1000);
    lastTime = now;
    const canvas = $('drift'), c = canvas.getContext('2d'), W = canvas.width, H = canvas.height;
    c.clearRect(0, 0, W, H);
    if (calm.matches) return;
    const { motion } = SCENES[trip.scene];
    motes.forEach(m => {
      m.y += dt * m.v * (motion === 'fall' ? 0.09 : motion === 'rise' ? -0.09 : -0.012);
      m.x += Math.sin(now / 1500 + m.p) * dt * 0.02;
      m.y = (m.y + 1) % 1;
      m.x = (m.x + 1) % 1;
      c.globalAlpha = motion === 'fall' ? 0.8 : 0.35 + 0.35 * Math.sin(now / 700 + m.p);
      c.fillStyle = m.color;
      c.beginPath();
      c.arc(m.x * W, m.y * H, m.s, 0, 7);
      c.fill();
    });
  }
  function fit() {
    $('drift').width = innerWidth;
    $('drift').height = innerHeight;
    paintScene();
  }
  // The Pokemon stands on the ground just above the panel, as big as the space between the name and the panel allows.
  // Measured, because the panel's height depends on the phone, the text size and the rating system.
  const footer = $('play').querySelector('footer'), plate = document.querySelector('.plate');
  function stand() {
    if ($('play').hidden) return;
    const beside = getComputedStyle(footer).getPropertyValue('--beside').trim() === '1', { style } = $('game');   // held sideways, the panel is on the right
    const top = $('top').getBoundingClientRect().bottom, wide = beside ? footer.getBoundingClientRect().left : innerWidth;
    const kind = $('kind'), floor = beside ? $('field').getBoundingClientRect().bottom : Math.min(footer.getBoundingClientRect().top, kind.offsetParent ? kind.getBoundingClientRect().top : Infinity);
    const name = trip.card ? 0 : plate.offsetHeight, room = floor - top;
    const size = Math.max(90, Math.min(wide * .88, 440, room - Math.max(name * .55, 12)));
    const feet = floor - 6 - Math.max(0, room - name - size) * .3;
    style.setProperty('--size', `${Math.round(size)}px`);
    style.setProperty('--feet', `${Math.round(feet)}px`);
    style.setProperty('--panel', `${Math.round(innerHeight - floor)}px`);
    style.setProperty('--lift', `${Math.round(Math.max(0, Math.min(innerHeight - floor, innerHeight * .725 - feet)))}px`);
  }
  new ResizeObserver(stand).observe(footer);
  new ResizeObserver(stand).observe(plate);
  addEventListener('resize', stand);
  let fitTimer;
  addEventListener('resize', () => { clearTimeout(fitTimer); fitTimer = setTimeout(fit, 120); });

  /* ---------- going somewhere new ---------- */
  const lives = (id, scene) => POKEMON[id - 1][3].some(t => SCENES[scene].types.includes(t)) || (scene === 0 && POKEMON[id - 1][7] > 0);
  const shuffle = list => {
    for (let i = list.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [list[i], list[j]] = [list[j], list[i]]; }
    return list;
  };
  function travel(first) {
    const left = waiting();
    if (!left.length) return finish();
    let options = SCENES.map((_, i) => ({ i, ids: left.filter(id => lives(id, i)) })).filter(o => o.ids.length);
    if (options.length > 1) options = options.filter(o => o.i !== trip.scene);
    // Fuller places are likelier, so no setting is left with a long tail at the end.
    let roll = Math.random() * options.reduce((n, o) => n + o.ids.length, 0);
    const next = options.find(o => (roll -= o.ids.length) < 0) || options[0];
    const from = trip.scene;
    trip.scene = next.i;
    keepTrip();
    queue = shuffle(next.ids).slice(0, STINT);
    queue.forEach(preload);

    const due = PokemonStore.unsaved(state);
    if (!first && due >= REMIND && due - remindedAt >= REMIND) {
      remindedAt = due;
      hint('Tap Save to get your save code', 4);
    }
    if (trip.scene !== from || first) changeScene();
    show(queue.shift());
  }
  // The old setting stays on top and fades out, while the next Pokemon steps up as usual.
  function changeScene() {
    const old = $('scene-old'), now = $('scene');
    old.width = now.width;
    old.height = now.height;
    old.getContext('2d').drawImage(now, 0, 0);
    old.classList.remove('fading');
    void old.offsetWidth;
    old.classList.add('fading');
    fit();
    resetMotes();
  }

  /* ---------- one Pokemon ---------- */
  const cache = new Map();
  function preload(id) {
    if (cache.has(id)) return;
    const img = new Image();
    img.src = `art/${id}.webp`;
    cache.set(id, img);
    if (cache.size > 24) cache.delete(cache.keys().next().value);
  }
  function show(id) {
    current = id;
    trip.next = [id, ...queue];
    trip.skipped = [...skipped];
    keepTrip();
    const [name, , , types, kind] = POKEMON[id - 1];
    const mon = $('mon'), art = $('art');
    mon.classList.remove('ready', 'hop');
    art.alt = name;
    art.onload = () => { if (current === id) { void mon.offsetWidth; mon.classList.add('ready'); } };
    art.src = '';
    art.src = `art/${id}.webp`;
    drawCard(id);
    $('name').textContent = name;
    $('kind').textContent = kind;
    $('types').replaceChildren(...chips(types));
    drawCount();
    $('undo').disabled = !undoList.length || !playing;
  }
  function drawCount() {
    $('create-graphic').disabled = !pool().some(id => marks(state)[id]);
    const { total, left } = trip.goal || { total: pool().length, left: waiting().length };
    $('progress-text').textContent = `${(total - left).toLocaleString('en-US')} of ${total.toLocaleString('en-US')}`;
    $('progress-fill').style.width = `${total ? (total - left) / total * 100 : 0}%`;
  }
  const chips = types => types.map(t => {
    const chip = make('span', { textContent: TYPES[t][0] });
    chip.style.background = TYPES[t][1];
    return chip;
  });
  function drawCard(id) {
    const [name, , , types] = POKEMON[id - 1], family = PokemonStore.family(id).flat();
    $('card').style.setProperty('--type', TYPES[types[0]][1]);
    $('card-art').src = `art/${id}.webp`;
    $('card-name').textContent = name;
    $('card-kind').textContent = PokemonStore.kindOf(id);
    $('card-types').replaceChildren(...chips(types));
    $('card-facts').replaceChildren(...PokemonStore.facts(id).map(([k, v]) => make('div', {}, make('dt', { textContent: k }), make('dd', { textContent: v }))));
    $('card-family').replaceChildren(...(family.length > 1 ? family.map(small) : []));
  }
  // Character or card: the same Pokemon either way, and the choice is remembered.
  const drawLook = () => $('play').classList.toggle('cards', trip.card);
  drawLook();
  function choose(rating) {
    if (!current) return;
    const id = current;
    current = 0;
    leaveScreen(rating);
    if (--hintLeft <= 0) $('hint').hidden = true;
    undoList.push([id, marks(state)[id], state.scale, rating]);
    if (rating === 'skip') skipped.add(id);
    else change(s => { marks(s)[id] = rating; });
    if (trip.again && rating !== 'skip') { trip.met.push(id); keepTrip(); }
    if (trip.goal && rating !== 'skip' && !--trip.goal.left) return finish();
    if (!queue.length) return travel();
    $('scene').classList.remove('walk');
    void $('scene').offsetWidth;
    $('scene').classList.add('walk');
    show(queue.shift());
  }
  // A copy leaves, so the next one can step up straight away: up for a good rating, down for a bad one, and otherwise it just fades.
  const GOOD = ['up', 'S', 'A'], BAD = ['down', 'D', 'F'];
  function leaveScreen(rating) {
    const button = $('choices').querySelector(`[data-rate=${rating}]`);
    if (calm.matches) return;
    button?.animate({ transform: ['none', 'scale(1.22)', 'none'] }, { duration: 260, easing: 'ease-out' });
    if (!$('mon').classList.contains('ready')) return;
    const box = $('mon').getBoundingClientRect(), copy = trip.card ? $('card').cloneNode(true) : make('img', { src: $('art').src, alt: '' });
    copy.classList.add('gone');
    copy.setAttribute('aria-hidden', 'true');
    copy.style.cssText += `;width:${box.width}px;height:${box.height}px;left:${box.x}px;top:${box.y}px`;
    $('field').append(copy);
    const [frames, duration] = GOOD.includes(rating) ? [{ transform: ['none', 'translateY(3%) scale(1.06, .9)', 'translateY(-75%) scale(.94, 1.06)'], opacity: [1, 1, 0], offset: [0, .3, 1] }, 380]
      : BAD.includes(rating) ? [{ transform: ['none', 'translateY(34%) scale(.6)'], opacity: [1, 0] }, 260] : [{ transform: ['none', 'scale(.8)'], opacity: [1, 0] }, 220];
    copy.animate(frames, { duration, easing: 'ease-in', fill: 'both' }).finished.then(() => copy.remove());
  }
  function undo() {
    if (!undoList.length || !playing) return;   // only while the Pokemon it brings back can be seen
    const [id, before, scale, rating] = undoList.pop();
    if (current) queue.unshift(current);
    const passed = skipped.delete(id);
    if (trip.goal && !passed) trip.goal.left++;
    // Only takes back what was chosen here, not a change made since in another tab or on another device.
    if (!passed) change(s => { const on = scale === 'tiers' ? s.tiers : s.ratings; if (on[id] !== rating) return; if (before) on[id] = before; else delete on[id]; });
    trip.met = trip.met.filter(n => n !== id);
    keepTrip();
    show(id);
  }

  // Poking one makes it hop.
  $('field').addEventListener('click', () => {
    if (!current) return;
    $('mon').classList.remove('hop');
    void $('mon').offsetWidth;
    $('mon').classList.add('hop');
  });
  function onPress(b, r) {
    let pressed = false, lifted = -1e4;
    b.addEventListener('pointerdown', () => { pressed = true; });
    b.addEventListener('pointercancel', () => { pressed = false; });
    b.addEventListener('pointerup', e => {
      const { left, right, top, bottom } = b.getBoundingClientRect();
      const inside = e.clientX >= left - 8 && e.clientX <= right + 8 && e.clientY >= top - 8 && e.clientY <= bottom + 8;
      if (!pressed || e.button || !inside) return;
      pressed = false;
      lifted = e.timeStamp;
      choose(r);
    });
    b.addEventListener('click', e => { if (e.timeStamp - lifted > 500) choose(r); });
  }
  onPress($('pass'), 'skip');
  function drawChoices() {
    const options = tiered() ? Object.keys(offered(state)) : ['down', 'meh', 'up'];
    $('choices').classList.toggle('tiers', tiered());
    $('choices').replaceChildren(...options.map(r => {
      const b = make('button', { type: 'button' }, icon(r));
      b.dataset.rate = r;
      b.setAttribute('aria-label', labels(state)[r]);
      // Phones can drop the click of a quick tap, so act when the finger lifts.
      onPress(b, r);
      return b;
    }));
  }
  // Shown above the buttons until this many choices have been made.
  function hint(text, choices) {
    $('hint').textContent = text;
    $('hint').hidden = false;
    hintLeft = choices;
  }
  $('undo').addEventListener('click', undo);
  addEventListener('keydown', e => {
    if (!playing || document.querySelector('dialog[open]')) return;
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const letter = e.key.toUpperCase();
    const rating = tiered() ? (Object.hasOwn(offered(state), letter) ? letter : e.key === 'ArrowDown' && 'skip')
      : { ArrowRight: 'up', ArrowLeft: 'down', ArrowDown: 'meh', ArrowUp: 'meh' }[e.key];
    if (rating && !e.repeat) { e.preventDefault(); choose(rating); }
  });

  /* ---------- packs ---------- */
  const FACES = [[25, 6, 143], [152, 175, 249], [258, 280, 384], [393, 448, 487], [495, 570, 643], [656, 700, 716], [722, 778, 791], [816, 831, 888], [906, 921, 1007]];
  function small(id) {
    const face = make('i');
    face.style.backgroundPosition = `${-((id - 1) % 32) * 48}px ${-Math.floor((id - 1) / 32) * 48}px`;
    return face;
  }
  function drawStart() {
    const byGen = state.by === 'gen';
    $('by-gen').setAttribute('aria-pressed', byGen);
    $('by-game').setAttribute('aria-pressed', !byGen);
    const packs = byGen ? REGIONS.map((r, i) => [i + 1, `Generation ${i + 1}`, r]) : POKEMON_GAMES.map(([name], i) => [i, name, '']);
    $('packs').replaceChildren(...packs.map(([value, title, region]) => {
      const ids = all.filter(id => inPack(id, state.by, value)), done = ids.filter(id => marks(state)[id]).length;
      const fill = make('div');
      fill.style.width = `${done / ids.length * 100}%`;
      const b = make('button', { type: 'button', className: 'pack' });
      if (byGen) b.append(make('div', { className: 'faces' }, ...FACES[value - 1].map(small)));
      b.append(make('strong', { textContent: title }), make('small', { textContent: `${region ? region + ', ' : ''}${done} of ${ids.length}` }), make('div', { className: 'track' }, fill));
      b.setAttribute('aria-pressed', picked().includes(value));
      b.addEventListener('click', () => {
        const key = state.by === 'gen' ? 'gens' : 'games';
        const list = swap ? [value] : state[key].includes(value) ? state[key].filter(v => v !== value) : [...state[key], value].sort((x, y) => x - y);
        swap = false;
        change(s => { s[key] = list; });
        [...$('packs').children].forEach((other, i) => other.setAttribute('aria-pressed', list.includes(packs[i][0])));
        drawGo();
        drawCount();
      });
      return b;
    }));
    drawTitle();
    $('again').checked = trip.again;
    $('again').parentElement.hidden = !trip.again && !all.some(id => marks(state)[id]);
    drawGo();
    drawSave();
    drawCount();
  }
  function drawGo() {
    const n = waiting().length;
    $('go').disabled = !n;
    slide($('limit'), n);
    $('limit').hidden = n <= 10;
    $('go').textContent = n ? `Start (${amount($('limit'), n).toLocaleString('en-US')})` : picked().length ? 'Everything here is sorted' : 'Start';
  }
  ['gen', 'game'].forEach(by => $('by-' + by).addEventListener('click', () => { change(s => { s.by = by; }); drawStart(); }));
  // The first time, ask. After that it can be switched on the packs screen or while playing.
  document.querySelectorAll('[data-pick]').forEach(b => {
    b.querySelector('.marks').append(...(b.dataset.pick === 'tiers' ? [...'ABCDF'] : ['down', 'meh', 'up']).map(r => {
      const mark = make('i', {}, icon(r));
      mark.dataset.rating = r;
      return mark;
    }));
    b.addEventListener('click', () => {
      trip.system = true;
      setScale(b.dataset.pick);
      openStart();
      fresh(true);
    });
  });
  function setScale(scale) {
    if (state.scale === scale) return;
    change(s => { s.scale = scale; });
    trip.met = [];
    undoList.length = 0;   // those were choices on the other scale
    keepTrip();
    drawStart();
    if (!playing) return;
    drawChoices();
    $('hint').hidden = true;
    const open = new Set(waiting());
    queue = queue.filter(id => open.has(id));
    if (!current) return;
    if (open.has(current)) show(current); else if (queue.length) show(queue.shift()); else travel();
  }
  $('again').addEventListener('change', e => { trip.again = e.target.checked; trip.met = []; keepTrip(); drawGo(); });
  // Reloading, or the browser's back button, returns to the game rather than the packs.
  const stay = on => { try { sessionStorage.setItem('pokemon-game-playing', on ? '1' : ''); } catch { /* starts at the packs */ } };
  const stayed = () => { try { return sessionStorage.getItem('pokemon-game-playing') === '1'; } catch { return false; } };
  /* ---------- how many ----------
     A slider from 10 to everyone left. At the far end there's no limit. */
  const aim = n => { trip.goal = n < waiting().length ? { left: n, total: n } : null; keepTrip(); };
  const amount = (box, n) => n <= 10 ? n : +box.querySelector('input').value;
  function slide(box, n) {
    const input = box.querySelector('input'), out = box.querySelector('output');
    if (+input.max !== n) { input.min = 10; input.max = n; input.value = n; }
    const v = +input.value;
    out.textContent = v === n ? `All ${n.toLocaleString('en-US')}` : v.toLocaleString('en-US');
    input.style.setProperty('--at', `${(v - 10) / Math.max(1, n - 10) * 100}%`);
  }
  $('limit').addEventListener('input', drawGo);
  // While playing, or to carry on after the ending.
  function askHowMany(go) {
    const n = waiting().length, done = pool().some(id => marks(state)[id]);
    const box = $('limit').cloneNode(true), input = box.querySelector('input');
    box.removeAttribute('id');
    box.hidden = n <= 10;
    input.removeAttribute('max');
    slide(box, n);
    if (trip.goal) { input.value = Math.max(10, trip.goal.left); slide(box, n); }
    box.addEventListener('input', () => slide(box, n));
    const act = (label, className, run) => PokemonStore.button(label, className, () => { d.close(); run(); });
    const faster = make('a', { href: './', className: 'wide-button', textContent: 'Change to faster sorting' });
    const d = PokemonStore.dialog('How many more?', box, act('Keep going', 'main-button', () => { aim(amount(box, n)); go(); }),
      ...(playing && done ? [act('Jump to the end', 'wide-button', finish)] : []), faster, PokemonStore.button('Cancel', 'plain wide', () => d.close()));
    d.classList.add('how-many');
  }
  $('create-graphic').addEventListener('click', () => PokemonCards.open({ state, ids: pool(), title: PokemonStore.packName(state) }));
  $('how-many').addEventListener('click', () => askHowMany(drawCount));
  function openPlay() {
    playing = true;
    stay(true);
    undoList.length = 0;
    PokemonFinale.hide();
    $('start').hidden = $('finish').hidden = $('scale-pick').hidden = true;
    $('play').hidden = false;
    drawChoices();
    $('hint').hidden = true;
  }
  $('go').addEventListener('click', () => {
    PokemonCount('game started');
    skipped.clear();
    aim(amount($('limit'), waiting().length));
    openPlay();
    travel(true);
  });
  // Pick up the same trip after a visit to the sorter, minus anyone who was sorted there.
  function resume() {
    state = PokemonStore.load();
    const left = new Set(waiting()), next = trip.next.filter(id => left.has(id));
    if (!trip.next.length || !left.size) return openStart();
    openPlay();
    if (!next.length) return travel(true);
    queue = next.slice(1);
    queue.forEach(preload);
    show(next[0]);
    drawSave();
  }
  // Straight after choosing to play, the first tap picks that pack instead of adding it to the one already picked.
  let swap = false;
  function fresh(on) { swap = on; drawTitle(); }
  function drawTitle() {
    $('start-title').textContent = state.by === 'gen' ? 'Choose Your Generation' : 'Choose Your Game';
  }
  function openStart() {
    playing = false;
    $('undo').disabled = true;
    stay(false);
    PokemonProgress.close();
    current = 0;
    state = PokemonStore.load();
    PokemonFinale.hide();
    $('finish').hidden = $('play').hidden = true;
    skipped.clear();
    trip.next = [];
    trip.goal = null;
    keepTrip();
    // Ratings made in the sorter, or brought by a link, already say which system is in use.
    trip.system ||= state.scale === 'tiers' || Object.keys(state.ratings).length > 0;
    $('scale-pick').hidden = trip.system;
    $('start').hidden = !trip.system;
    drawStart();
  }
  $('leave').addEventListener('click', () => { fresh(false); openStart(); invite(); });
  // Asked once, on the way out of a game, when there are enough thumbs up for a starter deck.
  function invite() {
    const KEY = 'pokemon-minis-asked', liked = Object.values(marks(state)).filter(m => ['up', 'S', 'A'].includes(m)).length;
    try { if (state.decks || liked < 8 || localStorage.getItem(KEY)) return; localStorage.setItem(KEY, '1'); } catch { return; }
    const go = (label, className, href) => make('a', { href, className, textContent: label });
    const d = PokemonStore.dialog('Try the Mini Game Center?', make('p', { textContent: 'Make a starter deck of 8 Pok\u00e9mon to unlock games, or look around first.' }),
      go('Make a starter deck', 'main-button link-button', 'minis.html#deck'), go('Browse', 'wide-button link-button', 'minis.html'), PokemonStore.button('Not now', 'plain wide', () => d.close()));
  }
  $('finish-more').addEventListener('click', () => {
    const next = PokemonProgress.nextGen(state);
    if (state.by === 'gen' && !waiting().length && next) change(s => { s.gens = [next]; });   // start on one with someone left to sort
    fresh(false);
    openStart();
    invite();
  });
  function finish() {
    PokemonCount('game finished');
    playing = false;
    stay(false);
    current = 0;
    trip.next = [];
    trip.goal = null;
    if (trip.again) trip.met = [];
    keepTrip();
    $('mon').classList.remove('ready');
    setTimeout(() => { if (!playing && $('start').hidden) celebrate(state); }, 450);
  }
  let more = 0, shown = null;   // whose ratings the ending is about
  function celebrate(what) {
    shown = what;
    const ids = pool().filter(id => marks(shown)[id]), next = PokemonProgress.nextGen(state);
    $('play').hidden = $('start').hidden = $('scale-pick').hidden = true;
    $('finish-line').hidden = !skipped.size;
    $('finish-line').textContent = `${skipped.size} passed`;
    $('finish-cards').hidden = !ids.length;
    // Stopped early: carry on with the rest. Otherwise the next generation.
    more = what === state ? waiting().length : 0;
    $('finish-next').hidden = !next && !more;
    $('finish-next').textContent = more ? `Keep going (${more.toLocaleString('en-US')} left)` : `Next: Generation ${next}`;
    $('finish-compare').hidden = !PokemonCompare.friend() || !ids.length;
    $('finish').hidden = false;
    if (ids.length) PokemonFinale.play({ state: shown, ids, title: PokemonStore.packName(shown), note: `${ids.length.toLocaleString('en-US')} of ${pool().length.toLocaleString('en-US')}` });
  }
  $('finish-cards').addEventListener('click', () => PokemonCards.open({ state: shown, ids: pool(), title: PokemonStore.packName(shown) }));
  $('finish-compare').addEventListener('click', () => PokemonCompare.go(PokemonCompare.friend()));
  $('finish-share').addEventListener('click', () => PokemonStore.openShare());
  $('finish-next').addEventListener('click', () => more ? askHowMany(() => { openPlay(); travel(true); }) : playGen(PokemonProgress.nextGen(state)));
  // #finish plays the ending with whatever is sorted so far, or made-up ratings if that's almost nothing. Nothing is saved.
  function preview() {
    const sample = structuredClone(state), ids = pool(), keys = Object.keys(offered(state));
    if (ids.filter(id => marks(state)[id]).length < 12) ids.forEach(id => { marks(sample)[id] = keys[Math.floor(Math.random() * keys.length)]; });
    celebrate(sample);
  }
  function playGen(n) {
    change(s => { s.by = 'gen'; s.gens = [n]; });
    trip.met = [];
    trip.goal = null;
    skipped.clear();
    if (!waiting().length) return openStart();
    openPlay();
    travel(true);
  }

  /* ---------- see progress ---------- */
  // Moving Pokemon around in there can sort whoever is up next.
  function recheck() {
    if (!playing) return;
    const open = new Set(waiting());
    queue = queue.filter(id => open.has(id));
    drawCount();
    if (current && !open.has(current)) { if (queue.length) show(queue.shift()); else travel(); }
  }
  $('see').addEventListener('click', () => {
    state = PokemonStore.load();
    PokemonProgress.open({ main: 'Back to game', state, change: edit => { change(edit); recheck(); return state; }, pick: playGen, settings: redraw => openSettings(() => redraw(state)) });
  });
  $('see-too').addEventListener('click', () => $('see').click());
  function openSettings(done = () => {}) {
    state = PokemonStore.load();
    PokemonSettings.open({ state, game: { again: trip.again, card: trip.card }, apply: ({ scale, by, gens, games, again, card }) => {
      change(s => Object.assign(s, { by, gens, games }));
      if (again !== trip.again) { trip.again = again; trip.met = []; }
      trip.card = card;
      keepTrip();
      drawLook();
      if (state.scale !== scale) setScale(scale); else recheck();
      if (!playing && !$('start').hidden) drawStart();
      done();
    } });
  }
  $('settings').addEventListener('click', () => openSettings());

  /* ---------- keeping progress ---------- */
  const openSave = () => PokemonStore.openSave(state, () => { remindedAt = 0; drawSave(); });
  $('finish-journal').addEventListener('click', () => PokemonJournal.open());
  ['save', 'finish-save'].forEach(id => $(id).addEventListener('click', openSave));
  const loaded = () => openStart();
  // Changes from another device arrive quietly, without interrupting a trip.
  const updated = () => {
    if (!playing) return openStart();
    const { scale } = state;
    state = PokemonStore.load();
    if (state.scale !== scale) openStart();   // another device switched scales
  };
  addEventListener('pageshow', e => { if (e.persisted) { if (playing) resume(); else openStart(); } });
  addEventListener('hashchange', () => { if (location.hash === '#home') location.reload(); else if (!askedGen()) PokemonStore.receive(loaded); });
  // The journal links straight to sorting one generation: #gen=3.
  function askedGen() {
    const [, n] = location.hash.match(/^#gen=([1-9])$/) || [];
    if (!n) return false;
    history.replaceState(null, '', location.pathname);
    leaveWelcome();
    state = PokemonStore.load();
    // Someone new picks how to rate first.
    if (trip.system || Object.keys(state.ratings).length || state.scale === 'tiers') { trip.system = true; playGen(+n); }
    else { change(s => { s.by = 'gen'; s.gens = [+n]; }); openStart(); }
    return true;
  }
  const leaveWelcome = () => { const on = document.documentElement.classList.contains('welcome'); if (on) PokemonWelcome.leave(); return on; };

  // The welcome page has four choices. Two of them ask which one in a box.
  const welcomeBox = (title, list) => {
    const d = PokemonStore.dialog(title, ...list.map(([name, note, to]) => {
      const el = document.createElement(typeof to === 'string' ? 'a' : 'button');
      if (typeof to === 'string') el.href = to; else el.type = 'button';
      el.className = 'wide-button';
      el.append(name);
      if (note) { const small = document.createElement('small'); small.textContent = note; el.append(small); }
      el.addEventListener('click', () => { d.close(); if (typeof to !== 'string') to(); });
      return el;
    }), PokemonStore.button('Back', 'plain wide', () => d.close()));
    d.classList.add('welcome-box');
  };
  $('welcome-sort').addEventListener('click', () => welcomeBox('Sort Pokemon', [
    ['One by One', 'Meet each one up close', () => { PokemonWelcome.leave(); resume(); fresh(true); }],
    ['See All', 'Sort faster from a grid', './#boxes']]));
  $('welcome-more').addEventListener('click', () => welcomeBox('Full Menu', [
    ['Mini Game Center', '', 'minis.html'], ['Make Top Fives', '', 'top.html'], ['Go Out', '', 'out.html'], ['Table', '', './#table'],
    ['Settings', '', () => openSettings()],
    // Only for someone with nothing here yet. Everyone else finds it behind Save.
    ...(PokemonStore.worth(PokemonStore.load()) ? [] : [['I have a save code', '', PokemonStore.openCode]])]));

  // Game, from the journal on the welcome page.
  PokemonDock.start('game', to => { if (to !== 'game') return false; if (leaveWelcome()) resume(); return true; });
  fit();
  resetMotes();
  requestAnimationFrame(drawMotes);
  memoryOnly = !PokemonStore.canKeep();
  drawStart();
  if (location.hash === '#finish') preview();
  else if (askedGen()) { /* sorting */ }
  else if (location.hash === '#play') {
    history.replaceState(null, '', location.pathname);
    resume();
  } else if (!location.hash && stayed()) resume();
  PokemonStore.start(updated, drawSave);
})();
