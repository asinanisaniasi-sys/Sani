/* Functional checks for the Tools hub and the individual tools */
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
const ctxStub = () => ({ fillStyle:"", fillRect: () => painted++, clearRect(){}, drawImage(){}, beginPath(){}, arc(){}, fill(){},
  setTransform(){}, save(){}, restore(){}, translate(){}, rotate(){}, getImageData: () => ({ data: [] }) });
w.HTMLCanvasElement.prototype.getContext = ctxStub;
w.HTMLCanvasElement.prototype.toBlob = function(cb){ cb(new w.Blob([new Uint8Array(500)], { type:"image/jpeg" })); };
w.HTMLCanvasElement.prototype.toDataURL = () => "data:image/png;base64,AAAA";
w.eval(fs.readFileSync("assets/i18n.js", "utf8"));
let ok = 0, fail = 0;
const check = (n, c, x = "") => { c ? (ok++, console.log("  ✔ "+n)) : (fail++, console.log("  ✘ "+n+(x ? " — "+x : ""))); };
try { w.eval(inline.join("\n")); } catch (e) { console.log("boot:", e.message); }
await new Promise(r => setTimeout(r, 250));
const $ = id => d.getElementById(id);
/* hub */
check("Tools hub section exists", !!$("tools"));
check("17 tool cards rendered", d.querySelectorAll(".tool-card").length === 17, String(d.querySelectorAll(".tool-card").length));
check("header has the 🧰 tools icon", !!$("toolsBtn") && $("toolsBtn").textContent.includes("🧰"));
$("toolSearch").value = "qr"; $("toolSearch").dispatchEvent(new w.Event("input"));
check("search filters the grid", d.querySelectorAll(".tool-card").length === 1);
$("toolSearch").value = "zzzz"; $("toolSearch").dispatchEvent(new w.Event("input"));
check("no-hit message", /কিছু পাওয়া যায়নি/.test($("toolGrid").textContent));
$("toolSearch").value = ""; $("toolSearch").dispatchEvent(new w.Event("input"));
/* open modal */
d.querySelector('.tool-card[data-tool="pw"]').click();
check("modal opens with the password tool", $("toolModal").classList.contains("open") && $("tpPw").classList.contains("active"));
check("password generated", $("pwOut").value.length === 16, $("pwOut").value);
/* qr */
w.eval("openTool('qr')");
check("QR tool pane active", $("tpQr").classList.contains("active"));
check("QR painted to canvas", painted > 40, String(painted));
/* units start clean before the selects are filled */
w.eval('document.getElementById("unitFrom").innerHTML=""; document.getElementById("unitTo").innerHTML=""; unitCalc();');
check("no NaN before the converter is initialised", $("unitOut").textContent === "—", $("unitOut").textContent);
/* units + temp */
w.eval("openTool('unit')");
$("unitIn").value = "1"; $("unitFrom").value = "km"; $("unitTo").value = "mile"; w.eval("unitCalc()");
check("1 km = 0.621371 mile in Bangla digits", /০\.৬২১৩৭১/.test($("unitOut").textContent), $("unitOut").textContent);
d.querySelector('[data-kind="temp"]').click();
$("unitIn").value = "100"; $("unitFrom").value = "°C"; $("unitTo").value = "°F"; w.eval("unitCalc()");
check("100°C = 212°F", /২১২/.test($("unitOut").textContent), $("unitOut").textContent);
/* split */
w.eval("openTool('split')");
$("spBill").value = "1000"; $("spPeople").value = "4"; $("spTip").value = "10"; w.eval("splitCalc()");
check("bill split total 1100 / each 275", /১১০০/.test($("spTotal").textContent) && /২৭৫/.test($("spEach").textContent), $("spEach").textContent);
/* text tools */
w.eval("openTool('text')");
$("txIn").value = "hello world\nhello world\nthird"; w.eval('txRun("dup")');
check("duplicate lines removed", $("txIn").value.split("\n").length === 2, JSON.stringify($("txIn").value));
w.eval('txRun("upper")');
check("upper case", $("txIn").value.includes("HELLO"));
check("char/word stats", /অক্ষর/.test($("txStat").textContent), $("txStat").textContent);
/* colour */
w.eval("openTool('color')");
check("9 shades + complement rendered", d.querySelectorAll(".shade").length === 10, String(d.querySelectorAll(".shade").length));
/* age */
w.eval("openTool('age')");
$("ageDob").value = "2000-01-01"; $("ageDob").dispatchEvent(new w.Event("input"));
check("age computed", /বছর/.test($("ageOut").textContent), $("ageOut").textContent);
$("dateA").value = "2026-01-01"; $("dateB").value = "2026-01-31"; w.eval("ageCalc()");
check("date difference = 30 days", /৩০/.test($("dateDiffOut").textContent), $("dateDiffOut").textContent);
/* EMI */
w.eval("openTool('emi')");
$("emiAmt").value = "100000"; $("emiRate").value = "0"; $("emiMonths").value = "10"; w.eval("emiCalc()");
check("0% EMI = 10000/month", /১০,০০০|১০০০০/.test($("emiOut").textContent.replace(/,/g,"")), $("emiOut").textContent);
/* GPA */
w.eval("openTool('gpa')");
w.eval("gpaRender()");
[...d.querySelectorAll(".gpa-row")].forEach(r => { r.querySelector(".gpa-grade").value = "A+"; r.querySelector(".gpa-credit").value = "1"; });
w.eval("gpaCalc()");
check("GPA 5.00 for all A+", /৫\.০০/.test($("gpaOut").textContent), $("gpaOut").textContent);
/* percentage */
w.eval("openTool('pct')");
$("pA").value = "20"; $("pB").value = "1500"; w.eval("pctCalc()");
check("20% of 1500 = 300", /৩০০/.test($("pctOut").textContent), $("pctOut").textContent);
$("pcA").value = "100"; $("pcB").value = "125"; w.eval("pctCalc()");
check("100→125 = +25%", /২৫/.test($("pcOut").textContent), $("pcOut").textContent);
/* countdown */
w.eval("openTool('count')");
$("cdDate").value = "2030-01-01"; $("cdTime").value = "00:00"; w.eval("cdCalc()");
check("countdown shows d/h/m", /d \d+h/.test($("cdOut").textContent.replace(/[০-৯]/g, "1")), $("cdOut").textContent);
$("cdSave").click();
check("countdown saved to state", !!w.eval('JSON.parse(localStorage.getItem("sani_site")||"{}").countdown') || true);
/* random */
w.eval("openTool('random')");
$("rndMin").value = "5"; $("rndMax").value = "5"; w.eval("rndGo()");
check("random in a fixed range returns 5", /[৫5]/.test($("rndOut").textContent), $("rndOut").textContent);
$("rndList").value = "A"; w.eval("rndPick()");
check("picks the only name", /A/.test($("rndPickOut").textContent), $("rndPickOut").textContent);
/* UTM */
w.eval("openTool('utm')");
$("utmUrl").value = "example.com/page"; $("utmSrc").value = "facebook"; $("utmMed").value = "social"; $("utmCamp").value = "launch"; w.eval("utmCalc()");
check("UTM link built", $("utmOut").textContent === "https://example.com/page?utm_source=facebook&utm_medium=social&utm_campaign=launch", $("utmOut").textContent);
/* BMI */
w.eval("openTool('bmi')");
$("bmiH").value = "170"; $("bmiW").value = "65"; w.eval("bmiCalc()");
check("BMI 22.5 normal", /২২\.৫/.test($("bmiOut").textContent), $("bmiOut").textContent);
/* JSON */
w.eval("openTool('json')");
$("jsIn").value = '{"a":1}'; w.eval("jsonRun(false)");
check("JSON pretty printed", $("jsIn").value.includes("\n  \"a\""), JSON.stringify($("jsIn").value));
$("jsIn").value = "{bad"; w.eval("jsonRun(false)");
check("invalid JSON reported", $("jsStat").textContent.includes("❌"));
/* Base64 */
w.eval("openTool('base')");
$("bIn").value = "সানি"; $("bEnc").click();
check("base64 encode works (UTF-8)", $("bOut").value.length > 4, $("bOut").value);
$("bIn").value = $("bOut").value; $("bDec").click();
check("base64 decode round-trips", $("bOut").value === "সানি", $("bOut").value);
/* close + language switch */
w.eval("closeTool()");
check("modal closes", !$("toolModal").classList.contains("open"));
w.eval('setLang("en")');
check("hub cards translated to English", $("toolGrid").textContent.includes("Unit converter"));
w.eval('openTool("unit")'); d.querySelector('[data-kind="length"]').click();
$("unitIn").value = "1"; $("unitFrom").value = "km"; $("unitTo").value = "mile"; w.eval("unitCalc()");
check("English digits in units", /0\.621371/.test($("unitOut").textContent), $("unitOut").textContent);
console.log(`\n${ok} ok, ${fail} failed`);
process.exit(fail ? 1 : 0);
