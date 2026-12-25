// People from the North Pole who turn up in more than one scene.
//   FOLK.penguin(parent)  the wooden penguin: { pen, hull, head, under, wings, feet, key }. under is his lower beak, key the one in his back
//   FOLK.mrs(parent)      Mrs. Claus: { g, b, h, arms, mouth }. b is her body and h her head
(() => {
const T = THREE, M = MODELS, PI = Math.PI;
window.FOLK = {
  // Turned from one piece of wood, with painted parts, board wings on pegs, and a key in his back
  penguin(p) {
const wood = (color, dark) => new T.MeshStandardMaterial({ roughness: .55, map: M.tex(256, 256, (g, w, h) => { g.fillStyle = color; g.fillRect(0, 0, w, h); g.strokeStyle = dark; g.lineWidth = 3; for (let i = 0; i < 17; i++) { g.globalAlpha = .2 + (i * 7 % 5) * .1; g.beginPath(); for (let y = 0; y <= h; y += 8) g.lineTo(i * 16 + 5 * Math.sin(y * .03 + i * 1.7) + (i % 5 === 2 ? 5 * Math.sin(y * .012) : 0), y); g.stroke(); } }) });
const OAK = wood('#d9a05f', '#8a5528'), INK = wood('#33405e', '#141b30'), CREAM = wood('#fbe7c4', '#c99a5c'), CARROT = wood('#ff9a3d', '#b85a14'), pen = M.group(p), hull = M.group(pen, 0, .1, 0), solid = (p, pts, m) => M.put(p, new T.LatheGeometry(pts.map(q => new T.Vector2(...q)), 28), m, 0, 0, 0);
solid(hull, [[0, 0], [.27, 0], [.33, .1], [.35, .28], [.31, .5], [.22, .64], [0, .66]], INK); const belly = M.ball(hull, .29, CREAM, 0, .3, .13); belly.scale.set(.86, 1.02, .82); const head = M.group(hull, 0, .72, .02); M.ball(head, .24, INK, 0, .06, 0); for (const s of [-1, 1]) { M.ball(head, .125, CREAM, s * .085, .07, .15).scale.z = .75; M.ball(head, .036, '#1c1420', s * .085, .1, .243); M.ball(head, .013, '#ffffff', s * .085 + .012, .115, .272); }
const jaw = M.put(head, new T.ConeGeometry(.07, .17, 4), CARROT, 0, .0, .29); jaw.rotation.x = PI / 2; const under = M.put(head, new T.ConeGeometry(.055, .12, 4), CARROT, 0, -.035, .27); under.rotation.x = PI / 2 + .25; M.put(hull, new T.TorusGeometry(.225, .045, 8, 26), '#d62f72', 0, .63, 0).rotation.x = PI / 2; M.box(hull, .1, .26, .05, '#d62f72', .13, .5, .27, .02).rotation.z = .12;
const wings = [-1, 1].map(s => { const w = M.group(hull, s * .32, .52, 0); M.put(w, M.rounded(.07, .4, .2, .03), OAK, 0, -.17, 0); M.ball(w, .035, '#ffce6b', s * .045, 0, 0); return w; }), feet = [-1, 1].map(s => { const f = M.group(pen, s * .13, .05, .05); M.put(f, M.rounded(.17, .07, .3, .03), CARROT, 0, 0, .04); return f; }), key = M.group(hull, 0, .36, -.36); M.cyl(key, .02, .02, .14, '#ffce6b', 0, 0, 0).rotation.x = PI / 2; for (const s of [-1, 1]) M.put(key, new T.TorusGeometry(.065, .02, 6, 16), '#ffce6b', s * .075, 0, -.08);
  return { pen, hull, head, under, wings, feet, key };
  },
  mrs(p) {
  const g = M.group(p), b = M.group(g), K = '#33232b', RED = '#d9303f', SKIN = '#f8cdb0', WHITE = '#f7f3fb', arms = []; M.cyl(b, .17, .36, .8, RED, 0, .5, 0); M.box(b, .36, .5, .06, '#fff5ee', 0, .42, .25, .03).rotation.x = -.2; M.cyl(b, .22, .24, .06, '#fff5ee', 0, .72, 0);
  for (const s of [-1, 1]) { const a = M.group(b, s * .2, .84, .02); M.cyl(a, .06, .075, .36, RED, 0, -.16, 0); M.cyl(a, .08, .08, .05, '#fff5ee', 0, -.31, 0); M.ball(a, .075, SKIN, 0, -.37, 0); arms.push(a); }
  const h = M.group(b, 0, 1.12, 0); M.ball(h, .27, SKIN, 0, 0, 0).scale.y = .95; for (const s of [-1, 1]) { M.ball(h, .034, K, s * .095, .01, .25).scale.y = 1.25; M.ball(h, .045, '#ff7fa2', s * .16, -.07, .205).scale.z = .4; const brow = M.box(h, .09, .02, .02, WHITE, s * .1, .115, .255, .006); brow.rotation.z = -s * .45; }
  M.ball(h, .036, '#f0a08c', 0, -.03, .27); const mouth = M.ball(h, .05, '#8a2438', 0, -.125, .235); mouth.scale.z = .4; M.ball(h, .285, WHITE, 0, .06, -.07).scale.set(1.04, .95, .9); M.ball(h, .14, WHITE, 0, .35, -.06); for (const s of [-1, 0, 1]) M.ball(h, .1, WHITE, s * .13, .2 + (s ? 0 : .03), .13);
  for (const s of [-1, 1]) { M.put(h, new T.TorusGeometry(.075, .011, 8, 24), '#ffce6b', s * .095, .01, .275); M.ball(h, .06, '#2f8a55', .16 + s * .06, .34, .05).scale.set(1.2, .5, .5); } M.ball(h, .035, RED, .16, .35, .08); return { g, b, h, arms, mouth };
  }
};
})();
