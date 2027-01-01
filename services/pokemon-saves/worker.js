/* Keeps Pokemon sorter progress, so one link always has the latest.
   POST /api/pokemon-saves        {data}          -> {id, version}
   GET  /api/pokemon-saves/<id>                   -> {data, version}
   PUT  /api/pokemon-saves/<id>   {data, version} -> {version}, or 409 {data, version} if someone saved first
   POST /api/pokemon-saves/<id>/share {}          -> {share}, the same one every time
   GET  /api/pokemon-saves/shared/<share>         -> {data, version}
   POST /api/pokemon-saves/<id>/code {name, code, pin} -> {code, own, name}. With nothing in it: the code it has, or a new one
   POST /api/pokemon-saves/open   {code, pin}     -> {id, data, version, code, own, name}, 401 {pin: true} if it needs a PIN
   GET  /api/pokemon-saves/mine                   -> the save this browser was last used with, or {}
   /api/pokemon-saves/owner...                    -> every save, for saves.html. Needs the owner's key.
   The id is 128 random bits and works like a key: whoever has it can read and change that save.
   A share id is separate and random too. It only ever reads, and gives no way to find the id.
   A code is what people type to get the id. One somebody made up also needs a PIN. */
import { DurableObject } from 'cloudflare:workers';
import { WORDS } from './words.js';

const BASE = '/api/pokemon-saves';
const MAX_DATA = 60000;        // room for years of play. Browsers won't send more than 64 KB while a page closes
const NEW_PER_DAY = 1000;      // stops a script from filling the storage
const HOUR = 36e5, MOST_OLD = 20, NEWEST_OLD = 6;
// SHA-256 of the owner's key. The key is long and random, so this gives nothing away. To change the key, change this.
const OWNER = '27da2ff92d8a40b865fde6269da25e6e21bb8b0111165c03f337b97a973c901b';
const DATA = /^[123]\.[\w-]*\.[\w-]+$/;

const reply = (status, body, more) => Response.json(body, { status, headers: { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', ...more } });
const newId = () => btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(16)))).replace(/\+/g, '-').replace(/\//g, '_').slice(0, 22);

// Safari empties a page's storage after a week away. A cookie set from here lasts, so the save can still be found.
const remember = id => ({ 'Set-Cookie': `pokemon-save=${id}; Path=${BASE}; Max-Age=34560000; HttpOnly; Secure; SameSite=Strict` });
const sha = async text => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text)))].map(b => b.toString(16).padStart(2, '0')).join('');
const pick = n => { const top = Math.floor(2 ** 32 / n) * n; for (;;) { const [x] = crypto.getRandomValues(new Uint32Array(1)); if (x < top) return x % n; } };
const newCode = () => `${WORDS[pick(WORDS.length)]}-${String(pick(10000)).padStart(4, '0')}-${WORDS[pick(WORDS.length)]}`;
// Spaces, dashes and small letters make no difference when a code is typed.
const plain = code => typeof code === 'string' ? code.toUpperCase().replace(/[^A-Z0-9]/g, '') : '';
const tidy = code => code.toUpperCase().trim().replace(/[^A-Z0-9]+/g, '-').replace(/^-|-$/g, '');
const cleanName = name => typeof name === 'string' ? name.replace(/[\p{C}]/gu, '').trim().slice(0, 24) : undefined;
async function readSmall(request) {
  const text = await request.text();
  if (text.length > 1000) return null;
  try { const body = JSON.parse(text || '{}'); return body && typeof body === 'object' ? body : null; } catch { return null; }
}

async function readBody(request) {
  const text = await request.text();
  if (text.length > MAX_DATA + 200) return null;
  try {
    const body = JSON.parse(text);
    return typeof body?.data === 'string' && body.data.length <= MAX_DATA && DATA.test(body.data) ? body : null;
  } catch { return null; }
}

