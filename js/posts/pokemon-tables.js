/* The card games, played with a deck sorted into suits: Solitaire, Hearts and Crazy Eights. */
(() => {
  const M = PokemonMinis, { make, button, dialog, toast, nameOf, any, mix, art, suitOf, rankOf } = M;
  const wait = ms => new Promise(done => setTimeout(done, ms));
  const calm = matchMedia('(prefers-reduced-motion: reduce)');

  /* ---------- Solitaire ---------- */
  const red = n => suitOf(n) % 2 === 0;
  const SOL = 'pokemon-solitaire';
  M.add('solitaire', {
    name: 'Solitaire', need: 52, suits: true, color: '#2f7d57', how: ['Build each suit up from ace to king in the top right.', 'In the columns, cards go down by one and switch between red and black. Only a king can start an empty column.', 'Tap a card to send it where it fits, or drag it.'], best: () => '',
    icon: ['...#######..', '...#.....#..', '...#.....#..', '...#..#..#..', '.###.###.#..', '.#.#..#..#..', '.#.#.....#..', '.#.#######..', '.#......#...', '.#......#...', '.########...', '............'],
    start({ root, deck, quit, head }) {
      let s, undo = [], els = {}, live = true, won = false, moves = 0;
      const board = make('div', { className: 'felt' }), wells = make('div', { className: 'wells' });
      const deal = () => { const c = mix(Array.from({ length: 52 }, (_, i) => i)); return { stock: c.slice(28), waste: [], found: [[], [], [], []], tabs: Array.from({ length: 7 }, (_, i) => c.slice(i * (i + 1) / 2, i * (i + 1) / 2 + i + 1).map((n, j) => ({ n, up: j === i }))), draw: s?.draw || 1 }; };
      const sound = s => s && s.stock && s.tabs?.length === 7 && [...s.stock, ...s.waste, ...s.found.flat(), ...s.tabs.flat().map(c => c.n)].sort((a, b) => a - b).join() === Array.from({ length: 52 }, (_, i) => i).join();
      const keep = () => { try { localStorage.setItem(SOL, JSON.stringify({ s, moves })); } catch { /* not kept */ } };
      const text = () => JSON.stringify(s);

      /* Where everything goes. */
      let cw = 50, ch = 70, gap = 5, left = 5;
      const colX = i => left + i * (cw + gap);
      function fan(tab) {
        const room = board.clientHeight - topY() - ch - 6, down = tab.filter(c => !c.up).length, up = tab.length - 1 - down;
        const d = Math.min(ch * .13, 12), u = ch * .34;
        const need = Math.max(0, down) * d + Math.max(0, up) * u;
        return need > room ? [d * room / need, u * room / need] : [d, u];
      }
      const topY = () => ch + 16;
      const tabY = (tab, i) => { const [d, u] = fan(tab); let y = topY(); for (let j = 0; j < i; j++) y += tab[j].up ? u : d; return y; };
      function size() {
        const W = board.clientWidth, H = board.clientHeight;
        if (!W) return;
        gap = W < 500 ? 4 : 8;
        cw = Math.min((W - gap * 8) / 7, 96, H / 5.2);
        ch = cw * 1.42;
        left = (W - cw * 7 - gap * 6) / 2;
        board.style.setProperty('--cw', cw + 'px');
        wells.replaceChildren(...[0, 1, 2, 3].map(i => { const w = make('div', { className: 'well' }, M.suitMark(i)); w.style.transform = `translate(${colX(3 + i)}px, 6px)`; return w; }), ...[0].map(() => { const w = make('div', { className: 'well stock' }); w.style.transform = `translate(${colX(0)}px, 6px)`; w.addEventListener('click', turn); return w; }), ...s.tabs.map((_, i) => { const w = make('div', { className: 'well' }); w.style.transform = `translate(${colX(i)}px, ${topY()}px)`; return w; }));
        draw();
      }
      const wasteX = i => { const n = s.waste.length, shown = Math.min(3, n), k = i - (n - shown); return colX(1) + Math.max(0, k) * cw * .32; };
      function place(n, x, y, z, up) {
        const el = els[n];
        el.style.transform = `translate(${x}px, ${y}px)`;
        el.style.zIndex = z;
        el.classList.toggle('down', !up);
        el.at = [x, y];
      }
      function draw() {
        s.stock.forEach((n, i) => place(n, colX(0), 6, i, false));
        s.waste.forEach((n, i) => place(n, wasteX(i), 6, 100 + i, true));
        s.found.forEach((f, k) => f.forEach((n, i) => place(n, colX(3 + k), 6, 10 + i, true)));
        s.tabs.forEach((t, k) => t.forEach((c, i) => place(c.n, colX(k), tabY(t, i), 20 + i, c.up)));
        back.disabled = !undo.length;
        finishUp.hidden = won || !s.tabs.every(t => t.every(c => c.up)) || !s.tabs.some(t => t.length);
      }

      /* What can go where. A place is ['found', suit] or ['tab', column]. */
      const top = list => list[list.length - 1];
      const fitsFound = n => rankOf(n) === s.found[suitOf(n)].length;
      const fitsTab = (n, k) => { const c = top(s.tabs[k]); return c ? c.up && red(c.n) !== red(n) && rankOf(c.n) === rankOf(n) + 1 : rankOf(n) === 12; };
      function whereIs(n) {
        if (top(s.waste) === n) return { from: s.waste, run: [n] };
        for (const f of s.found) if (top(f) === n) return { from: f, run: [n] };
        for (const [k, t] of s.tabs.entries()) { const i = t.findIndex(c => c.n === n); if (i >= 0) return t[i].up ? { tab: k, i, run: t.slice(i).map(c => c.n) } : null; }
        return null;
      }
      function move(at, to) {
        undo.push(text());
        if (at.tab !== undefined) { const t = s.tabs[at.tab]; t.splice(at.i); if (t.length && !top(t).up) { top(t).up = true; } } else at.from.pop();
        if (to[0] === 'found') s.found[to[1]].push(at.run[0]); else s.tabs[to[1]].push(...at.run.map(n => ({ n, up: true })));
        moves++;
        M.sound('tap');
        at.run.forEach(n => { els[n].style.zIndex = 300; });
        keep();
        draw();
        if (s.found.every(f => f.length === 13)) win();
      }
      function choices(at) {
        const n = at.run[0], list = [];
        if (at.run.length === 1 && fitsFound(n) && !s.found.includes(at.from)) list.push(['found', suitOf(n)]);
        s.tabs.forEach((t, k) => { if (k !== at.tab && fitsTab(n, k) && !(rankOf(n) === 12 && at.tab !== undefined && !at.i)) list.push(['tab', k]); });
        return list;
      }
      function tap(n) {
        const at = whereIs(n);
        if (!at) return;
        const list = choices(at), to = list.find(t => t[0] === 'found') || list.find(t => s.tabs[t[1]].length) || list[0];
        if (to) return move(at, to);
        els[n].animate([0, -4, 4, -3, 0].map(x => ({ transform: `translate(${els[n].at[0] + x}px, ${els[n].at[1]}px)` })), 240);
      }
      function turn() {
        if (!s.stock.length && !s.waste.length) return;
        undo.push(text());
        if (s.stock.length) for (let i = 0; i < s.draw && s.stock.length; i++) s.waste.push(s.stock.pop());
        else { s.stock = s.waste.reverse(); s.waste = []; }
        M.sound('flip');
        keep();
        draw();
      }
      async function auto() {
        finishUp.hidden = true;
        while (live && !won) {
          const n = [top(s.waste), ...s.tabs.map(t => top(t)?.n)].find(n => n !== undefined && fitsFound(n));
          if (n === undefined) { if (s.stock.length || s.waste.length) { turn(); await wait(40); if (moves > 2000) return; moves++; continue; } return; }
          move(whereIs(n), ['found', suitOf(n)]);
          await wait(calm.matches ? 20 : 90);
        }
      }
      function win() {
        won = true;
        try { localStorage.removeItem(SOL); } catch { /* it wasn't kept */ }
        M.record('solitaire', true);
        M.sound('win');
        setTimeout(() => { if (live) M.finish('You won', { faces: [12, 25, 38, 51].map(n => deck.slots[n]), rows: [['Moves', moves]], again: () => start(), done: quit }); }, 600);
      }

      /* A tap sends a card by itself. Dragging takes it and whatever is on it. */
      let grab = null;
      board.addEventListener('pointerdown', e => {
        const el = e.target.closest('.pcard'), n = +el?.dataset.card;
        if (!el || won) return;
        grab = { n, x: e.clientX, y: e.clientY, id: e.pointerId, at: el.classList.contains('down') ? null : whereIs(n), moved: false };
        board.setPointerCapture(e.pointerId);
      });
      board.addEventListener('pointermove', e => {
        if (!grab || e.pointerId !== grab.id || !grab.at) return;
        const dx = e.clientX - grab.x, dy = e.clientY - grab.y;
        if (!grab.moved && Math.hypot(dx, dy) < 8) return;
        grab.moved = true;
        grab.at.run.forEach((n, i) => { const el = els[n]; el.classList.add('held'); el.style.zIndex = 400 + i; el.style.transform = `translate(${el.at[0] + dx}px, ${el.at[1] + dy}px)`; });
        grab.dx = dx;
        grab.dy = dy;
      });
      const drop = e => {
        if (!grab || e.pointerId !== grab.id) return;
        const g = grab;
        grab = null;
        if (!g.moved) { if (e.type === 'pointerup') { if (s.stock.includes(g.n)) turn(); else tap(g.n); } return; }
        g.at.run.forEach(n => els[n].classList.remove('held'));
        const [x, y] = els[g.n].at, cx = x + g.dx + cw / 2, cy = y + g.dy + ch * .3;
        const near = choices(g.at).map(to => { const tx = to[0] === 'found' ? colX(3 + to[1]) : colX(to[1]), high = to[0] === 'found'; return [Math.abs(tx + cw / 2 - cx) + (high ? Math.max(0, cy - ch * 1.3) : Math.max(0, topY() - cy - ch * .2)), to]; }).sort((a, b) => a[0] - b[0])[0];
        if (e.type === 'pointerup' && near && near[0] < cw * 1.05) move(g.at, near[1]); else draw();
      };
      board.addEventListener('pointerup', drop);
      board.addEventListener('pointercancel', drop);
      // With a keyboard, Enter clicks without a pointer.
      board.addEventListener('click', e => { if (e.detail) return; const n = +e.target.closest('.pcard')?.dataset.card; if (n >= 0) { if (s.stock.includes(n)) turn(); else tap(n); } });

      function start(from) {
        if (!won && moves > 0 && !from) M.record('solitaire', false);
        s = from?.s || deal();
        moves = from?.moves || 0;
        undo = [];
        won = false;
        keep();
        size();
      }
      const back = button('Undo', 'small-button', () => { if (!undo.length || won) return; s = JSON.parse(undo.pop()); keep(); draw(); }), finishUp = button('Finish', 'main-button finish-up', auto);
      const again = button('New', 'small-button', () => {
        const d = dialog('New game', button('Turn one card', 'main-button', () => { d.close(); s.draw = 1; start(); }), button('Turn three cards', 'wide-button', () => { d.close(); s.draw = 3; start(); }), button('Cancel', 'plain wide', () => d.close()));
      });
      head(back, again);
      for (let n = 0; n < 52; n++) { els[n] = M.card(n, deck.slots[n]); els[n].classList.add('down'); }
      board.append(wells, ...Object.values(els), finishUp);
      root.replaceChildren(board);
      let kept = null;
      try { kept = JSON.parse(localStorage.getItem(SOL)); } catch { /* none */ }
      start(sound(kept?.s) ? kept : null);
      const watch = new ResizeObserver(size);
      watch.observe(board);
      return () => { live = false; watch.disconnect(); };
    }
  });

  /* ---------- a table of players ---------- */
  // Someone's hand along the bottom, in as many rows as it takes for each card to be wide enough to tap.
  function drawHand(el, cards, deck, can, tap, picked = []) {
    const W = el.clientWidth - 12, short = innerHeight < 560;
    const cw = Math.min(W / 5.2, short ? 58 : 84), least = 30, rows = Math.max(1, Math.ceil(cards.length / Math.max(1, Math.floor((W - cw) / least) + 1)), cards.length > 7 && !short ? 2 : 1), per = Math.ceil(cards.length / rows);
    el.style.setProperty('--cw', cw + 'px');
    el.replaceChildren(...Array.from({ length: rows }, (_, r) => {
      const line = cards.slice(r * per, r * per + per), step = line.length > 1 ? Math.min(cw + 4, (W - cw) / (line.length - 1)) : 0;
      const row = make('div', { className: 'hand-row' + (r < rows - 1 ? ' behind' : '') });
      row.style.width = cw + step * (line.length - 1) + 'px';
      line.forEach((n, i) => {
        const c = M.card(n, deck.slots[n]);
        c.style.left = i * step + 'px';
        c.classList.toggle('cannot', !can(n));
        c.setAttribute('aria-pressed', picked.includes(n));
        c.addEventListener('click', () => tap(n, c));
        row.append(c);
      });
      return row;
    }));
  }
  const seat = (id, side) => { const el = make('div', { className: 'seat ' + side }, art(id), make('strong', { textContent: nameOf(id) }), make('small')); return el; };
  const bySuit = (a, b) => { const o = [1, 2, 0, 3]; return a > 51 || b > 51 ? a - b : o[suitOf(a)] - o[suitOf(b)] || (rankOf(a) || 13) - (rankOf(b) || 13); };

  /* ---------- Hearts ---------- */
  const high = n => rankOf(n) || 13;   // an ace is the highest
  const worth = n => suitOf(n) === 0 ? 1 : n === 50 ? 13 : 0;   // 50 is the queen of spades
  M.add('hearts', {
    name: 'Hearts', need: 52, suits: true, color: '#d23b3b', best: () => '',
    how: ['The lowest score wins. Each heart you take is a point, and the queen of spades is 13.', 'Everyone passes three cards, then the two of clubs starts. Play the same suit as the first card if you can. The highest card of that suit takes all four.', 'Hearts can\u2019t be played first until someone has thrown one away. If you take every heart and the queen of spades, everyone else gets 26. The game ends when someone reaches 50.'],
    icon: ['............', '..###..###..', '.##########.', '############', '############', '############', '.##########.', '..########..', '...######...', '....####....', '.....##.....', '............'],
    start({ root, deck, quit, head }) {
      let live = true, turnId = 0, hands, taken, scores, trick, lead, turn, broken, round, first, picked, busy;
      const rivals = mix(deck.who).slice(0, 3), seats = [null, seat(rivals[0], 'west'), seat(rivals[1], 'north'), seat(rivals[2], 'east')], names = ['You', ...rivals.map(nameOf)];
      const pile = make('div', { className: 'trick' }), hand = make('div', { className: 'hand' }), says = make('p', { className: 'table-says' }), table = make('div', { className: 'table' }, ...seats.slice(1), pile, says);
      says.setAttribute('role', 'status');
      root.replaceChildren(table, hand);
      const points = p => taken[p].reduce((a, n) => a + worth(n), 0);
      function show() {
        [1, 2, 3].forEach(p => { seats[p].lastChild.textContent = `${scores[p]}${points(p) ? ` + ${points(p)}` : ''}`; seats[p].classList.toggle('turn', turn === p); });
        drawHand(hand, hands[0], deck, n => picked ? true : turn === 0 && legal(0).includes(n), play, picked || []);
      }
      const say = text => { says.textContent = text; };
      function legal(p) {
        const h = hands[p], start = h.length === 13;
        if (!trick.length) { if (start) return h.filter(n => n === 14); const ok = h.filter(n => broken || suitOf(n)); return ok.length ? ok : h; }
        const same = h.filter(n => suitOf(n) === suitOf(trick[0][1]));
        if (same.length) return same;
        const safe = start ? h.filter(n => !worth(n)) : h;
        return safe.length ? safe : h;
      }
      const mine = () => `You have ${scores[0]}${points(0) ? ` + ${points(0)}` : ''}. `;
      function deal() {
        const c = mix(Array.from({ length: 52 }, (_, i) => i));
        hands = [0, 1, 2, 3].map(p => c.slice(p * 13, p * 13 + 13).sort(bySuit));
        taken = [[], [], [], []];
        trick = [];
        broken = false;
        turn = -1;
        pile.replaceChildren();
        const way = round % 4;   // left, right, across, then nobody passes
        if (way === 3) { picked = null; return begin(); }
        picked = [];
        say(`${mine()}Pick three cards to pass to ${names[[1, 3, 2][way]]}.`);
        show();
      }
      function pass() {
        const step = [1, 3, 2][round % 4], give = hands.map((h, p) => p ? passes(h) : picked);
        hands = hands.map((h, p) => [...h.filter(n => !give[p].includes(n)), ...give[(p - step + 4) % 4]].sort(bySuit));
        const got = give[(4 - step) % 4];
        picked = null;
        M.sound('flip');
        toast(`${names[(4 - step) % 4]} gave you ${got.map(n => M.titleOf(n).toLowerCase()).join(', ')}.`);
        begin();
      }
      // What the others pass: the high spades they can't protect, then high cards from short suits.
      function passes(h) {
        const spades = h.filter(n => suitOf(n) === 3).length;
        const bad = n => (suitOf(n) === 3 && high(n) >= 11 ? spades < 5 ? 60 : -10 : 0) + high(n) + (suitOf(n) === 0 ? 5 : 0) - h.filter(x => suitOf(x) === suitOf(n)).length * 1.3;
        return [...h].sort((a, b) => bad(b) - bad(a)).slice(0, 3);
      }
      function begin() { turn = lead = hands.findIndex(h => h.includes(14)); next(); }
      function next() {
        show();
        if (turn === 0) return say(`${mine()}Your turn.`);
        say('');
        const id = ++turnId;
        setTimeout(() => { if (live && id === turnId) put(turn, think(turn)); }, 480);
      }
      function think(p) {
        const ok = legal(p), low = [...ok].sort((a, b) => high(a) - high(b)), queenOut = [...taken.flat(), ...trick.map(t => t[1]), ...hands[p]].includes(50);
        if (ok.length === 1) return ok[0];
        if (!trick.length) { const safe = low.filter(n => n !== 50 && !(suitOf(n) === 3 && high(n) > 11 && !queenOut)); return (safe.length ? safe : low)[Math.random() < .2 && safe.length > 1 ? 1 : 0]; }
        const s = suitOf(trick[0][1]), best = Math.max(...trick.filter(t => suitOf(t[1]) === s).map(t => high(t[1]))), at = trick.reduce((a, t) => a + worth(t[1]), 0);
        if (suitOf(ok[0]) !== s) { if (ok.includes(50)) return 50; return [...ok].sort((a, b) => (worth(b) * 6 + high(b) + (suitOf(b) === 3 && high(b) > 11 && !queenOut ? 14 : 0)) - (worth(a) * 6 + high(a) + (suitOf(a) === 3 && high(a) > 11 && !queenOut ? 14 : 0)))[0]; }
        const under = low.filter(n => high(n) < best);
        if (ok.includes(50) && best > 11) return 50;
        if (under.length) return under.at(-1);
        const rest = low.filter(n => n !== 50), over = rest.length ? rest : low;
        return trick.length === 3 && !at ? over.at(-1) : over[0];
      }
      function play(n, el) {
        if (picked) {
          if (picked.includes(n)) picked = picked.filter(x => x !== n); else if (picked.length < 3) picked.push(n); else return;
          M.sound('tap');
          show();
          if (picked.length === 3) says.replaceChildren(button(`Pass these to ${names[[1, 3, 2][round % 4]]}`, 'small-button go', pass)); else say(`Pick ${3 - picked.length} more.`);
          return;
        }
        if (turn !== 0 || busy) return;
        if (!legal(0).includes(n)) {
          const why = trick.length ? hands[0].some(x => suitOf(x) === suitOf(trick[0][1])) ? `Play a ${M.SUITS[suitOf(trick[0][1])][0].toLowerCase().slice(0, -1)}.` : 'No points on the first turn.' : hands[0].length === 13 ? 'The two of clubs goes first.' : 'Hearts can\u2019t go first yet.';
          return say(why);
        }
        put(0, n);
      }
      async function put(p, n) {
        const id = ++turnId;
        busy = true;
        hands[p] = hands[p].filter(x => x !== n);
        trick.push([p, n]);
        if (suitOf(n) === 0) broken = true;
        const c = M.card(n, deck.slots[n], 'div');
        c.classList.add('from' + p);
        pile.append(c);
        M.sound('tap');
        turn = -1;
        show();
        if (trick.length < 4) { turn = (p + 1) % 4; busy = false; return next(); }
        await wait(1050);
        if (!live || id !== turnId) return;
        const s = suitOf(trick[0][1]), [won] = trick.filter(t => suitOf(t[1]) === s).sort((a, b) => high(b[1]) - high(a[1]))[0];
        taken[won].push(...trick.map(t => t[1]).filter(worth));
        [...pile.children].forEach(c => c.classList.add('to' + won));
        const cost = trick.reduce((a, t) => a + worth(t[1]), 0);
        if (cost) M.sound(won ? 'coin' : 'bad');
        await wait(330);
        if (!live || id !== turnId) return;
        pile.replaceChildren();
        trick = [];
        busy = false;
        turn = won;
        if (hands[0].length) return next();
        settle();
      }
      function settle() {
        const got = [0, 1, 2, 3].map(points), moon = got.indexOf(26);
        const add = moon >= 0 ? got.map((_, p) => p === moon ? 0 : 26) : got;
        scores = scores.map((n, p) => n + add[p]);
        turn = -1;
        round++;
        const over = Math.max(...scores) >= 50, order = [0, 1, 2, 3].sort((a, b) => scores[a] - scores[b]), rows = order.map(p => [names[p], `${scores[p]} (+${add[p]})`]);
        if (over) {
          const won = scores[0] === scores[order[0]];
          M.record('hearts', won);
          M.sound(won ? 'win' : 'lose');
          return M.finish(won ? 'You won' : `${names[order[0]]} won`, { rows, again: start, done: quit });
        }
        const d = dialog(moon >= 0 ? `${names[moon]} took every point` : 'Scores', make('dl', { className: 'end-rows' }, ...rows.map(([k, v]) => make('div', {}, make('dt', { textContent: k }), make('dd', { textContent: v })))), button('Next hand', 'main-button', () => d.close()));
        d.addEventListener('close', () => { if (live) deal(); });
      }
      function start() { scores = [0, 0, 0, 0]; round = 0; busy = false; turnId++; deal(); }
      head(button('New', 'small-button', () => { const d = dialog('Start a new game?', button('New game', 'main-button', () => { d.close(); start(); }), button('Cancel', 'plain wide', () => d.close())); }));
      start();
      const watch = new ResizeObserver(() => show());
      watch.observe(hand.parentNode);
      return () => { live = false; turnId++; watch.disconnect(); };
    }
  });

  /* ---------- Crazy Eights ---------- */
  M.add('eights', {
    name: 'Crazy Eights', need: 52, suits: true, color: '#8453b8', best: () => '',
    how: ['Be the first to play all your cards.', 'Match the suit or the number of the card in the middle. An eight can be played on anything, and whoever plays it picks the next suit. Jokers do the same if your deck has them.', 'If nothing fits, draw a card.'],
    icon: ['............', '...######...', '..##....##..', '..##....##..', '..##....##..', '...######...', '..##....##..', '..##....##..', '..##....##..', '..##....##..', '...######...', '............'],
    start({ root, deck, quit, head }) {
      let live = true, turnId = 0, hands, stock, top, suit, turn, drew;
      const rivals = mix(deck.who).slice(0, 3), names = ['You', ...rivals.map(nameOf)], seats = [null, seat(rivals[0], 'west'), seat(rivals[1], 'north'), seat(rivals[2], 'east')];
      const middle = make('div', { className: 'middle' }), hand = make('div', { className: 'hand' }), says = make('p', { className: 'table-says' }), table = make('div', { className: 'table' }, ...seats.slice(1), middle, says);
      says.setAttribute('role', 'status');
      root.replaceChildren(table, hand);
      const wild = n => n > 51 || rankOf(n) === 7, fits = n => wild(n) || suitOf(n) === suit || top < 52 && rankOf(n) === rankOf(top);
      const say = text => { says.textContent = text; };
      function show() {
        [1, 2, 3].forEach(p => { seats[p].lastChild.textContent = `${hands[p].length} ${hands[p].length === 1 ? 'card' : 'cards'}`; seats[p].classList.toggle('turn', turn === p); });
        const pack = M.card(0, 0), face = M.card(top, deck.slots[top], 'div');
        pack.setAttribute('aria-label', 'Draw a card');
        pack.addEventListener('click', drawOne);
        pack.classList.toggle('want', turn === 0 && !drew && !hands[0].some(fits));
        middle.replaceChildren(pack, face, make('div', { className: 'now-suit' }, M.suitMark(suit), make('small', { textContent: M.SUITS[suit][0] })));
        drawHand(hand, hands[0], deck, n => turn === 0 && fits(n), play);
      }
      // A new pile from what's been played, once the stock runs out.
      let played = [];
      const take = p => { if (!stock.length) { stock = mix(played); played = []; } if (!stock.length) return -1; const n = stock.pop(); hands[p].push(n); if (!p) hands[0].sort(bySuit); return n; };
      function deal() {
        turnId++;
        const all = mix(Array.from({ length: 54 }, (_, i) => i).filter(n => deck.slots[n]));
        hands = [0, 1, 2, 3].map(() => all.splice(0, 7));
        const first = all.findIndex(n => !wild(n));
        [top] = all.splice(first, 1);
        stock = all;
        played = [];
        hands[0].sort(bySuit);
        suit = suitOf(top);
        turn = 0;
        next();
      }
      function next() {
        drew = false;
        show();
        if (turn === 0) return say(hands[0].some(fits) ? 'Your turn.' : 'Nothing fits. Draw a card.');
        const id = ++turnId;
        setTimeout(() => { if (live && id === turnId) think(); }, 750);
      }
      const pass = () => { turn = (turn + 1) % 4; next(); };
      function think() {
        const p = turn;
        let ok = hands[p].filter(fits);
        if (!ok.length) { const n = take(p); if (n < 0 || !fits(n)) { say(`${names[p]} drew a card.`); return pass(); } ok = [n]; }
        const plain = ok.filter(n => !wild(n)), same = n => hands[p].filter(x => suitOf(x) === suitOf(n)).length;
        const n = plain.length ? plain.sort((a, b) => same(b) - same(a))[0] : ok[0];
        put(p, n, wild(n) ? [0, 1, 2, 3].sort((a, b) => hands[p].filter(x => suitOf(x) === b && !wild(x)).length - hands[p].filter(x => suitOf(x) === a && !wild(x)).length)[0] : suitOf(n));
      }
      function drawOne() {
        if (turn !== 0 || drew) return;
        if (hands[0].some(fits)) return say('You have a card that fits.');
        const n = take(0);
        drew = true;
        M.sound('flip');
        if (n >= 0 && fits(n)) { show(); return say(`You drew the ${M.titleOf(n).toLowerCase()}. It fits.`); }
        say('That doesn\u2019t fit either.');
        show();
        const id = ++turnId;
        setTimeout(() => { if (live && id === turnId) pass(); }, 900);
      }
      function play(n) {
        if (turn !== 0) return;
        if (!fits(n)) return say(`Play a ${M.SUITS[suit][0].toLowerCase().slice(0, -1)}${top < 52 ? `, a ${M.RANKS[rankOf(top)]}` : ''} or an 8.`);
        if (!wild(n) || hands[0].length === 1) return put(0, n, wild(n) ? suit : suitOf(n));
        const d = dialog('Pick a suit', make('div', { className: 'suit-row' }, ...[0, 1, 2, 3].map(s => { const b = button('', 'suit-button', () => { d.close(); put(0, n, s); }); b.append(M.suitMark(s), make('span', { textContent: M.SUITS[s][0] })); return b; })), button('Cancel', 'plain wide', () => d.close()));
      }
      function put(p, n, s) {
        hands[p] = hands[p].filter(x => x !== n);
        played.push(top);
        top = n;
        suit = s;
        M.sound(wild(n) ? 'coin' : 'tap');
        if (!hands[p].length) {
          turn = -1;
          show();
          M.record('eights', p === 0);
          M.sound(p ? 'lose' : 'win');
          return M.finish(p ? `${names[p]} won` : 'You won', { rows: [1, 2, 3].map(q => [names[q], `${hands[q].length} left`]).concat(p ? [['You', `${hands[0].length} left`]] : []), again: deal, done: quit });
        }
        say(p && wild(n) ? `${names[p]} picked ${M.SUITS[s][0].toLowerCase()}.` : '');
        const line = says.textContent;
        pass();
        if (line && turn !== 0) say(line);
      }
      head(button('New', 'small-button', () => { const d = dialog('Start a new game?', button('New game', 'main-button', () => { d.close(); deal(); }), button('Cancel', 'plain wide', () => d.close())); }));
      deal();
      const watch = new ResizeObserver(() => show());
      watch.observe(table);
      return () => { live = false; turnId++; watch.disconnect(); };
    }
  });
})();
