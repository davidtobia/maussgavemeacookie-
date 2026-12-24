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
// The Christmas movie: a snowy village, two people under the mistletoe and a dancing snowman, over and over
function movie(g, w, h) {
  const t = clock, shot = Math.floor(t / 3.2) % 3, disc = (x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }, bar = (x, y, a, b, c) => { g.fillStyle = c; g.fillRect(x, y, a, b); }; bar(0, 0, w, h, ['#1d2a66', '#7a2338', '#2a4f8f'][shot]);
  if (shot === 0) { disc(76, 14, 7, '#fff3c4'); for (let i = 0; i < 4; i++) { const x = 6 + i * 23, y = 36 + i % 2 * 5; bar(x, y, 17, 20, ['#a8364a', '#5a3b7d'][i % 2]); g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(x - 3, y); g.lineTo(x + 8.5, y - 11); g.lineTo(x + 20, y); g.fill(); bar(x + 6, y + 6, 6, 6, Math.sin(t * 2 + i * 2) > -.6 ? '#ffd76b' : '#6b4a2a'); } bar(0, 54, w, 10, '#f4f6ff'); }
  if (shot === 1) { const lean = Math.min(9, (t % 3.2) * 5); for (const s of [-1, 1]) { const x = 48 + s * (19 - lean); disc(x, 34, 9, '#f3c39c'); disc(x + s * 2, 29, 9, s < 0 ? '#5b3420' : '#e8b85a'); disc(x, 35, 7.5, '#f3c39c'); bar(x - 10, 44, 20, 20, s < 0 ? '#2f7d4c' : '#e23b4e'); } bar(47, 0, 2, 9, '#2f7d4c'); disc(44, 11, 4, '#3fa45f'); disc(52, 11, 4, '#3fa45f'); disc(48, 14, 2, '#ffffff'); if (lean >= 9) { const y = 14 - (t % 3.2 - 1.8) * 5; disc(45.5, y + 8, 3, '#ff6fa3'); disc(50.5, y + 8, 3, '#ff6fa3'); g.beginPath(); g.moveTo(42.5, y + 9); g.lineTo(53.5, y + 9); g.lineTo(48, y + 15); g.fill(); } }
  if (shot === 2) { const q = Math.sin(t * 7), x = 48 + q * 6; bar(0, 54, w, 10, '#f4f6ff'); disc(48, 48, 12, '#ffffff'); disc(48 + q * 3, 33, 9, '#ffffff'); disc(x, 21, 7, '#ffffff'); bar(x - 7, 13, 14, 3, '#22202e'); bar(x - 4.5, 5, 9, 9, '#22202e'); disc(x - 2.5, 20, 1, '#22202e'); disc(x + 2.5, 20, 1, '#22202e'); g.fillStyle = '#ff8a2b'; g.fillRect(x, 22, 6, 2); g.strokeStyle = '#6b4428'; g.lineWidth = 2; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(48 + s * 8, 33); g.lineTo(48 + s * 20, 28 + s * q * 7); g.stroke(); } }
  g.fillStyle = '#ffffff'; for (let i = 0; i < 26; i++) g.fillRect((i * 37 + Math.sin(t + i) * 4 + 96) % 96, (i * 23 + t * (9 + i % 5 * 3)) % 64, 1.5, 1.5);
}
const screen = M.tex(96, 64, () => {}), CHANNELS = [
  (g, w, h) => { for (let y = 0; y < h; y += 4) for (let x = 0; x < w; x += 4) { const v = 60 + Math.random() * 180 | 0; g.fillStyle = `rgb(${v},${v},${v + 15})`; g.fillRect(x, y, 4, 4); } }, M.mountains,
  (g, w, h) => ['#fff', '#ffe14d', '#4de0e0', '#4fd45e', '#ff5fc1', '#ef3b3b', '#3b52ef'].forEach((c, i) => { g.fillStyle = c; g.fillRect(i * w / 7, 0, w / 7 + 1, h); }),
  (g, w, h) => { g.fillStyle = '#33120f'; g.fillRect(0, 0, w, h); for (const [c, s] of [['#ff5a1f', 1], ['#ffa62b', .7], ['#fff0a0', .4]]) { g.fillStyle = c; for (let i = 0; i < 5; i++) { const x = w * (.2 + i * .15); g.beginPath(); g.moveTo(x - 9 * s, h * .8); g.quadraticCurveTo(x - 6 * s, h * .5, x + (i % 2 ? 4 : -4), h * (.8 - .55 * s)); g.quadraticCurveTo(x + 8 * s, h * .5, x + 9 * s, h * .8); g.fill(); } } g.fillStyle = '#7a4128'; g.fillRect(w * .12, h * .78, w * .76, 9); }, movie], MOVIE = CHANNELS.length - 1;
tv.userData.screen.material.map = screen; const S = { channel: -1, lamp: true, carrying: null, sleep: 0, gust: 1, dim: 1, drink: 0, chomp: 0, wag: 0, sway: 0, busy: false, focus: null, shot: null, shake: 0, over: false, follow: false, eaten: [], minutes: 22 * 60, shown: 22 * 60, done: {}, think: 0, rest: 0, hang: null, gong: 0, sting: 0 };
const tune = n => { S.channel = n; const g = screen.image.getContext('2d'); if (n < 0) { g.fillStyle = '#2a1d33'; g.fillRect(0, 0, 96, 64); } else CHANNELS[n](g, 96, 64); screen.needsUpdate = true; tvLight.intensity = n < 0 ? 0 : 4; };

