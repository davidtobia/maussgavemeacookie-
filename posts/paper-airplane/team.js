// The picture on her phone: a three on three basketball team, sitting for its team photo in the gym. A dog, a panda and a turtle, in headbands.
//   TEAM(w, h)   returns a canvas
window.TEAM = (w, h) => {
const T = THREE, M = MODELS, { group, put, box, cyl, ball, tex } = M, PI = Math.PI, TAU = PI * 2, RED = '#e2412f', CREAM = '#fff4e4', NAVY = '#27305e', set = new T.Scene(), eye = new T.PerspectiveCamera(27, w / h, .1, 60), lathe = (g, pts, m, x, y, z) => put(g, new T.LatheGeometry(pts.map(p => new T.Vector2(...p)), 40), m, x, y, z);
set.background = new T.Color('#33406f'); set.add(new T.HemisphereLight('#fff3e0', '#8a6a58', 1.25)); const key = new T.DirectionalLight('#fff1dc', 2.1); key.position.set(-2.2, 4.2, 5); key.castShadow = true; key.shadow.mapSize.set(1024, 1024); Object.assign(key.shadow.camera, { left: -3, right: 3, top: 4, bottom: -2, far: 14 }); key.shadow.normalBias = .02; key.shadow.radius = 5; set.add(key);

// The gym: boards, a painted key, padded wall and a hoop
const boards = tex(512, 512, (g, a) => { g.fillStyle = '#d99a58'; g.fillRect(0, 0, a, a); for (let x = 0; x < 16; x++) for (let y = 0; y < 3; y++) { g.fillStyle = ['#e0a462', '#d3924f', '#dca05e', '#cd8b49'][(x * 3 + y * 5) % 4]; g.fillRect(x * 32 + 1, y * 171 + x % 3 * 57 - 57, 30, 169); } }, [3, 3]);
const floor = put(set, new T.PlaneGeometry(12, 12), new T.MeshStandardMaterial({ map: boards, roughness: .5 }), 0, 0, 0); floor.rotation.x = -PI / 2; const paint = (geo, c, z) => { const o = put(set, geo, c, 0, .004, z); o.rotation.x = -PI / 2; o.castShadow = false; }; paint(new T.RingGeometry(1.36, 1.43, 60), CREAM, 0); paint(new T.CircleGeometry(1.36, 60), NAVY, 0);
box(set, 12, 1.5, .16, NAVY, 0, .75, -2.4, .05); for (let i = -6; i <= 6; i++) box(set, .03, 1.5, .02, '#1d2449', i * .78, .75, -2.31, .008); box(set, 12, .12, .2, CREAM, 0, 1.55, -2.4, .04); box(set, 12, 5, .1, '#5f86d6', 0, 4.1, -2.5, .03);

// Everyone wears the same kit
const band = (p, r, y, z, tilt = 0) => { const g = group(p, 0, y, z); g.rotation.x = tilt; lathe(g, [[r * .97, -.045], [r * 1.035, -.038], [r * 1.05, 0], [r * 1.035, .038], [r * .97, .045]], RED, 0, 0, 0); lathe(g, [[r * 1.045, -.012], [r * 1.062, 0], [r * 1.045, .012]], CREAM, 0, 0, 0); return g; };
const digit = n => tex(128, 128, g => { g.fillStyle = CREAM; g.font = '600 118px Fredoka, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.clearRect(0, 0, 128, 128); g.fillText(n, 64, 70); });
function player(x, z, ry, { fur, limbs = fur, n, big = 1 }) {
  const g = group(set, x, 0, z, ry); g.scale.setScalar(big); const L = typeof limbs === 'string' ? M.mat(limbs, .9) : limbs;
  for (const s of [-1, 1]) { cyl(g, .085, .09, .2, L, s * .135, .19, 0); const shoe = ball(g, .1, CREAM, s * .145, .065, .045); shoe.scale.set(.95, .66, 1.5); box(g, .19, .035, .3, RED, s * .145, .02, .045, .016); cyl(g, .092, .092, .05, CREAM, s * .135, .15, 0); const leg = cyl(g, .135, .165, .22, RED, s * .125, .345, 0); leg.rotation.z = s * .08; box(g, .02, .19, .1, CREAM, s * .278, .34, 0, .008).rotation.z = s * .14; }
  lathe(g, [[0, .4], [.25, .4], [.285, .48], [.29, .6], [.265, .72], [.215, .82], [.13, .87], [0, .88]], RED, 0, 0, 0); lathe(g, [[.27, .425], [.283, .425], [.29, .455], [.27, .455]], CREAM, 0, 0, 0); // the jersey, then its collar
  const neck = put(g, new T.TorusGeometry(.135, .022, 10, 36), CREAM, 0, .862, .012); neck.rotation.x = PI / 2 + .1; const num = put(g, new T.CylinderGeometry(.293, .293, .24, 24, 1, true, -.5, 1), new T.MeshStandardMaterial({ map: digit(n), transparent: true, roughness: .9 }), 0, .615, .004); num.castShadow = false;
  const arms = [-1, 1].map(s => { put(g, new T.TorusGeometry(.098, .018, 8, 28), CREAM, s * .225, .755, 0).rotation.set(0, PI / 2 - s * .25, 0); const a = group(g, s * .245, .755, 0), f = group(a, 0, -.2, 0); put(a, new T.CapsuleGeometry(.075, .15, 6, 16), L, 0, -.1, 0); put(f, new T.CapsuleGeometry(.07, .13, 6, 16), L, 0, -.09, 0); cyl(f, .079, .079, .06, CREAM, 0, -.11, 0); ball(f, .088, L, 0, -.215, 0); return { a, f, s }; });
  const o = { g, arms, L, head: group(g, 0, 1.06, .02), arm(i, x, y, z, bend) { const { a, f, s } = arms[i]; a.rotation.set(x, y * s, z * s); f.rotation.x = -bend; } }; return o;
}
const eyes = (h, x, y, z, r, k = 1) => { for (const s of [-1, 1]) { const e = group(h, s * x, y, z); ball(e, r, '#1c1420', 0, 0, 0).scale.z = .6; ball(e, r * .32, '#ffffff', r * .3, r * .34, r * .5); } };

// The panda, at the back, with their arms folded
const P = player(.02, -.5, 0, { fur: '#2b2530', n: '3', big: 1.5 }); { const h = P.head, W = M.mat('#fffaf3', .95), K = P.L; const c = ball(h, .34, W, 0, .1, 0); c.scale.set(1.1, .94, .95); for (const s of [-1, 1]) { ball(h, .115, K, s * .27, .37, -.04).scale.z = .65; const p = ball(h, .098, K, s * .145, .085, .262); p.scale.set(.86, 1.12, .5); p.rotation.set(-.1, s * .35, s * .5); const ch = ball(h, .1, W, s * .075, -.045, .27); ch.scale.set(1.05, .8, .8); }
  eyes(h, .135, .1, .315, .042); ball(h, .042, '#1c1420', 0, .02, .345).scale.set(1.4, .85, .7); for (const s of [-1, 1]) { const b = box(h, .13, .03, .03, K, s * .15, .205, .3, .012); b.rotation.set(-.2, s * .3, s * .32); } band(h, .352, .27, 0, -.16).scale.set(.98, 1, .87); P.arm(0, -.95, -.15, -.1, 1.25); P.arm(1, -.8, -.15, -.1, 1.35); P.arms[0].f.rotation.z = 1.0; P.arms[1].f.rotation.z = -1.0; }

// The dog, with the ball
const D = player(-.62, .3, .14, { fur: '#fffaf1', n: '1', big: 1.08 }); { const dog = M.dog(set, 0, 0, 0), h = dog.userData.head; set.remove(dog); D.g.add(h); h.position.set(0, 1.05, .04); h.rotation.set(0, 0, 0); h.scale.setScalar(1.12); band(h, .262, .135, 0, -.2);
  const b = group(D.g, -.36, .5, .16), O = M.mat('#e8782e', .8); ball(b, .2, O, 0, 0, 0); for (const r of [[0, 0, 0], [PI / 2, 0, 0], [0, PI / 2, 0]]) { put(b, new T.TorusGeometry(.2, .0065, 6, 50), '#3a2028', 0, 0, 0).rotation.set(...r); } b.rotation.set(.3, .5, .2); D.arm(0, -.25, 0, .82, .75); D.arm(1, .25, 0, .62, 1.9); D.arms[1].f.rotation.set(.1, 0, -1.65); }

// The turtle, hand on hip
const G = '#7dbb5e', R = player(.62, .32, -.14, { fur: G, n: '2', big: 1.02 }); { const g = R.g, h = R.head, S = M.mat('#6f8f3c', .8), RIM = M.mat('#e9cf8e', .85); const shell = ball(g, .4, S, 0, .63, -.16); shell.scale.set(1.02, 1.12, .62); const rim = put(g, new T.TorusGeometry(.4, .045, 12, 50), RIM, 0, .63, -.11); rim.scale.set(1.02, 1.12, 1); cyl(g, .09, .11, .2, G, 0, .9, 0); h.position.y = 1.14; const c = ball(h, .29, G, 0, .06, 0); c.scale.set(1.08, .98, .96); const m = ball(h, .19, '#98cf78', 0, -.045, .15); m.scale.set(1.25, .72, .85);
  for (const s of [-1, 1]) { const w = ball(h, .085, '#ffffff', s * .115, .1, .225); w.scale.set(.95, 1.1, .6); const lid = put(h, new T.SphereGeometry(.092, 22, 12, 0, TAU, 0, PI / 2), '#69a54c', s * .115, .112, .224); lid.scale.set(.97, 1, .66); lid.rotation.x = .28; ball(h, .011, '#3f6b30', s * .03, -.01, .312); ball(h, .045, '#f3a08a', s * .2, -.03, .2).scale.z = .4; } eyes(h, .108, .09, .268, .04); const smile = put(h, new T.TorusGeometry(.085, .009, 8, 24, PI * .8), '#3f6b30', .01, -.03, .312); smile.rotation.set(.15, 0, -PI * .9 + .12); band(h, .298, .2, 0, -.14).scale.set(.98, 1, .92); R.arm(1, .1, 0, .95, 0); R.arms[1].f.rotation.set(-.35, 0, -1.75); R.arm(0, .25, 0, .62, 1.9); R.arms[0].f.rotation.set(.1, 0, 1.65); }

eye.position.set(-.04, 1.35, 8.7); eye.lookAt(-.04, 1.06, 0); const c = GAME.snap(set, eye, w, h); set.traverse(o => { if (o.geometry) o.geometry.dispose(); }); return c;
};
