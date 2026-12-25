// Video «linea» 25,5 s: un'unica grande scena su fondo chiaro; la telecamera segue la doppia linea del marchio da un capo al lupo, al telefono, alla scritta.
// Uso: node pipeline/promo/linea.mjs <cartella>  (con dentro maglie/ di maglie.py, loghi/ di loghi.py, home.png capo.png avvisami.png musica.wav fonts/)
import { promises as fs } from "node:fs";
import path from "node:path";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { fileURLToPath } from "node:url";

const W = path.resolve(process.argv[2]), ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
const dir = path.join(W, "comp"), A = path.join(dir, "assets");
await fs.rm(dir, { recursive: true, force: true });
await fs.mkdir(A, { recursive: true });
const copia = (da, a = path.basename(da)) => fs.copyFile(da, path.join(A, a));
// maglie ritagliate a filo: riquadro nel foglio 1440x2560 (x, y, larghezza, altezza)
const CAPI = { polo: [176, 497, 1122, 1497], tshirt: [130, 524, 1193, 1522], maglione: [165, 577, 1108, 1378], spalle: [129, 572, 1183, 1479] };
await Promise.all(Object.entries(CAPI).map(([n, [x, y, w, h]]) => promisify(execFile)("ffmpeg", ["-v", "error", "-y", "-i", path.join(W, n === "spalle" ? "maglie" : "loghi", `${n}.png`), "-vf", `crop=${w}:${h}:${x}:${y}`, path.join(A, `${n}.png`)])));
for (const f of ["home.png", "capo.png", "avvisami.png", "musica.wav"]) await copia(path.join(W, f));
for (const f of ["g7-filo.png", "g7-filo-blu.png", "lupo-filo.png", "ricamo-g7.png", "ricamo-lupo.png", "stoffa-blu.png"]) await copia(path.join(W, "loghi", f));
for (const p of ["600-normal", "800-normal", "900-normal", "900-italic"]) await copia(path.join(W, "fonts/package/files", `montserrat-latin-${p}.woff2`), `m${p.slice(0, 5)}.woff2`);
for (const f of ["crimson-text-semibold.woff2", "dm-sans-500.woff2"]) await copia(path.join(ROOT, "public/assets/fonts", f));
for (const f of ["gsap.min.js", "SplitText.min.js"]) await copia(path.join(ROOT, "pipeline/node_modules/gsap/dist", f));

