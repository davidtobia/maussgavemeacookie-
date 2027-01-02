/* Gray test: one high camera that follows, never turns and never cuts. A room, a yard, a road with a corner, a person, a car.
   x is right, z is toward the camera, y is up, in meters. Nothing is saved. */
(() => {
  const T = THREE, $ = id => document.getElementById(id), canvas = $('view'), say = $('say'), hint = $('hint');
  const clamp = (n, a, b) => Math.max(a, Math.min(b, n)), lerp = (a, b, t) => a + (b - a) * t, damp = (a, b, k, dt) => lerp(a, b, 1 - Math.exp(-k * dt));
  const turnTo = (a, b) => { const d = (b - a) % (Math.PI * 2); return d > Math.PI ? d - Math.PI * 2 : d < -Math.PI ? d + Math.PI * 2 : d; };
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

  const gl = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  let sharp = Math.min(2, devicePixelRatio || 1);
  gl.shadowMap.enabled = true; gl.shadowMap.type = T.PCFSoftShadowMap;
  const scene = new T.Scene(); scene.background = new T.Color('#b9b9b9'); scene.fog = new T.Fog('#b9b9b9', 70, 150);
  const cam = new T.PerspectiveCamera(38, 1, .5, 220);
  scene.add(new T.HemisphereLight('#ffffff', '#8a8a8a', 1.5));
  const sun = new T.DirectionalLight('#ffffff', 2.2); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -.0006; sun.shadow.normalBias = .03; sun.shadow.radius = 3; scene.add(sun, sun.target);

  /* ---------- shapes ---------- */
  const mats = {}, gray = n => mats[n] ||= new T.MeshLambertMaterial({ color: new T.Color(`rgb(${n},${n},${n})`) });
  const own = n => new T.MeshLambertMaterial({ color: new T.Color(`rgb(${n},${n},${n})`) });
  const clearable = n => { const m = own(n); m.transparent = true; return m; };
  const put = (parent, geo, mat, x = 0, y = 0, z = 0, shade = true) => { const m = new T.Mesh(geo, typeof mat === 'number' ? gray(mat) : mat); m.position.set(x, y, z); m.castShadow = shade; m.receiveShadow = true; parent.add(m); return m; };
  const group = (parent, x = 0, y = 0, z = 0) => { const g = new T.Group(); g.position.set(x, y, z); parent.add(g); return g; };
  // A box with soft edges, standing on y = 0.
  function soft(w, h, d, r = .06) {
    r = Math.min(r, w / 2.1, h / 2.1, d / 2.1); const W = w / 2 - r, D = d / 2 - r, c = r * .9, s = new T.Shape();
    s.moveTo(-W + c, -D); s.lineTo(W - c, -D); s.quadraticCurveTo(W, -D, W, -D + c); s.lineTo(W, D - c); s.quadraticCurveTo(W, D, W - c, D); s.lineTo(-W + c, D); s.quadraticCurveTo(-W, D, -W, D - c); s.lineTo(-W, -D + c); s.quadraticCurveTo(-W, -D, -W + c, -D);
    const g = new T.ExtrudeGeometry(s, { depth: h - r * 2, bevelThickness: r, bevelSize: r, bevelSegments: 2, curveSegments: 3 }); g.translate(0, 0, r); g.rotateX(-Math.PI / 2); return g;
  }
  const box = (w, h, d) => new T.BoxGeometry(w, h, d).translate(0, h / 2, 0), ball = (r, n = 18) => new T.SphereGeometry(r, n, Math.ceil(n * .7)), tube = (a, b, h, n = 14) => new T.CylinderGeometry(a, b, h, n).translate(0, h / 2, 0);

  /* ---------- what's in the way ---------- */
  // Rectangles { x, z, w, d } and circles { x, z, r }. walk / drive say who it stops.
  const fixed = [], rect = (x, z, w, d, o = {}) => fixed.push({ x, z, w, d, ...o }), disc = (x, z, r, o = {}) => fixed.push({ x, z, r, ...o });
  const X0 = -34, X1 = 24, Z0 = -62, Z1 = 30;
  function Grid(cell, fat, list) {
    const W = Math.ceil((X1 - X0) / cell), H = Math.ceil((Z1 - Z0) / cell), shut = new Uint8Array(W * H), price = new Float32Array(W * H).fill(1);
    const g = { W, H, cell, shut, price, cx: i => X0 + (i % W + .5) * cell, cz: i => Z0 + (Math.floor(i / W) + .5) * cell, at: (x, z) => clamp(Math.floor((x - X0) / cell), 0, W - 1) + clamp(Math.floor((z - Z0) / cell), 0, H - 1) * W };
    g.fill = () => {
      shut.fill(0);
      for (let i = 0; i < W * H; i++) { const a = i % W, b = Math.floor(i / W); if (a < 2 || b < 2 || a > W - 3 || b > H - 3) shut[i] = 1; }
      for (const o of list()) {
        const a = (o.w / 2 || o.r) + fat, b = (o.d / 2 || o.r) + fat;
        for (let j = Math.max(0, Math.floor((o.z - b - Z0) / cell)); j <= Math.min(H - 1, (o.z + b - Z0) / cell); j++) for (let i = Math.max(0, Math.floor((o.x - a - X0) / cell)); i <= Math.min(W - 1, (o.x + a - X0) / cell); i++) {
          const x = X0 + (i + .5) * cell - o.x, z = Z0 + (j + .5) * cell - o.z; if (o.r ? Math.hypot(x, z) < a : Math.abs(x) < a && Math.abs(z) < b) shut[j * W + i] = 1;
        }
      }
    };
    g.free = (x, z) => { const s = g.at(x, z); if (!shut[s]) return s; let best = -1, near = 1e9; const a = s % W, b = Math.floor(s / W); for (let r = 1; r < 60 && (best < 0 || r * cell < near + cell); r++) for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i += Math.abs(j) === r ? 1 : r * 2) { const p = a + i, q = b + j; if (p < 0 || q < 0 || p >= W || q >= H || shut[q * W + p]) continue; const d = Math.hypot(g.cx(q * W + p) - x, g.cz(q * W + p) - z); if (d < near) { near = d; best = q * W + p; } } return best < 0 ? s : best; };
    g.clear = (x, z, x2, z2) => { const n = Math.ceil(Math.hypot(x2 - x, z2 - z) / (cell * .5)) || 1; for (let i = 1; i <= n; i++) if (shut[g.at(lerp(x, x2, i / n), lerp(z, z2, i / n))]) return false; return true; };
    const cost = new Float32Array(W * H), from = new Int32Array(W * H), done = new Uint8Array(W * H);
    // The cheapest way there. If there's no way, the way to the nearest place that can be reached.
    g.way = (x, z, x2, z2) => {
      const s = g.free(x, z), e = g.free(x2, z2), ex = e % W, ez = Math.floor(e / W); cost.fill(1e9); done.fill(0); cost[s] = 0; from[s] = -1;
      const heap = [], push = (k, v) => { let i = heap.push([k, v]) - 1; while (i) { const p = (i - 1) >> 1; if (heap[p][0] <= k) break; heap[i] = heap[p]; i = p; heap[i] = [k, v]; } }, pop = () => { const t = heap[0], l = heap.pop(); if (heap.length) { let i = 0; for (;;) { let c = i * 2 + 1; if (c >= heap.length) break; if (c + 1 < heap.length && heap[c + 1][0] < heap[c][0]) c++; if (heap[c][0] >= l[0]) break; heap[i] = heap[c]; i = c; } heap[i] = l; } return t[1]; };
      const guess = i => Math.hypot(i % W - ex, Math.floor(i / W) - ez); let near = s, nd = guess(s); push(nd, s);
      while (heap.length) {
        const i = pop(); if (done[i]) continue; done[i] = 1; const h = guess(i); if (h < nd) { nd = h; near = i; } if (i === e) break;
        const a = i % W, b = Math.floor(i / W);
        for (let q = -1; q <= 1; q++) for (let p = -1; p <= 1; p++) { if (!p && !q || a + p < 0 || a + p >= W || b + q < 0 || b + q >= H) continue; const n = i + p + q * W; if (shut[n] || done[n] || p && q && (shut[i + p] || shut[i + q * W])) continue; const c = cost[i] + (p && q ? 1.414 : 1) * price[n]; if (c < cost[n]) { cost[n] = c; from[n] = i; push(c + guess(n), n); } }
      }
      const out = []; for (let i = near; i >= 0; i = from[i]) out.push([g.cx(i), g.cz(i)]); out.reverse();
      if (near === e && !shut[g.at(x2, z2)]) out[out.length - 1] = [x2, z2];
      return out;
    };
    return g;
  }

  /* ---------- the place ---------- */
  const ROOM = { x0: -3.3, x1: 3.3, z0: -7, z1: 0 }, DOOR = .9, GATE = 12, ROAD = 3.3, ROADZ = 16, ROADX = -19, CORNER = 7, TOP = -50;
  // How far a point is from the middle of the road.
  function offRoad(x, z) {
    const a = z > ROADZ - CORNER && x < ROADX + CORNER ? Math.abs(Math.hypot(x - ROADX - CORNER, z - ROADZ + CORNER) - CORNER) : 1e9;
    const b = x >= ROADX + CORNER ? Math.hypot(Math.max(0, x - 15), z - ROADZ) : 1e9, c = z <= ROADZ - CORNER ? Math.hypot(x - ROADX, Math.max(0, TOP - z)) : 1e9;
    return Math.min(a, b, c, Math.max(0, Math.hypot(x - ROADX, z - TOP) - 4.5));
  }
  const swayers = [], fades = [];   // tall things that go see-through when someone's behind them
  put(scene, new T.PlaneGeometry(260, 260).rotateX(-Math.PI / 2), 158, -10, -.03, -20, false);
  (() => {
    const flat = (geo, c, y) => put(scene, geo, c, 0, y, 0, false);
    const strip = (half, c, y) => {   // the road, drawn along its middle
      const pts = []; for (let x = 15; x > ROADX + CORNER; x -= 2) pts.push([x, ROADZ, 0, 1]); for (let i = 0; i <= 14; i++) { const a = i / 14 * Math.PI / 2; pts.push([ROADX + CORNER - Math.sin(a) * CORNER, ROADZ - CORNER + Math.cos(a) * CORNER, -Math.sin(a), Math.cos(a)]); } for (let z = ROADZ - CORNER - 2; z >= TOP; z -= 2) pts.push([ROADX, z, -1, 0]);
      const v = [], ix = []; pts.forEach(([x, z, nx, nz], i) => { v.push(x + nx * half, 0, z + nz * half, x - nx * half, 0, z - nz * half); if (i) { const k = i * 2; ix.push(k - 2, k - 1, k, k - 1, k + 1, k); } });
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(v, 3)); g.setIndex(ix); g.computeVertexNormals(); const m = flat(g, own(c), y); m.receiveShadow = true;
      flat(new T.CircleGeometry(half, 24).rotateX(-Math.PI / 2).translate(15, 0, ROADZ), c, y); flat(new T.CircleGeometry(half + 4.5, 36).rotateX(-Math.PI / 2).translate(ROADX, 0, TOP), c, y);
      return pts;
    };
    strip(ROAD + .5, 196, 0); const mid = strip(ROAD, 78, .015);
    const dash = new T.PlaneGeometry(.14, 1.3).rotateX(-Math.PI / 2); let gone = 0; mid.forEach(([x, z, nx, nz], i) => { if (!i) return; gone += Math.hypot(x - mid[i - 1][0], z - mid[i - 1][1]); if (gone < 2.9) return; gone = 0; put(scene, dash, 205, x, .03, z, false).rotation.y = Math.atan2(-nz, nx) ; });
    // the yard
    flat(new T.PlaneGeometry(14, 12).rotateX(-Math.PI / 2).translate(0, 0, 6), 172, 0);
    for (let i = 0; i < 7; i += 2) flat(new T.PlaneGeometry(1, 12).rotateX(-Math.PI / 2).translate(-6.5 + i * 2, 0, 6), 167, .004);
    for (let i = 0; i < 11; i++) { const s = put(scene, soft(1 + rnd() * .25, .07, .72, .03), 206, DOOR + (rnd() - .5) * .14, 0, .75 + i * 1.07); s.rotation.y = (rnd() - .5) * .14; }
    const post = soft(.13, .95, .13, .03), rail = (w, d) => soft(w, .09, d, .03);
    const fence = (x, z, x2, z2) => { const L = Math.hypot(x2 - x, z2 - z), n = Math.round(L / 1.1); for (let i = 0; i <= n; i++) put(scene, post, 214, lerp(x, x2, i / n), 0, lerp(z, z2, i / n)); for (const y of [.35, .7]) put(scene, x === x2 ? rail(.06, L) : rail(L, .06), 224, (x + x2) / 2, y, (z + z2) / 2); rect((x + x2) / 2, (z + z2) / 2, Math.abs(x2 - x) + .1, Math.abs(z2 - z) + .1); };
    fence(-7, GATE, DOOR - 1.05, GATE); fence(DOOR + 1.05, GATE, 7, GATE); fence(-7, -2, -7, GATE); fence(7, -2, 7, GATE);
    for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { bush(s * (4.1 + i * 1.15), -1.9, .72); } rect(-5.3, -2, 3.6, .9); rect(5.3, -2, 3.6, .9);
  })();
  function bush(x, z, r, c = 142) { const g = group(scene, x, 0, z); put(g, ball(r, 12), c, 0, r * .62, 0); put(g, ball(r * .7, 10), c + 8, r * .55, r * .5, r * .3); g.userData = { sway: rnd() * 6, k: .02, r }; swayers.push(g); return g; }
  function tree(x, z, s = 1) {
    const g = group(scene, x, 0, z), m = [clearable(120), clearable(150), clearable(160)]; g.scale.setScalar(s); g.rotation.y = rnd() * 6;
    put(g, tube(.16, .24, 1.7), m[0]); const top = group(g, 0, 1.5, 0); put(top, ball(1.15, 14), m[1], 0, .9, 0); put(top, ball(.8, 12), m[2], .7, .55, .35); put(top, ball(.75, 12), m[1], -.65, .5, -.3); put(top, ball(.7, 12), m[2], .05, 1.75, .1);
    top.userData = { sway: rnd() * 6, k: .035, r: 1.1 * s, owner: g }; swayers.push(top); disc(x, z, .32 * s); fades.push({ x, z, w: 1.7 * s, deep: 4.2 * s, mats: m, a: 1 });
  }
  const house2 = (x, z, w, h, d, c = 184) => { const m = [clearable(c), clearable(c - 34)], g = group(scene, x, 0, z); put(g, soft(w, h, d, .08), m[0]); put(g, soft(w + .6, .4, d + .6, .08), m[1], 0, h, 0); for (let i = -1; i <= 1; i += 2) put(g, soft(.9, 1, .1, .03), c - 60, i * w * .25, h * .42, d / 2, false); put(g, soft(.95, 1.9, .1, .03), c - 74, 0, 0, d / 2, false); rect(x, z, w + .2, d + .2); fades.push({ x, z: z + d / 2, w: w / 2 + .8, deep: d + h * 1.1, mats: m, a: 1 }); };
  for (const [x, z, s] of [[-5.3, 2.2, 1], [5.2, 8.9, 1.1], [-11, 3, 1.3], [-12.5, -6, 1.1], [-25, 11, 1.3], [-26, -3, 1], [-13.5, -19, 1.2], [-26.5, -23, 1.3], [-12.8, -35, 1], [-25.6, -40, 1.1], [11.5, 9, 1.2], [13, -3, 1.4], [-24, 21.5, 1.2], [-9, 22.5, 1.1], [6, 23, 1.3], [-30, -52, 1.3], [-8, -50, 1.2]]) tree(x, z, s);
  house2(-28, -13, 6, 3.2, 7); house2(-10, -27, 6.5, 3, 6, 176); house2(-28.5, 3.5, 5, 3.6, 5, 190); house2(-19, -60, 9, 3.4, 4, 180); house2(14, 2.5, 6, 3, 6, 178);
  for (const [x, z, r] of [[-6.3, 11, .5], [6.2, 11.1, .5], [6.1, 1.2, .6], [-23.9, 6, .6], [-14.4, -11, .7], [-24, -31, .7], [-13, 20.6, .6], [12, 20.7, .6]]) { bush(x, z, r); disc(x, z, r * .8); }
  for (const [x, z, a] of [[-6, 20.2, 0], [9, 20.2, 0], [-23.2, 15, .8], [-23.2, -6, 1.57], [-23.2, -26, 1.57], [-14.9, -42, -1.57]]) { const g = group(scene, x, 0, z); g.rotation.y = a; put(g, tube(.07, .1, 4.4, 8), 96); put(g, soft(.14, .1, 1.3, .03), 96, 0, 4.3, -.55); put(g, soft(.26, .12, .5, .04), 236, 0, 4.2, -1.1); disc(x, z, .15); }
  // grass, in one go
  (() => { const n = 520, m = new T.InstancedMesh(new T.ConeGeometry(.07, .3, 4).translate(0, .13, 0), gray(140), n), d = new T.Object3D(); let i = 0; while (i < n) { const x = lerp(X0, X1, rnd()), z = lerp(Z0, Z1, rnd()); if (offRoad(x, z) < ROAD + .8 || x > -3.8 && x < 3.8 && z > -7.5 && z < .6 || Math.abs(x - DOOR) < 1 && z > 0 && z < 13) continue; d.position.set(x, 0, z); d.rotation.set(rnd() * .4 - .2, rnd() * 6, rnd() * .4 - .2); d.scale.setScalar(.7 + rnd() * .9); d.updateMatrix(); m.setMatrixAt(i++, d.matrix); } m.receiveShadow = true; scene.add(m); })();

  /* ---------- the room ---------- */
  const HIGH = 2.5, home = group(scene), roof = group(home), front = group(home), roofMat = clearable(122), headMat = clearable(206);
  (() => {
    const { x0, x1, z0, z1 } = ROOM, t = .2, W = x1 - x0;
    put(home, box(W + t * 2, .06, z1 - z0 + t * 2), 190, 0, -.02, (z0 + z1) / 2, false); for (let i = 0; i < 11; i++) put(home, box(W - .02, .012, .58), i % 2 ? 199 : 205, 0, .04, z0 + .32 + i * .637, false);
    put(home, box(W + t * 2, HIGH, t), 222, 0, 0, z0 - t / 2); for (const s of [-1, 1]) { put(home, box(t, HIGH, z1 - z0), 212, s * (x1 + t / 2), 0, (z0 + z1) / 2); rect(s * (x1 + t / 2), (z0 + z1) / 2 + .05, t, z1 - z0 + .3); }
    rect(0, z0 - t / 2, W + t * 2, t);
    for (const x of [-1.7, 1.5]) { put(home, soft(1.3, 1, .08, .03), 240, x, 1, z0 + .02, false); put(home, box(1.1, .8, .1), 168, x, 1.1, z0 + .03, false); }
    const a = DOOR - .65, b = DOOR + .65; for (const [p, q] of [[x0 - t, a], [b, x1 + t]]) { put(front, box(q - p, HIGH, t), 214, (p + q) / 2, 0, z1 + t / 2); rect((p + q) / 2, z1 + t / 2, q - p, t); }
    put(front, soft(1.1, 1, .1, .03), 150, -1.7, 1, z1 + t, false); put(front, soft(.8, 1, .1, .03), 150, 2.55, 1, z1 + t, false);
    put(roof, box(1.3, HIGH - 2.05, t), headMat, DOOR, 2.05, z1 + t / 2);
    const s = new T.Shape(); s.moveTo(-W / 2 - .7, 0); s.lineTo(0, 1.5); s.lineTo(W / 2 + .7, 0); s.closePath(); put(roof, new T.ExtrudeGeometry(s, { depth: z1 - z0 + 1.2, bevelEnabled: false }), roofMat, 0, HIGH, z0 - .6);
    put(scene, soft(1.5, .05, .55, .02), 130, DOOR, .05, .55, false);
  })();
  const leaf = group(front, DOOR - .62, 0, .1); put(leaf, soft(1.22, 2.02, .07, .03), 104, .61, 0, 0); put(leaf, ball(.05, 8), 230, 1.08, 1, .07);
  let off = 1;   // 1 is roof off

  /* ---------- things to move ---------- */
  const things = [];
  function thing(name, x, z, w, d, h, turn, build) { const g = group(scene, x, .05, z), t = { name, x, z, w, d, h, turn, g, spin: turn * Math.PI / 2, spinV: 0, lift: 0, up: 0, hop: 0, mats: [] }; const mat = n => { const m = own(n); m.userData.c = m.color.clone(); t.mats.push(m); return m; }; build(g, mat); things.push(t); return t; }
  const span = t => t.turn % 2 ? [t.d, t.w] : [t.w, t.d];
  thing('bed', -2.2, -5.6, 1.5, 2.3, .75, 0, (g, m) => { put(g, soft(1.5, .32, 2.3, .07), m(138)); put(g, soft(1.42, .26, 2.05, .1), m(238), 0, .28, .06); put(g, soft(1.46, .2, 1.3, .09), m(176), 0, .41, .44); put(g, soft(.9, .17, .46, .08), m(250), 0, .5, -.72); put(g, soft(1.5, .85, .12, .05), m(126), 0, 0, -1.1); });
  thing('shelf', 1.6, -6.72, 1.3, .44, 1.7, 0, (g, m) => { const a = m(132), b = m(232), c = m(92); for (const s of [-1, 1]) put(g, soft(.08, 1.7, .44, .02), a, s * .61, 0, 0); for (const y of [.08, .6, 1.12, 1.62]) put(g, soft(1.26, .07, .42, .02), a, 0, y, 0); put(g, box(1.2, 1.6, .04), a, 0, .05, -.19); for (let i = 0; i < 11; i++) put(g, soft(.09, .28 + (i * 7 % 5) * .03, .28, .015), i % 3 ? b : c, -.48 + (i % 6) * .11, i < 6 ? .67 : 1.19, .03); put(g, ball(.13, 10), b, .4, .78, .03); });
  thing('table', .5, -3.5, 1.35, .95, .8, 0, (g, m) => { const a = m(150); put(g, soft(1.35, .1, .95, .04), m(170), 0, .68, 0); for (const x of [-.54, .54]) for (const z of [-.34, .34]) put(g, soft(.1, .7, .1, .03), a, x, 0, z); put(g, tube(.09, .07, .14), m(245), .3, .78, .1); });
  thing('chair', .5, -2.5, .56, .56, .95, 2, (g, m) => { const a = m(118), b = m(146); put(g, soft(.52, .09, .52, .03), b, 0, .42, 0); for (const x of [-.2, .2]) for (const z of [-.2, .2]) put(g, soft(.07, .44, .07, .02), a, x, 0, z); put(g, soft(.52, .52, .08, .03), b, 0, .46, -.22); });
  thing('lamp', -2.75, -3.6, .46, .46, 1.65, 0, (g, m) => { const a = m(98); put(g, tube(.19, .22, .07), a); put(g, tube(.03, .03, 1.3, 8), a); put(g, tube(.16, .28, .38), m(250), 0, 1.25, 0); });
  thing('plant', 2.75, -1, .55, .55, 1.15, 0, (g, m) => { put(g, tube(.25, .18, .4), m(216)); const b = m(128); for (let i = 0; i < 7; i++) { const l = put(g, ball(.2, 8), b, Math.cos(i * 2.4) * .2, .58 + i * .07, Math.sin(i * 2.4) * .2); l.scale.set(1, .6, 1); } });
  thing('sofa', -2.2, -1.5, 1.9, .9, .85, 1, (g, m) => { const a = m(160), b = m(184); put(g, soft(1.9, .4, .9, .1), a); put(g, soft(1.9, .82, .28, .1), a, 0, 0, -.31); for (const s of [-1, 1]) { put(g, soft(.24, .58, .9, .09), a, s * .83, 0, 0); put(g, soft(.7, .2, .6, .08), b, s * .36, .34, .1); } });
  function fits(t, x, z) {
    const [w, d] = span(t), e = .02; if (x - w / 2 < ROOM.x0 || x + w / 2 > ROOM.x1 || z - d / 2 < ROOM.z0 || z + d / 2 > ROOM.z1 - .02) return false;
    if (Math.abs(x - DOOR) < w / 2 + .6 && z + d / 2 > ROOM.z1 - .95) return false;   // the door stays clear
    return things.every(o => { if (o === t) return true; const [a, b] = span(o); return Math.abs(o.x - x) >= (a + w) / 2 - e || Math.abs(o.z - z) >= (b + d) / 2 - e; });
  }
  const inRoom = (t, x, z) => { const [w, d] = span(t); return [clamp(x, ROOM.x0 + w / 2, ROOM.x1 - w / 2), clamp(z, ROOM.z0 + d / 2, ROOM.z1 - d / 2 - .03)]; };
  function settle(t, x, z) { [x, z] = inRoom(t, x, z); if (fits(t, x, z)) return [x, z]; for (let r = .1; r < 4; r += .1) for (let i = 0; i < 24; i++) { const p = inRoom(t, x + Math.cos(i * .2618) * r, z + Math.sin(i * .2618) * r); if (fits(t, ...p)) return p; } return null; }

  /* ---------- people ---------- */
  function person(shirt, legs, hair, style) {
    const g = group(scene), body = group(g, 0, .52, 0), p = { g, body, x: 0, z: 0, y: 0, face: 0, v: 0, step: 0, blink: 2 + rnd() * 2, talk: 0, sit: 0, arms: [], legs: [], look: 0, nod: 0 };
    put(body, new T.CapsuleGeometry(.235, .26, 6, 16).translate(0, .27, 0), shirt); put(body, tube(.2, .215, .16), legs, 0, -.05, 0);
    for (const s of [-1, 1]) {
      const l = group(g, s * .115, .52, 0); put(l, new T.CapsuleGeometry(.088, .26, 4, 10).translate(0, -.22, 0), legs); put(l, soft(.17, .12, .29, .05), 44, 0, -.52, .045); p.legs.push(l);
      const a = group(body, s * .27, .46, 0); a.rotation.z = s * .2; put(a, new T.CapsuleGeometry(.07, .26, 4, 10).translate(0, -.17, 0), shirt); put(a, ball(.078, 10), 222, 0, -.38, 0); p.arms.push(a);
    }
    const head = p.head = group(body, 0, .66, 0); put(head, ball(.325, 24), 226, 0, .27, 0).scale.set(1, .97, .95); put(head, ball(.04, 10), 212, 0, .235, .315);
    const cap = put(head, new T.SphereGeometry(.35, 24, 14, 0, Math.PI * 2, 0, Math.PI * .5), hair, 0, .3, -.02); cap.rotation.x = -.55;
    if (style) { put(head, ball(.16, 12), hair, 0, .62, -.16); } else put(head, ball(.13, 10), hair, .12, .56, .16).scale.set(1.5, .6, 1);
    p.eyes = [-1, 1].map(s => { const e = put(head, ball(.043, 12), 30, s * .122, .29, .288, false); e.scale.z = .5; return e; }); p.brows = [-1, 1].map(s => { const b = put(head, soft(.105, .026, .03, .01), hair, s * .124, .375, .296, false); b.rotation.z = s * -.08; return b; });
    p.mouth = put(head, ball(.05, 12), 70, 0, .135, .292, false); p.mouth.scale.set(1.1, .2, .4); for (const s of [-1, 1]) put(head, ball(.06, 10), 218, s * .32, .25, 0);
    return p;
  }
  function pose(p, dt, t) {
    p.step += p.v * dt * 4.3; const k = clamp(p.v / 3, 0, 1.25), s = Math.sin(p.step), still = 1 - Math.min(1, k); p.talk = Math.max(0, p.talk - dt);
    p.legs.forEach((l, i) => { l.rotation.x = lerp((i ? 1 : -1) * s * .72 * k, -1.45, p.sit); });
    p.arms.forEach((a, i) => { const gest = p.talk > 0 ? Math.sin(t * 5.2 + i * 1.7) * .22 - (i ? .55 : .25) : 0; a.rotation.x = lerp((i ? -1 : 1) * s * .6 * k + still * Math.sin(t * 1.6 + i) * .035 + gest, -1.15, p.sit); });
    p.body.position.y = .52 + Math.abs(Math.cos(p.step)) * .055 * k + Math.sin(t * 2.1) * .007 * still; p.body.rotation.x = .1 * k; p.body.scale.y = 1 + Math.sin(t * 2.1) * .008 * still;
    p.head.rotation.y = damp(p.head.rotation.y, p.look, 7, dt); p.head.rotation.x = damp(p.head.rotation.x, p.nod + (p.talk > 0 ? Math.sin(t * 6.3) * .05 : 0), 8, dt); p.head.rotation.z = damp(p.head.rotation.z, p.talk > 0 ? Math.sin(t * 2.7) * .07 : 0, 5, dt);
    p.blink -= dt; if (p.blink < 0) p.blink = 1.8 + Math.random() * 3; const open = p.blink < .11 ? .12 : 1; p.eyes.forEach(e => { e.scale.y = open; }); p.brows.forEach(b => { b.position.y = .375 + (p.talk > 0 ? Math.max(0, Math.sin(t * 3.1)) * .025 : 0); }); p.mouth.scale.y = p.talk > 0 ? .25 + Math.abs(Math.sin(t * 11) * Math.sin(t * 4.3)) * .85 : .2;
    p.g.position.set(p.x, p.y, p.z); p.g.rotation.y = p.face;
  }
  const me = person(64, 92, 38, 0), them = person(128, 74, 104, 1);
  Object.assign(me, { x: .1, z: -1.5, y: .05 }); Object.assign(them, { x: -2.3, z: 5.4, face: .5 }); disc(them.x, them.z, .32);

  /* ---------- the car ---------- */
  const car = { g: group(scene), x: 1.4, z: 14.1, a: -Math.PI / 2, v: 0, w: 0, back: false, path: null, i: 0, roll: 0, dip: 0, bump: 0, acc: 0, wheels: [] };
  (() => {
    const b = car.body = group(car.g, 0, .3, 0), paint = 86, dark = 48;
    put(b, soft(1.72, .36, 3.9, .14), paint); put(b, soft(1.62, .27, 1.3, .12), paint, 0, .28, 1.2); put(b, soft(1.62, .27, .85, .12), paint, 0, .28, -1.48); for (const s of [-1, 1]) { put(b, soft(.16, .3, 1.75, .06), paint, s * .76, .26, -.25); put(b, soft(.3, .11, .1, .03), 244, s * .58, .34, 1.9); put(b, soft(.3, .1, .08, .03), 60, s * .58, .34, -1.92); put(b, soft(.06, .09, .22, .02), dark, s * .94, .55, .42); }
    put(b, box(1.4, .05, 1.7), dark, 0, .34, -.25); const glass = new T.MeshLambertMaterial({ color: '#dddddd', transparent: true, opacity: .45 }), w = put(b, box(1.42, .46, .04), glass, 0, .5, .6, false); w.rotation.x = -.45; const r = put(b, box(1.46, .05, .06), dark, 0, .92, .4); r.rotation.x = -.45;
    for (const s of [-1, 1]) { put(b, soft(.56, .16, .56, .06), 190, s * .37, .34, -.35); put(b, soft(.56, .56, .16, .07), 190, s * .37, .36, -.68); } const wheel = put(b, new T.TorusGeometry(.16, .025, 8, 20), dark, .37, .66, .28); wheel.rotation.x = -.35;
    for (const [x, z] of [[.8, 1.2], [-.8, 1.2], [.8, -1.25], [-.8, -1.25]]) { const t = group(car.g, x, .33, z), r = group(t); put(r, new T.CylinderGeometry(.33, .33, .22, 20).rotateZ(Math.PI / 2), 36); put(r, new T.CylinderGeometry(.18, .18, .24, 6).rotateZ(Math.PI / 2), 205); car.wheels.push({ t, r, front: z > 0 }); }
  })();
  const ahead = (a, n = 1) => [Math.sin(a) * n, Math.cos(a) * n], seat = (x, z) => { const s = Math.sin(car.a), c = Math.cos(car.a); return [car.x + x * c + z * s, car.z - x * s + z * c]; };   // car's own left is +x

  const walkers = Grid(.3, .25, () => [...fixed, ...things.map(t => { const [w, d] = span(t); return { x: t.x, z: t.z, w, d }; }), ...[-1.25, 0, 1.25].map(k => { const [x, z] = seat(0, k); return { x, z, r: .92 }; })]), drivers = Grid(1, 1.1, () => [...fixed, { x: 0, z: -3.5, w: 8, d: 7.4 }]);
  for (let i = 0; i < drivers.price.length; i++) { const d = offRoad(drivers.cx(i), drivers.cz(i)); drivers.price[i] = d < ROAD ? 1 + d * .12 : 3; }
  walkers.fill(); drivers.fill();

  /* ---------- small life: birds, flecks, dust ---------- */
  const birds = []; for (let i = 0; i < 6; i++) { const g = group(scene), b = { g, x: 2.6 + (i % 3) * .8 - (i > 2 ? .4 : 0), z: 5.6 + (i > 2 ? 1 : 0) + rnd() * .4, y: 0, a: rnd() * 6, t: rnd() * 3, up: 0, wings: [] }; const q = put(g, ball(.1, 10), 70, 0, .13, 0); q.scale.z = 1.5; put(g, ball(.065, 8), 54, 0, .23, .13); put(g, new T.ConeGeometry(.02, .07, 6).rotateX(Math.PI / 2), 200, 0, .225, .215); for (const s of [-1, 1]) { const w = group(g, s * .07, .17, 0); put(w, soft(.24, .02, .13, .008), 96, s * .11, 0, 0); b.wings.push(w); } birds.push(b); }
  function bird(b, dt, t) {
    const near = mode === 'drive' ? Math.hypot(car.x - b.x, car.z - b.z) < 4.5 : Math.hypot(me.x - b.x, me.z - b.z) < 1.7;
    if (!b.up && near) { const a = Math.atan2(b.x - me.x, b.z - me.z) + (Math.random() - .5); let to; do { to = [lerp(-6, 6, Math.random()), lerp(1.5, 11, Math.random())]; } while (walkers.shut[walkers.at(...to)] || Math.hypot(to[0] - me.x, to[1] - me.z) < 3); b.up = .001; b.from = [b.x, b.z]; b.by = [b.x + Math.sin(a) * 5, b.z + Math.cos(a) * 5]; b.to = to; b.long = 2.2 + Math.random() * 1.2; if (!b.wait) sound.flap(); }
    if (b.up) { b.up = Math.min(1, b.up + dt / b.long); const u = b.up, q = 1 - u, px = b.x, pz = b.z; b.x = q * q * b.from[0] + 2 * q * u * b.by[0] + u * u * b.to[0]; b.z = q * q * b.from[1] + 2 * q * u * b.by[1] + u * u * b.to[1]; b.y = Math.sin(u * Math.PI) * 2.6; b.a = Math.atan2(b.x - px, b.z - pz); if (u >= 1) { b.up = 0; b.y = 0; } }
    else { b.t -= dt; if (b.t < 0) { b.t = .7 + Math.random() * 2.4; b.a += (Math.random() - .5) * 2; } }
    b.g.position.set(b.x, b.y, b.z); b.g.rotation.set(!b.up && b.t < .5 ? Math.abs(Math.sin(b.t * 13)) * .7 : 0, b.a, 0); b.wings.forEach((w, i) => { const s = i ? 1 : -1; w.rotation.z = b.up ? s * Math.sin(t * 34) * .9 : 0; w.rotation.y = b.up ? 0 : s * 1.25; w.scale.x = b.up ? 1.2 : .7; });
  }
  const flecks = Array.from({ length: 16 }, () => { const m = put(scene, new T.PlaneGeometry(.1, .06), new T.MeshBasicMaterial({ color: '#ededed', side: T.DoubleSide }), 0, 0, 0, false); m.userData = { x: rnd() * 20, y: .3 + rnd() * 2.2, z: rnd() * 20, k: rnd() * 6 }; return m; });
  const puffs = Array.from({ length: 22 }, () => { const m = put(scene, ball(.2, 8), new T.MeshLambertMaterial({ color: '#d2d2d2', transparent: true, depthWrite: false }), 0, -9, 0, false); m.visible = false; m.userData.t = 1; return m; }); let nextPuff = 0;
  const puff = (x, z, s = 1) => { const m = puffs[nextPuff++ % puffs.length]; m.position.set(x + (Math.random() - .5) * .2, .08, z + (Math.random() - .5) * .2); m.userData = { t: 0, s }; m.visible = true; };

  // Where the tap landed.
  const mark = group(scene); mark.visible = false; const ringMat = new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, depthWrite: false }), dotMat = ringMat.clone(), ring = put(mark, new T.RingGeometry(.3, .38, 36).rotateX(-Math.PI / 2), ringMat, 0, 0, 0, false), dot = put(mark, new T.CircleGeometry(.13, 20).rotateX(-Math.PI / 2), dotMat, 0, 0, 0, false); let markT = 9;
  const showMark = (x, z, fresh = true) => { mark.position.set(x, x > ROOM.x0 && x < ROOM.x1 && z < 0 && z > ROOM.z0 ? .075 : .06, z); mark.visible = true; if (fresh) markT = 0; else markT = Math.max(.3, Math.min(markT, .3)); };

  /* ---------- sound, all made here ---------- */
  const sound = (() => {
    let a = null, out, noise, hum, humG; const on = () => a && a.state === 'running';
    const hit = (f, q, len, v, type = 'bandpass') => { if (!on()) return; const s = a.createBufferSource(), b = a.createBiquadFilter(), g = a.createGain(), t = a.currentTime; s.buffer = noise; b.type = type; b.frequency.value = f; b.Q.value = q; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + len); s.connect(b).connect(g).connect(out); s.start(t, Math.random()); s.stop(t + len); };
    const tone = (f, f2, len, v, type = 'sine') => { if (!on()) return; const o = a.createOscillator(), g = a.createGain(), t = a.currentTime; o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f2, t + len); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + len); o.connect(g).connect(out); o.start(t); o.stop(t + len); };
    return {
      wake() { try { if (!a) { a = new (window.AudioContext || window.webkitAudioContext)(); out = a.createGain(); out.gain.value = .55; out.connect(a.destination); noise = a.createBuffer(1, a.sampleRate * 2, a.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; hum = a.createOscillator(); hum.type = 'sawtooth'; const f = a.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 210; humG = a.createGain(); humG.gain.value = 0; hum.connect(f).connect(humG).connect(out); hum.start(); } if (a.state !== 'running') a.resume(); } catch { a = null; } },
      step(inside) { hit(inside ? 320 : 900, 1.2, .07, inside ? .32 : .13); }, tap() { tone(520, 620, .07, .06); }, lift() { tone(240, 380, .1, .13); }, drop() { tone(150, 70, .14, .4); hit(240, .8, .09, .3); }, turn() { hit(600, 2, .1, .25); tone(210, 160, .09, .12); }, no() { tone(150, 120, .12, .14); },
      flap() { for (let i = 0; i < 6; i++) setTimeout(() => hit(1500, .8, .05, .13), i * 48); }, word() { tone(260 + Math.random() * 90, 230, .07, .09, 'triangle'); }, door() { tone(120, 60, .12, .35); hit(300, 1, .1, .35); },
      engine(v, on2) { if (!on()) return; const t = a.currentTime; hum.frequency.setTargetAtTime(44 + Math.abs(v) * 7, t, .08); humG.gain.setTargetAtTime(on2 ? .09 + Math.abs(v) * .012 : 0, t, .12); }, quiet() { if (a) a.suspend(); }
    };
  })();
  document.addEventListener('visibilitychange', () => { if (document.hidden) sound.quiet(); });

  /* ---------- what's going on ---------- */
  let mode = 'walk', path = null, pi = 0, want = null, time = 0, jump = null, chat = null, beside = false;   // mode: walk, hop, drive, talk
  const indoors = () => me.x > ROOM.x0 - .1 && me.x < ROOM.x1 + .1 && me.z < .12 && me.z > ROOM.z0;
  const length = p => { let n = 0; for (let i = 1; i < p.length; i++) n += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); return n; };
  function walkTo(x, z, then = null, fresh = true) {
    let p; if (walkers.clear(me.x, me.z, x, z)) p = [[me.x, me.z], [x, z]];
    else { const q = walkers.way(me.x, me.z, x, z); q[0] = [me.x, me.z]; p = [q[0]]; let i = 0; while (i < q.length - 1) { let j = q.length - 1; while (j > i + 1 && !walkers.clear(...q[i], ...q[j])) j--; p.push(q[j]); i = j; } }
    path = p.length > 1 ? p : null; pi = 1; want = then; const e = p[p.length - 1]; if (!then) showMark(e[0], e[1], fresh); if (!path && then) arrive(); return e;
  }
  function arrive() { const w = want; path = null; want = null; if (w) w(); }
  function toThem() { const sides = [1.3, -1.3].map(s => [them.x + s, them.z + .1]).filter(p => !walkers.shut[walkers.at(...p)]).sort((a, b) => Math.hypot(a[0] - me.x, a[1] - me.z) - Math.hypot(b[0] - me.x, b[1] - me.z)); const s = sides[0] || [them.x + 1.3, them.z]; walkTo(...s, () => { if (Math.hypot(me.x - them.x, me.z - them.z) < 2) startTalk(); }); nudge(them); }
  function toCar() { const spots = [1, -1].map(s => seat(s * 1.35, -.2)).filter(p => !walkers.shut[walkers.at(...p)]).sort((a, b) => Math.hypot(a[0] - me.x, a[1] - me.z) - Math.hypot(b[0] - me.x, b[1] - me.z)); const s = spots[0] || seat(1.35, 0); walkTo(...s, () => { if (Math.hypot(me.x - car.x, me.z - car.z) < 2.9) getIn(); }); car.dip = .06; }
  const nudge = p => { p.hop = .25; };
  function getIn() { mode = 'hop'; path = null; learned.car = true; jump = { t: 0, long: .5, from: [me.x, me.y, me.z], to: () => { const [x, z] = seat(.37, -.38); return [x, .36, z]; }, face: () => car.a, sit: 1, then() { mode = 'drive'; car.path = null; car.dip = .1; sound.door(); learned.in = true; } }; }
  function getOut() {
    const spots = [1, -1].map(s => seat(s * 1.5, -.2)).filter(p => !walkers.shut[walkers.at(...p)]); let p = spots[0]; if (!p) { const i = walkers.free(...seat(1.5, -.2)); p = [walkers.cx(i), walkers.cz(i)]; }
    mode = 'hop'; car.v = 0; car.path = null; learned.out = true; const a = Math.atan2(p[0] - car.x, p[1] - car.z); jump = { t: 0, long: .5, from: [me.x, me.y, me.z], to: () => [p[0], 0, p[1]], face: () => a, sit: 0, then() { mode = 'walk'; me.y = 0; sound.door(); puff(me.x, me.z, .7); } };
  }
  function startTalk() { mode = 'talk'; learned.talk = true; const s = me.x > them.x ? 1 : -1; chat = { s, n: 0, t: -.55, shown: 0 }; }
  function nextWord() { if (chat.t < .35) return; chat.n++; if (chat.n > 3) { mode = 'walk'; chat = null; say.style.visibility = 'hidden'; return; } chat.t = 0; speak(); }
  const speaker = () => chat.n % 2 ? me : them;
  function speak() { speaker().talk = 1.3; sound.word(); setTimeout(() => chat && sound.word(), 130); setTimeout(() => chat && sound.word(), 300); }

  function driveTo(x, z, fresh = true) {
    const d = Math.hypot(x - car.x, z - car.z), e = Math.abs(turnTo(car.a, Math.atan2(x - car.x, z - car.z))), c = !drivers.shut[drivers.at(x, z)] && drivers.clear(car.x, car.z, x, z); let p;
    if (c && (d < 9 || offRoad((x + car.x) / 2, (z + car.z) / 2) < 1.5 && offRoad(x, z) < ROAD && offRoad(lerp(car.x, x, .75), lerp(car.z, z, .75)) < ROAD)) p = [[car.x, car.z], [x, z]];
    else {
      p = drivers.way(car.x, car.z, x, z); p[0] = [car.x, car.z];
      for (let k = 0; k < 5; k++) p = p.map((q, i) => !i || i === p.length - 1 ? q : [(p[i - 1][0] + q[0] * 2 + p[i + 1][0]) / 4, (p[i - 1][1] + q[1] * 2 + p[i + 1][1]) / 4]);
    }
    const fine = []; for (let i = 1; i < p.length; i++) { const n = Math.max(1, Math.ceil(Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]))); for (let k = 0; k < n; k++) fine.push([lerp(p[i - 1][0], p[i][0], k / n), lerp(p[i - 1][1], p[i][1], k / n)]); } const end = p[p.length - 1]; fine.push(end);
    car.back = c && d < 9 && d > 1 && e > 2 && car.v < 2; car.path = fine; car.i = 0; showMark(end[0], end[1], fresh); learned.drive = true;
  }
  function drive(dt) {
    let aim = 0, steer = 0; const p = car.path, dir = car.back ? -1 : 1;
    if (p) {
      const e = p[p.length - 1], look = 2.6 + Math.abs(car.v) * .32, left0 = Math.hypot(e[0] - car.x, e[1] - car.z); while (car.i < p.length - 1 && Math.hypot(p[car.i][0] - car.x, p[car.i][1] - car.z) < look) car.i++;
      const q = p[car.i], err = turnTo(car.a + (car.back ? Math.PI : 0), Math.atan2(q[0] - car.x, q[1] - car.z)), left = car.i === p.length - 1 ? left0 : left0 + length(p.slice(car.i)) * .3 + 2;
      if (left0 < .3 || car.i === p.length - 1 && left0 < 2.2 && Math.abs(err) > 1.25) car.path = null;
      else { aim = Math.min(car.back ? 3.4 : 11.5, Math.sqrt(2 * 6.5 * Math.max(.02, left)) * .92) * (1 - .72 * Math.min(1, Math.abs(err) / 1)); aim = Math.max(aim, Math.min(1.7, left * 2 + .3)) * dir; steer = clamp(err * 3.6, -1, 1) * clamp(.25 + Math.abs(car.v) * .42, 0, 2.1); }
    }
    const was = car.v, rate = Math.abs(aim) > Math.abs(car.v) ? 6 : 13; car.v += clamp(aim - car.v, -rate * dt, rate * dt); car.w = damp(car.w, steer * Math.min(1, Math.abs(car.v) / 1.2), 9, dt); car.a += car.w * dt; const [fx, fz] = ahead(car.a, car.v * dt); car.x += fx; car.z += fz;
    for (const o of fixed) { if (o.r) { const d = Math.hypot(car.x - o.x, car.z - o.z), r = o.r + .95; if (d < r && d) { car.x = o.x + (car.x - o.x) / d * r; car.z = o.z + (car.z - o.z) / d * r; } } else { const dx = car.x - o.x, dz = car.z - o.z, a = o.w / 2 + .95 - Math.abs(dx), b = o.d / 2 + .95 - Math.abs(dz); if (a > 0 && b > 0) { if (a < b) car.x += Math.sign(dx) * a; else car.z += Math.sign(dz) * b; } } }
    car.acc = damp(car.acc, (car.v - was) / Math.max(dt, .001), 8, dt); const rough = offRoad(car.x, car.z) > ROAD + .6 ? 1 : 0; car.bump = damp(car.bump, rough * Math.min(1, Math.abs(car.v) / 5), 6, dt);
    if (rough && Math.abs(car.v) > 2 && Math.random() < dt * 16) { const [x, z] = seat(Math.random() < .5 ? .8 : -.8, -1.7); puff(x, z, 1.5); }
    if (!car.path && Math.abs(car.v) < .05) { if (car.v) walkers.fill(); car.v = 0; }
  }

  /* ---------- fingers ---------- */
  const ray = new T.Raycaster(), ndc = new T.Vector2(), flatY = new T.Plane(new T.Vector3(0, 1, 0), 0), hitAt = new T.Vector3(), v3 = new T.Vector3(); let VW = 1, VH = 1, finger = null;
  const aimRay = (x, y) => { ndc.set(x / VW * 2 - 1, 1 - y / VH * 2); ray.setFromCamera(ndc, cam); return ray.ray; };
  const ground = (x, y, h = 0) => { flatY.constant = -h; return aimRay(x, y).intersectPlane(flatY, hitAt) ? [hitAt.x, hitAt.z] : null; };
  const onScreen = (x, y, z) => { v3.set(x, y, z).project(cam); return [(v3.x + 1) / 2 * VW, (1 - v3.y) / 2 * VH]; };
  // How far a finger is from a line standing between two points, in pixels.
  const pixels = (x, y, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], t = clamp(((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy || 1), 0, 1); return Math.hypot(x - a[0] - dx * t, y - a[1] - dy * t); };
  const b3 = new T.Box3(), perMeter = () => VW / 2 / (cam.position.distanceTo(look3) * Math.tan(cam.fov * Math.PI / 360) * cam.aspect);
  const hitsBox = (x0, y0, z0, x1, y1, z1) => { b3.min.set(x0, y0, z0); b3.max.set(x1, y1, z1); return ray.ray.intersectBox(b3, v3) ? v3.distanceTo(cam.position) : 1e9; };
  function pick(x, y) {
    if (mode === 'talk' || mode === 'hop') return { kind: mode };
    const m = perMeter(), cd = Math.min(pixels(x, y, onScreen(...(c => [c[0], .5, c[1]])(seat(0, 1.1))), onScreen(...(c => [c[0], .5, c[1]])(seat(0, -1.1)))), 999);
    if (mode === 'drive') return cd < Math.max(26, m * 1.05) ? { kind: 'car' } : { kind: 'floor' };
    const pd = pixels(x, y, onScreen(them.x, .2, them.z), onScreen(them.x, 1.45, them.z)); aimRay(x, y);
    if (off > .5) {
      let best = null, near = 1e9; for (const t of things) { const [w, d] = span(t), a = hitsBox(t.x - w / 2, .05, t.z - d / 2, t.x + w / 2, t.h, t.z + d / 2); if (a < near) { near = a; best = t; } }
      if (!best) { near = 22; for (const t of things) { if (Math.min(t.w, t.d) > .6) continue; const q = pixels(x, y, onScreen(t.x, .1, t.z), onScreen(t.x, t.h, t.z)); if (q < near) { near = q; best = t; } } }
      if (best) return { kind: 'thing', t: best };
    } else if (hitsBox(ROOM.x0 - .2, 0, ROOM.z0 - .2, ROOM.x1 + .2, HIGH + .9, ROOM.z1 + .2) < 1e8 && (ground(x, y)?.[1] ?? 0) < -.1) return { kind: 'home' };
    if (pd < Math.max(30, m * .48) && pd <= cd) return { kind: 'them' };
    if (cd < Math.max(30, m * 1.1)) return { kind: 'car' };
    return { kind: 'floor' };
  }
  const go = (x, y, fresh) => { const p = ground(x, y); if (!p) return; const q = [clamp(p[0], X0 + 2, X1 - 2), clamp(p[1], Z0 + 2, Z1 - 2)]; if (mode === 'drive') driveTo(...q, fresh); else if (mode === 'walk') { walkTo(...q, null, fresh); learned.walk = true; } };
  const xy = e => { const r = canvas.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  canvas.addEventListener('pointerdown', e => {
    e.preventDefault(); sound.wake(); if (finger) return; const [x, y] = xy(e); try { canvas.setPointerCapture(e.pointerId); } catch { /* already gone */ }
    finger = { id: e.pointerId, x, y, x0: x, y0: y, at: time, what: pick(x, y), held: false, next: 0 }; const { kind, t } = finger.what;
    if (kind === 'thing') { t.up = .07; const p = ground(x, y, .05) || [t.x, t.z]; finger.grab = [t.x - p[0], t.z - p[1]]; finger.was = [t.x, t.z]; }
    if (kind === 'floor') { go(x, y, true); sound.tap(); }   // starts on the press, so it never feels late
    if (kind === 'talk') nextWord();
  });
  canvas.addEventListener('pointermove', e => {
    if (!finger || e.pointerId !== finger.id) return; [finger.x, finger.y] = xy(e); const far = Math.hypot(finger.x - finger.x0, finger.y - finger.y0), { kind, t } = finger.what;
    if (kind === 'thing' && !finger.held && far > 9) { finger.held = true; path = null; want = null; mark.visible = false; t.up = .32; sound.lift(); learned.drag = true; }
    if (kind === 'floor' && far > 14) finger.held = true;
  });
  function release(e, lost) {
    if (!finger || e.pointerId !== finger.id) return; const { what: { kind, t }, held, was } = finger; finger = null;
    if (kind === 'thing') {
      t.up = 0; tint(t, 1);
      if (held) { const p = settle(t, t.x, t.z) || was; [t.x, t.z] = p; sound.drop(); t.land = true; }
      else if (!lost) { const old = t.turn; t.turn++; const p = settle(t, t.x, t.z); if (p && Math.hypot(p[0] - t.x, p[1] - t.z) < 1.3) { [t.x, t.z] = p; sound.turn(); t.hop = 1; learned.turn = true; } else { t.turn = old; t.spinV = 9; sound.no(); } }
      walkers.fill(); if (walkers.shut[walkers.at(me.x, me.z)]) { const i = walkers.free(me.x, me.z); me.shove = [walkers.cx(i), walkers.cz(i)]; } if (path) { const end = path[path.length - 1]; walkTo(...end, want, false); }
      return;
    }
    if (lost || held && kind !== 'floor') return;
    if (kind === 'them') { toThem(); sound.tap(); } else if (kind === 'home') { walkTo(DOOR, -1.1); sound.tap(); learned.walk = true; } else if (kind === 'car') { sound.tap(); if (mode === 'walk') toCar(); else if (Math.abs(car.v) < .6) getOut(); else { car.path = null; learned.stop = true; mark.visible = false; } }
  }
  canvas.addEventListener('pointerup', e => release(e, false)); canvas.addEventListener('pointercancel', e => release(e, true));
  for (const n of ['touchstart', 'touchmove', 'gesturestart', 'contextmenu', 'dblclick']) document.addEventListener(n, e => e.preventDefault(), { passive: false });
  const tint = (t, k) => t.mats.forEach(m => m.color.copy(m.userData.c).multiplyScalar(k));
  function holding(dt) {
    if (!finger) return; const { what: { kind, t }, held } = finger;
    if (kind === 'thing' && held) { const p = ground(finger.x, finger.y, .05); if (p) { const [x, z] = inRoom(t, p[0] + finger.grab[0], p[1] + finger.grab[1]); t.x = damp(t.x, x, 28, dt); t.z = damp(t.z, z, 28, dt); tint(t, fits(t, t.x, t.z) ? 1 : .5); } }
    if (kind === 'floor' && (held || time - finger.at > .28)) { finger.held = true; finger.next -= dt; if (finger.next <= 0) { finger.next = .12; go(finger.x, finger.y, false); } }
  }

  /* ---------- the few words ---------- */
  const learned = {}; let said = '';
  function guide() {
    let w = ''; const inside = indoors();
    if (mode === 'walk') { if (!learned.walk) w = 'Tap to walk'; else if (inside && !learned.drag) w = 'Drag things to move them'; else if (inside && !learned.turn) w = 'Tap things to turn them'; else if (!inside && !learned.talk) w = 'Tap the person to talk'; else if (!inside && !learned.car) w = 'Tap the car to get in'; }
    else if (mode === 'drive') { if (!learned.drive) w = 'Tap the road to drive'; else if (!learned.out && !car.path && !car.v) w = 'Tap the car to get out'; }
    if (w !== said) { said = w; if (w) hint.textContent = w; hint.classList.toggle('on', !!w); }
  }

  /* ---------- the camera ---------- */
  const look3 = new T.Vector3(0, .4, -3), eye = { w: 6.9, pitch: 54, speed: 0 }, aimAt = new T.Vector3(); let lead = [0, 0];
  function camera(dt, now) {
    let w, pitch, x, y = .4, z, k = 4.2; const inside = indoors();
    if (mode === 'talk') { x = (me.x + them.x) / 2; z = (me.z + them.z) / 2; y = 1.3; w = 2.55; pitch = 13; k = 3.4; }
    else if (mode === 'drive') { const s = clamp(Math.abs(car.v) / 11, 0, 1), [a, b] = ahead(car.a, 2.6 * Math.sign(car.v || 1) + car.v * .33); lead[0] = damp(lead[0], a, 2.2, dt); lead[1] = damp(lead[1], b, 2.2, dt); x = car.x + lead[0]; z = car.z + lead[1]; w = lerp(13.5, 17.5, s); pitch = 51; }
    else { const [a, b] = ahead(me.face, me.v * .32); lead[0] = damp(lead[0], a, 3, dt); lead[1] = damp(lead[1], b, 3, dt); x = me.x + lead[0]; z = me.z + lead[1]; w = 8.2; pitch = 49; if (inside) { x = clamp(x, -.35, .35); z = clamp(z, -3.1, -1.7); w = 6.9; pitch = 54; } }
    if (finger?.held && finger.what.kind === 'thing') { x = look3.x; z = look3.z; }
    if (now) { look3.set(x, y, z); eye.w = w; eye.pitch = pitch; }
    aimAt.set(x, y, z); look3.x = damp(look3.x, x, k, dt); look3.y = damp(look3.y, y, 3, dt); look3.z = damp(look3.z, z, k, dt);
    // The zoom gathers speed and slows down, so it drifts instead of lurching.
    eye.go = eye.mode === mode ? Math.min(1, (eye.go ?? 1) + dt * 1.6) : 0; eye.mode = mode; const q = (mode === 'talk' ? 3 : 2.1) * eye.go; eye.w = damp(eye.w, w, q, dt); eye.pitch = damp(eye.pitch, pitch, q, dt);
    const half = Math.tan(cam.fov * Math.PI / 360), far = Math.max(eye.w / 2 / (half * cam.aspect), eye.w * 1.3 / 2 / half), a = eye.pitch * Math.PI / 180; cam.position.set(look3.x, look3.y + Math.sin(a) * far, look3.z + Math.cos(a) * far); cam.lookAt(look3); cam.updateMatrixWorld();
    // The sun's shadows follow, in whole steps so edges don't crawl.
    const span2 = clamp(eye.w * (cam.aspect < 1 ? 1.25 : 1.4), 9, 30), S = Math.ceil(span2 / 3) * 3, s = sun.shadow.camera; if (s.right !== S) { s.left = s.bottom = -S; s.right = s.top = S; s.near = 1; s.far = 120; s.updateProjectionMatrix(); } const u = S * 2 / 2048 * 8, sx = Math.round(look3.x / u) * u, sz = Math.round((look3.z - eye.w * .15) / u) * u; sun.target.position.set(sx, 0, sz); sun.position.set(sx - 22, 44, sz + 17);
  }

  /* ---------- every frame ---------- */
  let stepped = 0;
  function tick(dt) {
    time += dt; holding(dt); const inside = indoors();
    if (mode === 'walk') {
      let aim = 0; if (me.shove) { me.x = damp(me.x, me.shove[0], 12, dt); me.z = damp(me.z, me.shove[1], 12, dt); if (Math.hypot(me.x - me.shove[0], me.z - me.shove[1]) < .03) me.shove = null; }
      else if (path) {
        let [x, z] = path[pi], d = Math.hypot(x - me.x, z - me.z); while (pi < path.length - 1 && d < .1) { pi++; [x, z] = path[pi]; d = Math.hypot(x - me.x, z - me.z); }
        let left = d; for (let i = pi + 1; i < path.length; i++) left += Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1]); aim = Math.min(left > 5 ? 4.5 : 3.5, left * 7 + .5); const a = Math.atan2(x - me.x, z - me.z), e = turnTo(me.face, a); if (d > .05) me.face += e * (1 - Math.exp(-15 * dt));
        me.v = damp(me.v, aim, 13, dt); const m = Math.min(d, me.v * dt); if (d > 0) { me.x += (x - me.x) / d * m; me.z += (z - me.z) / d * m; } if (d - m < .02 && pi === path.length - 1) arrive();
      }
      if (!path) me.v = damp(me.v, 0, 16, dt); me.y = damp(me.y, inside ? .05 : Math.abs(me.x - DOOR) < .6 && me.z < 12 ? .06 : 0, 14, dt);
      const beat = Math.floor(me.step / Math.PI); if (beat !== stepped) { stepped = beat; if (me.v > 1) { sound.step(inside); if (!inside && me.v > 4) puff(me.x, me.z, .35); } }
    } else if (mode === 'hop') { jump.t = Math.min(1, jump.t + dt / jump.long); const u = jump.t * jump.t * (3 - 2 * jump.t), to = jump.to(); me.v = 0; me.x = lerp(jump.from[0], to[0], u); me.z = lerp(jump.from[2], to[2], u); me.y = lerp(jump.from[1], to[1], u) + Math.sin(u * Math.PI) * .75; me.face += turnTo(me.face, jump.face()) * (1 - Math.exp(-10 * dt)); me.sit = lerp(1 - jump.sit, jump.sit, u); if (jump.t >= 1) { const j = jump; jump = null; j.then(); } }
    else if (mode === 'drive') { drive(dt); const [x, z] = seat(.37, -.38); me.x = x; me.z = z; me.y = .36 + car.body.position.y - .3; me.face = car.a; me.v = 0; me.sit = 1; me.look = clamp(car.w * .35, -.5, .5); }
    else if (mode === 'talk') { me.v = damp(me.v, 0, 16, dt); me.face += turnTo(me.face, -chat.s * .72) * (1 - Math.exp(-8 * dt)); them.face += turnTo(them.face, chat.s * .6) * (1 - Math.exp(-8 * dt)); me.look = -chat.s * .2; them.look = chat.s * .15; const was = chat.t; chat.t += dt; if (was < 0 && chat.t >= 0) speak(); }
    const near = Math.hypot(me.x - them.x, me.z - them.z); if (mode !== 'talk') { if (mode !== 'drive') me.look = 0; const a = turnTo(them.face, Math.atan2(me.x - them.x, me.z - them.z)); them.look = near < 6.5 ? clamp(a, -1.1, 1.1) : Math.sin(time * .4) * .5; if (near < 4 && Math.abs(a) > 1) them.face += a * (1 - Math.exp(-2 * dt)); else if (near > 8) them.face += turnTo(them.face, .5) * (1 - Math.exp(-dt)); }
    them.hop = Math.max(0, (them.hop || 0) - dt); them.y = Math.sin(them.hop / .25 * Math.PI) * .1;
    pose(me, dt, time); pose(them, dt, time + 3.3);

    car.dip = damp(car.dip, 0, 5, dt); const run = mode === 'drive'; car.roll = damp(car.roll, clamp(car.w * car.v * .012, -.11, .11), 7, dt); car.g.position.set(car.x, 0, car.z); car.g.rotation.y = car.a; car.body.position.y = .3 - car.dip + (run ? Math.sin(time * 38) * .004 : 0) + Math.abs(Math.sin(time * 15)) * .05 * car.bump; car.body.rotation.set(clamp(-car.acc * .009, -.07, .07) + Math.sin(time * 11) * .02 * car.bump, 0, car.roll + Math.sin(time * 9) * .02 * car.bump); car.wheels.forEach(w => { w.r.rotation.x += car.v * dt / .33; if (w.front) w.t.rotation.y = damp(w.t.rotation.y, clamp(car.w * 1.1 / Math.max(1.5, Math.abs(car.v)) * 2 * Math.sign(car.v || 1), -.55, .55), 10, dt); }); sound.engine(car.v, run);

    for (const t of things) { const up = t.up; t.lift = damp(t.lift, up, up ? 18 : 22, dt); if (t.land && t.lift < .02) { t.land = false; const [w, d] = span(t); for (const s of [-1, 1]) puff(t.x + s * w / 2, t.z + d / 2, .6); } t.hop = Math.max(0, t.hop - dt * 4.5); const to = t.turn * Math.PI / 2; t.spinV += ((to - t.spin) * 320 - t.spinV * 24) * dt; t.spin += t.spinV * dt; t.g.position.set(damp(t.g.position.x, t.x, 30, dt), .05 + t.lift + Math.sin(t.hop * Math.PI) * .16, damp(t.g.position.z, t.z, 30, dt)); t.g.rotation.y = t.spin; }

    off = damp(off, inside ? 1 : 0, inside ? 5.5 : 6, dt); if (off < .002) off = 0; roof.position.y = off * 2.2; for (const m of [roofMat, headMat]) { m.opacity = clamp(1 - off * 1.25, 0, 1); m.depthWrite = off < .5; } roof.visible = off < .8; roof.children.forEach(c => { c.castShadow = off < .45; }); front.scale.y = lerp(1, .13, off);
    const swing = Math.hypot(me.x - DOOR, me.z) < 1.9 && mode === 'walk' ? -1.75 : 0; if ((swing !== 0) !== beside) { beside = swing !== 0; sound.door(); } leaf.rotation.y = damp(leaf.rotation.y, -swing * -1, 7, dt);
    const px = mode === 'drive' ? car.x : me.x, pz = mode === 'drive' ? car.z : me.z, wide = mode === 'drive' ? 1.2 : 0; for (const f of fades) { const hide = Math.abs(px - f.x) < f.w + wide && pz < f.z && f.z - pz < f.deep; f.a = damp(f.a, hide ? .32 : 1, 8, dt); f.mats.forEach(m => { m.opacity = f.a; }); }
    for (const s of swayers) { const u = s.userData, o = u.owner?.position || s.position, d = Math.hypot(px - o.x, pz - o.z); u.hit = damp(u.hit || 0, d < u.r + (mode === 'drive' ? 1.4 : .5) && (me.v > 1 || Math.abs(car.v) > 1) ? 1 : 0, 5, dt); s.rotation.z = Math.sin(time * 1.3 + u.sway) * u.k + Math.sin(time * 17) * .05 * u.hit; s.rotation.x = Math.sin(time * 1.05 + u.sway * 2) * u.k * .7; }
    birds.forEach(b => bird(b, dt, time));
    const R = Math.max(9, eye.w); for (const m of flecks) { const u = m.userData; u.x += dt * (.7 + Math.sin(time * .6 + u.k) * .4); const wrap = (v, c) => c + ((v - c + R) % (R * 2) + R * 2) % (R * 2) - R; m.position.set(wrap(u.x, look3.x), u.y + Math.sin(time * 1.2 + u.k) * .3, wrap(u.z + Math.sin(time * .5 + u.k) * .8, look3.z)); m.rotation.set(time * 1.7 + u.k, time + u.k, 0); m.visible = !(m.position.x > -3.6 && m.position.x < 3.6 && m.position.z < .3 && m.position.z > -7.3); }
    for (const m of puffs) { const u = m.userData; if (u.t >= 1) { m.visible = false; continue; } u.t += dt * 1.9; m.scale.setScalar((.35 + u.t) * u.s); m.position.y += dt * .5; m.material.opacity = Math.max(0, .55 * (1 - u.t)); }
    if (mark.visible) { markT += dt; const s = clamp(eye.w / 8, .85, 2.1), moving = mode === 'drive' ? car.path : path; ring.scale.setScalar(s * (1 + Math.max(0, .35 - markT) * 2.6)); dot.scale.setScalar(s); ringMat.opacity = dotMat.opacity = damp(ringMat.opacity, moving || markT < .3 ? .9 : 0, moving ? 30 : 7, dt); if (!moving && ringMat.opacity < .02) mark.visible = false; }
    camera(dt); guide();
    if (chat && chat.t >= 0) { const p = speaker(), [x, y] = onScreen(p.x, 1.84, p.z), u = clamp(chat.t / .16, 0, 1); say.style.visibility = 'visible'; say.style.transform = `translate(${clamp(x, 92, VW - 92)}px,${Math.max(112, y)}px) scale(${.7 + .3 * u * (2 - u)})`; say.style.opacity = u; say.firstChild.style.left = `${clamp(84 + x - clamp(x, 92, VW - 92), 30, 138)}px`; }
  }

  function size() { VW = canvas.clientWidth || innerWidth; VH = canvas.clientHeight || innerHeight; gl.setPixelRatio(sharp); gl.setSize(VW, VH, false); cam.aspect = VW / VH; cam.updateProjectionMatrix(); }
  new ResizeObserver(size).observe(canvas); size(); camera(.016, true);
  // If the phone can't keep up, draw a little less sharply.
  let last = 0, slow = 0, seen = 0;
  function frame(now) { const raw = (now - last) / 1000; last = now; if (raw < .25) { seen++; slow += raw; if (seen === 90) { if (slow / 90 > .023 && sharp > 1) { sharp = Math.max(1, sharp - .5); size(); } seen = slow = 0; } } let dt = Math.min(raw, .1); while (dt > 1e-4) { const s = Math.min(dt, .034); tick(s); dt -= s; } gl.render(scene, cam); requestAnimationFrame(frame); }
  requestAnimationFrame(t => { last = t; frame(t); });
  // For checking it from a script.
  window.gray = { me, them, car, things, get mode() { return mode; }, get path() { return path; }, get off() { return off; }, get eye() { return eye; }, get sharp() { return sharp; }, get calls() { return gl.info.render.calls; }, onScreen, pick, walkers, drivers, cam, roof, tick, draw: () => gl.render(scene, cam) };
})();
