// Le tre riprese nella galleria, calcolate sui tempi della voce. node riprese.cjs <sito preparato> <uscita> <pezzo> <pezzi> [solo queste riprese: B2]
// <sito preparato>: copia di ../../galleria/sito senza le frasi a terra e senza quella proiettata sul maglione (vedi LEGGIMI.md)
const { chromium } = require("playwright"), fs = require("fs"), path = require("path"), G = path.resolve(__dirname, "../../galleria");
const { strada } = require(G + "/percorso.cjs"), J = JSON.parse(fs.readFileSync(__dirname + "/frasi.json")), F = Object.fromEntries(Object.entries(J.frasi).map(([k, v]) => [k, v[1]])), FPS = 60;
const c = (x) => Math.max(0, Math.min(1, x)), io = (x) => { x = c(x); return x * x * x * (x * (x * 6 - 15) + 10); }, out = (x) => 1 - Math.pow(1 - c(x), 3);
const TAGLI = { A: [0, F.h3 + .75], B1: [F.i3 + .95, F.p2 - .36], B2: [F.p2 - .36, F.p3 - .1], C: [F.p3 - .1, J.fine] };
const P = {
  A: (t) => 58.9 + .75 * c(t / (F.h2 + .2)) * (F.h2 + .2) + 7.4 * io((t - F.h2 + .15) / 1.55) + .25 * t,   // il maglione, poi dentro al lupo
  B1: (t) => { const d = 1.77; return 50.6 - 4.1 * io(t / d * .5 + .0) * 2 * .9 - .25 * t; },                // dal G7 sul petto si torna indietro: la maglia intera
  B2: (t) => t < .12 ? P.B1(D1 + t) : 91 + 6 * io((t - TUFFO) / .85),   // da qui si accendono le luci della maglia d'oro
  C: (t) => strada(79.2 + t) };
// la linea sportiva, senza stacco: dalla maglia elegante si corre nel corridoio fino allo schermo d'oro, ci si arriva di fronte come nella prima inquadratura del video, poi ci si tuffa nel G7
const D1 = TAGLI.B1[1] - TAGLI.B1[0], CORSA = 1.6, TUFFO = 1.95;
const ARRIVO = [.3, 1.62, -39.9, 1.66, 1.98, -46.57, 53], AVANTI = [.16, .03, -1.35, .02, -.07, 0, -1], RICAMO = [1.34, 2.47, -45.22, 1.725, 2.505, -46.52, 50];
const LATO = { B2: (t, strada) => {
  const v = (P.B1(D1 + .01) - P.B1(D1 - .01)) / .02, da = strada(P.B1(D1) + v * .22 * (1 - Math.exp(-t / .22))), cor = (x) => { const u = 1 - Math.pow(1 - c(x / CORSA), 1.7); return u * u * u * (u * (6 * u - 15) + 10); }, w = cor(t), g = cor(t + .1 * c(t / .2)), a = c((t - .7) / 1.9), d = io((t - TUFFO) / .88), q = .05 * Math.max(0, t - TUFFO - .5);
  return da.map((x, j) => { const m = ARRIVO[j] + AVANTI[j] * a, k = j > 2 && j < 6 ? g : w, y = x + (m - x) * k - (j === 0 ? 1.8 * w * Math.pow(1 - w, 2) : 0); return y + (RICAMO[j] - y) * (d + q * d * .3); }); } };
