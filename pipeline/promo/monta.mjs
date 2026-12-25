// Promo 34 s: scene 3D (Blender) + scritte, capi scontornati, telefono con il sito. Render con HyperFrames.
// Uso: node pipeline/promo/monta.mjs <cartella di lavoro>  (con dentro ghiaccio/ lupo/ capi/ home.png capo.png avvisami.png musica.wav fonts/)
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
  // un leggero filtro toglie la grana del render; keyframe fitti per la ricerca fotogramma per fotogramma
  execFileSync("ffmpeg", ["-v", "error", "-y", "-framerate", "30", "-i", path.join(W, s, "%04d.png"), "-vf", "hqdn3d=3:2:4:3,scale=1080:1920:flags=lanczos,unsharp=5:5:0.4,format=yuv420p", "-c:v", "libx264", "-crf", "17", "-g", "1", path.join(A, `${s}.mp4`)]);
}
for (const s of ["oro", "polo", "maglione", "lupotee"]) execFileSync("ffmpeg", ["-v", "error", "-y", "-i", path.join(ROOT, "pipeline/promo/materiale", `${s}.mp4`), "-vf", "scale=1080:1920:flags=lanczos,unsharp=5:5:0.5,format=yuv420p", "-c:v", "libx264", "-crf", "17", "-g", "1", path.join(A, `v-${s}.mp4`)]);
for (const f of await fs.readdir(path.join(W, "capi"))) await copia(path.join(W, "capi", f));
for (const f of ["home.png", "capo.png", "avvisami.png", "musica.wav"]) await copia(path.join(W, f));
for (const p of ["600-normal", "800-italic", "900-italic"]) await copia(path.join(W, "fonts/package/files", `montserrat-latin-${p}.woff2`), `m${p.slice(0, 3)}.woff2`);
for (const f of ["scritta-elegante-lupo.svg", "scritta-elegante-nera.svg", "scritta-sport-oro.svg", "lupo.svg", "g7-elegante.svg"]) await copia(path.join(ROOT, "public/assets/img/logo", f));
for (const f of ["gsap.min.js", "SplitText.min.js"]) await copia(path.join(ROOT, "pipeline/node_modules/gsap/dist", f));

const clip = (id, da, d, classi, dentro, stile = "") => `<div id="${id}" class="clip scena ${classi}" data-start="${da}" data-duration="${d}" data-track-index="1" style="${stile}">${dentro}</div>`;
const titoli = (righe) => `<div class="titoli">${righe.map(([testo, cls]) => `<div class="riga ${cls || ""}">${testo}</div>`).join("")}</div>`;
const capo = (id, da, d, file, nome, linea, colori) => clip(id, da, d, "capo",
  `<div class="raggi"></div><div class="grande">${nome}</div><div class="testata"><span>${linea}</span></div><img class="indumento" src="assets/${file}.png" alt=""><div class="targa">${nome}</div>`, `--a:${colori[0]};--b:${colori[1]}`);

const scene = [
  clip("intro", 0, 4, "tre", titoli([["IL FREDDO"], ["HA UN", "media"], ["SEGNO.", "accento"]])),
  clip("lupo", 4, 3.5, "tre", titoli([["IL LUPO.", "accento"], ["SEVENFROST", "media spazio"]])),
  clip("lampo", 7.5, 1, "chiaro", `<div class="raggi"></div><img class="marchio" src="assets/scritta-elegante-nera.svg" alt="">`),
  clip("f1", 8.5, 3, "film", titoli([["IL G7.", "oro"]])),
  capo("c1", 11.5, 1.5, "g7oro", "G7 ORO", "SEVENFROST", ["#d9ac4a", "#5e3d08"]),
  clip("f2", 13, 2, "film", titoli([["LA POLO.", "accento"]]) + ["NERO", "BLU NOTTE", "BIANCO", "SABBIA"].map((c) => `<div class="colore">${c}</div>`).join("")),
  capo("c2", 15, 1.5, "polo", "POLO", "LINEA ELEGANTE", ["#4f8fcf", "#0d2c57"]),
  clip("f3", 16.5, 2, "film", titoli([["IL MAGLIONE.", "stretto"]])),
  capo("c3", 18.5, 1.5, "maglione", "MAGLIONE", "LINEA ELEGANTE", ["#9fd3ea", "#28607f"]),
  clip("f4", 20, 1.5, "film", titoli([["LA T-SHIRT.", "accento stretto"]])),
  capo("c4", 21.5, 1.5, "tshirt", "T-SHIRT", "LINEA ELEGANTE", ["#c4a377", "#59422a"]),
  capo("s2", 23, 1, "maniche", "MANICHE", "FROST7 · SPORT", ["#e8574a", "#7a1410"]),
  capo("s3", 24, 1, "spalle", "SPALLE", "FROST7 · SPORT", ["#2fbf9b", "#06503f"]),
  clip("tel", 25, 4.5, "buio", `<div class="bagliore"></div>${titoli([["SCEGLI IL TUO."], ["TI AVVISIAMO.", "accento media"]])}
<div id="telefono"><div id="schermo"><img id="v1" src="assets/home.png" alt=""><img id="v2" src="assets/capo.png" alt=""><img id="v3" src="assets/avvisami.png" alt=""><div id="tocco"></div></div></div>`),
  clip("fine", 29.5, 4.5, "chiaro", `<div class="anelli">${[1, 2, 3, 4, 5].map((i) => `<i style="width:${i * 430}px;height:${i * 430}px"></i>`).join("")}</div>
<img id="lupofine" src="assets/lupo.svg" alt=""><img class="marchio" src="assets/scritta-elegante-nera.svg" alt=""><div class="claim">Pochi segni, fatti bene.</div><div class="claim forte">Avvisami quando arriva.</div><div class="bottone">SEVENFROST.IT</div>`),
];

