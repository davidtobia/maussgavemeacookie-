/* Progress shared by the Pokemon sorter, its game and the top lists.
   Saves to this browser as you go, and a moment later online too, with services/pokemon-saves.
   Typing the save's code on another device opens it there. So does its link (#s=...).
   If the service can't be reached, Save gives a link with a copy of the progress inside it instead (#p=...). */
const PokemonStore = (() => {
  const KEY = 'pokemon-sorter-v1', LINK_KEY = 'pokemon-sorter-link', CLOUD_KEY = 'pokemon-sorter-cloud', CODE_KEY = 'pokemon-save-code', LISTS_KEY = 'pokemon-top-lists', PARTY_KEY = 'pokemon-party', SONGS_KEY = 'pokemon-songs', DECKS_KEY = 'pokemon-decks', PLAY_KEY = 'pokemon-play';
  const SERVICE = '/api/pokemon-saves';
  const RATINGS = { up: 'Thumbs up', meh: 'Neutral', down: 'Thumbs down' };
  const TIERS = { S: 'S tier', A: 'A tier', B: 'B tier', C: 'C tier', D: 'D tier', F: 'F tier' };
  // Two separate scales, so switching between them never loses a choice on either.
  const labels = state => state.scale === 'tiers' ? TIERS : RATINGS;
  const marks = state => state.scale === 'tiers' ? state.tiers : state.ratings;
  // S tier isn't offered any more. Whatever was put there before stays there, and shows as its own row until it's moved.
  const { S, ...OFFERED } = TIERS;
  const offered = state => state.scale === 'tiers' ? OFFERED : RATINGS;
  const ranks = state => state.scale === 'tiers' && !Object.values(state.tiers).includes('S') ? OFFERED : labels(state);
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
  // Drawn on a 12 by 12 grid, like the menus.
  const THUMB = 'M12 0h4v2h-4zM10 2h6v2h-6zM10 4h6v2h-6zM8 6h8v2h-8zM8 8h14v2h-14zM0 10h6v2h-6zM8 10h16v2h-16zM0 12h6v2h-6zM8 12h14v2h-14zM0 14h6v2h-6zM8 14h16v2h-16zM0 16h6v2h-6zM8 16h14v2h-14zM0 18h6v2h-6zM8 18h16v2h-16zM0 20h6v2h-6zM8 20h14v2h-14zM8 22h10v2h-10z';
  const ICONS = {
    up: THUMB, down: THUMB,
    meh: 'M2 8h20v2h-20zM2 10h20v2h-20zM2 12h20v2h-20zM2 14h20v2h-20z',
    look: 'M6 0h8v2h-8zM4 2h4v2h-4zM12 2h4v2h-4zM2 4h4v2h-4zM14 4h4v2h-4zM2 6h2v2h-2zM16 6h2v2h-2zM2 8h2v2h-2zM16 8h2v2h-2zM2 10h4v2h-4zM14 10h4v2h-4zM4 12h4v2h-4zM12 12h6v2h-6zM6 14h14v2h-14zM14 16h8v2h-8zM16 18h8v2h-8zM18 20h6v2h-6z',
    select: 'M0 0h6v2h-6zM8 0h8v2h-8zM18 0h6v2h-6zM0 2h2v2h-2zM22 2h2v2h-2zM0 4h2v2h-2zM22 4h2v2h-2zM0 8h2v2h-2zM22 8h2v2h-2zM0 10h2v2h-2zM22 10h2v2h-2zM0 12h2v2h-2zM22 12h2v2h-2zM0 14h2v2h-2zM22 14h2v2h-2zM0 18h2v2h-2zM22 18h2v2h-2zM0 20h2v2h-2zM22 20h2v2h-2zM0 22h6v2h-6zM8 22h8v2h-8zM18 22h6v2h-6z',
    remove: 'M0 0h4v2h-4zM20 0h4v2h-4zM2 2h4v2h-4zM18 2h4v2h-4zM4 4h4v2h-4zM16 4h4v2h-4zM6 6h4v2h-4zM14 6h4v2h-4zM8 8h8v2h-8zM10 10h4v2h-4zM8 12h8v2h-8zM6 14h4v2h-4zM14 14h4v2h-4zM4 16h4v2h-4zM16 16h4v2h-4zM2 18h4v2h-4zM18 18h4v2h-4zM0 20h4v2h-4zM20 20h4v2h-4z',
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

  /* ---------- how the sorter is laid out ----------
     Everything a Pokemon can be sorted by or shown with. 'number' is the generation, from before there were others. */
  const FIELDS = ['dex', 'name', 'type', 'number', 'category', 'height', 'weight', 'color', 'stage', 'special', 'ability', 'groups',
    'hp', 'attack', 'defense', 'spattack', 'spdefense', 'speed', 'total', 'catch', 'rating'];
  const RANGED = ['dex', 'height', 'weight', 'hp', 'attack', 'defense', 'spattack', 'spdefense', 'speed', 'total', 'catch'];
  const COLUMNS = ['dex', 'type', 'height', 'weight', 'total'];
  function cleanFilter(raw) {
    const f = {}, some = (key, ok) => { const list = Array.isArray(raw?.[key]) ? [...new Set(raw[key].filter(ok))] : []; if (list.length) f[key] = list; };
    const within = top => n => Number.isInteger(n) && n >= 0 && n < top;
    some('types', within(TYPES.length));
    if (f.types && raw.both === true) f.both = true;
    some('stages', within(5));
    some('special', within(3));
    some('colors', within(COLOR_NAMES.length));
    if (typeof raw?.ability === 'string' && /^[\w '()-]{2,30}$/.test(raw.ability)) f.ability = raw.ability;
    const edge = n => typeof n === 'number' && Number.isFinite(n) && n >= 0 ? n : null;
    const ranges = (Array.isArray(raw?.ranges) ? raw.ranges : []).filter(r => Array.isArray(r) && RANGED.includes(r[0])).slice(0, 8).map(([key, low, high]) => [key, edge(low), edge(high)]);
    if (ranges.length) f.ranges = ranges;
    return f;
  }
  function cleanLook(raw) {
    const cols = Array.isArray(raw?.cols) ? [...new Set(raw.cols.filter(c => FIELDS.includes(c) && c !== 'name' && c !== 'rating'))] : [...COLUMNS];
    return { table: raw?.table === true, desc: raw?.desc === true, then: FIELDS.includes(raw?.then) ? raw.then : '', thenDesc: raw?.thenDesc === true, metric: raw?.metric === true, cols, filter: cleanFilter(raw?.filter) };
  }
  const cleanSets = raw => ({
    by: raw.by === 'game' ? 'game' : 'gen',
    gens: Array.isArray(raw.gens) ? raw.gens.filter(n => Number.isInteger(n) && n >= 1 && n <= 9) : [1],
    games: Array.isArray(raw.games) ? raw.games.filter(n => Number.isInteger(n) && POKEMON_GAMES[n]) : []
  });
  const cleanOrder = order => FIELDS.includes(order) ? order : 'number';

  /* Going out: who is at the club, the rave and camping, what they wear and do, and the song made for each place.
     Names of outfits and activities are only checked for their shape here; pages skip any they don't know. */
  const PLACES = ['club', 'rave', 'camp'], MOST_OUT = 12, SIGNATURES = ['4/4', '3/4', '6/8', '5/4', '7/8'], FULL_SONG = 2880, MOST_SONGS = 30, SONG_ROOM = 8400;
  const NOTE = /^(?:[0-9a-z]{2}[0-9a-z]{2}[0-9a-z]{2}){0,96}$/, DRUM = /^[0-9a-f]{0,20}$/;   // a note: when, which, how long. A drum: a bit for each step.
  const between = (n, low, high, usual) => Number.isInteger(n) && n >= low && n <= high ? n : usual;
  const songName = name => typeof name === 'string' ? name.trim().slice(0, 24) : '';
  function cleanSong(raw) {
    if (!raw || typeof raw !== 'object' || !Array.isArray(raw.tracks)) return null;
    const word = w => typeof w === 'string' && /^[a-z0-9]{1,12}$/.test(w);
    const tracks = raw.tracks.filter(t => t && word(t.sound) && (Array.isArray(t.drums) ? t.drums.length <= 8 && t.drums.every(d => DRUM.test(d)) : typeof t.notes === 'string' && NOTE.test(t.notes))).slice(0, 8)
      .map(t => ({ sound: t.sound, ...(Array.isArray(t.drums) ? { drums: [...t.drums] } : { notes: t.notes }), vol: between(t.vol, 0, 100, 70), pan: between(t.pan, -50, 50, 0), echo: between(t.echo, 0, 100, 0), verb: between(t.verb, 0, 100, 0), cut: between(t.cut, 0, 100, 100), ...(t.mute === true ? { mute: true } : {}), ...(word(t.pat) ? { pat: t.pat } : {}) }));
    let room = FULL_SONG;
    tracks.forEach(t => { if (t.notes) { t.notes = t.notes.slice(0, Math.floor(room / 6) * 6); room -= t.notes.length; } });
    return { theme: word(raw.theme) ? raw.theme : 'house', bpm: between(raw.bpm, 60, 200, 120), sig: SIGNATURES.includes(raw.sig) ? raw.sig : '4/4', key: between(raw.key, 0, 11, 0), minor: raw.minor !== false, swing: between(raw.swing, 0, 60, 0),
      chords: Array.isArray(raw.chords) && raw.chords.length === 4 ? raw.chords.map(n => between(n, 0, 6, 0)) : [0, 0, 0, 0], tracks, ...(songName(raw.name) ? { name: songName(raw.name) } : {}) };
  }
  // Songs someone named and saved: { id, name, song }. It's null until the first one, so a save from before songs isn't taken to mean they were deleted.
  function cleanSongs(raw) {
    if (!Array.isArray(raw)) return null;
    const songs = [];
    raw.forEach(s => { const name = songName(s?.name), song = cleanSong(s?.song); if (name && song && /^[a-z0-9]{6}$/.test(s.id) && songs.length < MOST_SONGS && !songs.some(x => x.id === s.id)) { delete song.name; songs.push({ id: s.id, name, song }); } });
    return songs;
  }
  function cleanParty(raw) {
    const party = { who: [], songs: {} }, word = w => typeof w === 'string' && /^[a-z]{2,12}$/.test(w);
    (Array.isArray(raw?.who) ? raw.who : []).forEach(w => {
      if (!w || !Number.isInteger(w.id) || w.id < 1 || w.id > POKEMON.length || !PLACES.includes(w.at)) return;
      if (party.who.some(x => x.id === w.id) || party.who.filter(x => x.at === w.at).length >= MOST_OUT) return;
      const one = { id: w.id, at: w.at };
      ['outfit', 'color', 'hat', 'hatColor', 'extra', 'extraColor', 'act'].forEach(k => { if (word(w[k])) one[k] = w[k]; });
      if (Array.isArray(w.spot) && w.spot.length === 2 && w.spot.every(n => Number.isInteger(n) && n >= 0 && n <= 100)) one.spot = [...w.spot];
      if (w.dj === true && !party.who.some(x => x.at === w.at && x.dj)) one.dj = true;
      party.who.push(one);
    });
    PLACES.forEach(p => { const song = cleanSong(raw?.songs?.[p]); if (song) party.songs[p] = song; });
    return party;
  }
  // The same in as little room as possible, for save links. Words are listed once, and each note is three characters: when, counted from the note before it, which and how long.
  const WEAR = ['outfit', 'color', 'hat', 'hatColor', 'extra', 'extraColor', 'act'], TWO = n => n.toString(36).padStart(2, '0');
  const packNotes = text => { let last = 0; return (text.match(/.{6}/g) || []).map(n => { const [when, which, long] = [0, 2, 4].map(i => parseInt(n.slice(i, i + 2), 36)), gap = when - last; last = when; return String.fromCharCode(35 + gap, 35 + which, 35 + long); }).join(''); };
  const spreadNotes = text => { let last = 0; return (text.match(/.../gs) || []).map(n => { last += n.charCodeAt(0) - 35; return TWO(last) + TWO(n.charCodeAt(1) - 35) + TWO(n.charCodeAt(2) - 35); }).join(''); };
  const packSong = s => [s.theme, s.bpm, SIGNATURES.indexOf(s.sig), s.key, s.minor ? 1 : 0, s.swing, s.chords, s.tracks.map(t => [t.sound, t.drums || packNotes(t.notes), t.vol, t.pan, t.echo, t.verb, t.cut, t.mute ? 1 : 0, t.pat || '']), s.name || ''];
  const unpackSong = ([theme, bpm, sig, key, minor, swing, chords, tracks, name], notes = spreadNotes) => ({ theme, bpm, sig: SIGNATURES[sig], key, minor: !!minor, swing, chords, name,
    tracks: tracks.map(([sound, part, vol, pan, echo, verb, cut, mute, pat]) => ({ sound, ...(Array.isArray(part) ? { drums: part } : { notes: notes(part) }), vol, pan, echo, verb, cut, mute: !!mute, pat })) });
  // The songs of the places, and the saved ones, each made small by pokemon-pack.js.
  const packSongs = s => [PokemonPack.zip(JSON.stringify(PLACES.map(p => s.party.songs[p] ? packSong(s.party.songs[p]) : 0))), s.songs ? PokemonPack.zip(JSON.stringify(s.songs.map(x => [x.id, packSong({ ...x.song, name: x.name })]))) : 0];
  // How much of a save the songs take up. Everything else has to fit beside them.
  const songsSize = s => Math.ceil(packSongs(s).join('').length * 4 / 3);
  const songsFit = s => songsSize(s) <= SONG_ROOM;
  // How notes were kept on the day this first came out.
  const unpackNotes = text => [...text].map(ch => TWO(ch.charCodeAt(0) - 35)).join('');
  function packParty({ who }) {
    const words = [], word = w => w === undefined ? -1 : words.includes(w) ? words.indexOf(w) : words.push(w) - 1;
    return [who.map(w => [w.id, PLACES.indexOf(w.at), w.dj ? 1 : 0, ...(w.spot || [-1, -1]), ...WEAR.map(k => word(w[k]))]), words, []];
  }
  function unpackParty(packed, songs) {
    if (!packed) return null;
    const [who, words, first = []] = packed;
    return { who: who.map(([id, at, dj, x, y, ...wear]) => ({ id, at: PLACES[at], dj: !!dj, spot: x < 0 ? null : [x, y], ...Object.fromEntries(WEAR.map((k, i) => [k, words[wear[i]]])) })),
      songs: Object.fromEntries(PLACES.flatMap((p, i) => songs?.[i] ? [[p, unpackSong(songs[i])]] : first[i] ? [[p, unpackSong(first[i], unpackNotes)]] : [])) };
  }
  // Songs that can't be read never stop the rest of a save from being read.
  function unpackSongs(packed) {
    try { const [places, mine] = packed.map(z => z ? JSON.parse(PokemonPack.unzip(z)) : null); return { places, mine: mine?.map(([id, s]) => { const song = unpackSong(s); return { id, name: song.name, song }; }) }; }
    catch { return {}; }
  }

  /* The mini games: decks someone made, and what they've done with them.
     A deck: { id, name, who: [ids], slots: [54 ids or 0] }. A slot is a playing card: 13 each of hearts, clubs, diamonds and spades from ace to king, then two jokers.
     Play: { stats: { game: [played, won, best] }, mons: { id: [played, won, coins] }, story: { hero, step, money, flags }, quest }.
     quest is the one picked as the primary quest in the journal, and is only there once someone has picked. Everything else in the journal is worked out from the rest.
     Like songs, both are null until there are some, so a save from before them isn't taken to mean they were deleted. */
  const FULL_DECK = 54, MOST_DECKS = 8, MOST_MONS = 150;
  const known = n => Number.isInteger(n) && n >= 1 && n <= POKEMON.length;
  function cleanDecks(raw) {
    if (!Array.isArray(raw)) return null;
    const decks = [];
    raw.forEach(d => {
      const name = songName(d?.name);
      if (!name || !/^[a-z0-9]{6}$/.test(d.id) || !Array.isArray(d.who) || decks.length >= MOST_DECKS || decks.some(x => x.id === d.id)) return;
      const who = [...new Set(d.who.filter(known))].slice(0, FULL_DECK), used = new Set();
      const slots = Array.from({ length: FULL_DECK }, (_, i) => { const id = d.slots?.[i]; if (!who.includes(id) || used.has(id)) return 0; used.add(id); return id; });
      decks.push({ id: d.id, name, who, slots });
    });
    return decks;
  }
  function cleanPlay(raw) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
    const three = v => Array.isArray(v) && v.length === 3 && v.every(n => Number.isInteger(n) && n >= 0 && n <= 999999), play = { stats: {}, mons: {}, story: null, cards: {} };
    // Cards won: { id: [which of the 8 styles, one bit each, the one in use from 1, or 0 for plain] }.
    Object.entries(raw.cards || {}).filter(([id, v]) => known(+id) && Array.isArray(v) && Number.isInteger(v[0]) && v[0] > 0 && v[0] < 256).slice(0, 600).forEach(([id, [mask, used]]) => { play.cards[+id] = [mask, Number.isInteger(used) && used > 0 && used < 9 && mask & 1 << used - 1 ? used : 0]; });
    Object.entries(raw.stats || {}).slice(0, 40).forEach(([key, v]) => { if (/^[a-z]{2,12}$/.test(key) && three(v)) play.stats[key] = [...v]; });
    Object.entries(raw.mons || {}).filter(([id, v]) => known(+id) && three(v)).sort((a, b) => b[1][0] - a[1][0]).slice(0, MOST_MONS).forEach(([id, v]) => { play.mons[+id] = [...v]; });
    const t = raw.story;
    if (t && known(t.hero)) play.story = { hero: t.hero, step: between(t.step, 0, 99, 0), money: between(t.money, 0, 999999, 0), flags: Array.isArray(t.flags) ? [...new Set(t.flags.filter(f => /^[a-z0-9]{1,12}$/.test(f)))].slice(0, 600) : [] };
    if (typeof raw.quest === 'string' && /^[a-z]{2,12}$/.test(raw.quest)) play.quest = raw.quest;
    return play;
  }
  const packDecks = decks => decks ? decks.map(d => [d.id, d.name, d.who.map(TWO).join(''), d.slots.map(id => TWO(id ? d.who.indexOf(id) + 1 : 0)).join('').replace(/0+$/, '')]) : 0;
  const pairs = text => (text.match(/../g) || []).map(n => parseInt(n, 36));
  const unpackDecks = packed => packed ? packed.map(([id, name, who, slots]) => { const ids = pairs(who); return { id, name, who: ids, slots: pairs(slots.length % 2 ? slots + '0' : slots).map(n => ids[n - 1] || 0) }; }) : null;
  const packPlay = p => p ? [p.stats, Object.entries(p.mons).map(([id, v]) => [+id, ...v].map(n => n.toString(36)).join(' ')).join(), p.story ? [p.story.hero, p.story.step, p.story.money, p.story.flags.join(' ')] : 0, ...(Object.keys(p.cards || {}).length || p.quest ? [Object.entries(p.cards).map(([id, v]) => [+id, ...v].map(n => n.toString(36)).join(' ')).join()] : []), ...(p.quest ? [p.quest] : [])] : 0;
  const unpackPlay = packed => packed ? { stats: packed[0], mons: Object.fromEntries((packed[1] ? packed[1].split(',') : []).map(line => { const [id, ...v] = line.split(' ').map(n => parseInt(n, 36)); return [id, v]; })),
    story: packed[2] ? { hero: packed[2][0], step: packed[2][1], money: packed[2][2], flags: packed[2][3].split(' ').filter(Boolean) } : null, cards: Object.fromEntries((packed[3] ? packed[3].split(',') : []).map(line => { const [id, ...v] = line.split(' ').map(n => parseInt(n, 36)); return [id, v]; })), ...(packed[4] ? { quest: packed[4] } : {}) } : null;
  // Two copies of one deck: the first one's, with anyone only in the other added while there's room.
  const joinDeck = (a, b) => !a || !b ? a || b : { ...a, who: [...new Set([...a.who, ...b.who])].slice(0, FULL_DECK), slots: a.slots.map((id, i) => id || (b.slots[i] && !a.slots.includes(b.slots[i]) ? b.slots[i] : 0)) };
  const joinDecks = (a, b) => a || b ? cleanDecks([...(a || []).map(d => joinDeck(d, b?.find(x => x.id === d.id))), ...(b || []).filter(d => !a?.some(x => x.id === d.id))]) : null;
  const further = (a, b) => !a || b && b.step > a.step ? b : a;
  // Every card either one has. The style in use is the first one's, unless only the other picked one.
  const joinCards = (a = {}, b = {}) => Object.fromEntries(Object.keys({ ...a, ...b }).map(id => [id, [(a[id]?.[0] || 0) | (b[id]?.[0] || 0), a[id] ? a[id][1] : b[id][1]]]));
  // The primary quest: the first one's, or whichever there is.
  const oneQuest = (...picks) => { const quest = picks.find(Boolean); return quest ? { quest } : {}; };
  // Counts from two places that may or may not have the same games in them: the larger of each, so nothing is lost or counted twice.
  function joinPlay(a, b) {
    if (!a || !b) return a || b;
    const most = (x, y) => Object.fromEntries(Object.keys({ ...x, ...y }).map(k => [k, [0, 1, 2].map(i => Math.max(x[k]?.[i] || 0, y[k]?.[i] || 0))]));
    return { stats: most(a.stats, b.stats), mons: most(a.mons, b.mons), story: further(a.story, b.story), cards: joinCards(a.cards, b.cards), ...oneQuest(a.quest, b.quest) };
  }
  // Two phones that went on from the same save: what each one added is added up.
  function mergePlay(base, mine, theirs) {
    if (!base || !mine || !theirs) return joinPlay(mine, theirs);
    const sum = (b, m, t, best) => Object.fromEntries(Object.keys({ ...m, ...t }).map(k => [k, [0, 1, 2].map(i => { const [x, y, z] = [b, m, t].map(s => s[k]?.[i] || 0); return best && i === 2 ? Math.max(y, z) : Math.max(y, z, y + z - x); })]));
    const same = JSON.stringify(mine.story) === JSON.stringify(base.story);
    return { stats: sum(base.stats, mine.stats, theirs.stats, true), mons: sum(base.mons, mine.mons, theirs.mons), story: same ? theirs.story : JSON.stringify(theirs.story) === JSON.stringify(base.story) ? mine.story : further(mine.story, theirs.story), cards: joinCards(mine.cards, theirs.cards),
      ...(mine.quest === base.quest ? oneQuest(theirs.quest, mine.quest) : oneQuest(mine.quest, theirs.quest)) };
  }
  const outside = s => s.party.who.length > 0 || Object.keys(s.party.songs).length > 0 || !!s.songs || !!s.decks || !!s.play;

  // Rebuild from untrusted data (storage or a link), keeping only what is valid.
  function clean(raw) {
    const s = { ratings: {}, tiers: {}, scale: 'thumbs', groups: [], lists: [], by: 'gen', gens: [1], games: [], names: true, order: 'number', look: cleanLook(null), views: [], party: cleanParty(null), songs: null, decks: null, play: null };
    if (!raw || typeof raw !== 'object') return s;
    const validId = n => Number.isInteger(n) && n >= 1 && n <= POKEMON.length;
    for (const [id, r] of Object.entries(raw.ratings || {})) {
      if (validId(+id) && Object.hasOwn(RATINGS, r)) s.ratings[+id] = r;
    }
    for (const [id, t] of Object.entries(raw.tiers || {})) {
      if (validId(+id) && Object.hasOwn(TIERS, t)) s.tiers[+id] = t;
    }
    if (raw.scale === 'tiers') s.scale = 'tiers';
    // A category keeps its id, so a page that is open still means the same one after another is deleted.
    const isId = id => /^g\d{1,4}$/.test(id), had = new Set(Array.isArray(raw.groups) ? raw.groups.map(g => g?.id).filter(isId) : []), used = new Set();
    const idFor = id => { if (!isId(id) || used.has(id)) { let n = 1; while (had.has('g' + n) || used.has('g' + n)) n++; id = 'g' + n; } used.add(id); return id; };
    if (Array.isArray(raw.groups)) raw.groups.forEach(g => {
      if (!g || typeof g.name !== 'string' || !g.name.trim() || !Array.isArray(g.members)) return;
      s.groups.push({
        id: idFor(g.id),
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
    Object.assign(s, cleanSets(raw));
    s.names = raw.names !== false;
    s.order = cleanOrder(raw.order);
    s.look = cleanLook(raw.look);
    s.party = cleanParty(raw.party);
    s.songs = cleanSongs(raw.songs);
    s.decks = cleanDecks(raw.decks);
    s.play = cleanPlay(raw.play);
    // Views someone saved: a name, which Pokemon are included, and how they're laid out.
    if (Array.isArray(raw.views)) raw.views.forEach(v => {
      const name = typeof v?.name === 'string' ? v.name.trim().slice(0, 30) : '';
      if (name && s.views.length < 20 && !s.views.some(x => x.name === name)) s.views.push({ name, order: cleanOrder(v.order), ...cleanSets(v), ...cleanLook(v) });
    });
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
    return clean({ ...parse(KEY), lists: parse(LISTS_KEY), party: parse(PARTY_KEY), songs: parse(SONGS_KEY), decks: parse(DECKS_KEY), play: parse(PLAY_KEY) });
  }
  // Lists and who went out are stored apart from the ratings, so a page left open in another tab can't put old ones back.
  const keep = ({ lists, party, songs, decks, play, ...rest }) => write(KEY, JSON.stringify(rest));
  const keepLists = lists => write(LISTS_KEY, JSON.stringify(lists));
  const keepParty = party => write(PARTY_KEY, JSON.stringify(party));
  const keepSongs = songs => !songs || write(SONGS_KEY, JSON.stringify(songs));
  const keepDecks = decks => !decks || write(DECKS_KEY, JSON.stringify(decks));
  const keepPlay = play => !play || write(PLAY_KEY, JSON.stringify(play));
  function canKeep() {
    try { localStorage.setItem(KEY + '-test', '1'); localStorage.removeItem(KEY + '-test'); return true; } catch { return false; }
  }
  const count = state => new Set([...Object.keys(state.ratings), ...Object.keys(state.tiers)]).size;
  let asked = false;
  // Tells the page something was saved, for the journal to see whether a quest moved on.
  const told = () => dispatchEvent(new Event('pokemon-saved'));
  // Returns false when the browser isn't storing it.
  function save(state) {
    if (!asked && count(state)) {
      asked = true;
      navigator.storage?.persist?.().catch(() => {});   // ask the browser not to clear this page's data
    }
    const kept = keep(state);
    told();
    syncSoon();
    return kept;
  }
  function saveLists(lists) {
    const kept = keepLists(lists);
    told();
    syncSoon();
    return kept;
  }

  function saveSongs(songs) {
    const kept = keepSongs(songs);
    told();
    syncSoon();
    return kept;
  }
  function saveDecks(decks) {
    const kept = keepDecks(decks);
    told();
    syncSoon();
    return kept;
  }
  function savePlay(play) {
    const kept = keepPlay(play);
    told();
    syncSoon();
    return kept;
  }
  function saveParty(party) {
    const kept = keepParty(party);
    told();
    syncSoon();
    return kept;
  }

  /* ---------- links: version + ratings + groups, chosen sets and tiers ----------
     Version 2 adds tiers and 3 adds top lists. Older pages refuse a newer version, so they can't drop anything.
     Saved views, then who went out and songs, then the mini games go at the end of version 3, because the service only takes versions 1 to 3. */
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
    const listed = state.lists.length > 0 || state.views.length > 0 || outside(state);
    const tiered = state.scale === 'tiers' || Object.keys(state.tiers).length > 0;
    const rest = JSON.stringify([groups, state.by, state.gens, state.games, ...(tiered || listed ? [state.scale, packTiers(state.tiers)] : []),
      ...(listed ? [state.lists.map(l => [l.key, l.name, l.size, l.picks])] : []), ...(state.views.length || outside(state) ? [state.views] : []), ...(outside(state) ? [packParty(state.party), packSongs(state)] : []), ...(state.decks || state.play ? [[packDecks(state.decks), packPlay(state.play)]] : [])]);
    return `${listed ? 3 : tiered ? 2 : 1}.${to64(bytes.subarray(0, end))}.${to64(new TextEncoder().encode(rest))}`;
  }
  function decode(text) {
    const [version, ratingText, restText] = text.split('.');
    if (!/^[123]$/.test(version) || !restText) throw new Error('not a save link');
    const ratings = {};
    from64(ratingText).forEach((byte, i) => {
      for (let j = 0; j < 4; j++) { const r = CODES[(byte >> (j * 2)) & 3]; if (r) ratings[i * 4 + j + 1] = r; }
    });
    const [groups, by, gens, games, scale, tiers = '', lists = [], views = [], party = null, packed = null, minis = null] = JSON.parse(new TextDecoder().decode(from64(restText)));
    const songs = packed ? unpackSongs(packed) : {};
    return clean({ ratings, tiers: unpackTiers(tiers), scale, by, gens, games, views, party: unpackParty(party, songs.places), songs: songs.mine, decks: unpackDecks(minis?.[0]), play: unpackPlay(minis?.[1]), lists: lists.map(([key, name, size, picks]) => ({ key, name, size, picks })), groups: groups.map(([name, color, gaps]) => {
      let last = 0;
      return { name, color: COLORS[color], members: gaps.map(gap => last += gap) };
    }) });
  }
  const groupKey = s => JSON.stringify(s.groups.map(g => [g.name, [...g.members].sort((a, b) => a - b)]));
  function differences(a, b) {
    const apart = (x, y) => Object.keys({ ...x, ...y }).filter(id => x[id] !== y[id]).length;
    const byKey = s => Object.fromEntries(s.lists.map(l => [l.key, JSON.stringify(l)]));
    return apart(a.ratings, b.ratings) + apart(a.tiers, b.tiers) + apart(byKey(a), byKey(b)) + (groupKey(a) !== groupKey(b) ? 1 : 0) + (JSON.stringify(a.views) !== JSON.stringify(b.views) ? 1 : 0) + (JSON.stringify([a.party, a.songs, a.decks, a.play]) !== JSON.stringify([b.party, b.songs, b.decks, b.play]) ? 1 : 0);
  }
  // How many choices the last link made or opened here does not hold.
  function unsaved(state) {
    const c = cloud();
    if (c && worth(state) && !myCode()?.seen) return count(state) || 1;   // it's online, but they don't have the code yet
    if (c && !failing) return 0;
    let last;
    try { last = decode((c ? c.base : read(LINK_KEY)) || ''); } catch { last = clean(null); }
    return differences(state, last);
  }
  // Whether they've seen their code, or taken a link.
  const linked = () => !!myCode()?.seen || !!read(LINK_KEY);
  const markSaved = state => write(LINK_KEY, encode(state));
  const linkFor = state => location.href.split('#')[0] + '#p=' + encode(state);

  /* ---------- the permanent link ----------
     cloud() is {id, version, base}: base is the last progress this browser and the
     service agreed on, which is what lets two devices' changes be merged. */
  function cloud() {
    try { const c = JSON.parse(read(CLOUD_KEY)); return c && /^[\w-]{22}$/.test(c.id) && c.base ? c : null; } catch { return null; }
  }
  /* Call this after storing what the record describes. If the browser had no room for that, the record isn't stored
     either: beside older picks it would make them look like new changes, and the next sync would undo the real ones. */
  function setCloud(id, version, base) {
    const value = JSON.stringify({ id, version, base });
    if ([KEY, LISTS_KEY, PARTY_KEY, SONGS_KEY, DECKS_KEY, PLAY_KEY].some(key => key in memory)) memory[CLOUD_KEY] = value; else write(CLOUD_KEY, value);
  }
  // The code of this browser's save: { id, code, own, name, pin, seen }. pin is only there if it was typed here, seen once it's been shown.
  function myCode() {
    try { const n = JSON.parse(read(CODE_KEY)); return n?.code && n.id === cloud()?.id ? n : null; } catch { return null; }
  }
  function keepCode(id, from, more) {
    if (!from?.code) return;
    let was = null;
    try { was = JSON.parse(read(CODE_KEY)); } catch { /* none yet */ }
    const same = was?.id === id && was.code === from.code;
    write(CODE_KEY, JSON.stringify({ id, code: from.code, own: !!from.own, name: from.name || '', ...(same ? { pin: was.pin, seen: was.seen } : {}), ...more }));
  }
  // Enough to be worth keeping online.
  const worth = s => count(s) >= 5 || s.lists.some(l => l.picks.length) || s.groups.length > 0 || outside(s);
  const cloudLink = id => location.href.split('#')[0] + '#s=' + id;
  let failing = false, arriving = false, changed = () => {}, status = () => {};

  async function call(method, id, body) {
    const res = await fetch(SERVICE + (id ? '/' + id : ''), {
      method, keepalive: method !== 'GET', cache: 'no-store', body: body && JSON.stringify(body),
      headers: body ? { 'Content-Type': 'application/json' } : {}, signal: AbortSignal.timeout?.(10000)
    });
    const json = await res.json();   // a missing service answers with a web page, which throws here
    if (!res.ok && res.status !== 409) throw Object.assign(new Error(json.error), { status: res.status, answer: json });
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
    // A category goes by its name here. Keep the id this browser knows it by.
    groups.forEach((g, i) => { groups[i] = { ...g, id: find(mine, g.name)?.id }; });
    const list = (s, key) => s.lists.find(l => l.key === key);
    // One top list changed on both sides: everything added stays and everything taken out goes. This browser's order is used, unless only the other one moved things.
    const joinList = (b, m, t) => {
      if (JSON.stringify(m) === JSON.stringify(b)) return t;
      if (JSON.stringify(t) === JSON.stringify(b)) return m;
      if (!m || !t) return m || t;
      const was = b?.picks || [], stays = id => pick(was.includes(id), m.picks.includes(id), t.picks.includes(id));
      const moved = l => was.filter(id => l.picks.includes(id)).join() !== l.picks.filter(id => was.includes(id)).join();
      const [first, second] = !moved(m) && moved(t) ? [t, m] : [m, t];
      return { ...m, name: pick(b?.name, m.name, t.name), size: pick(b?.size, m.size, t.size), picks: [...new Set([...first.picks, ...second.picks])].filter(stays) };
    };
    const lists = [...new Set([...mine.lists, ...theirs.lists].map(l => l.key))]
      .map(key => joinList(list(base, key), list(mine, key), list(theirs, key))).filter(Boolean);
    const saved = (s, name) => s.views.find(v => v.name === name);
    const views = [...new Set([...mine.views, ...theirs.views].map(v => v.name))]
      .map(name => pick(saved(base, name), saved(mine, name), saved(theirs, name))).filter(Boolean);
    const out = (s, id) => s.party.who.find(w => w.id === id), song = (s, p) => s.party.songs[p];
    // A page from before songs could be saved leaves them out, which doesn't mean they were deleted.
    const before = !theirs.songs && !!base.songs, songIn = (s, id) => s.songs?.find(x => x.id === id);
    if (before) theirs = { ...theirs, songs: base.songs, party: { ...theirs.party, songs: { ...base.party.songs, ...theirs.party.songs } } };
    const songs = mine.songs || theirs.songs ? [...new Set([...(mine.songs || []), ...(theirs.songs || [])].map(x => x.id))].map(id => pick(songIn(base, id), songIn(mine, id), songIn(theirs, id))).filter(Boolean) : null;
    const party = { who: [...new Set([...mine.party.who, ...theirs.party.who].map(w => w.id))].map(id => pick(out(base, id), out(mine, id), out(theirs, id))).filter(Boolean),
      songs: Object.fromEntries(PLACES.map(p => [p, pick(song(base, p), song(mine, p), song(theirs, p))]).filter(([, s]) => s)) };
    // The same goes for decks and what was played.
    const deckIn = (s, id) => s.decks?.find(x => x.id === id), theirDecks = theirs.decks || base.decks;
    const decks = mine.decks || theirDecks ? [...new Set([...(mine.decks || []), ...(theirDecks || [])].map(d => d.id))].map(id => {
      const [b, m, t] = [deckIn(base, id), deckIn(mine, id), theirDecks?.find(x => x.id === id)], [bj, mj, tj] = [b, m, t].map(d => JSON.stringify(d));
      return mj === bj ? t : tj === bj || !t ? m : m ? joinDeck(m, t) : t;
    }).filter(Boolean) : null;
    const play = mergePlay(base.play, mine.play, theirs.play || base.play);
    const sets = s => [s.by, s.gens, s.games];
    const [by, gens, games] = pick(sets(base), sets(mine), sets(theirs));
    return clean({ ratings: each('ratings'), tiers: each('tiers'), scale: pick(base.scale, mine.scale, theirs.scale), groups, lists, by, gens, games, views, party, songs, decks, play, names: mine.names, order: mine.order, look: mine.look });
  }
  // Fold what the service has into this browser.
  function takeIn(id, theirs) {
    const c = cloud(), before = encode(load());
    const merged = merge(decode(c.base), load(), decode(theirs.data));
    const news = encode(merged) !== before;
    if (news) { keep(merged); keepLists(merged.lists); keepParty(merged.party); keepSongs(merged.songs); keepDecks(merged.decks); keepPlay(merged.play); }
    setCloud(id, theirs.version, theirs.data);
    if (news) changed(merged);
  }

  let timer, busy = false, again = false, lastPull = 0;
  function syncSoon() { clearTimeout(timer); timer = setTimeout(sync, 2500); }
  // Put everything of a save in this browser, and nothing that isn't in it.
  function replace(state) {
    const kept = [keep(state), keepLists(state.lists), keepParty(state.party), ...[[SONGS_KEY, state.songs], [DECKS_KEY, state.decks], [PLAY_KEY, state.play]].map(([key, value]) => write(key, JSON.stringify(value)))].every(Boolean);
    told();
    return kept;
  }
  // Two tabs must not both make one.
  const alone = job => navigator.locks ? navigator.locks.request('pokemon-new-save', job) : job();
  /* The first time there's something worth keeping: make the online save. If this browser had one before and its storage
     was emptied since, that one comes back, with anything done in the meantime added to it. */
  let beginning = null;
  const begin = always => beginning ||= makeSave(always).finally(() => { beginning = null; });
  async function makeSave(always) {
    if (busy || arriving || cloud() || viewing) return;
    busy = true;
    try {
      await alone(async () => {
        if (cloud()) return;
        const was = await call('GET', 'mine');
        if (was.id) {
          const theirs = decode(was.data), mine = load(), some = worth(mine) || count(mine) > 0;
          const state = some ? combine(mine, theirs) : theirs;
          replace(state);
          setCloud(was.id, was.version, was.data);
          keepCode(was.id, was);
          changed(state);
          if (!some) toast('Progress restored.');
        } else if (always || worth(load())) {
          const data = encode(load()), made = await call('POST', '', { data });
          setCloud(made.id, made.version, data);
          keepCode(made.id, made);
          PokemonCount('online save made');
        }
      });
      failing = false;
    } catch { failing = true; timer = setTimeout(sync, 120000); }
    busy = false;
    status();
    if (cloud() && encode(load()) !== cloud().base) syncSoon();
  }
  async function sync({ pull = false } = {}) {
    clearTimeout(timer);
    if (!cloud()) return worth(load()) ? begin() : undefined;
    if (busy) { again = true; return; }
    busy = true;
    const { id } = cloud();
    const here = () => cloud()?.id === id;
    try {
      if (pull) {
        lastPull = Date.now();
        const theirs = await call('GET', id);
        if (here() && theirs.version !== cloud().version) takeIn(id, theirs);
        // The code can be changed on another device, or by the owner. A save from before codes gets one now.
        if (here()) keepCode(id, theirs.code === '' ? await call('POST', id + '/code', {}) : theirs);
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
  const viewing = /\/(view|saves)\.html$/.test(location.pathname);   // these only look

  // Pages call this once: onChange(state) when another device's changes arrive, onStatus() after each sync.
  function start(onChange, onStatus) {
    changed = onChange;
    status = onStatus;
    receive(onChange);
    if (arriving) return;
    if (cloud()) sync({ pull: true }); else begin();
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
    // Above any open dialog, which would otherwise cover it.
    if (t.showPopover) { t.popover = 'manual'; t.showPopover(); }
    setTimeout(() => t.remove(), 3500);
  }
  const sorted = state => {
    const n = count(state);
    const tops = state.lists.length;
    return `${n.toLocaleString('en-US')} sorted` + (tops ? `, ${tops} top ${tops === 1 ? 'five' : 'fives'}` : '') + (state.groups.length ? `, ${state.groups.length} ${state.groups.length === 1 ? 'category' : 'categories'}` : '');
  };

  // Make sure the service has this browser's progress.
  async function upload() {
    try {
      if (!cloud()) await begin(true); else await sync({ pull: true });
    } catch { /* the link will carry the progress itself */ }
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

  /* ---------- both links: one only shows what was sorted, the other carries on from it ---------- */
  async function links(title, order, done) {
    if (links.busy) return;
    PokemonCount('links opened');
    links.busy = true;
    const state = load(), page = new URL('view.html', location.href.split('#')[0]).href;
    await upload();
    const c = cloud(), edit = c ? cloudLink(c.id) : linkFor(state);
    let view = page + '#p=' + encode(state), live = false;
    try {
      if (c && !failing) { view = page + '#v=' + (await call('POST', c.id + '/share', {})).share; live = true; }
    } catch { /* the snapshot will do */ }
    links.busy = false;
    done();
    const note = noteLine(), saved = () => { markSaved(state); done(); };
    if (c && failing) note.textContent = 'Offline. Changes will save when you reconnect.';
    else if (!live) note.textContent = 'Can\u2019t connect, so these links won\u2019t update.';
    const parts = order.map((kind, i) => {
      const editable = kind === 'edit', name = editable ? 'Share (Editable)' : 'Share (View only)', link = editable ? edit : view, box = linkBox(link, name);
      const kept = editable ? saved : () => {};
      const copy = button('Copy link', i ? 'wide-button' : 'main-button', () => copyFrom(box, note).then(kept));
      const send = navigator.share ? [button('Send', 'wide-button', () => navigator.share({ title: 'Pok\u00e9mon Sorter', url: link }).then(kept).catch(() => { /* cancelled */ }))] : [];
      return make('section', { className: 'link-part ' + kind }, make('h3', { textContent: name }), box, make('div', { className: 'actions' }, copy, ...send));
    });
    const d = dialog(title, ...(title === 'Save link' ? [text(`${sorted(state)}. ${c ? 'These links update automatically.' : 'These links save your progress up to now.'}`)] : []),
      ...parts, note, button('Done', 'plain wide', () => d.close()));
    parts[0].querySelector('button').focus();
  }
  const openShare = (done = () => {}) => links('Share', ['view', 'edit'], done);
  const openLinks = (done = () => {}) => links('Save link', ['edit', 'view'], done);

  /* ---------- the save code ---------- */
  async function openSave(state, done = () => {}) {
    if (openSave.busy) return;
    openSave.busy = true;
    await upload();
    openSave.busy = false;
    const c = myCode();
    if (!c) return openLinks(done);   // the service can't be reached and there's no code yet
    PokemonCount('save code opened');
    keepCode(c.id, c, { seen: true });
    done();
    const note = noteLine(), code = make('p', { className: 'save-code', textContent: c.code });
    note.textContent = failing ? 'Offline. Changes will save when you reconnect.' : 'Progress saves online by itself.';
    const pin = make('p', { className: 'save-pin', textContent: c.pin ? `PIN ${c.pin}` : 'You also need your PIN.', hidden: !c.own });
    const words = `Pok\u00e9mon Sorter save code: ${c.code}${c.pin ? ` PIN ${c.pin}` : ''}`;
    const copy = button('Copy code', 'main-button', async () => {
      try { await navigator.clipboard.writeText(c.pin ? `${c.code} PIN ${c.pin}` : c.code); note.textContent = 'Copied.'; }
      catch { getSelection().selectAllChildren(code); note.textContent = 'Copy the code above.'; }
    });
    const send = navigator.share ? [button('Send to myself', 'wide-button', () => navigator.share({ text: `${words}\n${new URL('game.html', location.href)}` }).catch(() => { /* cancelled */ }))] : [];
    const name = make('input', { value: c.name, maxLength: 24, autocomplete: 'given-name', enterKeyHint: 'done' });
    name.addEventListener('keydown', e => { if (e.key === 'Enter') name.blur(); });
    name.addEventListener('change', async () => {
      try { keepCode(c.id, await call('POST', c.id + '/code', { name: name.value })); note.textContent = 'Name saved.'; }
      catch { note.textContent = 'Can\u2019t connect. Your name wasn\u2019t saved.'; }
    });
    const d = dialog('Your save code', code, pin, text('Type it on any device to keep playing.'),
      make('div', { className: 'actions' }, copy, ...send), note,
      make('label', {}, 'Your name', name), make('p', { className: 'small', textContent: 'The site owner can see your name and code. They can help if you lose the code.' }),
      button('Make your own code', 'wide-button', () => { d.close(); openOwn(state, done); }),
      button('Open another save', 'wide-button', () => { d.close(); openCode(); }),
      button('Save with a link', 'plain wide', () => { d.close(); openLinks(done); }),
      button('Done', 'plain wide', () => d.close()));
    d.classList.add('save-box');
    d.scrollTop = 0;
  }
  const field = (label, props) => { const input = make('input', { autocomplete: 'off', spellcheck: false, ...props }); return [input, make('label', {}, label, input)]; };
  // A form in a dialog: Enter does the same as the button, which can't be pressed twice.
  function form(title, go, act, ...kids) {
    const note = noteLine(), ok = make('button', { type: 'submit', className: 'main-button', textContent: go });
    const f = make('form', { noValidate: true }, ...kids, note, ok), d = dialog(title, f, button('Cancel', 'plain wide', () => d.close()));
    f.addEventListener('submit', async e => { e.preventDefault(); if (ok.disabled) return; ok.disabled = true; note.textContent = ''; try { note.textContent = await act(d) || ''; } catch { note.textContent = 'Can\u2019t connect. Try again.'; } ok.disabled = false; });
    d.classList.add('save-box');
    return d;
  }
  // A code they make up is easier to guess, so it gets a PIN.
  function openOwn(state, done) {
    const [code, codeLabel] = field('Code', { maxLength: 24, autocapitalize: 'characters' }), [pin, pinLabel] = field('PIN', { inputMode: 'numeric', maxLength: 4 });
    form('Make your own code', 'Save', async d => {
      const size = code.value.replace(/[^a-z0-9]/gi, '').length, { id } = cloud() || {};
      if (size < 4 || size > 20) return 'Use 4 to 20 letters or numbers.';
      if (!/^\d{4}$/.test(pin.value)) return 'The PIN needs 4 numbers.';
      if (!id) return 'Can\u2019t connect. Try again.';
      const answer = await call('POST', id + '/code', { code: code.value, pin: pin.value });
      if (answer.taken) return 'Someone else has that code.';
      keepCode(id, answer, { pin: pin.value });
      d.close();
      openSave(state, done);
    }, codeLabel, pinLabel, make('p', { className: 'small', textContent: 'Your old code will stop working.' }));
    code.focus();
  }
  // Open a save by typing its code.
  function openCode() {
    const [code, codeLabel] = field('Save code', { maxLength: 40, autocapitalize: 'characters' }), [pin, pinLabel] = field('PIN', { inputMode: 'numeric', maxLength: 4 });
    pinLabel.hidden = true;
    code.addEventListener('input', () => { pinLabel.hidden = true; pin.value = ''; });
    const d = form('Open a save', 'Open', async () => {
      if (!code.value.trim()) return 'Type your code.';
      let found;
      try { found = await call('POST', 'open', { code: code.value, pin: pin.value }); }
      catch (e) {
        if (e.status === 401) { const first = pinLabel.hidden; pinLabel.hidden = false; pin.focus(); return first || !e.answer.wrong ? 'Type the PIN too.' : 'Wrong PIN.'; }
        if (e.status === 404) return 'No save has that code.';
        if (e.status === 429) return `Too many tries. Wait ${e.answer.wait >= 120 ? `${Math.ceil(e.answer.wait / 60)} hours` : `${e.answer.wait || 10} minutes`}.`;
        throw e;
      }
      await arrive(found, pin.value);
      d.close();
    }, codeLabel, pinLabel);
    code.focus();
  }
  // Someone typed a code. What's in this browser is never dropped unless it's online under its own code.
  async function arrive(found, pin) {
    const theirs = decode(found.data), known = { seen: true, ...(found.own && pin ? { pin } : {}) };
    const take = (state, message) => {
      const kept = replace(state);
      setCloud(found.id, found.version, found.data);
      keepCode(found.id, found, known);
      try {   // whoever was up next in the game belongs to the other save
        const t = JSON.parse(localStorage.getItem('pokemon-game-v1'));
        if (t) localStorage.setItem('pokemon-game-v1', JSON.stringify({ ...t, next: [], goal: null }));
        sessionStorage.setItem(TOLD, kept ? message : 'This browser isn\u2019t saving. Keep your code.');
      } catch { /* it starts fresh */ }
      if (/^#[sp]=/.test(location.hash)) history.replaceState(null, '', location.href.split('#')[0]);
      location.reload();
    };
    if (cloud()?.id === found.id) { keepCode(found.id, found, known); await sync({ pull: true }); return toast('This save is already open.'); }
    const mine = load();
    if (!worth(mine) && !count(mine)) return take(theirs, `Loaded. ${sorted(theirs)}.`);
    await upload();
    const safe = cloud() && !failing && encode(load()) === cloud().base, code = myCode()?.code;
    const d = dialog('Which progress?', text(`${found.code}: ${sorted(theirs)}. This browser: ${sorted(mine)}.`),
      ...(safe && code ? [button(`Open ${found.code}`, 'main-button', () => take(theirs, `Loaded. ${sorted(theirs)}.`)),
        make('p', { className: 'small', textContent: `This browser\u2019s progress stays online under ${code}.` })] : []),
      button('Combine both', 'wide-button', () => { const both = combine(load(), theirs); both.views = [...theirs.views, ...both.views.filter(v => !theirs.views.some(t => t.name === v.name))].slice(0, 20); take(both, 'Combined.'); }),
      button('Cancel', 'plain wide', () => d.close()));
  }
  const TOLD = 'pokemon-told';
  try { const said = sessionStorage.getItem(TOLD); if (said) { sessionStorage.removeItem(TOLD); addEventListener('load', () => toast(said)); } } catch { /* nothing to say */ }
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
    // Whoever is out in the link stays as they are there; this browser's go along if there's room.
    both.party = cleanParty({ who: [...theirs.party.who, ...mine.party.who], songs: { ...mine.party.songs, ...theirs.party.songs } });
    both.songs = addSongs(theirs.songs, mine.songs);
    both.decks = joinDecks(theirs.decks, mine.decks);
    both.play = joinPlay(theirs.play, mine.play);
    return both;
  }
  const addSongs = (a, b) => a || b ? cleanSongs([...(a || []), ...(b || []).filter(s => !a?.some(x => x.id === s.id))]) : null;
  // If this page was opened from a save link, bring that progress in. Never replaces anything silently.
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
      state.look = mine.look;
      state.views = [...theirs.views, ...mine.views.filter(v => !theirs.views.some(t => t.name === v.name))].slice(0, 20);
      // Saved songs, decks and what was played here are always kept.
      state.songs = addSongs(theirs.songs, mine.songs);
      state.decks = joinDecks(theirs.decks, mine.decks);
      state.play = joinPlay(theirs.play, mine.play);
      if (![save(state), saveLists(state.lists), saveParty(state.party), saveSongs(state.songs), saveDecks(state.decks), savePlay(state.play)].every(Boolean)) message = 'This browser isn\u2019t saving. Keep your link.';
      if (found) { setCloud(code, found.version, found.data); keepCode(code, found); }
      markSaved(theirs);
      loaded(state);
      toast(message);
    };
    const nothingLost = ['ratings', 'tiers'].every(key => Object.keys(mine[key]).every(id => mine[key][id] === theirs[key][id]))
      && mine.groups.every(g => { const t = theirs.groups.find(x => x.name === g.name); return t && g.members.every(n => t.members.includes(n)); })
      && mine.lists.every(l => { const t = theirs.lists.find(x => x.key === l.key); return t && l.picks.every((n, i) => t.picks[i] === n); })
      && (!mine.party.who.length && !Object.keys(mine.party.songs).length || JSON.stringify(mine.party) === JSON.stringify(theirs.party));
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

  return { KEY, LISTS_KEY, PARTY_KEY, PLACES, MOST_OUT, SIGNATURES, FULL_SONG, MOST_SONGS, SONGS_KEY, DECKS_KEY, PLAY_KEY, FULL_DECK, MOST_DECKS, saveDecks, savePlay, songsFit, cleanSong, saveLists, saveParty, saveSongs, addGroup, packName, kindOf, facts, family, dialog, button, toast, labels, offered, ranks, marks, REGIONS, COLORS, COLOR_NAMES, colorOf, TYPES, make, icon, load, save, canKeep, unsaved, linked, worth, decode, openSave, openCode, openShare, lookAt, listName, start, receive, linkFor, FIELDS, RANGED };
})();

/* Phones keep a copy of a page for a while. When a newer one is out, get it right away instead of showing the old one. */
(() => {
  const mine = +(document.currentScript?.src.match(/\?v=(\d+)/) || [])[1], KEY = 'pokemon-newer';
  if (!mine || location.protocol === 'file:') return;
  async function check() {
    try {
      const page = await (await fetch(location.pathname, { cache: 'reload' })).text(), now = +(page.match(/pokemon-store\.js\?v=(\d+)/) || [])[1];
      if (!(now > mine) || sessionStorage.getItem(KEY) === String(now)) return;
      sessionStorage.setItem(KEY, now);
      location.reload();
    } catch { /* offline: this copy is fine */ }
  }
  check();
  let left = 0;
  document.addEventListener('visibilitychange', () => { if (document.hidden) left = Date.now(); else if (left && Date.now() - left > 6e5) check(); });
})();
