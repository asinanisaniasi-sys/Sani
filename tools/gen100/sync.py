# -*- coding: utf-8 -*-
"""Pushes the generated engine + dictionary packs into index.html / assets/i18n.js.
Run after _assemble.py.  Idempotent: any earlier pack is stripped first, so
hand-written keys are never touched."""
import io, os
HERE = os.path.dirname(os.path.abspath(__file__))
os.chdir(os.path.abspath(os.path.join(HERE, "..", "..")))

bn = io.open("tools/gen100/_dict_bn.txt", encoding="utf-8").read().rstrip().rstrip(",")
en = io.open("tools/gen100/_dict_en.txt", encoding="utf-8").read().rstrip().rstrip(",")
MARK, MARK_EN = "/* --- 100-tool pack --- */", "/* --- 100-tool pack (en) --- */"
BN_START, END = "\n  },\n  en: {", "\n  }\n};"

raw = io.open("assets/i18n.js", encoding="utf-8").read()
if MARK in raw:                      # strip a previous insert (bn block)
    a = raw.index(MARK)
    head = raw[:a].rstrip()
    if not head.endswith(","):
        head += ","
    raw = head + raw[raw.index(BN_START, a):]
if MARK_EN in raw:                   # ... and the en block
    b = raw.index(MARK_EN)
    head = raw[:b].rstrip()
    if not head.endswith(","):
        head += ","
    raw = head + raw[raw.index(END, b):]

ia, ib = raw.index(BN_START), raw.rindex(END)
head = raw[:ia].rstrip()
if not head.endswith(","):
    head += ","
mid = raw[ia:ib].rstrip()
if not mid.endswith(","):
    mid += ","
new = (head + "\n    " + MARK + "\n" + bn + "," + mid
       + "\n    " + MARK_EN + "\n" + en + raw[ib:])
io.open("assets/i18n.js", "w", encoding="utf-8").write(new)

h = io.open("index.html", encoding="utf-8").read()
eng = io.open("tools/gen100/_engine.js", encoding="utf-8").read()
a = h.index("/* ================= 100 TOOLS ENGINE =================")
b = h.index("/* ---------- tool registry (hub) ---------- */")
io.open("index.html", "w", encoding="utf-8").write(h[:a] + eng + "\n" + h[b:])
print("synced engine +", bn.count(":"), "bangla /", en.count(":"), "english keys")
