// Everything you can see, built from simple rounded shapes. Each maker returns a group.
(() => {
const T = THREE, M = window.MODELS = {}, TAU = Math.PI * 2;
const mats = {};
const mat = M.mat = (color, rough = .6) => mats[color + rough] ||= new T.MeshStandardMaterial({ color, roughness: rough });
const glow = M.glow = (color, k = 1) => new T.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: k });
const put = M.put = (parent, geo, m, x = 0, y = 0, z = 0) => {
  const o = new T.Mesh(geo, typeof m === 'string' ? mat(m) : m);
  o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; parent.add(o); return o;
};
const group = M.group = (parent, x = 0, y = 0, z = 0, ry = 0) => { const g = new T.Group(); g.position.set(x, y, z); g.rotation.y = ry; parent.add(g); return g; };

// A box with rounded edges
const rounded = M.rounded = (w, h, d, r = .08) => {
  r = Math.min(r, w / 2.01, h / 2.01, d / 2.01);
  const g = new T.BoxGeometry(w, h, d, 8, 8, 8), p = g.attributes.position, n = g.attributes.normal, v = new T.Vector3(), q = new T.Vector3();
  const snap = (a, s) => { const i = s / 2 - r; return [-s / 2, -s / 2 + r * .3, -i - r * .3, -i, 0, i, i + r * .3, s / 2 - r * .3, s / 2][Math.round((a / s + .5) * 8)]; };
  const c = (a, s) => T.MathUtils.clamp(a, -s / 2 + r, s / 2 - r);
  for (let i = 0; i < p.count; i++) {
    v.set(snap(p.getX(i), w), snap(p.getY(i), h), snap(p.getZ(i), d)); q.set(c(v.x, w), c(v.y, h), c(v.z, d)); v.sub(q);
    if (v.lengthSq() > 1e-9) v.normalize();
    n.setXYZ(i, v.x, v.y, v.z); v.multiplyScalar(r).add(q); p.setXYZ(i, v.x, v.y, v.z);
  }
  return g;
};
const box = M.box = (g, w, h, d, m, x, y, z, r) => put(g, rounded(w, h, d, r), m, x, y, z);
const cyl = M.cyl = (g, a, b, h, m, x, y, z) => put(g, new T.CylinderGeometry(a, b, h, 28), m, x, y, z);
const ball = M.ball = (g, r, m, x, y, z) => put(g, new T.SphereGeometry(r, 24, 16), m, x, y, z);
const cone = (g, r, h, m, x, y, z) => put(g, new T.ConeGeometry(r, h, 28), m, x, y, z);
const tex = M.tex = (w, h, paint, repeat) => {
  const c = document.createElement('canvas'); c.width = w; c.height = h; paint(c.getContext('2d'), w, h);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4;
  if (repeat) { t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(...repeat); } return t;
};
const WOOD = '#b5683c', DARK = '#8a4a2c', WHITE = '#fff5ee', PINK = '#ec4c86', GOLD = '#ffce6b';

