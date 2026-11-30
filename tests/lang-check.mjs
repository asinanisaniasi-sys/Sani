/* Regression: no Bangla may leak into English mode and vice-versa for real content. */
import fs from "node:fs";
import { JSDOM } from "jsdom";
const html = fs.readFileSync("index.html", "utf8");
const inline = [...html.matchAll(/<script(?![^>]*src)[^>]*>([\s\S]*?)<\/script>/g)].map(m => m[1]).filter(s => s.trim() && !/^\s*\{/.test(s));
const BN = /[\u0980-\u09FF]/;
/* words that are legitimately the same in both languages */
const OK_SAME = /^(Sani|AI|Studio|Customize|GitHub.*|WhatsApp|Email|Model.*|SYNC_TOKEN|openai-fast|you@example\.com|https?:\/\/.*|8801XXXXXXXXX|.*@.*|API.*|Gemini.*|TTS.*|RSS.*|@saniboss|@lock|New repository|Upload files|Settings → Pages|Deploy from a branch|main \/ \(root\)|index\.html|HTML & CSS|JavaScript|React|UI \/ UX Design|Net|Grid|Midnight|Ocean|Sunset|Test|Web Audio.*|Ken Burns.*|English|Bangla|EN|BN|\{name\}|\d+%?|Github|github\.com\/|.*Midnight|.*Ocean|.*Sunset|Sani AI|.*English practice|.*Hire Sani|Repo →|→ Source:|→ Branch:|→ Save\.|Sync worker URL|AIza.*|Answer|Project link \(https:\/\/.*\)|.*Sani's skills|.*Teach Math|টুলস|Base64|Aa Title Case|source|medium|campaign|mile|in|ft|gaz|cm|mm|kg|ton|oz|man|MB|KB|GB|TB|Mbit|m|km)$/;
function boot(l) {
  const dom = new JSDOM(html, { runScripts: "outside-only", url: "https://x.test/", pretendToBeVisual: true });
  const w = dom.window;
  w.localStorage.setItem("sani_lang", l);
  Object.defineProperty(w, "crypto", { value: { subtle: { digest: async () => new Uint8Array(32).buffer }, getRandomValues: a => a }, configurable: true });
  w.matchMedia = () => ({ matches:false, addEventListener(){}, removeEventListener(){}, addListener(){}, removeListener(){} });
  w.fetch = async () => { throw new Error("offline"); };
  w.HTMLCanvasElement.prototype.getContext = () => null;
  w.eval(fs.readFileSync("assets/i18n.js", "utf8"));
  w.eval(inline.join("\n"));
  return w;
}
const bnW = boot("bn"), enW = boot("en");
/* and switch language live, to prove setLang() re-renders everything */
enW.eval('setLang("bn")'); await new Promise(r => setTimeout(r, 200));
bnW.eval('setLang("en")'); await new Promise(r => setTimeout(r, 200));
const txt = w => {
  const out = [];
  const walk = (el) => {
    if (/^(SCRIPT|STYLE|CODE|PRE|SVG)$/.test(el.tagName)) return;
    [...el.childNodes].forEach(n => {
      if (n.nodeType === 3) { const s = n.nodeValue.trim(); if (s) out.push(s); }
      else if (n.nodeType === 1) {
        if (n.id === "toast") return;
        const inPanel = !!(n.closest && (n.closest("#panel") || n.closest("#toolModal")));
        if (!inPanel && n.placeholder && !/English (title|description|question|answer)/.test(n.placeholder)) out.push(n.placeholder);
        walk(n);
      }
    });
  };
  walk(w.document.body);
  return out;
};
const enPage = bnW, bnPage = enW;              /* bnW was switched to EN, enW to BN */
const NEUTRAL = /[৳]/g;
const bnLeaks = txt(enPage).filter(s => BN.test(s.replace(NEUTRAL, "")));
const enLeaks = txt(bnPage).filter(s => !BN.test(s) && /[A-Za-z]{4,}/.test(s) && !OK_SAME.test(s));
const fmt = a => a.map(s => "  " + JSON.stringify(s.slice(0, 80))).join("\n");
console.log("=== Bangla left on the ENGLISH page (" + bnLeaks.length + ") ===\n" + fmt(bnLeaks));
console.log("=== English left on the BANGLA page (" + enLeaks.length + ") ===\n" + fmt(enLeaks));
const fail = bnLeaks.length + enLeaks.length;
console.log(fail === 0 ? "\nlang ✔ no leaks" : "\n" + fail + " leaks");
process.exit(fail ? 1 : 0);
