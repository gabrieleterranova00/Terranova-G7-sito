// Promo 29 s con voce: scene ingrandite a 1080p, maglie scontornate su raggi ridisegnati, telefono, schermata finale del sito. Render con HyperFrames.
// Uso: node pipeline/promo/monta.mjs <cartella di lavoro>  (con dentro scene/<nome>/*.png da ingrandisci.py, maglie/*.png da maglie.py, pulita.png home.png capo.png avvisami.png musica.wav fonts/)
import { promises as fs } from "node:fs";
import path from "node:path";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { fileURLToPath } from "node:url";

const esegui = promisify(execFile);
const W = path.resolve(process.argv[2]);
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
const dir = path.join(W, "comp"), A = path.join(dir, "assets");
await fs.rm(dir, { recursive: true, force: true });
await fs.mkdir(A, { recursive: true });
const copia = (da, a = path.basename(da)) => fs.copyFile(da, path.join(A, a));
// scena: [inizio, durata, fotogrammi al secondo d'origine]; i fotogrammi mancanti si calcolano dal movimento
const VIDEO = { ghiaccio: [0, 2.5], lupo: [2.5, 2], g7: [4.5, 2.25], nera: [8.5, 0.75], blu: [9.25, 0.5], bianca: [9.75, 0.75], sabbia: [10.5, 0.75] };
await Promise.all(Object.entries(VIDEO).map(async ([n, [, d]]) => {
  const c = path.join(W, "scene", n), q = (await fs.readdir(c)).length, r = (q - 1) / (d + 0.05);
  const ritmo = r > 28 ? "fps=30" : "minterpolate=fps=30:mi_mode=mci:mc_mode=aobmc:me_mode=bidir:vsbmc=1:scd=none";
  await esegui("ffmpeg", ["-v", "error", "-y", "-framerate", r.toFixed(4), "-pattern_type", "glob", "-i", path.join(c, "*.png"), "-vf", `${ritmo},tpad=stop_mode=clone:stop_duration=1,scale=out_color_matrix=bt709,format=yuv420p`, "-t", String(d), "-colorspace", "bt709", "-c:v", "libx264", "-crf", "14", "-g", "1", path.join(A, `${n}.mp4`)]);
}));
for (const f of await fs.readdir(path.join(W, "maglie"))) await copia(path.join(W, "maglie", f));
for (const f of ["crimson-text-semibold.woff2", "dm-sans-500.woff2"]) await copia(path.join(ROOT, "public/assets/fonts", f));
for (const f of ["home.png", "capo.png", "avvisami.png", "pulita.png", "musica.wav"]) await copia(path.join(W, f));
for (const p of ["600-normal", "800-normal", "800-italic", "900-italic"]) await copia(path.join(W, "fonts/package/files", `montserrat-latin-${p}.woff2`), `m${p.slice(0, 5)}.woff2`);
for (const f of ["gsap.min.js", "SplitText.min.js"]) await copia(path.join(ROOT, "pipeline/node_modules/gsap/dist", f));

const clip = (id, da, d, classi, dentro, stile = "", pista = 1) => `<div id="${id}" class="clip scena ${classi}" data-start="${da}" data-duration="${d}" data-track-index="${pista}" style="${stile}">${dentro}</div>`;
const titoli = (righe) => `<div class="titoli">${righe.map(([testo, cls]) => `<div class="riga ${cls || ""}">${testo}</div>`).join("")}</div>`;
const fiocchi = (n, seme) => Array.from({ length: n }, (_, i) => { const r = (k) => { const x = Math.sin(seme * 91.7 + i * 12.9898 + k * 78.233) * 43758.5453; return x - Math.floor(x); }; const d = 3 + r(1) * 7; return `<i class="fiocco" style="left:${(r(2) * 1080).toFixed(0)}px;top:${(r(3) * 1700 - 80).toFixed(0)}px;width:${d.toFixed(1)}px;height:${d.toFixed(1)}px;opacity:${(0.25 + r(4) * 0.55).toFixed(2)}"></i>`; }).join("");
// le schede si accavallano di 0,25 s: la nuova sfuma sopra la vecchia
let giro = 0;
const capo = (id, da, d, righe, [scuro, chiaro, bordo], parola) => clip(id, da, d + (id === "g7oro" || id === "spalle" ? 0 : 0.25), "capo",
  `<div class="raggi" style="background:repeating-conic-gradient(from 4deg,${scuro} 0 7.4deg,${chiaro} 7.7deg 14.7deg,${scuro} 15deg)"></div><div class="velo" style="background:radial-gradient(circle at 50% 43%,rgba(255,255,255,.10),transparent 30%,${bordo} 92%)"></div><div class="parola">${parola}</div><img class="indumento" src="assets/${id}.png" alt=""><div class="testo">${righe.map(([x, c]) => `<div class="riga ${c}">${x}</div>`).join("")}</div>`, "", 1 + (giro++ % 2) * 4);

