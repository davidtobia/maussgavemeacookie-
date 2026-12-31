/* Two people's sorting side by side. The friend's comes from their Share (View only) link, and yours
   from this browser, so nobody uploads anything new. Used by the friend page and the See progress screen. */
const PokemonCompare = (() => {
  const { make, button, dialog, load, marks, TYPES } = PokemonStore;
  const FRIEND = 'pokemon-friend', number = n => n.toLocaleString('en-US');
  const all = POKEMON.map((_, i) => i + 1);

  // Thumbs and tiers both read as liked, in the middle, or not, so two people can use different ones.
  const SIDE = { up: 1, S: 1, A: 1, meh: 0, B: 0, C: 0, down: -1, D: -1, F: -1 };
  const side = state => { const other = state.scale === 'tiers' ? state.ratings : state.tiers; return id => SIDE[marks(state)[id] ?? other[id]]; };
  function between(mine, theirs) {
    const a = side(mine), b = side(theirs), ids = all.filter(id => a(id) !== undefined && b(id) !== undefined);
    const alike = list => list.length ? Math.round(list.reduce((sum, id) => sum + 1 - Math.abs(a(id) - b(id)) / 2, 0) / list.length * 100) : 0;
    const types = TYPES.map(([name, color], i) => { const list = ids.filter(id => POKEMON[id - 1][3].includes(i)); return { name, color, count: list.length, match: alike(list) }; })
      .filter(t => t.count > 2).sort((x, y) => y.match - x.match || y.count - x.count);
    return { ids, match: alike(ids), types, both: ids.filter(id => a(id) > 0 && b(id) > 0), neither: ids.filter(id => a(id) < 0 && b(id) < 0),
      you: ids.filter(id => a(id) > 0 && b(id) < 0), friend: ids.filter(id => a(id) < 0 && b(id) > 0) };
  }

  /* ---------- on the friend page ---------- */
  function panel(theirs) {
    const mine = load(), r = between(mine, theirs);
    const row = (name, color, ids) => {
      const el = make('div', { className: 'rank own' }, make('div', {}, make('strong', { textContent: name }), make('small', { textContent: ids.length })), make('p', {}, ...ids.map(id => {
        const face = make('i', { title: POKEMON[id - 1][0] });
        face.style.backgroundPosition = `${-((id - 1) % 32) * 48}px ${-Math.floor((id - 1) / 32) * 48}px`;
        face.setAttribute('role', 'img');
        face.setAttribute('aria-label', POKEMON[id - 1][0]);
        return face;
      })));
      el.style.setProperty('--c', color);
      return el;
    };
    // The same Pokemon as the friend, in the game. Only what's included changes, never anyone's ratings.
    const same = button('Sort the same ones', r.ids.length ? 'wide-button' : 'main-button', () => {
      const s = load();
      Object.assign(s, { by: theirs.by, gens: theirs.gens, games: theirs.games });
      PokemonStore.save(s);
      try { const t = JSON.parse(localStorage.getItem('pokemon-game-v1')) || {}; localStorage.setItem('pokemon-game-v1', JSON.stringify({ ...t, next: [], goal: null })); } catch { /* the game starts fresh */ }
      location.href = 'game.html#play';
    });
    if (!r.ids.length) return [make('p', { textContent: 'You haven\u2019t sorted any of the same Pok\u00e9mon yet.' }), same];
    const types = r.types.length > 1 ? [make('h3', { textContent: 'Match by type' }), ...r.types.map(t => {
      const fill = make('span', { className: 'side0' }), rest = make('span', { className: 'side1' });
      fill.style.flexGrow = t.match;
      rest.style.flexGrow = 100 - t.match;
      return make('div', { className: 'stat match-row' }, make('span', { className: 'stat-name', textContent: t.name }), make('span', { className: 'stat-bar' }, fill, rest), make('span', { className: 'stat-share', textContent: `${t.match}%` }));
    })] : [];
    return [make('div', { className: 'match' }, make('strong', { textContent: `${r.match}%` }), make('span', { textContent: 'match' }), make('small', { textContent: `${number(r.ids.length)} you\u2019ve both sorted` })),
      button('Create graphic', 'main-button', () => PokemonCards.compare(r)),
      ...[['You both like', '#2f6b3c', r.both], ['Only you like', '#2b5fa8', r.you], ['Only your friend likes', '#6b4a8a', r.friend], ['Neither of you likes', '#9a2f2f', r.neither]].filter(([, , ids]) => ids.length).map(args => row(...args)),
      ...types, same];
  }

  /* ---------- on your side ---------- */
  const remember = hash => { try { localStorage.setItem(FRIEND, hash); } catch { /* they can use the link again */ } };
  const friend = () => { try { return localStorage.getItem(FRIEND) || ''; } catch { return ''; } };
  const go = hash => { location.href = 'view.html?compare' + hash; };
  function ask() {
    const box = make('input', { type: 'url', placeholder: 'Paste their link', autocomplete: 'off' }), note = make('p', { className: 'small' });
    box.setAttribute('aria-label', 'Their link');
    note.setAttribute('role', 'status');
    const form = make('form', { noValidate: true }, box, make('button', { type: 'submit', className: 'main-button', textContent: 'Compare' }), note);
    form.addEventListener('submit', e => {
      e.preventDefault();
      const [hash] = box.value.match(/#[pv]=[\w.%-]+/) || [];
      if (hash) go(hash); else note.textContent = 'Paste a Share (View only) link.';
    });
    const last = friend();
    const d = dialog('Compare with a friend', form,
      ...(last ? [button('Same friend as last time', 'wide-button', () => go(last))] : []),
      button('Send them yours', 'wide-button', () => { d.close(); PokemonStore.openShare(); }),
      button('Cancel', 'plain wide', () => d.close()));
  }
  return { between, panel, ask, remember, friend, go };
})();
