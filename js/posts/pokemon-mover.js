/* Moves Pokemon between the rows of the progress screen. Drag one (hold first on a touch screen, so
   scrolling still works), or tap some and then tap a place in the bar that appears at the bottom.
   d: the dialog. area: what holds the rows, each with data-drop. move(picked, to) does the moving. */
const PokemonMover = (d, area, state, move) => {
  const { offered, make, icon } = PokemonStore;
  const HOLD = 260, SLOP = 8;
  const bar = make('div', { className: 'move-bar', hidden: true });
  bar.setAttribute('role', 'group');
  bar.setAttribute('aria-label', 'Move to');
  d.append(bar);
  let picked = [], press = null, ghost = null, over = null, timer, frame, swallow = false;
  const rowOf = face => face.closest('[data-drop]').dataset.drop;
  const same = (a, face) => a[0] === +face.dataset.id && a[1] === rowOf(face);
  const faceAt = e => e.target.closest?.('i[data-id]');

  function drawPicked() {
    area.querySelectorAll('i[data-id]').forEach(f => f.setAttribute('aria-pressed', picked.some(p => same(p, f))));
    bar.hidden = !picked.length;
    d.classList.toggle('moving', !bar.hidden);
    if (bar.hidden) return;
    const place = (to, text, ...inside) => {
      const b = make('button', { type: 'button' }, ...inside);
      b.dataset.drop = to;
      b.setAttribute('aria-label', text);
      return b;
    };
    bar.replaceChildren(make('span', { textContent: 'Move to' }), ...Object.entries(offered(state())).map(([r, text]) => {
      const b = place(r, text, icon(r));
      b.dataset.rating = r;
      return b;
    }), ...state().groups.map(g => {
      const b = place(g.id, g.name, g.name);
      b.style.setProperty('--c', g.color);
      return b;
    }), place('remove', 'Remove', 'Remove'));
    const box = d.getBoundingClientRect();
    bar.style.cssText = `left:${box.left}px;width:${box.width}px;bottom:${innerHeight - box.bottom}px`;
  }
  function reset() { stop(); picked = []; drawPicked(); }
  function toggle(face) {
    const n = picked.length;
    picked = picked.filter(p => !same(p, face));
    if (picked.length === n) picked.push([+face.dataset.id, rowOf(face)]);
    drawPicked();
  }
  function drop(to) {
    const going = picked.filter(([, from]) => from !== to);
    reset();
    if (going.length) move(going, to);
  }

  /* ---------- dragging ---------- */
  function begin() {
    clearTimeout(timer);
    const { face } = press;
    if (!picked.some(p => same(p, face))) picked = [[+face.dataset.id, rowOf(face)]];
    drawPicked();
    ghost = make('div', { className: 'ghost' }, face.cloneNode());
    if (picked.length > 1) ghost.append(make('b', { textContent: picked.length }));
    d.append(ghost);
    navigator.vibrate?.(12);
    follow();
    frame = requestAnimationFrame(scroll);
  }
  function follow() {
    ghost.style.transform = `translate(${press.x - 32}px, ${press.y - (press.touch ? 76 : 32)}px)`;
    const now = document.elementFromPoint(press.x, press.y)?.closest('.progress-screen [data-drop]') || null;
    if (now === over) return;
    over?.classList.remove('over');
    over = now;
    over?.classList.add('over');
  }
  // Near the top or bottom edge, the rows scroll by.
  function scroll() {
    if (!ghost) return;
    const top = d.getBoundingClientRect().top + 70, bottom = bar.getBoundingClientRect().top;
    const by = press.y < top ? press.y - top : press.y > bottom - 60 && press.y < bottom ? press.y - bottom + 60 : 0;
    if (by) { d.scrollTop += Math.max(-14, Math.min(14, by / 4)); follow(); }
    frame = requestAnimationFrame(scroll);
  }
  function stop() {
    clearTimeout(timer);
    cancelAnimationFrame(frame);
    ghost?.remove();
    over?.classList.remove('over');
    press = ghost = over = null;
  }
  area.addEventListener('pointerdown', e => {
    const face = faceAt(e);
    if (!face || e.button || press) return;
    press = { face, id: e.pointerId, x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, touch: e.pointerType === 'touch' };
    area.setPointerCapture(e.pointerId);
    if (press.touch) timer = setTimeout(begin, HOLD);
  });
  area.addEventListener('pointermove', e => {
    if (!press || e.pointerId !== press.id) return;
    press.x = e.clientX;
    press.y = e.clientY;
    if (ghost) return follow();
    if (Math.hypot(press.x - press.x0, press.y - press.y0) < SLOP) return;
    if (press.touch) stop(); else begin();
  });
  area.addEventListener('pointerup', e => {
    if (!press || e.pointerId !== press.id) return;
    if (!ghost) {
      const { face } = press;
      stop();
      swallow = true;   // the click that follows is this same tap
      return toggle(face);
    }
    const to = over?.dataset.drop;
    swallow = true;
    if (to) drop(to); else reset();
  });
  area.addEventListener('pointercancel', e => { if (press?.id === e.pointerId) { if (ghost) reset(); else stop(); } });
  d.addEventListener('touchmove', e => { if (ghost) e.preventDefault(); }, { passive: false });
  area.addEventListener('contextmenu', e => { if (faceAt(e)) e.preventDefault(); });
  d.addEventListener('pointerdown', () => { swallow = false; }, true);
  d.addEventListener('click', e => { if (swallow && e.detail) { e.stopPropagation(); e.preventDefault(); } swallow = false; }, true);
  area.addEventListener('keydown', e => {
    const face = faceAt(e);
    if (face && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); toggle(face); }
  });
  d.addEventListener('cancel', e => { if (e.target === d && picked.length) { e.preventDefault(); reset(); } });   // Escape lets go first
  bar.addEventListener('click', e => { const to = e.target.closest('[data-drop]')?.dataset.drop; if (to) drop(to); });
  return { reset };
};
