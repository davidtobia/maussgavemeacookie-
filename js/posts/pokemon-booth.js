/* The photo booth: turns what was sorted into a picture. Pick who is in it and how it looks, move
   them around, then take the photo. Works from any page that has PokemonStore, Picture and Scenes. */
const PokemonBooth = (() => {
  const { labels, marks, make, button, icon } = PokemonStore;
  const { SCENES } = PokemonScenes;
  const INK = '#241d16', NIGHT = '#1d1733';
  const SHAPES = { portrait: ['Portrait', 1080, 1350], square: ['Square', 1080, 1080], tall: ['Tall', 1080, 1920] };
  const STYLES = { collage: 'Collage', group: 'Group photo', strip: 'Photo strip', chart: 'Chart', list: 'List' };
  const SOLIDS = ['#faf6ef', '#ffd166', '#f59a8b', '#8fd3b0', '#9cc3f5', '#d3b3ee', '#2a2140'];
  const FRAMES = { none: 'None', white: 'White', instant: 'Instant photo', film: 'Film' };
  const TINTS = { none: 'Full color', warm: 'Vintage', mono: 'Black and white', game: 'Game screen' };
  const EXTRAS = { none: 'None', confetti: 'Confetti', hearts: 'Hearts', stars: 'Stars', bubbles: 'Bubbles' };
  const COUNTS = [3, 6, 12, 24, 40];
  const rand = seed => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const mix = (list, r) => list.map(v => [r(), v]).sort((a, b) => a[0] - b[0]).map(p => p[1]);

  /* ---------- stickers: the art with a white edge, made once each ---------- */
  const stickers = new Map(), making = new Map();
  function sticker(id, ready) {
    if (stickers.has(id)) return stickers.get(id);
    if (!making.has(id)) making.set(id, PokemonPicture.image(`art/${id}.webp`).then(img => {
      const size = 440, at = 20, shape = Object.assign(document.createElement('canvas'), { width: size, height: size }), out = shape.cloneNode();
      const s = shape.getContext('2d'), c = out.getContext('2d');
      s.drawImage(img, at, at, 400, 400);
      s.globalCompositeOperation = 'source-in';
      s.fillStyle = '#fff';
      s.fillRect(0, 0, size, size);
      for (let i = 0; i < 16; i++) c.drawImage(shape, Math.cos(i * Math.PI / 8) * 8, Math.sin(i * Math.PI / 8) * 8);
      c.drawImage(img, at, at, 400, 400);
      stickers.set(id, { edged: out, plain: img });
    }).catch(() => { making.delete(id); }));
    making.get(id).then(ready);
    return null;
  }

  function open({ state, ids, title }) {
    const look = { style: 'collage', who: new Set(), backdrop: 0, tint: 'none', frame: 'none', extra: 'confetti', shape: 'portrait', names: false, counts: true, title, many: 12, seed: 1 + Math.floor(Math.random() * 1e9) };
    const keys = Object.keys(labels(state));
    // Everyone who can be in it, in parts: each rating, then each category.
    const parts = [...keys.map(k => ({ key: k, name: labels(state)[k], color: PokemonPicture.COLORS[k], ids: ids.filter(id => marks(state)[id] === k) })),
      ...state.groups.map(g => ({ key: g.id, name: g.name, color: g.color, own: true, ids: ids.filter(id => g.members.includes(id)) }))].filter(p => p.ids.length);
    if (!parts.length) return;
    look.who.add(parts[0].key);   // starts with the favorites
    const chosen = () => look.who.size ? parts.filter(p => look.who.has(p.key)) : parts;
    const people = () => [...new Set(chosen().flatMap(p => p.ids))];

    let items = [], frames = [], type = null, icons = null, scene = null, taking = false;
    const canvas = make('canvas', { className: 'booth-photo' });
    canvas.setAttribute('role', 'img');

    /* ---------- where everything goes ---------- */
    // The part of the picture inside the frame.
    function inner(W, H) {
      if (look.frame === 'white') return [40, 40, W - 80, H - 80];
      if (look.frame === 'instant') return [56, 56, W - 112, H - 56 - 220];
      if (look.frame === 'film') return [96, 40, W - 192, H - 80];
      return [0, 0, W, H];
    }
    const playful = () => ['collage', 'group', 'strip'].includes(look.style);
    const titled = () => look.title.trim() !== '' && look.frame !== 'instant';
    const headroom = () => 30 + (titled() ? 100 : 0) + (look.counts ? 62 : 0);
    const size = () => { const [, W, H] = SHAPES[look.shape]; const [x, y, w, h] = inner(W, H); return { W, H, x, y, w, h }; };

    function arrange() {
      const { w, h } = size(), r = rand(look.seed), who = mix(people(), r), top = headroom();
      frames = [];
      items = [];
      if (look.style === 'collage') {
        const cast = who.slice(0, look.many), n = cast.length, room = h - top - 20;
        const across = Math.max(1, Math.min(n, Math.round(Math.sqrt(n * w / room)))), down = Math.ceil(n / across);
        const cw = w / across, ch = room / down, s = Math.min(cw * 1.3, ch * 1.3, w * .85);
        cast.forEach((id, i) => {
          const row = Math.floor(i / across), inRow = Math.min(across, n - row * across), step = w / inRow;
          items.push({ id, s: s * (.88 + r() * .24), x: Math.min(w - s * .42, Math.max(s * .42, step * (i % across + .5) + (r() - .5) * cw * .24)), y: top + ch * (row + .5) + (r() - .5) * ch * .2, r: (r() - .5) * .5, flip: r() < .5 });
        });
        items = mix(items, r);
      } else if (look.style === 'group') {
        const cast = who.slice(0, look.many), n = cast.length, rows = n <= 3 ? 1 : n <= 7 ? 2 : n <= 15 ? 3 : n <= 28 ? 4 : 5;
        // Back rows hold more and stand smaller and higher.
        let left = n, at = 0;
        for (let row = 0; row < rows; row++) {
          const here = row === rows - 1 ? left : Math.min(left, Math.max(1, Math.round(n / rows * (1.25 - row * .5 / rows))));
          left -= here;
          const near = rows === 1 ? 1 : row / (rows - 1), s = Math.min(w * .62, w / (here + .3) * 1.32, (h - top) * .5) * (.85 + near * .15);
          const foot = rows === 1 ? h * .88 : h * .58 + (h * .95 - h * .58) * near;
          for (let i = 0; i < here; i++) items.push({ id: cast[at++], s, x: w / 2 + (i - (here - 1) / 2) * (w - s * .55) / Math.max(1, here - (here > 1 ? .4 : 0)), y: foot - s * .46, r: 0, flip: r() < .5, stand: true });
        }
      } else if (look.style === 'strip') {
        const tall = look.shape === 'tall', cols = tall ? 1 : 2, down = tall ? 4 : 2, gap = 26, y0 = titled() || look.counts ? headroom() : gap;
        const fw = (w - gap * (cols + 1)) / cols, fh = (h - y0 - gap * down) / down;
        const poses = mix(['close', 'pair', 'peek', 'trio', 'flip'], r);
        let at = 0;
        const next = () => who[at++ % who.length];
        for (let k = 0; k < 4; k++) {
          const f = { x: gap + k % cols * (fw + gap), y: y0 + Math.floor(k / cols) * (fh + gap), w: fw, h: fh, scene: k }, s = Math.min(fw, fh);
          frames.push(f);
          const put = (x, y, k2, turn = 0) => items.push({ id: next(), frame: f, s: s * k2, x: f.x + f.w * x, y: f.y + f.h * y, r: turn, flip: r() < .5 });
          const pose = who.length < 2 && ['pair', 'trio'].includes(poses[k]) ? 'close' : poses[k];
          if (pose === 'close') put(.5, .62, 1.45, (r() - .5) * .3);
          if (pose === 'pair') { put(.3, .58, .92, -.12); put(.7, .6, .92, .12); }
          if (pose === 'peek') put(r() < .5 ? .2 : .8, .55, 1.25, (r() - .5) * .9);
          if (pose === 'trio') { put(.5, .42, .75); put(.24, .68, .78, -.1); put(.76, .68, .78, .1); }
          if (pose === 'flip') put(.5, .34, 1.05, Math.PI);
        }
      }
    }

    /* ---------- charts and lists: as big as fits, and a longer picture if it doesn't ---------- */
    function chartPlan(w, room) {
      const side = 118, box = w - 72 - side;
      for (let s = 190; ; s -= 2) {
        const across = Math.max(1, Math.floor((box - 16) / s));
        const rows = chosen().map(p => Math.max(96, Math.ceil(p.ids.length / across) * s + 16));
        const h = rows.reduce((n, t) => n + t + 12, 0);
        if (h <= room || s <= 62) return { s, across, rows, side, box, h };
      }
    }
    function listPlan(w, room) {
      for (let f = 46; ; f--) {
        const cols = Math.max(1, Math.floor((w - 120) / (f * 7.4))), rows = chosen().map(p => Math.ceil(p.ids.length / cols));
        const h = 40 + rows.reduce((n, t) => n + f * 1.9 + t * f * 1.32 + f * .5, 0);
        if (h <= room || f <= 22) return { f, cols, rows, h };
      }
    }

    /* ---------- drawing ---------- */
    function backdrop(c, w, h, index = 0) {
      if (typeof look.backdrop === 'string') { c.fillStyle = look.backdrop; c.fillRect(0, 0, w, h); return; }
      const n = (look.backdrop + index * 3) % SCENES.length, key = [n, Math.round(w), Math.round(h)].join();
      scene ||= new Map();
      if (!scene.has(key)) { if (scene.size > 10) scene.clear(); scene.set(key, PokemonScenes.still(n, Math.round(w), Math.round(h))); }
      c.drawImage(scene.get(key), 0, 0, w, h);
    }
    function extras(c, w, h) {
      if (look.extra === 'none') return;
      const r = rand(look.seed + 7), n = Math.round(w * h / 26000), colors = ['#f4c553', '#e8604c', '#5fb58a', '#6f9be8', '#ffffff', '#d889c4'];
      for (let i = 0; i < n; i++) {
        const s = 12 + r() * 20;
        c.save();
        c.translate(r() * w, r() * h);
        c.rotate((r() - .5) * (look.extra === 'confetti' ? 6 : .9));
        c.fillStyle = look.extra === 'hearts' ? ['#ff6f91', '#ff9db4', '#e8415f'][i % 3] : look.extra === 'stars' ? ['#ffd84d', '#fff3b0', '#ffb52e'][i % 3] : colors[i % 6];
        c.beginPath();
        if (look.extra === 'confetti') c.rect(-s * .3, -s * .5, s * .6, s);
        if (look.extra === 'hearts') { c.moveTo(0, s * .9); c.bezierCurveTo(-s * 1.5, -s * .2, -s * .7, -s * 1.1, 0, -s * .35); c.bezierCurveTo(s * .7, -s * 1.1, s * 1.5, -s * .2, 0, s * .9); }
        if (look.extra === 'stars') for (let k = 0; k < 10; k++) { const a = k * Math.PI / 5 - Math.PI / 2, d = k % 2 ? s * .45 : s; c.lineTo(Math.cos(a) * d, Math.sin(a) * d); }
        if (look.extra === 'bubbles') { c.arc(0, 0, s * 1.3, 0, 7); c.fillStyle = 'rgb(255 255 255 / .28)'; c.strokeStyle = 'rgb(255 255 255 / .85)'; c.lineWidth = 3; c.stroke(); }
        c.fill();
        c.restore();
      }
    }
    // Words that read on any backdrop: dark, with a white edge.
    function words(c, text, x, y, room, big, weight, family) {
      let px = big;
      do c.font = `${weight} ${px}px ${family}`; while (c.measureText(text).width > room && --px > 16);
      c.lineJoin = 'round';
      c.lineWidth = px * .3;
      c.strokeStyle = '#fff';
      c.fillStyle = INK;
      c.strokeText(text, x, y, room);
      c.fillText(text, x, y, room);
    }
    // How many of each, as a row of colored tags.
    function tally(c, w, y) {
      const all = chosen(), tag = p => p.own || p.key.length === 1 ? `${p.name.replace(' tier', '')} ${p.ids.length}` : String(p.ids.length);
      let px = 30;
      const wide = p => c.measureText(tag(p)).width + (p.own || p.key.length === 1 ? 34 : 72);
      const total = () => { c.font = `700 ${px}px ${type.body}`; return all.reduce((n, p) => n + wide(p) + 10, -10); };
      while (total() > w - 60 && px > 15) px--;
      let x = (w - total()) / 2;
      all.forEach(p => {
        const t = wide(p);
        c.fillStyle = p.color;
        c.beginPath();
        c.roundRect(x, y - 24, t, 48, 24);
        c.fill();
        c.strokeStyle = '#fff';
        c.lineWidth = 4;
        c.stroke();
        c.textAlign = 'left';
        c.fillStyle = '#fff';
        const thumb = !p.own && p.key.length > 1;
        if (thumb) mark(c, p.key, x + 34, y, 1.25);
        c.fillText(tag(p), x + (thumb ? 56 : 17), y + 2);
        x += t + 10;
      });
      c.textAlign = 'center';
    }
    function mark(c, key, x, y, scale) {
      c.save();
      c.translate(x, y);
      c.scale(scale, scale);
      if (key === 'down') c.rotate(Math.PI);
      c.translate(-12, -12);
      c.fillStyle = '#fff';
      c.fill(new Path2D(icon(key).querySelector('path').getAttribute('d')), 'evenodd');
      c.restore();
    }
    function drawItem(c, it) {
      const pic = sticker(it.id, soon);
      if (!pic) return;
      c.save();
      if (it.frame) { c.beginPath(); c.rect(it.frame.x, it.frame.y, it.frame.w, it.frame.h); c.clip(); }
      if (it.stand) { c.fillStyle = 'rgb(10 6 24 / .28)'; c.beginPath(); c.ellipse(it.x, it.y + it.s * .44, it.s * .32, it.s * .06, 0, 0, 7); c.fill(); }
      c.translate(it.x, it.y);
      c.save();
      c.rotate(it.r);
      if (it.flip) c.scale(-1, 1);
      if (it.stand) c.drawImage(pic.plain, -it.s / 2, -it.s / 2, it.s, it.s);
      else c.drawImage(pic.edged, -it.s * .55, -it.s * .55, it.s * 1.1, it.s * 1.1);
      c.restore();
      if (look.names) words(c, POKEMON[it.id - 1][0], 0, Math.min(it.s * .46, (it.frame ? it.frame.y + it.frame.h : size().h) - 28 - it.y), it.s * 1.05, Math.max(22, Math.min(38, it.s * .13)), 700, type.body);
      c.restore();
    }
    function tint(c, W, H) {
      if (look.tint === 'none') return;
      const over = (how, color, alpha = 1) => { c.globalCompositeOperation = how; c.globalAlpha = alpha; c.fillStyle = color; c.fillRect(0, 0, W, H); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; };
      if (look.tint === 'warm') {
        over('saturation', '#808080', .45);
        over('soft-light', '#e8a24c', .75);
        const g = c.createRadialGradient(W / 2, H / 2, Math.min(W, H) * .4, W / 2, H / 2, Math.max(W, H) * .72);
        g.addColorStop(0, 'rgb(60 25 5 / 0)');
        g.addColorStop(1, 'rgb(60 25 5 / .5)');
        over('source-over', g);
      } else over('saturation', '#808080');
      if (look.tint === 'game') {
        const small = Object.assign(document.createElement('canvas'), { width: Math.round(W / 6), height: Math.round(H / 6) });
        small.getContext('2d').drawImage(c.canvas, 0, 0, small.width, small.height);
        c.imageSmoothingEnabled = false;
        c.drawImage(small, 0, 0, W, H);
        c.imageSmoothingEnabled = true;
        over('soft-light', '#ffffff', .55);
        over('multiply', '#c6e03a');
        over('lighten', '#0f380f');
      }
    }
    function draw() {
      if (!type) return;
      const { W, x, y, w } = size();
      let { H, h } = size();
      const top = headroom(), plan = look.style === 'chart' ? chartPlan(w, h - top - 30) : look.style === 'list' ? listPlan(w, h - top - 30) : null;
      const more = plan ? Math.max(0, Math.ceil(plan.h - (h - top - 30))) : 0;
      H += more;
      h += more;
      if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H; }
      const c = canvas.getContext('2d');
      c.textBaseline = 'middle';
      c.textAlign = 'center';
      c.fillStyle = look.frame === 'film' ? '#15120f' : '#fff';
      c.fillRect(0, 0, W, H);
      c.save();
      c.beginPath();
      c.rect(x, y, w, h);
      c.clip();
      c.translate(x, y);
      if (look.style === 'strip') {
        c.fillStyle = typeof look.backdrop === 'string' ? look.backdrop : NIGHT;
        c.fillRect(0, 0, w, h);
        frames.forEach(f => {
          c.save();
          c.translate(f.x, f.y);
          c.fillStyle = '#fff';
          c.fillRect(-9, -9, f.w + 18, f.h + 18);
          c.beginPath();
          c.rect(0, 0, f.w, f.h);
          c.clip();
          if (typeof look.backdrop === 'string') { c.fillStyle = 'rgb(0 0 0 / .1)'; c.fillRect(0, 0, f.w, f.h); } else backdrop(c, f.w, f.h, f.scene);
          extras(c, f.w, f.h);
          c.restore();
        });
      } else {
        backdrop(c, w, h);
        if (playful()) extras(c, w, h);
      }
      if (look.style === 'chart') chart(c, w, top, plan);
      if (look.style === 'list') list(c, w, top, plan);
      items.forEach(it => drawItem(c, it));
      if (titled()) words(c, look.title.trim(), w / 2, 84, w - 80, 78, 700, type.head);
      if (look.counts) tally(c, w, titled() ? 162 : 60);
      c.restore();
      if (look.frame === 'instant' && look.title.trim()) PokemonPicture.write(c, look.title.trim(), W / 2, H - 116, W - 140, 72, 700, type.head, INK);
      if (look.frame === 'film') for (let i = 0, n = Math.round(H / 74); i < n; i++) [24, W - 72].forEach(fx => { c.fillStyle = '#f2ece1'; c.beginPath(); c.roundRect(fx, (i + .5) * H / n - 18, 48, 36, 8); c.fill(); });
      tint(c, W, H);
      canvas.setAttribute('aria-label', `${look.title.trim() || STYLES[look.style]}. ${playful() ? items.map(it => POKEMON[it.id - 1][0]).join(', ') : chosen().map(p => `${p.name}, ${p.ids.length}`).join('. ')}`);
    }
    function chart(c, w, top, { s, across, rows, side, box }) {
      const few = people().length <= 60;
      let y = top;
      chosen().forEach((p, k) => {
        const h = rows[k];
        c.save();
        c.beginPath();
        c.roundRect(36, y, w - 72, h, 20);
        c.clip();
        c.fillStyle = 'rgb(255 255 255 / .94)';
        c.fillRect(36, y, w - 72, h);
        c.fillStyle = p.color;
        c.fillRect(36, y, side, h);
        const mid = 36 + side / 2;
        if (p.own) {
          const lines = [];
          c.font = `700 24px ${type.body}`;
          p.name.split(/\s+/).forEach(word => { const longer = `${lines.at(-1)} ${word}`; if (lines.length && c.measureText(longer).width <= side - 12) lines[lines.length - 1] = longer; else lines.push(word); });
          const shown = lines.slice(0, Math.max(1, Math.floor((h - 10) / 27)));
          shown.forEach((line, i) => PokemonPicture.write(c, line, mid, y + h / 2 + (i - (shown.length - 1) / 2) * 27, side - 10, 24, 700, type.body, '#fff'));
        } else if (p.key.length === 1) PokemonPicture.write(c, p.key, mid, y + h / 2 + 3, side, 62, 800, type.body, '#fff');
        else mark(c, p.key, mid, y + h / 2, 2.4);
        c.restore();
        p.ids.forEach((id, i) => {
          const px = 36 + side + (box - across * s) / 2 + i % across * s, py = y + (h - Math.ceil(p.ids.length / across) * s) / 2 + Math.floor(i / across) * s;
          const pic = few && sticker(id, soon);
          if (pic) c.drawImage(pic.plain, px + 3, py + 3, s - 6, s - 6);
          else if (!few && icons) c.drawImage(icons, (id - 1) % 32 * PokemonPicture.CELL, Math.floor((id - 1) / 32) * PokemonPicture.CELL, PokemonPicture.CELL, PokemonPicture.CELL, px, py, s, s);
        });
        y += h + 12;
      });
    }
    function list(c, w, top, { f, cols, rows, h }) {
      c.fillStyle = 'rgb(255 255 255 / .94)';
      c.beginPath();
      c.roundRect(36, top, w - 72, h, 20);
      c.fill();
      c.textAlign = 'left';
      let y = top + 20;
      chosen().forEach((p, k) => {
        c.fillStyle = p.color;
        c.beginPath();
        c.roundRect(60, y + f * .2, w - 120, f * 1.5, 10);
        c.fill();
        PokemonPicture.write(c, `${p.name} (${p.ids.length})`, 60 + f * .5, y + f, w - 160, f, 700, type.body, '#fff');
        y += f * 1.9;
        const col = (w - 120) / cols;
        p.ids.forEach((id, i) => PokemonPicture.write(c, POKEMON[id - 1][0], 60 + Math.floor(i / rows[k]) * col + f * .3, y + (i % rows[k] + .5) * f * 1.32, col - f * .5, f, 500, type.body, INK));
        y += rows[k] * f * 1.32 + f * .5;
      });
      c.textAlign = 'center';
    }
    let queued = 0;
    function soon() { queued ||= requestAnimationFrame(() => { queued = 0; draw(); }); }
    function redo() { arrange(); soon(); }

    /* ---------- moving and swapping ---------- */
    let held = null;
    const spot = e => {
      const r = canvas.getBoundingClientRect(), { x, y } = size();
      return [(e.clientX - r.x) / r.width * canvas.width - x, (e.clientY - r.y) / r.height * canvas.height - y];
    };
    canvas.addEventListener('pointerdown', e => {
      if (taking || e.button || held) return;
      const [x, y] = spot(e);
      const it = [...items].reverse().find(i => Math.hypot(i.x - x, i.y - y) < i.s * .42 && (!i.frame || (x > i.frame.x && x < i.frame.x + i.frame.w && y > i.frame.y && y < i.frame.y + i.frame.h)));
      if (!it) return;
      held = { it, dx: it.x - x, dy: it.y - y, x, y, id: e.pointerId, moved: false };
      canvas.setPointerCapture(e.pointerId);
    });
    canvas.addEventListener('pointermove', e => {
      if (!held || e.pointerId !== held.id) return;
      const [x, y] = spot(e);
      if (!held.moved && Math.hypot(x - held.x, y - held.y) < 16) return;
      if (!held.moved) { held.moved = true; if (!held.it.stand) { items = items.filter(i => i !== held.it); items.push(held.it); } }
      held.it.x = x + held.dx;
      held.it.y = y + held.dy;
      soon();
    });
    canvas.addEventListener('pointerup', e => {
      if (!held || e.pointerId !== held.id) return;
      const { it, moved } = held;
      held = null;
      if (moved) return;
      const inside = new Set(items.map(i => i.id)), others = people().filter(id => !inside.has(id));
      if (others.length) { it.id = others[Math.floor(Math.random() * others.length)]; soon(); }
    });
    canvas.addEventListener('pointercancel', () => { held = null; });

    /* ---------- the controls ---------- */
    const panel = make('div', { className: 'booth-panel' }), chip = (label, on, act, more = '') => {
      const b = button(label, 'chip' + more, act);
      b.setAttribute('aria-pressed', on);
      return b;
    };
    const line = (label, ...kids) => {
      const row = make('div', { className: 'chips' }, ...kids);
      row.setAttribute('role', 'group');
      row.setAttribute('aria-label', label);
      return make('div', { className: 'booth-line' }, make('h3', { textContent: label }), row);
    };
    const choices = (label, options, key) => line(label, ...Object.entries(options).map(([value, text]) => chip(text, look[key] === value, () => { look[key] = value; redo(); show(); })));
    const TABS = {
      Style: () => [choices('Style', STYLES, 'style'), choices('Shape', Object.fromEntries(Object.entries(SHAPES).map(([k, [name]]) => [k, name])), 'shape'),
        make('p', { className: 'small', textContent: playful() ? 'Drag a Pok\u00e9mon to move it. Tap it to swap it for another.' : '' })],
      Who: () => [line('Show', chip('Everyone', !look.who.size, () => { look.who.clear(); redo(); show(); }), ...parts.map(p => {
        const b = chip(`${p.name} (${p.ids.length})`, look.who.has(p.key), () => { if (!look.who.delete(p.key)) look.who.add(p.key); redo(); show(); });
        b.style.setProperty('--c', p.color);
        return b;
      })), ...(['collage', 'group'].includes(look.style) ? [line('How many', ...COUNTS.map(n => chip(String(n), look.many === n, () => { look.many = n; redo(); show(); })))] : [])],
      Backdrop: () => [line('Backdrop', ...SCENES.map((s, i) => {
        const b = chip('', look.backdrop === i, () => { look.backdrop = i; soon(); show(); }, ' swatch');
        b.setAttribute('aria-label', s.name);
        b.append(thumb(i));
        return b;
      }), ...SOLIDS.map((color, i) => {
        const b = chip('', look.backdrop === color, () => { look.backdrop = color; soon(); show(); }, ' swatch');
        b.setAttribute('aria-label', ['Cream', 'Yellow', 'Coral', 'Mint', 'Sky', 'Lilac', 'Night'][i]);
        b.style.background = color;
        return b;
      })), choices('Color', TINTS, 'tint')],
      Extras: () => {
        const name = make('input', { value: look.title, maxLength: 40, autocomplete: 'off' });
        name.setAttribute('aria-label', 'Title');
        name.addEventListener('input', () => { const was = titled(); look.title = name.value; if (titled() !== was) arrange(); soon(); });
        return [make('div', { className: 'booth-line' }, make('h3', { textContent: 'Title' }), name), choices('Frame', FRAMES, 'frame'), ...(playful() ? [choices('Stickers', EXTRAS, 'extra')] : []),
          line('Words', chip('Counts', look.counts, () => { look.counts = !look.counts; redo(); show(); }), ...(playful() ? [chip('Names', look.names, () => { look.names = !look.names; soon(); show(); })] : []))];
      }
    };
    const thumbs = [];
    const thumb = i => thumbs[i] ||= PokemonScenes.still(i, 96, 96);
    let tab = 'Style';
    const tabs = make('div', { className: 'booth-tabs' }, ...Object.keys(TABS).map(name => button(name, '', () => { tab = name; show(); panel.scrollTop = 0; })));
    function show() {
      const at = [...panel.querySelectorAll('.chips')].map(r => r.scrollLeft), same = panel.dataset.tab === tab;
      [...tabs.children].forEach(b => b.setAttribute('aria-pressed', b.textContent === tab));
      panel.dataset.tab = tab;
      panel.replaceChildren(...TABS[tab]());
      if (same) panel.querySelectorAll('.chips').forEach((r, i) => { r.scrollLeft = at[i] || 0; });
      again.disabled = !playful();
    }

    /* ---------- taking it ---------- */
    const again = button('Shuffle', 'wide-button', () => { look.seed = 1 + Math.floor(Math.random() * 1e9); redo(); });
    const snap = button('Take photo', 'main-button', take), save = button('Save picture', 'main-button', () => {});
    PokemonPicture.button(save, () => [canvas, look.title.trim() || 'Pokemon']);
    const back = button('Change it', 'wide-button', () => { taking = false; d.classList.remove('taken'); snap.focus(); }), leave = button('Done', 'plain wide', () => d.close());
    const count = make('div', { className: 'booth-count' }), flash = make('div', { className: 'booth-flash' });
    const wait = ms => new Promise(done => setTimeout(done, ms));
    async function take() {
      if (taking) return;
      taking = true;
      held = null;
      const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
      const waiting = Promise.all((playful() ? items.map(i => i.id) : look.style === 'chart' && people().length <= 60 ? people() : []).map(id => { sticker(id, () => {}); return making.get(id); }));
      if (!calm) for (const n of [3, 2, 1]) {
        count.textContent = n;
        count.animate({ transform: ['scale(1.7)', 'scale(1)'], opacity: [0, 1] }, { duration: 200, easing: 'ease-out' });
        await wait(520);
      }
      count.textContent = '';
      await waiting;
      if (!d.isConnected) return;
      draw();
      if (!calm) {
        flash.animate({ opacity: [1, 1, 0] }, { duration: 520, easing: 'ease-in' });
        canvas.animate([{ transform: 'translateY(-40%) rotate(-7deg) scale(.9)' }, { transform: 'translateY(2%) rotate(2deg)', offset: .75 }, { transform: 'none' }], { duration: 650, easing: 'ease-out' });
      }
      d.classList.add('taken');
      save.focus();
    }

    const shut = button('\u00d7', 'booth-close', () => d.close());
    shut.setAttribute('aria-label', 'Close');
    const d = make('dialog', { className: 'booth' }, make('div', { className: 'booth-view' }, canvas, count, shut),
      make('div', { className: 'booth-tools' }, tabs, panel, make('div', { className: 'booth-go' }, again, snap)),
      make('div', { className: 'booth-done' }, save, back, leave), flash);
    d.setAttribute('aria-label', 'Photo booth');
    d.addEventListener('close', () => d.remove());
    document.body.append(d);
    d.showModal();
    show();
    snap.focus({ preventScroll: true, focusVisible: false });
    arrange();
    Promise.all([PokemonPicture.fonts(), PokemonPicture.image('icons.webp?v=2')]).then(([t, i]) => { type = t; icons = i; draw(); });
  }
  return { open };
})();
