// The opening: a throw from the clouds, a flight over New York, and a torn poem.
(() => {
const T = THREE, M = MODELS, $ = id => document.getElementById(id), V = (x, y, z) => new T.Vector3(x, y, z), ease = t => t * t * (3 - 2 * t), clamp = T.MathUtils.clamp;
const START = -236, GATE = -34, SLOT = V(.95, 1.66, -3.6); // where the throw happens, where the gust takes over, the open corner of the window
const rail = z => { const k = clamp((z - START) / (GATE - START), 0, 1); return V(5 * Math.sin(z * .035) * (1 - k), 68 - 50 * k ** 1.15, z); };
let s = 5; const R = () => (s = s * 16807 % 2147483647) / 2147483647;

function paperPlane(p) {
  const g = M.group(p), ink = M.tex(256, 256, (c, w, h) => { c.fillStyle = '#fffaf0'; c.fillRect(0, 0, w, h); c.strokeStyle = '#5b4a7a'; c.lineWidth = 3; for (let y = 26; y < h; y += 24) { c.beginPath(); for (let x = 16; x < w - 20; x += 3) if (x % 48 > 6) c.lineTo(x, y + 4 * Math.sin(x * .7) * Math.sin(x * .19 + y)); else c.moveTo(x + 3, y); c.stroke(); } });
  const N = [0, .02, .68], tri = [[N, [-.035, .02, -.56], [-.52, .09, -.5]], [N, [.52, .09, -.5], [.035, .02, -.56]], [N, [0, -.2, -.56], [-.035, .02, -.56]], [N, [.035, .02, -.56], [0, -.2, -.56]]], pos = [], uv = [];
  tri.flat().forEach(([x, y, z]) => { pos.push(x, y, z); uv.push(.5 + x + y * .5, (z + .6) / 1.3); });
  const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); geo.computeVertexNormals();
  M.put(g, geo, new T.MeshStandardMaterial({ map: ink, side: T.DoubleSide, roughness: .9, emissive: '#fff', emissiveMap: ink, emissiveIntensity: .3 })); return g;
}
function mouse(p) {
  const g = M.group(p), F = '#b9a7b8', P = '#ffa9c4', K = '#2b2333', b = M.ball(g, .085, F, 0, .09, 0); b.scale.y = 1.15; M.ball(g, .06, '#efe3ea', 0, .085, .035);
  const h = M.group(g, 0, .235, .01); M.ball(h, .082, F, 0, 0, 0); const n = M.ball(h, .045, F, 0, -.015, .065); n.scale.z = 1.3; M.ball(h, .016, P, 0, -.01, .125);
  for (const k of [-1, 1]) { const e = M.cyl(h, .06, .06, .018, F, k * .085, .065, -.01); e.rotation.x = Math.PI / 2; const q = M.cyl(h, .042, .042, .022, P, k * .085, .065, -.006); q.rotation.x = Math.PI / 2; M.ball(h, .013, K, k * .036, .022, .07); M.ball(g, .026, P, k * .04, .012, .03); M.ball(g, .022, P, k * .09, .11, .04); }
  const hat = M.group(h, 0, .075, 0); hat.rotation.z = -.14; M.cyl(hat, .085, .085, .012, K, 0, 0, 0); M.cyl(hat, .058, .052, .11, K, 0, .06, 0); M.cyl(hat, .056, .055, .025, '#ec4c86', 0, .02, 0);
  M.box(g, .11, .12, .06, '#d9303f', 0, .12, -.1, .025); for (const k of [-1, 1]) M.box(g, .014, .12, .1, '#7a1f2c', k * .05, .125, -.02, .005);
  const curve = new T.CatmullRomCurve3([V(0, .04, -.08), V(.02, .02, -.17), V(-.04, .05, -.24), V(.02, .1, -.29)]); M.put(g, new T.TubeGeometry(curve, 14, .008, 6), P);
  const chute = M.group(g, 0, .2, -.08); for (let i = 0; i < 8; i++) { M.put(chute, new T.SphereGeometry(.52, 6, 8, i * Math.PI / 4, Math.PI / 4, 0, Math.PI / 2.3), new T.MeshStandardMaterial({ color: i % 2 ? '#fff5ee' : '#ec4c86', side: T.DoubleSide, roughness: .7 }), 0, .42, 0); const a = i * Math.PI / 4, l = M.cyl(chute, .003, .003, .74, '#fff5ee', Math.cos(a) * .25, .31, Math.sin(a) * .25); l.quaternion.setFromUnitVectors(V(0, 1, 0), V(Math.cos(a) * .5, .55, Math.sin(a) * .5).normalize()); }
  chute.scale.setScalar(.001); Object.assign(g.userData, { chute, hat, head: h }); return g;
}
function sleeve(p, side) {
  const g = M.group(p), a = M.group(g); M.cyl(a, .15, .24, 1.1, '#c81f33', 0, -.72, 0); for (let i = 0; i < 12; i++) { const q = i * Math.PI / 6; M.ball(a, .075, M.mat('#fffaf3', 1), Math.cos(q) * .14, -.16, Math.sin(q) * .14); }
  M.ball(a, .13, '#fffaf3', 0, -.16, 0); const m = M.ball(a, .13, '#7a4a35', 0, .02, 0); m.scale.set(.85, 1.25, .8); const t = M.ball(a, .055, '#7a4a35', side * .11, .03, .03); t.scale.y = 1.5; return g;
}
function wreath(p, at) {
  const g = M.group(p, at.x, at.y, at.z), bulbs = []; M.put(g, new T.TorusGeometry(1.45, .22, 10, 36), '#2f8a55'); for (let i = 0; i < 30; i++) { const a = i * Math.PI / 15, l = M.put(g, new T.ConeGeometry(.17, .5, 6), i % 2 ? '#3fa368' : '#2b7d4d', Math.cos(a) * 1.45, Math.sin(a) * 1.45, (i % 3 - 1) * .13); l.rotation.z = a + (i % 2 ? .6 : -2.3); }
  for (let i = 0; i < 14; i++) { const a = i * Math.PI / 7; bulbs.push(M.ball(g, .115, M.glow(['#ff5c9a', '#ffd34d', '#7fe0ff', '#fff3d0'][i % 4], 1.6), Math.cos(a) * 1.45, Math.sin(a) * 1.45, -.27)); }
  for (const k of [-1, 1]) { const b = M.ball(g, .26, '#d9303f', k * .26, -1.42, -.3); b.scale.set(1.2, .8, .5); } M.ball(g, .13, '#d9303f', 0, -1.42, -.4);
  const halo = glowSprite(g, '#ffb978', 5.5, .26); return { g, at, bulbs, halo, hit: 0 };
}
const soft = M.tex(128, 128, c => { const k = c.createRadialGradient(64, 64, 0, 64, 64, 64); k.addColorStop(0, '#fff'); k.addColorStop(.25, '#ffffff88'); k.addColorStop(1, '#fff0'); c.fillStyle = k; c.fillRect(0, 0, 128, 128); });
function glowSprite(p, color, size, opacity) { const o = new T.Sprite(new T.SpriteMaterial({ map: soft, color, opacity, transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false })); o.scale.setScalar(size); p.add(o); return o; }
function bird(p) {
  const g = M.group(p), C = '#8d95b8', b = M.ball(g, .2, C, 0, 0, 0); b.scale.set(.85, .85, 1.5); M.ball(g, .13, '#6d7bb0', 0, .13, .27); const k = M.put(g, new T.ConeGeometry(.04, .12, 8), '#ffb347', 0, .11, .43); k.rotation.x = Math.PI / 2; for (const q of [-1, 1]) M.ball(g, .025, '#2b2333', q * .07, .17, .37);
  M.box(g, .2, .03, .3, '#6d7bb0', 0, .02, -.38, .015); const wings = [-1, 1].map(q => { const w = M.group(g, q * .12, .06, 0), f = M.ball(w, .2, '#a7afd0', q * .3, 0, -.03); f.scale.set(1.7, .16, .8); return w; }); g.scale.setScalar(1.35); return { g, wings };
}
function city(p) { // blocks of New York under the flight
  const G = new T.BoxGeometry(1, 1, 1), kinds = [9, 15, 22].map((rows, n) => { const t = M.tex(128, 512, (c, w, h) => { c.fillStyle = ['#4b2c6e', '#56306e', '#3d2a6c'][n]; c.fillRect(0, 0, w, h); for (let r = 0; r < rows; r++) for (let q = 0; q < 5; q++) { c.fillStyle = R() > .45 ? (R() > .85 ? '#ffb0cf' : '#ffd79a') : '#2c1b4c'; c.fillRect(8 + q * 24, 8 + r * h / rows, 14, h / rows * .55); } }), m = new T.MeshBasicMaterial({ map: t, color: '#d6c4ea' }), top = new T.MeshBasicMaterial({ color: '#b9aadd' }); return { mats: [m, m, top, m, m, m], list: [] }; });
  for (let x = -126; x <= 126; x += 7) for (let z = -330; z < 130; z += 9) { if (Math.abs(x) < 34 && z > -32) continue; const near = Math.abs(x) < 20, tall = R(), h = 7 + tall * tall * (near ? 14 : 26), w = 4 + R() * 1.4; kinds[h < 12 ? 0 : h < 20 ? 1 : 2].list.push([x + R(), h, z + R() * 2, w, w + R() * 2]); }
  const m4 = new T.Matrix4(); for (const k of kinds) { const o = new T.InstancedMesh(G, k.mats, k.list.length); k.list.forEach(([x, h, z, w, d], i) => o.setMatrixAt(i, m4.makeScale(w, h, d).setPosition(x, h / 2 - 11.4, z))); o.frustumCulled = false; p.add(o); }
  const B = c => new T.MeshBasicMaterial({ color: c }), tier = (x, z, sizes, spire, c) => { let y = -11.4; for (const [w, h] of sizes) { const o = new T.Mesh(G, kinds[2].mats); o.scale.set(w, h, w); o.position.set(x, y + h / 2, z); p.add(o); y += h; } const o = new T.Mesh(new T.ConeGeometry(spire[0], spire[1], 12), B(c)); o.position.set(x, y + spire[1] / 2, z); p.add(o); glowSprite(p, c, 9, .7).position.set(x, y + spire[1] * .6, z); };
  tier(24, -118, [[9, 26], [7, 12], [5, 6], [2.4, 3]], [.6, 9], '#ff8fbd'); tier(-27, -84, [[8, 24], [6, 10], [4.4, 4]], [2.2, 9], '#ffe0a0');
  const road = M.tex(128, 128, (c, w) => { c.fillStyle = '#54497f'; c.fillRect(0, 0, w, w); c.fillStyle = '#ffcf8a'; for (let i = 0; i < 8; i++) { c.fillRect(i * 16 + 4, 4, 4, 3); c.fillRect(3, i * 16 + 4, 3, 4); } }, [36, 52]), gr = new T.Mesh(new T.PlaneGeometry(252, 468), new T.MeshBasicMaterial({ map: road, color: '#b7a5d6' })); gr.rotation.x = -Math.PI / 2; gr.position.set(0, -11.45, -100); p.add(gr);
}
function clouds(p) {
  const list = []; const puff = (x, y, z, r) => { for (let i = 0; i < 9; i++) { const a = (i / 8 - .5) * 2; list.push([x + a * r * 1.7 + R() * .4, y + (1 - a * a) * r * .35 * R(), z + (R() - .5) * r, r * (.45 + .5 * (1 - a * a)) * (.8 + R() * .4)]); } };
  for (let i = 0; i < 70; i++) { const z = START - 6 + R() * 150, q = rail(z), side = R() > .5 ? 1 : -1; puff(q.x + side * (9 + R() * 38), q.y - 7 + R() * 9, z, 2 + R() * 3); } for (let i = 0; i < 12; i++) { const z = START + 4 + i * 5; puff((R() - .5) * 16, rail(z).y - 7.5 - R() * 2, z, 2.6 + R() * 1.5); }
  for (let i = list.length; i--;) { const [x, y, z, r] = list[i], q = rail(z); if (Math.abs(x - q.x) < 5.5 + r && y + r * .8 > q.y - 4 && y - r * .8 < q.y + 7) list.splice(i, 1); } // keep the flight path clear
  const o = new T.InstancedMesh(new T.SphereGeometry(1, 16, 12), new T.MeshStandardMaterial({ color: '#e9dcff', roughness: 1, emissive: '#7a4f9c', emissiveIntensity: .45 }), list.length), m4 = new T.Matrix4(); list.forEach(([x, y, z, r], i) => o.setMatrixAt(i, m4.makeScale(r, r * .8, r).setPosition(x, y, z))); o.frustumCulled = false; p.add(o);
}

window.OPENING = {
  active: false, wreath,
  begin(scene, cam, canvas, onDone) {
    const O = this, sky = M.group(scene), P = { phase: 'hold', t: 0, clock: 0, z: START, off: V(0, 0, 0), vel: V(0, 0, 0), want: new T.Vector2(), stand: new T.Vector2(), boost: 0, wobble: 0, safe: 0, cheer: 9, spin: 1, yell: 0, wreaths: 0, bumps: 0, f: 0, moved: false }; O.P = P; O.active = true;
    city(sky); clouds(sky); const moon = new T.Mesh(new T.CircleGeometry(13, 48), new T.MeshBasicMaterial({ color: '#ffe9c4', fog: false, toneMapped: false })); moon.position.set(34, 96, 60); moon.rotation.y = Math.PI; sky.add(moon); glowSprite(sky, '#ffd9b0', 70, .5).position.set(34.5, 97, 63);
    const home = glowSprite(sky, '#ff4f9c', 46, .75), core = glowSprite(sky, '#ff9cc6', 14, .6); home.material.depthTest = core.material.depthTest = false; home.renderOrder = core.renderOrder = 2; home.position.set(0, 3, 0); core.position.set(0, 3, 0);
    const plane = paperPlane(sky), rider = mouse(plane); rider.position.y = .03; rider.scale.setScalar(1.25);
    plane.traverse(o => { if (o.isMesh) { o.material = o.material.clone(); o.material.transparent = true; o.renderOrder = 3; } }); // drawn after the apartment's glow, so it stays crisp
    const wreaths = []; for (let i = 0; i < 8; i++) { const z = START + 27 + i * 21, q = rail(z); wreaths.push(wreath(sky, V(q.x + [0, 3, -2.5, 2, -3.5, 0, 3, -1][i], q.y + [0, .8, -1, 1.6, 0, -1.4, .6, 0][i], z))); }
    const birds = []; for (let i = 0; i < 7; i++) for (let j = 0; j < 2 + i % 2; j++) birds.push({ ...bird(sky), z: START + 38 + i * 21 + j * 1.3, ph: i * 1.9 + j * .28, lift: j * .5 });
    const N = 260, sp = new Float32Array(N * 3), rel = []; for (let i = 0; i < N; i++) rel.push(V(R() * 24 - 12, R() * 18 - 9, R() * 34 - 4)); const sg = new T.BufferGeometry(); sg.setAttribute('position', new T.BufferAttribute(sp, 3)); const flakes = new T.Points(sg, new T.PointsMaterial({ size: .16, map: soft, transparent: true, depthWrite: false })); flakes.frustumCulled = false; sky.add(flakes);
    const streaks = []; for (let i = 0; i < 26; i++) { const o = new T.Mesh(new T.BoxGeometry(.018, .018, 1.7), new T.MeshBasicMaterial({ color: '#fff', transparent: true, opacity: 0, depthWrite: false })); o.userData.r = V(R() * 7 - 3.5, R() * 6 - 3, R() * 12 - 3); sky.add(o); streaks.push(o); }
    const eye = rail(START).add(V(0, .75, -2.3)), gaze = eye.clone().add(V(0, -.42, 3)), arms = [sleeve(sky, 1), sleeve(sky, -1)], scraps = []; arms.forEach(a => a.scale.setScalar(.72));
    const q = new T.Quaternion(), face = V(0, 0, 0), camPos = eye.clone(), camLook = gaze.clone(); cam.fov = 58; $('skip').hidden = false; $('pad').hidden = true; $('tap').hidden = false; SOUND.outdoors(true);

    // Every wreath throws out a burst: lights flying off, two rings of light, and a flash
    const sparks = [], rings = [], flash = glowSprite(sky, '#ffe2a8', 1, 0), COLORS = ['#ff5c9a', '#ffd34d', '#7fe0ff', '#fff3d0', '#7ff0a8'].map(c => new T.MeshBasicMaterial({ color: c, fog: false, toneMapped: false })), bit = new T.OctahedronGeometry(.12);
    for (let i = 0; i < 70; i++) { const o = new T.Mesh(bit, COLORS[i % 5]); o.visible = false; o.userData = { v: V(0, 0, 0), life: 0 }; sky.add(o); sparks.push(o); }
    for (let i = 0; i < 2; i++) { const o = new T.Mesh(new T.TorusGeometry(1.45, .05, 8, 48), new T.MeshBasicMaterial({ color: i ? '#ff8fbd' : '#ffe08a', transparent: true, opacity: 0, depthWrite: false, blending: T.AdditiveBlending, fog: false })); sky.add(o); rings.push(o); }
    const celebrate = w => {
      P.boost = 1; P.cheer = 0; P.spin = P.wreaths % 2 ? -1 : 1; const yells = WORDS.yells || []; if (yells.length) { P.yell = 2.1; const b = $('bubble'); b.textContent = yells[P.wreaths % yells.length]; b.hidden = true; b.className = 'yell'; } P.wreaths++; SOUND.fx('jingle'); SOUND.fx('whoosh');
      sparks.forEach((o, i) => { const a = i / 70 * Math.PI * 2, r = 1.2 + R() * .4; o.visible = true; o.position.copy(w.at).add(V(Math.cos(a) * r, Math.sin(a) * r, .4)); o.userData.v.set(Math.cos(a) * (1.5 + R() * 4), Math.sin(a) * (1.5 + R() * 4) + 1.5, 9 + R() * 9); o.userData.life = 1 + R() * .5; });
    };
    // Dragging moves the mouse around the plane; so do the arrow keys
    const keys = {}, down = { on: false, x: 0, y: 0 }, listen = (o, e, f) => { o.addEventListener(e, f); O.off.push(() => o.removeEventListener(e, f)); }; O.off = [];
    const aimAt = (x, y) => { P.want.set(clamp(x, -1, 1), clamp(y, -1, 1)); if (P.want.length() > .3) P.moved = true; };
    listen(canvas, 'pointerdown', e => { if (P.phase === 'hold') { P.phase = 'throw'; P.t = 0; $('tap').hidden = true; } Object.assign(down, { on: true, x: e.clientX, y: e.clientY }); try { canvas.setPointerCapture(e.pointerId); } catch { /* a synthetic pointer */ } });
    listen(canvas, 'pointermove', e => { if (down.on && P.phase === 'fly') aimAt((e.clientX - down.x) / 70, (e.clientY - down.y) / 70); });
    for (const e of ['pointerup', 'pointercancel']) listen(canvas, e, () => { down.on = false; P.want.set(0, 0); });
    const key = on => e => { if (/^(Arrow|Key[WASD])/.test(e.code)) { keys[e.code] = on; if (P.phase === 'fly') { const k = (...c) => c.some(c => keys[c]) ? 1 : 0; aimAt(k('ArrowRight', 'KeyD') - k('ArrowLeft', 'KeyA'), k('ArrowDown', 'KeyS') - k('ArrowUp', 'KeyW')); } } else if (on && P.phase === 'hold') { P.phase = 'throw'; P.t = 0; $('tap').hidden = true; } };
    listen(window, 'keydown', key(true)); listen(window, 'keyup', key(false));

    const pose = (at, dir, roll) => { plane.position.copy(at); face.copy(at).add(dir); plane.lookAt(face); plane.rotateZ(roll); };
    const chase = (d, k, back = 3.4, up = 1.25) => { camPos.lerp(plane.position.clone().add(V(0, up, -back)), Math.min(1, d * k)); camLook.lerp(plane.position.clone().add(V(0, -.55, 5)), Math.min(1, d * k * 1.4)); };
    const path = new T.CatmullRomCurve3([V(0, 0, 0), V(1, 12.5, -23), V(1.1, 7, -13), V(.98, 2.6, -6.6), SLOT.clone()]);
    const finish = () => { O.off.forEach(f => f()); scene.remove(sky); sky.traverse(o => { if (o.geometry) o.geometry.dispose(); }); O.active = false; for (const n of ['skip', 'pad', 'tap', 'bubble', 'poem']) $(n).hidden = true; cam.fov = 26; onDone(); };
    const read = () => { P.phase = 'read'; P.t = 0; $('bubble').hidden = $('pad').hidden = $('tap').hidden = $('skip').hidden = true; $('verse').textContent = (WORDS.poem || []).join('\n'); $('poem').hidden = false; $('poem').focus(); SOUND.outdoors(false); };
    $('poem').onclick = finish; $('skip').onclick = read; O.skip = read; O.birds = birds; O.plane = plane; O.wreaths = wreaths;

    O.step = d => {
      P.clock += d; P.t += d; const t = P.clock, A = P.phase;
      if (A === 'hold' || A === 'throw') {
        const u = A === 'throw' ? P.t : 0, pull = u < .55 ? ease(u / .55) : Math.max(0, 1 - (u - .55) / .16), push = clamp((u - .55) / .2, 0, 1), at = eye.clone().add(V(-.12 + .05 * Math.sin(t * .9), -.5 + .03 * Math.sin(t * 1.7) + pull * .2, 2.05 - pull * .55 + push * .7));
        if (u < .75) pose(at, V(0, -.06 + pull * .35, 1), .04 * Math.sin(t)); rider.rotation.y = A === 'hold' ? Math.PI * (.85 + .1 * Math.sin(t * .8)) : Math.PI * Math.max(0, 1 - u * 2.5);
        const drop = clamp((u - .85) / .6, 0, 1) ** 2 * 1.8; arms[0].position.copy(at).add(V(-.07, -.17 - drop, -.22)); arms[1].position.copy(eye).add(V(.4, -.62 - drop - pull * .1, 1.95 + push * .15)); arms[0].rotation.set(-.35 - push * .35, 0, -.42); arms[1].rotation.set(-.35, 0, .42);
        camPos.copy(eye); camLook.copy(gaze); if (u > .75) { P.phase = 'fly'; P.t = 0; P.z = plane.position.z; P.off.copy(plane.position).sub(rail(P.z)); P.release = arms.map(a => a.position.clone()); SOUND.fx('whoosh'); $('pad').hidden = false; }
      } else if (A === 'fly') {
        arms.forEach((a, i) => { a.position.y = P.release[i].y - P.t * P.t * 3; a.visible = P.t < 1; });
        P.stand.lerp(P.want, Math.min(1, d * 7)); P.boost = Math.max(0, P.boost - d * .55); P.wobble = Math.max(0, P.wobble - d); P.safe -= d; const gust = clamp((P.z - (GATE - 42)) / 42, 0, 1), sx = -P.stand.x, sy = P.stand.y; // the screen's right is the city's -x
        P.vel.x += (sx * 6.5 - P.vel.x) * Math.min(1, d * 3); P.vel.y += (sy * 5 - P.vel.y) * Math.min(1, d * 3); P.off.addScaledVector(P.vel, d * (1 - gust * .8)); P.off.x = clamp(P.off.x, -9, 9); P.off.y = clamp(P.off.y, -5, 5); P.off.multiplyScalar(1 - Math.min(1, d * (gust * 2.6 + .04))); P.z += d * (6.6 + P.boost * 7 + gust * 3 - Math.min(1, P.wobble) * 2.5) * Math.min(1, .5 + P.t);
        const here = rail(P.z).add(P.off), ahead = rail(P.z + 1.2).add(P.off); pose(here, ahead.sub(here).add(V(P.vel.x * .07, P.vel.y * .13, 0)), -P.vel.x * .11 + Math.sin(P.wobble * 9) * P.wobble * .55 + P.spin * Math.PI * 2 * ease(clamp(P.cheer / .95, 0, 1)) + (gust ? .12 * Math.sin(t * 13) * gust : 0));
        rider.position.x += (sx * .27 - rider.position.x) * Math.min(1, d * 9); rider.position.z += (-.12 - sy * .3 - rider.position.z) * Math.min(1, d * 9); rider.position.y = .03 + Math.abs(rider.position.x) * .12 + Math.abs(Math.sin(t * 16)) * .035 * Math.min(1, P.want.distanceTo(P.stand) * 3); rider.rotation.y = Math.sin(t * 1.3) * .3 + sx * .7; rider.rotation.z = sx * .18; const hop = Math.sin(clamp((P.cheer - .95) / .7, 0, 1) * Math.PI); rider.position.y += hop * .3; rider.rotation.y += hop * 1.2; rider.userData.hat.position.y = .075 + .22 * Math.sin(clamp((P.cheer - .3) / 1.1, 0, 1) * Math.PI);
        for (const w of wreaths) if (!w.hit && Math.abs(P.z - w.at.z) < .7 && Math.hypot(here.x - w.at.x, here.y - w.at.y) < 1.9) { w.hit = 1; celebrate(w); }
        for (const b of birds) if (P.safe <= 0 && P.z < GATE - 30 && b.g.position.distanceTo(here) < .75) { P.wobble = 1.4; P.safe = 2; P.bumps++; P.vel.x += here.x > b.g.position.x ? 5 : -5; SOUND.fx('flap'); }
        chase(d, 8, 3.4 + P.boost * .9); if (P.moved || P.t > 9) $('pad').hidden = true; if (gust > .05 && !P.blew) { P.blew = true; SOUND.fx('gust'); }
        if (P.z >= GATE) { P.phase = 'jump'; P.t = 0; path.points[0].copy(here); path.updateArcLengths(); $('pad').hidden = true; $('bubble').textContent = WORDS.mouse || ''; }
      } else if (A === 'jump') { // the mouse says goodbye while the plane glides on
        const L = 4.6, k = P.t / L; P.f = .62 * k; const at = path.getPoint(P.f); pose(at, path.getTangent(P.f), .1 * Math.sin(t * 5) * (1 - k)); if (rider.parent === plane && P.t > .25) { sky.attach(rider); P.from = rider.position.clone().sub(at); SOUND.fx('pop'); }
        if (P.from) { const u = clamp((P.t - .25) / 1.1, 0, 1), open = ease(clamp((P.t - .7) / .5, 0, 1)); rider.position.copy(at).add(P.from.clone().lerp(V(.62, .95 + Math.max(0, P.t - 3.4) * 1.6, .1), ease(u))).add(V(.05 * Math.sin(t * 2), Math.sin(u * Math.PI) * .35, 0)); rider.quaternion.slerp(q.setFromEuler(new T.Euler(0, Math.PI, .14 * Math.sin(t * 2.1))), Math.min(1, d * 6)); rider.userData.chute.scale.setScalar(Math.max(.001, open)); }
        chase(d, 4, 3.6, 1.5); const say = P.t > .8 && WORDS.mouse; $('bubble').hidden = !say; if (say) { const v = rider.position.clone().add(V(0, -.05, 0)).project(cam); $('bubble').style.top = clamp((1 - v.y) / 2 * innerHeight + 34, 90, innerHeight - 190) + 'px'; } home.material.opacity = .75 * (1 - k); core.material.opacity = .6 * (1 - k);
        if (k >= 1) { P.phase = 'dive'; P.t = 0; $('bubble').hidden = true; }
      } else if (A === 'dive') {
        const k = clamp(P.t / 1.3, 0, 1); P.f = .62 + .38 * (1 - (1 - k) ** 1.6); const at = path.getPoint(P.f); pose(at, path.getTangent(P.f), .3 * Math.sin(k * 6)); if (k < .55) chase(d, 6, 3, 1.1); else { camPos.set(1.5, 2.3, 2.2); camLook.set(.95, 1.62, -3.6); } rider.position.y += d * 2; if (k >= 1) { P.phase = 'squeeze'; P.t = 0; SOUND.fx('tear'); }
      } else if (A === 'squeeze') { // stuck in the window, then out with a tear
        const k = clamp(P.t / 1.5, 0, 1), tight = k < .8 ? ease(clamp(k / .25, 0, 1)) : 1 - (k - .8) / .2; plane.scale.set(1 - .62 * tight, 1 + .5 * tight, 1 - .12 * tight); pose(SLOT.clone().add(V(.035 * Math.sin(t * 46) * tight, .02 * Math.sin(t * 38) * tight, -.35 + k * .75)), V(.18 * Math.sin(t * 24) * tight, -.05, 1), .5 * tight * Math.sin(t * 19));
        if (P.t > .3 && scraps.length < 16 && R() < .5) { const m = new T.Mesh(new T.PlaneGeometry(.1 + R() * .1, .08 + R() * .08), new T.MeshStandardMaterial({ color: '#fffaf0', side: T.DoubleSide, emissive: '#fffaf0', emissiveIntensity: .3 })); m.position.copy(SLOT).add(V((R() - .5) * .4, (R() - .5) * .4, .15)); m.userData.v = V((R() - .5) * 1.6, .6 + R(), .6 + R() * 1.4); sky.add(m); scraps.push(m); }
        if (k >= 1) { P.phase = 'land'; P.t = 0; P.glide = new T.CatmullRomCurve3([plane.position.clone(), V(1.3, 1.9, -1.4), V(1.2, 1.5, .4), V(.3, .8, 1.9), V(-.35, .12, 2.45)]); plane.scale.set(.8, 1, .75); SOUND.fx('whoosh'); }
      } else if (A === 'land') {
        const k = clamp(P.t / 1.9, 0, 1), at = P.glide.getPoint(ease(k)); if (k < 1) pose(at, P.glide.getTangent(Math.min(.99, ease(k))), .35 * Math.sin(k * 7) * (1 - k)); camLook.lerp(at, Math.min(1, d * 5)); camPos.lerp(V(1.9, 2.4, 5.4), Math.min(1, d * 2.2)); if (P.t > 2.3) read();
      } else { camLook.lerp(V(-.6, .5, 1.6), Math.min(1, d)); }
      P.cheer += d; P.yell -= d; const shouting = P.phase === 'fly' && P.yell > 0;
      if (shouting) { const b = $('bubble'), v = plane.position.clone().add(V(0, .62, 0)).project(cam), x = (v.x + 1) / 2 * innerWidth; b.hidden = false; const w = b.offsetWidth, left = clamp(x - w / 2, 24, Math.max(24, innerWidth - w - 24)); b.style.margin = '0'; b.style.right = 'auto'; b.style.left = left + 'px'; b.style.top = Math.max(76, (1 - v.y) / 2 * innerHeight - b.offsetHeight - 26) + 'px'; b.style.setProperty('--x', clamp(x - left, 26, w - 26) + 'px'); }
      else if ($('bubble').className) { const b = $('bubble'); b.className = ''; b.removeAttribute('style'); b.hidden = true; }
      for (const o of sparks) if (o.visible) { const u = o.userData; u.life -= d; u.v.y -= d * 5; o.position.addScaledVector(u.v, d); o.rotation.x += d * 9; o.rotation.y += d * 7; o.scale.setScalar(Math.max(.01, Math.min(1, u.life * 1.6))); o.visible = u.life > 0; }
      rings.forEach((o, i) => { const u = clamp((P.cheer - i * .13) / .8, 0, 1); o.position.copy(plane.position).add(V(0, .1, 1.2 + u * 2)); o.scale.setScalar(.5 + ease(u) * 2.6); o.material.opacity = u > 0 && u < 1 ? .9 * (1 - u) : 0; });
      flash.position.copy(plane.position).add(V(0, .1, 1)); flash.scale.setScalar(3 + P.cheer * 14); flash.material.opacity = Math.max(0, .6 - P.cheer * 1.5);
      const mv = P.boost + (A === 'fly' ? clamp((P.z - (GATE - 42)) / 42, 0, 1) : A === 'dive' ? .6 : 0);
      for (const o of streaks) { const r = o.userData.r; r.z -= d * 26; if (r.z < -4) r.z += 13; o.position.copy(plane.position).add(r); o.material.opacity = Math.min(.5, mv * .5); }
      for (const m of scraps) { m.userData.v.y -= d * 2.2; m.position.addScaledVector(m.userData.v, d); m.position.y = Math.max(.03, m.position.y); if (m.position.y > .04) { m.rotation.x += d * 7; m.rotation.y += d * 5; } else { m.userData.v.set(0, 0, 0); m.rotation.set(-Math.PI / 2, 0, m.rotation.z); } }
      for (const w of wreaths) { w.bulbs.forEach((b, i) => b.material.emissiveIntensity = 1.2 + .9 * Math.sin(t * 5 + i * 2)); if (w.hit) { w.hit += d * 2.2; w.g.scale.setScalar(1 + (w.hit - 1) * .8); w.halo.material.opacity = .5 * Math.max(0, 2 - w.hit); w.g.visible = w.hit < 2.4; } else w.g.rotation.z = .12 * Math.sin(t + w.at.z); }
      for (const b of birds) { const a = t * .75 + b.ph, r = rail(b.z); b.g.position.set(r.x + 7.5 * Math.sin(a), r.y - .6 + b.lift + 3.4 * Math.cos(a) ** 2, b.z); b.g.rotation.set(-.35 * Math.sin(a * 2), Math.cos(a) > 0 ? Math.PI / 2 : -Math.PI / 2, 0); b.wings.forEach((w, i) => w.rotation.z = (i ? 1 : -1) * (.15 + .7 * Math.sin(t * 11 + b.ph))); }
      const indoors = ['squeeze', 'land', 'read'].includes(P.phase) || P.phase === 'dive' && camPos.z > 2; flakes.visible = !indoors; rel.forEach((r, i) => { r.y -= d * 1.1; r.z -= d * (P.phase === 'fly' ? 5 + P.boost * 9 : .6); if (r.y < -9) r.y += 18; if (r.z < -4) r.z += 34; sp[i * 3] = camPos.x + r.x; sp[i * 3 + 1] = camPos.y + r.y; sp[i * 3 + 2] = camPos.z + r.z; }); sg.attributes.position.needsUpdate = true;
      home.scale.setScalar(clamp(-P.z * .2, 10, 46) * (1 + .06 * Math.sin(t * 2))); if (indoors) home.visible = core.visible = false;
      cam.aspect = innerWidth / innerHeight; cam.fov = (cam.aspect < .8 ? 62 : 46) + 13 * Math.sin(clamp(P.cheer / 1.3, 0, 1) * Math.PI); cam.clearViewOffset(); cam.far = 420; cam.position.copy(camPos); cam.lookAt(camLook); cam.updateProjectionMatrix(); scene.fog.near = 45; scene.fog.far = 260;
    };
    O.step(0);
    if (matchMedia('(prefers-reduced-motion:reduce)').matches) read();
  }
};
})();
