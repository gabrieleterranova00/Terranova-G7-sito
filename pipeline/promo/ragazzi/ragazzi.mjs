// Video «ragazzi»: galleria vera, poi un unico mondo disegnato in cui la telecamera insegue la doppia linea, poi di nuovo la galleria.
// Uso: node pipeline/promo/ragazzi/ragazzi.mjs <cartella>   (materiali e passaggi: LEGGIMI.md). Tutti i tempi vengono da frasi.json: cambia la voce, si aggiusta il video.
import { promises as fs } from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
const QUI = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.resolve(QUI, "../../.."), W = path.resolve(process.argv[2]), dir = path.join(W, "comp"), A = path.join(dir, "assets");
const J = JSON.parse(await fs.readFile(path.join(QUI, "frasi.json"))), FINE = J.fine, F = {}; for (const k in J.frasi) F[k] = [J.frasi[k][1], J.frasi[k][1] + J.frasi[k][2]];
import { riquadro, freccia, testo, figura, cerchio, STILE, MOTORE } from "./mappa.mjs";
const { TAGLI } = createRequire(import.meta.url)("./riprese.cjs"), B0 = TAGLI.B1[0];
await fs.mkdir(A, { recursive: true });
const copia = (da, a = path.basename(da)) => fs.copyFile(da, path.join(A, a));
for (const f of ["apre.mp4", "chiude.mp4", "musica.wav"]) await copia(path.join(W, f));
await fs.copyFile(path.join(QUI, "../../../public/assets/img/logo/scritta-elegante-lupo.svg"), path.join(W, "comp/assets/nome.svg"));
for (const f of ["g7-filo-blu.png", "g7-filo.png", "ricamo-g7.png"]) await copia(path.join(W, "loghi", f));
for (const p of ["600-normal", "800-normal", "900-normal", "900-italic"]) await copia(path.join(W, "fonts/package/files", `montserrat-latin-${p}.woff2`), `m${p.slice(0, 5)}.woff2`);
for (const f of ["crimson-text-semibold.woff2", "dm-sans-500.woff2"]) await copia(path.join(ROOT, "public/assets/fonts", f));
for (const f of ["gsap.min.js", "SplitText.min.js"]) await copia(path.join(ROOT, "pipeline/node_modules/gsap/dist", f));
const REGIA = await fs.readFile(path.join(QUI, "../regia.js"), "utf8");

// tracciati dei caratteri che servono alle lettere 3D
const { openSync } = createRequire(path.join(ROOT, "pipeline/package.json"))("fontkit"), FORME = {};
for (const [id, file, uso] of [["N", "m900-n.woff2", "ABCDEFGHILMNOPQRSTUVZÀ!?'.,0123456789 $"], ["I", "m900-i.woff2", "ABCDEFGHILMNOPQRSTUVZÌ!?.0123456789 £"], ["C", "crimson-text-semibold.woff2", "comtifasenrLlgPhbCSvup?.,P "]]) {
  const f = openSync(path.join(A, file)), g = {}, k = {}, cc = [...new Set(uso)], SEGNI = { moveTo: "M", lineTo: "L", quadraticCurveTo: "Q", bezierCurveTo: "C" };
  for (const c of cc) { const q = f.glyphForCodePoint(c.codePointAt(0)); g[c] = { w: q.advanceWidth, d: q.path.commands.filter((x) => SEGNI[x.command]).map((x) => [SEGNI[x.command], ...x.args]) }; }
  for (const a of cc) for (const b of cc) { const q = f.layout(a + b); if (q.positions.length === 2) { const d = q.positions[0].xAdvance - g[a].w; if (d) k[a + b] = d; } }
  FORME[id] = { em: f.unitsPerEm, alta: f.capHeight, cifra: Math.max(..."0123456789".split("").map((c) => g[c]?.w || 0)), g, k };
}
await createRequire(path.join(ROOT, "pipeline/package.json"))("esbuild").build({ entryPoints: [path.join(QUI, "lettere.js")], bundle: true, minify: true, format: "iife", globalName: "LETTERE", outfile: path.join(A, "lettere.js"), alias: { three: path.join(ROOT, "pipeline/galleria/sito/lib/three.module.js") }, logLevel: "error" });

const N = "#0f1c33", G = "#3d9bd8", ORO = "#cba45c", SAGOMA = (() => { const p = [], q = (a, b, c, n = 8) => { for (let i = 0; i < n; i++) { const t = i / n, u = 1 - t; p.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]].map((v) => +v.toFixed(2))); } }; q([-19, -47], [0, -27], [19, -47], 12); q([19, -47], [32, -44], [40, -35]); q([40, -35], [50, -20], [54, -3]); q([54, -3], [45, 1], [36, 3], 4); q([36, 3], [33, -8], [30, -14], 5); q([30, -14], [27, 14], [30, 46]); q([30, 46], [0, 51], [-30, 46], 10); q([-30, 46], [-27, 14], [-30, -14]); q([-30, -14], [-33, -8], [-36, 3], 5); q([-36, 3], [-45, 1], [-54, -3], 4); q([-54, -3], [-50, -20], [-40, -35]); q([-40, -35], [-32, -44], [-19, -47]); return p; })(), MAGLIA = "M" + SAGOMA.map((v) => v.join()).join("L") + "Z";
const ALA = "M-58,-42C-150,-70 -230,-152 -300,-140C-334,-132 -334,132 -300,140C-230,152 -150,70 -58,42Z", ALA2 = ALA.replace(/-?\d+(?=,)/g, (x) => -x);
const PIEGHE = "M-66,-14C-130,-24 -180,-48 -222,-74M-66,14C-130,24 -180,48 -222,74M66,-14C130,-24 180,-48 222,-74M66,14C130,24 180,48 222,74";
const rullo = (id, y, da, a) => `<div class="anni" style="top:${y}px">ANNI</div><div class="rullo" id="${id}" style="top:${y + 96}px"><div>${Array.from({ length: a - da + 1 }, (_, i) => `<b>${da + i}</b>`).join("")}</div></div>`;
// caratteri senza contorni sovrapposti: unisci.py li prepara una volta (forme.json)
await fs.writeFile(path.join(W, "forme-grezze.json"), JSON.stringify(FORME)); const UNITE = JSON.parse(await fs.readFile(path.join(QUI, "forme.json")).catch(() => "{}")); for (const f in UNITE) for (const c in UNITE[f]) if (FORME[f]?.g[c]) FORME[f].g[c].d = UNITE[f][c];
const GAR = JSON.parse(await fs.readFile(path.join(W, "foto/garage.json")));
for (const f of ["pizza"]) await fs.copyFile(path.join(QUI, "foto", f + ".png"), path.join(W, "comp/assets", f + ".png"));
for (const f of ["mini-garage", "mini-maglie"]) await fs.copyFile(path.join(QUI, "foto", f + ".png"), path.join(W, "comp/assets", f + ".png"));
const SG = .62, GX = 5215, GY = -430, MARCHIO = JSON.parse(await fs.readFile(path.join(QUI, "marchio.json")));
// la prima parte e' una fila di stazioni sulla riga y=0: galleria 0, frase e pillola 1500, il 19 2900, il giorno e la sera 4250, garage 5700, magliette 7100, grafico XC, il miliardo da XM
const XC = 8500, XM = 9180, YC = 10150, PX = 4250 - 5472, PY = 175 - 145;
// il resto e' in colonna, piu' sotto. Il mondo e' cresciuto: 900 px in piu' dopo il contratto, altri 450 dopo il garage
const Y = (y) => y + (y > 5860 ? 900 : 0) + (y > 7750 ? 450 : 0), YP = (d) => d.replace(/(-?[\d.]+),(-?[\d.]+)/g, (_, x, y) => x + "," + Y(+y)).replace(/V(\d+)/g, (_, y) => "V" + Y(+y));
const YG = Y(11080), CX = 150, CY = 140;   // griglia delle magliette
const XMIA = 2 * CX, YMIA = YG - 5 * CY;   // la mia: una sola, azzurra, in mezzo a tutte
const CAMPO = `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='${CX}' height='${CY}' viewBox='-75 -70 150 140'><path d='${MAGLIA}' fill='#b9cfe0'/></svg>`)}")`;

