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
const teddy = M.teddy(scene, -2.85, .86, -.8, .95), basket = M.basket(scene), pillow = M.pillow(scene), cart = M.cart(scene); teddy.scale.setScalar(1.2);
const dance = DANCE(scene, dog, nut), hero = M.hero(scene), H = hero.userData; hero.position.set(-1.0, 0, 2.2); hero.rotation.y = .6; const nutHome = nut.position.clone();

const amb = new T.HemisphereLight('#ffdfe9', '#8a4a78', 1.55), key = new T.DirectionalLight('#ffe0c8', 1.75), lamp = new T.PointLight('#ffb870', 9, 6, 1.7), tvLight = new T.PointLight('#ffe2b0', 4, 4, 1.8), treeLight = new T.PointLight('#ffcf8a', 5, 4, 1.8);
key.position.set(5, 10, 7); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); Object.assign(key.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7, far: 30 }); key.shadow.normalBias = .03; key.shadow.bias = -.0005; key.shadow.radius = 5;
lamp.position.set(-3.1, 1.5, -2.6); tvLight.position.set(-2.4, 1.1, 1.55); treeLight.position.set(-.2, 1.5, -1.5); const grace = new T.PointLight('#ffe3a0', 0, 3.6, 1.4); grace.position.set(-1.1, 1.75, -1.0); scene.add(amb, key, lamp, tvLight, treeLight, grace);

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
tv.userData.screen.material.map = screen; const S = { channel: -1, lamp: true, carrying: null, sleep: 0, gust: 1, dim: 1, drink: 0, chomp: 0, wag: 0, sway: 0, busy: false, focus: null, shot: null, shake: 0, over: false, follow: false, eaten: [], minutes: 22 * 60, shown: 22 * 60, done: {}, think: 0, rest: 0, hang: null, gong: 0, sting: 0, pray: 0, still: 0, hinted: {}, tries: {}, flips: 0, read: false, spent: 0 };
const tune = n => { S.channel = n; const g = screen.image.getContext('2d'); if (n < 0) { g.fillStyle = '#2a1d33'; g.fillRect(0, 0, 96, 64); } else CHANNELS[n](g, 96, 64); screen.needsUpdate = true; tvLight.intensity = n < 0 ? 0 : 4; };

// Dialogue box. It opens before each action, and her choice decides whether the action happens.
// A moment that has no words yet passes without any box
const used = {}, svg = d => `<svg viewBox="0 0 26 26">${d}</svg>`, ICON = { yes: '<svg viewBox="0 0 26 26"><path d="M5 14l6 6L21 7"/></svg>', no: '<svg viewBox="0 0 26 26"><path d="M7 7l12 12M19 7L7 19"/></svg>' };
function nodeFor(moment) { const list = (window.WORDS || {})[moment]; if (!list || !list.length) return null; const n = Math.min(used[moment] || 0, list.length - 1); used[moment] = (used[moment] || 0) + 1; return list[n]; }
const later = []; // things to show once an action has finished
function open(node, act) {
  if (typeof node === 'string') node = { thought: node };
  const choices = (node && node.choices || []).filter(c => c.say);
  if (!choices.length) { S.busy = false; think(node && node.thought); if (act) perform(act); else S.focus = null; return; }
  const pick = c => { $('box').hidden = true; S.busy = false; if (c.song) SOUND.play(c.song); if (c.does && act) perform(act, c.then); else if (c.then) open(c.then); else S.focus = null; };
  panel({ line: node.thought }); $('picks').replaceChildren(...choices.map(c => press(c.say, () => pick(c)))); $('picks').hidden = false; S.busy = true; if (act) S.focus = act;
}
function perform(act, then) { const a = ACT[act], takes = a.takes || .8; S.focus = act; S.rest = a.view ? 2.6 : Math.min(2.4, takes + .5); a.run(); if (then) later.push([takes, then]); if (!a.part) did(act); }
// A thought floats by without stopping her. With who: 'dog' it is his, and he says it out loud
function think(text, who) { if (!text) return; $('idea').textContent = text; $('idea').style.cssText = ''; $('idea').className = (S.phone ? 'high' : '') + (who ? ' says' : ''); $('idea').hidden = false; S.voice = who || ''; S.from = null; S.think = Math.max(3.2, text.length * .065); }
// What the dog has to say about the music
function dogTalks() { const on = SOUND.playing, text = (WORDS.dogSays || {})[on === 'ballet' && !S.fed ? 'hungry' : on]; if (!text) return; think(text, 'dog'); S.rest = S.think; S.chat = { t: 0, next: .25, text }; }
function chatter(d) { // his mouth goes and his voice comes out until he is done. CAPITALS are low and loud
  const c = S.chat, D = dog.userData; if (!c) return; if ((c.t += d) > c.text.length * .055 + .25 || S.voice !== 'dog' || $('idea').hidden || $('idea').textContent !== c.text) { S.chat = null; return; } D.mouth.scale.y = 1 + 1.7 * Math.abs(Math.sin(c.t * 12)); D.head.rotation.x += .07 * Math.sin(c.t * 12);
  if (c.t > c.next) { const at = Math.floor((c.t - .25) / .055), loud = /[A-Z]{3}/.test(c.text.slice(at, at + 5)); c.next = c.t + (loud ? .24 : .15); SOUND.fx(loud ? 'talk70' : 'talk190'); }
}
// Every box is drawn here
function panel({ title, line, kind = '' }) {
  $('title').textContent = title || ''; $('title').hidden = !title; $('line').textContent = line || ''; $('line').hidden = !line; $('picks').className = $('box').className = kind; $('picks').style.marginTop = title || line ? '' : 0; $('box').onclick = null; $('box').hidden = false;
}
const press = (label, run, icon) => { const b = document.createElement('button'); if (icon) { b.innerHTML = icon; b.ariaLabel = label; } else b.textContent = label; b.onclick = e => { e.stopPropagation(); run(); }; return b; };
const shut = () => { $('box').hidden = true; S.busy = false; document.querySelectorAll('#box>.walk').forEach(b => b.remove()); };
const fill = (...list) => { $('picks').replaceChildren(...list); $('picks').hidden = !list.length; S.busy = true; };
// Someone speaks. Any choices lead on to more lines, and done() runs after the last one
function talk(moment, done, node = nodeFor(moment)) {
  if (typeof node === 'string') node = { thought: node }; const list = (node && node.choices || []).filter(c => c.say), on = c => { shut(); if (c && c.song) SOUND.play(c.song); if (c && c.then) talk(moment, done, c.then); else done && done(); };
  if (!list.length && !(node && node.thought)) return done && done();
  panel({ line: node && node.thought, kind: list.length ? '' : 'one' }); fill(...(list.length ? list.map(c => press(c.say, () => on(c))) : [press('Next', () => on(), ICON.yes)]));
}
// A line with buttons that do things: options = [[label, run], ...]
function choose(moment, title, options, kind) { const node = nodeFor(moment); panel({ title, line: typeof node === 'string' ? node : node && node.thought, kind }); fill(...options.map(([label, run]) => press(label, () => { shut(); run(); }))); }
const note = (text, done) => { panel({ title: text, kind: 'one' }); fill(press('Next', () => { shut(); done && done(); }, ICON.yes)); };
// What was inside a present. The real ones only exist in the private version, and an empty box says nothing
function reveal(gift, done) { if (!gift.name && !gift.all) return void setTimeout(done, self.HOLD ? 0 : 900); panel({ title: gift.name, line: gift.line }); if (gift.picture) { const i = new Image(); i.src = gift.picture; i.alt = gift.name; if (gift.card) i.className = 'card'; $('line').hidden = false; $('line').append(i); } if (gift.all) { const d = document.createElement('div'); d.className = 'all'; for (const q of gift.all) { const f = document.createElement('figure'), i = new Image(), c = document.createElement('figcaption'); i.src = q.picture; i.alt = q.alt; c.textContent = q.name; f.append(i, c); d.append(f); } $('line').hidden = false; $('line').append(d); } $('picks').className = 'one'; fill(press('Next', () => { shut(); done(); }, ICON.yes)); }

