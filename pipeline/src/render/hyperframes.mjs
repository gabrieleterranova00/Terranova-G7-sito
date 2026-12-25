// Storyboard → composizione HyperFrames (HTML + GSAP) → MP4. Alternativa a render.mjs.
import { promises as fs } from "node:fs";
import { existsSync, readdirSync } from "node:fs";
import path from "node:path";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { PIPE, ROOT } from "../lib.mjs";

const run = promisify(execFile);
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

function browser() {
  if (process.env.HYPERFRAMES_BROWSER_PATH) return process.env.HYPERFRAMES_BROWSER_PATH;
  const base = "/opt/pw-browsers";
  const dir = existsSync(base) && readdirSync(base).find((d) => d.startsWith("chromium_headless_shell-"));
  return dir ? path.join(base, dir, "chrome-headless-shell-linux64", "chrome-headless-shell") : undefined;
}

export async function componi(script, cfg, dir) {
  const k = cfg.brandKit;
  const assets = path.join(dir, "assets");
  await fs.rm(dir, { recursive: true, force: true });
  await fs.mkdir(assets, { recursive: true });
  const copia = async (da, nome = path.basename(da)) => { await fs.copyFile(da, path.join(assets, nome)); return `assets/${nome}`; };
  const logo = await copia(path.join(ROOT, k.logo));
  const fT = await copia(path.join(ROOT, k.fontTitoli));
  const fB = await copia(path.join(ROOT, k.fontTesto));
  await copia(path.join(PIPE, "node_modules/gsap/dist/gsap.min.js"));
  await copia(path.join(PIPE, "node_modules/gsap/dist/SplitText.min.js"));
  let da = 0;
  const scene = [];
  for (const [i, s] of script.scene.entries()) {
    const img = await copia(path.join(ROOT, "public", s.img));
    scene.push({ ...s, i, da: +da.toFixed(3), img });
    da += s.durata;
  }
  const durata = +da.toFixed(3);
  const html = `<!doctype html><html lang="it"><head><meta charset="utf-8"><style>
@font-face{font-family:"Titoli";src:url("${fT}")}
@font-face{font-family:"Testo";src:url("${fB}")}
*{margin:0;padding:0;box-sizing:border-box}
html,body{width:1080px;height:1920px;overflow:hidden;background:${k.sfondo}}
#root{position:relative;width:1080px;height:1920px;overflow:hidden;background:radial-gradient(circle at 50% 46%,#1a2334 0%,${k.sfondo} 62%);color:${k.testo};font-family:"Testo"}
.abs{position:absolute}
#logo{top:128px;left:300px;width:480px}
#ai{top:1612px;left:0;width:1080px;text-align:center;font-size:30px;color:#aeb2bb}
.scena{position:absolute;inset:0}
.titolo{position:absolute;top:238px;left:90px;width:900px;height:220px;display:flex;align-items:flex-end;justify-content:center;text-align:center;font:96px/1.04 "Titoli"}
.hook .titolo{font-size:108px}
.cornice{position:absolute;top:510px;left:80px;width:920px;height:920px;border-radius:28px;overflow:hidden;box-shadow:0 40px 90px rgba(0,0,0,.55)}
.cornice img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.velo{position:absolute;inset:0;overflow:hidden}
.prima{transform:scale(1.09)}
.luce{position:absolute;top:-10%;left:0;width:260px;height:120%;background:linear-gradient(90deg,transparent,rgba(255,255,255,.34),transparent)}
.sotto{position:absolute;top:1470px;left:90px;width:900px;text-align:center;font-size:40px;letter-spacing:.14em;text-transform:uppercase}
.filo{position:absolute;top:484px;left:240px;width:600px;height:3px;background:${k.accento}}
.cta .sotto{top:1456px;left:240px;width:600px;padding:20px 0 24px;border:2px solid ${k.accento};border-radius:60px;font:58px "Titoli";letter-spacing:.04em;text-transform:none;color:${k.testo}}
</style></head><body>
<div id="root" data-composition-id="video" data-start="0" data-duration="${durata}" data-width="1080" data-height="1920">
<img id="logo" class="abs" src="${logo}" alt="">
${scene.map((s) => `<div id="s${s.i}" class="clip scena ${s.tipo}" data-start="${s.da}" data-duration="${s.durata}" data-track-index="1">
<div id="t${s.i}" class="titolo"><span>${esc(s.titolo)}</span></div><div id="f${s.i}" class="filo"></div>
<div class="cornice">${s.i ? `<img class="prima" src="${scene[s.i - 1].img}" alt="">` : ""}<div id="c${s.i}" class="velo"><img id="p${s.i}" src="${s.img}" alt=""><div id="l${s.i}" class="luce" data-layout-allow-overflow></div></div></div>
<div id="u${s.i}" class="sotto">${esc(s.sotto)}</div></div>`).join("\n")}
<div id="ai" class="abs">${esc(cfg.etichettaAI)}</div>
</div>
<script src="assets/gsap.min.js"></script><script src="assets/SplitText.min.js"></script>
<script>
gsap.registerPlugin(SplitText);
const S=${JSON.stringify(scene.map(({ i, da, durata, tipo, zoom }) => ({ i, da, durata, tipo, zoom })))};
const tl=gsap.timeline({paused:true});
for(const s of S){
  const i=s.i,t=s.da,primo=i===0;
  const parti=new SplitText("#t"+i+" span",{type:"words,chars"});
  tl.fromTo(parti.chars,{yPercent:70,opacity:0},{yPercent:0,opacity:1,duration:.42,ease:"power3.out",stagger:.018},t+(primo?0:.04));
  tl.fromTo("#f"+i,{scaleX:0},{scaleX:1,duration:.5,ease:"power2.out"},t);
  if(!primo) tl.fromTo("#c"+i,{clipPath:"inset(0% 0% 0% 100%)"},{clipPath:"inset(0% 0% 0% 0%)",duration:.45,ease:"power3.inOut"},t);
  tl.fromTo("#p"+i,{scale:s.zoom||1.02},{scale:(s.zoom||1.02)+.07,duration:s.durata,ease:"none"},t);
  tl.fromTo("#l"+i,{x:-320,skewX:-14},{x:1100,skewX:-14,duration:.9,ease:"power1.inOut"},t+.35);
  tl.fromTo("#u"+i,{y:34,opacity:0},{y:0,opacity:1,duration:.4,ease:"power2.out"},t+.16);
  if(s.tipo==="cta") tl.to("#u"+i,{scale:1.06,duration:.35,ease:"sine.inOut",yoyo:true,repeat:3},t+.9);
}
window.__timelines=window.__timelines||{};
window.__timelines["video"]=tl;
</script></body></html>`;
  await fs.writeFile(path.join(dir, "index.html"), html);
}

export async function render(script, cfg, out) {
  const dir = path.join(path.dirname(out), "..", "compositions", path.basename(out, ".mp4"));
  await componi(script, cfg, dir);
  await fs.mkdir(path.dirname(out), { recursive: true });
  const env = { ...process.env, HYPERFRAMES_NO_TELEMETRY: "1", DO_NOT_TRACK: "1" };
  const b = browser();
  if (b) env.HYPERFRAMES_BROWSER_PATH = b;
  const bin = path.join(PIPE, "node_modules/hyperframes/bin/hyperframes.mjs");
  await run("node", [bin, "render", dir, "--output", path.resolve(out), "--fps", String(cfg.video.fps), "--quality", "high"], { env, maxBuffer: 64 * 1024 * 1024 });
  return out;
}
