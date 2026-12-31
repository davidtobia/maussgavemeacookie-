/* The progress screen, shared by the sorter and the game: generations finished, what was sorted, and stats. */
const PokemonProgress = (() => {
  const { labels, marks, REGIONS, TYPES, COLOR_NAMES, colorOf, make, button, icon } = PokemonStore;
  const all = POKEMON.map((_, i) => i + 1);
  const gen = id => POKEMON[id - 1][1];
  const number = n => n.toLocaleString('en-US');
  const inPacks = state => all.filter(id => state.by === 'gen' ? state.gens.includes(gen(id)) : POKEMON[id - 1][2].some(g => state.games.includes(g)));

  /* ---------- generations ---------- */
  const gens = state => REGIONS.map((region, i) => {
    const ids = all.filter(id => gen(id) === i + 1);
    return { n: i + 1, region, total: ids.length, done: ids.filter(id => marks(state)[id]).length };
  });
  function genRows(state, just, pick) {
    return gens(state).map(({ n, region, total, done }) => {
      const full = done === total, fill = make('span');
      fill.style.width = `${done / total * 100}%`;
      const b = make('button', { type: 'button', className: 'gen' + (full ? ' full' : '') + (n === just ? ' just' : '') },
        make('b', { textContent: full ? '\u2713' : '' }),
        make('span', { className: 'gen-name' }, make('strong', { textContent: `Generation ${n}` }), make('small', { textContent: region })),
        make('small', { className: 'gen-count', textContent: `${done} of ${total}` }),
        make('span', { className: 'gen-track' }, fill));
      b.addEventListener('click', () => pick(n));
      return b;
    });
  }

  /* ---------- stats ----------
     Every scale reads as good, middle and bad, so thumbs and tiers share one chart. */
  const SIDES = {
    thumbs: [['Thumbs up', ['up']], ['Neutral', ['meh']], ['Thumbs down', ['down']]],
    tiers: [['S and A', ['S', 'A']], ['B and C', ['B', 'C']], ['D and F', ['D', 'F']]]
  };
  const sides = state => SIDES[state.scale === 'tiers' ? 'tiers' : 'thumbs'];
  function stats(state, pool) {
    const ids = pool.filter(id => marks(state)[id]);
    const line = (name, has) => {
      const mine = ids.filter(has), counts = sides(state).map(([, keys]) => mine.filter(id => keys.includes(marks(state)[id])).length);
      return { name, total: mine.length, counts, share: counts.map(n => mine.length ? Math.round(n / mine.length * 100) : 0) };
    };
    const ranked = lines => lines.filter(l => l.total).sort((a, b) => b.counts[0] / b.total - a.counts[0] / a.total || a.counts[2] / a.total - b.counts[2] / b.total || b.total - a.total);
    return [
      ['', [line('Everyone', () => true), line('Legendary and Mythical', id => POKEMON[id - 1][7] > 0)].filter(l => l.total)],
      ['By type', ranked(TYPES.map(([t], i) => line(t, id => POKEMON[id - 1][3].includes(i))))],
      ['By generation', ranked(REGIONS.map((_, i) => line(`Generation ${i + 1}`, id => gen(id) === i + 1)))],
      ['By color', ranked(COLOR_NAMES.map((c, i) => line(c, id => colorOf(id) === i)))]
    ].filter(([title, lines]) => lines.length > (title === 'By generation' ? 1 : 0));
  }
  function statRows(state, pool) {
    const groups = stats(state, pool);
    if (!groups.length) return [make('p', { textContent: 'Nothing sorted yet.' })];
    const names = sides(state).map(([name]) => name);
    const key = make('p', { className: 'stat-key' }, ...names.map(name => make('span', {}, make('i'), name)));
    return [key, ...groups.map(([title, lines]) => make('section', {}, ...(title ? [make('h3', { textContent: title })] : []),
      ...lines.map(l => {
        const says = `${l.name}: ${l.counts.map((n, i) => `${n} ${names[i]}`).join(', ')}`;
        const bar = make('span', { className: 'stat-bar' }, ...l.counts.map((n, i) => { const s = make('span', { className: 'side' + i }); s.style.flexGrow = n; s.hidden = !n; return s; }));
        const row = make('div', { className: 'stat', title: says }, make('span', { className: 'stat-name', textContent: l.name }, make('small', { textContent: `${l.total} sorted` })),
          make('span', { className: 'stat-share', textContent: l.share[0] + '%' }), bar, make('span', { className: 'stat-share', textContent: l.share[2] + '%' }));
        row.setAttribute('role', 'img');
        row.setAttribute('aria-label', says);
        return row;
      })))];
  }

  /* ---------- the screen ---------- */
  const TABS = [['gens', 'Generations'], ['sorted', 'Sorted'], ['stats', 'Stats']];
  let screen = null;
  // tab: which part to start on. just: a generation finished a moment ago. pick(n): go to a generation.
  function open({ tab = 'sorted', just = 0, pick, main }) {
    const state = PokemonStore.load(), pool = inPacks(state), done = pool.filter(id => marks(state)[id]).length;
    const pack = PokemonStore.packName(state), count = `${number(done)} of ${number(pool.length)}`;
    const title = make('h2'), panel = make('div', { className: 'progress-panel' });
    const d = screen = make('dialog', { className: 'progress-screen' });
    d.setAttribute('aria-label', 'See progress');
    const go = n => { d.close(); pick(n); };
    const save = button('Save picture', 'wide-button', () => {});
    PokemonPicture.button(save, () => done > 0 && (tab === 'stats' ? [PokemonPicture.stats(pack, count, sides(state).map(([name]) => name), stats(state, pool)), pack + ' stats']
      : [PokemonPicture.board(pack, count, Object.keys(labels(state)).map(mark => ({ mark, ids: pool.filter(id => marks(state)[id] === mark) }))), pack]));
    const tabs = make('div', { className: 'switch three' }, ...TABS.map(([value, label]) => {
      const b = button(label, '', () => { tab = value; draw(); });
      b.dataset.tab = value;
      return b;
    }));
    function draw() {
      [...tabs.children].forEach(b => b.setAttribute('aria-pressed', b.dataset.tab === tab));
      title.textContent = tab === 'gens' ? `${number(all.filter(id => marks(state)[id]).length)} of ${number(all.length)}` : pack ? `${pack}: ${count}` : 'Nothing sorted yet.';
      panel.replaceChildren(...(tab === 'gens' ? genRows(state, just, go) : tab === 'stats' ? statRows(state, pool) : PokemonPicture.rows(state, pool)));
      save.hidden = tab === 'gens' || !done;
      just = 0;
      d.scrollTop = 0;
    }
    // The next generation with someone left to sort, offered once these packs are finished.
    const from = state.by === 'gen' ? Math.max(0, ...state.gens) : 0, left = gens(state);
    const next = pool.length && done === pool.length && REGIONS.map((_, i) => (from + i) % 9 + 1).find(n => left[n - 1].done < left[n - 1].total);
    d.append(tabs, title, panel, save, ...(next ? [button(main, 'wide-button', () => d.close()), button(`Next: Generation ${next}`, 'main-button', () => go(next))]
      : [button(main, 'main-button', () => d.close())]));
    d.addEventListener('click', e => {
      const r = d.getBoundingClientRect();
      if (e.target === d && e.detail && (e.clientY < r.top || e.clientY > r.bottom || e.clientX < r.left || e.clientX > r.right)) d.close();
    });
    d.addEventListener('close', () => { d.remove(); screen = null; });
    document.body.append(d);
    draw();
    d.showModal();
    return d;
  }
  return { open, close: () => screen?.close() };
})();