// The words for a moment, if it has any
const line = moment => { const n = nodeFor(moment); return { text: typeof n === 'string' ? n : n && n.thought || '' }; };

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
    const s = near(), off = Math.abs(s[0] - at), on = off < .55, hiss = Math.min(1, Math.max(0, (off - .12) / .5)); needle.style.left = place(at) + '%'; number.textContent = (on ? s[0] : at).toFixed(1); name.textContent = on ? s[2] : ''; const w = words[s[1]] ||= line('station' + s[2]); desc.textContent = on ? w.text : ''; desc.hidden = on && !w.text; dial.set((at - LOW) * 34, at.toFixed(1), on ? s[0] + ' ' + s[2] : at.toFixed(1)); volume.set(SOUND.loud * 270 - 135, Math.round(SOUND.loud * 100)); SOUND.radio(SOUND.loud, hiss); if (on && SOUND.playing !== s[1]) SOUND.play(s[1]);
  };
  const move = f => { to = null; at = Math.min(HIGH - .4, Math.max(LOW + .4, f)); show(); }, glide = () => { clearTimeout(timer); if (to === null) return; at += (to - at) * .35; if (Math.abs(to - at) < .03) { at = to; to = null; } show(); if (to !== null) timer = setTimeout(glide, 25); };
  const settle = k => { if (k) { to = STATIONS[(STATIONS.indexOf(near()) + k + STATIONS.length) % STATIONS.length][0]; } else if (Math.abs(near()[0] - at) < 1.3) to = near()[0]; glide(); };
  const dial = knob('Tune', deg => move(at + deg / 34), settle), volume = knob('Volume', deg => { SOUND.loud = Math.min(1, Math.max(0, SOUND.loud + deg / 270)); show(); }, k => { if (k) { SOUND.loud = Math.min(1, Math.max(0, SOUND.loud + k * .1)); show(); } });
  const slide = e => { const r = glass.getBoundingClientRect(); move(LOW + (e.clientX - r.x) / r.width * (HIGH - LOW)); }; let held = false; glass.onpointerdown = e => { held = true; glass.setPointerCapture(e.pointerId); slide(e); }; glass.onpointermove = e => held && slide(e); glass.onpointerup = glass.onpointercancel = () => { held = false; settle(); };
  const node = line(act), leave = walkOff('Walk away', () => { did(act); to = near()[0]; clearTimeout(timer); at = to; show(); }); panel({ line: node.text }); fill(el('div', '', glass, el('div', 'face', volume, readout, dial))); $('picks').className = 'set'; $('picks').after(leave); $('box').className = 'tuner'; S.focus = act; show();
}
// The TV: every tap turns it over. The Christmas movie comes third
const TURNS = [1, 0, MOVIE, 3, 2, -1];
function flip(act) { const n = TURNS[S.flips++ % TURNS.length]; tune(n); SOUND.fx('click'); S.focus = act; S.rest = 3.4; if (n >= 0) muse((WORDS['tv' + n] || []).length ? 'tv' + n : 'tv'); did(n === MOVIE ? 'movie' : act); }

// The journal: a page in her own hand, with a line through whatever is done
function readJournal(act) {
  S.busy = true; S.read = true; S.focus = act; SOUND.fx('flap'); const [head, ...lines] = WORDS.journal; $('list').replaceChildren(...lines.map((text, i) => { const o = el('li', S.done[STEPS[i].key] ? 'done' : '', el('span', '', text)); return o; })); $('heading').textContent = head; $('journal').hidden = false; $('page').focus({ preventScroll: true });
}
$('journal').onclick = () => { $('journal').hidden = true; S.busy = false; S.focus = null; SOUND.fx('swipe'); }; $('journal').onkeydown = e => { if (['Escape', 'Enter', 'Space'].includes(e.code)) { e.preventDefault(); $('journal').click(); } };

// On her knees beside the bed. The lights go down for a moment
const motes = Array.from({ length: 16 }, (_, i) => { const o = new T.Mesh(new T.OctahedronGeometry(.022), new T.MeshBasicMaterial({ color: ['#ffe9a8', '#ffd0e4', '#ffffff'][i % 3], transparent: true, opacity: 0 })); scene.add(o); return o; });
// The music fades, there is only a little wind outside, and she stays there until she says she is done
const AMEN = 1; // where the clock on it waits for her
function kneel() { S.pray = 5.4; S.amen = 0; S.focus = 'pray'; S.back = hero.position.clone(); hero.position.set(-.9, .1, -1.12); hero.rotation.y = -Math.PI / 2; SOUND.hush(true); SOUND.fx('pray'); muse('pray'); }
function amen() { shut(); $('box').classList.remove('slow'); S.amen = 2; S.pray = Math.min(S.pray, .9); SOUND.hush(false); }
let holy = 0;
function praying(d) {
  const on = S.pray > 0; if (on) { S.pray = Math.max(S.pray - d, S.amen === 2 ? 0 : AMEN); if (!S.amen && S.pray < 2.2) { S.amen = 1; const say = line('amen').text; if (say) { panel({ kind: 'slow' }); fill(press(say, amen)); } else amen(); }
    const k = Math.min(1, (5.4 - S.pray) * 1.2, Math.max(0, S.pray) * 2.5), breath = .012 * Math.sin(clock * 1.5); H.body.position.y = -.2 * k + breath * k; H.body.rotation.x = .16 * k; H.head.rotation.x = .3 * k; H.arms.forEach((a, i) => { a.rotation.x = -1.75 * k; a.rotation.z = (i ? 1 : -1) * (.5 - .98 * k); });
    if (S.pray <= 0) { hero.position.copy(S.back); H.body.rotation.x = H.head.rotation.x = H.body.position.y = 0; H.arms.forEach((a, i) => a.rotation.z = (i ? 1 : -1) * .5); S.focus = null; did('pray'); } }
  holy += ((on ? 1 : 0) - holy) * Math.min(1, d * 2.5); const g = S.glow; if (!on && g) grace.position.lerp(g.at, holy > .05 ? 0 : 1); else if (on) grace.position.set(-1.1, 1.75, -1.0); grace.intensity = Math.max(7 * holy, on || holy > .05 ? 0 : g ? g.power : 0); // one light, for her prayer and for the candle
  motes.forEach((o, i) => { const u = (clock * .28 + i / motes.length) % 1, a = i * 2.4 + clock * .5; o.position.set(-1.0 + .55 * Math.cos(a), .3 + u * 1.7, -1.1 + .5 * Math.sin(a)); o.material.opacity = holy * Math.sin(u * Math.PI); o.rotation.y = clock * 2 + i; });
}

