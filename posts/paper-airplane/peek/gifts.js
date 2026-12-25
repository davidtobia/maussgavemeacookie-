// The three real presents, for peek.js.
// name: the title once it is open. note: a line under it, if there is one. pass: the scrambled password, see code() in peek.js. build(g): the model, about 6 wide and 5.4 tall around the middle. flash: a camera flash as it opens
(() => {
const T = THREE, M = MODELS, PI = Math.PI, SERIF = 'Didot, "Bodoni 72", "Playfair Display", Georgia, serif';
const shiny = (color, rough = .28, map) => new T.MeshStandardMaterial({ color, roughness: rough, map: map || null });
const face = (g, w, h, map, x, y, z) => { const o = M.put(g, new T.PlaneGeometry(w, h), new T.MeshStandardMaterial({ map, transparent: true, roughness: .5 }), x, y, z); o.castShadow = false; return o; };
const stripes = (n, a, b) => M.tex(512, 512, (c, w, h) => { c.fillStyle = a; c.fillRect(0, 0, w, h); c.fillStyle = b; for (let i = 0; i < n; i++) c.fillRect(i * w / n, 0, w / n / 2, h); });
const flat = (geo, w, h) => { const p = geo.attributes.position, u = geo.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, p.getX(i) / w + .5, p.getY(i) / h + .5); return geo; };
const tube = (g, pts, r, m) => M.put(g, new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p => new T.Vector3(...p))), 48, r, 10), m);

// A striped shopping bag full of tissue paper, and a round box with a satin bow
function bag(g) {
  const pink = '#ff9cc0', deep = '#f0578f', b = M.group(g, -.75, -.5, 0, .12);
  M.put(b, flat(M.rounded(3.700, 3.900, 1.400, .07), 3.700, 3.900), shiny('#ffffff', .4, stripes(9, '#ffd9e6', pink)));
  M.box(b, 3.560, .06, 1.260, '#ffeef4', 0, 1.950, 0, .02);
  let s = 5; const R = () => (s = s * 16807 % 2147483647) / 2147483647; // tissue paper
  for (let i = 0; i < 15; i++) { const o = M.put(b, new T.ConeGeometry(.36 + R() * .25, 1.050 + R() * .55, 5), M.mat(['#ffffff', '#ffe3ee', '#ffc6da'][i % 3], .95), -1.450 + i * .207, 2.420 + R() * .2, (i % 3 - 1) * .2); o.rotation.set((R() - .5) * .3, R() * 3, (R() - .5) * .6); }
  for (const z of [.6, -.6]) tube(b, [[-.95, 1.850, z], [-.85, 2.950, z], [0, 3.350, z], [.85, 2.950, z], [.95, 1.850, z]], .055, M.mat(deep, .35));
  face(b, 3.100, 1.600, M.tex(768, 396, (c, w, h) => { c.fillStyle = '#fff7fa'; c.beginPath(); c.roundRect(8, 8, w - 16, h - 16, 44); c.fill(); c.strokeStyle = deep; c.lineWidth = 7; c.beginPath(); c.roundRect(26, 26, w - 52, h - 52, 32); c.stroke(); c.fillStyle = '#d62f72'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `600 116px ${SERIF}`; c.fillText('Victoria’s', w / 2, h * .34, w - 100); c.fillText('Secret', w / 2, h * .68, w - 100); }), 0, -.1, .712);
  const r = M.group(g, 1.950, -1.620, .95); const side = stripes(14, '#d62f72', '#f0578f'); M.put(r, new T.CylinderGeometry(1, 1, 1.250, 40), shiny('#ffffff', .35, side)); M.cyl(r, 1.080, 1.080, .36, M.mat('#fff3f3', .35), 0, .7, 0);
  for (const k of [-1, 1]) { const l = M.ball(r, .42, '#ff8fb8', k * .42, 1.180, .1); l.scale.set(1, .62, .55); l.rotation.z = k * .4; const t = M.box(r, .2, .8, .08, '#ff8fb8', k * .24, .62, 1.120, .03); t.rotation.z = k * .28; } M.ball(r, .19, '#ff8fb8', 0, 1.080, .3);
}