// Dialogue box. It opens before each action, and her choice decides whether the action happens.
// In the finished gift (window.FINISHED) an unwritten line shows nothing at all, instead of its number
const number = moment => window.FINISHED ? 0 : ((window.WORDS || {}).list || []).indexOf(moment) + 1, used = {}, svg = d => `<svg viewBox="0 0 26 26">${d}</svg>`, ICON = { yes: '<svg viewBox="0 0 26 26"><path d="M5 14l6 6L21 7"/></svg>', no: '<svg viewBox="0 0 26 26"><path d="M7 7l12 12M19 7L7 19"/></svg>' };
function nodeFor(moment) { const list = (window.WORDS || {})[moment]; if (!list || !list.length) return null; const n = Math.min(used[moment] || 0, list.length - 1); used[moment] = (used[moment] || 0) + 1; return list[n]; }
const later = []; // things to show once an action has finished
function open(node, act, refused) { // refused: she said no, so whatever follows is only talk unless another choice does it
  if (typeof node === 'string') node = { thought: node };
  const choices = (node && node.choices || []).filter(c => c.say), moment = act && (ACT[act].moment ? ACT[act].moment() : act);
  if (!choices.length) { S.busy = false; think(node && node.thought, refused ? '' : moment); if (act && !refused) perform(act); else S.focus = null; return; }
  const pick = c => { $('box').hidden = true; S.busy = false; if (c.song) SOUND.play(c.song); if (c.does && act) perform(act, c.then); else if (c.then) open(c.then, act, true); else S.focus = null; };
  panel({ line: node.thought, moment }); $('picks').replaceChildren(...choices.map(c => press(c.say, () => pick(c)))); $('picks').hidden = false; S.busy = true; if (act) S.focus = act;
}
function perform(act, then) { const a = ACT[act], takes = a.takes || .8; S.focus = act; S.rest = a.view ? 2.6 : Math.min(2.4, takes + .5); a.run(); if (then) later.push([takes, then]); if (!a.part) did(act); }
// A thought floats by without stopping her. An unwritten one shows its number for a moment
function think(text, moment) { const n = number(moment); if (!text && !n) return; $('idea').textContent = text || n; $('idea').className = (text ? '' : 'todo') + (S.phone ? ' high' : ''); $('idea').hidden = false; S.think = text ? Math.max(3.2, text.length * .065) : 1.8; }
// Every box is drawn here. A line nobody has written yet shows as a dashed space with its number
function panel({ title, line, moment, kind = '' }) {
  const n = number(moment); $('title').textContent = title || ''; $('title').hidden = !title; $('line').textContent = line || (n ? n : ''); $('line').className = line ? '' : n ? 'todo' : ''; $('line').hidden = !line && !n; $('picks').className = $('box').className = kind; $('picks').style.marginTop = title || line || n ? '' : 0; $('box').onclick = null; $('box').hidden = false;
}
const press = (label, run, icon) => { const b = document.createElement('button'); if (icon) { b.innerHTML = icon; b.ariaLabel = label; } else b.textContent = label; b.onclick = e => { e.stopPropagation(); run(); }; return b; };
const shut = () => { $('box').hidden = true; S.busy = false; document.querySelectorAll('#box>.walk').forEach(b => b.remove()); };
const fill = (...list) => { $('picks').replaceChildren(...list); $('picks').hidden = !list.length; S.busy = true; };
// Someone speaks. Any choices lead on to more lines, and done() runs after the last one
function talk(moment, done, node = nodeFor(moment)) {
  if (typeof node === 'string') node = { thought: node }; const list = (node && node.choices || []).filter(c => c.say), on = c => { shut(); if (c && c.song) SOUND.play(c.song); if (c && c.then) talk(moment, done, c.then); else done && done(); };
  if (window.FINISHED && !list.length && !(node && node.thought)) return done && done();
  panel({ line: node && node.thought, moment, kind: list.length ? '' : 'one' }); fill(...(list.length ? list.map(c => press(c.say, () => on(c))) : [press('Next', () => on(), ICON.yes)]));
}
// A line with buttons that do things: options = [[label, run], ...]
function choose(moment, title, options, kind) { const node = nodeFor(moment); panel({ title, line: typeof node === 'string' ? node : node && node.thought, moment, kind }); fill(...options.map(([label, run]) => press(label, () => { shut(); run(); }))); }
const note = (text, done) => { panel({ title: text, kind: 'one' }); fill(press('Next', () => { shut(); done && done(); }, ICON.yes)); };
// What was inside a present. The real ones only exist in the private version
function reveal(gift, done) { if (gift.name) panel({ title: gift.name, line: gift.line }); else panel({ title: 'In progress' }); if (gift.picture) { const i = new Image(); i.src = gift.picture; i.alt = gift.name; $('line').hidden = false; $('line').append(i); } $('picks').className = 'one'; fill(press('Next', () => { shut(); done(); }, ICON.yes)); }

// The words for a moment, or its number on the writing list
const line = moment => { const n = nodeFor(moment); return { text: typeof n === 'string' ? n : n && n.thought, n: number(moment) || '' }; };

// A knob she can turn with a finger, the wheel or the arrow keys. turn(degrees) is called as it moves, rest() when she lets go
const el = (tag, cls, ...inside) => { const o = document.createElement(tag); if (cls) o.className = cls; o.append(...inside); return o; };
function knob(label, turn, rest = () => {}) {
  const cap = el('i'), o = el('div', 'knob', cap, label); o.tabIndex = 0; o.setAttribute('role', 'slider'); o.setAttribute('aria-label', label); let was = null, far = 0;
  const angle = e => { const r = cap.getBoundingClientRect(); return Math.atan2(e.clientY - r.y - r.height / 2, e.clientX - r.x - r.width / 2) * 180 / Math.PI; };
  o.onpointerdown = e => { was = angle(e); far = 0; o.setPointerCapture(e.pointerId); e.preventDefault(); }; o.onpointermove = e => { if (was === null) return; const now = angle(e); const by = ((now - was + 540) % 360) - 180; far += Math.abs(by); if (far > 5) turn(by); was = now; }; o.onpointerup = o.onpointercancel = () => { if (was !== null) rest(far > 5 ? 0 : 1); was = null; };
  o.onwheel = e => { e.preventDefault(); turn(Math.sign(e.deltaY) * 12); clearTimeout(o.wait); o.wait = setTimeout(rest, 250); }; o.onkeydown = e => { const k = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.code]; if (k) { e.preventDefault(); e.stopPropagation(); rest(k); } };
  o.set = (deg, now, text) => { cap.style.setProperty('--a', deg + 'deg'); o.setAttribute('aria-valuenow', now); if (text) o.setAttribute('aria-valuetext', text); }; return o;
}
const walkOff = (text, run) => { const b = press(text, () => { shut(); S.focus = null; run && run(); }); b.className = 'walk'; return b; };