// Bed. Not before her list is done
function bed_() { if (ready()) bedtime(); else muse('tooEarly'); }

// Close-ups with their own little stage: the nutcracker and the midnight snack
function closeUp(make) { S.busy = true; S.focus = null; SLEIGH.kit.fade(() => { GAME.lift = 0; GAME.stage = make(back => { GAME.stage.end(); GAME.stage = null; S.busy = false; back(); }); }); }
const crack = act => closeUp(home => NUT.open({ mended: nut.userData.sling.visible, mind: S.nutty ||= {}, done: (broke, how) => home(() => { if (broke) nut.userData.sling.visible = true; if (how) return escape[how](); S.chomp = 1; did(act); }) }));
const makeSnack = act => closeUp(home => SNACK.open({ done: (what, layers) => home(() => { if (!what) return; did(act); if (what === 'eat') return void (S.chew = 1.6); for (const o of [held.snack, table.userData.snack]) { o.clear(); SNACK.small(o, layers); } table.userData.snack.visible = false; carry('snack'); go(SPOT[what]); }) }));
const SPOT = { santa: 'putDown', dog: 'dog', out: 'window' }; // where she takes something

// Up to four things she can do with what is in her hands, along the bottom of a close-up: [[label, run, class], ...], or nothing
const four = list => { $('four').replaceChildren(...(list || []).map(([label, run, cls]) => { const b = press(label, run); b.className = cls || ''; return b; })); $('four').hidden = !list; };

// The fridge: a close look inside. She takes something out and decides where it goes. The neighbors want chicken, so there is always some until they get it
const STOCK = ['carrots', 'milk', 'gun', 'chinese', 'chicken', 'eggs', 'cheese'], gone = k => k === 'chicken' && S.wanted && !S.traded ? false : table.userData[k].visible || S.eaten.includes(k) || !!(S.kept[k] || S.dogHas[k]);
function lookInside() {
  S.busy = true; S.focus = null; SLEIGH.kit.fade(() => { if (STOCK.includes(S.carrying)) carry(null); GAME.lift = 0;
    GAME.stage = FRIDGE.open({ missing: STOCK.filter(gone), done(k, what) { GAME.stage.end(); GAME.stage = null; S.busy = false; if (!k) return; if (what === 'use' && k === 'gun') return give.keep(k); carry(k); if (what === 'use') give.eat(k); else go(SPOT[what]); } }); });
}
const muse = moment => think(line(moment).text); // a thought and nothing else
// Several thoughts in a row. A tap brings the next one, and so does waiting
function musing(moment) {
  const list = (window.WORDS || {})[moment] || []; if (!list.length) return muse(moment); let i = -1; S.busy = true;
  S.musing = { left: 0, next() { if (S.musing.left > S.musing.whole - .5) return; const text = list[++i]; if (!text) { S.musing = null; S.busy = false; S.think = 0; $('idea').hidden = true; return; } think(text); S.musing.left = S.musing.whole = S.think = 1.6 + text.length * .07; SOUND.fx('pop'); } }; S.musing.whole = 9; S.musing.next();
}
// Her thoughts float beside her head, wherever she is on the screen
function bubble() {
  const o = $('idea'); if (o.hidden) return; const by = (!S.over || S.from) && !GAME.stage && !OPENING.active && $('box').hidden; if (o.classList.contains('by') !== by) { o.classList.toggle('by', by); if (!by) o.style.cssText = ''; } if (!by) return;
  const v = (S.from ? S.from() : (S.voice ? dog : hero).position.clone().setY(S.voice ? 1.62 : 1.75)).project(cam), x = (v.x + 1) / 2 * vw, y = (1 - v.y) / 2 * vh, w = o.offsetWidth, h = o.offsetHeight, above = y - 34 - h > 66, off = 46 + (S.from && vw > vh ? vh * .16 : 0), side = S.voice && !above ? (hero.position.clone().project(cam).x > v.x ? -1 : 1) : x < vw / 2 ? 1 : -1, // his words stay clear of her
    clamp = T.MathUtils.clamp, left = above ? clamp(x - w / 2 + 30 * side, 12, vw - 12 - w) : clamp(side > 0 ? x + off : x - off - w, 12, vw - 12 - w), top = above ? y - 34 - h : clamp(y - h * .4, 66, vh - h - 16), a = above ? [clamp(x - left, 30, w - 30), h + 6] : [side > 0 ? -8 : w + 8, h * .55], b = above ? [a[0] + (x - left - a[0]) * .6, h + 21] : [side > 0 ? -25 : w + 25, h * .62];
  o.style.cssText = `left:${left.toFixed(1)}px;top:${top.toFixed(1)}px;--ax:${a[0].toFixed(1)}px;--ay:${a[1].toFixed(1)}px;--bx:${b[0].toFixed(1)}px;--by:${b[1].toFixed(1)}px`;
}
const say = moment => { const n = nodeFor(moment); if (n) open(n); };
const ask = act => candle.takes(act) || (S.carrying === 'teddy' && ['pray', 'stockings', 'eat'].includes(act) && carry(null)) ? null : ACT[act].open ? ACT[act].open(act) : ACT[act].simple && ACT[act].simple() ? perform(act) : open(nodeFor(ACT[act].moment ? ACT[act].moment() : act), act);
$('sound').onclick = () => $('sound').setAttribute('aria-pressed', SOUND.toggle());

