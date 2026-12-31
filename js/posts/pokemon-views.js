/* Everything a Pokemon can be sorted by, filtered by or shown with in the sorter, the Customize screen
   that chooses among them, and the views someone saves. The layout itself lives in state.look and
   state.order (see cleanLook in pokemon-store.js); pokemon-sorter.js draws it. */
const PokemonViews = (() => {
  const { labels, marks, REGIONS, TYPES, COLOR_NAMES, colorOf, make, button, FIELDS, RANGED } = PokemonStore;
  const row = id => POKEMON[id - 1], stats = id => POKEMON_STATS[id - 1];
  const evolves = new Set(POKEMON.map(p => p[8]).filter(Boolean));
  const stageOf = id => { let n = 1; for (let at = id; row(at)[8]; at = row(at)[8]) n++; return n; };
  const stage = POKEMON.map((_, i) => stageOf(i + 1));
  const STAGES = ['First form', 'Second form', 'Third form'], SPECIAL = ['Neither', 'Legendary', 'Mythical'];
  const round = (n, places = 0) => Math.round(n * 10 ** places) / 10 ** places;
  const plain = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

  // Heights and weights are compared as they're shown, so "at least 100 lb" includes one that says 100 lb.
  const inches = id => Math.round(row(id)[5] * 3.93701);
  const pounds = id => { const n = row(id)[6] * 0.220462; return n < 10 ? round(n, 1) : Math.round(n); };
  const stat = (name, short, i) => ({ name, short, wide: 60, value: id => stats(id)[i] });
  const total = id => stats(id).slice(0, 6).reduce((a, b) => a + b);

  /* name, the table's heading if it's shorter, width in px, and value(id, look, state): a number or text.
     heads and under group the boxes; without them it's one long box. */
  const F = {
    dex: { name: 'Number', short: 'No.', wide: 62, value: id => id, show: id => '#' + String(id).padStart(4, '0') },
    name: { name: 'Name', wide: 0, value: id => plain(row(id)[0]) },
    type: { name: 'Type', wide: 152, value: id => row(id)[3][0], heads: TYPES.map(t => t[0]) },
    number: { name: 'Generation', short: 'Gen', wide: 58, value: id => row(id)[1], heads: REGIONS.map((r, i) => `Generation ${i + 1}: ${r}`), under: id => row(id)[1] - 1 },
    category: { name: 'Category', wide: 176, value: id => plain(row(id)[4]), show: id => row(id)[4] },
    height: { name: 'Height', wide: 82, unit: look => look.metric ? 'm' : 'ft', value: (id, look) => look.metric ? row(id)[5] / 10 : round(inches(id) / 12, 2), show: (id, look) => look.metric ? `${row(id)[5] / 10} m` : `${Math.floor(inches(id) / 12)}'${inches(id) % 12}"` },
    weight: { name: 'Weight', wide: 90, unit: look => look.metric ? 'kg' : 'lb', value: (id, look) => look.metric ? row(id)[6] / 10 : pounds(id), show: (id, look) => look.metric ? `${(row(id)[6] / 10).toLocaleString('en-US')} kg` : `${pounds(id).toLocaleString('en-US')} lb` },
    color: { name: 'Color', wide: 78, value: colorOf, show: id => COLOR_NAMES[colorOf(id)], heads: COLOR_NAMES },
    stage: { name: 'Evolution', wide: 112, value: id => stage[id - 1], show: id => STAGES[stage[id - 1] - 1], heads: STAGES, under: id => stage[id - 1] - 1 },
    special: { name: 'Legendary', wide: 98, value: id => (3 - row(id)[7]) % 3, show: id => row(id)[7] ? SPECIAL[row(id)[7]] : '', heads: ['Neither', 'Mythical', 'Legendary'] },
    ability: { name: 'Abilities', wide: 230, value: id => POKEMON_ABILITIES[stats(id)[7][0]], show: id => stats(id)[7].map(a => POKEMON_ABILITIES[a]).join(', ') },
    groups: { name: 'My categories', wide: 150, value: (id, look, state) => F.groups.show(id, look, state) || null, show: (id, look, state) => state.groups.filter(g => g.members.includes(id)).map(g => g.name).join(', ') },
    hp: stat('HP', 'HP', 0), attack: stat('Attack', 'Atk', 1), defense: stat('Defense', 'Def', 2), spattack: stat('Special Attack', 'Sp. Atk', 3), spdefense: stat('Special Defense', 'Sp. Def', 4), speed: stat('Speed', 'Speed', 5),
    total: { name: 'Total stats', short: 'Total', wide: 62, value: total },
    catch: { name: 'Catch rate', short: 'Catch', wide: 64, value: id => stats(id)[6] },
    rating: { name: 'My ratings', wide: 0, value: (id, look, state) => { const at = Object.keys(labels(state)).indexOf(marks(state)[id]); return at < 0 ? null : at; } }
  };
  F.spattack.wide = F.spdefense.wide = 74;
  const shown = (key, id, look, state) => F[key].show ? F[key].show(id, look, state) : String(F[key].value(id, look, state));
  const isNumber = key => RANGED.includes(key);
  // The way round people usually want first: biggest and strongest at the top, everything else from the start.
  const startsDown = key => isNumber(key) && key !== 'dex';

  // Compares two by one field. Anything without a value goes last either way.
  const by = (key, desc, state) => (a, b) => {
    const x = F[key].value(a, state.look, state), y = F[key].value(b, state.look, state);
    if (x === y) return 0;
    if (x === null || y === null) return x === null ? 1 : -1;
    return (typeof x === 'string' ? x.localeCompare(y) : x - y) * (desc ? -1 : 1);
  };
  function ordered(ids, state) {
    const { look, order } = state, first = by(order, look.desc, state), second = look.then && look.then !== order ? by(look.then, look.thenDesc, state) : () => 0;
    return [...ids].sort((a, b) => first(a, b) || second(a, b) || a - b);
  }
  // The boxes: [heading, ids, what dropping there does]. A table, or an order with nothing to group by, is one.
  function piles(ids, state) {
    const list = ordered(ids, state), f = F[state.order];
    if (state.look.table) return [['', list]];
    if (state.order === 'rating') {
      const keys = Object.keys(PokemonStore.ranks(state)), rows = keys.map(k => [labels(state)[k], list.filter(id => marks(state)[id] === k), k]);
      return [...(state.look.desc ? rows.reverse() : rows), ['Not sorted yet', list.filter(id => !marks(state)[id]), 'unrate']];
    }
    if (!f.heads) return [['', list]];
    const under = f.under || (id => f.value(id, state.look, state)), rows = f.heads.map(h => [h, []]);
    list.forEach(id => rows[under(id)][1].push(id));
    return state.look.desc ? rows.reverse() : rows;
  }

  /* ---------- filters ---------- */
  function passes({ filter: f, ...look }) {
    const tests = [];
    if (f.types) tests.push(id => f.types[f.both ? 'every' : 'some'](t => row(id)[3].includes(t)));
    if (f.stages) tests.push(id => f.stages.some(s => s < 3 ? stage[id - 1] === s + 1 : s === 3 ? !evolves.has(id) && stage[id - 1] > 1 : !evolves.has(id) && stage[id - 1] === 1));
    if (f.special) tests.push(id => f.special.includes(row(id)[7]));
    if (f.colors) tests.push(id => f.colors.includes(colorOf(id)));
    if (f.ability) tests.push(id => stats(id)[7].some(a => POKEMON_ABILITIES[a] === f.ability));
    (f.ranges || []).forEach(([key, low, high]) => tests.push(id => { const v = F[key].value(id, look); return (low === null || v >= low) && (high === null || v <= high); }));
    return id => tests.every(t => t(id));
  }
  const EVOLVES = [...STAGES, 'Fully evolved', 'Does not evolve'];
  // Each filter in a few words, with what takes it off.
  function chips(look) {
    const f = look.filter, join = (list, names) => list.map(i => names[i]).join(', '), off = key => () => { delete f[key]; if (key === 'types') delete f.both; };
    return [f.types && [f.types.map(t => TYPES[t][0]).join(f.both ? ' and ' : ', '), off('types')], f.stages && [join(f.stages, EVOLVES), off('stages')],
      f.special && [join(f.special, ['Not legendary or mythical', 'Legendary', 'Mythical']), off('special')], f.colors && [join(f.colors, COLOR_NAMES), off('colors')], f.ability && [f.ability, off('ability')],
      ...(f.ranges || []).filter(([, low, high]) => low !== null || high !== null).map(r => {
        const [key, low, high] = r, unit = F[key].unit ? ' ' + F[key].unit(look) : '';
        return [`${F[key].name} ${low === null ? `up to ${high}${unit}` : high === null ? `${low}${unit} or more` : `${low} to ${high}${unit}`}`, () => { f.ranges = f.ranges.filter(x => x !== r); if (!f.ranges.length) delete f.ranges; }];
      })].filter(Boolean);
  }

  /* ---------- the Customize screen ---------- */
  const fresh = () => ({ order: 'number', table: false, desc: false, then: '', thenDesc: false, metric: false, cols: ['dex', 'type', 'height', 'weight', 'total'], filter: {} });
  const ready = (name, order, more = {}) => ({ name, order, desc: startsDown(order), table: true, ...more });
  const READY = [{ name: 'Default' }, ready('A to Z', 'name'), ready('Heaviest', 'weight', { cols: ['weight', 'height', 'type'] }), ready('Tallest', 'height', { cols: ['height', 'weight', 'type'] }),
    ready('Fastest', 'speed', { cols: ['speed', 'type', 'total'] }), ready('Highest stats', 'total', { cols: ['total', 'hp', 'attack', 'defense', 'spattack', 'spdefense', 'speed'] }),
    ready('Legendary and Mythical', 'dex', { desc: false, cols: ['special', 'type', 'number', 'total'], filter: { special: [1, 2] } })];
  const layout = ({ order, look }) => ({ order, ...JSON.parse(JSON.stringify(look)) });
  const sets = ({ by, gens, games }) => ({ by, gens: [...gens], games: [...games] });
  const same = (a, b) => JSON.stringify(Object.entries(a).sort()) === JSON.stringify(Object.entries(b).sort());
  function use(state, view) {
    const { name, order, by: which, gens, games, ...look } = { ...fresh(), metric: state.look.metric, ...JSON.parse(JSON.stringify(view)) };
    state.order = order;
    state.look = look;
    if (which) Object.assign(state, { by: which, gens, games });
  }

  let tab = 'filter';
  // changed() redraws the page behind. How many are left shows as you go.
  function open({ state, changed, count, at = tab }) {
    tab = at;
    const look = () => state.look, panel = make('div', { className: 'custom' }), status = make('p', { className: 'custom-count' });
    status.setAttribute('role', 'status');
    const tabs = make('div', { className: 'switch four' }, ...[['filter', 'Filter'], ['sort', 'Sort'], ['cols', 'Columns'], ['views', 'My views']].map(([value, name]) => {
      const b = button(name, '', () => { tab = value; draw(); d.scrollTop = 0; });
      b.dataset.tab = value;
      return b;
    }));
    const title = textContent => make('h3', { textContent }), small = textContent => make('p', { className: 'small', textContent });
    const update = () => { changed(); draw(); };
    const press = (name, on, act, className = '') => { const b = button(name, className, act); b.setAttribute('aria-pressed', on); return b; };
    const either = (label, options, value, set) => {
      const el = make('div', { className: 'switch' }, ...options.map(([v, name]) => press(name, v === value, () => { set(v); update(); })));
      el.setAttribute('role', 'group');
      el.setAttribute('aria-label', label);
      return el;
    };
    const select = (label, options, value, set) => {
      const el = make('select', {}, ...options.map(([v, name]) => make('option', { value: v, textContent: name })));
      el.value = value;
      el.setAttribute('aria-label', label);
      el.addEventListener('change', () => { set(el.value); update(); });
      return el;
    };
    const all = without => FIELDS.filter(k => k !== without).map(k => [k, F[k].name]);

    function several(key, names, colors) {
      const f = look().filter, on = f[key] || [];
      return make('div', { className: 'chips' }, ...names.map(([value, name]) => {
        const b = press(name, on.includes(value), () => {
          const next = on.includes(value) ? on.filter(v => v !== value) : [...on, value].sort((x, y) => x - y);
          if (next.length) f[key] = next; else delete f[key];
          if (key === 'types' && next.length < 2) delete f.both;
          update();
        });
        if (colors) b.style.setProperty('--k', colors[value]);
        return b;
      }));
    }
    const listed = names => names.map((name, i) => [i, name]);
    function range(r) {
      const [key] = r, f = look().filter, unit = F[key].unit?.(look());
      const box = (i, label) => {
        const el = make('input', { type: 'number', inputMode: 'decimal', min: 0, step: 'any', placeholder: label, value: r[i] ?? '' });
        el.setAttribute('aria-label', `${F[key].name}, ${label.toLowerCase()}`);
        el.addEventListener('input', () => { r[i] = el.value === '' || !(+el.value >= 0) ? null : +el.value; changed(); tell(); });
        return el;
      };
      const off = button('\u00d7', 'plain', () => { f.ranges = f.ranges.filter(x => x !== r); if (!f.ranges.length) delete f.ranges; update(); });
      off.setAttribute('aria-label', `Remove ${F[key].name}`);
      return make('div', { className: 'range' }, make('span', { textContent: F[key].name + (unit ? ` (${unit})` : '') }), box(1, 'Lowest'), box(2, 'Highest'), off);
    }
    const PANELS = {
      filter() {
        const f = look().filter;
        return [title('Type'), several('types', listed(TYPES.map(t => t[0])), TYPES.map(t => t[1])),
          ...(f.types?.length > 1 ? [either('Match', [[false, 'Any of these'], [true, 'All of these']], !!f.both, v => { if (v) f.both = true; else delete f.both; })] : []),
          title('Size and stats'), ...(f.ranges || []).map(range),
          select('Size and stats', [['', 'Add a range'], ...RANGED.map(k => [k, F[k].name])], '', key => { if (key) f.ranges = [...(f.ranges || []), [key, null, null]].slice(0, 8); }),
          title('Evolution'), several('stages', listed(EVOLVES)), title('Legendary and Mythical'), several('special', [[1, 'Legendary'], [2, 'Mythical'], [0, 'Neither']]),
          title('Ability'), select('Ability', [['', 'Any'], ...POKEMON_ABILITIES.map(a => [a, a])], f.ability || '', v => { if (v) f.ability = v; else delete f.ability; }),
          title('Color'), several('colors', listed(COLOR_NAMES)),
          ...(chips(look()).length ? [button('Clear filters', 'wide-button', () => { look().filter = {}; update(); })] : [])];
      },
      sort() {
        const ways = key => key === 'name' || typeof F[key].value(1, look(), state) === 'string' || key === 'groups' ? ['A to Z', 'Z to A'] : isNumber(key) ? ['Lowest first', 'Highest first'] : ['First to last', 'Last to first'];
        const way = (label, key, desc, set) => either(label, ways(key).map((name, i) => [!!i, name]), desc, set);
        return [title('Sort by'), select('Sort by', all(), state.order, v => sortBy(state, v, startsDown(v))), way('Direction', state.order, look().desc, v => { look().desc = v; }),
          title('Then by'), select('Then by', [['', 'Number'], ...all(state.order).filter(([k]) => k !== 'dex')], look().then === state.order ? '' : look().then, v => { look().then = v; look().thenDesc = !!v && startsDown(v); }),
          ...(look().then && look().then !== state.order ? [way('Then direction', look().then, look().thenDesc, v => { look().thenDesc = v; })] : [])];
      },
      cols() {
        const cols = look().cols, act = (name, label, off, go) => { const b = button(name, 'plain', () => { go(); update(); }); b.disabled = off; b.setAttribute('aria-label', label); return b; };
        const swap = (i, j) => { [cols[i], cols[j]] = [cols[j], cols[i]]; };
        return [either('Show as', [[false, 'Boxes'], [true, 'Table']], look().table, v => { look().table = v; }), ...(look().table ? [] : [small('Columns show in the table.')]),
          title('Shown'), ...cols.map((k, i) => make('div', { className: 'col-row' }, make('span', { textContent: F[k].name }), act('\u2191', `Move ${F[k].name} up`, !i, () => swap(i, i - 1)),
            act('\u2193', `Move ${F[k].name} down`, i === cols.length - 1, () => swap(i, i + 1)), act('\u00d7', `Remove ${F[k].name}`, false, () => { cols.splice(i, 1); }))),
          title('Add'), make('div', { className: 'chips' }, ...FIELDS.filter(k => !['name', 'rating'].includes(k) && !cols.includes(k)).map(k => button('+ ' + F[k].name, '', () => { cols.push(k); update(); }))),
          title('Units'), either('Units', [[false, 'Feet and pounds'], [true, 'Meters and kilograms']], look().metric, v => {
            // What's typed in a filter changes along with them.
            if (v !== look().metric) (look().filter.ranges || []).forEach(r => { const by = { height: 0.3048, weight: 0.45359 }[r[0]]; if (by) [1, 2].forEach(i => { if (r[i] !== null) r[i] = round(v ? r[i] * by : r[i] / by, 1); }); });
            look().metric = v;
          })];
      },
      views() {
        const now = { ...layout(state), ...sets(state) }, name = make('input', { maxLength: 30, placeholder: 'Name this view', autocomplete: 'off', required: true });
        name.setAttribute('aria-label', 'Name this view');
        const go = make('button', { type: 'submit', className: 'main-button', textContent: 'Save view' }), note = small('');
        note.setAttribute('role', 'status');
        name.addEventListener('input', () => { go.textContent = state.views.some(v => v.name === name.value.trim()) ? 'Replace view' : 'Save view'; });
        const form = make('form', { className: 'save-view' }, name, go, note);
        form.addEventListener('submit', e => {
          e.preventDefault();
          const called = name.value.trim(), at = state.views.findIndex(v => v.name === called);
          if (!called) return;
          if (at < 0 && state.views.length >= 20) { note.textContent = 'You can save up to 20 views. Delete one first.'; return; }
          const view = { name: called, ...now };
          PokemonCount('view saved');
          if (at < 0) state.views.push(view); else state.views[at] = view;
          update();
        });
        const mine = state.views.map(v => {
          const { name: called, ...rest } = v, off = button('Delete', 'plain', () => { state.views = state.views.filter(x => x !== v); update(); });
          off.setAttribute('aria-label', `Delete ${called}`);
          return make('div', { className: 'view-row' }, press(called, same(rest, now), () => { use(state, v); update(); }), off);
        });
        return [...(mine.length ? [title('Saved'), ...mine] : []), title('Save this view'), form,
          title('Ready to use'), make('div', { className: 'chips' }, ...READY.map(v => { const { name: called, ...rest } = v; return press(called, same({ ...fresh(), metric: look().metric, ...rest }, layout(state)), () => { use(state, v); update(); }); }))];
      }
    };
    const tell = () => { const n = count(); status.textContent = `${n.toLocaleString('en-US')} Pok\u00e9mon`; };
    function draw() {
      const held = document.activeElement?.getAttribute('aria-label') || (panel.contains(document.activeElement) && document.activeElement.textContent);
      tabs.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.tab === tab));
      panel.replaceChildren(...PANELS[tab]());
      tell();
      if (held) [...panel.querySelectorAll('button, select, input')].find(el => (el.getAttribute('aria-label') || el.textContent) === held)?.focus({ preventScroll: true });
    }
    const d = PokemonStore.dialog('Customize', tabs, panel, make('div', { className: 'settings-foot' }, status, button('Done', 'main-button', () => d.close())));
    d.classList.add('settings', 'customize');
    d.addEventListener('click', e => { const r = d.getBoundingClientRect(); if (e.target === d && e.detail && (e.clientY < r.top || e.clientY > r.bottom || e.clientX < r.left || e.clientX > r.right)) d.close(); });
    // A range left empty does nothing, so it doesn't stay.
    d.addEventListener('close', () => { const f = look().filter; if (f.ranges) { f.ranges = f.ranges.filter(r => r[1] !== null || r[2] !== null); if (!f.ranges.length) delete f.ranges; changed(); } });
    draw();
    d.scrollTop = 0;
    return d;
  }
  // In the table, sorting by something new keeps the last one as the tie-break, the way a spreadsheet does. Boxes go back to number order.
  function sortBy(state, key, desc) {
    if (key !== state.order) { state.look.then = state.look.table ? state.order : ''; state.look.thenDesc = state.look.table && state.look.desc; }
    state.order = key;
    state.look.desc = desc;
  }

  /* ---------- the table ---------- */
  // Every row needs the same column widths, so they're fixed rather than fitted.
  const template = look => ['30px', '46px', 'minmax(104px, 1.6fr)', ...look.cols.map(k => `minmax(${F[k].wide}px, ${F[k].wide}fr)`)].join(' ');
  const least = look => 180 + look.cols.reduce((sum, k) => sum + F[k].wide, 0);
  function fill(cell, id, state) {
    cell.querySelectorAll('.v').forEach(v => v.remove());
    cell.append(...state.look.cols.map(k => {
      const v = make('em', { className: 'v' + (isNumber(k) ? ' n' : '') + (k === state.order ? ' by' : '') });
      if (k === 'type') v.append(...row(id)[3].map(t => { const c = make('small', { textContent: TYPES[t][0] }); c.style.setProperty('--k', TYPES[t][1]); return c; }));
      else v.textContent = shown(k, id, state.look, state);
      return v;
    }));
  }
  const spoken = (id, state) => state.look.cols.map(k => `${F[k].name} ${k === 'type' ? row(id)[3].map(t => TYPES[t][0]).join(' and ') : shown(k, id, state.look, state) || 'none'}`);
  function heads(state, sort) {
    return ['rating', 'name', ...state.look.cols].map(k => {
      const on = k === state.order, b = button('', isNumber(k) ? 'n' : '', () => sort(k, on ? !state.look.desc : startsDown(k)));
      b.append(k === 'rating' ? PokemonStore.icon('up') : F[k].short || F[k].name);
      b.dataset.sort = k;
      if (on) b.dataset.way = state.look.desc ? 'down' : 'up';
      b.setAttribute('aria-label', `Sort by ${F[k].name}` + (on ? `, ${state.look.desc ? 'descending' : 'ascending'} now` : ''));
      return b;
    });
  }
  return { F, isNumber, startsDown, sortBy, ordered, piles, passes, chips, open, template, least, fill, spoken, heads, shown };
})();
