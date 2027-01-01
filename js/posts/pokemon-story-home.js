/* Story, chapter 1: the flat in 3D. How it plays is in pokemon-story-small.js, and what the story does here is S.homeBeats in
   pokemon-story-1.js. The drawn room there is still used without WebGL, and by the opening.
   x goes right, y up, and z from the front door (-10) to the window (50). */
(() => {
  const S = PokemonStory, M = PokemonMinis, W3 = PokemonWorld, { hex, mix, hold, hash, place } = W3, { H, kit, made, slab, unit, stretch, ZERO } = S.small, { sin, cos, PI, hypot, abs, min, max } = Math, say = Math.random;
  const flat = S.scenes.home.run;

  /* ---------- the room ---------- */
  const X = 24, Z0 = -10, Z1 = 50, TOP = 30, TABLE = 7.4, WIN = { x0: -12, x1: 6, y0: 8, y1: 25 }, HOLE = [1.4, 18.6], PHONE = [-3.4, 16.4];
  // What can be stood on or is in the way. soft: it bounces.
  // Things that move: two drawers, the vacuum and the fridge door.
  const DRAWERS = [{ id: 'low', x0: -16, x1: -11.4, z0: 38.8, z1: 42, y1: 2.5, on: () => out > .5 }, { id: 'high', x0: -16, x1: -13.6, z0: 38.8, z1: 42, y1: 4.5, on: () => out > .5 }], VAC = { id: 'vac', x0: 0, x1: 0, z0: 0, z1: 0, y1: .95, dx: 0, dz: 0 }; let out = 0, hasBoard = false;
  const SOLIDS = [
    ...DRAWERS, VAC, { x0: -4, x1: 2, z0: 2.8, z1: 6, y1: 3.4 }, { id: 'tv', x0: 19.6, x1: 24, z0: 3, z1: 9.6, y1: 7.6 }, { id: 'fridge', x0: 18.8, x1: 24, z0: 38.4, z1: 42.4, y1: 7.4 }, { id: 'toaster', x0: 20, x1: 23, z0: 43.2, z1: 45.4, y1: 11.1 }, { id: 'radio', x0: -23.6, x1: -20.8, z0: 38.8, z1: 41.4, y1: 7.4 },
    { id: 'futon', x0: -20.5, x1: -7, z0: 3, z1: 25, y1: 1.6 }, { x0: -21, x1: -7.8, z0: 3.4, z1: 17.8, y1: 2.75, soft: .3 }, { id: 'pillow', x0: -18, x1: -9.6, z0: 20, z1: 24.6, y1: 3, soft: .5 },
    { x0: -6.4, x1: -2.6, z0: 28, z1: 32, y1: 2.6 }, { x0: -6.2, x1: -2.4, z0: 32.4, z1: 36.4, y1: 5.1 },
    { id: 'table', x0: -2, x1: 12.5, z0: 22, z1: 35, y0: 6.2, y1: TABLE }, ...[[-1, 23], [11.5, 23], [-1, 34], [11.5, 34]].map(([x, z]) => ({ x0: x - .9, x1: x + .9, z0: z - .9, z1: z + .9, y1: 6.3 })),
    { id: 'clock', x0: -15, x1: -10.2, z0: 25.7, z1: 28.5, y1: 3.2 },
    { id: 'chest', x0: -24, x1: -16, z0: 38.5, z1: 50, y1: 5 }, { id: 'sill', x0: -13, x1: 7, z0: 47.4, z1: 50, y1: 8 },
    { id: 'counter', x0: 10, x1: 24, z0: 42.6, z1: 50, y1: 9 }, { id: 'sponge', x0: 11, x1: 14.2, z0: 43.4, z1: 45.6, y0: 9, y1: 10.2, soft: 1 }, { x0: 19.9, x1: 22.1, z0: 46.9, z1: 49.1, y0: 17, y1: 19.9 }, { id: 'shelf', x0: 10, x1: 24, z0: 46.4, z1: 50, y0: 16.4, y1: 17 },
    { x0: 16, x1: 24, z0: 26, z1: 38, y1: 30 }, { x0: 16, x1: 24, z0: 11.2, z1: 12, y1: 30 },
    { x0: 17.4, x1: 23.6, z0: 12.6, z1: 16.6, y1: 3 }, { x0: 17.4, x1: 23.6, z0: 16.8, z1: 21, y1: 5.9 }, { x0: 17.4, x1: 23.6, z0: 21.2, z1: 25.6, y1: 8.8 }, { id: 'upper', x0: 16.4, x1: 24, z0: 12, z1: 19.6, y0: 10.9, y1: 11.7 },
    { x0: 12.4, x1: 16.6, z0: 14, z1: 20, y1: 1.3 },
    { x0: -22.5, x1: -15.5, z0: Z0, z1: -5, y1: 5.5 }, { x0: -8.1, x1: -2.7, z0: Z0, z1: -5, y1: 4 }, { x0: -22.2, x1: -16.6, z0: Z0, z1: -5, y1: 9.9 },
    { id: 'board', x0: 2.5, x1: 11.5, z0: 9.1, z1: 12.9, y1: 2.3, on: () => hasBoard }, { id: 'step', x0: 5, x1: 24, z0: -3, z1: -2, y1: .7 }
  ];
  const BAGS = [[-19, 33.4, 4.3, 4.3, 0, 0], [-20, 45, 3.5, 3.6, 5, 1], [-9.6, 43.6, 3.8, 4, 0, 0], [-2, 44.6, 3.1, 3.2, 0, 1], [6.6, 42, 3.5, 3.9, 0, 0], [-11, -6.2, 3.7, 3.8, 0, 1], [-15.6, 1, 2.4, 2.4, 0, 1], [1.2, -7, 2.8, 2.9, 0, 0]].map(([x, z, r, h, y0, white]) => ({ x, z, r, h, y0, white, soft: 1, sq: 0, sv: 0 }));
  const WET = [[-8, 6, 3.4], [-5.4, 9.4, 3], [-4.2, 12.6, 2.4], [-9, 2.6, 2.2]];

  function build(world, W, R) {
    const can = color => b => b.lathe(0, 0, 0, [[.8, -1.55], [1, -1.35], [1, 1.25], [.78, 1.5], [.78, 1.56]], (j, i) => i < 0 || j !== 1 ? H.steel : i === 1 ? H.white : color, { axis: 'x', n: 10 });
    W('floor', b => {
      // Six mats, the way they're laid in a real room, with the weave drawn in strips.
      b.floor(-X, Z0, X, Z1, H.edge, 0);
      for (const [x0, z0, x1, z1, across] of [[-24, -10, 0, 2], [-24, 2, -8, 26], [-8, 2, 8, 26], [8, 2, 24, 26, 0], [-24, 26, 0, 38, 1], [0, 26, 24, 38, 1], [-24, 38, 0, 50, 1], [0, 38, 24, 50, 1], [0, -2, 24, 2, 1]]) { const e = .55, n = Math.round((across ? z1 - z0 : x1 - x0) / .8); for (let i = 0; i < n; i++) { const q = i / n, r = (i + 1) / n, c = i % 2 ? H.mat : H.mat2; if (across) b.floor(x0, z0 + e + (z1 - z0 - 2 * e) * q, x1, z0 + e + (z1 - z0 - 2 * e) * r, c); else b.floor(x0 + e + (x1 - x0 - 2 * e) * q, z0, x0 + e + (x1 - x0 - 2 * e) * r, z1, c); } }
      b.spill(3.4, 7, 2.6, mix(H.mat2, H.wood, .3), .04, 5); b.spill(3.4, 7, 1.7, mix(H.mat, H.wood, .16), .05, 8);
      // Where shoes come off.
      for (let x = 5; x < 24; x += 3.8) for (let z = -10; z < -3; z += 3.5) b.floor(x, z, min(24, x + 3.8), min(-3, z + 3.5), (x * 10 + z * 2 | 0) % 2 ? H.stone : H.stone2, .05);
      b.box(14.5, 0, -2.5, 19, .7, 1, H.wood2, { top: H.wood });
      for (const [x, a] of [[9, .2], [11.6, -.12]]) { b.puff(x, .1, -6.4, 2, .6, 5, H.wood2, { a }); b.puff(x + .2 * sin(a), .5, -4.9, 2.2, 1.3, 2.2, H.red, { a }); }
      // The spilled cola, and the foam on it.
      WET.forEach(([x, z, r], i) => b.spill(x, z, r * 1.25, H.cola, .07 + i * .004, i + 3));
      for (let i = 0; i < 46; i++) { const [x, z, r] = WET[i % 4], a = hash(i, 2) * 6.3, d = r * hash(i, 5) ** .6, q = .35 + hash(i, 8) * .75; b.puff(x + cos(a) * d, 0, z + sin(a) * d, q * 2, q * 1.1, q * 2, i % 4 ? H.foam : H.tan, { pow: 1, n: 7, m: 4, line: .05 }); }
      // Flat garbage.
      for (const [x, z, a, c] of [[-3, 1, .4, H.white], [4, 18, -.5, H.white], [11, 38.6, .2, H.cream], [-12, 36, .9, H.white], [13.4, 7.4, -.3, H.white], [-3, 38.5, .3, H.cream]]) b.box(x, .06, z, 2.7, .05, 3.6, c, { a, line: .05 });
      b.box(8.4, .05, 20, 6, .7, 6, H.cream, { a: .5 }); b.box(8.4, .76, 20, 4.2, .05, 4.2, H.red, { a: .5, line: 0 });
      b.box(-1, .05, 38, 4.4, .8, 3, H.ink, { a: -.4, top: hex('#3d3852') }); b.box(-1, .86, 38, 3.6, .1, 2.2, H.red, { a: -.4, line: 0 }); for (const q of [-.2, .3]) b.box(-.4 + q, 1, 38.2 + q, 5.4, .16, .2, H.tan, { a: -.1 + q, line: .05 });
      for (const [x, z, a] of [[1, 12.6, .3], [4.4, 38.6, 1.2]]) { b.box(x, 0, z, 2.8, .5, 3.8, H.sky, { a, top: H.gold }); }
      for (const [x, z, c] of [[13.4, 24, H.pink], [17, 40, H.sky], [13, 11.2, H.green]]) b.puff(x, 0, z, 4, .7, 3, c, { rough: .5, a: x });
    });
    W('bed', b => {
      b.puff(-13.75, 0, 14, 13.6, 1.7, 22, H.white, { pow: .2, n: 16 }); b.puff(-13.8, 1.1, 22.3, 8.6, 2.2, 5, H.cream, { pow: .5 });
      b.puff(-14.4, 1.2, 10.6, 13.8, 1.6, 15, (j, i) => j > 3 && (i + 1) % 4 < 2 ? H.blue2 : H.blue, { pow: .32, n: 20, rough: .1, a: .06 });
      for (let i = 0; i < 26; i++) { const q = .35 + hash(i, 1) * .6, d = hash(i, 3); b.puff(-8 - d * 4.6, 2.3 + hash(i, 6) * .3, 4.5 + hash(i, 4) * 7 * (1 - d * .5), q * 2, q * 1.2, q * 2, i % 4 ? H.foam : H.tan, { pow: 1, n: 8, m: 4, line: .06 }); }
    });
    // Tipped over, with the mouth toward the bed.
    W('glass', b => b.lathe(-1, 1.75, 4.4, [[1.45, -3], [1.45, -2.7], [1.75, 2.8]], H.glass, { axis: 'x', a: PI + .25, n: 14 }));
    W('cola', b => { b.lathe(-1, 1.3, 4.4, [[1.05, -2.5], [1.15, 1.5]], H.cola, { axis: 'x', a: PI + .25, line: 0 }); });
    W('table', b => { b.box(5.25, 6.2, 28.5, 14.9, 1.2, 13.4, H.wood2, { top: H.wood, line: .13 }); for (let i = 1; i < 6; i++) b.box(5.25, 7.41, 22 + i * 2.2, 14.1, .02, .1, H.wood2, { line: 0 }); b.box(5.25, 5.3, 23.3, 12, .9, .7, H.wood2); b.box(5.25, 5.3, 33.7, 12, .9, .7, H.wood2); for (const [x, z] of [[-1, 23], [11.5, 23], [-1, 34], [11.5, 34]]) b.box(x, 0, z, 1.7, 6.2, 1.7, H.wood2, { line: .12 });
      b.lathe(10.2, TABLE, 32.6, [[1.2, 0], [1.6, 2.6], [1.7, 2.7]], (j, i) => i % 4 < 2 ? H.red : H.white, { n: 12 }); b.box(10.4, TABLE + 1, 32.2, .18, 3.6, .18, H.tan, { tip: .4, line: .05 });
      // Two piles of comics to climb up on.
      const pile = (x, z, n, h, seed) => { for (let i = 0; i < n; i++) b.box(x + (hash(i, seed) - .5) * .5, i * h, z + (hash(seed, i) - .5) * .5, 3.7, h - .03, 3.9, [H.red, H.sky, H.gold, H.green, H.plum, H.pink][(i + seed) % 6], { a: (hash(i, seed + 2) - .5) * .22, line: .06 }); }; pile(-4.5, 30, 4, .65, 1); pile(-4.3, 34.4, 8, .64, 4); });
    W('mug', b => { b.lathe(0, 0, 0, [[1, 0], [1.1, .2], [1.1, 2], [1.15, 2.1]], H.cream, { n: 12 }); b.lathe(0, .9, 0, [[1.12, 0], [1.12, .5]], H.sky, { line: 0 }); b.box(1.5, .5, 0, .8, .35, .4, H.cream); b.box(1.5, 1.4, 0, .8, .35, .4, H.cream); b.box(1.8, .5, 0, .35, 1.25, .4, H.cream); });
    W('tea', b => b.lathe(0, 2, 0, [[.95, 0], [.95, .14]], hex('#9ab04a'), { line: 0 }));
    W('scissors', b => { b.box(0, 0, 1.1, .36, .2, 3, H.steel, { a: .18 }); b.box(0, .1, 1.1, .36, .2, 3, H.steel, { a: -.18 }); for (const q of [-1, 1]) b.lathe(q * .6, 0, -1, [[.62, 0], [.62, .32]], H.red, { n: 10 }); for (const q of [-1, 1]) b.lathe(q * .6, .33, -1, [[.3, 0], [.3, .02]], H.ink, { line: 0 }); });
    // Each wall goes away when the camera is behind it.
    W('back', b => { wall(b, [[-24, 24, 0, TOP]], 0); b.box(14, 0, Z0 + .3, 12.4, 20, .9, H.post2); b.box(14, 0, Z0 + .5, 10.8, 19.2, .9, H.door, { line: .1 }); b.box(14, 11, Z0 + 1.1, 8.6, 6.6, .3, H.door2); b.box(14, 8, Z0 + 1.1, 4, .7, .4, H.steel); b.box(18.2, 8.6, Z0 + 1.3, .8, 2.6, .5, H.gold); b.lathe(14, 14.4, Z0 + 1.3, [[.35, 0], [.35, .3]], H.ink, { axis: 'x', a: PI / 2 });
      for (const [x, y, w, h, c] of [[-19, 0, 7, 5.5, H.tan], [-19.4, 5.5, 5.6, 4.4, H.cream], ]) { b.box(x, y, -7.4, w, h, 4.6, mix(c, H.wood, .28)); b.box(x, y + h, -7.4, 1, .03, 4.6, H.cream, { line: 0 }); } });
    W('left', b => { wall(b, [[Z0, Z1, 0, TOP]], 1);
      b.box(-20, 0, 44.2, 8, 5, 11.4, H.wood2, { top: H.wood, line: .11 }); for (let i = 0; i < 3; i++) for (const y of [.5, 2.7]) { if (!i) { b.box(-15.95, y, 40.4, .2, 1.8, 3.3, H.ink, { line: 0 }); continue; } b.box(-15.95, y, 40.4 + i * 3.8, .2, 1.8, 3.3, H.wood); b.box(-15.75, y + .7, 40.4 + i * 3.8, .3, .4, 1.1, H.ink, { line: 0 }); } });
    W('front', b => {
      const { x0, x1, y0, y1 } = WIN; wall(b, [[-24, x0, 0, TOP], [x1, 24, 0, TOP], [x0, x1, 0, y0], [x0, x1, y1, TOP]], 2);
      b.box(-3, y0 - .9, Z1 - 1.2, 20, .9, 2.8, H.wood2, { top: H.wood, line: .11 }); b.box(-3, y1, Z1, 20, 1, 1.4, H.post); for (const x of [x0 - .5, x1 + .5]) b.box(x, y0, Z1, 1, y1 - y0, 1.4, H.post); b.box(-3, y0 + 11.4, Z1 + .2, 18, .5, .5, H.post2, { line: .05 });
      // Curtain rail.
      b.lathe(-3, y1 + 1.6, Z1 - 1.4, [[.25, -13.5], [.25, 13.5]], H.gold, { axis: 'x', n: 8 });
    });
    W('kitchen', b => {
      b.box(17, 0, 46.6, 14, 8.3, 6.6, H.cream); b.box(17, 8.3, 46.3, 14.2, .7, 7.4, H.steel, { line: .1 }); for (const x of [12.3, 17, 21.7]) { b.box(x, .8, 43.1, 4.2, 6.8, .3, H.white); b.box(x + 1.4, 6, 42.9, .9, .4, .4, H.steel2, { line: .05 }); }
      b.box(18, 9.01, 45.8, 5, .03, 4, H.steel2, { line: 0 }); b.box(18, 9.05, 45.8, 4.2, .03, 3.2, hex('#7c8a9a'), { line: 0 }); b.lathe(18, 9, 48.9, [[.5, 0], [.4, .4], [.3, 4]], H.steel); b.box(18, 12.8, 47.6, .5, .5, 3, H.steel); b.box(18, 12, 46.3, .5, .9, .5, H.steel); b.lathe(19.3, 9, 48.9, [[.5, 0], [.5, .9]], H.red);
      b.box(17, 16.4, 48.2, 14, .6, 3.6, H.wood2, { top: H.wood }); for (const x of [11, 23]) b.box(x, 14.6, 48.8, .5, 1.8, 2.2, H.wood2); b.lathe(12, 17, 48, [[1, 0], [1, 2.4], [.8, 2.7]], H.green); b.lathe(14.6, 17, 48.2, [[1.1, 0], [1.1, 1.7], [1.2, 2]], H.red);
      for (let x = 10; x < 24; x += 1.75) for (let y = 9.2; y < 16; y += 1.75) b.flat([x + .08, y, Z1 - .12], [x + .08, y + 1.6, Z1 - .12], [x + 1.67, y + 1.6, Z1 - .12], [x + 1.67, y, Z1 - .12], hash(x, y) < .2 ? hex('#c8dce0') : hex('#dfeaea'));
      // Rice cakes with an orange on top, on the counter for New Year's.
      b.box(14.9, 9, 48.6, 2.6, .5, 2.2, H.tan); b.puff(14.9, 9.5, 48.6, 2.6, 1, 2.2, H.white, { pow: .8 }); b.puff(14.9, 10.4, 48.6, 1.9, .8, 1.6, H.white, { pow: .8 }); 
    });
    W('drawer', b => { b.box(0, 0, 0, 4.6, 1.8, 3.2, H.wood, { top: H.wood2 }); b.box(0, 1.81, 0, 4, .02, 2.6, hex('#4a3020'), { line: 0 }); b.box(2.35, .7, 0, .3, .4, 1.1, H.ink, { line: 0 }); b.puff(-.6, 1.3, .3, 2.6, .8, 2, H.pink, { line: .05 }); });
    W('orange', b => { b.puff(0, 0, 0, 1, .9, 1, hex('#f49a2c'), { pow: 1, line: .07 }); b.box(.1, .8, 0, .5, .1, .3, H.green, { line: .04 }); });
    W('tv', b => { b.box(21.8, 0, 6.3, 4.6, 1.4, 7.2, H.wood2); b.box(21.9, 1.4, 6.3, 4.2, 6.2, 6.6, hex('#5a5470'), { line: .12 }); b.box(19.8, 2, 5.7, .3, 5, 4.6, H.ink, { line: 0 }); for (const y of [5.6, 4.2]) b.lathe(19.8, y, 8.9, [[.42, -.3], [.42, .1]], H.gold, { axis: 'x', n: 8, line: .05 }); for (let i = 0; i < 4; i++) b.box(19.75, 2.2 + i * .35, 8.9, .1, .14, .9, H.ink, { line: 0 }); for (const q of [-1, 1]) b.box(22, 7.6, 6.3, .14, 3.6, .14, H.steel, { a: PI / 2, tip: q * .5, line: .05 }); });
    R.tube = { m: world.model(() => {}) };
    // The alarm clock on a crate by the pillow. Its numbers flash, like they do when the power has been out.
    W('clock', b => { b.box(-12.6, 0, 27.1, 4.8, 3.2, 2.8, H.wood2, { top: H.wood }); for (const y of [.5, 1.9]) b.box(-12.6, y, 25.66, 4, .9, .1, mix(H.wood, H.ink, .55), { line: 0 }); });
    W('alarm', b => { b.box(0, 0, 0, 4.4, 2.1, 1.7, hex('#4a3f5e'), { taper: .94, line: .1 }); b.box(0, .35, -.87, 3.7, 1.35, .1, hex('#1a1020'), { line: 0 }); b.box(0, 2.1, .1, 1.3, .25, .6, H.red, { line: .05 }); });
    W('digits', b => { const SEG = { 1: 'bc', 2: 'abged', 0: 'abcdef' }, W = .28, T = .46, c = hex('#ff5038'), bar = (x, y, w, h) => b.box(x, y, -.94, w, h, .02, c, { glow: 1, line: 0 }); [[-1.25, 1], [-.48, 2], [.48, 0], [1.25, 0]].forEach(([x, n]) => { for (const q of SEG[n]) { const y = .55; if (q === 'a') bar(x, y + T * 2 - .05, W * 2, .1); if (q === 'g') bar(x, y + T - .05, W * 2, .1); if (q === 'd') bar(x, y - .05, W * 2, .1); if (q === 'b') bar(x + W, y + T, .1, T); if (q === 'c') bar(x + W, y, .1, T); if (q === 'f') bar(x - W, y + T, .1, T); if (q === 'e') bar(x - W, y, .1, T); } }); for (const y of [.75, 1.15]) bar(0, y, .11, .11); });
    W('remote', b => { b.box(0, 0, 0, 1.5, .5, 4.6, H.ink, { a: .9, top: hex('#454158') }); for (let i = 0; i < 6; i++) b.box(-1.3 + i * .46, .5, 1 - i * .36, .3, .12, .3, i ? H.steel : H.red, { a: .9, line: 0 }); });
    W('fridge', b => { b.box(21.5, 0, 40.4, 4.8, 7.4, 4, hex('#dfe8e4'), { line: .12 }); b.box(19.06, .5, 40.4, .1, 6.4, 3.4, hex('#fff6d8'), { glow: 1, line: 0 }); for (const y of [2.6, 4.8]) b.box(18.98, y, 40.4, .12, .16, 3.4, H.steel2, { line: 0 }); b.box(18.9, 2.76, 41.2, .3, 1.3, .8, H.white, { line: .05 }); b.box(18.9, .6, 39.6, .3, 1.2, 1.3, H.red, { line: .05 }); });
    W('fridgeDoor', b => { b.box(0, 0, -2, .5, 7.3, 4, hex('#eef4f0'), { line: .11 }); b.box(-.35, 3.6, -3.4, .3, 2.2, .35, H.steel2, { line: .05 }); b.box(-.27, 5.4, -1.3, .06, .9, .9, H.gold, { line: 0 }); b.box(-.27, 4, -1.8, .06, 1, .8, H.pink, { line: 0 }); });
    W('soda', b => b.lathe(0, 0, 0, [[.5, 0], [.6, .1], [.6, 1.7], [.45, 1.85]], (j, i) => i < 0 || j !== 1 ? H.steel : H.green, { n: 10, line: .05 }));
    W('toaster', b => { b.puff(0, 0, 0, 3, 1.9, 2.1, H.red, { pow: .3, line: .1 }); for (const q of [-.4, .4]) b.box(0, 1.88, q, 2.1, .06, .34, H.ink, { line: 0 }); });
    W('lever', b => b.box(0, 0, 0, .5, .3, .6, H.ink, { line: .05 })); W('toast', b => b.puff(0, 0, 0, 1.7, 1.5, .3, hex('#d8954a'), { pow: .3, line: .06 }));
    W('radio', b => { b.box(0, 0, 0, 2, 2.3, 2.5, H.sky, { line: .1 }); b.lathe(1, 1.1, -.5, [[.75, 0], [.75, .12]], H.ink, { axis: 'x', n: 12, line: .04 }); b.lathe(1.1, 1.1, -.5, [[.45, 0], [.45, .1]], H.steel, { axis: 'x', n: 10, line: 0 }); b.box(1.02, 1.5, .75, .1, .35, .7, H.cream, { line: 0 }); b.box(1.02, .7, .75, .2, .4, .4, H.gold, { line: 0 }); b.box(0, 2.3, 1, .12, 2.4, .12, H.steel, { line: .04 }); });
    W('note', b => { b.puff(0, 0, 0, .1, .5, .6, H.ink, { pow: 1, line: 0 }); b.box(0, .2, .26, .1, 1.3, .1, H.ink, { line: 0 }); b.box(0, 1.3, .5, .1, .25, .55, H.ink, { line: 0 }); });
    W('vac', b => { b.lathe(0, 0, 0, [[1.9, 0], [2.1, .15], [2.1, .65], [1.8, .85]], (j, i) => i < 0 ? hex('#4a465e') : j === 1 && (i + 1) % 16 < 3 ? H.red : H.ink, { n: 16 }); b.lathe(0, .86, 0, [[.7, 0], [.7, .1]], H.steel, { line: .05 }); });
    W('vacOn', b => b.lathe(0, .97, 0, [[.4, 0], [.4, .04]], hex('#7dffa0'), { glow: 1, line: 0 }));
    // The taped box, and what it looks like open.
    W('carton', b => { b.box(-5.4, 0, -7.4, 5.4, 4, 4.6, mix(H.tan, H.wood, .28)); b.box(-5.4, 4, -7.4, 1, .04, 4.6, H.cream, { line: 0 }); b.box(-5.4, 2.8, -5.05, 1, 1.2, .05, H.cream, { line: 0 }); });
    W('opened', b => { const c = mix(H.tan, H.wood, .28); b.box(-5.4, 0, -7.4, 5.4, 4, 4.6, c, { top: hex('#4a3524') }); for (const q of [-1, 1]) b.box(-5.4 + q * 2.6, 3.9, -7.4, .15, 2.4, 4.5, c, { tip: q * 1 }); b.box(-5.4, 2.8, -5.05, 1, .9, .05, H.cream, { line: 0 }); });
    W('ball', b => b.puff(0, -1.7, 0, 3.4, 3.4, 3.4, (j, i) => [H.red, H.white, H.sky, H.gold][(i / 3 | 0) % 4], { pow: 1, n: 12, m: 8, line: .1 })); W('nut', b => b.puff(0, -.3, 0, .8, .5, .5, H.white, { pow: .8, n: 6, m: 4, line: .05 }));
    W('sponge', b => { b.box(0, 0, 0, 3.2, .85, 2.2, H.gold, { line: .1 }); b.box(0, .85, 0, 3.2, .35, 2.2, H.green, { line: .1 }); });
    W('right', b => wall(b, [[Z0, Z1, 0, TOP]], 3));
    W('closet', b => {
      const open = hex('#5b4a4c');
      b.flat([23.8, 0, 12], [23.8, 30, 12], [23.8, 30, 26], [23.8, 0, 26], open); b.floor(16.4, 12, 24, 26, H.wood2, .1);
      b.box(20, 0, 11.6, 8.2, TOP, .8, H.wall2); b.box(16, 0, 11.6, 1, TOP, 1, H.post); b.box(16, 0, 38, 1, TOP, 1, H.post); b.box(16, 23.6, 25, 1.1, 1.1, 26, H.post); b.box(16.3, 24.6, 25, .3, 5.4, 26, H.wall, { line: 0 }); b.box(16.4, 0, 25, 1.2, .5, 26, H.post);
      b.box(20, 0, 26.2, 7.4, 23.6, .4, H.wall2);
      for (const [x, z] of [[16.9, 29.4], [16.3, 34.5]]) { b.box(x, .5, z, .4, 23.1, 6.6, H.ink, { line: .05 }); b.box(x - .1, 1, z, .4, 22.1, 5.9, H.cream, { line: 0 }); b.box(x - .16, 9, z, .4, 3, 5.9, hex('#8fa6b8'), { line: 0 }); b.lathe(x - .35, 10.5, z + (x > 16.5 ? 2 : -2), [[.6, 0], [.6, .1]], H.ink, { axis: 'x', line: 0 }); }
      b.box(20.2, 10.9, 15.8, 7.4, .8, 7.6, H.wood2, { top: H.wood });
      const C = [H.pink, H.sky, H.cream, H.green, H.plum, H.gold, H.blue2, H.red, H.tan], stack = (z, n, h, seed) => { for (let i = 0; i < n; i++) b.puff(20.5 + (hash(i, seed) - .5) * .7, i * h, z, 6.2, h * 1.12, 4.1, C[(i * 2 + seed) % 9], { pow: .35, rough: .06, n: 14, line: .07 }); };
      stack(14.6, 3, 1, 1); stack(18.9, 6, .98, 4); stack(23.4, 9, .975, 2);
      b.puff(21.6, 11.7, 13.9, 4, 2.2, 3, H.cream, { pow: .4 }); b.puff(21.6, 13.7, 13.9, 3.8, 1.8, 2.8, H.plum, { pow: .4 });
      b.lathe(20, 22, 19, [[.2, -6.8], [.2, 6.8]], H.steel, { axis: 'x', a: PI / 2, n: 8 });
      // Sleeves and things falling out.
      b.puff(14.6, 0, 17, 4.6, 1.5, 6.4, H.plum, { rough: .3 }); b.puff(13.6, .5, 15.4, 3, 1.1, 2.6, H.gold, { rough: .4, a: .5 }); b.puff(16.5, 1.2, 15, 1.6, 2, 2.2, H.sky, { rough: .3 });
      // The mirror.
      b.box(15.8, .1, 32, .5, 13.5, 5.6, H.wood2, { line: .1 }); b.box(15.5, .6, 32, .3, 12.3, 4.4, hex('#bfe0ec'), { line: 0 }); for (const q of [0, 1.1]) b.flat([15.33, 3 + q, 30.6], [15.33, 6.4 + q, 33], [15.33, 7.1 + q, 33], [15.33, 3.7 + q, 30.6], H.white);
    });
    W('ceiling', b => { for (let i = 0; i < 12; i++) b.flat([-X + i * 4, TOP, Z0], [-X + i * 4 + 4, TOP, Z0], [-X + i * 4 + 4, TOP, Z1], [-X + i * 4, TOP, Z1], i % 2 ? H.ceil : H.ceil2); for (const z of [5, 20, 35]) b.box(0, TOP - .5, z, 48, .5, .7, H.post); });
    W('lamp', b => { b.box(0, 0, 0, .14, 6, .14, H.ink, { line: 0 }); b.lathe(0, -2, 0, [[4.2, 0], [4.2, .5], [1, 2.2]], H.cream, { n: 16 }); });
    W('bulb', b => b.puff(0, -2.8, 0, 2, 1.7, 2, H.glow, { pow: 1, glow: 1 }));
    W('cord', b => { b.box(0, -11.8, 0, .1, 11.8, .1, H.white, { line: 0 }); b.lathe(0, -13, 0, [[.16, 1.3], [.5, .3], [.3, 0]].reverse(), H.gold, { n: 8 }); });
    W('shirt', b => { const P = [[-1, 0], [1, 0], [2, -.5], [4, -3.2], [2.9, -4.3], [1.9, -3], [1.9, -8], [-1.9, -8], [-1.9, -3], [-2.9, -4.3], [-4, -3.2], [-2, -.5]]; slab(b, P, .5, H.white); b.box(-.3, -1.6, 0, .05, 1.6, 1.2, H.steel, { line: 0 }); for (let i = 0; i < 4; i++) b.box(-.28, -2.6 - i * 1.5, 0, .1, .3, .3, H.steel2, { line: 0 }); for (const [y, z, a] of [[-3, 1, .7], [-4.6, -1, -.6], [-6.2, .9, .5], [-7, -.8, -.4]]) b.box(-.28, y, z, .06, .14, 1.5, H.steel2, { line: 0 }); b.box(0, 0, 0, .2, 1.3, .2, H.ink, { line: 0 }); });
    W('board', b => { b.box(0, 1.7, 0, 9, .6, 3.8, H.steel, { top: H.blue2, line: .11 }); for (const q of [-1, 1]) { b.box(q * 3, 0, 0, .4, 1.7, 3, H.steel2); } });
    W('laid', b => { b.puff(-.4, 2.2, 0, 5.4, .5, 3, H.white, { pow: .3 }); b.puff(2.9, 2.2, 0, 1.4, .6, 1.4, H.white); for (const [x, z, a] of [[-2, .5, .5], [0, -.6, -.4], [1, .7, .9]]) b.box(x, 2.72, z, 1.3, .04, .13, H.steel2, { a, line: 0 }); });
    W('iron', b => { b.puff(0, 0, 0, 3.4, .5, 2, H.steel); b.puff(-.1, .4, 0, 3, 1.1, 1.7, H.red); b.box(-.2, 1.9, 0, 2, .35, .5, H.ink); b.box(-1, 1.3, 0, .35, .8, .4, H.ink); });
    for (const [n, c] of [['canRed', H.red], ['canBlue', H.sky], ['canGreen', H.green]]) W(n, can(c));
    W('cap', b => b.lathe(0, 0, 0, [[.62, -.16], [.5, .16]], H.gold, { n: 10, line: .07 }));
    W('paper', b => b.puff(0, -.6, 0, 1.3, 1.2, 1.3, H.white, { pow: .9, rough: .5, n: 7, m: 5, line: .07 }));
    W('cup', b => b.lathe(0, 0, 0, [[.75, -1], [1.05, 1], [1.1, 1.1]], (j, i) => i < 0 || i % 3 ? H.white : H.red, { axis: 'x', n: 12 }));
    for (const white of [0, 1]) W('bag' + white, b => { const c = white ? H.bag2 : H.bag, d = mix(c, H.ink, white ? .14 : .3); b.lathe(0, 0, 0, [[.84, 0], [1, .2], [.99, .46], [.84, .72], [.55, .91], [.2, 1], [.13, 1.06], [.13, 1.1]], (j, i) => (i * 5 + j * 3) % 7 ? c : d, { n: 14, rough: .09, line: .035 }); for (const q of [-1, 1]) b.solid([[0, 1.04, -.07], [0, 1.04, .07], [q * .34, 1.28, .1], [q * .3, 1.34, -.08], [q * .1, 1.16, 0]], [[0, 1, 2, 3], [0, 3, 4], [1, 2, 4], [0, 1, 4], [2, 3, 4]], c, { line: .03 }); if (white) for (const [x, y, z, k] of [[.5, .5, -.72, H.red], [-.55, .4, -.7, H.sky], [0, .3, -.9, H.green]]) b.puff(x, y, z, .26, .2, .2, mix(k, c, .5), { line: 0, n: 6, m: 4 }); });
    W('phone', b => { b.box(0, 0, 0, 1.7, .3, 3.2, H.ink, { line: .1 }); });
    W('screen', b => b.box(0, .31, 0, 1.4, .03, 2.7, hex('#8fe0ff'), { glow: 1, line: 0 }));
    W('jar', b => b.lathe(0, 0, 0, [[1.1, 0], [1.25, .3], [1.25, 2.2], [.9, 2.6]], H.glass, { n: 12 }));
    W('lid', b => b.lathe(0, 2.6, 0, [[1, 0], [1, .5]], H.red, { n: 12 })); W('coins', b => { for (let i = 0; i < 7; i++) b.lathe((hash(i, 1) - .5) * 1.1, .15 + i * .18, (hash(i, 2) - .5) * 1.1, [[.5, 0], [.5, .17]], H.gold, { n: 8, line: .03 }); });
    for (const side of [0, 1]) W('pane' + side, b => { b.box(0, 0, 0, 9, 17, .1, H.glass, { line: 0 }); });
    // The pane with the hole: glass all around a circle, and the cracks.
    const [hx, hy] = HOLE, P0 = [-3, WIN.y0], P1 = [6, WIN.y1], n = 28;
    R.broken = { m: world.model(s => { const ray = a => { const u = cos(a), v = sin(a), t = min(u > 0 ? (P1[0] - hx) / u : u < 0 ? (P0[0] - hx) / u : 1e9, v > 0 ? (P1[1] - hy) / v : v < 0 ? (P0[1] - hy) / v : 1e9); return [hx + u * t, hy + v * t, 0]; }, corner = [[P1[0], P1[1]], [P0[0], P1[1]], [P0[0], P0[1]], [P1[0], P0[1]]].map(([x, y]) => (Math.atan2(y - hy, x - hx) + 2 * PI) % (2 * PI)), as = [...Array.from({ length: n }, (_, i) => i / n * 2 * PI), ...corner].sort((a, b) => a - b), rim = i => { const a = as[i % as.length], r = i % 2 ? .78 : 1.05; return [hx + cos(a) * r, hy + sin(a) * r, 0]; }; as.forEach((a, i) => { const b = as[(i + 1) % as.length]; s.quad(rim(i), ray(a), ray(b), rim(i + 1), H.glass, .004); }); }) };
    R.cracks = { m: world.model(s => { const thin = (a, b, w) => { const u = unit([b[1] - a[1], a[0] - b[0], 0]).map(v => v * w); s.quad([a[0] - u[0], a[1] - u[1], 0], [a[0] + u[0], a[1] + u[1], 0], [b[0] + u[0] * .3, b[1] + u[1] * .3, 0], [b[0] - u[0] * .3, b[1] - u[1] * .3, 0], H.white, 1); }; for (let i = 0; i < 9; i++) { const a = i * .7 + .2, p = (q, r) => [hx + cos(q) * r, hy + sin(q) * r, 0]; thin(p(a, .85), p(a + .2, 2.2), .07); thin(p(a + .2, 2.2), p(a + .04, 3.3 + hash(i, 3) * 2.6), .05); if (i % 2) thin(p(a + .2, 2.2), p(a + .62, 2.9), .04); } for (let i = 0; i < 16; i++) { const a = i / 16 * 2 * PI, b = (i + 1) / 16 * 2 * PI; thin([hx + cos(a) * .95, hy + sin(a) * .95], [hx + cos(b) * .95, hy + sin(b) * .95], .08); } }) };
    // Light through the hole, down to the floor.
    R.beam = { m: world.model(s => { const n = 10, a = [hx, hy, Z1 - .1], e = [PHONE[0] - .6, .1, PHONE[1]], P = (o, r, r2, i) => { const t = i / n * 2 * PI; return [o[0] + cos(t) * r, o[1] + sin(t) * r2, o[2] + (r2 < .2 ? sin(t) * r * 1.5 : 0)]; }; for (let i = 0; i < n; i++) s.quad(P(a, .8, .8, i), P(a, .8, .8, i + 1), P(e, 2.7, 0, i + 1), P(e, 2.7, 0, i), hex('#fff0b8'), 1); }) };
    R.patch = { m: world.model(s => { const n = 20; for (let i = 0; i < n; i++) { const P = q => { const t = q / n * 2 * PI; return [PHONE[0] - .6 + cos(t) * 2.7, .1, PHONE[1] + sin(t) * 4]; }; s.tri([PHONE[0] - .6, .1, PHONE[1]], P(i), P(i + 1), hex('#fff0b0'), 1); } }) };
    R.under = { m: world.model(s => { const b = kit(s), c = hex('#1c1830'); b.floor(-1.4, 23, 13.1, 36.4, c, .09); b.floor(13, 11, 24, 38, c, .085); b.floor(-20, 2.4, -6.2, 27, c, .03); b.floor(9, 41.4, 24, 50, c, .08); b.floor(-24, 37.6, -15, 50, c, .08); }) };
    // Outside: gray blocks across the street, and the wires.
    R.outside = { m: world.model(s => { const b = kit(s); for (let i = 0; i < 16; i++) { const x = -78 + i * 11, h = 14 + hash(i, 1) * 26, z = 96 + hash(i, 2) * 36, c = mix(hex('#8b95a6'), hex('#747e92'), hash(i, 3)); b.box(x, -40, z, 11, 40 + h, 12, c, { line: 0 }); for (let y = -4; y < h - 3; y += 4.4) for (let q = -1; q < 2; q++) { const lit = hash(i * 7 + q, y) < .16; b.flat([x + q * 3.2 - .9, y, z - 6.1], [x + q * 3.2 - .9, y + 2.4, z - 6.1], [x + q * 3.2 + .9, y + 2.4, z - 6.1], [x + q * 3.2 + .9, y, z - 6.1], lit ? hex('#f4dfa0') : hex('#5c667a')); } } for (let j = 0; j < 3; j++) for (let i = 0; i < 20; i++) { const P = q => [-60 + q * 6, 19 + j * 2.6 - sin(q / 20 * PI) * 5, 66 + j]; const a = P(i), e = P(i + 1); s.quad(a, [a[0], a[1] + .22, a[2]], [e[0], e[1] + .22, e[2]], e, H.ink, .004); } b.box(-24, -40, 67, 1.6, 70, 1.6, hex('#6c6a72'), { line: 0 }); b.box(-24, 22, 67, 9, .8, .8, hex('#6c6a72'), { line: 0 }); }) };
  }
  // One wall made of pieces [from, to, bottom, top]. side: 0 behind, 1 left, 2 window, 3 right.
  function wall(b, pieces, side) {
    const at = (u, y, off = 0) => side === 0 ? [u, y, Z0 + off] : side === 2 ? [u, y, Z1 - off] : side === 1 ? [-X + off, y, u] : [X - off, y, u];
    for (const [a, e, lo, hi] of pieces) { b.flat(at(a, lo), at(a, hi), at(e, hi), at(e, lo), H.wall); if (lo < 1) b.flat(at(a, 0, .04), at(a, min(hi, 3.2), .04), at(e, min(hi, 3.2), .04), at(e, 0, .04), H.wall2); }
    const bar = (u, y, w, h, t = .5) => { const p = at(u, y, t / 2); b.box(p[0], y, p[2], side % 2 ? t : w, h, side % 2 ? w : t, H.post, { line: .07 }); };
    const [a, e] = side % 2 ? [Z0, Z1] : [-24, 24], mid = (a + e) / 2; bar(mid, 25.4, e - a, 1); for (const u of side % 2 ? [Z0 + .6, 2, 22, 36, Z1 - .6] : [-23.4, 23.4]) bar(u, 0, 1.2, TOP, .7);
    for (const [q, w, lo, hi] of pieces) if (lo < 1) bar((q + w) / 2, 0, w - q, .9, .3);
    if (side === 1) for (const [z, y, r] of [[3, 20, 3], [5.6, 22, 2.2], [46, 27, 3]]) for (let i = 0; i < 14; i++) { const P = k => { const t = k / 14 * 2 * PI, s = r * (.8 + hash(k % 14, z) * .35); return [-X + .05, y + sin(t) * s, z + cos(t) * s]; }; b.flat(P(i), P(i + 1), [-X + .05, y, z], [-X + .05, y, z], mix(H.wall, H.wall2, .8)); }
  }
  // The calendar page, drawn flat and hung on the wall.
  const page = () => { const art = document.createElement('canvas'); art.width = art.height = 330; const c = art.getContext('2d'), k = PokemonScenes.kit(c, 240, 330, 1); k.box = (f, x, y, w, h) => { c.fillStyle = f; c.fillRect(x, y, w, h); }; k.round = (f, x, y, w, h, r) => { c.fillStyle = f; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); }; k.sign = (ja, en, x, y, size, color = '#fff') => { c.font = `${size}px DotGothic16, monospace`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = color; c.fillText(ja, x, y); }; k.box('#262236', 0, 8, 240, 322); S.calendar(k, 8, 24, 4.1, ['12月', '31', '木曜日', '']); return { art, box: [0, 0, 360, 495] }; };

  // What's on television: bars, snow, a mountain, a game. Drawn on the glass at x 19.6.
  const CHANNELS = [
    q => { [H.white, H.gold, hex('#4fd0d8'), H.green, H.plum, H.red, H.sky].forEach((c, i) => q(i / 7, .25, (i + 1) / 7, 1, c)); for (let i = 0; i < 5; i++) q(i / 5, 0, (i + 1) / 5, .25, i % 2 ? H.ink : H.steel2); },
    (q, t) => { for (let i = 0; i < 14; i++) for (let j = 0; j < 12; j++) { const v = hash(i + Math.floor(t * 14) * 3.7, j) * .8 + .1; q(i / 14, j / 12, (i + 1) / 14, (j + 1) / 12, [v, v, v * 1.06]); } },
    (q, t) => { q(0, 0, 1, 1, hex('#ffb070')); q(0, .55, 1, 1, hex('#8fb4e8')); const s = .5 + sin(t * .5) * .06; q(.42, s, .58, s + .2, H.red); for (let i = 0; i < 7; i++) q(.1 + i * .055, i * .09, .9 - i * .055, (i + 1) * .09, i > 4 ? H.white : hex('#6a5ca0')); q(0, 0, 1, .12, H.green); },
    (q, t) => { q(0, 0, 1, 1, hex('#1c2448')); const f = u => abs((u % 2 + 2) % 2 - 1), x = f(t * .5), y = f(t * .37 + .4); q(x * .9, y * .9, x * .9 + .09, y * .9 + .1, H.white); q(.03, y * .7, .07, y * .7 + .3, H.gold); q(.93, hold(y * .7 + sin(t) * .08, 0, .7), .97, hold(y * .7 + sin(t) * .08, 0, .7) + .3, hex('#5fd8e8')); for (let i = 0; i < 6; i++) q(.49, i / 6 + .04, .51, i / 6 + .11, H.steel2); }
  ];
  const TUNES = ['commute', 'office', 'home'];

  // The landlord's call: the recording, the Japanese, the slot with the English, and how long it takes.
  const CALL = [['owe', '24万円、返せニャー！', 'call.owe', 2.8], ['out', '払えないなら、出てけニャー！', 'call.out', 2.3], ['tonight', '今夜の十二時までニャ！　ハッピーニューイヤー、ニャー！', 'call.tonight', 4]];

  /* ---------- playing it ---------- */
  function room3d(g) {
    const sky = { s0: hex('#c9d0d6'), s1: hex('#a9b6c6'), s2: hex('#8b9bb2'), sun: hex('#30302c'), at: [.1, .2, -1], tint: [1, 1, 1], star: 0 };
    const aim = () => !g.has('read') ? '' : !g.has('ironed') ? g.has('iron') ? 'Iron the shirt' : g.has('needsiron') ? 'Borrow an iron' : 'Get dressed' : !g.has('fitted') ? g.has('suit') ? 'Try on the suit' : 'Borrow a suit' : 'Go to the station';
    const wantsShirt = () => !g.has('ironed') && !g.has('iron'), wantsOut = () => g.has('fitted') || g.has('needsiron') && !g.has('iron') && !g.has('ironed') || g.has('ironed') && !g.has('suit') && !g.has('dressed'), wantsSuit = () => g.has('ironed') && !g.has('fitted') && (g.has('suit') || g.has('dressed')), owns = key => g.num('b' + key) > 0;
    const fresh = !g.has('awake'), inBed = fresh || !['needsiron', 'iron', 'ironed'].some(g.has), calendar = page();
    const vacSpot = { get name() { return on ? 'Stop' : 'Start'; }, what: 'vacuum', at: [1.5, .9, 20], dot: [1.5, 1.6, 20], r: 2.9, async run() { on = !on; M.sound(on ? 'good' : 'tick'); } };
    let beats, open = false, slid = 0, dark = false, night = 0, swing = 0, swingV = 0, pull = 0, water = 0, buzz = 0, tv = -1, tuned = -1, cold = false, chill = 0, drawn = false, toast = null, ring = 0, quiet = g.has('called') ? 0 : 7, beep = 0, lever = 0, shove = 0, on = false, head = 1, stuck = 0;
    let waits = false; const drawPhone = k => { k.round('#22222b', -14, -25, 28, 50, 6); k.round('#8fe0ff', -10, -20, 20, 36, 3); k.box('#fff', -7, -15, 14, 4); k.box('#fff', -7, -8, 10, 4); k.oval('#5a6070', 0, 20, 2.5, 2.5); };
    const lord = S.landlord(g.hero), hungUp = () => { ring = 0; quiet = 2.5; g.flag('called'); };
    const vac = { x: 1.5, z: 20 }, loose = [['canRed', 1.6, 20], ['canBlue', 5.6, 15.6], ['canGreen', 7.4, 31], ['canRed', 11.4, 39.4], ['canBlue', -9, 29.4], ['canRed', 4, 2], ['canGreen', -6, -2], ['canRed', -5, 20], ['cap', 0, 9.4], ['cap', 9, 5], ['cap', 3, 40.4], ['paper', 2.6, 24.4], ['paper', -11, 31], ['paper', 11.4, 2], ['paper', -5.4, 40.4], ['cup', 9.4, 26.4], ['cup', -14, 30], ['cup', 15, 1]].map(([kind, x, z], i) => item(kind, x, z, i * 1.9));
    function item(kind, x, z, yaw, more) { return { kind, x, z, y: 0, vx: 0, vy: 0, vz: 0, r: { cap: .18, paper: .6, ball: 1.7, nut: .35 }[kind] || 1, lift: { cap: 0, paper: .6, ball: 1.7, nut: .3 }[kind], yaw, roll: 0, flat: kind === 'cap', bounce: kind === 'ball' ? .78 : .4, ...more }; }
    const spill = burst => { loose.push(item('ball', -1.4, -4, 0, burst ? { x: -5.4, z: -6, y: 5, vx: 3, vy: 15, vz: 7 } : {})); for (let i = 0; i < 12; i++) loose.push(item('nut', -8 + hash(i, 1) * 7, -4.4 + hash(i, 2) * 3, i, burst ? { x: -5.4 + (say() - .5) * 3, z: -7, y: 4.6, vx: (say() - .5) * 9, vy: 7 + say() * 8, vz: 3 + say() * 7 } : {})); };
    if (g.has('boxcut')) spill(false); hasBoard = g.has('iron') || g.has('ironed'); out = 0;
    Object.assign(VAC, { dx: 0, dz: 0 }); const park = () => Object.assign(VAC, { x0: vac.x - 1.9, x1: vac.x + 1.9, z0: vac.z - 1.9, z1: vac.z + 1.9 }); park();
    const zap = () => { tv = tv > 2 ? -1 : tv + 1; M.sound(tv < 0 ? 'tick' : 'zap'); }, cordEnd = () => [7.6 + sin(swing) * 12.6, 25.4 - cos(swing) * 12.8 - (pull > .45 ? .6 : 0), 28];
    const E = S.small.explore(g, {
      kind: 'home', sky, edge: [-X, X, Z0, Z1], top: TOP, solids: SOLIDS, bags: BAGS, wet: WET, loose, hint: inBed, aim, tasks: () => S.tasks(g), names: true, build,
      events: E => [
        { on: () => ring > 0, text: 'Your phone is ringing', draw: drawPhone, choices: [['Pick up', () => E.go('Pick up'), true], ['Ignore', hungUp]] },
        { on: () => !g.has('read') && g.has('called') && quiet <= 0 && !waits, text: 'You got a message', draw: drawPhone, choices: [['Read', () => E.go('Read'), true], ['Later', () => { waits = true; }]] }
      ],
      zones: [[13, 25, 11, 26.5, PI / 2], [13, 24, 27, 42.4, PI / 2], [5, 24, -10, -3.5, PI], [9, 24, 42.4, 50, .12], [-14, 8, 45, 50, 0, 3.4]],
      start: inBed ? { d: -14, z: 11.5, y: 2.75, yaw: .42, near: true, drip: 25 } : { d: 14, z: -5.4, y: 0 },
      does: { remote: 'TV', suit: () => wantsSuit() && 'Try on' },
      spots: E => [
        { name: 'Pick up', story: true, what: 'phone', at: [PHONE[0], 0, PHONE[1]], r: 2.9, dot: [PHONE[0], 2, PHONE[1]], on: () => ring > 0, next: () => true, look: [[-4, 5.4, 11.4], [PHONE[0], .2, PHONE[1]]], async run() { await g.wait(500); const yes = await S.call(g, lord, CALL); if (yes) g.flag('answered'); hungUp(); } },
        { name: 'Read', story: true, what: 'message', at: [PHONE[0], 0, PHONE[1]], r: 2.6, on: () => !g.has('read') && g.has('called') && quiet <= 0, next: () => true, look: [[-4, 4.5, 11], [PHONE[0], .2, PHONE[1]]], async run() { S.openMessages(g); await new Promise(done => { const d = document.querySelector('dialog[open]'); d ? d.addEventListener('close', done, { once: true }) : done(); }); M.sound('good'); E.goals(); } },
        { name: 'Press', what: 'clock', wide: 3.4, at: [-12.6, 1.6, 23.6], r: 2.9, dot: [-12.6, 5.9, 27], async run() { beep = .5; M.sound('zap'); await g.wait(300); } },
        { name: 'Look', story: true, what: 'at shirt', wide: 4.5, at: [19.4, 11.7, 16], r: 4, dot: [19.4, 17, 16], on: wantsShirt, next: () => g.has('read') && !g.has('needsiron'), look: [[10.6, 15, 18], [20, 17, 16]], run: () => beats.closet() },
        { name: 'Iron', story: true, what: 'shirt', wide: 5, at: [7, 0, 11], r: 6, dot: [4, 4.6, 11], on: () => g.has('iron') && !g.has('ironed'), next: () => true, look: [[7, 8, 4], [7, 2, 11]], run: () => beats.closet() },
        { name: 'Try on', story: true, what: 'suit', wide: 5, at: [13.6, 0, 32], r: 3.4, dot: [15.2, 5, 32], on: wantsSuit, next: () => true, look: [[6, 4.6, 32], [14, 3.4, 32]], run: () => beats.closet() },
        { name: 'Go out', story: true, wide: 9, at: [14, 0, -7.4], r: 4, dot: [18, 9.8, -8], next: wantsOut, look: [[14, 4, 4], [14, 7, -10]], run: () => { if (owns('remote')) g.lose('remote'); return beats.door(); } },
        { get name() { return open ? 'Close' : 'Open'; }, what: 'window', wide: 9, at: [-3, 8, 48.6], r: 5.5, dot: [-3, 14, 49], look: [[-5, 13, 33], [-3, 15, 50]], async run() { open = !open; M.sound('clunk'); if (open) { await g.wait(700); await g.say('home.window', g.hero); } } },
        { name: 'Look', what: 'at calendar', wide: 6, at: [-22, 0, 29.4], r: 3, dot: [-23.6, 7.6, 29.4], look: [[-12, 11, 29.4], [-24, 13, 29.4]], run: () => g.say('home.calendar', g.hero) },
        { name: 'Look', what: 'at futon', at: [-13.8, 2.6, 20.4], r: 2.6, dot: [-13.8, 4.2, 22], look: [[-9, 9, 8], [-13, 1, 17]], run: () => g.say('home.futon', g.hero) },
        { name: 'Drink', what: 'tea', at: [2, TABLE, 31], r: 2.2, dot: [2, 10.4, 31], on: () => !g.has('tea'), async run() { M.sound('glug'); g.flag('tea'); g.num('buzz', min(6, g.num('buzz') + 1)); } },
        { name: 'Take', what: 'scissors', at: [9.2, TABLE, 30.6], r: 2.2, on: () => !owns('scissors'), async run() { g.carry('scissors'); M.sound('coin'); } },
        { name: 'Take', what: 'remote', at: [4, TABLE, 24.6], r: 2.2, on: () => !owns('remote'), async run() { g.carry('remote'); M.sound('coin'); } },
        { name: 'Pull', what: 'light cord', at: [7.6, TABLE, 27.6], r: 1.7, dot: [7.6, 11.6, 28], async run() { E.b.vy = 14.6; E.b.ground = false; E.b.air = 1; await g.wait(260); pull = .7; dark = !dark; swingV += 1.6; M.sound('tick'); } },
        { name: 'Drink', what: 'water', wide: 3.6, at: [18, 9, 45.2], r: 2.2, dot: [18, 13.6, 46], look: [[17, 14, 37], [18, 11, 47]], async run() { water = 1.4; M.sound('glug'); g.num('tummy', max(0, g.num('tummy') - 2)); await g.wait(1100); } },
        { name: 'Take', what: 'orange', at: [14.9, 9, 46.8], r: 2.2, dot: [14.9, 12.6, 48.4], on: () => !g.has('orangegone'), async run() { g.flag('orangegone'); g.carry('orange'); M.sound('coin'); } },
        { name: 'Press', what: 'toaster', at: [21.5, 11.1, 44.3], r: 1.9, dot: [19.9, 10.4, 43.6], on: () => !toast, run: pop }, { name: 'Press', what: 'toaster', at: [18.6, 9, 43.8], r: 1.7, dot: [19.9, 10.4, 43.6], on: () => !toast, run: pop },
        { name: 'Look', what: 'in jar', wide: 3, at: [21, 17, 48], r: 3.8, dot: [21, 20.6, 48], on: () => !g.has('jar'), look: [[19, 20, 39], [21, 18.4, 48]], async run() { if (await beats.jar()) E.A.burst(21, 19, 47.6, 16, H.gold, 9); } },
        { get name() { return !cold ? 'Open' : g.has('frsoda') ? 'Close' : 'Take'; }, get what() { return cold && !g.has('frsoda') ? 'soda' : 'fridge'; }, wide: 5, at: [16.6, 0, 40.4], r: 2.9, dot: [18, 4.4, 39], look: [[11, 5.4, 36.6], [20, 3.6, 40.4]], async run() { if (!cold) { cold = true; M.sound('clunk'); await g.wait(600); } else if (!g.has('frsoda')) { g.flag('frsoda'); g.carry('soda', 6); M.sound('coin'); await g.wait(300); } else { cold = false; M.sound('clunk'); await g.wait(300); } } },
        { name: 'Switch', what: 'TV', wide: 5, at: [17.8, 0, 6.3], r: 3, dot: [19.5, 4.2, 9], async run() { zap(); } },
        { get name() { return drawn ? 'Close' : 'Open'; }, what: 'drawers', wide: 4, at: [-12.4, 0, 40.4], r: 3.6, dot: [-15.4, 3.6, 40.4], async run() { drawn = !drawn; M.sound('clunk'); if (drawn && !g.has('drawer')) { g.flag('drawer'); await g.wait(450); g.pay(-100); M.sound('coin'); E.A.burst(-13, 3.4, 40.4, 10, H.gold, 8); } } },
        { name: 'Tune', what: 'radio', wide: 3, at: [-19.6, 5, 40], r: 2.4, dot: [-20.8, 7.8, 40], async run() { tuned = tuned >= TUNES.length - 1 ? -1 : tuned + 1; M.sound('tick'); PokemonMusic.scene(TUNES[tuned] || 'home'); } },
        { get name() { return owns('scissors') ? 'Cut' : 'Pull'; }, what: 'box', wide: 4.5, at: [-5.4, 0, -3.8], r: 3, dot: [-5.4, 4.6, -5.2], on: () => !g.has('boxcut'), async run() { if (!owns('scissors')) { shove = .5; E.need('scissors'); await g.wait(500); return; } M.sound('flick'); await g.wait(250); M.sound('flick'); await g.wait(250); g.flag('boxcut'); M.sound('win'); spill(true); } },
        vacSpot
      ],
      step(E, dt) {
        const { b } = E; hasBoard = g.has('iron') || g.has('ironed'); pull -= dt; beep -= dt;
        // The landlord calls once they've looked around a little, or come close. If nobody picks up, it stops, and then the message comes.
        if (!g.has('read') && !E.busy && g.has('awake')) { if (g.has('called')) quiet -= dt; else if (ring > 0) { if ((ring -= dt) <= 0) hungUp(); } else if ((quiet -= dt) <= 0 || hypot(b.d - PHONE[0], b.z - PHONE[1]) < 6) { ring = 40; buzz = 0; } }
         shove -= dt; water -= dt; lever = max(0, lever - dt * 3); swingV += (-swing * 9 - swingV * .7) * dt; swing += swingV * dt; out += ((drawn ? 1 : 0) - out) * min(1, dt * 7); chill += ((cold ? 1 : 0) - chill) * min(1, dt * 6);
        DRAWERS[0].x1 = -16 + 4.6 * out; DRAWERS[1].x1 = -16 + 2.4 * out;
        if (toast && (toast.t += dt) > 1.6) toast = null;
        // The vacuum goes straight until it meets something, then picks another way. It pushes cans along, and carries whoever stands on it.
        VAC.dx = VAC.dz = 0; if (!on) return; const v = 5.5 * dt, p = { x: vac.x + sin(head) * v, z: vac.z + cos(head) * v, y: -.9, skip: VAC }; E.push(p, 2, 1); const rides = b.on === VAC, blocks = !rides && b.y < 1 && hypot(p.x - b.d, p.z - b.z) < 2.9;
        if (p.hit || p.edge || blocks) { if ((stuck -= dt) < 0) { head += 1.9 + say() * 2; stuck = .12; } if (blocks) { p.x = vac.x; p.z = vac.z; } }
        VAC.dx = p.x - vac.x; VAC.dz = p.z - vac.z; vac.x = p.x; vac.z = p.z; vacSpot.at[0] = vacSpot.dot[0] = p.x; vacSpot.at[2] = vacSpot.dot[2] = p.z; park();
        for (const i of loose) { const dx = i.x - p.x, dz = i.z - p.z, d = hypot(dx, dz); if (i.y < 1 && d < 2 + i.r) { i.vx = dx / (d || 1) * 8; i.vz = dz / (d || 1) * 8; } }
      },
      draw
    });
    if (!E) return false;
    const { world, R, add, b, cam, A } = E; beats = S.homeBeats(g, E.goals);
    g.tryOn = () => { if (!E.busy && wantsSuit()) E.use(E.spots[3]); }; g.zapTV = zap;
    const leave = g.leave; g.leave = () => { g.zapTV = null; g.leave = null; leave?.(); };
    // Up go the slices, and whoever is standing on it.
    async function pop() { lever = 1; M.sound('tick'); await g.wait(280); toast = { t: 0 }; M.sound('boing'); if (b.y > 10.5 && b.y < 12 && hypot(b.d - 21.5, b.z - 44.3) < 2.2) { b.vy = 29; b.ground = false; b.air = 1; b.sv = 9; b.vz = -7; } }

    function draw(E, t, dt) {
      night += ((dark ? 1 : 0) - night) * min(1, dt * 7); sky.tint = mix([1, 1, 1], [.52, .58, .86], night); slid += ((open ? 1 : 0) - slid) * min(1, dt * 4); buzz -= dt; E.hide = E.focus === E.spots[2].look;
      world.add(R.outside.m, ZERO); add('floor'); add('bed'); add('table'); if (cam.y < TOP) add('ceiling');
      if (cam.z > Z0 + 1.6) add('back', wantsOut() ? place(0, 0, sin(t * 40) * (sin(t * 1.9) > .86 ? .05 : 0)) : ZERO); if (cam.x > -X + .3) add('left'); if (cam.x < X - .3) add('right'); if (cam.z < Z1 - .3) add('front'); if (!(cam.x > 9 && cam.z > 42)) add('kitchen');
      if (!(cam.x > 15.4 && cam.z > 11 && cam.z < 38.6)) add('closet'); if (cam.z > -4) add(g.has('boxcut') ? 'opened' : 'carton', shove > 0 ? place(sin(t * 50) * .12, 0, 0) : ZERO);
      add('lamp', place(7, 24, 28)); if (!dark) { add('bulb', place(7, 24, 28)); world.dot(7, 22, 28, 11, H.glow, .16); } add('cord', place(7.6, 25.4 - (pull > .45 ? .6 : 0), 28, 0, 0, swing));
      add('sponge', stretch(place(12.6, 9, 44.5), 1 + (SOLIDS.find(s => s.id === 'sponge').sq || 0)));
      // The shirt sways when it's what to look for. On the board it waits for the iron.
      if (wantsShirt()) { const a = g.has('needsiron') ? .05 : .16; add('shirt', place(20, 21.9, 16, .1 + sin(t * 1.3) * a, 0, sin(t * 1.9) * a * .6)); }
      if (hasBoard) { add('board', place(7, 0, 11)); if (!g.has('ironed')) add('laid', place(7, 0, 11)); add('iron', g.has('ironed') ? place(9.4, 2.3, 11) : place(4, 2.7, 11 + (E.near === E.spots[2] ? sin(t * 5) * .25 : 0))); }
      add('mug', place(2, TABLE, 31, .6)); if (!g.has('tea')) { add('tea', place(2, TABLE, 31)); for (let i = 0; i < 3; i++) { const q = (t * .4 + i / 3) % 1; world.dot(2 + sin(t * 2 + i * 2) * .3, TABLE + 2.4 + q * 2.6, 31, .9, [1, 1, 1], .4 * (1 - q)); } }
      if (!owns('scissors')) add('scissors', place(9.2, TABLE, 30.6, .7)); if (!owns('remote')) add('remote', place(4, TABLE, 24.6)); if (!g.has('orangegone')) add('orange', place(14.9, 11.1, 48.6));
      // The phone on the floor: still, then the landlord calling, still again, and then the message. It rattles around when it buzzes.
      if (!g.has('read')) {
        const call = ring > 0, rings = call ? t % 1.6 < 1 : g.has('called') && quiet <= 0 && t % 2.4 < .7, j = rings ? sin(t * 90) * (call ? .13 : .07) : 0, x = PHONE[0] + (call ? sin(t * .9) * .5 : 0) + j, z = PHONE[1] + (call ? cos(t * .7) * .4 : 0), a = .5 + j + (call ? sin(t * .6) * .5 : 0), y = rings ? .1 + abs(j) : .1, close = hypot(b.d - x, b.z - z); add('phone', place(x, y, z, a)); if (call || g.has('called') && quiet <= 0) add('screen', place(x, y, z, a));
        if (call) { const who = g.ready({ id: lord }), P = (u, v) => [x + u * cos(a) + v * sin(a), y + .42, z + v * cos(a) - u * sin(a)]; if (who) world.card(who, [P(-.66, -.7), P(.66, -.7), P(.66, .7), P(-.66, .7)]); }
        if (rings) { world.dot(x, .8, z, call ? 3.6 : 2.6, hex('#8fe0ff'), .3); if (call) for (const q of [-1, 1]) for (let i = 0; i < 3; i++) world.dot(x + q * (1.7 + i * .6 + (t * 6 % 1) * .5), .7, z, .28, H.white, .8 - i * .2); if (buzz <= 0 && !E.busy) { buzz = call ? 1.6 : 2.4; if (call || close < 26) { M.sound('buzz'); if (navigator.userActivation?.hasBeenActive) navigator.vibrate?.(call ? 900 : 250); } } if (call && close < 20 && !E.focus) cam.y += sin(t * 80) * .05 * (1 - close / 20); }
      }
      // The fridge, the drawers, the television, the radio, the toaster and the vacuum.
      add('fridge'); add('fridgeDoor', place(18.8, .05, 42.4, chill * 1.75)); if (!g.has('frsoda')) add('soda', place(18.7, 4.96, 40.2));
      add('drawer', place(-18.35 + 4.6 * out, .5, 40.4)); add('drawer', place(-18.35 + 2.4 * out, 2.7, 40.4));
      add('tv'); if (tv >= 0) { world.remake(R.tube.m, s => { let n = 0; CHANNELS[tv]((a, lo, z, hi, c) => { const x = 19.6 - n++ * .0015, P = (u, v) => [x, 2.2 + v * 4.6, 7.8 - u * 4.2]; s.quad(P(a, lo), P(a, hi), P(z, hi), P(z, lo), c, 1); }, t); }); world.add(R.tube.m, ZERO); world.dot(18, 4, 5.7, 9, hex('#a8d0ff'), .1 + sin(t * 9) * .02); }
      add('clock'); { const hop = beep > 0 ? abs(sin(beep * 25)) * .35 : 0, at = place(-12.6, 3.2 + hop, 27, beep > 0 ? sin(t * 60) * .06 : 0); add('alarm', at); if (t % 1 < .55) { add('digits', at); world.dot(-12.6, 4.3 + hop, 25.6, 5, hex('#ff5038'), .22); } }
      add('radio', place(-22.2, 5, 40, 0, 0, tuned >= 0 ? sin(t * 9) * .05 : 0)); if (tuned >= 0) for (let i = 0; i < 3; i++) { const q = (t * .45 + i / 3) % 1; add('note', place(-20.6 + q * 1.5, 7.2 + q * 4, 40 + sin(t * 2 + i * 2) * 1.2, 0, sin(t * 3 + i) * .3, 0, .9 * sin(q * PI) + .05)); }
      add('toaster', place(21.5, 9, 44.3)); add('lever', place(19.9, 9.4 + (1 - lever) * .8, 44.3)); if (toast) for (const q of [-1, 1]) { const y = 18 * toast.t - 16 * toast.t ** 2; if (y > -1.6) add('toast', place(21.5 + q * toast.t * .6, 10.2 + y, 44.3 + q * .4, 0, toast.t * 7 * q)); } else for (const q of [-.4, .4]) add('toast', place(21.5, 9.9 - lever * .7, 44.3 + q));
      add('vac', place(vac.x, 0, vac.z, head)); if (on) { add('vacOn', place(vac.x, 0, vac.z)); if (say() < dt * 8) A.puff({ x: vac.x - sin(head) * 2, y: .3, z: vac.z - cos(head) * 2, vy: 1.5, r: .4, life: .5, color: H.cream, soft: true }); }
      add('jar', place(21, 17, 48), .35); world.add(R.jar.o, place(21, 17, 48), null, 1, true); add('lid', place(21, 17, 48)); if (!g.has('jar')) add('coins', place(21, 17, 48));
      if (water > 0) for (let i = 0; i < 10; i++) world.dot(18, 9.2 + ((i + 1) * .29 - t * 9 % .29), 46.3, .5, hex('#9fdcff'), .9);
      world.card(calendar, [[-23.9, 8.4, 26.4], [-23.9, 8.4, 32.4], [-23.9, 16.6, 32.4], [-23.9, 16.6, 26.4]]); mirror();
      // Glass, and the window sliding open.
      const gx = slid * 8.4; add('cola'); add('glass', ZERO, .3); world.add(R.glass.o, ZERO, null, 1, true);
      if (cam.z < Z1 - .3) { add('pane0', place(-7.5 + gx, WIN.y0, Z1 + .5), .2); world.add(R.broken.m, place(0, 0, Z1 + .2), null, .24); world.add(R.cracks.m, place(0, 0, Z1 + .1)); frame(-7.5 + gx, Z1 + .5); frame(1.5, Z1 + .2); curtains(t); }
      world.add(R.under.m, ZERO, null, .2); world.add(R.patch.m, ZERO, null, .42); world.add(R.beam.m, ZERO, null, .13 + sin(t * .7) * .02); const e = [PHONE[0] - .6, .1, PHONE[1]]; for (let i = 0; i < 16; i++) { const q = (hash(i, 2) + t * .012 * (1 + hash(i, 4))) % 1, w = .8 + q * 1.4; world.dot(mix([HOLE[0]], [e[0]], q)[0] + sin(t * .4 + i * 2) * w, HOLE[1] * (1 - q) + cos(t * .33 + i) * w, Z1 + (e[2] - Z1) * q, .13, [1, .97, .85], .75); }
      if (slid > .1) for (let i = 0; i < 5; i++) { const q = (t * .5 + i / 5) % 1; A.puff({ x: -8 + i * 1.4, y: 11 + i * 2, z: 49 - q * 20, vz: -14, r: .07, life: .5, color: [1, 1, 1], soft: true }); }
    }
    // Them in the mirror: each corner of their picture, turned over at the glass and seen from the camera.
    function mirror() {
      const m = 15.3, who = g.ready({ id: g.hero, ...S.HERO(g) }); if (!who || cam.x > m - 1 || b.d > m || E.hide || !cam.r) return; const [x0, y0, x1, y1] = who.box, s = S.small.TALL / max(x1 - x0, y1 - y0), w = (x1 - x0) * s / 2, h = (y1 - y0) * s, f = unit([cam.r[0], 0, cam.r[2]]), side = b.face > 0 ? -1 : 1;
      const q = [[-1, 0], [1, 0], [1, 1], [-1, 1]].map(([i, j]) => { const p = [2 * m - b.d - f[0] * i * w * side, b.shown + j * h, b.z + f[2] * i * w * side], k = (m - cam.x) / (p[0] - cam.x); return [m, cam.y + (p[1] - cam.y) * k, cam.z + (p[2] - cam.z) * k]; });
      if (q.every(([, y, z]) => y > .3 && y < 13 && z > 29.7 && z < 34.3)) world.card(who, q, .85);
    }
    function frame(x, z) { R.sash ||= made(world, b => { for (const q of [-1, 1]) { b.box(q * 4.3, 0, 0, .5, 17, .4, H.post, { line: .06 }); b.box(0, q < 0 ? 0 : 16.5, 0, 9, .5, .4, H.post, { line: .06 }); } }); add('sash', place(x, WIN.y0, z)); }
    // Two curtains in folds, blown in when the window is open. Even closed, some wind comes through the hole.
    function curtains(t) {
      R.cloth ||= { m: world.model(() => {}), o: world.model(() => {}) }; const edge = [], n = 7, rows = 6;
      world.remake(R.cloth.m, s => { const B = kit(s, { tri: (...p) => edge.push(p) }); for (const q of [-1, 1]) { const P = (i, j, back) => { const u = i / n, v = j / rows, w = (slid * (3 + sin(t * 3.1 + i * .4) * 1.6) + .35 * sin(t * 1.4 + i * .6)) * v * v, narrow = 1 - .18 * sin(v * PI); return [-3 + q * (12.6 - u * 5 * narrow) - q * w * .5, 26.5 - v * 21.5, Z1 - 1.4 - w * 1.5 + (i % 2 ? .45 : -.45) * (.6 + v * .5) + back]; }; const pts = [], sides = []; for (const back of [0, .3]) for (let j = 0; j <= rows; j++) for (let i = 0; i <= n; i++) pts.push(P(i, j, back)); const at = (i, j) => j * (n + 1) + i; for (let j = 0; j < rows; j++) for (let i = 0; i < n; i++) s.quad(pts[at(i, j)], pts[at(i, j + 1)], pts[at(i + 1, j + 1)], pts[at(i + 1, j)], i % 2 ? hex('#a5bdb2') : hex('#8ea89c'), .004); for (const i of [0, n]) for (let j = 0; j < rows; j++) { const a = pts[at(i, j)], b = pts[at(i, j + 1)]; s.quad([a[0] - .09, a[1], a[2] - .03], [b[0] - .09, b[1], b[2] - .03], [b[0] + .09, b[1], b[2] - .03], [a[0] + .09, a[1], a[2] - .03], H.ink, .004); } for (let i = 0; i < n; i++) { const a = pts[at(i, rows)], b = pts[at(i + 1, rows)]; s.quad(a, [a[0], a[1] - .16, a[2]], [b[0], b[1] - .16, b[2]], b, H.ink, .004); } } });
      world.add(R.cloth.m, ZERO);
    }

    if (fresh) E.busily(async () => { await g.wait(700); await g.say('home.wake'); g.flag('awake'); E.goals(); });
    return true;
  }
  S.scenes.home.run = async g => { if (!room3d(g)) return flat(g); };
})();
