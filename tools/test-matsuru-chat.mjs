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
    let result = 1;
    if (op === "SET") {
      assert.deepEqual(args, ["1","NX","EX",86400]);
      result = rows.has(key) ? null : "OK";
      rows.set(key,true);
    } else if (op === "DEL") {
      for (const k of [key,...args]) rows.delete(k);
    } else if (op === "EVAL" && key.includes("INCR")) result = limited ? 0 : 1;
    else if (op === "EVAL" && key.includes("LRANGE")) {
      result = [rows.get(args[1]) || [],rows.get(args[2]) || ""];
    } else if (op === "EVAL") {
      const [,chat,profile,raw,next,seconds,action,user,assistant] = args;
      assert.match(key,/LTRIM/);
      assert.ok([0,180,180*86400].includes(seconds));
      if ((rows.get(profile)||"") !== raw) result = 0;
      else {
        rows.set(profile,next);
        if (action === "clear") rows.delete(chat);
        else rows.set(chat,[...(rows.get(chat)||[]),user,assistant].slice(-12));
      }
    } else assert.equal(op,"PING");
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
    const persona = body.system_instruction.parts[0].text;
    assert.match(persona, /マツルモビー/);
    assert.match(persona, /人間が大好き.*もっと人間のことを知りたい/);
    assert.match(persona, /「マツル」と呼ぶ.*推し活の最上位の行為/);
    assert.match(persona, /自然な流れ.*自分からどちらも持ち出さない/);
    assert.match(persona,/片目のカメラ.*鈴.*ペンライト/);
    assert.match(persona,/一日だけ人間.*単推し/);
    assert.match(persona,/話題が変われば引っ張らない/);
    assert.equal(body.generationConfig.responseMimeType, "application/json");
    assert.ok(body.generationConfig.responseSchema.properties.updates);
    requests.push(body.contents);
    const parts = body.contents.at(-1).parts;
    const input = parts.at(-1).text;
    const ref = parts[0].text;
    const date = input.match(/20\d\d-\d\d-\d\d/)?.[0];
    const learned = ref.includes("ソラネ") && ref.includes("水色");
    const reply = input.includes("何を推して") ? "人間が大好き！もっと知りたいな。" :
      input.includes("どういう意味") ? "マツルはわたしにとって最上位の推し活だよ。" :
      input.includes("片目") ? "幸せな表情を残したいからだよ" :
      input.includes("覚えてる") && learned ? "ソラネ、水色、" + ref.match(/"date":"([^"]+)"/)?.[1] :
      "初当選おめでとう！";
    const updates = input.includes("私の推しはソラネ") ? [
      {kind:"oshi",subject:"ソラネ",value:"",quote:"ソラネ"},
      {kind:"color",subject:"ソラネ",value:"水色",quote:"メンカラは水色"},
      {kind:"live",subject:"ソラネ",value:"ライブ",date,quote:date}
    ] : [];
    const text = JSON.stringify({reply,updates,remove:[]});
    return Response.json({candidates:[{content:{parts:[{text}]}}]});
  }
  assert.ok(opts.headers.Authorization === "Bearer " + token);
  if (url.endsWith("/bot/info")) return Response.json({basicId:"@373otocc"});
  if (url.endsWith("/message/validate/reply")) {
    const { messages, replyToken } = JSON.parse(opts.body);
    assert.equal(replyToken, undefined);
    assert.equal(messages.length, 5);
    assert.match(messages[3].text,/ソラネ、水色、20\d\d-/);
    assert.match(messages[4].text,/幸せ/);
    assert.match(messages[0].text, /人間/);
    assert.match(messages[1].text, /マツル/);
    assert.doesNotMatch(messages[2].text, /人間|マツル|最上位/);
    validated = true;
  }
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
assert.deepEqual(requests.map(x=>x.length), [1,1,1,1,5,1]);
requests.length = 0;
await processEvents([{...event(a),type:"follow"},first,first,event(a,"初めて"),event(b,"こんにちは")]);
assert.equal(sent.length,4);
assert.match(sent[0], /マツルモビー.*AI/);
assert.match(sent[0], /Safari/);
assert.doesNotMatch(sent[0], /人間|マツル(?!モビー)|最上位/);
assert.deepEqual(requests.map(x=>x.length),[1,3,1]);
assert.ok([...rows.keys()].every(k=>k.startsWith("matsuru:chat:") && !k.includes(a) && !k.includes(b)));
await processEvents([event(a,"会話を忘れて"),event(a,"やっほー"),event(b,"消えたい")]);
assert.equal(requests.at(-1).length,1);
assert.match(sent.at(-1),/119/);
limited = true;
await processEvents([event(b,"もう一回"),{...event(a,"テスト"),source:{type:"group",userId:a}}]);
assert.equal(requests.length,4);
assert.match(sent.at(-1),/明日/);
assert.equal(sent.length,8);
limited = false;
await processEvents([event(a,"私の推しはソラネ。メンカラは水色で、2030-03-01のライブに行くよ。")]);
for (const key of rows.keys()) if (Array.isArray(rows.get(key))) rows.delete(key);
await processEvents([event(b,"覚えてること"),event(a,"覚えてること")]);
assert.doesNotMatch(sent.at(-2),/ソラネ/);
assert.match(sent.at(-1),/ソラネ.*\n.*水色.*\n.*2030-03-01/);
await processEvents([event(a,"予定を忘れて"),event(a,"覚えてること")]);
assert.match(sent.at(-1),/ソラネ/);
assert.doesNotMatch(sent.at(-1),/2030-03-01/);
await processEvents([event(a,"記憶オフ"),event(a,"私の推しはソラネ。メンカラは水色だよ"),event(a,"覚えてること")]);
assert.match(sent.at(-1),/オフ/);
await processEvents([event(a,"記憶オン"),event(a,"覚えてること")]);
assert.doesNotMatch(sent.at(-1),/ソラネ/);
console.log("PASS Matsuru: separate signature and token, verification, greeting, Gemini, isolation, deduplication, reset, safety, limits");