// One of these exists per save, so two devices saving at once are handled one after the other.
export class Save extends DurableObject {
  async read() { return (await this.ctx.storage.get('save')) || null; }
  async create(data) { const at = Date.now(); await this.ctx.storage.put({ save: { data, version: 1, at }, meta: { made: at } }); }
  // Only accepted if the sender had seen the latest version; otherwise they get it back to merge.
  async update(data, version) {
    const now = await this.read();
    if (!now) return { missing: true };
    if (now.version !== version) return { conflict: { data: now.data, version: now.version } };
    await this.replace(now, data);
    return { version: version + 1, row: await this.row(5 * 60e3) };
  }
  async replace(now, data, always) {
    await this.keepOld(now, always || data.length < now.data.length * .7);
    await this.ctx.storage.put('save', { data, version: now.version + 1, at: Date.now() });
  }
  // Older copies: about one an hour. The newest few stay, then the last one of each day.
  async keepOld(now, always) {
    const at = now.at || Date.now(), old = [...(await this.ctx.storage.list({ prefix: 'old:', reverse: true })).keys()];
    if (!always && old.length && at - +old[0].slice(4) < HOUR) return;
    const key = 'old:' + String(at).padStart(14, '0'), days = new Set(), all = [key, ...old.filter(k => k !== key)];
    await this.ctx.storage.put(key, { data: now.data });
    let kept = 0;
    const drop = all.filter((k, i) => {
      const day = Math.floor(+k.slice(4) / 864e5), stays = kept < MOST_OLD && (i < NEWEST_OLD || !days.has(day));
      days.add(day);
      if (stays) kept++;
      return !stays;
    });
    if (drop.length) await this.ctx.storage.delete(drop);
  }
  async old() { return [...await this.ctx.storage.list({ prefix: 'old:', reverse: true })].map(([key, { data }]) => ({ at: +key.slice(4), data })); }
  async restore(at) {
    const now = await this.read(), was = await this.ctx.storage.get('old:' + String(at).padStart(14, '0'));
    if (!now || !was) return false;
    await this.replace(now, was.data, true);
    return true;
  }
  async meta() { return (await this.ctx.storage.get('meta')) || {}; }
  async setMeta(more) {
    const was = await this.meta();
    await this.ctx.storage.put('meta', { ...was, ...more });
    return was;
  }
  // What the owner's list says about this save. Saving only brings it up to date every few minutes.
  async row(every = 0) {
    const meta = await this.meta(), at = (await this.read())?.at || Date.now();
    if (every && Date.now() - (meta.told || 0) < every) return null;
    await this.ctx.storage.put('meta', { ...meta, told: Date.now() });
    return { name: meta.name || '', code: meta.code || '', own: !!meta.own, made: meta.made || 0, played: at };
  }
  async wipe() {
    const gone = { code: (await this.meta()).code, share: await this.ctx.storage.get('share') };
    await this.ctx.storage.deleteAll();
    return gone;
  }

  // One of these exists per code, and knows which save it opens.
  async claim(id, pin) {
    const have = await this.ctx.storage.get('code');
    if (have && have.id !== id) return false;
    const salt = crypto.randomUUID();
    await this.ctx.storage.put('code', { id, ...(pin ? { salt, pin: await sha(salt + pin) } : {}) });
    return true;
  }
  async release(id) { if ((await this.ctx.storage.get('code'))?.id === id) await this.ctx.storage.deleteAll(); }
  // Five wrong PINs close a code for 15 minutes. Each one after that doubles it, up to a day.
  async enter(pin) {
    const have = await this.ctx.storage.get('code');
    if (!have) return { missing: true };
    if (!have.pin) return { id: have.id };
    if (have.until > Date.now()) return { wait: Math.ceil((have.until - Date.now()) / 60e3) };
    if (!pin) return { needs: true };
    if (await sha(have.salt + pin) === have.pin) {
      if (have.wrong) await this.ctx.storage.put('code', { ...have, wrong: 0, until: 0 });
      return { id: have.id };
    }
    const wrong = (have.wrong || 0) + 1, until = wrong < 5 ? 0 : Date.now() + Math.min(24 * HOUR, HOUR / 4 * 2 ** (wrong - 5));
    await this.ctx.storage.put('code', { ...have, wrong, until });
    return until ? { wait: Math.ceil((until - Date.now()) / 60e3) } : { needs: true, wrong: true };
  }
  // A single one, named 'tries', stops anyone guessing codes: ten wrong ones in ten minutes. Addresses are never stored.
  async mayTry(ip) { const t = (this.tries ||= new Map()).get(ip); return !(t && t.until > Date.now() && t.n >= 10); }
  async wrongTry(ip) {
    const now = Date.now(), t = (this.tries ||= new Map()).get(ip);
    if (t && t.until > now) t.n++; else this.tries.set(ip, { n: 1, until: now + 6e5 });
    if (this.tries.size > 5000) for (const [k, v] of this.tries) if (v.until < now) this.tries.delete(k);
  }
  // A single one, named 'index', lists every save for the owner.
  async note(id, row) { await this.ctx.storage.put('row:' + id, row); }
  async forget(id) { await this.ctx.storage.delete('row:' + id); }
  async rows() { return [...await this.ctx.storage.list({ prefix: 'row:' })].map(([key, row]) => ({ id: key.slice(4), ...row })); }

