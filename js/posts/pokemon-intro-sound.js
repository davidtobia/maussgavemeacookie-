/* Sounds for the opening, made on the spot: a park, a DS being picked up and opened, and the battle on its screen.
   Each one starts at time t on the audio clock and goes to `out`. */
const PokemonIntroSound = (() => {
  let noise;
  const hiss = ctx => {
    if (noise?.sampleRate === ctx.sampleRate) return noise;
    noise = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const d = noise.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    return noise;
  };
  // up: how long it takes to reach full volume. The rest of `long` is the fade.
  function shape(ctx, t, long, loud, up = .005) {
    const g = ctx.createGain();
    g.gain.setValueAtTime(.0001, t);
    g.gain.exponentialRampToValueAtTime(loud, t + up);
    g.gain.exponentialRampToValueAtTime(.0001, t + long);
    return g;
  }
  function glide(param, t, long, [first, ...rest]) {
    param.setValueAtTime(first, t);
    rest.forEach((v, i) => param.exponentialRampToValueAtTime(v, t + long * (i + 1) / rest.length));
  }
  function tone(ctx, out, t, type, pitches, long, loud, up) {
    const o = ctx.createOscillator();
    o.type = type;
    glide(o.frequency, t, long, [].concat(pitches));
    o.connect(shape(ctx, t, long, loud, up)).connect(out);
    o.start(t);
    o.stop(t + long + .02);
  }
  function air(ctx, out, t, type, pitches, long, loud, up, q = 1) {
    const s = ctx.createBufferSource(), f = ctx.createBiquadFilter();
    s.buffer = hiss(ctx);
    s.loop = true;
    f.type = type;
    f.Q.value = q;
    glide(f.frequency, t, long, [].concat(pitches));
    s.connect(f).connect(shape(ctx, t, long, loud, up)).connect(out);
    s.start(t, Math.random());
    s.stop(t + long + .02);
  }

  function park(ctx, out, t) {
    air(ctx, out, t, 'lowpass', [420, 700, 380], 2.4, .16, .4);
    [[.05, 3300], [.17, 3700], [.29, 3300], [.78, 4300], [.88, 4000], [.98, 4500], [1.08, 4100], [1.5, 3500], [1.62, 3900]].forEach(([at, pitch]) => tone(ctx, out, t + at, 'sine', [pitch, pitch * 1.22, pitch * .94], .085, .07, .02));
  }
  function pickUp(ctx, out, t) {
    air(ctx, out, t, 'bandpass', [2300, 1100], .17, .5, .02, 1.4);   // sliding off the wood
    tone(ctx, out, t, 'sine', [170, 80], .13, .35);
    air(ctx, out, t + .12, 'bandpass', [350, 1300, 500], 1, .42, .45, 1.2);
  }
  function lid(ctx, out, t) {
    for (let i = 0; i < 8; i++) air(ctx, out, t + .06 + .5 * (i / 7) ** .8, 'bandpass', 2600 + i * 180, .022, .5, .002, 2.5);   // the hinge
    air(ctx, out, t + .05, 'bandpass', [500, 1100], .55, .16, .25, 1.5);
    air(ctx, out, t + .66, 'highpass', 1800, .035, .6, .001);   // and the click as it stops
    tone(ctx, out, t + .66, 'square', [420, 210], .045, .16, .001);
    tone(ctx, out, t + .665, 'sine', [190, 95], .11, .5, .002);
  }
  function switchOn(ctx, out, t) {
    [[0, 1175, .16], [.1, 1760, .6], [.1, 2637, .45]].forEach(([at, pitch, long], i) => tone(ctx, out, t + at, 'triangle', pitch, long, i === 2 ? .09 : .2, .004));
  }

  /* The battle. acts come from the welcome page: who does what, and when. */
  const MOVES = {
    bolt(ctx, out, t) {
      for (let i = 0; i < 13; i++) air(ctx, out, t + .2 + i * .042, 'bandpass', 1800 + Math.random() * 3200, .036, .6, .002, 2);
      tone(ctx, out, t + .2, 'sawtooth', [1400, 160], .5, .12);
    },
    water(ctx, out, t) {
      air(ctx, out, t + .1, 'bandpass', [700, 1900, 900], .75, .5, .08, .8);
      for (let i = 0; i < 9; i++) { const p = 420 + Math.random() * 500; tone(ctx, out, t + .14 + i * .06, 'sine', [p, p * 1.7], .05, .12); }
    },
    fire(ctx, out, t) {
      air(ctx, out, t + .1, 'lowpass', [500, 1500, 400], .85, .75, .12);
      for (let i = 0; i < 12; i++) air(ctx, out, t + .14 + Math.random() * .6, 'highpass', 2500, .02, .3, .002);
    },
    leaves(ctx, out, t) { for (let i = 0; i < 10; i++) air(ctx, out, t + .1 + i * .05, 'bandpass', [3200, 5600], .07, .4, .02, 2); },
    orb(ctx, out, t) {
      tone(ctx, out, t + .05, 'sine', [130, 520], .22, .3, .1);
      tone(ctx, out, t + .24, 'triangle', [640, 150], .36, .3, .02);
      tone(ctx, out, t + .24, 'sine', [660, 158], .36, .25, .02);
    },
    rush(ctx, out, t) { air(ctx, out, t + .08, 'bandpass', [500, 2000, 700], .45, .5, .15, 1.2); }
  };
  function hit(ctx, out, t, dodged) {
    if (dodged) return tone(ctx, out, t, 'square', [330, 760], .13, .1);
    tone(ctx, out, t, 'sine', [210, 48], .22, .8, .002);
    air(ctx, out, t, 'lowpass', [2600, 300], .16, .7, .002);
  }
  function battle(ctx, out, t, acts, long, until) {
    acts.filter(a => a.at + long < until).forEach(a => {
      MOVES[a.move](ctx, out, t + a.at);
      hit(ctx, out, t + a.at + long * .52, a.dodge);
    });
  }
  return { park, pickUp, lid, switchOn, battle };
})();
