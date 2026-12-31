/* Story: how to play, shown over a training before it starts. The game stands still behind it until Start.
   Each game says what to do and which movements it uses: S.how.swim = { goal: '...', rows: [[movement, text, keys, text with keys]] }.
   Movements: hold, slide, sides, up, down, tap, pull, or ['button', 'Name', '#color'] for a round button, or a picture made with a canvas. */
(() => {
  const S = PokemonStory, M = PokemonMinis, { make } = M, how = S.how = {};
  const HAND = '<svg viewBox="0 0 40 48" aria-hidden="true"><path d="M13 27V8a4 4 0 0 1 8 0v12l10 2.6a5 5 0 0 1 3.7 5.7L33 39a7 7 0 0 1-7 6h-7a9 9 0 0 1-7.400-3.900L4.600 31.500a3.600 3.600 0 0 1 5.600-4.500z" fill="#fff" stroke="#1c2440" stroke-width="2.600" stroke-linejoin="round"/></svg>';
  how.play = { // the ones that stay as they were
    hurdles: { goal: 'Get to the gate. Jump the fences and duck under the bars.', rows: [['sides', 'Slide to move left and right', '← →', 'Move left and right'], ['up', 'Tap Jump to jump', 'Shift', 'Jump'], ['down', 'Slide down to duck', '↓', 'Duck']] },
    fire: { goal: 'Get to the gate without touching the flames.', rows: [['sides', 'Slide to move left and right', '← →', 'Move left and right'], ['up', 'Tap Jump to jump', 'Shift', 'Jump']] },
    sneak: { goal: 'Get to the gate. Stay out of the light.', rows: [['slide', 'Slide to move', '← ↑ ↓ →', 'Move']] },
    vines: { goal: 'Swing from vine to vine to the end.', rows: [['tap', 'Tap to let go of a vine', 'Click', 'Let go of a vine']] },
    ropes: { goal: 'Get to the end of the logs. Some paths are harder and have more coins.', rows: [['sides', 'Slide to move left and right', '← →', 'Move left and right'], ['up', 'Swipe up to jump the gaps', '↑', 'Jump the gaps'], ['tap', 'Tap enemies and bags to hit them', 'X', 'Hit enemies and bags'], [['button', 'Dash', '#3f78d0'], 'Run fast for a moment', 'Shift', 'Run fast for a moment'], [['button', 'Stop', '#d8483a'], 'Hold to stop', '↓', 'Stop']] },
    tiles: { goal: 'Put the picture together.', rows: [['tap', 'Tap a piece next to the gap to move it', 'Click', 'Move a piece next to the gap']] },
    cars: { goal: 'Get the red car out.', rows: [['slide', 'Drag the cars out of the way', 'Drag', 'Move the cars out of the way']] }
  };
  const keyed = () => matchMedia('(hover: hover) and (pointer: fine)').matches;
  const tile = kind => { if (Array.isArray(kind)) { const t = make('span', { className: 'how-tile button' }), b = make('b', { textContent: kind[1] }); b.style.setProperty('--c', kind[2]); t.append(b); return t; } if (kind instanceof Node) return make('span', { className: 'how-tile art' }, kind); const t = make('span', { className: `how-tile ${kind}` }); t.innerHTML = `<i></i>${HAND}`; return t; };
  S.howTo = (g, kind, title) => {
    const o = how[kind] || how.play[kind]; if (!o) return Promise.resolve();
    g.paused = true; const keys = keyed();
    return new Promise(done => {
      const start = make('button', { type: 'button', className: 'main-button', textContent: 'Start' }), page = make('div', { className: 'how-page' }, make('div', { className: 'how-card', role: 'dialog' }, make('h2', { textContent: title }), make('p', { textContent: o.goal }), make('ul', { className: o.rows.length > 3 ? 'many' : '' }, ...o.rows.map(([move, text, key, say]) => make('li', {}, keys && key ? make('span', { className: 'how-tile keys' }, make('kbd', { textContent: key })) : tile(typeof move === 'function' ? move(g) : move), make('span', { textContent: keys && say || text })))), start));
      const go = () => { if (!page.isConnected) return; removeEventListener('keydown', enter, true); page.remove(); g.paused = false; M.sound('good'); done(); }, enter = e => { if (!page.isConnected) return removeEventListener('keydown', enter, true); if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); go(); } };
      start.addEventListener('click', go); addEventListener('keydown', enter, true); g.root.append(page); page.addEventListener('pointerdown', e => e.stopPropagation());
    });
  };
})();
