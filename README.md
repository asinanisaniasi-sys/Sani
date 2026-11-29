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
| `settings/bake.html` | Owner-only helper to encrypt the shared AI key |

## Features

- **Bilingual** Bangla / English with one tap in the nav (choice is remembered).
- **AI assistant** (Sani AI) — free key-less endpoint by default, optional Gemini key.
- **Shared key** — the owner can give every visitor AI access without exposing the key in the UI.
- **Live Fun Zone** (jokes, quotes, cats, dogs, meals), AI Studio (image / video / music), theme switcher, owner-mode Customize panel.

## Owner mode

Tap the bottom-right corner 3× (or press `Ctrl+Shift+C`). Set an **owner PIN** in the panel — after that the panel only opens on your own device, and `#owner` in the URL no longer unlocks it.

## Notes

- The site is a static page: no server, no database, no build tools.
- A key shipped inside a public page can never be *truly* secret; keep any Gemini key on the free tier, restricted to the Gemini API.
