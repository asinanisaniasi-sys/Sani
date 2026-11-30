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
    "Access-Control-Allow-Headers": "Content-Type, Authorization, x-sani-token",
    "Access-Control-Max-Age": "86400"
  };
}

/* Gemini TTS: POST /tts {text, voice} -> audio/wav (key stays server-side) */
async function tts(request, env, origin) {
  if (request.method !== "POST") return new Response("POST only", { status: 405, headers: cors(origin) });
  let body = {};
  try { body = await request.json(); } catch (e) {}
  const say = String(body.text || "").slice(0, 1200);
  if (!say) return new Response(JSON.stringify({ error: "text required" }), { status: 400, headers: { "Content-Type": "application/json", ...cors(origin) } });
  const url = "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-tts:generateContent";
  const up = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-goog-api-key": env.GEMINI_KEY },
    body: JSON.stringify({
      contents: [{ parts: [{ text: say }] }],
      generationConfig: {
        responseModalities: ["AUDIO"],
        speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: body.voice || "Kore" } } }
      }
    })
  });
  const data = await up.json().catch(() => null);
  const b64 = data && data.candidates && data.candidates[0] && data.candidates[0].content &&
    data.candidates[0].content.parts && data.candidates[0].content.parts[0] &&
    data.candidates[0].content.parts[0].inlineData && data.candidates[0].content.parts[0].inlineData.data;
  if (!b64) {
    return new Response(JSON.stringify({ error: "tts failed", detail: data && data.error }), {
      status: 502, headers: { "Content-Type": "application/json", ...cors(origin) }
    });
  }
  /* Gemini returns 24kHz 16-bit mono PCM — hand it to the browser as wav */
  const pcm = Uint8Array.from(atob(b64), c => c.charCodeAt(0));
  const wav = pcmWav(pcm, 24000, 1);
  return new Response(wav, {
    headers: { "Content-Type": "audio/wav", "Cache-Control": "no-store", ...cors(origin) }
  });
}
function pcmWav(pcm, rate, ch) {
  const h = new ArrayBuffer(44), v = new DataView(h);
  const wr = (o, s) => { for (let i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i)); };
  wr(0, "RIFF"); v.setUint32(4, 36 + pcm.length, true); wr(8, "WAVE"); wr(12, "fmt ");
  v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, ch, true);
  v.setUint32(24, rate, true); v.setUint32(28, rate * ch * 2, true); v.setUint16(32, ch * 2, true);
  v.setUint16(34, 16, true); wr(36, "data"); v.setUint32(40, pcm.length, true);
  const out = new Uint8Array(44 + pcm.length);
  out.set(new Uint8Array(h), 0); out.set(pcm, 44);
  return out;
}

export default {
  async fetch(request, env) {
    const allowed = env.ALLOWED_ORIGIN || "*";
    const reqOrigin = request.headers.get("Origin") || "";
    /* allow only the configured site (or * if unset) */
    const origin = allowed === "*" ? "*" : (reqOrigin === allowed ? allowed : allowed);

    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: Object.assign(cors(origin), { "Access-Control-Allow-Headers": "Content-Type, Authorization, x-sani-token" }) });
    }
    /* token gate applies to every route */
    if (env.SHARED_TOKEN) {
      const tok = request.headers.get("x-sani-token") || "";
      const auth = request.headers.get("Authorization") || "";
      if (tok !== env.SHARED_TOKEN && auth !== "Bearer " + env.SHARED_TOKEN) {
        return new Response(JSON.stringify({ error: { message: "Unauthorized" } }), {
          status: 401, headers: { "Content-Type": "application/json", ...cors(origin) }
        });
      }
    }
    if (new URL(request.url).pathname.replace(/\/+$/, "").endsWith("/tts")) {
      return tts(request, env, origin);
    }
    if (request.method !== "POST") {
      return new Response(JSON.stringify({ error: "POST only" }), {
        status: 405, headers: { "Content-Type": "application/json", ...cors(origin) }
      });
    }

    /* optional shared token so randoms can't burn the quota
       (the site sends it as x-sani-token so it never shows up in access logs) */
    if (env.SHARED_TOKEN) {
      const auth = request.headers.get("Authorization") || "";
      const tok = request.headers.get("x-sani-token") || "";
      if (auth !== "Bearer " + env.SHARED_TOKEN && tok !== env.SHARED_TOKEN) {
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
    const totalChars = messages.reduce((n, m) => n + (typeof m.content === "string" ? m.content.length : JSON.stringify(m.content || "").length), 0);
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
