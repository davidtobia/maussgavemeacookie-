// Little things in the room that only react when she taps them: they wobble, squeak, drop an ornament or let off steam.
//   FUN({ scene, S, hero, tree, teddy, kitchen, HOOKS })  returns { tap(key), step(seconds, still) }
// Everything it knows gets userData.fun = key on its shapes, so game.js can tell what was tapped.
window.FUN = ({ scene, S, hero, tree, teddy, kitchen, HOOKS }) => {
const T = THREE, M = MODELS, PI = Math.PI, things = scene.userData.things, w = {}, mark = (o, key) => o.traverse(q => q.userData.fun = key);
const { rad, pic, pack, boots } = things, mugs = kitchen.userData.mugs, flat = pic.rotation.z, size = teddy.scale.x; let t = 0, crooked = 0, loose = null;
mark(tree, 'tree'); mark(teddy, 'teddy'); mark(rad, 'rad'); mark(pic, 'pic'); mark(pack, 'pack'); boots.forEach(b => mark(b, 'boots')); mugs.forEach((m, i) => mark(m, 'mug' + i)); HOOKS.forEach((h, i) => mark(h.s, 'sock' + i)); mark(hero, 'hero');
const steam = Array.from({ length: 9 }, () => { const o = M.halo(scene, '#ffffff', .5, 0, false); o.userData.t = 9; return o; });
const poke = (key, much = 1) => w[key] = much, k = key => w[key] || 0;
return {
  tap(key) {
    poke(key);
    if (key === 'tree') { SOUND.fx('jingle'); S.twinkle = 1; if (!loose) { const o = tree.userData.balls[Math.random() * 8 + 4 | 0]; loose = { o, home: o.position.clone(), v: new T.Vector3(o.position.x * 1.6, .6, Math.abs(o.position.z) * 1.5 + .9), t: 0 }; } }
    else if (key === 'teddy') SOUND.fx('squeak'); else if (key === 'pic') { crooked = crooked ? 0 : .2; SOUND.fx('click'); } else if (key === 'pack') SOUND.fx('clank'); else if (key === 'boots') SOUND.fx('thud'); else if (key === 'rad') { SOUND.fx('clank'); SOUND.fx('hiss'); steam.forEach((o, i) => o.userData.t = -i * .09); }
    else if (key.startsWith('mug')) SOUND.fx('clink'); else if (key.startsWith('sock')) { HOOKS[+key.slice(4)].swing = 1; SOUND.fx('swipe'); } else if (key === 'hero') SOUND.fx('twang');
  },
  step(d, still) {
    t += d; for (const key in w) w[key] *= Math.exp(-d * 2.6); const q = still ? 0 : 1;
    tree.rotation.z = q * .06 * k('tree') * Math.sin(t * 21); tree.rotation.x = q * .03 * k('tree') * Math.sin(t * 17); S.twinkle = Math.max(0, (S.twinkle || 0) - d * .6);
    const z = teddy.userData.size || size; teddy.scale.set(z * (1 + .22 * k('teddy') * Math.cos(t * 19)), z * (1 - .3 * k('teddy') * Math.cos(t * 19)), z * (1 + .22 * k('teddy') * Math.cos(t * 19)));
    pic.rotation.z += (flat + crooked + q * .16 * k('pic') * Math.sin(t * 11) - pic.rotation.z) * Math.min(1, d * 14); pack.position.y = .3 * k('pack') * Math.abs(Math.sin(t * 12)); pack.rotation.z = q * .25 * k('pack') * Math.sin(t * 15);
    boots.forEach((b, i) => b.position.y = k('boots') > .06 ? .2 * Math.max(0, Math.sin(t * 13 + i * PI)) : 0); rad.position.x = 1.35 + q * .03 * k('rad') * Math.sin(t * 44); mugs.forEach((m, i) => m.rotation.z = .5 * k('mug' + i) * Math.sin(t * 18));
    hero.userData.body.rotation.y = k('hero') > .02 && !S.asleep ? (1 - Math.min(1, k('hero') * 1.02)) ** .5 * PI * 2 : 0; if (k('hero') > .2 && !S.asleep) hero.userData.body.position.y += .34 * Math.sin((1 - k('hero')) / .8 * PI);
    for (const o of steam) { const s = o.userData.t += d; o.material.opacity = s > 0 && s < 1.5 ? .5 * Math.sin(s / 1.5 * PI) : 0; if (s > 0 && s < d * 2) o.position.set(1.35 + (Math.random() - .5) * 1.1, .8, -3.15); o.position.y += d * .8; o.scale.setScalar(.3 + Math.max(0, s) * .5); }
    if (loose) { const { o, v, home } = loose; loose.t += d; if (loose.t < 3.2) { const low = .075; v.y -= 9 * d; o.position.addScaledVector(v, d); if (o.position.y < low) { o.position.y = low; if (v.y < -.8) SOUND.fx('clink'); v.y = v.y < -.8 ? -v.y * .5 : 0; v.x *= .8; v.z *= .8; } } else { const u = Math.min(1, (loose.t - 3.2) * 3); o.position.copy(home); o.scale.setScalar(Math.max(.01, u)); if (u === 1) loose = null; } }
  }
};
};
