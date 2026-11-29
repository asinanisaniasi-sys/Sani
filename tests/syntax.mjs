/* syntax gate: every inline <script>, the external files and the workers must parse */
import fs from "fs";
import path from "path";

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
let fail = 0;
const check = (label, src, mode) => {
  try {
    if (mode === "module") new Function("return (async()=>{" + src + "})"); // loose parse
    new Function(src.replace(/^\s*export default/m, "var __d ="));
    console.log("OK   " + label);
  } catch (e) {
    console.log("FAIL " + label + " -> " + e.message);
    fail++;
  }
};

const html = fs.readFileSync(path.join(root, "index.html"), "utf8");
[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].forEach((m, i) => {
  if (m[1].includes("application/ld+json")) return;
  check("index.html inline script #" + (i + 1), m[1]);
});

check("assets/i18n.js", fs.readFileSync(path.join(root, "assets/i18n.js"), "utf8"));

const html404 = fs.readFileSync(path.join(root, "404.html"), "utf8");
[...html404.matchAll(/<script>([\s\S]*?)<\/script>/g)].forEach((m, i) =>
  check("404.html script #" + (i + 1), m[1])
);

const bake = fs.readFileSync(path.join(root, "settings/bake.html"), "utf8");
[...bake.matchAll(/<script>([\s\S]*?)<\/script>/g)].forEach((m, i) =>
  check("settings/bake.html script #" + (i + 1), m[1])
);

check("sw.js", fs.readFileSync(path.join(root, "sw.js"), "utf8"));

if (fail) { console.log("\n" + fail + " file(s) failed to parse"); process.exit(1); }
console.log("\nall scripts parse ✔");
