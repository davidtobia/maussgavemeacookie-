// What becomes of the food, the gun and the bazooka: eaten, left out for Santa, given to the dog, or thrown out the window.
//   GIVE({ scene, S, hero, dog, held, carry, go, choose, did, think, dance })  returns { window, dog, eat, keep, step, tap, busy, ... }
// S.kept and S.dogHas say who carries the gun and the bazooka. The words are WORDS.returned and WORDS.carrots.
window.GIVE = ({ scene, S, hero, dog, held, carry, go, choose, did, think, dance }) => {
const T = THREE, M = MODELS, $ = id => document.getElementById(id), V = (x, y, z) => new T.Vector3(x, y, z), PI = Math.PI, clamp = T.MathUtils.clamp, ease = (u, a = 0, b = 1) => T.MathUtils.smoothstep(u, a, b), arch = u => Math.sin(PI * clamp(u, 0, 1)), R = () => Math.random() - .5;
const H = hero.userData, D = dog.userData, UP = V(0, 1, 0), W = scene.userData.window, HOLE = V(1.35, 2.02, -3.55), BELOW = V(1.2, -4.5, -9), RUG = V(1.0, .1, -1.15), WEAPON = ['gun', 'bazooka'];
S.kept = { gun: false, bazooka: false }; S.dogHas = { gun: false, bazooka: false }; S.wanted = S.traded = false; S.flash = 0;
const make = { gun: ARMS.pistol, bazooka: ARMS.bazooka, cookies: p => M.cookies(p), snack: p => { for (const o of held.snack.children) p.add(o.clone()); } }, SIZE = { gun: .36, bazooka: .78, cookies: 1, snack: 1 };
const prop = (k, at) => { const g = M.group(scene), inner = M.group(g); (make[k] || FRIDGE.model[k])(inner); inner.position.y = WEAPON.includes(k) ? k === 'gun' ? -.5 : 0 : -.25; g.scale.setScalar(SIZE[k] || .3); g.position.copy(at); return g; }, drop = o => { scene.remove(o); o.traverse(q => q.geometry && q.geometry.dispose()); };

// The two of them on her: the bazooka on her shoulder with its muzzle in the air, the gun in her hand pointing at the floor, or at her hip when she needs that hand
const down = { hand: ARMS.aimed(H.arms[0], ARMS.pistol, .36, [0, -.36, .02], [0, -1, .1], [0, .1, 1], ARMS.GRIP), hip: ARMS.aimed(H.body, ARMS.pistol, .36, [-.3, .36, .02], [0, -1, 0], [0, 0, 1], ARMS.SLIDE) };
const mount = M.group(H.body, .47, .79, -.02), zook = ARMS.aimed(mount, ARMS.bazooka, .78, [0, 0, 0], [0, 0, 1], [0, 1, 0], [0, 0]), nose = zook.children[0].children[0].userData.rocket; const REST = .98, AIM = .72; let tilt = REST, loaded = 0, raised = false;

// Crumbs, confetti and smoke
const N = 220, bits = new T.InstancedMesh(new T.OctahedronGeometry(.05), new T.MeshBasicMaterial({ color: '#ffffff', fog: false }), N), chips = Array.from({ length: N }, () => ({ p: V(0, -50, 0), v: V(0, 0, 0), life: 0, whole: 1, size: 0, fall: 6, spin: 0 })), dummy = new T.Object3D(), tint = new T.Color(); bits.frustumCulled = false; bits.raycast = () => {}; for (let i = 0; i < N; i++) bits.setColorAt(i, tint); scene.add(bits); let turnOf = 0, lively = 0;
const spray = (at, n, colors, { speed = 1, up = 1, size = .5, life = .9, fall = 6, round = false } = {}) => { for (let i = 0; i < n; i++) { const q = chips[turnOf = (turnOf + 1) % N], a = Math.random() * PI * 2, b = Math.acos(2 * Math.random() - 1), s = speed * (.45 + Math.random() * .75); q.p.copy(at); round ? q.v.set(Math.sin(b) * Math.cos(a) * s, Math.cos(b) * s, Math.sin(b) * Math.sin(a) * s) : q.v.set(Math.cos(a) * s, up * (.5 + Math.random()), Math.sin(a) * s); q.life = q.whole = life * (.7 + Math.random() * .6); q.size = size * (.7 + Math.random() * .7); q.fall = fall; q.spin = 6 + Math.random() * 10; bits.setColorAt(turnOf, tint.set(colors[i % colors.length])); } bits.instanceColor.needsUpdate = true; lively = 3; };
const smoke = Array.from({ length: 16 }, () => { const o = M.halo(scene, '#ffffff', .5, 0, false); o.userData = { t: 9, v: V(0, 0, 0), size: 1 }; o.raycast = () => {}; return o; }), puff = (at, v, size) => { const o = smoke.reduce((a, b) => b.userData.t > a.userData.t ? b : a); o.position.copy(at); Object.assign(o.userData, { t: 0, size }); o.userData.v.copy(v); };
const CRUMBS = { milk: ['#ffffff'], carrots: ['#ff8a2b', '#45b35c'], chinese: ['#f6cf72', '#eeb950', '#45b35c'], chicken: ['#f6c3ab', '#fbd8c6'], snack: ['#f7dca8', '#c98644', '#ffc83d'], cookies: ['#cf8a49', '#4a2318'] }, PARTY = ['#ff5c9a', '#ffd34d', '#7fe0ff', '#ffffff', '#9be86f'];

// The window slides up, and down again
let open = 0, wide = false; const [post, bar] = W.bars; function sash(d) { open += ((wide ? 1 : 0) - open) * Math.min(1, d * 9); if (Math.abs(open) < .002) open = 0; const k = 1 - .9 * open; post.scale.y = W.pane.scale.y = k; post.position.y = W.pane.position.y = .8 * (1 - k); bar.position.y = .74 * open; if (wide) S.gust = Math.max(S.gust, 6); }

// A little film: each part runs for some seconds, or until its function returns true
let settle = false, film = null; const play = (parts, end) => { S.busy = true; film = { parts, i: 0, t: 0, fresh: true, end }; }, finish = act => { S.busy = false; S.shot = null; S.focus = null; wide = false; if (act) did(act); };
const at = V(0, 0, 0), arms = { lift: null, out: null }, pose = { dog: 0, yaw: 0, home: V(0, 0, 0), dip: 0, nod: 0, paws: null, set: false }; let queasy = 0, milky = 0;
const hands = () => H.hold.getWorldPosition(V(0, 0, 0)), face = (o, to, d, quick = 9) => { const want = Math.atan2(to.x - o.position.x, to.z - o.position.z), by = Math.atan2(Math.sin(want - o.rotation.y), Math.cos(want - o.rotation.y)); o.rotation.y += by * Math.min(1, d * quick); return Math.abs(by) < .06; };
// Like face, but never turning far from the camera, so that whatever happens can be seen
const CAM = Math.atan2(.55, 1.1), wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), aside = (from, to, most) => CAM + clamp(wrap(Math.atan2(to.x - from.x, to.z - from.z) - CAM), -most, most), ease2 = (a, want, d) => a + wrap(want - a) * Math.min(1, d * 9);
const arc = (o, a, b, u, high) => { o.position.lerpVectors(a, b, u); o.position.y += high * arch(u); }, tall = () => innerWidth < innerHeight, OUT = () => ({ eye: [1.35, 1.75, -2.9], view: [.32, .5, 1], wide: tall() ? 3.9 : 4.6 });

