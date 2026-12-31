/* Story: the calendar and the writing. It starts on December 31, 2026 and goes on into 2027.
   Everything written in Tokyo is in Japanese, drawn with k.sign(japanese, english, ...). The English shows as a subtitle.
   Here are the things people put out for New Year's, sheets of paper to read, and everyone's name in Japanese. */
(() => {
  const S = PokemonStory, M = PokemonMinis, { make, button, dialog } = M;
  const JA = 'フシギダネ フシギソウ フシギバナ ヒトカゲ リザード リザードン ゼニガメ カメール カメックス キャタピー トランセル バタフリー ビードル コクーン スピアー ポッポ ピジョン ピジョット コラッタ ラッタ オニスズメ オニドリル アーボ アーボック ピカチュウ ライチュウ サンド サンドパン ニドラン♀ ニドリーナ ニドクイン ニドラン♂ ニドリーノ ニドキング ピッピ ピクシー ロコン キュウコン プリン プクリン ズバット ゴルバット ナゾノクサ クサイハナ ラフレシア パラス パラセクト コンパン モルフォン ディグダ ダグトリオ ニャース ペルシアン コダック ゴルダック マンキー オコリザル ガーディ ウインディ ニョロモ ニョロゾ ニョロボン ケーシィ ユンゲラー フーディン ワンリキー ゴーリキー カイリキー マダツボミ ウツドン ウツボット メノクラゲ ドククラゲ イシツブテ ゴローン ゴローニャ ポニータ ギャロップ ヤドン ヤドラン コイル レアコイル カモネギ ドードー ドードリオ パウワウ ジュゴン ベトベター ベトベトン シェルダー パルシェン ゴース ゴースト ゲンガー イワーク スリープ スリーパー クラブ キングラー ビリリダマ マルマイン タマタマ ナッシー カラカラ ガラガラ サワムラー エビワラー ベロリンガ ドガース マタドガス サイホーン サイドン ラッキー モンジャラ ガルーラ タッツー シードラ トサキント アズマオウ ヒトデマン スターミー バリヤード ストライク ルージュラ エレブー ブーバー カイロス ケンタロス コイキング ギャラドス ラプラス メタモン イーブイ シャワーズ サンダース ブースター ポリゴン オムナイト オムスター カブト カブトプス プテラ カビゴン フリーザー サンダー ファイヤー ミニリュウ ハクリュー カイリュー ミュウツー ミュウ'.split(' ');
  const nameJa = id => JA[id - 1];

  /* ---------- what people put out ---------- */
  // Three cut bamboos with pine in a straw pot, one on each side of a door.
  function kadomatsu(k, x, y, s = 1) {
    const P = (a, b) => [x + a * s, y + b * s]; k.oval('rgba(0,0,0,.2)', x, y, 34 * s, 6 * s);
    for (let i = 0; i < 11; i++) { const a = -2.75 + i * .24; k.line(i % 2 ? '#2f6f48' : '#3f8a58', 5 * s, P(0, -38), P(Math.cos(a) * 46, -46 + Math.sin(a) * 44)); }
    [[-13, -96, 15], [13, -88, 15], [0, -122, 17]].forEach(([a, top, w]) => { k.poly('#2f6a3c', P(a - w / 2 - 2, -30), P(a - w / 2 - 2, top + 2), P(a + w / 2 + 2, top - 20), P(a + w / 2 + 2, -30)); k.poly('#6db45c', P(a - w / 2, -30), P(a - w / 2, top + 3), P(a + w / 2, top - 15), P(a + w / 2, -30)); k.poly('#eef4c8', P(a - w / 2, top + 5), P(a + w / 2, top - 15), P(a + w / 2, top - 4), P(a - w / 2, top + 16)); k.box('#2f6a3c', x + (a - w / 2) * s, y - 62 * s, w * s, 3 * s); });
    k.round('#a87c34', x - 27 * s, y - 38 * s, 54 * s, 38 * s, 5 * s); k.round('#d8b060', x - 25 * s, y - 37 * s, 50 * s, 35 * s, 4 * s); for (let i = 0; i < 8; i++) k.box('rgba(120,80,20,.35)', x + (-22 + i * 6) * s, y - 36 * s, 2 * s, 33 * s); for (const q of [-28, -14]) k.box('#8a5a24', x - 26 * s, y + q * s, 52 * s, 4 * s);
    for (const [a, b] of [[-20, -44], [18, -46], [4, -42]]) { k.oval('#d8342c', ...P(a, b), 6 * s, 6 * s); k.oval('#ffe28c', ...P(a, b), 2 * s, 2 * s); }
  }
  // Two rice cakes with an orange on top.
  function kagami(k, x, y, s = 1) {
    k.poly('#c89858', [x - 24 * s, y - 20 * s], [x + 24 * s, y - 20 * s], [x + 19 * s, y], [x - 19 * s, y]); k.box('#e0b878', x - 30 * s, y - 25 * s, 60 * s, 7 * s); k.poly('#fff', [x - 15 * s, y - 20 * s], [x + 15 * s, y - 20 * s], [x, y - 4 * s]); k.poly('#d8342c', [x - 15 * s, y - 20 * s], [x - 10 * s, y - 20 * s], [x, y - 9 * s], [x + 10 * s, y - 20 * s], [x + 15 * s, y - 20 * s], [x, y - 4 * s]);
    for (const [a, w, h] of [[-32, 26, 11], [-49, 19, 9]]) { k.oval('#8d8676', x, y + a * s, (w + 1.6) * s, (h + 1.6) * s); k.oval('#fffdf4', x, y + a * s, w * s, h * s); k.oval('rgba(170,160,130,.35)', x, y + (a + h * .5) * s, w * .8 * s, h * .4 * s); } k.oval('#8a4a14', x, y - 64 * s, 10.5 * s, 9.5 * s); k.oval('#f49a2c', x, y - 64 * s, 9 * s, 8 * s); k.line('#3f8a50', 4 * s, [x, y - 72 * s], [x + 9 * s, y - 77 * s]);
  }
  const zigzag = (k, x, y, s) => k.poly('#fff', [x - 5 * s, y], [x + 5 * s, y], [x + 5 * s, y + 11 * s], [x + 11 * s, y + 11 * s], [x + 11 * s, y + 22 * s], [x + 5 * s, y + 22 * s], [x + 5 * s, y + 34 * s], [x - 5 * s, y + 34 * s], [x - 5 * s, y + 24 * s], [x, y + 13 * s], [x - 5 * s, y + 13 * s]);
  // A straw rope with folded paper, across a gate or over a door.
  function rope(k, x, y, w, s = 1) {
    const { c } = k, at = q => y + Math.sin(q * Math.PI) * 10 * s, n = Math.round(w / (15 * s)); for (let i = 1; i < 5; i++) zigzag(k, x - w / 2 + w * i / 5, at(i / 5) + 6 * s, s); for (let i = 1; i < 4; i++) { const X = x - w / 2 + w * (i + .5) / 5, Y = at((i + .5) / 5); k.poly('#d8b060', [X - 3 * s, Y], [X + 3 * s, Y], [X + 7 * s, Y + 26 * s], [X - 7 * s, Y + 26 * s]); }
    c.lineCap = 'round'; for (const [color, wide] of [['#7a5420', 17], ['#dcb868', 12]]) { c.strokeStyle = color; c.lineWidth = wide * s; c.beginPath(); for (let i = 0; i <= 20; i++) c.lineTo(x - w / 2 + w * i / 20, at(i / 20)); c.stroke(); } for (let i = 0; i < n; i++) { const X = x - w / 2 + w * (i + .5) / n; k.line('#a87c34', 2.5 * s, [X - 4 * s, at((i + .5) / n) + 5 * s], [X + 4 * s, at((i + .5) / n) - 5 * s]); }
  }
  // The small one for a front door.
  function wreath(k, x, y, s = 1) { const { c } = k; for (const q of [-1, 1]) zigzag(k, x + q * 13 * s, y + 18 * s, s * .9); for (const [color, wide] of [['#7a5420', 13], ['#dcb868', 9]]) { c.strokeStyle = color; c.lineWidth = wide * s; c.beginPath(); c.arc(x, y, 20 * s, 0, 7); c.stroke(); } for (let i = 0; i < 12; i++) { const a = i * .5236; k.line('#a87c34', 2 * s, [x + Math.cos(a) * 16 * s, y + Math.sin(a) * 16 * s], [x + Math.cos(a + .2) * 24 * s, y + Math.sin(a + .2) * 24 * s]); } for (const q of [-1, 0, 1]) k.poly(q ? '#d8342c' : '#f8d038', [x, y - 14 * s], [x + (q * 14 - 7) * s, y - 38 * s], [x + (q * 14 + 7) * s, y - 38 * s]); for (const q of [-1, 1]) k.line('#3f8a50', 5 * s, [x, y - 17 * s], [x + q * 17 * s, y - 24 * s]); k.oval('#8a4a14', x, y - 15 * s, 9 * s, 8.4 * s); k.oval('#f49a2c', x, y - 15 * s, 7.6 * s, 7 * s); }
  // A page a day.
  function calendar(k, x, y, s, [month, day, week, en], red) { k.round('rgba(0,0,0,.25)', x + 3 * s, y + 4 * s, 54 * s, 76 * s, 3); k.round('#fffdf2', x, y, 54 * s, 76 * s, 3); k.box('#c23b3b', x, y, 54 * s, 17 * s); k.box('#8a8f98', x + 24 * s, y - 5 * s, 6 * s, 8 * s); k.sign(month, '', x + 27 * s, y + 9 * s, 12 * s); k.sign(day, en, x + 27 * s, y + 40 * s, 33 * s, red ? '#c23b3b' : '#282c3c'); k.sign(week, '', x + 27 * s, y + 66 * s, 11 * s, red ? '#c23b3b' : '#282c3c'); }
  // A sheet of paper stuck on something.
  function notice(k, x, y, w, h, lines, en, { color = '#fffdf2', ink = '#30323e', head = '#c23b3b', tape = true } = {}) { k.box('rgba(0,0,0,.22)', x - w / 2 + 3, y + 4, w, h); k.box(color, x - w / 2, y, w, h); if (head) k.box(head, x - w / 2, y, w, 6); if (tape) for (const q of [-1, 1]) k.poly('rgba(232,220,160,.85)', [x + q * (w / 2 - 2) - 9, y - 1], [x + q * (w / 2 - 2) + 5, y - 7], [x + q * (w / 2 - 2) + 9, y + 2], [x + q * (w / 2 - 2) - 5, y + 8]); const step = (h - 14) / lines.length; lines.forEach((l, i) => { const [t, z] = [].concat(l), size = z || Math.min(step * .8, (w - 8) / [...t].reduce((n, ch) => n + (ch.charCodeAt(0) < 256 ? .6 : 1), 0)); k.sign(t, i ? '' : en, x, y + 10 + step * (i + .5), size, ink); }); }
  // A kite on a string.
  function kite(k, x, y, s, words, en, t = 0) { const { c } = k; c.save(); c.translate(x + Math.sin(t * .8) * 12, y + Math.sin(t * 1.3) * 8); c.rotate(Math.sin(t * 1.1) * .1); k.line('rgba(255,255,255,.75)', 2, [0, 40 * s], [-60 * s, 190 * s]); for (const q of [-1, 1]) k.line('#fff', 5 * s, [q * 18 * s, 44 * s], [q * 24 * s + Math.sin(t * 4 + q) * 6, 84 * s], [q * 18 * s + Math.sin(t * 4 + q + 1) * 9, 118 * s]); k.box('#30323e', -34 * s, -46 * s, 68 * s, 92 * s); k.box('#fffdf2', -31 * s, -43 * s, 62 * s, 86 * s); k.box('#d8342c', -31 * s, -43 * s, 62 * s, 13 * s); k.box('#3f74cc', -31 * s, 30 * s, 62 * s, 13 * s); k.sign(words, en, 0, 0, 46 * s, '#d8342c'); c.restore(); }

  /* ---------- paper to read ---------- */
  // lines: [japanese, english], each with its subtitle under it.
  function paper(name, lines, { stamp, close = 'Close' } = {}) {
    return new Promise(done => {
      const sheet = make('div', { className: 'sheet-ja' }, ...lines.map(([ja, en, big]) => make('p', { className: big ? 'big' : '' }, make('span', { lang: 'ja', textContent: ja }), make('small', { textContent: en })))); if (stamp) sheet.append(make('i', { lang: 'ja', textContent: stamp, ariaHidden: 'true' }));
      const d = dialog(name, sheet, button(close, 'main-button', () => d.close())); d.classList.add('reading'); d.addEventListener('close', () => done(), { once: true });
    });
  }
  const eviction = () => paper('On your door', [['退去通知書', 'Notice to vacate', true], ['令和8年10月31日', 'October 31, 2026'], ['201号室', 'Apartment 201'], ['本日より二か月以内に、部屋を明け渡してください。', 'You have two months from today to leave the apartment.'], ['退去期限　令和8年12月31日', 'Move out by December 31, 2026'], ['大家', 'The landlord']], { stamp: '大家' });

  S.lines({ 'hall.notice': 'Reading the eviction notice. Today is the last day', 'home.calendar': 'It\u2019s December 31', 'street.closed': 'Everything is closed for New Year\u2019s', 'away.midnight': 'It\u2019s midnight. It\u2019s 2027', 'mentor.sun': 'Watching the first sunrise of the year', 'dojo.money': 'The mentor gives you New Year\u2019s money', 'dojo.mochi': 'Eating a rice cake', 'dojo.fortune': 'Drawing a fortune' });
  Object.assign(S, { nameJa, kadomatsu, kagami, rope, wreath, calendar, notice, kite, paper, eviction, zigzag });
  if (JA.length !== 151) console.error('names', JA.length);
})();