const logo = (f) => fs.readFile(path.join(ROOT, "public/assets/img/logo", f), "utf8");
// lupo: ogni contorno diventa un tratto a sé, così si disegna; poi si riempie col ricamo vero
const lupo = await logo("lupo.svg");
const forme = [...lupo.matchAll(/<path d="([^"]+)"/g)].map(([, d]) => d);
if (forme.length !== 9) throw new Error(`lupo: attese 9 forme, trovate ${forme.length}`);
const contorni = forme.flatMap((d) => d.split(/(?=M)/).map((x) => x.trim()).filter(Boolean));
const LUPO = `<svg id="lupo" viewBox="0 0 484 574" preserveAspectRatio="none"><g id="contorni" fill="none" stroke="#b9d3e2" stroke-width="2.4" stroke-linejoin="round">${contorni.map((d) => `<path class="tratto" pathLength="1000" d="${d}"/>`).join("")}</g></svg><img id="lupo-pieno" src="assets/lupo-filo.png" alt="">`;
// scritta: lettere e G7 del marchio, in inchiostro scuro; la doppia linea la porta la linea che viaggia
const SCRITTA = (await logo("scritta-elegante-piede.svg")).replace(/<g fill="url\(#b\)">.*?<\/g>/, "").replace(/#FFF"|#F4F0E8"|#CBC5BA"/g, '#0f1c33"').replace("<svg ", '<svg id="scritta" ').replace(/<g fill="#0f1c33" mask/, '<g class="g7" fill="#0f1c33" mask').replace(/<path fill="none" stroke="#0f1c33"/, '<path class="g7" fill="none" stroke="#0f1c33"');

// logo [file, altezza, x, y] sul petto, come frazione della maglia
const PETTO = { polo: ["g7-filo-blu", 30, 0.657, 0.279], tshirt: ["g7-filo", 30, 0.642, 0.265], maglione: ["lupo-filo", 29, 0.649, 0.282] };
const capo = (id) => { const [f, h, x, y] = PETTO[id]; return `<div class="capo" id="m-${id}"><img src="assets/${id}.png" alt=""><img class="petto" src="assets/${f}.png" alt="" style="height:${h}px;left:${x * 100}%;top:${y * 100}%"></div>`; };
const carta = (id, y, lato, nome, linea, fascia, scuro) => `<div class="carta ${lato}" id="k-${id}" style="top:${y - 220}px"><div class="fascia" style="background:${fascia}"></div><div class="nome" style="color:${scuro}">${nome}</div><div class="linea">${linea}</div>${capo(id)}</div>`;
const html = `<!doctype html><html lang="it"><head><meta charset="utf-8"><style>
@font-face{font-family:"M";font-weight:600;src:url("assets/m600-n.woff2")}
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
.titolo{white-space:nowrap;font:900 128px/1.08 "M";letter-spacing:-.02em}
.ghiaccio{color:#3d9bd8}
#micro{font:800 30px/1 "M";letter-spacing:0;color:#3d9bd8;white-space:nowrap}
.carta{left:-420px;width:840px;height:440px;border-radius:40px;background:#fff;box-shadow:0 2px 6px rgba(15,28,51,.10),0 30px 70px rgba(15,28,51,.14)}
.fascia{position:absolute;left:0;top:0;right:0;height:290px;border-radius:40px 40px 0 0}
.carta .nome{position:absolute;top:92px;font:900 italic 59px/1.36 "M";letter-spacing:-.02em;white-space:nowrap}
.carta .linea{position:absolute;top:338px;font:800 33px/1.2 "M";white-space:nowrap}
.sx .nome,.sx .linea{left:464px}.dx .nome,.dx .linea{left:56px}
.capo img{height:520px;display:block}.capo .petto{position:absolute;transform:translate(-50%,-50%)}
.carta .capo{position:absolute;bottom:26px;height:520px;filter:drop-shadow(0 16px 18px rgba(8,16,32,.35))}
.sx .capo{left:28px}.dx .capo{right:28px}
.lente{width:176px;height:176px;margin:-88px 0 0 -88px;border-radius:50%;border:3.4px solid #3d9bd8;box-shadow:0 10px 26px rgba(4,9,18,.5);background-repeat:no-repeat;opacity:0}
#stoffa{left:-1095px;top:3978px;width:2190px;height:2190px;background:url(assets/stoffa-blu.png) 0 0/100% 100%}
.piu{font:600 92px/1 "M";width:80px;text-align:center}
svg{overflow:visible}
.tratto,.via{stroke-dasharray:1000 1100}
.via{fill:none;stroke-linejoin:round}
.anello{fill:none;stroke:#3d9bd8;stroke-width:3.4;stroke-linecap:round;stroke-dasharray:1000 1100}
#lupo,#lupo-pieno{left:-366.8px;top:4613px;width:731px;height:872.4px}
#lupo-pieno{filter:drop-shadow(0 7px 7px rgba(3,8,18,.55))}
.serif{font:124px/1.1 "C";letter-spacing:.02em;white-space:nowrap;width:1200px;left:-600px;text-align:center}
.serif div div{background:linear-gradient(180deg,#fff 25%,#8fc6e8 100%);-webkit-background-clip:text;background-clip:text;color:transparent}
#sport{left:-500px;top:8010px;width:1000px;filter:drop-shadow(0 40px 46px rgba(8,16,32,.30))}
#telefono{left:-290px;top:10080px;width:580px;height:1180px;border-radius:86px;background:#0b0d12;padding:22px;box-shadow:0 60px 110px rgba(15,28,51,.35),0 0 0 3px #59616f inset}
#schermo{position:relative;width:536px;height:1136px;border-radius:66px;overflow:hidden;background:#0a0d14}
#schermo img{position:absolute;top:32px;left:0;width:536px}
#tocco{position:absolute;left:0;top:0;width:96px;height:96px;margin:-48px 0 0 -48px;border-radius:50%;background:rgba(61,155,216,.55);border:5px solid #fff;opacity:0}
#scritta{left:-470px;top:12700px;width:940px;height:204px}
#claim{font:86px/1 "C";width:1080px;left:-540px;top:13010px;text-align:center;white-space:nowrap}
#bottone{left:-290px;top:13160px;width:580px;text-align:center;padding:38px 0;background:#0f1c33;color:#fff;font:42px "D";letter-spacing:.2em;text-indent:.2em}
#nero{position:absolute;inset:0;background:#05080f;opacity:0}
#nero div{position:absolute;top:870px;left:0;width:1080px;text-align:center;color:#fff;font:800 118px/1.2 "M";letter-spacing:-.01em;opacity:0}
#ai{position:absolute;bottom:250px;left:64px;font:600 26px "M";color:#fff;background:rgba(15,28,51,.62);padding:8px 16px;border-radius:8px}
</style></head><body>
<div id="root" data-composition-id="video" data-start="0" data-duration="25.5" data-width="1080" data-height="1920" data-fps="60">
<audio id="mus" src="assets/musica.wav" data-start="0" data-duration="25.5" data-track-index="3"></audio>
<svg width="0" height="0" style="position:absolute"><filter id="sfoca" x="0" y="0" width="1" height="1"><feGaussianBlur id="gauss" stdDeviation="0 0" edgeMode="duplicate"/></filter></svg>
<div id="film" class="clip" data-start="0" data-duration="25.5" data-track-index="1" style="position:absolute;inset:0">
<div id="vista"><div id="mondo">
<div class="titolo" id="t1" style="left:-470px;top:-250px"><div>PERCHÉ</div><div>IL NOSTRO</div><div>LOGO È COSÌ</div></div><div id="micro" style="left:-462px;top:200px">piccolo?</div>
${carta("polo", 1980, "sx", "POLO", "Linea elegante", "linear-gradient(120deg,#1a3158,#0c1830)", "#fff")}
<div class="piu" id="p1" style="left:300px;top:2236px">+</div>
${carta("tshirt", 2580, "dx", "T-SHIRT", "Linea elegante", "linear-gradient(120deg,#8fcdf0,#4ba3da)", "#fff")}
<div class="piu" id="p2" style="left:-380px;top:2836px">+</div>
${carta("maglione", 3180, "sx", "MAGLIONE", "Linea elegante", "linear-gradient(120deg,#e6f1f8,#c4dcec)", "#0f1c33")}
<div id="stoffa"></div>
<svg id="linee" width="10" height="10" style="left:0;top:0"></svg>
${LUPO}
<div class="lente" id="z1"></div><div class="lente" id="z2"></div>
<div class="serif" id="t2" style="top:5555px"><div>POCHI SEGNI,</div><div>FATTI BENE.</div></div>
<div class="titolo" id="t3" style="left:-470px;top:7430px"><div>TRANNE</div><div>QUANDO FAI</div><div class="ghiaccio" style="font-size:208px;line-height:.98;font-style:italic">SPORT.</div></div>
<img id="sport" src="assets/spalle.png" alt="">
<div class="titolo" id="t4" style="left:-470px;top:9730px"><div style="font-size:98px">SCEGLI IL TUO.</div><div class="ghiaccio" style="font-size:80px">TI AVVISIAMO NOI.</div></div>
<div id="telefono"><div id="schermo"><img src="assets/home.png" alt=""><img id="v2" src="assets/capo.png" alt=""><img id="v3" src="assets/avvisami.png" alt=""><div id="tocco"></div></div></div>
${SCRITTA}
<div id="claim">Avvisami quando arriva.</div><div id="bottone">SEVENFROST.IT</div>
</div></div>
<div id="nero"><div>Non</div><div>serve</div><div>gridare.</div></div>
<div id="ai">Anteprima realizzata con l'AI</div>
</div></div>
<script src="assets/gsap.min.js"></script><script src="assets/SplitText.min.js"></script>
<script>
gsap.registerPlugin(SplitText);gsap.config({force3D:false});
const $=(s)=>document.querySelector(s),tl=gsap.timeline({paused:true}),mondo=$("#mondo"),NS="http://www.w3.org/2000/svg";
// punto di un'immagine in coordinate del mondo (prima di qualunque animazione)
const punto=(s,fx,fy)=>{const e=$(s),m=mondo.getBoundingClientRect(),r=e.getBoundingClientRect();return{x:r.left-m.left+r.width*fx,y:r.top-m.top+r.height*fy};};
const G=punto("#m-tshirt .petto",.5,.5),L=punto("#m-maglione .petto",.5,.5);
// lente: ricamo vero centrato sul logo; [centro x, centro y, altezza] del logo nella foto
const lente=(sel,p,foto,[cx,cy,h],alto)=>{const l=alto/h;Object.assign($(sel).style,{left:p.x+"px",top:p.y+"px",backgroundImage:"url(assets/"+foto+".png)",backgroundSize:l+"px "+l+"px",backgroundPosition:(84.6-cx*l)+"px "+(84.6-cy*l)+"px"});};
lente("#z1",G,"ricamo-g7",[.5023,.4972,.3377],112);lente("#z2",L,"ricamo-lupo",[.4994,.4892,.3983],118);
// i tratti del lupo combaciano col ricamo
{const b=$("#contorni").getBBox();$("#lupo").setAttribute("viewBox",[b.x,b.y,b.width,b.height].join(" "));}
const S={x:-500+1000*.655,y:8010+1000*1479/1183*.35};
// linee doppie: la sottile corre parallela alla spessa
const svgEl=(n,a,p)=>{const e=document.createElementNS(NS,n);for(const c in a)e.setAttribute(c,a[c]);p.append(e);return e;};
{const g=svgEl("linearGradient",{id:"cambio",gradientUnits:"userSpaceOnUse",x1:0,y1:3978,x2:0,y2:3979},svgEl("defs",{},$("#linee")));svgEl("stop",{offset:0,"stop-color":"#0f1c33"},g);svgEl("stop",{offset:1,"stop-color":"#fff"},g);}
const via=(id,d,sottile="#0f1c33")=>{const g=svgEl("g",{id},$("#linee")),q=svgEl("path",{d},g),n=q.getTotalLength(),N=Math.ceil(n/12),A=[],B=[];
  for(let i=0;i<=N;i++){const t=n*i/N,p=q.getPointAtLength(t),a=q.getPointAtLength(Math.max(0,t-2)),b=q.getPointAtLength(Math.min(n,t+2)),h=Math.hypot(b.x-a.x,b.y-a.y),nx=-(b.y-a.y)/h,ny=(b.x-a.x)/h;A.push([p.x-nx*7,p.y-ny*7]);B.push([p.x+nx*13,p.y+ny*13]);}
  q.remove();const P=(v)=>"M"+v.map((c)=>c.map((x)=>x.toFixed(2)).join(" ")).join("L");
  svgEl("path",{d:P(A),class:"via",pathLength:1000,stroke:"#3d9bd8","stroke-width":20},g);svgEl("path",{d:P(B),class:"via",pathLength:1000,stroke:sottile,"stroke-width":7},g);return "#"+id+" .via";};
// lunghezza finta 1000 e non 1: GSAP arrotonda i px e con 1 il tratto comparirebbe di colpo
const disegna=(sel,t,d,ease)=>tl.fromTo(sel,{strokeDashoffset:1002},{strokeDashoffset:0,duration:d,ease},t);
const YL=12700+(166-26)*940/858,X=(x)=>-470+(x+4)*940/858;
const l1=via("l1","M"+(L.x+30)+" "+L.y+"C"+(L.x+330)+" "+(L.y-60)+" 470 "+(L.y+120)+" 380 "+(L.y+520)+"C300 "+(L.y+900)+" -420 "+(L.y+760)+" -440 "+(L.y+1240)+"C-452 "+(L.y+1500)+" -376 4690 -296 4778","url(#cambio)");
const l2=via("l2","M"+S.x+" "+S.y+"C"+(S.x-60)+" "+(S.y+210)+" 460 "+(S.y+420)+" 440 "+(S.y+760)+"C410 "+(S.y+1230)+" -470 9270 -430 9560C-400 9780 460 9560 470 9900C476 10120 330 10300 150 10400");
const l3=via("l3","M120 11180C140 11560 470 11500 460 11800C448 12180 -900 11980 -900 12420C-900 12760 -780 "+YL+" -560 "+YL+"L"+X(368)+" "+YL);
const l4=via("l4","M"+X(482)+" "+YL+"L560 "+YL);
const anello=(id,p,rx,ry)=>svgEl("path",{id,class:"anello",pathLength:1000,d:"M"+(p.x-rx*.5)+" "+(p.y-ry*.95)+"C"+(p.x+rx*1.1)+" "+(p.y-ry*1.35)+" "+(p.x+rx*1.35)+" "+(p.y+ry*.9)+" "+p.x+" "+(p.y+ry)+"C"+(p.x-rx*1.4)+" "+(p.y+ry*1.05)+" "+(p.x-rx*1.3)+" "+(p.y-ry*.9)+" "+(p.x+rx*.2)+" "+(p.y-ry*1.1)},$("#linee"));
anello("a1",G,34,36);anello("a2",L,30,32);

// telecamera: [inizio, durata, x, y, zoom, curva]
const CAM=[[0,0,0,0,1,"none"],[2.0,.7,-396,216,7.2,"power3.inOut"],[2.78,.62,0,2560,1,"power3.inOut"],[6.15,.75,G.x,G.y,3.7,"power3.inOut"],[8.0,.7,L.x,L.y,3.7,"power3.inOut"],[9.7,.62,60,4000,1,"power2.in"],[10.32,.75,0,5190,1,"power3.out"],[14,0,0,8060,1,"none"],[17.15,.6,0,9350,1,"power2.in"],[17.75,.7,0,10470,1,"power3.out"],[21,.6,-60,11800,1,"power2.in"],[21.6,.8,0,12960,1,"power3.out"]].map((c)=>[...c.slice(0,5),gsap.parseEase(c[5])]);
const cam=(t)=>{let x=0,y=0,z=1;for(const [i,d,a,b,c,e] of CAM){if(t<i)break;const p=d?e(Math.min(1,(t-i)/d)):1;x+=(a-x)*p;y+=(b-y)*p;z*=Math.pow(c/z,p);}
  return{x:x+9*Math.sin(t*.9)/z,y:y+12*Math.cos(t*.8)/z,z:z*(1+.012*Math.sin(t*.7))};};
const mostra=(t)=>{const c=cam(t),a=cam(t-1/120),b=cam(t+1/120);mondo.style.transform="translate("+(540-c.x*c.z).toFixed(3)+"px,"+(960-c.y*c.z).toFixed(3)+"px) scale("+c.z.toFixed(5)+")";
  const salto=Math.hypot(b.x-a.x,b.y-a.y)>900,z=Math.abs(b.z/a.z-1)*130,sx=salto?0:Math.min(34,Math.abs(b.x-a.x)*c.z*.42+z),sy=salto?0:Math.min(34,Math.abs(b.y-a.y)*c.z*.42+z),v=$("#vista");
  if(sx+sy>1.2){$("#gauss").setAttribute("stdDeviation",sx.toFixed(2)+" "+sy.toFixed(2));v.style.filter="url(#sfoca)";}else v.style.filter="none";};
const occhio={_t:0,get t(){return this._t;},set t(v){this._t=v;mostra(v);}};
tl.fromTo(occhio,{t:0},{t:25.5,duration:25.5,ease:"none"},0);

const entra=(sel,t,passo=.03,d=.45)=>{const p=new SplitText(sel,{type:"words,chars"});tl.fromTo(p.chars,{yPercent:80,opacity:0,rotation:8},{yPercent:0,opacity:1,rotation:0,duration:d,ease:"back.out(1.7)",stagger:passo},t);};
const spunta=(sel,t,da={})=>tl.fromTo(sel,{scale:.6,opacity:0,...da},{scale:1,opacity:1,x:0,y:0,rotation:0,duration:.5,ease:"back.out(1.6)"},t);
entra("#t1>div:nth-child(1)",.12,.025);entra("#t1>div:nth-child(2)",.42,.025);entra("#t1>div:nth-child(3)",.85,.025);
tl.fromTo("#micro",{opacity:0,y:8},{opacity:1,y:0,duration:.25,ease:"power2.out"},1.62);
[["polo",3.15,-1],["tshirt",4.05,1],["maglione",4.95,-1]].forEach(([n,t,v])=>{spunta("#k-"+n,t,{x:v*160,rotation:v*5});tl.fromTo("#m-"+n,{y:-150,rotation:v*-9,opacity:0},{y:0,rotation:0,opacity:1,duration:.55,ease:"back.out(1.5)"},t+.12);});
spunta("#p1",3.85);spunta("#p2",4.75);
disegna("#a1",6.75,.4,"power2.inOut");disegna("#a2",8.5,.35,"power2.inOut");
// il cerchio si apre e diventa la lente
[["#z1","#a1",7.12],["#z2","#a2",8.82]].forEach(([z,a,t])=>{tl.fromTo(z,{scale:.4},{scale:1,duration:.55,ease:"back.out(1.5)"},t);tl.fromTo(z,{opacity:0},{opacity:1,duration:.1,ease:"none"},t);tl.to(a,{opacity:0,duration:.1},t+.05);});
disegna(l1,9.65,1.15,"power1.inOut");
tl.fromTo("#lupo .tratto",{strokeDashoffset:1002},{strokeDashoffset:0,duration:.95,ease:"power2.inOut",stagger:.02},10.58);
tl.fromTo("#lupo-pieno",{opacity:0},{opacity:1,duration:.4,ease:"power1.inOut"},11.35);
tl.to("#contorni",{opacity:0,duration:.4},11.5);
tl.fromTo("#lupo-pieno",{scale:.97},{scale:1,duration:.6,ease:"back.out(2.5)"},11.3);
entraSerif();
function entraSerif(){for(const [i,t] of [[1,11.15],[2,11.85]]){const e=$("#t2>div:nth-child("+i+")"),p=new SplitText(e,{type:"chars"});tl.fromTo(p.chars,{yPercent:70,opacity:0,rotation:-10},{yPercent:0,opacity:1,rotation:0,duration:.5,ease:"back.out(1.8)",stagger:.028},t);}}
tl.set("#nero",{opacity:1},13.12).set("#nero",{opacity:0},15);
[[13.3,13.62],[13.62,14],[14,15]].forEach(([a,b],i)=>{const e="#nero div:nth-child("+(i+1)+")";tl.set(e,{opacity:1},a);tl.fromTo(e,{scale:1.12},{scale:1,duration:.3,ease:"power3.out"},a);if(i<2)tl.set(e,{opacity:0},b);});
tl.set("#ai",{backgroundColor:"rgba(255,255,255,.12)"},13.12).set("#ai",{backgroundColor:"rgba(15,28,51,.62)"},15);
entra("#t3>div:nth-child(1)",15.02,.02);entra("#t3>div:nth-child(2)",15.35,.02);entra("#t3>div:nth-child(3)",15.9,.03);
tl.fromTo("#sport",{y:1300,rotation:-10,scale:.9},{y:0,rotation:0,scale:1,duration:.75,ease:"back.out(1.25)"},15.35);
disegna(l2,16.95,1.35,"power1.inOut");
entra("#t4>div:nth-child(1)",17.8,.02);entra("#t4>div:nth-child(2)",18.85,.02);
tl.fromTo("#telefono",{y:240,rotation:9},{y:0,rotation:-2,duration:.8,ease:"back.out(1.3)"},17.6);tl.to("#telefono",{rotation:1.5,duration:2.8,ease:"sine.inOut"},18.4);
tl.set(["#v2","#v3"],{opacity:0},0);
const tocco=(x,y,t)=>tl.fromTo("#tocco",{x,y,scale:1.5,opacity:0},{x,y,scale:.75,opacity:1,duration:.22,immediateRender:false},t).to("#tocco",{scale:1.7,opacity:0,duration:.25},t+.24);
tocco(268,720,18.5);tl.to("#v2",{opacity:1,duration:.2},18.85);tocco(230,832,19.5);tl.to("#v3",{opacity:1,duration:.2},19.85);tocco(122,998,20.5);
disegna(l3,20.85,1.55,"power1.inOut");disegna(l4,22.45,.4,"power3.out");
for(const g of ["#l3","#l4"]){tl.to(g+" .via:nth-child(1)",{strokeWidth:10,duration:.5,ease:"power2.inOut"},22.4);tl.to(g+" .via:nth-child(2)",{strokeWidth:4.5,duration:.5,ease:"power2.inOut"},22.4);}
tl.fromTo("#scritta>path:not(.g7)",{opacity:0,y:26},{opacity:1,y:0,duration:.5,ease:"power3.out",stagger:.12},21.85);
tl.fromTo("#scritta .g7",{opacity:0},{opacity:1,duration:.35},22.3);
entra("#claim",22.7,.018);
tl.fromTo("#bottone",{y:40,opacity:0},{y:0,opacity:1,duration:.5,ease:"back.out(1.6)"},23.25);tl.to("#bottone",{scale:1.05,duration:.3,yoyo:true,repeat:1,ease:"sine.inOut"},24.1);
mostra(0);
window.__timelines=window.__timelines||{};window.__timelines.video=tl;
</script></body></html>`;
await fs.writeFile(path.join(dir, "index.html"), html);
console.log(dir, contorni.length);
