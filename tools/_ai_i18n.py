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
 "aiAnswerStyle":"🎭 উত্তরের ধরন","aiTyping":"লিখছে…",
 "aiAttach":"ছবি বা PDF দাও","aiRemove":"সরাও","aiBadFile":"শুধু ছবি বা PDF দিতে পারবে","aiBigFile":"ফাইলটা বড় হয়ে গেছে (১২MB এর নিচে দাও)",
 "aiLookAtPhoto":"এই ছবিটা দেখে বলো","aiAskAboutAttach":"এই ছবিটা নিয়ে প্রশ্ন করো","aiPdfScanned":"PDF-টা স্ক্যান করা ছবি — টেক্সট পাওয়া গেল না, ছবি হিসেবে দাও",
 "aiPdfFail":"PDF পড়া গেল না","aiQuizW":"কুইজ","aiQuizTitle":"কুইজ","aiQuizAsk":"{topic} নিয়ে ৫টা প্রশ্নের কুইজ দাও","aiQuizAny":"যেকোনো বিষয়",
 "aiQuizGen":"🎯 কুইজ বানাচ্ছি…","aiQuizScore":"স্কোর","aiSavedW":"সেভড","aiSavedTitle":"সেভ করা উত্তর","aiSavedEmpty":"এখনো কিছু সেভ করা হয়নি — উত্তরের 🔖 চাপো",
 "aiBookmark":"সেভ করো","aiBookmarked":"🔖 সেভ হয়েছে","aiDelete":"মুছো",
 "aiVoiceChatW":"ভয়েস","aiVoiceChatTitle":"হ্যান্ডস-ফ্রি ভয়েস চ্যাট","aiVoiceOn":"🎧 ভয়েস মোড — কথা বলো, আমি উত্তর দিয়ে আবার শুনবো","aiNoSpeech":"এই ব্রাউজারে ভয়েস নেই (Chrome try koro)","aiMicDenied":"🎙️ মাইক পারমিশন দাও",
 "aiSearchTitle":"চ্যাটে খুঁজো","aiSearchPh":"চ্যাটে খুঁজো…",
 "aiAskTool":"AI-কে জিজ্ঞেস করো","aiAskToolMsg":"{tool} টুলটা দিয়ে আমাকে বুঝিয়ে দাও{vals}",
 "aiToolCard":"রেডি টুল","aiListened":"শুনছি…","aiProxyVoice":"প্রক্সি দিয়ে ন্যাচারাল ভয়েস",
 "hsToolsN":"১০০+","hsChipTools":"টুল এক জায়গায়"
}
EN = dict(zip(BN.keys(), [
 "New chat","New","Export chat","Save","⬇️ Chat saved as a .md file","chat","You",
 "Answer style","Answer style","Normal","🎓 Teacher","🧒 Super simple","📝 Exam answer","💻 Code first","⚡ Very short",
 "Bigger chat","Big","Stop the answer","Stop","⏹ Stopped",
 "Copy","Read aloud","Regenerate","Good answer","🎉 Thanks!","Try again","No answer came back — please try again.",
 "🎭 Answer style","typing…",
 "Photo or PDF","Remove","Only images or PDFs","That file is too big (keep it under 12 MB)",
 "Look at this photo and tell me","Ask about this photo","That PDF is a scan — no text found, send it as an image instead",
 "Could not read that PDF","Quiz","Quiz","Give me a 5-question quiz on {topic}","any topic",
 "🎯 Building the quiz…","Score","Saved","Saved answers","Nothing saved yet — tap 🔖 under an answer",
 "Save","🔖 Saved","Delete",
 "Voice","Hands-free voice chat","🎧 Voice mode — talk, I'll answer and listen again","This browser has no speech input (try Chrome)","🎙️ Allow the microphone",
 "Search this chat","Search this chat…",
 "Ask AI","Explain the {tool} tool to me{vals}",
 "Ready tool","Listening…","Natural voice via proxy",
 "100+","tools in one place"]))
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
