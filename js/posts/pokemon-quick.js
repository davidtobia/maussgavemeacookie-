/* The quick games: Memory, Higher or Lower and Guess Who. */
(() => {
  const M = PokemonMinis, { make, button, dialog, toast, nameOf, any, mix, art } = M, { TYPES, COLOR_NAMES, colorOf } = PokemonStore;
  const row = id => POKEMON[id - 1], wait = ms => new Promise(done => setTimeout(done, ms));
  const feet = dm => { const n = Math.round(dm * 3.93701); return `${Math.floor(n / 12)}\u2032 ${n % 12}\u2033`; }, pounds = hg => { const n = hg * .220462; return `${n < 10 ? n.toFixed(1) : Math.round(n).toLocaleString('en-US')} lb`; };

  /* ---------- Memory ---------- */
  M.add('memory', {
    name: 'Memory', need: 8, color: '#3f9a5a', how: 'Turn over two cards at a time. Find every pair.', best: n => n ? `Best: ${n}% right` : '',
    icon: ['............', '#####..#####', '#...#..#####', '#.#.#..#####', '#...#..#####', '#####..#####', '............', '#####..#####', '#####..#...#', '#####..#.#.#', '#####..#...#', '#####..#####'],
    start({ root, deck, quit, head }) {
      const sizes = [6, 8, 12].filter(n => n <= deck.who.length);
      let pairs = sizes.at(-1), live = true;
      const status = make('p', { className: 'mini-status' });
      status.setAttribute('role', 'status');
      const size = make('div', { className: 'switch pairs', role: 'group' }, ...sizes.map(n => { const b = button(`${n} pairs`, '', () => { pairs = n; deal(); }); b.dataset.n = n; return b; }));
      size.style.gridTemplateColumns = `repeat(${sizes.length}, 1fr)`;
      const board = make('div', { className: 'memory' });
      root.replaceChildren(size, status, board);
      let round = 0;
      function fit() {
        const W = board.clientWidth, H = board.clientHeight, n = pairs * 2;
        let best = [0, 4];
        for (let cols = 3; cols <= 8; cols++) { const rows = Math.ceil(n / cols), w = Math.min((W - (cols - 1) * 6) / cols, ((H - (rows - 1) * 6) / rows) / 1.3, 150); if (w > best[0]) best = [w, cols]; }
        board.style.setProperty('--cw', Math.floor(best[0]) + 'px');
        board.style.setProperty('--cols', best[1]);
      }
      function deal() {
        const mine = ++round, who = mix(deck.who).slice(0, pairs);
        let open = [], found = 0, tries = 0, busy = false;
        const say = () => { status.textContent = `${found} of ${pairs} pairs, ${tries} ${tries === 1 ? 'try' : 'tries'}`; };
        [...size.children].forEach(b => b.setAttribute('aria-pressed', +b.dataset.n === pairs));
        board.replaceChildren(...mix([...who, ...who]).map((id, i) => {
          const b = make('button', { type: 'button', className: 'flip' }, make('span', { className: 'flip-in' }, make('span', { className: 'back' }), make('span', { className: 'front' }, art(id), make('small', { textContent: nameOf(id) }))));
          b.setAttribute('aria-label', `Card ${i + 1}`);
          b.addEventListener('click', async () => {
            if (busy || b.classList.contains('up') || mine !== round) return;
            b.classList.add('up');
            b.setAttribute('aria-label', nameOf(id));
            M.sound('flip');
            open.push([b, id]);
            if (open.length < 2) return;
            tries++;
            const [[x, p], [y, q]] = open;
            open = [];
            if (p === q) {
              found++;
              say();
              await wait(350);
              [x, y].forEach(el => el.classList.add('found'));
              M.sound('good');
              if (found === pairs && live && mine === round) { M.record('memory', true, Math.round(pairs / tries * 100)); await wait(500); M.sound('win'); if (live && mine === round) M.finish('You found them all', { faces: who, rows: [['Pairs', pairs], ['Tries', tries]], again: deal, done: quit }); }
              return;
            }
            say();
            busy = true;
            await wait(900);
            [x, y].forEach(el => { el.classList.remove('up'); el.setAttribute('aria-label', 'Face down'); });
            busy = false;
          });
          return b;
        }));
        say();
        fit();
      }
      const watch = new ResizeObserver(fit);
      watch.observe(board);
      head(button('Start over', 'small-button', deal));
      deal();
      return () => { live = false; round++; watch.disconnect(); };
    }
  });

  /* ---------- Higher or Lower ---------- */
  M.add('higher', {
    name: 'Higher or Lower', need: 8, color: '#c86018', how: 'Tap the one that\u2019s taller, heavier, faster or stronger. One mistake ends the game.', best: n => n ? `Best: ${n} in a row` : '',
    icon: ['...##.......', '..####......', '.######.....', '########....', '...##.......', '...##..##...', '...##..##...', '.......##...', '....########', '.....######.', '......####..', '.......##...'],
    start({ root, deck, quit, head }) {
      const ASK = [['Which one is taller?', id => row(id)[5], id => feet(row(id)[5])], ['Which one is heavier?', id => row(id)[6], id => pounds(row(id)[6])], ['Which one is faster?', id => POKEMON_STATS[id - 1][5], id => `Speed ${POKEMON_STATS[id - 1][5]}`],
        ['Which one has the stronger attack?', id => POKEMON_STATS[id - 1][1], id => `Attack ${POKEMON_STATS[id - 1][1]}`], ['Which one has the stronger defense?', id => POKEMON_STATS[id - 1][2], id => `Defense ${POKEMON_STATS[id - 1][2]}`]];
      let streak = 0, live = true, last = 0;
      const ask = make('h2', { className: 'ask' }), pair = make('div', { className: 'versus' }), status = make('p', { className: 'mini-status' });
      status.setAttribute('role', 'status');
      root.replaceChildren(status, ask, pair);
      function next(keep) {
        const best = M.play().stats.higher?.[2] || 0;
        status.textContent = `${streak} in a row${best ? `. Best: ${best}` : ''}`;
        let q, a, b;
        // Two that aren't equal, and not the same one twice running.
        for (let i = 0; i < 300; i++) { q = any(ASK); a = keep || any(deck.who); b = any(deck.who); if (a !== b && b !== last && q[1](a) !== q[1](b)) break; if (i > 200) keep = 0; }
        last = a;
        if (q[1](a) === q[1](b)) return toast('These are all the same. Add more to your deck.');
        ask.textContent = q[0];
        let done = false;
        pair.replaceChildren(...mix([a, b]).map(id => {
          const el = make('button', { type: 'button', className: 'contender' }, art(id), make('strong', { textContent: nameOf(id) }), make('span', { className: 'fact', textContent: '?' }));
          el.addEventListener('click', async () => {
            if (done) return;
            done = true;
            const right = q[1](id) === Math.max(q[1](a), q[1](b));
            [...pair.children].forEach(x => { const n = +x.dataset.id; x.querySelector('.fact').textContent = q[2](n); x.classList.add(q[1](n) === Math.max(q[1](a), q[1](b)) ? 'more' : 'less'); });
            M.sound(right ? 'good' : 'bad');
            if (right) streak++;
            await wait(right ? 1000 : 1500);
            if (!live) return;
            if (right) return next(b);
            const mine = streak;
            M.record('higher', mine >= 5, mine);
            streak = 0;
            M.finish(`${mine} in a row`, { rows: [['Best', M.play().stats.higher[2]]], again: () => next(), done: quit });
          });
          el.dataset.id = id;
          return el;
        }));
      }
      head(button('Start over', 'small-button', () => { streak = 0; next(); }));
      next();
      return () => { live = false; };
    }
  });

  /* ---------- Guess Who ---------- */
  const evolves = new Set(POKEMON.map(p => p[8]).filter(Boolean));
  // Everything that can be asked: [kind, question about theirs, question about yours, test].
  function questions(ids) {
    const list = [], add = (kind, rest, test) => { const n = ids.filter(test).length; if (n && n < ids.length) list.push([kind, `Is it ${rest}?`, `Is yours ${rest}?`, test]); };
    const own = (kind, a, b, test) => { const n = ids.filter(test).length; if (n && n < ids.length) list.push([kind, a, b, test]); };
    TYPES.forEach(([name], t) => add('Type', `${/^[AEIOU]/.test(name) ? 'an' : 'a'} ${name} type`, id => row(id)[3].includes(t)));
    own('Type', 'Does it have two types?', 'Does yours have two types?', id => row(id)[3].length > 1);
    COLOR_NAMES.forEach((name, c) => add('Color', `mostly ${name.toLowerCase()}`, id => colorOf(id) === c));
    [[5, '1\u2032 8\u2033 (0.5 m)'], [10, '3\u2032 3\u2033 (1 m)'], [15, '4\u2032 11\u2033 (1.5 m)'], [20, '6\u2032 7\u2033 (2 m)']].forEach(([dm, label]) => add('Size', `taller than ${label}`, id => row(id)[5] > dm));
    [[100, '22 lb (10 kg)'], [500, '110 lb (50 kg)'], [1000, '220 lb (100 kg)']].forEach(([hg, label]) => add('Size', `heavier than ${label}`, id => row(id)[6] > hg));
    for (let g = 1; g <= 9; g++) add('More', `from generation ${g}`, id => row(id)[1] === g);
    own('More', 'Can it evolve?', 'Can yours evolve?', id => evolves.has(id));
    own('More', 'Did it evolve from another?', 'Did yours evolve from another?', id => !!row(id)[8]);
    add('More', 'Legendary or Mythical', id => !!row(id)[7]);
    own('More', 'Does its name start with A to M?', 'Does the name of yours start with A to M?', id => nameOf(id)[0].toUpperCase() < 'N');
    return list;
  }
  M.add('guess', {
    name: 'Guess Who', need: 24, color: '#3f74cc', how: 'Pick one and keep it secret. Take turns asking yes or no questions. The first to name the other\u2019s wins.', best: n => n ? `Best: ${100 - n} questions` : '',
    icon: ['...######...', '..########..', '..##....##..', '........##..', '.......###..', '.....####...', '.....###....', '.....##.....', '............', '.....##.....', '.....##.....', '............'],
    start({ root, deck, quit, head }) {
      let live = true, round = 0, mine = 0, theirs = 0, board = [], down = new Set(), guesses = [], asked = 0, guessing = false;
      const grid = make('div', { className: 'who-grid' }), panel = make('div', { className: 'panel who-panel' });
      root.replaceChildren(grid, panel);
      const say = (text, ...rest) => panel.replaceChildren(make('div', { className: 'who-talk' }, ...(mine ? [make('div', { className: 'who-mine' }, art(mine), make('small', { textContent: 'Yours' }))] : []), make('p', { textContent: text })), ...rest);
      const buttons = (...list) => make('div', { className: 'row' }, ...list);
      function draw() {
        grid.replaceChildren(...board.map(id => {
          const b = make('button', { type: 'button', className: 'who' + (down.has(id) ? ' out' : '') }, art(id), make('small', { textContent: nameOf(id) }));
          b.addEventListener('click', () => tap(id));
          return b;
        }));
      }
      const up = () => board.filter(id => !down.has(id));
      function tap(id) {
        if (!mine) { mine = id; grid.classList.remove('picking'); M.sound('good'); return yours(); }
        if (guessing && !down.has(id)) {
          const d = dialog(`Guess ${nameOf(id)}?`, button('Guess', 'main-button', () => { d.close(); guess(id); }), button('Cancel', 'plain wide', () => d.close()));
        }
      }
      function yours(note = '') {
        guessing = false;
        grid.classList.remove('picking');
        say(`${note ? note + ' ' : ''}Your turn. ${up().length} left.`, buttons(button('Ask a question', 'small-button go', ask), button('Guess', 'small-button', () => { guessing = true; grid.classList.add('picking'); say('Tap the one you think it is.', buttons(button('Cancel', 'small-button quiet', () => yours()))); })));
      }
      function ask() {
        const list = questions(up()), kinds = [...new Set(list.map(q => q[0]))];
        if (!list.length) return toast('Only one is left. Guess it.');
        const picks = make('div', { className: 'questions' }), tabs = make('div', { className: 'chips' }, ...kinds.map(k => { const b = button(k, '', () => show(k)); b.dataset.kind = k; return b; }));
        const show = kind => { [...tabs.children].forEach(b => b.setAttribute('aria-pressed', b.dataset.kind === kind)); picks.replaceChildren(...list.filter(q => q[0] === kind).map(q => button(q[1], 'wide-button', () => { d.close(); answer(q); }))); };
        const d = dialog('Ask a question', tabs, picks, button('Cancel', 'plain wide', () => d.close()));
        d.classList.add('ask-box');
        show(kinds[0]);
      }
      async function answer(q) {
        const now = round, yes = q[3](theirs);
        asked++;
        up().forEach(id => { if (q[3](id) !== yes) down.add(id); });
        M.sound(yes ? 'good' : 'bad');
        [...grid.children].forEach((b, i) => b.classList.toggle('out', down.has(board[i])));
        say(`${q[1]} ${yes ? 'Yes.' : 'No.'} ${up().length} left.`);
        await wait(1700);
        if (live && now === round) turn();
      }
      function guess(id) {
        asked++;
        if (id === theirs) return over(true);
        down.add(id);
        draw();
        M.sound('bad');
        turn(`It isn\u2019t ${nameOf(id)}.`);
      }
      // The other player asks what splits theirs closest to in half, though not always the very best one.
      function turn(note = '') {
        guessing = false;
        grid.classList.remove('picking');
        if (guesses.length === 1 || guesses.length === 2 && Math.random() < .5) {
          const id = any(guesses);
          if (id === mine) return over(false);
          guesses = guesses.filter(x => x !== id);
          return yours(`They guessed ${nameOf(id)}.`);
        }
        const list = questions(guesses).sort((a, b) => Math.abs(guesses.filter(a[3]).length - guesses.length / 2) - Math.abs(guesses.filter(b[3]).length - guesses.length / 2)), q = list[Math.floor(Math.random() * Math.min(5, list.length))];
        if (!q) { const id = guesses[0]; if (id === mine) return over(false); guesses = guesses.slice(1); return yours(); }
        const reply = yes => {
          if (q[3](mine) !== yes) return toast('Look again.');
          guesses = guesses.filter(id => q[3](id) === yes);
          M.sound('tap');
          yours(`They have ${guesses.length} left.`);
        };
        say(`${note ? note + ' ' : ''}${q[2]}`, buttons(button('Yes', 'small-button play', () => reply(true)), button('No', 'small-button quiet', () => reply(false))));
      }
      function over(won) {
        M.record('guess', won, won ? Math.max(1, 100 - asked) : 0);
        M.sound(won ? 'win' : 'lose');
        say(won ? 'You got it.' : 'They got yours.');
        M.finish(won ? 'You won' : 'You lost', { faces: [theirs], rows: [['Theirs', nameOf(theirs)], ['Yours', nameOf(mine)], ['Questions', asked]], again: deal, done: quit });
      }
      function deal() {
        round++;
        board = mix(deck.who).slice(0, 24);
        down = new Set();
        guesses = [...board];
        theirs = any(board);
        mine = asked = 0;
        guessing = false;
        draw();
        grid.classList.add('picking');
        say('Tap one to be yours.', buttons(button('Pick for me', 'small-button', () => tap(any(board)))));
      }
      head(button('Start over', 'small-button', deal));
      deal();
      return () => { live = false; round++; };
    }
  });
})();
