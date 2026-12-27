// node registra.cjs <cartella> <pezzo> <pezzi> : registra la galleria fotogramma per fotogramma (1080x1920, 30 al secondo)
const { chromium } = require("playwright"), http = require("http"), fs = require("fs"), path = require("path");
const [out, a, n] = [process.argv[2], +process.argv[3], +process.argv[4]], R = __dirname + "/sito", M = { html: "text/html", css: "text/css", js: "text/javascript", svg: "image/svg+xml", webp: "image/webp", png: "image/png", woff2: "font/woff2" };
const K = [[0,0],[5.4,0.6],[7.0,6],[9.2,9.6],[11.0,12.2],[12.4,15],[14.6,24],[16.8,30],[19.6,36.5],[23.0,44],[25.6,50],[29.0,57.4],[30.6,60.6],[33.4,66.5],[35.4,70.8],[37.0,75],[39.6,82],[42.4,89.6],[45.8,97.5],[46.6,100],[50.0,100]], FPS = 30, N = Math.round(48.6 * FPS);
const p = (t) => { let i = 0; while (i < K.length - 2 && t > K[i + 1][0]) i++; const X = K.map((k) => k[0]), y = K.map((k) => k[1]), s = X.slice(1).map((x, j) => (y[j + 1] - y[j]) / (x - X[j])), m = X.map((_, j) => j === 0 ? 0 : j === X.length - 1 ? 0 : s[j - 1] * s[j] <= 0 ? 0 : 2 * s[j - 1] * s[j] / (s[j - 1] + s[j])), h = X[i + 1] - X[i], u = Math.min(1, (t - X[i]) / h), u2 = u * u, u3 = u2 * u; return (2 * u3 - 3 * u2 + 1) * y[i] + (u3 - 2 * u2 + u) * h * m[i] + (3 * u2 - 2 * u3) * y[i + 1] + (u3 - u2) * h * m[i + 1]; };
(async () => {
  fs.mkdirSync(out, { recursive: true }); const s = http.createServer((q, r) => { const f = path.join(R, q.url === "/" ? "index.html" : q.url); fs.readFile(f, (e, b) => { r.writeHead(e ? 404 : 200, { "content-type": M[f.split(".").pop()] || "application/octet-stream" }); r.end(b); }); }).listen(0);
  const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] }), g = await b.newPage({ viewport: { width: 432, height: 768 }, deviceScaleFactor: 2.5 });
  await g.addInitScript("window.__prova={ris:2.5}"); await g.goto(`http://127.0.0.1:${s.address().port}/`); await g.waitForFunction("window.mostra", null, { timeout: 90000 }); await g.addStyleTag({ content: "*{transition:none!important}.scorri span{animation:none!important}" }); await g.evaluate("mostra.segui.ora=0;mostra.segui.nato=0");
  const T = process.argv[5] && process.argv[5].split("-").map(Number), da = T ? T[0] : Math.floor(N * a / n), fino = T ? T[1] : Math.floor(N * (a + 1) / n);   // quinto argomento facoltativo: rifà solo i fotogrammi da-a
  // chi parte a metà ripercorre i testi senza disegnare le attese: servono solo gli ultimi due secondi
  if (da) { await g.evaluate((t) => { mostra.segui.ora = t; mostra.segui.nato = t; }, da / FPS - 2); for (let i = da - 60; i < da; i += 4) await g.evaluate(([x, d]) => mostra.disegna(x, d), [p((i + 3) / FPS), 4 / FPS]); }
  for (let i = da; i < fino; i++) { await g.evaluate(([x, d]) => mostra.disegna(x, d), [p(i / FPS), 1 / FPS]); await g.screenshot({ path: `${out}/${String(i).padStart(4, "0")}.jpg`, type: "jpeg", quality: 95 }); }
  await b.close(); s.close(); console.log("fatto", a);
})();
