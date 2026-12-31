/* Progress shared by the Pokemon sorter, its game and the top lists.
   Saves to this browser as you go. Tapping Save makes a permanent link (#s=...), kept
   up to date by services/pokemon-saves. If that service can't be reached, the link
   carries a copy of the progress inside itself instead (#p=...). */
const PokemonStore = (() => {
  const KEY = 'pokemon-sorter-v1', LINK_KEY = 'pokemon-sorter-link', CLOUD_KEY = 'pokemon-sorter-cloud', LISTS_KEY = 'pokemon-top-lists';
  const SERVICE = '/api/pokemon-saves';
  const RATINGS = { up: 'Thumbs up', meh: 'Neutral', down: 'Thumbs down' };
  const TIERS = { S: 'S tier', A: 'A tier', B: 'B tier', C: 'C tier', D: 'D tier', F: 'F tier' };
  // Two separate scales, so switching between them never loses a choice on either.
  const labels = state => state.scale === 'tiers' ? TIERS : RATINGS;
  const marks = state => state.scale === 'tiers' ? state.tiers : state.ratings;
  const TIER_CODES = ['', 'S', 'A', 'B', 'C', 'D', 'F'];   // four bits each in a link: never reorder
  const CODES = [undefined, 'up', 'meh', 'down'];   // two bits each in a link: never reorder
  const REGIONS = ['Kanto', 'Johto', 'Hoenn', 'Sinnoh', 'Unova', 'Kalos', 'Alola', 'Galar & Hisui', 'Paldea'];
  const COLORS = ['#2b5fa8', '#8a3f9e', '#0f7580', '#b0511a', '#b03070', '#4b4fb5', '#5f6b18', '#6d5140'];
  const TYPES = [['Normal', '#6b6b58'], ['Fighting', '#a8322b'], ['Flying', '#5a6fb0'], ['Poison', '#8a3d8c'], ['Ground', '#8a6420'], ['Rock', '#7a6a2c'],
    ['Bug', '#5f7012'], ['Ghost', '#5d4a86'], ['Steel', '#57667a'], ['Fire', '#b8480f'], ['Water', '#2b62b8'], ['Grass', '#33752f'],
    ['Electric', '#8a6a00'], ['Psychic', '#b8325f'], ['Ice', '#23757a'], ['Dragon', '#5334c0'], ['Dark', '#54443a'], ['Fairy', '#a8457a']];

  const COLOR_NAMES = ['Red', 'Pink', 'Purple', 'Blue', 'Green', 'Yellow', 'Brown', 'White', 'Gray', 'Black'];
  const COLOR_AT = [9, 3, 6, 8, 4, 1, 2, 0, 7, 5];   // data color 1-10 to its place in COLOR_NAMES
  const colorOf = id => COLOR_AT[POKEMON[id - 1][9] - 1];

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
    if (name in TIERS) return make('b', { className: 'tier', textContent: name });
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
    const s = { ratings: {}, tiers: {}, scale: 'thumbs', groups: [], lists: [], by: 'gen', gens: [1], games: [], names: true, order: 'number' };
    if (!raw || typeof raw !== 'object') return s;
    const validId = n => Number.isInteger(n) && n >= 1 && n <= POKEMON.length;
    for (const [id, r] of Object.entries(raw.ratings || {})) {
      if (validId(+id) && Object.hasOwn(RATINGS, r)) s.ratings[+id] = r;
    }
    for (const [id, t] of Object.entries(raw.tiers || {})) {
      if (validId(+id) && Object.hasOwn(TIERS, t)) s.tiers[+id] = t;
    }
    if (raw.scale === 'tiers') s.scale = 'tiers';
    if (Array.isArray(raw.groups)) raw.groups.forEach(g => {
      if (!g || typeof g.name !== 'string' || !g.name.trim() || !Array.isArray(g.members)) return;
      s.groups.push({
        id: 'g' + (s.groups.length + 1),
        name: g.name.trim().slice(0, 24),
        color: COLORS.includes(g.color) ? g.color : COLORS[s.groups.length % COLORS.length],
        members: [...new Set(g.members.filter(validId))]
      });
    });
    // Top lists. A key like 'gen1' or 'type9' is a preset; 'my-...' is one someone named.
    if (Array.isArray(raw.lists)) raw.lists.slice(0, 100).forEach(l => {
      if (!l || !/^(my-[a-z0-9]{6}|[a-z]{2,12}\d{0,2})$/.test(l.key) || !Array.isArray(l.picks) || s.lists.some(x => x.key === l.key)) return;
      const mine = l.key.startsWith('my-'), name = mine && typeof l.name === 'string' ? l.name.trim().slice(0, 40) : '';
      if (mine && !name) return;
      s.lists.push({ key: l.key, name, size: l.size === 10 ? 10 : 5, picks: [...new Set(l.picks.filter(validId))].slice(0, 10) });
    });
    if (raw.by === 'game') s.by = 'game';
    if (Array.isArray(raw.gens)) s.gens = raw.gens.filter(n => Number.isInteger(n) && n >= 1 && n <= 9);
    if (Array.isArray(raw.games)) s.games = raw.games.filter(n => Number.isInteger(n) && POKEMON_GAMES[n]);
    s.names = raw.names !== false;
    if (['rating', 'color', 'type', 'name'].includes(raw.order)) s.order = raw.order;
    return s;
  }

  // Memory stands in when the browser refuses to store anything.
  const memory = {};
  const read = key => {
    if (key in memory) return memory[key];
    try { return localStorage.getItem(key); } catch { return null; }
  };
  const write = (key, value) => {
    try { localStorage.setItem(key, value); delete memory[key]; return true; } catch { memory[key] = value; return false; }
  };
  function load() {
    const parse = key => { try { return JSON.parse(read(key)); } catch { return null; } };
    return clean({ ...parse(KEY), lists: parse(LISTS_KEY) });
  }
  // Lists are stored apart from the ratings, so a page left open in another tab can't put old ones back.
  const keep = ({ lists, ...rest }) => write(KEY, JSON.stringify(rest));
  const keepLists = lists => write(LISTS_KEY, JSON.stringify(lists));
  function canKeep() {
    try { localStorage.setItem(KEY + '-test', '1'); localStorage.removeItem(KEY + '-test'); return true; } catch { return false; }
  }
  const count = state => new Set([...Object.keys(state.ratings), ...Object.keys(state.tiers)]).size;
  let asked = false;
  // Returns false when the browser isn't storing it.
  function save(state) {
    if (!asked && count(state)) {
      asked = true;
      navigator.storage?.persist?.().catch(() => {});   // ask the browser not to clear this page's data
    }
    const kept = keep(state);
    if (cloud()) syncSoon();
    return kept;
  }
  function saveLists(lists) {
    const kept = keepLists(lists);
    if (cloud()) syncSoon();
    return kept;
  }

  /* ---------- links: version + ratings + groups, chosen sets and tiers ----------
     Version 2 adds tiers and 3 adds top lists. Older pages refuse a newer version, so they can't drop anything. */
  const to64 = bytes => btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  const from64 = text => Uint8Array.from(atob(text.replace(/-/g, '+').replace(/_/g, '/')), ch => ch.charCodeAt(0));
  function packTiers(tiers) {
    const bytes = new Uint8Array(Math.ceil(POKEMON.length / 2));
    for (const [id, t] of Object.entries(tiers)) bytes[(id - 1) >> 1] |= TIER_CODES.indexOf(t) << ((id - 1) % 2 * 4);
    let end = bytes.length;
    while (end && !bytes[end - 1]) end--;
    return to64(bytes.subarray(0, end));
  }
  function unpackTiers(text) {
    const tiers = {};
    from64(text).forEach((byte, i) => [byte & 15, byte >> 4].forEach((code, j) => { if (TIER_CODES[code]) tiers[i * 2 + j + 1] = TIER_CODES[code]; }));
    return tiers;
  }
  function encode(state) {
    const bytes = new Uint8Array(Math.ceil(POKEMON.length / 4));
    for (const [id, r] of Object.entries(state.ratings)) bytes[(id - 1) >> 2] |= CODES.indexOf(r) << ((id - 1) % 4 * 2);
    let end = bytes.length;
    while (end && !bytes[end - 1]) end--;
    const groups = state.groups.map(g => {
      let last = 0;
      return [g.name, COLORS.indexOf(g.color), [...g.members].sort((a, b) => a - b).map(n => { const gap = n - last; last = n; return gap; })];
    });
    const listed = state.lists.length > 0;
    const tiered = state.scale === 'tiers' || Object.keys(state.tiers).length > 0;
    const rest = JSON.stringify([groups, state.by, state.gens, state.games, ...(tiered || listed ? [state.scale, packTiers(state.tiers)] : []),
      ...(listed ? [state.lists.map(l => [l.key, l.name, l.size, l.picks])] : [])]);
    return `${listed ? 3 : tiered ? 2 : 1}.${to64(bytes.subarray(0, end))}.${to64(new TextEncoder().encode(rest))}`;
  }
  function decode(text) {
    const [version, ratingText, restText] = text.split('.');
    if (!/^[123]$/.test(version) || !restText) throw new Error('not a save link');
    const ratings = {};
    from64(ratingText).forEach((byte, i) => {
      for (let j = 0; j < 4; j++) { const r = CODES[(byte >> (j * 2)) & 3]; if (r) ratings[i * 4 + j + 1] = r; }
    });
    const [groups, by, gens, games, scale, tiers = '', lists = []] = JSON.parse(new TextDecoder().decode(from64(restText)));
    return clean({ ratings, tiers: unpackTiers(tiers), scale, by, gens, games, lists: lists.map(([key, name, size, picks]) => ({ key, name, size, picks })), groups: groups.map(([name, color, gaps]) => {
      let last = 0;
      return { name, color: COLORS[color], members: gaps.map(gap => last += gap) };
    }) });
  }
  const groupKey = s => JSON.stringify(s.groups.map(g => [g.name, [...g.members].sort((a, b) => a - b)]));
  function differences(a, b) {
    const apart = (x, y) => Object.keys({ ...x, ...y }).filter(id => x[id] !== y[id]).length;
    const byKey = s => Object.fromEntries(s.lists.map(l => [l.key, JSON.stringify(l)]));
    return apart(a.ratings, b.ratings) + apart(a.tiers, b.tiers) + apart(byKey(a), byKey(b)) + (groupKey(a) !== groupKey(b) ? 1 : 0);
  }
  // How many choices the last link made or opened here does not hold.
  function unsaved(state) {
    const c = cloud();
    if (c && !failing) return 0;
    let last;
    try { last = decode((c ? c.base : read(LINK_KEY)) || ''); } catch { last = clean(null); }
    return differences(state, last);
  }
  const markSaved = state => write(LINK_KEY, encode(state));
  const linkFor = state => location.href.split('#')[0] + '#p=' + encode(state);

  /* ---------- the permanent link ----------
     cloud() is {id, version, base}: base is the last progress this browser and the
     service agreed on, which is what lets two devices' changes be merged. */
  function cloud() {
    try { const c = JSON.parse(read(CLOUD_KEY)); return c && /^[\w-]{22}$/.test(c.id) && c.base ? c : null; } catch { return null; }
  }
  const setCloud = (id, version, base) => write(CLOUD_KEY, JSON.stringify({ id, version, base }));
  const cloudLink = id => location.href.split('#')[0] + '#s=' + id;
  let failing = false, changed = () => {}, status = () => {};

  async function call(method, id, body) {
    const res = await fetch(SERVICE + (id ? '/' + id : ''), {
      method, keepalive: method !== 'GET', cache: 'no-store', body: body && JSON.stringify(body),
      headers: body ? { 'Content-Type': 'application/json' } : {}, signal: AbortSignal.timeout?.(10000)
    });
    const json = await res.json();   // a missing service answers with a web page, which throws here
    if (!res.ok && res.status !== 409) throw Object.assign(new Error(json.error), { status: res.status });
    return { conflict: res.status === 409, ...json };
  }

  // Keep every change made on either side since base. If both changed one thing, this browser wins.
  function merge(base, mine, theirs) {
    const pick = (b, m, t) => JSON.stringify(m) === JSON.stringify(b) ? t : m;
    const each = key => Object.fromEntries(Object.keys({ ...mine[key], ...theirs[key] })
      .map(id => [id, pick(base[key][id], mine[key][id], theirs[key][id])]).filter(([, r]) => r));
    const find = (s, name) => s.groups.find(g => g.name === name);
    const same = (a, b) => !!a === !!b && (!a || groupKey({ groups: [a] }) === groupKey({ groups: [b] }));
    const groups = [];
    new Set([...mine.groups, ...theirs.groups].map(g => g.name)).forEach(name => {
      const b = find(base, name), m = find(mine, name), t = find(theirs, name);
      if (same(m, b)) { if (t) groups.push(t); }
      else if (same(t, b) || !t || !m) { if (m) groups.push(m); else if (!same(t, b)) groups.push(t); }
      else groups.push({ ...m, members: [...new Set([...m.members, ...t.members])].filter(n => {
        const was = !!b?.members.includes(n);
        return pick(was, m.members.includes(n), t.members.includes(n));
      }) });
    });
    const list = (s, key) => s.lists.find(l => l.key === key);
    const lists = [...new Set([...mine.lists, ...theirs.lists].map(l => l.key))]
      .map(key => pick(list(base, key), list(mine, key), list(theirs, key))).filter(Boolean);
    const sets = s => [s.by, s.gens, s.games];
    const [by, gens, games] = pick(sets(base), sets(mine), sets(theirs));
    return clean({ ratings: each('ratings'), tiers: each('tiers'), scale: pick(base.scale, mine.scale, theirs.scale), groups, lists, by, gens, games, names: mine.names, order: mine.order });
  }
  // Fold what the service has into this browser.
  function takeIn(id, theirs) {
    const c = cloud(), before = encode(load());
    const merged = merge(decode(c.base), load(), decode(theirs.data));
    setCloud(id, theirs.version, theirs.data);
    if (encode(merged) !== before) { keep(merged); keepLists(merged.lists); changed(merged); }
  }

  let timer, busy = false, again = false, lastPull = 0;
  function syncSoon() { clearTimeout(timer); timer = setTimeout(sync, 2500); }
  async function sync({ pull = false } = {}) {
    clearTimeout(timer);
    if (!cloud()) return;
    if (busy) { again = true; return; }
    busy = true;
    const { id } = cloud();
    const here = () => cloud()?.id === id;
    try {
      if (pull) {
        lastPull = Date.now();
        const theirs = await call('GET', id);
        if (here() && theirs.version !== cloud().version) takeIn(id, theirs);
      }
      for (let tries = 0; tries < 4 && here(); tries++) {
        const data = encode(load()), c = cloud();
        if (data === c.base) break;
        const answer = await call('PUT', id, { data, version: c.version });
        if (!here()) break;
        if (answer.conflict) takeIn(id, answer);
        else setCloud(id, answer.version, data);
      }
      failing = false;
    } catch (e) {
      failing = true;
      if (e.status === 404 && here()) { delete memory[CLOUD_KEY]; try { localStorage.removeItem(CLOUD_KEY); } catch { /* memory only */ } }
      else timer = setTimeout(sync, 30000);
    }
    busy = false;
    status();
    if (again) { again = false; syncSoon(); }
  }
  // Leaving the page: send what's left without waiting for an answer.
  function flush() {
    const c = cloud();
    if (!c || busy) return;
    const data = encode(load());
    if (data !== c.base) call('PUT', c.id, { data, version: c.version }).then(a => { if (!a.conflict && cloud()?.id === c.id) setCloud(c.id, a.version, data); }).catch(() => {});
  }
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') flush();
    else if (Date.now() - lastPull > 5000) sync({ pull: true });
  });
  addEventListener('pagehide', flush);
  addEventListener('online', () => sync({ pull: true }));

  // Pages call this once: onChange(state) when another device's changes arrive, onStatus() after each sync.
  function start(onChange, onStatus) {
    changed = onChange;
    status = onStatus;
    receive(onChange);
    if (cloud() && !arriving) sync({ pull: true });
  }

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
    const n = count(state);
    const tops = state.lists.length;
    return `${n.toLocaleString('en-US')} sorted` + (tops ? `, ${tops} top ${tops === 1 ? 'five' : 'fives'}` : '') + (state.groups.length ? `, ${state.groups.length} ${state.groups.length === 1 ? 'category' : 'categories'}` : '');
  };

  // Make sure the service has this browser's progress.
  async function upload(state) {
    try {
      if (!cloud()) {
        const data = encode(state);
        const { id, version } = await call('POST', '', { data });
        setCloud(id, version, data);
        failing = false;
      } else await sync({ pull: true });
    } catch { /* the link will carry the progress itself */ }
  }
  /* ---------- the link for friends: they can look, but not change anything ---------- */
  async function openShare(done = () => {}) {
    if (openSave.busy) return;
    openSave.busy = true;
    const state = load(), page = new URL('view.html', location.href.split('#')[0]).href;
    let link = page + '#p=' + encode(state), live = false;
    await upload(state);
    try {
      const c = cloud();
      if (c && !failing) { link = page + '#v=' + (await call('POST', c.id + '/share', {})).share; live = true; }
    } catch { /* the snapshot will do */ }
    openSave.busy = false;
    done();
    const box = linkBox(link, 'Link for friends'), note = noteLine();
    const copy = button('Copy link', 'main-button', () => copyFrom(box, note));
    const d = dialog('Share', text(`Friends can see what you sorted and your top fives. They can\u2019t change anything.${live ? ' It stays up to date.' : ''}`),
      box, copy, ...(navigator.share ? [button('Send', 'wide-button', () => navigator.share({ title: 'Pok\u00e9mon Sorter', url: link }).catch(() => {}))] : []), note,
      button('Done', 'plain wide', () => d.close()));
    copy.focus();
  }
  const noteLine = () => { const p = make('p', { className: 'small' }); p.setAttribute('role', 'status'); return p; };
  function linkBox(link, label) {
    const box = make('input', { value: link, readOnly: true });
    box.setAttribute('aria-label', label);
    box.addEventListener('focus', () => box.select());
    return box;
  }
  async function copyFrom(box, note) {
    try { await navigator.clipboard.writeText(box.value); note.textContent = 'Copied.'; }
    catch { box.focus(); box.select(); note.textContent = 'Copy the link above.'; }
  }

  async function openSave(state, done = () => {}) {
    if (openSave.busy) return;
    openSave.busy = true;
    state = load();
    await upload(state);
    openSave.busy = false;
    const c = cloud(), link = c ? cloudLink(c.id) : linkFor(state);
    done();

    const box = linkBox(link, 'Your save link'), note = noteLine();
    if (c && failing) note.textContent = 'Offline. Changes will save when you reconnect.';
    const saved = () => { markSaved(state); done(); };
    const copy = button('Copy link', 'main-button', () => copyFrom(box, note).then(saved));
    const actions = make('div', { className: 'actions' }, copy);
    if (navigator.share) actions.append(button('Send', 'wide-button', () => navigator.share({ title: 'Pok\u00e9mon Sorter', url: link }).then(saved).catch(() => { /* cancelled */ })));
    const d = dialog('Save link',
      text(c ? `${sorted(load())}. This link updates automatically.`
        : `${sorted(state)}. This link saves your progress up to now.`),
      box, actions, note,
      make('p', { className: 'small', textContent: c ? 'Keep this one for yourself. Anyone with it can change your progress.'
        : 'Can\u2019t connect, so this link won\u2019t update.' }),
      button('Get a link for friends', 'wide-button', () => { d.close(); openShare(done); }),
      button('Done', 'plain wide', () => d.close()));
    copy.focus();
  }
  // What a link for friends shows.
  async function lookAt(hash) {
    const [, kind, code] = hash.match(/^#([pv])=(.+)$/) || [];
    if (!kind) throw Object.assign(new Error('no link'), { status: 404 });
    return decode(kind === 'p' ? decodeURIComponent(code) : (await call('GET', 'shared/' + code)).data);
  }

  function combine(mine, theirs) {
    const both = clean({ ...mine, ratings: { ...mine.ratings, ...theirs.ratings }, tiers: { ...mine.tiers, ...theirs.tiers } });
    theirs.groups.forEach(g => {
      const match = both.groups.find(m => m.name === g.name);
      if (match) match.members = [...new Set([...match.members, ...g.members])];
      else both.groups.push({ ...g, id: 'g' + (both.groups.length + 1) });
    });
    // As with ratings, the link's order wins; anyone only on this browser's list goes after it if there's room.
    theirs.lists.forEach(l => {
      const match = both.lists.find(m => m.key === l.key);
      if (match) Object.assign(match, l, { picks: [...new Set([...l.picks, ...match.picks])].slice(0, 10) });
      else both.lists.push(l);
    });
    return both;
  }
  // If this page was opened from a save link, bring that progress in. Never replaces anything silently.
  let arriving = false;
  async function receive(loaded) {
    const [, kind, code] = location.hash.match(/^#([ps])=(.+)$/) || [];
    if (!kind) return;
    const forget = () => history.replaceState(null, '', location.href.split('#')[0]);
    const problem = (title, message) => { const d = dialog(title, text(message), button('OK', 'main-button', () => d.close())); };
    if (kind === 's' && cloud()?.id === code) return sync({ pull: true });
    let theirs, found;
    if (kind === 's') {
      // The address keeps this link, so reloading or bookmarking the page still works.
      arriving = true;
      try { found = await call('GET', code); theirs = decode(found.data); }
      catch (e) {
        arriving = false;
        return e.status === 404 ? problem('Link not found', 'Nothing was changed.')
          : problem('Can\u2019t connect', 'Check your connection and reload. Nothing was changed.');
      }
      arriving = false;
    } else {
      forget();
      try { theirs = decode(decodeURIComponent(code)); }
      catch { return problem('Link not found', 'Nothing was changed.'); }
    }
    const mine = load();
    const use = (state, message) => {
      state.names = mine.names;
      state.order = mine.order;
      if (found) setCloud(code, found.version, found.data);
      if (![save(state), saveLists(state.lists)].every(Boolean)) message = 'This browser isn\u2019t saving. Keep your link.';
      markSaved(theirs);
      loaded(state);
      toast(message);
    };
    const nothingLost = ['ratings', 'tiers'].every(key => Object.keys(mine[key]).every(id => mine[key][id] === theirs[key][id]))
      && mine.groups.every(g => { const t = theirs.groups.find(x => x.name === g.name); return t && g.members.every(n => t.members.includes(n)); })
      && mine.lists.every(l => { const t = theirs.lists.find(x => x.key === l.key); return t && l.picks.every((n, i) => t.picks[i] === n); });
    if (nothingLost && (found || !cloud())) return use(theirs, `Loaded. ${sorted(theirs)}.`);
    const d = dialog('Which progress?',
      text(`Link: ${sorted(theirs)}. This browser: ${sorted(mine)}.`),
      button('Combine', 'main-button', () => { d.close(); use(combine(mine, theirs), 'Combined.'); }),
      make('p', { className: 'small', textContent: 'Where they differ, the link is used.' }),
      button('Use link', 'wide-button', () => { d.close(); use(theirs, 'Loaded.'); }),
      button('Use this browser', 'wide-button', () => { d.close(); forget(); }));
  }

  /* ---------- what a card says ---------- */
  const kindOf = id => { const [, , , , kind, , , special] = POKEMON[id - 1]; return kind + (special ? `, ${special === 2 ? 'Mythical' : 'Legendary'}` : ''); };
  function facts(id) {
    const [, gen, , , , dm, hg] = POKEMON[id - 1];
    const inches = Math.round(dm * 3.93701), pounds = hg * 0.220462;
    return [['Height', `${Math.floor(inches / 12)}\u2032 ${inches % 12}\u2033 (${dm / 10} m)`],
      ['Weight', `${pounds < 10 ? pounds.toFixed(1) : Math.round(pounds).toLocaleString('en-US')} lb (${hg / 10} kg)`],
      ['First appeared', `Generation ${gen}, ${REGIONS[gen - 1]}`]];
  }
  const children = POKEMON.map(() => []);
  POKEMON.forEach((p, i) => { if (p[8]) children[p[8] - 1].push(i + 1); });
  // The whole evolution family, one list per stage.
  function family(id) {
    let root = id;
    while (POKEMON[root - 1][8]) root = POKEMON[root - 1][8];
    const stages = [];
    for (let stage = [root]; stage.length; stage = stage.flatMap(n => children[n - 1])) stages.push(stage);
    return stages;
  }

  // What a preset top list is called. Its key is a word, 'gen1' or 'type9'.
  const listName = key => ({ all: 'Favorites', starters: 'Starters', legendary: 'Legendary and Mythical' })[key]
    || (key.startsWith('gen') ? `Generation ${key.slice(3)}` : TYPES[key.slice(4)]?.[0]);

  // A category someone named. Returns its id.
  function addGroup(state, name) {
    const n = 1 + Math.max(0, ...state.groups.map(g => +g.id.slice(1)));
    const color = COLORS.find(c => !state.groups.some(g => g.color === c)) || COLORS[n % COLORS.length];
    state.groups.push({ id: 'g' + n, name, color, members: [] });
    return 'g' + n;
  }

  // What the chosen packs are called, together.
  function packName(state) {
    const picked = state.by === 'gen' ? state.gens : state.games;
    if (!picked.length) return '';
    if (state.by === 'gen') return picked.length === 9 ? 'All generations' : picked.length === 1 ? `Generation ${picked[0]}` : `${picked.length} generations`;
    return picked.length === 1 ? POKEMON_GAMES[picked[0]][0] : `${picked.length} games`;
  }

  return { KEY, LISTS_KEY, saveLists, addGroup, packName, kindOf, facts, family, dialog, button, toast, labels, marks, REGIONS, COLORS, COLOR_NAMES, colorOf, TYPES, make, icon, load, save, canKeep, unsaved, openSave, openShare, lookAt, listName, start, receive, linkFor };
})();
