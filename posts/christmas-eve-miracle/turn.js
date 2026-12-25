// From her presents to the North Pole. Santa turns around in the sleigh with a glass of bourbon, sees who she is, and off they go.
//   TURN({ scene, cam, c, home, done })  c is the crew from sleigh.js, home is where the sleigh hangs, done() runs once they are out of sight
//   returns { step(seconds, clouds), skip(), end() }. Call step after the crew has moved: it takes over the camera, Santa, the girl and the dog
// The words are thatGirl in words.js. The line with "evil" in it turns his eyes red, and his best friend comes by on the one about paper airplanes.
window.TURN = ({ scene, cam, c, home, done }) => {
const T = THREE, M = MODELS, V = (x, y, z) => new T.Vector3(x, y, z), lerp = T.MathUtils.lerp, clamp = T.MathUtils.clamp, ease = (u, a = 0, b = 1) => T.MathUtils.smoothstep(u, a, b), words = (window.WORDS || {}).thatGirl || [], U = c.santa.userData, H = c.her.userData, D = c.dog.userData;

// A tumbler with two fingers in it and one big ice cube
const glass = M.group(U.body), clear = new T.MeshStandardMaterial({ color: '#eaf6ff', transparent: true, opacity: .34, roughness: .05, depthWrite: false }), rim = M.mat('#ffffff', .1); M.cyl(glass, .108, .096, .03, rim, 0, 0, 0); M.cyl(glass, .125, .1, .24, clear, 0, .12, 0).castShadow = false; M.put(glass, new T.TorusGeometry(.124, .007, 6, 28), rim, 0, .24, 0).rotation.x = Math.PI / 2;
const drink = M.cyl(glass, .114, .098, .17, new T.MeshStandardMaterial({ color: '#d9822b', emissive: '#a34a08', emissiveIntensity: .6, roughness: .15 }), 0, .1, 0), ice = M.box(glass, .1, .1, .1, new T.MeshStandardMaterial({ color: '#f3fbff', transparent: true, opacity: .8, roughness: .1 }), .015, .14, .01, .02);
const mouth = M.ball(U.head, .06, '#5a1420', 0, -.115, .285); mouth.scale.set(1, .01, .5); const glitter = TALLY.sparks(scene, 260), star = M.halo(scene, '#fff3c4', 1, 0), neck = D.head.position.clone(), back = c.dog.position.clone(), sack = c.sleigh.userData.sack;
glass.scale.setScalar(1.25); const from = cam.position.clone(), aim = cam.getWorldDirection(V(0, 0, 0)).multiplyScalar(4).add(from), hand = V(0, 0, 0), arm = U.arms[0], DOWN = V(0, -1, 0); let t = 0, phase = 'turn', part = 0, said = 0, voice = 0, over = false, laps = 0, gulps = 0, dread = 0, visit = 0, away = 0;

const speak = () => { phase = 'talk'; said = 0; const text = words[part]; if (!text) return leave(); if (evil()) { SOUND.fx('rumble'); SOUND.fx('growl'); SOUND.fx('dong'); } GAME.talk('', () => { part++; SOUND.fx('clink'); speak(); }, { thought: text }); };
const leave = () => { phase = 'go'; t = said = 0; SOUND.fx('jingle'); };
const finish = () => { if (over) return; over = true; done(); }, about = what => phase === 'talk' && what.test(words[part] || ''), evil = () => about(/evil/i);
// For when he talks about evil: his eyes, a red light on his face, and everything else goes dark. The reindeer know
const red = U.eyes.map(e => { e.material = new T.MeshBasicMaterial({ color: '#2a1a22', toneMapped: false }); return M.halo(e, '#ff1a0a', .5, 0); }), black = U.eyes[0].material.color.clone(), RED = new T.Color('#ff0000'), lamps = scene.children.filter(o => o.isLight).map(o => [o, o.intensity]), ember = new T.PointLight('#ff1408', 0, 4, 1.2); ember.position.set(0, .15, 1.1); U.head.add(ember); const stalls = c.team.map(r => r.position.x);
// His best friend, on a paper airplane
const plane = OPENING.kit.paperPlane(scene), rider = OPENING.kit.mouse(plane); rider.position.y = .03; rider.scale.setScalar(1.25); plane.scale.setScalar(.62); plane.visible = false;
return {
  end() {}, skip() { GAME.shut(); finish(); },
  step(d, clouds) {
    t += d; laps += d; const going = phase === 'go', near = going || phase === 'talk' ? 1 : ease(t, 0, 1.5), u = going ? t : 0;
    if (going) { // a jolt back, and then up over the city
      const k = Math.max(0, u - 1.25), v = k * k; c.g.position.set(home.x - 1.5 * v, home.y + .15 * Math.sin(laps * 1.6) * (1 - ease(u, 0, 1)) + 5.500 * v, home.z + .5 * ease(u, .3, 1) - 26 * v); c.g.rotation.x = -.16 * ease(u, 1, 1.700); if (u > .3 && u < 1.25) c.g.position.x += .025 * Math.sin(laps * 70);
    }
    dread += ((evil() ? 1 : 0) - dread) * Math.min(1, d * (evil() ? 3.5 : 6));
    // The camera comes in over the back of the sleigh, to just behind the two of them
    const a = innerWidth / innerHeight, far = Math.max(1.95 / a, 2.25 * innerHeight / Math.max(120, innerHeight - 2 * GAME.lift)) / (2 * Math.tan(cam.fov * Math.PI / 360)), at = V(-.05, 1.56, .05), spot = V(-.04, .42, 1).normalize().multiplyScalar(far * (1 - .16 * dread) * (1 + .5 * ease(u, .2, 1.3))).add(at); cam.position.lerpVectors(from, spot, near); cam.lookAt(aim.clone().lerp(at.clone().lerp(c.g.position.clone().add(V(0, 1.4, 0)), ease(u, 1.300, 1.900)), near));
    // Round he comes with the glass at his lips. Then he lowers it, and there she is
    const turn = phase === 'turn' ? ease(t, 1.1, 2) : 1, sip = phase === 'turn' ? ease(t, .5, 1) * (1 - ease(t, 2.5, 2.9)) : 0, wow = phase === 'turn' ? ease(t, 2.6, 2.85) : 1, cheer = ease(u, 0, .3), wave = Math.sin(laps * 2.3);
    c.santa.rotation.y = -2.45 * turn; U.body.rotation.z = .05 * wave * (1 - sip); U.head.rotation.set(-.42 * sip - .16 * cheer + .05 * Math.sin(laps * 3), .12 * wave * (1 - sip), .1 * Math.sin(laps * 1.7) * (1 - sip)); U.eyes.forEach(e => e.scale.setScalar(sip > .6 ? .45 : 1 + .45 * wow * (part ? .4 : 1)));
    glass.position.set(lerp(lerp(-.38, -.42, wow) + .04 * wave, -.02, sip), lerp(.72, 1.0, sip) + .62 * cheer, lerp(.46, .6, sip) - .2 * cheer); glass.rotation.set(-1.05 * sip, 0, .1 * wave * (1 - sip) + .25 * cheer); drink.scale.y = 1 - .4 * (phase === 'turn' ? ease(t, 1, 2.500) : 1); drink.position.y = .018 + .085 * drink.scale.y; ice.position.y = .03 + .15 * drink.scale.y; ice.rotation.y = laps * .6;
    hand.copy(glass.position).add(V(lerp(-.06, -.17, sip), lerp(.06, -.07, sip), lerp(-.09, .02, sip))).sub(arm.position); arm.quaternion.setFromUnitVectors(DOWN, hand.clone().normalize()); arm.scale.y = clamp(hand.length() / .47, .8, 1.45); U.arms[1].rotation.set(-1.1 * (phase === 'talk' && part ? 1 : .35) - 1.5 * cheer, 0, .5 + .2 * wave);
    if (phase === 'turn') { if (gulps < 3 && t > 1 + gulps * .5) { gulps++; SOUND.fx('gulp'); } if (t > 2.500 && t - d <= 2.500) SOUND.fx('clink'); if (t > 2.95) speak(); }
    // His mouth goes while he talks, and stays open as they take off
    const text = words[part] || '', on = phase === 'talk' && (said += d) < text.length * .05; mouth.scale.y = lerp(mouth.scale.y, on ? .35 + .8 * Math.abs(Math.sin(laps * 13)) : going ? 1.2 : wow && phase === 'turn' ? .8 : .1, Math.min(1, d * 16)); if (on && (voice -= d) <= 0) { voice = .12; SOUND.fx(evil() ? 'talk60' : 'talk130'); }
    // She turns to him, and the dog jumps over the empty bag to the front, to see them both
    c.her.rotation.y = 2.3 * (phase === 'turn' ? ease(t, 1.7, 2.3) : 1); H.head.rotation.set(-.06 * wow, 0, .06 * Math.sin(laps * 1.4) * wow); H.eyes.forEach(e => e.scale.set(1 + .25 * wow, 1 + .25 * wow, 1)); if (going) H.arms.forEach(o => o.rotation.x = -1.1 - 1.5 * cheer); const hop = phase === 'turn' ? ease(t, .15, .85) : 1; c.dog.position.lerpVectors(back, V(.02, 1.02, .78), hop); c.dog.position.y += .75 * Math.sin(hop * Math.PI); if (hop && t - d <= .15 && phase === 'turn') SOUND.fx('flap'); sack.scale.y = 1 - .72 * hop; D.head.position.copy(neck); D.head.rotation.y = .5 * Math.sin(laps * 1.1) * near;
    // Evil: red eyes in the dark, the reindeer shake and look back at him, she leans away and the dog ducks
    const shake = Math.sin(laps * 61); U.eyes.forEach((e, i) => { e.material.color.copy(black).lerp(RED, dread); red[i].material.opacity = dread * (.5 + .15 * Math.sin(laps * 9)); if (dread > .01) e.scale.multiplyScalar(1 + .7 * dread); }); ember.intensity = .16 * dread; lamps.forEach(([o, k]) => o.intensity = k * (1 - .78 * dread)); scene.backgroundIntensity = 1 - .7 * dread; if (dread > .01) U.head.rotation.set(-.04 * dread, -.62 * dread, .02 * shake * dread);
    c.team.forEach((r, i) => { const w = Math.sin(laps * 47 + i * 2); r.position.x = stalls[i] + .035 * w * dread; r.rotation.z = .05 * w * dread; r.userData.head.rotation.set(0, (i % 2 ? -2.3 : 2.3) * dread, .12 * w * dread); r.userData.legs.forEach((l, k) => l.rotation.z = .16 * Math.sin(laps * 53 + i + k) * dread); }); c.her.rotation.x = -.1 * dread; c.dog.position.y -= .42 * dread;
    // The paper airplane comes round them while he talks about it, and flies off after
    if (about(/paper airplane/i)) visit += d; else if (visit) { visit += d; away += d; } plane.visible = visit > 0 && away < 1.6; if (plane.visible) { const q = visit * 1.55 - 2.4, r = 1.55 + 5 * away * away, spot = n => V(Math.cos(n) * r * -1, 2.32 + .16 * Math.sin(n * 2) + 2.6 * away * away + 2.5 * (1 - ease(visit, 0, .9)), -.15 + Math.sin(n) * .75); plane.position.copy(spot(q)); plane.lookAt(spot(q + .12)); plane.rotateZ(.35 * Math.sin(q)); rider.rotation.y = .4 * Math.sin(laps * 3); }
    // And off they go, with a twinkle where they went
    if (going) {
      if (u > .5 && u - d <= .5) SOUND.fx('growl'); if (u > 1.25 && u - d <= 1.25) { SOUND.fx('launch'); SOUND.fx('jingle'); } if (u > 3 && u - d <= 3) SOUND.fx('secret');
      if (u > 1.25 && u < 3.1) glitter.boom(c.g.localToWorld(V(0, .3, -1.2)), 5, ['#ffd34d', '#fff3f3', '#ff8fbd'], .8 + 2 * (u - 1.25), .5 + (u - 1.25) * 1.1, 1.5); for (const o of clouds) o.position.z += d * 60 * ease(u, 1.2, 1.700);
      c.g.visible = u < 3.05; star.position.copy(c.g.position); star.scale.setScalar(26 * Math.sin(clamp((u - 2.95) / .75, 0, 1) * Math.PI) + .01); star.material.opacity = u > 2.95 ? 1 : 0; if (u > 3.6) finish();
    }
    glitter.step(d); c.g.updateMatrixWorld();
  } };
};