M.monsterBall = (p, x, y, z, r) => {
  const g = group(p, x, y, z), half = (c, s) => put(g, new T.SphereGeometry(r, 20, 10, 0, TAU, s ? Math.PI / 2 : 0, Math.PI / 2), c);
  half('#e8323f', 0); half('#ffffff', 1); cyl(g, r * 1.02, r * 1.02, r * .14, '#33263b', 0, 0, 0);
  const b = cyl(g, r * .28, r * .28, r * .2, '#ffffff', 0, 0, r * .95); b.rotation.x = Math.PI / 2; g.rotation.y = .6; return g;
};
M.mountains = (g, w, h) => {
  g.fillStyle = '#ffb3cd'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff3c9'; g.beginPath(); g.arc(w * .74, h * .3, h * .13, 0, 7); g.fill();
  for (const [a, c] of [[.1, '#7b6bb8'], [.42, '#54479a']]) { const P = (...q) => { g.beginPath(); q.forEach(([x, y]) => g.lineTo((a + x) * w, y * h)); g.fill(); };
    g.fillStyle = c; P([-.2, 1], [.2, .3], [.6, 1]); g.fillStyle = '#fff'; P([.1, .48], [.2, .3], [.3, .48], [.2, .54]); }
};
M.bed = p => {
  const g = group(p, -2.2, 0, -1.75);
  for (const x of [-.85, .85]) for (const z of [-1.45, 1.45]) cyl(g, .09, .07, .2, DARK, x, .1, z);
  box(g, 1.95, .32, 3.25, WOOD, 0, .32, 0, .1); box(g, 1.82, .34, 3.05, WHITE, 0, .6, 0, .16); box(g, 1.97, .3, 2.05, PINK, 0, .72, .55, .14);
  const head = put(g, new T.CylinderGeometry(1, 1, .16, 40, 1, false, -Math.PI / 2, Math.PI), WOOD, 0, 1.12, -1.6); head.rotation.x = -Math.PI / 2; head.scale.z = .35;
  box(g, 2, 1, .16, WOOD, 0, .66, -1.6, .06);
  for (const x of [-.45, .45]) box(g, .78, .24, .5, '#ffffff', x, .87, -1.12, .12);
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) box(g, .36, .03, .36, ['#ffe08a', '#ffd0dd', '#ff86ae'][(i + j) % 3], -.55 + i * .55, .875, -.08 + j * .6, .015);
  return g;
};
M.teddy = (p, x, y, z, ry) => { // a plain, well-loved bear
  const g = group(p, x, y, z, ry), F = mat('#c98f5c', .95), L = mat('#f0d2ab', .95), K = '#3a2430'; const b = ball(g, .24, F, 0, .24, 0); b.scale.y = 1.08; ball(g, .16, L, 0, .23, .12).scale.z = .8; const h = group(g, 0, .6, .02); h.rotation.z = .08; ball(h, .22, F, 0, 0, 0).scale.x = 1.08; ball(h, .1, L, 0, -.05, .17).scale.z = .8; ball(h, .032, K, 0, -.015, .255).scale.x = 1.3;
  for (const s of [-1, 1]) { ball(h, .085, F, s * .17, .17, -.01); ball(h, .05, '#ffb0c4', s * .17, .17, .05).scale.z = .6; ball(h, .024, K, s * .08, .05, .195); const a = ball(g, .09, F, s * .24, .3, .06); a.scale.y = 1.5; a.rotation.z = s * .6; const l = ball(g, .11, F, s * .16, .08, .2); l.scale.z = 1.3; ball(g, .065, '#ffb0c4', s * .16, .09, .32).scale.z = .4; const w = ball(g, .07, PINK, s * .08, .4, .2); w.scale.set(1.2, .75, .5); } ball(g, .035, '#c22a60', 0, .4, .23); return g;
};
M.dog = (p, x, z, ry) => { // a scruffy white terrier with tall apricot ears
  const g = group(p, x, .06, z, ry), WHITE = '#fffaf1', CREAM = '#f7e0c0', APRICOT = '#ecb87e', K = '#33242a', fluff = (q, r, a, b, c, m = WHITE) => ball(q, r, mat(m, .95), a, b, c);
  let s = 7; const R = () => (s = s * 16807 % 2147483647) / 2147483647, up = new T.Vector3(0, 1, 0);
  // Real tufts: many fine hairs over an egg shape. lean pulls them down or back; skip leaves the face clear
  const strand = new T.ConeGeometry(1, 1, 4, 1, true); strand.translate(0, .5, 0);
  const fur = (q, n, [cx, cy, cz], [rx, ry2, rz], len, lean, color, skip) => {
    const o = new T.InstancedMesh(strand, new T.MeshStandardMaterial({ roughness: 1, emissive: '#fff1dc', emissiveIntensity: .16 }), n), d = new T.Object3D(), v = new T.Vector3(), c = new T.Color(); let k = 0;
    for (let i = 0; i < n * 4 && k < n; i++) { const y = R() * 2 - 1, a = R() * TAU, w = Math.sqrt(1 - y * y), x = w * Math.cos(a), z2 = w * Math.sin(a), P = [cx + x * rx, cy + y * ry2, cz + z2 * rz]; if (skip && skip(...P)) continue;
      d.position.set(...P); v.set(x + lean[0] * Math.sign(x) + (R() - .5) * .5, y + lean[1] + (R() - .5) * .5, z2 + lean[2] + (R() - .5) * .5).normalize(); d.quaternion.setFromUnitVectors(up, v); const l = len * (.6 + R() * .8); d.scale.set(.0085, l, .0085); d.updateMatrix(); o.setMatrixAt(k, d.matrix); o.setColorAt(k++, c.set(typeof color === 'string' ? color : color(...P)).multiplyScalar(.93 + R() * .1)); }
    o.count = k; o.castShadow = false; o.receiveShadow = true; o.frustumCulled = false; o.raycast = () => {}; q.add(o);
  };
  fluff(g, .27, 0, .23, .02).scale.set(.95, .85, 1.35); fluff(g, .25, 0, .22, -.32).scale.set(1.15, .85, 1); fluff(g, .19, 0, .33, .28);
  fur(g, 900, [0, .23, .02], [.25, .225, .36], .09, [0, -.5, -.6], WHITE); fur(g, 600, [0, .22, -.32], [.28, .21, .25], .09, [0, -.4, -.6], (a, y) => y > .33 ? CREAM : WHITE);
  const paws = [], eyes = [];
  for (const k of [-1, 1]) { // each front paw hangs from its shoulder, so it can tap and hold things
    const a = group(g, k * .17, .25, .22), leg = group(a); paws.push(a); a.userData.leg = leg; leg.visible = false; fluff(a, .085, 0, -.19, .26).scale.z = 2; fur(a, 130, [0, -.19, .22], [.08, .08, .16], .05, [0, -.4, .2], WHITE);
    const l = fluff(leg, .085, 0, -.09, .1); l.scale.z = 2; l.rotation.x = .65; fur(leg, 200, [0, -.09, .1], [.08, .11, .13], .06, [0, -.3, .2], WHITE); fluff(g, .13, k * .27, .1, -.36).scale.z = 1.4; fur(g, 260, [k * .27, .1, -.36], [.12, .12, .17], .06, [.2, -.6, -.4], WHITE); }
  const tail = group(g, 0, .28, -.55); for (let i = 0; i < 4; i++) fluff(tail, .08 - i * .012, 0, i * .07, -i * .06); fur(tail, 260, [0, .11, -.09], [.075, .16, .1], .1, [0, .5, -.4], CREAM);
  const h = group(g, 0, .56, .4); h.scale.setScalar(1.18); fluff(h, .225, 0, .02, 0).scale.set(1.05, .98, .92);
  const face = (a, y, c) => c > .1 && (Math.abs(Math.abs(a) - .1) < .042 && Math.abs(y - .05) < .036 || Math.abs(a) < .075 && y > -.075 && y < .025);
  fur(h, 2600, [0, .02, 0], [.23, .215, .2], .07, [.35, -.95, .1], (a, y, c) => y > .09 && y < .19 && c > .06 && Math.abs(a) < .13 ? CREAM : WHITE, face);
  for (const k of [-1, 1]) {
    const e = group(h, k * .165, .14, -.02); e.rotation.set(-.08, k * .25, -k * .42); const shape = new T.Shape(); shape.moveTo(-.11, 0); shape.quadraticCurveTo(-.09, .24, -.018, .36); shape.quadraticCurveTo(0, .382, .018, .36); shape.quadraticCurveTo(.09, .24, .11, 0);
    put(e, new T.ExtrudeGeometry(shape, { depth: .02, bevelSize: .014, bevelThickness: .014 }), APRICOT, 0, 0, -.03); const pink = put(e, new T.ShapeGeometry(shape), '#ee9296', 0, .015, .008); pink.scale.set(.62, .72, 1);
    fur(e, 380, [0, .15, -.02], [.095, .2, .035], .045, [.3, .9, -.2], (a, y) => y < .05 ? CREAM : APRICOT, (a, y, c) => c > -.012 && Math.abs(a) < .075 && y < .3); fur(e, 60, [-k * .07, .03, .01], [.035, .07, .015], .09, [0, 1, .3], WHITE);
    const eye = group(h, k * .1, .05, .194); eyes.push(eye); ball(eye, .037, K, 0, 0, 0); ball(eye, .02, '#7d8d9b', 0, .002, .022); ball(eye, .009, '#ffffff', .012, .016, .036); // dark eyes with a soft grey shine
    fluff(h, .095, k * .06, -.075, .16); fur(h, 650, [k * .06, -.08, .16], [.095, .09, .085], .1, [.5, -.75, .1], WHITE, (a, y, c) => Math.abs(a) < .07 && y > -.085 || Math.abs(a) < .05 && c > .2 && y > -.15);
  }
  fluff(h, .06, 0, -.16, .17); fur(h, 200, [0, -.16, .17], [.09, .045, .06], .1, [0, -1, .15], WHITE, (a, y, c) => y > -.15 && c > .18);
  const mouth = box(h, .085, .022, .03, '#4a3038', 0, -.128, .236, .01); mouth.rotation.x = .2; box(h, .013, .014, .01, '#ffffff', -.018, -.13, .252, .004);
  const nose = ball(h, .062, '#5c3733', 0, -.025, .265); nose.scale.set(1.15, .86, .7); for (const k of [-1, 1]) { const q = ball(h, .03, '#8a5049', k * .043, -.017, .282); q.scale.set(.9, .9, .7); ball(h, .013, '#2a1518', k * .028, -.038, .303); }
  // Things he pulls out for certain songs. Each stays hidden until it is needed
  const shades = group(g), BLACK = mat('#17121c', .18); shades.scale.setScalar(1.18); box(shades, .37, .024, .03, BLACK, 0, .045, 0, .01);
  for (const k of [-1, 1]) { box(shades, .165, .105, .028, BLACK, k * .1, 0, .004, .035); const shine = box(shades, .016, .06, .006, '#ffffff', k * .1 - .03, .008, .018, .003); shine.rotation.z = -.5; box(shades, .016, .02, .2, BLACK, k * .185, .04, -.1, .006); }
  const blunt = group(g), stick = cyl(blunt, .021, .017, .2, '#8a5a35', 0, 0, .1), ember = cyl(blunt, .021, .021, .022, glow('#ff6a1f', 1), 0, 0, .21); stick.rotation.x = ember.rotation.x = Math.PI / 2; blunt.userData.ember = ember;
  const topper = group(g), FELT = mat('#1f1826', .45), dome = (q, r, m, a, b, c, sx, sy, sz) => { const o = ball(q, r, m, a, b, c); o.scale.set(sx, sy, sz); return o; };
  cyl(topper, .15, .15, .018, FELT, 0, .01, 0); cyl(topper, .108, .092, .21, FELT, 0, .12, 0); cyl(topper, .097, .096, .04, PINK, 0, .04, 0);
  const bowtie = group(g); for (const k of [-1, 1]) { const wing = put(bowtie, new T.ConeGeometry(.068, .13, 4), '#e0356f', k * .062, 0, 0); wing.rotation.set(0, 0, k * Math.PI / 2); wing.scale.z = .5; } dome(bowtie, .032, '#b81f55', 0, 0, .012, 1, 1.1, .9);
  const cowboy = group(g), TAN = mat('#b5763f', .8); // the brim curls up at the sides and dips in front
  const brim = put(cowboy, new T.LatheGeometry([[.1, 0], [.18, 0], [.25, .008], [.27, .02], [.25, .022], [.18, .016], [.1, .016]].map(q => new T.Vector2(...q)), 40), TAN), bp = brim.geometry.attributes.position;
  for (let i = 0; i < bp.count; i++) { const a = bp.getX(i), c = bp.getZ(i); bp.setY(i, bp.getY(i) + 2.1 * a * a - .7 * c * c); } brim.geometry.computeVertexNormals(); TAN.side = T.DoubleSide;
  dome(cowboy, .125, TAN, 0, .07, 0, .98, 1.1, 1.1); for (const k of [-1, 1]) dome(cowboy, .07, TAN, k * .045, .165, .02, .85, .75, 1.35); cyl(cowboy, .127, .13, .03, '#5b2f1c', 0, .035, 0).scale.z = 1.1; dome(cowboy, .022, GOLD, 0, .038, .142, 1, 1, .4);
  const bolo = group(g), CORD = '#2b1b20', cord = (...q) => put(bolo, new T.TubeGeometry(new T.CatmullRomCurve3(q.map(v => new T.Vector3(...v))), 16, .009, 6), CORD);
  for (const k of [-1, 1]) { cord([k * .15, .13, -.07], [k * .08, .06, -.005], [k * .012, 0, .005]); cord([k * .012, 0, .005], [k * .022, -.06, .012], [k * .035, -.12, .02]); cyl(bolo, .011, .013, .04, '#dfe4ea', k * .036, -.135, .022); }
  dome(bolo, .05, '#dfe4ea', 0, 0, .012, .9, 1.1, .35); dome(bolo, .034, '#25b8b0', 0, 0, .024, .9, 1.15, .4);
  const pills = [['#ff4f9a', '#ffffff'], ['#31c8c0', '#ffe066']].map(([a, b]) => { const q = group(g); for (const [m, k] of [[a, -1], [b, 1]]) { cyl(q, .02, .02, .032, m, 0, k * .016, 0); ball(q, .02, m, 0, k * .032, 0); } return q; });
  for (const q of [shades, blunt, topper, bowtie, cowboy, bolo, ...pills]) q.visible = false; Object.assign(g.userData, { tail, head: h, paws, eyes, mouth, shades, blunt, topper, bowtie, cowboy, bolo, pills }); return g;
};
M.tree = p => {
  const g = group(p, -.4, 0, -2.65), lights = [], balls = []; cyl(g, .12, .14, .4, DARK, 0, .2, 0);
  [[.8, 1], [.66, .9], [.5, .8], [.33, .6]].forEach(([r, h], i) => {
    const y = .72 + i * .47; cone(g, r, h, '#3f9a5c', 0, y, 0); const skirt = put(g, new T.TorusGeometry(r * .9, .07, 10, 36), '#4aaa68', 0, y - h / 2 + .06, 0); skirt.rotation.x = Math.PI / 2;
    for (let j = 0; j < 9 - i; j++) { const a = j * TAU / (9 - i) + i * .4, o = ball(g, .035, glow('#ffe39a', 1.4), r * .82 * Math.cos(a), y - h * .28, r * .82 * Math.sin(a)); o.castShadow = false; lights.push(o); }
    for (let j = 0; j < 4 - (i > 1); j++) { const a = j * TAU / 4 + i * .8 + .3; balls.push(ball(g, .072, ['#ff7aa8', '#f04d86', '#ffc34d'][(i + j) % 3], r * .72 * Math.cos(a), y - h * .16, r * .72 * Math.sin(a))); }
  });
  M.monsterBall(g, .3, 1.25, .42, .1);
  const s = new T.Shape(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5, r = i % 2 ? .1 : .22; s[i ? 'lineTo' : 'moveTo'](r * Math.sin(a), r * Math.cos(a)); }
  const star = put(g, new T.ExtrudeGeometry(s, { depth: .06, bevelSize: .02, bevelThickness: .02 }), glow('#ffdf7a', .9), 0, 2.6, 0); star.rotation.y = .65;
  for (const [x, z, c, w] of [[-.62, .5, '#ff7aa8', .34], [-.1, .85, '#a06bd0', .3], [.32, .8, '#7fc4ea', .34]]) { box(g, w, w, w, c, x, w / 2, z, .04); box(g, w * 1.03, w * 1.03, w * .2, GOLD, x, w / 2, z, .02); box(g, w * .2, w * 1.03, w * 1.03, GOLD, x, w / 2, z, .02); for (const k of [-1, 1]) { const b = ball(g, .06, GOLD, x + k * .05, w + .04, z); b.scale.y = .6; } }
  g.userData.lights = lights; g.userData.balls = balls; return g;
};
M.nutcracker = p => {
  const g = group(p, .55, 0, -2.0, .5), R = '#d9303f', arms = []; g.scale.setScalar(1.05); cyl(g, .25, .27, .09, R, 0, .05, 0);
  for (const s of [-1, 1]) { cyl(g, .065, .07, .34, '#ffffff', s * .085, .26, 0); box(g, .13, .1, .2, '#2b2333', s * .085, .13, .03, .04); const a = group(g, s * .22, .79, 0); arms.push(a); cyl(a, .05, .05, .34, R, 0, -.17, 0); ball(a, .07, GOLD, -s * .01, 0, 0); ball(a, .05, '#ffd2ae', 0, -.36, 0); }
  cyl(g, .16, .18, .38, R, 0, .62, 0); cyl(g, .185, .185, .06, '#2b2333', 0, .47, 0); for (const y of [.58, .67, .76]) for (const s of [-.06, .06]) ball(g, .02, GOLD, s, y, .165);
  const h = group(g, 0, .92, 0); cyl(h, .125, .125, .22, '#ffd2ae', 0, 0, 0); const jaw = box(h, .15, .1, .08, '#ffffff', 0, -.07, .1, .03);
  const eyes = []; for (const s of [-1, 1]) { eyes.push(ball(h, .02, '#2b2333', s * .05, .05, .12)); const k = ball(h, .03, '#ff9db4', s * .085, 0, .1); k.scale.z = .5; } ball(h, .025, '#f2b48c', 0, .02, .135);
  cyl(h, .15, .135, .3, '#2b2333', 0, .25, 0); cyl(h, .155, .155, .04, GOLD, 0, .13, 0); ball(h, .045, GOLD, 0, .25, .14); const sling = group(h, 0, 0, 0), CLOTH = mat('#ffffff', .9); sling.visible = false; for (const s of [-1, 1]) { const b = box(sling, .035, .3, .13, CLOTH, s * .137, .03, .02, .015); b.rotation.z = s * .06; } box(sling, .25, .035, .13, CLOTH, 0, -.125, .02, .015); ball(sling, .035, '#ff8fbd', 0, -.14, .1); for (const s of [-1, 1]) { const b = ball(sling, .045, '#ff8fbd', s * .06, -.14, .1); b.scale.set(1.2, .8, .5); }
  Object.assign(g.userData, { jaw, arms, head: h, eyes, sling }); return g;
};
M.tv = p => {
  const g = group(p, -3.25, 0, 1.55, Math.PI / 2); box(g, 1.75, .5, .7, WOOD, 0, .32, 0, .06); for (const x of [-.42, .42]) { box(g, .74, .3, .04, DARK, x, .33, .35, .02); cyl(g, .035, .035, .05, GOLD, x, .33, .39).rotation.x = Math.PI / 2; }
  for (const x of [-.75, .75]) cyl(g, .05, .04, .12, DARK, x, .05, 0);
  box(g, 1.35, .98, .62, '#8d4f33', 0, 1.08, 0, .12); box(g, 1, .76, .05, '#4b2a22', -.12, 1.09, .3, .1);
  for (const y of [1.28, 1.08]) cyl(g, .06, .06, .06, GOLD, .53, y, .33).rotation.x = Math.PI / 2; for (let i = 0; i < 4; i++) box(g, .14, .02, .02, '#4b2a22', .53, .8 + i * .05, .315, .01);
  ball(g, .1, '#4b2a22', 0, 1.58, 0); for (const s of [-1, 1]) { const a = cyl(g, .013, .013, .62, '#cfc6d8', s * .19, 1.85, 0); a.rotation.z = -s * .55; ball(g, .028, '#cfc6d8', s * .35, 2.12, 0); }
  const screen = put(g, new T.PlaneGeometry(.88, .64), new T.MeshBasicMaterial({ color: '#fff' }), -.12, 1.09, .335); screen.castShadow = false; g.userData.screen = screen; return g;
};
M.kitchen = p => {
  const g = group(p, 2.2, 0, -3), mugs = g.userData.mugs = []; box(g, 1.05, .9, .85, WHITE, 0, .46, 0, .05); for (const s of [-1, 1]) { box(g, .44, .62, .04, '#ffffff', s * .24, .43, .43, .03); ball(g, .03, GOLD, s * .07, .52, .47); }
  box(g, 1.12, .1, .92, WOOD, 0, .95, 0, .04); const sink = g.userData.sink = group(g); box(sink, .55, .04, .42, '#93a2b3', .12, 1, .02, .02); box(sink, .45, .03, .32, '#6d7c8f', .12, 1.012, .02, .02);
  cyl(sink, .025, .025, .3, '#c6d1dc', .12, 1.13, -.27); const f = cyl(sink, .025, .025, .2, '#c6d1dc', .12, 1.28, -.18); f.rotation.x = Math.PI / 2;
  const jar = g.userData.jar = group(g, -.36, 1, .1); cyl(jar, .13, .12, .24, '#ffb0c8', 0, .12, 0); cyl(jar, .14, .14, .05, WOOD, 0, .26, 0); ball(jar, .035, WOOD, 0, .31, 0);
  for (const y of [1.95, 2.45]) { box(g, 1.1, .06, .3, WOOD, 0, y, -.3, .02); [['#ff9dbb', -.35], ['#8fd8cb', 0], ['#fff5ee', .33]].forEach(([c, x], i) => { if (y < 2 && i === 0) return g.userData.ball = M.monsterBall(g, x, y + .13, -.28, .1); const mug = group(g, x, y + .03, -.28); mugs.push(mug); cyl(mug, .085, .075, .17, y < 2 && i === 1 ? '#ffce6b' : c, 0, .085, 0); put(mug, new T.TorusGeometry(.05, .015, 8, 16), c, .1, .085, 0); }); }
  return g;
};
M.fridge = p => {
  const g = group(p, 3.27, 0, -2.95), C = '#96dccb'; box(g, .95, 1.35, .9, C, 0, .72, 0, .16); box(g, .95, .75, .9, C, 0, 1.76, 0, .16); for (const [y, h] of [[1.68, .3], [1.08, .4]]) box(g, .05, h, .07, '#ffffff', -.34, y, .48, .025);
  [['#ff6f9f', .1, 1.8], ['#ffd34d', .27, 1.68], ['#ffffff', -.05, 1.62]].forEach(([c, x, y]) => box(g, .11, .11, .03, c, x, y, .46, .02)); return g;
};
M.table = p => {
  const g = group(p, 2.35, 0, .75); cyl(g, .78, .78, .09, WOOD, 0, .8, 0); cyl(g, .72, .72, .02, '#c67a4a', 0, .85, 0); cyl(g, .1, .1, .7, WOOD, 0, .42, 0); cyl(g, .36, .42, .08, WOOD, 0, .05, 0);
  const cookies = M.cookies(g); cookies.position.set(-.25, .87, .05); const carrots = M.carrots(g); carrots.position.set(-.02, .9, .4); cookies.visible = carrots.visible = false; const radio = M.radio(g), journal = M.journal(g); journal.position.set(.4, .86, .3); journal.rotation.y = .62; journal.scale.setScalar(1.2); Object.assign(g.userData, { cookies, carrots, radio, journal }); return g;
};
M.journal = p => { // a little open notebook with a pen beside it
  const g = group(p), page = tex(128, 160, (c, w, h) => { c.fillStyle = '#fffaf0'; c.fillRect(0, 0, w, h); c.strokeStyle = '#7a5a8a'; c.lineWidth = 5; c.lineCap = 'round'; for (let i = 0; i < 7; i++) { c.beginPath(); c.moveTo(16, 26 + i * 18); for (let x = 16; x < 60 + i * 37 % 52; x += 6) c.lineTo(x, 26 + i * 18 + Math.sin(x + i) * 3); c.stroke(); } });
  box(g, .4, .025, .28, '#d62f72', 0, .012, 0, .01); for (const s of [-1, 1]) { const b = box(g, .185, .03, .25, '#fffaf0', s * .095, .035, 0, .012); b.rotation.z = -s * .09; const l = put(g, new T.PlaneGeometry(.165, .225), new T.MeshStandardMaterial({ map: page, roughness: .9 }), s * .095, .053, 0); l.rotation.set(-Math.PI / 2, s * .09, 0); l.castShadow = false; }
  const pen = cyl(g, .011, .011, .22, '#ffce6b', .25, .02, .02); pen.rotation.set(Math.PI / 2, 0, .25); return g;
};
M.basket = p => { // the stockings before they are hung up
  const g = group(p, .97, 0, -2.72, .3), socks = group(g), C = '#c98a4d'; const wall = put(g, new T.CylinderGeometry(.24, .18, .26, 24, 1, true), new T.MeshStandardMaterial({ color: C, roughness: .9, side: T.DoubleSide }), 0, .14, 0); cyl(g, .18, .18, .03, C, 0, .03, 0); for (const y of [.09, .17, .26]) put(g, new T.TorusGeometry(.19 + y * .19, .018, 6, 28), y > .2 ? '#e8b06f' : '#a86d38', 0, y, 0).rotation.x = Math.PI / 2;
  [['#ff8fbd', -.1, .3], ['#d9344f', .08, -.35], ['#8fd6c4', 0, .1]].forEach(([c, x, tilt], i) => { const s = group(socks, x, .36 + i * .02, (i - 1) * .06); s.rotation.set(0, i, tilt); box(s, .15, .24, .09, c, 0, -.04, 0, .04); box(s, .18, .08, .11, '#ffffff', 0, .09, 0, .035); }); g.userData.socks = socks; return g;
};
M.pillow = p => { const g = group(p, -1.0, 0, -1.12); box(g, .42, .14, .52, '#fff6ea', 0, .075, 0, .065); box(g, .44, .025, .54, '#ff8fbd', 0, .075, 0, .012); for (const x of [-1, 1]) for (const z of [-1, 1]) ball(g, .032, GOLD, x * .21, .075, z * .26); const h = ball(g, .06, '#ff8fbd', 0, .14, 0); h.scale.set(1, .2, 1); return g; };
M.cart = p => { // bread, a toaster and jars, for the midnight snack
  const g = group(p, 3.22, 0, 2.42, -.75), P = '#ff9dbb'; for (const x of [-.3, .3]) for (const z of [-.2, .2]) { cyl(g, .02, .02, .74, GOLD, x, .4, z); ball(g, .045, DARK, x, .045, z); } for (const y of [.3, .76]) { box(g, .74, .05, .52, P, 0, y, 0, .02); box(g, .66, .03, .44, WHITE, 0, y + .025, 0, .01); }
  const toaster = group(g, -.17, .8, -.06); box(toaster, .28, .22, .18, '#7fd3cc', 0, .11, 0, .07); for (const z of [-.035, .035]) { box(toaster, .19, .1, .035, '#e9b56b', 0, .24, z, .012); } box(toaster, .02, .06, .04, DARK, -.15, .13, 0, .01);
  for (const [x, z, c, l] of [[.12, -.12, '#b5743c', '#d62f72'], [.27, -.05, '#d9304a', '#ffffff']]) { cyl(g, .06, .06, .13, c, x, .865, z); cyl(g, .063, .063, .035, l, x, .945, z); } const plate = cyl(g, .13, .09, .025, '#ffffff', .12, .81, .12); box(g, .14, .035, .13, '#e9b56b', .12, .84, .12, .015);
  for (const [x, c] of [[-.2, '#8fd06f'], [0, '#ffce6b'], [.2, '#a06bd0']]) box(g, .15, .17, .2, c, x, .42, 0, .03); return g;
};
M.radio = p => { // an old pink set; the needle moves to each song
  const g = group(p, .22, .86, -.36, .5), b = group(g); box(b, .62, .4, .24, PINK, 0, .24, 0, .09); box(b, .66, .05, .27, WOOD, 0, .035, 0, .02); const cone1 = cyl(b, .13, .13, .03, '#fff0dc', -.15, .24, .115); cone1.rotation.x = Math.PI / 2; const speaker = cyl(b, .1, .1, .035, '#8a4a5e', -.15, .24, .12); speaker.rotation.x = Math.PI / 2;
  for (let i = -2; i <= 2; i++) box(b, .2 - Math.abs(i) * .03, .012, .012, GOLD, -.15, .24 + i * .035, .142, .004); box(b, .22, .1, .02, glow('#ffe6ae', .75), .14, .3, .118, .008); for (let i = 0; i < 5; i++) box(b, .006, .035, .006, '#8a4a5e', .06 + i * .04, .315, .131, .002);
  const needle = box(b, .01, .085, .008, '#d9303f', .06, .3, .134, .002); for (const x of [.08, .2]) cyl(b, .032, .032, .04, GOLD, x, .17, .13).rotation.x = Math.PI / 2; const handle = put(b, new T.TorusGeometry(.17, .016, 8, 24, Math.PI), GOLD, 0, .42, 0); handle.scale.y = .5; const a = cyl(b, .007, .007, .5, '#cfc6d8', .24, .64, -.06); a.rotation.z = -.4; ball(b, .018, '#cfc6d8', .337, .87, -.06);
  Object.assign(g.userData, { body: b, needle, speaker }); return g;
};
M.cookies = p => { const g = group(p); cyl(g, .3, .23, .045, '#ffffff', 0, .02, 0); for (const [x, y, z] of [[-.1, .06, 0], [.1, .06, -.05], [.02, .06, .14], [.01, .11, .03]]) { cyl(g, .11, .11, .05, '#cf8a49', x, y, z); for (let i = 0; i < 4; i++) ball(g, .018, '#4a2318', x + .055 * Math.cos(i * 1.7), y + .027, z + .055 * Math.sin(i * 1.7)); } return g; };
M.carrots = p => { const g = group(p); for (let i = 0; i < 3; i++) { const c = group(g, 0, 0, i * .12 - .12); c.rotation.z = Math.PI / 2; c.rotation.y = .12 * i; cone(c, .06, .4, '#ff8a2b', 0, 0, 0); for (const s of [-1, 0, 1]) { const l = ball(c, .04, '#45b35c', s * .03, -.25, 0); l.scale.y = 1.9; } } return g; };
// How sharp the picture is: never more dots than the graphics card can take on a big screen
M.density = (w, h, most) => Math.min(devicePixelRatio || 1, most, Math.max(1, Math.sqrt(3.6e6 / (w * h))));
M.glass = p => { const g = group(p); cyl(g, .075, .06, .2, new T.MeshStandardMaterial({ color: '#dff4ff', transparent: true, opacity: .45, roughness: .1 }), 0, .1, 0); g.userData.water = cyl(g, .063, .053, .14, '#7cc9f0', 0, .08, 0); return g; };
M.nightstand = p => {
  const g = group(p, -3.42, 0, -3.05); box(g, .52, .7, .62, WOOD, 0, .36, 0, .05); box(g, .4, .22, .04, DARK, 0, .5, .31, .02); ball(g, .03, GOLD, 0, .5, .35);
  cyl(g, .1, .13, .06, GOLD, 0, .74, 0); cyl(g, .03, .03, .3, GOLD, 0, .9, 0); const shade = cyl(g, .15, .27, .34, glow('#ffdfa8', 1), 0, 1.15, 0); shade.castShadow = false; g.userData.shade = shade; return g;
};
M.clock = p => { // grandfather clock; the face is a flat drawing, the hands are real
  const g = group(p, -3.4, 0, .33, Math.PI / 2 - .3), W = '#9a5230', D = '#6f3820';
  box(g, .72, .3, .5, D, 0, .16, 0, .05); box(g, .52, 1.3, .38, W, 0, .95, 0, .05); box(g, .76, .8, .5, W, 0, 1.95, 0, .08); box(g, .84, .09, .56, D, 0, 1.56, 0, .03); box(g, .84, .09, .56, D, 0, 2.36, 0, .03);
  const top = cyl(g, .36, .36, .4, W, 0, 2.38, 0); top.rotation.x = Math.PI / 2; ball(g, .07, GOLD, 0, 2.79, 0); for (const s of [-1, 1]) ball(g, .05, GOLD, s * .34, 2.44, .1);
  box(g, .34, .95, .03, '#3a1d18', 0, .98, .19, .02); const swing = group(g, 0, 1.42, .22); cyl(swing, .012, .012, .62, GOLD, 0, -.31, 0); const bob = cyl(swing, .1, .1, .03, GOLD, 0, -.64, 0); bob.rotation.x = Math.PI / 2;
  const face = tex(256, 256, (c, w) => { c.fillStyle = '#fff6df'; c.fillRect(0, 0, w, w); c.fillStyle = '#4a2318'; c.font = '700 34px Georgia,serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; for (let i = 1; i <= 12; i++) { const a = i * Math.PI / 6; c.fillText(i, 128 + 94 * Math.sin(a), 130 - 94 * Math.cos(a)); } });
  const rim = put(g, new T.TorusGeometry(.32, .03, 10, 40), GOLD, 0, 1.96, .26); const dial = put(g, new T.CircleGeometry(.32, 40), new T.MeshStandardMaterial({ map: face, roughness: .7, emissive: '#fff', emissiveMap: face, emissiveIntensity: .25 }), 0, 1.96, .258); dial.castShadow = false;
  const hand = (len, w, z, c) => { const h = group(g, 0, 1.96, z); box(h, w, len, .012, c, 0, len / 2 - .03, 0, .005); return h; };
  Object.assign(g.userData, { swing, hour: hand(.19, .035, .272, '#3a1d18'), minute: hand(.27, .024, .282, '#3a1d18'), second: hand(.28, .01, .292, '#d9303f') }); ball(g, .025, GOLD, 0, 1.96, .295); return g;
};
M.calendar = p => { // 1 to 23 crossed off, 24 circled
  const g = group(p, -2.0, 2.55, -3.46), t = tex(768, 768, (c, w) => {
    c.fillStyle = '#c8283f'; c.fillRect(0, 0, w, w); c.fillStyle = '#fff6e6'; c.font = '700 92px Fredoka,Georgia,sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('DECEMBER', w / 2, 74);
    for (let i = 0; i < 24; i++) { const x = 26 + (i % 6) * 120, y = 140 + (i / 6 | 0) * 152, last = i === 23; c.fillStyle = last ? '#ffd34d' : ['#ffd9e2', '#cdebe0', '#fff0cf'][(i + (i / 6 | 0)) % 3]; c.beginPath(); c.roundRect(x, y, 112, 140, 14); c.fill();
      c.fillStyle = last ? '#a3142c' : '#7a5a6a'; c.font = `700 ${last ? 72 : 56}px Fredoka,Georgia,sans-serif`; c.fillText(i + 1, x + 56, y + 74); c.lineCap = 'round';
      if (!last) { c.strokeStyle = '#d9303fcc'; c.lineWidth = 11; c.beginPath(); c.moveTo(x + 20, y + 26); c.lineTo(x + 92, y + 114); c.moveTo(x + 92, y + 26); c.lineTo(x + 20, y + 114); c.stroke(); }
      else { c.strokeStyle = '#a3142c'; c.lineWidth = 10; c.beginPath(); c.ellipse(x + 56, y + 70, 50, 60, -.15, 0, TAU); c.stroke(); } } });
  box(g, 1.42, 1.42, .08, '#a3142c', 0, 0, 0, .03); const face = put(g, new T.PlaneGeometry(1.32, 1.32), new T.MeshStandardMaterial({ map: t, roughness: .8 }), 0, 0, .045); face.castShadow = false;
  for (const s of [-1, 1]) { const r = box(g, 1.02, .13, .16, '#f4f0ff', s * .37, .84, 0, .05); r.rotation.z = -s * .5; } ball(g, .07, GOLD, 0, 1.1, .02); return g;
};
M.hero = (p, outdoors) => { // the player: a simple toy figure with long honey-blonde hair, in pajamas or dressed for the snow
  const g = group(p), b = group(g), SKIN = '#f5c4a2', PJ = outdoors ? '#e8478a' : '#ff7fae', HAIR = mat('#e2b36c', .7), ROOT = mat('#a8763f', .75);
  cyl(b, .15, .29, .55, PJ, 0, .47, 0); const arms = [];
  for (const s of [-1, 1]) { const f = ball(b, .11, outdoors ? '#8a5a3c' : '#ffffff', s * .12, .1, .05); f.scale.z = 1.4; const a = group(b, s * .16, .68, 0); a.rotation.z = s * .5; cyl(a, .065, .075, .34, PJ, 0, -.15, 0); ball(a, .07, outdoors ? '#fff3f3' : SKIN, 0, -.34, 0); arms.push(a); }
  const h = group(b, 0, 1.02, 0); ball(h, .33, SKIN, 0, 0, 0).scale.y = .92; ball(h, .355, ROOT, 0, .04, -.06).scale.y = .94; const eyes = [];
  for (const s of [-1, 1]) { eyes.push(ball(h, .042, '#3b2018', s * .12, -.02, .31)); const k = ball(h, .045, '#ff8fae', s * .2, -.1, .27); k.scale.z = .4; const l = ball(h, .13, HAIR, s * .29, -.16, .02); l.scale.set(.75, 2.1, 1); const m = ball(h, .11, HAIR, s * .25, -.4, .06); m.scale.set(.8, 1.5, .8); const f = ball(h, .12, ROOT, s * .15, .21, .2); f.scale.set(1.35, .6, .7); f.rotation.z = -s * .5; }
  const back = ball(h, .3, HAIR, 0, -.22, -.14); back.scale.set(1.08, 1.35, .7);
  if (outdoors) { const c = put(h, new T.SphereGeometry(.375, 28, 14, 0, TAU, 0, Math.PI / 2), mat('#2f3350', .9), 0, .1, -.05); c.scale.y = .95; c.rotation.x = -.18; const r = put(h, new T.TorusGeometry(.345, .06, 10, 30), mat('#3b4064', .9), 0, .13, -.045); r.rotation.x = Math.PI / 2 - .18; put(b, new T.TorusGeometry(.17, .07, 10, 24), '#fff3f3', 0, .75, 0).rotation.x = Math.PI / 2; }
  else { cone(h, .3, .6, PINK, 0, .48, -.06).rotation.x = -.25; put(h, new T.TorusGeometry(.29, .075, 10, 28), '#ffffff', 0, .22, -.02).rotation.x = Math.PI / 2 - .2; ball(h, .1, '#ffffff', 0, .78, -.15); }
  for (let i = 0; i < 3; i++) ball(b, .025, '#ffffff', 0, .34 + i * .14, .25 - i * .045);
  const hold = group(b, 0, .52, .4); Object.assign(g.userData, { body: b, head: h, arms, eyes, hold }); return g;
};

M.stocking = (p, color, paw) => { // hangs from its top
  const g = group(p), s = new T.Shape(); s.moveTo(-.1, 0); s.lineTo(.1, 0); s.lineTo(.1, -.36); s.quadraticCurveTo(.1, -.5, -.02, -.54); s.lineTo(-.18, -.57); s.quadraticCurveTo(-.31, -.56, -.28, -.45); s.quadraticCurveTo(-.25, -.39, -.1, -.34); s.lineTo(-.1, 0);
  const o = put(g, new T.ExtrudeGeometry(s, { depth: .07, bevelEnabled: true, bevelSize: .025, bevelThickness: .025, bevelSegments: 3, curveSegments: 10 }), mat(color, .9), 0, -.02, -.035); o.name = 'sock'; box(g, .29, .13, .16, '#ffffff', 0, -.05, 0, .05); put(g, new T.TorusGeometry(.035, .012, 6, 14), '#ffffff', .09, .03, 0);
  if (paw) { const f = ball(g, .045, '#ffffff', -.01, -.31, .065); f.scale.z = .3; for (let i = 0; i < 4; i++) { const b = ball(g, .02, '#ffffff', -.06 + i * .034, -.245 + (i % 3 ? .02 : 0), .065); b.scale.z = .4; } } else for (let i = 0; i < 5; i++) { const b = ball(g, .018, '#ffffff', [.04, -.05, .03, -.08, -.17][i], [-.17, -.25, -.35, -.43, -.49][i], .065); b.scale.z = .4; } return g;
};

M.shell = scene => { // room, building, city
  const boards = tex(512, 512, (g, w, h) => { for (let i = 0; i < 10; i++) { const y = i * 51.2; for (let j = -1; j < 3; j++) { const x = j * 220 + (i * 137) % 220; g.fillStyle = ['#dd9c62', '#d5915a', '#e2a56c'][(i * 2 + j + 3) % 3]; g.fillRect(x, y, 220, 51); g.fillStyle = '#a9663a66'; g.fillRect(x, y, 2, 51); } g.fillStyle = '#a9663a66'; g.fillRect(0, y, w, 2); } });
  const floor = put(scene, new T.BoxGeometry(7.6, .3, 7), new T.MeshStandardMaterial({ map: boards, roughness: .5 }), 0, -.15, 0); floor.userData.floor = true;
  const wall = (w, h, x, y, z, side) => { const t = tex(128, 8, (g, W, H) => { g.fillStyle = '#f59bb7'; g.fillRect(0, 0, W, H); g.fillStyle = '#f9b4c8'; g.fillRect(0, 0, 64, H); }, [w * 1.35, 1]); t.offset.x = (x - w / 2) * 1.35 % 1; return put(scene, new T.BoxGeometry(side ? .2 : w, h, side ? w : .2), new T.MeshStandardMaterial({ map: t, roughness: .8 }), x, y, z); };
  const X = 1.35, ww = 1.6, wy = 2.05, wh = 1.6, H = 3.6, L = X - ww / 2, R = X + ww / 2;
  wall(L + 3.8, H, (L - 3.8) / 2, H / 2, -3.6); wall(3.8 - R, H, (R + 3.8) / 2, H / 2, -3.6); wall(ww, wy - wh / 2, X, (wy - wh / 2) / 2, -3.6); wall(ww, H - wy - wh / 2, X, (H + wy + wh / 2) / 2, -3.6); wall(7.2, H, -3.9, H / 2, -.1, true);
  const win = group(scene, X, wy, -3.5); const frame = [[ww + .26, .13, 0, wh / 2], [ww + .44, .15, 0, -wh / 2], [.13, wh, -ww / 2, 0], [.13, wh, ww / 2, 0], [.08, wh, 0, 0], [ww, .07, 0, 0]].map(([w, h, x, y]) => box(win, w, h, .26, WHITE, x, y, 0, .03));
  const pane = put(win, new T.PlaneGeometry(ww, wh), new T.MeshBasicMaterial({ transparent: true, opacity: .12, color: '#a9c8ff', depthWrite: false }), 0, 0, -.05); pane.castShadow = false; scene.userData.window = { pane, bars: frame.slice(4) }; const things = scene.userData.things = { win, boots: [] };
  box(scene, 7.6, .2, .07, WHITE, 0, .1, -3.47, .02); box(scene, .07, .2, 7, WHITE, -3.77, .1, 0, .02);
  const SNOW = mat('#f4f0ff', .95); box(scene, 8, .2, .4, SNOW, -.05, H + .06, -3.6, .1); box(scene, .4, .2, 7.4, SNOW, -3.9, H + .06, -.05, .1);
  let s = 11; const rnd = () => (s = s * 16807 % 2147483647) / 2147483647;
  box(scene, 8.2, .3, .42, SNOW, .02, -.16, 3.62, .14); box(scene, .42, .3, 7.6, SNOW, 3.88, -.16, .05, .14);
  for (let i = 0; i < 17; i++) { const r = .16 + rnd() * .12, a = ball(scene, r, SNOW, -3.8 + i * .48, -.3 - rnd() * .06, 3.68), b = ball(scene, r, SNOW, 3.94, -.3 - rnd() * .06, -3.6 + i * .45); a.scale.set(1.5, .9, .7); b.scale.set(.7, .9, 1.5); }
  cyl(scene, 1.45, 1.45, .04, '#fff0ee', .15, .02, .85); cyl(scene, 1.2, 1.2, .045, '#ff9dba', .15, .022, .85); cyl(scene, .98, .98, .05, '#fff0ee', .15, .024, .85); cyl(scene, .72, .72, .055, '#ffc3d3', .15, .026, .85);
  const rad = things.rad = group(scene, 1.35, 0, -3.27); for (let i = 0; i < 8; i++) box(rad, .12, .66, .2, WHITE, -.56 + i * .16, .42, 0, .055);
  const pic = things.pic = group(scene, -3.76, 2.35, 1.5, Math.PI / 2); box(pic, 1.25, .98, .06, WHITE, 0, 0, 0, .02); put(pic, new T.PlaneGeometry(1.06, .8), new T.MeshStandardMaterial({ map: tex(192, 144, M.mountains) }), 0, 0, .04);
  const pack = things.pack = group(scene, -3.25, 0, 2.85, .9); box(pack, .55, .66, .36, '#e8478a', 0, .36, 0, .15); box(pack, .42, .3, .16, '#ffbe45', 0, .27, .23, .07); cyl(pack, .13, .13, .66, '#5bb8c9', 0, .82, 0).rotation.z = Math.PI / 2;
  for (const x of [-.13, .13]) { const b = group(scene, -2.62 + x, 0, 3.05); things.boots.push(b); box(b, .17, .3, .2, '#8a5a3c', 0, .17, -.05, .05); box(b, .17, .13, .34, '#8a5a3c', 0, .1, .03, .05); box(b, .18, .05, .36, '#3b2a2a', 0, .03, .03, .02); }

  const brick = (n) => tex(1024, 1024, (g, w, h) => {
    g.fillStyle = '#7d2c46'; g.fillRect(0, 0, w, h); for (let y = 0; y < 64; y++) for (let x = -1; x < 17; x++) { const v = Math.abs(Math.sin(x * 7.1 + y * 3.3)); g.fillStyle = `hsl(${346 + v * 6} 42% ${36 + v * 7}%)`; g.fillRect(x * 64 + (y % 2) * 32 + 2, y * 16 + 2, 60, 12); }
    for (let r = 0; r < 3; r++) for (let i = 0; i < 3; i++) { const x = 100 + i * 325, y = 90 + r * 325, on = (i * 2 + r + n) % 3; g.fillStyle = '#e9dcef'; g.fillRect(x - 14, y - 14, 188, 222); g.fillStyle = on ? '#ffd98f' : '#2e2652'; g.fillRect(x, y, 160, 194); if (on) { g.fillStyle = '#fff0c455'; g.fillRect(x, y + 80, 160, 114); } g.fillStyle = '#e9dcef'; g.fillRect(x + 75, y, 10, 194); g.fillRect(x, y + 92, 160, 10); g.fillStyle = '#f6f2ff'; g.beginPath(); g.roundRect(x - 24, y + 198, 208, 26, 12); g.fill(); } });
  const bm = n => { const t = brick(n); return new T.MeshStandardMaterial({ map: t, emissive: '#fff', emissiveMap: t, emissiveIntensity: .22, roughness: .9 }); }, side = bm(1), front = bm(0);
  put(scene, new T.BoxGeometry(7.9, 11, 7.3), [side, side, front, front, front, front], -.05, -5.8, -.05).castShadow = false;
  const iron = '#3b2c4a'; for (const y of [-3.75, -7.4]) { const e = group(scene, -1.7, y, 4.15); box(e, 3.6, .08, 1, iron, 0, 0, 0, .02); box(e, 3.6, .09, .96, SNOW, 0, .07, 0, .04); box(e, 3.6, .05, .05, iron, 0, .85, .48, .02); for (const x of [-1.78, 1.78]) box(e, .05, .05, 1, iron, x, .85, 0, .02); for (let i = 0; i < 11; i++) box(e, .035, .85, .035, iron, -1.75 + i * .35, .42, .48, .01); if (y > -5) for (let i = 0; i < 10; i++) box(e, .6, .05, .24, iron, 1.2 - i * .24, -.2 - i * .34, .1, .01); }
  const ground = put(scene, new T.PlaneGeometry(120, 120), mat('#5d5488', 1), 0, -11.3, 0); ground.rotation.x = -Math.PI / 2; ground.castShadow = false;
  for (let i = 0; i < 46; i++) { // city blocks behind and beside, never in front of the room
    const back = i < 28, a = back ? -26 + (i % 14) * 3.9 + rnd() : -13 - Math.floor((i - 28) / 6) * 5, b = back ? -11 - Math.floor(i / 14) * 6 - rnd() * 2 : -4 + ((i - 28) % 6) * 5; const x = a, z = b, w = 2.4 + rnd() * 1, h = 6 + rnd() * 6 + (back && i > 13 ? 3 : 0), n = Math.round(h * .8);
    const t = tex(128, 256, (g, W, Q) => { g.fillStyle = back ? '#4b2c6e' : '#5b2f62'; g.fillRect(0, 0, W, Q); for (let r = 0; r < n; r++) for (let c = 0; c < 4; c++) { g.fillStyle = rnd() > .42 ? '#ffd79a' : '#2f1d50'; g.fillRect(12 + c * 30, 10 + r * Q / n, 15, Q / n * .55); } });
    const m = new T.MeshBasicMaterial({ map: t, color: '#d6c4ea' }), top = new T.MeshBasicMaterial({ color: '#a797cf' }), o = put(scene, new T.BoxGeometry(w, h, w), [m, m, top, m, m, m], x, h / 2 - 11.3, z); const cap = put(scene, new T.BoxGeometry(w + .25, .22, w + .25), new T.MeshBasicMaterial({ color: '#c3b6e4' }), x, h - 11.25, z); o.castShadow = o.receiveShadow = cap.castShadow = cap.receiveShadow = false;
    if (i % 4 === 0) { const u = put(scene, new T.BoxGeometry(.7, .8, .7), new T.MeshBasicMaterial({ color: '#6d4a8c' }), x + .4, h - 10.8, z); u.castShadow = false; }
  }
};
})();
