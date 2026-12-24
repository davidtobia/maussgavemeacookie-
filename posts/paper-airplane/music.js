// One tune, five ways, played live by the browser. No recordings.
// The tune opens with Tchaikovsky's Sugar Plum Fairy (1892, public domain); the rest is new.
// SOUND.play('ballet' | 'trap' | 'dubstep' | 'violin' | 'screwed') changes the song from anywhere.
(() => {
const midi = n => { const [, l, s, o] = n.match(/([A-G])(#?)(\d)/); return 12 * (+o + 1) + 'C D EF G A B'.indexOf(l) + (s ? 1 : 0); };
const CHORDS = Object.fromEntries(Object.entries({ Em: 'E3 G4 B4 E5', 'Em/D': 'D3 G4 B4 E5', 'A/C#': 'C#3 G4 A4 E5', 'Am/C': 'C3 A4 C5 E5', B7: 'B2 F#4 A4 D#5', Am: 'A2 A4 C5 E5', G: 'G2 G4 B4 D5', D: 'D3 F#4 A4 D5', C: 'C3 G4 C5 E5' }).map(([k, v]) => [k, v.split(' ').map(midi)]));
// Each phrase is a tune (note, length in sixteenths) and a chord for every four sixteenths
const phrase = (tune, chords) => { const q = tune.split(' '), notes = []; let t = 0; for (let i = 0; i < q.length; i += 2) { if (q[i] !== '-') notes.push([t, midi(q[i]), +q[i + 1]]); t += +q[i + 1]; } return { notes, chords: chords.split(' ').map(c => CHORDS[c]), size: t }; };
const A1 = phrase('G5 1 E5 1 G5 2 F#5 2 D#5 2 E5 2 D5 1 D5 1 D5 2 C#5 1 C#5 1 C#5 2 C5 1 C5 1 C5 2 B4 1 E5 1 C5 1 E5 1 B4 2 - 4', 'Em Em Em/D A/C# Am/C Am/C B7 B7');
const A2 = phrase('G5 1 E5 1 G5 2 F#5 2 D#5 2 E5 2 B5 1 B5 1 B5 2 A5 1 A5 1 A5 2 G5 1 G5 1 G5 2 F#5 1 G5 1 F#5 1 D#5 1 E5 2 - 4', 'Em Em Em B7 Am Em B7 Em');
const B = phrase('D5 4 G5 4 B5 6 A5 2 G5 4 E5 4 D5 8 E5 4 G5 4 C6 6 B5 2 A5 4 F#5 4 B5 8', 'G G G D C C G G C C Am Am D D B7 B7');

// A song is a list of [when, note, instrument, loudness, length, extra], measured in steps
const song = (step, write, bus) => { const score = []; let at = 0; write({ add: (t, ...e) => score.push([at + t, ...e]), next: n => at += n }); return { step, score: score.sort((a, b) => a[0] - b[0]), length: at, bus }; };
const SONGS = {
  ballet: song(.15, ({ add, next }) => {
    const chords = (list, soft) => list.forEach(([b, ...up], i) => { add(i * 4, b, 'pluck', soft ? .5 : .8); up.forEach((n, j) => { add(i * 4 + 2, n, 'pluck', soft ? .2 : .3); if (soft) add(i * 4 + j + .5, n + 12, 'bell', .13); }); });
    const part = (p, voice) => { chords(p.chords, voice === 'string'); p.notes.forEach(([t, n, l]) => add(t, n, voice, voice === 'bell' ? .75 : .8, l)); if (p === A1) ['B3', 'A3', 'G3', 'F#3'].forEach((n, i) => add(28 + i, midi(n), 'reed', .35, 1)); next(p.size); };
    chords(Array(4).fill(CHORDS.Em)); next(16); for (const p of [A1, A2, A1, A2]) part(p, 'bell'); part(B, 'string'); part(A1, 'bell'); part(A2, 'bell'); part(B, 'string');
  }, 'hall'),

  violin: song(.29, ({ add, next }) => { // a string quartet and a harp at a ball: slow, swooning, and not remotely subtle
    const SIXTH = n => n - ([0, 2, 7].includes(n % 12) ? 8 : 9), sweep = (t, key, len, down) => { const run = []; for (let o = 52; o <= 88; o += 12) for (const i of [0, 3, 7, 10]) run.push(o + i + key); if (down) run.reverse(); run.forEach((n, i) => add(t + (i / run.length) ** .8 * len, n, 'harp', .35 + .3 * i / run.length, 1)); };
    const part = (p, key, { full = false, storm = false } = {}) => {
      let last = null; p.notes.forEach(([t, n, l]) => { n += key; const long = l >= 4, x = { from: last && Math.abs(last - n) > 1 ? last : n - 1, slide: long ? .22 : .1, swell: long, trill: l >= 6 && storm }; add(t, n, 'bow', 1, l * 1.04, x); if (full) add(t, SIXTH(n), 'bow', .5, l * 1.04, { ...x, from: SIXTH(n) - 1, trill: false }); if (storm) add(t, n - 12, 'bow', .5, l * 1.04, { from: n - 13, slide: .1, swell: long }); last = n; });
      p.chords.forEach(([b, ...up], i) => { const t = i * 4; add(t, b - 12 + key, 'bow', storm ? .95 : .7, 4.1, { from: b - 12 + key, swell: true, low: true }); [b, ...up].forEach((n, j) => add(t + j * (full ? .5 : 1), n + key, 'harp', .5, 1)); if (full) for (let q = 0; q < 4; q++) up.slice(0, 2).forEach(n => add(t + q, n - 12 + key, 'bow', q ? .26 : .42, .55, { short: true })); if (storm) { up.forEach(n => add(t, n - 12 + key, 'bow', .22, 4, { shiver: true })); add(t, 40 + key, 'timpani', i % 2 ? .5 : .9); } });
      next(p.size); };
    const gasp = (key, up) => { for (let i = 0; i < 14; i++) add(i * .25, 47 + key, 'timpani', .12 + i * .05); add(0, 83 + key, 'bow', .8, 3.6, { from: 71 + key, slide: .5, swell: true, trill: true }); sweep(1, key, 2.6); next(up ? 5.5 : 6); }; // a trill, a harp, and everyone holds their breath
    sweep(0, 0, 3); next(4.5); part(A1, 0); part(A2, 0, { full: true }); part(B, 0, { full: true }); gasp(0, true); part(A1, 1, { full: true, storm: true }); part(A2, 1, { full: true, storm: true }); add(0, 53, 'bow', .8, 6, { from: 53, swell: true, low: true }); [65, 68, 72, 77, 89].forEach((n, i) => add(i * .15, n, 'bow', i > 3 ? .7 : .4, 6, { from: n - 2, slide: .3, swell: true, trill: i === 3 })); sweep(1, 1, 3.5, true); add(0, 41, 'timpani', 1); next(9);
  }, 'ballroom'),

  trap: song(60 / 140 / 4, ({ add, next }) => {
    const rise = p => { p.notes.forEach(([t, n, l]) => { add(t * 2, n, 'bell', 1.1, l); add(t * 2 + 3, n + 12, 'bell', .25, l); }); for (let t = 0; t < 64; t += 16) { p.chords[t / 8].slice(1).forEach(n => add(t, n - 12, 'pad', .7, 15)); add(t, p.chords[t / 8][0] - 12, 'sub808', .5, 12); add(t + 4, 0, 'hey', .35); add(t + 12, 0, 'hey', .35); }
      add(0, 0, 'riser', .5, 60); for (let t = 32; t < 48; t += 4) add(t, 0, 'clap', .35); for (let t = 48; t < 56; t += 2) add(t, 0, 'clap', .45); for (let t = 56; t < 60; t += .5) add(t, 0, 'clap', .3 + (t - 56) * .08); [62, 63].forEach(t => add(t, 0, 'hey', .9)); next(64); };
    const BASS = [[0, 2.6], [3, 2.6], [6, 3.6], [10, 1.8], [12, 1.8], [14, 2]], drop = (p, busy) => {
      p.notes.forEach(([t, n, l]) => { add(t * 2, n, 'lead', .9, Math.min(3, l * 1.6)); if (busy) add(t * 2, n + 12, 'bell', .7, l); }); add(0, 0, 'crash', .7);
      for (let bar = 0; bar < 4; bar++) { const t = bar * 16; BASS.forEach(([s, l], i) => { if (bar % 2 && i === 4) return; const r = p.chords[(t + s) / 8 | 0][0] - 12; add(t + s, r, 'big808', 1, l, i === 5 ? r + 12 : i === 2 ? r - 5 : r); if (i !== 4) add(t + s, 0, 'kick', 1.05); });
        for (const st of [0, 3, 6]) p.chords[(t + st) / 8 | 0].slice(1).forEach(n => add(t + st, n - 12, 'brass', .8, st === 6 ? 3 : 1.6)); add(t + 8, 0, 'clap', 1.25); add(t + 8, 0, 'snare', .8); add(t + 4, 0, 'hey', .8); add(t + 12, 0, 'hey', .8);
        for (let s = 0; s < 16; s++) if (!(s >= 12 && bar % 2) && !(bar === 2 && s >= 4 && s < 8)) add(t + s, 0, 'hat', s % 4 === 2 ? .7 : .35); if (bar % 2) for (let i = 0; i < 12; i++) add(t + 12 + i / 3, 0, 'hat', .2 + i * .05); if (bar === 2) for (let i = 0; i < 6; i++) add(t + 4 + i * 2 / 3, 0, 'hat', .6); add(t + 14, 0, 'openhat', .6); }
      if (busy) for (let i = 0; i < 8; i++) add(60 + i / 2, 0, 'snare', .3 + i * .07); next(64); };
    rise(A1); drop(A1); drop(A2, true); rise(A2); drop(A2); drop(A1, true);
  }, 'club'),

  dubstep: song(60 / 140 / 4, ({ add, next }) => {
    const build = (p, k) => { p.notes.forEach(([t, n, l]) => add(t * k, n, 'bell', .75, l)); for (let t = 0; t < 64; t += 16) p.chords[Math.min(p.chords.length - 1, t / (4 * k) | 0)].slice(1).forEach(n => add(t, n - 12, 'pad', .6, 15)); add(0, 0, 'riser', .5, 62); for (let t = 32; t < 48; t += 4) add(t, 0, 'clap', .3); for (let t = 48; t < 56; t += 2) add(t, 0, 'clap', .4); for (let t = 56; t < 62; t++) add(t, 0, 'clap', .3 + (t - 56) * .07); next(64); };
    const WOB = [[2, 4], [6, 3], [2, 8], [3, 6], [4, 2], [8, 4], [3, 3], [1, 12]]; // growls per half bar
    const drop = (p, turn) => { p.notes.forEach(([t, n, l]) => { add(t * 2, n, 'saws', .55, Math.min(l * 1.5, 3)); }); p.chords.forEach((c, i) => { const [a, b] = WOB[(i + turn * 3) % 8], r = c[0] - 12; add(i * 8, r, 'wobble', 1, 4.8, a); add(i * 8 + 5, i % 2 ? r + 12 : r, 'wobble', .9, 2.8, b); });
      for (let t = 0; t < 64; t += 16) { add(t, 0, 'kick', 1.1); add(t + 8, 0, 'clap', 1.1); add(t + 8, 0, 'snare', .9); add(t + (t % 32 ? 6 : 11), 0, 'kick', .9); for (let s = 2; s < 16; s += 4) add(t + s, 0, 'hat', .4); } add(0, 0, 'crash', .5); next(64); };
    build(A1, 2); drop(A1, 0); drop(A2, 1); build(B, 1); drop(A2, 2); drop(A1, 3);
  }, 'club'),

  // The finished record that gets screwed: music box and strings over a slow Houston beat
  slab: song(.15, ({ add, next }) => { for (const p of [A1, A2, B]) {
    p.notes.forEach(([t, n, l]) => { add(t, n, 'bell', 1.5, l); add(t, n - 12, 'bell', .8, l); if (l > 1) add(t, n, 'string', .45, l); }); p.chords.forEach(([b, ...up], i) => up.forEach(n => add(i * 4, n - 12, 'pad', .9, 4)));
    for (let t = 0; t < p.size; t += 16) { const r = s => p.chords[(t + s) / 4 | 0][0] - 5 - 7; for (const [s, l] of [[0, 5], [7, 2.5], [10, 5]]) { add(t + s, r(s), 'big808', .8, l, r(s)); add(t + s, 0, 'kick', 1); } for (const s of [4, 12]) { add(t + s, 0, 'clap', 1); add(t + s, 0, 'snare', .4); } for (let s = 0; s < 16; s += 2) add(t + s + (s % 4 ? .35 : 0), 0, 'hat', s % 4 ? .4 : .6); add(t + 14.3, 0, 'openhat', .3); } next(p.size); } }, 'club'),
  screwed: song(.15 / .7, ({ add, next }) => { // that record at 70% speed, cut on the beat the way a DJ doubles it with two copies
    const CUTS = { play: [[0, 16]], echo: [[0, 8], [6, 2], [6, 2], [12, 4]], again: [[0, 4], [0, 4], [8, 8]], stutter: [[0, 12], [12, 1], [12, 1], [12, 1], [12, 1]], back: [[0, 6], [4, 2], [4, 2], [4, 2], [12, 4]], stop: [[0, 12], [12, 4, 'stop']] };
    ['play', 'echo', 'play', 'again', 'play', 'stutter', 'back', 'stop', 'play', 'again', 'echo', 'play', 'stutter', 'play', 'back', 'stop'].forEach((cut, bar) => { let t = 0; for (const [from, len, how] of CUTS[cut]) { add(t, bar % 8 * 16 + from, 'clip', 1, len, how); t += len; } if (cut !== 'play' && cut !== 'stop') add(12, bar % 8 * 16 + 12, 'clip', .3, 4, 'throw'); next(16); });
  }, 'syrup')
};

let noiseBuffer; const noise = ac => { if (!noiseBuffer || noiseBuffer.sampleRate !== ac.sampleRate) { noiseBuffer = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate); const d = noiseBuffer.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; } return noiseBuffer; };
// Plays one event into a song's bus
function voice(ac, bus, t, note, kind, vel, len = 2, step = .15, x = 0) {
  const out = bus.in || bus, f = 440 * 2 ** ((note - 69) / 12), d = Math.max(.06, len * step);
  const osc = (type, freq, dest, end) => { const o = ac.createOscillator(); o.type = type; o.frequency.setValueAtTime(freq, t); o.connect(dest); o.start(t); o.stop(end); return o; };
  const amp = (g, end, attack = .004) => { const a = ac.createGain(); a.gain.setValueAtTime(0, t); a.gain.linearRampToValueAtTime(g * vel, t + attack); a.gain.exponentialRampToValueAtTime(.0001, end); a.connect(out); return a; };
  const hold = (g, attack, release) => { const a = ac.createGain(), up = Math.min(attack, d * .5); a.gain.setValueAtTime(0, t); a.gain.linearRampToValueAtTime(g * vel, t + up); a.gain.setValueAtTime(g * vel, t + Math.max(up, d - release * .5)); a.gain.linearRampToValueAtTime(0, t + d + release * .5); a.connect(out); return a; };
  const filter = (type, freq, q, dest) => { const l = ac.createBiquadFilter(); l.type = type; l.frequency.setValueAtTime(freq, t); l.Q.value = q; l.connect(dest); return l; };
  const hiss = (type, freq, q, g, dur) => { const o = ac.createBufferSource(); o.buffer = noise(ac); o.loop = true; o.connect(filter(type, freq, q, amp(g, t + dur, .001))); o.start(t, Math.random()); o.stop(t + dur + .02); };
  const ring = (k, g, dur) => osc('sine', f * k, amp(g, t + dur), t + dur + .05);
  switch (kind) {
    case 'bell': ring(1, .3, 1.3); ring(2, .14, .8); ring(4, .07, .4); ring(7.1, .02, .12); break;
    case 'pluck': osc('triangle', f, amp(.28, t + .32), t + .4); ring(2, .06, .15); break;
    case 'reed': osc('square', f, filter('lowpass', 700, 1, hold(.16, .02, .12)), t + d + .2); break;
    case 'string': osc('sawtooth', f, filter('lowpass', 1500, 1, hold(.16, .12, .12)), t + d + .2); break;
    case 'pad': { const a = filter('lowpass', 900, .5, hold(.07, .3, .5)); osc('sawtooth', f * .997, a, t + d + .6); osc('sawtooth', f * 1.004, a, t + d + .6); break; }
    case 'bow': { // strings: sliding into notes, swelling, with wide late vibrato
      x = x || {}; const end = t + d + .3, a = ac.createGain(), g = .17 * vel, up = x.short ? .015 : x.swell ? Math.min(.35, d * .4) : Math.min(.07, d * .4); a.gain.setValueAtTime(0, t); a.gain.linearRampToValueAtTime(x.swell ? g * .5 : g, t + Math.min(.06, up)); if (x.swell) { a.gain.linearRampToValueAtTime(g * 1.2, t + d * .6); a.gain.linearRampToValueAtTime(g * .75, t + d); } else a.gain.linearRampToValueAtTime(g * (x.short ? .3 : .85), t + d); a.gain.linearRampToValueAtTime(0, t + d + (x.short ? .08 : .16)); a.connect(out);
      let tone = filter('lowpass', x.low ? 1700 : 4600, .6, a); for (const [fr, db, q] of x.low ? [[230, 5, 1.5], [600, 3, 2]] : [[290, 4, 2], [520, 5, 2], [1150, -4, 1.5], [2700, 6, 1.4]]) { const p = filter('peaking', fr, q, tone); p.gain.value = db; tone = p; } if (x.shiver) { const s = ac.createGain(), v = ac.createOscillator(), m = ac.createGain(); s.gain.value = .55; m.gain.value = .45; v.type = 'triangle'; v.frequency.value = 12.5; v.connect(m).connect(s.gain); s.connect(tone); v.start(t); v.stop(end); tone = s; }
      const vib = ac.createGain(); vib.gain.setValueAtTime(0, t); if (d > .22 && !x.short) { const v = ac.createOscillator(); v.frequency.setValueAtTime(5, t); v.frequency.linearRampToValueAtTime(6.1, t + d); vib.gain.linearRampToValueAtTime(x.low ? 14 : 30, t + Math.min(.6, d * .7)); v.connect(vib); v.start(t); v.stop(end); } if (x.trill) { const v = ac.createOscillator(), m = ac.createGain(); v.type = 'square'; v.frequency.setValueAtTime(6, t); v.frequency.linearRampToValueAtTime(10, t + d); m.gain.setValueAtTime(0, t); m.gain.setValueAtTime(100, t + d * .25); v.connect(m); v.start(t); v.stop(end); x = { ...x, shake: m }; }
      for (const k of x.short || x.shiver ? [1] : [.9975, 1.003]) { const o = osc('sawtooth', f * k, tone, end); vib.connect(o.detune); if (x.shake) x.shake.connect(o.detune); if (x.from !== undefined && x.from !== note) { o.frequency.setValueAtTime(f * k * 2 ** ((x.from - note) / 12), t); o.frequency.exponentialRampToValueAtTime(f * k, t + (x.slide || .06)); } }
      if (!x.shiver) hiss('bandpass', 3000, 1, .02, Math.min(.1, d)); break; }
    case 'harp': osc('triangle', f, amp(.2, t + 1.5), t + 1.6); ring(2, .08, .7); ring(3, .03, .25); break;
    case 'timpani': { const o = osc('sine', f * 1.25, amp(.6, t + 1.1), t + 1.2); o.frequency.exponentialRampToValueAtTime(f, t + .06); ring(1.5, .15, .5); hiss('lowpass', 400, .7, .2, .06); break; }
    case 'lead': { const a = filter('lowpass', 5200, 1.5, amp(.17, t + d + .12)); a.frequency.exponentialRampToValueAtTime(1600, t + d + .1); for (const k of [.994, 1.006]) { const o = osc('sawtooth', f * k * 1.06, a, t + d + .2); o.frequency.exponentialRampToValueAtTime(f * k, t + .035); } osc('square', f, a, t + d + .2); break; }
    case 'brass': { const l = filter('lowpass', 500, 1.5, hold(.11, .012, .1)); l.frequency.linearRampToValueAtTime(3400, t + .05); l.frequency.exponentialRampToValueAtTime(1100, t + d + .05); for (const k of [.99, 1, 1.011]) osc('sawtooth', f * k, l, t + d + .15); osc('sawtooth', f / 2, l, t + d + .15); break; }
    case 'hey': { const a = amp(.5, t + .2, .012), v = ac.createGain(); v.gain.value = 1; for (const [fr, q, g] of [[620, 7, 1], [1750, 9, .8], [2600, 9, .4]]) { const m = ac.createGain(); m.gain.value = g; m.connect(a); v.connect(filter('bandpass', fr, q, m)); } for (const h of [196, 233, 247, 294]) { const o = osc('sawtooth', h * 1.12, v, t + .22); o.frequency.exponentialRampToValueAtTime(h * .86, t + .2); } hiss('bandpass', 1900, 2, .16, .12); break; }
    case 'big808': { const w = ac.createWaveShaper(); w.curve = Float32Array.from({ length: 257 }, (_, i) => Math.tanh((i / 128 - 1) * 5)); w.connect(filter('lowpass', 1300, .7, hold(.3, .004, .08))); const o = osc('sine', f * 2.6, w, t + d + .2), to = 440 * 2 ** ((x - 69) / 12); o.frequency.exponentialRampToValueAtTime(f, t + .045); if (x && x !== note) { o.frequency.setValueAtTime(f, t + d * .45); o.frequency.exponentialRampToValueAtTime(to, t + d * .85); } break; }
    case 'clip': { if (!SOUND.tape) break; const o = ac.createBufferSource(), a = ac.createGain(), throwing = x === 'throw'; o.buffer = SOUND.tape; o.playbackRate.setValueAtTime(.7, t); if (bus.bend) bus.bend.connect(o.playbackRate); if (x === 'stop') { o.playbackRate.setValueAtTime(.7, t + d * .15); o.playbackRate.linearRampToValueAtTime(.03, t + d * .95); }
      a.gain.setValueAtTime(0, t); a.gain.linearRampToValueAtTime(vel, t + .006); a.gain.setValueAtTime(vel, t + d - .008); a.gain.linearRampToValueAtTime(0, t + d); o.connect(a).connect(throwing ? bus.echo : out); o.start(t, .05 + note * .15); o.stop(t + d + .02); break; }
    case 'sub808': { const w = ac.createWaveShaper(); w.curve = Float32Array.from({ length: 257 }, (_, i) => Math.tanh((i / 128 - 1) * 2.6)); w.connect(hold(.33, .005, .16)); const o = osc('sine', f * 2.2, w, t + d + .3); o.frequency.exponentialRampToValueAtTime(f, t + .05); break; }
    case 'kick': { const o = osc('sine', 165, amp(.75, t + .24, .002), t + .3); o.frequency.exponentialRampToValueAtTime(46, t + .11); hiss('highpass', 2500, .7, .12, .012); break; }
    case 'clap': hiss('bandpass', 1700, .9, .5, .19); hiss('highpass', 4200, .7, .14, .11); break;
    case 'snare': { const o = osc('triangle', 260, amp(.45, t + .16, .002), t + .2); o.frequency.exponentialRampToValueAtTime(170, t + .08); hiss('highpass', 1800, .7, .3, .24); break; }
    case 'hat': hiss('highpass', 7200, .7, .6, .05); break;
    case 'openhat': hiss('highpass', 7200, .7, .2, .28); break;
    case 'crash': hiss('highpass', 4200, .5, .3, 1.9); break;
    case 'riser': { const a = ac.createGain(); a.gain.setValueAtTime(.001, t); a.gain.exponentialRampToValueAtTime(.22 * vel, t + d); a.gain.linearRampToValueAtTime(0, t + d + .03); a.connect(out); const l = filter('bandpass', 300, 1.5, a); l.frequency.exponentialRampToValueAtTime(7000, t + d); const o = ac.createBufferSource(); o.buffer = noise(ac); o.loop = true; o.connect(l); o.start(t); o.stop(t + d + .05); break; }
    case 'saws': { const a = filter('lowpass', 3600, 1, amp(.2, t + d + .18)); for (const k of [.992, 1, 1.008]) osc('sawtooth', f * k, a, t + d + .2); osc('square', f / 2, a, t + d + .2); break; }
    case 'wobble': { const a = hold(.3, .008, .03), w = ac.createWaveShaper(); w.curve = Float32Array.from({ length: 257 }, (_, i) => Math.tanh((i / 128 - 1) * 3)); w.connect(a); const l = filter('lowpass', 950, 9, w), g = ac.createGain(); g.gain.value = .4; g.connect(l); osc('sawtooth', f * .995, g, t + d + .1); osc('sawtooth', f * 2.01, g, t + d + .1); osc('square', f, g, t + d + .1);
      const v = ac.createOscillator(), m = ac.createGain(); v.type = 'sine'; v.frequency.value = x / (8 * step); m.gain.value = 850; v.connect(m).connect(l.frequency); v.start(t); v.stop(t + d + .1); break; }
  }
}
function hall(ac, out, wetness = .35, size = 1.8) {
  const dry = ac.createGain(), wet = ac.createGain(), c = ac.createConvolver(), n = ac.sampleRate * size | 0, b = ac.createBuffer(2, n, ac.sampleRate);
  for (let ch = 0; ch < 2; ch++) { const d = b.getChannelData(ch); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 3; }
  c.buffer = b; wet.gain.value = wetness; dry.connect(out); dry.connect(c).connect(wet).connect(out); return dry;
}
const BUS = {
  hall: (ac, out) => ({ in: hall(ac, out) }),
  club: (ac, out) => { const g = ac.createGain(); g.gain.value = .62; g.connect(out); return { in: hall(ac, g, .1, .9) }; },
  ballroom: (ac, out) => { const g = ac.createGain(); g.gain.value = 1; g.connect(out); return { in: hall(ac, g, .6, 2.8) }; },
  syrup: (ac, out) => { // a slow tape: a little warm, a little wobbly, with a swirl and long echoes
    const stop = [], lfo = (hz, depth) => { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = hz; g.gain.value = depth; o.connect(g); o.start(); stop.push(o); return g; };
    const bend = ac.createGain(); lfo(.19, .009).connect(bend); lfo(.6, .003).connect(bend); const input = ac.createGain(), warm = ac.createBiquadFilter(), swirl = ac.createDelay(.1), sg = ac.createGain(), echo = ac.createDelay(2), feed = ac.createGain(), dull = ac.createBiquadFilter(), end = ac.createGain();
    end.gain.value = .7; end.connect(out); warm.type = 'lowpass'; warm.frequency.value = 4200; lfo(.07, 1500).connect(warm.frequency); swirl.delayTime.value = .006; lfo(.13, .0035).connect(swirl.delayTime); sg.gain.value = .6; echo.delayTime.value = 4 * .15 / .7; feed.gain.value = .5; dull.type = 'lowpass'; dull.frequency.value = 1600;
    input.connect(warm).connect(end); warm.connect(swirl).connect(sg).connect(end); echo.connect(dull).connect(feed).connect(echo); dull.connect(end); return { in: input, bend, echo, stop };
  }
};

// Plays a whole song into memory, so it can be slowed down and cut like a record
function press(name, rate = 32000) { const S = SONGS[name], AC = window.OfflineAudioContext || window.webkitOfflineAudioContext, off = new AC(1, rate * (S.length * S.step + .6) | 0, rate), bus = BUS[S.bus](off, off.destination); S.score.forEach(([w, n, k, v, l, x]) => voice(off, bus, w * S.step + .05, n, k, v, l, S.step, x)); return off.startRendering(); }

let ac, master, music, ticks, room, deck = null, want = 'ballet', tick = 0, tock = 0, on = true, outside = false;
function load(name) { // fade the old song out and start the new one from the top
  const t = ac.currentTime; if (deck) { const old = deck; old.fade.gain.cancelScheduledValues(t); old.fade.gain.setValueAtTime(old.fade.gain.value, t); old.fade.gain.linearRampToValueAtTime(0, t + .3); setTimeout(() => { (old.bus.stop || []).forEach(o => o.stop()); old.fade.disconnect(); }, 900); }
  const fade = ac.createGain(); fade.gain.value = 1; fade.connect(music); deck = { name, song: SONGS[name], fade, bus: BUS[SONGS[name].bus](ac, fade), next: 0, zero: t + .25 };
}
const SOUND = window.SOUND = {
  SONGS, BUS, voice, press,
  start() { // browsers only allow sound after a tap
    if (!on) return; if (!ac) { const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return; ac = new AC(); const squash = ac.createDynamicsCompressor(); squash.threshold.value = -14; squash.ratio.value = 5; squash.connect(ac.destination); master = ac.createGain(); master.connect(squash); music = ac.createGain(); music.gain.value = .5; ticks = ac.createGain(); ticks.gain.value = outside ? 0 : .25; music.connect(master); ticks.connect(master); room = { in: hall(ac, music) }; tick = Math.ceil(ac.currentTime + .2); if (want === 'screwed') { load('ballet'); SOUND.ready(want).then(() => want === 'screwed' && load(want)); } else load(want); setInterval(SOUND.fill, 100); }
    if (ac.state !== 'running') ac.resume();
  },
  play(name) { if (!SONGS[name] || name === want) return; want = name; if (ac) { SOUND.fx('dial'); SOUND.ready(name).then(() => { if (want === name && deck.name !== name) load(name); }); } },
  async ready(name) { if (name === 'screwed' && !SOUND.tape) SOUND.tape = await (SOUND.pressing ||= press('slab')); }, // cutting the record takes a moment, once
  get playing() { return want; },
  get spinning() { return deck && deck.name; }, // what is actually coming out
  get beat() { if (!ac || !on || !deck) return 0; const s = (ac.currentTime - deck.zero) / deck.song.step / 4; return s < 0 ? 0 : 1 - s % 1; }, // 1 on each beat, falling to 0
  fill() {
    if (ac.state !== 'running') return; const now = ac.currentTime, ahead = now + .4, { song: s, bus } = deck;
    for (;;) { const [w, n, k, v, l, x] = s.score[deck.next], t = deck.zero + w * s.step; if (t > ahead) break; if (t >= now - .02) voice(ac, bus, Math.max(t, now), n, k, v, l, s.step, x); if (++deck.next === s.score.length) { deck.next = 0; deck.zero += s.length * s.step; } }
    while (tick < ahead) { const o = ac.createOscillator(), a = ac.createGain(); o.type = 'square'; o.frequency.value = tock++ % 2 ? 1150 : 1500; a.gain.setValueAtTime(.35, tick); a.gain.exponentialRampToValueAtTime(.0001, tick + .035); o.connect(a).connect(ticks); if (tick > now) { o.start(tick); o.stop(tick + .05); } tick++; }
  },
  asleep(yes) { if (!ac) return; music.gain.setTargetAtTime(yes ? .12 : .5, ac.currentTime, .25); ticks.gain.setTargetAtTime(yes ? .9 : .25, ac.currentTime, .25); }, // in bed, the clock gets loud
  outdoors(yes) { outside = yes; if (ac) ticks.gain.setTargetAtTime(yes ? 0 : .25, ac.currentTime, .4); },
  fx(kind) { // small one-off noises
    if (!ac || !on) return; const t = ac.currentTime, air = (dur, from, to, g) => { const o = ac.createBufferSource(), f = ac.createBiquadFilter(), a = ac.createGain(); o.buffer = noise(ac); o.loop = true; f.type = 'bandpass'; f.Q.value = 1.2; f.frequency.setValueAtTime(from, t); f.frequency.exponentialRampToValueAtTime(to, t + dur); a.gain.setValueAtTime(0, t); a.gain.linearRampToValueAtTime(g, t + dur * .3); a.gain.linearRampToValueAtTime(0, t + dur); o.connect(f).connect(a).connect(master); o.start(t); o.stop(t + dur); };
    if (kind === 'whoosh') air(.7, 500, 1800, .35); if (kind === 'gust') air(3.2, 250, 900, .5); if (kind === 'flap') { air(.15, 500, 300, .5); air(.4, 900, 400, .3); } if (kind === 'pop') air(.18, 300, 1500, .6); if (kind === 'tear') { air(.9, 2200, 5200, .3); air(1.4, 3000, 1800, .2); } if (kind === 'dial') { air(.35, 900, 3800, .35); air(.2, 3000, 700, .25); }
    if (kind === 'jingle') [76, 79, 83, 88, 91].forEach((n, i) => voice(ac, room, t + i * .06, n, 'bell', .8));
  },
  toggle() { on = !on; if (on) SOUND.start(); else if (ac) ac.suspend(); return on; },
  get on() { return on; }, get context() { return ac; }
};
document.addEventListener('visibilitychange', () => { if (ac && on) document.hidden ? ac.suspend() : ac.resume(); });
for (const e of ['pointerup', 'click', 'keydown']) addEventListener(e, () => SOUND.start(), true);
})();