const scene = [
  clip("lupo", 2.5, 2, "", `<div class="centro"><div class="riga">IL LUPO.</div><div class="riga">SEVENFROST</div></div>`),
  capo("g7oro", 6.5, 2, [["SEVENFROST G7", "blu m"], ["NERO E ORO", "blu p"]], ["#7d5212", "#a87b34", "rgba(58,30,0,.72)"], "SEVENFROST"),
  clip("f2", 8.5, 2.5, "film", `<div class="testo basso"><div class="riga bianca g">LA POLO.</div></div>` + ["NERO", "BLU NOTTE", "BIANCO", "SABBIA"].map((c) => `<div class="colore">${c}</div>`).join("")),
  capo("polo", 11, 1.5, [["LINEA", "bianca"], ["ELEGANTE", "bianca"], ["POLO", "blu p"]], ["#4d545a", "#767e85", "rgba(28,33,38,.6)"], "SEVENFROST"),
  capo("maglione", 12.5, 2, [["LINEA", "bianca"], ["ELEGANTE", "bianca"], ["MAGLIONE", "blu"]], ["#161c21", "#465059", "rgba(4,7,10,.72)"], "SEVENFROST"),
  capo("tshirt", 14.5, 2, [["LA T-SHIRT.", "blu g"]], ["#1b1b1c", "#4a4a4c", "rgba(4,4,5,.7)"], "SEVENFROST"),
  capo("maniche", 16.5, 1.5, [["FROST7", "blu"], ["SPORT", "bianca p"], ["MANICHE", "blu p"]], ["#141519", "#474a52", "rgba(4,5,8,.7)"], "FROST7"),
  capo("spalle", 18, 1.5, [["FROST7", "blu"], ["SPORT", "bianca p"], ["SPALLE", "blu p"]], ["#141a20", "#3f4952", "rgba(3,6,10,.7)"], "FROST7"),
  clip("tel", 19.5, 4.5, "buio", `<div class="bagliore"></div>${titoli([["SCEGLI IL TUO."], ["TI AVVISIAMO.", "accento media"]])}
<div id="telefono"><div id="schermo"><img id="v1" src="assets/home.png" alt=""><img id="v2" src="assets/capo.png" alt=""><img id="v3" src="assets/avvisami.png" alt=""><div id="tocco"></div></div></div>`),
  clip("fine", 24, 5, "nuda", `<img id="pulita" src="assets/pulita.png" alt=""><div class="neve">${fiocchi(34, 3)}</div><div class="claim">Pochi segni, fatti bene.</div><div class="claim forte">Avvisami quando arriva.</div><div class="bottone">SEVENFROST.IT</div>`),
];

