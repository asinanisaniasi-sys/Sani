/* ================= 100 TOOLS ENGINE =================
   Every extra tool is declarative: kind "calc" = inputs + live outputs,
   kind "text" = a textarea + action buttons. 100% in-browser, no network. */
const TOOL_SPECS = __SPECS__;
const TOOL_LABELS = __LABELS__;      /* id -> { inputId: banglaLabel } */
const TOOL_DEFAULTS = __DEFAULTS__;  /* id -> { inputId: default } */
const LABEL_EN = __LABEL_EN__;       /* bangla label -> english label */
/* label helper */
function tl(id, key){
  const raw = (TOOL_LABELS[id] || {})[key];
  if(raw === undefined) return key;
  return lang() === "en" ? (LABEL_EN[raw] || raw) : raw;
}
/* number -> locale digits with thousand separators */
function nf(n, d){
  const v = Number(n);
  if(!isFinite(v)) return "—";
  const dec = d === undefined ? 2 : d;
  let fixed;
  if(Math.abs(v) >= 1e9) fixed = v.toExponential(3);
  else fixed = v.toFixed(dec);
  let sign = "";
  if(fixed[0] === "-"){ sign = "-"; fixed = fixed.slice(1); }
  const parts = fixed.split(".");
  parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  return bnDigits(sign + parts.join("."));
}
const money = n => "৳" + nf(n, 2);
const BN_W = ["শূন্য","এক","দুই","তিন","চার","পাঁচ","ছয়","সাত","আট","নয়","দশ","এগারো","বারো","তেরো","চৌদ্দ","পনেরো","ষোলো","সতেরো","আঠারো","উনিশ","বিশ"];
const BN_T = ["","","বিশ","ত্রিশ","চল্লিশ","পঞ্চাশ","ষাট","সত্তর","আশি","নব্বই"];
const EN_W = ["zero","one","two","three","four","five","six","seven","eight","nine","ten","eleven","twelve","thirteen","fourteen","fifteen","sixteen","seventeen","eighteen","nineteen"];
const EN_T = ["","","twenty","thirty","forty","fifty","sixty","seventy","eighty","ninety"];
function w3(x, bn){
  const ones = bn ? BN_W : EN_W, tens = bn ? BN_T : EN_T;
  if(!x) return "";
  const out = [];
  const h = Math.floor(x / 100), r = x % 100;
  if(h) out.push(ones[h] + (bn ? "শ" : " hundred"));
  if(r) out.push(r < 20 ? ones[r] : tens[Math.floor(r / 10)] + (r % 10 ? " " + ones[r % 10] : ""));
  return out.join(" ");
}
function numWords(n, bn){
  n = Math.floor(Math.abs(Number(n) || 0));
  if(!n) return bn ? BN_W[0] : EN_W[0];
  const parts = [];
  const crore = Math.floor(n / 1e7), lakh = Math.floor(n % 1e7 / 1e5), thou = Math.floor(n % 1e5 / 1000), rest = n % 1000;
  if(crore) parts.push(numWords(crore, bn) + (bn ? " কোটি" : " crore"));
  if(lakh) parts.push(w3(lakh, bn) + (bn ? " লাখ" : " lakh"));
  if(thou) parts.push(w3(thou, bn) + (bn ? " হাজার" : " thousand"));
  if(rest) parts.push(w3(rest, bn));
  return parts.join(" ").replace(/\s+/g, " ").trim();
}
/* ---- Bangla <-> Roman ---- */
const BN_CHAR = {"অ":"o","আ":"a","ই":"i","ঈ":"ee","উ":"u","ঊ":"oo","ঋ":"ri","এ":"e","ঐ":"oi","ও":"o","ঔ":"ou",
  "ক":"k","খ":"kh","গ":"g","ঘ":"gh","ঙ":"ng","চ":"ch","ছ":"chh","জ":"j","ঝ":"jh","ঞ":"n","ট":"t","ঠ":"th","ড":"d","ঢ":"dh","ণ":"n",
  "ত":"t","থ":"th","দ":"d","ধ":"dh","ন":"n","প":"p","ফ":"ph","ব":"b","ভ":"bh","ম":"m","য":"j","র":"r","ল":"l","শ":"sh","ষ":"sh","স":"s","হ":"h",
  "ড়":"r","ঢ়":"rh","য়":"y","ৎ":"t","ং":"ng","ঃ":"h","ঁ":"","া":"a","ি":"i","ী":"ee","ু":"u","ূ":"oo","ৃ":"ri","ে":"e","ৈ":"oi","ো":"o","ৌ":"ou","্":""};
function romanise(s){ return [...s].map(c => BN_CHAR[c] !== undefined ? BN_CHAR[c] : c).join(""); }
const BANGLISH = {
  amar:"আমার", ami:"আমি", apni:"আপনি", tumi:"তুমি", se:"সে", she:"সে", amra:"আমরা", tomra:"তোমরা", tui:"তুই",
  nam:"নাম", ki:"কি", kemon:"কেমন", acho:"আছো", achen:"আছেন", bhalo:"ভালো", valo:"ভালো", dhonnobad:"ধন্যবাদ",
  bhai:"ভাই", bon:"বোন", abbu:"আব্বু", ammu:"আম্মু", ma:"মা", baba:"বাবা", valobasha:"ভালোবাসা", bhalobasha:"ভালোবাসা", bondhu:"বন্ধু",
  kotha:"কথা", kothay:"কোথায়", keno:"কেন", kivabe:"কিভাবে", korbo:"করবো", korte:"করতে", kora:"করা", korchi:"করছি",
  khub:"খুব", onek:"অনেক", beshi:"বেশি", kom:"কম", ache:"আছে", nai:"নাই", hobe:"হবে", hoyeche:"হয়েছে",
  aj:"আজ", kal:"কাল", sokale:"সকালে", rate:"রাতে", dupure:"দুপুরে", bari:"বাড়ি", office:"অফিস", school:"স্কুল", college:"কলেজ",
  gan:"গান", boi:"বই", pani:"পানি", bhat:"ভাত", mach:"মাছ", dim:"ডিম", cha:"চা", taka:"টাকা", dam:"দাম", koto:"কত",
  din:"দিন", mas:"মাস", bochor:"বছর", valoachen:"ভালো আছেন", kemonachen:"কেমন আছেন", asalamualikum:"আসসালামু আলাইকুম"
};
const BN_TBL = [["kh","খ"],["gh","ঘ"],["ch","ছ"],["jh","ঝ"],["th","থ"],["dh","ধ"],["ph","ফ"],["bh","ভ"],["sh","শ"],["ng","ং"],
  ["k","ক"],["g","গ"],["j","জ"],["T","ট"],["D","ড"],["N","ণ"],["t","ত"],["d","দ"],["n","ন"],["p","প"],["f","ফ"],["b","ব"],["m","ম"],
  ["z","জ"],["r","র"],["l","ল"],["s","স"],["h","হ"],["y","য়"],["v","ভ"],["w","ও"],["x","ক্স"],["q","ক"]];
