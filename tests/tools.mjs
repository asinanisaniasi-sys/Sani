/* Functional checks for the new Tools section */
import fs from "node:fs";
import { JSDOM } from "jsdom";
const html = fs.readFileSync("index.html", "utf8");
const inline = [...html.matchAll(/<script(?![^>]*src)[^>]*>([\s\S]*?)<\/script>/g)].map(m => m[1]).filter(s => s.trim() && !/^\s*\{/.test(s));
const dom = new JSDOM(html, { runScripts: "outside-only", url: "https://x.test/", pretendToBeVisual: true });
const w = dom.window, d = w.document;
w.localStorage.setItem("sani_lang", "bn");
Object.defineProperty(w, "crypto", { value: { subtle: { digest: async () => new Uint8Array(32).buffer }, getRandomValues: a => { for (let i=0;i<a.length;i++) a[i] = Math.floor(Math.random()*1e9); return a; } }, configurable: true });
w.matchMedia = () => ({ matches:false, addEventListener(){}, removeEventListener(){}, addListener(){}, removeListener(){} });
w.fetch = async () => { throw new Error("offline"); };
let painted = 0;
w.HTMLCanvasElement.prototype.getContext = () => ({ fillStyle:"", fillRect:() => painted++, clearRect(){}, beginPath(){}, arc(){}, fill(){}, setTransform(){}, save(){}, restore(){}, translate(){}, rotate(){} });
w.eval(fs.readFileSync("assets/i18n.js", "utf8"));
let ok = 0, fail = 0;
const check = (n, c, x="") => { c ? (ok++, console.log("  ✔ "+n)) : (fail++, console.log("  ✘ "+n+(x?" — "+x:""))); };
try { w.eval(inline.join("\n")); } catch (e) { console.log("boot:", e.message); }
await new Promise(r => setTimeout(r, 300));
const $ = id => d.getElementById(id);
check("Tools section exists", !!$("tools"));
check("nav link added", !!d.querySelector('a[data-sec="tools"]'));
/* password */
const pw = $("pwOut").value;
check("password generated", pw.length === 16, pw);
$("pwLen").value = "24"; $("pwLen").dispatchEvent(new w.Event("input"));
check("length follows slider", $("pwOut").value.length === 24);
check("meter has width", /%/.test($("pwMeter").style.width || "0%"));
check("hint localised to Bangla", /[০-৯]/.test($("pwHint").textContent), $("pwHint").textContent);
/* QR */
const before = painted;
$("qrIn").value = "HELLO"; $("qrIn").dispatchEvent(new w.Event("input"));
check("QR canvas repainted for new text", painted > before + 40, `${before} -> ${painted}`);
check("QR canvas painted", painted > 50, String(painted));
/* units */
$("unitIn").value = "1"; $("unitFrom").value = "km"; $("unitTo").value = "mile"; w.eval("unitCalc()");
check("1 km = 0.621371 mile (Bangla digits)", /০\.৬২১৩৭১/.test($("unitOut").textContent), $("unitOut").textContent);
check("unit output uses Bangla digits", /[০-৯]/.test($("unitOut").textContent));
/* bill split */
$("spBill").value = "1000"; $("spPeople").value = "4"; $("spTip").value = "10"; w.eval("splitCalc()");
check("total with 10% tip", /১১০০/.test($("spTotal").textContent.replace(/[৳,]/g,"")), $("spTotal").textContent);
check("each pays 275", /২৭৫/.test($("spEach").textContent.replace(/[৳,]/g,"")), $("spEach").textContent);
/* tip label + toggles */
check("tip label shows percent", $("spTipOut").textContent === "১০%", $("spTipOut").textContent);
/* language switch keeps it Bangla->English */
w.eval('setLang("en")');
check("after EN switch digits are latin", /0\.621371/.test($("unitOut").textContent), $("unitOut").textContent);
check("EN tab labels translated", $("tools").textContent.includes("Password"));
/* section toggle works (through the panel switch) */
const tog = d.querySelector('.toggle[data-tog="tools"]');
check("panel has a Tools switch", !!tog);
tog.click();
check("Tools section can be hidden from the panel", $("tools").classList.contains("hidden"));
tog.click();
check("and shown again", !$("tools").classList.contains("hidden"));
console.log(`\n${ok} ok, ${fail} failed`);
process.exit(fail ? 1 : 0);
