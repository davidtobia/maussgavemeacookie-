/* The welcome page: Pokemon battling in the snow behind the three choices.
   One canvas, drawn from a clock, so the battle can loop and any moment can be drawn on its own. */
const PokemonWelcome = (() => {
  const root = document.documentElement, canvas = document.getElementById('battle');
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const LOOP = 7.2, LEN = 0.95;
  // x and y are from the middle of the field, in field widths. flip turns a picture to face the other way.
  const CAST = {
    mewtwo: { id: 150, x: -.2, y: -.17, size: .27, flip: true, float: .035 },
    charizard: { id: 6, x: -.39, y: -.12, size: .33, flip: true, float: .02 },
    eevee: { id: 133, x: .17, y: -.13, size: .22 },
    bulbasaur: { id: 1, x: .39, y: -.09, size: .23 },
    gengar: { id: 94, x: -.17, y: .06, size: .27, flip: true },
    squirtle: { id: 7, x: .2, y: .05, size: .23 },
    hitmonlee: { id: 106, x: -.36, y: .17, size: .32 },
    pikachu: { id: 25, x: .36, y: .17, size: .28 }
  };
  const ACTS = [
    { at: .15, by: 'pikachu', on: 'hitmonlee', move: 'bolt' },
    { at: .95, by: 'hitmonlee', on: 'eevee', move: 'rush', dodge: true },
    { at: 1.8, by: 'squirtle', on: 'charizard', move: 'water' },
    { at: 2.6, by: 'charizard', on: 'bulbasaur', move: 'fire' },
    { at: 3.5, by: 'eevee', on: 'gengar', move: 'rush' },
    { at: 4.3, by: 'gengar', on: 'pikachu', move: 'orb', dodge: true },
    { at: 5.1, by: 'bulbasaur', on: 'hitmonlee', move: 'leaves' },
    { at: 5.9, by: 'mewtwo', on: 'squirtle', move: 'orb' }
  ];
  Object.values(CAST).forEach(m => { m.art = new Image(); m.art.src = `art/${m.id}.webp`; });

  let W = 0, H = 0, u = 0, c, field;
  const at = m => [W / 2 + m.x * u, H * (H < 620 ? .52 : .565) + m.y * u];   // where its feet are
  const part = (t, a, b) => Math.max(0, Math.min(1, (t - a) / (b - a)));
  const hump = p => Math.sin(p * Math.PI);
  const rough = n => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); };   // steady "random"

  function paintField() {
    field = document.createElement('canvas');
    field.width = canvas.width;
    field.height = canvas.height;
    const f = field.getContext('2d'), top = H * .4;
    f.scale(canvas.width / W, canvas.width / W);
    const sky = f.createLinearGradient(0, 0, 0, top);
    sky.addColorStop(0, '#3f74b5');
    sky.addColorStop(1, '#cfe6f5');
    f.fillStyle = sky;
    f.fillRect(0, 0, W, H);
    const shape = (color, points) => { f.fillStyle = color; f.beginPath(); points.forEach(([x, y]) => f.lineTo(x, y)); f.fill(); };
    const peak = (x, tall, wide, rock) => {
      shape(rock, [[x - wide, top + 6], [x, top - tall], [x + wide, top + 6]]);
      shape('#fff', [[x, top - tall], [x + wide * .34, top - tall * .66], [x + wide * .14, top - tall * .72], [x, top - tall * .58], [x - wide * .13, top - tall * .73], [x - wide * .34, top - tall * .66]]);
    };
    const step = u * .42;
    for (let x = W / 2 % step - step, i = 0; x < W + step; x += step, i++) peak(x + step * .4, u * (.24 + rough(i) * .1), u * .3, '#8fb0cf');
    for (let x = W / 2 % step - step, i = 9; x < W + step; x += step, i++) peak(x, u * (.15 + rough(i) * .07), u * .25, '#7298be');
    const snow = f.createLinearGradient(0, top, 0, H);
    snow.addColorStop(0, '#e3eff9');
    snow.addColorStop(.35, '#fff');
    snow.addColorStop(1, '#cfe0f0');
    f.fillStyle = snow;
    f.beginPath();
    f.moveTo(0, H);
    for (let x = 0; x <= W + 8; x += 8) f.lineTo(x, top + Math.sin(x / (u * .13)) * u * .008 + Math.sin(x / (u * .3)) * u * .012);
    f.lineTo(W, H);
    f.fill();
    for (let i = 0, n = Math.round(W / u * 9); i < n; i++) {
      const x = (i + rough(i + 3) * .8) / n * W, h = u * (.09 + rough(i + 20) * .07), y = top + u * .02 + rough(i + 40) * u * .02;
      for (let k = 0; k < 3; k++) {
        const w = h * (.2 + k * .09), t = y - h + k * h * .26;
        shape('#2f5d57', [[x - w, t + h * .42], [x, t], [x + w, t + h * .42]]);
        shape('#f4faff', [[x - w * .5, t + h * .2], [x, t], [x + w * .5, t + h * .2], [x, t + h * .15]]);
      }
    }
    // tracks and drifts across the snow
    f.fillStyle = 'rgb(150 182 214 / .3)';
    for (let i = 0; i < 26; i++) { f.beginPath(); f.ellipse(rough(i) * W, top + u * .1 + rough(i + 60) * (H - top), u * (.03 + rough(i + 90) * .09), u * .008, 0, 0, 7); f.fill(); }
  }

  // Where each one is at time t, after its own moves and whatever has hit it.
  function pose(name, t) {
    const m = CAST[name], [x, y] = at(m);
    const p = { x, y: y - (m.float ? (1 + Math.sin(t * 2.1 + m.x * 9)) * m.float * u : 0), lift: 0, turn: 0, squash: 1 + Math.sin(t * 5 + m.x * 20) * .014 };
    const way = m.x < 0 ? 1 : -1;
    ACTS.forEach(a => {
      const q = (t - a.at) / LEN;
      if (q < 0 || q > 1.25) return;
      if (a.by === name) {
        if (a.move === 'rush') {
          const go = hump(part(q, .1, .95)) ** .8, [tx, ty] = at(CAST[a.on]);
          p.x += (tx - way * u * .15 - x) * go;
          p.y += (ty + u * .01 - y) * go;
          p.lift = hump(part(q, .1, .5)) * u * .09;
          p.turn = way * hump(part(q, .1, .6)) * .16;
        } else {
          p.x += way * u * (hump(part(q, .1, .5)) * .035 - hump(part(q, 0, .15)) * .02);
          p.turn = way * hump(part(q, 0, .6)) * .09;
        }
      }
      if (a.on === name) {
        const h = part(q, .48, 1.1);
        if (a.dodge) { p.lift = hump(h) * u * .17; p.x -= way * hump(h) * u * .05; }
        else { p.x -= way * hump(h) * u * .05 - Math.sin(h * 40) * (1 - h) * (h > 0) * u * .012; p.turn = -way * hump(h) * .16; }
      }
    });
    return p;
  }
  const middle = (name, t) => { const p = pose(name, t); return [p.x, p.y - p.lift - CAST[name].size * u * .45]; };

  function dot(color, x, y, r, alpha = 1) { c.globalAlpha = alpha; c.fillStyle = color; c.beginPath(); c.arc(x, y, Math.max(0, r), 0, 7); c.fill(); c.globalAlpha = 1; }
  function burst(x, y, p) {
    if (p <= 0 || p >= 1) return;
    c.save();
    c.translate(x, y);
    c.rotate(.3);
    c.globalAlpha = 1 - p;
    [['#ffb52e', 1], ['#fff', .62]].forEach(([color, k]) => {
      c.fillStyle = color;
      c.beginPath();
      for (let i = 0; i < 16; i++) { const r = u * (.03 + p * .1) * k * (i % 2 ? .45 : 1); c.lineTo(Math.cos(i * Math.PI / 8) * r, Math.sin(i * Math.PI / 8) * r); }
      c.fill();
    });
    c.restore();
  }
  function puff(x, y, p, seed) {
    if (p <= 0 || p >= 1) return;
    for (let i = 0; i < 9; i++) {
      const a = Math.PI * (1 + rough(seed + i)), far = u * (.03 + rough(seed + i + 9) * .1) * Math.sqrt(p);
      dot('#fff', x + Math.cos(a) * far * 1.4, y + Math.sin(a) * far * .8, u * .02 * (1 - p * .4), .95 * (1 - p));
    }
  }
  function effect(a, i, t) {
    const q = (t - a.at) / LEN;
    if (q < 0 || q > 1.4) return;
    const [x0, y0] = middle(a.by, t), [x1, y1] = middle(a.on, a.dodge ? a.at : t), frame = Math.floor(t * 22);
    const along = p => [x0 + (x1 - x0) * p, y0 + (y1 - y0) * p];
    if (a.move === 'bolt' && q > .22 && q < .8) {
      [['#ffcf1f', .02], ['#fffbd1', .008]].forEach(([color, w]) => {
        c.strokeStyle = color;
        c.lineWidth = u * w;
        c.lineJoin = 'round';
        for (let k = 0; k < 2; k++) {
          c.beginPath();
          for (let s = 0; s <= 9; s++) { const [x, y] = along(s / 9), off = s % 9 ? (rough(frame * 13 + s + k * 50) - .5) * u * .13 : 0; c.lineTo(x, y + off); }
          c.stroke();
        }
      });
    }
    if (a.move === 'water' || a.move === 'fire') for (let k = 0; k < 34; k++) {
      const p = (q - .12 - k * .015) / .42;
      if (p < 0 || p > 1) continue;
      const [x, y] = along(p), wave = (rough(k + i * 40) - .5) * u * (a.move === 'fire' ? .1 : .035) * p;
      if (a.move === 'water') { dot('#2f8fe0', x, y + wave - hump(p) * u * .05, u * .02); dot('#c9ecff', x, y + wave - hump(p) * u * .055, u * .009); }
      else { dot(['#ff5a1f', '#ff8a24', '#ffc93c'][k % 3], x, y + wave, u * (.014 + p * .024), .9); }
    }
    if (a.move === 'leaves') for (let k = 0; k < 12; k++) {
      const p = (q - .12 - k * .022) / .42;
      if (p < 0 || p > 1) continue;
      const [x, y] = along(p);
      c.save();
      c.translate(x, y + Math.sin(p * 7 + k) * u * .04);
      c.rotate(t * 14 + k);
      c.fillStyle = k % 2 ? '#4fae4a' : '#8fd05a';
      c.beginPath();
      c.ellipse(0, 0, u * .026, u * .011, 0, 0, 7);
      c.fill();
      c.restore();
    }
    if (a.move === 'orb') {
      const grow = part(q, .05, .25), p = part(q, .25, .6), [x, y] = along(.1 + p * .9);
      if (q > .05 && q < .62) { dot('#4b2a86', x, y, u * .05 * grow, .55); dot('#8d5ad6', x, y, u * .034 * grow); dot('#e3cfff', x - u * .008, y - u * .008, u * .013 * grow); }
    }
    const hit = part(q, .52, .95);
    if (a.dodge) { const [fx, fy] = at(CAST[a.on]); puff(fx, fy, part(q, .5, 1.2), i * 30); }
    else { burst(x1, y1, hit); const [fx, fy] = at(CAST[a.on]); puff(fx, fy, part(q, .55, 1.25), i * 30); }
  }

  const order = Object.keys(CAST).sort((a, b) => CAST[a].y - CAST[b].y);
  function draw(seconds) {
    const t = seconds % LOOP;
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.drawImage(field, 0, 0);
    c.scale(canvas.width / W, canvas.width / W);
    order.forEach(name => {
      const m = CAST[name], p = pose(name, t), s = m.size * u;
      c.fillStyle = 'rgb(70 105 145 / .32)';
      c.beginPath();
      c.ellipse(p.x, at(m)[1] + (p.y > at(m)[1] ? p.y - at(m)[1] : 0), s * .34 * (1 - p.lift / u), s * .07, 0, 0, 7);
      c.fill();
      if (!m.art.complete || !m.art.naturalWidth) return;
      c.save();
      c.translate(p.x, p.y - p.lift);
      c.rotate(p.turn);
      c.scale(m.flip ? -1 : 1, p.squash);
      c.drawImage(m.art, -s / 2, -s * .95, s, s);
      c.restore();
    });
    ACTS.forEach((a, i) => effect(a, i, t));
    for (let i = 0; i < 70; i++) {   // falling snow
      const near = .4 + rough(i) * .6, y = (rough(i + 100) + seconds * .07 * near) % 1;
      dot('#fff', ((rough(i + 200) + Math.sin(seconds * .8 + i) * .012 + 1) % 1) * W, y * H, u * .0085 * near, .9);
    }
  }

  function fit() {
    W = innerWidth;
    H = innerHeight;
    u = Math.min(W * .98, H * (W > H ? .78 : .62));
    const ratio = Math.min(2, devicePixelRatio || 1);
    canvas.width = Math.round(W * ratio);
    canvas.height = Math.round(H * ratio);
    c = canvas.getContext('2d');
    paintField();
  }
  let began = 0, on = false;
  function tick(now) {
    if (!on) return;
    began ||= now;
    draw((now - began) / 1000);
    if (!calm.matches) requestAnimationFrame(tick); else CAST.pikachu.art.decode().then(() => draw(0)).catch(() => {});
  }
  const refit = () => { if (on) { fit(); if (calm.matches) draw(0); } };
  addEventListener('resize', refit);
  // The battle starts over from its first move, so the opening always shows the same thing.
  function start() { on = true; began = 0; fit(); requestAnimationFrame(tick); }
  function leave() { on = false; root.classList.remove('welcome', 'battling'); document.getElementById('start').inert = false; }
  // Keep the title and choices back for a moment, to watch.
  function watch(ms) {
    root.classList.add('battling');
    const done = () => root.classList.remove('battling');
    setTimeout(done, ms);
    canvas.addEventListener('click', done, { once: true });
  }
  if (root.classList.contains('welcome')) {
    document.getElementById('start').inert = true;
    try { sessionStorage.setItem('pokemon-welcomed', '1'); } catch { /* shown again next time */ }
    start();
  }
  return { start, leave, watch, draw, ACTS, LEN };
})();
