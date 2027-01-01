/* Story: the menu for choosing a training. One page with a tab for each skill, what the skill does for you, and a picture of every game. */
(() => {
  const S = PokemonStory, M = PokemonMinis, { make, button, art } = M;
  const ICONS = {
    ka: ['............', '......###...', '.....####...', '....####....', '...#####....', '..########..', '......####..', '......###...', '.....###....', '.....##.....', '....##......', '............'],
    ki: ['............', '...######...', '..########..', '..########..', '..########..', '..########..', '...######...', '....####....', '............', '....####....', '.....##.....', '............'],
    ks: ['............', '............', '.##......##.', '.##......##.', '###......###', '############', '############', '###......###', '.##......##.', '.##......##.', '............', '............'],
    kf: ['............', '...######...', '..#......#..', '.#...##...#.', '.#..####..#.', '.#.######.#.', '.#..####..#.', '.#...##...#.', '..#......#..', '...######...', '............', '............'],
    kh: ['............', '............', '..########..', '.##########.', '############', '#..##..##..#', '############', '.##########.', '..########..', '....####....', '............', '............']
  };
  const LOOK = { ka: ['#2f9a58', 'Makes you faster'], ki: ['#3f78d0', 'Easier locks and stronger moves'], ks: ['#d8483a', 'More hearts and harder punches'], kf: ['#8a5ad0', 'Attack more often'], kh: ['#4a5580', 'Harder to spot'] };
  const HOW = { hurdles: 'Jump the fences, duck the bars', swim: 'Find the parts for a power station', vines: 'Swing from vine to vine', ropes: 'Pick a path across the logs', fire: 'Get past the flames', tiles: 'Put the picture together', cars: 'Get the red car out', pads: 'Time your hits', arm: 'Time your push', lift: 'Keep the bar level', boards: 'Hit at full power', breath: 'Follow your breath', sneak: 'Get past the guards' };
  const picture = rows => `<svg viewBox="0 0 12 12" aria-hidden="true"><path d="${rows.flatMap((row, y) => [...row.matchAll(/#+/g)].map(m => `M${m.index} ${y}h${m[0].length}v1h-${m[0].length}z`)).join('')}"/></svg>`, GRADES = ['', 'D', 'C', 'B', 'A'], TINT = ['', '#c87830', '#c0a020', '#3f88e0', '#30b060'];
  S.trainIcon = key => picture(ICONS[key]);
  // list: every skill with its games. pick(key, what) plays one, done() closes the page.
  S.trainMenu = (g, { list, at = 'ka', left, pick, done, finish, look, price, trained = () => true, todo = () => null }) => {
    const page = make('div', { className: 'train-page' }), tabs = make('div', { className: 'train-tabs' }), body = make('div', { className: 'train-body' }), close = button('Back', 'small-button quiet', () => { page.remove(); done(); }); page.setAttribute('role', 'dialog'); page.setAttribute('aria-label', 'Training');
    let touched = Object.keys(list).some(trained); const foot = make('div', { className: 'train-foot' }), tip = make('p', { className: 'train-tip', textContent: 'Tap a skill to train it' });
    const draw = key => {
      look?.(key); const T = list[key], n = g.num(key), [color, note] = LOOK[key]; page.style.setProperty('--c', color);
      tabs.replaceChildren(...Object.keys(list).map(k => { const b = make('button', { type: 'button', className: 'train-tab' }); b.style.setProperty('--c', LOOK[k][0]); b.innerHTML = picture(ICONS[k]); b.append(make('span', { textContent: list[k].name }), make('small', { textContent: g.num(k) })); b.setAttribute('aria-pressed', k === key); b.classList.toggle('done', trained(k)); b.classList.toggle('nudge', !touched && k !== key); if (trained(k)) b.setAttribute('aria-label', `${list[k].name}, trained`); b.addEventListener('click', () => { M.sound('tap'); touched = true; draw(k); }); return b; })); tip.hidden = touched;
      const bar = make('div', { className: 'train-pips' }, ...Array.from({ length: 9 }, (_, i) => make('i', { className: i < n ? 'on' : '' }))); bar.setAttribute('aria-label', `${n} of 9`);
      body.replaceChildren(
        make('div', { className: 'train-skill' }, art(g.hero), make('div', {}, make('strong', { textContent: T.name }), make('p', { textContent: note }), bar)),
        make('div', { className: 'train-cards' }, ...T.list.map(([what, name], i) => {
          const best = g.num('gr' + what), b = make('button', { type: 'button', className: 'train-card' }), pic = make('span', { className: 'train-pic' }), [title, who] = name.split(', '); b.style.setProperty('--n', i); pic.style.backgroundImage = `url(art/train/${what}.webp)`;
          if (S.trainings[what] || what === 'vines') pic.append(make('span', { className: 'train-me' }, art(g.hero)));
          if (best) { const m = make('b', { className: 'train-grade', textContent: GRADES[best] }); m.style.background = TINT[best]; pic.append(m); }
          b.append(pic, make('strong', { textContent: title }), make('small', { textContent: S.how[what]?.line || HOW[what] }), ...(who ? [make('small', { className: 'with', textContent: who[0].toUpperCase() + who.slice(1) })] : []), make('span', { className: 'train-gain', textContent: n > 8 ? 'Full' : left ? `Up to +${Math.min(4, 9 - n)}` : 'Points only' }), ...(price?.(what) ? [make('span', { className: 'train-gain cost', textContent: price(what) })] : [])); b.addEventListener('click', () => { M.sound('good'); page.remove(); pick(key, what); }); return b;
        })),
        make('p', { className: 'train-note', textContent: 'A gives +4, B +3, C +2, D +1' }));
      const other = todo() && Object.keys(list).find(k => k !== key && !trained(k));
      foot.replaceChildren(make('span', {}, todo() ? make('b', { textContent: 'Train each skill once' }) : '', make('small', { textContent: left ? `Training left: ${left}` : 'Training finished' })), ...(todo() ? other ? [button(`Next: ${list[other].name}`, 'small-button', () => { M.sound('tap'); touched = true; draw(other); })] : [] : [left ? button('Finish early', 'small-button quiet', () => { page.remove(); finish(); }) : button('Go on', 'main-button', () => { page.remove(); finish(); })]));
      body.scrollTop = 0;
    };
    page.append(make('div', { className: 'train-head' }, make('h2', { textContent: 'Choose a training' }), close), tabs, tip, body, foot); draw(at); g.layer.append(page); page.querySelector('.train-card')?.focus({ preventScroll: true }); return page;
  };
})();
