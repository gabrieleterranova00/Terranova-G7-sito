// node registra.cjs <cartella> <pezzo> <pezzi> : registra la galleria fotogramma per fotogramma (1080x1920, 30 al secondo)
const { chromium } = require("playwright"), fs = require("fs"), path = require("path");
const [out, a, n] = [process.argv[2], +process.argv[3], +process.argv[4]], R = __dirname + "/sito";
const K = [[0,0],[5.4,.6],[7.0,6],[9.2,9.6],[11.2,12.2],[12.8,15],[15.0,24],[17.0,29.6],[18.6,32.2],[20.6,35.4],[21.9,36.8],[25.9,44.8],[27.5,47.2],[29.5,50.2],[30.8,51.5],[34.6,58],[36.2,60.6],[39.0,66.5],[41.0,70.8],[42.8,75.8],[44.2,79.8],[45.4,83.6],[46.6,87.6],[48.0,91.6],[49.7,94.1],[51.6,97.3],[53.0,98.7],[56.7,106.7],[58.4,109.3],[60.3,112.5],[61.6,113.9],[65.3,121.9],[67.0,124.5],[68.9,127.7],[70.2,129.1],[71.4,131.4],[73.6,135.6],[75.2,138.4],[78.2,143.6],[80.2,147.6],[81.5,149.6],[85.9,152.6],[86.7,153.4],[89.1,157.4],[90.7,160.6],[91.7,164],[99,164]], FPS = 30, N = Math.round(94.0 * FPS);
const p = (t) => { let i = 0; while (i < K.length - 2 && t > K[i + 1][0]) i++; const X = K.map((k) => k[0]), y = K.map((k) => k[1]), s = X.slice(1).map((x, j) => (y[j + 1] - y[j]) / (x - X[j])), m = X.map((_, j) => j === 0 ? 0 : j === X.length - 1 ? 0 : s[j - 1] * s[j] <= 0 ? 0 : 2 * s[j - 1] * s[j] / (s[j - 1] + s[j])), h = X[i + 1] - X[i], u = Math.min(1, (t - X[i]) / h), u2 = u * u, u3 = u2 * u; return (2 * u3 - 3 * u2 + 1) * y[i] + (u3 - 2 * u2 + u) * h * m[i] + (3 * u2 - 2 * u3) * y[i + 1] + (u3 - u2) * h * m[i + 1]; };
(async () => {
  fs.mkdirSync(out, { recursive: true }); const s = require("./servi.cjs")(R);
  const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] }), g = await b.newPage({ viewport: { width: 432, height: 768 }, deviceScaleFactor: 2.5 });
  await g.addInitScript("window.__prova={ris:2.5}"); await g.goto(`http://127.0.0.1:${s.address().port}/`); await g.waitForFunction("window.mostra", null, { timeout: 90000 }); await g.addStyleTag({ content: "*{transition:none!important}.scorri span{animation:none!important}" }); await g.evaluate("mostra.segui.ora=0;mostra.segui.nato=0");
  const T = process.argv[5] && process.argv[5].split("-").map(Number), da = T ? T[0] : Math.floor(N * a / n), fino = T ? T[1] : Math.floor(N * (a + 1) / n);   // quinto argomento facoltativo: rifà solo i fotogrammi da-a
  // chi parte a metà ripercorre tempi e testi senza disegnare
  if (da) { await g.evaluate(([P, t]) => { for (const x of P) mostra.orologi(x, 1 / 30); mostra.segui.ora = t; mostra.segui.nato = t; mostra.disegna(P[P.length - 1], 0); }, [Array.from({ length: da }, (_, i) => p(i / FPS)), da / FPS]); }
  for (let i = da; i < fino; i++) { await g.evaluate(([x, d]) => { mostra.disegna(x, d); return mostra.pronta().then((s) => { if (s) mostra.disegna(x, 0); }); }, [p(i / FPS), 1 / FPS]); await g.screenshot({ path: `${out}/${String(i).padStart(4, "0")}.jpg`, type: "jpeg", quality: 95 }); }
  await b.close(); s.close(); console.log("fatto", a);
})();