// ---- The window
function toss(k) {
  let o; S.shot = OUT(); const back = k === 'gun', trade = k === 'chicken' && S.wanted && !S.traded; SOUND.fx('creak'); wide = true;
  const throwIt = [[.5, (u, d) => { face(hero, HOLE, d); }], [.28, u => { arms.lift = -1.15 + 1.5 * ease(u); held[k].position.z = -.12 * ease(u); }],
    [.42, (u, d, first) => { if (first) { held[k].position.z = 0; o = prop(k, hands()); o.userData.from = o.position.clone(); carry(null); S.kept.gun = back ? false : S.kept.gun; SOUND.fx('whoosh'); } arms.lift = -2.3 * (1 - ease(u, .5, 1)); arc(o, o.userData.from, HOLE, u, .35); o.rotation.x -= d * 9; o.rotation.z += d * 5; }],
    [.75, (u, d) => { arc(o, HOLE, BELOW, u, 1.1); o.rotation.x -= d * 9; o.rotation.z += d * 5; }]];
  if (!back) S.eaten.push(k);
  if (!back && !trade) return play([...throwIt, [.6, (u, d, first) => { if (first) { drop(o); SOUND.fx('thud'); wide = false; } }]], () => finish('window'));
  const sent = back ? 'gun' : 'bazooka', heavy = !back;
  play([...throwIt, [heavy ? 1.3 : .9, (u, d, first) => { if (first) drop(o); if (u > .4 && !o.userData.heard) { o.userData.heard = true; SOUND.fx(heavy ? 'munch' : 'thud'); } }],
    [heavy ? .85 : .7, (u, d, first) => { // somebody throws it back up
      if (first) { o = prop(sent, V(.6, -3, -8)); o.userData.from = o.position.clone(); if (back && !S.traded) paper(o); SOUND.fx('whoosh'); } if (u < .5) arc(o, o.userData.from, HOLE, u * 2, 1.2); else arc(o, HOLE, RUG, u * 2 - 1, .5); o.rotation.set(u * 14, u * 7, 0); face(hero, RUG, d, 6); }],
    [.55, (u, d, first) => { // it lands on the floor beside her
      if (first) { wide = false; SOUND.fx('thud'); SOUND.fx('clank'); S.shake = heavy ? 1.3 : .35; if (heavy) for (let i = 0; i < 7; i++) puff(V(RUG.x + R() * .5, .1, RUG.z + R() * .5), V(R() * 1.6, .35, R() * 1.6), .5); } o.position.copy(RUG); o.position.y += (heavy ? .22 : .3) * Math.abs(Math.cos(u * 4.7)) * (1 - u); o.rotation.set(back ? -PI / 2 * ease(u, 0, .5) : 0, -.5 + .6 * (1 - u), .25 * (1 - u) * Math.sin(u * 22)); face(hero, RUG, d); S.shot.eye = [1.2, .7, -1.7]; S.shot.wide = tall() ? 3 : 3.6; }],
    [9, (u, d, first) => { if (first) { if (back && !S.traded) return void letter(); if (back) return true; S.traded = true; SOUND.fx('jingle'); choose('', '', [['Keep it', () => { pick = 'keep'; }], ['Shoot it out the window', () => { pick = 'shoot'; }], ['Give it to the dog', () => { pick = 'dog'; }]]); } film.t = Math.min(film.t, 1); S.busy = true; if (heavy) { o.rotation.y += d * .6; o.position.y = RUG.y + .1 + .05 * Math.sin(film.t * 3); } return heavy ? !!pick : $('letter').hidden; }],
    [.45, (u, d, first) => { if (first) { o.userData.from = o.position.clone(); SOUND.fx('swipe'); } arms.lift = -1.2 * arch(u); arc(o, o.userData.from, at.copy(hero.position).add(V(0, .75, 0)), u, .4); if (u === 1) { drop(o); S.kept[sent] = true; SOUND.fx('click'); } }]],
  () => { if (heavy) { const p = pick; pick = null; finish(p === 'shoot' ? '' : 'window'); if (p === 'shoot') launch(); if (p === 'dog') hand('bazooka'); } else finish('window'); });
}
let pick = null; const paper = o => { const n = M.box(o, .62, .46, .02, '#fffaf0', .1, .1, .22, .008); n.rotation.z = .2; const s = M.box(o, .7, .05, .5, '#d62f72', .1, .1, 0, .01); s.rotation.z = .2; };
function letter() { S.wanted = true; $('scrap').textContent = WORDS.returned; $('letter').hidden = false; $('letter').focus({ preventScroll: true }); SOUND.fx('flap'); }
$('letter').onclick = () => { $('letter').hidden = true; SOUND.fx('swipe'); };
// The bazooka, out of the window and up over the rooftops
function launch() {
  let o; const SKY = V(tall() ? -1.6 : -.2, tall() ? 5.6 : 4.4, -13); S.shot = { eye: [tall() ? .8 : 1.1, tall() ? 2.6 : 2.3, -3], view: [.3, .2, 1], wide: tall() ? 4.7 : 6.4 }; wide = true; SOUND.fx('creak');
  play([[.75, (u, d) => { face(hero, HOLE, d); tilt = REST + (AIM - REST) * ease(u, .2, 1); }], [.4, () => {}],
    [.7, (u, d, first) => { if (first) { o = M.group(scene); const r = nose.clone(); r.position.set(0, 0, 0); o.add(r); o.scale.setScalar(.78); o.userData.from = zook.localToWorld(V(.95, 0, 0)); o.lookAt(0, 0, 0); nose.visible = false; loaded = 4.5; SOUND.fx('launch'); S.shake = .9; S.flash = .8; const tail = zook.localToWorld(V(-.95, 0, 0)); for (let i = 0; i < 6; i++) puff(tail, V(R() * .8, .5 + R() * .5, 1.2 + Math.random()), .8); }
      H.body.position.z = -.22 * (1 - ease(u, .1, 1)); const a = o.userData.from, k = u < .3 ? u / .3 : 1; if (u < .3) o.position.lerpVectors(a, HOLE, k); else arc(o, HOLE, SKY, (u - .3) / .7, .5); o.quaternion.setFromUnitVectors(V(1, 0, 0), at.copy(u < .3 ? HOLE : SKY).sub(u < .3 ? a : HOLE).normalize()); puff(o.position, V(R() * .2, .1, R() * .2), .35); }],
    [2.3, (u, d, first) => { if (first) { drop(o); H.body.position.z = 0; SOUND.fx('boom'); S.shake = 1; S.flash = 1.6; S.gust = 26; film.n = 0; } const n = Math.floor(film.t / .34); if (film.n <= n && n < 4) { film.n = n + 1; const c = PARTY.slice(n % 3).concat('#ffffff'); spray(at.copy(SKY).add(V([0, -2.6, 2.4, -.4][n], [0, -.5, -1, .8][n], 0)), n ? 44 : 80, c, { round: true, speed: n ? 3.4 : 5, size: 2.4, life: 1.5, fall: 1.8 }); if (n) { SOUND.fx('pop'); S.flash = .7; } } tilt = AIM + (REST - AIM) * ease(u, .5, .9); if (u > .6) wide = false; }]], () => finish('window'));
}

