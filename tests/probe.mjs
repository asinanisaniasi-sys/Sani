import fs from "node:fs";
const html = fs.readFileSync("index.html","utf8");
const js = [...html.matchAll(/<script(?![^>]*src)[^>]*>([\s\S]*?)<\/script>/g)].map(m=>m[1]).filter(s=>s.trim());
console.log(js.length, "inline blocks");
const vm = await import("node:vm");
js.forEach((s,i)=>{ try{ new vm.Script(s); console.log(i,"ok",s.length); }catch(e){ console.log(i,"FAIL",e.message); const line=+((e.stack.match(/probe\.mjs:(\d+)/)||[])[1]||0); console.log(s.slice(0,200)); } });