// The radio: five made-up stations on a dial, and hiss in between. The dog and the nutcracker hear every change
const STATIONS = [[88.8, 'ballet', 'Ballet'], [92.4, 'trap', 'Trap'], [96.6, 'dubstep', 'Dubstep'], [101.2, 'orchestra', 'Orchestra'], [105.8, 'country', 'Country']], LOW = 87, HIGH = 108;
function tuneRadio(act) {
  const words = {}; let at = STATIONS.find(s => s[1] === SOUND.playing)[0], to = null, timer = 0; const place = f => (f - LOW) / (HIGH - LOW) * 100, near = () => STATIONS.reduce((a, b) => Math.abs(a[0] - at) < Math.abs(b[0] - at) ? a : b);
  const marks = Array.from({ length: 43 }, (_, i) => { const x = i / 42 * 100, big = i % 6 === 2; return `<rect x="${x}%" y="${big ? 34 : 40}%" width="1.5" height="${big ? 26 : 16}%"/>` + (big ? `<text x="${x}%" y="26%" text-anchor="middle">${LOW + i / 2}</text>` : ''); }).join(''), needle = el('div', 'needle'), glass = el('div', 'window', needle); glass.insertAdjacentHTML('afterbegin', `<svg>${marks}${STATIONS.map(s => `<circle cx="${place(s[0])}%" cy="80%" r="4.5" fill="#d62f72"/>`).join('').replaceAll('4.5', '4.5')}</svg>`);
  const number = el('b'), name = el('span'), desc = el('div', 'desc'), readout = el('div', 'readout', number, name, desc);
  const show = () => { // what comes out of the speaker depends on how close the needle is
    const s = near(), off = Math.abs(s[0] - at), on = off < .55, hiss = Math.min(1, Math.max(0, (off - .12) / .5)); needle.style.left = place(at) + '%'; number.textContent = (on ? s[0] : at).toFixed(1); name.textContent = on ? s[2] : ''; const w = words[s[1]] ||= line('station' + s[2]); desc.textContent = on ? w.text || w.n : ''; desc.className = on && !w.text ? 'desc todo' : 'desc'; desc.hidden = on && !w.text && !w.n; dial.set((at - LOW) * 34, at.toFixed(1), on ? s[0] + ' ' + s[2] : at.toFixed(1)); volume.set(SOUND.loud * 270 - 135, Math.round(SOUND.loud * 100)); SOUND.radio(SOUND.loud, hiss); if (on && SOUND.playing !== s[1]) SOUND.play(s[1]);
  };
  const move = f => { to = null; at = Math.min(HIGH - .4, Math.max(LOW + .4, f)); show(); }, glide = () => { clearTimeout(timer); if (to === null) return; at += (to - at) * .35; if (Math.abs(to - at) < .03) { at = to; to = null; } show(); if (to !== null) timer = setTimeout(glide, 25); };
  const settle = k => { if (k) { to = STATIONS[(STATIONS.indexOf(near()) + k + STATIONS.length) % STATIONS.length][0]; } else if (Math.abs(near()[0] - at) < 1.3) to = near()[0]; glide(); };
  const dial = knob('Tune', deg => move(at + deg / 34), settle), volume = knob('Volume', deg => { SOUND.loud = Math.min(1, Math.max(0, SOUND.loud + deg / 270)); show(); }, k => { if (k) { SOUND.loud = Math.min(1, Math.max(0, SOUND.loud + k * .1)); show(); } });
  const slide = e => { const r = glass.getBoundingClientRect(); move(LOW + (e.clientX - r.x) / r.width * (HIGH - LOW)); }; let held = false; glass.onpointerdown = e => { held = true; glass.setPointerCapture(e.pointerId); slide(e); }; glass.onpointermove = e => held && slide(e); glass.onpointerup = glass.onpointercancel = () => { held = false; settle(); };
  const node = line(act), leave = walkOff('Walk away', () => { did(act); to = near()[0]; clearTimeout(timer); at = to; show(); }); panel({ line: node.text, moment: act }); fill(el('div', '', glass, el('div', 'face', volume, readout, dial))); $('picks').className = 'set'; $('picks').after(leave); $('box').className = 'tuner'; S.focus = act; show();
}
// The TV: a knob that clicks from off through four channels to the Christmas movie, which has a star on the dial
function tuneTv(act) {
  const node = line(act); let turned = S.channel + 1, loose = 0; const was = S.channel, number = el('b'), name = el('div', 'desc'), last = CHANNELS.length;
  const show = () => { const film = turned === last; number.textContent = !turned ? 'Off' : film ? 'Christmas movie' : 'Channel ' + [2, 5, 9, 13][turned - 1]; number.className = film ? 'film' : ''; dial.set(turned * 48 - 120, turned, number.textContent); leave.classList.toggle('ready', film); }, click = n => { n = Math.min(last, Math.max(0, n)); if (n === turned) return; turned = n; tune(n - 1); SOUND.fx('click'); const said = n && nodeFor('tv' + (n - 1)); name.textContent = said ? typeof said === 'string' ? said : said.thought || '' : ''; show(); };
  const dial = knob('Channel', deg => { loose += deg; while (Math.abs(loose) >= 24) { const k = Math.sign(loose); loose -= k * 48; click(turned + k); } }, k => { loose = 0; if (k) click(turned + k); }), leave = walkOff('Walk away', () => { if (S.channel === MOVIE) did('movie'); else if (S.channel !== was) did(act); }); const star = el('em', 'star'); star.innerHTML = svg('<path d="M13 2l3.3 7.2 7.7.9-5.7 5.3 1.5 7.7L13 19.2l-6.8 3.9 1.5-7.7L2 10.1l7.7-.9z" fill="currentColor"/>'); dial.append(star);
  panel({ line: node.text, moment: act }); fill(el('div', 'tv', el('div', 'face', el('div', 'readout', number, name), dial))); $('picks').className = 'set'; $('picks').after(leave); $('box').className = 'tuner'; S.focus = act; show();
}