const BN_VOW = {a:"া",e:"ে",i:"ি",o:"ো",u:"ু"};
function banglish(s){
  return s.replace(/[A-Za-z]+/g, w => {
    const low = w.toLowerCase();
    if(BANGLISH[low]) return BANGLISH[low];
    let out = "", i = 0;
    while(i < low.length){
      const two = low.slice(i, i + 2);
      const pair = BN_TBL.find(x => x[0] === two);
      if(pair){ out += pair[1]; i += 2; continue; }
      const one = BN_TBL.find(x => x[0] === low[i]);
      if(one){ out += one[1]; i++; continue; }
      if(BN_VOW[low[i]] !== undefined){ out += BN_VOW[low[i]]; i++; continue; }
      out += low[i]; i++;
    }
    return out;
  });
}
const MORSE = {a:".-",b:"-...",c:"-.-.",d:"-..",e:".",f:"..-.",g:"--.",h:"....",i:"..",j:".---",k:"-.-",l:".-..",m:"--",n:"-.",o:"---",p:".--.",q:"--.-",r:".-.",s:"...",t:"-",u:"..-",v:"...-",w:".--",x:"-..-",y:"-.--",z:"--..","0":"-----","1":".----","2":"..---","3":"...--","4":"....-","5":".....","6":"-....","7":"--...","8":"---..","9":"----."};
const UNMORSE = Object.fromEntries(Object.entries(MORSE).map(([k, v]) => [v, k]));
const FANCY = {
  bold: s => [...s].map(c => {
    const i = c.codePointAt(0);
    if(i >= 65 && i <= 90) return String.fromCodePoint(0x1D400 + i - 65);
    if(i >= 97 && i <= 122) return String.fromCodePoint(0x1D41A + i - 97);
    if(i >= 48 && i <= 57) return String.fromCodePoint(0x1D7CE + i - 48);
    return c;
  }).join(""),
  circle: s => [...s].map(c => {
    const i = c.codePointAt(0);
    if(i >= 65 && i <= 90) return String.fromCodePoint(0x24B6 + i - 65);
    if(i >= 97 && i <= 122) return String.fromCodePoint(0x24D0 + i - 97);
    return c;
  }).join(""),
  double: s => [...s].map(c => {
    const i = c.codePointAt(0);
    if(i >= 65 && i <= 90) return String.fromCodePoint(0x1D538 + i - 65);
    if(i >= 97 && i <= 122) return String.fromCodePoint(0x1D552 + i - 97);
    return c;
  }).join("")
};
function utf8Bytes(str){
  const out = [];
  for(const c of str){
    const cp = c.codePointAt(0);
    if(cp < 128) out.push(cp);
    else if(cp < 2048) out.push(192 | cp >> 6, 128 | cp & 63);
    else if(cp < 65536) out.push(224 | cp >> 12, 128 | cp >> 6 & 63, 128 | cp & 63);
    else out.push(240 | cp >> 18, 128 | cp >> 12 & 63, 128 | cp >> 6 & 63, 128 | cp & 63);
  }
  return out;
}
function fmtDate(d){
  return isNaN(d) ? null : d.toLocaleDateString(lang() === "bn" ? "bn-BD" : "en-GB", { day:"numeric", month:"long", year:"numeric", weekday:"long" });
}
function parseTime(str){
  const m = /^(\d{1,2})[:.](\d{2})$/.exec(String(str).trim());
  return m ? (+m[1]) * 60 + (+m[2]) : null;
}
function parseDate(str){
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(str).trim());
  if(!m) return null;
  const d = new Date(+m[1], +m[2] - 1, +m[3]);
  return isNaN(d) ? null : d;
}
/* ---------- calculator implementations: (v) => string | [o1, o2] ---------- */
const TOOL_FN = {
  uuid: () => (typeof crypto !== "undefined" && crypto.randomUUID) ? crypto.randomUUID()
    : "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, c => {
        const r = Math.random() * 16 | 0; return (c === "x" ? r : (r & 3 | 8)).toString(16);
      }),
  pin: v => {
    const n = Math.max(4, Math.min(8, Math.round(+v.len) || 4));
    let s = ""; for(let i = 0; i < n; i++) s += Math.floor(Math.random() * 10);
    return bnDigits(s);
  },
  passphrase: v => {
    const words = ["তারা","নদী","পাখি","আকাশ","বৃষ্টি","সূর্য","পাহাড়","সমুদ্র","ফুল","গাছ","মেঘ","আলো","রাত","সকাল","বই","গান","শহর","পথ"];
    const n = Math.max(3, Math.min(8, Math.round(+v.words) || 4));
    const picks = []; for(let i = 0; i < n; i++) picks.push(words[Math.floor(Math.random() * words.length)]);
    return picks.join("-") + "-" + (10 + Math.floor(Math.random() * 90));
  },
  num2word: v => numWords(v.n, lang() === "bn"),
  lorem: v => {
    const L = ["lorem","ipsum","dolor","sit","amet","consectetur","adipiscing","elit","sed","do","eiusmod","tempor","incididunt","ut","labore","et","dolore","magna","aliqua"];
    const n = Math.max(1, Math.min(20, Math.round(+v.n) || 3));
    const paras = [];
    for(let p = 0; p < n; p++){
      const len = 28 + Math.floor(Math.random() * 24);
      const ws = []; for(let i = 0; i < len; i++) ws.push(L[Math.floor(Math.random() * L.length)]);
      paras.push(ws.join(" ").replace(/^./, c => c.toUpperCase()) + ".");
    }
    return paras.join("\n\n");
  },
  regex: v => {
    try{
      const src = String(v.p1 || "").trim();
      if(!src) return t("t100none");
      const re = new RegExp(src.includes(",") ? "[" + src.replace(/[\[\]\\]/g, "") + "]" : src, "g");
      const m = String(v.p2).match(re) || [];
      return m.length ? bnDigits(m.length) + " × " + m.slice(0, 12).join(" · ") : t("t100none");
    }catch(e){ return "❌ " + e.message; }
  },
  dps: v => {
    const m = Math.max(0, +v.p1 || 0), r = Math.max(0, +v.p2 || 0) / 1200, years = Math.max(1, +v.p3 || 1), n = years * 12;
    const total = r === 0 ? m * n : m * ((Math.pow(1 + r, n) - 1) / r) * (1 + r);
    return money(total) + " · " + t("t100deposited") + " " + money(m * n);
  },
  interest: v => {
    const P = +v.p1 || 0, r = (+v.p2 || 0) / 100, T = +v.p3 || 0;
    return [money(P * r * T), money(P * Math.pow(1 + r, T) - P)];
  },
  salary: v => {
    const income = Math.max(0, +v.p1 || 0), invest = Math.max(0, +v.p2 || 0);
    const exempt = Math.min(income, 350000 + Math.min(invest, income / 3, 1500000) * 0.03 + Math.min(invest, 1500000) * 0.10);
    const taxable = Math.max(0, income - exempt);
    const slabs = [[300000, 0], [100000, 0.10], [300000, 0.15], [400000, 0.20], [500000, 0.25], [Infinity, 0.30]];
    let left = taxable, tax = 0;
    slabs.forEach(([size, rate]) => { const part = Math.min(left, size); tax += part * rate; left -= part; });
    return [money(tax), money((income - tax) / 12)];
  },
  gold: v => {
    const price = +v.p1 || 0, vori = +v.p2 || 0, ana = +v.p3 || 0;
    return money(price * vori + price * ana / 16);
  },
  discount: v => {
    const price = +v.p1 || 0, disc = +v.p2 || 0, vat = +v.p3 || 0;
    const after = price * (1 - disc / 100);
    return [money(price - after), money(after * (1 + vat / 100))];
  },
  tip: v => {
    const bill = +v.p1 || 0, tip = +v.p2 || 0, people = Math.max(1, Math.round(+v.p3) || 1);
    const total = bill * (1 + tip / 100);
    return [money(total / people), money(total)];
  },
  land: v => {
    const n = +v.p1 || 0;
    const sqft = 435.6;                              /* 1 shotok (decimal) = 435.6 sqft */
    const per = { shotok: sqft, katha: 720, bigha: 14400, acre: 43560, hector: 107639 }[v.p2] || sqft;
    const total = n * per;
    return nf(total, 1) + " sqft · " + nf(total / 435.6, 2) + " " + t("t100shotok") + " · " +
      nf(total / 720, 2) + " " + t("t100katha") + " · " + nf(total / 14400, 2) + " " + t("t100bigha");
  },
  speed: v => {
    const d = +v.p1 || 0, h = +v.p2 || 0;
    if(!h) return "—";
    return nf(d / h, 1) + " km/h · " + nf(d / h / 3.6, 2) + " m/s";
  },
  fuel: v => {
    const d = +v.p1 || 0, mil = Math.max(0.01, +v.p2 || 1), price = +v.p3 || 0;
    const litres = d / mil;
    return money(litres * price) + " · " + nf(litres, 2) + " L";
  },
  calorie: v => {
    const w = +v.p1 || 0, h = +v.p2 || 0, a = +v.p3 || 0;
    const bmr = 10 * w + 6.25 * h - 5 * a + 5;
    return nf(bmr, 0) + " kcal · " + nf(bmr * 1.55, 0) + " " + t("t100active");
  },
  idealwt: v => {
    const h = (+v.p1 || 0) / 100;
    if(!h) return "—";
    return nf(18.5 * h * h, 1) + "–" + nf(24.9 * h * h, 1) + " kg";
  },
  dateadd: v => {
    const d = new Date(); d.setDate(d.getDate() + (Math.round(+v.p1) || 0));
    return fmtDate(d) || "—";
  },
  weekday: v => { const d = parseDate(v.p1); return d ? fmtDate(d) : t("t100baddate"); },
  leap: v => { const y = Math.round(+v.p1) || 0; return ((y % 4 === 0 && y % 100 !== 0) || y % 400 === 0) ? t("t100yes") : t("t100no"); },
  zodiac: v => {
    const m = /^(\d{1,2})[-/](\d{1,2})$/.exec(String(v.p1).trim());
    if(!m) return t("t100baddate");
    const mo = +m[1], dy = +m[2];
    const rows = [[1,20,"♑","মকর","Capricorn"],[2,19,"♒","কুম্ভ","Aquarius"],[3,21,"♓","মীন","Pisces"],[4,20,"♈","মেষ","Aries"],
      [5,21,"♉","বৃষ","Taurus"],[6,21,"♊","মিথুন","Gemini"],[7,23,"♋","কর্কট","Cancer"],[8,23,"♌","সিংহ","Leo"],
      [9,23,"♍","কন্যা","Virgo"],[10,23,"♎","তুলা","Libra"],[11,22,"♏","বৃশ্চিক","Scorpio"],[12,22,"♐","ধনু","Sagittarius"],[12,31,"♑","মকর","Capricorn"]];
    const r = rows.find(x => mo < x[0] || (mo === x[0] && dy <= x[1]));
    if(!r) return "—";
    return r[2] + " " + (lang() === "en" ? r[4] : r[3]);
  },
  gradient: v => "linear-gradient(135deg, " + (v.p1 || "#8b5cf6") + ", " + (v.p2 || "#06b6d4") + ")",
  timezone: v => {
    const h = ((+v.p1 || 0) + (+v.p2 || 0)) % 24;
    const hh = ((h % 24) + 24) % 24;
    return nf(Math.floor(hh), 0) + ":" + bnDigits(String(Math.round((hh % 1) * 60)).padStart(2, "0")) +
      " (UTC" + ((+v.p2 || 0) >= 0 ? "+" : "") + nf(+v.p2 || 0, 0) + ")";
  },
  hexbin: v => {
    const n = Math.floor(+v.p1 || 0);
    if(n < 0) return "—";
    return "0x" + n.toString(16).toUpperCase() + " · 0b" + n.toString(2);
  },
  roman: v => {
    let n = Math.floor(+v.p1 || 0);
    if(n <= 0 || n >= 4000) return "—";
    const map = [[1000,"M"],[900,"CM"],[500,"D"],[400,"CD"],[100,"C"],[90,"XC"],[50,"L"],[40,"XL"],[10,"X"],[9,"IX"],[5,"V"],[4,"IV"],[1,"I"]];
    let out = ""; map.forEach(([k, s]) => { while(n >= k){ out += s; n -= k; } });
    return out;
  },
  rgbhex: v => "#" + [v.p1, v.p2, v.p3].map(x => Math.max(0, Math.min(255, Math.round(+x || 0))).toString(16).padStart(2, "0")).join("").toUpperCase(),
  vatback: v => {
    const total = +v.p1 || 0, rate = +v.p2 || 0;
    const base = total / (1 + rate / 100);
    return [money(total - base), money(base)];
  },
  caesar: v => {
    const k = ((Math.round(+v.p2) || 0) % 26 + 26) % 26;
    return [...String(v.p1)].map(c => {
      const i = c.charCodeAt(0);
      if(i >= 65 && i <= 90) return String.fromCharCode((i - 65 + k) % 26 + 65);
      if(i >= 97 && i <= 122) return String.fromCharCode((i - 97 + k) % 26 + 97);
      return c;
    }).join("");
  },
  vigenere: v => {
    const key = String(v.p2 || "key").toLowerCase().replace(/[^a-z]/g, "") || "key";
    let ki = 0;
    return [...String(v.p1)].map(c => {
      const i = c.charCodeAt(0), k = key.charCodeAt(ki % key.length) - 97;
      if(i >= 65 && i <= 90){ ki++; return String.fromCharCode((i - 65 + k) % 26 + 65); }
      if(i >= 97 && i <= 122){ ki++; return String.fromCharCode((i - 97 + k) % 26 + 97); }
      return c;
    }).join("");
  },
  cooking: v => {
    const cup = +v.p1 || 0;
    return nf(cup * 240, 0) + " ml · " + nf(cup * 200, 0) + " g " + t("t100rice") + " · " + nf(cup * 128, 0) + " g " + t("t100flour") + " · " + bnDigits(cup * 16) + " tbsp";
  },
  shoesize: v => {
    const eu = Math.round(+v.p1) || 0;
    if(!eu) return "—";
    return "UK " + nf(eu - 33, 0) + " · US " + nf(eu - 32, 0) + " · " + nf((eu - 33) * 0.5 + 21.5, 1) + " cm";
  },
  shirtsize: v => {
    const c = +v.p1 || 0;
    return c < 36 ? "S" : c < 39 ? "M" : c < 42 ? "L" : c < 45 ? "XL" : "XXL";
  },
  daysuntil: v => {
    const d = parseDate(v.p1);
    if(!d) return t("t100baddate");
    const today = new Date(); today.setHours(0, 0, 0, 0);
    const diff = Math.round((d - today) / 86400000);
    return diff >= 0 ? nf(diff, 0) + " " + t("t100days") : nf(-diff, 0) + " " + t("t100daysago");
  },
  easypw: v => {
    const words = ["khela","bristi","alo","nodir","pakhi","megh","sonali","tara","bela","haowa"];
    const n = Math.max(2, Math.min(5, Math.round(+v.p1) || 3));
    const picks = []; for(let i = 0; i < n; i++) picks.push(words[Math.floor(Math.random() * words.length)]);
    return picks.join("") + (10 + Math.floor(Math.random() * 90)) + "!";
  },
  houseloan: v => {
    const P = +v.p1 || 0, r = (+v.p2 || 0) / 1200, n = Math.max(1, Math.round((+v.p3 || 1) * 12));
    const emi = r === 0 ? P / n : P * r * Math.pow(1 + r, n) / (Math.pow(1 + r, n) - 1);
    return money(emi) + " × " + nf(n, 0) + " " + t("t100months");
  },
  travelcost: v => money((+v.p1 || 0) * (+v.p2 || 0) * Math.max(1, Math.round(+v.p3) || 1)),
  zakat: v => money((+v.p1 || 0) * 0.025),
  fitrah: v => money((+v.p1 || 0) * (+v.p2 || 0)),
  rozalen: v => {
    const a = parseTime(v.p1), b = parseTime(v.p2);
    if(a === null || b === null || b <= a) return t("t100badtime");
    const m = b - a;
    return nf(Math.floor(m / 60), 0) + t("t100hrs") + " " + nf(m % 60, 0) + t("t100mins");
  },
  prayertimes: v => {
    const a = parseTime(v.p1), b = parseTime(v.p2);
    if(a === null || b === null || b <= a) return [t("t100badtime"), "—"];
    const m = b - a;
    return [nf(Math.floor(m / 60), 0) + t("t100hrs") + " " + nf(m % 60, 0) + t("t100mins"), nf(Math.round(m / 5), 0) + " " + t("t100mins")];
  },
  gradepct: v => {
    const got = +v.p1 || 0, total = Math.max(1, +v.p2 || 100);
    const p = got / total * 100;
    const g = p >= 80 ? "A+" : p >= 70 ? "A" : p >= 60 ? "A-" : p >= 50 ? "B" : p >= 40 ? "C" : p >= 33 ? "D" : "F";
    return g + " · " + nf(p, 1) + "%";
  },
  attendance: v => {
    const total = Math.round(+v.p1) || 0, present = Math.round(+v.p2) || 0, target = (+v.p3 || 0) / 100;
    if(!total || !target) return "—";
    if(present / total >= target) return t("t100ok") + " 👍";
    let need = 0;
    while((present + need) / (total + need) < target && need < 100000) need++;
    return bnDigits(need) + " " + t("t100classes");
  },
  dicecoin: v => {
    const n = Math.max(1, Math.min(6, Math.round(+v.p1) || 2));
    const dice = []; for(let i = 0; i < n; i++) dice.push(Math.floor(Math.random() * 6) + 1);
    const sum = dice.reduce((a, b) => a + b, 0);
    return "🎲 " + dice.join(" + ") + " = " + bnDigits(sum) + " · 🪙 " + (Math.random() < .5 ? t("t100heads") : t("t100tails"));
  },
  bingo: v => {
    const n = Math.max(1, Math.min(20, Math.round(+v.p1) || 5));
    const pool = []; for(let i = 1; i <= 75; i++) pool.push(i);
    const out = [];
    for(let i = 0; i < n; i++) out.push(pool.splice(Math.floor(Math.random() * pool.length), 1)[0]);
    return out.map(x => bnDigits(x)).join(" · ");
  },
  clock: v => nf((+v.p1 || 0) * 3600 + (+v.p2 || 0) * 60 + (+v.p3 || 0), 0) + " " + t("t100sec"),
  weeknumber: v => {
    const d = parseDate(v.p1);
    if(!d) return t("t100baddate");
    const start = new Date(d.getFullYear(), 0, 1);
    return "#" + bnDigits(Math.ceil(((d - start) / 86400000 + start.getDay() + 1) / 7));
  },
  birthdayleft: v => {
    const b = parseDate(v.p1);
    if(!b) return t("t100baddate");
    const now = new Date(); now.setHours(0, 0, 0, 0);
    let next = new Date(now.getFullYear(), b.getMonth(), b.getDate());
    if(next < now) next.setFullYear(now.getFullYear() + 1);
    return nf(Math.round((next - now) / 86400000), 0) + " " + t("t100days");
  },
  netpay: v => money((+v.p1 || 0) * (1 - (+v.p2 || 0) / 100)),
  goal: v => {
    const target = +v.p1 || 0, per = Math.max(1, +v.p2 || 1);
    return bnDigits(Math.ceil(target / per)) + " " + t("t100months");
  },
  emergency: v => money((+v.p1 || 0) * 6),
  ratio: v => {
    const a = Math.abs(+v.p1 || 0), b = Math.abs(+v.p2 || 0);
    if(!a || !b) return "—";
    const g = (x, y) => y ? g(y, x % y) : x;
    const d = g(a, b) || 1;
    return nf(a / d, 0) + " : " + nf(b / d, 0);
  },
  gcdlcm: v => {
    const a = Math.abs(Math.round(+v.p1) || 0), b = Math.abs(Math.round(+v.p2) || 0);
    if(!a || !b) return ["—", "—"];
    const g = (x, y) => y ? g(y, x % y) : x;
    const hcf = g(a, b);
    return [nf(hcf, 0), nf(a * b / hcf, 0)];
  },
  prime: v => {
    const n = Math.floor(+v.p1 || 0);
    if(n < 2) return t("t100no");
    for(let i = 2; i * i <= n; i++) if(n % i === 0) return t("t100no") + " (" + bnDigits(i) + " × " + bnDigits(n / i) + ")";
    return t("t100yes");
  },
  factors: v => {
    const n = Math.floor(+v.p1 || 0);
    if(n < 1 || n > 1e7) return "—";
    const out = [];
    for(let i = 1; i * i <= n; i++) if(n % i === 0){ out.push(i); if(i !== n / i) out.push(n / i); }
    return out.sort((a, b) => a - b).map(x => bnDigits(x)).join(", ");
  },
  fib: v => {
    const n = Math.max(1, Math.min(30, Math.round(+v.p1) || 10));
    let a = 0, b = 1;
    const out = [];
    for(let i = 0; i < n; i++){ out.push(bnDigits(a)); const nx = a + b; a = b; b = nx; }
    return out.join(", ");
  },
  table: v => {
    const n = +v.p1 || 0, upto = Math.min(20, Math.max(1, Math.round(+v.p2) || 10));
    const rows = [];
    for(let i = 1; i <= upto; i++) rows.push(nf(n, 0) + " × " + nf(i, 0) + " = " + nf(n * i, 0));
    return rows.join("\n");
  }
};
/* ---------- text implementations: (text) => string or Promise<string> ---------- */
const TOOL_TEXT = {
  md5: s => md5Hex(s),
  sha256: s => digestHex("SHA-256", s),
  sha1: s => digestHex("SHA-1", s),
  word2num: s => wordsToNum(s),
  tonum_bn: s => String(s).replace(/\d/g, d => "০১২৩৪৫৬৭৮৯"[+d]),
  tonum_en: s => String(s).replace(/[০-৯]/g, d => "০১২৩৪৫৬৭৮৯".indexOf(d)),
  banglish: s => banglish(s),
  toroman: s => romanise(s),
  tobn: s => banglish(s),
  dup: s => { const seen = new Set(); return s.split("\n").filter(l => { const k = l.trim(); if(seen.has(k)) return false; seen.add(k); return true; }).join("\n"); },
  cron: s => explainCron(s),
  jwt: s => decodeJwtTool(s),
  urlenc: s => encodeURIComponent(s),
  urldec: s => { try{ return decodeURIComponent(s); }catch(e){ return "❌ " + e.message; } },
  csvjson: s => csvToJson(s),
  teams: s => makeTeams(s),
  pwcheck: s => pwStrengthTool(s),
  morse: s => [...s.toLowerCase()].map(c => c === " " ? "/" : (c === "\n" ? "\n" : (MORSE[c] || c))).join(" "),
  unmorse: s => s.trim().split(/\s+/).map(code => (code === "/" || code === "|") ? " " : (UNMORSE[code] || "")).join("").replace(/\s+/g, " ").trim(),
  toBinary: s => utf8Bytes(s).map(b => b.toString(2).padStart(8, "0")).join(" "),
  fromBinary: s => {
    try{
      const bytes = s.trim().split(/\s+/).filter(Boolean).map(b => parseInt(b, 2));
      if(bytes.some(b => isNaN(b))) return t("t100badbin");
      return new TextDecoder().decode(new Uint8Array(bytes));
    }catch(e){ return t("t100badbin"); }
  },
  stats: s => {
    const nums = (s.match(/-?\d+(?:\.\d+)?/g) || []).map(Number);
    if(!nums.length) return t("t100nonum");
    const sum = nums.reduce((a, b) => a + b, 0);
    const sorted = nums.slice().sort((a, b) => a - b);
    const mid = sorted.length % 2 ? sorted[(sorted.length - 1) / 2] : (sorted[sorted.length / 2 - 1] + sorted[sorted.length / 2]) / 2;
    return bnDigits(nums.length) + " · " + t("t100sum") + " " + nf(sum, 2) + " · " + t("t100avg") + " " +
      nf(sum / nums.length, 2) + " · " + t("t100median") + " " + nf(mid, 2) + " · " + t("t100minmax") + " " +
      nf(sorted[0], 2) + " – " + nf(sorted[sorted.length - 1], 2);
  },
  splitx: s => {
    const total = Math.round((s.match(/-?\d+(?:\.\d+)?/g) || []).map(Number).reduce((a, b) => a + b, 0));
    if(!total) return t("t100nonum");
    const notes = [1000, 500, 200, 100, 50, 20, 10, 5, 2, 1];
    let left = total;
    const out = [];
    notes.forEach(n => { const c = Math.floor(left / n); if(c){ out.push(bnDigits(c) + " × " + bnDigits(n)); left -= c * n; } });
    return money(total) + "\n" + out.join(" · ");
  },
  fancybold: s => FANCY.bold(s),
  fancycircle: s => FANCY.circle(s),
  fancydouble: s => FANCY.double(s),
  textstats: s => {
    const words = s.trim() ? s.trim().split(/\s+/).length : 0;
    const chars = [...s].length;
    const letters = (s.match(/[A-Za-z\u0980-\u09FF]/g) || []).length;
    const digits = (s.match(/\d/g) || []).length;
    const sentences = s.trim() ? (s.match(/[.!?।]+/g) || []).length || 1 : 0;
    const paras = s.trim() ? s.split(/\n\s*\n/).filter(x => x.trim()).length : 0;
    return bnDigits(words) + " " + t("t100words") + " · " + bnDigits(chars) + " " + t("t100chars") + " · " +
      bnDigits(letters) + " " + t("t100letters") + " · " + bnDigits(digits) + " " + t("t100digits") + " · " +
      bnDigits(sentences) + " " + t("t100sentences") + " · " + bnDigits(paras) + " " + t("t100paras");
  },
  palindrome: s => {
    const c = s.toLowerCase().replace(/[^a-z0-9\u0980-\u09FF]/g, "");
    if(!c) return t("t100nonum");
    return [...c].reverse().join("") === c ? t("t100yes") : t("t100no");
  },
  anagram: s => {
    const parts = s.split(/[\n,|]+/).map(x => x.toLowerCase().replace(/[^a-z\u0980-\u09FF]/g, "")).filter(Boolean);
    if(parts.length < 2) return t("t100two");
    const key = w => [...w].sort().join("");
    return key(parts[0]) === key(parts[1]) ? t("t100yes") : t("t100no");
  },
  emailcheck: s => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(s.trim()) ? t("t100yes") : t("t100no"),
  mobilecheck: s => /^(?:\+?88)?01[3-9]\d{8}$/.test(s.replace(/[\s-]/g, "")) ? t("t100yes") : t("t100no"),
  nidcheck: s => /^\d{10}$|^\d{13}$|^\d{17}$/.test(s.replace(/[\s-]/g, "")) ? t("t100yes") : t("t100no"),
  invoice: s => {
    const lines = s.split("\n").map(l => l.trim()).filter(Boolean);
    if(!lines.length) return t("t100nonum");
    let total = 0;
    const rows = lines.map(l => {
      const nums = (l.match(/\d+(?:\.\d+)?/g) || []).map(Number);
      let amt = 0;
      if(nums.length >= 2) amt = nums[nums.length - 2] * nums[nums.length - 1];
      else if(nums.length === 1) amt = nums[0];
      total += amt;
      return l + " → " + money(amt);
    });
    return rows.join("\n") + "\n\n" + t("t100subtotal") + ": " + money(total) +
      " · VAT " + t("t100vat") + ": " + money(total * 0.05) + " · " + t("t100total") + ": " + money(total * 1.05);
  },
  cgpa: s => {
    const pairs = [...s.matchAll(/(A\+|A-|A|B\+|B-|B|C\+|C-|C|D|F)\s*[,\/:]?\s*(\d+(?:\.\d+)?)?/gi)];
    const P = {"A+":5,"A":4,"A-":3.5,"B+":3.25,"B":3,"B-":2.75,"C+":2.5,"C":2,"C-":1.75,"D":1,"F":0};
    let pts = 0, cr = 0;
    pairs.forEach(m => {
      const g = m[1].toUpperCase(), c = m[2] === undefined ? 1 : +m[2];
      if(P[g] !== undefined){ pts += P[g] * c; cr += c; }
    });
    if(!cr) return t("t100nograde");
    return "CGPA " + nf(pts / cr, 2) + " / 5.00 · " + bnDigits(cr) + " " + t("t100credits");
  },
  upper: s => s.toUpperCase(),
  lower: s => s.toLowerCase(),
  title: s => s.toLowerCase().replace(/(^|\s)(\S)/g, (m, a, b) => a + b.toUpperCase()),
  sentence: s => s.toLowerCase().replace(/(^\s*|[.!?।]\s+)([a-z\u0980-\u09FF])/g, (m, a, b) => a + b.toUpperCase())
};
function wordsToNum(str){
  const EN = {zero:0,one:1,two:2,three:3,four:4,five:5,six:6,seven:7,eight:8,nine:9,ten:10,eleven:11,twelve:12,thirteen:13,fourteen:14,fifteen:15,sixteen:16,seventeen:17,eighteen:18,nineteen:19,twenty:20,thirty:30,forty:40,fifty:50,sixty:60,seventy:70,eighty:80,ninety:90};
  const MULT = {hundred:100,thousand:1000,lakh:100000,lac:100000,crore:10000000,million:1000000,billion:1000000000};
  const toks = str.toLowerCase().replace(/,/g, " ").split(/\s+/).filter(Boolean);
  if(toks.some(x => /^\d+(\.\d+)?$/.test(x)) && !toks.some(x => EN[x] !== undefined || MULT[x])) return toks.join(" ");
  let total = 0, cur = 0, seen = false;
  toks.forEach(w => {
    if(EN[w] !== undefined){ cur += EN[w]; seen = true; }
    else if(MULT[w] !== undefined){
      seen = true;
      if(MULT[w] === 100) cur = (cur || 1) * 100;
      else { total += (cur || 1) * MULT[w]; cur = 0; }
    } else if(w === "and" || w === "minus"){ /* skip */ }
  });
  if(!seen) return t("t100nonum");
  return bnDigits(total + cur);
}
function explainCron(s){
  const p = s.trim().split(/\s+/);
  if(p.length < 5) return t("t100cron5");
  const [mi, hr, dom, mon, dow] = p;
  const every = t("t100every");
  const w = (v, unit) => v === "*" ? every + " " + unit
    : v.startsWith("*/") ? every + " " + bnDigits(v.slice(2)) + " " + unit
    : v.includes(",") ? v.split(",").map(x => bnDigits(x)).join(", ") + " " + unit
    : bnDigits(v) + " " + unit;
  const parts = [w(mi, t("t100min")), w(hr, t("t100hour"))];
  if(dom !== "*") parts.push(t("t100dayofmonth") + " " + bnDigits(dom));
  if(mon !== "*") parts.push(t("t100month") + " " + bnDigits(mon));
  if(dow !== "*") parts.push(t("t100weekday") + " " + bnDigits(dow));
  return parts.join(" · ");
}
function decodeJwtTool(tok){
  const parts = tok.trim().split(".");
  if(parts.length < 2) return t("t100badjwt");
  const dec = p => {
    try{
      const pad = p + "=".repeat((4 - p.length % 4) % 4);
      const json = b64dec(pad.replace(/-/g, "+").replace(/_/g, "/"));
      return JSON.stringify(JSON.parse(json), null, 2);
    }catch(e){ return t("t100badjwt"); }
  };
  return t("t100header") + ":\n" + dec(parts[0]) + "\n\n" + t("t100payload") + ":\n" + dec(parts[1]);
}
function csvToJson(s){
  const rows = s.trim().split(/\r?\n/).map(r => {
    const cells = []; let cur = "", q = false;
    for(const ch of r){
      if(ch === '"') q = !q;
      else if(ch === "," && !q){ cells.push(cur.trim()); cur = ""; }
      else cur += ch;
    }
    cells.push(cur.trim());
    return cells;
  }).filter(r => r.some(c => c));
  if(rows.length < 2) return "[]";
  const head = rows[0];
  const out = rows.slice(1).map(r => {
    const o = {};
    head.forEach((h, i) => o[h] = r[i] === undefined ? "" : r[i]);
    return o;
  });
  return JSON.stringify(out, null, 2);
}
function makeTeams(s){
  const names = s.split(/[\n,]+/).map(x => x.trim()).filter(Boolean);
  if(names.length < 2) return t("t100two");
  for(let i = names.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); const tmp = names[i]; names[i] = names[j]; names[j] = tmp; }
  const half = Math.ceil(names.length / 2);
  return "🔵 " + names.slice(0, half).join(", ") + "\n🔴 " + names.slice(half).join(", ");
}
function pwStrengthTool(s){
  let score = 0;
  if(s.length >= 8) score++;
  if(s.length >= 14) score++;
  if(/[a-z]/.test(s) && /[A-Z]/.test(s)) score++;
  if(/\d/.test(s)) score++;
  if(/[^A-Za-z0-9]/.test(s)) score++;
  const label = score >= 4 ? t("pwStrong") : score >= 2 ? t("pwOkay") : t("pwWeak");
  return label + " · " + nf(score * 20, 0) + "%";
}
function digestHex(alg, str){
  try{
    if(!(crypto && crypto.subtle && crypto.subtle.digest)) return t("t100nohash");
    const bytes = new Uint8Array(utf8Bytes(str));
    return crypto.subtle.digest(alg, bytes).then(buf => [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, "0")).join(""));
  }catch(e){ return t("t100nohash"); }
}
/* ---------- MD5 (RFC 1321), UTF-8 safe ---------- */
function md5Hex(str){
  const bytes = utf8Bytes(str);
  const bl = bytes.length * 8;
  const words = [];
  for(let i = 0; i < bytes.length; i += 4) words.push(bytes[i] | (bytes[i+1] << 8) | (bytes[i+2] << 16) | (bytes[i+3] << 24));
  words[bytes.length >> 2] |= 0x80 << ((bytes.length % 4) * 8);
  words[(((bytes.length + 8) >> 6) * 16) + 14] = bl;
  const add = (a, b) => (a + b) | 0;
  const rot = (x, c) => (x << c) | (x >>> (32 - c));
  let a = 1732584193, b = -271733879, c = -1732584194, d = 271733878;
  const F = (x, y, z) => (x & y) | (~x & z), G = (x, y, z) => (x & z) | (y & ~z),
        H = (x, y, z) => x ^ y ^ z, I = (x, y, z) => y ^ (x | ~z);
  const S = [7,12,17,22,7,12,17,22,7,12,17,22,7,12,17,22,5,9,14,20,5,9,14,20,5,9,14,20,5,9,14,20,
             4,11,16,23,4,11,16,23,4,11,16,23,4,11,16,23,6,10,15,21,6,10,15,21,6,10,15,21,6,10,15,21];
  const K = [];
  for(let i = 0; i < 64; i++) K.push(Math.floor(Math.abs(Math.sin(i + 1)) * 4294967296) | 0);
  for(let i = 0; i < words.length; i += 16){
    const oa = a, ob = b, oc = c, od = d;
    for(let j = 0; j < 64; j++){
      let f, g;
      if(j < 16){ f = F(b, c, d); g = j; }
      else if(j < 32){ f = G(b, c, d); g = (5 * j + 1) % 16; }
      else if(j < 48){ f = H(b, c, d); g = (3 * j + 5) % 16; }
      else { f = I(b, c, d); g = (7 * j) % 16; }
      const tmp = d;
      d = c; c = b;
      b = add(b, rot(add(add(a, f), add(K[j], words[i + g] || 0)), S[j]));
      a = tmp;
    }
    a = add(a, oa); b = add(b, ob); c = add(c, oc); d = add(d, od);
  }
  return [a, b, c, d].map(n => {
    let hex = "";
    for(let i = 0; i < 4; i++) hex += ((n >>> (i * 8 + 4)) & 15).toString(16) + ((n >>> (i * 8)) & 15).toString(16);
    return hex;
  }).join("");
}
/* ---------- generic pane renderer ---------- */
function buildToolBody(meta){
  const box = $("tmDynamic");
  if(!box) return;
  box.innerHTML = "";
  if(meta.kind === "text"){
    box.innerHTML = '<textarea id="tmText" rows="6" data-no-i18n placeholder="' + esc(t("t100e")) + '"></textarea>' +
      '<div class="tm-btns">' + meta.btns.map(b =>
        '<button class="mini-btn" data-tx="' + b[1] + '">' + esc(b[0]) + '</button>').join("") + '</div>' +
      '<div class="tool-textout" id="tmResult" data-no-i18n></div>';
    box.querySelectorAll("[data-tx]").forEach(btn => btn.onclick = () => {
      const fn = TOOL_TEXT[btn.dataset.tx];
      let out;
      try{ out = fn ? fn($("tmText").value) : ""; }catch(e){ out = "❌ " + e.message; }
      const print = val => { $("tmResult").textContent = (val === undefined || val === null || val === "") ? "—" : String(val); };
      if(out && typeof out.then === "function") out.then(print).catch(e => print("❌ " + e.message));
      else print(out);
    });
    return;
  }
  const ins = meta.inputs || [];
  box.innerHTML = ins.map(i => {
    const label = esc(tl(meta.id, i.id));
    const val = (TOOL_DEFAULTS[meta.id] || {})[i.id] || "";
    if(i.type === "select")
      return '<div class="p-field"><label>' + label + '</label><select data-in="' + i.id + '" class="t-select">' +
        i.opts.map(o => '<option value="' + o[0] + '"' + (val === o[0] ? " selected" : "") + '>' +
          esc(lang() === "en" ? (LABEL_EN[o[1]] || o[1]) : o[1]) + '</option>').join("") +
        '</select></div>';
    const type = i.type === "date" ? "date" : "text";
    return '<div class="p-field"><label>' + label + '</label><input type="' + type + '" data-in="' + i.id + '" value="' + esc(val) + '"></div>';
  }).join("") +
  '<div class="tool-results" id="tmOuts">' + (meta.outs || []).map(o =>
    '<div class="tool-out-row"><small>' + esc(tl(meta.id, o)) + '</small><b data-out="' + o + '" data-no-i18n>—</b></div>').join("") + '</div>' +
  (ins.length ? '' : '<button class="mini-btn" id="tmRun" style="width:100%">' + esc(t("t100again")) + '</button>');
  const run = () => {
    const v = {};
    box.querySelectorAll("[data-in]").forEach(i => v[i.dataset.in] = i.value);
    const fn = TOOL_FN[meta.fn];
    let out = "—";
    try{ out = fn ? fn(v) : "—"; }catch(e){ out = "❌ " + e.message; }
    const cells = [...box.querySelectorAll("[data-out]")];
    if(Array.isArray(out)){
      cells.forEach((c, i) => c.textContent = (out[i] === undefined || out[i] === "") ? "—" : String(out[i]));
    } else if(meta.outs && meta.outs.length > 1){
      const parts = String(out).split("|");
      cells.forEach((c, i) => c.textContent = (parts[i] === undefined ? "—" : parts[i].trim()));
    } else if(cells.length){
      cells[0].textContent = (out === "" || out === undefined || out === null) ? "—" : String(out);
    }
    const g = box.querySelector("#tmGrad");
    if(g && meta.id === "gradient") g.style.background = String(out);
  };
  box.querySelectorAll("[data-in]").forEach(i => { i.addEventListener("input", run); i.addEventListener("change", run); });
  if($("tmRun")) $("tmRun").onclick = run;
  run();
}
