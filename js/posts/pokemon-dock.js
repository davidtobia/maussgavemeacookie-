/* The menu along the bottom: the same places, in the same order, on every page, on the Progress screen and in the journal. */
const PokemonDock = (() => {
  const ICONS = {
    game: ['............', '............', '..########..', '.##########.', '##.####.##.#', '#...###.####', '##.####.##.#', '############', '###.####.###', '##........##', '............', '............'],
    sorter: ['............', '.####..####.', '.####..####.', '.####..####.', '.####..####.', '............', '............', '.####..####.', '.####..####.', '.####..####.', '.####..####.', '............'],
    table: ['............', '############', '############', '............', '##.#########', '............', '##.#########', '............', '##.#########', '............', '##.#########', '............'],
    journal: ['............', '..#########.', '.##.#######.', '..#.##...##.', '.##.#######.', '..#.##...##.', '.##.#######.', '..#.##...##.', '.##.#######.', '..#########.', '............', '............'],
    out: ['.....##.....', '.....##.....', '...######...', '..##.##.##..', '.##########.', '.#.##.##.##.', '.##########.', '.##.##.##.#.', '..########..', '...##.###...', '....####....', '............'],
    minis: ['............', '.##########.', '.#.######.#.', '.##########.', '.####..####.', '.###....###.', '.###....###.', '.####..####.', '.##########.', '.#.######.#.', '.##########.', '............'],
    top: ['............', '..########..', '############', '#.########.#', '#.########.#', '############', '...######...', '....####....', '.....##.....', '.....##.....', '...######...', '...######...']
  };
  const ITEMS = [['game', 'Game', 'game.html#play'], ['sorter', 'Sorter', './#boxes'], ['table', 'Table', './#table'], ['journal', 'Journal', ''], ['top', 'Top fives', 'top.html'], ['out', 'Go out', 'out.html'], ['minis', 'Minis', 'minis.html']];
  const picture = rows => `<svg viewBox="0 0 12 12" aria-hidden="true"><path d="${rows.flatMap((row, y) => [...row.matchAll(/#+/g)].map(m => `M${m.index} ${y}h${m[0].length}v1h-${m[0].length}z`)).join('')}"/></svg>`;
  const docks = [];
  let here = '', go = () => false;
  // on: the place to show as open. Without it, the page's own.
  function make(on) {
    const nav = document.createElement('nav');
    nav.className = 'dock';
    nav.setAttribute('aria-label', 'Menu');
    nav.append(...ITEMS.map(([to, label, href]) => {
      const el = document.createElement(href ? 'a' : 'button');
      if (href) el.href = href; else el.type = 'button';
      el.dataset.to = to;
      if (to === 'journal') el.className = 'dock-journal';
      el.innerHTML = `${picture(ICONS[to])}<span>${label}</span>`;
      return el;
    }));
    nav.addEventListener('click', e => {
      const el = e.target.closest('[data-to]'), to = el?.dataset.to;
      if (!to || e.metaKey || e.ctrlKey || e.shiftKey) return;
      // The journal opens over the page. In the story it takes the place of the story's menu.
      if (to === 'journal') { if (on !== 'journal') { el.closest('dialog')?.close(); PokemonJournal.open(); } return; }
      if (!go(to) && to !== here) return;   // another page: the link takes it from here
      e.preventDefault();
      el.closest('dialog')?.close();
    });
    if (!on) docks.push(nav);
    draw(nav, on || here);
    return nav;
  }
  const draw = (nav, on) => [...nav.children].forEach(el => { if (el.dataset.to === on) el.setAttribute('aria-current', 'page'); else el.removeAttribute('aria-current'); });
  function mark(place) { here = place; docks.forEach(nav => draw(nav, here)); }
  // place: where this page is. switchTo(to): goes there without leaving the page, or returns false if it can't.
  function start(place, switchTo) {
    if (switchTo) go = switchTo;
    mark(place);
    document.getElementById('dock').replaceWith(make());
    document.body.classList.add('docked');
  }
  return { start, mark, make };
})();
