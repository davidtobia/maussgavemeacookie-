/* Story, chapter 1: getting ready, the way into Shibuya, and the interview. David writes everything anyone says. */
(() => {
  const S = PokemonStory, M = PokemonMinis, { make, button, dialog, toast, any, art, nameOf } = M;
  S.chapter({ n: 1, name: 'Chapter 1', ready(g, key) { if (key === 'home') g.unflag('awake', 'needsiron', 'iron', 'ironed', 'needssuit', 'suit', 'dressed', 'fitted', 'neat', 'crooked', 'baggy', 'read', 'jar', 'tea', 'frsoda', 'drawer', 'boxcut', 'orangegone', 'plantcoin', 'called', 'answered'); if (key === 'home') { g.num('stk', 0); g.num('inv', 0); Object.keys(S.items).forEach(k => g.lose(k)); g.num('buzz', 0); g.num('tummy', 0); } if (S.scenes[key].step > 1) { g.flag('iron', 'ironed', 'suit', 'fitted'); g.lose('iron'); g.lose('suit'); } } });
  S.lines({
    'call.owe': 'The landlord calls. What you owe', 'call.out': 'The landlord calls. Or move out', 'call.tonight': 'The landlord calls. By when',
    'home.wake': 'Waking up. It\u2019s the day of the interview', 'home.window': 'Looking out of the window', 'home.jar': 'Counting the savings', 'home.shirt': 'The shirt is wrinkled. Ask the neighbor for an iron',
    'home.ironed': 'The shirt is ironed', 'home.nosuit': 'Remembering there\u2019s no suit', 'home.toobig': 'The suit doesn\u2019t fit', 'home.pickcut': 'Use scissors to hem it', 'home.pickleave': 'Leave it too big', 'home.cutgood': 'The hem came out straight', 'home.cutbad': 'The hem came out crooked', 'home.left': 'Going in a suit that\u2019s too big', 'home.ready': 'Ready to leave',
    'hall.iron1': 'The neighbor opens the door', 'hall.iron2': 'Asking to borrow an iron and a suit', 'hall.iron3': 'The neighbor lends both', 'hall.groceries': 'The neighbor asks for a favor. Could you pick up groceries?', 'hall.suit1': 'The neighbor opens the door again', 'hall.suit2': 'Asking to borrow a suit', 'hall.suit3': 'The neighbor lends one', 'hall.bye': 'The neighbor, on the way out',
    'street.start': 'Walking to the station. Everything is empty', 'street.shop': 'A shop that\u2019s closed for New Year\u2019s', 'street.machine': 'At the vending machine', 'street.station': 'Arriving at the station',
    'train.1': 'On the train. Looking out at the edge of town', 'train.2': 'Remembering what you once dreamed of', 'train.3': 'You always wanted to work here', 'train.4': 'It feels hollow', 'train.other': 'Someone in the next seat speaks', 'train.5': 'Arriving in Shibuya',
    'shibuya.out': 'Coming out of the station into Shibuya', 'shibuya.tower': 'Looking up at the tower',
    'lobby.desk': 'The front desk asks where you\u2019re going', 'lobby.wrong': 'The wrong floor', 'lobby.lift': 'Alone in the elevator',
    'office.desk': 'The assistant asks who you\u2019re here to see', 'office.wrong': 'That\u2019s the wrong name', 'office.right': 'The assistant shows you in',
    'home.futon': 'Looking at the futon', 'hall.landlord': 'The landlord, waiting for you to move out today', 'hall.meter': 'Looking at the electric meter', 'lobby.plant': 'Looking at the plant',
    'think.floor': 'Forgot which floor it is. A hint to check the messages', 'talk.rumble': 'Your stomach rumbles in front of the interviewer',
    'talk.hello': 'The interviewer says hello', 'talk.q1': 'Why do you want this job?', 'talk.q1pick1': 'First answer', 'talk.q1pick2': 'Second answer', 'talk.q1pick3': 'Third answer', 'talk.q2': 'Tell us about your background', 'talk.q2pick1': 'First answer', 'talk.q2pick2': 'Second answer', 'talk.q2pick3': 'Third answer', 'talk.q3': 'One more question', 'talk.q3pick1': 'First answer', 'talk.q3pick2': 'Second answer', 'talk.q3pick3': 'Third answer', 'talk.test': 'Time for the technical assessment',
    'battle.stare': 'A right answer. The interviewer stares back', 'battle.wrong': 'A wrong answer', 'battle.end': 'The assessment is over',
    'choice.moment': 'The moment before you decide', 'choice.coffee': 'After throwing the coffee', 'choice.restraint': 'After showing restraint', 'choice.move': 'Before the new move', 'choice.after': 'The interviewer is gone and the window is broken'
  });
  // Where to go and who to ask for. The message on the phone says so.
  const floorOf = g => g.num('flr') || 21 + g.hero % 24;
  const HERO = g => ({ outfit: g.has('fitted') ? 'suit' : g.has('dressed') ? 'suit' : g.has('ironed') ? 'polo' : 'pajamas', color: g.has('dressed') || g.has('fitted') ? 'gray' : g.has('ironed') ? 'white' : 'blue' });
  const BOSS = g => ({ id: g.cast('i'), outfit: 'tux', extra: 'round', extraColor: 'gray' });
  Object.assign(S, { floorOf, HERO, BOSS, phoneButton: g => phone(g), openMessages: g => messages(g) });

  const COMPANY = ['マネーマネーテック＆', 'マネー株式会社'], CORP = 'Money Money Tech and Money Corp.';
  /* ---------- the phone ---------- */
  const messages = g => {
    g.flag('read');
    g.tools?.forEach?.(b => b.classList.remove('go'));
    const both = (tag, ja, en) => make(tag, {}, make('span', { lang: 'ja', textContent: ja }), make('small', { textContent: en })), row = (from, ...lines) => make('div', { className: 'message both' }, both('strong', ...from), ...lines.map(l => both('p', ...l)));
    const missed = g.has('called') && !g.has('answered') ? [row(['不在着信', 'Missed call'], [S.nameJa(S.landlord(g.hero)), nameOf(S.landlord(g.hero))])] : [];
    const d = dialog('Messages', ...missed, row([COMPANY.join(''), 'Money Money Tech and Money Corp.'], ['面接　本日12月31日（木）13:00', 'Interview: today, Thursday, December 31, 1:00 PM'], [`${floorOf(g)}階`, `Floor ${floorOf(g)}`], [`担当　${S.nameJa(g.cast('i'))}`, `Ask for ${nameOf(g.cast('i'))}`]), button('Close', 'main-button', () => d.close()));
  };
  function phone(g) {
    const b = button('Phone', 'small-button phone', () => messages(g));
    if (!g.has('read')) b.classList.add('go');
    return b;
  }
  // What they think when they can't remember where to go.
  const forgot = g => [g.words('think.floor', 'The floor number is in my phone messages.'), () => messages(g)];

  /* ---------- the flat ---------- */
  const HOME = 1060;
  // clean: without what came through the window.
  function home(k, w, clean) {
    const { c } = k;
    k.wash(0, 480, '#cfc4a2', '#ddd3b4');
    for (let x = 0; x < w; x += 118) k.box('rgba(120,96,60,.16)', x, 0, 3, 480);
    k.box('#8a6f4a', 0, 0, w, 22); k.box('#75603f', 0, 22, w, 5); k.box('#8a6f4a', 0, 118, w, 8);
    // Damp in the corner.
    k.oval('rgba(110,104,70,.28)', 60, 60, 80, 46); k.oval('rgba(110,104,70,.2)', 24, 130, 40, 60);
    k.wash(480, 600, '#b8b374', '#a09a5c');
    for (let x = -40; x < w; x += 210) { k.poly('#6d7a48', [x, 480], [x + 7, 480], [x - 20, 600], [x - 32, 600]); }
    for (let y = 486; y < 600; y += 9) k.box('rgba(90,88,40,.13)', 0, y, w, 2);
    // The window: a gray morning, roofs and wires.
    k.box('#6d5a3c', 262, 138, 216, 190); k.box('#aab6c2', 272, 148, 196, 170); c.save(); c.beginPath(); c.rect(272, 148, 196, 170); c.clip();
    k.wash(148, 318, '#8d9cae', '#d8d4c8'); [[272, 268, 60], [326, 250, 50], [380, 276, 64], [430, 240, 50]].forEach(([x, y, n], i) => { k.box(i % 2 ? '#6e7683' : '#7d8590', x, y, n, 90); for (let q = 0; q < 6; q++) k.box('#565e6b', x + 8 + q % 2 * 22, y + 12 + (q >> 1) * 20, 12, 10); });
    [[166, 190], [176, 204], [190, 214]].forEach(([a, b]) => { c.strokeStyle = '#3d434e'; c.lineWidth = 2; c.beginPath(); c.moveTo(262, a); c.quadraticCurveTo(370, a + 34, 480, b); c.stroke(); }); c.restore();
    k.box('#6d5a3c', 367, 148, 6, 170); k.box('#5d4b30', 254, 326, 232, 9);
    k.fill('#a9b9b0', () => { c.moveTo(248, 130); c.lineTo(292, 130); c.quadraticCurveTo(286, 240, 262, 344); c.lineTo(246, 344); }); k.fill('#a9b9b0', () => { c.moveTo(492, 130); c.lineTo(448, 130); c.quadraticCurveTo(454, 240, 478, 344); c.lineTo(494, 344); });
    // Bedding on the floor.
    k.round('#e9e4d6', 62, 486, 218, 42, 12); k.round('#6f8fbe', 118, 478, 168, 46, 14); k.round('rgba(255,255,255,.25)', 118, 478, 168, 12, 8); k.round('#fbf8ee', 70, 470, 62, 34, 12);
    // A low table with a mug on it.
    k.round('#8f5f3a', 352, 464, 150, 14, 5); k.box('#75492a', 366, 478, 10, 40); k.box('#75492a', 480, 478, 10, 40); k.round('#d7dce4', 384, 446, 20, 19, 4); k.round('#20242e', 430, 456, 34, 8, 3);
    S.calendar(k, 501, 168, 1, ['12月', '31', '木曜日', 'Thursday, December 31']); S.kagami(k, 898, 351, .62);
    // The closet.
    k.box('#6d5a3c', 560, 150, 184, 334); [[568, 0], [654, 1]].forEach(([x]) => { k.box('#ece4cc', x, 158, 82, 320); k.box('#8b7b5a', x, 300, 82, 4); k.oval('#4b3d26', x + 70, 330, 6, 9); });
    // The kitchen: a sink, a shelf with a jar, and a small fridge.
    k.box('#9aa3a8', 790, 360, 128, 122); k.box('#c9d0d2', 784, 350, 140, 14); k.box('#7e878c', 802, 380, 48, 92); k.box('#7e878c', 858, 380, 48, 92); k.line('#8f989c', 7, [846, 350], [846, 316], [872, 316], [872, 326]);
    k.box('#7a603c', 782, 236, 142, 9); k.round('#5d8f6a', 800, 206, 22, 30, 4); k.round('#b04a3c', 828, 212, 24, 24, 4); k.round('rgba(210,232,236,.8)', 872, 196, 32, 40, 6); k.box('#c9a040', 875, 220, 26, 14); k.box('#8a6f4a', 870, 190, 36, 8);
    k.round('#6a6f7a', 794, 326, 40, 26, 8); k.line('#4a4f5a', 5, [834, 332], [844, 326]);
    // The front door.
    k.box('#5b6167', 958, 138, 96, 346); k.box('#7b8890', 966, 146, 80, 338); k.box('#667078', 976, 330, 60, 8); k.oval('#d8c060', 1034, 330, 6, 6); k.oval('#30363c', 1006, 236, 4, 4);
    for (let x = HOME; x < w; x += 118) k.box('rgba(120,96,60,.1)', x, 126, 118, 354);
    if (!clean) S.mess(k);
    // A bare bulb.
    k.line('#4b4334', 3, [540, 0], [540, 70]); k.oval('#fff3c4', 540, 82, 12, 14); k.glow(540, 84, 190, '255,236,170', .28);
  }
  S.home = home;
  // What happens in the flat, however it's drawn: here, or in 3D in pokemon-story-home.js. goals() runs when what to do next changes.
  // What to do today, shown as a short list. The landlord stays on it until they're out of the building.
  S.tasks = g => [['Figure out what you\u2019re supposed to do today', g.has('read')], ['Avoid your landlord', false], ...(g.has('grocyes') ? [['Pick up groceries', g.has('grocgot')]] : [])];
  S.homeBeats = (g, goals) => {
    async function closet() {
      if (g.has('fitted')) return g.say('home.ready', g.hero);
      if (g.has('ironed') && (g.has('suit') || g.has('dressed'))) return fit();
      if (g.has('ironed')) { g.flag('needssuit'); return g.say('home.nosuit', g.hero); }
      if (g.has('iron')) { await ironing(g); g.flag('ironed'); g.lose('iron'); await g.say('home.ironed', g.hero); if (g.has('suit')) return fit(); g.flag('needssuit'); await g.say('home.nosuit', g.hero); return goals(); }
      g.flag('needsiron');
      await g.say('home.shirt', g.hero);
      goals();
    }
    async function fit() {
      g.flag('dressed');
      g.lose('suit');
      await g.say('home.toobig', g.hero);
      if (await g.ask('', [['cut', null, 'home.pickcut'], ['leave', null, 'home.pickleave']]) === 'cut') {
        g.carry('scissors');
        const good = await hem(g);
        g.flag(good ? 'neat' : 'crooked', 'fitted');
        await g.say(good ? 'home.cutgood' : 'home.cutbad', g.hero);
      } else { g.flag('baggy', 'fitted'); await g.say('home.left', g.hero); }
      goals();
    }
    async function door() {
      if (g.has('fitted')) { await g.say('home.ready', g.hero); return g.go('hall'); }
      if (!g.has('needsiron')) { g.flag('needsiron'); await g.say('home.shirt', g.hero); }
      g.go('hall');
    }
    async function jar() { if (g.has('jar')) return false; await g.say('home.jar', g.hero); const JAR = 5000, much = g.yen(JAR), what = await g.ask(`There\u2019s ${much} in the jar.`, [['yes', 'Take it'], ['put', 'Invest it'], ['no', 'Leave it']]); if (what === 'yes') { g.flag('jar'); g.pay(-JAR); M.sound('coin'); } else if (what === 'put') { const n = await g.ask('Invest it in', [[1, S.FUNDS[0][0]], [2, S.FUNDS[1][0]], [3, 'Give it all to SoftBank'], [0, 'Never mind']]); if (n) { g.flag('jar'); g.invest(n, JAR); M.sound('coin'); await g.flash(`${S.FUNDS[n - 1][0]}: ${much}`); } } return g.has('jar'); }
    return { closet, fit, door, jar };
  };
  S.scene('home', { chapter: 1, step: 0, name: 'Home', async run(g) {
    g.tools = [phone(g)];
    const goals = () => g.goal(!g.has('ironed') ? g.has('iron') ? 'Iron the shirt' : g.has('needsiron') ? 'Borrow an iron' : 'Get dressed' : !g.has('fitted') ? g.has('suit') ? 'Try on the suit' : 'Borrow a suit' : 'Go to the station');
    goals();
    const beats = S.homeBeats(g, goals), { closet, door } = beats;
    let open = 0, sway = 0, dark = false, water = 0, coins = 0, bird = 0;
    const place = g.walk({ wide: HOME, start: g.has('awake') ? 930 : 190, wear: () => HERO(g), back: { name: 'home', paint: home },
      hint: () => !g.has('ironed') ? g.has('iron') ? 'Iron the shirt by the closet.' : g.has('needsiron') ? 'Knock next door.' : 'Look in the closet.' : !g.has('fitted') ? g.has('suit') ? 'Tap the suit to put it on.' : 'Knock next door.' : 'Go to the station.',
      draw(k, t, dt) {
        const { c } = k;
        sway += ((open ? 1 : 0) - sway) * dt * 3; water -= dt; coins -= dt;
        // The window slides open and the curtains blow.
        if (open) { k.box('#c4d4e4', 272, 148, 94, 170); c.save(); c.beginPath(); c.rect(272, 148, 94, 170); c.clip(); k.wash(148, 318, '#9cb4d0', '#e8e4d4'); k.box('#6e7683', 288, 262, 60, 60); if ((bird += dt) < 3) { const x = 300 + bird * 40, y = 240 - bird * 60; k.line('#30343e', 4, [x - 12, y - Math.sin(t * 18) * 8], [x, y], [x + 12, y - Math.sin(t * 18) * 8]); } c.restore(); for (let i = 0; i < 3; i++) { const q = (t * .7 + i / 3) % 1; k.line(`rgba(255,255,255,${.7 * (1 - q)})`, 3, [320 + q * 170, 190 + i * 40], [360 + q * 170, 184 + i * 40]); } }
        const s = sway * (22 + Math.sin(t * 4) * 12); k.fill('#a9b9b0', () => { c.moveTo(248, 130); c.lineTo(292, 130); c.quadraticCurveTo(286 + s, 240, 262 + s * 1.6, 344); c.lineTo(246 + s, 344); }); k.fill('#94a69c', () => { c.moveTo(270, 130); c.lineTo(278, 130); c.quadraticCurveTo(274 + s, 240, 256 + s * 1.5, 344); c.lineTo(251 + s * 1.4, 344); });
        // Scissors on the table until they're picked up, and a cup of tea.
        if (!g.num('bscissors')) { k.line('#d8dee8', 5, [452, 460], [480, 452]); k.oval('#e04848', 446, 460, 6, 4); k.oval('#c83838', 450, 454, 6, 4); }
        if (!g.has('tea')) for (let i = 0; i < 2; i++) { const q = (t * .5 + i / 2) % 1; k.oval(`rgba(255,255,255,${.5 * (1 - q)})`, 394 + Math.sin(t * 2 + i) * 4, 442 - q * 26, 5, 6); }
        k.box('#d2e8ec', 874, 202, 28, 16); if (!g.has('jar')) { k.oval('#e8c050', 882, 217, 5, 3); k.oval('#e8c050', 892, 215, 5, 3); } else k.box('#d2e8ec', 875, 218, 26, 17);
        if (coins > 0) for (let i = 0; i < 6; i++) k.oval('#f8d038', 860 + i * 10, 236 + (1 - coins) * (170 + i * 14), 6, 6);
        if (water > 0) { k.box('rgba(140,200,240,.9)', 869, 326, 5, 26); for (let i = 0; i < 3; i++) k.oval('rgba(200,230,250,.8)', 864 + i * 8, 350 + Math.sin(t * 20 + i) * 2, 5, 3); }
        if (g.has('iron') && !g.has('ironed')) { k.line('#5d646e', 9, [640, 520], [716, 446]); k.line('#5d646e', 9, [716, 520], [640, 446]); k.round('#22222b', 614, 430, 136, 22, 10); k.round('#b8c4d8', 618, 434, 128, 14, 7); k.poly('#fff', [640, 434], [716, 434], [708, 422], [650, 424]); }
        if (g.has('ironed')) { k.round('#22222b', 604, 498, 52, 24, 6); k.round('#e04848', 608, 502, 44, 13, 5); }
        if (dark) { k.box('rgba(16,18,46,.5)', 0, 0, 2400, 600); k.glow(370, 240, 240, '180,200,240', .3); }
      },
      things: () => [
        { x: 650, y: 60, box: [562, 152, 742, 482], next: !g.has('fitted') && (g.has('iron') || !g.has('needsiron')) && (!g.has('ironed') || g.has('suit')), label: g.has('ironed') && !g.has('fitted') && g.has('suit') ? 'Try on the suit' : g.has('iron') && !g.has('ironed') ? 'Iron the shirt' : 'Closet', run: closet },
        { x: 1005, y: 96, box: [960, 140, 1052, 482], exit: true, next: g.has('fitted') || g.has('needsiron') && !g.has('iron') || g.has('ironed') && !g.has('suit'), label: 'Go out', run: door },
        { x: 370, box: [262, 138, 478, 328], y: 82, small: true, label: open ? 'Close the window' : 'Open the window', run: async () => { open = !open; bird = 0; M.sound('clunk'); if (open) { await g.wait(700); await g.say('home.window', g.hero); } } },
        { x: 394, y: 390, box: [376, 436, 414, 468], small: true, label: g.has('tea') ? 'Empty cup' : 'Drink the tea', run: async () => { if (g.has('tea')) return; M.sound('glug'); g.flag('tea'); g.num('buzz', Math.min(6, g.num('buzz') + 1)); } },
        ...(g.num('bscissors') ? [] : [{ x: 470, y: 390, box: [434, 440, 492, 470], small: true, label: 'Scissors', run: async () => { g.carry('scissors'); M.sound('flick'); } }]),
        { x: 540, y: 110, box: [518, 60, 562, 104], small: true, label: dark ? 'Light on' : 'Light off', run: async () => { dark = !dark; M.sound('tick'); } },
        { x: 528, y: 120, box: [498, 162, 558, 246], small: true, label: 'Calendar', run: async () => { await g.say('home.calendar', g.hero); } },
        { x: 846, y: 270, box: [786, 312, 922, 480], small: true, label: 'Drink some water', run: async () => { water = 1.4; M.sound('glug'); g.num('tummy', Math.max(0, g.num('tummy') - 2)); await g.wait(900); } },
        { x: 888, y: 140, box: [866, 188, 910, 238], small: true, label: g.has('jar') ? 'Empty jar' : 'Savings jar', run: async () => { if (await beats.jar()) coins = 1; } },
        { x: 190, y: 400, box: [62, 466, 288, 530], small: true, label: 'Futon', run: async () => { await g.say('home.futon', g.hero); } }
      ] });
    g.ironing = () => { if (!g.has('ironed') && place.x > 540 && place.x < 760) place.busy(closet); };
    g.tryOn = () => place.busy(closet);
    if (!g.has('awake')) await place.busy(async () => { await g.wait(500); await g.say('home.wake'); g.flag('awake'); });
  } });

  // Rub until every wrinkle is gone.
  function ironing(g) {
    return new Promise(done => {
      const wrinkles = Array.from({ length: 16 }, (_, i) => ({ x: .22 + (i % 4) * .185 + Math.random() * .05, y: .3 + (i >> 2) * .13 + Math.random() * .04, a: Math.random() * 3, left: 1 }));
      let at = null, puff = [], over = 0, was = null;
      const hint = g.panel(make('p', { textContent: 'Rub out the wrinkles.' }));
      hint.classList.add('low');
      const back = g.hold();
      const box = () => { const v = g.W, s = Math.min(v * .94, 470); return [(v - s) / 2, 70, s, 440]; };
      g.stage((k, t, dt) => {
        const { c } = k, v = g.W, [x0, y0, w, h] = box(), X = n => x0 + n * w, Y = n => y0 + n * h;
        k.wash(0, 600, '#ddd3b4', '#b8a988');
        k.round('#8fa3c4', x0 - 20, y0 - 10, w + 40, h + 24, 40); k.round('#aebfda', x0 - 8, y0 + 2, w + 16, h, 34);
        k.fill('#fbfbf6', () => { [[.3, .08], [.42, .04], [.5, .1], [.58, .04], [.7, .08], [.98, .3], [.86, .46], [.76, .36], [.76, .96], [.24, .96], [.24, .36], [.14, .46], [.02, .3]].forEach(([a, b], i) => i ? c.lineTo(X(a), Y(b)) : c.moveTo(X(a), Y(b))); });
        c.strokeStyle = '#282830'; c.lineWidth = 4; c.lineJoin = 'round'; c.stroke();
        k.poly('#e4e8ee', [X(.4), Y(.04)], [X(.5), Y(.1)], [X(.6), Y(.04)], [X(.55), Y(.17)], [X(.5), Y(.11)], [X(.45), Y(.17)]); for (let i = 0; i < 5; i++) k.oval('#c4ccd8', X(.5), Y(.24 + i * .15), 5, 5);
        wrinkles.forEach(q => { if (q.left <= 0) return; c.strokeStyle = `rgba(90,104,130,${q.left * .75})`; c.lineWidth = 4; c.beginPath(); for (let i = 0; i < 4; i++) c.lineTo(X(q.x) + Math.cos(q.a) * (i - 1.5) * 22 + (i % 2 ? 7 : -7), Y(q.y) + Math.sin(q.a) * (i - 1.5) * 18); c.stroke(); });
        if (at) {
          const [ax, ay] = at, moved = was ? Math.hypot(ax - was[0], ay - was[1]) : 0;
          if (moved > 1) { wrinkles.forEach(q => { if (q.left > 0 && Math.hypot(X(q.x) - ax, Y(q.y) - ay) < 62) { q.left -= Math.min(.2, moved / 260); if (q.left <= 0) M.sound('tick'); } }); if (Math.random() < .5) puff.push({ x: ax + (Math.random() - .5) * 60, y: ay - 24, n: 1 }); }
          was = [ax, ay];
          k.fill('#9aa6b8', () => { c.moveTo(ax - 52, ay + 26); c.quadraticCurveTo(ax - 40, ay - 26, ax + 60, ay + 26); }); k.fill('#e04848', () => { c.moveTo(ax - 46, ay + 12); c.quadraticCurveTo(ax - 30, ay - 40, ax + 44, ay + 12); }); k.line('#30323e', 10, [ax - 30, ay - 14], [ax - 18, ay - 40], [ax + 14, ay - 34]);
        }
        puff = puff.filter(p => (p.n -= dt * 1.1) > 0);
        puff.forEach(p => k.oval(`rgba(255,255,255,${p.n * .6})`, p.x, p.y - (1 - p.n) * 70, 16 + (1 - p.n) * 26, 14 + (1 - p.n) * 22));
        if (wrinkles.every(q => q.left <= 0) && !over) { over = 1; M.sound('win'); g.wait(900).then(() => { hint.remove(); back(); done(); }); }
      }, { down(x, y) { at = [x, y]; was = null; }, move(x, y) { if (at) at = [x, y]; }, up() { at = null; was = null; } });
    });
  }

  // Follow the dotted line with the scissors. True when it's straight enough.
  function hem(g) {
    return new Promise(done => {
      const cuts = [], sum = [];
      let n = 0, x = 0, path = [], held = false, over = false;
      const wave = (q, i) => Math.sin(q * 6.3 * (1 + i * .25) + i * 2) * (7 + i * 7);
      const hint = g.panel(make('p', { textContent: 'Cut along the line.' }));
      hint.classList.add('low');
      const back = g.hold();
      const Y = [190, 320, 450];
      g.stage((k, t) => {
        const { c } = k, v = g.W, x0 = v / 2 - Math.min(v * .42, 230), wide = Math.min(v * .84, 460);
        k.wash(0, 600, '#b8b374', '#a09a5c'); for (let y = 0; y < 600; y += 10) k.box('rgba(90,88,40,.12)', 0, y, v, 2);
        k.round('#8d93a3', x0 - 14, 90, wide + 28, 430, 14); k.round('#7c8293', x0 - 14, 90, wide + 28, 30, 10); for (let i = 1; i < 9; i++) k.box('rgba(255,255,255,.07)', x0 + i * wide / 9, 120, 3, 400);
        Y.forEach((y, i) => { c.setLineDash([12, 10]); c.strokeStyle = i === n ? '#fff' : 'rgba(255,255,255,.35)'; c.lineWidth = 4; c.beginPath(); for (let q = 0; q <= 1.001; q += .05) c.lineTo(x0 + q * wide, y + wave(q, i)); c.stroke(); c.setLineDash([]); });
        [...cuts, path].forEach(p => { if (p.length > 1) { k.line('#30323e', 7, ...p); k.line('#a09a5c', 3, ...p); } });
        const [sx, sy] = path.at(-1) || [x0 - 4, Y[n] ?? 450], bite = held ? Math.abs(Math.sin(t * 14)) * .35 : .3;
        c.save(); c.translate(sx, sy); [-1, 1].forEach(s => { c.save(); c.rotate(s * bite); k.line('#d8dee8', 9, [-6, 0], [44, 0]); k.line('#282830', 2, [-6, 4], [44, 1]); c.strokeStyle = '#e04848'; c.lineWidth = 8; c.beginPath(); c.ellipse(-26, s * -9, 17, 11, 0, 0, 7); c.stroke(); c.restore(); }); c.restore();
      }, {
        down(px, py) { if (over) return; const v = g.W, x0 = v / 2 - Math.min(v * .42, 230); if (!path.length) path = [[x0, Y[n]]]; held = true; this.last = [px, py]; },
        move(px, py) {
          if (!held || over) return;
          const v = g.W, x0 = v / 2 - Math.min(v * .42, 230), wide = Math.min(v * .84, 460), [lx, ly] = path.at(-1), dx = Math.max(0, px - this.last[0]), dy = py - this.last[1];
          this.last = [px, py];
          if (dx < .5) return;
          const nx = Math.min(x0 + wide, lx + dx), ny = Math.max(Y[n] - 55, Math.min(Y[n] + 55, ly + dy));
          path.push([nx, ny]);
          sum.push(Math.abs(ny - Y[n] - wave((nx - x0) / wide, n)) * dx);
          if (Math.floor(nx / 40) !== Math.floor(lx / 40)) M.sound('tick');
          if (nx >= x0 + wide - 1) { cuts.push(path); path = []; held = false; n++; M.sound('flip'); if (n === 3) { over = true; n = 2; const off = sum.reduce((a, b) => a + b, 0) / (wide * 3); M.sound(off < 13 ? 'good' : 'bad'); g.wait(900).then(() => { hint.remove(); back(); done(off < 13); }); } }
        },
        up() { held = false; }
      });
    });
  }

  /* ---------- outside the door ---------- */
  function hall(k, w) {
    const { c } = k;
    k.wash(0, 600, '#8fa0b4', '#c8ccc8');
    for (let i = 0; i < 9; i++) { const x = i * 190 - 30, h = 150 + (i * 67) % 130; k.box(i % 2 ? '#8b96a4' : '#7f8a99', x, 430 - h, 150, h + 40); for (let q = 0; q < 24; q++) k.box((q * 7 + i) % 5 ? '#6b7584' : '#e8dca4', x + 12 + (q % 4) * 34, 446 - h + (q >> 2) * 34, 18, 14); }
    k.box('#c3bfb2', 0, 0, w, 96); k.box('#a8a496', 0, 96, w, 10);
    k.box('#d8d4c6', 0, 106, w, 384); for (let i = 0; i < 40; i++) k.oval('rgba(120,116,100,.12)', k.r() * w, 110 + k.r() * 370, 10 + k.r() * 60, 4 + k.r() * 14);
    [[110, '201', '#5f7f8c'], [470, '202', '#8c5f4c'], [800, '203', '#7d7d78']].forEach(([x, n, color], i) => { k.box('#6b6a62', x - 8, 170, 126, 320); k.box(color, x, 178, 110, 312); k.box('rgba(255,255,255,.12)', x + 8, 186, 94, 120); k.box('rgba(0,0,0,.2)', x + 22, 340, 66, 9); k.oval('#d8c060', x + 94, 350, 6, 6); k.round('#f2efe4', x + 32, 206, 46, 24, 3); k.text(n, x + 55, 219, 18, '#30323e', ''); if (i === 2) { k.line('#9a7a4c', 13, [x - 4, 260], [x + 114, 330]); k.line('#9a7a4c', 13, [x + 114, 250], [x - 4, 400]); } });
    k.round('#e6e8ea', 634, 392, 88, 98, 6); k.oval('#9aa6b0', 678, 446, 28, 28); k.oval('#c8d4dc', 678, 446, 20, 20); k.box('#b8bec4', 640, 398, 76, 12);
    k.round('#a8b0b0', 262, 226, 54, 74, 5); k.oval('#eef0ea', 289, 256, 17, 17); k.line('#30323e', 2, [289, 256], [297, 247]); k.line('#8a9090', 6, [289, 300], [289, 490]);
    k.line('#4060a0', 7, [362, 300], [374, 470]); k.line('#4060a0', 5, [360, 300], [350, 292], [344, 302]);
    S.notice(k, 165, 238, 72, 88, [['退去通知書', 14], ['二か月以内に'], ['退去して下さい'], ['十月三十一日']], 'Notice to vacate, dated October 31'); S.wreath(k, 525, 272, .95); S.kadomatsu(k, 601, 491, .78);
    k.box('#a8a496', 0, 490, w, 110); k.box('#969284', 0, 490, w, 8); for (let x = 0; x < w; x += 160) k.box('rgba(0,0,0,.08)', x, 498, 3, 110);
    k.box('#7d8a94', 1000, 106, w - 1000, 384); for (let i = 0; i < 7; i++) k.box(i % 2 ? '#8d8a7c' : '#a19d8e', 1010 + i * 16, 470 - i * 34, w, 34);
  }
  // The neighbor and her two little ones, the first in her arms. Change who they are here. When the main character is one of them, another family lives there.
  S.family = hero => hero === 37 || hero === 38 ? FAMILIES[1] : FAMILIES[0];
  // cut: the baby's head in its own picture. put: [the middle of that, where it goes, size, turn]. lids: closed eyes. hold: where the blanket goes and its size. strap: over her shoulder, and to where.
  const FAMILIES = [
    { mom: 38, kids: [10103, 37], cut: [[50, 60], [130, 20], [255, 62], [245, 115], [208, 152], [172, 165], [160, 205], [80, 205], [50, 160]], put: [140, 125, 219, 196, .62, .16], lids: [[132, 141, 24, 20, '#f6f9fd', '#3c5a7c']], hold: [272, 222, 1], strap: [[320, 146], [292, 156], [268, 190]] },
    { mom: 40, kids: [174, 173], cut: [[150, 20], [300, 20], [345, 190], [330, 260], [80, 260], [70, 180]], put: [210, 170, 174, 246, .44, .2], lids: [[107, 194, 21, 34, '#f7d3d8', '#8a4a58'], [218, 190, 36, 36, '#f7d3d8', '#8a4a58']], hold: [220, 274, 1.06], strap: [[334, 246], [296, 234], [236, 254]] }
  ];
  // A picture of her at the door, nursing the baby under a blanket. Null until it's loaded.
  const homes = new Map();
  function atDoor(g) {
    const f = S.family(g.hero);
    if (!homes.has(f)) { homes.set(f, null); Promise.all([f.mom, ...f.kids].map(PokemonClothes.picture)).then(([mom, baby, kid]) => homes.set(f, { mom: nursing(f, mom, baby), kid: whole(c => c.drawImage(kid, 0, 0, 400, 400)) })).catch(() => homes.delete(f)); }
    return homes.get(f);
  }
  // A square picture the way the 3D view and the flat one want it, with where the drawing starts and ends.
  function whole(draw) {
    const art = document.createElement('canvas'), c = art.getContext('2d', { willReadFrequently: true }); art.width = art.height = 400; draw(c);
    const d = c.getImageData(0, 0, 400, 400).data, box = [400, 400, 0, 0]; for (let i = 3; i < d.length; i += 4) if (d[i] > 40) { const x = (i >> 2) % 400, y = (i >> 2) / 400 | 0; box[0] = Math.min(box[0], x); box[1] = Math.min(box[1], y); box[2] = Math.max(box[2], x + 1); box[3] = Math.max(box[3], y + 1); }
    return { art, full: art, box: box.map(v => v * 1.5), src: art.toDataURL() };
  }
  const nursing = (f, mom, baby) => whole(c => {
    const ink = '#3a3030', [hx, hy, px, py, size, turn] = f.put, line = (w, color, draw) => { c.lineWidth = w; c.strokeStyle = color; c.beginPath(); draw(); c.stroke(); };
    c.lineCap = c.lineJoin = 'round';
    c.drawImage(mom, 0, 0, 400, 400);
    // The strap stays on her.
    c.globalCompositeOperation = 'source-atop'; for (const [w, color] of [[25, ink], [19, '#6fa8a0']]) line(w, color, () => { c.moveTo(...f.strap[0]); c.quadraticCurveTo(...f.strap[1], ...f.strap[2]); }); c.globalCompositeOperation = 'source-over';
    // The baby, eyes closed, turned to her.
    c.save(); c.translate(px, py); c.rotate(turn); c.scale(-size, size); c.translate(-hx, -hy); c.save(); c.beginPath(); f.cut.forEach(p => c.lineTo(...p)); c.clip(); c.drawImage(baby, 0, 0, 400, 400); c.restore();
    for (const [x, y, rx, ry, skin, lash] of f.lids) { c.fillStyle = skin; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, 7); c.fill(); line(6, lash, () => c.ellipse(x, y - ry * .1, rx * .74, ry * .5, 0, .25, 2.9)); }
    c.restore();
    // The blanket, tucked up to its nose.
    c.save(); c.translate(...f.hold); c.scale(f.hold[2], f.hold[2]);
    const wrap = () => { c.moveTo(-84, 14); c.quadraticCurveTo(-58, 22, -36, 2); c.quadraticCurveTo(-26, -30, 2, -42); c.quadraticCurveTo(36, -42, 48, -14); c.quadraticCurveTo(58, 22, 30, 42); c.quadraticCurveTo(-10, 60, -56, 46); c.quadraticCurveTo(-80, 38, -84, 14); };
    c.beginPath(); wrap(); c.fillStyle = '#8cc4ba'; c.fill(); c.save(); c.clip(); c.fillStyle = '#6fa8a0'; c.beginPath(); c.ellipse(-14, 64, 84, 32, -.12, 0, 7); c.fill(); c.fillStyle = '#fff6dc';
    for (const [x, y] of [[-58, 30], [-30, 20], [-12, -6], [8, -28], [4, 20], [26, -4], [-36, 44], [34, 24], [0, 42]]) { c.beginPath(); c.arc(x, y, 4, 0, 7); c.fill(); }
    c.restore(); line(3, ink, wrap); line(2.2, 'rgba(40,60,60,.5)', () => { c.moveTo(-30, 2); c.quadraticCurveTo(-14, 26, 24, 30); c.moveTo(4, -36); c.quadraticCurveTo(-4, -14, 10, 4); }); c.restore();
  });

  // What happens outside the door, drawn here or in 3D in pokemon-story-hall.js. open(yes) moves the neighbor's door, goals() runs when what to do next changes.
  S.hallBeats = (g, goals, open) => {
    const aim = () => g.has('fitted') ? 'Go to the station' : !g.has('iron') ? 'Borrow an iron' : !g.has('suit') && !g.has('dressed') ? 'Borrow a suit' : 'Go back home';
    async function notice() { M.sound('flip'); await S.eviction(S.landlord(g.hero)); g.flag('notice'); await g.say('hall.notice', g.hero); }
    async function knock() {
      const n = g.cast('n'), face = () => atDoor(g)?.mom.src;
      if (aim() === 'Go back home') return g.flash(aim());
      M.sound('tick');
      await g.wait(450);
      M.sound('tick');
      await g.wait(500);
      await open(true);
      if (g.has('fitted')) await g.say('hall.bye', n, face());
      // One visit for both. The second part is for a save that already had the iron.
      else if (!g.has('iron')) { await g.say('hall.iron1', n, face()); await g.say('hall.iron2', g.hero); await g.say('hall.iron3', n, face()); g.flag('iron', 'needsiron', 'suit'); g.carry('iron'); g.carry('suit'); M.sound('coin'); await g.flash('You borrowed an iron and a suit'); await g.join(n); }
      else { await g.say('hall.suit1', n, face()); await g.say('hall.suit2', g.hero); await g.say('hall.suit3', n, face()); g.flag('suit'); g.carry('suit'); M.sound('coin'); await g.flash('You borrowed a suit'); await g.join(n); }
      // A favor, only if they want to. Asked once, and the street uses the answer.
      if (!g.has('grocyes') && !g.has('grocno')) { await g.say('hall.groceries', n, face()); g.flag(await g.ask('Pick up groceries?', [['grocyes', 'Yes'], ['grocno', 'No']])); }
      await open(false);
      goals();
    }
    atDoor(g);
    return { aim, notice, knock, neighbor: () => atDoor(g) };
  };
  S.scene('hall', { chapter: 1, step: 0, name: 'Next door', async run(g) {
    g.tools = [phone(g)];
    let out = false, shake = 0;
    const lord = S.landlord(g.hero);
    const { aim, notice, knock } = S.hallBeats(g, () => goals(), async yes => { out = yes; }), goals = () => g.goal(aim());
    goals();
    const place = g.walk({ wide: 1120, start: 165, wear: () => HERO(g), back: { name: 'hall', paint: hall },
      draw(k, t, dt, me) { k.mon(g.ready({ id: lord, extra: 'bowtie' }), 950, 524, 116, { flip: me > 950, tall: 1 + Math.sin(t * 2.2) * .012 }); if ((shake -= dt) > 0) { const d = Math.sin(t * 50) * 4; k.round('#e6e8ea', 634 + d, 392, 88, 98, 6); k.oval('#9aa6b0', 678 + d, 446, 28, 28); k.oval('#c8d4dc', 678 + d, 446, 20, 20); k.line('#6888b0', 5, [664 + d, 440 + Math.sin(t * 20) * 8], [692 + d, 452]); } if (out) { k.box('#2c2622', 470, 178, 110, 312); k.glow(525, 330, 130, '255,220,150', .35); const home = atDoor(g); if (home) { k.mon(home.mom, 530, 492, 140, { tall: 1 + Math.sin(t * 2) * .01 }); k.mon(home.kid, 596, 502, 66, { lift: Math.abs(Math.sin(t * 3)) * 3 }); } } },
      hint: () => g.goalText === 'Go back home' ? 'Go back in through my door, 201.' : g.has('fitted') ? 'The stairs are to the right.' : 'Knock on the door next to mine.',
      things: () => [{ x: 165, y: 120, box: [110, 178, 220, 490], exit: true, next: g.goalText === 'Go back home', label: 'Go home', run: () => g.go('home') }, { x: 165, y: 200, box: [127, 232, 203, 330], small: true, label: 'Notice', run: notice }, { x: 440, y: 120, box: [470, 178, 580, 490], next: g.goalText.startsWith('Borrow'), label: 'Knock next door', run: knock }, { x: 289, y: 190, box: [262, 226, 316, 300], small: true, label: 'Electric meter', run: async () => { M.sound('tick'); await g.say('hall.meter', g.hero); } }, { x: 678, y: 340, box: [634, 392, 722, 490], small: true, label: 'Washing machine', run: async () => { M.sound('grr'); shake = 1.4; await g.wait(1200); } }, { x: 950, y: 360, stand: 860, box: [896, 402, 1002, 530], label: 'Landlord', run: () => g.say('hall.landlord', lord) }, { x: 1060, y: 90, box: [1004, 240, 1118, 490], exit: true, next: g.has('fitted'), label: 'Stairs', run: async () => { if (g.has('fitted')) return g.go('street'); await g.flash(g.goalText); } }] });
    if (!g.has('notice')) place.busy(async () => { await g.wait(700); await notice(); });
  } });

  /* ---------- the empty street ---------- */
  const STREET = 2700;
  function street(k, w) {
    const { c } = k;
    k.wash(0, 430, '#9aa8b8', '#c9ccc9', '#dcd8cc');
    k.ridge('#a3adb8', 330, 34, 26, .1); k.ridge('#8f9aa6', 370, 20, 22, .1);
    const shop = (x, wide, tall, wall, awning, sign) => {
      k.box(wall, x, 470 - tall, wide, tall); k.box('rgba(0,0,0,.12)', x, 470 - tall, wide, 12);
      for (let i = 0; i < Math.floor(wide / 90); i++) { k.box('#5d6673', x + 24 + i * 88, 486 - tall, 46, 44); k.box('#77818e', x + 24 + i * 88, 486 - tall, 21, 44); }
      k.box('#a9adb0', x + 18, 338, wide - 36, 132); for (let y = 344; y < 470; y += 9) k.box('rgba(60,66,76,.28)', x + 18, y, wide - 36, 3);
      k.poly(awning, [x + 6, 316], [x + wide - 6, 316], [x + wide + 8, 346], [x - 8, 346]); for (let i = 0; i < wide / 40; i++) k.box('rgba(255,255,255,.16)', x + i * 40, 318, 18, 26);
      k.round('#e8e2cf', x + wide / 2 - 44, 270, 88, 38, 3); k.sign(sign[0], sign[1], x + wide / 2, 290, 24, '#6b5a4a');
    };
    shop(40, 270, 260, '#b5a890', '#7d5a4c', ['薬局', 'Drugstore']); shop(330, 300, 300, '#a8aca6', '#4d6b66', ['酒店', 'Liquor store']); shop(700, 250, 240, '#bcae98', '#8a7a4a', ['本屋', 'Bookstore']); shop(1200, 320, 290, '#9fa4ac', '#6a5070', ['食堂', 'Diner']); shop(1580, 260, 250, '#b8a58c', '#4c5f7d', ['時計', 'Watches']);
    for (const x of [245, 400, 1290]) S.notice(k, x, 362, 92, 78, ['年末年始休業', '12/30〜1/3'], 'Closed for New Year\u2019s, December 30 to January 3'); S.notice(k, 885, 362, 92, 78, ['本年もありがとう', 'ございました'], 'Thank you for this year'); S.rope(k, 1710, 356, 210, .9);
    // A flag for the sale that's over.
    k.box('#8a8f98', 646, 236, 5, 236); k.box('#8a8f98', 646, 240, 46, 4); k.poly('#c8322e', [652, 244], [690, 244], [688, 440], [652, 444]); k.sign('歳末大売出し', 'Year-end sale', 671, 264, 27, '#fff4d0', { down: true }); for (const x of [1188, 1534]) S.kadomatsu(k, x, 474, .85);
    // An empty lot with a fence.
    k.box('#9ea08c', 1880, 440, 320, 30); for (let i = 0; i < 24; i++) k.poly('#7f8a5c', [1890 + i * 13, 452], [1894 + i * 13, 424 - (i * 7) % 16], [1900 + i * 13, 452]); for (let x = 1880; x < 2200; x += 22) k.line('rgba(80,86,92,.7)', 2, [x, 360], [x + 22, 470]); for (let x = 1880; x < 2200; x += 22) k.line('rgba(80,86,92,.7)', 2, [x + 22, 360], [x, 470]); k.line('#6a7078', 5, [1880, 358], [2200, 358]);
    S.notice(k, 1965, 366, 84, 84, [['初詣', 30], ['一月一日']], 'First shrine visit of the year, January 1'); S.notice(k, 2130, 370, 84, 78, [['大晦日'], ['終夜運転']], 'New Year\u2019s Eve: trains run all night', { head: '#3f6fa8' });
    // The station.
    k.box('#d6d8d6', 2280, 210, w - 2280, 260); k.box('#3f6fa8', 2280, 210, w - 2280, 44); k.sign('駅', 'Station', 2400, 233, 34); k.box('#30363e', 2340, 300, 150, 170); k.box('#e8d690', 2352, 312, 126, 158); for (let i = 0; i < 3; i++) { k.round('#8d98a4', 2356 + i * 44, 414, 26, 56, 4); k.box('#58c070', 2362 + i * 44, 420, 14, 6); } k.box('#30363e', 2530, 300, 120, 80); k.box('#223', 2536, 306, 108, 68); k.sign('渋谷', 'To Shibuya, 11:42', 2590, 326, 22, '#f8c048'); k.text('11:42', 2590, 354, 22, '#f8c048', ''); for (const x of [2318, 2512]) S.kadomatsu(k, x, 474, .8);
    k.box('#a6a69c', 0, 470, w, 34); k.box('#8f8f86', 0, 500, w, 6); k.wash(506, 600, '#6d7076', '#5b5e64'); for (let x = 20; x < w; x += 150) k.box('rgba(240,238,220,.5)', x, 560, 74, 8);
    for (let i = 0; i < 26; i++) k.line('rgba(40,42,48,.25)', 2, [k.r() * w, 520 + k.r() * 70], [k.r() * w * .02 + k.r() * w, 520 + k.r() * 70].map((n, q, a) => q ? a[1] : Math.min(w, a[0]))) ;
    // Poles and wires.
    for (let x = 150; x < w; x += 420) { k.box('#6e6a62', x, 60, 13, 410); k.box('#5d5a52', x - 34, 96, 82, 8); k.box('#5d5a52', x - 26, 126, 66, 7); k.round('#7e8890', x + 13, 140, 22, 36, 4); for (const [y, s] of [[96, 40], [104, 52], [128, 44]]) { c.strokeStyle = '#3f444c'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(x + 6, y); c.quadraticCurveTo(x + 216, y + s, x + 426, y); c.stroke(); } }
  }
  S.scene('street', { chapter: 1, step: 2, name: 'The walk', async run(g) {
    g.goal('Walk to the station');
    g.tools = [phone(g)];
    let drop = 0, falling = 'coffee', dust = 0, scared = false, away = 0;
    const place = g.walk({ wide: STREET, start: 90, speed: 250, wear: () => HERO(g), back: { name: 'street', paint: street },
      hint: () => 'The station is to the right.',
      draw(k, t, dt) {
        const { c } = k;
        k.round('#d83c3c', 1010, 330, 92, 142, 6); k.box('#f4f4ec', 1020, 340, 72, 62); for (let i = 0; i < 8; i++) k.round(['#8a5a34', '#3f74cc', '#38a060', '#d8a030'][i % 4], 1026 + (i % 4) * 16, 346 + (i >> 2) * 28, 11, 22, 3); k.box('#30323e', 1030, 444, 52, 18); k.round('#fff', 1020, 408, 72, 22, 3); k.sign('あったか〜い', 'Hot drinks', 1056, 419, 11.5, '#d83c3c'); k.glow(1056, 380, 120, '255,240,220', .18 + (Math.sin(t * 23) > .96 ? -.14 : 0));
        const p = (t / 11) % 1, x = STREET * (1 - p); c.save(); c.translate(x, 540 - Math.abs(Math.sin(t * 2.3)) * 34); c.rotate(t * 2.4); k.box('#e6e2d2', -14, -10, 28, 20); k.box('#a8a494', -9, -5, 18, 2); k.box('#a8a494', -9, 0, 14, 2); c.restore();
        if (drop > 0) { drop -= dt; k.c.save(); k.c.translate(1056, 452 - Math.max(0, drop - .3) * 120); k.c.rotate(1.57); S.items[falling].draw(k, g, t); k.c.restore(); }
        if (dust > 0) { dust -= dt; for (let i = 0; i < 9; i++) k.oval(`rgba(230,224,206,${dust * .6})`, 720 + i * 26, 342 + (1 - dust) * (60 + i % 3 * 30), 8, 8); for (let y = 344; y < 470; y += 9) k.box('rgba(60,66,76,.3)', 718 + Math.sin(t * 60 + y) * 3, y, 214, 3); }
        const cx = 790 + away * 700, fly = 0; if (scared) away = Math.min(1, away + dt * .7); k.c.save(); k.c.translate(0, -away * 170); k.fill('#23262e', () => { c.ellipse(cx, 118 + Math.sin(t * 3) * .8, 13, 9, -.3, 0, 7); }); k.oval('#23262e', cx - 11, 109, 6, 6); k.poly('#23262e', [cx + 8, 118], [cx + 28, 126], [cx + 8, 124]); k.poly('#c8a040', [cx - 16, 108], [cx - 24, 111], [cx - 16, 112]); k.c.restore();
      },
      things: () => [{ x: 825, y: 210, box: [718, 256, 932, 470], label: 'Closed shop', run: async () => { dust = 1; scared = true; M.sound('clunk'); await g.wait(500); await g.say('street.shop', g.hero); } }, { x: 1056, y: 262, box: [1008, 326, 1104, 474], label: 'Vending machine', run: machine }, { x: 2415, y: 200, box: [2340, 298, 2490, 472], exit: true, next: true, label: 'Station', run: station }, { x: 2050, y: 300, box: [1880, 356, 2200, 472], small: true, label: 'Rattle the fence', run: async () => { M.sound('clunk'); await g.wait(300); } }] });
    async function machine() {
      await g.say('street.machine', g.hero);
      const what = await g.ask('', [['coffee', 'Coffee, \u00a5130'], ['water', 'Water, \u00a5110'], ['soda', 'Melon soda, \u00a5150'], ['no', 'Nothing']]);
      if (what === 'no') return;
      g.pay({ coffee: 130, water: 110, soda: 150 }[what]);
      M.sound('coin');
      await g.wait(500);
      falling = what; drop = 1; M.sound('clunk');
      await g.wait(900);
      g.carry(what, 6);
    }
    async function station() { await g.say('street.station', g.hero); g.pay(480); M.sound('coin'); await g.flash('Train fare: \u00a5480'); g.go('train'); }
    await place.busy(async () => { await g.wait(400); await g.say('street.start', g.hero); });
  } });

  /* ---------- the train ---------- */
  S.scene('train', { chapter: 1, step: 3, name: 'The train', async run(g) {
    g.goal('');
    g.tools = [];
    let near = 0, far = 0;
    const other = g.cast('c'), seat = { id: other, outfit: 'hoodie', color: 'orange' };
    const ADS = [['次は　渋谷', 'Next stop: Shibuya'], ['福袋　1月1日', 'Lucky bags, January 1'], ['除夜の鐘', 'New Year\u2019s Eve bells'], ['初詣', 'First shrine visit'], ['大晦日　終夜運転', 'Trains run all night']];
    const scenery = (k, t, x0, x1, y0, y1) => {
      const { c } = k, n = near, w = x1 - x0;
      c.save(); c.beginPath(); c.rect(x0, y0, w, y1 - y0); c.clip();
      const g1 = c.createLinearGradient(0, y0, 0, y1); g1.addColorStop(0, ['#93a4b6', '#8fb0d0', '#e0b088'][Math.min(2, Math.floor(n * 2.4))]); g1.addColorStop(1, '#e4dfd0'); c.fillStyle = g1; c.fillRect(x0, y0, w, y1 - y0);
      const row = (speed, step, base, tallest, color, lights) => { const s = t * speed; for (let i = Math.floor(s / step) - 1; i < (s + w) / step + 1; i++) { const q = Math.abs(Math.sin(i * 91.7) * 43758) % 1, h = base + q * tallest * (.25 + n), x = x0 + i * step - s, b = step * (.55 + q * .35); c.fillStyle = color; c.fillRect(x, y1 - h, b, h); if (lights) { c.fillStyle = n > .7 ? '#f6e6a0' : 'rgba(255,255,255,.28)'; for (let a = 0; a < h / 18 - 1; a++) for (let e = 0; e < b / 18 - 1; e++) if ((a * 3 + e * 5 + i) % 4) c.fillRect(x + 6 + e * 18, y1 - h + 8 + a * 18, 9, 9); } } };
      row(26, 62, 26, 150, '#a7b3c0', false); row(70, 88, 20, 190, '#8390a0', true); row(190, 130, 14 + 20 * n, 120, '#66717f', true);
      const s = t * 420; for (let i = Math.floor(s / 330); i < (s + w) / 330 + 1; i++) { c.fillStyle = '#434a54'; c.fillRect(x0 + i * 330 - s, y0, 9, y1 - y0); }
      c.restore();
    };
    g.stage((k, t, dt) => {
      const { c } = k, v = g.W, m = v / 2, shake = Math.sin(t * 13) * 1.2;
      near += (far - near) * dt * .7;
      k.wash(0, 600, '#e8e6da', '#cfccbe');
      c.save(); c.translate(0, shake);
      const pane = Math.max(300, v / 3.2), count = Math.ceil(v / pane) + 1;
      for (let i = 0; i < count; i++) { const x = m - pane * count / 2 + i * pane; k.round('#8d959e', x + 12, 118, pane - 24, 208, 18); scenery(k, t + i * .7, x + 22, x + pane - 22, 128, 316); }
      k.box('#b9bdb8', 0, 60, v, 12); for (let x = m % 74 - 74; x < v + 40; x += 74) { const a = Math.sin(t * 2.1 + x) * .06; c.save(); c.translate(x, 72); c.rotate(a); k.line('#8a9098', 5, [0, 0], [0, 44]); c.strokeStyle = '#f0ede0'; c.lineWidth = 7; c.beginPath(); c.arc(0, 60, 14, 0, 7); c.stroke(); c.restore(); }
      k.box('#a8aca8', 0, 0, v, 10); for (let i = 0; i < v / 178; i++) { const [ja, en] = ADS[i % ADS.length], x = 12 + i * 178, a = Math.sin(t * 2.1 + i) * .012; c.save(); c.translate(x + 82, 74); c.rotate(a); k.box('#fffdf2', -82, 2, 164, 50); k.box(['#c23b3b', '#3f6fa8', '#38805a', '#c8862c'][i % 4], -82, 2, 164, 5); k.text(ja, 0, 21, 20, '#282c3c', ''); k.text(en, 0, 41, 13.5, '#50566a', ''); c.restore(); }
      k.round('#3f7f66', -20, 350, v + 40, 92, 14); k.round('#4c967a', -20, 430, v + 40, 46, 12); for (let x = m % 110; x < v; x += 110) k.box('rgba(0,0,0,.14)', x, 352, 3, 122);
      k.box('#8a8f94', 0, 476, v, 18);
      g.live(dt); g.me(k, g.ready({ id: g.hero, ...HERO(g) }), m - Math.min(110, v * .2), 462, 168, { shadow: false, flip: true, turn: Math.sin(t * 2.1) * .015 });
      k.mon(g.ready(seat), m + Math.min(120, v * .24), 462, 150, { shadow: false, flip: true, turn: Math.sin(t * 2.1 + .4) * .015 });
      c.restore();
      k.wash(494, 600, '#a2a5a4', '#85898a'); k.wash(0, 600, 'rgba(255,240,210,0)', 'rgba(255,240,210,0)');
    });
    await g.wait(2600);
    await g.say('train.1', g.hero); far = .35;
    await g.wait(1200); await g.say('train.2', g.hero); far = .6;
    await g.wait(1000); await g.say('train.3', g.hero);
    await g.say('train.other', other); far = .85;
    await g.wait(800); await g.say('train.4', g.hero); far = 1;
    await g.wait(1200); await g.say('train.5', g.hero);
    await g.join(other);
    g.go('shibuya');
  } });

  /* ---------- Shibuya ---------- */
  const NEON = ['#ff4fa0', '#48d8ff', '#ffd84a', '#7dff8a', '#b78aff', '#ff8a3c'];
  // Tall buildings with lit windows, from x0 to x1, standing on y.
  function towers(k, x0, x1, y, tall, day = true) {
    for (let x = x0, i = 0; x < x1; i++) { const w = 70 + k.r() * 70, h = tall * (.5 + k.r() * .5), color = day ? ['#7f8ea6', '#93a0b4', '#6f7f98', '#a3adbc'][i % 4] : ['#2a2350', '#352b62', '#221c44', '#3d3270'][i % 4]; k.box(color, x, y - h, w, h); k.box('rgba(255,255,255,.12)', x, y - h, 6, h); for (let a = 14; a < h - 10; a += 20) for (let b = 12; b < w - 14; b += 17) if (k.r() > .25) k.box(day ? 'rgba(226,238,250,.55)' : `rgba(255,226,140,${.3 + k.r() * .6})`, x + b, y - h + a, 9, 11); x += w + 3; }
  }
  S.towers = towers;
  const CROSS = 1900;
  function crossing(k, w) {
    k.wash(0, 440, '#7fa8d6', '#bcd4ea', '#e8e6dc');
    towers(k, -20, w, 440, 330);
    [[60, 150, 300, 250], [430, 90, 230, 300], [980, 130, 260, 260]].forEach(([x, y, a, b]) => { k.box('#545f74', x, y, a, 440 - y); k.box('#23283a', x + 18, y + 18, a - 36, b * .55); for (let i = 0; i < 4; i++) k.box(i % 2 ? '#d8dce4' : '#c4cad6', x + 18, y + b * .55 + 34 + i * 26, a - 36, 14); });
    [['渋谷', 380, 190, '#e04848', 'Shibuya'], ['カラオケ', 720, 200, '#3f74cc', 'Karaoke'], ['薬', 940, 220, '#38a060', 'Drugstore'], ['ラーメン', 1290, 230, '#c86018', 'Ramen'], ['福袋', 800, 262, '#c8322e', 'Lucky bags for New Year\u2019s']].forEach(([t, x, y, color, en]) => { k.round(color, x - 20, y, 40, [...t].length * 34 + 14, 4); k.sign(t, en, x, y + 24, 29, '#fff', { down: true }); }); k.box('#6a7078', 1366, 372, 6, 72); S.notice(k, 1369, 330, 92, 82, ['年越しの', 'カウントダウンは', '中止です'], 'The New Year\u2019s countdown is cancelled', { tape: false }); for (const x of [1500, 1742]) S.kadomatsu(k, x, 442, .85);
    // The company's tower.
    k.box('#2b3040', 1420, 0, 400, 440); k.wash(0, 1, '#2b3040', '#2b3040'); for (let x = 1434; x < 1806; x += 31) for (let y = 4; y < 290; y += 24) k.box((x + y) % 5 ? '#5f7ea8' : '#8fb4dc', x, y, 25, 18); k.box('#c9a23c', 1420, 294, 400, 10); k.box('#1a1d28', 1420, 304, 400, 50); k.sign(COMPANY[0], CORP, 1620, 319, 23, '#f8d038'); k.sign(COMPANY[1], '', 1620, 342, 20, '#f8d038'); k.box('#c9a23c', 1530, 362, 180, 78); k.box('#a8d0e8', 1538, 368, 80, 72); k.box('#a8d0e8', 1622, 368, 80, 72);
    k.box('#b4b6b8', 0, 440, w, 26); k.wash(466, 600, '#5d626c', '#4a4e58'); for (let x = 330; x < 1240; x += 62) k.poly('#eceee8', [x, 478], [x + 34, 478], [x + 22, 592], [x - 20, 592]);
    k.box('#c0c2c0', 1330, 466, w - 1330, 134); k.box('#c0c2c0', 0, 466, 270, 134); for (let x = 0; x < w; x += 58) if (x < 230 || x > 1330) k.box('#e0b840', x, 470, 40, 12);
  }
  S.scene('shibuya', { chapter: 1, step: 4, name: 'Shibuya', async run(g) {
    g.goal('Press the button to cross');
    g.tools = [phone(g)];
    const crowd = M.mix(g.deck.who.filter(id => id !== g.hero && id !== g.cast('n'))).slice(0, 14).map((id, i) => ({ id, x: Math.random() * CROSS, v: (i % 2 ? 1 : -1) * (46 + Math.random() * 60), y: 486 + (i % 5) * 9, back: i % 3 > 0 }));
    let green = false, clock = 0;
    const place = g.walk({ wide: CROSS, start: 110, wear: () => HERO(g), back: { name: 'shibuya', paint: crossing }, floor: 540, high: 250, speed: 290,
      draw(k, t, dt) {
        const { c } = k;
        [[78, 168, 264, 100], [448, 108, 194, 126], [998, 148, 224, 104]].forEach(([x, y, w, h], i) => { c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); const q = Math.floor(t / 2.6 + i) % 6; k.box(NEON[q], x, y, w, h); for (let a = 0; a < 7; a++) { c.fillStyle = NEON[(q + 2 + a) % 6] + '90'; c.beginPath(); c.arc(x + (a * 53 + t * 40) % (w + 60) - 30, y + h / 2 + Math.sin(t * 2 + a) * h * .4, 14 + a * 3, 0, 7); c.fill(); } const s = crowd[(q + i * 4) % crowd.length]; if (s) k.mon(g.ready({ id: s.id }), x + w / 2, y + h * 1.06, h * 1.05, { shadow: false }); const [ja, en] = [['2027年まで12時間', '12 hours until 2027'], ['年越しそば', 'New Year\u2019s Eve soba'], ['良いお年を', 'Have a good New Year']][i]; k.box('rgba(16,18,30,.82)', x, y + h - 30, w, 30); k.sign(ja, en, x + (i ? w / 2 : 84), y + h - 14, i ? 22 : 16.5, '#ffe28c'); c.restore(); });
        clock += dt;
        if (!green && clock > 9) { green = true; g.goal('Cross to the tower'); M.sound('good'); place.limit(1700); place.fresh(); }
        const lx = 262; k.box('#4b5058', lx, 250, 8, 230); k.round('#282c34', lx - 18, 226, 44, 78, 6); k.oval(green ? '#5a2420' : '#ff5040', lx + 4, 246, 12, 12); k.oval(green ? '#40e070' : '#1c4a2c', lx + 4, 282, 12, 12);
        crowd.forEach(p => { if (green || p.x < 260 && p.v < 0 || p.x > 1330 && p.v > 0) p.x += p.v * dt; else if (p.x > 270 && p.x < 1330) p.x += p.v * dt * 2; if (p.x > CROSS + 60) p.x = -60; if (p.x < -60) p.x = CROSS + 60; });
        crowd.filter(p => p.back).sort((a, b) => a.y - b.y).forEach(p => k.mon(g.ready({ id: p.id }), p.x, p.y, 112, { flip: p.v > 0, lift: Math.abs(Math.sin(t * 9 + p.x / 40)) * 6 }));
      },
      front(k, t) { crowd.filter(p => !p.back).forEach(p => k.mon(g.ready({ id: p.id }), p.x, p.y + 84, 170, { flip: p.v > 0, lift: Math.abs(Math.sin(t * 9 + p.x / 40)) * 7 })); },
      hint: () => green ? 'Cross the road to the tower.' : 'Press the crossing button.',
      things: () => [...(green ? [] : [{ x: 240, y: 170, box: [240, 222, 292, 482], next: true, label: 'Press the button', run: async () => { M.sound('tick'); clock = Math.max(clock, 8); await g.wait(300); } }]), { x: 1620, y: 300, box: [1526, 356, 1714, 442], exit: true, next: green, label: 'The tower', run: async () => { await g.say('shibuya.tower', g.hero); g.go('lobby'); } }] });
    await place.busy(async () => { await g.wait(500); await g.say('shibuya.out', g.hero); });
  } });

  /* ---------- the lobby and the elevator ---------- */
  const LOBBY = 1330;
  function lobby(k, w) {
    const { c } = k;
    k.wash(0, 470, '#3a3f52', '#565d74'); for (let x = 0; x < w; x += 156) { k.box('#474d63', x, 0, 150, 470); k.box('rgba(255,255,255,.05)', x + 8, 0, 20, 470); }
    k.box('#c9a23c', 0, 104, w, 6);
    // The company's sign over the desk.
    k.oval('#c9a23c', 330, 210, 62, 62); k.oval('#e8c860', 330, 210, 52, 52); k.text('\u00a5', 330, 214, 74, '#8a6a18', ''); k.sign(COMPANY.join(''), CORP, 330, 296, 17, '#f0d880');
    k.round('#e8e8ec', 180, 392, 300, 84, 8); k.box('#c9a23c', 180, 402, 300, 6); k.box('#b8bcc8', 180, 466, 300, 10);
    S.kagami(k, 440, 393, .8); S.kadomatsu(k, 700, 478, 1.15); S.kadomatsu(k, 1140, 478, 1.15); k.box('#c9a23c', 92, 410, 6, 66); S.notice(k, 95, 324, 104, 88, ['面接の方は', '受付へ'], 'For interviews, go to the front desk', { tape: false, head: '#c9a23c' }); S.notice(k, 566, 196, 96, 84, ['年末年始も', '休まず営業'], 'Open through New Year\u2019s', { tape: false });
    // A plant.
    k.poly('#8a5a3c', [566, 424], [618, 424], [610, 476], [574, 476]); for (let i = 0; i < 9; i++) { const a = -2.7 + i * .28; k.line(i % 2 ? '#3f8a50' : '#2f7040', 9, [592, 426], [592 + Math.cos(a) * 54, 400 + Math.sin(a) * 84]); }
    // Two elevators.
    [[760], [960]].forEach(([x]) => { k.box('#c9a23c', x - 10, 176, 160, 300); k.box('#a9b0bc', x, 186, 68, 290); k.box('#a9b0bc', x + 72, 186, 68, 290); k.box('rgba(255,255,255,.3)', x + 8, 186, 10, 290); k.box('rgba(255,255,255,.3)', x + 80, 186, 10, 290); k.round('#1c1f2a', x + 40, 140, 60, 28, 4); k.text('1', x + 70, 155, 20, '#f8a040', ''); }); k.oval('#e8c860', 932, 340, 8, 8);
    restroomDoor(k, 1220); k.wash(476, 600, '#d8d4cc', '#aeaaa4'); for (let x = -200; x < w + 200; x += 130) k.poly('rgba(90,90,100,.16)', [x + 60, 476], [x + 64, 476], [x + 20, 600], [x + 12, 600]); k.poly('rgba(255,255,255,.35)', [250, 476], [420, 476], [380, 600], [180, 600]);
  }
  S.scene('lobby', { chapter: 1, step: 5, name: 'The lobby', async run(g) {
    g.goal('Find the elevator');
    g.tools = [phone(g)];
    const desk = g.cast('r');
    const place = g.walk({ wide: LOBBY, start: 80, wear: () => HERO(g), back: { name: 'lobby', paint: lobby }, floor: 530,
      draw(k, t) { const { c } = k; c.save(); c.beginPath(); c.rect(0, 0, LOBBY, 394); c.clip(); k.mon(g.ready({ id: desk, extra: 'bowtie' }), 330, 440, 130, { tall: 1 + Math.sin(t * 2) * .01 }); c.restore(); },
      hint: () => forgot(g),
      things: () => [{ x: 330, y: 300, box: [180, 330, 480, 476], label: 'Front desk', run: async () => { await g.say('lobby.desk', desk); if (g.num('bscissors')) { g.lose('scissors'); M.sound('clunk'); await g.flash('The front desk took your scissors.', 1700); } } }, { x: 830, y: 100, box: [760, 184, 900, 476], exit: true, next: true, label: 'Elevator', run: () => lift(g) }, restroom(g, 1220), { x: 592, y: 240, box: [540, 310, 646, 478], small: true, label: 'Plant', run: async () => { const key = g.hand; if (S.items[key]?.drink && g.num('b' + key) > 1) { g.num('b' + key, 1); g.handed(); M.sound('glug'); await g.flash('You poured your drink into the plant.'); } else await g.say('lobby.plant', g.hero); } }] });
  } });
  // A door to the restroom. It settles a stomach.
  const restroom = (g, x) => ({ x, y: 176, box: [x - 46, 226, x + 46, 476], next: g.num('tummy') > 4, label: 'Restroom', run: async () => { M.sound('clunk'); await g.flash('\u2026', 900); g.num('tummy', 0); g.body.rumble = 0; M.sound('glug'); await g.flash('Your stomach feels better.'); } });
  const restroomDoor = (k, x) => { k.box('#c9a23c', x - 52, 220, 104, 256); k.box('#7d8aa8', x - 46, 226, 92, 250); k.box('rgba(255,255,255,.12)', x - 38, 234, 76, 100); k.oval('#e8c860', x + 34, 352, 6, 6); k.oval('#fff', x - 14, 262, 7, 7); k.poly('#fff', [x - 14, 270], [x - 25, 306], [x - 3, 306]); k.oval('#fff', x + 14, 262, 7, 7); k.box('#fff', x + 6, 272, 16, 34); };
  // Type a floor. The right one is in the message.
  async function lift(g) {
    let typed = '';
    const show = make('strong', { textContent: String(g.at || 1) }), floor = await new Promise(done => {
      const press = n => { typed = (typed + n).slice(-2); show.textContent = +typed || '\u2013'; M.sound('tick'); };
      const [words, act] = forgot(g), idea = button(words, 'thought still', act), shut = () => box.remove();
      const box = g.panel(idea, make('div', { className: 'lift' }, show, make('div', { className: 'keys-pad' }, ...[1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => button(n, 'small-button', () => press(n))), button('Clear', 'small-button quiet', () => { typed = ''; show.textContent = '\u2013'; }), button('0', 'small-button', () => press(0)), button('Go', 'small-button go', () => { const n = +typed; if (n < 1 || n > 52) return toast('Floors 1 to 52.'); if (n === (g.at || 1)) return toast('You\u2019re on this floor.'); shut(); done(n); })), button('Step out', 'wide-button', () => { shut(); done(0); })));
    });
    if (!floor) return;
    // Going up.
    const from = g.at || 1;
    await new Promise(done => {
      let over = false;
      g.stage((k, t) => {
        const { c } = k, v = g.W, q = Math.min(1, t / 3.4), n = Math.round(from + (floor - from) * (1 - (1 - q) ** 2));
        k.wash(0, 600, '#7c8496', '#5a6072'); for (let x = v / 2 % 90; x < v; x += 90) k.box('rgba(255,255,255,.07)', x, 0, 40, 600); k.box('#c9a23c', 0, 380, v, 10);
        k.round('#14161f', v / 2 - 70, 150, 140, 70, 8); k.text(String(n), v / 2, 187, 46, '#f8a040', ''); k.text(q < 1 ? floor > from ? '\u25b2' : '\u25bc' : '', v / 2 + 50, 187, 20, '#f8a040', '');
        k.wash(520, 600, '#4a4030', '#3a3226');
        k.mon(g.ready({ id: g.hero, ...HERO(g) }), v / 2, 545 + Math.sin(t * 20) * (q < 1 ? 1.4 : 0), 210, {});
        if (q >= 1 && !over) { over = true; M.sound('coin'); g.wait(500).then(done); }
      });
    });
    g.at = floor;
    if (floor === 1) return g.go('lobby');
    if (floor === floorOf(g)) return g.go('office');
    g.go('wrong');
  }
  function cubicles(k, w, dark) {
    k.wash(0, 470, dark ? '#20242f' : '#d4d8de', dark ? '#2c3240' : '#e6e8ea'); for (let x = 0; x < w; x += 120) { k.box(dark ? '#2a303d' : '#f6f7f4', x + 10, 24, 96, 14); if (!dark) k.glow(x + 58, 34, 90, '255,255,240', .3); }
    for (let x = 150; x < w - 60; x += 220) { k.box(dark ? '#343b4b' : '#a9b4c2', x, 350, 190, 120); k.box(dark ? '#3d4557' : '#bcc6d2', x, 350, 190, 12); k.round('#1c202a', x + 64, 308, 66, 44, 4); k.box(dark ? '#262c38' : '#7ab0e0', x + 69, 313, 56, 34); k.box('#1c202a', x + 92, 352, 10, 8); }
    k.wash(470, 600, dark ? '#262a34' : '#76808e', dark ? '#1a1d26' : '#626c7a'); k.box(dark ? '#3c4252' : '#c9a23c', 20, 176, 104, 294); k.box(dark ? '#4b5264' : '#a9b0bc', 28, 186, 42, 284); k.box(dark ? '#4b5264' : '#a9b0bc', 74, 186, 42, 284);
  }
  S.scene('wrong', { chapter: 1, step: 5, name: 'The wrong floor', async run(g) {
    g.goal(`Wrong floor (${g.at || 2}). Go back to the elevator.`);
    g.tools = [phone(g)];
    const place = g.walk({ wide: 900, start: 80, wear: () => HERO(g), back: { name: 'wrong', paint(k, w) { cubicles(k, w, true); S.notice(k, 340, 172, 176, 98, ['年末年始休業', '12/29〜1/3'], 'Closed for New Year\u2019s, December 29 to January 3', { color: '#c8ccd4' }); } }, floor: 530, hint: () => forgot(g), things: () => [{ x: 74, y: 120, box: [26, 184, 118, 470], exit: true, next: true, label: 'Elevator', run: () => lift(g) }] });
    await place.busy(() => g.say('lobby.wrong', g.hero));
    place.think(...forgot(g));
  } });

  S.scene('office', { chapter: 1, step: 6, name: 'The right floor', async run(g) {
    g.goal('Say who you\u2019re here to see');
    g.tools = [phone(g)];
    g.at = floorOf(g);
    const late = M.mix(g.deck.who.filter(id => ![g.hero, g.cast('i'), g.cast('n')].includes(id))).slice(0, 2); // still at work today
    const helper = M.any(g.deck.who.filter(id => ![g.hero, g.cast('i'), g.cast('n'), g.cast('r'), S.landlord(g.hero)].includes(id)));
    g.walk({ wide: 1200, start: 80, wear: () => HERO(g), back: { name: 'office', paint(k, w) { cubicles(k, w, false); S.notice(k, 300, 160, 200, 96, ['年中無休', '12月31日　通常営業'], 'Open all year. December 31: open as usual', { tape: false }); S.calendar(k, 520, 160, 1.15, ['12月', '31', '木曜日', 'Thursday, December 31']); k.box('#e6e8ea', 640, 0, w - 640, 470); k.box('#c9a23c', 640, 0, 8, 470); k.box('#6b4a30', 960, 150, 130, 320); k.box('#83603f', 970, 160, 110, 310); k.oval('#e8c860', 1062, 330, 7, 7); k.round('#f4f1e6', 985, 190, 80, 30, 3); k.sign(S.nameJa(g.cast('i')), nameOf(g.cast('i')), 1025, 206, 14, '#30323e'); k.round('#7a5a3a', 700, 396, 190, 78, 6); k.box('#93704a', 700, 396, 190, 10); } }, floor: 530,
      draw(k, t) { const { c } = k; c.save(); c.beginPath(); c.rect(0, 0, 1200, 398); c.clip(); k.mon(g.ready({ id: helper, extra: 'round' }), 795, 440, 126, { tall: 1 + Math.sin(t * 2) * .01 }); c.restore(); c.save(); c.beginPath(); c.rect(0, 0, 640, 350); c.clip(); late.forEach((id, i) => k.mon(g.ready({ id, outfit: 'suit', color: 'gray' }), 178 + i * 220, 412, 128, { flip: true, turn: Math.sin(t * .8 + i * 2) * .05, shadow: false })); c.restore(); },
      hint: () => ['The name is in my phone messages.', () => messages(g)],
      things: () => [{ x: 74, y: 120, box: [26, 184, 118, 470], exit: true, label: 'Elevator', run: () => lift(g) }, { x: 700, y: 250, box: [700, 300, 890, 474], next: true, label: 'Assistant', run: async () => {
        await g.say('office.desk', helper);
        const right = g.cast('i'), names = M.mix([right, ...M.mix(g.deck.who.filter(id => id !== right && id !== helper && id !== g.hero)).slice(0, 3)]);
        for (;;) { const pick = await g.ask('', names.map(id => [id, nameOf(id)])); if (pick === right) break; M.sound('bad'); await g.say('office.wrong', helper); }
        M.sound('good');
        await g.say('office.right', helper);
        g.go('interview');
      } }] });
  } });

  /* ---------- the interview ---------- */
  // The room, which the next chapter comes back to. broken: with a hole in the window.
  function room(k, w, broken) {
    const m = w / 2;
    k.wash(0, 430, '#8fb8e4', '#dce8f0'); towers(k, -30, w + 30, 430, 250);
    if (!broken) { k.box('rgba(200,226,246,.28)', 0, 0, w, 430); k.poly('rgba(255,255,255,.2)', [m - 260, 0], [m - 140, 0], [m - 330, 430], [m - 450, 430]); k.poly('rgba(255,255,255,.14)', [m + 60, 0], [m + 110, 0], [m - 80, 430], [m - 130, 430]); }
    for (let x = m % 220 - 220; x < w + 20; x += 220) k.box('#3a4152', x, 0, 14, 430); k.box('#3a4152', 0, 0, w, 18); k.box('#4a5266', 0, 424, w, 18);
    k.wash(442, 600, '#7a3f3a', '#5c2d2c'); for (let x = m % 80; x < w; x += 80) k.box('rgba(255,255,255,.04)', x, 442, 40, 160);
  }
  function table(k, x, w = 260) { k.oval('rgba(0,0,0,.25)', x, 560, w * .56, 14); k.box('#4a3020', x - w * .4, 480, 16, 80); k.box('#4a3020', x + w * .4 - 16, 480, 16, 80); k.round('#6b4a30', x - w / 2, 458, w, 24, 6); k.box('#8a6444', x - w / 2 + 4, 460, w - 8, 6); }
  const cup = (k, x, y) => { k.round('#fff', x - 11, y - 20, 22, 20, 4); k.c.strokeStyle = '#fff'; k.c.lineWidth = 4; k.c.beginPath(); k.c.arc(x + 13, y - 11, 6, -1.4, 1.4); k.c.stroke(); k.oval('#5a3520', x, y - 19, 9, 3); };
  Object.assign(S, { room, table, cup });
  const seats = g => { const v = g.W, d = Math.min(175, v * .31); return [v / 2 - d, v / 2 + d]; };
  S.seats = seats;
  function sitting(g, extra) {
    return (k, t, dt) => {
      const v = g.W, [a, b] = seats(g);
      g.lay('room', 0, v, (q, w) => room(q, w, false));
      k.mon(g.ready(BOSS(g)), b, 560, 196, { tall: 1 + Math.sin(t * 1.8) * .008 });
      g.live(dt);
      g.me(k, g.ready({ id: g.hero, ...HERO(g) }), a, 566, 176, { flip: true, tall: 1 + Math.sin(t * 2.2) * .008 });
      table(k, v / 2, Math.min(240, v * .36));
      if (!g.has('threw')) cup(k, v / 2 + 36, 458);
      k.box('#f4f4ee', v / 2 - 60, 452, 44, 6);
      extra?.(k, t, dt, a, b);
    };
  }
  S.scene('interview', { chapter: 1, step: 7, name: 'The interview', async run(g) {
    g.goal('');
    g.tools = [];
    const boss = g.cast('i');
    g.stage(sitting(g));
    await g.wait(600);
    await g.say('talk.hello', boss);
    for (const q of ['q1', 'q2', 'q3']) {
      await g.say(`talk.${q}`, boss);
      if (q === 'q2' && g.num('tummy') >= 3) { g.body.rumble = 1.8; M.sound('grr'); await g.wait(1500); await g.say('talk.rumble', boss); }
      const pick = await g.ask('', [1, 2, 3].map(n => [n, null, `talk.${q}pick${n}`]));
      g.unflag(...[1, 2, 3].map(n => q + 'a' + n));
      g.flag(`${q}a${pick}`);
    }
    await g.say('talk.test', boss);
    g.go('battle');
  } });

  /* ---------- the technical assessment ---------- */
  const PROBLEMS = [['How many zeros are at the end of 125! ?', 31], ['What are the last two digits of 7\u00b2\u2070\u00b2\u2076 ?', 49], ['On average, how many coin flips does it take to get three heads in a row?', 14], ['What is the sum of every prime number below 60?', 440], ['17\u00b3 \u2212 13\u00b3 = ?', 2716],
    ['You climb 10 stairs, one or two at a time. How many different ways are there?', 89], ['How many squares of any size are on a chessboard?', 204], ['What is the remainder when 2\u00b9\u2070\u2070 is divided by 13?', 3], ['How many diagonals does a shape with 20 sides have?', 170], ['How many times a day do the hands of a clock cross?', 22], ['What is the sum of the first 40 odd numbers?', 1600], ['\u222b\u2080\u2076 x\u00b2 dx = ?', 72], ['How many ways can 5 people sit at a round table?', 24], ['What is 111 \u00d7 111 \u2212 110 \u00d7 112 ?', 1]];
  S.problems = PROBLEMS;
  const plate = (k, x, y, w, name, hp, flip) => { const { c } = k; c.save(); k.fill('#282830', () => { if (flip) { c.moveTo(x + 18, y); c.lineTo(x + w, y); c.lineTo(x + w, y + 62); c.lineTo(x, y + 62); } else { c.moveTo(x, y); c.lineTo(x + w, y); c.lineTo(x + w - 18, y + 62); c.lineTo(x, y + 62); } }); k.fill('#f8f8e8', () => { const q = 4; if (flip) { c.moveTo(x + 18 + q, y + q); c.lineTo(x + w, y + q); c.lineTo(x + w, y + 62 - q); c.lineTo(x + q + 2, y + 62 - q); } else { c.moveTo(x, y + q); c.lineTo(x + w - q - 2, y + q); c.lineTo(x + w - 18 - q, y + 62 - q); c.lineTo(x, y + 62 - q); } }); k.text(name, x + (flip ? 30 : 12), y + 22, 21, '#30303c', '', 'left'); const bx = x + (flip ? 30 : 12), bw = w - 62; k.box('#282830', bx, y + 38, bw, 13); k.box('#585868', bx + 3, y + 41, bw - 6, 7); k.box(hp > .5 ? '#30c060' : hp > .22 ? '#e8b020' : '#e04040', bx + 3, y + 41, (bw - 6) * Math.max(0, hp), 7); c.restore(); };
  S.plate = plate;
  S.scene('battle', { skip: g => g.go('choice'), chapter: 1, step: 8, name: 'Technical assessment', async run(g) {
    g.goal('');
    g.tools = null;
    const boss = g.cast('i');
    let mine = 1, theirs = 1, shownMine = 1, shownTheirs = 1, shake = 0, stare = 0, flash = 1;
    const arena = (k, t, dt) => {
      const { c } = k, v = g.W, m = v / 2;
      shownMine += (mine - shownMine) * dt * 3; shownTheirs += (theirs - shownTheirs) * dt * 3; shake = Math.max(0, shake - dt * 2); flash = Math.max(0, flash - dt * 1.4);
      k.wash(0, 600, '#f0e8d0', '#c8b088'); for (let y = 0; y < 600; y += 24) k.box('rgba(255,255,255,.16)', 0, y, v, 10);
      const bx = v - Math.min(150, v * .27), hx = Math.min(150, v * .28);
      k.oval('#a88a5c', bx, 266, 128, 26); k.oval('#c4a878', bx, 262, 120, 22); k.oval('#a88a5c', hx, 452, 150, 30); k.oval('#c4a878', hx, 447, 142, 26);
      k.mon(g.ready(BOSS(g)), bx, 266, 178, { tall: 1 + Math.sin(t * 2) * .01, shadow: false });
      k.mon(g.ready({ id: g.hero, ...HERO(g) }), hx + Math.sin(t * 60) * shake * 12, 456, 200, { flip: true, shadow: false, tall: 1 + Math.sin(t * 2.3) * .01 });
      const w = Math.min(250, v * .52);
      plate(k, 0, 84, w, nameOf(boss), shownTheirs); plate(k, v - w, 372, w, nameOf(g.hero), shownMine, true);
      if (stare > 0) { stare -= dt; k.box('rgba(20,22,34,.9)', 0, 0, v, 600); const l = g.ready(BOSS(g)), z = 640 + (3 - stare) * 60; if (l) k.mon(l, m, 90 + z * (l.box[3] - l.box[1]) / Math.max(l.box[2] - l.box[0], l.box[3] - l.box[1]), z, { shadow: false }); for (let i = 0; i < 5; i++) k.box('rgba(0,0,0,.25)', 0, i * 130 + (t * 30) % 130, v, 3); }
      if (flash > 0) k.box(`rgba(255,255,255,${flash})`, 0, 0, v, 600);
    };
    g.stage(arena);
    const text = words => { const p = g.panel(make('p', { textContent: words })); p.classList.add('battle-text'); return p; };
    let intro = text(`${nameOf(boss)} wants to test you!`);
    await g.wait(2000);
    intro.remove();
    for (const [i, [problem, answer]] of M.mix(PROBLEMS).slice(0, 3).entries()) {
      const move = ['Quant Question', 'Brain Teaser', 'Whiteboard'][i], said = text(`${nameOf(boss)} used ${move}!`);
      await g.wait(1500);
      said.remove();
      const right = await sheet(g, problem, answer, arena);
      if (right) { theirs -= .34; stare = 3; M.sound('good'); await g.wait(2700); stare = 0; await g.say('battle.stare', boss); g.flag('right' + i); }
      else { mine -= .3; shake = 1; M.sound('bad'); await g.say('battle.wrong', boss); }
    }
    await g.say('battle.end', boss);
    g.go('choice');
  } });
  // One problem on paper: the hourglass turns over, ten seconds run, and sweat falls on the page.
  function sheet(g, problem, answer, arena) {
    return new Promise(done => {
      const drops = [], blots = [];
      let left = 10, typed = '', state = 'flip', stamp = 0, next = .6, tick = 10;
      const out = make('strong', { className: 'answer', textContent: '\u2013' }), press = n => { if (state !== 'run') return; typed = (typed + n).slice(0, 5); out.textContent = typed; M.sound('tick'); };
      const pad = g.panel(make('div', { className: 'sum' }, out, make('div', { className: 'keys-pad wide' }, ...[1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map(n => button(n, 'small-button', () => press(n))), button('Clear', 'small-button quiet', () => { typed = ''; out.textContent = '\u2013'; }), button('OK', 'small-button go', () => { if (state === 'run' && typed) finish(+typed === answer); }))));
      pad.classList.add('low');
      const keys = e => { if (!pad.isConnected) return removeEventListener('keydown', keys); if (/^\d$/.test(e.key)) press(+e.key); if (e.key === 'Backspace') { typed = typed.slice(0, -1); out.textContent = typed || '\u2013'; } if (e.key === 'Enter' && typed && state === 'run') { e.preventDefault(); finish(+typed === answer); } };
      addEventListener('keydown', keys);
      function finish(right) { if (state !== 'run') return; state = right ? 'right' : 'wrong'; if (!right) M.sound('lose'); g.wait(right ? 500 : 1700).then(() => { pad.remove(); g.stage(arena); done(right); }); }
      const wrap = (c, words, wide) => { const lines = ['']; words.split(' ').forEach(w => { const t = lines.at(-1) ? lines.at(-1) + ' ' + w : w; if (c.measureText(t).width > wide) lines.push(w); else lines[lines.length - 1] = t; }); return lines; };
      g.stage((k, t, dt) => {
        const { c } = k, v = g.W, short = g.root.clientHeight < 300, size = short ? 46 : 27, w = Math.min(v * .92, short ? 1000 : 480), x = (v - w) / 2, y = 128, h = 232;
        k.wash(0, 600, '#6b4a30', '#4a3020'); for (let i = 0; i < 9; i++) k.box('rgba(0,0,0,.1)', 0, i * 70, v, 4);
        // The hourglass turns over, then the sand runs.
        const turn = Math.min(1, t / .7), hx = x + 34, hy = 78;
        if (state === 'flip' && turn >= 1) { state = 'run'; M.sound('flip'); }
  if (state === 'run') { left -= dt * (g.num('buzz') ? .85 : 1); if (Math.ceil(left) < tick) { tick = Math.ceil(left); M.sound('tick'); } if (left <= 0) { left = 0; finish(false); } }
        c.save(); c.translate(hx, hy); c.rotate((turn < 1 ? turn * turn * (3 - 2 * turn) : 1) * Math.PI);
        const f = left / 10; k.box('#c9a23c', -26, -42, 52, 8); k.box('#c9a23c', -26, 34, 52, 8); k.fill('rgba(220,238,246,.85)', () => { c.moveTo(-20, -34); c.lineTo(20, -34); c.lineTo(3, 0); c.lineTo(20, 34); c.lineTo(-20, 34); c.lineTo(-3, 0); });
        k.fill('#e8b84a', () => { c.moveTo(-20 * f, 34 * f); c.lineTo(20 * f, 34 * f); c.lineTo(2, 1); c.lineTo(-2, 1); }); k.fill('#e8b84a', () => { const q = 1 - f; c.moveTo(-20, -34); c.lineTo(20, -34); c.lineTo(20 - 12 * q, -34 + 24 * q); c.lineTo(-20 + 12 * q, -34 + 24 * q); }); if (state === 'run') k.box('#e8b84a', -1, -34, 2, 34);
        c.restore();
        const big = left < 3.5 ? 1 + Math.abs(Math.sin(t * 9)) * .16 : 1; k.text(String(Math.ceil(left)), v / 2, 80, 62 * big, left < 3.5 ? '#ff5a48' : '#fff');
        // The page.
        c.save(); c.translate(v / 2, y + h / 2); c.rotate(-.012 + (left < 3.5 && state === 'run' ? Math.sin(t * 50) * .006 : 0)); c.translate(-v / 2, -y - h / 2);
        k.box('rgba(0,0,0,.3)', x + 7, y + 8, w, h); k.box('#fbfaf2', x, y, w, h); for (let i = 1; i < 8; i++) k.box('rgba(110,150,200,.25)', x, y + 20 + i * 27, w, 2); k.box('rgba(220,90,90,.35)', x + 30, y, 2, h);
        c.font = `${size}px DotGothic16, monospace`; const lines = wrap(c, problem, w - 70); lines.forEach((l, i) => k.text(l, x + 44, y + h / 2 - (lines.length - 1) * size * .63 + i * size * 1.26 - (short ? 0 : 8), size, '#282c3c', '', 'left'));
        if (!short && lines.length < 4) { k.text('適性検査', x + 44, y + 21, 17, '#7a8296', '', 'left'); k.text('Aptitude test', x + 122, y + 21, 14, '#7a8296', '', 'left'); }
        blots.forEach(b => { k.oval('rgba(130,170,210,.30)', b.x * w + x, b.y * h + y, b.r, b.r * .8); k.oval('rgba(255,255,255,.4)', b.x * w + x - b.r * .3, b.y * h + y - b.r * .3, b.r * .25, b.r * .2); });
        if (state === 'wrong') { stamp = Math.min(1, stamp + dt * 6); c.save(); c.translate(v / 2, y + h * .55); c.rotate(-.2); const z = 2.4 - stamp * 1.4; c.scale(z, z); c.globalAlpha = stamp; c.strokeStyle = '#d02c2c'; c.lineWidth = 6; c.strokeRect(-112, -38, 224, 88); k.text('不正解', 0, -6, 50, '#d02c2c', ''); k.text('Incorrect', 0, 33, 21, '#d02c2c', ''); c.restore(); }
        c.restore();
        next -= dt;
        if (next < 0 && state === 'run') { next = .25 + left * .06; drops.push({ x: .1 + Math.random() * .8, y: -30, to: .12 + Math.random() * .76, v: 200 }); }
        for (const d of [...drops]) { d.v += 900 * dt; d.y += d.v * dt; const land = y + d.to * h; if (d.y >= land) { blots.push({ x: d.x, y: d.to, r: 9 + Math.random() * 11 }); drops.splice(drops.indexOf(d), 1); continue; } const X = x + d.x * w; k.fill('#8cc4f0', () => { c.moveTo(X, d.y - 16); c.quadraticCurveTo(X + 11, d.y + 2, X, d.y + 6); c.quadraticCurveTo(X - 11, d.y + 2, X, d.y - 16); }); k.oval('rgba(255,255,255,.8)', X - 2, d.y - 1, 2, 3); }
      });
    });
  }

  /* ---------- the decision ---------- */
  const MOVES = ['Hyper Beam', 'Focus Blast', 'Air Slash', 'Sludge Bomb', 'Earth Power', 'Power Gem', 'Signal Beam', 'Shadow Ball', 'Flash Cannon', 'Flamethrower', 'Hydro Pump', 'Solar Beam', 'Thunderbolt', 'Psychic', 'Ice Beam', 'Dragon Pulse', 'Dark Pulse', 'Moonblast'];
  const GLOW = ['#f8f0d8', '#f08850', '#c8e0ff', '#b860c8', '#c89850', '#d8b868', '#b8d048', '#9070d0', '#d0dce8', '#ff8038', '#50a8f8', '#90e060', '#ffe048', '#ff78b0', '#a0ecf4', '#8060ff', '#7060a0', '#ffb0dc'];
  S.moveOf = id => { const t = POKEMON[id - 1][3][0]; return { type: t, name: MOVES[t], color: GLOW[t] }; };
  S.scene('choice', { chapter: 1, step: 9, name: 'The decision', async run(g) {
    g.goal('');
    g.tools = [];
    const boss = g.cast('i');
    g.stage(sitting(g));
    await g.wait(400);
    await g.say('choice.moment', g.hero);
    for (;;) {
      const pick = await g.ask('', [['coffee', 'Throw the coffee'], ['restraint', 'Show restraint'], ['move', 'Test a new move']]);
      if (pick === 'coffee') { await coffee(g); g.flag('threw'); await g.say('choice.coffee', boss); }
      if (pick === 'restraint') { g.flag('restraint'); await g.say('choice.restraint', g.hero); }
      if (pick === 'move') { await g.say('choice.move', g.hero); g.flag('blast'); await blast(g); await g.say('choice.after', g.hero); return S.scenes.escape ? g.go('escape') : g.menu(); }
      await g.flash('Under construction. Pick again.', 1900);
      g.stage(sitting(g));
    }
  } });
  async function coffee(g) {
    // The can they walked in with, or the cup on the table.
    const mine = g.num('bcoffee') > 1;
    if (mine) g.lose('coffee'); else g.flag('threw');
    let hit = 0;
    const bits = [];
    g.stage((k, t, dt) => {
      sitting(g, (k, _, __, a, b) => {
        const q = Math.min(1, t / .55), x = a + 40 + (b - a - 60) * q, y = 440 - Math.sin(q * Math.PI) * 130;
        if (q < 1) { k.c.save(); k.c.translate(x, y); k.c.rotate(q * 9); if (mine) S.items.coffee.draw(k, g, t); else cup(k, 0, 8); k.c.restore(); }
        else if (!hit) { hit = t; M.sound('bad'); for (let i = 0; i < 46; i++) bits.push({ x: b, y: 420, vx: (Math.random() - .5) * 420, vy: -Math.random() * 420, r: 3 + Math.random() * 9 }); }
        bits.forEach(p => { p.vy += 900 * dt; p.x += p.vx * dt; p.y = Math.min(570, p.y + p.vy * dt); k.oval('#6b4226', p.x, p.y, p.r, p.r); });
        if (hit) { k.oval('rgba(90,52,28,.8)', b - 10, 440, 34, 22); k.oval('rgba(90,52,28,.8)', b + 18, 470, 20, 26); }
      })(k, t, dt);
    });
    await g.wait(2300);
  }
  // The move, and the interviewer leaving by the window.
  async function blast(g) {
    const move = S.moveOf(g.hero), said = g.panel(make('p', { textContent: `${nameOf(g.hero)} used ${move.name}!` }));
    said.classList.add('battle-text', 'raise');
    const glass = Array.from({ length: 60 }, () => ({ x: 0, y: 0, vx: (Math.random() - .35) * 700, vy: (Math.random() - .7) * 620, a: Math.random() * 6, s: 6 + Math.random() * 22 }));
    let beamed = 0, broke = 0, star = 0;
    M.sound('good');
    g.stage((k, t, dt) => {
      const { c } = k, v = g.W, [a, b] = seats(g), charge = Math.min(1, t / 1.3), fire = t > 1.3, q = Math.max(0, t - 1.75), jolt = fire && t < 2.6 ? Math.sin(t * 80) * 7 : 0;
      if (fire && !beamed) { beamed = 1; M.sound('lose'); }
      c.save(); c.translate(jolt, jolt * .5);
      g.lay(broke ? 'room-broken' : 'room', 0, v, (k2, w) => room(k2, w, !!broke));
      const wx = Math.min(v - 60, b + 40), wy = 200;
      if (q > .25 && !broke) { broke = 1; M.sound('bad'); glass.forEach(p => { p.x = wx; p.y = wy; }); }
      if (broke) hole(k, wx, wy);
      table(k, v / 2, Math.min(240, v * .36));
      // Up, out and away, until there's only a twinkle.
      const f = Math.max(0, q - .1), fly = Math.min(1, f / 1.9), size = 196 * (1 - fly) ** 1.6;
      if (fly < 1) { const x = b + (wx - b) * Math.min(1, f * 3) + (v * .3 - wx) * 0 + fly * 30, y = 560 - Math.min(1, f * 3) * 270 - fly * 210; if (size > 3) k.mon(g.ready(BOSS(g)), x, y, Math.max(4, size), { turn: f * 9, shadow: f <= 0 }); star = t; }
      else { const s = Math.max(0, 1 - (t - star) * 1.4), X = wx + 24, Y = 84; if (s > 0) { k.fill('#fff', () => { for (let i = 0; i < 8; i++) { const r = (i % 2 ? 6 : 34) * Math.sin(s * Math.PI), an = i / 8 * 6.283; c.lineTo(X + Math.cos(an) * r, Y + Math.sin(an) * r); } }); } }
      k.mon(g.ready({ id: g.hero, ...HERO(g) }), a - (fire ? 8 : 0), 566, 176, { flip: true, turn: fire && t < 2.4 ? -.1 : 0, tall: 1 + charge * .05 });
      if (t < 2.4) { c.save(); c.globalCompositeOperation = 'lighter'; k.glow(a + 60, 450, 40 + charge * 90, '255,255,255', charge * .7); c.restore(); k.oval(move.color, a + 60, 450, 10 + charge * 18 + Math.sin(t * 40) * 3, 10 + charge * 18); }
      if (fire && t < 2.4) { const w = 34 + Math.sin(t * 60) * 8, x1 = Math.min(v + 60, b + 30), y1 = 420; [[1.7, .35], [1, .95], [.45, 1]].forEach(([z, al], i) => { c.globalAlpha = al; k.line(i === 2 ? '#fff' : move.color, w * z, [a + 60, 450], [x1, y1]); }); c.globalAlpha = 1; }
      if (broke) glass.forEach(p => { p.vy += 780 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.a += dt * 7; if (p.y > 640) return; c.save(); c.translate(p.x, p.y); c.rotate(p.a); k.poly('rgba(214,238,252,.85)', [-p.s / 2, 0], [0, -p.s], [p.s / 2, p.s * .3]); c.restore(); });
      c.restore();
      if (fire && t < 1.5) k.box(`rgba(255,255,255,${(1.5 - t) * 4})`, 0, 0, v, 600);
    });
    await g.wait(5200);
    said.remove();
  }
  // Open sky where the glass was.
  function hole(k, x, y, s = 1) { const pts = [[-92, -70], [-40, -128], [6, -96], [58, -140], [96, -62], [132, -10], [90, 60], [104, 116], [34, 96], [-14, 142], [-54, 90], [-120, 74], [-86, 6]]; k.poly('#2a3040', ...pts.map(([a, b]) => [x + a * s * 1.04, y + b * s * 1.04])); k.poly('#a8d4f6', ...pts.map(([a, b]) => [x + a * s, y + b * s])); k.oval('rgba(255,255,255,.75)', x - 20, y + 20, 48 * s, 13 * s); k.oval('rgba(255,255,255,.6)', x + 26, y - 34, 34 * s, 10 * s); }
  S.hole = hole;
})();
