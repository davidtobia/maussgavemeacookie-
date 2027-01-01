/* Story, the opening: the people in it and the Tokyo it goes through. pokemon-story-opening.js has the shots.
   The city runs along z: a park, a shopping street, the Shibuya crossing, the avenue with the tower, then out to where it gets dreary. */
(() => {
  const S = PokemonStory, W3 = PokemonWorld, { hex, mix, hold, smooth, hash, place } = W3;

  /* ---------- people ---------- */
  // Each is drawn 200 high with their feet at 0, 0, then given a dark outline. look: suit, coat, legs, hair, skin, bag, kid, long, scarf, hat, mean.
  function figure(look, view, step) {
    const big = document.createElement('canvas'), c = big.getContext('2d'), side = view === 'side', back = view === 'back'; big.width = big.height = 256;
    const line = (color, w, ...p) => { c.strokeStyle = color; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.beginPath(); p.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.stroke(); };
    const oval = (color, x, y, a, b = a) => { c.fillStyle = color; c.beginPath(); c.ellipse(x, y, a, b, 0, 0, 7); c.fill(); }, poly = (color, ...p) => { c.fillStyle = color; c.beginPath(); p.forEach(([x, y]) => c.lineTo(x, y)); c.fill(); };
    const { skin = '#f0c8a0', hair = '#2a2430', coat = '#d85a4a', legs = '#3a4468', shoe = '#2a2630' } = look, dark = 'rgba(20,16,40,.22)';
    c.translate(128, 248); c.scale(1.12, 1.12);
    const bag = (x, y) => { if (look.bag === 'case') { c.fillStyle = '#4a3226'; c.beginPath(); c.roundRect(x - 20, y + 4, 40, 28, 4); c.fill(); line('#8a6a3a', 3, [x - 7, y + 4], [x - 7, y - 2], [x + 7, y - 2], [x + 7, y + 4]); } else if (look.bag) { line('#fff', 2.5, [x - 8, y + 8], [x, y - 2], [x + 8, y + 8]); c.fillStyle = look.bag; c.beginPath(); c.roundRect(x - 15, y + 8, 30, 36, 3); c.fill(); c.fillStyle = 'rgba(255,255,255,.75)'; c.fillRect(x - 8, y + 18, 16, 12); } };
    // Legs, apart when they step. From the front there's a gap to run through.
    const s = step ? 20 : 9;
    if (side) { line(legs, 17, [0, -84], [step ? -s : -s * .4, -44], [-s, -8]); oval(shoe, -s + 5, -5, 13, 6); line(legs, 17, [0, -84], [step ? s + 4 : s * .6, -46], [s, -8]); oval(shoe, s + 5, -5, 13, 6); }
    else if (step === 2) for (const q of [-1, 1]) { line(legs, 19, [q * 12, -90], [q * 26, -48], [q * 44, -8]); oval(shoe, q * 47, -5, 13, 6.5); }
    else { const a = step ? 0 : 7; line(legs, 18, [-11, -84], [-20, -8 - a]); line(legs, 18, [11, -84], [20, -15 + a]); oval(shoe, -22, -5 - a, 11, 6.5); oval(shoe, 22, -12 + a, 11, 6.5); }
    const swing = step ? 24 : 7;
    if (side) { line(coat, 13, [-2, -146], [-swing * .6, -116], [-swing, -92]); oval(skin, -swing, -88, 7); }
    // The coat.
    c.fillStyle = coat; c.beginPath(); c.roundRect(side ? -21 : -29, -160, side ? 42 : 58, look.long ? 104 : 82, [18, 18, 8, 8]); c.fill(); c.fillStyle = dark; c.fillRect(side ? -21 : -29, -150, 9, look.long ? 90 : 68);
    if (look.suit && !back) { const x = side ? 12 : 0; poly('#f4f2ea', [x - 9, -160], [x + 9, -160], [x, -122]); poly(look.suit, [x - 4, -157], [x + 4, -157], [x + 5, -130], [x, -122], [x - 5, -130]); }
    if (look.pocket) { c.fillStyle = 'rgba(20,16,40,.35)'; c.beginPath(); c.roundRect(6, -74, 19, 19, 3); c.fill(); }
    // Arms.
    if (look.bowl) { line(coat, 13, [0, -144], [14, -118], [34, -132]); oval(skin, 36, -132, 7); poly('#d83a30', [18, -142], [58, -142], [48, -120], [28, -120]); oval('#f8e8b0', 38, -142, 20, 5); line('#8a5a34', 3, [34, -142], [20, -166]); }
    else if (side) { const x = look.phone ? 20 : swing, y = look.phone ? -176 : -92; line(coat, 13, [0, -146], look.phone ? [24, -138] : [swing * .5, -118], [x, y]); oval(skin, x, y, 7.5); if (look.phone) { c.fillStyle = '#181a24'; c.fillRect(x - 3, y - 14, 7, 22); } else bag(x, y); }
    else if (look.hold) { line(coat, 14, [-25, -146], [-38, -160], [-34, -186]); line(coat, 14, [25, -146], [38, -124], [33, -102]); oval(skin, -34, -190, 8); oval(skin, 33, -98, 8); }
    else { line(coat, 14, [-25, -146], [-36, -116], [-35, -90]); line(coat, 14, [25, -146], [36, -116], [35, -90]); oval(skin, -35, -86, 7.5); oval(skin, 35, -86, 7.5); bag(35, -86); if (look.bag && look.bag !== 'case') bag(-35, -86); }
    if (look.scarf) { c.fillStyle = look.scarf; c.beginPath(); c.roundRect(side ? -17 : -20, -166, side ? 36 : 40, 15, 7); c.fill(); c.fillRect(side ? -16 : 8, -156, 11, 32); }
    // The head.
    const h = look.kid ? 30 : 25, y = -184; oval(skin, side ? 3 : 0, y, h * .92, h);
    c.fillStyle = hair; c.beginPath(); if (back) c.ellipse(0, y - 1, h * .98, h * 1.02, 0, 0, 7); else if (side) { c.ellipse(-2, y - 4, h * .98, h, 0, 1.9, 5.9); } else c.ellipse(0, y - 5, h * .98, h * .9, 0, 3, 6.4); c.fill();
    if (look.longhair) { c.fillStyle = hair; c.beginPath(); c.roundRect(side ? -24 : -26, y - 8, side ? 20 : 11, 44, 8); c.fill(); if (!side) { c.beginPath(); c.roundRect(15, y - 8, 11, 44, 8); c.fill(); } }
    if (look.hat) { c.fillStyle = look.hat; c.beginPath(); c.ellipse(side ? 1 : 0, y - 8, h, h * .86, 0, 3.14, 6.29); c.fill(); c.fillRect(side ? -24 : -26, y - 12, 51, 9); oval('#fff', 0, y - 31, 7); }
    if (!back) for (const q of side ? [15] : [-9, 9]) { oval('#1c1826', q, y + 1, 3, 4); if (look.mean) line('#1c1826', 3.4, [q - (q < 0 ? 6 : side ? 7 : -6), y - (q < 0 ? 10 : side ? 9 : 10)], [q + (q < 0 ? 5 : side ? 5 : -5), y - 4]); }
    if (!back) { const x = side ? 15 : 0; c.strokeStyle = '#8a3a34'; c.lineWidth = 3; c.beginPath(); if (look.mean) { c.moveTo(x - 6, y + 15); c.lineTo(x + 6, y + 13); } else c.arc(x, y + 8, 6, .3, 2.8); c.stroke(); }
    // Around it all, a line.
    const out = document.createElement('canvas'), o = out.getContext('2d'), shape = document.createElement('canvas'), q = shape.getContext('2d'); out.width = out.height = shape.width = shape.height = 256;
    q.drawImage(big, 0, 0); q.globalCompositeOperation = 'source-in'; q.fillStyle = '#1c1830'; q.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 8; i++) o.drawImage(shape, Math.cos(i * .785) * 3, Math.sin(i * .785) * 3); o.drawImage(big, 0, 0);
    return { art: out, box: [0, 0, 384, 384] };
  }
  // Someone, with each picture of them made the first time it's needed.
  const person = look => { const kept = {}; return (view, step = 0) => kept[view + step] ||= figure(look, view, step); };
  const SKIN = ['#f4d0ac', '#ecc098', '#e0ae86', '#f8dabc'], HAIR = ['#221e2a', '#3a2a26', '#1c1c28', '#5a3a28'], COATS = ['#e0584a', '#3f8ad0', '#f0b838', '#48a878', '#c878b8', '#f08a50', '#70b8d8', '#e8e0d0'], BAGS = ['#e8402f', '#f8d038', '#48b0e0', '#f8a0c0', '#50c088'];
  // Gray in the face and always in a hurry.
  const worker = i => person({ mean: true, skin: ['#c8b4a4', '#b8a89c', '#d0bca8'][i % 3], hair: HAIR[i % 3], coat: ['#23263a', '#2e2e38', '#1c2030', '#34343e'][i % 4], legs: ['#1e2132', '#282832', '#181c2a', '#2e2e38'][i % 4], suit: ['#a02830', '#30406a', '#5a5a68'][i % 3], bag: 'case', phone: i % 3 === 1 });
  const shopper = i => person({ skin: SKIN[i % 4], hair: HAIR[(i + 1) % 4], coat: COATS[i % 8], legs: ['#3a4468', '#5a4a3e', '#4a4a58'][i % 3], bag: BAGS[i % 5], long: i % 3 === 0, longhair: i % 2 === 0, scarf: i % 4 === 1 && '#f4f0e0', hat: i % 5 === 3 && COATS[(i + 3) % 8] });
  const kid = i => person({ kid: true, skin: SKIN[(i + 2) % 4], hair: HAIR[i % 4], coat: COATS[(i * 3 + 2) % 8], legs: '#4a5a8a', hat: i % 2 ? COATS[(i + 5) % 8] : '', scarf: i % 2 ? '' : '#e8402f' });
  const eater = i => person({ skin: SKIN[i % 4], hair: HAIR[i % 4], coat: COATS[(i * 3 + 1) % 8], bowl: true });
  const collector = person({ skin: '#ecc098', coat: '#3f9a8a', legs: '#2f7a70', hat: '#2f7a70', hold: true, pocket: true });

  /* ---------- a picture on a stick: signs, kites ---------- */
  function sign(text, color, ink = '#fff') { const el = document.createElement('canvas'), c = el.getContext('2d'), all = [...text]; el.width = el.height = 256; c.fillStyle = '#1c1830'; c.beginPath(); c.roundRect(84, 0, 88, 256, 14); c.fill(); c.fillStyle = color; c.beginPath(); c.roundRect(91, 7, 74, 242, 9); c.fill(); c.fillStyle = ink; c.textAlign = 'center'; c.textBaseline = 'middle'; const z = Math.min(64, 224 / all.length); c.font = `${z}px DotGothic16, monospace`; all.forEach((ch, i) => c.fillText(ch === '\u30fc' ? '\uff5c' : ch, 128, 128 + (i - (all.length - 1) / 2) * z * 1.05)); return { art: el, box: [126, 0, 258, 384] }; }
  function kite(a, b) { const el = document.createElement('canvas'), c = el.getContext('2d'); el.width = el.height = 256; const p = (f, ...q) => { c.fillStyle = f; c.beginPath(); q.forEach(([x, y]) => c.lineTo(x, y)); c.fill(); }; p('#1c1830', [128, 2], [212, 84], [128, 196], [44, 84]); p(a, [128, 12], [202, 84], [128, 84]); p(b, [128, 12], [54, 84], [128, 84]); p(b, [202, 84], [128, 184], [128, 84]); p(a, [54, 84], [128, 184], [128, 84]); c.strokeStyle = b; c.lineWidth = 7; c.beginPath(); c.moveTo(128, 190); c.bezierCurveTo(90, 210, 160, 230, 120, 254); c.stroke(); return { art: el, box: [0, 0, 384, 384] }; }

  /* ---------- the city ---------- */
  const TOWER = [44, 214], CROSS = [84, 120], CORNER = [404, 430], BRIGHT = ['#e8d8c0', '#c8d4e4', '#e0b8a0', '#f0e8dc', '#a8bcd0', '#d8c8e0', '#b8d0c0', '#e8c890'].map(hex), GRAY = ['#77777e', '#85817c', '#6a6c74', '#8c867e', '#70685f'].map(hex);
  const dreary = z => smooth(760, 1650, z), DARK = hex('#26283a'), GLASS = hex('#7fa8d0'), WARM = hex('#ffe0a0');
  // Where the streets are.
  const street = (x, z) => Math.abs(x) < 11 && z < 432 || z > CROSS[0] && z < CROSS[1] || z > CORNER[0] && z < CORNER[1] || z > 432 && (((z % 78) + 78) % 78 < 13 || Math.abs((((x + 300) % 62) + 62) % 62 - 5) < 5);
  const park = (x, z) => z < -62 && Math.abs(x) < 74;
  const plan = {
    line: () => 0, high: () => 0, ground: () => 0, step: 10, reach: 6, fog: [190, 620], cols: Array.from({ length: 41 }, (_, i) => (i - 20) * 13),
    sky(z) { const q = dreary(z), m = (a, b) => mix(hex(a), hex(b), q); return { s0: m('#cfe6f6', '#8f9298'), s1: m('#7cbcf0', '#7c8088'), s2: m('#3f86d8', '#5f636c'), sun: m('#fff0c8', '#3a3a3c'), tint: m('#fff8ee', '#a8a8b0'), at: [-.4, .6, .5] }; },
    paint(d, z) { const q = dreary(z); if (park(d, z)) return hash(d, z) < .5 ? hex('#8fc46a') : hex('#9fce74'); return mix(hex('#8b8c9c'), hex('#6c675f'), q); },
    things(a, b, s) {
      const flat = (x0, x1, z0, z1, y, c, glow = .1) => { z0 = Math.max(z0, a); z1 = Math.min(z1, b); if (z1 > z0) s.quad([x0, y, z0], [x0, y, z1], [x1, y, z1], [x1, y, z0], c, glow); }, road = hex('#50526a'), pale = hex('#f4f0e4');
      flat(-11, 11, -62, 432, .04, road); flat(-260, 260, ...CROSS, .05, road); flat(-260, 260, ...CORNER, .05, road);
      for (let z = Math.ceil(a / 12) * 12; z < b; z += 12) if (z > 126 && z < 400) s.quad([-.25, .08, z], [-.25, .08, z + 6], [.25, .08, z + 6], [.25, .08, z], pale, .3);
      if (CROSS[0] >= a && CROSS[0] < b) {
        // Shibuya: stripes on all four sides and two across the middle.
        for (let x = -9.6; x < 10; x += 2.7) for (const z of [78, 120]) s.quad([x, .1, z], [x, .1, z + 7], [x + 1.5, .1, z + 7], [x + 1.5, .1, z], pale, .4);
        for (let z = 87; z < 118; z += 2.9) for (const x of [-19, 12]) s.quad([x, .1, z], [x, .1, z + 1.6], [x + 7, .1, z + 1.6], [x + 7, .1, z], pale, .4);
        for (const q of [-1, 1]) for (let i = 0; i < 13; i++) { const t = (i + .5) / 13, x = q * (-11 + 22 * t), z = 86 + 32 * t, w = 3.4; s.quad([x - w, .12, z - .6], [x - w, .12, z + .7], [x + w, .12, z + .7], [x + w, .12, z - .6], pale, .4); }
      }
      // The pole the squirrel runs up, and the wires along the avenue.
      for (let z = Math.ceil(a / 44) * 44; z < b; z += 44) for (const q of [-1, 1]) { const far = z > 440; if (z < 120 || z > 396 && z < 434 || far && q > 0) continue; const x = far ? 24 + hash(z, 1) * 9 : q * 12.6; if (far && street(x, z)) continue; s.cone(x, 0, z, .36, 10.5, hex('#8a8578'), { sides: 6, top: .26 }); s.box(x, 9.2, z, 3.6, .24, .24, hex('#5c5850')); if (!far) s.quad([x, 9.5, z], [x, 9.62, z], [x, 9.62, z + 44], [x, 9.5, z + 44], DARK, .6); }
      // Trees and grass in the park.
      if (a < -62) { for (let i = 0; i < 26; i++) { const x = (hash(i, a) - .5) * 140, z = a + hash(a, i) * 80; if (z > -66 || Math.abs(x) < 25) continue; const k = 1.5 + hash(i, 3); s.cone(x, 0, z, .5 * k, 3.4 * k, hex('#7a5838'), { sides: 5, top: .3 * k }); s.ball(x, 4.6 * k, z, 2.5 * k, hash(i, 9) < .4 ? hex('#4f9a5c') : hex('#6ab060'), { seed: i }); } flat(-4, 4, -400, -62, .06, hex('#e8d8b0')); }
      // The buildings.
      const rows = [[18, 21], [42, 22], [67, 22], [93, 24], [121, 26]];
      for (let z = Math.ceil((a + .1) / 20) * 20 - 20; z < b - 1; z += 20) { const Z = z + 10; if (Z < a || Z >= b) continue; for (const q of [-1, 1]) for (let r = 0; r < 5; r++) lot(s, q * (rows[r][0] + rows[r][1] / 2 + (Z > 432 ? -12 : 0)), Z, rows[r][1] - 2.4, 17, r, q); if (Z > 432) lot(s, 0, Z, 12, 17, 1, 1); }
      function lot(s, x, z, w, l, r, q) {
        if (park(x, z) || z < -62 && r < 3 || z - l / 2 < CROSS[1] && z + l / 2 > CROSS[0] || z - l / 2 < CORNER[1] && z + l / 2 > CORNER[0] || Math.hypot(x - TOWER[0], z - TOWER[1]) < 34) return;
        if (z > 432 && (street(x, z) || Math.abs(x - 52) < 24 && Math.abs(z - 980) < 24)) return;
        const d = dreary(z), n = hash(x * .37, z), m = hash(z * .7, x), low = z < 84 && r === 0, tall = (low ? 9 + n * 7 : 13 + n * n * 46 + r * 3) * (1 - d) + (5 + n * 5) * d, c = mix(BRIGHT[Math.floor(m * 8)], GRAY[Math.floor(n * 5)], d);
        // Far out there are gaps, with nothing but dirt.
        if (d > .5 && m < .24) return;
        if (d > .55 && n < .6) { s.box(x, 0, z, w * .78, tall, l * .8, c); s.roof(x, tall, z, w * .86, 2.4, l * .9, mix(hex('#4e5260'), hex('#5c4c44'), m)); return; }
        s.box(x, 0, z, w, tall, l, c, { top: mix(c, hex('#ffffff'), .25 * (1 - d)) });
        s.box(x + w * .2, tall, z + 3, 3.4, 2.4, 3.4, mix(hex('#c8ccd8'), hex('#6a6a70'), d)); s.box(x - w * .22, tall, z - 4, 2.4, 1.2, 3, mix(hex('#e8eaf0'), hex('#5c5c62'), d));
        // A band of windows on each floor, on the sides you can see.
        const face = x - q * (w / 2 + .06), g = mix(GLASS, hex('#4c5058'), d); for (let y = low ? 5 : 4.6; y < tall - 1.6; y += 3.6) { const lit = hash(y, x + z) < .25 * (1 - d); s.quad([x - w * .42, y, z - l / 2 - .06], [x - w * .42, y + 1.8, z - l / 2 - .06], [x + w * .42, y + 1.8, z - l / 2 - .06], [x + w * .42, y, z - l / 2 - .06], lit ? WARM : g, lit ? .8 : .25); if (r < 2) s.quad([face, y, z - l * .42], [face, y + 1.8, z - l * .42], [face, y + 1.8, z + l * .42], [face, y, z + l * .42], lit ? WARM : g, lit ? .8 : .25); }
        if (r || z > 404) return;
        // A shop at street level: light, a counter and a striped awning.
        const f = x - q * (w / 2 + .1), out = -q, col = [hex('#e0483a'), hex('#3f8ad0'), hex('#38a068'), hex('#f0a030'), hex('#9a5ad0')][Math.floor(hash(z, x) * 5)];
        s.quad([f, .2, z - 7.6], [f, 3.6, z - 7.6], [f, 3.6, z + 7.6], [f, .2, z + 7.6], hex('#ffe6b0'), .9); s.box(f + out * .7, 0, z, 1.2, 1.5, 12, hex('#a87446'));
        for (let i = 0; i < 8; i++) { const Z = z - 8 + i * 2; s.quad([f, 4.7, Z], [f, 4.7, Z + 2], [f + out * 2.7, 3.7, Z + 2], [f + out * 2.7, 3.7, Z], i % 2 ? pale : col, .3); s.quad([f + out * 2.7, 3.7, Z], [f + out * 2.7, 3.7, Z + 2], [f, 4.7, Z + 2], [f, 4.7, Z], i % 2 ? pale : col, .3); }
        if (z > 60 && z < 160) { const Y = tall * .42; s.quad([x - w * .46, Y, z - l / 2 - .3], [x - w * .46, Y + 7, z - l / 2 - .3], [x + w * .46, Y + 7, z - l / 2 - .3], [x + w * .46, Y, z - l / 2 - .3], col, 1); s.quad([f, Y, z - 7], [f, Y + 7, z - 7], [f, Y + 7, z + 7], [f, Y, z + 7], col, 1); }
      }
      // The department store at the end of the avenue.
      if (b > 440 && a <= 440) { s.box(0, 0, 447, 40, 30, 20, hex('#f0e0d0')); for (let y = 6; y < 27; y += 5) s.quad([-18, y, 436.9], [-18, y + 2.6, 436.9], [18, y + 2.6, 436.9], [18, y, 436.9], GLASS, .4); s.quad([-18, .2, 436.8], [-18, 4.4, 436.8], [18, 4.4, 436.8], [18, .2, 436.8], hex('#ffe6b0'), 1); s.box(0, 4.6, 436, 38, 1, 2.4, hex('#d8342c')); }
      // Tokyo Tower, on the way out.
      if (a <= 980 && b > 980) { const red = hex('#e8502c'); for (const i of [-1, 1]) for (const j of [-1, 1]) { const P = (t, w) => [52 + i * w, t, 980 + j * w]; [[0, 17, 30, 8], [30, 8, 62, 4], [62, 4, 96, 1.4]].forEach(([y, w, Y, W]) => { const A = P(y, w), B = P(Y, W); s.quad(A, B, [B[0] - i * 1.6, Y, B[2]], [A[0] - i * 3, y, A[2]], red, .25); s.quad([A[0] - i * 3, y, A[2]], [B[0] - i * 1.6, Y, B[2]], B, A, red, .25); s.quad(A, B, [B[0], Y, B[2] - j * 1.6], [A[0], y, A[2] - j * 3], red, .25); s.quad([A[0], y, A[2] - j * 3], [B[0], Y, B[2] - j * 1.6], B, A, red, .25); }); } s.box(52, 40, 980, 17, 5, 17, hex('#f4f0e8')); s.box(52, 72, 980, 8, 3, 8, hex('#f4f0e8')); [14, 26, 56].forEach((y, i) => s.box(52, y, 980, [26, 18, 10][i], 1.4, [26, 18, 10][i], red)); s.cone(52, 94, 980, 1, 30, red, { sides: 4 }); }
      // Chimneys where it's dreary.
      for (let z = Math.ceil(a / 190) * 190; z < b; z += 190) if (z > 1290) for (const x of [-46, 70]) { s.cone(x, 0, z + 20, 3.4, 44, hex('#86807c'), { sides: 8, top: 2.2 }); s.cone(x, 37, z + 20, 2.7, 3, hex('#a04438'), { sides: 8, top: 2.6 }); }
    }
  };

  /* ---------- the tower ---------- */
  // Thirty pieces on top of each other, each leaning a bit further than the one below.
  const FLOORS = 30, TALL = 14, part = s => { const c = hex('#1e2032'), g = hex('#39405e'); s.box(0, 0, 0, 26, TALL, 26, c); for (let i = 0; i < 4; i++) { const y = 1 + i * 3.4; for (const q of [-1, 1]) { s.quad([-12, y, q * 13.1], [-12, y + 2, q * 13.1], [12, y + 2, q * 13.1], [12, y, q * 13.1], g, .4); s.quad([q * 13.1, y, -12], [q * 13.1, y + 2, -12], [q * 13.1, y + 2, 12], [q * 13.1, y, 12], g, .4); } } for (const q of [-1, 1]) for (const p of [-1, 1]) s.box(q * 13, 0, p * 13, 1.6, TALL, 1.6, hex('#8a2430')); };
  const crown = s => { const c = hex('#1e2032'), red = hex('#ff3a30'); s.box(0, 0, 0, 30, 2, 30, hex('#8a2430')); s.box(0, 2, 0, 26, 10, 26, c); for (const q of [-1, 1]) { s.quad([-11, 3.4, q * 13.1], [-11, 10, q * 13.1], [11, 10, q * 13.1], [11, 3.4, q * 13.1], hex('#ffc060'), 1); s.quad([q * 13.1, 3.4, -11], [q * 13.1, 10, -11], [q * 13.1, 10, 11], [q * 13.1, 3.4, 11], hex('#ffc060'), 1); } s.box(0, 12, 0, 30, 2, 30, hex('#8a2430')); for (const q of [-1, 1]) { s.cone(q * 10, 14, 0, 4.6, 15, c, { sides: 4, top: 2.6, a: .785 }); s.cone(q * 11.4, 28, 0, 2.7, 15, hex('#8a2430'), { sides: 4, a: .785 }); } s.ball(0, 19, 0, 1.6, red, { glow: 1 }); };
  // How far to the side it has moved at a height, and a drawing of it.
  const lean = (y, t) => 17 * (y / 420) ** 2 * Math.sin(t * 1.25);
  const tower = world => { const a = world.model(part), b = world.model(crown); return t => { for (let i = 0; i <= FLOORS; i++) { const y = i * TALL, x = lean(y, t), tilt = -Math.atan2(lean(y + TALL, t) - x, TALL); world.add(i < FLOORS ? a : b, place(TOWER[0] + x, y, TOWER[1], 0, 0, tilt)); } }; };

  /* ---------- the garbage truck ---------- */
  // It faces along z. The step at the back, where someone stands, is at z -7.
  const truck = s => { const body = hex('#48a8d8'), white = hex('#f4f6f8'), dark = hex('#2a2c3c'); for (const z of [-3.6, 4.4]) for (const q of [-1, 1]) { s.ball(q * 2.3, 1, z, 1.15, dark, { seed: z }); s.ball(q * 2.9, 1, z, .6, hex('#c8ccd8')); } s.box(0, .9, 0, 4.6, .6, 13, dark); s.box(0, 1.4, 4.8, 4.8, 4, 3.6, white, { taper: .96 }); s.quad([-2, 3.4, 6.7], [-1.9, 5, 6.6], [1.9, 5, 6.6], [2, 3.4, 6.7], hex('#7cb4dc'), .4); s.box(0, 1.5, -1, 5, 5.2, 7.8, body, { top: hex('#70c4ec'), glow: .35 }); s.box(0, 3.4, -1, 5.1, .7, 7.9, white, { glow: .4 }); s.box(0, 1.5, -5.4, 4.8, 4.4, 1.8, hex('#3a9ac8'), { taper: .9, glow: .5 }); s.quad([-1.9, 2, -6.34], [-1.8, 4.6, -6.2], [1.8, 4.6, -6.2], [1.9, 2, -6.34], dark, .5); s.box(0, .8, -7, 4.6, .3, 1.6, hex('#f8d038')); for (const q of [-1, 1]) { s.box(q * 2, 1.7, -6.4, .5, .5, .1, hex('#ff5048'), { glow: 1 }); s.box(q * 2.2, 1.2, -6.9, .16, 4.2, .16, hex('#e8e8f0')); } s.box(0, 6.7, -3.6, 1.4, .5, .7, hex('#ffb030'), { glow: 1 }); };

  S.openingCity = { plan, tower, truck, TOWER, lean, dreary, worker, shopper, kid, eater, collector, sign, kite, person };
})();
