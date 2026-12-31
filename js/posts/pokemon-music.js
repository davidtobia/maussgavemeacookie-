/* Music for the Pokemon game, all of it original: a theme, another tune three ways, and a rap. The files are made by services/pokemon-music. */
const PokemonMusic = (() => {
  const KEY = 'pokemon-song', OLD = 'pokemon-music';   // the old one is from when Classic came first
  const STYLES = { theme: 'Theme', chip: 'Classic', trap: 'Trap', dub: 'Dubstep', rap: 'Rap' };

  /* ---------- playing it ---------- */
  let choice = 'theme', ctx = null, now = null, turn = 0;
  try { const old = localStorage.getItem(OLD), kept = localStorage.getItem(KEY) || (old === 'chip' ? null : old); if (kept === 'off' || STYLES[kept]) choice = kept; } catch { /* plays the first one */ }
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
  function stop() {
    if (!now) return;
    const { source, gain } = now;
    now = null;
    gain.gain.setTargetAtTime(0, ctx.currentTime, .08);
    source.stop(ctx.currentTime + .5);
  }
  // The files hold a little extra at each end, so looping between these points has no seam whatever the decoder adds.
  const EDGE = .15, SECONDS = { theme: 28 * 4 * 60 / 144, rap: 16 * 4 * 60 / 100, chip: 16 * 4 * 60 / 112, trap: 24 * 4 * 60 / 140, dub: 24 * 4 * 60 / 140 };
  const LOUD = { theme: .64, rap: .7, chip: .55, trap: .55, dub: .55 };
  const loaded = {};
  const load = style => loaded[style] ||= fetch(`music/${style}.mp3?v=1`)
    .then(r => { if (!r.ok) throw new Error('no music'); return r.arrayBuffer(); })
    .then(bytes => new Promise((done, fail) => ctx.decodeAudioData(bytes, done, fail)))
    .catch(error => { delete loaded[style]; throw error; });
  // Must begin inside a tap: phones don't allow sound before one.
  async function play() {
    if (choice === 'off' || now?.style === choice) return;
    const mine = ++turn, style = choice;
    wake();
    const buffer = await load(style);
    if (mine !== turn) return;
    stop();
    const source = ctx.createBufferSource(), gain = ctx.createGain();
    source.buffer = buffer;
    source.loop = true;
    source.loopStart = EDGE;
    source.loopEnd = EDGE + SECONDS[style];
    gain.gain.setValueAtTime(0, ctx.currentTime);
    gain.gain.linearRampToValueAtTime(LOUD[style], ctx.currentTime + .3);
    source.connect(gain).connect(out);
    source.start(0, EDGE);
    now = { style, source, gain };
  }
  // A short run of notes over the music when a set is finished.
  function fanfare() {
    if (!now || ctx.state !== 'running') return;
    const t = ctx.currentTime + .03, level = now.gain.gain, key = now.style === 'theme' ? 466.16 / 392 : 349.23 / 392;   // to match the music
    level.setTargetAtTime(.16, t, .05);
    level.setTargetAtTime(LOUD[now.style], t + 1.5, .4);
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
  /* ---------- the button ---------- */
  const buttons = document.querySelectorAll('.music');
  const drawButtons = () => buttons.forEach(b => b.classList.toggle('off', choice === 'off'));
  function choose(style) {
    choice = style;
    try { localStorage.setItem(KEY, style); } catch { /* lasts until the page closes */ }
    drawButtons();
    if (style === 'off') { turn++; stop(); PokemonSound.rest(); } else play().catch(() => {});
  }
  function open() {
    const list = PokemonStore.make('div', { className: 'songs' }, ...Object.entries({ ...STYLES, off: 'Off' }).map(([style, label]) => {
      const b = PokemonStore.button(label, 'wide-button', () => { choose(style); mark(); });
      b.dataset.song = style;
      return b;
    }));
    const mark = () => [...list.children].forEach(b => b.setAttribute('aria-pressed', b.dataset.song === choice));
    mark();
    const d = PokemonStore.dialog('Music', list, PokemonStore.button('Done', 'main-button', () => d.close()));
  }
  buttons.forEach(b => b.addEventListener('click', open));
  drawButtons();
  // The opening asks for music, which is heard from the first tap or key on. Without an opening, that first tap in the game starts it.
  function first(e) {
    if (document.documentElement.matches('.welcome, .intro') || e.target.closest?.('a')) return;
    document.removeEventListener('click', first);
    play().catch(() => {});
  }
  document.addEventListener('click', first);
  // It got stuck and was replaced: start again.
  PokemonSound.lost(() => { ctx = now = null; play().catch(() => {}); });
  return { choose, fanfare, wake, play, small, grow, full, fetch: () => choice !== 'off' && fetch(`music/${choice}.mp3?v=1`).catch(() => {}), get off() { return choice === 'off'; }, get playing() { return now?.style || null; } };
})();
