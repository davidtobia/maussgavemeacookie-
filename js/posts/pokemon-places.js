/* The club, the rave and camping: painted scenes with dressed Pokemon in them, moving to the music.
   Spots are [across, back to front] in hundredths of the floor. */
const PokemonPlaces = (() => {
  const PLACES = {
    club: { name: 'Club', acts: ['dance', 'drink', 'talk', 'sing', 'sit'], theme: 'house', floor: .5,
      spots: { dj: [[50, 2]], sing: [[25, 12], [75, 12], [37, 22]], drink: [[90, 22], [78, 34], [94, 48], [84, 62]], sit: [[9, 28], [23, 34], [8, 56]], talk: [[12, 74], [30, 80], [70, 78], [88, 82]] } },
    rave: { name: 'Rave', acts: ['dance', 'glow', 'jump', 'surf', 'drink'], theme: 'trance', floor: .54,
      spots: { dj: [[50, -6]], surf: [[34, 46], [68, 52], [50, 62], [20, 58]], drink: [[8, 40], [92, 44], [7, 74]] } },
    camp: { name: 'Camping', acts: ['marsh', 'fire', 'stars', 'fish', 'dance', 'drink', 'sleep'], theme: 'campfire', floor: .52,
      spots: { dj: [[84, 6]], marsh: [[27, 50], [73, 50], [36, 30], [64, 30], [20, 72], [80, 72]], fire: [[22, 46], [78, 46], [40, 24], [60, 24], [30, 74], [70, 74]], stars: [[16, 88], [50, 95], [84, 90], [33, 99]], fish: [[10, 12], [26, 8], [42, 6]], sleep: [[91, 38], [92, 60], [8, 36]], drink: [[16, 60], [84, 62], [38, 84], [62, 84]] } }
  };
  const FLOOR = [[50, 60], [28, 52], [72, 52], [38, 82], [62, 82], [16, 72], [84, 72], [50, 34], [27, 98], [73, 98], [50, 104], [36, 40], [64, 40], [10, 96], [90, 96]];
  const ACTS = { dance: 'Dance', drink: 'Drink', talk: 'Talk', sing: 'Sing', sit: 'Sit', glow: 'Glow sticks', jump: 'Jump', surf: 'Crowd surf', marsh: 'Roast marshmallows', fire: 'Sit by the fire', stars: 'Stargaze', fish: 'Fish', sleep: 'Sleep' };
  const NEON = ['#ff4fa0', '#48d8ff', '#ffd84a', '#7dff8a', '#b78aff', '#ff8a3c'];
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };

  /* ---------- the scenery that stays still ---------- */
  const PAINT = {
    club(k) {
      const { c, W, H, u, r } = k, F = H * .5;
      k.wash(0, F, '#1b1238', '#33205c', '#4a2a70');
      for (let x = -20 * u; x < W; x += 46 * u) k.poly('rgba(255,255,255,.03)', [x, 0], [x + 20 * u, 0], [x + 20 * u, F], [x, F]);
      // Shelves behind the bar.
      const bx = W * .72;
      k.fill('#1a1130', () => c.rect(bx, F - 190 * u, W, 190 * u));
      for (let s = 0; s < 3; s++) {
        const y = F - 150 * u + s * 44 * u;
        k.glow(W * .9, y, 110 * u, '255,120,200', .22);
        for (let x = bx + 10 * u; x < W; x += 13 * u) { const h = (16 + r() * 16) * u; k.fill(NEON[Math.floor(r() * 6)] + 'b0', () => c.roundRect(x, y - h, 8 * u, h, 2 * u)); k.fill('rgba(255,255,255,.35)', () => c.rect(x + 2 * u, y - h * .8, 1.5 * u, h * .6)); }
        k.fill('#6d4ea0', () => c.rect(bx, y, W, 4 * u));
      }
      // Speakers each side of the DJ.
      for (const x of [W / 2 - 150 * u, W / 2 + 98 * u]) { k.fill('#120c24', () => c.roundRect(x, F - 132 * u, 52 * u, 136 * u, 5 * u)); [[34, 17], [90, 22]].forEach(([y, s]) => { k.oval('#2d2348', x + 26 * u, F - 132 * u + y * u, s * u, s * u); k.oval('#0d0818', x + 26 * u, F - 132 * u + y * u, s * .62 * u, s * .62 * u); k.oval('#4a3c70', x + 26 * u, F - 132 * u + y * u, s * .22 * u, s * .22 * u); }); }
      // Curtain on the left, and the dance floor.
      for (let i = 0; i < 6; i++) { const x = i * 17 * u - 8 * u; k.fill(i % 2 ? '#7c2350' : '#93295e', () => { c.moveTo(x, 0); c.lineTo(x + 19 * u, 0); c.quadraticCurveTo(x + 24 * u, F * .6, x + 17 * u, F + 4 * u); c.lineTo(x - 1 * u, F + 4 * u); c.quadraticCurveTo(x + 5 * u, F * .6, x, 0); }); }
      k.wash(F, H, '#2a1a4c', '#160d2c');
    },
    rave(k) {
      const { c, W, H, u, r } = k, F = H * .54;
      k.wash(0, F, '#07051a', '#1c0f48', '#4d1c70');
      for (let i = 0; i < 60; i++) k.oval(`rgba(255,255,255,${.15 + r() * .5})`, r() * W, r() * F * .7, 1 * u, 1 * u);
      k.ridge('#120a30', F - 16 * u, 18 * u, 12, 0, F + 2);
      // The rig.
      const top = F - 268 * u, half = 178 * u, bar = (x0, y0, x1, y1) => { c.strokeStyle = '#39305c'; c.lineWidth = 5 * u; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); };
      for (const s of [-1, 1]) { bar(W / 2 + s * half, top, W / 2 + s * half, F); bar(W / 2 + s * (half + 18 * u), top, W / 2 + s * (half + 18 * u), F); for (let y = top; y < F; y += 18 * u) bar(W / 2 + s * half, y, W / 2 + s * (half + 18 * u), y + 18 * u); }
      bar(W / 2 - half - 18 * u, top, W / 2 + half + 18 * u, top); bar(W / 2 - half - 18 * u, top + 18 * u, W / 2 + half + 18 * u, top + 18 * u);
      for (let x = -half; x < half; x += 18 * u) bar(W / 2 + x, top + 18 * u, W / 2 + x + 18 * u, top);
      for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const x = W / 2 + s * (half + 42 * u) - 24 * u; k.fill('#0c0820', () => c.roundRect(x, F - (52 + i * 48) * u, 48 * u, 45 * u, 4 * u)); k.oval('#2b2150', x + 24 * u, F - (29 + i * 48) * u, 16 * u, 16 * u); k.oval('#0a0618', x + 24 * u, F - (29 + i * 48) * u, 9 * u, 9 * u); }
      k.fill('#0e0826', () => c.rect(W / 2 - half, F - 40 * u, half * 2, 44 * u));
      k.wash(F, H, '#24104a', '#0a0520');
    },
    camp(k) {
      const { c, W, H, u, r } = k, F = H * .52;
      k.wash(0, F, '#0d1638', '#23306a', '#5a568c');
      for (let i = 0; i < 130; i++) k.oval(`rgba(255,250,225,${.25 + r() * .7})`, r() * W, r() * F * .8, (.6 + r()) * u, (.6 + r()) * u);
      c.save(); c.translate(W * .4, F * .3); c.rotate(-.5); for (let i = 0; i < 9; i++) k.glow((r() - .5) * W, (r() - .5) * 26 * u, 90 * u, '190,180,255', .06); c.restore();
      k.glow(W * .8, F * .2, 90 * u, '255,240,200', .3); k.oval('#fff5d6', W * .8, F * .2, 20 * u, 20 * u); k.oval('#eadcb4', W * .8 + 6 * u, F * .2 - 4 * u, 5 * u, 5 * u); k.oval('#eadcb4', W * .8 - 7 * u, F * .2 + 6 * u, 3.5 * u, 3.5 * u);
      k.ridge('#2c3568', F * .72, 40 * u, 16, .35); k.ridge('#1f2a52', F * .84, 22 * u, 14, .2);
      const pine = (x, y, h, color) => { for (let i = 0; i < 4; i++) { const t = y - h + i * h * .2, w = h * (.12 + i * .06); k.poly(color, [x, t], [x + w, t + h * .34], [x - w, t + h * .34]); } };
      k.across(26 * u, x => pine(x, F + 4 * u, (60 + r() * 46) * u, '#17224a'));
      // The lake, then the clearing.
      k.wash(F - 6 * u, F + 40 * u, '#5b6cae', '#2f3f78');
      for (let i = 0; i < 16; i++) k.fill('rgba(255,245,215,.25)', () => c.rect(W * .8 + (r() - .5) * 90 * u, F + r() * 34 * u, (10 + r() * 26) * u, 1.4 * u));
      k.fill('#27401f', () => { c.moveTo(0, F + 22 * u); c.bezierCurveTo(W * .25, F + 40 * u, W * .45, F + 8 * u, W * .62, F + 6 * u); c.bezierCurveTo(W * .8, F, W, F + 14 * u, W, F + 10 * u); c.lineTo(W, H); c.lineTo(0, H); });
      const g = c.createLinearGradient(0, F, 0, H); g.addColorStop(0, 'rgba(90,120,60,.5)'); g.addColorStop(1, 'rgba(10,20,20,.6)'); c.fillStyle = g; c.fillRect(0, F + 24 * u, W, H);
      k.oval('rgba(150,110,60,.35)', W / 2, F + (H - F) * .5, W * .4, (H - F) * .28);
      for (let i = 0; i < 70; i++) { const y = F + 30 * u + r() * (H - F), x = r() * W, s = (.5 + (y - F) / (H - F)) * 6 * u; k.poly('rgba(110,150,70,.4)', [x, y], [x + s * .3, y - s * 1.6], [x + s * .6, y]); }
      // The tent.
      const tx = W * .93, ty = F + (H - F) * .2, s = 86 * u;
      k.oval('rgba(0,0,0,.3)', tx, ty, s * 1.05, s * .13);
      k.poly('#d9793c', [tx - s, ty], [tx - s * .15, ty - s * 1.02], [tx + s * .9, ty]); k.poly('#a9532a', [tx - s * .15, ty - s * 1.02], [tx + s * .5, ty - s * .95], [tx + s * 1.6, ty], [tx + s * .7, ty]); k.poly('#3a1d18', [tx - s * .42, ty], [tx - s * .13, ty - s * .72], [tx + s * .16, ty]); k.glow(tx - s * .13, ty - s * .2, s * .5, '255,200,110', .5);
      for (const [x, h] of [[-4, 250], [26, 205]]) pine(x * u, F + 60 * u, h * u, '#0f1838');
      k.vignette('8,10,30', .5);
    }
  };

  /* ---------- a dressed Pokemon, ready to draw ---------- */
  const dressed = new Map();
  const wearOf = w => ({ outfit: w.outfit, color: w.color, hat: w.dj && !w.hat ? 'headphones' : w.hat, hatColor: w.hatColor, extra: w.extra, extraColor: w.extraColor });
  // The same picture is kept while the clothes stay the same.
  function dress(w) {
    const key = w.id + JSON.stringify(wearOf(w));
    if (!dressed.has(key)) {
      if (dressed.size > 60) dressed.delete(dressed.keys().next().value);
      dressed.set(key, PokemonClothes.draw(w.id, wearOf(w)).then(full => {
        // Where the picture starts and ends, found on a small copy.
        const n = 108, small = canvas(n, n), s = small.getContext('2d', { willReadFrequently: true });
        s.drawImage(full, 0, 0, n, n);
        const d = s.getImageData(0, 0, n, n).data, box = [n, n, 0, 0];
        for (let i = 3; i < d.length; i += 4) if (d[i] > 40) { const x = (i >> 2) % n, y = (i >> 2) / n | 0; box[0] = Math.min(box[0], x); box[1] = Math.min(box[1], y); box[2] = Math.max(box[2], x + 1); box[3] = Math.max(box[3], y + 1); }
        const f = PokemonClothes.FULL / n, half = canvas(PokemonClothes.FULL / 1.5, PokemonClothes.FULL / 1.5), h = half.getContext('2d');
        h.imageSmoothingQuality = 'high';
        h.drawImage(full, 0, 0, half.width, half.height);
        return { full, art: half, box: box.map(v => v * f), fit: PokemonClothes.fit(w.id) };
      }));
      dressed.get(key).catch(() => dressed.delete(key)); // tried again the next time it's asked for
    }
    return dressed.get(key);
  }

  /* ---------- the stage ---------- */
  // el: the canvas. band: { beat(), playing }. tap(w or null), moved(w).
  function stage(el, { band, tap, moved }) {
    let place = 'club', who = [], looks = new Map(), back = null, W = 0, H = 0, chosen = 0, frame = 0, live = false, last = 0;
    const c = el.getContext('2d');
    const floorTop = h => h * PLACES[place].floor;
    const point = (spot, w, h) => { const f = floorTop(h); return [w * spot[0] / 100, f + (h - f) * (.06 + .88 * spot[1] / 100)]; };
    const unit = (w, h) => Math.min(w, h * .82) / 400;
    // Taller Pokemon stand taller, but nobody is tiny or enormous.
    const sizeOf = (w, wide, high, depth) => Math.min(wide * .36, high * .32, 230) * (who.length < 5 ? 1.25 : who.length < 8 ? 1.1 : 1) * (.66 + .4 * Math.max(-10, Math.min(105, depth)) / 100) * (.82 + .16 * Math.min(2.6, Math.log2(1 + (w.dj ? 30 : POKEMON[w.id - 1][5]) / 7)));
    // Everyone's place: where they were dragged, or the next free one for what they're doing.
    function places() {
      const taken = [], free = list => list.find(s => !taken.some(t => Math.abs(t[0] - s[0]) < 9 && Math.abs(t[1] - s[1]) < 9));
      const at = new Map();
      who.filter(w => w.spot).forEach(w => { at.set(w.id, w.spot); taken.push(w.spot); });
      who.filter(w => !w.spot).sort((a, b) => !!b.dj - !!a.dj).forEach(w => { const s = free(PLACES[place].spots[w.dj ? 'dj' : w.act] || []) || free(FLOOR) || [50, 60]; at.set(w.id, s); taken.push(s); });
      return at;
    }
    let spots = new Map();
    function paintBack(w, h, ratio) {
      const b = canvas(w * ratio, h * ratio), x = b.getContext('2d');
      x.scale(ratio, ratio);
      const k = PokemonScenes.kit(x, w, h, 41);
      k.u = unit(w, h);
      PAINT[place](k);
      return b;
    }
    function size() {
      const box = el.getBoundingClientRect(), ratio = Math.min(2, devicePixelRatio || 1);
      if (!box.width || !box.height) return;
      W = box.width; H = box.height;
      el.width = Math.round(W * ratio); el.height = Math.round(H * ratio);
      back = paintBack(W, H, ratio);
      draw(performance.now());
    }

    /* Everything that moves. b is the beat, or a slow count when there's no music. */
    function render(c, W, H, b, on, t, pic) {
      const u = unit(W, H), F = floorTop(H), k = { c, W, H, u, F, b, on, t, pulse: on ? (1 - b % 1) ** 2 : 0 };
      c.drawImage(pic, 0, 0, W, H);
      BEHIND[place](k);
      const list = who.map(w => { const s = spots.get(w.id) || [50, 60], [x, y] = point(s, W, H); return { w, x, y, depth: s[1], look: looks.get(w.id) }; });
      const things = [...list.filter(a => a.look).map(a => ({ y: a.w.act === 'surf' && !a.w.dj ? a.y + 1 : a.y, draw: () => actor(k, a) })), ...THINGS[place](k, point, who)];
      things.sort((p, q) => p.y - q.y).forEach(o => o.draw());
      FRONT[place](k);
      return list;
    }
    function actor(k, a) {
      const { c, u, b, on, t } = k, { w, look } = a, [x0, y0, x1, y1] = look.box, act = w.dj ? 'dj' : w.act || 'dance';
      const big = sizeOf(w, k.W, k.H, a.depth), s = big / Math.max(x1 - x0, (y1 - y0) * .95), h = (y1 - y0) * s, seed = w.id * 7 % 10 / 10, face = w.id % 2 ? 1 : -1;
      const beat = on ? b + (act === 'dance' ? 0 : seed * .1) : t / 1400 + seed, hop = Math.abs(Math.sin(Math.PI * beat)), sway = Math.sin(Math.PI * beat), force = on && !calm.matches ? 1 : .25;
      let x = a.x, y = a.y, turn = 0, wide = 1, tall = 1 + .012 * Math.sin(t / 700 + seed * 6), lift = 0, shade = 1;
      if (act === 'dance') {
        const style = w.id % 5;
        if (style === 0) { lift = hop * h * .1; tall += (hop - .5) * .07; }
        if (style === 1) { turn = sway * .13; lift = hop * h * .03; }
        if (style === 2) { x += sway * big * .13; turn = sway * .06; tall -= (1 - hop) * .06; }
        if (style === 3) { tall += (.5 - hop) * .13; wide += (hop - .5) * .1; turn = Math.sin(Math.PI * beat / 2) * .07; }
        if (style === 4) { wide = Math.cos(Math.PI * Math.min(1, Math.max(0, (beat % 4 - 3) * 1.3)) * 2) || 1; lift = hop * h * .06; }
        lift *= force; turn *= force; tall = 1 + (tall - 1) * force; wide = on ? wide : 1;
      }
      if (act === 'jump') { lift = hop ** .7 * h * .26 * force; tall = 1 + (hop - .4) * .12 * force; shade = 1 - hop * .35 * force; }
      if (act === 'glow' || act === 'sing') { turn = Math.sin(Math.PI * beat / 2) * .1 * force; lift = hop * h * .03 * force; }
      if (act === 'dj') { y -= (place === 'camp' ? 8 : 15) * u; tall = 1 + (hop - .5) * .05 * force; turn = Math.sin(Math.PI * beat / 2) * .04 * force; }
      if (act === 'talk' || act === 'drink') turn = Math.sin(t / 900 + seed * 6) * .035;
      if (act === 'surf') { x += Math.sin(t / 2600 + seed * 6) * k.W * .13; y -= big * .62 + hop * big * .06 * force; turn = Math.PI / 2 * -face + Math.sin(t / 900) * .1; shade = 0; }
      if (act === 'stars' || act === 'sleep') { turn = -1.35 * face; tall = 1 + .02 * Math.sin(t / (act === 'sleep' ? 1100 : 1700)); }
      if (act === 'sit' || act === 'fire' || act === 'marsh') y -= 9 * u;
      const lying = act === 'stars' || act === 'sleep', flat = lying ? big * .34 : 0;
      a.big = big; a.h = h; a.px = x; a.py = y - lift;
      if (lying) { c.fillStyle = act === 'sleep' ? '#6d4a34' : NEON[w.id % 6] + '90'; c.beginPath(); c.ellipse(x, y + 4 * u, big * .62, big * .17, 0, 0, 7); c.fill(); }
      else if (shade) { c.fillStyle = `rgba(6,4,20,${.42 * shade})`; c.beginPath(); c.ellipse(a.x + (x - a.x) * .8, a.y + 1, (x1 - x0) * s * .42 * (.75 + shade * .25), big * .075, 0, 0, 7); c.fill(); }
      if (act === 'sit') { c.fillStyle = '#b0305e'; c.beginPath(); c.roundRect(x - big * .4, y - big * .06, big * .8, big * .2, 6 * u); c.fill(); c.fillStyle = '#7c2146'; c.fillRect(x - big * .4, y + big * .08, big * .8, big * .06); }
      if (act === 'fire' || act === 'marsh') { c.fillStyle = '#6b4428'; c.beginPath(); c.roundRect(x - big * .42, y - big * .03, big * .84, big * .16, big * .08); c.fill(); c.fillStyle = '#c79a66'; c.beginPath(); c.ellipse(x + big * .38, y + big * .05, big * .045, big * .075, 0, 0, 7); c.fill(); }
      if (w.id === chosen && !k.still) { c.strokeStyle = '#ffe14a'; c.lineWidth = 3; c.setLineDash([7, 5]); c.lineDashOffset = -t / 60; c.beginPath(); c.ellipse(a.x, a.y, big * .5, big * .13, 0, 0, 7); c.stroke(); c.setLineDash([]); }
      c.save();
      c.translate(x, y - lift - flat);
      if (lying || act === 'surf') { c.rotate(turn); c.scale(1, tall); c.translate(0, h * .5); } else { c.rotate(turn); c.scale(wide, tall); }
      const cx = (x0 + x1) / 2, scale = s * 1.5;
      c.drawImage(look.art, -cx * s, -y1 * s, look.art.width * scale, look.art.height * scale);
      // Things they hold are placed from the same points as their clothes.
      const at = ([px, py], ox = 0, oy = 0) => [(px - cx) * s + ox, (py - y1) * s + oy], { neck, hips, eyes, half } = look.fit, P = PokemonClothes.PAD, chest = [(neck[0] + hips[0]) / 2, neck[1] * .6 + hips[1] * .4];
      const side = w.id % 3 ? 1 : -1, hand = at(chest, side * Math.max(half * s * .95, 9 * u), 0), z = Math.max(9 * u, big * .11);
      if (act === 'drink') cup(c, hand[0], hand[1] - Math.max(0, Math.sin(t / 1300 + seed * 9)) * z * .9, z, place === 'camp' ? 0 : w.id);
      if (act === 'sing') { const m = at(eyes, side * half * s * .35, Math.max(16, eyes && look.fit.eyes[2] * 1.2) * s); c.strokeStyle = '#30303c'; c.lineWidth = z * .3; c.lineCap = 'round'; c.beginPath(); c.moveTo(m[0] + side * z * .9, m[1] + z * 1.2); c.lineTo(m[0], m[1]); c.stroke(); c.fillStyle = '#d8dce8'; c.beginPath(); c.arc(m[0], m[1], z * .38, 0, 7); c.fill(); }
      if (act === 'glow') [-1, 1].forEach((d, i) => { const g = at(chest, d * Math.max(half * s * 1.1, 11 * u), -big * .06); stick(c, g[0], g[1], z * 2.2, d * (.5 + Math.sin(Math.PI * beat + i * Math.PI) * .7), NEON[(w.id + i * 2) % 6]); });
      c.restore();
      if (act === 'marsh') { const mid = k.W / 2, d = x < mid ? 1 : -1, sx = x + d * big * .28, sy = y - h * .36, ex = mid - d * 20 * u, ey = k.F + (k.H - k.F) * .5 - 26 * u + Math.sin(t / 800 + seed * 6) * 2 * u; const n = Math.min(1, Math.max(big * .7, 40 * u) / Math.max(1, Math.hypot(ex - sx, ey - sy))), qx = sx + (ex - sx) * n, qy = sy + (ey - sy) * n; c.strokeStyle = '#8a5f3c'; c.lineWidth = 2.4 * u; c.beginPath(); c.moveTo(sx, sy); c.lineTo(qx, qy); c.stroke(); c.fillStyle = '#fff6e6'; c.beginPath(); c.roundRect(qx - 5 * u, qy - 5 * u, 10 * u, 9 * u, 3 * u); c.fill(); c.fillStyle = 'rgba(190,120,50,.55)'; c.fillRect(qx - 4 * u, qy + 1 * u, 8 * u, 3 * u); }
      if (act === 'fish') { const d = x < k.W / 2 ? 1 : -1, sx = x + d * big * .25, sy = y - h * .4, ex = sx + d * big * .62, ey = sy - big * .5, bob = k.F + 14 * u + Math.sin(t / 700 + seed * 5) * 2 * u; c.strokeStyle = '#a57a48'; c.lineWidth = 2.4 * u; c.beginPath(); c.moveTo(sx, sy); c.quadraticCurveTo(sx + d * big * .3, sy - big * .3, ex, ey); c.stroke(); c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = 1; c.beginPath(); c.moveTo(ex, ey); c.lineTo(ex + d * 4 * u, bob); c.stroke(); c.fillStyle = '#e04848'; c.beginPath(); c.arc(ex + d * 4 * u, bob, 3.4 * u, 0, 7); c.fill(); }
      if (act === 'sleep') { c.fillStyle = '#c94f4f'; c.beginPath(); c.roundRect(face > 0 ? x - big * .08 : x - big * .6, y - big * .3, big * .68, big * .36, big * .15); c.fill(); c.fillStyle = 'rgba(255,255,255,.75)'; c.fillRect(face > 0 ? x - big * .08 : x + big * .02, y - big * .3, big * .06, big * .36); c.font = `${big * .16}px DotGothic16, monospace`; [0, 1].forEach(i => { const p = (t / 2400 + i / 2) % 1; c.globalAlpha = Math.sin(p * Math.PI); c.fillText('z', x - face * big * (.42 + p * .1), y - big * (.4 + p * .4)); }); c.globalAlpha = 1; }
      if (act === 'stars' && !calm.matches) { const p = (t / 5200 + seed) % 1; if (p < .16) { const q = p / .16, sx = k.W * (.15 + seed * .5) + q * 120 * u, sy = k.F * (.12 + seed * .25) + q * 46 * u, g = c.createLinearGradient(sx - 46 * u, sy - 18 * u, sx, sy); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(255,255,255,.95)'); c.strokeStyle = g; c.lineWidth = 2 * u; c.beginPath(); c.moveTo(sx - 46 * u, sy - 18 * u); c.lineTo(sx, sy); c.stroke(); } }
      if (act === 'talk') { const p = (t / 2600 + seed) % 1; if (p < .62) { const bx = x + side * big * .3, by = y - h - 12 * u, q = 13 * u * Math.min(1, p * 9); c.fillStyle = '#fff'; c.beginPath(); c.roundRect(bx - q * 1.5, by - q, q * 3, q * 1.7, q * .7); c.fill(); c.beginPath(); c.moveTo(bx - side * q * .3, by + q * .6); c.lineTo(bx - side * q, by + q * 1.4); c.lineTo(bx - side * q * .95, by + q * .5); c.fill(); c.fillStyle = '#30303c'; [-.75, 0, .75].forEach((d, i) => { c.beginPath(); c.arc(bx + d * q, by - q * .12 - Math.max(0, Math.sin(t / 160 - i)) * q * .2, q * .2, 0, 7); c.fill(); }); } }
      if (act === 'sing' && on) note(c, x - side * big * .3, y - h * .9 - (t / 26 + seed * 40) % (46 * u), z * .8, NEON[w.id % 6], 1 - (t / 26 + seed * 40) % (46 * u) / (46 * u));
    }
    const cup = (c, x, y, z, n) => {
      if (!n) { c.fillStyle = '#e8e4da'; c.beginPath(); c.roundRect(x - z * .5, y - z * .5, z, z * 1.05, z * .15); c.fill(); c.strokeStyle = '#e8e4da'; c.lineWidth = z * .16; c.beginPath(); c.arc(x + z * .58, y, z * .28, -1.4, 1.4); c.stroke(); c.fillStyle = '#3f74cc'; c.fillRect(x - z * .5, y - z * .12, z, z * .16); return; }
      const color = NEON[n % 6];
      c.strokeStyle = '#fff'; c.lineWidth = z * .12; c.beginPath(); c.moveTo(x, y); c.lineTo(x + z * .5, y - z * 1.05); c.stroke();
      c.fillStyle = 'rgba(255,255,255,.45)'; c.beginPath(); c.moveTo(x - z * .5, y - z * .7); c.lineTo(x + z * .5, y - z * .7); c.lineTo(x + z * .34, y + z * .6); c.lineTo(x - z * .34, y + z * .6); c.fill();
      c.fillStyle = color; c.beginPath(); c.moveTo(x - z * .43, y - z * .3); c.lineTo(x + z * .43, y - z * .3); c.lineTo(x + z * .32, y + z * .54); c.lineTo(x - z * .32, y + z * .54); c.fill();
    };
    const stick = (c, x, y, len, turn, color) => { c.save(); c.translate(x, y); c.rotate(turn); c.lineCap = 'round'; c.strokeStyle = color + '55'; c.lineWidth = len * .42; c.beginPath(); c.moveTo(0, -len * .15); c.lineTo(0, -len); c.stroke(); c.strokeStyle = color; c.lineWidth = len * .17; c.stroke(); c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = len * .06; c.stroke(); c.restore(); };
    const note = (c, x, y, z, color, a) => { c.globalAlpha = Math.max(0, a); c.fillStyle = color; c.beginPath(); c.ellipse(x, y, z * .4, z * .3, -.4, 0, 7); c.fill(); c.fillRect(x + z * .28, y - z * 1.2, z * .13, z * 1.2); c.fillRect(x + z * .28, y - z * 1.2, z * .5, z * .2); c.globalAlpha = 1; };

    /* The booth, the fire and the rest: drawn among the Pokemon, by how near they are. */
    const booth = (k, y, wide, tall, face, edge) => ({ y: y + 6 * k.u, draw() {
      const { c, u, t, on } = k, x = k.W / 2, w = wide * u, h = tall * u, top = y - h * .62;
      c.fillStyle = face; c.beginPath(); c.roundRect(x - w / 2, top, w, h, 5 * u); c.fill();
      c.fillStyle = edge; c.fillRect(x - w / 2, top, w, 5 * u);
      for (let i = 0; i < 9; i++) { const v = on ? .25 + .75 * Math.abs(Math.sin(k.b * Math.PI + i * 1.7)) : .2; c.fillStyle = NEON[i % 6]; c.globalAlpha = .85; c.fillRect(x - w * .4 + i * w * .092, top + h * .86 - v * h * .55, w * .055, v * h * .55); }
      c.globalAlpha = 1;
      decks(c, x, top - 1 * u, w * .8, u, t, on);
    } });
    const decks = (c, x, y, w, u, t, on) => { c.fillStyle = '#d4d8e4'; c.beginPath(); c.roundRect(x - w / 2, y - 7 * u, w, 9 * u, 2 * u); c.fill(); [-1, 1].forEach(d => { c.fillStyle = '#15121f'; c.beginPath(); c.ellipse(x + d * w * .3, y - 7 * u, w * .16, 5 * u, 0, 0, 7); c.fill(); c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 1.2 * u; const a = on ? t / 300 * d : 0; c.beginPath(); c.moveTo(x + d * w * .3, y - 7 * u); c.lineTo(x + d * w * .3 + Math.cos(a) * w * .15, y - 7 * u + Math.sin(a) * 4.5 * u); c.stroke(); }); };
    const THINGS = {
      club: (k, point, who) => [booth(k, point([50, 2], k.W, k.H)[1], 150, 62, '#231745', '#ff4fa0'), { y: point([88, 30], k.W, k.H)[1], draw() { const { c, u, W } = k, y = point([88, 30], W, k.H)[1], x = W * .76; c.fillStyle = '#4a2a1c'; c.beginPath(); c.roundRect(x, y - 52 * u, W, 56 * u, 4 * u); c.fill(); c.fillStyle = '#8a5432'; c.fillRect(x - 5 * u, y - 58 * u, W, 9 * u); c.fillStyle = 'rgba(255,120,200,.5)'; c.fillRect(x, y - 46 * u, W, 2.5 * u); } }],
      rave: k => [booth(k, k.F + 2 * k.u, 190, 66, '#150b34', '#48d8ff')],
      camp: (k, point, who) => {
        const { c, u, W, H, t } = k, [fx, fy] = [W / 2, k.F + (H - k.F) * .5], list = [{ y: fy, draw() {
          c.save(); c.globalCompositeOperation = 'lighter'; const g = c.createRadialGradient(fx, fy, 0, fx, fy, 170 * u); g.addColorStop(0, `rgba(255,150,50,${.42 + .06 * Math.sin(t / 90)})`); g.addColorStop(1, 'rgba(255,120,30,0)'); c.fillStyle = g; c.beginPath(); c.ellipse(fx, fy, 170 * u, 80 * u, 0, 0, 7); c.fill(); c.restore();
          for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283; c.fillStyle = i % 2 ? '#7d7f8c' : '#666877'; c.beginPath(); c.ellipse(fx + Math.cos(a) * 30 * u, fy + Math.sin(a) * 10 * u, 8 * u, 6 * u, 0, 0, 7); c.fill(); }
          c.strokeStyle = '#5a3620'; c.lineWidth = 8 * u; c.lineCap = 'round'; [[-20, 3, 14, -7], [20, 3, -14, -7]].forEach(l => { c.beginPath(); c.moveTo(fx + l[0] * u, fy + l[1] * u); c.lineTo(fx + l[2] * u, fy + l[3] * u); c.stroke(); });
          [['#e8501e', 25, 62], ['#ff9a2a', 17, 46], ['#ffe07a', 9, 27]].forEach(([color, w, h], i) => { c.fillStyle = color; c.beginPath(); c.moveTo(fx - w * u, fy - 3 * u); for (let j = 0; j <= 4; j++) { const p = j / 4, x = fx + (p * 2 - 1) * w * u, tip = (1 - Math.abs(p * 2 - 1) * .75) * h * (1 + .18 * Math.sin(t / (90 + i * 23) + j * 2.1 + i)); c.quadraticCurveTo(x - w * .22 * u, fy - tip * .5 * u, x + Math.sin(t / 130 + j) * 3 * u, fy - tip * u); c.quadraticCurveTo(x + w * .15 * u, fy - tip * .4 * u, x + w * .25 * u, fy - 5 * u); } c.lineTo(fx + w * u, fy - 3 * u); c.fill(); });
          for (let i = 0; i < 10; i++) { const p = (t / 2300 + i / 10) % 1; c.fillStyle = `rgba(255,190,90,${1 - p})`; c.fillRect(fx + Math.sin(i * 7 + p * 5) * 26 * u, fy - 30 * u - p * 150 * u, 2.4 * u, 2.4 * u); }
        } }];
        if (who.some(w => w.dj)) { const y = point([84, 6], W, H)[1]; list.push({ y: y + 4 * u, draw() { const x = point([84, 6], W, H)[0], w = 96 * u; c.strokeStyle = '#5a3a22'; c.lineWidth = 5 * u; [-1, 1].forEach(d => { c.beginPath(); c.moveTo(x + d * w * .4, y - 26 * u); c.lineTo(x + d * w * .46, y + 14 * u); c.stroke(); }); c.fillStyle = '#9a6a3e'; c.fillRect(x - w / 2, y - 32 * u, w, 8 * u); decks(c, x, y - 34 * u, w * .85, u, t, k.on); } }); }
        return list;
      }
    };
    const beam = (c, x, y, to, wide, len, color, a) => { c.save(); c.translate(x, y); c.rotate(to); const g = c.createLinearGradient(0, 0, 0, len); g.addColorStop(0, color); g.addColorStop(1, 'rgba(0,0,0,0)'); c.globalAlpha = a; c.fillStyle = g; c.beginPath(); c.moveTo(-2, 0); c.lineTo(2, 0); c.lineTo(wide, len); c.lineTo(-wide, len); c.fill(); c.restore(); };
    const step = k => k.on ? Math.floor(k.b) : 0, drift = k => calm.matches ? 0 : k.on ? k.b * Math.PI / 4 : k.t / 4000;
    const BEHIND = {
      club(k) {
        const { c, W, H, F, u } = k, rows = 6, cols = 8;
        // The floor lights up in squares.
        for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
          const at = p => F + (H - F) * (.1 + .9 * (p / rows) ** 1.5), y0 = at(y), y1 = at(y + 1), wide = p => W * (.42 + .5 * ((p - F) / (H - F))), n = (x * 5 + y * 3 + step(k)) % 7;
          c.fillStyle = NEON[(x + y + step(k)) % 6]; c.globalAlpha = n < 3 ? .2 + .2 * k.pulse : .07;
          c.beginPath(); c.moveTo(W / 2 + (x / cols * 2 - 1) * wide(y0), y0); c.lineTo(W / 2 + ((x + 1) / cols * 2 - 1) * wide(y0) - 2, y0); c.lineTo(W / 2 + ((x + 1) / cols * 2 - 1) * wide(y1) - 2, y1 - 2); c.lineTo(W / 2 + (x / cols * 2 - 1) * wide(y1), y1 - 2); c.fill();
        }
        c.globalAlpha = 1;
        // The mirror ball and its dots on the walls.
        const bx = W / 2, by = 44 * u, s = 27 * u;
        c.strokeStyle = '#8d86a8'; c.lineWidth = 1.5 * u; c.beginPath(); c.moveTo(bx, 0); c.lineTo(bx, by - s); c.stroke();
        for (let i = 0; i < 46; i++) { const a = i * 2.4 + drift(k) * .4, d = (.2 + (i * .618 % 1) * .85) * W * .6, x = bx + Math.cos(a) * d, y = by + Math.abs(Math.sin(a * 1.3)) * F * .85; c.fillStyle = `rgba(255,240,255,${.12 + .22 * (i % 3) / 2})`; c.beginPath(); c.ellipse(x, y, 3.4 * u, 2.2 * u, 0, 0, 7); c.fill(); }
        c.save(); c.beginPath(); c.arc(bx, by, s, 0, 7); c.clip(); c.fillStyle = '#77809c'; c.fillRect(bx - s, by - s, s * 2, s * 2);
        for (let y = -4; y < 5; y++) for (let x = -5; x < 6; x++) { const v = Math.sin(x * 1.7 + y * 2.3 + drift(k) * 2); c.fillStyle = v > .5 ? '#fff' : v > -.1 ? '#b9c2dc' : NEON[(x + y + 12 + step(k)) % 6] + '80'; c.fillRect(bx + x * s * .2 * Math.cos(y / 5) - s * .09, by + y * s * .21 - s * .09, s * .17, s * .17); }
        c.restore();
      },
      rave(k) {
        const { c, W, F, u } = k, half = 160 * u, top = F - 244 * u, high = 176 * u, n = 16, m = 11, p = drift(k) * 4, kind = Math.floor((k.on ? k.b : 0) / 16) % 3;
        c.fillStyle = '#080418'; c.fillRect(W / 2 - half, top, half * 2, high);
        for (let y = 0; y < m; y++) for (let x = 0; x < n; x++) {
          const dx = x - n / 2 + .5, dy = y - m / 2 + .5, v = kind === 0 ? Math.sin(Math.hypot(dx, dy * 1.3) * 1.1 - p) : kind === 1 ? Math.sin(dx * .7 + p) + Math.cos(dy + p * .6) - .5 : (m - y) / m < .25 + .7 * Math.abs(Math.sin(x * 1.3 + p)) ? .8 : -1;
          if (v < -.2) continue;
          c.fillStyle = NEON[Math.abs(Math.floor(x / 3 + y / 3 + step(k) / 4)) % 6]; c.globalAlpha = Math.min(1, .25 + v * .6);
          c.fillRect(W / 2 - half + x * half * 2 / n + 1, top + y * high / m + 1, half * 2 / n - 2, high / m - 2);
        }
        c.globalAlpha = 1;
        // The rest of the crowd.
        for (let r = 0; r < 2; r++) for (let i = 0; i < 26; i++) { const x = (i + (r ? .5 : 0)) / 25 * W, y = F + (10 + r * 15) * u - Math.abs(Math.sin(Math.PI * (k.on ? k.b : 0) + i)) * 4 * u; c.fillStyle = r ? '#1a0d3c' : '#241250'; c.beginPath(); c.arc(x, y, 8 * u, 0, 7); c.fill(); c.fillRect(x - 9 * u, y + 5 * u, 18 * u, 26 * u); if ((i * 7 + r) % 5 === 0) { c.fillRect(x + 5 * u, y - 20 * u, 4 * u, 24 * u); } }
      },
      camp(k) {
        const { c, W, F, u, t } = k;
        for (let i = 0; i < 12; i++) { const a = .5 + .5 * Math.sin(t / 700 + i * 2.1); c.fillStyle = `rgba(255,255,240,${a * .8})`; c.fillRect(i * 83 % 100 / 100 * W, i * 47 % 60 / 100 * F, 2 * u, 2 * u); }
        if (who.some(w => w.dj)) for (let i = 0; i <= 12; i++) { const p = i / 12, x = W * (.55 + .5 * p), y = F - 96 * u + Math.sin(p * Math.PI) * 26 * u; if (!i) { c.strokeStyle = '#1a2040'; c.lineWidth = 1.6 * u; c.beginPath(); c.moveTo(W * .55, F - 96 * u); c.quadraticCurveTo(W * .8, F - 44 * u, W * 1.05, F - 96 * u); c.stroke(); } c.fillStyle = NEON[(i + step(k)) % 6]; c.beginPath(); c.arc(x, y + 5 * u, 4.4 * u, 0, 7); c.fill(); c.globalAlpha = .25; c.beginPath(); c.arc(x, y + 5 * u, 10 * u, 0, 7); c.fill(); c.globalAlpha = 1; }
      }
    };
    const FRONT = {
      club(k) {
        const { c, W, H, u } = k;
        c.save(); c.globalCompositeOperation = 'screen';
        [[.12, 1], [.34, -1], [.66, 1], [.88, -1]].forEach(([x, d], i) => beam(c, W * x, -4, Math.sin(drift(k) + i * 1.4) * .5 * d, 58 * u, H * .95, NEON[(i + (step(k) >> 2)) % 6], .3 + .14 * k.pulse));
        c.restore();
      },
      rave(k) {
        const { c, W, H, F, u } = k, y = F - 250 * u;
        c.save(); c.globalCompositeOperation = 'screen';
        for (let i = 0; i < 6; i++) beam(c, W / 2 + (i - 2.5) * 62 * u, y, Math.sin(drift(k) * 1.2 + i) * .7, 40 * u, H * .9, NEON[(i + (step(k) >> 3)) % 6], .3 + .16 * k.pulse);
        c.lineWidth = 1.6 * u;
        for (let i = 0; i < 9; i++) { const s = i % 2 ? 1 : -1, a = Math.sin(drift(k) * .9 + i * .8) * .9 + s * .35; c.strokeStyle = i % 3 ? '#5dff9a' : '#ff5ac8'; c.globalAlpha = k.on ? .5 : .2; c.beginPath(); c.moveTo(W / 2 + s * 168 * u, F - 60 * u); c.lineTo(W / 2 + s * 168 * u - Math.sin(a) * H, F - 60 * u - Math.cos(a) * H * .8 * (i % 4 ? 1 : -.7)); c.stroke(); }
        c.restore();
      },
      camp(k) {
        const { c, W, H, u, t } = k;
        for (let i = 0; i < 9; i++) { const x = (Math.sin(t / 5200 + i * 1.9) * .5 + .5) * W, y = k.F + (Math.sin(t / 3900 + i * 2.7) * .4 + .45) * (H - k.F), a = Math.max(0, Math.sin(t / 900 + i * 1.3)); c.fillStyle = `rgba(210,255,120,${a * .25})`; c.beginPath(); c.arc(x, y, 7 * u, 0, 7); c.fill(); c.fillStyle = `rgba(235,255,170,${a})`; c.beginPath(); c.arc(x, y, 1.8 * u, 0, 7); c.fill(); }
      }
    };

    let shown = [];
    const time = now => { const b = band.beat(); return [b === null ? now / 1400 : b, b !== null]; };
    function draw(now) {
      if (!back) return;
      const [b, on] = time(now), ratio = el.width / W;
      c.setTransform(ratio, 0, 0, ratio, 0, 0);
      c.imageSmoothingQuality = 'medium';
      shown = render(c, W, H, b, on, now, back);
    }
    function loop(now) {
      frame = live ? requestAnimationFrame(loop) : 0;
      if (now - last < (calm.matches ? 90 : 15)) return;
      last = now;
      draw(now);
    }

    /* A tap chooses someone. Dragging moves them. */
    let grab = null;
    const find = (x, y) => shown.filter(a => a.look && Math.abs(x - a.px) < a.big * .42 && y < a.py + a.big * .12 && y > a.py - Math.max(a.h, a.big * .5)).sort((a, b) => b.py - a.py)[0];
    const local = e => { const r = el.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    el.addEventListener('pointerdown', e => { const [x, y] = local(e), a = find(x, y); grab = { x, y, a, id: e.pointerId, moved: false }; if (a) el.setPointerCapture(e.pointerId); });
    el.addEventListener('pointermove', e => {
      if (!grab?.a || e.pointerId !== grab.id) return;
      const [x, y] = local(e);
      if (!grab.moved && Math.hypot(x - grab.x, y - grab.y) < 9) return;
      grab.moved = true;
      const f = floorTop(H), w = grab.a.w;
      w.spot = [Math.max(4, Math.min(96, Math.round((grab.a.x + x - grab.x) / W * 100))), Math.max(0, Math.min(100, Math.round(((grab.a.y + y - grab.y - f) / (H - f) - .06) / .88 * 100)))];
      spots = places();
    });
    const end = e => { if (!grab || e.pointerId !== grab.id) return; const g = grab; grab = null; if (g.moved) moved(g.a.w); else if (e.type === 'pointerup') tap(g.a?.w || null); };
    el.addEventListener('pointerup', end);
    el.addEventListener('pointercancel', end);

    return {
      size,
      async show(where, list) {
        const changed = where !== place || !back;
        place = where;
        who = list;
        spots = places();
        if (changed) size();
        await Promise.all(list.map(async w => { const look = await dress(w).catch(() => null); if (look) looks.set(w.id, look); }));
        if (!live) draw(performance.now());
      },
      choose(id) { chosen = id; },
      run(on) { live = on; if (on && !frame) frame = requestAnimationFrame(loop); },
      // The scene as a picture to keep.
      picture(w = 1080, h = 1350) {
        const out = canvas(w, h), o = out.getContext('2d'), was = chosen;
        chosen = 0;
        const [b, on] = time(performance.now());
        render(o, w, h, b, on, performance.now(), paintBack(w, h, 1));
        chosen = was;
        return out;
      }
    };
  }
  // A small still of a place, for its button.
  function still(el, place) {
    const c = el.getContext('2d'), k = PokemonScenes.kit(c, el.width, el.height, 41);
    k.u = Math.min(el.width, el.height * .82) / 400;
    PAINT[place](k);
  }
  return { PLACES, ACTS, stage, still, dress };
})();
