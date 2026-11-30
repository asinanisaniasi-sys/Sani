# 100-tool engine — source generators

The Tools hub ships **100 tools in one declarative engine** inside `index.html`.

| file | what it does |
|---|---|
| `_gen100.py` → `_tools.json` | hand-authored list of the 83 extra tool specs (icon, name/desc keys, kind, inputs, outputs) |
| `_en.py` | English names + descriptions for the same 83 tools |
| `_assemble.py` | builds `_engine.js` (the whole engine, specs embedded as `encodeURIComponent` payloads), `_dict_bn.txt` / `_dict_en.txt` (i18n keys) and the bangla→english label map |
| `_engine_head.js` | the readable source of the engine (TOOL_FN calculators, TOOL_TEXT actions, generic pane renderer) — edit here, then run `_assemble.py` |

## Adding a tool

1. Append a spec to `_gen100.py` (`T("id", "🔧", "বাংলা নাম", "বাংলা বর্ণনা", "calc"|"text", ...)`).
2. Add the English pair to `_en.py`, add its implementation to `_engine_head.js`
   (`TOOL_FN.<fn>` for calc, `TOOL_TEXT.<key>` for text).
3. Run `python3 _assemble.py`, paste the new `_engine.js` into `index.html`
   (between `/* ===== 100 TOOLS ENGINE ===== */` and `/* ---- tool registry (hub) ---- */`)
   and merge the two dict fragments into `assets/i18n.js` right after the `phAiza` key of each language block.
4. Bump `CACHE` in `sw.js` and run the tests (`node tests/tools.mjs`, `node tests/lang-check.mjs`).

Note: `encodeURIComponent` payloads are used instead of raw JSON so the file stays ASCII-safe
and no `</script>` sequence can ever appear inside the data.

## Files in this folder

`_assemble.py` writes `_engine.js`, `_dict_bn.txt`, `_dict_en.txt`; `sync.py` then splices both
into `index.html` and `assets/i18n.js` (idempotent — the pack lives between marker comments).
