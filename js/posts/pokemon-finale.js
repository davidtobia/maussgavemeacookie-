/* The reveal when a set is finished: each rating gets a side, some of its Pokemon run in, and the counts roll up.
   Tapping skips to the end. It fills the space above the finish buttons (#finish). */
const PokemonFinale = (() => {
  const { labels, ranks, marks, make, icon } = PokemonStore;
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const root = document.getElementById('reveal'), foot = document.getElementById('finish');
  const shuffle = list => list.map(v => [Math.random(), v]).sort((a, b) => a[0] - b[0]).map(p => p[1]);
  let run = null;

  // Biggest square that fits n of them in a space, and how many go across.
  function grid(n, w, h, most) {
    let best = { size: 0, across: 1 };
    for (let across = 1; across <= n; across++) {
      const size = Math.min(w / across, h / Math.ceil(n / across), most);
      if (size > best.size) best = { size, across };
    }
    return best;
  }
  const load = id => new Promise(done => {
    const img = make('img', { alt: '', draggable: false });
    img.onload = img.onerror = () => done(img);
    img.src = `art/${id}.webp`;
  });

  async function play({ state, ids, title, note }) {
    hide();
    const mine = run = { skip: () => {} };
    const tiers = state.scale === 'tiers', keys = Object.keys(ranks(state));
    const by = Object.fromEntries(keys.map(k => [k, ids.filter(id => marks(state)[id] === k)]));
    const crew = Object.fromEntries(keys.map(k => [k, shuffle(by[k]).slice(0, 6)]));
    const art = new Map(await Promise.all([...new Set(Object.values(crew).flat())].map(async id => [id, await load(id)])));
    if (run !== mine) return;

    foot.style.visibility = 'hidden';
    foot.hidden = false;
    const W = innerWidth, H = foot.getBoundingClientRect().top, under = innerHeight - H, animations = [], counters = [];
    const move = (el, frames, delay, duration, easing = 'cubic-bezier(.2,.9,.3,1)') => animations.push(el.animate(frames, { delay, duration, easing, fill: 'both' }));
    const stage = make('div', { className: 'stage' + (tiers ? ' tiered' : '') });
    stage.style.height = innerHeight + 'px';
    root.replaceChildren(stage);
    root.hidden = false;

    // Where each side goes, and which way it comes in from.
    const head = tiers ? 84 : 96, low = Math.round((H - head) * .27);
    const share = Math.max(.42, Math.min(.58, by.up ? (by.up.length + 1) / (by.up.length + by.down.length + 2) : 0));
    const spots = tiers ? keys.map((k, i) => ({ k, x: 0, y: head + (H - head) / keys.length * i, w: W, h: (H - head) / keys.length, from: i % 2 ? 1 : -1, at: 250 + i * 130 }))
      : [{ k: 'down', x: 0, y: head, w: W * (1 - share), h: H - head - low, from: -1, at: 250 }, { k: 'up', x: W * (1 - share), y: head, w: W * share, h: H - head - low, from: 1, at: 250 },
        { k: 'meh', x: 0, y: H - low, w: W, h: low, from: 0, at: 900 }];
    let last = 0;
    spots.forEach(({ k, x, y, w, h, from, at }) => {
      const side = make('div', { className: 'side' + (h < 64 ? ' slim' : '') });
      side.dataset.rating = k;
      side.style.cssText = `left:${x}px;top:${y}px;width:${w}px;height:${h + (y + h > H - 2 ? under : 0)}px`;   // the lowest goes on behind the buttons
      const count = make('b', { textContent: '0' }), badge = make('div', { className: 'badge' }, icon(k), count);
      badge.setAttribute('aria-label', `${labels(state)[k]}, ${by[k].length}`);
      side.append(badge);
      stage.append(side);
      move(side, { transform: [from ? `translateX(${from * 105}%)` : 'translateY(110%)', 'none'] }, at, 420, 'cubic-bezier(.5,0,.8,.4)');
      const wide = tiers || k === 'meh', gutter = wide ? 78 : 0, top = wide ? 0 : 70;
      const n = wide ? Math.min(crew[k].length, Math.max(1, Math.floor((w - gutter) / (h * .82)))) : crew[k].length;
      const space = { w: w - gutter - 8, h: h - top - 4 }, { size, across } = wide ? { size: Math.min(h * 1.02, space.w / Math.max(1, n) * 1.18), across: n } : grid(n, space.w, space.h, 210);
      const rows = Math.ceil(n / across), big = size * (wide ? 1 : 1.16);
      if (wide) badge.style.height = h + 'px';
      crew[k].slice(0, n).forEach((id, i) => {
        const row = Math.floor(i / across), inRow = Math.min(across, n - row * across), step = space.w / inRow;
        const mon = make('div', { className: 'mon-in ' + (['up', 'S', 'A'].includes(k) ? 'cheer' : ['down', 'D', 'F'].includes(k) ? 'sulk' : 'wait') }, art.get(id));
        mon.style.cssText = `width:${big}px;height:${big}px;left:${gutter + step * (i % across + .5) - big / 2}px;top:${top + space.h / rows * (row + 1) - big * .98}px`;
        art.get(id).style.animationDelay = `${-Math.random() * 2}s`;
        side.append(mon);
        const go = at + 520 + i * 150 + (tiers ? 0 : from > 0 ? 75 : 0), off = (from || (i % 2 ? 1 : -1)) * W;
        move(mon, [{ transform: `translate(${off}px, 0)` }, { transform: `translate(${off * .55}px, -46px)`, offset: .3 }, { transform: `translate(${off * .22}px, 0)`, offset: .6 }, { transform: `translate(${off * .06}px, -28px)`, offset: .82 }, { transform: 'none' }], go, 720, 'linear');
        last = Math.max(last, go + 720);
      });
      counters.push({ el: count, to: by[k].length, at: at + 420 });
    });

    const plate = make('div', { className: 'reveal-title' }, make('h1', { textContent: title }), make('p', { textContent: note }));
    stage.append(plate);
    const clash = tiers ? 0 : 640, big = Math.max(last, 1500);
    if (clash) {
      const flash = make('div', { className: 'reveal-flash' });
      stage.append(flash);
      move(flash, { opacity: [0, .9, 0] }, clash, 380, 'ease-out');
      move(stage, { transform: ['none', 'translate(-9px,5px)', 'translate(8px,-5px)', 'translate(-5px,3px)', 'none'] }, clash, 340, 'linear');
    }
    move(plate, [{ transform: 'translateY(-130%)' }, { transform: 'translateY(8%)', offset: .7 }, { transform: 'none' }], big, 460, 'ease-out');
    const colors = ['#f4c553', '#e8604c', '#5fb58a', '#6f9be8', '#f2f2f2', '#d889c4'];
    if (!calm.matches) for (let i = 0; i < 70; i++) {
      const bit = make('i', { className: 'confetti' });
      bit.style.cssText = `left:${W / 2}px;top:${head}px;background:${colors[i % 6]}`;
      stage.append(bit);
      const x = (Math.random() - .5) * W * 1.25, y = -Math.random() * 90, spin = Math.random() * 1100 - 550;
      move(bit, [{ transform: 'scale(0)', opacity: 1 }, { transform: `translate(${x * .8}px, ${y}px) rotate(${spin * .5}deg)`, opacity: 1, offset: .28 }, { transform: `translate(${x}px, ${innerHeight}px) rotate(${spin}deg)`, opacity: 1 }], big + 80, 1800 + Math.random() * 1500, 'ease-out');
    }

    const began = performance.now(), end = big + 1250;
    let timer, sung;
    const finish = () => {
      if (run !== mine) return;
      clearTimeout(timer);
      clearTimeout(sung);
      mine.skip = () => {};
      counters.forEach(c => { c.el.textContent = c.to; c.done = true; });
      foot.style.visibility = '';
      if (!calm.matches) foot.animate({ transform: ['translateY(100%)', 'none'] }, { duration: 320, easing: 'ease-out' });
      foot.querySelector('.main-button').focus({ preventScroll: true, focusVisible: false });
    };
    function count(now) {
      if (run !== mine || counters.every(c => c.done)) return;
      counters.forEach(c => {
        const p = Math.max(0, Math.min(1, (now - began - c.at) / 1100));
        c.el.textContent = Math.round(c.to * (1 - (1 - p) ** 3));
        c.done = p === 1;
      });
      requestAnimationFrame(count);
    }
    if (calm.matches) { animations.forEach(a => a.finish()); return finish(); }
    requestAnimationFrame(count);
    sung = setTimeout(() => PokemonMusic.fanfare(), big);
    timer = setTimeout(finish, end);
    mine.skip = () => { animations.forEach(a => a.finish()); finish(); };
  }
  function hide() {
    run = null;
    root.hidden = true;
    root.replaceChildren();
    foot.style.visibility = '';
  }
  root.addEventListener('click', () => run?.skip());
  addEventListener('keydown', e => { if (run && [' ', 'Enter', 'Escape'].includes(e.key) && foot.style.visibility) { e.preventDefault(); run.skip(); } });
  return { play, hide };
})();
