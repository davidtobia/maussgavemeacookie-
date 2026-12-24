// Movement, actions and dialogue. No words live here: they all come from words.js.
(() => {
const T = THREE, M = MODELS, $ = id => document.getElementById(id), still = matchMedia('(prefers-reduced-motion:reduce)').matches;
let renderer; try { renderer = new T.WebGLRenderer({ canvas: $('c'), antialias: true }); } catch (e) { $('err').hidden = false; throw e; }
Object.assign(renderer, { toneMapping: T.ACESFilmicToneMapping, toneMappingExposure: 1.22 }); renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap;
const scene = new T.Scene(), cam = new T.PerspectiveCamera(26, 1, 1, 160);
scene.fog = new T.Fog('#4a2f72', 50, 90);
scene.background = M.tex(512, 512, (g, w, h) => { const k = g.createLinearGradient(0, 0, 0, h); ['#231a4d', '#4a2f72', '#4a2f72'].forEach((c, i) => k.addColorStop(i / 2, c)); g.fillStyle = k; g.fillRect(0, 0, w, h); g.fillStyle = '#ffeecb'; for (let i = 0; i < 40; i++) { g.globalAlpha = .3 + (i % 5) * .15; g.fillRect(i * 197.3 % w, i * 71.7 % (h * .4), 1.5, 1.5); } });

M.shell(scene);
const bed = M.bed(scene), tree = M.tree(scene), nut = M.nutcracker(scene), tv = M.tv(scene), kitchen = M.kitchen(scene), fridge = M.fridge(scene), table = M.table(scene), stand = M.nightstand(scene), dog = M.dog(scene, .1, .8, .35), clock3d = M.clock(scene), calendar = M.calendar(scene);
M.teddy(scene, -2.85, .86, -.8, .95).scale.setScalar(1.2);
const dance = DANCE(scene, dog, nut), hero = M.hero(scene), H = hero.userData; hero.position.set(-1.0, 0, 2.2); hero.rotation.y = .6;

const amb = new T.HemisphereLight('#ffdfe9', '#8a4a78', 1.55), key = new T.DirectionalLight('#ffe0c8', 1.75), lamp = new T.PointLight('#ffb870', 9, 6, 1.7), tvLight = new T.PointLight('#ffe2b0', 4, 4, 1.8), treeLight = new T.PointLight('#ffcf8a', 5, 4, 1.8);
key.position.set(5, 10, 7); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); Object.assign(key.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7, far: 30 }); key.shadow.normalBias = .03; key.shadow.bias = -.0005; key.shadow.radius = 5;
lamp.position.set(-3.1, 1.5, -2.6); tvLight.position.set(-2.4, 1.1, 1.55); treeLight.position.set(-.2, 1.5, -1.5); scene.add(amb, key, lamp, tvLight, treeLight);

// TV channels: silent pictures for now
const screen = M.tex(96, 64, () => {}), CHANNELS = [
  (g, w, h) => { for (let y = 0; y < h; y += 4) for (let x = 0; x < w; x += 4) { const v = 60 + Math.random() * 180 | 0; g.fillStyle = `rgb(${v},${v},${v + 15})`; g.fillRect(x, y, 4, 4); } }, M.mountains,
  (g, w, h) => ['#fff', '#ffe14d', '#4de0e0', '#4fd45e', '#ff5fc1', '#ef3b3b', '#3b52ef'].forEach((c, i) => { g.fillStyle = c; g.fillRect(i * w / 7, 0, w / 7 + 1, h); }),
  (g, w, h) => { g.fillStyle = '#33120f'; g.fillRect(0, 0, w, h); for (const [c, s] of [['#ff5a1f', 1], ['#ffa62b', .7], ['#fff0a0', .4]]) { g.fillStyle = c; for (let i = 0; i < 5; i++) { const x = w * (.2 + i * .15); g.beginPath(); g.moveTo(x - 9 * s, h * .8); g.quadraticCurveTo(x - 6 * s, h * .5, x + (i % 2 ? 4 : -4), h * (.8 - .55 * s)); g.quadraticCurveTo(x + 8 * s, h * .5, x + 9 * s, h * .8); g.fill(); } } g.fillStyle = '#7a4128'; g.fillRect(w * .12, h * .78, w * .76, 9); }];
tv.userData.screen.material.map = screen; const S = { channel: -1, lamp: true, carrying: null, sleep: 0, gust: 1, dim: 1, drink: 0, chomp: 0, wag: 0, sway: 0, busy: false, focus: null, shot: null, shake: 0, over: false, follow: false, eaten: [], minutes: 22 * 60, shown: 22 * 60 };
const tune = n => { S.channel = n; const g = screen.image.getContext('2d'); if (n < 0) { g.fillStyle = '#2a1d33'; g.fillRect(0, 0, 96, 64); } else CHANNELS[n](g, 96, 64); screen.needsUpdate = true; tvLight.intensity = n < 0 ? 0 : 4; }; tune(-1);
clock3d.userData.hour.rotation.z = -S.shown / 720 * Math.PI * 2;