// A compact camera on a pink wrist strap
function camera(g) {
  const b = M.group(g, 0, -.2, 0), S = shiny('#eceaf2', .22), D = shiny('#2b2333', .25), P = M.mat('#ec4c86', .35);
  M.put(b, M.rounded(5.200, 3.200, 1.250, .3), S); M.box(b, 5.240, .9, 1.270, P, 0, -.12, 0, .2); M.box(b, 1.050, 2.500, .3, '#dedbe8', -1.950, 0, .58, .14);
  M.box(b, 1.700, .32, .9, '#dedbe8', .35, 1.680, 0, .12); const shutter = M.cyl(b, .42, .46, .26, '#c9c5d6', -1.650, 1.700, 0); M.cyl(b, .3, .3, .2, P, -1.650, 1.850, 0); M.cyl(b, .3, .3, .22, D, 1.950, 1.660, 0); shutter.castShadow = false;
  const ring = (r, h, m, z) => { const o = M.put(b, new T.CylinderGeometry(r, r, h, 48), m, .45, -.12, z); o.rotation.x = PI / 2; return o; };
  ring(1.420, .3, shiny('#cfcbdc', .2), .72); ring(1.260, .5, S, .92); ring(1.080, .7, D, 1.020); ring(.86, .74, shiny('#4a3f5c', .15), 1.040);
  face(b, 1.560, 1.560, M.tex(256, 256, (c, w) => { c.beginPath(); c.arc(128, 128, 126, 0, 7); c.clip(); const q = c.createRadialGradient(110, 100, 10, 128, 128, 128); q.addColorStop(0, '#8f7bff'); q.addColorStop(.45, '#39307a'); q.addColorStop(1, '#120d24'); c.fillStyle = q; c.fillRect(0, 0, w, w); c.strokeStyle = '#ffffff33'; c.lineWidth = 6; for (const r of [54, 88]) { c.beginPath(); c.arc(128, 128, r, 0, 7); c.stroke(); } c.fillStyle = '#ffffffdd'; c.beginPath(); c.ellipse(88, 78, 28, 18, -.7, 0, 7); c.fill(); c.fillStyle = '#ffffff77'; c.beginPath(); c.arc(166, 172, 10, 0, 7); c.fill(); }), .45, -.12, 1.430);
  M.box(b, 1.050, .56, .12, M.glow('#fff6d8', .55), 1.750, 1.060, .62, .08); M.ball(b, .1, M.glow('#ff5c5c', 1.200), .85, 1.300, .62); M.box(b, .56, .36, .1, D, -.65, 1.120, .62, .08);
  tube(b, [[-2.600, .9, 0], [-3.050, .3, .2], [-3.050, -1.200, .4], [-2.300, -2.350, .7], [-1.300, -2.150, .9], [-1.700, -1.500, .85], [-2.700, -1.350, .5], [-2.950, -.1, .1], [-2.600, .75, 0]], .075, P);
}

