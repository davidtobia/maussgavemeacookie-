/* Drawn test: the first room as cut-out drawings, under the high camera of posts/gray-test. Nothing is saved.
   x is right, z is toward the camera, y is up, in meters. The window wall is at z = -8 and the front door at z = 0.
   Nothing has real depth: what's nearer is drawn later. */
(async () => {
  const T = THREE, $ = id => document.getElementById(id), canvas = $('view'), hint = $('hint'), use = $('use'), { mix, pages, rand, C } = Pen;
  const clamp = (n, a, b) => Math.max(a, Math.min(b, n)), lerp = (a, b, t) => a + (b - a) * t, damp = (a, b, k, dt) => lerp(a, b, 1 - Math.exp(-k * dt)), PI = Math.PI;
  const picture = src => new Promise(ok => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => { console.log('missing picture', src); ok(null); }; i.src = src; });
  document.body.style.background = C.paper;
  await Promise.all(Object.entries(SWAP.textures).map(async ([n, src]) => { const i = await picture(src); if (i) pages[n] = i; }));

  const gl = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }); let sharp = Math.min(2, devicePixelRatio || 1);
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(38, 1, .1, 60); gl.setClearColor(new T.Color(C.paper).convertLinearToSRGB(), 1); gl.sortObjects = true;
  const plain = matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : SWAP.wiggle;

  /* ---------- drawings ---------- */
  const tint = { value: new T.Color(1, 1, 1) }, arts = {}, all = []; let seeds = 1;
  const texture = source => { const t = new T.Texture(source); t.premultiplyAlpha = true; t.anisotropy = 4; t.needsUpdate = true; return t; };
  function art(name) {
    if (arts[name]) return arts[name]; const [w, h, draw, ppm] = ART[name], m = .09, s = seeds++, a = arts[name] = { w, h, m, fit: 1, tex: [0, 1].map(k => { const p = Pen(w, h, s, k, ppm, m); draw(p); return texture(p.can); }) };
    const own = SWAP.drawings[name] || SWAP.drawings[name.split(':')[0]];
    if (own) Promise.all([].concat(own).map(picture)).then(l => { l = l.filter(Boolean); if (!l.length) return; a.tex.forEach(t => t.dispose()); a.tex = l.map(texture); a.fit = l[0].width / l[0].height * (h + m * 2) / (w + m * 2); });
    return a;
  }
  // how: 'stand' leans back to face the camera, 'wall' stands straight, 'flat' lies down, 'left' and 'right' are the sides of things.
  function put(name, how, x, y, z, order, o = {}) {
    const a = art(name), geo = new T.PlaneGeometry(a.w + a.m * 2, a.h + a.m * 2); if (how !== 'flat') geo.translate(0, a.h / 2, 0);
    const mat = new T.ShaderMaterial({ uniforms: { map: { value: a.tex[0] }, tint: o.glow ? { value: new T.Color(1, 1, 1) } : tint, seen: { value: o.seen ?? 1 } }, vertexShader: 'varying vec2 u; void main() { u = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'varying vec2 u; uniform sampler2D map; uniform vec3 tint; uniform float seen; void main() { vec4 c = texture2D(map, u); gl_FragColor = vec4(c.rgb * tint, c.a) * seen; }', transparent: true, depthTest: false, depthWrite: false, side: T.DoubleSide, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor });
    const mesh = new T.Mesh(geo, mat), t = { name, how, a, mesh, mat, k: o.k || 1, flip: 1, sx: 1, sy: 1, phase: (seeds * .37 + all.length * .61) % 2, turn: 0 }; mesh.position.set(x, y, z); mesh.renderOrder = order; if (how === 'flat') { mesh.rotation.x = -PI / 2; mesh.rotation.z = o.turn || 0; } if (how === 'left') mesh.rotation.y = -PI / 2; if (how === 'right') mesh.rotation.y = PI / 2; if (how === 'stand') mesh.rotation.order = 'XYZ';
    scene.add(mesh); all.push(t); return t;
  }
  const at = z => 1000 + z * 100;   // when to draw what stands at z
  const shade = (x, z, w, d = w * .5, y = 0) => { const s = put('shadow', 'flat', x + w * .1, y, z, 70); s.sx = w; s.sy = d * 2; return s; };
  const stand = (name, x, z, o = {}) => { const t = put(name, 'stand', x, o.y || 0, z, (o.order ?? at(z)), o); if (!o.y && !o.bare) t.shade = shade(x, z, ART[name][0] * (o.k || 1) * 1.15); return t; };
  // A solid thing: a front, a top and the side that faces the middle of the room.
  function solid(name, x, z, w, d, h, { y = 0, order = at(z + d / 2), wall = true } = {}) { const s = x > 0 ? 'left' : 'right'; if (!y) { const q = shade(x - Math.sign(x) * .1, z + .1, w * 1.15, d * .62); q.mesh.renderOrder = 69; } put(name + 'Side', s, x - Math.sign(x) * w / 2, y, z, order); put(name + 'Front', 'wall', x, y, z + d / 2, order + .1); put(name + 'Top', 'flat', x, y + h, z, order + .2); if (wall) block(x, z, w, d); return order; }

  /* ---------- where nobody can walk ---------- */
  const fixed = [], block = (x, z, w, d) => fixed.push({ x, z, w, d }), disc = (x, z, r) => fixed.push({ x, z, r }), X0 = -3.5, X1 = 3.5, Z0 = -8.2, Z1 = .2;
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


  /* ---------- the room ---------- */
  put('floor', 'flat', 0, 0, -4, 0); put('wallBack', 'wall', 0, 0, -8, 1); put('wallSide', 'right', -3.3, 0, -4, 2); put('wallSide', 'left', 3.3, 0, -4, 2); put('topLong', 'flat', 0, 2.5, -8.09, 4); put('topSide', 'flat', -3.39, 2.5, -4, 3); put('topSide', 'flat', 3.39, 2.5, -4, 3);
  put('near', 'wall', 0, 0, 0, 3000);
  put('window', 'wall', -.4, .6, -7.99, 10); const hole = put('hole', 'wall', .28, 1.24, -7.98, 11); put('curtain', 'wall', -1.85, .42, -7.95, 12); put('curtain', 'wall', 1, .42, -7.95, 12).flip = -1; put('rail', 'wall', -.42, 2.28, -7.94, 13); put('shelf', 'wall', 2.37, 1.58, -7.9, 14);
  // Flat garbage, the cola and the patch of sun.
  const spill = put('spill', 'flat', -.5, 0, -2.25, 30), sun = put('sun', 'flat', -.45, 0, -3.75, 31, { turn: -.1 });
  for (const [n, x, z, a] of [['sheet', -.15, -.95, .4], ['sheet', .35, -3.5, -.5], ['sheet', 1.5, -6.3, .2], ['sheet', -1.2, -6.3, .9], ['sheet', 1.9, -2, -.3], ['pizza', 1.3, -3, .35], ['clothes', 2.05, -3.4, 0], ['clothes:rust', 2.25, -2.55, .4], ['clothes', -2.3, -5.3, 2], ['sheet', -.3, -6.7, .2]]) put(n, 'flat', x, 0, z, 32 + all.length * .1, { turn: a });
  const glow = put('glow', 'flat', -1.6, 0, -4.9, 66, { glow: 1, seen: 0 });
  solid('futon', -1.9, -3.2, 1.85, 3, .22, { order: 90, wall: false }); put('foam', 'flat', -1.32, .22, -2.45, 91);
  // The table: what's under it is dark.
  put('tableDark', 'flat', .98, 0, -5, 72); const TB = at(-4.4); put('tableTop', 'flat', .95, .62, -5, TB + .2); put('tableFront', 'wall', .95, 0, -4.4, TB + .1); block(.95, -5, 1.9, 1.2);
  stand('mug', .5, -5.1, { y: .62, order: TB + 1 }); stand('cup', 1.55, -5.25, { y: .62, order: TB + 1 }); stand('can:moss', 1.2, -4.75, { y: .62, order: TB + 2 }); stand('paperball', .85, -4.7, { y: .62, order: TB + 2 });
  const chest = solid('chest', -2.75, -7.5, 1.1, .9, .8); stand('radio', -2.95, -7.5, { y: .8, order: chest + 1 }); stand('can:slate', -2.45, -7.35, { y: .8, order: chest + 1 });
  solid('counter', 2.37, -7.6, 1.85, .8, 1); solid('closet', 2.82, -4, .95, 2.3, 1.55); solid('tv', 2.8, -1.85, .95, .6, .85);
  const low = solid('carton', -2.72, -.5, .85, .55, .5); solid('carton', -2.66, -.5, .85, .55, .5, { y: .5, order: low + 1, wall: false });
  for (const [x, z] of [[-.62, -5.5], [-.5, -6.05]]) { stand('comics', x, z); disc(x, z, .16); } stand('shoes', 2.35, -.5); stand('glass', .12, -1.75);
  const bags = [[-2.5, -6.25, 1.05, 0], [-1.5, -7.45, .95, 0], [.45, -7.65, .62, 1], [1.02, -7.3, .88, 0], [-1.65, -.6, .9, 1], [-2.75, -1.35, .6, 1], [-.75, -.45, .72, 0]].map(([x, z, k, white]) => { disc(x, z, .34 * k); return Object.assign(stand(white ? 'bag:white' : 'bag', x, z, { k }), { x, z, r: .34 * k, q: 0, qv: 0 }); });
  const cans = [[.55, -1.3, 0], [.75, -2.35, 1], [-.35, -4.6, 2], [.2, -6.5, 0], [1.75, -5.95, 1], [-1.05, -5.2, 0], [1.5, -3.9, 2], [-.1, -2.95, 0], [1.9, -1.15, 1], [-.7, -1.15, 2], [-1.5, -6.6, 1], [2.1, -6.3, 0]].map(([x, z, c], i) => Object.assign(stand(['can', 'can:slate', 'can:moss'][c], x, z), { x, z, vx: 0, vz: 0, turn: (i * 1.7) % 1 - .5 }));
  const lamp = stand('lamp', -2.95, -5.2); disc(-2.95, -5.2, .18); const chair = stand('chair', .9, -3.95); disc(.9, -3.95, .24);
  // The light that comes in through the hole.
  const beam = (() => { const g = new T.BufferGeometry(), a = [.28, 1.79, -7.98], b = [-.45, 0, -3.75]; g.setAttribute('position', new T.Float32BufferAttribute([a[0] - .1, a[1], a[2], a[0] + .1, a[1], a[2], b[0] - .48, 0, b[2], b[0] + .48, 0, b[2]], 3)); g.setIndex([0, 2, 1, 1, 2, 3]); const m = new T.Mesh(g, new T.ShaderMaterial({ uniforms: { c: { value: new T.Color().setStyle(mix(C.lamp, C.paper, .6), T.LinearSRGBColorSpace) } }, vertexShader: 'void main() { gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'uniform vec3 c; void main() { gl_FragColor = vec4(c, .2); }', transparent: true, depthTest: false, depthWrite: false, side: T.DoubleSide })); m.renderOrder = 2500; scene.add(m); return m; })();
  const grid = Grid(.1, .15, () => fixed); grid.fill();

  // The paper, over everything. It moves with the floor, so it looks like the page and not like dirt on the glass.
  const paper = (() => {
    let t; if (pages.paper) t = new T.Texture(pages.paper); else { const n = 512, c = document.createElement('canvas'); c.width = c.height = n; const g = c.getContext('2d'), d = g.createImageData(n, n), r = rand(99), soft = k => { const a = Float32Array.from({ length: k * k }, r); return (x, y) => { const u = x / n * k, v = y / n * k, i = u | 0, j = v | 0, p = u - i, q = v - j, at = (a2, b) => a[(a2 % k) + (b % k) * k]; return lerp(lerp(at(i, j), at(i + 1, j), p), lerp(at(i, j + 1), at(i + 1, j + 1), p), q); }; }, A = soft(128), B = soft(40), D = soft(9);
      for (let i = 0; i < n * n; i++) { const x = i % n, y = i / n | 0, v = 1 - (r() * .13 + Math.max(0, A(x, y) - .45) * .11 + Math.abs(A(y, x) - .5) * .06 + D(x, y) * .025) * SWAP.grain; d.data[i * 4] = d.data[i * 4 + 1] = v * 255; d.data[i * 4 + 2] = v * 250; d.data[i * 4 + 3] = 255; } g.putImageData(d, 0, 0);
      g.globalAlpha = .1 * SWAP.grain; g.strokeStyle = C.ink; g.lineWidth = .8; for (let i = 0; i < 90; i++) { const x = r() * n, y = r() * n, a = r() * 6; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a) * 6, y + Math.sin(a) * 6, x + Math.cos(a + .8) * 12, y + Math.sin(a + .8) * 12); g.stroke(); } t = new T.Texture(c); }
    t.wrapS = t.wrapT = T.RepeatWrapping; t.needsUpdate = true; const u = { map: { value: t }, size: { value: new T.Vector2(1, 1) }, off: { value: new T.Vector2() } }, m = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ uniforms: u, vertexShader: 'varying vec2 u; uniform vec2 size, off; void main() { u = (position.xy * .5) * size + off; gl_Position = vec4(position.xy, 0., 1.); }', fragmentShader: 'varying vec2 u; uniform sampler2D map; void main() { gl_FragColor = vec4(texture2D(map, u).rgb, 1.); }', transparent: true, depthTest: false, depthWrite: false, blending: T.CustomBlending, blendSrc: T.DstColorFactor, blendDst: T.ZeroFactor })); m.renderOrder = 9999; m.frustumCulled = false; scene.add(m); return u;
  })();

  /* ---------- the person ---------- */
  const me = { x: -.35, z: -1.35, y: 0, v: 0, step: 0, dx: 0, dz: 1, front: stand('person', 0, 0, { bare: 1 }), back: stand('personBack', 0, 0, { bare: 1 }), shade: shade(0, 0, .75), sit: 0 };
  const mark = put('mark', 'flat', 0, .01, 0, 95, { seen: 0 }); let markT = 9;

  /* ---------- sound, all made here ---------- */
  const sound = (() => {
    let a = null, out, noise; const on = () => a && a.state === 'running';
    const hit = (f, q, len, v) => { if (!on()) return; const s = a.createBufferSource(), b = a.createBiquadFilter(), g = a.createGain(), t = a.currentTime; s.buffer = noise; b.type = 'bandpass'; b.frequency.value = f; b.Q.value = q; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + len); s.connect(b).connect(g).connect(out); s.start(t, Math.random()); s.stop(t + len); };
    return { wake() { try { if (!a) { a = new (window.AudioContext || window.webkitAudioContext)(); out = a.createGain(); out.gain.value = .5; out.connect(a.destination); noise = a.createBuffer(1, a.sampleRate * 2, a.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; } if (a.state !== 'running') a.resume(); } catch { a = null; } },
      step() { hit(260, 1, .08, .3); }, can() { hit(2600, 9, .16, .5); setTimeout(() => hit(3100, 9, .1, .25), 90); }, bag() { for (let i = 0; i < 4; i++) setTimeout(() => hit(3800, .7, .06, .12), i * 35); }, click() { hit(1900, 3, .04, .5); }, sit() { hit(190, 1, .15, .5); }, quiet() { if (a) a.suspend(); } };
  })(); document.addEventListener('visibilitychange', () => { if (document.hidden) sound.quiet(); });

  /* ---------- walking and using ---------- */
  let path = null, pi = 0, time = 0, mode = 'walk', lit = false, near = null, walked = false, glowing = 0;   // mode: walk, look, sit
  function walkTo(x, z, fresh = true) {
    if (mode !== 'walk') leave(); let p; if (grid.clear(me.x, me.z, x, z)) p = [[me.x, me.z], [x, z]]; else { const q = grid.way(me.x, me.z, x, z); q[0] = [me.x, me.z]; p = [q[0]]; let i = 0; while (i < q.length - 1) { let j = q.length - 1; while (j > i + 1 && !grid.clear(...q[i], ...q[j])) j--; p.push(q[j]); i = j; } }
    path = p.length > 1 ? p : null; pi = 1; walked = true; const e = p[p.length - 1]; mark.mesh.position.set(e[0], .01, e[1]); markT = fresh ? 0 : .3;
  }
  // spot: where to stand. tap: what to touch to go there. word: what the button says.
  const uses = [
    { spot: [-.9, -7.3], far: .8, tap: [[-.4, 1.4, -8, 62], [.28, 1.79, -8, 40]], word: () => 'Look', go() { mode = 'look'; } },
    { spot: [-2.45, -5], far: .75, tap: [[-2.95, .4, -5.2, 24], [-2.95, 1.1, -5.6, 30]], word: () => lit ? 'Light off' : 'Light on', go() { lit = !lit; sound.click(); } },
    { spot: [.9, -3.5], far: .62, tap: [[.9, .4, -3.95, 28]], word: () => 'Sit', go() { mode = 'sit'; sound.sit(); } }
  ];
  function leave() { if (mode === 'sit') { me.x = .9; me.z = -3.55; } mode = 'walk'; }
  use.addEventListener('click', () => { sound.wake(); if (mode !== 'walk') leave(); else if (near) { path = null; near.go(); } });

  const ray = new T.Raycaster(), ndc = new T.Vector2(), flatY = new T.Plane(new T.Vector3(0, 1, 0), 0), hitAt = new T.Vector3(), v3 = new T.Vector3(); let VW = 1, VH = 1, finger = null;
  const ground = (x, y) => { ndc.set(x / VW * 2 - 1, 1 - y / VH * 2); ray.setFromCamera(ndc, cam); return ray.ray.intersectPlane(flatY, hitAt) ? [clamp(hitAt.x, -3.2, 3.2), clamp(hitAt.z, -7.9, -.1)] : null; };
  const onScreen = (x, y, z) => { v3.set(x, y, z).project(cam); return [(v3.x + 1) / 2 * VW, (1 - v3.y) / 2 * VH]; };
  canvas.addEventListener('pointerdown', e => {
    e.preventDefault(); sound.wake(); if (finger) return; if (mode === 'look') { leave(); return; } const x = e.clientX, y = e.clientY; try { canvas.setPointerCapture(e.pointerId); } catch { /* already gone */ } finger = { id: e.pointerId, x, y, at: time, next: 0 };
    let best = null, d0 = 1; const s = VW / eye.w / 54; for (const u of uses) for (const [a, b, c, r] of u.tap) { const [p, q] = onScreen(a, b, c), d = Math.hypot(p - x, q - y) / (r * Math.max(1, s)); if (d < d0) { d0 = d; best = u; } }
    if (best) { finger.used = true; walkTo(...best.spot); } else { const p = ground(x, y); if (p) walkTo(...p); }
  });
  canvas.addEventListener('pointermove', e => { if (finger && e.pointerId === finger.id) { if (Math.hypot(e.clientX - finger.x, e.clientY - finger.y) > 14) finger.used = false; finger.x = e.clientX; finger.y = e.clientY; } });
  for (const n of ['pointerup', 'pointercancel']) canvas.addEventListener(n, e => { if (finger && e.pointerId === finger.id) finger = null; });
  for (const n of ['touchmove', 'gesturestart', 'contextmenu', 'dblclick']) document.addEventListener(n, e => e.preventDefault(), { passive: false });

  /* ---------- the camera, from the gray test ---------- */
  const look3 = new T.Vector3(0, .4, -3), eye = { w: 6.9, pitch: 54, go: 1, mode: 'walk' }; let lead = [0, 0];
  function camera(dt, now) {
    lead[0] = damp(lead[0], me.dx * me.v * .32, 3, dt); lead[1] = damp(lead[1], me.dz * me.v * .32, 3, dt); let x = clamp(me.x + lead[0], -.35, .35), y = .4, z = clamp(me.z + lead[1], -5.3, -2), w = 6.9, pitch = 54, k = 4.2;
    if (mode === 'look') { x = -.2; y = cam.aspect < 1 ? .6 : 1.3; z = -8; w = 3.3; pitch = 27; k = 2.6; }
    if (now) { look3.set(x, y, z); eye.w = w; eye.pitch = pitch; } look3.x = damp(look3.x, x, k, dt); look3.y = damp(look3.y, y, 3, dt); look3.z = damp(look3.z, z, k, dt);
    eye.go = eye.mode === mode ? Math.min(1, eye.go + dt * 1.6) : 0; eye.mode = mode; const q = 2.6 * eye.go; eye.w = damp(eye.w, w, q, dt); eye.pitch = damp(eye.pitch, pitch, q, dt);
    const half = Math.tan(cam.fov * PI / 360), far = Math.max(eye.w / 2 / (half * cam.aspect), eye.w * 1.3 / 2 / half), a = eye.pitch * PI / 180; cam.position.set(look3.x, look3.y + Math.sin(a) * far, look3.z + Math.cos(a) * far); cam.lookAt(look3); cam.updateMatrixWorld();
    const [p, r] = [VW / eye.w, Math.sin(a)]; paper.size.value.set(VW / 420, VH / 420); paper.off.value.set(look3.x * p / 420, (-look3.z * r + look3.y) * p / 420);
  }

  /* ---------- every frame ---------- */
  let stepped = 0;
  function tick(dt) {
    time += dt; if (finger && !finger.used && time - finger.at > .28) { finger.next -= dt; if (finger.next <= 0) { finger.next = .12; const p = ground(finger.x, finger.y); if (p) walkTo(...p, false); } }
    if (path && mode === 'walk') {
      let [x, z] = path[pi], d = Math.hypot(x - me.x, z - me.z); while (pi < path.length - 1 && d < .1) { pi++; [x, z] = path[pi]; d = Math.hypot(x - me.x, z - me.z); }
      let left = d; for (let i = pi + 1; i < path.length; i++) left += Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1]); me.v = damp(me.v, Math.min(3.1, left * 7 + .5), 13, dt); const m = Math.min(d, me.v * dt); if (d > .01) { me.dx = (x - me.x) / d; me.dz = (z - me.z) / d; me.x += me.dx * m; me.z += me.dz * m; } if (d - m < .02 && pi === path.length - 1) path = null;
    } else me.v = damp(me.v, 0, 16, dt);
    me.step += me.v * dt * 4.6; const beat = Math.floor(me.step / PI); if (beat !== stepped) { stepped = beat; if (me.v > .8) sound.step(); }
    const onBed = me.x > -2.9 && me.x < -.95 && me.z > -4.75 && me.z < -1.65; me.y = damp(me.y, mode === 'sit' ? .2 : onBed ? .2 : 0, 14, dt); me.sit = damp(me.sit, mode === 'sit' ? 1 : 0, 12, dt); if (mode === 'sit') { me.x = damp(me.x, .9, 12, dt); me.z = damp(me.z, -3.9, 12, dt); me.dz = 1; }
    // The person is one flat drawing that rocks from foot to foot. The back is shown when walking away.
    const away = mode === 'look' || (me.dz < -.35 && mode === 'walk'), walk = clamp(me.v / 2.5, 0, 1); if (Math.abs(me.dx) > .2) me.flip = me.dx < 0 ? -1 : 1;
    for (const t of [me.front, me.back]) { t.mesh.visible = (t === me.back) === away; t.mesh.position.set(me.x, me.y + Math.abs(Math.sin(me.step)) * .07 * walk, me.z); t.turn = Math.sin(me.step) * .075 * walk; t.flip = me.flip || 1; t.sy = lerp(1, .86, me.sit); t.mesh.renderOrder = at(me.z) + .5; } me.shade.mesh.position.set(me.x + .08, me.y, me.z); me.shade.mesh.renderOrder = onBed ? 92 : 75;

    for (const c of cans) {
      const dx = c.x - me.x, dz = c.z - me.z, d = Math.hypot(dx, dz) || .01; if (d < .26 && me.v > .6 && mode === 'walk') { const s = me.v * (.9 + Math.random() * .7); c.vx = (dx / d * .7 + me.dx * .6) * s; c.vz = (dz / d * .7 + me.dz * .6) * s; c.x = me.x + dx / d * .27; c.z = me.z + dz / d * .27; sound.can(); }
      const v = Math.hypot(c.vx, c.vz); if (v > .03) { const stuck = grid.shut[grid.at(c.x, c.z)]; let nx = clamp(c.x + c.vx * dt, -3.1, 3.1), nz = clamp(c.z + c.vz * dt, -7.8, -.15); if (!stuck && grid.shut[grid.at(nx, c.z)]) { c.vx *= -.5; nx = c.x; } if (!stuck && grid.shut[grid.at(nx, nz)]) { c.vz *= -.5; nz = c.z; } c.x = nx; c.z = nz; c.turn -= Math.sign(c.vx || 1) * v * dt * 5; const f = Math.exp(-2.3 * dt); c.vx *= f; c.vz *= f; c.mesh.position.set(c.x, 0, c.z); c.mesh.renderOrder = at(c.z); c.shade.mesh.position.set(c.x + .03, 0, c.z); }
    }
    for (const b of bags) { const touch = Math.hypot(b.x - me.x, b.z - me.z) < b.r + .27; if (touch && !b.was && me.v > .6) { b.qv = -3.4; sound.bag(); } b.was = touch; b.qv += (-b.q * 170 - b.qv * 9) * dt; b.q += b.qv * dt; b.sy = 1 + b.q; b.sx = 1 - b.q * .6; }

    glowing = damp(glowing, lit ? 1 : 0, 14, dt); glow.mat.uniforms.seen.value = glowing; tint.value.setRGB(lerp(.97, 1.07, glowing), lerp(.985, 1.03, glowing), lerp(1, .95, glowing)); beam.visible = true;
    markT += dt; mark.mat.uniforms.seen.value = damp(mark.mat.uniforms.seen.value, path || markT < .3 ? .9 : 0, path ? 30 : 7, dt); mark.sx = mark.sy = 1 + Math.max(0, .2 - markT) * 2.4;
    camera(dt);
    const lean = -eye.pitch * .7 * PI / 180; for (const t of all) {
      if (t.how === 'stand') { t.mesh.rotation.x = lean; t.mesh.rotation.z = t.turn; } t.mesh.scale.set(t.k * t.sx * t.flip * t.a.fit, t.k * t.sy, 1);
      const fast = t === me.front || t === me.back ? me.v > .8 : 0, n = fast ? Math.floor(me.step / PI * 1.5) : Math.floor(time * plain + t.phase); t.mat.uniforms.map.value = t.a.tex[n % t.a.tex.length];
    }
    near = mode !== 'walk' || me.v > 1.2 ? null : uses.find(u => Math.hypot(u.spot[0] - me.x, u.spot[1] - me.z) < u.far); const w = mode === 'look' ? 'Back' : mode === 'sit' ? 'Stand up' : near ? near.word() : ''; if (w !== use.textContent) { if (w) use.textContent = w; else if (use.classList.contains('on')) use.classList.remove('on'); } use.classList.toggle('on', !!w);
    if (!walked !== hint.classList.contains('on')) { hint.textContent = 'Tap to walk'; hint.classList.toggle('on', !walked); }
  }

  function size() { VW = canvas.clientWidth || innerWidth; VH = canvas.clientHeight || innerHeight; gl.setPixelRatio(sharp); gl.setSize(VW, VH, false); cam.aspect = VW / VH; cam.updateProjectionMatrix(); }
  new ResizeObserver(size).observe(canvas); size(); camera(.016, true);
  // If the phone can't keep up, draw a little less sharply.
  let last = 0, slow = 0, seen = 0;
  function frame(now) { const raw = (now - last) / 1000; last = now; if (raw < .25) { seen++; slow += raw; if (seen === 90) { if (slow / 90 > .023 && sharp > 1) { sharp = Math.max(1, sharp - .5); size(); } seen = slow = 0; } } let dt = Math.min(raw, .1); while (dt > 1e-4) { const s = Math.min(dt, .034); tick(s); dt -= s; } gl.render(scene, cam); requestAnimationFrame(frame); }
  requestAnimationFrame(t => { last = t; frame(t); });
  // For checking it from a script.
  window.drawn = { me, cans, bags, all, arts, gl, grid, uses, walkTo, onScreen, use: () => use.click(), get mode() { return mode; }, get path() { return path; }, get word() { return use.classList.contains('on') ? use.textContent : ''; } };
})();