// ---- The dog
const mouth = () => dog.localToWorld(V(0, .3, .82)), SEAT = dog.rotation.y, HIS = V(.1, .06, .8), HERS = V(1.0, 0, .4), hand = k => go('dog', null, k); // it all happens on the rug, where the camera can see it
function feed(k) {
  let o; const weapon = WEAPON.includes(k), spot = HERS, start = hero.position.clone(), far = start.distanceTo(spot), lay = dog.position.clone().setY(.06), trot = lay.distanceTo(HIS); Object.assign(pose, { yaw: dog.rotation.y, home: HIS.clone(), dip: 0, nod: 0 }); dog.rotation.x = 0; pose.set = true;
  const look = (w, y = .6) => S.shot = { eye: [.37, y, .68], view: [.55, .5, 1.1], wide: w }; look(2.6);
  const steps = [Math.max(.05, far / 2.6, trot / 2.6), (u, d) => { dog.position.lerpVectors(lay, HIS, u); if (trot > .1) dog.position.y += .14 * Math.abs(Math.sin(film.t * 13)); hero.position.lerpVectors(start, spot, u); if (far > .1) { H.body.position.y = .09 * Math.abs(Math.sin(film.t * 11)); if (u < .85) face(hero, spot, d); else hero.rotation.y = ease2(hero.rotation.y, aside(spot, dog.position, 1.1), d); } pose.yaw = ease2(pose.yaw, trot > .1 && u < .8 ? Math.atan2(HIS.x - lay.x, HIS.z - lay.z) : aside(HIS, spot, .75), d); dog.rotation.y = pose.yaw; }];
  const passes = [.45, (u, d, first) => { if (first) { const a = hands(); if (held[k]) held[k].position.z = 0; o = prop(k, a); o.userData.from = a; if (weapon) S.kept[k] = false; carry(null); SOUND.fx('swipe'); } hero.rotation.y = ease2(hero.rotation.y, aside(hero.position, dog.position, 1.1), d); arms.lift = -1.5 * arch(u); if (!weapon) arc(o, o.userData.from, k === 'carrots' ? at.copy(pose.home).add(V(Math.sin(pose.yaw), 0, Math.cos(pose.yaw)).multiplyScalar(.75)).setY(.5) : at.copy(mouth()).setY(.28), u, .3); else arc(o, o.userData.from, at.copy(pose.home).setY(1.15), u, .2); }];
  const over = () => { pose.set = false; pose.dog = pose.dip = pose.nod = 0; pose.paws = null; dog.rotation.set(0, pose.yaw, 0); dog.position.copy(pose.home); D.head.position.z = .4; S.wag = 2.4; settle = !S.follow; finish('dog'); };
  if (k === 'carrots') return reindeerFood(() => o, [steps, passes], look, over);
  if (weapon) { // he straps it on and carries it from now on
    const kit = ARMS.dress(dog), strap = k === 'gun' ? kit.belt : kit.strap, mine = k === 'gun' ? kit.gun : kit.zook, to = V(0, 0, 0);
    return play([steps, passes, [.45, (u, d, first) => { if (first) { strap.visible = true; mine.visible = false; SOUND.fx('twang'); } const s = 1 + .5 * (1 - ease(u, 0, .7)) * Math.cos(u * 9); strap.scale.set(s, s, 1); o.rotation.y += d * 9; o.position.y = 1.15 + .12 * Math.sin(u * PI); pose.nod = -.35 * ease(u); }],
      [.55, (u, d) => { mine.getWorldPosition(to); at.copy(pose.home).setY(1.15); arc(o, at, to, ease(u), .35); o.rotation.y += d * 9; o.rotation.z -= d * (k === 'gun' ? 16 : 5); pose.nod = -.35 * (1 - u); if (u === 1) { drop(o); mine.visible = true; S.dogHas[k] = true; SOUND.fx('clank'); SOUND.fx('click'); spray(to, 14, PARTY, { up: 1.6, speed: .9 }); } }],
      [1.7, (u, d, first) => { if (first) { S.wag = 2.4; SOUND.fx('bark'); } pose.yaw = ease2(pose.yaw, CAM + (k === 'gun' ? -.85 : .95), d); dog.rotation.y = pose.yaw; if (u > .5 && !o.userData.again) { o.userData.again = true; SOUND.fx('bark'); } dog.position.y = pose.home.y + .16 * Math.abs(Math.sin(u * PI * 3)) * (1 - u); pose.nod = -.2 * arch(u); }]], () => { strap.scale.set(1, 1, 1); over(); });
  }
  let was = 1; S.eaten.push(k); S.fed = true;
  play([steps, passes, [2.3, (u, d, first) => { if (first) { was = o.scale.x; film.n = 0; S.wag = 3; } const n = Math.floor(u * 4.6); pose.dip = ease(u, 0, .08) * (1 - ease(u, .92, 1)); pose.nod = .5 * pose.dip + .16 * Math.sin(u * 46) * pose.dip; if (film.n <= n && n < 4) { film.n = n + 1; SOUND.fx(k === 'milk' ? 'swipe' : 'munch'); spray(mouth().setY(.25), 7, CRUMBS[k], { up: 1.2, speed: .7, size: .4 }); o.scale.setScalar(Math.max(.001, was * (1 - (n + 1) / 4))); } }],
    [.7, (u, d, first) => { if (first) { drop(o); SOUND.fx('bark'); } dog.position.y = pose.home.y + .14 * arch(u); }]], over);
}
// Carrots: up on his hind legs, and out of the window they go
function reindeerFood(get, passes, look, over) {
  const local = (x, y, z) => V(x, y, z).applyAxisAngle(UP, pose.yaw).add(pose.home); let from; S.eaten.push('carrots');
  const paws = (l, r) => pose.paws = [dog.worldToLocal(l), dog.worldToLocal(r)], hold = c => paws(c.clone().add(V(-.13, -.02, 0).applyAxisAngle(UP, pose.yaw)), c.clone().add(V(.13, -.02, 0).applyAxisAngle(UP, pose.yaw)));
  const spot = V(0, 0, 0); play([...passes, [.75, (u, d, first) => { if (first) SOUND.fx('sniff'); pose.dog = ease(u); spot.copy(local(0, .5 + .42 * ease(u), .72 - .1 * u)); get().position.copy(spot); get().rotation.z = .15 * Math.sin(u * 20); hold(spot); }],
    [.55, () => { spot.copy(local(0, .92, .62)); get().position.copy(spot); hold(spot); pose.nod = .22; }],
    [.5, (u, d, first) => { if (first) { wide = true; SOUND.fx('creak'); S.shot = { eye: [.72, 1.25, -1.35], view: [.5, .5, 1], wide: tall() ? 4.9 : 6 }; } pose.yaw = ease2(pose.yaw, Math.atan2(HOLE.x - pose.home.x, HOLE.z - pose.home.z), d); pose.nod = 0; spot.copy(local(0, .92 + .22 * ease(u, .4, 1), .62 - .34 * ease(u, .4, 1))); get().position.copy(spot); hold(spot); }],
    [.7, (u, d, first) => { if (first) { from = get().position.clone(); SOUND.fx('whoosh'); } arc(get(), from, HOLE, u, 1.1); get().rotation.x -= d * 13; get().rotation.z += d * 6; const k = 1 - ease(u, .3, .9); hold(local(0, .95 + .3 * k, .55 + .25 * k)); }],
    [.55, (u, d) => { arc(get(), HOLE, BELOW, u, 1); get().rotation.x -= d * 13; pose.paws = null; }],
    [.45, (u, d, first) => { if (first) { drop(get()); SOUND.fx('thud'); wide = false; look(tall() ? 2.9 : 3.8, 1.1); } pose.yaw = ease2(pose.yaw, aside(pose.home, hero.position, .5), d); }],
    [30, (u, d, first) => { if (first) { think(WORDS.carrots, 'dog'); SOUND.fx('bark'); film.talk = 0; } film.talk += d; if (film.talk > .16 && film.t < WORDS.carrots.length * .055) { film.talk = 0; SOUND.fx('talk190'); } pose.nod = .1 * Math.sin(film.t * 13) * (film.t < 2 ? 1 : 0); paws(local(-.3, .62, .1), local(.2 + .1 * Math.sin(film.t * 12), .98, .55)); D.mouth.scale.y = film.t < 2 ? 1 + 1.6 * Math.abs(Math.sin(film.t * 12)) : 1; return S.think <= 0; }],
    [.45, u => { pose.paws = null; pose.dog = 1 - ease(u); D.mouth.scale.y = 1; }]], over);
}
function posture() { // after the dancing, so that it wins
  if (!pose.set) return; const pitch = -.95 * pose.dog, P = V(0, -.02, -.42), q = new T.Quaternion().setFromAxisAngle(UP, pose.yaw).multiply(new T.Quaternion().setFromAxisAngle(V(1, 0, 0), pitch)); if (pose.dog > 0) { dog.quaternion.copy(q); dog.position.copy(P).sub(P.clone().applyAxisAngle(V(1, 0, 0), pitch)).applyAxisAngle(UP, pose.yaw).add(pose.home); dog.updateMatrixWorld(); }
  D.head.rotation.x += .9 * pose.dog + pose.nod; D.head.position.y -= .17 * pose.dip; D.head.position.z = .4 + .12 * pose.dip; if (pose.paws) pose.paws.forEach((v, i) => dance.reach(i, v, 1));
}

