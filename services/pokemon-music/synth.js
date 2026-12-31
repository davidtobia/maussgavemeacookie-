/* Writes the music for the Pokemon game. The tune is original, written for this page; nothing here is from the games.
   build.cjs runs this in a browser and saves each version to posts/pokemon-sorter/music. The game only loads those files. */
const PokemonSynth = (() => {
  const RATE = 44100, TAIL = 2.5;

  /* ---------- the tune ----------
     One string per bar, eight eighth notes: a note, '-' to hold it, '.' for silence. */
  const A = ['C5 - A4 C5 F5 - E5 C5', 'D5 - - F5 E5 D5 A4 -', 'Bb4 - D5 F5 G5 - F5 D5', 'E5 - C5 - G4 - C5 D5',
    'C5 - A4 C5 F5 - G5 A5', 'G5 - E5 C5 E5 - D5 C5', 'D5 - Bb4 D5 F5 - D5 Bb4', 'C5 - - - - - . .'];
  const B = ['A5 - F5 - D5 - F5 A5', 'G5 - E5 - C5 - - -', 'F5 - D5 - Bb4 - D5 F5', 'A5 G5 F5 - C5 - - -',
    'Bb5 - G5 - D5 - G5 Bb5', 'A5 - E5 - C5 - E5 G5', 'F5 - G5 A5 Bb5 - A5 G5', 'G5 - E5 - C5 - . .'];
  // The theme: a fanfare, the tune twice, and a middle part.
  const T_OPEN = ['F4 Bb4 D5 F5 - - - -', 'Eb4 Ab4 C5 Eb5 - - - -', 'Db5 Gb5 Bb5 - - Ab5 Gb5 -', 'F5 - - - - - . .'];
  const T_A = ['F5 - - D5 Bb4 - - -', 'C5 D5 C5 G4 Bb4 - - -', 'G5 - - Eb5 C5 - - -', 'Eb5 F5 Eb5 C5 A4 - C5 -',
    'D5 - - Bb4 G5 - - -', 'F5 G5 F5 Eb5 D5 - Bb4 -', 'Eb5 - G5 - Bb5 - A5 G5', 'A5 - - - - F5 G5 A5'];
  const T_A2 = [...T_A.slice(0, 6), 'C5 Eb5 Ab5 - G5 - Eb5 -', 'F5 - - - Bb5 - - .'];
  const T_B = ['Bb5 - A5 G5 D5 - - -', 'A5 - F5 D5 A4 - - -', 'G5 - F5 Eb5 Bb4 - Eb5 G5', 'F5 - - - D5 - - -',
    'Eb5 D5 Eb5 G5 C5 - - -', 'D5 C5 D5 G5 Bb5 - - -', 'Bb5 - - Gb5 Db5 - Eb5 Gb5', 'F5 - - - A5 - C6 -'];
  const T_CHORDS = { Bb: [34, 58, 62, 65], Ab: [32, 56, 60, 63], Gb: [30, 58, 61, 66], F: [29, 57, 60, 65], Gm: [31, 58, 62, 67], Eb: [39, 58, 63, 67], Cm: [36, 60, 63, 67], Dm: [38, 57, 62, 65] };
  // The rap: sixteen steps to a bar. The verse is a talking synth, the hook a tune.
  const R_VERSE = ['D4 D4 F4 D4 . D4 F4 G4 F4 . D4 C4 D4 - . .', 'D4 F4 D4 D4 . C4 D4 F4 G4 - F4 . D4 . C4 .', 'G4 G4 A4 G4 . F4 G4 . F4 D4 F4 D4 C4 - . .', 'A4 . A4 G4 F4 . D4 F4 G4 . A4 . A4 - - .'];
  const R_HOOK = ['D5 - . D5 F5 - D5 - . C5 - A4 C5 - . .', 'D5 - . D5 F5 - G5 - . F5 - D5 - - . .', 'G5 - . G5 A5 - G5 - . F5 - D5 F5 - . .', 'E5 - . E5 G5 - E5 - C#5 - E5 - A5 - . .'];
  const R_CHORDS = { Dm: [38, 57, 62, 65], Gm: [31, 58, 62, 67], Bb: [34, 58, 62, 65], A: [33, 57, 61, 64] };
  // Chords as notes of the scale, lowest first.
  const CHORDS = { F: [41, 57, 60, 64], Dm: [38, 57, 60, 65], Bb: [34, 58, 62, 65], C: [36, 55, 60, 64], Am: [33, 55, 60, 64], Gm: [31, 58, 62, 65] };
  const A_CHORDS = ['F', 'Dm', 'Bb', 'C', 'F', 'Am', 'Bb', 'F'], B_CHORDS = ['Dm', 'Am', 'Bb', 'F', 'Gm', 'Am', 'Bb', 'C'];
  const STEP = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  const pitch = name => 12 * (+name.at(-1) + 1) + STEP[name[0]] - (name[1] === 'b' ? 1 : 0) + (name[1] === '#' ? 1 : 0);
  const hertz = n => 440 * 2 ** ((n - 69) / 12);
  // [eighth it starts on, how many it lasts, note]
  function read(bar) {
    const notes = [], steps = bar.split(' '), one = 8 / steps.length;
    steps.forEach((s, i) => { if (s === '-') notes.at(-1)[1] += one; else if (s !== '.') notes.push([i * one, one, pitch(s)]); });
    return notes;
  }

  /* ---------- the instruments ---------- */
  function band(ctx) {
    const out = ctx.createDynamicsCompressor(), master = ctx.createGain();
    Object.entries({ threshold: -14, knee: 8, ratio: 5, attack: .004, release: .14 }).forEach(([k, v]) => { out[k].value = v; });
    out.connect(master).connect(ctx.destination);
    const bus = (gain = 1, to = out) => { const g = ctx.createGain(); g.gain.value = gain; g.connect(to); return g; };
    const drums = bus(), ducked = bus();   // ducked dips under each kick
    const echo = seconds => {
      const send = ctx.createGain(), delay = ctx.createDelay(2), back = ctx.createGain(), soft = ctx.createBiquadFilter();
      delay.delayTime.value = seconds;
      back.gain.value = .36;
      soft.frequency.value = 2600;
      send.connect(delay).connect(soft).connect(back).connect(delay);
      soft.connect(ducked);
      return send;
    };
    const dirt = amount => {
      const shape = ctx.createWaveShaper(), curve = new Float32Array(1025);
      for (let i = 0; i <= 1024; i++) curve[i] = Math.tanh((i / 512 - 1) * amount) / Math.tanh(amount);
      shape.curve = curve;
      shape.oversample = '2x';
      return shape;
    };
    const hiss = ctx.createBuffer(1, RATE, RATE), data = hiss.getChannelData(0);
    let seed = 7;
    for (let i = 0; i < RATE; i++) { seed = seed * 16807 % 2147483647; data[i] = seed / 1073741823.5 - 1; }
    // A narrow pulse, the sound of old handheld games.
    const pulse = duty => {
      const real = new Float32Array(32), imag = new Float32Array(32);
      for (let n = 1; n < 32; n++) { real[n] = 2 / (n * Math.PI) * Math.sin(2 * Math.PI * n * duty); imag[n] = 2 / (n * Math.PI) * (1 - Math.cos(2 * Math.PI * n * duty)); }
      return ctx.createPeriodicWave(real, imag);
    };
    const waves = { thin: pulse(.25), thinner: pulse(.125) };

    function shaped(t, d, level, attack, release, to) {
      const g = ctx.createGain();
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(level, t + attack);
      g.gain.setValueAtTime(level, Math.max(t + attack, t + d - release));
      g.gain.linearRampToValueAtTime(0, Math.max(t + attack, t + d - release) + release);
      g.connect(to);
      return g;
    }
    function osc(wave, f, t, d, to, detune = 0) {
      const o = ctx.createOscillator();
      if (waves[wave]) o.setPeriodicWave(waves[wave]); else o.type = wave;
      o.frequency.setValueAtTime(f, t);
      o.detune.value = detune;
      o.connect(to);
      o.start(t);
      o.stop(t + d + .05);
      return o;
    }
    const tone = (wave, n, t, d, level, to = ducked, { attack = .005, release = .04, detune = 0 } = {}) => osc(wave, hertz(n), t, d, shaped(t, d, level, attack, release, to), detune);
    // Struck, then dying away.
    function pluck(wave, n, t, d, level, to = ducked, detune = 0) {
      const g = ctx.createGain();
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(level, t + .004);
      g.gain.exponentialRampToValueAtTime(level * .02, t + d);
      g.gain.linearRampToValueAtTime(0, t + d + .03);
      g.connect(to);
      osc(wave, hertz(n), t, d, g, detune);
    }
    function bell(n, t, d, level, to) {
      pluck('sine', n, t, d * 1.5, level, to);
      pluck('sine', n + 12, t, d * .7, level * .35, to);
      pluck('triangle', n + 19.02, t, .12, level * .22, to);
    }
    function noise(t, d, level, kind, f, q = .8, to = drums) {
      const s = ctx.createBufferSource(), filter = ctx.createBiquadFilter(), g = ctx.createGain();
      s.buffer = hiss;
      s.loop = true;
      filter.type = kind;
      filter.frequency.value = f;
      filter.Q.value = q;
      g.gain.setValueAtTime(level, t);
      g.gain.exponentialRampToValueAtTime(level * .01, t + d);
      s.connect(filter).connect(g).connect(to);
      s.start(t, t * 7 % 1);
      s.stop(t + d + .02);
      return filter;
    }
    function kick(t, level = .9, duck = .45) {
      const g = ctx.createGain(), o = osc('sine', 150, t, .32, g);
      o.frequency.exponentialRampToValueAtTime(46, t + .09);
      g.gain.setValueAtTime(level, t);
      g.gain.exponentialRampToValueAtTime(.008, t + .32);
      g.connect(drums);
      noise(t, .012, level * .3, 'highpass', 2500);
      ducked.gain.setValueAtTime(1 - duck, t);
      ducked.gain.linearRampToValueAtTime(1, t + .2);
    }
    function snare(t, level = .5) {
      const g = ctx.createGain(), o = osc('triangle', 240, t, .16, g);
      o.frequency.exponentialRampToValueAtTime(165, t + .07);
      g.gain.setValueAtTime(level, t);
      g.gain.exponentialRampToValueAtTime(.006, t + .16);
      g.connect(drums);
      noise(t, .2, level * .95, 'bandpass', 2300, .5);
      noise(t, .11, level * .4, 'highpass', 6000);
    }
    const clap = (t, level = .5) => [0, .011, .023].forEach((late, i) => noise(t + late, i === 2 ? .19 : .02, level, 'bandpass', 1500, 1.1));
    const hat = (t, level = .14, d = .035) => noise(t, d, level, 'highpass', 8200);
    // Rising hiss into a drop.
    function riser(t, d, level) {
      const s = ctx.createBufferSource(), filter = ctx.createBiquadFilter(), g = ctx.createGain();
      s.buffer = hiss;
      s.loop = true;
      filter.type = 'bandpass';
      filter.Q.value = 2;
      filter.frequency.setValueAtTime(400, t);
      filter.frequency.exponentialRampToValueAtTime(8000, t + d);
      g.gain.setValueAtTime(.001, t);
      g.gain.exponentialRampToValueAtTime(level, t + d - .02);
      g.gain.linearRampToValueAtTime(0, t + d);
      s.connect(filter).connect(g).connect(out);
      s.start(t);
      s.stop(t + d);
    }
    return { ctx, out, master, bus, drums, ducked, echo, dirt, tone, pluck, bell, noise, kick, snare, clap, hat, riser, shaped, osc };
  }

  /* ---------- the versions ---------- */
  const SCORES = {
    // Big and heroic: brass over a march, with strings and a running bass.
    theme: {
      bpm: 144, bars: [
        ...T_OPEN.map((m, i) => [m, ['Bb', 'Ab', 'Gb', 'F'][i], 'open']),
        ...T_A.map((m, i) => [m, ['Bb', 'Gm', 'Eb', 'F', 'Gm', 'Eb', 'Cm', 'F'][i], 'a']),
        ...T_A2.map((m, i) => [m, ['Bb', 'Gm', 'Eb', 'F', 'Gm', 'Eb', 'Ab', 'Bb'][i], 'a2']),
        ...T_B.map((m, i) => [m, ['Gm', 'Dm', 'Eb', 'Bb', 'Cm', 'Gm', 'Gb', 'F'][i], 'b'])],
      setUp(b, e) {
        const brass = b.ctx.createBiquadFilter(), send = b.echo(e * 1.5);
        brass.frequency.value = 4200;
        brass.Q.value = .6;
        brass.connect(b.ducked);
        brass.connect(b.bus(.2, send));
        b.master.gain.value = 1.1;
        return { brass };
      },
      bar(b, { brass }, [melody, chord, part], n, t, e) {
        const [root, ...notes] = T_CHORDS[chord], low = root < 32 ? root + 12 : root, open = part === 'open', soft = part === 'b';
        // A horn section: two saws a little apart, one an octave down, and a pulse for the handheld edge.
        read(melody).forEach(([at, len, note]) => {
          const when = t + at * e, d = len * e * .93, o = { attack: .018, release: .07 };
          [-7, 7].forEach(cents => b.tone('sawtooth', note, when, d, soft ? .11 : .15, brass, { ...o, detune: cents }));
          b.tone('sawtooth', note - 12, when, d, soft ? .05 : .09, brass, o);
          b.tone('thin', note, when, d, .1, brass, o);
        });
        // Strings hold the chord; short horns answer off the beat.
        notes.forEach((note, i) => b.tone('sawtooth', note + (soft ? 12 : 0), t, e * 8, .02, b.ducked, { attack: .09, release: .12, detune: i * 8 - 8 }));
        if (!open) [3, 6, 7].forEach(at => notes.forEach(note => b.tone('sawtooth', note, t + at * e, e * .5, soft ? .018 : .03, brass, { attack: .01, release: .04 })));
        if (open) { b.tone('triangle', low, t, e * 7.5, .16, b.ducked, { release: .1 }); b.tone('sine', low, t, e * 7.5, .06, b.ducked, { release: .1 }); }
        else for (let i = 0; i < 8; i++) { const note = low + (i === 3 || i === 6 ? 7 : i === 7 ? 12 : 0); b.tone('triangle', note, t + i * e, e * .8, .19); b.tone('thin', note + 12, t + i * e, e * .5, .05); }
        // Marching drums, with a crash at each new part and a roll out of it.
        const first = n === 0 || n === 4 || n === 12 || n === 20, last = n === 3 || n === 11 || n === 19 || n === 27;
        if (first) { b.noise(t, 1.5, .3, 'highpass', 5200, .4); b.noise(t, .5, .16, 'bandpass', 3400, .5); }
        if (open) {
          b.kick(t, .9, .2);
          b.kick(t + 3 * e, .7, .15);
          if (last) for (let i = 0; i < 12; i++) b.snare(t + (2 + i / 2) * e, .1 + i * .03);
          return;
        }
        (soft ? [0, 4, 5] : [0, 3, 4]).forEach(at => b.kick(t + at * e, .8, .2));
        if (last) for (let i = 0; i < 8; i++) b.snare(t + (4 + i / 2) * e, .16 + i * .035);
        else { [[2, .42], [6, .42], [6.5, .13], [7, .2], [7.5, .15]].forEach(([at, level]) => b.snare(t + at * e, level)); if (n % 2) [3, 3.5].forEach(at => b.snare(t + at * e, .12)); }
        for (let i = 0; i < 8; i++) b.hat(t + i * e, i % 2 ? .08 : .13);
      }
    },
    // Late nineties cartoon rap: a loose beat, a funky bass, band hits, and a synth that talks.
    rap: {
      bpm: 100, bars: [...R_VERSE, ...R_VERSE].map((m, i) => [m, ['Dm', 'Dm', 'Gm', 'A'][i % 4], 'verse']).concat([...R_HOOK, ...R_HOOK].map((m, i) => [m, ['Dm', 'Bb', 'Gm', 'A'][i % 4], 'hook'])),
      setUp(b, e) {
        const lead = b.bus(1, b.ducked), talk = b.dirt(2);
        lead.connect(b.bus(.2, b.echo(e * 1.5)));
        talk.connect(b.bus(.85, lead));
        b.master.gain.value = 1.15;
        return { lead, talk };
      },
      bar(b, { lead, talk }, [melody, chord, part], n, t, e) {
        const [root, ...notes] = R_CHORDS[chord], low = root < 34 ? root + 12 : root, hook = part === 'hook';
        const at = x => t + (x + (x * 2 % 2 === 1 ? .1 : 0)) * e;   // every other sixteenth a little late
        read(melody).forEach(([x, len, note], i) => {
          if (hook) { b.tone('thin', note, at(x), len * e * .9, .22, lead, { release: .05 }); b.tone('sawtooth', note - 12, at(x), len * e * .9, .05, lead, { detune: 6 }); return; }
          // Two filters shaped like a mouth, moving from one vowel to the next.
          const d = len * e * .85, g = b.shaped(at(x), d, .5, .008, .03, talk), vowels = [[730, 1090], [530, 1840], [570, 840], [300, 2100], [440, 1020]];
          const from = vowels[(i + n) % 5], to = vowels[(i * 2 + n + 1) % 5];
          [0, 1].forEach(k => {
            const f = b.ctx.createBiquadFilter();
            f.type = 'bandpass';
            f.Q.value = 6;
            f.frequency.setValueAtTime(from[k], at(x));
            f.frequency.linearRampToValueAtTime(to[k], at(x) + d);
            f.connect(g);
            b.osc('sawtooth', hertz(note - 12), at(x), d, f, k * 8);
          });
        });
        [[0, 1.4, 0], [1.5, .4, 0], [2.5, .8, 12], [3.5, .4, 10], [5, .8, 0], [6, .4, 7], [6.5, .4, 10], [7, .8, 12]].forEach(([x, len, up]) => { b.tone('triangle', low + up, at(x), len * e, .22); b.tone('square', low + up, at(x), len * e * .8, .04); });
        (n % 2 ? [0, 1.5, 5, 5.5] : [0, 3.5, 5]).forEach(x => b.kick(at(x), .95, .25));
        [2, 6].forEach(x => { b.snare(at(x), .6); b.clap(at(x), .22); });
        for (let i = 0; i < 16; i++) b.hat(at(i / 2), i % 4 === 2 ? .2 : i % 2 ? .06 : .13);
        // The whole band on one short chord.
        const hit = (x, level) => { notes.concat(notes.map(v => v + 12)).forEach(note => b.pluck('sawtooth', note, at(x), .24, level)); b.noise(at(x), .1, level * 2, 'bandpass', 1800, .6); };
        if (hook) { hit(0, .07); hit(3, .05); } else if (n % 2) hit(7, .05);
        // A record pushed back and forth.
        if (n % 4 === 3) [[6, 900, 2600], [6.5, 2600, 800], [7, 900, 3000], [7.5, 2800, 700]].forEach(([x, from, to]) => b.noise(at(x), .1, .5, 'bandpass', from, 3).frequency.exponentialRampToValueAtTime(to, at(x) + .1));
        if (n % 8 === 0) b.noise(t, .9, .2, 'highpass', 5500, .4);
      }
    },
    // Bright and simple: two pulse voices, a round bass and light taps.
    chip: {
      bpm: 112, bars: [...A.map((m, i) => [m, A_CHORDS[i], 'a']), ...B.map((m, i) => [m, B_CHORDS[i], 'b'])],
      setUp(b, e) { const send = b.echo(e * 1.5), lead = b.bus(1, b.ducked), wet = b.bus(.22, send); lead.connect(wet); b.master.gain.value = 1.2; return { lead }; },
      bar(b, { lead }, [melody, chord, part], n, t, e) {
        read(melody).forEach(([at, len, note]) => b.tone('thin', note, t + at * e, len * e * .9, .18, lead, { release: .06 }));
        const [root, ...notes] = CHORDS[chord];
        for (let i = 0; i < 8; i++) b.tone('thinner', notes[[0, 1, 2, 1][i % 4]] + (part === 'b' ? 12 : 0), t + i * e, e * .5, .045);
        [[0, 1.6, 0], [2, .8, 12], [3, .8, 7], [4, 1.6, 0], [6, .8, 7], [7, .8, 12]].forEach(([at, len, up]) => b.tone('triangle', root + 12 + up, t + at * e, len * e, .2));
        [0, 4].forEach(i => b.kick(t + i * e, .42, .12));
        [2, 6].forEach(i => b.noise(t + i * e, .09, .16, 'bandpass', 3000, .5));
        for (let i = 0; i < 8; i++) b.hat(t + i * e, i % 2 ? .12 : .06);
        if (n % 8 === 7) [6, 6.5, 7, 7.5].forEach((i, k) => b.noise(t + i * e, .07, .1 + k * .03, 'bandpass', 2600, .5));
      }
    },
    // Half-time claps, sliding low bass, quick hats, and the tune on bells.
    trap: {
      bpm: 140, bars: [...A.map((m, i) => [m, A_CHORDS[i], i < 4 ? 'intro' : 'main']), ...A.map((m, i) => [m, A_CHORDS[i], 'main']), ...B.map((m, i) => [m, B_CHORDS[i], 'main'])],
      setUp(b, e) {
        const send = b.echo(e * 3), lead = b.bus(1, b.ducked), low = b.dirt(4), level = b.bus(.3);
        lead.connect(b.bus(.42, send));
        low.connect(level);
        b.master.gain.value = 1.1;
        return { lead, low };
      },
      bar(b, { lead, low }, [melody, chord, part], n, t, e) {
        const [root, ...notes] = CHORDS[chord], next = CHORDS[SCORES.trap.bars[(n + 1) % SCORES.trap.bars.length][1]][0];
        read(melody).forEach(([at, len, note]) => b.bell(note, t + at * e, Math.max(.35, len * e), .36, lead));
        notes.forEach((note, i) => b.tone('sawtooth', note, t, e * 8, .02, b.ducked, { attack: .25, release: .3, detune: i * 7 - 7 }));
        if (part === 'intro') { if (n % 4 === 3) { b.riser(t, e * 8, .12); [4, 5, 6, 6.5, 7, 7.5].forEach((i, k) => b.snare(t + i * e, .1 + k * .035)); } else for (let i = 0; i < 8; i += 2) b.hat(t + i * e, .06); return; }
        const kicks = n % 2 ? [0, 3, 5.5] : [0, 2.5, 5];
        kicks.forEach((at, i) => {
          b.kick(t + at * e, .8, .35);
          const d = ((kicks[i + 1] ?? 8) - at) * e, g = b.shaped(t + at * e, d * .96, .75, .006, .05, low);
          const o = b.osc('sine', hertz(root < 34 ? root + 12 : root), t + at * e, d, g);
          if (i === 2) { o.frequency.setValueAtTime(hertz(root < 34 ? root + 12 : root), t + at * e + d * .6); o.frequency.exponentialRampToValueAtTime(hertz(next < 34 ? next + 12 : next), t + at * e + d * .95); }
        });
        b.clap(t + 4 * e, .8);
        if (n % 4 === 3) b.clap(t + 7.5 * e, .25);
        for (let i = 0; i < 16; i++) {
          const at = t + i * e / 2;
          if (i === 6 && n % 2 || i === 14 && !(n % 2)) for (let k = 0; k < 6; k++) b.hat(at + k * e / 6, .13 + k * .03, .02);   // a roll
          else if ((i === 7 && n % 2) || (i === 15 && !(n % 2))) continue;
          else b.hat(at, i % 4 ? .16 : .26);
        }
        b.hat(t + 7 * e, .17, .16);
      }
    },
    // A quiet start and a build, then the drop: a wobbling bass under the tune.
    dub: {
      bpm: 140, bars: [...A.map((m, i) => [m, A_CHORDS[i], i < 6 ? 'intro' : 'build']), ...A.map((m, i) => [m, A_CHORDS[i], 'drop']), ...B.map((m, i) => [m, B_CHORDS[i], 'drop'])],
      setUp(b, e) {
        const send = b.echo(e * 1.5), lead = b.bus(1, b.ducked), growl = b.dirt(3.2), level = b.bus(.36, b.ducked);
        lead.connect(b.bus(.3, send));
        growl.connect(level);
        b.master.gain.value = 1.05;
        return { lead, growl };
      },
      bar(b, { lead, growl }, [melody, chord, part], n, t, e) {
        const [root, ...notes] = CHORDS[chord], drop = part === 'drop';
        read(melody).forEach(([at, len, note]) => {
          if (drop) [-9, 9].forEach(cents => b.tone('sawtooth', note, t + at * e, len * e * .85, .1, lead, { release: .08, detune: cents }));
          b.pluck('thin', note, t + at * e, Math.max(.3, len * e), drop ? .15 : .2, lead);
        });
        if (!drop) {
          notes.forEach((note, i) => b.tone('triangle', note, t, e * 8, .06, b.ducked, { attack: .3, release: .3, detune: i * 6 - 6 }));
          b.tone('sine', root < 34 ? root + 12 : root, t, e * 8, .13, b.ducked, { attack: .05, release: .2 });
          if (part === 'intro') { if (n > 1) { b.kick(t, .5, .2); b.snare(t + 4 * e, .22); } return; }
          const last = n % 8 === 7;
          if (!last) b.riser(t, e * 16, .2);
          for (let i = 0; i < (last ? 14 : 8); i++) b.snare(t + i * e * (last ? .5 : 1), .1 + i * .013 + (last ? .1 : 0));
          return;
        }
        b.kick(t, 1, .6);
        if (n % 2) b.kick(t + 5 * e, .8, .5);
        b.snare(t + 4 * e, .72);
        [2, 3, 6, 7].forEach(i => b.hat(t + i * e, .24));
        // [start, length, wobbles in that time]
        const wobbles = [[[0, 4, 4], [4, 2, 1], [6, 2, 6]], [[0, 3, 3], [3, 1, 3], [4, 4, 8]], [[0, 2, 1], [2, 2, 4], [4, 4, 3]], [[0, 4, 6], [4, 2, 4], [6, 1, 1], [7, 1, 4]]][n % 4];
        const low = root < 34 ? root + 12 : root;
        wobbles.forEach(([at, len, count]) => {
          const when = t + at * e, d = len * e, filter = b.ctx.createBiquadFilter(), g = b.shaped(when, d * .97, .5, .005, .02, growl);
          filter.type = 'lowpass';
          filter.Q.value = 9;
          const points = 24 * count, sweep = new Float32Array(points + 1);
          for (let i = 0; i <= points; i++) sweep[i] = 170 + 2300 * (.5 - .5 * Math.cos(i / 24 * 2 * Math.PI)) ** 1.6;
          filter.frequency.setValueCurveAtTime(sweep, when, d * .98);
          filter.connect(g);
          [['sawtooth', 12, -11], ['sawtooth', 12, 11], ['square', 0, 0]].forEach(([wave, up, cents]) => b.osc(wave, hertz(low + up), when, d, filter, cents));
          b.tone('sine', low, when, d * .97, .2, b.ducked, { release: .02 });
        });
      }
    }
  };

  const drawn = {};
  // Draws one version as sound. What still rings past the end is folded onto the start, so the loop has no seam.
  function render(style) {
    return drawn[style] ||= (async () => {
      const score = SCORES[style], e = 30 / score.bpm, bar = e * 8, length = Math.round(score.bars.length * bar * RATE);
      const ctx = new OfflineAudioContext(2, length + TAIL * RATE, RATE), b = band(ctx), parts = score.setUp(b, e);
      score.bars.forEach((what, n) => score.bar(b, parts, what, n, n * bar, e));
      const long = await ctx.startRendering(), loop = new AudioBuffer({ length, numberOfChannels: 2, sampleRate: RATE });
      for (let ch = 0; ch < 2; ch++) {
        const from = long.getChannelData(ch), to = loop.getChannelData(ch);
        to.set(from.subarray(0, length));
        for (let i = length; i < from.length; i++) to[i - length] += from[i];
      }
      return loop;
    })().catch(error => { delete drawn[style]; throw error; });
  }

  return { render };
})();
