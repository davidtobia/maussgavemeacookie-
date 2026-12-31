/* The story's music. One melody runs through all of it, original and written for this page.

   The melody only uses the five notes of a folk scale (1 2 3 5 6), and it's kept here as steps of the scale, not as fixed notes.
   So the same tune can be bent to fit where the story is:
     in    the old Japanese scale with its two dark half steps: home, and the way to work
     minor for the office, the interview and the fight
     blues with a flat seventh, for the escape
     yo    the bright one, first heard in the air, whole at the dojo, and alone when the dojo is attacked
   Under all of it is the sound of an old handheld: two pulse voices, a triangle bass and noise.
   build.cjs draws each piece in a browser and saves it to posts/pokemon-sorter/music. */
const PokemonScore = (() => {
  const RATE = 44100, TAIL = 5;
  const TUNE = {
    A: ['5, - - 1 - 2 3 -', '2 - 1 - 6, - - -', '5, - - 1 - 2 3 -', '5 - 3 - 2 - - -', '3 - - 5 - 6 5 -', '3 - 2 - 1 - 6, -', '1 - - 2 - 3 2 -', '1 - - - - - . .'],
    B: ['6 - - 5 - 3 5 -', "6 - 1' - 6 - - -", '5 - - 3 - 2 3 -', '5 - - - 3 - 2 -', '6 - - 5 - 3 5 -', "1' - 6 - 1' - 2' -", "3' - - 2' - 1' 6 -", "2' - - - 5 - - -"]
  };
  const MODES = { in: [0, 1, 5, 7, 8], minor: [0, 2, 3, 7, 8], blues: [0, 2, 3, 7, 10], yo: [0, 2, 4, 7, 9] }, AT = { 1: 0, 2: 1, 3: 2, 5: 3, 6: 4 };
  const hertz = n => 440 * 2 ** ((n - 69) / 12), clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  // One bar as [start, length, note], in eighths. root is the note 1 stands for.
  function read(bar, root, mode) {
    const notes = [], steps = bar.split(' '), one = 8 / steps.length;
    steps.forEach((s, i) => { if (s === '-') { if (notes.length) notes.at(-1)[1] += one; } else if (s !== '.') notes.push([i * one, one, root + MODES[mode][AT[s[0]]] + 12 * ((s.match(/'/g) || []).length - (s.match(/,/g) || []).length)]); });
    return notes;
  }

  function band(ctx, air = 3.5) {
    const master = ctx.createGain(), squeeze = ctx.createDynamicsCompressor(), clip = ctx.createWaveShaper();
    Object.entries({ threshold: -16, knee: 10, ratio: 3, attack: .008, release: .18 }).forEach(([k, v]) => { squeeze[k].value = v; });
    const curve = new Float32Array(2049); for (let i = 0; i < 2049; i++) curve[i] = Math.tanh((i / 1024 - 1) * 1.25) / Math.tanh(1.25); clip.curve = curve; clip.oversample = '2x';
    const trim = ctx.createGain(); const bright = ctx.createBiquadFilter(); bright.type = 'highshelf'; bright.frequency.value = 3200; bright.gain.value = air; trim.gain.value = .34; master.connect(trim).connect(bright).connect(squeeze).connect(clip).connect(ctx.destination);
    let seed = 11; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
    // A room, made from noise that dies away and gets darker.
    const room = (sec, dark) => { const n = Math.floor(sec * RATE), buf = ctx.createBuffer(2, n, RATE); for (let c = 0; c < 2; c++) { const d = buf.getChannelData(c); let low = 0; for (let i = 0; i < n; i++) { const q = i / n, k = clamp(.75 - q * dark, .06, 1); low += ((rnd() * 2 - 1) - low) * k; d[i] = low * (1 - q) ** 2.4 * Math.min(1, i / 500) * (i < 1800 ? .5 : 1); } } return buf; };
    const verb = ctx.createConvolver(); verb.buffer = room(3.4, .9); const wet = ctx.createGain(); wet.gain.value = .5; verb.connect(wet).connect(master);
    const duck = ctx.createGain(); duck.connect(master);
    const echoIn = ctx.createGain(), delay = ctx.createDelay(2), back = ctx.createGain(), dull = ctx.createBiquadFilter(); back.gain.value = .38; dull.frequency.value = 2200; const late = ctx.createDelay(2), left = ctx.createStereoPanner(), right = ctx.createStereoPanner(); left.pan.value = -.8; right.pan.value = .8; echoIn.connect(delay).connect(dull).connect(left).connect(duck); dull.connect(late).connect(right).connect(duck); late.connect(back).connect(delay); dull.connect(verb);
    // A place in the mix: how loud, where from left to right, how much room and echo.
    const spot = (gain = 1, pan = 0, { room: r = .15, echo = 0, to = duck, cut, floor } = {}) => { const g = ctx.createGain(), p = ctx.createStereoPanner(); let last = g; g.gain.value = gain; if (cut) { const f = ctx.createBiquadFilter(); f.frequency.value = cut; f.Q.value = .5; last.connect(f); last = f; } if (floor) { const f = ctx.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = floor; last.connect(f); last = f; } p.pan.value = pan; last.connect(p).connect(to); if (r) { const s = ctx.createGain(); s.gain.value = r; p.connect(s).connect(verb); } if (echo) { const s = ctx.createGain(); s.gain.value = echo; p.connect(s).connect(echoIn); } return g; };
    const hiss = ctx.createBuffer(1, RATE * 2, RATE); { const d = hiss.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = rnd() * 2 - 1; }
    // The handheld's own noise: held for a few samples at a time.
    const grit = hold => { const b = ctx.createBuffer(1, RATE, RATE), d = b.getChannelData(0); let v = 1; for (let i = 0; i < d.length; i++) { if (i % hold === 0) v = rnd() < .5 ? -1 : 1; d[i] = v; } return b; }, grits = { 3: grit(3), 7: grit(7), 14: grit(14) };
    const pulse = duty => { const re = new Float32Array(40), im = new Float32Array(40); for (let n = 1; n < 40; n++) { re[n] = 2 / (n * Math.PI) * Math.sin(2 * Math.PI * n * duty); im[n] = 2 / (n * Math.PI) * (1 - Math.cos(2 * Math.PI * n * duty)); } return ctx.createPeriodicWave(re, im); }, WAVES = { p12: pulse(.125), p25: pulse(.25), p50: pulse(.5) };
    const osc = (wave, f, t, d, to, cents = 0) => { const o = ctx.createOscillator(); if (WAVES[wave]) o.setPeriodicWave(WAVES[wave]); else o.type = wave; o.frequency.setValueAtTime(f, t); o.detune.value = cents; o.connect(to); o.start(t); o.stop(t + d + .05); return o; };
    const env = (t, d, level, a, r, to) => { const g = ctx.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(level, t + a); g.gain.setValueAtTime(level, Math.max(t + a, t + d - r)); g.gain.linearRampToValueAtTime(0, Math.max(t + a, t + d - r) + r); g.connect(to); return g; };
    const fall = (t, d, level, to, a = .003) => { const g = ctx.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(level, t + a); g.gain.exponentialRampToValueAtTime(level * .004, t + d); g.gain.linearRampToValueAtTime(0, t + d + .02); g.connect(to); return g; };
    const filter = (type, f, q, to) => { const n = ctx.createBiquadFilter(); n.type = type; n.frequency.value = f; n.Q.value = q; n.connect(to); return n; };
    const noise = (t, d, level, type, f, q, to, buf = hiss, a = .001) => { const s = ctx.createBufferSource(), n = filter(type, f, q, fall(t, d, level, to, a)); s.buffer = buf; s.loop = true; s.connect(n); s.start(t, (t * 7.3) % .9); s.stop(t + d + .03); return n; };
    const sample = (buf, t, level, to, rate = 1) => { const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = buf; s.playbackRate.setValueAtTime(rate, t); g.gain.value = level; s.connect(g).connect(to); s.start(t); return s; };

    /* ---------- plucked strings, worked out sample by sample ---------- */
    const strings_ = {};
    function string(n, { long = 2.4, keep = .996, soft = .5, at = .14, snap = 0, buzz = 0 } = {}) {
      const key = [n, long, keep, soft, at, snap, buzz].join(); if (strings_[key]) return strings_[key];
      const f = hertz(n), N = Math.floor(long * RATE), out = new Float32Array(N), D = RATE / f - soft, L = Math.floor(D), fr = D - L, C = (1 - fr) / (1 + fr), line = new Float32Array(L + 2), hit = new Float32Array(L);
      let s = 0; for (let i = 0; i < L; i++) { s += ((rnd() * 2 - 1) - s) * (1 - soft * .55); hit[i] = s; } const off = Math.max(1, Math.floor(L * at)); for (let i = 0; i < L; i++) line[i] = hit[i] - (i >= off ? hit[i - off] : 0) * .9;
      let p = 0, last = 0, ax = 0, ay = 0; const loss = keep ** (110 / Math.max(60, f) * 1.2 + .35);
      for (let i = 0; i < N; i++) { const x = line[p]; const low = (1 - soft) * x + soft * last; last = x; let y = C * low + ax - C * ay; ax = low; ay = y; y *= loss; if (buzz) y = y > 0 ? y * (1 - buzz * Math.min(.5, y)) : y; line[p] = y; p = (p + 1) % L; out[i] = x; }
      let top = 0; for (const v of out) top = Math.max(top, Math.abs(v)); for (let i = 0; i < N; i++) { out[i] = out[i] / top * Math.min(1, i / 18) * Math.min(1, (N - i) / 2000); if (snap && i < 700) out[i] += (rnd() * 2 - 1) * snap * Math.exp(-i / 130); }
      const b = ctx.createBuffer(1, N, RATE); b.copyToChannel(out, 0); return strings_[key] = b;
    }
    const wob = () => (rnd() - .5);
    const I = {
      rnd, spot, master, duck, verb, delay, late, noise, osc, env, fall, filter, sample, hiss,
      // A koto: bright, with a finger that sometimes pushes the string after it's struck.
      koto(t, n, v, to, { push = 0 } = {}) { t += wob() * .012; const s = sample(string(n, { long: 3, keep: .9975, soft: .32, at: .1, snap: .12 }), Math.max(0, t), v, to); if (push) { s.playbackRate.setValueAtTime(1, t + .16); s.playbackRate.linearRampToValueAtTime(2 ** (push / 12), t + .3); s.playbackRate.linearRampToValueAtTime(1, t + .62); } },
      // A shamisen: short and snappy, with the plectrum hitting the skin.
      shami(t, n, v, to, { bend = 0 } = {}) { const s = sample(string(n, { long: 1.1, keep: .986, soft: .2, at: .06, snap: .55, buzz: .3 }), t, v, to); if (bend) { s.playbackRate.setValueAtTime(2 ** (bend / 12), t); s.playbackRate.exponentialRampToValueAtTime(1, t + .09); } noise(t, .05, v * .5, 'bandpass', 900, 1.2, to); },
      pizz(t, n, v, to) { sample(string(n, { long: .6, keep: .972, soft: .6, at: .3 }), t, v, to); },
      upright(t, n, v, to) { sample(string(n, { long: 1.6, keep: .988, soft: .82, at: .22, snap: .05 }), t, v, to); osc('sine', hertz(n), t, .5, fall(t, .5, v * .5, to)); },
      slap(t, n, v, to, d = .3) { const s = sample(string(n, { long: 1, keep: .99, soft: .3, at: .05, snap: .35 }), t, v, env(t, d, 1, .001, .03, to)); osc('sine', hertz(n), t, d, env(t, d, v * .45, .004, .04, to)); return s; },
      // A bamboo flute: breath first, then a note that slides up into place and starts to shake.
      flute(t, d, n, v, to, { from = -.7 } = {}) {
        const g = env(t, d, v, .09, Math.min(.18, d * .4), to), f = hertz(n), w = ctx.createOscillator(), a = ctx.createGain(); w.frequency.value = 4.6; a.gain.setValueAtTime(0, t); a.gain.setValueAtTime(0, t + Math.min(d * .5, .5)); a.gain.linearRampToValueAtTime(26, t + d); w.connect(a); w.start(t); w.stop(t + d + .1);
        [[1, 1], [2, .28], [3, .12], [4, .03]].forEach(([k, l]) => { const q = ctx.createGain(); q.gain.value = l; q.connect(g); const o = osc('sine', f * k * 2 ** (from / 12), t, d, q); o.frequency.exponentialRampToValueAtTime(f * k, t + .13); a.connect(o.detune); });
        const s = ctx.createBufferSource(), b = filter('bandpass', f * 2, 2.4, env(t, d, v * .55, .02, .1, to)); s.buffer = hiss; s.loop = true; s.connect(b); s.start(t); s.stop(t + d + .1); noise(t, .1, v * .7, 'bandpass', f * 3, 1.4, to);
      },
      taiko(t, v, to, f = 62) { const o = osc('sine', f * 2.1, t, .9, fall(t, .9, v, to)); o.frequency.exponentialRampToValueAtTime(f, t + .07); const q = osc('sine', f * 3.6, t, .2, fall(t, .2, v * .3, to)); q.frequency.exponentialRampToValueAtTime(f * 2.4, t + .06); noise(t, .06, v * .6, 'lowpass', 1400, .6, to); },
      rimtap(t, v, to) { osc('triangle', 820, t, .05, fall(t, .05, v, to)); noise(t, .03, v * .7, 'bandpass', 2600, 1.5, to); },
      // A temple bell, its parts slightly out of tune with each other so it beats slowly.
      bell(t, n, v, to, long = 7) { const f = hertz(n); [[.5, .5, 1], [1, 1, .9], [1.004, .6, .9], [1.19, .45, .7], [1.71, .3, .5], [2, .35, .6], [2.74, .2, .34], [3.76, .12, .2], [5.4, .06, .12]].forEach(([k, l, d]) => osc('sine', f * k, t, long * d, fall(t, long * d, v * l, to, .004))); noise(t, .05, v * .4, 'bandpass', f * 5, 1, to); },
      chime(t, n, v, to) { [[1, 1, 1.6], [2.76, .4, .7], [5.4, .2, .3]].forEach(([k, l, d]) => osc('sine', hertz(n) * k, t, d, fall(t, d, v * l, to))); },
      box(t, n, v, to) { [[1, 1, 1.8], [2, .12, .8], [4.02, .22, .35], [8.1, .06, .1]].forEach(([k, l, d]) => osc('sine', hertz(n) * k, t, d, fall(t, d, v * l, to))); },
      // An electric piano: a sine bent by another sine, brighter the harder it's hit.
      keys(t, d, n, v, to) { const g = ctx.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .006); g.gain.exponentialRampToValueAtTime(v * .25, t + Math.max(.4, d)); g.gain.linearRampToValueAtTime(0, t + Math.max(.4, d) + .12); g.connect(to); const c = osc('sine', hertz(n), t, d + .5, g), m = ctx.createGain(); m.gain.setValueAtTime(hertz(n) * (1.1 + v * 5), t); m.gain.exponentialRampToValueAtTime(hertz(n) * .08, t + .5); m.connect(c.frequency); osc('sine', hertz(n), t, d + .5, m); osc('sine', hertz(n) * 14, t, .06, fall(t, .06, v * .06, g)); },
      // Bowed strings: many a little apart, opening as they swell.
      bows(t, d, notes, v, to, { a = .35, r = .5, cut = 2200 } = {}) { const g = env(t, d + r * .5, v * 1.2, Math.min(a, d * .6), r, to); [-.85, .85].forEach((side, h) => { const p = ctx.createStereoPanner(), f = filter('lowpass', cut * .5, .4, p); p.pan.value = side; p.connect(g); f.frequency.setValueAtTime(cut * .5, t); f.frequency.linearRampToValueAtTime(cut, t + d * .6); [].concat(notes).forEach(n => (h ? [-6, 9] : [-10, 5]).forEach(c => osc('sawtooth', hertz(n), t, d + r, f, c + wob() * 4))); }); },
      shake(t, d, notes, v, to) { const g = ctx.createGain(), l = ctx.createOscillator(), a = ctx.createGain(); g.gain.value = .55; l.frequency.value = 13; a.gain.value = .45; l.connect(a).connect(g.gain); l.start(t); l.stop(t + d + .3); g.connect(to); I.bows(t, d, notes, v, g, { a: d * .7, r: .12, cut: 3200 }); },
      brass(t, d, notes, v, to) { const f = filter('lowpass', 900, .8, env(t, d, v, .02, .06, to)); f.frequency.setValueAtTime(900, t); f.frequency.linearRampToValueAtTime(4200, t + .05); f.frequency.linearRampToValueAtTime(2200, t + d); [].concat(notes).forEach(n => [-7, 7].forEach(c => { const p = ctx.createStereoPanner(); p.pan.value = c / 10; p.connect(f); osc('sawtooth', hertz(n), t, d, p, c); })); },
      choir(t, d, notes, v, to) { const g = env(t, d + .3, v, d * .35, .5, to), f1 = filter('bandpass', 620, 3, g), f2 = filter('bandpass', 1080, 5, g); [].concat(notes).forEach(n => [-8, 6].forEach(c => { const p = ctx.createStereoPanner(); p.pan.value = Math.sign(c) * .8; p.connect(f1); p.connect(f2); osc('sawtooth', hertz(n), t, d + .6, p, c); })); },
      // The handheld.
      pulse(t, d, n, v, to, { wave = 'p25', shake: s = 0, slide = 0 } = {}) { const o = osc(wave, hertz(n), t, d, env(t, d, v, .003, .02, to)); if (slide) { o.frequency.setValueAtTime(hertz(n + slide), t); o.frequency.exponentialRampToValueAtTime(hertz(n), t + .05); } if (s && d > .28) { const l = ctx.createOscillator(), a = ctx.createGain(); l.frequency.value = 6; a.gain.setValueAtTime(0, t + .18); a.gain.linearRampToValueAtTime(s, t + .32); l.connect(a).connect(o.detune); l.start(t); l.stop(t + d + .05); } },
      tri(t, d, n, v, to) { osc('triangle', hertz(n), t, d, env(t, d, v, .003, .02, to)); },
      tick(t, v, to, hold = 3, d = .03) { noise(t, d, v, 'highpass', 3000, .5, to, grits[hold]); },
      // A drum kit.
      kick(t, v, to = master, { f = 48, d = .3, dip = .3 } = {}) { const o = osc('sine', f * 3.4, t, d, fall(t, d, v, to)); o.frequency.exponentialRampToValueAtTime(f, t + .06); noise(t, .012, v * .35, 'highpass', 2200, .5, to); if (dip) { duck.gain.setValueAtTime(1 - dip, t); duck.gain.linearRampToValueAtTime(1, t + .16); } },
      snare(t, v, to = master, { f = 190, d = .17 } = {}) { const o = osc('triangle', f * 1.4, t, .12, fall(t, .12, v * .8, to)); o.frequency.exponentialRampToValueAtTime(f, t + .05); noise(t, d, v * .8, 'bandpass', 2100, .5, to); noise(t, d * .6, v * .4, 'highpass', 6000, .5, to); },
      clap(t, v, to = master) { [0, .012, .024].forEach((q, i) => noise(t + q, i === 2 ? .16 : .02, v, 'bandpass', 1400, 1.1, to)); },
      hat(t, v, to = master, d = .035) { noise(t, d, v, 'highpass', 8000, .6, to); },
      crash(t, v, to = master) { noise(t, 1.7, v, 'highpass', 4800, .4, to); noise(t, .5, v * .5, 'bandpass', 3000, .5, to); },
      rise(t, d, v, to) { const s = ctx.createBufferSource(), f = filter('bandpass', 400, 1.6, to), g = ctx.createGain(); f.frequency.setValueAtTime(400, t); f.frequency.exponentialRampToValueAtTime(7000, t + d); g.gain.setValueAtTime(.001, t); g.gain.exponentialRampToValueAtTime(v, t + d); g.gain.linearRampToValueAtTime(0, t + d + .03); s.buffer = hiss; s.loop = true; s.connect(g).connect(f); s.start(t); s.stop(t + d + .05); },
      bed(t, d, v, type, f, q, to) { const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = hiss; s.loop = true; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .8); g.gain.setValueAtTime(v, t + d); g.gain.linearRampToValueAtTime(0, t + d + .8); s.connect(filter(type, f, q, g)); g.connect(to); s.start(t); s.stop(t + d + .9); },
      // The funny ones.
      boing(t, v, to, n = 45) { const o = osc('triangle', hertz(n), t, .7, fall(t, .7, v, to)), l = ctx.createOscillator(), a = ctx.createGain(); o.frequency.exponentialRampToValueAtTime(hertz(n + 14), t + .6); l.frequency.setValueAtTime(26, t); l.frequency.linearRampToValueAtTime(9, t + .6); a.gain.setValueAtTime(500, t); a.gain.linearRampToValueAtTime(40, t + .6); l.connect(a).connect(o.detune); l.start(t); l.stop(t + .7); },
      quack(t, v, to, n = 58, d = .13) { const g = env(t, d, v, .008, .05, to), a = filter('bandpass', 1150, 5, g), b = filter('bandpass', 2300, 7, g); a.frequency.setValueAtTime(1500, t); a.frequency.linearRampToValueAtTime(900, t + d); const o = osc('sawtooth', hertz(n), t, d, a); o.connect(b); o.frequency.linearRampToValueAtTime(hertz(n - 5), t + d); },
      cuckoo(t, v, to, n = 79) { [[0, n], [.24, n - 4]].forEach(([q, m]) => { osc('sine', hertz(m), t + q, .19, env(t + q, .19, v, .012, .06, to)); osc('triangle', hertz(m), t + q, .19, env(t + q, .19, v * .3, .012, .06, to)); }); },
      chirp(t, v, to) { [0, .13].forEach(q => { const o = osc('sine', 2300, t + q, .09, env(t + q, .09, v, .008, .03, to)); o.frequency.exponentialRampToValueAtTime(3100, t + q + .08); }); },
      squeak(t, v, to, up = true) { const o = osc('sine', up ? 700 : 1500, t, .16, env(t, .16, v, .01, .04, to)); o.frequency.exponentialRampToValueAtTime(up ? 1700 : 600, t + .15); },
      whistle(t, d, v, to) { const g = env(t, d, v, .015, .04, to), o = osc('sine', 2350, t, d, g), q = osc('sine', 2510, t, d, g), l = ctx.createOscillator(), a = ctx.createGain(); l.frequency.value = 34; a.gain.value = 90; l.connect(a); a.connect(o.detune); a.connect(q.detune); l.start(t); l.stop(t + d + .1); },
      // A voice with no words, made of two mouth shapes.
      shout(t, v, to, n = 55, d = .2, [a, b] = [[420, 2000], [700, 1250]]) { const g = env(t, d, v, .01, .08, to), o1 = filter('bandpass', a[0], 6, g), o2 = filter('bandpass', a[1], 9, g); o1.frequency.linearRampToValueAtTime(b[0], t + d); o2.frequency.linearRampToValueAtTime(b[1], t + d); [0, 9, -8].forEach(c => { const o = osc('sawtooth', hertz(n), t, d, o1, c); o.connect(o2); o.frequency.setValueAtTime(hertz(n + 2), t); o.frequency.exponentialRampToValueAtTime(hertz(n), t + .05); o.frequency.exponentialRampToValueAtTime(hertz(n - 3), t + d); }); },
      scratch(t, v, to, shape = [[0, 700, 2600], [.09, 2600, 900], [.17, 900, 3200]]) { shape.forEach(([q, f, g]) => { const n = noise(t + q, .085, v, 'bandpass', f, 3.2, to, hiss, .012); n.frequency.exponentialRampToValueAtTime(g, t + q + .08); const o = osc('sawtooth', f / 7, t + q, .08, env(t + q, .08, v * .22, .01, .02, to)); o.frequency.exponentialRampToValueAtTime(g / 7, t + q + .075); }); },
      honk(t, v, to, n = 62, d = .11) { [n, n + 4].forEach(m => osc('p25', hertz(m), t, d, env(t, d, v, .004, .03, to))); },
      stopit(t, v, to, n = 62) { const o = osc('sawtooth', hertz(n), t, .55, env(t, .55, v, .004, .1, to)); o.frequency.exponentialRampToValueAtTime(hertz(n - 34), t + .55); }
    };
    return I;
  }

  /* ---------- the pieces ----------
     at(bar, eighth) is a time. e is one eighth. Every piece is written around the note D, so one can turn into the next. */
  const D = 62, tune = (part, i, root, mode) => read(TUNE[part][i], root, mode);
  // The second voice of the handheld: the nearest note of the chord under the tune.
  const under = (n, chord) => { let best = n - 12; for (let m = n - 9; m <= n - 3; m++) if (chord.some(c => (c - m) % 12 === 0)) best = m; return best; };
  const PIECES = {
    // 1. A small room, early, raining. The tune is there but it can't lift: every phrase sinks by a half step.
    home: { bpm: 62, air: 1.5, bars: 20, loud: -21, wet: .62, write(b, { at, e, end }) {
      const koto = b.spot(.62, -.22, { room: .3, echo: .1 }), flute = b.spot(.17, .2, { room: .55, echo: .12 }), low = b.spot(.17, 0, { room: .1, cut: 700 }), old = b.spot(.05, .34, { room: .25, echo: .3 }), keys = b.spot(.2, .1, { room: .35, cut: 2400 }), rain = b.spot(1, 0, { room: 0 }), far = b.spot(.05, -.55, { room: .6 });
      b.bed(0, end, .012, 'bandpass', 5200, .4, rain); b.bed(0, end, .02, 'lowpass', 260, .6, rain);
      for (let i = 0; i < 90; i++) b.noise(b.rnd() * end, .02 + b.rnd() * .03, .01 + b.rnd() * .025, 'bandpass', 2600 + b.rnd() * 3500, 5, b.spot(1, b.rnd() * 1.6 - .8, { room: .3 }));
      const K = D - 12, line = (part, i, bar, v = .8) => tune(part, i, D, 'in').forEach(([x, l, n], j) => { b.koto(at(bar, x), n, v * (j ? .8 : 1), koto, { push: l >= 3 && j ? 1 : 0 }); if (j === 0) b.koto(at(bar, x) - .07, n - 12, v * .4, koto); });
      // Alone at first.
      [0, 1, 2, 3].forEach(i => line('A', i, i)); [0, 2].forEach(i => { b.tri(at(i), e * 15, K - 12, 1, low); });
      // The flute takes over, the koto falls into slow circles, and the refrigerator of a handheld hums under it.
      for (let i = 4; i < 8; i++) { tune('A', i, D, 'in').forEach(([x, l, n]) => b.flute(at(i, x), l * e * 1.05, n, 1, flute)); [[0, 0], [2, 7], [4, 8], [5, 12], [6, 7]].forEach(([x, n]) => b.koto(at(i, x), K + n + (i % 2 ? -2 : 0) * (n === 0), .42, koto)); b.tri(at(i), e * 7.6, K - 12 - (i % 2 ? 4 : 0), 1, low); }
      // For a moment there are real chords, as if it could go somewhere.
      [[50, 57, 60, 65], [46, 53, 57, 62], [43, 50, 58, 62], [45, 52, 55, 61]].forEach((c, i) => { const bar = 8 + i; c.forEach((n, j) => b.keys(at(bar) + j * .03, e * 7.4, n, .5, keys)); b.keys(at(bar, 5), e * 2.6, c[3], .26, keys); tune('B', i, D, 'minor').forEach(([x, l, n]) => { b.flute(at(bar, x), l * e, n - 12, .95, flute); }); b.tri(at(bar), e * 7.6, c[0] - 12, .9, low); });
      // And it sinks back. Two pulses remember the tune from far away.
      [0, 1, 2].forEach(i => { line('A', i, 12 + i, .7); tune('A', i, D + 12, 'in').forEach(([x, l, n]) => b.pulse(at(12 + i, x + 1.5), Math.min(.4, l * e * .6), n, 1, old, { wave: 'p12' })); }); b.koto(at(15, 0), D + 1, .75, koto, { push: 1 }); b.koto(at(15, 4), D - 4, .6, koto); [12, 14].forEach(i => b.tri(at(i), e * 15, K - 12, 1, low));
      [[0, 7], [1.5, 8], [3, 5], [5, 1], [6.5, 0]].forEach(([x, n]) => b.koto(at(16, x), D + n, .6, koto)); [[0, 1], [3, -4], [5, -5]].forEach(([x, n]) => b.koto(at(17, x), D + n, .55, koto)); b.flute(at(17, 4), e * 7, D - 5, .8, flute); [[0, -7], [4, -11]].forEach(([x, n]) => b.koto(at(18, x), D + n, .5, koto)); b.koto(at(19, 0), K, .6, koto); b.koto(at(19, .4), K + 7, .4, koto); b.tri(at(16), e * 30, K - 12, .9, low);
      [3, 11, 19].forEach(i => { b.chime(at(i, 6), 96, 1, far); b.chime(at(i, 6.4), 101, .6, far); });
    } },

    // 2. The walk, the train, the crossing. It has a pulse now, but it's the train's and not yours.
    commute: { bpm: 94, bars: 24, loud: -18, wet: .4, write(b, { at, e, end }) {
      const koto = b.spot(.4, -.3, { room: .22, echo: .16 }), one = b.spot(.085, .28, { room: .12, echo: .25 }), two = b.spot(.05, -.42, { room: .1 }), low = b.spot(.18, 0, { room: .03, cut: 1100 }), rail = b.spot(.55, 0, { room: .12 }), wind = b.spot(.16, .1, { room: .4 }), pad = b.spot(.035, 0, { room: .5 }), street = b.spot(.05, .6, { room: .3 }), kit = b.spot(.75, 0, { room: .06, to: b.master });
      const CH = [[38, [62, 65, 69]], [34, [62, 65, 70]], [31, [62, 67, 70]], [33, [61, 64, 67]]];
      b.bed(0, end, .012, 'lowpass', 420, .5, rail);
      for (let i = 0; i < 24; i++) {
        const [r, c] = CH[i % 4], quiet = i >= 16 && i < 20, big = i >= 8 && !quiet;
        // Wheels over the joints: two, two.
        [0, .5, 4, 4.5].forEach((x, j) => { b.noise(at(i, x), .05, j % 2 ? .24 : .34, 'bandpass', j % 2 ? 620 : 430, 2, rail); b.noise(at(i, x), .02, .1, 'highpass', 5000, .5, rail); });
        [[0, 0], [1.5, 0], [3, 7], [4, 0], [5.5, 12], [7, 10]].forEach(([x, n]) => { if (!quiet || !x) b.tri(at(i, x), e * (quiet ? 7 : n ? .8 : 1.3), r + 12 + n, quiet ? .6 : 1, low); });
        for (let x = 0; x < 16; x++) if (!quiet || x % 4 === 0) b.pulse(at(i, x / 2), e * .3, c[[0, 1, 2, 1, 0, 2, 1, 2][x % 8]] + (x % 8 > 4 ? 12 : 0), x % 4 ? .7 : 1, two, { wave: 'p12' });
        b.bows(at(i), e * 7.5, c.map(n => n - 12), 1, pad, { a: .8, cut: 1500 });
        if (big) { [0, 5].forEach(x => b.kick(at(i, x), .5, kit, { dip: .15 })); [2, 6].forEach(x => b.rimtap(at(i, x), .2, kit)); for (let x = 0; x < 8; x++) b.hat(at(i, x), x % 2 ? .05 : .025, kit); }
        const say = (part, k, v, up = 0) => tune(part, k, D + up, i % 4 === 3 ? 'minor' : 'in').forEach(([x, l, n]) => { b.koto(at(i, x), n, v, koto); if (big) { b.pulse(at(i, x), l * e * .85, n, .8, one, { shake: 14 }); b.pulse(at(i, x), l * e * .8, under(n, c), .5, one, { wave: 'p12' }); } });
        if (i >= 2 && i < 8 && i % 4 < 3) say('A', i % 4, .9); if (i >= 8 && i < 16) say('A', i - 8, 1); if (i >= 20) say('B', i - 20, 1);
        if (quiet) tune('A', i - 16, D - 12, 'in').forEach(([x, l, n]) => b.flute(at(i, x), l * e, n + 12, .7, wind));
      }
      // The crossing at Shibuya: the signal birds, and the little tune a station plays.
      [16, 17, 18, 19].forEach(i => { b.chirp(at(i, 0), 1, street); b.chirp(at(i, 4), .8, b.spot(.05, -.6, { room: .3 })); }); [[0, 74], [1, 78], [2, 81], [3, 78], [4, 83], [5, 81], [6, 86]].forEach(([x, n]) => b.chime(at(19, x), n, .5, street));
      b.rise(at(23), e * 8, .05, wind); for (let x = 0; x < 8; x++) b.tick(at(23, x), .05 + x * .008, kit, 7);
    } },

    // 3. The building. Lobby music that would like to be pleasant. Something is off by a half step, and there is a clock.
    office: { bpm: 104, bars: 24, loud: -19, wet: .34, write(b, { at, e, end }) {
      const keys = b.spot(.17, -.15, { room: .2, cut: 3000 }), vibe = b.spot(.18, .3, { room: .35, echo: .14 }), low = b.spot(.5, 0, { room: .05 }), kit = b.spot(.5, .1, { room: .16, to: b.master }), clock = b.spot(.3, -.5, { room: .3 }), wrong = b.spot(.03, 0, { room: .6 }), old = b.spot(.05, .5, { room: .1, echo: .2 }), heart = b.spot(.8, 0, { room: .04, to: b.master });
      const CH = [[38, [60, 64, 65, 69]], [38, [60, 64, 65, 69]], [34, [57, 60, 62, 65]], [34, [56, 60, 62, 65]], [40, [58, 62, 64, 67]], [33, [58, 61, 65, 67]], [38, [60, 64, 65, 69]], [33, [55, 58, 61, 65]]];
      for (let i = 0; i < 24; i++) {
        const [r, c] = CH[i % 8], bare = i >= 16;
        // The clock never stops, and never quite agrees with the drummer.
        for (let x = 0; x < 8; x += 2) { b.rimtap(at(i, x) + .02, x % 4 ? .28 : .42, clock); if (bare) b.rimtap(at(i, x + 1) + .02, .16, clock); }
        if (!bare) {
          (i % 2 ? [1, 3, 6] : [0, 3, 5]).forEach(x => c.forEach((n, j) => b.keys(at(i, x) + j * .006, e * 1.3, n, .42, keys))); [[0, 0], [3, 7], [4, 7], [7, 0]].forEach(([x, n]) => b.upright(at(i, x), r + n, .7, low));
          for (let x = 0; x < 16; x++) b.hat(at(i, x / 2), x % 4 === 2 ? .07 : .035, kit, .02); (i % 2 ? [2, 4, 7] : [0, 3, 6]).forEach(x => b.rimtap(at(i, x), .3, kit)); b.kick(at(i, 0), .3, kit, { dip: .05 }); b.kick(at(i, 4), .25, kit, { dip: .05 });
          // The tune, tidied up for a waiting room. Every fourth bar lands beside the right note.
          if (i > 1) tune('A', i % 8, D, 'minor').forEach(([x, l, n], j, all) => b.box(at(i, x), n + (i % 4 === 3 && j === all.length - 1 ? 1 : 0), 1, vibe));
          if (i % 8 > 5) b.shake(at(i), e * 8, [74, 75], 1 + (i % 8 - 6), wrong);
        } else {
          // It empties out. Your own heart, a low string, and one finger on a handheld.
          b.kick(at(i, 0), .75, heart, { f: 40, d: .22, dip: 0 }); b.kick(at(i, .9), .5, heart, { f: 38, d: .2, dip: 0 }); if (i >= 20) { b.kick(at(i, 4), .75, heart, { f: 40, d: .22, dip: 0 }); b.kick(at(i, 4.9), .5, heart, { f: 38, d: .2, dip: 0 }); }
          const q = i - 16; b.shake(at(i), e * 8, [50 + (q >> 1), 57 + (q >> 1), 62 + q], 1.4 + q * .28, wrong); [[0, 0], [1, 1], [3, 0], [4, 5], [6, 1]].forEach(([x, n]) => b.pulse(at(i, x), e * .4, D + n + (q >> 1), 1, old, { wave: 'p12' }));
        }
      }
      b.rise(at(23, 2), e * 6, .05, wrong);
    } },

    // 4. The interview. Seven beats, so it never sits still. The first five notes of the tune, asked again and again.
    interview: { bpm: 138, per: 7, bars: 32, loud: -17, wet: .3, write(b, { at, e }) {
      const pizz = b.spot(.5, -.3, { room: .2 }), pizz2 = b.spot(.36, .35, { room: .2, echo: .14 }), low = b.spot(.5, 0, { room: .06 }), tick = b.spot(.36, .4, { room: .14, to: b.master }), heart = b.spot(1, 0, { room: .04, to: b.master }), high = b.spot(.028, .1, { room: .5 }), old = b.spot(.16, .1, { room: .14, echo: .22 }), cello = b.spot(.09, -.1, { room: .25 }), drum = b.spot(.5, 0, { room: .3 });
      const FIG = [0, 0, 1, 0, 7, 6, 0], ASK = [[0, -5], [1.5, 0], [2.5, 1], [3.5, 5], [5, 1]];
      for (let i = 0; i < 32; i++) {
        const part = i >> 3, lift = [0, 0, 3, 1][part] + (part === 3 ? (i % 8 >> 1) : 0), root = 50 + lift, thin = i < 4 || i >= 16 && i < 18;
        for (let x = 0; x < 14; x++) b.tick(at(i, x / 2), (x % 2 ? .16 : .3) * (x === 0 ? 1.5 : 1), tick, x === 0 ? 7 : 3, .02);
        FIG.forEach((n, x) => { if (!thin || x % 2 === 0) b.pizz(at(i, x), root + n, x ? .62 : 1, pizz); }); if (part) [2, 5, 6].forEach(x => b.pizz(at(i, x + .5), root + 12 + FIG[x], .6, pizz2));
        b.kick(at(i, 0), .8, heart, { f: 42, d: .2, dip: .08 }); b.kick(at(i, .8), .5, heart, { f: 40, d: .18, dip: 0 }); if (part > 1) b.kick(at(i, 4), .6, heart, { f: 42, d: .2, dip: .08 });
        if (i >= 4) { b.upright(at(i, 0), root - 12, .8, low); b.upright(at(i, 4), root - 12 + (i % 2 ? 6 : 1), .55, low); }
        if (i >= 8 && i % 2 === 0) ASK.forEach(([x, n]) => b.pulse(at(i, x), e * .7, D + lift + n + (part > 1 ? 12 : 0), 1, old, { wave: part > 1 ? 'p25' : 'p12', shake: 20 }));
        if (i >= 8 && i % 2) { const m = [[0, 8], [2, 7], [3, 5], [5, 1]]; m.forEach(([x, n]) => b.bows(at(i, x), e * 1.4, root + n, 1, cello, { a: .03, r: .08, cut: 1800 })); }
        // Two notes a half step apart that climb and never arrive.
        if (i % 8 === 4) b.shake(at(i), e * 28, [74 + lift, 75 + lift], .8 + part * .35, high); if (i % 8 === 7) { [4, 5, 5.5, 6, 6.5].forEach((x, k) => b.taiko(at(i, x), .25 + k * .08, drum, 70)); }
        if (i % 8 === 0 && i) { b.taiko(at(i), .8, drum, 52); b.brass(at(i), e * 2, [root - 12, root - 11, root + 6], .06, drum); }
      }
    } },

    // 5. The technical assessment. A proper handheld battle: a fall down the half steps, a galloping bass, and the tune with its chin up.
    battle: { bpm: 176, bars: 36, loud: -15.5, wet: .26, write(b, { at, e }) {
      const one = b.spot(.15, -.12, { room: .08, echo: .1 }), two = b.spot(.075, .34, { room: .08 }), low = b.spot(.25, 0, { room: 0, cut: 1800 }), brass = b.spot(.05, .1, { room: .2 }), kit = b.spot(.8, 0, { room: .07, to: b.master }), str = b.spot(.03, -.2, { room: .3 }), drum = b.spot(.5, 0, { room: .3 });
      const run = (bar, from, n = 16) => { for (let x = 0; x < n; x++) { const m = from - Math.floor(x / 2) + (x % 2 ? 12 : 0); b.pulse(at(bar, x / 2), e * .42, m, 1, one); b.pulse(at(bar, x / 2), e * .42, m - 5, .8, two, { wave: 'p12' }); } };
      const CH = [38, 34, 31, 33, 41, 34, 31, 38], TOP = [[62, 65, 69], [62, 65, 70], [62, 67, 70], [61, 64, 69], [60, 65, 69], [62, 65, 70], [62, 67, 70], [62, 65, 69]], CB = [34, 38, 41, 33, 34, 36, 39, 33], TB = [[62, 65, 70], [62, 65, 69], [60, 65, 69], [61, 64, 69], [62, 65, 70], [60, 64, 67], [63, 67, 70], [61, 64, 69]];
      [0, 1, 2].forEach(i => run(i, 81 - i * 2)); for (let x = 0; x < 8; x++) { b.pulse(at(3, x), e * .7, x % 2 ? 73 : 69, 1, one); b.brass(at(3, x), e * .6, [57, 61, 64], .5 + x * .06, brass); b.snare(at(3, x), .22 + x * .05, kit); }
      for (let i = 0; i < 4; i++) { b.tri(at(i), e * 1.6, 38, 1, low); b.tri(at(i, 3), e * .8, 38, 1, low); b.tri(at(i, 6), e * 1.5, i === 3 ? 33 : 37, 1, low); if (i < 3) { b.kick(at(i), .8, kit); b.kick(at(i, 3), .7, kit); b.snare(at(i, 6), .5, kit); } }
      b.crash(at(0), .22, kit);
      for (let i = 4; i < 36; i++) {
        const j = i - 4, sec = j >> 3, k = j % 8, mid = sec === 2, r = (mid ? CB : CH)[k], c = (mid ? TB : TOP)[k], calm = sec === 3 && k < 4;
        for (let x = 0; x < 8; x++) if (!calm || x % 4 === 0) b.tri(at(i, x), e * .8, r + (x % 2 ? 12 : 0) + (r < 34 ? 12 : 0) * 0, 1, low);
        // The two pulse voices: one sings, one runs.
        const mel = tune(mid ? 'B' : 'A', k, mid ? D : D + 12, 'minor'); if (!calm) mel.forEach(([x, l, n]) => { b.pulse(at(i, x), l * e * .9, n, 1, one, { shake: 16, slide: l > 2 ? -1 : 0 }); if (sec) b.pulse(at(i, x), l * e * .85, under(n, c), .5, one, { wave: 'p50' }); if (sec === 1 || mid) b.brass(at(i, x), l * e * .9, [n - 12], 1.1, brass); }); else [0, 1, 2, 3].forEach(q => b.pulse(at(i, q * 2), e * .8, [74, 73, 72, 70][k] - (q % 2 ? 5 : 0), .9, one, { wave: 'p50' }));
        for (let x = 0; x < 16; x++) b.pulse(at(i, x / 2), e * .34, c[[0, 1, 2, 1][x % 4]] + (mid ? 0 : x % 8 > 5 ? 12 : 0), x % 4 ? .7 : 1, two, { wave: 'p12' });
        if (sec > 0) b.bows(at(i), e * 7.6, c, 1, str, { a: .05, r: .1, cut: 3400 });
        if (sec === 1 || mid) [3, 6].forEach(x => b.brass(at(i, x), e * .5, c, .7, brass));
        if (calm) { b.kick(at(i), .7, kit); for (let x = 0; x < 8; x++) b.tick(at(i, x), .12, kit, 7); } else { [0, 3, 4, 5.5].forEach(x => b.kick(at(i, x), .75, kit, { dip: .15 })); [2, 6].forEach(x => b.snare(at(i, x), .55, kit)); for (let x = 0; x < 8; x++) b.hat(at(i, x), x % 2 ? .13 : .08, kit); }
        if (k === 7) for (let x = 0; x < 8; x++) b.snare(at(i, 4 + x / 2), .2 + x * .05, kit); if (k === 0) b.crash(at(i), .2, kit);
        if (mid && k % 2 === 0) b.taiko(at(i), .6, drum);
      }
    } },

    // 6. The decision. A music box runs down. It plays the question and leaves out the answer.
    choice: { bpm: 58, air: 1.5, bars: 12, loud: -21, wet: .7, write(b, { at, e, end }) {
      const box = b.spot(.2, 0, { room: .5, echo: .2 }), low = b.spot(.05, 0, { room: .5 }), sub = b.spot(.2, 0, { room: .1, cut: 500 }), clock = b.spot(.16, .5, { room: .5 }), flute = b.spot(.11, -.3, { room: .7 });
      const PAD = [[50, 57, 65], [46, 53, 62], [43, 55, 62], [45, 52, 61], [50, 57, 65], [46, 53, 62], [43, 50, 58], [45, 52, 57], [51, 58, 62], [50, 57, 62], [43, 50, 58], [45, 52, 55]];
      PAD.forEach((c, i) => { b.bows(at(i), e * 7.4, c, .8, low, { a: 1.1, r: 1.2, cut: 1300 }); b.tri(at(i), e * 7, c[0] - 12, 1, sub); [0, 4].forEach(x => b.rimtap(at(i, x), .5, clock)); });
      [0, 1, 2].forEach(i => tune('A', i, D + 12, 'minor').forEach(([x, , n]) => b.box(at(i, x), n, 1, box))); [[0, 7], [2, 3]].forEach(([x, n]) => b.box(at(3, x), D + 12 + n, 1, box));
      [4, 5].forEach(i => tune('A', i, D + 12, 'minor').forEach(([x, , n]) => { b.box(at(i, x), n, .9, box); b.box(at(i, x) + .02, n - 12, .5, box); })); [[0, 0], [3, 2], [6, 3]].forEach(([x, n]) => b.box(at(6, x) + x * .02, D + 12 + n, .8, box)); b.box(at(7, 1), D + 14, .7, box);
      tune('A', 0, D, 'in').forEach(([x, l, n]) => b.flute(at(8, x), l * e, n, 1, flute)); tune('A', 0, D, 'yo').forEach(([x, l, n]) => b.flute(at(9, x), l * e, n, 1, flute)); [[0, 12], [4, 15]].forEach(([x, n]) => b.box(at(10, x) + .05, D + n, .7, box)); b.box(at(11, 2) + .1, D + 14, .6, box);
    } },

    // 7. Out of the window. Boom bap on a chopped shamisen, a bass that's sneaking, and a drawer full of silly sounds.
    escape: { bpm: 90, bars: 28, loud: -16, wet: .22, swing: .13, write(b, { at, e, end }) {
      const cut = b.spot(.95, -.18, { room: .1, cut: 6500 }), cut2 = b.spot(.3, .4, { room: .12, echo: .22 }), bass = b.spot(.78, 0, { room: .02, cut: 1600 }), kit = b.spot(1, 0, { room: .05, to: b.master }), keys = b.spot(.19, .24, { room: .15, cut: 2600 }), old = b.spot(.2, .3, { room: .1, echo: .2 }), fun = b.spot(.3, .3, { room: .14 }), fun2 = b.spot(.3, -.45, { room: .14 }), dust = b.spot(1, 0, { room: 0 }), flute = b.spot(.15, -.2, { room: .3, echo: .2 }), drum = b.spot(.6, 0, { room: .2 });
      for (let i = 0; i < 260; i++) b.noise(b.rnd() * end, .004, .02 + b.rnd() * .05, 'highpass', 2500, .5, dust); b.bed(0, end, .004, 'highpass', 5000, .4, dust);
      // The loop: two bars of the tune, cut up and put back in the wrong order.
      const CHOP = [[[0, 0], [.5, 7], [1.5, 10], [3, 12], [3.5, 10], [4.5, 7], [5.5, 3], [6.5, 2], [7, 3]], [[0, 0], [1, -2], [1.5, 0], [3, 7], [3.5, 7], [4.5, 10], [5.5, 7], [6.5, 3], [7.5, 2]]];
      const LOW = [[[0, 38, 1.2], [1.5, 38, .4], [2.5, 41, .8], [3.5, 43, 1], [5, 38, .8], [6.5, 36, .5], [7, 37, .8]], [[0, 38, 1.2], [1.5, 38, .4], [3, 45, .6], [3.5, 43, .8], [5, 41, .8], [6, 36, .8], [7, 33, .9]]], LOWB = [[[0, 34, 1.4], [2, 34, .5], [3, 41, .8], [4.5, 34, .8], [6, 36, 1], [7, 38, .8]], [[0, 31, 1.4], [2, 31, .5], [3, 38, .8], [4.5, 33, .8], [6, 33, .8], [7, 37, .8]]];
      const FUN = { 5: () => b.boing(at(5, 6), .8, fun), 7: () => { b.quack(at(7, 6), 1, fun2); b.quack(at(7, 6.5), 1, fun2, 58); b.quack(at(7, 7), 1.1, fun2, 53, .22); }, 9: () => b.cuckoo(at(9, 6), .5, fun), 11: () => b.scratch(at(11, 6), .7, fun2), 13: () => { b.squeak(at(13, 6), .5, fun); b.squeak(at(13, 6.5), .5, fun, false); b.squeak(at(13, 7), .5, fun); }, 15: () => b.stopit(at(15, 5), .22, fun2), 19: () => { b.whistle(at(19, 6), .16, .35, fun); b.whistle(at(19, 6.6), .4, .35, fun); }, 21: () => { b.honk(at(21, 6), .3, fun2); b.honk(at(21, 6.5), .3, fun2); }, 23: () => { b.boing(at(23, 5.5), .7, fun2, 50); b.quack(at(23, 7), 1, fun, 63); }, 25: () => b.cuckoo(at(25, 6), .45, fun2, 74), 27: () => b.scratch(at(27, 5), .75, fun, [[0, 700, 2600], [.09, 2600, 900], [.17, 900, 3200], [.33, 3000, 700], [.42, 800, 2800], [.5, 2800, 600]]) };
      for (let i = 0; i < 28; i++) {
        const hook = i >= 12 && i < 16 || i >= 24, stop = i === 15, brk = i >= 16 && i < 20, intro = i < 2, u = i % 2;
        if (!hook && !(i === 27)) CHOP[u].forEach(([x, n], j) => { if (brk && j % 3) return; b.shami(at(i, x), D + n - 12, j ? .7 : 1, cut, { bend: j % 4 === 2 ? 1 : 0 }); });
        if (hook) tune(i >= 24 ? 'A' : 'B', i >= 24 ? i - 24 : i - 12, D, 'blues').forEach(([x, l, n]) => { b.shami(at(i, x), n, 1, cut); b.shami(at(i, x) + .03, n - 12, .5, cut); if (l > 2) [1, 1.5, 2].forEach(q => q < l && b.shami(at(i, x + q), n, .35, cut2)); b.pulse(at(i, x), l * e * .8, n + 12, .8, old, { shake: 18 }); });
        if (!intro && !brk) (hook ? LOWB : LOW)[u].forEach(([x, n, l]) => { if (!(stop && x > 4)) b.upright(at(i, x), n, l > 1 ? 1 : .8, bass); }); 
        if (!intro && !stop) { (u ? [0, 1.5, 3.5, 5] : [0, 3, 3.5, 6.5]).forEach(x => b.kick(at(i, x), .95, kit, { f: 52, d: .24, dip: .22 })); [2, 6].forEach(x => { b.snare(at(i, x), .56, kit, { f: 175, d: .2 }); b.clap(at(i, x), .14, kit); }); if (u) b.snare(at(i, 7.5), .14, kit); for (let x = 0; x < 16; x++) if (x % 2 === 0 || x === 7 || x === 13) b.hat(at(i, x / 2), x % 4 === 0 ? .16 : .1, kit, x === 14 ? .12 : .03); }
        if (stop) { b.kick(at(i), .95, kit); b.snare(at(i, 2), .72, kit); }
        if (!intro && !brk && !hook) [[1, [60, 65, 69]], [4.5, [60, 63, 67]]].forEach(([x, c]) => c.forEach(n => b.keys(at(i, x), e * .7, n, .5, keys)));
        if (hook) [0, 4].forEach(x => (u ? [55, 58, 62, 65] : [58, 62, 65, 69]).forEach(n => b.keys(at(i, x), e * 3, n, .42, keys)));
        // The voices: hey, ho.
        if (i >= 4 && u === 0 && !brk && !FUN[i]) { b.shout(at(i, 7), .8, fun2, 57, .16); } if (brk) { [0, 4].forEach(x => b.shout(at(i, x), .9, fun, 53, .22, [[500, 900], [420, 700]])); b.shout(at(i, 6), .8, fun2, 60, .14); b.taiko(at(i, 0), .8, drum); b.taiko(at(i, 3), .5, drum, 78); b.taiko(at(i, 5), .7, drum); for (let x = 0; x < 16; x++) b.tick(at(i, x / 2), x % 4 === 2 ? .3 : .12, kit, x % 8 === 4 ? 14 : 3, x % 8 === 4 ? .1 : .03); }
        if (brk) tune('A', i - 16, D, 'in').forEach(([x, l, n]) => b.flute(at(i, x), l * e * .9, n, 1, flute));
        if (i === 1) b.scratch(at(1, 6), .6, fun); FUN[i]?.();
        if (!intro && i % 4 === 0) b.crash(at(i), .1, kit);
      }
    } },

    // 8. The road. Big beat with a slap bass, horns, and two police sirens that are part of the tune. It goes up a step before the end.
    chase: { bpm: 152, bars: 40, loud: -14.5, wet: .2, write(b, { at, e }) {
      const lead = b.spot(.2, -.08, { room: .1, echo: .16 }), sha = b.spot(.5, .45, { room: .1 }), bass = b.spot(.6, 0, { room: 0, cut: 3800 }), brass = b.spot(.05, -.2, { room: .16 }), kit = b.spot(.9, 0, { room: .07, to: b.master }), side = b.spot(.06, .55, { room: .1 }), siren = b.spot(.035, .55, { room: .3, echo: .2 }), siren2 = b.spot(.035, -.55, { room: .3, echo: .2 }), fun = b.spot(.26, .35, { room: .12 }), fun2 = b.spot(.26, -.4, { room: .12 }), drum = b.spot(.6, 0, { room: .22 });
      const RIFF = [[0, 0], [.5, 12], [1, 0], [2, 10], [2.5, 12], [3.5, 3], [4, 5], [5, 7], [5.5, 5], [6, 3], [7, 0], [7.5, -2]];
      for (let i = 0; i < 40; i++) {
        const sec = i >> 3, k = i % 8, up = sec === 4 ? 2 : 0, r = 38 + up + ([0, 0, 5, 3][k >> 1]) * (sec === 1 || sec === 4 ? 1 : 0), brk = sec === 3, hook = sec === 1 || sec === 4;
        // Drums cut from one busy bar.
        if (!brk || k > 3) { [0, 1, 5, ...(i % 2 ? [6.5] : [3.5])].forEach(x => b.kick(at(i, x), .9, kit, { f: 52, d: .2, dip: .2 })); [2, 6].forEach(x => b.snare(at(i, x), .7, kit, { d: .15 })); [3.5, 4.5, ...(i % 2 ? [7.5] : [])].forEach(x => b.snare(at(i, x), .17, kit)); for (let x = 0; x < 16; x++) b.hat(at(i, x / 2), x % 2 ? .06 : x % 4 ? .18 : .11, kit, x === 6 ? .1 : .025); }
        else { b.taiko(at(i, 0), .95, drum); b.taiko(at(i, 3), .7, drum, 74); b.taiko(at(i, 6), .8, drum); for (let x = 0; x < 8; x++) b.tick(at(i, x), .14, kit, 7); }
        RIFF.forEach(([x, n], j) => { if (brk && k < 4 && j % 3) return; b.slap(at(i, x), r + n, n >= 10 ? .75 : 1, bass, e * (n >= 10 ? .35 : .55)); });
        if (sec === 0 || brk || sec === 2) RIFF.forEach(([x, n], j) => { if (j % 2 === 0 || sec === 2) b.shami(at(i, x), r + 24 + n, .7, sha, { bend: j === 5 ? 1 : 0 }); });
        if (hook) tune('A', k, D + 12 + up, 'minor').forEach(([x, l, n]) => { b.pulse(at(i, x), l * e * .88, n, 1, lead, { shake: 18, slide: l > 2 ? -2 : 0 }); b.brass(at(i, x), l * e * .85, [n - 12], 1, brass); b.shami(at(i, x), n, .6, sha); b.pulse(at(i, x), l * e * .8, under(n, [r, r + 3, r + 7]), .5, lead, { wave: 'p12' }); });
        if (sec === 2) tune('B', k, D, 'blues').forEach(([x, l, n]) => { b.pulse(at(i, x), l * e * .85, n, 1, lead, { wave: 'p50', shake: 18 }); b.brass(at(i, x), Math.min(l, 1.5) * e, [n, n - 5], .8, brass); });
        const c = [r + 24, r + 27, r + 31]; (i % 2 ? [1.5, 4, 7] : [1.5, 4.5]).forEach(x => b.brass(at(i, x), e * .45, c, sec === 0 && k < 4 ? .5 : .9, brass)); for (let x = 0; x < 16; x++) if (hook || sec === 2) b.pulse(at(i, x / 2), e * .3, c[[0, 1, 2, 1][x % 4]] + 12, .8, side, { wave: 'p12' });
        // The sirens: the tune's first jump, up and down.
        if (sec === 0 && k > 3 || brk && k < 4 || sec === 2 && k > 5) [0, 2, 4, 6].forEach((x, j) => b.pulse(at(i, x), e * 1.9, D + 12 + (j % 2 ? 0 : 5), 1, k % 2 ? siren : siren2, { wave: 'p50' }));
        if (i === 3) { b.honk(at(i, 6), .4, fun); b.honk(at(i, 6.5), .4, fun); b.honk(at(i, 7.5), .4, fun, 62, .2); } if (i === 7 || i === 23) b.scratch(at(i, 6), .8, fun2); if (i === 11) b.boing(at(i, 5), .8, fun); if (i === 15) { b.quack(at(i, 6), 1, fun2, 60); b.quack(at(i, 7), 1.1, fun2, 55, .2); } if (i === 19) b.cuckoo(at(i, 6), .5, fun); if (i === 27) b.stopit(at(i, 5), .2, fun2, 70); if (i === 35) b.boing(at(i, 5), .7, fun2, 52); if (i === 31) { b.rise(at(30), e * 16, .12, fun); for (let x = 0; x < 16; x++) b.snare(at(31, x / 2), .16 + x * .03, kit); }
        if ([4, 6].includes(k) && !brk) b.shout(at(i, 7), .8, k === 4 ? fun : fun2, 58, .14); if (k === 0) b.crash(at(i), .2, kit); if (k === 7 && sec !== 3) [5, 5.5, 6.5, 7, 7.5].forEach((x, j) => b.snare(at(i, x), .3 + j * .06, kit));
      }
    } },

    // 9. In the air. The first time the tune is in the bright scale. The beat stays, but it breathes at half speed.
    sky: { bpm: 144, bars: 36, loud: -15.5, wet: .5, write(b, { at, e }) {
      const lead = b.spot(.055, 0, { room: .3 }), hero = b.spot(.06, .08, { room: .25, echo: .14 }), koto = b.spot(.34, -.35, { room: .25, echo: .2 }), low = b.spot(.3, 0, { room: .04, cut: 900 }), pad = b.spot(.03, 0, { room: .5 }), voice = b.spot(.16, 0, { room: .6 }), star = b.spot(.05, .4, { room: .2, echo: .35 }), kit = b.spot(.9, 0, { room: .14, to: b.master }), drum = b.spot(.75, 0, { room: .3 }), flute = b.spot(.15, .25, { room: .45, echo: .2 });
      const A = [[38, [62, 66, 69]], [35, [62, 66, 71]], [31, [62, 67, 71]], [33, [61, 64, 69]], [42, [61, 66, 69]], [31, [62, 67, 71]], [33, [62, 64, 69]], [38, [62, 66, 69]]], B = [[31, [62, 67, 71]], [35, [62, 66, 71]], [42, [61, 66, 69]], [33, [61, 64, 69]], [31, [62, 67, 71]], [35, [62, 66, 71]], [40, [62, 67, 71]], [33, [61, 64, 69]]];
      for (let i = 0; i < 36; i++) {
        const open = i < 4, j = i - 4, sec = open ? -1 : j >> 3, k = open ? i : j % 8, [r, c] = (sec === 2 ? B : A)[open ? [0, 2, 0, 3][k] : k], full = sec === 1 || sec === 2, calm = sec === 3;
        b.bows(at(i), e * 7.7, [...c, c[0] + 12], full ? 1.1 : .75, pad, { a: .2, r: .4, cut: full ? 3400 : 2000 }); if (full || open) b.choir(at(i), e * 7.6, c, .8, voice);
        b.tri(at(i), e * 2.8, r, 1, low); b.tri(at(i, 3), e * 2.6, r, .9, low); b.tri(at(i, 6), e * 1.8, r + 7, .9, low);
        for (let x = 0; x < 16; x++) if (sec >= 0 || x % 2 === 0) b.pulse(at(i, x / 2), e * .34, c[[0, 1, 2, 1, 2, 0, 1, 2][x % 8]] + 12 + (x % 8 > 4 ? 12 : 0), x % 4 ? .6 : 1, star, { wave: 'p12' });
        if (open) { b.taiko(at(i), .9, drum); b.taiko(at(i, 3), .5, drum, 74); if (i === 3) for (let x = 0; x < 8; x++) b.taiko(at(3, 4 + x / 2), .3 + x * .08, drum, 66); if (i === 0) for (let x = 0; x < 10; x++) b.koto(at(0, x * .22), 62 + [0, 2, 4, 7, 9, 12, 14, 16, 19, 21][x], .7, koto); }
        else {
          const mel = tune(sec === 2 ? 'B' : 'A', k, sec === 1 ? D + 12 : D, 'yo');
          mel.forEach(([x, l, n]) => { if (calm) b.flute(at(i, x), l * e, n, 1, flute); else { b.bows(at(i, x), l * e * .95, [n, n + 12], 1, lead, { a: .05, r: .12, cut: 4200 }); if (full) { b.brass(at(i, x), l * e * .92, [n, n - 12], .9, hero); b.pulse(at(i, x), l * e * .85, under(n, c) + 12, .55, hero); } else b.pulse(at(i, x), l * e * .9, n + 12, .9, hero, { shake: 14 }); } if (!full) b.koto(at(i, x), n + 12, .7, koto); });
          // A run up the koto to lead into the next line.
          if (k === 3 || k === 7) for (let x = 0; x < 8; x++) b.koto(at(i, 5 + x * .36), D + [0, 2, 4, 7, 9, 12, 14, 16][x], .5 + x * .05, koto);
          if (!calm) { b.kick(at(i), sec ? 1 : .7, kit, { f: 46, d: .4 }); b.kick(at(i, 5), sec ? .7 : .45, kit, { f: 46 }); if (i % 2) b.kick(at(i, 6.5), .5, kit); b.snare(at(i, 4), sec ? .75 : .5, kit, { d: .26 }); b.clap(at(i, 4), .28, kit); for (let x = 0; x < 16; x++) b.hat(at(i, x / 2), x % 4 === 2 ? .13 : .06, kit); if (k === 7) [5.5, 6, 6.5, 7, 7.25, 7.5, 7.75].forEach((x, q) => b.hat(at(i, x), .12 + q * .02, kit)); }
          else { b.taiko(at(i), .7, drum); if (k % 2) b.taiko(at(i, 5), .4, drum, 76); if (k > 5) for (let x = 0; x < 8; x++) b.snare(at(i, x), .1 + (k - 6) * .14 + x * .015, kit); }
          if (full) { b.taiko(at(i), .5, drum); } if (k === 0) b.crash(at(i), .2, kit);
        }
      }
    } },

    // 10. Got away. A fire, crickets, a slow beat. The tune gets to its last note for the first time.
    away: { bpm: 76, bars: 18, loud: -19, wet: .42, swing: .1, write(b, { at, e, end }) {
      const keys = b.spot(.2, -.12, { room: .25, cut: 2600 }), koto = b.spot(.6, .25, { room: .25, echo: .18 }), bass = b.spot(.7, 0, { room: .03, cut: 1300 }), kit = b.spot(.55, 0, { room: .12, cut: 5200, to: b.master }), flute = b.spot(.13, -.3, { room: .5, echo: .14 }), night = b.spot(.02, .5, { room: .2 }), fire = b.spot(1, -.1, { room: .06 }), box = b.spot(.07, .4, { room: .4, echo: .3 }), pad = b.spot(.022, 0, { room: .5 });
      const CH = [[43, [59, 62, 66, 69]], [40, [59, 62, 66, 67]], [36, [59, 62, 64, 67]], [38, [57, 60, 64, 66]], [47, [57, 62, 66, 69]], [40, [59, 62, 66, 67]], [36, [59, 60, 64, 67]], [43, [57, 59, 62, 66]]], G = 67;
      for (let i = 0; i < 230; i++) b.noise(b.rnd() * end, .01 + b.rnd() * .02, .02 + b.rnd() * .07, 'bandpass', 900 + b.rnd() * 2600, 2, fire); b.bed(0, end, .01, 'lowpass', 340, .5, fire);
      for (let i = 0; i < 18; i++) {
        const k = i % 8, last = i >= 16, [r, c] = last ? [43, [59, 62, 66, 69]] : CH[k];
        [0, 3.5].forEach((x, q) => c.forEach((n, j) => b.keys(at(i, x) + j * .012, e * (q ? 3.6 : 3), n, q ? .3 : .44, keys))); b.upright(at(i), r, .8, bass); b.upright(at(i, 3.5), r + 7, .5, bass); if (i % 2) b.upright(at(i, 6), r + 5, .5, bass); b.bows(at(i), e * 7.6, c.slice(0, 3), 1, pad, { a: .8, r: .9, cut: 1700 });
        if (i > 1 && !last) { b.kick(at(i), .6, kit, { dip: .12 }); b.kick(at(i, 4.5), .45, kit, { dip: .08 }); [2, 6].forEach(x => b.snare(at(i, x), .36, kit)); for (let x = 0; x < 8; x++) b.hat(at(i, x), x % 2 ? .1 : .05, kit); }
        if (!last) tune(i < 8 ? 'A' : 'A', k, G, 'yo').forEach(([x, l, n]) => { if (i < 8) b.koto(at(i, x), n - 12, .9, koto); else { b.flute(at(i, x), l * e, n, 1, flute); if (k % 2 === 0) b.koto(at(i, x), n - 12, .55, koto); } b.pulse(at(i, x), l * e * .8, under(n, c) , i < 8 ? .25 : .5, box, { wave: 'p50', shake: 10 }); });
        if (i % 4 === 1) [[4, 86], [4.5, 91], [5, 93], [6, 98]].forEach(([x, n]) => b.box(at(i, x), n, 1, box)); for (let x = 0; x < 6; x++) b.noise(at(i, 1 + (i % 3)) + x * .055, .03, 1, 'bandpass', 4700, 14, night);
      }
      [0, 2, 4, 7, 12].forEach((n, j) => b.koto(at(17, j * .5), G - 12 + n, .6, koto));
    } },

    // 11. The mountain and the dojo. Bell, bamboo, one koto. Then drums from the valley, and the tune whole, in full light, with the handheld singing along.
    dojo: { bpm: 74, bars: 28, loud: -17, wet: .66, write(b, { at, e, end }) {
      const bell = b.spot(.16, -.2, { room: .6 }), flute = b.spot(.2, .18, { room: .6, echo: .16 }), koto = b.spot(.46, -.3, { room: .35, echo: .16 }), drum = b.spot(.9, 0, { room: .35, to: b.master }), pad = b.spot(.034, 0, { room: .55 }), lead = b.spot(.068, 0, { room: .35 }), brass = b.spot(.06, .1, { room: .3 }), old = b.spot(.085, .34, { room: .2, echo: .3 }), low = b.spot(.24, 0, { room: .05, cut: 800 }), voice = b.spot(.18, 0, { room: .6 }), wind = b.spot(1, .3, { room: .2 }), kit = b.spot(.5, 0, { room: .2, to: b.master });
      const A = [[38, [62, 66, 69]], [35, [59, 62, 66]], [31, [59, 62, 67]], [33, [57, 61, 64]], [42, [57, 61, 66]], [31, [59, 62, 67]], [33, [57, 62, 64]], [38, [57, 62, 66]]], B = [[31, [59, 62, 67]], [35, [59, 62, 66]], [42, [57, 61, 66]], [33, [57, 61, 64]], [31, [59, 62, 67]], [35, [59, 62, 66]], [40, [59, 62, 67]], [33, [57, 61, 64]]];
      b.bed(0, end, .008, 'bandpass', 700, .5, wind); [0, 8, 26].forEach(i => b.bell(at(i), 38, 1, bell, 8));
      for (let i = 0; i < 28; i++) {
        // Water over bamboo: it fills, and knocks.
        if (i % 4 === 3 && i < 12 || i === 27) { b.rimtap(at(i, 6), .5, wind); b.noise(at(i, 5), .4, .03, 'bandpass', 1500, 2, wind); }
        if (i < 8) { // alone
          tune('A', i, D, 'yo').forEach(([x, l, n]) => b.flute(at(i, x), l * e * 1.04, n, .55, flute)); const [r, c] = A[i]; if (i % 2 === 0) b.tri(at(i), e * 15, i === 0 || i === 4 ? 38 : 31, .8, low);
          if (i > 1) [[0, r + 24], [1.5, c[0]], [3, c[1]], [4, c[2]], [5.5, c[1] + 12], [7, c[0] + 12]].forEach(([x, n], j) => b.koto(at(i, x), n, j ? .32 : .5, koto)); continue;
        }
        if (i < 16) { // the drums come up from the valley
          const k = i - 8, [r, c] = B[k]; tune('B', k, D, 'yo').forEach(([x, l, n]) => { b.koto(at(i, x), n, 1, koto); b.koto(at(i, x) + .035, n - 12, .5, koto); if (k > 3) b.flute(at(i, x), l * e, n, .8, flute); }); b.bows(at(i), e * 7.7, c, .6 + k * .09, pad, { a: .8, r: .8, cut: 1500 + k * 260 }); b.tri(at(i), e * 7.4, r, .9, low);
          b.taiko(at(i), .5 + k * .05, drum); if (k > 1) b.taiko(at(i, 3), .3 + k * .03, drum, 76); if (k > 3) [5, 6].forEach(x => b.taiko(at(i, x), .35, drum, 70)); if (k === 7) for (let x = 0; x < 12; x++) b.taiko(at(i, 5 + x / 4), .22 + x * .06, drum, 66); for (let x = 0; x < 8; x++) if (k > 3) b.pulse(at(i, x), e * .4, c[x % 3] + 12, .7, old, { wave: 'p12' }); continue;
        }
        if (i < 24) { // whole
          const k = i - 16, [r, c] = A[k], next = A[(k + 1) % 8][0]; tune('A', k, D + 12, 'yo').forEach(([x, l, n]) => { b.bows(at(i, x), l * e * .96, [n, n - 12], 1.1, lead, { a: .06, r: .16, cut: 4400 }); b.brass(at(i, x), l * e * .94, [n - 12], 1, brass); b.pulse(at(i, x), l * e * .9, n, 1.1, old, { shake: 14 }); b.pulse(at(i, x), l * e * .85, under(n, c), .7, old, { wave: 'p50' }); b.koto(at(i, x), n, .8, koto); });
          b.bows(at(i), e * 7.8, c, 1.35, pad, { a: .2, r: .6, cut: 3600 }); b.choir(at(i), e * 7.6, c.map(n => n + (k > 3 ? 12 : 0)), .8, voice); b.tri(at(i), e * 3.6, r, 1, low); b.tri(at(i, 4), e * 3, r + 7, 1, low); b.tri(at(i, 7), e * .9, next + (next > r ? -1 : 1), .8, low);
          for (let x = 0; x < 16; x++) b.pulse(at(i, x / 2), e * .36, c[[0, 1, 2, 1][x % 4]] + 12 + (x % 8 > 4 ? 12 : 0), .4, old, { wave: 'p12' });
          [0, 3, 4, 6].forEach((x, j) => b.taiko(at(i, x), j ? .55 : .95, drum, j % 2 ? 74 : 60)); [2, 6].forEach(x => b.snare(at(i, x), .28, kit)); if (k % 4 === 0) b.crash(at(i), .22, kit); if (k === 7) for (let x = 0; x < 9; x++) b.koto(at(i, 4 + x * .4), D + [0, 2, 4, 7, 9, 12, 14, 16, 19][x], .7, koto); continue;
        }
        // And quiet again.
        const k = i - 24, [r, c] = [[31, [59, 62, 67]], [33, [57, 62, 64]], [38, [57, 62, 66]], [38, [57, 62, 66]]][k]; if (k < 3) b.bows(at(i), e * 7.8, c, .7 - k * .15, pad, { a: .6, r: 1.4, cut: 1700 }); b.tri(at(i), e * 7, r, .8, low); [["6 - - 5 - 3 5 -"], ["3 - 2 - 1 - 6, -"], ["1 - - - - - - -"], [". . . . . . . ."]][k].forEach(s => read(s, D, 'yo').forEach(([x, l, n]) => b.flute(at(i, x), l * e * 1.04, n, .9, flute))); [[0, c[0]], [1.5, c[1]], [3, c[2]], [5, c[1] + 12]].forEach(([x, n]) => b.koto(at(i, x), n, .5, koto));
      }
    } },

    // 12. The attack. The dojo's tune, alone, and then feet on the stairs. They march to the same tune in minor, out of step with the koto that's still trying to play it.
    attack: { bpm: 100, bars: 32, loud: -15.5, wet: .4, write(b, { at, e, end }) {
      const flute = b.spot(.2, .15, { room: .6, echo: .2 }), koto = b.spot(.5, -.35, { room: .3, echo: .18 }), drum = b.spot(.95, 0, { room: .32, to: b.master }), feet = b.spot(.5, .1, { room: .3, to: b.master }), low = b.spot(.26, 0, { room: .05, cut: 700 }), bass = b.spot(.1, 0, { room: .04, cut: 1500 }), brass = b.spot(.085, .12, { room: .3 }), horn = b.spot(.07, -.3, { room: .4 }), pad = b.spot(.05, 0, { room: .45 }), voice = b.spot(.26, 0, { room: .6 }), old = b.spot(.07, .4, { room: .15, echo: .2 }), kit = b.spot(.8, 0, { room: .16, to: b.master }), bell = b.spot(.2, -.2, { room: .6 }), wind = b.spot(1, .3, { room: .2 });
      const A = [[38, [62, 65, 69]], [34, [62, 65, 70]], [38, [62, 65, 69]], [33, [61, 64, 69]], [34, [62, 65, 70]], [31, [62, 67, 70]], [33, [61, 64, 67]], [38, [62, 65, 69]]], B = [[34, [62, 65, 70]], [36, [64, 67, 72]], [38, [62, 65, 69]], [33, [61, 64, 69]], [34, [62, 65, 70]], [36, [64, 67, 72]], [37, [64, 67, 70]], [33, [61, 64, 67]]];
      const march = (i, v) => { for (let x = 0; x < 8; x += 2) { b.noise(at(i, x), .09, v * .7, 'lowpass', 900, .7, feet); b.noise(at(i, x) + .02, .05, v * .35, 'bandpass', 2400, 1, feet); } [0, 2, 3, 4, 6, 6.5, 7, 7.5].forEach((x, j) => b.snare(at(i, x), v * [.5, .3, .22, .5, .34, .16, .24, .3][j], feet, { d: .1 })); };
      const engine = (i, r, v) => { [0, 1.5, 3, 4, 5.5, 7].forEach((x, j) => { b.tri(at(i, x), e * 1.2, r + (j === 5 ? 1 : 0), v, low); b.pulse(at(i, x), e * .9, r + 12 + (j === 5 ? 1 : 0), v, bass, { wave: 'p25' }); }); };
      b.bed(0, end, .007, 'bandpass', 600, .5, wind); [0, 28].forEach(i => b.bell(at(i), 38, 1, bell, 7)); b.bell(at(4), 37, .7, bell, 6);
      for (let i = 0; i < 32; i++) {
        if (i < 4) { // evening
          tune('A', i, D, i < 3 ? 'yo' : 'in').forEach(([x, l, n]) => { b.flute(at(i, x), l * e, n, .8, flute); b.koto(at(i, x), n - 12, .45, koto); }); b.tri(at(i), e * 7.6, i === 3 ? 37 : 38, .55, low); if (i === 3) { b.bows(at(i), e * 7.8, [50, 51], .7, pad, { a: 2, r: .4, cut: 900 }); [4, 6].forEach(x => b.taiko(at(i, x), .3, drum, 52)); } continue;
        }
        if (i < 8) { // far down the stairs
          const k = i - 4; march(i, .25 + k * .17); engine(i, 38, .3 + k * .16); b.bows(at(i), e * 7.8, k % 2 ? [50, 56, 57] : [50, 53, 57], .55 + k * .12, pad, { a: .8, r: .4, cut: 1000 + k * 450 }); b.taiko(at(i), .45 + k * .1, drum, 54); b.taiko(at(i, 4), .3 + k * .08, drum, 58); if (k % 2 === 0) [[1, 74], [2.5, 75], [5, 69]].forEach(([x, n]) => b.koto(at(i, x), n, .7, koto, { push: 1 })); if (k === 3) { b.rise(at(i, 4), e * 4, .06, wind); for (let x = 0; x < 8; x++) b.snare(at(i, 4 + x / 2), .12 + x * .06, feet); } continue;
        }
        if (i < 16) { // here they are
          const k = i - 8, [r, c] = A[k], mel = tune('A', k, D, 'minor'); march(i, .9); engine(i, r, .95); if (k === 0) b.crash(at(i), .24, kit); b.kick(at(i), .95, kit, { f: 44 }); b.kick(at(i, 4), .85, kit, { f: 44 }); [2, 6].forEach(x => b.snare(at(i, x), .5, kit)); [0, 3, 6].forEach((x, j) => b.taiko(at(i, x), .8 - j * .16, drum, 58 + j * 7));
          mel.forEach(([x, l, n]) => { b.brass(at(i, x), l * e * .86, [n - 12, n], 1.05, brass); b.brass(at(i, x), l * e * .86, [under(n, c) - 12], .8, horn); if (k > 3) b.pulse(at(i, x), l * e * .8, n + 12, .8, old, { shake: 12 }); }); b.bows(at(i), e * 7.7, c, .95, pad, { a: .1, r: .3, cut: 2600 });
          if (k % 2) [[1, 81], [1.5, 80], [2, 77], [5, 76], [5.5, 74], [7, 73]].forEach(([x, n]) => b.koto(at(i, x), n, .65, koto)); continue;
        }
        if (i < 20) { // the gate
          const k = i - 16, up = k * 2; b.shake(at(i), e * 7.8, [50 + up, 53 + up, 56 + up, 59 + up], .8 + k * .16, pad); engine(i, 38 + k, .9); march(i, .7); [0, 4].forEach(x => { b.taiko(at(i, x), 1, drum, 46); b.kick(at(i, x), .9, kit, { f: 38, d: .6 }); b.noise(at(i, x), .35, .22, 'lowpass', 500, .6, kit); }); for (let x = 0; x < 8; x++) b.brass(at(i, x), e * .4, [50 + up, 56 + up], x % 4 ? .45 : .9, horn); if (k > 1) for (let x = 0; x < 8 * (k - 1); x++) b.snare(at(i, x / (k - 1)), .14 + x * .02, kit); if (k === 3) { b.rise(at(i), e * 7.8, .1, wind); [0, 1, 2, 3].forEach(x => b.shout(at(i, 4 + x), .4 + x * .1, voice, 50 + x)); } continue;
        }
        if (i < 28) { // all of it
          const k = i - 20, [r, c] = B[k]; march(i, .8); engine(i, r, 1); if (k % 4 === 0) b.crash(at(i), .3, kit); [0, 3, 4.5].forEach((x, j) => b.kick(at(i, x), j ? .7 : 1, kit, { f: 44 })); [2, 6].forEach(x => b.snare(at(i, x), .7, kit, { d: .22 })); for (let x = 0; x < 16; x++) b.hat(at(i, x / 2), x % 4 === 2 ? .13 : .06, kit); [0, 3, 5, 6].forEach((x, j) => b.taiko(at(i, x), j ? .5 : .9, drum, 58 + j * 6));
          tune('B', k, D, 'minor').forEach(([x, l, n]) => { b.brass(at(i, x), l * e * .9, [n - 12, n], 1.15, brass); b.bows(at(i, x), l * e * .95, [n, n + 12], 1.15, pad, { a: .05, r: .12, cut: 4200 }); b.pulse(at(i, x), l * e * .85, under(n, c) + 12, .8, old, { shake: 12 }); }); b.choir(at(i), e * 7.6, [...c, r + 12], 1, voice); b.brass(at(i), e * 3.4, [r + 12, r + 19], .8, horn); b.brass(at(i, 4), e * 3.2, [r + 12, r + 19], .7, horn);
          if (k > 3) for (let x = 0; x < 16; x++) b.koto(at(i, x / 2), c[x % 3] + 12 + (x % 6 > 2 ? 12 : 0), .32, koto); continue;
        }
        // One of them is still standing. The bright tune again, over a heartbeat.
        const k = i - 28; tune('A', k + 4, D, k < 2 ? 'yo' : 'yo').forEach(([x, l, n]) => { b.flute(at(i, x), l * e, n, 1, flute); b.koto(at(i, x), n, .8, koto); b.koto(at(i, x) + .04, n - 12, .5, koto); }); b.taiko(at(i), .6, drum, 50); b.taiko(at(i, 1), .4, drum, 50); if (k < 3) { b.taiko(at(i, 4), .5, drum, 50); b.taiko(at(i, 5), .34, drum, 50); } b.tri(at(i), e * 7.6, [42, 43, 45, 38][k], .8, low); b.bows(at(i), e * 7.8, [[57, 61, 66], [59, 62, 67], [57, 61, 64], [57, 62, 66]][k], .8, pad, { a: .6, r: .8, cut: 1800 });
      }
    } }
  };

  const drawn = {};
  // Draws one piece in stereo. What still rings past the end is folded onto the start, so it goes around without a seam.
  function render(name, only) {   // only: just these places in the mix, to check one voice
    return drawn[name + (only || '')] ||= (async () => {
      const p = PIECES[name], e = 30 / p.bpm, per = p.per || 8, end = p.bars * per * e, length = Math.round(end * RATE), ctx = new OfflineAudioContext(2, length + TAIL * RATE, RATE), b = band(ctx, p.air);
      b.delay.delayTime.value = b.late.delayTime.value = e * 1.5;
      // Swing: every other sixteenth comes a little late.
      const at = (bar, x = 0) => (bar * per + x + (p.swing && Math.round(x * 2) % 2 ? p.swing : 0)) * e;
      // The notes are put in half a second before they sound. All of them at once would make the drawing crawl.
      const later = [], hand = { ...b };
      Object.entries(b).forEach(([k, f]) => { if (typeof f === 'function' && k !== 'spot' && k !== 'rnd') hand[k] = (t, ...more) => { later.push([Math.max(0, t), f, more]); }; });
      let spots = 0; hand.spot = (...q) => { const s = b.spot(...q), i = spots++; if (only && !only.includes(i)) s.disconnect(); return s; };
      p.write(hand, { at, e, end }); later.sort((x, y) => x[0] - y[0]);
      let next = 0; const put = until => { while (next < later.length && later[next][0] < until) { const [t, f, more] = later[next++]; f(t, ...more); } }; put(1);
      for (let t = .5; t < end + 2; t += .5) ctx.suspend(t).then(() => { put(t + 1); ctx.resume(); });
      const long = await ctx.startRendering(), loop = new AudioBuffer({ length, numberOfChannels: 2, sampleRate: RATE });
      for (let c = 0; c < 2; c++) { const from = long.getChannelData(c), to = loop.getChannelData(c); to.set(from.subarray(0, length)); for (let i = length; i < from.length; i++) to[i - length] += from[i]; }
      return loop;
    })().catch(error => { delete drawn[name + (only || '')]; throw error; });
  }
  return { render, PIECES, seconds: name => { const p = PIECES[name]; return p.bars * (p.per || 8) * 30 / p.bpm; } };
})();