// ---- Her
function eat(k) { // four bites, or three gulps
  const o = held[k], y = o.position.y, size = o.scale.x, milk = k === 'milk'; S.shot = { eye: [hero.position.x, .95, hero.position.z], view: [.5, .35, 1.1], wide: 2.3 }; S.eaten.push(k);
  play([[.4, (u, d) => face(hero, V(hero.position.x + .5, 0, hero.position.z + 1), d)], [milk ? 2 : 2.4, (u, d, first) => { if (first) film.n = 0; const n = Math.floor(u * 4.4), up = ease(u, 0, .1) * (1 - ease(u, .92, 1)); arms.lift = -1.15 - .75 * up; o.position.y = y + (milk ? .2 : .3) * up; o.position.z = -.02 * up; if (milk) o.rotation.x = -.95 * up; H.head.rotation.z = milk ? 0 : .07 * Math.sin(u * 40) * up; H.head.rotation.x = milk ? -.22 * up : 0;
    if (film.n <= n && n < 4 && u > .1) { film.n = n + 1; SOUND.fx(milk ? 'gulp' : k === 'carrots' ? 'crack' : 'munch'); if (!milk) { spray(hero.localToWorld(V(0, .95, .42)), 6, CRUMBS[k], { up: 1, speed: .6, size: .35 }); o.scale.setScalar(size * (1 - n * .27)); } } }],
    [k === 'chicken' ? 1.6 : .5, (u, d, first) => { if (first) { carry(null); o.scale.setScalar(size); o.position.set(0, y, 0); o.rotation.x = 0; H.head.rotation.x = 0; if (milk) milky = 14; if (k === 'chicken') queasy = 5; else SOUND.fx('pop'); } H.head.rotation.z = k === 'chicken' ? .16 * Math.sin(u * 9) : 0; }]], () => { H.head.rotation.z = 0; finish('fridge'); });
}
const lip = M.group(H.head, 0, -.115, .315); for (const s of [-1, 1]) { const o = M.ball(lip, .035, '#ffffff', s * .03, 0, 0); o.scale.set(1.3, .6, .5); } const green = M.put(H.head, new T.SphereGeometry(.336, 28, 20), new T.MeshStandardMaterial({ color: '#7fc25a', transparent: true, opacity: 0, roughness: .6, depthWrite: false }), 0, 0, .004); green.scale.y = .92; green.castShadow = false; lip.visible = green.visible = false;

