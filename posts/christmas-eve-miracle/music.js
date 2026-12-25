// One tune, five ways. The ballet, trap and dubstep are played live by the browser; the orchestra and
// country versions are recordings made from sampled instruments (see CREDITS.txt).
// The tune opens with Tchaikovsky's Sugar Plum Fairy (1892, public domain); the rest is new.
// SOUND.play('ballet' | 'trap' | 'dubstep' | 'orchestra' | 'country') changes the song from anywhere.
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

  // What the town sings around its tree: a new, short carol for a small choir
  carol: song(.24, ({ add, next }) => {
    const LINES = [phrase('G4 2 B4 2 D5 3 C5 1 B4 2 A4 2 G4 4 A4 2 B4 2 C5 2 E5 2 D5 6 - 2', 'G G D G Am Am G G'), phrase('G4 2 B4 2 D5 3 E5 1 D5 2 B4 2 C5 4 B4 2 D5 2 A4 2 B4 2 G4 6 - 2', 'G G G C G D G G')];
    for (const p of [LINES[0], LINES[1], LINES[0], LINES[1]]) { p.notes.forEach(([t, n, l]) => { add(t, n, 'choir', .95, l); add(t, n + 12, 'bell', .2, l); }); p.chords.forEach(([b, ...up], i) => { add(i * 4, b, 'choir', .55, 4); up.slice(0, 2).forEach(n => add(i * 4, n - 12, 'choir', .4, 4)); if (i % 2 === 0) add(i * 4, b + 24, 'bell', .15); }); next(p.size); }
  }, 'hall'),

  // The waltz speeds up and lingers, so this lists the second each bar starts on
  orchestra: { record: 'orchestra.mp3', bars: [0,1.80,3.60,5.41,7.13,8.75,10.32,11.89,13.51,15.23,17.05,18.86,20.58,22.20,23.77,25.34,26.96,28.68,30.49,32.21,33.83,35.40,36.97,38.53,40.11,41.86,43.81,46.71,48.61,50.33,51.95,53.52,55.09,56.71,58.43,60.25,62.06,63.78,65.40,66.97,68.54,70.32,72.38,74.56,76.46,78.56,80.96,84.16,86.16] },
  country: { record: 'country.mp3', step: 60 / 138 / 4 }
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
    case 'choir': { const a = hold(.2, .07, .16); for (const [fr, q, g] of [[520, 4, 1], [980, 6, .45], [2500, 8, .1]]) { const m = ac.createGain(); m.gain.value = g; m.connect(a); const l = filter('bandpass', fr, q, m); for (const k of [.996, 1.004]) { const o = osc('sawtooth', f * k, l, t + d + .3), v = ac.createOscillator(), w = ac.createGain(); v.frequency.value = 5.2; w.gain.value = f * .006; v.connect(w).connect(o.frequency); v.start(t); v.stop(t + d + .3); } } break; } // people singing 'oo'
    case 'lead': { const a = filter('lowpass', 5200, 1.5, amp(.17, t + d + .12)); a.frequency.exponentialRampToValueAtTime(1600, t + d + .1); for (const k of [.994, 1.006]) { const o = osc('sawtooth', f * k * 1.06, a, t + d + .2); o.frequency.exponentialRampToValueAtTime(f * k, t + .035); } osc('square', f, a, t + d + .2); break; }
    case 'brass': { const l = filter('lowpass', 500, 1.5, hold(.11, .012, .1)); l.frequency.linearRampToValueAtTime(3400, t + .05); l.frequency.exponentialRampToValueAtTime(1100, t + d + .05); for (const k of [.99, 1, 1.011]) osc('sawtooth', f * k, l, t + d + .15); osc('sawtooth', f / 2, l, t + d + .15); break; }
    case 'hey': { const a = amp(.5, t + .2, .012), v = ac.createGain(); v.gain.value = 1; for (const [fr, q, g] of [[620, 7, 1], [1750, 9, .8], [2600, 9, .4]]) { const m = ac.createGain(); m.gain.value = g; m.connect(a); v.connect(filter('bandpass', fr, q, m)); } for (const h of [196, 233, 247, 294]) { const o = osc('sawtooth', h * 1.12, v, t + .22); o.frequency.exponentialRampToValueAtTime(h * .86, t + .2); } hiss('bandpass', 1900, 2, .16, .12); break; }
    case 'big808': { const w = ac.createWaveShaper(); w.curve = Float32Array.from({ length: 257 }, (_, i) => Math.tanh((i / 128 - 1) * 5)); w.connect(filter('lowpass', 1300, .7, hold(.3, .004, .08))); const o = osc('sine', f * 2.6, w, t + d + .2), to = 440 * 2 ** ((x - 69) / 12); o.frequency.exponentialRampToValueAtTime(f, t + .045); if (x && x !== note) { o.frequency.setValueAtTime(f, t + d * .45); o.frequency.exponentialRampToValueAtTime(to, t + d * .85); } break; }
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
};