// The fridge: a close look inside. What she takes out is in her hands afterwards, and what she was holding from it goes back
const STOCK = ['carrots', 'milk', 'gun', 'chinese', 'chicken'], EATS = ['chinese', 'chicken']; // the dog will have either of those
function lookInside() {
  S.busy = true; S.focus = null; SLEIGH.kit.fade(() => { if (STOCK.includes(S.carrying)) carry(null); GAME.lift = 0;
    GAME.stage = FRIDGE.open({ missing: STOCK.filter(k => table.userData[k].visible || S.eaten.includes(k)), done(k) { GAME.stage.end(); GAME.stage = null; S.busy = false; if (k) carry(k); } }); });
}
const say = moment => { const n = nodeFor(moment); if (n) open(n); };
const ask = act => ACT[act].open ? ACT[act].open(act) : act === 'sleep' && ready() ? bedtime() : ACT[act].simple && ACT[act].simple() ? perform(act) : open(nodeFor(ACT[act].moment ? ACT[act].moment() : act), act);
$('sound').onclick = () => $('sound').setAttribute('aria-pressed', SOUND.toggle());

// Things she can carry
const held = { cookies: M.cookies(H.hold), carrots: M.carrots(H.hold), glass: M.glass(H.hold), ball: M.monsterBall(H.hold, 0, .08, .02, .13) }; for (const [k, x, z, turn] of [['milk', -.36, -.42, .5], ['gun', -.06, .66, 0], ['chinese', -.45, .4, .5], ['chicken', .55, -.02, -.7]]) { const small = (p, size) => { const g = M.group(p); FRIDGE.model[k](g); g.scale.setScalar(size); return g; }; held[k] = small(H.hold, k === 'gun' ? .34 : .3); held[k].position.y = -.08; const o = table.userData[k] = small(table, .27); o.position.set(x, .86, z); o.rotation.y = turn; o.visible = false; } held.phone = M.group(H.hold, 0, .1, .12); M.box(held.phone, .2, .36, .03, '#2b2333', 0, 0, 0, .014); M.put(held.phone, new T.PlaneGeometry(.17, .32), M.glow('#dfeaff', 1.4), 0, 0, -.017).rotation.y = Math.PI; const carry = k => { S.carrying = k; kitchen.userData.ball.visible = k !== 'ball' && !S.follow && !S.thrown; for (const n in held) held[n].visible = n === k; }; carry(null);

// Actions: where to stand, where the marker floats, what happens
const ACT = {
  sleep: { at: [-.85, -.3], mark: [-2.1, 1.0, -1.3], of: [bed], takes: 2.6, run() { SOUND.asleep(true); S.sleep = 2.4; S.back = hero.position.clone(); hero.position.set(-2.15, .74, -2.1); hero.rotation.y = 0; H.body.rotation.x = -Math.PI / 2; H.body.position.set(0, .16, .6); } },
  tv: { at: [-2.2, 2.6], mark: [-2.9, 1.85, 1.65], of: [tv], view: [1.3, .42, .5], wide: 3.5, eye: [-2.9, 1.15, 1.5], open: tuneTv, run() { tune((S.channel + 1) % CHANNELS.length); const n = nodeFor('tv' + S.channel); if (n) later.push([.7, n, 'tv']); } },
  lamp: { at: [-1.2, .2], mark: [-3.3, 1.3, -2.9], of: [stand], run() { S.lamp = !S.lamp; } },
  water: { at: [2.2, -2.0], mark: [2.35, 1.55, -2.9], of: [], takes: 2.4, run() { carry('glass'); S.drink = 2.2; held.glass.userData.water.visible = true; } },
  takeCookies: { part: true, at: [1.75, -2.05], mark: [1.84, 1.35, -2.7], of: [kitchen], ok: () => !table.userData.cookies.visible && S.carrying !== 'cookies', run() { carry('cookies'); } },
  fridge: { at: [3.1, -1.95], mark: [3.27, 1.75, -2.4], of: [fridge], open: lookInside, run() {} },
  putDown: { at: [1.45, 1.45], mark: [2.35, 1.4, .75], of: [table], ok: () => S.carrying === 'cookies' || STOCK.includes(S.carrying), simple: () => S.carrying !== 'cookies' && S.carrying !== 'carrots', moment: () => S.carrying === 'cookies' ? 'putCookies' : 'putCarrots', run() { const k = S.carrying; table.userData[k].visible = true; carry(null); } },
  radio: { at: [1.3, .5], mark: [2.55, 1.75, .38], of: [table.userData.radio], view: [.75, .5, 1.1], wide: 3.6, eye: [.78, .62, -.2], open: tuneRadio, run() {} },
  window: { at: [1.35, -2.35], mark: [1.2, 2.3, -3.3], of: [], run() { S.gust = 10; } },
  nutcracker: { at: [.85, -1.3], mark: [.55, 1.62, -2.0], of: [nut], run() { S.chomp = 1.4; } },
  dog: { at: [.75, 1.75], mark: [.1, 1.5, .8], of: [dog], ok: () => S.carrying !== 'ball' && !S.chase, simple: () => EATS.includes(S.carrying), run() { S.wag = 2.4; if (EATS.includes(S.carrying)) { S.eaten.push(S.carrying); carry(null); SOUND.fx('bark'); } else if (S.follow) SOUND.fx('bark'); } },
  takeBall: { part: true, at: [1.35, -2.05], mark: [1.86, 2.4, -3.1], of: [kitchen.userData.ball], ok: () => kitchen.userData.ball.visible, run() { carry('ball'); } },
  throwBall: { part: true, at: [-.45, 1.75], mark: [.1, 1.5, .8], of: [], ok: () => S.carrying === 'ball', takes: 14, run() { S.thrown = true; carry(null); S.shot = { eye: [-.3, .55, 1.6], view: [.6, .75, 1.2], wide: 4.2 }; S.chase = CATCH({ scene, hero, dog, S, done() { S.chase = null; S.follow = FOLLOW(hero, dog, S); S.shot = null; S.focus = null; const n = nodeFor('dogCaught'); if (n && n.choices) talk('dogCaught', null, n); else think(typeof n === 'string' ? n : n && n.thought, 'dogCaught'); did('throwBall'); } }); } },
  stockings: { at: [2.6, -1.75], mark: [1.2, 1.0, -2.95], of: [], ok: () => !S.done.stockings, view: [.22, .3, 1], wide: 2.2, eye: [1.22, 1.0, -3.2], open: hangUp, run() {} },
  clock: { at: [-2.55, .5], mark: [-3.0, 1.35, .35], of: [clock3d], view: [1.2, .3, .55], wide: 2.6, eye: [-3.3, 1.95, .4], run() {} },
  calendar: { at: [-.85, -1.05], mark: [-2.0, 2.5, -3.3], of: [calendar], view: [.35, .3, 1.2], wide: 2.3, eye: [-2.0, 2.55, -3.4], run() { S.sway = 1.4; } }
};
kitchen.userData.ball.traverse(o => o.userData.act = 'takeBall');
for (const [k, a] of Object.entries(ACT)) { a.of.forEach(g => g.traverse(o => o.userData.act = k)); a.m = M.group(scene, ...a.mark); }

