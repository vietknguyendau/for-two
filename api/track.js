import { Redis } from "@upstash/redis";
import { randomBytes, timingSafeEqual, createHash } from "node:crypto";
import { checkPin } from "./_auth.js";
import webpush from "web-push";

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
const SUBS = "ft:tracksubs", VAPID = "ft:vapid", MAX_SUBS = 200;
const REACT = "ft:trackreact", EMOJI = ["💙", "❤️", "🙏", "🎉", "😍", "💪"], MAX_REACT = 5000;
const DEV = /^[a-z0-9]{8,40}$/, TARGET = /^(s[0-9]|[a-z0-9]{6,24})$/;
// Visit booking calendar: parents set visiting hours once; every slot in those hours is open unless blocked.
// A slot is identified by its start time (ms). Bookings live in their own hash, one field per slot,
// claimed with HSETNX so two people can't take the same time.
const VISITS = "ft:trackvisit", MAX_BLOCKS = 1000;
const devHash = d => createHash("sha256").update(String(d)).digest("hex").slice(0, 16);
const DEFAULT_CFG = { from: 600, to: 1080, mins: 60, days: 14, tz: "America/Chicago" };
function okTz(tz) { try { new Intl.DateTimeFormat("en-US", { timeZone: tz }); return true; } catch { return false; } }
function cfgOf(cur) { const c = { ...DEFAULT_CFG, ...(cur.vcfg || {}) }; if (!okTz(c.tz)) c.tz = DEFAULT_CFG.tz; return c; }
function localMinutes(ts, tz) {
  const p = Object.fromEntries(new Intl.DateTimeFormat("en-US", { timeZone: tz, hourCycle: "h23", hour: "2-digit", minute: "2-digit" }).formatToParts(ts).map(x => [x.type, x.value]));
  return (Number(p.hour) % 24) * 60 + Number(p.minute);
}
function validSlot(cfg, ts) {
  if (!Number.isInteger(ts) || ts % 60000) return false;
  const now = Date.now();
  if (ts <= now || ts > now + (cfg.days + 1) * 86400000) return false;
  const m = localMinutes(ts, cfg.tz);
  return m >= cfg.from && m + cfg.mins <= cfg.to && (m - cfg.from) % cfg.mins === 0;
}
async function bookings() {
  const all = (await redis.hgetall(VISITS)) || {}, out = {};
  for (const [slot, raw] of Object.entries(all)) { try { out[slot] = typeof raw === "string" ? JSON.parse(raw) : raw; } catch {} }
  return out;
}
function visitView(cur, b, forParents) {
  const now = Date.now(), cfg = cfgOf(cur);
  const blocked = (cur.vblocked || []).filter(t => t > now - 86400000);
  const future = Object.keys(b).map(Number).filter(t => t + cfg.mins * 60000 > now - (forParents ? 86400000 : 0));
  const v = { open: !!cur.visitOpen, cfg, blocked };
  if (forParents) v.bookings = Object.fromEntries(future.map(t => [t, { name: b[t].name, size: b[t].size, note: b[t].note, at: b[t].at }]));
  else v.taken = future;
  return v;
}
// Reactions live in their own hash, one field per (target, emoji, device), so family taps never overwrite the parents' posts.
// Anonymous: only counts are kept and shown.
async function reactions() {
  const all = (await redis.hgetall(REACT)) || {}, out = {};
  for (const f of Object.keys(all)) {
    const [target, emoji] = f.split("|"); if (!target || !EMOJI.includes(emoji)) continue;
    out[target] ||= {}; out[target][emoji] = (out[target][emoji] || 0) + 1;
  }
  return out;
}

// Alerts use standard Web Push (free, no third-party account). Keys are made once and kept in Redis.
async function vapid() {
  const raw = await redis.get(VAPID);
  if (raw) { try { return typeof raw === "string" ? JSON.parse(raw) : raw; } catch {} }
  const k = webpush.generateVAPIDKeys();
  await redis.set(VAPID, JSON.stringify(k));
  return k;
}
const okSub = s => s && typeof s.endpoint === "string" && /^https:\/\//.test(s.endpoint) && s.endpoint.length < 1000
  && s.keys && typeof s.keys.p256dh === "string" && typeof s.keys.auth === "string" && s.keys.p256dh.length < 200 && s.keys.auth.length < 100;
