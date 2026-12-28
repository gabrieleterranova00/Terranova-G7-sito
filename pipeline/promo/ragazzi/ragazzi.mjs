// Video «ragazzi»: galleria vera, poi un unico mondo disegnato in cui la telecamera insegue la doppia linea, poi di nuovo la galleria.
// Uso: node pipeline/promo/ragazzi/ragazzi.mjs <cartella>   (materiali e passaggi: LEGGIMI.md). Tutti i tempi vengono da frasi.json: cambia la voce, si aggiusta il video.
import { promises as fs } from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
const QUI = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.resolve(QUI, "../../.."), W = path.resolve(process.argv[2]), dir = path.join(W, "comp"), A = path.join(dir, "assets");
const J = JSON.parse(await fs.readFile(path.join(QUI, "frasi.json"))), FINE = J.fine, F = {}; for (const k in J.frasi) F[k] = [J.frasi[k][1], J.frasi[k][1] + J.frasi[k][2]];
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
const CTR = JSON.parse(await fs.readFile(path.join(W, "foto/contratto.json"))), SC = .745;
const PAP = JSON.parse(await fs.readFile(path.join(W, "foto/papillon.json"))), GAR = JSON.parse(await fs.readFile(path.join(W, "foto/garage.json")));
for (const f of ["papillon", "garage-buco", "porta", "interno", "pizza", "palla", "pap-due", "pap-tre", "foglio", "firma", "penna"]) await fs.copyFile(path.join(W, "foto", f + ".png"), path.join(W, "comp/assets", f + ".png"));
const SG = .62, GX = -500, GY = 7732, MARCHIO = JSON.parse(await fs.readFile(path.join(QUI, "marchio.json")));
// il mondo e' cresciuto: 900 px in piu' dopo il contratto, altri 450 dopo il garage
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
#credito2{position:absolute;left:66px;top:150px}
#credito{left:-474px;top:640px}
#credito,#credito2{font:500 28px/1 "D";color:#fff;opacity:.8;text-shadow:0 1px 8px rgba(0,0,0,.8)}
.anni{left:-436px;font:900 104px/1 "M";letter-spacing:-.02em;color:${G}}
.rullo{left:-450px;width:900px;height:500px;overflow:hidden}
.rullo b{display:block;height:500px;font:italic 900 560px/500px "M";letter-spacing:-.05em;padding-left:8px}
.foglio{background:#fff;border-radius:26px;box-shadow:0 2px 8px rgba(15,28,51,.12),0 40px 80px rgba(15,28,51,.2)}
#conta{left:-474px;top:9395px;font:900 112px/1 "M";letter-spacing:-.045em;font-feature-settings:"tnum";white-space:nowrap}
#campo{left:${-75 - CX * 28}px;top:${YG - 70 - CY * 48}px;width:${CX * 57}px;height:${CY * 97}px;background:#fbfbfa ${CAMPO};z-index:5;visibility:hidden}
#mia{left:${XMIA}px;top:${YMIA}px;z-index:7}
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
#contratto{position:absolute}#mondo img{display:block}#pap-foto,#pizza,.altro{position:absolute}
#garage{position:absolute;transform-origin:0 0}#garage>img{position:absolute;left:0;top:0}#vano{position:absolute;inset:0}#dentro{position:absolute}#porta{position:absolute}
#notte{position:absolute;inset:0;background:#0a1220;opacity:.86}
#ago-m{position:absolute;left:318px;top:250px;width:64px;height:150px;overflow:hidden;-webkit-mask-image:radial-gradient(closest-side,#000 62%,transparent)}#ago-m img{position:absolute;left:-318px;top:-250px}
</style></head><body>
<div id="root" data-composition-id="video" data-start="0" data-duration="${FINE}" data-width="1080" data-height="1920" data-fps="60">
<audio id="mus" src="assets/musica.wav" data-start="0" data-duration="${FINE}" data-track-index="3"></audio>
<svg width="0" height="0" style="position:absolute"><filter id="sfoca" x="0" y="0" width="1" height="1"><feGaussianBlur id="gauss" stdDeviation="0 0" edgeMode="duplicate"/></filter></svg>
<div id="vista"><div id="mondo">
<div id="cornice"></div><video id="apre" class="clip" src="assets/apre.mp4" data-start="0" data-duration="${(TAGLI.A[1] + 1.2).toFixed(3)}" data-track-index="0" muted playsinline></video>
<div id="credito">Created with Grok</div>
<div id="blu"></div>
<svg id="linee" width="10" height="10" style="left:0;top:0"></svg>

<svg id="papillon" width="10" height="10" style="left:0;top:3860px"><defs><pattern id="pois" width="44" height="44" patternUnits="userSpaceOnUse"><rect width="44" height="44" fill="${N}"/><circle cx="11" cy="11" r="5" fill="#8fcdf0"/><circle cx="33" cy="33" r="5" fill="#8fcdf0"/></pattern><clipPath id="sale"><rect id="sale-r" x="-340" y="-170" width="680" height="340"/></clipPath></defs>
<g fill="none" stroke="${N}" stroke-width="9" stroke-linejoin="round">${PAP.map((p) => `<path class="tratto pap" pathLength="1000" transform="translate(${-768 * .463},${-380 * .463}) scale(.463)" vector-effect="non-scaling-stroke" d="M${p.map((v) => v.join()).join("L")}Z"/>`).join("")}</g>
<path id="cucito" fill="none" d="M-400,230C-250,150 -130,250 0,196C130,142 250,246 420,170"/><g id="punti" fill="none" stroke="${G}" stroke-width="9" stroke-linecap="round"></g>
</svg>

<div id="contratto" style="left:${-60 - CTR.centro[0] * SC}px;top:${5450 - CTR.centro[1] * SC}px;width:${CTR.w * SC}px;height:${CTR.h * SC}px"><svg width="${CTR.w * SC}" height="${CTR.h * SC}" viewBox="0 0 ${CTR.w} ${CTR.h}" style="overflow:visible;display:block"><mask id="scopri" maskUnits="userSpaceOnUse" x="0" y="0" width="${CTR.w}" height="${CTR.h}"><path id="firma" class="tratto" pathLength="1000" d="M${CTR.firma.map((v) => v.join()).join("L")}" fill="none" stroke="#fff" stroke-width="21" stroke-linecap="round" stroke-linejoin="round"/></mask><image href="assets/foglio.png" x="${-CTR.margine}" y="${-CTR.margine}" width="${CTR.w + 2 * CTR.margine}" height="${CTR.h + 2 * CTR.margine}"/><g mask="url(#scopri)"><image href="assets/firma.png" width="${CTR.w}" height="${CTR.h}"/></g><g id="penna"><image href="assets/penna.png" x="${CTR.penna[0] - CTR.punta[0]}" y="${CTR.penna[1] - CTR.punta[1]}" width="${CTR.penna[2]}" height="${CTR.penna[3]}"/></g></svg></div>

<img id="pap-foto" src="assets/papillon.png" alt="" style="left:${-768 * .463}px;top:${3860 - 380 * .463}px;width:${1642 * .463}px">
${[["due", -215, 4215], ["tre", 215, 4330]].map(([k, x, y]) => `<img class="altro" id="pap-${k}" src="assets/pap-${k}.png" alt="" style="left:${x - 768 * .33}px;top:${y - 380 * .33}px;width:${1642 * .33}px;transform-origin:${768 * .33}px ${380 * .33}px">`).join("")}
<div id="garage" style="left:${GX}px;top:${GY}px;width:${GAR.w}px;height:${GAR.h}px;transform:scale(${SG})"><div id="vano" style="clip-path:polygon(${GAR.porta.map((v) => v.map((n) => n.toFixed(1) + "px").join(" ")).join(",")})"><div id="dentro" style="left:${GAR.x0 - 12}px;top:${GAR.y0 - 12}px"><img src="assets/interno.png" alt=""><div id="ago-m"><img src="assets/interno.png" alt=""></div></div><div id="notte"></div><img id="porta" src="assets/porta.png" alt="" style="left:${GAR.x0}px;top:${GAR.y0}px"></div><img src="assets/garage-buco.png" alt=""></div>
<img id="palla" src="assets/palla.png" alt="" style="position:absolute;left:0;top:0;width:2px;opacity:0"><img id="pizza" src="assets/pizza.png" alt="" style="left:${(GX + 305 * SG - 87 - 61 * .552).toFixed(1)}px;top:${(GY + 603 * SG + 64 - 61 * .552).toFixed(1)}px;width:${(840 * .552).toFixed(1)}px">
<svg id="griglia" width="10" height="10" style="left:0;top:0"><g stroke="#dbe4ec" stroke-width="4">${[8635, 8840, 9045, 9250].map((y) => `<path d="M-470,${Y(y)}H470"/>`).join("")}</g>${Array.from({ length: 9 }, (_, i) => `<text class="tacca" x="${-440 + i * 104.6}" y="${Y(9312)}" text-anchor="middle" font-family="M" font-weight="800" font-size="34" fill="${i === 8 ? G : "#8b9aac"}">${i}</text>`).join("")}</svg>
<svg id="cima" width="10" height="10" style="left:410px;top:${Y(8300)}px"><circle class="cerchio" r="26" fill="none" stroke="${G}" stroke-width="7"/><circle class="cerchio" r="26" fill="none" stroke="${G}" stroke-width="7"/><circle id="perno" r="26" fill="${G}" stroke="#fff" stroke-width="8"/></svg>

<div id="campo"></div><svg id="mia" width="10" height="10"><path id="mia-p" d="${MAGLIA}" fill="${G}"/><circle id="mia-o" r="70" fill="none" stroke="${G}" stroke-width="14"/></svg>

<div id="pagina">${Array.from({ length: 9 }, (_, i) => `<i style="top:${64 + i * 121}px"></i>`).join("")}<svg width="411" height="560" viewBox="0 0 595 810" style="position:absolute;left:224px;top:280px"><defs>${[["M600,150C500,-10 60,-20 25,420C10,900 560,870 575,520V462H360", "M-20,89H620V742H-20ZM305,150L188,668H276L402,150Z"], ["M70,45H450", "M-20,-20H620V89H-20Z"], ["M400,130L160,830", "M305,150L188,668H276L402,150ZM100,742H280V830H100Z"]].map(([d, c], i) => `<mask id="mano${i}"><path class="tratto g7" id="g7-${i}" pathLength="1000" d="${d}" fill="none" stroke="#fff" stroke-width="128"/></mask><clipPath id="pezzo${i}"><path d="${c}" clip-rule="evenodd"/></clipPath>`).join("")}</defs>${[0, 1, 2].map((i) => `<g mask="url(#mano${i})"><image href="assets/g7-filo-blu.png" width="595" height="810" clip-path="url(#pezzo${i})"/></g>`).join("")}</svg></div>
<div id="ricamo"></div>
</div></div>
<div id="finale"><video id="chiude" class="clip" src="assets/chiude.mp4" data-start="${B0.toFixed(4)}" data-duration="${(Math.min(FINE, TAGLI.C[0] + 7.2) - B0).toFixed(4)}" data-track-index="1" muted playsinline></video>
<div id="credito2">Created with Grok</div>
<div id="scuro"></div><div id="alone"></div></div>
<div id="nome"><img src="assets/nome.svg" alt=""></div><div id="invito">Scrivi <b>FROST</b> nei commenti</div><div id="luce"><i></i><i></i></div>
<canvas id="lettere" width="1080" height="1920"></canvas><div id="buio"></div>
<div id="barra"><div id="fondo"><div id="lampo"></div></div><div id="scrivi">Aggiungi un commento…</div><div id="parola">${[..."FROST"].map((x) => `<b>${x}</b>`).join("")}</div><div id="cursore"></div><div id="invia"><svg width="112" height="112" viewBox="-56 -56 112 112"><path d="M0,26V-24M-22,-4L0,-26L22,-4" fill="none" stroke="#fff" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/></svg></div></div>
</div>
<script src="assets/gsap.min.js"></script><script src="assets/SplitText.min.js"></script><script src="assets/lettere.js"></script>
<script>
${REGIA}
const FINE=${FINE},F=${JSON.stringify(F)},B0=${B0},p3=F.p3[0]-.1,A1=${TAGLI.A[1]};
cambio("c1",966,"#fff","${N}");cambio("c5",${Y(19500)},"#fff","${N}");
const v1=via("v1","M-60,205C-60,420 330,560 330,860C330,1160 500,1240 480,1700C460,2160 380,2380 -60,2560C-520,2740 -500,2960 -510,3300C-520,3700 -480,3990 -400,4070","url(#c1)");
const v2=via("v2","M420,4030C500,4010 500,4260 490,4600C480,5000 520,5600 470,5860C445,6100 480,6340 455,6560C400,6960 -480,6860 -505,7200C-520,7460 -500,7800 -500,8020");
const v3=via("v3","${YP("M430,7560C520,7560 520,7800 500,7980C470,8240 -510,8080 -515,8420C-520,8800 -515,9200 -440,9238C-100,9262 120,9200 240,9020C340,8860 390,8600 410,8300")}");
const v4=via("v4","${YP("M410,8300C450,8060 535,8160 530,8500C520,9200 545,9500 480,9780C450,9900 430,9930 430,10010")}");
const v5=via("v5","${YP("M0,18330C0,18700 -420,18800 -400,19200C-380,19640 60,19560 60,19960V20150")}","url(#c5)");

// ---- tempi
const V1=[F.h3[0]-.12,F.a1[0]-F.h3[0]+.2,v1],V2=[F.a2[0]-.42,.95,v2],V2b=[F.b1[0]-.5,1.0,v2],V3=[F.b2[0]-.42,2.5,v3],V4=[F.c1[0]-.45,1.0,v4],V5=[F.i2[0]-.2,1.25,v5],TAGLIO=F.i1[0]-.06;
const Y=(y)=>y+(y>5860?900:0)+(y>7750?450:0),D=(k)=>F[k][0];
const quadro=gira([
 [0,7,fermo(0,5,0,0,1,1)],
 [D("h3"),7,(t)=>{const p=E("sine.inOut")(clamp((t-D("h3"))/.95));return[0,mix(0,1640,p),Math.log(mix(1,.98,p)),0,0];}],
 [D("h4")-.25,8,fermo(D("h4")-.25,2.2,0,2260,1.0,1.07,4)],
 [D("a1")-.42,8,fermo(D("a1")-.4,1.6,0,3420,1.05,1.0)],
 [D("neg")-.15,6,fermo(D("neg"),3.3,0,3900,1.1,1.2,0,4)],
 [D("mol")-.1,6.5,fermo(D("mol"),1.6,0,3930,1.3,1.36,0,-3)],
 [D("non")-.1,6,fermo(D("non"),3.7,20,3900,1.2,1.32,0,-5)],
 [D("un")-.15,7.5,fermo(D("un"),2.8,0,4040,1.14,1.08,0,3)],
 [F.a2[0]-.42,9,scia(V2,1.05,8,0,.75)],
 [F.a2[0]+.1,8,fermo(F.a2[0]+.1,2.6,0,5110,.99,1.05)],
 [D("dici")-.3,8.5,fermo(D("dici")-.3,1.7,0,6330,1.02,1.08,5)],
 [D("asc")-.1,7,fermo(D("asc"),1.6,0,6400,1.12,1.17,-3)],
 [F.b1[0]-.45,9,(t)=>[0,mix(6900,7400,clamp((t-F.b1[0]+.45)/.45)),Math.log(1.03),10,0]],
 [F.b1[0]-.02,7.5,fermo(F.b1[0],1.7,0,7800,.97,1)],
 [D("stu")-.1,6,fermo(D("stu"),2.4,0,8190,.95,1.0,-3)],
 [D("gar")-.05,6,fermo(D("gar"),2.6,20,8270,1.3,1.42,0,5)],
 [D("ves")-.15,6,fermo(D("ves"),2.7,0,8700,.93,.96)],
 [D("sol")-.15,7,fermo(D("sol"),1.6,0,8790,1.04,1.12,0,-4)],
 [F.b2[0]-.42,10,scia(V3,1.12,10,0,.7)],
 [F.b2[0]+2.0,7,fermo(F.b2[0]+2.0,1.6,0,Y(8930),.98,1.02)],
 [D("par")-.3,7.5,fermo(D("par")-.2,1.9,0,8000,1.0,1.1,0,-4)],
 [F.c1[0]-.45,10,scia(V4,1.05,10,0,.6)],
 [F.c1[0]+.12,8,fermo(F.c1[0]+.1,2.4,0,Y(10650),1,1.04)],
 [D("cen")+1.2,6,fermo(D("cen")+1.2,1.6,0,Y(10880),1.04,1.1,20)],
 [D("tut")-.05,7,fermo(D("tut"),.8,0,Y(10900),1.12,1.16,8)],
 [F.c2[0]-.2,3.6,fermo(F.c2[0]-.2,2.6,0,Y(11000),.19,.165)],
 [D("sto")-.2,4,fermo(D("sto")-.2,5.2,-260,Y(11080),.156,.146)],
 [D("ade")-.1,5,fermo(D("ade"),2.2,${XMIA},${YMIA},.17,.34)],
 [TAGLIO-.62,10.5,fermo(TAGLIO,1,${XMIA},${YMIA},70,80)],
 [TAGLIO,5,fermo(TAGLIO,1.8,0,Y(17960),1,1.05),[0,Y(17960),Math.log(1.5),0,0]],
 [F.i2[0]-.2,9,scia(V5,1.05,10)],
 [F.i2[0]+.95,6.5,fermo(F.i2[0]+.95,2.5,0,Y(20690),1.02,1.16)],
 [F.i3[0]-.25,6.5,fermo(F.i3[0]-.25,.8,0,Y(20719),1.34,1.19)]
],FINE,["linee","campo","mia","griglia"]);

// ---- 1. galleria: il maglione
const esce=(s,t,d=.28,y=-30)=>tl.to(s,{opacity:0,y,duration:d,ease:"power2.in"},t);

const barra1=svgEl("g",{},$("#linee"));["${G}","#fff"].forEach((c,i)=>{const e=svgEl("path",{class:"via",pathLength:1000,d:"M-500,"+(-653+i*22)+"L400,"+(-669+i*22),stroke:c,"stroke-width":i?7:18},barra1);tl.fromTo(e,{strokeDashoffset:1002},{strokeDashoffset:0,duration:.32,ease:"power3.inOut"},F.h1[1]-.12+i*.04);});
$("#linee").style.zIndex=2;tl.to(barra1,{opacity:0,duration:.25,ease:"power2.in"},F.h2[0]+.05);

tl.fromTo("#credito",{opacity:0},{opacity:.8,duration:.4},.4);tl.to("#credito",{opacity:0,duration:.3},F.h2[0]);
disegna(v1,V1[0],V1[1],"sine.inOut");



gsap.set(["#mia-p","#mia-o","#perno",".cerchio"],{transformOrigin:"50% 50%"});tl.to(".pap",{opacity:.22,duration:.45,ease:"power2.out"},F.mol[0]+.15);tl.to(".pap",{opacity:1,duration:.4},F.non[0]);tl.to(".pap",{opacity:0,duration:.3},F.cuc[1]-.1);
// ---- 2. nove anni, l'ago e il papillon; quindici anni, l'accordo

const cuce=F.non[0]+.6;tl.fromTo("#pap-foto",{clipPath:"inset(-20px 100% -20px 0%)"},{clipPath:"inset(-20px 0% -20px 0%)",duration:2.55,ease:"sine.inOut"},cuce);
// "poi un altro, poi un altro ancora": altri due, di altri colori
tl.to("#pap-foto",{scale:1.07,duration:.16,yoyo:true,repeat:1,ease:"power2.out"},F.un[0]);["due","tre"].forEach((k,i)=>{tl.set("#pap-"+k,{opacity:0},0);tl.set("#pap-"+k,{opacity:1},F[k][0]-.06);tl.fromTo("#pap-"+k,{scale:.3,rotation:i?60:-60,y:240},{scale:1,rotation:i?7:-7,y:0,duration:.6,ease:"back.out(1.7)"},F[k][0]-.06);});
const apre=F.gar[0]+.12;tl.set("#garage",{opacity:0},0);tl.set("#garage",{opacity:1},F.b1[0]-.6);tl.to("#porta",{y:-760,duration:.95,ease:"power2.inOut"},apre);tl.to("#notte",{opacity:0,duration:.7,ease:"power2.inOut"},apre+.1);tl.fromTo("#dentro",{x:-16,scale:1.05},{x:10,scale:1.05,duration:2.4,ease:"sine.out"},apre);
for(let i=0;i<96;i++)tl.to("#ago-m img",{y:i%2?0:-15,duration:.055,ease:"sine.inOut"},apre+.35+i*.055);for(let i=0;i<32;i++)tl.to("#ago-m img",{y:i%2?0:-15,duration:.055,ease:"sine.inOut"},F.par[0]-.1+i*.055);
tl.set("#pizza",{opacity:0},0);tl.set("#pizza",{opacity:1},F.piz[0]+.1);tl.fromTo("#pizza",{x:1000,rotation:26},{x:0,rotation:0,duration:.8,ease:"power4.out"},F.piz[0]+.1);
tl.fromTo(".pap",{strokeDashoffset:1002},{strokeDashoffset:0,duration:1.5,ease:"power2.inOut",stagger:.12},F.neg[0]+.05);
disegna(v2,V2[0],F.b1[0]-V2[0]+.35,"sine.inOut");
tl.fromTo("#contratto",{x:760,rotation:20,rotationY:-50,transformPerspective:1600,opacity:0},{x:0,rotation:0,rotationY:0,opacity:1,duration:.85,ease:"power4.out"},F.a2[0]+.35);
tl.fromTo("#firma",{strokeDashoffset:1002},{strokeDashoffset:0,duration:.85,ease:"sine.inOut"},F.a2[0]+.95);
// la penna segue la firma: arriva dall'alto, scrive, se ne va
{const f0=F.a2[0]+.95,FI=${JSON.stringify(CTR.firma)},LU=[0];for(let i=1;i<FI.length;i++)LU.push(LU[i-1]+Math.hypot(FI[i][0]-FI[i-1][0],FI[i][1]-FI[i-1][1]));const TOT=LU[LU.length-1],lim=(v)=>Math.min(1,Math.max(0,v)),pe=$("#penna"),penna={_t:0,get t(){return this._t;},set t(t){this._t=t;const p=.5-.5*Math.cos(Math.PI*lim((t-f0)/.85)),l=p*TOT;let i=1;while(i<LU.length-1&&LU[i]<l)i++;const q=(l-LU[i-1])/(LU[i]-LU[i-1]||1),x=FI[i-1][0]+(FI[i][0]-FI[i-1][0])*q,y=FI[i-1][1]+(FI[i][1]-FI[i-1][1])*q,su=1-(1-Math.pow(1-lim((t-f0+.32)/.32),3)),v=lim((t-f0-.95)/.5),via=v*v*(3-2*v),r=-5+5*p+3*Math.sin(p*26)*(1-p)+via*14;pe.setAttribute("transform","translate("+(x+su*210+via*300).toFixed(2)+","+(y-su*150-via*210).toFixed(2)+") rotate("+r.toFixed(2)+") scale("+(1+su*.22+via*.3).toFixed(4)+")");pe.setAttribute("opacity",Math.min(lim((t-f0+.32)/.12),1-lim((v-.55)/.45)).toFixed(3));}};penna.t=0;tl.fromTo(penna,{t:f0-.5},{t:f0+1.6,duration:2.1,ease:"none"},f0-.5);}

disegna(v3,V3[0],V3[1],"sine.inOut");

tl.fromTo(".tacca",{opacity:0,y:20},{opacity:1,y:0,duration:.35,stagger:.05,ease:"power2.out"},F.b2[0]+.35);
tl.fromTo("#perno",{scale:0},{scale:1,duration:.4,ease:"back.out(2.4)"},V3[0]+V3[1]-.08);document.querySelectorAll(".cerchio").forEach((e,i)=>{tl.fromTo(e,{scale:.6,opacity:0},{scale:.6,opacity:.9,duration:.01},V3[0]+V3[1]+i*.22);tl.to(e,{scale:4.6,opacity:0,duration:.8,ease:"power2.out"},V3[0]+V3[1]+.02+i*.22);});

// ---- 4. venticinque magliette, poi migliaia; una è la mia
disegna(v4,V4[0],V4[1],"sine.inOut");

tl.set("#campo",{visibility:"visible"},F.c2[0]-.12);tl.fromTo("#campo",{clipPath:"circle(0px at 50% 50%)"},{clipPath:"circle(9000px at 50% 50%)",duration:1.15,ease:"power2.in"},F.c2[0]-.12);
tl.fromTo("#mia-p",{scale:0},{scale:1.7,duration:.5,ease:"back.out(2)"},F.ade[0]+.25);tl.fromTo("#mia-o",{scale:.5,opacity:1},{scale:6,opacity:0,duration:.9,ease:"power2.out",immediateRender:false},F.ade[0]+.35);tl.set("#mia-o",{opacity:0},0);
tl.fromTo("#buio",{opacity:0},{opacity:1,duration:.18,ease:"none"},TAGLIO-.2);tl.set("#buio",{opacity:0},TAGLIO);tl.set(["#campo","#mia"],{visibility:"hidden"},TAGLIO);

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
const TRATTI=SEGNA,PUNTI={cucito:lungo($("#cucito"),200),g7:[0,1,2].map(i=>ruota(lungo($("#g7-"+i),120).map(([x,y])=>[-430+224+x*411/595,Y(20140)+280+y*411/595]),0,Y(20700),-3))};
// ---- lettere 3D
const giro=(t0,d,n)=>(t)=>n*E("back.out(1.1)")(clamp((t-t0)/d)),SOLDI=(t)=>Math.round(1e9*E("power3.in")(clamp((t-F.b2[0]-1.1)/2.0))).toLocaleString("it-IT",{useGrouping:"always"})+" $";
const anni=(y,da,a,dura,t0)=>({x:-436,y,dura,gira:[[-9,20],[5,-10]],righe:[{testo:"ANNI",font:"N",corpo:104,tinta:"ghiaccio",dopo:.85,dopo0:.15},{testo:"",font:"I",corpo:560,spazio:-.05,tinta:"cuoio",spesso:.16,valori:Array.from({length:a-da+1},(_,i)=>da+i),rullo:giro(t0,.95,a-da)}]});
const SCRITTE=[
 {x:-448,y:-800,dura:[.02,F.h2[0]+.2],esce:.25,ombra:0,su:40,gira:[[-16,20],[4,-9]],righe:[{testo:"NON STAI COMPRANDO",font:"N",corpo:71,tinta:"neve",dopo:.5,passo:.014},{testo:"UN MAGLIONE.",font:"N",corpo:112,tinta:"neve",dopo0:.5}]},
 {x:0,centro:1,y:300,dura:[F.h2[0]+.55,F.h3[0]+.02],esce:.22,ombra:.55,su:40,gira:[[-14,12],[3,-7]],righe:[{testo:"STAI COMPRANDO",font:"N",corpo:62,tinta:"neve",dopo:.75,passo:.016},{testo:"come ti fa sentire.",font:"C",corpo:128,tinta:"argento",dopo0:.4,passo:.022}]},
 {x:-470,y:1362,dura:[F.h3[0]+.4,F.a1[0]+.3],righe:[{testo:"UNA FRASE DA",font:"N",corpo:92,tinta:"navy",dopo:.5,passo:.016},{testo:"PUBBLICITÀ?",font:"N",corpo:112,tinta:"ghiaccio",dopo0:.42,passo:.016}]},
 {x:-470,y:2000,dura:[F.h4[0]-.04,F.a1[0]+.6],righe:[{testo:"A NOVE ANNI",font:"N",corpo:104,tinta:"navy",dopo:.5,passo:.018,dopo0:.25},{testo:"L'HA PRESA",font:"N",corpo:104,tinta:"navy",dopo:.62,dopo0:.95,passo:.018},{testo:"SUL SERIO!",font:"I",corpo:112,tinta:"ghiaccio",dopo0:1.4,passo:.03}]},
 anni(2915,1,9,[F.a1[0]-1,F.a2[0]],F.a1[0]-.35),anni(4515,9,15,[F.a2[0]-.7,F.b1[0]+.1],F.a2[0]-.2),anni(Y(6295),15,19,[F.b1[0]-.7,F.b2[0]],F.b1[0]-.3),
 {x:-400,y:4120,dura:[D("neg")+1.0,D("mol")+.02],righe:[{testo:"NEI NEGOZI? NO.",font:"N",corpo:82,tinta:"navy",passo:.02}]},
 {x:-330,y:4130,dura:[D("mol")+.12,D("non")],righe:[{testo:"MOLLARE?",font:"N",corpo:98,tinta:"ghiaccio",passo:.02}]},
 {x:-350,y:4150,dura:[D("non")+.15,D("due")-.12],righe:[{testo:"DALLA NONNA.",font:"N",corpo:84,tinta:"navy",passo:.02}]},
 {x:-450,y:6170,dura:[D("dici")+.1,F.b1[0]+.1],righe:[{testo:"FORTUNATO?",font:"N",corpo:104,tinta:"navy",dopo:.9,dopo0:.3,passo:.02},{testo:"ALLORA ASCOLTA",font:"N",corpo:76,tinta:"ghiaccio",dopo:.5,dopo0:D("asc")-D("dici")-.1,passo:.014},{testo:"QUESTA!",font:"I",corpo:156,tinta:"ghiaccio",dopo0:D("asc")-D("dici")+.35,passo:.03}]},
 {x:-440,y:8765,dura:[D("stu")+.02,D("gar")+.1],righe:[{testo:"DI GIORNO STUDIA.",font:"N",corpo:76,tinta:"navy",dopo:.55,passo:.014},{testo:"DI SERA, PIZZE.",font:"N",corpo:90,tinta:"ghiaccio",dopo0:D("piz")-D("stu"),passo:.014}]},
 {x:-440,y:8765,dura:[D("ves")+.1,F.b2[0]+.3],righe:[{testo:"VESTITI DA PALESTRA.",font:"N",corpo:66,tinta:"navy",dopo:.55,passo:.012},{testo:"DA SOLO!",font:"I",corpo:146,tinta:"ghiaccio",dopo0:D("sol")-D("ves")+.1,passo:.03}]},
 {x:-440,y:7230,dura:[D("par")-.05,F.c1[0]+.05],righe:[{testo:"PARTITO",font:"N",corpo:140,tinta:"navy",dopo:.42,passo:.02},{testo:"DA QUI.",font:"I",corpo:220,tinta:"ghiaccio",dopo0:D("dag")-D("par"),passo:.03}]},
 {x:-456,y:Y(8405),dura:[F.b2[0]+.12,F.c1[0]+.1],righe:[{testo:"OTTO ANNI",font:"N",corpo:100,tinta:"navy",dopo:.45,passo:.02},{testo:"DOPO",font:"N",corpo:100,tinta:"ghiaccio",dopo0:.35}]},
 {x:-470,y:Y(9428),dura:[F.b2[0]+.9,F.c1[0]+.3],gira:[[-10,8],[2,-4]],righe:[{testo:"",largo:940,font:"N",corpo:108,spazio:-.03,tinta:"navy",numero:SOLDI}]},
 {x:-470,y:Y(10062),dura:[F.c1[0]-.04,F.c2[0]+.2],esce:.3,righe:[{testo:"DUE FRATELLI.",font:"N",corpo:106,tinta:"navy",dopo:.95,passo:.018},{testo:"150 £",font:"I",corpo:330,spazio:-.05,tinta:"cuoio",spesso:.18,dopo:.42,dopo0:D("cen")-D("c1")+.02,passo:.05},{testo:"25 MAGLIETTE.",font:"N",corpo:88,tinta:"ghiaccio",dopo0:D("cen")-D("c1")+1.3,passo:.018}]},
 {fisso:1,centro:1,x:0,y:300,dura:[F.c2[0]+.4,D("sto")-.05],esce:.25,ombra:.42,gira:[[-14,14],[4,-10]],righe:[{testo:"DECINE",font:"I",corpo:150,tinta:"navy",dopo:.35,passo:.03},{testo:"DI MILIONI",font:"I",corpo:150,tinta:"ghiaccio",dopo0:.2,passo:.03}]},
 {fisso:1,centro:1,x:0,y:-560,dura:[D("sto")+.02,D("ade")-.1],esce:.25,ombra:.5,gira:[[-14,16],[4,-12]],righe:[{testo:"9 15 19",font:"I",corpo:250,spazio:-.03,tinta:"cuoio",spesso:.18,passo:.07}]},
 {fisso:1,centro:1,x:0,y:60,dura:[D("com")-.05,D("nes")-.03],esce:.2,ombra:.5,gira:[[-14,14],[4,-10]],righe:[{testo:"UNA COSA",font:"N",corpo:124,tinta:"navy",dopo:.4,passo:.02},{testo:"IN COMUNE.",font:"N",corpo:124,tinta:"ghiaccio",dopo0:.3,passo:.02}]},
 {fisso:1,centro:1,x:0,y:60,dura:[D("nes")+.03,D("ade")-.1],esce:.25,ombra:.5,gira:[[-14,14],[4,-10]],righe:[{testo:"NESSUNO",font:"I",corpo:170,tinta:"navy",dopo:.36,passo:.025},{testo:"HA ASPETTATO",font:"N",corpo:104,tinta:"navy",dopo:.5,dopo0:.6,passo:.018},{testo:"DI ESSERE GRANDE.",font:"N",corpo:80,tinta:"ghiaccio",dopo0:1.45,passo:.016}]},
 {centro:1,x:0,y:Y(17660),dura:[TAGLIO+.01,F.i2[0]+.6],ombra:.35,gira:[[-18,26],[3,-12]],righe:[{testo:"LA MIA.",font:"I",corpo:204,spazio:-.03,tinta:"neve",spesso:.24,dopo:.5,passo:.05},{testo:"HO 18 ANNI.",font:"N",corpo:130,tinta:"cielo",dopo0:F.ann[0]-TAGLIO,passo:.024}]},
 {fisso:1,centro:1,x:0,y:110,dura:[Math.max(B0+.15,F.p1[0]+.04),F.p2[0]-.08],ombra:.4,gira:[[-14,14],[3,-8]],righe:[{testo:"Linea",font:"C",corpo:140,tinta:"argento",dopo:.6,passo:.03},{testo:"elegante",font:"C",corpo:140,tinta:"argento",dopo0:.24,passo:.03}]},
 {fisso:1,centro:1,x:0,y:130,dura:[F.p2[0]+.08,p3],ombra:.4,gira:[[-14,14],[3,-10]],righe:[{testo:"LINEA",font:"I",corpo:124,tinta:"oro",dopo:.4,passo:.025},{testo:"SPORTIVA",font:"I",corpo:124,tinta:"oro",dopo0:.28,passo:.025}]},
 {fisso:1,centro:1,x:0,y:380,dura:[F.p3[0]+.02,F.cap[0]-.06],esce:.2,ombra:0,gira:[[-14,12],[3,-6]],righe:[{testo:"Come va",font:"C",corpo:136,tinta:"argento",dopo:.55,passo:.022},{testo:"a finire?",font:"C",corpo:136,tinta:"argento",dopo0:.32,passo:.022}]},
 {fisso:1,centro:1,x:0,y:380,dura:[F.cap[0],F.e1[0]-.02],esce:.25,ombra:0,gira:[[-14,12],[3,-6]],righe:[{testo:"Siamo al",font:"C",corpo:124,tinta:"argento",dopo:.6,passo:.02},{testo:"primo capitolo.",font:"C",corpo:124,tinta:"argento",dopo0:.25,passo:.02}]}
];
const tela=$("#lettere"),L3=LETTERE.lettere(tela,${JSON.stringify(FORME)},SCRITTE,quadro.cam,{largo:1080,alto:1920,racconto:{F,palla:$("#palla"),taglio:TAGLIO,maglia:${JSON.stringify(SAGOMA)},cx:${CX},cy:${CY},Y,yMaglie:${YG},tratti:TRATTI,punti:PUNTI},finale:{pezzi:${JSON.stringify(MARCHIO)},t0:L0+1.02,y:800-960,scala:3.3,fine:FINE}}),scrive={_t:0,get t(){return this._t;},set t(t){this._t=t;L3.disegna(t);tela.style.filter=t>=B0||L3.fissa?"none":$("#vista").style.filter;}};
tl.fromTo(scrive,{t:0},{t:FINE,duration:FINE,ease:"none"},0);
window.__timelines=window.__timelines||{};window.__timelines.video=tl;
</script></body></html>`;
await fs.writeFile(path.join(dir, "index.html"), html.replace("LET[i]", "[104,152,202,248,292][i]").replaceAll("CX,", `${CX},`).replace("-r*CY", `-r*${CY}`));
console.log(dir, FINE);