let ac, master, music, ticks, room, deck = null, want = 'ballet', tick = 0, tock = 0, on = true, outside = false;
const records = {}; // finished recordings, fetched the first time they are wanted
const fetchRecord = name => records[name] ||= fetch((window.FILES || {})[SONGS[name].record] || SONGS[name].record).then(r => { if (!r.ok) throw Error(r.status); return r.arrayBuffer(); }).then(b => ac.decodeAudioData(b)).catch(e => { delete records[name]; throw e; });
function load(name, record) { // fade the old song out and start the new one from the top
  const t = ac.currentTime; if (deck) { const old = deck; old.fade.gain.cancelScheduledValues(t); old.fade.gain.setValueAtTime(old.fade.gain.value, t); old.fade.gain.linearRampToValueAtTime(0, t + .3); setTimeout(() => { if (old.tape) old.tape.stop(); old.fade.disconnect(); }, 900); }
  const fade = ac.createGain(), song = SONGS[name]; fade.gain.value = 1; fade.connect(music); deck = { name, song, fade, next: 0, zero: t + .25 };
  if (record) { const o = deck.tape = ac.createBufferSource(), level = ac.createGain(); level.gain.value = 1.2; o.buffer = record; o.loop = true; o.connect(level).connect(fade); o.start(deck.zero); } else deck.bus = BUS[song.bus](ac, fade);
}
async function change(name) { // the old song keeps playing until the new one is ready
  try { const record = SONGS[name].record ? await fetchRecord(name) : null; if (want === name && deck.name !== name) load(name, record); }
  catch { if (want === name) want = deck.name; }
}
const recordings = {}, recording = file => recordings[file] ||= fetch((window.FILES || {})[file] || file).then(r => { if (!r.ok) throw Error(r.status); return r.arrayBuffer(); }).then(b => ac.decodeAudioData(b)).catch(e => { delete recordings[file]; throw e; });
let duck = null, fuzz = null, wind = null, quiet = false;
const SOUND = window.SOUND = {
  SONGS, BUS, voice,
  start() { // browsers only allow sound after a tap
    if (!on) return; if (!ac) { const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return; try { navigator.audioSession.type = 'playback'; } catch {} /* an iPhone on silent still plays it */ ac = new AC(); const squash = ac.createDynamicsCompressor(); squash.threshold.value = -14; squash.ratio.value = 5; squash.connect(ac.destination); master = ac.createGain(); master.connect(squash); music = ac.createGain(); music.gain.value = .5; ticks = ac.createGain(); ticks.gain.value = outside ? 0 : .25; duck = ac.createGain(); music.connect(duck); duck.connect(master); ticks.connect(master); room = { in: hall(ac, music) }; tick = Math.ceil(ac.currentTime + .2); if (SONGS[want].record) { load('ballet'); change(want); } else load(want); setInterval(SOUND.fill, 100); }
    if (ac.state !== 'running') ac.resume();
  },
  // A recorded voice, with the music turned down under it. began: it is loaded and on its way, time: how many seconds of it have been heard
  ready(file) { if (ac) recording(file).catch(() => {}); },
  speak(file) {
    if (!on || !ac) return null; const me = { began: false, failed: false, at: 0, node: null, off: false, get time() { return ac.currentTime - me.at - (ac.outputLatency || 0); }, stop() { if (me.off) return; me.off = true; duck.gain.setTargetAtTime(1, ac.currentTime, .15); if (me.node) me.node.stop(); } };
    recording(file).then(buffer => { if (me.off) return; const s = me.node = ac.createBufferSource(); s.buffer = buffer; s.connect(master); me.at = ac.currentTime + .3; s.start(me.at); s.onended = () => { if (!me.off) duck.gain.setTargetAtTime(1, ac.currentTime, .3); }; me.began = true; duck.gain.setTargetAtTime(.35, ac.currentTime, .1); }).catch(() => { me.failed = true; }); return me;
  },
  play(name) { if (!SONGS[name] || name === want) return Promise.resolve(); want = name; if (!ac) return Promise.resolve(); SOUND.fx('dial'); return change(name); },
  get playing() { return want; },
  get spinning() { return quiet ? null : deck && deck.name; }, // what is actually coming out
  get count() { // how many beats into the song we are; a waltz counts in bars
    if (!ac || !on || !deck || quiet) return 0; const { song: s, tape, zero } = deck; let t = ac.currentTime - zero; if (t < 0) { if (!deck.looped) return 0; t += s.length * s.step; } if (tape) t %= tape.buffer.duration;
    if (!s.bars) return t / s.step / 4; const i = Math.max(0, s.bars.filter(b => b <= t).length - 1), next = s.bars[i + 1] || Infinity; return i + (t - s.bars[i]) / (next - s.bars[i]);
  },
  get beat() { const c = SOUND.count; return c ? 1 - c % 1 : 0; }, // 1 on each beat, falling to 0
  fill() {
    if (ac.state !== 'running') return; const now = ac.currentTime, ahead = now + .4, { song: s, bus } = deck;
    while (!deck.tape) { const [w, n, k, v, l, x] = s.score[deck.next], t = deck.zero + w * s.step; if (t > ahead) break; if (t >= now - .02) voice(ac, bus, Math.max(t, now), n, k, v, l, s.step, x); if (++deck.next === s.score.length) { deck.next = 0; deck.looped = true; deck.zero += s.length * s.step; } }
    while (tick < ahead) { const o = ac.createOscillator(), a = ac.createGain(); o.type = 'square'; o.frequency.value = tock++ % 2 ? 1150 : 1500; a.gain.setValueAtTime(.35, tick); a.gain.exponentialRampToValueAtTime(.0001, tick + .035); o.connect(a).connect(ticks); if (tick > now) { o.start(tick); o.stop(tick + .05); } tick++; }
  },
  // The radio's own knobs: how loud, and how much hiss there is between two stations (0 to 1)
  loud: 1, hiss: 0,
  radio(loud, hiss) {
    SOUND.loud = loud; SOUND.hiss = hiss; if (!ac) return; const t = ac.currentTime; music.gain.setTargetAtTime(.5 * loud * (1 - hiss), t, .04);
    if (!fuzz && hiss) { const o = ac.createBufferSource(), f = ac.createBiquadFilter(); fuzz = ac.createGain(); fuzz.gain.value = 0; o.buffer = noise(ac); o.loop = true; f.type = 'bandpass'; f.frequency.value = 2600; f.Q.value = .4; o.connect(f).connect(fuzz).connect(master); o.start(); }
    if (fuzz) fuzz.gain.setTargetAtTime(on ? .16 * loud * hiss : 0, t, .04);
  },
  asleep(yes) { if (!ac) return; music.gain.setTargetAtTime((yes ? .12 : .5) * SOUND.loud, ac.currentTime, .25); ticks.gain.setTargetAtTime(yes ? .9 : .25, ac.currentTime, .25); }, // in bed, the clock gets loud
  hush(yes) { // for praying: the music and the clock die away and there is only a little wind outside
    quiet = yes; if (!ac) return; const t = ac.currentTime; music.gain.setTargetAtTime(yes ? 0 : .5 * SOUND.loud, t, yes ? .7 : 1.1); ticks.gain.setTargetAtTime(yes ? 0 : .25, t, .5);
    if (!wind) { wind = ac.createGain(); wind.gain.value = 0; wind.connect(master); for (const [f0, sway, every, g] of [[260, 110, 9, 1], [620, 240, 14, .34]]) { const o = ac.createBufferSource(), f = ac.createBiquadFilter(), a = ac.createGain(), slow = ac.createOscillator(), much = ac.createGain(), swell = ac.createGain(); o.buffer = noise(ac); o.loop = true; o.playbackRate.value = .8 + f0 / 3000; f.type = 'bandpass'; f.Q.value = 1.6; f.frequency.value = f0; a.gain.value = g * .6; slow.frequency.value = 1 / every; much.gain.value = sway; swell.gain.value = g * .35; slow.connect(much).connect(f.frequency); slow.connect(swell).connect(a.gain); o.connect(f).connect(a).connect(wind); o.start(); slow.start(); } }
    wind.gain.setTargetAtTime(yes ? .22 : 0, t, yes ? 1.2 : .8);
  },
  outdoors(yes) { outside = yes; if (ac) ticks.gain.setTargetAtTime(yes ? 0 : .25, ac.currentTime, .4); },
  fx(kind) { // small one-off noises
    if (!ac || !on) return; const t = ac.currentTime, air = (dur, from, to, g) => { const o = ac.createBufferSource(), f = ac.createBiquadFilter(), a = ac.createGain(); o.buffer = noise(ac); o.loop = true; f.type = 'bandpass'; f.Q.value = 1.2; f.frequency.setValueAtTime(from, t); f.frequency.exponentialRampToValueAtTime(to, t + dur); a.gain.setValueAtTime(0, t); a.gain.linearRampToValueAtTime(g, t + dur * .3); a.gain.linearRampToValueAtTime(0, t + dur); o.connect(f).connect(a).connect(master); o.start(t); o.stop(t + dur); };
    if (kind === 'whoosh') air(.7, 500, 1800, .35); if (kind === 'gust') air(3.2, 250, 900, .5); if (kind === 'flap') { air(.15, 500, 300, .5); air(.4, 900, 400, .3); } if (kind === 'sniff') air(.24, 1300, 3600, .2); if (kind === 'swipe') air(.16, 1400, 700, .16); if (kind === 'pop') air(.18, 300, 1500, .6); if (kind === 'tear') { air(.9, 2200, 5200, .3); air(1.4, 3000, 1800, .2); } if (kind === 'dial') { air(.35, 900, 3800, .35); air(.2, 3000, 700, .25); }
    const tone = (type, f0, f1, dur, g, at = 0) => { const o = ac.createOscillator(), a = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t + at); o.frequency.exponentialRampToValueAtTime(f1, t + at + dur); a.gain.setValueAtTime(0, t + at); a.gain.linearRampToValueAtTime(g, t + at + .006); a.gain.exponentialRampToValueAtTime(.0001, t + at + dur); o.connect(a).connect(master); o.start(t + at); o.stop(t + at + dur + .02); };
    if (kind === 'dong') { tone('sine', 196, 195, 2.6, .4); tone('sine', 392, 391, 1.7, .16); tone('sine', 587, 585, 1.1, .1); tone('triangle', 98, 98, 2.8, .25); }
    if (kind === 'chime') [[0, 76], [.28, 72], [.56, 74], [.84, 67]].forEach(([w, n]) => { voice(ac, room, t + w, n, 'bell', .9); tone('sine', 440 * 2 ** ((n - 69 - 12) / 12), 440 * 2 ** ((n - 69 - 12) / 12), .9, .12, w); });
    if (kind === 'smash') { air(.12, 1200, 5000, 1.2); air(1.1, 5200, 7000, .5); air(.6, 300, 120, 1); for (let i = 0; i < 16; i++) tone('sine', 2200 + Math.random() * 3800, 2100 + Math.random() * 3000, .12 + Math.random() * .2, .07, .05 + Math.random() * .9); }
    if (kind === 'rumble') { air(2.6, 90, 260, 1.4); tone('sawtooth', 48, 85, 2.4, .12); } if (kind === 'thud') { tone('sine', 150, 45, .22, .5); air(.1, 400, 150, .35); }
    if (kind === 'shoot') { tone('square', 320, 70, .16, .16); air(.18, 900, 250, .7); } if (kind === 'twang') { tone('triangle', 240, 520, .1, .25); tone('triangle', 520, 360, .22, .18, .08); } if (kind === 'wrong') { tone('square', 220, 200, .14, .1); tone('square', 165, 150, .24, .1, .15); }
    if (kind === 'bark') { tone('sawtooth', 520, 230, .11, .2); air(.1, 1100, 600, .5); tone('sawtooth', 560, 240, .1, .16, .17); } if (kind === 'zap') { tone('sawtooth', 200, 1700, .5, .1); tone('sine', 1800, 300, .5, .14, .4); } if (kind === 'click') { tone('square', 900, 700, .05, .1); tone('sine', 300, 200, .09, .2); }
    if (kind === 'grind') { air(.13, 5200, 3600 + Math.random() * 1600, .22); tone('square', 1500 + Math.random() * 500, 1300, .05, .02); } if (kind === 'clank') { tone('square', 1250, 1180, .16, .07); tone('triangle', 2350, 2280, .3, .14); air(.08, 3000, 1500, .4); }
    if (kind === 'squeak') { tone('sine', 620, 1500, .09, .22); tone('sine', 1500, 880, .16, .2, .09); } if (kind === 'hiss') air(1.3, 5200, 7600, .16); if (kind === 'clink') { tone('sine', 2640, 2630, .35, .12); tone('sine', 3950, 3940, .22, .07, .02); }
    if (kind === 'creak') { tone('sawtooth', 190, 130, .16, .07); tone('sawtooth', 260, 170, .12, .05, .05); air(.09, 1800, 900, .5); } if (kind === 'crack') { air(.05, 2600, 1400, 1.3); air(.09, 900, 400, .9); tone('square', 420, 120, .07, .16); } if (kind === 'munch') for (const w of [0, .16, .34]) { tone('triangle', 230, 110, .07, .22, w); tone('square', 900, 420, .03, .05, w); }
    if (kind === 'pray') [60, 67, 72, 76, 79].forEach((n, i) => { const f = 440 * 2 ** ((n - 69) / 12); tone('sine', f, f, 4.4 - i * .4, .09, i * .45); tone('sine', f * 2.003, f * 2.003, 3 - i * .3, .03, i * .45); }); if (kind === 'buzz') for (const w of [0, .2]) { tone('square', 92, 88, .13, .1, w); tone('sine', 184, 178, .13, .16, w); }
    if (kind.startsWith('talk')) { const f = +kind.slice(4) * (.9 + Math.random() * .25); tone('triangle', f, f * .88, .11, .1); tone('sawtooth', f * 2, f * 1.7, .08, .025); }
    if (kind === 'gulp') { tone('sine', 420, 190, .1, .3); tone('sine', 240, 520, .08, .18, .11); } if (kind === 'launch') { air(.9, 700, 3800, 1.1); air(.5, 220, 90, 1.2); tone('sawtooth', 160, 60, .4, .2); } if (kind === 'boom') { tone('sine', 92, 30, 1.5, .7); tone('triangle', 60, 34, 1.9, .3); air(1.6, 420, 90, 1.5); air(.25, 2600, 600, .8); }
    if (kind === 'growl') { for (let i = 0; i < 9; i++) tone('sawtooth', 96 - i * 2 + (i % 2) * 14, 74, .07, .16, i * .062); air(.55, 260, 170, .4); } if (kind === 'woof') { tone('sawtooth', 270, 105, .2, .26); tone('triangle', 180, 80, .22, .25); air(.14, 700, 300, .5); }
    if (kind === 'sad') [[0, 294, .34], [.4, 277, .34], [.8, 262, .34], [1.2, 247, 1.3]].forEach(([w, f, l]) => { tone('sawtooth', f, f * .97, l, .13, w); tone('triangle', f / 2, f / 2 * .96, l, .2, w); });
    if (kind === 'cork') { air(.05, 2400, 900, 1.6); tone('sine', 420, 80, .14, .5); air(1.9, 4200, 7200, .3); }
    if (kind === 'secret') [60, 64, 67, 72, 76, 79, 84, 88, 91, 96].forEach((n, i) => voice(ac, room, t + i * .07, n, 'bell', 1));
    if (kind === 'jingle') [76, 79, 83, 88, 91].forEach((n, i) => voice(ac, room, t + i * .06, n, 'bell', .8));
  },
  toggle() { on = !on; if (on) SOUND.start(); else if (ac) ac.suspend(); return on; },
  get on() { return on; }, get context() { return ac; }
};
document.addEventListener('visibilitychange', () => { if (ac && on) document.hidden ? ac.suspend() : ac.resume(); });
for (const e of ['pointerup', 'click', 'keydown']) addEventListener(e, () => SOUND.start(), true);
})();