async function subCount() { const all = await redis.hgetall(SUBS); return all ? Object.keys(all).length : 0; }
// Lock screens can be seen by others, so the alert never says what happened.
async function notifyFamily(cur, req) {
  const all = (await redis.hgetall(SUBS)) || {};
  const ids = Object.keys(all); if (!ids.length) return;
  const keys = await vapid();
  const host = (req.headers && (req.headers["x-forwarded-host"] || req.headers.host)) || "for-two.app";
  const payload = JSON.stringify({ title: `${cur.baby} Tracker`, body: "New update. Tap to see.", url: `/track.html#t=${cur.token}` });
  const send = globalThis.__FT_PUSH__ || ((sub, data, opts) => webpush.sendNotification(sub, data, opts));
  const opts = { TTL: 6 * 3600, urgency: "high", vapidDetails: { subject: `https://${host}`, publicKey: keys.publicKey, privateKey: keys.privateKey } };
  const jobs = ids.map(async id => {
    let sub; try { sub = typeof all[id] === "string" ? JSON.parse(all[id]) : all[id]; } catch { return redis.hdel(SUBS, id); }
    try { await send(sub, payload, opts); }
    catch (e) { if (e && (e.statusCode === 404 || e.statusCode === 410)) await redis.hdel(SUBS, id); }
  });
  await Promise.race([Promise.allSettled(jobs), new Promise(r => setTimeout(r, 5000))]);
}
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
const okToken = (cur, t) => !!(cur && cur.on && typeof t === "string" && t.length >= 20 && timingSafeEqual(h(t), h(cur.token)));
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
      const q = req.query || {};
      if (q.manifest) {
        const cur = await load();
        if (!okToken(cur, String(q.manifest))) return res.status(404).json({ error: "Not found" });
        res.setHeader("Content-Type", "application/manifest+json");
        return res.status(200).send(JSON.stringify({ name: `${cur.baby} Tracker`, short_name: `${cur.baby}`, start_url: `/track.html#t=${cur.token}`, scope: "/track.html", display: "standalone",
          background_color: "#14112a", theme_color: "#14112a", icons: [{ src: "/icon-192.png", sizes: "192x192", type: "image/png" }, { src: "/icon-512.png", sizes: "512x512", type: "image/png" }] }));
      }
      const t = String(q.t || "");
      const cur = await load();
      if (q.vapid) { if (!okToken(cur, t)) return res.status(404).json({ error: "Not found" }); return res.status(200).json({ key: (await vapid()).publicKey }); }
      if (!cur || !cur.on || t.length < 20 || !timingSafeEqual(h(t), h(cur.token))) {
        return res.status(404).json({ error: "This tracker link isn’t active." });
      }
      const ph = String((req.query && req.query.ph) || "");
      if (ph) {
        if (!PID.test(ph) || !(cur.updates || []).some(u => u.id === ph && u.photo)) return res.status(404).json({ error: "Not found" });
        const data = await redis.hget(PH, ph);
        return data ? res.status(200).json({ data }) : res.status(404).json({ error: "Not found" });
      }
      return res.status(200).json({ ...publicView(cur), reactions: await reactions(), visits: visitView(cur, await bookings(), false) });
    }
    if (req.method === "POST") {
      const pre = typeof req.body === "string" ? JSON.parse(req.body || "{}") : req.body || {};
      if (pre.action === "book" || pre.action === "cancelbook") {
        const cur = await load();
        if (!okToken(cur, String(pre.t || ""))) return res.status(404).json({ error: "This tracker link isn’t active." });
        const cfg = cfgOf(cur), start = Number(pre.slot), dev = String(pre.device || ""), field = String(start);
        if (!DEV.test(dev) || !Number.isInteger(start)) return res.status(400).json({ error: "That time isn’t available." });
        if (pre.action === "cancelbook") {
          const b = (await bookings())[field];
          if (b && b.dev === devHash(dev)) await redis.hdel(VISITS, field);
          return res.status(200).json({ visits: visitView(cur, await bookings(), false) });
        }
        if (!cur.visitOpen) return res.status(409).json({ error: "Visit booking is closed right now." });
        if (!validSlot(cfg, start) || (cur.vblocked || []).includes(start)) return res.status(409).json({ error: "That time isn’t available. Please pick another.", visits: visitView(cur, await bookings(), false) });
        const name = clean(pre.name, 40), size = Math.round(Number(pre.size));
        if (!name) return res.status(400).json({ error: "Please add your name." });
        if (!(size >= 1 && size <= 6)) return res.status(400).json({ error: "How many people are coming (1–6)?" });
        if (pre.healthy !== true) return res.status(400).json({ error: "Please confirm the health ask." });
        const ip = (req.headers && (req.headers["x-forwarded-for"] || "").split(",")[0].trim()) || "x";
        const rk = `ft:visit:ip:${createHash("sha256").update(ip).digest("hex").slice(0, 16)}`;
        const n = await redis.incr(rk); if (n === 1) await redis.expire(rk, 3600);
        if (n > 20) return res.status(429).json({ error: "Too many tries. Please text Viet instead." });
        const ok = await redis.hsetnx(VISITS, field, JSON.stringify({ name, size, note: clean(pre.note, 200), dev: devHash(dev), at: Date.now() }));
        if (!ok) return res.status(409).json({ error: "Someone just booked that time. Please pick another.", visits: visitView(cur, await bookings(), false) });
        return res.status(200).json({ ok: true, visits: visitView(cur, await bookings(), false) });
      }
      if (pre.action === "react") {
        const cur = await load();
        if (!okToken(cur, String(pre.t || ""))) return res.status(404).json({ error: "This tracker link isn’t active." });
        const target = String(pre.target || ""), emoji = String(pre.emoji || ""), dev = String(pre.device || "");
        if (!TARGET.test(target) || !EMOJI.includes(emoji) || !DEV.test(dev)) return res.status(400).json({ error: "Bad reaction" });
        if (!target.startsWith("s") && !(cur.updates || []).some(u => u.id === target)) return res.status(404).json({ error: "Update not found" });
        const ip = (req.headers && (req.headers["x-forwarded-for"] || "").split(",")[0].trim()) || "x";
        const rk = `ft:react:ip:${createHash("sha256").update(ip).digest("hex").slice(0, 16)}`;
        const n = await redis.incr(rk); if (n === 1) await redis.expire(rk, 600);
        if (n > 200) return res.status(429).json({ error: "Slow down a little 💙" });
        const field = `${target}|${emoji}|${createHash("sha256").update(dev).digest("hex").slice(0, 16)}`;
        if (pre.on === false) await redis.hdel(REACT, field);
        else {
          const all = (await redis.hgetall(REACT)) || {};
          if (Object.keys(all).length >= MAX_REACT) return res.status(429).json({ error: "Too many reactions" });
          await redis.hset(REACT, { [field]: "1" });
        }
        return res.status(200).json({ reactions: await reactions() });
      }
      if (pre.action === "subscribe" || pre.action === "unsubscribe") {
        const cur = await load();
        if (!okToken(cur, String(pre.t || ""))) return res.status(404).json({ error: "This tracker link isn’t active." });
        if (pre.action === "unsubscribe") { if (typeof pre.endpoint === "string") await redis.hdel(SUBS, createHash("sha256").update(pre.endpoint).digest("hex").slice(0, 32)); return res.status(200).json({ ok: true }); }
        if (!okSub(pre.sub)) return res.status(400).json({ error: "Bad subscription" });
        if (await subCount() >= MAX_SUBS) return res.status(429).json({ error: "Too many devices" });
        const id = createHash("sha256").update(pre.sub.endpoint).digest("hex").slice(0, 32);
        await redis.hset(SUBS, { [id]: JSON.stringify({ endpoint: pre.sub.endpoint, keys: { p256dh: pre.sub.keys.p256dh, auth: pre.sub.keys.auth } }) });
        return res.status(200).json({ ok: true });
      }
      const denied = await checkPin(redis, req);
      if (denied) return res.status(denied.status).json({ error: denied.error, code: denied.code });
      const body = typeof req.body === "string" ? JSON.parse(req.body || "{}") : req.body || {};
      let cur = await load();
      if (body.action === "get") return res.status(200).json(cur && cur.on ? { on: true, token: cur.token, alerts: await subCount(), reactions: await reactions(), visits: visitView(cur, await bookings(), true), ...publicView(cur) } : { on: false });
      if (body.action === "off") { await redis.del(KEY, PH, SUBS, REACT, VISITS); return res.status(200).json({ on: false }); }
      if (body.action === "new") {
        await redis.del(PH, SUBS, REACT, VISITS);
        cur = { v: 2, on: true, updates: [], album: "", token: randomBytes(18).toString("base64url"), stage: 0, at: Date.now(), mom: clean(body.mom, 30) || "Mom", baby: clean(body.baby, 30) || "Baby" };
        await redis.set(KEY, JSON.stringify(cur));
        return res.status(200).json({ on: true, token: cur.token, ...publicView(cur) });
      }
      if (body.action === "stage") {
        if (!cur || !cur.on) return res.status(409).json({ error: "Tracker is off." });
        const s = Number(body.stage);
        if (!Number.isInteger(s) || s < 0 || s > MAX_STAGE) return res.status(400).json({ error: "Bad stage" });
        const moved = cur.stage !== s;
        cur.stage = s; cur.at = Date.now();
        await redis.set(KEY, JSON.stringify(cur));
        if (moved && !body.silent) await notifyFamily(cur, req);
        return res.status(200).json({ on: true, token: cur.token, ...publicView(cur) });
      }
      if (!cur || !cur.on) return res.status(409).json({ error: "Tracker is off." });
      if (body.action === "post") {
        const text = clean(body.text, 1000), photo = String(body.photo || "");
        if (photo && (!photo.startsWith("data:image/") || photo.length > MAX_PHOTO)) return res.status(400).json({ error: "Photo must be a small image." });
        if (!text && !photo) return res.status(400).json({ error: "Add a message or a photo." });
        const id = randomBytes(6).toString("hex");
        if (photo) await redis.hset(PH, { [id]: photo });
        cur.updates = [...(cur.updates || []), { id, at: Date.now(), text, photo: !!photo }];
        const drop = cur.updates.slice(0, Math.max(0, cur.updates.length - MAX_UPDATES));
        for (const u of drop) if (u.photo) await redis.hdel(PH, u.id);
        cur.updates = cur.updates.slice(-MAX_UPDATES); cur.at = Date.now();
        await save(cur);
        if (!body.silent) await notifyFamily(cur, req);
        return res.status(200).json({ on: true, token: cur.token, ...publicView(cur) });
      }
      if (body.action === "delpost") {
        const id = String(body.id || "");
        const u = (cur.updates || []).find(x => x.id === id);
        if (u) {
          if (u.photo) await redis.hdel(PH, id); cur.updates = cur.updates.filter(x => x.id !== id); await save(cur);
          const all = (await redis.hgetall(REACT)) || {};
          for (const f of Object.keys(all)) if (f.startsWith(id + "|")) await redis.hdel(REACT, f);
        }
        return res.status(200).json({ on: true, token: cur.token, ...publicView(cur) });
      }
      const vout = async () => res.status(200).json({ on: true, token: cur.token, visits: visitView(cur, await bookings(), true), ...publicView(cur) });
      if (body.action === "visitopen") { cur.visitOpen = !!body.open; await save(cur); return vout(); }
      if (body.action === "visitcfg") {
        const c = cfgOf(cur), from = Math.round(Number(body.from ?? c.from)), to = Math.round(Number(body.to ?? c.to)), mins = Math.round(Number(body.mins ?? c.mins)), days = Math.round(Number(body.days ?? c.days));
        const tz = typeof body.tz === "string" && okTz(body.tz) ? body.tz : c.tz;
        if (!(from >= 0 && to <= 1440 && to - from >= 15)) return res.status(400).json({ error: "Visiting hours need an end after the start." });
        if (![30, 45, 60, 90, 120].includes(mins)) return res.status(400).json({ error: "Pick a visit length." });
        if (!(days >= 1 && days <= 60)) return res.status(400).json({ error: "Pick how many days ahead." });
        cur.vcfg = { from, to, mins, days, tz }; await save(cur); return vout();
      }
      if (body.action === "block") {
        const list = (Array.isArray(body.starts) ? body.starts : [body.start]).map(Number).filter(Number.isInteger).slice(0, 200);
        const set = new Set((cur.vblocked || []).filter(t => t > Date.now() - 86400000));
        for (const t of list) { if (body.on === false) set.delete(t); else set.add(t); }
        cur.vblocked = [...set].sort((a, z) => a - z).slice(-MAX_BLOCKS); await save(cur); return vout();
      }
      if (body.action === "unbook") { await redis.hdel(VISITS, String(Number(body.slot))); return vout(); }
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
