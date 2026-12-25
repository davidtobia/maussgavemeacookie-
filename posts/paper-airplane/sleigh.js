// Chapter 2: plan the route, fly round the globe, and find her own presents. The cities themselves are in ride.js.
// Each stage is { scene, cam, step(seconds), end() }. GAME draws whichever stage is showing.
(() => {
const T = THREE, M = MODELS, $ = id => document.getElementById(id), V = (x, y, z) => new T.Vector3(x, y, z), clamp = T.MathUtils.clamp, ease = (u, a = 0, b = 1) => T.MathUtils.smoothstep(u, a, b), PI = Math.PI, pick = a => a[Math.random() * a.length | 0];
// The route: the order of the cities, and what each one gets ('gifts', 'coal', or '' to skip it)
const CITIES = ['tokyo', 'cairo', 'rio', 'honolulu'], STORY = { score: {} /* the best run in each city */, get points() { return Object.values(this.score).reduce((a, b) => a + b, 0); }, set points(n) { /* always the sum, also when a saved story is put back */ }, done: {}, delivered: 0, wanted: 0, route: [...CITIES], plan: Object.fromEntries(CITIES.map(k => [k, 'gifts'])) };
const sky = colors => M.tex(8, 512, (g, w, h) => { const k = g.createLinearGradient(0, 0, 0, h); k.addColorStop(0, colors[0]); k.addColorStop(.62, colors[1]); k.addColorStop(1, colors[1]); g.fillStyle = k; g.fillRect(0, 0, w, h); });
const lights = (scene, k = 1) => { const a = new T.HemisphereLight('#ffe6f0', '#8a6ab0', 1.7 * k), b = new T.DirectionalLight('#ffe3c8', 1.9 * k); b.position.set(-6, 12, 9); scene.add(a, b); };

// The sleigh with everybody in it. It faces its own +z
function crew(scene) {
  const g = M.group(scene), s = M.sleigh(g), her = M.hero(g, true), santa = M.santa(g), dog = M.dog(g, 0, 0, PI), team = [], H = her.userData, U = santa.userData;
  her.position.set(-.3, .62, .15); her.scale.setScalar(.86); santa.position.set(.33, .55, .05); santa.scale.setScalar(.8); dog.position.set(0, 1.32, -.72); dog.scale.setScalar(.8);
  for (let i = 0; i < 4; i++) { const r = M.reindeer(g, i === 3); r.position.set(i % 2 ? -.5 : .5, 0, i < 2 ? 2.7 : 4.3); team.push(r); } M.halo(team[3], '#ff5c5c', 1.3, .7).position.set(0, 1.38, .95);
  for (const x of [-.5, .5]) { const c = M.cyl(g, .018, .018, 3.5, '#7a4629', x, .9, 2.6); c.rotation.x = PI / 2; }
  ARMS.wear(dog, GAME.S.dogHas); const dance = DANCE(scene, dog, { userData: { arms: [] } }), mount = M.group(g, -.86, 1.12, .55), gun = M.slingshot(mount); let kick = 0, t = 0;
  return { g, her, dog, santa, team, sleigh: s, gun: mount, fire() { kick = 1; },
    step(d, still) {
      t += d; kick = Math.max(0, kick - d * 4); gun.position.z = -.35 * kick; team.forEach((r, i) => { const k = still ? 0 : Math.sin(t * 9 + i * 1.7); r.position.y = .1 * k; r.userData.legs[0].rotation.x = .65 * k; r.userData.legs[1].rotation.x = -.65 * k; });
      U.body.rotation.z = -.16 + .1 * Math.sin(t * 1.3); U.head.rotation.set(.1 + .12 * Math.sin(t * .9), .25 * Math.sin(t * .6), .28 * Math.sin(t * 1.1)); U.flop.rotation.z = -1 + .3 * Math.sin(t * 2.1); U.eyes.forEach((e, i) => e.scale.y = i ? .45 : .8); U.arms[1].rotation.z = .9 + .3 * Math.sin(t * 1.7);
      H.arms.forEach(a => a.rotation.x = -1.1 - .2 * kick); dance(d, true, still); g.updateMatrixWorld();
    } };
}
function snowfall(scene, n, w, h, l) { const p = new Float32Array(n * 3), v = []; for (let i = 0; i < n; i++) { p.set([(Math.random() - .5) * w, Math.random() * h, -Math.random() * l], i * 3); v.push(1 + Math.random()); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(p, 3)); const o = new T.Points(g, new T.PointsMaterial({ size: .35, map: M.soft, transparent: true, depthWrite: false })); o.frustumCulled = false; scene.add(o); return d => { for (let i = 0; i < n; i++) if ((p[i * 3 + 1] -= v[i] * d * 1.6) < 0) p[i * 3 + 1] = h; g.attributes.position.needsUpdate = true; }; }

// Dragging steers, a tap is a tap. Works with several fingers at once. The middle of the stick comes along behind the finger, so turning back is instant.
// With onDrag there is no stick: it hears how far the finger moved, every time it moves
function hands(canvas, onTap, onDrag) {
  const off = [], on = (o, e, f) => { o.addEventListener(e, f); off.push(() => o.removeEventListener(e, f)); }, keys = {}, touches = new Map(), want = new T.Vector2();
  on(canvas, 'pointerdown', e => { touches.set(e.pointerId, { x: e.clientX, y: e.clientY, a: e.clientX, b: e.clientY, drag: false }); try { canvas.setPointerCapture(e.pointerId); } catch { /* a synthetic pointer */ } });
  on(canvas, 'pointermove', e => { const q = touches.get(e.pointerId); if (!q) return; const x = e.clientX - q.x, y = e.clientY - q.y; if (Math.hypot(x, y) > 12) q.drag = true; if (onDrag) { onDrag(e.clientX - q.a, e.clientY - q.b); q.a = e.clientX; q.b = e.clientY; return; } if (q.drag) { q.x = e.clientX - clamp(x, -60, 60); q.y = e.clientY - clamp(y, -60, 60); want.set(clamp(x / 60, -1, 1), clamp(-y / 60, -1, 1)); $('pad').hidden = true; } });
  for (const e of ['pointerup', 'pointercancel']) on(canvas, e, ev => { const q = touches.get(ev.pointerId); touches.delete(ev.pointerId); if (!q) return; if (q.drag) { if (!onDrag) want.set(0, 0); } else if (e === 'pointerup' && $('box').hidden) onTap(ev.clientX, ev.clientY); });
  const key = down => e => { if (/^(Arrow|Key[WASD])/.test(e.code)) { keys[e.code] = down; const k = (...c) => c.some(c => keys[c]) ? 1 : 0; want.set(k('ArrowRight', 'KeyD') - k('ArrowLeft', 'KeyA'), k('ArrowUp', 'KeyW') - k('ArrowDown', 'KeyS')); $('pad').hidden = true; } else if (down && e.code === 'Space' && e.target.tagName !== 'BUTTON') onTap(null); };
  on(window, 'keydown', key(true)); on(window, 'keyup', key(false)); return { want, end: () => off.forEach(f => f()) };
}
const fade = next => { $('fade').className = 'on'; setTimeout(() => { next(); setTimeout(() => $('fade').className = '', 60); }, self.HOLD ? 0 : 450); };
const show = stage => { if (GAME.stage && GAME.stage.end) GAME.stage.end(); $('hud').hidden = $('pad').hidden = true; GAME.stage = stage; GAME.lift = 0; };
// Gives back everything a scene was holding. A picture that is still used elsewhere is simply sent to the graphics card again
const free = scene => { scene.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.isInstancedMesh || o.isLight) o.dispose(); for (const m of [].concat(o.material || [])) for (const k of ['map', 'emissiveMap', 'alphaMap']) if (m[k]) m[k].dispose(); }); if (scene.background && scene.background.isTexture) scene.background.dispose(); };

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
  const pins = [...CITIES.map(k => [k, PLACES[k]]), ['home', NEWYORK]].map(([key, p]) => {
    const g = M.group(ball), state = STORY.done[key], C = key === 'home' ? '#ff4f9c' : state === 'coal' ? '#2b2333' : state ? '#9b94b5' : '#ffce6b', n = onGlobe(p.lat, p.lon, 1); g.position.copy(n).multiplyScalar(R); g.quaternion.setFromUnitVectors(V(0, 1, 0), n);
    M.cyl(g, .025, .025, .4, '#ffffff', 0, .2, 0); M.ball(g, .13, M.glow(C, .5), 0, .45, 0); const t = M.tex(512, 96, (c, w, h) => { c.font = '600 54px Fredoka,sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; const q = c.measureText(p.name).width + 48; c.fillStyle = '#fff3f3'; c.beginPath(); c.roundRect((w - q) / 2, 8, q, 80, 40); c.fill(); c.fillStyle = state ? '#9b7f8f' : '#59203f'; c.fillText(p.name, w / 2, 51); });
    const o = new T.Sprite(new T.SpriteMaterial({ map: t, transparent: true, depthWrite: false })); o.scale.set(1.9, .356, 1); o.position.y = .82; g.add(o); return { key, p, g, label: o, state };
  });
  const c = crew(scene); c.g.scale.setScalar(.2); let heading = PI / 2, t = 0, asked = false, gone = false, trip = null, trail = null;
  // The way from one place to the next, and a ribbon along the whole route
  const between = (a, b, u) => ({ lat: a.lat + (b.lat - a.lat) * u, lon: a.lon + turn(a.lon, b.lon) * u });
  const chart = keys => {
    if (trail) { scene.remove(trail); ball.remove(trail); trail.geometry.dispose(); trail = null; } if (!keys.length) return;
    const pts = []; let from = at; for (const k of keys) { const to = PLACES[k]; for (let i = pts.length ? 1 : 0; i <= 14; i++) { const q = between(from, to, i / 14); pts.push(onGlobe(q.lat, q.lon, R + .06)); } from = to; }
    trail = M.put(ball, new T.TubeGeometry(new T.CatmullRomCurve3(pts), pts.length * 2, .03, 6), M.glow('#ff8fc0', .6)); trail.castShadow = false;
  };
  const arrive = key => fade(() => STORY.plan[key] === 'coal' ? coalRun(key) : RIDE.dive(key));
  const stage = { scene, cam, pins, at, chart, end() { free(scene); }, skip() { if (gone) return; gone = true; trip = null; asked = true; GAME.shut(); for (const k of CITIES) STORY.done[k] ||= 'skip'; fade(ending); },
    fly(key) { const from = { ...at }, to = PLACES[key], x = turn(from.lon, to.lon) * Math.cos((from.lat + to.lat) * PI / 360), y = to.lat - from.lat; trip = { key, from, to, t: 0, T: clamp(Math.hypot(x, y) / 45, 1.3, 3.2), heading: Math.atan2(y, x) }; },
    step(d) {
      t += d; stars(d * .12);
      if (trip) { trip.t += d; Object.assign(at, between(trip.from, trip.to, ease(trip.t / trip.T))); at.lon = turn(0, at.lon); heading += Math.atan2(Math.sin(trip.heading - heading), Math.cos(trip.heading - heading)) * Math.min(1, d * 6); if (trip.t >= trip.T + .3) { const { key } = trip; trip = null; gone = true; arrive(key); } }
      ball.rotation.set(at.lat * PI / 180 - TILT, -PI / 2 - at.lon * PI / 180, 0);
      const up = V(0, Math.sin(TILT), Math.cos(TILT)), north = V(0, Math.cos(TILT), -Math.sin(TILT)), dir = V(Math.cos(heading), 0, 0).addScaledVector(north, Math.sin(heading)); c.g.position.copy(up).multiplyScalar(R + .62 + .05 * Math.sin(t * 2.4)); c.g.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(up.clone().cross(dir), up, dir)); c.step(d);
      const tall = innerHeight / innerWidth, dist = 8.5 + (tall > 1 ? 4.4 * Math.min(1.8, tall) : 2.6); cam.position.set(0, 2.6, dist); cam.lookAt(0, .5, 0);
      for (const q of pins) q.label.material.opacity = apart(at, q.p) < 5 ? 0 : clamp((q.g.getWorldPosition(V(0, 0, 0)).z - .6) / 1.2, 0, 1);
      if (!asked && t > .8) { asked = true; const list = () => plan(chart, key => key ? stage.fly(key) : fade(ending)); if (STORY.told) list(); else { STORY.told = true; explain(list); } }
    } };
  chart(STORY.route.filter(k => !STORY.done[k] && STORY.plan[k])); show(stage); return stage;
}
// A place is finished with once she has flown over it. When nothing on the route is left, her own presents turn up
function decide(key, what) { STORY.done[key] = what; SOUND.play('ballet'); fade(STORY.route.some(k => !STORY.done[k] && STORY.plan[k]) ? globe : ending); }
// The score, the flight home with the bag, and then what was in it
const ending = () => TALLY.start(() => fade(homeward), () => { STORY.done = {}; fade(globe); }), homeward = from => BAG.start(want => { STORY.peeked = false; fade(() => hers(want && !!window.PEEK)); }, from), peek = from => { PEEK.opened = STORY.opened ||= {}; inside('PEEK', r => { STORY.peeked = true; (STORY.won ||= {})[r.won] = true; hers(true, true); }, from); }, WRAPS = ['#ff8fb8', '#5f8be8', '#f7b92c']; // the colors of the wrapping paper in peek.js

