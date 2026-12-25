// In bed with her phone. It opens on Instagram by itself, and she watches all three videos. Then a message comes in, and she picks what to say to it.
// After that the phone is hers: a home screen, the videos, and Messages with everyone who wants something.
//   PHONE({ time(k), tint(color), trouble(), done() })   k runs from 0 to 1 while the battery runs down, and then it dies
// The videos are little 3D scenes (reels.js), drawn by the game straight into the gap in the phone's glass.
window.PHONE = ({ time, tint, trouble, done }) => {
const T = THREE, M = MODELS, $ = id => document.getElementById(id), el = (tag, cls, ...inside) => { const o = document.createElement(tag); if (cls) o.className = cls; o.append(...inside); return o; }, svg = (d, box = 26) => { const o = el('span', 'art'); o.innerHTML = `<svg viewBox="0 0 ${box} ${box}">${d}</svg>`; return o; }, btn = (cls, label, run, ...inside) => { const b = el('button', cls, ...inside); b.ariaLabel = label; b.onclick = run; return b; };
const LIFE = 135, words = window.WORDS || {}, S = { life: LIFE, app: 'home', idle: 0, dead: 0, seen: 0, watched: false, answered: false, wicked: false, open: 0 };

// ---- Home
const clock = el('b'), cell = el('i'), bar = el('div', 'bar', clock, el('span', 'cell', cell)), big = el('div', 'big'), day = el('div', 'day', 'Thursday, December 24'), badge = el('em', '', '4');
const LENS = '<rect x="4" y="4" width="18" height="18" rx="5.5"/><circle cx="13" cy="13" r="4.4"/><path d="M18.3 7.7h.01"/>', TALK = '<path d="M13 4.500c5.500 0 9.500 3.400 9.500 7.700S18.500 20 13 20c-1 0-2-.1-2.900-.3L5 22l1.300-4C4.600 16.600 3.500 14.500 3.500 12.200 3.500 7.900 7.500 4.500 13 4.500z" fill="currentColor" stroke="none"/>'.replace(/(\d)00\b/g, '$1');
const apps = [['Instagram', 'lens', LENS, () => watch()], ['Messages', 'bubble', TALK, () => inbox()]].map(([name, cls, art, run]) => { const icon = svg(art); icon.classList.add(cls); const b = btn('app', name, () => { SOUND.fx('click'); run(); }, icon, el('span', '', name)); if (cls === 'bubble') icon.append(badge); return b; });
const home = el('div', 'home', TEAM(720, 1240), el('div', 'top', big, day), el('div', 'apps', ...apps));

// ---- Instagram: three videos, one after another. They move on by themselves, or she can flick through, one video for each flick
const LINES = words.videos || [], HEART = '<path d="M13 22S3 16 3 9.5a5 5 0 0 1 10-2 5 5 0 0 1 10 2C23 16 13 22 13 22z"/>';
const clips = LINES.map((pieces, n) => {
  const say = el('p', 'say'), like = btn('like', 'Like', () => { const on = like.getAttribute('aria-pressed') !== 'true'; like.setAttribute('aria-pressed', on); if (on) { SOUND.fx('pop'); burst(card); } }, svg(HEART)), track = el('i'), card = el('article', '', say, like, el('div', 'track', track)); like.setAttribute('aria-pressed', false); card.ondblclick = () => { if (like.getAttribute('aria-pressed') !== 'true') like.click(); };
  const spans = pieces.map(p => p.split(' ').map(w => el('span', '', w))), count = spans.reduce((a, p) => a + p.length, 0); return { n, card, say, track, pieces, spans, count, t: 0, over: 0, at: -1, piece: -1, reel: null };
});
const feed = el('div', 'feed', ...clips.map(c => c.card)); feed.tabIndex = 0; feed.setAttribute('aria-label', 'Videos');
// Which video is in the glass. pos slides from one number to the next, and moves the card and the 3D picture behind it in the same frame, so that they stay together
const LAST = clips.length - 1, GLIDE = 13; let pos = 0, goal = 0, pull = null, wheeled = -1e3;
const place = () => clips.forEach(c => { const y = c.n - pos; c.card.style.transform = `translateY(${y * 100}%)`; c.card.style.visibility = Math.abs(y) < 1 ? '' : 'hidden'; });
const burst = card => { const h = svg(HEART); h.className = 'love'; card.append(h); setTimeout(() => h.remove(), 900); };
// Her phone reads the lines out loud where the browser can. Without a voice the words still come at the same pace
const synth = window.speechSynthesis; let speaking = null;
const hush = () => { speaking = null; if (synth && (synth.speaking || synth.pending)) { synth.cancel(); cut = performance.now(); } }; let cut = -1e3; // Safari drops a line that starts right after one was cut off
function speak(c) {
  hush(); if (!synth || !SOUND.on) return; const who = REELS.who[c.n], me = speaking = { began: false, ended: false, quiet: 0, left: 0, lost: 0, run: null, word: 0, runs: [] }, all = synth.getVoices(), runs = me.runs; let from = 0;
  c.pieces.forEach((text, i) => { const w = who[i], last = runs[runs.length - 1], n = c.spans[i].length; if (last && last.w === w && !REELS.breath[c.n].includes(i)) { last.text += ' ' + text; last.to += n; } else runs.push({ w, text, from, to: from + n }); from += n; }); me.left = runs.length;
  for (const r of runs) { // me.runs also keeps hold of every utterance: a browser forgets to say it has finished one that nothing else remembers
    const u = r.said = new SpeechSynthesisUtterance(r.text), v = REELS.voice[c.n][r.w], fit = all.filter(q => q.lang.replace('_', '-').startsWith(v.lang || 'en-US')), pool = fit.length ? fit : all.filter(q => q.lang.startsWith('en')); u.voice = pool.find(q => v.like.test(q.name)) || pool[r.w === 'B' ? pool.length - 1 : 0] || null; u.lang = u.voice ? u.voice.lang : 'en-US'; u.pitch = v.pitch; u.rate = v.rate; u.volume = .95; const mine = f => e => { if (speaking === me) { me.quiet = 0; f(e); } };
    u.onstart = mine(() => { me.began = true; me.run = r; me.word = r.from; }); u.onboundary = mine(e => { if (e.name === 'sentence') return; me.run = r; r.marks = true; me.word = r.from + r.text.slice(0, e.charIndex).split(' ').length - 1; });
    u.onend = mine(() => { me.word = Math.max(me.word, r.to - 1); if (!--me.left) { me.ended = true; if (me.lost) speaking = null; } }); u.onerror = mine(() => { me.lost++; if (!--me.left) speaking = null; }); }
  const begin = () => { if (speaking !== me) return; if (synth.paused) synth.resume(); for (const r of runs) synth.speak(r.said); }, wait = cut + 130 - performance.now(); wait > 0 ? setTimeout(begin, wait) : begin();
}
const PACE = [2.5, 2.4, 2.3], REST = [2, 2, 3], page = () => goal;
function turn(n) { if (n > LAST) seenAll(); n = Math.min(LAST, Math.max(0, n)); if (n !== goal) { goal = n; SOUND.fx('swipe'); start(clips[n]); } } // past the last one there is only the message
const seenAll = () => { if (!S.watched) { S.watched = true; nudge(); } };
let on = null; const start = c => { on = c; Object.assign(c, { t: 0, over: 0, at: -1, piece: -1, w: 0, held: 0 }); c.say.replaceChildren(); c.track.style.width = 0; speak(c); };
function watch() { S.app = 'insta'; show(); pos = goal = 0; pull = null; place(); start(clips[0]); }
for (const c of clips) c.reel = REELS.build(c.n); // ready before it opens
// How far the captions have got. They follow the voice, but they are the ones in charge: no voice, or one that stops, gets cut off or never says it has finished,
// can make them skip a piece. They carry on by themselves, every piece gets its time, and the video waits for the last one to be read
function follow(c, d) {
  const v = speaking, pace = PACE[c.n], own = c.w + pace * d, end = c.count; if (c.t < .45 || v && !v.began && c.t < 1.6) return; let aim = own;
  if (v && v.began) { v.quiet += d; const r = v.run, stuck = v.quiet > (r.marks ? 1.6 : (r.to - r.from) / pace * 1.6 + 1.5); if (v.ended) aim = end; else if (!stuck) aim = r.marks ? v.word + .99 : Math.min(own, r.to - .01); if (!v.ended && v.quiet < 3.5) aim = Math.min(aim, end - .01); }
  c.w = Math.max(c.w, Math.min(aim, c.w + pace * 2.2 * d)); let edge = 0; for (let i = 0; i <= Math.max(0, c.piece); i++) edge += c.spans[i].length; if (c.held < .7) c.w = Math.min(c.w, edge - .01);
}
function play(c, d) { // one frame of the video that is on
  c.t += d; c.held += d; follow(c, d); const v = speaking, w = c.t < .45 ? -1 : Math.floor(c.w), ended = w >= c.count; if (ended) c.over += d; let i = 0, left = Math.min(Math.max(w, 0), c.count - 1); while (left >= c.spans[i].length) left -= c.spans[i++].length;
  if (w !== c.at) { if (i !== c.piece) { c.piece = i; c.held = 0; c.say.replaceChildren(...c.spans[i].flatMap((s, k) => k ? [' ', s] : [s])); } c.spans[i].forEach((s, k) => s.className = w >= 0 && k <= left ? 'on' : ''); c.at = w; if (w >= 0 && !ended && !(v && v.began)) SOUND.fx('talk' + [330, 105, 130][c.n]); }
  c.track.style.width = Math.min(1, ended ? 1 : Math.max(0, (w + .5) / c.count)) * 100 + '%'; c.reel.step(d, { t: c.t, piece: c.piece, over: c.over, talk: ended || w < 0 ? 0 : .3 + .7 * Math.abs(Math.sin(c.t * 10.5 + Math.sin(c.t * 4))) });
  if (c.over > REST[c.n] && c.held > 1.4 + .35 * c.spans[i].length && page() === c.n) { c.shown = true; S.seen = Math.max(S.seen, c.n + 1); if (pull) return; if (c.n < LAST) turn(c.n + 1); else { seenAll(); start(c); } }
}
// A finger or a mouse pulls the video along with it. Let go after a short pull or a quick flick and the next one comes, otherwise it slides back
feed.onpointerdown = e => { S.idle = 0; if (!pull) pull = { id: e.pointerId, y: e.clientY, from: pos, at: goal, last: e.clientY, when: e.timeStamp, speed: 0, far: false }; };
feed.onpointermove = e => { if (!pull || e.pointerId !== pull.id) return; const dy = pull.y - e.clientY, ms = e.timeStamp - pull.when; if (!pull.far && Math.abs(dy) < 8) return; if (!pull.far) { pull.far = true; try { feed.setPointerCapture(e.pointerId); } catch {} } S.idle = 0; if (ms > 0) { pull.speed = pull.speed * .5 + (pull.last - e.clientY) / ms * .5; pull.last = e.clientY; pull.when = e.timeStamp; }
  const to = pull.from + dy / Math.max(1, feed.clientHeight), near = Math.min(pull.at + 1, Math.max(pull.at - 1, to)), end = Math.min(LAST, Math.max(0, near)); pos = end + (near - end) * .25; };
const drop = e => { if (!pull || e.pointerId !== pull.id) return; const q = pull, dy = q.y - e.clientY; pull = null; if (!q.far) return; const quick = e.timeStamp - q.when < 90 && Math.abs(q.speed) > .3 && q.speed * dy > 0; if (quick || Math.abs(dy) > feed.clientHeight * .14) turn(q.at + Math.sign(dy)); }; feed.onpointerup = feed.onpointercancel = drop;
feed.onwheel = e => { e.preventDefault(); const fresh = e.timeStamp - wheeled > 160; wheeled = e.timeStamp; S.idle = 0; if (fresh && Math.abs(e.deltaY) > 3 && !pull) turn(goal + Math.sign(e.deltaY)); }; // one video for one turn of the wheel, however long it keeps rolling
feed.onkeydown = e => { const k = { ArrowDown: 1, ArrowUp: -1 }[e.key]; if (k) { e.preventDefault(); if (!e.repeat) turn(goal + k); } };

// ---- Messages
const face = i => { const c = ['#f29bb5', '#8fd0c4', '#ffc56b', '#a8b6f0', '#c9a2e8'][i], o = svg('<circle cx="13" cy="10.5" r="4.3" fill="#fff" stroke="none"/><path d="M4.500 24c.6-5.600 4-8 8.500-8s7.900 2.400 8.500 8z" fill="#fff" stroke="none"/>'.replace(/(\d)00\b/g, '$1')); o.className = 'face'; o.style.background = c; return o; };
const people = (words.contacts || []).map((p, i) => { const own = p.from ? (words[p.from] || []).map(n => typeof n === 'string' ? n : n.thought) : p.texts; return { ...p, i, texts: own, fresh: !!own.length, laughed: new Set() }; });
const rows = el('div', 'rows'), list = el('div', 'inbox', el('h3', '', 'Messages'), rows), talk = el('div', 'thread'), titleOf = el('b'), back = btn('back', 'Back', () => { SOUND.fx('swipe'); inbox(); }, svg('<path d="M16 5l-8 8 8 8"/>')), head = el('header', '', back, titleOf), chat = el('div', 'chat', head, talk);
function inbox() {
  S.app = 'inbox'; rows.replaceChildren(...people.map(p => { const last = p.texts[p.texts.length - 1], line = el('span', '', last || ''); line.hidden = !last; const b = btn('row' + (p.fresh ? ' fresh' : ''), p.name, () => { SOUND.fx('click'); read(p); }, face(p.i), el('div', '', el('b', '', p.name), line)); return b; })); show();
}
let open = null, choice = null; const later = []; // bubbles drop in one after another
function read(p) {
  open = p; S.app = 'chat'; p.fresh = false; if (S.answered && !p.read) S.life = Math.max(S.life, 9); titleOf.textContent = p.name; talk.replaceChildren(); later.length = 0; const first = !p.read; p.read = true; let at = .15;
  const drop = make => { if (first) { later.push([at, make]); at += .55; } else make(); };
  p.texts.forEach((text, i) => { drop(() => { talk.append(bubble(p, text, i)); SOUND.fx(first ? 'pop' : 'none'); }); if (p.reply && p.reply.after === i) drop(() => { talk.append(el('div', 'mine', p.reply.text)); SOUND.fx(first ? 'swipe' : 'none'); }); });
  if (p.haha && p.laughed.size < p.haha.length) { const up = () => { const o = talk.querySelector('.haha:not(.on)'); if (o) setTimeout(() => talk.scrollTo({ top: Math.max(0, o.parentNode.offsetTop - talk.offsetTop - 24), behavior: self.HOLD ? 'auto' : 'smooth' }), 30); }; first ? later.push([at + .5, up]) : up(); } // a short screen shows the first one she can laugh at
  if (p.answers) { if (S.answered) { if (p.said) talk.append(el('div', 'mine', p.said)); if (S.wicked) fume(); } else later.push([at + .3, () => ask(p)]); } show();
}
// What to say to it. The first answer is to say nothing, and then she is back at the rest of her messages
function ask(p) {
  const bar = el('div', 'answers', ...p.answers.map((text, i) => btn(i ? '' : 'silent', text, () => {
    S.answered = true; S.idle = 0; choice = null; bar.remove(); chat.classList.remove('waiting'); free(); if (!i) { SOUND.fx('swipe'); return inbox(); }
    p.said = text; talk.append(el('div', 'mine', text)); talk.scrollTop = 9e3; SOUND.fx('swipe'); later.push([1.1, () => { fume(); mean(); }], [3.2, () => { if (S.app === 'chat' && open === p) inbox(); }]);
  }, text))); chat.classList.add('waiting'); chat.append(bar); choice = bar; choice.wait = 0;
}
const mean = () => { if (S.wicked) return; S.wicked = true; trouble(); cross(); }; // some shit was started
function bubble(p, text, i) { // the ones she can laugh at have a small haha waiting beside them
  const o = el('div', 'theirs', text); if (!(p.haha || []).includes(i)) return o; const b = btn('haha', 'haha', () => { if (p.laughed.has(i)) return; p.laughed.add(i); b.classList.add('on'); SOUND.fx('squeak'); S.idle = 0; if (p.laughed.size === p.haha.length) { later.push([.9, () => { fume(); mean(); }]); } }, 'haha'); if (p.laughed.has(i)) b.classList.add('on'); o.append(b); o.classList.add('can'); o.onclick = () => b.click(); return o;
}
function fume() { const was = talk.querySelector('.dots'); if (was) was.remove(); const o = el('div', 'theirs dots', el('i'), el('i'), el('i')); talk.append(o); talk.scrollTop = 9e3; buzz(); } // typing, and thinking better of it
// The last line of her journal, crossed off
function cross() { const last = (words.journal || []).slice(-1)[0]; if (!last) return; const o = el('div', 'slip', el('span', '', last)); glass.append(o); setTimeout(() => o.remove(), 3400); }
let note = null; function nudge() { const p = people[0]; if (!p || !p.texts.length) return S.answered = true, free(); note = btn('note', 'New message', () => { note.remove(); note = null; hush(); read(p); }, face(0), el('div', '', el('b', '', p.name), el('span', '', p.texts[0]))); note.wait = 0; glass.append(note); buzz(); }
const buzz = () => { SOUND.fx('buzz'); shell.classList.remove('buzz'); void shell.offsetWidth; shell.classList.add('buzz'); };

// ---- The phone itself
const pill = btn('pill', 'Home screen', () => { SOUND.fx('swipe'); S.app = 'home'; show(); }, el('i')), glass = el('div', 'glass', home, feed, list, chat, bar, pill), shell = $('phone'); shell.replaceChildren(glass); shell.className = ''; shell.hidden = false; shell.onpointerdown = () => S.idle = 0;
const TINT = { home: '#ffc2d6', insta: '#ffe0c8', inbox: '#e6ecff', chat: '#e6ecff' };
function free() { home.classList.remove('locked'); back.style.visibility = ''; if (S.app !== 'home') pill.hidden = false; }
function show() { S.idle = 0; home.hidden = S.app !== 'home'; feed.hidden = S.app !== 'insta'; list.hidden = S.app !== 'inbox'; chat.hidden = S.app !== 'chat'; pill.hidden = S.app === 'home' || !S.answered; glass.className = 'glass ' + S.app; if (S.app !== 'insta') { on = null; hush(); } const n = people.filter(p => p.fresh).length; badge.textContent = n; badge.hidden = !n; tint(TINT[S.app]); }
home.classList.add('locked'); back.style.visibility = 'hidden'; show(); if (synth) synth.getVoices(); // iPhones only load the list once asked
let warm = 0; // each video is drawn once, a single dot, while the phone comes up. Then none of them has to be made ready in the middle of a swipe
GAME.screen = (renderer, vw, vh) => { // the videos, drawn into the gap. Two of them while she is between two
  if (warm < clips.length) { const { reel } = clips[warm++]; reel.step(0, { t: 0, piece: 0, over: 0, talk: 0 }); renderer.setScissorTest(true); renderer.setViewport(0, 0, 1, 1); renderer.setScissor(0, 0, 1, 1); renderer.render(reel.scene, reel.cam); renderer.setScissorTest(false); renderer.setViewport(0, 0, vw, vh); }
  if (S.app !== 'insta' || S.dead || shell.hidden) return; const f = feed.getBoundingClientRect(); if (f.top >= vh) return; const x0 = Math.max(0, f.left), y1 = Math.min(vh, f.bottom); renderer.setScissorTest(true);
  for (const c of clips) { const r = c.card.getBoundingClientRect(), a = Math.max(f.top, r.top), b = Math.min(y1, r.bottom); if (!c.reel || b - a < 1) continue; if (c !== on) c.reel.step(0, { t: c.t, piece: Math.max(0, c.piece), over: c.over, talk: 0 }); c.reel.cam.aspect = r.width / r.height; c.reel.cam.fov = r.width / r.height < .6 ? 37 : 34; c.reel.cam.updateProjectionMatrix(); renderer.setViewport(x0, vh - r.bottom, r.width, r.height); renderer.setScissor(x0, vh - b, r.width, b - a); renderer.render(c.reel.scene, c.reel.cam); }
  renderer.setScissorTest(false); renderer.setViewport(0, 0, vw, vh);
};
return { S, apps, clips, people, turn, watch, inbox, read, page, get on() { return on; },
  end() { hush(); GAME.screen = null; shell.hidden = true; clips.forEach(c => c.reel && c.reel.scene.traverse(o => { if (o.geometry) o.geometry.dispose(); })); },
  step(d, now) {
    if (clock.textContent !== now) { clock.textContent = now; big.textContent = now.replace(/ .M/, ''); } S.idle += d; if (!S.answered && S.app === 'home' && (S.open += d) > 1.2) { SOUND.fx('click'); watch(); } if (note && (note.wait += d) > 4.5) note.click(); /* it opens by itself */ if (choice && (choice.wait += d) > 20) choice.firstChild.click(); /* saying nothing is an answer too */ for (let i = later.length; i--;) if ((later[i][0] -= d) <= 0) { const run = later.splice(i, 1)[0][1]; run(); talk.scrollTop = 9e3; }
    if (!SOUND.on && speaking) hush(); if (on && !S.dead) { if (!pull || !pull.far) { pos += (goal - pos) * (1 - Math.exp(-d * GLIDE)); if (Math.abs(goal - pos) < .002) pos = goal; } place(); play(on, d); }
    apps[1].classList.toggle('look', S.app === 'home' && S.answered && !badge.hidden && S.idle > 3);
    // The battery lasts for the videos and her answer to the first message. After that it runs out quickly, faster still if she has read everything or only stares at it
    S.life = Math.max(0, S.life - d * (!S.answered ? 1 : S.life > 22 ? 40 : S.idle > (S.app === 'chat' ? 7 : 3.5) || people.every(p => p.read || !p.texts.length) && S.app !== 'chat' ? 12 : 1)); if (!S.answered) S.life = Math.max(S.life, 45); if (S.app === 'insta' && on && !on.shown) S.life = Math.max(S.life, 1.5); const k = 1 - S.life / LIFE; time(k); // it never dies in the middle of a video she hasn't finished
    cell.style.width = 4 + 30 * (1 - k) + '%'; cell.className = k > .75 ? 'low' : '';
    if (S.life > 0) return; const was = S.dead; S.dead += d; if (!was) { hush(); shell.className = 'dead'; SOUND.fx('click'); } if (S.dead > .9 && was <= .9) { shell.className = 'dead drop'; SOUND.fx('thud'); } if (S.dead > 1.6 && was <= 1.6) done();
  }
};
};
// An iPhone only lets a page talk by itself after it has once talked at a tap, and a drag does not count as one. So every tap says nothing, out loud, until one of them has been heard
{ const s = window.speechSynthesis, KINDS = ['click', 'touchend', 'keydown'], stop = () => KINDS.forEach(k => removeEventListener(k, say, true)), say = () => { if (s.speaking || s.pending) return; const u = say.u = new SpeechSynthesisUtterance('a'); u.volume = 0; u.rate = 2; u.onstart = u.onend = stop; s.speak(u); }; if (s) KINDS.forEach(k => addEventListener(k, say, true)); }
