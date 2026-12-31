/* Pokemon sorter. Pick what a tap does at the bottom, then tap icons.
   Choices are kept by PokemonStore, which the game shares. */
(() => {
  const { labels, marks, REGIONS, TYPES, COLOR_NAMES, colorOf, make, icon } = PokemonStore;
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
  let view = 'none';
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

  // Each order lists its headings and says which heading a Pokemon goes under.
  const ORDERS = {
    number: { heads: REGIONS.map((r, i) => `Generation ${i + 1}: ${r}`), under: id => POKEMON[id - 1][1] - 1 },
    rating: {
      get heads() { return [...Object.values(labels(state)), 'Not sorted yet']; },
      under: id => { const keys = Object.keys(labels(state)), at = keys.indexOf(marks(state)[id]); return at < 0 ? keys.length : at; }
    },
    color: { heads: COLOR_NAMES, under: colorOf },
    type: { heads: TYPES.map(t => t[0]), under: id => POKEMON[id - 1][3][0] },
    name: { heads: [''], under: () => 0, compare: (a, b) => POKEMON[a - 1][0].localeCompare(POKEMON[b - 1][0]) }
  };
  function arrange() {
    const { heads, under, compare } = ORDERS[state.order];
    const piles = heads.map(() => []);
    POKEMON.forEach((_, i) => piles[under(i + 1)].push(i + 1));
    sections = piles.map((ids, i) => {
      if (compare) ids.sort(compare);
      const section = make('section', {}, make('div', { className: 'cells' }, ...ids.map(id => cells[id])));
      if (heads[i]) section.prepend(make('h2', { textContent: heads[i] }));
      return section;
    });
    $('grid').replaceChildren(...sections);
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
    cell.setAttribute('aria-label', [POKEMON[id - 1][0], rating ? labels(state)[rating] : 'Not sorted', ...groups.map(g => g.name)].join(', '));
  }

  const included = id => {
    const [, gen, games] = POKEMON[id - 1];
    return state.by === 'gen' ? state.gens.includes(gen) : games.some(g => state.games.includes(g));
  };
  const pool = () => POKEMON.map((_, i) => i + 1).filter(included);
  const left = () => pool().filter(id => !marks(state)[id]).length;
  const inView = (id, v) => v === 'all' || (v === 'none' ? !marks(state)[id]
    : labels(state)[v] ? marks(state)[id] === v : !!groupOf(v)?.members.includes(id));

  // Which icons are on screen. Not re-run on each tap, so icons never jump under a thumb.
  const plainText = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  function refreshGrid() {
    settled();
    arrange();
    const q = plainText($('search').value.trim());
    let shown = 0;
    POKEMON.forEach(([name], i) => {
      const show = included(i + 1) && inView(i + 1, view) && plainText(name).includes(q);
      cells[i + 1].hidden = !show;
      if (show) shown++;
    });
    sections.forEach(s => { s.hidden = !s.querySelector('.mon:not([hidden])'); });
    $('empty').hidden = shown > 0;
    $('see-results').hidden = !(pool().length && !q && view === 'none');
    $('empty-text').textContent = !pool().length ? 'No Pokémon selected yet. Use the button at the top left to choose some.'
      : q ? 'No match in this view.' : view === 'none' ? 'Everything here is sorted.' : 'Nothing here yet.';
  }

  function refreshBars() {
    const ids = pool();
    const views = [['none', 'Unsorted'], ['all', 'All'], ...Object.entries(labels(state)), ...state.groups.map(g => [g.id, g.name])];
    if (!views.some(([v]) => v === view)) view = left() ? 'none' : 'all';
    if (tool !== 'look' && !labels(state)[tool] && !groupOf(tool)) tool = Object.keys(labels(state))[0];
    // Reuse the buttons so focus and scroll position survive a tap.
    sync($('views'), views, 'view', view, (b, label, v) => {
      b.replaceChildren(label + ' ', make('b', { textContent: ids.filter(id => inView(id, v)).length }));
    });
    sync($('tools'), [['look', 'Look'], ...Object.entries(labels(state)), ...state.groups.map(g => [g.id, g.name])], 'tool', tool, (b, label, t) => {
      const g = groupOf(t);
      if (g) b.style.setProperty('--c', g.color);
      b.replaceChildren(g ? make('em') : icon(t), ...(state.scale === 'tiers' && !g && t !== 'look' ? [] : [make('span', { textContent: label })]));
      b.setAttribute('aria-label', label);
      if (t === 'look') return;
      // Each rating or group is a pile: a count, and up to three cards showing behind.
      const size = ids.filter(id => inView(id, t)).length;
      b.append(make('small', { textContent: size }));
      b.dataset.pile = size > 30 ? 3 : size > 8 ? 2 : size ? 1 : 0;
      b.setAttribute('aria-label', `${label}, ${size}`);
    });
    if (!$('add-group')) {
      $('tools').append(make('button', { type: 'button', id: 'add-group', className: 'add', textContent: '+ Category' }));
    } else $('tools').append($('add-group'));

    $('open-filter').textContent = (PokemonStore.packName(state) || 'Choose Pokémon') + (ids.length && !left() ? ' \u2713' : '');
    $('hint').textContent = tool === 'look' ? 'Tap a Pok\u00e9mon to open its card.' : groupOf(tool) ? `Tap to add to ${groupOf(tool).name}. Hold to see its card.`
      : `Tap to ${state.scale === 'tiers' ? 'put in ' + labels(state)[tool] : 'mark ' + labels(state)[tool].toLowerCase()}. Hold to see its card.`;
    $('order').value = state.order;
    // Icons stay put while you tap, so offer to re-sort once some are under the wrong heading.
    $('tidy').hidden = !(state.order === 'rating' && sections.some((s, i) => [...s.querySelectorAll('.mon:not([hidden])')].some(c => ORDERS.rating.under(+c.dataset.id) !== i)));
    $('group-bar').hidden = !groupOf(view);
    $('undo').disabled = !history.length;
    const todo = left(), bar = $('done-bar');
    bar.firstElementChild.style.width = `${ids.length ? (ids.length - todo) / ids.length * 100 : 0}%`;
    bar.setAttribute('aria-valuemax', ids.length);
    bar.setAttribute('aria-valuenow', ids.length - todo);
    $('rest-meh').textContent = `Mark the ${todo} unsorted as neutral`;
    $('rest-meh').disabled = !todo;
    $('rest-meh').hidden = state.scale === 'tiers';
    document.querySelectorAll('[data-scale]').forEach(b => b.setAttribute('aria-pressed', b.dataset.scale === state.scale));
    $('filter-done').textContent = `Show ${ids.length} Pokémon`;
    document.body.classList.toggle('no-names', !state.names);
  }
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
    else mark(+cell.dataset.id, tool);
  });
  // Put a rating or group on one Pokemon, or take it off if it is already there.
  function mark(id, tool) {
    const group = groupOf(tool), before = left();
    remember();
    if (group) {
      const at = group.members.indexOf(id);
      if (at < 0) group.members.push(id); else group.members.splice(at, 1);
    } else if (marks(state)[id] === tool) delete marks(state)[id];
    else marks(state)[id] = tool;
    paint(id);
    refreshBars();
    save();
    react(id, tool, group ? group.members.includes(id) : marks(state)[id] === tool);
    if (before && !left()) { finishDue = true; lastMarked = id; setTimeout(finish, calm.matches ? 0 : 750); }
  }

  /* ---------- clearing the board ----------
     A Pokemon that no longer belongs in this view flies to its pile and leaves a gap. The gaps
     close once tapping pauses, so nothing moves under a thumb that is still going. */
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  let gapTimer;
  const gaps = () => $('grid').querySelectorAll('.left');
  function closeSoon() { clearTimeout(gapTimer); if (gaps().length) gapTimer = setTimeout(closeGaps, 600); }
  function settled() { clearTimeout(gapTimer); gaps().forEach(c => c.classList.remove('left')); }
  function react(id, tool, added) {
    const cell = cells[id], leaving = !inView(id, view);
    const pile = [...$('tools').children].find(b => b.dataset.tool === tool);
    if (!calm.matches && !document.querySelector('dialog[open]')) {
      if (added && leaving) fly(cell, pile);
      else {
        cell.animate({ transform: ['scale(.9)', 'scale(1.08)', 'none'] }, { duration: 220, easing: 'ease-out' });
        if (added) bump(pile);
      }
    }
    cell.classList.toggle('left', leaving);
    closeSoon();
  }
  const bump = pile => pile?.animate({ transform: ['none', 'translateY(-5px) scale(1.09)', 'none'] }, { duration: 240, easing: 'ease-out' });
  function fly(cell, pile) {
    const from = cell.querySelector('i').getBoundingClientRect(), to = pile.getBoundingClientRect();
    const sprite = make('i', { className: 'flying' });
    sprite.style.cssText = `left:${from.x}px;top:${from.y}px;background-position:${cell.querySelector('i').style.backgroundPosition}`;
    document.body.append(sprite);
    const x = Math.max(20, Math.min(innerWidth - 20, to.x + to.width / 2)) - from.x - 32, y = to.y + to.height / 2 - from.y - 32;
    sprite.animate([
      { transform: 'none', easing: 'ease-out' },
      { transform: `translate(${x * .12}px, -26px) scale(1.2)`, offset: .3, easing: 'ease-in' },
      { transform: `translate(${x}px, ${y}px) scale(.35)`, opacity: .7 }
    ], { duration: 430 }).finished.catch(() => {}).then(() => { sprite.remove(); bump(pile); });
  }
  function closeGaps() {
    if (!gaps().length || document.querySelector('dialog[open]')) return;
    const near = () => [...$('grid').querySelectorAll('.mon:not([hidden]):not(.left), h2')]
      .map(el => [el, el.getBoundingClientRect()]).filter(([, r]) => r.bottom > -100 && r.top < innerHeight + 300);
    const was = calm.matches ? [] : near();
    gaps().forEach(c => { c.hidden = true; });
    settled();
    sections.forEach(s => { s.hidden = !s.querySelector('.mon:not([hidden])'); });
    if (sections.every(s => s.hidden)) return refreshGrid();
    was.forEach(([el, r]) => {
      const now = el.getBoundingClientRect(), x = r.x - now.x, y = r.y - now.y;
      if (now.width && (x || y)) el.animate({ transform: [`translate(${x}px, ${y}px)`, 'none'] }, { duration: 260, easing: 'ease-out' });
    });
  }
  $('grid').addEventListener('pointerdown', () => clearTimeout(gapTimer));
  ['pointerup', 'pointercancel'].forEach(t => addEventListener(t, closeSoon));
  addEventListener('scroll', closeSoon, { passive: true });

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
      view = 'none';
      setPicked([n]);
      if (!left()) { view = 'all'; refreshAll(); }
      scrollTo(0, 0);
    }, settings: redraw => PokemonSettings.open({ state, apply: ({ scale, by, gens, games }) => {
      Object.assign(state, { scale, by, gens, games });
      refreshAll();
      save();
      redraw(state);
    } }) }).addEventListener('close', closeSoon);
  }
  $('see-results').addEventListener('click', () => seeProgress('sorted'));
  $('see-progress').addEventListener('click', () => seeProgress('sorted'));
  $('card-dialog').addEventListener('close', () => { finish(); closeSoon(); });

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
    sync($('card-rate'), Object.entries(labels(state)), 'rate', marks(state)[cardId], (b, label, r) => {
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

  // Touch and hold (or right-click) opens the card whatever the current tool is.
  let holdTimer, holdStart, held = false;
  const endHold = () => clearTimeout(holdTimer);
  $('grid').addEventListener('pointerdown', e => {
    held = false;
    endHold();
    const cell = e.target.closest('.mon');
    if (!cell || e.button) return;
    holdStart = [e.clientX, e.clientY];
    holdTimer = setTimeout(() => { held = true; openCard(+cell.dataset.id); }, 450);
  });
  $('grid').addEventListener('pointermove', e => {
    if (holdStart && Math.hypot(e.clientX - holdStart[0], e.clientY - holdStart[1]) > 10) endHold();
  });
  ['pointerup', 'pointercancel', 'pointerleave'].forEach(t => $('grid').addEventListener(t, endHold));
  addEventListener('scroll', endHold, { passive: true });
  $('grid').addEventListener('contextmenu', e => {
    const cell = e.target.closest('.mon');
    if (!cell) return;
    e.preventDefault();
    endHold();
    if (!held) { held = e.pointerType === 'touch'; openCard(+cell.dataset.id); }
  });
  // Lifting the finger after a hold must not also sort the icon, or close or press the card.
  document.addEventListener('click', e => {
    if (!held || !e.detail) return;
    held = false;
    e.preventDefault();
    e.stopPropagation();
  }, true);
  document.addEventListener('pointerdown', () => { held = false; }, true);
  $('undo').addEventListener('click', () => {
    if (!history.length) return;
    [state.ratings, state.groups, state.tiers] = JSON.parse(history.pop());
    refreshAll();
    save();
  });
  $('views').addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b) return;
    view = b.dataset.view;
    refreshBars();
    refreshGrid();
    scrollTo(0, 0);
  });
  $('tools').addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.id === 'add-group') return openGroup(null);
    tool = b.dataset.tool;
    refreshBars();
  });
  $('search').addEventListener('input', refreshGrid);
  $('order').addEventListener('change', e => {
    state.order = e.target.value;
    refreshGrid();
    refreshBars();
    save();
    scrollTo(0, 0);
  });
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

  function drawOptions() {
    const byGen = state.by === 'gen';
    $('by-gen').setAttribute('aria-pressed', byGen);
    $('by-game').setAttribute('aria-pressed', !byGen);
    $('filter-help').textContent = byGen
      ? 'A generation is the set of new Pokémon added in one era of the games. Turning one off never loses your choices.'
      : 'Shows every Pokémon in that game\u2019s own Pokédex, including expansions. Many appear in more than one game.';
    const options = byGen
      ? REGIONS.map((r, i) => [i + 1, `Generation ${i + 1}: ${r}`, POKEMON.map((_, j) => j + 1).filter(id => POKEMON[id - 1][1] === i + 1)])
      : POKEMON_GAMES.map(([name], i) => [i, name, POKEMON.map((_, j) => j + 1).filter(id => POKEMON[id - 1][2].includes(i))]);
    const picked = byGen ? state.gens : state.games;
    $('options').replaceChildren(...options.map(([value, label, ids]) => {
      const box = make('input', { type: 'checkbox', checked: picked.includes(value) });
      box.addEventListener('change', () => {
        setPicked(box.checked ? [...current(), value].sort((a, b) => a - b) : current().filter(v => v !== value));
      });
      return make('label', {}, box, label, make('span', { textContent: ids.length + (ids.every(id => marks(state)[id]) ? ' \u2713' : '') }));
    }));
  }
  const current = () => state.by === 'gen' ? state.gens : state.games;
  function setPicked(list) {
    state[state.by === 'gen' ? 'gens' : 'games'] = list;
    refreshBars();
    refreshGrid();
    save();
  }
  $('open-filter').addEventListener('click', () => { drawOptions(); $('filter-dialog').showModal(); });
  ['gen', 'game'].forEach(by => $('by-' + by).addEventListener('click', () => {
    state.by = by;
    setPicked(current());
    drawOptions();
  }));
  $('pick-all').addEventListener('click', () => {
    setPicked(state.by === 'gen' ? REGIONS.map((_, i) => i + 1) : POKEMON_GAMES.map((_, i) => i));
    drawOptions();
  });
  $('pick-none').addEventListener('click', () => { setPicked([]); drawOptions(); });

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
    const lists = [...Object.entries(labels(state)).map(([r, label]) => [label, Object.keys(marks(state)).filter(id => marks(state)[id] === r)]),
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
  addEventListener('hashchange', () => PokemonStore.receive(reload));

  if (!left()) view = 'all';
  refreshAll();
  $('notice').hidden = PokemonStore.canKeep();
  PokemonStore.start(reload, drawSave);
})();
