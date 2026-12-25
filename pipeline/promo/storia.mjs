// Video «la mia storia» 31 s: il filo parte dal quaderno di scuola, passa dal nome coperto al G7, unisce le due linee, disegna il lupo e scrive FROST7.
// Uso: node pipeline/promo/storia.mjs <cartella>  (con dentro maglie/ e loghi/ di maglie.py e loghi.py, musica.wav, fonts/). Stessa regia di «linea»: regia.js.
import { promises as fs } from "node:fs";
import path from "node:path";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { fileURLToPath } from "node:url";

const W = path.resolve(process.argv[2]), QUI = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.resolve(QUI, "..", ".."), FINE = 31;
const dir = path.join(W, "comp"), A = path.join(dir, "assets");
await fs.rm(dir, { recursive: true, force: true });
await fs.mkdir(A, { recursive: true });
const copia = (da, a = path.basename(da)) => fs.copyFile(da, path.join(A, a));
// capi ritagliati a filo: cartella e riquadro nel foglio 1440x2560 (x, y, larghezza, altezza)
const CAPI = { tshirt: ["loghi", 130, 524, 1193, 1522], maglione: ["loghi", 165, 577, 1108, 1378], g7oro: ["maglie", 145, 543, 1147, 1403], polo: ["loghi", 176, 497, 1122, 1497] };
await Promise.all(Object.entries(CAPI).map(([n, [c, x, y, w, h]]) => promisify(execFile)("ffmpeg", ["-v", "error", "-y", "-i", path.join(W, c, `${n}.png`), "-vf", `crop=${w}:${h}:${x}:${y}`, path.join(A, `${n}.png`)])));
await copia(path.join(W, "musica.wav")); await copia(path.join(QUI, "regia.js"));
for (const f of ["g7-filo.png", "g7-filo-blu.png", "lupo-filo.png", "ricamo-g7.png", "stoffa-blu.png"]) await copia(path.join(W, "loghi", f));
for (const p of ["800-normal", "900-normal", "900-italic"]) await copia(path.join(W, "fonts/package/files", `montserrat-latin-${p}.woff2`), `m${p.slice(0, 5)}.woff2`);
for (const f of ["crimson-text-semibold.woff2", "dm-sans-500.woff2"]) await copia(path.join(ROOT, "public/assets/fonts", f));
for (const f of ["gsap.min.js", "SplitText.min.js"]) await copia(path.join(ROOT, "pipeline/node_modules/gsap/dist", f));