  // The id friends get to look with. Made the first time it's asked for.
  async share(fresh) {
    if (!await this.read()) return null;
    const have = await this.ctx.storage.get('share');
    if (have) return have;
    await this.ctx.storage.put('share', fresh);
    return fresh;
  }
  // One of these also exists per share id, and only knows which save it shows.
  async pointTo(id) { await this.ctx.storage.put('of', id); }
  async pointsTo() { return (await this.ctx.storage.get('of')) || null; }
  // A single extra one, named 'new-saves', counts how many saves were made today.
  async allowNew() {
    const day = new Date().toISOString().slice(0, 10);
    const count = await this.ctx.storage.get('count');
    const made = count?.day === day ? count.made : 0;
    if (made >= NEW_PER_DAY) return false;
    await this.ctx.storage.put('count', { day, made: made + 1 });
    return true;
  }
}

// Everything the routes below need to reach.
function reach(env) {
  const at = name => env.SAVES.get(env.SAVES.idFromName(name));
  const the = { save: id => at('save:' + id), door: id => at('share:' + id), code: code => at('code:' + plain(code)), index: at('index'), tries: at('tries'), counter: at('new-saves') };
  const list = async id => the.index.note(id, await the.save(id).row());
  return { ...the,
    // Gives a save another code, and the old one stops working. False if it's taken.
    async setCode(id, code, pin) {
      if (!await the.code(code).claim(id, pin)) return false;
      const was = await the.save(id).setMeta({ code, own: !!pin });
      if (was.code && plain(was.code) !== plain(code)) await the.code(was.code).release(id);
      await list(id);
      return true;
    },
    async freshCode(id) { for (let i = 0; i < 5; i++) { const code = newCode(); if (await this.setCode(id, code)) return code; } throw new Error('no free code'); },
    list
  };
}
const about = ({ code = '', own = false, name = '' }) => ({ code, own: !!own, name });

