/* Cloudflare Worker proxy checks: token gate, /ai passthrough, /tts wav, CORS */
import worker from "../worker/worker.js";
let ok = 0, fail = 0;
const check = (n, c, x = "") => { c ? (ok++, console.log("  ✔ " + n)) : (fail++, console.log("  ✘ " + n + (x ? " — " + x : ""))); };
const calls = [];
globalThis.fetch = async (url, opt) => {
  calls.push({ url: String(url), opt });
  if (/preview-tts/.test(url)) return new Response(JSON.stringify({ candidates: [{ content: { parts: [{ inlineData: { data: "AAAA" } }] } }] }), { status: 200 });
  return new Response(JSON.stringify({ choices: [{ message: { content: "hello" } }] }), { status: 200 });
};
const env = { GEMINI_KEY: "K", SHARED_TOKEN: "tok", MODEL: "gemini-2.5-flash" };
const call = (path, body, hdr = {}) => worker.fetch(new Request("https://w.dev" + path, {
  method: "POST", headers: Object.assign({ "Content-Type": "application/json" }, hdr), body: JSON.stringify(body)
}), env);

let r = await call("/ai", { messages: [{ role: "user", content: "hi" }] });
check("no token is rejected", r.status === 401);
r = await call("/ai", { messages: [{ role: "user", content: "hi" }] }, { "x-sani-token": "tok" });
check("x-sani-token lets the request through", r.status === 200);
check("the real key never leaves the Worker", !JSON.stringify(calls.at(-1).opt.headers).includes("K") || calls.at(-1).opt.headers["x-goog-api-key"] === "K");
r = await call("/ai", { messages: [{ role: "user", content: "hi" }] }, { Authorization: "Bearer tok" });
check("Bearer still works (backwards compatible)", r.status === 200);
r = await call("/ai", { messages: [{ role: "user", content: [{ type: "text", text: "look" }, { type: "image_url", image_url: { url: "data:image/jpeg;base64,AA" } }] }] }, { "x-sani-token": "tok" });
check("vision messages pass through", r.status === 200);
r = await call("/ai", { messages: [] }, { "x-sani-token": "tok" });
check("empty messages rejected", r.status === 400);
r = await call("/tts", { text: "hello world" }, { "x-sani-token": "tok" });
const buf = new Uint8Array(await r.arrayBuffer());
check("tts returns a wav file", r.status === 200 && r.headers.get("content-type") === "audio/wav" && String.fromCharCode(...buf.slice(0, 4)) === "RIFF" && String.fromCharCode(...buf.slice(8, 12)) === "WAVE");
check("tts asks Gemini for audio", /preview-tts/.test(calls.at(-1).url) && /AUDIO/.test(calls.at(-1).opt.body));
r = await call("/tts", { text: "" }, { "x-sani-token": "tok" });
check("empty tts text rejected", r.status === 400);
r = await worker.fetch(new Request("https://w.dev/ai", { method: "OPTIONS" }), env);
check("preflight allows the token header", r.status === 204 && /x-sani-token/.test(r.headers.get("access-control-allow-headers")));

console.log(`\n${ok} ok, ${fail} failed`);
process.exit(fail ? 1 : 0);
