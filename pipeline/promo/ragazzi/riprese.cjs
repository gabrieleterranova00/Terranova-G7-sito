// Le tre riprese nella galleria, calcolate sui tempi della voce. node riprese.cjs <sito preparato> <uscita> <pezzo> <pezzi>
// <sito preparato>: copia di ../../galleria/sito senza le frasi a terra e senza quella proiettata sul maglione (vedi LEGGIMI.md)
const { chromium } = require("playwright"), fs = require("fs"), path = require("path"), G = path.resolve(__dirname, "../../galleria");
const { strada } = require(G + "/percorso.cjs"), J = JSON.parse(fs.readFileSync(__dirname + "/frasi.json")), F = Object.fromEntries(Object.entries(J.frasi).map(([k, v]) => [k, v[1]])), FPS = 60;
const c = (x) => Math.max(0, Math.min(1, x)), io = (x) => { x = c(x); return x * x * x * (x * (x * 6 - 15) + 10); }, out = (x) => 1 - Math.pow(1 - c(x), 3);
const TAGLI = { A: [0, F.h3 + .75], B1: [F.i3 + .95, F.p2 - .08], B2: [F.p2 - .08, F.p3 - .1], C: [F.p3 - .1, J.fine] };
const P = {
  A: (t) => 58.9 + .75 * c(t / (F.h2 + .2)) * (F.h2 + .2) + 7.4 * io((t - F.h2 + .15) / 1.55) + .25 * t,   // il maglione, poi dentro al lupo
  B1: (t) => { const d = TAGLI.B1[1] - TAGLI.B1[0]; return 50.6 - 4.1 * io(t / d * .5 + .0) * 2 * .9 - .25 * t; },                // dal G7 sul petto si torna indietro: la maglia intera
  B2: (t) => { const d = TAGLI.B2[1] - TAGLI.B2[0]; return 91 + 3.6 * out(t / d) + .5 * t; },
  C: (t) => strada(79.2 + t) };
const PRIMA = { A: [57.5, 6], B1: [48, 6], B2: [90.8, 4], C: [0, 0] };
// lo stacco sul G7: la ripresa parte ingrandita sul ricamo (stessa misura di quello del quaderno) e si apre fino all'inquadratura intera
const S0 = 4.35, G7 = [767 / 2.5, 783 / 2.5], zoom = (t) => { const s = Math.exp(Math.log(S0) * (1 - io((t + .06) / 1.3))), k = 1 - Math.log(s) / Math.log(S0), px = 216 + (G7[0] - 216) * k, py = 384 + (G7[1] - 384) * k; return [432 * s, 768 * s, G7[0] * s - px, G7[1] * s - py]; };
module.exports = { TAGLI };
if (require.main === module) (async () => {
  const [sito, usc, a, n] = [process.argv[2], process.argv[3], +process.argv[4], +process.argv[5]], s = require(G + "/servi.cjs")(sito);
  const lista = Object.entries(TAGLI).flatMap(([k, [x, y]]) => Array.from({ length: Math.ceil((y - x) * FPS) + 2 }, (_, i) => [k, i])), mia = lista.slice(Math.floor(lista.length * a / n), Math.floor(lista.length * (a + 1) / n));
  const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
  for (const k of Object.keys(TAGLI)) {
    const q = mia.filter((x) => x[0] === k && !fs.existsSync(`${usc}/${k}/${String(x[1]).padStart(4, "0")}.jpg`)).map((x) => x[1]); if (!q.length) continue; fs.mkdirSync(`${usc}/${k}`, { recursive: true });
    const g = await b.newPage({ viewport: { width: 432, height: 768 }, deviceScaleFactor: 2.5 }); await g.addInitScript("window.__prova={ris:2.5}"); await g.goto(`http://127.0.0.1:${s.address().port}/`); await g.waitForFunction("window.mostra", null, { timeout: 90000 });
    await g.addStyleTag({ content: "header,main,.continua,.suono{display:none!important}*{transition:none!important}" });
    const prima = k === "C" ? Array.from({ length: 79.2 * 60 }, (_, i) => strada(i / 60)) : Array(PRIMA[k][1] * 60).fill(PRIMA[k][0]); for (let i = 0; i < q[0]; i++) prima.push(P[k](i / FPS));
    const ora0 = k === "C" ? 0 : 20; await g.evaluate(([L, o]) => { mostra.segui.nato = 0; for (const x of L) mostra.orologi(x, 1 / 60); mostra.segui.ora = o; mostra.disegna(L[L.length - 1], 0); }, [prima, ora0 + prima.length / 60]);
    for (const i of q) { await g.evaluate(([x, d, z]) => { if (z) mostra.cam.setViewOffset(z[0], z[1], z[2], z[3], 432, 768); mostra.disegna(x, d); return mostra.pronta().then((s) => { if (s) mostra.disegna(x, 0); }); }, [P[k](i / FPS), 1 / FPS, k === "B1" ? zoom(i / FPS) : null]); await g.screenshot({ path: `${usc}/${k}/${String(i).padStart(4, "0")}.jpg`, type: "jpeg", quality: 95 }); }
    await g.close();
  }
  await b.close(); s.close(); console.log("fatto", a);
})();
