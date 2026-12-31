/* Going from one page to another: the page shrinks onto the lower screen of the DS, it folds shut,
   and it opens again with the next page on it. The page being left does the first half, and leaves
   a note in this tab so that the next one knows to do the second. */
(() => {
  const NOTE = 'pokemon-fold', root = document.documentElement, { body } = document;
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const PAGES = ['', 'index.html', 'game.html', 'top.html', 'out.html', 'minis.html'], page = url => url.pathname.split('/').pop();
  let ds = null, busy = false;

  function build() {
    ds = document.createElement('div');
    ds.className = 'fold';
    ds.setAttribute('aria-hidden', 'true');
    ds.innerHTML = `<div class="hold"><div class="ds">
      <div class="lid"><div class="shell"></div><div class="inside"><div class="lcd"><div class="top-lit"><img src="art/25.webp" alt=""></div></div></div></div>
      <div class="base"><div class="hinge"></div><div class="pad"></div><div class="lcd touch"></div><div class="keys"><i></i><i></i><i></i><i></i></div></div>
    </div></div>`;
    root.append(ds);   // beside the page, not in it, because the page itself shrinks
  }
  // Holds the page still at the size of the window, wherever it was scrolled to.
  function pin() {
    const y = scrollY;
    root.style.setProperty('--at', `${y}px`);
    root.classList.add('pinned');
    body.scrollTop = y;
  }
  function clear() {
    ds?.remove();
    ds = null;
    busy = false;
    const y = body.scrollTop;
    root.classList.remove('folding', 'pinned');
    if (y) scrollTo(0, y);
  }
  const play = (el, frames, duration, easing = 'ease-in-out') => el.animate(frames, { duration, easing, fill: 'both' }).finished;
  const OPEN = 'rotateX(0deg)', SHUT = 'rotateX(-180deg)';

  // The page filling the window, and the page on the lower screen, cropped to fit it.
  function sizes() {
    const box = ds.querySelector('.touch').getBoundingClientRect(), W = innerWidth, H = innerHeight;
    const s = Math.max(box.width / W, box.height / H), side = (W - box.width / s) / 2, spare = H - box.height / s, above = spare * .3;
    return [{ transform: 'translate(0px, 0px) scale(1)', clipPath: 'inset(0px round 0px)' },
      { transform: `translate(${box.x - side * s}px, ${box.y - above * s}px) scale(${s})`, clipPath: `inset(${above}px ${side}px ${spare - above}px ${side}px round 6px)` }];
  }
  // The DS starts as big as it has to be for its lower screen to fill the window.
  function grown() {
    const el = ds.querySelector('.ds'), d = el.getBoundingClientRect(), box = ds.querySelector('.touch').getBoundingClientRect();
    const s = Math.max(innerWidth / box.width, innerHeight / box.height);
    el.style.transformOrigin = `${box.x + box.width / 2 - d.x}px ${box.y + box.height / 2 - d.y}px`;
    return [{ transform: `translate(${innerWidth / 2 - box.x - box.width / 2}px, ${innerHeight / 2 - box.y - box.height / 2}px) scale(${s})` }, { transform: 'translate(0px, 0px) scale(1)' }];
  }

  async function leave(href) {
    busy = true;
    try {
      document.querySelectorAll('dialog[open]').forEach(d => d.close());
      build();
      ds.querySelector('.lid').style.transform = OPEN;
      const zoom = grown(), at = sizes();
      pin();
      play(ds.querySelector('.ds'), zoom, 420, 'cubic-bezier(.4, 0, .2, 1)');
      await play(body, at, 420, 'cubic-bezier(.4, 0, .2, 1)');
      play(body, { opacity: [1, 0] }, 110);
      await play(ds.querySelector('.lid'), { transform: [OPEN, SHUT] }, 380, 'cubic-bezier(.5, 0, .8, .6)');
      sessionStorage.setItem(NOTE, '1');
    } catch { /* go anyway */ }
    location.href = href;
  }
  async function arrive() {
    try {
      const at = sizes(), zoom = grown(), lid = ds.querySelector('.lid');
      await play(lid, { transform: [SHUT, OPEN] }, 420, 'cubic-bezier(.3, 0, .3, 1)');
      pin();
      body.style.opacity = 0;
      root.classList.remove('folding');
      const lit = body.animate([{ ...at[1], opacity: 0 }, { ...at[1], opacity: 1 }], { duration: 130, fill: 'both' });
      await lit.finished;
      play(ds.querySelector('.ds'), [...zoom].reverse(), 460, 'cubic-bezier(.6, 0, .3, 1)');
      const grow = body.animate([{ ...at[1], opacity: 1 }, { ...at[0], opacity: 1 }], { duration: 460, easing: 'cubic-bezier(.6, 0, .3, 1)', fill: 'both' });
      await grow.finished;
      lit.cancel();
      grow.cancel();
    } catch { /* just show the page */ }
    body.style.opacity = '';
    clear();
  }

  document.addEventListener('click', e => {
    const a = e.target.closest?.('a[href]');
    if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || a.target || calm.matches) return;
    const to = new URL(a.href), from = new URL(location.href), name = page(to);
    if (to.origin !== from.origin || !PAGES.includes(name) || (name || 'index.html') === (page(from) || 'index.html') || to.hash === '#home') return;
    e.preventDefault();
    if (!busy) leave(a.href);
  });
  // Coming back with the Back button finds the page as it was left, folded away.
  addEventListener('pageshow', e => { if (e.persisted) { body.getAnimations().forEach(a => a.cancel()); clear(); } });

  if (root.classList.contains('folding')) {
    try { sessionStorage.removeItem(NOTE); } catch { /* storage is off */ }
    build();
    const go = () => requestAnimationFrame(() => requestAnimationFrame(arrive));
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
  }
})();
