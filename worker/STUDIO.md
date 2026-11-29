# #11 — AI Studio on the proxy (images to video, longer clips)

The Studio (image → video with Ken Burns + crossfades → WebM) already runs **entirely in
the browser**, so it needs no server. Three upgrades can be switched on through the same
Cloudflare Worker you use for the AI key (`worker/worker.js`):

| Upgrade | What it needs | Where it goes |
|---|---|---|
| Crossfade + shorter gaps between scenes | nothing — set `vidSpeed` to `fast` | already in the UI |
| Crossfade transitions between frames | nothing — uses canvas blending | add `state.studioCrossfade = true` |
| Longer scenes / 1080p output | nothing, just slower on phones | `W/H` in the `vidGo` handler |
| Real AI video (image→video model) | a paid API (Runway/Replicate) — **not free** | add a route in `worker/worker.js` |

To add a real video model through the worker:

```js
// worker/worker.js — inside fetch(), before the Gemini block
if (new URL(request.url).pathname === "/video" && request.method === "POST") {
  const body = await request.json();                    // { prompt }
  const r = await fetch("https://api.replicate.com/v1/predictions", {
    method: "POST",
    headers: { Authorization: "Token " + env.REPLICATE_TOKEN, "Content-Type": "application/json" },
    body: JSON.stringify({ version: env.REPLICATE_MODEL, input: { prompt: body.prompt } })
  });
  return new Response(r.body, { status: r.status, headers: cors(origin) });
}
```

Then set `REPLICATE_TOKEN` as a Worker secret. The key stays on Cloudflare, never in the page.
