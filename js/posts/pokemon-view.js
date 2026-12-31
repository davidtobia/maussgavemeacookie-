/* What a Share (View only) link opens: someone's sorting, top fives and stats, to look at only. */
(() => {
  const { make, marks, lookAt, listName } = PokemonStore;
  const $ = id => document.getElementById(id);
  let state, tab = location.search === '?compare' ? 'compare' : 'sorted';

  const sorted = () => POKEMON.map((_, i) => i + 1).filter(id => marks(state)[id] || state.groups.some(g => g.members.includes(id)));
  // The same rows as the progress screen, without anything to press.
  function rows() {
    const list = PokemonPicture.rows(state, sorted());
    list.forEach(row => {
      row.querySelector('[data-edit]')?.remove();
      row.querySelectorAll('i').forEach(face => { face.removeAttribute('tabindex'); face.removeAttribute('data-id'); face.setAttribute('role', 'img'); });
    });
    return list;
  }
  const tops = () => state.lists.filter(l => l.picks.length).map(l => make('section', {}, make('h2', { textContent: l.name || listName(l.key) }),
    make('ol', { className: 'view-top' }, ...l.picks.slice(0, l.size).map((id, i) => make('li', {}, make('b', { textContent: i + 1 }), make('img', { src: `art/${id}.webp`, alt: '', width: 56, height: 56 }), POKEMON[id - 1][0])))));
  function draw() {
    const n = Object.keys(marks(state)).length;
    $('title').textContent = `${n.toLocaleString('en-US')} sorted`;
    document.querySelectorAll('[data-tab]').forEach(b => b.setAttribute('aria-pressed', b.dataset.tab === tab));
    // Kept, so that the game and See progress can come back to this friend.
    if (tab === 'compare') { PokemonCompare.remember(location.hash); PokemonCount('compared'); }
    document.querySelectorAll('[data-scale]').forEach(b => b.setAttribute('aria-pressed', b.dataset.scale === state.scale));
    const shown = tab === 'sorted' ? rows() : tab === 'top' ? tops() : tab === 'compare' ? PokemonCompare.panel(state) : PokemonProgress.statRows(state, sorted());
    $('panel').replaceChildren(...(shown.length ? shown : [make('p', { textContent: 'Nothing here yet.' })]));
  }
  $('tabs').addEventListener('click', e => { tab = e.target.dataset.tab || tab; draw(); });
  $('scales').addEventListener('click', e => { state.scale = e.target.dataset.scale || state.scale; draw(); });

  async function load() {
    try { state = await lookAt(location.hash); }
    catch (e) {
      $('body').hidden = true;
      $('title').textContent = e.status === 404 || location.hash.startsWith('#p') ? 'Link not found' : 'Can\u2019t connect. Check your connection and reload.';
      return;
    }
    const some = key => Object.keys(state[key]).length > 0;
    $('scales').hidden = !(some('ratings') && some('tiers'));
    if (!some(state.scale === 'tiers' ? 'tiers' : 'ratings') && some(state.scale === 'tiers' ? 'ratings' : 'tiers')) state.scale = state.scale === 'tiers' ? 'thumbs' : 'tiers';
    if (!some('ratings') && !some('tiers') && state.lists.length && tab !== 'compare') tab = 'top';
    $('body').hidden = false;
    draw();
  }
  addEventListener('hashchange', load);
  addEventListener('pageshow', e => { if (e.persisted && state) draw(); });
  load();
})();
