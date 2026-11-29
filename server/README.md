# #18 — Cloud sync (optional)

Keeps the AI chat history / settings across devices. Uses a **Cloudflare Worker + KV**,
free tier (1 GB, 100k reads/day).

## Deploy

```bash
cd server
npm i -g wrangler
wrangler login
wrangler kv namespace create SANI_KV      # copy the id into wrangler.toml
wrangler deploy
wrangler secret put SYNC_TOKEN            # long random string
```

## Wire it into the site

Customize → **☁️ Cloud sync** → paste:

- Worker URL: `https://sani-sync.<you>.workers.dev`
- Token: the `SYNC_TOKEN` you set

Then hit **☁️ Save to cloud** / **⤓ Load from cloud**.

Privacy: only the chat + settings blob you send is stored, keyed by a random
"user key" generated in your browser; `DELETE` removes everything.