// Dialogue box. It opens before each action, and her choice decides whether the action happens.
const used = {}, ICON = { yes: '<svg viewBox="0 0 26 26"><path d="M5 14l6 6L21 7"/></svg>', no: '<svg viewBox="0 0 26 26"><path d="M7 7l12 12M19 7L7 19"/></svg>' };
function nodeFor(moment) { const list = (window.WORDS || {})[moment]; if (!list || !list.length) return null; const n = Math.min(used[moment] || 0, list.length - 1); used[moment] = (used[moment] || 0) + 1; return list[n]; }
const later = []; // things to show once an action has finished
function open(node, act) {
  if (typeof node === 'string') node = { thought: node };
  const choices = (node && node.choices || []).filter(c => c.say), blank = !!act && !choices.length;
  const pick = c => { $('box').hidden = true; S.busy = false; if (c.song) SOUND.play(c.song); if (c.does && act) { ACT[act].run(); if (!ACT[act].view) S.minutes = Math.min(S.minutes + 8, 23 * 60 + 59); if (c.then) later.push([ACT[act].takes || .8, c.then, act]); else S.focus = null; } else if (c.then) open(c.then, act); else S.focus = null; };
  const button = (label, c, icon) => { const b = document.createElement('button'); if (icon) { b.innerHTML = icon; b.ariaLabel = label; } else b.textContent = label; b.onclick = e => { e.stopPropagation(); pick(c); }; return b; };
  panel({ line: node && node.thought, moment: act && (ACT[act].moment ? ACT[act].moment() : act), kind: blank ? 'blank' : '' });
  $('picks').replaceChildren(...(blank ? [button('Do it', { does: true }, ICON.yes), button('Walk away', {}, ICON.no)] : choices.map(c => button(c.say, c))));
  $('picks').hidden = !blank && !choices.length; $('box').onclick = $('picks').hidden ? () => pick({}) : null; S.busy = true; if (act) S.focus = act;
}
// Every box is drawn here. A line nobody has written yet shows as a dashed space with its number
function panel({ title, line, moment, kind = '' }) {
  const n = ((window.WORDS || {}).list || []).indexOf(moment) + 1; $('title').textContent = title || ''; $('title').hidden = !title; $('line').textContent = line || (n ? n : ''); $('line').className = line ? '' : n ? 'todo' : ''; $('line').hidden = !line && !n; $('picks').className = $('box').className = kind; $('picks').style.marginTop = title || line || n ? '' : 0; $('box').onclick = null; $('box').hidden = false;
}
const press = (label, run, icon) => { const b = document.createElement('button'); if (icon) { b.innerHTML = icon; b.ariaLabel = label; } else b.textContent = label; b.onclick = e => { e.stopPropagation(); run(); }; return b; };
const shut = () => { $('box').hidden = true; S.busy = false; document.querySelectorAll('#box>.walk').forEach(b => b.remove()); };
const fill = (...list) => { $('picks').replaceChildren(...list); $('picks').hidden = !list.length; S.busy = true; };
// Someone speaks. Any choices lead on to more lines, and done() runs after the last one
function talk(moment, done, node = nodeFor(moment)) {
  if (typeof node === 'string') node = { thought: node }; const list = (node && node.choices || []).filter(c => c.say), on = c => { shut(); if (c && c.song) SOUND.play(c.song); if (c && c.then) talk(moment, done, c.then); else done && done(); };
  panel({ line: node && node.thought, moment, kind: list.length ? '' : 'one' }); fill(...(list.length ? list.map(c => press(c.say, () => on(c))) : [press('Next', () => on(), ICON.yes)]));
}
// A line with buttons that do things: options = [[label, run], ...]
function choose(moment, title, options, kind) { const node = nodeFor(moment); panel({ title, line: typeof node === 'string' ? node : node && node.thought, moment, kind }); fill(...options.map(([label, run]) => press(label, () => { shut(); run(); }))); }
const note = (text, done) => { panel({ title: text, kind: 'one' }); fill(press('Next', () => { shut(); done && done(); }, ICON.yes)); };
// What was inside a present. The real ones only exist in the private version
function reveal(gift, done) { if (gift.name) panel({ title: gift.name, line: gift.line }); else panel({ title: 'In progress' }); if (gift.picture) { const i = new Image(); i.src = gift.picture; i.alt = gift.name; $('line').hidden = false; $('line').append(i); } $('picks').className = 'one'; fill(press('Next', () => { shut(); done(); }, ICON.yes)); }

// The words for a moment, or its number on the writing list
const line = moment => { const n = nodeFor(moment); return { text: typeof n === 'string' ? n : n && n.thought, n: ((window.WORDS || {}).list || []).indexOf(moment) + 1 }; };

