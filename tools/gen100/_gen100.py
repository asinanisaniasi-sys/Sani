# -*- coding: utf-8 -*-
"""Generates the declarative tool table (specs) + dictionary entries + markup wiring."""
import io, json, re

# ---------------------------------------------------------------- specs
# kind: calc = inputs + live outputs, text = textarea + action buttons, panel = custom body html
P1 = ('p1','সংখ্যা ১')      # numeric first input
P2 = ('p2','সংখ্যা ২')
P3 = ('p3','সংখ্যা ৩')
TX = ('p1','আগের সংখ্যা')
TX2= ('p2','পরের সংখ্যা')

def in_(*items): return [list(x) for x in items]

TOOLS = []
def T(id, ic, n, d, kind, **kw):
    TOOLS.append(dict(id=id, ic=ic, n=n, d=d, kind=kind, **kw))

# --- 18..30 text / generator ---
T("md5","#️⃣","MD5 হ্যাশ","লেখার MD5 ফিঙ্গারপ্রিন্ট","text",
  btns=[["MD5","md5"]])
T("sha256","🔒","SHA-256 হ্যাশ","নিরাপদ হ্যাশ তৈরি","text", btns=[["SHA-256","sha256"],["SHA-1","sha1"]])
T("uuid","🆔","UUID তৈরি","ইউনিক আইডি (v4)","calc", inputs=[], out=[["result","ফলাফল"]], fn="uuid")
T("pin","🔢","PIN তৈরি","৪–৮ ডিজিটের PIN","calc", inputs=[["len","কত ডিজিট",4,4,8],[["num","শুধু সংখ্যা",True]]][:1],
  out=[["result","PIN"]], fn="pin")
T("passphrase","🗝️","পাসফ্রেজ","মনে রাখা সহজ শক্ত পাসওয়ার্ড","calc", inputs=[["words","কত শব্দ",4,3,8]], out=[["result","পাসফ্রেজ"]], fn="passphrase")
T("num2word","🔤","সংখ্যা → কথা","১২৩ = একশ তেইশ","calc", inputs=[["n","সংখ্যা",123]], out=[["result","কথায়"]], fn="num2word")
T("word2num","🔟","কথা → সংখ্যা","একশ তেইশ = ১২৩","text", btns=[["সংখ্যায় বদলাও","word2num"]])
T("bnnum","🔁","বাংলা ⇄ ইংরেজি সংখ্যা","০১২ ⇄ 012","text", btns=[["→ বাংলা","tonum_bn"],["→ ইংরেজি","tonum_en"]])
T("banglish","⌨️","Banglish → বাংলা","amar nam sani → আমার নাম সানি","text", btns=[["বাংলায় লেখো","banglish"]])
T("translit","🔀","বাংলা ⇄ রোমান","বাংলা → bangla (ফোনেটিক)","text", btns=[["→ রোমান","toroman"],["→ বাংলা","tobn"]])
T("lorem","📄","Lorem Ipsum","ডেমো টেক্সট","calc", inputs=[["n","কত প্যারা",3,1,20]], out=[["result","টেক্সট"]], fn="lorem")
T("dup","🧹","ডুপ্লিকেট বাদ","তালিকা থেকে ডুপ্লিকেট সরাও","text", btns=[["সরাও","dup"]])
T("regex","🔍","Regex টেস্টার","প্যাটার্ন মিলিয়ে দেখো","calc", inputs=[["p1","প্যাটার্ন","\\d+"],["p2","লেখা","Order 123, item 45"]], out=[["result","ফলাফল"]], fn="regex")
T("cron","⏰","Cron ব্যাখ্যা","*/15 * * * * মানে কী","text", btns=[["ব্যাখ্যা করো","cron"]])

# --- 31..40 calculators ---
T("dps","🏦","DPS / সঞ্চয়","মাসিক জমা → মোট কত হবে","calc",
  inputs=[["p1","মাসিক জমা (৳)",2000],["p2","বার্ষিক সুদ %",7.5],["p3","কত বছর",5]], out=[["result","মোট জমা"]], fn="dps")
T("interest","💹","সুদ হিসাব","সরল ও চক্রবৃদ্ধি সুদ","calc",
  inputs=[["p1","আসল (৳)",10000],["p2","বার্ষিক %",8],["p3","কত বছর",3]], out=[["o1","সরল সুদ"],["o2","চক্রবৃদ্ধি"]], fn="interest")
