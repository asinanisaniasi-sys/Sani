/**
 * #18 — optional cloud sync for chat history / settings.
 * Deploy exactly like worker/worker.js (Cloudflare Worker + KV namespace).
 *
 *   wrangler kv namespace create SANI_KV
 *   → paste the id into wrangler.toml under [[kv_namespaces]]
 *   set ALLOWED_ORIGIN + SYNC_TOKEN as secrets
 *
 * Endpoints (all require: Authorization: Bearer <SYNC_TOKEN><space><userKey>):
 *   GET  /                → returns the saved JSON blob for that userKey
 *   PUT  /                → stores the JSON body for that userKey (max 64 KB)
 *   DELETE /              → removes it
 *
 * The userKey is any random string the browser generates and keeps; it acts as
 * the "account". Nothing personal is stored — only the chat/setting payload the
 * client sends, and it is deleted on request.
 */

const MAX_BYTES = 64 * 1024;
const TTL_SECONDS = 60 * 60 * 24 * 180;   /* 180 days */

function json(data, status, origin) {
  return new Response(JSON.stringify(data), {
    status: status || 200,
    headers: {
      "Content-Type": "application/json",
      "Cache-Control": "no-store",
      "Access-Control-Allow-Origin": origin,
      "Access-Control-Allow-Methods": "GET, PUT, DELETE, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type, Authorization"
    }
  });
}

function userFrom(request) {
  const auth = request.headers.get("Authorization") || "";
  const parts = auth.replace(/^Bearer\s+/i, "").split(/\s+/).filter(Boolean);
  return parts.length >= 2 ? parts[1].slice(0, 80) : null;
}

export default {
  async fetch(request, env) {
    const allowed = env.ALLOWED_ORIGIN || "*";
    const origin = allowed === "*" ? "*" : (request.headers.get("Origin") === allowed ? allowed : allowed);
    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: {
        "Access-Control-Allow-Origin": origin,
        "Access-Control-Allow-Methods": "GET, PUT, DELETE, OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type, Authorization"
      }});
    }
    if (!env.SYNC_TOKEN) return json({ error: "SYNC_TOKEN not set" }, 500, origin);

    const auth = request.headers.get("Authorization") || "";
    if (!auth.startsWith("Bearer " + env.SYNC_TOKEN)) return json({ error: "Unauthorized" }, 401, origin);

    const user = userFrom(request);
    if (!user) return json({ error: "user key missing" }, 400, origin);
    const key = "u:" + user;

    if (request.method === "GET") {
      const raw = await env.SANI_KV.get(key);
      return json(raw ? JSON.parse(raw) : null, 200, origin);
    }
    if (request.method === "PUT") {
      const text = await request.text();
      if (text.length > MAX_BYTES) return json({ error: "Too large (64 KB max)" }, 413, origin);
      try { JSON.parse(text); } catch (e) { return json({ error: "Invalid JSON" }, 400, origin); }
      await env.SANI_KV.put(key, text, { expirationTtl: TTL_SECONDS });
      return json({ ok: true }, 200, origin);
    }
    if (request.method === "DELETE") {
      await env.SANI_KV.delete(key);
      return json({ ok: true }, 200, origin);
    }
    return json({ error: "Method not allowed" }, 405, origin);
  }
};
