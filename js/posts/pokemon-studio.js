/* The music maker: a simple list of who plays what, a DJ board, and a beat grid, a keyboard and a mixer for the details.
   The sounds and the clock are pokemon-band.js. Every change is kept as it's made. */
// saved: the songs someone has named, as { get(), set(songs) }; set and keep return false when there's no room left.
function PokemonStudio(root, { band, keep, back, playing, saved }) {
  const { make, button, dialog, toast, FULL_SONG } = PokemonStore, B = PokemonBand;
  const VIEWS = [['song', 'Song'], ['dj', 'DJ board'], ['beat', 'Beat'], ['keys', 'Keyboard'], ['mixer', 'Mixer']];
  const NAMES = B.KEYS;
  let song = null, view = 'song', open = -1, all = false, bar = 0, at = 1, octave = 0, on = false, recording = false, undo = [], frame = 0, who = null, second = null, live = [];
  const hold = {};   // keys held down now

  /* ---------- changing the song ---------- */
  const beforehand = () => { undo.push(JSON.stringify(song)); if (undo.length > 60) undo.shift(); };
  function changed(wire) {
    if (keep(JSON.parse(JSON.stringify(song))) === false && undo.length) {
      song = JSON.parse(undo.pop());
      wire = true;
      toast('There\u2019s no room for more. Delete a saved song first.');
      setTimeout(() => { if (song) draw(); });
    }
    if (wire) band.load(0, song);
    back$.undo.disabled = !undo.length;
  }
  const change = (edit, wire) => { beforehand(); edit(); changed(wire); };
  const size = () => song.tracks.reduce((n, t) => n + (t.notes?.length || 0), 0);
  // Notes for one track, unless the song has as many as it can keep.
  function write(t, notes) {
    const text = B.writeNotes(notes);
    if (text.length > t.notes.length && (size() - t.notes.length + text.length > FULL_SONG || notes.length > 96)) { toast('This song is full. Remove some notes to add more.'); return false; }
    t.notes = text;
    delete t.pat;   // it's their own now
    return true;
  }
  const isDrums = t => !!t.drums, label = t => B.SOUNDS[t.sound].name;
  const drumTrack = () => song.tracks.findIndex(isDrums);
  function play(want) {
    on = want;
    if (on) { band.volume(.85); band.start(0); if (second) band.start(1); } else { band.stop(); live = []; recording = false; }
    playing(on);
    drawHead();
    if (view === 'keys' || view === 'dj') draw();
  }

  /* ---------- parts of the screen ---------- */
  const small = (text, className, run) => button(text, 'small-button ' + className, run);
  const back$ = { undo: small('Undo', '', () => {
    if (!undo.length) return;
    song = JSON.parse(undo.pop());
    at = Math.min(at, song.tracks.length - 1);
    changed(true);
    drawHead();
    draw();
  }) };
  const head = make('div', { className: 'studio-head' }), tabs = make('div', { className: 'switch five' }), body = make('div', { className: 'studio-body' });
  root.append(head, tabs, body);
  tabs.append(...VIEWS.map(([key, text]) => { const b = button(text, '', () => { view = key; draw(); body.scrollTop = 0; }); b.dataset.view = key; return b; }));
  const choose = (name, options, value, run) => { const s = make('select', {}, ...options.map(([v, text]) => make('option', { value: v, textContent: text }))); s.value = value; s.setAttribute('aria-label', name); s.addEventListener('change', () => run(s.value)); return make('label', { className: 'pick' }, make('span', { textContent: name }), s); };
  function drawHead() {
    const tempo = by => { const v = Math.max(60, Math.min(200, song.bpm + by)); if (v === song.bpm) return; change(() => { song.bpm = v; }); band.turn('speed', band.knobs.speed); drawHead(); };
    const less = small('\u2212', 'square', () => tempo(-2)), more = small('+', 'square', () => tempo(2));
    less.setAttribute('aria-label', 'Slower');
    more.setAttribute('aria-label', 'Faster');
    head.replaceChildren(
      make('div', { className: 'row' }, small('Back', '', back), small(on ? 'Stop' : 'Play', 'play' + (on ? ' on' : ''), () => play(!on)), small(`Song: ${titleOf(song)}`, 'theme', songs), back$.undo),
      make('div', { className: 'row picks' },
        make('div', { className: 'pick' }, make('span', { textContent: 'Speed' }), make('div', { className: 'speed' }, less, make('b', { textContent: song.bpm }), more)),
        choose('Time', PokemonStore.SIGNATURES.map(s => [s, s]), song.sig, v => { change(() => B.changeTime(song, v), true); draw(); }),
        choose('Key', NAMES.flatMap((n, i) => [[`${i} minor`, n + ' minor'], [`${i} major`, n + ' major']]), `${song.key} ${song.minor ? 'minor' : 'major'}`, v => { change(() => B.changeKey(song, parseInt(v, 10), v.endsWith('minor'))); draw(); })));
    back$.undo.disabled = !undo.length;
  }
  /* ---------- songs with names ---------- */
  const titleOf = s => s.name || B.THEMES[s.theme]?.name || 'My own';
  const plain = s => { const c = PokemonStore.cleanSong(s); delete c.name; return JSON.stringify(c); };
  // Whether it would be lost by starting another: it was changed, and isn't among the saved ones as it is now.
  const loose = () => song.tracks.length > 0 && !(B.THEMES[song.theme] && plain(song) === plain(B.create(song.theme))) && !saved.get().some(s => plain(s.song) === plain(song));
  function save(name) {
    name = name.trim().slice(0, 24);
    if (!name) return false;
    const list = [...saved.get()], was = list.findIndex(s => s.name.toLowerCase() === name.toLowerCase());
    if (was < 0 && list.length >= PokemonStore.MOST_SONGS) { toast(`Up to ${PokemonStore.MOST_SONGS} songs. Delete one first.`); return false; }
    const one = { id: was < 0 ? Array.from({ length: 6 }, () => 'abcdefghijklmnopqrstuvwxyz0123456789'[Math.floor(Math.random() * 36)]).join('') : list[was].id, name, song: JSON.parse(plain(song)) };
    if (was < 0) list.push(one); else list[was] = one;
    if (saved.set(list) === false) { toast('There\u2019s no room for another song. Delete one first.'); return false; }
    song.name = name;
    changed();
    drawHead();
    return true;
  }
  // Before another song takes this one's place.
  function instead(go) {
    if (!loose()) return go();
    const d = dialog('Save this song first?', button('Save', 'main-button', () => { d.close(); if (song.name && save(song.name)) go(); else songs(); }), button('Don\u2019t save', 'wide-button', () => { d.close(); go(); }), button('Cancel', 'plain wide', () => d.close()));
  }
  function swap(next) {
    change(() => { song = next; }, true);
    at = 1;
    bar = 0;
    open = -1;
    if (on) play(true); else drawHead();
    draw();
  }
  function songs() {
    const field = make('input', { type: 'text', maxLength: 24, placeholder: 'Song name', value: song.name || '' }), list = make('div', { className: 'my-songs' });
    field.setAttribute('aria-label', 'Song name');
    const form = make('form', { className: 'row name-song' }, field, make('button', { type: 'submit', className: 'small-button go', textContent: 'Save' }));
    form.addEventListener('submit', e => { e.preventDefault(); if (!field.value.trim()) return field.focus(); if (save(field.value)) { field.value = song.name; field.blur(); toast('Saved.'); fill(); } });
    const fill = () => list.replaceChildren(...saved.get().map(s => {
      const pick = button(s.name, 'wide-button', () => { d.close(); instead(() => swap({ ...JSON.parse(JSON.stringify(s.song)), name: s.name })); }), gone = small('Delete', 'quiet', () => {
        const sure = dialog(`Delete ${s.name}?`, button('Delete', 'main-button', () => { sure.close(); saved.set(saved.get().filter(x => x.id !== s.id)); fill(); }), button('Cancel', 'plain wide', () => sure.close()));
      });
      pick.setAttribute('aria-pressed', s.name === song.name);
      return make('div', { className: 'row' }, pick, gone);
    }), ...(saved.get().length ? [] : [make('p', { className: 'small', textContent: 'No saved songs yet.' })]));
    fill();
    const d = dialog('Songs', make('h3', { textContent: 'This song' }), form, make('h3', { textContent: 'My songs' }), list, button('New song', 'wide-button', () => { d.close(); instead(() => themes(false)); }), button('Done', 'plain wide', () => d.close()));
    d.classList.add('songs-box');
    field.blur();   // so a phone's keyboard stays down until it's wanted
  }
  // first: a DJ has just been chosen, so this comes up by itself.
  function themes(first, forDeck) {
    const mine = first || forDeck ? saved.get() : [];
    const take = next => { d.close(); if (forDeck) { second = next; band.load(1, second); if (on) band.start(1); draw(); } else { swap(next); if (first && !on) play(true); } };
    const d = dialog(forDeck ? 'Second deck' : 'Choose a theme to start with', ...(mine.length ? [make('h3', { textContent: 'My songs' }), make('div', { className: 'theme-list' }, ...mine.map(s => button(s.name, 'wide-button', () => take({ ...JSON.parse(JSON.stringify(s.song)), name: s.name })))), make('h3', { textContent: 'Themes' })] : []), make('div', { className: 'theme-list' }, ...Object.entries(B.THEMES).map(([key, t]) => {
      const b = button('', 'wide-button', () => {
        d.close();
        if (forDeck) return take(B.create(key));
        if (song.theme !== key || !first) change(() => { song = B.create(key); }, true); else changed();
        at = 1;
        bar = 0;
        open = -1;
        if (first || on) play(true); else drawHead();
        draw();
      });
      b.append(make('strong', { textContent: t.name }), make('small', { textContent: `${t.bpm} BPM, ${t.sig || '4/4'}` }));
      b.setAttribute('aria-pressed', forDeck ? second?.theme === key : song.theme === key);
      return b;
    }), ...(forDeck ? [] : [(() => { const b = button('', 'wide-button', () => take(B.empty())); b.append(make('strong', { textContent: 'Empty' }), make('small', { textContent: 'Add your own sounds' })); return b; })()])), button(first ? 'Keep this one' : 'Cancel', 'plain wide', () => { d.close(); if (first) { changed(); play(true); } }));
  }

  // A knob: drag up or down, or use the arrow keys. A double tap puts it back.
  function knob(text, value, usual, turn) {
    const face = make('div', { className: 'dial' }, make('i')), el = make('div', { className: 'knob', tabIndex: 0 }, face, make('span', { textContent: text }));
    let v = value, from = null, last = 0;
    const show = () => { face.style.setProperty('--turn', `${(v - 50) * 2.7}deg`); face.style.setProperty('--fill', `${v * 2.7}deg`); el.setAttribute('aria-valuenow', Math.round(v)); };
    const set = n => { v = Math.max(0, Math.min(100, n)); if (usual === 50 && Math.abs(v - 50) < 3) v = 50; show(); turn(Math.round(v)); };
    Object.entries({ role: 'slider', 'aria-label': text, 'aria-valuemin': 0, 'aria-valuemax': 100 }).forEach(([k, x]) => el.setAttribute(k, x));
    el.addEventListener('pointerdown', e => {
      if (e.timeStamp - last < 320) { set(usual); last = 0; el.dispatchEvent(new Event('settled')); return; }
      last = e.timeStamp;
      from = { x: e.clientX, y: e.clientY, v, id: e.pointerId };
      el.setPointerCapture(e.pointerId);
      e.preventDefault();
    });
    el.addEventListener('pointermove', e => { if (from?.id === e.pointerId) set(from.v + (from.y - e.clientY + (e.clientX - from.x) * .5) * .7); });
    ['pointerup', 'pointercancel'].forEach(k => el.addEventListener(k, () => { if (from) { from = null; el.dispatchEvent(new Event('settled')); } }));
    el.addEventListener('keydown', e => { const by = { ArrowUp: 5, ArrowRight: 5, ArrowDown: -5, ArrowLeft: -5 }[e.key]; if (by) { e.preventDefault(); set(v + by); el.dispatchEvent(new Event('settled')); } });
    show();
    return el;
  }

  /* ---------- the song: who plays what ---------- */
  function drawSong() {
    const chords = c => c.map(x => B.chordName(song, x)).join(' '), known = B.CHORDS[song.minor ? 'minor' : 'major'].map(c => [c.join(), chords(c)]);
    if (!known.some(([k]) => k === song.chords.join())) known.unshift([song.chords.join(), chords(song.chords)]);
    const card = (t, i) => {
      const drums = isDrums(t), more = open === i, from = t.pat === 'theme' && B.THEMES[song.theme]?.name, part = drums ? '' : from || B.PART[t.pat]?.name || 'My own';
      const top = make('button', { type: 'button', className: 'track-name' }, make('strong', { textContent: label(t) }), make('small', { textContent: drums ? 'Drums' : part }));
      top.setAttribute('aria-expanded', more);
      top.addEventListener('click', () => { open = more ? -1 : i; if (!drums) at = i; draw(); });
      const mute = small('Mute', t.mute ? 'on' : 'quiet', () => { change(() => { if (t.mute) delete t.mute; else t.mute = true; }); band.mix(0, i); draw(); });
      mute.setAttribute('aria-pressed', !!t.mute);
      const el = make('section', { className: 'track' + (more ? ' open' : '') + (t.mute ? ' muted' : '') }, make('div', { className: 'row' }, top, mute));
      if (!more) return el;
      // Tries a change, and says so when there's nothing left to change.
      const tweak = (text, edit, end) => small(text, '', () => { const was = JSON.stringify(song); if (edit() === false) { song = JSON.parse(was); return toast(end); } if (size() > FULL_SONG) { song = JSON.parse(was); band.load(0, song); draw(); return toast('This song is full. Remove some notes to add more.'); } undo.push(was); changed(); draw(); });
      const plays = make('select', {}, ...(drums || B.PART[t.pat] ? [] : [make('option', { value: from ? 'theme' : '', textContent: part })]), ...Object.values(B.PARTS).map(({ name, list }) => { const g = make('optgroup', { label: name }); g.append(...Object.entries(list).map(([k, [text]]) => make('option', { value: k, textContent: text }))); return g; }));
      plays.value = B.PART[t.pat] || from ? t.pat : '';
      plays.setAttribute('aria-label', 'Plays');
      plays.addEventListener('change', () => { if (B.PART[plays.value]) { change(() => B.setPart(song, t, plays.value)); draw(); } });
      const loud = make('input', { type: 'range', min: 0, max: 100, value: t.vol });
      loud.setAttribute('aria-label', 'Volume');
      loud.addEventListener('pointerdown', beforehand);
      loud.addEventListener('input', () => { t.vol = +loud.value; band.mix(0, i); });
      loud.addEventListener('change', () => changed());
      el.append(
        make('div', { className: 'row picks' }, ...(drums ? [choose('Sound', kits(), t.sound, v => { change(() => { t.sound = v; }, true); draw(); }), choose('Beat', [['', 'My own'], ...Object.entries(B.THEMES).map(([k, x]) => [k, x.name])], beatOf(t), v => { if (v) { change(() => { t.drums = B.beat(song, v); }); draw(); } })]
          : [make('label', { className: 'pick' }, make('span', { textContent: 'Plays' }), plays)]), make('label', { className: 'pick loud' }, make('span', { textContent: 'Volume' }), loud)),
        make('div', { className: 'row' }, tweak('Shuffle', () => B.shuffle(song, t)), tweak('Fewer', () => B.thin(song, t), 'That\u2019s as few as it goes.'), tweak('More', () => B.thicken(song, t), 'That\u2019s as many as it goes.'),
          ...(drums ? [] : [tweak('Lower', () => B.octave(t, -1), 'That\u2019s as low as it goes.'), tweak('Higher', () => B.octave(t, 1), 'That\u2019s as high as it goes.')])),
        make('div', { className: 'row' }, small(drums ? 'Edit beat' : 'Edit notes', '', () => { view = drums ? 'beat' : 'keys'; at = drums ? at : i; draw(); body.scrollTop = 0; }), small('Remove', 'quiet', () => { change(() => { song.tracks.splice(i, 1); }, true); open = -1; draw(); })));
      return el;
    };
    const ideas = B.suggest(song), full = song.tracks.length >= 8, name = ([key]) => B.SOUNDS[key].name;
    const one = [...(ideas.drums ? [['live']] : []), ...ideas.one].slice(0, 4), sets = all ? ideas.sets : ideas.sets.slice(0, 3);
    body.replaceChildren(
      make('div', { className: 'row picks' }, choose('Chords', known, song.chords.join(), v => { change(() => B.changeChords(song, v.split(',').map(Number))); draw(); })),
      ...song.tracks.map(card), button('+ Add a sound', 'wide-button', addSound),
      ...(full ? [] : [make('h3', { textContent: 'Goes well with this' }), make('div', { className: 'chips ideas' }, ...one.map(o => button('+ ' + name(o), '', () => put([o])))),
        make('h3', { textContent: 'Add together' }), make('div', { className: 'theme-list' }, ...sets.map(set => { const b = button('', 'wide-button', () => put(set.sounds)); b.append(make('strong', { textContent: set.name }), make('small', { textContent: set.sounds.map(name).join(', ') })); return b; }),
          ...(all || ideas.sets.length <= 3 ? [] : [button('Show more', 'wide-button show-more', () => { all = true; draw(); })]))]));
  }
  const kits = () => Object.entries(B.SOUNDS).filter(([, s]) => s.kind === 'drums').map(([k, s]) => [k, s.name]);
  const beatOf = t => Object.keys(B.THEMES).find(k => JSON.stringify(B.beat(song, k)) === JSON.stringify(t.drums)) || '';

  /* ---------- DJ board ---------- */
  function deck(which) {
    const mine = which ? second : song, disc = make('div', { className: 'disc' }, make('div', { className: 'label' })), plate = make('div', { className: 'platter' }, disc, make('div', { className: 'arm' }));
    if (who && !which) { const i = make('i'); i.style.cssText = `--x:${(who - 1) % 32};--y:${(who - 1) >> 5}`; disc.firstChild.append(i); } else disc.firstChild.textContent = which ? 'B' : 'A';
    let grab = null, turned = 0;
    const angle = e => { const r = plate.getBoundingClientRect(); return Math.atan2(e.clientY - r.top - r.height / 2, e.clientX - r.left - r.width / 2); };
    plate.addEventListener('pointerdown', e => { if (!mine) return; grab = { a: angle(e), t: e.timeStamp, sum: 0 }; plate.setPointerCapture(e.pointerId); band.hold(which, true); });
    plate.addEventListener('pointermove', e => {
      if (!grab) return;
      const a = angle(e), by = Math.atan2(Math.sin(a - grab.a), Math.cos(a - grab.a));
      grab.sum += by;
      turned += by * 180 / Math.PI;
      if (Math.abs(grab.sum) > .16) { band.scratch(grab.sum / Math.max(20, e.timeStamp - grab.t) * 90); grab.sum = 0; grab.t = e.timeStamp; }
      grab.a = a;
    });
    ['pointerup', 'pointercancel'].forEach(k => plate.addEventListener(k, () => { if (grab) { grab = null; band.hold(which, false); } }));
    // A turn every two beats or so, unless a hand is on it.
    let seen = 0;
    plate.spin = now => { if (band.decks[which].on && !grab) turned += Math.min(60, now - seen) * band.tempo / 60 * .18; seen = now; disc.style.transform = `rotate(${turned}deg)`; };
    const name = small(which ? (second ? titleOf(second) : 'Add a song') : 'Your song', which ? 'deck-name' : 'deck-name mine', () => { if (which) themes(false, true); });
    if (!which) name.disabled = true;
    return make('div', { className: 'deck' }, plate, name);
  }
  function drawBoard() {
    const fade = make('input', { type: 'range', min: 0, max: 100, value: band.fade, disabled: !second });
    fade.setAttribute('aria-label', 'Crossfader');
    fade.addEventListener('input', () => band.cross(+fade.value));
    const KNOBS = [['low', 'Bass'], ['mid', 'Mid'], ['high', 'Treble'], ['filter', 'Filter'], ['echo', 'Echo'], ['verb', 'Reverb'], ['speed', 'Speed']];
    body.replaceChildren(make('div', { className: 'board' },
      make('div', { className: 'decks' }, deck(0), deck(1)),
      make('div', { className: 'fader' }, make('b', { textContent: 'A' }), fade, make('b', { textContent: 'B' })),
      make('div', { className: 'knobs' }, ...KNOBS.map(([key, text]) => knob(text, band.knobs[key], B.KNOBS[key], v => band.turn(key, v)))),
      make('div', { className: 'pads' }, ...Object.entries(band.PADS).map(([key, [text]]) => { const b = make('button', { type: 'button', textContent: text }); b.addEventListener('pointerdown', e => { e.preventDefault(); band.pad(key); b.classList.add('hit'); setTimeout(() => b.classList.remove('hit'), 160); }); b.addEventListener('click', e => { if (!e.detail) band.pad(key); }); return b; }))));
  }

  /* ---------- the bars ---------- */
  function bars(copy) {
    const pick = make('div', { className: 'switch bars' }, ...Array.from({ length: B.BARS }, (_, i) => { const b = button(`Bar ${i + 1}`, '', () => { bar = i; draw(); }); b.setAttribute('aria-pressed', i === bar); return b; }));
    return make('div', { className: 'row' }, pick, small('Copy to all', '', () => { change(copy); draw(); toast(`Bar ${bar + 1} copied to all four.`); }));
  }
  const beats = () => B.BEATS[song.sig];

  /* ---------- beat ---------- */
  function drawBeat() {
    const i = drumTrack(), t = song.tracks[i], n = B.barOf(song);
    if (!t) return body.replaceChildren(make('p', { className: 'hint', textContent: 'This song has no drums.' }), button('Add drums', 'main-button', () => { change(() => { B.add(song, 'club'); }, true); draw(); }));
    const grid = make('div', { className: 'beat-grid' });
    grid.style.setProperty('--steps', n);
    const rows = t.drums.map(hex => B.readRow(hex, n * B.BARS));
    (B.SOUNDS[t.sound].rows || B.ROWS).forEach((name, r) => {
      const say = make('button', { type: 'button', className: 'drum', textContent: name });
      say.addEventListener('pointerdown', () => band.key(0, i, r));
      grid.append(say);
      for (let s = 0; s < n; s++) {
        const b = make('button', { type: 'button', className: 'step' + (beats().includes(s) ? ' beat' : '') });
        b.dataset.row = r;
        b.dataset.step = s;
        b.setAttribute('aria-label', `${name}, step ${s + 1}`);
        b.setAttribute('aria-pressed', rows[r][bar * n + s]);
        grid.append(b);
      }
    });
    // Drag across to fill or clear several.
    let brush = null;
    const set = b => { const r = +b.dataset.row, s = bar * n + +b.dataset.step; if (rows[r][s] === brush.on) return; rows[r][s] = brush.on; b.setAttribute('aria-pressed', brush.on); t.drums[r] = B.writeRow(rows[r]); };
    grid.addEventListener('pointerdown', e => { const b = e.target.closest('.step'); if (!b) return; e.preventDefault(); beforehand(); brush = { on: b.getAttribute('aria-pressed') !== 'true', row: b.dataset.row }; if (brush.on && !on) band.key(0, i, +b.dataset.row); set(b); if (b.hasPointerCapture?.(e.pointerId)) b.releasePointerCapture(e.pointerId); });
    grid.addEventListener('pointermove', e => { if (!brush) return; const b = document.elementFromPoint(e.clientX, e.clientY)?.closest?.('.step'); if (b?.dataset.row === brush.row) set(b); });
    const done = () => { if (brush) { brush = null; changed(); } };
    ['pointerup', 'pointercancel', 'pointerleave'].forEach(k => grid.addEventListener(k, done));
    grid.addEventListener('click', e => { const b = e.target.closest('.step'); if (b && !e.detail) { beforehand(); brush = { on: b.getAttribute('aria-pressed') !== 'true', row: b.dataset.row }; set(b); done(); } });
    body.replaceChildren(
      make('div', { className: 'row picks' }, choose('Drums', kits(), t.sound, v => { change(() => { t.sound = v; }, true); draw(); }),
        choose('Beat', [['', 'My own'], ...Object.entries(B.THEMES).map(([k, x]) => [k, x.name])], beatOf(t), v => { if (!v) return; change(() => { t.drums = B.beat(song, v); }); draw(); })),
      bars(() => { t.drums = rows.map(row => B.writeRow(row.map((_, s) => row[bar * n + s % n]))); }),
      make('div', { className: 'scroller' }, grid),
      make('div', { className: 'row' }, small('Clear this bar', '', () => { change(() => { t.drums = rows.map(row => B.writeRow(row.map((v, s) => v && Math.floor(s / n) !== bar))); }); draw(); })));
  }

  /* ---------- keyboard ---------- */
  function soundChips() {
    const chips = make('div', { className: 'chips acts' }, ...song.tracks.flatMap((t, i) => isDrums(t) ? [] : [(() => { const b = button(label(t), '', () => { at = i; octave = 0; draw(); }); b.setAttribute('aria-pressed', i === at); return b; })()]), button('+ Add a sound', 'add', addSound));
    return chips;
  }
  // Adds sounds, each with the part it should play, and plays the song so they're heard.
  function put(sounds) {
    if (song.tracks.length + sounds.length > 8) return toast(sounds.length > 1 ? 'A song can have 8 sounds. Remove some first.' : 'A song can have 8 sounds. Remove one first.');
    let full = false;
    beforehand();
    sounds.forEach(([key, part]) => {
      const t = B.add(song, key, part);
      if (size() > FULL_SONG) { t.notes = ''; delete t.pat; full = true; }
      if (t.drums) at++; else at = song.tracks.length - 1;
    });
    open = sounds.length > 1 || isDrums(song.tracks[0]) && song.tracks[0].sound === sounds[0][0] ? -1 : song.tracks.length - 1;
    changed(true);
    if (!on) play(true);
    draw();
    if (full) toast('Added without notes, because this song is full.');
  }
  function addSound() {
    if (song.tracks.length >= 8) return toast('A song can have 8 sounds. Remove one first.');
const groups = [['Keys', ['piano', 'keys', 'organ', 'accordion', 'musicbox']], ['Strings', ['violin', 'cello', 'strings', 'harp']], ['Guitars', ['guitar', 'electric', 'ukulele', 'banjo']], ['Horns and wind', ['sax', 'trumpet', 'clarinet', 'flute', 'harmonica', 'whistle', 'brass']],
      ['Vocals', ['ooh', 'aah', 'yeah', 'hey', 'robot', 'choir']], ['Bass', ['bass', 'upright', 'sub', 'acid', 'wobble']], ['Bells and mallets', ['bell', 'marimba', 'steel']], ['Synths', ['lead', 'pluck', 'pad', 'beep']], ['Drums', ['club', 'boom', 'live', 'hand', 'chip']]];
    const d = dialog('Add a sound', ...groups.flatMap(([name, list]) => [make('h3', { textContent: name }), make('div', { className: 'chips' }, ...list.map(key => button(B.SOUNDS[key].name, '', () => {
      d.close();
      put([[key]]);
    })))]), button('Cancel', 'plain wide', () => d.close()));
  }
  function drawKeys() {
    if (!song.tracks[at] || isDrums(song.tracks[at])) at = song.tracks.findIndex(t => !isDrums(t));
    const t = song.tracks[at];
    if (!t) return body.replaceChildren(make('p', { className: 'hint', textContent: 'This song has no instruments.' }), button('Add a sound', 'main-button', addSound));
    const s = B.SOUNDS[t.sound], n = B.barOf(song), low = 12 * (s.oct + 1 + octave), notes = B.readNotes(t.notes);
    // The grid shows the notes of the key over two octaves, and any others that are in use.
    const scale = B.scale(song), inKey = p => scale.includes(((p - song.key) % 12 + 12) % 12), used = new Set(notes.map(x => x[1]));
    const pitches = Array.from({ length: 25 }, (_, i) => low + 24 - i - (low > 12 ? 0 : 0)).filter(p => p <= 96 && p >= 24 && (inKey(p) || used.has(p)));
    const roll = make('div', { className: 'roll' });
    roll.style.setProperty('--steps', n);
    roll.style.setProperty('--rows', pitches.length);
    const place = ([when, pitch, long]) => { const el = make('i', { className: 'note' }), row = pitches.indexOf(pitch), from = Math.max(when, bar * n), to = Math.min(when + long, bar * n + n); if (row < 0 || to <= from) return; el.style.cssText = `grid-area:${row + 1}/${from - bar * n + 2}/auto/${to - bar * n + 2}`; roll.append(el); };
    const paint = () => {
      roll.replaceChildren(...pitches.map((p, r) => { const el = make('span', { className: 'pitch' + ((p - song.key) % 12 === 0 ? ' root' : ''), textContent: NAMES[p % 12] + (Math.floor(p / 12) - 1) }); el.style.gridRow = r + 1; return el; }), ...pitches.flatMap((p, r) => Array.from({ length: n }, (_, i) => { const el = make('u', { className: (beats().includes(i) ? 'beat' : '') + ((p - song.key) % 12 === 0 ? ' root' : '') }); el.style.gridArea = `${r + 1}/${i + 2}`; return el; })));
      notes.forEach(place);
    };
    // Tap an empty spot for a note, and drag to make it longer. Tap a note to remove it.
    let pen = null;
    const cell = e => { const r = roll.getBoundingClientRect(), first = roll.querySelector('.pitch').offsetWidth, x = (e.clientX - r.left - first) / (r.width - first) * n, y = (e.clientY - r.top) / r.height * pitches.length; return [Math.floor(x), Math.floor(y)]; };
    roll.addEventListener('pointerdown', e => {
      const [x, y] = cell(e), pitch = pitches[y];
      if (pitch === undefined) return;
      if (x < 0) { const stop = band.key(0, at, pitch); setTimeout(stop, 300); return; }
      e.preventDefault();
      const when = bar * n + x, hit = notes.findIndex(([a, p, l]) => p === pitch && when >= a && when < a + l);
      beforehand();
      if (hit >= 0) { notes.splice(hit, 1); write(t, notes); changed(); return paint(); }
      notes.push([when, pitch, 1]);
      if (!write(t, notes)) { notes.pop(); undo.pop(); return; }
      pen = notes[notes.length - 1];
      if (!on) { const stop = band.key(0, at, pitch); setTimeout(stop, 220); }
      roll.setPointerCapture(e.pointerId);
      paint();
    });
    roll.addEventListener('pointermove', e => { if (!pen) return; const long = Math.max(1, Math.min(n * (bar + 1) - pen[0], bar * n + cell(e)[0] - pen[0] + 1)); if (long !== pen[2]) { pen[2] = long; paint(); } });
    ['pointerup', 'pointercancel'].forEach(k => roll.addEventListener(k, () => { if (pen) { pen = null; write(t, notes); changed(); } }));
    paint();

    const shift = by => { octave = Math.max(-2, Math.min(2, octave + by)); draw(); };
    const rec = small(recording ? 'Recording' : 'Record', 'rec' + (recording ? ' on' : ''), () => { recording = !recording; if (recording) { beforehand(); if (!on) return play(true); } draw(); });
    rec.setAttribute('aria-pressed', recording);
    const down = small('\u2212', 'square', () => shift(-1)), up = small('+', 'square', () => shift(1));
    down.setAttribute('aria-label', 'Lower notes');
    up.setAttribute('aria-label', 'Higher notes');
    body.replaceChildren(soundChips(),
      bars(() => { const mine = notes.filter(([a]) => a >= bar * n && a < bar * n + n); const all = [0, 1, 2, 3].flatMap(b => mine.map(([a, p, l]) => [a - bar * n + b * n, p, l])); write(t, all); }),
      make('div', { className: 'roll-box' }, roll),
      make('div', { className: 'row' }, rec, make('div', { className: 'speed' }, down, make('b', { textContent: 'Octave' }), up), small('Clear this bar', '', () => { change(() => write(t, notes.filter(([a]) => Math.floor(a / n) !== bar))); draw(); })),
      piano(low));
    const box = body.querySelector('.roll-box'), middle = notes.filter(([a]) => Math.floor(a / n) === bar).map(x => pitches.indexOf(x[1])).filter(r => r >= 0);
    box.scrollTop = middle.length ? (Math.min(...middle) + Math.max(...middle) + 1) / 2 / pitches.length * roll.offsetHeight - box.clientHeight / 2 : (roll.offsetHeight - box.clientHeight) / 2;
  }
  // The keys: an octave and a bit. Several fingers can play at once, and slide from key to key.
  function piano(low) {
    const keys = make('div', { className: 'piano' }), WHITE = [0, 2, 4, 5, 7, 9, 11, 12, 14, 16], home = low;
    WHITE.forEach((up, i) => {
      const w = make('button', { type: 'button', className: 'white' + (B.scale(song).includes((home + up - song.key + 120) % 12) ? ' in' : '') }, make('span', { textContent: NAMES[(home + up) % 12] }));
      w.dataset.note = home + up;
      keys.append(w);
      if (WHITE[i + 1] - up === 2) { const k = make('button', { type: 'button', className: 'black' }); k.dataset.note = home + up + 1; k.setAttribute('aria-label', NAMES[(home + up + 1) % 12]); k.style.left = `${(i + 1) / WHITE.length * 100}%`; keys.append(k); }
    });
    const fingers = new Map();
    const press = (id, el) => { const note = +el.dataset.note; fingers.set(id, { el, stop: start(note) }); el.classList.add('down'); };
    const lift = id => { const f = fingers.get(id); if (!f) return; fingers.delete(id); f.stop(); f.el.classList.remove('down'); };
    keys.addEventListener('pointerdown', e => { const el = e.target.closest('button'); if (!el) return; e.preventDefault(); if (el.hasPointerCapture?.(e.pointerId)) el.releasePointerCapture(e.pointerId); press(e.pointerId, el); });
    keys.addEventListener('pointermove', e => { const f = fingers.get(e.pointerId); if (!f) return; const el = document.elementFromPoint(e.clientX, e.clientY)?.closest?.('.piano button'); if (el && el !== f.el) { lift(e.pointerId); press(e.pointerId, el); } });
    ['pointerup', 'pointercancel', 'pointerleave'].forEach(k => keys.addEventListener(k, e => lift(e.pointerId)));
    keys.addEventListener('click', e => { const el = e.target.closest('button'); if (el && !e.detail) { const stop = start(+el.dataset.note); setTimeout(stop, 250); } });
    return keys;
  }
  // Plays a note until it's let go. While recording, it also goes into the song, on the nearest step.
  function start(pitch) {
    const off = band.key(0, at, pitch), t = song.tracks[at], p = recording ? band.position(0) : null;
    if (p === null) return off;
    const total = B.lengthOf(song), when = Math.round(p) % total, began = performance.now(), step = 15000 / band.tempo;
    return () => {
      off();
      const long = Math.max(1, Math.min(total - when, Math.round((performance.now() - began) / step)));
      if (write(t, B.readNotes(t.notes).filter(([a, n]) => !(n === pitch && a === when)).concat([[when, pitch, long]]))) { changed(); clearTimeout(redraw); redraw = setTimeout(() => { if (view === 'keys' && !root.querySelector('.piano .down')) draw(); }, 350); }
    };
  }
  let redraw = 0;
  // Letters on a computer's keyboard play too: A is the first white key, W the first black one.
  const LETTERS = 'awsedftgyhujkolp;';
  addEventListener('keydown', e => { const i = LETTERS.indexOf(e.key.toLowerCase()); if (i < 0 || e.repeat || root.hidden || view !== 'keys' || !song || e.metaKey || e.ctrlKey || e.altKey || hold[i] || /INPUT|SELECT/.test(document.activeElement?.tagName) || document.querySelector('dialog[open]') || isDrums(song.tracks[at] || { drums: 1 })) return; const s = B.SOUNDS[song.tracks[at].sound], n = 12 * (s.oct + 1 + octave) + i; root.querySelector(`.piano [data-note="${n}"]`)?.classList.add('down'); const off = start(n); hold[i] = () => { off(); root.querySelector(`.piano [data-note="${n}"]`)?.classList.remove('down'); }; });
  addEventListener('keyup', e => { const i = LETTERS.indexOf(e.key.toLowerCase()); hold[i]?.(); delete hold[i]; });

  /* ---------- mixer ---------- */
  function drawMixer() {
    const strip = (t, i) => {
      const set = (key, v) => { t[key] = v; band.mix(0, i); }, settle = el => { el.addEventListener('pointerdown', beforehand); el.addEventListener('settled', () => changed()); return el; };
      const track = make('div', { className: 'slot' }, make('i', { className: 'meter' }), make('b', { className: 'cap' })), show = () => { track.style.setProperty('--v', t.vol / 100); track.setAttribute('aria-valuenow', t.vol); };
      Object.entries({ role: 'slider', tabindex: 0, 'aria-label': `${label(t)} volume`, 'aria-valuemin': 0, 'aria-valuemax': 100, 'aria-orientation': 'vertical' }).forEach(([k, v]) => track.setAttribute(k, v));
      const move = e => { const r = track.getBoundingClientRect(); set('vol', Math.max(0, Math.min(100, Math.round((1 - (e.clientY - r.top - 14) / (r.height - 28)) * 100)))); show(); };
      let held = false;
      track.addEventListener('pointerdown', e => { beforehand(); held = true; track.setPointerCapture(e.pointerId); move(e); });
      track.addEventListener('pointermove', e => { if (held) move(e); });
      ['pointerup', 'pointercancel'].forEach(k => track.addEventListener(k, () => { if (held) { held = false; changed(); } }));
      track.addEventListener('keydown', e => { const by = { ArrowUp: 5, ArrowDown: -5 }[e.key]; if (by) { e.preventDefault(); change(() => set('vol', Math.max(0, Math.min(100, t.vol + by)))); show(); } });
      show();
      const mute = small('Mute', t.mute ? 'on' : '', () => { change(() => { if (t.mute) delete t.mute; else t.mute = true; }); band.mix(0, i); draw(); }), solo = small('Solo', band.decks[0].solo?.has(i) ? 'on' : '', () => { band.solo(0, i); draw(); });
      mute.setAttribute('aria-pressed', !!t.mute);
      solo.setAttribute('aria-pressed', !!band.decks[0].solo?.has(i));
      const el = make('div', { className: 'strip' + (t.mute ? ' muted' : '') }, make('strong', { textContent: label(t) }),
        settle(knob('Echo', t.echo, 0, v => set('echo', v))), settle(knob('Reverb', t.verb, 0, v => set('verb', v))), settle(knob('Filter', t.cut, 100, v => set('cut', v))), settle(knob('Side', t.pan + 50, 50, v => set('pan', v - 50))),
        track, mute, solo, small('Remove', 'quiet', () => { change(() => { song.tracks.splice(i, 1); }, true); draw(); }));
      el.meter = track.firstChild;
      return el;
    };
    body.replaceChildren(make('div', { className: 'scroller' }, make('div', { className: 'strips' }, ...song.tracks.map(strip), (() => { const b = button('+ Add a sound', 'strip add-strip', addSound); return b; })())));
  }

  /* ---------- all of it ---------- */
  function draw() {
    [...tabs.children].forEach(b => b.setAttribute('aria-pressed', b.dataset.view === view));
    const { scrollTop } = body, side = body.querySelector('.scroller')?.scrollLeft || 0;
    body.className = 'studio-body view-' + view;
    ({ song: drawSong, dj: drawBoard, beat: drawBeat, keys: drawKeys, mixer: drawMixer })[view]();
    body.scrollTop = scrollTop;
    if (body.querySelector('.scroller')) body.querySelector('.scroller').scrollLeft = side;
  }
  let lit = -1;
  function loop(now) {
    frame = requestAnimationFrame(loop);
    if (view === 'dj') return body.querySelectorAll('.platter').forEach(p => p.spin(now));
    if (view === 'mixer') return body.querySelectorAll('.strip').forEach((el, i) => el.meter?.style.setProperty('--level', on ? band.level(0, i) : 0));
    const p = band.position(0), n = B.barOf(song), step = p === null ? -1 : Math.floor(p);
    if (step === lit) return;
    lit = step;
    const here = Math.floor(step / n) === bar ? step % n : -1, grid = body.querySelector('.beat-grid, .roll');
    if (!grid) return;
    grid.style.setProperty('--now', here);
    grid.classList.toggle('running', here >= 0);
    if (view === 'beat') grid.querySelectorAll('.step').forEach(b => b.classList.toggle('now', +b.dataset.step === here));
  }
  return {
    // fresh: this place has no song of its own yet.
    open(mine, { dj, fresh, playing: already }) {
      song = JSON.parse(JSON.stringify(mine));
      who = dj;
      on = already;
      undo = [];
      bar = 0;
      open = -1;
      all = false;
      band.load(0, song);
      drawHead();
      draw();
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(loop);
      if (fresh) themes(true);
    },
    // What was only for playing live goes back to how it was.
    close() {
      if (!song) return;
      cancelAnimationFrame(frame);
      Object.values(hold).forEach(off => off());
      recording = false;
      band.stop(1);
      second = null;
      band.decks[1].song = null;
      band.cross(0);
      band.decks[0].solo?.clear();
      Object.entries(B.KNOBS).forEach(([k, v]) => band.turn(k, v));
      band.load(0, song);
      song = null;
    }
  };
}
