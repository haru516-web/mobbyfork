import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import handler from "../docs/api/matsuru-friend.js";

const host = "stan.invalid";
const liffId = "2013158623-oPcQAlB4";
const rows = new Map();
let friend = false, channel = "2013158623", outage = false;
process.env.VERCEL_ENV = "preview";
process.env.MATSURU_LIFF_ID = liffId;
process.env.MATSURU_REDIS_REST_URL = "https://redis.invalid";
process.env.MATSURU_REDIS_REST_TOKEN = randomBytes(16).toString("hex");
globalThis.fetch = async (url, opts) => {
    if (url.startsWith("https://api.line.me/oauth2/")) return Response.json({ client_id: channel, expires_in: 60 });
    if (url === "https://api.line.me/friendship/v1/status") return Response.json({ friendFlag: friend }, {status:outage ? 503 : 200});
    assert.equal(url, process.env.MATSURU_REDIS_REST_URL);
    const [op, script, value, key, owner] = JSON.parse(opts.body);
    let result;
    if (op === "SET") { rows.set(script,value); result = "OK"; }
    else if (op === "EXISTS") result = Number(rows.has(script));
    else if (op === "EVAL" && script.includes("INCR")) result = 1;
    else if (op === "EVAL" && !owner) {
        result = Number(rows.has(key));
        if (result) rows.set(key,"v:" + rows.get(key).slice(2));
    } else if (op === "EVAL") {
        result = rows.get(key) === "v:"+owner ? 1 : rows.get(key) === "p:"+owner ? 0 : -1;
        if (result === 1) rows.delete(key);
    } else throw Error("unexpected command");
    return Response.json({ result });
};
async function invoke(body, cookies = {}) {
    const headers = {origin:"https://" + host, host, "content-type":"application/json"};
    const response = {headers:{}};
    await handler({method:"POST", headers, body, cookies}, {
        setHeader(k,v) { response.headers[k] = v; },
        status(value) { response.status = value; return this; },
        json(value) { response.json = value; }
    });
    return response;
}
const serverKeys = ["MATSURU_LIFF_ID", "MATSURU_REDIS_REST_URL", "MATSURU_REDIS_REST_TOKEN"];
const cfg = {action:"config"};
for (const key of serverKeys) {
    const value = process.env[key];
    delete process.env[key];
    assert.equal((await invoke(cfg)).status,503);
    process.env.VERCEL_ENV = "production";
    for (const action of ["config", "start"]) {
        assert.deepEqual((await invoke({action})).json, {ok:true, mode:"line", liffId:"2013158623-aJnEEXHN"});
    }
    assert.equal((await invoke({action:"redeem"})).status,503);
    process.env[key] = value;
    assert.equal((await invoke(cfg)).status,503); // Test LIFF ID is not valid in production.
    process.env.MATSURU_LIFF_ID = "2013158623-aJnEEXHN";
    assert.deepEqual((await invoke(cfg)).json, {ok:true, liffId:process.env.MATSURU_LIFF_ID});
    process.env.MATSURU_LIFF_ID = liffId;
    process.env.VERCEL_ENV = "preview";
}
const init = await invoke({action:"start"});
assert.equal(init.status,200);
const {s} = init.json;
const cookie = init.headers["Set-Cookie"];
assert.match(cookie,/Secure; HttpOnly; SameSite=Lax/);
const cookies = Object.fromEntries([cookie.split(";")[0].split("=")]);
const redeem = {action:"redeem",s};
const confirm = {action:"confirm",s,accessToken:randomBytes(8).toString("hex")};
assert.equal((await invoke(redeem,cookies)).json.friend,false);
assert.equal((await invoke(confirm)).status,403);
friend = true;
channel = "other";
assert.equal((await invoke(confirm)).status,401);
channel = "2013158623";
outage = true;
assert.equal((await invoke(confirm)).status,503);
outage = false;
assert.equal((await invoke(confirm)).status,200);
assert.equal((await invoke(redeem)).status,410);
assert.equal((await invoke(redeem,cookies)).json.friend,true);
assert.equal((await invoke(redeem,cookies)).status,410);
assert.equal((await invoke(confirm)).status,410);
console.log("PASS mocked API: pending, nonfriend, channel, outage, owner, single redemption, expiry");

if (process.argv.includes("--browser")) await browserCheck();

