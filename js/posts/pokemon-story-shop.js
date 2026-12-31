/* What points are for: better skills and moves, packs of cards, or savings. The cards are kept with everything else that's saved, and
   a Pokemon with one wears it in every card game. */
(() => {
  const S = PokemonStory, M = PokemonMinis, { make, button, dialog, any, nameOf } = M, { KINDS, SKILLS, moves } = S;
  const STYLES = M.STYLES, n_ = n => n.toLocaleString('en-US'), MOST = 300;
  const NOTES = { ka: 'Move faster', ki: 'Easier locks, stronger in battles', ks: 'More hearts', kf: 'Attack faster', kh: 'Harder to see' };
  const PACKS = [
    { key: 'deck', name: 'Deck pack', note: 'Three cards of Pok\u00e9mon in your deck', cost: 500, color: '#3f78d0' },
    { key: 'best', name: 'Favorites pack', note: 'Three cards of Pok\u00e9mon you rated highest', cost: 900, color: '#d8486a' },
    { key: 'rare', name: 'Rare pack', note: 'One card is always Holo or Gold', cost: 1800, color: '#8a5ad0' }
  ];
  const wait = ms => new Promise(done => setTimeout(done, ms)), star = () => M.suitMark(4);
  const priceOfSkill = n => 300 + n * 150, priceOfPower = n => 800 + n * 800;

  /* ---------- the cards ---------- */
  const owned = () => M.play().cards || {};
  // Someone and a style: true if it's a new one.
  function win(id, style) { let fresh = false; M.change(p => { p.cards ||= {}; const [mask] = p.cards[id] || [0]; fresh = !(mask & 1 << style); if (fresh) p.cards[id] = [mask | 1 << style, style + 1]; }); return fresh; }
  function drawThree(pack) {
    const s = PokemonStore.load(), deck = M.current()?.who || [], best = Object.keys({ ...s.ratings, ...s.tiers }).map(Number).filter(id => s.ratings[id] === 'up' || 'SA'.includes(s.tiers[id] || '-')), have = Object.keys(owned()).map(Number), full = have.length >= MOST;
    const pool = full ? have : pack === 'best' && best.length > 5 ? best : deck.length ? deck : POKEMON.map((_, i) => i + 1), ids = M.mix(pool).slice(0, 3), gold = Math.floor(Math.random() * 3);
    // Sky, Forest, Wave and Blossom come up most, then Night and Neon, then Holo and Gold.
    const style = () => { const q = Math.random(); return q < .68 ? Math.floor(q / .17) : q < .92 ? 4 + Math.floor((q - .68) / .12) : q < .97 ? 6 : 7; };
    return ids.map((id, i) => ({ id, style: pack === 'rare' && i === gold ? any([6, 6, 7]) : style() }));
  }
  const cardOf = (id, style, tag = 'div') => { const el = make(tag, { className: `pcard big-card${style === null ? '' : ` look-${style}`}` }); if (tag === 'button') el.type = 'button'; el.append(M.art(id), make('span', { className: 'card-name', textContent: nameOf(id) })); return el; };

  // Every card, and which one each Pokemon uses.
  function album(root, redraw) {
    const all = Object.entries(owned()).map(([id, v]) => [+id, ...v]).sort((a, b) => a[0] - b[0]), total = all.reduce((n, [, mask]) => n + STYLES.filter((_, i) => mask & 1 << i).length, 0);
    root.append(make('h3', { textContent: `Your cards: ${total}` }));
    if (!all.length) return root.append(make('p', { className: 'small', textContent: 'Cards from packs are kept here. They show up in every card game.' }));
    root.append(make('p', { className: 'small', textContent: 'Tap one to pick the style used in card games.' }), make('div', { className: 'album' }, ...all.map(([id, mask, used]) => {
      const b = cardOf(id, used ? used - 1 : null, 'button'), n = STYLES.filter((_, i) => mask & 1 << i).length; if (n > 1) b.append(make('b', { className: 'card-count', textContent: n }));
      b.addEventListener('click', () => choose(id, mask, redraw)); return b;
    })));
  }
  function choose(id, mask, redraw) {
    const now = () => owned()[id]?.[1] || 0, list = make('div', { className: 'album pick-style' }), draw = () => list.replaceChildren(...[null, ...STYLES.map((_, i) => i).filter(i => mask & 1 << i)].map(i => { const b = cardOf(id, i, 'button'); b.lastChild.textContent = i === null ? 'Plain' : STYLES[i]; b.setAttribute('aria-pressed', now() === (i === null ? 0 : i + 1)); b.addEventListener('click', () => { M.change(p => { p.cards[id][1] = i === null ? 0 : i + 1; }); M.sound('tap'); draw(); }); return b; }));
    draw(); const d = dialog(nameOf(id), list, button('Done', 'main-button', () => d.close())); d.classList.add('shop-box'); d.addEventListener('close', () => redraw?.());
  }

  // Tear it open, then turn over the three cards.
  function open(g, pack, after) {
    const cards = drawThree(pack.key), got = cards.map(c => ({ ...c, fresh: win(c.id, c.style) })), back = got.filter(c => !c.fresh).length * 100; if (back) g.num('pnt', Math.min(99999, g.num('pnt') + back));
    const wrap = make('button', { type: 'button', className: 'pack' }, make('span', { className: 'pack-top' }), make('span', { className: 'pack-body' }, star(), make('strong', { textContent: pack.name }))), stage = make('div', { className: 'pack-stage' }, wrap), hint = make('p', { className: 'small', textContent: 'Tap to open' }), foot = make('div', { className: 'pack-foot' });
    wrap.style.setProperty('--k', pack.color); wrap.setAttribute('aria-label', `Open the ${pack.name}`);
    const d = dialog(pack.name, stage, hint, foot); d.classList.add('shop-box', 'pack-box'); d.addEventListener('close', () => after());
    let left = 3;
    wrap.addEventListener('click', async () => {
      if (wrap.classList.contains('torn')) return; wrap.classList.add('torn'); M.sound('flip'); await wait(620); M.sound('crown'); hint.textContent = 'Tap the cards to turn them over';
      stage.replaceChildren(...got.map((c, i) => {
        const front = cardOf(c.id, c.style), rare = c.style > 5 ? ' rare' : c.style > 3 ? ' fine' : '', b = make('button', { type: 'button', className: `flip${rare}` }, make('span', { className: 'flip-in' }, make('span', { className: 'pcard down big-card' }), front)), label = make('small', { textContent: '\u00a0' }), box = make('div', { className: 'pack-card' }, b, label);
        box.style.setProperty('--i', i); b.setAttribute('aria-label', 'Turn over');
        b.addEventListener('click', () => { if (b.classList.contains('up')) return; b.classList.add('up'); b.setAttribute('aria-label', `${nameOf(c.id)}, ${STYLES[c.style]}`); M.sound(c.style > 5 ? 'win' : c.style > 3 ? 'crown' : 'flip'); label.append(make('span', { textContent: STYLES[c.style] }), make('br'), make('span', { className: c.fresh ? 'fresh' : '', textContent: c.fresh ? 'New' : 'Have it: +100' })); if (--left === 0) done(); });
        return box;
      }));
    });
    function done() { hint.textContent = '\u00a0'; const more = button(`Open another (${n_(pack.cost)})`, 'main-button', () => { d.close(); buy(g, pack, after); }); more.disabled = g.num('pnt') < pack.cost; foot.replaceChildren(more, button('Done', 'plain wide', () => d.close())); }
  }
  function buy(g, pack, after) { if (g.num('pnt') < pack.cost) return; g.num('pnt', g.num('pnt') - pack.cost); M.sound('coin'); PokemonCount('bought ' + pack.key); open(g, pack, after); after(); }

  /* ---------- the shop ---------- */
  S.shop = (g, first = 'up') => {
    let tab = first; const top = make('p', { className: 'shop-points' }), tabs = make('div', { className: 'shop-tabs' }), body = make('div', { className: 'shop-body' });
    const pay = (cost, run) => { if (g.num('pnt') < cost) return; g.num('pnt', g.num('pnt') - cost); run(); M.sound('coin'); draw(); };
    const price = (label, cost, run) => { const b = button('', 'buy', () => pay(cost, run)); b.append(label, make('span', {}, star(), n_(cost))); b.disabled = g.num('pnt') < cost; return b; };
    const pips = (n, most) => { const p = make('span', { className: 'pips' }, ...Array.from({ length: most }, (_, i) => make('i', { className: i < n ? 'on' : '' }))); p.setAttribute('aria-label', `${n} of ${most}`); return p; };
    const line = (name, note, right, more) => make('div', { className: 'shop-row' }, make('div', {}, make('strong', { textContent: name }), ...(note ? [make('small', { textContent: note })] : []), ...(more ? [more] : [])), right || make('span', { className: 'most', textContent: 'Full' }));
    const VIEWS = {
      up: () => {
        const known = moves(g);
        body.append(make('h3', { textContent: 'Skills' }), ...Object.entries(SKILLS).map(([k, name]) => { const n = g.num(k); return line(name, NOTES[k], n < 9 && price('+1', priceOfSkill(n), () => g.num(k, n + 1)), pips(n, 9)); }),
          make('h3', { textContent: 'Moves' }), ...Object.entries(KINDS).map(([k, v]) => { const n = g.num('p' + k), has = known.includes(k), row = has ? line(v.name, 'Stronger attacks', n < 3 && price('+1', priceOfPower(n), () => g.num('p' + k, n + 1)), pips(n, 3)) : line(v.name, v.note, price('Learn', 1500, () => g.flag('g' + k))); row.style.setProperty('--k', v.color); row.classList.add('move-row'); return row; }));
      },
      cards: () => { body.append(...PACKS.map(p => { const r = line(p.name, p.note, price('Buy', p.cost, () => {})), mini = make('span', { className: 'pack mini' }, make('span', { className: 'pack-top' }), make('span', { className: 'pack-body' }, star())); mini.style.setProperty('--k', p.color); r.prepend(mini); r.classList.add('pack-row'); const b = r.querySelector('.buy'), fresh = b.cloneNode(true); fresh.addEventListener('click', () => buy(g, p, draw)); b.replaceWith(fresh); return r; })); const box = make('div'); album(box, draw); body.append(box); },
      save: () => { const have = g.num('pnt'), amounts = [...new Set([100, 500, 1000, 5000, have])].filter(n => n > 0 && n <= have).sort((a, b) => a - b); body.append(make('p', { textContent: `You have \u00a5${n_(g.story.money)}. Each point becomes \u00a510.` }), ...amounts.map(n => { const b = button('', 'wide-button save-row', () => pay(n, () => g.pay(-n * 10))); b.append(make('span', {}, star(), n === have ? `All ${n_(n)}` : n_(n)), make('span', { textContent: `\u00a5${n_(n * 10)}` })); return b; }), ...(have ? [] : [make('p', { className: 'small', textContent: 'No points yet. Play the getaways, floors and battles to earn them.' })])); }
    };
    function draw() {
      top.replaceChildren(star(), `${n_(g.num('pnt'))} points`); g.hud();
      tabs.replaceChildren(...[['up', 'Upgrade'], ['cards', 'Cards'], ['save', 'Money']].map(([k, name]) => { const b = button(name, '', () => { tab = k; M.sound('tap'); body.scrollTop = 0; draw(); }); b.setAttribute('aria-pressed', k === tab); return b; }));
      const at = body.scrollTop; body.replaceChildren(); VIEWS[tab](); body.scrollTop = at;
    }
    draw(); const d = dialog('Points', top, tabs, body, button('Done', 'main-button', () => d.close())); d.classList.add('shop-box', 'shop'); return new Promise(done => d.addEventListener('close', () => done()));
  };
  // The cards on their own, from the decks.
  M.album = () => { const box = make('div', { className: 'shop-body' }), draw = () => { box.replaceChildren(); album(box, draw); }; draw(); const d = dialog('Cards', box, button('Done', 'main-button', () => d.close())); d.classList.add('shop-box'); };
})();
