/* Story, the opening: the man at the top of the tower. He never looks where he's throwing. David wrote his lines and directed him.
   S.openingBoss(tools, g) gives back his shots for pokemon-story-opening.js. tools: what's shared with the other flat shots. */
(() => {
  const S = PokemonStory, M = PokemonMinis, { hold, hash } = PokemonWorld, { sin, cos, PI } = Math, PET = 58;
  // What he says is in WORDS in pokemon-story.js. His voice is Japanese and these are its subtitles.
  S.lines({ 'opening.boss1': 'The man in the tower, looking down at everyone', 'opening.boss2': 'The man in the tower, about their money', 'opening.boss3': 'The man in the tower, wanting more', 'opening.boss4': 'The man in the tower, before the volcano', 'opening.boss5': 'The man in the tower, throwing the last one' });

  S.openingBoss = ({ wash, look, mento, foam, glass, view, noise, fizz, howl, rush, ease, part, lerp, arc }, g) => {
    const INK = '#07080f', COAT = '#141625', FOLD = '#232741', RIM = '#8fb4e0', EMBER = '#ff8a3c';
    const beam = (k, x0, x1, y0 = -700, y1 = 640) => { wash(k, x0, x1, y0, y1, '#0b0c16', '#1d1a2c', '#2c2438'); for (let i = 0; i < 16; i++) k.poly('rgba(255,180,110,.055)', [x0, y0 + 120 + i * 92], [x1, y0 - 60 + i * 92], [x1, y0 - 22 + i * 92], [x0, y0 + 158 + i * 92]); };
    // Smoke going up from x, y, blown to the side by wind.
    function smoke(k, x, y, t, s = 1, wind = 0, loud = 1) { const { c } = k; c.lineCap = 'round'; for (let j = 0; j < 2; j++) { for (let i = 0; i < 15; i++) { const q = i / 15, p = (i + 1) / 15, X = v => x + (sin(v * 7 - t * 2.1 + j * 1.9) * 15 * v + wind * v * v * 190 + j * 5 * v) * s, Y = v => y - v * 165 * s * (1 - Math.abs(wind) * .55); c.strokeStyle = `rgba(206,212,230,${.42 * loud * (1 - q) * (j ? .6 : 1)})`; c.lineWidth = (2 + q * 13) * s; c.beginPath(); c.moveTo(X(q), Y(q)); c.lineTo(X(p), Y(p)); c.stroke(); } } }
    const ember = (k, x, y, r, t) => { const a = .75 + sin(t * 2.3) * .25; k.glow(x, y, r * 7, '255,130,50', .5 * a); k.oval(EMBER, x, y, r, r); k.oval('#ffe0a0', x, y, r * .5, r * .5); };
    // Links from a to b, sagging by sag.
    function chain(k, a, b, sag, s = 1) { const n = Math.max(3, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / (9 * s))), { c } = k, at = q => [lerp(a[0], b[0], q), lerp(a[1], b[1], q) + sin(q * PI) * sag]; for (let i = 0; i <= n; i++) { const [x, y] = at(i / n), [X, Y] = at(Math.min(1, (i + .5) / n)); c.save(); c.translate(x, y); c.rotate(Math.atan2(Y - y, X - x)); c.lineWidth = 3.4 * s; c.strokeStyle = '#0a0b12'; c.beginPath(); c.ellipse(0, 0, 7 * s, (i % 2 ? 1.6 : 4.4) * s, 0, 0, 7); c.stroke(); c.lineWidth = 2 * s; c.strokeStyle = '#aab4c8'; c.stroke(); c.restore(); } }

    /* ---------- him ---------- */
    // Standing on x, y, s high, looking right with the coat over his shoulders. wind: 0-1. arm: where his hand is, from the same place. coal: smoking.
    function man(k, x, y, s, t, { flip = false, wind = 0, arm = null, coal = true, holds = null, lit = RIM, jolt = 0 } = {}) {
      const { c } = k, f = sin(t * 1.3) * 2 + wind * (26 + sin(t * 9) * 9), e = wind * (15 + sin(t * 11 + 1) * 8); c.save(); c.translate(x, y); c.scale((flip ? -1 : 1) * s / 200, s / 200);
      k.oval('rgba(0,0,0,.45)', 0, 1, 48, 5); for (const [a, b] of [[-19, -15], [4, 9]]) { k.poly(INK, [a, -98], [a + 17, -98], [b + 9, -4], [b - 3, -4]); k.poly(INK, [b - 4, -7], [b + 10, -7], [b + 21, 0], [b - 5, 0]); }
      if (arm) { k.line(INK, 15, [30, -142], [lerp(30, arm[0], .5) + 4, lerp(-142, arm[1], .5) + 13], arm); k.line(FOLD, 3, [32, -147], [lerp(30, arm[0], .5) + 6, lerp(-142, arm[1], .5) + 6]); k.oval('#9a8c86', arm[0] + 3, arm[1], 7, 6); if (holds) mento(k, arm[0] + 10, arm[1] - 7, 5.5); }
      // The coat, hanging from the shoulders with nothing in the sleeves.
      k.fill(COAT, () => { c.moveTo(-13, -163); c.bezierCurveTo(-32, -160, -47, -156, -50, -143); c.bezierCurveTo(-55 - f * .3, -110, -50 - f, -78, -57 - f * 1.5, -42 - e); c.lineTo(-34 - f, -35 - e * .6); c.lineTo(-14 - f * .5, -41); c.lineTo(12, -34 - e * .2); c.bezierCurveTo(30, -38, 42, -40, 50 - f * .6, -46); c.bezierCurveTo(47 - f * .3, -84, 53, -116, 48, -143); c.bezierCurveTo(45, -156, 30, -160, 13, -163); });
      k.fill(FOLD, () => { c.moveTo(-35, -150); c.bezierCurveTo(-41, -110, -38 - f * .7, -74, -46 - f * 1.2, -40 - e); c.lineTo(-34 - f, -36 - e * .6); c.bezierCurveTo(-31 - f * .5, -80, -33, -116, -28, -152); }); k.line(FOLD, 2.6, [-4, -146], [-7 - f * .2, -96], [-13 - f * .5, -44]); k.line(FOLD, 2.6, [22, -146], [20, -96], [17, -38]);
      // Collar up, slicked hair, and only the edge of his face.
      k.poly(INK, [-8, -174], [9, -174], [9, -155], [-8, -155]); k.fill(INK, () => { c.moveTo(-13, -190); c.bezierCurveTo(-12, -203, 11, -206, 14, -192); c.lineTo(15, -186); c.lineTo(20.5, -179); c.lineTo(15.5, -176.5); c.lineTo(16, -171); c.bezierCurveTo(15, -164, 8, -163, 3, -165); c.bezierCurveTo(-8, -168, -14, -178, -13, -190); });
      k.fill('#0b0c16', () => { c.moveTo(15, -192); c.bezierCurveTo(13, -210, -8, -211, -15, -199); c.lineTo(-27 - wind * 6, -198 - e * .2); c.lineTo(-18, -192); c.lineTo(-27 - wind * 5, -186); c.lineTo(-15, -183); c.lineTo(-21, -175); c.lineTo(-7, -179); c.lineTo(-3, -191); }); k.line(FOLD, 1.8, [10, -201], [-6, -204], [-19, -197]); k.line(FOLD, 1.6, [7, -197], [-6, -199], [-17, -191]);
      k.poly(COAT, [-19, -176], [-5, -160], [-3, -148], [-28, -156]); k.poly(COAT, [15, -170], [6, -158], [6, -148], [27, -156]); k.line(FOLD, 2, [-18, -174], [-5, -159]);
      // Light from the window along his front.
      c.globalAlpha = .9; k.line(lit, 2, [14.5, -191], [15.5, -186], [20.5, -179.5]); k.line(lit, 1.8, [15, -169], [26, -157], [44, -150], [49, -138]); c.strokeStyle = lit; c.lineWidth = 1.8; c.beginPath(); c.moveTo(49, -138); c.bezierCurveTo(52, -116, 47 - f * .3, -84, 49.5 - f * .6, -48); c.stroke(); k.line(lit, 1.5, [20, -97], [18, -52]); k.line(lit, 1.5, [21, -36], [18, -6]); c.globalAlpha = 1;
      // His glasses catch it too.
      k.line('#dce8ff', 2.4, [9, -185], [15.5, -184]); if (coal) { k.line('#e8e4dc', 2.6, [15, -174], [27, -172]); ember(k, 28, -172, 2, t); smoke(k, 28, -174, t, .36, wind ? -1.4 : .1); }
      c.restore();
    }
    // The one on the leash. It sits low and stays as far away as the chain lets it. pull: 0-1, a tug.
    function pet(k, x, y, s, to, pull) {
      const who = g.ready({ id: PET }); k.mon(who, x + pull * 9, y, s, { tall: .9 - pull * .05, wide: 1.03, turn: .05 - pull * .13, flip: true });
      const nx = x + s * .1 + pull * 9, ny = y - s * .44, { c } = k; chain(k, to, [nx, ny], 9 * (1 - pull), .95);
      c.save(); c.translate(nx - 2, ny); c.rotate(-.24 - pull * .1); k.round('#0a0b12', -s * .15, -7, s * .3, 15, 7); k.round('#3a2a30', -s * .15 + 2, -5, s * .3 - 4, 11, 5); for (let i = 0; i < 4; i++) k.poly('#c8d0e0', [-s * .12 + i * s * .075, -5], [-s * .09 + i * s * .075, -14], [-s * .06 + i * s * .075, -5]); c.restore();
    }

    // His face, close, with the eyes kept behind the glasses. smile: 0-1, from one corner to all teeth. gleam: 0-1 on the glasses.
    function face(k, t, { smile = 0, gleam = 0, wind = 0, coal = true } = {}) {
      const { c } = k, skin = '#a3949a', shade = '#75697a', deep = '#4e465a', hair = '#10121e', path = (color, f) => k.fill(color, f), b = wind * sin(t * 13) * 7;
      // Shoulders, the raised collar, shirt and tie.
      path(INK, () => { c.moveTo(-330, 900); c.bezierCurveTo(-330, 260, -260, 196, -96, 150); c.lineTo(96, 150); c.bezierCurveTo(260, 196, 330, 260, 330, 900); }); k.poly('#dcdad6', [-52, 108], [0, 212], [52, 108], [40, 84], [-40, 84]); k.poly('#b8b6ba', [-52, 108], [-22, 170], [-8, 150], [-34, 96]); k.poly('#6a1822', [-15, 164], [15, 164], [34, 900], [-34, 900]); k.poly('#8c2430', [-16, 150], [16, 150], [11, 182], [-11, 182]);
      for (const q of [-1, 1]) { k.poly(COAT, [q * 84, 18 + b * .4], [q * 122, 46 + b], [q * 176, 190], [q * 60, 330], [q * 20, 250], [q * 52, 130]); k.line(q > 0 ? RIM : FOLD, 3.5, [q * 86, 20 + b * .4], [q * 122, 46 + b], [q * 176, 188]); k.line(FOLD, 4, [q * 84, 40], [q * 66, 140], [q * 36, 244]); }
      // The jaw.
      const jaw = e => { c.moveTo(-80 - e, -80); c.lineTo(-82 - e, 8); c.bezierCurveTo(-80 - e, 44, -66 - e, 66, -34, 104 + e); c.bezierCurveTo(-20, 120 + e, 20, 120 + e, 34, 104 + e); c.bezierCurveTo(66 + e, 66, 80 + e, 44, 82 + e, 8); c.lineTo(80 + e, -80); }; path('#06070c', () => jaw(4)); path(skin, () => jaw(0));
      c.save(); c.beginPath(); jaw(0); c.clip(); k.poly(shade, [-90, -40], [-52, 26], [-46, 66], [-24, 120], [-90, 120]); k.poly('#c4b6b8', [90, -40], [72, 20], [62, 62], [40, 96], [90, 120]); k.poly(shade, [-16, 92], [16, 92], [10, 99], [-10, 99]); k.poly(shade, [-12, 10], [4, 30], [15, 24], [4, 4]); k.line(deep, 3, [-9, 27], [3, 31], [14, 25]); k.line(shade, 4, [-50, 26], [-44, 44]); k.line(shade, 4, [54, 26], [47, 46]);
      if (coal) k.glow(54, 62, 90, '255,130,60', .3 + sin(t * 2.3) * .08); c.restore();
      // The mouth. One side goes up before the other.
      const w = 25 + smile * 25, L = smile * smile * 20, R = smile * 27, y = 60, teeth = part(smile, .42, .7), gape = teeth * (6 + smile * 17), lips = () => { c.moveTo(-w, y - L); c.quadraticCurveTo(0, y + 8 - L * .2, w, y - R); c.quadraticCurveTo(6, y + 9 + gape * 2, -w, y - L); };
      if (teeth > .02) { path('#f2eedd', lips); c.save(); c.beginPath(); lips(); c.clip(); for (let i = -6; i <= 6; i++) k.line('#aaa094', 1.8, [i * 9 + 4, y - 40], [i * 8.4 + 4, y + 50]); k.line('#aaa094', 1.6, [-w, y - L + gape * .45], [0, y + 8 + gape * .5], [w, y - R + gape * .45]); c.restore(); } c.strokeStyle = '#221a26'; c.lineWidth = 4.5; c.lineCap = 'round'; c.beginPath(); if (teeth > .02) lips(); else { c.moveTo(-w, y - L); c.quadraticCurveTo(0, y + 8 - L * .2, w, y - R); } c.stroke(); k.line(deep, 3.5, [-w - 7, y - L - 8], [-w - 3, y - L + 4]); k.line(deep, 3.5, [w + 8, y - R - 9], [w + 3, y - R + 4]);
      if (coal) { const X = w * .55, Y = y - R * .5 + gape * .6, a = [X + 58, Y + 12 - smile * 8]; k.line('#0a0b12', 13, [X, Y], a); k.line('#eceae4', 9, [X, Y], a); k.line('#c89058', 9, [X, Y], [X + 17, Y + 3.5 - smile * 2.3]); ember(k, a[0] + 3, a[1], 6.5, t); smoke(k, a[0] + 3, a[1] - 5, t, 1.25, wind * -1.5); }
      // Everything over the nose is in the dark, except the glasses.
      const grad = c.createLinearGradient(0, -60, 0, 26); grad.addColorStop(0, '#07080f'); grad.addColorStop(.55, 'rgba(7,8,15,.94)'); grad.addColorStop(1, 'rgba(7,8,15,0)'); c.save(); c.beginPath(); jaw(5); c.clip(); c.fillStyle = grad; c.fillRect(-100, -120, 200, 148); c.restore();
      for (const q of [-1, 1]) { const lens = () => { c.moveTo(q * 13, -32); c.lineTo(q * 70, -38); c.lineTo(q * 66, -6); c.quadraticCurveTo(q * 40, 4, q * 18, -7); c.closePath(); }; path('#0d101c', lens); c.save(); c.beginPath(); lens(); c.clip(); k.poly('rgba(150,190,240,.28)', [q * 40 - 20, -50], [q * 40 - 4, -50], [q * 40 - 24, 10], [q * 40 - 40, 10]); if (gleam > 0) { c.globalAlpha = gleam; k.box('#f4f8ff', -90, -50, 180, 70); c.globalAlpha = 1; } c.restore(); c.strokeStyle = '#59627e'; c.lineWidth = 3; c.beginPath(); lens(); c.stroke(); k.line('#59627e', 3, [q * 70, -34], [q * 84, -30]); } k.line('#59627e', 3.5, [-13, -28], [0, -32], [13, -28]); if (gleam > .1) { k.glow(-42, -20, 95, '220,235,255', .55 * gleam); k.glow(42, -20, 95, '220,235,255', .55 * gleam); }
      // Slicked back, with two strands that won't stay.
      path(hair, () => { c.moveTo(-87, 2); c.bezierCurveTo(-108, -70, -98, -150, -34, -174); c.bezierCurveTo(30, -192, 104, -160, 99, -76); c.lineTo(88, 2); c.lineTo(80, -48); c.bezierCurveTo(70, -86, 40, -104, 14, -108); c.lineTo(0, -88); c.lineTo(-14, -108); c.bezierCurveTo(-44, -102, -70, -86, -80, -48); }); for (let i = 0; i < 6; i++) { c.strokeStyle = i > 3 ? '#3c4664' : '#232842'; c.lineWidth = 3; c.beginPath(); c.moveTo(-58 + i * 23, -98 + Math.abs(i - 2.5) * 6); c.quadraticCurveTo(-64 + i * 26, -140, -50 + i * 21, -166 + Math.abs(i - 2.3) * 5); c.stroke(); }
      for (const [x0, x1, n] of [[-6, -34, 0], [8, 26, 1]]) { c.strokeStyle = hair; c.lineWidth = 6 - n * 1.5; c.beginPath(); c.moveTo(x0, -112); c.bezierCurveTo(x0 + b, -84, x1 + b * 2 - wind * 30, -74, x1 + b * 3 - wind * 46, -44 + n * 10 - wind * 20); c.stroke(); } k.line(RIM, 2.5, [99, -76], [96, -112], [76, -146]);
    }
    const close = (k, t, o, { y = 26, near = 1, x = 8 } = {}) => { const W = g.W; k.box('#0d0e18', 0, 0, W, 600); look(k, W, x, y, hold(W / 290, .95, 1.85) * near, sin(t * 1.25 + 1) * .025, () => { beam(k, -1400, 1400, -900, 900); k.glow(190, -60, 380, '110,150,210', .22); if (o.wind) for (let i = 0; i < 10; i++) { const q = (t * 1.9 + hash(i, 1)) % 1; k.line(`rgba(220,232,250,${.4 * (1 - q)})`, 3, [500 - q * 1000, -190 + hash(i, 2) * 480], [580 - q * 1000, -196 + hash(i, 2) * 480]); } face(k, t, o); }); k.vignette('3,3,10', .6); };

    /* ---------- at the window ---------- */
    function office(k, t, near) {
      const W = g.W, roll = sin(t * 1.25) * .04; const slim = W < 400; look(k, W, slim ? lerp(-52, -34, near) : lerp(-30, -10, near), lerp(slim ? 300 : 330, slim ? 300 : 322, near), hold(W / 480, .72, .86) * (1 + near * .1), roll, () => {
        view(k, -900, 900, 440, t); wash(k, -900, 900, -500, 480, 'rgba(10,14,34,.5)', 'rgba(10,14,34,0)'); for (let x = -780; x <= 800; x += 195) k.box(INK, x - 77, -400, 12, 900); k.box(INK, -900, 96, 1800, 9); k.box(INK, -900, 478, 1800, 16);
        // A polished floor with the window in it.
        wash(k, -900, 900, 492, 900, '#3a4c6c', '#11131f'); for (let x = -780; x <= 800; x += 195) k.poly('rgba(7,8,15,.55)', [x - 77, 494], [x - 65, 494], [x - 65 + (x - 70) * .5, 900], [x - 77 + (x - 70) * .5, 900]); k.c.save(); k.c.globalAlpha = .28; k.c.translate(0, 1128); k.c.scale(1, -1); k.poly(INK, [-60, 560], [60, 560], [88, 240], [-92, 240]); k.c.restore();
        const tug = Math.max(0, sin(part(t, 2, 2.7) * PI)), held = [lerp(-62, -50, tug), 432]; pet(k, -146, 568, 118, held, tug); man(k, 10, 564, 380, t); k.oval('#9a8c86', held[0], held[1], 11, 9); chain(k, [held[0], held[1] + 3], [held[0] + 9, held[1] + 34], 0, .8);
        const a = -roll * 2; k.line(INK, 4, [210, -400], [210 + sin(a) * 460, 90]); k.poly(INK, [184 + sin(a) * 460, 118], [236 + sin(a) * 460, 118], [222 + sin(a) * 460, 88], [198 + sin(a) * 460, 88]);
      }); k.vignette('3,3,10', .55);
    }
    // Their money, coming up from the street to him.
    function bills(k, t) {
      const W = g.W, { c } = k, wide = Math.max(W, 420);
      const all = Array.from({ length: 46 }, (_, i) => [i, (t * .42 + hash(i, 1)) % 1]).filter(([i, q]) => t * .42 + hash(i, 1) - q > .2 || q < t * .42).sort((a, b) => a[1] - b[1]);
      for (const [i, q] of all) { const near = q ** 2.2, a = hash(i, 2) * 6.283, far = 26 + near * wide * .85, s = .12 + near * 1.9; c.save(); c.globalAlpha = Math.min(1, q * 6); c.translate(W / 2 + cos(a) * far + sin(t * 3 + i) * 12 * s, 250 + sin(a) * far * 1.1 - q * 30); c.rotate(hash(i, 3) * 6 + t * (hash(i, 4) - .5) * 3); c.scale(s, s * (.35 + .65 * Math.abs(cos(t * 3.4 + i * 2)))); k.box('#14142a', -31, -17, 62, 34); k.box('#e6dcc0', -28, -14, 56, 28); k.box('#b8a47c', -24, -10, 48, 20); k.oval('#e6dcc0', -8, 0, 8, 9); k.text('\u5186', 13, 0, 15, '#5a4a34', ''); c.restore(); }
    }
    // What he sees: everyone having a good time, and a little of himself in the glass.
    // His face gets drawn whole and kept, so that it's see-through all at once.
    const held = document.createElement('canvas'), mirror = smile => (k, t) => { const W = g.W, { c } = k; c.clearRect(-5, -5, W + 10, 610); look(k, W, W < 480 ? -34 : -W * .22, -30, hold(W / 400, .78, 1.15), 0, () => face(k, t, { smile })); held.width = c.canvas.width; held.height = c.canvas.height; held.getContext('2d').drawImage(c.canvas, 0, 0); c.clearRect(-5, -5, W + 10, 610); };
    const pane = (k, t, money) => { const W = g.W, { c } = k; k.box('rgba(16,24,50,.3)', -5, -5, W + 10, 612); if (money) bills(k, t); c.save(); c.globalAlpha = .34; c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(held, 0, 0); c.restore(); k.poly('rgba(255,255,255,.1)', [W * .1, -5], [W * .3, -5], [W * .02, 610], [-W * .2, 610]); k.box(INK, W * .8, -5, 11, 612); k.box(INK, -5, 556, W + 10, 50); k.vignette('3,3,10', .6); };

    /* ---------- the flick ---------- */
    // His thumb, close. hard: how hard, 0-1. It goes off at SNAP.
    const SNAP = .42;
    function flick(k, t, hard) {
      const W = g.W, q = part(t, SNAP, SNAP + .09), after = Math.max(0, t - SNAP), { c } = k, kick = after > 0 ? Math.max(0, 1 - after * 5) * (8 + hard * 16) : 0, pull = part(t, .1, SNAP) * (1 - q); k.box('#0d0e18', 0, 0, W, 600);
      look(k, W, 6 - kick, -26 + kick * .5, hold(W / 330, .84, 1.5) * (1 + part(t, 0, SNAP) * .08), -.06, () => {
        beam(k, -1400, 1400, -900, 900); if (after > 0) for (let i = 0; i < 26; i++) { const a = -2.9 + hash(i, 1) * 5.7, r = 130 + hash(i, 2) * 90 + after * 500; c.globalAlpha = Math.max(0, .75 - after * 1.5); k.poly(hard ? '#ffd9a0' : '#c8d8f4', [40 + cos(a) * r, -90 + sin(a) * r], [40 + cos(a + .018) * (r + 320), -90 + sin(a + .018) * (r + 320)], [40 + cos(a - .018) * (r + 320), -90 + sin(a - .018) * (r + 320)]); } c.globalAlpha = 1;
        const skin = '#b0a19c', lite = '#cfc0b8', d = '#0a0912', low = '#84777a'; k.poly(d, [-700, -66], [-116, -58], [-116, 82], [-700, 150]); k.poly(COAT, [-700, -60], [-120, -52], [-120, 76], [-700, 144]); k.poly(FOLD, [-700, -60], [-120, -52], [-120, -26], [-700, -28]); k.round(d, -130, -57, 42, 134, 9); k.round('#e6e4e0', -126, -53, 34, 126, 7); k.round('#d8a838', -116, 34, 15, 15, 4);
        k.round(d, -98, -54, 130, 126, 40); k.round(skin, -93, -49, 120, 116, 36); k.round(low, -93, 18, 110, 49, 26);
        for (const [x, y, w] of [[-22, 42, 62], [-14, 16, 78], [-8, -14, 90], [-8, -48, 92]]) { k.round(d, x, y, w, 38, 19); k.round(skin, x + 4.5, y + 4.5, w - 9, 29, 15); k.round(lite, x + 14, y + 6, w - 32, 8, 4); }
        const tip = [lerp(50 - pull * 7, 2, q), lerp(-62 + pull * 5, -134, q)], knee = [lerp(-14, -34, q), lerp(-72, -84, q)]; for (const [col, w] of [[d, 41], [skin, 32]]) k.line(col, w, [-66, -24], knee, tip); k.line(lite, 7, [knee[0] - 6, knee[1] - 9], [tip[0] - 10, tip[1] - 10]); k.oval('#e6dad0', tip[0] + 3, tip[1] - 7, 11, 7);
        if (!q) mento(k, tip[0] + 9, tip[1] - 28, 21, -.06); else if (after < .5) { const r = after * (1900 + hard * 1500), m = [56 + r * .86, -96 - r * .52]; c.globalAlpha = .7; k.poly(hard ? '#ffe2b0' : '#e4eefc', [50, -92], [m[0], m[1] - 15], [m[0], m[1] + 15]); c.globalAlpha = 1; mento(k, ...m, 20, t * 30); }
        if (after > 0 && after < .13) { const r = 74 + hard * 60; k.poly('#fff', ...Array.from({ length: 18 }, (_, i) => { const a = i / 18 * 6.283, R = i % 2 ? r * .42 : r; return [52 + cos(a) * R, -98 + sin(a) * R]; })); }
      }); k.vignette('3,3,10', .5);
    }
    const snap = hard => [SNAP, () => { M.sound('flick'); noise(.25, .1 + hard * .1, [2400, 700]); if (hard) M.sound('punch'); }];

    /* ---------- across the room ---------- */
    // He's at 0 by the window. The table is at the far end, with one glass, another, the volcano and the globe.
    const SPOTS = [2300, 2720, 3180, 3660], FAN = [1180, 118];
    function room(k, t) {
      beam(k, -700, 4300, -800, 640); wash(k, -700, 4300, 636, 1200, '#33304a', '#0d0e18'); k.box('#0a0b14', -700, 628, 5000, 10); view(k, -560, -120, 470, t); k.box(INK, -700, -500, 140, 1200); for (const x of [-420, -276, -128]) k.box(INK, x, -500, 12, 1130); k.box(INK, -560, 470, 440, 160); k.box(INK, -560, 110, 440, 9);
      for (let x = 320; x < 4200; x += 640) { k.box('#15172a', x, -800, 62, 1430); k.box('#282c48', x, -800, 9, 1430); }
      // What's on the walls: money, mostly.
      for (const [x, s] of [[520, '\u00a5'], [1660, '$'], [2980, '\u20ac']]) { k.round('#0a0b14', x - 6, 170, 180, 218, 4); k.round('#a87c2c', x, 176, 168, 206, 3); k.box('#1c2b3c', x + 13, 189, 142, 180); k.text(s, x + 84, 284, 124, '#d8a838', '#0a0b14'); }
      k.round('#1a1c2e', 830, 480, 150, 150, 8); k.round('#272b46', 840, 490, 130, 130, 5); k.oval('#d8a838', 905, 555, 30, 30); k.oval('#8a641c', 905, 555, 21, 21); for (let i = 0; i < 3; i++) k.line('#f0d080', 6, [905, 555], [905 + cos(i * 2.1 + 1) * 34, 555 + sin(i * 2.1 + 1) * 34]);
      for (let i = 0; i < 5; i++) { const x = 1330 + i * 23; k.box('#0a0b14', x - 11, 572 - i % 3 * 13, 22, 60 + i % 3 * 13); k.box('#d8a838', x - 9, 574 - i % 3 * 13, 18, 56 + i % 3 * 13); for (let y = 582; y < 628; y += 9) k.box('#8a641c', x - 9, y, 18, 2); }
      // A fan with just enough room between its blades.
      const [fx, fy] = FAN; k.line('#0a0b14', 9, [fx, -800], [fx, fy - 20]); for (let i = 0; i < 4; i++) { const a = t * 7 + i * PI / 2; k.poly(sin(a) > 0 ? '#30344e' : '#1a1c2e', [fx, fy - 6], [fx + cos(a) * 190, fy + sin(a) * 20 - 9], [fx + cos(a + .2) * 190, fy + sin(a + .2) * 20 + 4], [fx, fy + 5]); } k.oval('#0a0b14', fx, fy, 27, 19); k.oval('#d8a838', fx, fy + 10, 11, 8);
      // The table.
      k.box('#0a0b14', 2040, 426, 1880, 23); k.box('#6e3c2a', 2044, 429, 1872, 15); k.box('#c87c50', 2044, 429, 1872, 3.5); for (const x of [2096, 2950, 3836]) { k.box('#0a0b14', x, 448, 40, 186); k.box('#4a281e', x + 5, 448, 29, 182); } k.poly('rgba(0,0,0,.28)', [2080, 636], [3880, 636], [3960, 700], [2000, 700]);
    }
    const things = (k, at, now) => { glass(k, SPOTS[0], 430, now, { head: at[0] > 0 ? ease(part(at[0], 0, .6)) * (1 - ease(part(at[0], 1, 1.9))) * .92 : 0 }); const o = at[1], over = o > 0 ? ease(part(o, .3, .9)) : 0; if (over) { k.oval('#8a5638', SPOTS[1], 433, 74 * over, 7 * over); foam(k, Array.from({ length: 9 }, (_, i) => [SPOTS[1] - 60 * over + i * 15 * over, 433]), 8 * over, now); } glass(k, SPOTS[1], 430, now, { head: o > 0 ? 1.3 * ease(part(o, 0, .35)) * (1 - ease(part(o, 1.6, 2.5))) : 0, over: over * (1 - ease(part(o, 1.8, 2.7)) * .75) }); volcano(k, at[2], SPOTS[2], now); globe(k, SPOTS[3], 430, now, at[3] > 0 ? { mad: ease(part(at[3], .2, 1)), spin: now * 160 } : { spin: now * 9 }); };
    const trail = (k, where, t, color = '#dfe9fa') => { const pts = []; for (let i = 0; i < 9; i++) { const p = where(t - i * .016); if (p) pts.push(p); } const { c } = k; c.lineCap = 'round'; for (let i = 1; i < pts.length; i++) { c.globalAlpha = .5 * (1 - i / 9); k.line(color, 15 - i * 1.4, pts[i - 1], pts[i]); } c.globalAlpha = 1; };
    // Through these places in order: [when, x, y, how high it goes on the way there].
    const route = pts => t => { if (t < pts[0][0]) return null; for (let i = 1; i < pts.length; i++) if (t < pts[i][0]) return arc(pts[i - 1].slice(1, 3), pts[i].slice(1, 3), pts[i][3] || 0, part(t, pts[i - 1][0], pts[i][0])); return null; };
    // The first goes all the way there without hurrying, slowest as it passes through the fan.
    const first = t => { if (t < 0 || t > 3.02) return null; if (t < 2.32) { const q = t / 2.32, x = q + .065 * sin(q * 2 * PI), X = lerp(70, 2150, x); return [X, 380 - 262 * (1 - ((X - FAN[0]) / 1110) ** 2) + (X > FAN[0] ? ((X - FAN[0]) / 970) ** 2 * 0 : 0) + (X > FAN[0] ? 250 * Math.max(0, (X - FAN[0]) / 970) ** 2 - 205 * ((X - FAN[0]) / 1110) ** 2 * ((X - FAN[0]) / 970) : 0)]; } return arc([2150, 422], [SPOTS[0], 336], 74, part(t, 2.32, 3.02)); };
    const second = route([[0, 70, 380], [.34, 1380, -60], [.6, 1990, 618], [.84, SPOTS[1] - 31, 331, 30], [1.6, SPOTS[1] + 2, 338, 116]]), third = route([[0, SPOTS[2] - 420, 210], [.42, SPOTS[2] - 158, 424, 10], [1, SPOTS[2], 232, 78]]), fourth = route([[0, SPOTS[3] - 420, 190], [.4, SPOTS[3] - 132, 424, 10], [.92, SPOTS[3], 200, 84]]);
    function toss(k, t, path, land, n) {
      const W = g.W, p = path(t), s = SPOTS[n], far = n === 2 ? hold(W / 480, .57, 1.1) : hold(W / 430, .74, 1.2), push = ease(part(t, land - .25, land + .9)), cx = n > 1 ? lerp(s - 70, s, push) : p ? Math.min(hold(p[0] + 40, 40, s), lerp(hold(p[0] + 40, 40, s), s, push)) : t < 0 ? 40 : s, cy = lerp(n > 1 ? 318 : 300, n === 2 ? 322 : 336, push), fast = n === 1 && t > .06 && t < .84;
      look(k, W, cx, cy, far * (n > 1 ? 1 + push * .08 : lerp(1, 1.42, push)), fast ? sin(t * 40) * .012 : 0, () => {
        room(k, t); const at = SPOTS.map((_, i) => i === n ? t - land : i < n ? 99 : -1); things(k, at, t + n * 7); if (n < 2) { man(k, -40, 630, 400, t, { flip: true, arm: [-34, -112] }); pet(k, 96, 634, 124, [-4, 470], 0); }
        if (p) { trail(k, path, t, n === 1 ? '#ffe2b0' : undefined); mento(k, p[0], p[1], 11.5, t * (n === 1 ? 26 : 10)); }
      }); if (fast) for (let i = 0; i < 16; i++) { const y = (hash(i, Math.floor(t * 30)) * 600); k.line('rgba(226,236,252,.35)', 3, [hash(i, 2) * W, y], [hash(i, 2) * W + 170, y]); } k.vignette('3,3,10', .5);
    }

    /* ---------- the volcano and the globe ---------- */
    const house = (k, i, color, on = true) => { k.round('#1c1830', -15, -26, 30, 28, 2); k.box(color, -13, -24, 26, 24); k.poly('#1c1830', [-20, -23], [0, -44], [20, -23]); k.poly(['#c04030', '#4060a8'][i % 2], [-16, -25], [0, -40], [16, -25]); k.box(on ? '#fff4c0' : '#2a2638', -8, -18, 7, 8); k.box('#6a4430', 3, -15, 7, 15); };
    function volcano(k, q, x, now) {
      const { c } = k, run = q > .15 ? Math.min(1.12, (q - .15) * .5) : 0, slope = (s, u) => [x + s * (34 + 156 * u ** 1.12), 246 + 184 * u];
      k.oval('rgba(0,0,0,.4)', x + 8, 431, 214, 6); k.round('#4f7a44', x - 214, 420, 428, 11, 6); glass(k, x, 312, now, { head: q > 0 ? 1.2 * part(q, 0, .25) : 0, w: 25, h: 74 });
      k.poly('#5a3a2e', [x - 190, 430], [x - 122, 356], [x - 70, 292], [x - 36, 246], [x - 24, 254], [x - 8, 249], [x + 10, 255], [x + 24, 249], [x + 36, 246], [x + 72, 296], [x + 120, 352], [x + 190, 430]); k.poly('#7a5240', [x - 190, 430], [x - 122, 356], [x - 70, 292], [x - 36, 246], [x - 26, 253], [x - 44, 330], [x - 66, 430]); k.poly('#4a2e26', [x + 190, 430], [x + 120, 352], [x + 96, 326], [x + 104, 380], [x + 130, 430]);
      for (let i = 0; i < 9; i++) { const s = i % 2 ? 1 : -1, [a, b] = slope(s, .2 + i * .085); k.poly('#3f7a48', [a - s * 24, b + 18], [a - s * 31, b + 2], [a - s * 38, b + 18]); }
      if (run) { for (const s of [-1, 1]) foam(k, Array.from({ length: Math.ceil(run * 17) }, (_, i) => { const u = i / 16, [a, b] = slope(s, Math.min(u, 1)); return [a + (u > 1 ? s * (u - 1) * 250 : 0) - s * 5, b - 2]; }), 15 + run * 3, now, 7); foam(k, Array.from({ length: 6 }, (_, i) => [x - 30 + i * 12, 243 - sin(now * 9 + i) * 3]), 13, now); if (q < 2.8) for (let i = 0; i < 22; i++) { const p = (now * 1.1 + hash(i, 8)) % 1; k.oval('#fffaf0', x + (hash(i, 5) - .5) * 190 * p, 240 - sin(p * PI) * (60 + hash(i, 6) * 110), 5.5, 5.5); } }
      for (const s of [-1, 1]) for (const [i, u] of [.27, .5, .72, .93].entries()) { const [a, b] = slope(s, u), h = q - u / .5 - .19, color = ['#e8b0a0', '#a8c8e0', '#f0d890', '#c0e0b0'][i], roll = Math.max(0, h), X = a + s * (Math.min(roll, 1.3) * 62 + 6), Y = Math.min(428, b + Math.min(roll, 1.3) * 78 - sin(hold(roll * 2.4, 0, PI)) * 26); c.save(); c.translate(X, Y); c.rotate(h > 0 ? s * Math.min(roll * 3.6, 2.5 + i * .2) : 0); house(k, i, color); c.restore(); }
    }
    // The land on the globe, as places east and north.
    const LANDS = ['-166,66 -156,71 -125,70 -95,72 -82,68 -94,60 -82,55 -78,62 -65,60 -56,52 -66,45 -71,42 -76,35 -81,31 -80,26 -84,30 -90,30 -97,27 -97,20 -91,18 -87,21 -88,15 -83,10 -79,8 -86,11 -95,16 -105,20 -108,26 -114,31 -118,34 -124,40 -124,48 -135,58 -150,60 -163,56', '-79,9 -72,12 -60,9 -50,0 -35,-6 -40,-22 -48,-27 -58,-38 -66,-46 -68,-54 -75,-50 -72,-30 -70,-18 -81,-5 -78,2', '-73,78 -60,82 -30,83 -20,75 -40,65 -45,60 -53,67', '-17,15 -16,24 -6,35 10,37 20,32 32,31 43,12 51,11 40,-5 40,-16 32,-28 20,-35 13,-20 9,0 5,5 -8,5', '-9,37 -9,43 -1,45 5,53 10,58 6,62 25,71 60,69 75,73 105,77 140,73 178,68 160,60 142,59 135,54 130,42 122,38 121,30 109,20 107,10 101,3 98,12 90,22 80,8 73,20 62,25 57,24 48,30 56,18 44,13 35,28 35,36 27,37 15,40 8,44 3,42 -2,37', '114,-22 122,-18 131,-12 136,-15 142,-11 146,-19 153,-27 150,-37 140,-38 130,-32 116,-35'].map(s => s.split(' ').map(p => p.split(',').map(n => n * PI / 180)));
    // Standing on x, y. mad: how hard it shakes. spin: how far around it is, in degrees. hole: what's left afterward.
    function globe(k, x, y, now, { mad = 0, spin = 0, hole = false, s = 1 } = {}) {
      const { c } = k, R = 84, tip = hole ? .3 + sin(now * 1.6) * .03 : .4 + sin(now * 31) * .16 * mad + sin(now * 7) * .2 * mad, turn = spin * PI / 180, tilt = .42; c.save(); c.translate(x, y); c.scale(s, s); k.oval('rgba(0,0,0,.4)', 6, 2, 84, 7); k.poly('#0a0b14', [-66, 3], [66, 3], [48, -22], [-48, -22]); k.poly('#8a5a2c', [-62, 0], [62, 0], [44, -18], [-44, -18]); k.box('#c9a23c', -6, -50, 12, 34);
      c.translate(sin(now * 43) * 3 * mad, -146); c.strokeStyle = '#c9a23c'; c.lineWidth = 8; c.beginPath(); c.arc(0, 0, R + 15, .2, PI + .2); c.stroke(); c.rotate(tip); k.line('#e8c860', 7, [0, -R - 16], [0, R + 18]); k.oval('#0a0b14', 0, 0, R + 4, R + 4); c.save(); c.beginPath(); c.arc(0, 0, R, 0, 7); c.clip(); wash(k, -R, R, -R, R, '#62b8e8', '#2a6fae');
      const at = ([lon, lat]) => { const a = lon + turn, X = cos(lat) * sin(a), Z = cos(lat) * cos(a), Y = sin(lat), y2 = Y * cos(tilt) - Z * sin(tilt), z2 = Y * sin(tilt) + Z * cos(tilt); return [X, -y2, z2]; };
      for (const land of LANDS) { const p = land.map(at); if (!p.some(v => v[2] > 0)) continue; const pts = p.map(([a, b, z]) => { if (z > 0) return [a * R, b * R]; const l = Math.hypot(a, b) || 1; return [a / l * (R + 3), b / l * (R + 3)]; }); k.poly('#2f7a44', ...pts.map(([a, b]) => [a + 1.5, b + 2.5])); k.poly('#6cc060', ...pts); }
      for (const a of [-50, 0, 50]) { c.strokeStyle = 'rgba(255,255,255,.25)'; c.lineWidth = 1.5; c.beginPath(); c.ellipse(0, a, Math.sqrt(R * R - a * a), 7, 0, 0, 7); c.stroke(); } k.oval('rgba(255,255,255,.25)', -32, -40, 22, 14); k.oval('rgba(10,12,30,.22)', 34, 40, 70, 62); if (!hole) k.oval('#14121f', 0, -R + 9, 19, 8); c.restore();
      if (hole) { const edge = (r, n = 15) => Array.from({ length: n }, (_, i) => { const a = i / n * 6.283, v = r * (i % 2 ? .76 : 1.12 + hash(i, 4) * .16); return [-4 + cos(a) * v * 1.12, -25 + sin(a) * v]; }); k.poly('#0a0b14', ...edge(41)); k.poly('#d8d0b8', ...edge(37.5)); k.poly('#16131f', ...edge(31)); k.glow(-4, -22, 40, '255,120,50', .5 + sin(now * 9) * .12); for (const [a, l] of [[-2.5, 44], [-.5, 50], [.7, 40], [2.3, 46], [1.5, 34]]) k.line('#0a0b14', 2.6, [-4 + cos(a) * 42, -25 + sin(a) * 38], [-4 + cos(a + .14) * (42 + l * .5), -25 + sin(a + .14) * (38 + l * .5)], [-4 + cos(a - .04) * (40 + l), -25 + sin(a - .04) * (36 + l)]); foam(k, [[-30, 2], [-16, 8], [0, 10], [15, 7], [28, 0]], 8, now, 4); for (const [a, l] of [[-22, 30], [2, 46], [18, 26]]) foam(k, Array.from({ length: 5 }, (_, i) => [a + i * .6, 10 + i * l / 5 * Math.min(1, now * .8)]), 5.5 - .3, now, 3); }
      c.restore(); if (hole) for (let j = 0; j < 2; j++) smoke(k, x - 30 * s + j * 30 * s, y - 180 * s, now + j * 3, 1.1 * s, .1, .8);
    }

    /* ---------- the window opens ---------- */
    const BANG = 2.05;
    // From the side. The globe is behind him on the table, and he doesn't turn around. boom: when it goes off, if it does.
    function sill(k, t, { open = 1, arm = 0, thrown = 0, boom = 99, gone = false, push = 0 }) {
      const W = g.W, b = t - boom, { c } = k, kick = b > 0 ? Math.max(0, 1 - b * 1.6) * 9 : 0; look(k, W, (W < 400 && !gone ? 4 : 52) + sin(t * 71) * kick, 322 + cos(t * 63) * kick, hold(W / 440, .73, 1.12) * (1 + push * (W < 400 ? .02 : .1)), sin(t * 1.25) * .03, () => {
        beam(k, -1100, 180, -800, 900); view(k, 176, 1300, 480, t); k.box('#141625', -1100, 604, 1276, 500); k.box('#0a0b14', -1100, 598, 1276, 9); k.box(INK, 156, 452, 28, 660); k.box(INK, 156, -600, 28, 700); k.box(FOLD, 156, 452, 28, 5);
        // The table with the globe, further back.
        k.box('#0a0b14', -420, 498, 350, 9); k.box('#8a4c34', -420, 500, 350, 4); k.box('#2c1a18', -404, 506, 12, 94); k.box('#2c1a18', -98, 506, 12, 94); if (b < 0 && !gone) { const mad = part(t, 0, boom) ** .6; globe(k, -128, 499, t, { s: .56, mad, spin: t * 260 * (1 + t * 1.75 / boom) }); for (let i = 0; i < 7; i++) { const q = (t * 2.2 + hash(i, 7)) % 1, a = -1.57 + (hash(i, 3) - .5) * 1.3; c.globalAlpha = (1 - q) * mad; k.oval('#e8eef8', -128 + cos(a) * (30 + q * 80), 372 + sin(a) * q * 90, 4 + q * 13, 4 + q * 11); c.globalAlpha = 1; } } else globe(k, -128, 499, t, { s: .56, hole: true, spin: 100 });
        if (b > 0) { const r = ease(part(b, 0, .2)) * 205, f = Math.max(0, 1 - b * 1.1); if (f) { c.globalAlpha = f; k.glow(-128, 410, r * 2.6, '255,170,80', .95); k.poly('#ff8a3c', ...Array.from({ length: 22 }, (_, i) => { const a = i / 22 * 6.283, v = r * (i % 2 ? .58 : .95 + hash(i, 2) * .3); return [-128 + cos(a) * v, 410 + sin(a) * v]; })); k.poly('#fff2c8', ...Array.from({ length: 18 }, (_, i) => { const a = i / 18 * 6.283 + .2, v = r * (i % 2 ? .34 : .62); return [-128 + cos(a) * v, 410 + sin(a) * v]; })); c.globalAlpha = 1; } for (let i = 0; i < 24; i++) { const a = hash(i, 1) * 6.283, v = 130 + hash(i, 2) * 420, X = -128 + cos(a) * v * b, Y = 410 + sin(a) * v * b + 520 * b * b; if (Y < 600) k.poly(['#6cc060', '#3a8fd0', '#d8d0b8'][i % 3], [X - 8, Y], [X + 5, Y - 8], [X + 9, Y + 6]); } for (let i = 0; i < 9; i++) { const q = part(b, .1, 2.2); if (q > 0) { c.globalAlpha = .5 * (1 - q); k.oval('#6c6878', -128 + (hash(i, 3) - .5) * 260 * q, 400 - q * 190 * hash(i, 4), 24 + q * 50, 20 + q * 44); c.globalAlpha = 1; } } }
        const y = 100 - open * 300; k.box('rgba(190,220,240,.34)', 166, y, 9, 352); k.box('#454a66', 162, y + 340, 17, 13); k.box('#454a66', 162, y, 17, 9);
        if (open > .1) for (let i = 0; i < 15; i++) { const q = (t * 1.9 + hash(i, 1)) % 1, yy = 120 + hash(i, 2) * 330, x = 560 - q * 1150; c.globalAlpha = .55 * open * (1 - Math.abs(q - .5) * 1.5); k.line('#fff', 3, [x, yy], [x + 60, yy - 5], [x + 120, yy + 3]); c.globalAlpha = 1; }
        const lift = open > 0 && open < 1 ? [66, -128 - open * 26] : arm ? [64, -132 - arm * 10] : null; man(k, 52, 604, 402, t, { wind: open * (b > 0 && b < .5 ? 1.5 : 1), arm: lift, holds: arm && !thrown, lit: b > 0 && b < .8 ? '#ffb060' : RIM });
        if (thrown > 0) { const p = arc([202, 306], [760, 700], 170, thrown); trail(k, v => v > 0 ? arc([202, 306], [760, 700], 170, v) : null, thrown); mento(k, p[0], p[1], 9, t * 16); if (thrown < .12) k.poly('#fff', ...Array.from({ length: 14 }, (_, i) => { const a = i / 14 * 6.283, r = i % 2 ? 15 : 38; return [204 + cos(a) * r, 306 + sin(a) * r]; })); }
      }); if (b > 0 && b < .14) k.box(`rgba(255,246,224,${1 - b / .14})`, -5, -5, W + 10, 612); k.vignette('3,3,10', .5);
    }
    // His drink, going flat in front of him.
    const flat = (k, t) => { const W = g.W, big = hold(W / 150, 2.1, 3.1), { c } = k; close(k, t + 3, { smile: 0 }, { near: .96 + t * .012, y: 62 }); k.box('rgba(6,7,16,.5)', -5, -5, W + 10, 612); c.save(); c.translate(W / 2, 566); c.scale(big, big); c.translate(0, t * -1.2); k.box('#0a0b14', -900, -1, 1800, 90); k.box('#6e3c2a', -900, 1, 1800, 16); k.box('#c87c50', -900, 1, 1800, 2); glass(k, 0, 1, t * .5, { full: .7, head: 1.1 * (1 - ease(part(t, .2, 3.4))), over: .45 * (1 - ease(part(t, 0, 3))) }); c.restore(); k.vignette('3,3,10', .55); };
    // The last house, at the edge of the table. Its light goes out.
    const OUT = 3;
    const edge = (k, t) => {
      const W = g.W, { c } = k, q = ease(part(t, 0, 3.6)), on = t < OUT - .5 || t < OUT && sin(t * 47) > 0; k.box('#0d0e18', 0, 0, W, 600);
      look(k, W, -6, 392, hold(W / 130, 2.1, 3.4) * (1 + q * .12), -.03, () => {
        beam(k, -900, 900, -200, 900); k.box('#0a0b14', -900, 428, 912, 24); k.box('#6e3c2a', -900, 430, 910, 16); k.box('#c87c50', -900, 430, 910, 3); k.box('#0a0b14', -40, 450, 30, 300);
        const tip = .1 + q * .3 + sin(t * 9) * .012; foam(k, Array.from({ length: 34 }, (_, i) => [-340 + i * 9 + q * 22, 421 + sin(t * 2 + i) * .6 - Math.abs(sin(i * 1.3)) * 4]), 13, t, 7); c.save(); c.translate(4 + q * 5, 431); c.rotate(tip); if (on) k.glow(-4, -14, 40, '255,220,130', .5); house(k, 1, '#a8c8e0', on); foam(k, [[-18, -3], [-16, -12], [-13, -20 - q * 4]], 6 + q * 2, t, 5); c.restore();
        for (let i = 0; i < 3; i++) { const u = (t * .7 + i / 3) % 1; k.oval('#fffaf0', -6 + i * 7, 446 + u * u * 150, 3, 4 - u); }
      }); k.vignette('3,3,10', .6);
    };
    const ruin = (k, t) => { const W = g.W, q = ease(part(t, .1, 2.1)); k.box('#0d0e18', 0, 0, W, 600); look(k, W, lerp(0, -3, q), lerp(300, 262, q), hold(W / 300, .95, 1.6) * lerp(1, 1.75, q), 0, () => { beam(k, -900, 900, -500, 700); k.box('#0a0b14', -900, 426, 1800, 600); k.box('#6e3c2a', -900, 430, 1800, 15); k.box('#c87c50', -900, 430, 1800, 4); k.glow(0, 260, 240, '255,140,60', .28); globe(k, 0, 430, t + .4, { hole: true, spin: 98 }); for (let i = 0; i < 12; i++) { const X = (hash(i, 1) - .5) * 330, Y = 434 - hash(i, 2) * 5; k.poly(['#6cc060', '#3a8fd0', '#d8d0b8'][i % 3], [X - 9, Y], [X + 2, Y - 11], [X + 10, Y]); } }); k.vignette('3,3,10', .5); };

    /* ---------- his shots, in order ---------- */
    // David took one line out for now, and it may come back later in the story. voice/miss.mp3 and voice/never.mp3 are still there:
    // "I will make them miss a life" "and version of themselves that never existed."
    const at1 = 3.02, LAND2 = 1.6;
    return { looks: [{ id: PET }], before: [
      { len: 4.5, music: 'interview', line: ['opening.boss1', .7], draw(k, t) { office(k, t, ease(part(t, .4, 4.4))); }, at: [[2, () => { M.sound('clunk'); M.sound('chime'); }]] },
      { len: 3.95, line: ['opening.boss2', .2], glass: pane, mirror: mirror(0) },
      { len: 3.95, line: ['opening.boss3', .5], draw(k, t) { close(k, t, { smile: ease(part(t, 2.1, 3.1)) * .22, gleam: Math.max(0, sin(part(t, .3, 1.2) * PI)) }, { near: 1 + t * .035 }); }, at: [[.5, () => M.sound('chime')]] },
      { len: 1, draw(k, t) { flick(k, t, 0); }, at: [snap(0)] },
      { len: 4.7, draw(k, t) { toss(k, t, first, at1, 0); }, at: [[.1, () => rush(1.6)], [1.15, () => noise(.5, .08, [500, 1100, 500])], [2.32, () => M.sound('boing')], [at1, () => { M.sound('glug'); fizz(1.6); }]] },
      { len: 3.5, line: ['opening.trade', .45], draw(k, t) { close(k, t + 2, { smile: .22 + ease(part(t, .1, .9)) * .3 }, { near: 1.1 + t * .03, y: 40 }); } },
      { len: 4.2, line: ['opening.back', .15], high: 30, glass: (k, t) => pane(k, t, true), mirror: mirror(.55), at: [[0, () => rush(2.4)], [1.6, () => M.sound('chime')]] },
      { len: .8, draw(k, t) { flick(k, t, 1); }, at: [snap(1)] },
      { len: 5.6, line: ['opening.milk', 2.3], draw(k, t) { toss(k, t, second, LAND2, 1); }, at: [[0, () => rush(.7)], [.34, () => M.sound('clunk')], [.6, () => M.sound('boing')], [.84, () => M.sound('chime')], [LAND2, () => { M.sound('glug'); fizz(3.4, .07); }]] },
      { len: 4.3, line: ['opening.drink', .3], draw: flat, at: [[0, () => fizz(2.6, .025)]] },
      { len: 4.9, line: ['opening.wrong', .25], draw(k, t) { close(k, t + 7, { smile: 0, gleam: Math.max(0, sin(part(t, 1.6, 3) * PI)) * .9 }, { near: 1.75 + t * .09, y: -6, x: 2 }); }, at: [[0, () => rush(1.4)], [1.8, () => M.sound('chime')]] },
      { len: 5.5, line: ['opening.boss4', .4], draw(k, t) { close(k, t + 5, { smile: .2 + ease(part(t, .3, 2.4)) * .56, gleam: Math.max(0, sin(part(t, 4, 4.9) * PI)) * .9 }, { near: 1.05 + t * .035, y: 32 }); }, at: [[4.2, () => M.sound('chime')]] },
      { len: 4.75, line: ['opening.eyes', 1.6], draw(k, t) { toss(k, t, third, 1, 2); }, at: [[0, () => M.sound('flick')], [.42, () => M.sound('boing')], [1, () => { M.sound('glug'); fizz(3.6, .08); }], [1.3, () => M.sound('rumble')], ...[.27, .5, .72, .93].map(u => [1 + u / .5 + .19, () => M.sound('clunk')])] },
      { len: 4, line: ['opening.drain', .2], draw: edge, at: [[0, () => fizz(3, .03)], [OUT, () => M.sound('tick')]] },
      { len: 1.85, draw(k, t) { toss(k, t, fourth, .92, 3); }, at: [[0, () => M.sound('flick')], [.4, () => M.sound('boing')], [.92, () => { M.sound('clunk'); noise(3, .08, [2600, 5200, 8200], 'highpass'); }]] },
      { len: 3.4, draw(k, t) { sill(k, t, { open: ease(part(t, .35, .95)), boom: BANG, push: ease(part(t, 0, BANG)) }); }, at: [[.35, () => { M.sound('clunk'); howl(); }], [.5, () => noise(1.6, .08, [4200, 9000], 'highpass')], [BANG, () => { M.sound('boom'); M.sound('punch'); }]] },
      { len: 2.3, draw(k, t) { ruin(k, t); }, at: [[.2, () => fizz(2, .04)]] },
      { len: 2.1, line: ['opening.boss5', .5], draw(k, t) { close(k, t + 9, { smile: .7 + ease(part(t, .1, .9)) * .3, wind: 1, gleam: Math.max(0, sin(part(t, .9, 1.9) * PI)) * .8 }, { near: 1.1 + t * .05, y: 36 }); }, at: [[0, howl], [.9, () => M.sound('gong')]] },
      { len: 1.45, line: ['opening.boss5', -9], draw(k, t) { sill(k, t + 4, { arm: ease(part(t, 0, .25)), thrown: part(t, .5, 1.45), gone: true }); }, at: [[.5, () => { M.sound('flick'); noise(.3, .18, [2400, 700]); }]] }
    ] };
  };
})();
