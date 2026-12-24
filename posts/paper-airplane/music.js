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

  violin: song(.18, ({ add, next }) => { // one player, close up, over a plucked cello
    const part = (p, low, double) => { p.notes.forEach(([t, n, l]) => { add(t, n - low, 'violin', 1, l); if (double && l > 1) add(t, n - low - ([0, 2, 7].includes(n % 12) ? 8 : 9), 'violin', .35, l); }); p.chords.forEach((c, i) => { add(i * 4, c[0], 'pluck', .75); if (i % 2) add(i * 4 + 2, c[1] - 12, 'pluck', .35); }); next(p.size); };
    part(A1, 0); part(A2, 0, true); part(B, 0); part(A1, 12); part(A2, 0, true); part(B, 0, true);
  }, 'hall'),

  trap: song(60 / 140 / 4, ({ add, next }) => {
    const part = (p, k, drums) => {
      const size = p.size * k, root = t => p.chords[Math.min(p.chords.length - 1, t / (4 * k) | 0)]; p.notes.forEach(([t, n, l]) => { add(t * k, n, 'bell', 1.5, l); add(t * k + 3, n, 'bell', .35, l); if (l >= 2) add(t * k, n - 12, 'bell', .6, l); });
      for (let t = 0; t < size; t += 16) { root(t).slice(1).forEach(n => add(t, n - 12, 'pad', .5, 15)); if (!drums) continue; const bar = t / 16;
        for (const [s, l] of bar % 2 ? [[0, 5], [6, 3], [11, 4]] : [[0, 7], [10, 5]]) { add(t + s, root(t + s)[0] - 12, 'sub808', 1, l); add(t + s, 0, 'kick', .9); } add(t + 8, 0, 'clap', .9); if (bar % 4 === 3) add(t + 15, 0, 'clap', .4);
        for (let s = 0; s < 16; s += 2) if (!(bar % 2 && s >= 12) && !(bar % 4 === 2 && s >= 4 && s < 8)) add(t + s, 0, 'hat', s % 4 ? .35 : .55); if (bar % 2) for (let i = 0; i < 8; i++) add(t + 12 + i / 2, 0, 'hat', .25 + i * .05); if (bar % 4 === 2) for (let i = 0; i < 6; i++) add(t + 4 + i * 2 / 3, 0, 'hat', .4); if (bar % 4 === 1) add(t + 6, 0, 'openhat', .35); }
      next(size); };
    part(A1, 2, false); part(A1, 2, true); part(A2, 2, true); part(B, 1, true); part(A1, 2, true); part(A2, 2, true);
  }, 'club'),

  dubstep: song(60 / 140 / 4, ({ add, next }) => {
    const build = (p, k) => { p.notes.forEach(([t, n, l]) => add(t * k, n, 'bell', .75, l)); for (let t = 0; t < 64; t += 16) p.chords[Math.min(p.chords.length - 1, t / (4 * k) | 0)].slice(1).forEach(n => add(t, n - 12, 'pad', .6, 15)); add(0, 0, 'riser', .5, 62); for (let t = 32; t < 48; t += 4) add(t, 0, 'clap', .3); for (let t = 48; t < 56; t += 2) add(t, 0, 'clap', .4); for (let t = 56; t < 62; t++) add(t, 0, 'clap', .3 + (t - 56) * .07); next(64); };
    const WOB = [[2, 4], [6, 3], [2, 8], [3, 6], [4, 2], [8, 4], [3, 3], [1, 12]]; // growls per half bar
    const drop = (p, turn) => { p.notes.forEach(([t, n, l]) => { add(t * 2, n, 'saws', .55, Math.min(l * 1.5, 3)); }); p.chords.forEach((c, i) => { const [a, b] = WOB[(i + turn * 3) % 8], r = c[0] - 12; add(i * 8, r, 'wobble', 1, 4.8, a); add(i * 8 + 5, i % 2 ? r + 12 : r, 'wobble', .9, 2.8, b); });
      for (let t = 0; t < 64; t += 16) { add(t, 0, 'kick', 1.1); add(t + 8, 0, 'clap', 1.1); add(t + 8, 0, 'snare', .9); add(t + (t % 32 ? 6 : 11), 0, 'kick', .9); for (let s = 2; s < 16; s += 4) add(t + s, 0, 'hat', .4); } add(0, 0, 'crash', .5); next(64); };
    build(A1, 2); drop(A1, 0); drop(A2, 1); build(B, 1); drop(A2, 2); drop(A1, 3);
  }, 'club'),

  screwed: song(.27, ({ add, next }) => { // slowed right down, dropped in pitch, and cut up so moments repeat
    const DOWN = 5, CUTS = [[0, 8], [6, 2], [6, 2], [8, 6], [12, 2], [12, 2], [12, 4], [14, 2]]; // slices of every 16 sixteenths
    for (const p of [A1, A2, B]) { for (let base = 0; base < p.size; base += 16) { let t = 0; for (const [from, len] of CUTS) {
      p.notes.filter(([a]) => a >= base + from && a < base + from + len).forEach(([a, n, l]) => { const s = t + a - base - from; add(s, n - DOWN, 'bell', .8, l); add(s, n - DOWN - 12, 'reed', .3, Math.min(l, 4)); });
      for (let s = 0; s < len; s += 4) { const c = p.chords[(base + from + s) / 4 | 0]; add(t + s, c[0] - DOWN, 'sub808', .5, Math.min(4, len - s)); if (len > 2) c.slice(1).forEach(n => add(t + s, n - DOWN - 12, 'pad', .5, 4)); } t += len; }
      for (let s = 0; s < 28; s += 8) { add(s, 0, 'kick', .8); if (s + 4 < 28) add(s + 4, 0, 'clap', .6); add(s + 6, 0, 'hat', .3); } add(24.5, 0, 'tapestop', 1, 3.5); next(28); } }
  }, 'syrup')
};

