/* Clothes for any Pokemon, drawn over the original artwork.
   POKEMON_FIT says where each one's head, eyes and body are. A piece of clothing is drawn in body units
   (x: half the body's width, y: 0 at the neck, 1 at the hips), cut to the Pokemon's own outline, and then
   the artwork's lines and shadows are put back on top, so it follows whatever shape is underneath. */
const PokemonClothes = (() => {
  const SIZE = 400, PAD = 70, FULL = SIZE + PAD * 2, INK = '#22222b';
  const canvas = (w, h = w) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };

  /* ---------- colors and cloth ---------- */
  const COLORS = { black: '#2e2e3a', white: '#f4f2ec', red: '#d23b3b', pink: '#f08fb4', orange: '#ee8a2c', yellow: '#f2cb3c', green: '#3f9a5a', blue: '#3f74cc', purple: '#8453b8', brown: '#8a5f3c', gray: '#8d93a3', cream: '#e6d3ac' };
  const mix = (hex, to, share) => '#' + [1, 3, 5].map(i => Math.round(parseInt(hex.slice(i, i + 2), 16) * (1 - share) + parseInt(to.slice(i, i + 2), 16) * share).toString(16).padStart(2, '0')).join('');
  const dark = (hex, by = .28) => mix(hex, '#14141e', by), light = (hex, by = .35) => mix(hex, '#ffffff', by);
  const against = hex => parseInt(hex.slice(1, 3), 16) * .3 + parseInt(hex.slice(3, 5), 16) * .59 + parseInt(hex.slice(5), 16) * .11 > 150 ? '#2e2e3a' : '#f4f2ec';
  // Small repeating pictures. Each draws one square of itself.
  const CLOTH = {
    stripes: [24, (c, n, k) => { c.fillStyle = against(k); c.fillRect(0, 4, n, 8); }],
    pins: [12, (c, n, k) => { c.fillStyle = mix(k, against(k), .45); c.fillRect(5, 0, 1.6, n); }],
    dots: [26, (c, n, k) => { c.fillStyle = against(k); [[6, 6], [19, 19]].forEach(([x, y]) => { c.beginPath(); c.arc(x, y, 4.2, 0, 7); c.fill(); }); }],
    plaid: [36, (c, n, k) => { c.fillStyle = dark(k, .55); c.globalAlpha = .5; c.fillRect(0, 4, n, 11); c.fillRect(4, 0, 11, n); c.globalAlpha = .85; c.fillStyle = light(k, .7); c.fillRect(0, 26, n, 2); c.fillRect(26, 0, 2, n); }],
    sequins: [14, (c, n, k) => { [[3.5, 3.5, .55], [10.5, 10.5, .3], [10.5, 3.5, .05], [3.5, 10.5, -.2]].forEach(([x, y, l]) => { c.fillStyle = l > 0 ? light(k, l) : dark(k, -l); c.beginPath(); c.arc(x, y, 3.4, 0, 7); c.fill(); }); }],
    knit: [12, (c, n, k) => { c.strokeStyle = dark(k, .22); c.lineWidth = 1.5; c.beginPath(); c.moveTo(0, 2); c.lineTo(6, 8); c.lineTo(12, 2); c.stroke(); }],
    leopard: [44, (c, n, k) => { [[9, 9, .3], [30, 14, 1.4], [15, 31, 2.2], [37, 36, .8]].forEach(([x, y, a]) => { c.fillStyle = dark(k, .3); c.beginPath(); c.ellipse(x, y, 5, 4, a, 0, 7); c.fill(); c.strokeStyle = '#22222b'; c.lineWidth = 3.4; c.beginPath(); c.ellipse(x, y, 6.4, 5.2, a, .4, 2.6); c.stroke(); c.beginPath(); c.ellipse(x, y, 6.4, 5.2, a, 3.4, 5.6); c.stroke(); }); }],
    zebra: [40, (c, n) => { c.strokeStyle = '#22222b'; c.lineWidth = 6; [-10, 10, 30, 50].forEach(y => { c.beginPath(); c.moveTo(-4, y); c.quadraticCurveTo(10, y + 14, 20, y); c.quadraticCurveTo(30, y - 14, 44, y); c.stroke(); }); }],
    cow: [80, (c, n) => { c.fillStyle = '#22222b'; [[16, 20, 14, 10, .4], [54, 14, 10, 7, 1.2], [42, 50, 17, 11, 2.6], [10, 66, 9, 7, .2], [70, 70, 11, 8, .9]].forEach(([x, y, a, b, r]) => { c.beginPath(); c.ellipse(x, y, a, b, r, 0, 7); c.fill(); }); }],
    caution: [30, (c, n) => { c.fillStyle = '#22222b'; [-30, 0, 30].forEach(x => { c.beginPath(); c.moveTo(x, 30); c.lineTo(x + 30, 0); c.lineTo(x + 45, 0); c.lineTo(x + 15, 30); c.fill(); }); }],
    candy: [40, (c, n) => { c.fillStyle = '#ffffff'; [-40, 0, 40].forEach(x => { c.beginPath(); c.moveTo(x, 40); c.lineTo(x + 40, 0); c.lineTo(x + 60, 0); c.lineTo(x + 20, 40); c.fill(); }); }],
    checks: [28, (c, n) => { c.fillStyle = '#22222b'; c.fillRect(0, 0, 14, 14); c.fillRect(14, 14, 14, 14); }],
    fur: [22, (c, n, k) => { c.lineWidth = 1.8; for (let i = 0; i < 16; i++) { c.strokeStyle = i % 2 ? light(k, .4) : dark(k, .22); const x = i * 7 % 22, y = i * 13 % 22; c.beginPath(); c.moveTo(x, y); c.lineTo(x + (i % 3 - 1) * 2, y + 6); c.stroke(); } }],
    camo: [60, (c, n, k) => { [[12, 14, 16, 9, .3, .35], [44, 24, 15, 10, 1, .55], [20, 44, 18, 9, 2.7, .55], [50, 54, 14, 8, .4, .3]].forEach(([x, y, a, b, r, d]) => { c.fillStyle = dark(k, d); c.beginPath(); c.ellipse(x, y, a, b, r, 0, 7); c.fill(); }); }],
    foil: [40, (c, n, k) => { [[0, .75], [9, .15], [15, .9], [24, .3], [33, .6]].forEach(([x, l]) => { c.fillStyle = light(k, l); c.beginPath(); c.moveTo(x, 0); c.lineTo(x + 6, 0); c.lineTo(x + 1, 40); c.lineTo(x - 5, 40); c.fill(); }); }],
    denim: [6, (c, n, k) => { c.fillStyle = light(k, .16); c.fillRect(0, 0, 1.4, 6); c.fillRect(3, 0, 1, 6); }]
  };
  const made = {};
  function cloth(c, name, k) {
    if (!name) return k;
    const tile = made[name + k] ||= (() => {
      const [n, draw] = CLOTH[name], t = canvas(n * 2), p = t.getContext('2d');
      p.scale(2, 2);
      p.fillStyle = k;
      p.fillRect(0, 0, n, n);
      draw(p, n, k);
      return t;
    })();
    const p = c.createPattern(tile, 'repeat');
    p.setTransform?.(new DOMMatrix().scale(.5));
    return p;
  }

  /* ---------- drawing in body units ---------- */
  // pen: draws a path given in body units. o: fill, cloth, line, wide (pixels), loose (not cut to the body)
  function pen(body, loose, m) {
    const path = d => { const p = new Path2D(); p.addPath(new Path2D(d), m); return p; };
    return (d, { fill, cloth: name, line, wide = 2.4, free = false, alpha = 1 } = {}) => {
      const c = free ? loose : body, p = path(d);
      c.globalAlpha = alpha;
      if (fill) { c.fillStyle = cloth(c, name, fill); c.fill(p); }
      if (line !== null) { c.strokeStyle = line || INK; c.lineWidth = wide; c.lineJoin = c.lineCap = 'round'; c.stroke(p); }
      c.globalAlpha = 1;
    };
  }
  const T = {   // outlines
    top: (hem = 1, s = 'short') => {
      const [ax, ay, bx, by] = { none: [1.02, .06, .98, .3], short: [1.62, .16, 1.34, .46], long: [2.05, .42, 1.6, .8] }[s];
      return `M-.62-.06Q0 .1 .62-.06L${ax * .72} 0L${ax} ${ay}L${bx} ${by}L1.06 ${s === 'none' ? .4 : .38}L1.12 ${hem}Q0 ${hem + .1}-1.12 ${hem}L-1.06 ${s === 'none' ? .4 : .38}L-${bx} ${by}L-${ax} ${ay}L-${ax * .72} 0Z`;
    },
    legs: hem => `M-1.2 .68Q0 .8 1.2 .68L1.5 ${hem}L.12 ${hem}L0 1.06L-.12 ${hem}L-1.5 ${hem}Z`,
    skirt: (from, wide, hem, waves = 4) => {
      let d = `M-1 ${from}Q0 ${from + .08} 1 ${from}Q${wide * .8} ${(from + hem) / 2} ${wide} ${hem}`;
      for (let i = 0; i < waves; i++) { const step = wide * 2 / waves, x = wide - i * step; d += `Q${x - step / 2} ${hem + .13} ${x - step} ${hem}`; }
      return d + `Q-${wide * .8} ${(from + hem) / 2}-1 ${from}Z`;
    }
  };
  const circle = (x, y, rx, ry = rx) => `M${x - rx} ${y}A${rx} ${ry} 0 1 0 ${x + rx} ${y}A${rx} ${ry} 0 1 0 ${x - rx} ${y}Z`;

  /* ---------- the clothes ----------
     [name, starting color, draw(pen, color)] */
  const shirt = (o = {}) => (p, k) => {
    p(T.top(o.hem ?? .92, o.sleeve || 'short'), { fill: k, cloth: o.cloth });
    if (o.rib !== false) p('M-.62-.06Q0 .1 .62-.06', { line: o.trim || dark(k, .4), wide: 5 });
    if (o.trim) p(`M1.62 .16L1.34 .46M-1.62 .16L-1.34 .46M-1.12 ${(o.hem ?? .92) - .02}Q0 ${(o.hem ?? .92) + .08} 1.12 ${(o.hem ?? .92) - .02}`, { line: o.trim, wide: 5 });
    o.more?.(p, k);
  };
  const pants = (p, k, name, hem = 1.42) => { p(T.legs(hem), { fill: k, cloth: name }); p(`M0 .78L0 1.06`, { line: dark(k, .45), wide: 2 }); };
  const jacket = (o = {}) => (p, k) => {
    const inner = o.inner || '#f4f2ec';
    if (o.pants !== false) pants(p, o.legs || k, o.legCloth ?? o.cloth);
    p(T.top(1, 'long'), { fill: k, cloth: o.cloth });
    if (o.closed) { p('M0 .02L0 1.04', { line: o.zip || dark(k, .5), wide: 4 }); return o.more?.(p, k); }
    p('M-.42-.04Q0 .08 .42-.04L.06 .58L-.06 .58Z', { fill: inner });
    if (o.tie) p('M-.09 .05L.09 .05L.05 .13L.12 .44L0 .55L-.12 .44L-.05 .13Z', { fill: o.tie });
    if (o.bow) p('M0 .1L-.26 0L-.26 .2ZM0 .1L.26 0L.26 .2Z', { fill: o.bow });
    const lap = o.lapel || dark(k, .22);
    p('M-.5-.07L-.06 .6L-.46 .34L-.34 .26L-.66 .2ZM.5-.07L.06 .6L.46 .34L.34 .26L.66 .2Z', { fill: lap });
    p('M0 .58Q.06 .8 .1 1.05', {});
    [.68, .82].forEach(y => p(circle(-.08, y, .05, .024), { fill: o.button || '#22222b', line: null }));
    p('M.5 .36L.82 .33', { line: o.pocket || inner, wide: 4 });
    o.more?.(p, k);
  };
  const zipped = (o = {}) => (p, k) => {
    if (o.legs) pants(p, o.legs === true ? k : o.legs, o.legCloth ?? o.cloth);
    p(T.top(.96, o.sleeve || 'long'), { fill: k, cloth: o.cloth });
    if (o.puff) [.22, .42, .62, .8].forEach(y => p(`M-1.9 ${y + .04}Q-.9 ${y + .1} 0 ${y}Q.9 ${y + .1} 1.9 ${y + .04}`, { line: dark(k, .35), wide: 2.4 }));
    if (o.sides) p('M1.3 .1L1.9 .58M-1.3 .1L-1.9 .58', { line: o.sides, wide: 6 });
    p('M0 .02L0 1', { line: o.zip || dark(k, .5), wide: 3.4 });
    p('M-1.13 .9Q0 1 1.13 .9', { line: o.rib || dark(k, .4), wide: 6 });
    if (o.hood) p('M-.78-.08Q0 .3 .78-.08Q.5 .22 0 .24Q-.5 .22-.78-.08Z', { fill: dark(k, .18) });
    else p('M-.66-.1Q0 .06 .66-.1L.56 .04Q0 .18-.56 .04Z', { fill: o.rib || dark(k, .2) });
    if (o.hood) p('M-.18 .22L-.2 .48M.18 .22L.2 .5', { line: '#f4f2ec', wide: 2.6 });
    o.more?.(p, k);
  };
  const dress = (o = {}) => (p, k) => {
    const from = o.waist ?? .5, hem = o.hem ?? 1.22, wide = o.wide ?? 1.75;
    if (o.strapless) p(`M-1.05 .2Q-.5 .1 0 .24Q.5 .1 1.05 .2L1.05 ${from + .1}L-1.05 ${from + .1}Z`, { fill: k, cloth: o.cloth });
    else if (o.straps) { p(`M-1.05 .22Q-.5 .14 0 .26Q.5 .14 1.05 .22L1.05 ${from + .1}L-1.05 ${from + .1}Z`, { fill: k, cloth: o.cloth }); p('M-.55 .19L-.42-.08M.55 .19L.42-.08', { wide: 5 }); p('M-.55 .19L-.42-.08M.55 .19L.42-.08', { line: k, wide: 2.6 }); }
    else p(T.top(from + .1, o.sleeve || 'none'), { fill: k, cloth: o.cloth });
    p(T.skirt(from, wide, hem, o.waves), { fill: k, cloth: o.cloth, free: true });
    for (let i = 1; i < (o.waves ?? 4); i++) { const x = -1 + i * 2 / (o.waves ?? 4); p(`M${x * .8} ${from + .16}L${x * wide} ${hem - .02}`, { free: true, line: dark(k, .35), wide: 1.8 }); }
    if (o.belt) p(`M-1.02 ${from}Q0 ${from + .08} 1.02 ${from}L1.02 ${from + .09}Q0 ${from + .17}-1.02 ${from + .09}Z`, { fill: o.belt, free: true });
    o.more?.(p, k);
  };
  const suit = (o = {}) => (p, k) => { pants(p, k, o.cloth, o.hem); p(T.top(1, o.sleeve || 'long'), { fill: k, cloth: o.cloth }); p('M-1.1 1.02Q0 1.1 1.1 1.02', { line: k, wide: 8 }); if (o.zip) p('M0 .02L0 .8', { line: o.zip, wide: 4 }); o.more?.(p, k); };
  const word = (text, y = .46) => (p, k) => p.text(text, 0, y, against(k), 1.5);

  const OUTFITS = {
    dresses: ['Dresses', {
      cocktail: ['Cocktail dress', 'black', dress({ straps: true, hem: 1.12, wide: 1.4 })],
      sequin: ['Sequin dress', 'purple', dress({ straps: true, cloth: 'sequins', hem: 1.1, wide: 1.2, waves: 3 })],
      gown: ['Gown', 'red', dress({ strapless: true, hem: 1.5, wide: 2.1, waves: 6 })],
      dots: ['Polka dot dress', 'yellow', dress({ sleeve: 'short', cloth: 'dots', belt: '#2e2e3a' })],
      sun: ['Sundress', 'blue', dress({ straps: true, cloth: 'stripes', wide: 1.8 })]
    }],
    suits: ['Suits', {
      suit: ['Suit', 'blue', jacket({ tie: '#d23b3b' })],
      tux: ['Tuxedo', 'black', jacket({ bow: '#22222b', lapel: '#4a4a5a' })],
      pinstripe: ['Pinstripe suit', 'gray', jacket({ cloth: 'pins', tie: '#8453b8' })],
      velvet: ['Velvet jacket', 'red', jacket({ inner: '#2e2e3a', legs: '#2e2e3a', legCloth: '', lapel: '#22222b', pocket: '#f2cb3c' })],
      plaidsuit: ['Plaid suit', 'brown', jacket({ cloth: 'plaid', tie: '#3f9a5a' })]
    }],
    street: ['Streetwear', {
      hoodie: ['Hoodie', 'gray', zipped({ hood: true, legs: '#2e2e3a', legCloth: '' })],
      puffer: ['Puffer jacket', 'orange', zipped({ puff: true, legs: '#2e2e3a', legCloth: '' })],
      bomber: ['Bomber jacket', 'green', zipped({ rib: '#ee8a2c', legs: '#8a5f3c', legCloth: '' })],
      track: ['Tracksuit', 'blue', zipped({ legs: true, sides: '#f4f2ec', zip: '#f4f2ec', more: p => p('M1.28 .75L1.36 1.42M-1.28 .75L-1.36 1.42', { line: '#f4f2ec', wide: 6 }) })],
      denim: ['Denim jacket', 'blue', zipped({ cloth: 'denim', legs: '#e6d3ac', legCloth: '', more: (p, k) => p('M-.8 .3L-.3 .3L-.3 .5L-.55 .58L-.8 .5ZM.8 .3L.3 .3L.3 .5L.55 .58L.8 .5Z', { line: '#f2cb3c', wide: 2 }) })]
    }],
    tees: ['T-shirts', {
      tee: ['T-shirt', 'white', shirt()],
      stripes: ['Striped T-shirt', 'red', shirt({ cloth: 'stripes' })],
      ringer: ['Ringer T-shirt', 'cream', shirt({ trim: '#d23b3b' })],
      tour: ['Tour T-shirt', 'black', shirt({ more: word('TOUR') })],
      tiedye: ['Tie-dye T-shirt', 'pink', shirt({ more: p => p.dye() })]
    }],
    casual: ['Casual', {
      flannel: ['Flannel shirt', 'red', (p, k) => { pants(p, '#3f5f94', 'denim'); shirt({ cloth: 'plaid', sleeve: 'long', more: p => { p('M0 .04L0 1', { wide: 2 }); p('M-.5-.08L0 .06L-.26 .2ZM.5-.08L0 .06L.26 .2Z', { fill: k }); } })(p, k); }],
      sweater: ['Sweater', 'green', shirt({ cloth: 'knit', sleeve: 'long', hem: .96, more: p => p('M-1.1 .5L-.83 .4L-.55 .5L-.28 .4L0 .5L.28 .4L.55 .5L.83 .4L1.1 .5', { line: '#f4f2ec', wide: 5 }) })],
      overalls: ['Overalls', 'blue', (p, k) => { shirt()(p, '#f2cb3c'); pants(p, k, 'denim'); p('M-.55 .36L.55 .36L.62 .72L1.18 .72L1.18 1L-1.18 1L-1.18 .72L-.62 .72Z', { fill: k, cloth: 'denim' }); p('M-.5 .4L-.6-.04M.5 .4L.6-.04', { wide: 9 }); p('M-.5 .4L-.6-.04M.5 .4L.6-.04', { line: k, wide: 5.6 }); [-.46, .46].forEach(x => p(circle(x, .42, .07, .035), { fill: '#f2cb3c', wide: 1.6 })); }],
      polo: ['Polo shirt', 'pink', shirt({ more: (p, k) => { p('M0 .04L0 .34', { wide: 2 }); p('M-.55-.09L0 .06L-.3 .19ZM.55-.09L0 .06L.3 .19Z', { fill: light(k) }); } })],
      pajamas: ['Pajamas', 'blue', (p, k) => { pants(p, k, 'dots'); shirt({ cloth: 'dots', sleeve: 'long', more: p => { p('M0 .04L0 .98', { wide: 2 }); [.25, .48, .72].forEach(y => p(circle(.1, y, .05, .026), { fill: '#fff', wide: 1.4 })); } })(p, k); }]
    }],
    outdoor: ['Outdoor', {
      raincoat: ['Raincoat', 'yellow', zipped({ hood: true, more: (p, k) => p(T.skirt(.9, 1.3, 1.2, 2), { fill: k }) })],
      fleece: ['Fleece', 'cream', zipped({ cloth: 'fur', rib: '#3f74cc', legs: '#8a5f3c', legCloth: '' })],
      vest: ['Puffer vest', 'red', (p, k) => { shirt({ cloth: 'plaid', sleeve: 'long' })(p, '#8d93a3'); zipped({ sleeve: 'none', puff: true })(p, k); }],
      poncho: ['Poncho', 'orange', (p, k) => { p('M-.5-.1Q0 .06 .5-.1Q1.4 .3 1.75 .85L.9 .9L0 1.12L-.9 .9L-1.75 .85Q-1.4 .3-.5-.1Z', { fill: k, free: true }); p('M-1.5 .56Q0 .92 1.5 .56M-1.62 .7Q0 1.06 1.62 .7', { free: true, line: '#f4f2ec', wide: 5 }); p('M-1.56 .63Q0 .99 1.56 .63', { free: true, line: dark(k, .45), wide: 4 }); }],
      johns: ['Long johns', 'red', suit({ more: p => { p('M0 .02L0 .9', { wide: 2 }); [.18, .36, .54, .72].forEach(y => p(circle(.08, y, .05, .026), { fill: '#fff', wide: 1.4 })); } })]
    }],
    candiez: ['Rare CandieZ', {
      leopard: ['Leopard suit', 'yellow', jacket({ cloth: 'leopard', inner: '#ff3fa4', lapel: '#ff3fa4', pocket: '#7cf03c' })],
      zebra: ['Zebra catsuit', 'pink', suit({ cloth: 'zebra', zip: '#7cf03c' })],
      caution: ['Caution tape dress', 'yellow', dress({ strapless: true, cloth: 'caution', wide: 1.5, hem: 1.05, waves: 5 })],
      foil: ['Foil suit', 'gray', jacket({ cloth: 'foil', inner: '#7a2fd0', lapel: '#c9cdf5', bow: '#ff3fa4' })],
      cane: ['Candy cane suit', 'red', jacket({ cloth: 'candy', inner: '#2fd06a', lapel: '#2fd06a', bow: '#f2cb3c' })],
      furs: ['Fuzzy romper', 'pink', suit({ cloth: 'fur', sleeve: 'short', hem: 1.16, zip: '#39e0e8', more: p => p('M-1.7 .3L-1.3 .5M1.7 .3L1.3 .5', { line: '#39e0e8', wide: 9 }) })],
      cow: ['Cow print set', 'white', zipped({ cloth: 'cow', legs: true, legCloth: 'cow', zip: '#ff3fa4', rib: '#ff3fa4' })],
      flames: ['Flame suit', 'black', jacket({ inner: '#ff5a1f', lapel: '#f2cb3c', tie: '#22222b', more: p => { const f = 'M-1.6 1.5L-1.6 .95L-1.35 .72L-1.2 .95L-.9 .6L-.7 .95L-.4 .74L-.2 1L0 .8L.2 1L.4 .74L.7 .95L.9 .6L1.2 .95L1.35 .72L1.6 .95L1.6 1.5Z'; p(f, { fill: '#ff5a1f' }); p('M-1.6 1.5L-1.6 1.15L-1.3 .98L-1.1 1.16L-.9 .9L-.65 1.16L-.4 1L-.2 1.2L0 1.04L.2 1.2L.4 1L.65 1.16L.9 .9L1.1 1.16L1.3 .98L1.6 1.15L1.6 1.5Z', { fill: '#f2cb3c', line: null }); } })],
      checkers: ['Checkered jumpsuit', 'green', suit({ cloth: 'checks', zip: '#ff3fa4', more: p => p('M-.62-.06Q0 .1 .62-.06', { line: '#ff3fa4', wide: 6 }) })],
      hotdog: ['Hot dog costume', 'orange', (p, k) => { p('M-1.5-.12Q-1.9 .6-1.3 1.34Q0 1.5 1.3 1.34Q1.9 .6 1.5-.12Q0 .1-1.5-.12Z', { fill: '#e8b566', free: true }); p('M-.72-.1Q-.95 .6-.66 1.3Q0 1.46 .66 1.3Q.95 .6 .72-.1Q0 .06-.72-.1Z', { fill: '#c8452c', free: true }); p('M0 .1Q-.5 .2 0 .32Q.5 .44 0 .56Q-.5 .68 0 .8Q.5 .92 0 1.04Q-.4 1.14 0 1.24', { free: true, line: '#f2cb3c', wide: 8 }); }]
    }]
  };

  /* ---------- hats and extras ----------
     Hats: x is half the head's width, y goes up from where the brim sits. Glasses: x is half the space between the eyes. */
  const HATS = {
    cap: ['Cap', 'blue', (p, k) => { p('M-.95 .06Q-.95-.95 0-1Q.95-.95 .95 .06Q0 .24-.95 .06Z', { fill: k }); p('M-.95 .02Q-1.9 .06-2 .34Q-1.1 .22-.2 .17Q-.6 .14-.95 .02Z', { fill: dark(k) }); p(circle(0, -1, .1), { fill: dark(k) }); p('M0-1Q-.3-.4-.2 .12M0-1Q.45-.5 .5 .1', { line: dark(k, .4), wide: 1.8 }); }],
    beanie: ['Beanie', 'orange', (p, k) => { p('M-1 .02Q-1.05-1.1 0-1.15Q1.05-1.1 1 .02Z', { fill: k, cloth: 'knit' }); p('M-1.08-.24Q0-.1 1.08-.24L1.06 .12Q0 .26-1.06 .12Z', { fill: light(k) }); p(circle(0, -1.25, .26), { fill: '#f4f2ec' }); }],
    bucket: ['Bucket hat', 'cream', (p, k) => { p('M-.75-.2L-.6-.95Q0-1.1 .6-.95L.75-.2Z', { fill: k }); p('M-.78-.28Q0-.1 .78-.28L1.35 .22Q0 .46-1.35 .22Z', { fill: k }); p('M-.72-.36Q0-.2 .72-.36', { line: dark(k, .45), wide: 4 }); }],
    tophat: ['Top hat', 'black', (p, k) => { p('M-.7 .02L-.78-1.5Q0-1.7 .78-1.5L.7 .02Z', { fill: k }); p('M-.73-.42Q0-.26 .73-.42L.7-.1Q0 .06-.7-.1Z', { fill: '#d23b3b' }); p(circle(0, .04, 1.25, .2), { fill: k }); }],
    cowboy: ['Cowboy hat', 'brown', (p, k) => { p('M-.72 .02Q-.8-.95-.42-1.1Q0-.85 .42-1.1Q.8-.95 .72 .02Z', { fill: k }); p('M-1.7-.3Q-1 .2 0 .04Q1 .2 1.7-.3Q1.4 .42 0 .4Q-1.4 .42-1.7-.3Z', { fill: k }); p('M-.72-.14Q0 .06 .72-.14', { line: dark(k, .5), wide: 5 }); }],
    party: ['Party hat', 'pink', (p, k) => { p('M-.6 .04L0-1.7L.6 .04Q0 .2-.6 .04Z', { fill: k, cloth: 'dots' }); p(circle(0, -1.7, .2), { fill: '#f2cb3c' }); }],
    headphones: ['Headphones', 'black', (p, k) => { p('M-1.02 .5Q-1.1-.5 0-.56Q1.1-.5 1.02 .5', { wide: 10 }); p('M-1.02 .5Q-1.1-.5 0-.56Q1.1-.5 1.02 .5', { line: light(k, .2), wide: 5 }); [-1.02, 1.02].forEach(x => p(circle(x, .6, .26, .36), { fill: k })); }],
    headlamp: ['Headlamp', 'red', (p, k) => { p('M-1-.02Q0 .24 1-.02', { wide: 11 }); p('M-1-.02Q0 .24 1-.02', { line: k, wide: 7 }); p(circle(0, .12, .28), { fill: '#fff6b8' }); }],
    crown: ['Crown', 'yellow', (p, k) => { p('M-.8 .05L-.92-.8L-.45-.35L0-1L.45-.35L.92-.8L.8 .05Q0 .22-.8 .05Z', { fill: k }); [[-.45, '#d23b3b'], [0, '#3f74cc'], [.45, '#3f9a5a']].forEach(([x, f]) => p(circle(x, -.08, .11), { fill: f, wide: 1.6 })); }]
  };
  const RAVE_HATS = {
    fuzzy: ['Fuzzy leopard hat', 'pink', (p, k) => { p('M-1-.1Q-1.05-1.2 0-1.2Q1.05-1.2 1-.1Z', { fill: k, cloth: 'leopard' }); p('M-1.4-.3Q0-.05 1.4-.3Q1.7 .3 0 .42Q-1.7 .3-1.4-.3Z', { fill: k, cloth: 'fur' }); }],
    propeller: ['Propeller hat', 'red', (p, k) => { p('M-.95 .05Q-.95-.9 0-.9Q.95-.9 .95 .05Q0 .24-.95 .05Z', { fill: k }); p('M-.36 .13Q-.45-.75 0-.9Q.45-.75 .36 .13Z', { fill: '#f2cb3c' }); p('M0-.9L0-1.2', { wide: 5 }); p('M0-1.2Q-.6-1.6-1.1-1.2Q-.6-1 0-1.2Q.6-1.6 1.1-1.2Q.6-1 0-1.2Z', { fill: '#3f74cc' }); }],
    horns: ['Light-up horns', 'red', (p, k) => { [-1, 1].forEach(s => p(`M${s * .3} .02Q${s * .3}-.6 ${s * .85}-1.1Q${s * 1}-.4 ${s * .75} .05Z`, { fill: k })); p('M-.8 .02Q0 .2 .8 .02', { wide: 6 }); }]
  };
  const lens = (shape, k) => (p, c) => { shape(p, c || k); };
  const EXTRAS = {
    shades: ['Sunglasses', 'black', 'eyes', (p, k) => { p('M-1.75-.5L-.2-.5Q-.2 .7-.95 .7Q-1.75 .7-1.75-.5ZM1.75-.5L.2-.5Q.2 .7 .95 .7Q1.75 .7 1.75-.5Z', { fill: k }); p('M-.25-.4L.25-.4', { wide: 4 }); p('M-1.4-.25L-1.05 .2M.55-.25L.9 .2', { line: '#ffffff', wide: 2.6, alpha: .7 }); }],
    round: ['Round glasses', 'yellow', 'eyes', (p, k) => { p(circle(-1, 0, .72), { fill: '#bfe6ff', alpha: .35, line: null }); p(circle(1, 0, .72), { fill: '#bfe6ff', alpha: .35, line: null }); [5.5, 2.6].forEach((wide, i) => p(circle(-1, 0, .72) + circle(1, 0, .72) + 'M-.28 0L.28 0', { wide, line: i ? k : INK })); }],
    bowtie: ['Bow tie', 'red', 'neck', (p, k) => { p('M0 .06L-.42-.08L-.42 .24ZM0 .06L.42-.08L.42 .24Z', { fill: k }); p(circle(0, .07, .1, .06), { fill: dark(k) }); }],
    chain: ['Gold chain', 'yellow', 'neck', (p, k) => { p('M-.6-.04Q0 .62 .6-.04', { wide: 7 }); p('M-.6-.04Q0 .62 .6-.04', { line: k, wide: 4 }); p(circle(0, .36, .17, .09), { fill: k }); }],
    scarf: ['Scarf', 'red', 'neck', (p, k) => { p('M.2 .1L.5 .12L.62 .62L.28 .66Z', { fill: k, cloth: 'knit' }); p('M-.8-.1Q0 .1 .8-.1L.78 .08Q0 .28-.78 .08Z', { fill: k, cloth: 'knit' }); }],
    bandana: ['Bandana', 'blue', 'neck', (p, k) => p('M-.76-.08Q0 .1 .76-.08L.06 .46Q0 .5-.06 .46Z', { fill: k, cloth: 'dots' })]
  };
  const RAVE_EXTRAS = {
    shutter: ['Shutter shades', 'green', 'eyes', (p, k) => { p('M-1.85-.6L-.15-.6L-.25 .65L-1.6 .65ZM1.85-.6L.15-.6L.25 .65L1.6 .65Z', { fill: k }); p('M-1.66-.28L-.28-.28M-1.6 .02L-.3 .02M-1.55 .32L-.34 .32M1.66-.28L.28-.28M1.6 .02L.3 .02M1.55 .32L.34 .32', { wide: 3 }); p('M-.2-.5L.2-.5', { wide: 4 }); }],
    stars: ['Star glasses', 'pink', 'eyes', (p, k) => { const star = x => Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? .48 : 1.05; return `${i ? 'L' : 'M'}${(x + r * Math.cos(a)).toFixed(2)} ${(r * Math.sin(a)).toFixed(2)}`; }).join('') + 'Z'; p(star(-1) + star(1), { fill: k }); p('M-.3 0L.3 0', { wide: 4 }); }],
    candy: ['Candy necklace', 'pink', 'neck', (p, k) => { for (let i = 0; i <= 8; i++) { const t = i / 8, x = -.72 + 1.44 * t, y = -.04 + 1.36 * t * (1 - t); p(circle(x, y, .115, .06), { fill: [k, '#7cf03c', '#39e0e8', '#f2cb3c'][i % 4], wide: 1.8 }); } }],
    glow: ['Glow necklace', 'green', 'neck', (p, k) => { p('M-.66-.04Q0 .56 .66-.04', { line: light(k, .2), wide: 12, alpha: .35 }); p('M-.66-.04Q0 .56 .66-.04', { line: light(k, .55), wide: 5 }); }]
  };
  const find = {};
  Object.entries(OUTFITS).forEach(([group, [, list]]) => Object.entries(list).forEach(([key, v]) => { find[key] = { group, name: v[0], color: v[1], draw: v[2] }; }));
  const hats = { ...HATS, ...RAVE_HATS }, extras = { ...EXTRAS, ...RAVE_EXTRAS };

  /* ---------- where things go ---------- */
  function fit(id) {
    const n = POKEMON_FIT.subarray((id - 1) * 11, id * 11), at = i => PAD + n[i] * SIZE / 100;
    return { hat: [at(0), at(1), n[2] * SIZE / 200], eyes: [at(3), at(4), n[5] * SIZE / 200], neck: [at(6), at(7)], hips: [at(8), at(9)], half: n[10] * SIZE / 200 };
  }
  const art = {};
  const picture = id => art[id] ||= new Promise((done, fail) => {
    const img = new Image();
    img.onload = () => done(img);
    img.onerror = () => { delete art[id]; fail(); };
    img.src = `art/${id}.webp`;
  });
  // The artwork's lines and shadows without its colors: how dark each spot is next to what's around it.
  function lines(img) {
    const c = canvas(FULL), x = c.getContext('2d', { willReadFrequently: true }), small = canvas(45), s = small.getContext('2d'), soft = canvas(FULL), y = soft.getContext('2d', { willReadFrequently: true });
    x.drawImage(img, PAD, PAD, SIZE, SIZE);
    s.imageSmoothingQuality = 'high';
    s.drawImage(c, 0, 0, 45, 45);
    y.drawImage(small, 0, 0, FULL, FULL);
    const a = x.getImageData(0, 0, FULL, FULL), b = y.getImageData(0, 0, FULL, FULL).data, d = a.data;
    const L = (p, i) => p[i] * .3 + p[i + 1] * .59 + p[i + 2] * .11;
    for (let i = 0; i < d.length; i += 4) {
      if (!d[i + 3]) continue;
      const v = Math.min(1, (L(d, i) + 26) / (L(b, i) + 26)), shade = 255 * (v > .92 ? 1 : .12 + .88 * (v / .92) ** 1.25);
      d[i] = d[i + 1] = shade;
      d[i + 2] = Math.min(255, shade + 6);
    }
    x.putImageData(a, 0, 0);
    return c;
  }

  // wear: { outfit, color, hat, hatColor, extra, extraColor, move: [x, y, size] }
  async function dress1(id, wear = {}) {
    const img = await picture(id), at = fit(id), out = canvas(FULL), o = out.getContext('2d');
    const [mx, my, ms] = wear.move || [0, 0, 100], scale = ms / 100;
    o.drawImage(img, PAD, PAD, SIZE, SIZE);
    const pick = find[wear.outfit];
    if (pick) {
      const body = canvas(FULL), loose = canvas(FULL), b = body.getContext('2d'), l = loose.getContext('2d');
      const [nx, ny] = [at.neck[0] + mx, at.neck[1] + my], dx = at.hips[0] - at.neck[0], dy = at.hips[1] - at.neck[1], long = Math.hypot(dx, dy) * scale, w = at.half * scale;
      const vx = dx / (long / scale), vy = dy / (long / scale), m = new DOMMatrix([vy * w, -vx * w, vx * long, vy * long, nx, ny]);
      const p = pen(b, l, m);
      p.text = (text, x, y, fill, room) => {
        b.save();
        b.setTransform(new DOMMatrix([vy, -vx, vx, vy, nx + vx * long * y, ny + vy * long * y]));
        b.fillStyle = fill;
        b.textAlign = 'center';
        b.textBaseline = 'middle';
        b.font = `900 ${Math.min(w * .62, long * .3)}px Arial Black, Arial, sans-serif`;
        b.fillText(text, 0, 0, w * room);
        b.restore();
      };
      p.dye = () => {
        b.save();
        b.globalCompositeOperation = 'source-atop';
        const x = nx + vx * long * .45, y = ny + vy * long * .45, r = Math.max(w, long) * 1.3, rainbow = ['#f2cb3c', '#ee8a2c', '#d23b3b', '#8453b8', '#3f74cc', '#3f9a5a'];
        for (let ring = 11; ring >= 0; ring--) for (let i = 0; i < 14; i++) { b.globalAlpha = .8; b.fillStyle = rainbow[(ring + (i % 2)) % 6]; b.beginPath(); b.moveTo(x, y); b.arc(x, y, r * (ring + 1) / 12, i * Math.PI / 7 + ring * .22, (i + 1.05) * Math.PI / 7 + ring * .22); b.fill(); }
        b.restore();
      };
      pick.draw(p, COLORS[wear.color] || COLORS[pick.color]);
      b.globalCompositeOperation = 'destination-in';
      b.drawImage(img, PAD, PAD, SIZE, SIZE);
      const shade = lines(img), s = shade.getContext('2d');
      s.globalCompositeOperation = 'destination-in';
      s.drawImage(body, 0, 0);
      b.globalCompositeOperation = 'multiply';
      b.drawImage(shade, 0, 0);
      o.drawImage(body, 0, 0);
      o.drawImage(loose, 0, 0);
    }
    const lean = Math.max(-.5, Math.min(.5, Math.atan2(at.hat[0] - at.eyes[0], Math.max(8, at.eyes[1] - at.hat[1])) * .5));
    const put = (x, y, unit, unitY, turn, draw, color) => draw(pen(o, o, new DOMMatrix([Math.cos(turn) * unit, Math.sin(turn) * unit, -Math.sin(turn) * unitY, Math.cos(turn) * unitY, x, y])), color);
    const extra = extras[wear.extra];
    if (extra) {
      const color = COLORS[wear.extraColor] || COLORS[extra[1]];
      if (extra[2] === 'eyes') put(at.eyes[0], at.eyes[1], at.eyes[2], Math.max(at.eyes[2], 9), lean * .4, extra[3], color);
      else { const dx = at.hips[0] - at.neck[0], dy = at.hips[1] - at.neck[1], long = Math.hypot(dx, dy); put(at.neck[0], at.neck[1], at.half, Math.max(long, at.half * 1.4), Math.atan2(-dx, dy), extra[3], color); }
    }
    const hat = hats[wear.hat];
    if (hat) put(at.hat[0], at.hat[1], at.hat[2], at.hat[2], lean, hat[2], COLORS[wear.hatColor] || COLORS[hat[1]]);
    return out;
  }
  return { SIZE, PAD, FULL, COLORS, OUTFITS, HATS, RAVE_HATS, EXTRAS, RAVE_EXTRAS, find, hats, extras, fit, picture, draw: dress1 };
})();
