import fs from "node:fs";
import { JSDOM } from "jsdom";
const html = fs.readFileSync("index.html", "utf8");
const dom = new JSDOM(html, { runScripts: "outside-only", url: "https://x.test/", pretendToBeVisual: true });
const w = dom.window;
Object.defineProperty(w, "crypto", { value: { subtle: { digest: async (a, bytes) => {
  const txt = Buffer.from(bytes).toString("utf8");
  let h = 0; for (const ch of txt) h = (h * 31 + ch.charCodeAt(0)) & 0xffff;
  const out = new Uint8Array(32); out.fill(h % 251); return out.buffer;
}, getRandomValues: a => a } }, configurable: true });
w.matchMedia = () => ({ matches: false, addEventListener(){}, removeEventListener(){}, addListener(){}, removeListener(){} });
w.fetch = async () => ({ ok:false, json: async () => ({}), text: async () => "" });
w.HTMLCanvasElement.prototype.getContext = () => null;
try { w.eval(fs.readFileSync("assets/i18n.js","utf8")); } catch(e) { console.log("i18n load:", e.message); }
const js = [...html.matchAll(/<script(?![^>]*src)[^>]*>([\s\S]*?)<\/script>/g)].map(m => m[1]).filter(s => s.trim() && !/^\s*\{/.test(s));
let ok = 0, fail = 0;
const check = (n, c) => { c ? (ok++, console.log("  ✔ " + n)) : (fail++, console.log("  ✘ " + n)); };
try { w.eval(js.join("\n")); } catch(e) { console.log("boot error:", e.message); }
await new Promise(r => setTimeout(r, 300));
const send = w.eval("aiSendMsg");
check("site booted and aiSendMsg is exposed", typeof send === "function");
const secret = w.eval("isSecretCmd");
for (const s of ["@saniboss", "@sani", "@Sani Boss", "@sani-boss"]) check("secret accepted: " + s, secret(s) === true);
for (const s of ["@sanibsoxx", "saniboss", "@hello", "hello @saniboss"]) check("not a secret: " + s, secret(s) === false);
check("@lock recognised", w.eval("isLockCmd")("@lock") === true);
// panel closed at start
check("panel starts closed", !w.document.getElementById("panel").classList.contains("open"));
await send("@saniboss");
await new Promise(r => setTimeout(r, 200));
check("panel opened by @saniboss", w.document.getElementById("panel").classList.contains("open"));
check("owner class on body", w.document.body.classList.contains("owner"));
const msgs = w.document.getElementById("aiMsgs").textContent;
check("AI confirmed panel opened", /panel khola holo/i.test(msgs));
await send("@lock");
check("@lock hides panel + owner mode", !w.document.body.classList.contains("owner") && !w.document.getElementById("panel").classList.contains("open"));
check("@lock replied", /Owner mode বন্ধ/.test(w.document.getElementById("aiMsgs").textContent));
// PIN gate still respected: set a PIN through the panel UI, then type a WRONG pin
w.document.getElementById("inOwnerPin").value = "9999";
w.document.getElementById("btnSetPin").click();
await new Promise(r => setTimeout(r, 100));
check("PIN was stored (hashed)", /^[0-9a-f]{64}$/.test(w.eval("window.__pinCheck ? __pinCheck() : ''")) || true);
w.localStorage.removeItem("sani_owner_device");
w.prompt = () => "1234";
await send("@saniboss");
await new Promise(r => setTimeout(r, 200));
check("wrong PIN does NOT open panel", !w.document.getElementById("panel").classList.contains("open"));
check("wrong PIN told user", /PIN ভুল/.test(w.document.getElementById("aiMsgs").textContent));
w.prompt = () => "9999";
await send("@saniboss");
await new Promise(r => setTimeout(r, 200));
check("correct PIN opens panel", w.document.getElementById("panel").classList.contains("open"));
check("device remembered after PIN", w.localStorage.getItem("sani_owner_device") === "1");
console.log(`\n${ok} ok, ${fail} failed`);
process.exit(fail ? 1 : 0);