// Things she can carry
const held = { cookies: M.cookies(H.hold), carrots: M.carrots(H.hold), glass: M.glass(H.hold), ball: M.monsterBall(H.hold, 0, .08, .02, .13) }; for (const [k, x, z, turn] of [['milk', -.36, -.42, .5], ['gun', -.06, .66, 0], ['chinese', -.45, .4, .5], ['chicken', .55, -.02, -.7], ['eggs', .18, .6, .2], ['cheese', -.6, .17, .9]]) { const small = (p, size) => { const g = M.group(p); FRIDGE.model[k](g); g.scale.setScalar(size); return g; }; held[k] = small(H.hold, k === 'gun' ? .34 : .3); held[k].position.y = -.08; const o = table.userData[k] = small(table, .27); o.position.set(x, .86, z); o.rotation.y = turn; if (k === 'gun') { o.rotation.set(-Math.PI / 2, 0, .5); o.position.y = .885; } o.visible = false; } held.snack = M.group(H.hold, 0, -.06, .02); table.userData.snack = M.group(table, .16, .87, .06); table.userData.snack.visible = false; held.phone = M.group(H.hold, 0, .1, .12); M.box(held.phone, .2, .36, .03, '#2b2333', 0, 0, 0, .014); M.put(held.phone, new T.PlaneGeometry(.17, .32), M.glow('#dfeaff', 1.4), 0, 0, -.017).rotation.y = Math.PI; held.teddy = M.group(H.hold); const carry = k => { if (S.carrying === 'teddy' && k !== 'teddy') setDown(); if (k === 'teddy') pickUp(); S.carrying = k; kitchen.userData.ball.visible = k !== 'ball' && !S.follow && !S.thrown; for (const n in held) held[n].visible = n === k; }; carry('candle');

// The teddy bear comes along in her arms. He goes back on the bed when she is beside it, and otherwise on the floor in front of her
const BEAR = { p: teddy.position.clone(), turn: teddy.rotation.y, size: teddy.scale.x, floor: [0, -9, .3] };
function pickUp() { teddy.userData.size = .78; held.teddy.add(teddy); teddy.position.set(0, -.3, .1); teddy.rotation.set(0, 0, 0); BEAR.floor[1] = -9; }
function setDown(home) {
  scene.add(teddy); teddy.userData.size = BEAR.size; const a = ACT.takeTeddy, h = hero.position; SOUND.fx('squeak'); fun.tap('teddy');
  if (home || Math.hypot(h.x - BEAR.p.x, h.z - BEAR.p.z) < 1.75) { teddy.position.copy(BEAR.p); teddy.rotation.set(0, BEAR.turn, 0); a.at = [-2.2, .35]; }
  else { const p = [h.x + Math.sin(hero.rotation.y) * .62, h.z + Math.cos(hero.rotation.y) * .62], c = T.MathUtils.clamp; teddy.position.set(c(p[0], -3.2, 3.2), 0, c(p[1], -2.8, 2.9)); teddy.rotation.set(0, .55, 0); BEAR.floor.splice(0, 2, teddy.position.x, teddy.position.z); a.at = [h.x, h.z]; }
  a.mark = [teddy.position.x, teddy.position.y + 1.2, teddy.position.z]; a.m.position.set(...a.mark);
}
$('bear').onclick = () => { if (idle() && S.carrying === 'teddy') { goal = then = null; carry(null); } };

const outside = act => open(nodeFor(act), act); // the plain version of something that can also go another way

// Actions: where to stand, where the marker floats, what happens
const ACT = {
  sleep: { at: [-.85, -.3], mark: [-2.1, 1.0, -1.3], of: [bed], takes: 2.6, open: bed_, run() { SOUND.asleep(true); S.sleep = 2.4; S.back = hero.position.clone(); hero.position.set(-2.15, .74, -2.1); hero.rotation.y = 0; H.body.rotation.x = -Math.PI / 2; H.body.position.set(0, .16, .6); } },
  tv: { at: [-2.2, 2.6], mark: [-2.9, 1.85, 1.65], of: [tv], view: [1.3, .42, .5], wide: 3.5, eye: [-2.9, 1.15, 1.5], open: flip, run() {} },
  lamp: { at: [-1.2, .2], mark: [-3.3, 1.3, -2.9], of: [stand], run() { S.lamp = !S.lamp; } },
  water: { at: [2.2, -2.0], mark: [2.35, 1.55, -2.9], of: [kitchen.userData.sink], takes: 2.4, run() { carry('glass'); S.drink = 2.2; held.glass.userData.water.visible = true; } },
  takeCookies: { part: true, at: [1.75, -2.05], mark: [1.84, 1.35, -2.7], of: [kitchen.userData.jar], ok: () => !table.userData.cookies.visible && S.carrying !== 'cookies', run() { carry('cookies'); } },
  fridge: { at: [3.1, -1.95], mark: [3.27, 1.75, -2.4], of: [fridge], open: lookInside, run() {} },
  putDown: { at: [1.45, 1.45], mark: [2.35, 1.4, .75], of: [table], ok: () => ['candle', 'cookies', 'snack', ...STOCK].includes(S.carrying), simple: () => S.carrying !== 'cookies' && S.carrying !== 'carrots', moment: () => S.carrying === 'cookies' ? 'putCookies' : 'putCarrots', run() { const k = S.carrying; table.userData[k].visible = true; carry(null); } },
  journal: { at: [1.5, 1.55], mark: [2.78, 1.08, 1.1], of: [table.userData.journal], view: [.5, 1.1, .8], wide: 2.4, eye: [2.7, .9, 1.05], open: readJournal, run() {} },
  eat: { at: [2.45, 2.25], mark: [3.2, 1.2, 2.42], of: [cart], open: makeSnack, run() {} },
  pray: { at: [-.8, -1.12], mark: [-1.0, .42, -1.12], of: [pillow], takes: 5.4, view: [.3, .3, 1], wide: 3, eye: [-1.05, .75, -1.05], open: kneel, run() {} },
  radio: { at: [1.3, .5], mark: [2.55, 1.75, .38], of: [table.userData.radio], view: [.75, .5, 1.1], wide: 3.6, eye: [.78, .62, -.2], open: tuneRadio, run() {} },
  window: { at: [1.35, -2.35], mark: [1.2, 2.3, -3.3], of: [scene.userData.things.win], open: act => give.window(() => outside(act)) || outside(act), run() { S.gust = 10; } },
  nutcracker: { at: [.85, -1.3], mark: [.55, 1.62, -2.0], of: [nut], ok: () => !S.nutGone, open: crack, run() {} },
  dog: { at: [1.0, .4], mark: [.1, 1.5, .8], of: [dog], ok: () => S.carrying !== 'ball' && !S.chase, open: act => give.dog(() => outside(act)) || outside(act), run() { S.wag = 2.4; SOUND.fx('bark'); dogTalks(); } },
  tableGun: { part: true, at: [1.65, 1.8], mark: [2.29, 1.08, 1.41], of: [table.userData.gun], ok: () => table.userData.gun.visible && !S.carrying, simple: () => true, run() { table.userData.gun.visible = false; give.keep('gun'); } },
  takeTeddy: { part: true, at: [-2.2, .35], mark: [-2.85, 2.05, -.8], of: [teddy], ok: () => S.carrying !== 'teddy', moment: () => 'teddy', run() { carry('teddy'); SOUND.fx('squeak'); S.tries.teddy = (S.tries.teddy || 0) + 1; } },
  takeBall: { part: true, at: [1.35, -2.05], mark: [1.86, 2.4, -3.1], of: [kitchen.userData.ball], ok: () => kitchen.userData.ball.visible, run() { carry('ball'); } },
  throwBall: { part: true, at: [-.45, 1.75], mark: [.1, 1.5, .8], of: [], ok: () => S.carrying === 'ball', takes: 14, run() { S.thrown = true; carry(null); S.shot = { eye: [-.3, .55, 1.6], view: [.6, .75, 1.2], wide: 4.2 }; S.chase = CATCH({ scene, hero, dog, S, done() { S.chase = null; S.follow = FOLLOW(hero, dog, S); S.shot = null; S.focus = null; const n = nodeFor('dogCaught'); if (n && n.choices) talk('dogCaught', null, n); else think(typeof n === 'string' ? n : n && n.thought); did('throwBall'); } }); } },
  stockings: { at: [2.6, -1.75], mark: [.97, .62, -2.7], of: [basket], ok: () => !S.done.stockings, view: [.22, .3, 1], wide: 2.2, eye: [1.22, 1.0, -3.2], open: hangUp, run() {} },
  clock: { at: [-1.45, .62], mark: [-3.0, 1.35, .35], of: [clock3d], view: [1.2, .86, .5], wide: 3.2, eye: [-2.7, 1.4, .45], simple: () => true, run() { think(line('clock').text.replace('X', timeLeft(S.minutes + 1))); } },
  calendar: { at: [-.85, -1.05], mark: [-2.0, 2.5, -3.3], of: [calendar], view: [.35, .3, 1.2], wide: 2.3, eye: [-2.0, 2.55, -3.4], run() { S.sway = 1.4; } }
};
kitchen.userData.ball.traverse(o => o.userData.act = 'takeBall');
for (const [k, a] of Object.entries(ACT)) { a.of.forEach(g => g.traverse(o => o.userData.act = k)); a.m = M.group(scene, ...a.mark); }

