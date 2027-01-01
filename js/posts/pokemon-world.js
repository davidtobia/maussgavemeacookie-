/* A small 3D world for the story's rides: hills, water, sky, things built from simple shapes, and Pokemon standing in it.
   Everything is placed along a winding line: z is how far along it, d is how far to its side, and the line itself is at
   line(z) with its height at high(z). PokemonWorld.open(root, plan) gives back a world to draw, or null without WebGL. */
const PokemonWorld = (() => {
  const hex = h => { const n = parseInt(h.slice(1), 16); return [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255]; };
  const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t), hold = (n, a, b) => Math.max(a, Math.min(b, n)), smooth = (a, b, x) => { const t = hold((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const hash = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
  const noise = (x, y) => { const X = Math.floor(x), Y = Math.floor(y), a = x - X, b = y - Y, u = a * a * (3 - 2 * a), v = b * b * (3 - 2 * b); return (hash(X, Y) * (1 - u) + hash(X + 1, Y) * u) * (1 - v) + (hash(X, Y + 1) * (1 - u) + hash(X + 1, Y + 1) * u) * v; };

  /* ---------- shapes ---------- */
  // Triangles with one color each, already lit by the sun.
  const SUN = [-.46, .68, -.57], AMB = [.62, .6, .74], LIT = [.56, .47, .36];
  function shapes() {
    let data = new Float32Array(4096 * 4), bytes = new Uint8Array(data.buffer), n = 0;
    const grow = () => { const d = new Float32Array(data.length * 2); d.set(data); data = d; bytes = new Uint8Array(d.buffer); };
    // glow: 0 is lit by the sun, 1 shines by itself.
    function tri(a, b, c, color, glow = 0) {
      const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
      let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; const L = Math.hypot(nx, ny, nz) || 1;
      const s = Math.max(0, (nx * SUN[0] + ny * SUN[1] + nz * SUN[2]) / L), up = .5 + .5 * ny / L;
      const col = glow ? color : color.map((v, i) => v * (AMB[i] * (.72 + up * .34) + LIT[i] * s));
      if ((n + 3) * 4 > data.length) grow();
      for (const p of [a, b, c]) { const o = n * 4; data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; const q = o * 4 + 12; for (let i = 0; i < 3; i++) bytes[q + i] = hold(col[i] * 255, 0, 255); bytes[q + 3] = glow * 255; n++; }
    }
    const s = {
      tri, quad(a, b, c, d, color, glow) { tri(a, b, c, color, glow); tri(a, c, d, color, glow); },
      // A box standing on y, w wide, h high, l long, turned by a.
      box(x, y, z, w, h, l, color, { a = 0, top = color, glow = 0, taper = 1, bottom = false } = {}) {
        const C = Math.cos(a), S = Math.sin(a), at = (p, q, r, k = 1) => [x + (p * C + r * S) * k, y + q, z + (r * C - p * S) * k], W = w / 2, L = l / 2;
        const A = at(-W, 0, -L), B = at(W, 0, -L), D = at(W, 0, L), E = at(-W, 0, L), a1 = at(-W, h, -L, taper), b1 = at(W, h, -L, taper), d1 = at(W, h, L, taper), e1 = at(-W, h, L, taper);
        s.quad(A, a1, b1, B, color, glow); s.quad(B, b1, d1, D, color, glow); s.quad(D, d1, e1, E, color, glow); s.quad(E, e1, a1, A, color, glow); s.quad(a1, e1, d1, b1, top, glow); if (bottom) s.quad(A, B, D, E, color, glow);
      },
      // A cone or a many-sided column.
      cone(x, y, z, r, h, color, { sides = 6, top = 0, a = 0, glow = 0 } = {}) {
        for (let i = 0; i < sides; i++) { const p = a + i / sides * 6.2832, q = a + (i + 1) / sides * 6.2832, A = [x + Math.cos(p) * r, y, z + Math.sin(p) * r], B = [x + Math.cos(q) * r, y, z + Math.sin(q) * r]; if (top) { const C = [x + Math.cos(q) * top, y + h, z + Math.sin(q) * top], D = [x + Math.cos(p) * top, y + h, z + Math.sin(p) * top]; s.quad(A, D, C, B, color, glow); tri(D, [x, y + h, z], C, color, glow); } else tri(A, [x, y + h, z], B, color, glow); }
      },
      // A roof with a ridge along z.
      roof(x, y, z, w, h, l, color) { const W = w / 2, L = l / 2; s.quad([x - W, y, z - L], [x - W, y, z + L], [x, y + h, z + L], [x, y + h, z - L], color); s.quad([x + W, y, z + L], [x + W, y, z - L], [x, y + h, z - L], [x, y + h, z + L], color); tri([x - W, y, z - L], [x, y + h, z - L], [x + W, y, z - L], color); tri([x + W, y, z + L], [x, y + h, z + L], [x - W, y, z + L], color); },
      ball(x, y, z, r, color, { flat = 1, glow = 0, seed = 0 } = {}) { const R = 3, N = 6, P = (i, j) => { const a = j / N * 6.2832 + seed, b = i / R * 3.1416, q = r * (1 + (hash(i * 3.1 + seed, j % N) - .5) * .3); return [x + Math.sin(b) * Math.cos(a) * q, y + Math.cos(b) * q * flat, z + Math.sin(b) * Math.sin(a) * q]; }; for (let i = 0; i < R; i++) for (let j = 0; j < N; j++) { const a = P(i, j), b = P(i, j + 1), c = P(i + 1, j + 1), d = P(i + 1, j); if (i) tri(a, b, c, color, glow); if (i < R - 1 || true) tri(a, c, d, color, glow); } },
      get count() { return n; }, get data() { return data.subarray(0, n * 4); }
    };
    return s;
  }

  /* ---------- drawing with the graphics chip ---------- */
  const VS = { mesh: 'attribute vec3 p;attribute vec4 c;uniform mat4 m,v;varying vec4 k;varying float f;varying vec3 g;void main(){vec4 w=m*vec4(p,1.);vec4 q=v*w;gl_Position=q;k=c;f=q.w;g=w.xyz;}',
    sea: 'attribute vec2 p;uniform mat4 v;uniform vec3 e;uniform float t,h,w;varying vec3 g;varying float f;float H(vec2 q){return w*(sin(q.x*.11+t*1.3)*.5+sin(q.y*.13-t*1.1+q.x*.05)*.5+sin(q.x*.31+q.y*.23+t*2.1)*.16);}void main(){vec2 q=p+floor(e.xz/8.)*8.;g=vec3(q.x,h+H(q),q.y);vec4 r=v*vec4(g,1.);gl_Position=r;f=r.w;}',
    pic: 'attribute vec3 p;attribute vec2 u;uniform mat4 v;varying vec2 s;varying float f;void main(){vec4 q=v*vec4(p,1.);gl_Position=q;s=u;f=q.w;}',
    dot: 'attribute vec4 p;attribute vec4 c;uniform mat4 v;uniform float z;varying vec4 k;void main(){vec4 q=v*vec4(p.xyz,1.);gl_Position=q;gl_PointSize=min(180.,p.w*z/q.w);k=vec4(c.rgb,c.a*(p.w>.45?clamp((q.w-3.)/9.,.12,1.):1.));}',
    sky: 'attribute vec2 p;varying vec2 s;void main(){s=p;gl_Position=vec4(p,.99999,1.);}' };
  const FOG = 'uniform vec3 fc;uniform vec2 fr;vec3 fog(vec3 a,float d){float q=clamp((d-fr.x)/(fr.y-fr.x),0.,1.);return mix(a,fc,q*q);}';
  const FS = { mesh: `${FOG}varying vec4 k;varying float f;varying vec3 g;uniform vec3 tint;uniform float a,ca,t;void main(){vec3 b=k.rgb*mix(tint,vec3(1.),k.a);if(ca>0.){vec2 q=g.xz*.62+g.y*.2;float h=sin(q.x+t*.9+sin(q.y*.8-t*.6)*1.7)+sin(q.y*1.15-t*.7+sin(q.x*.9+t*.5)*1.7);b+=ca*(1.-k.a)*pow(max(0.,1.-abs(h)*.8),7.)*vec3(.8,1.,1.);}gl_FragColor=vec4(mix(fog(b,f),b,k.a*.45),a);}`,
    sea: `${FOG}varying vec3 g;varying float f;uniform vec3 e,lo,hi,sun,sc;uniform float t;void main(){vec3 d=normalize(g-e);vec2 q=g.xz;float a=sin(q.x*.9+t*2.2+sin(q.y*.37)*2.)*sin(q.y*1.1-t*1.7+sin(q.x*.29)*2.);float b=pow(1.-max(0.,-d.y),4.);vec3 c=mix(lo,hi,clamp(b+a*.12,0.,1.));vec3 r=reflect(d,normalize(vec3(a*.16,1.,sin(q.y*.7+q.x*.4+t*2.)*.16)));c+=sc*pow(max(0.,dot(r,sun)),60.)*1.1;c+=step(.93,a)*.16;gl_FragColor=vec4(fog(c,f),1.);}`,
    pic: `${FOG}varying vec2 s;varying float f;uniform sampler2D x;uniform vec4 a;void main(){vec4 c=texture2D(x,s);if(c.a<.06)discard;gl_FragColor=vec4(mix(fog(c.rgb/c.a,f),a.rgb,a.a>1.?a.a-1.:0.),c.a*min(1.,a.a));}`,
    dot: 'varying vec4 k;void main(){float d=length(gl_PointCoord-.5)*2.;if(d>1.)discard;gl_FragColor=vec4(k.rgb,k.a*min(1.,(1.-d)*3.));}',
    sky: `varying vec2 s;uniform vec3 X,Y,Z,s0,s1,s2,sun,sc;uniform float t,star;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}void main(){vec3 d=normalize(X*s.x+Y*s.y+Z);float y=max(0.,d.y);vec3 c=mix(s0,s1,smoothstep(0.,.22,y));c=mix(c,s2,smoothstep(.2,.75,y));float m=dot(d,sun);c+=sc*(pow(max(0.,m),9.)*.32+pow(max(0.,m),90.)*.5);c=mix(c,vec3(1.,.97,.85),smoothstep(.9978,.9984,m));if(d.y>.02){vec2 q=d.xz/(d.y+.1);float w=n(q*1.3+t*.012)*.6+n(q*3.1-t*.02)*.3+n(q*7.)*.12;float g=smoothstep(.52,.66,w)*smoothstep(.02,.16,d.y);c=mix(c,mix(s0,vec3(1.),.55),g*.62);c=mix(c,mix(s1,s0,.5),smoothstep(.62,.8,w)*g*.5);vec2 r=floor(d.xz/(d.y+.4)*90.);c+=star*step(.9965,h(r))*(1.-g);}gl_FragColor=vec4(c,1.);}` };
  let gl = null, canvas = null, P = {};
  function start() {
    if (gl && !gl.isContextLost()) return true;
    canvas = document.createElement('canvas');
    canvas.className = 'race world';
    try { gl = canvas.getContext('webgl', { antialias: true, alpha: false, powerPreference: 'high-performance' }); } catch { gl = null; }
    if (!gl) return false;
    P = {};
    for (const key of Object.keys(VS)) {
      const p = gl.createProgram();
      for (const [kind, src] of [[gl.VERTEX_SHADER, VS[key]], [gl.FRAGMENT_SHADER, `precision ${gl.getShaderPrecisionFormat(gl.FRAGMENT_SHADER, gl.HIGH_FLOAT).precision ? 'highp' : 'mediump'} float;${FS[key]}`]]) { const s = gl.createShader(kind); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { console.error(key, gl.getShaderInfoLog(s)); gl = null; return false; } gl.attachShader(p, s); }
      gl.bindAttribLocation(p, 0, 'p');
      gl.linkProgram(p);
      const u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); for (let i = 0; i < n; i++) { const { name } = gl.getActiveUniform(p, i); u[name] = gl.getUniformLocation(p, name); }
      P[key] = { p, u, c: gl.getAttribLocation(p, key === 'pic' ? 'u' : 'c') };
    }
    return true;
  }
  const mul = (a, b) => { const o = new Float32Array(16); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) o[i * 4 + j] = a[j] * b[i * 4] + a[4 + j] * b[i * 4 + 1] + a[8 + j] * b[i * 4 + 2] + a[12 + j] * b[i * 4 + 3]; return o; };
  const norm = v => { const l = Math.hypot(...v) || 1; return v.map(n => n / l); }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const ONE = new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);
  // Where something is, how it's turned (around, nose up, leaning over), and how big.
  const place = (x, y, z, turn = 0, pitch = 0, roll = 0, s = 1) => { const cy = Math.cos(turn), sy = Math.sin(turn), cp = Math.cos(pitch), sp = Math.sin(pitch), cr = Math.cos(roll), sr = Math.sin(roll); const R = [cy * cr + sy * sp * sr, cp * sr, -sy * cr + cy * sp * sr, -cy * sr + sy * sp * cr, cp * cr, sy * sr + cy * sp * cr, sy * cp, -sp, cy * cp].map(n => n * s); return new Float32Array([R[0], R[1], R[2], 0, R[3], R[4], R[5], 0, R[6], R[7], R[8], 0, x, y, z, 1]); };

  /* ---------- a world ---------- */
  const CH = 80, COLS = [0, 3, 7, 7.6, 12, 18, 26, 36, 48, 62, 80, 104, 140, 190, 260];
  /* plan: { line(z), high(z), ground(d, z) (height above high(z)), paint(d, z, y) -> color, long, things(z0, z1, shapes, world) for scenery,
     solids: [{ d, w, z0, z1, y0, y1, under, color, side }], bumps: [{ d, z, r, h }], sky(z) -> { s0, s1, s2, sun color, tint, star }, water, waves } */
  function open(root, plan) {
    if (!start()) return null;
    const chunks = new Map(), pics = new Map(), models = [], dots = [], sprites = [], off = plan.cols || [...COLS.slice(1).reverse().map(n => -n), ...COLS];
    let W = 0, H = 0, ratio = 1, time = 0, view = null, eye = [0, 0, 0], right = [1, 0, 0], ahead = [0, 0, 1], lens = 1;
    const solids = new Map(), bumps = new Map(), put = (map, z0, z1, o) => { for (let i = Math.floor(z0 / CH); i <= Math.floor(z1 / CH); i++) (map.get(i) || map.set(i, []).get(i)).push(o); };
    plan.solids?.forEach(o => put(solids, o.z0, o.z1, o)); plan.bumps?.forEach(o => put(bumps, o.z - o.r, o.z + o.r, o));
    const buffer = (data, use = gl.STATIC_DRAW) => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, data, use); return b; };
    const topOf = (o, z) => plan.high(z) + o.y0 + (o.y1 - o.y0) * hold((z - o.z0) / (o.z1 - o.z0), 0, 1);
    const land = (d, z) => plan.high(z) + plan.ground(d, z);
    // The highest thing to stand on at x, z that isn't above y.
    function floor(x, z, y = 1e9) {
      const d = x - plan.line(z);
      let best = land(d, z), what = null;
      for (const o of solids.get(Math.floor(z / CH)) || []) if (z >= o.z0 && z <= o.z1 && Math.abs(d - o.d) <= o.w / 2) { const t = topOf(o, z); if (t <= y && t > best) { best = t; what = o; } }
      return { y: best, what };
    }
    // Something in the way at x, z with their feet at y.
    function wall(x, z, y, r = .7) {
      const d = x - plan.line(z), i = Math.floor(z / CH);
      for (const o of solids.get(i) || []) { if (o.gone || z < o.z0 - r || z > o.z1 + r || Math.abs(d - o.d) > o.w / 2 + r) continue; const t = topOf(o, z), b = o.under === undefined ? -1e9 : t - o.under; if (t > y + 1.3 && b < y + 1.4) return { o, side: Math.sign(d - o.d) || 1 }; }
      for (const o of bumps.get(i) || []) if (!o.gone && Math.hypot(d - o.d, z - o.z) < o.r + r && y < plan.high(o.z) + plan.ground(o.d, o.z) + o.h) return { o, side: Math.sign(d - o.d) || 1 };
      return null;
    }
    function build(i) {
      const s = shapes(), z0 = i * CH, step = plan.step || 5, rows = CH / step, P0 = (j, r) => { const z = z0 + r * step, d = off[j], y = land(d, z); return [plan.line(z) + d, y, z, d]; };
      let line = off.map((_, j) => P0(j, 0));
      for (let r = 0; r < rows; r++) { const next = off.map((_, j) => P0(j, r + 1)); for (let j = 0; j < off.length - 1; j++) { const a = line[j], b = line[j + 1], c = next[j + 1], d = next[j], m = (a[3] + b[3]) / 2, z = z0 + (r + .5) * step; const col = plan.paint(m, z, (a[1] + c[1]) / 2, (Math.max(a[1], b[1], c[1], d[1]) - Math.min(a[1], b[1], c[1], d[1])) / Math.max(4, off[j + 1] - off[j])); const j1 = 1 + (hash(j * 3.3, i * 16 + r) - .5) * .09, col2 = col.map(v => v * j1); s.tri(a, d, c, col2, col[3] || 0); s.tri(a, c, b, col, col[3] || 0); } line = next; }
      for (const o of solids.get(i) || []) solid(s, o, Math.max(o.z0, z0), Math.min(o.z1, z0 + CH));
      plan.things?.(z0, z0 + CH, s, world);
      return { vbo: buffer(s.data), n: s.count };
    }
    // One built thing: a ramp, a bridge, a roof. It follows the line, so it's made in short pieces.
    function solid(s, o, a, b) {
      const n = Math.max(1, Math.ceil((b - a) / 5)), top = o.color || hex('#8a8f9c'), side = o.side || top.map(v => v * .8), at = (z, q, y) => [plan.line(z) + o.d + q * o.w / 2, y, z];
      const low = z => o.under !== undefined ? topOf(o, z) - o.under : Math.min(topOf(o, z) - .2, Math.min(land(o.d - o.w / 2, z), land(o.d + o.w / 2, z)) - 1);
      for (let i = 0; i < n; i++) {
        const z = a + (b - a) * i / n, Z = a + (b - a) * (i + 1) / n, t = topOf(o, z), T = topOf(o, Z), l = low(z), L = low(Z);
        s.quad(at(z, -1, t), at(Z, -1, T), at(Z, 1, T), at(z, 1, t), top);
        if (o.stripe) { const w = .06, m = o.stripe; if ((Math.floor(z / 5)) % 2 || o.solidStripe) s.quad(at(z, -w, t + .04), at(Z, -w, T + .04), at(Z, w, T + .04), at(z, w, t + .04), m, .35); for (const q of [-.93, .93]) s.quad(at(z, q - .03, t + .04), at(Z, q - .03, T + .04), at(Z, q + .03, T + .04), at(z, q + .03, t + .04), m, .35); }
        s.quad(at(z, -1, l), at(Z, -1, L), at(Z, -1, T), at(z, -1, t), side); s.quad(at(z, 1, t), at(Z, 1, T), at(Z, 1, L), at(z, 1, l), side);
        if (o.under !== undefined) s.quad(at(z, -1, l), at(z, 1, l), at(Z, 1, L), at(Z, -1, L), side);
      }
      if (a === o.z0) s.quad(at(a, -1, low(a)), at(a, -1, topOf(o, a)), at(a, 1, topOf(o, a)), at(a, 1, low(a)), side);
      if (b === o.z1) s.quad(at(b, 1, low(b)), at(b, 1, topOf(o, b)), at(b, -1, topOf(o, b)), at(b, -1, low(b)), side);
      o.build?.(s, o, a, b, topOf);
    }
    const seaGrid = () => { const a = [], n = 40, q = 16; for (let i = -n; i < n; i++) for (let j = -n; j < n; j++) { const x = i * q, z = j * q; a.push(x, z, x, z + q, x + q, z + q, x, z, x + q, z + q, x + q, z); } return new Float32Array(a); };
    const sea = plan.water === undefined ? null : { data: seaGrid() }; if (sea) { sea.vbo = buffer(sea.data); sea.n = sea.data.length / 2; }
    const full = buffer(new Float32Array([-1, -1, 3, -1, -1, 3])), loose = gl.createBuffer();
    const fogged = (p, s) => { gl.uniform3fv(p.u.fc, s.s0); gl.uniform2fv(p.u.fr, plan.fog || [90, 400]); };
    function size() {
      const b = root.getBoundingClientRect(); if (!b.width || !b.height) return;
      ratio = Math.min(world.sharp, devicePixelRatio || 1); const w = Math.round(b.width * ratio), h = Math.round(b.height * ratio);
      if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; } [W, H] = [w, h];
    }
    // A picture made of a canvas, kept on the chip. The same key gives the same one.
    function picture(key, source) {
      if (pics.has(key)) return pics.get(key);
      const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(source, 0, 0, 256, 256);
      const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c); gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      pics.set(key, t); return t;
    }
    const shadeOf = () => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 4, 32, 32, 31); g.addColorStop(0, 'rgba(16,14,40,.62)'); g.addColorStop(1, 'rgba(16,14,40,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return c; };
    const world = {
      sharp: 1.6, floor, wall, land, hash, noise, topOf, plan, shapes,
      model(make) { const s = shapes(); make(s); return { vbo: buffer(s.data), n: s.count }; },
      // A shape that's different every time it's drawn.
      remake(model, make) { const s = shapes(); make(s); gl.bindBuffer(gl.ARRAY_BUFFER, model.vbo); gl.bufferData(gl.ARRAY_BUFFER, s.data, gl.DYNAMIC_DRAW); model.n = s.count; },
      // Makes the land between z0 and z1 again, after its height or color changed.
      redo(z0, z1) { for (let i = Math.floor(z0 / CH); i <= Math.floor(z1 / CH); i++) if (chunks.has(i)) { gl.deleteBuffer(chunks.get(i).vbo); chunks.set(i, build(i)); } },
      // Things to draw this time only. line: a slightly bigger dark copy, seen only from behind, which makes an outline.
      add(model, matrix, tint = null, alpha = 1, line = false) { models.push([model, matrix, tint, alpha, line]); },
      // A flat picture on a wall or the floor. corners: bottom left, bottom right, top right, top left.
      card(look, corners, alpha = 1) { const mid = i => (corners[0][i] + corners[2][i]) / 2; sprites.push({ look, corners, x: mid(0), y: mid(1), z: mid(2), alpha }); },
      // Someone from PokemonPlaces.dress: feet at x, y, z, tall high. flash turns them one color for a moment.
      mon(look, x, y, z, tall, { flip = false, lean = 0, alpha = 1, wide = 1, squash = 1, flash = null, front = 0 } = {}) { if (look) sprites.push({ look, x, y, z, tall, flip, lean, alpha, wide, squash, flash, front }); },
      shadow(x, y, z, r, a = 1) { sprites.push({ flat: true, x, y: y + .08, z, r, alpha: a }); },
      dot(x, y, z, r, color, a = 1) { dots.push(x, y, z, r, color[0], color[1], color[2], a); },
      // Where a place in the world is on the screen: 0-1 across and down, and how far.
      spot(x, y, z) { if (!view) return null; const w = view[3] * x + view[7] * y + view[11] * z + view[15]; if (w < .5) return null; return [(view[0] * x + view[4] * y + view[8] * z + view[12]) / w * .5 + .5, .5 - (view[1] * x + view[5] * y + view[9] * z + view[13]) / w * .5, w]; },
      wave: (x, z) => (plan.water || 0) + (plan.waves || 0) * (Math.sin(x * .11 + time * 1.3) * .5 + Math.sin(z * .13 - time * 1.1 + x * .05) * .5 + Math.sin(x * .31 + z * .23 + time * 2.1) * .16),
      get time() { return time; },
      // from: the camera. at: what it looks at. wide: how much it sees, up and down, in radians.
      draw(dt, from, at, { wide = 1.15, roll = 0, z = at[2] } = {}) {
        time += dt; size(); if (!W) return;
        const sky = plan.sky(z), f = norm(at.map((v, i) => v - from[i])); let r = norm(cross([0, 1, 0], f)), u = cross(f, r); if (roll) { const c = Math.cos(roll), s = Math.sin(roll); [r, u] = [r.map((v, i) => v * c + u[i] * s), u.map((v, i) => v * c - r[i] * s)]; }
        eye = from; right = r; ahead = f; lens = 1 / Math.tan(wide / 2);
        // The camera looks along z here, so x is mirrored to keep right on the right.
        const near = .3, far = 900, a = lens * H / W, look = new Float32Array([-r[0], u[0], -f[0], 0, -r[1], u[1], -f[1], 0, -r[2], u[2], -f[2], 0, dot(r, from), -dot(u, from), dot(f, from), 1]), cam = new Float32Array([-a, 0, 0, 0, 0, lens, 0, 0, 0, 0, (far + near) / (near - far), -1, 0, 0, 2 * far * near / (near - far), 0]);
        view = mul(cam, look);
        gl.viewport(0, 0, W, H); gl.clear(gl.DEPTH_BUFFER_BIT); gl.disable(gl.BLEND); gl.disable(gl.DEPTH_TEST);
        for (let i = 0; i < 4; i++) gl.disableVertexAttribArray(i); gl.enableVertexAttribArray(0);
        let p = P.sky; gl.useProgram(p.p); gl.bindBuffer(gl.ARRAY_BUFFER, full); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
        gl.uniform3fv(p.u.X, r.map(v => v / a)); gl.uniform3fv(p.u.Y, u.map(v => v / lens)); gl.uniform3fv(p.u.Z, f); for (const key of ['s0', 's1', 's2']) gl.uniform3fv(p.u[key], sky[key]); gl.uniform3fv(p.u.sun, norm(sky.at || [.2, .13, 1])); gl.uniform3fv(p.u.sc, sky.sun); gl.uniform1f(p.u.t, time); gl.uniform1f(p.u.star, sky.star || 0); gl.drawArrays(gl.TRIANGLES, 0, 3);
        gl.enable(gl.DEPTH_TEST); gl.depthMask(true);
        // The land: what's near is made as it's reached, one piece at a time after the first look.
        const now = Math.floor(from[2] / CH), reach = plan.reach || 6; let made = 0;
        for (let i = now - 1; i <= now + reach; i++) if (!chunks.has(i) && (made < 1 || time < .3)) { chunks.set(i, build(i)); made++; }
        for (const [i, c] of chunks) if (i < now - 2 || i > now + reach + 2) { gl.deleteBuffer(c.vbo); chunks.delete(i); }
        p = P.mesh; gl.useProgram(p.p); gl.enableVertexAttribArray(p.c); fogged(p, sky); gl.uniformMatrix4fv(p.u.v, false, view); gl.uniform1f(p.u.ca, plan.ripple || 0); gl.uniform1f(p.u.t, time);
        const mesh = (o, m, tint, alpha = 1) => { gl.uniformMatrix4fv(p.u.m, false, m); gl.uniform3fv(p.u.tint, tint || sky.tint); gl.uniform1f(p.u.a, alpha); gl.bindBuffer(gl.ARRAY_BUFFER, o.vbo); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 16, 0); gl.vertexAttribPointer(p.c, 4, gl.UNSIGNED_BYTE, true, 16, 12); gl.drawArrays(gl.TRIANGLES, 0, o.n); };
        for (const c of chunks.values()) mesh(c, ONE); models.filter(m => m[3] >= 1 && !m[4]).forEach(m => mesh(...m));
        if (models.some(m => m[4])) { gl.enable(gl.CULL_FACE); gl.frontFace(gl.CW); gl.cullFace(gl.FRONT); models.filter(m => m[4]).forEach(m => mesh(...m)); gl.disable(gl.CULL_FACE); }
        if (sea) { p = P.sea; gl.useProgram(p.p); fogged(p, sky); gl.uniformMatrix4fv(p.u.v, false, view); gl.uniform3fv(p.u.e, from); gl.uniform1f(p.u.t, time); gl.uniform1f(p.u.h, plan.water); gl.uniform1f(p.u.w, plan.waves || 0); gl.uniform3fv(p.u.lo, sky.lo || hex('#1f5f8c')); gl.uniform3fv(p.u.hi, sky.hi || sky.s0); gl.uniform3fv(p.u.sun, norm(sky.at || [.2, .13, 1])); gl.uniform3fv(p.u.sc, sky.sun); gl.bindBuffer(gl.ARRAY_BUFFER, sea.vbo); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); for (let i = 1; i < 4; i++) gl.disableVertexAttribArray(i); gl.drawArrays(gl.TRIANGLES, 0, sea.n); }
        gl.enable(gl.BLEND);
        // Shadows, then everyone, from the back.
        p = P.pic; gl.useProgram(p.p); fogged(p, sky); gl.uniformMatrix4fv(p.u.v, false, view); gl.enableVertexAttribArray(p.c); gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE);
        const face = norm([right[0], 0, right[2]]);
        sprites.forEach(o => { o.far = (o.x - from[0]) * f[0] + (o.y - from[1]) * f[1] + (o.z - from[2]) * f[2] - (o.front || 0); });
        sprites.sort((A, B) => !!B.flat - !!A.flat || B.far - A.far).forEach(o => {
          if (o.far < .4 && !o.front) return;
          let q; const T = o.flat ? [0, 0, 1, 0, 1, 1, 0, 1] : null;
          if (o.flat) { gl.depthMask(false); q = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => { const x = o.x + i * o.r, zz = o.z + j * o.r; return [x, o.y, zz]; }); gl.bindTexture(gl.TEXTURE_2D, picture('shade', world.shade ||= shadeOf())); gl.uniform4f(p.u.a, 0, 0, 0, o.alpha); }
          else {
            gl.depthMask(true); const [x0, y0, x1, y1] = o.look.box, full_ = o.look.art.width * 1.5, s = (o.tall || 1) / Math.max(x1 - x0, y1 - y0), w = (x1 - x0) * s * o.wide / 2, h = (y1 - y0) * s * o.squash, c = Math.cos(o.lean || 0), n = Math.sin(o.lean || 0), at = (i, j) => { const X = i * w, Y = j * h, a = X * c + Y * n, b = Y * c - X * n; return [o.x + face[0] * a, o.y + b, o.z + face[2] * a]; };
            q = o.corners || [at(-1, 0), at(1, 0), at(1, 1), at(-1, 1)]; const U0 = x0 / full_, U1 = x1 / full_, V0 = 1 - y1 / full_, V1 = 1 - y0 / full_; o.uv = o.flip ? [U1, V0, U0, V0, U0, V1, U1, V1] : [U0, V0, U1, V0, U1, V1, U0, V1];
            gl.bindTexture(gl.TEXTURE_2D, picture(o.look, o.look.art)); if (o.flash) gl.uniform4f(p.u.a, ...o.flash, 1.6); else gl.uniform4f(p.u.a, 0, 0, 0, o.alpha);
          }
          const t = T || o.uv, d = new Float32Array([0, 1, 2, 0, 2, 3].flatMap(i => [...q[i], t[i * 2], t[i * 2 + 1]]));
          gl.bindBuffer(gl.ARRAY_BUFFER, loose); gl.bufferData(gl.ARRAY_BUFFER, d, gl.STREAM_DRAW); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 20, 0); gl.vertexAttribPointer(p.c, 2, gl.FLOAT, false, 20, 12); gl.drawArrays(gl.TRIANGLES, 0, 6);
        });
        gl.depthMask(false); if (models.some(m => m[3] < 1)) { p = P.mesh; gl.useProgram(p.p); gl.enableVertexAttribArray(p.c); models.filter(m => m[3] < 1).forEach(m => mesh(...m)); }
        if (dots.length) { p = P.dot; gl.useProgram(p.p); gl.uniformMatrix4fv(p.u.v, false, view); gl.uniform1f(p.u.z, H * lens); gl.enableVertexAttribArray(p.c); gl.bindBuffer(gl.ARRAY_BUFFER, loose); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(dots), gl.STREAM_DRAW); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 32, 0); gl.vertexAttribPointer(p.c, 4, gl.FLOAT, false, 32, 16); gl.drawArrays(gl.POINTS, 0, dots.length / 8); }
        gl.depthMask(true); models.length = dots.length = sprites.length = 0;
      },
      close() { chunks.forEach(c => gl.deleteBuffer(c.vbo)); pics.forEach(t => gl.deleteTexture(t)); chunks.clear(); pics.clear(); canvas.remove(); }
    };
    root.prepend(canvas);
    size();
    return world;
  }
  return { open, hex, mix, hold, smooth, noise, hash, place, SUN };
})();
