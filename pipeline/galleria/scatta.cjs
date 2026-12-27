// node scatta.cjs <uscita> <larghezza> <altezza> <ris> <p,p,p…>
const { chromium } = require("playwright"), http = require("http"), fs = require("fs"), path = require("path");
const [out, W, H, ris, ps] = process.argv.slice(2), R = __dirname + "/sito", M = { html: "text/html", css: "text/css", js: "text/javascript", svg: "image/svg+xml", webp: "image/webp", png: "image/png", woff2: "font/woff2" };
(async () => {
  const s = http.createServer((q, r) => { const f = path.join(R, q.url === "/" ? "index.html" : q.url.split("?")[0]); fs.readFile(f, (e, b) => { r.writeHead(e ? 404 : 200, { "content-type": M[f.split(".").pop()] || "application/octet-stream" }); r.end(b); }); }).listen(0);
  const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] }), p = await b.newPage({ viewport: { width: +W, height: +H } });
  let nE = 0; p.on("console", (m) => { const x = m.text(); if (m.type() !== "log" && !/GPU stall|GL Driver|useProgram|drawElements|drawArrays/.test(x) && nE++ < 3) console.log(m.type(), (x.match(/ERROR:[^]*?\n\n/) || [x])[0].slice(0, 500), (x.match(/\n> [^\n]*/) || [""])[0].slice(0, 300)); }); p.on("pageerror", (e) => console.log("ERR", e.message));
  await p.addInitScript(`window.__prova={ris:${ris}}`); await p.goto(`http://127.0.0.1:${s.address().port}/`); await p.waitForFunction("window.mostra||document.documentElement.classList.contains('piatto')", null, { timeout: 90000 });
  if (await p.evaluate("!window.mostra")) { console.log("PIATTO"); process.exit(1); }
  await p.waitForTimeout(900); for (const x of ps.split(",")) { const t = Date.now(); await p.evaluate((x) => { const m = window.mostra; m.segui.ora = 3; m.segui.nato = 9; for (let i = 0; i < 2; i++) m.disegna(x, 2); }, +x); await p.waitForTimeout(60); await p.screenshot({ path: `${out}-${String(x).padStart(5, "0")}.png` }); process.stdout.write(`${x}:${Date.now() - t}ms `); }
  console.log(); await b.close(); s.close();
})();
