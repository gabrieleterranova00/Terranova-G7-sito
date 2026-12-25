// Promo 38,5 s con voce: scene 3D (Blender), schermata iniziale del sito, clip, capi nello studio di ghiaccio, telefono. Render con HyperFrames.
// Uso: node pipeline/promo/monta.mjs <cartella di lavoro>  (con dentro ghiaccio/ lupo/ schermata/ sf/ capi/ pulita.png home.png capo.png avvisami.png musica.wav fonts/)
import { promises as fs } from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const W = path.resolve(process.argv[2]);
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
const dir = path.join(W, "comp"), A = path.join(dir, "assets");
await fs.rm(dir, { recursive: true, force: true });
await fs.mkdir(A, { recursive: true });
const copia = (da, a = path.basename(da)) => fs.copyFile(da, path.join(A, a));
for (const s of ["ghiaccio", "lupo"]) {
  // fotogrammi già puliti da pulisci3d.py; keyframe fitti per la ricerca fotogramma per fotogramma
  execFileSync("ffmpeg", ["-v", "error", "-y", "-framerate", "30", "-i", path.join(W, s, "%04d.png"), "-vf", "scale=1080:1920:flags=lanczos,unsharp=5:5:0.4,format=yuv420p", "-c:v", "libx264", "-crf", "17", "-g", "1", path.join(A, `${s}.mp4`)]);
}
execFileSync("ffmpeg", ["-v", "error", "-y", "-framerate", "30", "-i", path.join(W, "schermata", "%04d.jpg"), "-vf", "scale=1080:1920:flags=lanczos:out_color_matrix=bt709,format=yuv420p", "-colorspace", "bt709", "-c:v", "libx264", "-crf", "15", "-g", "1", path.join(A, "schermata.mp4")]);
for (const f of await fs.readdir(path.join(W, "sf"))) await copia(path.join(W, "sf", f), `sf-${f}`);
for (const f of ["crimson-text-semibold.woff2", "dm-sans-500.woff2"]) await copia(path.join(ROOT, "public/assets/fonts", f));
for (const s of ["oro", "polo", "maglione", "lupotee"]) execFileSync("ffmpeg", ["-v", "error", "-y", "-i", path.join(ROOT, "pipeline/promo/materiale", `${s}.mp4`), "-vf", "scale=1080:1920:flags=lanczos,unsharp=5:5:0.5,format=yuv420p", "-c:v", "libx264", "-crf", "17", "-g", "1", path.join(A, `v-${s}.mp4`)]);
for (const f of await fs.readdir(path.join(W, "capi"))) await copia(path.join(W, "capi", f));
for (const f of ["home.png", "capo.png", "avvisami.png", "pulita.png", "musica.wav"]) await copia(path.join(W, f));
for (const p of ["600-normal", "800-italic", "900-italic"]) await copia(path.join(W, "fonts/package/files", `montserrat-latin-${p}.woff2`), `m${p.slice(0, 3)}.woff2`);
for (const f of ["gsap.min.js", "SplitText.min.js"]) await copia(path.join(ROOT, "pipeline/node_modules/gsap/dist", f));

const clip = (id, da, d, classi, dentro, stile = "") => `<div id="${id}" class="clip scena ${classi}" data-start="${da}" data-duration="${d}" data-track-index="1" style="${stile}">${dentro}</div>`;
const titoli = (righe) => `<div class="titoli">${righe.map(([testo, cls]) => `<div class="riga ${cls || ""}">${testo}</div>`).join("")}</div>`;
const fiocchi = (n, seme) => Array.from({ length: n }, (_, i) => { const r = (k) => { const x = Math.sin(seme * 91.7 + i * 12.9898 + k * 78.233) * 43758.5453; return x - Math.floor(x); }; const d = 3 + r(1) * 7; return `<i class="fiocco" style="left:${(r(2) * 1080).toFixed(0)}px;top:${(r(3) * 1700 - 80).toFixed(0)}px;width:${d.toFixed(1)}px;height:${d.toFixed(1)}px;opacity:${(0.25 + r(4) * 0.55).toFixed(2)}"></i>`; }).join("");
const capo = (id, da, d, file, nome, linea, studio, luce) => clip(id, da, d, "capo",
  `<img class="fondo" src="assets/sf-${studio}.png" alt=""><img class="riflesso" src="assets/${file}.png" alt=""><div class="neve">${fiocchi(26, da)}</div><div class="quinta"><img class="indumento" src="assets/${file}.png" alt=""></div><div class="sotto"></div><div class="linea">${linea}</div><div class="nome">${nome}</div><div class="doppia"></div>`, `--l:${luce}`);

