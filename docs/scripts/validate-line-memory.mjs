// Signed webhook integration test. No network requests or production credentials.
import assert from "node:assert/strict";
import { createHmac, createHash } from "node:crypto";
import { setTimeout as sleep } from "node:timers/promises";
import webhook from "../api/line-ai/webhook.js";
import { loadConversation,loadUser,saveUser } from "../api/line-ai/_storage.js";
import { prefix,mergeFacts,readFacts } from "../api/line-ai/_memory.js";
import { waitTime,quietEnd } from "../api/_matsuru-pacing.js";

Object.assign(process.env,{LINE_CHANNEL_SECRET:"local",MOBBY_LINE_AI_SECRET:"unit",LINE_CHANNEL_ACCESS_TOKEN:"mock",
  MATSURU_REDIS_REST_URL:"https://redis.test",MATSURU_REDIS_REST_TOKEN:"mock",
  AI_PROVIDER:"gemini",GEMINI_API_KEY:"test",AI_MODEL:"unchanged-model",BLOB_READ_WRITE_TOKEN:""});
const store=new Map(),sent=[],calls=[],errors=[];
let outage=false;
const json=value=>Response.json(value);
globalThis.fetch=async (url,options={})=>{
  const body=JSON.parse(options.body || "{}");
  if (url==="https://redis.test") {
    if(outage) throw Error("offline");
    const [op,id,value,...args]=body;
    const key=op==="EVAL"?args[0]:id;
    if (!key.startsWith("mobby:line-ai:v1:")) errors.push("namespace");
    let result=null;
    if(op==="GET") result=store.get(id)??null;
    if(op==="DEL") result=Number(store.delete(id));
    if(op==="SET" && !(args.includes("NX")&&store.has(id))) {
      store.set(id,value);result="OK";
    }
    if(op==="EVAL"){
      const rows=store.get(key)||[];
      if(id.includes("RPUSH")){store.set(key,[...rows,args[1]]);result=1;}
      else if(rows.length && JSON.parse(rows.at(-1)).owner===args[1]){
        result=args[2]==="read"?rows:1;
        if(args[2]==="finish")store.delete(key);
      }else result=0;
    }
    return json({result});
  }
  if(String(url).includes("generativelanguage.googleapis.com")){
    calls.push(body);
    if(!url.includes("unchanged-model"))errors.push("model");
    const text=body.generationConfig.responseSchema ?
      JSON.stringify({reply:"いいね！",facts:[{kind:"name",value:"ゆい"},{kind:"plan",value:"来週テスト"}]}) : "了解だよ！";
    return json({candidates:[{content:{parts:[{text}]}}]});
  }
  if(String(url).endsWith("/message/reply"))sent.push(body.messages[0].text);
  else if(!String(url).startsWith("https://api.line.me/"))errors.push("unexpected");
  return json({});
};
const key=createHash("sha256").update("person:unit").digest("hex");
let seq=0;
const event=(text,type="message")=>{
  const id=String(++seq);
  return {type,source:{type:"user",userId:"person"},timestamp:Date.now(),webhookEventId:id,
    replyToken:"test"+id,message:{type:"text",text,id}};
};
async function send(...events){
  const body=Buffer.from(JSON.stringify({events}));
  const signature=createHmac("sha256","local").update(body).digest("base64");
  const res={status(s){this.code=s;return this},json(){}};
  await webhook({method:"POST",body,headers:{"x-line-signature":signature}},res);
  assert.equal(res.code,200);
}
const follow=event("","follow");
await send(follow,follow);
assert.equal(sent.length,1);
assert.match(sent[0],/なんて呼んだら/);
const profile=await loadUser(key);
await saveUser(key,{...profile,diagnosisSentinel:"preserved"});
const batch=["ゆいって呼んで","学校で","来週テスト","緊張する","どうしよう？"].map(t=>event(t));
await send(...batch);
assert.equal(sent.length,1);
await sleep(7300);
assert.equal(calls.length,1);
assert.equal(sent.length,2);
assert.equal(calls[0].contents.at(-1).parts.at(-1).text,batch.map(e=>e.message.text).join("\n"));
await send(batch[0],event("覚えてること"));
assert.match(sent.at(-1),/ゆい/);
await send(event("予定を忘れて"),event("覚えてること"));
assert(!sent.at(-1).includes("テスト"));
assert.match(sent.at(-1),/ゆい/);
await send(event("私の診断結果は？"));
assert(JSON.stringify(calls.at(-1)).includes("ゆい"));
await send(event("記憶オフ"),event("診断結果は？"));
assert.equal((await loadConversation(key)).messages.length,0);
assert(!JSON.stringify(calls.at(-1)).includes("ゆい"));
assert(store.has(prefix(key)+":recent"));
await send(event("記憶オン"),event("全部忘れて"));
assert.equal((await loadUser(key)).diagnosisSentinel,"preserved");
assert.deepEqual(await readFacts(key),[]);
assert(!store.has(prefix(key)+":recent"));
assert.equal(mergeFacts([],[{kind:"name",value:"ゆい"}],"ゆい",true)[0].value,"ゆい");
store.set(prefix(key)+":facts",JSON.stringify([{kind:"daily",value:"期限切れ",until:Date.now()-1}]));
assert.deepEqual(await readFacts(key),[]);
await send(event("カレー好き"),event("全部忘れて"));
const count=sent.length;
await sleep(7100);
assert.equal(sent.length,count);
assert.deepEqual(await readFacts(key),[]);
await send({...event(""),message:{type:"sticker"}});
assert.equal(sent.length,count);
outage=true;
await send(event("こんにちは"));
assert.equal(sent.at(-1),"了解だよ！");
assert(quietEnd("ありがとう",[]));
assert(!quietEnd("はい",[{role:"assistant",text:"大丈夫？"}]));
assert(waitTime("あのね")>=9000 && waitTime("こんにちは")<=7000);
assert.deepEqual(mergeFacts([],[{kind:"daily",value:"住所"}],"住所"),[]);
assert.deepEqual(errors,[]);
console.log("PASS signed follow, 5-message batch, Gemini, memory, opt-out, deletion, Redis fallback");
