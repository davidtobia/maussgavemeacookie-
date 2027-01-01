/* Story, the opening: New Year's Eve in Tokyo, a man with Mentos in a very tall tower, and where one of them ends up. David directed every shot.
   SHOTS is the whole thing in order. Each has how long it lasts and what it draws; the ones with a cam are in the 3D city of pokemon-story-opening-city.js,
   the rest are drawn flat, 600 high. Nobody says anything. */
(() => {
  const S = PokemonStory, M = PokemonMinis, W3 = PokemonWorld, { hex, hold, smooth, hash, place } = W3, { plan, tower, truck, TOWER, lean, worker, shopper, kid, eater, collector, sign, kite } = S.openingCity;
  const SQUIRREL = 417, BIRD = 198, PETS = [25, 133, 58, 37, 39, 1, 7, 4, 50, 54, 175, 183], BUSY = [106, 65, 94, 68, 97, 110, 53, 24];
  const sin = Math.sin, cos = Math.cos, PI = Math.PI, ease = q => smooth(0, 1, q), part = (t, a, b) => hold((t - a) / (b - a), 0, 1), lerp = (a, b, q) => a + (b - a) * q;
  // A throw from a to b. Down is positive in the flat shots and negative in the city.
  const arc3 = (a, b, high, q) => a.map((v, i) => lerp(v, b[i], q) + (i === 1 ? high * 4 * q * (1 - q) : 0)), arc = (a, b, high, q) => arc3(a, b, -high, q);

  /* ---------- sounds ---------- */
  const muted = () => { try { return localStorage.getItem('pokemon-song') === 'off'; } catch { return false; } };
  // Filtered noise. tones: what it moves through. kind: highpass is fizz, bandpass is wind.
  function noise(long, loud, tones, kind = 'bandpass', q = 1) {
    if (muted()) return;
    try {
      const x = PokemonSound.wake(), t = x.currentTime + .01, b = x.createBuffer(1, x.sampleRate * long, x.sampleRate), d = b.getChannelData(0), n = x.createBufferSource(), f = x.createBiquadFilter(), v = x.createGain();
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      n.buffer = b; f.type = kind; f.Q.value = q; tones.forEach((hz, i) => i ? f.frequency.linearRampToValueAtTime(hz, t + long * i / (tones.length - 1)) : f.frequency.setValueAtTime(hz, t));
      v.gain.setValueAtTime(.0001, t); v.gain.linearRampToValueAtTime(loud, t + long * .12); v.gain.linearRampToValueAtTime(.0001, t + long); n.connect(f).connect(v).connect(x.destination); n.start(t);
    } catch { /* no sound */ }
  }
  const fizz = (long = 1.8, loud = .05) => noise(long, loud, [7000, 3600], 'highpass'), howl = () => noise(3.6, .3, [300, 760, 380, 900, 340], 'bandpass', 7), rush = (long = 1) => noise(long, .14, [300, 1500, 400]), smash = () => { noise(.7, .2, [5200, 2600], 'highpass'); M.sound('chime'); M.sound('punch'); };

  /* ---------- things drawn flat ---------- */
  // Colors from y0 down to y1, from x0 to x1.
  function wash(k, x0, x1, y0, y1, ...colors) { const g = k.c.createLinearGradient(0, y0, 0, y1); colors.forEach((v, i) => g.addColorStop(i / (colors.length - 1), v)); k.c.fillStyle = g; k.c.fillRect(x0, y0, x1 - x0, y1 - y0 + 1); }
  // Looks at x, y from a distance, maybe tipped over a bit.
  function look(k, W, x, y, zoom, roll, draw) { const { c } = k; c.save(); c.translate(W / 2, 300); c.rotate(roll); c.scale(zoom, zoom); c.translate(-x, -y); draw(); c.restore(); }
  function mento(k, x, y, r = 11, turn = 0) { const { c } = k; c.save(); c.translate(x, y); c.rotate(turn); k.oval('#1c1830', 0, 0, r + 2.5, r * .72 + 2.5); k.oval('#b8c8d8', 0, 1.5, r, r * .7); k.oval('#fff', 0, -1, r, r * .62); k.oval('#e4f0fa', -r * .25, -r * .2, r * .45, r * .2); c.restore(); }
  // Foam: white and tan bubbles along a line, always the same ones.
  function foam(k, pts, r, t = 0, n = 5) { for (const tan of [1, 0]) pts.forEach(([x, y], i) => { for (let j = 0; j < n; j++) { const a = hash(i, j) * 6.3, d = hash(j, i * 1.7) * r * .8, s = r * (.35 + hash(i + j, 3) * .5); k.oval(tan ? '#c89a6a' : hash(i * 3, j) < .3 ? '#f0dcc0' : '#fffaf0', x + cos(a) * d + tan * 1.5, y + sin(a) * d * .7 + sin(t * 3 + i + j) * .8 + tan * 2.5, s, s * .86); } }); }
  // A glass of soda standing on y. full: how high the soda is. head: how much foam is on top, over 1 runs over.
  function glass(k, x, y, t, { full = .78, head = 0, over = 0, w = 31, h = 98 } = {}) {
    const { c } = k, top = y - h, b = w * .78, at = q => b + (w - b) * q; k.oval('rgba(0,0,0,.35)', x + 6, y, w * 1.15, 7);
    const shape = (q, color) => k.poly(color, [x - at(q), y - h * q], [x + at(q), y - h * q], [x + b, y], [x - b, y]);
    k.poly('rgba(200,224,240,.28)', [x - w - 3, top], [x + w + 3, top], [x + b + 3, y + 3], [x - b - 3, y + 3]); shape(full, '#4a1c14'); k.poly('#7a3420', [x - at(full), y - h * full], [x + at(full) * .2, y - h * full], [x, y], [x - b, y]);
    for (let i = 0; i < 9; i++) { const q = (t * (.35 + hash(i, 1) * .5) + hash(i, 2)) % 1; k.oval('rgba(255,220,180,.6)', x + (hash(i, 4) - .5) * b * 1.7, y - 4 - q * (h * full - 6), 1.8, 1.8); }
    if (head > .02) { const r = at(full), up = Math.min(1.25, head) * h * (1 - full) + 4; c.save(); c.beginPath(); c.rect(x - w - 1, top - 40, w * 2 + 2, h + 40); c.clip(); k.round('#f6e4c8', x - r, y - h * full - up, r * 2, up + 3, 5); foam(k, Array.from({ length: 6 }, (_, i) => [x - r + 5 + i * (r * 2 - 10) / 5, y - h * full - up + 2]), 9, t); c.restore(); }
    if (over > .01) for (const q of [-1, 1]) foam(k, Array.from({ length: Math.ceil(over * 9) }, (_, i) => [x + q * (w + 2 - i * .8), top + 2 + i * 11.4]), 9, t);
    k.line('rgba(255,255,255,.75)', 3, [x - w + 7, top + 8], [x - b + 5, y - 12]); k.line('rgba(235,246,255,.85)', 2.5, [x - w - 2, top], [x - b - 2, y + 2], [x + b + 2, y + 2], [x + w + 2, top]); c.strokeStyle = 'rgba(235,246,255,.9)'; c.lineWidth = 2.5; c.beginPath(); c.ellipse(x, top, w + 2, 4.5, 0, 0, 7); c.stroke();
  }
  // His hand, coming in from the left, with the fingers at x, y. flick: 0 to 1 as it lets go.
  function hand(k, x, y, flick, holds) {
    const { c } = k; c.save(); c.translate(x, y); c.rotate(-.1 - sin(flick * PI) * .5); c.scale(1.15, 1.15); const s = '#b8a89c', d = '#0c0a18';
    k.poly('#05060b', [-334, -40], [-84, -35], [-84, 39], [-334, 76]); k.poly('#2c3048', [-330, -34], [-88, -30], [-88, 34], [-330, 70]); k.poly('#434866', [-330, -34], [-88, -30], [-88, -14], [-330, -12]); k.round('#e8e6e0', -96, -27, 24, 58, 5); k.round('#d8a838', -90, 12, 9, 9, 2);
    for (const [w, col] of [[7, d], [0, s]]) { k.line(col, 30 + w, [-66, 2], [-46, 2]); k.line(col, 15 + w, [-46, -10], [-22, -18], [-3, -7]); k.line(col, 14 + w, [-46, 14], [-22, 19], [-3, 7]); k.line(col, 13 + w, [-48, -2], [-30, 6], [-26, 14]); }
    k.line('#c0b0a4', 5, [-44, -14], [-23, -21]); k.oval('#d8ccc0', 0, -6, 5, 3.4); if (holds) mento(k, 5, 0, 11); c.restore();
  }
  // Him, as nothing but a dark shape, standing on y and s high.
  function shape(k, x, y, s, color, { arm = 0, tie = 0 } = {}) {
    const { c } = k; c.save(); c.translate(x, y); c.scale(s / 200, s / 200); k.poly(color, [-25, 0], [-22, -92], [22, -92], [25, 0], [5, 0], [0, -78], [-5, 0]); k.poly(color, [-44, -146], [-16, -161], [16, -161], [44, -146], [34, -76], [-34, -76]);
    k.line(color, 14, [-38, -143], [-44, -112], [-18, -92]); if (arm) k.line(color, 13, [38, -143], [56, -138 - arm * 14], [84, -138 - arm * 18]); else k.line(color, 14, [38, -143], [44, -112], [18, -92]);
    k.poly(color, [-7, -156], [-7, -170], [7, -170], [7, -156]); k.poly(color, [-16, -184], [-13, -200], [6, -205], [19, -197], [16, -176], [6, -163], [-6, -163], [-15, -174]); k.poly(color, [10, -203], [24, -202], [17, -190]); if (tie) k.poly('#a02830', [2, -156], [8, -154], [-30 - sin(tie * 11) * 9, -140 + cos(tie * 9) * 12], [-38 - sin(tie * 11) * 9, -150 + cos(tie * 9) * 12]); c.restore();
  }
  // His face, close. Everything above the mouth stays dark. smile 0 to 1, glint 0 to 1 on the glasses.
  function face(k, smile, glint, t) {
    const { c } = k; k.poly('#0a0b12', [-300, 330], [-250, 176], [-70, 118], [70, 118], [250, 176], [300, 330], [300, 700], [-300, 700]); k.poly('#d8d8d4', [-56, 122], [0, 200], [56, 122], [44, 96], [-44, 96]); k.poly('#7a1c26', [-15, 168], [15, 168], [40, 620], [-40, 620]); k.poly('#5e141d', [-17, 152], [17, 152], [13, 182], [-13, 182]);
    const jaw = [[-98, -130], [-102, -10], [-84, 62], [-38, 116], [38, 116], [84, 62], [102, -10], [98, -130]]; k.poly('#06070c', ...jaw.map(([x, y]) => [x * 1.045, y * 1.03 + 1])); k.poly('#8a7f84', ...jaw); k.poly('#6f656e', [102, -10], [84, 62], [38, 116], [14, 116], [50, 60], [66, -10]);
    k.line('#57505c', 4, [-58, 20], [-50, 44]); k.line('#57505c', 4, [58, 20], [50, 44]); k.line('#57505c', 4, [-9, 90], [9, 90]);
    // The mouth: a flat line that curls up at both ends until there are teeth.
    const w = 30 + smile * 26, up = smile * 24, low = 8 + smile * 15, y = 52, mouth = () => { c.moveTo(-w, y - up); c.quadraticCurveTo(0, y + 6 + smile * 3, w, y - up); c.quadraticCurveTo(0, y + 6 + low * 2.4 * smile, -w, y - up); };
    if (smile > .06) { k.fill('#f4f0dc', mouth); c.save(); c.beginPath(); mouth(); c.clip(); for (let i = -5; i <= 5; i++) k.line('#a89c90', 2, [i * 10 + 5, y - 30], [i * 9 + 4, y + 46]); c.restore(); } c.strokeStyle = '#2a2028'; c.lineWidth = 5; c.lineCap = 'round'; c.beginPath(); if (smile > .06) { mouth(); } else { c.moveTo(-w, y); c.lineTo(w, y); } c.stroke(); k.line('#57505c', 4, [-w - 9, y - up - 8], [-w - 3, y - up + 5]); k.line('#57505c', 4, [w + 9, y - up - 8], [w + 3, y - up + 5]);
    // The dark that covers the rest.
    const g = c.createLinearGradient(0, -40, 0, 34); g.addColorStop(0, '#05060b'); g.addColorStop(.62, 'rgba(5,6,11,.97)'); g.addColorStop(1, 'rgba(5,6,11,0)'); c.fillStyle = g; c.fillRect(-108, -160, 216, 196); k.poly('#05060b', [-112, -60], [-116, -170], [-60, -214], [30, -226], [104, -196], [134, -214], [118, -150], [112, -60]);
    if (glint > 0) { c.globalAlpha = glint; for (const q of [-1, 1]) k.poly('#f4f8ff', [q * 18, -14], [q * 72, -24], [q * 66, -14], [q * 20, -6]); k.glow(-44, -16, 60, '220,235,255', .5); k.glow(44, -16, 60, '220,235,255', .5); c.globalAlpha = 1; }
  }
  const dark = (k, x0, x1) => { wash(k, x0, x1, -700, 440, '#0d0e18', '#2a2436'); for (let i = 0; i < 14; i++) k.poly('rgba(255,190,110,.075)', [x0, -380 + i * 74], [x1, -520 + i * 74], [x1, -488 + i * 74], [x0, -348 + i * 74]); };

  /* ---------- the table ---------- */
  // Where each thing stands, and when its Mento leaves the hand, touches the table and gets there.
  const SPOTS = [300, 660, 1080, 1520], OFF = .55, TOUCH = .95, IN = 1.45, REACH = 172;
  const way = (t, x, top) => { const h = [x - REACH + 8, 300], b = [x - REACH * .46, 424]; if (t < OFF) return null; if (t < TOUCH) return arc(h, b, 46, part(t, OFF, TOUCH)); return arc(b, [x, top], 92, part(t, TOUCH, IN)); };
  function table(k, W, t, at, n, kept) {
    const x = SPOTS[n], { c } = k, zoom = n === 2 ? hold(W / 480, .57, 1.15) : hold(W / 440, .7, 1.3), close = ease(part(t, IN - .3, IN + .9)), shake = n === 3 && t > 1.9 ? sin(t * 50) * 3 * part(t, 1.9, 3) : 0;
    const from = n ? SPOTS[n - 1] : x - 190, cx = lerp(lerp(from, x - 92, ease(part(t, 0, .5))), x - 12, close);
    look(k, W, cx + shake, lerp(286, n === 2 ? 300 : 318, close), zoom * (1 + close * (n === 2 ? .06 : .24)), 0, () => {
      dark(k, -500, 2300);
      // His shadow on the wall, following along.
      shape(k, cx - 120, 640, 640 + sin(t) * 4, 'rgba(4,4,10,.6)');
      k.box('#3a2018', -600, 430, 3000, 400); k.box('#6a3c28', -600, 428, 3000, 13); k.box('rgba(255,200,140,.25)', -600, 428, 3000, 3);
      // More Mentos, lined up in rows.
      for (let j = 0; j < 5; j++) { const Y = 474 + j * 42 + j * j * 5, gap = 50 + j * 12; for (let X = Math.floor((cx - 700) / gap) * gap; X < cx + 700; X += gap) mento(k, X, Y, 8 + j * 1.9); }
      // More glasses in a row behind, all exactly as far apart.
      c.globalAlpha = .45; for (let i = 0; i < 24; i++) { const X = 20 + i * 84; if (Math.abs(X - 1080) > 180 && Math.abs(X - 1520) > 120 && X < 1500) glass(k, X, 424, t + i, { w: 19, h: 62 }); } c.globalAlpha = 1;
      kept.forEach((draw, i) => draw(k, n === i ? t : n > i ? 99 : -1, SPOTS[i], t));
      const p = way(t, x, [332, 332, 228, 196][n]); let show = p && t < IN ? p : null;
      // The second one hits the rim and goes up again before it drops in.
      if (n === 1 && p) { if (t >= IN && t < IN + .62) show = arc([x - 31, 331], [x + 3, 338], 74, part(t, IN, IN + .62)); else if (t < IN) show = t < TOUCH ? p : arc([x - REACH * .46, 424], [x - 31, 331], 92, part(t, TOUCH, IN)); }
      if (show) mento(k, show[0], show[1], 11, t * 13);
      hand(k, x - REACH - ease(part(t, IN, IN + .6)) * 190, 300, part(t, OFF - .16, OFF + .24), t < OFF);
    });
    at(OFF, () => M.sound('flick')); at(TOUCH, () => M.sound('boing'));
  }
  const fade = (t, up, down) => ease(part(t, 0, up)) * (1 - ease(part(t, down, down + 1)));
  const KEPT = [
    (k, t, x, now) => { const q = t - IN; glass(k, x, 430, now, { head: q > 0 ? fade(q, .7, 1.1) * .9 : 0 }); },
    (k, t, x, now) => { const q = t - IN - .62, over = q > 0 ? ease(part(q, .35, 1)) : 0; if (over) { k.oval('#8a5638', x, 434, 74 * over, 9 * over); foam(k, Array.from({ length: 9 }, (_, i) => [x - 60 * over + i * 15 * over, 434]), 8 * over, now); } glass(k, x, 430, now, { head: q > 0 ? fade(q, .4, 1.7) * 1.25 : 0, over: over * (1 - ease(part(q, 1.9, 2.8)) * .75) }); },
    volcano, globe];
  // A model volcano with a glass in the top. The foam comes down both sides and takes the houses with it.
  function volcano(k, t, x, now) {
    const { c } = k, q = t - IN, run = q > .25 ? Math.min(1.12, (q - .25) * .44) : 0, slope = (s, u) => [x + s * (34 + 156 * u ** 1.12), 246 + 184 * u];
    k.oval('rgba(0,0,0,.4)', x + 8, 432, 214, 12); k.round('#4f7a44', x - 214, 422, 428, 12, 6); glass(k, x, 312, now, { head: q > 0 ? 1.2 * part(q, 0, .3) : 0, w: 25, h: 74 });
    k.poly('#5a3a2e', [x - 190, 430], [x - 122, 356], [x - 70, 292], [x - 36, 246], [x - 24, 254], [x - 8, 249], [x + 10, 255], [x + 24, 249], [x + 36, 246], [x + 72, 296], [x + 120, 352], [x + 190, 430]); k.poly('#7a5240', [x - 190, 430], [x - 122, 356], [x - 70, 292], [x - 36, 246], [x - 26, 253], [x - 44, 330], [x - 66, 430]); k.poly('#4a2e26', [x + 190, 430], [x + 120, 352], [x + 96, 326], [x + 104, 380], [x + 130, 430]);
    for (let i = 0; i < 9; i++) { const s = i % 2 ? 1 : -1, [a, b] = slope(s, .2 + i * .085); k.poly('#3f7a48', [a - s * 24, b + 18], [a - s * 31, b + 2], [a - s * 38, b + 18]); }
    if (run) { for (const s of [-1, 1]) foam(k, Array.from({ length: Math.ceil(run * 17) }, (_, i) => { const u = i / 16, [a, b] = slope(s, Math.min(u, 1)); return [a + (u > 1 ? s * (u - 1) * 250 : 0) - s * 5, b - 2]; }), 15 + run * 3, now, 7); foam(k, Array.from({ length: 6 }, (_, i) => [x - 30 + i * 12, 243 - sin(now * 9 + i) * 3]), 13, now); for (let i = 0; i < 14; i++) { const p = (now * 1.1 + hash(i, 8)) % 1; if (q < 3) k.oval('#fffaf0', x + (hash(i, 5) - .5) * 130 * p, 240 - sin(p * PI) * (50 + hash(i, 6) * 60), 5, 5); } }
    for (const s of [-1, 1]) for (const [i, u] of [.27, .5, .72, .93].entries()) {
      const [a, b] = slope(s, u), hit = (u + .02) / .44 + .25, h = q - hit, color = ['#e8b0a0', '#a8c8e0', '#f0d890', '#c0e0b0'][i], roll = h > 0 ? h : 0, X = a + s * (Math.min(roll, 1.3) * 62 + 6), Y = Math.min(428, b + Math.min(roll, 1.3) * 78 - sin(hold(roll * 2.4, 0, PI)) * 26);
      c.save(); c.translate(X, Y); c.rotate(h > 0 ? s * Math.min(roll * 3.6, 2.5 + i * .2) : 0); k.round('#1c1830', -15, -26, 30, 28, 2); k.box(color, -13, -24, 26, 24); k.poly('#1c1830', [-20, -23], [0, -44], [20, -23]); k.poly(['#c04030', '#4060a8'][i % 2], [-16, -25], [0, -40], [16, -25]); k.box('#fff4c0', -8, -18, 7, 8); k.box('#6a4430', 3, -15, 7, 15); c.restore();
    }
  }
  const LAND = [[-60, -34, 30, 22], [-40, 6, 15, 30], [14, -38, 24, 17], [22, 8, 22, 32], [74, -30, 38, 26], [96, 26, 17, 13], [150, -36, 30, 20], [-110, 30, 20, 15]];
  function globe(k, t, x, now) {
    const { c } = k, q = t - IN, mad = q > .25 ? ease(part(q, .25, 1.4)) : 0, tip = .4 + sin(now * 31) * .17 * mad + sin(now * 7) * .2 * mad, R = 84, cy = 284, move = now * 12 + (q > .25 ? (q - .25) ** 2 * 120 : 0);
    k.oval('rgba(0,0,0,.4)', x + 6, 432, 84, 9); k.poly('#8a5a2c', [x - 62, 430], [x + 62, 430], [x + 44, 412], [x - 44, 412]); k.box('#c9a23c', x - 6, 380, 12, 34);
    c.save(); c.translate(x + sin(now * 43) * 3 * mad, cy); c.strokeStyle = '#c9a23c'; c.lineWidth = 8; c.beginPath(); c.arc(0, 0, R + 15, .4 - .2, PI - .2 + .4); c.stroke(); c.rotate(tip); k.line('#e8c860', 7, [0, -R - 16], [0, R + 18]); k.oval('#1c1830', 0, 0, R + 4, R + 4); c.beginPath(); c.arc(0, 0, R, 0, 7); c.clip(); wash(k, -R, R, -R, R, '#58b0e0', '#2f78b8');
    for (const [a, b, w, h] of LAND) { const X = ((a + move + 200) % 290 + 290) % 290 - 145, s = Math.sqrt(Math.max(0, 1 - (X / 120) ** 2)); if (s > .1) { k.oval('#3f8a50', X * .84, b, w * s, h); k.oval('#6ab860', X * .84 - 2, b - 3, w * s * .82, h * .8); } }
    for (const a of [-50, 0, 50]) { c.strokeStyle = 'rgba(255,255,255,.28)'; c.lineWidth = 2; c.beginPath(); c.ellipse(0, a, Math.sqrt(R * R - a * a), 7, 0, 0, 7); c.stroke(); } k.oval('rgba(255,255,255,.3)', -32, -36, 22, 14); k.oval('#14121f', 0, -R + 9, 19, 8); c.restore();
    if (mad) for (let i = 0; i < 6; i++) { const a = -2.7 + i * .47 + sin(now * 20) * .05, r = R + 32 + (now * 40 + i * 9) % 18; k.line('#ffe28c', 5, [x + cos(a) * r, cy + sin(a) * r], [x + cos(a) * (r + 17), cy + sin(a) * (r + 17)]); }
  }

  /* ---------- high up in the tower ---------- */
  // The whole city, tiny, outside a wall of glass.
  function view(k, x0, x1, y, t) { wash(k, x0, x1, -900, y, '#2f6cb0', '#5a9ad8', '#cfe2ee'); for (let j = 0; j < 4; j++) for (let x = x0; x < x1; x += 19 - j * 2) { const n = hash(x, j), h = (10 + n * 30) * (1 + j * .35); k.box(['#a8b8cc', '#8fa0b8', '#76889f', '#5c6c84'][j], x, y - 46 + j * 24 - h, 17 - j, h + 60); } k.box('#5c6c84', x0, y + 30, x1 - x0, 500); k.poly('#b8c0dc', [x0 + 90, y - 62], [x0 + 190, y - 122], [x0 + 216, y - 122], [x0 + 330, y - 62]); k.poly('#fff', [x0 + 163, y - 106], [x0 + 190, y - 122], [x0 + 216, y - 122], [x0 + 243, y - 106], [x0 + 218, y - 110], [x0 + 200, y - 102]); }
  function office(k, W, t) {
    look(k, W, 0, 290 - t * 4, hold(W / 560, .74, 1.1) * (1 + t * .06), sin(t * 1.25) * .045, () => {
      view(k, -800, 800, 440, t); for (let x = -780; x <= 800; x += 195) k.box('#12131e', x - 7, -300, 14, 790); k.box('#12131e', -900, 120, 1800, 10); k.box('#12131e', -900, 476, 1800, 20); k.box('#1a1a28', -900, 490, 1800, 500); k.poly('rgba(200,220,240,.13)', [-170, 496], [170, 496], [330, 900], [-330, 900]);
      shape(k, 0, 560, 390, '#07080f');
      // A lamp hanging from the ceiling shows which way is down.
      const a = -sin(t * 1.25) * .1; k.line('#12131e', 4, [150, -300], [150 + sin(a) * 430, 120]); k.poly('#12131e', [126 + sin(a) * 430, 146], [174 + sin(a) * 430, 146], [162 + sin(a) * 430, 116], [138 + sin(a) * 430, 116]);
    });
    k.vignette('4,4,12', .55);
  }
  // From the side: him at the left, the window at the right.
  function sill(k, W, t, open, arm, thrown) {
    look(k, W, 60, 300, hold(W / 470, .72, 1.15), sin(t * 1.25) * .03, () => {
      k.box('#171824', -900, -400, 1000, 1200); dark(k, -900, 100); view(k, 108, 1100, 470, t); k.box('#171824', -900, 520, 1000, 500); k.box('#0c0d16', 84, 430, 30, 500); k.box('#0c0d16', 84, -400, 30, 520);
      // The pane slides up and the wind comes in.
      const y = 120 - open * 250; k.box('rgba(190,220,240,.4)', 94, y, 10, 312); k.box('#3a3c50', 90, y + 300, 18, 14); k.box('#3a3c50', 90, y, 18, 10);
      if (open > .1) { for (let i = 0; i < 13; i++) { const q = (t * 1.9 + hash(i, 1)) % 1, yy = 130 + hash(i, 2) * 300, x = 420 - q * 900; k.line(`rgba(255,255,255,${.6 * open * (1 - Math.abs(q - .5) * 1.4)})`, 3, [x, yy], [x + 60, yy - 5], [x + 110, yy + 3]); } for (let i = 0; i < 9; i++) { const q = (t * .8 + hash(i, 5)) % 1, { c } = k; c.save(); c.translate(40 - q * 620, 470 - sin(q * 4 + i) * 190 * open - 60); c.rotate(t * 5 + i); c.scale(1, cos(t * 9 + i)); k.box('#d8d4c8', -15, -20, 30, 40); c.restore(); } }
      const reach = Math.max(arm, open < 1 && open > 0 ? .7 : 0); shape(k, -20, 560, 420, '#06070d', { arm: reach, tie: open > .1 ? t : 0 });
      if (thrown > 0) { const [x, yy] = arc([156, 240], [460, 600], 90, thrown); mento(k, x, yy, 10, t * 14); } else if (arm) mento(k, 158, 250 - arm * 36, 9);
    });
  }

  /* ---------- the man with the shopping ---------- */
  function street(k, W, t) {
    wash(k, -700, 900, -400, 440, '#5cacec', '#e0f0f4'); [['#e8c8a8', '#d8402f', '福袋', 'Lucky bags for New Year\u2019s'], ['#c8d8e4', '#3f74cc', '寿司', 'Sushi'], ['#f0e0c8', '#38a060', '年越しそば', 'New Year\u2019s Eve soba'], ['#d8c8e0', '#c86018', '餅', 'Rice cakes']].forEach(([wall, color, ja, en], i) => { const x = -460 + i * 245; k.box(wall, x, -60, 237, 500); for (let j = 0; j < 3; j++) k.box('#8cb0cc', x + 22 + j * 70, 6, 50, 56); k.box('#fff0c8', x + 12, 236, 213, 190); k.box('#b88458', x + 12, 356, 213, 70); for (let j = 0; j < 7; j++) k.box(j % 2 ? '#fff' : color, x + 4 + j * 33, 200, 33, 40); k.round(color, x + 66, 112, 110, 64, 6); k.sign(ja, en, x + 121, 145, ja.length > 3 ? 20 : 38); for (let j = 0; j < 5; j++) k.oval(['#f8d038', '#e86050', '#60b870'][j % 3], x + 36 + j * 40, 350, 14, 11); });
    k.box('#b8b8c4', -600, 426, 1400, 400); k.box('#a4a4b2', -600, 426, 1400, 8);
  }
  function buyer(k, t, who) {
    const { c } = k, skin = '#f0c8a0', coat = '#3f8ad0', d = '#1c1830', down = ease(part(t, 1.5, 2.3)) * (1 - ease(part(t, 2.5, 2.9)) * .9), dig = part(t, 2.7, 3.5), up = ease(part(t, 3.6, 4.2)), eat = ease(part(t, 5.1, 5.9)), gone = t > 6.25, bob = sin(t * 2) * 2 + down * 52;
    const bags = (x, y) => { for (const [a, col] of [[-26, '#e8402f'], [20, '#f8d038']]) { k.line(d, 4, [x + a - 14, y + 20], [x + a, y - 4], [x + a + 14, y + 20]); k.round(d, x + a - 30, y + 16, 60, 78, 4); k.round(col, x + a - 27, y + 19, 54, 72, 3); k.oval('#fff', x + a, y + 54, 14, 14); } }, floor = ease(part(t, 1.5, 2.25));
    k.oval('rgba(20,16,40,.25)', 0, 560, 110, 13); for (const q of [-1, 1]) { k.line(d, 50, [q * 26, 400 + bob * .6], [q * (30 + down * 16), 470], [q * 32, 546]); k.line('#4a4a58', 41, [q * 26, 400 + bob * .6], [q * (30 + down * 16), 470], [q * 32, 546]); k.round(d, q * 34 - 29, 538, 58, 24, 10); k.round('#f4f0e8', q * 34 - 26, 541, 52, 17, 8); }
    c.save(); c.translate(0, bob);
    k.round(d, -77, 212, 154, 208, 42); k.round(coat, -72, 217, 144, 198, 38); for (let y = 262; y < 400; y += 44) k.box('rgba(16,40,90,.22)', -72, y, 144, 5); k.line('#2a68a8', 5, [0, 226], [0, 412]); k.round('#2f72b4', 14, 274, 46, 48, 6); k.box('#245c96', 14, 274, 46, 8);
    if (t > .62 && t < 3.5) { c.save(); c.beginPath(); c.rect(0, 200, 100, 76); c.clip(); mento(k, 37, 273, 10); c.restore(); }
    // The head: looks down, smiles, then can't believe it.
    const nod = part(t, .7, 1.1) * (1 - part(t, 3.5, 3.9)) * 9, wow = part(t, 6.3, 6.5); k.round('#f4f0e0', -46, 200, 92, 30, 15); k.oval(d, 0, 146 + nod, 67, 73); k.oval(skin, 0, 146 + nod, 62, 68); k.oval(skin, -63, 150 + nod, 11, 15); k.oval(skin, 63, 150 + nod, 11, 15); k.fill('#3a2a26', () => { c.moveTo(-66, 142 + nod); c.bezierCurveTo(-76, 48, 76, 48, 66, 142 + nod); c.bezierCurveTo(44, 96, -20, 120, -66, 142 + nod); });
    const shut = up > .5 && !gone && t < 5.9; for (const q of [-1, 1]) { const X = q * 24, Y = 150 + nod * 1.7; if (shut) { c.strokeStyle = d; c.lineWidth = 5; c.beginPath(); c.arc(X, Y + 4, 10, 3.5, 5.9); c.stroke(); } else { if (wow) k.oval('#fff', X, Y, 15 * wow, 17 * wow); k.oval(d, X + (wow ? 4 : 0), Y, wow ? 5 : 6.5, wow ? 6 : 8.5); if (!wow) k.oval('#fff', X + 2, Y - 3, 2.4, 2.4); } k.oval('rgba(240,120,110,.4)', q * 42, 172 + nod, 11, 7); k.line('#3a2a26', 5, [X - 11, Y - 22 - wow * 9], [X + 11, Y - 22 - wow * 9]); }
    const Y = 182 + nod; if (wow) k.oval('#7a2a28', 0, Y + 5, 11, 15 * wow); else if (eat > .25) { k.oval('#7a2a28', 0, Y + 4, 17 * eat, 17 * eat); k.oval('#e87878', 0, Y + 11 * eat, 10 * eat, 6 * eat); } else if (up > .3 || t < .5) k.fill('#7a2a28', () => { c.arc(0, Y - 4, 19, .1, 3.04); }); else k.line('#7a2a28', 5, [-9, Y + 2], [9, Y + 2]);
    // Arms. The left one keeps the bags until they're on the ground, the right one goes to the pocket, up and to the mouth.
    const put = ease(part(t, 2.3, 2.7)), L = [lerp(-98, -92, put), lerp(380, 372, put)], low = [98, 380], pocket = [40, 282], air = [88, 176], lips = [26, 190], r = t < 2.6 ? low : t < 3.6 ? [lerp(low[0], pocket[0], ease(part(t, 2.6, 2.9))) + sin(dig * 30) * 4 * (dig < 1 ? 1 : 0), lerp(low[1], pocket[1], ease(part(t, 2.6, 2.9)))] : eat ? [lerp(air[0], lips[0], eat), lerp(air[1], lips[1], eat)] : [lerp(pocket[0], air[0], up), lerp(pocket[1], air[1], up)];
    if (t < 2.3) { bags(L[0], L[1] - 4 + down * 2); bags(low[0], low[1] - 4 + down * 2); }
    const limb = (x, y, a, b, bend) => { const m = [(x + a) / 2 + bend, (y + b) / 2 + 20]; for (const [col, w] of [[d, 43], [coat, 34]]) k.line(col, w, [x, y], m, [a, b]); k.oval(d, a, b, 20, 20); k.oval(skin, a, b, 16, 16); };
    limb(-58, 246, ...L, -18); limb(58, 246, ...r, t > 2.7 ? 52 : 18); if (t > 3.4 && !gone) mento(k, r[0] - 12, r[1] - 15, 13);
    c.restore(); if (t >= 2.3) { bags(-112, 472); bags(124, 472); }
    // In from the left, straight into the pocket. Later, the bird.
    if (t < .62) { const p = arc([-420, 40], [37, 268], 90, part(t, 0, .62)); mento(k, p[0], p[1], 11, t * 15); }
    const b = part(t, 5.85, 6.9); if (b > 0) { const X = lerp(430, -430, b), y = 190 - Math.abs(b - .38) * 330; k.mon(who, X, y + 80, 170, { shadow: false, turn: (b - .38) * .7, tall: 1 + sin(t * 30) * .14 }); if (gone) mento(k, X - 62, y - 8, 12); }
    if (wow) for (let i = 0; i < 4; i++) { const q = part(t, 6.25, 7.5), a = i * 1.7; k.poly('#3a3850', [60 - q * 60 * cos(a) * 2, 150 + q * 200 + i * 9], [70 - q * 120 * cos(a), 140 + q * 200 + i * 9], [78 - q * 120 * cos(a), 156 + q * 200 + i * 9]); }
  }

  /* ---------- the old building ---------- */
  function outside(k, W, t, bird, at) {
    const zoom = hold(W / 520, .74, 1.1), P = [[130, 20], [66, 214], [136, 262], [60, 306], [-76, 262]], T = [.55, .95, 1.25, 1.55, 1.95]; let m = null; for (let i = 0; i < 4; i++) if (t >= T[i] && t < T[i + 1]) m = arc(P[i], P[i + 1], [10, 34, 24, 64][i], part(t, T[i], T[i + 1]));
    look(k, W, lerp(40, -46, ease(part(t, .6, 1.9))), lerp(200, 262, ease(part(t, .3, 1.4))), zoom * (1 + ease(part(t, 1.5, 2.2)) * .5), 0, () => {
      wash(k, -900, 900, -500, 800, '#6e7278', '#b0aeaa'); for (let i = 0; i < 9; i++) k.box(['#6c6f76', '#77767a', '#62656d'][i % 3], -560 + i * 130, 210 - hash(i, 2) * 70, 120, 500); k.oval('rgba(70,70,78,.5)', 260, 60, 130, 26); k.oval('rgba(70,70,78,.4)', -260, 20, 170, 30);
      // Stained walls, a tin roof, the window and the iron stairs.
      k.box('#8c8270', -250, 150, 300, 560); for (let y = 168; y < 700; y += 20) k.box('rgba(40,34,26,.18)', -250, y, 300, 3); k.poly('rgba(50,42,34,.3)', [-226, 150], [-178, 150], [-188, 420], [-206, 380]); k.poly('rgba(50,42,34,.25)', [-20, 330], [26, 330], [14, 590], [-4, 520]); k.poly('#54433c', [-276, 156], [-246, 112], [50, 112], [78, 156]); for (let x = -252; x < 60; x += 20) k.line('#3e322e', 3, [x + 6, 114], [x - 6, 154]);
      k.box('#4a3e30', -146, 196, 138, 128); k.box('#3a4048', -138, 204, 122, 112); k.box('#6c7680', -138, 204, 57, 112); k.box('#7a8490', -74, 204, 58, 112); k.poly('rgba(255,255,255,.18)', [-66, 316], [-44, 204], [-30, 204], [-52, 316]); k.box('#4a3e30', -81, 204, 7, 112); k.box('#4a3e30', -156, 322, 158, 10); k.box('#a8a8a0', -236, 356, 70, 46); k.oval('#6c6c68', -214, 379, 17, 17); for (const [x, y] of [[-120, 420], [-64, 420]]) { k.box('#4a3e30', x - 4, y - 4, 44, 64); k.box('#3a4048', x, y, 36, 56); }
      if (t > T[4]) { const q = [-60, 262]; k.poly('#14161c', ...Array.from({ length: 11 }, (_, i) => { const a = i / 11 * 6.28, r = i % 2 ? 9 : 17; return [q[0] + cos(a) * r, q[1] + sin(a) * r]; })); for (let i = 0; i < 7; i++) { const a = i * .9; k.line('#eef4fa', 1.6, [q[0] + cos(a) * 15, q[1] + sin(a) * 15], [q[0] + cos(a + .2) * 32, q[1] + sin(a + .2) * 32]); } for (let i = 0; i < 12; i++) { const s = t - T[4], a = hash(i, 1) * 6.28; k.poly('rgba(226,240,250,.9)', [q[0] + cos(a) * s * 130, q[1] + sin(a) * s * 90 + s * s * 260], [q[0] + 7 + cos(a) * s * 130, q[1] + 3 + sin(a) * s * 90 + s * s * 260], [q[0] + 2 + cos(a) * s * 130, q[1] + 9 + sin(a) * s * 90 + s * s * 260]); } }
      const iron = '#5a3c34', shake = (i => i > 0 ? sin((t - i) * 60) * 2.5 * Math.max(0, 1 - (t - i) * 4) : 0)(T.slice(1, 4).reverse().find(x => t > x) || 0); k.box(iron, 46, 322 + shake, 150, 9); for (let i = 0; i < 12; i++) { k.box(iron, 196 - i * 13, 330 + i * 24 + shake, 30, 6); } k.line(iron, 6, [214, 332 + shake], [60, 620]); k.line(iron, 5, [50, 226 + shake], [196, 226 + shake], [214, 240 + shake]); for (let x = 54; x < 200; x += 24) k.line(iron, 3, [x, 226 + shake], [x, 322 + shake]); k.line(iron, 6, [50, 322], [50, 700]); k.line(iron, 6, [194, 220], [194, 340]);
      k.line('#33343c', 2.5, [-600, 76], [-120, 108], [600, 40]); k.line('#33343c', 2.5, [-600, 96], [-80, 122], [600, 66]);
      const b = part(t, 0, 1.15); if (b < 1) k.mon(bird, lerp(420, -420, b), 10 - sin(b * PI) * -70 + 40, 120, { shadow: false, tall: 1 + sin(t * 30) * .15 }); if (t < T[0]) mento(k, lerp(420, -420, b) - 44, 20 + sin(b * PI) * 70, 9);
      if (m) mento(k, m[0], m[1], 9, t * 15);
    });
    at(T[0], () => M.sound('flick')); at(T[1], () => M.sound('clunk')); at(T[2], () => M.sound('clunk')); at(T[3], () => M.sound('clunk')); at(T[4], smash);
  }

  /* ---------- the room, and what's all over it ---------- */
  // The hole in the window, the garbage, the glass and the foam. The room keeps all of it. before: nothing has come through the window yet.
  const CUP = [322, 524], HOLE = [420, 232];
  function mess(k, { before = false, wet = 1, glass: cup = true } = {}) {
    const { c } = k, can = (x, y, color, a) => { c.save(); c.translate(x, y); c.rotate(a); k.round('#30323e', -15, -9, 30, 18, 4); k.round(color, -13, -7.5, 26, 15, 3); k.box('#d8dce4', -14, -7.5, 4, 15); k.box('rgba(255,255,255,.5)', -6, -5, 14, 3); c.restore(); }, sack = (x, y, s, color) => { k.oval('rgba(40,40,20,.25)', x, y, 44 * s, 8 * s); k.fill('#30323e', () => { c.moveTo(x - 42 * s, y + 1); c.bezierCurveTo(x - 50 * s, y - 48 * s, x - 18 * s, y - 50 * s, x - 7 * s, y - 64 * s); c.lineTo(x + 9 * s, y - 64 * s); c.bezierCurveTo(x + 20 * s, y - 48 * s, x + 50 * s, y - 44 * s, x + 41 * s, y + 1); }); k.fill(color, () => { c.moveTo(x - 38 * s, y - 2); c.bezierCurveTo(x - 45 * s, y - 44 * s, x - 15 * s, y - 47 * s, x - 5 * s, y - 58 * s); c.lineTo(x + 7 * s, y - 58 * s); c.bezierCurveTo(x + 18 * s, y - 45 * s, x + 45 * s, y - 40 * s, x + 37 * s, y - 2); }); k.poly(color, [x - 12 * s, y - 76 * s], [x + 1 * s, y - 58 * s], [x + 15 * s, y - 75 * s], [x + 6 * s, y - 54 * s], [x - 5 * s, y - 54 * s]); k.line('rgba(255,255,255,.4)', 3 * s, [x - 22 * s, y - 34 * s], [x - 27 * s, y - 14 * s]); k.line('rgba(20,24,40,.3)', 3 * s, [x + 8 * s, y - 42 * s], [x + 17 * s, y - 20 * s]); };
    sack(34, 486, 1.05, '#5c6474'); sack(532, 492, .9, '#e8eaf0'); sack(18, 560, 1.1, '#e8eaf0'); can(232, 556, '#d8402f', .3); can(304, 572, '#3f8ad0', -.5); can(520, 556, '#38a068', 1.1); can(112, 574, '#d8402f', -.2);
    k.poly('#30323e', [388, 546], [436, 540], [442, 562], [392, 568]); k.poly('#e8dcc0', [391, 548], [433, 543], [439, 560], [394, 565]); k.line('#b08850', 3, [404, 540], [448, 556]); k.poly('#f4f0e4', [160, 560], [194, 552], [200, 574], [168, 580]); k.oval('#fff', 74, 548, 10, 7); k.oval('#f0ece0', 348, 562, 9, 7);
    if (before) { if (cup) stale(k, ...CUP, 0); return; }
    k.poly('#dfe8ee', ...Array.from({ length: 11 }, (_, i) => { const a = i / 11 * 6.28, r = i % 2 ? 9 : 16; return [HOLE[0] + cos(a) * r, HOLE[1] + sin(a) * r]; })); k.oval('#8fb8dc', ...HOLE, 9, 9); for (let i = 0; i < 7; i++) { const a = i * .9; k.line('rgba(245,250,255,.9)', 1.8, [HOLE[0] + cos(a) * 14, HOLE[1] + sin(a) * 14], [HOLE[0] + cos(a + .25) * 24, HOLE[1] + sin(a + .25) * 25], [HOLE[0] + cos(a + .1) * 38, HOLE[1] + sin(a + .1) * 36]); }
    [[394, 340, 5], [430, 506, 7], [408, 516, 5], [446, 520, 4]].forEach(([x, y, s]) => k.poly('#e4f2fa', [x - s, y], [x, y - s], [x + s, y + 2]));
    if (!wet) return;
    k.oval(`rgba(88,46,24,${.42 * wet})`, 300, 532, 74 * wet, 12); k.oval(`rgba(88,46,24,${.5 * wet})`, 214, 500, 60 * wet, 15); k.oval(`rgba(88,46,24,${.28 * wet})`, 108, 492, 24 * wet, 9);
    if (cup) stale(k, CUP[0] - 6, CUP[1] + 6, 1); foam(k, [[150, 482], [178, 478], [208, 481], [236, 486], [262, 494], [282, 512], [270, 528], [300, 532], [244, 514]].slice(0, Math.ceil(9 * wet)), 12 * wet, 0, 6);
  }
  // The flat cola by the bed, standing or on its side.
  function stale(k, x, y, over) { const { c } = k; c.save(); c.translate(x, y); c.rotate(-1.62 * over); k.poly('#30323e', [-15, -43], [15, -43], [12, 2], [-12, 2]); k.poly('#d4e2ea', [-12.5, -41], [12.5, -41], [10, 0], [-10, 0]); if (!over) { k.poly('#4a2418', [-11.6, -29], [11.6, -29], [10, 0], [-10, 0]); k.oval('#6a3a24', 0, -29, 11.5, 2.6); k.oval('#9aa870', 3, -29, 3, 1.4); } k.line('rgba(255,255,255,.8)', 2, [-8, -36], [-7, -6]); c.restore(); }
  S.mess = mess;
  function bedroom(g, k, W, t, at, bits, dt) {
    const IN_ = .28, DROP = .62, POP = 1.15, wet = ease(part(t, POP + .35, POP + 1.5)), up = ease(part(t, POP + .9, POP + 1.35)), { c } = k, zoom = hold(W / 400, 1.02, 1.4), jolt = t > POP && t < POP + .8 ? sin(t * 70) * 5 * (1 - (t - POP) / .8) : 0;
    const X = lerp(lerp(356, 286, ease(part(t, .3, .95))), 186, ease(part(t, POP + .35, POP + 1.3))), sees = W / 2 / zoom;
    look(k, W, Math.max(X, sees - 4) + jolt, 600 - 300 / zoom, zoom, 0, () => {
      const key = t < IN_ ? 'home-before' : 'home-hit'; k.box('#cfc4a2', -900, -500, 3000, 1000); k.box('#a09a5c', -900, 590, 3000, 500);
      g.lay(key, 0, 1060, (b, w) => { S.home(b, w, true); S.mess(b, { before: t < IN_, wet: 0, glass: false }); });
      if (t < POP) stale(k, ...CUP, 0); else { k.oval(`rgba(88,46,24,${.5 * wet})`, 300, 532, 74 * wet, 12); k.oval(`rgba(88,46,24,${.5 * wet})`, 214, 500, 60 * wet, 15); stale(k, CUP[0] - 6 * part(t, POP, POP + .3), CUP[1] + 6 * part(t, POP, POP + .3), ease(part(t, POP, POP + .3))); }
      // Asleep with the blanket up, then bolt upright.
      const who = g.ready({ id: g.hero, outfit: 'pajamas', color: 'blue' }), cough = t > POP + 1.5 ? Math.max(0, sin((t - POP - 1.5) * 5.2)) ** 3 : 0, breath = sin(t * 2.4) * 2;
      if (up < .5) { k.mon(who, 226, 470, 128, { turn: -1.5 + up * 2, shadow: false }); k.round('#4f6c98', 146, 428 - breath, 146, 98 + breath, 26); k.round('#6f8fbe', 149, 431 - breath, 140, 92 + breath, 24); k.round('rgba(255,255,255,.25)', 158, 431 - breath, 122, 12, 8); }
      else { const hop = sin(part(t, POP + 1.1, POP + 1.6) * PI) * 40; k.mon(who, 186 + cough * 7, 508, 150, { turn: cough * .2, lift: hop, tall: 1 - cough * .1, wide: 1 + cough * .05, flip: true }); k.round('#6f8fbe', 196, 486, 94, 38, 14); for (let i = 0; i < 8; i++) { const q = (t * .9 + hash(i, 3)) % 1; k.oval('#8a5638', 140 + i * 13, 420 + q * 92, 3, 5); } foam(k, [[160, 392], [190, 380], [212, 396], [176, 440], [206, 452]], 8, t, 3); if (cough > .2) for (let i = 0; i < 4; i++) k.oval(`rgba(255,255,255,${.8 * cough})`, 250 + i * 16 + (1 - cough) * 24, 410 - i * 7, 7 + i * 2, 6 + i * 2); }
      if (wet) foam(k, [[150, 482], [178, 478], [208, 481], [236, 486], [262, 494], [282, 512], [270, 528], [300, 532], [244, 514]], 15 * wet, t, 6);
      // Through the window, off the floor, into the glass.
      if (t > IN_ - .1 && t < DROP) { const p = arc(HOLE, [374, 540], 6, part(t, IN_, DROP)); mento(k, p[0], p[1], 9, t * 15); } else if (t >= DROP && t < .98) { const p = arc([374, 540], [CUP[0], CUP[1] - 42], 60, part(t, DROP, .98)); mento(k, p[0], p[1], 9, t * 15); }
      if (t > .98 && t < POP) foam(k, [[CUP[0] - 6, CUP[1] - 42], [CUP[0] + 6, CUP[1] - 44]], 8, t);
      // The fountain, tipping over onto the bed.
      if (t > POP && t < POP + 1.15) { const q = t - POP, a = -1.35 - q * 1.35; for (let i = 0; i < 9; i++) bits.push({ x: CUP[0] - q * 10, y: CUP[1] - 34, vx: cos(a + (Math.random() - .5) * .5) * (430 + Math.random() * 360), vy: sin(a + (Math.random() - .5) * .4) * (560 + Math.random() * 260), r: 4 + Math.random() * 10, c: Math.random() < .25 ? '#c89a6a' : '#fffaf0' }); }
      for (const p of bits) { p.vy += 1150 * dt; p.x += p.vx * dt; p.y += p.vy * dt; if (p.y > 482 + p.r * 3) { p.y = 482 + p.r * 3; p.vx *= .8; p.vy = 0; p.r -= dt * 5; } if (p.r > 0) k.oval(p.c, p.x, p.y, p.r, p.r * .88); } for (let i = bits.length; i--;) if (bits[i].r <= 0) bits.splice(i, 1);
      if (t > IN_ && t < IN_ + 1) for (let i = 0; i < 16; i++) { const s = t - IN_, a = hash(i, 1) * 6.28, x = HOLE[0] - s * 120 + cos(a) * s * 150, y = Math.min(530, HOLE[1] + sin(a) * s * 90 + s * s * 620); k.poly('rgba(228,242,250,.95)', [x, y], [x + 8, y + 3], [x + 2, y + 10]); }
    });
    at(IN_, smash); at(DROP, () => M.sound('boing')); at(.98, () => { M.sound('glug'); fizz(2.4, .09); }); at(POP, () => M.sound('boom')); at(POP + 1.6, () => M.sound('grr')); at(POP + 2.8, () => M.sound('grr'));
  }

  /* ---------- the city's people ---------- */
  function everyone(g) {
    const workers = Array.from({ length: 7 }, (_, i) => worker(i)), shoppers = Array.from({ length: 10 }, (_, i) => shopper(i)), kids = Array.from({ length: 4 }, (_, i) => kid(i)), eaters = Array.from({ length: 4 }, (_, i) => eater(i)), R = hash, list = [], put = o => list.push({ tall: 4.6, vx: 0, vz: 0, step: 5, ...o }), pet = (i, o) => put({ id: PETS[i % PETS.length], tall: 2.4, hop: 1, ...o });
    // Families in the park.
    for (let i = 0; i < 13; i++) { const x = (i % 2 ? 1 : -1) * (7 + R(i, 1) * 9), z = -196 + i * 11; put({ who: shoppers[i % 10], x: x - 2.2, z, face: 1 }); put({ who: shoppers[(i + 4) % 10], x: x + 2.4, z: z + .6, face: -1 }); put({ who: kids[i % 4], x, z: z - 2, tall: 3.2, run: 2.6 + R(i, 2) * 2, n: i }); pet(i, { x, z: z - 3, run: 3.6 + R(i, 3) * 2, n: i + .4 }); if (i % 3 === 0) put({ kite: i % 2, x: x * .5, z: z + 6, y: 13, tall: 5 }); }
    for (let i = 0; i < 16; i++) put({ who: shoppers[i % 10], x: -3 + R(i, 7) * 6, z: -200 + R(i, 8) * 138, vz: (i % 2 ? 1 : -1) * 3, lo: -210, hi: -60 });
    // The shopping street, then the sidewalks.
    for (let i = 0; i < 44; i++) { const z = -56 + R(i, 11) * 128; if (i % 4 === 3) pet(i, { x: -10 + R(i, 12) * 20, z, vx: (i % 8 > 3 ? 1 : -1) * 2.5, tall: 3, side: 10 }); else put({ who: i % 5 === 0 ? kids[i % 4] : shoppers[i % 10], tall: i % 5 === 0 ? 3.2 : 4.6, x: -10 + R(i, 12) * 20, z, vx: (i % 2 ? 1 : -1) * (2 + R(i, 13) * 2), side: 11 }); }
    for (let i = 0; i < 46; i++) { const q = i % 2 ? 1 : -1, z = 126 + i * 6.1; if (i % 3 === 0) put({ who: eaters[i % 4], x: q * 15.6, z, face: q }); else put({ who: shoppers[i % 10], x: q * (13 + R(i, 14) * 2), z, vz: (i % 4 < 2 ? 1 : -1) * 3, lo: 124, hi: 402 }); }
    // Shibuya, where everyone's late.
    for (let i = 0; i < 46; i++) { const diag = i % 3, d = i % 2 ? 1 : -1, v = 9 + R(i, 21) * 6, o = { x: -24 + R(i, 22) * 48, z: 82 + R(i, 23) * 40, vx: d * v, vz: diag === 2 ? d * v * .7 : 0, rush: 1, step: 9, side: 27 + R(i, 24) * 8 }; if (i % 4 === 1) put({ ...o, id: BUSY[(i >> 2) % BUSY.length], suit: 1, tall: 4.2, hop: 1 }); else put({ ...o, who: workers[i % 7] }); }
    const kites = [kite('#e8402f', '#f8d038'), kite('#3f8ad0', '#fff')], signs = [[sign('ラーメン', '#d8402f'), 'Ramen'], [sign('寿司', '#2f62b0'), 'Sushi'], [sign('福袋', '#e8a020'), 'Lucky bags for New Year\u2019s'], [sign('年越しそば', '#38905c'), 'New Year\u2019s Eve soba'], [sign('大売出し', '#c83870'), 'Big sale']];
    const wear = o => o.suit ? { id: o.id, outfit: 'suit', color: 'black' } : { id: o.id };
    return {
      looks: [...new Map(list.filter(o => o.id).map(o => [o.id + '/' + !!o.suit, wear(o)])).values()], shoppers, workers,
      // Everyone within sight of z. skip: leaves someone out.
      draw(world, t, z, far = 170, skip = () => false) {
        for (const o of list) {
          let { x, z: Z } = o, face = o.face || Math.sign(o.vx) || (o.vz > 0 ? 1 : -1);
          if (o.vx) { const s = o.side, w = ((x + o.vx * t + s) % (2 * s) + 2 * s) % (2 * s) - s; x = w; if (o.vz) Z = 102 + (w / s) * 17 * Math.sign(o.vx * o.vz) + (o.z - 102) * .3; } else if (o.vz) { const L = o.hi - o.lo; Z = o.lo + ((Z + o.vz * t - o.lo) % L + L) % L; }
          if (o.run) { const a = t * o.run * .7 + o.n * 2; x += cos(a) * 3; Z += sin(a) * 2; face = -Math.sign(sin(a)); }
          if (Z < z - 4 || Z > z + far || skip(x, Z, o)) continue;
          if (o.kite !== undefined) { world.mon(kites[o.kite], x + sin(t + Z) * 2, o.y + sin(t * 1.7 + Z), Z, o.tall, { lean: sin(t * 1.3 + Z) * .2 }); continue; }
          const moving = o.vx || o.vz || o.run, f = moving ? Math.floor(t * o.step + o.x) % 2 : 0, art = o.id ? g.ready(wear(o)) : o.who(o.vz && !o.vx ? (o.vz > 0 ? 'back' : 'front') : 'side', f); if (!o.rush || far < 120) world.shadow(x, .1, Z, o.tall * .3, .7);
          world.mon(art, x, (o.hop ? Math.abs(sin(t * 8 + o.x)) * .5 : f * .12), Z, o.tall, { flip: o.id ? face > 0 : face < 0, lean: o.rush ? face * -.07 : 0 });
        }
      },
      signs(world, k, z, near = true) { let one = null; for (let i = 0; i < 26; i++) { const q = i % 2 ? 1 : -1, Z = 130 + i * 10.4, [art, en] = signs[(i * 3 + (i >> 2)) % 5]; if (Z < z + 2 || Z > z + 130) continue; world.mon(art, q * 15.4, 5, Z, 7.2); one ||= Z > z + 16 && en; } if (one && near) { const m = k.c.getTransform(); k.signs.push({ x: m.a * 60 + m.e, en: one }); } }
    };
  }

  /* ---------- the shots ---------- */
  // A smooth way through camera places: [when, from, looking at].
  function ride(keys, t) { let i = 0; while (i < keys.length - 2 && t > keys[i + 1][0]) i++; const K = j => keys[hold(j, 0, keys.length - 1)], a = K(i), b = K(i + 1), q = part(t, a[0], b[0]), cr = (p0, p1, p2, p3) => .5 * (2 * p1 + (p2 - p0) * q + (2 * p0 - 5 * p1 + 4 * p2 - p3) * q * q + (3 * p1 - p0 - 3 * p2 + p3) * q * q * q); return [1, 2].map(n => a[n].map((v, j) => cr(K(i - 1)[n][j], v, b[n][j], K(i + 2)[n][j]))); }
  const FLY = [[0, [-5, 30, -205], [3, 0, -168]], [3, [5, 27, -150], [-2, 0, -112]], [5.6, [-4, 26, -70], [1, 0, -32]], [8, [3, 27, 10], [0, 0, 48]], [10, [-3, 31, 60], [1, 0, 98]], [12.6, [5, 27, 67], [0, 0, 103]], [13.6, [4, 30, 66], [10, 30, 130]], [16.4, [-6, 190, 92], [44, 300, 214]], [19, [20, 418, 148], [44, 426, 214]]];
  // The truck: how far it has gone by t, and where that is. It swings left and right, then takes the corner.
  const V = 42, TURN = 396, trucker = t => { const s = 65 + V * t, R = 17; if (s < TURN) { const a = x => -5 + 7.4 * smooth(150, 190, x) - 7.8 * smooth(205, 245, x) + 8.6 * smooth(262, 300, x) - 8.2 * smooth(320, 360, x); return { x: a(s), z: s, yaw: Math.atan((a(s + 1) - a(s - 1)) / 2) }; } const x0 = -5, a = Math.min(1.5708, (s - TURN) / R), on = Math.max(0, s - TURN - R * 1.5708); return { x: x0 + R * (1 - cos(a)) + on, z: TURN + R * sin(a), yaw: a }; };
  const stand = p => { const a = (x, z) => [p.x + cos(p.yaw) * x + sin(p.yaw) * z, p.z - sin(p.yaw) * x + cos(p.yaw) * z]; return { man: a(-.3, -7.1), pocket: a(.05, -7.5) }; };
  const POLE = [-12.6, 132], LEAP = .95, CAUGHT = 1.72;

  S.scene('opening', { chapter: 1, step: -1, name: 'The opening', async run(g) {
    const people = everyone(g), world = W3.open(g.root, plan), bits = [], kept = KEPT; g.see = true; g.leave = () => { world?.close(); };
    g.tools = null;
    const skip = M.button('Skip', 'small-button skip-scene', () => g.go('home')); g.layer.append(skip);
    const squirrel = () => g.ready({ id: SQUIRREL }), bird = () => g.ready({ id: BIRD });
    const model = world && { tower: tower(world), truck: world.model(truck), mento: world.model(s => { s.ball(0, 0, 0, 1, hex('#ffffff'), { flat: .68, glow: .55 }); }) }, drop = (x, y, z, r, t) => world.add(model.mento, place(x, y, z, t * 3, t * 11, 0, r));
    const tall = () => g.W < 480, cam = (dt, from, at, o = {}) => world.draw(dt, from, at, { z: from[2], ...o, wide: (o.wide || 1.05) * (tall() ? 1.28 : 1) });
    const SHOTS = [
      // Over the park and the shopping street to Shibuya, then up the tower.
      { len: 19, music: 'commute', cam(k, t, dt) { const [from, at] = ride(FLY, t); plan.fog = [lerp(190, 700, part(t, 12, 14)), lerp(620, 1500, part(t, 12, 14))]; people.draw(world, t, from[2], t > 14 ? 90 : 130); people.signs(world, k, from[2], false); model.tower(t); cam(dt, from, at); }, at: [[13.2, () => rush(1.6)], [17, () => M.sound('gong')]] },
      { len: 3.6, music: 'interview', draw(k, t) { office(k, g.W, t); } },
      { len: 2.7, draw(k, t) { k.box('#14141f', 0, 0, g.W, 600); look(k, g.W, 0, 20 - t * 5, hold(g.W / 330, .8, 1.5) * (1 + t * .05), sin(t * 1.25 + 1) * .03, () => { view(k, -900, 900, 420, t); k.box('rgba(10,11,20,.5)', -900, -600, 1800, 1500); face(k, 0, Math.max(0, sin(part(t, .9, 1.9) * PI)), t); }); k.vignette('4,4,12', .6); }, at: [[1, () => M.sound('chime')]] },
      { len: 3.5, music: 'office', draw(k, t, dt, at) { table(k, g.W, t, at, 0, kept); }, at: [[IN, () => { M.sound('glug'); fizz(1.6); }]] },
      { len: 4.9, draw(k, t, dt, at) { table(k, g.W, t, at, 1, kept); }, at: [[IN, () => M.sound('chime')], [IN + .62, () => { M.sound('glug'); fizz(2.6, .07); }]] },
      { len: 5.4, draw(k, t, dt, at) { table(k, g.W, t, at, 2, kept); }, at: [[IN, () => { M.sound('glug'); fizz(3.6, .09); }], [IN + .4, () => M.sound('rumble')], ...[.27, .5, .72, .93].map(u => [IN + (u + .02) / .44 + .25, () => M.sound('punch')])] },
      { len: 4.5, draw(k, t, dt, at) { table(k, g.W, t, at, 3, kept); }, at: [[IN, () => M.sound('clunk')], [IN + .4, () => M.sound('rumble')], [IN + 1.1, () => M.sound('zap')], [IN + 1.7, () => M.sound('zap')]] },
      { len: 2.7, music: 'interview', draw(k, t) { sill(k, g.W, t, ease(part(t, .5, 1)), 0, 0); }, at: [[.5, () => { M.sound('clunk'); howl(); }]] },
      { len: 2.9, draw(k, t) { k.box('#14141f', 0, 0, g.W, 600); look(k, g.W, 0, 42, hold(g.W / 300, .9, 1.75) * (1 + t * .05), 0, () => { dark(k, -900, 900); k.box('#1a1624', -900, 420, 1800, 400); face(k, ease(part(t, .7, 1.9)), 0, t); for (let i = 0; i < 9; i++) { const q = (t * 1.7 + hash(i, 1)) % 1; k.line(`rgba(255,255,255,${.35 * (1 - q)})`, 3, [300 - q * 700, -140 + hash(i, 2) * 380], [360 - q * 700, -146 + hash(i, 2) * 380]); } }); k.vignette('4,4,12', .6); }, at: [[.8, () => M.sound('gong')]] },
      { len: 1.25, draw(k, t) { sill(k, g.W, t + 3, 1, ease(part(t, 0, .35)), part(t, .45, 1.2)); }, at: [[.45, () => { M.sound('flick'); howl(); }]] },
      // Down the side of the tower, a bounce, and onto somebody's back.
      { len: 4.3, music: 'chase', cam(k, t, dt) { const q = part(t, 0, 3), a = [30, 396, 196], b = [1.5, .3, 68], drop_ = q * q * .55 + q * .45, p = t < 3 ? [lerp(a[0], b[0], q), lerp(a[1], b[1], drop_), lerp(a[2], b[2], q)] : arc3(b, [0, 2, 75], 7.5, part(t, 3, 3.85)), on = t > 3.85; if (on) { p[2] = 75 + (t - 3.85) * 22; p[1] = 2.1 + Math.abs(sin(t * 16)) * .5; }
        plan.fog = [500, 1400]; model.tower(t); people.draw(world, t, 50, 90, (x, z) => z < 82 && Math.abs(x) < 9); if (t > 2.6) { const Z = on ? p[2] : 75, y = on ? Math.abs(sin(t * 16)) * .5 : 0; world.shadow(0, .1, Z, .9); world.mon(squirrel(), 0, y, Z, 2.1, { flip: true }); }
        drop(...p, lerp(.5, .32, q), t); for (let i = 1; i < 8 && t < 3; i++) world.dot(p[0] + i * .22, p[1] + i * 2, p[2] + i * .8, .5 - i * .05, [1, 1, 1], .5 - i * .06);
        const s = ease(part(t, 2.3, 3.2)), from = [lerp(p[0] - 5, 1.6, s), lerp(p[1] + 7, 3.2, s), lerp(p[2] - 11, 61 + Math.max(0, t - 3.85) * 20, s)], see = [lerp(p[0] + 1.5, p[0], s), lerp(p[1] - 1, p[1] * .6 + .6, s), lerp(p[2], Math.max(p[2], 72), s)]; cam(dt, from, see, { wide: 1.15, roll: sin(t * 2) * .12 * (1 - s) }); }, at: [[0, () => rush(3)], [3, () => M.sound('boing')], [3.85, () => M.sound('good')]] },
      // Through the legs at the crossing.
      { len: 3.5, cam(k, t, dt) { const Z = 70 + t * 15.5, X = sin(t * 2.7) * 4.6, hop = Math.abs(sin(t * 15)), back = 70 + (t - .32) * 15.5, bx = sin((t - .68) * 2.7) * 4.6; plan.fog = [120, 480];
        people.draw(world, t * 1.15, Z - 9, 110, (x, z) => Math.abs(x) < 9 && z < Z + 16); for (let i = 0; i < 7; i++) { const z = 79 + i * 6.8, s = (z - 70) / 15.5, x = sin(s * 2.7) * 4.6; if (z < back - 4.6) continue; for (const q of [-1, 1]) world.shadow(x + q * 1.45, .1, z, .8); world.mon(people.workers[i % 7](i % 2 ? 'front' : 'back', 2), x, 0, z, 8.2, { lean: sin(t * 9 + i) * .03 }); }
        world.shadow(X, .1, Z, .9); world.mon(squirrel(), X, hop * .55, Z, 2.3, { flip: cos(t * 2.7) > 0, lean: cos(t * 2.7) * .16, squash: .9 + hop * .16 }); drop(X + .1, 2 + hop * .55, Z - .25, .3, 0); for (let i = 0; i < 4; i++) world.dot(X - .4 + i * .25, .2 + hash(i, Math.floor(t * 20)) * .6, Z - 1 - i * .3, .5, [.9, .88, .84], .5);
        cam(dt, [bx, 1.5, back - 5.6], [X, 1.9, Z + 3], { wide: 1.2, roll: cos(t * 2.7) * -.07 }); }, at: [[0, () => M.sound('tick')], [.7, () => M.sound('jump')], [1.6, () => M.sound('jump')], [2.5, () => M.sound('jump')]] },
      // Up a pole, and into a back pocket as it goes by.
      { len: 2.25, cam(k, t, dt) { const p = trucker(t), s = stand(p), climb = ease(part(t, 0, LEAP)), jump = part(t, LEAP, LEAP + .8), pocket = [s.pocket[0], 3.1, s.pocket[1]], end = stand(trucker(CAUGHT)).pocket, [px, pz] = POLE; people.draw(world, t, 112, 120, (x, z) => Math.abs(x) < 11); people.signs(world, k, 112); ridden(p);
        if (jump < 1) { const [x, y, z] = jump ? arc3([px, 9.6, pz - .6], [px + 6, .2, pz + 7], 3, jump) : [px + .5, climb * 9.4, pz - .8]; world.mon(squirrel(), x, y, z, 2.1, { lean: jump ? jump * 7 : sin(t * 30) * .2, flip: true }); }
        if (t < LEAP) drop(px + .6, climb * 9.4 + 1.9, pz - 1.2, .3, 0); else if (t < CAUGHT) { const q = part(t, LEAP, CAUGHT), m = arc3([px + .6, 11, pz - 1], [end[0], 3.2, end[1]], 2.6, q); drop(...m, .34, t); for (let i = 1; i < 5; i++) { const n = arc3([px + .6, 11, pz - 1], [end[0], 3.2, end[1]], 2.6, Math.max(0, q - i * .04)); world.dot(...n, .5 - i * .08, [1, 1, 1], .4); } } else drop(...pocket, .3, 0);
        const f = ease(part(t, 1.2, 2.2)); cam(dt, [lerp(5.5, p.x * .8, f), lerp(4.6, 5.4, f), lerp(112, p.z - 20, f)], [lerp(-10, p.x, f), lerp(2 + climb * 6.4, 3.4, f), lerp(133, p.z - 2, f)], { wide: 1.15 }); }, at: [[.1, () => M.sound('jump')], [LEAP, () => M.sound('boing')], [CAUGHT, () => M.sound('good')]] },
      // Through the streets, until the corner.
      { len: 6.75, cam(k, t, dt) { const T = t + 2.25, p = trucker(T), s = stand(p), lag = trucker(T - .28), out = (TURN - 65) / V + .3, q = T - out, e = stand(trucker(out)).pocket; people.draw(world, T, p.z - 24, 150, (x, z) => Math.abs(x) < 11.5); people.signs(world, k, p.z); ridden(p);
        if (q < 0) drop(s.pocket[0], 3.1, s.pocket[1], .3, 0); else { const m = [e[0] - q * 9, 3.1 + q * 13 - q * q * 16, e[1] + q * 34]; drop(...m, .36, T); for (let i = 1; i < 5; i++) world.dot(m[0] + i * .3, m[1] - i * .2, m[2] - i, .5 - i * .08, [1, 1, 1], .4); }
        const end = ease(part(T, out - .3, out + .7)), Z = Math.min(p.z - 20, 390); cam(dt, [lag.x * .72, 5.4 + end * 1.5, Z], [lerp(p.x, 1, end), 3.3, lerp(p.z - 2, 420, end)], { wide: 1.18, roll: -p.yaw * .16 * (1 - end) }); }, at: [[.6, () => rush(.8)], [2, () => rush(.8)], [3.4, () => rush(.8)], [4.7, () => rush(.9)], [5.95, () => M.sound('boing')]] },
      { len: 7.5, music: 'commute', draw(k, t) { look(k, g.W, 0, 330, hold(g.W / 360, .8, 1.06), 0, () => { street(k, g.W, t); buyer(k, t, bird()); }); }, at: [[.62, () => M.sound('good')], [2.3, () => M.sound('clunk')], [3.5, () => M.sound('spot')], [5.85, () => rush(.9)], [6.25, () => M.sound('flick')]] },
      // Over Tokyo, until there isn't much left of it.
      { len: 7.2, music: 'away', cam(k, t, dt) { const Z = 452 + t * 205, sway = sin(t * 1.5) * 9, y = lerp(68, 50, part(t, 1.5, 4.5)) + sin(t * 1.1) * 5 - ease(part(t, 5.2, 7.2)) * 28, flap = sin(t * 17), turn = cos(t * 1.5); plan.fog = [130, 470]; model.tower(t); const b = [sway, y, Z + 12]; world.mon(bird(), b[0], b[1] + flap * .4, b[2], 5.2, { flip: turn > 0, lean: turn * .3, squash: 1 + flap * .15, wide: 1 - flap * .08 }); drop(b[0] + (turn > 0 ? 2.35 : -2.35), b[1] + 2.5 + flap * .4, b[2] - .5, .36, 0); cam(dt, [sway * .7, y + 7, Z], [sway * .9, y - 5, Z + 34], { wide: 1.25, roll: turn * .16 }); }, at: [[0, () => rush(2.4)], [2, () => rush(2.6)], [4.4, () => rush(2.6)], [6.4, () => noise(1.2, .1, [900, 500], 'bandpass', 4)]] },
      { len: 2.5, music: 'home', draw(k, t, dt, at) { outside(k, g.W, t, bird(), at); } },
      { len: 5.6, draw(k, t, dt, at) { bedroom(g, k, g.W, t, at, bits, dt); } }
    ];
    function ridden(p) { world.add(model.truck, place(p.x, 0, p.z, p.yaw)); const { man } = stand(p); world.shadow(p.x, .12, p.z, 5, .8); world.mon(collector('back'), man[0], 1.1, man[1], 5, { lean: -p.yaw * .1, front: .6 }); }
    const list = world ? SHOTS : SHOTS.filter(s => s.draw); let n = -1, t = 0, past = 0;
    await Promise.race([Promise.all([...people.looks, { id: SQUIRREL }, { id: BIRD }, { id: g.hero, outfit: 'pajamas', color: 'blue' }].map(w => g.look(w))), g.wait(3000)]);
    // For trying one shot by itself.
    S.openingAt = (i, at) => { n = i; t = past = at; bits.length = 0; if (list[i].music) PokemonMusic.scene(list[i].music); };
    function next() { n++; t = past = 0; const s = list[n]; if (!s) return g.go('home'); if (s.music) PokemonMusic.scene(s.music, list.slice(n + 1).find(o => o.music)?.music); }
    next();
    g.stage((k, _, dt) => {
      let s = list[n]; t += dt; if (t >= s.len) { next(); s = list[n]; if (!s) return; }
      const from = past, at = (when, f) => { if (when > from - 1e-6 && when <= t && dt) f(); }; past = t + 1e-6; s.at?.forEach(a => at(...a));
      if (s.cam) { k.c.clearRect(-5, -5, g.W + 10, 610); s.cam(k, t, dt); }
      // What's next in the city gets built while the last flat shot is up.
      else { s.draw(k, t, dt, at); const after = list[n + 1]; if (after?.cam && s.len - t < .9) { const signs = k.signs; k.signs = []; after.cam(k, 0, 0); k.signs = signs; } }
      const edge = Math.min(t / .18, n === list.length - 1 ? (s.len - t) / .4 : 1); if (n === 0 ? t < 1 : edge < 1 && n === list.length - 1) k.box(`rgba(12,12,20,${1 - (n === 0 ? t : hold(edge, 0, 1))})`, 0, -5, g.W, 612);
    });
  } });
})();