// Three stockings under the window, one for each of them. She hangs them up with a tap on each hook
const HOOKS = [['#ff8fbd'], ['#d9344f'], ['#8fd6c4', true]].map(([color, paw], i) => { const x = .74 + i * .46; M.ball(scene, .035, '#ffbe45', x, 1.2, -3.32); const s = M.stocking(scene, color, paw); s.position.set(x, 1.19, -3.1); s.visible = false; return { s, m: M.group(scene, x, 1.02, -3.05), swing: 0 }; });
function hangUp(act) { const n = nodeFor(act); S.busy = true; S.focus = act; S.hang = { left: 3, t: 0 }; think(typeof n === 'string' ? n : n && n.thought, act); }
function hook(e) { // any tap hangs the closest one that is still missing
  const free = HOOKS.filter(h => !h.s.visible); if (!free.length) return; const far = h => { const v = h.m.position.clone().project(cam); return Math.hypot((v.x + 1) / 2 * vw - e.clientX, (1 - v.y) / 2 * vh - e.clientY); }, h = free.reduce((a, b) => far(a) < far(b) ? a : b);
  h.s.visible = true; h.swing = 1; SOUND.fx('pop'); if (!--S.hang.left) { SOUND.fx('jingle'); S.hang.t = 1.1; }
}

// The evening: six things, in the order she'd do them. She can pick any, and the next one is always lit up
const food = () => S.carrying === 'cookies' || STOCK.includes(S.carrying), STEPS = [
  { key: 'radio', label: 'Turn on the radio', act: () => 'radio', icon: '<path d="M3 10h20v12H3zM8 10l10-6M16.5 14h3M16.5 18h3"/><circle cx="9" cy="16" r="2.4"/>' },
  { key: 'stockings', label: 'Hang the stockings', act: () => 'stockings', icon: '<path d="M9 3h10v4H9zM10 7v7l-5 4q-2 4 2 5h4l7-6V7"/>' },
  { key: 'snack', label: 'Leave out a snack', act: () => food() ? 'putDown' : 'fridge', also: ['takeCookies'], icon: '<path d="M13 4a9 9 0 1 0 9 9q-4 0-4-4-5 0-5-5zM9.5 12h.01M12 18h.01M16 14.5h.01"/>' },
  { key: 'ball', label: 'Throw the ball', act: () => S.carrying === 'ball' ? 'throwBall' : 'takeBall', icon: '<circle cx="13" cy="13" r="9.5"/><path d="M3.5 13h6M16.5 13h6"/><circle cx="13" cy="13" r="3"/>' },
  { key: 'movie', label: 'Put on a movie', act: () => 'tv', icon: '<path d="M3 9h20v13H3zM8 3l5 6 5-6"/>' },
  { key: 'bed', label: 'Go to bed', act: () => 'sleep', icon: '<path d="M3 5v17M3 18h20v4M23 18v-2q0-4-4-4h-8v6M7 14h.01"/>' }];
const FINISH = { radio: 'radio', stockings: 'stockings', putDown: 'snack', throwBall: 'ball', movie: 'movie' }, ready = () => STEPS.every(s => S.done[s.key] || s.key === 'bed');
const upNext = () => !S.done.ball && S.carrying === 'ball' ? STEPS[3] : !S.done.snack && food() ? STEPS[2] : STEPS.find(s => !S.done[s.key]);
// The clock chimes after everything she does, and jumps ahead: 12 minutes for one of the six, 5 for anything else
function did(act) { const key = FINISH[act], first = key && !S.done[key]; if (first) S.done[key] = true; chime(first ? 12 : 5); }
function chime(minutes) { S.minutes = Math.min(S.minutes + minutes, LAST); S.gong = 1; SOUND.fx('chime'); const p = $('time'); p.classList.remove('chime'); void p.offsetWidth; p.classList.add('chime'); }
let PET; const SOLID = [[-2.2, -2.5, 1.15], [-2.2, -1.1, 1.15], [-.4, -2.65, .85], [.55, -2, .3], [2.2, -3, .7], [3.27, -2.95, .7], [2.35, .75, .8], [-3.25, 1.55, .9], PET = [.1, .8, .55], [-3.1, 2.9, .5], [-3.4, .33, .35]];

let goal = null, then = null, stuck = 0, clock = 0, look = new T.Vector3(0, .6, 0), eye = new T.Vector3(.78, .72, 1.12).normalize(), wide = 11, lift = 0, side = 0, vw, vh;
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

