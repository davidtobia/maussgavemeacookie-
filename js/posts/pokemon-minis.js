/* What every mini game shares: playing cards made of someone's own Pokemon, decks, lifetime stats and sound.
   Each game adds itself with PokemonMinis.add(key, {...}), and pokemon-center.js opens it.
   A card is a number: 0-12 hearts, 13-25 clubs, 26-38 diamonds, 39-51 spades, each from ace to king, then 52 and 53 are jokers. */
const PokemonMinis = (() => {
  const { make, button, dialog, toast } = PokemonStore;
  const nameOf = id => POKEMON[id - 1][0], total = id => POKEMON_STATS[id - 1].slice(0, 6).reduce((a, b) => a + b, 0);
  const any = list => list[Math.floor(Math.random() * list.length)];
  const mix = list => { const a = [...list]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const newId = () => Array.from({ length: 6 }, () => any([...'abcdefghijklmnopqrstuvwxyz0123456789'])).join('');

  /* ---------- cards ---------- */
  const SUITS = [['Hearts', 'rouge', ['.##.##.', '#######', '#######', '#######', '.#####.', '..###..', '...#...']], ['Clubs', 'inked', ['..###..', '..###..', '##.#.##', '#######', '##.#.##', '...#...', '..###..']],
    ['Diamonds', 'rouge', ['...#...', '..###..', '.#####.', '#######', '.#####.', '..###..', '...#...']], ['Spades', 'inked', ['...#...', '..###..', '.#####.', '#######', '#######', '...#...', '..###..']]];
  const RANKS = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
  const STAR = ['...#...', '...#...', '#######', '.#####.', '..###..', '.##.##.', '#.....#'];
  const drawn = rows => `<svg viewBox="0 0 ${rows[0].length} ${rows.length}" aria-hidden="true" shape-rendering="crispEdges"><path d="${rows.flatMap((row, y) => [...row.matchAll(/#+/g)].map(m => `M${m.index} ${y}h${m[0].length}v1h-${m[0].length}z`)).join('')}"/></svg>`;
  const suitOf = n => n > 51 ? 4 : n / 13 | 0, rankOf = n => n > 51 ? 13 : n % 13;
  const suitMark = s => { const b = make('b', { className: 'suit ' + (s < 4 ? SUITS[s][1] : 'gold') }); b.innerHTML = drawn(s < 4 ? SUITS[s][2] : STAR); return b; };
  const titleOf = n => n > 51 ? 'Joker' : `${{ A: 'Ace', J: 'Jack', Q: 'Queen', K: 'King' }[RANKS[rankOf(n)]] || RANKS[rankOf(n)]} of ${SUITS[suitOf(n)][0].toLowerCase()}`;
  const art = (id, className = '') => make('img', { src: `art/${id}.webp`, alt: nameOf(id), className, draggable: false, decoding: 'async' });
  // Cards from packs come in these styles. A Pokemon with one is shown on it everywhere.
  const STYLES = ['Sky', 'Forest', 'Wave', 'Blossom', 'Night', 'Neon', 'Holo', 'Gold'];
  let seen = null, styles = {};
  function styleOf(id) { let raw = null; try { raw = localStorage.getItem('pokemon-play'); } catch { /* none */ } if (raw !== seen) { seen = raw; try { styles = JSON.parse(raw)?.cards || {}; } catch { styles = {}; } } return (styles[id]?.[1] || 0) - 1; }
  // One playing card. Face down without an id.
  function card(n, id, tag = 'button') {
    const el = make(tag, { className: 'pcard' });
    if (tag === 'button') el.type = 'button';
    el.dataset.card = n;
    if (!id) { el.classList.add('down'); el.setAttribute('aria-label', 'Face down'); return el; }
    const s = suitOf(n), corner = make('span', { className: 'corner' }, s < 4 ? RANKS[rankOf(n)] : '', suitMark(s));
    el.classList.add(s < 4 ? SUITS[s][1] : 'gold');
    if (styleOf(id) >= 0) el.classList.add(`look-${styleOf(id)}`);
    el.append(corner, art(id));
    el.setAttribute('aria-label', `${titleOf(n)}, ${nameOf(id)}`);
    return el;
  }

  /* ---------- decks ---------- */
  const CHOSEN = 'pokemon-deck';
  const decks = () => PokemonStore.load().decks || [];
  const chosen = () => { try { return localStorage.getItem(CHOSEN); } catch { return null; } };
  const choose = id => { try { localStorage.setItem(CHOSEN, id); } catch { /* the first one, then */ } };
  const current = () => { const all = decks(); return all.find(d => d.id === chosen()) || all[0] || null; };
  let kept = () => {};
  // Read fresh before each change, so another tab's are never overwritten.
  function keepDeck(deck) {
    const all = decks(), at = all.findIndex(d => d.id === deck.id);
    if (at < 0) all.push(deck); else all[at] = deck;
    kept(PokemonStore.saveDecks(all));
  }
  const dropDeck = id => kept(PokemonStore.saveDecks(decks().filter(d => d.id !== id)));
  // The suit each color goes to first: red and pink are hearts, yellow, brown and white diamonds, green and blue clubs, and the rest spades.
  const LEANS = { 1: 3, 2: 1, 3: 2, 4: 3, 5: 1, 6: 0, 7: 3, 8: 0, 9: 2, 10: 2 };
  // Puts everyone who isn't in a suit yet into one, 13 in each. The strongest get the free aces, then the kings.
  function sortSuits(deck) {
    const slots = [...deck.slots], left = deck.who.filter(id => !slots.includes(id)), room = [0, 1, 2, 3].map(s => slots.slice(s * 13, s * 13 + 13).filter(id => !id).length), going = [[], [], [], []], spare = [];
    left.slice(0, room.reduce((a, b) => a + b, 0)).forEach(id => { const s = LEANS[POKEMON[id - 1][9]]; if (going[s].length < room[s]) going[s].push(id); else spare.push(id); });
    spare.forEach(id => { const s = [0, 1, 2, 3].reduce((a, b) => room[b] - going[b].length > room[a] - going[a].length ? b : a); going[s].push(id); });
    const order = [0, 12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1];
    going.forEach((ids, s) => { const free = order.filter(r => !slots[s * 13 + r]); ids.sort((a, b) => total(b) - total(a)).forEach((id, i) => { slots[s * 13 + free[i]] = id; }); });
    deck.who.filter(id => !slots.includes(id)).forEach(id => { const j = slots.indexOf(0, 52); if (j > 0) slots[j] = id; });
    return { ...deck, slots };
  }
  const suited = deck => deck.slots.slice(0, 52).filter(Boolean).length;

  /* ---------- lifetime stats ---------- */
  function change(edit) {
    const play = PokemonStore.load().play || { stats: {}, mons: {}, story: null };
    edit(play);
    kept(PokemonStore.savePlay(play));
  }
  const add3 = (at, key, won, more, best) => { const v = at[key] || [0, 0, 0]; at[key] = [v[0] + 1, v[1] + (won ? 1 : 0), best ? Math.max(v[2], more) : v[2] + more]; };
  // A finished game. best: a score where more is better.
  const record = (key, won, best = 0) => { change(p => add3(p.stats, key, won, best, true)); PokemonCount('played ' + key); };
  // How someone's Pokemon did in a party game.
  const recordMon = (id, won, coins) => change(p => add3(p.mons, id, won, coins, false));
  const play = () => PokemonStore.load().play || { stats: {}, mons: {}, story: null };

  /* ---------- small sounds ---------- */
  const NOTES = { tap: [[0, 660, .05]], flip: [[0, 420, .04], [.04, 560, .05]], good: [[0, 660, .08], [.08, 880, .12]], bad: [[0, 220, .12], [.1, 165, .18]], tick: [[0, 990, .03]], step: [[0, 130, .02]], plip: [[0, 300, .03], [.03, 480, .03]], can: [[0, 1320, .03], [.04, 880, .04], [.09, 1180, .03]], buzz: [[0, 96, .28], [.36, 96, .28]], win: [[0, 523, .1], [.1, 659, .1], [.2, 784, .1], [.32, 1047, .3]], lose: [[0, 392, .14], [.15, 330, .14], [.3, 262, .3]], jump: [[0, 330, .05], [.05, 520, .08]], coin: [[0, 988, .07], [.07, 1319, .2]], glug: [[0, 180, .06], [.09, 240, .06], [.18, 300, .07]], grr: [[0, 70, .12], [.1, 58, .14], [.22, 66, .1], [.3, 50, .22]], boing: [[0, 150, .05], [.05, 260, .05], [.1, 190, .05], [.15, 340, .05], [.2, 250, .05], [.25, 430, .05], [.3, 330, .05], [.35, 520, .09]], spot: [[0, 1047, .05], [.06, 1568, .2]], clunk: [[0, 90, .08], [.12, 140, .05]], flick: [[0, 1800, .02], [.04, 900, .03]], zap: [[0, 1500, .03], [.03, 700, .03], [.06, 1900, .05]], blaze: [[0, 240, .06], [.04, 190, .08], [.09, 120, .1]], gush: [[0, 700, .05], [.04, 500, .06], [.08, 820, .07]], chime: [[0, 1760, .06], [.04, 2349, .12]], punch: [[0, 160, .05], [.03, 90, .1]], splash: [[0, 900, .04], [.05, 600, .05], [.1, 340, .08], [.18, 220, .1]], crown: [[0, 784, .09], [.09, 988, .09], [.18, 1175, .09], [.27, 1568, .35]] };
  const muted = () => { try { return localStorage.getItem('pokemon-song') === 'off'; } catch { return false; } };
  function sound(name) {
    if (muted()) return;
    try {
      const ctx = PokemonSound.wake(), t = ctx.currentTime + .01;
      // Rock breaking and the ground shaking: filtered noise that dies away.
      if (name === 'boom' || name === 'rumble') { const long = name === 'boom' ? 1.3 : 2.4, b = ctx.createBuffer(1, ctx.sampleRate * long, ctx.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (name === 'boom' ? (1 - i / d.length) ** 2.4 : Math.sin(i / d.length * 3.14)); const n = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); n.buffer = b; f.type = 'lowpass'; f.frequency.setValueAtTime(name === 'boom' ? 900 : 160, t); f.frequency.exponentialRampToValueAtTime(70, t + long); g.gain.value = name === 'boom' ? .34 : .3; n.connect(f).connect(g).connect(ctx.destination); n.start(t); return; }
      if (name === 'gong') return [[73.4, .16, 6], [147, .12, 5], [175, .06, 3.4], [251, .045, 2.4], [294.8, .04, 2.6], [403, .02, 1.2]].forEach(([pitch, loud, long]) => { const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.value = pitch; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(loud, t + .008); g.gain.exponentialRampToValueAtTime(.0004, t + long); o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + long + .05); });
      NOTES[name].forEach(([at, pitch, long]) => {
        const o = ctx.createOscillator(), g = ctx.createGain();
        o.type = 'square';
        o.frequency.value = pitch;
        g.gain.setValueAtTime(.05, t + at);
        g.gain.exponentialRampToValueAtTime(.0008, t + at + long);
        o.connect(g).connect(ctx.destination);
        o.start(t + at);
        o.stop(t + at + long + .02);
      });
    } catch { /* no sound */ }
  }

  /* ---------- the end of a game ---------- */
  // rows: [[label, value]]. The buttons are Play again and Done.
  function finish(title, { faces = [], rows = [], again, done, more = [] }) {
    const d = dialog(title, ...(faces.length ? [make('div', { className: 'end-faces' }, ...faces.slice(0, 5).map(id => art(id)))] : []),
      ...(rows.length ? [make('dl', { className: 'end-rows' }, ...rows.map(([k, v]) => make('div', {}, make('dt', { textContent: k }), make('dd', { textContent: v }))))] : []),
      button('Play again', 'main-button', () => { d.close(); again(); }), ...more, button('Journal', 'wide-button', () => { d.close(); location.hash = 'journal'; }), button('Done', 'plain wide', () => { d.close(); done(); }));
    return d;
  }

  const games = {};
  return { make, button, dialog, toast, nameOf, total, any, mix, newId, SUITS, RANKS, suitOf, rankOf, suitMark, titleOf, drawn, art, card, STYLES, decks, current, choose, keepDeck, dropDeck, sortSuits, suited, record, recordMon, change, play, sound, finish,
    games, add: (key, game) => { games[key] = { key, ...game }; }, onKeep(run) { kept = run; } };
})();
