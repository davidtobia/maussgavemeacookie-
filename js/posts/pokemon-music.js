/* Music for the Pokemon game, all of it original: a theme, another tune three ways, and a rap. This is the choice of song; pokemon-player.js plays it. The files are made by services/pokemon-music. */
const PokemonMusic = (() => {
  const KEY = 'pokemon-song', OLD = 'pokemon-music';   // the old one is from when Classic came first
  const STYLES = { theme: 'Theme', chip: 'Classic', trap: 'Trap', dub: 'Dubstep', rap: 'Rap' };

  let choice = 'theme';
  try { const old = localStorage.getItem(OLD), kept = localStorage.getItem(KEY) || (old === 'chip' ? null : old); if (kept === 'off' || STYLES[kept]) choice = kept; } catch { /* plays the first one */ }
  const inGame = !!document.querySelector('#welcome') || /minis\.html$/.test(location.pathname), ON = 'pokemon-music-on';
  const note = on => { try { if (on) sessionStorage.setItem(ON, '1'); else sessionStorage.removeItem(ON); } catch { /* storage is off */ } };
  const noted = () => { try { return sessionStorage.getItem(ON) === '1'; } catch { return false; } };
  // Must begin inside a tap: phones don't allow sound before one.
  async function play() {
    if (choice === 'off') return;
    note(true);
    await PokemonPlayer.play(choice);
  }

  /* ---------- the button ---------- */
  const buttons = document.querySelectorAll('.music');
  const drawButtons = () => buttons.forEach(b => b.classList.toggle('off', choice === 'off'));
  function choose(style) {
    choice = style;
    try { localStorage.setItem(KEY, style); } catch { /* lasts until the page closes */ }
    drawButtons();
    if (style === 'off') { note(false); PokemonPlayer.off(); } else play().catch(() => {});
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
  // The other pages only carry on what was already playing, which matters when one is reloaded.
  function first(e) {
    if (document.documentElement.matches('.welcome, .intro') || !PokemonOuter && e.target.closest?.('a')) return;
    document.removeEventListener('click', first);
    if (inGame || noted()) play().catch(() => {});
  }
  document.addEventListener('click', first);
  return { choose, open, play, wake: PokemonPlayer.wake, small: PokemonPlayer.small, grow: PokemonPlayer.grow, full: PokemonPlayer.full, fanfare: PokemonPlayer.fanfare, fetch: () => choice !== 'off' && PokemonPlayer.fetch(choice), get off() { return choice === 'off'; }, get playing() { return PokemonPlayer.playing; } };
})();