const scene = [
  clip("intro", 0, 4, "tre", titoli([["IL FREDDO"], ["HA UN", "media"], ["SEGNO.", "accento"]])),
  clip("lupo", 4, 3.5, "tre", titoli([["IL LUPO.", "accento"], ["SEVENFROST", "media spazio"]])),
  clip("sito", 7.5, 5, "nuda", ""),
  clip("f1", 12.5, 3, "film", titoli([["IL G7.", "oro"]])),
  capo("c1", 15.5, 1.5, "g7oro", "G7 ORO", "SEVENFROST", "oro", "255,196,110"),
  clip("f2", 17, 2, "film", titoli([["LA POLO.", "accento"]]) + ["NERO", "BLU NOTTE", "BIANCO", "SABBIA"].map((c) => `<div class="colore">${c}</div>`).join("")),
  capo("c2", 19, 1.5, "polo", "POLO G7", "LINEA ELEGANTE", "ghiaccio", "150,205,255"),
  clip("f3", 20.5, 2, "film", titoli([["IL MAGLIONE.", "stretto"]])),
  capo("c3", 22.5, 1.5, "maglione", "MAGLIONE LUPO", "LINEA ELEGANTE", "notte", "130,180,255"),
  clip("f4", 24, 1.5, "film", titoli([["LA T-SHIRT.", "accento stretto"]])),
  capo("c4", 25.5, 1.5, "tshirt", "T-SHIRT LUPO", "LINEA ELEGANTE", "neve", "205,226,255"),
  capo("s2", 27, 1, "maniche", "MANICHE", "FROST7 · SPORT", "sport2", "215,232,255"),
  capo("s3", 28, 1, "spalle", "SPALLE", "FROST7 · SPORT", "sport1", "150,215,255"),
  clip("tel", 29, 4.5, "buio", `<div class="bagliore"></div>${titoli([["SCEGLI IL TUO."], ["TI AVVISIAMO.", "accento media"]])}
<div id="telefono"><div id="schermo"><img id="v1" src="assets/home.png" alt=""><img id="v2" src="assets/capo.png" alt=""><img id="v3" src="assets/avvisami.png" alt=""><div id="tocco"></div></div></div>`),
  clip("fine", 33.5, 5, "nuda", `<img id="pulita" src="assets/pulita.png" alt=""><div class="neve">${fiocchi(34, 3)}</div><div class="claim">Pochi segni, fatti bene.</div><div class="claim forte">Avvisami quando arriva.</div><div class="bottone">SEVENFROST.IT</div>`),
];

