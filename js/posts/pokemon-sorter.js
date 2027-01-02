/* Pokemon sorter. Pick what a tap does at the bottom, then tap icons.
   Choices are kept by PokemonStore, which the game shares. */
(() => {
  const { labels, offered, ranks, marks, REGIONS, TYPES, COLOR_NAMES, colorOf, make, icon } = PokemonStore;
  const $ = id => document.getElementById(id);

  let state = PokemonStore.load();
  function save() {
    $('notice').hidden = PokemonStore.save(state);
    drawSave();
  }
  function drawSave() {
    $('save').classList.toggle('due', PokemonStore.unsaved(state) >= 20);
  }

  let tool = 'up';
  let view = 'all';
  const history = [];
  const remember = () => {
    history.push(JSON.stringify([state.ratings, state.groups, state.tiers]));
    if (history.length > 60) history.shift();
  };
  const groupOf = id => state.groups.find(g => g.id === id);

  /* ---------- the grid: built once, then shown and hidden ---------- */
  const cells = [];
  let sections = [];
  POKEMON.forEach(([name], i) => {
    const art = make('i');
    art.style.backgroundPosition = `${-(i % 32) * 64}px ${-Math.floor(i / 32) * 64}px`;
    const cell = make('button', { type: 'button', className: 'mon', title: name }, art, make('span', { textContent: name }));
    cell.dataset.id = i + 1;
    cells[i + 1] = cell;
  });

  // What goes where is worked out in pokemon-views.js: a box for each group, or one long table.
  const table = () => state.look.table;
  function arrange() {
    document.body.classList.toggle('table', table());
    sections = PokemonViews.piles(POKEMON.map((_, i) => i + 1), state).map(([head, ids, drop]) => {
      const section = make('section', {}, make('div', { className: 'cells' }, ...ids.map(id => cells[id])));
      if (drop) section.dataset.drop = drop;
      if (head) section.prepend(make('h2', { textContent: head }));
      return section;
    });
    $('grid').replaceChildren(...sections);
    $('table-head').hidden = !table();
    if (table()) {
      for (const el of [$('grid'), $('table-head')]) { el.style.setProperty('--cols', PokemonViews.template(state.look)); el.style.setProperty('--least', PokemonViews.least(state.look) + 'px'); }
      const at = document.activeElement?.dataset?.sort, row = $('table-head').firstElementChild;
      row.replaceChildren(...PokemonViews.heads(state, (key, desc) => sortBy(key, desc)));
      if (at) row.querySelector(`[data-sort="${at}"]`)?.focus({ preventScroll: true });
      $('table-head').scrollLeft = $('grid').scrollLeft;
    }
  }
  // The details beside a name in the table, or the one being sorted by under it in a box.
  function detail(id) {
    const cell = cells[id];
    if (table()) PokemonViews.fill(cell, id, state); else cell.querySelectorAll('.v').forEach(v => v.remove());
    if (!table() && PokemonViews.isNumber(state.order)) cell.dataset.note = PokemonViews.shown(state.order, id, state.look, state); else delete cell.dataset.note;
  }
  function sortBy(key, desc) {
    PokemonViews.sortBy(state, key, desc);
    refreshGrid();
    refreshBars();
    save();
  }

  function paint(id) {
    const cell = cells[id], rating = marks(state)[id];
    const groups = state.groups.filter(g => g.members.includes(id));
    cell.querySelector('svg, .tier')?.remove();
    cell.querySelector('.dots')?.remove();
    if (rating) { cell.dataset.rating = rating; cell.append(icon(rating)); } else delete cell.dataset.rating;
    if (groups.length) {
      const dots = make('div', { className: 'dots' });
      groups.slice(0, 5).forEach(g => { const d = make('u'); d.style.background = g.color; dots.append(d); });
      cell.append(dots);
    }
    cell.setAttribute('aria-label', [POKEMON[id - 1][0], rating ? labels(state)[rating] : 'Not sorted', ...groups.map(g => g.name), ...(table() ? PokemonViews.spoken(id, state) : [])].join(', '));
    if (table() && !cell.hidden) detail(id);
  }

  const included = id => {
    const [, gen, games] = POKEMON[id - 1];
    return state.by === 'gen' ? state.gens.includes(gen) : games.some(g => state.games.includes(g));
  };
  const pool = () => POKEMON.map((_, i) => i + 1).filter(included);
  const left = () => pool().filter(id => !marks(state)[id]).length;
  // Only what the filters let through. Progress and Mark as neutral still count everything included.
  const sifted = () => pool().filter(PokemonViews.passes(state.look));
  const inView = (id, v) => v === 'all' || (v === 'none' ? !marks(state)[id]
    : labels(state)[v] ? marks(state)[id] === v : !!groupOf(v)?.members.includes(id));

  // Which icons are on screen. Not re-run on each tap, so icons never jump under a thumb.
  const plainText = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  function refreshGrid(order = true) {
    if (order) arrange();   // typing in the search box only hides and shows
    const q = plainText($('search').value.trim()), passes = PokemonViews.passes(state.look), chips = PokemonViews.chips(state.look);
    let shown = 0;
    POKEMON.forEach(([name], i) => {
      const show = included(i + 1) && inView(i + 1, view) && passes(i + 1) && plainText(name).includes(q);
      cells[i + 1].hidden = !show;
      if (show) { shown++; detail(i + 1); }
    });
    pick([...picked].filter(id => !cells[id].hidden));   // never one that can't be seen
    sections.forEach(s => { s.hidden = !s.querySelector('.mon:not([hidden])'); });
    $('table-head').hidden = !table() || !shown;
    $('filters').hidden = !chips.length;
    $('filters').replaceChildren(make('span', { textContent: `${shown.toLocaleString('en-US')} shown` }), ...chips.map(([label, off]) => {
      const b = PokemonStore.button(label + ' \u00d7', '', () => { off(); refreshBars(); refreshGrid(); refreshBars(); save(); });
      b.setAttribute('aria-label', `Remove filter: ${label}`);
      return b;
    }));
    $('empty').hidden = shown > 0;
    $('see-results').hidden = !(pool().length && !q && !chips.length && view === 'none');
    $('empty-text').textContent = !pool().length ? 'No Pokémon selected yet. Choose some in Settings.'
      : q || chips.length ? 'No match in this view.' : view === 'none' ? 'Everything here is sorted.' : 'Nothing here yet.';
  }

  function refreshBars() {
    const ids = sifted();
    const views = [['none', 'Unsorted'], ['all', 'All'], ...Object.entries(ranks(state)), ...state.groups.map(g => [g.id, g.name])];
    if (!views.some(([v]) => v === view)) view = 'all';
    if (!['look', 'select', 'remove'].includes(tool) && !offered(state)[tool] && !groupOf(tool)) tool = Object.keys(offered(state))[0];
    // Reuse the buttons so focus and scroll position survive a tap.
    sync($('views'), views, 'view', view, (b, label, v) => {
      b.replaceChildren(label + ' ', make('b', { textContent: ids.filter(id => inView(id, v)).length }));
    });
    sync($('tools'), [['look', 'Look'], ['select', 'Select'], ...Object.entries(offered(state)), ['remove', 'Remove'], ...state.groups.map(g => [g.id, g.name])], 'tool', tool, (b, label, t) => {
      const g = groupOf(t);
      if (g) b.style.setProperty('--c', g.color);
      b.replaceChildren(g ? make('em') : icon(t), ...(state.scale === 'tiers' && labels(state)[t] ? [] : [make('span', { textContent: label })]));
      b.setAttribute('aria-label', label);
    });
    if (!$('add-group')) {
      $('tools').append(make('button', { type: 'button', id: 'add-group', className: 'add', textContent: '+ Category' }));
    } else $('tools').append($('add-group'));

    $('open-filter').textContent = (PokemonStore.packName(state) || 'Choose Pokémon') + (pool().length && !left() ? ' \u2713' : '');
    const name = labels(state)[tool] || groupOf(tool)?.name, size = name ? ids.filter(id => inView(id, tool)).length : 0;
    $('hint').textContent = picked.size ? `${picked.size} selected`
      : tool === 'select' ? 'Drag or tap'
      : tool === 'look' ? 'Tap to open its card. Hold to drag.' : tool === 'remove' ? `Tap to remove ${groupOf(view) ? 'from ' + groupOf(view).name : 'a rating'}. Hold to drag.`
      : view === tool ? 'Tap to remove. Hold to drag.' : `Tap to ${groupOf(tool) ? 'add to ' + name : state.scale === 'tiers' ? 'put in ' + name : 'mark ' + name.toLowerCase()}. Hold to drag.`;
    // Opens what's in the chosen rating or category, and closes it again.
    $('see-these').hidden = !picked.size && !size && view !== tool;
    document.body.classList.toggle('choosing', !!picked.size);
    document.body.classList.toggle('selecting', tool === 'select');
    $('see-these').textContent = picked.size ? 'Clear' : view === tool ? 'Show all' : `See all ${size}`;
    $('order').value = state.order;
    $('direction').dataset.way = state.look.desc ? 'down' : 'up';
    $('direction').setAttribute('aria-label', state.look.desc ? 'Descending. Change to ascending' : 'Ascending. Change to descending');
    PokemonDock.mark(table() ? 'table' : 'sorter');
    $('customize').replaceChildren('Customize', ...(PokemonViews.chips(state.look).length ? [` (${PokemonViews.chips(state.look).length})`] : []));
    // Icons stay put while you tap, so offer to re-sort once some are under the wrong heading.
    $('tidy').hidden = !(state.order === 'rating' && moved());
    $('group-bar').hidden = !groupOf(view);
    $('undo').disabled = !history.length;
    const todo = left();
    PokemonProgress.bar(state);
    $('rest-meh').textContent = `Mark the ${todo} unsorted as neutral`;
    $('rest-meh').disabled = !todo;
    $('rest-meh').hidden = state.scale === 'tiers';
    document.querySelectorAll('[data-scale]').forEach(b => b.setAttribute('aria-pressed', b.dataset.scale === state.scale));
    document.body.classList.toggle('no-names', !state.names);
  }
  // Whether anyone on the screen would be somewhere else if it were sorted again.
  const moved = () => {
    const now = PokemonViews.piles(onScreen(), state);
    return JSON.stringify(now.map(p => p[1]).filter(p => p.length)) !== JSON.stringify(sections.map(s => [...s.querySelectorAll('.mon:not([hidden])')].map(c => +c.dataset.id)).filter(p => p.length));
  };
  function sync(row, items, key, current, fill) {
    const have = new Map([...row.children].filter(b => b.dataset[key]).map(b => [b.dataset[key], b]));
    items.forEach(([value, label]) => {
      const b = have.get(value) || make('button', { type: 'button' });
      have.delete(value);
      b.dataset[key] = value;
      b.setAttribute('aria-pressed', value === current);
      fill(b, label, value);
      if (!b.isConnected) row.append(b);
    });
    have.forEach(b => b.remove());
  }
  function refreshAll() {
    POKEMON.forEach((_, i) => paint(i + 1));
    refreshBars();   // first, because it drops a view or tool that no longer exists
    refreshGrid();
    refreshBars();
    drawSave();
  }

  /* ---------- sorting ---------- */
  $('grid').addEventListener('click', e => {
    const cell = e.target.closest('.mon');
    if (!cell) return;
    if (tool === 'look') openCard(+cell.dataset.id);
    else if (tool === 'select') toggle(+cell.dataset.id);
    else mark(+cell.dataset.id, tool);
  });
  // Put a rating or category on one Pokemon, or take it off if it is already there. It stays where it is on the screen.
  const has = (id, to) => groupOf(to) ? groupOf(to).members.includes(id) : marks(state)[id] === to;
  const mark = (id, to) => put([id], to, !has(id, to));
  function put(ids, to, on) {
    // Remove takes them out of the category being looked at, and otherwise clears their ratings.
    const jobs = ids.map(id => to === 'remove' || to === 'unrate' ? [id, to === 'remove' && groupOf(view) ? view : marks(state)[id], false] : [id, to, on])
      .filter(([id, to, on]) => to && has(id, to) !== on);
    if (!jobs.length) return;
    const before = left();
    remember();
    jobs.forEach(([id, to, on]) => {
      const group = groupOf(to);
      if (group) group.members = on ? [...group.members, id] : group.members.filter(n => n !== id);
      else if (on) marks(state)[id] = to;
      else delete marks(state)[id];
      paint(id);
      if (!calm.matches) cells[id].animate({ transform: ['scale(.9)', 'scale(1.08)', 'none'] }, { duration: 220, easing: 'ease-out' });
    });
    refreshBars();
    save();
    if (before && !left()) { finishDue = true; lastMarked = jobs.at(-1)[0]; setTimeout(finish, calm.matches ? 0 : 500); }
  }
  // Dropped, or sent somewhere together: when looking at one rating or category, or sorted by rating, they move there right away.
  function send(ids, to) {
    pick([]);
    put(ids, to, true);
    if (state.order === 'rating' || !['none', 'all'].includes(view)) refreshGrid();
    refreshBars();
  }
  const calm = matchMedia('(prefers-reduced-motion: reduce)');

  /* ---------- selecting several ---------- */
  let picked = new Set();
  function pick(ids) {
    const now = new Set(ids);
    new Set([...picked, ...now]).forEach(id => { if (picked.has(id) !== now.has(id)) cells[id].classList.toggle('picked', now.has(id)); });
    picked = now;
  }
  const toggle = id => { pick(picked.has(id) ? [...picked].filter(n => n !== id) : [...picked, id]); refreshBars(); };

  /* ---------- dragging ----------
     Drag a Pokemon onto a rating or category at the bottom, a tab at the top, or, when sorted by
     rating, another section. On a touch screen it lifts after a short hold, so scrolling still works.
     Holding and letting go without moving opens its card, and so does a right-click.
     With Select on, a drag draws a box and selects what it touches: sideways on a touch screen, or
     any way after a hold, so up and down still scrolls. Dragging one that's selected moves them all.
     With a mouse, a drag from an empty spot draws a box whatever is chosen at the bottom. */
  let press = null, ghost = null, box = null, over = null, frame, held = false;
  function lift() {
    clearTimeout(press.timer);
    held = true;   // the click that may follow is the end of this, not a tap
    press.ids = picked.has(press.at) ? [...picked] : [press.at];
    const shown = [press.at, ...press.ids.filter(id => id !== press.at)].slice(0, 3).reverse();
    ghost = make('div', { className: 'ghost' }, ...shown.map(id => cells[id].querySelector('i').cloneNode()));
    if (press.ids.length > 1) ghost.append(make('b', { textContent: press.ids.length }));
    document.body.append(ghost);
    document.body.classList.add('dragging');
    press.ids.forEach(id => cells[id].classList.add('lifted'));
    navigator.vibrate?.(12);
    follow();
    frame = requestAnimationFrame(edge);
  }
  function draw() {
    clearTimeout(press.timer);
    held = true;
    // Where everyone is on the page, measured once.
    press.spots = onScreen().map(id => { const r = cells[id].getBoundingClientRect(); return [id, r.left, r.top + scrollY, r.right, r.bottom + scrollY]; });
    press.had = [...picked];
    box = make('div', { className: 'select-box' });
    document.body.append(box);
    document.body.classList.add('boxing');
    if (press.touch) navigator.vibrate?.(12);
    follow();
    frame = requestAnimationFrame(edge);
  }
  function follow() {
    if (box) {
      const x1 = Math.min(press.x0, press.x), x2 = Math.max(press.x0, press.x), y1 = Math.min(press.top, press.y + scrollY), y2 = Math.max(press.top, press.y + scrollY);
      box.style.cssText = `left:${x1}px;top:${y1}px;width:${x2 - x1}px;height:${y2 - y1}px`;
      pick([...press.had, ...press.spots.filter(([, l, t, r, b]) => l <= x2 && r >= x1 && t <= y2 && b >= y1).map(([id]) => id)]);
      return;
    }
    ghost.style.transform = `translate(${press.x - 32}px, ${press.y - (press.touch ? 76 : 32)}px)`;
    const now = document.elementFromPoint(press.x, press.y)?.closest('[data-tool], [data-view], [data-drop]') || null;
    if (now === over) return;
    over?.classList.remove('over');
    over = now && dropOf(now) ? now : null;
    over?.classList.add('over');
  }
  // Where letting go there would put it. Nowhere, for All, Look, and Select.
  const dropOf = el => { const to = el.dataset.tool || el.dataset.view || el.dataset.drop; return to === 'none' ? 'unrate' : ['all', 'look', 'select'].includes(to) ? '' : to; };
  // Near the top or bottom of the grid, the page scrolls by. A box keeps scrolling past the edge too.
  function edge() {
    if (!ghost && !box) return;
    const top = document.querySelector('.top').getBoundingClientRect().bottom + 50, bottom = document.querySelector('.tools').getBoundingClientRect().top - 50;
    const by = press.y < top && (box || press.y > top - 50) ? press.y - top : press.y > bottom && (box || press.y < bottom + 50) ? press.y - bottom : 0;
    if (by && !(box && Math.abs(press.y - press.y0) < 8)) { scrollBy(0, Math.max(-16, Math.min(16, by / 4))); follow(); }
    frame = requestAnimationFrame(edge);
  }
  function letGo() {
    if (!press) return;
    clearTimeout(press.timer);
    cancelAnimationFrame(frame);
    ghost?.remove();
    box?.remove();
    over?.classList.remove('over');
    press.ids?.forEach(id => cells[id].classList.remove('lifted'));
    document.body.classList.remove('dragging', 'boxing');
    press = ghost = box = over = null;
  }
  document.addEventListener('pointerdown', e => {
    if (press || e.button || !e.isPrimary) return;
    const cell = e.target.closest('#grid .mon'), touch = e.pointerType === 'touch', select = tool === 'select';
    if (!cell && (touch && !(select && e.target.closest('#grid')) || e.clientX >= document.documentElement.clientWidth || e.target.closest('button, a, input, select, textarea, label, dialog, .top, .tools'))) return;
    const at = cell ? +cell.dataset.id : 0;
    press = { at, id: e.pointerId, x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, top: e.clientY + scrollY, touch, moved: false, box: !cell || select && !picked.has(at) };
    if (touch || !press.box) press.timer = setTimeout(press.box ? draw : lift, touch ? 260 : 450);
  });
  addEventListener('pointermove', e => {
    if (press?.id !== e.pointerId) return;
    press.x = e.clientX;
    press.y = e.clientY;
    const x = Math.abs(press.x - press.x0), y = Math.abs(press.y - press.y0);
    if (Math.hypot(x, y) > 8) press.moved = true;
    if (ghost || box) return follow();
    if (!press.moved) return;
    if (press.touch) { if (tool === 'select' && x > y && !table()) draw(); else letGo(); }
    else if (press.box) draw(); else lift();
  });
  addEventListener('pointerup', e => {
    if (press?.id !== e.pointerId) return;
    const { at, ids, moved } = press, lifted = !!ghost, boxed = !!box, to = over && dropOf(over);
    letGo();
    if (boxed) { if (picked.size) tool = 'select'; refreshBars(); }
    if (!lifted) return;
    if (to) send(ids, to);
    else if (!moved && tool !== 'select') openCard(at);
  });
  function stop() {
    const had = box && press.had;
    letGo();
    if (had) pick(had);
  }
  addEventListener('pointercancel', e => { if (press?.id === e.pointerId) stop(); });
  addEventListener('blur', stop);
  addEventListener('keydown', e => {
    if (e.key !== 'Escape' || document.querySelector('dialog[open]')) return;
    if (press) stop(); else if (picked.size) { pick([]); refreshBars(); }
  });
  document.addEventListener('selectstart', e => { if (press) e.preventDefault(); });
  document.addEventListener('touchmove', e => { if ((ghost || box) && e.cancelable) e.preventDefault(); }, { passive: false });
  $('grid').addEventListener('contextmenu', e => {
    const cell = e.target.closest('.mon');
    if (!cell) return;
    e.preventDefault();
    if (e.pointerType !== 'touch' && !ghost && !box) { letGo(); openCard(+cell.dataset.id); }
  });
  // Lifting the finger after a hold must not also sort the icon, or close or press the card.
  document.addEventListener('click', e => {
    if (!held || !e.detail) return;
    held = false;
    e.preventDefault();
    e.stopPropagation();
  }, true);
  document.addEventListener('pointerdown', () => { held = false; }, true);

  /* ---------- finishing a set ---------- */
  let finishDue = false, lastMarked = 0;
  function finish() {
    if (!finishDue || document.querySelector('dialog[open]')) return;
    finishDue = false;
    if (!left()) seeProgress(state.by === 'gen' ? 'gens' : 'sorted', state.by === 'gen' && state.gens.includes(POKEMON[lastMarked - 1][1]) ? POKEMON[lastMarked - 1][1] : 0);
  }
  function seeProgress(tab, just = 0) {
    PokemonProgress.open({ tab, just, main: 'Close', state, change: edit => {
      remember();
      edit(state);
      refreshAll();
      save();
      return state;
    }, pick: n => {
      state.by = 'gen';
      view = 'all';
      setPicked([n]);
      scrollTo(0, 0);
    }, settings: redraw => openSettings(() => redraw(state)) });
  }
  function openSettings(done = () => {}) {
    PokemonSettings.open({ state, apply: ({ scale, by, gens, games }) => {
      Object.assign(state, { scale, by, gens, games });
      refreshAll();
      save();
      done();
    } });
  }
  $('see-results').addEventListener('click', () => seeProgress('sorted'));
  $('see-progress').addEventListener('click', () => seeProgress('sorted'));
  $('create-graphic').addEventListener('click', () => PokemonCards.open({ state, ids: pool(), title: PokemonStore.packName(state) }));
  $('card-dialog').addEventListener('close', finish);

  /* ---------- the card ---------- */
  let cardId = 0;
  const number = id => '#' + String(id).padStart(4, '0');
  // Neighbours follow whatever is on screen, so Next walks the current view.
  const onScreen = () => [...$('grid').querySelectorAll('.mon:not([hidden])')].map(c => +c.dataset.id);

  function openCard(id) {
    drawCard(id);
    if (!$('card-dialog').open) $('card-dialog').showModal();
    $('card-dialog').scrollTop = 0;
  }
  function drawCard(id) {
    cardId = id;
    const [name, , games, types] = POKEMON[id - 1];
    const art = $('card-art');
    if (art.dataset.id !== String(id)) {
      art.dataset.id = id;
      art.classList.remove('ready');
      art.src = `art/${id}.webp`;
      art.alt = name;
    }
    $('card-art-box').style.setProperty('--type', TYPES[types[0]][1]);
    $('card-number').textContent = number(id);
    $('card-name').textContent = name;
    $('card-kind').textContent = PokemonStore.kindOf(id);
    $('card-types').replaceChildren(...types.map(t => {
      const chip = make('span', { textContent: TYPES[t][0] });
      chip.style.background = TYPES[t][1];
      return chip;
    }));
    const facts = PokemonStore.facts(id);
    $('card-facts').replaceChildren(...facts.map(([k, v]) => make('div', {}, make('dt', { textContent: k }), make('dd', { textContent: v }))));

    const stages = PokemonStore.family(id);
    $('card-family').replaceChildren(...(stages.length === 1 ? [make('p', { className: 'small', textContent: 'Does not evolve.' })]
      : stages.map(stage => make('div', { className: 'stage' }, ...stage.map(n => {
        const pic = cells[n].querySelector('i').cloneNode();
        const b = make('button', { type: 'button', className: 'mon' }, pic, make('span', { textContent: POKEMON[n - 1][0] }));
        if (n === id) b.setAttribute('aria-current', 'true');
        b.addEventListener('click', () => openCard(n));
        return b;
      })))));
    $('card-games').replaceChildren(...(games.length ? games.map(g => POKEMON_GAMES[g][0]) : ['Not in any of the regional lists on this page'])
      .map(g => make('li', { textContent: g })));
    drawCardMarks();
    const list = onScreen(), at = list.indexOf(id);
    $('card-prev').disabled = at < 1;
    $('card-next').disabled = at < 0 || at === list.length - 1;
  }
  function drawCardMarks() {
    sync($('card-rate'), Object.entries(offered(state)), 'rate', marks(state)[cardId], (b, label, r) => {
      b.setAttribute('aria-label', label);
      b.replaceChildren(icon(r));
    });
    $('card-rate').parentElement.classList.toggle('two-rows', state.scale === 'tiers');
    $('card-groups-box').hidden = !state.groups.length;
    $('card-groups').replaceChildren(...state.groups.map(g => {
      const box = make('input', { type: 'checkbox', checked: g.members.includes(cardId) });
      box.addEventListener('change', () => mark(cardId, g.id));
      return make('label', { className: 'check' }, box, g.name);
    }));
  }
  $('card-art').addEventListener('load', e => e.target.classList.add('ready'));
  $('card-rate').addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b) return;
    mark(cardId, b.dataset.rate);
    drawCardMarks();
  });
  const step = by => {
    const list = onScreen(), next = list[list.indexOf(cardId) + by];
    if (list.includes(cardId) && next) openCard(next);
  };
  $('card-prev').addEventListener('click', () => step(-1));
  $('card-next').addEventListener('click', () => step(1));
  $('card-dialog').addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft') step(-1);
    if (e.key === 'ArrowRight') step(1);
  });

  $('undo').addEventListener('click', () => {
    if (!history.length) return;
    [state.ratings, state.groups, state.tiers] = JSON.parse(history.pop());
    refreshAll();
    save();
  });
  function look(at) {
    view = at;
    refreshBars();
    refreshGrid();
    refreshBars();
    scrollTo(0, 0);
    $('views').querySelector('[aria-pressed=true]').scrollIntoView({ inline: 'center', block: 'nearest' });
  }
  $('views').addEventListener('click', e => { const b = e.target.closest('button'); if (b) look(b.dataset.view); });
  $('see-these').addEventListener('click', () => picked.size ? (pick([]), refreshBars()) : look(view === tool ? 'all' : tool));
  $('tools').addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.id === 'add-group') return openGroup(null);
    if (picked.size && !['look', 'select'].includes(b.dataset.tool)) return send([...picked], b.dataset.tool);
    tool = b.dataset.tool;
    refreshBars();
  });
  $('search').addEventListener('input', () => refreshGrid(false));
  $('order').addEventListener('change', e => {
    sortBy(e.target.value, PokemonViews.startsDown(e.target.value));
    scrollTo(0, 0);
  });
  $('direction').addEventListener('click', () => sortBy(state.order, !state.look.desc));
  // Boxes and the table are two places in the menu, and one page.
  function showAs(to) {
    if (to !== 'sorter' && to !== 'table') return false;
    if ((to === 'table') !== table()) {
      state.look.table = !table();
      refreshAll();
      save();
      scrollTo(0, 0);
    }
    return true;
  }
  PokemonDock.start(table() ? 'table' : 'sorter', showAs);
  // Arriving from another page. A save link's address is left alone.
  function asked() {
    const [, to] = location.hash.match(/^#(boxes|table)$/) || [];
    if (!to) return;
    window.history.replaceState(null, '', location.pathname);   // here, history is what Undo goes through
    showAs(to === 'boxes' ? 'sorter' : to);
  }
  ['customize', 'more-customize'].forEach(id => $(id).addEventListener('click', () => { $('more-dialog').close(); PokemonViews.open({ state, changed: () => { refreshAll(); save(); }, count: () => onScreen().length }); }));
  // The table scrolls sideways under headings that stay at the top of the screen.
  $('grid').addEventListener('scroll', () => { $('table-head').scrollLeft = $('grid').scrollLeft; }, { passive: true });
  new ResizeObserver(() => document.body.style.setProperty('--top', document.querySelector('.top').offsetHeight + 'px')).observe(document.querySelector('.top'));
  document.querySelectorAll('[data-scale]').forEach(b => b.addEventListener('click', () => {
    if (state.scale === b.dataset.scale) return;
    state.scale = b.dataset.scale;
    refreshAll();
    save();
  }));
  $('tidy').addEventListener('click', () => { refreshGrid(); refreshBars(); scrollTo(0, 0); });

  /* ---------- dialogs ---------- */
  document.querySelectorAll('dialog').forEach(d => d.addEventListener('click', e => {
    const r = d.getBoundingClientRect();
    const outside = e.target === d && e.detail && (e.clientY < r.top || e.clientY > r.bottom || e.clientX < r.left || e.clientX > r.right);
    if (outside || e.target.closest('[data-close]')) d.close();
  }));

  function setPicked(list) {
    state[state.by === 'gen' ? 'gens' : 'games'] = list;
    refreshBars();
    refreshGrid();
    save();
  }
  $('open-filter').addEventListener('click', () => openSettings());
  $('settings').addEventListener('click', () => openSettings());

  let editing = null;
  function openGroup(group) {
    editing = group;
    $('group-title').textContent = group ? 'Rename category' : 'New category';
    $('group-save').textContent = group ? 'Save name' : 'Create category';
    $('group-name').value = group ? group.name : '';
    $('group-dialog').showModal();
    $('group-name').focus();
  }
  $('group-form').addEventListener('submit', e => {
    e.preventDefault();
    const name = $('group-name').value.trim();
    if (!name) return;
    remember();
    if (editing) editing.name = name;
    else {
      tool = PokemonStore.addGroup(state, name);
      if (picked.size) { groupOf(tool).members.push(...picked); pick([]); tool = 'select'; }
    }
    $('group-dialog').close();
    refreshAll();
    save();
    $('tools').querySelector('[aria-pressed=true]').scrollIntoView({ inline: 'center', block: 'nearest' });
  });
  $('rename-group').addEventListener('click', () => openGroup(groupOf(view)));
  $('delete-group').addEventListener('click', () => {
    remember();
    state.groups = state.groups.filter(g => g.id !== view);
    refreshAll();
    save();
  });

  const say = text => { $('more-status').textContent = text; };
  async function copy(text, done) {
    try { await navigator.clipboard.writeText(text); say(done); }
    catch {
      $('list-text').hidden = false;
      $('list-text').value = text;
      $('list-text').select();
      say('Copying was blocked, so the text is in the box above for you to copy.');
    }
  }
  $('open-more').addEventListener('click', () => {
    say('');
    $('list-text').hidden = true;
    $('show-names').checked = state.names;
    $('more-dialog').showModal();
  });
  $('show-names').addEventListener('change', e => { state.names = e.target.checked; refreshBars(); save(); });
  $('rest-meh').addEventListener('click', () => {
    remember();
    pool().forEach(id => { state.ratings[id] ||= 'meh'; });
    refreshAll();
    save();
    say('Done. Undo is at the top of the page.');
  });
  PokemonPicture.button($('group-picture'), () => {
    const { name, members } = groupOf(view), ids = [...members].sort((a, b) => a - b);
    return ids.length && [PokemonPicture.board(name, String(ids.length), [{ ids }]), name];
  });
  $('copy-list').addEventListener('click', () => {
    const lists = [...Object.entries(ranks(state)).map(([r, label]) => [label, Object.keys(marks(state)).filter(id => marks(state)[id] === r)]),
      ...state.groups.map(g => [g.name, g.members])];
    copy(lists.filter(l => l[1].length).map(([title, ids]) =>
      `${title} (${ids.length})\n${ids.map(id => POKEMON[id - 1][0]).join(', ')}`).join('\n\n') || 'Nothing sorted yet.', 'Lists copied.');
  });
  $('reset').addEventListener('click', () => {
    const d = PokemonStore.dialog('Clear all my choices?',
      make('p', { textContent: 'This clears your ratings and categories here and in your save link. Your top fives stay.' }),
      PokemonStore.button('Clear all', 'main-button', () => { d.close(); clearAll(); }),
      PokemonStore.button('Cancel', 'plain wide', () => d.close()));
  });
  function clearAll() {
    remember();
    state.ratings = {};
    state.tiers = {};
    state.groups = [];
    refreshAll();
    save();
    say('Cleared. Undo is at the top of the page until you close it.');
  }

  /* ---------- keeping progress ---------- */
  const reload = () => {
    state = PokemonStore.load();
    history.length = 0;
    refreshAll();
  };
  $('save').addEventListener('click', () => PokemonStore.openSave(state, drawSave));
  // The game may have sorted more while this page sat in another tab or behind the Back button.
  addEventListener('storage', e => { if (e.key === PokemonStore.KEY) reload(); });
  addEventListener('pageshow', e => { if (e.persisted) reload(); });
  addEventListener('hashchange', () => { asked(); PokemonStore.receive(reload); });

  refreshAll();
  asked();
  $('notice').hidden = PokemonStore.canKeep();
  PokemonStore.start(reload, drawSave);
})();
