// Video corto (37 s) «la mia storia» senza figure: ricami veri in macro, capi veri nel 3D, invito ad Avvisami solo in chiusura.
// Uso: node pipeline/promo/corto.mjs <cartella> [riusa] [commenta]   (riusa = tiene il montaggio 3D già fatto; commenta = chiusura «commenta FROST» al posto di Avvisami, in comp-commenta, con voce-commenta/ e musica-commenta.wav)
//   <cartella>: f/<scena>/0000.png (immersivo3d.py, scene del video corto), voce/ (voce-stretta.py), musica.wav (musica.py con tempi-corto.json), fonts/
import { promises as fs } from "node:fs";
import path from "node:path";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { fileURLToPath } from "node:url";

const run = promisify(execFile), W = path.resolve(process.argv[2]), QUI = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.resolve(QUI, "..", ".."), OPZ = process.argv.slice(3), COMMENTA = OPZ.includes("commenta"), FINALE = COMMENTA ? "-commenta" : "";
const dir = path.join(W, `comp${FINALE}`), A = path.join(dir, "assets"), M = path.join(W, "montati");
await fs.rm(dir, { recursive: true, force: true }); await fs.mkdir(A, { recursive: true }); await fs.mkdir(M, { recursive: true });

// 1. MONTAGGIO 3D: [scena, fotogrammi a 30 al secondo, alone]
const PIANI = [["filo", 102, .22], ["aula", 138, .16], ["tshirt", 65, .30], ["g7b", 156, .70], ["polo", 37, .22], ["due", 102, .40], ["lupo2", 83, .40], ["filolupo", 49, .22], ["oro", 42, .30], ["frost2", 71, .42], ["ghiaccio", 87, .34], ["finale", 174, .30]];
const FINE = PIANI.reduce((s, p) => s + p[1], 0) / 30, pezzi = PIANI.map(([s]) => path.join(M, `${s}.mp4`));
const monta = async ([i, [s, n, alone]]) => {
  const cod = ["-r", "30", "-frames:v", String(n), "-c:v", "libx264", "-preset", "veryfast", "-crf", "11", "-g", "15", "-pix_fmt", "yuv420p", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", pezzi[i]];
  const ci = (await fs.readdir(path.join(W, "f", s)).catch(() => [])).filter((x) => x.endsWith(".png")).length;
  if (ci < n) { console.log("manca", s, ci, "/", n); await run("ffmpeg", ["-v", "error", "-y", "-f", "lavfi", "-i", "color=0x0b1830:s=1080x1920:r=30", ...cod]); return; }
  await run("ffmpeg", ["-v", "error", "-y", "-framerate", "30", "-start_number", "0", "-i", path.join(W, "f", s, "%04d.png"), "-filter_complex",
    `[0:v]scale=1080:1920:flags=lanczos,unsharp=5:5:.6:5:5:0,format=gbrp,split[a][b];[b]scale=270:480,curves=all='0/0 .55/0 1/1',gblur=sigma=10:steps=3,scale=1080:1920:flags=bicubic,format=gbrp[c];[a][c]blend=all_mode=screen:all_opacity=${alone},curves=all='0/0 .25/.235 .75/.765 1/1',noise=alls=3:allf=t,scale=out_color_matrix=bt709:out_range=tv,format=yuv420p`, ...cod]);
};
if (!OPZ.includes("riusa")) { const coda = [...PIANI.entries()]; await Promise.all([0, 1, 2].map(async () => { while (coda.length) await monta(coda.shift()); })); }
await fs.writeFile(path.join(M, "lista.txt"), pezzi.map((p) => `file '${p}'`).join("\n"));
await run("ffmpeg", ["-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", path.join(M, "lista.txt"), "-c", "copy", "-movflags", "+faststart", path.join(A, "base.mp4")]);

// 2. GRAFICA
const copia = (da, a = path.basename(da)) => fs.copyFile(da, path.join(A, a));
await copia(path.join(W, `musica${FINALE}.wav`), "musica.wav");
for (const p of ["800-normal", "900-normal"]) await copia(path.join(W, "fonts/package/files", `montserrat-latin-${p}.woff2`), `m${p.slice(0, 3)}.woff2`);
for (const f of ["crimson-text-semibold.woff2", "dm-sans-500.woff2"]) await copia(path.join(ROOT, "public/assets/fonts", f));
for (const f of ["gsap.min.js", "SplitText.min.js"]) await copia(path.join(ROOT, "pipeline/node_modules/gsap/dist", f));
const SCRITTA = (await fs.readFile(path.join(ROOT, "public/assets/img/logo/scritta-elegante-piede.svg"), "utf8")).replace("<svg ", '<svg id="scritta" ');

// didascalie: [voce, "riga|riga|…"] — ogni riga è [altezza classe] testo; *parola* = ghiaccio, #parola# = oro, / = a capo
const TEMPI = JSON.parse(await fs.readFile(path.join(QUI, `tempi-corto${FINALE}.json`), "utf8")), T = TEMPI.voci;
const DID = [
  ["02-nome", "[250] Non vi dico / *il mio nome.*"], ["03-perche", "[250] Vi dico *perché*|[250] ho creato / *questo brand.*"],
  ["01-scuola", "[170] Ho *18 anni,*|[170] e vado ancora / *a scuola.*"], ["04-volevo", "[215 blu] Volevo qualcosa|[215 blu] che mi *rappresentasse / davvero.*"],
  ["05-caso", "[1130] Non un / @logo a caso@|[1130] su una maglia."],
  ["06-g", "[300] La *G* è l'iniziale / del mio nome."], ["07-sette", "[300] Il *7,* il mio / numero preferito."], ["08-insieme", "[300] *Insieme,* sono / il segno|[1180 blupolo] che mi / rappresenta / *di più.*"],
  ["09-linee", "[235 scuro] Per questo è in / *tutte e due* le linee:|[1190 sinistra] *elegante*|[1190] e #sportiva.#"],
  ["10-lupo", "[215] *Il lupo,* invece, / è solo|[215] della linea / *elegante.*"], ["12-viva", "[190] Le dà / *un'identità viva,*|[1200] e la distingue|[1200] da quella / #sportiva.#"],
  ["13-frost", "[330] Lì il lupo / non c'è.|[330] C'è la scritta / *FROST.*"], ["14-ghiaccio", "[215] È lo stesso / *ghiaccio*|[215] che continua da / una linea *all'altra.*"]];
const durata = async (n) => +(await run("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", path.join(W, "voce", `${n}.wav`)])).stdout;
const PAUSE = JSON.parse(await fs.readFile(path.join(W, "voce", "pause.json"), "utf8")), parole = []; let did = "", kg = 0;
for (const [v, testo] of DID) {
  const d = await durata(v) - .05, gr = testo.split("|").map((g) => { const m = g.match(/^\[(\d+) ?(\w*)\] (.*)$/); return { y: m[1], cl: m[2], t: m[3] }; }), peso = (w) => { const p = w.replace(/[*@#]/g, ""); return p.length + 1.6 + (/[,.:]$/.test(p) ? 1.5 : 0); };
  const tutte = gr.flatMap((g) => g.t.split(" ").filter((w) => w !== "/")), tratti = []; let k = 0;
  { let a = 0, da = 0; for (const [dopo, p, q] of [...(PAUSE[v] ?? []), [tutte.length, d, d]]) { tratti.push([a, dopo, da, p]); a = dopo; da = q; } }
  const quando = tratti.flatMap(([a, b, t0, t1]) => { const g = tutte.slice(a, b), z = g.reduce((s, w) => s + peso(w), 0); let u = 0; return g.map((w) => { const r = t0 + (t1 - t0) * u / z; u += peso(w); return r; }); });
  const g2 = gr.map(({ y, cl, t }) => { const id = `d${kg++}`, w0 = parole.length; let c = "";
    const h = t.split(" ").map((w) => { if (w === "/") return "<br>"; c = w.startsWith("*") ? "g" : w.startsWith("#") ? "o" : w.startsWith("@") ? "s" : c; const s = `<span class="w ${c}" id="w${parole.length}">${w.replace(/[*@#]/g, "")}</span>`; parole.push([+(T[v] + quando[k++]).toFixed(3), c === "s"]); if (/[*@#]$/.test(w) && w.length > 1) c = ""; return s; }).join(" ");
    return { id, y, cl, h, da: parole[w0][0] }; });
  g2.forEach((g, i) => { g.a = i + 1 < g2.length ? g2[i + 1].da - .03 : T[v] + d + .10; did += `<div class="did ${g.cl}" id="${g.id}" style="top:${g.y}px" data-da="${g.da}" data-a="${g.a.toFixed(3)}">${g.h}</div>\n`; });
}
const TAGLI = PIANI.reduce((r, p) => [...r, +(r.at(-1) + p[1] / 30).toFixed(3)], [0]), F0 = TAGLI.at(-2), FORTI = TEMPI.impatti;
// chiusura «commenta»: la parola si scrive nel campo dei commenti, poi l'invio
const CHIUDI = `{const c=new SplitText("#invito",{type:"words,chars"}).chars;tl.fromTo(c,{opacity:0,y:44},{opacity:1,y:0,duration:.45,ease:"power4.out",stagger:.02},P+1.2);}
tl.fromTo("#campo",{y:34,opacity:0},{y:0,opacity:1,duration:.45,ease:"power4.out"},P+.35);tl.fromTo("#sito",{opacity:0},{opacity:1,duration:.5},P+.8);
tl.set("#campo i",{opacity:0},P+1.62);tl.set("#campo span",{opacity:0},0);document.querySelectorAll("#campo span").forEach((e,i)=>tl.set(e,{opacity:1},P+1.62+i*.11));
{const t=P+2.45;tl.to("#invia",{scale:.8,duration:.1,ease:"power2.in"},t-.1).to("#invia",{scale:1.12,duration:.2,ease:"power3.out"},t).to("#invia",{scale:1,duration:.35,ease:"sine.inOut"},t+.2);tl.fromTo("#onda",{scale:.3,opacity:.9},{scale:3.2,opacity:0,duration:.8,ease:"power2.out",immediateRender:false},t);}`;
const html = `<!doctype html><html lang="it"><head><meta charset="utf-8"><style>
@font-face{font-family:"M";font-weight:800;src:url("assets/m800.woff2")}
@font-face{font-family:"M";font-weight:900;src:url("assets/m900.woff2")}
@font-face{font-family:"C";src:url("assets/crimson-text-semibold.woff2")}
@font-face{font-family:"D";src:url("assets/dm-sans-500.woff2")}
*{margin:0;padding:0;box-sizing:border-box}
html,body{width:1080px;height:1920px;overflow:hidden;background:#000}
#root{position:relative;width:1080px;height:1920px;overflow:hidden;background:#000;color:#fff}
#quadro{position:absolute;inset:0;transform-origin:50% 48%}#base{position:absolute;inset:0;width:1080px;height:1920px;object-fit:cover}
.did{position:absolute;left:60px;width:960px;text-align:center;font:800 80px/1.12 "M";letter-spacing:-.025em;opacity:0;text-shadow:0 2px 4px rgba(2,8,20,.45),0 6px 44px rgba(2,8,20,.6)}
.did.blu{color:#0f1c33;text-shadow:0 0 30px rgba(236,240,246,.95),0 0 12px rgba(236,240,246,.8)}.blu .g{color:#125a96}
.did.blupolo{color:#0f1c33;text-shadow:none;left:20px;width:760px}.blupolo .g{color:#125a96}
.did.sinistra{left:0;width:860px}.did.scuro{text-shadow:0 0 14px rgba(2,6,16,.95),0 0 30px rgba(2,6,16,.95),0 0 60px rgba(2,6,16,.9)}
.w{display:inline-block;opacity:0;position:relative}.g{color:#a9ddff}.o{color:#f2cd8a}
.s:after{content:"";position:absolute;left:-14px;right:-14px;top:54%;height:9px;background:#5cb8f2;transform:scaleX(var(--k,0));transform-origin:0 50%}
#bordi{position:absolute;inset:0;background:radial-gradient(75% 62% at 50% 48%,rgba(2,6,16,0) 55%,rgba(2,6,16,.42) 130%)}
#lampo{position:absolute;inset:0;background:#dff1ff;opacity:0}
#sfuma{position:absolute;left:0;right:0;bottom:0;height:1000px;background:linear-gradient(to top,rgba(3,8,20,.88) 30%,rgba(3,8,20,0));opacity:0}
#scritta{position:absolute;left:70px;top:1050px;width:940px;height:204px;overflow:visible}
#claim{position:absolute;font:51px/1.2 "C";width:1080px;left:0;top:1262px;text-align:center;white-space:nowrap}
#bottone{position:absolute;left:250px;top:1372px;width:580px;text-align:center;padding:38px 0;background:#f4f8fc;color:#0f1c33;font:44px/1.2 "D";letter-spacing:.2em;text-indent:.2em}
#onda{position:absolute;left:540px;top:1436px;width:130px;height:130px;margin:-65px 0 0 -65px;border-radius:50%;border:5px solid #a9ddff;opacity:0}
#sito{position:absolute;left:0;width:1080px;top:1540px;text-align:center;font:36px/1 "D";letter-spacing:.2em;text-indent:.2em;color:#cfe2f3}
#invito{position:absolute;left:0;width:1080px;top:1320px;text-align:center;font:90px/1.1 "C";white-space:nowrap}#invito b{font-weight:400;color:#a9ddff}
#campo{position:absolute;left:210px;top:1438px;width:660px;height:104px;border-radius:52px;background:#f4f8fc;color:#0f1c33;font:42px/104px "D";padding-left:46px;text-align:left}
#campo i{position:absolute;left:46px;top:0;font-style:normal;color:#7d8da3}#campo span{display:inline-block;letter-spacing:.08em}
#invia{position:absolute;right:12px;top:12px;width:80px;height:80px;border-radius:50%;background:#3d9bd8}#invia svg{position:absolute;left:20px;top:20px;width:40px;height:40px}
.commenta #onda{left:818px;top:1490px}.commenta #sito{top:1574px}
</style></head><body>
<div id="root" data-composition-id="video" data-start="0" data-duration="${FINE.toFixed(3)}" data-width="1080" data-height="1920" data-fps="60">
<audio id="mus" src="assets/musica.wav" data-start="0" data-duration="${FINE.toFixed(3)}" data-track-index="3"></audio>
<div id="quadro"><video id="base" class="clip" src="assets/base.mp4" muted playsinline data-start="0" data-duration="${FINE.toFixed(3)}" data-track-index="0"></video></div>
<div id="bordi"></div>
<div id="film" class="clip${COMMENTA ? " commenta" : ""}" data-start="0" data-duration="${FINE.toFixed(3)}" data-track-index="1" style="position:absolute;inset:0">
${did}<div id="lampo"></div><div id="sfuma"></div>${SCRITTA}${COMMENTA ? `<div id="claim">Se credi in questo progetto,</div><div id="invito">commenta <b>FROST</b></div><div id="campo"><i>Aggiungi un commento…</i>${[..."FROST"].map((l) => `<span>${l}</span>`).join("")}<div id="invia"><svg viewBox="0 0 40 40" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"><path d="M20 34V7M8 18 20 6l12 12"/></svg></div></div>` : `<div id="claim">Premi Avvisami, se credi in questo progetto.</div><div id="bottone">AVVISAMI</div>`}<div id="onda"></div><div id="sito">SEVENFROST.IT</div>
</div></div>
<script src="assets/gsap.min.js"></script><script src="assets/SplitText.min.js"></script>
<script>
gsap.registerPlugin(SplitText);gsap.config({force3D:false});const tl=gsap.timeline({paused:true}),PAROLE=${JSON.stringify(parole)};
tl.set("#quadro",{scale:1},0);
// stacchi: una spinta breve; il lampo di ghiaccio solo sui colpi forti
${JSON.stringify(TAGLI.slice(1, -1))}.forEach((t)=>tl.fromTo("#quadro",{scale:1.07},{scale:1,duration:.5,ease:"power4.out",immediateRender:false},t));
${JSON.stringify(FORTI)}.forEach((t)=>tl.fromTo("#lampo",{opacity:.34},{opacity:0,duration:.26,ease:"power2.out",immediateRender:false},t));
document.querySelectorAll(".did").forEach((g)=>{const a=+g.dataset.da,b=+g.dataset.a;tl.set(g,{opacity:1},Math.max(0,a-.06)).to(g,{opacity:0,duration:.08},b-.08);});
PAROLE.forEach(([t],i)=>tl.fromTo("#w"+i,{opacity:0,y:26,filter:"blur(7px)"},{opacity:1,y:0,filter:"blur(0px)",duration:.26,ease:"power4.out"},Math.max(0,t-.06)));
{const s=PAROLE.map((p,i)=>[p,i]).filter(([p])=>p[1]);s.forEach(([,i],j)=>tl.fromTo("#w"+i,{"--k":0},{"--k":1,duration:.14,ease:"power2.inOut"},s.at(-1)[0][0]+.16+j*.06));}
// chiusura
const F=${F0},P=${T["19-premi"] ?? T["19-secredi"]};
tl.to("#sfuma",{opacity:1,duration:.7},F);
tl.fromTo("#scritta",{opacity:0,y:24,clipPath:"inset(-20% 100% -20% -5%)"},{opacity:1,y:0,clipPath:"inset(-20% -5% -20% -5%)",duration:.9,ease:"power3.out"},F+.35);
{const c=new SplitText("#claim",{type:"words,chars"}).chars;tl.fromTo(c,{opacity:0,y:30},{opacity:1,y:0,duration:.45,ease:"power4.out",stagger:.022},P-.05);}
${COMMENTA ? CHIUDI : `tl.fromTo("#bottone",{y:34,opacity:0},{y:0,opacity:1,duration:.45,ease:"power4.out"},P);tl.fromTo("#sito",{opacity:0},{opacity:1,duration:.5},P+.5);
[P+1.4].forEach((t)=>{tl.to("#bottone",{scale:.93,backgroundColor:"#3d9bd8",color:"#ffffff",duration:.12,ease:"power2.in"},t-.1).to("#bottone",{scale:1.04,duration:.22,ease:"power3.out"},t+.03).to("#bottone",{scale:1,duration:.4,ease:"sine.inOut"},t+.28);tl.fromTo("#onda",{scale:.3,opacity:.9},{scale:4.2,opacity:0,duration:.8,ease:"power2.out",immediateRender:false},t);});`}
window.__timelines=window.__timelines||{};window.__timelines.video=tl;
</script></body></html>`;
await fs.writeFile(path.join(dir, "index.html"), html);
console.log(dir, FINE.toFixed(2), "s", kg, "didascalie", parole.length, "parole", "tagli", TAGLI.join(" "));
