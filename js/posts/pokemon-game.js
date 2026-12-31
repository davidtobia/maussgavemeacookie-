/* Pokemon game: meet them one at a time in different settings, and catch each in a ball.
   Ratings go straight into PokemonStore, so the sorter always shows the same choices. */
(() => {
  const { labels, marks, REGIONS, TYPES, make, icon } = PokemonStore;
  const { SCENES } = PokemonScenes;
  const GAME_KEY = 'pokemon-game-v1', STINT = 8, REMIND = 25;
  const $ = id => document.getElementById(id);
  const calm = matchMedia('(prefers-reduced-motion: reduce)');

  let state = PokemonStore.load();
  let trip = { scene: 0, again: false, met: [], next: [], skipped: [], card: false, system: false };   // next: who is up, for coming back from the sorter
  try {
    const t = JSON.parse(localStorage.getItem(GAME_KEY));
    if (SCENES[t.scene]) trip.scene = t.scene;
    trip.again = t.again === true;
    trip.card = t.card === true;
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
    $('start-save').classList.toggle('due', due);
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
      hint('Tap Save to get a link that keeps your progress', 4);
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
    place(0, 0);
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
    $('undo').disabled = !undoList.length;
  }
  function drawCount() {
    const total = pool().length, left = waiting().length;
    $('progress-text').textContent = `${(total - left).toLocaleString('en-US')} of ${total.toLocaleString('en-US')}`;
    $('progress-fill').style.width = `${(total - left) / total * 100}%`;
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
  const looks = document.querySelectorAll('[data-look]');
  function drawLook() {
    $('play').classList.toggle('cards', trip.card);
    looks.forEach(b => b.setAttribute('aria-pressed', (b.dataset.look === 'card') === trip.card));
  }
  looks.forEach(b => b.addEventListener('click', () => {
    trip.card = b.dataset.look === 'card';
    keepTrip();
    drawLook();
  }));
  drawLook();
  function place(x, y) {
    $('mon').style.transform = x || y ? `translate(${x}px, ${y}px) rotate(${x / 30}deg) scale(${Math.max(.4, 1 - Math.max(0, y) / innerHeight * 2)})` : '';
    $('scene').style.setProperty('--pan', `${Math.max(-10, Math.min(10, -x / 14))}px`);
  }
  function choose(rating) {
    if (!current) return;
    const id = current;
    current = 0;
    leaveScreen(rating);
    if (--hintLeft <= 0) $('hint').hidden = true;
    undoList.push([id, marks(state)[id]]);
    if (rating === 'skip') skipped.add(id);
    else change(s => { marks(s)[id] = rating; });
    if (trip.again && rating !== 'skip') { trip.met.push(id); keepTrip(); }
    if (!queue.length) return travel();
    $('scene').classList.remove('walk');
    void $('scene').offsetWidth;
    $('scene').classList.add('walk');
    show(queue.shift());
  }
  // A copy flies off, so the next one can step up straight away.
  // A ball hops up from its button, the Pokemon goes in, and the ball drops back. Passing just fades it away.
  function leaveScreen(rating) {
    const art = $('art');
    if (!$('mon').classList.contains('ready') || calm.matches) return;
    const box = $('mon').getBoundingClientRect(), wide = $('mon').offsetWidth, tall = $('mon').offsetHeight;
    const copy = trip.card ? $('card').cloneNode(true) : make('img', { src: art.src, alt: '' });
    copy.classList.add('gone');
    copy.setAttribute('aria-hidden', 'true');
    copy.style.cssText += `;width:${wide}px;height:${tall}px;left:${box.x + (box.width - wide) / 2}px;top:${box.y + (box.height - tall) / 2}px`;
    $('field').append(copy);
    if (rating === 'skip') {
      copy.animate({ transform: ['none', 'translateY(-12%) scale(.8)'], opacity: [1, 0] }, { duration: 220, easing: 'ease-in', fill: 'both' }).finished.then(() => copy.remove());
      return;
    }
    const button = $('choices').querySelector(`[data-rate=${rating}]`), slot = button.getBoundingClientRect();
    const ball = button.cloneNode(true), dx = box.x + box.width / 2 - slot.x - slot.width / 2, dy = Math.min(-90, box.y + box.height * .55 - slot.y - slot.height / 2);
    ball.className = 'ball thrown';
    ball.setAttribute('aria-hidden', 'true');
    ball.tabIndex = -1;
    ball.style.cssText = `left:${slot.x}px;top:${slot.y}px;width:${slot.width}px;height:${slot.height}px`;
    document.body.append(ball);
    ball.animate([
      { transform: 'none', easing: 'ease-out' },
      { transform: `translate(${dx}px, ${dy}px) rotate(-300deg) scale(1.15)`, offset: .26 },
      { transform: `translate(${dx}px, ${dy}px) rotate(-360deg) scale(1.25)`, offset: .52, easing: 'ease-in' },
      { transform: 'rotate(-720deg)' }
    ], { duration: 620 }).finished.then(() => {
      ball.remove();
      button.animate({ transform: ['rotate(-16deg)', 'rotate(13deg)', 'rotate(-7deg)', 'none'] }, { duration: 260 });
    });
    const to = `translate(${slot.x + slot.width / 2 + dx - box.x - box.width / 2}px, ${slot.y + slot.height / 2 + dy - box.y - box.height / 2}px) scale(.05)`;
    copy.animate([{ transform: 'none', filter: 'none' }, { transform: 'none', filter: 'brightness(0) invert(1)', offset: .45 }, { transform: to, filter: 'brightness(0) invert(1)' }], { duration: 310, easing: 'ease-in', fill: 'both' }).finished.then(() => copy.remove());
  }
  function undo() {
    if (!undoList.length) return;
    const [id, before] = undoList.pop();
    if (current) queue.unshift(current);
    if (!skipped.delete(id)) change(s => { if (before) marks(s)[id] = before; else delete marks(s)[id]; });
    trip.met = trip.met.filter(n => n !== id);
    keepTrip();
    show(id);
  }

  /* ---------- dragging onto a ball ---------- */
  let drag = null;
  $('field').addEventListener('pointerdown', e => {
    if (!current || drag || e.button) return;
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY };
    $('field').setPointerCapture(e.pointerId);
  });
  $('field').addEventListener('pointermove', e => {
    if (!drag || e.pointerId !== drag.id || !current) return;
    place(e.clientX - drag.x, (e.clientY - drag.y) * 0.8);
    lightUp(ballUnder(e.clientX, e.clientY));
  });
  $('field').addEventListener('pointerup', e => {
    if (!drag || e.pointerId !== drag.id) return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    drag = null;
    lightUp(null);
    const ball = Math.hypot(dx, dy) > 30 && ballUnder(e.clientX, e.clientY);
    if (ball) return choose(ball.dataset.rate);
    place(0, 0);
    if (Math.hypot(dx, dy) < 8) {
      $('mon').classList.remove('hop');
      void $('mon').offsetWidth;
      $('mon').classList.add('hop');
    }
  });
  $('field').addEventListener('pointercancel', () => { drag = null; lightUp(null); place(0, 0); });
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
    const options = tiered() ? Object.keys(labels(state)) : ['down', 'meh', 'up'];
    $('choices').classList.toggle('tiers', tiered());
    $('choices').replaceChildren(...options.map(r => {
      const b = make('button', { type: 'button', className: 'ball' }, make('span', {}, icon(r)));
      b.dataset.rate = r;
      b.setAttribute('aria-label', labels(state)[r]);
      // Phones can drop the click of a tap that follows a fast swipe, so act when the finger lifts.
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
  // In tiers, the button nearest a finger that has reached the row.
  function ballUnder(x, y) {
    const buttons = [...$('choices').children];
    if (y < buttons[0].getBoundingClientRect().top - 24) return null;
    const away = b => { const r = b.getBoundingClientRect(); return Math.abs(r.x + r.width / 2 - x); };
    return buttons.reduce((a, b) => away(b) < away(a) ? b : a);
  }
  const lightUp = target => [...$('choices').children].forEach(b => b.classList.toggle('over', b === target));
  $('undo').addEventListener('click', undo);
  addEventListener('keydown', e => {
    if (!playing || document.querySelector('dialog[open]')) return;
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const letter = e.key.toUpperCase();
    const rating = tiered() ? (Object.hasOwn(labels(state), letter) ? letter : e.key === 'ArrowDown' && 'skip')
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
      });
      return b;
    }));
    document.querySelectorAll('[data-scale]').forEach(b => b.setAttribute('aria-pressed', b.dataset.scale === state.scale));
    drawTitle();
    $('again').checked = trip.again;
    $('again').parentElement.hidden = !trip.again && !all.some(id => marks(state)[id]);
    drawGo();
    drawSave();
  }
  function drawGo() {
    const n = waiting().length;
    $('go').disabled = !n;
    $('go').textContent = n ? `Start (${n.toLocaleString('en-US')})` : picked().length ? 'Everything here is sorted' : 'Start';
  }
  ['gen', 'game'].forEach(by => $('by-' + by).addEventListener('click', () => { change(s => { s.by = by; }); drawStart(); }));
  // The first time, ask. After that it can be switched on the packs screen or while playing.
  document.querySelectorAll('[data-pick]').forEach(b => {
    b.querySelector('.marks').append(...(b.dataset.pick === 'tiers' ? [...'SABCDF'] : ['down', 'meh', 'up']).map(r => {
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
    howTo();
    const open = new Set(waiting());
    queue = queue.filter(id => open.has(id));
    if (!current) return;
    if (open.has(current)) { place(0, 0); show(current); } else if (queue.length) show(queue.shift()); else travel();
  }
  document.querySelectorAll('[data-scale]').forEach(b => b.addEventListener('click', () => setScale(b.dataset.scale)));
  $('again').addEventListener('change', e => { trip.again = e.target.checked; trip.met = []; keepTrip(); drawGo(); });
  // Reloading, or the browser's back button, returns to the game rather than the packs.
  const stay = on => { try { sessionStorage.setItem('pokemon-game-playing', on ? '1' : ''); } catch { /* starts at the packs */ } };
  const stayed = () => { try { return sessionStorage.getItem('pokemon-game-playing') === '1'; } catch { return false; } };
  function howTo() {
    hint('Tap a ball, or drag the Pok\u00e9mon onto one', 2);
  }
  function openPlay() {
    playing = true;
    stay(true);
    undoList.length = 0;
    PokemonFinale.hide();
    $('start').hidden = $('finish').hidden = $('scale-pick').hidden = true;
    $('play').hidden = false;
    drawChoices();
    howTo();
  }
  $('go').addEventListener('click', () => {
    skipped.clear();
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
  // Straight after choosing to play, the packs screen only asks for the packs: no page links, no rating switch.
  // There, the first tap picks that pack instead of adding it to the one already picked.
  let swap = false;
  function fresh(on) { $('start').classList.toggle('fresh', on); swap = on; drawTitle(); }
  function drawTitle() {
    $('start-title').textContent = state.by === 'gen' ? 'Choose Your Generation' : 'Choose Your Game';
  }
  function openStart() {
    playing = false;
    stay(false);
    PokemonProgress.close();
    current = 0;
    state = PokemonStore.load();
    PokemonFinale.hide();
    $('finish').hidden = $('play').hidden = true;
    skipped.clear();
    trip.next = [];
    keepTrip();
    // Ratings made in the sorter, or brought by a link, already say which system is in use.
    trip.system ||= state.scale === 'tiers' || Object.keys(state.ratings).length > 0;
    $('scale-pick').hidden = trip.system;
    $('start').hidden = !trip.system;
    drawStart();
  }
  $('leave').addEventListener('click', () => { fresh(false); openStart(); });
  $('finish-more').addEventListener('click', () => {
    const next = PokemonProgress.nextGen(state);
    if (state.by === 'gen' && !waiting().length && next) change(s => { s.gens = [next]; });   // start on one with someone left to sort
    fresh(false);
    openStart();
  });
  function finish() {
    playing = false;
    stay(false);
    trip.next = [];
    if (trip.again) trip.met = [];
    keepTrip();
    $('mon').classList.remove('ready');
    setTimeout(() => { if (!playing && $('start').hidden) celebrate(state); }, 450);
  }
  let shown = null;   // whose ratings the ending is about
  function celebrate(what) {
    shown = what;
    const ids = pool().filter(id => marks(shown)[id]), next = PokemonProgress.nextGen(state);
    $('play').hidden = $('start').hidden = $('scale-pick').hidden = true;
    $('finish-line').hidden = !skipped.size;
    $('finish-line').textContent = `${skipped.size} passed`;
    $('finish-cards').hidden = !ids.length;
    $('finish-next').hidden = !next;
    $('finish-next').textContent = `Next: Generation ${next}`;
    $('finish').hidden = false;
    if (ids.length) PokemonFinale.play({ state: shown, ids, title: PokemonStore.packName(shown), note: `${ids.length.toLocaleString('en-US')} of ${pool().length.toLocaleString('en-US')}` });
  }
  $('finish-cards').addEventListener('click', () => PokemonCards.open({ state: shown, ids: pool(), title: PokemonStore.packName(shown) }));
  $('finish-share').addEventListener('click', () => PokemonStore.openShare());
  $('finish-next').addEventListener('click', () => playGen(PokemonProgress.nextGen(state)));
  // #finish plays the ending with whatever is sorted so far, or made-up ratings if that's almost nothing. Nothing is saved.
  function preview() {
    const sample = structuredClone(state), ids = pool(), keys = Object.keys(labels(state));
    if (ids.filter(id => marks(state)[id]).length < 12) ids.forEach(id => { marks(sample)[id] = keys[Math.floor(Math.random() * keys.length)]; });
    celebrate(sample);
  }
  function playGen(n) {
    change(s => { s.by = 'gen'; s.gens = [n]; });
    trip.met = [];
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
    PokemonProgress.open({ main: 'Back to game', state, change: edit => { change(edit); recheck(); return state; }, pick: playGen });
  });

  /* ---------- keeping progress ---------- */
  const openSave = () => PokemonStore.openSave(state, () => { remindedAt = 0; drawSave(); });
  ['save', 'start-save', 'finish-save'].forEach(id => $(id).addEventListener('click', openSave));
  const loaded = () => openStart();
  // Changes from another device arrive quietly, without interrupting a trip.
  const updated = () => {
    if (!playing) return openStart();
    const { scale } = state;
    state = PokemonStore.load();
    if (state.scale !== scale) openStart();   // another device switched scales
  };
  addEventListener('pageshow', e => { if (e.persisted) { if (playing) resume(); else openStart(); } });
  addEventListener('hashchange', () => { if (location.hash === '#home') location.reload(); else PokemonStore.receive(loaded); });

  $('welcome-play').addEventListener('click', () => { PokemonWelcome.leave(); resume(); fresh(true); });

  fit();
  resetMotes();
  requestAnimationFrame(drawMotes);
  memoryOnly = !PokemonStore.canKeep();
  drawStart();
  if (location.hash === '#finish') preview();
  else if (location.hash === '#play') {
    history.replaceState(null, '', location.pathname);
    resume();
  } else if (!location.hash && stayed()) resume();
  PokemonStore.start(updated, drawSave);
})();