T("salary","💼","বেতন → ট্যাক্স","বাংলাদেশের আয়কর হিসাব (সরল)","calc",
  inputs=[["p1","বার্ষিক আয় (৳)",600000],["p2","বিনিয়োগ/রিবেট (৳)",0]], out=[["o1","কর (৳)"],["o2","মাসিক হাতে"]], fn="salary")
T("gold","👑","সোনার দাম","ভরি/আনা/গ্রাম হিসাব","calc",
  inputs=[["p1","ভরির দাম (৳)",150000],["p2","কত ভরি",1],["p3","কত আনা",0]], out=[["result","মোট দাম"]], fn="gold")
T("discount","🏷️","ডিসকাউন্ট ও VAT","ছাড়ের পর দাম","calc",
  inputs=[["p1","দাম (৳)",1500],["p2","ছাড় %",20],["p3","VAT %",5]], out=[["o1","ছাড়"],["o2","শেষ দাম"]], fn="discount")
T("tip","🍽️","টিপ হিসাব","সার্ভিস চার্জ","calc",
  inputs=[["p1","বিল (৳)",1000],["p2","টিপ %",10],["p3","কতজন",2]], out=[["o1","প্রতিজনে"],["o2","মোট"]], fn="tip")
T("land","🌾","জমির হিসাব","শতক · কাঠা · বিঘা · একর","calc",
  inputs=[["p1","মান",1],["p2","একক","shotok"]], out=[["result","রূপান্তর"]], fn="land")
T("speed","🚗","গতি · দূরত্ব · সময়","তিনটার যেকোনো একটা বের করো","calc",
  inputs=[["p1","দূরত্ব (km)",120],["p2","সময় (ঘণ্টা)",2]], out=[["result","গতি"]], fn="speed")
T("fuel","⛽","জ্বালানি খরচ","কিলোমিটারে খরচ","calc",
  inputs=[["p1","দূরত্ব (km)",200],["p2","মাইলেজ (km/L)",15],["p3","লিটারের দাম (৳)",125]], out=[["result","মোট খরচ"]], fn="fuel")
T("calorie","🍎","ক্যালরি (BMR)","দিনে কত ক্যালরি দরকার","calc",
  inputs=[["p1","ওজন (kg)",65],["p2","উচ্চতা (cm)",170],["p3","বয়স",25]], out=[["result","ক্যালরি/দিন"]], fn="calorie")

# --- 41..45 Bangladesh ---
T("weight","💡","BMI + আইডিয়াল ওজন","স্বাস্থ্যকর ওজন কত","calc",
  inputs=[["p1","উচ্চতা (cm)",165]], out=[["result","আইডিয়াল ওজন"]], fn="idealwt")
T("dates","📅","তারিখ যোগ/বিয়োগ","আজ থেকে ৩০ দিন পর","calc",
  inputs=[["p1","দিন",30]], out=[["result","তারিখ"]], fn="dateadd")
T("week","🗓️","সপ্তাহের দিন","তারিখ → বার","calc", inputs=[["p1","তারিখ (YYYY-MM-DD)","2026-01-01"]], out=[["result","বার"]], fn="weekday")
T("leap","📆","অধিবর্ষ চেক","লিপ ইয়ার কিনা","calc", inputs=[["p1","সাল",2026]], out=[["result","ফলাফল"]], fn="leap")
T("zodiac","♈","রাশিফল নির্ধারণ","জন্মতারিখ → রাশি","calc", inputs=[["p1","জন্মতারিখ (MM-DD)","03-15"]], out=[["result","রাশি"]], fn="zodiac")

