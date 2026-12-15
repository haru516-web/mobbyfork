import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { redis } from "../docs/api/_matsuru-redis.js";
import { todayKey } from "../docs/api/line-ai/_rate-limit.js";
import { updateFacts, memoryContext, readMemory, storeTurn, clearMemory, memoryCommand } from "../docs/api/_matsuru-memory.js";

const today = "2026-12-31";
const turn = (updates, remove=[]) => ({reply:"お話を聞かせてくれてありがとう！",updates,remove});
const fact = (kind, subject, value, quote) => ({kind,subject,value,quote});
const act = (facts,input,edits) => updateFacts(facts,edits,input,today);
assert.equal(todayKey(new Date("2026-12-31T15:00:00Z")),"2027-01-01");
const text = "推しはソラネ、メンカラは水色！歌番組で好きになった。笑顔が好き。1/5にライブ、明日は別の公演の当落。私たちはペンライトを星の棒って呼んでる";
const edits = turn([
  fact("oshi","ソラネ","","ソラネ"),
  fact("color","ソラネ","水色","水色"),
  fact("origin","ソラネ","歌番組","歌番組で好きになった"),
  fact("favorite","ソラネ","笑顔","笑顔が好き"),
  fact("live","ソラネ","ライブ","1/5にライブ"),
  fact("lottery","ソラネ","別の公演","明日は別の公演の当落"),
  fact("term","星の棒","ペンライト","ペンライトを星の棒")
]);
const facts = act([],text,edits);
assert.equal(facts.length,7);
assert.equal(facts[4].date,"2027-01-05");
assert.equal(facts[5].date,"2027-01-01");
const changed = act(facts,"水色じゃなくて青。ライブは1/5から1/7に変更。",turn([
  fact("color","ソラネ","青","青"),
  {...fact("live","ソラネ","ライブ","1/5から1/7に変更"),replaces:5}
]));
assert.equal(changed.length,7);
assert.equal(changed.find(f=>f.kind==="color").value,"青");
assert.equal(changed.find(f=>f.kind==="live").date,"2027-01-07");
assert.equal(act(facts,"落選したよ",turn([], [6])).length,6);
assert.equal(act(facts,"こんにちは",turn([], [1])).length,7);
assert.equal(act([],"推しはソラネ",turn([fact("oshi","別の人","","推しはソラネ")])).length,0);
assert.equal(act([],"予約番号は1234567890",turn([fact("favorite","推し","1234567890","予約番号")])).length,0);
assert.equal(act([],"1月7日",turn([fact("live","推し","公演","2月1日")])).length,0);
assert.equal(memoryCommand("全部忘れて！"),"all");
assert.equal(memoryCommand("予定だけは残して"),"");
assert.equal(memoryCommand("推しのことを忘れて"),"oshi");
assert.equal(memoryCommand("記憶オフ"),"off");
const context = (n,d,dt=today) => memoryContext({turns:n,days:d,seen:[],facts},dt);
assert.match(context(0,0),/知り合ったばかり/);
assert.match(context(6,1),/少し打ち解けた/);
assert.match(context(15,4),/なじみの相手/);
assert.match(context(15,4,"2027-01-02"),/過去/);
console.log("PASS 7 fact types, corrections, cancellation, privacy, familiarity, JST + year rollover");

if (process.argv.includes("--redis")) {
  assert.equal(process.env.VERCEL_ENV,"preview");
  const key = "matsuru:qa:" + randomUUID();
  const profile = key+":profile";
  const read = (day=today)=>readMemory(key,day);
  try {
    const empty = await read();
    assert.equal(await storeTurn(key,empty,edits,text,today),true);
    assert.ok(await redis("TTL",profile) > 179*86400);
    assert.ok(await redis("TTL",key) <= 86400);
    await redis("DEL",key);
    const saved = await read("2027-01-02");
    assert.equal(saved.history.length,0);
    assert.deepEqual(saved.state.facts,facts);
    assert.deepEqual((await read("2027-01-20")).state.facts.map(f=>f.kind),["oshi","color","origin","favorite","term"]);
    const a = turn([fact("oshi","ユキ","","ユキ")]);
    const b = turn([fact("oshi","ハル","","ハル")]);
    await Promise.all([storeTurn(key,saved,a,"ユキ","2027-01-02","first-source"),storeTurn(key,saved,b,"ハル","2027-01-02","second-source")]);
    const both = await read("2027-01-02");
    assert.equal(both.state.facts.length,9);
    assert.equal(both.state.days,2);
    assert.doesNotMatch(memoryContext(both.state,today), /first-source/);
    await clearMemory(key,"unsend",today,"first-source");
    assert.deepEqual((await read()).state.facts.slice(-1).map(f=>f.subject),["ハル"]);
    await clearMemory(key,"plans",today);
    assert.equal((await read()).state.facts.length,6);
    assert.equal((await read()).history.length,0);
    await clearMemory(key,"all",today);
    assert.equal(await storeTurn(key,both,edits,text,today),false);
    assert.equal((await read()).state.facts.length,0);
    await clearMemory(key,"off",today);
    await storeTurn(key,await read(),edits,text,today);
    const off = await read();
    assert.equal(off.state.off,true);
    assert.equal(off.state.facts.length,0);
    await clearMemory(key,"on",today);
    assert.equal((await read()).state.off,false);
    console.log("PASS real Redis TTL, return after expiry, simultaneous saves, selective deletion, late response after reset, memory off/on");
  } finally {
    await redis("DEL",key,profile);
  }
}
