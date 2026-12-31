/* Top 5 and top 10 lists. PokemonStore keeps them, so the save link carries them too.
   #list=<key> in the address is the open list, which makes the phone's back button work. */
(() => {
  const { REGIONS, TYPES, make, dialog, button } = PokemonStore;
  const $ = id => document.getElementById(id);
  const MOST = 40;   // lists someone can name, which keeps a save well inside the service's limit
  const all = POKEMON.map((_, i) => i + 1);
  const FIRST = [1, 152, 252, 387, 495, 650, 722, 810, 906];   // each generation opens with its three starter families

  /* ---------- categories ---------- */
  const PRESETS = [
    ['', [['all', () => true],
      ['starters', id => FIRST.some(n => id >= n && id < n + 9)],
      ['legendary', id => POKEMON[id - 1][7] > 0]]],
    ['By generation', REGIONS.map((r, i) => ['gen' + (i + 1), id => POKEMON[id - 1][1] === i + 1])],
    ['By type', TYPES.map((t, i) => ['type' + i, id => POKEMON[id - 1][3].includes(i)])]
  ];
  const presets = new Map(PRESETS.flatMap(([, list]) => list).map(([key, has]) => [key, { name: PokemonStore.listName(key), has }]));

  let lists = PokemonStore.load().lists, open = null;
  const saved = key => lists.find(l => l.key === key);
  const known = key => presets.has(key) || !!saved(key);
  const nameOf = key => presets.get(key)?.name ?? saved(key).name;
  const view = key => saved(key) || { key, name: '', size: 5, picks: [] };
  const shown = key => { const { size, picks } = view(key); return picks.slice(0, size); };

  // Read fresh before each change, so another tab's lists are never overwritten.
  function edit(key, change) {
    lists = PokemonStore.load().lists;
    const list = view(key);
    change(list);
    if (!saved(key)) lists.push(list);
    // A preset with nothing in it is the same as one never opened.
    if (presets.has(key) && !list.picks.length && list.size === 5) lists = lists.filter(l => l.key !== key);
    keep();
  }
  function keep() {
    $('notice').hidden = PokemonStore.saveLists(lists);
    drawSave();
  }
  const drawSave = () => $('save').classList.toggle('due', PokemonStore.unsaved(PokemonStore.load()) > 0);

  function sprite(id) {
    const i = make('i');
    i.style.setProperty('--x', (id - 1) % 32);
    i.style.setProperty('--y', Math.floor((id - 1) / 32));
    return i;
  }

  /* ---------- all lists ---------- */
  function drawHome() {
    const card = key => {
      const picks = shown(key), { size } = view(key);
      const a = make('a', { href: '#list=' + key, className: 'card' }, make('strong', { textContent: nameOf(key) }),
        make('small', { textContent: picks.length ? `Top ${size}, ${picks.length} of ${size}` : `Top ${size}` }));
      if (picks.length) a.append(make('span', { className: 'faces' }, ...picks.slice(0, 5).map(sprite)));
      if (key.startsWith('type')) a.style.borderLeft = `6px solid ${TYPES[key.slice(4)][1]}`;
      return a;
    };
    const shelf = (title, keys) => make('section', {}, ...(title ? [make('h2', { textContent: title })] : []), make('div', { className: 'cards' }, ...keys.map(card)));
    const mine = lists.filter(l => l.key.startsWith('my-') || l.picks.length && presets.has(l.key)).map(l => l.key);
    $('shelves').replaceChildren(...(mine.length ? [shelf('My lists', mine)] : []),
      ...PRESETS.map(([title, list]) => shelf(title || (mine.length ? 'Categories' : ''), list.map(([key]) => key))));
    $('new').disabled = lists.filter(l => l.key.startsWith('my-')).length >= MOST;
  }

  /* ---------- one list ---------- */
  function drawList() {
    const { size } = view(open), picks = shown(open);
    $('title').textContent = nameOf(open);
    document.querySelectorAll('[data-size]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.size === size));
    $('ranks').replaceChildren(...Array.from({ length: size }, (_, i) => {
      const id = picks[i], rank = make('b', { textContent: i + 1 });
      if (!id) {
        const add = make('button', { type: 'button', className: 'add' }, rank, 'Add');
        add.setAttribute('aria-label', `Add number ${i + 1}`);
        add.addEventListener('click', openPicker);
        return make('li', {}, add);
      }
      const name = POKEMON[id - 1][0];
      const act = (text, label, off, change) => {
        const b = make('button', { type: 'button', textContent: text, disabled: off });
        b.setAttribute('aria-label', label);
        b.addEventListener('click', () => { edit(open, l => change(l.picks, l.picks.indexOf(id))); drawList(); });
        return b;
      };
      const swap = (list, a, b) => { if (a >= 0 && b >= 0 && b < list.length) [list[a], list[b]] = [list[b], list[a]]; };
      return make('li', { className: 'filled' }, rank, make('img', { src: `art/${id}.webp`, alt: '', width: 64, height: 64 }), make('span', { textContent: name }),
        act('\u2191', `Move ${name} up`, i === 0, (list, at) => swap(list, at, at - 1)),
        act('\u2193', `Move ${name} down`, i === picks.length - 1, (list, at) => swap(list, at, at + 1)),
        act('\u00d7', `Remove ${name}`, false, (list, at) => { if (at >= 0) list.splice(at, 1); }));
    }));
    $('picture').disabled = !picks.length;
    $('own').hidden = presets.has(open);
  }
  document.querySelectorAll('[data-size]').forEach(b => b.addEventListener('click', () => {
    edit(open, l => { l.size = +b.dataset.size; });
    drawList();
  }));
  PokemonPicture.button($('picture'), () => {
    const picks = shown(open), name = nameOf(open);
    return [PokemonPicture.top(name, `Top ${view(open).size}`, picks), `top ${view(open).size} ${name}`];
  });

  /* ---------- finding Pokemon ---------- */
  const plainText = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const words = POKEMON.map(p => plainText([p[0], ...p[3].map(t => TYPES[t][0])].join('\n')));
  const tiles = new Map();
  let heads = [];
  function openPicker() {
    const has = presets.get(open)?.has || (() => true);
    tiles.clear();
    // Best rated first, under a heading for each rating, then everyone else.
    const state = PokemonStore.load(), marked = PokemonStore.marks(state), can = all.filter(has);
    const parts = [...Object.entries(PokemonStore.ranks(state)).map(([r, label]) => [label, can.filter(id => marked[id] === r)]), ['Not sorted yet', can.filter(id => !marked[id])]].filter(([, ids]) => ids.length);
    heads = [];
    $('tiles').replaceChildren(...parts.flatMap(([label, ids]) => {
      const tilesHere = ids.map(tile);
      if (parts.length < 2) return tilesHere;
      const head = make('h3', { textContent: label });
      heads.push([head, tilesHere]);
      return [head, ...tilesHere];
    }));
    function tile(id) {
      const b = make('button', { type: 'button', className: 'tile' }, sprite(id), make('span', { textContent: POKEMON[id - 1][0] }));
      b.dataset.id = id;
      tiles.set(id, b);
      return b;
    }
    $('picker-title').textContent = nameOf(open);
    $('search').value = '';
    search();
    drawPicks();
    $('picker').showModal();
    $('picker').scrollTop = 0;
  }
  function search() {
    const q = plainText($('search').value.trim());
    let any = false;
    tiles.forEach((b, id) => { b.hidden = !words[id - 1].split('\n').some((w, i) => i ? w.startsWith(q) : w.includes(q)); any ||= !b.hidden; });
    heads.forEach(([head, under]) => { head.hidden = under.every(b => b.hidden); });
    $('empty').hidden = any;
  }
  function drawPicks() {
    const picks = shown(open), { size } = view(open);
    tiles.forEach((b, id) => {
      const at = picks.indexOf(id);
      b.querySelector('b')?.remove();
      if (at >= 0) b.append(make('b', { textContent: at + 1 }));
      b.setAttribute('aria-pressed', at >= 0);
    });
    $('picker-status').textContent = `${picks.length} of ${size}`;
  }
  $('search').addEventListener('input', () => { search(); $('picker').scrollTop = 0; });
  $('tiles').addEventListener('click', e => {
    const id = +e.target.closest('.tile')?.dataset.id;
    if (!id) return;
    let full = false;
    edit(open, l => {
      const at = l.picks.indexOf(id);
      if (at >= 0 && at < l.size) l.picks.splice(at, 1);
      else if (l.picks.length >= l.size) full = true;
      else l.picks.push(id);
    });
    drawPicks();
    if (full) $('picker-status').textContent = 'This list is full. Tap one you picked to take it out.';
  });
  $('picker-done').addEventListener('click', () => $('picker').close());
  $('picker').addEventListener('close', () => { if (open) drawList(); });

  /* ---------- naming ---------- */
  let naming = null;
  function openName(key) {
    naming = key;
    $('name-title').textContent = key ? 'Rename list' : 'New list';
    $('name-save').textContent = key ? 'Save name' : 'Create list';
    $('name').value = key ? nameOf(key) : '';
    $('name-dialog').showModal();
    $('name').focus();
  }
  $('new').addEventListener('click', () => openName(null));
  $('rename').addEventListener('click', () => openName(open));
  $('name-cancel').addEventListener('click', () => $('name-dialog').close());
  $('name-form').addEventListener('submit', e => {
    e.preventDefault();
    const name = $('name').value.trim();
    if (!name) return;
    const key = naming || 'my-' + Array.from(crypto.getRandomValues(new Uint8Array(6)), n => (n % 36).toString(36)).join('');
    edit(key, l => { l.name = name; });
    $('name-dialog').close();
    if (naming) drawList(); else location.hash = 'list=' + key;
  });
  $('delete').addEventListener('click', () => {
    const key = open;
    const d = dialog('Delete this list?',
      button('Delete list', 'main-button', () => {
        d.close();
        lists = PokemonStore.load().lists.filter(l => l.key !== key);
        keep();
        location.hash = '';
      }),
      button('Cancel', 'plain wide', () => d.close()));
  });
  [$('picker'), $('name-dialog')].forEach(d => d.addEventListener('click', e => {
    const r = d.getBoundingClientRect();
    if (e.target === d && e.detail && (e.clientY < r.top || e.clientY > r.bottom || e.clientX < r.left || e.clientX > r.right)) d.close();
  }));

  /* ---------- moving around, and keeping progress ---------- */
  let homeAt = 0;
  function route() {
    const key = location.hash.match(/^#list=([\w-]+)$/)?.[1], was = open;
    if (!was) homeAt = scrollY;
    open = key && known(key) ? key : null;
    if (was !== open) [$('picker'), $('name-dialog')].forEach(d => d.open && d.close());
    $('home').hidden = !!open;
    $('list').hidden = !open;
    if (open) drawList(); else drawHome();
    if (was !== open) scrollTo(0, open ? 0 : homeAt);
  }
  function reload() {
    lists = PokemonStore.load().lists;
    route();
    if ($('picker').open) drawPicks();
    drawSave();
    drawBar();
  }
  $('save').addEventListener('click', () => PokemonStore.openSave(PokemonStore.load(), drawSave));
  addEventListener('hashchange', () => { route(); PokemonStore.receive(reload); });
  addEventListener('storage', e => { if (e.key === PokemonStore.LISTS_KEY) reload(); });
  addEventListener('pageshow', e => { if (e.persisted) reload(); });

  /* ---------- the bar at the top, the same as in the sorter ---------- */
  const drawBar = () => PokemonProgress.bar(PokemonStore.load());
  const change = edit => { const s = PokemonStore.load(); edit(s); PokemonStore.save(s); drawBar(); drawSave(); return PokemonStore.load(); };
  const openSettings = (done = () => {}) => PokemonSettings.open({ state: PokemonStore.load(), apply: ({ scale, by, gens, games }) => done(change(s => Object.assign(s, { scale, by, gens, games }))) });
  $('settings').addEventListener('click', () => openSettings());
  $('see-progress').addEventListener('click', () => PokemonProgress.open({ main: 'Close', state: PokemonStore.load(), change, settings: openSettings,
    pick: n => { change(s => { s.by = 'gen'; s.gens = [n]; }); location.href = './'; } }));
  $('create-graphic').addEventListener('click', () => { const s = PokemonStore.load(); PokemonCards.open({ state: s, ids: PokemonProgress.inPacks(s), title: PokemonStore.packName(s) }); });

  PokemonDock.start('top');
  route();
  drawBar();
  drawSave();
  $('notice').hidden = PokemonStore.canKeep();
  PokemonStore.start(reload, drawSave);
})();
