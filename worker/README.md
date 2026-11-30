# 🔐 Sani AI proxy (Cloudflare Worker)

This is the **only** way to keep the AI key truly secret: the key lives in Cloudflare,
never in the browser, so nobody can pull it out of DevTools.

## Deploy (free, ~2 minutes)

**Easy way (browser, no tools):**
1. Open <https://dash.cloudflare.com> → *Workers & Pages* → **Create** → **Worker** → name it `sani-ai`.
2. Replace the starter code with `worker.js` from this folder → **Deploy**.
3. Worker → **Settings** → **Variables and Secrets**:
   - `GEMINI_KEY` → type **Secret** → your Gemini key
   - `SHARED_TOKEN` → type **Secret** → any long random string (e.g. `openssl rand -hex 24`)
   - `ALLOWED_ORIGIN` → plain text → `https://asinanisaniasi-sys.github.io`
4. Copy the URL: `https://sani-ai.<your-subdomain>.workers.dev`.
5. In the site → Customize → **AI Assistant**:
   - Endpoint: `https://sani-ai.<your-subdomain>.workers.dev`
   - API Key: the `SHARED_TOKEN` you made
   - Model: `gemini-2.5-flash`

## CLI way

```bash
cd worker
npm i -g wrangler
wrangler login
wrangler deploy
wrangler secret put GEMINI_KEY
wrangler secret put SHARED_TOKEN
```

## Why this matters

A key shipped inside a public HTML page is *never* secret — anyone can open
DevTools and copy it (that is exactly why Google blocked the first key as
"reported as leaked"). With this proxy the browser only ever sees a random
token that you can rotate, and the real key stays on Cloudflare's side.

Free tier limits are more than enough for a portfolio chat:
100,000 requests/day on the Workers free plan.

## Routes

| route | what it does |
|---|---|
| `POST /ai` | OpenAI-compatible chat passthrough to Gemini (`messages[]`, `stream`, `max_tokens`). Images (`image_url` with a data-URL) go through, so photo questions work. |
| `POST /tts` | `{ "text": "...", "voice": "Kore" }` → `audio/wav` (Gemini 2.5 Flash TTS, 24 kHz mono). Used by the 🎧 voice chat. |

Both routes require the token when `SHARED_TOKEN` is set, sent either as
`x-sani-token: <token>` (what the site does — cleaner in logs) or `Authorization: Bearer <token>`.

`/tts` needs a key with access to the TTS preview model; if it fails the site automatically
falls back to the browser's own `speechSynthesis`, so nothing breaks.

## Wiring it into the site

1. `npx wrangler deploy` (see `wrangler.toml`) and note the `https://<name>.<account>.workers.dev` URL.
2. Put the Gemini key in the Worker secret: `npx wrangler secret put GEMINI_KEY`.
3. Put a random string in `SHARED_TOKEN`.
4. On the site: *Customize → AI → API endpoint* = `https://<name>.<account>.workers.dev/ai`, key = the token.
   The site detects the `/ai` suffix, sends the token in `x-sani-token`, and uses `/tts` for voice.
