/**
 * #14 — generate rss.xml from a JSON export of the site's posts.
 *
 * Export: on the site, Customize → Publish → "Copy state JSON" (or paste the
 * __BAKED_STATE__ object into posts.json). Then:
 *
 *   node tools/gen-rss.mjs posts.json > rss.xml
 */
import fs from "fs";

const SITE = "https://asinanisaniasi-sys.github.io/Sani/";
const file = process.argv[2];
if (!file) {
  console.error("usage: node tools/gen-rss.mjs posts.json > rss.xml");
  process.exit(1);
}
const data = JSON.parse(fs.readFileSync(file, "utf8"));
const posts = (data.posts || data || []).slice().sort((a, b) => (b.date || "").localeCompare(a.date || ""));
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;" }[c]));
const rfc = d => { const t = d ? new Date(d) : new Date(); return isNaN(t) ? new Date().toUTCString() : t.toUTCString(); };

const items = posts.map((p, i) => `    <item>
      <title>${esc(p.titleEn || p.title || "Post")}</title>
      <link>${SITE}#post-${i}</link>
      <guid isPermaLink="false">${SITE}#post-${i}-${esc((p.date || "").replace(/-/g, ""))}</guid>
      <pubDate>${rfc(p.date)}</pubDate>
      <description>${esc(String(p.body || p.bodyEn || "").slice(0, 400))}</description>
    </item>`).join("\n");

process.stdout.write(`<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>Sani — Blog &amp; Notes</title>
    <link>${SITE}</link>
    <description>শেখা, ভাবনা আর টিউটোরিয়াল — Learnings, thoughts and tutorials by Sani.</description>
    <language>bn</language>
    <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>
    <atom:link href="${SITE}rss.xml" rel="self" type="application/rss+xml"/>
${items}
  </channel>
</rss>
`);
