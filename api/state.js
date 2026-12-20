import { Redis } from "@upstash/redis";
import crypto from "node:crypto";

const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
// Raw strings in and out, so compare-and-set can compare exactly what is stored.
const redis = url && token ? new Redis({ url, token, automaticDeserialization: false }) : null;

// Everything lives under "ft:" so it never touches other apps sharing this database.
const K = { meta: "ft:meta", days: "ft:days" };
const DAY_KEY = /^\d{4}-\d{2}-\d{2}$/;

const parse = (v) => {
  if (v == null) return undefined;
  if (typeof v === "string") {
    try { return JSON.parse(v); } catch { return undefined; }
  }
  return v;
};
const hash = (s) => crypto.createHash("sha256").update(String(s)).digest();

/* Three-way merge: base is what this phone last saw from the server, mine is the
   phone's current copy, theirs is what the server holds now. Changes from both
   sides are kept; items in lists with ids merge one by one; on a true conflict
   the newest save wins. Same function runs in the app (index.html). */
const isObj = (v) => v !== null && typeof v === "object" && !Array.isArray(v);
const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const idList = (v) => Array.isArray(v) && v.every((x) => isObj(x) && "id" in x);
const primList = (v) => Array.isArray(v) && v.every((x) => x === null || typeof x !== "object");
export function merge3(base, mine, theirs) {
  if (eq(mine, base)) return theirs;
  if (eq(theirs, base)) return mine;
  if (eq(mine, theirs)) return mine;
  if (isObj(mine) && isObj(theirs)) {
    const b = isObj(base) ? base : {}, out = {};
    for (const k of new Set([...Object.keys(theirs), ...Object.keys(mine)])) {
      const v = merge3(b[k], mine[k], theirs[k]);
      if (v !== undefined) out[k] = v;
    }
    return out;
  }
  if (idList(mine) && idList(theirs) && (base === undefined || idList(base))) {
    const map = (a) => new Map((a || []).map((x) => [String(x.id), x]));
    const B = map(base), M = map(mine), T = map(theirs), out = [];
    for (const k of [...T.keys(), ...[...M.keys()].filter((k) => !T.has(k))]) {
      const v = merge3(B.get(k), M.get(k), T.get(k));
      if (v !== undefined) out.push(v);
    }
    return out;
  }
  if (primList(mine) && primList(theirs) && (base === undefined || primList(base))) {
    const B = new Set(base || []);
    const gone = (x) => B.has(x) && (!mine.includes(x) || !theirs.includes(x));
    return [...new Set([...theirs, ...mine])].filter((x) => !gone(x));
  }
  return mine === undefined ? theirs : mine;
}

const CAS_KEY = `local c = redis.call('GET', KEYS[1])
if (c == false and ARGV[1] == '') or c == ARGV[1] then redis.call('SET', KEYS[1], ARGV[2]) return 1 end
return 0`;
const CAS_FIELD = `local c = redis.call('HGET', KEYS[1], ARGV[1])
if (c == false and ARGV[2] == '') or c == ARGV[2] then redis.call('HSET', KEYS[1], ARGV[1], ARGV[3]) return 1 end
return 0`;

// Read, merge, and write only if nobody else wrote in between; retry if they did.
async function saveMerged(read, cas, base, value) {
  for (let i = 0; i < 8; i++) {
    const raw = await read();
    const merged = raw == null ? value : merge3(base, value, parse(raw));
    if (Number(await cas(raw == null ? "" : raw, JSON.stringify(merged))) === 1) return merged;
  }
  throw new Error("Too many simultaneous saves");
}
const isWrapped = (x) => isObj(x) && "value" in x && Object.keys(x).every((k) => k === "base" || k === "value");

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");

  if (!redis) {
    return res.status(500).json({ error: "Database not connected. Connect Upstash Redis under Storage, then redeploy." });
  }
  const PIN = process.env.APP_PIN;
  if (!PIN) {
    return res.status(500).json({ error: "Add an APP_PIN environment variable in Vercel, then redeploy." });
  }

  try {
    // Lock out an address after 20 wrong PINs for 15 minutes.
    const ip = String(req.headers["x-forwarded-for"] || "").split(",")[0].trim() || "unknown";
    const failKey = `ft:fail:${ip}`;
    const fails = Number((await redis.get(failKey)) || 0);
    if (fails >= 20) {
      return res.status(429).json({ error: "Too many wrong PIN attempts. Try again in 15 minutes." });
    }

    const given = String(req.headers["x-app-pin"] || "");
    if (!crypto.timingSafeEqual(hash(given), hash(PIN))) {
      if (given) {
        await redis.incr(failKey);
        await redis.expire(failKey, 900);
      }
      return res.status(401).json({ error: given ? "That PIN didn’t match." : "PIN required." });
    }

    if (req.method === "GET") {
      const [meta, days] = await Promise.all([redis.get(K.meta), redis.hgetall(K.days)]);
      const out = {};
      for (const [k, v] of Object.entries(days || {})) { const d = parse(v); if (d) out[k] = d; }
      return res.status(200).json({ meta: parse(meta) ?? null, days: out });
    }

    if (req.method === "POST") {
      const body = typeof req.body === "string" ? JSON.parse(req.body || "{}") : req.body || {};

      if (body.reset === true) {
        await redis.del(K.meta, K.days);
        return res.status(200).json({ ok: true });
      }
      const out = { ok: true, at: Date.now(), days: {} };
      if (body.meta && typeof body.meta === "object") {
        // Older app versions send the whole value; newer ones send {base, value}.
        const { base, value } = isWrapped(body.meta) ? body.meta : { base: undefined, value: body.meta };
        if (isObj(value)) {
          out.meta = await saveMerged(
            () => redis.get(K.meta),
            (expect, next) => redis.eval(CAS_KEY, [K.meta], [expect, next]),
            base, value);
        }
      }
      if (body.days && typeof body.days === "object") {
        for (const [k, entry] of Object.entries(body.days)) {
          if (!DAY_KEY.test(k) || !entry || typeof entry !== "object") continue;
          const { base, value } = isWrapped(entry) ? entry : { base: undefined, value: entry };
          if (!isObj(value)) continue;
          out.days[k] = await saveMerged(
            () => redis.hget(K.days, k),
            (expect, next) => redis.eval(CAS_FIELD, [K.days], [k, expect, next]),
            base, value);
        }
      }
      return res.status(200).json(out);
    }

    res.setHeader("Allow", "GET, POST");
    return res.status(405).json({ error: "Method not allowed" });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Server error. Check that the database is connected." });
  }
}
