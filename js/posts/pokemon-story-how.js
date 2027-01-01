/* Story: how to play, shown over a training before it starts. The game stands still behind it until Start.
   Each game says what to do and which movements it uses: S.how.swim = { goal: '...', rows: [[movement, text, keys, text with keys]] }.
   Movements: hold, slide, sides, up, down, tap, pull, or ['button', 'Name', '#color'] for a round button, or a picture made with a canvas. */
(() => {
  const S = PokemonStory, M = PokemonMinis, { make } = M, how = S.how = {};
  const HAND = '<svg viewBox="0 0 40 48" aria-hidden="true"><path d="M13 27V8a4 4 0 0 1 8 0v12l10 2.6a5 5 0 0 1 3.7 5.7L33 39a7 7 0 0 1-7 6h-7a9 9 0 0 1-7.400-3.900L4.600 31.500a3.600 3.600 0 0 1 5.600-4.500z" fill="#fff" stroke="#1c2440" stroke-width="2.600" stroke-linejoin="round"/></svg>';
  how.play = { // the ones that stay as they were
    ropes: { goal: 'Cross the logs. Harder paths have more coins.', score: [['Reach the end', 50], ['Hits', 20, '\u22124 each'], ['Coins', 20, '+1 each'], ['Enemies', 10, '+1 each']], rows: [['sides', 'Slide to move', '← →', 'Move'], ['up', 'Swipe up to jump', '↑', 'Jump'], ['tap', 'Tap to hit enemies and bags', 'X', 'Hit enemies and bags'], [['button', 'Dash', '#3f78d0'], 'Run faster', 'Shift', 'Run faster'], [['button', 'Stop', '#d8483a'], 'Hold to stop', '↓', 'Stop']] },
    tiles: { goal: 'Put the picture together.', score: [['Finish', 60], ['Time', 40, 'Under 0:50']], rows: [['tap', 'Tap a piece to slide it', 'Click', 'Slide a piece']] },
    cars: { goal: 'Get the red car out.', score: [['Finish', 50], ['Moves', 30, 'Use few'], ['Time', 20, 'Under 1:15']], rows: [['slide', 'Drag cars out of the way', 'Drag', 'Move cars out of the way']] },
    pads: { goal: 'Hit the pads as the ring closes.', score: [['Finish', 30], ['Timing', 70]], rows: [['tap', 'Tap a pad when the ring closes', 'Click', 'Hit a pad when the ring closes']] },
    arm: { goal: 'Push the other arm down.', score: [['Finish', 30], ['Win', 40], ['Speed', 30, 'Be quick']], rows: [['hold', 'Hold to push up', 'Click', 'Hold to push up']] },
    lift: { goal: 'Keep the bar level until time runs out.', score: [['Finish', 30], ['Time held', 45], ['Steady', 25, 'Stay level']], rows: [['sides', 'Hold left or right', 'Click', 'Hold left or right']] },
    boards: { goal: 'Break all 9 boards.', score: [['Finish', 30], ['Boards', 45, '+5 each'], ['Power', 15, 'Hit near the top'], ['Misses', 10, '\u22123 each']], rows: [['tap', 'Tap when the bar is at the top', 'Click', 'Hit when the bar is at the top']] },
    breath: { goal: 'Breathe with the ring.', score: [['Finish', 30], ['On the ring', 70]], rows: [['hold', 'Hold to breathe in', 'Click', 'Hold to breathe in']] }
  };
  // What a game gives points for, before it: S.how.swim.score = [[name, most points, note]]. And what it gave, after it:
  // S.tally([[name, detail, points, most points]]) keeps it for the results and gives back the total.
  S.tally = parts => { const list = parts.map(([name, detail, n, most]) => [name, detail, Math.round(Math.max(0, Math.min(most, n))), most]); (S.course.now ||= {}).parts = list; return list.reduce((sum, p) => sum + p[2], 0); };
  const keyed = () => matchMedia('(hover: hover) and (pointer: fine)').matches;
  const tile = kind => { if (Array.isArray(kind)) { const t = make('span', { className: 'how-tile button' }), b = make('b', { textContent: kind[1] }); b.style.setProperty('--c', kind[2]); t.append(b); return t; } if (kind instanceof Node) return make('span', { className: 'how-tile art' }, kind); const t = make('span', { className: `how-tile ${kind}` }); t.innerHTML = `<i></i>${HAND}`; return t; };
  S.howTo = (g, kind, title) => {
    const o = how[kind] || how.play[kind]; if (!o) return Promise.resolve();
    g.paused = true; const keys = keyed();
    return new Promise(done => {
      const start = make('button', { type: 'button', className: 'main-button', textContent: 'Start' }), page = make('div', { className: 'how-page' }, make('div', { className: 'how-card', role: 'dialog' }, make('h2', { textContent: title }), make('p', { textContent: o.goal }), make('ul', { className: o.rows.length > 3 ? 'many' : '' }, ...o.rows.map(([move, text, key, say]) => make('li', {}, keys && key ? make('span', { className: 'how-tile keys' }, make('kbd', { textContent: key })) : tile(typeof move === 'function' ? move(g) : move), make('span', { textContent: keys && say || text })))), ...(o.score ? [make('h3', { textContent: 'Score' }), make('ul', { className: 'how-score' }, ...o.score.map(([name, most, note]) => make('li', {}, make('b', { textContent: most }), make('span', { textContent: name }), ...(note ? [make('small', { textContent: note })] : []))))] : []), start));
      const go = () => { if (!page.isConnected) return; removeEventListener('keydown', enter, true); page.remove(); g.paused = false; M.sound('good'); done(); }, enter = e => { if (!page.isConnected) return removeEventListener('keydown', enter, true); if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); go(); } };
      start.addEventListener('click', go); addEventListener('keydown', enter, true); g.root.append(page); page.addEventListener('pointerdown', e => e.stopPropagation());
    });
  };
})();
