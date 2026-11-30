# -*- coding: utf-8 -*-
import io, json, sys
sys.path.insert(0, "tools")
from _en import EN

T = json.load(io.open("_tools.json", encoding="utf-8"))
SPECS = json.load(io.open("_specs2.json", encoding="utf-8"))
LABELS = json.load(io.open("_labels.json", encoding="utf-8"))
DEFAULTS = json.load(io.open("_defaults.json", encoding="utf-8"))

LABEL_EN = {
"শতক":"shotok","কাঠা":"katha","বিঘা":"bigha","একর":"acre","হেক্টর":"hectare",
"B":"B","CSS":"CSS","EU সাইজ":"EU size","G":"G","HEX":"HEX","PIN":"PIN","R":"R","VAT":"VAT","VAT %":"VAT %",
"অনুপাত":"Ratio","আইডিয়াল ওজন":"Ideal weight","আনুমানিক":"Approx.","আরও লাগবে":"More needed","আসল (৳)":"Principal (৳)",
"আসল দাম":"Base price","উচ্চতা (cm)":"Height (cm)","উপস্থিত":"Present","ঋণ (৳)":"Loan (৳)","একক":"Unit","ওজন (kg)":"Weight (kg)",
"কত আনা":"Ana","কত কাপ":"Cups","কত ঘর":"Shift","কত ডাইস":"Dice","কত ডিজিট":"Digits","কত নাম্বার":"How many","কত পর্যন্ত":"Up to",
"কত প্যারা":"Paragraphs","কত বছর":"Years","কত ভরি":"Vori","কত শব্দ":"Words","কতজন":"People","কতটা":"How many","কথায়":"In words",
"কর (৳)":"Tax (৳)","কর্তন %":"Deduction %","কী":"Key","কোন সংখ্যা":"Number","ক্যালরি/দিন":"kcal/day","গতি":"Speed","গসাগু":"GCD",
"গুণনীয়ক":"Factors","গোপন লেখা":"Cipher text","গ্রস (৳)":"Gross (৳)","গ্রেড":"Grade","ঘণ্টা":"Hours","ঘণ্টা এখন (UTC)":"Hour now (UTC)",
"চক্রবৃদ্ধি":"Compound","ছাড়":"Discount","ছাড় %":"Discount %","জনপ্রতি (৳)":"Per person (৳)","জনসংখ্যা":"People",
"জন্মতারিখ (MM-DD)":"Birthday (MM-DD)","জন্মতারিখ (YYYY-MM-DD)":"Birthday (YYYY-MM-DD)","জোন":"Zone","টার্গেট %":"Target %",
"টিকিট (৳/km)":"Fare (৳/km)","টিপ %":"Tip %","টেক্সট":"Text","তারিখ":"Date","তারিখ (YYYY-MM-DD)":"Date (YYYY-MM-DD)",
"দাম (৳)":"Price (৳)","দিন":"Days","দিনের দৈর্ঘ্য":"Day length","দূরত্ব (km)":"Distance (km)","দ্বিতীয়":"Second","নামতা":"Table",
"নাম্বার":"Numbers","পাসওয়ার্ড":"Password","পাসফ্রেজ":"Passphrase","প্যাটার্ন":"Pattern","প্রতি ওয়াক্ত":"Per prayer","প্রতিজনে":"Per person",
"প্রথম":"First","প্রাপ্ত নম্বর":"Marks got","ফজর (HH:MM)":"Fajr (HH:MM)","ফলাফল":"Result","ফান্ড":"Fund","বছর":"Years","বয়স":"Age",
"বাকি":"Left","বার":"Weekday","বার্ষিক %":"Annual %","বার্ষিক আয় (৳)":"Yearly income (৳)","বার্ষিক সুদ %":"Yearly interest %",
"বিনিয়োগ/রিবেট (৳)":"Investment/rebate (৳)","বিল (৳)":"Bill (৳)","বুক (inch)":"Chest (inch)","ভরির দাম (৳)":"Price per vori (৳)",
"মাইলেজ (km/L)":"Mileage (km/L)","মাগরিব (HH:MM)":"Maghrib (HH:MM)","মান":"Amount","মাসিক":"Monthly","মাসিক খরচ (৳)":"Monthly expense (৳)",
"মাসিক জমা (৳)":"Monthly deposit (৳)","মাসিক হাতে":"Monthly net","মিনিট":"Minutes","মোট":"Total","মোট ক্লাস":"Total classes",
"মোট খরচ":"Total cost","মোট জমা":"Maturity","মোট দাম":"Total price","মোট দাম (৳)":"Total (৳)","মোট নম্বর":"Total marks",
"মোট সম্পদ (৳)":"Total assets (৳)","মোট সেকেন্ড":"Total seconds","যাকাত":"Zakat","রঙ ১":"Colour 1","রঙ ২":"Colour 2","রাশি":"Sign",
"রূপান্তর":"Converted","রোজার দৈর্ঘ্য":"Fast length","রোমান":"Roman","লক্ষ্য (৳)":"Goal (৳)","লসাগু":"LCM","লাগবে":"Needed",
"লিটারের দাম (৳)":"Price/L (৳)","লেখা":"Text","শেষ দাম":"Final price","সংখ্যা":"Number","সংখ্যা ১":"Number 1","সংখ্যা ২":"Number 2",
"সপ্তাহ":"Week","সময়":"Time","সময় (ঘণ্টা)":"Time (hours)","সরল সুদ":"Simple interest","সাইজ":"Size","সাল":"Year","সিরিজ":"Series",
"সুদ %":"Interest %","সেকেন্ড":"Seconds","হাতে":"Take-home"
}
BN_FIX = {"tn_lorem": "লোরেম ইপসাম", "tn_csvjson": "টেবিল → JSON", "td_roman": "সাল → রোমান অঙ্ক", "td_caseconv": "বড় হাত · ছোট হাত · শিরোনাম · বাক্য"}
EN_FIX = {"td_banglish": "amar nam sani → Bangla script", "td_bnnum": "Bangla digits ⇄ English digits", "tn_lorem": "Lorem Ipsum", "tn_csvjson": "Table → JSON", "td_roman": "Year → Roman numerals", "td_caseconv": "UPPER · lower · Title · Sentence"}

