// «Mappa a riquadri»: carte che nascono una dall'altra. Una freccia si disegna, compare un vetro grigio sfocato, il bordo gli corre attorno, si riempie;
// dentro arrivano prima l'immagine (da sfocata a nitida), poi la scritta lettera per lettera. Un puntino continua a scorrere lungo le frecce.
const lettere = (s) => [...s].map((c) => c === " " ? " " : `<b>${c}</b>`).join("");
export const testo = (s, stile, ritardo = 0) => `<p class="tx" data-r="${ritardo}" style="${stile.replace(/"/g, "'")}">${lettere(s)}</p>`;
export const figura = (dentro, stile, ritardo = 0) => `<div class="im" data-r="${ritardo}" style="${stile}">${dentro}</div>`;
export const cerchio = (x, y, r, ritardo = 0) => `<i class="ha" data-r="${ritardo}" style="left:${x - r}px;top:${y - r}px;width:${2 * r}px;height:${2 * r}px"></i>`;
export const riquadro = ({ id, x, y, w, h, r = 44, fondo = "#fff", bordo = "#3d9bd8", vuoto = 0, dentro = "" }) => {
  const m = w / 2, a = 4, b = h - 4, d = (s) => `M${m},${a}H${s > 0 ? w - r : r}A${r - 4},${r - 4} 0 0 ${s > 0 ? 1 : 0} ${s > 0 ? w - 4 : 4},${r}V${h - r}A${r - 4},${r - 4} 0 0 ${s > 0 ? 1 : 0} ${s > 0 ? w - r : r},${b}H${m}`;
  return `<div class="rq${vuoto ? " vuoto" : ""}" id="${id}" style="left:${x - m}px;top:${y - h / 2}px;width:${w}px;height:${h}px;--r:${r}px"><i class="alo"></i><i class="ve"></i><i class="fo" style="background:${fondo}"></i><svg class="bo" width="${w}" height="${h}" fill="none" stroke="${bordo}" stroke-width="7">${vuoto ? `<rect x="4" y="4" width="${w - 8}" height="${h - 8}" rx="${r - 4}" stroke-dasharray="26 20" stroke-linecap="round"/>` : `<path class="tratto" pathLength="1000" d="${d(1)}"/><path class="tratto" pathLength="1000" d="${d(-1)}"/>`}</svg><div class="in">${dentro}</div></div>`;
};
export const freccia = (id, d, colore = "#3d9bd8") => `<g id="${id}" fill="none" stroke="${colore}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"><path class="tratto asta" pathLength="1000" d="${d}"/><path class="punta" d="M-17,-19L0,0L-17,19"/><circle class="corre" r="9" fill="#fff" stroke-width="6"/></g>`;
export const STILE = `.rq,.rq>*,.rq .in>*{position:absolute}.rq>.ve,.rq>.fo,.rq>.alo,.rq>.in{inset:0;border-radius:var(--r)}.rq>.in{overflow:hidden}
.rq>.ve{background:#b4bfc9}.rq>.fo{box-shadow:0 3px 10px rgba(15,28,51,.10),0 30px 60px rgba(15,28,51,.17)}.rq.vuoto>.fo{box-shadow:none}
.rq>.alo{box-shadow:0 0 90px 34px var(--luce,rgba(61,155,216,.62)),0 0 220px 90px var(--luce2,rgba(143,205,240,.42));opacity:0}
.rq p{white-space:nowrap}.rq p b{display:inline-block;font-weight:inherit}.rq .ha{border-radius:50%;background:radial-gradient(circle,#9fd4f5 0 52%,rgba(159,212,245,.45) 53% 76%,rgba(159,212,245,.2) 77%)}
.punta,.corre{opacity:0}`;
// dentro la pagina, dopo regia.js
export const MOTORE = `
const nasce=(id,t,o={})=>{const e=$("#"+id),q=(s)=>e.querySelectorAll(s);
 tl.set(e,{opacity:0},0);tl.set(e,{opacity:1},t);
 tl.fromTo(q(".ve"),{opacity:0,scale:1.07,filter:"blur(16px)"},{opacity:.72,scale:1,filter:"blur(0px)",duration:.2,ease:"power2.out"},t);
 if(!o.vuoto)tl.fromTo(q(".bo path"),{strokeDashoffset:1002},{strokeDashoffset:0,duration:.42,ease:"power2.inOut"},t+.06);else tl.fromTo(q(".bo"),{opacity:0},{opacity:1,duration:.3,ease:"none"},t+.12);
 tl.fromTo(q(".fo"),{opacity:0},{opacity:1,duration:.22,ease:"none"},t+.16);tl.to(q(".ve"),{opacity:0,duration:.12,ease:"none"},t+.36);
 q(".ha").forEach((x)=>tl.fromTo(x,{scale:.2,opacity:0},{scale:1,opacity:1,duration:.5,ease:"power3.out"},t+.24+ +x.dataset.r));
 q(".im").forEach((x)=>tl.fromTo(x,{opacity:0,scale:.86,y:18,filter:"blur(14px)"},{opacity:1,scale:1,y:0,filter:"blur(0px)",duration:.42,ease:"power2.out"},t+.2+ +x.dataset.r));
 q(".tx").forEach((x)=>tl.fromTo(x.children,{opacity:0,x:12,filter:"blur(7px)"},{opacity:1,x:0,filter:"blur(0px)",duration:.24,stagger:o.passo||.026,ease:"power2.out"},t+.28+ +x.dataset.r));};
const alone=(id,t,d=.6,v=1)=>tl.fromTo("#"+id+" .alo",{opacity:0},{opacity:v,duration:d,ease:"sine.inOut"},t);
const tira=(id,t,d=.3,fine=99)=>{const g=$("#"+id),a=g.querySelector(".asta"),p=g.querySelector(".punta"),c=g.querySelector(".corre"),n=a.getTotalLength();
 const s={_v:-1,get v(){return this._v;},set v(t0){this._v=t0;const u=clamp(t0/d),e=1-Math.pow(1-u,2),k=n*e,A=a.getPointAtLength(Math.max(0,k-3)),B=a.getPointAtLength(k);a.style.strokeDashoffset=t0<=0?1002:1000*(1-e);p.style.opacity=t0>.03?1:0;p.setAttribute("transform","translate("+B.x+" "+B.y+") rotate("+(Math.atan2(B.y-A.y,B.x-A.x)*180/Math.PI)+")");const w=((t0-d)/.95)%1,on=t0>d+.05,C=a.getPointAtLength(n*(.04+.84*(on?w:0)));c.setAttribute("cx",C.x);c.setAttribute("cy",C.y);c.style.opacity=on?Math.min(1,Math.min(w,1-w)*7):0;}};
 tl.fromTo(s,{v:-1},{v:fine-t,duration:fine-t+1,ease:"none"},Math.max(0,t-1));};
// telecamera della mappa: passa dolcemente per le tappe [t, x, y, ingrandimento, inclinazione, giro], senza spigoli di velocita'
const passa=(K)=>{const N=K.length,H=K[0].length-1,M=[];for(let j=1;j<=H;j++){const f=(i)=>j===3?Math.log(K[i][j]):K[i][j],s=[];for(let i=0;i<N-1;i++)s.push((f(i+1)-f(i))/(K[i+1][0]-K[i][0]));const m=[];for(let i=0;i<N;i++)m.push(i===0||i===N-1||s[i-1]*s[i]<=0?0:2*s[i-1]*s[i]/(s[i-1]+s[i]));M.push([f,m]);}
 return(t)=>{t=Math.max(K[0][0],Math.min(K[N-1][0],t));let i=0;while(i<N-2&&t>K[i+1][0])i++;const h=K[i+1][0]-K[i][0],u=(t-K[i][0])/h,a=u*u,b=a*u;return M.map(([f,m])=>(2*b-3*a+1)*f(i)+(b-2*a+u)*h*m[i]+(3*a-2*b)*f(i+1)+(b-a)*h*m[i+1]);};};
`;
