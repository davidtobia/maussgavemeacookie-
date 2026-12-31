/* Pokemon sorter. Pick what a tap does at the bottom, then tap icons.
   Choices are kept by PokemonStore, which the game shares. */
(() => {
  const { RATINGS, REGIONS, COLORS, TYPES, make, icon } = PokemonStore;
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
    history.push(JSON.stringify([state.ratings, state.groups]));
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
  const COLOR_NAMES = ['Red', 'Pink', 'Purple', 'Blue', 'Green', 'Yellow', 'Brown', 'White', 'Gray', 'Black'];
  const COLOR_AT = [9, 3, 6, 8, 4, 1, 2, 0, 7, 5];   // data color 1-10 to its place in COLOR_NAMES
  const ORDERS = {
    number: { heads: REGIONS.map((r, i) => `Generation ${i + 1}: ${r}`), under: id => POKEMON[id - 1][1] - 1 },
    rating: { heads: ['Thumbs up', 'Neutral', 'Thumbs down', 'Not sorted yet'], under: id => ({ up: 0, meh: 1, down: 2 })[state.ratings[id]] ?? 3 },
    color: { heads: COLOR_NAMES, under: id => COLOR_AT[POKEMON[id - 1][9] - 1] },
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
    const cell = cells[id], rating = state.ratings[id];
    const groups = state.groups.filter(g => g.members.includes(id));
    cell.querySelector('svg')?.remove();
    cell.querySelector('.dots')?.remove();
    if (rating) { cell.dataset.rating = rating; cell.append(icon(rating)); } else delete cell.dataset.rating;
    if (groups.length) {
      const dots = make('div', { className: 'dots' });
      groups.slice(0, 5).forEach(g => { const d = make('u'); d.style.background = g.color; dots.append(d); });
      cell.append(dots);
    }
    cell.setAttribute('aria-label', [POKEMON[id - 1][0], rating ? RATINGS[rating] : 'Not sorted', ...groups.map(g => g.name)].join(', '));
  }

  const included = id => {
    const [, gen, games] = POKEMON[id - 1];
    return state.by === 'gen' ? state.gens.includes(gen) : games.some(g => state.games.includes(g));
  };
  const pool = () => POKEMON.map((_, i) => i + 1).filter(included);
  const inView = (id, v) => v === 'all' || (v === 'none' ? !state.ratings[id]
    : RATINGS[v] ? state.ratings[id] === v : !!groupOf(v)?.members.includes(id));

  // Which icons are on screen. Not re-run on each tap, so icons never jump under a thumb.
  const plainText = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  function refreshGrid() {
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
    $('empty').textContent = !pool().length ? 'No Pokémon selected yet. Use the button at the top left to choose some.'
      : q ? 'No match in this view.' : view === 'none' ? 'Everything here is sorted.' : 'Nothing here yet.';
  }

  function refreshBars() {
    const ids = pool();
    const views = [['all', 'All'], ['none', 'Unsorted'], ...Object.entries(RATINGS), ...state.groups.map(g => [g.id, g.name])];
    if (!views.some(([v]) => v === view)) view = 'all';
    if (tool !== 'look' && !RATINGS[tool] && !groupOf(tool)) tool = 'up';
    // Reuse the buttons so focus and scroll position survive a tap.
    sync($('views'), views, 'view', view, (b, label, v) => {
      b.replaceChildren(label + ' ', make('b', { textContent: ids.filter(id => inView(id, v)).length }));
    });
    sync($('tools'), [['look', 'Look'], ...Object.entries(RATINGS), ...state.groups.map(g => [g.id, g.name])], 'tool', tool, (b, label, t) => {
      const g = groupOf(t);
      if (g) b.style.setProperty('--c', g.color);
      b.replaceChildren(g ? make('em') : icon(t), make('span', { textContent: label }));
    });
    if (!$('add-group')) {
      $('tools').append(make('button', { type: 'button', id: 'add-group', className: 'add', textContent: '+ Group' }));
    } else $('tools').append($('add-group'));

    const picked = state.by === 'gen' ? state.gens : state.games;
    const only = picked.length === 1;
    $('open-filter').textContent = !picked.length ? 'Choose Pokémon'
      : state.by === 'gen' ? (picked.length === 9 ? 'All generations' : only ? `Generation ${picked[0]}` : `${picked.length} generations`)
      : (only ? POKEMON_GAMES[picked[0]][0] : `${picked.length} games`);
    $('hint').textContent = tool === 'look' ? 'Tap a Pok\u00e9mon to open its card.' : groupOf(tool) ? `Tap to add to ${groupOf(tool).name}. Hold to see its card.`
      : `Tap to mark ${RATINGS[tool].toLowerCase()}. Hold to see its card.`;
    $('order').value = state.order;
    // Icons stay put while you tap, so offer to re-sort once some are under the wrong heading.
    $('tidy').hidden = !(state.order === 'rating' && sections.some((s, i) => [...s.querySelectorAll('.mon:not([hidden])')].some(c => ORDERS.rating.under(+c.dataset.id) !== i)));
    $('group-bar').hidden = !groupOf(view);
    $('undo').disabled = !history.length;
    const left = ids.filter(id => !state.ratings[id]).length;
    $('rest-meh').textContent = `Mark the ${left} unsorted as neutral`;
    $('rest-meh').disabled = !left;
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
    const group = groupOf(tool);
    remember();
    if (group) {
      const at = group.members.indexOf(id);
      if (at < 0) group.members.push(id); else group.members.splice(at, 1);
    } else if (state.ratings[id] === tool) delete state.ratings[id];
    else state.ratings[id] = tool;
    paint(id);
    refreshBars();
    save();
  }

  /* ---------- the card ---------- */
  let cardId = 0;
  const children = POKEMON.map(() => []);
  POKEMON.forEach((p, i) => { if (p[8]) children[p[8] - 1].push(i + 1); });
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
    const [name, gen, games, types, kind, dm, hg, special] = POKEMON[id - 1];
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
    $('card-kind').textContent = kind + (special ? `, ${special === 2 ? 'Mythical' : 'Legendary'}` : '');
    $('card-types').replaceChildren(...types.map(t => {
      const chip = make('span', { textContent: TYPES[t][0] });
      chip.style.background = TYPES[t][1];
      return chip;
    }));
    const inches = Math.round(dm * 3.93701), pounds = hg * 0.220462;
    const facts = [['Height', `${Math.floor(inches / 12)}\u2032 ${inches % 12}\u2033 (${dm / 10} m)`],
      ['Weight', `${pounds < 10 ? pounds.toFixed(1) : Math.round(pounds).toLocaleString('en-US')} lb (${hg / 10} kg)`],
      ['First appeared', `Generation ${gen}, ${REGIONS[gen - 1]}`]];
    $('card-facts').replaceChildren(...facts.map(([k, v]) => make('div', {}, make('dt', { textContent: k }), make('dd', { textContent: v }))));

    let root = id;
    while (POKEMON[root - 1][8]) root = POKEMON[root - 1][8];
    const stages = [];
    for (let stage = [root]; stage.length; stage = stage.flatMap(n => children[n - 1])) stages.push(stage);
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
    sync($('card-rate'), Object.entries(RATINGS), 'rate', state.ratings[cardId], (b, label, r) => {
      b.setAttribute('aria-label', label);
      b.replaceChildren(icon(r));
    });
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
    [state.ratings, state.groups] = JSON.parse(history.pop());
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
      ? REGIONS.map((r, i) => [i + 1, `Generation ${i + 1}: ${r}`, POKEMON.filter(p => p[1] === i + 1).length])
      : POKEMON_GAMES.map(([name], i) => [i, name, POKEMON.filter(p => p[2].includes(i)).length]);
    const picked = byGen ? state.gens : state.games;
    $('options').replaceChildren(...options.map(([value, label, count]) => {
      const box = make('input', { type: 'checkbox', checked: picked.includes(value) });
      box.addEventListener('change', () => {
        setPicked(box.checked ? [...current(), value].sort((a, b) => a - b) : current().filter(v => v !== value));
      });
      return make('label', {}, box, label, make('span', { textContent: count }));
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
    $('group-title').textContent = group ? 'Rename group' : 'New group';
    $('group-save').textContent = group ? 'Save name' : 'Create group';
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
      const n = 1 + Math.max(0, ...state.groups.map(g => +g.id.slice(1)));
      const color = COLORS.find(c => !state.groups.some(g => g.color === c)) || COLORS[n % COLORS.length];
      state.groups.push({ id: 'g' + n, name, color, members: [] });
      tool = 'g' + n;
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
  $('copy-list').addEventListener('click', () => {
    const lists = [...Object.keys(RATINGS).map(r => [RATINGS[r], Object.keys(state.ratings).filter(id => state.ratings[id] === r)]),
      ...state.groups.map(g => [g.name, g.members])];
    copy(lists.filter(l => l[1].length).map(([title, ids]) =>
      `${title} (${ids.length})\n${ids.map(id => POKEMON[id - 1][0]).join(', ')}`).join('\n\n') || 'Nothing sorted yet.', 'Lists copied.');
  });
  $('reset').addEventListener('click', () => {
    remember();
    state.ratings = {};
    state.groups = [];
    refreshAll();
    save();
    say('Cleared. Undo is at the top of the page until you close it.');
  });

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

  refreshAll();
  $('notice').hidden = PokemonStore.canKeep();
  PokemonStore.start(reload, drawSave);
})();
