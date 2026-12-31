/* The places a Pokemon can be dropped in the game: one its type loves on the right, one it hates on the left,
   and a patch of grass for neutral. Drawn as SVG, 240 by 200, with the middle always in view.
   PokemonPlaces.build() makes them, set() dresses them for whoever is up, and welcome() lets someone in. */
const PokemonPlaces = (() => {
  const { make, icon, labels } = PokemonStore;
  const calm = matchMedia('(prefers-reduced-motion: reduce)');

  /* ---------- drawing helpers ---------- */
  const times = (n, draw) => Array.from({ length: n }, (_, i) => draw(i)).join('');
  const any = i => { const n = Math.sin(i * 91.7 + 3.1) * 4375.85; return n - Math.floor(n); };   // the same every time
  const rect = (x, y, w, h, fill, more = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" ${more}/>`;
  const dot = (x, y, r, fill, more = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" ${more}/>`;
  const oval = (x, y, rx, ry, fill, more = '') => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" ${more}/>`;
  const path = (d, fill, more = '') => `<path d="${d}" fill="${fill}" ${more}/>`;
  const line = (d, color, width, more = '') => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" ${more}/>`;
  const wait = (i, of = 3) => `style="animation-delay:${(-any(i) * of).toFixed(2)}s"`;
  const cloud = (x, y, s, fill) => `<g transform="translate(${x} ${y}) scale(${s})">${dot(-18, 0, 13, fill)}${dot(0, -8, 18, fill)}${dot(19, 0, 14, fill)}${rect(-30, -1, 62, 14, fill, 'rx="7"')}</g>`;
  const falling = (n, draw) => `<g class="p-fall">${times(n, i => { const x = any(i) * 240, y = any(i + 40) * 200; return draw(x, y, i) + draw(x, y - 200, i); })}</g>`;
  const flame = (x, y, s, i = 0) => `<g transform="translate(${x} ${y}) scale(${s})"><g class="p-flame" ${wait(i, .5)}>${path('M0 0C-20 0 -22 -20 -12 -34C-10 -26 -5 -26 -5 -32C-6 -46 2 -56 8 -62C7 -48 22 -36 19 -16C18 -5 11 0 0 0Z', '#ff7a1f')}${path('M1 0C-10 0 -12 -12 -5 -22C-2 -16 2 -18 3 -30C10 -22 13 -14 11 -7C10 -2 6 0 1 0Z', '#ffd34d')}</g></g>`;
  const star = (x, y, r, fill, more = '') => path(`M${x} ${y - r}Q${x} ${y} ${x + r} ${y}Q${x} ${y} ${x} ${y + r}Q${x} ${y} ${x - r} ${y}Q${x} ${y} ${x} ${y - r}Z`, fill, more);

  /* ---------- the places ----------
     back and front: what is drawn behind and before the guests. way: how they come in, as points ending at their spot.
     love and hate: how they move once there. wear: something each guest gets. spots: where up to three stand. */
  const SPOTS = [[120, 188], [62, 172], [180, 172]];
  const PLACES = {
    pool: {
      back: () => rect(0, 0, 240, 200, '#8fdcf7') + dot(204, 26, 17, '#fff0a8') + dot(204, 26, 12, '#ffd84a') + cloud(120, 26, .6, '#fff')
        + path('M0 112Q60 96 120 108T240 104V140H0Z', '#7fcf7a')
        + line('M212 112Q206 84 214 62', '#a8713c', 6) + times(5, i => line(`M214 62Q${[186, 192, 218, 236, 240][i]} ${[58, 40, 34, 42, 62][i]} ${[180, 184, 224, 246, 246][i]} ${[74, 50, 28, 52, 78][i]}`, i % 2 ? '#2f9a55' : '#3fb468', 7))
        + rect(0, 122, 240, 12, '#f7ead0') + rect(0, 132, 240, 68, '#22a9de')
        + times(9, i => line(`M${i * 32 - 10} ${148 + i % 3 * 17}q8 -5 16 0t16 0`, '#7fdcf6', 3, 'class="p-lap"'))
        // the slide
        + rect(26, 34, 7, 96, '#d9574a') + rect(56, 34, 7, 96, '#d9574a') + times(6, i => rect(30, 48 + i * 14, 30, 4, '#f3b9ae'))
        + rect(20, 28, 50, 8, '#b8402f', 'rx="3"')
        + line('M58 30C92 30 98 60 74 74S58 112 104 128', '#e08a12', 25) + line('M58 30C92 30 98 60 74 74S58 112 104 128', '#ffc93c', 19) + line('M58 30C92 30 98 60 74 74S58 112 104 128', '#9fe6fb', 8, 'class="p-stream"'),
      front: () => '',
      way: [[50, 34, .55, 0], [82, 48, .55, 24], [72, 84, .58, -16], [96, 128, .66, 22], [116, 122, .8, 0]],
      wear: 'pool', love: 'bob', hate: 'shiver', splash: '#d4f5ff'
    },
    campfire: {
      back: () => rect(0, 0, 240, 200, '#2a2350') + rect(0, 60, 240, 80, '#6b3a5c', 'opacity=".55"') + times(14, i => dot(any(i) * 240, any(i + 9) * 70, 1.3, '#fff3c4', `class="p-twinkle" ${wait(i)}`)) + dot(186, 32, 13, '#fdeec0')
        + times(9, i => path(`M${i * 30 - 4} ${70 + any(i) * 22}l17 74h-34z`, i % 2 ? '#1d3a34' : '#24473d')) + rect(0, 136, 240, 64, '#4a3a2a') + oval(120, 172, 108, 24, '#f08a2a', 'opacity=".28"')
        // hay behind, wood in front
        + `<g>${rect(16, 124, 60, 40, '#e3b341', 'rx="8"')}${times(6, i => line(`M${22 + i * 9} 128l4 32`, '#b9852a', 2))}${line('M18 144h56', '#a8432f', 3)}${rect(164, 124, 60, 40, '#e3b341', 'rx="8"')}${times(6, i => line(`M${170 + i * 9} 128l4 32`, '#b9852a', 2))}${line('M166 144h56', '#a8432f', 3)}</g>`
        + flame(84, 172, 1, 1) + flame(156, 172, 1, 2) + flame(120, 164, 1.25, 3),
      front: () => line('M58 190L176 172', '#6d3f1f', 15) + line('M64 172L184 190', '#8a5228', 15) + dot(58, 190, 6, '#d9a066') + dot(184, 190, 6, '#d9a066') + flame(62, 192, .6, 4) + flame(178, 192, .6, 5) + flame(104, 196, .42, 6) + flame(140, 196, .42, 7),
      spots: [[120, 178], [62, 168], [180, 168]], way: [[120, 20, .8, -8]], love: 'hop', hate: 'droop', splash: '#ffb13d', drips: 1
    },
    waterfall: {
      back: () => rect(0, 0, 240, 200, '#7fb6c9') + path('M0 0H70L58 60L66 130L50 200H0Z', '#4d5a55') + path('M240 0H170L184 56L172 120L192 200H240Z', '#4d5a55') + path('M0 0H40L34 80L44 200H0Z', '#3b4743') + path('M240 0H206L212 90L200 200H240Z', '#3b4743')
        + times(5, i => oval([12, 60, 186, 226, 30][i], [40, 24, 34, 70, 110][i], 16, 7, '#5f9a57')) + rect(56, 0, 128, 180, '#3f9fd0') + rect(0, 160, 240, 40, '#2b86b8')
        + `<g class="p-pour">${times(12, i => line(`M${64 + i * 10} ${-60 + any(i) * 50}v${40 + any(i + 5) * 30}M${64 + i * 10} ${60 + any(i) * 40}v44M${64 + i * 10} ${160 + any(i) * 20}v30`, i % 2 ? '#bfeaf7' : '#7cc8e6', 5))}</g>`,
      front: () => `<g opacity=".62"><g class="p-pour">${times(8, i => line(`M${70 + i * 14} ${-70 + any(i + 3) * 50}v52M${70 + i * 14} ${50 + any(i + 3) * 40}v46M${70 + i * 14} ${150 + any(i + 3) * 30}v40`, '#e9fafe', 7))}</g></g>`
        + times(9, i => dot(40 + i * 20, 192 + i % 2 * 6, 15, '#eefbfe', `class="p-foam" ${wait(i, .6)}`)),
      way: [[120, 10, .8, 14]], love: 'bob', hate: 'soak', splash: '#e9fafe', spots: [[120, 188], [74, 180], [166, 180]]
    },
    meadow: {
      back: () => rect(0, 0, 240, 200, '#a9e2f5') + dot(40, 34, 24, '#fff3b0') + dot(40, 34, 17, '#ffd84a') + cloud(150, 34, .8, '#fff') + path('M0 110Q50 76 110 102T240 90V200H0Z', '#8fd46c') + path('M0 134Q70 112 130 132T240 124V200H0Z', '#6fbf55')
        + rect(196, 70, 10, 56, '#8a5a34') + dot(201, 58, 27, '#4ea650') + dot(182, 70, 17, '#5cb85c') + dot(220, 72, 17, '#5cb85c')
        + times(16, i => { const x = any(i) * 240, y = 142 + any(i + 7) * 52; return line(`M${x} ${y + 9}v-8`, '#3f8a3a', 2) + times(5, j => dot(x + Math.cos(j * 1.26) * 4, y + Math.sin(j * 1.26) * 4, 2.8, ['#ff8fb8', '#fff', '#ffcf4a', '#c49bff'][i % 4])) + dot(x, y, 2.2, '#f0a020'); }),
      front: () => times(14, i => path(`M${i * 18 - 6} 202l5 -${14 + any(i) * 10}l5 ${14 + any(i) * 10}z`, i % 2 ? '#4c9a42' : '#5fb04e'))
        + times(3, i => `<g transform="translate(${[60, 178, 112][i]} ${[96, 84, 62][i]})"><g class="p-drift" ${wait(i, 5)}>${oval(-4, 0, 4.5, 6, ['#ff9f43', '#ff7ab8', '#7aa7ff'][i], 'class="p-flap"')}${oval(4, 0, 4.500, 6, ['#ff9f43', '#ff7ab8', '#7aa7ff'][i], 'class="p-flap"')}${rect(-1, -5, 2, 10, '#33261c', 'rx="1"')}</g></g>`),
      way: [[120, 30, .8, -8]], love: 'sway', hate: 'droop', splash: '#ffd1e3'
    },
    snow: {
      back: () => rect(0, 0, 240, 200, '#bfe3f7') + path('M-10 120L50 40L96 104L140 54L200 116L250 70V200H-10Z', '#94c3e2') + path('M50 40L32 64L44 60L54 68L66 60ZM140 54L126 72L138 68L150 74L158 72Z', '#fff') + path('M0 128Q60 106 120 124T240 116V200H0Z', '#f4fbff')
        + `<g transform="translate(192 132)">${path('M-32 0A32 32 0 0 1 32 0Z', '#dcf0fb')}${line('M-29 -12H29M-20 -24H20M-12 -24V-12M12 -24V-12M0 -31V-24M-20 -12V0M20 -12V0', '#a9cfe6', 2)}${path('M-11 0V-9A11 11 0 0 1 11 -9V0Z', '#4a6f8a')}</g>`
        + dot(42, 134, 14, '#fff') + dot(42, 114, 10, '#fff') + dot(39, 112, 1.5, '#222') + dot(46, 112, 1.5, '#222') + path('M43 115l9 2l-9 2z', '#ff8a2a') + line('M33 122h18', '#d9574a', 4),
      front: () => path('M0 188Q40 176 84 186T170 184T240 186V200H0Z', '#fff') + falling(26, (x, y, i) => dot(x.toFixed(1), y.toFixed(1), 1.6 + any(i) * 1.8, '#fff')),
      way: [[120, 14, .8, 10]], love: 'hop', hate: 'shiver', wear: 'ice', splash: '#fff'
    },
    desert: {
      back: () => rect(0, 0, 240, 200, '#ffc56b') + rect(0, 0, 240, 60, '#ff9f4a', 'opacity=".5"') + `<g class="p-sun" style="transform-origin:120px 46px">${times(12, i => line(`M${120 + Math.cos(i * .5236) * 40} ${46 + Math.sin(i * .5236) * 40}L${120 + Math.cos(i * .5236) * 54} ${46 + Math.sin(i * .5236) * 54}`, '#fff0b0', 6))}</g>` + dot(120, 46, 32, '#fff6cc') + dot(120, 46, 26, '#ffe066')
        + path('M0 116Q50 92 110 114T240 100V200H0Z', '#f0a24a') + path('M0 142Q80 116 150 138T240 134V200H0Z', '#e58f38')
        + `<g fill="#3f8f5a">${rect(28, 86, 14, 58, '#3f8f5a', 'rx="7"')}${rect(12, 100, 10, 22, '#3f8f5a', 'rx="5"')}${rect(14, 114, 18, 9, '#3f8f5a', 'rx="4"')}${rect(48, 94, 10, 22, '#3f8f5a', 'rx="5"')}${rect(38, 108, 18, 9, '#3f8f5a', 'rx="4"')}</g>`
        + path('M196 142l10 -24l16 6l8 18z', '#b56a34') + path('M206 118l16 6l-8 18z', '#9a5628'),
      front: () => path('M0 190Q60 180 120 190T240 188V200H0Z', '#f3ae5a') + times(4, i => line(`M${50 + i * 46} 176q5 -8 0 -16t0 -16`, '#fff3c4', 3, `opacity=".6" class="p-heat" ${wait(i, 1.6)}`)),
      way: [[120, 12, .8, -10]], love: 'hop', hate: 'droop', splash: '#f7cf8a', drips: 1
    },
    storm: {
      back: () => rect(0, 0, 240, 200, '#39406e') + rect(0, 0, 240, 200, '#dfe6ff', 'class="p-flash"') + line('M150 48L132 84H150L128 130', '#fff27a', 7, 'class="p-bolt"') + line('M54 44L66 74H52L64 104', '#fff27a', 5, 'class="p-bolt late"')
        + cloud(60, 40, 1.5, '#5b628f') + cloud(160, 38, 1.8, '#4b527f') + cloud(110, 24, 1.4, '#6a719e') + path('M0 142Q60 126 120 140T240 134V200H0Z', '#2a2f52')
        + line('M210 146V70', '#9aa3c9', 5) + dot(210, 66, 7, '#ffd84a') + times(3, i => line(`M202 ${90 + i * 16}h16`, '#9aa3c9', 3)),
      front: () => `<g opacity=".55">${falling(24, (x, y) => line(`M${x.toFixed(1)} ${y.toFixed(1)}l-3 12`, '#a9c1ff', 2))}</g>`,
      way: [[190, 10, .8, 20], [90, 70, .85, -14]], love: 'zap', hate: 'blown', wear: 'sparks', splash: '#fff27a'
    },
    clouds: {
      back: () => rect(0, 0, 240, 200, '#8fc7ff') + rect(0, 100, 240, 100, '#ffd3e2', 'opacity=".55"') + dot(196, 34, 16, '#fff4c0') + `<g class="p-drift">${cloud(48, 46, .9, '#fff')}</g><g class="p-drift" style="animation-delay:-3s">${cloud(170, 76, .7, '#fff')}</g>` + times(3, i => line(`M${84 + i * 22} ${30 + i % 2 * 10}q5 -6 9 0q4 -6 9 0`, '#4d6fa3', 2.4)),
      front: () => `<g class="p-puff">${cloud(120, 188, 2, '#fff')}${cloud(44, 192, 1.5, '#fdf2f8')}${cloud(200, 192, 1.5, '#fdf2f8')}${rect(0, 194, 240, 10, '#fff')}</g>`,
      way: [[190, 6, .7, 16], [70, 60, .8, -12]], love: 'float', hate: 'teeter', splash: '#fff', spots: [[120, 166], [58, 170], [182, 170]]
    },
    rainbow: {
      back: () => rect(0, 0, 240, 200, '#ffd9ee') + ['#ff7f9e', '#ffb35c', '#ffe066', '#7fdc9a', '#7cc4ff', '#b79bff'].map((c, i) => line(`M${14 + i * 8} 150A${106 - i * 8} ${112 - i * 8} 0 0 1 ${226 - i * 8} 150`, c, 8.6)).join('') + path('M0 140Q60 118 120 134T240 128V200H0Z', '#b9f0c4')
        + `<g>${rect(96, 86, 48, 50, '#fff')}${rect(84, 74, 16, 62, '#fbe6ff')}${rect(140, 74, 16, 62, '#fbe6ff')}${path('M80 76L92 52L104 76Z', '#ff8fc4')}${path('M136 76L148 52L160 76Z', '#ff8fc4')}${path('M96 88L120 60L144 88Z', '#c49bff')}${path('M112 136V118A8 8 0 0 1 128 118V136Z', '#ff8fc4')}</g>`
        + times(6, i => path(`M${20 + i * 42} 156c-5 -7 -13 0 0 9c13 -9 5 -16 0 -9z`, ['#ff8fb8', '#c49bff', '#fff'][i % 3])),
      front: () => times(9, i => star(18 + i * 26, 60 + any(i) * 120, 6 + any(i + 4) * 4, '#fff', `class="p-twinkle" ${wait(i, 1.8)}`)),
      way: [[210, 60, .6, -20], [120, 40, .8, 0]], love: 'twirl', hate: 'shake', wear: 'bow', splash: '#ffe9f6'
    },
    haunted: {
      back: () => rect(0, 0, 240, 200, '#2b1d4a') + dot(178, 44, 30, '#f7e9b0') + dot(168, 38, 5, '#e2d08c') + dot(188, 54, 7, '#e2d08c') + path('M0 128Q60 108 120 124T240 116V200H0Z', '#1b1232')
        + path('M58 130V66L78 40L98 66V54L118 30L138 54V130Z', '#120b24') + rect(70, 74, 12, 16, '#ffb13d') + rect(112, 62, 12, 16, '#ffb13d') + rect(112, 96, 12, 14, '#ffb13d') + path('M78 130V112A9 9 0 0 1 96 112V130Z', '#3a2766')
        + line('M212 130V84M212 100L194 84M212 94L228 76M212 110L230 100', '#120b24', 6)
        + times(3, i => `<g class="p-drift" ${wait(i, 5)}>${path(`M${40 + i * 60} ${26 + i % 2 * 22}q-7 -8 -13 0q4 -1 6 3q4 -3 7 1q3 -4 7 -1q2 -4 6 -3q-6 -8 -13 0z`, '#120b24')}</g>`)
        + times(3, i => `<g transform="translate(${[24, 162, 222][i]} ${[150, 146, 154][i]})">${path('M-10 14V0A10 10 0 0 1 10 0V14Z', '#5b5078')}</g>`),
      front: () => times(4, i => `<g transform="translate(${[22, 74, 168, 220][i]} ${[190, 196, 196, 188][i]})" class="p-blink" ${wait(i, 4)}>${oval(-5, 0, 4, 5, '#c7ff5c')}${oval(5, 0, 4, 5, '#c7ff5c')}${dot(-5, 1, 1.700, '#111')}${dot(5, 1, 1.700, '#111')}</g>`) + `<g class="p-drift" opacity=".3">${oval(60, 192, 70, 11, '#b9a7e6')}${oval(180, 186, 70, 11, '#b9a7e6')}</g>`,
      way: [[60, 60, .5, -10], [160, 80, .8, 8]], love: 'float', hate: 'shiver', splash: '#c9b6ff'
    },
    treasure: {
      back: () => rect(0, 0, 240, 200, '#3a2a44') + path('M0 0H240V60Q200 24 160 50T80 44T0 66Z', '#271b30') + oval(120, 120, 110, 70, '#ffcf5a', 'opacity=".22"') + path('M-20 200Q40 150 74 136T120 112Q150 116 168 138T260 200Z', '#e6a91e') + path('M0 200Q60 150 120 146T240 200Z', '#ffd34d')
        + times(38, i => { const x = 24 + any(i) * 192; return oval(x, 156 + any(i + 8) * 42, 7, 4.5, i % 3 ? '#ffe488' : '#f2b92c', 'stroke="#b9821a" stroke-width="1.2"'); })
        + times(5, i => `<g transform="translate(${[40, 86, 158, 204, 120][i]} ${[152, 142, 140, 158, 130][i]})">${path('M-9 -3L-5 -9H5L9 -3L0 8Z', ['#ff5f7e', '#4ad6b0', '#5aa9ff', '#c77dff', '#ff5f7e'][i])}${path('M-4 -8L0 -3L4 -8Z', '#fff', 'opacity=".5"')}</g>`),
      front: () => times(12, i => oval(12 + i * 20, 193 + any(i) * 5, 9, 5.5, i % 2 ? '#ffe488' : '#ffd34d', 'stroke="#b9821a" stroke-width="1.2"')) + times(6, i => star(30 + i * 36, 110 + any(i) * 70, 7, '#fff', `class="p-twinkle" ${wait(i, 1.8)}`)),
      way: [[120, 10, .8, 12]], love: 'sway', hate: 'droop', splash: '#ffe488'
    },
    ring: {
      back: () => rect(0, 0, 240, 200, '#2a2440') + path('M40 0L10 130H96Z', '#fff3c4', 'opacity=".22"') + path('M200 0L144 130H230Z', '#fff3c4', 'opacity=".22"') + times(40, i => dot(any(i) * 240, 78 + any(i + 3) * 46, 6.5, ['#6a5a8f', '#8f5a6a', '#5a7a8f', '#8f845a'][i % 4])) + rect(0, 128, 240, 72, '#e9e2d2') + rect(0, 128, 240, 7, '#c9402f')
        + times(3, i => line(`M22 ${84 + i * 17}H218`, ['#e8604c', '#fff', '#6f9be8'][i], 4.500)) + rect(18, 72, 10, 66, '#c9402f', 'rx="3"') + rect(212, 72, 10, 66, '#3f6fc9', 'rx="3"'),
      front: () => '', way: [[30, 110, .7, 0], [70, 60, .8, 200]], love: 'punch', hate: 'droop', wear: 'belt', splash: '#ffd34d'
    },
    swamp: {
      back: () => rect(0, 0, 240, 200, '#5d6f4a') + rect(0, 0, 240, 90, '#7d8f5a', 'opacity=".6"') + times(5, i => { const x = [16, 58, 150, 196, 232][i]; return line(`M${x} 134Q${x - 8} 70 ${x + 4} 0`, '#39452c', 11) + line(`M${x} 40q14 12 12 34`, '#4c5c36', 3); }) + rect(0, 124, 240, 76, '#7a4d8f') + times(8, i => oval(any(i) * 240, 136 + any(i + 2) * 50, 24, 5, '#9465ab')) + times(3, i => `<g>${oval([30, 200, 176][i], [146, 140, 172][i], 15, 5, '#6fbf4a')}</g>`),
      front: () => path('M0 178Q30 170 60 178T120 178T180 178T240 178V200H0Z', '#8a58a1', 'opacity=".93"') + times(8, i => dot(16 + i * 30, 186, 4 + any(i) * 4, '#c58be0', `class="p-bubble" ${wait(i, 2)}`)),
      way: [[120, 16, .8, 10]], love: 'bob', hate: 'sink', splash: '#c58be0', spots: [[120, 190], [62, 186], [180, 186]]
    },
    bath: {
      back: () => rect(0, 0, 240, 200, '#c9eef2') + times(9, i => line(`M${i * 30} 0V140`, '#a9dbe2', 2)) + times(5, i => line(`M0 ${i * 30}H240`, '#a9dbe2', 2)) + rect(0, 140, 240, 60, '#f3e3d0') + rect(150, 14, 48, 40, '#e6fbff', 'rx="6" stroke="#7fb9c4" stroke-width="5"') + line('M40 130V66Q40 50 58 50T74 62', '#9aa9b3', 7) + times(3, i => line(`M${66 + i * 8} 72v14`, '#8fdcf7', 3, 'class="p-drip"')),
      front: () => path('M22 142H218Q216 192 180 194H60Q24 192 22 142Z', '#fff', 'stroke="#d5dfe4" stroke-width="3"') + rect(14, 136, 212, 11, '#fff', 'rx="5" stroke="#d5dfe4" stroke-width="2"') + times(13, i => dot(24 + i * 16, 136 - any(i) * 8, 8 + any(i + 2) * 6, i % 3 ? '#fff' : '#e6f7ff', `class="p-foam" ${wait(i, 1)}`))
        + `<g transform="translate(196 122)" class="p-lap">${oval(0, 4, 12, 8, '#ffd34d')}${dot(8, -6, 7, '#ffd34d')}${path('M14 -7l8 2l-8 3z', '#ff8a2a')}${dot(9, -8, 1.4, '#222')}</g>` + times(5, i => dot(50 + i * 36, 60 + any(i) * 40, 5 + any(i) * 4, 'none', `stroke="#fff" stroke-width="2" class="p-bubble" ${wait(i, 2)}`)),
      way: [[120, 10, .8, -14]], love: 'bob', hate: 'shake', wear: 'foam', splash: '#fff', spots: [[120, 158], [66, 156], [174, 156]]
    }
  };
  // In the order of PokemonStore.TYPES: the place each type loves, and the one it hates.
  const HOMES = [['pool', 'haunted'], ['ring', 'clouds'], ['clouds', 'storm'], ['swamp', 'bath'], ['desert', 'waterfall'], ['desert', 'waterfall'], ['meadow', 'snow'], ['haunted', 'rainbow'], ['treasure', 'waterfall'],
    ['campfire', 'waterfall'], ['pool', 'desert'], ['meadow', 'snow'], ['storm', 'swamp'], ['rainbow', 'haunted'], ['snow', 'campfire'], ['treasure', 'snow'], ['haunted', 'rainbow'], ['rainbow', 'swamp']];
  const homes = id => { const [a, b] = POKEMON[id - 1][3]; return HOMES[a === 0 && b !== undefined ? b : a]; };   // Normal gives way to a second type

  // Where the eyes are in the pictures of everyone who goes to the pool, for their sunglasses: x and y of each, out of 200.
  const EYES = Object.fromEntries('7:58,38,92,38 8:59,76,85,80 9:118,22,142,22 19:62,102,84,98 20:48,46,72,48 52:83,70,113,70 53:130,50,150,50 54:70,62,112,62 55:72,50,90,52 60:37,50,73,45 61:74,42,120,50 62:87,52,118,52 72:68,70,114,50 73:70,55,130,53 79:36,105,70,108 80:56,34,88,34 86:64,142,92,140 87:34,62,58,72 90:48,112,116,112 91:83,118,108,118 98:80,107,108,107 99:74,112,103,112 108:53,38,96,36 113:73,48,101,48 115:95,16,122,16 116:64,45,90,45 117:55,56,78,58 118:114,106,142,106 119:50,76,84,76 120:68,100,98,100 121:80,104,110,104 128:24,98,46,100 129:36,83,74,83 130:34,68,54,70 131:70,46,96,46 132:86,47,118,47 133:56,90,87,95 134:84,70,114,70 137:62,62,94,64 143:88,78,118,78 158:84,36,114,46 159:44,60,70,64 160:84,60,108,62 161:88,46,118,46 162:98,36,124,36 170:70,105,107,114 171:62,88,90,90 183:119,92,152,98 184:82,82,111,80 186:84,52,120,65 190:106,88,141,90 194:95,55,142,58 195:69,33,109,31 199:68,75,92,75 206:32,128,84,148 211:131,50,174,66 216:62,78,96,80 217:82,30,106,30 222:130,147,160,143 223:52,115,82,115 224:96,66,138,68 226:56,96,80,90 230:68,57,92,57 233:92,40,124,42 234:54,70,80,71 235:66,66,98,66 241:74,38,106,43 242:108,41,134,41 245:18,78,40,80 258:50,115,83,115 259:97,62,124,65 260:56,83,84,82 263:14,112,48,112 264:14,104,38,102 270:62,142,100,144 271:80,80,108,78 272:82,70,114,70 278:58,90,80,92 279:88,32,116,34 287:42,116,80,120 288:44,92,72,92 289:106,84,134,88 293:80,108,124,104 294:66,70,108,68 295:42,74,74,76 300:92,104,130,104 301:73,75,101,75 318:66,98,96,96 319:62,88,98,88 320:44,76,112,78 321:22,64,54,66 327:67,93,113,103 335:64,63,90,63 339:34,94,60,96 340:50,106,96,113 341:57,72,95,72 342:66,64,96,63 349:80,120,118,120 350:54,68,78,68 351:50,106,96,112 352:62,66,94,66 366:87,111,115,110 367:36,104,70,112 368:42,94,66,94 369:72,92,104,92 370:80,90,114,90 382:34,110,58,110 393:102,72,146,66 394:72,52,96,52 395:99,55,124,55 399:43,100,91,101 400:103,45,135,45 418:30,90,56,88 419:58,50,84,52 422:52,82,84,84 423:94,36,132,46 424:88,98,117,98 427:60,107,90,110 428:76,70,102,70 431:46,86,74,80 432:83,74,115,74 440:72,95,98,102 446:98,72,126,72 456:18,158,52,156 457:36,128,64,130 458:52,122,92,121 463:74,46,106,42 474:96,64,126,62 484:14,36,38,38 486:80,70,108,66 489:27,113,68,120 490:46,98,86,100 493:64,44,88,44 501:63,62,123,65 502:80,72,110,72 503:56,62,82,64 504:50,53,94,50 505:72,37,100,37 506:60,106,96,106 507:34,84,64,84 508:22,78,50,78 515:109,78,146,78 516:88,69,121,69 531:80,46,118,50 535:68,47,122,57 536:79,82,114,82 537:80,57,122,57 550:72,76,104,76 564:66,118,94,120 565:60,50,90,50 572:56,104,94,107 573:71,91,110,93 580:106,54,138,56 581:42,43,66,43 592:79,53,107,53 593:107,53,134,56 594:78,50,106,48 626:80,112,112,112 647:40,92,66,88 656:75,44,131,52 657:34,58,68,58 658:86,90,112,88 659:100,110,128,110 676:52,64,78,66 692:76,114,110,120 693:78,122,104,126 728:102,66,140,70 729:130,92,160,94 730:66,54,92,52 734:32,80,66,80 735:144,61,172,64 746:44,90,80,90 751:72,78,112,76 752:98,97,134,95 771:36,124,72,126 772:98,74,124,80 773:50,82,76,84 775:66,92,108,96 779:66,92,96,90 788:86,80,114,80 816:60,115,102,114 817:66,68,102,70 818:84,38,110,40 819:106,122,136,122 820:99,91,129,91 831:116,78,144,76 832:128,86,154,84 833:67,59,96,59 834:38,92,70,92 846:44,102,70,98 847:36,96,62,92 882:38,50,74,46 883:56,56,92,56 902:16,84,44,82 912:96,83,128,83 913:100,68,130,68 914:92,47,120,47 915:56,108,96,114 916:114,54,162,44 924:48,112,74,110 925:66,107,94,104 960:58,54,82,54 961:104,42,132,42 963:34,102,62,100 964:34,102,62,100 976:48,90,78,90 977:42,96,74,90 982:34,92,104,98 1009:10,86,36,86 1024:46,68,74,70'
    .split(' ').map(s => { const [id, at] = s.split(':'); return [id, at.split(',').map(Number)]; }));

  /* ---------- a guest ---------- */
  const SIZE = 108;   // how wide a picture is in a place; its feet are at 0,0
  const shades = id => {
    if (!EYES[id]) return '';
    const [x1, y1, x2, y2] = EYES[id].map(n => n / 200 * SIZE), gap = Math.hypot(x2 - x1, y2 - y1), s = gap / 20;
    return `<g transform="translate(${((x1 + x2) / 2 - SIZE / 2).toFixed(1)} ${((y1 + y2) / 2 - SIZE * .95).toFixed(1)}) rotate(${(Math.atan2(y2 - y1, x2 - x1) * 57.3).toFixed(1)}) scale(${s.toFixed(2)})"><g class="p-shades">${line('M-19 -4H19', '#14121a', 3)}${path('M-19 -5H-2V1Q-3 9 -10.500 9T-19 1Z', '#14121a')}${path('M2 -5H19V1Q18 9 10.500 9T2 1Z', '#14121a')}${line('M-15.500 3L-10 -2M6 3L11.500 -2', '#7d8fb8', 2)}</g></g>`;
  };
  const sweat = () => times(3, i => path(`M${[-42, 42, 30][i]} ${[-70, -76, -92][i]}q5 7 0 9q-5 -2 0 -9z`, '#6fd0f5', `class="p-sweat" ${wait(i, 1.2)}`));
  const WEAR = {   // [behind, in front]
    pool: id => [`<g class="float-ring">${line('M-46 -12A46 12 0 0 1 46 -12', '#c93f5a', 11)}</g>`, shades(id) + '<g class="float-ring">' + line('M-46 -12A46 12 0 0 0 46 -12', '#ff6b86', 12) + line('M-46 -12A46 12 0 0 0 46 -12', '#fff', 12, 'stroke-dasharray="11 15" style="stroke-linecap:butt"') + path('M-60 -5Q-45 -11 -30 -5T0 -5T30 -5T60 -5V30H-60Z', '#22a9de', 'opacity=".8"') + '</g>'],
    ice: (id, bad) => bad ? ['', path('M-54 0L-49 -96L-10 -108L47 -98L55 -4L12 6Z', '#a5e3fb', 'opacity=".5" stroke="#eafaff" stroke-width="3"') + line('M-37 -82L-28 -42M-23 -92L-18 -72', '#fff', 5, 'opacity=".9"')] : ['', ''],
    sparks: (id, bad) => bad ? ['', ''] : ['', times(4, i => line(`M${[-54, 50, -46, 44][i]} ${[-80, -86, -22, -30][i]}l${i % 2 ? 6 : -6} 7h${i % 2 ? -5 : 5}l${i % 2 ? 6 : -6} 9`, '#fff27a', 3.500, `class="p-twinkle" ${wait(i, .5)}`))],
    bow: (id, bad) => bad ? ['', `<g class="hat" transform="translate(0 -100)">${path('M0 0L-17 -11V11ZM0 0L17 -11V11Z', '#ff5fa2')}${dot(0, 0, 5, '#ff9cc8')}</g>`] : ['', ''],
    belt: (id, bad) => bad ? ['', ''] : ['', path('M-36 -34Q0 -20 36 -34V-22Q0 -7 -36 -22Z', '#8a2f2a') + oval(0, -21, 14, 11, '#ffd34d', 'stroke="#b9821a" stroke-width="2"') + star(0, -21, 8, '#fff')],
    foam: () => ['', `<g class="hat" transform="translate(0 -98)">${times(6, i => dot(-22 + i * 9, Math.abs(i - 2.5) * 4, 9, i % 2 ? '#fff' : '#e6f7ff'))}</g>`]
  };
  // The top of someone's head in their picture, for a bow or some foam: the highest solid spot near the middle.
  async function crown(id) {
    const img = new Image();
    img.src = `art/${id}.webp`;
    await img.decode();
    const n = 50, c = make('canvas', { width: n, height: n }).getContext('2d', { willReadFrequently: true });
    c.drawImage(img, 0, 0, n, n);
    const { data } = c.getImageData(0, 0, n, n);
    for (let y = 0; y < n; y++) {
      const solid = Array.from({ length: 26 }, (_, i) => i + 12).filter(x => data[(y * n + x) * 4 + 3] > 200);
      if (solid.length > 3) return [solid[solid.length >> 1] / n, y / n];
    }
    return [.5, .05];
  }
  const svg = text => new DOMParser().parseFromString(`<svg xmlns="http://www.w3.org/2000/svg">${text}</svg>`, 'image/svg+xml').documentElement.firstChild;
  function guest(id, place, bad, [x, y]) {
    const [under, over] = (WEAR[place.wear] || (() => ['', '']))(id, bad);
    const g = document.importNode(svg(`<g transform="translate(${x} ${y})"><g class="p-in"><g class="p-${bad ? place.hate : place.love}">${under}<image href="art/${id}.webp" x="${-SIZE / 2}" y="${-SIZE * .95}" width="${SIZE}" height="${SIZE}"/>${over}${bad && place.drips ? sweat() : ''}</g></g></g>`), true);
    g.dataset.id = id;
    g.dataset.y = y;
    const hat = g.querySelector('.hat');
    if (hat) crown(id).then(([hx, hy]) => hat.setAttribute('transform', `translate(${(hx - .5) * SIZE} ${(hy - .95) * SIZE + 4})`), () => {});
    return g;
  }

  /* ---------- the panels ---------- */
  let root, panels = {}, tiers = false, up = 0;
  const now = () => performance.now();
  // Six ratings share the same three places: F and D, C and B, A and S.
  function build(el, { state, press }) {
    root = el;
    up = 0;
    tiers = state.scale === 'tiers';
    clearTimeout(panels.down?.timer);
    clearTimeout(panels.up?.timer);
    const names = labels(state);
    const panel = (side, ratings) => {
      const box = make('div', { className: `place ${side}` }), art = make('div', { className: 'place-art' });
      art.setAttribute('aria-hidden', 'true');
      const buttons = ratings.map(r => {
        const b = make('button', { type: 'button' }, make('span', { className: 'sign' }, icon(r)));
        b.dataset.rate = r;
        b.setAttribute('aria-label', names[r]);
        press(b, r);
        return b;
      });
      box.append(art, ...buttons);
      panels[side] = { box, art, ratings, buttons, scene: '', busy: 0, timer: 0, guests: [] };
      return box;
    };
    panels = {};
    root.classList.toggle('tiers', tiers);
    root.replaceChildren(panel('down', tiers ? ['F', 'D'] : ['down']), panel('up', tiers ? ['A', 'S'] : ['up']), panel('meh', tiers ? ['C', 'B'] : ['meh']));
    panels.meh.art.innerHTML = panels.meh.ratings.map(() => '<div class="grass"></div>').join('');
  }
  const sideOf = r => Object.values(panels).find(p => p.ratings.includes(r));

  function dress(p, name) {
    clearTimeout(p.timer);
    p.timer = p.busy = 0;
    if (p.scene === name) return;
    const place = PLACES[name], first = !p.scene, old = p.art.lastElementChild;
    p.scene = name;
    p.guests = [];
    p.art.insertAdjacentHTML('beforeend', `<svg viewBox="0 0 240 200" preserveAspectRatio="xMidYMax slice"><g>${place.back()}</g><g class="p-guests"></g><g>${place.front()}</g></svg>`);
    const fresh = p.art.lastElementChild;
    if (first || calm.matches || document.hidden) { old?.remove(); return; }
    while (p.art.children.length > 2) p.art.firstElementChild.remove();
    fresh.animate({ transform: ['translateY(100%)', 'none'] }, { duration: 260, easing: 'cubic-bezier(.2,.9,.3,1)' }).finished.then(() => old.remove(), () => {});
  }
  // Whoever just arrived gets a moment before the place changes, unless the next one is already on the way.
  function set(id) {
    up = id;
    const [good, bad] = homes(id);
    [[panels.up, good], [panels.down, bad]].forEach(([p, name]) => {
      clearTimeout(p.timer);
      p.timer = 0;
      const left = p.busy - now();
      if (left > 0 && p.scene !== name) p.timer = setTimeout(() => dress(p, name), left); else dress(p, name);
    });
  }
  function hurry() {
    if (!up) return;
    const [good, bad] = homes(up);
    dress(panels.up, good);
    dress(panels.down, bad);
  }
  // Lets them in, and answers where on the screen they come in, so the big picture can fly there.
  function welcome(id, rating) {
    const p = sideOf(rating);
    p.box.classList.remove('got');
    void p.box.offsetWidth;
    p.box.classList.add('got');
    if (p === panels.meh) return rest(p, rating, id);
    up = id;
    hurry();
    const bad = p === panels.down, place = PLACES[p.scene], spots = place.spots || SPOTS;
    // In tiers each half has one spot. Otherwise the middle first, then the sides, then whoever has been there longest makes room.
    let at;
    if (tiers) {
      at = [p.ratings.indexOf(rating) ? 172 : 70, spots[0][1]];
      p.guests.filter(g => g.rating === rating).forEach(g => leave(p, g));
    } else {
      const taken = p.guests.map(g => g.spot);
      let spot = [0, 1, 2].find(i => !taken.includes(i));
      if (spot === undefined) { spot = p.guests[0].spot; leave(p, p.guests[0]); }
      at = spots[spot];
      p.guests.push({ spot });
    }
    const g = guest(id, place, bad, at), holder = p.art.lastElementChild.querySelector('.p-guests');
    if (tiers) p.guests.push({ rating, id, el: g }); else Object.assign(p.guests.at(-1), { rating, id, el: g });
    const before = [...holder.children].find(other => +other.dataset.y > at[1]);
    holder.insertBefore(g, before || null);
    const way = place.way.map(([x, y, s, turn]) => `translate(${x - at[0]}px, ${y - at[1]}px) rotate(${turn}deg) scale(${s})`);
    p.busy = now() + 1700;
    if (!calm.matches) {
      const travel = 300 + way.length * 110, inner = g.firstElementChild;
      const frames = [...way.map(t => ({ transform: t, easing: 'linear' })), { transform: 'none' }];
      frames[way.length - 1].easing = 'ease-in';
      inner.animate(frames, { duration: travel, delay: 170, fill: 'backwards' });
      inner.animate({ opacity: [0, 0, 1] }, { duration: 171, fill: 'backwards' });
      splash(p, at, place.splash, 170 + travel);
      inner.querySelectorAll('.float-ring').forEach(el => el.animate([{ opacity: 0 }, { opacity: 0, offset: .97 }, { opacity: 1 }], { duration: 170 + travel }));
      const cool = inner.querySelector('.p-shades');
      cool?.animate({ transform: ['translateY(-70px) rotate(-40deg)', 'translateY(3px)', 'none'], opacity: [0, 1, 1] }, { duration: 380, delay: 170 + travel + 160, fill: 'backwards', easing: 'ease-in' });
    }
    const [x, y] = place.way[0], m = p.art.lastElementChild.getScreenCTM();
    return { x: m.a * x + m.e, y: m.d * (y - SIZE * .4 * place.way[0][2]) + m.f, size: SIZE * place.way[0][2] * m.a };
  }
  function splash(p, [x, y], color, delay) {
    const g = document.importNode(svg(`<g transform="translate(${x} ${y - 8})">${times(12, () => dot(0, 0, 5, color, 'opacity="0"'))}</g>`), true);
    p.art.lastElementChild.append(g);
    [...g.children].forEach((bit, i) => {
      const a = -Math.PI * (.08 + .84 * i / 11), far = 34 + any(i) * 26, dx = Math.cos(a) * far, dy = Math.sin(a) * far;
      bit.animate([{ transform: 'none', opacity: 1 }, { transform: `translate(${dx}px, ${dy}px)`, opacity: 1, offset: .5 }, { transform: `translate(${dx * 1.3}px, ${dy * .2 + 14}px) scale(.3)`, opacity: 0 }], { duration: 560, delay, easing: 'ease-out' });
    });
    setTimeout(() => g.remove(), delay + 700);
  }
  function leave(p, g) {
    p.guests.splice(p.guests.indexOf(g), 1);
    g.el.remove();
  }
  // Neutral: they sit down in the grass, and the ones before them move along.
  function rest(p, rating, id) {
    const grass = p.art.children[p.ratings.indexOf(rating)], img = make('img', { src: `art/${id}.webp`, alt: '' });
    img.dataset.id = id;
    grass.prepend(img);
    const box = grass.getBoundingClientRect(), most = Math.max(1, Math.floor((box.width - 60) / (box.height * .8)));
    while (grass.children.length > most) grass.lastElementChild.remove();
    const slot = img.getBoundingClientRect();
    if (!calm.matches) {
      img.animate([{ opacity: 0 }, { opacity: 0, offset: .99 }, { opacity: 1 }], { duration: 170 });
      img.animate({ transform: ['translateY(-30%)', 'scale(1.12, .8)', 'none'] }, { duration: 260, delay: 170, easing: 'ease-out' });
      [...grass.children].slice(1).forEach(other => other.animate({ transform: [`translateX(${-slot.width}px)`, 'none'] }, { duration: 260, easing: 'ease-out' }));
    }
    return { x: slot.x + slot.width / 2, y: slot.y + slot.height * .2, size: slot.width };
  }
  // After an undo.
  function forget(id) {
    Object.values(panels).forEach(p => p.guests.filter(g => g.id === id).forEach(g => leave(p, g)));
    panels.meh.art.querySelectorAll(`[data-id="${id}"]`).forEach(img => img.remove());
  }

  /* ---------- while someone is held ---------- */
  // The rating under a finger, with a little room above the places.
  function under(x, y) {
    const box = root.getBoundingClientRect();
    if (y < box.top - 10 || x < box.left - 30 || x > box.right + 30) return null;
    const away = b => { const r = b.getBoundingClientRect(); return Math.hypot(Math.max(r.left - x, 0, x - r.right), Math.max(r.top - y, 0, y - r.bottom)); };
    return Object.values(panels).flatMap(p => p.buttons).reduce((a, b) => away(b) < away(a) ? b : a).dataset.rate;
  }
  function near(rating) {
    Object.values(panels).forEach(p => {
      p.box.classList.toggle('near', p.ratings.includes(rating));
      p.buttons.forEach(b => b.classList.toggle('over', b.dataset.rate === rating));
    });
  }
  const feels = rating => rating && (sideOf(rating) === panels.up ? 'glad' : sideOf(rating) === panels.down ? 'upset' : '');

  return { build, set, hurry, welcome, forget, under, near, feels, PLACES, homes };
})();
