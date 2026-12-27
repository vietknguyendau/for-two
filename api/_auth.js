// Shared PIN check for every API route. Files starting with "_" are not routes on Vercel.
import crypto from "node:crypto";

const hash = (s) => crypto.createHash("sha256").update(String(s)).digest();
export const MIN_PIN = 6;

// Vercel sets x-vercel-forwarded-for / x-real-ip itself; x-forwarded-for is a fallback.
export function clientIp(req) {
  const h = req.headers || {};
  return String(h["x-vercel-forwarded-for"] || h["x-real-ip"] || h["x-forwarded-for"] || "")
    .split(",")[0].trim() || "unknown";
}

// Returns null when the request may continue, otherwise {status, error} to send back.
// Limits: 20 wrong PINs per address per 15 minutes, and 200 wrong PINs per hour across all addresses.
export async function checkPin(redis, req) {
  const PIN = process.env.APP_PIN;
  if (!PIN) return { status: 500, code: "no_pin", error: "Add an APP_PIN environment variable in Vercel, then redeploy." };
  if (String(PIN).length < MIN_PIN) return { status: 500, code: "short_pin", error: `APP_PIN must be at least ${MIN_PIN} characters. Update it in Vercel, then redeploy.` };

  const ipKey = `ft:fail:${clientIp(req)}`, allKey = `ft:fail:all`;
  const [ipFails, allFails] = await Promise.all([redis.get(ipKey), redis.get(allKey)]);
  if (Number(ipFails || 0) >= 20) return { status: 429, code: "locked", error: "Too many wrong PIN attempts. Try again in 15 minutes." };
  if (Number(allFails || 0) >= 200) return { status: 429, code: "locked", error: "Sync is paused after many wrong PIN attempts. Try again in an hour." };

  const given = String((req.headers || {})["x-app-pin"] || "");
  if (crypto.timingSafeEqual(hash(given), hash(PIN))) return null;
  if (given) {
    await redis.incr(ipKey); await redis.expire(ipKey, 900);
    await redis.incr(allKey); await redis.expire(allKey, 3600);
  }
  return { status: 401, code: given ? "bad_pin" : "need_pin", error: given ? "That PIN didn’t match." : "PIN required." };
}
