/* Going out: choose who goes from the sorted lists, send them to the club, the rave or camping, dress them and give them something to do.
   #place=club is a place, and #studio=club its music maker, so the phone's back button works. PokemonStore keeps who is where. */
(() => {
  const { make, button, dialog, toast, labels, ranks, marks, PLACES: WHERE, MOST_OUT } = PokemonStore;
  const { PLACES, ACTS } = PokemonPlaces;
  const $ = id => document.getElementById(id);
  const all = POKEMON.map((_, i) => i + 1), nameOf = id => POKEMON[id - 1][0];
  const face = id => { const i = make('i'); i.style.cssText = `--x:${(id - 1) % 32};--y:${(id - 1) >> 5}`; return i; };
  let state = PokemonStore.load(), from = null, place = null, chosen = 0;
  const picked = new Set();
  const at = where => state.party.who.filter(w => w.at === where), out = id => state.party.who.find(w => w.id === id);

  // Read fresh before each change, so another tab's are never overwritten.
  function edit(change) {
    state = PokemonStore.load();
    change(state.party);
    $('notice').hidden = PokemonStore.saveParty(state.party);
    drawSave();
  }
  const change = (id, what) => edit(p => { const w = p.who.find(x => x.id === id); if (w) Object.assign(w, what); Object.keys(what).forEach(k => { if (w && what[k] === undefined) delete w[k]; }); });
  const drawSave = () => $('save').classList.toggle('due', PokemonStore.unsaved(PokemonStore.load()));

  /* ---------- music ---------- */
  const band = PokemonBand.make();
  // The place's own song, or the one it starts with.
  const songOf = where => state.party.songs[where] || PokemonBand.create(PLACES[where].theme);
  const quiet = () => { try { return localStorage.getItem('pokemon-song') === 'off'; } catch { return false; } };
  let playing = false, loadedFor = null;
  // The game's own music goes silent in a place, and carries on after it.
  const rest = () => { if (!PokemonPlayer.playing) PokemonSound.rest(); };
  addEventListener('pagehide', () => { band.end(); PokemonPlayer.hush(false); });
  function music(on) {
    playing = on;
    if (on) { band.volume(.85); band.start(0); } else { band.stop(); rest(); }
    if (place && !$('place').hidden) drawPanel();
  }

  /* ---------- who's going ---------- */
  const lists = () => [...Object.entries(ranks(state)).map(([mark, label]) => ({ key: mark, label, ids: all.filter(id => marks(state)[id] === mark) })),
    ...state.groups.map(g => ({ key: g.id, label: g.name, ids: g.members })),
    ...state.lists.filter(l => l.picks.length).map(l => ({ key: 'top-' + l.key, label: l.name || PokemonStore.listName(l.key), ids: l.picks.slice(0, l.size) })),
    { key: 'all', label: 'All', ids: all }].filter(l => l.ids.length);
  function drawChoose() {
    const have = lists();
    if (!have.some(l => l.key === from)) from = have[0].key;
    $('lists').replaceChildren(...have.map(l => {
      const b = button('', '', () => { from = l.key; drawChoose(); });
      b.append(l.label, make('small', { textContent: l.ids.length.toLocaleString('en-US') }));
      b.dataset.rate = l.key;
      b.setAttribute('aria-pressed', l.key === from);
      return b;
    }));
    const text = $('search').value.trim().toLowerCase();
    const ids = text ? all.filter(id => nameOf(id).toLowerCase().includes(text)) : have.find(l => l.key === from).ids;
    $('tiles').replaceChildren(...ids.map(id => {
      const w = out(id), b = make('button', { type: 'button', className: 'tile' }, face(id), make('span', { textContent: nameOf(id) }));
      b.dataset.id = id;
      if (w) b.append(make('em', { textContent: PLACES[w.at].name }));
      b.setAttribute('aria-pressed', picked.has(id));
      return b;
    }));
    $('nobody').hidden = ids.length > 0;
    $('nobody').textContent = 'No match.';
    drawPlaces();
    drawSend();
  }
  function drawPlaces() {
    if (!$('places').children.length) $('places').append(...WHERE.map(where => {
      const a = make('a', { href: '#place=' + where, className: 'place-card' }, make('canvas', { width: 360, height: 230 }), make('strong', { textContent: PLACES[where].name }), make('div', { className: 'faces' }), make('small'));
      a.dataset.at = where;
      PokemonPlaces.still(a.firstChild, where);
      return a;
    }));
    [...$('places').children].forEach(a => {
      const here = at(a.dataset.at);
      a.querySelector('.faces').replaceChildren(...here.slice(0, 5).map(w => face(w.id)));
      a.querySelector('small').textContent = here.length ? `${here.length} here` : 'Nobody here';
    });
  }
  function drawSend() {
    $('send').hidden = !picked.size;
    document.body.classList.toggle('sending', picked.size > 0 && !place);
    $('send-count').textContent = `${picked.size} selected. Send to:`;
  }
  $('tiles').addEventListener('click', e => {
    const b = e.target.closest('.tile'), id = +b?.dataset.id;
    if (!id) return;
    if (!picked.delete(id)) { if (picked.size >= MOST_OUT) return toast(`Up to ${MOST_OUT} at a time.`); picked.add(id); }
    b.setAttribute('aria-pressed', picked.has(id));
    drawSend();
  });
  $('search').addEventListener('input', drawChoose);
  $('send-clear').addEventListener('click', () => { picked.clear(); drawChoose(); });
  $('send-to').append(...WHERE.map(where => button(PLACES[where].name, 'main-button', () => send(where))));
  function send(where) {
    const ids = [...picked], room = MOST_OUT - at(where).filter(w => !picked.has(w.id)).length;
    if (ids.length > room) return toast(room > 0 ? `${PLACES[where].name} has room for ${room} more.` : `${PLACES[where].name} is full. Send someone home first.`);
    edit(p => ids.forEach(id => {
      let w = p.who.find(x => x.id === id);
      if (w?.at === where) return;
      if (!w) p.who.push(w = { id });
      // What they wear goes with them. What they were doing stays behind.
      Object.assign(w, { at: where, act: PLACES[where].acts[0] });
      delete w.spot;
      delete w.dj;
    }));
    PokemonCount('went out');
    picked.clear();
    location.hash = 'place=' + where;
  }

  /* ---------- a place ---------- */
  const stage = PokemonPlaces.stage($('stage'), {
    band,
    tap(w) { chosen = w && w.id !== chosen ? w.id : 0; stage.choose(chosen); drawPanel(); },
    moved(w) { change(w.id, { spot: w.spot }); }
  });
  const refresh = () => stage.show(place, at(place));
  const act = (label, className, run) => button(label, 'small-button ' + className, run);
  function drawPanel() {
    const here = at(place), w = here.find(x => x.id === chosen), dj = here.find(x => x.dj);
    if (!w) {
      chosen = 0;
      stage.choose(0);
      const song = state.party.songs[place], mine = songOf(place), theme = mine.name || PokemonBand.THEMES[mine.theme]?.name || 'My own';
      const play = act(playing ? 'Stop' : 'Play', 'play' + (playing ? ' on' : ''), () => music(!playing));
      const picture = act('Save picture', '', () => {});
      PokemonPicture.button(picture, () => here.length > 0 && [stage.picture(), PLACES[place].name]);
      $('panel').replaceChildren(
        make('div', { className: 'row song' }, play, make('p', {}, make('strong', { textContent: theme }), make('small', { textContent: dj ? `DJ: ${nameOf(dj.id)}` : 'No DJ' })),
          act(dj ? 'Make music' : 'Assign a DJ', 'go', () => dj ? openStudio() : assign())),
        make('p', { className: 'hint', textContent: here.length ? 'Tap a Pok\u00e9mon to dress it or change what it\u2019s doing. Drag to move it.' : 'Nobody is here yet.' }),
        make('div', { className: 'row' }, act('Add Pok\u00e9mon', here.length ? '' : 'go', () => { location.hash = ''; }), ...(here.length ? [act('Random outfits', '', shuffle), picture] : [])));
      return;
    }
    const acts = make('div', { className: 'chips acts' }, ...PLACES[place].acts.map(key => {
      const b = button(ACTS[key], '', () => { change(w.id, { act: key, spot: undefined, dj: undefined }); refresh(); drawPanel(); });
      b.setAttribute('aria-pressed', !w.dj && w.act === key);
      return b;
    }));
    $('panel').replaceChildren(
      make('div', { className: 'row who' }, face(w.id), make('strong', { textContent: nameOf(w.id) }), button('Done', 'plain', () => { chosen = 0; drawPanel(); })),
      acts,
      make('div', { className: 'row' }, act('Outfit', 'go', () => wardrobe(w.id)), act(w.dj ? 'Make music' : 'Make DJ', '', () => w.dj ? openStudio() : makeDj(w.id)),
        act('Send home', '', () => { edit(p => { p.who = p.who.filter(x => x.id !== w.id); }); chosen = 0; refresh(); drawPanel(); })));
    acts.querySelector('[aria-pressed=true]')?.scrollIntoView({ block: 'nearest', inline: 'center' });
  }
  function makeDj(id) {
    edit(p => p.who.forEach(w => { if (w.at === place && w.dj && w.id !== id) { delete w.dj; delete w.spot; } if (w.id === id) { w.dj = true; delete w.spot; } }));
    chosen = 0;
    refresh();
    PokemonCount('assigned a DJ');
    openStudio();
  }
  function assign() {
    const here = at(place);
    if (!here.length) return toast('Nobody is here yet.');
    const d = dialog('Assign a DJ', make('div', { className: 'tiles' }, ...here.map(w => {
      const b = make('button', { type: 'button', className: 'tile' }, face(w.id), make('span', { textContent: nameOf(w.id) }));
      b.addEventListener('click', () => { d.close(); makeDj(w.id); });
      return b;
    })), button('Cancel', 'plain wide', () => d.close()));
  }
  const openStudio = () => { location.hash = 'studio=' + place; };
  const any = list => list[Math.floor(Math.random() * list.length)];
  // Something that suits the place, with now and then a hat or something extra.
  function shuffle() {
    const suits = { club: ['dresses', 'suits', 'street'], rave: ['candiez', 'candiez', 'street', 'tees'], camp: ['outdoor', 'outdoor', 'casual', 'tees'] }[place], C = PokemonClothes, colors = Object.keys(C.COLORS);
    const hats = { club: ['tophat', 'crown', 'cap'], rave: Object.keys(C.RAVE_HATS).concat('bucket'), camp: ['beanie', 'bucket', 'headlamp', 'cowboy', 'cap'] }[place], extras = Object.keys(place === 'rave' ? C.RAVE_EXTRAS : C.EXTRAS);
    edit(p => p.who.filter(w => w.at === place).forEach(w => {
      Object.assign(w, { outfit: any(Object.keys(C.OUTFITS[any(suits)][1])), color: any(colors) });
      ['hat', 'hatColor', 'extra', 'extraColor'].forEach(k => delete w[k]);
      if (Math.random() < .5) Object.assign(w, { hat: any(hats), hatColor: any(colors) });
      if (Math.random() < .35) w.extra = any(extras);
    }));
    refresh();
  }

  /* ---------- the wardrobe ---------- */
  function wardrobe(id) {
    const C = PokemonClothes, KINDS = { outfit: ['Outfits', 'color'], hat: ['Hats', 'hatColor'], extra: ['Extras', 'extraColor'] };
    let kind = 'outfit';
    const now = () => out(id) || {};
    const preview = make('canvas', { width: 320, height: 320, className: 'preview' }), swatches = make('div', { className: 'swatches', role: 'group' }), body = make('div', { className: 'racks' }), jump = make('div', { className: 'chips jump' });
    swatches.setAttribute('aria-label', 'Color');
    const tabs = make('div', { className: 'switch three' }, ...Object.entries(KINDS).map(([key, [label]]) => { const b = button(label, '', () => { kind = key; draw(); }); b.dataset.kind = key; return b; }));
    const paint = async (el, wear) => { const full = await C.draw(id, wear), c = el.getContext('2d'); c.clearRect(0, 0, el.width, el.height); c.imageSmoothingQuality = 'high'; c.drawImage(full, 30, 30, C.FULL - 60, C.FULL - 60, 0, 0, el.width, el.height); };
    // Each thing is shown on this Pokemon, drawn as it scrolls into view.
    const seen = new IntersectionObserver(entries => entries.forEach(e => { if (!e.isIntersecting) return; seen.unobserve(e.target); paint(e.target, e.target.wear).catch(() => {}); }), { root: body, rootMargin: '160px' });
    const racks = () => kind === 'outfit' ? Object.entries(C.OUTFITS).map(([key, [label, items]]) => [key, label, items])
      : kind === 'hat' ? [['hats', 'Hats', C.HATS], ['candiez', 'Rare CandieZ', C.RAVE_HATS]] : [['extras', 'Extras', C.EXTRAS], ['candiez', 'Rare CandieZ', C.RAVE_EXTRAS]];
    const set = what => { change(id, what); refresh(); drawNow(); };
    function drawNow() {
      const w = now(), [, colorKey] = KINDS[kind], item = w[kind] && (kind === 'outfit' ? C.find[w.outfit]?.color : (kind === 'hat' ? C.hats : C.extras)[w[kind]]?.[1]);
      paint(preview, w).catch(() => {});
      swatches.replaceChildren(...Object.entries(C.COLORS).map(([key, hex]) => { const b = make('button', { type: 'button', disabled: !item }); b.style.background = hex; b.setAttribute('aria-label', key[0].toUpperCase() + key.slice(1)); b.setAttribute('aria-pressed', !!item && (w[colorKey] || item) === key); b.addEventListener('click', () => set({ [colorKey]: key })); return b; }));
      body.querySelectorAll('.wear').forEach(b => b.setAttribute('aria-pressed', (b.dataset.key || undefined) === w[kind]));
    }
    function draw() {
      [...tabs.children].forEach(b => b.setAttribute('aria-pressed', b.dataset.kind === kind));
      const wear = (key, label, wearing) => { const pic = make('canvas', { width: 168, height: 168 }), b = make('button', { type: 'button', className: 'wear' }, pic, make('span', { textContent: label })); pic.wear = wearing; seen.observe(pic); b.dataset.key = key; b.addEventListener('click', () => set({ [kind]: key || undefined, [KINDS[kind][1]]: undefined })); return b; };
      body.replaceChildren(...racks().map(([key, label, items], i) => {
        const rack = make('section', { className: key === 'candiez' ? 'rack candiez' : 'rack' }, make('h3', {}, ...(key === 'candiez' ? [make('span', { textContent: 'Sponsored' }), make('b', { textContent: label })] : [label])),
          make('div', { className: 'wears' }, ...(i ? [] : [wear('', 'Nothing', {})]), ...Object.entries(items).map(([k, item]) => wear(k, item[0], { [kind]: k }))));
        rack.dataset.rack = key;
        return rack;
      }));
      jump.replaceChildren(...racks().map(([key, label]) => { const b = button(label, key === 'candiez' ? 'candiez-chip' : '', () => { const r = body.querySelector(`[data-rack=${key}]`); body.scrollTo({ top: r.offsetTop, behavior: 'smooth' }); }); return b; }));
      jump.hidden = kind !== 'outfit';
      body.scrollTop = 0;
      drawNow();
    }
    const d = dialog(nameOf(id), make('div', { className: 'fitting' }, preview, make('div', {}, tabs, swatches)), jump, body, button('Done', 'main-button', () => d.close()));
    d.classList.add('wardrobe');
    d.addEventListener('close', () => { seen.disconnect(); drawPanel(); });
    draw();
    const mine = body.querySelector('.wear[aria-pressed=true]');
    if (mine) body.scrollTop = mine.offsetTop + mine.closest('.rack').offsetTop * (mine.offsetParent !== body) - body.clientHeight / 3;
  }

  /* ---------- the music maker ---------- */
  const studio = PokemonStudio($('studio'), {
    band,
    keep(song) {
      if (!PokemonStore.songsFit({ ...state, party: { ...state.party, songs: { ...state.party.songs, [place]: song } } })) return false;
      edit(p => { p.songs[place] = song; });
    },
    saved: {
      get: () => PokemonStore.load().songs || [],
      set(songs) {
        if (songs.length > (state.songs?.length || 0) && !PokemonStore.songsFit({ ...PokemonStore.load(), songs })) return false;
        $('notice').hidden = PokemonStore.saveSongs(songs);
        state = PokemonStore.load();
        drawSave();
      }
    },
    back: () => { location.hash = 'place=' + place; },
    playing: on => { playing = on; }
  });

  /* ---------- moving around, and keeping progress ---------- */
  function route(moved) {
    const [, view, where] = location.hash.match(/^#(place|studio)=(club|rave|camp)$/) || [];
    document.querySelectorAll('dialog[open]').forEach(d => d.close());
    if (!view) {
      if (place) { band.stop(); rest(); playing = false; }
      place = null;
      stage.run(false);
    } else {
      const other = place !== where;
      place = where;
      if (other) { chosen = 0; loadedFor = null; }
      if (loadedFor !== where) { band.load(0, songOf(where)); loadedFor = where; }
    }
    PokemonPlayer.hush(!!view);
    $('choose').hidden = !!view;
    $('place').hidden = view !== 'place';
    $('studio').hidden = view !== 'studio';
    document.body.classList.toggle('inside', !!view);
    if (view === 'studio') {
      stage.run(false);
      const dj = at(place).find(w => w.dj);
      studio.open(songOf(place), { name: PLACES[place].name, dj: dj?.id || 0, fresh: !state.party.songs[place], playing });
    } else studio.close();
    if (view === 'place') { drawPanel(); refresh().then(() => stage.size()); stage.run(true); if (moved && !playing && !quiet()) music(true); }
    if (!view) { drawChoose(); scrollTo(0, 0); }
    drawSend();
    if (view) $('send').hidden = true;
  }
  new ResizeObserver(() => document.body.style.setProperty('--top', document.querySelector('.top').offsetHeight + 'px')).observe(document.querySelector('.top'));
  new ResizeObserver(() => { if (!$('place').hidden) stage.size(); }).observe($('stage'));
  function reload() {
    state = PokemonStore.load();
    loadedFor = null;
    route(false);
    drawSave();
    drawBar();
  }
  $('save').addEventListener('click', () => PokemonStore.openSave(PokemonStore.load(), drawSave));
  addEventListener('hashchange', () => { if (/^#[sp]=/.test(location.hash)) PokemonStore.receive(reload); else route(true); });
  addEventListener('storage', e => { if ([PokemonStore.KEY, PokemonStore.LISTS_KEY].includes(e.key) || [PokemonStore.SONGS_KEY, PokemonStore.PARTY_KEY].includes(e.key) && $('studio').hidden) reload(); });
  addEventListener('pageshow', e => { if (e.persisted) reload(); });
  // The page can only make sound after a tap. Coming straight to a place, the first one starts its music.
  document.addEventListener('click', e => { if (place && !playing && !quiet() && !e.target.closest('.play, a')) music(true); }, { once: true });

  const drawBar = () => PokemonProgress.bar(PokemonStore.load());
  const changeState = change => { const s = PokemonStore.load(); change(s); PokemonStore.save(s); state = PokemonStore.load(); drawBar(); drawSave(); if (!place) drawChoose(); return state; };
  const openSettings = (done = () => {}) => PokemonSettings.open({ state: PokemonStore.load(), apply: ({ scale, by, gens, games }) => done(changeState(s => Object.assign(s, { scale, by, gens, games }))) });
  $('settings').addEventListener('click', () => openSettings());
  $('see-progress').addEventListener('click', () => PokemonProgress.open({ main: 'Close', state: PokemonStore.load(), change: changeState, settings: openSettings,
    pick: n => { changeState(s => { s.by = 'gen'; s.gens = [n]; }); location.href = './'; } }));
  $('create-graphic').addEventListener('click', () => { const s = PokemonStore.load(); PokemonCards.open({ state: s, ids: PokemonProgress.inPacks(s), title: PokemonStore.packName(s) }); });

  PokemonDock.start('out', to => { if (to === 'out') location.hash = ''; return to === 'out'; });
  route(false);
  drawBar();
  drawSave();
  $('notice').hidden = PokemonStore.canKeep();
  PokemonStore.start(reload, drawSave);
})();
