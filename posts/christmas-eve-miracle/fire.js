// A cartoon flame: three licks, each with a cooler color outside and a hot one in front.
//   FLAME.make(parent, x, y, z, size, licks)   FLAME.dance(flame, clock, still)   f.k is how much of it there is, f.wet how much it cowers
window.FLAME = (() => {
  const T = THREE, M = MODELS, lick = new T.LatheGeometry([[0, 0], [.15, .03], [.225, .15], [.2, .31], [.115, .5], [.04, .66], [0, .76]].map(p => new T.Vector2(...p)), 14), skin = (color, opacity) => new T.MeshBasicMaterial({ color, transparent: true, opacity, depthWrite: false }), HOT = [skin('#ff4a12', .86), skin('#ff981c', .92), skin('#ffe88a', .95)], FRONT = new T.Vector3(.78, .3, 1.12).normalize();
  return {
    make(p, x, y, z, size, licks = [[0, 0, 1], [-.2, .06, .62], [.2, -.05, .7]]) {
      const g = M.group(p, x, y, z), tongues = licks.map(([a, b, h], i) => { const t = M.group(g, a, 0, b); HOT.forEach((m, k) => { const o = new T.Mesh(lick, m); o.position.copy(FRONT).multiplyScalar(k * .1); o.scale.setScalar(1 - k * .27); o.renderOrder = 3 + k; o.raycast = () => {}; t.add(o); }); t.userData = { h, s: i * 2.1 }; return t; }), glow = M.halo(g, '#ff7a26', 2.2, .4); glow.position.y = .35; glow.raycast = () => {}; g.visible = false;
      return { g, tongues, glow, size, k: 0, want: 0, hp: 1, wet: 0, mid: new T.Vector3(x, y + .3 * size, z) };
    },
    dance(f, C, still) { for (const t of f.tongues) { const u = t.userData, w = C * (6 + u.h * 3) + u.s + f.size * 5; t.scale.set(1 + .1 * Math.sin(w * 1.3), u.h * (1.12 + (still ? 0 : .2 * Math.sin(w * 1.7) + .1 * Math.sin(w * 3.1))) * (1 - .3 * f.wet), 1 + .1 * Math.cos(w)); t.rotation.z = (still ? 0 : .13 * Math.sin(w)) + .3 * f.wet * Math.sin(C * 31); t.rotation.x = .1 * Math.cos(w * .8); } }
  };
})();

