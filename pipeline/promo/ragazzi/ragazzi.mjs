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
for (const f of ["g7-filo-blu.png", "g7-filo.png", "ricamo-g7.png"]) await copia(path.join(W, "loghi", f));
for (const p of ["600-normal", "800-normal", "900-normal", "900-italic"]) await copia(path.join(W, "fonts/package/files", `montserrat-latin-${p}.woff2`), `m${p.slice(0, 5)}.woff2`);
for (const f of ["crimson-text-semibold.woff2", "dm-sans-500.woff2"]) await copia(path.join(ROOT, "public/assets/fonts", f));
for (const f of ["gsap.min.js", "SplitText.min.js"]) await copia(path.join(ROOT, "pipeline/node_modules/gsap/dist", f));
const REGIA = await fs.readFile(path.join(QUI, "../regia.js"), "utf8");

const N = "#0f1c33", G = "#3d9bd8", ORO = "#cba45c", MAGLIA = "M-20,-46Q0,-30 20,-46L52,-30L42,-2L28,-8V46H-28V-8L-42,-2L-52,-30Z";
const ALA = "M-58,-42C-150,-70 -230,-152 -300,-140C-334,-132 -334,132 -300,140C-230,152 -150,70 -58,42Z", ALA2 = ALA.replace(/-?\d+(?=,)/g, (x) => -x);
const PIEGHE = "M-66,-14C-130,-24 -180,-48 -222,-74M-66,14C-130,24 -180,48 -222,74M66,-14C130,-24 180,-48 222,-74M66,14C130,24 180,48 222,74";
const rullo = (id, y, da, a) => `<div class="anni" style="top:${y}px">ANNI</div><div class="rullo" id="${id}" style="top:${y + 96}px"><div>${Array.from({ length: a - da + 1 }, (_, i) => `<b>${da + i}</b>`).join("")}</div></div>`;
const YG = 11080, CX = 150, CY = 140;   // griglia delle magliette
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
#blu{left:-3000px;top:16600px;width:6000px;height:2900px;background:radial-gradient(1500px 1200px at 50% 48%,#1c3560,${N} 70%)}
#io{left:-540px;width:1080px;top:17560px;text-align:center;color:#fff}
#io>div:nth-child(1){font:italic 900 470px/.95 "M";letter-spacing:-.03em}#io>div:nth-child(2){font:900 128px/1.2 "M";color:#8fcdf0;letter-spacing:-.02em}
#pagina{left:-430px;top:20140px;width:860px;height:1120px;border-radius:14px 26px 26px 14px;background-color:#fff;background-image:linear-gradient(90deg,rgba(61,155,216,.24) 2px,transparent 2px),linear-gradient(rgba(61,155,216,.24) 2px,transparent 2px);background-size:43px 43px;box-shadow:0 2px 8px rgba(15,28,51,.14),0 50px 90px rgba(15,28,51,.24)}
#pagina i{position:absolute;left:22px;width:26px;height:26px;border-radius:50%;background:#dfe6ec;box-shadow:inset 0 3px 5px rgba(15,28,51,.3)}
#ricamo{z-index:4;width:1658px;height:1658px;left:-832.8px;top:19895.6px;background:url(assets/ricamo-g7.png) 0 0/100% 100%;clip-path:circle(0px at 50.23% 49.72%)}
#buio{position:absolute;inset:0;background:${N};opacity:0}
#pillola{position:absolute;left:0;right:0;top:1240px;text-align:center;opacity:0}
#pillola span{display:inline-block;background:${N};color:#fff;font:italic 900 92px/1.12 "M";letter-spacing:-.02em;padding:34px 54px 40px;border-radius:44px;box-shadow:0 30px 70px rgba(15,28,51,.4)}
#pillola em{color:#8fcdf0}
#finale{position:absolute;inset:0;opacity:0;background:#05080f}
#chiude{position:absolute;inset:0;width:1080px;height:1920px}
#finale .serif{position:absolute;left:0;width:1080px}
#barra{position:absolute;left:100px;top:1392px;width:880px;height:156px;opacity:0}
#fondo{position:absolute;inset:0;background:#f5f3ee;border-radius:78px;box-shadow:0 20px 60px rgba(0,0,0,.5)}
#ordito{position:absolute;inset:0;border-radius:44px;background:linear-gradient(150deg,#59b1e8,#2b7fbd);opacity:0;clip-path:inset(0 362px 0 362px round 44px)}
#barra img{position:absolute;left:399px;top:22px;height:112px;opacity:0}
#scrivi{position:absolute;left:58px;top:0;font:46px/156px "D";color:#7c8694;white-space:nowrap}
#parola{position:absolute;left:58px;top:0;font:900 58px/152px "M";letter-spacing:.01em;color:${N};white-space:nowrap}
#parola b{opacity:0}
#cursore{position:absolute;left:54px;top:44px;width:5px;height:68px;background:${G}}
#invia{position:absolute;right:22px;top:22px;width:112px;height:112px;border-radius:50%;background:${G}}
#ultima{position:absolute;left:246px;top:0;font:50px/156px "D";color:${N};white-space:nowrap;opacity:0}#ultima b{font:900 68px/152px "M"}
#onda{position:absolute;left:0;top:0;width:880px;height:156px;border-radius:78px;border:5px solid #8fcdf0;opacity:0}
</style></head><body>
<div id="root" data-composition-id="video" data-start="0" data-duration="${FINE}" data-width="1080" data-height="1920" data-fps="60">
<audio id="mus" src="assets/musica.wav" data-start="0" data-duration="${FINE}" data-track-index="3"></audio>
<svg width="0" height="0" style="position:absolute"><filter id="sfoca" x="0" y="0" width="1" height="1"><feGaussianBlur id="gauss" stdDeviation="0 0" edgeMode="duplicate"/></filter></svg>
<div id="vista"><div id="mondo">
<div id="cornice"></div><video id="apre" class="clip" src="assets/apre.mp4" data-start="0" data-duration="${(TAGLI.A[1] + 1.2).toFixed(3)}" data-track-index="0" muted playsinline></video>
<div class="titolo" id="t1"><div>NON STAI COMPRANDO</div><div>UN MAGLIONE.</div></div>
<div id="t2"><div>STAI COMPRANDO</div><div class="serif">come ti fa sentire.</div></div><div id="credito">Created with Grok</div>
<div id="blu"></div>
<svg id="linee" width="10" height="10" style="left:0;top:0"></svg>
<div class="titolo" id="t3" style="left:-470px;top:1340px;font-size:94px"><div>I MARCHI FORTI</div><div class="gh">L'HANNO CAPITO.</div></div>
<div class="titolo" id="t4" style="left:-470px;top:1980px;font-size:112px"><div>E ALCUNI</div><div>SONO NATI</div><div class="gh" style="font-size:210px;line-height:1;font-style:italic">COSÌ.</div></div>

