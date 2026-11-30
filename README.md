# Sani — Portfolio

A single-file, bilingual (বাংলা / English) creative-developer portfolio with a built-in AI assistant.

**Live:** https://asinanisaniasi-sys.github.io/Sani/

## Structure

| Path | Purpose |
|---|---|
| `index.html` | The whole site (HTML + CSS + JS), no build step |
| `assets/` | Logo, favicons, app icons, social share card |
| `manifest.webmanifest` + `sw.js` | PWA — installable, works offline |
| `robots.txt`, `sitemap.xml` | Search-engine discovery |
| `assets/site.css` | All styles (split out of the HTML for caching) |
| `assets/i18n.js` | Bangla / English dictionary — edit text here |
| `404.html` | Branded "page not found" page |
| `settings/bake.html` | Owner-only helper to encrypt the shared AI key |
| `worker/` | Cloudflare Worker that keeps the AI key server-side (#16) |
| `server/` | Optional cloud-sync Worker + KV for chat history (#18) |
| `CNAME.example` | Steps for a custom domain (#17) |
| `rss.xml` + `tools/gen-rss.mjs` | Blog RSS feed, regenerated from the panel's JSON export |
| `tools/og-image.mjs` | Rebuild the social share image with the current name/role |
| `tools/check-domain.mjs` | Lists every URL to change after a custom domain |
| `tests/` + `.github/workflows/ci.yml` | 8 suites: syntax, structure, integration, owner-mode, bilingual leaks, 100 tools, AI chat, QR |

## Features

- **Bilingual** Bangla / English with one tap in the nav (choice is remembered).
- **AI assistant** (Sani AI) — free key-less endpoint by default, optional Gemini key.
- **Shared key** — the owner can give every visitor AI access without exposing the key in the UI.
- **Live Fun Zone** (jokes, quotes, cats, dogs, meals), AI Studio (image / video / music), theme switcher, owner-mode Customize panel.
- **⌘K / Ctrl+K command palette**, WhatsApp floating button, project detail modals, testimonials, blog/notes with newsletter, resume button, chat memory, optional cloud sync, optional Cloudflare analytics.

## Optional services (all free)

| Feature | What to paste in the panel |
|---|---|
| Real contact form / newsletter | Web3Forms or Formspree key → *Contact Form Key* |
| Private AI key (recommended) | Worker URL + token → see `worker/README.md` |
| Chat history across devices | Sync worker URL + token → see `server/README.md` |
| Visitor stats | Cloudflare Web Analytics token → *Analytics* |

## Owner mode

**Easiest way:** open the Sani AI chat and type `@saniboss` (or just `@sani`) and send it — the Customize panel opens. Type `@lock` to hide it again.

Other ways: tap the bottom-right corner dot 3× or press `Ctrl+Shift+C`.

Set an **owner PIN** in the panel (🔒 Owner Mode). After that `@saniboss` / the corner dot ask for the PIN on any other device, and `#owner` in the URL no longer unlocks anything. The PIN is stored as a SHA-256 hash, only the hash saves with the page.

## Design: Aurora Glass

The site uses a single **Aurora Glass** design language — deep midnight navy, violet → magenta → cyan mesh glow,
floating glass nav pill, a split hero with a tilted glass showcase card and four stat chips, neon-bordered cards,
and one rounded AI-chat shell. Everything is CSS variables in `assets/site.css`, so a different look can be swapped
by changing the `:root` tokens. Five alternative directions (editorial, Bengal heritage, bento, neo-brutalist)
were rendered as previews in [`designs/`](designs/index.html).

## AI chat (Sani AI)

Free key-less model by default (`text.pollinations.ai`, `openai-fast`), optional own Gemini key, optional shared key.
Everything below runs in the browser — no server needed.

| Feature | Where |
|---|---|
| 🎭 **Answer style** — স্বাভাবিক / 🎓 শিক্ষক / 🧒 একদম সহজ / 📝 পরীক্ষার উত্তর / 💻 কোড / ⚡ ছোট | toolbar chip or *Customize → AI → Answer style* (saved, also changes temperature + max tokens) |
| 🔄 **Regenerate** any answer | the action row under every reply |
| ⧉ **Copy** / 🔊 **Read aloud** per answer | same row |
| ⏹ **Stop** a long streaming answer | toolbar (appears while thinking) |
| 🆕 **New chat** / ⬇️ **Export chat (.md)** | toolbar |
| ⤢ **Wide chat** | toolbar |
| Markdown: tables, lists, quotes, headings, links and **code blocks with a copy button** | everywhere in answers |
| Enter sends · Shift+Enter newline · the box grows with the text | input |
| Error bubbles with a retry button, abortable fetches, prompt clamped on a line boundary | under the hood |

The system prompt is tone-aware, knows the 100 tools, and is capped at 6 000 chars; chat history sent to the
model is trimmed to the last 6 turns. Nothing is sent anywhere until you actually ask a question.

### AI chat 2.0 — live tools, photos, quiz, voice

| Feature | How it works |
|---|---|
| 🧮 **Tool cards inside answers** | the model can emit `[[tool:zakat 500000]]`; the site swaps it for the **real, working calculator**, prefilled and editable, plus a ⤢ button to open it full-screen |
| 📎 **Ask about a photo or a PDF** | images are shrunk to ≤1400 px JPEG and sent as a vision message; PDFs are read locally (text layer) and sent as text. Nothing is uploaded anywhere except to the model |
| 🔖 **Saved answers** | bookmark any reply → 📚 panel lists them, tap to ask again, 🗑️ to remove (localStorage, works offline) |
| 🔍 **Search this chat** | filters and highlights matching bubbles, shows the hit count |
| 🎯 **AI quiz** | asks the model for 5 MCQs, falls back to a built-in quiz offline; tap an option to get instant right/wrong + why + score |
| 🎧 **Hands-free voice** | speak → AI answers out loud → it listens again; browser voice by default, Gemini TTS when a proxy is set |
| 🤖 **Ask AI about this tool** | every one of the 100 tool panes has a button that opens the chat with the tool name and your values already in the prompt |

### Hiding the API key properly (Cloudflare Worker proxy)

A static site cannot keep a secret from someone who opens DevTools. The fix is the tiny proxy in [`worker/`](worker/):
the Gemini key lives in the Worker's environment, the browser only holds a throw-away token.

```
browser  --POST https://<worker>.workers.dev/ai   (header: x-sani-token: <token>)-->  Worker  --key-->  Gemini
browser  --POST https://<worker>.workers.dev/tts  ---------------------------------->  Worker  --key-->  Gemini TTS
```

* `/ai` — chat + vision passthrough (streaming supported)
* `/tts` — Gemini voice, returned as `audio/wav`, so the answers sound natural
* `SHARED_TOKEN` in `wrangler.toml` is the only thing the browser sees
* put the Worker URL + token in *Customize → AI* and every request goes through it; no key in the page.

## Tools section

The **🧰 tools icon** in the header (and `#tools`) opens a hub of browser-only utilities — no sign-up, no network calls. Switch the section off from the panel (🧩 Sections → Tools).

**100 tools**, all client-side. One 🧰 icon → searchable grid → modal pane.

| group | tools |
|---|---|
| 🔐 security | password, passphrase, PIN, easy-password generator, strength meter, UUID |
| 🔤 text | case converter, title/sentence, dedupe lines, text stats, palindrome, anagram, word→number, number→words, Bangla⇄English digits, Banglish→বাংলা, বাংলা⇄Roman, Morse, binary, fancy/stylish text, Lorem Ipsum, CSV→JSON |
| 🧮 maths | percentage, ratio, GCD/LCM, prime check, factors, Fibonacci, multiplication table, average/median, stroke-free speed·distance·time, hex/bin/roman |
| 💰 money | EMI, home loan, DPS/savings, simple & compound interest, VAT/discount, VAT reverse, tip split, net pay, savings goal, emergency fund, invoice total |
| 🇧🇩 Bangladesh | income tax, zakat, fitrah, roza & prayer length, land (shotok/katha/bigha/acre/hectare), mobile & NID check, gold price (vori/ana) |
| 📅 date & time | age, date difference, days until, next birthday, weekday, week number, leap year, hours→seconds, time-zone clock |
| ❤️ health & daily | BMI, ideal weight, calorie (BMR), cooking cups→grams, shoe size, shirt size, fuel cost, dice & coin, bingo numbers |
| 🛠️ dev | JSON formatter, Base64, URL encode/decode, regex tester, cron explainer, JWT decoder, hashes (MD5, SHA-1, SHA-256), QR, image compressor |

Numbers follow the interface language (Bangla digits in Bangla mode); every label, button and
result is translated in both Bangla and English. The 17 original tools are hand-written panes;
the other 83 are one declarative engine (`TOOL_SPECS` + `TOOL_FN` / `TOOL_TEXT`) rendered into
a single generic pane — see `tools/gen100/README.md` to add more.

Numbers follow the interface language (Bangla digits in Bangla mode).

## Tests

```bash
node tests/lang-check.mjs   # no Bangla left in English mode and vice-versa
npm i --no-save jsdom
node tests/syntax.mjs        # every inline + external script parses
node tests/files.mjs         # required files, manifest icons, local refs, no leaked keys
node tests/integration.mjs   # boots the real page in jsdom and exercises the features
```

CI (`.github/workflows/ci.yml`) runs all three on every push and fails the build on problems.

## Notes

- The site is a static page: no server, no database, no build tools.
- A key shipped inside a public page can never be *truly* secret; keep any Gemini key on the free tier, restricted to the Gemini API.