// An open pack, a fan of cards and a ball
function cards(g) {
  const pic = (c, w, h, sky, land, draw) => { const q = c.createLinearGradient(0, 40, 0, h * .55); q.addColorStop(0, sky); q.addColorStop(1, '#ffffff'); c.fillStyle = q; c.fillRect(26, 56, w - 52, 150); c.fillStyle = land; c.beginPath(); c.ellipse(w / 2, 214, 130, 40, 0, PI, 0); c.fill(); c.save(); c.translate(w / 2, 138); draw(c); c.restore(); };
  const KIND = [
    ['#7cc9f0', '#4aa3e0', c => { c.fillStyle = '#2f86d6'; c.fill(new Path2D('M0-58C28-20 40 0 40 20a40 40 0 0 1-80 0C-40 0-28-20 0-58z')); c.fillStyle = '#ffffff99'; c.beginPath(); c.ellipse(-15, 20, 8, 16, .4, 0, 7); c.fill(); }],
    ['#ffb26b', '#e8703a', c => { c.fillStyle = '#e8402a'; c.fill(new Path2D('M4-62C10-30 44-18 40 18a40 40 0 0 1-80 4C-42 0-26-8-22-28-10-24-6-14-4-10 4-26 2-44 4-62z')); c.fillStyle = '#ffd34d'; c.fill(new Path2D('M2-12C8 6 24 12 20 32a20 20 0 0 1-40 0C-20 18-4 10 2-12z')); }],
    ['#ffe78a', '#f0b429', c => { c.fillStyle = '#ffc61a'; c.strokeStyle = '#a8660c'; c.lineWidth = 5; c.lineJoin = 'round'; const p = new Path2D('M14-62L-34 8H-4L-16 60 36-14H6z'); c.fill(p); c.stroke(p); }],
    ['#a8e6b0', '#45b06a', c => { c.fillStyle = '#2e9a55'; c.fill(new Path2D('M-46 40C-52-20-10-56 48-54 52 4 20 46-28 38z')); c.strokeStyle = '#d6f5d0'; c.lineWidth = 6; c.lineCap = 'round'; c.stroke(new Path2D('M-46 52L26-32')); }],
    ['#ffc2e0', '#e87bb0', c => { c.fillStyle = '#d62f72'; c.fill(new Path2D('M0-54l16 34 38 5-28 26 7 37L0 30l-33 18 7-37-28-26 38-5z')); }]];
  const front = i => M.tex(280, 392, (c, w, h) => { const [sky, land, draw] = KIND[i]; c.fillStyle = '#ffd84a'; c.beginPath(); c.roundRect(0, 0, w, h, 20); c.fill(); c.fillStyle = sky; c.beginPath(); c.roundRect(15, 15, w - 30, h - 30, 10); c.fill(); pic(c, w, h, sky, land, draw); c.strokeStyle = '#d9a520'; c.lineWidth = 6; c.strokeRect(26, 56, w - 52, 150); c.fillStyle = '#ffffffaa'; c.fillRect(26, 226, w - 52, 128); c.fillStyle = land; c.beginPath(); c.arc(50, 36, 13, 0, 7); c.fill(); c.fillStyle = '#59203f55'; for (const [x, y, l] of [[74, 30, 110], [44, 250, 150], [44, 274, 190], [44, 312, 130], [44, 334, 170]]) c.fillRect(x, y, l, 10); });
  const fan = M.group(g, .2, -1.900, 0); for (let i = 0; i < 5; i++) { const h = M.group(fan, 0, 0, i * .09 - .1); h.rotation.z = -(i - 2) * .27 - .08; M.box(h, 1.960, 2.740, .05, '#fff3f3', 0, 2.700, 0, .02); face(h, 1.960, 2.740, front(i), 0, 2.700, .032); }
  const pack = M.group(g, -1.350, -.95, .95, .16); pack.rotation.z = .1; const W = 2.150, H = 3.100;
  const foil = M.tex(430, 620, (c, w, h) => { const q = c.createLinearGradient(0, 0, w, h); q.addColorStop(0, '#ff7eb0'); q.addColorStop(.5, '#a05cf0'); q.addColorStop(1, '#3f7be8'); c.fillStyle = q; c.fillRect(0, 0, w, h); c.fillStyle = '#ffffff30'; for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(i * 120 - 160, 0); c.lineTo(i * 120 - 120, 0); c.lineTo(i * 120 - 320, h); c.lineTo(i * 120 - 360, h); c.fill(); } c.fillStyle = '#e9e4f5'; c.fillRect(0, 0, w, 44); c.fillRect(0, h - 44, w, 44); c.strokeStyle = '#b9b0d0'; c.lineWidth = 3; for (let x = 6; x < w; x += 12) { c.beginPath(); c.moveTo(x, 4); c.lineTo(x, 40); c.moveTo(x, h - 40); c.lineTo(x, h - 4); c.stroke(); }
    c.save(); c.translate(w / 2, 385); for (const [a, b, col] of [[PI, 0, '#e8323f'], [0, PI, '#ffffff']]) { c.fillStyle = col; c.beginPath(); c.arc(0, 0, 122, a, b); c.fill(); } c.strokeStyle = c.fillStyle = '#33263b'; c.lineWidth = 15; c.beginPath(); c.arc(0, 0, 122, 0, 7); c.moveTo(-122, 0); c.lineTo(122, 0); c.stroke(); c.beginPath(); c.arc(0, 0, 40, 0, 7); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(0, 0, 23, 0, 7); c.fill(); c.restore();
    c.font = '600 96px Fredoka, system-ui, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = 22; c.strokeStyle = '#2b4fa8'; c.strokeText('Pokémon', w / 2, 150, w - 50); c.fillStyle = '#ffd84a'; c.fillText('Pokémon', w / 2, 150, w - 50); });
  M.put(pack, flat(M.rounded(W, H, .34, .12), W, H), shiny('#ffffff', .25, foil));
  M.monsterBall(g, 1.850, -1.900, 1.100, .72).rotation.set(.15, .25, -.2);
}
window.PEEK_GIFTS = [{ name: 'Victoria’s Secret', note: 'Based on inspo pic, makeup bag, earmuffs, and one or two surprises', pass: 2819584419, build: bag }, { name: 'A camera.... plus something more?', pass: 3908295186, build: camera, flash: true }, { name: 'Pokemon extravaganza', pass: 1916543593, build: cards }];
})();
