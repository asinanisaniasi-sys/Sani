/* Verifies the built-in QR encoder (no runtime library) against the `qrcode` package.
   CI installs qrcode only for this test. */
import fs from "node:fs";
import QR from "qrcode";

const src = fs.readFileSync("index.html", "utf8");
const a = src.indexOf("const QR_CAP = {1:17"), b = src.indexOf("function drawQR(");
if (a < 0 || b < 0) { console.error("QR encoder not found in index.html"); process.exit(1); }
const qrEncode = new Function("const utf8Bytes = s => new TextEncoder().encode(s);\n" + src.slice(a, b) + "\nreturn qrEncode;")();

const cases = [
  "HELLO",
  "https://asinanisaniasi-sys.github.io/Sani/",
  "Sani 2026 portfolio",
  "0123456789abcdef",
  "a".repeat(120),
  "বাংলা লেখা ✨",
  "https://wa.me/8801935758993",
];
let pass = 0, fail = 0;
for (const txt of cases) {
  const mine = qrEncode(txt);
  const q = QR.create([{ data: txt, mode: "byte" }], { errorCorrectionLevel: "L", maskPattern: 0 });
  const n = q.modules.size, flat = q.modules.data;
  let diff = -1;
  if (n === mine.length) {
    diff = 0;
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (mine[r][c] !== (flat[r * n + c] ? 1 : 0)) diff++;
  }
  const ok = diff === 0;
  console.log(`${ok ? "✔" : "✘"} ${mine.length}/${n} modules, diff ${diff} — ${JSON.stringify(txt.slice(0, 32))}`);
  ok ? pass++ : fail++;
}
console.log(`\n${pass} ok, ${fail} failed`);
process.exit(fail ? 1 : 0);