const html = `<!doctype html><html lang="it"><head><meta charset="utf-8"><style>
@font-face{font-family:"M";font-weight:600;src:url("assets/m600.woff2")}
@font-face{font-family:"M";font-weight:800;font-style:italic;src:url("assets/m800.woff2")}
@font-face{font-family:"M";font-weight:900;font-style:italic;src:url("assets/m900.woff2")}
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
.capo{background:radial-gradient(circle at 50% 52%,var(--a),var(--b) 88%)}
.raggi{position:absolute;left:-960px;top:-540px;width:3000px;height:3000px;background:repeating-conic-gradient(rgba(255,255,255,.13) 0 7deg,transparent 7deg 18deg);border-radius:50%}
.grande{position:absolute;top:470px;left:0;white-space:nowrap;font:900 italic 330px/1 "M";color:rgba(255,255,255,.13)}
.testata{position:absolute;top:230px;left:80px}
.testata span{display:inline-block;background:#08112a;padding:18px 30px;font:800 italic 46px "M";letter-spacing:.04em}
.indumento{position:absolute;left:90px;top:400px;width:900px;height:980px;object-fit:contain;filter:drop-shadow(0 50px 50px rgba(0,0,0,.45))}
.targa{position:absolute;top:1400px;left:80px;background:#fff;color:#08112a;padding:14px 38px;font:900 italic 86px "M"}
.chiaro{background:radial-gradient(circle at 50% 46%,#fff 0,#eaf5ff 34%,#8fc2ee 72%,#2f6fb3 100%);color:#08112a}
.chiaro .raggi{opacity:.9}
.marchio{position:absolute;left:140px;top:850px;width:800px}
.buio{background:radial-gradient(circle at 50% 60%,#16305c,#050a16 70%)}
.bagliore{position:absolute;left:190px;top:820px;width:700px;height:700px;border-radius:50%;background:#2a7fd0;filter:blur(160px);opacity:.55}
#telefono{position:absolute;left:250px;top:540px;width:580px;height:1180px;border-radius:86px;background:#0b0d12;padding:22px;box-shadow:0 60px 120px rgba(0,0,0,.6),0 0 0 3px #59616f inset}
#schermo{position:relative;width:536px;height:1136px;border-radius:66px;overflow:hidden;background:#0a0d14}
#schermo img{position:absolute;top:32px;left:0;width:536px}
#tocco{position:absolute;width:96px;height:96px;margin:-48px 0 0 -48px;border-radius:50%;background:rgba(127,208,255,.6);border:5px solid #fff;opacity:0}
.anelli{position:absolute;left:540px;top:900px}
.anelli i{position:absolute;transform:translate(-50%,-50%);border:2px solid rgba(47,111,179,.28);border-radius:50%}
#lupofine{position:absolute;left:415px;top:470px;width:250px;filter:brightness(.25)}
.claim{position:absolute;top:1040px;left:0;width:1080px;text-align:center;font:600 46px "M"}
.claim.forte{top:1120px;font:900 italic 62px "M"}
.bottone{position:absolute;top:1300px;left:280px;width:520px;text-align:center;padding:34px 0;border-radius:70px;background:#0d3f86;color:#fff;font:900 italic 52px "M";box-shadow:0 20px 50px rgba(13,63,134,.45)}
#ai{position:absolute;bottom:250px;left:80px;font:600 28px "M";z-index:5;background:rgba(5,10,22,.62);padding:8px 16px;border-radius:8px}
#flash{position:absolute;inset:0;background:#fff;opacity:0;z-index:6}
</style></head><body>
<div id="root" data-composition-id="video" data-start="0" data-duration="34" data-width="1080" data-height="1920">
<video id="vg" src="assets/ghiaccio.mp4" muted playsinline data-start="0" data-duration="4" data-track-index="0"></video>
<video id="vl" src="assets/lupo.mp4" muted playsinline data-start="4" data-duration="3.5" data-track-index="0"></video>
${[["oro", 8.5, 3], ["polo", 13, 2], ["maglione", 16.5, 2], ["lupotee", 20, 1.5]].map(([n, s, d]) => `<video id="v-${n}" src="assets/v-${n}.mp4" muted playsinline data-start="${s}" data-duration="${d}" data-track-index="0"></video>`).join("\n")}
<audio id="mus" src="assets/musica.wav" data-start="0" data-duration="34" data-track-index="3"></audio>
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
[4,7.5,8.5,13,16.5,20,25,29.5].forEach(lampo);
tl.fromTo("#lampo .marchio",{scale:.7,opacity:0},{scale:1,opacity:1,duration:.45,ease:"back.out(2)"},7.55);
tl.fromTo("#lampo .raggi",{rotation:0},{rotation:14,duration:1,ease:"none"},7.5);
entra("#f1 .riga",10,.06);entra("#f2 .riga",13.05,.02);entra("#f3 .riga",16.7,.03);entra("#f4 .riga",20.1,.02);
gsap.utils.toArray("#f2 .colore").forEach((e,i)=>{tl.set(e,{opacity:1},13+i*.5);tl.fromTo(e,{x:70},{x:0,duration:.2,ease:"power3.out"},13+i*.5);if(i<3)tl.set(e,{opacity:0},13.5+i*.5);});
for(const [id,t,d] of [["c1",11.5,1.5],["c2",15,1.5],["c3",18.5,1.5],["c4",21.5,1.5],["s2",23,1],["s3",24,1]]){
  const q="#"+id+" ",corto=d<=1.5;
  tl.fromTo(q+".indumento",{y:520,rotation:-14,scale:.7},{y:0,rotation:0,scale:1,duration:corto?.32:.55,ease:"back.out(1.4)"},t);
  tl.to(q+".indumento",{scale:1.08,rotation:2.5,duration:d-(corto?.32:.55),ease:"none"},t+(corto?.32:.55));
  tl.fromTo(q+".raggi",{rotation:0},{rotation:22,duration:d,ease:"none"},t);
  tl.fromTo(q+".grande",{x:600},{x:-520,duration:d,ease:"none"},t);
  tl.fromTo(q+".targa",{x:-700,skewX:-12},{x:0,skewX:0,duration:.35,ease:"power4.out"},t+.12);
  tl.fromTo(q+".testata",{y:-60,opacity:0},{y:0,opacity:1,duration:.3},t+.05);
}
entra("#tel .riga:nth-child(1)",25.15);entra("#tel .riga:nth-child(2)",26.3);
tl.fromTo("#telefono",{y:900,rotation:12},{y:0,rotation:-3,duration:.7,ease:"power3.out"},25.0);
tl.to("#telefono",{rotation:2,y:-24,duration:3.7,ease:"sine.inOut"},25.7);
tl.set(["#v2","#v3"],{opacity:0},25.0);tl.set("#ai",{y:130},25.0);tl.set("#ai",{y:0},29.5);
const tocco=(x,y,t)=>tl.fromTo("#tocco",{left:x,top:y,scale:1.5,opacity:0},{scale:.75,opacity:1,duration:.22,immediateRender:false},t).to("#tocco",{scale:1.7,opacity:0,duration:.25},t+.24);
tocco(268,720,25.9);tl.to("#v2",{opacity:1,duration:.22},26.3);
tocco(230,832,27.0);tl.to("#v3",{opacity:1,duration:.22},27.4);
tocco(122,998,28.3);
tl.fromTo("#fine .anelli i",{scale:.3,opacity:0},{scale:1,opacity:1,duration:1.6,stagger:.12,ease:"power2.out"},29.5);
tl.fromTo("#lupofine",{scale:0,rotation:-25},{scale:1,rotation:0,duration:.6,ease:"back.out(1.8)"},29.7);
tl.fromTo("#fine .marchio",{y:70,opacity:0},{y:0,opacity:1,duration:.5,ease:"power3.out"},30.1);
entra("#fine .claim:not(.forte)",30.8,.02);entra("#fine .claim.forte",31.5,.02);
tl.fromTo("#fine .bottone",{scale:0},{scale:1,duration:.45,ease:"back.out(2)"},32.3);
tl.to("#fine .bottone",{scale:1.07,duration:.25,yoyo:true,repeat:3,ease:"sine.inOut"},32.8);
window.__timelines=window.__timelines||{};window.__timelines.video=tl;
</script></body></html>`;
await fs.writeFile(path.join(dir, "index.html"), html);
console.log(dir);
