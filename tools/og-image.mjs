/**
 * #10 — regenerate assets/og-image.jpg from the live name/role.
 * Needs ImageMagick (`convert`) and a font that renders Bangla (Noto Sans Bengali).
 *
 *   NAME="Sani" ROLE="Creative Developer" SUBS="Portfolio · Projects · Contact" node tools/og-image.mjs
 */
import { execFileSync } from "child_process";
import fs from "fs";
import path from "path";

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const name = process.env.NAME || "Sani";
const role = process.env.ROLE || "Creative Developer";
const subs = process.env.SUBS || "Portfolio · Projects · Contact";
const out = path.join(root, "assets/og-image.jpg");

const font = fs.existsSync("/usr/share/fonts/truetype/noto/NotoSansBengali-Bold.ttf")
  ? "/usr/share/fonts/truetype/noto/NotoSansBengali-Bold.ttf" : "DejaVu-Sans-Bold";

execFileSync("convert", [
  "-size", "1200x630", "xc:#06060b",
  path.join(root, "assets/logo.png"), "-resize", "230x230", "-gravity", "northwest", "-geometry", "+80+80", "-composite",
  "-font", font, "-fill", "white", "-pointsize", "78", "-gravity", "northwest", "-annotate", "+350+230", name,
  "-fill", "#9ca3af", "-pointsize", "34", "-annotate", "+354+330", role,
  "-fill", "#8b5cf6", "-pointsize", "26", "-annotate", "+354+390", subs,
  "-quality", "88", "-strip", out
], { stdio: "inherit" });

console.log("wrote", out);
