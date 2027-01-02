// In-memory stand-in for the parts of @upstash/redis the API uses (raw string mode).
export class FakeRedis {
  constructor(){ this.db = {}; this.casFailures = 0; }
  async get(k){ const v = this.db[k]; return v === undefined || typeof v === 'object' ? (v === undefined ? null : v) : v; }
  async set(k, v){ this.db[k] = String(v); }
  async del(...ks){ ks.forEach(k => delete this.db[k]); }
  async incr(k){ this.db[k] = String((Number(this.db[k]) || 0) + 1); return Number(this.db[k]); }
  async expire(){ return 1; }
  async hget(k, f){ const v = this.db[k]?.[f]; return v === undefined ? null : v; }
  async hset(k, o){ this.db[k] = { ...(this.db[k] || {}), ...o }; }
  async hsetnx(k, f, v){ this.db[k] ||= {}; if(f in this.db[k]) return 0; this.db[k][f] = v; return 1; }
  async hgetall(k){ return this.db[k] ? { ...this.db[k] } : null; }
  async hdel(k, f){ if(this.db[k]) delete this.db[k][f]; }
  async eval(script, keys, args){
    if(this.casFailures > 0){ this.casFailures--; return 0; }   // simulate another phone writing first
    if(script.includes("'HGET'")){
      const [f, exp, next] = args, c = this.db[keys[0]]?.[f];
      if((c === undefined && exp === '') || c === exp){ (this.db[keys[0]] ||= {})[f] = next; return 1; } return 0;
    }
    const [exp, next] = args, c = this.db[keys[0]];
    if((c === undefined && exp === '') || c === exp){ this.db[keys[0]] = next; return 1; } return 0;
  }
}
export function call(handler, {method = 'GET', pin = '', body, query = {}, ip = '1.2.3.4'} = {}){
  return new Promise(resolve => {
    const res = { code: 200, headers: {}, setHeader(k, v){ this.headers[k] = v; }, status(c){ this.code = c; return this; }, json(d){ resolve({ status: this.code, body: d }); }, send(t){ let b = t; try{ b = JSON.parse(t); }catch(e){} resolve({ status: this.code, body: b, headers: this.headers }); } };
    handler({ method, query, body, headers: { 'x-app-pin': pin, 'x-vercel-forwarded-for': ip } }, res);
  });
}
