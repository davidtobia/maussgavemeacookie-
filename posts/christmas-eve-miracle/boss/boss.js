// The boss battle. BOSS.open(host, done, from) builds everything inside host and calls done(true) once he is tied up.
//   from: 'dreidels' (default), 'latkes', 'escape', 'shaft' or 'roof'
// Lines come from WORDS (see LINES.md); a missing one shows as an empty dashed box. Needs three, models, cast, music, boss-cast.
(() => {
const T = THREE, M = MODELS, PI = Math.PI, TAU = PI * 2, V = (x, y, z) => new T.Vector3(x, y, z), clamp = T.MathUtils.clamp, lerp = T.MathUtils.lerp, ease = (u, a = 0, b = 1) => T.MathUtils.smoothstep(u, a, b), R = (a = 1, b = 0) => b + Math.random() * (a - b);
const turn = (a, b, k) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * Math.min(1, k);

// The one line that is written. WORDS.bossElevator replaces it if it is ever set
const YELL = 'what technology is this! It is Shabbat!';

// What the card says as the battle starts. WORDS.bossGoal, a plain string or a list, replaces it if it is there
const GOAL = 'Defeat the Renegade Rabbi to Save Christmas, Get Your Presents, and Restore the Christmas Spirit!';

// Once he is tied up on the roof, word for word. WORDS.bossWon and WORDS.bossPlace replace them, and take a plain string or a list
const ENDING = { bossWon: ['Renegade Rabbi', 'And I would have destroyed Christmas too if not for the Christmas Spirit!'], bossPlace: ['Penguin', 'we know just the place for him'] };

const CSS = `
.bt{position:absolute;inset:0;overflow:hidden;background:#2b1b52;font:18px/1.4 Fredoka,system-ui,sans-serif;color:#59203f;touch-action:none;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}
.bt *{box-sizing:border-box}.bt [hidden]{display:none!important}
.bt canvas{position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:none}
.bt svg{width:26px;height:26px;fill:none;stroke:currentColor;stroke-width:3;stroke-linecap:round;stroke-linejoin:round;display:block}
.bt button{font:600 17px/1.25 Fredoka,system-ui,sans-serif;min-height:48px;padding:10px 16px;text-align:left;color:#59203f;background:#ffd9e2;border:0;border-radius:16px;touch-action:none}
.bt button:focus-visible{outline:3px solid #d62f72}
.bt .skip{position:absolute;top:calc(12px + env(safe-area-inset-top));left:12px;width:48px;height:48px;padding:11px;border-radius:50%;background:#fff3f3}
.bt .hearts{position:absolute;top:calc(12px + env(safe-area-inset-top));left:70px;height:48px;padding:0 12px;display:flex;align-items:center;gap:3px;border-radius:24px;background:#fff3f3}
.bt .hearts svg{width:23px;height:23px;fill:#d62f72;stroke:#d62f72;stroke-width:2;transition:transform .25s}.bt .hearts svg.off{fill:#ffd9e2;stroke:#ffd9e2;transform:scale(.8)}
.bt .foe{position:absolute;top:calc(68px + env(safe-area-inset-top));left:50%;transform:translateX(-50%);display:flex;align-items:center;gap:10px;height:38px;padding:0 14px;border-radius:19px;background:#2b1b52cc;color:#fff;font-weight:600;font-size:16px;white-space:nowrap}
.bt .foe i{display:inline-block;width:17px;height:17px;margin-left:4px;border-radius:5px;transform:rotate(45deg) scale(.8);background:#ffce6b;transition:background .3s}.bt .foe i.off{background:#6b5796}
.bt .climb{position:absolute;right:14px;top:22%;bottom:26%;width:12px;border-radius:6px;background:#fff3f355}.bt .climb i{position:absolute;left:-5px;width:22px;height:22px;margin-bottom:-11px;border-radius:50%;background:#d62f72;border:3px solid #fff3f3}.bt .climb b{position:absolute;left:-5px;width:22px;height:14px;margin-bottom:-7px;border-radius:5px;background:#ffce6b}
.bt .act{position:absolute;right:16px;bottom:calc(28px + env(safe-area-inset-bottom));width:112px;height:112px;padding:0;border-radius:50%;border:5px solid #fff3f3;background:#a883b8;color:#fff;display:grid;place-content:center;text-align:center;font-size:22px;transition:background .12s,transform .12s}
.bt .act.near{background:#d62f72;transform:scale(1.06)}.bt .act.now{transition:none;background:#ffb92e;color:#59203f;transform:scale(1.16)}.bt .act:active{transform:scale(.95)}
.bt .hint{position:absolute;left:16px;right:146px;bottom:calc(30px + env(safe-area-inset-bottom));width:fit-content;max-width:300px;margin:auto;padding:9px 18px;border-radius:20px;background:#2b1b52cc;color:#fff;font-weight:600;text-align:center;pointer-events:none}
.bt .hint.wide{right:16px}.bt .hint.high{top:calc(114px + env(safe-area-inset-top));bottom:auto;right:16px}
.bt .stick{position:absolute;width:104px;height:104px;margin:-52px;border-radius:50%;border:3px solid #ffffff88;background:#ffffff22;pointer-events:none}.bt .stick i{position:absolute;left:27px;top:27px;width:44px;height:44px;border-radius:50%;background:#fff3f3dd}
.bt .finger{position:absolute;left:0;top:0;width:58px;height:58px;margin:-29px;border-radius:50%;border:4px solid #fff;background:#ffffff66;box-shadow:0 0 0 3px #d62f72aa,0 4px 14px #1a0d3566;pointer-events:none}
.bt .power{position:absolute;left:0;top:0;width:120px;height:18px;margin:0 0 0 -60px;padding:3px;border-radius:9px;background:#fff3f3;box-shadow:0 3px 10px #1a0d3566;pointer-events:none}.bt .power i{display:block;height:100%;width:0;border-radius:6px;background:#d62f72}.bt .power.sure i{background:#ffb92e}
.bt .ouch{position:absolute;inset:0;pointer-events:none;opacity:0;box-shadow:inset 0 0 110px 30px #ff2f5f}
.bt .fade{position:absolute;inset:0;background:#2b1b52;opacity:0;pointer-events:none;transition:opacity .35s}.bt .fade.on{opacity:1}
.bt .box{position:absolute;left:12px;right:12px;bottom:calc(12px + env(safe-area-inset-bottom));max-width:600px;margin:auto;padding:18px;background:#fff3f3;border-radius:24px;box-shadow:0 10px 30px #1a0d3588}
.bt .box p{margin:0;white-space:pre-line}
.bt .goal{position:absolute;left:20px;right:20px;bottom:calc(9% + env(safe-area-inset-bottom));max-width:480px;margin:auto;padding:22px 24px;text-align:center;font-weight:600;font-size:clamp(20px,6vw,27px);line-height:1.25;color:#fff;background:#d62f72;border:5px solid #fff3f3;border-radius:26px;box-shadow:0 10px 30px #1a0d3588;cursor:pointer;animation:btyell .45s cubic-bezier(.2,1.8,.5,1)}
@media(max-height:480px){.bt .goal{bottom:12px;padding:12px 18px;font-size:20px}}
.bt .who{display:block;font-size:15px;color:#d62f72}
.bt .picks{display:grid;gap:8px;margin-top:14px}.bt .picks .go{background:#d62f72;color:#fff;text-align:center}
.bt .bubble{position:absolute;left:0;top:0;width:max-content;max-width:min(320px,calc(100% - 32px));padding:14px 18px;text-align:center;white-space:pre-line;font-weight:600;font-size:20px;line-height:1.2;color:#fff;background:#d62f72;border-radius:22px;box-shadow:0 6px 24px #1a0d3588;pointer-events:none}
.bt .bubble.yell{font-size:27px;line-height:1.15;animation:btyell .45s cubic-bezier(.2,2.2,.5,1)}.bt .bubble::before{content:'';position:absolute;left:var(--x,50%);bottom:-9px;width:20px;height:20px;margin-left:-10px;background:#d62f72;transform:rotate(45deg)}
@keyframes btyell{from{scale:.2}}@media(prefers-reduced-motion:reduce){.bt *{animation:none!important}}`;
const HEART = '<svg viewBox="0 0 26 26"><path d="M13 22C4 15 3 11 3 8.500a5 5 0 0 1 10-1.500a5 5 0 0 1 10 1.500C23 11 22 15 13 22z"/></svg>';

function open(host, done, from = 'dreidels') {
  const el = (tag, cls, html = '', parent = root) => { const e = document.createElement(tag); if (cls) e.className = cls; e.innerHTML = html; if (parent) parent.append(e); return e; };
  const root = el('div', 'bt', '', null); host.append(root); el('style').textContent = CSS;
  const canvas = el('canvas'), ouch = el('div', 'ouch'), climb = el('div', 'climb', '<b></b><i></i>'), foe = el('div', 'foe'), hearts = el('div', 'hearts'), stick = el('div', 'stick', '<i></i>'), hint = el('div', 'hint'), act = el('button', 'act'), bubble = el('div', 'bubble'), fade = el('div', 'fade'), panel = el('section', 'box'), power = el('div', 'power', '<i></i>'), finger = el('div', 'finger'), goal = el('div', 'goal'), skip = el('button', 'skip', '<svg viewBox="0 0 26 26"><path d="M6 6l9 7-9 7zM20 6v14"/></svg>');
  skip.setAttribute('aria-label', 'Skip this part'); panel.setAttribute('aria-live', 'polite'); goal.setAttribute('role', 'status'); goal.hidden = power.hidden = finger.hidden = true; hearts.setAttribute('role', 'img');
  let renderer; try { renderer = new T.WebGLRenderer({ canvas, antialias: true }); } catch (e) { root.remove(); done(false); return; }
  Object.assign(renderer, { toneMapping: T.ACESFilmicToneMapping, toneMappingExposure: 1.18 }); renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap;
  const fx = k => window.SOUND && SOUND.fx(k), song = k => window.SOUND && SOUND.play(k), was = window.SOUND && SOUND.playing;

  // ---- The three rooms. Everyone walks between them, so there is one of each character
  const C = BOSS_CAST, F = 2.6, N = 18, TOP = N * F, BZ = -4, cam = new T.PerspectiveCamera(50, 1, .1, 120), eye = V(0, 5, 10), look = V(0, 1, -1);
  const room = build => { const scene = new T.Scene(), key = C.lights(scene), set = build(scene); return { scene, key, set }; };
  const stage = room(C.stage), shaft = room(s => C.shaft(s, F, N)), roof = room(C.roof), flakes = [[stage, C.snow(stage.scene, 18, 9, 16)], [roof, C.snow(roof.scene, 20, 10, 16)]]; stage.key.target.position.set(0, 0, -.5); shaft.key.castShadow = false;
  const hero = M.hero(stage.scene, true), dog = M.dog(stage.scene, 0, 0, 0), rabbi = C.rabbi(stage.scene), H = hero.userData, B = rabbi.userData, loops = C.loops(rabbi); hero.scale.setScalar(1.12); rabbi.scale.setScalar(1.25);
  const carry = M.group(H.body, 0, .5, -.34); // on the ropes the dog rides on her back
  const ring = new T.Mesh(new T.RingGeometry(.93, 1, 48), new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, depthWrite: false })); ring.rotation.x = -PI / 2; ring.position.y = .03; stage.scene.add(ring);
  const here = new T.Mesh(new T.RingGeometry(.5, .57, 40), ring.material.clone()); here.rotation.x = -PI / 2; here.position.y = .025; stage.scene.add(here);
  const arrow = M.group(stage.scene, 0, .04, 0), arrowM = new T.MeshBasicMaterial({ color: '#ffffff', toneMapped: false, transparent: true, opacity: .9, depthWrite: false }), chev = new T.ShapeGeometry(new T.Shape([[-.26, -.1], [0, .12], [.26, -.1], [.26, .06], [0, .28], [-.26, .06]].map(q => new T.Vector2(...q)))); for (let i = 0; i < 20; i++) { const o = new T.Mesh(chev, arrowM); o.rotation.x = -PI / 2; o.position.z = -.65 - i * .5; arrow.add(o); }
  const bits = Array.from({ length: 90 }, (_, i) => { const o = new T.Mesh(new T.OctahedronGeometry(.07), M.glow(['#ffd34d', '#ff8fbd', '#7fe0ff', '#ffffff'][i % 4], 1.2)); o.visible = false; o.userData = { v: V(0, 0, 0), life: 0 }; stage.scene.add(o); return o; }); let bit = 0;
  const burst = (p, n = 16, k = 1) => { for (let i = 0; i < n; i++) { const o = bits[bit++ % bits.length], a = R(TAU); if (o.parent !== S.at.scene) S.at.scene.add(o); o.visible = true; o.position.copy(p); o.userData.v.set(Math.cos(a) * R(3, 1) * k, R(5, 2) * k, Math.sin(a) * R(3, 1) * k); o.userData.life = R(1, .6); } };

  // ---- State
  const S = { at: stage, mode: 'wait', t: 0, clock: 0, hearts: 5, max: 5, tries: 0, hits: 0, x: 0, z: 3.4, safe: 0, stun: 0, shake: 0, bx: 0, dizzy: 0, throwing: 0, ouch: 0, lane: -1 };
  const toys = [], keys = {}, timers = []; let shut = false, joy = null, scenes = null, talking = null, bubbleOn = null, spin = null, volley = 0, aim = null, job = null; // aim: the dreidel she is aiming. job: the kick she is running to do
  const after = (t, f) => timers.push({ t, f }), clear = () => { timers.length = 0; toys.splice(0).forEach(o => o.g.removeFromParent()); spin = aim = job = null; power.hidden = finger.hidden = true; arrow.visible = ring.visible = false; };
  const say = text => { hint.hidden = !text; hint.textContent = text || ''; hint.classList.toggle('wide', act.hidden); hint.classList.toggle('high', !foe.hidden); };
  const bars = () => { hearts.innerHTML = HEART.repeat(S.max); [...hearts.children].forEach((h, i) => h.classList.toggle('off', i >= S.hearts)); hearts.setAttribute('aria-label', S.hearts + ' of ' + S.max + ' hearts'); foe.innerHTML = '<span>Renegade Rabbi</span><span>' + [0, 1, 2].map(i => `<i class="${i < 3 - S.hits ? '' : 'off'}"></i>`).join('') + '</span>'; };
  const show = (fight, button) => { hearts.hidden = !fight; foe.hidden = fight !== 'foe'; climb.hidden = fight !== 'climb'; act.hidden = !button; act.textContent = button || ''; act.className = 'act'; };
  const enter = place => { S.at = place; place.scene.add(hero, rabbi); };
  // A scene is a list of [seconds, frame(k, dt), start()] played in order
  const play = (list, then) => { S.mode = 'scene'; scenes = { list, i: -1, t: 0, d: 0, then }; };
  const wipe = f => { fade.classList.add('on'); S.mode = 'wait'; after(.42, () => { f(); fade.classList.remove('on'); }); };

  // A tap puts the opening card away early, but not a tap left over from the scene before
  let begin = null; const hurry = () => { if (goal.hidden || !begin || S.clock - S.shown < .6) return; scenes = null; begin(); }; root.addEventListener('pointerdown', e => { if (!e.target.closest('.skip')) hurry(); });

  // ---- Words
  const visits = {}, node = k => { const l = (window.WORDS || {})[k]; if (!l || !l.length) return null; if (typeof l === 'string') return { thought: l }; const i = Math.min(visits[k] || 0, l.length - 1); visits[k] = (visits[k] || 0) + 1; return typeof l[i] === 'string' ? { thought: l[i] } : l[i]; };
  const box = (text, picks) => { panel.innerHTML = ''; panel.hidden = false; const p = el('p', '', '', panel); p.textContent = text || ''; p.hidden = !text; if (ENDING[talking]) { const b = el('b', 'who', '', null); b.textContent = ENDING[talking][0]; p.prepend(b); } const q = el('div', 'picks', '', panel); for (const c of picks) { const b = el('button', c.go ? 'go' : '', '', q); b.textContent = c.label; b.onclick = () => { fx('click'); c.f(); }; } };
  const talk = (key, then) => {
    const end = () => { panel.hidden = true; talking = null; then(); }, next = [{ label: 'Next', go: 1, f: end }]; S.mode = 'talk'; talking = key; say(); joy = null; stick.hidden = true;
    const run = (o, first) => { const list = (o.choices || []).filter(c => c.say); box(o.thought, list.length ? list.map(c => ({ label: c.say, f: () => c.then ? run(typeof c.then === 'string' ? { thought: c.then } : c.then) : end() })) : next); }, o = node(key) || ENDING[key] && { thought: ENDING[key][1] };
    if (o && (o.thought || (o.choices || []).some(c => c.say))) run(o); else end();
  };
  const shout = (text, who, time, yell) => { bubble.textContent = text; bubble.className = 'bubble' + (yell ? ' yell' : ''); bubble.hidden = false; bubbleOn = { who, t: time }; };
  const react = (key, who) => { const o = node(key); if (o && o.thought) shout(o.thought, who, 2.2); }; // optional lines: nothing shows until written

  // ---- Shared fight rules
  const hurt = () => { if (S.safe > 0 || aim || job || S.mode !== 'fight') return false; S.hearts--; S.safe = 2.2; S.shake = .5; S.ouch = 1; S.stun = Math.max(S.stun, .25); bars(); fx('wrong'); fx('thud'); if (navigator.vibrate) try { navigator.vibrate(60); } catch (e) {} if (S.hearts <= 0) lose(); else react('bossHurt', rabbi); return true; };
  const lose = () => { const part = S.part; S.mode = 'lost'; S.tries++; arrow.visible = false; say(); joy = null; stick.hidden = true; after(1, () => { const o = node('bossLose'); panel.innerHTML = ''; panel.hidden = false; if (o && o.thought) el('p', '', '', panel).textContent = o.thought; const q = el('div', o && o.thought ? 'picks' : '', '', panel); q.style.display = 'grid'; const b = el('button', 'go', '', q); b.textContent = 'Try again'; b.style.cssText = 'background:#d62f72;color:#fff;text-align:center'; b.onclick = () => { panel.hidden = true; wipe(() => go(part, true)); }; }); };
  const fresh = (part, again) => { clear(); S.part = part; if (!again) { S.hits = 0; S.kind = 0; } else S.kind++; /* trying again keeps the hits she landed, and he goes a little easier on her */ S.max = S.hearts = 5 + Math.min(3, S.tries); S.safe = 1; S.stun = S.dizzy = S.throwing = 0; S.batted = 0; hero.visible = true; hero.rotation.set(0, PI, 0); H.body.position.set(0, 0, 0); H.body.rotation.set(0, 0, 0); H.arms.forEach((a, i) => a.rotation.set(0, 0, (i ? 1 : -1) * .5)); rabbi.rotation.set(0, 0, 0); rabbi.scale.setScalar(1.25); B.stars.visible = false; B.cape.visible = true; bars(); };
  const pet = where => { if (where === 'back') { carry.add(dog); dog.position.set(0, -.18, -.12); dog.rotation.set(-.5, PI, 0); dog.scale.setScalar(.8); } else { S.at.scene.add(dog); dog.position.set(...where); dog.rotation.set(0, where[0] > 0 ? -1.2 : 1.2, 0); dog.scale.setScalar(1.25); } };
  const bossHit = () => { S.hits++; S.dizzy = 1.7; S.shake = .4; bars(); burst(V(S.bx, 1.4, BZ), 26); fx('clank'); fx('jingle'); B.hat.rotation.z = -.16 * S.hits; B.shades.rotation.z = .1 * S.hits; toys.forEach(o => { if (o.state === 'spin') o.state = 'pop'; }); if (S.hits < 3) react('bossHit', rabbi); };

  const easy = () => .88 ** Math.min(3, S.kind || 0);

  // ---- Part 1: dreidels
  const downs = () => toys.filter(o => o.state === 'down'), hand = (s = 1) => V(S.bx + s * .5, 1.5, BZ + .5);
  const dreidel = (tx, tz, speed, o = {}) => { const p = hand(o.side), g = C.dreidel(stage.scene, toys.length + (Math.random() * 4 | 0)), a = Math.atan2(tx - p.x, tz - p.z); g.position.copy(p); toys.push({ kind: 'dreidel', g, x: p.x, z: p.z, y: 1.2, a, v: speed, t: 0, state: 'spin', fall: o.fall ? tz : 0, weave: o.weave || 0, lean: R(TAU) }); };
  const dreidels = () => {
    const lv = S.hits, speed = (3.9 + lv * .6) * easy(), drop = downs().length > 1 ? 0 : 2, kind = volley++ % 3, count = kind === 1 ? 5 : 4 + (lv > 0), gap = kind === 1 ? .07 : .46 - lv * .06, picks = new Set(); while (picks.size < drop) picks.add(Math.random() * count | 0); S.throwing = count * gap + .5; fx('whoosh');
    for (let i = 0; i < count; i++) after(.35 + i * gap, () => { if (S.dizzy > 0) return; const side = i % 2 ? 1 : -1; fx('flap'); if (picks.has(i)) { let x = S.x + side * R(1.8, 1); if (Math.abs(x) > 1.8) x = S.x - side * R(1.8, 1); return dreidel(clamp(x, -1.8, 1.8), R(3.2, 1.4), speed * .85, { fall: 1, side }); } if (kind === 1) dreidel((i - 2) * 1.35 + R(.3, -.3), 4, speed, { side }); else if (kind === 2) dreidel(-2 + i * 1.1, 4, speed, { weave: .9, side }); else dreidel(S.x + R(.4, -.4), S.z, speed * 1.08, { side }); });
    after(S.throwing + 2.5 - lv * .35, dreidels);
  };
  const FAR = 1.05, reachOf = p => 2.5 + p * 9.5; // how far to the side she can aim, and how far a kick of that power goes
  const onTarget = (o, a, p) => { const x = o.x + Math.tan(a) * (o.z - BZ); return Math.abs(x - S.bx) < 2 && reachOf(p) > Math.hypot(x - o.x, o.z - BZ) - .4; };
  const kickable = () => S.mode === 'fight' && S.part === 'dreidels' && !job;
  // Letting go locks the shot in. Then she runs over by herself and kicks it, and nothing can hurt her until she has
  const shoot = () => { const { o, a, p } = aim; aim = null; S.knows = true; if (o.state !== 'down') return; job = { o, a, p, sure: onTarget(o, a, p), t: 0 }; fx('twang'); };
  const kick = () => { const { o, a, p, sure } = job; job = null; o.state = 'kicked'; o.sure = sure; o.a = PI - a; o.v = 8 + 7 * p; o.v0 = o.v; o.left = o.reach = sure ? 99 : reachOf(p); o.t = 0; if (o.mark) { o.mark.removeFromParent(); o.mark = null; } S.kick = .35; S.safe = Math.max(S.safe, .7); hero.rotation.y = o.a; fx('thud'); fx('whoosh'); burst(V(o.x, .3, o.z), 6 + 8 * p, .6); };
  const runJob = d => { const { o, a } = job, tx = o.x - Math.sin(a) * .7, tz = o.z + Math.cos(a) * .7, dx = tx - S.x, dz = tz - S.z, n = Math.hypot(dx, dz), go = Math.min(n, 9 * d); S.safe = Math.max(S.safe, .3); S.stun = 0; if (n > .04) { S.x += dx / n * go; S.z += dz / n * go; hero.rotation.y = turn(hero.rotation.y, Math.atan2(dx, dz), d * 18); S.step = (S.step || 0) + d * 22; } else { job.t += d; hero.rotation.y = turn(hero.rotation.y, PI - a, d * 30); if (job.t > .13) return kick(); } hero.position.set(S.x, n > .04 ? Math.abs(Math.sin(S.step)) * .12 : 0, S.z); H.body.rotation.x = job.t * 1.6; H.arms.forEach((q, i) => { q.rotation.x = Math.sin(S.step + i * PI) * 1.1; q.rotation.z = (i ? 1 : -1) * .5; }); };
  const stepDreidel = (o, d) => {
    const { tilt, top } = o.g.userData, dx = o.x - S.x, dz = o.z - S.z, near = Math.hypot(dx, dz); o.t += d;
    if (o.state === 'spin') { o.y = Math.max(0, 1.2 - o.t * o.t * 12); const side = o.weave * Math.cos(o.t * 4.2) * 2.6; o.x += (Math.sin(o.a) * o.v + side) * d; o.z += Math.cos(o.a) * o.v * d; top.rotation.y += d * 26; tilt.rotation.set(.16 * Math.sin(o.t * 9 + o.lean), 0, .16 * Math.cos(o.t * 9 + o.lean)); if (near < .5 && o.y < .5 && hurt()) o.state = 'pop'; if (o.fall && o.z > o.fall) { o.state = 'topple'; o.t = 0; } if (o.z > 7.5) o.gone = true; }
    else if (o.state === 'topple') { const k = Math.min(1, o.t / 1.1); o.v *= 1 - d * 5; o.x += Math.sin(o.a) * o.v * d; o.z += Math.cos(o.a) * o.v * d; top.rotation.y += d * 20 * (1 - k); const w = .5 * Math.sin(k * PI) * (1 - k); tilt.rotation.set(w * Math.sin(o.t * 13), 0, lerp(.1, PI / 2, ease(k, .55, 1)) + w * Math.cos(o.t * 13)); o.y = .26 * ease(k, .55, 1); if (k >= 1) { o.state = 'down'; o.t = 0; fx('click'); } }
    else if (o.state === 'down') { // it glows until she uses it
      if (!o.mark) { o.mark = M.group(o.g, 0, -.22, 0); const h = new T.Mesh(new T.PlaneGeometry(2.3, 2.3), new T.MeshBasicMaterial({ map: M.soft, color: '#ffc21a', transparent: true, depthWrite: false, toneMapped: false })); h.rotation.x = -PI / 2; h.position.y = -.01; o.mark.add(h); const q = new T.Mesh(ring.geometry, new T.MeshBasicMaterial({ color: '#ff9d00', toneMapped: false, transparent: true, depthWrite: false })); q.rotation.x = -PI / 2; o.mark.add(q); o.mark.userData = { h, q }; }
      const { h, q } = o.mark.userData, beat = (S.real * 1.1) % 1, mine = aim && aim.o === o || job && job.o === o; if (mine) o.t = Math.min(o.t, 10); o.g.visible = o.t < 17 || Math.sin(o.t * 22) > -.2; h.material.opacity = .75 + .25 * Math.sin(S.real * 6); q.scale.setScalar(mine ? .8 : .55 + .6 * beat); q.material.opacity = mine ? 1 : 1 - beat; tilt.scale.setScalar(1.12 + .08 * Math.sin(S.real * 6)); if (o.t > 20) o.state = 'pop'; }
    else if (o.state === 'kicked') { o.g.visible = true; if (o.sure && S.mode !== 'fight') o.state = 'pop'; if (!o.sure) { o.left -= o.v * d; o.v = Math.max(1.5, o.v0 * Math.sqrt(clamp(o.left / o.reach, 0, 1))); if (o.left <= 0) { o.state = 'down'; o.t = 0; o.y = .26; tilt.rotation.set(0, 0, PI / 2); o.g.rotation.y = 0; o.x = clamp(o.x, -1.8, 1.8); o.z = Math.max(o.z, -2.6); fx('click'); return o.g.position.set(o.x, o.y, o.z); } } // too soft: it stops short and can be kicked again
      if (o.sure && o.z > BZ) o.a = turn(o.a, Math.atan2(S.bx - o.x, BZ - o.z), d * 14); o.x += Math.sin(o.a) * o.v * d; o.z += Math.cos(o.a) * o.v * d; o.g.rotation.y = o.a; tilt.rotation.x += d * 24; o.y = .4; for (const q of toys) if (q !== o && q.state === 'spin' && Math.hypot(q.x - o.x, q.z - o.z) < .7) { q.state = 'pop'; } if (S.mode === 'fight' && Math.abs(o.z - BZ) < .5 && Math.abs(o.x - S.bx) < .95) { o.state = 'pop'; bossHit(); if (S.hits === 3) endDreidels(); } if (o.z < -6 || Math.abs(o.x) > 8) { o.state = 'pop'; fx('clank'); } }
    if (o.state === 'pop') { burst(V(o.x, .5, o.z), 9, .7); fx('pop'); o.gone = true; } o.g.position.set(o.x, o.y, o.z);
  };
  const reel = d => { S.x = lerp(S.x, 0, d * 2); S.z = lerp(S.z, 3.6, d * 2); hero.position.set(S.x, 0, S.z); hero.rotation.y = turn(hero.rotation.y, PI, d * 6); };
  const endDreidels = () => { aim = job = null; timers.length = 0; show(); say(); toys.forEach(o => o.state = 'pop'); play([[1.8, (k, d) => { rabbi.rotation.y += d * 12 * (1 - k); reel(d); }, () => { S.dizzy = 1.8; }], [.5, (k, d) => { rabbi.rotation.y = turn(rabbi.rotation.y, 0, d * 9); S.bx = lerp(S.bx, 0, d * 4); }]], () => talk('bossLatkes', () => go('latkes'))); };

  // ---- Part 2: latkes
  const wide = () => .21 - .015 * Math.min(2, S.hits) + .035 * Math.min(3, S.kind || 0); // how long before a latke lands that a grab works: a little longer after each lost try
  const ripe = () => { const q = S.mode === 'fight' && S.part === 'latkes' && !spin && S.stun <= 0 && incoming(); return q && q.tta < wide() && q.off < .8 ? q : null; }; // the one she would catch if she grabbed now
  const latke = (o = {}) => { const p = hand(-1), g = C.latke(stage.scene), v = (7.4 + S.hits * 1.4) * easy() * (o.pace || 1), t = (S.z - BZ) / v * (o.lead || 0), to = V(clamp(S.x + (S.vx || 0) * t, -2.4, 2.4) + (o.off || 0), 0, clamp(S.z + (S.vz || 0) * t, .6, 5)), dir = to.clone().sub(p.clone().setY(0)), len = dir.length(); dir.normalize(); g.position.copy(p); toys.push({ kind: 'latke', g, p: p.clone().setY(0), dir, len, s: 0, v, curve: o.curve || 0, state: 'fly', t: 0 }); fx('whoosh'); };
  const toss = f => { S.throwing = .75; after(.45, () => { if (S.dizzy <= 0 && !spin && !toys.some(o => o.state === 'back')) f(); }); };
  // How he throws: when each one leaves his pan, how fast, how curved, and whether he aims ahead of her as she runs
  const THROWS = {
    one: () => [[0, { lead: .5 }]], fast: () => [[0, { pace: 1.3 }]], slow: () => [[0, { pace: .72, lead: .8 }]], curve: s => [[0, { curve: 1.5 * s, lead: .5 }]],
    pair: s => [[0, { pace: .8 }], [.55, { pace: 1.2, curve: s, lead: .7 }]], fan: () => [[0, {}, { off: 1.5 }, { off: -1.5 }]], three: s => [[0, { curve: s }], [.5, { curve: -s, lead: .6 }], [1, { pace: 1.25 }]]
  }, MIX = [['one', 'curve', 'fast', 'slow'], ['fast', 'pair', 'curve', 'fan'], ['pair', 'three', 'fan', 'fast']];
  const latkes = () => {
    const lv = Math.min(2, S.hits), mix = MIX[lv].filter(k => k !== S.lastThrow), k = S.lastThrow = mix[Math.random() * mix.length | 0], list = THROWS[k](Math.random() < .5 ? 1 : -1), end = list[list.length - 1][0];
    if (!toys.some(o => o.state === 'back') && !spin) for (const [t, ...them] of list) { const f = () => toss(() => them.forEach(latke)); t ? after(t, () => { if (!spin && S.dizzy <= 0) f(); }) : f(); }
    after(end + 2.1 - lv * .25, latkes);
  };
  const reach = o => { const q = V(S.x, 0, S.z).sub(o.now || o.p), along = q.dot(o.dir); return { tta: (along - .35) / o.v, off: Math.abs(q.x * o.dir.z - q.z * o.dir.x) }; };
  const incoming = () => { let best = null; for (const o of toys) if (o.state === 'fly') { const r = reach(o); if (r.off < 1.15 && r.tta > -.1 && (!best || r.tta < best.tta)) best = { o, ...r }; } return best; };
  const grab = () => { if (S.stun > 0 || spin) return; const q = ripe(); S.reach = .3; if (q) { S.taught = true; spin = { o: q.o, t: 0 }; q.o.state = 'held'; S.safe = Math.max(S.safe, 1.1); fx('twang'); burst(V(S.x, 1, S.z), 8, .6); } else { S.stun = .5; fx('flap'); } };
  const stepLatke = (o, d) => {
    o.t += d; o.g.rotation.y += d * 17;
    if (o.state === 'fly') { o.s += o.v * d; const k = o.s / o.len, c = o.curve * Math.sin(clamp(k, 0, 1) * PI); o.now = o.p.clone().addScaledVector(o.dir, o.s); o.g.position.set(o.now.x + o.dir.z * c, lerp(1.6, .85, Math.min(1, k * 1.3)), o.now.z - o.dir.x * c); o.g.rotation.z = c * .25; const r = reach(o); if (r.tta < 0 && r.tta > -.12 && r.off < .6 && hurt()) o.state = 'pop'; if (o.g.position.z > 8) o.gone = true; }
    else if (o.state === 'back') { const to = V(S.bx, 1.3, BZ), p = o.g.position, n = to.clone().sub(p), l = n.length(); p.addScaledVector(n.normalize(), Math.min(l, 15 * d)); if (l < .7) { if (S.batted < S.hits) { // he knocks it straight back: once before the second hit, twice before the last
      S.batted++; S.throwing = .4; fx('clank'); burst(p.clone(), 12); o.gone = true; latke({ pace: .95 + .1 * S.batted }); toys[toys.length - 1].s = .6; } else { S.batted = 0; o.state = 'pop'; bossHit(); if (S.hits === 3) escape(); } } }
    if (o.state === 'pop') { burst(o.g.position.clone(), 9, .7); fx('pop'); o.gone = true; }
  };

  // ---- The elevator
  const escape = () => {
    const { doors, arrow: needle } = stage.set, slide = k => doors.forEach((o, i) => o.position.x = (i ? 1 : -1) * (.485 + .86 * k)); timers.length = 0; show(); say(); toys.forEach(o => { if (o.kind) o.state = 'pop'; }); B.pan.visible = false;
    play([[1.7, (k, d) => { rabbi.rotation.y += d * 13 * (1 - k); reel(d); }, () => { S.dizzy = 1.7; B.hat.rotation.z = -.42; B.shades.rotation.z = .35; }],
      [.9, (k, d) => { rabbi.rotation.y = turn(rabbi.rotation.y, 0, d * 9); S.bx = lerp(S.bx, 0, d * 5); slide(ease(k)); }, () => { fx('jingle'); song('ballet'); }],
      [3.4, k => { B.arms.forEach((a, i) => { a.rotation.x = -2.5 + .3 * Math.sin(k * 60 + i); }); rabbi.position.y = Math.abs(Math.sin(k * 26)) * .14; }, () => { const o = node('bossElevator'); shout(o && o.thought || YELL, rabbi, 3.6, true); S.shake = .3; fx('dong'); }],
      [1, (k, d) => { rabbi.position.z = lerp(BZ, -6.05, ease(k)); rabbi.scale.setScalar(lerp(1.25, 1.05, k)); rabbi.position.y = Math.abs(Math.sin(k * 14)) * .1; B.arms.forEach(a => a.rotation.x *= 1 - d * 6); }, () => fx('flap')],
      [.8, k => slide(1 - ease(k)), () => fx('click')],
      [1.5, k => { rabbi.visible = false; needle.rotation.z = lerp(PI / 2 - .1, -PI / 2 + .1, ease(k)); S.z = lerp(3.6, -4.6, ease(k)); hero.position.z = S.z; hero.position.y = Math.abs(Math.sin(k * 18)) * .1; hero.rotation.y = PI; dog.position.lerp(V(.9, .06, S.z + .6), .1); }, () => fx('rumble')],
      [.8, k => slide(ease(k)), () => fx('clank')]], () => { slide(1); talk('bossShaft', () => wipe(() => { slide(0); needle.rotation.z = PI / 2 - .1; go('shaft'); })); });
  };

  // ---- Part 3: up the shaft. The elevator stops at every floor, and he throws from the hatch while it waits
  // Five ropes, lanes -2 to 2. Lanes -3 and 3 are the nooks in the side walls: nothing hits her there, but the climb stops and the floor gives way
  const LANE = .65, CLIMB = 1.35, WAVES = [6, 14, 22, 28, 34, 40], EDGE = 1.55, HOLDS = 3;
  const xOf = lane => Math.abs(lane) === 3 ? Math.sign(lane) * 2.06 : lane * LANE, hidden = () => Math.abs(S.lane) === 3 && Math.abs(S.x) > 1.65;
  const tri = p => { const q = ((p % (4 * EDGE)) + 4 * EDGE) % (4 * EDGE); return q < 2 * EDGE ? q - EDGE : 3 * EDGE - q; };
  const mixed = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
  // What falls next, as [seconds after the first one lands, lane, bounces off the walls]. Every pattern leaves a way through
  const RAIN = {
    aimed: (me, s) => [[0, me], [.55, clamp(me + s, -2, 2)]],
    gate: me => [me, ...mixed([-2, -1, 0, 1, 2].filter(l => l !== me)).slice(0, 2)].map(l => [0, l]),
    wall: me => [me, ...mixed([-2, -1, 0, 1, 2].filter(l => l !== me)).slice(0, 3)].map(l => [0, l]),
    sweep: (me, s) => [-2, -1, 0, 1].map((l, i) => [i * .2, l * s]),
    comb: () => [[0, -2], [0, 0], [0, 2], [.75, -1], [.75, 1]],
    zigzag: (me, s) => [[0, me, s], [.7, clamp(me - s, -2, 2), -s]]
  };
  const rain = () => { // plans the next pattern, or the wave that fills every rope
    const lv = clamp(S.y / TOP, 0, 1), now = S.clock;
    if (S.y > WAVES[S.wave]) { const at = now + 2.9, rows = S.wave > 3 ? 3 : S.wave > 0 ? 2 : 1; S.wave++; S.warn = 2.9; for (let k = 0; k < rows; k++) for (let l = -2; l < 3; l++) S.plan.push({ at: at + k * .5, lane: l }); S.next = at + rows * .5 + .5; fx('rumble'); S.shake = .2; if (!S.hides) say('Swipe past the last rope to hide'); return; }
    const mix = (lv < .2 ? ['aimed', 'gate', 'sweep'] : lv < .65 ? ['gate', 'sweep', 'comb', 'zigzag', 'aimed'] : ['wall', 'sweep', 'comb', 'zigzag', 'gate']).filter(k => k !== S.lastRain), k = S.lastRain = mix[Math.random() * mix.length | 0], list = RAIN[k](clamp(S.lane, -2, 2), Math.random() < .5 ? 1 : -1);
    for (const [t, lane, dir] of list) S.plan.push({ at: now + 1.1 + t, lane, dir }); S.next = now + Math.max(...list.map(q => q[0])) + lerp(1.5, .95, lv) / easy();
  };
  const drop = () => { const lv = S.y / TOP, v = (3.5 + lv * 1.3) * easy(), y = S.car - .9, tta = (y - S.y - .9) / (v + (Math.abs(S.lane) === 3 ? 0 : CLIMB)); S.plan = S.plan.filter(q => { if (S.clock + tta < q.at) return true; toys.push({ kind: 'drop', g: C.dreidel(shaft.scene, Math.random() * 4 | 0, .8), y, v, t: 0, tta, bounce: !!q.dir, lane: q.lane, dir: q.dir, x: 0, a: R(TAU) }); S.last = q.lane; S.throwing = .35; fx('flap'); return false; }); };
  const stepDrop = (o, d) => {
    o.t += d; o.y -= o.v * d; const inn = ease(o.t, 0, .3), { tilt, top } = o.g.userData, to = xOf(o.lane); let x, z = .1;
    if (o.bounce) { x = tri((o.dir > 0 ? to + EDGE : 3 * EDGE - to) + 3 * (o.t - o.tta)); const wall = Math.abs(x) > EDGE - .1; if (wall && !o.wall && Math.abs(o.y - S.y) < 5) fx('click'); o.wall = wall; tilt.rotation.z += d * 9; z = .15; } else { x = to; z = .02; tilt.rotation.set(.12 * Math.sin(o.t * 12), 0, .12 * Math.cos(o.t * 12)); }
    top.rotation.y += d * 18; o.x = x * inn; o.g.position.set(o.x, o.y - .4, z + .12); if (S.boost > 0 && Math.abs(o.y - S.y - .9) < .7 && Math.abs(o.x - S.x) < .5) { burst(V(o.x, o.y, .4), 8, .6); fx('pop'); o.gone = true; } else if (!hidden() && Math.abs(o.y - S.y - .9) < .5 && Math.abs(o.x - S.x) < .34 && hurt()) { S.slip = 1.4; S.safe = 1.5; burst(V(o.x, o.y, .4), 10, .7); fx('pop'); o.gone = true; } if (o.y < S.y - 5) o.gone = true;
  };
  // Help on the way up: hearts give one back, arrows shoot her up unhurt. [height, what, in a nook]
  const HELP = [[10, 'speed'], [12, 'heart', 1], [16, 'heart'], [20, 'heart'], [24, 'speed'], [26, 'heart', 1], [31, 'heart'], [35, 'speed', 1], [37, 'heart'], [41, 'heart']], BOOST = 1.6;
  const help = from => { for (const q of HELP) if (q[0] > from + 2) putHelp(...q); };
  const putHelp = (h, kind, tucked) => {
    const n = tucked && [...shaft.set.nooks].filter(n => n.side === (Math.random() < .5 ? 1 : -1) || n.y > h).sort((a, b) => Math.abs(a.y - h) - Math.abs(b.y - h))[0], lane = n ? n.side * 3 : (Math.random() * 5 | 0) - 2, y = n ? n.y + .85 : h, g = C.help(shaft.scene, kind); g.position.set(xOf(lane), y, .3); toys.push({ kind, g, y, lane, n, t: R(TAU) });
  };
  const stepHelp = (o, d) => {
    o.t += d; o.g.rotation.y = Math.sin(o.t * 2.4) * .5; o.g.position.y = o.y + .07 * Math.sin(o.t * 4); o.g.scale.setScalar(1 + .07 * Math.sin(o.t * 6)); if (o.n) o.g.visible = o.n.gone <= 0;
    if (o.n ? S.nook !== o.n || S.hid < .12 : Math.abs(o.y - S.y - .9) > .75 || Math.abs(xOf(o.lane) - S.x) > .4) return; o.gone = true; burst(V(S.x, o.y, .5), 16, .8); fx('jingle');
    if (o.kind === 'heart') { S.hearts = Math.min(S.max, S.hearts + 1); bars(); fx('secret'); } else { if (S.nook) hop(-S.nook.side); S.boost = BOOST; S.safe = BOOST + .9; S.slip = S.warn = 0; S.plan = []; S.next = S.clock + BOOST + .7; fx('whoosh'); fx('twang'); }
  };
  const nookBy = side => S.boost > 0 ? null : shaft.set.nooks.find(n => n.side === side && n.gone <= 0 && Math.abs(n.y - S.y) < .95);
  const hop = s => { // one lane left or right; past the last rope only where there is a nook, and an early swipe is remembered for a moment
    if (!s || S.mode !== 'fight' || S.part !== 'shaft') return; const to = S.lane + s; if (Math.abs(to) > 3) return;
    if (Math.abs(to) === 3) { const n = nookBy(s); if (!n) { S.want = { s, t: .45 }; return; } S.nook = n; S.hid = 0; S.hides = true; fx('thud'); } else S.nook = null;
    S.want = null; S.lane = to; S.taught = true; fx('whoosh'); if (S.y > 3 && !(S.warn > 0 && !S.hides)) say();
  };
  const stepShaft = d => {
    const fight = S.mode === 'fight';
    if (fight) {
      if (S.want) { S.want.t -= d; if (S.want.t <= 0 || Math.abs(S.lane) !== 2) S.want = null; else if (nookBy(S.want.s)) hop(S.want.s); }
      if (S.nook) { S.slip = 0; S.hid += d; S.y = lerp(S.y, S.nook.y, Math.min(1, d * 12)); if (S.hid > HOLDS) { const n = S.nook; n.gone = 6; burst(V(n.side * 2, n.y, .3), 14, .8); fx('thud'); fx('clank'); hop(-n.side); } }
      else if (S.slip > 0) { const q = Math.min(S.slip, d * 6); S.slip -= q; S.y = Math.max(0, S.y - q); } else S.y += (S.boost > 0 ? 3.9 : CLIMB) * d;
      if (S.boost > 0) { S.boost -= d; if ((S.puff = (S.puff || 0) - d) < 0) { S.puff = .07; burst(V(S.x, S.y - .1, .3), 3, .35); } }
      if (S.hearts < 3 && S.y > S.aid && S.y < TOP - 9 && !toys.some(o => o.kind === 'heart' && !o.n && o.y > S.y + 1 && o.y < S.y + 8)) { S.aid = S.y + 8; putHelp(S.y + 6.5, 'heart'); } // one more when she is nearly out
      if (S.taught && S.y > 3 && !(S.warn > 0 && !S.hides)) say();
    }
    climb.style.opacity = S.lane === 3 ? .2 : 1; // the height bar stands in front of the right-hand nooks
    S.warn = Math.max(0, S.warn - d); const blink = S.warn > 0 ? .5 + .5 * Math.sin(S.warn * 16) : 0;
    shaft.set.ropes.forEach(o => { o.material.emissive.set('#ff2a4d'); o.material.emissiveIntensity = blink * .9; o.position.x = o.userData.x + (S.warn > 0 ? .03 * Math.sin(S.clock * 50 + o.userData.x * 9) : 0); });
    for (const n of shaft.set.nooks) { n.gone = Math.max(0, n.gone - d); const weak = n === S.nook ? ease(S.hid, 1.7, HOLDS) : 0; n.g.visible = n.gone <= 0; n.g.position.x = n.side * 2.06 + weak * .04 * Math.sin(S.clock * 60); n.g.rotation.z = -n.side * weak * .1; n.halo.material.opacity = .35 + blink * .65; }
    const floor = Math.min(N, Math.ceil((S.y + 4.7) / F)), to = floor * F, before = S.car; S.car = Math.max(S.car, S.boost > 0 ? S.y + 3.4 : 0, Math.min(to, S.car + d * (S.boost > 0 ? 9 : 4.5))); if (S.car >= to - .001 && before < to - .001) { fx('jingle'); S.shake = .12; }
    if (fight) { if (!S.plan.length && S.clock > S.next) rain(); if (S.plan.length) drop(); if (S.y > TOP - 1.7) { S.mode = 'wait'; show(); say(); fx('secret'); wipe(() => go('roof')); } }
    S.x += (xOf(S.lane) - S.x) * Math.min(1, d * 16); const lean = xOf(S.lane) - S.x, swing = Math.sin(S.y * 5.5), inside = S.nook ? 1 : 0; S.sit = lerp(S.sit || 0, inside, Math.min(1, d * 12)); hero.position.set(S.x, S.y, .34 + Math.abs(lean) * .35 - S.sit * .24); hero.rotation.set(0, PI * (1 - S.sit), lean * .5 * (1 - S.sit)); H.arms.forEach((a, i) => { a.rotation.x = lerp(-2.75 + (i ? 1 : -1) * swing * .35, 0, S.sit); a.rotation.z = (i ? 1 : -1) * lerp(-.22, .35, S.sit); }); H.head.rotation.x = -.35 * (1 - S.sit);
    shaft.set.car.position.y = S.car; const hide = ease(S.car - S.y, 1.6, 3); rabbi.position.set(0, S.car + 1.35 - .45 * hide + .05 * Math.sin(S.clock * 5), .2); rabbi.rotation.set(0, 0, PI); B.arms.forEach((a, i) => { a.rotation.x = 0; a.rotation.z = (i ? 1 : -1) * (S.throwing > 0 && (S.last > 0) === !i ? 1.1 + S.throwing * 3 : 2.3 + .15 * Math.sin(S.clock * 7 + i)); });
    climb.children[0].style.bottom = clamp(S.car / TOP, 0, 1) * 100 + '%'; climb.children[1].style.bottom = clamp(S.y / TOP, 0, 1) * 100 + '%';
  };

  // ---- The end: tie him up and send him off
  const tie = () => { if (S.lap > 0 || S.mode !== 'tie') return; S.lap = .42; say(); fx('twang'); };
  const stepTie = d => { if (S.lap > 0) { S.lap = Math.max(0, S.lap - d); const k = 1 - S.lap / .42, a = PI + k * TAU; hero.position.set(1.35 * Math.cos(a), Math.abs(Math.sin(k * PI * 3)) * .12, .35 + 1.35 * Math.sin(a)); hero.rotation.y = -a; if (S.lap === 0) { loops.children[S.tied].visible = true; B.cape.visible = false; S.tied++; fx('grind'); burst(V(0, .6 + S.tied * .13, .5), 6, .5); if (S.tied === 6) { loops.userData.bow.visible = true; fx('secret'); burst(V(0, 1.4, .5), 40); sendOff(); } } } else hero.rotation.y = turn(hero.rotation.y, PI / 2, d * 9); rabbi.rotation.z = Math.sin(S.clock * 9) * .04 * (1 + S.tied * .3); };
  // He has his say, then the penguin waddles in with Santa, who is awake and still wobbly
  const sendOff = () => { const { pen, santa } = roof.set; show(); say(); hero.position.set(-1.35, 0, .35); S.come = 0;
    play([[1.3, (k, d) => { hero.rotation.y = turn(hero.rotation.y, PI / 2 - .5, d * 6); }]], () => talk('bossWon', () => play([[2.6, k => { S.come = k; }, () => { pen.visible = santa.visible = true; fx('jingle'); }], [.4, () => {}, () => fx('bark')]], () => talk('bossPlace', () => play([[1.9, (k, d) => { S.cheer = k; hero.position.y = Math.abs(Math.sin(k * 13)) * .3; H.arms.forEach((a, i) => a.rotation.z = (i ? 1 : -1) * 2.5); dog.position.y = .06 + Math.abs(Math.sin(k * 13 + 1)) * .25; if (Math.random() < d * 9) burst(V(R(2, -2), R(3.2, 2), R(1, -1)), 7, .7); if (k > .72) fade.classList.add('on'); }, () => { fx('secret'); }]], () => leave(true)))))); };
  const guests = d => { const { pen, santa } = roof.set; if (!pen.visible) return; const p = pen.userData, u = santa.userData, k = S.come, go = k < 1, t = S.clock, step = Math.sin(t * 13);
    pen.position.set(lerp(4.6, 1.08, ease(k, 0, .85)), S.cheer ? Math.abs(Math.sin(S.cheer * 13 + 2)) * .22 : 0, .95); pen.rotation.y = turn(pen.rotation.y, go ? -PI / 2 + .35 : -.45, d * 6); pen.rotation.z = go ? step * .13 : 0; p.feet.forEach((f, i) => f.position.y = .05 + (go ? Math.max(0, i ? step : -step) * .09 : 0)); p.wings.forEach((w, i) => w.rotation.z = (i ? 1 : -1) * (S.cheer ? 1.6 : .25 + (go ? .3 * Math.abs(step) : 0))); if (penTalks()) p.wings[0].rotation.z = -1.25 - .12 * Math.sin(t * 9); p.under.rotation.x = PI / 2 + .25 + (penTalks() ? .3 * Math.abs(Math.sin(t * 12)) : 0); p.head.rotation.y = penTalks() ? .12 * Math.sin(t * 3) : 0;
    santa.position.set(lerp(5.6, 1.95, ease(k, .08, 1)) + .05 * Math.sin(t * 1.7), go ? Math.abs(Math.sin(t * 8)) * .05 : 0, -.25); santa.rotation.y = turn(santa.rotation.y, go ? -PI / 2 + .3 : -.35, d * 5); santa.rotation.z = .11 * Math.sin(t * 2.1); u.head.rotation.z = .13 * Math.sin(t * 1.7 + 1); u.legs.forEach((l, i) => l.rotation.x = go ? (i ? 1 : -1) * Math.sin(t * 8) * .5 : 0); u.arms.forEach((a, i) => a.rotation.z = (i ? 1 : -1) * ((S.cheer ? 2.3 : .6) + .12 * Math.sin(t * 2.3 + i))); };
  const penTalks = () => talking === 'bossPlace';

  // ---- Starting each part
  const go = (part, again) => {
    const from = again ? Math.max(0, S.y - 3) : 0; fresh(part, again); panel.hidden = true; rabbi.visible = true; volley = 0; S.taught = false;
    if (part === 'dreidels' || part === 'latkes' || part === 'escape') { enter(stage); S.x = 0; S.z = 3.6; S.bx = 0; rabbi.position.set(0, 0, BZ); hero.position.set(0, 0, S.z); pet([-1.1, .06, 4.3]); dog.scale.setScalar(.85); loops.children.forEach(o => o.visible = false); B.pan.visible = part === 'latkes'; if (part === 'dreidels' && !again) { B.hat.rotation.z = B.shades.rotation.z = 0; } }
    if (part === 'dreidels') { const start = () => { goal.hidden = true; S.mode = 'fight'; S.safe = 1; song('trap'); show('foe'); say('Drag to move and dodge'); after(.6, dreidels); }; show(); if (again) start(); else { const w = typeof (window.WORDS || {}).bossGoal === 'string' ? { thought: WORDS.bossGoal } : node('bossGoal'); goal.textContent = w && w.thought || GOAL; goal.hidden = false; begin = start; S.shown = S.clock; play([[4.2, q => { const k = Math.min(1, q * 1.9); eye.set(lerp(1.6, 0, ease(k)), lerp(1.7, 3, ease(k)), lerp(-.6, 3, ease(k))); look.set(0, 1.5, BZ); B.arms.forEach((a, i) => a.rotation.z = (i ? 1 : -1) * lerp(.5, 1.9, Math.sin(k * PI))); }, () => { snap(); fx('rumble'); }]], start); } }
    if (part === 'latkes') { S.mode = 'fight'; song('dubstep'); show('foe', 'Grab'); say('Dodge, or tap Grab when the ring turns gold'); after(1, latkes); }
    if (part === 'escape') escape();
    if (part === 'shaft') { enter(shaft); pet('back'); song('orchestra'); Object.assign(S, { mode: 'fight', y: from, x: 0, lane: 0, nook: null, hid: 0, sit: 0, want: null, warn: 0, plan: [], wave: WAVES.filter(y => y < from).length, car: Math.max(2, Math.ceil((from + 4.7) / F)) * F, next: S.clock + .4, slip: 0, last: 0 }); S.boost = S.aid = 0; shaft.set.nooks.forEach(n => n.gone = 0); help(from); B.cape.visible = false; B.pan.visible = false; rabbi.scale.setScalar(1.1); show('climb'); say('Swipe to switch ropes'); stepShaft(0); }
    if (part === 'roof') { enter(roof); pet([-2.3, .06, -.1]); song('ballet'); show(); rabbi.position.set(0, 0, 0); hero.position.set(-1.35, 0, .35); hero.rotation.y = PI / 2; H.head.rotation.x = 0; S.come = S.cheer = 0; roof.set.pen.visible = roof.set.santa.visible = false; B.hat.rotation.z = -.42; B.pan.visible = false; loops.children.forEach(o => o.visible = false); S.tied = S.lap = 0; S.dizzy = 1.6; play([[1.6, () => {}, () => { fx('thud'); fx('bark'); burst(V(0, 1, .4), 20); }]], () => talk('bossCaught', () => { S.mode = 'tie'; show('', 'Tie'); act.classList.add('near'); say('Tap to wrap the rope'); })); }
    if (S.mode !== 'scene') snap();
  };
  const NEXT = { dreidels: 'latkes', latkes: 'escape', escape: 'shaft', shaft: 'roof' }; const pass = () => { goal.hidden = true; timers.length = 0; scenes = null; panel.hidden = true; bubbleOn = null; bubble.hidden = true; const { doors, arrow: n } = stage.set; doors.forEach((o, i) => o.position.x = (i ? 1 : -1) * .485); n.rotation.z = PI / 2 - .1; NEXT[S.part] ? wipe(() => go(NEXT[S.part])) : leave(true); }; skip.onclick = () => { if (!fade.classList.contains('on')) window.SKIP ? SKIP.ask(pass) : pass(); }; // the sad elf asks first, when he is there

  // ---- Touch, mouse and keys
  // Aiming a fallen dreidel. Press it, pull back and let go; or tap it first, then pull from anywhere. With a mouse, click it, move, and click again. Pushing towards him works too
  const place = e => { const q = root.getBoundingClientRect(); return [e.clientX - q.left, e.clientY - q.top]; }, seen = (o, y = .3) => { const p = V(o.x, y, o.z).project(cam); return [(p.x + 1) / 2 * root.clientWidth, (1 - p.y) / 2 * root.clientHeight]; };
  const pick = (x, y) => { let best = null, n = 62; for (const o of downs()) { const [a, b] = seen(o), q = Math.hypot(clamp(a, 30, root.clientWidth - 30) - x, b - y); if (q < n) { n = q; best = o; } } return best; };
  const ray = new T.Raycaster(), ground = new T.Plane(V(0, 1, 0), 0), spot = V(0, 0, 0);
  const pull = (x, y) => { const dx = x - aim.x, dy = y - aim.y, n = Math.hypot(dx, dy), full = Math.min(150, root.clientHeight * .24); if (n < 14) { aim.p = 0; return; } if (Math.abs(dy) > n * .3 || !aim.way) aim.way = dy >= 0 ? -1 : 1; aim.p = clamp((n - 10) / (full - 10), .05, 1); const [sx, sy] = seen(aim.o, 0), ux = dx / n * aim.way, uy = Math.min(-.12, dy / n * aim.way); ray.setFromCamera({ x: (sx + ux * 50) / root.clientWidth * 2 - 1, y: 1 - (sy + uy * 50) / root.clientHeight * 2 }, cam); if (ray.ray.intersectPlane(ground, spot)) aim.a = clamp(Math.atan2(spot.x - aim.o.x, aim.o.z - spot.z), -FAR, FAR); };
  const aimDown = e => { if (!kickable()) return false; const [x, y] = place(e); if (aim && aim.id != null) return true; const o = pick(x, y); if (aim && (!o || o === aim.o)) { aim.id = e.pointerId; if (e.pointerType === 'mouse') pull(x, y); else { aim.x = x; aim.y = y; aim.p = 0; } } else if (o) { aim = { o, id: e.pointerId, x, y, a: 0, p: 0, fresh: true, mouse: e.pointerType === 'mouse' }; joy = null; stick.hidden = true; fx('click'); } else return false; try { canvas.setPointerCapture(e.pointerId); } catch (_) {} return true; };
  const aimMove = e => { if (!aim || !(aim.id === e.pointerId || aim.id == null && aim.mouse && e.pointerType === 'mouse')) return; pull(...place(e)); };
  const aimUp = e => { if (!aim || aim.id !== e.pointerId) return; if (e.type !== 'pointerup') aim = null; else if (aim.p > 0) shoot(); else if (aim.fresh) { aim.fresh = false; aim.id = null; if (aim.mouse) [aim.x, aim.y] = seen(aim.o); } else aim = null; };
  canvas.addEventListener('pointermove', aimMove); canvas.addEventListener('pointerup', aimUp); canvas.addEventListener('pointercancel', aimUp);
  const down = e => { if (aimDown(e) || joy || S.mode === 'talk') return; joy = { id: e.pointerId, x: e.clientX, y: e.clientY, dx: 0, dy: 0, t: S.clock }; try { canvas.setPointerCapture(e.pointerId); } catch (_) {} if (S.part !== 'shaft' && S.mode === 'fight') { const r = root.getBoundingClientRect(); stick.hidden = false; stick.style.left = e.clientX - r.left + 'px'; stick.style.top = e.clientY - r.top + 'px'; stick.firstChild.style.transform = ''; } };
  const move = e => { if (!joy || e.pointerId !== joy.id) return; let dx = e.clientX - joy.x, dy = e.clientY - joy.y; if (S.part === 'shaft') { if (Math.abs(dx) > 30) { hop(Math.sign(dx)); joy.x = e.clientX; joy.swiped = true; } return; } const n = Math.hypot(dx, dy) || 1, k = Math.min(1, n / 46); joy.dx = dx / n * k; joy.dy = dy / n * k; stick.firstChild.style.transform = `translate(${joy.dx * 34}px,${joy.dy * 34}px)`; };
  const up = e => { if (!joy || e.pointerId !== joy.id) return; if (S.part === 'shaft' && !joy.swiped && e.type === 'pointerup') { const r = root.getBoundingClientRect(); const at = seen({ x: S.x, z: .3 }, S.y)[0]; hop(e.clientX - r.left < at ? -1 : 1); } joy = null; stick.hidden = true; };
  const press = () => { if (S.mode === 'tie') return tie(); if (S.mode !== 'fight') return; if (S.part === 'latkes') return grab(); if (S.part !== 'dreidels') return; if (aim) return shoot(); const o = kickable() && downs().sort((a, b) => Math.hypot(a.x - S.x, a.z - S.z) - Math.hypot(b.x - S.x, b.z - S.z))[0]; if (o) aim = { o, id: 'key', a: 0, p: .7 }; }; // keys: space picks the nearest one, the arrows aim, space again kicks
  canvas.addEventListener('pointerdown', down); canvas.addEventListener('pointermove', move); canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);
  act.addEventListener('pointerdown', e => { e.preventDefault(); press(); }); act.addEventListener('contextmenu', e => e.preventDefault());
  const onKey = e => { const on = e.type === 'keydown', k = e.key.toLowerCase(); if (on && !e.repeat && !goal.hidden && (k === ' ' || k === 'enter') && e.target !== skip) { e.preventDefault(); return hurry(); } const dir = { arrowleft: 'l', a: 'l', arrowright: 'r', d: 'r', arrowup: 'u', w: 'u', arrowdown: 'd', s: 'd' }[k]; if (dir) { if (on && !e.repeat && S.part === 'shaft') hop(dir === 'l' ? -1 : dir === 'r' ? 1 : 0); keys[dir] = on; e.preventDefault(); } if ((k === ' ' || k === 'enter') && !(e.target.closest && e.target.closest('button') && e.target !== act)) { if (S.mode === 'fight' || S.mode === 'tie') e.preventDefault(); if (on && !e.repeat) press(); } };
  const blur = () => { for (const k in keys) keys[k] = false; joy = aim = null; stick.hidden = true; };
  addEventListener('keydown', onKey); addEventListener('keyup', onKey); addEventListener('blur', blur);

  // ---- One frame
  const walk = d => {
    if (job) return runJob(d);
    let dx = (keys.r ? 1 : 0) - (keys.l ? 1 : 0), dz = (keys.d ? 1 : 0) - (keys.u ? 1 : 0); if (joy) { dx = joy.dx; dz = joy.dy; } const n = Math.hypot(dx, dz); if (n > 1) { dx /= n; dz /= n; }
    const free = S.stun <= 0 && !spin && !aim && S.mode === 'fight', sp = free ? 4.6 : 0; S.x = clamp(S.x + dx * sp * d, -2.4, 2.4); S.z = clamp(S.z + dz * sp * d, .6, 5); const going = free && n > .08; S.vx = free ? dx * sp : 0; S.vz = free ? dz * sp : 0; S.step = going ? (S.step || 0) + d * 13 : 0; if (going && S.clock > (S.hush || 0) && S.part === 'dreidels' && !hint.hidden && !S.moved) { S.moved = true; }
    hero.position.set(S.x, going ? Math.abs(Math.sin(S.step)) * .1 : 0, S.z); const face = going ? Math.atan2(dx, dz) : Math.atan2(S.bx - S.x, BZ - S.z); if (!spin) hero.rotation.y = turn(hero.rotation.y, face, d * 12);
    S.kick = Math.max(0, (S.kick || 0) - d); S.reach = Math.max(0, (S.reach || 0) - d); H.body.rotation.x = -S.kick * 1.4; H.arms.forEach((a, i) => { a.rotation.x = S.reach > 0 || spin ? -1.5 : going ? Math.sin(S.step + i * PI) * .8 : 0; a.rotation.z = (i ? 1 : -1) * (spin ? 1.3 : .5); });
  };
  const boss = d => {
    if (S.part === 'shaft') return; if (S.mode === 'fight' && S.dizzy <= 0) { const w = S.part === 'dreidels' ? 1 : .7; if (S.throwing <= 0 || S.part === 'latkes') S.sway = (S.sway || 0) + d * (.75 + S.hits * .22) * w; S.bx = lerp(S.bx, 1.9 * Math.sin(S.sway || 0), d * 5); rabbi.position.set(S.bx, Math.abs(Math.sin(S.clock * 6)) * .07, BZ); rabbi.rotation.y = turn(rabbi.rotation.y, Math.atan2(S.x - S.bx, S.z - BZ) * .7, d * 8); B.arms.forEach((a, i) => { const on = S.throwing > 0 && (S.part === 'dreidels' || !i); a.rotation.x = on ? S.part === 'latkes' ? lerp(.4, -2.6, ease(S.throwing, .3, .75)) : -1.7 + Math.sin(S.clock * 16 + i * PI) * .9 : lerp(a.rotation.x, S.part === 'latkes' && !i ? -.7 : 0, d * 8); a.rotation.z = (i ? 1 : -1) * (.5 + .1 * Math.sin(S.clock * 4)); }); }
    else if (S.dizzy > 0 && S.mode === 'fight') { rabbi.rotation.z = Math.sin(S.clock * 9) * .16; rabbi.position.set(S.bx, 0, BZ); } else if (S.mode === 'scene' && S.at === stage && S.part !== 'escape' && rabbi.position.z === BZ) rabbi.position.x = S.bx;
    if (S.dizzy > 0) { S.dizzy -= d; if (S.dizzy <= 0) rabbi.rotation.z = 0; } B.stars.visible = S.dizzy > 0; B.stars.rotation.y += d * 6; B.cape.rotation.x = .06 * Math.sin(S.clock * 3);
  };
  const heel = d => { const side = S.x < -1.2 ? 1.1 : -1.1, free = x => !downs().some(o => Math.hypot(o.x - x, o.z - S.z - .4) < 1.1), at = free(S.x + side) || Math.abs(S.x - side) > 2.3 || !free(S.x - side) ? side : -side, to = V(S.x + at, .06, Math.min(S.z + (free(S.x + at) ? .75 : 1.7), 5.7)), // the dog keeps off the fallen ones
      p = dog.position, go = to.clone().sub(p).setY(0), n = go.length(); if (n > .25) { p.addScaledVector(go, Math.min(1, d * 4)); dog.rotation.y = turn(dog.rotation.y, Math.atan2(go.x, go.z), d * 9); p.y = .06 + Math.abs(Math.sin(S.clock * 13)) * .13; } else { p.y = lerp(p.y, .06, d * 10); dog.rotation.y = turn(dog.rotation.y, PI - .3, d * 5); } };
  const marks = () => { // the aim arrow, the timing ring and the button
    const fight = S.mode === 'fight', show = fight && S.part === 'dreidels';
    // The first time one falls, a finger shows how: press it, pull back, let go
    const first = show && !S.knows && !aim && !job && downs()[0], wait = aim && aim.id == null && !aim.mouse, demo = first || wait && aim.o; S.lesson = first ? (S.lesson || 0) + S.tick : 0; finger.hidden = !demo; let look = aim || job;
    if (demo) { const k = (S.real / 2.1) % 1, y = ease(k, .22, .62), [a, b] = seen(demo), full = Math.min(150, root.clientHeight * .24), at = Math.atan2(S.bx - demo.x, demo.z - BZ); finger.style.transform = `translate(${a - Math.sin(at) * full * .7 * y}px,${b + full * .75 * y}px) scale(${k < .16 ? 1.5 - k * 3 : k > .78 ? 1 + (k - .78) * 2 : 1})`; finger.style.opacity = k > .78 ? 1 - (k - .78) / .22 : Math.min(1, k * 9); if (y > .05) look = { o: demo, a: at, p: y * .75 }; }
    arrow.visible = !!(look && look.p > 0); power.hidden = !(aim && aim.p > 0); if (arrow.visible) { const { o, a, p } = look, hit = job ? job.sure : onTarget(o, a, p), far = reachOf(p); arrow.position.set(o.x, .05, o.z); arrow.rotation.y = -a; arrow.children.forEach((c, i) => c.visible = i < 2 || .65 + i * .5 < Math.min(far, hit ? Math.hypot(o.x - S.bx, o.z - BZ) + .2 : 11)); arrowM.color.set(hit ? '#ffab00' : '#7a3fd0'); arrowM.opacity = .95; arrow.scale.x = (.9 + .6 * p) * (hit ? 1.1 + .1 * Math.sin(S.real * 12) : 1); if (aim) { const [x, y] = seen(o); power.style.transform = `translate(${clamp(x, 72, root.clientWidth - 72)}px,${y - 74}px)`; power.firstChild.style.width = p * 100 + '%'; power.classList.toggle('sure', hit); } }
    if (show && (S.moved || S.knows || first)) say();
    const q = fight && S.part === 'latkes' && !spin && incoming(); ring.visible = !!q; if (q) { const good = !!ripe(), r = .6 + Math.max(0, q.tta - wide() * .5) * 1.7; ring.position.set(S.x, .04, S.z); ring.scale.setScalar(r); ring.material.color.set(good ? '#ffd34d' : '#ffffff'); ring.material.opacity = clamp(1.3 - q.tta, .25, 1); act.classList.toggle('now', good); act.classList.toggle('near', !good); } else if (S.part === 'latkes' && fight) act.className = 'act';
    if (S.part === 'latkes' && fight && S.taught) say();
    here.visible = S.at === stage && fight; here.position.set(S.x, .025, S.z); here.material.opacity = .7;
  };
  const frameCam = (d, now) => {
    const wide = cam.aspect, k = now ? 1 : Math.min(1, d * 4), half = 2 * Math.atan(.27 / wide) * 180 / PI; let e, l;
    if (S.at === stage) { if (S.part === 'dreidels' && S.mode === 'scene' && S.hits === 0) { cam.fov = 50; e = eye; l = look; } else { const kicks = S.part === 'dreidels', f = kicks ? .15 : .55; /* wider and steadier here, so every fallen dreidel stays on screen */ cam.fov = kicks ? clamp(half * 1.17, 40, 70) : clamp(half, 38, 62); e = V(S.x * f, 5.4, 9.8 + (Math.max(S.z, 2) - 3) * .5); l = V(S.x * f * .73, .1, -1.1); if (S.part === 'escape') { e.set(0, 3.6, 5.5); l.set(0, 1.9, -5); } } }
    else if (S.at === shaft) { cam.fov = clamp(2 * Math.atan(.355 / wide) * 180 / PI, 46, 76); e = V(S.x * .15, S.y + .7, 7.4); l = V(S.x * .1, S.y + 2.75, 0); }
    else { S.wide = now ? 0 : lerp(S.wide || 0, S.tied === 6 ? 1 : 0, Math.min(1, d * 3)); /* room for the two who fetch him */ const x = .15 * (1 - S.wide), z = 7.6 + (wide < 1 ? 1.3 * S.wide : 0); cam.fov = clamp(2 * Math.atan(.38 / wide) * 180 / PI, 36, 62); e = V(x, 2.5, z); l = V(x, 1.05, 0); if (panel.hidden === false) l.y = wide > 1.2 ? -.15 : .45; }
    if (e !== eye) { eye.lerp(e, k); look.lerp(l, k); if (S.at === shaft && !now) { eye.y = lerp(eye.y, e.y, Math.min(1, d * 6)); } } cam.position.copy(eye); if (S.shake > 0) cam.position.add(V(R(.2, -.2) * S.shake, R(.2, -.2) * S.shake, 0)); cam.lookAt(look); cam.updateProjectionMatrix();
  };
  const snap = () => frameCam(0, true);
  const live = real => {
    S.tick = real; S.real = (S.real || 0) + real; if (aim && !(kickable() && aim.o.state === 'down')) aim = null; if (aim && aim.id === 'key') { aim.a = clamp(aim.a + ((keys.r ? 1 : 0) - (keys.l ? 1 : 0)) * real * 1.3, -FAR, FAR); aim.p = clamp(aim.p + ((keys.u ? 1 : 0) - (keys.d ? 1 : 0)) * real * .8, .05, 1); }
    let d = real * (aim ? .015 : S.lesson > 0 && S.lesson < 7 ? .25 : 1); // time all but stops while she aims
    S.clock += d; for (const k of ['safe', 'stun', 'throwing']) S[k] = Math.max(0, S[k] - d); S.shake = Math.max(0, S.shake - real); S.ouch = Math.max(0, S.ouch - real * 2); ouch.style.opacity = S.ouch * .8;
    if (S.mode !== 'talk') for (const q of [...timers]) { if (!timers.includes(q)) continue; q.t -= d; if (q.t <= 0) { timers.splice(timers.indexOf(q), 1); if (!shut) q.f(); } } if (shut) return;
    if (S.mode === 'scene' && scenes) { const q = scenes; if (q.i < 0 || q.t >= q.list[q.i][0]) { if (q.i >= 0) q.list[q.i][1](1, d); q.i++; q.t = 0; if (q.i >= q.list.length) { scenes = null; S.mode = 'wait'; q.then(); } else if (q.list[q.i][2]) q.list[q.i][2](); } else { q.t += d; q.list[q.i][1](Math.min(1, q.t / q.list[q.i][0]), d); } } if (shut) return;
    if (S.at === stage) { if (S.mode === 'fight') { walk(d); heel(d); } if (S.mode === 'lost') { H.body.rotation.x = lerp(H.body.rotation.x, -1.45, d * 6); H.body.position.y = lerp(H.body.position.y, .2, d * 6); } boss(d);
      if (spin) { spin.t += d; const o = spin.o, a = hero.rotation.y += d * 21; o.g.position.set(S.x + Math.sin(a) * .75, .95, S.z + Math.cos(a) * .75); if (spin.t > .7) { o.state = 'back'; spin = null; hero.rotation.y = PI; fx('whoosh'); } }
      if (S.mode !== 'lost' && S.mode !== 'talk') for (const o of [...toys]) o.kind === 'latke' ? stepLatke(o, d) : stepDreidel(o, d); marks(); }
    else if (S.at === shaft) { if (S.mode === 'fight') { stepShaft(d); for (const o of [...toys]) o.kind === 'drop' ? stepDrop(o, d) : stepHelp(o, d); } boss(d); }
    else { boss(d); guests(d); if (S.mode === 'tie') stepTie(d); if (S.tied > 0) B.arms.forEach((a, i) => { a.rotation.x = 0; a.rotation.z = (i ? 1 : -1) * .12; }); }
    for (let i = toys.length; i--;) if (toys[i].gone) { toys[i].g.removeFromParent(); toys.splice(i, 1); }
    for (const o of bits) if (o.visible) { const u = o.userData; u.life -= d; u.v.y -= d * 9; o.position.addScaledVector(u.v, d); o.rotation.x += d * 8; o.scale.setScalar(clamp(u.life * 1.7, .01, 1)); o.visible = u.life > 0; }
    for (const [r, f] of flakes) if (S.at === r) f(d, S.clock); hero.visible = !(S.safe > 0 && !(S.boost > 0) && S.mode === 'fight' && !spin && !aim && !job && S.hearts < S.max && Math.sin(S.clock * 38) > .35); dog.userData.tail.rotation.z = Math.sin(S.clock * 12) * .6; frameCam(real);
    if (bubbleOn) { bubbleOn.t -= real; if (bubbleOn.t <= 0) { bubbleOn = null; bubble.hidden = true; } else { const p = B.hat.getWorldPosition(V(0, 0, 0)).add(V(0, .55, 0)).project(cam), w = root.clientWidth, x = (p.x + 1) / 2 * w, y = (1 - p.y) / 2 * root.clientHeight, bw = bubble.offsetWidth, left = clamp(x - bw / 2, 16, w - bw - 16); bubble.style.left = left + 'px'; bubble.style.top = Math.max(70, y - bubble.offsetHeight - 14) + 'px'; bubble.style.setProperty('--x', clamp(x - left, 28, bw - 28) + 'px'); } }
  };
  const draw = () => renderer.render(S.at.scene, cam); let sharp = Math.min(devicePixelRatio || 1, 2), last = 0, raf = 0, slow = 0;
  const size = () => { const w = root.clientWidth || 1, h = root.clientHeight || 1; renderer.setPixelRatio(M.density ? M.density(w, h, sharp) : sharp); renderer.setSize(w, h, false); cam.aspect = w / h; snap(); };
  const loop = now => { raf = requestAnimationFrame(loop); if (window.SKIP && SKIP.on) { last = now; return; } const gap = (now - last) / 1000 || .016, d = Math.min(.05, gap); last = now; if (gap < .2) { slow = slow * .97 + gap * .03; if (slow > .027 && sharp > 1) { sharp = Math.max(1, sharp - .4); slow = 0; size(); } } live(d); if (!shut) draw(); };
  const leave = won => { if (shut) return; shut = true; cancelAnimationFrame(raf); timers.length = 0; removeEventListener('resize', size); removeEventListener('keydown', onKey); removeEventListener('keyup', onKey); removeEventListener('blur', blur); for (const r of [stage, shaft, roof]) r.scene.traverse(o => { if (o.geometry) o.geometry.dispose(); for (const m of [].concat(o.material || [])) m.dispose(); }); renderer.dispose(); renderer.forceContextLoss(); root.remove(); if (was) song(was); done(won); };
  addEventListener('resize', size); for (const e of [stick, bubble, panel, hint, ring, arrow]) e.visible !== undefined ? e.visible = false : e.hidden = true; bars(); size(); go(from); size();
  const step = (s = 1 / 60) => { for (let t = s; t > 1e-6 && !shut; t -= 1 / 60) live(Math.min(t, 1 / 60)); }; if (!self.HOLD) raf = requestAnimationFrame(loop);
  return { step, draw: () => shut || draw(), state: S, toys, nooks: shaft.set.nooks, go, incoming, hop, press, seen, ripe, get aim() { return aim; }, get job() { return job; }, get over() { return shut; } };
}
window.BOSS = { open };
})();
