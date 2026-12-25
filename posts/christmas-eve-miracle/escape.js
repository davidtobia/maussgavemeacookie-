// How the nutcracker leaves the apartment for good: twirling, once she has set him free, or armed, once three nuts in a row have given him a purpose.
//   ESCAPE({ scene, S, nut, hero, dog, kit, say })  returns { free(), purpose() }
// kit is what GIVE uses for its little films. S.nutGone says which way he went. His words are WORDS.nutAway.
window.ESCAPE = ({ scene, S, nut, hero, dog, kit, say }) => {
const T = THREE, M = MODELS, V = (x, y, z) => new T.Vector3(x, y, z), PI = Math.PI, clamp = T.MathUtils.clamp, ease = (u, a = 0, b = 1) => T.MathUtils.smoothstep(u, a, b), R = () => Math.random() - .5;
const { play, finish, arc, face, tall, spray, puff, open, PARTY } = kit, U = nut.userData, HOLE = V(1.35, 1.95, -3.2), BELOW = V(1.2, -5.5, -10), at = V(0, 0, 0); let legs = null, mood = null, rifle = null, t = 0, beat = 0;
// He steps off his stand, which stays where it is. His legs swing from the hip from now on
function ready() {
  const [base, ...rest] = nut.children, of = [rest.slice(0, 2), rest.slice(3, 5)]; legs = of.map(([leg, boot], i) => { const g = M.group(nut, (i ? 1 : -1) * .085, .43, 0); g.attach(leg); g.attach(boot); return g; }); scene.attach(base); mood = NUT.faces(nut); nut.rotation.order = 'YXZ'; t = beat = 0;
}
const limbs = (z, x = 0) => U.arms.forEach((a, i) => { a.rotation.z = (i ? 1 : -1) * z; a.rotation.x = x; }), stride = (k, to = .9) => legs.forEach((l, i) => l.rotation.x = (i ? 1 : -1) * k * to);
const watch = d => { face(hero, nut.position, d, 7); if (!S.follow) S.wag = Math.max(S.wag, .3); };
const near = (wide, view = [-.62, .3, 1]) => { S.shot = { eye: [nut.position.x, nut.position.y + .85, nut.position.z], view, wide }; }, room = () => { const p = nut.position; S.shot = { eye: [p.x * .5 + .1, .75, p.z * .5], view: [.5, .62, 1.1], wide: tall() ? 4.4 : 7.4 }; };
// Headfirst through the window and down
const START = V(1.35, 0, -2.2), dive = (long, spin, trail) => [
  [.62, (u, d, first) => { if (first) { SOUND.fx('whoosh'); S.shot = { eye: [1.35, 1.6, -2.9], view: [.32, .42, 1], wide: tall() ? 3.4 : 4.6 }; } arc(nut, START, HOLE, u, .3); nut.rotation.set(1.45 * ease(u, .1, .8), PI, spin * u); stride(1, .5); watch(d); trail(d); }],
  [long, (u, d) => { arc(nut, HOLE, BELOW, u, 1.5); nut.rotation.set(1.45 + u * 1.2, PI, spin * (1 + u * 2)); watch(d); if (u < .4) trail(d); else if (S.voice === 'nut') S.think = Math.min(S.think, .01); }]];
const gone = how => { nut.visible = false; S.nutGone = how; open(false); }, end = () => finish('nutcracker');

function free() {
  ready(); const was = SOUND.playing, W = [[.55, -1.5], [-.1, -.75], [-.8, .3], [-1.3, 1.35], [-.75, 2.4], [.35, 2.65], [1.2, 2.1], [1.08, .7], [1.28, -.6], [1.35, -2.2]].map(([x, z]) => V(x, 0, z)), path = new T.CatmullRomCurve3(W, false, 'centripetal'), from = nut.position.clone(); let sparkle = 0;
  const trail = d => { if ((sparkle -= d) <= 0) { sparkle = .09; spray(at.copy(nut.position).setY(nut.position.y + .7 + R() * .8), 3, PARTY, { speed: .7, up: .7, size: .5, life: 1.1, fall: 1.6 }); } };
  mood('smile'); SOUND.play('ballet');
  play([[.9, (u, d, first) => { near(tall() ? 2 : 3.6); limbs(.5 + 2 * ease(u)); watch(d); }],
    [.5, (u, d, first) => { if (first) SOUND.fx('pop'); arc(nut, from, W[0], u, .4); limbs(2.6); near(tall() ? 2.6 : 4); watch(d); }],
    [8, (u, d, first) => { // round the whole room, turning all the way, with a leap at every second step
      const k = u < .08 ? u * u / .16 : u - .04, p = path.getPointAt(clamp(k / .96, 0, 1)), hop = Math.abs(Math.sin(u * PI * 11)), big = Math.floor(u * 11) % 2; nut.position.copy(p); nut.position.y = hop * (big ? .55 : .16); nut.rotation.y += d * (big ? 7 : 11); nut.rotation.z = .08 * Math.sin(u * 60);
      limbs(big ? 1.5 + hop * .5 : 2.75, .2 * Math.sin(u * 40)); if (big) stride(hop, 1.25); else { legs[0].rotation.x = 0; legs[1].rotation.x = -.95 * hop; } if (Math.floor(u * 11) !== beat) { beat = Math.floor(u * 11); SOUND.fx(beat % 4 === 3 ? 'jingle' : 'swipe'); } room(); watch(d); trail(d); }],
    [1.25, (u, d, first) => { // one deep bow for the two of them
      if (first) { open(true); SOUND.fx('creak'); } nut.position.copy(START); nut.rotation.z = 0; const want = Math.atan2(.35, 1); nut.rotation.y += Math.atan2(Math.sin(want - nut.rotation.y), Math.cos(want - nut.rotation.y)) * Math.min(1, d * 12); nut.rotation.x = .75 * Math.sin(PI * ease(u, .2, .95)); limbs(1.3 + .4 * Math.sin(PI * u)); stride(.25 * Math.sin(PI * u)); near(tall() ? 2.4 : 4, [.02, .6, 1]); watch(d); }],
    ...dive(1.1, 6.3, trail), [1.1, (u, d, first) => { if (first) { gone('free'); SOUND.fx('jingle'); } }]], () => { if (was && was !== 'ballet') SOUND.play(was); end(); });
}
function purpose() {
  ready(); const from = nut.position.clone(), text = (WORDS.nutAway || [])[0] || '', W = [[.55, -1.45], [.15, -.75], [.45, -.2], [1.05, -.35], [1.4, -1.1], [1.35, -2.2]].map(([x, z]) => V(x, 0, z)), path = new T.CatmullRomCurve3(W, false, 'centripetal'); let voice = 0;
  // Screaming: his jaw flies open and it never lets up
  const scream = d => { t += d; U.jaw.position.y = -.1 - .05 * Math.abs(Math.sin(t * 21)); if ((voice -= d) <= 0) { voice = .12; SOUND.fx('talk' + (170 + 50 * Math.random() | 0)); } }, hold = () => { U.arms.forEach((a, i) => { a.rotation.x = -1.25; a.rotation.z = (i ? 1 : -1) * -.35; }); };
  mood('mean'); play([[.8, (u, d) => { near(tall() ? 1.9 : 3.4); U.arms[1].rotation.x = 1.5 * ease(u); watch(d); }],
    [.95, (u, d, first) => { // out from behind his back
      if (first) { rifle = M.group(nut, 0, .6, .24); ARMS.rifle(rifle); rifle.scale.setScalar(.01); SOUND.fx('whoosh'); } const k = ease(u, 0, .35); rifle.scale.setScalar(.62 * k); rifle.rotation.set(0, (1 - k) * 5, .55); hold(); if (u > .5 && !beat) { beat = 1; SOUND.fx('clank'); SOUND.fx('click'); S.shake = .25; } rifle.position.z = .24 + (u > .5 && u < .62 ? .03 : 0); watch(d); }],
    [2.3, (u, d, first) => { if (first) { say(text, 'nut', () => nut.position.clone().setY(nut.position.y + 1.55)); S.think = 6.2; S.shake = .5; } scream(d); hold(); rifle.rotation.z = .55 + .06 * Math.sin(t * 38); nut.rotation.z = .03 * Math.sin(t * 33); near(tall() ? 2.5 : 4); watch(d); }],
    [.3, (u, d) => { arc(nut, from, W[0], u, .35); scream(d); watch(d); }],
    [1.7, (u, d, first) => { if (first) { open(true); SOUND.fx('creak'); } const k = u * u * .55 + u * .45, p = path.getPointAt(k), q = path.getPointAt(Math.min(1, k + .02)); if (u < .98) nut.rotation.y = Math.atan2(q.x - p.x, q.z - p.z); nut.position.copy(p); nut.position.y = .1 * Math.abs(Math.sin(u * 26)); nut.rotation.x = .22; nut.rotation.z = 0; stride(Math.sin(u * 26), 1); if (Math.floor(u * 26 / PI) !== beat) { beat = Math.floor(u * 26 / PI); SOUND.fx('click'); } scream(d); S.shot = { eye: [.9, .9, -1.4], view: [.45, .5, 1.1], wide: tall() ? 3.6 : 5.6 }; watch(d); }],
    ...dive(1.1, 0, d => { scream(d); if (Math.random() < .3) puff(at.copy(nut.position), V(R() * .3, .2, R() * .3), .3); }), [1.3, (u, d, first) => { if (first) gone('purpose'); if (u > .3 && beat !== -1) { beat = -1; SOUND.fx('thud'); SOUND.fx('clank'); S.shake = .3; } }]], end);
}
return { free, purpose };
};
