import { redis } from "./_matsuru-redis.js";

// LINE fetches the short-lived synthesized reply over HTTPS. No uploaded media here.
export default async function handler(req,res) {
  res.setHeader("Cache-Control","private, no-store");
  if (!["GET","HEAD"].includes(req.method)) return res.status(405).end();
  const id=req.query?.id;
  if (typeof id !== "string" || !/^[a-f0-9]{48}$/.test(id)) return res.status(404).end();
  const data=await redis("GET","matsuru:voice:"+id).catch(()=>null);
  if (!data) return res.status(404).end();
  const bytes=Buffer.from(data,"base64");
  res.setHeader("Content-Type","audio/mpeg");
  res.setHeader("Content-Length",bytes.length);
  res.status(200).end(req.method==="HEAD" ? undefined : bytes);
}