// A knob she can turn with a finger, the wheel or the arrow keys. turn(degrees) is called as it moves, rest() when she lets go
const el = (tag, cls, ...inside) => { const o = document.createElement(tag); if (cls) o.className = cls; o.append(...inside); return o; };
function knob(label, turn, rest = () => {}) {
  const cap = el('i'), o = el('div', 'knob', cap, label); o.tabIndex = 0; o.setAttribute('role', 'slider'); o.setAttribute('aria-label', label); let was = null;
  const angle = e => { const r = cap.getBoundingClientRect(); return Math.atan2(e.clientY - r.y - r.height / 2, e.clientX - r.x - r.width / 2) * 180 / Math.PI; };
  o.onpointerdown = e => { was = angle(e); o.setPointerCapture(e.pointerId); e.preventDefault(); }; o.onpointermove = e => { if (was === null) return; const now = angle(e); turn(((now - was + 540) % 360) - 180); was = now; }; o.onpointerup = o.onpointercancel = () => { if (was !== null) rest(); was = null; };
  o.onwheel = e => { e.preventDefault(); turn(Math.sign(e.deltaY) * 12); clearTimeout(o.wait); o.wait = setTimeout(rest, 250); }; o.onkeydown = e => { const k = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.code]; if (k) { e.preventDefault(); e.stopPropagation(); rest(k); } };
  o.set = (deg, now, text) => { cap.style.setProperty('--a', deg + 'deg'); o.setAttribute('aria-valuenow', now); if (text) o.setAttribute('aria-valuetext', text); }; return o;
}
const walkOff = (text, run) => { const b = press(text, () => { shut(); S.focus = null; run && run(); }); b.className = 'walk'; return b; };

// The radio: five made-up stations on a dial, and hiss in between. The dog and the nutcracker hear every change
const STATIONS = [[88.8, 'ballet', 'Ballet'], [92.4, 'trap', 'Trap'], [96.6, 'dubstep', 'Dubstep'], [101.2, 'orchestra', 'Orchestra'], [105.8, 'country', 'Country']], LOW = 87, HIGH = 108;
function tuneRadio(act) {
  const words = {}; let at = STATIONS.find(s => s[1] === SOUND.playing)[0], to = null, timer = 0; const place = f => (f - LOW) / (HIGH - LOW) * 100, near = () => STATIONS.reduce((a, b) => Math.abs(a[0] - at) < Math.abs(b[0] - at) ? a : b);
  const marks = Array.from({ length: 43 }, (_, i) => { const x = i / 42 * 100, big = i % 6 === 2; return `<rect x="${x}%" y="${big ? 34 : 40}%" width="1.5" height="${big ? 26 : 16}%"/>` + (big ? `<text x="${x}%" y="26%" text-anchor="middle">${LOW + i / 2}</text>` : ''); }).join(''), needle = el('div', 'needle'), glass = el('div', 'window', needle); glass.insertAdjacentHTML('afterbegin', `<svg>${marks}${STATIONS.map(s => `<circle cx="${place(s[0])}%" cy="80%" r="4.500" fill="#d62f72"/>`).join('').replaceAll('4.500', '4.5')}</svg>`);
  const number = el('b'), name = el('span'), desc = el('div', 'desc'), readout = el('div', 'readout', number, name, desc);
  const show = () => { // what comes out of the speaker depends on how close the needle is
    const s = near(), off = Math.abs(s[0] - at), on = off < .55, hiss = Math.min(1, Math.max(0, (off - .12) / .5)); needle.style.left = place(at) + '%'; number.textContent = (on ? s[0] : at).toFixed(1); name.textContent = on ? s[2] : ''; const w = words[s[1]] ||= line('station' + s[2]); desc.textContent = on ? w.text || w.n : ''; desc.className = on && !w.text ? 'desc todo' : 'desc'; dial.set((at - LOW) * 34, at.toFixed(1), on ? s[0] + ' ' + s[2] : at.toFixed(1)); volume.set(SOUND.loud * 270 - 135, Math.round(SOUND.loud * 100)); SOUND.radio(SOUND.loud, hiss); if (on && SOUND.playing !== s[1]) SOUND.play(s[1]);
  };
  const move = f => { to = null; at = Math.min(HIGH - .4, Math.max(LOW + .4, f)); show(); }, glide = () => { clearTimeout(timer); if (to === null) return; at += (to - at) * .35; if (Math.abs(to - at) < .03) { at = to; to = null; } show(); if (to !== null) timer = setTimeout(glide, 25); };
  const settle = k => { if (k) { const i = STATIONS.indexOf(near()) + k; if (STATIONS[i]) to = STATIONS[i][0]; } else if (Math.abs(near()[0] - at) < 1.3) to = near()[0]; glide(); };
  const dial = knob('Tune', deg => move(at + deg / 34), settle), volume = knob('Volume', deg => { SOUND.loud = Math.min(1, Math.max(0, SOUND.loud + deg / 270)); show(); }, k => { if (k) { SOUND.loud = Math.min(1, Math.max(0, SOUND.loud + k * .1)); show(); } });
  const slide = e => { const r = glass.getBoundingClientRect(); move(LOW + (e.clientX - r.x) / r.width * (HIGH - LOW)); }; let held = false; glass.onpointerdown = e => { held = true; glass.setPointerCapture(e.pointerId); slide(e); }; glass.onpointermove = e => held && slide(e); glass.onpointerup = glass.onpointercancel = () => { held = false; settle(); };
  const node = line(act), leave = walkOff('Walk away', () => { to = near()[0]; clearTimeout(timer); at = to; show(); }); panel({ line: node.text, moment: act }); fill(el('div', '', glass, el('div', 'face', volume, readout, dial))); $('picks').className = 'set'; $('picks').after(leave); $('box').className = 'tuner'; S.focus = act; show();
}
// The TV: a knob that clicks from off through four channels
function tuneTv(act) {
  const node = line(act); let turned = S.channel + 1, loose = 0; const was = S.channel, number = el('b'), name = el('div', 'desc'), last = CHANNELS.length;
  const show = () => { number.textContent = turned ? 'Channel ' + [2, 5, 9, 13][turned - 1] : 'Off'; dial.set(turned * 60 - 120, turned, number.textContent); }, click = n => { n = Math.min(last, Math.max(0, n)); if (n === turned) return; turned = n; tune(n - 1); SOUND.fx('click'); const said = n && nodeFor('tv' + (n - 1)); name.textContent = said ? typeof said === 'string' ? said : said.thought || '' : ''; show(); };
  const dial = knob('Channel', deg => { loose += deg; while (Math.abs(loose) >= 30) { const k = Math.sign(loose); loose -= k * 60; click(turned + k); } }, k => { loose = 0; if (k) click(turned + k); });
  panel({ line: node.text, moment: act }); fill(el('div', 'tv', el('div', 'face', el('div', 'readout', number, name), dial))); $('picks').className = 'set'; $('picks').after(walkOff('Walk away', () => { if (S.channel !== was) spend(); })); $('box').className = 'tuner'; S.focus = act; show();
}
const spend = () => S.minutes = Math.min(S.minutes + 8, 23 * 60 + 59);

