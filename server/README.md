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

---

## #19 — real-time voice (Gemini Live)

The site can stream your microphone to Gemini Live and play the reply back as audio.
Because the Live API needs the key on the **server**, it goes through this worker:

```
browser ── WebSocket ──► /live?token=SYNC_TOKEN ──► Gemini Live API
```

Add the route to `sync-worker.js` (Cloudflare Workers support WebSockets natively):

```js
if (url.pathname === "/live") {
  const token = url.searchParams.get("token");
  if (token !== env.SYNC_TOKEN) return new Response("Unauthorized", { status: 401 });

  const [client, server] = Object.values(new WebSocketPair());
  server.accept();

  const upstream = new WebSocket(
    "wss://generativelanguage.googleapis.com/ws/google.ai.generativelanguage.v1beta.GenerativeService.BidiGenerateContent?key=" + env.GEMINI_KEY
  );
  upstream.onopen = () => upstream.send(JSON.stringify({
    setup: { model: "models/gemini-2.0-flash-exp", generationConfig: { responseModalities: ["AUDIO"] } }
  }));
  server.onmessage = e => { try { upstream.send(e.data); } catch (err) {} };
  upstream.onmessage = e => { try { server.send(e.data); } catch (err) {} };

  return new Response(null, { status: 101, webSocket: client });
}
```

Then in the site: Customize → AI Assistant → **🎧 Real-time voice** ON
(it uses the Sync worker URL + token you already saved). Without the proxy the site
falls back to normal microphone input + speech synthesis, so nothing breaks.
