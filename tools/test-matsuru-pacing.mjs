import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { setTimeout as pause } from "node:timers/promises";
import { enqueue, quietEnd, waitTime } from "../docs/api/_matsuru-pacing.js";
import { processEvents } from "../docs/api/matsuru-chat.js";
import { redis } from "../docs/api/_matsuru-redis.js";

assert.ok(waitTime("ライブに行ったよ")>=5000);
assert.ok(waitTime("あのね")>=9000);
assert.ok(quietEnd("うん！",[]));
assert.ok(quietEnd("了解👍",[]));
assert.ok(quietEnd("おやすみ、返信不要！",[]));
assert.ok(!quietEnd("うん！",[{role:"assistant",text:"話してみる？"}]));
assert.ok(!quietEnd("えっ？",[]));
assert.ok(!quietEnd("今日ね\n好きな人に会えた！",[]));
console.log("PASS pacing and conversational endings");

if(process.argv.includes("--redis")){
  assert.equal(process.env.VERCEL_ENV,"preview");
  const prefix="pace-test:"+randomUUID()+":";
  const original=global.fetch, keys=new Set(),calls=[],sent=[];
  process.env.MATSURU_LINE_CHANNEL_SECRET=randomUUID();
  process.env.MATSURU_OPENAI_API_KEY=randomUUID();
  global.fetch=async(url,opts)=>{
    if(url===process.env.MATSURU_REDIS_REST_URL){
      const args=JSON.parse(opts.body);
      const idx=args[0]==="EVAL"?Array.from({length:args[2]},(_,i)=>3+i):[1];
      for(const i of idx){args[i]=prefix+args[i];keys.add(args[i]);}
      return original(url,{...opts,body:JSON.stringify(args)});
    }
    if(url.endsWith("/token"))return Response.json({access_token:"stub",expires_in:3600});
    if(url.endsWith("/message/reply")){sent.push(JSON.parse(opts.body));return Response.json({});}
    if(!url.endsWith("/responses"))throw Error("unexpected provider");
    calls.push(JSON.parse(opts.body).input.at(-1).content.at(-1).text);
    const text=JSON.stringify({reply:"いいね！",reaction:"none",updates:[],remove:[]});
    return Response.json({status:"completed",output:[{role:"assistant",type:"message",status:"completed",content:[{type:"output_text",text}]}]});
  };
  const event=(userId,text)=>({source:{type:"user",userId},type:"message",timestamp:Date.now(),
    message:{id:randomUUID(),type:"text",text},replyToken:randomUUID(),webhookEventId:randomUUID()});
  try{
    const first=await enqueue("check","1",{type:"text",text:"今"},1);
    assert.ok(await first.read(0));
    const next=await enqueue("check","2",{type:"text",text:"帰った"},2);
    assert.equal(await first.finish(),0);
    assert.equal((await next.read(0)).caption,"今\n帰った");
    assert.equal(await next.finish(),1);
    await enqueue("mix","1",{type:"image",id:"1"},1);
    await enqueue("mix","2",{type:"audio",id:"2"},2);
    const mixed=await enqueue("mix","3",{type:"text",text:"これだよ"},3);
    const result=await mixed.read(0);
    assert.equal(result.photo.id,"1");
    assert.equal(result.audio.id,"2");
    assert.equal(result.caption,"これだよ");
    await mixed.finish();
    const initial=processEvents([event("A","あのね"),event("B","了解！")],true);
    await pause(1400);
    const last=event("A","初ライブだった！");
    await Promise.all([initial,processEvents([event("A","昨日"),last,last],true)]);
    assert.deepEqual(calls,["あのね\n昨日\n初ライブだった！"]);
    assert.deepEqual(sent.map(x=>x.replyToken),[last.replyToken]);
    console.log("PASS real Redis: latest-only claim, overlapping LINE batches, isolated silence and duplicate delivery");
  }finally{
    global.fetch=original;
    if(keys.size && [...keys].every(k=>k.startsWith(prefix)))await redis("DEL",...keys);
  }
}
