/* saves.html: every online save, for the owner. The key comes in the address once (#key=...) and this browser remembers it. */
(() => {
  const { make, button, dialog, toast, decode } = PokemonStore, $ = id => document.getElementById(id), KEY = 'pokemon-owner-key';
  let key = '', saves = [];
  const asked = new URLSearchParams(location.hash.slice(1)).get('key');
  if (asked) history.replaceState(null, '', location.pathname);
  try { if (asked) localStorage.setItem(KEY, asked); key = asked || localStorage.getItem(KEY) || ''; } catch { key = asked || ''; }

  async function call(method, path = '', body) {
    const res = await fetch('/api/pokemon-saves/owner' + path, { method, cache: 'no-store', body: body && JSON.stringify(body), headers: { Authorization: 'Bearer ' + key } });
    const json = await res.json();
    if (!res.ok) throw Object.assign(new Error(json.error), { status: res.status });
    return json;
  }
  const when = at => at ? new Date(at).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' }) : '';
  const plain = text => text.toUpperCase().replace(/[^\p{L}\p{N}]/gu, '');
  const nameOf = s => s.name || 'No name';
  function inside(data) {
    try {
      const s = decode(data), n = new Set([...Object.keys(s.ratings), ...Object.keys(s.tiers)]).size, story = s.play?.story;
      return `${n.toLocaleString('en-US')} sorted${story ? `, story as ${POKEMON[story.hero - 1][0]} with \u00a5${story.money.toLocaleString('en-US')}` : ''}`;
    } catch { return 'Can\u2019t be read'; }
  }
  // Runs something from a button once, and says so if it didn't work.
  const trying = (b, act) => b.addEventListener('click', async () => { b.disabled = true; try { await act(); } catch { toast('That didn\u2019t work. Try again.'); } b.disabled = false; });
  const doing = (name, className, act) => { const b = button(name, className, () => {}); trying(b, act); return b; };

  function draw() {
    const q = plain($('find').value), some = saves.filter(s => !q || plain(s.name).includes(q) || plain(s.code).includes(q));
    $('say').textContent = `${some.length} ${some.length === 1 ? 'save' : 'saves'}`;
    $('list').replaceChildren(...some.map(s => {
      const b = make('button', { type: 'button', className: 'row' }, make('strong', { textContent: nameOf(s) }), make('span', { textContent: when(s.played) }), make('small', { textContent: s.code + (s.own ? ' and a PIN' : '') }));
      trying(b, () => open(s));
      return b;
    }));
  }
  async function load() {
    try {
      ({ saves } = await call('GET'));
      saves.sort((a, b) => b.played - a.played);
      $('find').hidden = !saves.length;
      draw();
    } catch (e) { $('say').textContent = e.status === 401 ? 'Open this page with your private link.' : 'Can\u2019t connect. Reload to try again.'; }
  }

  async function open(s) {
    const { data, old } = await call('GET', '/' + s.id), line = (text, className = '') => make('p', { textContent: text, className });
    const code = make('p', { className: 'save-code', textContent: s.code || 'No code yet' });
    const d = dialog(nameOf(s), code, line(inside(data)), line(`Last played ${when(s.played)}`, 'small'),
      doing('Copy code', 'main-button', async () => { await navigator.clipboard.writeText(s.code); toast('Copied.'); }),
      button('Give a new code', 'wide-button', () => { d.close(); sure('Give a new code?', `${s.code} will stop working. Devices already using this save keep it.`, 'Give a new code', async () => { s.code = (await call('POST', `/${s.id}/code`)).code; s.own = false; draw(); await open(s); }); }),
      make('h3', { textContent: 'Older copies' }),
      ...(old.length ? old.map(o => make('div', { className: 'old-copy' }, line(when(o.at)), line(inside(o.data), 'small'),
        button('Go back to this', 'plain', () => { d.close(); sure('Go back to this copy?', `${when(o.at)}. ${inside(o.data)}. What\u2019s there now is kept as an older copy.`, 'Go back', async () => { await call('POST', `/${s.id}/restore`, { at: o.at }); toast('Done.'); await load(); }); }))) : [line('None yet.', 'small')]),
      button('Delete this save', 'wide-button danger', () => { d.close(); sure(`Delete ${nameOf(s)}?`, 'The online save and its older copies are gone for good.', 'Delete', async () => { await call('DELETE', '/' + s.id); await load(); }); }),
      button('Done', 'plain wide', () => d.close()));
    d.classList.add('save-box');
    d.scrollTop = 0;
  }
  function sure(title, words, go, act) {
    const d = dialog(title, make('p', { textContent: words }), doing(go, go === 'Delete' ? 'wide-button danger' : 'main-button', async () => { await act(); d.close(); }), button('Cancel', 'plain wide', () => d.close()));
  }
  $('find').addEventListener('input', draw);
  addEventListener('hashchange', () => { if (location.hash.startsWith('#key=')) location.reload(); });
  load();
})();