// The clock only runs while she walks: 90 seconds of walking would take her from 10:00 to bedtime. Then it's her phone until midnight
const LAST = 24 * 60, BED = LAST - 15, PACE = (BED - 22 * 60) / 90; let finale = null, ending = null;
const walkTo = (x, z) => { goal = new T.Vector3(x, 0, z); then = null; stuck = 0; }; walkTo.done = () => !goal;
function bedtime(straight) { // straight to midnight, for testing the crash
  if (finale) return; S.minutes = straight ? LAST : BED; if (!straight) chime(0); SOUND.loud = 1; /* the radio's volume stays in the apartment */ carry(null); S.drink = 0; S.focus = null; S.think = 0; later.length = 0; if (S.channel !== MOVIE) tune(MOVIE); S.done = { ...S.done, bed: true };
  finale = FINALE({ scene, S, hero, dog, walkTo, straight, carry, think: moment => { const n = nodeFor(moment); think(typeof n === 'string' ? n : n && n.thought, moment); }, wrote: moment => !!line(moment).text, look: s => S.shot = s, dark: yes => { S.lamp = !yes; SOUND.asleep(yes); S.night = yes; if (!yes) tune(-1); },
    lie() { goal = null; S.asleep = true; hero.position.set(-2.15, .74, -2.1); hero.rotation.y = 0; H.body.rotation.x = -Math.PI / 2; H.body.position.set(0, .16, .6); },
    wake(x, z, turn) { S.asleep = S.phone = false; H.body.rotation.set(0, 0, 0); H.body.position.set(0, 0, 0); hero.position.set(x, 0, z); hero.rotation.y = turn; } });
}
const clockText = m => { const h = Math.floor(m / 60) % 24; return `${h % 12 || 12}:${String(Math.floor(m % 60)).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`; };
function step(d) {
  if (GAME.paused) return; if (GAME.stage) return GAME.stage.step(d);
  if (OPENING.active) { clock += d; tree.userData.lights.forEach((o, i) => o.material.emissiveIntensity = 1.1 + .7 * Math.sin(clock * 2.4 + i * 1.7)); return OPENING.step(d); }
  clock += d; const t = clock, arms = S.carrying && S.carrying !== 'glass' ? -1.15 : 0;
  const free = !S.busy && !S.over && !S.chase && S.sleep <= 0; if (free) { if (goal) S.minutes = Math.min(BED, S.minutes + d * PACE); if (S.minutes >= BED && !goal && !later.length && S.drink <= 0 && S.rest <= 0) bedtime(); } $('time').hidden = false; const now = clockText(Math.min(Math.round(S.shown), LAST)); if ($('time').textContent !== now) $('time').textContent = now;
  if (S.rest > 0 && (S.rest -= d) <= 0 && !S.busy) S.focus = null; if (S.think > 0 && (S.think -= d) <= 0) $('idea').hidden = true;
  if (S.hang && S.hang.t > 0 && (S.hang.t -= d) <= 0) { S.hang = null; S.busy = false; S.focus = null; did('stockings'); } HOOKS.forEach((h, i) => { h.swing *= Math.exp(-d * 1.6); h.s.rotation.z = h.swing * .7 * Math.sin(t * 8 + i); h.s.position.y = 1.19 + Math.max(0, h.swing - .8) * .8; });
  if (finale) finale.step(d, still); if (S.chase) S.chase.step(d);
  if (S.sleep > 0) { S.sleep -= d; if (S.sleep <= 0) { S.gust = 12; SOUND.asleep(false); hero.position.copy(S.back); H.body.rotation.set(0, 0, 0); H.body.position.set(0, 0, 0); } }
  else if (goal && !S.busy) walk(d); else if (!S.asleep) { H.body.position.y = 0; H.body.rotation.z = 0; if (!still) H.body.scale.y = 1 + .012 * Math.sin(t * 2.5); }
  if (S.drink > 0) { S.drink -= d; held.glass.position.y = Math.min(.38, (2.2 - S.drink) * .5); held.glass.rotation.x = -Math.max(0, Math.min(.9, (1.5 - S.drink))); held.glass.userData.water.visible = S.drink > .6; if (S.drink <= 0) { carry(null); held.glass.position.y = 0; } }
  H.arms.forEach(a => a.rotation.x = S.drink > 0 ? -1.6 : S.hang ? -2.6 : S.phone ? -1.5 : arms); H.eyes.forEach(e => e.scale.y = S.asleep && !S.phone || S.sleep > 0 || t % 4 > 3.88 ? .15 : 1);
  for (let i = later.length; i--;) if ((later[i][0] -= d) <= 0) { const [, node, act] = later.splice(i, 1)[0]; if (S.busy) later.push([.2, node, act]); else { open(node); S.focus = act; } }
  const C = clock3d.userData, sec = still ? 0 : Math.floor(t); S.shown += (S.minutes - S.shown) * Math.min(1, d * 2.5); S.gong *= Math.exp(-d * 1.8); clock3d.rotation.z = still ? 0 : S.gong * .06 * Math.sin(t * 16); C.minute.rotation.z = -S.shown / 60 * Math.PI * 2; C.hour.rotation.z = -S.shown / 720 * Math.PI * 2; C.second.rotation.z = -sec / 60 * Math.PI * 2; C.swing.rotation.z = still ? 0 : .2 * Math.sin(t * Math.PI);
  const D = table.userData.radio.userData, hit = still ? 0 : SOUND.beat ** 3; D.body.scale.set(1 + hit * .03, 1 + hit * .06, 1); D.speaker.scale.y = 1 + hit * .8; D.needle.position.x += (.06 + STATIONS.findIndex(q => q[1] === SOUND.playing) * .04 - D.needle.position.x) * Math.min(1, d * 6);
  if (S.sway > 0) S.sway -= d; calendar.rotation.z = S.sway > 0 ? .06 * S.sway * Math.sin(t * 9) : 0;
  if (S.chomp > 0) S.chomp -= d; nut.userData.jaw.position.y = -.07 - (S.chomp > 0 ? .05 * Math.abs(Math.sin(t * 14)) : 0);
  if (S.wag > 0) S.wag -= d; dog.userData.tail.rotation.z = Math.sin(t * (S.wag > 0 ? 22 : 3)) * (S.wag > 0 ? .7 : .12); dog.userData.head.rotation.z = S.wag > 0 ? .22 * Math.sin(t * 5) : 0; dog.userData.head.position.y = .56 + (still ? 0 : .012 * Math.sin(t * 2)); const trots = S.follow && !S.asleep && S.sleep <= 0 ? S.follow(d) : false; dance(d, S.focus === 'radio', still, !!S.chase || trots); if (trots) dog.userData.paws.forEach((p, i) => p.rotation.x = -.7 * Math.max(0, Math.sin(S.trot + i * Math.PI))); if (S.follow) { ACT.dog.mark[0] = ACT.dog.m.position.x = dog.position.x; ACT.dog.m.position.z = dog.position.z; PET[2] = -9; }
  if (S.channel === 0 && !still || S.channel === MOVIE && (S.sting -= d) <= 0) { S.sting = still ? 1 : .1; tune(S.channel); } tree.userData.lights.forEach((o, i) => o.material.emissiveIntensity = still ? 1.3 : 1.1 + .7 * Math.sin(t * 2.4 + i * 1.7));
  S.gust += (1 - S.gust) * Math.min(1, d * .7); for (let i = 0; i < N; i++) { pos[i * 3 + 1] -= fall[i] * d * S.gust; pos[i * 3] += Math.sin(t + i) * .003 * S.gust; if (pos[i * 3 + 1] < -11) pos[i * 3 + 1] = 11; } sg.attributes.position.needsUpdate = true;
  S.dim += ((S.sleep > 0 || S.night ? .32 : S.lamp ? 1 : .72) - S.dim) * Math.min(1, d * 5); amb.intensity = 1.55 * S.dim; key.intensity = 1.75 * S.dim; lamp.intensity = S.lamp && S.sleep <= 0 ? 9 : 0; stand.userData.shade.material.emissiveIntensity = S.lamp && S.sleep <= 0 ? 1 : .05;
  for (const a of Object.values(ACT)) a.m.visible = (!a.ok || a.ok()) && S.sleep <= 0 && !S.busy && !S.over && !S.chase;
  aim(Math.min(1, d * 3));
}
function aim(k) { // follow her; lean in on whatever she is thinking about
  const tall = vw / vh < .9, f = S.shot || S.focus && ACT[S.focus], box = S.phone ? $('phone').offsetHeight * (vw > vh ? 0 : 1) : S.busy ? $('box').offsetHeight + 12 : 0, all = Math.max(tall ? 8.2 : 12, 10.6 * vw / vh), drift = tall ? .42 : .1; side += ((S.phone && vw > vh ? vw * .2 : 0) - side) * k;
  const want = f ? new T.Vector3(...(f.eye || [(f.mark[0] + hero.position.x) / 2, 1, (f.mark[2] + hero.position.z) / 2])) : new T.Vector3(hero.position.x * drift, .35, hero.position.z * drift);
  const zoom = f ? Math.max(f.wide || 6.2, (f.wide ? f.wide : 5.4) * vw / Math.max(200, vh - box)) : all; look.lerp(want, k); eye.lerp(new T.Vector3(...(f && f.view || [.78, .72, 1.12])).normalize(), k); wide += ((zoom) - wide) * k; lift += ((box ? box / 2 : tall ? vh * -.035 : 0) - lift) * k;
  const dist = wide / (2 * Math.tan(cam.fov * Math.PI / 360) * vw / vh);
  cam.aspect = vw / vh; cam.position.copy(look).addScaledVector(eye.clone().normalize(), dist); cam.far = dist + 80; scene.fog.near = Math.max(dist + 4, 30); scene.fog.far = scene.fog.near + 30; cam.lookAt(look); if (S.shake > 0) { const j = S.shake * .16; S.shake = Math.max(0, S.shake - .02); cam.position.x += (Math.random() - .5) * j; cam.position.y += (Math.random() - .5) * j; } cam.setViewOffset(vw, vh, side, lift, vw, vh); cam.updateProjectionMatrix();
}

