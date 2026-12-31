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
      text(words, x, y, size, color = '#fff', align = 'center', edge = ink) { c.font = `${size}px DotGothic16, monospace`; c.textAlign = align; c.textBaseline = 'middle'; if (edge) { c.lineWidth = Math.max(3, size * .16); c.lineJoin = 'round'; c.strokeStyle = edge; c.strokeText(words, x, y); } c.fillStyle = color; c.fillText(words, x, y); },
      // Someone standing with their feet at x, y, as tall or wide as size at most.
      mon(id, x, y, size, { flip, turn = 0, wide = 1, tall = 1, lift = 0, shadow = true, mark = '' } = {}) {
        const look = looks[id];
        if (!look) return;
        const [x0, y0, x1, y1] = look.box, s = size / Math.max(x1 - x0, y1 - y0);
        if (shadow) { c.fillStyle = `rgba(10,14,30,${.3 * (1 - Math.min(.7, lift / size))})`; c.beginPath(); c.ellipse(x, y, (x1 - x0) * s * .42, size * .07, 0, 0, 7); c.fill(); }
        c.save();
        c.translate(x, y - lift);
        c.rotate(turn);
        c.scale((flip ? -1 : 1) * wide, tall);
        c.drawImage(look.art, -(x0 + x1) / 2 * s, -y1 * s, look.art.width * s * 1.5, look.art.height * s * 1.5);
        c.restore();
        if (mark) { const top = y - lift - (y1 - y0) * s - 12 * u; c.fillStyle = mark; c.beginPath(); c.moveTo(x - 9 * u, top - 10 * u); c.lineTo(x + 9 * u, top - 10 * u); c.lineTo(x, top + 3 * u); c.fill(); c.strokeStyle = ink; c.lineWidth = 2 * u; c.stroke(); }
      }
    };
    return k;
  }

  /* ---------- the games ---------- */
  const GAMES = {
    dash: { name: 'Dash', how: 'Tap as fast as you can.', scene: 0, make(g) {
      const at = [0, 0, 0, 0], speed = [0, 0, 0, 0], pace = g.rivals(5.6, 8.2), LEN = 46, done = [];
      return {
        down() { speed[0] = Math.min(12, speed[0] + 1.35); M.sound('tick'); },
        step(dt) {
          speed[0] *= Math.exp(-dt * 1.35);
          for (let p = 1; p < 4; p++) speed[p] += (pace[p] * (1 + .25 * Math.sin(g.t * 2 + p * 2)) - speed[p]) * dt * 2;
          for (let p = 0; p < 4; p++) if (at[p] < LEN) { at[p] += speed[p] * dt; if (at[p] >= LEN) { at[p] = LEN; done.push(p); if (!p) M.sound('good'); } }
          if (done.length >= 3 || done.includes(0) && done.length > 1 || g.t > 25) g.end(at.map((n, p) => done.includes(p) ? 100 - done.indexOf(p) : n));
        },
        draw(k) {
          const { W, H, u, c } = k, lane = i => H * (.52 + i * .125), from = W * .1, to = W * .84;
          for (let p = 0; p < 4; p++) { k.box(p % 2 ? 'rgba(200,130,70,.9)' : 'rgba(214,146,84,.9)', 0, lane(p) - H * .06, W, H * .125); }
          for (let i = 0; i < 16; i++) k.box(i % 2 ? '#fff' : ink, to + 14 * u, lane(0) - H * .06 + i * H * .5 / 16, 8 * u, H * .5 / 16);
          for (let p = 0; p < 4; p++) { const x = from + (to - from) * at[p] / LEN, hop = Math.abs(Math.sin(at[p] * 1.5)); k.mon(g.who[p], x, lane(p) + H * .045, H * .15, { flip: true, lift: hop * 9 * u, turn: Math.sin(at[p] * 1.5) * .06, mark: p ? '' : COLORS[0] }); }
        }
      };
    } },
    ten: { name: 'Stop at 10', how: 'Tap when you think it\u2019s been 10 seconds. The clock hides after 3.', scene: 7, make(g) {
      const stop = [0, ...[1, 2, 3].map(() => 10 + (Math.random() < .5 ? -1 : 1) * rnd(.08, 1.3))];
      let shown = 0;
      return {
        down() { if (!stop[0] && g.t > .5) { stop[0] = g.t; M.sound('coin'); } },
        step(dt) { if (Math.floor(g.t) > shown && g.t < 3.5) { shown++; M.sound('tick'); } if (!stop[0] && g.t > 13) stop[0] = 13; if (stop.every(n => n && g.t > n) && g.t > stop[0] + .4) { g.freeze = 1.8; g.end(stop.map(n => -Math.abs(n - 10))); } },
        draw(k) {
          const { W, H, u, c } = k, over = stop[0] && stop.every(n => g.t >= n), open = g.t < 3.3 || over, show = over ? stop[0] : g.t;
          k.box('#f8f8f8', W / 2 - 110 * u, H * .16, 220 * u, 96 * u, 5 * u);
          k.text(open ? show.toFixed(over ? 2 : 1) : '?', W / 2, H * .16 + 50 * u, 60 * u, ink, 'center', '');
          for (let p = 0; p < 4; p++) { const x = W * (.14 + p * .24), out = stop[p] && g.t >= stop[p]; k.mon(g.who[p], x, H * .8, k.S, { tall: out ? 1 : 1 + Math.sin(g.t * 5 + p) * .015, lift: out ? 0 : 0, mark: p ? '' : COLORS[0] }); if (out) k.text(over ? stop[p].toFixed(2) : 'Stopped', x, H * .86, 17 * u); }
        }
      };
    } },
    red: { name: 'Red Light', how: 'Hold to walk. Let go before it turns around, or you go back to the start.', scene: 1, make(g) {
      const at = [0, 0, 0, 0], pace = g.rivals(.075, .105), nerve = [0, ...[1, 2, 3].map(() => rnd(.12, .5))], done = [], sent = [0, 0, 0, 0];
      const spare = any(g.deck.filter(id => !g.who.includes(id))) || g.who[1];
      let going = false, look = false, next = rnd(2, 3.4), turning = 0;
      return {
        down() { going = true; }, up() { going = false; }, needs: [spare],
        step(dt) {
          next -= dt;
          turning = !look && next < .42 ? 1 - next / .42 : look ? 1 : 0;
          if (next <= 0) { look = !look; next = look ? rnd(1, 1.7) : rnd(1.2, 3.2); M.sound(look ? 'bad' : 'tap'); for (let p = 1; p < 4; p++) nerve[p] = rnd(.02, .7); }
          for (let p = 0; p < 4; p++) {
            if (done.includes(p)) continue;
            sent[p] = Math.max(0, sent[p] - dt);
            const walks = p ? !look && next > nerve[p] || look && nerve[p] < .06 && next > .8 : going;
            if (walks && !sent[p]) { at[p] += (p ? pace[p] : .115) * dt; if (look && turning === 1 && (p || next < 1.6)) { at[p] = 0; sent[p] = .7; if (!p) M.sound('lose'); } }
            if (at[p] >= 1) { at[p] = 1; done.push(p); if (!p) M.sound('good'); }
          }
          if (done.includes(0) || done.length === 3 || g.t > 45) g.end(at.map((n, p) => done.includes(p) ? 10 - done.indexOf(p) : n));
        },
        draw(k) {
          const { W, H, u } = k, Y = n => H * (.92 - n * .56);
          k.box('rgba(255,255,255,.65)', 0, Y(1) - 3 * u, W, 6 * u);
          k.mon(spare, W / 2, H * .31, H * .2, { flip: turning > .5, wide: turning && turning < 1 ? Math.max(.1, Math.abs(1 - turning * 2)) : 1 });
          k.box(look ? '#e04040' : turning ? '#e8a820' : '#38b060', W / 2 - 62 * u, H * .035, 124 * u, 32 * u, 4 * u);
          k.text(look ? 'Stop' : turning ? 'Careful' : 'Go', W / 2, H * .035 + 17 * u, 20 * u);
          [1, 2, 3, 0].sort((a, b) => at[b] - at[a]).forEach(p => { const s = H * (.2 - at[p] * .055); k.mon(g.who[p], W * (.16 + p * .225) + (sent[p] ? Math.sin(g.t * 50) * 4 * u : 0), Y(at[p]), s, { lift: (p ? !look : going) && !done.includes(p) ? Math.abs(Math.sin(g.t * 9 + p)) * 5 * u : 0, mark: p ? '' : COLORS[0] }); });
        }
      };
    } },
    jump: { name: 'Jump', how: 'Tap to jump over the log. It gets faster.', scene: 5, make(g) {
      const jump = [0, 0, 0, 0], out = [0, 0, 0, 0], skill = [0, ...[1, 2, 3].map(() => rnd(6, 15))], plan = [0, 0, 0, 0];
      let log = 1.35, way = -1, laps = 0;
      const X = p => .2 + p * .2, AIR = .62;
      return {
        down() { if (!out[0] && jump[0] <= 0) { jump[0] = AIR; M.sound('jump'); } },
        step(dt) {
          const was = log, v = .55 + laps * .075;
          log += way * v * dt;
          if (way < 0 && log < -.35 || way > 0 && log > 1.35) { way *= -1; laps++; for (let p = 1; p < 4; p++) plan[p] = laps > skill[p] || Math.random() < .035 * Math.max(0, laps - 2) ? 1 : 0; }
          for (let p = 0; p < 4; p++) {
            if (out[p]) { out[p] += dt; continue; }
            if (jump[p] > 0) jump[p] -= dt;
            const gap = (X(p) - log) * way;
            if (p && jump[p] <= 0 && gap > 0 && gap / v < AIR * .5 && !plan[p]) jump[p] = AIR;
            if ((was - X(p)) * (log - X(p)) <= 0) { const h = Math.sin(Math.max(0, jump[p]) / AIR * Math.PI); if (h < .42) { out[p] = .01; if (!p) M.sound('bad'); g.fell = [...(g.fell || []), p]; } }
          }
          const fell = g.fell || [];
          if (fell.length >= 3 || fell.includes(0) && fell.length > 0 && out[0] > 1.1) g.end([0, 1, 2, 3].map(p => fell.includes(p) ? fell.indexOf(p) : 9 + Math.random()));
        },
        draw(k) {
          const { W, H, u, c } = k, floor = H * .76;
          k.text(`${laps}`, W / 2, H * .13, 44 * u);
          for (let p = 0; p < 4; p++) { const h = Math.sin(Math.max(0, jump[p]) / AIR * Math.PI), o = Math.min(1, out[p] * 1.6); if (o < 1) k.mon(g.who[p], X(p) * W, floor + o * H * .3, k.S * .92, { lift: h * H * .17, turn: o * 3, shadow: !o, mark: p || o ? '' : COLORS[0] }); }
          const x = log * W, r = 19 * u, a = log * W / r;
          c.fillStyle = 'rgba(10,14,30,.3)'; c.beginPath(); c.ellipse(x, floor + 3 * u, r * 1.2, 6 * u, 0, 0, 7); c.fill();
          c.fillStyle = '#8a5f3c'; c.beginPath(); c.arc(x, floor - r, r, 0, 7); c.fill(); c.strokeStyle = ink; c.lineWidth = 3 * u; c.stroke();
          c.fillStyle = '#d9b07a'; c.beginPath(); c.arc(x, floor - r, r * .68, 0, 7); c.fill(); c.strokeStyle = '#8a5f3c'; c.lineWidth = 2 * u; c.beginPath(); c.arc(x, floor - r, r * .36, a, a + 5); c.stroke();
        }
      };
    } },
    catch: { name: 'Catch', how: 'Slide to move. Catch the berries and stay away from the rocks.', scene: 3, make(g) {
      const x = [.5, .15, .38, .85], score = [0, 0, 0, 0], quick = g.rivals(.42, .62), things = [], hit = [0, 0, 0, 0];
      let aim = .5, next = 0;
      return {
        down(px) { aim = px; }, move(px) { aim = px; },
        step(dt) {
          next -= dt;
          if (next < 0 && g.t < 19) { next = rnd(.22, .5) * (1 - g.t / 45); const bad = Math.random() < .24; things.push({ x: rnd(.07, .93), y: -.05, v: rnd(.34, .52), bad, big: !bad && Math.random() < .13, turn: rnd(0, 6) }); }
          x[0] += hold(aim - x[0], -1.5 * dt, 1.5 * dt);
          for (let p = 1; p < 4; p++) {
            const rock = things.find(b => b.bad && b.y > .45 && b.y < .8 && Math.abs(b.x - x[p]) < .1), t = things.filter(b => !b.bad && b.y < .72).sort((a, b) => Math.abs(a.x - x[p]) - a.y - (Math.abs(b.x - x[p]) - b.y))[p % 2];
            const to = rock ? x[p] + (x[p] >= rock.x ? .2 : -.2) : t ? t.x : x[p];
            x[p] = hold(x[p] + hold(to - x[p], -quick[p] * dt, quick[p] * dt), .06, .94);
          }
          for (const b of [...things]) {
            b.y += b.v * dt;
            const p = b.y > .68 && b.y < .82 ? [0, 1, 2, 3].filter(p => Math.abs(x[p] - b.x) < .085).sort((p, q) => Math.abs(x[p] - b.x) - Math.abs(x[q] - b.x))[0] : undefined;
            if (p !== undefined) { score[p] = Math.max(0, score[p] + (b.bad ? -2 : b.big ? 3 : 1)); if (b.bad) hit[p] = .5; if (!p) M.sound(b.bad ? 'bad' : 'coin'); }
            if (p !== undefined || b.y > .9) things.splice(things.indexOf(b), 1);
          }
          hit.forEach((n, p) => { hit[p] = Math.max(0, n - dt); });
          if (g.t > 21) g.end(score.map((n, p) => n + (p ? 0 : .01)));
        },
        draw(k) {
          const { W, H, u, c } = k;
          things.forEach(b => {
            const X = b.x * W, Y = b.y * H, r = (b.big ? 19 : 13) * u;
            if (b.bad) { c.fillStyle = '#6b6f7c'; c.beginPath(); [0, 1, 2, 3, 4, 5, 6].forEach(i => { const a = i / 7 * 6.283 + b.turn, q = r * (i % 2 ? 1.15 : 1.4); c.lineTo(X + Math.cos(a) * q, Y + Math.sin(a) * q); }); c.closePath(); c.fill(); c.strokeStyle = ink; c.lineWidth = 3 * u; c.stroke(); return; }
            c.fillStyle = b.big ? '#f2cb3c' : '#3f74cc'; c.beginPath(); c.arc(X, Y, r, 0, 7); c.fill(); c.strokeStyle = ink; c.lineWidth = 3 * u; c.stroke(); c.fillStyle = 'rgba(255,255,255,.6)'; c.beginPath(); c.arc(X - r * .35, Y - r * .35, r * .25, 0, 7); c.fill(); c.fillStyle = '#38a050'; c.beginPath(); c.ellipse(X + r * .3, Y - r * 1.05, r * .5, r * .25, -.5, 0, 7); c.fill();
          });
          [1, 2, 3, 0].forEach(p => k.mon(g.who[p], x[p] * W + (hit[p] ? Math.sin(g.t * 60) * 5 * u : 0), H * .86, k.S * .92, { lift: Math.abs(Math.sin(g.t * 7 + p)) * 4 * u, mark: p ? '' : COLORS[0] }));
          for (let p = 0; p < 4; p++) { const X = W * (.125 + p * .25); k.mon(g.who[p], X - 18 * u, 46 * u, 38 * u, { shadow: false }); k.text(String(score[p]), X + 16 * u, 28 * u, 26 * u, COLORS[p]); }
          k.text(String(Math.max(0, Math.ceil(19 - g.t))), W / 2, 76 * u, 26 * u);
        }
      };
    } },
    count: { name: 'Count', how: 'Count how many of the one shown go past.', scene: 4, make(g) {
      const target = any(g.deck), kinds = [target, ...mix(g.deck.filter(id => id !== target)).slice(0, 5)], total = 5 + Math.floor(rnd(0, 9)), pack = mix([...Array(total).fill(target), ...Array.from({ length: total + 4 }, () => any(kinds.slice(1)))]);
      const run = pack.map((id, i) => ({ id, at: 1.2 + i * rnd(.32, .46), lane: rnd(.5, .92), way: Math.random() < .5 ? 1 : -1, v: rnd(.42, .75) })), last = Math.max(...run.map(r => r.at + 1.3 / r.v)), said = [null, ...[1, 2, 3].map(() => Math.max(0, total + Math.round(rnd(-2.4, 2.4))))];
      let panel = null;
      return {
        needs: kinds,
        step() {
          if (g.t > last + .3 && !panel) {
            let n = 5;
            const show = make('strong', { textContent: n }), step = by => { n = hold(n + by, 0, 40); show.textContent = n; M.sound('tick'); };
            const less = button('\u2212', 'small-button square', () => step(-1)), more = button('+', 'small-button square', () => step(1));
            less.setAttribute('aria-label', 'One less');
            more.setAttribute('aria-label', 'One more');
            panel = make('div', { className: 'race-card' }, make('h2', { textContent: `How many ${nameOf(target)}?` }), make('div', { className: 'row counter' }, less, show, more), button('OK', 'main-button', () => { panel.remove(); said[0] = n; g.freeze = 2; g.end(said.map((s, p) => -Math.abs(s - total) - (p ? .01 : 0))); }));
            g.root.append(panel);
          }
        },
        draw(k) {
          const { W, H, u } = k;
          k.box('#f8f8f8', W / 2 - 74 * u, 10 * u, 148 * u, 88 * u, 4 * u);
          k.mon(target, W / 2, 92 * u, 76 * u, { shadow: false });
          run.filter(r => g.t > r.at).sort((a, b) => a.lane - b.lane).forEach(r => { const q = -.15 + (g.t - r.at) * r.v; if (q < 1.15) k.mon(r.id, (r.way > 0 ? q : 1 - q) * W, r.lane * H, k.S * (.64 + r.lane * .45), { flip: r.way > 0, lift: Math.abs(Math.sin(g.t * 10 + r.at)) * 9 * u }); });
          if (said[0] !== null) { k.box('rgba(20,22,34,.72)', 0, H * .3, W, H * .5); k.text(`There were ${total}`, W / 2, H * .37, 26 * u); for (let p = 0; p < 4; p++) { const x = W * (.14 + p * .24); k.mon(g.who[p], x, H * .66, k.S * .92, { shadow: false }); k.text(String(said[p]), x, H * .72, 26 * u, COLORS[p]); } }
        }
      };
    } },
    copy: { name: 'Copy', how: 'Watch the order, then tap it back.', scene: 6, make(g) {
      const PADS = [['#e84848', 330], ['#3f8ae0', 440], ['#38b060', 554], ['#e8a820', 660]], order = [any([0, 1, 2, 3]), any([0, 1, 2, 3])], limit = [99, ...[1, 2, 3].map(() => Math.floor(rnd(3, 8)))], reach = [0, 0, 0, 0];
      let clock = .7, showing = 0, lit = -1, glow = 0, pressed = 0, mine = false, box = [];
      const beep = i => { lit = i; glow = .32; try { if (localStorage.getItem('pokemon-song') === 'off') return; const ctx = PokemonSound.wake(), o = ctx.createOscillator(), v = ctx.createGain(); o.type = 'square'; o.frequency.value = PADS[i][1]; v.gain.setValueAtTime(.06, ctx.currentTime); v.gain.exponentialRampToValueAtTime(.001, ctx.currentTime + .28); o.connect(v).connect(ctx.destination); o.start(); o.stop(ctx.currentTime + .3); } catch { /* no sound */ } };
      const over = () => { const n = order.length - 1; reach[0] = n; for (let p = 1; p < 4; p++) reach[p] = limit[p]; g.end(reach.map((r, p) => r + (p ? 0 : .5))); };
      return {
        down(x, y) {
          if (!mine) return;
          const i = box.findIndex(([bx, by, bw, bh]) => x * g.W > bx && x * g.W < bx + bw && y * g.H > by && y * g.H < by + bh);
          if (i < 0) return;
          beep(i);
          if (i !== order[pressed]) { M.sound('lose'); mine = false; return over(); }
          if (++pressed === order.length) { mine = false; pressed = 0; showing = 0; clock = 1; order.push(any([0, 1, 2, 3])); if (order.length > 12) over(); }
        },
        step(dt) {
          glow -= dt;
          if (glow <= 0) lit = -1;
          if (mine) return;
          clock -= dt;
          if (clock <= 0) { if (showing < order.length) { beep(order[showing++]); clock = Math.max(.34, .62 - order.length * .025); } else mine = true; }
        },
        draw(k) {
          const { W, H, u } = k, s = Math.min(W * .4, H * .25), gap = 12 * u, x0 = W / 2 - s - gap / 2, y0 = H * .4;
          k.text(mine ? 'Your turn' : 'Watch', W / 2, H * .34, 26 * u);
          box = PADS.map(([color], i) => [x0 + (i % 2) * (s + gap), y0 + (i >> 1) * (s + gap), s, s]);
          box.forEach(([x, y, w, h], i) => { k.box(ink, x - 4 * u, y - 4 * u, w + 8 * u, h + 8 * u); k.box(PADS[i][0], x, y, w, h); if (lit !== i) k.box('rgba(10,12,30,.45)', x, y, w, h); else k.box('rgba(255,255,255,.35)', x, y, w, h); });
          for (let p = 0; p < 4; p++) { const x = W * (.14 + p * .24), out = p && order.length > limit[p]; if (!out) k.mon(g.who[p], x, H * .24, k.S * .85, { lift: Math.abs(Math.sin(g.t * 4 + p)) * 4 * u, mark: p ? '' : COLORS[0] }); }
          k.text(String(order.length), W / 2, 26 * u, 28 * u);
        }
      };
    } }
  };

  M.add('party', {
    name: 'Party', need: 8, color: '#e04848', how: ['Pick a character. The first of four to collect the most coins over five short games wins.', 'First place earns 10 coins, then 6, 3 and 1. How each of your Pok\u00e9mon does is kept in Lifetime stats.'], best: n => n ? `Best: ${n} coins` : '',
    icon: ['.....##.....', '.....##.....', '....####....', '....####....', '############', '.##########.', '..########..', '...######...', '...######...', '..###..###..', '..##....##..', '.##......##.'],
    start({ root, deck, quit, head }) {
      let live = true, frame = 0, who = [], looks = {}, coins, list, at, now = null;
      const loadLook = id => looks[id] ? null : PokemonPlaces.dress({ id }).then(l => { looks[id] = l; }).catch(() => {});
      const face = (p, more) => make('div', { className: 'standing' + (p ? '' : ' you') }, art(who[p]), make('strong', { textContent: p ? nameOf(who[p]) : `${nameOf(who[p])} (you)` }), make('span', { textContent: more }));

      function setup() {
        cancelAnimationFrame(frame);
        now = null;
        head();
        let me = deck.who.includes(who[0]) ? who[0] : 0;
        const tiles = make('div', { className: 'race-pick' }, ...deck.who.map(id => { const b = make('button', { type: 'button', className: 'who' }, art(id), make('small', { textContent: nameOf(id) })); b.setAttribute('aria-pressed', id === me); b.addEventListener('click', () => { me = id; [...tiles.children].forEach(x => x.setAttribute('aria-pressed', x === b)); M.sound('tap'); }); return b; }));
        const begin = games => { who = [me || any(deck.who)]; who.push(...mix(deck.who.filter(id => id !== who[0])).slice(0, 3)); coins = [0, 0, 0, 0]; list = games; at = 0; return Promise.all(who.map(loadLook)).then(() => { if (live) intro(); }); };
        root.replaceChildren(make('h2', { className: 'ask', textContent: 'Pick your character' }), tiles, make('div', { className: 'panel' }, button('Start the party', 'main-button', () => begin(mix(Object.keys(GAMES)).slice(0, 5))),
          button('Play one game', 'wide-button', () => { const d = dialog('Pick a game', ...Object.entries(GAMES).map(([key, g]) => button(g.name, 'wide-button', () => { d.close(); begin([key]); })), button('Cancel', 'plain wide', () => d.close())); })));
      }

      function intro() {
        const G = GAMES[list[at]];
        head(button('Leave', 'small-button quiet', setup));
        root.replaceChildren(back(G.scene), make('div', { className: 'race-card' }, ...(list.length > 1 ? [make('small', { textContent: `Game ${at + 1} of ${list.length}` })] : []), make('h2', { textContent: G.name }), make('p', { textContent: G.how }), button('Start', 'main-button', () => run(G))));
      }
      function back(scene) { const el = make('canvas', { className: 'race-back' }), box = root.getBoundingClientRect(); PokemonScenes.paint(el, scene, box.width, box.height); return el; }

      async function run(G) {
        cancelAnimationFrame(frame);
        const el = make('canvas', { className: 'race' }), scene = back(G.scene), g = { t: 0, W: 0, H: 0, who, deck: deck.who, root, freeze: 0, rivals: (a, b) => [0, rnd(a, b), rnd(a, b), rnd(a, b)] };
        root.replaceChildren(scene, el);
        const c = el.getContext('2d');
        let result = null, last = 0, ready = 2.4, beeped = 0;
        g.end = scores => { result ||= scores; };
        const game = G.make(g);
        await Promise.all((game.needs || []).map(loadLook));
        if (!live) return;
        let k;
        const size = () => { const b = root.getBoundingClientRect(), r = Math.min(2, devicePixelRatio || 1); if (!b.width) return; g.W = b.width; g.H = b.height; el.width = b.width * r; el.height = b.height * r; c.setTransform(r, 0, 0, r, 0, 0); c.imageSmoothingQuality = 'high'; k = kit(c, g.W, g.H, looks); PokemonScenes.paint(scene, G.scene, g.W, g.H); };
        size();
        const watch = new ResizeObserver(size);
        watch.observe(root);
        const spot = e => { const b = el.getBoundingClientRect(); return [(e.clientX - b.left) / b.width, (e.clientY - b.top) / b.height]; };
        el.addEventListener('pointerdown', e => { e.preventDefault(); try { el.setPointerCapture(e.pointerId); } catch { /* fine without */ } if (ready <= 0 && !result) game.down?.(...spot(e)); });
        el.addEventListener('pointermove', e => { if (ready <= 0 && !result) game.move?.(...spot(e)); });
        ['pointerup', 'pointercancel'].forEach(kind => el.addEventListener(kind, () => game.up?.()));
        const keys = e => { if (!live || now !== el) return removeEventListener('keydown', keys); if (e.key !== ' ' || e.repeat || document.querySelector('dialog[open]')) return; e.preventDefault(); if (ready <= 0 && !result) game.down?.(.5, .5); };
        addEventListener('keydown', keys);
        addEventListener('keyup', e => { if (e.key === ' ') game.up?.(); });
        now = el;
        const loop = t => {
          if (!live || now !== el) return watch.disconnect();
          frame = requestAnimationFrame(loop);
          const dt = Math.min(.05, (t - last) / 1000 || 0);
          last = t;
          if (ready > 0) { ready -= dt; if (Math.ceil(ready / .8) !== beeped) { beeped = Math.ceil(ready / .8); M.sound(ready > 0 ? 'tick' : 'good'); } }
          else if (!result) { g.t += dt; game.step(dt); }
          else { g.freeze -= dt; if (g.freeze < -.7) { now = null; watch.disconnect(); return standings(result); } }
          c.clearRect(0, 0, g.W, g.H);
          game.draw(k);
          if (ready > 0) k.text(String(Math.ceil(ready / .8)), g.W / 2, g.H * .45, 110 * k.u);
          else if (g.t < .6 && !result) k.text('Go', g.W / 2, g.H * .45, 90 * k.u);
        };
        frame = requestAnimationFrame(loop);
      }

      function standings(scores) {
        const order = [0, 1, 2, 3].sort((a, b) => scores[b] - scores[a]);
        order.forEach((p, i) => { coins[p] += PRIZE[i]; });
        M.sound(order[0] === 0 ? 'win' : 'coin');
        const last = at + 1 >= list.length;
        const card = make('div', { className: 'race-card' }, make('h2', { textContent: order[0] ? `${nameOf(who[order[0]])} won` : 'You won' }), ...order.map((p, i) => face(p, list.length > 1 ? `+${PRIZE[i]} = ${coins[p]}` : `+${PRIZE[i]}`)));
        card.append(button(last ? list.length > 1 ? 'See who won the party' : 'Play again' : 'Next game', 'main-button', () => { if (!last) { at++; return intro(); } if (list.length > 1) return podium(); intro(); }), ...(last && list.length === 1 ? [button('Done', 'plain wide', setup)] : []));
        root.replaceChildren(back(GAMES[list[at]].scene), card);
        if (list.length === 1) keep(scores);
      }
      // What each of them earned goes in the lifetime stats.
      const keep = scores => { const best = Math.max(...scores); who.forEach((id, p) => M.recordMon(id, scores[p] === best, coins[p])); };
      function podium() {
        const order = [0, 1, 2, 3].sort((a, b) => coins[b] - coins[a]), won = coins[0] === coins[order[0]];
        if (won) order.sort((a, b) => coins[b] - coins[a] || a - b);
        keep(coins);
        M.record('party', won, coins[0]);
        M.sound(won ? 'win' : 'lose');
        head();
        const stand = (p, i) => make('div', { className: 'stand s' + (i + 1) }, art(who[p]), make('div', {}, make('b', { textContent: i + 1 }), make('small', { textContent: `${coins[p]} coins` })));
        root.replaceChildren(back(0), make('h2', { className: 'ask over', textContent: won ? 'You won the party' : `${nameOf(who[order[0]])} won the party` }), make('div', { className: 'podium' }, stand(order[1], 1), stand(order[0], 0), stand(order[2], 2)),
          make('div', { className: 'panel' }, button('Play again', 'main-button', () => { coins = [0, 0, 0, 0]; at = 0; list = mix(Object.keys(GAMES)).slice(0, 5); intro(); }), button('Change character', 'wide-button', setup), button('Done', 'plain wide', quit)));
      }
      setup();
      return () => { live = false; now = null; cancelAnimationFrame(frame); };
    }
  });
  M.races = GAMES;   // for checking them one at a time
})();