// Three stockings under the window, one for each of them. She hangs them up with a tap on each hook
const HOOKS = [['#ff8fbd'], ['#d9344f'], ['#8fd6c4', true]].map(([color, paw], i) => { const x = .74 + i * .46; M.ball(scene, .035, '#ffbe45', x, 1.2, -3.32); const s = M.stocking(scene, color, paw); s.position.set(x, 1.19, -3.1); s.visible = false; return { s, m: M.group(scene, x, 1.02, -3.05), swing: 0 }; }), fun = FUN({ scene, S, hero, tree, teddy, kitchen, HOOKS }), give = GIVE({ scene, S, hero, dog, teddy, held, carry, go, choose, did, think, dance }), candle = CANDLE({ scene, S, hero, dog, held, table, carry, kit: give.kit, think, did }), says = (text, who, from) => { think(text, who); S.from = from; S.chat = who === 'dog' ? { t: 0, next: .25, text } : null; }, escape = ESCAPE({ scene, S, nut, hero, dog, kit: give.kit, say: says }), tumble = FALL({ scene, S, hero, ball: kitchen.userData.ball, act: ACT.takeBall, retry() { if (then === 'takeBall') go('takeBall'); } });
function hangUp(act) { S.busy = true; S.focus = act; S.hang = { left: 3, t: 0 }; muse(act); }
function hook(e) { // any tap hangs the closest one that is still missing
  const free = HOOKS.filter(h => !h.s.visible); if (!free.length) return; const far = h => { const v = h.m.position.clone().project(cam); return Math.hypot((v.x + 1) / 2 * vw - e.clientX, (1 - v.y) / 2 * vh - e.clientY); }, h = free.reduce((a, b) => far(a) < far(b) ? a : b);
  h.s.visible = true; h.swing = 1; SOUND.fx('pop'); basket.userData.socks.children[HOOKS.indexOf(h)].visible = false; if (!--S.hang.left) { SOUND.fx('jingle'); S.hang.t = 1.1; }
}

// The journal's list, in its own order. The last one happens on her phone, in bed
const STEPS = [{ key: 'music', room: true }, { key: 'santa', room: true }, { key: 'stockings', room: true }, { key: 'eat', room: true }, { key: 'pray', room: true }, { key: 'movie', room: true }, { key: 'trouble' }];
const FINISH = { radio: 'music', putDown: 'santa', stockings: 'stockings', eat: 'eat', pray: 'pray', movie: 'movie' }, left = () => STEPS.filter(s => s.room && !S.done[s.key]), ready = () => !left().length;
// The clock only chimes and jumps ahead when something in the journal gets done. Everything else takes a minute
function did(act) { const key = FINISH[act]; if (key && !S.done[key]) { S.done[key] = true; chime(8); } else S.minutes = Math.min(S.minutes + 1, LAST); }
// Thoughts that come by themselves. What sets each one off is written next to it in words.js
function wonder(d, still) {
  S.still = still ? S.still + d : 0; if (S.think > 0 || S.musing) return; const all = v => [].concat(v || []), did = k => k === 'journal' ? S.read : !!S.done[k];
  const o = (WORDS.optional || []).find(o => !S.hinted[o.key || o.thought] && S.minutes - 22 * 60 >= (o.after || 0) && S.still >= (o.still || 0) && !all(o.unless).some(did) && all(o.done).every(did) && (!o.tried || (S.tries[o.tried] || 0) >= (o.times || 1)));
  if (o) { S.hinted[o.key || o.thought] = true; S.still = 0; think(o.thought); }
}
function chime(minutes) { S.minutes = Math.min(S.minutes + minutes, LAST); S.gong = 1; SOUND.fx('chime'); const p = $('time'); p.classList.remove('chime'); void p.offsetWidth; p.classList.add('chime'); }
let PET; const SOLID = [[-2.2, -2.5, 1.15], [-2.2, -1.1, 1.15], [-.4, -2.65, .85], [.55, -2, .3], [2.2, -3, .7], [3.27, -2.95, .7], [2.35, .75, .8], [-3.25, 1.55, .9], PET = [.1, .8, .55], [3.22, 2.42, .42], [-3.1, 2.9, .5], [-3.4, .33, .35], BEAR.floor];

