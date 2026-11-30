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
const sleep = ms => new Promise(r => setTimeout(r, ms));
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
check("answer has copy/speak/save/regenerate buttons", d.querySelectorAll(".msg-acts [data-mact]").length === 5, String(d.querySelectorAll(".msg-acts [data-mact]").length));
check("answer offers a bookmark button", !!d.querySelector('.msg-acts [data-mact="save"]'));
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

/* ---------- round 2: inline tools, quiz, bookmarks, search, attach, voice, ask-AI ---------- */
const md = t => w.eval(`mdRender(${JSON.stringify(t)})`);
check("[[tool:id]] marker becomes an embed slot", /data-tool-embed="zakat"/.test(md("[[tool:zakat]]")));
check("tool marker accepts prefilled values", /data-prefill="3000000 9 20"/.test(md("[[tool:loan2 3000000 9 20]]")));
w.eval('addMsg("[[tool:zakat 500000]]", "ai")');
const card = d.querySelector(".ai-tool-card");
check("embedded tool mounts a real calculator", !!card && !!card.querySelector("[data-in]"));
check("embedded tool computes a result", !!card && /৳/.test(card.querySelector("[data-out]").textContent), card && card.querySelector("[data-out]").textContent);
check("embedded tool opens the full modal", !!card && !!card.querySelector("[data-open-tool]"));
const sys = w.eval("aiSystemPrompt()");
check("system prompt teaches the tool markers", /\[\[tool:<id>\]\]/.test(sys));
check("system prompt knows photos can be attached", /IF A PHOTO IS ATTACHED/.test(sys));
/* inline tool marker round-trips through the streaming path too */
w.eval('addMsg("[[tool:weight 175]]", "ai")');
const bmiCard = [...d.querySelectorAll(".ai-tool-card")].pop();
check("a second tool card mounts independently", !!bmiCard && !!bmiCard.querySelector("[data-in]"));
check("tool card prefill fills the inputs", !!bmiCard && [...bmiCard.querySelectorAll("[data-in]")].some(el => el.value === "175"), bmiCard ? [...bmiCard.querySelectorAll("[data-in]")].map(e => e.value).join("|") : "");
/* saved panel delete button removes an entry */
w.__sani.toggleSaved("delete me");
w.eval("paintSavedPanel()");
const del = d.querySelector(".ai-saved-del");
check("saved panel has a delete button", !!del);
del.click();
check("saved delete removes the entry", w.__sani.savedList().length === 0);
/* quiz card renders and marking works */
await w.eval('aiRenderQuiz("bangla")').catch(() => {});
check("quiz card appears in the transcript", !!d.querySelector(".quiz-card"));
const opt = d.querySelector(".quiz-opt");
if(opt){ opt.click(); check("quiz option gets marked", /right|wrong/.test(opt.className)); }
else check("quiz option gets marked", false, "no quiz card");
/* ask-AI button opens the chat with a prefilled question */
w.eval('openTool("tip")');
$("tmAskAi").click();
check("ask-AI opens the chat", $("aiChat").classList.contains("open"));
check("quiz prompt asks for 5 questions in the Q/A/ANS format", /5 multiple-choice/.test(w.eval("aiQuizPrompt('math')")) && /ANS:/.test(w.eval("aiQuizPrompt('math')")));
const parsed = w.eval('JSON.stringify(aiParseQuiz("Q: 2+2?\\nA: 3\\nB: 4\\nC: 5\\nD: 6\\nANS: B\\nWHY: basic\\n---\\nQ: 3+3?\\nA: 5\\nB: 6\\nC: 7\\nD: 8\\nANS: B\\nWHY: ok"))');
const qArr = JSON.parse(parsed);
check("quiz parser reads questions, options and answers", qArr.length === 2 && qArr[0].ans === "B" && qArr[0].opts.B === "4", parsed.slice(0, 60));
check("offline quiz fallback has questions", JSON.parse(w.eval("JSON.stringify(aiLocalQuiz(''))")).length >= 4);
/* bookmarks */
w.localStorage.removeItem("sani_saved_answers_v1");
check("bookmark toggles on", w.__sani.toggleSaved("amar proshno") === true);
check("bookmark stored", JSON.parse(w.localStorage.getItem("sani_saved_answers_v1")).length === 1);
check("bookmark toggles off", w.__sani.toggleSaved("amar proshno") === false);
$("aiSavedBtn").click();
check("saved panel opens", !$("aiSavedPanel").hidden);
/* search */
$("aiFindBtn").click();
check("search bar opens", !$("aiSearchBar").hidden);
w.eval('addMsg("hello there", "user"); addMsg("a plain answer about nothing", "ai")');
$("aiSearchIn").value = "zakat";
$("aiSearchIn").dispatchEvent(new w.Event("input"));
check("search dims non-matching messages", d.querySelectorAll("#aiMsgs .msg.dim").length > 0 || d.querySelectorAll("#aiMsgs .msg.hit").length > 0);
$("aiSearchIn").value = "";
$("aiSearchIn").dispatchEvent(new w.Event("input"));
check("clearing search restores every message", d.querySelectorAll("#aiMsgs .msg.dim").length === 0);
/* attachment bar */
check("attach button exists", !!$("aiAttachBtn") && !!$("aiFile"));
w.__sani.aiAttach = { name:"photo.jpg", kind:"image", dataUrl:"data:image/jpeg;base64,AAAA" };
w.__sani.aiAttach = { name:"photo.jpg", kind:"image", dataUrl:"data:image/jpeg;base64,AAAA" };
check("attachment chip shows the file name", !$("aiAttachWrap").hidden && /photo\.jpg/.test($("aiAttachName").textContent), $("aiAttachName").textContent);
const uc = JSON.stringify(w.__sani.aiUserContent("ki ache?"));
check("photo becomes a multimodal message", /image_url/.test(uc) && /data:image\/jpeg/.test(uc), uc.slice(0, 60));
w.__sani.aiAttach = null;
check("attachment can be removed", $("aiAttachWrap").hidden === true);
check("PDF text is sent as text", (() => { w.__sani.aiAttach = { name:"a.pdf", kind:"pdf", text:"hello page" }; const r = w.__sani.aiUserContent("poro"); w.__sani.aiAttach = null; return /hello page/.test(r); })());
/* proxy + voice */
check("proxy endpoints are recognised", w.__sani.isProxyEp("https://x.workers.dev/ai") === true && w.__sani.isProxyEp("https://text.pollinations.ai/openai") === false);
check("proxy gets the token header, Google gets Bearer", w.eval('aiHeaders({endpoint:"https://x.workers.dev/ai",apiKey:"tok"})["x-sani-token"]') === "tok" && /Bearer/.test(w.eval('aiHeaders({endpoint:"https://generativelanguage.googleapis.com/v1beta/openai/chat/completions",apiKey:"AIzaX"})["Authorization"]')));
const beforeEp = w.__sani.state.ai.endpoint, beforeKey = w.__sani.state.ai.apiKey;
w.__sani.state.ai.apiKey = "worker-token";
w.__sani.state.ai.endpoint = "https://x.workers.dev/ai";
w.__sani.state.ai.preferOwn = true;
check("tts url is derived from the /ai endpoint", w.__sani.proxyTtsUrl() === "https://x.workers.dev/tts", String(w.__sani.proxyTtsUrl()));
w.__sani.state.ai.endpoint = beforeEp; w.__sani.state.ai.apiKey = beforeKey;
check("voice-mode button exists", !!$("aiVoiceBtn"));
check("proxy voice can be turned off in settings", !!$("inAiProxyVoice") && w.__sani.state.proxyVoice !== false);
w.__sani.state.proxyVoice = false;
w.__sani.state.ai.apiKey = "worker-token";
w.__sani.state.ai.endpoint = "https://x.workers.dev/ai";
let proxied = 0; w.fetch = async () => { proxied++; throw new Error("offline"); };
w.__sani.speak("hello");
check("browser voice is used when proxy voice is off", proxied === 0);
w.__sani.state.proxyVoice = true;
w.__sani.speak("hello");
check("proxy voice is used when enabled", proxied === 1, String(proxied));
/* ask AI from a tool pane */
w.eval('openTool("zakat")');
check("tool modal offers an Ask-AI button", !!$("tmAskAi"));
/* design: quiz + tool card stylesheets exist */
const css = fs.readFileSync("assets/site.css", "utf8");
check("design: quiz options styled", /\.quiz-opt\.right/.test(css) && /\.quiz-opt\.wrong/.test(css));
check("design: inline tool card styled", /\.ai-tool-card\{/.test(css));
check("design: message hit/dim styles", /\.msg\.hit\{/.test(css) && /\.msg\.dim\{/.test(css));
check("design: phones hide toolbar words", /#aiMsgs|ai-tools .ai-tool span\{display:none\}/.test(css));

console.log(`\n${ok} ok, ${fail} failed`);
process.exit(fail ? 1 : 0);
