/**
 * Sani AI proxy — keeps the Gemini key on the server, never in the browser.
 *
 * Deploy (free, ~2 minutes, no card needed):
 *   1. dash.cloudflare.com → Workers & Pages → Create → Worker
 *   2. paste this file, Deploy
 *   3. Worker → Settings → Variables → add an *encrypted secret*:
 *        GEMINI_KEY   = your Gemini API key        (secret)
 *        ALLOWED_ORIGIN = https://asinanisaniasi-sys.github.io   (plain var)
 *        SHARED_TOKEN = long random string          (secret, optional but recommended)
 *   4. copy the worker URL (https://<name>.<you>.workers.dev)
 *   5. in the site: Customize → AI Assistant → set the endpoint to
 *        https://<name>.<you>.workers.dev/ai
 *      and put the SHARED_TOKEN in the key field. Done — the real key never
 *      leaves Cloudflare.
 *
 * Any OpenAI-compatible client also works: POST /ai with a normal chat body.
 */

const GEMINI_BASE = "https://generativelanguage.googleapis.com/v1beta/openai/chat/completions";

function cors(origin) {
  return {
    "Access-Control-Allow-Origin": origin,
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Authorization",
    "Access-Control-Max-Age": "86400"
  };
}

export default {
  async fetch(request, env) {
    const allowed = env.ALLOWED_ORIGIN || "*";
    const reqOrigin = request.headers.get("Origin") || "";
    /* allow only the configured site (or * if unset) */
    const origin = allowed === "*" ? "*" : (reqOrigin === allowed ? allowed : allowed);

    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: cors(origin) });
    }
    if (request.method !== "POST") {
      return new Response(JSON.stringify({ error: "POST only" }), {
        status: 405, headers: { "Content-Type": "application/json", ...cors(origin) }
      });
    }

    /* optional shared token so randoms can't burn the quota */
    if (env.SHARED_TOKEN) {
      const auth = request.headers.get("Authorization") || "";
      if (auth !== "Bearer " + env.SHARED_TOKEN) {
        return new Response(JSON.stringify({ error: { message: "Unauthorized" } }), {
          status: 401, headers: { "Content-Type": "application/json", ...cors(origin) }
        });
      }
    }
    if (!env.GEMINI_KEY) {
      return new Response(JSON.stringify({ error: { message: "Server key not configured" } }), {
        status: 500, headers: { "Content-Type": "application/json", ...cors(origin) }
      });
    }

    let body;
    try { body = await request.json(); }
    catch (e) {
      return new Response(JSON.stringify({ error: { message: "Bad JSON" } }), {
        status: 400, headers: { "Content-Type": "application/json", ...cors(origin) }
      });
    }

    /* basic abuse guards */
    const messages = Array.isArray(body.messages) ? body.messages.slice(-20) : [];
    if (!messages.length) {
      return new Response(JSON.stringify({ error: { message: "messages[] required" } }), {
        status: 400, headers: { "Content-Type": "application/json", ...cors(origin) }
      });
    }
    const totalChars = messages.reduce((n, m) => n + String(m.content || "").length, 0);
    if (totalChars > 24000) {
      return new Response(JSON.stringify({ error: { message: "Prompt too long" } }), {
        status: 413, headers: { "Content-Type": "application/json", ...cors(origin) }
      });
    }

    const upstream = await fetch(GEMINI_BASE, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: "Bearer " + env.GEMINI_KEY,
        "x-goog-api-key": env.GEMINI_KEY
      },
      body: JSON.stringify({
        model: body.model || env.MODEL || "gemini-2.5-flash",
        messages,
        temperature: typeof body.temperature === "number" ? Math.min(Math.max(body.temperature, 0), 1) : 0.75,
        max_tokens: Math.min(Number(body.max_tokens) || 700, 1000),
        stream: !!body.stream
      })
    });

    const headers = new Headers(cors(origin));
    headers.set("Content-Type", upstream.headers.get("Content-Type") || "application/json");
    headers.set("Cache-Control", "no-store");
    return new Response(upstream.body, { status: upstream.status, headers });
  }
};
