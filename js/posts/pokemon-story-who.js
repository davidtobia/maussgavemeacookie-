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
    const s = PokemonStore.load(), mine = M.current()?.who || [], lists = { top: tops(s), liked: liked(s), deck: mine };
    let tab = ['deck', 'top', 'liked'].find(key => lists[key].length) || 'find', me = now || 0;
    const EMPTY = { top: 'Nobody here yet. Pok\u00e9mon in your top fives show up here.', liked: 'Nobody here yet. Pok\u00e9mon you give a thumbs up show up here.' };
    const tabs = make('div', { className: 'who-tabs' }), tiles = make('div', { className: 'race-pick' }), find = make('input', { type: 'search', className: 'find', placeholder: 'Name, type or number', autocomplete: 'off', enterKeyHint: 'search' }), el = make('div', { className: 'who-picker' }, tabs, find, tiles);
    find.setAttribute('aria-label', 'Search');
    const mark = () => [...tiles.children].forEach(b => b.dataset.id && b.setAttribute('aria-pressed', +b.dataset.id === me));
    const take = id => { me = id; mark(); M.sound('tap'); picked(id); };
    const matches = text => { const q = plain(text.trim()), at = id => plain(nameOf(id)).indexOf(q); if (!q) return all; if (/^\d+$/.test(q)) return all.filter(id => id === +q); return all.filter(id => at(id) >= 0 || POKEMON[id - 1][3].some(t => TYPES[t][0].toLowerCase().startsWith(q))).sort((a, b) => { const [x, y] = [at(a), at(b)].map(n => n === 0 ? 0 : n > 0 ? 1 : 2); return x - y || a - b; }); };
    function draw() {
      const names = [['top', 'Top Pok\u00e9mon'], ['liked', 'Favorites'], ...(mine.length ? [['deck', 'My deck']] : []), ['find', 'Search']];
      tabs.replaceChildren(...names.map(([key, name]) => { const b = button(name, '', () => { tab = key; M.sound('tap'); draw(); if (key === 'find') find.focus({ preventScroll: true }); }); b.setAttribute('aria-pressed', key === tab); return b; }), button('Random', 'random', () => { let id; do id = any(all); while (id === me); take(id); }));
      find.hidden = tab !== 'find';
      fill();
    }
    function fill() {
      const ids = tab === 'find' ? matches(find.value) : lists[tab];
      tiles.scrollTop = 0;
      tiles.replaceChildren(...(ids.length ? ids.map(id => { const pic = art(id), b = make('button', { type: 'button', className: 'who' }, pic, make('small', { textContent: nameOf(id) })); pic.loading = 'lazy'; b.dataset.id = id; b.addEventListener('click', () => take(id)); return b; }) : [make('p', { className: 'who-none', textContent: EMPTY[tab] || 'Nobody found.' })]));
      mark();
    }
    find.addEventListener('input', fill);
    draw();
    return el;
  };
  // Who's picked, beside the button that goes on.
  S.whoNow = (el, id) => el.replaceChildren(...(id ? [art(id), make('strong', { textContent: nameOf(id) })] : []));
})();