let goal = null, then = null, stuck = 0, clock = 0, look = new T.Vector3(0, .6, 0), eye = new T.Vector3(.78, .72, 1.12).normalize(), wide = 11, lift = 0, side = 0, vw, vh;
function go(act, point, plan) { S.plan = plan || null; if (act === 'dog' && S.carrying === 'ball') act = 'throwBall'; stuck = 0; const a = ACT[act]; if (act === 'dog') { const q = hero.position.clone().sub(dog.position).setY(0); if (plan || S.carrying && S.carrying !== 'cookies') a.at = [1.0, .4]; else if (S.follow) a.at = q.length() < 1.3 ? [hero.position.x, hero.position.z] : [dog.position.x + q.normalize().x * .9, dog.position.z + q.z * .9]; } then = a && (!a.ok || a.ok()) ? act : null; goal = a ? new T.Vector3(a.at[0], 0, a.at[1]) : new T.Vector3(T.MathUtils.clamp(point.x, -3.4, 3.4), 0, T.MathUtils.clamp(point.z, -3, 3.1)); }
function arrive() { const k = then, a = k && ACT[k]; goal = then = null; if (a) { tried[k] = true; S.tries[k] = (S.tries[k] || 0) + 1; const d = a.m.position.clone().sub(hero.position); hero.rotation.y = Math.atan2(d.x, d.z); ask(k); } }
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
  if (finale) return; tumble.finish(); if (S.musing) { S.musing = null; S.busy = false; $('idea').hidden = true; } S.minutes = straight ? LAST : BED; if (!straight) chime(0); SOUND.loud = 1; /* the radio's volume stays in the apartment */ if (S.carrying === 'teddy') setDown(true); S.carrying = null; carry(null); S.drink = 0; S.focus = null; S.think = 0; later.length = 0; if (S.channel !== MOVIE) tune(MOVIE);
  finale = FINALE({ scene, S, hero, dog, walkTo, straight, carry, say: says, kit: give.kit, think: muse, wrote: moment => !!line(moment).text, look: s => S.shot = s, dark: yes => { S.lamp = !yes; SOUND.asleep(yes); S.night = yes; if (!yes) tune(-1); },
    trouble() { S.done.trouble = true; }, lie() { goal = null; S.asleep = true; hero.position.set(-2.15, .74, -2.1); hero.rotation.y = 0; H.body.rotation.x = -Math.PI / 2; H.body.position.set(0, .16, .6); },
    wake(x, z, turn) { S.asleep = S.phone = false; H.body.rotation.set(0, 0, 0); H.body.position.set(0, 0, 0); hero.position.set(x, 0, z); hero.rotation.y = turn; } });
}
// How long until midnight, the way she would say it
const timeLeft = m => { const n = Math.max(1, Math.round(LAST - m)), h = Math.floor(n / 60), q = n % 60, many = (k, word) => `${k} ${word}${k === 1 ? '' : 's'}`; return [h && many(h, 'hour'), q && many(q, 'minute')].filter(Boolean).join(' and '); };
const clockText = m => { const h = Math.floor(m / 60) % 24; return `${h % 12 || 12}:${String(Math.floor(m % 60)).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`; };
function step(d) {
  if (GAME.paused) return; if (GAME.stage) return GAME.stage.step(d);
  if (OPENING.active) { clock += d; tree.userData.lights.forEach((o, i) => o.material.emissiveIntensity = 1.1 + .7 * Math.sin(clock * 2.4 + i * 1.7)); return OPENING.step(d); }
  clock += d; const t = clock, arms = S.carrying && S.carrying !== 'glass' ? -1.15 : 0;
  let free = !S.busy && !S.over && !S.chase && S.sleep <= 0 && S.pray <= 0 && !tumble.on; if (free && !tumble.down && S.minutes >= 23 * 60 && !S.focus && S.think <= 0 && S.drink <= 0 && !later.length && kitchen.userData.ball.visible) { tumble.start(); free = false; } if (free) { if (goal) S.minutes = Math.min(BED, S.minutes + d * PACE); if (ready()) S.spent += d; if ((S.minutes >= BED || S.spent > 1.6) && !goal && !later.length && S.drink <= 0 && S.rest <= 0 && S.think <= 0) bedtime(); } if (free && !S.focus && !later.length) wonder(d, !goal); else S.still = 0; $('time').hidden = false; const now = clockText(Math.min(Math.round(S.shown), LAST)); if ($('time').textContent !== now) $('time').textContent = now;
  if (S.rest > 0 && (S.rest -= d) <= 0 && !S.busy && S.pray <= 0) S.focus = null; if (S.musing) { if ((S.musing.left -= d) <= 0) S.musing.next(); } else if (S.think > 0 && (S.think -= d) <= 0) $('idea').hidden = true;
  if (S.hang && S.hang.t > 0 && (S.hang.t -= d) <= 0) { S.hang = null; S.busy = false; S.focus = null; did('stockings'); } HOOKS.forEach((h, i) => { h.swing *= Math.exp(-d * 1.6); h.s.rotation.z = h.swing * .7 * Math.sin(t * 8 + i); h.s.position.y = 1.19 + Math.max(0, h.swing - .8) * .8; });
  if (finale) finale.step(d, still); if (S.chase) S.chase.step(d);
  if (S.sleep > 0) { S.sleep -= d; if (S.sleep <= 0) { S.gust = 12; SOUND.asleep(false); hero.position.copy(S.back); H.body.rotation.set(0, 0, 0); H.body.position.set(0, 0, 0); } }
  else if (goal && !S.busy && !tumble.on) walk(d); else if (!S.asleep) { H.body.position.y = 0; H.body.rotation.z = 0; if (!still) H.body.scale.y = 1 + .012 * Math.sin(t * 2.5); }
  if (S.drink > 0) { S.drink -= d; held.glass.position.y = Math.min(.38, (2.2 - S.drink) * .5); held.glass.rotation.x = -Math.max(0, Math.min(.9, (1.5 - S.drink))); held.glass.userData.water.visible = S.drink > .6; if (S.drink <= 0) { carry(null); held.glass.position.y = 0; } }
  H.arms.forEach(a => a.rotation.x = S.drink > 0 ? -1.6 : S.hang ? -2.6 : S.phone ? -1.5 : arms); H.eyes.forEach(e => e.scale.y = S.asleep && !S.phone || S.sleep > 0 || S.pray > .3 || t % 4 > 3.88 ? .15 : 1);
  fun.step(d, still); praying(d); if (S.chew > 0) { S.chew -= d; H.head.rotation.z = still || S.chew <= 0 ? 0 : .1 * Math.sin(t * 16); }
  for (let i = later.length; i--;) if ((later[i][0] -= d) <= 0) { const [, node, act] = later.splice(i, 1)[0]; if (S.busy) later.push([.2, node, act]); else { open(node); S.focus = act; } }
  const C = clock3d.userData, sec = still ? 0 : Math.floor(t); S.shown += (S.minutes - S.shown) * Math.min(1, d * 2.5); S.gong *= Math.exp(-d * 1.8); clock3d.rotation.z = still ? 0 : S.gong * .06 * Math.sin(t * 16); C.minute.rotation.z = -S.shown / 60 * Math.PI * 2; C.hour.rotation.z = -S.shown / 720 * Math.PI * 2; C.second.rotation.z = -sec / 60 * Math.PI * 2; C.swing.rotation.z = still ? 0 : .2 * Math.sin(t * Math.PI);
  const D = table.userData.radio.userData, hit = still ? 0 : SOUND.beat ** 3; D.body.scale.set(1 + hit * .03, 1 + hit * .06, 1); D.speaker.scale.y = 1 + hit * .8; D.needle.position.x += (.06 + STATIONS.findIndex(q => q[1] === SOUND.playing) * .04 - D.needle.position.x) * Math.min(1, d * 6);
  if (S.sway > 0) S.sway -= d; calendar.rotation.z = S.sway > 0 ? .06 * S.sway * Math.sin(t * 9) : 0;
  if (S.chomp > 0) S.chomp -= d; nut.userData.jaw.position.y = -.07 - (S.chomp > 0 ? .05 * Math.abs(Math.sin(t * 14)) : 0);
  if (S.wag > 0) S.wag -= d; dog.userData.tail.rotation.z = Math.sin(t * (S.wag > 0 ? 22 : 3)) * (S.wag > 0 ? .7 : .12); dog.userData.head.rotation.z = S.wag > 0 ? .22 * Math.sin(t * 5) : 0; dog.userData.head.position.y = .56 + (still ? 0 : .012 * Math.sin(t * 2)); const trots = S.follow && !give.busy && !S.asleep && S.sleep <= 0 ? S.follow(d) : false; dance(d, S.focus === 'radio', still, !!S.chase || trots || give.busy); if (trots) dog.userData.paws.forEach((p, i) => p.rotation.x = -.7 * Math.max(0, Math.sin(S.trot + i * Math.PI))); if (S.follow) { ACT.dog.mark[0] = ACT.dog.m.position.x = dog.position.x; ACT.dog.m.position.z = dog.position.z; PET[2] = -9; }
  give.step(d, still); candle.step(d, still); tumble.step(d, still); chatter(d); if (S.pose) S.pose(d);
  if (S.channel === 0 && !still || S.channel === MOVIE && (S.sting -= d) <= 0) { S.sting = still ? 1 : .1; tune(S.channel); } tree.userData.lights.forEach((o, i) => o.material.emissiveIntensity = still ? 1.3 : 1.1 + .7 * Math.sin(t * 2.4 + i * 1.7) + (S.twinkle || 0) * 2.4 * Math.max(0, Math.sin(t * 16 + i * 2.1)));
  S.gust += (1 - S.gust) * Math.min(1, d * .7); for (let i = 0; i < N; i++) { pos[i * 3 + 1] -= fall[i] * d * S.gust; pos[i * 3] += Math.sin(t + i) * .003 * S.gust; if (pos[i * 3 + 1] < -11) pos[i * 3 + 1] = 11; } sg.attributes.position.needsUpdate = true;
  S.dim += ((S.myth ? .13 : S.sleep > 0 || S.night ? .32 : S.pray > 0 ? .42 : S.lamp ? 1 : .72) - S.dim) * Math.min(1, d * 5); amb.intensity = 1.55 * S.dim + S.flash * 1.6; key.intensity = 1.75 * S.dim; lamp.intensity = S.lamp && S.sleep <= 0 && !S.myth ? S.pray > 0 ? 3 : 9 : 0; stand.userData.shade.material.emissiveIntensity = S.lamp && S.sleep <= 0 && !S.myth ? 1 : .05;
  for (const a of Object.values(ACT)) a.m.visible = (!a.ok || a.ok()) && S.sleep <= 0 && S.pray <= 0 && !S.busy && !S.over && !S.chase && !tumble.on;
  aim(Math.min(1, d * 3));
}
function aim(k) { // follow her; lean in on whatever she is thinking about
  const tall = vw / vh < .9, f = S.shot || S.focus && ACT[S.focus], box = S.phone ? $('phone').offsetHeight * (vw > vh ? 0 : 1) : S.busy ? $('box').offsetHeight + 12 : 0, all = Math.max(tall ? 8.2 : 12, 10.6 * vw / vh), drift = tall ? .42 : .1; side += ((S.phone && vw > vh ? vw * .2 : 0) - side) * k;
  const want = f ? new T.Vector3(...(f.eye || [(f.mark[0] + hero.position.x) / 2, 1, (f.mark[2] + hero.position.z) / 2])) : new T.Vector3(hero.position.x * drift, .35, hero.position.z * drift);
  const zoom = f ? Math.max(f.wide || 6.2, (f.wide ? f.wide : 5.4) * vw / Math.max(200, vh - box)) : all; look.lerp(want, k); eye.lerp(new T.Vector3(...(f && f.view || [.78, .72, 1.12])).normalize(), k); wide += ((zoom) - wide) * k; lift += ((box ? box / 2 : tall ? vh * -.035 : 0) - lift) * k;
  const dist = wide / (2 * Math.tan(cam.fov * Math.PI / 360) * vw / vh);
  cam.aspect = vw / vh; cam.position.copy(look).addScaledVector(eye.clone().normalize(), dist); cam.far = dist + 80; scene.fog.near = Math.max(dist + 4, 30); scene.fog.far = scene.fog.near + 30; cam.lookAt(look); if (S.shake > 0) { const j = S.shake * .16; S.shake = Math.max(0, S.shake - .02); cam.position.x += (Math.random() - .5) * j; cam.position.y += (Math.random() - .5) * j; } cam.setViewOffset(vw, vh, side, lift, vw, vh); cam.updateProjectionMatrix();
}

