/* structure gate: required files exist, the manifest is valid, links resolve */
import fs from "fs";
import path from "path";

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
let fail = 0;
const ok = (label, cond, extra = "") => {
  console.log((cond ? "OK   " : "FAIL ") + label + (cond ? "" : "  -> " + extra));
  if (!cond) fail++;
};

const must = [
  "index.html", "404.html", "manifest.webmanifest", "sw.js", "robots.txt", "sitemap.xml", "rss.xml",
  "assets/logo.png", "assets/favicon.ico", "assets/icon-192.png", "assets/apple-touch-icon.png",
  "assets/og-image.jpg", "assets/site.css", "assets/i18n.js",
  "worker/worker.js", "server/sync-worker.js", "settings/bake.html"
];
must.forEach(f => ok("exists: " + f, fs.existsSync(path.join(root, f))));

try {
  const m = JSON.parse(fs.readFileSync(path.join(root, "manifest.webmanifest"), "utf8"));
  ok("manifest parses", !!m.name && Array.isArray(m.icons));
  m.icons.forEach(i => ok("icon file: " + i.src, fs.existsSync(path.join(root, i.src.replace(/^\.\//, "")))));
} catch (e) { ok("manifest parses", false, e.message); }

/* every local asset referenced by index.html must exist */
const html = fs.readFileSync(path.join(root, "index.html"), "utf8");
const refs = new Set([...html.matchAll(/(?:href|src)="((?!https?:|mailto:|#|\/\/)[^"]+)"/g)].map(m => m[1]));
[...refs].forEach(r => {
  if (r.includes("${") || r.includes("'") || /^\$\d+$/.test(r)) return;   // template/regex captures inside JS
  const clean = r.replace(/[?#].*$/, "");   // ?v=a11 cache-busters are fine
  ok("ref resolves: " + r, fs.existsSync(path.join(root, clean)));
});

/* no API key may ever ship in the html */
ok("no API key in markup", !/AIza[0-9A-Za-z_-]{20,}/.test(html));

if (fail) { console.log("\n" + fail + " problem(s)"); process.exit(1); }
console.log("\nstructure ✔");
