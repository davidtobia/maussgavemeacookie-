// Chapter 2: plan the route, fly round the globe, then shoot presents down the right chimneys.
// Each stage is { scene, cam, step(seconds), end() }. GAME draws whichever stage is showing.
(() => {
const T = THREE, M = MODELS, $ = id => document.getElementById(id), V = (x, y, z) => new T.Vector3(x, y, z), clamp = T.MathUtils.clamp, ease = (u, a = 0, b = 1) => T.MathUtils.smoothstep(u, a, b), PI = Math.PI, pick = a => a[Math.random() * a.length | 0];
// The route: the order of the cities, and what each one gets ('gifts', 'coal', or '' to skip it)
const STORY = { gun: 'slingshot', armed: false, done: {}, delivered: 0, wanted: 0, route: Object.keys(PLACES), plan: Object.fromEntries(Object.keys(PLACES).map(k => [k, 'gifts'])) };
const svg = (path, fill) => `<svg viewBox="0 0 24 24"${fill ? ` style="fill:${fill};stroke:none"` : ''}><path d="${path}"/></svg>`;
const gauss = () => (Math.random() + Math.random() + Math.random() - 1.5) / .75;
const sky = colors => M.tex(8, 512, (g, w, h) => { const k = g.createLinearGradient(0, 0, 0, h); k.addColorStop(0, colors[0]); k.addColorStop(.62, colors[1]); k.addColorStop(1, colors[1]); g.fillStyle = k; g.fillRect(0, 0, w, h); });
const lights = (scene, k = 1) => { const a = new T.HemisphereLight('#ffe6f0', '#8a6ab0', 1.7 * k), b = new T.DirectionalLight('#ffe3c8', 1.9 * k); b.position.set(-6, 12, 9); scene.add(a, b); };
const badge = (kind, mark) => M.tex(128, 128, c => { const K = M.KINDS[kind]; c.fillStyle = '#fff'; c.beginPath(); c.arc(64, 64, 62, 0, 7); c.fill(); c.fillStyle = mark === 'no' ? '#8d86a0' : K.color; c.beginPath(); c.arc(64, 64, 54, 0, 7); c.fill(); c.translate(64, 64); if (mark) { c.strokeStyle = '#fff'; c.lineWidth = 14; c.lineCap = c.lineJoin = 'round'; c.beginPath(); if (mark === 'yes') { c.moveTo(-26, 2); c.lineTo(-7, 22); c.lineTo(28, -20); } else { c.moveTo(-20, -20); c.lineTo(20, 20); c.moveTo(20, -20); c.lineTo(-20, 20); } c.stroke(); } else { c.scale(2.9, 2.9); c.translate(-12, -12.5); c.fillStyle = '#fff'; c.fill(new Path2D(K.path)); } });
let BADGES; const badges = () => BADGES ||= [0, 1, 2].map(k => ({ want: badge(k), yes: badge(k, 'yes'), no: badge(k, 'no') }));

// The sleigh with everybody in it. It faces its own +z
function crew(scene) {
  const g = M.group(scene), s = M.sleigh(g), her = M.hero(g, true), santa = M.santa(g), dog = M.dog(g, 0, 0, PI), team = [], H = her.userData, U = santa.userData;
  her.position.set(-.3, .62, .15); her.scale.setScalar(.86); santa.position.set(.33, .55, .05); santa.scale.setScalar(.8); dog.position.set(0, 1.32, -.72); dog.scale.setScalar(.8);
  for (let i = 0; i < 4; i++) { const r = M.reindeer(g, i === 3); r.position.set(i % 2 ? -.5 : .5, 0, i < 2 ? 2.7 : 4.3); team.push(r); } M.halo(team[3], '#ff5c5c', 1.3, .7).position.set(0, 1.38, .95);
  for (const x of [-.5, .5]) { const c = M.cyl(g, .018, .018, 3.5, '#7a4629', x, .9, 2.6); c.rotation.x = PI / 2; }
  const dance = DANCE(scene, dog, { userData: { arms: [] } }), mount = M.group(g, -.86, 1.12, .55); let gun = M.gun(mount, STORY.gun), kick = 0, t = 0;
  return { g, sack: s.userData.sack, mount, santa, her, team,
    arm(kind) { mount.remove(gun); gun = M.gun(mount, kind); gun.scale.setScalar(1.15); }, fire() { kick = 1; },
    muzzle: () => mount.localToWorld(V(0, .2, .9)),
    step(d, still) {
      t += d; kick = Math.max(0, kick - d * 4); gun.position.z = -.35 * kick; team.forEach((r, i) => { const k = still ? 0 : Math.sin(t * 9 + i * 1.7); r.position.y = .1 * k; r.userData.legs[0].rotation.x = .65 * k; r.userData.legs[1].rotation.x = -.65 * k; });
      U.body.rotation.z = -.16 + .1 * Math.sin(t * 1.3); U.head.rotation.set(.1 + .12 * Math.sin(t * .9), .25 * Math.sin(t * .6), .28 * Math.sin(t * 1.1)); U.flop.rotation.z = -1 + .3 * Math.sin(t * 2.1); U.eyes.forEach((e, i) => e.scale.y = i ? .45 : .8); U.arms[1].rotation.z = .9 + .3 * Math.sin(t * 1.7);
      H.arms.forEach(a => a.rotation.x = -1.1 - .2 * kick); dance(d, true, still); g.updateMatrixWorld();
    } };
}
function snowfall(scene, n, w, h, l) { const p = new Float32Array(n * 3), v = []; for (let i = 0; i < n; i++) { p.set([(Math.random() - .5) * w, Math.random() * h, -Math.random() * l], i * 3); v.push(1 + Math.random()); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(p, 3)); const o = new T.Points(g, new T.PointsMaterial({ size: .35, map: M.soft, transparent: true, depthWrite: false })); o.frustumCulled = false; scene.add(o); return d => { for (let i = 0; i < n; i++) if ((p[i * 3 + 1] -= v[i] * d * 1.6) < 0) p[i * 3 + 1] = h; g.attributes.position.needsUpdate = true; }; }

// Dragging steers, a tap is a tap. Works with several fingers at once
function hands(canvas, onTap) {
  const off = [], on = (o, e, f) => { o.addEventListener(e, f); off.push(() => o.removeEventListener(e, f)); }, keys = {}, touches = new Map(), want = new T.Vector2();
  on(canvas, 'pointerdown', e => { touches.set(e.pointerId, { x: e.clientX, y: e.clientY, drag: false }); try { canvas.setPointerCapture(e.pointerId); } catch { /* a synthetic pointer */ } });
  on(canvas, 'pointermove', e => { const q = touches.get(e.pointerId); if (!q) return; const x = e.clientX - q.x, y = e.clientY - q.y; if (Math.hypot(x, y) > 12) q.drag = true; if (q.drag) { want.set(clamp(x / 60, -1, 1), clamp(-y / 60, -1, 1)); $('pad').hidden = true; } });
  for (const e of ['pointerup', 'pointercancel']) on(canvas, e, ev => { const q = touches.get(ev.pointerId); touches.delete(ev.pointerId); if (!q) return; if (q.drag) want.set(0, 0); else if (e === 'pointerup' && $('box').hidden) onTap(ev.clientX, ev.clientY); });
  const key = down => e => { if (/^(Arrow|Key[WASD])/.test(e.code)) { keys[e.code] = down; const k = (...c) => c.some(c => keys[c]) ? 1 : 0; want.set(k('ArrowRight', 'KeyD') - k('ArrowLeft', 'KeyA'), k('ArrowUp', 'KeyW') - k('ArrowDown', 'KeyS')); $('pad').hidden = true; } else if (down && e.code === 'Space' && e.target.tagName !== 'BUTTON') onTap(null); };
  on(window, 'keydown', key(true)); on(window, 'keyup', key(false)); return { want, end: () => off.forEach(f => f()) };
}
const fade = next => { $('fade').className = 'on'; setTimeout(() => { next(); setTimeout(() => $('fade').className = '', 60); }, self.HOLD ? 0 : 450); };
const show = stage => { if (GAME.stage && GAME.stage.end) GAME.stage.end(); $('hud').hidden = $('pad').hidden = true; GAME.stage = stage; GAME.lift = 0; };
const free = scene => scene.traverse(o => { if (o.geometry) o.geometry.dispose(); });

// ---------- The globe ----------
let earth; const paintEarth = () => earth ||= M.tex(2048, 1024, (g, w, h) => {
  const k = g.createLinearGradient(0, 0, 0, h); [['#a9c8ff', 0], ['#7f9df0', .3], ['#7a92ec', .7], ['#a9c8ff', 1]].forEach(([c, a]) => k.addColorStop(a, c)); g.fillStyle = k; g.fillRect(0, 0, w, h);
  const land = g.createLinearGradient(0, 0, 0, h); [['#ffffff', 0], ['#ffffff', .14], ['#a9e0b4', .24], ['#8fd59a', .4], ['#f3d596', .47], ['#8fd59a', .56], ['#a9e0b4', .74], ['#ffffff', .82], ['#ffffff', 1]].forEach(([c, a]) => land.addColorStop(a, c)); g.lineJoin = 'round';
  const path = new Path2D(LAND.map(r => { // a shape that crosses the date line is drawn at both edges of the map
    const pts = r.split(' ').map(q => q.split(',').map(Number)), polar = pts.some(q => q[1] < -168); let off = 0, last = pts[0][0], wraps = false; if (!polar) for (const q of pts) { const x = q[0]; if (x - last > 360) off -= 720; if (x - last < -360) off += 720; last = x; q[0] += off; wraps ||= off !== 0; }
    return (wraps ? [-720, 0, 720] : [0]).map(o => 'M' + pts.map(([x, y]) => (((x + o) / 720 + .5) * w).toFixed(1) + ' ' + ((.5 - y / 360) * h).toFixed(1)).join('L') + 'Z').join('');
  }).join('')); g.strokeStyle = '#b9d4ff'; g.lineWidth = 12; g.stroke(path); g.fillStyle = land; g.fill(path); g.fillRect(0, h * .955, w, h); g.strokeStyle = '#ffffffcc'; g.lineWidth = 2.5; g.stroke(path);
});
const onGlobe = (lat, lon, r) => { const a = lat * PI / 180, o = lon * PI / 180; return V(Math.cos(a) * Math.cos(o), Math.sin(a), -Math.cos(a) * Math.sin(o)).multiplyScalar(r); };
const turn = (from, to) => (to - from + 540) % 360 - 180, apart = (a, b) => onGlobe(a.lat, a.lon, 1).angleTo(onGlobe(b.lat, b.lon, 1)) * 180 / PI;
let at = { lat: 40.7, lon: -74 }; // over New York to begin with
function globe() {
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(42, 1, .1, 200), R = 5, TILT = .34; scene.background = sky(['#1a1244', '#3a2468']); lights(scene, 1.05);
  const ball = M.group(scene), sea = M.put(ball, new T.SphereGeometry(R, 72, 48), new T.MeshStandardMaterial({ map: paintEarth(), roughness: .6 })); sea.castShadow = false; ball.rotation.order = 'XYZ'; M.halo(scene, '#ff9cc6', 17, .5).position.set(0, 0, -3);
  const stars = snowfall(scene, 260, 60, 50, 1); scene.children[scene.children.length - 1].position.set(0, -25, -24);
  const pins = Object.entries({ ...PLACES, home: NEWYORK }).map(([key, p]) => {
    const g = M.group(ball), state = STORY.done[key], C = key === 'home' ? '#ff4f9c' : state === 'coal' ? '#2b2333' : state ? '#9b94b5' : '#ffce6b', n = onGlobe(p.lat, p.lon, 1); g.position.copy(n).multiplyScalar(R); g.quaternion.setFromUnitVectors(V(0, 1, 0), n);
    M.cyl(g, .025, .025, .4, '#ffffff', 0, .2, 0); M.ball(g, .13, M.glow(C, .5), 0, .45, 0); const t = M.tex(512, 96, (c, w, h) => { c.font = '600 54px Fredoka,sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; const q = c.measureText(p.name).width + 48; c.fillStyle = '#fff3f3'; c.beginPath(); c.roundRect((w - q) / 2, 8, q, 80, 40); c.fill(); c.fillStyle = state ? '#9b7f8f' : '#59203f'; c.fillText(p.name, w / 2, 51); });
    const o = new T.Sprite(new T.SpriteMaterial({ map: t, transparent: true, depthWrite: false })); o.scale.set(1.9, .356, 1); o.position.y = .82; g.add(o); return { key, p, g, label: o, state };
  });
  const c = crew(scene); c.g.scale.setScalar(.2); let heading = PI / 2, t = 0, asked = false, trip = null, trail = null;
  // The way from one place to the next, and a ribbon along the whole route
  const between = (a, b, u) => ({ lat: a.lat + (b.lat - a.lat) * u, lon: a.lon + turn(a.lon, b.lon) * u });
  const chart = keys => {
    if (trail) { scene.remove(trail); ball.remove(trail); trail.geometry.dispose(); trail = null; } if (!keys.length) return;
    const pts = []; let from = at; for (const k of keys) { const to = PLACES[k]; for (let i = pts.length ? 1 : 0; i <= 14; i++) { const q = between(from, to, i / 14); pts.push(onGlobe(q.lat, q.lon, R + .06)); } from = to; }
    trail = M.put(ball, new T.TubeGeometry(new T.CatmullRomCurve3(pts), pts.length * 2, .03, 6), M.glow('#ff8fc0', .6)); trail.castShadow = false;
  };
  const arrive = key => { const go = () => fade(() => flight(key, STORY.plan[key] === 'coal')); if (STORY.plan[key] === 'coal' || STORY.armed) go(); else guns(() => { STORY.armed = true; go(); }); };
  const stage = { scene, cam, pins, at, chart, end() { free(scene); },
    fly(key) { const from = { ...at }, to = PLACES[key], x = turn(from.lon, to.lon) * Math.cos((from.lat + to.lat) * PI / 360), y = to.lat - from.lat; trip = { key, from, to, t: 0, T: clamp(Math.hypot(x, y) / 45, 1.3, 3.2), heading: Math.atan2(y, x) }; },
    step(d) {
      t += d; stars(d * .12);
      if (trip) { trip.t += d; Object.assign(at, between(trip.from, trip.to, ease(trip.t / trip.T))); at.lon = turn(0, at.lon); heading += Math.atan2(Math.sin(trip.heading - heading), Math.cos(trip.heading - heading)) * Math.min(1, d * 6); if (trip.t >= trip.T + .3) { const { key } = trip; trip = null; arrive(key); } }
      ball.rotation.set(at.lat * PI / 180 - TILT, -PI / 2 - at.lon * PI / 180, 0);
      const up = V(0, Math.sin(TILT), Math.cos(TILT)), north = V(0, Math.cos(TILT), -Math.sin(TILT)), dir = V(Math.cos(heading), 0, 0).addScaledVector(north, Math.sin(heading)); c.g.position.copy(up).multiplyScalar(R + .62 + .05 * Math.sin(t * 2.4)); c.g.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(up.clone().cross(dir), up, dir)); c.step(d);
      const tall = innerHeight / innerWidth, dist = 8.5 + (tall > 1 ? 4.4 * Math.min(1.8, tall) : 2.6); cam.position.set(0, 2.6, dist); cam.lookAt(0, .5, 0);
      for (const q of pins) q.label.material.opacity = apart(at, q.p) < 5 ? 0 : clamp((q.g.getWorldPosition(V(0, 0, 0)).z - .6) / 1.2, 0, 1);
      if (!asked && t > .8) { asked = true; plan(chart, key => key ? stage.fly(key) : fade(hers)); }
    } };
  chart(STORY.route.filter(k => !STORY.done[k] && STORY.plan[k])); show(stage); return stage;
}
// A place is finished with once she has flown over it. When nothing on the route is left, her own presents turn up
function decide(key, what) { STORY.done[key] = what; fade(STORY.route.some(k => !STORY.done[k] && STORY.plan[k]) ? globe : hers); }

// What's up next: drag the cities into order, and pick presents or coal for each. Tapping the lit icon again skips the city
const GIFT = '<svg viewBox="0 0 26 26"><path d="M4 12v10h18V12M3 8h20v4H3zM13 8v14M13 8C5 8 7 1 10 3q2 1 3 5c1-4 1-4 3-5 3-2 5 5-3 5"/></svg>', COAL = '<svg viewBox="0 0 26 26"><path d="M3 17l3-9 8-5 7 5 2 9-6 6H8zM6 8l8 3 7-3M14 11l-3 12"/></svg>', GRIP = '<svg viewBox="0 0 26 26"><path d="M6 9h14M6 17h14"/></svg>';
const tap = (b, run) => { // lifting the finger counts, because a phone can swallow the first click after a drag
  b.onpointerup = e => { const r = b.getBoundingClientRect(); if (!e.button && e.clientX > r.left && e.clientX < r.right && e.clientY > r.top && e.clientY < r.bottom) run(); }; b.onclick = e => { if (!e.detail) run(); };
};
function plan(onChange, go) {
  const list = document.createElement('ol'), fly = document.createElement('button'), rows = {}, first = () => order.find(k => STORY.plan[k]); let order = STORY.route.filter(k => !STORY.done[k]);
  const draw = () => {
    let n = 0; list.append(...order.map(k => rows[k].li)); for (const k of order) { const r = rows[k], what = STORY.plan[k]; r.n.textContent = what ? ++n : ''; r.li.classList.toggle('off', !what); r.skip.hidden = !!what; for (const b of r.acts) b.setAttribute('aria-pressed', b.dataset.what === what); }
    STORY.route = [...STORY.route.filter(k => STORY.done[k]), ...order]; const k = first(); fly.textContent = k ? `Fly to ${PLACES[k].name}` : 'Skip them all'; onChange(order.filter(k => STORY.plan[k]));
  };
  const place = (k, to) => { const from = order.indexOf(k); if (to < 0 || to >= order.length || to === from) return; order.splice(to, 0, ...order.splice(from, 1)); SOUND.fx('click'); draw(); };
  for (const k of order) {
    const li = document.createElement('li'), { name } = PLACES[k]; li.dataset.key = k; li.innerHTML = `<button class="grip" aria-label="Move ${name}">${GRIP}</button><b></b><span>${name}<i>Skip</i></span><button class="gifts" data-what="gifts" aria-label="Presents for ${name}">${GIFT}</button><button class="coal" data-what="coal" aria-label="Coal for ${name}">${COAL}</button>`;
    const acts = [...li.querySelectorAll('[data-what]')]; rows[k] = { li, n: li.querySelector('b'), skip: li.querySelector('i'), acts };
    for (const b of acts) tap(b, () => { STORY.plan[k] = STORY.plan[k] === b.dataset.what ? '' : b.dataset.what; SOUND.fx('click'); draw(); });
    li.firstChild.onkeydown = e => { const by = { ArrowUp: -1, ArrowDown: 1 }[e.key]; if (by) { e.preventDefault(); place(k, order.indexOf(k) + by); li.firstChild.focus(); } };
  }
  list.onpointerdown = e => {
    const li = e.target.closest('li'); if (!li || e.button || e.target.closest('[data-what]') || (list.className && !e.target.closest('.grip'))) return;
    const all = [...list.children], from = all.indexOf(li), high = all.length > 1 ? all[1].offsetTop - all[0].offsetTop : 1, y0 = e.clientY, s0 = list.scrollTop; let to = from; li.classList.add('held'); li.setPointerCapture(e.pointerId);
    const move = e => {
      const edge = list.getBoundingClientRect(); if (list.className) list.scrollTop += e.clientY < edge.top + 24 ? -8 : e.clientY > edge.bottom - 24 ? 8 : 0;
      const y = clamp(e.clientY - y0 + list.scrollTop - s0, -from * high, (all.length - 1 - from) * high), n = Math.round(from + y / high); li.style.transform = `translateY(${y}px)`; if (n === to) return; to = n; SOUND.fx('click');
      all.forEach((o, i) => { if (o !== li) o.style.transform = i > from && i <= to ? `translateY(${-high}px)` : i < from && i >= to ? `translateY(${high}px)` : ''; });
    }, up = e => { li.removeEventListener('pointermove', move); li.removeEventListener('pointerup', up); li.removeEventListener('pointercancel', up); li.classList.remove('held'); list.classList.add('still'); all.forEach(o => o.style.transform = ''); if (e.type === 'pointerup') place(li.dataset.key, to); list.offsetTop; list.classList.remove('still'); };
    li.addEventListener('pointermove', move); li.addEventListener('pointerup', up); li.addEventListener('pointercancel', up);
  };
  fly.className = 'go'; tap(fly, () => { if ($('box').hidden) return; const k = first(); if (!k) order.forEach(k => STORY.done[k] = 'skip'); GAME.shut(); go(k); });
  GAME.choose('route', 'Up next', [], 'route'); $('picks').replaceChildren(list, fly); $('picks').hidden = false; draw(); list.classList.toggle('scrolls', list.scrollHeight > list.clientHeight + 1);
}

// Choosing a gun, with its strengths drawn as bars
function guns(next) {
  const bar = (label, n) => `<span class="bar"><i>${label}</i>${[1, 2, 3, 4, 5].map(k => `<b${k <= n ? ' class="on"' : ''}></b>`).join('')}</span>`;
  GAME.panel({ title: 'Pick a gun', kind: 'guns' }); $('picks').replaceChildren(...Object.entries(M.GUNS).map(([k, G]) => { const b = document.createElement('button'); b.innerHTML = `<strong>${svg(G.icon)}${G.name}</strong>${bar('Distance', G.bars[0])}${bar('Accuracy', G.bars[1])}${bar('Speed', G.bars[2])}`; b.onclick = () => { STORY.gun = k; GAME.shut(); next(); }; return b; })); $('picks').hidden = false;
}

// ---------- Flying over a neighborhood ----------
function flight(key, coal) {
  const P = PLACES[key], K = PLACES.kit, scene = new T.Scene(), cam = new T.PerspectiveCamera(52, 1, .1, 420), LEN = 330, X = [-24.5, -15.8, -7.2, 7.2, 15.8, 24.5]; scene.background = sky(P.sky); scene.fog = new T.Fog(P.fog, 60, 210); lights(scene);
  const ground = M.put(scene, new T.PlaneGeometry(420, LEN + 420), M.mat(P.ground, 1), 0, 0, -LEN / 2 - 60); ground.rotation.x = -PI / 2; const lane = M.put(scene, new T.PlaneGeometry(5.4, LEN + 420), M.mat(P.lane, .5), 0, .04, -LEN / 2 - 60); lane.rotation.x = -PI / 2;
  for (const x of [-11.5, 11.5]) { const o = M.put(scene, new T.PlaneGeometry(1.4, LEN + 420), M.mat(P.lane, .6), x, .03, -LEN / 2 - 60); o.rotation.x = -PI / 2; }
  // Houses stand in rows. Some of them are waiting for a present
  const kinds = P.houses.map(make => { const g = make(), b = new T.Box3().setFromObject(g); return { g, h: b.max.y, spots: [] }; }), homes = [], lots = []; let n = 0;
  for (let z = -22; z > -LEN - 40; z -= 9.5) for (const x of X) { const k = n++ * 7 % kinds.length, s = .95 + Math.random() * .25, o = { x: x + Math.random() * .8 - .4, z: z + Math.random() * 1.6, k, i: kinds[k].spots.length, h: kinds[k].h * s, s }; kinds[k].spots.push([o.x, 0, o.z, x < 0 ? PI / 2 : -PI / 2, s]); lots.push(o); }
  kinds.forEach(k => k.meshes = M.scatter(scene, k.g, k.spots)); const tint = (o, lit, lamp) => { for (const m of kinds[o.k].meshes) { m.setColorAt(o.i, new T.Color(...(m.userData.lamp ? lamp : lit))); m.instanceColor.needsUpdate = true; } }; lots.forEach(o => tint(o, [1, 1, 1], [.75, .72, .8]));
  P.props.forEach(([make, count]) => M.scatter(scene, make(), Array.from({ length: count }, () => { const side = Math.random() < .5 ? -1 : 1, x = pick([3.4, 11.5, 20.200, 30, 36, 44]); return [side * (x + Math.random() - .5), 0, -8 - Math.random() * (LEN + 30), Math.random() * 6, .85 + Math.random() * .5]; })));
  const mark = K.make(P.landmark)(); mark.position.set(-46, 0, -LEN * .52); mark.rotation.y = .5; mark.scale.setScalar(1.35); scene.add(mark); const mark2 = mark.clone(); mark2.position.set(4, 0, -LEN - 75); mark2.rotation.y = 0; mark2.scale.setScalar(2); scene.add(mark2);
  if (P.far) { const f = K.make(P.far)(); f.position.set(20, 0, -LEN - 170); f.scale.setScalar(1.3); f.traverse(o => { if (o.isMesh) { o.material = o.material.clone(); o.material.fog = false; } }); scene.add(f); }
  const curtains = []; if (P.aurora) for (let i = 0; i < 3; i++) { const o = new T.Mesh(new T.PlaneGeometry(260, 46, 40, 1), new T.MeshBasicMaterial({ map: M.tex(8, 128, (g, w, h) => { const k = g.createLinearGradient(0, 0, 0, h); k.addColorStop(0, '#0000'); k.addColorStop(.55, ['#5cffb0aa', '#7fe0ffaa', '#ff8fdc99'][i]); k.addColorStop(1, '#0000'); g.fillStyle = k; g.fillRect(0, 0, w, h); }), transparent: true, depthWrite: false, fog: false, side: T.DoubleSide, blending: T.AdditiveBlending })); o.position.set(-30 + i * 40, 62 + i * 9, -LEN - 120); scene.add(o); curtains.push(o); }
  const flakes = P.snow ? snowfall(scene, 700, 110, 40, LEN + 60) : () => {}, B = badges();
  const waiting = lots.filter(o => Math.abs(o.x) < 18 && o.z < -44 && o.z > -LEN); for (let z = -44, i = 0; z > -LEN + 8; z -= 17, i++) { const near = waiting.filter(o => Math.abs(o.z - z) < 5); if (!near.length) continue; const o = near[Math.random() * near.length | 0], kind = i * 2 % 3, s = new T.Sprite(new T.SpriteMaterial({ map: B[kind].want, transparent: true, fog: false })); s.scale.setScalar(2.6); s.position.set(o.x, o.h + 2.4, o.z); scene.add(s); homes.push(Object.assign(o, { kind, sign: s, state: 'want', t: 0 })); }

  const c = crew(scene); c.g.rotation.y = PI; c.arm(STORY.gun); const pos = V(0, 12, 8), vel = V(0, 0, 0), shots = [], bits = [], sparks = [], puffs = []; let t = 0, wait = 0, loaded = 0, hits = 0, coaled = false, coalAt = 0, over = false, target = null;
  for (let i = 0; i < 90; i++) { const o = new T.Mesh(new T.OctahedronGeometry(.2), new T.MeshBasicMaterial({ color: ['#ff5c9a', '#ffd34d', '#7fe0ff', '#ffffff'][i % 4], fog: false })); o.visible = false; o.userData = { v: V(0, 0, 0), life: 0 }; scene.add(o); sparks.push(o); }
  for (let i = 0; i < 90; i++) { const o = new T.Sprite(new T.SpriteMaterial({ map: M.soft, color: '#ffffff', transparent: true, depthWrite: false, opacity: 0 })); o.userData = { v: V(0, 0, 0), age: 9, life: 1, size: 1, k: 1 }; scene.add(o); puffs.push(o); }
  const burst = (p, m = 16) => { for (const o of sparks) if (!o.visible && m-- > 0) { o.visible = true; o.position.copy(p); const a = Math.random() * 7; o.userData.v.set(Math.cos(a) * (2 + Math.random() * 4), 5 + Math.random() * 6, Math.sin(a) * (2 + Math.random() * 4)); o.userData.life = 1 + Math.random() * .5; } };
  const puff = (p, color, size, life, v, k = 1) => { const o = puffs.reduce((a, b) => b.userData.age / b.userData.life > a.userData.age / a.userData.life ? b : a); o.position.copy(p); o.material.color.set(color); Object.assign(o.userData, { age: 0, life, size, v, k }); };

  // What is in the gun is always something a house up ahead is waiting for
  const ahead = () => homes.filter(o => o.state === 'want' && o.z < pos.z - 6), next = () => { const a = ahead().slice(0, 4); if (a.length) loaded = pick(a).kind; const K2 = M.KINDS[loaded]; $('load').style.background = K2.color; $('load').innerHTML = svg(K2.path, '#fff'); $('load').ariaLabel = 'Loaded: ' + K2.name; };
  const aimFor = (x, y) => { // a house near the finger, or else the ground under it
    if (x === null) { const G = M.GUNS[STORY.gun], o = ahead().filter(o => o.kind === loaded && pos.distanceTo(V(o.x, o.h, o.z)) < G.range)[0]; return o ? V(o.x, o.h, o.z) : null; }
    let best = null, near = 58; for (const o of homes) if (o.state === 'want' && o.z < pos.z - 2) for (const h of [o.h * .6, o.h + 2.4]) { const s = V(o.x, h, o.z).project(cam), r = Math.hypot((s.x + 1) / 2 * innerWidth - x, (1 - s.y) / 2 * innerHeight - y); if (r < near) { near = r; best = o; } } if (best) return V(best.x, best.h, best.z);
    const ray = new T.Raycaster(); ray.setFromCamera(new T.Vector2(x / innerWidth * 2 - 1, 1 - y / innerHeight * 2), cam); const q = V(0, 0, 0); return ray.ray.intersectPlane(new T.Plane(V(0, 1, 0), 0), q) && q.z < pos.z ? q : ray.ray.at(60, q).setY(0);
  };
  const shoot = (x, y) => {
    if (wait > 0 || over || coaled || !$('box').hidden) return; const p = aimFor(x, y); if (!p) return; const G = M.GUNS[STORY.gun], from = c.muzzle(), flat = p.clone().sub(from), far = Math.min(1, G.range / flat.length()); wait = G.reload; c.fire(); SOUND.fx(STORY.gun === 'slingshot' ? 'twang' : 'shoot'); target = p.clone(); if (STORY.gun !== 'slingshot') for (let i = 0; i < 4; i++) puff(from, '#fff3f3', 1, .5, V(gauss(), 1 + Math.random(), gauss()));
    for (let i = 0; i < G.shots; i++) { const to = from.clone().addScaledVector(flat, far), miss = G.spread * (.35 + .65 * flat.length() * far / G.range); to.x += gauss() * miss; to.z += gauss() * miss; if (far < 1) to.y = 0; const o = M.present(scene, loaded, G.shots > 1 ? .55 : .85); o.position.copy(from); shots.push({ o, from, to, kind: loaded, t: 0, T: clamp(from.distanceTo(to) / 46, .35, 1.3), arc: STORY.gun === 'sniper' ? .4 : 1.2 + from.distanceTo(to) * .1, short: far < 1 }); } next();
  };
  const land = s => {
    scene.remove(s.o); const o = homes.filter(o => o.state === 'want').map(o => [Math.hypot(o.x - s.to.x, o.z - s.to.z), o]).filter(([r]) => r < 3.300).sort((a, b) => a[0] - b[0])[0], home = o && !s.short && o[1];
    if (home) { const ok = home.kind === s.kind; home.state = ok ? 'yes' : 'no'; home.t = 0; home.sign.material.map = B[home.kind][home.state]; if (ok) { hits++; tint(home, [1.25, 1.15, 1.1], [2.2, 1.8, 1.4]); burst(V(home.x, home.h + .5, home.z), 18); SOUND.fx('jingle'); } else { tint(home, [.8, .75, .85], [.3, .25, .4]); SOUND.fx('wrong'); } score(); }
    else { for (let i = 0; i < 4; i++) puff(s.to.clone().setY(Math.max(.4, s.to.y * .4)), '#ffffff', 1.6, .7, V(gauss() * 1.5, 1.5, gauss() * 1.5)); SOUND.fx('thud'); }
  };
  const score = () => { $('score').textContent = `${hits} / ${homes.length}`; };
  const dropCoal = () => { if (coaled || over) return; coaled = true; coalAt = t; $('coal').disabled = true; SOUND.fx('rumble'); };
  const h = hands($('c'), shoot);
  $('hud').hidden = false; $('coal').disabled = false; $('coal').onclick = dropCoal; $('leave').onclick = () => finish('skip'); $('guns').replaceChildren(...Object.entries(M.GUNS).map(([k, G]) => { const b = document.createElement('button'); b.innerHTML = svg(G.icon) + `<span>${G.name}</span>`; b.setAttribute('aria-pressed', k === STORY.gun); b.onclick = () => { STORY.gun = k; c.arm(k); wait = Math.max(wait, .3); for (const o of $('guns').children) o.setAttribute('aria-pressed', o === b); SOUND.fx('dial'); }; return b; }));
  const finish = how => { if (over) return; over = true; if (how !== 'skip' && !coaled) { STORY.delivered += hits; STORY.wanted += homes.length; GAME.choose('after', `${P.name}: ${hits} of ${homes.length} delivered`, [['Back to the sky', () => decide(key, 'gifts')]]); } else decide(key, coaled ? 'coal' : 'skip'); };
  const stage = { scene, cam, homes, pos, shoot, get hits() { return hits; }, get loaded() { return loaded; }, dropCoal, end() { h.end(); free(scene); },
    step(d) {
      t += d; const w = h.want, box = !$('box').hidden; if (!box || over) { vel.x += (w.x * 9 - vel.x) * Math.min(1, d * 3.5); vel.y += (w.y * 6 - vel.y) * Math.min(1, d * 3.5); pos.x = clamp(pos.x + vel.x * d, -15, 15); pos.y = clamp(pos.y + vel.y * d, 8, 18); pos.z -= d * (over ? 5 : 7.8); }
      c.g.position.copy(pos); c.g.position.y += .18 * Math.sin(t * 1.9); c.g.rotation.set(-vel.y * .02, PI - vel.x * .03, vel.x * .035, 'YXZ'); c.step(d); if (target) { const q = c.mount.parent.worldToLocal(target.clone()).sub(c.mount.position); c.mount.quaternion.slerp(new T.Quaternion().setFromUnitVectors(V(0, 0, 1), q.normalize()), Math.min(1, d * 14)); }
      const tall = innerHeight / innerWidth > 1; cam.fov = tall ? 62 : 48; cam.position.set(pos.x * .85, pos.y + (tall ? 7.4 : 5.6), pos.z + (tall ? 11.5 : 9)); cam.lookAt(pos.x * .9, pos.y - 5.6, pos.z - 15); flakes(d);
      wait -= d; const G = M.GUNS[STORY.gun]; $('load').style.opacity = wait > 0 ? .35 : 1; if (!ahead().some(o => o.kind === loaded) && ahead().length) next();
      for (const o of homes) { const far = pos.distanceTo(V(o.x, o.h, o.z)), s = o.sign; o.t += d; if (o.state === 'want') { const inRange = far < G.range, live = o.kind === loaded; s.material.opacity = inRange ? 1 : .5; s.scale.setScalar((inRange ? live ? 3.3 + .35 * Math.sin(t * 7) : 2.5 : 2) * clamp(far / 36, .7, 1.5)); if (o.z > pos.z + 1) { o.state = 'gone'; s.visible = false; } } else if (o.state === 'yes') { s.position.y += d * 1.5; s.material.opacity = 1 - ease(o.t, .8, 1.5); } else if (o.state === 'no') { s.position.x = o.x + Math.sin(o.t * 40) * .25 * Math.max(0, 1 - o.t * 1.6); s.material.opacity = 1 - ease(o.t, .9, 1.500); } }
      for (let i = shots.length; i--;) { const s = shots[i], k = Math.min(1, (s.t += d) / s.T); s.o.position.lerpVectors(s.from, s.to, k); s.o.position.y += Math.sin(k * PI) * s.arc; s.o.rotation.x += d * 9; s.o.rotation.z += d * 6; if (k >= 1) { shots.splice(i, 1); land(s); } }
      for (const o of sparks) if (o.visible) { const u = o.userData; u.life -= d; u.v.y -= d * 9; o.position.addScaledVector(u.v, d); o.rotation.x += d * 8; o.scale.setScalar(clamp(u.life * 1.5, .01, 1)); o.visible = u.life > 0; }
      for (const o of puffs) { const u = o.userData; if (u.age < u.life) { u.age += d; const k = u.age / u.life; o.position.addScaledVector(u.v, d); o.scale.setScalar(u.size * (.6 + 1.6 * k)); o.material.opacity = .85 * u.k * Math.min(1, k * 7) * (1 - k) ** .8; } else o.material.opacity = 0; }
      if (coaled) { const u = t - coalAt, front = pos.z - 4 - u * 34; for (let i = 0; i < (d ? 3 : 0); i++) if (u < 4) puff(V(pos.x * .5 + gauss() * 17, 3 + Math.random() * 7, front + gauss() * 14), i % 2 ? '#1d1826' : '#3a3346', 11, 2.3, V(gauss() * 2, .8, -9)); for (const o of lots) if (!o.soot && o.z > front && o.z < pos.z + 6) { o.soot = true; tint(o, [.13, .12, .16], [.08, .06, .1]); if (o.sign) { o.state = 'gone'; o.sign.visible = false; } } if (u > 5) finish('coal'); }
      curtains.forEach((o, i) => { const q = o.geometry.attributes.position; for (let j = 0; j < q.count; j++) q.setZ(j, 7 * Math.sin(q.getX(j) * .06 + t * .6 + i * 2)); q.needsUpdate = true; });
      if (pos.z < -LEN - 6) finish();
    } };
  next(); score(); show(stage); $('hud').hidden = false; if (!STORY.flown) { STORY.flown = true; $('pad').hidden = false; } if (coal) setTimeout(dropCoal, self.HOLD ? 0 : 900); return stage;
}

// ---------- Her own presents ----------
function hers() {
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(46, 1, .1, 300); scene.background = sky(['#1a1244', '#a4508f']); lights(scene, 1.05); const c = crew(scene); c.g.rotation.y = PI; const puffs = [];
  const cloud = M.group(scene); for (let i = 0; i < 5; i++) M.ball(cloud, 1 + (i % 3) * .5, M.mat('#eadcff', 1), i * 1.3 - 2.6, (i % 2) * .5, 0); for (let i = 0; i < 26; i++) { const o = i ? cloud.clone() : cloud; o.position.set((i % 2 ? 1 : -1) * (5 + i * 37 % 30), -6 - i * 13 % 9, 14 - i * 6); o.scale.setScalar(.8 + (i % 4) * .4); if (i) scene.add(o); puffs.push(o); }
  const city = M.group(scene, 9, -16, -78), K = PLACES.kit; for (let i = 0; i < 18; i++) { const h = 14 + i * 17 % 21, b = new T.Group(); K.bx(b, 3.4, h, 3.4, i % 2 ? '#5b3a86' : '#6d4796'); K.windows(b, 3.4, h, 3.4, h / 2.4 | 0, 3, 1.5); M.scatter(city, b, [[i * 3.9 - 34, 0, i % 3 * 3]]); } // New York on the horizon
  for (const [w, h, y] of [[6, 26, 0], [4.4, 9, 26], [2.6, 5, 35]]) { const b = new T.Group(); K.bx(b, w, h, w, '#7a4fa6'); K.windows(b, w, h, w, h / 2.4 | 0, 3, .8); M.scatter(city, b, [[0, y, 7]]); } M.put(city, new T.ConeGeometry(.9, 11, 8), M.glow('#ff8fbd', 1), 0, 45, 7); M.halo(city, '#ff9c6a', 70, .4).position.set(0, 10, -6);
  const list = (window.GIFTS && GIFTS.length ? GIFTS : [{}, {}, {}]).map((gift, i, all) => { const g = M.group(scene), size = .62, col = ['#ff5c9a', '#ffd34d', '#b18cff', '#7fe0ff'][i % 4]; const body = M.box(g, size, size * .8, size, col, 0, 0, 0, .06), lid = M.group(g, 0, size * .42, 0); M.box(lid, size * 1.1, size * .2, size * 1.1, col, 0, 0, 0, .05); M.box(lid, size * .2, size * .22, size * 1.12, '#fff3f3', 0, 0, 0, .02); M.box(g, size * .2, size * .82, size * 1.02, '#fff3f3', 0, 0, 0, .02); for (const s of [-1, 1]) { const b = M.ball(lid, .1, '#fff3f3', s * .1, .12, 0); b.scale.y = .6; } const glow = M.halo(g, '#ffe2a8', 1.7, .5); glow.position.z = -.3; return { gift, g, lid, glow, x: (i - (all.length - 1) / 2) * .98, open: 0, state: 'here', t: 0 }; });
  let t = 0, phase = 'rise', ready = false; const h = hands($('c'), (x, y) => { if (!ready || x === null || !$('box').hidden) return; let best = null, near = 70; for (const q of list) if (q.state === 'here' || q.state === 'open') { const s = q.g.position.clone().project(cam), r = Math.hypot((s.x + 1) / 2 * innerWidth - x, (1 - s.y) / 2 * innerHeight - y); if (r < near) { near = r; best = q; } } if (best) offer(best); });
  const send = q => { q.state = 'sent'; q.t = 0; q.from = q.g.position.clone(); SOUND.fx('shoot'); SOUND.fx('jingle'); c.fire(); check(); }, keep = q => { q.state = 'kept'; check(); };
  const offer = q => { ready = false; if (q.state === 'open') return GAME.choose('herPresent', '', [['Shoot it to New York', () => { ready = true; send(q); }], ['Leave it in the sleigh', () => { ready = true; keep(q); }]]); GAME.choose('herPresent', '', [['Shoot it to New York', () => { ready = true; send(q); }], ['Peek inside', () => { q.state = 'open'; q.t = 0; SOUND.fx('jingle'); setTimeout(() => GAME.reveal(q.gift, () => offer(q)), self.HOLD ? 0 : 900); }]]); };
  const check = () => { if (!list.some(q => q.state === 'here' || q.state === 'open')) { ready = false; setTimeout(() => GAME.choose('notAll', '', [['Fly to the North Pole', () => fade(pole)]]), self.HOLD ? 0 : 1900); } };
  const stage = { scene, cam, list, offer, get ready() { return ready; }, end() { h.end(); free(scene); }, step(d) {
    t += d; c.g.position.set(0, .15 * Math.sin(t * 1.6), 0); c.g.rotation.z = .04 * Math.sin(t); c.step(d); for (const o of puffs) { o.position.z += d * 9; if (o.position.z > 18) o.position.z -= 156; }
    const tall = innerHeight / innerWidth, k = ease(t, .4, 2.4); cam.position.set(1.8 - 1.2 * k, 3.6, tall > 1 ? 4.4 + tall * 1.5 : 5.8); cam.lookAt(.05, 2, -1.2);
    list.forEach((q, i) => { q.t += d; const u = ease(t, 1 + i * .35, 2.3 + i * .35), seat = V(q.x * (tall > 1 ? 1 : 1.35), 3.1 + .08 * Math.sin(t * 2 + i), .9); if (q.state === 'sent') { const v = clamp(q.t / 1.7, 0, 1); q.g.position.lerpVectors(q.from, city.position.clone().add(V(0, 26, 6)), v * v); q.g.position.y += Math.sin(v * PI) * 9; q.g.rotation.x += d * 8; q.g.visible = v < 1; } else if (q.state === 'kept') { q.g.position.lerp(V(q.x * .3, 1.5, .7), Math.min(1, d * 3)); q.g.scale.setScalar(Math.max(.5, q.g.scale.x - d)); } else { q.g.position.lerpVectors(V(0, 1.6, .7), seat, u); q.g.scale.setScalar(.2 + .8 * u); q.g.rotation.y = Math.sin(t * .8 + i) * .4; }
      q.open += ((q.state === 'open' ? 1 : 0) - q.open) * Math.min(1, d * 4); q.lid.position.y = .26 + q.open * .5; q.lid.rotation.z = q.open * .5; q.glow.material.opacity = .35 + .35 * q.open; q.glow.scale.setScalar(1.6 + q.open * 1.2); });
    if (phase === 'rise' && t > 3.2) { phase = 'pick'; GAME.talk('herPresents', () => ready = true); }
  } };
  show(stage); return stage;
}

// ---------- The North Pole ----------
function pole() {
  const { bx, cy, cn, bl, gable, windows, pine, LIGHT, make } = PLACES.kit, scene = new T.Scene(), cam = new T.PerspectiveCamera(44, 1, .1, 300); scene.background = sky(['#101a4c', '#4f5fae']); scene.fog = new T.Fog('#4f5fae', 45, 130); lights(scene); const G = M.put(scene, new T.PlaneGeometry(300, 300), M.mat('#f4f6ff', 1), 0, 0, 0); G.rotation.x = -PI / 2;
  const hall = (x, wall, icon, sign) => { const g = M.group(scene, x, 0, -4, -x * .05); bx(g, 5, 4, 5, wall); windows(g, 5, 4, 5, 1, 3, 1.3); gable(g, 6, 2.8, 5.8, '#c8283f', 0, 4, 0); gable(g, 4.2, 1.96, 5.9, '#ffffff', 0, 4.86, 0); bx(g, 1.5, 2.3, .3, '#7a4629', 0, 0, 2.5); bl(g, .09, '#ffce6b', .5, 1.1, 2.7); const t = M.tex(256, 256, c => { c.fillStyle = '#fff3f3'; c.beginPath(); c.arc(128, 128, 124, 0, 7); c.fill(); c.lineWidth = 10; c.strokeStyle = sign; c.stroke(); c.translate(128, 128); c.scale(7, 7); c.translate(-12, -12); c.lineWidth = 1.7; c.lineJoin = c.lineCap = 'round'; c.stroke(new Path2D(icon)); }), s = M.put(g, new T.CircleGeometry(.95, 32), new T.MeshBasicMaterial({ map: t }), 0, 4.75, 3); s.castShadow = false; for (let i = 0; i < 10; i++) bl(g, .12, M.glow(['#ff5c9a', '#ffd34d', '#7fe0ff', '#7ff0a8', '#b18cff'][i % 5], 1.5), -2.500 + i * .55, 3.85, 2.7); return g; };
  const sign = i => window.WORKSHOPS ? WORKSHOPS[i][2] : 'M12 2.5l2.9 6.3 6.9.8-5.1 4.7 1.4 6.8-6.1-3.4-6.1 3.4 1.4-6.8-5.1-4.7 6.9-.8z';
  hall(-2.95, '#ff9dba', sign(0), '#d62f72'); hall(2.95, '#8fd8cb', sign(1), '#1f8c86');
  const elf = (x, z, c, hat, ry) => { const g = M.group(scene, x, 0, z, ry); cy(g, .2, .32, .75, c, 0, .12); bl(g, .27, '#f5c4a2', 0, 1.1); cn(g, .27, .7, hat, 0, 1.25); bl(g, .08, '#ffffff', 0, 1.97); for (const s of [-1, 1]) { bl(g, .035, '#2a1a22', s * .1, 1.12, .25); bl(g, .05, '#ff8fae', s * .16, 1.02, .2, 1, 1, .4); const e = cn(g, .07, .25, '#f5c4a2', s * .33, .98, 0, 8); e.rotation.z = -s * PI / 2; bl(g, .1, hat, s * .12, .08, .1, 1, .7, 1.500); } return g; };
  const elves = [elf(-4.7, .4, '#ff5c9a', '#ffd34d', .3), elf(-1.6, 0, '#7f63d9', '#7ff0a8', -.2), elf(1.5, .2, '#3fb8af', '#ff5c9a', .2), elf(4.7, .3, '#ff8a3d', '#7f63d9', -.3)];
  const flags = M.group(scene); const RAINBOW = ['#e8404a', '#ff8a3d', '#ffd34d', '#45b06a', '#4a7fe0', '#8f5bd0']; for (let i = 0; i < 19; i++) { const x = i * .62 - 5.6, o = cn(flags, .24, .5, RAINBOW[i % 6], x, 3.1 + (x / 5.6) ** 2 * 1.2, .8, 3); o.rotation.x = PI; }
  for (const x of [-5.9, 0, 5.9]) for (let i = 0; i < 9; i++) cy(scene, .17, .17, .3, i % 2 ? '#ffffff' : '#e8404a', x, i * .3, .9); M.scatter(scene, pine(), Array.from({ length: 46 }, (_, i) => [(i % 2 ? 1 : -1) * (8 + i * 7 % 26), 0, -4 - i * 11 % 38, i, 1.1 + i % 4 * .3]));
  const c = crew(scene); c.g.position.set(0, 0, 4.6); c.g.rotation.y = PI / 2 + .25; c.g.scale.setScalar(.6); const flakes = snowfall(scene, 500, 50, 20, 40); let t = 0;
  const hub = () => window.WORKSHOPS ? GAME.choose('northPole', '', WORKSHOPS.map(([label, name]) => [label, () => mini(name)])) : GAME.note('In progress');
  const mini = name => { const W = window[name], host = $('mini'); GAME.paused = true; host.hidden = false; W.open(host, made => { host.replaceChildren(); host.hidden = true; GAME.paused = false; if (made) STORY[name] = made; hub(); }); };
  show({ scene, cam, end() { free(scene); }, step(d) { t += d; flakes(d); c.step(d, true); elves.forEach((e, i) => { e.position.y = Math.abs(Math.sin(t * 4 + i)) * .16; e.rotation.z = .08 * Math.sin(t * 4 + i); }); const tall = innerHeight / innerWidth; cam.position.set(0, tall > 1 ? 8 : 5, tall > 1 ? 10 + 8.2 * tall : 13); cam.lookAt(0, 3, 0); if (t - d < 1.2 && t >= 1.2) GAME.talk('welcomeNorth', hub); } });
}
window.SLEIGH = { STORY, globe: () => fade(globe), start(where) { const f = { sleigh: globe, presents: hers, northpole: pole }[where]; f ? f() : flight(where); }, now: { globe, flight, hers, pole, guns } };
})();
