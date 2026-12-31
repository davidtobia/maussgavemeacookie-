/* The band behind the music maker: sounds, starting themes, and two decks that play songs through a DJ's effects.
   A song is four bars of sixteenth notes. Every sound is made here; there are no recordings. */
const PokemonBand = (() => {
  const BARS = 4, STEPS = { '4/4': 16, '3/4': 12, '6/8': 12, '5/4': 20, '7/8': 14 };
  const BEATS = { '4/4': [0, 4, 8, 12], '3/4': [0, 4, 8], '6/8': [0, 6], '5/4': [0, 4, 8, 12, 16], '7/8': [0, 4, 8] };   // where the beats fall in a bar
  const KEYS = ['C', 'C#', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B'];
  const scale = song => song.minor ? [0, 2, 3, 5, 7, 8, 10] : [0, 2, 4, 5, 7, 9, 11];
  const barOf = song => STEPS[song.sig], lengthOf = song => barOf(song) * BARS;
  const hertz = n => 440 * 2 ** ((n - 69) / 12);
  // A step of the scale as a note: 0 is the key itself in that octave.
  const note = (song, degree, octave) => song.key + 12 * (octave + 1 + Math.floor(degree / 7)) + scale(song)[(degree % 7 + 7) % 7];

  /* ---------- notes and drums as text ---------- */
  const two = n => n.toString(36).padStart(2, '0');
  const readNotes = text => (text.match(/.{6}/g) || []).map(n => [0, 2, 4].map(i => parseInt(n.slice(i, i + 2), 36)));
  const writeNotes = notes => notes.filter(([, , d]) => d > 0).sort((a, b) => a[0] - b[0] || a[1] - b[1]).slice(0, 96).map(n => n.map(two).join('')).join('');
  const readRow = (hex, length) => Array.from({ length }, (_, i) => (parseInt(hex[i >> 2] || '0', 16) >> (3 - i % 4) & 1) === 1);
  const writeRow = on => { let hex = ''; for (let i = 0; i < on.length; i += 4) hex += [0, 1, 2, 3].reduce((n, j) => n * 2 + (on[i + j] ? 1 : 0), 0).toString(16); return hex.replace(/0+$/, ''); };

  /* ---------- the sounds ---------- */
  const ROWS = ['Kick', 'Snare', 'Clap', 'Hat', 'Open hat', 'Tom', 'Shaker', 'Crash'];
  // Oscillators as [shape, cents, times the pitch, level]; env as attack, decay, sustain, release; low as filter from, to, seconds, sharpness.
  const SOUNDS = {
    club: { name: 'Club drums', kind: 'drums' }, boom: { name: 'Deep drums', kind: 'drums' }, live: { name: 'Acoustic drums', kind: 'drums' }, chip: { name: 'Game drums', kind: 'drums' },
    bass: { name: 'Bass', kind: 'notes', oct: 2, osc: [['sawtooth', 0, 1, .5], ['square', 5, .5, .35]], env: [.004, .18, .6, .06], low: [1500, 380, .2, 4], level: .62 },
    sub: { name: 'Sub bass', kind: 'notes', oct: 1, osc: [['sine', 0, 1, .9], ['triangle', 0, 2, .22]], env: [.008, .3, .85, .08], level: .8 },
    acid: { name: 'Squelchy bass', kind: 'notes', oct: 2, osc: [['sawtooth', 0, 1, .7]], env: [.003, .2, .5, .05], low: [3600, 260, .17, 16], level: .4 },
    wobble: { name: 'Wobble bass', kind: 'notes', oct: 2, osc: [['sawtooth', -12, 1, .45], ['sawtooth', 12, 1, .45], ['square', 0, .5, .4]], env: [.006, .1, .9, .04], wob: true, level: .5 },
    piano: { name: 'Piano', kind: 'notes', oct: 4, osc: [['triangle', 0, 1, .7], ['sine', 0, 2, .25], ['sawtooth', 3, 1, .1]], env: [.003, .9, .08, .15], low: [4200, 1100, .5, .5], level: .5 },
    keys: { name: 'Electric piano', kind: 'notes', oct: 4, osc: [['sine', 0, 1, .75], ['sine', 0, 4, .13], ['triangle', -4, 1, .22]], env: [.004, 1, .2, .2], level: .5 },
    organ: { name: 'Organ', kind: 'notes', oct: 4, osc: [['sine', 0, .5, .4], ['sine', 0, 1, .5], ['sine', 2, 2, .3], ['sine', 0, 3, .16]], env: [.008, .1, .95, .05], level: .34 },
    strings: { name: 'Strings', kind: 'notes', oct: 4, osc: [['sawtooth', -9, 1, .3], ['sawtooth', 9, 1, .3], ['sawtooth', 0, 2, .1]], env: [.14, .2, .9, .3], low: [2600, 2600, 1, .5], level: .36 },
    pad: { name: 'Soft pad', kind: 'notes', oct: 4, osc: [['sawtooth', -7, 1, .25], ['triangle', 7, 1, .5]], env: [.3, .3, .9, .6], low: [700, 1500, .9, 1], level: .42 },
    pluck: { name: 'Pluck', kind: 'notes', oct: 5, osc: [['sawtooth', -6, 1, .4], ['sawtooth', 6, 1, .4]], env: [.002, .22, .02, .08], low: [5200, 500, .18, 3], level: .46 },
    lead: { name: 'Lead synth', kind: 'notes', oct: 5, osc: [['sawtooth', -12, 1, .34], ['sawtooth', 12, 1, .34], ['square', 0, 1, .16]], env: [.008, .2, .75, .1], low: [5200, 3000, .3, 1], level: .34 },
    beep: { name: 'Game synth', kind: 'notes', oct: 5, osc: [['square', 0, 1, .5]], env: [.002, .1, .6, .03], level: .22 },
    bell: { name: 'Bells', kind: 'notes', oct: 5, osc: [['sine', 0, 1, .6], ['sine', 0, 2.76, .2], ['sine', 0, 5.4, .08]], env: [.002, 1.1, .02, .4], level: .46 },
    guitar: { name: 'Guitar', kind: 'notes', oct: 4, string: true, level: .75 },
    brass: { name: 'Brass', kind: 'notes', oct: 4, osc: [['sawtooth', -6, 1, .36], ['sawtooth', 6, 1, .36]], env: [.03, .12, .8, .07], low: [900, 3400, .08, 1], level: .4 },
    flute: { name: 'Flute', kind: 'notes', oct: 5, osc: [['sine', 0, 1, .7], ['triangle', 0, 2, .12]], env: [.05, .1, .85, .1], sway: 5, level: .42 },
    ooh: { name: 'Ooh', kind: 'voice', oct: 4, mouth: [[330, 750, 2400]], env: [.07, .1, .9, .14], level: 1.25 },
    aah: { name: 'Aah', kind: 'voice', oct: 4, mouth: [[760, 1180, 2650]], env: [.06, .1, .9, .14], level: 1 },
    yeah: { name: 'Yeah', kind: 'voice', oct: 4, mouth: [[290, 2200, 2900], [640, 1700, 2500], [740, 1150, 2500]], env: [.02, .1, .85, .1], level: 1.1 },
    hey: { name: 'Hey', kind: 'voice', oct: 4, mouth: [[640, 1750, 2550], [340, 2250, 2950]], env: [.012, .16, .3, .08], breath: true, short: .24, level: 1.35 },
    robot: { name: 'Robot voice', kind: 'voice', oct: 3, mouth: [[700, 1150, 2500], [330, 2200, 2900], [440, 900, 2400], [580, 1800, 2600]], env: [.004, .1, .9, .03], robot: true, level: .95 },
    choir: { name: 'Choir', kind: 'voice', oct: 4, mouth: [[560, 960, 2600]], env: [.25, .1, .9, .45], many: true, level: .7 }
  };

  // Each drum is drawn once as a short sound and then replayed, which phones manage easily.
  const drawn = {};
  function kit(style) {
    return drawn[style] ||= Promise.all(ROWS.map(async (_, row) => {
      const long = [.7, .4, .4, .12, .5, .5, .14, 1.8][row], c = new OfflineAudioContext(1, 44100 * long, 44100), out = c.createGain();
      out.connect(c.destination);
      const noise = c.createBuffer(1, 44100 * long, 44100), d = noise.getChannelData(0);
      let seed = 11 + row;
      for (let i = 0; i < d.length; i++) { seed = seed * 16807 % 2147483647; d[i] = seed / 1073741823.5 - 1; if (style === 'chip') d[i] = i % 7 ? d[i - 1] : Math.sign(d[i]) * .7; }
      const fade = (loud, t, to = out, at = 0) => { const g = c.createGain(); g.gain.setValueAtTime(loud, at); g.gain.exponentialRampToValueAtTime(loud * .002, at + t); g.connect(to); return g; };
      const tone = (type, from, to, slide, t, loud) => { const o = c.createOscillator(); o.type = style === 'chip' ? 'square' : type; o.frequency.setValueAtTime(from, 0); o.frequency.exponentialRampToValueAtTime(to, slide); o.connect(fade(style === 'chip' ? loud * .4 : loud, t)); o.start(); o.stop(long); };
      const hiss = (type, f, q, t, loud, at = 0) => { const s = c.createBufferSource(), k = c.createBiquadFilter(); s.buffer = noise; k.type = type; k.frequency.value = f; k.Q.value = q; s.connect(k).connect(fade(loud, t, out, at)); s.start(at); };
      const [deep, real] = [style === 'boom', style === 'live'];
      [() => { tone('sine', real ? 130 : 170, deep ? 40 : real ? 58 : 47, deep ? .12 : .07, deep ? .68 : real ? .26 : .34, 1); hiss('highpass', 2500, .7, .012, .25); },
        () => { tone('triangle', real ? 220 : 250, 165, .06, .15, .5); hiss('bandpass', real ? 3200 : 2300, .5, deep ? .16 : real ? .28 : .2, .75); hiss('highpass', 6000, .7, .1, .28); },
        () => { [0, .011, .024].forEach((at, i) => hiss('bandpass', 1500, 1.1, i === 2 ? .2 : .02, .9, at)); },
        () => hiss('highpass', real ? 7000 : 8600, .8, real ? .07 : .045, .42),
        () => hiss('highpass', 7600, .8, .36, .38),
        () => { tone('sine', 190, 84, .16, .42, .8); hiss('bandpass', 700, 1, .03, .25); },
        () => hiss('bandpass', 6200, 1.4, .09, .5),
        () => { hiss('highpass', 5200, .5, 1.7, .4); hiss('bandpass', 3300, .6, .6, .25); }][row]();
      return c.startRendering();
    }));
  }
  const plucked = {};
  // A string: a burst of noise going round a loop as long as the note, a little softer each time.
  function string(ctx, n) {
    return plucked[n] ||= (() => {
      const rate = 22050, size = Math.round(rate / hertz(n)), b = ctx.createBuffer(1, rate * 1.8, rate), d = b.getChannelData(0);
      let seed = 5 + n;
      for (let i = 0; i < d.length; i++) {
        if (i < size) { seed = seed * 16807 % 2147483647; d[i] = seed / 1073741823.5 - 1; if (i) d[i] = d[i] * .6 + d[i - 1] * .4; } else d[i] = (d[i - size] + d[i - size + 1]) * .4975;
      }
      return b;
    })();
  }

  // Sounds one note into `out`. Returns a way to end it early, for the keyboard.
  function sound(ctx, out, key, n, t, long, loud = 1, turn = 0) {
    const s = SOUNDS[key], f = hertz(n), g = ctx.createGain(), sources = [];
    if (s.short) long = Math.min(long, s.short);
    if (s.string) {
      const b = ctx.createBufferSource();
      b.buffer = string(ctx, n);
      g.gain.setValueAtTime(s.level * loud, t);
      g.gain.setTargetAtTime(0, t + Math.max(.25, long), .09);
      b.connect(g).connect(out);
      b.start(t);
      b.stop(t + Math.max(.25, long) + .6);
      return () => g.gain.setTargetAtTime(0, ctx.currentTime, .06);
    }
    const [a, d, hold, r] = s.env, top = s.level * loud, end = Math.max(t + a + .01, t + long);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(top, t + a);
    g.gain.setTargetAtTime(top * hold, t + a, d / 3);
    g.gain.setTargetAtTime(0, end, r / 3);
    g.connect(out);
    let into = g;
    const start = (node, stop = end + r * 1.6) => { node.start(t); node.stop(stop); sources.push(node); };
    const osc = (type, freq, cents, level, to) => {
      const o = ctx.createOscillator(), k = ctx.createGain();
      o.type = type; o.frequency.value = freq; o.detune.value = cents; k.gain.value = level;
      o.connect(k).connect(to);
      start(o);
      return o;
    };
    if (s.kind === 'voice') {
      const throat = ctx.createGain(), step = s.robot ? turn % s.mouth.length : 0;
      [0, 1, 2].forEach(i => {
        const b = ctx.createBiquadFilter(), k = ctx.createGain(), shapes = s.robot ? [s.mouth[step], s.mouth[(step + 1) % s.mouth.length]] : s.mouth;
        b.type = 'bandpass';
        b.Q.value = [7, 10, 9][i];
        b.frequency.setValueAtTime(shapes[0][i], t);
        shapes.slice(1).forEach((m, j) => b.frequency.linearRampToValueAtTime(m[i], t + Math.min(long, .45) * (j + 1) / (shapes.length - 1)));
        k.gain.value = [1, .55, .28][i];
        throat.connect(b).connect(k).connect(g);
      });
      const body = ctx.createBiquadFilter();
      body.frequency.value = Math.max(260, f * 1.3);
      const under = ctx.createGain();
      under.gain.value = .12;
      throat.connect(body).connect(under).connect(g);
      const voices = (s.many ? [-14, 0, 13] : s.robot ? [0] : [-5, 5]).map(cents => osc(s.robot ? 'square' : 'sawtooth', f, cents, s.many ? .3 : .45, throat));
      if (!s.robot && long > .3) { const v = ctx.createOscillator(), k = ctx.createGain(); v.frequency.value = 5.4; k.gain.setValueAtTime(0, t); k.gain.linearRampToValueAtTime(f * .009, t + .45); v.connect(k); voices.forEach(o => k.connect(o.frequency)); start(v); }
      if (s.breath) voices.forEach(o => { o.frequency.setValueAtTime(f * 1.12, t); o.frequency.exponentialRampToValueAtTime(f * .82, t + .24); });
    } else {
      if (s.low) {
        const [from, to, time, q] = s.low, low = ctx.createBiquadFilter();
        low.Q.value = q;
        low.frequency.setValueAtTime(Math.max(from, f * 1.5), t);
        low.frequency.exponentialRampToValueAtTime(Math.max(to, f * 1.05), t + time);
        low.connect(into);
        into = low;
      }
      if (s.wob) {
        const low = ctx.createBiquadFilter(), v = ctx.createOscillator(), k = ctx.createGain();
        low.Q.value = 9; low.frequency.value = 950; k.gain.value = 780;
        v.frequency.value = [4.7, 9.3, 7, 2.3][turn % 4];
        v.connect(k).connect(low.frequency);
        low.connect(into);
        into = low;
        start(v);
      }
      const played = s.osc.map(([type, cents, times, level]) => osc(type, f * times, cents, level, into));
      if (s.sway) { const v = ctx.createOscillator(), k = ctx.createGain(); v.frequency.value = s.sway; k.gain.value = f * .007; v.connect(k); played.forEach(o => k.connect(o.frequency)); start(v); }
    }
    return () => { const at = ctx.currentTime; g.gain.cancelScheduledValues(at); g.gain.setTargetAtTime(0, at, r / 3); sources.forEach(o => { try { o.stop(at + r * 2); } catch { /* already over */ } }); };
  }

  /* ---------- starting themes ----------
     Patterns are one bar, a character for each sixteenth. Drums: x is a hit. Bass: 1, 3, 5, 7 and 8 are notes of that bar's chord.
     Chords: x starts it. Arp: 1 to 6 climb the chord. Lead: four bars of steps of the scale, 1 to 9 then a to e. '-' holds a note and '.' is silence. */
  const THEMES = {
    house: { name: 'House', bpm: 124, key: 9, minor: true, swing: 8, chords: [0, 5, 2, 6], kit: 'club', drums: { k: 'x...x...x...x...', c: '....x.......x...', o: '..x...x...x...x.', m: 'x.xxx.xxx.xxx.xx' },
      parts: [['bass', 'bass', '..1-..1...1-..8.', 78], ['piano', 'chord', 'x..x..x...x..x..', 62, { verb: 25 }], ['strings', 'chord', 'x---------------', 34, { verb: 40 }], ['ooh', 'lead', ['5-------3-------', '5---4---3-------', '7-------5-------', '4---3---2-------'], 48, { verb: 45, echo: 20 }]] },
    techno: { name: 'Techno', bpm: 134, key: 5, minor: true, chords: [0, 0, 5, 6], kit: 'club', drums: { k: 'x...x...x...x...', h: '..x...x...x...x.', c: '....x.......x...', m: 'xxxxxxxxxxxxxxxx', t: '.......x......x.' },
      parts: [['acid', 'bass', '1.11.1.81.13.158', 72, { echo: 15 }], ['pluck', 'arp', '1..3..5..4..2..6', 50, { echo: 45, verb: 25 }], ['pad', 'chord', 'x---------------', 45, { verb: 45 }], ['robot', 'lead', ['1.1.3...........', '................', '1.1.4...3.......', '................'], 44, { echo: 40 }]] },
    disco: { name: 'Disco', bpm: 118, key: 2, minor: true, chords: [0, 3, 6, 2], kit: 'live', drums: { k: 'x...x...x...x...', s: '....x.......x...', h: 'x.x.x.x.x.x.x.x.', o: '..x...x...x...x.' },
      parts: [['bass', 'bass', '1.8.1.8.1.8.5.8.', 78], ['guitar', 'chord', '..xx..x...xx..x.', 55], ['strings', 'lead', ['5---------7-8---', '6-------5---4---', '7-------6---5---', '5-------4---3---'], 45, { verb: 35 }], ['brass', 'chord', '..........x..x..', 44, { verb: 20 }]] },
    trance: { name: 'Trance', bpm: 138, key: 4, minor: true, chords: [0, 5, 2, 6], kit: 'club', drums: { k: 'x...x...x...x...', c: '....x.......x...', o: '..x...x...x...x.', h: 'xxxxxxxxxxxxxxxx' },
      parts: [['bass', 'bass', '..11..11..11..11', 74], ['pluck', 'arp', '1.3.5.3.4.3.5.6.', 60, { echo: 35, verb: 25 }], ['lead', 'lead', ['8---7---5-------', '6---5---3-------', '5---7---9---7---', '6---5---4---5---'], 50, { echo: 25, verb: 35 }], ['aah', 'chord', 'x---------------', 34, { verb: 50 }]] },
    dnb: { name: 'Drum and bass', bpm: 172, key: 7, minor: true, chords: [0, 0, 5, 3], kit: 'live', drums: { k: 'x.........x.....', s: '....x.......x...', h: 'x.x.x.x.x.x.x.x.', m: '.x.x...x.x.x...x' },
      parts: [['sub', 'bass', '1-----..1---5---', 85], ['keys', 'chord', 'x-----------x---', 50, { verb: 40 }], ['bell', 'arp', '..3...5...4.....', 45, { echo: 45, verb: 35 }], ['yeah', 'lead', ['................', '5---............', '................', '7-5-............'], 46, { echo: 45, verb: 30 }]] },
    dubstep: { name: 'Dubstep', bpm: 140, key: 5, minor: true, chords: [0, 0, 5, 4], kit: 'boom', drums: { k: 'x.........x.....', s: '........x.......', h: '..x...x...x..xx.', x: '................' },
      parts: [['wobble', 'bass', '1-----1---3-1---', 74], ['sub', 'bass', '1-------1-------', 60], ['lead', 'lead', ['8.......7.......', '8...7...5.......', '9.......8.......', '7...8...5.......'], 40, { echo: 40, verb: 30 }], ['hey', 'lead', ['........1.......', '........1.......', '........1.......', '........1.1.1...'], 44, { verb: 20 }]] },
    trap: { name: 'Trap', bpm: 142, key: 1, minor: true, chords: [0, 0, 5, 4], kit: 'boom', drums: { k: 'x.....x...x.....', c: '........x.......', h: 'x.x.x.xxx.x.xxxx', o: '..............x.' },
      parts: [['sub', 'bass', '1-----1---1-----', 88], ['bell', 'lead', ['8.5.3.5.8.5.3.5.', '8.5.3.5.9.8.7.5.', '8.6.3.6.8.6.3.6.', '9.7.5.7.9.7.5.4.'], 48, { verb: 40, echo: 15 }], ['choir', 'chord', 'x---------------', 40, { verb: 50 }]] },
    hiphop: { name: 'Hip hop', bpm: 92, key: 0, minor: true, swing: 32, chords: [0, 3, 5, 4], kit: 'live', drums: { k: 'x......x..x.....', s: '....x.......x...', h: 'x.x.x.x.x.x.x.x.' },
      parts: [['bass', 'bass', '1--...1.5-..7.8.', 80], ['keys', 'chord', 'x-----..x---....', 58, { verb: 25 }], ['guitar', 'arp', '..3.5.....4.6...', 45, { echo: 25 }], ['aah', 'lead', ['..5-..........3-', '................', '..5-..........4-', '................'], 40, { verb: 35, echo: 30 }]] },
    reggaeton: { name: 'Reggaeton', bpm: 96, key: 9, minor: true, chords: [0, 5, 2, 6], kit: 'boom', drums: { k: 'x...x...x...x...', s: '...x..x....x..x.', h: 'x.x.x.x.x.x.x.x.' },
      parts: [['sub', 'bass', '1-..1-1-1-..1-1-', 84], ['pluck', 'arp', '1..2..3.1..2..3.', 52, { echo: 20, verb: 20 }], ['brass', 'lead', ['................', '......5.6.5.3...', '................', '......7.6.5.4...'], 42, { verb: 25 }], ['hey', 'lead', ['1...............', '................', '1...............', '..........1.1...'], 46, { verb: 15 }]] },
    synth: { name: 'Synthwave', bpm: 104, key: 6, minor: true, chords: [0, 5, 6, 3], kit: 'club', drums: { k: 'x.......x.......', s: '....x.......x...', h: 'x.x.x.x.x.x.x.x.', t: '..............xx' },
      parts: [['bass', 'bass', '1.1.1.1.1.1.8.1.', 78], ['pad', 'chord', 'x---------------', 55, { verb: 45 }], ['beep', 'arp', '1.2.3.4.5.4.3.2.', 44, { echo: 40 }], ['lead', 'lead', ['5-------8---7---', '6-----------5---', '7-------9---8---', '6---5---4-------'], 44, { echo: 30, verb: 35 }]] },
    waltz: { name: 'Waltz', bpm: 156, key: 7, minor: false, sig: '3/4', chords: [0, 3, 4, 0], kit: 'live', drums: { k: 'x...........', h: '....x...x...', m: '....x...x...' },
      parts: [['bass', 'bass', '1---........', 78], ['piano', 'chord', '....x-..x-..', 58, { verb: 30 }], ['flute', 'lead', ['5-------3---', '6-------4---', '7---6---5---', '8-----------'], 55, { verb: 40 }], ['strings', 'chord', 'x-----------', 34, { verb: 45 }]] },
    campfire: { name: 'Campfire', bpm: 84, key: 7, minor: false, sig: '6/8', chords: [0, 4, 5, 3], kit: 'live', drums: { k: 'x...........', s: '......x.....', m: 'x.x.x.x.x.x.' },
      parts: [['guitar', 'arp', '1.3.4.5.4.3.', 78, { verb: 20 }], ['bass', 'bass', '1-----5-----', 62], ['flute', 'lead', ['5-----3-----', '5---4-2-----', '6-----3-----', '4---3-1-----'], 45, { verb: 45, echo: 15 }], ['ooh', 'chord', 'x-----------', 40, { verb: 50 }]] },
    five: { name: 'Jazz in five', bpm: 164, key: 3, minor: true, sig: '5/4', swing: 30, chords: [0, 0, 3, 4], kit: 'live', drums: { k: 'x.........x.........', h: '....x...........x...', m: 'x...x.x.x...x...x...' },
      parts: [['bass', 'bass', '1---5---8---5---7---', 78], ['piano', 'chord', 'x-..........x-......', 56, { verb: 20 }], ['brass', 'lead', ['1---3---4---5-------', '....7---5---4---3---', '1---3---4---5-------', '8---7---5-----------'], 44, { verb: 30 }]] },
    seven: { name: 'Rock in seven', bpm: 128, key: 4, minor: true, sig: '7/8', chords: [0, 0, 5, 6], kit: 'live', drums: { k: 'x.....x.......', s: '....x.....x...', h: 'x.x.x.x.x.x.x.' },
      parts: [['bass', 'bass', '1.1.8.1.1.5.7.', 78], ['guitar', 'chord', 'x...x...x.....', 62, { verb: 15 }], ['organ', 'chord', 'x-------------', 36, { verb: 25 }], ['lead', 'lead', ['5---7---8-----', '7---5---4-----', '5---7---8-----', '9---8---7-----'], 40, { echo: 25, verb: 25 }]] }
  };
  // What a newly added sound plays until it's changed.
  const FIRST = { bass: ['bass', '1...1...1...5...'], sub: ['bass', '1-------1---5---'], acid: ['bass', '1.1.8.1.1.3.5.1.'], wobble: ['bass', '1-------1---1---'],
    piano: ['chord', 'x-----x-----x---'], keys: ['chord', 'x-------x-------'], organ: ['chord', '..x...x...x...x.'], strings: ['chord', 'x---------------'], pad: ['chord', 'x---------------'], guitar: ['arp', '1.3.4.3.5.4.3.4.'], brass: ['chord', 'x-..........x-x-'],
    pluck: ['arp', '1.3.5.3.4.3.5.3.'], beep: ['arp', '1.2.3.4.5.4.3.2.'], bell: ['arp', '1.....4.....5...'], lead: ['lead', ['5-------8---7---', '5---------------', '6-------5---4---', '5---------------']], flute: ['lead', ['5---6---5-------', '3---------------', '4---5---6-------', '5---------------']],
    ooh: ['chord', 'x---------------'], aah: ['chord', 'x-------x-------'], choir: ['chord', 'x---------------'], yeah: ['lead', ['8---............', '................', '7---............', '5-5-............']], hey: ['lead', ['1.......1.......', '1.......1.......', '1.......1.......', '1.......1.1.1...']], robot: ['lead', ['1.1.3.3.1.......', '1.1.4.4.3.......', '1.1.3.3.1.......', '5.5.4.4.3.......']] };
  const DRUM_KEYS = ['k', 's', 'c', 'h', 'o', 't', 'm', 'x'];

  // A bar made longer repeats from its start; one made shorter loses its end.
  const fitBar = (text, size) => Array.from({ length: size }, (_, i) => { const ch = text[i % text.length]; return i === 0 && ch === '-' ? '.' : ch; }).join('');
  function play(song, key, style, pattern) {
    const size = barOf(song), notes = [], oct = SOUNDS[key].oct;
    for (let bar = 0; bar < BARS; bar++) {
      const text = fitBar(Array.isArray(pattern) ? pattern[bar] : pattern, size), root = song.chords[bar];
      // The chord's notes, turned so they stay near each other from bar to bar.
      const chord = [0, 2, 4].map(d => { let n = note(song, root + d, oct); while (n > 12 * (oct + 1) + 11 + 4) n -= 12; return n; }).sort((a, b) => a - b);
      [...text].forEach((ch, i) => {
        if (ch === '.' || ch === '-') return;
        let long = 1;
        while (text[i + long] === '-') long++;
        const at = bar * size + i, add = n => notes.push([at, Math.max(24, Math.min(96, n)), long]);
        if (style === 'chord') chord.forEach(add);
        else if (style === 'arp') add(chord[(ch - 1) % 3] + 12 * Math.floor((ch - 1) / 3));
        else if (style === 'bass') { let base = note(song, root, oct); if (base > 12 * (oct + 1) + 9) base -= 12; add(base + (ch === '8' ? 12 : note(song, root + +ch - 1, oct) - note(song, root, oct))); }
        else add(note(song, parseInt(ch, 16) - 1, oct));
      });
    }
    return writeNotes(notes);
  }
  // Its parts are in the order that PokemonStore keeps them.
  const track = (sound, { drums, notes, ...more }) => ({ sound, ...(drums ? { drums } : { notes }), vol: 70, pan: 0, echo: 0, verb: 0, cut: 100, ...more });
  function drumsFrom(song, pattern) {
    const size = barOf(song);
    return DRUM_KEYS.map(k => {
      const bar = fitBar(pattern[k] || '.', size), on = Array.from({ length: size * BARS }, (_, i) => bar[i % size] === 'x');
      if (k === 'x' && pattern.k) on[0] = true;
      if (k === 's' && pattern.s) [2, 1].forEach(back => { on[size * BARS - back] = true; });   // a little fill before it comes round
      return writeRow(on);
    });
  }
  function create(name) {
    const t = THEMES[name], song = { theme: name, bpm: t.bpm, sig: t.sig || '4/4', key: t.key, minor: t.minor, swing: t.swing || 0, chords: [...t.chords], tracks: [] };
    song.tracks.push(track(t.kit, { drums: drumsFrom(song, t.drums), vol: 82 }));
    t.parts.forEach(([sound, style, pattern, vol, more]) => song.tracks.push(track(sound, { notes: play(song, sound, style, pattern), vol, ...more })));
    return song;
  }
  function add(song, sound) {
    const t = SOUNDS[sound].kind === 'drums' ? track(sound, { drums: drumsFrom(song, { k: 'x...x...x...x...', h: '..x...x...x...x.', c: '....x.......x...' }) }) : track(sound, { notes: play(song, sound, ...FIRST[sound]), verb: 20, vol: 60 });
    song.tracks.push(t);
    return t;
  }
  // The drums of a theme, fitted to this song's time.
  const beat = (song, name) => drumsFrom(song, THEMES[name].drums);
  function changeTime(song, sig) {
    const old = barOf(song), size = STEPS[sig];
    song.tracks.forEach(t => {
      if (t.drums) t.drums = t.drums.map(hex => { const on = readRow(hex, old * BARS); return writeRow(Array.from({ length: size * BARS }, (_, i) => on[Math.floor(i / size) * old + i % size % old])); });
      else {
        const notes = readNotes(t.notes), out = [];
        for (let bar = 0; bar < BARS; bar++) for (let from = 0; from < size; from += old) notes.forEach(([at, n, long]) => {
          const i = at - bar * old;
          if (i < 0 || i >= old || from + i >= size) return;
          if (from && long >= old - i && i === 0) return;   // one already held across the bar is made longer below
          out.push([bar * size + from + i, n, Math.min(i + long >= old && !from ? size - i : long, size - from - i)]);
        });
        t.notes = writeNotes(out);
      }
    });
    song.sig = sig;
  }
  function changeKey(song, key, minor) {
    const from = scale(song), to = scale({ minor }), shift = (key - song.key + 18) % 12 - 6;
    song.tracks.forEach(t => { if (t.notes) t.notes = writeNotes(readNotes(t.notes).map(([at, n, long]) => { const d = from.indexOf(((n - song.key) % 12 + 12) % 12); return [at, Math.max(24, Math.min(96, n + shift + (d < 0 ? 0 : to[d] - from[d]))), long]; })); });
    Object.assign(song, { key, minor });
  }

  /* ---------- the decks ---------- */
  function room(ctx) {
    const long = 2.4, b = ctx.createBuffer(2, ctx.sampleRate * long, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) { const d = b.getChannelData(ch); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) ** 3.2; }
    return b;
  }
  const near = (param, v, ctx, t = .02) => param.setTargetAtTime(v, ctx.currentTime, t);
  const KNOBS = { low: 50, mid: 50, high: 50, filter: 50, echo: 0, verb: 0, speed: 50 };

  function make() {
    let ctx = null, fx, timer, loud = 1;
    const knobs = { ...KNOBS };
    let fade = 0;   // 0 is all deck A, 100 all deck B
    const deck = () => ({ song: null, on: false, step: 0, next: 0, at: 0, gain: null, nodes: [], held: false, level: 1 });
    const decks = [deck(), deck()], heard = [];
    const tempo = () => (decks[0].song || decks[1].song)?.bpm * 2 ** ((knobs.speed - 50) / 100);
    const stepTime = () => 15 / tempo();

    function build() {
      ctx = PokemonSound.wake();
      const g = v => { const n = ctx.createGain(); n.gain.value = v; return n; }, f = (type, hz, q = .7) => { const n = ctx.createBiquadFilter(); n.type = type; n.frequency.value = hz; n.Q.value = q; return n; };
      fx = { mix: g(1), low: f('lowshelf', 160), mid: f('peaking', 1000), high: f('highshelf', 4200), lp: f('lowpass', 20000, 1.1), hp: f('highpass', 10, 1.1), out: g(loud), squash: ctx.createDynamicsCompressor(), delay: ctx.createDelay(2), back: g(.42), echoIn: g(1), verbIn: g(1), echoAll: g(0), verbAll: g(0), room: ctx.createConvolver(), wet: g(.55), pads: g(.8) };
      Object.entries({ threshold: -12, knee: 8, ratio: 5, attack: .004, release: .16 }).forEach(([k, v]) => { fx.squash[k].value = v; });
      fx.mix.connect(fx.low).connect(fx.mid).connect(fx.high).connect(fx.lp).connect(fx.hp).connect(fx.out);
      fx.out.connect(fx.squash).connect(ctx.destination);
      const soft = f('lowpass', 3200);
      fx.echoIn.connect(fx.delay).connect(soft).connect(fx.back).connect(fx.delay);
      soft.connect(fx.out);
      fx.hp.connect(fx.echoAll).connect(fx.echoIn);
      fx.hp.connect(fx.verbAll).connect(fx.verbIn);
      fx.room.buffer = room(ctx);
      fx.verbIn.connect(fx.room).connect(fx.wet).connect(fx.out);
      fx.pads.connect(fx.out);
      fx.pads.connect(fx.verbAll);
      decks.forEach(d => { d.gain = g(1); d.gain.connect(fx.mix); d.nodes = []; if (d.song) wire(d); });
      Object.keys(knobs).forEach(turn);
      cross(fade);
    }
    const ready = () => { const live = PokemonSound.wake(); if (ctx !== live) build(); return ctx; };
    function wire(d) {
      d.nodes.forEach(n => n.all.disconnect());
      d.nodes = d.song.tracks.map(t => {
        const n = { into: ctx.createGain(), cut: ctx.createBiquadFilter(), vol: ctx.createGain(), pan: ctx.createStereoPanner?.() || ctx.createGain(), all: ctx.createGain(), echo: ctx.createGain(), verb: ctx.createGain(), kit: null };
        n.into.connect(n.cut).connect(n.vol).connect(n.pan).connect(n.all).connect(d.gain);
        n.meter = ctx.createAnalyser();
        n.meter.fftSize = 256;
        n.all.connect(n.meter);
        n.all.connect(n.echo).connect(fx.echoIn);
        n.all.connect(n.verb).connect(fx.verbIn);
        if (t.drums) kit(t.sound).then(k => { n.kit = k; });
        return n;
      });
      d.song.tracks.forEach((_, i) => mix(decks.indexOf(d), i));
    }
    // Sets one track's volume, side and effects. With any track on solo, only those are heard.
    function mix(which, i) {
      const d = decks[which], t = d.song?.tracks[i], n = d.nodes[i];
      if (!ctx || !t || !n) return;
      const share = which ? fade / 100 : 1 - fade / 100, bus = Math.min(1, share * 2);
      near(n.vol.gain, t.mute || (d.solo?.size && !d.solo.has(i)) ? 0 : (t.vol / 100) ** 1.5 * 1.1, ctx);
      if (n.pan.pan) near(n.pan.pan, t.pan / 50, ctx);
      near(n.cut.frequency, t.cut >= 100 ? 20000 : 90 * 220 ** (t.cut / 100), ctx);
      near(n.echo.gain, t.echo / 100 * .7 * bus, ctx);
      near(n.verb.gain, t.verb / 100 * .8 * bus, ctx);
    }
    function cross(v) {
      fade = v;
      if (!ctx) return;
      decks.forEach((d, i) => { near(d.gain.gain, (d.held ? .15 : 1) * Math.min(1, (i ? v : 100 - v) / 50), ctx); d.song?.tracks.forEach((_, n) => mix(i, n)); });
    }
    function turn(name) {
      if (!ctx) return;
      const v = knobs[name], off = (v - 50) / 50;
      if (name === 'low' || name === 'mid' || name === 'high') near(fx[name].gain, off < 0 ? off * 30 : off * 9, ctx);
      if (name === 'filter') { near(fx.lp.frequency, off < -.04 ? 20000 * 200 ** off : 20000, ctx); near(fx.hp.frequency, off > .04 ? 20 * 220 ** off : 10, ctx); }
      if (name === 'echo') near(fx.echoAll.gain, v / 100 * .8, ctx);
      if (name === 'verb') near(fx.verbAll.gain, v / 100, ctx);
      if (name === 'speed' && tempo()) near(fx.delay.delayTime, Math.min(1.9, stepTime() * 3), ctx, .1);
    }
    function schedule() {
      if (!ctx || ctx.state !== 'running') return;
      decks.forEach((d, which) => {
        if (!d.on || !d.song) return;
        const step = stepTime();
        if (d.next < ctx.currentTime - .3) d.next = ctx.currentTime + .05;   // it was away for a while
        while (d.next < ctx.currentTime + .16) {
          const size = lengthOf(d.song), i = d.step % size, t = d.next + (i % 2 ? step * d.song.swing / 100 : 0);
          d.song.tracks.forEach((tr, k) => {
            const n = d.nodes[k];
            if (!n || (tr.mute && !d.solo?.has(k)) || (d.solo?.size && !d.solo.has(k))) return;
            if (tr.drums) { if (n.kit) tr.drums.forEach((hex, row) => { if (hex && parseInt(hex[i >> 2] || '0', 16) >> (3 - i % 4) & 1) hit(n.kit[row], n.into, t, row === 3 && i % 4 ? .7 : 1); }); return; }
            const notes = n.text === tr.notes ? n.notes : (n.text = tr.notes, n.notes = readNotes(tr.notes));
            let many = 0;
            notes.forEach(([at, pitch, long], turn) => { if (at === i && many++ < 6) sound(ctx, n.into, tr.sound, pitch, t, long * step * .94, i % barOf(d.song) ? .88 : 1, turn); });
          });
          heard.push([which, i, d.next]);
          if (heard.length > 60) heard.shift();
          d.step = (i + 1) % size;
          d.next += step;
        }
      });
    }
    function hit(buffer, to, t, level = 1) {
      const s = ctx.createBufferSource(), g = ctx.createGain();
      s.buffer = buffer;
      g.gain.value = level;
      s.connect(g).connect(to);
      s.start(t);
    }
    function load(which, song) {
      const d = decks[which];
      d.song = song;
      d.solo = new Set();
      if (d.step >= lengthOf(song)) d.step = 0;
      if (ctx) { wire(d); turn('speed'); }
    }
    function start(which = 0) {
      ready();
      const d = decks[which], other = decks[1 - which];
      if (!d.song || d.on) return;
      d.on = true;
      // Joins in on the other deck's step, so both stay together.
      const along = other.on && other.song;
      d.step = along ? other.step % lengthOf(d.song) : 0;
      d.next = along ? other.next : ctx.currentTime + .08;
      turn('speed');
      clearInterval(timer);
      timer = setInterval(schedule, 25);
      schedule();
    }
    function stop(which) {
      (which === undefined ? [0, 1] : [which]).forEach(i => { decks[i].on = false; });
      if (!decks.some(d => d.on)) clearInterval(timer);
    }
    // Which step is being heard now, as a number that moves smoothly. null when stopped.
    function position(which = 0) {
      if (!ctx || !decks[which].on) return null;
      const now = ctx.currentTime;
      for (let k = heard.length - 1; k >= 0; k--) if (heard[k][0] === which && heard[k][2] <= now) return heard[k][1] + Math.min(1, (now - heard[k][2]) / stepTime());
      return null;
    }
    // Beats since the start of the loop, counting the way the time signature does.
    function beat(which = decks[0].on ? 0 : 1) {
      const p = position(which), song = decks[which].song;
      if (p === null) return null;
      const size = barOf(song), marks = BEATS[song.sig], bar = Math.floor(p / size), i = p - bar * size;
      const n = marks.findLastIndex ? marks.findLastIndex(m => m <= i) : marks.filter(m => m <= i).length - 1, next = marks[n + 1] ?? size;
      return bar * marks.length + n + (i - marks[n]) / (next - marks[n]);
    }
    // A hand on the record: the music ducks and the needle scrapes.
    function hold(which, on) { decks[which].held = on; cross(fade); }
    function scratch(speed) {
      if (!ctx) return;
      const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(), t = ctx.currentTime, up = speed > 0, power = Math.min(1, Math.abs(speed));
      fx.hiss ||= (() => { const b = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; return b; })();
      s.buffer = fx.hiss;
      f.type = 'bandpass'; f.Q.value = 5;
      f.frequency.setValueAtTime(up ? 500 : 2600, t);
      f.frequency.exponentialRampToValueAtTime(up ? 900 + power * 2600 : 400, t + .09);
      g.gain.setValueAtTime(.9 * power + .2, t);
      g.gain.exponentialRampToValueAtTime(.001, t + .11);
      s.connect(f).connect(g).connect(fx.pads);
      s.start(t, Math.random() * .8);
      s.stop(t + .12);
    }
    const PADS = {
      horn: ['Air horn', (c, o, t) => [0, .16, .32].forEach((at, i) => { const long = i === 2 ? .7 : .11; [0, 4, 7.02].forEach(up => sweep(c, o, 'sawtooth', t + at, long, [hertz(70 + up) * .97, hertz(70 + up)], .16)); })],
      siren: ['Siren', (c, o, t) => { const s = c.createOscillator(), v = c.createOscillator(), k = c.createGain(), g = env(c, o, t, 1.8, .22); s.type = 'triangle'; s.frequency.value = 900; v.frequency.value = 3.4; k.gain.value = 420; v.connect(k).connect(s.frequency); s.connect(g); [s, v].forEach(x => { x.start(t); x.stop(t + 1.85); }); }],
      laser: ['Laser', (c, o, t) => [0, .12, .24].forEach(at => sweep(c, o, 'square', t + at, .13, [2600, 180], .16))],
      rise: ['Riser', (c, o, t) => { sweep(c, o, 'sawtooth', t, 3, [110, 1760], .12, .8); wind(c, o, t, 3, [300, 9000], .5); }],
      hey: ['Hey', (c, o, t) => [60, 64, 67].forEach(n => sound(c, o, 'hey', n, t, .3, .7))],
      yeah: ['Yeah', (c, o, t) => sound(c, o, 'yeah', 62, t, .5, 1)],
      crash: ['Crash', (c, o, t) => wind(c, o, t, 1.6, [7000, 5200], .6, true)],
      drop: ['Drop', (c, o, t) => { const step = stepTime() || .11; fx.mix.gain.cancelScheduledValues(t); fx.mix.gain.setValueAtTime(0, t); fx.mix.gain.setValueAtTime(1, t + step * 8); wind(c, o, t, step * 8, [400, 9000], .4); sweep(c, o, 'sine', t + step * 8, 1.4, [130, 30], .9); }]
    };
    function env(c, o, t, long, level, up = .008) { const g = c.createGain(); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(level, t + up); g.gain.setValueAtTime(level, t + Math.max(up, long * .7)); g.gain.exponentialRampToValueAtTime(.0001, t + long); g.connect(o); return g; }
    function sweep(c, o, type, t, long, [from, to], level, up) { const s = c.createOscillator(); s.type = type; s.frequency.setValueAtTime(from, t); s.frequency.exponentialRampToValueAtTime(to, t + long * (long < .8 ? .6 : 1)); s.connect(env(c, o, t, long, level, up && long * up)); s.start(t); s.stop(t + long + .02); }
    function wind(c, o, t, long, [from, to], level, falls) { fx.air ||= (() => { const b = c.createBuffer(1, c.sampleRate * 2, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; return b; })(); const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = fx.air; s.loop = true; f.type = falls ? 'highpass' : 'bandpass'; f.Q.value = 1.2; f.frequency.setValueAtTime(from, t); f.frequency.exponentialRampToValueAtTime(to, t + long); g.gain.setValueAtTime(falls ? level : .002, t); g.gain.exponentialRampToValueAtTime(falls ? .002 : level, t + long * .96); g.gain.linearRampToValueAtTime(0, t + long); s.connect(f).connect(g).connect(o); s.start(t); s.stop(t + long + .02); }

    // The phone's audio got stuck and was replaced: build everything again and carry on.
    PokemonSound.lost(() => { const was = decks.map(d => d.on); if (!ctx) return; build(); decks.forEach((d, i) => { d.on = false; if (was[i]) start(i); }); });
    return {
      decks, knobs, PADS, load, start, stop, end: () => { decks.forEach((_, i) => stop(i)); fx?.squash.disconnect(); }, position, beat, cross, mix, hold, scratch,
      get fade() { return fade; },
      get tempo() { return tempo(); },
      turn(name, v) { knobs[name] = v; turn(name); },
      rewire(which = 0) { if (ctx && decks[which].song) wire(decks[which]); },
      solo(which, i) { const s = decks[which].solo; if (!s.delete(i)) s.add(i); decks[which].song.tracks.forEach((_, n) => mix(which, n)); return s.has(i); },
      // How loud a track is this moment, from 0 to 1.
      level(which, i) { const m = decks[which].nodes[i]?.meter; if (!m) return 0; const d = new Uint8Array(256); m.getByteTimeDomainData(d); return Math.min(1, Math.max(...d.map(v => Math.abs(v - 128))) / 80); },
      volume(v) { loud = v; if (ctx) near(fx.out.gain, v, ctx, .08); },
      pad(name) { const c = ready(); PADS[name][1](c, fx.pads, c.currentTime + .01); },
      // One key or drum, straight away. Returns a way to let go of it.
      key(which, i, n) {
        const c = ready(), t = decks[which].song.tracks[i], node = decks[which].nodes[i];
        if (t.drums) { if (node.kit) hit(node.kit[n], node.into, c.currentTime); return () => {}; }
        return sound(c, node.into, t.sound, n, c.currentTime, 6, 1, n);
      }
    };
  }
  return { BARS, STEPS, BEATS, KEYS, ROWS, SOUNDS, THEMES, KNOBS, make, create, add, beat, changeTime, changeKey, readNotes, writeNotes, readRow, writeRow, barOf, lengthOf, scale, kit, sound };
})();