missing = sorted({v for d in LABELS.values() for v in d.values()} - set(LABEL_EN))
assert not missing, missing

expr = io.open("_engine_head.js", encoding="utf-8").read()
# 1) raw-array literals -> encodeURIComponent payloads (keeps symbols, dodges script-parse quirks)
import re
for marker in ("TOOL_SPECS", "TOOL_LABELS", "TOOL_DEFAULTS", "LABEL_EN"):
    pass
expr = expr.replace("const TOOL_SPECS = __SPECS__;", "const TOOL_SPECS = JSON.parse(decodeURIComponent(\"__SPECS__\"));")
expr = expr.replace("const TOOL_LABELS = __LABELS__;", "const TOOL_LABELS = JSON.parse(decodeURIComponent(\"__LABELS__\"));")
expr = expr.replace("const TOOL_DEFAULTS = __DEFAULTS__;", "const TOOL_DEFAULTS = JSON.parse(decodeURIComponent(\"__DEFAULTS__\"));")
expr = expr.replace("const LABEL_EN = __LABEL_EN__;", "const LABEL_EN = JSON.parse(decodeURIComponent(\"__LABEL_EN__\"));")
def enc(o):
    return __import__("urllib.parse", fromlist=["quote"]).quote(json.dumps(o, ensure_ascii=False, separators=(",", ":")), safe="-_.!~*'()")
expr = expr.replace("__SPECS__", enc(SPECS))
expr = expr.replace("__LABELS__", enc(LABELS))
expr = expr.replace("__DEFAULTS__", enc(DEFAULTS))
expr = expr.replace("__LABEL_EN__", enc(LABEL_EN))

