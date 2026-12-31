/* Party: pick a character from the deck, and play short games against three others for coins.
   Each game is drawn on one canvas from a clock. make(g) returns { step(dt), draw(c), down(x, y), move(x, y), up() },
   and calls g.end([scores]) when it's over, where the highest score comes first. Player 0 is the one holding the phone. */
(() => {
  const M = PokemonMinis, { make, button, dialog, toast, nameOf, any, mix, art } = M;
  const rnd = (a, b) => a + Math.random() * (b - a), hold = (n, a, b) => Math.max(a, Math.min(b, n));
  const COLORS = ['#e84848', '#3f8ae0', '#38b060', '#e8a820'], PRIZE = [10, 6, 3, 1];
  const ink = '#282830';

  /* ---------- things every game draws with ---------- */
  function kit(c, W, H, looks) {
    const u = Math.min(W / 390, H / 520), S = Math.min(W * .22, H * .24);
    const k = {
      c, W, H, u, S,
      box(color, x, y, w, h, line = 0) { c.fillStyle = color; c.fillRect(x, y, w, h); if (line) { c.strokeStyle = ink; c.lineWidth = line; c.strokeRect(x, y, w, h); } },
      round(color, x, y, w, h, r = 6, line = 0) { c.fillStyle = color; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); if (line) { c.strokeStyle = ink; c.lineWidth = line; c.stroke(); } },
      oval(color, x, y, rx, ry = rx, line = 0) { c.fillStyle = color; c.beginPath(); c.ellipse(x, y, Math.max(0, rx), Math.max(0, ry), 0, 0, 7); c.fill(); if (line) { c.strokeStyle = ink; c.lineWidth = line; c.stroke(); } },
      poly(color, line, ...pts) { c.fillStyle = color; c.beginPath(); pts.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); if (color) c.fill(); if (line) { c.strokeStyle = ink; c.lineWidth = line; c.lineJoin = 'round'; c.stroke(); } },
      line(color, wide, ...pts) { c.strokeStyle = color; c.lineWidth = wide; c.lineCap = c.lineJoin = 'round'; c.beginPath(); pts.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.stroke(); },
      star(color, x, y, r, turn = 0, line = 0) { k.poly(color, line, ...Array.from({ length: 10 }, (_, i) => { const a = turn + i * .6283 - 1.571, q = i % 2 ? r * .46 : r; return [x + Math.cos(a) * q, y + Math.sin(a) * q]; })); },
      text(words, x, y, size, color = '#fff', align = 'center', edge = ink) { c.font = `${size}px DotGothic16, monospace`; c.textAlign = align; c.textBaseline = 'middle'; if (edge) { c.lineWidth = Math.max(3, size * .16); c.lineJoin = 'round'; c.strokeStyle = edge; c.strokeText(words, x, y); } c.fillStyle = color; c.fillText(words, x, y); },
      // As big as size, or smaller so it's no wider than most.
      fit(words, x, y, size, most, ...more) { c.font = `${size}px DotGothic16, monospace`; k.text(words, x, y, Math.min(size, size * most / Math.max(1, c.measureText(words).width)), ...more); },
      // Someone standing with their feet at x, y, as tall or wide as size at most.
      mon(id, x, y, size, { flip, turn = 0, wide = 1, tall = 1, lift = 0, shadow = true, mark = '', alpha = 1 } = {}) {
        const look = looks[id];
        if (!look) return 0;
        const [x0, y0, x1, y1] = look.box, s = size / Math.max(x1 - x0, y1 - y0), high = (y1 - y0) * s;
        if (shadow) { c.fillStyle = `rgba(10,14,30,${.3 * (1 - Math.min(.7, lift / size))})`; c.beginPath(); c.ellipse(x, y, (x1 - x0) * s * .42, size * .07, 0, 0, 7); c.fill(); }
        c.save();
        c.globalAlpha *= alpha;
        c.translate(x, y - lift);
        c.rotate(turn);
        c.scale((flip ? -1 : 1) * wide, tall);
        c.drawImage(look.art, -(x0 + x1) / 2 * s, -y1 * s, look.art.width * s * 1.5, look.art.height * s * 1.5);
        c.restore();
        if (mark) { const top = y - lift - high * tall - 12 * u + Math.sin(k.t * 5) * 2 * u; k.poly(mark, 2 * u, [x - 9 * u, top - 10 * u], [x + 9 * u, top - 10 * u], [x, top + 3 * u]); }
        return high;
      },
      // Lying on the ground with stars going around.
      dizzy(id, x, y, size, t, way = 1) { k.mon(id, x, y, size, { flip: way > 0, turn: -1.35 * way, wide: .96, shadow: false }); for (let i = 0; i < 4; i++) { const a = t * 6 + i * 1.571; k.star('#f8d038', x - way * size * .55 + Math.cos(a) * size * .3, y - size * .42 + Math.sin(a) * size * .1, size * .09, t * 5, 1.5 * u); } },
      // Sad: slumped, tears, and a small rain cloud.
      sad(id, x, y, size, t, cloud) {
        const high = k.mon(id, x, y, size, { tall: .84 + Math.sin(t * 3) * .015, wide: 1.05, turn: Math.sin(t * 1.6) * .03 });
        for (let i = 0; i < 4; i++) { const q = (t * .9 + i * .25) % 1, way = i % 2 ? 1 : -1; c.globalAlpha = 1 - q * .7; k.oval('#5cb8f8', x + way * (size * .14 + q * size * .34), y - high * .56 - Math.sin(q * 3.1) * size * .16 + q * size * .42, size * .055, size * .075, 1.4 * u); c.globalAlpha = 1; }
        if (!cloud) return;
        const cy = y - high * .84 - size * .3;
        for (let i = 0; i < 7; i++) { const q = (t * 1.5 + i * .37) % 1; k.line('rgba(120,190,250,.85)', 2 * u, [x - size * .3 + i * size * .1, cy + size * .12 + q * size * .5], [x - size * .32 + i * size * .1, cy + size * .2 + q * size * .5]); }
        [[-.2, .03, .15], [.2, .03, .15], [0, -.05, .2]].forEach(([a, b, r]) => k.oval('#4a5266', x + a * size, cy + b * size, r * size + 2 * u)); [[-.2, .03, .15], [.2, .03, .15], [0, -.05, .2]].forEach(([a, b, r]) => k.oval('#8d97ad', x + a * size, cy + b * size, r * size));
      },
      berry(x, y, r, gold, line = 2.4) { k.oval(gold ? '#f2cb3c' : '#3f74cc', x, y, r, r, line * u); k.oval('rgba(255,255,255,.65)', x - r * .35, y - r * .35, r * .25); c.fillStyle = '#38a050'; c.beginPath(); c.ellipse(x + r * .3, y - r * 1.02, r * .5, r * .25, -.5, 0, 7); c.fill(); },
      // Colored flags on a string, from x0 to x1.
      flags(x0, x1, y, dip, t, size = 13) { const n = Math.max(4, Math.round((x1 - x0) / (size * 2.1 * u))), at = q => [x0 + (x1 - x0) * q, y + Math.sin(q * 3.1416) * dip * u]; k.line('rgba(255,255,255,.85)', 1.6 * u, ...Array.from({ length: n + 1 }, (_, i) => at(i / n))); for (let i = 0; i < n; i++) { const [x, Y] = at((i + .5) / n), s = Math.sin(t * 3 + i) * 2 * u; k.poly(['#e84848', '#f8d038', '#38b060', '#3f8ae0', '#f078b0'][i % 5], 0, [x - size * .75 * u, Y], [x + size * .75 * u, Y], [x + s, Y + size * 1.3 * u]); } }
    };
    return k;
  }

  /* ---------- sparks, dust, confetti and numbers that float up. Places are in pixels ---------- */
  function sparks() {
    let list = [], shaking = 0;
    const add = (x, y, o = {}) => { if (list.length < 420) list.push({ x, y, vx: 0, vy: 0, g: 0, life: .7, t: 0, r: 4, color: '#fff', kind: 'dot', spin: rnd(-8, 8), turn: rnd(0, 6), ...o }); };
    return {
      add,
      burst(x, y, n, colors, { speed = 160, up = 60, g = 380, r = 4, life = .7, kind = 'dot', wide = 6.283, from = 0 } = {}) { for (let i = 0; i < n; i++) { const a = from + Math.random() * wide, v = speed * rnd(.35, 1); add(x, y, { vx: Math.cos(a) * v, vy: Math.sin(a) * v - up, g, r: r * rnd(.6, 1.3), life: life * rnd(.7, 1.2), color: any(colors), kind }); } },
      confetti(W, n = 60) { for (let i = 0; i < n; i++) add(rnd(0, W), rnd(-60, -5), { vx: rnd(-30, 30), vy: rnd(70, 190), g: 30, r: rnd(3.5, 6.5), life: rnd(2, 3.6), color: any(['#e84848', '#f8d038', '#38b060', '#3f8ae0', '#f078b0', '#fff']), kind: 'paper' }); },
      dust(x, y, u) { add(x, y, { vx: rnd(-40, -10), vy: rnd(-26, -6), r: rnd(3, 6) * u, life: .45, color: 'rgba(255,255,255,.6)', kind: 'puff' }); },
      pop(text, x, y, color = '#fff', size = 24) { add(x, y, { vy: -64, g: 44, life: 1, color, text, r: size, kind: 'text' }); },
      ring(x, y, r, color = '#fff') { add(x, y, { r, life: .4, color, kind: 'ring' }); },
      shake(n = 1) { shaking = Math.max(shaking, n); },
      step(dt) { shaking = Math.max(0, shaking - dt * 3.4); list = list.filter(p => (p.t += dt) < p.life); list.forEach(p => { p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.turn += p.spin * dt; }); },
      get shift() { return shaking ? [rnd(-7, 7) * shaking, rnd(-6, 6) * shaking] : [0, 0]; },
      draw(k) {
        const { c } = k;
        for (const p of list) {
          const q = p.t / p.life;
          c.globalAlpha = p.kind === 'text' ? Math.min(1, (1 - q) * 3) : Math.min(1, (1 - q) * 2);
          if (p.kind === 'text') k.text(p.text, p.x, p.y, p.r * k.u * Math.min(1.15, .5 + p.t * 7), p.color);
          else if (p.kind === 'ring') { c.strokeStyle = p.color; c.lineWidth = 5 * k.u * (1 - q); c.beginPath(); c.arc(p.x, p.y, p.r * (.4 + q), 0, 7); c.stroke(); }
          else if (p.kind === 'puff') k.oval(p.color, p.x, p.y, p.r * (1 + q));
          else if (p.kind === 'star') k.star(p.color, p.x, p.y, p.r * 1.7, p.turn, 1.5 * k.u);
          else if (p.kind === 'paper') { c.save(); c.translate(p.x + Math.sin(p.turn) * 6, p.y); c.rotate(p.turn); c.fillStyle = p.color; c.fillRect(-p.r, -p.r * .6 * Math.cos(p.turn * 1.7), p.r * 2, p.r * 1.2 * Math.cos(p.turn * 1.7)); c.restore(); }
          else if (p.kind === 'leaf') { c.save(); c.translate(p.x, p.y); c.rotate(p.turn * .4); k.oval(p.color, 0, 0, p.r * 1.5, p.r * .7); c.restore(); }
          else k.oval(p.color, p.x, p.y, p.r * (1 - q * .5));
          c.globalAlpha = 1;
        }
      }
    };
  }

  /* ---------- the games ---------- */
  // paint(q) is the still picture behind one, drawn once for each size with the kit from pokemon-scenes.js.
  const GAMES = {
    dash: { name: 'Dash', how: ['Tap fast to run. Pick up berries on the way.', 'Tap someone to punch them.', 'Tap an open bag to steal from it. If it\u2019s closed, you fall and spill yours.', 'The most berries wins. Finishing first adds 5.'],
      paint(q) {
        const { W, H } = q;
        q.wash(0, H * .5, '#4aa0ee', '#bfe4fb'); q.glow(W * .8, H * .1, H * .22, '255,250,200', .9);
        q.across(W * .4, x => { const y = q.between(H * .05, H * .15), s = q.between(.7, 1.2) * H * .05; [[-1, 0, .8], [0, -.35, 1.1], [1, 0, .85], [0, .1, 1.2]].forEach(([a, b, r]) => q.oval('rgba(255,255,255,.95)', x + a * s, y + b * s, r * s, r * s * .62)); });
        q.ridge('#8cc4dc', H * .2, H * .02, 9, 0);
      },
      make(g) {
        const LEN = 84, at = [0, 0, 0, 0], speed = [0, 0, 0, 0], pace = g.rivals(4.5, 5.9), bag = [0, 0, 0, 0], shown = [0, 0, 0, 0], LANE = [2, 0, 1, 3], done = [], stun = [0, 0, 0, 0], safe = [0, 0, 0, 0], act = [null, null, null, null], plan = [0, rnd(3, 5), rnd(4, 7), rnd(5, 8)], flap = [0, 1, 2, 3].map(() => ({ open: false, t: rnd(.6, 1.6) }));
        const items = [];
        for (let lane = 0; lane < 4; lane++) for (let x = rnd(4, 7); x < LEN - 2; x += rnd(2.6, 5)) items.push({ at: x, lane, gold: Math.random() < .1, air: 0 });
        let cam = 0, over = 0, run = 0, tapped = 0;
        const size = () => g.H * .165, m = () => Math.max(24, g.H * .054), X = n => (n - cam) * m(), Y = p => g.H * (.555 + LANE[p] * .128), bagAt = p => [X(at[p]) - size() * .4, Y(p) - size() * .46];
        const spill = (p, n) => { n = Math.min(bag[p], n); bag[p] -= n; for (let i = 0; i < n; i++) items.push({ at: hold(at[p] + rnd(.8, 4.6), 0, LEN - .5), lane: Math.floor(rnd(0, 4)), air: .55, from: [at[p], p] }); if (n) g.fx.pop(`\u2212${n}`, X(at[p]), Y(p) - size(), '#ff8078'); };
        const fall = (p, long) => { stun[p] = long; speed[p] = 0; act[p] = null; g.fx.burst(X(at[p]), Y(p), 7, ['rgba(255,255,255,.8)'], { speed: 90, r: 5 * g.u, kind: 'puff', g: 60 }); };
        function punched(a, b) {
          const x = X(at[b]), y = Y(b) - size() * .5;
          g.fx.ring(x, y, size() * .6); g.fx.burst(x, y, 9, ['#f8d038', '#fff', '#ff8040'], { speed: 230 * g.u, kind: 'star', r: 5 * g.u });
          if (safe[b] > 0 || stun[b] > 0) return;
          fall(b, 1.15); spill(b, 2);
          if (!a || !b) { g.fx.shake(.9); M.sound('punch'); }
        }
        function stole(a, b) {
          if (stun[b] > 0 || flap[b].open) {
            const n = Math.min(bag[b], Math.max(1, Math.min(4, Math.ceil(bag[b] / 2))));
            if (!n) return g.fx.pop('0', ...bagAt(b));
            bag[b] -= n; bag[a] += n;
            const [x0, y0] = bagAt(b), [x1, y1] = bagAt(a);
            for (let i = 0; i < n; i++) g.fx.add(x0, y0, { vx: (x1 - x0) / .5, vy: (y1 - y0) / .5 - 150, g: 600, life: .5 + i * .03, r: 7 * g.u, color: '#3f74cc' });
            g.fx.pop(`+${n}`, x1, y1 - size() * .5, '#7df0a0', 28);
            if (!a) M.sound('coin'); else if (!b) M.sound('bad');
            flap[b].open = false; flap[b].t = 1.4;
          } else { fall(a, 1.3); spill(a, Math.max(1, Math.min(5, Math.ceil(bag[a] / 2)))); if (!a) { g.fx.shake(.7); M.sound('bad'); } }
        }
        const start = (p, kind, to, wind) => { act[p] = { kind, to, t: -wind }; };
        return {
          state: { at, bag, flap, stun, X, Y, bagAt, size },
          down(px, py) {
            if (stun[0] > 0 || done.includes(0)) return;
            const x = px * g.W, y = py * g.H, near = p => Math.abs(at[p] - at[0]) < 7 && !done.includes(p), reach = Math.max(25, size() * .3);
            const who = [1, 2, 3].filter(near), b = who.map(p => [p, Math.hypot(x - bagAt(p)[0], y - bagAt(p)[1])]).sort((p, q) => p[1] - q[1])[0], body = who.find(p => Math.abs(x - X(at[p]) - size() * .1) < size() * .48 && y < Y(p) + size() * .08 && y > Y(p) - size());
            if (px >= 0 && !act[0]) { if (b && b[1] < reach) return start(0, 'steal', b[0], 0); if (body) { start(0, 'punch', body, 0); return; } }
            speed[0] = Math.min(11, speed[0] + 1.3); tapped = .1; M.sound('tick');
          },
          step(dt) {
            tapped -= dt;
            speed[0] *= Math.exp(-dt * 1.25);
            for (let p = 0; p < 4; p++) {
              stun[p] -= dt; safe[p] -= dt;
              if (stun[p] <= 0 && stun[p] > -dt * 1.01) { safe[p] = 1; if (!p) speed[0] = 1.5; }
              flap[p].t -= dt; if (flap[p].t < 0) { flap[p].open = !flap[p].open; flap[p].t = flap[p].open ? rnd(1.1, 1.8) : rnd(.8, 1.5); }
              const a = act[p];
              if (a) { a.t += dt; if (a.t >= .17 && !a.hit) { a.hit = true; if (Math.abs(at[a.to] - at[p]) < 9) (a.kind === 'punch' ? punched : stole)(p, a.to); } if (act[p] && a.t > .42) act[p] = null; }
              if (stun[p] > 0 || done.includes(p)) continue;
              if (p) {
                speed[p] += (pace[p] * (1 + .2 * Math.sin(g.t * 2 + p * 2)) * (1 + hold((at[0] - at[p]) * (at[0] > at[p] ? .17 : .05), -.25, 1.2)) - speed[p]) * dt * 2;
                if ((plan[p] -= dt) < 0 && !act[p]) { plan[p] = rnd(3.4, 6.5); const near = [0, 1, 2, 3].filter(o => o !== p && !done.includes(o) && stun[o] <= 0 && Math.abs(at[o] - at[p]) < 5); if (near.length) start(p, Math.random() < .55 ? 'punch' : 'steal', any(near), .75); }
              }
              const was = at[p];
              at[p] = Math.min(LEN, at[p] + speed[p] * dt);
              for (const i of [...items]) if (i.lane === LANE[p] && i.air <= 0 && i.at >= was - .3 && i.at <= at[p] + .3) { items.splice(items.indexOf(i), 1); bag[p] += i.gold ? 3 : 1; if (!p) { M.sound(i.gold ? 'coin' : 'tap'); g.fx.pop(`+${i.gold ? 3 : 1}`, X(at[p]), Y(p) - size(), i.gold ? '#f8d038' : '#fff', 20); } }
              if (speed[p] > 3 && Math.random() < dt * 9) g.fx.dust(X(at[p]) - size() * .25, Y(p), g.u);
              if (at[p] >= LEN) { done.push(p); const n = [5, 3, 2, 1][done.length - 1]; bag[p] += n; g.fx.pop(`+${n}`, X(LEN) - 20 * g.u, Y(p) - size(), '#f8d038', 30); if (done.length === 1) { g.fx.confetti(g.W, 50); M.sound(p ? 'coin' : 'win'); } else if (!p) M.sound('good'); }
            }
            items.forEach(i => { if (i.air > 0) i.air -= dt; });
            run += dt;
            if (done.includes(0) || done.length === 3 || g.t > 40) over += dt;
            if (over > (done.length === 4 ? .8 : 2)) { g.freeze = .9; g.end(bag.map((n, p) => n + (done.includes(p) ? .4 - done.indexOf(p) * .1 : at[p] * .0001))); }
          },
          draw(k) {
            const { W, H, u, c } = k, s = size(), M_ = m(), t = g.t;
            cam += (Math.min(at[0] - W * .43 / M_, LEN + 3.5 - W / M_) - cam) * .12;
            // The stands, moving slower than the track.
            const slow = cam * M_ * .45, sp = H * .092;
            for (let row = 0; row < 3; row++) { const y = H * (.235 + row * .068); k.box(['#5a72a8', '#4c639a', '#40568c'][row], 0, y - H * .02, W, H * .09); const off = slow * (.9 + row * .05) + row * sp * .5; for (let i = Math.floor(off / sp) - 1; i < (off + W) / sp + 1; i++) { const id = g.fans[Math.abs(i * 7 + row * 3) % g.fans.length], x = i * sp - off, wild = done.length ? 1.8 : 1; k.mon(id, x + sp / 2, y + H * .052, sp * .92, { shadow: false, flip: (i + row) % 2, lift: Math.abs(Math.sin(t * 5 * wild + i * 1.7 + row)) * 7 * u * wild }); } k.box('rgba(255,255,255,.22)', 0, y + H * .047, W, 3 * u); }
            k.flags(-20 * u - (slow * 1.1) % (W * .5), W * .55 - (slow * 1.1) % (W * .5), H * .165, 16, t); k.flags(W * .55 - (slow * 1.1) % (W * .5), W * 1.15 - (slow * 1.1) % (W * .5), H * .165, 16, t + 2); k.flags(W * 1.15 - (slow * 1.1) % (W * .5), W * 1.75 - (slow * 1.1) % (W * .5), H * .165, 16, t + 4);
            const wall = 74 * u, w0 = cam * M_ * .8; for (let i = Math.floor(w0 / wall); i < (w0 + W) / wall + 1; i++) { k.box(['#e84848', '#f8f8f0', '#3f8ae0', '#f8f8f0'][((i % 4) + 4) % 4], i * wall - w0, H * .425, wall, H * .042); } k.box(ink, 0, H * .423, W, 3 * u); k.box(ink, 0, H * .466, W, 3 * u);
            // The track.
            for (let i = 0; i < 4; i++) { const y = H * (.47 + i * .128); k.box(i % 2 ? '#d07c4c' : '#c87244', 0, y, W, H * .13); }
            for (let n = Math.floor(cam / 4) * 4; n < cam + W / M_ + 4; n += 4) k.poly('rgba(255,255,255,.1)', 0, [X(n), H * .47], [X(n + 1.6), H * .47], [X(n + 1) - 0, H * .985], [X(n - .6), H * .985]);
            for (let i = 1; i < 4; i++) k.box('rgba(255,255,255,.75)', 0, H * (.47 + i * .128) - 1.5 * u, W, 3 * u);
            k.box('#58a848', 0, H * .982, W, H * .02);
            [[0, '#fff']].forEach(([n]) => k.box('#fff', X(n) + s * .3, H * .47, 6 * u, H * .513));
            const fx = X(LEN); if (fx < W + 60) { const q = 11 * u; for (let r = 0; r < H * .513 / q; r++) for (let j = 0; j < 3; j++) k.box((r + j) % 2 ? '#fff' : ink, fx + j * q, H * .47 + r * q, q, Math.min(q, H * .983 - (H * .47 + r * q))); k.box('#f0f0f4', fx - 4 * u, H * .2, 8 * u, H * .28, 2 * u); k.round('#e84848', fx - 46 * u, H * .19, 100 * u, 30 * u, 6 * u, 3 * u); k.text('Finish', fx + 4 * u, H * .19 + 16 * u, 19 * u); }
            const draw = i => { const y = H * (.53 + i.lane * .128); let x = X(i.at), Yy = y; if (i.air > 0) { const q = 1 - i.air / .55; x = X(i.from[0]) + (x - X(i.from[0])) * q; Yy = Y(i.from[1]) - s * .4 + (y - Y(i.from[1]) + s * .4) * q - Math.sin(q * 3.14) * 60 * u; } if (x < -20 || x > W + 20) return; k.oval('rgba(10,14,30,.22)', x, y + 9 * u, 9 * u, 3 * u); k.berry(x, Yy + (i.air > 0 ? 0 : Math.sin(t * 5 + i.at) * 2 * u), (i.gold ? 11 : 8) * u, i.gold); };
            for (let lane = 0; lane < 4; lane++) {
              items.filter(i => i.lane === lane).forEach(draw);
              const p = LANE.indexOf(lane), x = X(at[p]), y = Y(p);
              if (x < -s || x > W + s) { if (!p) continue; const left = x < 0, X1 = left ? 20 * u : W - 20 * u; k.oval('rgba(24,28,48,.7)', X1, y - s * .4, 17 * u); k.mon(g.who[p], X1, y - s * .4 + 13 * u, 25 * u, { shadow: false }); k.text(left ? '\u25c0' : '\u25b6', left ? X1 + 25 * u : X1 - 25 * u, y - s * .4, 13 * u); continue; }
              if (stun[p] > 0) { k.dizzy(g.who[p], x, y, s, t, 1); shown[p] = bag[p]; const [bx, by] = [x + s * .34, y - s * .1]; pack(k, bx, by, s, true, bag[p], t); continue; }
              const hop = Math.abs(Math.sin(at[p] * 1.7)), wink = safe[p] > 0 && Math.sin(t * 34) > 0, a = act[p];
              pack(k, x - s * .4, y - s * .42 - hop * 7 * u, s, flap[p].open, bag[p], t, p && Math.abs(at[p] - at[0]) < 7);
              k.mon(g.who[p], x, y, s, { flip: true, lift: hop * 9 * u, turn: Math.sin(at[p] * 1.7) * .07 + speed[p] * .012, tall: 1 + (hop - .5) * .07, mark: p ? '' : COLORS[0], alpha: wink ? .45 : 1 });
              if (a && a.t < 0) { k.text('!', x + s * .1, y - s * 1.16, 30 * u, '#ff6050'); glove(k, x + s * .35 - Math.sin(t * 30) * 2 * u, y - s * .5, s * .15, a.kind, 0); }
            }
            // Gloves reach over everyone.
            act.forEach((a, p) => { if (!a || a.t < 0) return; const q = Math.min(1, a.t / .17) * (a.t > .28 ? Math.max(0, 1 - (a.t - .28) / .14) : 1), x0 = X(at[p]) + s * .2, y0 = Y(p) - s * .45, [bx, by] = a.kind === 'steal' ? bagAt(a.to) : [X(at[a.to]), Y(a.to) - s * .5], x1 = x0 + (bx - x0) * q, y1 = y0 + (by - y0) * q, n = 9; for (let i = 0; i < n; i++) { const f = i / n, f2 = (i + .5) / n, dx = (x1 - x0), dy = (y1 - y0), L = Math.hypot(dx, dy) || 1; k.line(ink, 5 * u, [x0 + dx * f, y0 + dy * f], [x0 + dx * f2 - dy / L * 6 * u, y0 + dy * f2 + dx / L * 6 * u], [x0 + dx * (f + 1 / n), y0 + dy * (f + 1 / n)]); k.line('#c8d0dc', 2.4 * u, [x0 + dx * f, y0 + dy * f], [x0 + dx * f2 - dy / L * 6 * u, y0 + dy * f2 + dx / L * 6 * u], [x0 + dx * (f + 1 / n), y0 + dy * (f + 1 / n)]); } glove(k, x1, y1, s * .2, a.kind, Math.atan2(by - y0, bx - x0)); });
            // How far everyone is.
            k.round('rgba(24,28,48,.75)', W * .06, 14 * u, W * .88, 14 * u, 7 * u); [1, 2, 3, 0].forEach(p => k.mon(g.who[p], W * (.08 + .84 * at[p] / LEN), 33 * u, 32 * u, { shadow: false, flip: true })); if (tapped > 0) k.line('rgba(255,255,255,.7)', 3 * u, [X(at[0]) - s * .7, Y(0) - s * .3], [X(at[0]) - s * 1.05, Y(0) - s * .3]);
          }
        };
      } },
    ten: { name: 'Stop at 10', how: 'Tap when you think it\u2019s been 10 seconds. The clock hides after 3.',
      paint(q) {
        const { W, H } = q, n = Math.max(9, Math.round(W / 46));
        for (let i = 0; i < n; i++) { const g = q.c.createLinearGradient(i * W / n, 0, (i + 1) * W / n, 0); g.addColorStop(0, '#7a1626'); g.addColorStop(.5, '#d03448'); g.addColorStop(1, '#7a1626'); q.c.fillStyle = g; q.c.fillRect(i * W / n, 0, W / n + 1, H * .7); }
        q.wash(H * .68, H, '#c88850', '#8a5530'); q.c.fillStyle = 'rgba(60,30,14,.35)'; for (let i = 0; i < 6; i++) q.c.fillRect(0, H * (.69 + i * i * .009 + i * .012), W, 2); q.c.fillStyle = '#f0c850'; q.c.fillRect(0, H * .68, W, 6);
        for (let i = 0; i < n + 1; i++) { q.oval('#a01c30', (i + .5) * W / n, 0, W / n * .62, H * .06); q.oval('#f0c850', (i + .5) * W / n, H * .062, 4, 6); }
        for (let i = 0; i < 4; i++) q.poly('rgba(255,250,210,.1)', [W * (.14 + i * .24) - 8, 0], [W * (.14 + i * .24) + 8, 0], [W * (.14 + i * .24) + W * .13, H * .82], [W * (.14 + i * .24) - W * .13, H * .82]);
      },
      make(g) {
        const stop = [0, ...[1, 2, 3].map(() => 10 + (Math.random() < .5 ? -1 : 1) * rnd(.08, 1.3))], lit = [0, 0, 0, 0];
        let shown = 0, best = -1, party = 0;
        return {
          down() { if (!stop[0] && g.t > .5) { stop[0] = g.t; M.sound('coin'); } },
          step(dt) {
            if (Math.floor(g.t) > shown && g.t < 3.5) { shown++; M.sound('tick'); }
            if (!stop[0] && g.t > 13) stop[0] = 13;
            stop.forEach((n, p) => { if (n && g.t >= n && !lit[p]) { lit[p] = g.t; g.fx.burst(g.W * (.14 + p * .24), g.H * .84, 12, ['#f8d038', '#fff'], { up: 150, speed: 110, kind: 'star', r: 4 * g.u }); } });
            if (stop.every(n => n && g.t > n) && g.t > stop[0] + .4) { best = stop.map((n, p) => [Math.abs(n - 10), p]).sort((a, b) => a[0] - b[0])[0][1]; g.freeze = 2.2; g.fx.confetti(g.W, 50); g.end(stop.map(n => -Math.abs(n - 10))); }
          },
          draw(k) {
            const { W, H, u, c } = k, over = best >= 0, open = g.t < 3.3 || over, show = over ? stop[0] : g.t, R = Math.min(W * .27, H * .19), x = W / 2, y = H * .33;
            // A big stopwatch, with a cloth over it once it hides.
            const tick = open && !over ? Math.sin(g.t * 6.283) * 1.4 * u : 0;
            k.round('#c8a030', x - 11 * u, y - R - 26 * u, 22 * u, 22 * u, 4 * u, 3 * u); k.round('#e8c050', x - 19 * u, y - R - 36 * u, 38 * u, 14 * u, 5 * u, 3 * u);
            k.oval('#e8c050', x, y, R + 13 * u, R + 13 * u, 4 * u); k.oval('#fdfdf6', x, y, R, R, 3 * u);
            for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283 - 1.571; k.line(ink, (i ? 2.5 : 5) * u, [x + Math.cos(a) * R * .84, y + Math.sin(a) * R * .84], [x + Math.cos(a) * R * .95, y + Math.sin(a) * R * .95]); k.text(String(i || 10), x + Math.cos(a) * R * .68, y + Math.sin(a) * R * .68, R * .17, ink, 'center', ''); }
            const a = show / 10 * 6.283 - 1.571 + tick * .01; k.line('#e03a30', 5 * u, [x - Math.cos(a) * R * .16, y - Math.sin(a) * R * .16], [x + Math.cos(a) * R * .8, y + Math.sin(a) * R * .8]); k.oval('#e03a30', x, y, 7 * u);
            if (open) { k.round('rgba(24,28,48,.9)', x - 50 * u, y + R * .2, 100 * u, 34 * u, 8 * u); k.text(show.toFixed(over ? 2 : 1), x, y + R * .2 + 18 * u, 27 * u, '#f8d038', 'center', ''); }
            const drop = over ? Math.max(0, 1 - party * 3) : Math.min(1, Math.max(0, (g.t - 3) * 3)); if (over) party += 1 / 60;
            if (drop > 0) { c.save(); c.beginPath(); c.arc(x, y, R + 16 * u, 0, 7); c.clip(); const b = y - R - 18 * u + (R * 2 + 36 * u) * drop; k.box('#4a3a8c', x - R - 20 * u, y - R - 20 * u, R * 2 + 40 * u, b - y + R + 20 * u); for (let i = 0; i < 6; i++) k.box('rgba(255,255,255,.08)', x - R + i * R * .38, y - R - 20 * u, R * .14, b - y + R + 20 * u); k.text('?', x, y + (drop - 1) * R * 2, R * 1.1, '#f8d038'); c.restore(); }
            for (let p = 0; p < 4; p++) {
              const X = W * (.14 + p * .24), out = stop[p] && g.t >= stop[p], Yy = H * .855, w = Math.min(W * .105, 62 * u);
              k.oval(out ? '#fff2b0' : 'rgba(255,240,180,.25)', X, Yy, w * 1.1, 13 * u); k.box(['#a83030', '#2c5ea0', '#28804a', '#b08018'][p], X - w, Yy, w * 2, 30 * u, 3 * u); k.oval(COLORS[p], X, Yy, w, 9 * u, 3 * u);
              if (over && p !== best && Math.abs(stop[p] - 10) === Math.max(...stop.map(n => Math.abs(n - 10)))) k.sad(g.who[p], X, Yy + 3 * u, k.S * .95, k.t);
              else k.mon(g.who[p], X, Yy + 3 * u, k.S * .98, { tall: 1 + Math.sin(k.t * 5 + p) * .02, lift: p === best ? Math.abs(Math.sin(k.t * 8)) * 26 * u : out && !over ? Math.max(0, Math.sin((g.t - lit[p]) * 9)) * Math.max(0, 1 - (g.t - lit[p]) * 1.5) * 18 * u : 0, mark: p ? '' : COLORS[0] });
              if (out) k.text(over ? stop[p].toFixed(2) : 'Stopped', X, Yy + 18 * u, (over ? 19 : 13) * u, p === best ? '#f8d038' : '#fff');
            }
          }
        };
      } },
    red: { name: 'Red Light', how: 'Hold to walk. Let go before it turns around, or you go back to the start.',
      paint(q) {
        const { W, H } = q;
        q.wash(0, H * .36, '#6cb8f0', '#dff2fc'); q.ridge('#a8d4b4', H * .28, H * .03, 8, 0); q.ridge('#7cba6c', H * .325, H * .015, 8, 0); q.wash(H * .345, H, '#8ccc5c', '#5ca03c');
        for (let i = 0; i < 9; i++) { const a = i / 9, b = (i + 1) / 9, y = n => H * (.36 + (n ** 1.7) * .64); q.poly(i % 2 ? '#e8d09c' : '#dec48c', [W * (.36 - a * .34), y(a)], [W * (.64 + a * .34), y(a)], [W * (.64 + b * .34), y(b)], [W * (.36 - b * .34), y(b)]); }
        [[.1, .4, .6], [.9, .4, .6], [.02, .55, 1], [.98, .55, 1]].forEach(([x, y, s]) => { q.c.fillStyle = '#6a4a30'; q.c.fillRect(W * x - H * .012 * s, H * (y - .1 * s), H * .024 * s, H * .13 * s); [[0, -.19, .085], [-.05, -.14, .07], [.05, -.14, .07]].forEach(([a, b, r]) => { q.oval('#22402c', W * x + a * H * s, H * (y + b * s), r * H * s + 3, r * H * s + 3); }); [[0, -.19, .085], [-.05, -.14, .07], [.05, -.14, .07]].forEach(([a, b, r]) => { q.oval('#f0a0c0', W * x + a * H * s, H * (y + b * s), r * H * s, r * H * s); q.oval('#fbc8dc', W * x + (a - .02) * H * s, H * (y + (b - .02) * s), r * .5 * H * s, r * .5 * H * s); }); });
        for (let i = 0; i < 26; i++) q.oval(['#fff', '#f8d038', '#f078b0'][i % 3], q.between(0, 1) < .5 ? q.between(0, W * .12) : q.between(W * .88, W), q.between(H * .7, H), 3, 3);
      },
      make(g) {
        const at = [0, 0, 0, 0], pace = g.rivals(.075, .105), nerve = [0, ...[1, 2, 3].map(() => rnd(.12, .5))], done = [], sent = [null, null, null, null];
        const spare = any(g.deck.filter(id => !g.who.includes(id))) || g.who[1];
        let going = false, look = false, next = rnd(2, 3.4), turning = 0, petal = 0;
        const Y = n => g.H * (.93 - n * .53), Xp = p => g.W * (.5 + (p - 1.5) * (.225 - at[p] * .1));
        const caught = p => { sent[p] = { from: at[p], t: 0 }; g.fx.burst(Xp(p), Y(at[p]) - 30 * g.u, 10, ['#ff6050', '#f8d038'], { kind: 'star', speed: 200, r: 5 * g.u }); if (!p) { M.sound('lose'); g.fx.shake(1); } };
        return {
          down() { going = true; }, up() { going = false; }, needs: [spare],
          step(dt) {
            next -= dt;
            turning = !look && next < .42 ? 1 - next / .42 : look ? 1 : 0;
            if ((petal -= dt) < 0) { petal = .25; g.fx.add(rnd(0, g.W), -8, { vx: rnd(-26, 6), vy: rnd(30, 60), r: 3.4 * g.u, life: 5, color: any(['#fbc8dc', '#f0a0c0']), kind: 'leaf', spin: rnd(-3, 3) }); }
            if (next <= 0) { look = !look; next = look ? rnd(1, 1.7) : rnd(1.2, 3.2); M.sound(look ? 'bad' : 'tap'); for (let p = 1; p < 4; p++) nerve[p] = rnd(.02, .7); }
            for (let p = 0; p < 4; p++) {
              if (done.includes(p)) continue;
              if (sent[p]) { sent[p].t += dt / .8; at[p] = sent[p].from * Math.max(0, 1 - sent[p].t); if (sent[p].t >= 1) { sent[p] = null; at[p] = 0; g.fx.burst(Xp(p), Y(0), 8, ['rgba(255,255,255,.8)'], { kind: 'puff', speed: 80, g: 40, r: 6 * g.u }); } continue; }
              const walks = p ? !look && next > nerve[p] || look && nerve[p] < .06 && next > .8 : going;
              if (walks) { at[p] += (p ? pace[p] : .115) * dt; if (Math.random() < dt * 5) g.fx.dust(Xp(p), Y(at[p]), g.u); if (look && turning === 1 && (p || next < 1.6)) { caught(p); continue; } }
              if (at[p] >= 1) { at[p] = 1; done.push(p); g.fx.confetti(g.W, 24); if (!p) M.sound('good'); }
            }
            if (done.includes(0) || done.length === 3 || g.t > 45) { g.freeze = .8; g.end(at.map((n, p) => done.includes(p) ? 10 - done.indexOf(p) : n)); }
          },
          draw(k) {
            const { W, H, u, c } = k, big = H * .2;
            // The finish, and whoever is watching.
            k.box('#fff', W * .5 - W * .15, Y(1) - 4 * u, W * .3, 8 * u); for (let i = 0; i < 10; i++) if (i % 2) k.box('#e84848', W * .35 + i * W * .03, Y(1) - 4 * u, W * .03, 8 * u);
            if (look) for (const p of [0, 1, 2, 3]) if (!done.includes(p)) { const x = Xp(p), y = Y(at[p]); k.poly('rgba(255,90,70,.17)', 0, [W / 2 - 4 * u, H * .2], [W / 2 + 4 * u, H * .2], [x + 34 * u, y], [x - 34 * u, y]); }
            k.oval('#a8794c', W / 2, H * .335, W * .13, H * .022, 3 * u); k.mon(spare, W / 2, H * .335, big, { flip: turning > .5, wide: turning && turning < 1 ? Math.max(.1, Math.abs(1 - turning * 2)) : 1, tall: look ? 1.06 : 1 + Math.sin(k.t * 3) * .015 });
            if (look) { k.text('!', W / 2 + big * .55, H * .16, 44 * u, '#ff6050'); }
            const lx = W * .13, ly = H * .05; k.round('#30343e', lx - 19 * u, ly, 38 * u, 92 * u, 9 * u, 3 * u); [['#ff5040', look], ['#ffd040', !look && turning > 0], ['#50e070', !look && !turning]].forEach(([col, on], i) => { if (on) k.oval(col + '55', lx, ly + (18 + i * 28) * u, 21 * u); k.oval(on ? col : '#565c6a', lx, ly + (18 + i * 28) * u, 11 * u, 11 * u, 2 * u); });
            k.round(look ? '#e04040' : turning ? '#e8a820' : '#38b060', W * .5 - 54 * u, H * .045, 108 * u, 32 * u, 9 * u, 3 * u); k.text(look ? 'Stop' : turning ? 'Careful' : 'Go', W * .5, H * .045 + 17 * u, 20 * u);
            [0, 1, 2, 3].sort((a, b) => at[b] - at[a]).forEach(p => { const s = H * (.2 - at[p] * .085), f = sent[p]; if (f) return void k.mon(g.who[p], Xp(p), Y(at[p]), s, { turn: f.t * 12, lift: Math.sin(Math.min(1, f.t) * 3.14) * H * .16 }); const walks = (p ? !look : going) && !done.includes(p); k.mon(g.who[p], Xp(p), Y(at[p]), s, { lift: done.includes(p) ? Math.abs(Math.sin(k.t * 8 + p)) * 14 * u : walks ? Math.abs(Math.sin(k.t * 9 + p)) * 7 * u : 0, turn: walks ? Math.sin(k.t * 9 + p) * .07 : look && !done.includes(p) ? Math.sin(k.t * 50 + p) * .015 : 0, mark: p ? '' : COLORS[0] }); });
          }
        };
      } },
    jump: { name: 'Jump', how: 'Tap to jump over the log. It gets faster.',
      paint(q) {
        const { W, H } = q;
        q.wash(0, H * .5, '#4a58b8', '#f08c8c', '#ffd890'); q.glow(W * .5, H * .46, H * .3, '255,240,190', .95); q.oval('#fff4cc', W * .5, H * .455, H * .07, H * .07);
        q.across(W * .5, x => { const s = H * .035; [[-1.4, .1, .8], [0, -.2, 1.1], [1.4, .1, .8]].forEach(([a, b, r]) => q.oval('rgba(255,220,220,.75)', x + a * s, H * .14 + b * s, r * s * 1.4, r * s * .55)); });
        q.wash(H * .49, H, '#f0a080', '#4a8cc0', '#2c5c98'); q.poly('#6a5088', [W * -.05, H * .495], [W * .1, H * .4], [W * .2, H * .43], [W * .32, H * .495]); q.poly('#7a5c98', [W * .72, H * .495], [W * .84, H * .42], [W * .92, H * .44], [W * 1.05, H * .495]);
        q.c.fillStyle = 'rgba(255,240,200,.5)'; for (let i = 0; i < 16; i++) q.c.fillRect(W * .5 - (8 + i * 5) * q.between(.5, 1), H * (.5 + i * .012), (16 + i * 10) * q.between(.5, 1), 2.4);
      },
      make(g) {
        const jump = [0, 0, 0, 0], out = [0, 0, 0, 0], skill = [0, ...[1, 2, 3].map(() => rnd(6, 15))], plan = [0, 0, 0, 0], land = [0, 0, 0, 0], fell = [];
        let log = 1.35, way = -1, laps = 0;
        const X = p => .2 + p * .2, AIR = .62, FLOOR = .74;
        return {
          down() { if (!out[0] && jump[0] <= 0) { jump[0] = AIR; M.sound('jump'); g.fx.burst(X(0) * g.W, g.H * FLOOR, 5, ['rgba(255,255,255,.8)'], { kind: 'puff', speed: 70, up: 10, g: 40, r: 5 * g.u }); } },
          step(dt) {
            const was = log, v = .55 + laps * .075;
            log += way * v * dt;
            if (way < 0 && log < -.35 || way > 0 && log > 1.35) { way *= -1; laps++; g.fx.pop(String(laps), g.W / 2, g.H * .2, '#f8d038', 56); for (let p = 1; p < 4; p++) plan[p] = laps > skill[p] || Math.random() < .035 * Math.max(0, laps - 2) ? 1 : 0; }
            if (laps > 3 && Math.random() < dt * 30) g.fx.add(log * g.W, g.H * FLOOR - 4, { vx: -way * rnd(60, 200), vy: rnd(-120, -20), g: 300, r: 3 * g.u, life: .4, color: any(['#ffb040', '#ff7030', '#fff0a0']) });
            for (let p = 0; p < 4; p++) {
              if (out[p]) { const had = out[p]; out[p] += dt; if (had < .5 && out[p] >= .5) { g.fx.burst(X(p) * g.W, g.H * .87, 20, ['#fff', '#bfe4fb', '#7cc0f0'], { speed: 200 * g.u, up: 220 * g.u, g: 620, r: 6 * g.u }); g.fx.ring(X(p) * g.W, g.H * .88, 50 * g.u); if (!p) M.sound('splash'); } continue; }
              if (jump[p] > 0) { jump[p] -= dt; if (jump[p] <= 0) land[p] = .18; }
              land[p] -= dt;
              const gap = (X(p) - log) * way;
              if (p && jump[p] <= 0 && gap > 0 && gap / v < AIR * .5 && !plan[p]) jump[p] = AIR;
              if ((was - X(p)) * (log - X(p)) <= 0) { const h = Math.sin(Math.max(0, jump[p]) / AIR * Math.PI); if (h < .42) { out[p] = .01; if (!p) { M.sound('punch'); g.fx.shake(1); } g.fx.burst(X(p) * g.W, g.H * FLOOR - 20, 8, ['#f8d038', '#fff'], { kind: 'star', r: 5 * g.u, speed: 200 }); fell.push(p); } else if (!p) g.fx.pop('+1', X(0) * g.W, g.H * (FLOOR - .32), '#7df0a0', 18); }
            }
            if (fell.length >= 3 || fell.includes(0) && out[0] > 1.5) { g.freeze = .8; g.end([0, 1, 2, 3].map(p => fell.includes(p) ? fell.indexOf(p) : 9 + Math.random())); }
          },
          draw(k) {
            const { W, H, u, c } = k, floor = H * FLOOR, t = k.t;
            for (let i = 0; i < 7; i++) { const y = H * (.53 + i * .035); for (let j = -1; j < W / (70 * u) + 1; j++) k.line('rgba(255,255,255,.35)', 2 * u, [j * 70 * u + Math.sin(t + i) * 14 * u + (i % 2) * 34 * u, y], [j * 70 * u + 22 * u + Math.sin(t + i) * 14 * u + (i % 2) * 34 * u, y]); }
            // Fans in boats.
            for (let i = 0; i < 3; i++) { const x = W * (.17 + i * .33), y = H * .575 + Math.sin(t * 1.4 + i * 2) * 4 * u; k.mon(g.fans[i % g.fans.length], x - 14 * u, y, 44 * u, { shadow: false, lift: Math.abs(Math.sin(t * 5 + i)) * 6 * u }); k.mon(g.fans[(i + 3) % g.fans.length], x + 18 * u, y, 44 * u, { shadow: false, flip: true, lift: Math.abs(Math.sin(t * 5 + i + 1)) * 6 * u }); k.poly(['#e84848', '#f8f0e0', '#3f8ae0'][i], 3 * u, [x - 46 * u, y - 9 * u], [x + 46 * u, y - 9 * u], [x + 32 * u, y + 13 * u], [x - 32 * u, y + 13 * u]); }
            // A floating platform.
            k.poly('#7a5030', 3 * u, [W * .03, floor - 12 * u], [W * .97, floor - 12 * u], [W * 1.0, floor + 24 * u], [0, floor + 24 * u]); for (let i = 0; i < 12; i++) k.poly(i % 2 ? '#c89058' : '#d49c64', 0, [W * (.035 + i * .0775), floor - 10 * u], [W * (.035 + (i + 1) * .0775), floor - 10 * u], [W * (.005 + (i + 1) * .0825), floor + 22 * u], [W * (.005 + i * .0825), floor + 22 * u]); k.box('#5a3820', 0, floor + 23 * u, W, 14 * u); for (let i = 0; i < 9; i++) k.oval('rgba(255,255,255,.6)', W * i / 8, floor + 40 * u + Math.sin(t * 3 + i) * 2 * u, 34 * u, 6 * u);
            for (let p = 0; p < 4; p++) { const h = Math.sin(Math.max(0, jump[p]) / AIR * Math.PI), o = out[p], q = land[p] > 0 ? land[p] / .18 : 0; if (o && o < .5) k.mon(g.who[p], X(p) * W, floor + 8 * u + o * 2 * H * .14, k.S * .95, { turn: o * 9, lift: Math.sin(o * 6.28) * H * .2, shadow: false }); else if (!o) k.mon(g.who[p], X(p) * W, floor + 8 * u, k.S * .98, { lift: h * H * .17, tall: 1 + h * .1 - q * .22, wide: 1 - h * .06 + q * .15, mark: p ? '' : COLORS[0] }); }
            const x = log * W, r = 21 * u, a = log * W / r;
            k.oval('rgba(10,14,30,.3)', x, floor + 14 * u, r * 1.3, 7 * u); k.round('#7a5030', x - r, floor - 28 * u, r * 2, r * 2, r, 3 * u); k.oval('#8a5f3c', x, floor + 10 * u - r, r, r, 3 * u); k.oval('#e0b880', x, floor + 10 * u - r, r * .7); c.strokeStyle = '#8a5f3c'; c.lineWidth = 2.4 * u; [.5, .28].forEach(n => { c.beginPath(); c.arc(x, floor + 10 * u - r, r * n, a, a + 5); c.stroke(); }); for (let i = 0; i < 3; i++) k.line('rgba(255,255,255,.6)', 3 * u, [x - way * (r + (8 + i * 4) * u), floor - (22 - i * 13) * u], [x - way * (r + (20 + laps * 4 + i * 4) * u), floor - (22 - i * 13) * u]);
            for (let p = 0; p < 4; p++) if (out[p] >= .5) { const Yy = H * .955 + Math.sin(t * 3 + p) * 5 * u; c.save(); c.beginPath(); c.rect(0, 0, W, Yy - 10 * u); c.clip(); k.sad(g.who[p], X(p) * W, Yy + 12 * u, k.S * .85, t); c.restore(); k.oval('rgba(255,255,255,.65)', X(p) * W, Yy - 9 * u, 40 * u, 6 * u); }
            k.round('rgba(24,28,48,.75)', W / 2 - 34 * u, 14 * u, 68 * u, 44 * u, 10 * u); k.text(String(laps), W / 2, 37 * u, 34 * u, '#f8d038');
          }
        };
      } },
    catch: { name: 'Catch', how: 'Slide to move. Catch the berries and stay away from the rocks.',
      paint(q) {
        const { W, H } = q;
        q.wash(0, H * .8, '#7cc8f4', '#e4f6e0'); q.glow(W * .15, H * .2, H * .3, '255,255,220', .8); q.ridge('#a4d8a0', H * .6, H * .04, 8, 0); q.ridge('#7cc068', H * .68, H * .03, 8, 0);
        q.c.fillStyle = '#7a5434'; [[.12, .05], [.88, .05]].forEach(([x, w]) => q.poly('#7a5434', [W * (x - w * .5), H * .1], [W * (x + w * .5), H * .1], [W * (x + w), H * .86], [W * (x - w), H * .86])); q.wash(H * .82, H, '#78c050', '#4c9434');
        for (let i = 0; i < 14; i++) q.oval(['#3f9a48', '#338a40', '#4cac50'][i % 3], W * i / 13, H * q.between(0, .06), H * .1, H * .075);
        for (let i = 0; i < 30; i++) { const x = q.between(0, W), y = q.between(H * .86, H); q.poly('#5cab3c', [x - 5, y], [x, y - 12], [x + 5, y]); }
      },
      make(g) {
        const x = [.5, .15, .38, .85], score = [0, 0, 0, 0], quick = g.rivals(.42, .62), things = [], hit = [0, 0, 0, 0], got = [0, 0, 0, 0], face = [1, 1, 1, 1];
        let aim = .5, next = 0, rustle = 0;
        const leaves = Array.from({ length: 26 }, (_, i) => ({ x: i / 25, y: rnd(-.03, .07), r: rnd(.07, .11), c: any(['#3f9a48', '#4cac50', '#338a40', '#5cb85c']) })), fruit = Array.from({ length: 16 }, () => [rnd(.02, .98), rnd(.02, .13)]);
        return {
          down(px) { aim = px; }, move(px) { aim = px; },
          step(dt) {
            next -= dt; rustle -= dt;
            if (next < 0 && g.t < 19) { next = rnd(.22, .5) * (1 - g.t / 45); const bad = Math.random() < .24, X = rnd(.07, .93); rustle = .2; things.push({ x: X, y: .06, v: rnd(.05, .12), a: rnd(.42, .62), bad, big: !bad && Math.random() < .13, turn: rnd(0, 6) }); if (Math.random() < .6) g.fx.add(X * g.W, g.H * .13, { vx: rnd(-20, 20), vy: rnd(20, 50), r: 4 * g.u, life: 2.4, color: any(['#4cac50', '#8cc850', '#f0c040']), kind: 'leaf', spin: rnd(-4, 4) }); }
            const go = (p, by) => { x[p] = hold(x[p] + by, .06, .94); if (Math.abs(by) > .001) face[p] = Math.sign(by); };
            go(0, hold(aim - x[0], -1.5 * dt, 1.5 * dt));
            for (let p = 1; p < 4; p++) {
              const rock = things.find(b => b.bad && b.y > .45 && b.y < .8 && Math.abs(b.x - x[p]) < .1), t = things.filter(b => !b.bad && b.y < .72).sort((a, b) => Math.abs(a.x - x[p]) - a.y - (Math.abs(b.x - x[p]) - b.y))[p % 2];
              const to = rock ? x[p] + (x[p] >= rock.x ? .2 : -.2) : t ? t.x : x[p];
              go(p, hold(to - x[p], -quick[p] * dt, quick[p] * dt));
            }
            for (const b of [...things]) {
              b.v += b.a * dt; b.y += b.v * dt;
              const p = b.y > .66 && b.y < .82 ? [0, 1, 2, 3].filter(p => Math.abs(x[p] - b.x) < .085).sort((p, q) => Math.abs(x[p] - b.x) - Math.abs(x[q] - b.x))[0] : undefined;
              if (p !== undefined) {
                const n = b.bad ? -2 : b.big ? 3 : 1, X = b.x * g.W, Y = b.y * g.H;
                score[p] = Math.max(0, score[p] + n);
                if (b.bad) { hit[p] = .7; g.fx.burst(X, Y, 10, ['#8d97ad', '#c0c6d4', '#f8d038'], { speed: 180, r: 5 * g.u }); } else { got[p] = .25; g.fx.burst(X, Y, 6, b.big ? ['#f2cb3c', '#fff'] : ['#6ca0f0', '#fff'], { speed: 120, r: 4 * g.u }); }
                if (!p || Math.abs(n) > 1) g.fx.pop(n > 0 ? `+${n}` : `\u2212${-n}`, X, Y - 30 * g.u, n > 0 ? b.big ? '#f8d038' : '#fff' : '#ff8078', p ? 16 : 26);
                if (!p) { M.sound(b.bad ? 'punch' : 'coin'); if (b.bad) g.fx.shake(.8); }
              }
              if (p !== undefined || b.y > .9) { if (p === undefined) g.fx.burst(b.x * g.W, g.H * .9, 5, [b.bad ? '#8d97ad' : '#3f74cc'], { speed: 80, r: 3.5 * g.u }); things.splice(things.indexOf(b), 1); }
            }
            hit.forEach((n, p) => { hit[p] = Math.max(0, n - dt); got[p] = Math.max(0, got[p] - dt); });
            if (g.t > 21.5) { g.freeze = .6; g.end(score.map((n, p) => n + (p ? 0 : .01))); }
          },
          draw(k) {
            const { W, H, u, c } = k, t = k.t, s = k.S * .95;
            const sway = rustle > 0 ? Math.sin(t * 50) * 3 * u : Math.sin(t * 1.3) * 2 * u;
            things.forEach(b => { const X = b.x * W, Y = b.y * H, r = (b.big ? 19 : 13) * u; if (!b.bad) { k.oval('rgba(10,14,30,.16)', X, H * .885, r * b.y, 4 * u * b.y); return k.berry(X, Y, r, b.big, 3); } k.poly('#7a8090', 3 * u, ...[0, 1, 2, 3, 4, 5, 6].map(i => { const a = i / 7 * 6.283 + b.turn + t * 2, q = r * (i % 2 ? 1.15 : 1.4); return [X + Math.cos(a) * q, Y + Math.sin(a) * q]; })); k.oval('rgba(255,255,255,.3)', X - r * .4, Y - r * .5, r * .4, r * .25); });
            leaves.forEach(l => k.oval('#1f4a2a', l.x * W + sway * (l.x - .5), l.y * H, l.r * H + 3 * u, l.r * H * .8 + 3 * u)); leaves.forEach(l => k.oval(l.c, l.x * W + sway * (l.x - .5), l.y * H, l.r * H, l.r * H * .8)); fruit.forEach(([a, b], i) => k.berry(a * W + sway * (a - .5), b * H, 8 * u, i % 7 === 0, 2));
            [1, 2, 3, 0].forEach(p => {
              const X = x[p] * W, Y = H * .885, bump = got[p] / .25;
              if (hit[p] > 0) k.dizzy(g.who[p], X, Y, s * .9, t, face[p]); else k.mon(g.who[p], X, Y, s, { flip: face[p] > 0, lift: Math.abs(Math.sin(t * 9 + p)) * 5 * u, tall: 1 - bump * .1, wide: 1 + bump * .08, mark: p ? '' : COLORS[0] });
              // Everyone's basket fills up.
              const by = Y + 6 * u, bw = 25 * u, n = Math.min(9, score[p]); for (let i = 0; i < n; i++) k.berry(X + ((i % 4) - 1.5) * 11 * u + (i > 3 ? 5 * u : 0), by - (22 + (i > 3 ? 8 : 0) + (i > 7 ? 7 : 0)) * u, 7 * u, false, 1.6); k.poly('#c08848', 2.6 * u, [X - bw, by - 20 * u], [X + bw, by - 20 * u], [X + bw * .76, by], [X - bw * .76, by]); k.line('#8a5a28', 2 * u, [X - bw * .9, by - 13 * u], [X + bw * .9, by - 13 * u]); k.line('#8a5a28', 2 * u, [X - bw * .82, by - 6 * u], [X + bw * .82, by - 6 * u]); k.text(String(score[p]), X, by + 13 * u, 19 * u, p ? '#fff' : '#f8d038');
            });
            const left = Math.max(0, Math.ceil(19 - g.t)); k.oval('rgba(24,28,48,.8)', W / 2, H * .2, 25 * u); k.text(String(left), W / 2, H * .2 + 1, (left < 6 ? 28 + Math.sin(t * 12) * 4 : 25) * u, left < 6 ? '#ff8078' : '#fff');
          }
        };
      } },
    count: { name: 'Count', how: 'Count how many of the one shown go past.',
      paint(q) {
        const { W, H } = q;
        q.wash(0, H * .5, '#241c54', '#6a3a80', '#e8806c'); for (let i = 0; i < 50; i++) q.oval('rgba(255,255,255,.8)', q.between(0, W), q.between(0, H * .3), 1.3, 1.3);
        const n = Math.max(3, Math.round(W / 130)); for (let i = 0; i < n; i++) { const x = i * W / n + 5, w = W / n - 10, y = H * .34; q.c.fillStyle = '#4a2c3c'; q.c.fillRect(x + 4, y, w - 8, H * .19); q.glow(x + w / 2, y + H * .1, w * .6, '255,210,120', .8); for (let j = 0; j < 6; j++) q.poly(j % 2 ? '#fff' : ['#e84848', '#3f8ae0', '#38b060'][i % 3], [x + j * w / 6, y - H * .035], [x + (j + 1) * w / 6, y - H * .035], [x + (j + 1) * w / 6 + (j - 2) * 2, y + H * .012], [x + j * w / 6 + (j - 3) * 2, y + H * .012]); q.c.fillStyle = '#7a4a34'; q.c.fillRect(x, y + H * .115, w, H * .075); }
        q.wash(H * .52, H, '#9a7a78', '#5c4658'); for (let i = 0; i < 9; i++) { q.c.fillStyle = 'rgba(30,16,36,.16)'; q.c.fillRect(0, H * (.53 + i * i * .0058), W, 2); }
      },
      make(g) {
        const target = any(g.deck), kinds = [target, ...mix(g.deck.filter(id => id !== target)).slice(0, 5)], total = 5 + Math.floor(rnd(0, 9)), crowd = mix([...Array(total).fill(target), ...Array.from({ length: total + 4 }, () => any(kinds.slice(1)))]);
        const run = crowd.map((id, i) => ({ id, at: 1.2 + i * rnd(.32, .46), lane: rnd(.6, .93), way: Math.random() < .5 ? 1 : -1, v: rnd(.42, .75), gait: Math.random() < .14 ? 'roll' : Math.random() < .3 ? 'bounce' : '' })), last = Math.max(...run.map(r => r.at + 1.3 / r.v)), said = [null, ...[1, 2, 3].map(() => Math.max(0, total + Math.round(rnd(-2.4, 2.4))))];
        let panel = null, spark = 1;
        return {
          needs: kinds,
          step(dt) {
            if ((spark -= dt) < 0 && !panel) { spark = rnd(1, 2.2); const x = rnd(.1, .9) * g.W, y = rnd(.04, .2) * g.H; g.fx.burst(x, y, 24, any([['#f8d038', '#fff'], ['#f078b0', '#fff'], ['#6cc4f8', '#fff'], ['#7df0a0', '#fff']]), { speed: 150 * g.u, up: 0, g: 70, r: 3 * g.u, life: 1.1 }); }
            if (g.t > last + .3 && !panel) {
              let n = 5;
              const show = make('strong', { textContent: n }), step = by => { n = hold(n + by, 0, 40); show.textContent = n; M.sound('tick'); };
              const less = button('\u2212', 'small-button square', () => step(-1)), more = button('+', 'small-button square', () => step(1));
              less.setAttribute('aria-label', 'One less');
              more.setAttribute('aria-label', 'One more');
              panel = make('div', { className: 'race-card' }, make('h2', { textContent: `How many ${nameOf(target)}?` }), make('div', { className: 'row counter' }, less, show, more), button('OK', 'main-button', () => { panel.remove(); said[0] = n; g.freeze = 2.4; g.fx.confetti(g.W, 30); M.sound(n === total ? 'win' : 'tap'); g.end(said.map((s, p) => -Math.abs(s - total) - (p ? .01 : 0))); }));
              g.root.append(panel);
            }
          },
          draw(k) {
            const { W, H, u, c } = k, t = k.t;
            const n = Math.max(5, Math.round(W / (62 * u))); k.line('#2c1c3c', 2 * u, ...Array.from({ length: n + 1 }, (_, i) => [W * i / n, H * .25 + Math.sin(i / n * 3.14 * 2) * 6 * u + 8 * u])); for (let i = 0; i < n; i++) { const x = W * (i + .5) / n, y = H * .255 + Math.sin((i + .5) / n * 6.28) * 6 * u + 8 * u, a = Math.sin(t * 1.8 + i) * .12; c.save(); c.translate(x, y); c.rotate(a); k.oval('rgba(255,170,90,.28)', 0, 17 * u, 27 * u); k.round(i % 2 ? '#e84848' : '#f8f0e0', -11 * u, 4 * u, 22 * u, 26 * u, 10 * u, 2 * u); k.box('rgba(0,0,0,.2)', -11 * u, 12 * u, 22 * u, 1.5 * u); k.box('rgba(0,0,0,.2)', -11 * u, 20 * u, 22 * u, 1.5 * u); c.restore(); }
            run.filter(r => g.t > r.at).sort((a, b) => a.lane - b.lane).forEach(r => { const q = -.15 + (g.t - r.at) * r.v; if (q > 1.15) return; const x = (r.way > 0 ? q : 1 - q) * W, s = k.S * (.6 + r.lane * .5), y = r.lane * H; if (r.gait === 'roll') { c.save(); c.translate(x, y - s * .5); c.rotate(r.way * g.t * 9); k.mon(r.id, 0, s * .5, s, { shadow: false }); c.restore(); } else k.mon(r.id, x, y, s, { flip: r.way > 0, lift: Math.abs(Math.sin(g.t * (r.gait ? 6 : 11) + r.at)) * (r.gait ? 36 : 9) * u, turn: Math.sin(g.t * 11 + r.at) * .08 }); if (Math.random() < .12) g.fx.dust(x - r.way * s * .3, y, u); });
            const f = 88 * u; k.round('#8a5a34', W / 2 - f * .72, 8 * u, f * 1.44, f + 14 * u, 9 * u, 3 * u); k.round('#fdf6e0', W / 2 - f * .62, 15 * u, f * 1.24, f, 6 * u); k.mon(target, W / 2, f + 10 * u, f * .88, { shadow: false, tall: 1 + Math.sin(t * 4) * .02 });
            if (said[0] !== null) { const off = said.map(n => Math.abs(n - total)), best = Math.min(...off), worst = Math.max(...off); k.box('rgba(20,22,34,.78)', 0, H * .3, W, H * .58); k.text(`There were ${total}`, W / 2, H * .37, 28 * u, '#f8d038'); for (let p = 0; p < 4; p++) { const x = W * (.14 + p * .24); if (off[p] === worst && worst > best) k.sad(g.who[p], x, H * .73, k.S * .9, t); else k.mon(g.who[p], x, H * .73, k.S * .95, { shadow: false, lift: off[p] === best ? Math.abs(Math.sin(t * 8 + p)) * 22 * u : 0 }); k.text(String(said[p]), x, H * .79, 30 * u, off[p] === best ? '#7df0a0' : '#fff'); } }
          }
        };
      } },
    copy: { name: 'Copy', how: 'Watch the order, then tap it back.',
      paint(q) {
        const { W, H } = q;
        q.wash(0, H, '#1c1440', '#3c1c60', '#1c1440'); [['#e84848', .1], ['#3f8ae0', .37], ['#38b060', .63], ['#e8a820', .9]].forEach(([col, x], i) => { q.c.globalAlpha = .22; q.poly(col, [W * x - 5, 0], [W * x + 5, 0], [W * (x + (i % 2 ? .22 : .1)), H * .36], [W * (x - (i % 2 ? .1 : .22)), H * .36]); q.c.globalAlpha = 1; });
        const cols = 8, y0 = H * .27; for (let r = 0; r < 4; r++) for (let i = 0; i < cols; i++) { const a = r / 4, b = (r + 1) / 4, X = (n, z) => W * (.5 + (n / cols - .5) * (1.05 + z * .5)), Y = z => y0 + z * z * H * .1; q.poly(['#7a3aa0', '#4a4ac0', '#a03a80', '#3a70b0'][(r * 3 + i * 5) % 4], [X(i, a), Y(a)], [X(i + 1, a), Y(a)], [X(i + 1, b), Y(b)], [X(i, b), Y(b)]); }
      },
      make(g) {
        const PADS = [['#e84848', 330], ['#3f8ae0', 440], ['#38b060', 554], ['#e8a820', 660]], order = [any([0, 1, 2, 3]), any([0, 1, 2, 3])], limit = [99, ...[1, 2, 3].map(() => Math.floor(rnd(3, 8)))], reach = [0, 0, 0, 0];
        let clock = .7, showing = 0, lit = -1, glow = 0, pressed = 0, mine = false, box = [], beat = 0, wrong = false;
        const beep = i => { lit = i; glow = .32; beat = 1; if (box[i]) { const [x, y, w, h] = box[i]; g.fx.ring(x + w / 2, y + h / 2, w * .55, PADS[i][0]); g.fx.burst(x + w / 2, y + h / 2, 6, [PADS[i][0], '#fff'], { speed: 150 * g.u, r: 4 * g.u }); } try { if (localStorage.getItem('pokemon-song') === 'off') return; const ctx = PokemonSound.wake(), o = ctx.createOscillator(), v = ctx.createGain(); o.type = 'square'; o.frequency.value = PADS[i][1]; v.gain.setValueAtTime(.06, ctx.currentTime); v.gain.exponentialRampToValueAtTime(.001, ctx.currentTime + .28); o.connect(v).connect(ctx.destination); o.start(); o.stop(ctx.currentTime + .3); } catch { /* no sound */ } };
        const over = () => { const n = order.length - 1; reach[0] = n; for (let p = 1; p < 4; p++) reach[p] = limit[p]; g.freeze = 1; g.end(reach.map((r, p) => r + (p ? 0 : .5))); };
        return {
          down(x, y) {
            if (!mine) return;
            const i = box.findIndex(([bx, by, bw, bh]) => x * g.W > bx && x * g.W < bx + bw && y * g.H > by && y * g.H < by + bh);
            if (i < 0) return;
            beep(i);
            if (i !== order[pressed]) { M.sound('lose'); mine = false; wrong = true; g.fx.shake(1); return over(); }
            if (++pressed === order.length) { mine = false; pressed = 0; showing = 0; clock = 1; g.fx.pop(String(order.length), g.W / 2, g.H * .3, '#7df0a0', 46); g.fx.confetti(g.W, 14); order.push(any([0, 1, 2, 3])); if (order.length > 12) over(); }
          },
          step(dt) {
            glow -= dt; beat = Math.max(0, beat - dt * 3);
            if (glow <= 0) lit = -1;
            if (mine) return;
            clock -= dt;
            if (clock <= 0) { if (showing < order.length) { beep(order[showing++]); clock = Math.max(.34, .62 - order.length * .025); } else mine = true; }
          },
          draw(k) {
            const { W, H, u, c } = k, t = k.t, s = Math.min(W * .4, H * .25), gap = 14 * u, x0 = W / 2 - s - gap / 2, y0 = H * .415;
            k.oval('#c8d0e0', W / 2, 0, 24 * u, 24 * u, 3 * u); for (let i = 0; i < 9; i++) k.box(['#fff', '#f078b0', '#6cc4f8', '#f8d038'][(i + Math.floor(t * 4)) % 4], W / 2 - 18 * u + (i % 3) * 13 * u, 2 * u + Math.floor(i / 3) * 7 * u, 9 * u, 5 * u);
            box = PADS.map((_, i) => [x0 + (i % 2) * (s + gap), y0 + (i >> 1) * (s + gap), s, s]);
            box.forEach(([x, y, w, h], i) => { const on = lit === i, d = on ? 5 * u : 0; k.round(ink, x - 4 * u, y - 4 * u, w + 8 * u, h + 12 * u, 20 * u); k.round('rgba(0,0,0,.4)', x, y + 6 * u, w, h, 16 * u); k.round(PADS[i][0], x, y + d, w, h, 16 * u); if (on) { k.round('rgba(255,255,255,.5)', x, y + d, w, h, 16 * u); } else if (!mine) k.round('rgba(10,12,40,.45)', x, y, w, h, 16 * u); k.round('rgba(255,255,255,.25)', x + 8 * u, y + 7 * u + d, w - 16 * u, h * .22, 10 * u); });
            for (let p = 0; p < 4; p++) { const x = W * (.14 + p * .24), out = p && order.length > limit[p] || !p && wrong; if (out) k.sad(g.who[p], x, H * .345, k.S * .72, t); else k.mon(g.who[p], x, H * .345, k.S * .86, { lift: beat * 20 * u + Math.abs(Math.sin(t * 4 + p)) * 4 * u, turn: Math.sin(t * 4 + p * 2) * .1, flip: Math.sin(t * 2 + p) > 0, mark: p ? '' : COLORS[0] }); }
            k.round(mine ? '#38b060' : 'rgba(24,28,48,.85)', W / 2 - 70 * u, H * .355, 140 * u, 28 * u, 9 * u, 2.5 * u); k.text(mine ? 'Your turn' : 'Watch', W / 2, H * .355 + 15 * u, 18 * u);
            k.text(String(order.length), W - 26 * u, 28 * u, 28 * u, '#f8d038');
          }
        };
      } }
  };
  // The bag on someone's back in Dash. Berries show while it's open.
  function pack(k, x, y, s, open, n, t, near) {
    const { u, c } = k, w = s * .19, h = s * .23;
    if (open && near) { c.globalAlpha = .55 + Math.sin(t * 10) * .25; k.oval('#f8d038', x, y, w * 1.75); c.globalAlpha = 1; }
    if (open) { k.poly('#8a5426', 2.4 * u, [x - w, y - h * .6], [x + w, y - h * .6], [x + w * .8, y - h * 1.25], [x - w * .8, y - h * 1.25]); for (let i = 0; i < Math.min(3, n); i++) k.berry(x + (i - 1) * w * .6, y - h * .72, w * .36, false, 1.6); }
    k.round('#b8743c', x - w, y - h * .65, w * 2, h * 1.6, w * .4, 2.4 * u);
    if (!open) { k.round('#8a5426', x - w * 1.06, y - h * .78, w * 2.12, h * .85, w * .4, 2.4 * u); k.box('#f0c850', x - w * .22, y - h * .06, w * .44, h * .28, 1.4 * u); }
    k.text(String(n), x, y + h * .55, Math.max(12, s * .17));
  }
  function glove(k, x, y, r, kind, turn) { const { c, u } = k; c.save(); c.translate(x, y); c.rotate(turn); if (Math.abs(turn) > 1.571) c.scale(1, -1); const col = kind === 'steal' ? '#f8f8f8' : '#e03a30'; k.round('#fff', -r * 1.15, -r * .5, r * .5, r, r * .15, 2.4 * u); if (kind === 'steal') { k.round(col, -r * .7, -r * .62, r * 1.1, r * 1.24, r * .4, 2.4 * u); [-.45, 0, .45].forEach(q => k.round(col, r * .25, (q - .19) * r, r * .85, r * .36, r * .18, 2 * u)); } else { k.oval(col, 0, 0, r, r * .84, 2.6 * u); k.oval(col, -r * .1, -r * .62, r * .46, r * .32, 2.4 * u); k.oval('rgba(255,255,255,.45)', r * .3, -r * .25, r * .28, r * .18); } c.restore(); }

  M.add('party', {
    name: 'Party', need: 8, color: '#e04848', how: ['Pick a character. The first of four to collect the most coins over five short games wins.', 'First place earns 10 coins, then 6, 3 and 1. How each of your Pok\u00e9mon does is kept in Lifetime stats.'], best: n => n ? `Best: ${n} coins` : '',
    icon: ['.....##.....', '.....##.....', '....####....', '....####....', '############', '.##########.', '..########..', '...######...', '...######...', '..###..###..', '..##....##..', '.##......##.'],
    start({ root, deck, quit, head, part }) {
      let live = true, frame = 0, who = [], looks = {}, coins, list, at, now = null, fans = [], placed = [0, 1, 2, 3];
      const loadLook = id => looks[id] ? null : PokemonPlaces.dress({ id }).then(l => { looks[id] = l; }).catch(() => {});
      const fresh = games => { coins = [0, 0, 0, 0]; placed = [0, 1, 2, 3]; list = games; at = 0; };
      // Dash comes first, then four of the others.
      const party = () => ['dash', ...mix(Object.keys(GAMES).filter(key => key !== 'dash')).slice(0, 4)];
      let begin;
      function setup() {
        cancelAnimationFrame(frame);
        now = null;
        head();
        let me = deck.who.includes(who[0]) ? who[0] : 0;
        const tiles = make('div', { className: 'race-pick' }, ...deck.who.map(id => { const b = make('button', { type: 'button', className: 'who' }, art(id), make('small', { textContent: nameOf(id) })); b.setAttribute('aria-pressed', id === me); b.addEventListener('click', () => { me = id; [...tiles.children].forEach(x => x.setAttribute('aria-pressed', x === b)); M.sound('tap'); }); return b; }));
        begin = games => { who = [me || any(deck.who)]; who.push(...mix(deck.who.filter(id => id !== who[0])).slice(0, 3)); fans = mix(deck.who.filter(id => !who.includes(id))).slice(0, 8); if (!fans.length) fans = who; fresh(games); return Promise.all([...who, ...fans].map(loadLook)).then(() => { if (live) intro(); }); };
        root.replaceChildren(make('h2', { className: 'ask', textContent: 'Pick your character' }), tiles, make('div', { className: 'panel' }, button('Start the party', 'main-button', () => begin(party())),
          button('Play one game', 'wide-button', () => { const d = dialog('Pick a game', ...Object.entries(GAMES).map(([key, g]) => button(g.name, 'wide-button', () => { d.close(); begin([key]); })), button('Cancel', 'plain wide', () => d.close())); })));
      }

      // A canvas that fills the game, over a still picture, drawn on every frame until something else is shown.
      function screen(paint, draw, touch = {}) {
        cancelAnimationFrame(frame);
        const scene = make('canvas', { className: 'race-back' }), el = make('canvas', { className: 'race' }), c = el.getContext('2d'), fx = sparks(), s = { W: 0, H: 0, u: 1, t: 0, fx, el, k: null };
        root.replaceChildren(scene, el);
        const size = () => {
          const b = root.getBoundingClientRect(), ratio = Math.min(2, devicePixelRatio || 1);
          if (!b.width || !b.height) return;
          [s.W, s.H] = [b.width, b.height];
          [scene, el].forEach(x => { x.width = b.width * ratio; x.height = b.height * ratio; x.getContext('2d').setTransform(ratio, 0, 0, ratio, 0, 0); });
          c.imageSmoothingQuality = 'high';
          s.k = kit(c, s.W, s.H, looks);
          s.u = s.k.u;
          paint(PokemonScenes.kit(scene.getContext('2d'), s.W, s.H, 31));
        };
        size();
        const watch = new ResizeObserver(size);
        watch.observe(root);
        const spot = e => { const b = el.getBoundingClientRect(); return [(e.clientX - b.left) / b.width, (e.clientY - b.top) / b.height]; };
        el.addEventListener('pointerdown', e => { e.preventDefault(); try { el.setPointerCapture(e.pointerId); } catch { /* fine without */ } touch.down?.(...spot(e)); });
        el.addEventListener('pointermove', e => touch.move?.(...spot(e)));
        ['pointerup', 'pointercancel'].forEach(kind => el.addEventListener(kind, () => touch.up?.()));
        const keys = e => { if (!live || now !== el) { removeEventListener('keydown', keys); removeEventListener('keyup', keys); return; } if (e.key !== ' ' || document.querySelector('dialog[open]') || e.target.closest?.('button')) return; e.preventDefault(); if (e.type === 'keyup') touch.up?.(); else if (!e.repeat) touch.down?.(-1, -1); };
        addEventListener('keydown', keys);
        addEventListener('keyup', keys);
        now = el;
        let last = 0;
        const loop = t => {
          if (!live || now !== el) return watch.disconnect();
          frame = requestAnimationFrame(loop);
          const dt = Math.min(.05, (t - last) / 1000 || 0);
          last = t;
          if (!s.k) return size();
          s.t += dt; s.k.t = s.t;
          c.clearRect(0, 0, s.W, s.H);
          c.save();
          c.translate(...fx.shift);
          if (draw(s.k, dt) !== false) { fx.step(dt); fx.draw(s.k); }
          c.restore();
        };
        frame = requestAnimationFrame(loop);
        return s;
      }

      function intro() {
        const G = GAMES[list[at]];
        head(button('Leave', 'small-button quiet', setup));
        screen(G.paint, k => {
          const { W, H, u } = k;
          who.forEach((id, p) => { const q = Math.min(1, Math.max(0, k.t * 1.8 - p * .22)), hop = Math.abs(Math.sin(k.t * (q < 1 ? 14 : 4) + p)); k.mon(id, W * (.14 + p * .24) + (1 - q) * W * 1.1, H * .95, k.S * 1.05, { lift: hop * (q < 1 ? 14 : 8) * u, turn: q < 1 ? -.12 : Math.sin(k.t * 3 + p) * .05, mark: p ? '' : COLORS[0] }); });
        });
        root.append(make('div', { className: 'race-card how' }, ...(list.length > 1 ? [make('small', { textContent: `Game ${at + 1} of ${list.length}` })] : []), make('h2', { textContent: G.name }), ...[].concat(G.how).map(text => make('p', { textContent: text })), button('Start', 'main-button', () => run(G))));
      }

      async function run(G) {
        cancelAnimationFrame(frame);
        now = null;
        const g = { t: 0, who, deck: deck.who, fans, root, freeze: 0, rivals: (a, b) => [0, rnd(a, b), rnd(a, b), rnd(a, b)] };
        let result = null, ready = 2.4, beeped = 0, s = null;
        g.end = scores => { result ||= scores; };
        ['W', 'H', 'u', 'fx'].forEach(key => Object.defineProperty(g, key, { get: () => s[key] }));
        const game = G.make(g), on = kind => (...spot) => { if (ready <= 0 && !result) game[kind]?.(...spot); };
        g.game = M.playing = game;
        await Promise.all((game.needs || []).map(loadLook));
        if (!live) return;
        s = screen(G.paint, (k, dt) => {
          if (ready > 0) { ready -= dt; if (Math.ceil(ready / .8) !== beeped) { beeped = Math.ceil(ready / .8); M.sound(ready > 0 ? 'tick' : 'good'); } }
          else if (!result) { g.t += dt; game.step(dt); }
          else if ((g.freeze -= dt) < -.7) { now = null; standings(result); return false; }
          game.draw(k);
          const q = ready / .8 % 1;
          if (ready > 0) k.text(String(Math.ceil(ready / .8)), s.W / 2, s.H * .45, (90 + q * q * 90) * k.u, ['#7df0a0', '#f8d038', '#ff8078'][Math.ceil(ready / .8) - 1]);
          else if (g.t < .6 && !result) k.text('Go', s.W / 2, s.H * .45, (90 + g.t * 90) * k.u, '#fff');
        }, { down: on('down'), move: on('move'), up: () => game.up?.() });
      }

      /* Everyone on a column as tall as the coins they have. The new coins land, the columns trade places until
         they're in order, the first gets the crown and the last is sad. Tapping skips to the end. */
      const place = ['1st', '2nd', '3rd', '4th'];
      function board({ before, after, from, to, won = to, title, panel, final }) {
        const add = won.map((p, i) => ({ p, i, n: after[p] - before[p] })).reverse(), t0 = .55, gap = final ? .8 : .6, moving = t0 + add.length * gap + .2, crowned = moving + (final ? .1 : .95), have = [...before], seat = p => final ? [1, 0, 2, 3][to.indexOf(p)] : to.indexOf(p);
        let clock = 0, given = 0, moved = false, crown = false, high = before.map(() => null);
        const s = screen(q => {
          const { W, H } = q;
          q.wash(0, H, '#1c2458', '#4a3a8c', '#8a4a90'); for (let i = 0; i < 40; i++) q.oval('rgba(255,255,255,.7)', q.between(0, W), q.between(0, H * .5), 1.4, 1.4);
          [.1, .5, .9].forEach((x, i) => q.poly('rgba(255,244,190,.09)', [W * x - 8, 0], [W * x + 8, 0], [W * (x + (1 - i) * .3) + W * .2, H], [W * (x + (1 - i) * .3) - W * .2, H]));
        }, (k, dt) => {
          const { W, H, u, c } = k, t = k.t;
          clock += dt;
          const base = H - low.offsetHeight - 30 * u, step = Math.min(W / 4, 150 * u), size = Math.min(step * .96, H * .19), top = 66 * u + size + 34 * u, x = i => W / 2 + (i - 1.5) * step, most = Math.max(12, ...after), tall = n => 30 * u + Math.max(20 * u, base - top - 30 * u) * n / most;
          // Whoever isn't playing watches from behind.
          fans.slice(0, 8).forEach((id, i, all) => k.mon(id, W * (i + .5) / all.length, base - H * .02, size * .62, { shadow: false, alpha: .5, flip: i % 2, lift: Math.abs(Math.sin(t * (crown ? 8 : 4) + i * 1.3)) * (crown ? 22 : 7) * u }));
          k.box('#2a2450', 0, base, W, H - base); k.box('#f0c850', 0, base, W, 4 * u);
          while (given < add.length && clock > t0 + given * gap) {
            const { p, n, i } = add[given++], X = x(final ? seat(p) : from.indexOf(p)), y = base - tall(have[p]) - size * .5;
            have[p] += n;
            for (let j = 0; j < Math.min(n, 14); j++) s.fx.add(X + rnd(-18, 18) * u, y - rnd(120, 230) * u, { vy: rnd(60, 160), g: 900, life: .42 + j * .012, r: 7 * u, color: '#f8d038' });
            s.fx.pop(`+${n}`, X, y - size * .7, '#f8d038', 30);
            M.sound(final && !i ? 'win' : 'coin');
            if (!i) s.fx.burst(X, y, 14, ['#f8d038', '#fff'], { kind: 'star', speed: 220 * u, r: 5 * u });
          }
          if (clock > moving && !moved) { moved = true; if (from.join() !== to.join() && !final) M.sound('jump'); }
          if (clock > crowned && !crown) { crown = true; s.fx.confetti(W, final ? 120 : 45); M.sound('crown'); }
          if (crown && final && Math.random() < dt * 1.6) { s.fx.confetti(W, 14); s.fx.burst(rnd(.1, .9) * W, rnd(.08, .35) * H, 26, any([['#f8d038', '#fff'], ['#f078b0', '#fff'], ['#6cc4f8', '#fff']]), { speed: 180 * u, up: 0, g: 80, r: 3 * u, life: 1.1 }); }
          const q = final ? 1 : hold((clock - moving) / .75, 0, 1), ease = q * q * (3 - 2 * q);
          // Those moving up go in front of those moving down.
          [0, 1, 2, 3].sort((a, b) => (from.indexOf(a) - to.indexOf(a)) - (from.indexOf(b) - to.indexOf(b))).forEach(p => {
            const goal = tall(have[p]);
            high[p] = high[p] === null ? tall(before[p]) : high[p] + (goal - high[p]) * Math.min(1, dt * 9);
            const a = x(final ? seat(p) : from.indexOf(p)), b = x(seat(p)), X = a + (b - a) * ease, up = from.indexOf(p) > to.indexOf(p), hop = a !== b ? Math.sin(q * 3.1416) * (up ? 70 : 18) * u : 0, Yy = base - high[p], w = step * .43, rank = to.indexOf(p), first = crown && !rank, last = crown && rank === 3;
            k.round(ink, X - w - 3 * u, Yy - 3 * u, w * 2 + 6 * u, high[p] + 3 * u, 8 * u); k.round(crown ? ['#e8b828', '#a4aec4', '#c08048', '#5c6480'][rank] : ['#c84848', '#3f74c0', '#3c9458', '#c08c28'][p], X - w, Yy, w * 2, high[p], 6 * u); k.box('rgba(255,255,255,.28)', X - w, Yy, w * 2, 6 * u); k.box('rgba(0,0,0,.14)', X + w * .55, Yy, w * .45, high[p]);
            k.text(String(have[p]), X, Yy + 20 * u, 24 * u); if (crown && high[p] > 62 * u) k.text(place[rank], X, Yy + 46 * u, 17 * u);
            if (last) k.sad(who[p], X, Yy + 3 * u, size, t, true);
            else k.mon(who[p], X, Yy + 3 * u, size, { lift: hop + (first ? Math.abs(Math.sin(t * 8)) * 24 * u : crown ? Math.abs(Math.sin(t * 5 + p)) * 7 * u : Math.abs(Math.sin(t * 4 + p)) * 3 * u), turn: a !== b && q > 0 && q < 1 ? (b > a ? 1 : -1) * Math.sin(q * 6.28) * .18 : first ? Math.sin(t * 8) * .06 : 0, mark: p || first ? '' : COLORS[0] });
            if (first) { const drop = Math.max(0, 1 - (clock - crowned) * 3), look = looks[who[p]], [x0, y0, x1, y1] = look ? look.box : [0, 0, 1, 1], cy = Yy + 3 * u - (y1 - y0) / Math.max(x1 - x0, y1 - y0) * size - Math.abs(Math.sin(t * 8)) * 24 * u - 4 * u - drop * 120 * u, r = 17 * u; k.poly('#f8d038', 2.6 * u, [X - r, cy], [X - r * 1.15, cy - r * 1.1], [X - r * .5, cy - r * .55], [X, cy - r * 1.4], [X + r * .5, cy - r * .55], [X + r * 1.15, cy - r * 1.1], [X + r, cy]); k.oval('#e84848', X, cy - r * .35, 3.2 * u); }
            k.fit(p ? nameOf(who[p]) : 'You', X, base + 17 * u, 15 * u, step * .94, p ? '#fff' : '#f8d038');
          });
        }, { down() { if (clock < crowned) { clock = crowned; add.slice(given).forEach(({ p, n }) => { have[p] += n; }); given = add.length; } } });
        s.el.setAttribute('role', 'img');
        s.el.setAttribute('aria-label', to.map((p, i) => `${place[i]}: ${p ? nameOf(who[p]) : `${nameOf(who[p])} (you)`}, ${after[p]} coins`).join('. '));
        const low = make('div', { className: 'panel board-low' }, ...panel);
        root.append(make('h2', { className: 'ask over board-title', textContent: title }), low);
        M.board = { skip: () => s.el.dispatchEvent(new PointerEvent('pointerdown', { clientX: 1, clientY: 1 })) };
      }

      function standings(scores) {
        const order = [0, 1, 2, 3].sort((a, b) => scores[b] - scores[a]), before = [...coins];
        order.forEach((p, i) => { coins[p] += PRIZE[i]; });
        const last = at + 1 >= list.length, alone = list.length === 1, to = [0, 1, 2, 3].sort((a, b) => coins[b] - coins[a] || order.indexOf(a) - order.indexOf(b)), from = placed;
        placed = to;
        const more = button(last ? alone ? 'Play again' : 'See who won the party' : 'Next game', 'main-button', () => { if (!last) { at++; return intro(); } if (!alone) return podium(); fresh(list); intro(); });
        // The prizes go by who won this game; the order of the columns is by everyone's coins so far.
        board({ before, after: [...coins], from, to, title: order[0] ? `${nameOf(who[order[0]])} won` : 'You won', panel: [more, ...(alone ? [button('Done', 'plain wide', setup)] : [])], won: order });
        if (alone) keep(scores);
      }
      // What each of them earned goes in the lifetime stats.
      const keep = scores => { const best = Math.max(...scores); who.forEach((id, p) => M.recordMon(id, scores[p] === best, coins[p])); };
      function podium() {
        const order = [0, 1, 2, 3].sort((a, b) => coins[b] - coins[a]), won = coins[0] === coins[order[0]];
        if (won) order.sort((a, b) => coins[b] - coins[a] || a - b);
        keep(coins);
        M.record('party', won, coins[0]);
        head();
        board({ before: [0, 0, 0, 0], after: [...coins], from: order, to: order, final: true, title: won ? 'You won the party' : `${nameOf(who[order[0]])} won the party`,
          panel: [button('Play again', 'main-button', () => { fresh(party()); intro(); }), button('Change character', 'wide-button', setup), button('Done', 'plain wide', quit)] });
      }
      setup();
      if (GAMES[part]) begin([part]);
      return () => { live = false; now = null; cancelAnimationFrame(frame); };
    }
  });
  M.races = GAMES;   // for checking them one at a time
})();
