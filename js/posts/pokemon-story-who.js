/* Story: choosing who to play as, and who else is in it. Works with no deck, and with nothing sorted at all. */
(() => {
  const S = PokemonStory, M = PokemonMinis, { make, button, art, nameOf, any } = M, { TYPES } = PokemonStore;
  const all = POKEMON.map((_, i) => i + 1), plain = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  // Well known, for filling in when someone hasn't sorted enough.
  const FAMOUS = [25, 1, 4, 7, 133, 143, 39, 52, 54, 94, 149, 6, 9, 3, 37, 58, 104, 113, 129, 130, 131, 151, 196, 197, 448, 282, 384, 658, 778, 722];
  const tops = s => [...new Set([...[...s.lists].sort((a, b) => (b.key === 'all') - (a.key === 'all')).flatMap(l => l.picks.slice(0, l.size)), ...['S', 'A'].flatMap(t => all.filter(id => s.tiers[id] === t))])];
  const liked = s => all.filter(id => s.ratings[id] === 'up' || 'SA'.includes(s.tiers[id] || '-'));

  // Neighbors, rivals and friends come from the deck. Without one of 8, a list stands in for it and is never saved:
  // whoever is in the deck so far, then top lists and favorites, then well-known ones they haven't turned down.
  S.standIn = deck => {
    const s = PokemonStore.load(), no = id => s.ratings[id] === 'down' || 'DF'.includes(s.tiers[id] || '-');
    const who = [...new Set([...(deck?.who || []), ...M.mix([...new Set([...tops(s), ...liked(s)])]).slice(0, 40)])];
    [...FAMOUS.filter(id => !no(id)), ...FAMOUS].forEach(id => { if (who.length < 24 && !who.includes(id)) who.push(id); });
    return { id: 'trying', name: 'My deck', who: who.slice(0, 54), slots: Array(54).fill(0) };
  };

  // now: who is picked already. picked(id): someone was tapped. Gives back the whole thing, to put on the page.
  S.whoPicker = (now, picked) => {
    const s = PokemonStore.load(), mine = M.current()?.who || [];
    // What they can look through, and in what order. Their own lists only show once there's someone on them.
    const LISTS = [['pop', 'Popular', POKEMON_POPULAR], ['top', 'My top Pok\u00e9mon', tops(s)], ['liked', 'My favorites', liked(s)], ['deck', 'My deck', mine], ['num', 'By number', all]].filter(l => l[2].length);
    let me = now || 0;
    const choose = (name, options) => { const el = make('select', {}, ...options.map(([value, label]) => make('option', { value, textContent: label }))); el.setAttribute('aria-label', name); el.addEventListener('change', fill); return el; };
    const order = choose('Order', LISTS), type = choose('Type', [['', 'Any type'], ...TYPES.map(([name], i) => [i, name]).sort((a, b) => a[1] < b[1] ? -1 : 1)]), game = choose('Game', [['', 'Any game'], ...POKEMON_GAMES.map(([name], i) => [i, name])]);
    const tiles = make('div', { className: 'race-pick' }), find = make('input', { type: 'search', className: 'find', placeholder: 'Search', autocomplete: 'off', enterKeyHint: 'search' });
    const el = make('div', { className: 'who-picker' }, make('div', { className: 'who-filters' }, find, order, type, game), tiles);
    find.setAttribute('aria-label', 'Search');
    const mark = () => [...tiles.children].forEach(b => b.dataset.id && b.setAttribute('aria-pressed', +b.dataset.id === me));
    const take = id => { me = id; mark(); M.sound('tap'); picked(id); };
    function fill() {
      const q = plain(find.value.trim()), at = id => plain(nameOf(id)).indexOf(q);
      let ids = LISTS.find(l => l[0] === order.value)[2].filter(id => (type.value === '' || POKEMON[id - 1][3].includes(+type.value)) && (game.value === '' || POKEMON[id - 1][2].includes(+game.value)));
      if (/^\d+$/.test(q)) ids = ids.filter(id => id === +q); else if (q) ids = ids.filter(id => at(id) >= 0).sort((a, b) => (at(a) > 0) - (at(b) > 0));
      [type, game].forEach(s => s.classList.toggle('on', s.value !== ''));
      tiles.scrollTop = 0;
      tiles.replaceChildren(...(ids.length ? ids.map(id => { const pic = art(id), b = make('button', { type: 'button', className: 'who' }, pic, make('small', { textContent: nameOf(id) })); pic.loading = 'lazy'; b.dataset.id = id; b.addEventListener('click', () => take(id)); return b; }) : [make('p', { className: 'who-none', textContent: 'Nobody found.' })]));
      mark();
    }
    find.addEventListener('input', fill);
    fill();
    return el;
  };
  // Who's picked, beside the button that goes on.
  S.whoNow = (el, id) => el.replaceChildren(...(id ? [art(id), make('strong', { textContent: nameOf(id) })] : []));
})();
