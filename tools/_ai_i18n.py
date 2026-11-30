# -*- coding: utf-8 -*-
"""Merges the AI-chat upgrade strings into assets/i18n.js (idempotent, both languages).
Run after editing the two dicts:  python3 tools/_ai_i18n.py"""
import io, json
BN = {
 "aiNewChat":"নতুন চ্যাট","aiNewChatW":"নতুন","aiExport":"চ্যাট সেভ করো","aiExportW":"সেভ","aiExported":"⬇️ চ্যাট .md ফাইলে সেভ হয়েছে",
 "aiExportTitle":"চ্যাট","aiYou":"তুমি",
 "aiToneTitle":"উত্তরের ধরন","toneLbl":"উত্তরের ধরন","toneNormal":"স্বাভাবিক","toneTeacher":"🎓 শিক্ষক","toneSimple":"🧒 একদম সহজ",
 "toneExam":"📝 পরীক্ষার উত্তর","toneCode":"💻 কোড","toneShort":"⚡ ছোট",
 "aiBigTitle":"বড় চ্যাট","aiBigW":"বড়","aiStop":"উত্তর থামাও","aiStopW":"থামাও","aiStopped":"⏹ থামানো হলো",
 "aiCopy":"কপি","aiSpeak":"পড়ে শোনাও","aiRegen":"আবার বানাও","aiGood":"ভালো উত্তর","aiThanksFB":"🎉 ধন্যবাদ!",
 "aiTryAgain":"আবার চেষ্টা করো","aiNoReply":"কোনো উত্তর আসেনি — আবার চেষ্টা করো।",
 "aiAnswerStyle":"🎭 উত্তরের ধরন","aiTyping":"লিখছে…"
}
EN = dict(zip(BN.keys(), [
 "New chat","New","Export chat","Save","⬇️ Chat saved as a .md file","chat","You",
 "Answer style","Answer style","Normal","🎓 Teacher","🧒 Super simple","📝 Exam answer","💻 Code first","⚡ Very short",
 "Bigger chat","Big","Stop the answer","Stop","⏹ Stopped",
 "Copy","Read aloud","Regenerate","Good answer","🎉 Thanks!","Try again","No answer came back — please try again.",
 "🎭 Answer style","typing…"]))
P = "assets/i18n.js"
TAGS = ("/* --- AI chat pack --- */", "/* --- AI chat pack (en) --- */")
MARKERS = ("/* --- 100-tool pack --- */", "/* --- 100-tool pack (en) --- */")
raw = io.open(P, encoding="utf-8").read()
# 1) strip any previous AI packs (from their tag up to the matching tool-pack marker)
for tag, marker in zip(TAGS, MARKERS):
    if tag in raw:
        i0 = raw.index(tag)
        i1 = raw.index("    " + marker, i0)
        raw = raw[:i0] + raw[i1:]
# 2) insert fresh packs right before each tool-pack marker
for tag, marker, data in ((TAGS[0], MARKERS[0], BN), (TAGS[1], MARKERS[1], EN)):
    blk = "    " + tag + "\n" + "    " + "".join("%s:%s,\n    " % (k, json.dumps(v, ensure_ascii=False)) for k, v in data.items())
    needle = "    " + marker
    assert raw.count(needle) == 1, needle
    raw = raw.replace(needle, blk + needle, 1)
io.open(P, "w", encoding="utf-8").write(raw)
print("AI keys merged:", len(BN), "bangla /", len(EN), "english")