// The fridge: a close look inside. What she takes out is in her hands afterwards, and what she was holding from it goes back
const STOCK = ['carrots', 'milk', 'gun', 'chinese', 'chicken'], EATS = ['chinese', 'chicken']; // the dog will have either of those
function lookInside() {
  S.busy = true; S.focus = null; SLEIGH.kit.fade(() => { if (STOCK.includes(S.carrying)) carry(null); GAME.lift = 0;
    GAME.stage = FRIDGE.open({ missing: STOCK.filter(k => table.userData[k].visible || S.eaten.includes(k)), done(k) { GAME.stage.end(); GAME.stage = null; S.busy = false; if (k) { carry(k); spend(); } } }); });
}
const say = moment => { const n = nodeFor(moment); if (n) open(n); };
const ask = act => ACT[act].open ? ACT[act].open(act) : ACT[act].simple && ACT[act].simple() ? (ACT[act].run(), spend()) : open(nodeFor(ACT[act].moment ? ACT[act].moment() : act), act);
$('sound').onclick = () => $('sound').setAttribute('aria-pressed', SOUND.toggle());

// Things she can carry
const held = { cookies: M.cookies(H.hold), carrots: M.carrots(H.hold), glass: M.glass(H.hold), ball: M.monsterBall(H.hold, 0, .08, .02, .13) }; for (const [k, x, z, turn] of [['milk', -.36, -.42, .5], ['gun', -.06, .66, 0], ['chinese', -.45, .4, .5], ['chicken', .55, -.02, -.7]]) { const small = (p, size) => { const g = M.group(p); FRIDGE.model[k](g); g.scale.setScalar(size); return g; }; held[k] = small(H.hold, k === 'gun' ? .34 : .3); held[k].position.y = -.08; const o = table.userData[k] = small(table, .27); o.position.set(x, .86, z); o.rotation.y = turn; o.visible = false; } const carry = k => { S.carrying = k; kitchen.userData.ball.visible = k !== 'ball' && !S.follow && !S.thrown; for (const n in held) held[n].visible = n === k; }; carry(null);