return {
  get busy() { return !!film; }, hand,
  // At the window or beside the dog. Each returns true when it has something to do there, and otherwise the usual thing happens
  window(plain) { const p = S.plan, k = p || S.carrying; S.plan = null; if (p === 'bazooka') return launch(), true; if (k && (held[k] && k !== 'glass' && k !== 'ball' && k !== 'phone')) return toss(k), true; if (!S.kept.gun && !S.kept.bazooka) return false;
    S.focus = 'window'; choose('', '', [...S.kept.bazooka ? [['Shoot the bazooka out the window', launch]] : [], ...S.kept.gun ? [['Throw the gun out the window', () => { S.kept.gun = false; carry('gun'); toss('gun'); }]] : [], ['Look outside', plain]]); return true; },
  dog(plain) { const p = S.plan, k = p || S.carrying; S.plan = null; if (k && k !== 'cookies' && k !== 'glass' && k !== 'ball') return feed(k), true; const { kept, dogHas } = S, list = WEAPON.flatMap(w => kept[w] ? [[`Give the dog the ${w}`, () => hand(w)]] : dogHas[w] ? [[`Take the ${w} back`, () => { dogHas[w] = false; kept[w] = true; ARMS.dress(dog)[w === 'gun' ? 'belt' : 'strap'].visible = false; SOUND.fx('swipe'); did('dog'); S.focus = null; }]] : []);
    if (!list.length) return false; S.focus = 'dog'; choose('', '', [...list, ['Pet the dog', plain]]); return true; },
  eat, keep(k) { S.kept[k] = true; carry(null); SOUND.fx('click'); }, toss, feed, launch, letter,
  tap() { if (!film || $('idea').hidden || S.voice !== 'dog' || film.t < .8) return !!film; S.think = 0; $('idea').hidden = true; return true; },
  step(d, calm) {
    arms.lift = null; const still = calm; if (film) { const f = film, [len, run] = f.parts[f.i]; f.t += d; const first = f.fresh; f.fresh = false; const early = run(Math.min(1, f.t / len), d, first); if (film === f && (f.t >= len || early === true)) { f.i++; f.t = 0; f.fresh = true; if (f.i === f.parts.length) { film = null; f.end(); } } }
    sash(d); if (settle && !film) { dog.rotation.y = ease2(dog.rotation.y, SEAT, d * .4); if (S.follow || S.chase || Math.abs(wrap(SEAT - dog.rotation.y)) < .004) settle = false; } posture(); const away = S.asleep || S.sleep > 0 || S.put, free = !S.carrying && !(S.drink > 0) && !S.hang && !S.phone && !(S.pray > 0) && arms.lift === null; down.hand.visible = S.kept.gun && !away && free; down.hip.visible = S.kept.gun && !away && !free; zook.visible = S.kept.bazooka && !away;
    if (arms.lift !== null) H.arms.forEach(a => a.rotation.x = arms.lift); if (zook.visible) { mount.rotation.x = -tilt; if (free || tilt < REST) { H.arms[1].rotation.x = -2.2; H.arms[1].rotation.z = .3; raised = true; } } else if (raised) { H.arms[1].rotation.z = .5; raised = false; } if (loaded > 0 && (loaded -= d) <= 0) { nose.visible = true; if (zook.visible) SOUND.fx('click'); }
    S.flash = Math.max(0, S.flash - d * 1.6); if (milky > 0) milky -= d; lip.visible = milky > 0; if (queasy > 0) queasy -= d; green.visible = queasy > 0; green.material.opacity = .45 * Math.min(1, Math.max(0, queasy));
    if (lively > 0) { lively -= d; chips.forEach((q, i) => { q.life -= d; if (q.life > 0) { q.v.y -= q.fall * d; q.p.addScaledVector(q.v, d); if (q.fall > 3 && q.p.y < .04) { q.p.y = .04; q.v.set(q.v.x * .4, 0, q.v.z * .4); } dummy.position.copy(q.p); dummy.rotation.set(q.life * q.spin, q.life * q.spin * .7, 0); dummy.scale.setScalar(q.size * Math.min(1, q.life / q.whole * 2.5)); } else { dummy.position.set(0, -60, 0); dummy.scale.setScalar(.001); } dummy.updateMatrix(); bits.setMatrixAt(i, dummy.matrix); }); bits.instanceMatrix.needsUpdate = true; } bits.visible = lively > 0;
    for (const o of smoke) { const u = o.userData; u.t += d; const k = u.t / 1.3; o.visible = k < 1; if (k < 1) { o.position.addScaledVector(u.v, d); u.v.multiplyScalar(1 - d * 1.5); o.scale.setScalar(u.size * (.6 + 1.6 * k)); o.material.opacity = .55 * (1 - k); } }
  }
};
};
