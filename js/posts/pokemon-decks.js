/* Making a deck: choose who's in it from the sorted lists, then sort them into the four suits. */
const PokemonDecks = (() => {
  const M = PokemonMinis, { make, button, dialog, toast, nameOf, SUITS, RANKS } = M;
  const { ranks, marks } = PokemonStore, FULL = PokemonStore.FULL_DECK;
  const all = POKEMON.map((_, i) => i + 1);
  const plain = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const { TYPES, REGIONS } = PokemonStore;
  // What someone can be found by: every word has to match their name, a type, their number or their region.
  const words = POKEMON.map((p, i) => ({ name: plain(p[0]), other: [...p[3].map(t => TYPES[t][0].toLowerCase()), String(i + 1), ...REGIONS[p[1] - 1].toLowerCase().split(' & ')] }));
  const fits = (id, text) => { const w = words[id - 1]; return w.name.includes(text) || text.split(/\s+/).every(q => w.name.includes(q) || w.other.some(o => /^\d/.test(q) ? o === q : o.startsWith(q))); };
  // 0 when their name starts that way, 1 when it's in the name, 2 for a type and the rest.
  const rank = (id, text) => { const at = words[id - 1].name.indexOf(text); return at === 0 ? 0 : at > 0 ? 1 : 2; };
  // What each size opens. The starter deck is the first.
  const SIZES = [[8, 'Memory, Higher or Lower and Party'], [24, 'Guess Who'], [52, 'Solitaire, Hearts and Crazy Eights'], [54, 'Jokers in Crazy Eights']];
  const nextSize = n => SIZES.find(([size]) => size > n);
  const face = id => { const i = make('i'); i.style.cssText = `--x:${(id - 1) % 32};--y:${(id - 1) >> 5}`; return i; };
  const freeName = () => { const used = M.decks().map(d => d.name); for (let i = 1; ; i++) { const name = i === 1 ? 'My deck' : `My deck ${i}`; if (!used.includes(name)) return name; } };
  const fresh = () => ({ id: M.newId(), name: freeName(), who: [], slots: Array(FULL).fill(0) });

  function meter(n) {
    const el = make('div', { className: 'deck-meter' }), bar = make('div', { className: 'track' }, make('span'));
    bar.firstChild.style.width = Math.min(100, n / 54 * 100) + '%';
    SIZES.slice(0, 3).forEach(([size]) => { const b = make('b', { textContent: size }); b.style.left = size / 54 * 100 + '%'; b.classList.toggle('reached', n >= size); bar.append(b); });
    const next = nextSize(n);
    el.append(bar, make('p', { className: 'small', textContent: next ? `${next[0] - n} more for: ${next[1]}` : 'Everything is unlocked.' }));
    return el;
  }

  /* ---------- who's in it ---------- */
  // Two tabs: who's in, and who can be added. Tapping someone who's in offers to swap them or take them out, and
  // whoever comes in gets the same card. swap: { out } while choosing who comes in, or { in } while choosing who goes.
  function choose(root, deck, { suits, done, swapOut, traded }) {
    let from = null, text = '', view = deck.who.length ? 'in' : 'add', picked = 0, swap = swapOut ? { out: swapOut } : null, undo = null;
    const state = PokemonStore.load();
    const lists = () => [...Object.entries(ranks(state)).map(([mark, label]) => ({ key: mark, label, ids: all.filter(id => marks(state)[id] === mark) })),
      ...state.groups.map(g => ({ key: g.id, label: g.name, ids: g.members })),
      ...state.lists.filter(l => l.picks.length).map(l => ({ key: 'top-' + l.key, label: l.name || PokemonStore.listName(l.key), ids: l.picks })),
      { key: 'all', label: 'All', ids: all }].filter(l => l.ids.length);
    const name = make('input', { type: 'text', value: deck.name, maxLength: 24, className: 'deck-name' }), chips = make('div', { className: 'chips lists' }), tiles = make('div', { className: 'tiles' }), top = make('div', { className: 'deck-count' }), foot = make('div', { className: 'send deck-foot' }), tabs = make('div', { className: 'switch deck-tabs' }), says = make('p', { className: 'deck-says' });
    const search = make('input', { type: 'search', placeholder: 'Name or type', autocomplete: 'off', className: 'find', enterKeyHint: 'search' });
    const pickOne = (first, list, label) => { const el = make('select', {}, make('option', { value: '', textContent: first }), ...list.map(([value, name]) => make('option', { value, textContent: name }))); el.setAttribute('aria-label', label); el.addEventListener('change', () => drawTiles()); return el; };
    const byType = pickOne('Type', TYPES.map((t, i) => [i, t[0]]).sort((a, b) => a[1].localeCompare(b[1])), 'Type'), byGen = pickOne('Gen', REGIONS.map((n, i) => [i + 1, `${i + 1} ${n}`]), 'Generation');
    const finder = make('div', { className: 'deck-find' }, search, byType, byGen), found = make('p', { className: 'deck-found' });
    name.setAttribute('aria-label', 'Deck name');
    search.setAttribute('aria-label', 'Find by name, type or number');
    search.addEventListener('keydown', e => { if (e.key === 'Enter') search.blur(); });
    name.addEventListener('change', () => { deck.name = name.value.trim().slice(0, 24) || deck.name; name.value = deck.name; if (deck.who.length) M.keepDeck(deck); });
    search.addEventListener('input', () => { text = plain(search.value.trim()); drawTiles(); });
    const keep = () => { M.choose(deck.id); M.keepDeck(deck); };
    const remember = () => { undo = { who: [...deck.who], slots: [...deck.slots] }; };
    // Whose tiles are showing: the deck's, or everyone who could come in.
    const mine = () => swap ? !!swap.in : view === 'in';
    const clear = () => { search.value = text = byType.value = byGen.value = ''; };
    const go = (next, way = null, keepText = false) => { view = next; swap = way; picked = 0; if (!keepText) clear(); draw(); root.scrollTop = 0; scrollTo(0, 0); };
    function out(id) { remember(); deck.who = deck.who.filter(x => x !== id); deck.slots = deck.slots.map(x => x === id ? 0 : x); keep(); }
    function trade(gone, come) {
      remember();
      deck.who = deck.who.map(x => x === gone ? come : x);
      deck.slots = deck.slots.map(x => x === gone ? come : x);
      keep();
      M.sound('flip');
      if (traded) { toast(`${nameOf(come)} is in. ${nameOf(gone)} is out.`); return traded(); }
      go('in');
      toast(`${nameOf(come)} is in. ${nameOf(gone)} is out.`);
      tiles.querySelector(`[data-id="${come}"]`)?.scrollIntoView({ block: 'center' });
    }
    function tap(id) {
      if (swap?.out) return trade(swap.out, id);
      if (swap?.in) return trade(id, swap.in);
      if (view === 'in') { picked = picked === id ? 0 : id; M.sound('tap'); tiles.querySelectorAll('.tile').forEach(b => b.setAttribute('aria-pressed', +b.dataset.id === picked)); return drawFoot(); }
      if (deck.who.includes(id)) out(id);
      else if (deck.who.length >= FULL) return go('in', { in: id });
      else { remember(); deck.who.push(id); keep(); M.sound('tap'); }
      tiles.querySelector(`[data-id="${id}"]`)?.setAttribute('aria-pressed', deck.who.includes(id));
      drawTop();
      drawFoot();
    }
    // Up to the next size that opens something, from the list that's showing.
    function fill() {
      const next = nextSize(deck.who.length)?.[0], list = lists().find(l => l.key === from);
      if (!next) return;
      const more = M.mix(list.ids.filter(id => !deck.who.includes(id))).slice(0, next - deck.who.length);
      if (!more.length) return toast(`Everyone in ${list.label} is already in.`);
      remember();
      deck.who.push(...more);
      keep();
      draw();
      if (deck.who.length < next) toast(`Added all ${more.length} left in ${list.label}.`);
    }
    function drawTop() {
      const n = deck.who.length, tab = (key, label) => { const b = button(label, '', () => go(key)); b.setAttribute('aria-pressed', view === key); return b; };
      top.replaceChildren(meter(n));
      tabs.replaceChildren(tab('in', `In this deck (${n})`), tab('add', 'Add more'));
      tabs.hidden = top.hidden = !!swap;
      says.className = swap ? 'deck-says swapping window' : 'deck-says';
      says.replaceChildren(...(swap ? [M.art(swap.out || swap.in), make('span', { textContent: swap.out ? `Who comes in for ${nameOf(swap.out)}?` : `Who goes out for ${nameOf(swap.in)}?` }), button('Cancel', 'small-button quiet', () => traded ? traded() : go(swap.out ? 'in' : 'add'))] : [view === 'in' ? 'Tap one to swap it or take it out.' : 'Tap to add. Tap again to take out.']));
    }
    function drawFoot() {
      const n = deck.who.length, next = nextSize(n), list = lists().find(l => l.key === from), back = button('Undo', 'small-button quiet', () => { if (!undo) return; deck.who = undo.who; deck.slots = undo.slots; undo = null; keep(); draw(); });
      back.disabled = !undo;
      foot.hidden = !!swap;
      if (picked) return foot.replaceChildren(make('div', { className: 'deck-pick' }, M.art(picked), make('strong', { textContent: nameOf(picked) }), button('Close', 'small-button quiet', () => tap(picked))), button('Swap for someone else', 'main-button', () => go('in', { out: picked })), button('Take out', 'wide-button', () => { out(picked); picked = 0; draw(); }));
      foot.replaceChildren(...(view === 'add' && next ? [button(`Add ${next[0] - n} at random from ${list.label}`, 'wide-button', fill)] : []), make('div', { className: 'row' }, back, ...(n >= 52 ? [button('Suits', 'small-button', suits)] : []), button('Done', 'small-button go', done)));
    }
    function drawChips() {
      const have = lists();
      chips.hidden = mine();
      if (!have.some(l => l.key === from)) from = (have.find(l => l.key !== 'down' && l.key !== 'F') || have[0]).key;
      chips.replaceChildren(...have.map(l => {
        const b = button('', '', () => { from = l.key; search.value = text = ''; drawChips(); drawTiles(); drawFoot(); });
        b.append(l.label, make('small', { textContent: l.ids.length.toLocaleString('en-US') }));
        b.dataset.rate = l.key;
        b.setAttribute('aria-pressed', l.key === from);
        return b;
      }));
    }
    function drawTiles() {
      const pool = mine() ? deck.who : text ? all : lists().find(l => l.key === from).ids, looking = text || byType.value || byGen.value;
      const ids = pool.filter(id => { const p = POKEMON[id - 1]; return (!text || fits(id, text)) && (!byType.value || p[3].includes(+byType.value)) && (!byGen.value || p[1] === +byGen.value) && !(swap?.out && deck.who.includes(id)); });
      if (text) ids.sort((a, b) => rank(a, text) - rank(b, text) || (mine() ? 0 : a - b));
      byType.classList.toggle('on', !!byType.value);
      byGen.classList.toggle('on', !!byGen.value);
      found.hidden = !looking || !ids.length;
      found.replaceChildren(`${ids.length.toLocaleString('en-US')} ${mine() ? 'in this deck' : 'found'}`, button('Clear', 'plain', () => { clear(); drawTiles(); }));
      tiles.replaceChildren(...ids.map(id => {
        const b = make('button', { type: 'button', className: 'tile' }, face(id), make('span', { textContent: nameOf(id) }));
        const n = mine() ? deck.slots.indexOf(id) : -1;
        // Which card they are.
        if (n >= 0) b.append(make('b', { className: 'tile-card' }, n < 52 ? RANKS[n % 13] : '', M.suitMark(M.suitOf(n))));
        b.dataset.id = id;
        b.setAttribute('aria-pressed', mine() ? id === picked : deck.who.includes(id));
        return b;
      }));
      if (!ids.length) tiles.append(make('p', { className: 'nobody' }, looking ? mine() ? 'Not in this deck.' : 'No match.' : mine() ? 'Nobody yet.' : 'Everyone here is already in.'), ...(looking && view === 'in' && !swap ? [button('Look for them in Add more', 'wide-button', () => { from = 'all'; go('add', null, true); })] : []), ...(looking && !mine() && !text && from !== 'all' ? [button('Look in All', 'wide-button', () => { from = 'all'; drawChips(); drawTiles(); drawFoot(); })] : []));
    }
    function draw() { drawTop(); drawChips(); drawTiles(); drawFoot(); }
    tiles.addEventListener('click', e => { const b = e.target.closest('.tile'); if (b) tap(+b.dataset.id); });
    draw();
    root.replaceChildren(make('div', { className: 'deck-head' }, name, button('Delete', 'small-button quiet', () => {
      const d = dialog(`Delete ${deck.name}?`, button('Delete', 'main-button', () => { d.close(); M.dropDeck(deck.id); done(); }), button('Cancel', 'plain wide', () => d.close()));
    })), top, tabs, chips, make('div', { className: 'deck-bar' }, says, finder, found), tiles, foot);
  }

  /* ---------- the four suits ---------- */
  function suits(root, deck, { back, done, swap }) {
    let picked = -1, undo = [], showing = deck.who.some(id => !deck.slots.includes(id)) ? 'one' : 'all';
    const keep = () => M.keepDeck(deck);
    const waiting = () => deck.who.filter(id => !deck.slots.includes(id));
    const count = s => deck.slots.slice(s * 13, s < 4 ? s * 13 + 13 : 54).filter(Boolean).length, room = s => s < 4 ? 13 : 2;
    const set = next => { undo.push([...deck.slots]); deck.slots = next; keep(); draw(); };
    function put(s) {
      const id = waiting()[0], next = [...deck.slots], at = next.indexOf(0, s * 13);
      if (!id || at < 0 || at >= s * 13 + room(s)) return;
      next[at] = id;
      M.sound('flip');
      set(next);
      if (!waiting().length) { showing = 'all'; draw(); }
    }
    function one() {
      const left = waiting(), id = left[0];
      if (!id) return [make('p', { className: 'nobody', textContent: 'Everyone is in a suit.' })];
      return [make('div', { className: 'suit-one' }, M.art(id), make('strong', { textContent: nameOf(id) }), make('small', { textContent: `${left.length} left` })),
        make('div', { className: 'suit-row' }, ...[0, 1, 2, 3, ...(deck.who.length > 52 ? [4] : [])].map(s => {
          const b = button('', 'suit-button', () => put(s)), full = count(s) >= room(s);
          b.append(M.suitMark(s), make('span', { textContent: s < 4 ? SUITS[s][0] : 'Jokers' }), make('small', { textContent: `${count(s)}/${room(s)}` }));
          b.disabled = full;
          return b;
        }))];
    }
    function every() {
      const cell = n => {
        const id = deck.slots[n], b = id ? M.card(n, id) : make('button', { type: 'button', className: 'pcard empty' }, make('span', { className: 'corner' }, n > 51 ? '' : RANKS[n % 13], M.suitMark(M.suitOf(n))));
        b.setAttribute('aria-pressed', picked === n);
        b.addEventListener('click', () => {
          if (picked === n) picked = -1;
          else if (picked < 0) { if (!id) return; picked = n; }
          else { const next = [...deck.slots]; [next[picked], next[n]] = [next[n], next[picked]]; picked = -1; M.sound('flip'); return set(next); }
          draw();
        });
        return b;
      };
      return [make('p', { className: 'hint', textContent: 'Tap a card, then another card to trade places, or bring someone new in.' }), make('div', { className: 'suit-grid' }, ...Array.from({ length: 13 }, (_, r) => [0, 1, 2, 3].map(s => cell(s * 13 + r))).flat(), ...(deck.who.length > 52 || deck.slots[52] || deck.slots[53] ? [cell(52), cell(53)] : []))];
    }
    function draw() {
      const left = waiting().length, tab = (key, label) => { const b = button(label, '', () => { showing = key; picked = -1; draw(); }); b.setAttribute('aria-pressed', showing === key); return b; };
      const short = 52 - deck.who.length;
      const y = root.scrollTop;
      root.replaceChildren(make('div', { className: 'switch' }, tab('one', 'One by one'), tab('all', 'All cards')),
        ...(short > 0 ? [make('p', { className: 'hint', textContent: `Card games need ${short} more in this deck.` })] : []),
        ...(showing === 'one' ? one() : every()),
        make('div', { className: 'send deck-foot' }, ...(picked >= 0 && deck.slots[picked] ? [button(`Swap ${nameOf(deck.slots[picked])}`, 'main-button', () => swap(deck.slots[picked]))] : []), make('div', { className: 'row' }, button('Undo', 'small-button quiet', () => { if (!undo.length) return; deck.slots = undo.pop(); keep(); draw(); }), left ? button('Sort the rest', 'small-button', () => { set(M.sortSuits(deck).slots); showing = 'all'; draw(); }) : button('Sort again', 'small-button', () => set(M.sortSuits({ ...deck, slots: Array(FULL).fill(0) }).slots)), button('Edit deck', 'small-button', back)), button('Done', 'main-button', done)));
      root.querySelector('.deck-foot .quiet').disabled = !undo.length;
      root.scrollTop = y;
    }
    draw();
  }
  return { choose, suits, fresh, SIZES, nextSize, meter, face };
})();
