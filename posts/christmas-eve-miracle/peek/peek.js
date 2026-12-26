// Peek or wait. PEEK.open(host, done, from) builds everything inside host and calls done({ peeked }) when she leaves.
//   from: 'one', 'two' or 'three' plays that present's level alone, and 'won1', 'won2' or 'won3' is that present once its level is cleared. Both end with done({ won: 0, 1 or 2 }).
//   'play' runs all three levels in a row, 'choice' (default) asks first, and 'end' is the last screen of those
// Every present starts out wrapped. After a level she can open it: it asks twice, and then for the password, which only David has.
// The names and the models are in gifts.js. Without that file the presents simply stay wrapped.
// PEEK.at is where she is right now, and open() takes the same names, so she can come back to it. PEEK.opened remembers which ones she has opened.
// Lines come from WORDS (see LINES.md); a missing one shows as an empty dashed box. Needs three, models, music.
(() => {
const T = THREE, M = MODELS, PI = Math.PI, TAU = PI * 2, clamp = T.MathUtils.clamp, lerp = T.MathUtils.lerp, ease = (u, a = 0, b = 1) => T.MathUtils.smoothstep(u, a, b), R = (a = 1, b = 0) => b + Math.random() * (a - b);
const HEART = 'M12 21C5 15 2 11.500 2 7.800 2 4.800 4.300 3 6.800 3 9 3 11 4.200 12 6.200 13 4.200 15 3 17.200 3 19.700 3 22 4.800 22 7.800 22 11.500 19 15 12 21z', STAR = 'M12 1.500l3.200 6.900 7.500.9-5.500 5.100 1.500 7.400L12 18.100l-6.700 3.700 1.500-7.400L1.300 9.300l7.500-.9z', FLAKE = 'M11 1h2v22h-2zM1.970 7.370l1-1.730 19.060 11-1 1.730zM21.030 5.640l1 1.730-19.060 11-1-1.730z';
const SPARK = 'M12 0C13 9 15 11 24 12 15 13 13 15 12 24 11 15 9 13 0 12 9 11 11 9 12 0z', PEAK = 'M0 21L8.500 5l4.500 8 3-4.500L24 21z', GHOST = 'M4 22V11a8 8 0 0 1 16 0v11l-2.700-2.500L14.600 22 12 19.500 9.400 22l-2.700-2.500zM9 9.500a1.500 1.900 0 1 0 .01 0zM15 9.500a1.500 1.900 0 1 0 .01 0z';
const FLAME = 'M12 1.500C13 7 19 9 19 15a7 7 0 0 1-14 .5C5 12 7.500 11 8 7.500 9.500 8.500 10 10 10.300 11 11.800 8 11.500 5 12 1.500z', LEAF = 'M3 21C1 9 9 3 22 2c1 12-6 20-15 17l-3 3z', DROP = 'M12 1.500C16 8 19 11 19 15.500a7 7 0 0 1-14 0C5 11 8 8 12 1.500z', BOLT = 'M14 1L4 13.500h6.500L8 23 20 9.500h-6.500z';
// Paper, its lighter print, and the ribbon, for each present
const PAPER = [{ a: '#ff8fb8', print: '#ffffff', path: HEART }, { a: '#5f8be8', print: '#ffffff', path: SPARK }, { a: '#f7b92c', print: '#fff3b8', path: BOLT }];
// Each level hints at its present without showing it. map: one letter per block, from skins [paper, print, picture]
// F is a fire block (only an ice ball breaks it), I is an ice block (only a fire ball breaks it)
const THEMES = [
  { sky: ['#8a2f66', '#f07fab', '#ffe3ee'], fall: ['#ffffff', 'petal'], veil: '#fff3f8', back: '#ffc2d9', top: 'wings', skins: { a: ['#ffffff', '#ffc9dc', HEART], b: ['#ffeaf2', '#ffb6d0', HEART], x: ['#ff8fb8', '#ffd6e5', HEART], y: ['#f7709f', '#ffc2d7', HEART] },
    map: ['abababa', 'bxyaxyb', 'xyxyxyx', 'yxIIIxy', 'axyIyxa', 'baxyxab', 'abayaba', 'bababab', 'abababa'] },
  // L and K come and go in turn, like far-off flashes. They can only be hit while they are there
  { sky: ['#1b2f7a', '#5f9be0', '#ffc9a0'], fall: ['#ffffff', 'flash'], veil: '#eef0ff', back: '#cfd8ff', top: 'clouds', nature: true, skins: { a: ['#6f8fe8'], b: ['#8aa2f0'], c: ['#f7a3c0'], d: ['#ffbd9c'], s: ['#ffc933'], w: ['#ffffff'], m: ['#7a5bb8'], n: ['#6a4ca6'], g: ['#3fa984'], h: ['#53bd94'] },
    map: ['aLabaKb', 'baKassb', 'cwcLssK', 'mwmcdLd', 'nLnmwcd', 'mnKnmwn', 'nmnLnmK', 'gKghgLg', 'hghghgh'] },
  // Every block has an element, see TYPES. So does every ball: some power-ups turn all of them into one element, and the ones with a plus add a ball of that element
  { sky: ['#0f3a4a', '#2f8f7a', '#ffe08a'], fall: ['#f4ff9a', 'firefly'], veil: '#f1ffe0', back: '#c9f0c0', top: 'grass', skins: {}, types: { F: 'fire', W: 'water', G: 'grass', E: 'electric', D: 'ground', H: 'ghost' }, first: 'fire',
    map: ['HHEEEHH', 'HHWEWHH', 'EEWWWEE', 'DDDWDDD', 'FFDDDFF', 'FFFDFFF', 'WFFGFFW', 'WWGGGWW', 'WGGGGGW'] }];
// The elements. strong: broken in one hit by this ball. weak: takes four. Anything else takes two
const TYPES = {
  fire: { name: 'Fire ball', color: '#f0561d', print: '#ffe27a', path: FLAME, strong: ['grass'], weak: ['fire', 'water'] },
  water: { name: 'Water ball', color: '#3f8ff0', print: '#c4e4ff', path: DROP, strong: ['fire', 'ground'], weak: ['water', 'grass'] },
  grass: { name: 'Grass ball', color: '#3fae5a', print: '#c2f2b8', path: LEAF, strong: ['water', 'ground'], weak: ['grass', 'fire'] },
  electric: { name: 'Electric ball', color: '#ffc21f', print: '#fff6c4', path: BOLT, strong: ['water'], weak: ['electric', 'grass', 'ground'] },
  ground: { name: 'Ground ball', color: '#a8713f', print: '#f0d2a8', path: PEAK, strong: ['fire', 'electric'], weak: ['grass'] },
  ghost: { name: 'Ghost ball', color: '#7a55c8', print: '#e2d2ff', path: GHOST, strong: ['ghost'], weak: [] } };
const POWER = { ...TYPES, ice: { name: 'Ice ball', color: '#3aa8e8', path: FLAKE },  three: { name: 'Three balls', color: '#d62f72' }, wide: { name: 'Wide', color: '#1f8c86' }, big: { name: 'Giant ball', color: '#e87817' } };
const GLOW = { fire: ['#ff6a2a', '#ff5a1a'], ice: ['#7fdcff', '#58c8ff'], water: ['#5aa8ff', '#2f7dff'], grass: ['#6fe07a', '#3fd05a'], electric: ['#ffe23a', '#ffd21a'], ground: ['#c98a4f', '#d99a5a'], ghost: ['#a97aff', '#8a5aff'], '': ['#ffffff', '#ffffff'] };
const BEATS = { F: 'ice', I: 'fire' };
const COLS = 7, ROWS = 9, BW = 1, BH = .64, FIELD = COLS * BW / 2 + .12, DONE = .16; // the last sixth of the paper tears off by itself

const CSS = `
.pk{position:absolute;inset:0;overflow:hidden;background:#2b1b52;font:18px/1.4 Fredoka,system-ui,sans-serif;color:#59203f;touch-action:none;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}
.pk *{box-sizing:border-box}.pk [hidden]{display:none!important}
.pk canvas{position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:none}
.pk svg{width:26px;height:26px;fill:none;stroke:currentColor;stroke-width:3;stroke-linecap:round;stroke-linejoin:round;display:block}
.pk button{font:600 17px/1.25 Fredoka,system-ui,sans-serif;min-height:52px;padding:10px 16px;text-align:center;color:#59203f;background:#ffd9e2;border:0;border-radius:16px;touch-action:manipulation}
.pk button.go{background:#d62f72;color:#fff}.pk button:focus-visible{outline:3px solid #d62f72;outline-offset:2px}
.pk .skip{position:absolute;top:calc(12px + env(safe-area-inset-top));left:12px;width:48px;height:48px;min-height:0;padding:11px;border-radius:50%;background:#fff3f3}
.pk .count{position:absolute;top:calc(12px + env(safe-area-inset-top));left:50%;transform:translateX(-50%);height:48px;padding:0 14px;display:flex;align-items:center;gap:10px;border-radius:24px;background:#fff3f3;color:#e59ab4}
.pk .count svg{stroke-width:2.500}.pk .count .now{color:#d62f72}.pk .count .open{color:#d62f72;fill:#ffce6b}
.pk .hint{position:absolute;left:16px;right:16px;width:fit-content;margin:auto;padding:9px 18px;border-radius:20px;background:#2b1b52cc;color:#fff;font-weight:600;text-align:center;pointer-events:none}
.pk .chip{position:absolute;left:50%;transform:translateX(-50%);bottom:calc(10px + env(safe-area-inset-bottom));height:40px;padding:0 14px;display:flex;align-items:center;gap:8px;border-radius:20px;background:#2b1b52cc;pointer-events:none}.pk .chip svg{width:24px;height:24px;fill:currentColor;stroke:none}.pk .many{gap:5px}.pk .many svg{width:20px;height:20px}.pk .chip svg.to{width:16px;height:16px;fill:none;stroke:#fff;stroke-width:3}
.pk .flash{position:absolute;inset:0;background:#fff;opacity:0;pointer-events:none}
.pk .fade{position:absolute;inset:0;background:#2b1b52;opacity:0;pointer-events:none;transition:opacity .3s}.pk .fade.on{opacity:1}
.pk .box{position:absolute;left:12px;right:12px;bottom:calc(12px + env(safe-area-inset-bottom));max-width:600px;margin:auto;padding:18px;background:#fff3f3;border-radius:24px;box-shadow:0 10px 30px #1a0d3588}
.pk .box h2{margin:0 0 8px;font:600 24px/1.2 Fredoka,system-ui,sans-serif;color:#d62f72;text-align:center;text-wrap:balance}
.pk .box p{margin:0;white-space:pre-line}
.pk .picks{display:grid;gap:8px;margin-top:14px}
.pk input{width:100%;min-height:54px;padding:8px 16px;border:3px solid #ffc2d0;border-radius:16px;background:#fff;color:#59203f;font:600 21px/1.2 Fredoka,system-ui,sans-serif;text-align:center;-webkit-user-select:text;user-select:text;touch-action:manipulation}.pk input:focus{outline:0;border-color:#d62f72}
@media(max-height:520px) and (orientation:landscape){.pk .box{left:auto;right:14px;top:66px;bottom:auto;width:min(380px,46vw)}}
.pk .box .wrong{color:#b3123a;font-weight:600;text-align:center}.pk .no{animation:pkno .4s}@keyframes pkno{20%,60%{transform:translateX(-10px)}40%,80%{transform:translateX(10px)}}`;
const BOX = '<svg viewBox="0 0 26 26"><path d="M4 11h18v11H4zM3 7h20v4H3zM13 7v15M13 7C8 7 7 2 10 2s3 5 3 5 0-5 3-5 2 5-3 5"/></svg>';

// A wrapped present that says nothing about what is in it. All three are the same size
const wrapped = (p, i, s) => { const g = M.group(p), P = PAPER[i], W = '#fff3f3', map = paper(P.a, P.print, P.path), body = M.put(g, square(M.rounded(s, s * .82, s, .1), s, s * .82), new T.MeshStandardMaterial({ map, roughness: .5 })); body.receiveShadow = false; M.box(g, s * .2, s * .84, s * 1.03, W, 0, 0, 0, .03); const top = g.userData.lid = M.group(g), lid = M.box(top, s * 1.1, s * .22, s * 1.1, P.a, 0, s * .44, 0, .06); M.box(top, s * .22, s * .24, s * 1.12, W, 0, s * .44, 0, .03); lid.castShadow = false; bow(top, s * .42).position.set(0, s * .56, 0); return g; };
const bow = (p, s) => { const g = M.group(p), W = '#fff3f3'; for (const k of [-1, 1]) { const l = M.ball(g, s * .5, W, k * s * .52, s * .28, 0); l.scale.set(1, .62, .5); l.rotation.z = k * .45; const t = M.box(g, s * .26, s * .8, s * .12, W, k * s * .32, -s * .3, .05, .03); t.rotation.z = k * .5; } M.ball(g, s * .24, W, 0, s * .16, s * .12); return g; };
// The pattern sits flat on the front of a rounded box
const square = (g, w, h) => { const p = g.attributes.position, u = g.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, p.getX(i) / w + .5, p.getY(i) / h + .5); return g; };
const paper = (a, print, path, one) => M.tex(256, one ? 164 : 210, (c, w, h) => { c.fillStyle = a; c.fillRect(0, 0, w, h); c.fillStyle = print; const P = new Path2D(path), at = (x, y, s) => { c.save(); c.translate(x, y); c.scale(s, s); c.translate(-12, -12); c.fill(P); c.restore(); }; if (one) return at(w / 2, h / 2, path === HEART || path === STAR ? 3.600 : 4.800); for (let i = 0; i < 5; i++) for (let j = 0; j < 4; j++) at(i * 64 + (j % 2) * 32, 28 + j * 52, 1.300); });
// One of the three as it is now, wrapped or opened, about 1 tall and standing on the ground. For the dance at the end
function present(p, i, open) { const G = (window.PEEK_GIFTS || [])[i] || {}, g = M.group(p), inner = M.group(g); if (open && G.build) G.build(inner); else g.userData.lid = wrapped(inner, i, 1).userData.lid; const b = new T.Box3().setFromObject(inner), c = b.getCenter(new T.Vector3()), k = open && G.build ? 1.3 / Math.max(b.max.y - b.min.y, (b.max.x - b.min.x) * .85) : 1; inner.scale.setScalar(k); inner.position.set(-c.x * k, -b.min.y * k, -c.z * k); g.userData.name = open && G.name || ''; return g; }

function open(host, done, from = 'choice') {
  const alone = /^(one|two|three|won[123])$/.test(from);
  const el = (tag, cls, html = '', parent = root) => { const e = document.createElement(tag); if (cls) e.className = cls; e.innerHTML = html; if (parent) parent.append(e); return e; };
  const root = el('div', 'pk', '', null); host.append(root); el('style').textContent = CSS;
  const canvas = el('canvas'), count = el('div', 'count'), hint = el('div', 'hint'), chip = el('div', 'chip'), flash = el('div', 'flash'), fade = el('div', 'fade'), panel = el('section', 'box'), skip = el('button', 'skip', '<svg viewBox="0 0 26 26"><path d="M6 6l9 7-9 7zM20 6v14"/></svg>');
  skip.setAttribute('aria-label', 'Skip this level'); panel.setAttribute('aria-live', 'polite'); count.setAttribute('role', 'img'); chip.hidden = count.hidden = hint.hidden = panel.hidden = skip.hidden = true;
  let renderer; try { renderer = new T.WebGLRenderer({ canvas, antialias: true }); } catch (e) { root.remove(); done({ peeked: false }); return; }
  Object.assign(renderer, { toneMapping: T.ACESFilmicToneMapping, toneMappingExposure: 1.18 }); renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap;
  const fx = k => window.SOUND && SOUND.fx(k), was = window.SOUND && SOUND.playing;
  let rung = 0; const bell = n => { const ac = window.SOUND && SOUND.on && SOUND.context; if (!ac || ac.currentTime - rung < .035) return; rung = ac.currentTime; const f = 523 * 2 ** (([0, 2, 4, 7, 9][n % 5] + 12 * Math.min(2, n / 5 | 0)) / 12); for (const [k, g, d] of [[1, .13, .5], [3, .035, .2]]) { const o = ac.createOscillator(), a = ac.createGain(); o.frequency.value = f * k; a.gain.setValueAtTime(g, rung); a.gain.exponentialRampToValueAtTime(.0001, rung + d); o.connect(a).connect(ac.destination); o.start(); o.stop(rung + d); } };

  // ---- The place: a snowy night, with everything facing the camera around z = 0
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(28, 1, 1, 90); const sky = ([a, b, z]) => { if (scene.background) scene.background.dispose(); scene.background = M.tex(16, 512, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, a); g.addColorStop(.6, b); g.addColorStop(1, z); c.fillStyle = g; c.fillRect(0, 0, w, h); }); }, NIGHT = ['#1d1246', '#5a2f86', '#c2578f']; let fall = 'snow';
  const key = new T.DirectionalLight('#ffe6d0', 1.9); key.position.set(-5, 8, 14); key.castShadow = true; key.shadow.mapSize.set(1024, 1024); Object.assign(key.shadow.camera, { left: -6, right: 6, top: 8, bottom: -9, near: 1, far: 34 }); key.shadow.normalBias = .04; key.shadow.camera.updateProjectionMatrix(); scene.add(new T.HemisphereLight('#ffe6f0', '#8a5aa0', 1.65), key, key.target);
  const snow = new T.InstancedMesh(new T.CircleGeometry(.07, 20), new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: .75 }), 110), flakes = Array.from({ length: 110 }, () => [R(14, -14), R(10, -10), R(-4, -12), R(1.5, .6), R(TAU)]), dummy = new T.Object3D();
  scene.add(snow); snow.frustumCulled = false;
  const rays = new T.Mesh(new T.CircleGeometry(7, 48), new T.MeshBasicMaterial({ transparent: true, depthWrite: false, opacity: 0, map: M.tex(512, 512, (c, w) => { c.translate(w / 2, w / 2); for (let i = 0; i < 14; i++) { const g = c.createRadialGradient(0, 0, 20, 0, 0, w / 2); g.addColorStop(0, '#fff3c9ff'); g.addColorStop(1, '#ffce6b00'); c.fillStyle = g; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, w / 2, i / 14 * TAU, (i + .5) / 14 * TAU); c.fill(); } }) })); rays.position.z = -3.4; scene.add(rays); sky(NIGHT); const mood = (colors, color, kind) => { sky(colors); snow.material.color.set(color); fall = kind; };
  const bits = Array.from({ length: 90 }, (_, i) => { const o = M.put(scene, new T.OctahedronGeometry(.09), M.glow(['#ffd34d', '#ff8fbd', '#7fe0ff', '#ffffff'][i % 4], 1.1)); o.castShadow = false; o.visible = false; o.userData = { v: new T.Vector3(), life: 0 }; return o; }); let bit = 0;
  const burst = (x, y, z, n, k = 1) => { for (let i = 0; i < n; i++) { const o = bits[bit++ % bits.length], a = R(TAU), s = R(5, 1.500) * k; o.visible = true; o.position.set(x, y, z); o.userData.v.set(Math.cos(a) * s, Math.sin(a) * s, R(2)); o.userData.life = R(.9, .4); } };

  // ---- State. The field runs from floor to roof; top and low follow the shape of the screen
  const S = { mode: 'wait', t: 0, clock: 0, round: 0, x: 0, want: 0, wide: 0, big: 0, run: 0, quiet: 0, shake: 0, hits: 0, spun: 0 };
  let top = 6, low = -4.500, mid = 1.300, wall = null, gift = null, shut = false, after = [], presents = null, shelf = null;
  const later = (t, f) => after.push({ t, f }), wipe = f => { S.mode = 'wait'; fade.classList.add('on'); later(.32, () => { f(); fade.classList.remove('on'); }); };
  const say = (text, y) => { hint.hidden = !text; hint.textContent = text || ''; if (text) hint.style.top = spot(y) + 'px'; }, spot = y => { const v = new T.Vector3(0, y, 0).project(cam); return (1 - v.y) / 2 * (root.clientHeight || 1); };
  const tally = (n, open) => { count.innerHTML = BOX.repeat(3); [...count.children].forEach((s, i) => s.setAttribute('class', i < n || (i === n && open) ? 'open' : i === n ? 'now' : '')); count.setAttribute('aria-label', (n + (open ? 1 : 0)) + ' of 3 levels cleared'); };

  // ---- Words
  const visits = {}, node = k => { const l = (window.WORDS || {})[k]; if (!l || !l.length) return null; const i = Math.min(visits[k] || 0, l.length - 1); visits[k] = (visits[k] || 0) + 1; return typeof l[i] === 'string' ? { thought: l[i] } : l[i]; };
  const box = (title, key, picks, o = node(key)) => {
    if (!title && picks.length === 1 && !(o && (o.thought || (o.choices || []).some(c => c.say)))) return picks[0][1](); // nothing written yet
    panel.innerHTML = ''; panel.hidden = false; panel.classList.remove('no'); if (title) el('h2', '', '', panel).textContent = title; const p = el('p', '', '', panel); p.textContent = o && o.thought || ''; p.hidden = !(o && o.thought);
    const q = el('div', 'picks', '', panel); if (!title && p.hidden) q.style.marginTop = 0; const add = (label, f, go) => { const b = el('button', go ? 'go' : '', '', q); b.textContent = label; b.onclick = () => { if (S.mode !== 'talk') return; fx('click'); f(); }; };
    const own = picks.length === 1 && o ? (o.choices || []).filter(c => c.say) : []; if (own.length) for (const c of own) add(c.say, () => c.then ? box(title, key, picks, typeof c.then === 'string' ? { thought: c.then } : c.then) : picks[0][1]()); else picks.forEach(([label, f, go]) => add(label, f, go)); S.mode = 'talk';
  };

  // ---- 1. The choice
  function choice() {
    S.t = 0; presents = M.group(scene); for (let i = 0; i < 3; i++) { const g = wrapped(presents, i, 1.750); g.position.set((i - 1) * 2.250, i === 1 ? .55 : -.35, i === 1 ? -.6 : 0); g.rotation.set(.32, (i - 1) * -.25, 0); g.userData.y = g.position.y; }
    S.mode = 'arrive'; fx('jingle'); later(1.300, () => box('', 'peekChoice', [['Peek now', () => { panel.hidden = true; if (window.SOUND) SOUND.play('ballet'); wipe(() => { presents.removeFromParent(); presents = null; round(0); }); }], ['Wait for the surprise', () => { panel.hidden = true; S.mode = 'waits'; S.t = 0; fx('jingle'); burst(0, mid + .5, 1, 40, 1.300); later(1.400, () => box('', 'peekWait', [['Next', () => leave({ peeked: false }), 1]])); }]]));
  }

  // ---- 2. One present: a wall of wrapping paper with the gift behind it
  const bx = c => (c - (COLS - 1) / 2) * BW, by = r => mid + ((ROWS - 1) / 2 - r) * BH, GEO = square(M.rounded(BW, BH, .5, .07), BW, BH);
  const orb = M.tex(64, 64, (c, w) => { const g = c.createRadialGradient(24, 22, 3, 32, 32, 32); g.addColorStop(0, '#ffffff'); g.addColorStop(.5, '#ffe28a'); g.addColorStop(1, '#ffb52e'); c.fillStyle = g; c.fillRect(0, 0, w, w); });
  const halo = M.tex(128, 128, (c, w) => { const g = c.createRadialGradient(64, 64, 8, 64, 64, 64); g.addColorStop(0, '#fff6d0ff'); g.addColorStop(.35, '#ffdf8a88'); g.addColorStop(1, '#ffce6b00'); c.fillStyle = g; c.fillRect(0, 0, w, w); });
  const TOPS = { // what sits on the wall
    wings: p => { const g = M.group(p); for (const k of [-1, 1]) for (let i = 0; i < 6; i++) { const f = M.ball(g, .5, '#fff8fb', k * (.35 + i * .33), .28 + i * .05, -.03 * i); f.scale.set(.32, 1 - i * .06, .2); f.rotation.z = -k * (.35 + i * .17); } return g; },
    clouds: p => { const g = M.group(p); for (const [x, y, s] of [[-2.300, .25, .4], [-1.850, .32, .52], [-1.350, .22, .36], [1.500, .22, .36], [1.950, .3, .46], [2.350, .22, .32]]) M.ball(g, s, M.mat('#ffffff', 1), x, y, 0).scale.z = .5; return g; },
    grass: p => { const g = M.group(p); for (let i = 0; i < 26; i++) { const o = M.put(g, new T.ConeGeometry(.13, .7 + i * 7 % 5 * .1, 5), ['#5fd077', '#3ea35b', '#8fe07a'][i % 3], (i - 12.500) * .268, .22, i % 2 * .2); o.rotation.z = (i * 5 % 7 - 3) * .1; } return g; } };
  const balls = [], drops = [], torn = [], BALL = .2;
  const cane = M.group(scene, 0, 0, 0), stripes = M.tex(128, 32, (c, w, h) => { c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h); c.fillStyle = '#e8285f'; for (let i = -1; i < 5; i++) { c.beginPath(); c.moveTo(i * 32, 0); c.lineTo(i * 32 + 16, 0); c.lineTo(i * 32 + 32, h); c.lineTo(i * 32 + 16, h); c.fill(); } }, [2, 1]);
  const bar = M.put(cane, square(M.rounded(1, .34, .34, .15), 1, .34), new T.MeshStandardMaterial({ map: stripes, roughness: .3 })), caps = [-1, 1].map(() => M.ball(cane, .23, M.mat('#e8285f', .3), 0, 0, 0)); cane.visible = false;
  const posts = [-1, 1].map(s => { const g = M.group(scene, s * (FIELD + .16), 0, 0); for (let i = 0; i < 26; i++) M.ball(g, .09, M.glow(['#ffd34d', '#ff8fbd', '#7fe0ff', '#7ff0a8'][i % 4], 1.100), 0, i * .72 - 9, 0).castShadow = false; g.visible = false; return g; });
  const dog = M.dog(scene, 0, 0, 0); dog.scale.setScalar(1.700); dog.visible = false; const caught = M.put(dog, new T.SphereGeometry(.11, 16, 12), new T.MeshBasicMaterial({ map: orb }), 0, .3, .55);
  const half = () => S.width / 2; S.width = 1.750;
  const ball = (x, y, vx, vy, stuck, kind = THEMES[S.round].types ? S.element : null) => { const g = M.group(scene, x, y, 0), o = M.put(g, new T.SphereGeometry(BALL, 20, 14), new T.MeshBasicMaterial({ map: orb })); o.castShadow = false; const h = new T.Mesh(new T.PlaneGeometry(1.100, 1.100), new T.MeshBasicMaterial({ map: halo, transparent: true, depthWrite: false })); h.position.z = .1; g.add(h); const b = { g, x, y, vx, vy, stuck, kind, r: BALL, off: 0 }; balls.push(b); return b; };
  const clear = () => { for (const l of [balls, drops, torn]) l.splice(0).forEach(o => (o.g || o.m).removeFromParent()); if (wall) { for (const k in wall.skins) { wall.skins[k].map.dispose(); wall.skins[k].dispose(); } wall.g.removeFromParent(); wall = null; } if (gift) { gift.g.removeFromParent(); gift = null; } dog.visible = false; S.run = 0; };
  const GIFTS = () => window.PEEK_GIFTS || [];
  const make = i => { const G = GIFTS()[i] || {}, g = M.group(scene), inner = M.group(g), o = { g, G, inner, t: 0, lid: null }; if (G.build && PEEK.opened[i]) G.build(inner); else { const w = wrapped(inner, i, 3.700); w.position.y = -.75; w.rotation.set(.24, -.32, 0); o.lid = w.userData.lid; } return o; };

  function round(i) {
    clear(); PEEK.at = ['one', 'two', 'three'][i]; S.round = i; S.t = 0; S.hits = 0; S.wide = S.big = S.heat = 0; S.element = THEMES[i].first || null; S.tint = null; S.wait = 0; S.x = S.want = 0; S.quiet = 0; tally(i); count.hidden = alone; skip.hidden = false; panel.hidden = true; cane.visible = true; posts.forEach(p => p.visible = true); rays.material.opacity = 0;
    gift = make(i); gift.g.visible = false; gift.g.position.set(0, mid, -1.700); gift.g.scale.set(.95, .95, .45);
    const P = THEMES[i], g = M.group(scene), skin = (color, print, path, more) => new T.MeshStandardMaterial({ map: paper(color, print || color, path || '', 1), roughness: .42, ...more }), skins = {}; mood(P.sky, ...P.fall); for (const k in P.skins) skins[k] = skin(...P.skins[k]);
    const lit = (color, print, path, k) => { const m = skin(color, print, path); m.emissive.set('#ffffff'); m.emissiveMap = m.map; m.emissiveIntensity = k; return m; }; for (const k in P.types) { const q = TYPES[P.types[k]]; skins[k] = skin(q.color, q.print, q.path); } if (P.nature) for (const k of 'LK') skins[k] = lit('#fff6d8', '#ffb52e', SPARK, .3); if (!P.types) Object.assign(skins, { F: lit('#f0561d', '#ffe27a', FLAME, .55), I: Object.assign(lit('#8fdcff', '#ffffff', FLAKE, .25), { roughness: .08 }), fire: lit('#fff3f3', '#e8501f', FLAME, .3), ice: lit('#fff3f3', POWER.ice.color, FLAKE, .3) });
    const back = M.put(g, new T.PlaneGeometry(COLS * BW, ROWS * BH), new T.MeshStandardMaterial({ roughness: 1, color: P.back }), 0, mid, -2.900); back.castShadow = false; back.scale.setScalar(1.110); back.visible = false;
    const veil = M.put(g, new T.PlaneGeometry(COLS * BW, ROWS * BH), new T.MeshBasicMaterial({ color: P.veil, transparent: true, opacity: .97, depthWrite: false }), 0, mid, -.28); veil.castShadow = veil.receiveShadow = false; veil.visible = false; // tissue over the present, clearer as the blocks go
    wall = { g, skins, back, veil, list: [], bow: TOPS[P.top](g) }; wall.bow.position.set(0, by(0) + BH / 2 + .02, -.35);
    if (P.nature) wall.far = nature(g);
    P.map.forEach((row, r) => [...row].forEach((k, c) => { const m = M.put(g, GEO, skins[k], bx(c), by(r), 0); wall.list.push({ m, c, r, x: bx(c), y: by(r), needs: P.types ? null : BEATS[k], type: P.types && P.types[k], hp: 2, flash: P.nature && 'LK'.includes(k) ? k : null, on: true, jolt: 0, power: null }); }));
    wall.total = wall.list.length; const hide = (kind, from, to, seen) => { const free = wall.list.filter(b => !b.power && !b.needs && !b.flash && b.r >= from && b.r <= to); const b = free[Math.random() * free.length | 0]; b.power = kind; if (seen) b.m.material = skins[kind]; };
    for (const k of ['fire', 'ice']) if (wall.list.some(b => b.needs === k)) { hide(k, 6, 8, 1); hide(k, 2, 6, 1); } hide('three', 7, 8); hide('wide', 6, 8); for (const k of ['big', 'three', 'wide', 'three']) hide(k, 0, 6); // the ones with a flame or a snowflake can be seen, the rest are a surprise
    serve(); if (i < 1 || !S.thrown) say('Drag, then let go to throw', low + 1.500);
  }
  const nature = p => { // mountains, hills and pines a long way behind the wall
    const g = M.group(p, 0, -S.tall * 1.420, -11);
    for (const [x, w, h, c] of [[-6.500, 5, 9, '#7d74c9'], [5.800, 6, 11, '#6f66bd'], [-.5, 5, 7.500, '#8f86d6'], [-15, 6, 10, '#6f66bd'], [15, 6, 9, '#7d74c9']]) { const m = M.put(g, new T.ConeGeometry(w, h, 5), M.mat(c, 1), x, h / 2, 0), t = M.put(g, new T.ConeGeometry(w * .31, h * .31, 5), M.mat('#ffffff', 1), x, h * .85, .05); m.castShadow = t.castShadow = m.receiveShadow = false; }
    for (const [x, y, c] of [[-8, -.4, '#4fb58c'], [7, -.8, '#43a57e'], [0, -1.500, '#5cc49a'], [-20, -1, '#43a57e'], [20, -1, '#4fb58c']]) { const m = M.ball(g, 7, M.mat(c, 1), x, y, 3); m.scale.set(1.500, .42, .4); m.castShadow = false; }
    for (let i = 0; i < 18; i++) { const x = (i - 8.500) * 1.750 + i % 3 * .4, k = .8 + i * 5 % 4 * .18, y = 1 + i * 7 % 3 * .35; M.cyl(g, .1, .12, .6, '#7a4629', x, y, 6).castShadow = false; for (let j = 0; j < 3; j++) M.put(g, new T.ConeGeometry((.75 - j * .17) * k, .95 * k, 9), M.mat(['#1f7a5c', '#2a8a68'][i % 2], 1), x, y + (.6 + j * .55) * k, 6).castShadow = false; }
    return g;
  };
  const serve = () => { balls.forEach(b => b.g.removeFromParent()); balls.length = 0; ball(S.x, low + .45, 0, 0, true); S.mode = 'play'; };
  const speed = () => (7.600 + S.round * .5) * (1 + .22 * Math.min(1, S.hits / 60));
  const throwIt = () => { let any = false; if (S.mode !== 'play') return; for (const b of balls) if (b.stuck) { b.stuck = false; const a = R(.35, -.35) || .2; b.vx = Math.sin(a) * speed(); b.vy = Math.cos(a) * speed(); any = true; } if (any) { S.thrown = true; fx('twang'); say(); } };
  const elementOf = b => b.kind || S.element, CROWD = 4; // no more balls than this at once
  const cheer = (kind, plus) => { say((plus ? '+1 ' : '') + POWER[kind].name, low + 1.500); S.toast = 1.200; };
  const drop = (kind, x, y, plus) => { const p = POWER[kind], g = M.group(scene, x, y, .5), map = M.tex(128, 128, c => { c.fillStyle = p.color; c.fillRect(0, 0, 128, 128); c.strokeStyle = c.fillStyle = '#fff'; c.lineWidth = 11; c.lineCap = c.lineJoin = 'round'; if (p.path) { c.translate(64, 64); c.scale(3.400, 3.400); c.translate(-12, -12); c.fill(new Path2D(p.path)); } else if (kind === 'three') for (const [x, y] of [[64, 42], [42, 80], [86, 80]]) { c.beginPath(); c.arc(x, y, 15, 0, 7); c.fill(); } else if (kind === 'big') { c.beginPath(); c.arc(64, 64, 34, 0, 7); c.fill(); } else c.stroke(new Path2D('M28 64h72M44 46L26 64l18 18M84 46l18 18-18 18')); }); const d = M.put(g, new T.CircleGeometry(.44, 28), new T.MeshBasicMaterial({ map })), rim = M.put(g, new T.TorusGeometry(.45, .06, 8, 32), M.glow('#ffffff', .5)); d.castShadow = rim.castShadow = false; if (plus) { const badge = M.group(g, .36, .36, .06), dot = M.put(badge, new T.CircleGeometry(.25, 24), new T.MeshBasicMaterial({ color: '#ffffff' })), bars = [[.3, .09], [.09, .3]].map(([w, h]) => M.put(badge, new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: '#d62f72' }), 0, 0, .02)); for (const o of [dot, ...bars]) o.castShadow = false; } drops.push({ g, kind, plus, x, y, t: 0 }); };
  const more = () => balls.length < CROWD && !drops.some(o => o.plus) && Math.random() < (balls.length > 1 ? .65 : .55); // whether the next element comes as an extra ball
  function tear(b, vx, vy) {
    b.on = false; S.quiet = 0; S.hits++; bell(S.chain = (S.chain || 0) + 1); if (S.hits % 3 === 1) fx('swipe'); burst(b.x, b.y, .4, 4, .7); gift.g.visible = wall.back.visible = true; if (S.mode === 'play') wall.veil.visible = true;
    torn.push({ m: b.m, t: 0, v: new T.Vector3(vx * .22 + R(1, -1), Math.abs(vy) * .15 + R(3, 1), R(7, 4)), w: new T.Vector3(R(8, -8), R(8, -8), R(6, -6)) });
    if (b.power) drop(b.power, b.x, b.y); else if (b.type && S.mode === 'play' && drops.length < 2 && Math.random() < .4) { const k = nextType(); if (k) { drop(k, b.x, b.y, more()); S.wait = 0; } }
    if (S.mode === 'play') { const on = wall.list.filter(q => q.on); if (on.length <= wall.total * (THEMES[S.round].types ? .25 : DONE) && !on.some(q => q.needs)) reveal(); }
  }
  const take = (kind, plus) => { fx('jingle'); cheer(kind, plus); burst(S.x, low + .3, .5, 12); if (kind === 'wide') S.wide = 14; if (kind === 'big') S.big = 6; if (POWER[kind].path) { S.element = kind; S.heat = 12; } if (THEMES[S.round].types && TYPES[kind]) { if (!plus) balls.forEach(b => b.kind = kind); else if (balls.length >= CROWD) balls[0].kind = kind; else { const q = soft(kind)[0], a = clamp(q ? Math.atan2(q.x - S.x, q.y - low) : .2, -.9, .9) || .1; ball(S.x, low + .45, Math.sin(a) * speed(), Math.cos(a) * speed(), false, kind); fx('pop'); } } if (kind === 'three') { const live = balls.filter(b => !b.stuck).slice(0, 3); for (const b of live.length ? live : []) for (const k of [-.45, .45]) { const s = Math.hypot(b.vx, b.vy) || speed(), a = Math.atan2(b.vx, b.vy) + k; ball(b.x, b.y, Math.sin(a) * s, Math.cos(a) * s, false, b.kind); } if (!live.length) for (const k of [-.8, .8]) { const n = ball(S.x + k * .5, low + .45, 0, 0, true); n.off = k * .5; } } };

  // ---- 3. The paper is off
  function reveal() {
    if (S.mode !== 'play') return; S.mode = 'burst'; S.t = 0; skip.hidden = true; say(); fx('tear'); gift.g.visible = wall.back.visible = true; const left = wall.list.filter(b => b.on).sort(() => Math.random() - .5); left.forEach((b, i) => later(i * .045, () => { if (wall && b.on) { b.power = null; tear(b, R(6, -6), 6); } })); drops.splice(0).forEach(o => o.g.removeFromParent()); dog.visible = false; S.run = 0;
    later(Math.min(1.300, left.length * .045) + .35, () => { S.mode = 'show'; S.t = 0; fx('secret'); balls.splice(0).forEach(b => { burst(b.x, b.y, 0, 5); b.g.removeFromParent(); }); cane.visible = false; posts.forEach(p => p.visible = false); burst(0, mid, 1, 46, 1.600); tally(S.round, 1); PEEK.at = 'won' + (S.round + 1);
      mood(NIGHT, '#ffffff', 'snow'); later(1.500, offer); });
  }
  // Wrapped, until she has said yes twice and typed the password
  const onward = () => { const n = S.round + 1; panel.hidden = true; if (alone) return leave({ won: S.round }); wipe(() => n < 3 ? round(n) : finale()); };
  const offer = () => { const cleared = alone ? 'Level cleared' : `Level ${S.round + 1} cleared`, line = ['peekOne', 'peekTwo', 'peekThree'][S.round], G = gift.G; if (!G.build || PEEK.opened[S.round]) return G.build ? opened(G) : box(cleared, line, [['Next', onward, 1]]); box(cleared, line, [['Open it', () => box('Are you sure you want to open it?', '', [['Yes, open it', password, 1], ['No, keep it wrapped', onward]])], ['Keep it wrapped', onward]]); };
  const code = s => { let x = 5381; for (let r = 0; r < 400; r++) for (const c of 'snow' + s) x = (Math.imul(x, 33) ^ c.charCodeAt(0) ^ (x >>> 13)) >>> 0; return x; }; // so the passwords can't be read here
  function password() {
    panel.innerHTML = ''; el('h2', '', '', panel).textContent = 'Text David for the password'; const form = el('form', 'picks', '', panel), input = el('input', '', '', form), wrong = el('p', 'wrong', '', form), go = el('button', 'go', 'Open it', form), keep = el('button', '', 'Skip, keep it wrapped', form), plain = s => s.toLowerCase().replace(/[^a-z0-9]/g, '');
    Object.assign(input, { type: 'text', autocomplete: 'off', spellcheck: false, enterKeyHint: 'go', maxLength: 40 }); input.setAttribute('aria-label', 'Password'); input.setAttribute('autocapitalize', 'none'); input.setAttribute('autocorrect', 'off'); wrong.hidden = true; wrong.textContent = 'That is not the password'; keep.type = 'button';
    for (const e of ['keydown', 'keyup']) input.addEventListener(e, ev => ev.stopPropagation()); input.oninput = () => wrong.hidden = true; keep.onclick = () => { fx('click'); input.blur(); onward(); };
    form.onsubmit = e => { e.preventDefault(); if (S.mode !== 'talk' || !plain(input.value)) return; if (code(plain(input.value)) === gift.G.pass) { input.blur(); unwrap(); } else { wrong.hidden = false; input.select(); fx('thud'); panel.classList.remove('no'); panel.offsetTop; panel.classList.add('no'); } };
  }
  // What it is, with its note
  const opened = G => { box(G.name, '', [['Next', onward, 1]], G.note && { thought: G.note }); panel.querySelector('p').style.textAlign = 'center'; };
  // It shakes, the lid flies off, and there it is
  function unwrap() {
    panel.hidden = true; S.mode = 'open'; S.t = 0; PEEK.opened[S.round] = true; fx('creak'); later(.5, () => fx('creak')); const G = gift.G;
    later(1.150, () => { fx('tear'); fx('secret'); flash.style.transition = 'none'; flash.style.opacity = .95; if (G.flash) fx('click'); later(.09, () => { flash.style.transition = 'opacity .9s'; flash.style.opacity = 0; }); gift.lid = null; gift.inner.clear(); G.build(gift.inner); burst(S.side, S.stage, 1.500, 60, 1.700); });
    later(2.900, () => opened(G));
  }
  function finale() {
    clear(); PEEK.at = 'end'; cane.visible = false; posts.forEach(p => p.visible = false); panel.hidden = skip.hidden = count.hidden = true; S.mode = 'end'; S.t = 0; shelf = [0, 1, 2].map(i => { const o = make(i); o.g.scale.setScalar(.01); return o; }); fx('jingle'); burst(0, mid, 1, 40, 1.500);
    later(1.300, () => box('All three cleared', 'peekDone', [['Next', () => leave({ peeked: true }), 1]]));
  }

  // ---- The rules of the bouncing
  function bounce(b, d) {
    const big = S.big > 0; b.r = lerp(b.r, big ? .38 : BALL, .02); b.x += b.vx * d; b.y += b.vy * d; const side = FIELD - b.r;
    if (Math.abs(b.x) > side) { b.x = Math.sign(b.x) * side; b.vx = -Math.sign(b.x) * Math.abs(b.vx); } if (b.y > top - b.r) { b.y = top - b.r; b.vy = -Math.abs(b.vy); }
    for (const q of wall.list) { if (!q.on || q.out) continue; const dx = b.x - q.x, dy = b.y - q.y; if (Math.abs(dx) > BW / 2 + b.r || Math.abs(dy) > BH / 2 + b.r) continue; const nx = dx - clamp(dx, -BW / 2, BW / 2), ny = dy - clamp(dy, -BH / 2, BH / 2); if (nx * nx + ny * ny > b.r * b.r) continue;
      const own = elementOf(b), melts = q.needs && own === q.needs; if (big && !q.needs) { tear(q, b.vx, b.vy); if (S.mode !== 'play') return; continue; }
      const px = BW / 2 + b.r - Math.abs(dx), py = BH / 2 + b.r - Math.abs(dy); if (px < py) { b.vx = Math.sign(dx || 1) * Math.abs(b.vx); b.x += Math.sign(dx || 1) * px; } else { b.vy = Math.sign(dy || 1) * Math.abs(b.vy); b.y += Math.sign(dy || 1) * py; }
      if (melts) { fx('zap'); const near = wall.list.filter(o => o.on && o.needs === q.needs && Math.abs(o.c - q.c) + Math.abs(o.r - q.r) <= 1); for (const o of near) { if (S.mode !== 'play') return; tear(o, b.vx, b.vy); } } // the ones touching it go too
      else if (q.needs) { q.jolt = 1; fx('clank'); if (!(S.toast > 0)) { say(q.needs === 'fire' ? 'Ice needs a fire ball' : 'Fire needs an ice ball', low + 1.500); S.toast = 1.600; } }
      else if (q.type && own) { const k = TYPES[own], hit = k.strong.includes(q.type) ? 2 : k.weak.includes(q.type) ? .5 : 1; if ((q.hp -= hit) <= 0) { if (hit === 2) burst(q.x, q.y, .5, 9, 1.200); tear(q, b.vx, b.vy); } else { q.jolt = 1; q.m.scale.setScalar(.8 + q.hp * .1); fx(hit < 1 ? 'clank' : 'click'); S.quiet = 0; } }
      else tear(q, b.vx, b.vy); if (S.mode !== 'play') return; break; }
    const w = half() + .18; if (b.vy < 0 && b.y < low + .19 + b.r && b.y > low - .3 && Math.abs(b.x - S.x) < w + b.r) { // off the candy cane: where it lands sets the angle, bent a little toward paper that is left
      let a = clamp((b.x - S.x) / w, -1, 1) * 1.020; const on = soft(elementOf(b)); if (on.length && (on.length < 32 || S.element)) { const q = on[Math.random() * on.length | 0], aim = Math.atan2(q.x - b.x, q.y - b.y); a = lerp(a, clamp(aim, -1, 1), .45); } if (Math.abs(a) < .06) a = .06 * (Math.random() < .5 ? -1 : 1); const s = speed(); b.vx = Math.sin(a) * s; b.vy = Math.cos(a) * s; b.y = low + .19 + b.r; S.chain = 0; S.dip = 1; fx('click'); }
    if (Math.abs(b.vy) < 1.800) { const s = Math.hypot(b.vx, b.vy); b.vy = (b.vy < 0 ? -1 : 1) * 1.900; b.vx = Math.sign(b.vx) * Math.sqrt(s * s - b.vy * b.vy); } // never stuck going sideways
  }
  const strong = (k, q) => TYPES[k] && TYPES[k].strong.includes(q.type);
  // The next element to fall: one that beats something still standing, and not one she has
  const nextType = () => { const on = wall.list.filter(q => q.on), bag = []; for (const k in TYPES) if (k !== S.element && !balls.some(b => b.kind === k)) for (const q of on) if (strong(k, q)) bag.push(k); return bag.length ? bag[Math.random() * bag.length | 0] : null; };
  const soft = (kind = S.element) => { const on = wall.list.filter(q => q.on), now = on.filter(q => q.type ? strong(kind, q) : q.needs && q.needs === kind); return now.length ? now : on.filter(q => !q.needs); }; // blocks this ball can break right now
  function playing(d) {
    if (keys.left || keys.right) S.want += ((keys.right ? 1 : 0) - (keys.left ? 1 : 0)) * 9 * d; S.wide = Math.max(0, S.wide - d); S.big = Math.max(0, S.big - d); if (S.element && !THEMES[S.round].types && balls.some(b => !b.stuck) && (S.heat -= d) <= 0) S.element = null;
    if (THEMES[S.round].types) { S.wait += d; if (S.wait > (wall.list.some(q => q.on && balls.some(b => strong(b.kind, q))) ? 8 : 2.500) && !drops.length) { S.wait = 0; const k = nextType(); if (k) { drop(k, clamp(S.x + R(2, -2), 1 - FIELD, FIELD - 1), top - .5, more()); fx('pop'); } } }
    else if (!S.element) { // never stuck: while a fire or ice block is left, what beats it keeps coming, sooner once little else is left
      const need = ['fire', 'ice'].filter(k => wall.list.some(q => q.on && q.needs === k) && !wall.list.some(q => q.on && q.power === k) && !drops.some(o => o.kind === k)); S.wait = need.length ? S.wait + d : 0; if (S.wait > (soft().length > 12 ? 7 : 2)) { S.wait = 0; drop(need[Math.random() * need.length | 0], clamp(S.x + R(2, -2), 1 - FIELD, FIELD - 1), top - .5); fx('pop'); }
    }
    S.width += ((S.wide ? 2.900 : 1.750) - S.width) * Math.min(1, d * 8);
    const edge = FIELD - half() - .15; S.want = clamp(S.want, -edge, edge); S.x += (S.want - S.x) * Math.min(1, d * 30); if (S.toast > 0 && (S.toast -= d) <= 0) say();
    if (balls.some(b => !b.stuck)) S.quiet += d; if (S.quiet > 9) { S.quiet = 0; for (const b of balls) if (!b.stuck) { const q = soft(elementOf(b))[0]; if (!q) break; const s = speed(), a = Math.atan2(q.x - b.x, q.y - b.y); b.vx = Math.sin(a) * s; b.vy = Math.cos(a) * s; } }
    const n = Math.ceil(d / .008); for (let i = 0; i < n && S.mode === 'play'; i++) for (const b of [...balls]) { if (b.stuck) { b.x = S.x + b.off; b.y = low + .19 + b.r; } else bounce(b, d / n); if (S.mode !== 'play') return; }
    for (let i = balls.length; i--;) if (balls[i].y < low - 2.300) { balls[i].g.removeFromParent(); balls.splice(i, 1); }
    if (THEMES[S.round].types && balls.length && !balls.some(b => b.kind === S.element)) S.element = balls[balls.length - 1].kind;
    if (!balls.length && !S.run) { S.run = .001; S.back = false; S.dir = S.x > 0 ? -1 : 1; dog.visible = true; fx('bark'); S.big = 0; } // she never loses: the dog brings it back
    for (let i = drops.length; i--;) { const o = drops[i]; o.t += d; o.y -= (2.700 + o.t * .6) * d; o.x += (clamp(o.x, 1 - FIELD, FIELD - 1) - o.x) * d; const got = Math.abs(o.x - S.x) < half() + .5 && Math.abs(o.y - low) < .5; if (got) take(o.kind, o.plus); if (got || o.y < low - 2.500) { o.g.removeFromParent(); drops.splice(i, 1); } }
  }
  function fetch(d) {
    if (!S.run) return; S.run += d; const from = -S.dir * (FIELD + 1.500), k = S.run / 1.050; dog.rotation.y = S.dir * (PI / 2 - .45); caught.visible = k < 1;
    if (k < 1) S.dogX = lerp(from, S.x - S.dir * .5, k); else { if (!S.back) { S.back = true; if (S.mode === 'play' && !balls.length) { serve(); fx('pop'); burst(S.x, low + .4, .3, 8); } } S.dogX += S.dir * 6.500 * d; }
    dog.position.set(S.dogX, low - 1.350 + Math.abs(Math.sin(S.run * 13)) * .3, 1); dog.rotation.z = Math.sin(S.run * 13) * .07; if (Math.abs(S.dogX) > FIELD + 2 && k > 1) { dog.visible = false; S.run = 0; }
  }

  // ---- Every frame
  function live(d) {
    S.t += d; S.clock += d; for (let i = after.length; i--;) if ((after[i].t -= d) <= 0) { const [o] = after.splice(i, 1); o.f(); if (shut) return; }
    const t = S.clock; flakes.forEach((f, i) => { // snow, petals, far-off flashes or fireflies
      const o = dummy; f[1] -= f[3] * d * { snow: 1, petal: .8, flash: 0, firefly: -.35 }[fall]; if (f[1] < -11) f[1] = 11; if (f[1] > 11.1) f[1] = -11; o.position.set(f[0] + Math.sin(t + f[4]) * (fall === 'snow' ? .3 : .7), f[1], f[2]); o.rotation.set(0, 0, 0); o.scale.setScalar(1);
      if (fall === 'petal') { o.rotation.set(Math.sin(t * 1.500 + f[4]) * 1.100, 0, t * .6 + f[4]); o.scale.set(1.200, 2.300, 1); } if (fall === 'flash') { const k = Math.sin(t * (.8 + f[3]) + f[4] * 3); o.scale.setScalar(k > .985 ? 6 * (k - .985) / .015 : .35); } if (fall === 'firefly') o.scale.setScalar(.6 + .9 * Math.max(0, Math.sin(t * 2 * f[3] + f[4])));
      o.updateMatrix(); snow.setMatrixAt(i, o.matrix); }); snow.instanceMatrix.needsUpdate = true;
    for (const o of bits) if (o.visible) { const u = o.userData; u.life -= d; u.v.y -= 7 * d; o.position.addScaledVector(u.v, d); o.rotation.x += d * 6; o.rotation.y += d * 5; o.scale.setScalar(clamp(u.life * 2.500, .01, 1)); if (u.life <= 0) o.visible = false; }
    for (let i = torn.length; i--;) { const o = torn[i]; o.t += d; o.v.y -= 17 * d; o.m.position.addScaledVector(o.v, d); o.m.rotation.x += o.w.x * d; o.m.rotation.y += o.w.y * d; o.m.rotation.z += o.w.z * d; o.m.scale.setScalar(Math.max(.01, 1 - o.t * .95)); if (o.t > 1) { o.m.removeFromParent(); torn.splice(i, 1); } }
    if (presents) presents.children.forEach((g, i) => { const waits = S.mode === 'waits' || S.waited; if (S.mode === 'waits') S.waited = true; const k = S.waited ? 1 : ease(S.t, i * .15, .7 + i * .15); g.scale.setScalar(Math.max(.01, k * (1 + (k < 1 ? .25 * Math.sin(k * PI) : 0)))); g.position.y = mid + g.userData.y + .08 * Math.sin(t * 1.800 + i) + (waits ? Math.abs(Math.sin(S.t * 5 + i)) * .5 * Math.max(0, 1 - S.t / 1.500) : 0); g.rotation.y = (i - 1) * -.25 + .12 * Math.sin(t * .9 + i) + .15; });
    if (S.mode === 'play') playing(d); fetch(d);
    if (wall) { for (const q of wall.list) if (q.on && q.jolt > 0) { q.jolt = Math.max(0, q.jolt - d * 4); q.m.position.z = -.25 * Math.sin(q.jolt * PI); q.m.rotation.z = .09 * Math.sin(q.jolt * 12) * q.jolt; } { const gone = 1 - wall.list.filter(q => q.on).length / wall.total, to = S.mode === 'play' ? .97 - .6 * ease(gone, .55, .86) : 0; wall.veil.material.opacity += (to - wall.veil.material.opacity) * Math.min(1, d * 4); const b = .5 + .5 * Math.sin(t * 4); if (wall.skins.fire) { wall.skins.F.emissiveIntensity = .4 + .35 * b; wall.skins.fire.emissiveIntensity = wall.skins.ice.emissiveIntensity = .15 + .45 * b; } } if (S.mode === 'show') { wall.bow.visible = wall.veil.visible = false; if (wall.far) wall.far.visible = false; wall.back.scale.multiplyScalar(Math.max(0, 1 - d * 7)); if (wall.back.scale.x < .05) wall.back.visible = false; } else if (S.mode === 'burst') { wall.bow.position.y += d * 9; wall.bow.position.z += d * 4; wall.bow.rotation.z += d * 5; } }
    S.dip = Math.max(0, (S.dip || 0) - d * 7); cane.position.set(S.x, low - S.dip * .1, 0); bar.scale.x = S.width; caps.forEach((c, i) => c.position.x = (i ? 1 : -1) * S.width / 2); stripes.repeat.x = S.width * 1.100;
    const using = S.mode === 'play' && THEMES[S.round].types ? [...new Set(balls.length ? balls.map(b => b.kind) : [S.element])].join(' ') : null; if (using !== S.using) { S.using = using; chip.hidden = !using; if (using) { const mine = using.split(' '), beats = [...new Set(mine.flatMap(k => TYPES[k].strong))]; chip.classList.toggle('many', mine.length > 1); const icon = k => `<svg viewBox="0 0 24 24" style="color:${GLOW[k][0]}"><path fill-rule="evenodd" d="${TYPES[k].path}"/></svg>`; chip.innerHTML = mine.map(icon).join('') + '<svg class="to" viewBox="0 0 24 24"><path d="M3 12h17M13 5l7 7-7 7"/></svg>' + beats.map(icon).join(''); chip.setAttribute('aria-label', mine.map(k => TYPES[k].name).join(', ') + ': beats ' + beats.join(', ')); } }
    if (wall && THEMES[S.round].nature) for (const k of 'LK') { const u = (t * .26 + (k === 'K' ? .5 : 0)) % 1, here = u < .62, k2 = Math.max(0, 1 - u * 9); wall.skins[k].emissiveIntensity = .25 + 1.100 * k2; for (const q of wall.list) if (q.flash === k && q.on) { if (q.out !== !here && (!here || !balls.some(b => Math.abs(b.x - q.x) < BW / 2 + b.r && Math.abs(b.y - q.y) < BH / 2 + b.r))) q.out = !here; const to = q.out ? .16 : 1 + .14 * k2; q.m.scale.setScalar(lerp(q.m.scale.x, to, Math.min(1, d * 14))); } }
    const tint = S.element && (THEMES[S.round].types || S.heat > 2.500 || t * 6 % 1 < .5) ? S.element : ''; if (tint !== S.tint) { S.tint = tint; caps[0].material = caps[1].material = M.mat(tint ? GLOW[tint][1] : '#e8285f', .3); }
    for (const b of balls) for (const [i, o] of b.g.children.entries()) o.material.color.set(GLOW[b.kind || tint][i]); if (tint && S.mode === 'play' && Math.random() < d * 25) for (const b of balls) if (!b.stuck) burst(b.x, b.y, 0, 1, .3);
    for (const b of balls) { b.g.position.set(b.x, b.y, 0); b.g.scale.setScalar(b.r / BALL); } for (const o of drops) { o.g.position.set(o.x, o.y, .5); o.g.rotation.y = Math.sin(o.t * 4) * .45; }
    const shown = S.mode === 'show' || ((S.mode === 'talk' || S.mode === 'open') && gift); if (shown) S.spun += d;
    if (gift) { const k = shown ? Math.min(1, (gift.t += d) / .9) : 0, e = 1 - (1 - k) ** 3; gift.g.position.set(S.side * e, lerp(mid, S.stage, e), lerp(-1.700, .4, e)); gift.g.scale.setScalar(lerp(.95, .98 * S.fit, e) * (1 + .16 * Math.sin(k * PI))); gift.g.scale.z *= lerp(.47, 1, e); gift.g.rotation.y = e * .32 * Math.sin(gift.t * 1.100); gift.g.rotation.x = .05 * e * Math.sin(gift.t * .8); const u = S.mode === 'open' ? S.t : 0; gift.inner.rotation.z = u > 0 && u < 1.150 ? .09 * u * Math.sin(u * 46) : 0; if (gift.lid) { gift.lid.position.y = u > .9 ? (u - .9) * 5 : .05 * Math.abs(Math.sin(u * 23)) * Math.min(1, u); gift.lid.rotation.z = u > .9 ? (u - .9) * 1.500 : 0; } if (u > 1.150) gift.g.scale.multiplyScalar(ease(u, 1.100, 1.450) * (1 + .22 * Math.sin(clamp((u - 1.150) / .6, 0, 1) * PI))); if (!gift.lid && gift.G.step) gift.G.step(gift.inner, t); }
    if (shelf) shelf.forEach((o, i) => { const k = ease(S.mode === 'end' ? S.t : 9, i * .25, .7 + i * .25), at = [[-1.750, 1.600], [1.750, 1.600], [0, -1.350]][i]; o.g.position.set(at[0] * (S.side ? S.fit : 1) + S.side, S.stage + at[1] * S.fit, i === 2 ? .8 : 0); o.g.scale.setScalar(Math.max(.01, k * .54 * S.fit)); o.g.rotation.y = .22 * Math.sin(t + i * 2); if (!o.lid && o.G.step) o.G.step(o.inner, t); });
    rays.position.y = shown || shelf ? S.stage : mid; rays.position.x = shown || shelf ? S.side : 0; rays.rotation.z += d * .12; rays.material.opacity += ((shown || shelf ? .6 : 0) - rays.material.opacity) * Math.min(1, d * 3);
  }

  // ---- Touch, mouse and keys. A finger moves the cane by how far it drags, so it never has to cover it
  const keys = {}; let drag = null;
  const unit = () => 2 * S.halfW / (root.clientWidth || 1);
  canvas.onpointerdown = e => { if (S.mode !== 'play' || drag) return; drag = { id: e.pointerId, x: e.clientX }; try { canvas.setPointerCapture(e.pointerId); } catch (_) {} if (e.pointerType === 'mouse') S.want = (e.clientX - root.clientWidth / 2) * unit(); };
  canvas.onpointermove = e => { if (e.pointerType === 'mouse') { if (S.mode === 'play') S.want = (e.clientX - root.clientWidth / 2) * unit(); return; } if (!drag || drag.id !== e.pointerId) return; const edge = FIELD - half() - .15; S.want = clamp(S.want + (e.clientX - drag.x) * unit() * 1.350, -edge, edge); drag.x = e.clientX; };
  canvas.onpointerup = e => { if (!drag || drag.id !== e.pointerId) return; drag = null; throwIt(); }; canvas.onpointercancel = () => drag = null;
  const onKey = e => { const k = { ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right' }[e.code]; if (S.mode !== 'play') { if (k) keys[k] = false; return; } if (k) { keys[k] = e.type === 'keydown'; e.preventDefault(); e.stopPropagation(); } else if (e.code === 'Space' && e.target.tagName !== 'BUTTON') { e.preventDefault(); e.stopPropagation(); if (e.type === 'keydown') throwIt(); } };
  const blur = () => { keys.left = keys.right = false; drag = null; }; addEventListener('keydown', onKey, true); addEventListener('keyup', onKey, true); addEventListener('blur', blur); skip.onclick = () => { fx('click'); if (window.SKIP) SKIP.ask(reveal); else reveal(); };

  let raf = 0, last = 0, slow = 0, sharp = Math.min(2, devicePixelRatio || 1);
  const size = () => { const w = root.clientWidth || 1, h = root.clientHeight || 1, a = w / h, tan = Math.tan(14 * PI / 180), hh = Math.max(6.300, (FIELD + .28) / a), old = mid; renderer.setPixelRatio(M.density(w, h, sharp)); renderer.setSize(w, h, false); cam.aspect = a; cam.position.set(0, 0, hh / tan); cam.lookAt(0, 0, 0); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); S.halfW = hh * a; S.tall = hh; const px = 2 * hh / h; top = hh - 72 * px; low = -hh + Math.max(1.900, 118 * px); mid = top - (ROWS * BH) / 2 - .95 - Math.max(0, hh - 6.300) * .35; const wide = w > h && h < 520; S.side = wide ? -S.halfW * .44 : 0; S.stage = lerp(hh - 70 * px, -hh + (wide ? 12 : 236) * px, .5); S.fit = Math.min(1.080, (hh * 2 - (wide ? 104 : 306) * px) / 5.900); if (wall) { const m = mid - old; for (const q of wall.list) { q.y += m; if (q.on) q.m.position.y += m; } wall.bow.position.y += m; wall.back.position.y += m; wall.veil.position.y += m; } };
  const draw = () => renderer.render(scene, cam);
  const loop = now => { raf = requestAnimationFrame(loop); if (window.SKIP && SKIP.on) { last = now; return; } const gap = (now - last) / 1000 || .016, d = Math.min(.05, gap); last = now; if (gap < .2) { slow = slow * .97 + gap * .03; if (slow > .027 && sharp > 1) { sharp = Math.max(1, sharp - .4); slow = 0; size(); } } live(d); if (!shut) draw(); };
  const leave = result => { if (shut) return; shut = true; PEEK.at = ''; if (window.visualViewport) visualViewport.removeEventListener('resize', above); cancelAnimationFrame(raf); after = []; removeEventListener('resize', size); removeEventListener('keydown', onKey, true); removeEventListener('keyup', onKey, true); removeEventListener('blur', blur); scene.traverse(o => { if (o.geometry) o.geometry.dispose(); for (const m of [].concat(o.material || [])) { if (m.map) m.map.dispose(); if (m.emissiveMap) m.emissiveMap.dispose(); m.dispose(); } }); scene.background.dispose(); renderer.dispose(); renderer.forceContextLoss(); root.remove(); if (was) SOUND.play(was); done(result); };
  // Back to a present she had already won, for when she has been away to ask for the password
  const won = i => { round(i); clear(); PEEK.at = 'won' + (i + 1); cane.visible = false; skip.hidden = true; posts.forEach(p => p.visible = false); say(); gift = make(i); S.mode = 'show'; S.t = 0; tally(i, 1); mood(NIGHT, '#ffffff', 'snow'); if (window.SOUND) SOUND.play('ballet'); later(1.200, offer); };
  // The panel stays above the phone's keyboard
  const above = () => { const v = visualViewport, hides = Math.max(0, innerHeight - v.height - v.offsetTop); panel.style.bottom = hides > 80 ? hides + 10 + 'px' : ''; }; if (window.visualViewport) visualViewport.addEventListener('resize', above);
  addEventListener('resize', size); size(); const n = ['one', 'two', 'three'].indexOf(from); n >= 0 || from === 'play' ? (window.SOUND && SOUND.play('ballet'), round(Math.max(0, n))) : /^won[123]$/.test(from) ? won(from[3] - 1) : from === 'end' ? finale() : choice();
  const step = (s = 1 / 60) => { for (let t = s; t > 1e-6 && !shut; t -= 1 / 60) live(Math.min(t, 1 / 60)); }; if (!self.HOLD) raf = requestAnimationFrame(loop);
  return { step, draw: () => shut || draw(), state: S, balls, drops, throwIt, take, reveal, get wall() { return wall; }, get low() { return low; }, get over() { return shut; } };
}
window.PEEK = { open, present, at: '', opened: {} };
})();