// What's up next: drag the cities into order, and pick presents or coal for each. Tapping the lit icon again skips the city
const GIFT = '<svg viewBox="0 0 26 26"><path d="M4 12v10h18V12M3 8h20v4H3zM13 8v14M13 8C5 8 7 1 10 3q2 1 3 5c1-4 1-4 3-5 3-2 5 5-3 5"/></svg>', COAL = '<svg viewBox="0 0 26 26"><path d="M3 17l3-9 8-5 7 5 2 9-6 6H8zM6 8l8 3 7-3M14 11l-3 12"/></svg>', GRIP = '<svg viewBox="0 0 26 26"><path d="M6 9h14M6 17h14"/></svg>';
const tap = (b, run) => { // lifting the finger counts, because a phone can swallow the first click after a drag
  b.onpointerup = e => { const r = b.getBoundingClientRect(); if (!e.button && e.clientX > r.left && e.clientX < r.right && e.clientY > r.top && e.clientY < r.bottom) run(); }; b.onclick = e => { if (!e.detail) run(); };
};
// The first time, a card that says how it works: the job, then what the two icons do, then how to drag
function explain(then) {
  const [job, icons, order] = (window.WORDS || {}).howTo || []; if (!job) return then(); const go = document.createElement('button'), row = (cls, text, art) => { const p = document.createElement('p'); p.className = cls; p.innerHTML = art; p.append(Object.assign(document.createElement('span'), { textContent: text })); return p; };
  go.className = 'go'; go.textContent = 'Choose the cities'; tap(go, () => { if ($('box').hidden) return; SOUND.fx('click'); GAME.shut(); then(); }); GAME.choose('', '', [], 'howto'); $('picks').replaceChildren(row('job', job, ''), row('', icons, `<em><i class="gifts">${GIFT}</i><i class="coal">${COAL}</i></em>`), row('', order, `<em><i class="grip">${GRIP}</i></em>`), go); $('picks').hidden = false;
}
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

