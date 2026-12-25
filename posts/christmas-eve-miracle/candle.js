// The candle she starts out with. Her hands are full until she puts it down: the table is fine, and the bed is a mistake.
//   CANDLE({ scene, S, hero, dog, held, table, carry, kit, think, did })  returns { takes(act), step(seconds, still) }
// kit is what GIVE uses for its little films. S.glow is where the candle's light falls, for game.js
window.CANDLE = ({ scene, S, hero, dog, held, table, carry, kit, think, did }) => {
const T = THREE, M = MODELS, V = (x, y, z) => new T.Vector3(x, y, z), PI = Math.PI, clamp = T.MathUtils.clamp, ease = (u, a = 0, b = 1) => T.MathUtils.smoothstep(u, a, b), R = () => Math.random() - .5, D = dog.userData, H = hero.userData;
const FREE = ['clock', 'calendar'], BED = V(-1.5, .87, -.5), EXT = V(3.42, 0, -.45), BY = V(-.5, .06, .1), HER = V(-.85, 0, -.3), SAFE = V(.45, 0, -.75);
const { play, finish, arc, face, pose, arms, tall, ease2, spray, puff } = kit;

const lights = [], make = p => { // a little brass dish with a handle, and a stub of a candle
  const g = M.group(p), GOLD = '#ffbe45', WAX = '#fff3dc'; M.cyl(g, .13, .09, .03, GOLD, 0, .015, 0); const rim = M.put(g, new T.TorusGeometry(.125, .012, 6, 24), GOLD, 0, .035, 0); rim.rotation.x = PI / 2; const ring = M.put(g, new T.TorusGeometry(.04, .011, 6, 18), GOLD, .17, .035, 0); ring.rotation.x = PI / 2;
  M.cyl(g, .048, .053, .2, WAX, 0, .13, 0); for (const [a, h] of [[.4, .07], [2.2, .11], [4.1, .05]]) M.ball(g, .015, WAX, .047 * Math.cos(a), .22 - h / 2, .047 * Math.sin(a)).scale.y = h / .03; M.cyl(g, .006, .006, .035, '#3b2018', 0, .245, 0);
  const f = FLAME.make(g, 0, .245, 0, .25, [[0, 0, 1]]); f.glow.scale.setScalar(1.6); f.glow.material.color.set('#ffc266'); lights.push(f); return g;
};
held.candle = make(H.hold); held.candle.position.set(0, -.06, .02); const onTable = table.userData.candle = make(table); onTable.position.set(-.6, .86, -.12); onTable.visible = false;
let loose = null, out = false, t = 0;

// The fire extinguisher, waiting by the open side of the room
const ext = M.group(scene, EXT.x, 0, EXT.z), tank = M.group(ext); tank.rotation.y = -.7; { const RED = '#e02f3b', K = '#33242a'; M.cyl(tank, .125, .125, .4, RED, 0, .23, 0); M.ball(tank, .125, RED, 0, .43, 0).scale.y = .7; M.cyl(tank, .13, .13, .03, K, 0, .03, 0); M.cyl(tank, .04, .05, .07, '#cfd3dc', 0, .54, 0); M.box(tank, .05, .025, .2, K, 0, .61, .04, .01); M.box(tank, .05, .025, .17, K, 0, .57, .05, .01).rotation.x = .35; M.cyl(tank, .127, .127, .12, '#ffffff', 0, .25, 0);
  const hose = M.put(tank, new T.TubeGeometry(new T.CatmullRomCurve3([V(0, .56, .05), V(.13, .55, .1), V(.17, .4, .14), V(.12, .36, .24)]), 16, .018, 6), K); hose.castShadow = false; const horn = M.put(tank, new T.CylinderGeometry(.05, .025, .13, 14), K, .11, .37, .3); horn.rotation.x = PI / 2 - .15; }

const fires = [[-1.72, .88, -.75, 1.05], [-2.5, .88, -.55, .9], [-2.2, .88, -1.4, 1.1], [-2.75, .88, -1.35, .75]].map(a => FLAME.make(scene, ...a)), heaps = [];
const scorch = M.put(scene, new T.CircleGeometry(.42, 24), new T.MeshBasicMaterial({ color: '#4a2136', transparent: true, opacity: 0, depthWrite: false }), -1.85, .885, -.72); scorch.rotation.x = -PI / 2; scorch.castShadow = false;
const N = 90, foam = new T.InstancedMesh(new T.SphereGeometry(1, 7, 6), new T.MeshStandardMaterial({ color: '#ffffff', emissive: '#dfe9ff', emissiveIntensity: .5, roughness: 1 }), N), blobs = Array.from({ length: N }, () => ({ t: 9, T: 1, a: V(0, 0, 0), b: V(0, 0, 0), r: .05 })), dummy = new T.Object3D(); foam.frustumCulled = false; foam.castShadow = false; foam.raycast = () => {}; foam.visible = false; scene.add(foam); let next = 0, due = 0;
const heap = f => { const g = M.group(scene, f.mid.x, .88, f.mid.z); for (const [x, z, r] of [[0, 0, .24], [-.22, .06, .17], [.2, .1, .19], [.05, -.2, .16]]) M.ball(g, r, M.mat('#ffffff', .95), x, 0, z).scale.y = .55; g.scale.setScalar(.01); g.userData = { t: 0, size: f.size }; g.traverse(o => o.raycast = () => {}); heaps.push(g); };

function tip() { // she puts it on the bed
  const lay = dog.position.clone().setY(.06), start = hero.position.clone(), room = { eye: [.55, .8, -.2], view: [.5, .6, 1.2], wide: tall() ? 7.4 : 9.5 }, close = { eye: [-1.45, .95, -.55], view: [.75, .55, 1], wide: tall() ? 3 : 4.2 }; let nozzle = V(0, 0, 0), yaw = dog.rotation.y;
  const run = (a, b, u, hop = 14) => { dog.position.lerpVectors(a, b, u); dog.position.y = .06 + .16 * Math.abs(Math.sin(kit.film.t * hop)); dog.rotation.set(.12 * Math.sin(kit.film.t * hop * 2), Math.atan2(b.x - a.x, b.z - a.z), 0); }, MID = V(1.5, .06, -.35), GRAB = V(3.0, .06, -.45);
  const panic = (d, k = 1) => { arms.lift = -2.75 + .3 * Math.sin(t * 27); H.arms.forEach((a, i) => a.rotation.z = (i ? 1 : -1) * (.9 + .25 * Math.sin(t * 23 + i))); H.body.position.y = .13 * Math.abs(Math.sin(t * 13)) * k; face(hero, BED, d, 8); };
  const inMouth = () => { ext.position.copy(dog.localToWorld(V(-.22, .3, .66))); ext.rotation.set(0, dog.rotation.y, -PI / 2, 'YXZ'); }, stand = k => { pose.dog = k; pose.set = true; pose.home.copy(BY); }, aimAt = f => Math.atan2(f.mid.x - BY.x, f.mid.z - BY.z);
  const local = (x, y, z) => V(x, y, z).applyAxisAngle(V(0, 1, 0), pose.yaw).add(pose.home), grip = () => { ext.position.copy(local(0, .52, .5)); ext.rotation.set(-.2, pose.yaw, 0, 'YXZ'); pose.paws = [local(-.15, .84, .5), local(.15, .84, .5)].map(p => { dog.updateMatrixWorld(); return dog.worldToLocal(p); }); nozzle = ext.localToWorld(V(-.1, .4, .45)); };
  S.shot = close;
  play([[.35, (u, d) => { face(hero, BED, d); arms.lift = -1.15 - .35 * ease(u); }],
    [.4, (u, d, first) => { if (first) { loose = make(scene); loose.position.copy(kit.hands()); loose.userData.from = loose.position.clone(); carry(null); SOUND.fx('swipe'); } arc(loose, loose.userData.from, BED, ease(u), .2); arms.lift = -1.5 * (1 - u); if (u === 1) SOUND.fx('clink'); }],
    [.55, () => {}],
    [1.7, (u, d, first) => { if (first) SOUND.fx('creak'); if (u > .55 && !loose.userData.b) { loose.userData.b = 1; SOUND.fx('creak'); } loose.rotation.z = .42 * u * u * Math.sin(u * 27); loose.rotation.x = .2 * u * u * Math.sin(u * 19); }],
    [.38, (u, d, first) => { const a = loose.rotation.z; if (first) loose.userData.a = a; loose.rotation.z = loose.userData.a + (PI / 2 - .12 - loose.userData.a) * u * u; loose.position.x = BED.x - .1 * u; loose.position.y = BED.y + .06 * u; if (u === 1) { SOUND.fx('clink'); SOUND.fx('thud'); } }],
    [.5, () => { fires[0].want = .5; }],
    [1.5, (u, d, first) => { if (first) { SOUND.fx('launch'); S.shake = .4; S.shot = room; } fires.forEach((f, i) => { if (u > i * .2) { if (!f.want || f.want < 1) SOUND.fx('hiss'); f.want = 1; } }); if (u < .35) { hero.position.lerpVectors(start, SAFE, ease(u / .35)); } panic(d); if (u > .4 && !ext.userData.a) { ext.userData.a = 1; SOUND.fx('bark'); } if (u > .7 && ext.userData.a === 1) { ext.userData.a = 2; SOUND.fx('bark'); } }],
    [.5, (u, d, first) => { if (first) SOUND.fx('whoosh'); run(lay, MID, u); panic(d); }], [.45, (u, d) => { run(MID, GRAB, u); panic(d); }],
    [.35, (u, d, first) => { if (first) { SOUND.fx('clank'); dog.position.copy(GRAB); dog.rotation.set(0, PI / 2, 0); } dog.position.y = .06 + .1 * Math.sin(u * PI); if (u > .5) inMouth(); panic(d); }],
    [.45, (u, d, first) => { if (first) SOUND.fx('whoosh'); run(GRAB, MID, u); inMouth(); panic(d); }], [.6, (u, d) => { run(MID, BY, u); inMouth(); panic(d); }],
    [.5, (u, d, first) => { if (first) { pose.yaw = dog.rotation.y; dog.rotation.set(0, pose.yaw, 0); SOUND.fx('bark'); S.shot = { eye: [-.75, .85, -.35], view: [.8, .55, 1], wide: tall() ? 4.6 : 6.2 }; } pose.yaw = ease2(pose.yaw, aimAt(fires[0]), d); stand(ease(u)); grip(); panic(d); }],
    [3, (u, d) => { stand(1); const f = fires.find(f => f.want > 0); if (f) { pose.yaw = ease2(pose.yaw, aimAt(f), d * .8); f.wet = Math.min(1, f.wet + d * 5); f.hp -= d * 1.75; f.hit = (f.hit || 0) + d; if (!f.heap && f.hit > .15) { f.heap = 1; heap(f); } if (f.hp <= 0) { f.want = 0; SOUND.fx('hiss'); for (let i = 0; i < 4; i++) puff(f.mid.clone().add(V(R() * .4, 0, R() * .4)), V(R() * .5, .9, R() * .5), .6); } } grip();
      if (f) { due += d * 85; while (due > 1) { due--; const s = blobs[next++ % N]; s.t = 0; s.a.copy(nozzle); s.b.copy(f.mid).add(V(R() * .4, R() * .2 - .1, R() * .4)); s.T = .13 + .1 * s.a.distanceTo(s.b); s.r = .05 + Math.random() * .07; } kit.film.n = (kit.film.n || 0) - d; if (kit.film.n <= 0) { kit.film.n = .13; SOUND.fx('swipe'); } } pose.nod = .04 * Math.sin(t * 40); panic(d, f ? 1 : 0); return !f; }],
    [.7, () => { grip(); arms.lift = null; H.arms.forEach((a, i) => a.rotation.z = (i ? 1 : -1) * .5); }],
    [.5, (u, d, first) => { if (first) { SOUND.fx('clank'); pose.paws = null; kit.film.at = ext.position.clone(); if (loose) { scene.remove(loose); loose = null; } } ext.position.lerpVectors(kit.film.at, V(-.95, 0, .5), ease(u)); ext.rotation.set(0, .5, 0); pose.dog = 1 - ease(u); }],
    [1.3, (u, d, first) => { if (first) { pose.dog = 0; pose.set = false; S.wag = 3; SOUND.fx('bark'); spray(V(BY.x, .7, BY.z), 26, kit.PARTY, { up: 2, speed: 1.2 }); } dog.position.lerpVectors(BY, lay, ease(u, .1, .8)); dog.position.y = .06 + .16 * Math.abs(Math.sin(u * PI * 3)) * (1 - u); pose.yaw = ease2(pose.yaw, kit.CAM, d * .6); dog.rotation.set(0, pose.yaw, 0); if (!first) face(hero, BY, d); arms.lift = -2.4 * Math.sin(u * PI); }]],
  () => { pose.dog = pose.nod = 0; pose.paws = null; pose.set = false; dog.position.copy(lay); out = true; kit.settle(); finish('candle'); });
}

return {
  // Something she wants to do while she is still holding it. Returns true when that has been dealt with here
  takes(act) {
    if (S.carrying !== 'candle' || FREE.includes(act)) return false;
    if (act === 'putDown') { carry(null); onTable.visible = true; SOUND.fx('clink'); S.focus = act; S.rest = 1.6; did('candle'); return true; }
    if (act === 'sleep') { tip(); return true; }
    S.focus = act; S.rest = 2.6; think((WORDS.hands || [''])[0]); return true;
  },
  step(d, still) {
    t += d; const lit = S.carrying === 'candle' || onTable.visible && !S.asleep && !S.over; for (const f of lights) { f.k += ((f === lights[lights.length - 1] && loose ? 1 : lit ? 1 : 0) - f.k) * Math.min(1, d * 6); f.g.visible = f.k > .05; f.g.scale.setScalar(Math.max(.001, f.k * f.size)); f.glow.material.opacity = .3 + (still ? 0 : .06 * Math.sin(t * 11)); FLAME.dance(f, t, still); }
    let heat = 0; for (const f of fires) { f.k += ((f.want ? f.want * (.4 + .6 * clamp(f.hp, 0, 1)) : 0) - f.k) * Math.min(1, d * (f.want ? 4 : 9)); f.g.visible = f.k > .02; if (!f.g.visible) continue; heat += f.k; f.g.scale.setScalar(f.k * f.size); f.glow.material.opacity = .3 + .1 * Math.sin(t * 13 + f.size * 7); FLAME.dance(f, t, still); if (Math.random() < d * 2.5) puff(f.mid.clone().add(V(0, .4, 0)), V(R() * .3, 1.1, R() * .3), .5); }
    S.glow = heat > .05 ? { at: V(-1.7, 1.7, -.4), power: 5 + heat * 2.5 + (still ? 0 : Math.sin(t * 19)) } : lit || loose ? { at: loose ? loose.position.clone().setY(1.3) : S.carrying === 'candle' ? hero.localToWorld(V(0, 1.05, .62)) : table.localToWorld(V(-.5, 1.4, .1)), power: 1.7 + (still ? 0 : .16 * Math.sin(t * 9) + .1 * Math.sin(t * 23)) } : null;
    if (scorch.material.opacity < .55 && fires[0].hp < .9) scorch.material.opacity += d * .3;
    let any = false; for (let i = 0; i < N; i++) { const s = blobs[i]; s.t += d; const u = s.t / s.T; if (u < 1.2 && s.T < 5) { any = true; dummy.position.lerpVectors(s.a, s.b, Math.min(1, u)); dummy.position.y += .22 * Math.sin(Math.min(1, u) * PI); dummy.scale.setScalar(s.r * (.6 + .8 * Math.min(1, u)) * (u > 1 ? 1 - (u - 1) * 5 : 1)); } else dummy.scale.setScalar(0); dummy.updateMatrix(); foam.setMatrixAt(i, dummy.matrix); } foam.visible = any; if (any) foam.instanceMatrix.needsUpdate = true;
    for (const g of heaps) { const u = g.userData; u.t += d; g.scale.setScalar(Math.max(.001, u.size * ease(u.t, 0, .6) * (1 - ease(u.t, 14, 22)))); g.visible = u.t < 22; }
  }
};
};