# --- 46..50 developer ---
T("gradient","🌈","CSS গ্রেডিয়েন্ট","দুই রঙের গ্রেডিয়েন্ট কোড","calc", inputs=[["p1","রঙ ১","#8b5cf6"],["p2","রঙ ২","#06b6d4"]], out=[["result","CSS"]], fn="gradient")
T("jwt","🎫","JWT ডিকোড","টোকেনের ভেতর কী আছে","text", btns=[["ডিকোড","jwt"]])
T("urlcode","🌐","URL এনকোড / ডিকোড","লিংকের অক্ষর ঠিক করো","text", btns=[["এনকোড","urlenc"],["ডিকোড","urldec"]])
T("timezone","🕒","সময় অঞ্চল","সময় এক জোন থেকে অন্য জোনে","calc", inputs=[["p1","ঘণ্টা এখন (UTC)",12],["p2","জোন","+6"]], out=[["result","সময়"]], fn="tz")
T("csvjson","📑","CSV → JSON","টেবিল ডেটা JSON-এ","text", btns=[["JSON বানাও","csvjson"]])
T("checksum","🧮","চেকসাম","লেখার হ্যাশ + দৈর্ঘ্য","text", btns=[["বের করো","checksum"]])
T("hexbin","🔢","সংখ্যা → Hex/Bin","দশমিক → হেক্স ও বাইনারি","calc", inputs=[["p1","সংখ্যা",255]], out=[["result","ফলাফল"]], fn="hexbin")
T("roman","🏛️","রোমান সংখ্যা","2026 → MMXXVI","calc", inputs=[["p1","সংখ্যা",2026]], out=[["result","রোমান"]], fn="roman")
T("colorsys","🎛️","RGB ⇄ HEX","রঙের কোড বদলাও","calc", inputs=[["p1","R",139],["p2","G",92],["p3","B",246]], out=[["result","HEX"]], fn="rgbhex")
T("randomname","🎯","দল বানাও","নামগুলোকে দলে ভাগ করো","text", btns=[["দল বানাও","teams"]])
T("password2","🛡️","পাসওয়ার্ড চেক","তোমার পাসওয়ার্ড কত শক্ত","text", btns=[["শক্তি দেখাও","pwcheck"]])
T("morse","📡","মোর্স কোড","ইংরেজি → মোর্স","text", btns=[["মোর্সে","morse"],["আবার লেখায়","unmorse"]])
T("binary","💻","টেক্সট ⇄ বাইনারি","লেখা → 010010","text", btns=[["বাইনারি","toBinary"],["লেখায়","fromBinary"]])
T("sortnum","🔢","সংখ্যা সাজাও","ছোট→বড় বা উল্টো","text", btns=[["ছোট → বড়","sortasc"],["বড় → ছোট","sortdesc"],["যোগফল","sumlist"]])
T("avglist","📊","গড় · মধ্যমা","সংখ্যার গড়, মধ্যমা, সর্বোচ্চ","text", btns=[["হিসাব","stats"]])
T("taxbd","🧾","VAT আলাদা করো","VAT সহ দাম থেকে VAT বের করো","calc", inputs=[["p1","মোট দাম (৳)",1050],["p2","VAT %",5]], out=[["o1","VAT"],["o2","আসল দাম"]], fn="vatback")
T("splitx","👥","খরচ ভাগ (অসমান)","একজন কত দিল","text", btns=[["হিসাব","splitx"]])
T("bigtext","🔠","বড়/ছোট অক্ষর ম্যাপ","SMS স্টাইল লিখা","text", btns=[["𝐁𝐨𝐥𝐝","fancybold"],["Ⓒⓘⓡⓒⓛⓔ","fancycircle"],["𝕯𝖔𝖚𝖇𝖑𝖊","fancydouble"]])
T("textstats","📈","লেখার পরিসংখ্যান","শব্দ, বাক্য, প্যারা","text", btns=[["হিসাব","textstats"]])
T("palindrome","🪞","প্যালিনড্রোম চেক","উল্টো করলেও একই?","text", btns=[["চেক","palindrome"]])
T("anagram","🔀","অ্যানাগ্রাম চেক","দুই শব্দের অক্ষর একই?","text", btns=[["চেক","anagram"]])
T("caesar","🔐","সিজার সাইফার","৩ ঘর সরিয়ে গোপন লেখা","calc", inputs=[["p1","লেখা","hello"],["p2","কত ঘর",3]], out=[["result","গোপন লেখা"]], fn="caesar")
T("vigenere","🗝️","ভিজেনের সাইফার","কী দিয়ে এনক্রিপ্ট","calc", inputs=[["p1","লেখা","hello"],["p2","কী","key"]], out=[["result","ফলাফল"]], fn="vigenere")
T("unit2","🍚","রান্নার মাপ","কাপ ⇄ গ্রাম ⇄ চামচ","calc", inputs=[["p1","কত কাপ",1]], out=[["result","আনুমানিক"]], fn="cooking")
T("shoe","👟","জুতার সাইজ","EU ⇄ UK ⇄ US ⇄ cm","calc", inputs=[["p1","EU সাইজ",42]], out=[["result","সাইজ"]], fn="shoesize")
T("shirt","👕","শার্ট সাইজ","বুকের মাপ → সাইজ","calc", inputs=[["p1","বুক (inch)",38]], out=[["result","সাইজ"]], fn="shirtsize")
T("countdown2","🎉","দিন গণনা","জন্মদিন/পরীক্ষা কত দিন পর","calc", inputs=[["p1","তারিখ (YYYY-MM-DD)","2026-12-31"]], out=[["result","বাকি"]], fn="daysuntil")