// ---------- Coal, for a city that has been bad ----------
function coalRun(key) {
  const P = PLACES[key], K = PLACES.kit, scene = new T.Scene(), cam = new T.PerspectiveCamera(52, 1, .1, 420), LEN = 150, X = [-24.5, -15.8, -7.2, 7.2, 15.8, 24.5]; scene.background = sky(P.sky); scene.fog = new T.Fog(P.fog, 60, 210); lights(scene);
  const ground = M.put(scene, new T.PlaneGeometry(420, 640), M.mat(P.ground, 1), 0, 0, -120); ground.rotation.x = -PI / 2; const lane = M.put(scene, new T.PlaneGeometry(5.4, 640), M.mat(P.lane, .5), 0, .04, -120); lane.rotation.x = -PI / 2;
  const kinds = P.houses.map(make => ({ g: make(), spots: [] })), lots = []; let n = 0;
  for (let z = -4; z > -LEN - 90; z -= 9.5) for (const x of X) { const k = n++ * 7 % kinds.length, o = { x: x + Math.random() * .8 - .4, z: z + Math.random() * 1.6, k, i: kinds[k].spots.length }; kinds[k].spots.push([o.x, 0, o.z, x < 0 ? PI / 2 : -PI / 2, .95 + Math.random() * .25]); lots.push(o); }
  kinds.forEach(k => k.meshes = M.scatter(scene, k.g, k.spots)); const tint = (o, lit, lamp) => { for (const m of kinds[o.k].meshes) { m.setColorAt(o.i, new T.Color(...(m.userData.lamp ? lamp : lit))); m.instanceColor.needsUpdate = true; } };
  P.props.forEach(([make, count]) => M.scatter(scene, make(), Array.from({ length: count }, () => [(Math.random() < .5 ? -1 : 1) * (pick([3.4, 11.5, 20.2, 30, 36, 44]) + Math.random() - .5), 0, -Math.random() * (LEN + 90), Math.random() * 6, .85 + Math.random() * .5])));
  const mark = K.make(P.landmark)(); mark.position.set(4, 0, -LEN - 110); mark.scale.setScalar(2); scene.add(mark); const flakes = P.snow ? snowfall(scene, 500, 110, 40, LEN + 60) : () => {};
  const c = crew(scene), pos = V(0, 12, 8), lumps = [], puffs = Array.from({ length: 110 }, () => { const o = new T.Sprite(new T.SpriteMaterial({ map: M.soft, transparent: true, depthWrite: false, opacity: 0 })); o.userData = { age: 9, life: 1, v: V(0, 0, 0) }; scene.add(o); return o; }), rock = new T.IcosahedronGeometry(.6, 0); c.g.rotation.y = PI; let t = 0, q = 0, over = false, wait = 0;
  const stage = { scene, cam, lots, end() { free(scene); }, skip() { if (!over) { over = true; decide(key, 'coal'); } }, step(d) {
    t += d; pos.z -= d * 15; c.g.position.copy(pos); c.g.position.y += .18 * Math.sin(t * 1.9); c.step(d); flakes(d); const tall = innerHeight > innerWidth; cam.fov = tall ? 62 : 48; cam.position.set(0, pos.y + (tall ? 7.4 : 5.6), pos.z + (tall ? 11.5 : 9)); cam.lookAt(0, pos.y - 5.6, pos.z - 15);
    if (t > .8 && t < 5.6 && (wait -= d) < 0) { wait = .07; const o = M.put(scene, rock, '#2b2333'), to = V((Math.random() - .5) * 50, .6, pos.z - 14 - Math.random() * 34); o.position.copy(pos); lumps.push({ o, from: pos.clone(), to, t: 0 }); if (!(q % 9)) SOUND.fx('rumble'); }
    for (let i = lumps.length; i--;) { const l = lumps[i], k = Math.min(1, (l.t += d) / .8); l.o.position.lerpVectors(l.from, l.to, k); l.o.position.y += Math.sin(k * PI) * 5; l.o.rotation.x += d * 9; if (k < 1) continue; lumps.splice(i, 1); scene.remove(l.o); if (i % 2) SOUND.fx('thud'); for (let j = 0; j < 3; j++) { const p = puffs[q++ % puffs.length]; p.position.copy(l.to); p.material.color.set(j % 2 ? '#1d1826' : '#4a4258'); Object.assign(p.userData, { age: 0, life: 1.8, v: V((Math.random() - .5) * 6, 2 + Math.random() * 3, (Math.random() - .5) * 6) }); } for (const o of lots) if (!o.soot && Math.hypot(o.x - l.to.x, o.z - l.to.z) < 9) { o.soot = true; tint(o, [.13, .12, .16], [.08, .06, .1]); } }
    for (const o of puffs) { const u = o.userData; u.age += d; const k = u.age / u.life; o.visible = k < 1; o.position.addScaledVector(u.v, d); o.scale.setScalar(5 + 8 * k); o.material.opacity = .85 * Math.min(1, k * 7) * Math.max(0, 1 - k); }
    if (t > 7.4 && !over) { over = true; decide(key, 'coal'); }
  } };
  show(stage); return stage;
}

