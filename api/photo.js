import { Redis } from "@upstash/redis";
import crypto from "node:crypto";

// Diaper (and other) photos, stored apart from the day logs so syncing stays light.
// Each photo is a small JPEG data URL compressed on the phone (under ~250 KB).
const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
const redis = url && token ? new Redis({ url, token, automaticDeserialization: false }) : null;
const KEY = "ft:photos";
const ID = /^[a-z0-9-]{4,40}$/i;
const MAX = 350000;
const hash = (s) => crypto.createHash("sha256").update(String(s)).digest();

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (!redis) return res.status(500).json({ error: "Database not connected." });
  const PIN = process.env.APP_PIN;
  if (!PIN) return res.status(500).json({ error: "Add an APP_PIN environment variable in Vercel, then redeploy." });
  if (!crypto.timingSafeEqual(hash(String(req.headers["x-app-pin"] || "")), hash(PIN))) {
    return res.status(401).json({ error: "PIN required." });
  }
  try {
    const id = String((req.query && req.query.id) || "");
    if (req.method === "GET") {
      if (!ID.test(id)) return res.status(400).json({ error: "Bad id" });
      const data = await redis.hget(KEY, id);
      return data ? res.status(200).json({ id, data }) : res.status(404).json({ error: "Not found" });
    }
    if (req.method === "POST") {
      const body = typeof req.body === "string" ? JSON.parse(req.body || "{}") : req.body || {};
      const pid = String(body.id || ""), data = String(body.data || "");
      if (!ID.test(pid) || !data.startsWith("data:image/") || data.length > MAX) {
        return res.status(400).json({ error: "Photo must be a small image." });
      }
      await redis.hset(KEY, { [pid]: data });
      return res.status(200).json({ ok: true });
    }
    if (req.method === "DELETE") {
      if (!ID.test(id)) return res.status(400).json({ error: "Bad id" });
      await redis.hdel(KEY, id);
      return res.status(200).json({ ok: true });
    }
    res.setHeader("Allow", "GET, POST, DELETE");
    return res.status(405).json({ error: "Method not allowed" });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Server error." });
  }
}
