// How the dog and the nutcracker react to whatever song is playing.
// DANCE(scene, dog, nut) returns a function to call every frame with (seconds, atRadio, still).
window.DANCE = (scene, dog, nut) => {
const T = THREE, D = dog.userData, V = (x, y, z) => new T.Vector3(x, y, z), clamp = T.MathUtils.clamp, ease = (u, a, b) => T.MathUtils.smoothstep(u, a, b), PI = Math.PI;
const [LEFT, RIGHT] = D.paws, HOME = D.paws.map(p => p.position.clone()), REST = V(0, -.19, .3), FACE = V(0, .052, .262), MOUTH = V(-.03, -.12, .25), FLOOR = V(-.2, .1, .72), HELD = V(-.24, .27, .68);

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

// u runs from 0 to 1 as he gets into a song and back again as he stops; c counts beats
const MOVES = {
  country: { takes: .5, run(u, c) { RIGHT.rotation.x = -.55 * u * Math.sin(PI * (c % 1)) ** 1.2; D.head.rotation.x += .05 * u * (1 - Math.sin(PI * (c % 1))); D.head.rotation.z += .05 * u * Math.sin(PI * c); } },
  dubstep: { takes: 1.7, run(u, c, d, still) { // reaches down, comes up with sunglasses, then nods on the kick and the snare
    const down = ease(u, 0, .28) * (1 - ease(u, .4, .7)), up = ease(u, .38, .74), nod = still ? 0 : ease(u, .85, 1) * (1 - (c / 2 % 1)) ** 2.2 * Math.min(1, c / 2 % 1 * 14);
    D.head.rotation.x += .5 * down + .34 * nod; D.head.position.y -= .05 * nod + .03 * down; const face = onHead(FACE), at = FLOOR.clone().lerp(face, up); at.z += .12 * Math.sin(PI * up);
    D.shades.visible = u > .2; D.shades.scale.setScalar(1.18 * ease(u, .2, .32) || .001); D.shades.position.copy(at); D.shades.rotation.set(D.head.rotation.x * up, 0, D.head.rotation.z * up + .5 * (1 - up)); reach(0, at.clone().add(V(-.17, -.07, .02)), ease(u, 0, .25) * (1 - ease(u, .78, .95)));
  } },
  trap: { takes: 1.1, run(u, c, d, still) { // sixteen beats: up to his mouth, a long pull, down again, and a slow cloud
    const q = still ? .6 : c % 16 / 16, pull = ease(q, .1, .22) * (1 - ease(q, .44, .54)) * ease(u, .9, 1), glow = ease(q, .2, .26) * (1 - ease(q, .42, .47)) * u, out = ease(q, .5, .58) * (1 - ease(q, .78, .88)) * u;
    D.head.rotation.x += -.1 * glow - .26 * out + (still ? 0 : .07 * u * (1 - c / 2 % 1) ** 2); D.head.rotation.z += .05 * u * Math.sin(PI * c / 4); D.eyes.forEach(e => e.scale.y = 1 - .5 * u * (.4 + .6 * Math.max(glow, out)));
    const lip = onHead(MOUTH), at = FLOOR.clone().lerp(HELD, ease(u, .35, 1)).lerp(lip, pull), B = D.blunt; B.visible = u > .25; B.scale.setScalar(1.6 * ease(u, .25, .45) || .001); B.position.copy(at); B.rotation.set(-.35 + .3 * pull, -.75 + .2 * pull, 0);
    reach(0, at.clone().add(V(-.085, -.06, .02)), ease(u, 0, .35)); B.userData.ember.material.emissiveIntensity = .7 + 2.6 * glow; if (still || u < .6) return;
    smoke.tip += d; if (smoke.tip > .34) { smoke.tip = 0; const tip = dog.localToWorld(V(0, 0, .27).applyEuler(B.rotation).add(at)); puff(tip, V((Math.random() - .5) * .06, .28, 0), .13, 1.7); }
    smoke.out += d; if (out > .3 && smoke.out > .07) { smoke.out = 0; puff(dog.localToWorld(onHead(MOUTH.clone().setX(0))), forward((Math.random() - .5) * .22, .2 + Math.random() * .16, .5), .24, 2.1); }
  } },
  sway: { takes: .6, run(u, c) { D.head.rotation.z += .11 * u * Math.sin(PI * c); D.tail.rotation.z += .25 * u * Math.sin(PI * c); } } // ballet and orchestra
};
const smoke = { tip: 0, out: 0 }, now = { move: null, u: 0, arms: 0, rest: 6, go: 0 };

return (d, atRadio, still) => {
  const song = SOUND.on ? SOUND.spinning : null, c = still ? .5 : SOUND.count;
  // At the radio they never stop. Otherwise they have a little go every so often
  if (atRadio) { now.go = 2.5; now.rest = 9 + Math.random() * 8; } else if (now.go > 0) now.go -= d; else if ((now.rest -= d) <= 0) { now.go = 11; now.rest = 12 + Math.random() * 12; }
  const want = song && now.go > 0 ? MOVES[song] ? song : 'sway' : null;
  if (now.move !== want) { now.u -= now.move ? d * 1.6 / MOVES[now.move].takes : 1; if (now.u <= 0) { now.u = 0; now.move = want; } } else if (want) now.u = Math.min(1, now.u + d / MOVES[want].takes);
  D.head.rotation.x = 0; D.shades.visible = D.blunt.visible = false; D.eyes.forEach(e => e.scale.y = 1); D.paws.forEach((p, i) => { p.position.copy(HOME[i]); p.rotation.set(0, 0, 0); p.userData.leg.visible = false; });
  if (now.move) MOVES[now.move].run(now.u, c, d, still);
  now.arms += ((want && !still ? 1 : 0) - now.arms) * Math.min(1, d * 3); const beat = song === 'trap' || song === 'dubstep' ? c / 2 : c; nut.userData.arms.forEach((a, i) => a.rotation.x = (i ? 1 : -1) * .42 * now.arms * Math.sin(PI * beat));
  for (const o of puffs) if (o.visible) { const s = o.userData, k = (s.age += d) / s.life; if (k >= 1) { o.visible = false; continue; } o.position.addScaledVector(s.v, d * (1 - k * .5)); o.scale.setScalar(s.size * (.5 + 1.7 * k)); o.material.opacity = .8 * Math.min(1, k * 8) * (1 - k); }
};
};
