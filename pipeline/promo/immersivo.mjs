// Video «la mia storia, dentro il 3D» 52,2 s + 3 s di apertura: aula, quaderno, G + 7 al neon, le due linee, il lupo monumento, FROST7 nel ghiaccio, riepilogo e firma.
// Uso: node pipeline/promo/immersivo.mjs <cartella> [riusa | intro | fine]  (riusa = tiene il montaggio 3D già fatto; intro = solo l'apertura con la firma: 3,4 s, i primi 0,4 si tagliano così i capi sono già in vista, in comp-intro, da unire davanti; fine = solo la chiusura, in comp-fine; musica con tempi-immersivo-intro.json)
//   <cartella>: f/<scena>/0000.png (immersivo3d.py), voce/ (voce.py), musica.wav (musica.py con tempi-immersivo.json), maglie/ loghi/ fonts/ come per storia.mjs
import { promises as fs } from "node:fs";
import path from "node:path";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { fileURLToPath } from "node:url";

const run = promisify(execFile), W = path.resolve(process.argv[2]), QUI = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.resolve(QUI, "..", ".."), PARTE = ["intro", "fine"].includes(process.argv[3]) && process.argv[3], INTRO = !!PARTE, FINE = { intro: 3.4, fine: 4.8 }[PARTE] ?? 52.2;
const dir = path.join(W, PARTE ? `comp-${PARTE}` : "comp"), A = path.join(dir, "assets"), M = path.join(W, "montati");
await fs.rm(dir, { recursive: true, force: true }); await fs.mkdir(A, { recursive: true }); await fs.mkdir(M, { recursive: true });

// 1. MONTAGGIO 3D: [scena, primo fotogramma, quanti, durata, alone, luminosità]; null = nero (ci pensa la grafica)
const PIANI = [["scuola", 0, 87, 2.9, .30, 1], ["volto", 0, 63, 2.1, .22, 1], [null, 0, 0, 2.6], ["quaderno", 0, 93, 3.1, 0, 1], ["caso", 0, 75, 2.5, .35, 1], ["g7", 0, 237, 7.9, .75, 1], ["linee-ritmo", 0, 126, 4.2, .5, 1.05], ["lupo", 0, 195, 6.5, .42, 1], ["occhi", 0, 108, 3.6, .42, 1], ["frost", 0, 183, 6.1, .45, 1],
  ["g7", 180, 57, 1.8, .7, .5], ["occhi", 46, 62, 1.8, .4, .38], ["frost", 118, 65, 2.3, .4, .42], [null, 0, 0, 4.8]];