const logo = (f) => fs.readFile(path.join(ROOT, "public/assets/img/logo", f), "utf8");
const conta = (n, atteso, cosa) => { if (n !== atteso) throw new Error(`${cosa}: attesi ${atteso}, trovati ${n}`); };
// lupo: ogni contorno diventa un tratto a sé, così si disegna; poi si riempie col ricamo vero
const forme = [...(await logo("lupo.svg")).matchAll(/<path d="([^"]+)"/g)].map(([, d]) => d);
conta(forme.length, 9, "forme del lupo");
const contorni = forme.flatMap((d) => d.split(/(?=M)/).map((x) => x.trim()).filter(Boolean));
// scritta finale: la doppia linea la porta il filo
const piede = await logo("scritta-elegante-piede.svg");
const SCRITTA = piede.replace(/<g fill="url\(#b\)">.*?<\/g>/, "").replace(/#FFF"|#F4F0E8"|#CBC5BA"/g, '#0f1c33"').replace("<svg ", '<svg id="scritta" ').replace(/<g fill="#0f1c33" mask/, '<g class="g7" fill="#0f1c33" mask').replace(/<path fill="none" stroke="#0f1c33"/, '<path class="g7" fill="none" stroke="#0f1c33"');
// G7 del marchio diviso nei suoi due segni: la G (arco e traversa) e il 7, che si interrompe dove incontra la G
const sette = [...piede.match(/<g fill="#F4F0E8" mask="url\(#c\)"[^>]*>(.*?)<\/g>/)[1].matchAll(/d="([^"]+)"/g)].map(([, d]) => d);
conta(sette.length, 3, "pezzi del 7");
const ARCO = "M147.5 73.7A62 69 0 1 0 100 187a59 44 0 0 0 59-44v-15";
if (!piede.includes(ARCO)) throw new Error("la G del marchio è cambiata: aggiornare ARCO");
// il G7 nel mondo: unità del disegno × U, con l'origine in OX, OY
const U = 0.65, OX = -298.3, OY = 1624.6;
const G7 = `<svg id="g7" viewBox="0 0 220 240" style="left:${OX}px;top:${OY}px;width:${220 * U}px;height:${240 * U}px"><defs><mask id="taglio" maskUnits="userSpaceOnUse" x="-900" y="-900" width="2000" height="2000"><path fill="#fff" d="M-900-900h2000v2000h-2000z"/><path id="solco" fill="none" stroke="#000" stroke-width="0" d="${ARCO}m6 0h-41"/></mask></defs><g fill="none" stroke="#0f1c33" stroke-width="7.9"><path id="g-arco" class="tratto" pathLength="1000" d="${ARCO}"/><path id="g-barra" class="tratto" pathLength="1000" d="M165 128H124"/></g><g mask="url(#taglio)"><g id="sette" fill="#3d9bd8">${sette.map((d) => `<path d="${d}"/>`).join("")}</g></g></svg>`;
const filo = `left:${OX + 29.8 * U}px;top:${OY + 24 * U}px;width:${135.2 * U}px;height:${184 * U}px`;
// FROST della linea elegante (lupo al posto della O) e FROST7 della linea sportiva
const marchio = await logo("marchio-g7-frost.svg"), lettere = marchio.match(/<path transform="translate\(-330\.880 0\)"[^>]*\/>/)?.[0], testa = marchio.match(/<g transform="translate\(285\.71 24\.00\).*?<\/g>/s)?.[0];
if (!lettere || !testa) throw new Error("marchio-g7-frost.svg è cambiato");
const FROST = `<svg id="frost" class="marchio">${(lettere + testa).replace(/#F4F0E8/g, "currentColor")}</svg>`;
const sport = [...(await logo("scritta-sport-barra.svg")).matchAll(/ d="([^"]+)"/g)].map(([, d]) => d);
conta(sport.length, 4, "pezzi di FROST7");
const FROST7 = `<svg id="frost7" class="marchio" viewBox="0 10 440 140"><defs><mask id="binario" maskUnits="userSpaceOnUse" x="0" y="0" width="440" height="150"><path fill="none" stroke="#fff" stroke-width="16" d="${sport[1]}"/><path fill="none" stroke="#000" stroke-width="5" d="${sport[1]}"/></mask></defs><g id="barra"><path mask="url(#binario)" fill="currentColor" d="M0 0h440v150H0z"/></g><g id="rost"><path fill="none" stroke="currentColor" stroke-width="12" d="M56 36V114M56 72H92"/><path fill="currentColor" d="${sport[3]}"/></g></svg>`;

// logo [file, altezza, x, y, filtro] sul petto, come frazione della maglia; il filtro porta il filo ai colori del catalogo (argento scuro sulla polo bianca, grigio argento sul maglione nero)
const PETTO = { tshirt: ["g7-filo", 30, 0.642, 0.265], maglione: ["lupo-filo", 29, 0.649, 0.282, "grayscale(1) brightness(1.12)"], polo: ["g7-filo", 30, 0.657, 0.279, "brightness(.55)"] };
const capo = (n, id = `m-${n}`) => { const p = PETTO[n]; return `<div class="capo" id="${id}"><img src="assets/${n}.png" alt="">${p ? `<img class="petto" src="assets/${p[0]}.png" alt="" style="height:${p[1]}px;left:${p[2] * 100}%;top:${p[3] * 100}%${p[4] ? `;filter:${p[4]}` : ""}">` : ""}</div>`; };
const carta = (n, y, lato, nome, sotto, fascia, scuro) => `<div class="carta ${lato}" id="k-${n}" style="top:${y - 220}px"><div class="fascia" style="background:${fascia}"></div><div class="nome" style="color:${scuro}">${nome}</div><div class="linea">${sotto}</div>${capo(n)}</div>`;
const html = `<!doctype html><html lang="it"><head><meta charset="utf-8"><style>
@font-face{font-family:"M";font-weight:800;src:url("assets/m800-n.woff2")}
@font-face{font-family:"M";font-weight:900;src:url("assets/m900-n.woff2")}
@font-face{font-family:"M";font-weight:900;font-style:italic;src:url("assets/m900-i.woff2")}
@font-face{font-family:"C";src:url("assets/crimson-text-semibold.woff2")}
@font-face{font-family:"D";src:url("assets/dm-sans-500.woff2")}
*{margin:0;padding:0;box-sizing:border-box}
html,body{width:1080px;height:1920px;overflow:hidden;background:#fbfbfa}
#root{position:relative;width:1080px;height:1920px;overflow:hidden;background:#fbfbfa;font-family:"M";color:#0f1c33}
/* più larga dello schermo: la sfocatura schiarisce i bordi, così restano fuori */
#vista{position:absolute;inset:-90px;overflow:hidden}
#mondo{position:absolute;left:90px;top:90px;width:0;height:0;transform-origin:0 0}
#mondo>*{position:absolute}
svg{overflow:visible}
.titolo{white-space:nowrap;font:900 128px/1.08 "M";letter-spacing:-.02em;left:-470px}
.ghiaccio{color:#3d9bd8}.corsivo{font-style:italic}
#quadretti{left:-1404px;top:-1404px;width:2808px;height:3726px;background:linear-gradient(rgba(61,155,216,.20) 2px,transparent 2px) 0 0/54px 54px,linear-gradient(90deg,rgba(61,155,216,.20) 2px,transparent 2px) 0 0/54px 54px;-webkit-mask:linear-gradient(#000 78%,transparent);mask:linear-gradient(#000 78%,transparent)}
#etichetta{left:-450px;top:1480px;width:900px;height:460px;border-radius:30px;background:#fff;box-shadow:0 2px 6px rgba(15,28,51,.10),0 30px 70px rgba(15,28,51,.16)}
#etichetta i{position:absolute;inset:16px;border:4px solid #3d9bd8;border-radius:18px}
#etichetta b{position:absolute;left:62px;font:800 32px/1 "M";letter-spacing:.08em;color:#3d9bd8}
#etichetta u{position:absolute;left:62px;right:62px;height:3px;background:#b9d3e2}
#etichetta s{position:absolute;left:226px;top:338px;font:900 72px/1 "M";text-decoration:none}
#coperto{left:-172px;top:1650px;width:556px;height:100px;border-radius:10px;background:#0f1c33}
.piccolo{left:-385px;width:300px;text-align:center;white-space:nowrap;font:900 18px/1 "M";letter-spacing:-.01em}
.carta{left:-420px;width:840px;height:440px;border-radius:40px;background:#fff;box-shadow:0 2px 6px rgba(15,28,51,.10),0 30px 70px rgba(15,28,51,.14)}
.fascia{position:absolute;left:0;top:0;right:0;height:290px;border-radius:40px 40px 0 0}
.carta .nome{position:absolute;top:92px;font:900 italic 62px/1.36 "M";letter-spacing:-.02em;white-space:nowrap}
.carta .linea{position:absolute;top:338px;font:800 31px/1.2 "M";white-space:nowrap}
.sx .nome,.sx .linea{left:458px}.dx .nome,.dx .linea{left:52px}
.capo img{height:520px;display:block}.capo .petto{position:absolute;transform:translate(-50%,-50%)}
.capo{filter:drop-shadow(0 16px 18px rgba(8,16,32,.35))}
.carta .capo{position:absolute;bottom:26px;height:520px}.sx .capo{left:20px}.dx .capo{right:20px}
.lente{width:176px;height:176px;margin:-88px 0 0 -88px;border-radius:50%;border:3.4px solid #3d9bd8;box-shadow:0 10px 26px rgba(4,9,18,.5);background-repeat:no-repeat;opacity:0}
.tratto,.via{stroke-dasharray:1000 1100}.via{fill:none;stroke-linejoin:round}
.anello{fill:none;stroke:#3d9bd8;stroke-width:5;stroke-linecap:round;stroke-dasharray:1000 1100}
#stoffa{left:-1095px;top:4300px;width:2190px;height:2190px;background:url(assets/stoffa-blu.png) 0 0/100% 100%}
#lupo,#lupo-pieno,#onda{left:-366.8px;top:4935px;width:731px;height:872.4px}
#lupo-pieno{filter:drop-shadow(0 7px 7px rgba(3,8,18,.55))}
/* luce che corre sul filo mentre il colore sale */
.onda{overflow:hidden}.onda i{position:absolute;left:0;top:0;width:100%;height:10.3%;margin-top:-.8%;background:linear-gradient(180deg,#fff,rgba(214,238,252,.55) 12%,rgba(160,210,240,0))}
#onda{-webkit-mask:url(assets/lupo-filo.png) 0 0/100% 100%;mask:url(assets/lupo-filo.png) 0 0/100% 100%}
#onda7{-webkit-mask:url(assets/g7-filo-blu.png) 0 0/100% 100%;mask:url(assets/g7-filo-blu.png) 0 0/100% 100%}
.serif{font:112px/1.12 "C";letter-spacing:.02em;white-space:nowrap;width:1200px;left:-600px;text-align:center}
.serif div div{background:linear-gradient(180deg,#fff 25%,#8fc6e8 100%);-webkit-background-clip:text;background-clip:text;color:transparent}
.marchio{color:#0f1c33}#frost{left:-380px;top:7210px;width:760px;height:190px}#frost7{left:-450px;top:7700px;width:900px;height:286.4px}
.didascalia{left:-450px;width:900px;text-align:center;font:800 36px/1 "M";color:#3d9bd8}
#trio>.capo{position:absolute}#trio img:first-child{height:560px}
#scritta{left:-470px;top:10740px;width:940px;height:204px}
#claim{font:86px/1 "C";width:1080px;left:-540px;top:11050px;text-align:center;white-space:nowrap}
#bottone{left:-290px;top:11200px;width:580px;text-align:center;padding:38px 0;background:#0f1c33;color:#fff;font:42px "D";letter-spacing:.2em;text-indent:.2em}
.buco{position:absolute;width:4400px;height:4400px;margin:-2200px 0 0 -2200px;border-radius:50%;opacity:0}
#parole{position:absolute;inset:0;transform-origin:540px 941px}
#nero{position:absolute;inset:0;background:#05080f;opacity:0}
#parole>div{position:absolute;top:850px;left:0;width:1080px;text-align:center;color:#fff;font:900 168px/1.2 "M";letter-spacing:-.02em;opacity:0}
#ai{position:absolute;bottom:250px;left:64px;font:800 24px "M";color:#fff;background:rgba(15,28,51,.62);padding:8px 16px;border-radius:8px}
</style></head><body>
<div id="root" data-composition-id="video" data-start="0" data-duration="${FINE}" data-width="1080" data-height="1920" data-fps="60">
<audio id="mus" src="assets/musica.wav" data-start="0" data-duration="${FINE}" data-track-index="3"></audio>
<svg width="0" height="0" style="position:absolute"><filter id="sfoca" x="0" y="0" width="1" height="1"><feGaussianBlur id="gauss" stdDeviation="0 0" edgeMode="duplicate"/></filter></svg>
<div id="film" class="clip" data-start="0" data-duration="${FINE}" data-track-index="1" style="position:absolute;inset:0">
<div id="vista"><div id="mondo">
<div id="quadretti"></div><div id="stoffa"></div>
<svg id="linee" width="10" height="10" style="left:0;top:0"></svg>
<div class="titolo" id="t1" style="top:-500px"><div style="font-size:150px">HO</div><div class="ghiaccio corsivo" style="font-size:470px;line-height:.86;margin-left:-14px">18</div><div style="position:absolute;left:556px;top:410px">ANNI</div></div>
<div class="titolo" id="t1b" style="top:110px"><div style="font-size:106px">E VADO ANCORA</div><div style="font-size:158px">A SCUOLA.</div></div>
<div class="titolo" id="t2" style="top:1130px;font-size:124px"><div>NON VI DICO</div><div>IL MIO NOME.</div></div>
<div id="etichetta"><i></i><b style="top:62px">NOME</b><u style="top:284px"></u><b style="top:366px">ANNI</b><s>18</s><u style="top:414px"></u></div>
${G7}<img id="g7-pieno" src="assets/g7-filo-blu.png" alt="" style="${filo}"><div id="onda7" class="onda" style="${filo}"><i></i></div>
<div id="coperto"></div>
<div class="piccolo" id="p1" style="top:1794px">LA MIA INIZIALE</div><div class="piccolo ghiaccio" id="p2" style="top:1794px">IL MIO NUMERO</div><div class="piccolo" id="p3" style="top:1786px;font-size:32px">SONO IO.</div>
<div class="titolo" id="t3" style="top:2010px;font-size:108px"><div>VI DICO PERCHÉ</div><div>HO CREATO</div><div class="ghiaccio">QUESTO BRAND.</div></div>
<div class="titolo" id="t4" style="top:2395px"><div style="font-size:106px">IN TUTTE E DUE</div><div class="ghiaccio" style="font-size:106px">LE LINEE.</div></div>
${carta("tshirt", 2960, "dx", "ELEGANTE", "T-shirt G7 Argento", "linear-gradient(120deg,#e6f1f8,#c4dcec)", "#0f1c33")}
${carta("g7oro", 3600, "sx", "SPORTIVA", "T-shirt La Linea", "linear-gradient(120deg,#8fcdf0,#4ba3da)", "#fff")}
<svg id="sopra" width="10" height="10" style="left:0;top:0"></svg><div class="lente" id="z1"></div>
<svg id="lupo" preserveAspectRatio="none"><g id="contorni" fill="none" stroke="#b9d3e2" stroke-width="2.4" stroke-linejoin="round">${contorni.map((d) => `<path class="tratto" pathLength="1000" d="${d}"/>`).join("")}</g></svg><img id="lupo-pieno" src="assets/lupo-filo.png" alt=""><div id="onda" class="onda"><i></i></div>
<div class="serif" id="t5" style="top:5862px"><div>IL LUPO È SOLO</div><div>DELL’ELEGANTE.</div></div>
<div class="titolo" id="t6" style="top:6850px"><div>FROST È</div><div class="ghiaccio" style="font-size:118px">IL GHIACCIO.</div></div>
${FROST}<div class="didascalia" id="d1" style="top:7490px">Linea elegante</div>${FROST7}<div class="didascalia" id="d2" style="top:8024px">Linea sportiva</div>
<div class="buco" id="buco1"></div>
<div class="titolo" id="t7" style="top:9560px"><div style="font-size:150px">È LA MIA</div><div class="ghiaccio corsivo" style="font-size:212px;line-height:1">STORIA.</div></div>
<div id="trio" style="left:0;top:10110px;width:0;height:560px">${capo("maglione", "e1")}${capo("g7oro", "e3")}${capo("polo", "e2")}</div>
${SCRITTA}
<div id="claim">Avvisami quando arriva.</div><div id="bottone">SEVENFROST.IT</div>
</div></div>
<div id="nero"><section id="parole"><div>Non è</div><div>un logo</div><div>a caso.</div><p class="buco" id="buco2"></p></section></div>
<div id="ai">Anteprima realizzata con l'AI</div>
</div></div>
<script src="assets/gsap.min.js"></script><script src="assets/SplitText.min.js"></script><script src="assets/regia.js"></script>
<script>
const FINE=${FINE};
// misure e allineamenti, prima di ogni animazione
{const b=$("#contorni").getBBox();$("#lupo").setAttribute("viewBox",[b.x,b.y,b.width,b.height].join(" "));const f=$("#frost").getBBox();$("#frost").setAttribute("viewBox",[f.x,f.y,f.width,f.height].join(" "));}
[["#e1",-505],["#e3",45],["#e2",-210]].forEach(([e,x])=>$(e).style.left=x+"px");
document.querySelectorAll("#trio .petto").forEach((e)=>e.style.height=parseFloat(e.style.height)*560/520+"px");
const G=punto("#m-tshirt .petto",.5,.5),S7=punto("#m-g7oro",.503,.302);
// lente: ricamo vero centrato sul logo della maglia
{const l=112/.3377;Object.assign($("#z1").style,{left:G.x+"px",top:G.y+"px",backgroundImage:"url(assets/ricamo-g7.png)",backgroundSize:l+"px "+l+"px",backgroundPosition:(84.6-.5023*l)+"px "+(84.6-.4972*l)+"px"});}
cambio("entra-blu",4300,"#0f1c33","#fff");cambio("esce-blu",6490,"#fff","#0f1c33");
const YB=7700+20*900/440-3,YL=10740+(166-26)*940/858,X=(x)=>-470+(x+4)*940/858;
const l0=via("l0","M-466 440L230 440C520 440 520 640 510 860C500 1120 520 1300 500 1420C490 1500 430 1560 300 1600");
const l1=via("l1","M-251 1768C-262 1960 500 1940 506 2290C510 2520 470 2660 300 2760C100 2880 -300 3060 -300 3290C-300 3420 -200 3520 0 3600");
const l2=via("l2","M0 3700C0 3960 480 3950 470 4250C460 4650 -430 4500 -440 4800C-450 4960 -376 5012 -296 5100","url(#entra-blu)");
const l3=via("l3","M-330 6190L180 6190C520 6190 500 6480 500 6700C500 6900 510 7060 500 7200C486 7420 340 7450 0 7450C-340 7450 -520 7440 -520 7590C-520 7700 -490 "+YB+" -409 "+YB+"L402 "+YB,"url(#esce-blu)");
const l4=via("l4","M-466 9965L250 9965C640 9965 540 10330 0 10380C-500 10430 -760 10500 -760 10700C-760 10850 -690 "+YL+" -560 "+YL+"L"+X(368)+" "+YL);
const l5=via("l5","M"+X(482)+" "+YL+"L720 "+YL);
anello("a1",S7,66,70);
const ghiaccio=new SplitText("#t6>div:nth-child(2)",{type:"words,chars"}).chars,caso=new SplitText("#parole>div:nth-child(3)",{type:"chars"}).chars;
const F1=puntoFrase(ghiaccio.at(-1),mondo),F2=puntoFrase(caso.at(-1),$("#parole"));
[["#buco1",F1],["#buco2",F2]].forEach(([e,p])=>Object.assign($(e).style,{left:p.x+"px",top:p.y+"px"}));

const P0=[2.75,1.05,l0],P1=[14.05,1.2,l1],P2=[16.85,1.25,l2],P3=[21,1.75,l3],P4=[27.5,1.3,l4],LIV=[18.85,1.15],eLiv=E("power2.inOut");
const parti=gira([
 [0,6,fermo(0,1,-60,-190,1.3,1.32)],
 [.3,6,fermo(.3,1.2,-10,-170,1.08,1.12)],
 [1.3,7,fermo(1.3,1.5,0,-30,1,1.03)],
 [2.75,10,scia(P0,1.08,10,0,.12)],
 [3.7,7,fermo(3.7,1.5,0,1500,1.04,1.07,5)],
 [5.15,6,fermo(5.15,2.4,0,1745,1,1.03)],
 [7.55,7.5,fermo(7.55,4.6,-235,1722,4.3,4.7)],
 [12.2,6,fermo(12.2,2,-235,1722,4.8,5)],
 [14.05,11,scia(P1,1.12,12)],
 [15.15,7,fermo(15.15,1.7,0,3080,1,1.04)],
 [16.85,11,scia(P2,1.12,12)],
 [17.95,8,fermo(17.95,.9,0,5322,1.28,1.34)],
 [LIV[0],8,(t)=>[0,mix(5582,5182,eLiv(clamp((t-LIV[0])/LIV[1]))),Math.log(1.36),0,0]],
 [19.7,6.5,fermo(19.7,1.4,0,5512,1,1.05)],
 [21,10,scia(P3,1.06,12,0,.12)],
 [22.6,6,fermo(22.6,1.8,0,7460,1,1.04)],
 [26.2,4,fermo(26.2,1.4,0,9760,1.05,1.1,4),[0,10030,Math.log(1.45),26,0]],
 [27.5,10,scia(P4,1,10,0,.06)],
 [28.65,6,fermo(28.65,2.3,0,10740,.97,1)]],FINE,["linee","sopra","buco1","quadretti"]);

// 1. scuola
entra("#t1>div:nth-child(1)",0);entra("#t1>div:nth-child(2)",.1,.06,.8);entra("#t1>div:nth-child(3)",.55);
entra("#t1b>div:nth-child(1)",1.25,.02);entra("#t1b>div:nth-child(2)",1.75,.025);
// 2. il nome coperto
disegna(l0,P0[0],P0[1],"sine.inOut");
entra("#t2>div:nth-child(1)",3.3,.02);entra("#t2>div:nth-child(2)",3.85,.02);
spunta("#etichetta",3.25,{y:160,rotation:-3});
disegna("#g-arco",3.85,.45,"power2.inOut");disegna("#g-barra",4.25,.18,"power2.out");
tl.fromTo("#coperto",{scaleX:0,transformOrigin:"0 50%"},{scaleX:1,duration:.45,ease:"power4.inOut"},4.4);
entra("#t3>div:nth-child(1)",5.25,.02);entra("#t3>div:nth-child(2)",5.95,.02);entra("#t3>div:nth-child(3)",6.55,.02);
// 3. G + 7: il 7 cade sulla G e si interrompe dove la incontra
tl.set("#coperto",{transformOrigin:"100% 50%"},7.4).to("#coperto",{scaleX:0,duration:.5,ease:"power4.inOut"},7.6);
tl.to(["#etichetta b","#etichetta s","#etichetta u"],{opacity:0,duration:.3},7.75);tl.to(["#t2","#t3","#l0"],{opacity:0,duration:.3},8);
entra("#p1",8.45,.02);tl.to("#p1",{opacity:0,y:-8,duration:.25,ease:"power2.in"},9.8);
tl.fromTo("#sette",{x:260,y:-210,rotation:38,transformOrigin:"50% 50%"},{x:0,y:0,rotation:0,duration:.95,ease:"power4.out"},9.95);tl.fromTo("#sette",{opacity:0},{opacity:1,duration:.1},9.95);
entra("#p2",10.5,.02);tl.to("#p2",{opacity:0,y:-8,duration:.25,ease:"power2.in"},12.1);
tl.fromTo("#solco",{attr:{"stroke-width":0}},{attr:{"stroke-width":18.4},duration:.45,ease:"power3.inOut"},12.15);tl.to("#sette",{fill:"#0f1c33",duration:.45},12.15);
tl.fromTo("#g7-pieno",{clipPath:"inset(100% -5% -5% -5%)"},{clipPath:"inset(0% -5% -5% -5%)",duration:.95,ease:"power2.inOut"},12.55);
tl.fromTo("#onda7 i",{y:${(184 * U).toFixed(1)}},{y:0,duration:.95,ease:"power2.inOut"},12.55);tl.fromTo("#onda7",{opacity:0},{opacity:1,duration:.12},12.55);tl.to("#onda7",{opacity:0,duration:.3},13.4);
tl.to("#g7",{opacity:0,duration:.05},13.52);
entra("#p3",12.95,.03);tl.to("#p3",{opacity:0,duration:.25},14.1);
// 4. tutte e due le linee
disegna(l1,P1[0],P1[1],"sine.inOut");
entra("#t4>div:nth-child(1)",14.75,.018);entra("#t4>div:nth-child(2)",15.35,.02);
[["tshirt",14.85,1],["g7oro",15.3,-1]].forEach(([n,t,v])=>{spunta("#k-"+n,t,{x:v*150,rotation:v*2});tl.fromTo("#m-"+n,{y:-120,rotation:v*-4,opacity:0},{y:0,rotation:0,opacity:1,duration:.8,ease:"power4.out"},t+.12);});
tl.fromTo("#z1",{scale:.3},{scale:1,duration:.6,ease:"power4.out"},15.75);tl.fromTo("#z1",{opacity:0},{opacity:1,duration:.08},15.75);
disegna("#a1",16.05,.45,"power2.inOut");
// 5. il lupo
disegna(l2,P2[0],P2[1],"sine.inOut");
tl.fromTo("#lupo .tratto",{strokeDashoffset:1002},{strokeDashoffset:0,duration:1,ease:"power2.inOut",stagger:.02},17.85);
tl.fromTo("#lupo-pieno",{clipPath:"inset(100% -5% -5% -5%)"},{clipPath:"inset(0% -5% -5% -5%)",duration:LIV[1],ease:"power2.inOut"},LIV[0]);
tl.fromTo("#onda i",{y:872},{y:0,duration:LIV[1],ease:"power2.inOut"},LIV[0]);tl.fromTo("#onda",{opacity:0},{opacity:1,duration:.15},LIV[0]);tl.to("#onda",{opacity:0,duration:.35},LIV[0]+LIV[1]-.2);
tl.to("#contorni",{opacity:0,duration:.3},19.9);tl.to(["#lupo-pieno","#onda"],{scale:1.03,duration:.6,ease:"sine.inOut",yoyo:true,repeat:1},LIV[0]);
[1,2].forEach((i)=>tl.fromTo(new SplitText("#t5>div:nth-child("+i+")",{type:"chars"}).chars,{yPercent:60,opacity:0,rotation:-4},{yPercent:0,opacity:1,rotation:0,duration:.7,ease:"power4.out",stagger:.025},[19.65,20.1][i-1]));
// 6. FROST: il filo sottolinea quello elegante e diventa la barra di quello sportivo
disegna(l3,P3[0],P3[1],"sine.inOut");
entra("#t6>div:nth-child(1)",21.7,.025);tl.fromTo(ghiaccio,{yPercent:70,opacity:0,rotation:4},{yPercent:0,opacity:1,rotation:0,duration:.7,ease:"power4.out",stagger:.022},22.1);
tl.fromTo("#frost>*",{opacity:0,y:26},{opacity:1,y:0,duration:.6,ease:"power3.out",stagger:.12},21.95);tl.fromTo("#d1",{opacity:0,y:14},{opacity:1,y:0,duration:.4,ease:"power3.out"},22.35);
tl.to("#l3 .via:nth-child(1)",{strokeWidth:11.3,duration:.4,ease:"power2.inOut"},22.45);tl.to("#l3 .via:nth-child(2)",{strokeWidth:11.3,duration:.4,ease:"power2.inOut"},22.45);
tl.fromTo("#rost>*",{clipPath:"inset(-5% -5% 105% -5%)"},{clipPath:"inset(-5% -5% -5% -5%)",duration:.55,ease:"power3.out",stagger:.1},22.65);
tl.fromTo("#barra",{clipPath:"inset(-10% 100% -10% -5%)"},{clipPath:"inset(-10% -5% -10% -5%)",duration:.5,ease:"power2.inOut"},22.5);
tl.fromTo("#d2",{opacity:0,y:14},{opacity:1,y:0,duration:.4,ease:"power3.out"},23);
tl.to(".marchio",{color:"#3d9bd8",duration:.35,yoyo:true,repeat:1,repeatDelay:.15,ease:"sine.inOut"},23.2);
allarga("#buco1",F1,23.95,"#3d9bd8","#05080f");
tl.set("#nero",{opacity:1},24.45).set("#buco1",{opacity:0},24.55).set("#t6",{opacity:0},24.5);
// 7. non è un logo a caso
[[24.45,24.92],[24.92,25.55],[25.55,27]].forEach(([a,b],i)=>{const e="#parole>div:nth-child("+(i+1)+")";tl.set(e,{opacity:1},a);tl.fromTo(e,{scale:1.15},{scale:1,duration:.5,ease:"power4.out"},a);if(i<2)tl.set(e,{opacity:0},b);});
tl.fromTo("#parole",{scale:.97},{scale:1.05,duration:1.8,ease:"none"},24.45);
allarga("#buco2",F2,25.75,"#ffffff","#fbfbfa");tl.set("#nero",{opacity:0},26.25);
tl.set("#ai",{backgroundColor:"rgba(255,255,255,.12)"},24.4).set("#ai",{backgroundColor:"rgba(15,28,51,.62)"},26.23);
// 8. la mia storia, la firma
entra("#t7>div:nth-child(1)",26.27,.02);entra("#t7>div:nth-child(2)",26.7,.03);
disegna(l4,P4[0],P4[1],"sine.inOut");tl.to("#t7",{opacity:0,duration:.35},28.25);
[["#e1",28.05,-160],["#e3",28.17,160],["#e2",28.3,0]].forEach(([e,t,x])=>tl.fromTo(e,{x,y:180,opacity:0,rotation:x/30},{x:0,y:0,opacity:1,rotation:0,duration:.85,ease:"power4.out"},t));
disegna(l5,28.85,.4,"power3.out");
for(const g of ["#l4","#l5"]){tl.to(g+" .via:nth-child(1)",{strokeWidth:10,duration:.5,ease:"power2.inOut"},28.8);tl.to(g+" .via:nth-child(2)",{strokeWidth:4.5,duration:.5,ease:"power2.inOut"},28.8);}
tl.fromTo("#scritta>path:not(.g7)",{opacity:0,y:26},{opacity:1,y:0,duration:.5,ease:"power3.out",stagger:.12},28.45);tl.fromTo("#scritta .g7",{opacity:0},{opacity:1,duration:.35},28.8);
entra("#claim",29.1,.016);
tl.fromTo("#bottone",{y:40,opacity:0},{y:0,opacity:1,duration:.5,ease:"power4.out"},29.5);tl.to("#bottone",{scale:1.05,duration:.3,yoyo:true,repeat:1,ease:"sine.inOut"},30.2);
parti();
window.__timelines=window.__timelines||{};window.__timelines.video=tl;
</script></body></html>`;
await fs.writeFile(path.join(dir, "index.html"), html);
console.log(dir, contorni.length);