// Actions: where to stand, where the marker floats, what happens
const ACT = {
  sleep: { at: [-.85, -.3], mark: [-2.2, 1.75, -1.2], of: [bed], takes: 2.6, run() { SOUND.asleep(true); S.sleep = 2.4; S.back = hero.position.clone(); hero.position.set(-2.15, .74, -2.1); hero.rotation.y = 0; H.body.rotation.x = -Math.PI / 2; H.body.position.set(0, .16, .6); } },
  tv: { at: [-1.75, 1.6], mark: [-3.1, 2.35, 1.5], of: [tv], view: [1.3, .42, .5], wide: 3.5, eye: [-2.9, 1.15, 1.5], open: tuneTv, run() { tune((S.channel + 1) % CHANNELS.length); const n = nodeFor('tv' + S.channel); if (n) later.push([.7, n, 'tv']); } },
  lamp: { at: [-1.2, .2], mark: [-3.42, 1.75, -3.0], of: [stand], run() { S.lamp = !S.lamp; } },
  water: { at: [2.2, -2.0], mark: [2.35, 1.55, -2.9], of: [], takes: 2.4, run() { carry('glass'); S.drink = 2.2; held.glass.userData.water.visible = true; } },
  takeCookies: { at: [1.75, -2.05], mark: [1.84, 1.62, -2.9], of: [kitchen], ok: () => !table.userData.cookies.visible && S.carrying !== 'cookies', run() { carry('cookies'); } },
  fridge: { at: [3.1, -1.95], mark: [3.27, 2.45, -2.95], of: [fridge], open: lookInside, run() {} },
  putDown: { at: [1.45, 1.45], mark: [2.35, 1.4, .75], of: [table], ok: () => S.carrying === 'cookies' || STOCK.includes(S.carrying), simple: () => S.carrying !== 'cookies' && S.carrying !== 'carrots', moment: () => S.carrying === 'cookies' ? 'putCookies' : 'putCarrots', run() { const k = S.carrying; table.userData[k].visible = true; carry(null); } },
  radio: { at: [1.3, .5], mark: [2.55, 2.0, .38], of: [table.userData.radio], view: [.75, .5, 1.1], wide: 3.6, eye: [.78, .62, -.2], open: tuneRadio, run() {} },
  window: { at: [1.35, -2.35], mark: [1.35, 3.0, -3.3], of: [], run() { S.gust = 10; } },
  nutcracker: { at: [.85, -1.3], mark: [.55, 1.75, -2.0], of: [nut], run() { S.chomp = 1.4; } },
  dog: { at: [.75, 1.75], mark: [.1, 1.5, .8], of: [dog], ok: () => S.carrying !== 'ball' && !S.chase, simple: () => EATS.includes(S.carrying), run() { S.wag = 2.4; if (EATS.includes(S.carrying)) { S.eaten.push(S.carrying); carry(null); SOUND.fx('bark'); } else if (S.follow) SOUND.fx('bark'); } },
  takeBall: { at: [1.35, -2.05], mark: [1.86, 2.55, -3.1], of: [kitchen.userData.ball], ok: () => kitchen.userData.ball.visible, run() { carry('ball'); } },
  throwBall: { at: [-.45, 1.75], mark: [.1, 1.5, .8], of: [], ok: () => S.carrying === 'ball', takes: 14, run() { S.thrown = true; carry(null); S.shot = { eye: [-.3, .55, 1.6], view: [.6, .75, 1.2], wide: 4.2 }; S.chase = CATCH({ scene, hero, dog, S, done() { S.chase = null; S.follow = FOLLOW(hero, dog, S); S.shot = null; S.focus = null; talk('dogCaught'); } }); } },
  clock: { at: [-2.55, .5], mark: [-3.35, 3.0, .35], of: [clock3d], view: [1.2, .3, .55], wide: 2.6, eye: [-3.3, 1.95, .4], run() {} },
  calendar: { at: [-.85, -1.05], mark: [-2.0, 3.85, -3.35], of: [calendar], view: [.35, .3, 1.2], wide: 2.3, eye: [-2.0, 2.55, -3.4], run() { S.sway = 1.4; } }
};
kitchen.userData.ball.traverse(o => o.userData.act = 'takeBall');
for (const [k, a] of Object.entries(ACT)) { a.of.forEach(g => g.traverse(o => o.userData.act = k)); const m = a.m = M.put(scene, new T.OctahedronGeometry(.1), M.glow('#fff2a8', .8), ...a.mark); m.castShadow = false; m.userData.act = k; }
let PET; const SOLID = [[-2.2, -2.5, 1.15], [-2.2, -1.1, 1.15], [-.4, -2.65, .85], [.55, -2, .3], [2.2, -3, .7], [3.27, -2.95, .7], [2.35, .75, .8], [-3.25, 1.55, .9], PET = [.1, .8, .55], [-3.1, 2.9, .5], [-3.4, .33, .35]];