const html = `<!doctype html><html lang="it"><head><meta charset="utf-8"><style>
@font-face{font-family:"M";font-weight:600;src:url("assets/m600-n.woff2")}
@font-face{font-family:"M";font-weight:800;font-style:italic;src:url("assets/m800-i.woff2")}
@font-face{font-family:"M";font-weight:800;src:url("assets/m800-n.woff2")}
@font-face{font-family:"M";font-weight:900;font-style:italic;src:url("assets/m900-i.woff2")}
@font-face{font-family:"C";src:url("assets/crimson-text-semibold.woff2")}
@font-face{font-family:"D";src:url("assets/dm-sans-500.woff2")}
*{margin:0;padding:0;box-sizing:border-box}
html,body{width:1080px;height:1920px;overflow:hidden;background:#050a16}
#root{position:relative;width:1080px;height:1920px;overflow:hidden;font-family:"M";color:#fff}
video{position:absolute;inset:0;width:1080px;height:1920px;object-fit:cover}
.scena{position:absolute;inset:0;overflow:hidden;z-index:2}
.titoli{position:absolute;top:200px;left:80px;width:900px;font:900 italic 118px/1.04 "M";text-shadow:0 8px 36px rgba(0,8,30,.75);z-index:3}
.riga{white-space:nowrap}
.media{font-size:78px}
.accento{color:#7fd0ff;font-size:150px}
.accento.media{font-size:78px}
.spazio{letter-spacing:.12em;font-size:56px}
.film{background:linear-gradient(180deg,transparent 60%,rgba(3,8,20,.5) 90%)}
.film .titoli{top:1330px}
.oro{color:#f2c766;font-size:170px}
.stretto{font-size:110px}
#tel .riga:first-child{font-size:106px}
.colore{position:absolute;top:1478px;left:68px;color:#82c8f7;font:800 italic 80px "M";opacity:0;text-shadow:0 6px 24px rgba(0,8,30,.8)}
.capo{background:#0a0a0c;perspective:1800px}
.raggi{position:absolute;left:-960px;top:-675px;width:3000px;height:3000px;transform-origin:50% 50%}
.velo{position:absolute;inset:0}
.parola{position:absolute;top:470px;left:0;font:900 italic 300px/1 "M";white-space:nowrap;color:rgba(255,255,255,.085)}
.indumento{position:absolute;left:0;top:0;width:1080px;height:1920px;transform-origin:50% 45%;filter:drop-shadow(0 26px 34px rgba(0,0,0,.5))}
.testo{position:absolute;left:64px;top:1206px;font:900 italic 112px/1.06 "M";text-shadow:0 6px 26px rgba(0,0,0,.62)}
.testo.basso{top:1318px}
.blu{color:#82c8f7}.bianca{color:#fff}.g{font-size:142px}.m{font-size:104px}.p{font-size:72px;font-weight:800;line-height:1.2}
.centro{position:absolute;top:1190px;left:0;width:1080px;text-align:center;font:800 112px/1.34 "M";color:#82c8f7;text-shadow:0 6px 30px rgba(6,18,40,.55)}
.neve{position:absolute;inset:0}
.fiocco{position:absolute;border-radius:50%;background:#fff}
.nuda{background:transparent}
#pulita{position:absolute;inset:0;width:1080px;height:1920px}
.buio{background:radial-gradient(circle at 50% 60%,#16305c,#050a16 70%)}
.bagliore{position:absolute;left:190px;top:820px;width:700px;height:700px;border-radius:50%;background:#2a7fd0;filter:blur(160px);opacity:.55}
#telefono{position:absolute;left:250px;top:540px;width:580px;height:1180px;border-radius:86px;background:#0b0d12;padding:22px;box-shadow:0 60px 120px rgba(0,0,0,.6),0 0 0 3px #59616f inset}
#schermo{position:relative;width:536px;height:1136px;border-radius:66px;overflow:hidden;background:#0a0d14}
#schermo img{position:absolute;top:32px;left:0;width:536px}
#tocco{position:absolute;width:96px;height:96px;margin:-48px 0 0 -48px;border-radius:50%;background:rgba(127,208,255,.6);border:5px solid #fff;opacity:0}
.claim{position:absolute;top:1105px;left:0;width:1080px;text-align:center;font:58px "C";color:#d8dce4}
.claim.forte{top:1190px;font-size:88px;color:#fff}
.bottone{position:absolute;top:1372px;left:250px;width:580px;text-align:center;padding:38px 0;background:#f3efe6;color:#0a0d14;font:42px "D";letter-spacing:.2em;text-indent:.2em}
#ai{position:absolute;bottom:250px;left:80px;font:600 28px "M";z-index:5;background:rgba(5,10,22,.62);padding:8px 16px;border-radius:8px}
#flash{position:absolute;inset:0;background:#fff;opacity:0;z-index:6}
</style></head><body>
<div id="root" data-composition-id="video" data-start="0" data-duration="29" data-width="1080" data-height="1920">
${Object.entries(VIDEO).map(([n, [s, d]]) => `<video id="v-${n}" src="assets/${n}.mp4" muted playsinline data-start="${s}" data-duration="${d}" data-track-index="0"></video>`).join("\n")}
<audio id="mus" src="assets/musica.wav" data-start="0" data-duration="29" data-track-index="3"></audio>
${scene.join("\n")}
<div id="ai">Anteprima realizzata con l'AI</div><div id="flash"></div>
</div>
<script src="assets/gsap.min.js"></script><script src="assets/SplitText.min.js"></script>
<script>
gsap.registerPlugin(SplitText);
const tl=gsap.timeline({paused:true});
const entra=(sel,t,passo=.03)=>{const p=new SplitText(sel,{type:"words,chars"});tl.fromTo(p.chars,{yPercent:90,opacity:0,rotation:7},{yPercent:0,opacity:1,rotation:0,duration:.45,ease:"back.out(1.6)",stagger:passo},t);};
const lampo=(t)=>tl.fromTo("#flash",{opacity:0},{opacity:.85,duration:.09,immediateRender:false},t-.09).to("#flash",{opacity:0,duration:.3},t);
[2.5,4.5,8.5,11,19.5].forEach(lampo);
entra("#lupo .riga:nth-child(1)",2.75,.04);entra("#lupo .riga:nth-child(2)",3.05,.03);
tl.fromTo("#lupo .centro",{scale:1.25},{scale:1,duration:2,ease:"power2.out"},2.5);
entra("#f2 .riga",8.5,.02);
[8.5,9.25,9.75,10.5].forEach((t,i)=>{const e=document.querySelectorAll("#f2 .colore")[i];tl.set(e,{opacity:1},t);tl.fromTo(e,{x:80},{x:0,duration:.2,ease:"power3.out"},t);if(i<3)tl.set(e,{opacity:0},[9.25,9.75,10.5][i]);});
for(const [id,t,d] of [["g7oro",6.5,2],["polo",11,1.5],["maglione",12.5,2],["tshirt",14.5,2],["maniche",16.5,1.5],["spalle",18,1.5]]){
  const q="#"+id+" ";
  tl.fromTo("#"+id,{opacity:0},{opacity:1,duration:.22,ease:"none"},t);
  tl.fromTo(q+".raggi",{rotation:-7},{rotation:9,duration:d+.25,ease:"none"},t);
  tl.fromTo(q+".parola",{x:id==="maniche"||id==="spalle"?40:-120},{x:id==="maniche"||id==="spalle"?-160:-520,duration:d+.25,ease:"none"},t);
  tl.fromTo(q+".indumento",{scale:1.3,y:60,rotationY:-24},{scale:1,y:0,rotationY:0,duration:.6,ease:"power4.out"},t);
  tl.to(q+".indumento",{scale:1.045,rotationY:5,duration:d-.35,ease:"sine.inOut"},t+.6);
  entra(q+".testo .riga",t+.18,.018);
}
entra("#tel .riga:nth-child(1)",19.65);entra("#tel .riga:nth-child(2)",20.8);
tl.fromTo("#telefono",{y:900,rotation:12},{y:0,rotation:-3,duration:.7,ease:"power3.out"},19.5);
tl.to("#telefono",{rotation:2,y:-24,duration:3.7,ease:"sine.inOut"},20.2);
tl.set(["#v2","#v3"],{opacity:0},19.5);tl.set("#ai",{y:130},19.5);tl.set("#ai",{y:0},24.0);
const tocco=(x,y,t)=>tl.fromTo("#tocco",{left:x,top:y,scale:1.5,opacity:0},{scale:.75,opacity:1,duration:.22,immediateRender:false},t).to("#tocco",{scale:1.7,opacity:0,duration:.25},t+.24);
tocco(268,720,20.4);tl.to("#v2",{opacity:1,duration:.22},20.8);
tocco(230,832,21.5);tl.to("#v3",{opacity:1,duration:.22},21.9);
tocco(122,998,22.8);
tl.fromTo("#fine",{opacity:0},{opacity:1,duration:.5},24.0);
tl.fromTo("#pulita",{scale:1.09,transformOrigin:"50% 32%"},{scale:1,duration:2.2,ease:"power3.out"},24.0);
tl.fromTo("#fine .fiocco",{y:-60},{y:(i)=>240+(i%6)*50,x:(i)=>(i%2?1:-1)*(20+i%5*9),duration:5,ease:"none"},24.0);
entra("#fine .claim:not(.forte)",26.05,.018);entra("#fine .claim.forte",26.8,.02);
tl.fromTo("#fine .bottone",{y:40,opacity:0},{y:0,opacity:1,duration:.5,ease:"power3.out"},27.4);
tl.to("#fine .bottone",{scale:1.05,duration:.3,yoyo:true,repeat:1,ease:"sine.inOut"},28.0);
window.__timelines=window.__timelines||{};window.__timelines.video=tl;
</script></body></html>`;
await fs.writeFile(path.join(dir, "index.html"), html);
console.log(dir);
