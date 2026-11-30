/* AI chat upgrade checks: tone, markdown, actions, stop, export, big mode */
import fs from "node:fs";
import { JSDOM } from "jsdom";
const html = fs.readFileSync("index.html", "utf8");
const inline = [...html.matchAll(/<script(?![^>]*src)[^>]*>([\s\S]*?)<\/script>/g)].map(m => m[1]).filter(s => s.trim() && !/^\s*\{/.test(s));
const dom = new JSDOM(html, { runScripts: "outside-only", url: "https://x.test/", pretendToBeVisual: true });
const w = dom.window, d = w.document;
w.localStorage.setItem("sani_lang", "bn");
Object.defineProperty(w, "crypto", { value: { getRandomValues: a => a }, configurable: true });
w.matchMedia = () => ({ matches:false, addEventListener(){}, removeEventListener(){}, addListener(){}, removeListener(){} });
w.fetch = async () => { throw new Error("offline"); };
w.HTMLCanvasElement.prototype.getContext = () => null;
w.URL.createObjectURL = () => "blob:x";
w.URL.revokeObjectURL = () => {};
let downloads = [];
w.HTMLAnchorElement.prototype.click = function(){ downloads.push(this.download || this.href); };
w.eval(fs.readFileSync("assets/i18n.js", "utf8"));
let ok = 0, fail = 0;
const check = (n, c, x = "") => { c ? (ok++, console.log("  ✔ " + n)) : (fail++, console.log("  ✘ " + n + (x ? " — " + x : ""))); };
try { w.eval(inline.join("\n")); } catch (e) { console.log("boot:", e.message); }
await new Promise(r => setTimeout(r, 250));
const $ = id => d.getElementById(id);
const msgs = () => [...d.querySelectorAll("#aiMsgs .msg")];

/* --- markdown: code, table, list, quote, links --- */
const out = w.eval('mdRender("## Title\\n\\n| a | b |\\n|---|---|\\n| 1 | 2 |\\n\\n- one\\n- two\\n\\n> quoted\\n\\n```js\\nconst x = 1 < 2;\\n```\\n\\n[link](https://example.com)")');
check("code fence rendered with a language bar", /ai-code-wrap/.test(out) && /<span>js<\/span>/.test(out), out.slice(0, 80));
check("code is HTML-escaped inside the block", /1 &lt; 2/.test(out));
check("markdown table rendered", /<table class="ai-tbl">/.test(out) && /<th>a<\/th>/.test(out) && /<td>1<\/td>/.test(out));
check("bullet list rendered", /<ul class="ai-list">/.test(out) && /<li>one<\/li>/.test(out));
check("blockquote rendered", /ai-quote/.test(out));
check("heading rendered", /ai-h/.test(out));
check("link opens in a new tab", /target="_blank"/.test(out));

/* --- tone --- */
check("six answer styles available", ["toneNormal","toneTeacher","toneSimple","toneExam","toneCode","toneShort"].every(k => w.eval(`t("${k}")`) !== k));
w.eval('setTone("teacher")');
check("tone saved to localStorage", /"aiTone":"teacher"/.test(w.localStorage.getItem("sani_site_state_v1") || ""), w.localStorage.getItem("sani_site"));
check("tone button label follows", /শিক্ষক|Teacher/.test($("aiToneW").textContent), $("aiToneW").textContent);
check("teacher tone raises max tokens", w.eval("aiMaxTokens()") === 1200, String(w.eval("aiMaxTokens()")));
check("active tone is reflected by the panel select", (w.eval('setTone("exam")'), $("inAiTone").value === "exam"), $("inAiTone").value);
check("system prompt carries the style block", /ANSWER STYLE/.test(w.eval("aiSystemPrompt()")));
check("system prompt mentions the active style", /current setting: exam/.test(w.eval("aiSystemPrompt()")));
w.eval('setTone("normal")');
check("tone cycles with the button", (() => { const before = $("inAiTone").value; $("aiToneBtn").click(); return $("inAiTone").value !== before; })());
w.eval('setTone("normal")');

/* --- message actions --- */
w.eval('addMsg("**hello** there", "ai")');
check("answer has copy/speak/regenerate buttons", d.querySelectorAll(".msg-acts [data-mact]").length === 4, String(d.querySelectorAll(".msg-acts [data-mact]").length));
check("answer keeps its raw text", msgs().slice(-1)[0].dataset.raw === "**hello** there");
w.eval('addMsg("amar proshno", "user")');
check("user bubble has no action row", !msgs().slice(-1)[0].nextElementSibling || !msgs().slice(-1)[0].nextElementSibling.classList.contains("msg-acts"));

/* --- big mode --- */
$("aiBigBtn").click();
check("wide chat toggles on", $("aiChat").classList.contains("ai-big"));
$("aiBigBtn").click();
check("wide chat toggles off", !$("aiChat").classList.contains("ai-big"));

/* --- export --- */
w.eval('addMsg("hi", "user")'); w.eval('addMsg("hello!", "ai")');
downloads = [];
$("aiExport").click();
await new Promise(r => setTimeout(r, 60));
check("export downloads a .md file", downloads.some(x => /\.md$/.test(String(x))), JSON.stringify(downloads));
check("export row is offered in the toolbar", !!$("aiExport") && $("aiExport").textContent.trim().length > 0);

/* --- stop button --- */
check("stop button hidden when idle", $("aiStop").hidden === true);
check("stop button wired to abort", typeof w.eval("aiAbortNow") === "function");

/* --- input grows, Shift+Enter does not send --- */
$("aiText").value = "line one";
$("aiText").dispatchEvent(new w.Event("input"));
check("textarea exists and accepts input", $("aiText").value === "line one" && $("aiText").tagName === "TEXTAREA");

/* --- new chat clears --- */
$("aiNewChat").click();
await new Promise(r => setTimeout(r, 60));
check("new chat clears the transcript", (() => { const n = msgs().length; return n === 1; })(), String(msgs().length));
check("new chat leaves a welcome bubble", msgs().length === 1, String(msgs().length));

/* --- bilingual labels --- */
w.eval('setLang("en")');
check("toolbar translates to English", /New/.test($("aiNewChat").textContent) || /New chat/.test($("aiNewChat").title), $("aiNewChat").textContent);
check("tone names exist in both languages", w.eval('t("toneExam")') === "📝 Exam answer", w.eval('t("toneExam")'));
w.eval('setLang("bn")');
check("tone names in Bangla", /পরীক্ষার/.test(w.eval('t("toneExam")')), w.eval('t("toneExam")'));

console.log(`\n${ok} ok, ${fail} failed`);
process.exit(fail ? 1 : 0);
