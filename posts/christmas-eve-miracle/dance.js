// How the dog and the nutcracker react to whatever song is playing.
// DANCE(scene, dog, nut) returns a function to call every frame with (seconds, atRadio, still).
window.DANCE = (scene, dog, nut) => {
const T = THREE, D = dog.userData, V = (x, y, z) => new T.Vector3(x, y, z), clamp = T.MathUtils.clamp, ease = (u, a, b) => T.MathUtils.smoothstep(u, a, b), PI = Math.PI;
const [LEFT, RIGHT] = D.paws, HOME = D.paws.map(p => p.position.clone()), REST = V(0, -.19, .3), FACE = V(0, .052, .262), MOUTH = V(-.03, -.12, .25), FLOOR = V(-.2, .1, .72), HELD = V(-.24, .27, .68), CROWN = V(0, .225, .03), COLLAR = V(0, -.25, .265);

// Smoke: a few soft puffs that rise, grow and fade
const soft = MODELS.tex(64, 64, g => { const k = g.createRadialGradient(32, 32, 2, 32, 32, 31); k.addColorStop(0, '#fffd'); k.addColorStop(.5, '#fff7'); k.addColorStop(1, '#fff0'); g.fillStyle = k; g.fillRect(0, 0, 64, 64); });
const puffs = Array.from({ length: 34 }, () => { const o = new T.Sprite(new T.SpriteMaterial({ map: soft, color: '#f3ecf6', transparent: true, depthWrite: false })); o.visible = false; o.userData = { age: 9, life: 1, v: V(0, 0, 0) }; scene.add(o); return o; });
const puff = (at, v, size, life) => { const o = puffs.reduce((a, b) => b.userData.age / b.userData.life > a.userData.age / a.userData.life ? b : a); Object.assign(o.userData, { age: 0, life, size, v }); o.position.copy(at); o.visible = true; };
const forward = (x, y, z) => V(x, y, z).applyQuaternion(dog.quaternion);

// Puts a paw at a point in front of him; k blends from resting to there
function reach(i, at, k) {
  const p = D.paws[i], to = at.clone().sub(HOME[i]), far = to.length(); to.normalize();
  p.quaternion.identity().slerp(new T.Quaternion().setFromUnitVectors(REST.clone().normalize(), to), k); p.position.copy(HOME[i]).addScaledVector(to, Math.max(0, far - REST.length()) * k); p.userData.leg.visible = k > .02;
}
const onHead = v => v.clone().multiply(D.head.scale).applyEuler(D.head.rotation).add(D.head.position);

// Picking something up off the rug and putting it on, as k runs from 0 to 1. dip() is how far his head goes down for it
const dip = k => ease(k, 0, .28) * (1 - ease(k, .4, .7));
function wear(prop, spot, k, grip = V(-.17, -.07, .02)) {
  const up = ease(k, .38, .74), at = FLOOR.clone().lerp(onHead(spot), up), h = D.head.rotation; at.z += .12 * Math.sin(PI * up); at.y += .1 * Math.sin(PI * up);
  prop.visible = k > .2; prop.scale.setScalar(1.18 * ease(k, .2, .32) || .001); prop.position.copy(at); prop.rotation.set(h.x * up, 0, h.z * up + .5 * (1 - up)); if (k > 0 && k < .95) reach(0, at.clone().add(grip), ease(k, 0, .25) * (1 - ease(k, .78, .95)));
}
const part = (u, a, b) => clamp((u - a) / (b - a), 0, 1);
function dress(u, hat, tie) { const a = part(u, 0, .5), b = part(u, .45, .95); wear(tie, COLLAR, a, V(-.13, -.05, .02)); wear(hat, CROWN, b, V(-.2, 0, .04)); }
const dressing = u => { const k = dip(part(u, 0, .5)) + dip(part(u, .45, .95)); D.head.rotation.x += .45 * k; D.head.position.y -= .03 * k; };

// The dubstep song, in beats: a build, two drops, a build, two drops
const dropped = c => { const b = c % 96; return b >= 16 && b < 48 || b >= 64; };

// u runs from 0 to 1 as he gets into a song and back again as he stops; c counts beats
const MOVES = {
  country: { takes: 2.6, run(u, c) { const k = ease(u, .92, 1), hop = Math.sin(PI * (c % 1)); dressing(u); D.head.rotation.x += .06 * k * (1 - hop); D.head.rotation.z += .05 * k * Math.sin(PI * c); RIGHT.rotation.x = -.55 * k * hop ** 1.2; dress(u, D.cowboy, D.bolo); } },
  orchestra: { takes: 2.6, run(u, c) { dressing(u); const k = ease(u, .92, 1) * Math.sin(PI * c); D.head.rotation.z += .13 * k; D.tail.rotation.z += .25 * k; dress(u, D.topper, D.bowtie); } },
  dubstep: { takes: 1.7, run(u, c, d, still) { // sunglasses on, a nod through the build, then he loses it at the drop. Pills once every sixteen beats
    const on = still ? 0 : ease(u, .85, 1), q = still || u < .98 ? 0 : part(c % 16, 10, 15), busy = q > 0 && q < 1 ? ease(q, 0, .1) * (1 - ease(q, .94, 1)) : 0, wild = dropped(c), p = wild ? c % 1 : c / 2 % 1, hit = on * (1 - .75 * busy) * (1 - p) ** (wild ? 1.6 : 2.2) * Math.min(1, p * (wild ? 6 : 14)), gulp = busy * ease(q, .72, .8) * (1 - ease(q, .88, 1));
    D.head.rotation.x += .5 * dip(u) + (wild ? .95 : .3) * hit - (wild ? .2 * on * (1 - busy) : 0) - .42 * gulp + .22 * busy * dip(q * 1.4); D.head.position.y -= (wild ? .1 : .04) * hit + .03 * dip(u) - (wild ? .035 * on : 0); D.head.position.z += wild ? .05 * hit : 0;
    if (wild) { const k = on * (1 - busy); D.head.rotation.z += .16 * k * Math.sin(PI * c); D.tail.rotation.z += .6 * k * Math.sin(PI * c * 2); if (!busy) D.paws.forEach((a, i) => a.rotation.x = -.3 * k * Math.max(0, Math.sin(PI * (c + i)))); }
    wear(D.shades, FACE, u); if (!busy) return;
    const lift = ease(q, .22, .48), toss = part(q, .56, .74), lip = onHead(MOUTH.clone().setX(0)), palm = V(.2, .1, .72).lerp(V(.2, .34, .78), lift); reach(1, palm.clone().add(V(.02, -.06, 0)), ease(q, 0, .16) * (1 - ease(q, .8, 1)));
    D.mouth.scale.y = 1 + 2.4 * ease(q, .5, .6) * (1 - ease(q, .78, .86));
    D.pills.forEach((o, i) => { const k = clamp(toss * 1.25 - i * .25, 0, 1); o.visible = q > .14 && k < 1; o.position.copy(palm).add(V(i * .05 - .025, .035, .02)).lerp(lip, k); o.position.y += .26 * Math.sin(PI * k); o.rotation.set(k * 9, 0, .9 + i * 1.1 + k * 7); o.scale.setScalar(1.35 * ease(q, .14, .2) || .001); });
  } },
  trap: { takes: 1.1, run(u, c, d, still) { // sixteen beats: up to his mouth, a long pull, down again, and a slow cloud
    const q = still ? .6 : c % 16 / 16, pull = ease(q, .1, .22) * (1 - ease(q, .44, .54)) * ease(u, .9, 1), glow = ease(q, .2, .26) * (1 - ease(q, .42, .47)) * u, out = ease(q, .5, .58) * (1 - ease(q, .78, .88)) * u;
    D.head.rotation.x += -.1 * glow - .26 * out + (still ? 0 : .07 * u * (1 - c / 2 % 1) ** 2); D.head.rotation.z += .05 * u * Math.sin(PI * c / 4); D.eyes.forEach(e => e.scale.y = 1 - .5 * u * (.4 + .6 * Math.max(glow, out)));
    const lip = onHead(MOUTH), at = FLOOR.clone().lerp(HELD, ease(u, .35, 1)).lerp(lip, pull), B = D.blunt; B.visible = u > .25; B.scale.setScalar(1.6 * ease(u, .25, .45) || .001); B.position.copy(at); B.rotation.set(-.35 + .3 * pull, -.75 + .2 * pull, 0);
    reach(0, at.clone().add(V(-.085, -.06, .02)), ease(u, 0, .35)); B.userData.ember.material.emissiveIntensity = .7 + 2.6 * glow; if (still || u < .6) return;
    smoke.tip += d; if (smoke.tip > .34) { smoke.tip = 0; const tip = dog.localToWorld(V(0, 0, .27).applyEuler(B.rotation).add(at)); puff(tip, V((Math.random() - .5) * .06, .28, 0), .13, 1.7); }
    smoke.out += d; if (out > .3 && smoke.out > .07) { smoke.out = 0; puff(dog.localToWorld(onHead(MOUTH.clone().setX(0))), forward((Math.random() - .5) * .22, .2 + Math.random() * .16, .5), .24, 2.1); }
  } },
  sway: { takes: .6, run(u, c) { D.head.rotation.z += .11 * u * Math.sin(PI * c); D.tail.rotation.z += .25 * u * Math.sin(PI * c); } } // ballet
};
const smoke = { tip: 0, out: 0 }, now = { move: null, u: 0, arms: 0, rest: 6, go: 0 };

return Object.assign((d, atRadio, still, busy) => {
  const song = SOUND.on ? SOUND.spinning : null, c = still ? .5 : SOUND.count;
  // The dog never stops. The nutcracker joins in at the radio, and otherwise every so often
  if (atRadio) { now.go = 2.5; now.rest = 9 + Math.random() * 8; } else if (now.go > 0) now.go -= d; else if ((now.rest -= d) <= 0) { now.go = 13; now.rest = 12 + Math.random() * 12; }
  const want = song && !busy ? MOVES[song] ? song : 'sway' : null, march = song && now.go > 0 && !still;
  if (now.move !== want) { now.u -= now.move ? d * 1.6 / MOVES[now.move].takes : 1; if (now.u <= 0) { now.u = 0; now.move = want; } } else if (want) now.u = Math.min(1, now.u + d / MOVES[want].takes);
  D.head.rotation.x = 0; for (const o of [D.shades, D.blunt, D.topper, D.bowtie, D.cowboy, D.bolo, ...D.pills]) o.visible = false; D.mouth.scale.y = 1; D.head.position.z = .4; D.eyes.forEach(e => e.scale.y = 1); D.paws.forEach((p, i) => { p.position.copy(HOME[i]); p.rotation.set(0, 0, 0); p.userData.leg.visible = false; });
  if (now.move) MOVES[now.move].run(now.u, c, d, still);
  now.arms += ((march ? 1 : 0) - now.arms) * Math.min(1, d * 3); const beat = song === 'trap' || song === 'dubstep' ? c / 2 : c; nut.userData.arms.forEach((a, i) => a.rotation.x = (i ? 1 : -1) * .42 * now.arms * Math.sin(PI * beat));
  for (const o of puffs) if (o.visible) { const s = o.userData, k = (s.age += d) / s.life; if (k >= 1) { o.visible = false; continue; } o.position.addScaledVector(s.v, d * (1 - k * .5)); o.scale.setScalar(s.size * (.5 + 1.7 * k)); o.material.opacity = .8 * Math.min(1, k * 8) * (1 - k); }
}, { reach });
};
