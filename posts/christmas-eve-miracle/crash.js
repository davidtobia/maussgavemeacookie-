// The end of chapter 1: bed, her phone until midnight, and Santa coming through the window.
window.FINALE = ({ scene, S, hero, dog, walkTo, lie, wake, dark, look, carry, think, say, kit, wrote, straight }) => {
const $ = id => document.getElementById(id), T = THREE, M = MODELS, V = (x, y, z) => new T.Vector3(x, y, z), clamp = T.MathUtils.clamp, ease = (u, a = 0, b = 1) => T.MathUtils.smoothstep(u, a, b), PI = Math.PI, R = () => Math.random() - .5;
const W = scene.userData.window, HOLE = V(1.35, 2.05, -3.5), REST = V(1.0, .1, 2.0), F = { phase: 'walk', t: 0, clock: 0, lit: 0, had: 0 }, stars = [], bits = [], flakes = []; let santa, glow, deer, fire, sober;
const next = p => { F.phase = p; F.t = 0; }, leave = () => { if (fire) fire.end(); if (sober) sober.end(); F.phase = 'gone'; SLEIGH.globe(); };
function smash() {
  W.pane.visible = false; W.bars.forEach(b => b.visible = false); SOUND.fx('smash'); S.shake = 1; S.gust = 14;
  const glass = new T.MeshStandardMaterial({ color: '#cfe6ff', roughness: .1, transparent: true, opacity: .75, side: T.DoubleSide, emissive: '#9cc4ff', emissiveIntensity: .3 });
  const shard = (w, h) => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([-w, -h, 0, w, -h * .4, 0, R() * w, h, 0], 3)); g.computeVertexNormals(); return g; };
  for (let i = 0; i < 54; i++) { const wood = i > 40, o = wood ? M.box(scene, .08, .1, .3 + Math.random() * .5, '#fff5ee', 0, 0, 0, .02) : M.put(scene, shard(.06 + Math.random() * .12, .08 + Math.random() * .14), glass); o.position.copy(HOLE).add(V(R() * 1.5, R() * 1.5, .1)); o.userData.v = V(R() * 4, 1 + Math.random() * 3, 2.5 + Math.random() * 6); o.userData.s = V(R() * 14, R() * 14, R() * 14); bits.push(o); }
  for (let i = 0; i < 9; i++) { const o = M.present(scene, i % 3, .3 + .04 * (i % 4)); o.position.copy(HOLE).add(V(R(), R(), -.3)); o.userData.v = V(R() * 5, 2 + Math.random() * 3, 3 + Math.random() * 5); o.userData.s = V(R() * 9, R() * 9, R() * 9); o.userData.low = .17; bits.push(o); }
  for (let i = 0; i < 14; i++) { const a = i / 14 * PI * 2, o = M.put(scene, shard(.09, .13), glass, HOLE.x + Math.cos(a) * .74, HOLE.y + Math.sin(a) * .72, -3.5); o.rotation.z = a + PI / 2; } // jagged edges left in the frame
  for (let i = 0; i < 6; i++) M.ball(scene, .16 + .06 * (i % 3), M.mat('#f4f0ff', .95), HOLE.x - .6 + i * .24, 1.33 + .03 * (i % 2), -3.35).scale.y = .6;
}
const spot = k => { // the way in: through the window, one bounce, and a slide across the rug
  if (k < .42) { const u = k / .42; return HOLE.clone().add(V(0, -.35, 0)).lerp(V(1.05, .3, -.6), u).add(V(0, Math.sin(u * PI) * .45, 0)); }
  if (k < .68) { const u = (k - .42) / .26; return V(1.05, .3, -.6).lerp(V(1.0, .3, .8), u).add(V(0, Math.sin(u * PI) * .7, 0)); }
  return V(1.0, .3, .8).lerp(V(1.0, .3, 2.0), 1 - (1 - (k - .68) / .32) ** 2);
};
// The phone lights up her face, in the color of whatever is on it
let phone, shine;
const putDown = () => { S.phone = false; carry(null); scene.remove(shine); phone.end(); phone = null; };
function pickUp() {
  shine = new T.PointLight('#bcd4ff', 0, 3.4, 1.6); shine.position.set(-2.15, 1.75, -2.35); scene.add(shine); S.phone = true; carry('phone'); look({ eye: [-2.12, 1.0, -2.55], view: [.16, .78, 1], wide: 2.7 }); think('phone');
  phone = PHONE({ time(k) { S.minutes = 23 * 60 + 45 + 15 * k; }, tint(c) { shine.color.set(c); }, trouble() { S.done.trouble = true; }, done() { putDown(); think('cantSleep'); look({ eye: [-1.7, 1.0, -2.0], view: [.62, .55, 1.2], wide: 4 }); next('restless'); } });
}
S.over = true; walkTo(-.85, -.3); if (straight) SOUND.fx('dong');
const DOZE = 2.2; // how long she gets to sleep
// Skipping: from bed to midnight, and from the crash to the sleigh
const skip = () => {
  GAME.shut(); $('idea').hidden = true; if (F.phase === 'gone') return; const late = glow || F.phase === 'asleep' && F.t > .1; if (late) return leave();
  if (phone) putDown(); S.minutes = 24 * 60; lie(); dark(true); look({ eye: [-.55, 1.35, -2.3], view: [.62, .42, 1.2], wide: 5.6 }); next('asleep');
};
return { F, get skip() { return F.phase === 'gone' ? null : skip; }, step(d, still) {
  F.t += d; F.clock += d; const t = F.t, C = F.clock;
  if (F.phase === 'walk') { if (walkTo.done() || t > 6) { next('tuck'); const inBed = () => { lie(); dark(true); look({ eye: [-.55, 1.35, -2.3], view: [.62, .42, 1.2], wide: 5.6 }); next(straight ? 'asleep' : 'lying'); }; if (straight || !wrote('midnight')) { think('midnight'); inBed(); } else GAME.talk('midnight', inBed); } }
  else if (F.phase === 'lying') { if (t > 1.7) { next('phone'); pickUp(); } }
  else if (F.phase === 'phone') { shine.intensity += (2.6 + .25 * Math.sin(C * 9) - shine.intensity) * Math.min(1, d * 5); $('idea').hidden = true; phone.step(d, GAME.clockText(Math.round(S.minutes))); }
  else if (F.phase === 'restless') { hero.rotation.y = still ? 0 : .5 * Math.sin(t * 2.6) * ease(t, 0, .4) * (1 - ease(t, 1.3, 1.8)); if (t > 1.9) { hero.rotation.y = 0; look({ eye: [-.55, 1.35, -2.3], view: [.62, .42, 1.2], wide: 5.6 }); next('asleep'); } }
  else if (F.phase === 'tuck') { /* waiting for her thought */ }
  else if (F.phase === 'asleep') {
    if (!F.bong) F.bong = 0; if (F.bong < 5 && t > .7 + F.bong * .85) { F.bong++; SOUND.fx('dong'); }
    if (t > DOZE && !glow) { glow = M.halo(scene, '#ff7a5c', 1, 0); glow.position.set(2.6, 6, -34); SOUND.fx('rumble'); SOUND.fx('jingle'); santa = M.santa(scene); santa.scale.setScalar(1.05); santa.visible = false; F.santa = santa; }
    if (glow) { const k = clamp((t - DOZE) / 2.2, 0, 1); glow.position.lerpVectors(V(2.6, 6, -34), HOLE.clone().add(V(0, .1, -1)), k * k); glow.material.opacity = Math.min(1, k * 2); glow.scale.setScalar(3 + 5 * k * k + Math.sin(C * 30) * .3); S.shake = .22 * k * k; if (k > .75 && !F.jump) { F.jump = true; SOUND.fx('gust'); look({ eye: [.8, 1.15, -.6], view: [.62, .5, 1.2], wide: 5.4 }); } if (k >= 1) { smash(); fire = FIRE({ scene, cam: GAME.cam, S, hero, dog, santa, deer: () => deer, bits, look, say, meet(resume) { sober = F.sober = SOBER({ scene, S, hero, dog, santa, deer, kit, carry, look, say, done: () => GAME.talk('santa', resume) }); }, done: () => GAME.talk('takeOff', leave) }); F.fire = fire; next('tumble'); santa.visible = true; dark(false); } }
  } else if (F.phase === 'tumble') {
    const k = clamp(t / 1.75, 0, 1), U = santa.userData; santa.position.copy(spot(k)); U.body.position.y = 0; santa.rotation.set(PI / 2 + k * PI * 4 * (1 - k * .5), .3 * Math.sin(k * 9), .5 * Math.sin(k * 6)); U.arms.forEach((a, i) => a.rotation.z = (i ? 1 : -1) * (1.6 + Math.sin(t * 26 + i) * .7)); U.legs.forEach((l, i) => l.rotation.x = Math.sin(t * 24 + i * 2) * .8); glow.material.opacity = Math.max(0, 1 - t * 3); if (t > .73 && !F.a) { F.a = 1; SOUND.fx('thud'); S.shake = .7; } if (t > 1.19 && !F.b) { F.b = 1; SOUND.fx('thud'); S.shake = .4; S.wag = 3; SOUND.fx('bark'); }
    if (t > 1.1) look({ eye: [.5, .75, 1.7], view: [.4, .45, 1.25], wide: 3.7 }); if (k >= 1) { F.from = santa.quaternion.clone(); next('flat'); wake(-.35, 2.35, Math.atan2(1.35, -.35)); }
  } else { // flat on his back, then sitting up, seeing stars
    const up = F.phase === 'flat' ? ease(t, 1.3, 2.4) : 1, U = santa.userData, w = up * (sober ? sober.dizzy : 1); santa.position.copy(V(1.0, .3, 2.0).lerp(REST, up)); santa.quaternion.copy(F.from).slerp(new T.Quaternion().setFromEuler(new T.Euler(-PI / 2 + .1, .2, 0)), ease(t + (up ? 9 : 0), 0, .4)).slerp(new T.Quaternion().setFromEuler(new T.Euler(0, .1, 0)), up);
    U.body.rotation.z = w * (.12 * Math.sin(C * 1.5)); U.body.rotation.x = w * .1 * Math.sin(C * 1.1); U.head.rotation.set(w * .15 * Math.sin(C * 1.2), w * .35 * Math.sin(C * .8), w * .3 * Math.sin(C * 1.5)); U.flop.rotation.z = -1 + .35 * Math.sin(C * 2.2); U.legs.forEach((l, i) => { l.rotation.x = -1.35 * up; l.rotation.y = (i ? 1 : -1) * .35 * up; }); U.arms.forEach((a, i) => a.rotation.z = (i ? 1 : -1) * (1.3 - .55 * up + .12 * Math.sin(C * 2 + i))); U.eyes.forEach((e, i) => e.scale.set(1, up < .5 ? .12 : 1.1 - w * (i ? .65 : .25), 1));
    if (!stars.length) for (let i = 0; i < 5; i++) stars.push(M.put(scene, new T.OctahedronGeometry(.055), M.glow(['#ffd34d', '#ff8fbd', '#7fe0ff'][i % 3], 1.5))); const head = U.head.getWorldPosition(V(0, 0, 0)); stars.forEach((o, i) => { const a = C * 3.2 + i * PI * .4; o.position.copy(head).add(V(Math.cos(a) * .42, .34 + .05 * Math.sin(a * 2), Math.sin(a) * .42)); o.rotation.y = a * 2; o.scale.setScalar(Math.max(.01, up ? w : 1)); });
    if (F.phase === 'flat' && t > 2.8) { next('talk'); const peek = deer = M.reindeer(scene, true); peek.position.set(1.35, .75, -4.35); GAME.talk('crash', () => { F.phase = 'fire'; fire.begin(); }); }
  }
  if (deer) { deer.position.z += (-4.02 - deer.position.z) * Math.min(1, d * 3); if (F.phase !== 'fire') deer.userData.head.rotation.set(.2 * Math.sin(C * 1.7), .45 * Math.sin(C * .9), .12 * Math.sin(C * 1.3)); }
  if (fire) { for (; F.lit < fire.count && F.phase !== 'fire' && (F.phase !== 'tumble' || t > .35 + F.lit * .2); F.lit++) fire.light(F.lit); fire.step(d, still); } if (sober) sober.step(d, still);
  for (const o of bits) { const u = o.userData, low = u.low || .02; if (!u.v || u.rest) continue; u.v.y -= d * 9.8; o.position.addScaledVector(u.v, d); o.rotation.x += u.s.x * d; o.rotation.y += u.s.y * d; o.rotation.z += u.s.z * d; o.position.x = clamp(o.position.x, -3.5, 3.5); o.position.z = Math.min(o.position.z, 3.2); if (o.position.y < low) { o.position.y = low; u.v.multiplyScalar(.45); u.v.y = Math.abs(u.v.y) * .7; u.s.multiplyScalar(.4); if (u.v.length() < .5) { u.rest = true; if (!u.low) o.rotation.x = PI / 2; else { o.rotation.x = Math.round(o.rotation.x / (PI / 2)) * PI / 2; o.rotation.z = Math.round(o.rotation.z / (PI / 2)) * PI / 2; } } } }
} };
};
