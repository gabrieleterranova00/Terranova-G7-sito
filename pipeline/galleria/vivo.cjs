// prova dal vivo: pagina normale, scorrimento vero; poi versione ferma
const { chromium, devices } = require("playwright"), http = require("http"), fs = require("fs"), path = require("path");
const R = __dirname + "/sito", M = { html: "text/html", css: "text/css", js: "text/javascript", svg: "image/svg+xml", webp: "image/webp", png: "image/png", woff2: "font/woff2" };
(async () => {
  const s = http.createServer((q, r) => { fs.readFile(path.join(R, q.url === "/" ? "index.html" : q.url), (e, b) => { if (e) console.log("404", q.url); r.writeHead(e ? 404 : 200, { "content-type": M[q.url === "/" ? "html" : q.url.split(".").pop()] || "application/octet-stream", "content-security-policy": "default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data: blob:; font-src 'self'" }); r.end(b); }); }).listen(0), U = `http://127.0.0.1:${s.address().port}/`;
  const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
  const c = await b.newContext({ ...devices["iPhone 13"], deviceScaleFactor: 1 }), p = await c.newPage(); const E = []; p.on("console", (m) => { if (m.type() === "error" || (m.type() === "warning" && !/GPU stall|GL Driver/.test(m.text()))) E.push(m.text().slice(0, 300)); }); p.on("pageerror", (e) => E.push(e.message));
  let kb = 0; p.on("response", async (r) => { try { kb += (await r.body()).length / 1024; } catch {} });
  await p.goto(U); await p.waitForSelector("#attesa.via", { state: "attached", timeout: 60000 }); console.log("caricato, KB", Math.round(kb), "piatto?", await p.evaluate("document.documentElement.className"));
  for (const f of [.21, .5, 1]) { await p.evaluate((f) => scrollTo(0, (document.documentElement.scrollHeight - innerHeight) * f), f); await p.waitForTimeout(6500); await p.screenshot({ path: __dirname + `/scatti/vivo-${f}.png` }); console.log(f, await p.evaluate("[...document.querySelectorAll('section')].filter(s=>s.style.visibility=='visible').map(s=>s.innerText.replace(/\\s+/g,' ')).join('|')")); }
  console.log("larghezza oltre schermo:", await p.evaluate("document.documentElement.scrollWidth-innerWidth"), "errori:", E); await c.close();
  const d = await b.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: "reduce" }), q = await d.newPage(); await q.goto(U); await q.waitForTimeout(800); await q.screenshot({ path: __dirname + "/scatti/ferma.png", fullPage: true }); await b.close(); s.close();
})();
