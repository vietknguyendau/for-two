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
const PH = "ft:trackph";
const MAX_UPDATES = 30, MAX_PHOTO = 350000;
const PID = /^[a-z0-9]{6,24}$/;
// Stages: 0 Waiting, 1 Heading in, 2 Triage, 3 Delivery room, 4 He's here, 5 Postpartum room, 6 Ready for visitors.
const MAX_STAGE = 6;
const clean = (s, n) => String(s || "").replace(/[<>]/g, "").trim().slice(0, n);
const h = s => createHash("sha256").update(String(s)).digest();

async function load() {
  const raw = await redis.get(KEY);
  if (!raw) return null;
  let t; try { t = typeof raw === "string" ? JSON.parse(raw) : raw; } catch { return null; }
  // Links made before the 7-step list used 0 waiting, 2 heading in, 3 settled in, 4 pushing, 5 born.
  if (t && t.v !== 2) { t.stage = ({ 0: 0, 1: 0, 2: 1, 3: 2, 4: 3, 5: 4 })[t.stage] ?? 0; t.v = 2; }
  return t;
}
const publicView = t => ({ stage: t.stage, at: t.at, mom: t.mom, baby: t.baby, album: t.album || "",
  updates: (t.updates || []).map(u => ({ id: u.id, at: u.at, text: u.text, photo: !!u.photo })) });
const okAlbum = u => { try { const x = new URL(u); return x.protocol === "https:" && u.length <= 300; } catch { return false; } };
const save = cur => redis.set(KEY, JSON.stringify(cur));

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
      const ph = String((req.query && req.query.ph) || "");
      if (ph) {
        if (!PID.test(ph) || !(cur.updates || []).some(u => u.id === ph && u.photo)) return res.status(404).json({ error: "Not found" });
        const data = await redis.hget(PH, ph);
        return data ? res.status(200).json({ data }) : res.status(404).json({ error: "Not found" });
      }
      return res.status(200).json(publicView(cur));
    }
    if (req.method === "POST") {
      const denied = await checkPin(redis, req);
      if (denied) return res.status(denied.status).json({ error: denied.error, code: denied.code });
      const body = typeof req.body === "string" ? JSON.parse(req.body || "{}") : req.body || {};
      let cur = await load();
      if (body.action === "get") return res.status(200).json(cur && cur.on ? { on: true, token: cur.token, ...publicView(cur) } : { on: false });
      if (body.action === "off") { await redis.del(KEY, PH); return res.status(200).json({ on: false }); }
      if (body.action === "new") {
        await redis.del(PH);
        cur = { v: 2, on: true, updates: [], album: "", token: randomBytes(18).toString("base64url"), stage: 0, at: Date.now(), mom: clean(body.mom, 30) || "Mom", baby: clean(body.baby, 30) || "Baby" };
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
      if (!cur || !cur.on) return res.status(409).json({ error: "Tracker is off." });
      if (body.action === "post") {
        const text = clean(body.text, 400), photo = String(body.photo || "");
        if (photo && (!photo.startsWith("data:image/") || photo.length > MAX_PHOTO)) return res.status(400).json({ error: "Photo must be a small image." });
        if (!text && !photo) return res.status(400).json({ error: "Add a message or a photo." });
        const id = randomBytes(6).toString("hex");
        if (photo) await redis.hset(PH, { [id]: photo });
        cur.updates = [...(cur.updates || []), { id, at: Date.now(), text, photo: !!photo }];
        const drop = cur.updates.slice(0, Math.max(0, cur.updates.length - MAX_UPDATES));
        for (const u of drop) if (u.photo) await redis.hdel(PH, u.id);
        cur.updates = cur.updates.slice(-MAX_UPDATES); cur.at = Date.now();
        await save(cur);
        return res.status(200).json({ on: true, token: cur.token, ...publicView(cur) });
      }
      if (body.action === "delpost") {
        const id = String(body.id || "");
        const u = (cur.updates || []).find(x => x.id === id);
        if (u) { if (u.photo) await redis.hdel(PH, id); cur.updates = cur.updates.filter(x => x.id !== id); await save(cur); }
        return res.status(200).json({ on: true, token: cur.token, ...publicView(cur) });
      }
      if (body.action === "album") {
        const a = String(body.url || "").trim();
        if (a && !okAlbum(a)) return res.status(400).json({ error: "Album link must start with https://" });
        cur.album = a; await save(cur);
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