// Santa's landing set fire to the apartment. She points, and the reindeer at the window blows snow on the flames.
// Then the presents he dropped go back on the sleigh: the dog throws each one to the window and the reindeer heads it up.
// He calls everybody in (WORDS.deerCalls), and in they jump.
//   FIRE({ scene, cam, S, hero, dog, santa, deer, bits, look, say, meet, done })   meet(resume) comes between the two.   light(k) starts flame k, begin() hands her the snow
window.FIRE = ({ scene, cam, S, hero, dog, santa, deer, bits, look, say, meet, done }) => {
const T = THREE, M = MODELS, $ = id => document.getElementById(id), V = (x, y, z) => new T.Vector3(x, y, z), clamp = T.MathUtils.clamp, lerp = T.MathUtils.lerp, ease = (u, a = 0, b = 1) => T.MathUtils.smoothstep(u, a, b), PI = Math.PI, R = (a, b) => a + Math.random() * (b - a), how = $('how'), canvas = $('c');
const ROOM = { eye: [.35, .75, -.1], view: [.42, .62, 1.2], wide: 7.6 }, // the window and everything that burns, all in one picture
  LOAD = () => innerHeight > innerWidth ? { eye: [.45 + dog.position.x * .16, 1.75, -.5 + dog.position.z * .2], view: [.4, .66, 1.2], wide: innerHeight < 640 ? 6.3 : 5.4 } : { eye: [.4 + dog.position.x * .15, 2.0, -1.2], view: [.36, .46, 1.2], wide: 8.2 }; // the dog at work, with the sleigh over the window
const NOSE = V(1.35, 2.13, -3.05), F = { on: false, phase: 'burn', t: 0, clock: 0, idle: 0, aim: null, loaded: 0 }; let calls = 0;
const tell = text => { if (how.textContent !== text) how.textContent = text; how.hidden = !text; };
const next = p => { F.phase = p; F.t = 0; F.idle = 0; };

// ---- The flames
const flame = FLAME.make;
const SPOTS = [[.3, .02, -1.0, 1.4], [2.45, .86, .95, 1], [-2.2, .92, -.75, 1.35], [-.35, .75, -2.05, 1.2], [2.45, .02, 2.7, 1.3], [-2.35, .02, 1.75, 1.25], [2.35, .95, -2.75, 1.05]], fires = SPOTS.map(p => flame(scene, ...p)), hat = flame(santa.userData.head, 0, .34, -.02, .62); hat.hp = 1.35;
const light = new T.PointLight('#ff8a3c', 0, 9, 1.3); light.position.set(.2, 1.7, .2); scene.add(light);
const smoke = Array.from({ length: 16 }, (_, i) => { const o = M.halo(scene, '#6a5570', 1, 0, false); o.userData = { t: i / 16 * 1.8, of: null }; return o; }), steam = Array.from({ length: 14 }, () => { const o = M.halo(scene, '#ffffff', 1, 0, false); o.userData = { t: 9, v: V(0, 0, 0) }; return o; }); let puffed = 0;
const hiss = p => { SOUND.fx('hiss'); for (let i = 0; i < 6; i++) { const o = steam[puffed++ % steam.length]; o.position.copy(p).add(V(R(-.25, .25), R(0, .3), R(-.25, .25))); o.userData = { t: 0, v: V(R(-.5, .5), R(.7, 1.5), R(-.5, .5)) }; } };
// Snow that stays where it landed
const heaps = [], heap = f => { const g = M.group(f === hat ? santa.userData.head : scene); g.position.copy(f.g.position); if (f === hat) g.position.y -= .16; for (const [x, z, r] of [[0, 0, .26], [-.22, .06, .18], [.2, .1, .2], [.05, -.2, .17]]) M.ball(g, r, M.mat('#f6f3ff', .95), x, 0, z).scale.y = .55; g.scale.setScalar(.01); g.userData.size = f.size * (f === hat ? .95 : 1.1); heaps.push(g); return g; };

// ---- The snow itself, from his nose to her finger
const N = 170, flakes = new T.InstancedMesh(new T.SphereGeometry(1, 7, 6), new T.MeshStandardMaterial({ color: '#ffffff', emissive: '#cfe0ff', emissiveIntensity: .55, roughness: 1 }), N), dummy = new T.Object3D(), snow = Array.from({ length: N }, () => ({ t: 9, T: 1, a: V(0, 0, 0), b: V(0, 0, 0), r: .05, h: 0 })); flakes.frustumCulled = false; flakes.castShadow = false; scene.add(flakes); let spare = 0, due = 0, breath = 0;
const nose = V(0, 0, 0), ray = new T.Raycaster(), ground = new T.Plane(V(0, 1, 0), -.15), v = V(0, 0, 0), at = V(0, 0, 0), seen = p => { v.copy(p).project(cam); return [(v.x + 1) / 2 * innerWidth, (1 - v.y) / 2 * innerHeight]; };
const near = (list, x, y, reach) => { let best = null, r = reach; for (const o of list) { const [a, b] = seen(o.where()), q = Math.hypot(a - x, b - y); if (q < r) { r = q; best = o; } } return best; };
for (const f of fires) f.where = () => f.mid; hat.where = () => hat.g.getWorldPosition(at).setY(at.y + .15);

// ---- The presents
const SPREAD = [[-1.9, 2.75], [-1.35, 1.35], [-.8, .15], [.3, -1.15], [1.45, -1.05], [1.45, .55], [.3, 3.05], [2.0, 2.85], [-.55, -1.0]], gifts = bits.filter(o => o.userData.low).map((o, i) => { const g = { o, i, state: 'floor', t: 0, from: V(0, 0, 0), home: V(SPREAD[i % 9][0], .17, SPREAD[i % 9][1]), hop: 0 }; return g; });
const sleigh = M.sleigh(scene), pile = M.group(sleigh); sleigh.scale.setScalar(.82); sleigh.rotation.y = -PI / 2 - .25; sleigh.userData.sack.visible = false; sleigh.visible = false; const DOCK = V(.3, 4.25, -4.6), slot = i => V(-.36 + i % 3 * .36, .98 + (i / 3 | 0) * .02 + .1 * (i % 2), -.55 + (i / 3 | 0) * .46), spark = Array.from({ length: 20 }, (_, i) => { const o = M.put(scene, new T.OctahedronGeometry(.05), M.glow(['#ffd34d', '#ff8fbd', '#7fe0ff', '#ffffff'][i % 4], 1.4)); o.visible = false; o.castShadow = false; o.userData = { v: V(0, 0, 0), life: 0 }; return o; }); let lit = 0;
const burst = (p, n) => { for (let i = 0; i < n; i++) { const o = spark[lit++ % spark.length], a = R(0, PI * 2); o.visible = true; o.position.copy(p); o.userData.v.set(Math.cos(a) * R(.6, 1.8), R(1, 2.6), Math.sin(a) * R(.6, 1.8)); o.userData.life = .7; } };
// The dog does all of it: he runs from one to the next, picks it up, and flings it at the window
const ROUND = [5, 4, 3, 8, 2, 1, 0, 6, 7], send = g => { g.state = 'toss'; g.t = 0; g.from.copy(g.o.position); g.takes = .42 + g.from.distanceTo(nose) * .035; g.spin = V(R(-8, 8), R(-8, 8), R(-8, 8)); SOUND.fx('swipe'); burst(g.o.position, 5); };
const turn = (yaw, k) => { const a = yaw - dog.rotation.y; dog.rotation.y += Math.atan2(Math.sin(a), Math.cos(a)) * Math.min(1, k); };
function fetch() { // a loop round the rug that keeps clear of her and of Santa
  const todo = [...gifts].sort((a, b) => ROUND.indexOf(a.i % 9) - ROUND.indexOf(b.i % 9)); let trot = 0, hold = 0; SOUND.fx('bark'); S.follow = false; S.wag = 3;
  S.chase = { step(d) {
    const g = todo[0], watch = Math.atan2(dog.position.x - hero.position.x, dog.position.z - hero.position.z) - hero.rotation.y; S.wag = Math.max(S.wag, .5); look(LOAD()); hero.rotation.y += Math.atan2(Math.sin(watch), Math.cos(watch)) * Math.min(1, d * 5); if (!g) { dog.rotation.x = lerp(dog.rotation.x, 0, Math.min(1, d * 10)); dog.position.y = .06 + Math.abs(Math.sin(F.clock * 8)) * .16; turn(.1, d * 9); return; } // done, and very pleased with himself
    if (g.state === 'mouth') { hold += d; const u = hold / .36; turn(Math.atan2(nose.x - dog.position.x, nose.z - dog.position.z), d * 16); dog.rotation.x = u < .55 ? .22 * u / .55 : .22 - .85 * (u - .55) / .45; dog.position.y = .06 + (u > .55 ? .3 * (u - .55) / .45 : 0); if (u >= 1) { send(g); todo.shift(); if (todo.length % 3 === 0) SOUND.fx('bark'); } return; }
    const dx = g.o.position.x - dog.position.x, dz = g.o.position.z - dog.position.z, far = Math.hypot(dx, dz), go = Math.min(d * 4.6, Math.max(0, far - .5)); trot += d * 15; turn(Math.atan2(dx, dz), d * 14); dog.rotation.x = lerp(dog.rotation.x, .1 * Math.sin(trot * 2), Math.min(1, d * 12)); if (far > .01) { dog.position.x += dx / far * go; dog.position.z += dz / far * go; } dog.position.y = .06 + Math.abs(Math.sin(trot)) * .15;
    if (far < .56) { g.state = 'mouth'; hold = 0; SOUND.fx('pop'); }
  } };
}

// ---- Her finger
const press = e => { if (!F.on) return; F.idle = 0; if (F.phase === 'gifts') return; if (F.phase === 'call') { F.tap = true; return; } F.aim = [e.clientX, e.clientY]; F.used = true; }, drag = e => { if (F.on && F.aim) { F.aim = [e.clientX, e.clientY]; F.idle = 0; } }, let_go = () => { F.aim = null; }, EVENTS = [['pointerdown', press], ['pointermove', drag], ['pointerup', let_go], ['pointercancel', let_go]];
for (const [name, f] of EVENTS) canvas.addEventListener(name, f);
const end = () => { for (const [name, f] of EVENTS) canvas.removeEventListener(name, f); tell(''); $('rant').hidden = true; S.from = null; if (F.phase === 'call') { S.think = 0; $('idea').hidden = true; } if (S.chase) { S.chase = null; dog.rotation.x = 0; dog.position.y = .06; } F.on = false; };

// ---- Everybody in. They jump over the wall, one after another, and the reindeer goes to the front
let chin, crew = null; const leap = (o, seat, turn, when, spin, sound) => ({ o, seat, turn, when, spin, sound, from: o.position.clone(), yaw: o.rotation.y, in: false });
function board() { const D = deer(); crew = [leap(dog, V(-.3, 1.2, .3), .5, .1, [-2, 0, 0], 'bark'), leap(hero, V(.12, .95, .72), .2, .45, [0, 1, 0], 'squeak'), leap(santa, V(.05, 1.15, -.25), .1, .85, [1, 0, .5], 'boom'), ...D ? [leap(D, V(0, .1, 2.35), 0, 1.35, [0, 0, 0], 'jingle')] : []]; look(innerHeight > innerWidth ? { eye: [.25, 3.4, -2], view: [.4, .5, 1.2], wide: innerHeight < 640 ? 5.8 : 5 } : { eye: [.3, 3.9, -2.4], view: [.36, .36, 1.2], wide: 7 }); SOUND.fx('whoosh'); }
function jump(q) {
  const { o, seat, spin } = q, k = clamp((F.t - q.when) / .85, 0, 1); if (k <= 0) return; if (!q.up) { q.up = true; q.from.copy(o.position); q.yaw = o.rotation.y; SOUND.fx('swipe'); burst(o.position, 5); }
  sleigh.localToWorld(at.copy(seat)); o.position.lerpVectors(q.from, at, k); o.position.y += 1.5 * Math.sin(k * PI); const e = ease(k, .05, .9); o.rotation.set(spin[0] * e * PI * 2, lerp(q.yaw, sleigh.rotation.y + q.turn, e) + spin[1] * e * PI * 2, spin[2] * Math.sin(k * PI) * 2); if (k === 1) { o.rotation.set(0, sleigh.rotation.y + q.turn, sleigh.rotation.z); if (!q.in) { q.in = true; F.dip = 1; SOUND.fx(q.sound); burst(at, 8); if (o === santa) { S.shake = .7; F.sink = 1; } } }
}

const burnt = () => fires.every(f => f.want === 0);
return { F, end, fires, gifts, hat, light(i) { const f = fires[i]; if (f && !f.want) { f.want = .8; f.g.visible = true; SOUND.fx('hiss'); } }, count: SPOTS.length,
  begin() { F.on = true; look(ROOM); fires.forEach(f => { f.want = 1; f.g.visible = true; }); next('snow'); F.how = 'Hold and drag to aim the snow'; },
  step(d, still) {
    F.t += d; F.clock += d; F.idle += d; const C = F.clock, all = [...fires, hat], head = deer() && deer().userData.head; let heat = 0, hit = null;
    // where she is pointing: a flame if one is close, or the floor
    if (head) head.updateWorldMatrix(true, false), nose.set(0, -.01, .36).applyMatrix4(head.matrixWorld); else nose.copy(NOSE); // Nobody gets stuck here. If she lets go for a few seconds, or it takes too long, he finds the flames by himself until they are all out
    const busy = F.on && (F.phase === 'snow' || F.phase === 'hat'), late = busy && F.t > (F.phase === 'snow' ? 22 : 8), alone = late || busy && !F.aim && F.idle > (F.used ? 3.5 : 8), blow = busy && (F.aim || alone); let to = null;
    if (blow) { const burning = (F.phase === 'hat' ? [hat] : fires).filter(f => f.want > 0); hit = alone ? burning.includes(F.mine) ? F.mine : F.mine = burning[0] : near(burning, ...F.aim, Math.max(66, Math.min(innerWidth, innerHeight) * .19)); if (hit) to = hit.where().clone(); else if (!F.aim) to = V(0, .1, 0); else { ray.setFromCamera(new T.Vector2(F.aim[0] / innerWidth * 2 - 1, 1 - F.aim[1] / innerHeight * 2), cam); to = ray.ray.intersectPlane(ground, V(0, 0, 0)) || V(0, 0, 0); to.set(clamp(to.x, -3.4, 3.4), .1, clamp(to.z, -2.9, 3.2)); }
      due += d * 110; breath -= d; if (breath <= 0) { breath = .13; SOUND.fx('swipe'); } while (due > 1) { due--; const s = snow[spare++ % N]; s.t = 0; s.a.copy(nose); s.b.copy(to).add(V(R(-.22, .22), R(-.12, .2), R(-.22, .22))); const far = s.a.distanceTo(s.b); s.T = .16 + far * .062; s.r = R(.05, .135); s.h = R(.05, .3) + far * .06; }
      hero.rotation.y += Math.atan2(Math.sin(Math.atan2(to.x - hero.position.x, to.z - hero.position.z) - hero.rotation.y), Math.cos(Math.atan2(to.x - hero.position.x, to.z - hero.position.z) - hero.rotation.y)) * Math.min(1, d * 8); }
    if (head) { const a = to || (F.phase === 'gifts' ? null : null), dx = a ? a.x - 1.35 : 0, dy = a ? a.y - 2.13 : 0, dz = a ? a.z + 3.4 : 1, yaw = a ? clamp(Math.atan2(dx, dz), -1.1, 1.1) : .35 * Math.sin(C * .9), pitch = a ? clamp(Math.atan2(-dy, Math.hypot(dx, dz)), -.3, .8) : .12 * Math.sin(C * 1.6), k = Math.min(1, d * 12); F.yaw = lerp(F.yaw || 0, yaw, k); F.pitch = lerp(F.pitch || 0, pitch, k); F.nod = Math.max(0, (F.nod || 0) - d * 3.2); head.rotation.set(F.pitch - 1.1 * Math.sin(F.nod * PI), F.yaw, blow ? .05 * Math.sin(C * 46) : 0); }
    for (let i = 0; i < N; i++) { const s = snow[i]; s.t += d; const u = s.t / s.T; if (u < 1.25 && s.T < 5) { const q = Math.min(1, u); dummy.position.lerpVectors(s.a, s.b, q); dummy.position.y += s.h * Math.sin(q * PI); dummy.scale.setScalar(s.r * (u > 1 ? 1 - (u - 1) * 4 : .55 + .6 * q)); } else dummy.scale.setScalar(0); dummy.updateMatrix(); flakes.setMatrixAt(i, dummy.matrix); } flakes.instanceMatrix.needsUpdate = true;

    for (const f of all) {
      if (hit === f) { f.wet = Math.min(1, f.wet + d * 5); f.hp -= d * 1.4; f.heap ||= heap(f); if (f.hp <= 0) { f.want = 0; hiss(f.where()); burst(f.where(), 6); } } else { f.wet = Math.max(0, f.wet - d * 3); }
      const goal = f.want ? f.want * (.45 + .55 * clamp(f.hp, 0, 1)) : 0; f.k = lerp(f.k, goal, Math.min(1, d * (f.want ? 4 : 9))); f.g.visible = f.k > .02; if (!f.g.visible) continue; heat += f.k * f.size; f.g.scale.setScalar(f.k * f.size * (1 + (still ? 0 : .04 * Math.sin(C * 17 + f.size * 9)))); f.glow.material.opacity = .32 + .1 * Math.sin(C * 13 + f.size * 7);
      FLAME.dance(f, C, still);
    }
    light.intensity += ((heat ? 3 + heat * 1.6 : 0) * (1 + (still ? 0 : .12 * Math.sin(C * 19) + .08 * Math.sin(C * 31))) - light.intensity) * Math.min(1, d * 12); for (const g of heaps) g.scale.setScalar(lerp(g.scale.x, g.userData.size, Math.min(1, d * 2.6)));
    const burning = all.filter(f => f.k > .1); smoke.forEach((o, i) => { const u = o.userData; u.t += d; if (u.t > 1.8) { u.t = 0; u.of = burning.length ? burning[(i + (C * 3 | 0)) % burning.length].where().clone() : null; if (u.of) o.position.copy(u.of).add(V(R(-.1, .1), .35, R(-.1, .1))); } const k = u.t / 1.8; o.visible = !!u.of; if (u.of) { o.position.y += d * 1.1; o.position.x += d * .12 * Math.sin(C + i); o.scale.setScalar(.3 + k * .9); o.material.opacity = .22 * Math.sin(k * PI); } });
    for (const o of steam) { const u = o.userData; u.t += d; const k = u.t / 1.1; o.visible = k < 1; if (k < 1) { o.position.addScaledVector(u.v, d); o.scale.setScalar(.4 + k * 1.1); o.material.opacity = .7 * (1 - k); } } for (const o of spark) if (o.visible) { const u = o.userData; u.life -= d; u.v.y -= d * 5; o.position.addScaledVector(u.v, d); o.scale.setScalar(clamp(u.life * 1.7, .01, 1)); o.visible = u.life > 0; }

    if (F.on && (F.phase === 'snow' || F.phase === 'hat')) tell(!late && (!F.used || F.idle > 5) ? F.how : '');
    if (F.phase === 'snow' && burnt()) next('sigh'); // all out. Except for one
    else if (F.phase === 'sigh') { if (F.t > .7 && !hat.want) { hat.want = 1; SOUND.fx('launch'); look({ eye: [.95, 1.25, 1.6], view: [.45, .4, 1.25], wide: 4.4 }); } if (F.t > 1.3) next('hat'); }
    else if (F.phase === 'hat' && !hat.want) { next('cold'); F.aim = null; SOUND.fx('bark'); S.wag = 3; }
    else if (F.phase === 'cold' && F.t > 1.1 && meet && !F.met) { F.met = true; F.on = false; tell(''); next('meet'); meet(() => { F.on = true; next('cold'); F.t = 1.4; }); }
    else if (F.phase === 'cold' && F.t > 1.5) { next('gifts'); tell(''); look(LOAD()); sleigh.visible = true; SOUND.fx('jingle'); SOUND.fx('whoosh'); gifts.forEach((g, i) => { g.t = -i * .05; g.from.copy(g.o.position); g.state = 'hop'; g.o.userData.v = null; }); }
    if (sleigh.visible) { const k = F.phase === 'gifts' ? ease(F.t, 0, 1.3) : 1, off = F.phase === 'board' ? ease(F.t, 2.5, 4.1) : 0; F.sink = Math.max(0, (F.sink || 0) - d * 1.4); F.dip = Math.max(0, (F.dip || 0) - d * 3); sleigh.position.set(DOCK.x + (1 - k) * 9 - 7 * off * off, DOCK.y + (1 - k) * 1.5 + .07 * Math.sin(C * 1.7) - .14 * Math.sin(F.dip * PI) - .45 * Math.sin(F.sink * PI) + off * 1.8, DOCK.z); sleigh.rotation.z = .04 * Math.sin(C * 1.3); }
    if (F.phase === 'gifts') {
      for (const g of gifts) { g.t += d; const o = g.o;
        if (g.state === 'hop') { const k = clamp(g.t / .55, 0, 1); if (g.t > 0) { o.position.lerpVectors(g.from, g.home, k); o.position.y += .7 * Math.sin(k * PI); o.rotation.set(0, g.i * .7 + k * PI * 2, 0); } if (k >= 1) { g.state = 'floor'; g.t = 0; } }
        else if (g.state === 'floor') { const wait = (C * .9 + g.i * .37) % 1.6; o.position.copy(g.home); o.position.y += !still && wait < .35 ? .1 * Math.sin(wait / .35 * PI) : 0; }
        else if (g.state === 'mouth') { o.position.copy(dog.localToWorld(at.set(0, .5, .82))); o.rotation.set(0, dog.rotation.y, .12 * Math.sin(C * 9)); }
        else if (g.state === 'toss') { const k = clamp(g.t / g.takes, 0, 1); o.position.lerpVectors(g.from, nose.lengthSq() ? nose : NOSE, k); o.position.y += .9 * Math.sin(k * PI); o.rotation.x += g.spin.x * d; o.rotation.y += g.spin.y * d; if (k > .75) F.nod = Math.max(F.nod || 0, .9); if (k >= 1) { g.state = 'head'; g.t = 0; g.from.copy(o.position); SOUND.fx('twang'); } }
        else if (g.state === 'head') { const k = clamp(g.t / .6, 0, 1), goal = sleigh.localToWorld(at.copy(slot(g.i))); o.position.lerpVectors(g.from, goal, k); o.position.y += 1.2 * Math.sin(k * PI); o.position.z += .5 * Math.sin(k * PI); o.rotation.x += g.spin.x * d; o.rotation.z += g.spin.z * d; if (k >= 1) { g.state = 'in'; pile.attach(o); o.position.copy(slot(g.i)); o.rotation.set(0, g.i * .5, 0); F.loaded++; F.dip = 1; SOUND.fx('pop'); SOUND.fx('clink'); burst(goal, 6); } } }
      if (F.t > 1.05 && !F.fetching) { F.fetching = true; fetch(); }
      if (F.loaded === gifts.length) { next('off'); SOUND.fx('jingle'); F.nod = 1; }
    } else if (F.phase === 'off' && F.t > .8) { // the dog is done, and the reindeer has something to say
      const text = ((window.WORDS || {}).deerCalls || [])[0], D = deer(); if (S.chase) { S.chase = null; dog.rotation.x = 0; dog.position.y = .06; } next(text && D ? 'call' : 'board'); if (F.phase === 'board') board(); else { look({ eye: [1.35, 1.98, -3.4], view: [.03, .1, 1], wide: 1.9 }); SOUND.fx('whoosh'); chin = M.ball(D.userData.head, .06, '#4a1a1c', 0, -.125, .2); chin.scale.set(1, .2, 1.1); F.tap = false; F.line = text; } }
    else if (F.phase === 'call') { const h = deer().userData.head, on = F.told && F.t < .45 + F.line.length * .055; if (!F.told && F.t > .45) { F.told = true; F.tap = false; $('rant').className = 'lines soft'; $('rant').hidden = false; S.shake = .35; say(F.line, 'deer', () => h.localToWorld(V(0, .52, 0))); }
      chin.scale.y = .2 + (on ? .9 * Math.abs(Math.sin(C * 15)) : 0); if (on) { h.rotation.x += .1 * Math.sin(C * 17); h.rotation.z = .1 * Math.sin(C * 13); if ((F.voice = (F.voice || 0) - d) <= 0) { F.voice = .12; SOUND.fx('talk300'); } } if (F.told && (S.think <= 0 || F.tap && F.t > 1.3)) { S.think = 0; S.from = null; $('idea').hidden = $('rant').hidden = true; chin.scale.y = .2; next('board'); board(); } }
    else if (F.phase === 'board') { crew.forEach(jump); if (F.t > 3.6 && !calls++) { end(); done(); } }
  } };
};