const html = `<!doctype html><html lang="it"><head><meta charset="utf-8"><style>
@font-face{font-family:"M";font-weight:600;src:url("assets/m600-n.woff2")}
@font-face{font-family:"M";font-weight:800;src:url("assets/m800-n.woff2")}
@font-face{font-family:"M";font-weight:900;src:url("assets/m900-n.woff2")}
@font-face{font-family:"M";font-weight:900;font-style:italic;src:url("assets/m900-i.woff2")}
@font-face{font-family:"C";src:url("assets/crimson-text-semibold.woff2")}
@font-face{font-family:"D";src:url("assets/dm-sans-500.woff2")}
*{margin:0;padding:0;box-sizing:border-box}
html,body{width:1080px;height:1920px;overflow:hidden;background:#fbfbfa}
#root{position:relative;width:1080px;height:1920px;overflow:hidden;background:#fbfbfa;font-family:"M";color:${N}}
#vista{position:absolute;inset:-90px;overflow:hidden}
#mondo{position:absolute;left:90px;top:90px;width:0;height:0;transform-origin:0 0}
#mondo>*{position:absolute}
svg{overflow:visible}
.titolo{white-space:nowrap;font:900 128px/1.08 "M";letter-spacing:-.02em}
.gh{color:${G}}
.via,.tratto{stroke-dasharray:1000 1100}
.via{fill:none;stroke-linejoin:round}
.serif{font:112px/1.08 "C";letter-spacing:.01em;white-space:nowrap;text-align:center;color:#fff;text-shadow:0 4px 26px rgba(3,8,20,.75)}
#cornice{left:-556px;top:-976px;width:1112px;height:1952px;background:#05080f;box-shadow:0 60px 120px rgba(8,16,32,.45)}
#apre{left:-540px;top:-960px;width:1080px;height:1920px}
#t1{left:-474px;top:-826px;color:#fff;text-shadow:0 4px 30px rgba(0,0,0,.7)}
#t1>div:nth-child(1){font-size:77px}#t1>div:nth-child(2){font-size:121px}
#t2{left:-540px;width:1080px;top:275px;text-align:center;color:#fff}
#t2>div:nth-child(1){font:800 58px/1.5 "M";text-shadow:0 3px 20px rgba(0,0,0,.8)}
#credito2{position:absolute;left:66px;top:150px}#credito3{position:absolute;left:66px;top:1600px}
#credito{left:-474px;top:640px}
#credito,#credito2,#credito3{font:500 28px/1 "D";color:#fff;opacity:.8;text-shadow:0 1px 8px rgba(0,0,0,.8)}
.anni{left:-436px;font:900 104px/1 "M";letter-spacing:-.02em;color:${G}}
.rullo{left:-450px;width:900px;height:500px;overflow:hidden}
.rullo b{display:block;height:500px;font:italic 900 560px/500px "M";letter-spacing:-.05em;padding-left:8px}
.foglio{background:#fff;border-radius:26px;box-shadow:0 2px 8px rgba(15,28,51,.12),0 40px 80px rgba(15,28,51,.2)}
#conta{left:-474px;top:9395px;font:900 112px/1 "M";letter-spacing:-.045em;font-feature-settings:"tnum";white-space:nowrap}
#campo{left:${-75 - CX * 28}px;top:${YG - 70 - CY * 48}px;width:${CX * 57}px;height:${CY * 97}px;background:#fbfbfa ${CAMPO};z-index:5;visibility:hidden}
#maglie{z-index:6}
#blu{left:-3000px;top:${Y(16600)}px;width:6000px;height:2900px;background:radial-gradient(1500px 1200px at 50% 48%,#1c3560,${N} 70%)}
#io{left:-540px;width:1080px;top:17560px;text-align:center;color:#fff}
#io>div:nth-child(1){font:italic 900 470px/.95 "M";letter-spacing:-.03em}#io>div:nth-child(2){font:900 128px/1.2 "M";color:#8fcdf0;letter-spacing:-.02em}
#pagina{left:-430px;top:${Y(20140)}px;width:860px;height:1120px;border-radius:14px 26px 26px 14px;background-color:#fff;background-image:linear-gradient(90deg,rgba(61,155,216,.24) 2px,transparent 2px),linear-gradient(rgba(61,155,216,.24) 2px,transparent 2px);background-size:43px 43px;box-shadow:0 2px 8px rgba(15,28,51,.14),0 50px 90px rgba(15,28,51,.24)}
#pagina i{position:absolute;left:22px;width:26px;height:26px;border-radius:50%;background:#dfe6ec;box-shadow:inset 0 3px 5px rgba(15,28,51,.3)}
#ricamo{z-index:4;width:1658px;height:1658px;left:-832.8px;top:${Y(19895.6)}px;background:url(assets/ricamo-g7.png) 0 0/100% 100%;clip-path:circle(0px at 50.23% 49.72%)}
#buio{position:absolute;inset:0;background:${N};opacity:0}
#pillola{position:absolute;left:0;right:0;top:1240px;text-align:center;opacity:0}
#pillola span{display:inline-block;background:${N};color:#fff;font:italic 900 92px/1.12 "M";letter-spacing:-.02em;padding:34px 54px 40px;border-radius:44px;box-shadow:0 30px 70px rgba(15,28,51,.4)}
#pillola em{color:#8fcdf0}
#lettere{position:absolute;left:0;top:0;width:1080px;height:1920px;pointer-events:none}
#finale{position:absolute;inset:0;opacity:0;background:#05080f}
#chiude{position:absolute;inset:0;width:1080px;height:1920px}
#finale .serif{position:absolute;left:0;width:1080px}
#barra{position:absolute;left:100px;top:1392px;width:880px;height:156px;opacity:0}
#fondo{position:absolute;inset:0;background:#f5f3ee;border-radius:78px;box-shadow:0 20px 60px rgba(0,0,0,.5)}
#scrivi{position:absolute;left:58px;top:0;font:46px/156px "D";color:#7c8694;white-space:nowrap}
#parola{position:absolute;left:58px;top:0;font:900 58px/152px "M";letter-spacing:.01em;color:${N};white-space:nowrap}
#parola b{opacity:0}
#cursore{position:absolute;left:54px;top:44px;width:5px;height:68px;background:${G}}
#invia{position:absolute;right:22px;top:22px;width:112px;height:112px;border-radius:50%;background:${G}}
#fondo{overflow:hidden}#lampo{position:absolute;top:0;left:0;width:400px;height:156px;background:linear-gradient(100deg,rgba(143,205,240,0),rgba(89,177,232,.95) 45%,#fff 58%,rgba(143,205,240,0))}
#scuro{position:absolute;inset:0;opacity:0;background:radial-gradient(900px 1000px at 540px 800px,#13294c,#0a1730 48%,#050b18)}
#alone{position:absolute;left:0;top:260px;width:1080px;height:1080px;opacity:0;background:radial-gradient(closest-side,rgba(89,177,232,.34),rgba(89,177,232,.10) 48%,rgba(89,177,232,0))}
#luce{position:absolute;left:100px;top:0;width:880px;height:0;opacity:0}#luce i{position:absolute;left:0;top:-3px;width:880px;height:6px;border-radius:3px;background:linear-gradient(90deg,rgba(143,205,240,0),#cfeaff 14%,#fff 50%,#cfeaff 86%,rgba(143,205,240,0));box-shadow:0 0 14px rgba(143,205,240,.9),0 0 46px rgba(89,177,232,.7)}
#nome{position:absolute;left:0;top:1236px;width:1080px;text-align:center}#nome img{width:800px;height:auto}
#invito{position:absolute;left:0;top:1376px;width:1080px;text-align:center;font:44px/60px "D";color:#a9cbe4;opacity:0}#invito b{font:900 48px/60px "M";color:#fff}
#mondo img{display:block}#pizza{position:absolute;z-index:4}
#evidenzia{left:1012px;top:-262px;width:930px;height:128px;border-radius:14px 30px 18px 26px;background:linear-gradient(94deg,#8fcdf0,#b9e2f8 60%,#9fd6f4);transform-origin:0 50%}
#pillola2{left:1060px;top:120px;width:880px;height:170px}#corpo2{position:absolute;inset:0;border-radius:85px;background:linear-gradient(180deg,#1b3257,${N} 62%);overflow:hidden;box-shadow:0 40px 80px rgba(15,28,51,.32)}
#play{position:absolute;left:30px;top:30px;width:110px;height:110px;border-radius:50%;background:${G}}#dice{position:absolute;left:176px;top:0;font:800 62px/164px "M";letter-spacing:-.02em;color:#fff;white-space:pre}#dice b{opacity:0;font-weight:800}
#onde{position:absolute;right:46px;top:0;height:170px;display:flex;align-items:center;gap:7px}#onde i{width:7px;height:90px;border-radius:4px;background:#8fcdf0;transform:scaleY(.1)}
#riflesso{position:absolute;left:0;top:0;width:420px;height:170px;background:linear-gradient(100deg,rgba(143,205,240,0),rgba(89,177,232,.95) 45%,#fff 58%,rgba(143,205,240,0))}
${STILE}
#quad{width:560px;height:470px;border-radius:12px;background-color:#fff;background-image:linear-gradient(90deg,rgba(61,155,216,.26) 2px,transparent 2px),linear-gradient(rgba(61,155,216,.26) 2px,transparent 2px);background-size:40px 40px;box-shadow:0 3px 10px rgba(15,28,51,.16),0 24px 44px rgba(15,28,51,.2)}
#mappa{position:absolute;inset:0;overflow:hidden;visibility:hidden;perspective:2200px;perspective-origin:50% 46%}#piano{position:absolute;left:540px;top:880px;width:0;height:0;transform-origin:0 0}#piano>*{position:absolute}
#telo{left:-700px;top:-560px;width:1400px;height:2720px;border-radius:26px;background-color:#f1efea;background-image:repeating-linear-gradient(0deg,rgba(15,28,51,.028) 0 2px,transparent 2px 5px),repeating-linear-gradient(90deg,rgba(255,255,255,.55) 0 2px,transparent 2px 5px);box-shadow:0 10px 30px rgba(15,28,51,.25),0 70px 160px rgba(15,28,51,.4)}
#telo svg{position:absolute;inset:0}
</style></head><body>
<div id="root" data-composition-id="video" data-start="0" data-duration="${FINE}" data-width="1080" data-height="1920" data-fps="60">
<audio id="mus" src="assets/musica.wav" data-start="0" data-duration="${FINE}" data-track-index="3"></audio>
<svg width="0" height="0" style="position:absolute"><filter id="sfoca" x="0" y="0" width="1" height="1"><feGaussianBlur id="gauss" stdDeviation="0 0" edgeMode="duplicate"/></filter></svg>
<div id="vista"><div id="mondo">
<div id="cornice"></div><video id="apre" class="clip" src="assets/apre.mp4" data-start="0" data-duration="${(TAGLI.A[1] + 1.2).toFixed(3)}" data-track-index="0" muted playsinline></video>
<div id="credito">Created with Grok</div>
<div id="blu"></div>
<svg id="linee" width="10" height="10" style="left:0;top:0"></svg><svg width="10" height="10" style="left:0;top:0;z-index:3">${freccia("f0", "M4250,-58V84")}</svg>


<div id="evidenzia"></div>
<div id="pillola2"><svg width="880" height="170" style="position:absolute;left:0;top:0"><path class="tratto orlo" pathLength="1000" d="M5,85A80,80 0 0 1 85,5H795A80,80 0 0 1 875,85" fill="none" stroke="${G}" stroke-width="10"/><path class="tratto orlo" pathLength="1000" d="M5,85A80,80 0 0 0 85,165H795A80,80 0 0 0 875,85" fill="none" stroke="${G}" stroke-width="10"/></svg>
<div id="corpo2"><div id="play"><svg width="110" height="110" viewBox="-55 -55 110 110"><path d="M-14,-24L26,0L-14,24Z" fill="#fff" stroke="#fff" stroke-width="8" stroke-linejoin="round"/></svg></div><div id="dice">${[..."Ascolta questa!"].map((c) => `<b>${c}</b>`).join("")}</div><div id="onde">${Array.from({ length: 11 }, () => "<i></i>").join("")}</div><div id="riflesso"></div></div></div>
${riquadro({ id: "studia", x: 4250, y: -372, w: 800, h: 600, dentro: cerchio(560, 262, 200) + figura(`<div style="transform:rotate(-4deg) scale(.76);transform-origin:0 0"><div id="quad"><svg width="560" height="470" viewBox="0 0 560 470" fill="none" stroke="${N}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"><path class="tratto riga" pathLength="1000" d="M60,88C76,58 92,118 108,88S140,58 156,88S190,116 206,84S240,62 256,90S292,112 306,84S340,60 360,88S400,110 420,86"/><path class="tratto riga" pathLength="1000" d="M60,172C78,146 94,198 112,170S146,146 164,172S198,196 216,168S250,148 268,174S300,194 330,168"/><path class="tratto riga" pathLength="1000" d="M80,250V410H300" stroke="#8b9aac"/><path class="tratto riga" pathLength="1000" d="M84,400C150,392 200,372 230,330S262,262 296,240" stroke="${G}" stroke-width="12"/><path class="tratto riga" pathLength="1000" d="M360,270C420,240 470,270 450,310S380,350 372,392C410,398 450,396 490,384" /></svg></div></div>`, "left:345px;top:104px;width:426px;height:358px", .02) + testo("DI GIORNO", `left:52px;top:46px;font:900 62px/1 "M";letter-spacing:-.02em;color:${N}`) + testo("studia.", `left:46px;top:478px;font:italic 900 122px/.9 "M";letter-spacing:-.04em;color:${G}`, .2) })}
${riquadro({ id: "pizze", x: 4250, y: 392, w: 800, h: 600, fondo: `radial-gradient(700px 700px at 75% 20%,#23406f,${N} 72%)`, dentro: cerchio(560, 250, 195) + figura(`<img src="assets/pizza.png" width="430">`, "left:340px;top:26px;transform:rotate(-5deg)", .04) + testo("DI SERA", `left:52px;top:46px;font:900 62px/1 "M";letter-spacing:-.02em;color:#fff`) + testo("consegna pizze.", `left:46px;top:482px;font:italic 900 88px/1 "M";letter-spacing:-.04em;color:#8fcdf0`, .3) })}
<svg id="griglia" width="960" height="720" style="left:${XC - 480}px;top:-240px"><g transform="translate(480,${240 - YC})"><g stroke="#dbe4ec" stroke-width="4">${[8635, 8840, 9045, 9250].map((y) => `<path d="M-470,${Y(y)}H470"/>`).join("")}</g>${Array.from({ length: 9 }, (_, i) => `<text class="tacca" x="${-440 + i * 104.6}" y="${Y(9312)}" text-anchor="middle" font-family="M" font-weight="800" font-size="34" fill="${i === 8 ? G : "#8b9aac"}">${i}</text>`).join("")}</g></svg>
<svg id="cima" width="10" height="10" style="left:${XC + 410}px;top:-500px"><circle class="cerchio" r="26" fill="none" stroke="${G}" stroke-width="7"/><circle class="cerchio" r="26" fill="none" stroke="${G}" stroke-width="7"/><circle id="perno" r="26" fill="${G}" stroke="#fff" stroke-width="8"/></svg>

<div id="campo"></div>

<div id="pagina">${Array.from({ length: 9 }, (_, i) => `<i style="top:${64 + i * 121}px"></i>`).join("")}<svg width="411" height="560" viewBox="0 0 595 810" style="position:absolute;left:224px;top:280px"><defs>${[["M600,150C500,-10 60,-20 25,420C10,900 560,870 575,520V462H360", "M-20,89H620V742H-20ZM305,150L188,668H276L402,150Z"], ["M70,45H450", "M-20,-20H620V89H-20Z"], ["M400,130L160,830", "M305,150L188,668H276L402,150ZM100,742H280V830H100Z"]].map(([d, c], i) => `<mask id="mano${i}"><path class="tratto g7" id="g7-${i}" pathLength="1000" d="${d}" fill="none" stroke="#fff" stroke-width="128"/></mask><clipPath id="pezzo${i}"><path d="${c}" clip-rule="evenodd"/></clipPath>`).join("")}</defs>${[0, 1, 2].map((i) => `<g mask="url(#mano${i})"><image href="assets/g7-filo-blu.png" width="595" height="810" clip-path="url(#pezzo${i})"/></g>`).join("")}</svg></div>
<div id="ricamo"></div>
</div></div>
<div id="finale"><video id="chiude" class="clip" src="assets/chiude.mp4" data-start="${B0.toFixed(4)}" data-duration="${(Math.min(FINE, TAGLI.C[0] + 7.2) - B0).toFixed(4)}" data-track-index="1" muted playsinline></video>
<div id="credito2">Created with Grok</div><div id="credito3">Created with Grok</div>
<div id="scuro"></div><div id="alone"></div></div>
<div id="nome"><img src="assets/nome.svg" alt=""></div><div id="invito">Scrivi <b>FROST</b> nei commenti</div><div id="luce"><i></i><i></i></div>
<canvas id="lettere" width="1080" height="1920"></canvas><div id="mappa"><div id="piano"><div id="telo"><svg width="1400" height="2720" fill="none"><rect x="34" y="34" width="1332" height="2652" rx="14" stroke="${G}" stroke-width="7" stroke-dasharray="30 18" stroke-linecap="round"/><rect x="50" y="50" width="1300" height="2620" rx="8" stroke="${N}" stroke-opacity=".5" stroke-width="3" stroke-dasharray="20 14"/></svg></div>
<svg id="frecce" width="10" height="10" style="left:0;top:0">${freccia("f1", "M-250,214C-250,330 -120,330 -90,424")}${freccia("f2", "M250,214C250,330 120,330 90,424")}${freccia("f3", "M0,590V712")}${freccia("f4", "M0,1196C0,1262 -70,1262 -60,1360")}</svg>
${riquadro({ id: "r-gar", x: -250, y: 0, w: 460, h: 420, dentro: cerchio(230, 175, 165) + figura(`<img src="assets/mini-garage.png" width="350">`, "left:55px;top:24px", .03) + testo("19 ANNI", `left:0;width:460px;text-align:center;top:334px;font:italic 900 66px/1 "M";letter-spacing:-.03em;color:${N}`) })}
${riquadro({ id: "r-mag", x: 250, y: 0, w: 460, h: 420, dentro: cerchio(230, 175, 165) + figura(`<img src="assets/mini-maglie.png" width="400">`, "left:30px;top:122px", .03) + testo("150 £", `left:0;width:460px;text-align:center;top:334px;font:italic 900 66px/1 "M";letter-spacing:-.03em;color:${N}`) })}
${riquadro({ id: "r-com", x: 0, y: 512, w: 780, h: 150, r: 48, bordo: N, fondo: `linear-gradient(180deg,#1b3257,${N} 62%)`, dentro: testo("UNA COSA IN COMUNE", `left:0;width:780px;text-align:center;top:46px;font:900 58px/1 "M";letter-spacing:-.02em;color:#fff`) })}
${riquadro({ id: "r-nes", x: 0, y: 954, w: 900, h: 470, dentro: `<div style="left:0;top:0;width:900px;height:176px;background:linear-gradient(180deg,#4aa9e6,${G})"></div>` + testo("NESSUNO", `left:0;width:900px;text-align:center;top:30px;font:italic 900 128px/.95 "M";letter-spacing:-.03em;color:#fff`) + testo("ha aspettato", `left:0;width:900px;text-align:center;top:212px;font:900 92px/1 "M";letter-spacing:-.03em;color:${N}`, .52) + testo("di essere grande.", `left:0;width:900px;text-align:center;top:324px;font:900 92px/1 "M";letter-spacing:-.03em;color:${G}`, 1.36) })}
${riquadro({ id: "r-mia", x: 0, y: 1610, w: 720, h: 460, vuoto: 1, fondo: "rgba(255,255,255,.72)", dentro: cerchio(360, 190, 150, .3) + figura(`<svg width="260" height="230" viewBox="-65 -56 130 115"><defs><linearGradient id="tm" x1="0" y1="0" x2=".3" y2="1"><stop offset="0" stop-color="#4fb0ea"/><stop offset="1" stop-color="#2f8fd2"/></linearGradient></defs><path d="${MAGLIA}" fill="url(#tm)" stroke="#2b7fbd" stroke-width="1.2"/><path d="M-19,-47Q0,-27 19,-47" fill="none" stroke="${N}" stroke-width="4.5" stroke-linecap="round"/><path d="M-29,-12Q-26,16 -29,44M29,-12Q26,16 29,44" fill="none" stroke="#1f6fae" stroke-opacity=".45" stroke-width="1.6"/></svg>`, "left:230px;top:76px", .3) + testo("non ancora scritta", `left:0;width:720px;text-align:center;top:352px;font:italic 900 64px/1 "M";letter-spacing:-.03em;color:${G}`, .5) })}
</div></div><div id="buio"></div>
<div id="barra"><div id="fondo"><div id="lampo"></div></div><div id="scrivi">Aggiungi un commento…</div><div id="parola">${[..."FROST"].map((x) => `<b>${x}</b>`).join("")}</div><div id="cursore"></div><div id="invia"><svg width="112" height="112" viewBox="-56 -56 112 112"><path d="M0,26V-24M-22,-4L0,-26L22,-4" fill="none" stroke="#fff" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/></svg></div></div>
</div>
<script src="assets/gsap.min.js"></script><script src="assets/SplitText.min.js"></script><script src="assets/lettere.js"></script>
<script>
${REGIA}
${MOTORE}
const FINE=${FINE},F=${JSON.stringify(F)},B0=${B0},p3=F.p3[0]-.1,A1=${TAGLI.A[1]};
{const g=svgEl("linearGradient",{id:"c1",gradientUnits:"userSpaceOnUse",x1:556,y1:0,x2:557,y2:0},svgEl("defs",{},$("#linee")));svgEl("stop",{offset:0,"stop-color":"#fff"},g);svgEl("stop",{offset:1,"stop-color":"${N}"},g);}cambio("c5",${Y(19500)},"#fff","${N}");
const v1=via("v1","M-420,560C-60,690 330,640 640,480C820,385 880,205 1060,205","url(#c1)");
const v2=via("v2","M1940,205C2120,205 2160,430 2330,452C2600,480 2900,452 3140,452C3470,452 3560,-372 3846,-372");
const v2b=via("v2b","M4654,392C4800,392 4900,470 5080,478C5500,492 5900,478 6280,478C6500,478 6560,250 6700,236C7000,212 7300,236 7560,236C7760,236 7880,428 8060,438C8400,462 8620,400 8740,220C8840,60 8890,-200 8910,-500");
const v4a=via("v4a","M6120,470V2900");
const v4=via("v4","M420,${Y(8800) - 2600}V${Y(8800)}C420,${Y(9200)} 545,${Y(9500)} 480,${Y(9780)}C450,${Y(9900)} 430,${Y(9930)} 430,${Y(10010)}");
const v5=via("v5","${YP("M0,18330C0,18700 -420,18800 -400,19200C-380,19640 60,19560 60,19960V20150")}","url(#c5)");

// ---- tempi
const V1=[F.h3[0]-.5,1.3,v1],V2=[F.b1[0]-.3,1.35,v2],V4=[F.c1[0]-.75,1.3,v4],V5=[F.i2[0]-.2,1.25,v5],TAGLIO=F.i1[0]-.06;
const Y=(y)=>y+(y>5860?900:0)+(y>7750?450:0),D=(k)=>F[k][0];
// carrellata laterale: parte di corsa con la prospettiva aperta, poi rallenta a lungo e non si ferma mai del tutto
const carro=(t0,d,xa,xb,y,za,zb,ra=0,rb=0,rx=0)=>(t)=>{const p=1-Math.pow(1-clamp((t-t0)/d),2.4);return[mix(xa,xb,p),y,Math.log(mix(za,zb,p)),rx,mix(ra,rb,p)];};
const quadro=gira([
 [0,7,fermo(0,5,0,0,1,1)],
 [D("h3")-.12,5.0,carro(D("h3")-.12,2.0,1400,1500,0,.97,1.02,38,6,2)],
 [D("asc")-.05,4.6,carro(D("asc"),1.4,1506,1514,80,1.03,1.09,2,-5)],
 [D("b1")-.44,6.4,carro(D("b1")-.44,1.7,2830,2900,-30,.97,1.05,36,5)],
 [D("stu")-.3,5.4,carro(D("stu")-.3,1.2,4170,4250,-330,1.0,1.10,34,5)],
 // si allontana mentre nasce il secondo riquadro, poi ci va incontro
 [D("piz")-.3,6.2,(t)=>{const p=clamp((t-D("piz")+.3)/.8);return[4250,mix(-40,30,p),Math.log(mix(.76,.79,p)),3,mix(2,-3,p)];}],
 [D("piz")+.42,5.2,(t)=>{const p=clamp((t-D("piz")-.42)/.7);return[4250,mix(330,350,p),Math.log(mix(1.1,1.24,p)),1,mix(-4,-6,p)];}],
 [D("gar")-.32,5.2,carro(D("gar")-.32,1.3,5620,5695,0,.97,1.0,26,3)],
 [D("ves")-.3,5,carro(D("ves")-.3,2.6,7000,7100,0,.95,1.0,36,7)],
 [D("sol")-.15,5,carro(D("sol")-.1,1.5,7100,7110,50,1.05,1.1,2,-6)],
 [D("b2")-.35,5.2,carro(D("b2")-.35,2.0,8420,8500,-30,.95,1.0,34,10)],
 [D("b2")+1.3,5.6,(t)=>{const p=E("sine.inOut")(clamp((t-D("b2")-1.3)/1.2));return[mix(${XM}+300,${XM}+1700,p),0,Math.log(mix(1.02,.86,p)),0,mix(34,22,p)];}],
 [D("b2")+2.34,6.4,carro(D("b2")+2.34,1.3,${XM}+1340,${XM}+1345,0,.385,.365)],
 [D("par")-.3,7.2,carro(D("par")-.3,1.9,5665,5690,-210,.92,1.0,-20,-3)],
 [F.c1[0]-.44,11,()=>[5700,2700,0,0,0]],
 [F.c1[0]-.1,8.5,fermo(F.c1[0]-.1,2.4,0,Y(10650),1,1.04),[0,Y(10650)-1650,0,0,0]],
 [D("cen")+1.2,6,fermo(D("cen")+1.2,1.6,0,Y(10880),1.04,1.1,20)],
 [D("tut")-.05,7,fermo(D("tut"),.8,0,Y(10900),1.12,1.16,8)],
 [F.c2[0]-.2,3.6,fermo(F.c2[0]-.2,2.6,0,Y(11000),.19,.165)],
 [D("sto")-.2,4,fermo(D("sto")-.2,5.2,-260,Y(11080),.156,.13)],
 [D("ade")-.1,5,fermo(D("ade"),2.2,${XMIA},${YMIA},.17,.34)],
 [TAGLIO-.62,10.5,fermo(TAGLIO,1,${XMIA},${YMIA},70,80)],
 [TAGLIO,5,fermo(TAGLIO,1.8,0,Y(17960),1,1.05),[0,Y(17960),Math.log(1.5),0,0]],
 [F.i2[0]-.2,9,scia(V5,1.05,10)],
 [F.i2[0]+.95,6.5,fermo(F.i2[0]+.95,2.5,0,Y(20690),1.02,1.16)],
 [F.i3[0]-.25,6.5,fermo(F.i3[0]-.25,.8,0,Y(20719),1.34,1.19)]
],FINE,["linee","campo"],1900);

// ---- 1. galleria: il maglione
const esce=(s,t,d=.28,y=-30)=>tl.to(s,{opacity:0,y,duration:d,ease:"power2.in"},t);

const barra1=svgEl("g",{},$("#linee"));["${G}","#fff"].forEach((c,i)=>{const e=svgEl("path",{class:"via",pathLength:1000,d:"M-500,"+(-653+i*22)+"L400,"+(-669+i*22),stroke:c,"stroke-width":i?7:18},barra1);tl.fromTo(e,{strokeDashoffset:1002},{strokeDashoffset:0,duration:.32,ease:"power3.inOut"},F.h1[1]-.12+i*.04);});
$("#linee").style.zIndex=2;tl.to(barra1,{opacity:0,duration:.25,ease:"power2.in"},F.h2[0]+.05);

{const a=F.p2[0]-.32,b=F.p3[0]-.12;tl.fromTo("#credito3",{opacity:0},{opacity:.8,duration:.15,ease:"none"},a+.1);tl.to("#credito3",{opacity:0,duration:.12,ease:"none"},b);tl.fromTo("#credito2",{opacity:.8},{opacity:0,duration:.12,ease:"none",immediateRender:false},a);tl.to("#credito2",{opacity:.8,duration:.15,ease:"none"},b+.1);}
tl.fromTo("#credito",{opacity:0},{opacity:.8,duration:.4},.4);tl.to("#credito",{opacity:0,duration:.3},F.h2[0]);
disegna(v1,V1[0],V1[1],"sine.inOut");



gsap.set(["#perno",".cerchio"],{transformOrigin:"50% 50%"});
tl.fromTo("#evidenzia",{scaleX:0,skewX:-8},{scaleX:1,skewX:-8,duration:.42,ease:"power2.inOut"},F.h3[0]+1.02);
// ---- 2. la linea disegna la pillola, la pillola si chiude in una linea, la linea cuce il 19
{const a=F.asc[0],z=F.b1[0]-.42;tl.fromTo(".orlo",{strokeDashoffset:1002},{strokeDashoffset:0,duration:.42,ease:"power2.inOut"},a-.38);
tl.fromTo("#corpo2",{opacity:0,scale:.94},{opacity:1,scale:1,duration:.3,ease:"power3.out"},a-.02);tl.fromTo("#play",{scale:0},{scale:1,duration:.45,ease:"back.out(2)"},a+.04);
document.querySelectorAll("#dice b").forEach((e,i)=>tl.set(e,{opacity:1},a+.12+i*.042));tl.to("#play",{scale:.84,duration:.1,yoyo:true,repeat:1},a+.78);
const barre=[...document.querySelectorAll("#onde i")],onda={_t:0,get t(){return this._t;},set t(t){this._t=t;const v=clamp((t-a-.2)/.35);barre.forEach((e,i)=>{e.style.transform="scaleY("+(.1+v*(.34+.3*Math.sin(t*11+i*1.7)+.22*Math.sin(t*17+i*.9))).toFixed(4)+")";});}};tl.fromTo(onda,{t:a},{t:z+.6,duration:z+.6-a,ease:"none"},a);
tl.fromTo("#riflesso",{x:-440},{x:900,duration:.42,ease:"power2.inOut"},z-.12);tl.to(["#play","#dice","#onde"],{opacity:0,duration:.12},z+.16);tl.to(".orlo",{opacity:0,duration:.1},z+.14);
tl.to("#corpo2",{backgroundColor:"${G}",duration:.01},z+.2);tl.fromTo("#corpo2",{clipPath:"inset(0px 0px 0px 0px round 85px)"},{clipPath:"inset(75px 0px 75px 0px round 0px)",duration:.26,ease:"power3.in",immediateRender:false},z+.14);tl.to("#corpo2",{background:"${G}",duration:.12},z+.24);}
disegna(v2,V2[0],V2[1],"sine.inOut");v2b.p=0;
// ---- giorno e sera: due riquadri, il secondo nasce dal primo
nasce("studia",F.stu[0]-.16);tl.fromTo(".riga",{strokeDashoffset:1002},{strokeDashoffset:0,duration:.3,stagger:.1,ease:"sine.inOut"},F.stu[0]+.2);
tira("f0",F.piz[0]-.3,.24,F.gar[0]+.6);nasce("pizze",F.piz[0]-.12);
// una linea sola passa sotto il garage, sotto le magliette e diventa il grafico
{const T2=[[F.gar[0]-.45,0],[F.gar[0]+.5,.262],[F.ves[0]-.35,.30],[F.ves[0]+.75,.60],[F.b2[0]-.45,.62],[F.b2[0]+1.12,1]];const g={_t:0,get t(){return this._t;},set t(t){this._t=t;let i=0;while(i<T2.length-2&&t>T2[i+1][0])i++;const[a,x]=T2[i],[b,y]=T2[i+1];v2b.p=mix(x,y,E("sine.inOut")(clamp((t-a)/(b-a))));}};tl.fromTo(g,{t:F.gar[0]-.45},{t:F.b2[0]+1.6,duration:F.b2[0]+2.05-F.gar[0],ease:"none"},F.gar[0]-.45);}

tl.fromTo(".tacca",{opacity:0,y:20},{opacity:1,y:0,duration:.35,stagger:.05,ease:"power2.out"},F.b2[0]+.05);
tl.fromTo("#perno",{scale:0},{scale:1,duration:.4,ease:"back.out(2.4)"},F.b2[0]+1.1-.08);document.querySelectorAll(".cerchio").forEach((e,i)=>{tl.fromTo(e,{scale:.6,opacity:0},{scale:.6,opacity:.9,duration:.01},F.b2[0]+1.1+i*.22);tl.to(e,{scale:4.6,opacity:0,duration:.8,ease:"power2.out"},F.b2[0]+1.1+.02+i*.22);});

// ---- 4. venticinque magliette, poi migliaia; una è la mia
disegna(v4a,F.c1[0]-.62,.42,"power1.in");disegna(v4,V4[0],V4[1],"sine.out");

tl.set("#campo",{visibility:"visible"},F.c2[0]-.12);tl.fromTo("#campo",{clipPath:"circle(0px at 50% 50%)"},{clipPath:"circle(9000px at 50% 50%)",duration:1.15,ease:"power2.in"},F.c2[0]-.12);
// ---- 4b. la mappa: due storie, una cosa in comune, e il riquadro ancora vuoto
{const a=F.sto[0]-.42,S0=F.sto[0],C0=F.com[0],N0=F.nes[0],A0=F.ade[0],K=passa([[a,0,40,1.0,16,-10],[S0+.55,0,30,1.04,5,-5],[C0-.12,0,60,1.1,3,-2],[C0+.45,0,300,.90,4,3],[N0-.22,0,420,1.08,2,4],[N0+.42,0,720,.86,4,-2],[N0+1.5,0,930,1.02,2,-4],[A0-.32,0,990,1.12,1,-5],[A0+.52,0,790,.50,7,3],[A0+1.0,0,1010,.56,5,4],[A0+1.9,0,1560,1.16,2,-3],[TAGLIO-.36,0,1580,1.4,1,-1],[TAGLIO+.05,0,1592,25,0,0]]);
const piano=$("#piano"),mappa=$("#mappa"),vai={_t:0,get t(){return this._t;},set t(t){this._t=t;const on=t>=a&&t<TAGLIO;mappa.style.visibility=on?"visible":"hidden";if(!on)return;const[x,y,z,rx,ry]=K(t),k=Math.exp(z),e=1-Math.pow(1-clamp((t-a)/.62),3.2),giu=(1-e)*2300;
piano.style.transform="translateY("+giu.toFixed(2)+"px) rotateX("+(rx+(1-e)*24).toFixed(3)+"deg) rotateY("+ry.toFixed(3)+"deg) rotate("+((1-e)*-7).toFixed(3)+"deg) scale("+k.toFixed(5)+") translate("+(-x).toFixed(2)+"px,"+(-y).toFixed(2)+"px)";}};
tl.fromTo(vai,{t:0},{t:FINE,duration:FINE,ease:"none"},0);
nasce("r-gar",S0-.1);nasce("r-mag",S0+.22);tira("f1",C0-.16,.32,TAGLIO);tira("f2",C0-.10,.32,TAGLIO);nasce("r-com",C0+.08,{passo:.02});alone("r-com",C0+.55,.6,.55);
tira("f3",N0-.2,.24,TAGLIO);nasce("r-nes",N0-.04,{passo:.022});alone("r-nes",N0+1.3,.9);
tira("f4",A0+.28,.34,TAGLIO);nasce("r-mia",A0+.5,{vuoto:1,passo:.03});}
tl.fromTo("#buio",{opacity:0},{opacity:1,duration:.18,ease:"none"},TAGLIO-.2);tl.set("#buio",{opacity:0},TAGLIO);tl.set("#campo",{visibility:"hidden"},TAGLIO);

// ---- 5. io, il quaderno, il ricamo
disegna(v5,V5[0],V5[1],"sine.inOut");
tl.fromTo("#pagina",{rotation:-9,y:140},{rotation:-3,y:0,duration:1.0,ease:"power3.out"},F.i2[0]+.55);
const SEGNA=[[F.gi[0]-.12,1.2],[F.se[0]-.12,.24],[F.se[0]+.17,.32]];SEGNA.forEach(([t,d],i)=>tl.fromTo("#g7-"+i,{strokeDashoffset:1002},{strokeDashoffset:0,duration:d,ease:"sine.inOut"},t));
tl.set("#ricamo",{rotation:-3,transformOrigin:"50.23% 49.72%"},0);tl.fromTo("#ricamo",{clipPath:"circle(0px at 50.23% 49.72%)"},{clipPath:"circle(1260px at 50.23% 49.72%)",duration:.7,ease:"power3.inOut"},F.i3[0]-.12);tl.to("#ricamo",{rotation:0,duration:.7,ease:"power2.inOut"},F.i3[0]-.05);

// ---- 6. galleria: le due linee, la parete, il commento
tl.fromTo("#finale",{opacity:0},{opacity:1,duration:.14,ease:"none"},B0);



// la barra scende, si scrive, si restringe in una tessera, sboccia il G7, si riapre con l'invito (ui-to-brand-morph di video-shotcraft)
const e0=F.e1[0]-.12;
tl.fromTo("#barra",{y:-260,opacity:0,scale:1.12},{y:0,scale:1,opacity:1,duration:.6,ease:"power4.out"},e0);
[..."FROST"].forEach((_,i)=>{const t=e0+1.0+i*.14;tl.set("#parola b:nth-child("+(i+1)+")",{opacity:1},t);tl.set("#cursore",{left:LET[i]},t);});tl.set("#scrivi",{opacity:0},e0+.98);
tl.to("#invia",{scale:.8,duration:.09,yoyo:true,repeat:1,ease:"power2.out"},e0+2.0);
// inviato: un lampo attraversa la barra, la barra si chiude in una linea di luce, dalla linea nasce il G7
const L0=e0+2.14;
tl.fromTo("#lampo",{x:-420},{x:900,duration:.4,ease:"power2.inOut"},L0);
tl.to(["#parola","#cursore","#invia"],{opacity:0,duration:.16,ease:"none"},L0+.24);
tl.fromTo("#fondo",{clipPath:"inset(0px 0px 0px 0px round 78px)"},{clipPath:"inset(76px 0px 76px 0px round 3px)",duration:.26,ease:"power3.in",immediateRender:false},L0+.24);tl.set("#barra",{visibility:"hidden"},L0+.5);
tl.fromTo("#scuro",{opacity:0},{opacity:1,duration:.7,ease:"power2.inOut"},L0+.22);
tl.set("#luce",{opacity:1},L0+.48);tl.fromTo("#luce",{y:1470,scaleX:.88},{y:800,scaleX:1.12,duration:.52,ease:"power3.inOut"},L0+.48);
tl.fromTo("#luce i:nth-child(1)",{y:0,x:0},{y:-9,x:70,duration:.3,ease:"power2.inOut"},L0+.86).fromTo("#luce i:nth-child(2)",{y:0,x:0},{y:9,x:-70,duration:.3,ease:"power2.inOut"},L0+.86);
tl.to("#luce",{scaleX:0,duration:.3,ease:"power3.in"},L0+1.0);tl.set("#luce",{opacity:0},L0+1.3);
tl.fromTo("#alone",{opacity:0,scale:.3},{opacity:1,scale:1,duration:.9,ease:"power2.out"},L0+.95);tl.to("#alone",{opacity:.55,duration:1.2,ease:"sine.inOut"},L0+1.9);
tl.fromTo("#nome",{clipPath:"inset(-20px 540px -20px 540px)"},{clipPath:"inset(-20px 0px -20px 0px)",duration:.85,ease:"power3.inOut"},L0+1.62);tl.fromTo("#nome",{scale:1.1},{scale:1,duration:1.3,ease:"power3.out"},L0+1.62);
tl.fromTo("#invito",{opacity:0,y:24},{opacity:1,y:0,duration:.5,ease:"power3.out"},L0+2.1);
// punti per gli oggetti 3D che scrivono: cucitura, firma e tratti del G7, in coordinate del mondo
const lungo=(e,n)=>{const l=e.getTotalLength();return Array.from({length:n+1},(_,i)=>{const p=e.getPointAtLength(l*i/n);return[p.x,p.y];});},ruota=(P,cx,cy,g)=>P.map(([x,y])=>{const a=g*Math.PI/180,c=Math.cos(a),s=Math.sin(a);return[cx+(x-cx)*c-(y-cy)*s,cy+(x-cx)*s+(y-cy)*c];});
const TRATTI=SEGNA,PUNTI={g7:[0,1,2].map(i=>ruota(lungo($("#g7-"+i),120).map(([x,y])=>[-430+224+x*411/595,Y(20140)+280+y*411/595]),0,Y(20700),-3))};
// ---- lettere 3D
const SCRITTE=[
 {x:-448,y:-800,dura:[.02,F.h2[0]+.2],esce:.25,ombra:0,su:40,gira:[[-16,20],[4,-9]],righe:[{testo:"NON STAI COMPRANDO",font:"N",corpo:71,tinta:"neve",dopo:.5,passo:.014},{testo:"UN MAGLIONE.",font:"N",corpo:112,tinta:"neve",dopo0:.5}]},
 {x:0,centro:1,y:300,dura:[F.h2[0]+.55,F.h3[0]+.02],esce:.22,ombra:.55,su:40,gira:[[-14,12],[3,-7]],righe:[{testo:"STAI COMPRANDO",font:"N",corpo:62,tinta:"neve",dopo:.75,passo:.016},{testo:"come ti fa sentire.",font:"C",corpo:128,tinta:"argento",dopo0:.4,passo:.022}]},
 {x:1040,y:-330,dura:[F.h3[0]+.24,F.b1[0]+.3],righe:[{testo:"UNA FRASE DA",font:"N",corpo:96,tinta:"navy",dopo:.5,passo:.026},{testo:"PUBBLICITÀ?",font:"N",corpo:120,tinta:"navy",dopo0:.4,passo:.03}]},
 {x:2464,y:-420,dura:[D("b1")-.05,D("gar")],gira:[[-9,14],[4,-10]],righe:[{testo:"ANNI",font:"N",corpo:104,tinta:"ghiaccio",dopo:.85,dopo0:1.05},{testo:"19",font:"I",corpo:640,spazio:-.05,tinta:"cuoio",spesso:.16,luce:[D("b1")+.06,1.05]}]},
 {x:6650,y:-420,dura:[D("ves")+.12,F.b2[0]+.4],righe:[{testo:"VESTITI",font:"N",corpo:150,tinta:"navy",dopo:.42,passo:.03},{testo:"DA PALESTRA",font:"N",corpo:116,tinta:"ghiaccio",dopo0:.3,passo:.03}]},
 {x:6690,y:400,dura:[D("sol")-.02,F.b2[0]+.4],righe:[{testo:"DA SOLO!",font:"I",corpo:160,tinta:"navy",passo:.035}]},
 {x:5262,y:-930,ombra:0,dura:[D("par")-.1,F.c1[0]+.05],righe:[{testo:"PARTITO",font:"N",corpo:140,tinta:"navy",dopo:.42,passo:.02},{testo:"DA QUI.",font:"I",corpo:220,tinta:"ghiaccio",dopo0:D("dag")-D("par"),passo:.03}]},
 {x:${XC}-456,y:-400,dura:[F.b2[0]-.05,F.c1[0]+.1],righe:[{testo:"OTTO ANNI",font:"N",corpo:100,tinta:"navy",dopo:.45,passo:.02},{testo:"DOPO",font:"N",corpo:100,tinta:"ghiaccio",dopo0:.35}]},
 // il miliardo: l'1, poi gli zeri si aprono uno dopo l'altro come una striscia di stoffa, mentre la telecamera li percorre
 {x:${XM},y:-110,dura:[F.b2[0]+1.12,F.c1[0]+.1],gira:[[-6,4],[1,0]],su:20,righe:[{testo:"1.000.000.000 $",font:"N",corpo:300,spazio:-.03,tinta:"cuoio",spesso:.17,apri:(i)=>[0,.12,.16,.22,.28,.42,.46,.52,.58,.72,.76,.82,.88,0,1.08][i]}]},
 {x:-470,y:Y(10062),dura:[F.c1[0]-.04,F.c2[0]+.2],esce:.3,righe:[{testo:"DUE FRATELLI.",font:"N",corpo:106,tinta:"navy",dopo:.95,passo:.018},{testo:"150 £",font:"I",corpo:330,spazio:-.05,tinta:"cuoio",spesso:.18,dopo:.42,luce:[D("cen")-.22,1.0]},{testo:"25 MAGLIETTE.",font:"N",corpo:88,tinta:"ghiaccio",dopo0:D("cen")-D("c1")+1.3,passo:.018}]},
 {fisso:1,centro:1,x:0,y:300,dura:[F.c2[0]+.4,D("sto")-.05],esce:.25,ombra:.42,gira:[[-14,14],[4,-10]],righe:[{testo:"DECINE",font:"I",corpo:150,tinta:"navy",dopo:.35,passo:.03},{testo:"DI MILIONI",font:"I",corpo:150,tinta:"ghiaccio",dopo0:.2,passo:.03}]},
 {centro:1,x:0,y:Y(17660),dura:[TAGLIO+.01,F.i2[0]+.6],ombra:.35,gira:[[-18,26],[3,-12]],righe:[{testo:"LA MIA.",font:"I",corpo:204,spazio:-.03,tinta:"neve",spesso:.24,dopo:.5,passo:.05},{testo:"HO 18 ANNI.",font:"N",corpo:130,tinta:"cielo",dopo0:F.ann[0]-TAGLIO,passo:.024}]},
 {fisso:1,centro:1,x:0,y:110,dura:[Math.max(B0+.15,F.p1[0]+.04),F.p2[0]-.2],ombra:.4,gira:[[-14,14],[3,-8]],righe:[{testo:"Linea",font:"C",corpo:140,tinta:"argento",dopo:.6,passo:.03},{testo:"elegante",font:"C",corpo:140,tinta:"argento",dopo0:.24,passo:.03}]},
 {fisso:1,x:-448,y:-800,dura:[F.p2[0]+.42,F.p2[0]+1.86],esce:.26,ombra:0,su:40,gira:[[-16,20],[4,-9]],righe:[{testo:"LINEA",font:"N",corpo:71,tinta:"neve",dopo:.5,passo:.02},{testo:"SPORTIVA.",font:"I",corpo:150,tinta:"oro",dopo0:.2,passo:.026}]},
 {fisso:1,centro:1,x:0,y:380,dura:[F.p3[0]+.02,F.cap[0]-.06],esce:.2,ombra:0,gira:[[-14,12],[3,-6]],righe:[{testo:"Come va",font:"C",corpo:136,tinta:"argento",dopo:.55,passo:.022},{testo:"a finire?",font:"C",corpo:136,tinta:"argento",dopo0:.32,passo:.022}]},
 {fisso:1,centro:1,x:0,y:380,dura:[F.cap[0],F.e1[0]-.02],esce:.25,ombra:0,gira:[[-14,12],[3,-6]],righe:[{testo:"Siamo al",font:"C",corpo:124,tinta:"argento",dopo:.6,passo:.02},{testo:"primo capitolo.",font:"C",corpo:124,tinta:"argento",dopo0:.25,passo:.02}]}
];
const tela=$("#lettere"),L3=LETTERE.lettere(tela,${JSON.stringify(FORME)},SCRITTE,quadro.cam,{largo:1080,alto:1920,racconto:{F,mini:{x:5700,y:330,scala:1.02,raggio:452,parole:[{testo:"STUDIA",gradi:-240,t:F.gar[0]+.10,tinta:"navy"},{testo:"CONSEGNA",gradi:-120,t:F.gar[0]+.80,tinta:"ghiaccio"},{testo:"CUCE",gradi:0,t:F.gar[0]+1.36,tinta:"navy",corpo:140,y:600}],
scene:[{da:F.gar[0]-.34,a:F.ves[0]+.5,via:F.ves[0]-.2,parole:1,tetto:F.gar[0]-.02,incl:[21,27],giro:[[F.gar[0]-.34,300],[F.gar[0]+.45,238],[F.gar[0]+1.18,118],[F.gar[0]+1.95,4],[F.ves[0]+.5,-12]],zoom:[[F.gar[0]-.34,.86],[F.gar[0]+1.3,.92],[F.gar[0]+2.1,1.16],[F.ves[0]+.5,1.22]]},
{da:F.par[0]-.32,a:F.c1[0]-.08,incl:[24,28],giro:[[F.par[0]-.32,118],[F.par[0]+.75,16],[F.c1[0],-6]],zoom:[[F.par[0]-.32,.98],[F.c1[0],1.08]]}]},xc:${XC},taglio:TAGLIO,coperto:[F.sto[0]+.7,TAGLIO-.001],maglia:${JSON.stringify(SAGOMA)},cx:${CX},cy:${CY},Y,yMaglie:${YG},tratti:TRATTI,punti:PUNTI},finale:{pezzi:${JSON.stringify(MARCHIO)},t0:L0+1.02,y:800-960,scala:3.3,fine:FINE}}),scrive={_t:0,get t(){return this._t;},set t(t){this._t=t;L3.disegna(t);tela.style.filter=t>=B0||L3.fissa?"none":$("#vista").style.filter;}};
tl.fromTo(scrive,{t:0},{t:FINE,duration:FINE,ease:"none"},0);
window.__timelines=window.__timelines||{};window.__timelines.video=tl;
</script></body></html>`;
await fs.writeFile(path.join(dir, "index.html"), html.replace("LET[i]", "[104,152,202,248,292][i]").replaceAll("CX,", `${CX},`).replace("-r*CY", `-r*${CY}`));
console.log(dir, FINE);
