// Storyboard → MP4 1080x1920: ogni fotogramma è disegnato in Chromium e passato a FFmpeg.
import { promises as fs } from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";
import { createRequire } from "node:module";
import { ROOT } from "../lib.mjs";

const TIPI = { ".webp": "image/webp", ".svg": "image/svg+xml", ".woff2": "font/woff2" };
const dataURL = async (rel) => `data:${TIPI[path.extname(rel)]};base64,${(await fs.readFile(path.join(ROOT, rel))).toString("base64")}`;

async function pagina(script, cfg) {
  const k = cfg.brandKit;
  const scene = [];
  let t = 0;
  for (const s of script.scene) {
    scene.push({ ...s, da: t, src: await dataURL(path.join("public", s.img)) });
    t += s.durata;
  }
  const dati = JSON.stringify({ scene, ai: cfg.etichettaAI }).replace(/</g, "\\u003c");
  return `<!doctype html><meta charset="utf-8"><style>
@font-face{font-family:T;src:url(${await dataURL(k.fontTitoli)})}
@font-face{font-family:B;src:url(${await dataURL(k.fontTesto)})}
*{margin:0;box-sizing:border-box}body{width:1080px;height:1920px;overflow:hidden;background:${k.sfondo};color:${k.testo};font-family:B}
#logo{position:absolute;top:120px;left:290px;width:500px}
#titolo{position:absolute;top:235px;left:80px;width:920px;height:230px;display:flex;align-items:flex-end;justify-content:center;text-align:center;font:92px/1.05 T}
#cornice{position:absolute;top:510px;left:60px;width:960px;height:960px;overflow:hidden}
#foto{width:100%;height:100%;object-fit:cover;transform-origin:50% 45%}
#sotto{position:absolute;top:1505px;left:80px;width:920px;text-align:center;font-size:42px;letter-spacing:.1em;text-transform:uppercase}
#linee{position:absolute;top:485px;left:60px;height:10px;border-top:2px solid ${k.accento};border-bottom:2px solid ${k.accento}}
#ai{position:absolute;top:1600px;width:1080px;text-align:center;font-size:24px;opacity:.6}
.cta #sotto{font:64px T;text-transform:none;letter-spacing:.04em;color:${k.accento}}
</style><img id="logo" src="${await dataURL(k.logo)}"><div id="titolo"><span></span></div><div id="linee"></div>
<div id="cornice"><img id="foto"></div><div id="sotto"></div><div id="ai"></div>
<script>
const D=${dati}, $=(i)=>document.getElementById(i), ease=(x)=>1-Math.pow(1-Math.min(1,Math.max(0,x)),3);
$("ai").textContent=D.ai;
window.seek=async(t)=>{
  const s=[...D.scene].reverse().find((x)=>t>=x.da), u=t-s.da;
  document.body.className=s.tipo;
  const f=$("foto"); if(f.getAttribute("src")!==s.src){f.src=s.src; await f.decode();}
  const primo=s.da===0;
  f.style.opacity=primo?1:0.25+0.75*ease(u/0.3);
  f.style.transform="scale("+((s.zoom||1.02)+0.05*(u/s.durata))+")";
  const e=primo?1:ease(u/0.4);
  for(const [el,txt] of [[$("titolo").firstChild,s.titolo],[$("sotto"),s.sotto]]){el.textContent=txt;el.style.opacity=e;el.style.display="block";el.style.transform="translateY("+(1-e)*28+"px)";}
  $("linee").style.width=(960*ease(u/0.7))+"px";
};
</script>`;
}

export async function render(script, cfg, out) {
  const { chromium } = createRequire(import.meta.url)("playwright");
  const { width, height, fps } = cfg.video;
  await fs.mkdir(path.dirname(out), { recursive: true });
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({ viewport: { width, height } });
    await page.setContent(await pagina(script, cfg), { waitUntil: "load" });
    await page.evaluate(() => document.fonts.ready);
    const ff = spawn("ffmpeg", ["-v", "error", "-y", "-f", "image2pipe", "-framerate", String(fps), "-i", "-",
      "-f", "lavfi", "-i", "anullsrc=r=44100:cl=stereo", "-shortest",
      "-c:v", "libx264", "-preset", "medium", "-crf", "18", "-vf", "scale=out_color_matrix=bt709,format=yuv420p",
      "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709",
      "-c:a", "aac", "-b:a", "128k", "-movflags", "+faststart", out], { stdio: ["pipe", "ignore", "pipe"] });
    let err = "";
    ff.stderr.on("data", (d) => (err += d));
    const fine = new Promise((ok, ko) => ff.on("close", (c) => (c === 0 ? ok() : ko(new Error(err || `ffmpeg ${c}`)))));
    const frames = Math.round(script.durata * fps);
    for (let i = 0; i < frames; i++) {
      await page.evaluate((t) => window.seek(t), i / fps);
      const img = await page.screenshot({ type: "jpeg", quality: 93 });
      if (!ff.stdin.write(img)) await new Promise((r) => ff.stdin.once("drain", r));
    }
    ff.stdin.end();
    await fine;
  } finally {
    await browser.close();
  }
  return out;
}