// cambio di ritmo dentro una scena, [uscita, sorgente] in fotogrammi: la maglia sportiva entra quando la voce dice «sportiva»
const RITMO = { linee: [[0, 0], [72, 34], [94, 80], [125, 125]] };
for (const [s, k] of Object.entries(RITMO)) {
  const da = path.join(W, "f", s), a = path.join(W, "f", `${s}-ritmo`), fitti = path.join(W, "f", `${s}-fitti`);
  if ((await fs.readdir(da).catch(() => [])).length < 126 || (await fs.readdir(a).catch(() => [])).length >= 126) continue;
  await fs.mkdir(a, { recursive: true }); await fs.mkdir(fitti, { recursive: true });
  await run("ffmpeg", ["-v", "error", "-y", "-framerate", "30", "-i", path.join(da, "%04d.png"), "-vf", "minterpolate=fps=120:mi_mode=mci:mc_mode=aobmc:me_mode=bidir:vsbmc=1:scd=none", "-start_number", "0", path.join(fitti, "%04d.png")]);
  const n = (await fs.readdir(fitti)).length, d = k.slice(1).map((p, i) => (p[1] - k[i][1]) / (p[0] - k[i][0])), m = k.map((_, i) => i === 0 ? d[0] : i === k.length - 1 ? d[i - 1] * .4 : 2 * d[i - 1] * d[i] / (d[i - 1] + d[i]));
  for (let x = 0; x < 126; x++) {
    const i = Math.min(k.length - 2, k.findLastIndex((p) => p[0] <= x)), h = k[i + 1][0] - k[i][0], u = (x - k[i][0]) / h;
    const y = (2 * u ** 3 - 3 * u * u + 1) * k[i][1] + (u ** 3 - 2 * u * u + u) * h * m[i] + (3 * u * u - 2 * u ** 3) * k[i + 1][1] + (u ** 3 - u * u) * h * m[i + 1];
    await fs.copyFile(path.join(fitti, `${String(Math.min(n - 1, Math.round(y * 4))).padStart(4, "0")}.png`), path.join(a, `${String(x).padStart(4, "0")}.png`));
  }
  await fs.rm(fitti, { recursive: true });
}
const pezzi = PIANI.map((_, i) => path.join(M, `${String(i).padStart(2, "0")}.mp4`));
const monta = async ([i, [s, da, n, d, alone, luce]]) => {
  const o = pezzi[i], q = Math.round(d * 30);
  const cod = ["-r", "30", "-frames:v", String(q), "-c:v", "libx264", "-preset", "veryfast", "-crf", "12", "-g", "15", "-pix_fmt", "yuv420p", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", o];
  const ci = s && (await fs.readdir(path.join(W, "f", s)).catch(() => [])).filter((x) => x.endsWith(".png")).length;
  if (!s || ci < da + n) { if (s) console.log("manca", s, ci, "/", da + n); await run("ffmpeg", ["-v", "error", "-y", "-f", "lavfi", "-i", `color=${s ? "0x0b1830" : "black"}:s=1080x1920:r=30`, ...cod]); return; }
  const alza = `setpts=PTS*${(d * 30 / n).toFixed(5)},fps=30:round=near,tpad=stop_mode=clone:stop_duration=1,scale=1080:1920:flags=lanczos,unsharp=5:5:.5:5:5:0,format=gbrp`;
  const f = alone ? `[0:v]${alza},split[a][b];[b]scale=270:480,curves=all='0/0 .52/0 1/1',gblur=sigma=9:steps=3,scale=1080:1920:flags=bicubic,format=gbrp[c];[a][c]blend=all_mode=screen:all_opacity=${alone}` : `[0:v]${alza}`;
  await run("ffmpeg", ["-v", "error", "-y", "-framerate", "30", "-start_number", String(da), "-i", path.join(W, "f", s, "%04d.png"), "-filter_complex", `${f},colorlevels=romax=${luce > 1 ? 1 : luce}:gomax=${luce > 1 ? 1 : luce}:bomax=${luce > 1 ? 1 : luce},vignette=PI/8,noise=alls=3:allf=t,scale=out_color_matrix=bt709:out_range=tv,format=yuv420p`, ...cod]);
};
const coda = [...PIANI.entries()].sort((a, b) => b[1][2] - a[1][2]);
if (!process.argv[3]) await Promise.all([0, 1, 2].map(async () => { while (coda.length) await monta(coda.shift()); }));
if (!INTRO) await fs.writeFile(path.join(M, "lista.txt"), pezzi.map((p) => `file '${p}'`).join("\n"));
if (!INTRO) await run("ffmpeg", ["-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", path.join(M, "lista.txt"), "-c", "copy", "-movflags", "+faststart", path.join(A, "base.mp4")]);

// 2. GRAFICA
const copia = (da, a = path.basename(da)) => fs.copyFile(da, path.join(A, a));
const CAPI = { maglione: ["loghi", 165, 577, 1108, 1378], g7oro: ["maglie", 145, 543, 1147, 1403], polo: ["loghi", 176, 497, 1122, 1497] };
await Promise.all(Object.entries(CAPI).map(([n, [c, x, y, w, h]]) => run("ffmpeg", ["-v", "error", "-y", "-i", path.join(W, c, `${n}.png`), "-vf", `crop=${w}:${h}:${x}:${y}`, path.join(A, `${n}.png`)])));
await copia(path.join(W, "musica.wav"));
for (const f of ["g7-filo.png", "lupo-filo.png"]) await copia(path.join(W, "loghi", f));
for (const p of ["800-normal", "900-normal", "900-italic"]) await copia(path.join(W, "fonts/package/files", `montserrat-latin-${p}.woff2`), `m${p.slice(0, 5)}.woff2`);
for (const f of ["crimson-text-semibold.woff2", "dm-sans-500.woff2"]) await copia(path.join(ROOT, "public/assets/fonts", f));
for (const f of ["gsap.min.js", "SplitText.min.js"]) await copia(path.join(ROOT, "pipeline/node_modules/gsap/dist", f));
const piede = await fs.readFile(path.join(ROOT, "public/assets/img/logo/scritta-elegante-piede.svg"), "utf8");
const SCRITTA = piede.replace(/#FFF"|#F4F0E8"|#CBC5BA"/g, '#0f1c33"').replace("<svg ", '<svg id="scritta" ');

// didascalie: [voce, inizio, altezza, classe, "riga|riga|…"] — ogni riga è un gruppo che sostituisce il precedente, *parola* = ghiaccio, / = a capo
const T = JSON.parse(await fs.readFile(path.join(QUI, "tempi-immersivo.json"), "utf8")).voci;
const DID = [
  ["01-scuola", 330, "", "Ho / *18 anni,*|e vado ancora / *a scuola.*"], ["02-nome", 330, "", "Non vi dico / *il mio nome.*"],
  ["04-volevo", 1440, "blu", "Volevo qualcosa / che mi|*rappresentasse / davvero.*"], ["05-caso", 270, "", "Non un / @logo a caso@ / su una maglia."],
  ["06-g", 330, "", "La *G* è l'iniziale / del mio nome."], ["07-sette", 330, "", "Il *7*, il mio / numero preferito."], ["08-insieme", 330, "", "*Insieme,* sono il segno|che mi rappresenta / *di più.*"],
  ["09-linee", 235, "", "Per questo è in / *tutte e due*|*le linee:*|*elegante,* / e #sportiva.#"],
  ["10-lupo", 330, "", "*Il lupo,* invece, / è solo|della linea / *elegante.*"], ["11-animale", 330, "", "Tante linee eleganti / hanno il loro animale.|Io ho scelto / *lui.*"], ["12-viva", 250, "", "Le dà / *un'identità viva,*|e la distingue / da quella *sportiva.*"],
  ["13-frost", 330, "", "Lì il lupo / non c'è.|C'è la scritta / *FROST.*"], ["14-ghiaccio", 330, "", "È lo stesso / *ghiaccio,*|che continua / da una linea all'altra."]];
const durata = async (n) => +(await run("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", path.join(W, "voce", `${n}.wav`)])).stdout;
const PAUSE = JSON.parse(await fs.readFile(path.join(W, "voce", "pause.json"), "utf8").catch(() => "{}"));
const parole = []; let did = "", kg = 0;
for (const [v, y, cl, testo] of DID) {
  const d = await durata(v) - .12, gr = testo.split("|"), peso = (w) => { const p = w.replace(/[*@#]/g, ""); return p.length + 1.6 + (/[,.:]$/.test(p) ? 3.2 : 0); };
  const tutte = gr.flatMap((g) => g.split(" ").filter((w) => w !== "/")); let k = 0;
  // istante di ogni parola: in proporzione alle lettere, dentro i tratti di voce tra una pausa vera e l'altra
  const tratti = []; { let a = 0, da = 0; for (const [dopo, p, q] of [...(PAUSE[v] ?? []), [tutte.length, d, d]]) { tratti.push([a, dopo, da, p]); a = dopo; da = q; } }
  const quando = tratti.flatMap(([a, b, t0, t1]) => { const g = tutte.slice(a, b), z = g.reduce((s, w) => s + peso(w), 0) - (/[,.:][*@#]?$/.test(g.at(-1)) ? 3.2 : 0); let u = 0; return g.map((w) => { const r = t0 + (t1 - t0) * u / z; u += peso(w); return r; }); });
  const g2 = gr.map((g) => { const id = `d${kg++}`; let forte = false, sbarra = false, oro = false; const w0 = parole.length;
    const h = g.split(" ").map((w) => { if (w === "/") return "<br>"; if (w.startsWith("*")) forte = true; if (w.startsWith("@")) sbarra = true; if (w.startsWith("#")) oro = true; const s = `<span class="w${forte ? " g" : ""}${sbarra ? " s" : ""}${oro ? " o" : ""}" id="w${parole.length}">${w.replace(/[*@#]/g, "")}</span>`; parole.push([+(T[v] + .02 + quando[k++]).toFixed(3), sbarra]); if (/\*[,.:]?$/.test(w) && w.length > 1) forte = false; if (w.endsWith("@")) sbarra = false; if (w.endsWith("#")) oro = false; return s; }).join(" ");
    return { id, y, cl, h, da: parole[w0][0] }; });
  g2.forEach((g, i) => { g.a = i + 1 < g2.length ? g2[i + 1].da - .02 : T[v] + d + .18; did += `<div class="did ${g.cl}" id="${g.id}" style="top:${g.y}px" data-da="${g.da}" data-a="${g.a.toFixed(3)}">${g.h}</div>`; });
}
const TAGLI = PIANI.reduce((r, p) => [...r, +(r.at(-1) + p[3]).toFixed(3)], [0]);
const PETTO = { maglione: ["lupo-filo", 29, 0.649, 0.282, "grayscale(1) brightness(1.12)"], polo: ["g7-filo", 30, 0.657, 0.279, "brightness(.55)"] }, KG = 640 / 520;
const capo = (n, id) => { const p = PETTO[n]; return `<div class="capo" id="${id}"><img src="assets/${n}.png" alt="">${p ? `<img class="petto" src="assets/${p[0]}.png" alt="" style="height:${p[1] * KG}px;left:${p[2] * 100}%;top:${p[3] * 100}%;filter:${p[4]}">` : ""}</div>`; };
// scritte al neon inclinate nello spazio: [id, inizio, fine, righe]
const neon = (id, righe) => `<div class="spazio" id="${id}"><div class="piano">${righe.map(([t, px, c]) => `<div class="riga ${c || ""}" style="font-size:${px}px">${t}</div>`).join("")}<i class="filo a"></i><i class="filo b"></i></div></div>`;
const html = `<!doctype html><html lang="it"><head><meta charset="utf-8"><style>
@font-face{font-family:"M";font-weight:800;src:url("assets/m800-n.woff2")}
@font-face{font-family:"M";font-weight:900;src:url("assets/m900-n.woff2")}
@font-face{font-family:"M";font-weight:900;font-style:italic;src:url("assets/m900-i.woff2")}
@font-face{font-family:"C";src:url("assets/crimson-text-semibold.woff2")}
@font-face{font-family:"D";src:url("assets/dm-sans-500.woff2")}
*{margin:0;padding:0;box-sizing:border-box}
html,body{width:1080px;height:1920px;overflow:hidden;background:#000}
#root{position:relative;width:1080px;height:1920px;overflow:hidden;background:#000;font-family:"M";color:#fff}
#quadro{position:absolute;inset:0;transform-origin:50% 46%}#base{position:absolute;inset:0;width:1080px;height:1920px;object-fit:cover}
.did{position:absolute;left:60px;width:960px;text-align:center;font:900 84px/1.14 "M";letter-spacing:-.02em;opacity:0;text-shadow:0 2px 3px rgba(2,8,20,.55),0 8px 40px rgba(2,8,20,.75)}
.did.blu{color:#0f1c33;text-shadow:0 0 26px rgba(222,228,236,.9)}.blu .g{color:#125a96;text-shadow:none}
.w{display:inline-block;opacity:0;position:relative}.g{color:#a9ddff;text-shadow:0 0 14px rgba(61,155,216,.95),0 0 46px rgba(61,155,216,.75),0 3px 4px rgba(2,8,20,.5)}
.w.o{color:#ffd48a;text-shadow:0 0 14px rgba(230,160,60,.9),0 0 46px rgba(230,150,40,.6),0 3px 4px rgba(20,10,2,.5)}
.w.s:after{content:"";position:absolute;left:-14px;right:-14px;top:52%;height:14px;border-radius:7px;background:#5cb8f2;box-shadow:0 0 24px #3d9bd8;transform:scaleX(var(--k,0));transform-origin:0 50%}
#lampo{position:absolute;inset:0;background:#dff1ff;opacity:0}
.scena{position:absolute;inset:0;opacity:0;overflow:hidden}
#perche{background:radial-gradient(120% 70% at 22% 78%,#0f4677 0,#0a2142 38%,#040a16 78%)}
.spazio{position:absolute;left:540px;top:900px;width:0;height:0;perspective:1500px}.piano{position:absolute;width:1000px;left:-500px;top:-520px;transform-style:preserve-3d}
.riga{white-space:nowrap;font-weight:900;line-height:1.08;letter-spacing:-.03em;color:#f3faff;text-shadow:0 0 12px rgba(140,210,255,.55),0 0 60px rgba(61,155,216,.55),1px 2px 0 #9cc9e8,2px 4px 0 #6da9d3,3px 6px 0 #4486b8,4px 8px 0 #2b6699,5px 10px 0 #1b4b78,6px 12px 0 #12365c,14px 34px 46px rgba(0,0,0,.6)}
.riga.g{color:#8fd2ff}
.filo{position:absolute;left:-900px;width:2800px;background:#3d9bd8;box-shadow:0 0 18px #3d9bd8,0 0 60px rgba(61,155,216,.8)}.filo.a{height:18px;bottom:-60px}.filo.b{height:6px;bottom:-82px;background:#f3faff}
.numero{position:absolute;left:64px;top:250px;font:900 italic 190px/1 "M";color:transparent;-webkit-text-stroke:3px rgba(169,221,255,.55);opacity:0}
#firma{background:#fbfbfa;color:#0f1c33${PARTE ? ";opacity:1" : ""}}
#trio{position:absolute;left:540px;top:290px;width:0;height:640px}#trio>.capo{position:absolute}.capo{filter:drop-shadow(0 18px 20px rgba(8,16,32,.35))}.capo img{height:640px;display:block}.capo .petto{position:absolute;transform:translate(-50%,-50%)}
#scritta{position:absolute;left:70px;top:980px;width:940px;height:204px;overflow:visible}
#claim{position:absolute;font:68px/1.2 "C";width:1080px;left:0;top:1196px;text-align:center;white-space:nowrap}
#claim b{font-weight:400;font-size:98px;line-height:1.05}
#sito{position:absolute;left:0;width:1080px;top:1566px;text-align:center;font:36px/1 "D";letter-spacing:.2em;text-indent:.2em;color:#3f5878}
#onda{position:absolute;left:540px;top:1484px;width:130px;height:130px;margin:-65px 0 0 -65px;border-radius:50%;border:6px solid #3d9bd8;opacity:0}
#bottone{position:absolute;left:250px;top:1424px;width:580px;text-align:center;padding:36px 0;background:#0f1c33;color:#fff;font:44px "D";letter-spacing:.2em;text-indent:.2em}
#ai{position:absolute;bottom:250px;left:64px;font:800 24px "M";color:#fff;background:rgba(15,28,51,.62);padding:8px 16px;border-radius:8px}
</style></head><body>
<div id="root" data-composition-id="video" data-start="0" data-duration="${FINE}" data-width="1080" data-height="1920" data-fps="60">
${INTRO ? "" : `<audio id="mus" src="assets/musica.wav" data-start="0" data-duration="${FINE}" data-track-index="3"></audio>`}
<div id="quadro">${INTRO ? "" : `<video id="base" class="clip" src="assets/base.mp4" muted playsinline data-start="0" data-duration="${FINE}" data-track-index="0"></video>`}</div>
<div id="film" class="clip" data-start="0" data-duration="${FINE}" data-track-index="1" style="position:absolute;inset:0">
<div class="scena" id="perche">${neon("n0", [["VI DICO", 150], ["PERCHÉ", 262, "g"], ["HO CREATO", 150], ["QUESTO", 206], ["BRAND.", 262, "g"]])}</div>
<div class="numero" id="q1">1</div><div class="numero" id="q2">2</div><div class="numero" id="q3">3</div>
<div class="scena" id="r1">${neon("n1", [["IL G7", 330, "g"], ["SONO IO.", 206]])}</div>
<div class="scena" id="r2">${neon("n2", [["IL LUPO È", 186], ["L'ELEGANZA.", 158, "g"]])}</div>
<div class="scena" id="r3">${neon("n3", [["FROST", 300, "g"], ["È IL GHIACCIO", 126], ["CHE LE UNISCE.", 122]])}</div>
${did}
<div class="scena" id="firma"><div id="trio">${capo("maglione", "e1")}${capo("g7oro", "e3")}${capo("polo", "e2")}</div>${SCRITTA}<div id="claim"><b>Premi Avvisami</b><br>se credi in questo progetto.</div><div id="bottone">AVVISAMI</div><div id="onda"></div><div id="sito">SEVENFROST.IT</div></div>
<div id="lampo"></div><div id="ai">Anteprima realizzata con l'AI</div>
</div></div>
<script src="assets/gsap.min.js"></script><script src="assets/SplitText.min.js"></script>
<script>
gsap.registerPlugin(SplitText);gsap.config({force3D:false});const $=(s)=>document.querySelector(s),tl=gsap.timeline({paused:true}),TAGLI=${JSON.stringify(TAGLI)},PAROLE=${JSON.stringify(parole)};
[["#e1",-560],["#e3",10],["#e2",-245]].forEach(([e,x])=>$(e).style.left=x+"px");
if(!${INTRO}){// stacchi: ogni inquadratura entra con una spinta e un lampo di ghiaccio
tl.set("#quadro",{scale:1},0);
TAGLI.slice(1,-1).forEach((t)=>{tl.fromTo("#quadro",{scale:1.09},{scale:1,duration:.55,ease:"power4.out",immediateRender:false},t);tl.fromTo("#lampo",{opacity:.32},{opacity:0,duration:.22,ease:"power2.out",immediateRender:false},t);});
// didascalie parola per parola
document.querySelectorAll(".did").forEach((g)=>{const a=+g.dataset.da,b=+g.dataset.a;tl.set(g,{opacity:1},a-.02).fromTo(g,{scale:1},{scale:1.035,duration:b-a+.12,ease:"none"},a-.02).to(g,{opacity:0,duration:.1},b-.1);});
PAROLE.forEach(([t,s],i)=>{tl.fromTo("#w"+i,{opacity:0,y:34,scale:.82,filter:"blur(9px)"},{opacity:1,y:0,scale:1,filter:"blur(0px)",duration:.34,ease:"power4.out"},t-.05);});
{const s=[...document.querySelectorAll(".w.s")];s.forEach((e,i)=>tl.fromTo(e,{"--k":0},{"--k":1,duration:.2,ease:"power2.inOut"},PAROLE[+s.at(-1).id.slice(1)][0]+.22+i*.09));}
// scritte nello spazio: la telecamera scorre sulle righe e poi si allarga
const spazio=(sc,n,t0,t1,da,mezzo,a,passo)=>{
 if(sc)tl.set(sc,{opacity:1},t0).set(sc,{opacity:0},t1);
 const p=n+" .piano";tl.set(p,da,t0).to(p,{...mezzo,duration:(t1-t0)*.52,ease:"sine.inOut"},t0).to(p,{...a,duration:(t1-t0)*.48,ease:"sine.out"},t0+(t1-t0)*.52);
 document.querySelectorAll(n+" .riga").forEach((r,i)=>{const c=new SplitText(r,{type:"words,chars"}).chars;tl.fromTo(c,{opacity:0,y:90,rotationX:-70},{opacity:1,y:0,rotationX:0,duration:.5,ease:"power4.out",stagger:.018},t0+.04+passo[i]);});
 tl.fromTo([n+" .filo.a",n+" .filo.b"],{scaleX:0,transformOrigin:"0 50%"},{scaleX:1,duration:.8,ease:"power3.inOut",stagger:.05},t0+.15);
};
spazio("#perche","#n0",5,7.6,{x:330,y:330,z:260,rotationX:14,rotationY:-30,rotationZ:5},{x:120,y:60,z:200,rotationX:10,rotationY:-20,rotationZ:3},{x:0,y:-60,z:-400,rotationX:6,rotationY:-12,rotationZ:2},[0,.36,.78,1.12,1.42]);
spazio("#r1","#n1",41.5,43.3,{x:260,y:250,z:220,rotationX:10,rotationY:-28,rotationZ:4},{x:110,y:200,z:60,rotationX:8,rotationY:-18,rotationZ:3},{x:10,y:190,z:-270,rotationX:6,rotationY:-11,rotationZ:2},[0,.6]);
spazio("#r2","#n2",43.3,45.1,{x:-240,y:250,z:220,rotationX:10,rotationY:28,rotationZ:-4},{x:-60,y:210,z:40,rotationX:8,rotationY:18,rotationZ:-3},{x:20,y:200,z:-260,rotationX:6,rotationY:11,rotationZ:-2},[0,.75]);
spazio("#r3","#n3",45.1,47.4,{x:260,y:250,z:220,rotationX:10,rotationY:-28,rotationZ:4},{x:90,y:190,z:20,rotationX:8,rotationY:-17,rotationZ:3},{x:0,y:180,z:-290,rotationX:6,rotationY:-10,rotationZ:2},[0,.45,1.42]);
[["#q1",41.5,43.3],["#q2",43.3,45.1],["#q3",45.1,47.4]].forEach(([e,a,b])=>tl.fromTo(e,{opacity:0,x:-60},{opacity:1,x:0,duration:.4,ease:"power4.out"},a+.05).set(e,{opacity:0},b));
}
// firma
const firma=(t0,capi,scritta,claim,passo,tasto,sito,premi)=>{
if(t0)tl.fromTo("#firma",{opacity:0},{opacity:1,duration:.001},t0);tl.fromTo("#lampo",{opacity:1},{opacity:0,duration:.4,immediateRender:false},t0);
[["#e1",0,-200],["#e3",.1,200],["#e2",.22,0]].forEach(([e,t,x])=>tl.fromTo(e,{x,y:200,opacity:0,rotation:x/30},{x:0,y:0,opacity:1,rotation:0,duration:.9,ease:"power4.out"},capi+t));
tl.fromTo("#trio",{scale:1},{scale:1.03,duration:4.6,ease:"none"},capi+.1);
tl.fromTo("#scritta",{opacity:0,y:30,clipPath:"inset(-20% 100% -20% -5%)"},{opacity:1,y:0,clipPath:"inset(-20% -5% -20% -5%)",duration:.9,ease:"power3.out"},scritta);
{const c=new SplitText("#claim",{type:"words,chars"}).chars;tl.fromTo(c,{opacity:0,y:50},{opacity:1,y:0,duration:.6,ease:"power4.out",stagger:passo},claim);}
tl.fromTo("#bottone",{y:40,opacity:0},{y:0,opacity:1,duration:.45,ease:"power4.out"},tasto);tl.fromTo("#sito",{opacity:0},{opacity:1,duration:.5},sito);
// il dito preme: il pulsante cede, diventa ghiaccio e manda un'onda (l'ultima volta chiude)
premi.forEach((t)=>{tl.to("#bottone",{scale:.92,backgroundColor:"#3d9bd8",duration:.12,ease:"power2.in"},t-.1).to("#bottone",{scale:1.05,duration:.22,ease:"power3.out"},t+.03).to("#bottone",{scale:1,backgroundColor:"#0f1c33",duration:.5,ease:"sine.inOut"},t+.4);tl.fromTo("#onda",{scale:.3,opacity:.9},{scale:4.2,opacity:0,duration:.8,ease:"power2.out",immediateRender:false},t);});};
${PARTE === "intro" ? `firma(0,.08,.3,.46,.02,.42,1.1,[1.3]);
// si entra nel pulsante premuto e da lì nella storia
tl.to("#bottone",{backgroundColor:"#3d9bd8",duration:.25},2.65);tl.set("#firma",{transformOrigin:"540px 1484px"},0).to("#firma",{scale:9,duration:.75,ease:"power4.in"},2.65);tl.to("#ai",{opacity:0,duration:.2},3.1);tl.fromTo("#lampo",{opacity:0},{opacity:1,duration:.3,ease:"power2.in",immediateRender:false},3.1);` : ((t) => `firma(${t},${t + .1},${t + .65},${t + 1.85},.018,${t + 1.9},${t + 2.5},[${t + 3.1}]);`)(PARTE ? 0 : 47.4)}
window.__timelines=window.__timelines||{};window.__timelines.video=tl;
</script></body></html>`;
await fs.writeFile(path.join(dir, "index.html"), html);
console.log(dir, kg, "didascalie", parole.length, "parole");
