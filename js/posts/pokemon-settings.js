/* Settings, opened from the game and from See progress: the rating system and which Pokemon are included.
   Nothing changes until it closes. Then apply() gets { scale, by, gens, games }, plus { again, card } in the game. */
const PokemonSettings = (() => {
  const { marks, REGIONS, make, button } = PokemonStore;
  const all = POKEMON.map((_, i) => i + 1);

  function open({ state, game, apply }) {
    const draft = { scale: state.scale === 'tiers' ? 'tiers' : 'thumbs', by: state.by === 'game' ? 'game' : 'gen', gens: [...state.gens], games: [...state.games], ...game };
    const before = JSON.stringify(draft);
    const pick = (label, key, options) => {
      const row = make('div', { className: 'switch' }, ...options.map(([value, name]) => {
        const b = button(name, '', () => { draft[key] = value; draw(); });
        b.dataset.set = `${key}-${value}`;
        return b;
      }));
      row.setAttribute('role', 'group');
      row.setAttribute('aria-label', label);
      return row;
    };
    const list = make('div', { className: 'include' }), count = make('p', { className: 'small' });
    count.setAttribute('role', 'status');
    const every = button('Choose all', 'plain', () => { draft[key()] = everything().map(([v]) => v); draw(); });
    const again = make('input', { type: 'checkbox', checked: !!draft.again });
    again.addEventListener('change', () => { draft.again = again.checked; });
    const done = button('Done', 'main-button', () => d.close());
    const key = () => draft.by === 'gen' ? 'gens' : 'games';
    const everything = () => draft.by === 'gen' ? REGIONS.map((r, i) => [i + 1, `Generation ${i + 1}`]) : POKEMON_GAMES.map(([name], i) => [i, name]);
    const within = value => id => draft.by === 'gen' ? POKEMON[id - 1][1] === value : POKEMON[id - 1][2].includes(value);

    function draw() {
      d.querySelectorAll('[data-set]').forEach(b => { const [k, v] = b.dataset.set.split('-'); b.setAttribute('aria-pressed', String(draft[k]) === v); });
      const chosen = draft[key()], ids = all.filter(id => chosen.some(v => within(v)(id)));
      const at = document.activeElement?.dataset?.value;
      list.replaceChildren(...everything().map(([value, name]) => {
        const mine = all.filter(within(value)), on = chosen.includes(value), left = mine.filter(id => !marks({ ...state, scale: draft.scale })[id]).length;
        const b = make('button', { type: 'button' }, make('b', { textContent: on ? '\u2713' : '' }), make('span', { textContent: name }), make('small', { textContent: `${mine.length - left} of ${mine.length}` }));
        b.dataset.value = value;
        b.setAttribute('aria-pressed', on);
        b.addEventListener('click', () => { draft[key()] = on ? chosen.filter(v => v !== value) : [...chosen, value].sort((x, y) => x - y); draw(); });
        return b;
      }));
      if (at) list.querySelector(`[data-value="${at}"]`)?.focus({ preventScroll: true });
      count.textContent = `${ids.length.toLocaleString('en-US')} Pok\u00e9mon`;
      every.hidden = chosen.length === everything().length;
      done.disabled = !ids.length;
    }
    const title = text => make('h3', { textContent: text });
    const d = PokemonStore.dialog('Settings',
      title('Rating system'), pick('Rating system', 'scale', [['thumbs', 'Thumbs'], ['tiers', 'Tiers']]),
      ...(game ? [title('Show as'), pick('Show as', 'card', [[false, 'Character'], [true, 'Card']])] : []),
      button('Music', 'wide-button', PokemonMusic.open), button('Journal', 'wide-button', () => { d.close(); PokemonJournal.open(); }),
      title('Pok\u00e9mon included'), pick('Choose by', 'by', [['gen', 'By generation'], ['game', 'By game']]),
      make('div', { className: 'include-top' }, count, every), list,
      ...(game ? [make('label', { className: 'check' }, again, ' Include already sorted')] : []),
      make('div', { className: 'settings-foot' }, done));
    d.classList.add('settings');
    d.addEventListener('close', () => { if (draft[key()].length && JSON.stringify(draft) !== before) apply(draft); });
    d.addEventListener('click', e => { const r = d.getBoundingClientRect(); if (e.target === d && e.detail && (e.clientY < r.top || e.clientY > r.bottom || e.clientX < r.left || e.clientX > r.right)) d.close(); });
    draw();
    d.scrollTop = 0;
    return d;
  }
  return { open };
})();