BTN_BN = {"md5":"MD5","sha256":"SHA-256","sha1":"SHA-1","word2num":"সংখ্যায়","tonum_bn":"→ বাংলা","tonum_en":"→ ইংরেজি",
"banglish":"বাংলায়","toroman":"→ রোমান","tobn":"→ বাংলা","dup":"সরাও","cron":"ব্যাখ্যা","jwt":"ডিকোড","urlenc":"এনকোড",
"urldec":"ডিকোড","csvjson":"JSON বানাও","teams":"দল বানাও","pwcheck":"শক্তি","morse":"মোর্সে","unmorse":"লেখায়",
"toBinary":"বাইনারি","fromBinary":"লেখায়","stats":"হিসাব","splitx":"খুচরা","fancybold":"মোটা","fancycircle":"গোল",
"fancydouble":"ডাবল","textstats":"হিসাব","palindrome":"চেক","anagram":"চেক","emailcheck":"চেক","mobilecheck":"চেক",
"nidcheck":"চেক","invoice":"হিসাব","cgpa":"হিসাব","upper":"বড় হাত","lower":"ছোট হাত","title":"শিরোনাম","sentence":"বাক্য"}
BTN_EN = {"md5":"MD5","sha256":"SHA-256","sha1":"SHA-1","word2num":"To digits","tonum_bn":"→ Bangla","tonum_en":"→ English",
"banglish":"To Bangla","toroman":"→ Roman","tobn":"→ Bangla","dup":"Remove","cron":"Explain","jwt":"Decode","urlenc":"Encode",
"urldec":"Decode","csvjson":"Make JSON","teams":"Make teams","pwcheck":"Strength","morse":"To Morse","unmorse":"To text",
"toBinary":"To binary","fromBinary":"To text","stats":"Calculate","splitx":"Break down","fancybold":"Bold","fancycircle":"Circle",
"fancydouble":"Double","textstats":"Calculate","palindrome":"Check","anagram":"Check","emailcheck":"Check","mobilecheck":"Check",
"nidcheck":"Check","invoice":"Calculate","cgpa":"Calculate","upper":"UPPER","lower":"lower","title":"Title","sentence":"Sentence"}
keys = sorted({b[1] for t in T if t["kind"] == "text" for b in t["btns"]})
assert set(keys) == set(BTN_BN) == set(BTN_EN), (set(keys) ^ set(BTN_BN), set(keys) ^ set(BTN_EN))
expr += "\nconst BTN_BN = " + json.dumps(BTN_BN, ensure_ascii=False) + ";\nconst BTN_EN = " + json.dumps(BTN_EN, ensure_ascii=False) + ";\n"
# 2) button labels come from BTN_* so both languages are covered
expr = expr.replace("""meta.btns.map(b =>
        '<button class="mini-btn" data-tx="' + b[1] + '">' + esc(b[0]) + '</button>').join("")""",
"""meta.btns.map(b =>
        '<button class="mini-btn" data-tx="' + b[1] + '">' + esc((lang() === "en" ? BTN_EN : BTN_BN)[b[1]] || b[0]) + '</button>').join("")""")
io.open("_engine.js", "w", encoding="utf-8").write(expr)

