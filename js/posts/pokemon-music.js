/* Music for the Pokemon game, all of it original: a theme, another tune three ways, a rap, and a score that follows the story. This is the choice of song; pokemon-player.js plays it. The files are made by services/pokemon-music (score.js for the story). */
const PokemonMusic = (() => {
  const KEY = 'pokemon-song', OLD = 'pokemon-music';   // the old one is from when Classic came first
  const STYLES = { theme: 'Theme', chip: 'Classic', trap: 'Trap', dub: 'Dubstep', rap: 'Rap' };

  let choice = 'theme';
  try { const old = localStorage.getItem(OLD), kept = localStorage.getItem(KEY) || (old === 'chip' ? null : old); if (kept === 'off' || STYLES[kept]) choice = kept; } catch { /* plays the first one */ }
  // In the story its own music plays, unless a song was picked there.
  const STORY = 'pokemon-story-song';
  let part = null, instead = null;
  try { const kept = localStorage.getItem(STORY); if (STYLES[kept]) instead = kept; } catch { /* the story's own */ }
  const song = () => part ? instead || 'story-' + part : choice;
  const inGame = !!document.querySelector('#welcome') || /minis\.html$/.test(location.pathname), ON = 'pokemon-music-on';
  const note = on => { try { if (on) sessionStorage.setItem(ON, '1'); else sessionStorage.removeItem(ON); } catch { /* storage is off */ } };
  const noted = () => { try { return sessionStorage.getItem(ON) === '1'; } catch { return false; } };
  // Must begin inside a tap: phones don't allow sound before one.
  async function play() {
    if (choice === 'off') return;
    note(true);
    await PokemonPlayer.play(song());
  }
  // The story says which part it's in, and null when it closes. This only changes music that's already on: the first tap starts it.
  function scene(name, next) {
    part = name;
    PokemonPlayer.muffle?.(false);
    if (choice === 'off') return;
    if (PokemonPlayer.wanted) PokemonPlayer.play(song()).catch(() => {});
    if (next && next !== name && !instead) PokemonPlayer.fetch('story-' + next);
  }
  // Left the story by going to another page.
  if (/^story-/.test(PokemonPlayer.wanted || '')) play().catch(() => {});

  /* ---------- the button ---------- */
  const buttons = document.querySelectorAll('.music');
  const drawButtons = () => buttons.forEach(b => b.classList.toggle('off', choice === 'off'));
  function choose(style) {
    if (part && style !== 'off') {
      instead = STYLES[style] ? style : null;
      try { if (instead) localStorage.setItem(STORY, instead); else localStorage.removeItem(STORY); } catch { /* lasts until the page closes */ }
      if (choice !== 'off') return void play().catch(() => {});
      style = 'theme';
    }
    choice = style;
    try { localStorage.setItem(KEY, style); } catch { /* lasts until the page closes */ }
    drawButtons();
    if (style === 'off') { note(false); PokemonPlayer.off(); } else play().catch(() => {});
  }
  function open() {
    const list = PokemonStore.make('div', { className: 'songs' }, ...Object.entries({ ...part && { story: 'Story' }, ...STYLES, off: 'Off' }).map(([style, label]) => {
      const b = PokemonStore.button(label, 'wide-button', () => { choose(style); mark(); });
      b.dataset.song = style;
      return b;
    }));
    const mark = () => [...list.children].forEach(b => b.setAttribute('aria-pressed', b.dataset.song === (choice === 'off' ? 'off' : part ? instead || 'story' : choice)));
    mark();
    const d = PokemonStore.dialog('Music', list, PokemonStore.make('p', { className: 'hint', textContent: 'Voice: VOICEVOX:\u9752\u5c71\u9f8d\u661f, VOICEVOX:\u767d\u4e0a\u864e\u592a\u90ce' }), PokemonStore.button('Done', 'main-button', () => d.close()));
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
  return { choose, open, play, scene, muffle: on => PokemonPlayer.muffle?.(on), wake: PokemonPlayer.wake, small: PokemonPlayer.small, grow: PokemonPlayer.grow, full: PokemonPlayer.full, fanfare: PokemonPlayer.fanfare, fetch: () => choice !== 'off' && PokemonPlayer.fetch(choice), get part() { return part; }, get off() { return choice === 'off'; }, get playing() { return PokemonPlayer.playing; } };
})();
