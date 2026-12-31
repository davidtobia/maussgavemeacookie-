/* Makes text small, for the songs in a save link. PokemonPack.zip(text) gives back only plain characters, and unzip undoes it.
   It guesses each bit from the characters before it, and writes down only how wrong the guess was.
   Only whole numbers and + - * / are used, so every browser guesses the same. Don't change anything here,
   START included: saves already made could no longer be read. */
const PokemonPack = (() => {
  const START = '[["house",124,0,9,1,8,[0,5,2,6],[["club",["8888888888888888","0808080808080808","","2222222222222222","","","bbbbbbbbbbbbbbbb","8"],82,0,0,0,100,0,""],["bass","%[$",78,0,0,0,100,0,"steady"],["piano","",62,0,0,25,100,0,"long"],["strings","",34,0,0,40,100,0,""],["ooh","",48,0,20,45,100,0,"melody1"]],""],["trap",142,2,1,1,0,[0,0,5,4],[["boom",["8208820882088208","0080008000800083","aaaeaaafaaaeaaaf"],82,0,0,0,100,0,""],["sub","",88,0,0,0,100,0,""],["bell","",48,0,15,40,100,0,""]],"My song"],["live","guitar","sax","violin","cello","upright","keys","lead","pluck","pad","aah","choir","brass","flute","organ","trumpet","marimba"]]';
  const ORDERS = 6, SIZE = 1 << 16;
  const BEND = [1, 2, 3, 6, 10, 16, 27, 45, 73, 120, 194, 310, 488, 747, 1101, 1546, 2047, 2549, 2994, 3348, 3607, 3785, 3901, 3975, 4022, 4050, 4068, 4079, 4085, 4089, 4092, 4093, 4094];
  const squash = d => { if (d > 2047) return 4095; if (d < -2047) return 0; const w = d & 127, i = (d >> 7) + 16; return (BEND[i] * (128 - w) + BEND[i + 1] * w + 64) >> 7; };
  const STRETCH = (() => { const t = new Int16Array(4096); let at = 0; for (let x = -2047; x <= 2047; x++) { const v = squash(x); for (let i = at; i <= v; i++) t[i] = x; at = Math.max(at, v + 1); } for (let i = at; i < 4096; i++) t[i] = 2047; return t; })();

  function guesser() {
    const odds = Array.from({ length: ORDERS }, () => new Uint16Array(SIZE).fill(2048)), seen = Array.from({ length: ORDERS }, () => new Uint8Array(SIZE));
    const weights = new Float64Array(ORDERS * 256).fill(.25), at = new Int32Array(ORDERS), says = new Int32Array(ORDERS), hash = new Int32Array(ORDERS), last = [];
    let bits = 1, p = 2048;
    function look() {
      let sum = 0;
      for (let i = 0; i < ORDERS; i++) { at[i] = (Math.imul(hash[i] + bits, 0x2F0B4C47) >>> 12) % SIZE; says[i] = seen[i][at[i]] ? STRETCH[odds[i][at[i]]] : 0; sum += says[i] * weights[bits * ORDERS + i]; }
      p = Math.max(1, Math.min(4094, squash(Math.max(-2047, Math.min(2047, Math.floor(sum))))));
    }
    look();
    return {
      get p() { return p; },
      learn(bit) {
        const miss = ((bit << 12) - p) * .00000003;
        for (let i = 0; i < ORDERS; i++) {
          weights[bits * ORDERS + i] += says[i] * miss;
          const o = odds[i], k = at[i], n = seen[i][k];
          o[k] = Math.max(1, Math.min(4094, o[k] + Math.trunc(((bit << 12) - o[k]) / (n + 1.6))));
          if (n < 24) seen[i][k]++;
        }
        bits = bits * 2 + bit;
        if (bits > 255) {
          last.unshift(bits & 255);
          last.length = Math.min(last.length, 6);
          bits = 1;
          let h = 0;
          for (let i = 0; i < ORDERS; i++) { hash[i] = Math.imul(h + i * 77 + 1, 0x3D4D51CB); if (i < 5) h = Math.imul(h, 0x2C9277B5) + (last[i] || 0) + 1 | 0; }
        }
        look();
      }
    };
  }
  const primed = () => { const g = guesser(); for (const ch of START) for (let i = 7; i >= 0; i--) g.learn(ch.charCodeAt(0) >> i & 1); return g; };
  const middle = (low, high, p) => low + Math.floor((high - low) / 4096) * p;

  // Bytes as 91 safe characters: thirteen bits in every two.
  const SAFE = Array.from({ length: 94 }, (_, i) => String.fromCharCode(33 + i)).filter(ch => !'"\\\''.includes(ch)).join('');
  function pack(bytes) {
    let out = '', hold = 0, n = 0;
    const put = () => { const v = hold % 8192; out += SAFE[Math.floor(v / 91)] + SAFE[v % 91]; hold = Math.floor(hold / 8192); n -= 13; };
    bytes.forEach(b => { hold += b * 2 ** n; n += 8; if (n >= 13) put(); });
    if (n > 0) put();
    return out;
  }
  function unpack(text) {
    const out = [];
    let hold = 0, n = 0;
    for (let i = 0; i + 1 < text.length; i += 2) { hold += (SAFE.indexOf(text[i]) * 91 + SAFE.indexOf(text[i + 1])) * 2 ** n; n += 13; while (n >= 8) { out.push(hold % 256); hold = Math.floor(hold / 256); n -= 8; } }
    return out;
  }

  const kept = new Map();
  function zip(text) {
    if (kept.has(text)) return kept.get(text);
    const data = new TextEncoder().encode(text), out = [], g = primed();
    let low = 0, high = 0xFFFFFFFF;
    const put = bit => {
      const mid = middle(low, high, g.p);
      if (bit) high = mid; else low = mid + 1;
      while (((low ^ high) & 0xFF000000) === 0) { out.push(high >>> 24); low = low << 8 >>> 0; high = (high << 8 | 255) >>> 0; }
      g.learn(bit);
    };
    [data.length >> 16 & 255, data.length >> 8 & 255, data.length & 255, ...data].forEach(b => { for (let i = 7; i >= 0; i--) put(b >> i & 1); });
    out.push(low >>> 24, low >>> 16 & 255, low >>> 8 & 255, low & 255);
    const small = pack(out);
    if (kept.size > 20) kept.clear();
    kept.set(text, small);
    return small;
  }
  function unzip(small) {
    const data = unpack(small), g = primed(), out = [];
    let low = 0, high = 0xFFFFFFFF, at = 4, x = ((data[0] << 24 | data[1] << 16 | data[2] << 8 | data[3]) >>> 0);
    const get = () => {
      let b = 0;
      for (let i = 0; i < 8; i++) {
        const mid = middle(low, high, g.p), bit = x <= mid ? 1 : 0;
        if (bit) high = mid; else low = mid + 1;
        while (((low ^ high) & 0xFF000000) === 0) { low = low << 8 >>> 0; high = (high << 8 | 255) >>> 0; x = (x << 8 | (data[at++] || 0)) >>> 0; }
        g.learn(bit);
        b = b * 2 + bit;
      }
      return b;
    };
    const length = get() * 65536 + get() * 256 + get();
    if (length > 200000) throw new Error('not a song');
    while (out.length < length) out.push(get());
    return new TextDecoder().decode(new Uint8Array(out));
  }
  return { zip, unzip };
})();