let goal = null, then = null, stuck = 0, clock = 0, look = new T.Vector3(0, .6, 0), eye = new T.Vector3(.78, .72, 1.12).normalize(), wide = 11, lift = 0, vw, vh;
function go(act, point) { if (act === 'dog' && S.carrying === 'ball') act = 'throwBall'; stuck = 0; const a = ACT[act]; if (act === 'dog') { const q = hero.position.clone().sub(dog.position).setY(0); if (S.follow) a.at = q.length() < 1.3 ? [hero.position.x, hero.position.z] : [dog.position.x + q.normalize().x * .9, dog.position.z + q.z * .9]; } then = a && (!a.ok || a.ok()) ? act : null; goal = a ? new T.Vector3(a.at[0], 0, a.at[1]) : new T.Vector3(T.MathUtils.clamp(point.x, -3.4, 3.4), 0, T.MathUtils.clamp(point.z, -3, 3.1)); }
function arrive() { const k = then, a = k && ACT[k]; goal = then = null; if (a) { const d = a.m.position.clone().sub(hero.position); hero.rotation.y = Math.atan2(d.x, d.z); ask(k); } }
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
function walk(d) {
  const v = goal.clone().sub(hero.position), n = v.length(), s = 2.7 * d; if (n < s + .03 || stuck > 1) return arrive();
  const was = hero.position.clone(); hero.position.addScaledVector(v.normalize(), s);
  for (const [x, z, r] of SOLID) { const q = new T.Vector2(hero.position.x - x, hero.position.z - z), R = r + .2; if (q.length() < R) { const turn = Math.sign(q.x * v.z - q.y * v.x) || 1; q.rotateAround(new T.Vector2(), turn * .05).setLength(R); hero.position.x = x + q.x; hero.position.z = z + q.y; } }
  hero.position.x = T.MathUtils.clamp(hero.position.x, -3.5, 3.5); hero.position.z = T.MathUtils.clamp(hero.position.z, -3.1, 3.2);
  stuck = hero.position.distanceTo(was) < s * .25 ? stuck + d * 3 : 0; const m = hero.position.clone().sub(was); hero.rotation.y += wrap(Math.atan2(m.x, m.z) - hero.rotation.y) * Math.min(1, d * 12);
  H.body.position.y = Math.abs(Math.sin(clock * 11)) * .09; H.body.rotation.z = Math.sin(clock * 11) * .06;
}

// Snow falls everywhere except inside the room
const N = 900, pos = new Float32Array(N * 3), fall = []; for (let i = 0; i < N; i++) { let x, z; do { x = Math.random() * 26 - 13; z = Math.random() * 24 - 14; } while (x > -4.1 && x < 4 && z > -3.8 && z < 3.8); pos.set([x, Math.random() * 20 - 10, z], i * 3); fall.push(.7 + Math.random() * 1.3); }
const sg = new T.BufferGeometry(); sg.setAttribute('position', new T.BufferAttribute(pos, 3)); scene.add(new T.Points(sg, new T.PointsMaterial({ size: .3, map: M.tex(32, 32, g => { const k = g.createRadialGradient(16, 16, 2, 16, 16, 15); k.addColorStop(0, '#fff'); k.addColorStop(.6, '#fffc'); k.addColorStop(1, '#fff0'); g.fillStyle = k; g.fillRect(0, 0, 32, 32); }), transparent: true, depthWrite: false })));

