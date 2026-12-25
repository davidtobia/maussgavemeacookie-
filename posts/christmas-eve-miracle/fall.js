// The ball on the shelf, if she hasn't thrown it by eleven: it rattles, rolls off and lands on the floor near her.
//   FALL({ scene, S, hero, ball, act, retry }) -> { on, down, start(), finish(), step(d, still) }
//   act is the action for picking it up, which moves along with it. She stops and looks for as long as it is on
window.FALL = ({ scene, S, hero, ball, act, retry }) => {
const T = THREE, V = (x, y, z) => new T.Vector3(x, y, z), clamp = T.MathUtils.clamp, ease = T.MathUtils.smoothstep, PI = Math.PI;
const SHAKE = 2.7, EDGE = V(1.74, 2.08, -3.04), LAND = V(1.5, .13, -2.12), REST = V(1.15, .13, -1.2), OVER = 6.1, HOPS = [[.62, .42], [.42, .17], [.28, .06]]; // how long each bounce takes, and how high it goes
let t = -1, down = false, from, heard = 0, lazy = 0;
const wait = SHAKE + .35 + .62, rolled = wait + HOPS.reduce((a, h) => a + h[0], 0);
// Rocking from side to side, a little harder each time
const rock = (u, n) => { const i = Math.floor(u), k = u - i; return i < 0 || i >= n ? 0 : Math.sin(k * PI * 4) * (1 - k) * (.35 + .2 * i); };
const beat = (n, at, name) => { if (heard === n && t >= at) { heard++; SOUND.fx(name); return true; } };
function place() {
  const s = 1 + .3 * ease(t, SHAKE, wait); ball.scale.setScalar(s); ball.rotation.set(0, .6, 0);
  if (t < SHAKE) { const r = rock(t / .9, 3); ball.position.copy(from).add(V(r * .035, Math.abs(r) * .05, .02 * r)); ball.rotation.z = -r; return; }
  if (t < SHAKE + .35) { const k = (t - SHAKE) / .35; ball.position.lerpVectors(from, EDGE, k * k); ball.rotation.x = k * k * 2.4; return; }
  if (t < wait) { const k = (t - SHAKE - .35) / .62; ball.position.set(EDGE.x + (LAND.x - EDGE.x) * k, EDGE.y + (LAND.y - EDGE.y) * k * k, EDGE.z + (LAND.z - EDGE.z) * k); ball.rotation.x = 2.4 + k * 5; return; }
  let u = t - wait, up = 0; for (const [long, high] of HOPS) { if (u < long) { const k = u / long; up = 4 * high * k * (1 - k); break; } u -= long; }
  const k = clamp((t - wait) / (rolled - wait + .5), 0, 1), e = 1 - (1 - k) ** 2; ball.position.lerpVectors(LAND, REST, e); ball.position.y = LAND.y + up; ball.rotation.x = (1 - e) * -11; ball.rotation.z = rock((t - rolled - .5) / .9, 1);
}
function finish() { // on the floor, whatever happened
  if (t < 0 || t >= OVER) return; t = OVER; down = true; ball.position.copy(REST); ball.rotation.set(0, .6, 0); ball.scale.setScalar(1.3); act.at.splice(0, 2, REST.x, REST.z + .42); act.mark.splice(0, 3, REST.x, .5, REST.z); act.m.position.set(...act.mark); S.shot = null; retry();
}
return { get on() { return t >= 0 && t < OVER; }, get down() { return down; }, finish,
  start() { scene.attach(ball); from = ball.position.clone(); t = heard = 0; S.shot = { eye: [1.75, 1.95, -3.1], view: [.1, .22, 1.1], wide: 1.6 }; },
  step(d, still) {
    if (t < 0) return; if (t >= OVER) { if (!ball.visible) return; lazy = (lazy + d) % 3.4; ball.rotation.z = still ? 0 : rock(lazy / .9, 1); return; }
    t += d; place(); for (let i = 0; i < 3; i++) beat(i, i * .9 + .05, 'click'); beat(3, SHAKE + .3, 'whoosh'); if (t > SHAKE + .3) S.shot = t < wait + .5 ? { eye: [1.45, .95, -2.2], view: [-.1, .4, 1.1], wide: 2.7 } : { eye: [1.2, .3, -1.25], view: [-.1, .5, 1.1], wide: 1.9 };
    if (beat(4, wait, 'thud')) S.shake = .35; beat(5, wait + HOPS[0][0], 'thud'); beat(6, wait + HOPS[0][0] + HOPS[1][0], 'click'); beat(7, rolled + .55, 'click');
    const to = Math.atan2(ball.position.x - hero.position.x, ball.position.z - hero.position.z) - hero.rotation.y; hero.rotation.y += Math.atan2(Math.sin(to), Math.cos(to)) * Math.min(1, d * 9); // she turns round, and jumps when it lands
    const jump = clamp((t - wait - .05) / .4, 0, 1); hero.userData.body.position.y = still ? 0 : Math.sin(jump * PI) * .22; if (t >= OVER) { t = OVER - 1e-3; finish(); }
  }
};
};
