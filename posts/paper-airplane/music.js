// Ballet music and the clock's tick, played live by the browser. No recordings.
// The A tune opens with Tchaikovsky's Sugar Plum Fairy (1892, public domain); the rest is new.
(() => {
const BEAT = .15; // one sixteenth note, in seconds
const midi = n => { const [, l, s, o] = n.match(/([A-G])(#?)(\d)/); return 12 * (+o + 1) + 'C D EF G A B'.indexOf(l) + (s ? 1 : 0); };
const CHORDS = { Em: ['E3', 'G4 B4 E5'], 'Em/D': ['D3', 'G4 B4 E5'], 'A/C#': ['C#3', 'G4 A4 E5'], 'Am/C': ['C3', 'A4 C5 E5'], B7: ['B2', 'F#4 A4 D#5'], Am: ['A2', 'A4 C5 E5'], G: ['G2', 'G4 B4 D5'], D: ['D3', 'F#4 A4 D5'], C: ['C3', 'G4 C5 E5'] };
const A1 = ['G5 1 E5 1 G5 2 F#5 2 D#5 2 E5 2 D5 1 D5 1 D5 2 C#5 1 C#5 1 C#5 2 C5 1 C5 1 C5 2 B4 1 E5 1 C5 1 E5 1 B4 2 - 4', 'Em Em Em/D A/C# Am/C Am/C B7 B7'];
const A2 = ['G5 1 E5 1 G5 2 F#5 2 D#5 2 E5 2 B5 1 B5 1 B5 2 A5 1 A5 1 A5 2 G5 1 G5 1 G5 2 F#5 1 G5 1 F#5 1 D#5 1 E5 2 - 4', 'Em Em Em B7 Am Em B7 Em'];
const B = ['D5 4 G5 4 B5 6 A5 2 G5 4 E5 4 D5 8 E5 4 G5 4 C6 6 B5 2 A5 4 F#5 4 B5 8', 'G G G D C C G G C C Am Am D D B7 B7'];
const score = []; let at = 0;
const chords = (list, soft) => list.split(' ').forEach((c, i) => { const [b, up] = CHORDS[c]; score.push([at + i * 4, midi(b), 'pluck', soft ? .5 : .8]); up.split(' ').forEach(n => score.push([at + i * 4 + 2, midi(n), 'pluck', soft ? .2 : .3])); if (soft) up.split(' ').forEach((n, j) => score.push([at + i * 4 + j + .5, midi(n) + 12, 'bell', .13])); });
const part = ([tune, harmony], voice) => { chords(harmony, voice === 'string'); const q = tune.split(' '); let t = at; for (let i = 0; i < q.length; i += 2) { if (q[i] !== '-') score.push([t, midi(q[i]), voice, voice === 'bell' ? .75 : .8, +q[i + 1]]); t += +q[i + 1]; } at = t; };
const low = () => ['B3', 'A3', 'G3', 'F#3'].forEach((n, i) => score.push([at - 4 + i, midi(n), 'reed', .35, 1])); // the low answer after each phrase
chords('Em Em Em Em'); at += 16; for (const p of [A1, A2, A1, A2]) { part(p, 'bell'); if (p === A1) low(); } part(B, 'string'); part(A1, 'bell'); low(); part(A2, 'bell'); part(B, 'string');
score.sort((a, b) => a[0] - b[0]); const LENGTH = at;

function voice(ac, out, t, note, kind, vel, len = 2) {
  const f = 440 * 2 ** ((note - 69) / 12), osc = (type, k, g, dur, attack = .004) => { const o = ac.createOscillator(), a = ac.createGain(); o.type = type; o.frequency.value = f * k; a.gain.setValueAtTime(0, t); a.gain.linearRampToValueAtTime(g * vel, t + attack); a.gain.exponentialRampToValueAtTime(.0001, t + dur); o.connect(a).connect(out); o.start(t); o.stop(t + dur + .05); };
  if (kind === 'bell') { osc('sine', 1, .3, 1.3); osc('sine', 2, .14, .8); osc('sine', 4, .07, .4); osc('sine', 7.1, .02, .12); }
  else if (kind === 'pluck') { osc('triangle', 1, .28, .32); osc('sine', 2, .06, .15); }
  else { const o = ac.createOscillator(), l = ac.createBiquadFilter(), a = ac.createGain(), d = len * BEAT; o.type = kind === 'reed' ? 'square' : 'sawtooth'; o.frequency.value = f; l.type = 'lowpass'; l.frequency.value = kind === 'reed' ? 700 : 1500; const up = kind === 'reed' ? .02 : .12; a.gain.setValueAtTime(0, t); a.gain.linearRampToValueAtTime(.16 * vel, t + up); a.gain.setValueAtTime(.16 * vel, t + Math.max(up, d - .05)); a.gain.linearRampToValueAtTime(0, t + d + .12); o.connect(l).connect(a).connect(out); o.start(t); o.stop(t + d + .2); }
}
function hall(ac, out) { // a small theatre's echo
  const dry = ac.createGain(), wet = ac.createGain(), c = ac.createConvolver(), n = ac.sampleRate * 1.8 | 0, b = ac.createBuffer(2, n, ac.sampleRate);
  for (let ch = 0; ch < 2; ch++) { const d = b.getChannelData(ch); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 3; }
  c.buffer = b; wet.gain.value = .35; dry.connect(out); dry.connect(c).connect(wet).connect(out); return dry;
}
let ac, master, music, ticks, next = 0, bar0 = 0, tick = 0, tock = 0, on = true, outside = false;
const SOUND = window.SOUND = {
  score, LENGTH, BEAT, voice, hall,
  start() { // browsers only allow sound after a tap
    if (!on) return; if (!ac) { const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return; ac = new AC(); master = ac.createGain(); master.connect(ac.destination); music = ac.createGain(); music.gain.value = .5; ticks = ac.createGain(); ticks.gain.value = outside ? 0 : .25; music.connect(master); ticks.connect(master); SOUND.room = hall(ac, music); bar0 = ac.currentTime + .2; tick = Math.ceil(ac.currentTime + .2); setInterval(SOUND.fill, 100); }
    if (ac.state !== 'running') ac.resume();
  },
  fill() {
    if (ac.state !== 'running') return; const ahead = ac.currentTime + .4;
    for (;;) { const [s, n, k, v, l] = score[next], t = bar0 + s * BEAT; if (t > ahead) break; if (t >= ac.currentTime - .02) voice(ac, SOUND.room, Math.max(t, ac.currentTime), n, k, v, l); if (++next === score.length) { next = 0; bar0 += LENGTH * BEAT; } }
    while (tick < ahead) { const o = ac.createOscillator(), a = ac.createGain(); o.type = 'square'; o.frequency.value = tock++ % 2 ? 1150 : 1500; a.gain.setValueAtTime(.35, tick); a.gain.exponentialRampToValueAtTime(.0001, tick + .035); o.connect(a).connect(ticks); if (tick > ac.currentTime) { o.start(tick); o.stop(tick + .05); } tick++; }
  },
  asleep(yes) { if (!ac) return; music.gain.setTargetAtTime(yes ? .12 : .5, ac.currentTime, .25); ticks.gain.setTargetAtTime(yes ? .9 : .25, ac.currentTime, .25); }, // in bed, the clock gets loud
  outdoors(yes) { outside = yes; if (ac) ticks.gain.setTargetAtTime(yes ? 0 : .25, ac.currentTime, .4); },
  fx(kind) { // small one-off noises
    if (!ac || !on) return; const t = ac.currentTime, air = (dur, from, to, g) => { const n = ac.sampleRate * dur | 0, b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; const o = ac.createBufferSource(), f = ac.createBiquadFilter(), a = ac.createGain(); o.buffer = b; f.type = 'bandpass'; f.Q.value = 1.2; f.frequency.setValueAtTime(from, t); f.frequency.exponentialRampToValueAtTime(to, t + dur); a.gain.setValueAtTime(0, t); a.gain.linearRampToValueAtTime(g, t + dur * .3); a.gain.linearRampToValueAtTime(0, t + dur); o.connect(f).connect(a).connect(master); o.start(t); };
    if (kind === 'whoosh') air(.7, 500, 1800, .35); if (kind === 'gust') air(3.2, 250, 900, .5); if (kind === 'flap') { air(.15, 500, 300, .5); air(.4, 900, 400, .3); } if (kind === 'pop') air(.18, 300, 1500, .6); if (kind === 'tear') { air(.9, 2200, 5200, .3); air(1.4, 3000, 1800, .2); }
    if (kind === 'jingle') [76, 79, 83, 88, 91].forEach((n, i) => voice(ac, SOUND.room, t + i * .06, n, 'bell', .8));
  },
  toggle() { on = !on; if (on) SOUND.start(); else if (ac) ac.suspend(); return on; },
  get on() { return on; }, get context() { return ac; }
};
document.addEventListener('visibilitychange', () => { if (ac && on) document.hidden ? ac.suspend() : ac.resume(); });
for (const e of ['pointerup', 'click', 'keydown']) addEventListener(e, () => SOUND.start(), true);
})();
