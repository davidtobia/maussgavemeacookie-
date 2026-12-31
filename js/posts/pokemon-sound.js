/* The one audio clock, and keeping it going on phones. All music plays through it.
   It lives in play.html, which every page is shown inside, so going from one page to another doesn't stop it.
   A page opened without play.html around it gets its own. */
const PokemonOuter = (() => { try { return parent !== self && parent.pokemonSound ? parent : null; } catch { return null; } })();
const PokemonSound = (() => {
  const TAPS = ['touchend', 'click', 'keydown'], listen = tapped => TAPS.forEach(kind => document.addEventListener(kind, tapped, true));
  if (PokemonOuter) {
    listen(PokemonOuter.pokemonSound.tapped);
    // This page's part in it ends with the page.
    return { ...PokemonOuter.pokemonSound, lost: again => addEventListener('pagehide', PokemonOuter.pokemonSound.lost(again)) };
  }
  let ctx = null, wanted = false, stuck = false, watch;
  const lost = [];
  // An iPhone treats a web page's sounds like a ringtone, so its silent switch mutes them. Asking to be treated
  // like a music player gets around that. iPhones from before that existed do the same for a page playing an <audio>.
  let hush;
  function session(on) {
    if (navigator.audioSession) { try { navigator.audioSession.type = on ? 'playback' : 'auto'; } catch { /* stays as it was */ } return; }
    if (!/iP(hone|ad|od)/.test(navigator.userAgent)) return;
    if (!on) return hush?.pause();
    if (!hush) {
      const wav = new Uint8Array(44 + 4000).fill(128), v = new DataView(wav.buffer);   // half a second of nothing
      [['RIFF', 0], ['WAVE', 8], ['fmt ', 12], ['data', 36]].forEach(([word, at]) => [...word].forEach((ch, i) => { wav[at + i] = ch.charCodeAt(0); }));
      [[4, 4036], [16, 16], [24, 8000], [28, 8000], [40, 4000]].forEach(([at, n]) => v.setUint32(at, n, true));
      [[20, 1], [22, 1], [32, 1], [34, 8]].forEach(([at, n]) => v.setUint16(at, n, true));
      hush = new Audio(URL.createObjectURL(new Blob([wav], { type: 'audio/wav' })));
      hush.loop = true;
    }
    if (hush.paused) hush.play().catch(() => {});   // works from a tap on
  }
  // Must begin inside a tap: phones don't allow sound before one.
  function wake() {
    wanted = true;
    session(true);
    ctx ||= new AudioContext();
    if (ctx.state !== 'running') ctx.resume().catch(() => {});
    return ctx;
  }
  // Nothing should play for now, so other apps can.
  function rest() { wanted = false; session(false); }

  document.addEventListener('visibilitychange', () => { if (!ctx) return; if (document.hidden) { ctx.suspend(); hush?.pause(); } else ctx.resume().catch(() => {}); });
  // Any tap brings the sound back if something stopped it: the browser waiting for one, a phone call, another app, a locked screen.
  // If the audio still isn't moving a moment later, it's stuck, and the next tap starts again with a new one.
  function tapped() {
    if (!ctx || document.hidden || !wanted) return;
    if (stuck) {
      stuck = false;
      ctx.close().catch(() => {});
      ctx = null;
      lost.forEach(again => again());
      return;
    }
    session(true);
    if (ctx.state !== 'running') ctx.resume().catch(() => {});
    const mine = ctx, from = ctx.currentTime;
    clearTimeout(watch);
    watch = setTimeout(() => { if (mine === ctx && !document.hidden) stuck = ctx.currentTime === from; }, 1200);
  }
  listen(tapped);
  return window.pokemonSound = { wake, rest, tapped, lost: again => { lost.push(again); return () => lost.splice(lost.indexOf(again), 1); } };
})();
