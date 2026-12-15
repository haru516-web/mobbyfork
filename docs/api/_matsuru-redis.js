export async function redis(...command) {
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