const SCIA = { B2: (t) => t > .1 && t < 1.25 ? 7 : t > TUFFO + .1 && t < TUFFO + .8 ? 3 : 1 };   // quanti istanti fondere in un fotogramma: la corsa lascia la scia
const PRIMA = { A: [57.5, 6], B1: [48, 6], B2: [48, 6], C: [0, 0] };
// lo stacco sul G7: la ripresa parte ingrandita sul ricamo (stessa misura di quello del quaderno) e si apre fino all'inquadratura intera
const S0 = 4.35, G7 = [767 / 2.5, 783 / 2.5], zoom = (t) => { const s = Math.exp(Math.log(S0) * (1 - io((t + .06) / 1.3))), k = 1 - Math.log(s) / Math.log(S0), px = 216 + (G7[0] - 216) * k, py = 384 + (G7[1] - 384) * k; return [432 * s, 768 * s, G7[0] * s - px, G7[1] * s - py]; };
module.exports = { TAGLI, P, LATO, FPS };
if (require.main === module) (async () => {
  const [sito, usc, a, n] = [process.argv[2], process.argv[3], +process.argv[4], +process.argv[5]], s = require(G + "/servi.cjs")(sito);
  const lista = Object.entries(TAGLI).filter(([k]) => !process.argv[6] || process.argv[6].split(",").includes(k)).flatMap(([k, [x, y]]) => Array.from({ length: Math.ceil((y - x) * FPS) + (k === "B2" ? 12 : 2) }, (_, i) => [k, i])), mia = lista.slice(Math.floor(lista.length * a / n), Math.floor(lista.length * (a + 1) / n));
  const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
  for (const k of process.argv[6] ? process.argv[6].split(",") : Object.keys(TAGLI)) {
    const q = mia.filter((x) => x[0] === k && !["", "-6", "-2"].some((h) => fs.existsSync(`${usc}/${k}/${String(x[1]).padStart(4, "0")}${h}.jpg`))).map((x) => x[1]); if (!q.length) continue; fs.mkdirSync(`${usc}/${k}`, { recursive: true });
    const g = await b.newPage({ viewport: { width: 432, height: 768 }, deviceScaleFactor: 2.5 }); await g.addInitScript("window.__prova={ris:2.5}"); await g.goto(`http://127.0.0.1:${s.address().port}/`); await g.waitForFunction("window.mostra", null, { timeout: 90000 });
    await g.addStyleTag({ content: "header,main,.continua,.suono{display:none!important}*{transition:none!important}" });
    const passo = k === "B2" ? 1.7 : 1; const prima = k === "C" ? Array.from({ length: 79.2 * 60 }, (_, i) => strada(i / 60)) : Array(PRIMA[k][1] * 60).fill(PRIMA[k][0]); const caldo = prima.length; for (let i = 0; i < q[0]; i++) prima.push(P[k](i / FPS));
    const tab = await g.evaluate(() => Array.from({ length: 141 }, (_, i) => Array.from(mostra.strada(40 + i * .1)))), via = (p) => { const x = Math.max(0, Math.min(139.99, (p - 40) * 10)), i = Math.floor(x); return tab[i].map((a, j) => a + (tab[i + 1][j] - a) * (x - i)); };
    const ora0 = k === "C" ? 0 : k === "B2" ? 20 + D1 : 20; await g.evaluate(([L, o, n, u]) => { mostra.segui.nato = 0; L.forEach((x, i) => mostra.orologi(x, (i < n ? 1 : u) / 60)); mostra.segui.ora = o; mostra.disegna(L[L.length - 1], 0); }, [prima, ora0 + (caldo + (prima.length - caldo) * passo) / 60, caldo, passo]);
    for (const i of q) { const n = SCIA[k] ? SCIA[k](i / FPS) : 1;
      for (let h = 0; h < n; h++) { const t = (i + (h - (n - 1) / 2) / n * .7) / FPS, dt = h ? 0 : passo / FPS;
        await g.evaluate(([x, d, z, l]) => { window.__lato = null; const v = l && Array.from(l); window.__lato = v && (() => v); if (z) mostra.cam.setViewOffset(z[0], z[1], z[2], z[3], 432, 768); mostra.disegna(x, d); return mostra.pronta().then((s) => { if (s) mostra.disegna(x, 0); }); }, [P[k](t), dt, k === "B1" ? zoom(t) : null, LATO[k] ? LATO[k](t, via) : null]);
        await g.screenshot({ path: `${usc}/${k}/${String(i).padStart(4, "0")}${n > 1 ? "-" + h : ""}.jpg`, type: "jpeg", quality: 95 }); } }
    await g.close();
  }
  await b.close(); s.close(); console.log("fatto", a);
})();
