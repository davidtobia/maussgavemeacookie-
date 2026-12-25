// The end of the story, after the boss battle: home by sleigh at sunrise, Christmas morning, and the prizes she made for herself.
// ENDING.start() from the flight, ENDING.home() from Christmas morning. Private build only. Lines: morning, prize, lastWords (words.js)
(() => {
const T = THREE, M = MODELS, PI = Math.PI, V = (x, y, z) => new T.Vector3(x, y, z), clamp = T.MathUtils.clamp, ease = (u, a = 0, b = 1) => T.MathUtils.smoothstep(u, a, b), R = (a = 1, b = 0) => b + Math.random() * (a - b);
const { sky, crew, snowfall, fade, show, free, inside } = SLEIGH.kit, STORY = SLEIGH.STORY, later = (f, s) => setTimeout(f, self.HOLD ? 0 : s * 1000);
const sun = (scene, x, y, z, k) => { const a = new T.HemisphereLight('#fff0e6', '#d88aa8', 1.75 * k), b = new T.DirectionalLight('#ffd2a0', 2.3 * k); b.position.set(x, y, z); b.castShadow = true; b.shadow.mapSize.set(1024, 1024); Object.assign(b.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7, far: 40 }); b.shadow.normalBias = .04; b.shadow.radius = 5; scene.add(a, b); };
const confetti = scene => { const bits = Array.from({ length: 110 }, (_, i) => { const o = M.put(scene, new T.PlaneGeometry(.09, .14), new T.MeshBasicMaterial({ color: ['#ff5c9a', '#ffd34d', '#7fe0ff', '#7ff0a8', '#b18cff'][i % 5], side: T.DoubleSide })); o.castShadow = false; o.visible = false; o.userData = { v: V(0, 0, 0), s: R(9, 4) }; return o; }); let n = 0; return {
  burst(p, count, k) { for (let i = 0; i < count; i++) { const o = bits[n++ % bits.length], a = R(PI * 2); o.visible = true; o.position.copy(p); o.userData.v.set(Math.cos(a) * R(k), R(k * 1.6, k * .5), Math.sin(a) * R(k)); } },
  step(d) { for (const o of bits) if (o.visible) { const v = o.userData.v; v.y -= d * 4.5; v.multiplyScalar(1 - d * .9); o.position.addScaledVector(v, d); o.rotation.x += o.userData.s * d; o.rotation.y += o.userData.s * .7 * d; if (o.position.y < .03) o.visible = false; } } }; };

// ---------- Home by sleigh ----------
function flight() {
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(46, 1, .1, 400), K = PLACES.kit; scene.background = sky(['#6a5bb8', '#ffb38a']); scene.fog = new T.Fog('#ffb99a', 60, 190); sun(scene, 6, 8, 10, 1);
  const c = crew(scene); c.g.rotation.y = PI; const dawn = M.halo(scene, '#ffe2a0', 90, .95); dawn.position.set(0, 2, -130); M.put(scene, new T.CircleGeometry(9, 40), new T.MeshBasicMaterial({ color: '#fff3cf', fog: false, toneMapped: false }), 0, 0, -128);
  const city = M.group(scene, 0, -20, -84); for (let i = 0; i < 26; i++) { const h = 9 + i * 17 % 19, b = new T.Group(); K.bx(b, 3.6, h, 3.6, i % 2 ? '#c06a92' : '#a85a8e'); K.windows(b, 3.6, h, 3.6, h / 2.4 | 0, 3, .7); M.scatter(city, b, [[i * 4 - 50, 0, i % 3 * 3.4]]); } // New York again
  for (const [w, h, y] of [[6, 22, 0], [4.4, 8, 22], [2.6, 5, 30]]) { const b = new T.Group(); K.bx(b, w, h, w, '#b8608f'); K.windows(b, w, h, w, h / 2.4 | 0, 3, .7); M.scatter(city, b, [[13, y, 7]]); } M.put(city, new T.ConeGeometry(.9, 10, 8), M.glow('#ffd9a0', 1), 13, 40, 7);
  for (let i = 0; i < 30; i++) M.ball(city, 5 + i * 7 % 4, M.mat('#ffd6dc', 1), i * 4.4 - 62, -1.5 + i * 5 % 3, 9 + i % 2 * 3); // a bank of cloud under the city
  const puffs = Array.from({ length: 24 }, (_, i) => { const g = M.group(scene, (i % 2 ? 1 : -1) * (5 + i * 37 % 26), -5 - i * 13 % 8, 14 - i * 6); for (let j = 0; j < 4; j++) M.ball(g, 1.1 + j % 3 * .5, M.mat('#ffe3ea', 1), j * 1.3 - 2, j % 2 * .5, 0); return g; });
  let t = 0, gone = false; const go = () => { if (gone) return; gone = true; fade(morning); };
  show({ scene, cam, home: true, end() { free(scene); }, get skip() { return gone ? null : go; }, step(d) {
    t += d; const k = ease(t, 2.6, 6); c.g.position.set(Math.sin(t * .9) * .5, .15 * Math.sin(t * 1.6) - k * 3, -k * 34); c.g.rotation.z = .1 * Math.cos(t * .9); c.g.rotation.x = -.12 * k; c.step(d); city.position.z += d * 3.4; for (const o of puffs) { o.position.z += d * 10; if (o.position.z > 18) o.position.z -= 144; }
    const tall = innerHeight / innerWidth, u = ease(t, 0, 2.4); cam.position.set(3.4 - 3.1 * u, 2.7 + .8 * u, tall > 1 ? 4.6 + tall * 1.6 : 6.4); cam.lookAt(0, 1.4, -3 - 20 * k); if (t > 5.4) go();
  } }); SOUND.play('ballet'); SOUND.fx('jingle');
}

// ---------- Christmas morning ----------
const PAPER = ['#ff5c9a', '#f7b92c', '#9a70f0'];
function ticket(p) { // the trip she picked, as a picture
  const c = document.createElement('canvas'), g = c.getContext('2d'); c.width = 720; c.height = 330; g.fillStyle = '#d62f72'; g.beginPath(); g.roundRect(0, 0, 720, 330, 34); g.fill(); g.fillStyle = '#fff3f3'; g.beginPath(); g.roundRect(14, 14, 692, 302, 24); g.fill();
  g.globalCompositeOperation = 'destination-out'; for (const y of [0, 330]) { g.beginPath(); g.arc(520, y, 24, 0, 7); g.fill(); } g.globalCompositeOperation = 'source-over'; g.strokeStyle = '#e59ab4'; g.lineWidth = 5; g.setLineDash([12, 12]); g.beginPath(); g.moveTo(520, 36); g.lineTo(520, 294); g.stroke(); g.setLineDash([]);
  const text = (s, x, y, size, color, w) => { g.fillStyle = color; g.font = `600 ${size}px Fredoka,system-ui,sans-serif`; g.fillText(s, x, y, w); }; text(p.city, 44, 116, 66, '#d62f72', 440); text(p.country, 44, 172, 36, '#59203f', 440); text(p.month, 44, 244, 32, '#59203f', 440); text(p.activity, 44, 288, 32, '#59203f', 440);
  g.save(); g.translate(613, 165); g.scale(4.6, 4.6); g.translate(-12, -12); g.lineWidth = 1.7; g.lineJoin = g.lineCap = 'round'; g.strokeStyle = '#d62f72'; g.stroke(new Path2D('M2 13l8-1 4-9h2l-1 9h5l2-3h1l-1 5-22 1zM10 14l-2 6h2l5-6')); g.restore(); return c.toDataURL('image/png');
}
function morning() {
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(26, 1, 1, 200); scene.background = sky(['#8fb7f0', '#ffd0b0']); sun(scene, 5, 9, 8, 1);
  M.shell(scene); scene.traverse(o => { if (!o.isMesh) return; for (const m of [].concat(o.material)) if (m.isMeshBasicMaterial && !m.transparent) { if (m.map) m.color.setRGB(3, 3.1, 2.1); else m.color.lerp(new T.Color('#fff4f0'), .75); } if (o.geometry.parameters.width === 120) o.material = M.mat('#f7dfe4', 1); }); // the same city by day
  M.bed(scene); const tree = M.tree(scene), nut = M.nutcracker(scene), clock = M.clock(scene).userData; for (const k of ['tv', 'kitchen', 'fridge', 'table', 'nightstand', 'calendar']) M[k](scene); M.teddy(scene, -2.85, .86, -.8, .95).scale.setScalar(1.2);
  [['#ff8fbd'], ['#d9344f'], ['#8fd6c4', true]].forEach(([color, paw], i) => { const x = .74 + i * .46; M.ball(scene, .035, '#ffbe45', x, 1.2, -3.32); M.stocking(scene, color, paw).position.set(x, 1.19, -3.1); M.ball(scene, .07, PAPER[i], x, 1.24, -3.1); }); clock.hour.rotation.z = -7.5 / 12 * PI * 2; clock.minute.rotation.z = -PI;
  PAPER.forEach((color, i) => { const g = M.group(scene, -1.02 + i * .5, .2, -1.62 + (i % 2) * .22, .3 - i * .25); M.box(g, .4, .36, .4, color, 0, 0, 0, .04); M.box(g, .1, .37, .41, '#fff3f3', 0, 0, 0, .01); M.box(g, .41, .37, .1, '#fff3f3', 0, 0, 0, .01); for (const s of [-1, 1]) { const b = M.ball(g, .08, '#fff3f3', s * .08, .22, 0); b.scale.y = .6; } });
  const hero = M.hero(scene), H = hero.userData, santa = M.santa(scene), U = santa.userData, dog = M.dog(scene, .3, .9, .4), D = dog.userData, bits = confetti(scene), flakes = snowfall(scene, 220, 40, 26, 40); scene.children[scene.children.length - 1].position.set(0, -6, -5);
  santa.position.set(1.15, 0, -.95); santa.rotation.y = -.5; hero.position.set(-2.15, .74, -2.1); H.body.rotation.x = -PI / 2; H.body.position.set(0, .16, .6);
  // What Santa hands her: a little box with a jewel in it, then a paper plane
  const prize = M.group(scene, .3, 1.35, -.35), glow = M.halo(prize, '#ffe2a8', 2, .8); glow.position.z = -.3; const jewel = M.group(prize), plane = M.group(prize); prize.visible = false;
  M.box(jewel, .34, .16, .3, '#d62f72', 0, -.16, 0, .04); const lid = M.group(jewel, 0, -.08, -.15); M.box(lid, .34, .08, .3, '#d62f72', 0, .04, .15, .03); lid.rotation.x = -1.35; M.put(jewel, new T.OctahedronGeometry(.13), new T.MeshStandardMaterial({ color: '#c9f4ff', roughness: .05, emissive: '#7fd8ff', emissiveIntensity: .5 }), 0, .1, 0);
  { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([0, 0, .34, -.26, .05, -.24, -.03, 0, -.24, 0, 0, .34, .03, 0, -.24, .26, .05, -.24, 0, 0, .34, -.03, 0, -.24, 0, -.13, -.2, 0, 0, .34, 0, -.13, -.2, .03, 0, -.24], 3)); g.computeVertexNormals(); M.put(plane, g, new T.MeshStandardMaterial({ color: '#fff8f2', side: T.DoubleSide, roughness: .8 })); plane.scale.setScalar(1.3); }
  let t = 0, clockT = 0, phase = 'sleep', shot = 0, party = false; const look = V(-1.7, .9, -1.9), eye = V(.62, .5, 1.2).normalize(); let wide = 4; const next = p => { phase = p; t = 0; };
  const SHOTS = { sleep: [[-1.75, .9, -1.9], [.62, .55, 1.2], 3.6], tree: [[.05, .95, -.9], [.35, .42, 1.2], 4.4], room: [[0, .75, 0], [.78, .72, 1.12], 8.4] };
  const results = () => (window.WORKSHOPS || []).map(([label, name]) => { const r = STORY[name]; if (!r || r.skipped) return { label, name }; return name === 'TRAVEL' ? { name, gift: { name: r.city, line: '', picture: ticket(r) } } : { name, gift: { name: r.title, line: '', picture: r.picture } }; });
  const redo = (name, then) => { inside(name, made => { if (made && !made.skipped) STORY[name] = made; then(); }); };
  // One prize at a time. If she skipped a workshop she can still go and make it now
  const give = (i, then) => { const p = results()[i]; if (!p) { prize.visible = false; return then(); } prize.visible = true; jewel.visible = p.name !== 'TRAVEL'; plane.visible = !jewel.visible; prize.scale.setScalar(.01); SOUND.fx('secret'); bits.burst(V(.3, 1.4, -.35), 30, 1.5); S.handing = i;
    later(() => p.gift ? GAME.reveal(p.gift, () => give(i + 1, then)) : GAME.choose('', '', [[p.label, () => redo(p.name, () => give(i, then))], ['Next', () => give(i + 1, then)]]), 1.3); };
  const S = {}, finish = () => { next('party'); party = true; shot = 'room'; STORY.home = true; SOUND.play('orchestra'); SOUND.fx('jingle'); later(() => GAME.talk('lastWords', () => later(menu, 1)), 3.4); };
  const menu = () => GAME.choose('', '', [['See my prizes', () => { party = false; shot = 'tree'; next('prizes'); give(0, finish); }], ...(window.WORKSHOPS || []).map(([label, name]) => [label, () => redo(name, menu)]), ['Start over', () => { try { localStorage.removeItem('place'); } catch {} self.OVER = true; location.reload(); }]]);
  const prizes = () => { next('prizes'); GAME.talk('morning', () => GAME.talk('prize', () => give(0, finish))); };
  const up = () => { H.body.rotation.x = 0; H.body.position.set(0, 0, 0); hero.position.set(-.95, 0, -.75); hero.rotation.y = .4; }; shot = 'sleep';
  show({ scene, cam, home: true, end() { free(scene); }, get phase() { return phase; }, get skip() { return ['sleep', 'up'].includes(phase) ? () => { up(); hero.position.set(-.35, 0, -.4); shot = 'tree'; prizes(); } : null; }, step(d) {
    t += d; clockT += d; const C = clockT; flakes(d * .6); bits.step(d); tree.userData.lights.forEach((o, i) => o.material.emissiveIntensity = 1.1 + .7 * Math.sin(C * 2.4 + i * 1.7));
    if (phase === 'sleep') { H.eyes.forEach(e => e.scale.y = t > 2.1 ? 1 : .15); if (t > 1 && !S.bark) { S.bark = 1; SOUND.fx('bark'); SOUND.fx('jingle'); } if (t > 2.8) { up(); shot = 'tree'; next('up'); SOUND.fx('sniff'); } }
    else if (phase === 'up') { const k = clamp((t - .5) / 1.2, 0, 1); hero.position.lerpVectors(V(-.95, 0, -.75), V(-.35, 0, -.4), k); H.body.position.y = k > 0 && k < 1 ? Math.abs(Math.sin(C * 11)) * .09 : t < .5 ? Math.sin(t / .5 * PI) * .3 : 0; hero.rotation.y = .4 + .9 * k; if (t > 2.3) prizes(); }
    else if (phase !== 'party') { hero.rotation.y += (1.25 - hero.rotation.y) * Math.min(1, d * 5); H.body.position.y = 0; }
    else { H.body.position.y = Math.abs(Math.sin(C * 5.5)) * .28; H.arms.forEach((a, i) => a.rotation.z = (i ? 1 : -1) * (2.4 + .3 * Math.sin(C * 11))); hero.rotation.y = .5 + .3 * Math.sin(C * 2); if ((S.pop = (S.pop || 0) - d) < 0) { S.pop = .7; bits.burst(V(R(2, -2), 3.4, R(1.5, -1.5)), 14, 1.2); } }
    if (!party) H.arms.forEach((a, i) => a.rotation.z = (i ? 1 : -1) * (.5 + (prize.visible ? .5 : 0)));
    if (prize.visible) { prize.scale.setScalar(Math.min(1, prize.scale.x + d * 2.2)); prize.position.y = 1.4 + .06 * Math.sin(C * 2.2); jewel.rotation.y = C * 1.2; plane.rotation.set(-.25, C * .9, .2 * Math.sin(C * 2)); }
    U.arms.forEach((a, i) => a.rotation.z = (i ? 1 : -1) * (party ? 2.1 + .5 * Math.sin(C * 8 + i) : prize.visible && !i ? 1.7 : .55)); U.head.rotation.set(0, .15 * Math.sin(C * .8), .06 * Math.sin(C * 1.3)); U.body.position.y = party ? Math.abs(Math.sin(C * 5.5 + 1)) * .1 : 0;
    nut.userData.jaw.position.y = -.07 - (party ? .05 * Math.abs(Math.sin(C * 9)) : 0); D.tail.rotation.z = Math.sin(C * 20) * .6; const run = party || phase === 'sleep' && t > .9 || phase === 'up'; if (run) { const a = C * (party ? 2.6 : 3.4); dog.position.set(.15 + Math.cos(a) * .95, .06 + Math.abs(Math.sin(C * 13)) * .1, 1 + Math.sin(a) * .8); dog.rotation.y = -a; D.paws.forEach((p, i) => p.rotation.x = -.7 * Math.max(0, Math.sin(C * 16 + i * PI))); } else { dog.position.x += (.95 - dog.position.x) * Math.min(1, d * 3); dog.position.z += (.35 - dog.position.z) * Math.min(1, d * 3); dog.rotation.y += (Math.atan2(hero.position.x - dog.position.x, hero.position.z - dog.position.z) - dog.rotation.y) * Math.min(1, d * 4); dog.position.y = .06; D.paws.forEach(p => p.rotation.x = 0); }
    const [at, view, w] = SHOTS[shot], k = Math.min(1, d * 2.6), q = innerWidth / innerHeight, full = shot === 'room' ? Math.max(q < .9 ? 8.4 : 12, 10.8 * q) : Math.max(w, w * 1.12 * q); look.lerp(V(...at), k); eye.lerp(V(...view).normalize(), k); wide += (full - wide) * k; const far = wide / (2 * Math.tan(13 * PI / 180) * q); cam.position.copy(look).addScaledVector(eye.clone().normalize(), far); cam.far = far + 90; cam.lookAt(look);
  } }); SOUND.play('ballet');
}
window.ENDING = { ticket, start: () => fade(flight), home: () => fade(morning) };
})();