# 3) dictionary fragment
GEN_BN = {"t100a":"শেষ","t100b":"কপি হয়েছে","t100c":"টুল","t100d":"কিছু পাওয়া যায়নি","t100e":"এখানে লেখো…",
"t100again":"🎲 আবার","t100none":"কিছু পাওয়া যায়নি","t100deposited":"জমা","t100shotok":"শতক","t100katha":"কাঠা",
"t100bigha":"বিঘা","t100rice":"চাল","t100flour":"আটা","t100active":"মাঝারি সক্রিয়তায়","t100baddate":"❌ তারিখ ঠিক না",
"t100badtime":"❌ সময় ঠিক না","t100days":"দিন","t100daysago":"দিন আগে","t100months":"মাস","t100classes":"ক্লাস",
"t100ok":"ঠিক আছে","t100yes":"হ্যাঁ ✅","t100no":"না ❌","t100heads":"হেড","t100tails":"টেইল","t100words":"শব্দ",
"t100chars":"অক্ষর","t100letters":"বর্ণ","t100digits":"সংখ্যা","t100sentences":"বাক্য","t100paras":"প্যারা",
"t100nonum":"কোনো সংখ্যা পাইনি","t100sum":"যোগফল","t100avg":"গড়","t100median":"মধ্যক","t100minmax":"সর্বনিম্ন–সর্বোচ্চ",
"t100subtotal":"সাবটোটাল","t100vat":"ভ্যাট ৫%","t100total":"সর্বমোট","t100credits":"ক্রেডিট","t100nograde":"গ্রেড পাওয়া যায়নি",
"t100two":"দুটো জিনিস লাগবে","t100badbin":"❌ বাইনারি ঠিক না","t100badjwt":"❌ টোকেন ঠিক না","t100header":"হেডার","t100payload":"পেলোড",
"t100cron5":"৫ ঘরের ক্রন লাগবে (মিনিট ঘণ্টা দিন মাস বার)","t100every":"প্রতি","t100min":"মিনিট","t100hour":"ঘণ্টা",
"t100dayofmonth":"মাসের দিন","t100month":"মাস","t100weekday":"বার","t100hrs":"ঘ","t100mins":"মি","t100sec":"সে","t100nohash":"❌ এই ব্রাউজারে হ্যাশ চলে না"}
GEN_EN = {"t100a":"end","t100b":"copied","t100c":"tools","t100d":"nothing found","t100e":"Write here…",
"t100again":"🎲 Again","t100none":"nothing found","t100deposited":"deposited","t100shotok":"shotok","t100katha":"katha",
"t100bigha":"bigha","t100rice":"rice","t100flour":"flour","t100active":"at moderate activity","t100baddate":"❌ bad date",
"t100badtime":"❌ bad time","t100days":"days","t100daysago":"days ago","t100months":"months","t100classes":"classes",
"t100ok":"on track","t100yes":"Yes ✅","t100no":"No ❌","t100heads":"heads","t100tails":"tails","t100words":"words",
"t100chars":"characters","t100letters":"letters","t100digits":"digits","t100sentences":"sentences","t100paragraphs":"paragraphs",
"t100paras":"paragraphs","t100nonum":"no numbers found","t100sum":"sum","t100avg":"average","t100median":"median",
"t100minmax":"min–max","t100subtotal":"Subtotal","t100vat":"VAT 5%","t100total":"Grand total","t100credits":"credits",
"t100nograde":"no grades found","t100two":"need two items","t100badbin":"❌ bad binary","t100badjwt":"❌ bad token",
"t100header":"Header","t100payload":"Payload","t100cron5":"cron needs 5 fields (min hour day month weekday)",
"t100every":"every","t100min":"minute","t100hour":"hour","t100dayofmonth":"day of month","t100month":"month",
"t100weekday":"weekday","t100hrs":"h","t100mins":"m","t100sec":"s","t100nohash":"❌ hashing unavailable in this browser"}
extra_bn = dict(GEN_BN); extra_en = dict(GEN_EN)
for tid, pair in EN.items():
    # names/descriptions: bangla from the spec source, english from _en.py
    bn_name = next(t["n"] for t in T if t["id"] == tid)
    bn_desc = next(t["d"] for t in T if t["id"] == tid)
    extra_bn["tn_" + tid] = bn_name; extra_bn["td_" + tid] = bn_desc
    extra_en["tn_" + tid] = pair[0];  extra_en["td_" + tid] = pair[1]
for k, v in BN_FIX.items(): extra_bn[k] = v
for k, v in EN_FIX.items(): extra_en[k] = v
def lines(d, indent="    "):
    out = []
    for k, v in d.items():
        out.append(indent + k + ":" + json.dumps(v, ensure_ascii=False))
    return ",\n".join(out)
# drop keys added only by mistake (keeps bn/en parity)
for k in ("t100paragraphs",):
    extra_bn.pop(k, None); extra_en.pop(k, None)
io.open("_dict_bn.txt", "w", encoding="utf-8").write(lines(extra_bn))
io.open("_dict_en.txt", "w", encoding="utf-8").write(lines(extra_en))
print("dict keys:", len(extra_bn), len(extra_en), "| engine bytes:", len(expr))