// Chapter 1 runs out at midnight. Every action takes 8 minutes, and one more passes every few seconds
const LAST = 24 * 60; let finale = null, ending = null;
const walkTo = (x, z) => { goal = new T.Vector3(x, 0, z); then = null; stuck = 0; }; walkTo.done = () => !goal;
function midnight() {
  if (finale) return; S.minutes = LAST; SOUND.loud = 1; /* the radio's volume stays in the apartment */ carry(null); S.drink = 0; S.focus = null; later.length = 0;
  finale = FINALE({ scene, S, hero, dog, walkTo, look: s => S.shot = s, dark: yes => { S.lamp = !yes; SOUND.asleep(yes); if (yes) tune(-1); S.night = yes; },
    lie() { goal = null; S.asleep = true; hero.position.set(-2.15, .74, -2.1); hero.rotation.y = 0; H.body.rotation.x = -Math.PI / 2; H.body.position.set(0, .16, .6); },
    wake(x, z, turn) { S.asleep = false; H.body.rotation.set(0, 0, 0); H.body.position.set(0, 0, 0); hero.position.set(x, 0, z); hero.rotation.y = turn; } });
}
const clockText = m => { const h = Math.floor(m / 60) % 24; return `${h % 12 || 12}:${String(Math.floor(m % 60)).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`; };
function step(d) {
  if (GAME.paused) return; if (GAME.stage) return GAME.stage.step(d);
  if (OPENING.active) { clock += d; tree.userData.lights.forEach((o, i) => o.material.emissiveIntensity = 1.1 + .7 * Math.sin(clock * 2.4 + i * 1.7)); return OPENING.step(d); }
  clock += d; const t = clock, arms = S.carrying && S.carrying !== 'glass' ? -1.15 : 0;
  const free = !S.busy && !S.over && !S.chase && S.sleep <= 0; if (free) { S.minutes += d / 4; if (S.minutes >= LAST - 1 && !goal && !later.length && S.drink <= 0) midnight(); } $('time').hidden = false; const now = clockText(Math.min(S.minutes, LAST)); if ($('time').textContent !== now) $('time').textContent = now;
  if (finale) finale.step(d, still); if (S.chase) S.chase.step(d);
  if (S.sleep > 0) { S.sleep -= d; if (S.sleep <= 0) { S.gust = 12; SOUND.asleep(false); hero.position.copy(S.back); H.body.rotation.set(0, 0, 0); H.body.position.set(0, 0, 0); } }
  else if (goal && !S.busy) walk(d); else if (!S.asleep) { H.body.position.y = 0; H.body.rotation.z = 0; if (!still) H.body.scale.y = 1 + .012 * Math.sin(t * 2.5); }
  if (S.drink > 0) { S.drink -= d; held.glass.position.y = Math.min(.38, (2.2 - S.drink) * .5); held.glass.rotation.x = -Math.max(0, Math.min(.9, (1.5 - S.drink))); held.glass.userData.water.visible = S.drink > .6; if (S.drink <= 0) { carry(null); held.glass.position.y = 0; } }
  H.arms.forEach(a => a.rotation.x = S.drink > 0 ? -1.6 : arms); H.eyes.forEach(e => e.scale.y = S.asleep || S.sleep > 0 || t % 4 > 3.88 ? .15 : 1);
  for (let i = later.length; i--;) if ((later[i][0] -= d) <= 0) { const [, node, act] = later.splice(i, 1)[0]; if (S.busy) later.push([.2, node, act]); else { open(node); S.focus = act; } }
  const C = clock3d.userData, sec = still ? 0 : Math.floor(t); S.shown += (S.minutes - S.shown) * Math.min(1, d * 2.5); C.minute.rotation.z = -S.shown / 60 * Math.PI * 2; C.hour.rotation.z = -S.shown / 720 * Math.PI * 2; C.second.rotation.z = -sec / 60 * Math.PI * 2; C.swing.rotation.z = still ? 0 : .2 * Math.sin(t * Math.PI);
  const D = table.userData.radio.userData, hit = still ? 0 : SOUND.beat ** 3; D.body.scale.set(1 + hit * .03, 1 + hit * .06, 1); D.speaker.scale.y = 1 + hit * .8; D.needle.position.x += (.06 + STATIONS.findIndex(q => q[1] === SOUND.playing) * .04 - D.needle.position.x) * Math.min(1, d * 6);
  if (S.sway > 0) S.sway -= d; calendar.rotation.z = S.sway > 0 ? .06 * S.sway * Math.sin(t * 9) : 0;
  if (S.chomp > 0) S.chomp -= d; nut.userData.jaw.position.y = -.07 - (S.chomp > 0 ? .05 * Math.abs(Math.sin(t * 14)) : 0);
  if (S.wag > 0) S.wag -= d; dog.userData.tail.rotation.z = Math.sin(t * (S.wag > 0 ? 22 : 3)) * (S.wag > 0 ? .7 : .12); dog.userData.head.rotation.z = S.wag > 0 ? .22 * Math.sin(t * 5) : 0; dog.userData.head.position.y = .56 + (still ? 0 : .012 * Math.sin(t * 2)); const trots = S.follow && !S.asleep && S.sleep <= 0 ? S.follow(d) : false; dance(d, S.focus === 'radio', still, !!S.chase || trots); if (trots) dog.userData.paws.forEach((p, i) => p.rotation.x = -.7 * Math.max(0, Math.sin(S.trot + i * Math.PI))); if (S.follow) { ACT.dog.mark[0] = ACT.dog.m.position.x = dog.position.x; ACT.dog.m.position.z = dog.position.z; PET[2] = -9; }
  if (S.channel === 0 && !still) tune(0); tree.userData.lights.forEach((o, i) => o.material.emissiveIntensity = still ? 1.3 : 1.1 + .7 * Math.sin(t * 2.4 + i * 1.7));
  S.gust += (1 - S.gust) * Math.min(1, d * .7); for (let i = 0; i < N; i++) { pos[i * 3 + 1] -= fall[i] * d * S.gust; pos[i * 3] += Math.sin(t + i) * .003 * S.gust; if (pos[i * 3 + 1] < -11) pos[i * 3 + 1] = 11; } sg.attributes.position.needsUpdate = true;
  S.dim += ((S.sleep > 0 || S.night ? .32 : S.lamp ? 1 : .72) - S.dim) * Math.min(1, d * 5); amb.intensity = 1.55 * S.dim; key.intensity = 1.75 * S.dim; lamp.intensity = S.lamp && S.sleep <= 0 ? 9 : 0; stand.userData.shade.material.emissiveIntensity = S.lamp && S.sleep <= 0 ? 1 : .05;
  for (const a of Object.values(ACT)) { a.m.visible = (!a.ok || a.ok()) && S.sleep <= 0 && !S.busy && !S.over && !S.chase; a.m.rotation.y = t * 1.6; a.m.position.y = a.mark[1] + (still ? 0 : .06 * Math.sin(t * 2.4 + a.mark[0])); }
  aim(Math.min(1, d * 3));
}
function aim(k) { // follow her; lean in on whatever she is thinking about
  const tall = vw / vh < .9, f = S.shot || S.focus && ACT[S.focus], box = S.busy ? $('box').offsetHeight + 12 : 0, all = Math.max(tall ? 10.4 : 13, 11.5 * vw / vh);
  const want = f ? new T.Vector3(...(f.eye || [(f.mark[0] + hero.position.x) / 2, 1, (f.mark[2] + hero.position.z) / 2])) : new T.Vector3(hero.position.x * (tall ? .22 : .08), .35, hero.position.z * (tall ? .22 : .08));
  const zoom = f ? Math.max(f.wide || 6.2, (f.wide ? f.wide : 5.4) * vw / Math.max(200, vh - box)) : all; look.lerp(want, k); eye.lerp(new T.Vector3(...(f && f.view || [.78, .72, 1.12])).normalize(), k); wide += ((zoom) - wide) * k; lift += ((box ? box / 2 : tall ? vh * .06 : 0) - lift) * k;
  const dist = wide / (2 * Math.tan(cam.fov * Math.PI / 360) * vw / vh);
  cam.aspect = vw / vh; cam.position.copy(look).addScaledVector(eye.clone().normalize(), dist); cam.far = dist + 80; scene.fog.near = Math.max(dist + 4, 30); scene.fog.far = scene.fog.near + 30; cam.lookAt(look); if (S.shake > 0) { const j = S.shake * .16; S.shake = Math.max(0, S.shake - .02); cam.position.x += (Math.random() - .5) * j; cam.position.y += (Math.random() - .5) * j; } cam.setViewOffset(vw, vh, 0, lift, vw, vh); cam.updateProjectionMatrix();
}
let sharp = 2, slow = 0; // on a slow phone the picture gets a little softer, so it stays smooth
const size = () => { vw = innerWidth; vh = innerHeight; renderer.setPixelRatio(Math.min(devicePixelRatio, sharp)); renderer.setSize(vw, vh, false); if (!OPENING.active && !GAME.stage) aim(1); }; addEventListener('resize', size);

