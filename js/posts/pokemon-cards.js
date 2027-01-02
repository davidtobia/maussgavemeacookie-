/* The results: a set of tall cards to tap through, each one a picture to share or download.
   Every card is a function of time, so what plays on screen ends as exactly the picture that is saved. */
const PokemonCards = (() => {
  const { labels, ranks, marks, make, button, icon, facts, family, COLOR_NAMES, colorOf, TYPES } = PokemonStore;
  const W = 1080, H = 1920, NIGHT = '#17122b', CREAM = '#fff8ea', SECONDS = 1.7, MOST = 240;
  const LOUD = { up: '#3ddc84', meh: '#ffd23f', down: '#ff6257', S: '#ff5468', A: '#ff9a3c', B: '#ffd23f', C: '#3ddc84', D: '#56a8ff', F: '#b18cff' };
  const PAINT = ['#ff5a50', '#ff94c8', '#a873f0', '#4b95ff', '#37c978', '#ffd23f', '#c08050', '#f4f1ea', '#b3b8c2', '#2b2835'];   // in the order of COLOR_NAMES
  const clamp = v => Math.max(0, Math.min(1, v));
  const part = (t, a, b) => clamp((t - a) / (b - a));
  const ease = p => 1 - (1 - p) ** 3;
  const pop = p => p <= 0 ? 0 : 1 + 2.2 * (p - 1) ** 3 + 1.2 * (p - 1) ** 2;   // goes a little past, then settles
  const inkOn = hex => { const n = parseInt(hex.slice(1), 16); return (n >> 16) * .3 + (n >> 8 & 255) * .59 + (n & 255) * .11 > 120 ? NIGHT : CREAM; };
  const shuffle = list => list.map(v => [Math.random(), v]).sort((a, b) => a[0] - b[0]).map(p => p[1]);

  /* ---------- drawing help ---------- */
  let type, icons;
  const art = new Map();
  const fetchArt = ids => Promise.all(ids.map(async id => { if (!art.has(id)) art.set(id, await PokemonPicture.image(`art/${id}.webp`).catch(() => null)); }));
  function say(c, text, x, y, { size = 60, room = W - 160, weight = 700, head = false, color = NIGHT, align = 'left' } = {}) {
    let px = size;
    c.textAlign = align;
    do c.font = `${weight} ${px}px ${head ? type.head : type.body}`; while (c.measureText(text).width > room && --px > 18);
    c.fillStyle = color;
    c.fillText(text, x, y, room);
    return c.measureText(text).width;
  }
  // Slides up into place while it fades in.
  function rise(c, p, draw, far = 60) {
    if (p <= 0) return;
    c.save();
    c.globalAlpha = clamp(p * 1.6);
    c.translate(0, (1 - ease(p)) * far);
    draw();
    c.restore();
  }
  function mon(c, id, x, y, s, p = 1, turn = 0) {
    const pic = art.get(id), k = pop(p);
    if (k <= 0) return;
    c.save();
    c.translate(x, y);
    c.rotate(turn);
    c.scale(k, k);
    if (pic) c.drawImage(pic, -s / 2, -s / 2, s, s);
    else if (icons) c.drawImage(icons, (id - 1) % 32 * PokemonPicture.CELL, Math.floor((id - 1) / 32) * PokemonPicture.CELL, PokemonPicture.CELL, PokemonPicture.CELL, -s / 2, -s / 2, s, s);
    c.restore();
  }
  // The same, all black. Not with c.filter, which iPhones don't have.
  function shade(c, id, x, y, s, p) {
    const b = document.createElement('canvas'), d = b.getContext('2d');
    b.width = b.height = s;
    mon(d, id, s / 2, s / 2, s);
    d.globalCompositeOperation = 'source-in';
    d.fillRect(0, 0, s, s);
    const k = pop(p) * s;
    if (k > 0) c.drawImage(b, x - k / 2, y - k / 2, k, k);
  }
  // Everyone in a space, as big as fits, one popping in after another.
  function crowd(c, ids, { x, y, w, h, most = ids.length < 4 ? 640 : ids.length < 10 ? 440 : 330 }, t, from = .2) {
    let best = { size: 0, across: 1 };
    for (let across = 1; across <= ids.length; across++) {
      const size = Math.min(w / across, h / Math.ceil(ids.length / across), most);
      if (size > best.size) best = { size, across };
    }
    const { size, across } = best, rows = Math.ceil(ids.length / across), top = y + (h - rows * size) / 2;
    ids.forEach((id, i) => {
      const row = Math.floor(i / across), here = Math.min(across, ids.length - row * across), start = from + i / ids.length * .5;
      mon(c, id, x + w / 2 + (i % across - (here - 1) / 2) * size, top + (row + .5) * size, size * 1.04, part(t, start, start + .28));
    });
  }
  function mark(c, key, x, y, size, color) {
    if (key.length === 1) return say(c, key, x, y + size * .05, { size, weight: 800, color, align: 'center' });
    c.save();
    c.translate(x, y);
    c.scale(size / 24, size / 24);
    if (key === 'down') c.rotate(Math.PI);
    c.translate(-12, -12);
    c.fillStyle = color;
    c.fill(new Path2D(icon(key).querySelector('path').getAttribute('d')), 'evenodd');
    c.restore();
  }
  // Big flat shapes behind a card. They swing in and stop.
  const SHAPES = {
    rings(c, [a, b], t) { [620, 480, 340, 200].forEach((r, i) => { c.fillStyle = i % 2 ? b : a; c.beginPath(); c.arc(W - 60, 90, r * ease(part(t, i * .06, .5 + i * .06)), 0, 7); c.fill(); }); },
    rays(c, [a], t) {
      c.save();
      c.translate(W, 0);
      c.rotate((1 - ease(part(t, 0, .8))) * .5);
      c.fillStyle = a;
      for (let i = 0; i < 12; i++) { c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, 2400, i * Math.PI / 6, i * Math.PI / 6 + Math.PI / 12); c.fill(); }
      c.restore();
    },
    waves(c, [a, b], t) {
      [[a, 470], [b, 330]].forEach(([color, y], k) => {
        const drop = (1 - ease(part(t, k * .08, .55 + k * .08))) * -520;
        c.fillStyle = color;
        c.beginPath();
        c.moveTo(0, -20);
        for (let x = 0; x <= W; x += 20) c.lineTo(x, y + drop + Math.sin(x / 135 + k * 1.7) * 46 + x * .12 * (k ? -1 : 1));
        c.lineTo(W, -20);
        c.fill();
      });
    },
    checks(c, [a], t) { c.fillStyle = a; const n = 90; for (let y = 0; y < 6; y++) for (let x = 0; x < 12; x++) if ((x + y) % 2) { const p = ease(part(t, (x + y) * .02, .3 + (x + y) * .02)); c.fillRect(x * n + n / 2 - n / 2 * p, y * n + n / 2 - n / 2 * p, n * p, n * p); } },
    steps(c, [a, b], t) { for (let i = 0; i < 6; i++) { c.fillStyle = i % 2 ? b : a; const p = ease(part(t, i * .05, .4 + i * .05)); c.fillRect(W - 200 * (i + 1) * p, 100 * (5 - i), 200 * (i + 1) * p, 100); } }
  };
  const tone = (hex, by) => {
    const n = parseInt(hex.slice(1), 16);
    return `rgb(${[n >> 16, n >> 8 & 255, n & 255].map(v => Math.round(by > 0 ? v + (255 - v) * by : v * (1 + by))).join(' ')})`;
  };

  /* For the sillier cards. Heights in meters. */
  const LANDMARKS = [['a giraffe', 5.5], ['the Hollywood sign', 13.7], ['Niagara Falls', 51], ['the Statue of Liberty', 93], ['the Great Pyramid', 139], ['the Space Needle', 184], ['the Eiffel Tower', 330], ['the Empire State Building', 443], ['the Burj Khalifa', 828]];
  // For each Myers-Briggs type, the Pokemon most like it and its traits.
  const MATCHES = {
    INTJ: [150, 'Strategic, independent, private'], INTP: [199, 'Analytical, curious, patient'], ENTJ: [395, 'Confident, decisive, ambitious'], ENTP: [94, 'Clever, mischievous, outspoken'],
    INFJ: [282, 'Empathetic, perceptive, protective'], INFP: [778, 'Sensitive, sincere, shy'], ENFJ: [242, 'Caring, generous, encouraging'], ENFP: [39, 'Expressive, enthusiastic, spontaneous'],
    ISTJ: [400, 'Hardworking, practical, dependable'], ISFJ: [59, 'Loyal, supportive, brave'], ESTJ: [68, 'Organized, direct, driven'], ESFJ: [468, 'Kind, sociable, considerate'],
    ISTP: [658, 'Quiet, observant, adaptable'], ISFP: [235, 'Creative, gentle, independent'], ESTP: [6, 'Bold, competitive, energetic'], ESFP: [272, 'Outgoing, playful, cheerful']
  };

  /* ---------- two people ---------- */
  function versus({ ids, match, types, both, neither, you, friend }) {
    const cards = [], add = (name, look, draw) => cards.push({ name, look, draw });
    const ground = (c, color) => { c.fillStyle = color; c.fillRect(0, 0, W, H); };
    const top = shuffle(both), stars = (top.length ? top : shuffle(ids)).slice(0, 5);
    add('match', stars, (c, t) => {
      ground(c, '#2b4bff');
      SHAPES.rays(c, ['#3d5bff'], t);
      rise(c, part(t, 0, .3), () => say(c, 'You and your friend', W / 2, 250, { size: 84, head: true, color: CREAM, align: 'center' }));
      say(c, `${Math.round(match * ease(part(t, .15, .75)))}%`, W / 2, 660, { size: 400, head: true, color: LOUD.B, align: 'center' });
      rise(c, part(t, .5, .8), () => say(c, 'match', W / 2, 840, { size: 130, weight: 800, color: CREAM, align: 'center' }));
      crowd(c, stars, { x: 60, y: 960, w: W - 120, h: 640, most: 460 }, t);
      rise(c, part(t, .7, 1), () => say(c, `${ids.length.toLocaleString('en-US')} sorted by both`, W / 2, 1750, { size: 58, color: CREAM, align: 'center' }));
    });
    const list = (name, title, some, color, shape, colors) => { if (some.length) add(name, some.slice(0, MOST), (c, t) => {
      ground(c, color);
      SHAPES[shape](c, colors, t);
      rise(c, part(t, 0, .3), () => { say(c, String(some.length), 80, 330, { size: 260, head: true }); say(c, title, 80, 470, { size: 92, weight: 800 }); });
      crowd(c, some.slice(0, MOST), { x: 60, y: 560, w: W - 120, h: 1260 }, t);
    }); };
    list('both', 'You both like', both, LOUD.up, 'waves', ['#5ce39a', '#2fcf74']);
    if (you.length || friend.length) add('disagree', [...you, ...friend].slice(0, MOST), (c, t) => {
      ground(c, '#ffd23f');
      c.fillStyle = '#b18cff';
      c.fillRect(0, H / 2, W, H / 2);
      [[you, 'Only you like', 0], [friend, 'Only your friend likes', H / 2]].forEach(([some, title, y]) => {
        rise(c, part(t, .05, .35), () => say(c, title, 80, y + 170, { size: 84, head: true }));
        if (some.length) crowd(c, some.slice(0, 60), { x: 60, y: y + 230, w: W - 120, h: H / 2 - 290 }, t); else say(c, 'None', 80, y + 290, { size: 60 });
      });
    });
    list('neither', 'Neither of you likes', neither, LOUD.down, 'rings', ['#ff7a70', '#f24d42']);
    if (types.length > 3) add('types', [], (c, t) => {
      ground(c, CREAM);
      SHAPES.steps(c, ['#fff0cf'], t);
      const rows = types.length > 7 ? [...types.slice(0, 4), ...types.slice(-3)] : types;
      rise(c, part(t, 0, .3), () => say(c, 'Match by type', 80, 270, { size: 120, head: true }));
      rows.forEach((row, i) => rise(c, part(t, .1 + i * .07, .4 + i * .07), () => {
        const y = 390 + i * 200, wide = W - 160;
        c.fillStyle = '#eadfc8';
        c.beginPath(); c.roundRect(80, y, wide, 164, 30); c.fill();
        c.fillStyle = row.color;
        c.beginPath(); c.roundRect(80, y, Math.max(60, wide * row.match / 100 * ease(part(t, .3 + i * .05, .9))), 164, 30); c.fill();
        c.fillStyle = CREAM;
        c.beginPath(); c.roundRect(104, y + 36, 420, 92, 24); c.fill();
        say(c, row.name, 136, y + 84, { size: 60, weight: 800, room: 370 });
        c.beginPath(); c.fillStyle = CREAM; c.roundRect(W - 104 - 210, y + 36, 210, 92, 24); c.fill();
        say(c, `${row.match}%`, W - 209, y + 84, { size: 60, weight: 800, align: 'center', room: 190 });
      }));
    });
    return cards;
  }

  /* ---------- the cards ---------- */
  function build(state, ids, title) {
    const mine = ids.filter(id => marks(state)[id]), keys = Object.keys(ranks(state)), tiers = state.scale === 'tiers';
    const of = Object.fromEntries(keys.map(k => [k, mine.filter(id => marks(state)[id] === k)]));
    const liked = tiers ? [...(of.S || []), ...of.A] : of.up, good = tiers ? of.S ? 'S and A tier' : 'A tier' : 'Thumbs up';
    const cards = [], number = n => n.toLocaleString('en-US');
    // look: which big art a card needs. draw(c, t): t runs from 0 to 1.
    const add = (name, look, draw) => cards.push({ name, look, draw });
    const ground = (c, color) => { c.fillStyle = color; c.fillRect(0, 0, W, H); };
    const small = (c, t, color, text = title) => rise(c, part(t, 0, .3), () => say(c, text, 80, 130, { size: 44, color }));

    /* the cover */
    const favorites = tiers && of.S?.length ? [...shuffle(of.S), ...shuffle(of.A)] : shuffle(liked.length ? liked : mine);
    const stars = favorites.slice(0, 5);
    add('cover', stars, (c, t) => {
      ground(c, '#5b2be0');
      SHAPES.rays(c, ['#6d3df2'], t);
      const blob = ease(part(t, .05, .6));
      c.fillStyle = '#ff5c8a';
      c.beginPath();
      c.arc(W / 2, 1240, 520 * blob, 0, 7);
      c.fill();
      c.fillStyle = '#ffd23f';
      c.beginPath();
      c.arc(W / 2, 1240, 400 * blob, 0, 7);
      c.fill();
      const spots = [[540, 1200, 640, 0], [230, 1490, 420, -.12], [850, 1500, 420, .12], [220, 960, 350, .1], [870, 950, 350, -.1]];
      stars.map((id, i) => [id, ...spots[i], i]).reverse().forEach(([id, x, y, s, r, i]) => mon(c, id, x, y, s, part(t, .3 + i * .09, .65 + i * .09), r));
      rise(c, part(t, .1, .45), () => say(c, title, W / 2, 260, { size: 190, head: true, color: CREAM, align: 'center', room: W - 120 }));
      rise(c, part(t, .2, .55), () => say(c, `${number(mine.length)} sorted`, W / 2, 440, { size: 76, color: '#ffd23f', align: 'center' }));
    });

    /* everyone in one rating or category, over a few cards when there are too many to make out on one */
    const group = (name, key, all, color, shape) => {
      const pages = Math.ceil(all.length / MOST);
      for (let page = 0; page < pages; page++) sheet(name, key, all, color, shape, all.slice(Math.round(page * all.length / pages), Math.round((page + 1) * all.length / pages)), pages > 1 ? `${page + 1} of ${pages}` : '');
    };
    const sheet = (name, key, all, color, shape, list, which) => add(which ? `${name} ${which}` : name, list.length <= 60 ? list : [], (c, t) => {
      const ink = inkOn(color);
      ground(c, color);
      SHAPES[shape](c, [tone(color, .22), tone(color, -.1)], t);
      small(c, t, ink);
      rise(c, part(t, .05, .4), () => say(c, number(Math.round(all.length * ease(part(t, .05, .6)))), 70, 330, { size: 330, head: true, color: ink, room: 700 }));
      if (key) mark(c, key, 900, 300, 200 * pop(part(t, .2, .5)), ink);
      rise(c, part(t, .12, .45), () => { say(c, name, 80, 560, { size: 104, weight: 800, color: ink, room: which ? 700 : W - 160 }); if (which) say(c, which, W - 80, 566, { size: 52, color: ink, align: 'right', room: 240 }); });
      crowd(c, list, { x: 50, y: 660, w: W - 100, h: H - 660 - 70 }, t);
    });
    const shapes = ['waves', 'rings', 'steps', 'checks', 'rays', 'rings'];
    (tiers ? keys : ['up', 'down', 'meh']).forEach((k, i) => { if (of[k].length) group(labels(state)[k], k, of[k], LOUD[k], shapes[i]); });

    /* how it all splits */
    const faces = Object.fromEntries(keys.map(k => [k, shuffle(of[k]).slice(0, 3)]));
    if (keys.filter(k => of[k].length).length > 1) add('split', Object.values(faces).flat(), (c, t) => {
      ground(c, NIGHT);
      small(c, t, CREAM);
      rise(c, part(t, .05, .4), () => say(c, 'How it splits', 80, 260, { size: 130, head: true, color: CREAM }));
      const shown = (tiers ? keys : ['up', 'meh', 'down']).filter(k => of[k].length), top = 390, least = tiers ? 130 : 210, spare = H - top - least * shown.length;
      let y = top;
      shown.forEach((k, i) => {
        const h = least + spare * of[k].length / mine.length, p = ease(part(t, .15 + i * .07, .55 + i * .07)), ink = NIGHT;
        c.save();
        c.translate((1 - p) * W * (i % 2 ? 1 : -1), 0);
        c.fillStyle = LOUD[k];
        c.fillRect(0, y, W, h + 1);
        c.beginPath();
        c.rect(0, y, W, h);
        c.clip();
        const size = Math.min(230, h * .62), s = Math.min(275, h * 1.02);
        faces[k].forEach((id, n) => mon(c, id, W - 10 - s * .5 - n * Math.min(s * .8, 185), y + h / 2, s, part(t, .5 + n * .06 + i * .03, .8 + n * .06 + i * .03)));
        const share = `${Math.round(of[k].length / mine.length * 100 * ease(part(t, .3, .85)))}%`;
        const wide = say(c, share, 70, y + h / 2 - (h > 260 ? 26 : 0), { size: size * .8, head: true, color: ink, room: 420 });
        if (h > 260) say(c, labels(state)[k], 76, y + h / 2 + size * .42, { size: 46, color: ink, room: 420 });
        else mark(c, k, 70 + wide + 70, y + h / 2, 74, ink);
        c.restore();
        y += h;
      });
    });

    /* types and colors, from the same numbers as the Stats tab */
    const stats = PokemonProgress.stats(state, mine);
    const ranked = name => {
      const lines = stats.find(([t]) => t === name)?.[1] || [], enough = lines.filter(l => l.total >= Math.max(3, mine.length * .04));   // one out of one says very little
      return enough.length > 1 ? enough : lines;
    };
    const types = ranked('By type'), best = types.filter(l => l.counts[0]).slice(0, 5);
    if (best.length > 1) {
      const used = new Set(), star = best.map(l => { const n = TYPES.findIndex(([name]) => name === l.name), can = shuffle(liked.filter(id => POKEMON[id - 1][3].includes(n))); const id = can.find(x => !used.has(x)) || can[0]; used.add(id); return id; });
      const last = types.at(-1);
      add('types', star, (c, t) => {
        ground(c, '#2f3bff');
        SHAPES.rings(c, ['#4450ff', '#2f3bff'], t);
        small(c, t, CREAM);
        rise(c, part(t, .05, .4), () => { say(c, 'Types you', 80, 270, { size: 140, head: true, color: '#c8ff3e' }); say(c, 'liked most', 80, 420, { size: 140, head: true, color: '#c8ff3e' }); });
        best.forEach((l, i) => {
          const y = 560 + i * 226, p = part(t, .2 + i * .08, .55 + i * .08), color = TYPES.find(([name]) => name === l.name)[1];
          rise(c, p, () => {
            c.fillStyle = CREAM;
            c.beginPath();
            c.roundRect(60, y, W - 120, 200, 36);
            c.fill();
            say(c, l.name, 100, y + 66, { size: 66, weight: 800, room: 430 });
            say(c, `${l.share[0]}%`, 740, y + 66, { size: 66, head: true, align: 'right', room: 200 });
            c.fillStyle = tone(color, .72);
            c.beginPath();
            c.roundRect(100, y + 122, 640, 40, 20);
            c.fill();
            c.fillStyle = color;
            c.beginPath();
            c.roundRect(100, y + 122, Math.max(40, 640 * l.share[0] / 100 * ease(part(t, .35 + i * .08, .85))), 40, 20);
            c.fill();
          });
          mon(c, star[i], 890, y + 92, 240, part(t, .4 + i * .08, .7 + i * .08));
        });
        rise(c, part(t, .7, 1), () => say(c, last && !best.includes(last) ? `Liked least: ${last.name}, ${last.share[0]}%` : good, W / 2, 1800, { size: 52, color: CREAM, align: 'center' }));
      });
    }
    const colors = ranked('By color'), favorite = colors[0];
    if (favorite?.counts[0] && colors.length > 1) {
      const at = COLOR_NAMES.indexOf(favorite.name), paint = PAINT[at], ink = inkOn(paint), who = shuffle(liked.filter(id => colorOf(id) === at)).slice(0, 12);
      add('color', who, (c, t) => {
        ground(c, paint);
        SHAPES.steps(c, [tone(paint, .2), tone(paint, -.1)], t);
        small(c, t, ink);
        rise(c, part(t, .05, .4), () => say(c, 'Color you liked most', 80, 250, { size: 74, weight: 800, color: ink }));
        rise(c, part(t, .1, .45), () => say(c, favorite.name, 72, 430, { size: 260, head: true, color: ink }));
        rise(c, part(t, .15, .5), () => say(c, `${favorite.counts[0]} of ${favorite.total}`, 80, 600, { size: 70, color: ink }));
        crowd(c, who, { x: 50, y: 680, w: W - 100, h: 880 }, t);
        const rest = colors.slice(1, 6), gap = (W - 160) / rest.length;
        rest.forEach((l, i) => rise(c, part(t, .6 + i * .04, .85 + i * .04), () => {
          const x = 80 + gap * (i + .5);
          c.fillStyle = PAINT[COLOR_NAMES.indexOf(l.name)];
          c.strokeStyle = ink;
          c.lineWidth = 7;
          c.beginPath();
          c.arc(x, 1670, 62, 0, 7);
          c.fill();
          c.stroke();
          say(c, `${l.share[0]}%`, x, 1782, { size: 46, weight: 800, color: ink, align: 'center', room: gap - 10 });
        }));
      });
    }

    /* each generation, when there is more than one */
    const gens = (stats.find(([t]) => t === 'By generation')?.[1] || []).filter(l => l.total);
    if (gens.length > 1) {
      const row = gens.map(l => { const n = +l.name.slice(11), can = liked.filter(id => POKEMON[id - 1][1] === n); return shuffle(can).slice(0, 3); });
      add('generations', row.flat(), (c, t) => {
        ground(c, '#ffd23f');
        SHAPES.rays(c, ['#ffdc66'], t);
        small(c, t, NIGHT);
        rise(c, part(t, .05, .4), () => { say(c, 'Generations', 80, 270, { size: 140, head: true }); say(c, 'you liked most', 80, 420, { size: 140, head: true }); });
        const h = Math.min(230, 1280 / gens.length), top = 550 + (1280 - h * gens.length) / 2;
        gens.forEach((l, i) => {
          const y = top + i * h, p = part(t, .2 + i * .05, .5 + i * .05), mid = y + h / 2;
          rise(c, p, () => {
            c.fillStyle = CREAM;
            c.beginPath();
            c.roundRect(60, y + 6, W - 120, h - 12, 32);
            c.fill();
            c.save();
            c.clip();
            c.fillStyle = '#3ddc84';
            c.fillRect(60, y, (W - 120) * l.share[0] / 100 * ease(part(t, .35 + i * .05, .8 + i * .02)), h);
            c.restore();
            say(c, l.name, 96, mid - h * .13, { size: Math.min(54, h * .34), weight: 800, room: 365 });
            say(c, `${number(l.counts[0])} of ${number(l.total)}`, 96, mid + h * .24, { size: Math.min(40, h * .24), room: 365 });
            say(c, `${l.share[0]}%`, W - 90, mid, { size: Math.min(84, h * .5), head: true, align: 'right', room: 190 });
          });
          row[i].forEach((id, n) => mon(c, id, 545 + n * 100, mid, Math.min(150, h * .92), part(t, .45 + i * .04 + n * .03, .7 + i * .04 + n * .03)));
        });
      });
    }

    /* evolution families where every one was liked */
    const likes = new Set(liked), seen = new Set(), whole = [];
    liked.forEach(id => { const all = family(id).flat(); if (seen.has(all[0])) return; seen.add(all[0]); if (all.length > 1 && all.every(n => likes.has(n))) whole.push(all); });
    if (whole.length) {
      const rows = shuffle(whole).sort((a, b) => b.length - a.length).slice(0, 5);
      add('families', rows.flat(), (c, t) => {
        ground(c, '#00c9b1');
        SHAPES.checks(c, ['#14d8c0'], t);
        small(c, t, NIGHT);
        rise(c, part(t, .05, .4), () => { say(c, number(whole.length), 70, 330, { size: 300, head: true }); say(c, whole.length === 1 ? 'family you liked' : 'families you liked', 80, 540, { size: 92, weight: 800 }); say(c, 'every member of', 80, 640, { size: 92, weight: 800 }); });
        const h = Math.min(300, 1120 / rows.length), top = 730 + (1120 - h * rows.length) / 2;
        rows.forEach((all, i) => {
          const y = top + i * h, s = Math.min(h * 1.02, (W - 160) / all.length);
          rise(c, part(t, .2 + i * .07, .5 + i * .07), () => { c.fillStyle = CREAM; c.beginPath(); c.roundRect(60, y + 8, W - 120, h - 16, 36); c.fill(); });
          all.forEach((id, n) => mon(c, id, W / 2 + (n - (all.length - 1) / 2) * Math.min(s * 1.12, (W - 160) / all.length), y + h / 2, s * .94, part(t, .35 + i * .07 + n * .05, .62 + i * .07 + n * .05)));
        });
      });
    }

    /* the biggest and the smallest */
    if (liked.length > 2) {
      const tall = [...liked].sort((a, b) => POKEMON[b - 1][5] - POKEMON[a - 1][5]), big = tall[0], tiny = tall.at(-1);
      const size = id => facts(id)[0][1];
      if (POKEMON[big - 1][5] !== POKEMON[tiny - 1][5]) add('sizes', [big, tiny], (c, t) => {
        ground(c, '#ff8fd0');
        SHAPES.waves(c, ['#ffa7da', '#ff7cc6'], t);
        small(c, t, NIGHT);
        rise(c, part(t, .05, .4), () => say(c, 'Biggest you liked', 80, 270, { size: 112, head: true }));
        mon(c, big, W / 2, 740, 900, part(t, .15, .55));
        rise(c, part(t, .4, .7), () => { say(c, POKEMON[big - 1][0], 80, 1215, { size: 84, weight: 800, room: 520 }); say(c, size(big), W - 80, 1215, { size: 50, align: 'right', room: 420 }); });
        const y = 1300;
        rise(c, part(t, .45, .75), () => { c.fillStyle = '#5b2be0'; c.fillRect(0, y, W, H - y + 80); say(c, 'Smallest you liked', 80, y + 100, { size: 80, head: true, color: CREAM, room: 640 }); say(c, POKEMON[tiny - 1][0], 80, y + 470, { size: 84, weight: 800, color: CREAM, room: 600 }); say(c, size(tiny), 80, y + 555, { size: 50, color: CREAM, room: 600 }); }, 200);
        mon(c, tiny, 820, y + 330, 340, part(t, .65, .95));
      });
    }

    /* ---------- the sillier ones ---------- */
    const total = (list, n) => list.reduce((sum, id) => sum + POKEMON[id - 1][n], 0) / 10, share = list => list.length ? list.filter(id => liked.includes(id)).length / list.length : 0;
    if (liked.length > 2) {
      // Everyone they liked, standing on each other.
      const meters = total(liked, 5), beat = LANDMARKS.filter(([, m]) => m < meters).at(-1), pile = shuffle(liked).slice(0, 14);
      add('tower', pile, (c, t) => {
        ground(c, '#56b8ff');
        SHAPES.rays(c, ['#6cc3ff'], t);
        const lean = Math.sin(t * 9) * .035 * (1.25 - t), up = t * pile.length * 1.35, step = 112;
        c.fillStyle = '#37c978';
        c.fillRect(0, 1790, W, 140);
        pile.forEach((id, i) => { const p = clamp(up - i); if (p > 0) mon(c, id, 800 + Math.sin(i * 2.4) * 26 + lean * i * 90, 1720 - i * step - (1 - ease(p)) * 260, 300, .35 + p * .65, Math.sin(i * 1.7) * .1 + lean); });
        small(c, t, NIGHT);
        rise(c, part(t, .05, .4), () => ['Stacked', 'on top of', 'each other'].forEach((s, i) => say(c, s, 80, 290 + i * 118, { size: 118, head: true, room: 540 })));
        rise(c, part(t, .3, .6), () => { say(c, 'the ones you liked are', 80, 690, { size: 48, room: 500 }); say(c, `${number(Math.round(meters * 3.28084 * ease(part(t, .3, .9))))} ft`, 80, 830, { size: 170, head: true, room: 520 }); say(c, `(${number(Math.round(meters))} m)`, 84, 940, { size: 54, room: 500 }); });
        if (beat) rise(c, part(t, .75, 1), () => { say(c, 'Taller than', 80, 1100, { size: 56, room: 500 }); say(c, beat[0], 80, 1180, { size: 72, weight: 800, room: 520 }); });
      });
      // What they weigh, counted in Snorlax, or in Pikachu when that's not even one.
      const kilos = total(liked, 6), unit = kilos >= total([143], 6) * 1.5 ? 143 : 25, many = Math.max(1, Math.round(kilos / total([unit], 6))), shown = Math.min(many, 60);
      add('weight', [unit], (c, t) => {
        ground(c, '#ff9a3c');
        SHAPES.waves(c, ['#ffab59', '#ff8a1f'], t);
        small(c, t, NIGHT);
        rise(c, part(t, .05, .4), () => { say(c, 'Everyone you liked', 80, 270, { size: 104, head: true }); say(c, `weighs ${number(Math.round(kilos * 2.20462))} lb`, 80, 390, { size: 104, head: true }); say(c, `(${number(Math.round(kilos))} kg)`, 84, 490, { size: 54 }); });
        crowd(c, Array(shown).fill(unit), { x: 60, y: 580, w: W - 120, h: 900, most: 640 }, t);
        rise(c, part(t, .6, .9), () => { say(c, 'The same as', 80, 1580, { size: 60 }); say(c, `${number(many)} ${POKEMON[unit - 1][0]}`, 80, 1710, { size: 170, head: true }); });
      });
      // Every color they liked, stirred together.
      const pots = COLOR_NAMES.map((name, i) => [i, liked.filter(id => colorOf(id) === i).length]).filter(([, n]) => n).sort((a, b) => b[1] - a[1]);
      const rgb = hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16));
      const mixed = '#' + [0, 1, 2].map(i => Math.round(Math.sqrt(pots.reduce((sum, [at, n]) => sum + n * rgb(PAINT[at])[i] ** 2, 0) / liked.length)).toString(16).padStart(2, '0')).join('');
      if (pots.length > 1) add('mix', [], (c, t) => {
        const ink = inkOn(mixed), mid = 1010, stir = ease(part(t, .15, .8));
        ground(c, CREAM);
        small(c, t, NIGHT);
        rise(c, part(t, .05, .4), () => { say(c, 'Mix together every', 80, 260, { size: 104, head: true }); say(c, 'color you liked', 80, 380, { size: 104, head: true }); });
        // the pot, with the colors twisting in towards the middle
        c.save();
        c.translate(W / 2, mid);
        let from = -Math.PI / 2;
        pots.forEach(([at, n]) => {
          const wide = n / liked.length * Math.PI * 2;
          c.fillStyle = PAINT[at];
          c.beginPath();
          for (let r = 0; r <= 470; r += 10) { const a = from + stir * 3.4 * (1 - r / 470); c.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
          c.arc(0, 0, 470, from, from + wide + .01);
          for (let r = 470; r >= 0; r -= 10) { const a = from + wide + .01 + stir * 3.4 * (1 - r / 470); c.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
          c.fill();
          from += wide;
        });
        c.fillStyle = mixed;
        c.beginPath();
        c.arc(0, 0, 300 * pop(part(t, .5, .85)), 0, 7);
        c.fill();
        rise(c, part(t, .7, .95), () => say(c, mixed.toUpperCase(), 0, 6, { size: 96, weight: 800, color: ink, align: 'center', room: 520 }));
        c.restore();
        rise(c, part(t, .65, .95), () => { c.fillStyle = mixed; c.fillRect(0, 1600, W, 400); say(c, 'and you get this.', W / 2, 1750, { size: 104, head: true, color: ink, align: 'center' }); }, 200);
      });
    }

    /* Their Myers-Briggs type, from what they liked, and the Pokemon with the same one. */
    let me = '';
    if (mine.length >= 10) {
      const typed = names => mine.filter(id => POKEMON[id - 1][3].some(n => names.includes(TYPES[n][0])));
      const odd = share(typed(['Psychic', 'Ghost', 'Dragon'])), plain = share(typed(['Normal', 'Bug', 'Rock']));
      const byHeight = [...mine].sort((a, b) => POKEMON[a - 1][5] - POKEMON[b - 1][5]), half = byHeight.length >> 1, little = share(byHeight.slice(0, half)), large = share(byHeight.slice(-half));
      const middle = (tiers ? of.B.length + of.C.length : of.meh.length) / mine.length, percent = n => `${Math.round(n * 100)}%`;
      const rows = [
        share(mine) >= .5 ? ['E', 'Extraverted', `You liked ${percent(share(mine))} of them`] : ['I', 'Introverted', `You only liked ${percent(share(mine))} of them`],
        odd > plain ? ['N', 'Intuitive', 'You prefer Psychic, Ghost, Dragon'] : ['S', 'Sensing', 'You prefer Normal, Bug, Rock'],
        little > large ? ['F', 'Feeling', 'You prefer the small ones'] : ['T', 'Thinking', 'You prefer the big ones'],
        middle < (tiers ? .34 : .25) ? ['J', 'Judging', tiers ? `Only ${percent(middle)} went in B or C` : `You were neutral on only ${percent(middle)}`] : ['P', 'Perceiving', tiers ? `You put ${percent(middle)} in B or C` : `You were neutral on ${percent(middle)}`]
      ];
      if (odd === plain) rows[1][2] = 'You like every type equally';
      if (little === large) rows[2][2] = 'You like big and small equally';
      me = rows.map(r => r[0]).join('');
      const paints = ['#ffd23f', '#3ddc84', '#56a8ff', '#ff94c8'];
      add('myers-briggs', [], (c, t) => {
        ground(c, '#7a3cf0');
        SHAPES.checks(c, ['#8850f7'], t);
        small(c, t, CREAM);
        rise(c, part(t, .05, .35), () => say(c, 'Your Myers-Briggs', 80, 260, { size: 112, head: true, color: CREAM }));
        [...me].forEach((letter, i) => {
          // each one spins through the alphabet before it stops
          const p = part(t, .1 + i * .1, .4 + i * .12), spin = p < 1 ? String.fromCharCode(65 + Math.floor(p * 40 + i * 7) % 26) : letter;
          if (p > 0) say(c, spin, 180 + i * 240, 520, { size: 330, head: true, color: paints[i], align: 'center', room: 230 });
        });
        rows.forEach(([letter, word, why], i) => rise(c, part(t, .4 + i * .12, .65 + i * .12), () => {
          const y = 760 + i * 262;
          c.fillStyle = CREAM;
          c.beginPath();
          c.roundRect(60, y, W - 120, 236, 40);
          c.fill();
          c.fillStyle = paints[i];
          c.beginPath();
          c.roundRect(84, y + 24, 188, 188, 30);
          c.fill();
          say(c, letter, 178, y + 124, { size: 140, head: true, align: 'center' });
          say(c, word, 310, y + 84, { size: 76, weight: 800, room: 660 });
          say(c, why, 310, y + 164, { size: 44, weight: 600, room: 670 });
        }));
      });
      const flip = { E: 'I', I: 'E', N: 'S', S: 'N', F: 'T', T: 'F', J: 'P', P: 'J' };
      const [twin, like] = MATCHES[me], [foe] = MATCHES[[...me].map(l => flip[l]).join('')], put = marks(state)[twin];
      const said = put && (tiers ? `You put it in ${labels(state)[put]}.` : { up: 'You gave it a thumbs up.', meh: 'You were neutral on it.', down: 'You gave it a thumbs down.' }[put]);
      add('you', [twin, foe], (c, t) => {
        ground(c, '#c8ff3e');
        SHAPES.rings(c, ['#d8ff74', '#b6ee22'], t);
        small(c, t, NIGHT);
        rise(c, part(t, .05, .4), () => { say(c, 'The Pok\u00e9mon', 80, 260, { size: 124, head: true }); say(c, 'most like you', 80, 390, { size: 124, head: true }); });
        // a silhouette first, then the reveal
        const lit = t > .55;
        if (lit) mon(c, twin, W / 2, 860, 820 + 60 * (1 - ease(part(t, .55, .75))), part(t, .15, .45)); else shade(c, twin, W / 2, 860, 820, part(t, .15, .45));
        rise(c, part(t, .58, .8), () => { say(c, POKEMON[twin - 1][0], W / 2, 1340, { size: 150, head: true, align: 'center' }); say(c, like, W / 2, 1450, { size: 54, align: 'center', room: W - 100 }); if (said) say(c, said, W / 2, 1530, { size: 48, weight: 800, align: 'center' }); });
        rise(c, part(t, .72, .95), () => { c.fillStyle = NIGHT; c.fillRect(0, 1620, W, 400); say(c, 'Your opposite', 80, 1712, { size: 54, color: CREAM, room: 620 }); say(c, POKEMON[foe - 1][0], 80, 1812, { size: 96, head: true, color: CREAM, room: 640 }); }, 200);
        mon(c, foe, 890, 1765, 290, part(t, .8, 1));
      });
    }

    /* someone's own categories */
    state.groups.forEach((g, i) => { const list = ids.filter(id => g.members.includes(id)); if (list.length) group(g.name, '', list, ['#ff9a3c', '#56a8ff', '#c8ff3e', '#ff8fd0'][i % 4], shapes[(i + 3) % 6]); });

    /* everything on one card */
    const nine = favorites.slice(0, 9);
    add('summary', nine, (c, t) => {
      ground(c, NIGHT);
      SHAPES.rings(c, ['#2a2150', '#17122b'], t);
      rise(c, part(t, 0, .35), () => say(c, title, 80, 200, { size: 150, head: true, color: '#ffd23f' }));
      rise(c, part(t, .06, .4), () => say(c, `${number(mine.length)} sorted`, 80, 330, { size: 62, color: CREAM }));
      c.save();
      c.globalAlpha = ease(part(t, .1, .4));
      c.fillStyle = '#ff5c8a';
      c.beginPath();
      c.roundRect(60, 410, W - 120, 900, 56);
      c.fill();
      c.restore();
      crowd(c, nine, { x: 80, y: 430, w: W - 160, h: 860 }, t);
      const shown = (tiers ? keys : ['up', 'meh', 'down']).filter(k => of[k].length), wide = (W - 120 - 16 * (shown.length - 1)) / shown.length;
      shown.forEach((k, i) => rise(c, part(t, .4 + i * .05, .7 + i * .05), () => {
        const x = 60 + i * (wide + 16);
        c.fillStyle = LOUD[k];
        c.beginPath();
        c.roundRect(x, 1350, wide, 210, 36);
        c.fill();
        mark(c, k, x + wide / 2, 1412, 74, NIGHT);
        say(c, number(of[k].length), x + wide / 2, 1505, { size: 84, head: true, align: 'center', room: wide - 20 });
      }));
      const lines = [best.length > 1 && ['Types', best.slice(0, 3).map(l => l.name).join(', ')], favorite?.counts[0] && ['Color', favorite.name], me && ['Myers-Briggs', me]].filter(Boolean), gap = lines.length > 2 ? 92 : 110;
      lines.forEach(([k, v], i) => rise(c, part(t, .6 + i * .07, .9 + i * .07), () => { say(c, k, 80, 1650 + i * gap, { size: 50, color: '#a99fd0', room: 330 }); say(c, v, me ? 430 : 300, 1650 + i * gap, { size: 60, weight: 800, color: CREAM, room: W - 80 - (me ? 430 : 300) }); }));
    });
    return cards;
  }

  /* ---------- the screen ---------- */
  const open = ({ state, ids, title }) => ids.some(id => marks(state)[id]) && deck(build(state, ids, title), title);
  const compare = result => deck(versus(result), 'Compare');
  function deck(cards, title) {
    if (document.querySelector('.recap')) return;
    PokemonCount('graphics opened');
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let at = 0, began = 0, turn = 0;
    const canvas = make('canvas', { width: W, height: H, className: 'recap-card' });
    canvas.setAttribute('role', 'img');
    canvas.tabIndex = -1;
    const paint = (to, card, t) => { const c = to.getContext('2d'); c.textBaseline = 'middle'; card.draw(c, t); };
    const ready = Promise.all([PokemonPicture.fonts(), PokemonPicture.image('icons.webp?v=2')]).then(([t, i]) => { type = t; icons = i; return document.fonts.load(`800 60px ${t.body}`).catch(() => {}); });
    const bars = make('div', { className: 'recap-bars' }, ...cards.map(() => make('i')));
    async function show(n) {
      at = Math.max(0, Math.min(cards.length - 1, n));
      const mine = ++turn, card = cards[at];
      [...bars.children].forEach((b, i) => { b.className = i < at ? 'done' : i === at ? 'now' : ''; });
      back.disabled = at === 0;
      next.disabled = at === cards.length - 1;
      canvas.setAttribute('aria-label', `${at + 1} of ${cards.length}`);
      await Promise.all([ready, fetchArt(card.look)]);
      if (mine !== turn || !d.isConnected) return;
      fetchArt(cards[at + 1]?.look || []);
      began = performance.now();
      const tick = now => {
        if (mine !== turn || !d.isConnected) return;
        const t = calm ? 1 : clamp((now - began) / SECONDS / 1000);
        paint(canvas, card, t);
        if (t < 1) requestAnimationFrame(tick); else if (can) setTimeout(() => { if (mine === turn && d.isConnected) picture(at).catch(() => {}); }, 150);   // ready for Share
      };
      requestAnimationFrame(tick);
    }
    const arrow = (text, label, by) => { const b = button(text, 'recap-arrow', () => show(at + by)); b.setAttribute('aria-label', label); return b; };
    const back = arrow('\u2039', 'Back', -1), next = arrow('\u203a', 'Next', 1);
    // A tap on the right goes on and one on the left goes back; so does a sideways drag.
    let from = null;
    canvas.addEventListener('pointerdown', e => { from = e.clientX; });
    canvas.addEventListener('pointerup', e => {
      if (from === null) return;
      const r = canvas.getBoundingClientRect(), dx = e.clientX - from;
      from = null;
      show(at + (Math.abs(dx) > 30 ? (dx < 0 ? 1 : -1) : e.clientX < r.x + r.width * .3 ? -1 : 1));
    });
    canvas.addEventListener('pointercancel', () => { from = null; });

    // Made one at a time on one canvas and kept, so a second tap is instant.
    const files = [], spare = make('canvas', { width: W, height: H });
    let line = Promise.resolve();
    const picture = i => files[i] ||= line = line.catch(() => {}).then(async () => {
      await Promise.all([ready, fetchArt(cards[i].look)]);
      paint(spare, cards[i], 1);
      return PokemonPicture.file(spare, `${title} ${i + 1} ${cards[i].name}`);
    }).catch(e => { files[i] = null; throw e; });
    const every = () => cards.map((_, i) => i);
    const act = (label, className, which, send) => {
      const b = button(label, className, async () => {
        if (b.disabled) return;
        b.disabled = true;
        try { await send(await Promise.all(which().map(picture))); }
        catch (e) {
          // Phones only open the share sheet soon after a tap. By the next one the pictures are ready.
          if (e.name === 'NotAllowedError') PokemonStore.toast(`Ready. Tap ${label} again.`);
          else if (e.name !== 'AbortError') PokemonStore.toast('Couldn\u2019t make the picture. Try again.');
        }
        b.disabled = false;
      });
      return b;
    };
    const share = files => navigator.share({ files }), download = async files => { for (const f of files) { PokemonPicture.download(f); if (files.length > 1) await new Promise(done => setTimeout(done, 250)); } };
    const can = !!navigator.canShare?.({ files: [new File([''], 'a.png', { type: 'image/png' })] });
    const shut = button('\u00d7', 'recap-close', () => d.close());
    shut.setAttribute('aria-label', 'Close');
    const d = make('dialog', { className: 'recap' }, make('div', { className: 'recap-top' }, bars, shut), make('div', { className: 'recap-view' }, back, canvas, next),
      make('div', { className: 'recap-go' + (can ? ' four' : '') }, ...(can ? [act('Share', 'main-button', () => [at], share)] : []), act('Download', can ? 'wide-button' : 'main-button', () => [at], download),
        ...(can ? [act('Share all', 'plain', every, share)] : []), act('Download all', 'plain', every, download)));
    // Back to where they were, or over to the other page.
    const here = document.getElementById('grid') ? 'sorter' : document.getElementById('game') ? 'game' : '';
    const leave = (page, href) => page === here ? button(`Back to ${page}`, '', () => { d.close(); PokemonProgress.close(); }) : make('a', { href, textContent: `Back to ${page}` });
    d.lastChild.append(make('div', { className: 'recap-back' }, leave('sorter', './'), leave('game', 'game.html#play')));
    d.setAttribute('aria-label', 'Results');
    d.addEventListener('keydown', e => { if (e.key === 'ArrowRight') show(at + 1); if (e.key === 'ArrowLeft') show(at - 1); });
    d.addEventListener('close', () => d.remove());
    document.body.append(d);
    d.showModal();
    canvas.focus({ preventScroll: true });
    show(0);
  }
  return { open, compare };
})();