${rullo("r1", 2900, 1, 9)}
<svg id="papillon" width="10" height="10" style="left:0;top:3860px"><defs><pattern id="pois" width="44" height="44" patternUnits="userSpaceOnUse"><rect width="44" height="44" fill="${N}"/><circle cx="11" cy="11" r="5" fill="#8fcdf0"/><circle cx="33" cy="33" r="5" fill="#8fcdf0"/></pattern><clipPath id="sale"><rect id="sale-r" x="-340" y="-170" width="680" height="340"/></clipPath></defs>
<g clip-path="url(#sale)" id="stoffa-p"><path d="${ALA}" fill="url(#pois)"/><path d="${ALA2}" fill="url(#pois)"/><path d="${PIEGHE}" fill="none" stroke="#8fcdf0" stroke-width="5" stroke-linecap="round" opacity=".6"/><rect x="-62" y="-66" width="124" height="132" rx="26" fill="${G}"/></g>
<g fill="none" stroke="${N}" stroke-width="9" stroke-linejoin="round">${[ALA, ALA2, "M-36,-66H36A26,26 0 0 1 62,-40V40A26,26 0 0 1 36,66H-36A26,26 0 0 1 -62,40V-40A26,26 0 0 1 -36,-66Z"].map((d) => `<path class="tratto pap" pathLength="1000" d="${d}"/>`).join("")}</g>
<path id="cucito" fill="none" d="M-400,230C-250,150 -130,250 0,196C130,142 250,246 420,170"/><g id="punti" fill="none" stroke="${G}" stroke-width="9" stroke-linecap="round"></g>
<g id="ago"><path d="M0,-6L150,-4Q184,0 150,4L0,6Q-16,0 0,-6Z" fill="#7d8ca0"/><path d="M8,0H34" stroke="#fbfbfa" stroke-width="4" stroke-linecap="round"/></g></svg>

${rullo("r2", 4500, 9, 15)}
<div class="foglio" id="contratto" style="left:-400px;top:5150px;width:680px;height:600px"><svg width="680" height="600"><text x="56" y="104" font-family="M" font-weight="900" font-size="56" fill="${N}">ACCORDO</text><text x="56" y="172" font-family="M" font-weight="900" font-size="56" fill="${G}">CON L'NBA</text><g stroke="#d5dee7" stroke-width="16" stroke-linecap="round"><path d="M64,250H590M64,296H540M64,342H600M64,388H430"/></g><path d="M64,528H420" stroke="${N}" stroke-width="4"/><path id="firma" class="tratto" pathLength="1000" transform="translate(74,430) scale(1.15)" d="M0,60C20,-30 60,-40 50,30C45,80 20,90 30,50C45,0 90,10 80,50C78,70 100,70 110,40C120,15 140,20 135,50C132,70 155,65 165,45C180,15 200,30 190,55C185,75 230,60 300,20" fill="none" stroke="${G}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/></svg></div>
<svg id="palla" width="10" height="10" style="left:300px;top:5290px"><g id="palla-g"><circle r="124" fill="${ORO}" stroke="${N}" stroke-width="9"/><path d="M-124,0H124M0,-124V124M-88,-88C-30,-40 -30,40 -88,88M88,-88C30,-40 30,40 88,88" fill="none" stroke="${N}" stroke-width="8"/></g></svg>

