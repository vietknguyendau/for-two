import { Redis } from "@upstash/redis";
import { randomBytes, timingSafeEqual, createHash } from "node:crypto";
import { checkPin } from "./_auth.js";

// Family tracker: a read-only link that shows only the labor stage and when it changed.
// Family members open /track.html#t=<token>; the token lives in the URL hash so it
// isn't sent in referrers. Parents change the stage with the app PIN.
const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
const redis = globalThis.__FT_REDIS__ || (url && token ? new Redis({ url, token, automaticDeserialization: false }) : null);
const KEY = "ft:track";
const MAX_STAGE = 5;
const clean = (s, n) => String(s || "").replace(/[<>]/g, "").trim().slice(0, n);
const h = s => createHash("sha256").update(String(s)).digest();

async function load() {
  const raw = await redis.get(KEY);
  if (!raw) return null;
  try { return typeof raw === "string" ? JSON.parse(raw) : raw; } catch { return null; }
}
const publicView = t => ({ stage: t.stage, at: t.at, mom: t.mom, baby: t.baby });

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("X-Robots-Tag", "noindex");
  if (!redis) return res.status(500).json({ error: "Database not connected." });
  try {
    if (req.method === "GET") {
      const t = String((req.query && req.query.t) || "");
      const cur = await load();
      if (!cur || !cur.on || t.length < 20 || !timingSafeEqual(h(t), h(cur.token))) {
        return res.status(404).json({ error: "This tracker link isn’t active." });
      }
      return res.status(200).json(publicView(cur));
    }
    if (req.method === "POST") {
      const denied = await checkPin(redis, req);
      if (denied) return res.status(denied.status).json({ error: denied.error, code: denied.code });
      const body = typeof req.body === "string" ? JSON.parse(req.body || "{}") : req.body || {};
      let cur = await load();
      if (body.action === "get") return res.status(200).json(cur && cur.on ? { on: true, token: cur.token, ...publicView(cur) } : { on: false });
      if (body.action === "off") { await redis.del(KEY); return res.status(200).json({ on: false }); }
      if (body.action === "new") {
        cur = { on: true, token: randomBytes(18).toString("base64url"), stage: 0, at: Date.now(), mom: clean(body.mom, 30) || "Mom", baby: clean(body.baby, 30) || "Baby" };
        await redis.set(KEY, JSON.stringify(cur));
        return res.status(200).json({ on: true, token: cur.token, ...publicView(cur) });
      }
      if (body.action === "stage") {
        if (!cur || !cur.on) return res.status(409).json({ error: "Tracker is off." });
        const s = Number(body.stage);
        if (!Number.isInteger(s) || s < 0 || s > MAX_STAGE) return res.status(400).json({ error: "Bad stage" });
        cur.stage = s; cur.at = Date.now();
        await redis.set(KEY, JSON.stringify(cur));
        return res.status(200).json({ on: true, token: cur.token, ...publicView(cur) });
      }
      return res.status(400).json({ error: "Unknown action" });
    }
    res.setHeader("Allow", "GET, POST");
    return res.status(405).json({ error: "Method not allowed" });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Server error." });
  }
}
