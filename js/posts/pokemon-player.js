/* Plays the music. Like PokemonSound, this lives in play.html, and the pages inside use that one. */
const PokemonPlayer = PokemonOuter?.pokemonPlayer || (() => {
  let ctx = null, now = null, turn = 0, wanted = null, hushed = false;
  // Everything goes through here. In the opening it first sounds like the DS's own little speakers.
  let low, high, out;
  function wake() {
    const live = PokemonSound.wake();
    if (ctx !== live) {
      ctx = live;
      low = ctx.createBiquadFilter();
      high = ctx.createBiquadFilter();
      low.type = 'highpass';
      low.frequency.value = 10;
      high.type = 'lowpass';
      high.frequency.value = 20000;
      out = low;
      low.connect(high).connect(ctx.destination);
    }
    return { ctx, out };
  }
  function small() {
    low.frequency.value = 480;
    high.frequency.value = 3600;
  }
  function grow(wait, long) {
    const t = ctx.currentTime + wait;
    [[low, 480, 10], [high, 3600, 20000]].forEach(([f, from, to]) => { f.frequency.setValueAtTime(from, t); f.frequency.exponentialRampToValueAtTime(to, t + long); });
  }
  function full() {
    if (!ctx) return;
    [[low, 10], [high, 20000]].forEach(([f, to]) => { f.frequency.cancelScheduledValues(0); f.frequency.value = to; });
  }
  function stop(slow) {
    if (!now) return;
    const { source, gain } = now, long = slow ? .4 : .08;
    now = null;
    gain.gain.cancelScheduledValues(ctx.currentTime);
    gain.gain.setTargetAtTime(0, ctx.currentTime, long);
    source.stop(ctx.currentTime + long * 6);
  }
  // The files hold a little extra at each end, so looping between these points has no seam whatever the decoder adds.
  const EDGE = .15, SECONDS = { theme: 28 * 4 * 60 / 144, rap: 16 * 4 * 60 / 100, chip: 16 * 4 * 60 / 112, trap: 24 * 4 * 60 / 140, dub: 24 * 4 * 60 / 140 };
  // The story's score: bars, eighths in a bar, and speed.
  Object.entries({ home: 20 * 8 * 30 / 62, commute: 24 * 8 * 30 / 94, office: 24 * 8 * 30 / 104, interview: 32 * 7 * 30 / 138, battle: 36 * 8 * 30 / 176, choice: 12 * 8 * 30 / 58, escape: 28 * 8 * 30 / 90, chase: 40 * 8 * 30 / 152, sky: 36 * 8 * 30 / 144, away: 18 * 8 * 30 / 76, dojo: 28 * 8 * 30 / 74, attack: 32 * 8 * 30 / 100 }).forEach(([k, s]) => { SECONDS['story-' + k] = s; });
  const LOUD = { theme: .64, rap: .7, chip: .55, trap: .55, dub: .55 }, story = style => style.startsWith('story-'), loud = style => LOUD[style] || .75;
  const loaded = {};
  const load = style => loaded[style] ||= fetch(`music/${style}.mp3?v=1`)
    .then(r => { if (!r.ok) throw new Error('no music'); return r.arrayBuffer(); })
    .then(bytes => new Promise((done, fail) => ctx.decodeAudioData(bytes, done, fail)))
    .catch(error => { delete loaded[style]; throw error; });
  // Must begin inside a tap: phones don't allow sound before one.
  async function play(style) {
    wanted = style;
    if (now?.style === style) return wake();
    const mine = ++turn;
    wake();
    const buffer = await load(style);
    if (mine !== turn) return;
    // Parts of the story run into each other. A whole song in memory is big, so only the one playing is kept.
    const soft = story(style) || !!now && story(now.style);
    Object.keys(loaded).forEach(k => { if (k !== style && story(k)) delete loaded[k]; });
    muffle(false);
    stop(soft);
    const source = ctx.createBufferSource(), gain = ctx.createGain();
    source.buffer = buffer;
    source.loop = true;
    source.loopStart = EDGE;
    source.loopEnd = EDGE + SECONDS[style];
    gain.gain.setValueAtTime(0, ctx.currentTime);
    gain.gain.linearRampToValueAtTime(hushed ? 0 : loud(style), ctx.currentTime + (soft ? .9 : .3));
    source.connect(gain).connect(out);
    source.start(0, EDGE);
    now = { style, source, gain };
  }
  // A short run of notes over the music when a set is finished.
  function fanfare() {
    if (!now || hushed || ctx.state !== 'running') return;
    const t = ctx.currentTime + .03, level = now.gain.gain, key = now.style === 'theme' ? 466.16 / 392 : 349.23 / 392;   // to match the music
    level.setTargetAtTime(.16, t, .05);
    level.setTargetAtTime(loud(now.style), t + 1.5, .4);
    [[0, 392], [.11, 494], [.22, 587], [.33, 784], [.55, 659], [.66, 784], [.77, 988], [.77, 784], [.77, 587]].forEach(([at, pitch], i) => {
      const o = ctx.createOscillator(), g = ctx.createGain(), long = i > 5 ? .8 : .14;
      o.type = 'square';
      o.frequency.value = pitch * key;
      g.gain.setValueAtTime(i > 5 ? .07 : .12, t + at);
      g.gain.exponentialRampToValueAtTime(.001, t + at + long);
      o.connect(g).connect(ctx.destination);
      o.start(t + at);
      o.stop(t + at + long);
    });
  }
  // Other music is playing, like in the club: this goes silent, and comes back afterwards where it would have been.
  function hush(on) {
    hushed = on;
    if (now) now.gain.gain.setTargetAtTime(on ? 0 : loud(now.style), ctx.currentTime, .15);
  }
  // As if heard through a door, while hiding.
  function muffle(on) { if (ctx) { high.frequency.cancelScheduledValues(0); high.frequency.setTargetAtTime(on ? 420 : 20000, ctx.currentTime, on ? .08 : .12); } }
  function off() { turn++; wanted = null; stop(); PokemonSound.rest(); }
  // It got stuck and was replaced: start again.
  PokemonSound.lost(() => { ctx = now = null; if (wanted) play(wanted).catch(() => {}); });
  return window.pokemonPlayer = { wake, play, off, hush, small, grow, full, muffle, fanfare, fetch: style => fetch(`music/${style}.mp3?v=1`).catch(() => {}), get playing() { return now?.style || null; }, get wanted() { return wanted; }, get volume() { return now ? now.gain.gain.value : 0; } };
})();