${rullo("r3", 6280, 15, 19)}
<svg id="garage" width="10" height="10" style="left:0;top:7300px"><defs><clipPath id="vano"><rect x="-340" y="-100" width="680" height="440"/></clipPath><radialGradient id="lampada" cx=".5" cy=".12" r=".9"><stop offset="0" stop-color="#5fa9d8"/><stop offset=".45" stop-color="#1c3b63"/><stop offset="1" stop-color="#0c172b"/></radialGradient></defs>
<path d="M-470,-170L0,-370L470,-170" fill="none" stroke="${N}" stroke-width="22" stroke-linejoin="round" stroke-linecap="round"/><path d="M-420,-184L0,-358L420,-184V340H-420Z" fill="#fff" stroke="${N}" stroke-width="9" stroke-linejoin="round"/><circle cx="0" cy="-222" r="42" fill="#e3f0f8" stroke="${N}" stroke-width="8"/>
<rect x="-340" y="-100" width="680" height="440" fill="url(#lampada)"/><path d="M0,-100V-52" stroke="#cfe6f5" stroke-width="5"/><path d="M-44,-18Q0,-84 44,-18Z" fill="#f6f1e4"/><path d="M-44,-18H44L250,340H-250Z" fill="#fff" opacity=".10"/>
<g transform="translate(30,54)"><rect x="-290" y="222" width="560" height="18" rx="9" fill="#cfe0ec"/><path d="M-240,240V288M220,240V288" stroke="#cfe0ec" stroke-width="14"/><path id="tela" d="M-300,206C-240,188 -180,212 -110,204H70V222H-300Z" fill="${G}"/><rect x="-160" y="196" width="330" height="26" rx="9" fill="#fff" opacity=".95"/>
<g id="ago-m"><rect x="-129" y="112" width="10" height="84" rx="5" fill="#dfe9f0"/></g><path d="M-160,2H104A46,46 0 0 1 150,48V198H66V86H-84V128H-160Z" fill="#f5f3ee" stroke="${N}" stroke-width="6" stroke-linejoin="round"/><path d="M-30,30H70" stroke="${G}" stroke-width="10" stroke-linecap="round"/><path d="M-30,48H70" stroke="${N}" stroke-width="4" stroke-linecap="round"/><rect x="18" y="-44" width="44" height="46" rx="6" fill="${G}"/><path d="M12,-46H68M12,2H68" stroke="#f5f3ee" stroke-width="8" stroke-linecap="round"/>
<g transform="translate(158,62)"><g id="ruota"><circle r="38" fill="#dbe6ee" stroke="${N}" stroke-width="6"/><path d="M-38,0H38M0,-38V38" stroke="${N}" stroke-width="5"/></g></g></g>
<g clip-path="url(#vano)"><g id="porta">${[0, 1, 2, 3, 4, 5].map((i) => `<rect x="-340" y="${-100 + i * 73.4}" width="680" height="73.4" fill="${i % 2 ? "#e4ebf1" : "#eff4f7"}" stroke="${N}" stroke-width="5"/>`).join("")}<rect x="-46" y="306" width="92" height="14" rx="7" fill="${N}"/></g></g><rect x="-340" y="-100" width="680" height="440" fill="none" stroke="${N}" stroke-width="9"/><path d="M-560,344H560" stroke="${N}" stroke-width="9" stroke-linecap="round"/></svg>
<svg id="pizza" width="10" height="10" style="left:-330px;top:7514px"><g id="pizza-g"><circle r="124" fill="${ORO}" stroke="${N}" stroke-width="8"/><circle r="98" fill="#fbf1d8"/><g stroke="${ORO}" stroke-width="6">${[0, 45, 90, 135].map((a) => `<path d="M-98,0H98" transform="rotate(${a})"/>`).join("")}</g>${[[-52, -22], [22, -58], [58, 14], [-20, 54], [6, 2], [-62, 30], [44, 58]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="15" fill="${G}" stroke="${N}" stroke-width="4"/>`).join("")}</g></svg>

<svg id="griglia" width="10" height="10" style="left:0;top:0"><g stroke="#dbe4ec" stroke-width="4">${[8635, 8840, 9045, 9250].map((y) => `<path d="M-470,${y}H470"/>`).join("")}</g>${Array.from({ length: 10 }, (_, i) => `<text class="tacca" x="${-440 + i * 93}" y="9312" text-anchor="middle" font-family="M" font-weight="800" font-size="34" fill="${i === 9 ? G : "#8b9aac"}">${i}</text>`).join("")}</svg>
<div class="titolo" id="t5" style="left:-470px;top:8380px;font-size:96px"><div>NOVE ANNI</div><div class="gh">DOPO</div></div><div id="conta">0 $</div>
<svg id="cima" width="10" height="10" style="left:410px;top:8300px"><circle class="cerchio" r="26" fill="none" stroke="${G}" stroke-width="7"/><circle class="cerchio" r="26" fill="none" stroke="${G}" stroke-width="7"/><circle id="perno" r="26" fill="${G}" stroke="#fff" stroke-width="8"/></svg>

<div class="titolo" id="t6" style="left:-470px;top:10040px;font-size:108px"><div>DUE FRATELLI.</div></div><div class="titolo" id="t7" style="left:-484px;top:10146px;font:italic 900 330px/1.08 M;letter-spacing:-.05em">150&#8202;£</div><div class="titolo" id="t8" style="left:-470px;top:10520px;font-size:84px"><div class="gh">25 MAGLIETTE.</div></div>
<svg id="maglie" width="10" height="10" style="left:0;top:${YG}px">${Array.from({ length: 25 }, (_, i) => `<g transform="translate(${(i % 5 - 2) * CX},${(Math.floor(i / 5) - 2) * CY})"><path class="maglia" d="${MAGLIA}" fill="${N}"/></g>`).join("")}</svg>
<div id="campo"></div><svg id="mia" width="10" height="10"><path id="mia-p" d="${MAGLIA}" fill="${G}"/><circle id="mia-o" r="70" fill="none" stroke="${G}" stroke-width="14"/></svg>

<div id="io"><div>IO</div><div>HO 18 ANNI.</div></div>
<div id="pagina">${Array.from({ length: 9 }, (_, i) => `<i style="top:${64 + i * 121}px"></i>`).join("")}<svg width="411" height="560" viewBox="0 0 595 810" style="position:absolute;left:224px;top:280px"><defs>${[["M600,150C500,-10 60,-20 25,420C10,900 560,870 575,520V462H360", "M-20,89H620V742H-20ZM305,150L188,668H276L402,150Z"], ["M70,45H450", "M-20,-20H620V89H-20Z"], ["M400,130L160,830", "M305,150L188,668H276L402,150ZM100,742H280V830H100Z"]].map(([d, c], i) => `<mask id="mano${i}"><path class="tratto g7" id="g7-${i}" pathLength="1000" d="${d}" fill="none" stroke="#fff" stroke-width="128"/></mask><clipPath id="pezzo${i}"><path d="${c}" clip-rule="evenodd"/></clipPath>`).join("")}</defs>${[0, 1, 2].map((i) => `<g mask="url(#mano${i})"><image href="assets/g7-filo-blu.png" width="595" height="810" clip-path="url(#pezzo${i})"/></g>`).join("")}</svg></div>
<div id="ricamo"></div>
</div></div>
<div id="buio"></div><div id="pillola"><span>DECINE<br>DI <em>MILIONI</em></span></div>
<div id="finale"><video id="chiude" class="clip" src="assets/chiude.mp4" data-start="${B0.toFixed(4)}" data-duration="${(FINE - B0).toFixed(4)}" data-track-index="1" muted playsinline></video>
<div id="credito2">Created with Grok</div>
<div class="serif" id="f1" style="top:1060px"><div>Linea</div><div>elegante</div></div>
<div class="titolo" id="f2" style="position:absolute;left:0;width:1080px;top:1090px;text-align:center;color:#f1d9a4;font:italic 900 104px/1.08 M;text-shadow:0 4px 26px rgba(0,0,0,.8)"><div>LINEA</div><div>SPORTIVA</div></div>
<div class="serif" id="f3" style="top:1372px"><div>Pochi segni,</div><div>fatti bene.</div></div>
<div id="barra"><div id="onda"></div><div id="fondo"></div><div id="scrivi">Aggiungi un commento…</div><div id="parola">${[..."FROST"].map((x) => `<b>${x}</b>`).join("")}</div><div id="cursore"></div><div id="invia"><svg width="112" height="112" viewBox="-56 -56 112 112"><path d="M0,26V-24M-22,-4L0,-26L22,-4" fill="none" stroke="#fff" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/></svg></div><div id="ordito"></div><img id="g7-b" src="assets/g7-filo.png" alt=""><div id="ultima">Commenta <b>FROST</b></div></div></div>
</div>
<script src="assets/gsap.min.js"></script><script src="assets/SplitText.min.js"></script>
<script>
${REGIA}
gsap.set([".maglia","#palla-g","#pizza-g","#ruota","#mia-p","#mia-o","#perno",".cerchio"],{transformOrigin:"50% 50%"});
const FINE=${FINE},F=${JSON.stringify(F)},B0=${B0},p3=F.p3[0]-.1,A1=${TAGLI.A[1]};
cambio("c1",966,"#fff","${N}");cambio("c5",19500,"#fff","${N}");
const v1=via("v1","M-60,205C-60,420 330,560 330,860C330,1160 500,1240 480,1700C460,2160 380,2380 -60,2560C-520,2740 -500,2960 -510,3300C-520,3700 -480,3990 -400,4070","url(#c1)");
const v2=via("v2","M420,4030C500,4010 500,4260 490,4600C480,5000 520,5600 470,5860C420,6120 -480,5960 -505,6300C-520,6560 -500,6900 -500,7120");
const v3=via("v3","M430,7560C520,7560 520,7800 500,7980C470,8240 -510,8080 -515,8420C-520,8800 -515,9200 -440,9238C-100,9262 120,9200 240,9020C340,8860 390,8600 410,8300");
const v4=via("v4","M410,8300C450,8060 535,8160 530,8500C520,9200 545,9500 480,9780C450,9900 430,9930 430,10010");
const v5=via("v5","M0,18330C0,18700 -420,18800 -400,19200C-380,19640 60,19560 60,19960V20150","url(#c5)");
// il filo dietro all'ago: punti che compaiono uno dopo l'altro
const cucito=$("#cucito"),lc=cucito.getTotalLength(),np=22;for(let i=0;i<np;i++){const a=cucito.getPointAtLength(lc*(i+.18)/np),b=cucito.getPointAtLength(lc*(i+.72)/np);svgEl("path",{class:"punto",d:"M"+a.x+","+a.y+"L"+b.x+","+b.y},$("#punti"));}
const ago={_p:0,get p(){return this._p;},set p(v){this._p=v;const a=cucito.getPointAtLength(lc*v),b=cucito.getPointAtLength(Math.min(lc,lc*v+4)),c=cucito.getPointAtLength(Math.max(0,lc*v-4)),su=Math.sin(v*np*Math.PI*2)*9;$("#ago").setAttribute("transform","translate("+a.x+","+(a.y+su)+") rotate("+(Math.atan2(b.y-c.y,b.x-c.x)*180/Math.PI-su*.7)+")");}};

// ---- tempi
const V1=[F.h3[0]-.12,F.a1[0]-F.h3[0]+.2,v1],V2=[F.a2[0]-.42,.95,v2],V2b=[F.b1[0]-.5,1.0,v2],V3=[F.b2[0]-.42,1.9,v3],V4=[F.c1[0]-.45,1.0,v4],V5=[F.i2[0]-.2,1.25,v5],TAGLIO=F.i1[0]-.06;
gira([
 [0,7,fermo(0,5,0,0,1,1)],
 [F.h3[0],7,(t)=>{const p=E("sine.inOut")(clamp((t-F.h3[0])/.95));return[0,mix(0,1640,p),Math.log(mix(1,.98,p)),0,0];}],
 [F.h4[0]-.25,8,fermo(F.h4[0]-.25,1.5,0,2260,1.0,1.06,4)],
 [F.a1[0]-.42,8,fermo(F.a1[0]-.4,1.3,0,3420,1.05,1.0)],
 [F.a1[0]+1.35,6.5,fermo(F.a1[0]+1.35,1.6,20,3800,1.22,1.34,0,-5)],
 [F.a2[0]-.42,9,scia(V2,1.05,8)],
 [F.a2[0]+.1,8,fermo(F.a2[0]+.1,2.2,0,5110,.99,1.04)],
 [F.b1[0]-.5,9,(t)=>[0,mix(5300,6300,clamp((t-F.b1[0]+.5)/.5)),Math.log(1.03),10,0]],
 [F.b1[0]-.02,7.5,fermo(F.b1[0],1.2,0,6900,.97,1)],
 [F.b1[0]+1.45,6,fermo(F.b1[0]+1.45,1.2,20,7370,1.3,1.42,0,5)],
 [F.b2[0]-.42,10,scia(V3,1.12,10,0,.7)],
 [F.b2[0]+1.45,7,fermo(F.b2[0]+1.45,1.4,0,8930,.98,1.02)],
 [F.c1[0]-.45,10,scia(V4,1.05,10,0,.6)],
 [F.c1[0]+.12,8,fermo(F.c1[0]+.1,1.6,0,10650,1,1.04)],
 [F.c1[0]+1.9,6,fermo(F.c1[0]+1.9,1.7,0,10880,1.06,1.12,24)],
 [F.c2[0]-.2,3.6,fermo(F.c2[0]-.2,2.4,0,11000,.19,.165)],
 [F.c2[0]+1.15,9,fermo(F.c2[0]+1.15,1.2,${XMIA},${YMIA},.19,.23)],
 [TAGLIO-.62,10.5,fermo(TAGLIO,1,${XMIA},${YMIA},70,80)],
 [TAGLIO,5,fermo(TAGLIO,1.8,0,17960,1,1.05),[0,17960,Math.log(1.5),0,0]],
 [F.i2[0]-.2,9,scia(V5,1.05,10)],
 [F.i2[0]+.95,6.5,fermo(F.i2[0]+.95,1.7,0,20690,1.06,1.16)],
 [F.i3[0]-.25,6.5,fermo(F.i3[0]-.25,.8,0,20719,1.34,1.19)]
],FINE,["linee","campo","mia","griglia","maglie"]);

// ---- 1. galleria: il maglione
const esce=(s,t,d=.28,y=-30)=>tl.to(s,{opacity:0,y,duration:d,ease:"power2.in"},t);
entra("#t1>div:nth-child(1)",.02,.012,.5);entra("#t1>div:nth-child(2)",.55,.022,.55);
const barra1=svgEl("g",{},$("#linee"));["${G}","#fff"].forEach((c,i)=>{const e=svgEl("path",{class:"via",pathLength:1000,d:"M-500,"+(-653+i*22)+"L400,"+(-669+i*22),stroke:c,"stroke-width":i?7:18},barra1);tl.fromTo(e,{strokeDashoffset:1002},{strokeDashoffset:0,duration:.32,ease:"power3.inOut"},F.h1[1]-.12+i*.04);});
$("#linee").style.zIndex=2;tl.to([barra1,"#t1"],{opacity:0,duration:.25,ease:"power2.in"},F.h2[0]+.05);
entra("#t2>div:nth-child(1)",F.h2[0]+.55,.015,.5);entra("#t2>div:nth-child(2)",F.h2[0]+1.0,.02,.6);
tl.fromTo("#credito",{opacity:0},{opacity:.8,duration:.4},.4);tl.to("#credito",{opacity:0,duration:.3},F.h2[0]);
esce("#t2",V1[0]-.12,.24,0);disegna(v1,V1[0],V1[1],"sine.inOut");
entra("#t3>div:nth-child(1)",F.h3[0]+.42,.016);entra("#t3>div:nth-child(2)",F.h3[0]+.85,.016);
entra("#t4>div:nth-child(1)",F.h4[0]-.02,.016);entra("#t4>div:nth-child(2)",F.h4[0]+.3,.016);entra("#t4>div:nth-child(3)",F.h4[0]+.75,.03);

// ---- 2. nove anni, l'ago e il papillon; quindici anni, l'accordo
const gira9=(id,n,t,d)=>{const e=$(id+">div"),o={_v:0,get v(){return this._v;},set v(v){this._v=v;e.style.transform="translateY("+(-500*v)+"px)";}};tl.fromTo(o,{v:0},{v:n,duration:d,ease:"back.out(1.15)"},t);};
gira9("#r1",8,F.a1[0]-.35,.95);gira9("#r2",6,F.a2[0]-.2,.95);gira9("#r3",4,F.b1[0]-.3,.95);
tl.fromTo(".pap",{strokeDashoffset:1002},{strokeDashoffset:0,duration:.8,ease:"power2.inOut",stagger:.08},F.a1[0]+.85);
tl.fromTo("#sale-r",{attr:{x:-1020}},{attr:{x:-340},duration:.95,ease:"power2.inOut"},F.a1[0]+1.55);
tl.fromTo(ago,{p:0},{p:1,duration:1.45,ease:"sine.inOut"},F.a1[0]+1.3);tl.fromTo("#ago",{opacity:0},{opacity:1,duration:.15},F.a1[0]+1.1);
const eS=E("sine.inOut");document.querySelectorAll(".punto").forEach((e,i)=>{let a=0,b=1;for(let k=0;k<30;k++){const m=(a+b)/2;eS(m)<(i+.6)/np?a=m:b=m;}tl.fromTo(e,{opacity:0},{opacity:1,duration:.03,ease:"none"},F.a1[0]+1.3+a*1.45);});
tl.to("#papillon",{rotation:-3,scale:1.04,duration:.35,ease:"sine.inOut",yoyo:true,repeat:1},F.a1[0]+2.45);
disegna(v2,V2[0],F.b1[0]-V2[0]+.35,"sine.inOut");
tl.fromTo("#contratto",{x:700,rotation:16,rotationY:-50,transformPerspective:1600,opacity:0},{x:0,rotation:-4,rotationY:0,opacity:1,duration:.85,ease:"power4.out"},F.a2[0]+.35);
tl.fromTo("#firma",{strokeDashoffset:1002},{strokeDashoffset:0,duration:.85,ease:"power1.inOut"},F.a2[0]+.95);
tl.set(["#palla","#pizza"],{opacity:0},0);tl.set("#palla",{opacity:1},F.a2[0]+1.45);tl.set("#pizza",{opacity:1},F.b1[0]+.55);tl.fromTo("#palla",{y:-1150},{y:0,duration:.8,ease:"bounce.out"},F.a2[0]+1.45);tl.fromTo("#palla-g",{rotation:-200},{rotation:18,duration:1.0,ease:"power2.out"},F.a2[0]+1.45);

// ---- 3. diciannove anni, il garage; il miliardo
tl.fromTo("#porta",{y:0},{y:-446,duration:.85,ease:"power3.inOut"},F.b1[0]+1.2);
tl.fromTo("#pizza",{x:900},{x:0,duration:1.0,ease:"power3.out"},F.b1[0]+.55);tl.fromTo("#pizza-g",{rotation:420},{rotation:-12,duration:1.0,ease:"power3.out"},F.b1[0]+.55);
tl.fromTo("#ago-m",{y:0},{y:20,duration:.09,ease:"sine.inOut",yoyo:true,repeat:21},F.b1[0]+1.5);tl.fromTo("#ruota",{rotation:0},{rotation:720,duration:2,ease:"none"},F.b1[0]+1.5);tl.fromTo("#tela",{x:-26},{x:14,duration:2,ease:"none"},F.b1[0]+1.5);
disegna(v3,V3[0],V3[1],"sine.inOut");
entra("#t5>div:nth-child(1)",F.b2[0]+.15,.02);entra("#t5>div:nth-child(2)",F.b2[0]+.5,.03);
tl.fromTo(".tacca",{opacity:0,y:20},{opacity:1,y:0,duration:.35,stagger:.05,ease:"power2.out"},F.b2[0]+.35);
const conta={_v:0,get v(){return this._v;},set v(v){this._v=v;$("#conta").textContent=Math.round(v).toLocaleString("it-IT",{useGrouping:"always"})+" $";}};
tl.fromTo(conta,{v:0},{v:1e9,duration:1.35,ease:"power3.in"},F.b2[0]+.75);tl.fromTo("#conta",{opacity:0},{opacity:1,duration:.25},F.b2[0]+.6);tl.fromTo("#conta",{scale:1},{scale:1.05,transformOrigin:"0% 50%",duration:.14,yoyo:true,repeat:1,ease:"power2.out"},F.b2[0]+2.1);
tl.fromTo("#perno",{scale:0},{scale:1,duration:.4,ease:"back.out(2.4)"},V3[0]+V3[1]-.08);document.querySelectorAll(".cerchio").forEach((e,i)=>{tl.fromTo(e,{scale:.6,opacity:0},{scale:.6,opacity:.9,duration:.01},V3[0]+V3[1]+i*.22);tl.to(e,{scale:4.6,opacity:0,duration:.8,ease:"power2.out"},V3[0]+V3[1]+.02+i*.22);});

// ---- 4. venticinque magliette, poi migliaia; una è la mia
disegna(v4,V4[0],V4[1],"sine.inOut");
entra("#t6>div",F.c1[0]-.02,.018);tl.fromTo("#t7",{y:150,opacity:0,rotation:3},{y:0,opacity:1,rotation:0,duration:.65,ease:"power4.out"},F.c1[0]+.8);entra("#t8>div",F.c1[0]+2.1,.018);
document.querySelectorAll(".maglia").forEach((e,i)=>{const c=i%5-2,r=Math.floor(i/5)-2,t=F.c1[0]+1.95+i*.035;tl.fromTo(e,{x:330-c*CX,y:-1000-r*CY,rotation:120-i*9,scale:1.5,opacity:0},{x:0,y:0,rotation:0,scale:1,duration:.62,ease:"power3.out"},t);tl.to(e,{opacity:1,duration:.05,ease:"none"},t);});
tl.set("#campo",{visibility:"visible"},F.c2[0]-.12);tl.fromTo("#campo",{clipPath:"circle(0px at 50% 50%)"},{clipPath:"circle(9000px at 50% 50%)",duration:1.15,ease:"power2.in"},F.c2[0]-.12);
tl.fromTo("#mia-p",{scale:0},{scale:1.7,duration:.5,ease:"back.out(2)"},F.c2[0]+1.15);tl.fromTo("#mia-o",{scale:.5,opacity:1},{scale:6,opacity:0,duration:.9,ease:"power2.out",immediateRender:false},F.c2[0]+1.25);tl.set("#mia-o",{opacity:0},0);
tl.fromTo("#pillola",{opacity:0,scale:.7,y:60},{opacity:1,scale:1,y:0,duration:.55,ease:"power4.out"},F.c2[0]+.55);tl.to("#pillola",{opacity:0,scale:.92,duration:.25,ease:"power2.in"},TAGLIO-.98);
tl.fromTo("#buio",{opacity:0},{opacity:1,duration:.18,ease:"none"},TAGLIO-.2);tl.set("#buio",{opacity:0},TAGLIO);tl.set(["#campo","#mia","#maglie"],{visibility:"hidden"},TAGLIO);

// ---- 5. io, il quaderno, il ricamo
tl.fromTo("#io>div:nth-child(1)",{opacity:0,scale:1.25},{opacity:1,scale:1,duration:.7,ease:"power4.out"},TAGLIO+.04);entra("#io>div:nth-child(2)",F.i1[0]+.38,.025);
disegna(v5,V5[0],V5[1],"sine.inOut");
tl.fromTo("#pagina",{rotation:-9,y:140},{rotation:-3,y:0,duration:1.0,ease:"power3.out"},F.i2[0]+.55);
[[.95,1.15],[2.0,.28],[2.25,.42]].forEach(([t,d],i)=>tl.fromTo("#g7-"+i,{strokeDashoffset:1002},{strokeDashoffset:0,duration:d,ease:"power1.inOut"},F.i2[0]+t));
tl.set("#ricamo",{rotation:-3,transformOrigin:"50.23% 49.72%"},0);tl.fromTo("#ricamo",{clipPath:"circle(0px at 50.23% 49.72%)"},{clipPath:"circle(1260px at 50.23% 49.72%)",duration:.7,ease:"power3.inOut"},F.i3[0]-.12);tl.to("#ricamo",{rotation:0,duration:.7,ease:"power2.inOut"},F.i3[0]-.05);

// ---- 6. galleria: le due linee, la parete, il commento
tl.fromTo("#finale",{opacity:0},{opacity:1,duration:.14,ease:"none"},B0);
entra("#f1>div:nth-child(1)",F.p1[0]+.05,.03);entra("#f1>div:nth-child(2)",F.p1[0]+.3,.03);tl.set("#f1",{opacity:0},F.p2[0]-.08);
entra("#f2>div:nth-child(1)",F.p2[0]+.1,.025);entra("#f2>div:nth-child(2)",F.p2[0]+.4,.025);tl.set("#f2",{opacity:0},p3);
entra("#f3>div:nth-child(1)",F.p3[0]+.02,.025);entra("#f3>div:nth-child(2)",F.p3[0]+.75,.025);esce("#f3",F.e1[0]-.3,.25);
// la barra scende, si scrive, si restringe in una tessera, sboccia il G7, si riapre con l'invito (ui-to-brand-morph di video-shotcraft)
const e0=F.e1[0]-.12;
tl.fromTo("#barra",{y:-260,opacity:0,scale:1.12},{y:0,scale:1,opacity:1,duration:.6,ease:"power4.out"},e0);
[..."FROST"].forEach((_,i)=>{const t=e0+.62+i*.105;tl.set("#parola b:nth-child("+(i+1)+")",{opacity:1},t);tl.set("#cursore",{left:LET[i]},t);});tl.set("#scrivi",{opacity:0},e0+.6);
tl.to("#invia",{scale:.8,duration:.09,yoyo:true,repeat:1,ease:"power2.out"},e0+1.32);
const m0=e0+1.5;tl.to(["#parola","#cursore","#invia"],{opacity:0,duration:.14},m0-.04);
tl.fromTo("#fondo",{clipPath:"inset(0px 0px 0px 0px round 78px)"},{clipPath:"inset(0px 362px 0px 362px round 44px)",duration:.42,ease:"power3.inOut"},m0);tl.to("#ordito",{opacity:1,duration:.2,ease:"none"},m0+.26);
tl.fromTo("#g7-b",{opacity:0,scale:.2,rotation:-40},{opacity:1,scale:1,rotation:0,duration:.6,ease:"back.out(1.9)"},m0+.42);
tl.to("#ordito",{scale:1.08,duration:.16,yoyo:true,repeat:1,ease:"sine.inOut"},m0+.5);
const m1=m0+1.15;tl.fromTo("#fondo",{clipPath:"inset(0px 362px 0px 362px round 44px)"},{clipPath:"inset(0px 52px 0px 52px round 78px)",duration:.55,ease:"power4.inOut",immediateRender:false},m1);tl.to("#ordito",{x:-287,scale:.82,duration:.55,ease:"power4.inOut"},m1);tl.to("#g7-b",{x:-287,scale:.8,duration:.55,ease:"power4.inOut"},m1);
tl.fromTo("#ultima",{opacity:0,x:40},{opacity:1,x:0,duration:.4,ease:"power3.out"},m1+.3);
tl.fromTo("#onda",{opacity:.0,scaleX:.86,scaleY:1},{opacity:.9,duration:.05,immediateRender:false},m1+.75).to("#onda",{opacity:0,scaleX:1.0,scaleY:1.5,duration:.8,ease:"power2.out"},m1+.8);
tl.to("#barra",{scale:1.045,duration:.28,yoyo:true,repeat:1,ease:"sine.inOut"},m1+.7);
window.__timelines=window.__timelines||{};window.__timelines.video=tl;
</script></body></html>`;
await fs.writeFile(path.join(dir, "index.html"), html.replace("LET[i]", "[104,152,202,248,292][i]").replaceAll("CX,", `${CX},`).replace("-r*CY", `-r*${CY}`));
console.log(dir, FINE);