let noiseBuffer; const noise = ac => { if (!noiseBuffer || noiseBuffer.sampleRate !== ac.sampleRate) { noiseBuffer = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate); const d = noiseBuffer.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; } return noiseBuffer; };
// Plays one event into a song's bus. bus = { in, bend }: bend is an optional shared pitch wobble
function voice(ac, bus, t, note, kind, vel, len = 2, step = .15, x = 0) {
  const out = bus.in || bus, f = 440 * 2 ** ((note - 69) / 12), d = Math.max(.06, len * step);
  const osc = (type, freq, dest, end) => { const o = ac.createOscillator(); o.type = type; o.frequency.setValueAtTime(freq, t); if (bus.bend) bus.bend.connect(o.detune); o.connect(dest); o.start(t); o.stop(end); return o; };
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
    case 'violin': { // a bowed string: bright saw, a wooden body, and vibrato that arrives late
      const a = hold(.2, d > .3 ? .07 : .025, .1), body = ac.createGain(); body.gain.value = 1; let tone = body; for (const [fr, g, q] of [[480, 6, 2], [1050, 4, 2], [2900, 7, 1.5]]) { const p = ac.createBiquadFilter(); p.type = 'peaking'; p.frequency.value = fr; p.gain.value = g; p.Q.value = q; tone.connect(p); tone = p; } tone.connect(filter('lowpass', 5200, .7, a));
      const o = osc('sawtooth', f, body, t + d + .2); o.frequency.setValueAtTime(f * .965, t); o.frequency.exponentialRampToValueAtTime(f, t + .055); body.gain.value = .75; if (d > .25) { const v = ac.createOscillator(), g = ac.createGain(); v.frequency.value = 5.7; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(f * .011, t + Math.min(.45, d)); v.connect(g).connect(o.frequency); v.start(t); v.stop(t + d + .2); }
      hiss('bandpass', 3400, 1, .035, Math.min(.12, d)); break; }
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
    case 'tapestop': if (bus.brake) { const b = bus.brake.offset; b.setValueAtTime(0, t); b.linearRampToValueAtTime(-1900, t + d * .92); b.setValueAtTime(0, t + d); } break;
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
  syrup: (ac, out) => { // everything through a tape machine that is not feeling well
    const stop = [], lfo = (hz, depth) => { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = hz; g.gain.value = depth; o.connect(g); o.start(); stop.push(o); return g; };
    const bend = ac.createGain(), brake = ac.createConstantSource(); brake.offset.value = 0; brake.connect(bend); brake.start(); stop.push(brake); lfo(.23, 38).connect(bend); lfo(.71, 16).connect(bend);
    const input = ac.createGain(), warm = ac.createBiquadFilter(), sweep = lfo(.09, 700), swirl = ac.createDelay(.1), depth = lfo(.35, .006), echo = ac.createDelay(1.5), feed = ac.createGain(), eg = ac.createGain(), room = hall(ac, out, .55, 2.6), sg = ac.createGain();
    warm.type = 'lowpass'; warm.frequency.value = 1700; warm.Q.value = 2; sweep.connect(warm.frequency); swirl.delayTime.value = .018; depth.connect(swirl.delayTime); echo.delayTime.value = .81; feed.gain.value = .46; eg.gain.value = .4; sg.gain.value = .7; input.gain.value = .5;
    input.connect(warm); warm.connect(room); warm.connect(swirl).connect(sg).connect(room); warm.connect(echo); echo.connect(feed).connect(echo); echo.connect(eg).connect(room);
    const n = ac.sampleRate * 3, b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (Math.random() - .5) * .012 + (Math.random() < .00012 ? (Math.random() - .5) * 1.1 : 0); const crackle = ac.createBufferSource(), cg = ac.createGain(); crackle.buffer = b; crackle.loop = true; cg.gain.value = .22; crackle.connect(cg).connect(out); crackle.start(); stop.push(crackle);
    return { in: input, bend, brake, stop };
  }
};

let ac, master, music, ticks, room, deck = null, want = 'ballet', tick = 0, tock = 0, on = true, outside = false;
function load(name) { // fade the old song out and start the new one from the top
  const t = ac.currentTime; if (deck) { const old = deck; old.fade.gain.cancelScheduledValues(t); old.fade.gain.setValueAtTime(old.fade.gain.value, t); old.fade.gain.linearRampToValueAtTime(0, t + .3); setTimeout(() => { (old.bus.stop || []).forEach(o => o.stop()); old.fade.disconnect(); }, 900); }
  const fade = ac.createGain(); fade.gain.value = 1; fade.connect(music); deck = { name, song: SONGS[name], fade, bus: BUS[SONGS[name].bus](ac, fade), next: 0, zero: t + .25 };
}
const SOUND = window.SOUND = {
  SONGS, BUS, voice,
  start() { // browsers only allow sound after a tap
    if (!on) return; if (!ac) { const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return; ac = new AC(); const squash = ac.createDynamicsCompressor(); squash.threshold.value = -14; squash.ratio.value = 5; squash.connect(ac.destination); master = ac.createGain(); master.connect(squash); music = ac.createGain(); music.gain.value = .5; ticks = ac.createGain(); ticks.gain.value = outside ? 0 : .25; music.connect(master); ticks.connect(master); room = { in: hall(ac, music) }; tick = Math.ceil(ac.currentTime + .2); load(want); setInterval(SOUND.fill, 100); }
    if (ac.state !== 'running') ac.resume();
  },
  play(name) { if (!SONGS[name] || name === want) return; want = name; if (ac) { SOUND.fx('dial'); load(name); } },
  get playing() { return want; },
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
