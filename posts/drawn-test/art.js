/* The stand-in drawings. Each one is [width, height, how to draw it]. A picture named in swap.js is used instead of these. */
window.ART = (() => {
  const { C, mix, dark, pale, curve, round, rect } = Pen, A = {}, PI = Math.PI, { cos, sin } = Math;
  const grayer = c => mix(c, C.fog, .35);

  /* ---------- people and small things ---------- */
  const figure = back => p => {
    const skin = mix(C.paper, C.wood, .22), top = C.slate, legs = dark(C.fog, .28);
    for (const s of [-1, 1]) { const x = .36 + s * .085; p.shape([[x - .075, .98], [x + .07, .98], [x + s * .02 + .06, 1.5], [x + s * .02 - .06, 1.5]], legs, { way: 1.4 }); p.blob(curve([[x - .07 + s * .03, 1.49], [x + .07 + s * .03, 1.49], [x + .09 + s * .04, 1.58], [x - .09 + s * .04, 1.58]]), pale(C.ink, .12), { line: .024 }); }
    for (const s of [-1, 1]) { const X = v => .36 + s * v; p.blob(curve([[X(.15), .5], [X(.235), .58], [X(.285), .86], [X(.265), 1.01], [X(.2), 1], [X(.19), .8], [X(.14), .68]]), top, { way: 1.3 }); p.oval(X(.236), 1.035, .042, .05, skin, { line: .022 }); }
    p.shape([[.22, .47], [.5, .47], [.55, .62], [.53, 1.03], [.19, 1.03], [.17, .62]], top, { way: 1.2 });
    if (!back) { p.line([[.31, .47], [.36, .55], [.41, .47]], .02); p.hatch(rect(.2, .85, .1, .17)); } else p.hatch(rect(.38, .6, .14, .4));
    p.shape([[.315, .38], [.405, .38], [.41, .49], [.31, .49]], skin, { line: .02 });
    p.blob(curve([[.36, .07], [.5, .13], [.52, .26], [.45, .39], [.36, .43], [.27, .39], [.2, .26], [.22, .13]]), skin);
    const hair = pale(C.ink, .1);
    if (back) p.blob(curve([[.36, .03], [.52, .1], [.545, .26], [.5, .4], [.42, .37], [.36, .42], [.29, .38], [.22, .41], [.175, .26], [.2, .1]]), hair, { way: 1.5 });
    else {
      p.blob(curve([[.36, .025], [.53, .09], [.55, .27], [.5, .24], [.46, .16], [.38, .2], [.33, .15], [.25, .2], [.22, .27], [.17, .26], [.19, .09]]), hair, { way: 1.4 });
      for (const s of [-1, 1]) { p.line([[.36 + s * .065, .255], [.36 + s * .068, .285]], .027); p.line([[.36 + s * .04, .215], [.36 + s * .1, .225]], .015); } p.line([[.355, .29], [.345, .325], [.365, .328]], .013); p.line([[.325, .368], [.39, .364]], .016);
    }
    p.line([[.33, .03], [.29, -.03]], .02); p.line([[.4, .03], [.45, -.02]], .02);
  };
  A.person = [.72, 1.62, figure(false)]; A.personBack = [.72, 1.62, figure(true)];
  A.lamp = [.62, 1.62, p => {
    p.line([[.31, .5], [.325, 1.5]], .045); p.oval(.32, 1.54, .2, .06, dark(C.fog, .4));
    p.shape([[.17, .05], [.47, .04], [.6, .5], [.03, .52]], mix(C.lamp, C.paper, .35), { way: 1.3 }); p.hatch([[.38, .05], [.47, .05], [.6, .5], [.42, .5]], { alpha: .35 }); p.line([[.42, .52], [.43, .74]], .014); p.oval(.43, .76, .02, .025, C.rust, { line: .014 });
  }];
  const sack = white => p => {
    const c = white ? pale(C.fog, .6) : mix(C.ink, C.slate, .32), ink = white ? C.ink : undefined;
    p.blob(curve([[.44, .2], [.62, .27], [.82, .48], [.9, .76], [.8, .93], [.5, .97], [.18, .95], [.05, .8], [.1, .52], [.28, .28]]), c, { way: 1.1 });
    p.shape([[.38, .22], [.24, .05], [.4, .1], [.46, .02], [.52, .11], [.66, .04], [.53, .22]], c, { line: .024 });
    const k = white ? C.ink : pale(C.fog, .1); for (const q of [[[.42, .25], [.34, .42], [.2, .55]], [[.47, .25], [.5, .5], [.44, .66]], [[.52, .26], [.66, .42], [.72, .62]], [[.2, .74], [.34, .8], [.5, .78]], [[.66, .84], [.76, .76], [.79, .66]]]) p.line(curve(q, false), .016, k);
    if (white) { p.hatch(curve([[.6, .5], [.85, .6], [.85, .9], [.6, .93]]), { alpha: .3 }); p.oval(.33, .66, .07, .09, grayer(C.rust), { under: false, line: 0, alpha: .5 }); p.box(.5, .7, .14, .1, grayer(C.slate), { under: false, line: 0, alpha: .5 }); }
  };
  A.bag = [.95, .98, sack(0)]; A['bag:white'] = [.95, .98, sack(1)];
  const tin = color => p => { p.blob(curve([[.05, .03], [.3, .02], [.33, .09], [.3, .17], [.05, .17], [.02, .1]]), color, { way: .1, line: .02 }); p.box(.11, .025, .09, .145, C.paper, { line: 0, under: false }); p.oval(.05, .1, .032, .07, C.fog, { line: .018 }); p.line([[.13, .06], [.18, .13]], .016, color); };
  A.can = [.35, .2, tin(C.rust)]; A['can:slate'] = [.35, .2, tin(C.slate)]; A['can:moss'] = [.35, .2, tin(dark(C.moss, .25))];
  A.chair = [.66, 1.0, p => {
    const c = C.wood; for (const x of [.14, .5]) p.shape([[x, .55], [x + .05, .55], [x + .04, .82], [x, .82]], dark(c, .35), { line: .02 });
    for (const x of [.09, .52]) p.box(x, .03, .055, .6, c, { way: 1.5, line: .024 }); p.box(.07, .07, .52, .1, c, { line: .024 }); p.box(.09, .25, .48, .08, c, { line: .024 });
    p.shape([[.1, .5], [.56, .49], [.63, .68], [.04, .69]], pale(c, .2)); for (const x of [.05, .56]) p.box(x, .7, .055, .27, c, { way: 1.5, line: .024 });
  }];
  // Tipped over, with what's left of the cola in it.
  A.glass = [.56, .3, p => { const o = curve([[.08, .06], [.46, .03], [.5, .15], [.47, .27], [.08, .24], [.05, .15]]); p.fill(o, mix(C.slate, C.paper, .6), { alpha: .6, under: false }); p.fill(curve([[.07, .17], [.3, .18], [.38, .26], [.1, .24]]), cola, { under: false, line: 0 }); p.blob(o, null, { line: .024 }); p.oval(.475, .15, .04, .12, null, { line: .018 }); p.line([[.15, .09], [.34, .075]], .014, C.paper); }];
  const cola = mix(C.ink, C.rust, .28);
  A.cup = [.24, .36, p => { p.line([[.15, .1], [.2, -.05]], .018, C.wood); p.shape([[.03, .08], [.21, .08], [.18, .33], [.06, .33]], C.paper, { line: .02 }); p.box(.05, .15, .14, .09, C.rust, { line: 0, under: false }); p.oval(.12, .08, .09, .03, C.paper, { line: .018 }); }];
  A.mug = [.26, .22, p => { p.oval(.2, .11, .045, .055, null, { line: .022 }); p.shape([[.03, .05], [.18, .05], [.17, .2], [.05, .2]], C.slate, { line: .02 }); p.oval(.105, .05, .075, .026, mix(C.ink, C.lamp, .3), { line: .018 }); }];
  A.comics = [.52, .52, p => { const c = [C.rust, C.fog, C.slate, pale(C.lamp, .2), C.moss, C.paper, C.slate, C.rust]; for (let i = 0; i < 8; i++) { const x = .04 + p.r() * .05; p.box(x, .46 - i * .052, .4, .05, c[i], { line: .018, wash: .6 }); } p.shape([[.09, .02], [.45, .03], [.47, .1], [.05, .1]], pale(C.lamp, .25), { line: .02 }); }];
  A.radio = [.42, .34, p => { p.line([[.34, .1], [.41, -.06]], .016); p.box(.03, .09, .36, .22, C.slate, { line: .024 }); p.oval(.13, .2, .07, .07, dark(C.fog, .5), { line: .018 }); p.box(.24, .14, .11, .05, C.paper, { line: .014 }); p.oval(.3, .25, .025, .025, C.lamp, { line: .013 }); }];
  A.shoes = [.5, .26, p => { for (const x of [.03, .26]) { p.blob(curve([[x, .03], [x + .19, .02], [x + .2, .14], [x + .17, .24], [x + .04, .24], [x, .15]]), C.wood, { line: .022 }); p.blob(curve([[x + .04, .03], [x + .16, .03], [x + .14, .11], [x + .05, .11]]), dark(C.ink, 0), { line: .012 }); } }];
  A.paperball = [.2, .18, p => { p.shape([[.03, .07], [.09, .02], [.16, .04], [.18, .11], [.12, .16], [.05, .15]], C.paper, { line: .02 }); p.line([[.06, .1], [.11, .07], [.14, .12]], .012); }];

  /* ---------- the window ---------- */
  A.window = [2.5, 1.75, p => {
    p.box(0, 0, 2.5, 1.66, dark(C.wood, .3)); const sky = mix(C.fog, C.paper, .35); p.fill(rect(.1, .1, 2.3, 1.46), sky, { way: .1 });
    for (let i = 0; i < 9; i++) { const x = .1 + i * .255, h = .45 + p.r() * .62, c = mix(C.fog, mix(C.slate, C.paper, .25), p.r()); p.g.save(); p.g.beginPath(); p.g.rect(.1, .1, 2.3, 1.46); p.g.clip(); p.box(x, 1.56 - h, .27, h + .1, c, { line: .016, way: 1.5, under: false }); for (let y = 1.63 - h; y < 1.5; y += .12) for (const q of [.05, .15]) p.box(x + q, y, .05, .06, p.r() < .14 ? pale(C.lamp, .3) : dark(c, .28), { line: 0, under: false, wash: 0 }); p.g.restore(); }
    for (const y of [.42, .5, .6]) p.line(curve([[.1, y], [1.2, y + .11], [2.4, y - .03]], false), .012);
    for (const x of [0, 1.2, 2.4]) p.box(x, .02, .1, 1.62, C.wood, { way: 1.5 }); for (const y of [0, .74, 1.56]) p.box(.02, y, 2.46, y === .74 ? .06 : .1, C.wood, { way: 0 }); p.box(-.06, 1.64, 2.62, .1, pale(C.wood, .15));
  }];
  // The round hole, and the cracks around it.
  A.hole = [1.1, 1.1, p => { const o = .55, a = .115, P = (t, r) => [o + cos(t) * r, o + sin(t) * r], crack = dark(C.slate, .55); for (let i = 0; i < 9; i++) { const t = i * .7 + .25, L = .3 + p.r() * .22, q = [P(t, a), P(t + .16, L * .55), P(t + .04, L)]; p.line(q.map(v => [v[0] + .014, v[1] + .01]), .02, C.paper, { over: 0 }); p.line(q, .013, crack, { over: 0 }); if (i % 2) p.line([q[1], P(t + .5, L * .75)], .01, crack, { over: 0 }); } p.shape(Array.from({ length: 13 }, (_, i) => P(i / 13 * 2 * PI, a * (i % 2 ? 1.02 : 1.3))), C.paper, { line: .012, wash: 0 }); p.oval(o, o, a * .92, a * .9, mix(C.ink, C.slate, .45), { line: .024, under: false, miss: .4 }); }];
  A.curtain = [.6, 1.95, p => { const c = mix(C.moss, C.slate, .4), pts = [[.05, .04], [.55, .04], [.5, 1], [.58, 1.88], [.44, 1.92], [.3, 1.87], [.16, 1.92], [.02, 1.87], [.09, 1]]; p.fill(pts, c, { way: 1.5 }); p.line([[.05, .04], [.55, .04]]); p.line(curve([[.05, .04], [.09, 1], [.02, 1.87]], false)); p.line(curve([[.55, .04], [.5, 1], [.58, 1.88]], false)); p.line(curve([[.02, 1.87], [.16, 1.92], [.3, 1.87], [.44, 1.92], [.58, 1.88]], false)); for (const x of [.17, .29, .41]) p.line(curve([[x, .1], [x + .02, .9], [x - .02, 1.84]], false), .018); }];
  A.rail = [3.9, .12, p => { p.line([[.03, .06], [3.87, .06]], .05, dark(C.lamp, .25)); for (const x of [.04, 3.86]) p.oval(x, .06, .04, .05, C.lamp, { line: .016 }); }];

  /* ---------- flat on the floor ---------- */
  const W = 6.6, D = 8;
  A.floor = [W, D, p => {
    p.fill(rect(0, 0, W, D), dark(C.moss, .25), { wash: .4 });
    // Six mats and a half, and the stone by the door where shoes come off.
    for (const [x, y, w, h, across] of [[0, 0, 3.3, 1.6, 1], [3.3, 0, 3.3, 1.6, 1], [0, 1.6, 2.1, 3.3], [2.1, 1.6, 2.3, 3.3], [4.4, 1.6, 2.2, 3.3], [0, 4.9, 3.3, 1.55, 1], [3.3, 4.9, 3.3, 1.55, 1], [0, 6.45, 3.55, 1.55, 1]]) {
      const c = mix(C.moss, p.r() < .5 ? C.paper : C.wood, .05 + p.r() * .12); p.fill(rect(x + .03, y + .03, w - .06, h - .06), c, { way: across ? 0 : PI / 2, page: 'floor', wash: 1.5, miss: 1.3 });
      for (let k = .12; k < (across ? h : w) - .06; k += .075) if (p.r() < .55) { const a = p.r() * .45, b = 1 - p.r() * .45; p.line(across ? [[x + w * a, y + k], [x + w * b, y + k]] : [[x + k, y + h * a], [x + k, y + h * b]], .009, dark(C.moss, .42), { over: 0 }); }
      for (const q of [0, 1]) { const r = across ? rect(x + .02, y + q * (h - .09) + .01, w - .04, .07) : rect(x + q * (w - .09) + .01, y + .02, .07, h - .04); p.fill(r, mix(C.ink, C.slate, .35), { under: false, wash: .5 }); } p.shape(rect(x, y, w, h), null, { line: .022 });
    }
    p.fill(rect(3.55, 6.45, 3.05, 1.55), dark(C.fog, .2)); for (let i = 0; i < 6; i++) for (let j = 0; j < 3; j++) p.box(3.58 + i * .505, 6.72 + j * .43, .49, .41, mix(C.fog, p.r() < .5 ? C.slate : C.paper, .25), { line: .016 }); p.box(3.55, 6.45, 3.05, .22, C.wood);
  }, 125];
  // The cola that ran out of the glass, and the foam on it.
  A.spill = [1.9, 1.9, p => { p.blob(curve([[1.75, .35], [1.45, .5], [1.5, .85], [1.25, 1.1], [1.3, 1.5], [.95, 1.7], [.6, 1.55], [.3, 1.6], [.12, 1.25], [.3, .95], [.2, .6], [.55, .4], [.85, .5], [1.1, .2], [1.5, .15]]), cola, { under: false, alpha: .88 }); const K = C.paper; for (let i = 0; i < 42; i++) { const a = p.r() * 6.3, d = Math.sqrt(p.r()) * .55, r = .035 + p.r() * .075; p.oval(.72 + cos(a) * d, .98 + sin(a) * d * .9, r, r * .85, i % 4 ? K : mix(K, C.wood, .25), { line: .015, wash: 0 }); } p.line(curve([[1.55, .3], [1.35, .6], [1.3, .9]], false), .02, pale(cola, .35)); }];
  A.foam = [.8, 1.2, p => { for (let i = 0; i < 34; i++) { const u = p.r(), v = p.r(), r = .045 + p.r() * .08; p.oval(.14 + (1 - (1 - u) ** 1.6) * .54, .12 + v * .95, r, r * .85, i % 4 ? C.paper : mix(C.paper, C.wood, .25), { line: .016, wash: 0 }); } }];
  A.sheet = [.5, .62, p => { p.shape([[.03, .05], [.44, .02], [.47, .57], [.06, .6]], C.paper, { line: .018 }); for (let i = 0; i < 6; i++) p.line([[.1, .13 + i * .07], [.38 - p.r() * .13, .12 + i * .07]], .01); }];
  A.pizza = [.95, .9, p => { p.box(.04, .04, .86, .8, mix(C.paper, C.wood, .3)); p.oval(.47, .44, .31, .3, mix(C.wood, C.lamp, .4), { line: .02 }); for (let i = 0; i < 6; i++) { const a = i * 1.1; p.oval(.47 + cos(a) * .18, .44 + sin(a) * .17, .05, .045, C.rust, { line: .012 }); } p.shape([[.47, .44], [.84, .3], [.84, .62]], dark(C.paper, .12), { line: .016 }); }];
  A.clothes = [1, .8, p => { const c = C.slate; p.blob(curve([[.1, .3], [.3, .08], [.5, .15], [.72, .05], [.92, .3], [.8, .5], [.86, .7], [.5, .74], [.3, .66], [.12, .7], [.04, .5]]), c); for (const q of [[[.3, .15], [.4, .35], [.3, .6]], [[.7, .15], [.6, .4], [.72, .62]], [[.45, .3], [.56, .36]]]) p.line(curve(q, false), .018); }]; A['clothes:rust'] = [1, .8, p => { p.blob(curve([[.06, .36], [.28, .12], [.6, .2], [.9, .12], [.95, .42], [.7, .6], [.4, .72], [.14, .62]]), grayer(C.rust)); p.line(curve([[.3, .2], [.46, .4], [.36, .62]], false), .018); p.line(curve([[.62, .28], [.74, .44]], false), .018); }];
  A.shadow = [1, .5, p => { const o = round(.5, .25, .48, .22); p.fill(o, C.ink, { alpha: .16, under: false, wash: 0, miss: 1 }); p.hatch(o, { way: -.5, gap: .05, wide: .018, alpha: .4 }); }];
  A.sun = [1.1, 1.5, p => { const o = round(.55, .75, .48, .68); p.fill(o, mix(C.paper, C.lamp, .4), { alpha: .5, under: false, wash: 0 }); p.hatch(o, { way: -1.2, gap: .07, wide: .028, alpha: .5, color: C.paper }); }];
  A.glow = [3.4, 3, p => { const o = round(1.7, 1.5, 1.55, 1.35); p.fill(o, C.lamp, { alpha: .3, under: false, wash: 0, miss: 3 }); p.fill(round(1.7, 1.45, 1, .85), C.lamp, { alpha: .25, under: false, wash: 0, miss: 3 }); p.hatch(o, { way: -.7, gap: .11, wide: .04, alpha: .32, color: mix(C.lamp, C.paper, .4) }); }, 110];
  A.mark = [.6, .6, p => { p.oval(.3, .3, .2, .19, null, { line: .035 }); p.line([[.24, .24], [.36, .36]], .03); p.line([[.36, .24], [.24, .36]], .03); }];

  /* ---------- walls ---------- */
  const wall = mix(C.fog, C.paper, .38), H = 2.5;
  const plain = (w, posts) => p => { p.fill(rect(0, 0, w, H), wall, { way: 1.45, page: 'wall', wash: 1.3 }); p.fill(rect(0, H - .3, w, .3), dark(wall, .17), { under: false, way: 0 }); p.line([[0, H - .3], [w, H - .3]], .022); for (const x of posts) p.box(x - .07, 0, .14, H, dark(C.wood, .22), { way: 1.5, line: .026 }); p.box(0, .0, w, .12, dark(C.wood, .22), { way: 0 }); p.shape(rect(0, 0, w, H), null); for (let i = 0; i < 6; i++) { const x = p.r() * w, y = .4 + p.r() * 1.5; p.line([[x, y], [x + .06, y + .14], [x + .03, y + .24]], .01, dark(wall, .35)); } };
  A.wallBack = [W, H, p => { plain(W, [.07, 4.55, W - .07])(p); for (let x = 4.66; x < 6.4; x += .2) for (let y = 1.02; y < 1.6; y += .2) p.box(x, y, .19, .19, p.r() < .2 ? mix(C.slate, C.paper, .6) : C.paper, { line: .01, wash: .5 }); }, 150];
  A.wallSide = [D, H, plain(D, [.07, 3.9, 6.4, D - .07]), 110];
  A.top = [1, .16, null];
  A.topLong = [W + .4, .2, p => p.box(0, 0, W + .4, .18, pale(C.fog, .7)), 110]; A.topSide = [.2, D + .2, p => p.box(0, 0, .18, D + .2, pale(C.fog, .7)), 110]; delete A.top;
  // The wall by the door is cut low, so the room can be seen.
  A.near = [W + .4, .4, p => { p.box(0, .1, 4.25, .3, dark(wall, .1)); p.box(5.55, .1, 1.45, .3, dark(wall, .1)); p.box(0, 0, 4.25, .12, pale(C.fog, .7)); p.box(5.55, 0, 1.45, .12, pale(C.fog, .7)); p.hatch(rect(0, .12, 4.25, .28), { alpha: .35, gap: .09 }); p.hatch(rect(5.55, .12, 1.45, .28), { alpha: .35, gap: .09 }); p.box(4.25, .22, 1.3, .18, dark(C.slate, .3)); for (const x of [4.17, 5.5]) p.box(x, .0, .14, .4, dark(C.wood, .22)); }, 120];

  /* ---------- simple solid things: a front, a top and the side that shows ---------- */
  const plank = (w, h, c, way = 0) => p => p.box(0, 0, w, h, c, { way });
  A.futonTop = [1.85, 3, p => { p.box(0, 0, 1.85, 3, C.paper, { page: 'cloth', wash: .6 }); p.blob(curve([[.35, .12], [1.45, .1], [1.52, .5], [1.42, .62], [.4, .64], [.3, .5]]), pale(C.fog, .7)); p.line(curve([[.5, .3], [.9, .42], [1.3, .3]], false), .014); const q = [[-.02, .95], [.5, .82], [1.1, .95], [1.5, .84], [1.87, .98], [1.88, 3.02], [-.03, 3.02]]; p.fill(q, C.slate, { way: 1.4, page: 'cloth', wash: 1.5 }); for (let x = .3; x < 1.8; x += .36) p.line([[x, 1], [x + .03, 2.95]], .03, dark(C.slate, .3), { over: 0 }); p.line(curve(q.slice(0, 5), false)); p.line(q.slice(4, 7).concat([q[0]])); for (const k of [[[.5, 1.3], [.7, 1.7], [.6, 2.2]], [[1.3, 1.1], [1.15, 1.5], [1.3, 1.8]], [[.2, 2.5], [.6, 2.4], [.9, 2.6]]]) p.line(curve(k, false), .018); }, 160];
  A.futonFront = [1.85, .22, plank(1.85, .22, dark(C.slate, .15))]; A.futonSide = [3, .22, p => { p.box(0, 0, 3, .22, dark(C.slate, .2)); p.box(2.05, 0, .95, .22, C.paper); }];
  A.tableTop = [1.9, 1.2, p => { p.box(0, 0, 1.9, 1.2, C.wood, { page: 'wood', wash: 1.5 }); for (const y of [.28, .55, .9]) p.line(curve([[.1, y], [.9, y + .05], [1.8, y - .02]], false), .012); p.oval(.75, .5, .09, .08, null, { line: .012 }); }];
  A.tableFront = [1.9, .62, p => { for (const x of [.03, 1.74]) p.box(x, .1, .13, .52, dark(C.wood, .15), { way: 1.5 }); p.box(0, 0, 1.9, .12, dark(C.wood, .2)); }];
  A.tableDark = [1.8, 1.1, p => { const o = rect(.03, .03, 1.74, 1.04); p.fill(o, C.ink, { alpha: .3, under: false, wash: 0 }); p.hatch(o, { alpha: .45 }); }];
  A.chestFront = [1.1, .8, p => { p.box(0, 0, 1.1, .8, C.wood, { page: 'wood' }); for (const y of [.06, .42]) { p.box(.06, y, .98, .31, pale(C.wood, .15)); p.line([[.48, y + .15], [.62, y + .15]], .035); } p.box(.1, .33, .5, .1, C.slate, { line: .02 }); }]; A.chestTop = [1.1, .9, p => p.box(0, 0, 1.1, .9, pale(C.wood, .22), { page: 'wood' })]; A.chestSide = [.9, .8, plank(.9, .8, dark(C.wood, .22))];
  A.counterFront = [1.85, 1, p => { p.box(0, 0, 1.85, 1, pale(C.fog, .5)); for (const x of [.06, .66, 1.26]) { p.box(x, .14, .54, .76, pale(C.fog, .72)); p.line([[x + .4, .22], [x + .4, .36]], .028); } p.hatch(rect(1.3, .5, .5, .4), { alpha: .25 }); }];
  A.counterTop = [1.85, .8, p => { p.box(0, 0, 1.85, .8, C.fog); p.blob(curve([[.75, .2], [1.45, .19], [1.48, .62], [.73, .64]]), dark(C.fog, .35)); p.oval(1.1, .44, .2, .1, C.paper, { line: .018 }); p.oval(1.2, .36, .16, .08, C.slate, { line: .018 }); p.box(.1, .2, .32, .22, C.lamp, { line: .02 }); p.line([[1.1, .0], [1.1, .24]], .045, dark(C.fog, .3)); }]; A.counterSide = [.8, 1, plank(.8, 1, dark(C.fog, .12))];
  A.shelf = [1.8, .5, p => { p.box(0, .36, 1.8, .09, C.wood); p.box(.15, .08, .22, .28, dark(C.moss, .2), { line: .022 }); p.box(.5, .15, .24, .21, C.rust, { line: .022 }); p.oval(1.35, .27, .16, .08, C.paper, { line: .02 }); p.oval(1.35, .17, .1, .06, C.paper, { line: .02 }); p.oval(1.35, .09, .05, .045, C.lamp, { line: .018 }); }];
  A.tvFront = [.95, .85, p => { p.box(0, 0, .95, .85, dark(C.fog, .55)); p.box(.06, .07, .64, .6, mix(C.ink, C.slate, .4), { line: .024 }); p.line([[.14, .2], [.3, .12]], .018, C.fog); for (const y of [.16, .33]) p.oval(.82, y, .05, .05, C.lamp, { line: .016 }); for (let i = 0; i < 4; i++) p.line([[.76, .46 + i * .05], [.89, .46 + i * .05]], .012, C.fog); }]; A.tvTop = [.95, .6, p => { p.box(0, 0, .95, .6, dark(C.fog, .42)); p.line([[.5, .4], [.2, .05]], .02); p.line([[.5, .4], [.78, .08]], .02); }]; A.tvSide = [.6, .85, plank(.6, .85, dark(C.fog, .65))];
  // The closet: doors pushed back, and clothes piled up where the door should shut.
  A.closetSide = [2.3, 1.55, p => { p.box(0, 0, 2.3, 1.55, mix(C.ink, C.wood, .3), { wash: .6 }); p.box(0, 0, 1.05, 1.55, pale(C.fog, .6), { way: 1.5 }); p.box(.06, .5, .93, .3, C.slate, { line: .016 }); p.oval(.88, .95, .05, .06, C.ink, { line: .012 }); const c = [C.slate, C.paper, C.rust, C.moss, C.fog, C.lamp, C.slate, C.paper]; for (const [x, n] of [[1.12, 5], [1.68, 8]]) for (let i = 0; i < n; i++) p.blob(curve([[x, 1.5 - i * .14], [x + .03, 1.39 - i * .14], [x + .48, 1.38 - i * .14], [x + .54, 1.5 - i * .14]]), c[(i * 3 + n) % 8], { line: .02 }); p.box(0, 0, 2.3, .1, C.wood); p.box(1.02, .05, .1, 1.5, C.wood, { way: 1.5 }); }, 150];
  A.closetFront = [.95, 1.55, plank(.95, 1.55, dark(wall, .14), 1.5)]; A.closetTop = [.95, 2.3, p => p.box(0, 0, .95, 2.3, pale(C.wood, .2), { page: 'wood', way: 1.5 })];
  const card = mix(C.wood, C.paper, .42); A.cartonFront = [.85, .5, p => { p.box(0, 0, .85, .5, card); p.box(.36, 0, .13, .16, C.paper, { line: .014 }); p.line([[.1, .36], [.24, .36]], .016); p.line([[.17, .3], [.17, .42]], .016); }]; A.cartonTop = [.85, .55, p => { p.box(0, 0, .85, .55, pale(card, .25)); p.box(.36, 0, .13, .55, C.paper, { line: .014 }); p.line([[0, .27], [.85, .28]], .018); }]; A.cartonSide = [.55, .5, plank(.55, .5, dark(card, .2))];
  return A;
})();