// ---------- Her own presents ----------
// Opens a game of its own over this one, and comes back here when it is done
function inside(name, done, ...from) {
  const W = window[name], host = $('mini'), own = name === 'BOSS' || name === 'PEEK'; let over = false; GAME.paused = true; if (GAME.S.musing) { GAME.S.musing = null; GAME.S.busy = false; } $('idea').hidden = true; host.hidden = false; $('sound').style.zIndex = own ? 1 : ''; // these two have an arrow of their own
  const back = made => { if (over) return; over = true; SKIP.inside(null); host.replaceChildren(); host.hidden = true; $('sound').style.zIndex = ''; GAME.paused = false; done(made); }; W.open(host, back, ...from); SKIP.inside(own ? null : () => W.skip(() => back({ skipped: true })));
}
// If she wants to know, she picks one, plays its game and comes back here, as often as she likes. Then they are shot home, one after the other, and Santa turns around
//   picks: she gets to pick. back: she has just been playing, or 'sent' once the presents are gone. STORY.won and STORY.opened hold which games she has won and which presents she has opened
function hers(picks, back) {
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(46, 1, .1, 300); scene.background = sky(['#1a1244', '#a4508f']); lights(scene, 1.05); const c = crew(scene); c.g.rotation.y = PI; const puffs = [];
  const cloud = M.group(scene); for (let i = 0; i < 5; i++) M.ball(cloud, 1 + (i % 3) * .5, M.mat('#eadcff', 1), i * 1.3 - 2.6, (i % 2) * .5, 0); for (let i = 0; i < 26; i++) { const o = i ? cloud.clone() : cloud; o.position.set((i % 2 ? 1 : -1) * (5 + i * 37 % 30), -6 - i * 13 % 9, 14 - i * 6); o.scale.setScalar(.8 + (i % 4) * .4); if (i) scene.add(o); puffs.push(o); }
  const city = M.group(scene, 9, -16, -78), K = PLACES.kit; for (let i = 0; i < 18; i++) { const h = 14 + i * 17 % 21, b = new T.Group(); K.bx(b, 3.4, h, 3.4, i % 2 ? '#5b3a86' : '#6d4796'); K.windows(b, 3.4, h, 3.4, h / 2.4 | 0, 3, 1.5); M.scatter(city, b, [[i * 3.9 - 34, 0, i % 3 * 3]]); } // New York on the horizon
  for (const [w, h, y] of [[6, 26, 0], [4.4, 9, 26], [2.6, 5, 35]]) { const b = new T.Group(); K.bx(b, w, h, w, '#7a4fa6'); K.windows(b, w, h, w, h / 2.4 | 0, 3, .8); M.scatter(city, b, [[0, y, 7]]); } M.put(city, new T.ConeGeometry(.9, 11, 8), M.glow('#ff8fbd', 1), 0, 45, 7); M.halo(city, '#ff9c6a', 70, .4).position.set(0, 10, -6);
  const list = (window.GIFTS && GIFTS.length ? GIFTS : [{}, {}, {}]).map((gift, i, all) => { const g = M.group(scene), size = .62, col = WRAPS[i % 3], opened = (STORY.opened || {})[i]; const body = M.box(g, size, size * .8, size, col, 0, 0, 0, .06), lid = M.group(g, 0, size * .42, 0); M.box(lid, size * 1.1, size * .2, size * 1.1, col, 0, 0, 0, .05); M.box(lid, size * .2, size * .22, size * 1.12, '#fff3f3', 0, 0, 0, .02); M.box(g, size * .2, size * .82, size * 1.02, '#fff3f3', 0, 0, 0, .02); for (const s of [-1, 1]) { const b = M.ball(lid, .1, '#fff3f3', s * .1, .12, 0); b.scale.y = .6; } const glow = M.halo(g, '#ffe2a8', 1.7, .5); glow.position.z = -.3; if (opened) { lid.position.set(.12, size * .85, 0); lid.rotation.z = -.4; } return { g, x: (i - (all.length - 1) / 2) * .98, state: 'here', t: 0 }; });
  let t = back ? 2.3 : 0, phase = 'rise', wait = .5;
  const play = i => { if (phase !== 'pick') return; phase = 'gone'; GAME.shut(); SOUND.fx('jingle'); fade(() => peek((STORY.won || {})[i] ? 'won' + (i + 1) : ['one', 'two', 'three'][i])); };
  const choose = () => { // tap a present, or its button
    phase = 'pick'; GAME.choose('', 'Pick a present', [['Keep going', () => phase = 'shoot']], 'trios'); const row = document.createElement('div'); row.className = 'trio'; $('picks').prepend(row);
    list.forEach((q, i) => { const b = document.createElement('button'), won = (STORY.won || {})[i]; b.innerHTML = GIFT + (won ? '<svg class="won" viewBox="0 0 26 26"><path d="M5 14l5 5L21 7"/></svg>' : ''); b.style.color = WRAPS[i]; b.ariaLabel = ['Pink', 'Blue', 'Yellow'][i] + ' present' + (won ? ', level cleared' : ''); b.onclick = () => play(i); row.append(b); });
  };
  const tap = e => { if (phase !== 'pick') return; let best = -1, near = 80; list.forEach((q, i) => { const s = q.g.position.clone().project(cam), r = Math.hypot((s.x + 1) / 2 * innerWidth - e.clientX, (1 - s.y) / 2 * innerHeight - e.clientY); if (r < near) { near = r; best = i; } }); if (best >= 0) play(best); }; $('c').addEventListener('pointerup', tap);
  const send = q => { q.state = 'sent'; q.t = 0; q.from = q.g.position.clone(); SOUND.fx('shoot'); SOUND.fx('jingle'); c.fire(); };
  let turn = null; const after = () => { phase = 'after'; turn = TURN({ scene, cam, c, home: V(0, 0, 0), done: () => fade(pole) }); };
  if (back === 'sent') list.forEach(q => Object.assign(q, { state: 'sent', t: 9, from: V(0, 0, 0) }));
  const stage = { scene, cam, list, get picks() { return picks && phase !== 'shoot' && phase !== 'after'; }, get turned() { return phase === 'after'; }, end() { if (turn) turn.end(); $('c').removeEventListener('pointerup', tap); free(scene); }, get skip() { return phase === 'gone' ? null : phase === 'after' ? turn.skip : () => { GAME.shut(); for (const q of list) if (q.state === 'here') { q.state = 'sent'; q.t = 9; q.from = q.g.position.clone(); } after(); }; }, step(d) {
    t += d; c.g.position.set(0, .15 * Math.sin(t * 1.6), 0); c.g.rotation.z = .04 * Math.sin(t); c.step(d); for (const o of puffs) { o.position.z += d * 9; if (o.position.z > 18) o.position.z -= 156; }
    const tall = innerHeight / innerWidth, k = ease(t, .4, 2.4); cam.position.set(1.8 - 1.2 * k, 3.6, tall > 1 ? 4.4 + tall * 1.5 : 5.8); cam.lookAt(.05, 2, -1.2); if (turn) turn.step(d, puffs);
    list.forEach((q, i) => { q.t += d; const u = ease(t, 1 + i * .35, 2.3 + i * .35), seat = V(q.x * (tall > 1 ? .84 : 1.35) + (tall > 1 ? .16 : 0), 3.1 + .08 * Math.sin(t * 2 + i), .9); if (q.state === 'sent') { const v = clamp(q.t / 1.7, 0, 1); q.g.position.lerpVectors(q.from, city.position.clone().add(V(0, 26, 6)), v * v); q.g.position.y += Math.sin(v * PI) * 9; q.g.rotation.x += d * 8; q.g.visible = v < 1; } else { q.g.position.lerpVectors(V(0, 1.6, .7), seat, u); q.g.scale.setScalar(.2 + .8 * u); q.g.rotation.y = Math.sin(t * .8 + i) * .4; }
      });
    if (phase === 'rise' && back === 'sent') after(); if (phase === 'rise' && t > 3.2) { phase = 'talk'; GAME.talk('herPresents', () => picks ? choose() : phase = 'shoot'); }
    if (phase === 'shoot' && (wait -= d) < 0) { const q = list.find(q => q.state === 'here'); if (q) { send(q); wait = list.some(q => q.state === 'here') ? .9 : 2; } else after(); }
  } };
  show(stage); return stage;
}

