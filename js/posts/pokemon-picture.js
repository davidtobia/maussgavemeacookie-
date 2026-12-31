/* Draws ratings, groups and top lists as a picture to keep or send. */
const PokemonPicture = (() => {
  const { icon, labels, marks, make } = PokemonStore;
  const W = 1080, EDGE = 48, CELL = 64;   // CELL: one Pokemon in icons.webp
  const COLORS = { up: '#2f6b3c', meh: '#6b5a1e', down: '#9a2f2f', S: '#b3282d', A: '#b8530f', B: '#8a6d00', C: '#2f6b3c', D: '#2b5fa8', F: '#6b4a8a' };
  const PAPER = '#eaf3fb', INK = '#1b2a4a', SOFT = '#51627f', ACCENT = '#1f3566';

  const image = src => new Promise((done, fail) => {
    const img = new Image();
    img.onload = () => done(img);
    img.onerror = fail;
    img.src = src;
  });
  // Graphics keep their own lettering, whatever the menus use.
  async function fonts() {
    const root = getComputedStyle(document.documentElement), head = root.getPropertyValue('--font-display'), body = root.getPropertyValue('--font-graphic');
    await Promise.all([document.fonts.load(`700 60px ${head}`), document.fonts.load(`600 40px ${body}`)]).catch(() => {});
    return { head, body };
  }
  function sheet(height) {
    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = height;
    const c = canvas.getContext('2d');
    c.fillStyle = PAPER;
    c.fillRect(0, 0, W, height);
    c.textBaseline = 'middle';
    return [canvas, c];
  }
  // Text that shrinks until it fits.
  function write(c, text, x, y, room, size, weight, family, color) {
    do c.font = `${weight} ${size}px ${family}`; while (c.measureText(text).width > room && --size > 18);
    c.fillStyle = color;
    c.fillText(text, x, y, room);
  }
  function heading(c, { head, body }, title, note) {
    write(c, title, EDGE, 84, W - EDGE * 2, 68, 700, head, INK);
    write(c, note, EDGE, 150, W - EDGE * 2, 36, 600, body, SOFT);
  }

  // A category's name, broken over a few lines to fit its strip.
  function label(c, name, x, y, room, family) {
    const lines = [];
    c.font = `700 24px ${family}`;
    name.split(/\s+/).forEach(word => {
      const longer = `${lines.at(-1)} ${word}`;
      if (lines.length && c.measureText(longer).width <= room) lines[lines.length - 1] = longer; else lines.push(word);
    });
    lines.slice(0, 4).forEach((line, i, all) => write(c, line, x, y + (i - (all.length - 1) / 2) * 28, room, 24, 700, family, '#fff'));
  }

  // rows: [{ mark, ids }], where mark is a rating, or [{ name, color, ids }] for a category. Neither draws a plain group.
  async function board(title, note, rows) {
    const [type, icons] = await Promise.all([fonts(), image('icons.webp?v=2')]);
    const most = rows.reduce((n, r) => n + r.ids.length, 0);
    const size = most <= 40 ? 136 : most <= 200 ? 108 : 80;
    const side = rows[0].mark || rows[0].name ? 120 : 0, inner = W - EDGE * 2 - side - 24, across = Math.floor(inner / size), gap = 14;
    const tall = r => Math.max(1, Math.ceil(r.ids.length / across)) * size + 24;
    const [canvas, c] = sheet(200 + rows.reduce((n, r) => n + tall(r) + gap, 0) + EDGE - gap);
    heading(c, type, title, note);
    let y = 200;
    rows.forEach(r => {
      const h = tall(r);
      c.save();
      c.beginPath();
      c.roundRect(EDGE, y, W - EDGE * 2, h, 20);
      c.clip();
      c.fillStyle = '#fff';
      c.fillRect(EDGE, y, W - EDGE * 2, h);
      if (r.mark) {
        c.fillStyle = COLORS[r.mark];
        c.fillRect(EDGE, y, side, h);
        c.textAlign = 'center';
        if (r.mark.length === 1) write(c, r.mark, EDGE + side / 2, y + h / 2 + 3, side, 62, 800, type.body, '#fff');
        else {
          c.save();
          c.translate(EDGE + side / 2, y + h / 2);
          c.scale(2.4, 2.4);
          if (r.mark === 'down') c.rotate(Math.PI);
          c.translate(-12, -12);
          c.fillStyle = '#fff';
          c.fill(new Path2D(icon(r.mark).querySelector('path').getAttribute('d')), 'evenodd');
          c.restore();
        }
      }
      if (r.name) {
        c.fillStyle = r.color;
        c.fillRect(EDGE, y, side, h);
        c.textAlign = 'center';
        label(c, r.name, EDGE + side / 2, y + h / 2, side - 12, type.body);
      }
      c.restore();
      c.textAlign = 'left';
      r.ids.forEach((id, i) => c.drawImage(icons, (id - 1) % 32 * CELL, Math.floor((id - 1) / 32) * CELL, CELL, CELL,
        EDGE + side + 12 + (inner - across * size) / 2 + i % across * size, y + 12 + Math.floor(i / across) * size, size, size));
      y += h + gap;
    });
    return canvas;
  }

  async function top(title, note, ids) {
    const [type, ...art] = await Promise.all([fonts(), ...ids.map(id => image(`art/${id}.webp`))]);
    const two = ids.length > 5, h = 220, wide = (W - EDGE * 2 - (two ? 20 : 0)) / (two ? 2 : 1), pic = two ? 168 : 200;
    const [canvas, c] = sheet(200 + Math.min(5, ids.length) * (h + 16) + EDGE - 16);
    heading(c, type, title, note);
    ids.forEach((id, i) => {
      const x = EDGE + (i > 4 ? wide + 20 : 0), y = 200 + i % 5 * (h + 16);
      c.fillStyle = '#fff';
      c.beginPath();
      c.roundRect(x, y, wide, h, 20);
      c.fill();
      const n = two ? 76 : 120;
      c.textAlign = 'center';
      write(c, String(i + 1), x + n / 2 + 6, y + h / 2 + 4, n, two ? 58 : 84, 700, type.head, ACCENT);
      c.textAlign = 'left';
      c.drawImage(art[i], x + n + 8, y + (h - pic) / 2, pic, pic);
      const at = n + pic + (two ? 20 : 40);
      write(c, POKEMON[id - 1][0], x + at, y + h / 2 + 2, wide - at - 16, two ? 40 : 60, 600, type.body, INK);
    });
    return canvas;
  }

  async function file(canvas, name) {
    const blob = await new Promise(done => canvas.toBlob(done, 'image/png'));
    if (!blob) throw new Error('no picture');
    return new File([blob], `${name.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '') || 'pokemon'}.png`, { type: 'image/png' });
  }
  function download(made) {
    const link = Object.assign(document.createElement('a'), { href: URL.createObjectURL(made), download: made.name });
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(link.href), 60000);
  }
  // Phones get the share sheet, which can save to photos; computers get a download.
  async function save(drawing, name) {
    const made = await file(await drawing, name);
    if (matchMedia('(pointer: coarse)').matches && navigator.canShare?.({ files: [made] })) {
      try { return await navigator.share({ files: [made] }); }
      catch (e) { if (e.name === 'AbortError') return; }
    }
    download(made);
  }
  // Runs a Save picture button: one at a time, and says so if it fails.
  const button = (b, draw) => b.addEventListener('click', async () => {
    const made = draw();
    if (!made || b.disabled) return;
    b.disabled = true;
    try { await save(...made); } catch { PokemonStore.toast('Couldn\u2019t make the picture. Try again.'); }
    b.disabled = false;
  });
  // groups: [[title, [{ name, total, share }]]], from PokemonProgress.
  async function stats(title, note, names, groups) {
    const type = await fonts(), ROW = 62, HEAD = 84, FILLS = ['#1f6b3a', '#cfc5b4', '#e07a5f'];
    const [canvas, c] = sheet(262 + groups.reduce((n, [t, lines]) => n + (t ? HEAD : 0) + lines.length * ROW, 0) + EDGE);
    heading(c, type, title, note);
    let x = EDGE, y = 214;
    names.forEach((name, i) => {
      c.fillStyle = FILLS[i];
      c.fillRect(x, y - 13, 26, 26);
      write(c, name, x + 38, y + 1, 260, 30, 600, type.body, INK);
      x += 38 + c.measureText(name).width + 44;
    });
    y += 48;
    groups.forEach(([t, lines]) => {
      if (t) { write(c, t, EDGE, y + 50, W, 40, 700, type.head, INK); y += HEAD; }
      lines.forEach(l => {
        const mid = y + ROW / 2, from = 420, wide = W - EDGE - 100 - from;
        write(c, l.name, EDGE, mid, 270, 32, 600, type.body, INK);
        c.textAlign = 'right';
        write(c, l.share[0] + '%', from - 16, mid, 90, 30, 700, type.body, INK);
        write(c, l.share[2] + '%', W - EDGE, mid, 90, 30, 700, type.body, INK);
        c.textAlign = 'left';
        let at = from;
        l.counts.forEach((n, i) => {
          const w = n / l.total * wide;
          c.fillStyle = FILLS[i];
          if (n) c.fillRect(at, mid - 13, Math.max(2, w - 3), 26);
          at += w;
        });
        y += ROW;
      });
    });
    return canvas;
  }

  // The same thing on the page: one row per rating, then one per category. data-drop is where a dragged one can go.
  function rows(state, ids) {
    const faces = list => make('p', {}, ...list.map(id => {
      const face = make('i', { title: POKEMON[id - 1][0], tabIndex: 0 });
      face.dataset.id = id;
      face.style.backgroundPosition = `${-((id - 1) % 32) * 48}px ${-Math.floor((id - 1) / 32) * 48}px`;
      face.setAttribute('role', 'button');
      face.setAttribute('aria-label', POKEMON[id - 1][0]);
      return face;
    }));
    const ratings = Object.entries(labels(state)).map(([r, name]) => {
      const mine = ids.filter(id => marks(state)[id] === r);
      const row = make('div', { className: 'rank' }, make('div', { title: name }, icon(r), make('small', { textContent: mine.length })), faces(mine));
      row.dataset.rating = row.dataset.drop = r;
      return row;
    });
    const groups = state.groups.map(g => {
      const mine = ids.filter(id => g.members.includes(id));
      const edit = make('button', { type: 'button', textContent: 'Edit' });
      edit.dataset.edit = g.id;
      edit.setAttribute('aria-label', `Edit ${g.name}`);
      const row = make('div', { className: 'rank own' }, make('div', {}, make('strong', { textContent: g.name }), make('small', { textContent: mine.length }), edit), faces(mine));
      row.dataset.drop = g.id;
      row.style.setProperty('--c', g.color);
      return row;
    });
    return [...ratings, ...groups];
  }
  return { board, stats, rows, top, button, file, download, fonts, image, CELL };
})();
