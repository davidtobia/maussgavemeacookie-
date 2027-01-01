/* The Mini Game Center: every game, what each one needs, someone's decks, and their lifetime stats.
   #deck, #suits, #stats and #play=memory are screens of it, so the phone's back button works. */
(() => {
  const M = PokemonMinis, D = PokemonDecks, { make, button, dialog, toast, nameOf, art, games } = M;
  const $ = id => document.getElementById(id);
  const GROUPS = [['Party', ['party']], ['Quick games', ['memory', 'higher', 'guess']], ['Card games', ['solitaire', 'hearts', 'eights']], ['Story mode', ['story']]];
  let stop = null, making = null, bring = 0;
  const drawSave = () => $('save').classList.toggle('due', PokemonStore.unsaved(PokemonStore.load()));
  M.onKeep(ok => { $('notice').hidden = ok; drawSave(); });
  const deckNow = () => making || M.current();
  const go = hash => { location.hash = hash; };
  const picture = game => { const i = make('span', { className: 'game-icon' }); i.style.setProperty('--c', game.color); i.innerHTML = M.drawn(game.icon); return i; };
  const newDeck = () => {
    if (M.decks().length >= PokemonStore.MOST_DECKS) return toast(`Up to ${PokemonStore.MOST_DECKS} decks. Delete one first.`);
    making = D.fresh();
    go('deck');
  };

  /* ---------- the first screen ---------- */
  function drawHome() {
    const deck = M.current(), size = deck?.who.length || 0, all = M.decks();
    const mine = deck ? [
      ...(all.length > 1 ? [make('div', { className: 'chips lists' }, ...all.map(d => { const b = button(d.name, '', () => { M.choose(d.id); drawHome(); }); b.setAttribute('aria-pressed', d.id === deck.id); return b; }))] : []),
      make('div', { className: 'deck-now' }, make('div', { className: 'fan' }, ...deck.who.slice(0, 7).map(id => art(id))), make('div', {}, make('strong', { textContent: deck.name }), make('small', { textContent: `${size} Pok\u00e9mon` }))),
      D.meter(size),
      make('div', { className: 'row' }, button('Edit deck', 'small-button go', () => go('deck')), ...(size >= 52 ? [button('Suits', 'small-button', () => go('suits'))] : []), button('Cards', 'small-button', () => PokemonMinis.album()), button('New deck', 'small-button', newDeck))
    ] : [make('p', { textContent: 'Make a starter deck of 8 Pok\u00e9mon to unlock games. A bigger deck unlocks more.' }), button('Make a starter deck', 'main-button', newDeck)];
    $('home').replaceChildren(make('h1', { textContent: 'Mini Game Center' }), make('section', { className: 'window deck-box' }, ...mine),
      ...GROUPS.flatMap(([title, keys]) => { const have = keys.filter(k => games[k]); return have.length ? [make('h2', { textContent: title }), make('div', { className: 'games' }, ...have.map(k => tile(games[k], size)))] : []; }),
      button('Lifetime stats', 'wide-button', () => go('stats')));
  }
  function tile(game, size) {
    const open = size >= game.need, b = make('button', { type: 'button', className: 'game' + (open ? '' : ' locked') }, picture(game), make('strong', { textContent: game.name }), make('small', { textContent: game.note || (open ? game.best?.(M.play().stats[game.key]?.[2] || 0) || 'Unlocked' : `Needs ${game.need}`) }));
    b.dataset.game = game.key;
    b.addEventListener('click', () => open ? enter(game) : about(game, size));
    return b;
  }
  const about = (game, size) => {
    const d = dialog(game.name, make('p', { textContent: game.how }), make('p', { textContent: size ? `Needs ${game.need} Pok\u00e9mon. Your deck has ${size}.` : `Needs a deck of ${game.need} Pok\u00e9mon.` }),
      button(size ? 'Add more' : 'Make a starter deck', 'main-button', () => { d.close(); if (size) go('deck'); else newDeck(); }), button('Cancel', 'plain wide', () => d.close()));
  };
  function enter(game) {
    const deck = M.current();
    if (game.suits && M.suited(deck) < 52) {
      const d = dialog('Sort your deck into suits first', button('Sort it myself', 'main-button', () => { d.close(); go('suits'); }), button('Sort it for me', 'wide-button', () => { d.close(); M.keepDeck(M.sortSuits(deck)); go('play=' + game.key); }), button('Cancel', 'plain wide', () => d.close()));
      return;
    }
    go('play=' + game.key);
  }

  /* ---------- lifetime stats ---------- */
  function drawStats() {
    const p = M.play(), line = (name, [played, won, more], game) => make('tr', {}, make('td', { textContent: name }), make('td', { textContent: played }), make('td', { textContent: won }), make('td', { textContent: game ? (game.best?.(more) || '').replace('Best: ', '') : more }));
    const table = (last, first, rows) => make('table', { className: 'stats-table' }, make('thead', {}, make('tr', {}, ...[first, 'Played', 'Won', last].map(t => make('th', { textContent: t })))), make('tbody', {}, ...rows));
    const played = Object.keys(games).filter(k => p.stats[k]), mons = Object.entries(p.mons).sort((a, b) => b[1][1] - a[1][1] || b[1][2] - a[1][2]).slice(0, 50);
    $('page').replaceChildren(make('div', { className: 'mini-head' }, button('Back', 'small-button quiet', () => go('')), make('h1', { textContent: 'Lifetime stats' })),
      make('div', { className: 'window' }, ...(played.length ? [table('Best', 'Game', played.map(k => line(games[k].name, p.stats[k], games[k])))] : [make('p', { textContent: 'Nothing played yet.' })])),
      ...(mons.length ? [make('h2', { textContent: 'Party games' }), make('div', { className: 'window' }, table('Coins', 'Pok\u00e9mon', mons.map(([id, v]) => { const r = line(nameOf(+id), v); r.firstChild.prepend(D.face(+id)); return r; })))] : []));
  }

  /* ---------- moving around ---------- */
  // Editing the deck from the middle of the story goes back to it.
  const fromStory = () => { try { return !!sessionStorage.getItem('pokemon-story-back'); } catch { return false; } };
  function route() {
    const [, view = '', key, part] = location.hash.match(/^#(deck|suits|stats|play)(?:=(\w+)(?:\.(\w+))?)?$/) || [];
    if (!/^#(deck|suits|play=story$)/.test(location.hash)) try { sessionStorage.removeItem('pokemon-story-back'); } catch { /* nothing kept */ }
    document.querySelectorAll('dialog[open]').forEach(d => d.close());
    stop?.();
    stop = null;
    if (view !== 'deck' && view !== 'suits') making = null;
    const game = games[key];
    let deck = deckNow();
    // The story needs no deck. With fewer than 8 in it, others stand in, and aren't kept.
    if (view === 'play' && key === 'story' && !(deck?.who.length >= 8)) deck = PokemonStory.standIn(deck);
    // A link to one part works without a deck that's big enough: a made-up one stands in, and isn't kept.
    if (view === 'play' && game && part && (!deck || deck.who.length < game.need || game.suits && M.suited(deck) < 52)) deck = M.sortSuits({ id: 'trying', name: 'My deck', who: M.mix(POKEMON.slice(0, 151).map((_, i) => i + 1)).slice(0, 54), slots: Array(54).fill(0) });
    const playing = view === 'play' && game && deck?.who.length >= game.need && !(game.suits && M.suited(deck) < 52);
    $('home').hidden = !!view && (view !== 'play' || playing);
    $('page').hidden = view !== 'stats' && view !== 'deck';
    $('suits').hidden = view !== 'suits';
    $('game').hidden = !playing;
    document.body.classList.toggle('inside', playing || view === 'suits');
    document.body.classList.toggle('making', view === 'deck');
    if (view === 'play' && !playing) return history.replaceState(null, '', location.pathname + location.search), drawHome();
    if (view === 'stats') drawStats();
    if (view === 'deck') { const d = making || M.current() || (making = D.fresh()); D.choose($('page'), structuredClone(d), { swapOut: bring, traded: bring ? () => go('suits') : null, suits: () => go('suits'), done: () => { making = null; go(fromStory() ? 'play=story' : ''); } }); bring = 0; }
    if (view === 'suits') { if (!deck) return go(''); D.suits($('suits'), structuredClone(M.decks().find(d => d.id === deck.id) || deck), { back: () => go('deck'), swap: id => { bring = id; go('deck'); }, done: () => go('') }); }
    if (playing) {
      const actions = make('div', { className: 'mini-actions' }), body = make('div', { className: 'mini-body game-' + key });
      const help = button('?', 'small-button square', () => { const d = dialog(game.name, ...[].concat(game.how).map(text => make('p', { textContent: text })), button('OK', 'main-button', () => d.close())); });
      help.setAttribute('aria-label', 'How to play');
      $('game').replaceChildren(make('div', { className: 'mini-head' }, button('Back', 'small-button quiet', () => go('')), make('h1', { textContent: game.name }), actions, PokemonJournal.button('small-button square'), help), body);
      stop = game.start({ root: body, deck, part, quit: () => go(''), head: (...list) => actions.replaceChildren(...list) });
    }
    if (!view) drawHome();
    scrollTo(0, 0);
  }

  new ResizeObserver(() => document.body.style.setProperty('--top', document.querySelector('.top').offsetHeight + 'px')).observe(document.querySelector('.top'));
  const drawBar = () => PokemonProgress.bar(PokemonStore.load());
  function reload() { if (!stop) route(); drawSave(); drawBar(); }
  const changeState = change => { const s = PokemonStore.load(); change(s); PokemonStore.save(s); drawBar(); drawSave(); return PokemonStore.load(); };
  const openSettings = (done = () => {}) => PokemonSettings.open({ state: PokemonStore.load(), apply: ({ scale, by, gens, games }) => done(changeState(s => Object.assign(s, { scale, by, gens, games }))) });
  $('save').addEventListener('click', () => PokemonStore.openSave(PokemonStore.load(), drawSave));
  $('settings').addEventListener('click', () => openSettings());
  $('see-progress').addEventListener('click', () => PokemonProgress.open({ main: 'Close', state: PokemonStore.load(), change: changeState, settings: openSettings, pick: n => { changeState(s => { s.by = 'gen'; s.gens = [n]; }); location.href = './'; } }));
  $('create-graphic').addEventListener('click', () => { const s = PokemonStore.load(); PokemonCards.open({ state: s, ids: PokemonProgress.inPacks(s), title: PokemonStore.packName(s) }); });
  addEventListener('hashchange', () => { if (/^#[sp]=/.test(location.hash)) PokemonStore.receive(reload); else route(); });
  addEventListener('storage', e => { if ([PokemonStore.DECKS_KEY, PokemonStore.PLAY_KEY, PokemonStore.KEY].includes(e.key) && !stop && $('page').hidden && $('suits').hidden) reload(); });
  addEventListener('pageshow', e => { if (e.persisted) reload(); });

  PokemonDock.start('minis', to => { if (to === 'minis') go(''); return to === 'minis'; });
  route();
  drawBar();
  drawSave();
  $('notice').hidden = PokemonStore.canKeep();
  PokemonStore.start(reload, drawSave);
})();