// A faint speck of light on everything she can use. It grows a little when she is close, and fades once she has tried it.
// They only show where to tap; the picture underneath takes the taps
const badge = (cls, label, run) => { const b = document.createElement('button'); b.className = cls; b.ariaLabel = label; b.onclick = run; return b; }, NAMED = { sleep: 'Bed', tv: 'TV', lamp: 'Lamp', water: 'Glass of water', takeCookies: 'Cookies', fridge: 'Fridge', putDown: 'Table', tableGun: 'Gun', journal: 'Journal', eat: 'Midnight snack', pray: 'Pray', radio: 'Radio', window: 'Window', nutcracker: 'Nutcracker', dog: 'Dog', takeBall: 'Ball', takeTeddy: 'Teddy bear', throwBall: 'Throw the ball', stockings: 'Stockings', clock: 'Grandfather clock', calendar: 'Advent calendar' };
const pins = Object.fromEntries(Object.keys(ACT).map((k, i) => { const b = badge('pin', NAMED[k], () => idle() && go(k)); b.style.setProperty('--wait', -i * .7 + 's'); $('marks').append(b); return [k, { b, m: ACT[k].m, size: 0 }]; })), tried = {};
const hooks = HOOKS.map((h, i) => { const b = badge('pin hook', 'Hook ' + (i + 1), () => S.hang && hook({ clientX: b.offsetLeft, clientY: b.offsetTop })); $('marks').append(b); return { b, m: h.m, h }; });
const idle = () => !(OPENING.active || GAME.stage || S.over || S.chase || tumble.on || S.busy || S.sleep > 0 || S.pray > 0 || S.drink > 0 || later.length);
function place(p, on, cls) { // put a speck over its spot on the screen
  if (p.b.hidden === on) p.b.hidden = !on; if (!on) { p.size = 0; return; } if (p.cls !== cls) p.b.className = p.cls = cls; const v = p.m.position.clone().project(cam), x = (v.x + 1) / 2 * vw, y = (1 - v.y) / 2 * vh; p.x = x; p.y = y; p.size = 1; p.b.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`;
}
function signs() {
  const home = !OPENING.active && !GAME.stage && !S.over, live = home && !S.busy && !S.chase && S.sleep <= 0 && S.pray <= 0; if ($('marks').hidden === home) $('marks').hidden = !home; const arms = S.carrying === 'teddy' && idle(); if ($('bear').hidden === arms) $('bear').hidden = !arms; if (GAME.stage || OPENING.active) $('idea').hidden = true; if (!home) return;
  for (const k in pins) { const m = ACT[k].m.position; place(pins[k], live && ACT[k].m.visible, 'pin' + (k === 'journal' && !S.read || k === 'putDown' || k === 'takeBall' && tumble.down ? ' first' : tried[k] ? ' tried' : '') + (Math.hypot(m.x - hero.position.x, m.z - hero.position.z) < 1.7 ? ' near' : '') + (then === k ? ' going' : '')); }
  for (const p of hooks) place(p, !!S.hang && !p.h.s.visible, 'pin hook');
}
let sharp = 2, slow = 0; // on a slow phone the picture gets a little softer, so it stays smooth
const size = () => { vw = innerWidth; vh = innerHeight; renderer.setPixelRatio(M.density(vw, vh, sharp)); renderer.setSize(vw, vh, false); if (!OPENING.active && !GAME.stage) aim(1); }; addEventListener('resize', size);

// What is under a finger: a speck right there, then whatever the picture shows, then the nearest speck, then the floor
const ray = new T.Raycaster(), seen = o => { for (; o; o = o.parent) if (!o.visible) return false; return true; };
function under(x, y) {
  const near = r => { let best = null; for (const k in pins) { const p = pins[k]; if (!p.size) continue; const q = Math.hypot(p.x - x, p.y - y); if (q < r) { r = q; best = k; } } return best; };
  ray.setFromCamera(new T.Vector2(x / vw * 2 - 1, 1 - y / vh * 2), cam); let act = near(15); if (act) return { act }; const h = ray.intersectObjects(scene.children, true).find(h => h.object.isMesh && seen(h.object)), u = h ? h.object.userData : {};
  if (u.act && (!ACT[u.act].ok || ACT[u.act].ok() || u.act === 'dog')) return { act: u.act }; if (u.fun) return { fun: u.fun }; act = near(30); return act ? { act } : { point: h && h.point };
}
$('c').addEventListener('pointerdown', e => {
  if (S.musing) return S.musing.next(); if (give.tap()) return; if (S.hang) return hook(e); if (!idle()) return; S.focus = null; S.rest = 0; S.still = 0; const o = under(e.clientX, e.clientY); if (o.act) go(o.act); else if (S.carrying === 'teddy' && ['teddy', 'hero'].includes(o.fun)) { goal = then = null; carry(null); } else if (o.fun) { fun.tap(o.fun); muse(o.fun.replace(/\d+$/, '')); S.tries[o.fun] = (S.tries[o.fun] || 0) + 1; } else if (o.point) go(null, o.point);
});
let hovered = 0; $('c').addEventListener('pointermove', e => { if (e.pointerType !== 'mouse' || GAME.stage || OPENING.active || e.timeStamp - hovered < 60) return; hovered = e.timeStamp; const o = idle() && under(e.clientX, e.clientY); $('c').style.cursor = o && (o.act || o.fun) ? 'pointer' : ''; });
for (const a of Object.values(ACT)) a.m.visible = false;
// A stage is a chapter with its own scene and camera; the apartment shows when there isn't one
function draw() {
  const G = GAME.stage; if (GAME.paused) return; signs(); bubble(); SKIP.look(); if (!G) { renderer.render(scene, cam); if (GAME.screen) GAME.screen(renderer, vw, vh); return; } $('time').hidden = true; const B = $('box'), beside = !B.hidden && (B.className === 'route' && vw >= 900 || B.className === 'trios' && vh <= 480 && vw > vh), box = B.hidden || beside ? 0 : B.offsetHeight + 12; GAME.lift += (box / 2 - GAME.lift) * .15; GAME.slide += ((beside ? B.offsetWidth / 2 : 0) - GAME.slide) * .15; G.cam.aspect = vw / vh; G.cam.setViewOffset(vw, vh, GAME.slide, GAME.lift, vw, vh); G.cam.updateProjectionMatrix(); renderer.render(G.scene, G.cam);
}
// The skip arrow leads from the opening to the poem, from the evening to bed, and then wherever the scene on screen says
function skipTo() {
  if (OPENING.active) return $('poem').hidden ? OPENING.skip : null; if (GAME.stage) return GAME.stage.skip || null; if (finale) return finale.skip; if (S.chase || give.busy || S.sleep > 0 || S.pray > 0) return null;
  return () => { shut(); $('idea').hidden = true; S.hang = S.musing = null; goal = then = null; for (const h of HOOKS) h.s.visible = true; basket.userData.socks.visible = false; $('journal').hidden = true; for (const s of STEPS) if (s.room) S.done[s.key] = true; bedtime(); };
}
// A photo of another little scene, taken between two frames
function snap(set, eye, w, h) { renderer.setPixelRatio(1); renderer.setSize(w, h, false); eye.aspect = w / h; eye.updateProjectionMatrix(); renderer.render(set, eye); const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(renderer.domElement, 0, 0); size(); return c; }
window.GAME = { S, ACT, hero, cam, dog, line, ask, carry, table, say, talk, choose, four, give, note, reveal, panel, shut, bedtime, snap, clockText, STEPS, HOOKS, pins, fun, under, go, skipTo, tumble, stage: null, screen: null, lift: 0, slide: 0, paused: false, get finale() { return finale; }, idle: () => !goal, step, draw, get info() { return renderer.info; }, frame(n) { for (let i = 0; i < n; i++) step(.04); draw(); } };
tune(-1); clock3d.userData.hour.rotation.z = -S.shown / 720 * Math.PI * 2;
OPENING.begin(scene, cam, $('c'), () => { wide = 5; look.set(-.8, .7, 2); aim(0); musing('start'); }); size();
// For testing: ?apartment=1 skips the opening, ?go=bed, crash, sleigh, tally (with &points=12000), bag, presents, northpole or a city (tokyo, cairo, rio, honolulu) skips further, and ride-tokyo skips the dive
GAME.jump = to => { OPENING.skip(); $('poem').click(); if (to === 'crash') bedtime(true); else if (to === 'bed') bedtime(); else if (to !== 'apartment') SLEIGH.start(to); };
const query = new URLSearchParams(location.search), jump = query.get('go') || (query.has('apartment') ? 'apartment' : ''); if (jump) GAME.jump(jump);
let last = 0; const loop = ms => { requestAnimationFrame(loop); /* first, so that one mistake can't stop the game */ slow += ((ms - last > 30 ? 1 : 0) - slow) * .02; if (slow > .65 && sharp > 1) { sharp = sharp > 1.5 ? 1.5 : 1; slow = 0; size(); } step(Math.min(.05, (ms - last) / 1000)); last = ms; draw(); };
if (window.HOLD) GAME.frame(2); else requestAnimationFrame(loop);
})();
