// node tempo.cjs <uscita> <w> <h> <ris> <t,t,...>  fotogrammi del video ai secondi dati, con gli orologi giusti
const { chromium } = require("playwright"), http = require("http"), fs = require("fs"), path = require("path");
const [out, W, H, ris, ts] = process.argv.slice(2), R = __dirname + "/sito", M = { html: "text/html", css: "text/css", js: "text/javascript", svg: "image/svg+xml", webp: "image/webp", png: "image/png", woff2: "font/woff2", json: "application/json" };
const src = fs.readFileSync(__dirname + "/registra.cjs", "utf8"), K = eval(src.match(/const K = (\[\[.*?\]\]), FPS/)[1]), FPS = 30; eval(src.match(/const p = [^\n]*/)[0].replace("const p", "globalThis.pv"));
(async () => {
  const s = http.createServer((q, r) => fs.readFile(path.join(R, q.url === "/" ? "index.html" : q.url), (e, b) => { r.writeHead(e ? 404 : 200, { "content-type": M[q.url === "/" ? "html" : q.url.split(".").pop()] || "application/octet-stream" }); r.end(b); })).listen(0); await new Promise((o) => s.on("listening", o));
  const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] }), g = await b.newPage({ viewport: { width: +W, height: +H } }); g.on("pageerror", (e) => console.log("ERR", e.message));
  await g.addInitScript(`window.__prova={ris:${ris}}`); await g.goto(`http://127.0.0.1:${s.address().port}/`); await g.waitForFunction("window.mostra", null, { timeout: 90000 }); let fatto = 0;
  for (const t of ts.split(",").map(Number)) { const n = Math.round(t * FPS), P = []; for (let i = fatto; i < n; i++) P.push(pv(i / FPS)); fatto = n;
    await g.evaluate(([P, t]) => { for (const x of P) mostra.orologi(x, 1 / 30); mostra.segui.ora = t; mostra.segui.nato = t; mostra.disegna(P[P.length - 1], 0); mostra.disegna(P[P.length - 1], 0); }, [P, t]); await g.waitForTimeout(350); await g.screenshot({ path: `${out}-${t.toFixed(1).padStart(4, "0")}.png` }); }
  await b.close(); s.close();
})();
