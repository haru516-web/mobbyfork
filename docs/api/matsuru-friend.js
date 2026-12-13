import { createHash, randomBytes } from "node:crypto";

const hash = value => createHash("sha256").update(value).digest("hex");
const random = () => randomBytes(16).toString("hex");
const valid = value => typeof value === "string" && /^[a-f0-9]{32}$/.test(value);
const channel = "2013158623";

async function redis(...command) {
  const url = process.env.MATSURU_REDIS_REST_URL;
  const token = process.env.MATSURU_REDIS_REST_TOKEN;
  if (!url?.startsWith("https://") || !token) throw Error();
  const r = await fetch(url, {
    method: "POST", redirect: "error", signal: AbortSignal.timeout(5000),
    headers: { Authorization: "Bearer " + token, "Content-Type": "application/json" },
    body: JSON.stringify(command)
  });
  if (!r.ok) throw Error();
  const data = await r.json();
  if (data.error || !("result" in data)) throw Error();
  return data.result;
}

async function friendship(accessToken) {
  if (!accessToken || typeof accessToken !== "string" || accessToken.length > 4096) return 401;
  const verify = await fetch("https://api.line.me/oauth2/v2.1/verify?access_token=" +
    encodeURIComponent(accessToken), { signal: AbortSignal.timeout(6000), redirect: "error" });
  if (!verify.ok) return [400,401].includes(verify.status) ? 401 : 503;
  const info = await verify.json();
  if (info.client_id !== channel || !(info.expires_in > 0)) return 401;
  const status = await fetch("https://api.line.me/friendship/v1/status", {
    headers: { Authorization: "Bearer " + accessToken },
    signal: AbortSignal.timeout(6000), redirect: "error"
  });
  if (!status.ok) return status.status === 401 ? 401 : 503;
  const { friendFlag } = await status.json();
  return friendFlag === true ? 200 : friendFlag === false ? 403 : 503;
}

// Keep the original owner on verification. Repeated LINE callbacks never extend TTL.
const confirm = `
local v = redis.call('GET',KEYS[1])
if not v then return 0 end
if string.sub(v,1,2)=='p:' then
  redis.call('SET',KEYS[1],'v:'..string.sub(v,3),'EX',300)
end
return 1`;
const redeem = `
local v = redis.call('GET',KEYS[1])
if v=='p:'..ARGV[1] then return 0 end
if v~='v:'..ARGV[1] then return -1 end
redis.call('DEL',KEYS[1])
return 1`;
const limit = `
local count = redis.call('INCR',KEYS[1])
if count==1 then redis.call('EXPIRE',KEYS[1],60) end
return count`;

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "private, no-store");
  const reply = (code, data = {}) => res.status(code).json({ ok: code === 200, ...data });
  if (req.method !== "POST") return reply(405);
  const h = req.headers;
  if (!/^application\/json\b/i.test(h["content-type"]) || h.origin !== "https://" + h.host) return reply(400);
  const { action, s, accessToken } = req.body || {};
  const preview = process.env.VERCEL_ENV !== "production";
  const liffId = process.env.MATSURU_LIFF_ID;
  // #76 uses the original LIFF endpoint. Never downgrade on Redis/LINE errors.
  if (!liffId || !process.env.MATSURU_REDIS_REST_URL || !process.env.MATSURU_REDIS_REST_TOKEN) {
    if (!preview && (action === "config" || action === "start")) {
      return reply(200, { mode: "line", liffId: "2013158623-aJnEEXHN" });
    }
    return reply(503);
  }
  if (!/^2013158623-[a-zA-Z0-9]+$/.test(liffId) ||
      (preview && liffId === "2013158623-aJnEEXHN") ||
      (!preview && liffId === "2013158623-oPcQAlB4")) return reply(503);
  if (action === "config") return reply(200, { liffId });
  if (!["start","confirm","redeem"].includes(action)) return reply(400);
  const ns = "stan:" + hash(h.host) + ":";
  const key = id => ns + hash(id);
  const cookie = id => "__Host-stan-" + id;
  try {
    const ip = h["x-vercel-forwarded-for"] || req.socket?.remoteAddress || "local";
    const count = await redis("EVAL", limit, 1, ns + action + ":" + hash(ip));
    if (count > (action === "redeem" ? 300 : 60)) return reply(429);
    if (action === "start") {
      const id = random(), secret = random();
      if (await redis("SET", key(id), "p:" + hash(secret), "EX", 900, "NX") !== "OK") return reply(503);
      res.setHeader("Set-Cookie", cookie(id) + "=" + secret + "; Path=/; Max-Age=1200; Secure; HttpOnly; SameSite=Lax");
      return reply(200, { s: id, liffId });
    }
    if (!valid(s)) return reply(400);
    if (action === "confirm") {
      if (!await redis("EXISTS", key(s))) return reply(410);
      const code = await friendship(accessToken);
      if (code !== 200) return reply(code);
      return reply(await redis("EVAL", confirm, 1, key(s)) === 1 ? 200 : 410);
    }
    const secret = req.cookies?.[cookie(s)];
    if (!valid(secret)) return reply(410);
    const result = await redis("EVAL", redeem, 1, key(s), hash(secret));
    if (result === -1) return reply(410);
    if (result === 1) res.setHeader("Set-Cookie", cookie(s) + "=; Path=/; Max-Age=0; Secure; HttpOnly; SameSite=Lax");
    return reply(200, { friend: result === 1, preview });
  } catch {
    // Exception messages can contain URLs or credentials.
    return reply(503);
  }
}