// ---------- The North Pole ----------
function pole(to) { // to: 'BOSS', 'JEWELRY' or 'TRAVEL' goes straight in, for testing
  const toBoss = !!to;
  const { bx, cy, cn, bl, gable, windows, pine, LIGHT, make } = PLACES.kit, scene = new T.Scene(), cam = new T.PerspectiveCamera(44, 1, .1, 300); scene.background = sky(['#101a4c', '#4f5fae']); scene.fog = new T.Fog('#4f5fae', 45, 130); lights(scene); const G = M.put(scene, new T.PlaneGeometry(300, 300), M.mat('#f4f6ff', 1), 0, 0, 0); G.rotation.x = -PI / 2;
  M.put(scene, new T.PlaneGeometry(420, 60), new T.MeshBasicMaterial({ map: M.tex(4, 256, g => { const k = g.createLinearGradient(0, 0, 0, 256); k.addColorStop(0, 'rgba(79,95,174,0)'); k.addColorStop(1, 'rgba(79,95,174,1)'); g.clearRect(0, 0, 4, 256); g.fillStyle = k; g.fillRect(0, 0, 4, 256); }), transparent: true, depthWrite: false }), 0, 30, -149).castShadow = false; // haze, so the snow fades into the sky
  const hall = (x, wall, icon, sign) => { const g = M.group(scene, x, 0, -4, -x * .05); bx(g, 5, 4, 5, wall); windows(g, 5, 4, 5, 1, 3, 1.3); gable(g, 6, 2.8, 5.8, '#c8283f', 0, 4, 0); gable(g, 4.2, 1.96, 5.9, '#ffffff', 0, 4.86, 0); bx(g, 1.5, 2.3, .3, '#7a4629', 0, 0, 2.5); bl(g, .09, '#ffce6b', .5, 1.1, 2.7); const t = M.tex(256, 256, c => { c.fillStyle = '#fff3f3'; c.beginPath(); c.arc(128, 128, 124, 0, 7); c.fill(); c.lineWidth = 10; c.strokeStyle = sign; c.stroke(); c.translate(128, 128); c.scale(7, 7); c.translate(-12, -12); c.lineWidth = 1.7; c.lineJoin = c.lineCap = 'round'; c.stroke(new Path2D(icon)); }), s = M.put(g, new T.CircleGeometry(.95, 32), new T.MeshBasicMaterial({ map: t }), 0, 4.75, 3); s.castShadow = false; for (let i = 0; i < 10; i++) bl(g, .12, M.glow(['#ff5c9a', '#ffd34d', '#7fe0ff', '#7ff0a8', '#b18cff'][i % 5], 1.5), -2.500 + i * .55, 3.85, 2.7); return g; };
  const sign = i => window.WORKSHOPS ? WORKSHOPS[i][2] : 'M12 2.5l2.9 6.3 6.9.8-5.1 4.7 1.4 6.8-6.1-3.4-6.1 3.4 1.4-6.8-5.1-4.7 6.9-.8z';
  hall(-2.95, '#ff9dba', sign(0), '#d62f72'); hall(2.95, '#8fd8cb', sign(1), '#1f8c86');
  const elf = (x, z, c, hat, ry) => { const g = M.group(scene, x, 0, z, ry); cy(g, .2, .32, .75, c, 0, .12); bl(g, .27, '#f5c4a2', 0, 1.1); cn(g, .27, .7, hat, 0, 1.25); bl(g, .08, '#ffffff', 0, 1.97); for (const s of [-1, 1]) { bl(g, .035, '#2a1a22', s * .1, 1.12, .25); bl(g, .05, '#ff8fae', s * .16, 1.02, .2, 1, 1, .4); const e = cn(g, .07, .25, '#f5c4a2', s * .33, .98, 0, 8); e.rotation.z = -s * PI / 2; bl(g, .1, hat, s * .12, .08, .1, 1, .7, 1.500); } g.userData.arms = [-1, 1].map(s => { const o = M.group(g, s * .24, .74, 0); cy(o, .05, .07, .34, c, 0, 0); bl(o, .07, '#f5c4a2', 0, .38); return o; }); return g; };
  const elves = [elf(-4.7, .4, '#ff5c9a', '#ffd34d', .3), elf(-1.6, 0, '#7f63d9', '#7ff0a8', -.2), elf(1.5, .2, '#3fb8af', '#ff5c9a', .2), elf(4.7, .3, '#ff8a3d', '#7f63d9', -.3), elf(-3, 5.4, '#4a7fe0', '#ff8a3d', 1), elf(3.4, 6, '#d9303f', '#3fae5a', -1)]; elves.forEach((e, i) => e.scale.setScalar([.8, .66, .74, .6, .7, .56][i]));
  const flags = M.group(scene); const RAINBOW = ['#e8404a', '#ff8a3d', '#ffd34d', '#45b06a', '#4a7fe0', '#8f5bd0']; for (let i = 0; i < 19; i++) { const x = i * .62 - 5.6, o = cn(flags, .24, .5, RAINBOW[i % 6], x, 3.1 + (x / 5.6) ** 2 * 1.2, .8, 3); o.rotation.x = PI; }
  for (const x of [-5.9, 0, 5.9]) for (let i = 0; i < 9; i++) cy(scene, .17, .17, .3, i % 2 ? '#ffffff' : '#e8404a', x, i * .3, .9); M.scatter(scene, pine(), Array.from({ length: 46 }, (_, i) => [(i % 2 ? 1 : -1) * (8 + i * 7 % 26), 0, -4 - i * 11 % 38, i, 1.1 + i % 4 * .3]));
  const c = crew(scene); c.g.scale.setScalar(.6); const flakes = snowfall(scene, 500, 50, 20, 40); let t = 0, paper = null;
  // Once she has been to both workshops, the battle begins. After it she can go back to any of them. line: what is said above the shops, the first time
  const hub = line => { const boss = window.BOSS && WORKSHOPS.every(([, name]) => STORY[name]); if (boss && !STORY.BOSS) return battle(); if (boss && window.ENDING && !STORY.home) return TOWN.start(); GAME.choose('northPole', '', [...WORKSHOPS, ...boss ? [['Boss battle', 'BOSS']] : []].map(([label, name]) => [label, () => mini(name)]), 'trios'); if (typeof line === 'string' && line) { $('line').textContent = line; $('line').hidden = false; $('picks').style.marginTop = ''; } };
  // White words on black, like in an old film. They stay a moment longer than the black does
  const card = text => { if (!text) return; const o = document.createElement('div'); o.id = 'card'; o.innerHTML = '<style>#card{position:fixed;inset:0;z-index:30;display:grid;place-items:center;padding:24px;background:#0d0716;animation:cardOut .9s 2.1s ease-in-out forwards}#card p{margin:0;text-align:center;color:#fff3dc;font:600 clamp(30px,min(8.6vw,13vh),72px)/1.15 Fredoka,system-ui,sans-serif;text-shadow:0 3px 14px #0d0716;animation:cardIn .5s .25s backwards,cardIn .5s 3.1s ease-in reverse forwards}@keyframes cardOut{to{background:#0d071600}}@keyframes cardIn{from{opacity:0}}</style><p role="status"></p>'; o.lastChild.textContent = text; document.body.append(o); setTimeout(() => o.style.pointerEvents = 'none', 2300); setTimeout(() => o.remove(), 3700); };
  let war = null; const battle = () => { if (war) return; war = WAR({ scene, cam, c, lend: arrive.lend(), flashback: window.BAR ? next => { inside('BAR', next); card(((window.WORDS || {}).war || {}).hours); } : null, done: () => mini('BOSS') }); }; // the panic, the flashback, and then the Rabbi
  const mini = (name, ...from) => inside(name, made => { const booked = name === 'TRAVEL' && made && made.confetti; if (made) STORY[name] = made; else if (name === 'BOSS') STORY.BOSS = {}; if (!booked) return hub(); SHRUG(() => { paper = CONFETTI(scene, 420, [-6, 6, 8, .8, 9]); setTimeout(hub, self.HOLD ? 0 : 1800); }); }, ...from); // once a trip is booked, the elf leaves too
  const calm = toBoss || WORKSHOPS.some(([, name]) => STORY[name]), arrive = ARRIVE({ scene, cam, c, elves, calm, ask: hub }); if (calm) setTimeout(() => to === 'WAR' ? battle() : toBoss ? mini(to) : hub(), self.HOLD ? 0 : 900);
  show({ scene, cam, pole: true, end() { free(scene); }, get skip() { return war ? war.skip : arrive.open ? null : arrive.skip; }, step(d) { t += d; flakes(d); if (paper) paper(d); c.step(d, t > 3.5 || calm); arrive.step(d); if (war) war.step(d); } });
}
window.SLEIGH = { STORY, globe: () => fade(globe), decide, start(where) { const f = { score: ending, hers, pick: () => hers(!!window.PEEK), santa: () => hers(false, 'sent'), sleigh: globe, presents: () => homeward('deer'), bag: homeward, sign: () => homeward('sign'), tally: () => { const q = +new URLSearchParams(location.search).get('points') || 0; CITIES.forEach((k, i) => { STORY.done[k] = q ? 'gifts' : 'coal'; if (q) STORY.score[k] = Math.round(q * [.27, .2, .24, .29][i]); }); ending(); }, northpole: () => pole(), boss: () => { for (const [, name] of window.WORKSHOPS || []) STORY[name] ||= {}; pole(window.BOSS && 'BOSS'); }, war: () => { for (const [, name] of window.WORKSHOPS || []) STORY[name] ||= {}; pole('WAR'); }, jewelry: () => pole('JEWELRY'), travel: () => { STORY.JEWELRY ||= {}; pole('TRAVEL'); }, ending: () => TOWN.start(), town: () => TOWN.start(), party: () => TOWN.party(), morning: () => ENDING.home() }[where]; f ? f() : where.startsWith('peek-') ? peek(where.slice(5)) : where.startsWith('ride-') ? RIDE.run(where.slice(5)) : RIDE.dive(where); }, now: { globe, coalRun, hers, pole }, kit: { GIFT, COAL, earth: paintEarth, onGlobe, sky, lights, crew, snowfall, hands, fade, show, free, inside } };
})();
