import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {download,transcribe,moods,imageMessage,enrich} from "../docs/api/_matsuru-media.js";
import {encodeVoice} from "../docs/api/_matsuru-voice.js";
import voice from "../docs/api/matsuru-voice.js";
import {memoryCommand,updateFacts,replySchema} from "../docs/api/_matsuru-memory.js";
import {processEvents} from "../docs/api/matsuru-chat.js";
import {randomUUID} from "node:crypto";
Object.assign(process.env,{MATSURU_OPENAI_API_KEY:randomUUID(),MATSURU_LINE_CHANNEL_SECRET:randomUUID(),
  MATSURU_REDIS_REST_URL:"https://test.invalid", MATSURU_REDIS_REST_TOKEN:randomUUID()});
const sample="初めてのライブで手を振ってもらった";
const today="2026-12-14";
const updates=[{kind:"moment",subject:"",value:sample,quote:sample,date:"",replaces:0}];
assert.equal(memoryCommand("思い出を忘れて"),"moments");
assert.equal(updateFacts([],{updates},sample,today)[0].recorded,today);
for(const bad of ["別の話",sample+" 住所",sample+" 座席1列"])assert.deepEqual(updateFacts([],{updates},bad,today),[]);
assert.deepEqual(replySchema.properties.reaction.enum.slice(1),moods);
for(const mood of moods){
  const url=new URL(imageMessage(mood).originalContentUrl);
  const bytes=readFileSync(new URL("../docs"+url.pathname,import.meta.url));
  assert.ok(bytes.length<1000000 && bytes.readUInt16BE()===0xffd8);
}
assert.equal(imageMessage("../bad"),null);
const {mp3,duration}=encodeVoice(Buffer.alloc(48000),true);
assert.equal(duration,1450);
assert.ok(mp3.length>8000);
const image={type:"image",id:"1111"};
let called=0, reply, saved;
global.fetch=async(url,opts)=>{
  if(url===process.env.MATSURU_REDIS_REST_URL){
    const [op,arg,...tail]=JSON.parse(opts.body);
    if(op==="GET")return Response.json({result:mp3.toString("base64")});
    if(op==="SET")return Response.json({result:"OK"});
    if(arg.includes("LRANGE"))return Response.json({result:[[],""]});
    if(arg.includes("LTRIM"))saved=tail;
    return Response.json({result:1});
  }
  if(url.endsWith("/v3/token"))return Response.json({access_token:"stub",expires_in:800});
  if(url.endsWith("/message/reply")){reply=JSON.parse(opts.body).messages;return Response.json({});}
  if(url.endsWith("/1111/content")){
    if(!called++)return new Response(null,{status:202});
    return new Response(Buffer.from([255,216,255,217]));
  }
  if(url.endsWith("/audio/transcriptions")){
    assert.equal(opts.body.get("model"),"gpt-transcribe");
    assert.ok(opts.body.getAll("keywords[]").includes("ミオ"));
    return Response.json({text:sample});
  }
  if(url.endsWith("/responses")){
    assert.ok(JSON.parse(opts.body).input.at(-1).content.some(p=>p.type==="input_image"));
    const text=JSON.stringify({reply:"すごい！",reaction:"love",updates,remove:[1]});
    return Response.json({status:"completed",output:[{type:"message",role:"assistant",status:"completed",content:[{type:"output_text",text}]}]});
  }
  throw Error("unexpected endpoint");
};
await assert.rejects(download({...image,contentProvider:{type:"external"}},"stub"));
assert.equal(await transcribe(mp3,[{kind:"oshi",subject:"ミオ"}]),sample);
const event=message=>({type:"message",webhookEventId:randomUUID(),source:{type:"user",userId:"test"},replyToken:"mock",message});
await processEvents([event(image)]);
assert.deepEqual(reply.map(m=>m.type),["text","image"]);
assert.equal(called,2);
assert.ok(saved && !JSON.stringify(saved).includes("base64") && !JSON.stringify(saved).includes(sample));
await processEvents([event({type:"audio",duration:60001})]);
assert.match(reply[0].text,/1分/);
const silent=await enrich({reply:"おめでとう",reaction:"win"},"文字だけで",{state:{}},Date.now(),today);
assert.equal(silent.length,1);
const res={setHeader(){},status(c){this.code=c;return this},end(b){this.bytes=b}};
await voice({method:"GET",query:{id:"invalid"}},res);
assert.equal(res.code,404);
await voice({method:"GET",query:{id:"a".repeat(48)}},res);
assert.equal(res.code,200);
assert.deepEqual(res.bytes,mp3);
console.log("PASS media download, photo reply, nine assets, MP3, transcription, memory privacy, limits, quiet mode");
