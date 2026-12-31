/* Progress shared by the Pokemon sorter and its game.
   Saves to this browser as you go. A save link carries the same progress in the
   part of the address after #, which browsers never send to any server. */
const PokemonStore = (() => {
  const KEY = 'pokemon-sorter-v1', LINK_KEY = 'pokemon-sorter-link';
  const RATINGS = { up: 'Thumbs up', meh: 'Neutral', down: 'Thumbs down' };
  const CODES = [undefined, 'up', 'meh', 'down'];   // two bits each in a link: never reorder
  const REGIONS = ['Kanto', 'Johto', 'Hoenn', 'Sinnoh', 'Unova', 'Kalos', 'Alola', 'Galar & Hisui', 'Paldea'];
  const COLORS = ['#2b5fa8', '#8a3f9e', '#0f7580', '#b0511a', '#b03070', '#4b4fb5', '#5f6b18', '#6d5140'];
  const TYPES = [['Normal', '#6b6b58'], ['Fighting', '#a8322b'], ['Flying', '#5a6fb0'], ['Poison', '#8a3d8c'], ['Ground', '#8a6420'], ['Rock', '#7a6a2c'],
    ['Bug', '#5f7012'], ['Ghost', '#5d4a86'], ['Steel', '#57667a'], ['Fire', '#b8480f'], ['Water', '#2b62b8'], ['Grass', '#33752f'],
    ['Electric', '#8a6a00'], ['Psychic', '#b8325f'], ['Ice', '#23757a'], ['Dragon', '#5334c0'], ['Dark', '#54443a'], ['Fairy', '#a8457a']];

  const make = (tag, props = {}, ...kids) => {
    const el = Object.assign(document.createElement(tag), props);
    el.append(...kids);
    return el;
  };
  const THUMB = 'M2 10h4v11H2zM8 21V10l5-8c1.700 0 2.600 1.300 2.300 3L14.500 9H20c1.300 0 2.200 1.200 1.900 2.500l-1.800 7.700C19.800 20.300 18.900 21 17.800 21z';
  const ICONS = {
    up: THUMB, down: THUMB, meh: 'M4 10h16v4H4z',
    look: 'M10 2a8 8 0 1 0 4.900 14.300l5.400 5.400 1.400-1.400-5.400-5.400A8 8 0 0 0 10 2zm0 2.500a5.500 5.500 0 1 1 0 11 5.500 5.500 0 0 1 0-11z'
  };
  function icon(name) {
    const NS = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(NS, 'svg'), path = document.createElementNS(NS, 'path');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('aria-hidden', 'true');
    path.setAttribute('d', ICONS[name]);
    path.setAttribute('fill-rule', 'evenodd');
    if (name === 'down') path.setAttribute('transform', 'rotate(180 12 12)');
    svg.append(path);
    return svg;
  }

  // Rebuild from untrusted data (storage or a link), keeping only what is valid.
  function clean(raw) {
    const s = { ratings: {}, groups: [], by: 'gen', gens: [1], games: [], names: true };
    if (!raw || typeof raw !== 'object') return s;
    const validId = n => Number.isInteger(n) && n >= 1 && n <= POKEMON.length;
    for (const [id, r] of Object.entries(raw.ratings || {})) {
      if (validId(+id) && Object.hasOwn(RATINGS, r)) s.ratings[+id] = r;
    }
    if (Array.isArray(raw.groups)) raw.groups.forEach(g => {
      if (!g || typeof g.name !== 'string' || !g.name.trim() || !Array.isArray(g.members)) return;
      s.groups.push({
        id: 'g' + (s.groups.length + 1),
        name: g.name.trim().slice(0, 24),
        color: COLORS.includes(g.color) ? g.color : COLORS[s.groups.length % COLORS.length],
        members: [...new Set(g.members.filter(validId))]
      });
    });
    if (raw.by === 'game') s.by = 'game';
    if (Array.isArray(raw.gens)) s.gens = raw.gens.filter(n => Number.isInteger(n) && n >= 1 && n <= 9);
    if (Array.isArray(raw.games)) s.games = raw.games.filter(n => Number.isInteger(n) && POKEMON_GAMES[n]);
    s.names = raw.names !== false;
    return s;
  }

  const read = key => { try { return localStorage.getItem(key); } catch { return null; } };
  function load() {
    try { return clean(JSON.parse(read(KEY))); } catch { return clean(null); }
  }
  let asked = false;
  function save(state) {
    if (!asked && Object.keys(state.ratings).length) {
      asked = true;
      navigator.storage?.persist?.().catch(() => {});   // ask the browser not to clear this page's data
    }
    try { localStorage.setItem(KEY, JSON.stringify(state)); return true; } catch { return false; }
  }

  /* ---------- links: "1." + ratings + "." + groups and chosen sets ---------- */
  const to64 = bytes => btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  const from64 = text => Uint8Array.from(atob(text.replace(/-/g, '+').replace(/_/g, '/')), ch => ch.charCodeAt(0));
  function encode(state) {
    const bytes = new Uint8Array(Math.ceil(POKEMON.length / 4));
    for (const [id, r] of Object.entries(state.ratings)) bytes[(id - 1) >> 2] |= CODES.indexOf(r) << ((id - 1) % 4 * 2);
    let end = bytes.length;
    while (end && !bytes[end - 1]) end--;
    const groups = state.groups.map(g => {
      let last = 0;
      return [g.name, COLORS.indexOf(g.color), [...g.members].sort((a, b) => a - b).map(n => { const gap = n - last; last = n; return gap; })];
    });
    const rest = JSON.stringify([groups, state.by, state.gens, state.games]);
    return `1.${to64(bytes.subarray(0, end))}.${to64(new TextEncoder().encode(rest))}`;
  }
  function decode(text) {
    const [version, ratingText, restText] = text.split('.');
    if (version !== '1' || !restText) throw new Error('not a save link');
    const ratings = {};
    from64(ratingText).forEach((byte, i) => {
      for (let j = 0; j < 4; j++) { const r = CODES[(byte >> (j * 2)) & 3]; if (r) ratings[i * 4 + j + 1] = r; }
    });
    const [groups, by, gens, games] = JSON.parse(new TextDecoder().decode(from64(restText)));
    return clean({ ratings, by, gens, games, groups: groups.map(([name, color, gaps]) => {
      let last = 0;
      return { name, color: COLORS[color], members: gaps.map(gap => last += gap) };
    }) });
  }
  const groupKey = s => JSON.stringify(s.groups.map(g => [g.name, [...g.members].sort((a, b) => a - b)]));
  function differences(a, b) {
    const ids = new Set([...Object.keys(a.ratings), ...Object.keys(b.ratings)]);
    return [...ids].filter(id => a.ratings[id] !== b.ratings[id]).length + (groupKey(a) !== groupKey(b) ? 1 : 0);
  }
  // How many choices the last link made or opened here does not hold.
  function unsaved(state) {
    let last;
    try { last = decode(read(LINK_KEY) || ''); } catch { last = clean(null); }
    return differences(state, last);
  }
  const markSaved = state => { try { localStorage.setItem(LINK_KEY, encode(state)); } catch { /* nothing to mark */ } };
  const linkFor = state => location.href.split('#')[0] + '#p=' + encode(state);

  /* ---------- dialogs ---------- */
  function dialog(title, ...kids) {
    const d = make('dialog', {}, make('h2', { textContent: title }), ...kids);
    d.setAttribute('aria-label', title);
    d.addEventListener('close', () => d.remove());
    document.body.append(d);
    d.showModal();
    return d;
  }
  const button = (textContent, className, act) => {
    const b = make('button', { type: 'button', textContent, className });
    b.addEventListener('click', act);
    return b;
  };
  const text = textContent => make('p', { textContent });
  function toast(message) {
    const t = make('div', { className: 'toast', textContent: message });
    t.setAttribute('role', 'status');
    document.body.append(t);
    setTimeout(() => t.remove(), 3500);
  }
  const sorted = state => {
    const n = Object.keys(state.ratings).length;
    return `${n.toLocaleString('en-US')} sorted` + (state.groups.length ? `, ${state.groups.length} ${state.groups.length === 1 ? 'group' : 'groups'}` : '');
  };

  function openSave(state, done = () => {}) {
    const link = linkFor(state);
    const box = make('input', { value: link, readOnly: true });
    box.setAttribute('aria-label', 'Your save link');
    box.addEventListener('focus', () => box.select());
    const status = make('p', { className: 'small' });
    status.setAttribute('role', 'status');
    const saved = message => { markSaved(state); status.textContent = message; done(); };
    const copy = button('Copy my link', 'main-button', async () => {
      try { await navigator.clipboard.writeText(link); saved('Copied. Paste it somewhere you\u2019ll find it, like a note or a message to yourself.'); }
      catch { box.focus(); box.select(); saved('Your link is selected above. Copy it from there.'); }
    });
    const actions = make('div', { className: 'actions' }, copy);
    if (navigator.share) actions.append(button('Send it to myself', 'wide-button', async () => {
      try { await navigator.share({ title: 'My Pok\u00e9mon progress', url: link }); saved('Your link is saved.'); } catch { /* cancelled */ }
    }));
    const d = dialog('Save your progress',
      text(`This link holds everything so far: ${sorted(state)}. Open it on any phone or computer to pick up where you left off.`),
      box, actions, status,
      make('p', { className: 'small', textContent: 'Sorted more since? Come back here for a fresh link, because an old one keeps the progress from when you made it. Anyone with the link can see your choices.' }),
      button('Done', 'plain wide', () => d.close()));
    copy.focus();
  }

  function combine(mine, theirs) {
    const both = clean({ ...mine, ratings: { ...mine.ratings, ...theirs.ratings } });
    theirs.groups.forEach(g => {
      const match = both.groups.find(m => m.name === g.name);
      if (match) match.members = [...new Set([...match.members, ...g.members])];
      else both.groups.push({ ...g, id: 'g' + (both.groups.length + 1) });
    });
    return both;
  }
  // If this page was opened from a save link, bring that progress in. Never replaces anything silently.
  function receive(loaded) {
    if (!location.hash.startsWith('#p=')) return;
    const code = location.hash.slice(3);
    history.replaceState(null, '', location.href.split('#')[0]);
    let theirs;
    try { theirs = decode(decodeURIComponent(code)); }
    catch {
      const d = dialog('That link didn\u2019t work', text('It looks incomplete, so part of it may have been cut off. Nothing here has changed.'), button('OK', 'main-button', () => d.close()));
      return;
    }
    const mine = load();
    const use = (state, message) => {
      state.names = mine.names;
      if (!save(state)) message = 'This browser isn\u2019t keeping your choices, so hold on to your link.';
      markSaved(theirs);
      loaded(state);
      toast(message);
    };
    const nothingLost = Object.keys(mine.ratings).every(id => mine.ratings[id] === theirs.ratings[id])
      && mine.groups.every(g => { const t = theirs.groups.find(x => x.name === g.name); return t && g.members.every(n => t.members.includes(n)); });
    if (nothingLost) return use(theirs, `Welcome back. ${sorted(theirs)}.`);
    const d = dialog('Which progress do you want?',
      text(`Your link has ${sorted(theirs)}. This browser already has ${sorted(mine)}, and they don\u2019t match.`),
      button('Combine them', 'main-button', () => { d.close(); use(combine(mine, theirs), 'Combined.'); }),
      make('p', { className: 'small', textContent: 'Keeps both. Where they disagree, the link wins.' }),
      button('Use the link only', 'wide-button', () => { d.close(); use(theirs, 'Loaded from your link.'); }),
      button('Keep what\u2019s here', 'wide-button', () => d.close()));
  }

  return { KEY, RATINGS, REGIONS, COLORS, TYPES, make, icon, load, save, unsaved, openSave, receive, linkFor };
})();
