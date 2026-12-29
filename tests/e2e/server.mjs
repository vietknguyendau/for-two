// Local test server: serves the app and runs the real API routes against an in-memory database.
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
import { FakeRedis } from '../fake-redis.mjs';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
export async function startServer(port = 4317, pin = 'test-pin-123'){
  globalThis.__FT_REDIS__ = new FakeRedis(); process.env.APP_PIN = pin;
  const state = (await import(path.join(root, 'api/state.js'))).default, photo = (await import(path.join(root, 'api/photo.js'))).default, track = (await import(path.join(root, 'api/track.js'))).default;
  const types = {'.html':'text/html', '.js':'text/javascript', '.json':'application/json', '.webmanifest':'application/manifest+json', '.png':'image/png', '.svg':'image/svg+xml'};
  const server = http.createServer(async (req, res) => {
    const u = new URL(req.url, 'http://x');
    if(u.pathname.startsWith('/api/')){
      let body = ''; for await (const c of req) body += c;
      const r = { status(c){ res.statusCode = c; return r; }, setHeader(k, v){ res.setHeader(k, v); }, json(d){ res.setHeader('content-type', 'application/json'); res.end(JSON.stringify(d)); }, send(t){ res.end(t); } };
      const h = u.pathname === '/api/state' ? state : u.pathname === '/api/photo' ? photo : u.pathname === '/api/track' ? track : null;
      if(!h){ res.statusCode = 404; return res.end(); }
      return h({ method: req.method, headers: req.headers, query: Object.fromEntries(u.searchParams), body: body ? JSON.parse(body) : undefined }, r);
    }
    const f = path.join(root, u.pathname === '/' ? 'index.html' : u.pathname);
    if(!f.startsWith(root)){ res.statusCode = 403; return res.end(); }
    fs.readFile(f, (e, d) => { if(e){ res.statusCode = 404; return res.end(); } res.setHeader('content-type', types[path.extname(f)] || 'application/octet-stream'); res.end(d); });
  });
  await new Promise(r => server.listen(port, r));
  return { url: `http://localhost:${port}`, pin, close: () => server.close(), db: globalThis.__FT_REDIS__ };
}