async function owner(request, path, go) {
  const key = (request.headers.get('Authorization') || '').replace(/^Bearer /, '');
  if (!key || await sha(key) !== OWNER) return reply(401, { error: 'wrong key' });
  const { method } = request;
  if (!path && method === 'GET') return reply(200, { saves: await go.index.rows() });
  const [, id, what] = path.match(/^\/([\w-]{22})(?:\/(code|restore))?$/) || [];
  const save = id && go.save(id), now = save && await save.read();
  if (!now) return reply(404, { error: 'no such save' });
  if (!what && method === 'GET') return reply(200, { data: now.data, old: await save.old() });
  if (what === 'code' && method === 'POST') return reply(200, { code: await go.freshCode(id) });
  if (what === 'restore' && method === 'POST') return await save.restore((await readSmall(request))?.at) ? reply(200, {}) : reply(404, { error: 'no such copy' });
  if (!what && method === 'DELETE') {
    const { code, share } = await save.wipe();
    if (code) await go.code(code).release(id);
    if (share) await go.door(share).wipe();
    await go.index.forget(id);
    return reply(200, {});
  }
  return reply(405, { error: 'not allowed' });
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url), path = url.pathname.slice(BASE.length).replace(/\/$/, ''), { method } = request;
    // Browsers send Origin on writes: only this site's own pages may make them.
    if (method !== 'GET' && request.headers.get('Origin') !== url.origin) return reply(403, { error: 'wrong site' });
    const go = reach(env);
    try {
      if (/^\/owner(\/|$)/.test(path)) return await owner(request, path.slice(6), go);
      if (path === '/mine') {
        const [, id] = (request.headers.get('Cookie') || '').match(/(?:^|; )pokemon-save=([\w-]{22})(?:;|$)/) || [];
        const found = method === 'GET' && id && await go.save(id).read();
        return reply(200, found ? { id, data: found.data, version: found.version, ...about(await go.save(id).meta()) } : {});
      }
      if (path === '/open') {
        if (method !== 'POST') return reply(405, { error: 'not allowed' });
        const ip = request.headers.get('CF-Connecting-IP') || '', body = await readSmall(request);
        if (!await go.tries.mayTry(ip)) return reply(429, { wait: 10 });
        if (!plain(body?.code)) return reply(404, { error: 'no such code' });
        const got = await go.code(body.code).enter(typeof body.pin === 'string' ? body.pin.slice(0, 8) : '');
        if (got.missing || got.wrong) await go.tries.wrongTry(ip);
        if (got.wait) return reply(429, { wait: got.wait });
        if (got.needs) return reply(401, { pin: true, wrong: !!got.wrong });
        const found = got.id && await go.save(got.id).read();
        return found ? reply(200, { id: got.id, data: found.data, version: found.version, ...about(await go.save(got.id).meta()) }) : reply(404, { error: 'no such code' });
      }
      const [, shared, id = '', what] = path.match(/^\/(shared\/)?([\w-]{22})(\/share|\/code)?$/) || [];
      if (id ? shared && what : path) return reply(404, { error: 'not found' });
      if (shared) {
        if (method !== 'GET') return reply(405, { error: 'not allowed' });
        const of = await go.door(id).pointsTo(), found = of && await go.save(of).read();
        return found ? reply(200, { data: found.data, version: found.version }) : reply(404, { error: 'no such save' });
      }
      if (what) {
        if (method !== 'POST') return reply(405, { error: 'not allowed' });
        if (!await go.save(id).read()) return reply(404, { error: 'no such save' });
        if (what === '/share') {
          const made = await go.save(id).share(newId());
          await go.door(made).pointTo(id);
          return reply(200, { share: made });
        }
        const body = await readSmall(request), name = cleanName(body?.name);
        if (!body) return reply(400, { error: 'bad code' });
        if (body.code !== undefined) {
          const size = plain(body.code).length;
          if (size < 4 || size > 20) return reply(400, { error: 'bad code' });
          if (typeof body.pin !== 'string' || !/^\d{4}$/.test(body.pin)) return reply(400, { error: 'bad pin' });
        }
        if (name !== undefined) await go.save(id).setMeta({ name });
        if (body.code !== undefined) { if (!await go.setCode(id, tidy(body.code), body.pin)) return reply(409, { taken: true }); }
        else if (!(await go.save(id).meta()).code) await go.freshCode(id);
        else if (name !== undefined) await go.list(id);
        return reply(200, about(await go.save(id).meta()), remember(id));
      }
      if (id && method === 'GET') {
        const found = await go.save(id).read();
        return found ? reply(200, { data: found.data, version: found.version, ...about(await go.save(id).meta()) }) : reply(404, { error: 'no such save' });
      }
      if (!id && method === 'POST') {
        const body = await readBody(request);
        if (!body) return reply(400, { error: 'bad save' });
        if (!await go.counter.allowNew()) return reply(429, { error: 'too many new saves today' });
        const made = newId();
        await go.save(made).create(body.data);
        return reply(201, { id: made, version: 1, code: await go.freshCode(made), own: false, name: '' }, remember(made));
      }
      if (id && method === 'PUT') {
        const body = await readBody(request);
        if (!body || !Number.isInteger(body.version)) return reply(400, { error: 'bad save' });
        const result = await go.save(id).update(body.data, body.version);
        if (result.row) ctx.waitUntil(go.index.note(id, result.row));
        return result.missing ? reply(404, { error: 'no such save' }) : result.conflict ? reply(409, result.conflict) : reply(200, { version: result.version }, remember(id));
      }
      return reply(405, { error: 'not allowed' });
    } catch (e) {
      console.error(e);
      return reply(503, { error: 'try again later' });
    }
  }
};
