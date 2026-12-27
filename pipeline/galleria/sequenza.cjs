// node sequenza.cjs <uscita> <larghezza> <altezza> <ris> <p@secondi,...> : tiene la posizione p per quei secondi (passi di 1/30), poi fotografa
const { chromium } = require("playwright"), http = require("http"), fs = require("fs"), path = require("path");
const [out, W, H, ris, ps] = process.argv.slice(2), R = __dirname + "/sito", M = { html: "text/html", css: "text/css", js: "text/javascript", svg: "image/svg+xml", webp: "image/webp", png: "image/png", woff2: "font/woff2" };
(async () => {
  const s = http.createServer((q, r) => { const f = path.join(R, q.url === "/" ? "index.html" : q.url.split("?")[0]); fs.readFile(f, (e, b) => { r.writeHead(e ? 404 : 200, { "content-type": M[f.split(".").pop()] || "application/octet-stream" }); r.end(b); }); }).listen(0);
  const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] }), p = await b.newPage({ viewport: { width: +W, height: +H } });
  let nE = 0; p.on("console", (m) => { const x = m.text(); if (m.type() !== "log" && !/GPU stall|GL Driver|useProgram|drawElements|drawArrays/.test(x) && nE++ < 3) console.log(m.type(), (x.match(/ERROR:[^]*?\n\n/) || [x])[0].slice(0, 900)); }); p.on("pageerror", (e) => console.log("ERR", e.message, e.stack?.slice(0, 300)));
  await p.addInitScript(`window.__prova={ris:${ris}}`); await p.goto(`http://127.0.0.1:${s.address().port}/`); await p.waitForFunction("window.mostra||document.documentElement.classList.contains('piatto')", null, { timeout: 90000 });
  if (await p.evaluate("!window.mostra")) { console.log("PIATTO"); process.exit(1); } await p.addStyleTag({ content: "*{transition:none!important}" });
  let da = 0, n = 0; for (const x of ps.split(",")) { const [a, t] = x.split("@").map(Number); await p.evaluate(([da, a, t]) => { const m = window.mostra, n = Math.max(1, Math.round(t * 30)); m.segui.nato = 9; for (let i = 1; i <= n; i++) { m.orologi(da + (a - da) * i / n, 1 / 30); m.segui.ora += 1 / 30; } m.disegna(a, 0); m.disegna(a, 0); }, [da, a, t]); da = a; await p.waitForTimeout(60); await p.screenshot({ path: `${out}-${String(n++).padStart(2, "0")}.png` }); process.stdout.write(`${x} `); }
  console.log(); await b.close(); s.close();
})();
