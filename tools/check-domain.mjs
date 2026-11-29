/**
 * #17 — after pointing a custom domain at GitHub Pages, run:
 *      node tools/check-domain.mjs sani.dev
 * and it lists every place in the repo that still hard-codes the github.io URL.
 */
import fs from "fs";
import path from "path";

const domain = process.argv[2];
if (!domain) { console.error("usage: node tools/check-domain.mjs sani.dev"); process.exit(1); }

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const OLD = "asinanisaniasi-sys.github.io/Sani/";
const skip = new Set(["node_modules", ".git", ".cache"]);
let hits = 0;

function walk(dir) {
  for (const f of fs.readdirSync(dir)) {
    if (skip.has(f)) continue;
    const p = path.join(dir, f);
    if (fs.statSync(p).isDirectory()) { walk(p); continue; }
    if (!/\.(html|js|mjs|xml|txt|json|webmanifest|toml|md)$/.test(f)) continue;
    const lines = fs.readFileSync(p, "utf8").split("\n");
    lines.forEach((line, i) => {
      if (line.includes(OLD)) {
        hits++;
        console.log(`${path.relative(root, p)}:${i + 1}: ${line.trim().slice(0, 110)}`);
      }
    });
  }
}
walk(root);
console.log(`\n${hits} reference(s) to replace with https://${domain}/`);