// Markers: a small dot beside everything she can use, a badge on the six things to do, and the next one lit up and bouncing.
// They only show where to tap; the picture underneath takes the taps
const badge = (cls, label, run) => { const b = document.createElement('button'); b.className = cls; b.ariaLabel = label; b.onclick = run; return b; }, NAMED = { sleep: 'Bed', tv: 'TV', lamp: 'Lamp', water: 'Glass of water', takeCookies: 'Cookies', fridge: 'Fridge', putDown: 'Table', radio: 'Radio', window: 'Window', nutcracker: 'Nutcracker', dog: 'Dog', takeBall: 'Ball', throwBall: 'Throw the ball', stockings: 'Stockings', clock: 'Grandfather clock', calendar: 'Advent calendar' };
const pins = Object.fromEntries(Object.keys(ACT).map(k => { const b = badge('pin', NAMED[k], () => idle() && go(k)), s = STEPS.find(s => ['fridge', 'putDown'].includes(k) ? s.key === 'snack' : ['takeBall', 'throwBall'].includes(k) ? s.key === 'ball' : s.act() === k); if (s) b.innerHTML = svg(s.icon); $('marks').append(b); return [k, { b, m: ACT[k].m, size: 0 }]; }));
const hooks = HOOKS.map((h, i) => { const b = badge('pin next', 'Hook ' + (i + 1), () => S.hang && hook({ clientX: b.offsetLeft, clientY: b.offsetTop })); b.innerHTML = svg(STEPS[1].icon); $('marks').append(b); return { b, m: h.m, h }; });
const todo = STEPS.map(s => { const b = badge('', s.label, () => idle() && go(s.act())); b.innerHTML = svg(s.icon) + `<span>${s.label}</span>`; $('todo').append(b); return b; });
const idle = () => !(OPENING.active || GAME.stage || S.over || S.chase || S.busy || S.sleep > 0 || S.drink > 0 || later.length);
function place(p, on, cls, keep) { // put a pin over its spot on the screen. keep holds it inside the edges, so the next thing is never out of sight
  if (p.b.hidden === on) p.b.hidden = !on; if (!on) { p.size = 0; return; } if (p.cls !== cls) p.b.className = p.cls = cls; const v = p.m.position.clone().project(cam); let x = (v.x + 1) / 2 * vw, y = (1 - v.y) / 2 * vh; if (keep) { x = Math.min(vw - 30, Math.max(30, x)); y = Math.min(vh - 40, Math.max(150, y)); } p.x = x; p.y = y; p.b.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`; p.size = keep ? 46 : cls === 'pin step' ? 34 : 26;
}
function signs() {
  const home = !OPENING.active && !GAME.stage && !S.over, live = home && !S.busy && !S.chase && S.sleep <= 0, next = upNext(), want = next && next.act(); if ($('marks').hidden === home) $('marks').hidden = !home; if ($('todo').hidden === live) $('todo').hidden = !live; if (GAME.stage || OPENING.active) $('idea').hidden = true; if (!home) return;
  for (const k in pins) { const s = STEPS.find(s => !S.done[s.key] && s.act() === k); place(pins[k], live && ACT[k].m.visible, 'pin' + (k === want ? ' step next' : s && (s.key !== 'bed' || ready()) ? ' step' : '') + (then === k ? ' going' : ''), k === want); }
  for (const p of hooks) place(p, !!S.hang && !p.h.s.visible, 'pin next', false); STEPS.forEach((s, i) => { const c = S.done[s.key] ? 'done' : s === next ? 'now' : ''; if (todo[i].className !== c) todo[i].className = c; });
}
let sharp = 2, slow = 0; // on a slow phone the picture gets a little softer, so it stays smooth
const size = () => { vw = innerWidth; vh = innerHeight; renderer.setPixelRatio(Math.min(devicePixelRatio, sharp)); renderer.setSize(vw, vh, false); if (!OPENING.active && !GAME.stage) aim(1); }; addEventListener('resize', size);

const ray = new T.Raycaster();
$('c').addEventListener('pointerdown', e => {
  if (S.hang) return hook(e); if (!idle()) return; S.focus = null; S.rest = 0; ray.setFromCamera(new T.Vector2(e.clientX / vw * 2 - 1, 1 - e.clientY / vh * 2), cam);
  let best = null, near = 0; for (const k in pins) { const p = pins[k]; if (!p.size) continue; const q = Math.hypot(p.x - e.clientX, p.y - e.clientY) - p.size; if (q < near) { near = q; best = k; } }
  const h = ray.intersectObjects(scene.children, true).find(h => h.object.isMesh && h.object.visible); if (best) go(best); else if (h) h.object.userData.act ? go(h.object.userData.act) : go(null, h.point);
});
for (const a of Object.values(ACT)) a.m.visible = false;
// A stage is a chapter with its own scene and camera; the apartment shows when there isn't one
function draw() {
  const G = GAME.stage; if (GAME.paused) return; signs(); SKIP.look(); if (!G) return renderer.render(scene, cam); $('time').hidden = true; const B = $('box'), beside = !B.hidden && B.className === 'route' && vw >= 900, box = B.hidden || beside ? 0 : B.offsetHeight + 12; GAME.lift += (box / 2 - GAME.lift) * .15; GAME.slide += ((beside ? B.offsetWidth / 2 : 0) - GAME.slide) * .15; G.cam.aspect = vw / vh; G.cam.setViewOffset(vw, vh, GAME.slide, GAME.lift, vw, vh); G.cam.updateProjectionMatrix(); renderer.render(G.scene, G.cam);
}
// The skip arrow leads from the opening to the poem, from the evening to bed, and then wherever the scene on screen says
function skipTo() {
  if (OPENING.active) return $('poem').hidden ? OPENING.skip : null; if (GAME.stage) return GAME.stage.skip || null; if (finale) return finale.skip; if (S.chase || S.sleep > 0) return null;
  return () => { shut(); $('idea').hidden = true; S.hang = null; goal = then = null; for (const h of HOOKS) h.s.visible = true; for (const s of STEPS) S.done[s.key] = true; bedtime(); };
}
// A photo of another little scene, taken between two frames
function snap(set, eye, w, h) { renderer.setPixelRatio(1); renderer.setSize(w, h, false); eye.aspect = w / h; eye.updateProjectionMatrix(); renderer.render(set, eye); const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(renderer.domElement, 0, 0); size(); return c; }
window.GAME = { S, ACT, hero, cam, dog, line, ask, carry, table, say, talk, choose, note, reveal, panel, shut, bedtime, snap, clockText, STEPS, upNext, HOOKS, skipTo, stage: null, lift: 0, slide: 0, paused: false, get finale() { return finale; }, idle: () => !goal, step, draw, get info() { return renderer.info; }, frame(n) { for (let i = 0; i < n; i++) step(.04); draw(); } };
tune(-1); clock3d.userData.hour.rotation.z = -S.shown / 720 * Math.PI * 2;
OPENING.begin(scene, cam, $('c'), () => { wide = 5; look.set(-.8, .7, 2); aim(0); say('start'); }); size();
// For testing: ?apartment=1 skips the opening, ?go=bed, crash, sleigh, presents, northpole or a city (tokyo, cairo, rio, honolulu) skips further, and ride-tokyo skips the dive
GAME.jump = to => { OPENING.skip(); $('poem').click(); if (to === 'crash') bedtime(true); else if (to === 'bed') bedtime(); else if (to !== 'apartment') SLEIGH.start(to); };
const query = new URLSearchParams(location.search), jump = query.get('go') || (query.has('apartment') ? 'apartment' : ''); if (jump) GAME.jump(jump);
let last = 0; const loop = ms => { slow += ((ms - last > 30 ? 1 : 0) - slow) * .02; if (slow > .65 && sharp > 1) { sharp = sharp > 1.5 ? 1.5 : 1; slow = 0; size(); } step(Math.min(.05, (ms - last) / 1000)); last = ms; draw(); requestAnimationFrame(loop); };
if (window.HOLD) GAME.frame(2); else requestAnimationFrame(loop);
})();
