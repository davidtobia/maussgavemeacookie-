// The gun, the bazooka, and how the dog wears them.
//   ARMS.pistol(parent)   a black handgun standing on its grip, about .9 tall, barrel along +x
//   ARMS.bazooka(parent)  its tube runs along x through the middle, muzzle at +x
//   ARMS.rifle(parent)    an AK-47 for the nutcracker, about 1.5 long, barrel along +x
//   ARMS.dress(dog)       gives a dog a holster and a strap, hidden until dog.userData.kit says otherwise
(() => {
const T = THREE, M = MODELS, PI = Math.PI, V = (x, y, z) => new T.Vector3(x, y, z);
const side = (p, pts, depth, m, hole) => { const s = new T.Shape(pts.map(q => new T.Vector2(...q))); if (hole) s.holes.push(new T.Path(hole.map(q => new T.Vector2(...q)))); const o = M.put(p, new T.ExtrudeGeometry(s, { depth: depth - .016, bevelEnabled: true, bevelSize: .008, bevelThickness: .008, bevelSegments: 2 }), m, 0, 0, -depth / 2 + .008); return o; };
const along = (p, a, b, len, m, x, y = 0, z = 0) => { const o = M.cyl(p, a, b, len, m, x, y, z); o.rotation.z = -PI / 2; return o; }; // a is the +x end
let stipple;
function pistol(p) {
  const g = M.group(p), a = M.group(g), STEEL = M.mat('#31343c', .28), FRAME = M.mat('#15161a', .7), GAP = '#08080a', WORN = '#3d4048'; a.scale.setScalar(1.2);
  stipple ||= new T.MeshStandardMaterial({ roughness: .95, map: M.tex(32, 32, c => { c.fillStyle = '#1b1c21'; c.fillRect(0, 0, 32, 32); c.fillStyle = '#2b2d34'; for (const [x, y] of [[8, 8], [24, 24]]) { c.beginPath(); c.arc(x, y, 5, 0, 7); c.fill(); } }, [32, 32]) });
  side(a, [[-.5, .525], [.5, .525], [.5, .69], [.475, .73], [-.47, .73], [-.5, .7]], .15, STEEL); // the slide
  for (let i = 0; i < 6; i++) M.box(a, .011, .15, .153, GAP, -.465 + i * .027, .625, 0, .002); for (let i = 0; i < 4; i++) M.box(a, .011, .11, .153, GAP, .34 + i * .027, .61, 0, .002);
  M.box(a, .17, .075, .152, WORN, -.02, .698, .004, .006); M.box(a, .16, .02, .154, GAP, -.02, .657, .004, .003);
  along(a, .04, .04, .03, WORN, .502, .645); along(a, .026, .026, .034, GAP, .503, .645); along(a, .018, .018, .03, GAP, .503, .56);
  M.box(a, .035, .034, .026, GAP, .455, .748, 0, .004); for (const z of [-.036, .036]) M.box(a, .035, .036, .034, GAP, -.44, .748, z, .004);
  side(a, [[-.5, .44], [.46, .44], [.47, .46], [.47, .53], [-.52, .53], [-.55, .5]], .125, FRAME); for (const x of [.27, .33, .39]) M.box(a, .02, .024, .128, GAP, x, .445, 0, .003);
  side(a, [[-.51, .46], [-.13, .46], [-.15, .36], [-.2, .2], [-.225, .03], [-.52, .03], [-.515, .16], [-.465, .34]], .13, FRAME); side(a, [[-.455, .37], [-.18, .37], [-.225, .2], [-.25, .07], [-.49, .07], [-.485, .17], [-.44, .33]], .142, stipple);
  side(a, [[-.545, .01], [-.2, .01], [-.21, .045], [-.53, .045]], .15, FRAME);
  side(a, [[-.18, .47], [.17, .47], [.16, .3], [.1, .245], [-.18, .245]], .05, FRAME, [[-.15, .455], [.135, .455], [.127, .312], [.085, .277], [-.165, .277]]);
  side(a, [[-.06, .45], [-.025, .45], [-.03, .37], [.0, .3], [-.03, .295], [-.065, .37]], .03, GAP);
  M.box(a, .12, .018, .152, WORN, -.12, .508, 0, .005); M.box(a, .035, .02, .14, WORN, .06, .49, 0, .005); along(a, .012, .012, .01, WORN, -.3, .49).rotation.set(PI / 2, 0, 0);
  g.userData.tip = V(.62, .775, 0); return g;
}
function bazooka(p) {
  const g = M.group(p), OLIVE = M.mat('#5b683a', .62), DEEP = M.mat('#414b2a', .7), GAP = '#14160f', BAND = '#e5b92f', GRIP = '#2a2620';
  along(g, .105, .105, 1.46, OLIVE, 0); along(g, .13, .13, .07, DEEP, .71); for (const x of [.32, -.42]) along(g, .119, .119, .05, DEEP, x); for (const x of [.5, .57]) along(g, .1075, .1075, .028, BAND, x);
  along(g, .105, .19, .2, DEEP, -.8); along(g, .172, .172, .012, GAP, -.902); along(g, .112, .112, .012, GAP, .748);
  const grip = M.box(g, .075, .22, .06, GRIP, .04, -.2, 0, .02); grip.rotation.z = -.25; M.put(g, new T.TorusGeometry(.045, .01, 6, 18), GAP, .12, -.13, 0); const fore = M.box(g, .06, .19, .06, GRIP, .42, -.185, 0, .02); fore.rotation.z = .1; M.box(g, .32, .05, .17, '#6d4526', -.22, -.118, 0, .02);
  M.box(g, .03, .13, .03, DEEP, .2, .15, 0, .006); M.put(g, new T.TorusGeometry(.055, .011, 8, 22), GAP, .2, .245, 0).rotation.y = PI / 2; M.box(g, .02, .09, .02, GAP, .64, .165, 0, .004);
  const rocket = M.group(g, .76); along(rocket, .078, .096, .1, DEEP, .03); along(rocket, .03, .078, .13, '#8a2f22', .14); M.ball(rocket, .03, '#e5b92f', .205, 0, 0); Object.assign(g.userData, { rocket, tip: V(.95, 0, 0) }); return g;
}
function rifle(p) {
  const g = M.group(p), STEEL = M.mat('#33363e', .35), DARK = M.mat('#1a1b20', .6), WOOD = M.mat('#a8572a', .55);
  M.box(g, .46, .15, .1, STEEL, 0, 0, 0, .02); along(g, .052, .052, .4, STEEL, .01, .075); M.box(g, .12, .022, .012, '#0a0a0c', .05, .045, .052, .003); along(g, .012, .012, .05, DARK, .08, .05, .07).rotation.set(PI / 2, 0, 0);
  M.box(g, .3, .105, .105, WOOD, .36, -.005, 0, .03); along(g, .036, .036, .28, WOOD, .36, .08); along(g, .021, .021, .5, DARK, .66, .01); along(g, .032, .026, .08, DARK, .91, .01); M.box(g, .03, .13, .02, DARK, .8, .08, 0, .006); M.box(g, .05, .05, .04, DARK, .2, .13, 0, .008);
  side(g, [[-.22, .05], [-.7, -.02], [-.72, -.2], [-.64, -.21], [-.22, -.075]], .08, WOOD); const grip = M.box(g, .075, .2, .07, WOOD, -.17, -.16, 0, .025); grip.rotation.z = -.35; M.put(g, new T.TorusGeometry(.05, .009, 6, 18), DARK, -.05, -.1, 0);
  for (let i = 0; i < 5; i++) { const m = M.box(g, .105, .085, .062, DARK, .09 + i * i * .009, -.1 - i * .068, 0, .012); m.rotation.z = i * .11; } return g; // the curved magazine
}
// A gun hanging from its grip or its slide: barrel is where it points, up is where its top faces
const aimed = (p, build, size, at, barrel, up, mid) => { const o = M.group(p, ...at), inner = M.group(o); build(inner); inner.position.set(-mid[0], -mid[1], 0); o.scale.setScalar(size); const x = V(...barrel).normalize(), z = x.clone().cross(V(...up)).normalize(), y = z.clone().cross(x); o.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(x, y, z)); return o; };
const GRIP = [-.4, .3], SLIDE = [0, .75], LEATHER = '#7c4a29', STITCH = '#c98f55';
function dress(dog) {
  const D = dog.userData; if (D.kit) return D.kit;
  const belt = M.group(dog), ring = (p, z, rx, ry, m, w = .024) => { const o = M.put(p, new T.TorusGeometry(1, w / .33, 8, 48), m, 0, .235, z); o.scale.set(rx, ry, .9 * .33 * 2.6); return o; }; ring(belt, .1, .345, .315, LEATHER); M.box(belt, .06, .075, .03, '#e2b84a', 0, .55, .1, .01).rotation.x = -PI / 2;
  const pouch = M.group(belt, .375, .2, .1); M.box(pouch, .085, .25, .15, LEATHER, 0, 0, 0, .03); M.box(pouch, .092, .03, .155, STITCH, 0, .1, 0, .01); M.ball(pouch, .016, '#e2b84a', .046, .1, 0);
  const gun = aimed(belt, pistol, .33, [.375, .25, .1], [0, -1, 0], [0, 0, 1], SLIDE);
  const strap = M.group(dog); ring(strap, -.27, .37, .3, LEATHER, .02); const zook = aimed(strap, bazooka, .6, [0, .72, -.36], [0, 1, -.75], [0, .75, 1], [0, 0]);
  belt.visible = strap.visible = false; return D.kit = { belt, gun, strap, zook };
}
// Puts on whatever he has been given: has = { gun, bazooka }
function wear(dog, has) { if (!has || !(has.gun || has.bazooka)) return; const k = dress(dog); k.belt.visible = !!has.gun; k.strap.visible = !!has.bazooka; }
window.ARMS = { pistol, bazooka, rifle, aimed, dress, wear, GRIP, SLIDE };
})();
