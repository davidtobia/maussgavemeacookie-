// Santa, the reindeer, the sleigh, the presents and the guns, built with the helpers from models.js.
(() => {
const T = THREE, M = MODELS, { group, put, box, cyl, ball, mat, glow, tex } = M, TAU = Math.PI * 2;
const RED = '#d9303f', GOLD = '#ffce6b', SNOW = '#fffaf3', DARK = '#2b2333', SKIN = '#f5c4a2', PINK = '#ec4c86';
const cone = (g, r, h, m, x, y, z, n = 20) => put(g, new T.ConeGeometry(r, h, n), m, x, y, z);

M.santa = p => {
  const g = group(p), b = group(g), arms = [], legs = [];
  const belly = ball(b, .42, RED, 0, .62, 0); belly.scale.set(1.05, 1, .95); cyl(b, .4, .43, .12, SNOW, 0, .3, 0); cyl(b, .443, .443, .09, DARK, 0, .56, 0); box(b, .17, .13, .05, GOLD, 0, .56, .43, .02); box(b, .09, .06, .06, DARK, 0, .56, .435, .01);
  for (const y of [.74, .87]) ball(b, .035, SNOW, 0, y, y > .8 ? .34 : .4);
  for (const s of [-1, 1]) {
    const l = group(b, s * .18, .28, 0); legs.push(l); cyl(l, .13, .12, .2, RED, 0, -.06, 0); cyl(l, .13, .13, .07, SNOW, 0, -.12, 0); const f = ball(l, .15, DARK, 0, -.2, .06); f.scale.set(.95, .7, 1.35);
    const a = group(b, s * .36, .84, 0); a.rotation.z = s * .55; arms.push(a); cyl(a, .1, .13, .4, RED, 0, -.18, 0); cyl(a, .135, .135, .08, SNOW, 0, -.38, 0); ball(a, .12, DARK, 0, -.47, 0);
  }
  const h = group(b, 0, 1.13, .03), eyes = []; ball(h, .25, SKIN, 0, 0, 0); for (const [x, y, z, r] of [[0, -.2, .12, .19], [-.13, -.13, .13, .13], [.13, -.13, .13, .13], [-.21, -.03, .04, .1], [.21, -.03, .04, .1], [0, -.34, .11, .13], [-.09, -.29, .13, .12], [.09, -.29, .13, .12]]) ball(h, r, mat(SNOW, .95), x, y, z);
  for (const s of [-1, 1]) { const m = ball(h, .08, mat('#ffffff', .9), s * .075, -.07, .25); m.scale.set(1.35, .6, .7); m.rotation.z = -s * .35; eyes.push(ball(h, .032, '#2a1a22', s * .085, .06, .235)); const c = ball(h, .06, '#ff7d8e', s * .15, -.015, .195); c.scale.z = .5; const w = ball(h, .05, SNOW, s * .09, .13, .215); w.scale.set(1.3, .5, .6); }
  ball(h, .058, '#ff5d6c', 0, 0, .27); const hat = group(h, 0, .16, -.02); hat.rotation.set(-.15, 0, .12); put(hat, new T.TorusGeometry(.215, .07, 10, 28), mat(SNOW, .95)).rotation.x = Math.PI / 2; cone(hat, .22, .34, RED, 0, .17, 0); const flop = group(hat, 0, .28, 0); flop.rotation.z = -1; cone(flop, .1, .32, RED, 0, .1, 0); ball(flop, .085, SNOW, 0, .28, 0);
  Object.assign(g.userData, { body: b, head: h, arms, legs, eyes, flop }); return g;
};

M.reindeer = (p, red) => {
  const g = group(p), F = '#a8683f', D = '#7a4629', b = group(g); const t = ball(b, .3, F, 0, .82, 0); t.scale.set(.85, .85, 1.5); ball(b, .1, '#f3dcc0', 0, .94, -.46); ball(b, .22, F, 0, .85, .28);
  const n = cyl(b, .11, .16, .5, F, 0, 1.12, .42); n.rotation.x = .55; const h = group(b, 0, 1.38, .58); const k = ball(h, .17, F, 0, 0, 0); k.scale.z = 1.15; const s0 = ball(h, .12, '#d9a87c', 0, -.05, .16); s0.scale.z = 1.2; ball(h, red ? .075 : .05, red ? glow('#ff3b3b', 1.6) : DARK, 0, -.01, .31);
  for (const s of [-1, 1]) { ball(h, .026, DARK, s * .09, .05, .13); const e = ball(h, .075, F, s * .19, .07, -.06); e.scale.set(1.4, .6, .5); const a = group(h, s * .08, .13, -.04); a.rotation.z = -s * .45; cyl(a, .018, .026, .4, '#e9cfa6', 0, .2, 0); for (const [y, q, l] of [[.16, 1, .2], [.3, -1, .16]]) { const c = cyl(a, .012, .018, l, '#e9cfa6', s * q * .06, y + .06, .02); c.rotation.z = -s * q * .9; } }
  const legs = []; for (const z of [.3, -.32]) { const l = group(b, 0, .72, z); legs.push(l); for (const s of [-1, 1]) { cyl(l, .05, .04, .58, F, s * .13, -.3, 0); cyl(l, .055, .06, .1, D, s * .13, -.6, 0); } }
  const c = put(b, new T.TorusGeometry(.27, .035, 8, 24), RED, 0, .88, .16); c.scale.set(.95, 1.02, 1); for (let i = 0; i < 5; i++) ball(b, .035, GOLD, .25 * Math.sin(i - 2), .88 - .27 * Math.cos(i - 2) * .95, .2); Object.assign(g.userData, { body: b, legs, head: h }); return g;
};

M.sleigh = p => { // faces +z
  const g = group(p); box(g, 1.3, .2, 2.1, RED, 0, .45, 0, .08); for (const s of [-1, 1]) { const w = box(g, .1, .55, 2, RED, s * .63, .72, -.05, .05); w.rotation.z = -s * .08; box(g, .14, .07, 2.06, GOLD, s * .66, 1.0, -.05, .03); const r = box(g, .08, .08, 2.7, GOLD, s * .5, .1, .05, .03); for (const z of [-.7, .7]) cyl(g, .03, .03, .34, GOLD, s * .5, .26, z); const c = put(g, new T.TorusGeometry(.28, .04, 8, 24, Math.PI * 1.35), GOLD, s * .5, .38, 1.4); c.rotation.y = -Math.PI / 2; c.rotation.x = 0; c.rotation.z = -Math.PI / 2; ball(g, .09, GOLD, s * .66, 1.05, .98); }
  box(g, 1.3, .95, .12, RED, 0, .92, -1.02, .05); box(g, 1.36, .08, .16, GOLD, 0, 1.4, -1.02, .03); const f = box(g, 1.3, .62, .12, RED, 0, .74, .98, .05); f.rotation.x = .25; box(g, 1.1, .2, .5, '#fff0dc', 0, .68, .1, .08);
  for (let i = 0; i < 9; i++) for (const s of [-1, 1]) ball(g, .04, glow(['#ffd34d', '#ff8fbd', '#7fe0ff'][i % 3], 1.3), s * .72, .86 + .05 * Math.sin(i * 1.4), -.95 + i * .23);
  const sack = group(g, 0, .7, -.68); const k = ball(sack, .45, mat('#b87a48', .95), 0, .25, 0); k.scale.set(1.2, 1, .8); for (let i = 0; i < 5; i++) M.present(sack, i % 3, .2 + .03 * i).position.set(-.36 + i * .18, .62 + (i % 2) * .1, .04 * (i % 3)); g.userData.sack = sack; return g;
};

// The three kinds of present, told apart by color and by shape
M.KINDS = [{ name: 'heart', color: '#ec4c86', ribbon: '#fff3f3', path: 'M12 21C5 15 2 11.5 2 7.8 2 4.8 4.3 3 6.8 3 9 3 11 4.2 12 6.2 13 4.2 15 3 17.2 3 19.7 3 22 4.8 22 7.8 22 11.5 19 15 12 21z' }, { name: 'star', color: '#f5a81c', ribbon: '#fff3f3', path: 'M12 1.5l3.2 6.9 7.5.9-5.5 5.1 1.5 7.4L12 18.1l-6.7 3.7 1.5-7.4L1.300 9.300l7.500-.9z' }, { name: 'tree', color: '#1fa08c', ribbon: '#fff3f3', path: 'M12 1l6 8h-3l5 7h-6.500v6h-3v-6H4l5-7H6z' }];
M.present = (p, kind, size) => { const g = group(p), K = M.KINDS[kind]; put(g, new T.BoxGeometry(size, size, size), K.color); put(g, new T.BoxGeometry(size * 1.04, size * 1.04, size * .22), K.ribbon); put(g, new T.BoxGeometry(size * .22, size * 1.04, size * 1.04), K.ribbon); for (const s of [-1, 1]) { const b = put(g, new T.SphereGeometry(size * .2, 10, 8), K.ribbon, s * size * .17, size * .6, 0); b.scale.y = .6; } return g; };

// Each gun trades distance, accuracy and reload time against the others
M.GUNS = {
  slingshot: { name: 'Slingshot', range: 36, spread: .5, reload: .55, shots: 1, bars: [2, 5, 5], icon: 'M7 3v5c0 3 5 3 5 6v8M17 3v5c0 3-5 3-5 6M7 4q5 5 10 0' },
  shotgun: { name: 'Shotgun', range: 42, spread: 3.2, reload: 1.1, shots: 4, bars: [3, 1, 3], icon: 'M2 9h15M2 12h15M17 8v5l5 5v-6l-5-4zM12 12v3' },
  cannon: { name: 'Cannon', range: 68, spread: 2.1, reload: .95, shots: 1, bars: [4, 2, 4], icon: 'M3 8l13 1q5 1 5 4t-5 4L3 16zM9 17a3 3 0 1 0 6 0' },
  sniper: { name: 'Sniper', range: 95, spread: .25, reload: 2.1, shots: 1, bars: [5, 5, 1], icon: 'M1 12h16l5 5v-6l-4-2H1zM8 5h7v3H8z' }
};
M.gun = (p, kind) => { // points down +z
  const g = group(p), S = '#6b5b7d', W = '#a05a35', tube = (r, l, m, x, y, z, r2 = r) => { const c = cyl(g, r, r2, l, m, x, y, z); c.rotation.x = Math.PI / 2; return c; };
  if (kind === 'slingshot') { cyl(g, .05, .06, .4, W, 0, -.05, 0); for (const s of [-1, 1]) { const c = cyl(g, .04, .05, .4, W, s * .12, .28, 0); c.rotation.z = -s * .55; ball(g, .055, PINK, s * .22, .45, 0); const e = cyl(g, .015, .015, .4, PINK, s * .11, .44, -.16); e.rotation.set(1.1, 0, s * .55); } }
  if (kind === 'shotgun') { for (const s of [-1, 1]) tube(.06, .95, S, s * .065, .14, .35); box(g, .2, .2, .3, W, 0, .1, -.15, .05); const c = box(g, .13, .2, .45, W, 0, -.02, -.45, .05); c.rotation.x = -.35; }
  if (kind === 'cannon') { tube(.2, 1, PINK, 0, .18, .25, .26); tube(.235, .1, GOLD, 0, .18, .74); tube(.15, .03, DARK, 0, .18, .8); ball(g, .26, PINK, 0, .18, -.25); ball(g, .08, GOLD, 0, .18, -.52); }
  if (kind === 'sniper') { tube(.04, 1.6, S, 0, .14, .6); tube(.06, .14, GOLD, 0, .14, 1.4); box(g, .13, .17, .6, W, 0, .1, -.1, .05); const c = box(g, .1, .2, .4, W, 0, .0, -.5, .05); c.rotation.x = -.25; tube(.065, .4, DARK, 0, .3, .05); tube(.05, .02, glow('#7fe0ff', 1), 0, .3, -.16); }
  return g;
};

// Turns a group of simple shapes into one or two meshes, so a whole town stays quick to draw
M.bake = g => {
  g.updateMatrixWorld(true); const inv = g.matrixWorld.clone().invert(), sets = [{ p: [], n: [], c: [] }, { p: [], n: [], c: [] }], m4 = new T.Matrix4();
  g.traverse(o => { if (!o.isMesh) return; const geo = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone(); geo.applyMatrix4(m4.multiplyMatrices(inv, o.matrixWorld)); const s = sets[o.material.emissiveIntensity && o.material.emissive && o.material.emissive.getHex() ? 1 : 0], P = geo.attributes.position, N = geo.attributes.normal, c = o.material.color; for (let i = 0; i < P.count; i++) { s.p.push(P.getX(i), P.getY(i), P.getZ(i)); s.n.push(N.getX(i), N.getY(i), N.getZ(i)); s.c.push(c.r, c.g, c.b); } });
  return sets.map((s, lamp) => { if (!s.p.length) return null; const q = new T.BufferGeometry(); q.setAttribute('position', new T.Float32BufferAttribute(s.p, 3)); q.setAttribute('normal', new T.Float32BufferAttribute(s.n, 3)); q.setAttribute('color', new T.Float32BufferAttribute(s.c, 3)); return { geo: q, lamp: !!lamp }; });
};
const LIT = new T.MeshStandardMaterial({ vertexColors: true, roughness: .75 }), LAMP = new T.MeshBasicMaterial({ vertexColors: true });
// Places many copies of a baked group. spots = [[x, y, z, turn, scale], ...]
M.scatter = (p, g, spots) => { const m4 = new T.Matrix4(), q = new T.Quaternion(), Y = new T.Vector3(0, 1, 0); return M.bake(g).filter(Boolean).map(({ geo, lamp }) => { const o = new T.InstancedMesh(geo, lamp ? LAMP : LIT, spots.length); spots.forEach(([x, y, z, r = 0, s = 1], i) => { o.setMatrixAt(i, m4.compose(new T.Vector3(x, y, z), q.setFromAxisAngle(Y, r), new T.Vector3(s, s, s))); o.setColorAt(i, new T.Color(1, 1, 1)); }); o.frustumCulled = false; o.userData.lamp = lamp; p.add(o); return o; }); };
M.soft = tex(128, 128, c => { const k = c.createRadialGradient(64, 64, 0, 64, 64, 64); k.addColorStop(0, '#fff'); k.addColorStop(.3, '#ffffff99'); k.addColorStop(1, '#fff0'); c.fillStyle = k; c.fillRect(0, 0, 128, 128); });
M.halo = (p, color, size, opacity, add = true) => { const o = new T.Sprite(new T.SpriteMaterial({ map: M.soft, color, opacity, transparent: true, depthWrite: false, fog: false, blending: add ? T.AdditiveBlending : T.NormalBlending })); o.scale.setScalar(size); p.add(o); return o; };
})();
