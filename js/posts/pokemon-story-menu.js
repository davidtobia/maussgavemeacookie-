/* Story: the one button that stays on the screen while it's played, and everything behind it. The story stops while it's open. */
(() => {
  const S = PokemonStory, M = PokemonMinis, { make, button, dialog, art, nameOf, toast } = M;
  const ICONS = {
    save: ['............', '.##########.', '.##.####.##.', '.##.####.##.', '.##.####.##.', '.##########.', '.##########.', '.##......##.', '.##......##.', '.##......##.', '.##########.', '............'],
    who: ['............', '...######...', '..########..', '.##########.', '.####..####.', '.###....###.', '.....##.....', '.###....###.', '.####..####.', '..########..', '...######...', '............'],
    deck: ['............', '...#######..', '...#######..', '.#.#######..', '.#.#######..', '.#.#######..', '.#.#######..', '.#.#######..', '.#.#######..', '.#..........', '.#######....', '............'],
    points: ['.....##.....', '.....##.....', '....####....', '....####....', '############', '.##########.', '..########..', '...######...', '..########..', '..###..###..', '.##......##.', '............'],
    music: ['............', '....#######.', '....#######.', '....##...##.', '....##...##.', '....##...##.', '....##...##.', '..####.####.', '.#####.####.', '.#####.###..', '..###.......', '............'],
    jump: ['............', '.##.#######.', '.##.#######.', '............', '.##.#######.', '.##.#######.', '............', '.##.#######.', '.##.#######.', '............', '.##.#######.', '............'],
    skip: ['............', '.#....#...#.', '.##...##..#.', '.###..###.#.', '.####.#####.', '.##########.', '.##########.', '.####.#####.', '.###..###.#.', '.##...##..#.', '.#....#...#.', '............'],
    chapters: ['............', '.####..####.', '.#####.####.', '.#####.####.', '.#####.####.', '.#####.####.', '.#####.####.', '.#####.####.', '.#####.####.', '.####..####.', '......#.....', '............']
  };
  const COLORS = { save: '#38a060', who: '#e04848', deck: '#3f78d0', points: '#e0a020', music: '#8a5ad0', jump: '#2c98b0', skip: '#d8702c', chapters: '#c0508c' };
  const WARM = ['#d84040', '#e878a0', '#8a5ad0', '#3f88d8', '#48a060', '#e8b020', '#a87040', '#98a8c0', '#7c8698', '#4c5270']; // behind whoever is being played, by their color
  let n = 0;
  const picture = rows => `<svg viewBox="0 0 12 12" aria-hidden="true"><path d="${rows.flatMap((row, y) => [...row.matchAll(/#+/g)].map(m => `M${m.index} ${y}h${m[0].length}v1h-${m[0].length}z`)).join('')}"/></svg>`;
  const press = id => () => document.getElementById(id).click(), due = () => document.getElementById('save').classList.contains('due');

  // The button. A dot on it means there's something new to save.
  S.menuButton = open => { const b = button('', 'story-open', open); b.setAttribute('aria-label', 'Menu'); b.innerHTML = '<i></i><i></i><i></i>'; b.classList.toggle('due', due()); return b; };

  // act: what the story does for the choices that change it.
  S.openMenu = (g, act) => {
    n = 0;
    const tile = (key, name, run, note) => { const b = make('button', { type: 'button', className: `menu-tile${key === 'save' && due() ? ' due' : ''}` }); b.innerHTML = picture(ICONS[key]); b.style.setProperty('--c', COLORS[key]); b.style.setProperty('--n', n++); b.append(make('span', { textContent: name }), ...(note ? [make('small', { textContent: note })] : [])); b.addEventListener('click', () => { M.sound('tap'); d.close(); run(); }); return b; };
    const link = (name, run) => button(name, 'plain', () => { d.close(); run(); }), dock = PokemonDock.make('story');
    const who = make('div', { className: 'menu-who' }, art(g.hero), make('div', {}, make('strong', { textContent: nameOf(g.hero) }), make('small', { textContent: `\u00a5${g.story.money.toLocaleString('en-US')}` })), button('Continue', 'main-button', () => d.close()));
    who.style.setProperty('--who', WARM[PokemonStore.colorOf(g.hero)]);
    const d = dialog('Menu', who,
      make('div', { className: 'menu-tiles' }, tile('save', 'Save', press('save')), tile('who', 'Change Pok\u00e9mon', () => choose(g, act.hero)), tile('deck', 'Edit deck', act.deck), tile('points', 'Points', () => g.shop(), g.num('pnt').toLocaleString('en-US')), tile('jump', 'Jump to', act.jump), tile('skip', 'Skip this part', act.skip), tile('music', 'Music', PokemonMusic.open), tile('chapters', 'Chapters', act.chapters)),
      make('div', { className: 'menu-more' }, link('Write the dialogue', act.words), link('Create graphic', press('create-graphic')), link('Settings', press('settings'))),
      make('h3', { textContent: 'Go to' }), dock);
    d.classList.add('story-pause');
    return d;
  };

  // Play as someone else from the deck.
  function choose(g, done) {
    const d = dialog('Change Pok\u00e9mon', make('div', { className: 'race-pick' }, ...g.deck.who.map(id => { const b = make('button', { type: 'button', className: 'who' }, art(id), make('small', { textContent: nameOf(id) })); b.setAttribute('aria-pressed', id === g.hero); b.addEventListener('click', () => { d.close(); M.sound('good'); if (id !== g.hero) done(id); }); return b; })), button('Cancel', 'plain wide', () => d.close()));
    d.classList.add('story-pause');
  }
})();
