// node tools/test-matsuru-chat.mjs — no LINE messages, real credentials, or network needed.
import assert from "node:assert/strict";
import { randomUUID, createHmac } from "node:crypto";
import handler, { processEvents } from "../docs/api/matsuru-chat.js";

const secret = randomUUID(), gemini = randomUUID(), token = randomUUID();
Object.assign(process.env, {
  MATSURU_LINE_CHANNEL_SECRET: secret,
  MATSURU_REDIS_REST_URL: "https://redis.invalid",
  MATSURU_REDIS_REST_TOKEN: randomUUID(),
  GEMINI_API_KEY: gemini, AI_MODEL: "test-model", LINE_CHANNEL_SECRET: randomUUID(),
  LINE_CHANNEL_ACCESS_TOKEN: randomUUID()
});
const rows = new Map(), sent = [], requests = [];
let validated = false, limited = false;
global.fetch = async (url, opts) => {
  if (url === process.env.MATSURU_REDIS_REST_URL) {
    const [op, key, ...args] = JSON.parse(opts.body);
    const value = rows.get(key);
    let result = 1;
    if (op === "SET") {
      assert.deepEqual(args, ["1", "NX", "EX", 86400]);
      result = rows.has(key) ? null : "OK";
      rows.set(key, true);
    } else if (op === "LRANGE") result = value || [];
    else if (op === "DEL") rows.delete(key);
    else if (op === "EVAL" && args[0] === 2) result = limited ? 0 : 1;
    else if (op === "EVAL") {
      assert.match(key, /LTRIM/);
      rows.set(args[1], [...(rows.get(args[1]) || []), ...args.slice(2)].slice(-12));
    } else assert.equal(op, "PING");
    return Response.json({result});
  }
  if (url === "https://api.line.me/oauth2/v3/token") {
    assert.equal(opts.body.get("client_id"), "2013158594");
    assert.ok(opts.body.get("client_secret") === secret);
    return Response.json({access_token:token,expires_in:900});
  }
  if (url === "https://generativelanguage.googleapis.com/v1beta/models/test-model:generateContent") {
    assert.ok(opts.headers["x-goog-api-key"] === gemini);
    const body = JSON.parse(opts.body);
    assert.match(body.system_instruction.parts[0].text, /マツルモビー/);
    requests.push(body.contents);
    return Response.json({candidates:[{content:{parts:[{text:"初当選おめでとう！"}]}}]});
  }
  assert.ok(opts.headers.Authorization === "Bearer " + token);
  if (url.endsWith("/bot/info")) return Response.json({basicId:"@373otocc"});
  if (url.endsWith("/message/validate/reply")) validated = true;
  else {
    assert.equal(url, "https://api.line.me/v2/bot/message/reply");
    sent.push(JSON.parse(opts.body).messages[0].text);
  }
  return Response.json({});
};
const event = (id, text) => ({
  type:"message", source:{type:"user",userId:id}, webhookEventId:randomUUID(),
  replyToken:randomUUID(), message:{type:"text",text}
});
const a = randomUUID(), b = randomUUID(), first = event(a,"ライブ当たった！");
const res = {setHeader(){},status(code){this.code=code;return this},end(){},json(){}};
const raw = Buffer.from(JSON.stringify({events:[first]}));
const signature = createHmac("sha256",process.env.LINE_CHANNEL_SECRET).update(raw).digest("base64");
await handler({method:"POST",body:raw,headers:{"x-line-signature":signature}},res);
assert.equal(res.code,401);
await processEvents([]);
assert.ok(validated && !sent.length);
await processEvents([{...event(a),type:"follow"},first,first,event(a,"初めて"),event(b,"こんにちは")]);
assert.equal(sent.length,4);
assert.match(sent[0], /マツルモビー.*AI/);
assert.match(sent[0], /Safari/);
assert.deepEqual(requests.map(x=>x.length),[1,1,3,1]);
assert.ok([...rows.keys()].every(k=>k.startsWith("matsuru:chat:") && !k.includes(a) && !k.includes(b)));
await processEvents([event(a,"会話を忘れて"),event(a,"やっほー"),event(b,"消えたい")]);
assert.equal(requests.at(-1).length,1);
assert.match(sent.at(-1),/119/);
limited = true;
await processEvents([event(b,"もう一回"),{...event(a,"テスト"),source:{type:"group",userId:a}}]);
assert.equal(requests.length,5);
assert.match(sent.at(-1),/明日/);
assert.equal(sent.length,8);
console.log("PASS Matsuru: separate signature and token, verification, greeting, Gemini, isolation, deduplication, reset, safety, limits");
