/* The journal: every goal there is, as main quests with steps and side quests, with what's done ticked off.
   It opens over any page. Everything in it is worked out from what's already saved, each time it opens. The only thing it saves
   is which main quest is the primary one, and only when someone picks it. Nothing is locked: every line goes somewhere. */
const PokemonJournal = (() => {
  const { make, button, REGIONS } = PokemonStore;
  const n_ = n => n.toLocaleString('en-US');
  const TRAININGS = 13, STYLES = 8;

  /* ---------- what's been done ---------- */
  function known() {
    const s = PokemonStore.load(), play = s.play || {}, story = play.story, flags = story?.flags || [], stats = play.stats || {}, decks = s.decks || [];
    const num = key => +(flags.find(f => f.startsWith(key) && /^\d+$/.test(f.slice(key.length))) || '').slice(key.length) || 0;
    const sorted = id => !!(s.ratings[id] || s.tiers[id]);
    const deck = decks.reduce((most, d) => Math.max(most, d.who.length), 0), suited = decks.some(d => d.slots.slice(0, 52).filter(Boolean).length === 52);
    const styles = new Set(Object.values(play.cards || {}).flatMap(([mask]) => Array.from({ length: STYLES }, (_, i) => i).filter(i => mask & 1 << i)));
    return { s, play, story, stats, deck, suited, styles, num, sorted, step: story ? story.step : -1, best: flags.filter(f => /^gr[a-z]+4$/.test(f)).length };
  }

  /* ---------- the main quests ----------
     steps(k): [{ name, note, done, now, go }]. part(k): how far along, when that's finer than whole steps.
     faces(k): who is in the picture. go: an address, or something to do. */
  const MAIN = {
    sort: { name: 'Sort every Pok\u00e9mon', scene: 'meadow', faces: () => [1, 4, 7],
      steps: k => REGIONS.map((region, i) => { const ids = POKEMON.flatMap((p, j) => p[1] === i + 1 ? [j + 1] : []), done = ids.filter(k.sorted).length; return { name: `Generation ${i + 1}`, more: region, note: `${done} of ${ids.length}`, part: done / ids.length, done: done === ids.length, go: `game.html#gen=${i + 1}` }; }),
      part: k => [POKEMON.filter((_, i) => k.sorted(i + 1)).length, POKEMON.length] },
    story: { name: 'Play the story', scene: 'city', faces: k => k.story ? [k.story.hero] : [25],
      steps: k => [{ name: 'Pick your main character', done: !!k.story, go: 'minis.html#play=story' },
        ...[[0, 20], [20, 40], [40, 58]].map(([from, to], i) => ({ name: `Chapter ${i + 1}`, done: k.step >= to, note: k.step >= from && k.step < to ? 'You are here' : '', go: k.step >= from && k.step < to ? 'minis.html#play=story.now' : 'minis.html#play=story' }))] },
    top: { name: 'Make your top fives', scene: 'stage', faces: k => { const all = [...k.s.lists].sort((a, b) => (b.key === 'all') - (a.key === 'all')).flatMap(l => l.picks), p = [...new Set(all)]; return p.length > 2 ? [p[1], p[0], p[2]] : [133, 150, 6]; },
      steps: k => { const full = l => l.picks.length >= 5, has = test => k.s.lists.filter(l => test(l.key)), line = (name, test, go) => { const lists = has(test), best = Math.max(0, ...lists.map(l => Math.min(5, l.picks.length))); return { name, note: best && best < 5 ? `${best} of 5` : '', done: lists.some(full), go }; };
        return ['all', 'starters', 'legendary'].map(key => line(PokemonStore.listName(key), x => x === key, 'top.html#list=' + key)).concat(line('Any generation', x => x.startsWith('gen'), 'top.html'), line('Any type', x => x.startsWith('type'), 'top.html'), line('A list you name yourself', x => x.startsWith('my-'), 'top.html')); } },
    deck: { name: 'Build your deck', scene: 'felt', faces: k => k.s.decks?.[0]?.who.length > 2 ? k.s.decks[0].who.slice(0, 3) : [94, 131, 143],
      steps: k => [[8, 'Unlocks 3 games'], [24, 'Unlocks Guess Who'], [52, 'Unlocks 3 card games']].map(([n, more]) => ({ name: `Add ${n} Pok\u00e9mon`, more, note: k.deck < n && k.deck ? `${k.deck} of ${n}` : '', done: k.deck >= n, go: 'minis.html#deck' })).concat({ name: 'Sort it into suits', done: k.suited, go: k.deck >= 52 ? 'minis.html#suits' : 'minis.html#deck' }) },
    games: { name: 'Win every mini game', scene: 'party', faces: () => [54, 39, 104],
      steps: k => [['memory', 'Memory', 8], ['higher', 'Higher or Lower', 8], ['guess', 'Guess Who', 24], ['party', 'Party', 8], ['solitaire', 'Solitaire', 52], ['hearts', 'Hearts', 52], ['eights', 'Crazy Eights', 52]].map(([key, name, need]) => ({ name, more: k.deck < need ? `Needs a deck of ${need}` : '', done: (k.stats[key]?.[1] || 0) > 0, go: k.deck < need ? 'minis.html#deck' : need > 50 && !k.suited ? 'minis.html#suits' : 'minis.html#play=' + key })) }
  };

  /* ---------- the side quests ---------- */
  const toDojo = k => () => {
    if (k.step >= 40) return follow('minis.html#play=story.dojo');
    const d = PokemonStore.dialog('Go to the dojo?', make('p', { textContent: 'This moves your story to Chapter 3.' }), button('Go to the dojo', 'main-button', () => { d.close(); follow('minis.html#play=story.dojo'); }), button('Play the story first', 'wide-button', () => { d.close(); follow(k.story ? 'minis.html#play=story.now' : 'minis.html#play=story'); }), button('Cancel', 'plain wide', () => d.close()));
  };
  const SIDE = [
    { name: 'Rate with tiers', face: 65, of: k => [Object.keys(k.s.tiers).length, 1], more: 'Use A to F', go: () => './#boxes' },
    { name: 'Make a category', face: 137, of: k => [k.s.groups.length, 1], more: 'With any name you like', go: () => () => seeProgress() },
    { name: 'Go out', face: 113, of: k => [new Set(k.s.party.who.map(w => w.at)).size, 3], more: 'Visit all 3 places', go: () => 'out.html' },
    { name: 'Make a song', face: 441, of: k => [Object.keys(k.s.party.songs).length + (k.s.songs?.length || 0), 1], more: 'Play it when you go out', go: () => 'out.html#studio=club' },
    { name: 'Get an A in every training', face: 66, of: k => [k.best, TRAININGS], more: 'At the dojo', go: toDojo },
    { name: 'Have 1,000 points', face: 52, of: k => [k.num('pnt'), 1000], more: 'Earn them in the story', go: k => k.story ? 'minis.html#play=story.now' : 'minis.html#play=story' },
    { name: 'Win all 8 card styles', face: 80, of: k => [k.styles.size, STYLES], more: 'From card packs', go: k => k.story ? 'minis.html#play=story.points' : 'minis.html#play=story' },
    { name: 'Get your save code', face: 16, of: () => [PokemonStore.linked() ? 1 : 0, 1], more: 'Works on any device', go: () => () => PokemonStore.openSave(PokemonStore.load(), drawSave) }
  ];
  // Categories are made on the Progress screen, which every page has.
  const seeProgress = () => document.querySelector('#see, #see-progress').click();
  const drawSave = () => document.getElementById('save')?.classList.toggle('due', PokemonStore.unsaved(PokemonStore.load()) > 0);

  const read = (key, k) => { const q = MAIN[key], steps = q.steps(k), done = steps.filter(s => s.done).length, [have, all] = q.part?.(k) || [done, steps.length]; return { key, ...q, steps, have, all, done: done === steps.length, next: steps.find(s => !s.done && s.note === 'You are here') || steps.find(s => !s.done && s.part > 0) || steps.find(s => !s.done) }; };
  // The one someone picked. Until then, the first that isn't finished.
  const primary = (k, quests) => quests.find(q => q.key === k.play.quest) || quests.find(q => !q.done) || quests[0];

  /* ---------- pictures ---------- */
  // Small painted backgrounds, 320 by 150, with who it's about standing in front.
  const hill = (y, h, color) => `<path fill="${color}" d="M0 ${y}Q80 ${y - h} 160 ${y}T320 ${y}V150H0z"/>`;
  const SCENES = {
    meadow: '<rect width="320" height="150" fill="#9ad8f4"/><circle cx="268" cy="32" r="17" fill="#fff4c0"/><g fill="#fff"><ellipse cx="62" cy="34" rx="30" ry="9"/><ellipse cx="78" cy="27" rx="18" ry="10"/><ellipse cx="196" cy="22" rx="22" ry="6"/></g>' + hill(96, 34, '#a4d88c') + hill(112, -22, '#7cc470') + '<path fill="#5cac58" d="M0 124h320v26H0z"/><g fill="#fff8d8"><circle cx="24" cy="136" r="3"/><circle cx="120" cy="142" r="3"/><circle cx="222" cy="138" r="3"/><circle cx="300" cy="143" r="3"/></g>',
    city: '<rect width="320" height="150" fill="#2c2f6c"/><rect y="70" width="320" height="50" fill="#6a4a94" opacity=".7"/><circle cx="60" cy="34" r="15" fill="#fff0b8"/>' + [[0, 58, 40], [36, 40, 34], [78, 66, 30], [206, 34, 36], [238, 62, 38], [272, 44, 48]].map(([x, y, w], i) => `<rect x="${x}" y="${y}" width="${w}" height="110" fill="${i % 2 ? '#1c1f4c' : '#242858'}"/>` + Array.from({ length: 12 }, (_, j) => (i + j * 7) % 3 ? `<rect x="${x + 6 + j % 3 * 10}" y="${y + 9 + (j / 3 | 0) * 14}" width="5" height="7" fill="${(i + j) % 4 ? '#ffd870' : '#8ce0f0'}"/>` : '').join('')).join('') + '<path fill="#3c3f58" d="M0 122h320v28H0z"/><path stroke="#f0e8c0" stroke-width="3" stroke-dasharray="20 14" d="M0 142h320"/>',
    stage: '<rect width="320" height="150" fill="#c83c54"/>' + Array.from({ length: 12 }, (_, i) => `<path fill="#e0586a" d="M160 120L${160 + Math.cos(i * .524) * 300} ${120 + Math.sin(i * .524) * 300}L${160 + Math.cos(i * .524 + .26) * 300} ${120 + Math.sin(i * .524 + .26) * 300}z"/>`).join('') + '<path fill="#f8d048" d="M116 108h88v42h-88z"/><path fill="#d8dce8" d="M28 124h88v26H28z"/><path fill="#d89858" d="M204 130h88v20h-88z"/>',
    felt: '<rect width="320" height="150" fill="#2f7d57"/><ellipse cx="160" cy="150" rx="190" ry="78" fill="#3c9468"/><g stroke="#20222c" stroke-width="2.5" fill="#fff"><rect x="42" y="34" width="70" height="98" rx="7" transform="rotate(-9 77 83)"/><rect x="208" y="34" width="70" height="98" rx="7" transform="rotate(9 243 83)"/><rect x="123" y="24" width="74" height="104" rx="7"/></g>',
    party: '<rect width="320" height="150" fill="#f4b840"/>' + Array.from({ length: 9 }, (_, i) => `<path fill="${['#e04848', '#3f88d8', '#48a060'][i % 3]}" d="M${i * 38} ${14 + Math.sin(i / 8 * 3.14) * 16}l34 ${Math.cos((i + .5) / 8 * 3.14) * 6}l-15 24z"/>`).join('') + '<path fill="#d88c30" d="M0 122h320v28H0z"/>' + Array.from({ length: 16 }, (_, i) => `<rect x="${i * 53 % 320}" y="${48 + i * 29 % 66}" width="6" height="6" fill="${['#fff', '#e04848', '#3f88d8'][i % 3]}" transform="rotate(${i * 31} ${i * 53 % 320} ${48 + i * 29 % 66})"/>`).join('')
  };
  const photo = (q, k) => { const box = make('div', { className: `journal-photo is-${q.scene}` }), ids = q.faces(k); box.innerHTML = `<svg viewBox="0 0 320 150" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${SCENES[q.scene]}</svg>`; box.append(...ids.map(id => make('img', { src: `art/${id}.webp`, alt: '', draggable: false }))); return box; };
  const bar = (have, all) => { const b = make('span', { className: 'journal-bar' }, make('i')); b.firstChild.style.width = `${Math.min(100, have / all * 100)}%`; return b; };
  // How far along, with the number beside it.
  const far = (have, all) => make('span', { className: 'journal-far' }, bar(have, all), make('em', { textContent: `${n_(have)} of ${n_(all)}` }));
  const tick = done => make('b', { className: 'journal-tick' + (done ? ' done' : ''), textContent: done ? '\u2713' : '' });
  const stamp = () => make('span', { className: 'journal-stamp', textContent: 'Done' });

  /* ---------- the notebook ---------- */
  let screen = null, tab = 'main', wide = null;
  // Where it was left, for this visit only, so coming back to it after going somewhere finds the same page.
  const PLACE = 'pokemon-journal-place';
  try { const at = JSON.parse(sessionStorage.getItem(PLACE)); if (at?.tab === 'side') tab = 'side'; if (MAIN[at?.wide]) wide = at.wide; } catch { /* from the start */ }
  // Before going anywhere from it: the phone's Back button then opens it again.
  function leave(href) {
    try { sessionStorage.setItem(PLACE, JSON.stringify({ tab, wide })); } catch { /* it opens at the start */ }
    if (new URL(href, location.href).href !== location.href) history.replaceState(null, '', location.pathname + '#journal');
  }
  const close = () => screen?.close();
  // Goes to an address the way its link would, so the page folds away like with any other link.
  function follow(href) { close(); leave(href); const a = make('a', { href }); document.body.append(a); a.click(); a.remove(); }
  // A line to tap. In the story, the part being played is already open, so it only closes.
  function line(go, className, ...kids) {
    const el = typeof go === 'string' ? make('a', { href: go, className }, ...kids) : make('button', { type: 'button', className }, ...kids);
    el.addEventListener('click', e => {
      if (e.metaKey || e.ctrlKey || e.shiftKey) return;
      if (typeof go !== 'string') { close(); return go(); }
      if (go.endsWith('story.now') && document.body.classList.contains('campaign')) e.preventDefault(); else leave(el.href);
      close();
    });
    return el;
  }
  const stepLine = s => line(s.go, 'journal-step' + (s.done ? ' done' : ''), tick(s.done), make('span', {}, make('strong', { textContent: s.name }), ...(s.more ? [make('small', { textContent: s.more })] : [])), ...(s.note ? [make('em', { textContent: s.note })] : []));

  function choosePrimary(redraw) {
    const k = known(), quests = Object.keys(MAIN).map(key => read(key, k)), now = primary(k, quests);
    const d = PokemonStore.dialog('Pick your primary quest', ...quests.map(q => { const b = make('button', { type: 'button', className: 'journal-pick' }, make('img', { src: `art/${q.faces(k)[q.faces(k).length > 1 ? 1 : 0]}.webp`, alt: '' }), make('strong', { textContent: q.name }), make('small', { textContent: q.done ? 'Done' : `${n_(q.have)} of ${n_(q.all)}` })); b.setAttribute('aria-pressed', q.key === now.key); b.addEventListener('click', () => { d.close(); pick(q.key); redraw(); }); return b; }), button('Cancel', 'plain wide', () => d.close()));
  }
  // Read fresh, so nothing played in another tab is overwritten.
  function pick(key) {
    const play = PokemonStore.load().play || { stats: {}, mons: {}, story: null, cards: {} };
    if (play.quest === key) return;
    play.quest = key;
    if (!PokemonStore.savePlay(play)) PokemonStore.toast('This browser isn\u2019t saving. Keep your link.');
    drawSave();
  }

  function open() {
    if (screen) return screen;
    banner?.remove();
    if (document.body.classList.contains('campaign')) PokemonStory.still?.();
    const now = make('section', { className: 'journal-page journal-now' }), list = make('section', { className: 'journal-page journal-list' }), book = make('div', { className: 'journal-book' }, now, make('div', { className: 'journal-rings' }, ...Array.from({ length: 9 }, () => make('i'))), list);
    const d = screen = make('dialog', { className: 'journal' });
    d.setAttribute('aria-label', 'Journal');
    const shut = button('\u00d7', 'journal-close', close);
    shut.setAttribute('aria-label', 'Close');
    function draw() {
      const k = known(), quests = Object.keys(MAIN).map(key => read(key, k)), q = primary(k, quests), side = SIDE.map(x => { const [have, all] = x.of(k); return { ...x, have: Math.min(have, all), all, done: have >= all, to: x.go(k) }; });
      const begin = q.next ? line(q.next.go, 'main-button journal-go', q.have ? 'Continue' : 'Start') : button('Pick your next quest', 'main-button journal-go', () => choosePrimary(draw));
      now.replaceChildren(make('div', { className: 'journal-title' }, make('h2', { textContent: 'Journal' }), shut),
        make('div', { className: 'journal-top' }, make('h3', { textContent: 'Primary quest' }), button('Change', 'small-button', () => choosePrimary(draw))),
        make('div', { className: 'journal-print' }, photo(q, k), ...(q.done ? [stamp()] : [])),
        make('h1', { textContent: q.name }),
        far(q.have, q.all),
        ...(q.next ? [make('p', { className: 'journal-next' }, 'Next: ', make('strong', { textContent: q.next.name + (q.next.more && q.key === 'sort' ? `, ${q.next.more}` : '') }))] : []),
        begin, make('div', { className: 'journal-steps' }, ...q.steps.map(stepLine)));
      const count = xs => `${xs.filter(x => x.done).length}/${xs.length}`;
      const tabs = make('div', { className: 'journal-tabs' }, ...[['main', 'Main quests', quests], ['side', 'Side quests', side]].map(([key, label, xs]) => { const b = button(label, '', () => { tab = key; draw(); }); b.append(make('small', { textContent: count(xs) })); b.setAttribute('aria-pressed', key === tab); return b; }));
      const mainRow = x => {
        const mine = x.key === q.key, isOpen = wide === x.key, row = make('div', { className: `journal-quest${isOpen ? ' open' : ''}${x.done ? ' finished' : ''}` });
        const head = make('button', { type: 'button', className: 'journal-head' }, make('span', { className: `journal-round is-${x.scene}` }, make('img', { src: `art/${x.faces(k)[x.faces(k).length > 1 ? 1 : 0]}.webp`, alt: '' })), make('span', { className: 'journal-name' }, make('strong', { textContent: x.name }), ...(mine ? [make('small', { textContent: 'Primary quest' })] : []), ...(x.done ? [] : [far(x.have, x.all)])), ...(x.done ? [stamp()] : []));
        head.setAttribute('aria-expanded', isOpen);
        head.addEventListener('click', () => { wide = isOpen ? null : x.key; draw(); });
        row.append(head, ...(isOpen ? [make('div', { className: 'journal-steps' }, ...x.steps.map(stepLine)), ...(mine ? [] : [button('Make primary quest', 'wide-button', () => { pick(x.key); draw(); (innerWidth < 740 ? book : now).scrollTop = 0; })])] : []));
        return row;
      };
      const sideRow = x => line(x.to, 'journal-side' + (x.done ? ' finished' : ''), tick(x.done), make('img', { src: `art/${x.face}.webp`, alt: '', loading: 'lazy' }), make('span', { className: 'journal-name' }, make('strong', { textContent: x.name }), make('small', { textContent: x.more }), ...(x.all > 1 && !x.done ? [far(x.have, x.all)] : [])), ...(x.done ? [stamp()] : []));
      const at = list.scrollTop;
      list.replaceChildren(tabs, make('div', { className: 'journal-rows' }, ...(tab === 'main' ? quests.map(mainRow) : side.map(sideRow))), button('See progress', 'plain wide', () => { close(); seeProgress(); }));
      list.scrollTop = at;
    }
    d.append(book, PokemonDock.make('journal'));
    d.addEventListener('close', () => { d.remove(); screen = null; });
    document.body.append(d);
    draw();
    d.showModal();
    PokemonCount('journal opened');
    return d;
  }

  // #journal opens it on any page.
  const asked = () => { if (location.hash !== '#journal') return; history.replaceState(null, '', location.pathname); open(); };
  addEventListener('hashchange', () => setTimeout(asked));   // after the page has gone where it goes, which closes what's open
  addEventListener('pageshow', e => { if (e.persisted) asked(); });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', asked); else asked();

  /* ---------- a way in from everywhere ---------- */
  const BOOK = '<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M3 1h7v10H3zM1 2h2v1H1zM1 4h2v1H1zM1 6h2v1H1zM1 8h2v1H1z"/><path class="lines" d="M5 3h4v1H5zM5 5h4v1H5zM5 7h3v1H5z"/></svg>';
  function bookButton(className) { const b = button('', `${className} journal-button`, open); b.innerHTML = BOOK; b.setAttribute('aria-label', 'Journal'); return b; }
  // The welcome page shows what's next.
  function drawWelcome() {
    const el = document.querySelector('#welcome-journal small');
    if (!el) return;
    const k = known(), q = primary(k, Object.keys(MAIN).map(key => read(key, k)));
    el.textContent = q.done ? q.name : `Next: ${q.next.name}`;
  }

  // When something gets done, a line at the top says so and opens the journal. Several at once come from a link or another
  // phone, not from playing, so those are only taken note of.
  let banner = null, before = null, timer = 0;
  const finished = () => { const k = known(); return new Map([...Object.keys(MAIN).flatMap(key => { const q = read(key, k); return [...q.steps.filter(s => s.done).map(s => [key + s.name, s.name]), ...(q.done ? [[key, q.name]] : [])]; }), ...SIDE.filter(x => { const [have, all] = x.of(k); return have >= all; }).map(x => ['side' + x.name, x.name])]); };
  function look() {
    if (document.querySelector('.race-card')) { timer = setTimeout(look, 500); return; }   // it would cover the results
    const now = finished(), fresh = [...now].filter(([key]) => !before.has(key));
    now.forEach((name, key) => before.set(key, name));   // points go up and down: each thing is only said once
    drawWelcome();
    if (!fresh.length || fresh.length > 2 || screen) return;
    banner?.remove();
    const line = banner = make('button', { type: 'button', className: 'journal-banner' }, tick(true), make('span', {}, make('small', { textContent: 'Done' }), make('strong', { textContent: fresh.at(-1)[1] })), make('em', { textContent: 'Journal' }));
    line.addEventListener('click', open);
    (document.querySelector('dialog[open]') || document.body).append(line);
    setTimeout(() => line.remove(), 6000);
  }
  before = finished();
  drawWelcome();
  addEventListener('pokemon-saved', () => { clearTimeout(timer); timer = setTimeout(look, 500); });
  return { open, close, button: bookButton };
})();
