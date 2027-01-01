/* Story: a phone call. S.call(g, who, lines) shows who's calling, with Answer and Ignore, and gives back true if it was answered.
   lines: [file in voice/, what's said in Japanese, the slot with the English, seconds if it can't be heard]. The voice is VOICEVOX:\u767d\u4e0a\u864e\u592a\u90ce,
   made to sound like a phone, and has to be credited: see Music. */
(() => {
  const S = PokemonStory, M = PokemonMinis, { make, button, art, nameOf } = M;
  const CSS = `.call { position: absolute; inset: 0; z-index: 3; display: grid; grid-template-rows: auto 1fr auto auto; justify-items: center; gap: .6rem; padding: 1.1rem 1rem calc(1.3rem + env(safe-area-inset-bottom)); background: linear-gradient(#2a3350, #10142a); color: #fff; text-align: center; animation: call-in .25s ease-out; } @keyframes call-in { from { transform: translateY(100%); } }
.call h2 { margin: 0; color: #fff; font-size: 1.9rem; line-height: 1.15; } .call h2 small, .call .state small { display: block; font-size: 1.05rem; opacity: .85; } .call .state { margin: .2rem 0 0; font-size: 1.05rem; }
.call .face { align-self: center; display: grid; place-items: center; width: min(62vw, 34vh, 260px); aspect-ratio: 1; border-radius: 50%; background: #f2dfae; box-shadow: 0 0 0 6px rgb(255 255 255 / .25); } .call .face img { width: 88%; height: 88%; object-fit: contain; }
.call.rings .face { animation: call-ring 1.6s infinite; } @keyframes call-ring { 0%, 62%, 100% { transform: none; } 6%, 18%, 30%, 42%, 54% { transform: translateX(-4px) rotate(-2deg); } 12%, 24%, 36%, 48% { transform: translateX(4px) rotate(2deg); } }
.call .said { min-height: 5.6rem; max-width: 34rem; margin: 0; font-size: clamp(1.4rem, 6.4vw, 2rem); line-height: 1.2; text-wrap: balance; } .call .said small { display: block; margin-bottom: .3rem; font-size: 1.05rem; color: #ffe08a; }
.call .call-keys { display: flex; gap: 3.4rem; } .call .call-keys button { width: 92px; height: 92px; padding: 0; border: 4px solid #fff; border-radius: 50%; color: #fff; font: inherit; font-size: 1.15rem; cursor: pointer; } .call .no { background: #d8402f; } .call .yes { background: #2f9a55; }
.story-layer:has(.call) > :not(.call), .story-hud:has(+ .story-layer .call) { visibility: hidden; }
@media (max-height: 600px) { .call { gap: .4rem; padding-top: .8rem; } .call .said { min-height: 4.4rem; } .call .face { width: 30vh; } .call .call-keys button { width: 80px; height: 80px; } }
@media (max-height: 460px) { .call { grid-template: "name face" auto "said face" minmax(0, 1fr) "keys face" auto / 1fr 1fr; gap: .3rem 1rem; padding: .8rem 1.5rem; } .call > header { grid-area: name; } .call .face { grid-area: face; width: 52vh; } .call .said { grid-area: said; align-self: center; min-height: 0; font-size: 1.5rem; } .call .call-keys { grid-area: keys; } .call .call-keys button { width: 78px; height: 78px; } }`;
  const muted = () => { try { return localStorage.getItem('pokemon-song') === 'off'; } catch { return false; } }, clips = {};
  const clip = name => clips[name] ||= fetch(`voice/${name}.mp3?v=1`).then(r => { if (!r.ok) throw r; return r.arrayBuffer(); }).then(b => PokemonSound.wake().decodeAudioData(b)).catch(() => { delete clips[name]; });
  const both = (tag, className, ja, en) => make(tag, { className }, make('span', { lang: 'ja', textContent: ja }), make('small', { textContent: en }));
  S.call = (g, who, lines) => new Promise(done => {
    if (!document.getElementById('call-css')) document.head.append(make('style', { id: 'call-css', textContent: CSS }));
    lines.forEach(([name]) => clip(name));
    const face = make('div', { className: 'face' }, art(who)), said = make('p', { className: 'said' }), state = both('p', 'state', '\u7740\u4fe1\u4e2d', 'Calling you'), keys = make('div', { className: 'call-keys' }); let node = null, loud = null, over = false, buzz = 0;
    const box = make('div', { className: 'call rings' }, make('header', {}, both('h2', '', S.nameJa(who), nameOf(who)), state), face, said, keys), leave = g.leave;
    const end = answered => { if (over) return; over = true; clearInterval(buzz); navigator.vibrate?.(0); try { node?.stop(); } catch { /* it was over */ } g.leave = leave; if (!box.isConnected) return; box.remove(); M.sound('clunk'); done(answered); };
    g.leave = () => { end(false); leave?.(); };
    const ring = () => { M.sound('buzz'); navigator.vibrate?.(900); }; ring(); buzz = setInterval(ring, 1600);
    // The face jumps with how loud the voice is.
    const jump = () => { if (over) return; if (loud) { const d = new Uint8Array(loud.fftSize); loud.getByteTimeDomainData(d); const v = Math.min(1, d.reduce((a, n) => Math.max(a, Math.abs(n - 128)), 0) / 90); face.style.transform = `scale(${1 + v * .22}) rotate(${(Math.random() - .5) * v * 9}deg)`; } requestAnimationFrame(jump); };
    async function talk() {
      clearInterval(buzz); navigator.vibrate?.(0); M.sound('tick'); box.classList.remove('rings'); state.replaceWith(both('p', 'state', '\u901a\u8a71\u4e2d', 'On the phone')); keys.replaceChildren(button('Hang up', 'no', () => end(true))); keys.firstChild.focus({ preventScroll: true }); jump();
      for (const [name, ja, key, long] of lines) {
        const b = muted() ? null : await Promise.race([clip(name), new Promise(r => setTimeout(r, 900))]); if (over) return;
        said.replaceChildren(make('small', { lang: 'ja', textContent: ja }), g.words(key, ''));
        if (b) try { const x = PokemonSound.wake(), v = x.createGain(); node = x.createBufferSource(); loud = x.createAnalyser(); loud.fftSize = 512; node.buffer = b; node.connect(loud).connect(v).connect(x.destination); node.start(); } catch { /* no sound */ }
        await new Promise(r => setTimeout(r, (b?.duration || long) * 1000 + 250)); if (over) return;
      }
      end(true);
    }
    keys.append(button('Ignore', 'no', () => end(false)), button('Answer', 'yes', talk)); g.layer.append(box);
  });
})();
