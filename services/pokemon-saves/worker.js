/* Keeps Pokemon sorter progress, so one link always has the latest.
   POST /api/pokemon-saves        {data}          -> {id, version}
   GET  /api/pokemon-saves/<id>                   -> {data, version}
   PUT  /api/pokemon-saves/<id>   {data, version} -> {version}, or 409 {data, version} if someone saved first
   The id is 128 random bits and works like a key: whoever has it can read and change that save. */
const BASE = '/api/pokemon-saves';
const MAX_DATA = 12000;        // a full save with several big groups is well under this
const NEW_PER_DAY = 1000;      // stops a script from filling the database
const DATA = /^1\.[\w-]*\.[\w-]+$/;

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

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const id = url.pathname.slice(BASE.length + 1);
    if (id ? !(url.pathname.startsWith(BASE + '/') && /^[\w-]{22}$/.test(id)) : url.pathname.replace(/\/$/, '') !== BASE) return reply(404, { error: 'not found' });
    // Browsers send Origin on writes: only this site's own pages may make them.
    const origin = request.headers.get('Origin');
    if (request.method !== 'GET' && origin !== url.origin) return reply(403, { error: 'wrong site' });
    const now = Date.now();
    try {
      if (id && request.method === 'GET') {
        const row = await env.DB.prepare('SELECT data, version FROM saves WHERE id = ?').bind(id).first();
        return row ? reply(200, row) : reply(404, { error: 'no such save' });
      }
      if (!id && request.method === 'POST') {
        const body = await readBody(request);
        if (!body) return reply(400, { error: 'bad save' });
        const made = newId();
        const { meta } = await env.DB.prepare('INSERT INTO saves (id, data, version, created, updated) SELECT ?1, ?2, 1, ?3, ?3 WHERE (SELECT COUNT(*) FROM saves WHERE created > ?4) < ?5')
          .bind(made, body.data, now, now - 864e5, NEW_PER_DAY).run();
        return meta.changes ? reply(201, { id: made, version: 1 }) : reply(429, { error: 'too many new saves today' });
      }
      if (id && request.method === 'PUT') {
        const body = await readBody(request);
        if (!body || !Number.isInteger(body.version)) return reply(400, { error: 'bad save' });
        const { meta } = await env.DB.prepare('UPDATE saves SET data = ?, version = version + 1, updated = ? WHERE id = ? AND version = ?')
          .bind(body.data, now, id, body.version).run();
        if (meta.changes) return reply(200, { version: body.version + 1 });
        const row = await env.DB.prepare('SELECT data, version FROM saves WHERE id = ?').bind(id).first();
        return row ? reply(409, row) : reply(404, { error: 'no such save' });
      }
      return reply(405, { error: 'not allowed' });
    } catch (e) {
      console.error(e);
      return reply(503, { error: 'try again later' });
    }
  }
};