# --- more (to reach 100) ---
T("pwgen2","🔑","সহজ পাসওয়ার্ড","শব্দ+সংখ্যা মিশিয়ে","calc", inputs=[["p1","কত শব্দ",3,2,5]], out=[["result","পাসওয়ার্ড"]], fn="easypw")
T("emailcheck","📧","ইমেইল চেক","ইমেইল ঠিক আছে?","text", btns=[["চেক","emailcheck"]])
T("mobileno","📱","মোবাইল নম্বর চেক","বাংলাদেশি নম্বর যাচাই","text", btns=[["চেক","mobilecheck"]])
T("nidcheck","🪪","NID চেক","১৩/১৭ ডিজিট যাচাই","text", btns=[["চেক","nidcheck"]])
T("invoice","🧾","ইনভয়েস হিসাব","আইটেম × দাম + VAT","text", btns=[["হিসাব","invoice"]])
T("loan2","🏠","হাউজ লোন","কত টাকা কিস্তি","calc", inputs=[["p1","ঋণ (৳)",3000000],["p2","সুদ %",9],["p3","বছর",20]], out=[["result","মাসিক"]], fn="houseloan")
T("fuel2","🚌","যাত্রা খরচ","বাস/ট্রেন ভাড়া হিসাব","calc", inputs=[["p1","দূরত্ব (km)",250],["p2","টিকিট (৳/km)",2.5],["p3","কতজন",2]], out=[["result","মোট"]], fn="travelcost")
T("zakat","🕌","যাকাত হিসাব","২.৫% যাকাত","calc", inputs=[["p1","মোট সম্পদ (৳)",500000]], out=[["result","যাকাত"]], fn="zakat")
T("fitrah","🌙","ফিতরা","কত টাকা ফিতরা","calc", inputs=[["p1","জনসংখ্যা",4],["p2","জনপ্রতি (৳)",120]], out=[["result","মোট"]], fn="fitrah")
T("roza","🕋","রোজার সময়","সেহরি ও ইফতারের হিসাব (সরল)","calc", inputs=[["p1","ফজর (HH:MM)","04:30"],["p2","মাগরিব (HH:MM)","18:15"]], out=[["result","রোজার দৈর্ঘ্য"]], fn="rozalen")
T("prayer","🕌","নামাজের সময় হিসাব","ফজর থেকে ঈশার ব্যবধান","calc", inputs=[["p1","ফজর (HH:MM)","04:30"],["p2","মাগরিব (HH:MM)","18:15"]], out=[["o1","দিনের দৈর্ঘ্য"],["o2","প্রতি ওয়াক্ত"]], fn="prayertimes")
T("grade","📝","নম্বর → গ্রেড","বাংলাদেশি গ্রেডিং","calc", inputs=[["p1","প্রাপ্ত নম্বর",85],["p2","মোট নম্বর",100]], out=[["result","গ্রেড"]], fn="gradepct")
T("cgpa","🎓","CGPA হিসাব","সেমিস্টার মিলিয়ে CGPA","text", btns=[["হিসাব","cgpa"]])
T("attendance","📋","উপস্থিতি হিসাব","কত ক্লাস লাগবে","calc", inputs=[["p1","মোট ক্লাস",100],["p2","উপস্থিত",75],["p3","টার্গেট %",80]], out=[["result","আরও লাগবে"]], fn="attendance")
T("wordcount2","✍️","লেখার সীমা","কত অক্ষর বাকি","calc", inputs=[["p1","সর্বোচ্চ অক্ষর",280],["p2","তোমার লেখা","hello world"]], out=[["result","বাকি"]], fn="charlimit")
T("randompass","🎰","ডাইস ও কয়েন","🎲 ও 🪙","calc", inputs=[["p1","কত ডাইস",2,1,6]], out=[["result","ফলাফল"]], fn="dicecoin")
T("bingo","🎟️","বিঙ্গো নাম্বার","১–৭৫ থেকে নাম্বার","calc", inputs=[["p1","কত নাম্বার",5,1,20]], out=[["result","নাম্বার"]], fn="bingo")
T("clock","⌚","সময় → সেকেন্ড","ঘণ্টা:মিনিট:সেকেন্ড","calc", inputs=[["p1","ঘণ্টা",2],["p2","মিনিট",30],["p3","সেকেন্ড",0]], out=[["result","মোট সেকেন্ড"]], fn="hms")
T("weeknum","📅","বছরের সপ্তাহ","কোন সপ্তাহ","calc", inputs=[["p1","তারিখ (YYYY-MM-DD)","2026-06-15"]], out=[["result","সপ্তাহ"]], fn="weeknumber")
T("age2","🎂","জন্মদিন কত দিন পর","পরের জন্মদিন","calc", inputs=[["p1","জন্মতারিখ (YYYY-MM-DD)","2000-05-10"]], out=[["result","বাকি"]], fn="birthdayleft")
T("tipx","💵","টিপ ভাগ","বিল + টিপ ÷ জন","calc", inputs=[["p1","বিল",800],["p2","টিপ %",12],["p3","জন",3]], out=[["result","প্রতিজনে"]], fn="tipsplit")
T("netpay","💰","নিট বেতন","গ্রস → বেতন হাতে","calc", inputs=[["p1","গ্রস (৳)",40000],["p2","কর্তন %",8]], out=[["result","হাতে"]], fn="netpay")
T("savegoal","🐖","সঞ্চয় লক্ষ্য","লক্ষ্যে কত মাস","calc", inputs=[["p1","লক্ষ্য (৳)",100000],["p2","মাসিক জমা (৳)",5000]], out=[["result","লাগবে"]], fn="goal")
T("emergency","🚨","ইমার্জেন্সি ফান্ড","কত মাসের খরচ","calc", inputs=[["p1","মাসিক খরচ (৳)",25000]], out=[["result","ফান্ড"]], fn="emergency")
T("unit3","🌡️","সেলসিয়াস ⇄ ফারেনহাইট","তাপমাত্রা বদলাও","calc", inputs=[["p1","সেলসিয়াস",30]], out=[["result","ফারেনহাইট"]], fn="c2f")
T("length2","📐","ফুট ⇄ মিটার","দৈর্ঘ্য বদলাও","calc", inputs=[["p1","ফুট",10]], out=[["result","মিটার"]], fn="ft2m")
T("volume","🧴","লিটার ⇄ গ্যালন","তরলের মাপ","calc", inputs=[["p1","লিটার",5]], out=[["result","গ্যালন"]], fn="l2gal")
T("data2","💾","ডেটা সাইজ","বাইট → MB/GB","calc", inputs=[["p1","বাইট",1048576]], out=[["result","সাইজ"]], fn="bytesize")
T("percent2","📉","বৃদ্ধি/হ্রাস %","আগে → এখন কত বদল","calc", inputs=[["p1","আগে",100],["p2","এখন",150]], out=[["result","পরিবর্তন"]], fn="pctchange")
T("ratio","⚖️","অনুপাত সরল","৮:১২ = ২:৩","calc", inputs=[["p1","প্রথম",8],["p2","দ্বিতীয়",12]], out=[["result","অনুপাত"]], fn="ratio")
T("gcdlcm","🧮","গসাগু ও লসাগু","দুই সংখ্যার HCF/LCM","calc", inputs=[["p1","সংখ্যা ১",12],["p2","সংখ্যা ২",18]], out=[["o1","গসাগু"],["o2","লসাগু"]], fn="gcdlcm")
T("prime","🔎","মৌলিক সংখ্যা চেক","প্রাইম কিনা","calc", inputs=[["p1","সংখ্যা",97]], out=[["result","ফলাফল"]], fn="prime")
T("factors","➗","গুণনীয়ক","সব উৎপাদক","calc", inputs=[["p1","সংখ্যা",36]], out=[["result","গুণনীয়ক"]], fn="factors")
T("fib","🌀","ফিবোনাচি","প্রথম n সংখ্যা","calc", inputs=[["p1","কতটা",10,1,30]], out=[["result","সিরিজ"]], fn="fib")
T("table","✖️","নামতা","১×১ থেকে শুরু","calc", inputs=[["p1","কোন সংখ্যা",7],["p2","কত পর্যন্ত",10]], out=[["result","নামতা"]], fn="table")
T("sqcube","🔲","বর্গ ও ঘন","সংখ্যার বর্গ/ঘন/বর্গমূল","calc", inputs=[["p1","সংখ্যা",9]], out=[["result","ফলাফল"]], fn="sqcube")
T("ascii","🔠","ASCII টেবিল","অক্ষর → কোড","text", btns=[["কোড দেখাও","ascii"]])
T("caseconv","🅰️","হাত বদল","UPPER / lower / Title / Sentence","text", btns=[["UPPER","upper"],["lower","lower"],["Title","title"],["Sentence","sentence"]])
T("reversetext","🔄","উল্টো লেখা","লেখা উল্টে দাও","text", btns=[["শব্দ উল্টো","revwords"],["অক্ষর উল্টো","revchars"]])
T("numberbase","🔢","বেস রূপান্তর","২/৮/১০/১৬ বেস","calc", inputs=[["p1","সংখ্যা",255],["p2","বেস",16]], out=[["result","ফলাফল"]], fn="tobase")
T("colorpicker2","🎨","রঙের নাম","HEX থেকে কাছাকাছি নাম","calc", inputs=[["p1","HEX","#8b5cf6"]], out=[["result","রঙ"]], fn="colorname")
T("emojify","😀","ইমোজি খোঁজা","কীওয়ার্ড → ইমোজি","text", btns=[["ইমোজি দাও","emojify"]])
T("qrcode2","🔳","Wi-Fi QR","Wi-Fi পাসওয়ার্ড QR","calc", inputs=[["p1","নেটওয়ার্ক","MyWiFi"],["p2","পাসওয়ার্ড","12345678"]], out=[["result","QR টেক্সট"]], fn="wifiqr")
T("barcode","📊","বারকোড টেক্সট","কোড বানাও (টেক্সট)","calc", inputs=[["p1","কোড","SANIBOSS"]], out=[["result","রেফারেন্স"]], fn="barcode")
T("hash2","#️⃣","ফাইল চেকসাম","ফাইলের SHA-256","text", btns=[["ফাইল বাছো","filehash"]])
T("swap","🔀","একক বদল","যেকোনো দুই একক","calc", inputs=[["p1","মান",1],["p2","গুণক",1000]], out=[["result","ফলাফল"]], fn="swapunit")
T("log","📔","লগ / লগ১০","লগারিদম","calc", inputs=[["p1","সংখ্যা",100]], out=[["result","log10"]], fn="log10")
T("factorial","❗","ফ্যাক্টোরিয়াল","5! = 120","calc", inputs=[["p1","সংখ্যা",5,1,20]], out=[["result","ফলাফল"]], fn="fact")
T("root","√","বর্গমূল","√n","calc", inputs=[["p1","সংখ্যা",144]], out=[["result","ফলাফল"]], fn="sqrt")
T("avg2","📊","গড় নির্ণয়","কয়টা সংখ্যার গড়","calc", inputs=[["p1","সংখ্যা ১",10],["p2","সংখ্যা ২",20],["p3","সংখ্যা ৩",30]], out=[["result","গড়"]], fn="avg3")
T("daysbetween","📆","দুই তারিখের দিন","কত দিন ব্যবধান","calc", inputs=[["p1","শুরুর তারিখ","2026-01-01"],["p2","শেষ তারিখ","2026-12-31"]], out=[["result","দিন"]], fn="daysbetween")
T("old","🎈","বয়স (সালে)","কত বছর হলো","calc", inputs=[["p1","জন্মসাল",2000]], out=[["result","বয়স"]], fn="ageyears")
T("timein","⏱️","সময় যোগ","ঘণ্টা+মিনিট যোগ","calc", inputs=[["p1","ঘণ্টা ১",2],["p2","মিনিট ১",45],["p3","ঘণ্টা ২",1]], out=[["result","মোট"]], fn="timeadd")
T("workdays","🏢","কর্মদিবস","দুই তারিখের মধ্যে কাজের দিন","calc", inputs=[["p1","শুরু","2026-01-01"],["p2","শেষ","2026-01-31"]], out=[["result","কর্মদিবস"]], fn="workdays")

ids = [t["id"] for t in TOOLS]
assert len(ids) == len(set(ids)), "duplicate ids"
print("tools generated:", len(TOOLS))
json.dump(TOOLS, io.open("tools/_tools.json","w",encoding="utf-8"), ensure_ascii=False, indent=1)
