// Video «quattro filosofi»: quattro intelligenze artificiali scelgono un filosofo antico. Sala scura, mondo bianco, blu, galleria, sala.
// Uso: node pipeline/promo/filosofi/filosofi.mjs <cartella>. Tutti i tempi vengono da frasi.json. Materiali e passaggi: LEGGIMI.md
import { promises as fs } from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { riquadro, freccia, testo, figura, cerchio, STILE, MOTORE } from "../ragazzi/mappa.mjs";
const QUI = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.resolve(QUI, "../../.."), W = path.resolve(process.argv[2]), dir = path.join(W, "comp"), A = path.join(dir, "assets"), R0 = path.join(W, "../ragazzi");
const J = JSON.parse(await fs.readFile(path.join(QUI, "frasi.json"))), FINE = J.fine, F = {}; for (const k in J.frasi) F[k] = [J.frasi[k][1], +(J.frasi[k][1] + J.frasi[k][2]).toFixed(3)];
const D = (k) => F[k][0];
await fs.mkdir(A, { recursive: true });
const copia = (da, a = path.basename(da)) => fs.copyFile(da, path.join(A, a));
for (const p of ["600-normal", "800-normal", "900-normal", "900-italic"]) await copia(path.join(R0, "fonts/package/files", `montserrat-latin-${p}.woff2`), `m${p.slice(0, 5)}.woff2`);
for (const f of ["crimson-text-semibold.woff2", "dm-sans-500.woff2"]) await copia(path.join(ROOT, "public/assets/fonts", f));
for (const f of ["gsap.min.js", "SplitText.min.js"]) await copia(path.join(ROOT, "pipeline/node_modules/gsap/dist", f));
await copia(path.join(ROOT, "public/assets/img/logo/scritta-elegante-lupo.svg"), "nome.svg"); await copia(path.join(ROOT, "pipeline/galleria/sito/a/parete.webp")); await copia(path.join(QUI, "carta.webp"));
const REGIA = await fs.readFile(path.join(QUI, "../regia.js"), "utf8");
// marchi delle quattro IA, mai modificati: servono solo a dire chi parla
const LOGHI = {}; for (const [k, f] of [["chatgpt", "openai"], ["gemini", "gemini-color"], ["grok", "grok"], ["claude", "claude-color"]]) { let s = await fs.readFile(path.join(W, "loghi/svg/package/icons", f + ".svg"), "utf8"); s = s.replace(/height="1em"/, 'height="512"').replace(/width="1em"/, 'width="512"').replaceAll("currentColor", "#0b0f16"); await fs.writeFile(path.join(A, k + ".svg"), s); LOGHI[k] = k; }
const NOMI = { chatgpt: "ChatGPT", gemini: "Gemini", grok: "Grok", claude: "Claude" };

const { openSync } = createRequire(path.join(ROOT, "pipeline/package.json"))("fontkit"), FORME = {};
for (const [id, file, uso] of [["N", "m900-n.woff2", "ABCDEFGHIKLMNOPQRSTUVZÀÈÌÒ!?'.,:0123456789 «»"], ["I", "m900-i.woff2", "ABCDEFGHIKLMNOPQRSTUVZÀÈÌÒ!?'.,:0123456789 «»"], ["C", "crimson-text-semibold.woff2", "ABCDEFGHILMNOPQRSTUVZabcdefghilmnopqrstuvzèò!?.,' "]]) {
  const f = openSync(path.join(A, file)), g = {}, k = {}, cc = [...new Set(uso)], SEGNI = { moveTo: "M", lineTo: "L", quadraticCurveTo: "Q", bezierCurveTo: "C" };
  for (const c of cc) { const q = f.glyphForCodePoint(c.codePointAt(0)); g[c] = { w: q.advanceWidth, d: q.path.commands.filter((x) => SEGNI[x.command]).map((x) => [SEGNI[x.command], ...x.args]) }; }
  for (const a of cc) for (const b of cc) { const q = f.layout(a + b); if (q.positions.length === 2) { const d = q.positions[0].xAdvance - g[a].w; if (d) k[a + b] = d; } }
  FORME[id] = { em: f.unitsPerEm, alta: f.capHeight, cifra: Math.max(..."0123456789".split("").map((c) => g[c]?.w || 0)), g, k };
}
await fs.writeFile(path.join(W, "forme-grezze.json"), JSON.stringify(FORME));
for (const p of ["../ragazzi/forme.json", "forme.json"]) { const U = JSON.parse(await fs.readFile(path.join(QUI, p)).catch(() => "{}")); for (const f in U) for (const c in U[f]) if (FORME[f]?.g[c]) FORME[f].g[c].d = U[f][c]; }
const largo = (s, font, corpo, sp = 0) => [...s].reduce((x, c, i) => { if (!FORME[font].g[c]) throw Error(`manca "${c}" (${c.codePointAt(0).toString(16)}) in ${font}: ${s}`); return x + (FORME[font].g[c].w + (FORME[font].k[c + (s[i + 1] || "")] || 0)) * corpo / FORME[font].em + sp * corpo; }, 0);
await createRequire(path.join(ROOT, "pipeline/package.json"))("esbuild").build({ entryPoints: [path.join(QUI, "scena.js")], bundle: true, minify: true, format: "iife", globalName: "LETTERE", outfile: path.join(A, "lettere.js"), alias: { three: path.join(ROOT, "pipeline/galleria/sito/lib/three.module.js") }, logLevel: "error" });

const N = "#0f1c33", G = "#3d9bd8", MARCHIO = JSON.parse(await fs.readFile(path.join(QUI, "../ragazzi/marchio.json")));
// stazioni del mondo bianco, tutte sulla riga y = 0; il blu sta piu' in basso
const X = { dom: 1400, epi: 3300, q1: 4800, era: 6700, q2: 8250, ari: 10200, soc: 11900, nls: 13400 }, YB = 6000;
// ---- tempi dei passaggi
const T1 = +(D("d1") - .22).toFixed(3);            // dalla sala al bianco
const TM = D("m1") - .42, TA = D("ari") - .22;     // mappa: entra, si tuffa
const TB = D("io") - .08;                          // tuffo nel blu
const TG = D("p1") - .16, TS = D("pos") - .10;     // galleria vera, sala finale
const E0 = D("scr") - .30, L0 = E0 + 1.72;         // barra dei commenti, luce

const chip = (id, chi, x, y, k = 1) => `<div class="chip" id="${id}" style="left:${x}px;top:${y}px"><div class="cc" style="transform:translate(-50%,-50%) scale(${k})"><img src="assets/${chi}.svg"><span>${NOMI[chi]}</span></div></div>`;
// citazione: parole che si accendono con la voce
const cita = (id, x, y, w, righe) => `<div class="cita" id="${id}" style="left:${x - w / 2}px;top:${y}px;width:${w}px">${righe.map((r) => `<p>${r.split(" ").map((p) => `<b${p.startsWith("*") ? ' class="f"' : ""}>${p.replace("*", "")}</b>`).join(" ")}</p>`).join("")}</div>`;
const RISP = Array.from({ length: 9 }, (_, i) => { const c = (n) => { const v = Math.sin((i + 1) * 91.7 + n * 37.3) * 4371.3; return v - Math.floor(v); }; return { i, x: (c(1) - .5) * 190, r: (c(2) - .5) * 15, w: [540 + c(3) * 112, 420 + c(4) * 240, 240 + c(5) * 260] }; });
const lupo = await fs.readFile(path.join(ROOT, "public/assets/img/logo/lupo.svg"), "utf8"), TR = [...lupo.matchAll(/<path d="([^"]+)"/g)].map((m) => m[1]);
// il lupo diviso in quattro quarti, uno per filo: ogni contorno va al quarto in cui sta il suo centro
const pezzi = TR.flatMap((d) => d.match(/M[^M]+/g)).map((d) => { const n = d.match(/-?[\d.]+/g).map(Number); let a = 1e9, b = -1e9, c = 1e9, e = -1e9; for (let i = 0; i < n.length; i += 2) { a = Math.min(a, n[i]); b = Math.max(b, n[i]); c = Math.min(c, n[i + 1]); e = Math.max(e, n[i + 1]); } return { d, cx: (a + b) / 2, cy: (c + e) / 2, grande: b - a > 300 }; });
const LX = 0, LY = YB - 30, LK = 1.16, MED = [["epitteto", -335, YB - 640, "VOLONTÀ", "v1"], ["eraclito", 335, YB - 640, "GIUDIZIO", "v2"], ["aristotele", -335, YB + 500, "DISCIPLINA", "v3"], ["socrate", 335, YB + 500, "CORAGGIO", "v4"]];
const FILI = MED.map(([, x, y], i) => { const su = i < 2, sx = i % 2 ? 1 : -1, ax = LX + sx * (su ? 150 : 95), ay = LY + (su ? -215 : 215); return su ? `M${x},${y + 118}C${x},${y + 260} ${ax + sx * 130},${ay - 90} ${ax},${ay}` : `M${x},${y - 118}C${x},${y - 250} ${ax + sx * 120},${ay + 100} ${ax},${ay}`; });

