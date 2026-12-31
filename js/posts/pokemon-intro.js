/* Opening the game: a DS on a park bench is picked up, opened, and the game is on its screen.
   The head of game.html decides whether it plays (once per tab) by putting 'intro' on <html>.
   Browsers only allow sound after a tap, so it waits on the bench for one, unless sound is already allowed or turned off. */
(() => {
  const root = document.documentElement;
  if (!root.classList.contains('intro')) return;
  const $ = s => document.querySelector(s);
  const stage = $('#intro'), game = $('#game'), ds = $('#ds'), lid = $('#ds .lid'), screen = $('#ds .touch');
  const running = [];
  let over = false;
  function end() {
    if (over) return;
    over = true;
    running.forEach(a => a.cancel());
    PokemonMusic.full();
    stage.remove();
    game.inert = false;
    root.classList.remove('intro');
  }
  const play = (el, frames, options) => { const a = el.animate(frames, { fill: 'both', ...options }); running.push(a); return a.finished; };

  async function run() {
    stage.hidden = false;
    game.inert = true;
    PokemonScenes.paint($('#ds .top-scene'), 1, 256, 192);
    clearTimeout(window.introTimer);   // that one is for when this never gets to run

    // Where it lies on the bench, measured from the seat in the drawing.
    let small, lying;
    function lie() {
      ds.style.transform = '';
      const seat = $('#bench-spot').getBoundingClientRect(), base = ds.getBoundingClientRect();
      small = Math.min(seat.width / base.width, .5);
      ds.style.transform = lying = `translate(${seat.x + seat.width / 2 - base.x - base.width / 2}px, ${seat.y + seat.height / 2 - base.y - base.height * .75}px) scale(${small}) rotateX(64deg) rotateZ(-9deg)`;
    }
    ds.style.transformOrigin = '50% 75%';
    lie();
    const heard = await tapped(lie);
    ds.style.transform = '';
    // Turning the phone ends it. A browser bar sliding away also counts as a resize, and shouldn't.
    const width = innerWidth;
    addEventListener('resize', () => { if (innerWidth !== width) end(); });
    const { ctx, out } = heard ? PokemonMusic.wake() : {}, sound = (name, ...more) => { if (heard) PokemonIntroSound[name](ctx, out, ctx.currentTime + .02, ...more); };
    const wait = 350;
    sound('park');
    if (heard) setTimeout(() => sound('pickUp'), wait);
    play($('#bench'), { transform: ['none', 'scale(1.35) translateY(-3%)'], filter: ['none', 'blur(5px) brightness(.5)'] }, { delay: wait, duration: 1300, easing: 'ease-in-out' });
    play($('#ds-shadow'), { opacity: [.5, 0], transform: ['none', 'translateY(40px) scale(1.5)'] }, { delay: wait, duration: 600, easing: 'ease-in' });
    await play(ds, [
      { transform: lying, easing: 'ease-in-out' },
      { transform: `translate(0, 4vh) scale(${(small + 1) / 2}) rotateX(38deg) rotateZ(-5deg)`, offset: .45, easing: 'ease-out' },
      { transform: 'translate(0, -24%) scale(1) rotateX(0deg) rotateZ(0deg)' }
    ], { delay: wait, duration: 1150 });
    sound('lid');
    play(ds, { transform: ['translate(0, -24%)', 'none'] }, { duration: 750, easing: 'ease-in-out' });
    await play(lid, { transform: ['rotateX(-180deg)', 'rotateX(0deg)'] }, { duration: 750, easing: 'cubic-bezier(.4, 0, .3, 1)' });

    // The page itself, shrunk onto the lower screen. Both then grow together until it fills the window.
    const box = screen.getBoundingClientRect(), W = innerWidth, H = innerHeight;
    // Cropped to the battle, which is a little above the middle of the page.
    const s = Math.max(box.width / W, box.height / H), side = (W - box.width / s) / 2, spare = H - box.height / s, above = spare * .48, below = spare - above;
    const at = [box.x - side * s, box.y - above * s], d = ds.getBoundingClientRect();
    game.style.transformOrigin = '0 0';
    const small2 = `translate(${at[0]}px, ${at[1]}px) scale(${s})`, clip = `inset(${above}px ${side}px ${below}px ${side}px round 6px)`;
    sound('switchOn');
    play($('#ds .top-lit'), { opacity: [0, 1] }, { duration: 300 });
    await play(game, { opacity: [0, 1], transform: [small2, small2], clipPath: [clip, clip] }, { duration: 300 });
    ds.style.transformOrigin = `${at[0] - d.x}px ${at[1] - d.y}px`;
    PokemonWelcome.start();
    if (heard) {
      PokemonMusic.small();
      PokemonMusic.grow(.7, 1.5);
      PokemonMusic.play().catch(() => {});
      sound('battle', PokemonWelcome.ACTS, PokemonWelcome.LEN, 5.2);
    }
    const zoom = { delay: 700, duration: 1500, easing: 'cubic-bezier(.6, 0, .25, 1)' };
    play(stage, { opacity: [1, 1, 0] }, zoom);
    play(ds, { transform: ['translate(0px, 0px) scale(1)', `translate(${-at[0]}px, ${-at[1]}px) scale(${1 / s})`] }, zoom);
    await play(game, { opacity: [1, 1], transform: [small2, 'translate(0px, 0px) scale(1)'], clipPath: [clip, 'inset(0px 0px 0px 0px round 0px)'] }, zoom);
    PokemonWelcome.watch(2600);
    end();
  }
  // Waits for the tap that lets sound play. Answers whether there will be any.
  function tapped(lie) {
    if (PokemonMusic.off) return Promise.resolve(false);
    PokemonMusic.fetch();
    return new Promise(done => {
      const go = () => {
        removeEventListener('resize', lie);
        stage.removeEventListener('click', go);
        stage.classList.remove('waiting');
        $('#intro-start').remove();
        try { PokemonMusic.wake(); done(true); } catch { done(false); }
      };
      addEventListener('resize', lie);
      stage.addEventListener('click', go);
      stage.classList.add('waiting');
      $('#intro-start').focus({ preventScroll: true, focusVisible: false });
    });
  }
  run().catch(end);   // ending it early cancels what is running, which also lands here
})();