const ray = new T.Raycaster();
$('c').addEventListener('pointerdown', e => {
  if (OPENING.active || GAME.stage || S.over || S.chase || S.busy || S.sleep > 0 || S.drink > 0 || later.length) return; S.focus = null; ray.setFromCamera(new T.Vector2(e.clientX / vw * 2 - 1, 1 - e.clientY / vh * 2), cam);
  let best = null, near = 30; for (const [k, a] of Object.entries(ACT)) if (a.m.visible) { const v = a.m.position.clone().project(cam), q = Math.hypot((v.x + 1) / 2 * vw - e.clientX, (1 - v.y) / 2 * vh - e.clientY); if (q < near) { near = q; best = k; } }
  const h = ray.intersectObjects(scene.children, true).find(h => h.object.isMesh && h.object.visible); if (best) go(best); else if (h) h.object.userData.act ? go(h.object.userData.act) : go(null, h.point);
});
for (const a of Object.values(ACT)) a.m.visible = false;
// A stage is a chapter with its own scene and camera; the apartment shows when there isn't one
function draw() {
  const G = GAME.stage; if (GAME.paused) return; if (!G) return renderer.render(scene, cam); $('time').hidden = true; const B = $('box'), beside = !B.hidden && B.className === 'route' && vw >= 900, box = B.hidden || beside ? 0 : B.offsetHeight + 12; GAME.lift += (box / 2 - GAME.lift) * .15; GAME.slide += ((beside ? B.offsetWidth / 2 : 0) - GAME.slide) * .15; G.cam.aspect = vw / vh; G.cam.setViewOffset(vw, vh, GAME.slide, GAME.lift, vw, vh); G.cam.updateProjectionMatrix(); renderer.render(G.scene, G.cam);
}
window.GAME = { S, ACT, hero, cam, dog, line, ask, carry, table, say, talk, choose, note, reveal, panel, shut, midnight, stage: null, lift: 0, slide: 0, paused: false, get finale() { return finale; }, idle: () => !goal, step, draw, get info() { return renderer.info; }, frame(n) { for (let i = 0; i < n; i++) step(.04); draw(); } };
OPENING.begin(scene, cam, $('c'), () => { wide = 5; look.set(-.8, .7, 2); aim(0); say('start'); }); size();
// For testing: ?apartment=1 skips the opening, ?go=crash, sleigh, presents, northpole or a city (tokyo, cairo, rio, honolulu) skips further, and ride-tokyo skips the dive
GAME.jump = to => { OPENING.skip(); $('poem').click(); if (to === 'crash') midnight(); else if (to !== 'apartment') SLEIGH.start(to); };
const query = new URLSearchParams(location.search), jump = query.get('go') || (query.has('apartment') ? 'apartment' : ''); if (jump) GAME.jump(jump);
let last = 0; const loop = ms => { slow += ((ms - last > 30 ? 1 : 0) - slow) * .02; if (slow > .65 && sharp > 1) { sharp = sharp > 1.5 ? 1.5 : 1; slow = 0; size(); } step(Math.min(.05, (ms - last) / 1000)); last = ms; draw(); requestAnimationFrame(loop); };
if (window.HOLD) GAME.frame(2); else requestAnimationFrame(loop);
})();
