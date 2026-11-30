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
| `tests/` + `.github/workflows/ci.yml` | Syntax / structure / browser integration checks on every push |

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

## Tools section

The **🧰 tools icon** in the header (and `#tools`) opens a hub of browser-only utilities — no sign-up, no network calls. Switch the section off from the panel (🧩 Sections → Tools).

Currently **17 tools**: password generator, QR code (own encoder, no library), unit converter (length/weight/data/temperature), bill split, text tools (case, trim, dedupe, sort, word count), colour shades, age & date difference, EMI calculator, GPA calculator (Bangladesh 5.0), image compressor (JPEG, client-side canvas), JSON formatter, Base64 (UTF-8 safe), percentage, countdown, lottery/random picker, UTM link builder, BMI.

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
