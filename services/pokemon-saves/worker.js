/* Keeps Pokemon sorter progress, so one link always has the latest.
   POST /api/pokemon-saves        {data}          -> {id, version}
   GET  /api/pokemon-saves/<id>                   -> {data, version}
   PUT  /api/pokemon-saves/<id>   {data, version} -> {version}, or 409 {data, version} if someone saved first
   POST /api/pokemon-saves/<id>/share {}          -> {share}, the same one every time
   GET  /api/pokemon-saves/shared/<share>         -> {data, version}
   The id is 128 random bits and works like a key: whoever has it can read and change that save.
   A share id is separate and random too. It only ever reads, and gives no way to find the id. */
import { DurableObject } from 'cloudflare:workers';

const BASE = '/api/pokemon-saves';
const MAX_DATA = 20000;        // a full save with several big groups and many top lists is well under this
const NEW_PER_DAY = 1000;      // stops a script from filling the storage
const DATA = /^[123]\.[\w-]*\.[\w-]+$/;

const reply = (status, body) => Response.json(body, { status, headers: { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' } });
const newId = () => btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(16)))).replace(/\+/g, '-').replace(/\//g, '_').slice(0, 22);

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
  async create(data) { await this.ctx.storage.put('save', { data, version: 1 }); }
  // Only accepted if the sender had seen the latest version; otherwise they get it back to merge.
  async update(data, version) {
    const now = await this.read();
    if (!now) return { missing: true };
    if (now.version !== version) return { conflict: now };
    await this.ctx.storage.put('save', { data, version: version + 1 });
    return { version: version + 1 };
  }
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

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const [, shared, id = '', share] = url.pathname.slice(BASE.length).match(/^\/(shared\/)?([\w-]{22})(\/share)?$/) || [];
    if (id ? shared && share : url.pathname.replace(/\/$/, '') !== BASE) return reply(404, { error: 'not found' });
    // Browsers send Origin on writes: only this site's own pages may make them.
    const origin = request.headers.get('Origin');
    if (request.method !== 'GET' && origin !== url.origin) return reply(403, { error: 'wrong site' });
    const save = name => env.SAVES.get(env.SAVES.idFromName('save:' + name));
    const door = name => env.SAVES.get(env.SAVES.idFromName('share:' + name));
    try {
      if (shared) {
        if (request.method !== 'GET') return reply(405, { error: 'not allowed' });
        const of = await door(id).pointsTo(), found = of && await save(of).read();
        return found ? reply(200, found) : reply(404, { error: 'no such save' });
      }
      if (share) {
        if (request.method !== 'POST') return reply(405, { error: 'not allowed' });
        const made = await save(id).share(newId());
        if (!made) return reply(404, { error: 'no such save' });
        await door(made).pointTo(id);
        return reply(200, { share: made });
      }
      if (id && request.method === 'GET') {
        const found = await save(id).read();
        return found ? reply(200, found) : reply(404, { error: 'no such save' });
      }
      if (!id && request.method === 'POST') {
        const body = await readBody(request);
        if (!body) return reply(400, { error: 'bad save' });
        if (!await env.SAVES.get(env.SAVES.idFromName('new-saves')).allowNew()) return reply(429, { error: 'too many new saves today' });
        const made = newId();
        await save(made).create(body.data);
        return reply(201, { id: made, version: 1 });
      }
      if (id && request.method === 'PUT') {
        const body = await readBody(request);
        if (!body || !Number.isInteger(body.version)) return reply(400, { error: 'bad save' });
        const result = await save(id).update(body.data, body.version);
        return result.missing ? reply(404, { error: 'no such save' }) : result.conflict ? reply(409, result.conflict) : reply(200, result);
      }
      return reply(405, { error: 'not allowed' });
    } catch (e) {
      console.error(e);
      return reply(503, { error: 'try again later' });
    }
  }
};