async function browserCheck() {
    const {createRequire} = await import("node:module");
    const {chromium} = createRequire(import.meta.url)("playwright");
    const {readFileSync} = await import("node:fs");
    const browser = await chromium.launch({ channel: process.env.STAN_BROWSER || undefined });
    const base = "https://" + host + "/16stan/";
    let submissions = 0;
    const errors = [];
    async function page(userAgent) {
        const p = await browser.newPage({viewport:{width:390,height:844},isMobile:true,userAgent});
        p.on("pageerror", e => errors.push(e.name));
        await p.route("**/*", async route => {
            const req = route.request(), url = new URL(req.url());
            if ([host,"www.mobby.online"].includes(url.host) && ["/16stan/","/16stan/line/"].includes(url.pathname)) {
                const body = readFileSync(new URL("../docs" + url.pathname + "index.html",import.meta.url),"utf8");
                return route.fulfill({contentType:"text/html",body});
            }
            if (url.pathname === "/api/diagnosis") {
                submissions++;
                return route.fulfill({json:{ok:true}});
            }
            if (url.pathname === "/api/matsuru-friend") {
                const jar = Object.fromEntries((await p.context().cookies(base)).map(c=>[c.name,c.value]));
                return route.fulfill(await invoke(req.postDataJSON(),jar));
            }
            return route.abort();
        });
        return p;
    }
    try {
        const safari = await page(), line = await page();
        await line.addInitScript(() => {
            window.liff = {
                init: async () => {
                    const state = new URLSearchParams(location.search).get("liff.state");
                    if (state) location.replace(location.pathname + state);
                },
                isLoggedIn:()=>true, isInClient:()=>true, getAccessToken:()=>crypto.randomUUID(),
                requestFriendship:async()=>{}
            };
        });
        friend = false;
        await safari.goto(base,{waitUntil:"domcontentloaded"});
        await safari.evaluate(() => {
            document.querySelector("#btnStart").click();
            for (let i=0;i<8;i++) {
                document.querySelectorAll('[data-v="2"]').forEach(x=>x.click());
                document.querySelector("#btnNext,#btnFinish").click();
            }
        });
        await safari.fill("#inName","sample");
        await safari.locator(".age-option").first().click();
        await safari.check("#inConsent");
        await safari.waitForSelector("#btnLineCheck[href]");
        await safari.evaluate(()=>document.querySelector("#btnLineCheck").addEventListener("click",e=>e.preventDefault()));
        await safari.click("#btnLineCheck");
        const dest = new URL(await safari.getAttribute("#btnLineCheck","href"));
        assert.deepEqual([...dest.searchParams.keys()],["s"]);
        await line.goto(base+"line/?liff.state="+encodeURIComponent(dest.search),{waitUntil:"domcontentloaded"});
        await line.getByText("友だち追加が必要です").waitFor();
        await safari.uncheck("#inConsent");
        const focus = ()=>safari.evaluate(()=>window.dispatchEvent(new Event("focus")));
        await focus();
        await safari.getByText("同意にチェックしてください").waitFor();
        assert.equal(await safari.evaluate(()=>state.step),"gate");
        await safari.check("#inConsent");
        await focus();
        await safari.getByText("LINEの確認結果を待っています…").waitFor();
        friend = true;
        await line.getByText("友だち追加・ブロック解除").click();
        await line.getByText("友だち登録を確認しました").waitFor();
        await safari.waitForFunction(()=>state.step==="result");
        await safari.reload({waitUntil:"domcontentloaded"});
        assert.equal(await safari.evaluate(()=>state.step),"result");
        assert.equal(submissions,0);
        assert.deepEqual(errors,[]);
        console.log("PASS mocked browser: 40 answers, LIFF redirect, consent, delayed confirmation, reload, preview isolation");
        // All network requests stay intercepted, including the production hostname.
        process.env.VERCEL_ENV = "production";
        delete process.env.MATSURU_REDIS_REST_TOKEN;
        const prod = "https://www.mobby.online/16stan/";
        const phone = await page("iPhone Mobile Safari");
        await phone.goto(prod,{waitUntil:"domcontentloaded"});
        await phone.evaluate(() => {
            document.querySelector("#btnStart").click();
            for(let i=0;i<8;i++) {
                document.querySelectorAll('[data-v="2"]').forEach(x=>x.click());
                document.querySelector("#btnNext,#btnFinish").click();
            }
        });
        const fallback = new URL(await phone.getAttribute("#btnOpenInLine","href",{timeout:5000}));
        assert.equal(fallback.origin, "https://liff.line.me");
        assert.equal(fallback.pathname, "/2013158623-aJnEEXHN");
        assert.equal(fallback.search, "?a=" + "2".repeat(40));
        const viewer = await page("iPhone Line/15.1");
        viewer.setDefaultTimeout(5000);
        await viewer.addInitScript(() => {
            window.liff = {
                init: async()=>{}, isLoggedIn:()=>true,
                getFriendship:async()=>({friendFlag:!!window.testFriend})
            };
        });
        await viewer.goto(prod+fallback.search,{waitUntil:"domcontentloaded"});
        await viewer.waitForSelector("#btnLineCheck[href]");
        assert.equal(await viewer.evaluate(()=>location.search),"");
        assert.equal(await viewer.evaluate(()=>Object.keys(state.answers).length),40);
        await viewer.fill("#inName","sample");
        await viewer.locator(".age-option").first().click();
        await viewer.click("#btnResult");
        await viewer.getByText("同意にチェックしてください").waitFor();
        await viewer.check("#inConsent");
        await viewer.click("#btnResult");
        await viewer.getByText(/友だち追加が確認できません/).waitFor();
        assert.equal(submissions,0);
        await viewer.evaluate(()=>window.testFriend=true);
        await viewer.click("#btnResult");
        await viewer.waitForFunction(()=>state.step==="result");
        await viewer.waitForFunction(()=>state.sentToSheet);
        assert.equal(submissions,1);
        assert.deepEqual(errors,[]);
        console.log("PASS mocked production fallback: mobile URL, 40 answers, consent, friend check and result");
    } finally { await browser.close(); }
}
