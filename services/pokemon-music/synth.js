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
  // Chords as notes of the scale, lowest first.
  const CHORDS = { F: [41, 57, 60, 64], Dm: [38, 57, 60, 65], Bb: [34, 58, 62, 65], C: [36, 55, 60, 64], Am: [33, 55, 60, 64], Gm: [31, 58, 62, 65] };
  const A_CHORDS = ['F', 'Dm', 'Bb', 'C', 'F', 'Am', 'Bb', 'F'], B_CHORDS = ['Dm', 'Am', 'Bb', 'F', 'Gm', 'Am', 'Bb', 'C'];
  const STEP = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  const pitch = name => 12 * (+name.at(-1) + 1) + STEP[name[0]] - (name[1] === 'b' ? 1 : 0);
  const hertz = n => 440 * 2 ** ((n - 69) / 12);
  // [eighth it starts on, how many it lasts, note]
  function read(bar) {
    const notes = [];
    bar.split(' ').forEach((s, i) => { if (s === '-') notes.at(-1)[1]++; else if (s !== '.') notes.push([i, 1, pitch(s)]); });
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

  /* ---------- the three versions ---------- */
  const SCORES = {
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
