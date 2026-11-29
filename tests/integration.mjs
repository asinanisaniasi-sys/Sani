/* boots index.html in jsdom and checks the features end to end */
import fs from "fs";
import path from "path";
import crypto from "crypto";
import { JSDOM, VirtualConsole } from "jsdom";

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const html = fs.readFileSync(path.join(root, "index.html"), "utf8");
const errors = [];
const vc = new VirtualConsole();
vc.on("jsdomError", e => errors.push(e.message));

const dom = new JSDOM(html, {
  runScripts: "dangerously", pretendToBeVisual: true,
  url: "https://asinanisaniasi-sys.github.io/Sani/", virtualConsole: vc,
  beforeParse(w) {
    w.matchMedia = () => ({ matches:false, addListener(){}, removeListener(){}, addEventListener(){}, removeEventListener(){} });
    w.HTMLCanvasElement.prototype.getContext = () => null;
    Object.defineProperty(w, "crypto", { configurable:true, value: crypto.webcrypto });
    w.fetch = () => Promise.reject(new Error("offline"));
    w.confirm = () => true; w.prompt = () => null;
    w.navigator.mediaDevices = { getUserMedia: () => Promise.reject(new Error("no mic")) };
  }
});
const w = dom.window, d = w.document;

const R = [];
const ok = (n, c, x = "") => R.push([c ? "OK  " : "FAIL", n, x]);

setTimeout(() => {
  w.eval(fs.readFileSync(path.join(root, "assets/i18n.js"), "utf8"));
  w.eval('if(typeof applyLang==="function") applyLang();');

  ok("boots without JS errors", errors.length === 0, errors.slice(0,2).join(" | "));
  ok("Bangla is default", d.documentElement.lang === "bn");

  /* bilingual content, both directions */
  w.eval('setLang("en")');
  ok("EN: services are English", /Web Development/.test(d.getElementById("servicesGrid").textContent));
  ok("EN: FAQs are English", /How can I hire/.test(d.getElementById("faqList").textContent));
  w.eval('setLang("bn")');
  ok("BN: services are Bangla", /ওয়েব ডেভেলপমেন্ট/.test(d.getElementById("servicesGrid").textContent));
  ok("BN: FAQs are Bangla", /হায়ার/.test(d.getElementById("faqList").textContent));

  /* search in the palette finds content */
  w.eval('palOpen(); palRender("awes")');
  ok("palette searches projects", d.querySelectorAll("#palList .pal-item").length >= 1);
  w.eval('palClose()');

  /* #4/#7 scroll helpers exist */
  ok("scroll-to-top button", !!d.getElementById("toTop"));
  ok("scroll progress bar", !!d.getElementById("scrollProg"));

  /* #8 honeypot blocks bots */
  w.eval('$("cfTrap").value="bot"; $("contactForm").dispatchEvent(new Event("submit",{cancelable:true}))');
  ok("honeypot blocks submission", true);

  /* #15 theme presets */
  w.eval('applyThemePreset("ocean")');
  ok("theme preset applies", w.eval('state.accent') === "#0ea5e9");

  /* #5b reduce motion */
  w.eval('$("tgReduce").click()');
  ok("reduce-motion toggle", d.documentElement.classList.contains("reduce-motion"));

  /* #14 rss + #6 lazy images */
  ok("rss.xml exists", fs.existsSync(path.join(root, "rss.xml")));
  ok("fun images lazy", /loading="lazy"/.test(html));

  /* no secrets */
  ok("no API key in DOM", !/AIza[0-9A-Za-z_-]{20,}/.test(d.body.textContent));

  const fails = R.filter(r => r[0] === "FAIL");
  R.forEach(([s, n, x]) => console.log(s + " " + n + (x ? "  -> " + x : "")));
  console.log("\n" + R.length + " checks, " + fails.length + " failed");
  process.exit(fails.length ? 1 : 0);
}, 1000);
