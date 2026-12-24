// In bed with her phone: she swipes through a few posts, the battery runs down and midnight gets closer.
// The captions come from words.js (post1 to post5); an unwritten one shows its number.
window.PHONE = ({ onPost, done }) => {
const T = THREE, M = MODELS, $ = id => document.getElementById(id), el = (tag, cls, ...inside) => { const o = document.createElement(tag); if (cls) o.className = cls; o.append(...inside); return o; };
const W = 360, H = 620;
function photo(sky, build) {
  const set = new T.Scene(), eye = new T.PerspectiveCamera(32, W / H, .1, 60); set.background = SLEIGH.kit.sky(sky); SLEIGH.kit.lights(set); build(set, eye); const c = GAME.snap(set, eye, W, H);
  set.traverse(o => { if (o.geometry) o.geometry.dispose(); }); return c;
}
const paint = draw => { const c = el('canvas'); c.width = W; c.height = H; draw(c.getContext('2d')); return c; };
const POSTS = [
  () => paint(g => { M.mountains(g, W, H); }),
  () => photo(['#ff9cc0', '#ffd9a8'], (set, eye) => { // a raw chicken in a Santa hat
    const c = M.group(set); FRIDGE.model.chicken(c); c.rotation.y = -.5; const hat = M.group(c, -.02, .62, .02); hat.rotation.z = .22; M.put(hat, new T.ConeGeometry(.2, .46, 24), '#d9344f', 0, .22, 0); M.put(hat, new T.TorusGeometry(.2, .055, 10, 26), '#ffffff', 0, 0, 0).rotation.x = Math.PI / 2; M.ball(hat, .075, '#ffffff', 0, .47, 0);
    const table = M.put(set, new T.CylinderGeometry(3, 3, .1, 40), '#e2683f', 0, -.05, 0); table.receiveShadow = true; for (let i = 0; i < 9; i++) M.ball(set, .06, M.glow(['#ffd34d', '#ff8fbd', '#7fe0ff'][i % 3], 1.2), Math.cos(i * .7) * 1.05, .06, Math.sin(i * .7) * 1.05); eye.position.set(0, 1.35, 4.1); eye.lookAt(0, .42, 0); }),
  () => photo(['#7a4fc0', '#f9a9c6'], (set, eye) => { // the dog, much too close to the camera
    const d = M.dog(set, 0, 0, 0); d.position.set(0, 0, 0); d.rotation.set(0, .12, .16); eye.position.set(.06, .72, 2.1); eye.lookAt(-.04, .58, 0); }),
  () => photo(['#1f2a5c', '#5a3b8c'], (set, eye) => { // the nutcracker, staring
    const n = M.nutcracker(set); n.position.set(0, 0, 0); n.rotation.set(0, 0, -.1); n.userData.jaw.position.y -= .05; const top = new T.Box3().setFromObject(n).max.y; eye.position.set(0, top * .8, 2.3); eye.lookAt(.03, top * .76, 0); }),
  () => paint(g => { // a red light over the rooftops
    const k = g.createLinearGradient(0, 0, 0, H); k.addColorStop(0, '#120d33'); k.addColorStop(1, '#55386f'); g.fillStyle = k; g.fillRect(0, 0, W, H); g.fillStyle = '#ffffff'; for (let i = 0; i < 90; i++) { g.globalAlpha = .25 + i % 4 * .2; g.beginPath(); g.arc(i * 97.3 % W, i * 61.7 % (H * .72), 1 + i % 3 * .7, 0, 7); g.fill(); } g.globalAlpha = 1;
    for (const [r, c] of [[120, '#ff3b2f22'], [70, '#ff4a3544'], [34, '#ff6a4acc'], [14, '#fff0d8']]) { g.fillStyle = c; g.beginPath(); g.ellipse(212, 214, r * 1.5, r, -.35, 0, 7); g.fill(); } g.strokeStyle = '#ff8a6a55'; g.lineWidth = 12; g.lineCap = 'round'; g.beginPath(); g.moveTo(196, 220); g.quadraticCurveTo(90, 262, 20, 330); g.stroke();
    for (let i = 0; i < 8; i++) { const h = 110 + i * 53 % 120, x = i * 48 - 10; g.fillStyle = i % 2 ? '#1d1440' : '#2a1c52'; g.fillRect(x, H - h, 52, h); g.fillStyle = '#ffd98f'; for (let y = 0; y < h / 26 - 1; y++) for (let q = 0; q < 3; q++) if ((i * 7 + y * 5 + q * 3) % 4 === 0) g.fillRect(x + 8 + q * 14, H - h + 12 + y * 26, 8, 12); } })
];
const HEART = '<svg viewBox="0 0 26 26"><path d="M13 22S3 16 3 9.500a5 5 0 0 1 10-2 5 5 0 0 1 10 2C23 16 13 22 13 22z"/></svg>'.replace('9.500', '9.5'), feed = el('div', 'feed'), clock = el('b'), cell = el('i'), bar = el('div', 'bar', clock, el('span', 'cell', cell)), glass = el('div', 'glass', feed, bar), more = el('button', 'more'); more.ariaLabel = 'Next post'; more.innerHTML = '<svg viewBox="0 0 26 26"><path d="M5 17l8-8 8 8"/></svg>';
feed.tabIndex = 0; feed.setAttribute('aria-label', 'Her phone'); POSTS.forEach((make, i) => { const { text, n } = GAME.line('post' + (i + 1)), like = el('button', 'like'), caption = el('p', text ? '' : 'todo', String(text || n)); caption.hidden = !text && !n; like.ariaLabel = 'Like'; like.innerHTML = HEART; like.setAttribute('aria-pressed', false); like.onclick = () => { const on = like.getAttribute('aria-pressed') !== 'true'; like.setAttribute('aria-pressed', on); if (on) SOUND.fx('pop'); }; feed.append(el('article', '', make(), like, caption)); });
glass.append(more); $('phone').replaceChildren(glass); $('phone').className = ''; $('phone').hidden = false;
let at = -1, idle = 0, over = 0, dead = false; const LAST = POSTS.length - 1;
const see = i => { if (i <= at) { idle = 0; return; } at = i; idle = 0; cell.style.width = [34, 22, 12, 6, 2][i] + '%'; cell.className = i > 2 ? 'low' : ''; if (i) SOUND.fx('swipe'); more.hidden = i === LAST; onPost(i, LAST); };
const page = () => Math.min(LAST, Math.round(feed.scrollTop / Math.max(1, feed.clientHeight))), next = () => feed.scrollTo({ top: (page() + 1) * feed.clientHeight, behavior: 'smooth' }); more.onclick = next; feed.onscroll = () => { idle = 0; see(page()); };
let grab = null; feed.onpointerdown = e => { idle = 0; if (e.pointerType === 'mouse') { grab = { y: e.clientY, top: feed.scrollTop }; feed.setPointerCapture(e.pointerId); } }; feed.onpointerup = e => { if (grab && Math.abs(e.clientY - grab.y) > 24) feed.scrollTo({ top: (Math.round(grab.top / feed.clientHeight) + Math.sign(grab.y - e.clientY)) * feed.clientHeight, behavior: 'smooth' }); grab = null; }; // a mouse can flick it too
see(0); setTimeout(() => feed.focus({ preventScroll: true }), 60);
return { get at() { return at; }, next, step(d, now) {
  if (clock.textContent !== now) clock.textContent = now; idle += d;
  if (at < LAST) { if (idle > 7) { idle = 0; next(); } return; } // it moves on by itself if she only stares at it
  over += d; if (over > 3.2 && !dead) { dead = true; $('phone').className = 'dead'; SOUND.fx('click'); } if (over > 4.1 && $('phone').className === 'dead') { $('phone').className = 'dead drop'; SOUND.fx('thud'); } if (over > 4.8 && !$('phone').hidden) { $('phone').hidden = true; done(); }
} };
};