const html = `<!doctype html><html lang="it"><head><meta charset="utf-8"><style>
@font-face{font-family:"M";font-weight:600;src:url("assets/m600.woff2")}
@font-face{font-family:"M";font-weight:800;font-style:italic;src:url("assets/m800.woff2")}
@font-face{font-family:"M";font-weight:900;font-style:italic;src:url("assets/m900.woff2")}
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
.film{background:linear-gradient(180deg,transparent 55%,rgba(3,8,20,.82) 82%)}
.film .titoli{top:1330px}
.oro{color:#f2c766;font-size:170px}
.stretto{font-size:110px}
#tel .riga:first-child{font-size:106px}
.colore{position:absolute;top:1500px;left:84px;font:800 italic 70px "M";opacity:0;text-shadow:0 6px 24px rgba(0,8,30,.8)}
.capo{background:#050a16;perspective:1600px}
.fondo{position:absolute;inset:0;width:1080px;height:1920px;object-fit:cover;transform-origin:50% 46%}
.quinta{position:absolute;left:0;top:450px;width:1080px;height:850px;perspective:1600px}
.indumento{position:absolute;left:130px;top:0;width:820px;height:850px;object-fit:contain;object-position:50% 100%;filter:drop-shadow(0 0 3px rgba(var(--l),.55)) drop-shadow(0 0 46px rgba(var(--l),.38))}
.riflesso{position:absolute;left:130px;top:1330px;width:820px;height:850px;object-fit:contain;object-position:50% 100%;transform:scaleY(-1);opacity:.26;filter:blur(7px);-webkit-mask-image:linear-gradient(0deg,#000 0,transparent 46%);mask-image:linear-gradient(0deg,#000 0,transparent 46%)}
.neve{position:absolute;inset:0}
.fiocco{position:absolute;border-radius:50%;background:#fff}
.sotto{position:absolute;left:0;top:1250px;width:1080px;height:670px;background:linear-gradient(180deg,transparent,rgba(3,8,20,.78) 38%)}
.linea{position:absolute;top:1392px;left:84px;font:800 italic 40px "M";letter-spacing:.14em;color:rgb(var(--l))}
.nome{position:absolute;top:1444px;left:80px;font:900 italic 100px/1.1 "M";white-space:nowrap}
.doppia{position:absolute;top:1572px;left:84px;width:620px;height:11px;border-top:4px solid rgb(var(--l));border-bottom:2px solid rgb(var(--l));transform-origin:0 50%}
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
<div id="root" data-composition-id="video" data-start="0" data-duration="38.5" data-width="1080" data-height="1920">
<video id="vg" src="assets/ghiaccio.mp4" muted playsinline data-start="0" data-duration="4" data-track-index="0"></video>
<video id="vl" src="assets/lupo.mp4" muted playsinline data-start="4" data-duration="3.5" data-track-index="0"></video>
<video id="vs" src="assets/schermata.mp4" muted playsinline data-start="7.5" data-duration="5" data-track-index="0"></video>
${[["oro", 12.5, 3], ["polo", 17, 2], ["maglione", 20.5, 2], ["lupotee", 24, 1.5]].map(([n, s, d]) => `<video id="v-${n}" src="assets/v-${n}.mp4" muted playsinline data-start="${s}" data-duration="${d}" data-track-index="0"></video>`).join("\n")}
<audio id="mus" src="assets/musica.wav" data-start="0" data-duration="38.5" data-track-index="3"></audio>
${scene.join("\n")}
<div id="ai">Anteprima realizzata con l'AI</div><div id="flash"></div>
</div>
<script src="assets/gsap.min.js"></script><script src="assets/SplitText.min.js"></script>
<script>
gsap.registerPlugin(SplitText);
const tl=gsap.timeline({paused:true});
const entra=(sel,t,passo=.03)=>{const p=new SplitText(sel,{type:"words,chars"});tl.fromTo(p.chars,{yPercent:90,opacity:0,rotation:7},{yPercent:0,opacity:1,rotation:0,duration:.45,ease:"back.out(1.6)",stagger:passo},t);};
const lampo=(t)=>tl.fromTo("#flash",{opacity:0},{opacity:.85,duration:.09,immediateRender:false},t-.09).to("#flash",{opacity:0,duration:.3},t);
entra("#intro .riga:nth-child(1)",.3);entra("#intro .riga:nth-child(2)",1.1);entra("#intro .riga:nth-child(3)",1.8,.06);
tl.to("#intro .titoli",{y:-30,scale:1.04,transformOrigin:"0 50%",duration:1.7,ease:"none"},2.3);
entra("#lupo .riga:nth-child(1)",4.9,.05);entra("#lupo .riga:nth-child(2)",5.7);
[4,17,20.5,24,29].forEach(lampo);
tl.fromTo("#vs",{opacity:0},{opacity:1,duration:.3},7.5);
entra("#f1 .riga",13.95,.06);entra("#f2 .riga",17.05,.02);entra("#f3 .riga",20.7,.03);entra("#f4 .riga",24.1,.02);
gsap.utils.toArray("#f2 .colore").forEach((e,i)=>{tl.set(e,{opacity:1},17+i*.5);tl.fromTo(e,{x:70},{x:0,duration:.2,ease:"power3.out"},17+i*.5);if(i<3)tl.set(e,{opacity:0},17.5+i*.5);});
for(const [id,t,d] of [["c1",15.5,1.5],["c2",19,1.5],["c3",22.5,1.5],["c4",25.5,1.5],["s2",27,1],["s3",28,1]]){
  const q="#"+id+" ",e=d>1?.55:.4;
  tl.fromTo(q+".fondo",{scale:1.16},{scale:1.03,duration:d,ease:"power1.out"},t);
  tl.fromTo(q+".indumento",{y:130,scale:.9,rotationY:-38},{y:0,scale:1,rotationY:0,duration:e,ease:"power3.out"},t);
  tl.to(q+".indumento",{y:-14,scale:1.035,rotationY:7,duration:d-e,ease:"sine.inOut"},t+e);
  tl.fromTo(q+".riflesso",{opacity:0},{opacity:.26,duration:e},t+.1);
  tl.fromTo(q+".fiocco",{y:-40},{y:(i)=>70+(i%5)*34,x:(i)=>(i%2?1:-1)*(12+i%4*7),duration:d,ease:"none"},t);
  tl.fromTo(q+".linea",{x:-60,opacity:0},{x:0,opacity:1,duration:.3,ease:"power3.out"},t+.1);
  tl.fromTo(q+".nome",{x:-90,opacity:0},{x:0,opacity:1,duration:.35,ease:"power4.out"},t+.16);
  tl.fromTo(q+".doppia",{scaleX:0},{scaleX:1,duration:.5,ease:"power3.out"},t+.22);
}
entra("#tel .riga:nth-child(1)",29.15);entra("#tel .riga:nth-child(2)",30.3);
tl.fromTo("#telefono",{y:900,rotation:12},{y:0,rotation:-3,duration:.7,ease:"power3.out"},29.0);
tl.to("#telefono",{rotation:2,y:-24,duration:3.7,ease:"sine.inOut"},29.7);
tl.set(["#v2","#v3"],{opacity:0},29.0);tl.set("#ai",{y:130},29.0);tl.set("#ai",{y:0},33.5);
const tocco=(x,y,t)=>tl.fromTo("#tocco",{left:x,top:y,scale:1.5,opacity:0},{scale:.75,opacity:1,duration:.22,immediateRender:false},t).to("#tocco",{scale:1.7,opacity:0,duration:.25},t+.24);
tocco(268,720,29.9);tl.to("#v2",{opacity:1,duration:.22},30.3);
tocco(230,832,31.0);tl.to("#v3",{opacity:1,duration:.22},31.4);
tocco(122,998,32.3);
tl.fromTo("#fine",{opacity:0},{opacity:1,duration:.5},33.5);
tl.fromTo("#pulita",{scale:1.09,transformOrigin:"50% 32%"},{scale:1,duration:2.2,ease:"power3.out"},33.5);
tl.fromTo("#fine .fiocco",{y:-60},{y:(i)=>240+(i%6)*50,x:(i)=>(i%2?1:-1)*(20+i%5*9),duration:5,ease:"none"},33.5);
entra("#fine .claim:not(.forte)",35.55,.018);entra("#fine .claim.forte",36.3,.02);
tl.fromTo("#fine .bottone",{y:40,opacity:0},{y:0,opacity:1,duration:.5,ease:"power3.out"},36.9);
tl.to("#fine .bottone",{scale:1.05,duration:.3,yoyo:true,repeat:1,ease:"sine.inOut"},37.5);
window.__timelines=window.__timelines||{};window.__timelines.video=tl;
</script></body></html>`;
await fs.writeFile(path.join(dir, "index.html"), html);
console.log(dir);