const html = `<!doctype html><html lang="it"><head><meta charset="utf-8"><style>
@font-face{font-family:"M";font-weight:600;src:url("assets/m600-n.woff2")}@font-face{font-family:"M";font-weight:800;src:url("assets/m800-n.woff2")}@font-face{font-family:"M";font-weight:900;src:url("assets/m900-n.woff2")}@font-face{font-family:"M";font-weight:900;font-style:italic;src:url("assets/m900-i.woff2")}
@font-face{font-family:"D";src:url("assets/dm-sans-500.woff2")}
*{margin:0;padding:0;box-sizing:border-box}html,body{width:1080px;height:1920px;overflow:hidden;background:#fbfbfa}
#root{position:relative;width:1080px;height:1920px;overflow:hidden;background:#fbfbfa;font-family:"M";color:${N}}
#vista{position:absolute;inset:-90px;overflow:hidden}#mondo{position:absolute;left:90px;top:90px;width:0;height:0;transform-origin:0 0}#mondo>*{position:absolute}svg{overflow:visible}img{display:block}
#foglio,#foglio i{position:absolute;inset:0}#foglio{opacity:0;background:#f4f3f0 url("assets/carta.webp")}#foglio i{background:radial-gradient(1150px 1500px at 34% 22%,rgba(255,255,255,.62),rgba(255,255,255,0) 62%),radial-gradient(1500px 1900px at 50% 46%,rgba(120,130,145,0) 52%,rgba(120,130,145,.16))}
.via,.tratto,.filo{stroke-dasharray:1000 1100}.via{fill:none;stroke-linejoin:round}
.chip{width:0;height:0}.cc{position:absolute;display:flex;align-items:center;gap:22px;height:132px;padding:0 44px 0 30px;border-radius:66px;background:linear-gradient(170deg,#fff,#f6f5f2 70%,#efeeea);box-shadow:inset 0 3px 2px #fff,inset 3px 0 2px rgba(255,255,255,.9),inset 0 -4px 5px rgba(30,45,70,.10),0 2px 0 #e3e3df,0 5px 0 #d6d7d5,0 8px 0 #c9cccd,0 16px 20px rgba(15,28,51,.20),0 34px 60px rgba(15,28,51,.20);white-space:nowrap;font:800 62px/1 "M";letter-spacing:-.03em}.cc img{width:76px;height:76px}
.tondo{width:160px;height:160px;margin:-80px 0 0 -80px;border-radius:42px;background:linear-gradient(160deg,#fff,#dfe9f1 60%,#cddbe6);box-shadow:inset 0 0 0 3px rgba(255,255,255,.95),inset 0 -10px 22px rgba(90,130,165,.22),0 3px 10px rgba(15,28,51,.14),0 24px 46px rgba(15,28,51,.22);display:flex;align-items:center;justify-content:center}.tondo img{width:80px;height:80px}
.cita p{font:900 84px/1.16 "M";letter-spacing:-.035em;white-space:nowrap;text-align:center}.cita b{display:inline-block;font-weight:900;opacity:.13}.cita b.f{color:${G};font-style:italic}
.carta{background:linear-gradient(168deg,#fff,#f8f7f4 60%,#f1f0ec);border-radius:46px;box-shadow:inset 0 3px 2px #fff,inset 3px 0 2px rgba(255,255,255,.9),inset 0 -4px 5px rgba(30,45,70,.10),0 2px 0 #e3e3df,0 5px 0 #d6d7d5,0 8px 0 #c9cccd,0 18px 24px rgba(15,28,51,.17),0 44px 80px rgba(15,28,51,.19)}
#stampa{left:${X.epi - 300}px;top:-420px;width:600px;height:790px;background:#efe9dd;padding:20px;box-shadow:0 4px 12px rgba(15,28,51,.2),0 50px 90px rgba(15,28,51,.28);border-radius:6px}
#stampa svg{display:block}
#quadro{left:${X.era - 350}px;top:-460px;width:700px;height:850px;border-radius:8px;background:linear-gradient(135deg,#e0c083,#8a6a35 30%,#cfa965 52%,#79592a 78%,#d9b777);box-shadow:0 6px 16px rgba(15,28,51,.3),0 60px 100px rgba(15,28,51,.36)}
#tela{position:absolute;inset:30px;overflow:hidden;box-shadow:inset 0 0 0 6px rgba(20,12,4,.65);background:#07080b}#tela img{position:absolute;left:-10px;top:0;width:660px;height:auto}#lumeq{position:absolute;inset:0;background:radial-gradient(420px 460px at 46% 30%,rgba(7,8,11,0),rgba(7,8,11,.2) 75%,rgba(7,8,11,.6))}#nero{position:absolute;inset:0;background:#07080b}
.risp{width:760px;height:236px;margin:-118px 0 0 -380px;border-radius:40px;background:linear-gradient(168deg,#fff,#f7f6f3 60%,#efeeea);box-shadow:inset 0 3px 2px #fff,inset 3px 0 2px rgba(255,255,255,.9),inset 0 -4px 5px rgba(30,45,70,.10),0 2px 0 #e3e3df,0 5px 0 #d6d7d5,0 8px 0 #c9cccd,0 14px 18px rgba(15,28,51,.20),0 26px 44px rgba(15,28,51,.16);z-index:4}.risp i{position:absolute;left:52px;height:26px;border-radius:13px;background:#c6d2e2;box-shadow:inset 0 5px 6px rgba(28,48,88,.34),inset 0 -1px 2px rgba(255,255,255,.5),0 2px 1px #fff}
#regge{width:760px;height:236px;border-radius:40px;z-index:7;color:#fff;font:italic 900 70px/1 "M";letter-spacing:-.04em;white-space:nowrap}#regge>i{position:absolute;inset:0;border-radius:inherit}#blur{background:linear-gradient(180deg,#4aa9e6,${G});box-shadow:inset 0 4px 3px rgba(255,255,255,.55),inset 0 -5px 7px rgba(12,50,90,.28),0 3px 0 #3486bd,0 9px 0 #2a6fa1,0 0 90px 30px rgba(61,155,216,.30),0 40px 70px rgba(15,28,51,.32)}#regge .risp{left:0;top:0;width:100%;height:100%;margin:0;border-radius:inherit}#regge span{position:absolute;left:190px;top:50%;transform:translateY(-54%)}#regge span b{display:inline-block;font-weight:900;white-space:pre}#regge svg{position:absolute;left:46px;top:50%;margin-top:-56px}
.ombra{border-radius:50%;background:radial-gradient(closest-side,rgba(10,21,38,.34),rgba(10,21,38,.12) 55%,rgba(10,21,38,0))}
#cassa{left:${X.nls - 450}px;top:330px;width:900px;height:200px;border-radius:100px}#scrive{position:absolute;left:62px;top:0;font:46px/194px "D";color:#66758a;white-space:pre}#punta{position:absolute;left:58px;top:62px;width:5px;height:70px;background:${G}}#manda{position:absolute;right:26px;top:26px;width:142px;height:142px;border-radius:50%;background:${N}}
#blu{left:-3000px;top:${YB - 1500}px;width:6000px;height:3000px;background:radial-gradient(1250px 1500px at 50% 50%,#1d3d75,#142b55 42%,#0b1830 78%)}
.med{width:252px;height:252px;margin:-126px 0 0 -126px;border-radius:50%;overflow:hidden;border:7px solid #d9f1ff;box-shadow:0 0 50px rgba(89,177,232,.65),0 20px 50px rgba(0,0,0,.45)}.med img{width:100%;height:100%}
.parola{width:520px;margin-left:-260px;text-align:center;color:#fff;font:italic 900 62px/1 "M";letter-spacing:-.03em;white-space:nowrap;text-shadow:0 0 26px rgba(143,205,240,.75),0 4px 10px rgba(3,10,28,.6)}.parola small{display:block;font:800 38px/1.25 "M";letter-spacing:-.01em;color:#8fcdf0}
#nome2{left:-430px;top:${YB + 470}px;width:860px}#nome2 img{width:860px}
#buio{position:absolute;inset:0;background:${N};opacity:0}
#lettere{position:absolute;left:0;top:0;width:1080px;height:1920px;pointer-events:none}
#finale{position:absolute;inset:0;opacity:0;background:#05080f}#galleria{position:absolute;inset:0;width:1080px;height:1920px}
#credito{position:absolute;left:66px;top:1640px;font:500 28px/1 "D";color:#fff;opacity:0;text-shadow:0 1px 8px rgba(0,0,0,.8)}
#barra{position:absolute;left:90px;top:1330px;width:900px;height:164px;opacity:0}#fondo{position:absolute;inset:0;background:#f5f3ee;border-radius:82px;box-shadow:0 20px 60px rgba(0,0,0,.5);overflow:hidden}#dico{position:absolute;left:62px;top:0;font:800 52px/160px "M";letter-spacing:-.02em;color:${N};white-space:pre}#dico b{font-weight:800;opacity:0}#cursore{position:absolute;left:58px;top:46px;width:5px;height:72px;background:${G}}#invia{position:absolute;right:24px;top:24px;width:116px;height:116px;border-radius:50%;background:${G}}
#lampo{position:absolute;top:0;left:0;width:400px;height:164px;background:linear-gradient(100deg,rgba(143,205,240,0),rgba(89,177,232,.95) 45%,#fff 58%,rgba(143,205,240,0))}
#scuro{position:absolute;inset:0;opacity:0;background:radial-gradient(900px 1000px at 540px 800px,#13294c,#0a1730 48%,#050b18)}#alone{position:absolute;left:0;top:260px;width:1080px;height:1080px;opacity:0;background:radial-gradient(closest-side,rgba(89,177,232,.34),rgba(89,177,232,.10) 48%,rgba(89,177,232,0))}
#luce{position:absolute;left:100px;top:0;width:880px;height:0;opacity:0}#luce i{position:absolute;left:0;top:-3px;width:880px;height:6px;border-radius:3px;background:linear-gradient(90deg,rgba(143,205,240,0),#cfeaff 14%,#fff 50%,#cfeaff 86%,rgba(143,205,240,0));box-shadow:0 0 14px rgba(143,205,240,.9),0 0 46px rgba(89,177,232,.7)}
#nome{position:absolute;left:0;top:1236px;width:1080px;text-align:center}#nome img{width:800px;height:auto;margin:auto}#invito{position:absolute;left:0;top:1376px;width:1080px;text-align:center;font:44px/60px "D";color:#a9cbe4;opacity:0}#invito b{font:900 46px/60px "M";color:#fff}
#fonti{position:absolute;left:-9999px;top:0;width:10px;height:10px;overflow:hidden}#fonti img{position:absolute}
${STILE}
.rq:not(.vuoto)>.fo{box-shadow:inset 0 3px 2px #fff,inset 3px 0 2px rgba(255,255,255,.9),inset 0 -4px 5px rgba(30,45,70,.10),0 2px 0 #e3e3df,0 5px 0 #d6d7d5,0 8px 0 #c9cccd,0 18px 24px rgba(15,28,51,.17),0 40px 70px rgba(15,28,51,.18)}.rq>.fo[style*="#fff"]{background:linear-gradient(168deg,#fff,#f8f7f4 60%,#f1f0ec)!important}#r-no>.fo{box-shadow:inset 0 4px 3px rgba(150,190,230,.45),inset 0 -5px 7px rgba(0,0,0,.4),0 3px 0 #0b1730,0 9px 0 #081022,0 34px 60px rgba(15,28,51,.34)}#r-sor>.fo{box-shadow:inset 0 4px 3px rgba(255,255,255,.55),inset 0 -5px 7px rgba(12,50,90,.28),0 3px 0 #3486bd,0 9px 0 #2a6fa1,0 34px 60px rgba(15,28,51,.28)}.rq:not(.vuoto)>.bo{opacity:.85}
#evidenzia{left:${X.dom - 458}px;top:-429px;width:960px;height:150px;border-radius:14px 30px 18px 26px;background:linear-gradient(94deg,#8fcdf0,#b9e2f8 60%,#9fd6f4);transform-origin:0 50%;box-shadow:inset 0 3px 2px rgba(255,255,255,.7),inset 0 -3px 4px rgba(30,90,140,.22),0 4px 0 #86bfe0,0 16px 26px rgba(15,28,51,.20)}
#mappa{position:absolute;inset:0;z-index:2;overflow:hidden;visibility:hidden;perspective:2200px;perspective-origin:50% 46%}#piano{position:absolute;left:540px;top:880px;width:0;height:0;transform-origin:0 0}#piano>*{position:absolute}
#telo{left:-700px;top:-1000px;width:1400px;height:3440px;border-radius:26px;background-color:#f1efea;background-image:repeating-linear-gradient(0deg,rgba(15,28,51,.028) 0 2px,transparent 2px 5px),repeating-linear-gradient(90deg,rgba(255,255,255,.55) 0 2px,transparent 2px 5px);box-shadow:0 10px 30px rgba(15,28,51,.25),0 70px 160px rgba(15,28,51,.4)}#telo svg{position:absolute;inset:0}
.dent{display:flex;align-items:center;justify-content:center;gap:16px;font:800 56px/1 "M";letter-spacing:-.03em;white-space:nowrap}.dent img{width:64px;height:64px}.vis{border-radius:50%;overflow:hidden;box-shadow:0 0 0 7px #fff,0 12px 22px 4px rgba(15,28,51,.34)}.vis img{width:100%;height:100%}
</style></head><body>
<div id="root" data-composition-id="video" data-start="0" data-duration="${FINE}" data-width="1080" data-height="1920" data-fps="60">
<audio id="mus" src="assets/musica.wav" data-start="0" data-duration="${FINE}" data-track-index="3"></audio>
<div id="fonti">${["parete.webp", "aristotele.png", "aristotele-z.png", "socrate.png", "socrate-z.png", "epitteto.jpg", "eraclito.jpg", "epitteto-v.jpg", "chatgpt.svg", "gemini.svg", "grok.svg", "claude.svg"].map((f) => `<img id="t-${f.replace(/\..*/, "")}" src="assets/${f}" ${f === "aristotele.png" ? 'data-k="1.2733"' : f === "socrate.png" ? 'data-k="1.34"' : ""}>`).join("")}</div>
<svg width="0" height="0" style="position:absolute"><filter id="sfoca" x="0" y="0" width="1" height="1"><feGaussianBlur id="gauss" stdDeviation="0 0" edgeMode="duplicate"/></filter></svg>
<div id="foglio"><i></i></div><div id="vista"><div id="mondo">
<div id="blu"></div>
<svg id="linee" width="10" height="10" style="left:0;top:0"></svg>
<div id="evidenzia"></div>
${["chatgpt", "gemini", "grok", "claude"].map((c, i) => `<div class="tondo" id="to${i}" style="left:${X.dom - 285 + i * 190}px;top:246px"><img src="assets/${c}.svg"></div>`).join("")}
<svg id="nodi" width="10" height="10" style="left:0;top:0">${freccia("n1", `M${X.epi - 270},-622C${X.epi - 270},-520 ${X.epi - 60},-540 ${X.epi - 40},-436`)}${freccia("n2", `M${X.epi + 270},-622C${X.epi + 270},-520 ${X.epi + 60},-540 ${X.epi + 40},-436`)}${freccia("n3", `M${X.era},-630V-480`)}${freccia("n4", `M${X.soc},-630V-520`)}</svg>
${chip("c-gpt", "chatgpt", X.epi - 270, -690, .92)}${chip("c-gem", "gemini", X.epi + 270, -690, .92)}
<div id="stampa"><svg width="560" height="750" viewBox="0 0 560 750"><defs><mask id="tratteggio" maskUnits="userSpaceOnUse" x="0" y="0" width="560" height="750">${[[34, 0], [-52, 1], [80, 2]].map(([g, i]) => `<path class="tratto segno" pathLength="1000" fill="none" stroke="#fff" stroke-width="${[30, 34, 96][i]}" transform="rotate(${g} 280 375)" d="M${Array.from({ length: 34 }, (_, j) => `${j % 2 ? 900 : -340},${-260 + j * 38}`).join("L")}"/>`).join("")}</mask></defs><image href="assets/epitteto.jpg" x="-5" y="0" width="570" height="750" preserveAspectRatio="xMidYMid slice" mask="url(#tratteggio)"/></svg></div>
${chip("c-q1", "chatgpt", X.q1, -640)}
<div class="carta" id="k1" style="left:${X.q1 - 480}px;top:-520px;width:960px;height:500px"><i id="k1b" style="position:absolute;inset:0;border-radius:inherit;background:linear-gradient(180deg,#4aa9e6,${G})"></i></div>
${cita("t-q1", X.q1, -474, 960, ["«Mi interessa", "concentrarmi su ciò", "che posso *davvero", "*governare.»"])}
${chip("c-gro", "grok", X.era, -700)}
<div id="quadro"><div id="tela"><img src="assets/eraclito.jpg"><div id="lumeq"></div><div id="nero"></div></div></div>
${chip("c-q2", "grok", X.q2, -720, .82)}
${RISP.map((r) => `<div class="risp" id="ri${r.i}" style="left:${X.q2 + r.x}px;top:${520 - r.i * 26}px"><i style="top:52px;width:${r.w[0]}px"></i><i style="top:104px;width:${r.w[1]}px"></i><i style="top:156px;width:${r.w[2]}px"></i></div>`).join("")}
<div id="regge" style="left:${X.q2}px;top:330px"><i id="blur"></i><div class="risp" id="bianca">${RISP[4].w.map((w, i) => `<i style="top:${52 + i * 52}px;width:${w}px"></i>`).join("")}</div><svg id="ok" width="112" height="112" viewBox="-56 -56 112 112"><circle r="54" fill="#fff"/><path id="spunta" class="tratto" pathLength="1000" d="M-24,2L-7,20L26,-19" fill="none" stroke="${G}" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/></svg><span>${[..."ciò che regge!"].map((c) => `<b>${c}</b>`).join("")}</span></div>
<div class="ombra" style="left:${X.ari - 380}px;top:420px;width:900px;height:260px" id="om1"></div>
<div class="ombra" style="left:${X.soc - 380}px;top:380px;width:900px;height:260px" id="om2"></div>
${chip("c-cla", "claude", X.soc, -700)}
${chip("c-q4", "claude", X.nls, -700, .9)}
<div class="carta" id="cassa"><div id="scrive"></div><div id="punta"></div><div id="manda"><svg width="142" height="142" viewBox="-71 -71 142 142"><path d="M0,30V-28M-25,-5L0,-30L25,-5" fill="none" stroke="#fff" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/></svg></div></div>
<svg id="fili" width="10" height="10" style="left:0;top:0"><g fill="none" stroke-linecap="round" style="filter:blur(16px)" opacity=".75">${FILI.map((d, i) => `<path class="filo f${i}" pathLength="1000" d="${d}" stroke="#59b1e8" stroke-width="26"/>`).join("")}</g><g fill="none" stroke-linecap="round">${FILI.map((d, i) => `<path class="filo f${i}" pathLength="1000" d="${d}" stroke="#6fc0f2" stroke-width="11"/><path class="filo f${i}" pathLength="1000" d="${d}" stroke="#f2fbff" stroke-width="4" transform="translate(${i % 2 ? -13 : 13} 0)"/>`).join("")}</g>
<g transform="translate(${LX - 242 * LK} ${LY - 287 * LK}) scale(${LK})"><g id="pieno">${TR.map((d) => `<path d="${d}" fill="url(#argento)" fill-rule="evenodd"/>`).join("")}</g><g id="neon">${[["#3f9fe0", 11, .55, 13], ["#6fc3f5", 6, .9, 4], ["#e9f8ff", 3.1, 1, 0]].map(([c, w, o, b]) => `<g fill="none" stroke="${c}" stroke-width="${w}" stroke-linejoin="round" opacity="${o}"${b ? ` style="filter:blur(${b}px)"` : ""}>${pezzi.map((p) => { const q = (p.cy > 287 ? 2 : 0) + (p.cx > 242 ? 1 : 0); return `<path class="tratto lp q${p.grande ? "g" : q}" pathLength="1000" d="${p.d}"/>`; }).join("")}</g>`).join("")}</g></g><defs><linearGradient id="argento" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#b9d6ea"/></linearGradient></defs></svg>
${MED.map(([n, x, y, p], i) => `<div class="med" id="md${i}" style="left:${x}px;top:${y}px"><img src="assets/${n}-v.jpg"></div><div class="parola" id="pa${i}" style="left:${x}px;top:${y + (i < 2 ? -190 : 142)}px">${p}${i === 3 ? "<small>di chiedere</small>" : ""}</div>`).join("")}
<div id="nome2"><img src="assets/nome.svg"></div>
</div></div>
<div id="mappa"><div id="piano"><div id="telo"><svg width="1400" height="3440" fill="none"><rect x="34" y="34" width="1332" height="3372" rx="14" stroke="${G}" stroke-width="7" stroke-dasharray="30 18" stroke-linecap="round"/><rect x="50" y="50" width="1300" height="3340" rx="8" stroke="${N}" stroke-opacity=".5" stroke-width="3" stroke-dasharray="20 14"/></svg></div>
<svg id="frecce" width="10" height="10" style="left:0;top:0">${freccia("f1", "M-250,254C-250,360 -150,360 -110,440")}${freccia("f2", "M250,254C250,360 150,360 110,440")}${freccia("f3", "M0,606V722")}${freccia("f4", "M-240,1566C-240,1670 -120,1670 -80,1750")}${freccia("f5", "M240,1566C240,1670 120,1670 80,1750")}</svg>
${[["r-gem", -250, "epitteto", "gemini"], ["r-gro", 250, "eraclito", "grok"]].map(([id, x, v, chi]) => riquadro({ id, x, y: 0, w: 460, h: 500, dentro: cerchio(230, 190, 168) + figura(`<div class="vis" style="width:284px;height:284px"><img src="assets/${v}-v.jpg"></div>`, "left:88px;top:48px", .03) + figura(`<div class="dent"><img src="assets/${chi}.svg"><span>${NOMI[chi]}</span></div>`, "left:0;width:460px;top:396px", .16) })).join("")}
${riquadro({ id: "r-no", x: 0, y: 524, w: 760, h: 156, r: 50, bordo: N, fondo: `linear-gradient(180deg,#1b3257,${N} 62%)`, dentro: testo("L'HA SFIDATO!", `left:0;width:760px;text-align:center;top:44px;font:900 70px/1 "M";letter-spacing:-.02em;color:#fff`) })}
${riquadro({ id: "r-dis", x: 0, y: 968, w: 960, h: 470, dentro: `<div style="left:0;top:0;width:960px;height:132px;background:#eaf4fb"></div>` + figura(`<div class="dent"><img src="assets/gemini.svg"><span>Gemini</span></div>`, "left:0;width:960px;top:34px") + testo("«Serve disciplina", `left:0;width:960px;text-align:center;top:160px;font:italic 900 88px/1 "M";letter-spacing:-.04em;color:${G}`, .02) + testo("pratica, non il rifiuto", `left:0;width:960px;text-align:center;top:262px;font:900 78px/1 "M";letter-spacing:-.045em;color:${N}`, .84) + testo("del sapere.»", `left:0;width:960px;text-align:center;top:358px;font:900 78px/1 "M";letter-spacing:-.045em;color:${N}`, 2.0) })}
${riquadro({ id: "r-sor", x: 0, y: 1318, w: 620, h: 146, r: 73, bordo: G, fondo: `linear-gradient(180deg,#4aa9e6,${G})`, dentro: testo("SORPRESA!", `left:0;width:620px;text-align:center;top:34px;font:italic 900 84px/1 "M";letter-spacing:-.035em;color:#fff`) })}
${[["r-g2", -240, "grok"], ["r-c2", 240, "chatgpt"]].map(([id, x, chi]) => riquadro({ id, x, y: 1490, w: 440, h: 150, r: 60, dentro: figura(`<div class="dent"><img src="assets/${chi}.svg"><span>${NOMI[chi]}</span></div>`, "left:0;width:440px;top:43px") })).join("")}
${riquadro({ id: "r-ari", x: 0, y: 2030, w: 800, h: 540, vuoto: 1, fondo: "rgba(255,255,255,.72)", dentro: cerchio(400, 212, 176, .1) + figura(`<div style="width:240px;text-align:center;font:italic 900 270px/1 'M';color:${N}">?</div>`, "left:280px;top:76px", .16) + testo("LA STESSA SECONDA SCELTA", `left:0;width:800px;text-align:center;top:436px;font:900 47px/1 "M";letter-spacing:-.03em;color:${G}`, .06) })}
</div></div>
<div id="buio"></div>
<div id="finale"><video id="galleria" class="clip" src="assets/galleria.mp4" data-start="${TG.toFixed(4)}" data-duration="${(TS + .5 - TG).toFixed(4)}" data-track-index="1" muted playsinline></video></div>
<div id="scuro"></div><div id="alone"></div><canvas id="lettere" width="1080" height="1920"></canvas>
<div id="credito">Created with Grok</div>
<div id="nome"><img src="assets/nome.svg" alt=""></div><div id="invito">Scrivi <b>il tuo filosofo</b> nei commenti</div><div id="luce"><i></i><i></i></div>
<canvas id="marchio" width="10" height="10" style="display:none"></canvas>
<div id="barra"><div id="fondo"><div id="lampo"></div><i id="velo" style="position:absolute;inset:0;border-radius:inherit;box-shadow:inset 0 0 0 5px rgba(240,248,255,.9),inset 0 0 40px rgba(255,255,255,.5)"></i></div><div id="dico">${[..."Il mio filosofo è…"].map((x) => `<b>${x}</b>`).join("")}</div><div id="cursore"></div><div id="invia"><svg width="116" height="116" viewBox="-58 -58 116 116"><path d="M0,26V-24M-22,-4L0,-26L22,-4" fill="none" stroke="#fff" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/></svg></div></div>
</div>
<script src="assets/gsap.min.js"></script><script src="assets/SplitText.min.js"></script><script src="assets/lettere.js"></script>
<script>
${REGIA}
${MOTORE}
const PASSO=${Math.min(.2, (D("sce") - D("qa") - .65) / 8).toFixed(3)},FINE=${FINE},F=${JSON.stringify(F)},D=(k)=>F[k][0],X=${JSON.stringify(X)},YB=${YB},T1=${T1},TM=${TM},TA=${TA},TB=${TB},TG=${TG},TS=${TS};
// una sola linea doppia passa sotto tutte le stazioni
const V=via("va","M300,900C700,900 700,330 1000,330H1880C2300,330 2400,800 2850,800H3720C4100,800 4150,640 4400,640H5200C5700,640 5800,800 6250,800H7150C7500,800 7560,860 7800,860H8900");
const W2=via("vb","M9300,860H10700C11050,860 11150,800 11450,800H12400C12800,800 12850,760 13000,760H14300");
const carro=(t0,d,xa,xb,y,za,zb,ra=0,rb=0,rx=0)=>(t)=>{const p=1-Math.pow(1-clamp((t-t0)/d),2.4);return[mix(xa,xb,p),y,Math.log(mix(za,zb,p)),rx,mix(ra,rb,p)];};
const quadro=gira([
 [0,7,fermo(0,1,X.dom-300,0,1,1)],
 [T1-.05,5,carro(T1-.05,2.4,X.dom-60,X.dom+6,20,.95,1.03,32,5,2),[X.dom-260,20,Math.log(.9),2,40]],
 [D("e1")-.34,5.0,carro(D("e1")-.34,2.6,X.epi-90,X.epi,-60,.93,.99,36,5)],
 [D("e4")-.3,4.4,carro(D("e4")-.3,1.6,X.epi,X.epi+10,30,1.0,1.07,3,-5)],
 [D("e5")-.24,5.0,carro(D("e5")-.24,2.2,X.q1-90,X.q1,-190,.95,1.02,36,6)],
 [D("q1")+1.3,3.4,carro(D("q1")+1.3,2.2,X.q1,X.q1+4,-150,1.02,1.06,3,-3)],
 [D("vol")-.5,5.2,carro(D("vol")-.5,1.4,X.q1,X.q1+10,70,1.03,1.09,2,-6)],
 [D("g1")-.26,5.0,carro(D("g1")-.26,1.5,X.era-90,X.era-6,-120,.94,1.0,36,6)],
 [D("g2")+.45,4.6,carro(D("g2")+.45,1.1,X.era,X.era+10,20,1.02,1.08,3,-5)],
 [D("qa")-.24,5.0,carro(D("qa")-.24,2.4,X.q2-90,X.q2,-40,.93,.99,34,5)],
 [D("sce")-.12,5.4,carro(D("sce")-.12,1.2,X.q2,X.q2+6,0,1.0,1.03,3,-4)],
 [D("ten")-.05,4.8,carro(D("ten")-.05,1.6,X.q2+4,X.q2,60,1.04,1.12,-3,4)],
 [TA-.4,5.0,()=>[X.ari-260,0,Math.log(.86),4,40]],
 [TA,5.0,carro(TA,2.4,X.ari-60,X.ari,-20,.94,1.0,30,6,3),[X.ari-200,0,Math.log(.8),4,36]],
 [D("div")-.1,4.4,carro(D("div")-.1,2.6,X.ari,X.ari+8,40,1.0,1.06,4,-7,2)],
 [D("cla")-.28,5.0,carro(D("cla")-.28,1.8,X.soc-90,X.soc-6,-90,.94,1.0,36,6)],
 [D("soc")+.1,4.6,carro(D("soc")+.1,1.4,X.soc,X.soc+8,0,1.0,1.05,4,-5)],
 [D("pre")-.26,5.0,carro(D("pre")-.26,1.8,X.nls-90,X.nls-6,-60,.95,1.0,36,6)],
 [D("nls")+.7,4.6,carro(D("nls")+.7,1.6,X.nls-4,X.nls,30,1.02,1.07,4,-3)],
 [TB-.5,10.5,fermo(TB,1,X.nls+353,430,60,70)],
 [TB,5,fermo(TB,2.2,0,YB-40,1.0,1.06),[0,YB-40,Math.log(1.6),0,0]],
 [D("tut")-.12,4.2,fermo(D("tut")-.12,5.4,0,YB-10,.92,.965)],
 [D("sf")-.1,4.0,fermo(D("sf")-.1,1.7,0,YB+70,1.04,1.10)],
 [TG-.22,8,fermo(TG-.22,.5,0,LYV,2.2,5)]
],FINE,["linee","fili","nodi"],1900);
{const T=[[T1,0],[D("d2")+.6,.150],[D("e1")-.4,.165],[D("e1")+.9,.405],[D("e5")-.35,.42],[D("e5")+.9,.575],[D("g1")-.4,.59],[D("g1")+.9,.79],[D("qa")-.35,.80],[D("qa")+1.0,1]],U=[[TA-.1,0],[TA+.9,.27],[D("cla")-.35,.285],[D("cla")+.9,.61],[D("pre")-.35,.63],[D("pre")+.9,1]];
 const corre=(l,T)=>({_t:0,get t(){return this._t;},set t(t){this._t=t;let i=0;while(i<T.length-2&&t>T[i+1][0])i++;const[a,x]=T[i],[b,y]=T[i+1];l.p=mix(x,y,E("sine.inOut")(clamp((t-a)/(b-a))));}});for(const[l,q]of[[V,T],[W2,U]])tl.fromTo(corre(l,q),{t:0},{t:FINE,duration:FINE,ease:"none"},0);}
const spuntaChip=(id,t)=>{tl.fromTo("#"+id,{scale:0,rotation:-7,opacity:0},{scale:1,rotation:0,opacity:1,duration:.5,ease:"back.out(1.7)"},t);tl.fromTo("#"+id+" img",{rotation:-90,scale:.4},{rotation:0,scale:1,duration:.55,ease:"power3.out"},t+.04);};
const parole=(id,t,d)=>{const e=[...document.querySelectorAll("#"+id+" b")],n=e.map((x)=>x.textContent.length+1.5),S=n.reduce((a,b)=>a+b,0);let k=0;e.forEach((x,i)=>{tl.fromTo(x,{opacity:.13,y:10},{opacity:1,y:0,duration:.22,ease:"power2.out"},t+d*k/S-.06);k+=n[i];});};
// ---- la domanda
for(let i=0;i<4;i++)tl.fromTo("#to"+i,{scale:0,y:60,rotation:-60},{scale:1,y:0,rotation:0,duration:.5,ease:"back.out(1.6)"},D("d1")+.05+i*.11);
tl.fromTo("#evidenzia",{scaleX:0,skewX:-8},{scaleX:1,skewX:-8,duration:.45,ease:"power2.inOut"},D("d2")+.62);
// ---- Epitteto: due linee, una stampa che si disegna a tratti
spuntaChip("c-gpt",D("e1")-.12);spuntaChip("c-gem",D("e2")-.06);tira("n1",D("e3")-.25,.34,D("e5")+.9);tira("n2",D("e3")-.12,.34,D("e5")+.9);
tl.fromTo("#stampa",{opacity:0,y:70,rotation:5,scale:.9},{opacity:1,y:0,rotation:-1.6,scale:1,duration:.6,ease:"power3.out"},D("e3")-.1);document.querySelectorAll(".segno").forEach((e,i)=>tl.fromTo(e,{strokeDashoffset:1002},{strokeDashoffset:0,duration:[.95,.8,.55][i],ease:"sine.inOut"},D("e3")+.12+[0,.32,.72][i]));
// ---- prima citazione
spuntaChip("c-q1",D("e5")-.05);{const a=D("e5")+.40,x=X.q1;tl.fromTo("#k1",{opacity:0,left:x-250,top:-700,width:500,height:120,borderRadius:60,rotation:0},{opacity:1,duration:.06,ease:"none"},a);tl.fromTo("#k1b",{opacity:0},{opacity:1,duration:.16},a+.03);
 tl.to("#k1",{left:x-440,top:-400,width:880,height:84,borderRadius:42,rotation:7,duration:.36,ease:"power3.inOut"},a+.02);tl.to("#k1b",{opacity:0,duration:.26,ease:"power1.in"},a+.40);
 tl.to("#k1",{left:x-480,top:-520,width:960,height:500,borderRadius:46,rotation:-1.6,duration:.36,ease:"power3.inOut"},a+.38);tl.to("#k1",{rotation:0,duration:.45,ease:"back.out(2)"},a+.74);tl.fromTo("#t-q1",{opacity:0},{opacity:1,duration:.3},a+.62);}parole("t-q1",D("q1"),F.q1[1]-F.q1[0]);
// ---- Eraclito: il quadro si accende
spuntaChip("c-gro",D("g1")-.06);tira("n3",D("g1")+.42,.28,D("qa")+.4);
tl.fromTo("#quadro",{opacity:0,scale:.9,y:60},{opacity:1,scale:1,y:0,duration:.6,ease:"power3.out"},D("g1")+.4);tl.fromTo("#nero",{opacity:1},{opacity:0,duration:.85,ease:"sine.inOut"},D("g2")-.05);tl.fromTo("#tela img",{scale:1.16,x:-18,y:-10},{scale:1.02,x:0,y:0,duration:2.6,ease:"power2.out"},D("g2")-.1);
// ---- risposte: si accumulano, una sola resta
spuntaChip("c-q2",D("qa")-.05);
for(let i=0;i<9;i++){const r=RISP(i),e="#ri"+i,t=D("qa")+.18+i*PASSO;tl.set(e,{opacity:0},0);tl.fromTo(e,{opacity:0,y:-1050,rotation:r*3+14*(i%2?1:-1)},{opacity:1,y:0,rotation:r,duration:.42,ease:"power3.in",immediateRender:false},t);tl.to(e,{y:7,duration:.06,yoyo:true,repeat:1},t+.42);
 if(i===4)continue;const s=i%2?1:-1;tl.to(e,{x:s*(1150+60*i),y:-160-((i*137)%420),rotation:s*(40+i*9),duration:.55,ease:"power2.in"},D("sca")-.06+(8-i)*.035);tl.set(e,{opacity:0},D("sca")+1);}
tl.to("#ri4",{y:-86,x:${(-RISP[4].x).toFixed(1)},rotation:0,scale:1.05,borderColor:"${G}",duration:.5,ease:"power3.out"},D("sce")-.04);tl.set("#ri4",{zIndex:6},D("sce")-.04);
tl.set(["#regge","#c-q2","#ri4"],{autoAlpha:0},TM+.72);{const a=D("ten")+.10,r="#regge";tl.set(r,{xPercent:-50,yPercent:-50,opacity:0,scale:1.05},0);tl.set(r,{opacity:1},a);tl.set("#ri4",{opacity:0},a+.02);
 tl.fromTo("#bianca i",{opacity:1},{opacity:0,duration:.12},a);tl.fromTo("#bianca",{opacity:1},{opacity:0,duration:.26,ease:"power1.in"},a+.04);tl.fromTo("#blur",{opacity:0},{opacity:1,duration:.05,ease:"none"},a+.05);tl.to(r,{width:900,height:96,borderRadius:48,rotation:8,duration:.34,ease:"power3.inOut"},a);
 tl.fromTo("#regge span b",{opacity:0,yPercent:60},{opacity:1,yPercent:0,duration:.18,ease:"power2.out",stagger:.022},a+.26);
 tl.to(r,{width:760,height:236,borderRadius:40,rotation:-3,scale:1.14,duration:.34,ease:"power3.inOut"},a+.44);tl.to(r,{rotation:0,scale:1.12,duration:.42,ease:"back.out(2.2)"},a+.78);
 tl.fromTo("#ok",{scale:0,rotation:-50},{scale:1,rotation:0,duration:.34,ease:"back.out(2)"},a+.50);}tl.fromTo("#spunta",{strokeDashoffset:1002},{strokeDashoffset:0,duration:.35,ease:"power2.out"},D("ten")+.72);
// ---- la mappa del disaccordo
{const K=passa([[TM,0,-10,1.0,16,-10],[TM+.75,0,20,1.08,4,-4],[D("m1")+.62,0,230,.90,4,3],[F.m1[1],0,420,1.0,3,3],[D("q3")+.35,0,900,.98,3,-3],[F.q3b[1],0,980,1.09,2,-4],[D("s1")+.4,0,900,.52,7,3],[D("s1b")+.22,0,1300,1.12,3,-3],[D("s2")+.15,0,1440,.94,4,3],[D("s3")+.25,0,1750,.88,4,-3],[TA-.34,-20,1970,1.16,1,-1],[TA+.02,-300,1850,16,0,0]]);
const piano=$("#piano"),mappa=$("#mappa"),vai={_t:0,get t(){return this._t;},set t(t){this._t=t;const on=t>=TM&&t<TA;mappa.style.visibility=on?"visible":"hidden";if(!on)return;const[x,y,z,rx,ry]=K(t),k=Math.exp(z),e=1-Math.pow(1-clamp((t-TM)/.6),3.2);piano.style.transform="translateY("+((1-e)*2300).toFixed(2)+"px) rotateX("+(rx+(1-e)*24).toFixed(3)+"deg) rotateY("+ry.toFixed(3)+"deg) rotate("+((1-e)*-7).toFixed(3)+"deg) scale("+k.toFixed(5)+") translate("+(-x).toFixed(2)+"px,"+(-y).toFixed(2)+"px)";}};
tl.fromTo(vai,{t:0},{t:FINE,duration:FINE,ease:"none"},0);const m=D("m1");
nasce("r-gem",m-.12);nasce("r-gro",m+.14);tira("f1",m+.55,.28,TA);tira("f2",m+.62,.28,TA);nasce("r-no",m+.74,{passo:.018});alone("r-no",m+1.1,.4,.7);
tira("f3",D("q3")-.22,.22,TA);nasce("r-dis",D("q3")-.26,{passo:.03});
nasce("r-sor",D("s1b")-.24,{passo:.016});alone("r-sor",D("s1b")+.1,.4,.7);nasce("r-g2",D("s2")-.22);nasce("r-c2",D("s2")+.24);tira("f4",D("s3")-.12,.3,TA);tira("f5",D("s3")-.05,.3,TA);nasce("r-ari",D("s3")+.2,{vuoto:1,passo:.012});}
tl.fromTo("#bianco",{opacity:0},{opacity:0,duration:.01},0);
for(const[e,a,z]of[["#om1",TA+.1,D("cla")-.1],["#om2",D("soc")-.3,D("nls")]]){tl.fromTo(e,{opacity:0},{opacity:1,duration:.5},a);tl.to(e,{opacity:0,duration:.3},z);}
// ---- Claude, Socrate, la risposta inventata che si cancella
spuntaChip("c-cla",D("cla")+.08);tira("n4",D("soc")-.36,.26,D("pre")+.3);spuntaChip("c-q4",D("pre")-.08);
tl.fromTo("#cassa",{opacity:0,y:70,scale:.92},{opacity:1,y:0,scale:1,duration:.45,ease:"power3.out"},D("inv")-.42);
{const s="La risposta è sicuramente…",a=D("inv")-.02,n=s.length,c=document.createElement("canvas").getContext("2d"),box=$("#scrive"),pu=$("#punta"),batti={_t:0,get t(){return this._t;},set t(t){this._t=t;const v=t-a,k=v<.72?Math.round(clamp(v/.68)*n):v<.98?n:Math.round((1-clamp((v-.98)/.30))*n);box.textContent=s.slice(0,Math.max(0,k));pu.style.transform="translateX("+box.offsetWidth+"px)";}};tl.fromTo(batti,{t:0},{t:FINE,duration:FINE,ease:"none"},0);}
tl.fromTo("#buio",{opacity:0},{opacity:1,duration:.16,ease:"none"},TB-.17);tl.set("#buio",{opacity:0},TB);
// ---- carta: la grana scorre con la telecamera e svanisce nelle corse
tl.fromTo("#foglio",{opacity:0},{opacity:1,duration:.55,ease:"sine.out"},T1);tl.fromTo("#foglio",{opacity:0},{opacity:1,duration:.5,ease:"sine.inOut",immediateRender:false},TA);
{const f=$("#foglio"),g={_t:0,get t(){return this._t;},set t(t){this._t=t;const c=quadro.cam(t),b=quadro.cam(t+1/60),v=Math.hypot(b.x-c.x,b.y-c.y)*c.z,l=640*c.z;f.style.backgroundImage=v>34?"none":'url("assets/carta.webp")';f.style.backgroundSize=l.toFixed(2)+"px";f.style.backgroundPosition=(540-c.x*c.z).toFixed(2)+"px "+(960-c.y*c.z).toFixed(2)+"px";}};tl.fromTo(g,{t:0},{t:FINE,duration:FINE,ease:"none"},0);}
// ---- blu: quattro fili formano il lupo
tl.set("#pieno",{opacity:0},0);tl.set("#nome2",{opacity:0},0);
["v1","v2","v3","v4"].forEach((k,i)=>{const t=D(k),m="#md"+i;tl.fromTo(m,{scale:.2,opacity:0},{scale:.74,opacity:.62,duration:1.0,ease:"power3.out"},TB+.12+i*.09);tl.fromTo(m,{scale:.74,opacity:.62},{scale:1,opacity:1,duration:.5,ease:"back.out(1.6)",immediateRender:false},D("tut")+.12+i*.17);tl.fromTo("#pa"+i,{opacity:0,y:26,scale:.85},{opacity:1,y:0,scale:1,duration:.32,ease:"power3.out"},t-.08);tl.fromTo(m,{boxShadow:"0 0 50px rgba(89,177,232,.35),0 20px 50px rgba(0,0,0,.45)"},{boxShadow:"0 0 120px rgba(143,205,240,1),0 20px 50px rgba(0,0,0,.45)",duration:.3,yoyo:true,repeat:1},t-.05);
 tl.fromTo(".f"+i,{strokeDashoffset:1002},{strokeDashoffset:0,duration:.42,ease:"power2.inOut"},t-.06);tl.fromTo(".q"+i,{strokeDashoffset:1002},{strokeDashoffset:0,duration:.8,ease:"power1.inOut"},t+.28);});
tl.fromTo(".qg",{strokeDashoffset:1002},{strokeDashoffset:0,duration:3.2,ease:"sine.inOut"},D("v1")+.3);
tl.to(["#md0","#md1","#md2","#md3"],{scale:.0,opacity:0,duration:.42,ease:"power2.in",stagger:.03},D("sf")-.12);tl.to([0,1,2,3].map((i)=>"#pa"+i),{opacity:0,duration:.25},D("sf")-.14);tl.to([".f0",".f1",".f2",".f3"],{opacity:0,duration:.35},D("sf")-.05);
tl.fromTo("#pieno",{opacity:0},{opacity:1,duration:.5,ease:"sine.inOut"},D("sf")-.05);tl.to("#neon",{opacity:0,duration:.45,ease:"sine.inOut"},D("sf")+.12);tl.fromTo("#nome2",{opacity:0,clipPath:"inset(-20px 430px -20px 430px)"},{opacity:1,clipPath:"inset(-20px 0px -20px 0px)",duration:.65,ease:"power3.inOut",immediateRender:false},D("sf")+.4);
// ---- galleria vera
tl.to("#nome2",{opacity:0,duration:.13,ease:"none"},TG-.24);tl.fromTo("#galleria",{scale:1},{scale:1.5,duration:.5,ease:"power2.in",immediateRender:false},TS-.27);
tl.fromTo("#finale",{opacity:0},{opacity:1,duration:.2,ease:"none"},TG);
tl.fromTo("#credito",{opacity:0},{opacity:.8,duration:.3},.3);tl.to("#credito",{opacity:0,duration:.15},T1-.3);tl.to("#credito",{opacity:.8,duration:.2},TG+.1);
// ---- commenti: la barra scende, si scrive, diventa luce, la luce diventa il G7
const e0=${E0},L0=${L0};tl.fromTo("#barra",{opacity:0},{opacity:1,duration:.08,ease:"none"},e0);
tl.fromTo("#fondo",{left:280,top:-130,width:286,height:288,borderRadius:58,backgroundColor:"rgba(176,194,212,.80)"},{left:-20,top:22,width:940,height:120,borderRadius:60,backgroundColor:"rgba(245,243,238,1)",duration:.40,ease:"power3.inOut"},e0+.03);tl.to("#fondo",{left:0,top:0,width:900,height:164,borderRadius:82,duration:.34,ease:"back.out(2)"},e0+.42);
tl.fromTo("#velo",{opacity:1},{opacity:0,duration:.3},e0+.1);tl.fromTo("#invia",{scale:0,rotation:-90},{scale:1,rotation:0,duration:.36,ease:"back.out(1.9)"},e0+.38);tl.fromTo("#cursore",{opacity:0},{opacity:1,duration:.1},e0+.36);
{const b=[...document.querySelectorAll("#dico b")],c=$("#cursore"),l=b.map((x)=>x.offsetLeft+x.offsetWidth);b.forEach((x,i)=>{const t=e0+.42+i*.048;tl.set(x,{opacity:1},t);tl.set(c,{x:l[i]+4},t);});}
tl.to("#invia",{scale:.8,duration:.09,yoyo:true,repeat:1,ease:"power2.out"},L0-.16);tl.fromTo("#lampo",{x:-420},{x:920,duration:.4,ease:"power2.inOut"},L0);tl.to(["#dico","#cursore","#invia"],{opacity:0,duration:.16,ease:"none"},L0+.24);
tl.fromTo("#fondo",{clipPath:"inset(0px 0px 0px 0px round 82px)"},{clipPath:"inset(80px 0px 80px 0px round 3px)",duration:.26,ease:"power3.in",immediateRender:false},L0+.24);tl.set("#barra",{visibility:"hidden"},L0+.5);
tl.fromTo("#credito",{opacity:.8},{opacity:0,duration:.4,immediateRender:false},L0+.3);
tl.set("#luce",{opacity:1},L0+.48);tl.fromTo("#luce",{y:1412,scaleX:.9},{y:800,scaleX:1.12,duration:.52,ease:"power3.inOut"},L0+.48);
tl.fromTo("#luce i:nth-child(1)",{y:0,x:0},{y:-9,x:70,duration:.3,ease:"power2.inOut"},L0+.86).fromTo("#luce i:nth-child(2)",{y:0,x:0},{y:9,x:-70,duration:.3,ease:"power2.inOut"},L0+.86);tl.to("#luce",{scaleX:0,duration:.3,ease:"power3.in"},L0+1.0);tl.set("#luce",{opacity:0},L0+1.3);
tl.fromTo("#nome",{clipPath:"inset(-20px 540px -20px 540px)"},{clipPath:"inset(-20px 0px -20px 0px)",duration:.85,ease:"power3.inOut"},L0+1.62);tl.fromTo("#nome",{scale:1.1},{scale:1,duration:1.3,ease:"power3.out"},L0+1.62);tl.fromTo("#invito",{opacity:0,y:24},{opacity:1,y:0,duration:.5,ease:"power3.out"},L0+2.05);
// ---- lettere 3D
const SCRITTE=${JSON.stringify([
  { fisso: 1, centro: 1, x: 0, y: -730, dura: [.5, D("h2") - .05], esce: .22, ombra: 0, su: 40, gira: [[-16, 18], [4, -8]], righe: [{ testo: "LA STESSA DOMANDA", font: "N", corpo: 82, tinta: "pietra", spesso: .26, dopo: .5, passo: .01 }, { testo: "A 4 IA.", font: "I", corpo: 210, tinta: "pietra", spesso: .24, dopo0: .22, passo: .04 }] },
  { fisso: 1, centro: 1, x: 0, y: -765, dura: [D("h2") + .0, T1 + .02], esce: .3, ombra: 0, su: 40, gira: [[-14, -16], [3, 7]], righe: [{ testo: "2 HANNO RISPOSTO", font: "N", corpo: 98, tinta: "pietra", spesso: .26, dopo: .42, dopo0: .05, passo: .018 }, { testo: "ALLO STESSO MODO.", font: "N", corpo: 98, tinta: "pietra", spesso: .26, dopo: .46, dopo0: 1.0, passo: .018 }, { testo: "SENZA SAPERLO!", font: "I", corpo: 120, tinta: "pietrac", spesso: .24, dopo0: D("h3") - D("h2") - .1, passo: .024 }] },
  { centro: 1, x: X.dom, y: -545, dura: [D("d1") + .02, D("e1") + .3], righe: [{ testo: "QUALE", font: "N", corpo: 150, tinta: "notte", dopo: .42, dopo0: D("d2") - D("d1") - .14, passo: .026 }, { testo: "FILOSOFO", font: "N", corpo: 164, tinta: "notte", dopo: .42, dopo0: D("d2") - D("d1") + .28, passo: .026 }, { testo: "ANTICO TI", font: "N", corpo: 150, tinta: "notte", dopo: .42, dopo0: D("d2") - D("d1") + .90, passo: .024 }, { testo: "RAPPRESENTA?", font: "I", corpo: 116, tinta: "mare", dopo0: D("d2") - D("d1") + 1.42, passo: .024 }] },
  { centro: 1, x: X.epi, y: 460, dura: [D("e4") - .1, D("e5") + .5], righe: [{ testo: "EPITTETO", font: "I", corpo: 180, tinta: "notte", passo: .03 }] },
  { centro: 1, x: X.q1, y: 190, dura: [D("vol") - .55, D("g1") + .5], gira: [[-9, 14], [4, -10]], righe: [{ testo: "VOLONTÀ", font: "I", corpo: 180, spazio: -.03, tinta: "cuoio", spesso: .17, dopo: .34, luce: [D("vol") - .46, .95] }, { testo: "PURA!", font: "I", corpo: 180, spazio: -.03, tinta: "cuoio", spesso: .17, luce: [D("vol") + .0, .8] }] },
  { centro: 1, x: X.era, y: 470, dura: [D("g2") + .42, D("qa") + .4], righe: [{ testo: "ERACLITO", font: "I", corpo: 180, tinta: "notte", passo: .03 }] },
  { centro: 1, x: X.q2, y: -590, dura: [D("qa") - .02, D("sce") + .12], esce: .2, righe: [{ testo: "«NON MI BASTA", font: "N", corpo: 116, tinta: "notte", dopo: .42, passo: .02 }, { testo: "ACCUMULARE", font: "I", corpo: 138, tinta: "mare", dopo: .42, dopo0: .55, passo: .024 }, { testo: "RISPOSTE.", font: "N", corpo: 138, tinta: "notte", dopo0: 1.05, passo: .024 }] },
  { centro: 1, x: X.q2, y: -590, dura: [D("sce") - .04, TM + .66], esce: .01, righe: [{ testo: "SCELGO,", font: "N", corpo: 170, tinta: "notte", dopo: .42, passo: .022 }, { testo: "SCARTO,", font: "N", corpo: 170, tinta: "mare", dopo: .42, dopo0: D("sca") - D("sce"), passo: .022 }, { testo: "TENGO SOLO", font: "I", corpo: 140, tinta: "notte", dopo0: D("ten") - D("sce") - .02, passo: .02 }] },
  { centro: 1, x: X.ari, y: -690, dura: [D("ari") - .08, D("div") - .04], esce: .18, righe: [{ testo: "ARISTOTELE", font: "I", corpo: 146, tinta: "notte", passo: .026 }] },
  { centro: 1, x: X.ari, y: -760, dura: [D("div") - .06, D("cla") + .3], righe: [{ testo: "DIVENTI CIÒ", font: "N", corpo: 112, tinta: "notte", dopo: .4, passo: .024 }, { testo: "CHE RIPETI", font: "N", corpo: 124, tinta: "mare", dopo0: .56, passo: .026 }] },
  { centro: 1, x: X.soc, y: 600, dura: [D("soc") + .36, D("pre") + .4], righe: [{ testo: "SOCRATE", font: "I", corpo: 196, tinta: "notte", passo: .03 }] },
  { centro: 1, x: X.nls, y: -540, dura: [D("pre") - .06, TB], righe: [{ testo: "PREFERISCO DIRE", font: "N", corpo: 98, tinta: "notte", dopo: .8, passo: .024 }, { testo: "«NON", font: "I", corpo: 290, spazio: -.04, tinta: "cuoio", spesso: .16, dopo: .32, luce: [D("nls") - .3, .8] }, { testo: "LO SO»", font: "I", corpo: 250, spazio: -.04, tinta: "cuoio", spesso: .16, luce: [D("nls") - .1, .8] }] },
  { centro: 1, x: X.nls, y: 206, dura: [D("inv") - .1, TB], righe: [{ testo: "CHE INVENTARE UNA RISPOSTA.", font: "N", corpo: 58, tinta: "mare", passo: .02 }] },
  { centro: 1, x: 0, y: YB - 330, dura: [TB + .02, D("tut") + .12], esce: .25, ombra: .35, gira: [[-18, 24], [3, -12]], righe: [{ testo: "STO COSTRUENDO", font: "N", corpo: 84, tinta: "neve", dopo: .6, dopo0: .14, passo: .022 }, { testo: "UN MARCHIO", font: "N", corpo: 138, tinta: "cielo", dopo: .5, dopo0: .68, passo: .03 }, { testo: "DA ZERO.", font: "I", corpo: 216, spazio: -.02, tinta: "neve", spesso: .24, dopo0: D("zer") - TB - .22, passo: .04 }] },
  { centro: 1, x: 0, y: YB - 150, dura: [D("tut") + .10, D("v1") + .42], esce: .25, ombra: .3, gira: [[-16, 20], [3, -10]], righe: [{ testo: "TUTTE", font: "N", corpo: 130, tinta: "cielo", dopo: .42, passo: .03 }, { testo: "E 4.", font: "I", corpo: 270, tinta: "neve", dopo0: .5, passo: .05 }] },
  { fisso: 1, centro: 1, x: 0, y: 215, dura: [D("p1") + .02, D("p2") - .30], esce: .16, ombra: .5, gira: [[-16, 22], [4, -12]], righe: [{ testo: "Linea", font: "C", corpo: 150, tinta: "argento", spesso: .26, dopo: .42, passo: .014 }, { testo: "elegante", font: "C", corpo: 184, tinta: "argento", spesso: .24, dopo0: .14, passo: .018 }] },
  { fisso: 1, x: -448, y: -800, dura: [D("p2") + .12, D("p3") - .12], esce: .16, ombra: 0, su: 40, gira: [[-16, 20], [4, -9]], righe: [{ testo: "LINEA", font: "N", corpo: 71, tinta: "neve", dopo: .5, passo: .016 }, { testo: "SPORTIVA.", font: "I", corpo: 124, tinta: "oro", dopo0: .14, passo: .02 }] },
  { fisso: 1, centro: 1, x: 0, y: 470, dura: [D("p3") + .1, D("pos") - .06], esce: .16, ombra: 0, gira: [[-14, 12], [3, -6]], righe: [{ testo: "Un solo lupo.", font: "C", corpo: 132, tinta: "argento", passo: .02 }] },
  { fisso: 1, centro: 1, x: 0, y: -760, dura: [D("pos") + .1, D("tu") + .04], esce: .22, ombra: 0, su: 40, gira: [[-14, 14], [3, -6]], righe: [{ testo: "UN POSTO", font: "N", corpo: 124, spesso: .26, tinta: "pietra", dopo: .42, passo: .024 }, { testo: "È ANCORA LIBERO.", font: "I", corpo: 104, spesso: .26, tinta: "pietrac", dopo0: .5, passo: .022 }] },
  { fisso: 1, centro: 1, x: 0, y: -760, dura: [D("tu") - .06, L0 + .5], esce: .3, ombra: 0, su: 40, gira: [[-14, -14], [3, 6]], righe: [{ testo: "TU,", font: "I", corpo: 160, spesso: .26, tinta: "pietrac", dopo: .4, passo: .04 }, { testo: "CHI CI METTI?", font: "N", corpo: 116, spesso: .26, tinta: "pietra", dopo0: .42, passo: .032 }] },
  { fisso: 1, centro: 1, x: -38, y: 268, dura: [D("tu") + .3, E0 + .10], esce: .16, ombra: 0, su: 60, gira: [[-10, -40], [2, 30]], righe: [{ testo: "?", font: "N", corpo: 258, tinta: "pietrac", spesso: .26 }] },
].map((q) => ({ ombra: .2, ...q, righe: q.righe.map((x) => { const w = largo(x.testo, x.font, x.corpo, x.spazio || 0), m = q.fisso ? 930 : q.centro ? 870 : 880; return w > m ? { ...x, corpo: Math.floor(x.corpo * m / w) } : x; }) })))};
const h1=D("h1b"),cam1=[[0,-1.5,1.75,2.1,-.7,1.42,0,40],[.5,-1.15,1.77,2.35,-.55,1.48,-.2,40],[1.45,.02,1.98,5.7,-.04,1.84,-.8,40],[D("h2"),.2,2.05,6.1,-.05,1.9,-.8,39],[D("h2")+1.5,-.35,2.1,5.5,-.22,1.95,-.9,38],[T1-.5,-.5,2.1,5.2,-.2,1.95,-.9,38],[T1-.26,.30,1.72,2.2,.56,1.6,0,34],[T1-.06,.49,1.68,.44,.50,1.675,0,16],[T1+.03,.49,1.68,.40,.50,1.675,0,16]];
const p0=TS-.05,cam2=[[p0,.2,3.0,12.5,0,2.3,-.8,40],[D("pos")+.55,-.5,2.6,6.2,0,2.15,-.8,40],[F.pos[1],-.35,2.4,8.0,0,2.0,0,39],[D("tu")+.7,.15,2.3,7.9,0,1.98,.2,38],[D("scr")+.6,.35,2.25,7.7,0,1.96,.3,37.5],[L0V+1,.4,2.2,7.3,0,1.95,.3,37]];
const tela=$("#lettere"),L3=LETTERE.lettere(tela,${JSON.stringify(FORME)},SCRITTE,quadro.cam,{largo:1080,alto:1920,F,posti:{ari:[X.ari,-30],soc:[X.soc,-60]},vuoto:.86,salaA:T1,salaF:p0,fineSala:L0+.94,cam1,cam2,finale:{pezzi:${JSON.stringify(MARCHIO)},t0:L0+1.02,y:800-960,scala:3.3,fine:FINE+1}});
const buioFine=(t)=>clamp((t-L0-.22)/.7),scrive={_t:0,get t(){return this._t;},set t(t){this._t=t;const map=t>=TM+.62&&t<TA;if(map)tela.style.visibility="hidden";else L3.disegna(t);
 // la mappa sta sotto le lettere: qui le lettere spariscono; la sala finale entra in dissolvenza sulla galleria
 tela.style.opacity=t>=p0&&t<p0+.2?clamp((t-p0)/.2):t>=L0+.2&&t<L0+.94?1-buioFine(t):1;const s=t>=L0+.2;tela.style.filter=s||t<T1||t>=TG||L3.fissa?"none":$("#vista").style.filter;}};
tl.fromTo("#scuro",{opacity:0},{opacity:1,duration:.1,ease:"none"},L0);tl.fromTo("#alone",{opacity:0,scale:.3},{opacity:1,scale:1,duration:.9,ease:"power2.out"},L0+.95);tl.to("#alone",{opacity:.55,duration:1.2,ease:"sine.inOut"},L0+1.9);
tl.fromTo(scrive,{t:0},{t:FINE,duration:FINE,ease:"none"},0);
tl.fromTo("#finale",{backgroundColor:"#05080f"},{backgroundColor:"#05080f",duration:.01},0);
window.__timelines=window.__timelines||{};window.__timelines.video=tl;
</script></body></html>`;
const inserisci = html.replaceAll("RISP(i)", `[${RISP.map((r) => r.r.toFixed(2))}][i]`).replaceAll("LYV", LY).replaceAll("L0V", L0).replace('tl.fromTo("#bianco",{opacity:0},{opacity:0,duration:.01},0);', "").replace('<canvas id="marchio" width="10" height="10" style="display:none"></canvas>', "");
await fs.writeFile(path.join(dir, "index.html"), inserisci);
console.log(dir, FINE);
