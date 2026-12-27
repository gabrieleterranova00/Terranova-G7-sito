// node camera.cjs <w> <h> [sito] : percorso della telecamera, velocità e scatti secondo per secondo del video
const { chromium } = require("playwright"), http = require("http"), fs = require("fs"), path = require("path");
const [w, h] = [+process.argv[2], +process.argv[3]], R = process.argv[4] || __dirname + "/sito", src = fs.readFileSync(__dirname + "/registra.cjs", "utf8"), M = { html: "text/html", css: "text/css", js: "text/javascript", svg: "image/svg+xml", webp: "image/webp", png: "image/png", woff2: "font/woff2" };
const K = eval(src.match(/const K = (\[\[.*?\]\]), FPS/)[1]), FPS = 30; eval(src.match(/const p = [^\n]*/)[0].replace("const p", "globalThis.pv"));
(async () => {
  const s = http.createServer((q, r) => fs.readFile(path.join(R, q.url === "/" ? "index.html" : q.url), (e, b) => { r.writeHead(e ? 404 : 200, { "content-type": M[q.url.split(".").pop()] || (q.url === "/" ? "text/html" : "application/octet-stream") }); r.end(b); })).listen(0); await new Promise((o) => s.once("listening", o));
  const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] }), g = await b.newPage({ viewport: { width: w, height: h } }); await g.addInitScript("window.__prova={ris:.3}"); await g.goto(`http://127.0.0.1:${s.address().port}/`); await g.waitForFunction("window.mostra", null, { timeout: 90000 });
  const P = await g.evaluate(() => { const o = []; for (let i = 0; i <= 1000; i++) { const p = i / 10; o.push(p >= 6 && p <= 71.5 ? mostra.strada(p) : null); } return o; }); fs.writeFileSync(process.argv[5] || "camera.json", JSON.stringify({ P, T: Array.from({ length: Math.round(42.6 * 30) }, (_, i) => pv(i / FPS)) })); await b.close(); s.close(); console.log("ok", P.filter(Boolean).length);
})();
