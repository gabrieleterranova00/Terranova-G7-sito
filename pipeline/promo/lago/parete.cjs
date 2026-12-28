// node registra.cjs <cartella> <pezzo> <pezzi> [da-a] : registra la galleria fotogramma per fotogramma (1080x1920, 60 al secondo).
// I fotogrammi già fatti si saltano: se si ferma, si rilancia uguale. I suoni: registro.cjs, poi mescola.cjs
const { chromium } = require("playwright"), fs = require("fs"), path = require("path");
const [out, a, n] = [process.argv[2], +process.argv[3], +process.argv[4]], R = process.env.SITO || __dirname + "/../../galleria/sito";   // SITO: una copia ferma, se intanto si lavora sull'originale
const { strada: p, DURATA } = require("../../galleria/percorso.cjs"), FPS = +(process.env.FPS || 60), N = Math.round(DURATA * FPS);
(async () => {
  fs.mkdirSync(out, { recursive: true }); const s = require("../../galleria/servi.cjs")(R);
  const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] }), g = await b.newPage({ viewport: { width: 432, height: 768 }, deviceScaleFactor: 2.5 });
  await g.addInitScript("window.__prova={ris:2.5}"); await g.goto(`http://127.0.0.1:${s.address().port}/`); await g.waitForFunction("window.mostra", null, { timeout: 90000 }); await g.addStyleTag({ content: "body *{visibility:hidden!important}canvas{visibility:visible!important}*{transition:none!important}" }); await g.evaluate("document.querySelector('.accendi').hidden=false;mostra.segui.ora=0;mostra.segui.nato=0");
  let T = process.argv[5] && process.argv[5].split("-").map(Number), inizio = T ? T[0] : Math.floor(N * a / n), fino = T ? T[1] : Math.floor(N * (a + 1) / n);   // quinto argomento facoltativo: rifà solo i fotogrammi da-a
  let da = inizio; const nome = (i) => `${out}/${String(i).padStart(4, "0")}.jpg`; if (!T) while (da < fino && fs.existsSync(nome(da))) da++; if (da > inizio && !T) da--; if (da >= fino - 1 && !T) { await b.close(); s.close(); return; }
  // chi parte a metà ripercorre tempi e testi senza disegnare
  if (da) { await g.evaluate(([P, t]) => { for (const x of P) mostra.orologi(x, 1/40); mostra.segui.ora = t; mostra.segui.nato = t; mostra.disegna(P[P.length - 1], 0); }, [Array.from({ length: da }, (_, i) => p(i / FPS)), da / FPS]); }
  for (let i = da; i < fino; i++) { await g.evaluate(([x, d]) => { mostra.disegna(x, d); return mostra.pronta().then((s) => { if (s) mostra.disegna(x, 0); }); }, [p(i / FPS), 1 / FPS]); await g.screenshot({ path: nome(i), type: "jpeg", quality: 95 }); }
  await b.close(); s.close(); console.log("fatto", a);
})();
