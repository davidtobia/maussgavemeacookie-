// The boss battle's toys and rooms: the rabbi, dreidels, latkes, the stage, the elevator shaft and the roof. Built with MODELS.
(() => {
const T = THREE, M = MODELS, { group, put, box, cyl, ball, mat, glow, tex } = M, PI = Math.PI, TAU = PI * 2;
const C = window.BOSS_CAST = {};
const GOLD = '#ffce6b', PINK = '#ec4c86', NIGHT = '#2b2350', SNOW = '#f4f0ff', SKIN = '#f5c4a2', COLORS = ['#ff5c9a', '#4f8dff', '#ffb92e', '#8f5bd0'];
const torus = (g, r, w, m, x, y, z) => { const o = put(g, new T.TorusGeometry(r, w, 10, 32), m, x, y, z); o.rotation.x = PI / 2; return o; };
const flat = (w, h, map, o) => new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map, transparent: true, ...o }));
const label = (text, w, h, size, color, back) => tex(w, h, c => { if (back) { c.fillStyle = back; c.beginPath(); c.roundRect(0, 0, w, h, h * .22); c.fill(); } c.fillStyle = color; c.font = `600 ${size}px Fredoka,system-ui,sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(text, w / 2, h / 2 + size * .05); });

// A wooden toy villain: big hat, big beard, shades and a cape
C.rabbi = p => {
  const g = group(p), b = group(g), BEARD = mat('#8d5630', .95), arms = [];
  for (const s of [-1, 1]) { const f = ball(b, .15, '#241c3a', s * .17, .1, .06); f.scale.set(1, .7, 1.4); }
  cyl(b, .25, .4, .9, NIGHT, 0, .6, 0); torus(b, .385, .035, GOLD, 0, .2, 0); box(b, .2, .62, .06, '#fff5ee', 0, .72, .29, .03).rotation.x = -.16; for (let i = 0; i < 3; i++) ball(b, .032, GOLD, 0, .5 + i * .14, .375 - i * .025);
  const cape = group(b, 0, 1.02, -.02), sheet = (r1, r2, m) => { const o = put(cape, new T.CylinderGeometry(r1, r2, 1, 28, 6, true, PI * .37, PI * 1.26), m, 0, -.5, 0); o.material.side = T.DoubleSide; return o; };
  sheet(.32, .62, new T.MeshStandardMaterial({ color: '#7a3fd0', roughness: .55 })); torus(cape, .3, .06, '#7a3fd0', 0, 0, 0); ball(cape, .06, GOLD, 0, -.02, .33);
  for (const s of [-1, 1]) { const a = group(b, s * .29, .95, 0); a.rotation.z = s * .5; arms.push(a); cyl(a, .085, .12, .42, NIGHT, 0, -.18, 0); cyl(a, .125, .125, .06, GOLD, 0, -.38, 0); ball(a, .1, '#fff5ee', 0, -.46, 0); }
  const h = group(b, 0, 1.3, .03); ball(h, .29, SKIN, 0, 0, 0);
  for (const [x, y, z, r] of [[0, -.2, .16, .2], [-.15, -.12, .13, .15], [.15, -.12, .13, .15], [-.23, 0, .03, .1], [.23, 0, .03, .1], [0, -.38, .16, .17], [-.1, -.32, .16, .14], [.1, -.32, .16, .14], [0, -.52, .15, .11]]) ball(h, r, BEARD, x, y, z);
  for (const s of [-1, 1]) { const m = ball(h, .085, BEARD, s * .08, -.075, .285); m.scale.set(1.4, .6, .7); m.rotation.z = s * .25; ball(h, .034, '#2a1a22', s * .1, .055, .27); const c = ball(h, .055, '#ff8f9e', s * .19, -.02, .21); c.scale.z = .5; const w = ball(h, .05, BEARD, s * .1, .16, .25); w.scale.set(1.5, .55, .7); w.rotation.z = s * .35; }
  ball(h, .045, '#f2a98c', 0, 0, .3);
  const shades = group(h, 0, .055, .3), K = mat('#17121c', .15); box(shades, .46, .03, .03, K, 0, .055, 0, .01); for (const s of [-1, 1]) { box(shades, .19, .13, .035, K, s * .115, 0, 0, .05); box(shades, .02, .075, .01, '#ffffff', s * .115 - .035, .008, .021, .004).rotation.z = -.5; box(shades, .02, .025, .24, K, s * .23, .05, -.11, .008); }
  const hat = group(h, 0, .2, -.02); hat.rotation.x = -.1; cyl(hat, .47, .47, .045, '#241c3a', 0, 0, 0); torus(hat, .465, .024, '#241c3a', 0, 0, 0); cyl(hat, .27, .3, .3, '#241c3a', 0, .16, 0); cyl(hat, .303, .31, .075, PINK, 0, .06, 0);
  const bolt = new T.Shape([[.02, .13], [-.07, -.02], [-.01, -.02], [-.03, -.13], [.07, .03], [.01, .03]].map(q => new T.Vector2(...q))); put(hat, new T.ExtrudeGeometry(bolt, { depth: .02, bevelEnabled: false }), glow(GOLD, .5), 0, .13, .295);
  const pan = group(arms[0], 0, -.46, .05); { const f = group(pan, 0, 0, .5); cyl(f, .33, .27, .09, '#3a3344', 0, 0, 0); cyl(f, .28, .28, .02, '#17121c', 0, .045, 0); const q = cyl(pan, .035, .035, .4, '#b5683c', 0, 0, .1); q.rotation.x = PI / 2; } pan.visible = false;
  const stars = group(h, 0, .72, 0); for (let i = 0; i < 5; i++) { const a = i * TAU / 5; put(stars, new T.OctahedronGeometry(.07), glow(GOLD, 1.3), .42 * Math.cos(a), 0, .42 * Math.sin(a)); } stars.visible = false;
  Object.assign(g.userData, { body: b, head: h, arms, cape, hat, shades, pan, stars }); return g;
};

// Dreidels balance on their point at y = 0. userData.tilt leans one over, userData.top spins it
const square = g => { const p = g.attributes.position, u = g.attributes.uv, n = p.count / 6; for (let i = 0; i < p.count; i++) { const f = i / n | 0; if (f === 2 || f === 3) continue; u.setXY(i, .5 + [-p.getZ(i), p.getZ(i), 0, 0, p.getX(i), -p.getX(i)][f] / .52, .5 + p.getY(i) / .5); } return g; }; // letters lie flat on the rounded sides
let dreidels, latke;
C.dreidel = (p, i, size = 1) => {
  dreidels ||= COLORS.map(c => {
    const g = new T.Group(), side = ['נ', 'ג', 'ה', 'ש'].map(l => new T.MeshStandardMaterial({ roughness: .4, map: tex(128, 128, x => { x.fillStyle = c; x.fillRect(0, 0, 128, 128); x.fillStyle = '#fff6ea'; x.font = '700 96px Arial,sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(l, 64, 70); }) })), m = mat(c, .4);
    put(g, square(M.rounded(.52, .5, .52, .05)), [side[0], side[1], m, m, side[2], side[3]], 0, .54, 0); const k = put(g, new T.ConeGeometry(.35, .3, 4), m, 0, .15, 0); k.rotation.set(PI, PI / 4, 0); cyl(g, .05, .05, .3, '#fff0dc', 0, .92, 0); ball(g, .06, '#fff0dc', 0, 1.07, 0); return g;
  });
  const g = group(p), tilt = group(g), top = dreidels[i % 4].clone(); tilt.add(top); g.scale.setScalar(size); Object.assign(g.userData, { tilt, top }); return g;
};
C.latke = p => {
  if (!latke) { latke = new T.Group(); const geo = new T.CylinderGeometry(.4, .37, .13, 22, 1), a = geo.attributes.position; for (let i = 0; i < a.count; i++) { const n = Math.round(Math.atan2(a.getZ(i), a.getX(i)) / TAU * 22), k = Math.hypot(a.getX(i), a.getZ(i)) > .1 ? 1 + .09 * Math.sin(n * 2.4) : 1; a.setX(i, a.getX(i) * k); a.setZ(i, a.getZ(i) * k); } geo.computeVertexNormals(); put(latke, geo, mat('#dd9a3c', .8));
    for (let i = 0; i < 16; i++) { const q = i * 2.4, r = .33 * Math.sqrt(i / 16), o = put(latke, new T.BoxGeometry(.17, .03, .035), ['#a8621f', '#f3c266', '#bd7527'][i % 3], r * Math.cos(q), i % 2 ? .07 : -.07, r * Math.sin(q)); o.rotation.y = i * 1.9; } ball(latke, .1, '#fffaf3', .02, .09, 0).scale.y = .5; }
  const g = group(p); g.add(latke.clone()); return g;
};

C.lights = (scene, x = -4, y = 9, z = 8) => { const k = new T.DirectionalLight('#ffe6d0', 1.9); k.position.set(x, y, z); k.castShadow = true; k.shadow.mapSize.set(1024, 1024); Object.assign(k.shadow.camera, { left: -6, right: 6, top: 7, bottom: -7, near: 1, far: 30 }); k.shadow.normalBias = .04; scene.add(new T.HemisphereLight('#ffe6f0', '#8a5aa0', 1.65), k, k.target); return k; };
C.snow = (scene, w, h, d) => { const n = 220, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set([(Math.random() - .5) * w, Math.random() * h, (Math.random() - .5) * d], i * 3); const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.BufferAttribute(a, 3)); const o = new T.Points(geo, new T.PointsMaterial({ map: M.soft, color: '#ffffff', size: .16, transparent: true, depthWrite: false })); o.frustumCulled = false; scene.add(o); return (dt, t) => { for (let i = 0; i < n; i++) { a[i * 3 + 1] -= dt * (.6 + i % 5 * .16); a[i * 3] += Math.sin(t + i) * dt * .2; if (a[i * 3 + 1] < 0) a[i * 3 + 1] = h; } geo.attributes.position.needsUpdate = true; }; };
const night = tex(16, 256, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#1d1240'); g.addColorStop(.6, '#4a2a72'); g.addColorStop(1, '#8d4a8a'); c.fillStyle = g; c.fillRect(0, 0, w, h); });
C.night = night;

C.stage = scene => {
  scene.background = night; const tiles = tex(512, 512, c => { for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { c.fillStyle = (i + j) % 2 ? '#ffc6d6' : '#ff9dbb'; c.fillRect(i * 64, j * 64, 64, 64); c.strokeStyle = '#ffffff55'; c.strokeRect(i * 64 + 1, j * 64 + 1, 62, 62); } });
  const floor = put(scene, new T.CylinderGeometry(8.2, 8.2, .4, 64), [mat('#c23a72'), new T.MeshStandardMaterial({ map: tiles, roughness: .45 }), mat('#c23a72')], 0, -.2, 0); floor.scale.z = 1.05; const rim = torus(scene, 8.2, .16, GOLD, 0, -.03, 0); rim.scale.y = 1.05;
  const stripe = tex(256, 8, c => { for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? '#6a3fa0' : '#5a3390'; c.fillRect(i * 32, 0, 32, 8); } }, [3, 1]); put(scene, new T.BoxGeometry(14, 6.4, .3), new T.MeshStandardMaterial({ map: stripe, roughness: .8 }), 0, 3.1, -6.6); box(scene, 14.3, .26, .55, SNOW, 0, 6.38, -6.6, .1); box(scene, 14, .3, .12, GOLD, 0, .15, -6.4, .04);
  const lift = group(scene, 0, 0, -6.4), glowIn = new T.MeshBasicMaterial({ color: '#fff0b8' }); put(lift, new T.PlaneGeometry(1.9, 2.6), glowIn, 0, 1.35, .06).castShadow = false;
  for (const s of [-1, 1]) box(lift, .3, 3, .5, GOLD, s * 1.12, 1.5, .1, .08); box(lift, 2.7, .36, .56, GOLD, 0, 2.86, .1, .1); const doors = [-1, 1].map(s => { const o = group(lift, s * .485, 1.33, .16); box(o, .95, 2.62, .08, '#ff7fae', 0, 0, 0, .03); box(o, .62, 1.9, .03, '#ffc6d6', 0, 0, .05, .02); return o; });
  const dial = group(lift, 0, 3.12, .2), face = put(dial, new T.CircleGeometry(.62, 32, 0, PI), '#fff5e0', 0, 0, .1); face.castShadow = false; const ring = put(dial, new T.TorusGeometry(.64, .06, 10, 32, PI), GOLD, 0, 0, .1); for (let i = 0; i < 7; i++) { const a = i * PI / 6; ball(dial, .035, PINK, .48 * Math.cos(a), .48 * Math.sin(a), .12); } const arrow = group(dial, 0, .02, .14); box(arrow, .05, .5, .03, '#59203f', 0, .22, 0, .01); arrow.rotation.z = PI / 2 - .1;
  for (const s of [-1, 1]) { const d = C.dreidel(scene, s < 0 ? 1 : 0, 2.6); d.position.set(s * 3.4, .5, -5.4); d.rotation.y = -s * .3; cyl(scene, .7, .8, .5, GOLD, s * 3.4, .25, -5.4); const stack = group(scene, s * 5.1, 0, -4.2); cyl(stack, .6, .45, .1, '#ffffff', 0, .05, 0); for (let i = 0; i < 6; i++) C.latke(stack).position.set(Math.sin(i * 2) * .07, .16 + i * .13, Math.cos(i * 3) * .07); }
  for (let i = 0; i < 26; i++) { const u = i / 25, x = -6.6 + u * 13.2, y = 5.5 - .5 * Math.abs(Math.sin(u * PI * 4)); const o = ball(scene, .085, glow(['#ffd34d', '#ff8fbd', '#7fe0ff'][i % 3], 1.4), x, y, -6.3); o.castShadow = false; }
  for (let i = 0; i < 20; i++) { const a = PI * .12 + i / 19 * PI * .76; for (const s of [-1, 1]) if (i % 2) { const o = ball(scene, .3 + i % 3 * .08, mat(SNOW, .95), s * 8.1 * Math.sin(a), 0, -8.4 * Math.cos(a)); o.scale.y = .6; } }
  return { lift, doors, arrow };
};

C.shaft = (scene, F, N) => {
  scene.background = new T.Color('#2b1b52'); scene.fog = new T.Fog('#2b1b52', 9, 19); const H = (N + 3) * F, brick = tex(256, 256, c => { c.fillStyle = '#7c4a9a'; c.fillRect(0, 0, 256, 256); for (let r = 0; r < 8; r++) for (let i = -1; i < 4; i++) { c.fillStyle = ['#9a5cb4', '#a364bb', '#9156ab'][(r * 2 + i + 3) % 3]; c.beginPath(); c.roundRect(i * 64 + r % 2 * 32 + 2, r * 32 + 2, 60, 28, 5); c.fill(); } }), wall = (w, x, z, ry) => { const t = brick.clone(); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(w / 2.2, H / 2.2); const o = put(scene, new T.PlaneGeometry(w, H), new T.MeshStandardMaterial({ map: t, roughness: .85 }), x, H / 2 - F, z); o.rotation.y = ry; o.castShadow = false; };
  wall(4.8, 0, -1.3, 0); wall(9, -2.35, 3, PI / 2); wall(9, 2.35, 3, -PI / 2);
  for (let i = 0; i <= N; i++) { const g = group(scene, 0, i * F, -1.25); box(g, 4.7, .14, .3, GOLD, 0, 0, .05, .04); box(g, 1.7, 1.95, .1, '#c23a72', 0, 1.08, 0, .04); for (const s of [-1, 1]) { box(g, .7, 1.75, .07, '#ff7fae', s * .37, 1.02, .06, .03); const o = ball(g, .1, glow('#ffdf9a', 1.6), s * 1.75, 1.5, .12); o.castShadow = false; M.halo(g, '#ffb870', 1.3, .4).position.set(s * 1.75, 1.5, .25); } const n = flat(.62, .4, label(i + 1, 124, 80, 62, '#59203f', '#fff3f3')); n.position.set(1.35, .8, .12); g.add(n); const m = n.clone(); m.position.x = -1.35; g.add(m); }
  const twist = tex(32, 64, c => { c.fillStyle = '#fff0dc'; c.fillRect(0, 0, 32, 64); c.strokeStyle = '#ff5c9a'; c.lineWidth = 12; for (const y of [-32, 0, 32, 64, 96]) { c.beginPath(); c.moveTo(-4, y + 20); c.lineTo(36, y - 20); c.stroke(); } }, [1, H * 3]), ropes = [-2, -1, 0, 1, 2].map(s => put(scene, new T.CylinderGeometry(.06, .06, H, 12), new T.MeshStandardMaterial({ map: twist, roughness: .8 }), s * .65, H / 2 - F, 0)); ropes.forEach(o => o.userData.x = o.position.x);
  // Nooks on the side walls to hide in, left and right by turns: a floor, a dark back and a little snowy roof
  const deep = mat('#3a2263', .9), snowy = mat(SNOW, .95), trim = mat(GOLD, .6), roofM = mat(PINK, .6), nooks = []; for (let i = 0; i < (N - 1) * 2; i++) { const side = i % 2 ? 1 : -1, y = .6 + F / 2 * (i + 1), g = group(scene, side * 2.06, y, 0); box(g, .74, .12, .86, trim, 0, -.06, 0, .03); box(g, .7, 1.74, .06, deep, 0, .86, -.4, .02); box(g, .78, .12, .94, roofM, 0, 1.78, 0, .04); box(g, .8, .1, .9, snowy, 0, 1.87, -.02, .05); const halo = M.halo(g, '#ffd27a', 1.7, .35); halo.position.set(0, .9, -.3); nooks.push({ g, y, side, halo, gone: 0 }); }
  const car = group(scene), under = '#e2a83e'; box(car, 3.7, .24, 2, under, 0, .12, 0, .06); box(car, 3.6, 2.5, 1.9, '#ff7fae', 0, 1.5, 0, .1); for (const s of [-1, 1]) { box(car, .2, 2.6, 2, GOLD, s * 1.72, 1.5, 0, .06); cyl(car, .13, .13, .3, GOLD, s * 1.3, -.05, 0); } const hole = put(car, new T.CylinderGeometry(.6, .6, .05, 28), new T.MeshBasicMaterial({ color: '#fff0b8' }), 0, -.01, .2); hole.castShadow = false; torus(car, .62, .06, '#c23a72', 0, -.02, .2); M.halo(car, '#ffe08a', 3, .5).position.set(0, -.3, .3);
  return { car, ropes, nooks };
};

// The wooden penguin from the North Pole, in his vest and helmet: the same as in the main game's arrive.js and war.js, without the bazooka
C.penguin = p => {
  const wood = (color, dark) => new T.MeshStandardMaterial({ roughness: .55, map: tex(256, 256, (g, w, h) => { g.fillStyle = color; g.fillRect(0, 0, w, h); g.strokeStyle = dark; g.lineWidth = 3; for (let i = 0; i < 17; i++) { g.globalAlpha = .2 + (i * 7 % 5) * .1; g.beginPath(); for (let y = 0; y <= h; y += 8) g.lineTo(i * 16 + 5 * Math.sin(y * .03 + i * 1.7) + (i % 5 === 2 ? 5 * Math.sin(y * .012) : 0), y); g.stroke(); } }) }), lathe = (q, pts, m) => put(q, new T.LatheGeometry(pts.map(v => new T.Vector2(...v)), 28), m, 0, 0, 0);
  const OAK = wood('#d9a05f', '#8a5528'), INK = wood('#33405e', '#141b30'), CREAM = wood('#fbe7c4', '#c99a5c'), CARROT = wood('#ff9a3d', '#b85a14'), OLIVE = mat('#5d6b3a', .85), DEEP = mat('#3f4a2a', .85), pen = group(p), hull = group(pen, 0, .1, 0);
  lathe(hull, [[0, 0], [.27, 0], [.33, .1], [.35, .28], [.31, .5], [.22, .64], [0, .66]], INK); ball(hull, .29, CREAM, 0, .3, .13).scale.set(.86, 1.02, .82); const head = group(hull, 0, .72, .02); ball(head, .24, INK, 0, .06, 0); for (const s of [-1, 1]) { ball(head, .125, CREAM, s * .085, .07, .15).scale.z = .75; ball(head, .036, '#1c1420', s * .085, .1, .243); ball(head, .013, '#ffffff', s * .085 + .012, .115, .272); }
  put(head, new T.ConeGeometry(.07, .17, 4), CARROT, 0, 0, .29).rotation.x = PI / 2; const under = put(head, new T.ConeGeometry(.055, .12, 4), CARROT, 0, -.035, .27); under.rotation.x = PI / 2 + .25; torus(hull, .225, .045, '#d62f72', 0, .63, 0); box(hull, .1, .26, .05, '#d62f72', .13, .5, .27, .02).rotation.z = .12;
  const wings = [-1, 1].map(s => { const w = group(hull, s * .32, .52, 0); put(w, M.rounded(.07, .4, .2, .03), OAK, 0, -.17, 0); ball(w, .035, GOLD, s * .045, 0, 0); return w; }), feet = [-1, 1].map(s => { const f = group(pen, s * .13, .05, .05); put(f, M.rounded(.17, .07, .3, .03), CARROT, 0, 0, .04); return f; });
  lathe(hull, [[.345, .08], [.372, .14], [.39, .28], [.355, .46], [.29, .56]], new T.MeshStandardMaterial({ color: '#5d6b3a', roughness: .85, side: T.DoubleSide })); torus(hull, .385, .03, DEEP, 0, .2, 0); for (const x of [-.19, 0, .19]) box(hull, .13, .13, .08, DEEP, x, .27, .37 - Math.abs(x) * .35, .025).rotation.y = x * 2.4; box(hull, .22, .1, .03, '#7d8c50', 0, .43, .335, .015).rotation.x = -.35;
  put(head, new T.SphereGeometry(.278, 26, 12, 0, TAU, 0, PI / 2), OLIVE, 0, .1, -.01).scale.y = .95; torus(head, .278, .022, DEEP, 0, .1, -.01); for (const [x, y, z, r] of [[.13, .27, .17, .06], [-.12, .3, .13, .07], [-.21, .2, .1, .05], [.03, .355, .06, .06], [.22, .2, -.02, .06]]) ball(head, r, DEEP, x, y, z).scale.setScalar(.8); for (const s of [-1, 1]) for (const k of [0, 1]) box(head, .075, .016, .012, '#1c1420', s * .135, -.035 - .032 * k, .215, .004).rotation.y = s * .5;
  pen.scale.setScalar(1.12); Object.assign(pen.userData, { hull, head, under, wings, feet }); return pen;
};
// Help on the ropes: a heart, or two arrows pointing up
C.help = (p, kind) => {
  const g = group(p), heart = kind === 'heart', s = new T.Shape(); if (heart) { s.moveTo(0, -.24); s.bezierCurveTo(-.36, .02, -.27, .27, -.13, .25); s.bezierCurveTo(-.05, .25, 0, .18, 0, .13); s.bezierCurveTo(0, .18, .05, .25, .13, .25); s.bezierCurveTo(.27, .27, .36, .02, 0, -.24); } else [[-.25, -.12], [0, .13], [.25, -.12], [.25, .02], [0, .27], [-.25, .02]].forEach((v, i) => i ? s.lineTo(...v) : s.moveTo(...v));
  const geo = new T.ExtrudeGeometry(s, { depth: .08, bevelEnabled: true, bevelSize: .025, bevelThickness: .03, bevelSegments: 3, curveSegments: 10 }), m = heart ? glow('#ff1f4f', .45) : glow('#10c98f', .5); for (const y of heart ? [0] : [.03, -.2]) put(g, geo, m, 0, y, -.04).castShadow = false; M.halo(g, heart ? '#ffd98a' : '#8dffe6', 1.6, .8).position.z = -.12; return g;
};
C.roof = scene => {
  scene.background = night; scene.fog = new T.Fog('#8d4a8a', 26, 70); put(scene, new T.CylinderGeometry(6, 6, .5, 48), mat(SNOW, .95), 0, -.25, 0); put(scene, new T.CylinderGeometry(5.8, 5.8, 12, 48), mat('#a8395c', .9), 0, -6.4, 0).castShadow = false;
  const hut = group(scene, -1.2, 0, -3.4); box(hut, 2.6, 2.5, 1.8, '#b8476c', 0, 1.25, 0, .06); box(hut, 2.9, .24, 2.1, SNOW, 0, 2.58, 0, .1); box(hut, 1.5, 2, .1, GOLD, 0, 1, .92, .05); for (const s of [-1, 1]) box(hut, .62, 1.8, .06, '#ff7fae', s * .33, .95, .97, .02);
  const moon = put(scene, new T.CircleGeometry(3, 40), new T.MeshBasicMaterial({ color: '#fff3c9', fog: false }), 9, 17, -45); moon.castShadow = false; M.halo(scene, '#ffd9a0', 16, .45).position.set(9, 17, -46);
  let s = 5; const R = () => (s = s * 16807 % 2147483647) / 2147483647; for (let i = 0; i < 26; i++) { const w = 2.5 + R() * 2, h = 9 + R() * 11, t = tex(64, 128, c => { c.fillStyle = '#4b2c6e'; c.fillRect(0, 0, 64, 128); for (let y = 0; y < 9; y++) for (let x = 0; x < 4; x++) { c.fillStyle = R() > .45 ? '#ffd79a' : '#2f1d50'; c.fillRect(6 + x * 14, 6 + y * 14, 8, 8); } }), m = new T.MeshBasicMaterial({ map: t }), top = new T.MeshBasicMaterial({ color: '#c3b6e4' }), o = put(scene, new T.BoxGeometry(w, h, w), [m, m, top, m, m, m], -26 + (i % 13) * 4.2 + R(), h / 2 - 13, -15 - (i / 13 | 0) * 9 - R() * 3); o.castShadow = o.receiveShadow = false; }
  // Who comes to fetch him, hidden until he is tied up
  const pen = C.penguin(scene), santa = M.santa(scene); santa.scale.setScalar(1.15); pen.visible = santa.visible = false;
  return { pen, santa };
};
// Rope loops that go round him one at a time, then a bow
C.loops = p => { const g = group(p), m = new T.MeshStandardMaterial({ color: '#fff0dc', roughness: .7 }), q = mat('#ff5c9a'); for (let i = 0; i < 6; i++) { const y = .3 + i * .13, r = .53 - i * .012, o = torus(g, r, .055, i % 2 ? q : m, 0, y, 0); o.rotation.y = (i % 2 ? 1 : -1) * .06; o.visible = false; } const bow = group(g, 0, .78, .58); for (const s of [-1, 1]) { const l = put(bow, new T.TorusGeometry(.15, .05, 8, 20), q, s * .17, .03, 0); l.scale.y = .7; l.rotation.z = s * .3; const e = cyl(bow, .045, .045, .3, q, s * .1, -.17, 0); e.rotation.z = s * .4; } ball(bow, .08, q, 0, 0, .02); bow.visible = false; g.userData.bow = bow; return g; };
})();
