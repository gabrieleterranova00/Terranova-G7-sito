// SEVENFROST · la galleria. Una sola idea: si entra dal lupo e si torna al lupo, quello dello schermo in fondo.
// La posizione della pagina (p, da 0 a FINE) decide tutto: telecamera, luci, testi. Nessun video.
import * as T from "./lib/three.module.js";
import { ingresso, misure, TEMPI, lontano } from "./entrata.js";
import { DATI } from "./entrata-dati.js";
import { creaSuoni, caricaSuoni, anticipa } from "./suoni.js";

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
// dentro la home la galleria vive in #galleria: lì si misurano lo scorrimento e i tocchi, e si disegna solo quando si vede
const CASA = $("#galleria"), RADICE = CASA || document.documentElement, FILE = CASA ? "/assets/galleria/a/" : "a/";
const prova = window.__prova || null;                       // solo per i controlli automatici
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, t) => a + (b - a) * t;
const tra = (x, a, b) => clamp((x - a) / (b - a)), liscio = (x, a, b) => { const t = tra(x, a, b); return t * t * (3 - 2 * t); };
const V = (x, y, z) => new T.Vector3(x, y, z), C = (h) => new T.Color(h);

// ------------------------------------------------------------------ materiali della mostra
const PEZZI = [
  { n: "polo", led: C("#0a94ff"), x: -1.7, z: -9, yaw: .20, nome: "POLO", logo: "g7-filo-blu", petto: [.657, .279], alto: 30, px: 960, guadagno: .82, luce: C("#9cc4e6"), centro: C("#3f86cf"), orlo: C("#123a70"), bordo: C("#a9d6f5"), acceso: 6.2, spento: 999, chi: 1.1, sez: 2 },
  { n: "tshirt", led: C("#2fa8ff"), x: 1.7, z: -18.4, yaw: -.20, nome: "T-SHIRT", logo: "g7-filo", petto: [.642, .265], alto: 30, px: 1004, guadagno: 2.1, luce: C("#cfe2ee"), centro: C("#f4faff"), orlo: C("#c3dcee"), bordo: C("#eef8ff"), acceso: 36.9, spento: 999, chi: 1.5, sez: 3 },
  { n: "maglione", led: C("#3fc4ff"), x: -1.62, z: -27.8, yaw: .17, nome: "MAGLIONE", logo: "lupo-filo", petto: [.649, .282], alto: 29, px: 1030, guadagno: 2.1, luce: C("#8fbbe0"), centro: C("#b4d8f2"), orlo: C("#5f9ccd"), bordo: C("#d3ecfb"), acceso: 51.6, spento: 74, chi: 1.2, sez: 4 },
  // linea sport: fuoco = dove guarda la telecamera da vicino (nella foto), vista = quanti metri si vedono in altezza (telefono, computer)
  { n: "oro", led: C("#ff9420"), x: 1.7, z: -46.6, yaw: -.20, nome: "G7 ORO", sport: true, fuoco: [.502, .302], vista: [1.95, 1.30], px: 1046, guadagno: 1.18, luce: C("#fff6ea"), centro: C("#c98f45"), orlo: C("#5a3512"), bordo: C("#e3cda4"), acceso: 86.5, spento: 999, chi: 1.2, sez: 8 },
  { n: "spalle", led: C("#0a5cff"), x: -1.7, z: -56, yaw: .20, nome: "SPALLE", sport: true, fuoco: [.463, .307], vista: [2.45, 1.45], px: 1020, guadagno: .95, luce: C("#a9cdf0"), centro: C("#5c9bdc"), orlo: C("#0f2c55"), bordo: C("#bfe0ff"), acceso: 98.8, spento: 999, chi: 1.1, sez: 9 },
  { n: "verticale", led: C("#ffb35c"), x: 1.7, z: -65.4, yaw: -.20, nome: "VERTICALE", sport: true, fuoco: [.288, .735], vista: [1.75, 1.50], px: 1056, guadagno: .82, luce: C("#e9e2d8"), centro: C("#b98a4e"), orlo: C("#2a2018"), bordo: C("#ffdca6"), acceso: 114, spento: 999, chi: 1.1, sez: 10 },
];
const PAD = { x: 4.6, h: 4.4, z0: 12.15, z1: -81.85, passo: 4.7, led: 2.85 };   // il padiglione, in metri
const ALTO = 2.6, YC = 2.12, FINE = 164, N = PEZZI.length;    // FINE: ultimo valore di p; N: quanti capi
const versore = (g) => V(Math.sin(g.yaw), 0, Math.cos(g.yaw));

// ------------------------------------------------------------------ caricamento, con avanzamento vero
const PESO = 6.5e6; let presi = 0;
const avanza = (n) => { presi += n; $("#attesa").style.setProperty("--p", clamp(presi / PESO, .02, 1)); };
async function prendi(u) {
  const r = await fetch(u); if (!r.ok) throw new Error(u);
  if (!r.body) { const b = await r.arrayBuffer(); avanza(b.byteLength); return b; }
  const l = r.body.getReader(), k = []; let n = 0;
  for (;;) { const { done, value } = await l.read(); if (done) break; k.push(value); n += value.length; avanza(value.length); }
  const b = new Uint8Array(n); let i = 0; for (const c of k) { b.set(c, i); i += c.length; } return b.buffer;
}
const dati = async (n) => { if (CASA) return prendi(`${FILE}${n}.bin`); const t = atob(JSON.parse(new TextDecoder().decode(await prendi(`${FILE}${n}.json`))).b), b = new Uint8Array(t.length); for (let i = 0; i < t.length; i++) b[i] = t.charCodeAt(i); return b.buffer; };
const TIPO = { webp: "image/webp", png: "image/png" };
async function trama(u, o = {}) {
  const im = await createImageBitmap(new Blob([await prendi(FILE + u)], { type: TIPO[u.split(".").pop()] }), { premultiplyAlpha: "none", colorSpaceConversion: "none", imageOrientation: o.capovolta === false ? "none" : "flipY" });
  const t = new T.Texture(im); t.flipY = false; t.generateMipmaps = o.mip !== false; t.minFilter = o.mip === false ? T.LinearFilter : T.LinearMipmapLinearFilter;
  if (o.ripeti) t.wrapS = t.wrapT = T.RepeatWrapping; if (o.colore) t.colorSpace = T.SRGBColorSpace; t.anisotropy = o.aniso || 1; t.needsUpdate = true; return t;
}
function maglia(buf, conLuce) {
  const [nv, ni] = new Uint32Array(buf, 0, 2), g = new T.BufferGeometry(); let o = 8;
  const f = (k) => { const a = new Float32Array(buf, o, nv * k); o += nv * k * 4; return new T.BufferAttribute(a, k); };
  const i = (Tipo, k) => { const a = new Tipo(buf, o, nv * k); o += a.byteLength; return new T.BufferAttribute(a, k, true); };   // i capi viaggiano a 16 bit: metà peso
  if (conLuce) { g.setAttribute("position", f(3)); g.setAttribute("normal", f(3)); g.setAttribute("uv", f(2)); g.setAttribute("uv1", f(2)); }
  else { g.setAttribute("position", i(Int16Array, 4)); g.setAttribute("normal", i(Int16Array, 4)); g.setAttribute("uv", i(Uint16Array, 2)); }
  g.setIndex(new T.BufferAttribute(nv < 65536 ? new Uint16Array(buf, o, ni) : new Uint32Array(buf, o, ni), 1)); return g;
}

// ------------------------------------------------------------------ pezzi di shader in comune
const USCITA = `
#include <tonemapping_fragment>
#include <colorspace_fragment>
`;
const RUMORE = `
float caso(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vago(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(caso(i),caso(i+vec2(1,0)),f.x),mix(caso(i+vec2(0,1)),caso(i+vec2(1,1)),f.x),f.y);}`;
const NEBBIA = `
uniform vec3 nebbia; uniform float fitta;
vec3 conNebbia(vec3 c,float d){return mix(nebbia,c,exp(-d*fitta));}`;
const LUCI = `
uniform sampler2D luci,luciB,luciLed; uniform float on[6]; uniform vec3 tinta[6]; uniform float led,fronte,parete,polso,polsoF;
float linee(float z){ float d=(z-polso)/2.6; return led*smoothstep(fronte-2.,fronte+1.,z)+polsoF*exp(-d*d); }
vec3 cotta(vec2 uv,float z){vec3 l=texture2D(luci,uv).rgb,m=texture2D(luciB,uv).rgb,b=texture2D(luciLed,uv).rgb;l=l*l*1.8;m=m*m*1.8;
  return tinta[0]*l.r*on[0]+tinta[1]*l.g*on[1]+tinta[2]*l.b*on[2]+tinta[3]*m.r*on[3]+tinta[4]*m.g*on[4]+tinta[5]*m.b*on[5]+vec3(.66,.83,1.)*b.r*b.r*1.8*linee(z)+vec3(.50,.72,.98)*b.g*b.g*1.8*parete;}`;
const VERT = `
attribute vec2 uv1; varying vec2 vUv,vLuce; varying vec3 vP,vN;
void main(){vUv=uv;vLuce=uv1;vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;vN=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*w;}`;
const VSEMPLICE = `
varying vec2 vUv; varying vec3 vP,vN;
void main(){vUv=uv;vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;vN=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*w;}`;

const tel = $("#scena"), attesa = $("#attesa");
const piatto = () => { if (CASA) return CASA.dispatchEvent(new Event("sf-niente")); RADICE.classList.add("piatto"); attesa.classList.add("via"); };

async function avvia() {
  const r = new T.WebGLRenderer({ canvas: tel, antialias: true, powerPreference: "high-performance" });
  r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1.12; r.autoClear = false; r.setClearColor(0x020305, 1);
  const piccolo = Math.min(screen.width, screen.height) < 700, aniso = Math.min(8, r.capabilities.getMaxAnisotropy());

  // ogni quanto il browser concede un fotogramma, misurato a vuoto durante l'attesa (dentro altre pagine spesso sono 30 al secondo: non è lentezza)
  const battiti = []; let ascolta = true; { let x = 0; const b = (t) => { if (x) battiti.push(t - x); x = t; if (ascolta) requestAnimationFrame(b); }; requestAnimationFrame(b); }
  const [sala, puntiLupo, geo, tr, largaB] = await (async () => {
    const G = PEZZI.map((g) => g.n), imm = { luci: trama("luci.webp", { capovolta: false, mip: false }), luciB: trama("luci-sport.webp", { capovolta: false, mip: false }), luciLed: trama("luci-led.webp", { capovolta: false, mip: false }), pavimento: trama("pavimento.webp", { ripeti: true, aniso }), piume: trama("piume.webp", { aniso }), abeti: trama("abeti.webp", { colore: true, aniso: 2 }), maglia: trama("maglia.webp", { ripeti: true, aniso }), fessura: trama("fessura.webp", { mip: false }), chiarore: trama("chiarore.webp", { mip: false }), muro: trama("muro.webp", { ripeti: true, aniso }), parete: trama("parete.webp", { colore: true, aniso }), ricamo: trama("ricamo.webp", { capovolta: false, mip: false }) };
    for (const n of G) {
      imm[n] = trama(n + ".webp", { colore: true, aniso });
      imm["scena-" + n] = trama("scena-" + n + ".webp", { colore: true, aniso });
      imm["fondo-" + n] = trama("fondo-" + n + ".webp", { mip: false });
    }
    for (const n of ["g7-filo", "g7-filo-blu", "lupo-filo"]) imm[n] = trama(n + ".webp", { colore: true, aniso });
    const k = Object.keys(imm), [s, l, gg, tt, lar] = await Promise.all([dati("padiglione"), dati("lupo"), Promise.all(G.map((n) => dati(n))), Promise.all(k.map((n) => imm[n])), dati("fessura-larga"), document.fonts.load('900 40px "Montserrat"'), document.fonts.load('italic 900 40px "Montserrat"'), document.fonts.load('600 40px "Crimson Text"')]);
    return [maglia(s, true), l, Object.fromEntries(G.map((n, i) => [n, maglia(gg[i])])), Object.fromEntries(k.map((n, i) => [n, tt[i]])), lar];
  })();

  await CASA?.libera;   // nella home si costruisce la scena solo quando l'entrata del sito è finita
  // ---------------------------------------------------------------- scena scura
  const scura = new T.Scene(), cam = new T.PerspectiveCamera(50, 1, .05, 140);
  const U = { ora: { value: 0 }, on: { value: new Array(N).fill(0) }, nebbia: { value: C("#162941") }, fitta: { value: .017 }, luci: { value: tr.luci }, luciLed: { value: tr.luciLed }, led: { value: 1 }, fronte: { value: 12 }, mezzo: { value: PAD.x }, tinta: { value: PEZZI.map((g) => g.luce) }, parete: { value: 0 }, polso: { value: 0 }, polsoF: { value: 0 }, luciB: { value: tr.luciB }, faro: { value: [0, 0, 0] }, faroC: { value: [0, 1, 2].map(() => V(0, 0, 0)) } };   // faro: i tre capi accesi più vicini, per la luce fuori dai vetri
  const riflesso = { value: null }, matRif = { value: new T.Matrix4() };
  sala.clearGroups(); sala.addGroup(0, 24, 0); sala.addGroup(24, Infinity, 1);
  const mMuri = new T.ShaderMaterial({ uniforms: U, vertexShader: VERT, fragmentShader: `
    varying vec2 vUv,vLuce; varying vec3 vP,vN; uniform float mezzo; ${NEBBIA}${LUCI}${RUMORE}
    void main(){ vec3 v=cameraPosition-vP; float d=length(v); v/=d; vec3 l=cotta(vLuce,vP.z); float tetto=step(.5,-vN.y)*step(${(PAD.h - .05).toFixed(2)},vP.y);
      float g=.8+.4*vago(vP.xz*2.+vP.yy*3.); vec3 c=vec3(.052,.058,.066)*g*l*1.25; float fr=pow(1.-abs(dot(v,normalize(vN))),4.);
      float gi=min(abs(fract(vP.x/2.3+.5)-.5)*2.3,abs(fract((vP.z-${PAD.z0})/2.35+.5)-.5)*2.35); c*=1.-tetto*.7*(1.-smoothstep(.004,.012+d*.001,gi));
      // Scanalature del metallo e coste illuminate dei telai.
      float pare=abs(vP.x)/mezzo, costa=smoothstep(.94,.99,pare);
      float onda=cos(vUv.x*142.)*(1.-smoothstep(.012,.036,fwidth(vUv.x)));
      float sede=abs(pare-${PAD.led / PAD.x})*mezzo;
      vec3 acciaio=vec3(.014,.030,.057)*(.25+.75*led);
      c+=acciaio*g*(.30+fr*.8+costa*(.60+.40*onda)+tetto*(.55*exp(-gi/.034)+1.85*exp(-sede/.24)*linee(vP.z)));
      c+=vec3(.17,.36,.63)*costa*led*exp(-abs(vP.y-.078)/.025);
      gl_FragColor=vec4(conNebbia(c,d),1.); ${USCITA} }` });
  const RIFL = `uniform sampler2D riflesso; varying vec4 vR;
    vec3 specchio(vec2 sp,float ruvido,vec2 on){ vec3 s=vec3(0.); float w=0.;
      for(int i=0;i<6;i++){ float f=float(i)/5.; float k=1.-.6*f; vec2 q=sp+on+vec2(0.,-1.)*f*f*.11*(.35+ruvido); s+=textureLod(riflesso,q,ruvido*(2.6+f*2.6)+.4).rgb*k; w+=k; } return s/w; }`;
  const VPAV = `attribute vec2 uv1; varying vec2 vUv,vLuce; varying vec3 vP; varying vec4 vR; uniform mat4 matRif;
    void main(){vUv=uv;vLuce=uv1;vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;vR=matRif*w;gl_Position=projectionMatrix*viewMatrix*w;}`;
  const piedi = PEZZI.map((g) => new T.Vector2(g.x, g.z));
  const mPav = new T.ShaderMaterial({ uniforms: { ...U, riflesso, matRif, piedi: { value: piedi }, pavimento: { value: tr.pavimento } }, vertexShader: VPAV, fragmentShader: `
    varying vec2 vUv,vLuce; varying vec3 vP; uniform sampler2D pavimento; uniform vec2 piedi[6]; ${NEBBIA}${LUCI}${RIFL}
    void main(){ vec3 a=texture2D(pavimento,vP.xz/6.3).rgb, b=texture2D(pavimento,vP.xz/1.9+.4).rgb; vec3 v=cameraPosition-vP; float d=length(v); v/=d;
      float fr=.05+.95*pow(1.-max(v.y,0.),4.); vec2 las=vec2(vP.x/2.1+.5,(vP.z-${PAD.z0})/2.35); float giunto=min(abs(fract(las.x+.5)-.5)*2.1,abs(fract(las.y+.5)-.5)*2.35); float g=1.-smoothstep(.003,.009+d*.0011,giunto);
      float tono=.86+.28*fract(sin(dot(floor(las),vec2(12.7,78.2)))*437.5); vec2 on=(vec2(a.b,b.b)-.5)*.012/(1.+d*.14); float ruv=.30+.37*b.r+.21*a.r;
      vec3 luce=cotta(vLuce,vP.z); vec3 c=vec3(.052,.056,.063)*tono*(.55+.95*b.r)*luce*1.3*(1.-g*.6)+specchio(vR.xy/vR.w,ruv,on)*(.044+fr)*(.90+.3*b.r)*(1.-g*.55);
      // Fili incassati ai lati del passaggio, oro chiaro nella seconda sala.
      float x=abs(abs(vP.x)-1.12), aa=max(fwidth(vP.x),.002), lato=exp(-x/.14);
      float filo=(1.-smoothstep(.004,.009+aa,x))*.012/(.012+aa);
      // Ombra morbida sotto l'orlo sospeso, prima della luce incassata.
      float om=12.;
      for(int i=0;i<6;i++){ vec2 r=(vP.xz-piedi[i])*vec2(1.46,3.8); om=min(om,dot(r,r)); }
      c*=1.-.52*exp(-om);
      float guida=led*(.47+.53*linee(vP.z))*smoothstep(-79.,-70.,vP.z);
      vec3 tintaVia=mix(vec3(.25,.55,.92),vec3(.89,.59,.29),smoothstep(30.,43.,-vP.z));
      c+=vec3(.010,.021,.040)*led*tono*(.38+b.r)*(1.-g*.7);
      c+=tintaVia*guida*(.37*filo+.055*lato*(.48+a.r)+.012*exp(-x/.62))*(1.-g*.36);
      gl_FragColor=vec4(conNebbia(c,d),1.); ${USCITA} }` });
  const corpo = new T.Mesh(sala, [mPav, mMuri]); corpo.frustumCulled = false; corpo.renderOrder = 5; scura.add(corpo);   // per ultima tra le cose piene: dove c'è già una maglia o uno schermo il telefono non la ricalcola

  // linee di luce sul soffitto: si accendono davanti a chi entra
  const mLed = new T.ShaderMaterial({ uniforms: U, vertexShader: VSEMPLICE, fragmentShader: `varying vec3 vP; ${NEBBIA} uniform float led,fronte,polso,polsoF; void main(){ float d=(vP.z-polso)/1.9, a=led*smoothstep(fronte-.6,fronte+.2,vP.z)+polsoF*1.1*exp(-d*d); gl_FragColor=vec4(conNebbia(mix(vec3(.012,.018,.028),vec3(2.1,2.7,3.3),a),distance(vP,cameraPosition)*.6),1.); ${USCITA} }` });
  const linee = new T.InstancedMesh(new T.BoxGeometry(.045, .03, PAD.passo - .24), mLed, 40); { const M = new T.Matrix4(); let i = 0; for (let z = PAD.z0 - PAD.passo / 2; z > PAD.z1; z -= PAD.passo) for (const l of [-1, 1]) linee.setMatrixAt(i++, M.makeTranslation(l * PAD.led, PAD.h - .035, z)); linee.count = i; }
  mLed.vertexShader = VSEMPLICE.replace("modelMatrix*vec4(position,1.)", "modelMatrix*instanceMatrix*vec4(position,1.)"); linee.frustumCulled = false; scura.add(linee);

  const VUOTO = new T.DataTexture(new Uint8Array(4), 1, 1); VUOTO.needsUpdate = true;
  // pannelli di luce: lisci, alti come una porta
  const PN = { w: 2.7, h: 3.9, dietro: 1.25, y: 2.05 }, gPan = new T.PlaneGeometry(1, 1), pannelli = [], aloni = [], tuttiQ = Array.from({ length: N + 1 }, () => new T.Vector4()), tutteT = Array.from({ length: N + 1 }, () => V(0, 0, 0)), quadri = tuttiQ.slice(0, 4), tinte = tutteT.slice(0, 4);   // nei vetri si riflettono i quattro schermi più vicini davanti a te
  const mRetro = new T.MeshBasicMaterial({ color: 0x030507 });
  const alone = (() => { const c = document.createElement("canvas"); c.width = c.height = 128; const x = c.getContext("2d"), g = x.createRadialGradient(64, 64, 0, 64, 64, 64); for (let i = 0; i <= 12; i++) { const t = i / 12; g.addColorStop(t, `rgba(255,255,255,${(Math.pow(1 - t, 2.6)).toFixed(3)})`); } x.fillStyle = g; x.fillRect(0, 0, 128, 128); return new T.CanvasTexture(c); })();
  // La foto è più larga della finestra. La corsa del raggio resta nel margine, anche di taglio.
  const LUOGHI = { polo: 1.55, tshirt: 1.22, maglione: 1.38, oro: 1.75, spalle: 1.40, verticale: 1.30 };
  // Striscia led lungo il bordo basso di uno schermo, con la sua luce sul pavimento.
  const strisce = [], gStriscia = new T.BoxGeometry(1, .05, .03);
  function striscia(padre, w, h, colore) {
    const m = new T.ShaderMaterial({ uniforms: { ...U, accesa: { value: 0 }, colore: { value: colore } }, vertexShader: VSEMPLICE, fragmentShader: `varying vec2 vUv; varying vec3 vP; uniform float accesa; uniform vec3 colore; ${NEBBIA}
      void main(){ vec3 c=mix(vec3(.012,.016,.024),(colore*1.55+.10*exp(-pow((vUv.y-.5)*5.,2.)))*(1.-.35*pow(abs(vUv.x*2.-1.),6.)),accesa); gl_FragColor=vec4(conNebbia(c,distance(vP,cameraPosition)*.5),1.); ${USCITA} }` });
    const o = new T.Mesh(gStriscia, m); o.scale.x = w; o.position.set(0, .025 - h / 2, .016); padre.add(o);
    const t = new T.Mesh(gPan, new T.MeshBasicMaterial({ map: alone, color: colore.clone(), blending: T.AdditiveBlending, transparent: true, depthWrite: false, opacity: 0 }));
    t.rotation.x = -Math.PI / 2; t.scale.set(w * 1.5, 1.7, 1); t.position.set(0, .012 - padre.position.y, .30); t.renderOrder = 1; padre.add(t);
    return (k) => { m.uniforms.accesa.value = k; t.material.opacity = .34 * k; t.visible = k > .002; };
  }
  function pannello(q, yaw, w, h, luce, i, g) {
    const grp = new T.Group(); grp.position.copy(q); grp.rotation.y = yaw;
    const m = new T.ShaderMaterial({ uniforms: { ...U, acc: { value: 0 }, fuoco: { value: 0 }, luogo: { value: i }, forza: { value: LUOGHI[g.n] },
      scena: { value: tr["scena-" + g.n] }, fondo: { value: tr["fondo-" + g.n] }, sagoma: { value: tr[g.n] }, ombra: { value: new T.Vector2() }, distacco: { value: 0 }, bordo: { value: g.bordo }, striscia: { value: g.led }, accesa: { value: 0 } },
      vertexShader: VSEMPLICE.replace("varying vec3 vP,vN;", "varying vec3 vP,vN,vO;").replace("vP=w.xyz;", "vP=w.xyz;vO=(cameraPosition-modelMatrix[3].xyz)*mat3(normalize(modelMatrix[0].xyz),normalize(modelMatrix[1].xyz),normalize(modelMatrix[2].xyz));"), fragmentShader: `
      varying vec2 vUv; varying vec3 vP,vO; uniform float acc,fuoco,forza,ora; uniform int luogo;
      uniform sampler2D scena,fondo,sagoma; uniform vec2 ombra; uniform float distacco,accesa; uniform vec3 bordo,striscia; ${NEBBIA}${RUMORE}
      const vec2 MIS=vec2(${w.toFixed(2)},${h.toFixed(2)});
      const int PASSI=${piccolo ? 4 : 7};
      float fascia(float x,float r){ float d=x/r; return exp(-d*d); }
      // Profondità dal vetro verso l'interno. Al primo incrocio interpola fra i due campioni.
      float marcia(vec2 u,vec2 passo){
        float prima=1.-textureLod(fondo,u,0.).r;
        for(int j=1;j<=PASSI;j++){
          float z=float(j)/float(PASSI), dopo=1.-textureLod(fondo,u+passo*z,0.).r-z;
          if(dopo<=0.) return z+dopo/(max(prima-dopo,.00001)*float(PASSI));
          prima=dopo;
        }
        return 1.;
      }
      float grani(vec2 p,float n,float soglia){
        p*=n; vec2 i=floor(p), f=fract(p)-.5; float a=caso(i+n), b=caso(i.yx+n*1.7);
        vec2 d=f-vec2(caso(i+3.1)-.5,b-.5)*.64;
        return step(soglia,a)*(1.-smoothstep(.006,.052+.062*b,length(d)))*(.74+.26*sin(ora*1.15+a*42.));
      }
      // Corrente: la foto scorre in due copie sfasate che si danno il cambio, così avanza sempre senza ripartire.
      vec2 corrente(vec2 u){
        vec2 v=u-vec2(.5,0.);
        if(luogo==0) return vec2(.10,.008)*fascia(u.y-.50,.055);
        if(luogo==1) return vec2(.20,0.)*smoothstep(.50,.62,u.y)+vec2(.10,.02)*fascia(u.y-.43,.06);
        if(luogo==2) return vec2(.05,0.)*fascia(u.y-.58,.16);
        if(luogo==3) return (v-vec2(0.,.704))*.17;
        if(luogo==4) return (v-vec2(0.,.405))*vec2(.30,.34)*(1.-smoothstep(.36,.405,u.y))+vec2(.05,0.)*fascia(u.y-.42,.03);
        return vec2(v.x*.05,.17)*smoothstep(.10,.34,abs(v.x))*smoothstep(.27,.36,u.y)*(1.-smoothstep(.60,.85,u.y))+vec2(0.,-.07)*(1.-smoothstep(.20,.28,u.y));
      }
      // un impulso che nasce nel punto di fuga e arriva addosso
      float corsa(float r,float passo,float vel,float coda){ float f=fract(log(max(r,.004))/passo-ora*vel); return smoothstep(1.-coda,1.,f)*(1.-smoothstep(.985,1.,f)); }
      vec3 anima(vec3 c,vec2 u,float z,vec2 vista){
        float t=ora, x=u.x-.5, y=u.y;
        vec3 gelo=vec3(.46,.79,1.), oro=vec3(1.,.61,.23);
        if(luogo==0){
          // Aurora: tende che ondeggiano e salgono. Sul lago la luce corre dentro le crepe.
          float cielo=smoothstep(.56,.66,y), piega=.055*sin(5.*x+t*.55)+.03*sin(13.*x-t*.8);
          float a1=vago(vec2(x*9.+t*.45+piega*20.,y*1.6-t*.10)), a2=vago(vec2(x*23.-t*.7,y*2.2+t*.16));
          float tenda=exp(-max(0.,y-.665-piega)*7.)*smoothstep(.0,.05,y-.645-piega);
          c+=(vec3(.05,.85,.62)*a1*a1+vec3(.12,.34,1.)*a2*.45)*tenda*cielo*(.35+.65*a2)*1.05;
          float crepe=smoothstep(.05,.30,c.g)*(1.-smoothstep(.36,.45,y)), r=length(vec2(x*.9,(y-.46)*1.6));
          c+=vec3(.35,.80,1.)*crepe*(1.5*corsa(r,1.15,.34,.42)+.12);
          float fo=vago(vec2(x*5.-t*.35,y*15.)); c=mix(c,vec3(.36,.66,.95),fascia(y-.48,.06)*fo*fo*.62);
          c+=gelo*(grani((u+vista*.5+vec2(.018,.075)*t)*vec2(1.,1.33),15.,.62)*.8+grani((u+vec2(-.012,.05)*t)*vec2(1.,1.33),29.,.70)*.55);
        }else if(luogo==1){
          // Bufera leggera: velature che passano sul sole e neve portata via dalle creste.
          float nubi=vago(vec2(x*2.6-t*.22,y*5.+t*.03))*.65+vago(vec2(x*6.-t*.40,y*11.))*.35, alto=smoothstep(.46,.60,y);
          float sole=fascia(length(vec2(x,(y-.635)*1.32)),.30);
          c=c*c*mix(1.,.22+1.05*nubi*nubi+.10*nubi,alto)*mix(vec3(1.),vec3(.80,.90,1.08),alto*(1.-nubi)); c+=vec3(1.,.86,.66)*sole*max(0.,.85-.95*nubi);
          float scia=vago(vec2(7.*x-t*2.3,70.*y+9.*x+1.5*sin(x*5.-t))), raffica=.35+.65*vago(vec2(x*1.8-t*.8,t*.22));
          float cresta=fascia(y-.47+.05*cos(7.*x),.060)+fascia(y-.36-.12*x,.050)+.55*fascia(y-.20,.13);
          c=mix(c,vec3(1.,1.02,1.06),min(1.,cresta*scia*scia*raffica*1.5)); c*=1.-.34*min(1.,cresta)*(1.-scia)*raffica; float vento=pow(vago(vec2(3.*x-t*1.5,15.*y+4.*x)),3.)*(1.-alto); c=mix(c,vec3(.42,.52,.68),(1.-alto)*.30); c=mix(c,vec3(1.05,1.08,1.12),min(.85,vento*1.5));
          c=mix(c,vec3(1.05),grani((u+vista*.5+vec2(-.20,.055)*t)*vec2(1.,1.33),13.,.60)*.75);
        }else if(luogo==2){
          // Nevica: fiocchi vicini grandi, lontani fitti, e la nebbia che passa fra gli abeti.
          float a=vago(u*vec2(3.,9.)+vec2(t*.26,0.)), b=vago(u*vec2(7.,18.)-vec2(t*.38,0.));
          float fo=a*fascia(y-.58,.17)*smoothstep(.50,.95,z)+b*fascia(y-.435,.10)*.8;
          c=mix(c,vec3(.58,.78,.95),min(.82,fo*.95));
          vec2 v=vec2(.022*sin(t*.35),0.);
          float neve=grani((u+v+vista*.4+vec2(.010,.085)*t)*vec2(1.,1.33),26.,.52)*.8;
          neve+=grani((u+v*1.6+vista*.6+vec2(.018,.140)*t)*vec2(1.,1.33),15.,.50)*1.1;
          neve+=grani((u+v*2.4-vista*.5+vec2(-.016,.215)*t)*vec2(1.,1.33),7.2,.52)*1.3;
          c+=vec3(.80,.92,1.)*neve;
        }else if(luogo==3){
          // Dentro la galleria di marmo: la luce corre sulle linee d'oro verso chi guarda.
          vec2 v=vec2(x,(y-.704)*1.33); float r=length(v);
          float vena=smoothstep(.10,.40,c.r)*smoothstep(.01,.14,c.r-c.b);
          c*=.86+.14*sin(t*1.1); c+=oro*vena*2.6*corsa(r,1.25,.46,.34);
          c+=oro*exp(-r*r*260.)*(1.1+.7*sin(t*2.1));
          float lungo=vago(vec2(atan(v.y,v.x)*9.+t*.15,log(r+.01)*2.-t*.9)); c+=vec3(.55,.30,.10)*pow(lungo,4.)*.10*smoothstep(.05,.30,r);
          vec2 w=v/max(r,.02); c+=oro*(grani(u*vec2(1.,1.33)-w*fract(t*.10)*.35-vista*.3,13.,.66)*sin(3.1416*fract(t*.10))+grani(u*vec2(1.,1.33)-w*fract(t*.10+.5)*.35+4.,13.,.66)*sin(3.1416*fract(t*.10+.5)))*1.1;
        }else if(luogo==4){
          // Di corsa sulla pista: strisce di luce che vengono incontro, fari che pulsano uno dopo l'altro.
          vec2 v=vec2(x,(y-.405)*1.33); float r=length(v), giu=1.-smoothstep(.34,.40,y);
          float bianche=smoothstep(.42,.80,c.r), scia=corsa(r,1.05,.72,.30);
          c=mix(c,c*c*vec3(.34,.52,.95),giu*.85); c+=vec3(.50,.78,1.)*giu*(bianche*scia*1.5+scia*.10*smoothstep(.08,.3,r));
          float raggio=vago(vec2(atan(v.x,-v.y)*26.,log(r+.01)*1.6-t*3.2)); c+=vec3(.45,.70,1.)*giu*pow(raggio,5.)*.60;
          float fari=fascia(y-.485-abs(x)*.39,.085)*smoothstep(.32,.89,c.r); c+=vec3(.80,.92,1.)*fari*(.15+.85*pow(.5+.5*sin(t*2.2-abs(x)*13.),3.));
          float fo=vago(vec2(x*4.-t*.5,y*16.)); c=mix(c,vec3(.45,.66,1.),fascia(y-.40,.055)*fo*fo*.6);
        }else{
          // I raggi girano piano, la polvere d'oro sale, l'acqua ne rimanda la luce.
          float ang=x/(1.10-y)+.05*sin(t*.5);
          float raggi=pow(vago(vec2(ang*9.+t*.35,t*.20)),2.)*1.5+pow(vago(vec2(ang*21.-t*.5,t*.13)),3.);
          c+=vec3(1.,.72,.40)*raggi*smoothstep(.28,.75,y)*exp(-ang*ang*5.)*.62;
          float fiato=.5+.5*sin(t*1.3); c+=oro*fascia(y-.31,.055)*exp(-x*x*14.)*(.10+.42*fiato);
          float fumo=vago(vec2(x*6.+.6*sin(y*9.-t*.5),y*7.-t*.55)); c+=vec3(.85,.66,.45)*fumo*fumo*smoothstep(.14,.42,abs(x))*fascia(y-.42,.17)*.42;
          float acqua=1.-smoothstep(.24,.29,y); c+=oro*acqua*pow(vago(vec2(x*16.+.8*sin(y*60.+t*1.7),y*120.+t*2.4)),3.)*exp(-x*x*12.)*.85;
          c+=oro*(grani((u-vista*.34-vec2(.006,.105)*t)*vec2(1.,1.33),12.,.50)*1.2+grani((u+vista*.2-vec2(-.010,.060)*t)*vec2(1.,1.33),24.,.62)*.8)*smoothstep(.20,.36,y);
        }
        return c;
      }
      void main(){
        vec2 q=(vUv-.5)*MIS, lim=MIS*.5-abs(q); float o=min(lim.x,lim.y), sf=1.-fuoco;
        vec3 c=vec3(.004,.008,.016)+bordo*(.012+.016*vUv.y);
        if(acc>.0001){
          vec2 base=q*.904/(vec2(2.925,3.9)*(1.+.055*sf))+.5;
          vec2 v=(q-vO.xy)/max(vO.z,.5), raggio=vec2(.094,.052)*v/sqrt(.11+v*v);
          vec2 da=base-raggio*.20;
          // Nel riflesso sfocato basta una sola lettura della profondità.
          bool diretto=cameraPosition.y>0.;
          float z=diretto?marcia(da,raggio):1.-textureLod(fondo,base,0.).r;
          vec2 u=da+raggio*z;
          if(luogo==5 && diretto){
            float acqua=1.-smoothstep(.18,.295,u.y);
            u+=vec2(.0062*sin(104.*u.y+ora*2.3+u.x*9.),.0030*sin(171.*u.y-ora*1.9+u.x*16.))*acqua;
          }
          // Impronta stabile: nessun salto di mip fra due passi del raggio.
          float sfoca=exp2(sf*5.);
          vec2 gx=dFdx(base)*sfoca, gy=dFdy(base)*sfoca; vec3 foto=textureGrad(scena,u,gx,gy).rgb;
          if(diretto && fuoco>.01){
            vec2 v=corrente(u); float a=fract(ora*.21), b=fract(a+.5), k=abs(1.-2.*a), m=smoothstep(.0,.012,length(v))*fuoco;
            if(m>.001) foto=mix(foto,mix(textureGrad(scena,u-v*(a-.5),gx,gy).rgb,textureGrad(scena,u-v*(b-.5),gx,gy).rgb,k),m);
          }
          if(diretto) foto=mix(foto,anima(foto,u,z,raggio),fuoco);
          c=mix(c,foto*forza*(1.-.14*smoothstep(.24,.72,length(vUv-.5))),acc);
          vec2 uvO=(q+vec2(.055,.09-ombra.y)+vec2(.14,.28)*distacco)/(vec2(ombra.x,${ALTO.toFixed(2)})*(1.-.19*distacco))+.5;
          float om=textureLod(sagoma,uvO,6.+2.1*distacco).a*(1.-smoothstep(.44,.55,max(abs(uvO.x-.5),abs(uvO.y-.5))));
          c*=1.-.36*(1.-distacco)*om;
        }
        // La striscia di luce in basso rischiara il fondo dell'immagine.
        float su=q.y+MIS.y*.5;
        c=mix(c,c*(striscia*.75+.10),accesa*.80*exp(-su/.20)); c+=striscia*accesa*(.55*exp(-su/.10)+.14*exp(-su/.42));
        gl_FragColor=vec4(conNebbia(c,distance(vP,cameraPosition)*.6),1.); ${USCITA} }` });
    const pan = new T.Mesh(gPan, m), re = new T.Mesh(new T.BoxGeometry(w - .04, h - .04, .05), mRetro); pan.scale.set(w, h, 1); re.position.z = -.045; grp.add(pan, re); strisce.push(striscia(grp, w, h, g.led)); scura.add(grp); pannelli.push(m); tuttiQ[i].set(q.x, q.y, q.z, w / 2);
    const al = new T.Sprite(new T.SpriteMaterial({ map: alone, color: luce.clone(), blending: T.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0 })); al.position.copy(q).add(V(Math.sin(yaw) * .3, 0, Math.cos(yaw) * .3)); al.scale.set(w * 2.7, h * 1.9, 1); al.renderOrder = 3; scura.add(al); aloni.push(al.material);
  }
  PEZZI.forEach((g, i) => pannello(V(g.x, PN.y, g.z).addScaledVector(versore(g), -PN.dietro), g.yaw, PN.w, PN.h, g.luce, i, g));
  // ---------------------------------------------------------------- lo schermo in fondo, largo quanto la sala: orizzonte di ghiaccio e, sopra, l'apertura del sito
  const PARETE = { z: PAD.z1 + .35, w: 8.7, h: 4.16, y: 2.14 }, PEDANA = { h: .15, p: .62, z: PARETE.z + 2.05 };
  const tela = document.createElement("canvas"), segniT = new T.CanvasTexture(tela); segniT.premultiplyAlpha = true; segniT.minFilter = T.LinearMipmapLinearFilter; segniT.anisotropy = aniso; let pittore = null, dipinto = "", dipintoOra = -1;
  // il G7 di metallo è un filmato di tre secondi; se il telefono non lo fa partire, il G7 si disegna a linee
  const film = document.createElement("video"); film.muted = film.playsInline = true; film.preload = "auto"; film.src = FILE + "g7-metallo.mp4"; film.ariaHidden = "true"; film.tabIndex = -1; film.className = "film"; (CASA ? $(".galleria__palco") : document.body).append(film); let senzaFilm = false, scaldato = false; film.onerror = () => { senzaFilm = true; };
  const filmT = new T.VideoTexture(film); filmT.generateMipmaps = true; filmT.minFilter = T.LinearMipmapLinearFilter; filmT.anisotropy = aniso; let telaDi = -1, daPortare = false, vivo = 0;   // il filmato va dritto nella scena: passare dalla tela costa al telefono quattro volte tanto. telaDi: a che secondo è la tela già portata nella scena
  // l'iPhone scarica un filmato solo quando parte: lo si fa partire e fermare prima di arrivare allo schermo
  const scalda = () => { scaldato = true; film.play().then(() => { if (!apri) { film.pause(); film.currentTime = 0; } }).catch(() => {}); };
  const mParete = new T.ShaderMaterial({ uniforms: { ...U, acc: { value: 0 }, fuoco: { value: 0 }, apre: { value: 0 }, mis: { value: new T.Vector2(8.7, 4.16) }, dove: { value: new T.Vector4(0, 0, 1, 1) }, metallo: { value: 0 }, giro: { value: -1 }, sfondo: { value: tr.parete }, segni: { value: segniT }, filmato: { value: filmT }, vivo: { value: 0 }, dentro: { value: new T.Vector4(1, 1, 0, 0) } }, vertexShader: VSEMPLICE.replace("varying vec3 vP,vN;", "varying vec3 vP,vN,vO;").replace("vP=w.xyz;", "vP=w.xyz;vO=(cameraPosition-modelMatrix[3].xyz)*mat3(normalize(modelMatrix[0].xyz),normalize(modelMatrix[1].xyz),normalize(modelMatrix[2].xyz));"), fragmentShader: `
    varying vec2 vUv; varying vec3 vP,vO; uniform float acc,fuoco,apre,ora,metallo,giro; uniform vec2 mis; uniform vec4 dove; uniform sampler2D sfondo,segni,filmato; uniform float vivo; uniform vec4 dentro; ${NEBBIA}${RUMORE}
    vec3 morbido(vec2 p,float l){ vec2 o=exp2(l)*.42/vec2(1024.,1920.); return (textureLod(filmato,p+o*vec2(.4,1.),l).rgb+textureLod(filmato,p+o*vec2(-1.,.4),l).rgb+textureLod(filmato,p-o*vec2(.4,1.),l).rgb+textureLod(filmato,p-o*vec2(-1.,.4),l).rgb)*.25; }
    vec2 molle(vec2 x,vec2 l){ return l*x/(l+abs(x)); }
    float neve(vec2 p,float n,float t){ p*=n; p-=vec2(-.10,-.13)*n*t; vec2 i=floor(p),f=fract(p)-.5; float c=caso(i+n), e=caso(i.yx+n*1.7); vec2 o=vec2(c-.5,e-.5)*.62+vec2(sin(ora*.9+c*40.),0.)*.10; return smoothstep(.055+.05*e,.0,length(f-o))*step(.62,c); }
    void main(){ vec2 q=(vUv-.5)*mis, occhio=(q-vO.xy)/max(vO.z,1.); float sf=1.-fuoco, o=min(min(vUv.x,1.-vUv.x)*mis.x,min(vUv.y,1.-vUv.y)*mis.y), vetro=1.;
      vec2 z=(q*.965+molle(occhio*.55,vec2(.17,.06)))/(1.+.06*sf); float su=z.y+mis.y*.5-.84; vec2 u=vec2(z.x/10.4+.5,su/5.85+.395); vec3 c=texture2D(sfondo,u,sf*5.).rgb;
      // la luce sull'orizzonte si apre dal centro quando si apre la scritta, e intanto respira
      float larga=smoothstep(apre*1.7+.42,apre*1.7-.22,abs(q.x)/(mis.x*.5)), banda=exp(-su*su/.55); float fo=vago(vec2(u.x*5.-ora*.05,u.y*6.+ora*.015))*.65+vago(vec2(u.x*12.+ora*.07,u.y*13.))*.35;
      vec3 gh=vec3(.10,.34,.60); c=c*c*.55+c*1.05; c*=mix(1.,mix(.42,1.55,larga),banda); c+=gh*banda*larga*smoothstep(.30,.80,fo)*.22*exp(-pow(q.x/(mis.x*.42),2.));
      float t=ora; vec2 a=q+occhio*.5; float fi=neve(a,4.6,t*.6)*.4+neve(a+7.,2.7,t*.9)*.6; c+=vec3(.10,.17,.25)*fi*(.35+banda)*fuoco;
      vec2 s=(q-dove.xy)/dove.zw+.5; vec2 mo=mix(vec2(.03),vec2(.05,.14),metallo), lim=smoothstep(vec2(0.),mo,s)*smoothstep(vec2(0.),mo,1.-s); float li=lim.x*lim.y;
      if(li>0.){ vec2 fq=(s-.5)*dentro.xy+.5; float fb=step(0.,fq.x)*step(fq.x,1.); fb*=mix(1.,clamp(min(fq.x,1.-fq.x)/.16,0.,1.),dentro.z);
        vec4 t0=vec4(0.),t1=t0,t2=t0; vec3 k=vec3(0.);
        if(vivo<.999){ t0=texture2D(segni,s,sf*4.-.35); t1=textureLod(segni,s,3.4); t2=textureLod(segni,s,5.3); k=textureLod(segni,s,1.2).rgb; }
        if(vivo>.001){ float l1=3.4+dentro.w,l2=5.3+dentro.w; t0=mix(t0,vec4(texture2D(filmato,fq,sf*4.-.35).rgb*fb,fb),vivo); t1=mix(t1,vec4(morbido(fq,l1)*fb,fb),vivo); t2=mix(t2,vec4(morbido(fq,l2)*fb,fb),vivo); k=mix(k,textureLod(filmato,fq,1.2+dentro.w).rgb*fb,vivo); }
        // il filmato del G7 ha il suo buio attorno, che è blu: qui resta solo il metallo, che è grigio anche in ombra
        if(metallo>.5){ t0.a*=max(smoothstep(.15,.30,k.r),smoothstep(.045,.085,k.r)*(1.-smoothstep(.22,.42,(k.b-k.r)/(k.b+.02)))); t0.rgb*=step(.001,t0.a); t1.rgb*=smoothstep(.10,.34,t1.r); t2*=vec4(vec3(smoothstep(.12,.40,t2.r)),0.); }
        vec3 col=pow(clamp(t0.rgb/max(t0.a,.004),0.,1.),vec3(2.2)); c*=1.-.20*t2.a*li; c+=(t1.rgb*vec3(.30,.55,.85)*.30+t2.rgb*vec3(.20,.46,.85)*.42)*li; vec3 segno=col*mix(1.0,1.5,smoothstep(-.12,.0,col.r-col.b)); c=mix(c,segno,pow(t0.a,1.7)*li); float pg=(s.x-.5)*dove.z-(s.y-.5)*dove.w*.35-giro; c+=vec3(1.,1.08,1.2)*exp(-pg*pg/.05)*.75*pow(t0.a,1.7)*li; }
      c=c*acc*vetro+vec3(.0030,.0052,.0092)*(.5+.9*vUv.y)*vetro; gl_FragColor=vec4(conNebbia(c,distance(vP,cameraPosition)*.5),1.); ${USCITA} }` });
  const parete = new T.Mesh(gPan, mParete), retro = new T.Mesh(new T.BoxGeometry(1, 1, .09), mRetro); parete.position.set(0, PARETE.y, PARETE.z); retro.position.set(0, PARETE.y, PARETE.z - .055); scura.add(parete, retro); const base = new T.Group(); base.position.set(0, PARETE.y, PARETE.z); scura.add(base); const strisciaFondo = striscia(base, PARETE.w, PARETE.h, C("#4fa4ff")); tuttiQ[N].set(0, PARETE.y, PARETE.z, PARETE.w / 2);
  // due coppie di linee verticali ai lati dello schermo: la luce scende dal soffitto e lo sveglia
  const mLati = new T.ShaderMaterial({ uniforms: { ...U, scende: { value: 0 }, resta: { value: 0 } }, vertexShader: VSEMPLICE, fragmentShader: `varying vec3 vP; uniform float scende,resta; ${NEBBIA} void main(){ float y=vP.y/4.3, testa=1.-scende*1.35, a=smoothstep(testa-.02,testa+.05,y); float punta=exp(-pow((y-testa-.06)/.10,2.))*step(.001,scende)*(1.-smoothstep(.75,1.,scende)); gl_FragColor=vec4(conNebbia(mix(vec3(.010,.015,.024),vec3(1.5,2.1,2.7),a*mix(.75,.55,resta)+punta*.6),distance(vP,cameraPosition)*.5),1.); ${USCITA} }` });
  const lati = [-1, 1].flatMap((l) => [0, 1].map((k) => { const o = new T.Mesh(new T.BoxGeometry(.016, 4.3, .02), mLati); o.userData = [l, k]; o.position.set(0, 2.17, PARETE.z + .02); scura.add(o); return o; }));
  // pedana bassa sotto ai capi, con la doppia linea del logo sul bordo
  const mPedana = new T.ShaderMaterial({ uniforms: { ...U, corre: { value: 0 }, posti: { value: Array.from({ length: N }, () => new T.Vector2()) }, mis: { value: new T.Vector2(1, 1) } }, vertexShader: VSEMPLICE.replace("varying vec3 vP,vN;", "varying vec3 vP,vN,vL;").replace("vP=w.xyz;", "vP=w.xyz;vL=position*vec3(length(modelMatrix[0].xyz),length(modelMatrix[1].xyz),length(modelMatrix[2].xyz));"), fragmentShader: `
    varying vec3 vP,vN,vL; uniform float corre,parete; uniform vec2 posti[6],mis; ${NEBBIA}
    void main(){ vec3 N=normalize(vN), c=vec3(.0042,.0064,.0100)*(1.+parete*1.4); float x=vL.x/mis.x+.5;
      if(N.y>.5){ float d=.5-vL.z/${PEDANA.p.toFixed(2)}; c+=vec3(.05,.09,.14)*parete*d*d*.8; for(int i=0;i<6;i++){ vec2 e=vec2((vL.x-posti[i].x)/(mis.y*.42),(vL.z+.02)/.20); c+=vec3(.62,.82,1.)*posti[i].y*.55*exp(-dot(e,e)); } }
      if(N.z>.5){ float y=vL.y+${(PEDANA.h / 2).toFixed(3)}, on=smoothstep(corre*1.06,corre*1.06-.05,x)*smoothstep(0.,.10,x)*smoothstep(1.,.90,x), l=min(abs(y-.062),abs(y-.088)), w=max(fwidth(y),.0012); c+=vec3(1.15,1.65,2.15)*on*(1.-smoothstep(.0030,.0030+w,l))+vec3(.10,.22,.38)*on*exp(-l/.022)*.55; }
      gl_FragColor=vec4(conNebbia(c,distance(vP,cameraPosition)*.6),1.); ${USCITA} }` });
  const pedana = new T.Mesh(new T.BoxGeometry(1, 1, 1), mPedana); pedana.position.set(0, PEDANA.h / 2, PEDANA.z); scura.add(pedana);
  // un fascio basso dietro a ogni capo: sale dalla pedana e si perde in alto
  const mFascio = (() => { const c = document.createElement("canvas"); c.width = 128; c.height = 256; const x = c.getContext("2d"), d = x.createImageData(128, 256); for (let j = 0; j < 256; j++) for (let i = 0; i < 128; i++) { const y = 1 - j / 255, w = .10 + .36 * y, u = Math.abs((i + .5) / 128 - .5) / w, k = (j * 128 + i) * 4; d.data[k] = d.data[k + 1] = d.data[k + 2] = 255; d.data[k + 3] = 255 * Math.pow(Math.max(0, 1 - u * u), 1.6) * Math.pow(1 - y, 1.35) * liscio(y, 0, .03) * (.55 + .45 * Math.exp(-y * 5)); } x.putImageData(d, 0, 0); return new T.CanvasTexture(c); })();
  const fasci = PEZZI.map(() => { const o = new T.Mesh(gPan, new T.MeshBasicMaterial({ map: mFascio, color: C("#a9d4ff"), blending: T.AdditiveBlending, transparent: true, depthWrite: false, opacity: 0 })); o.renderOrder = 2; o.visible = false; scura.add(o); return o; });

  // notte fuori: cielo, neve, abeti
  const NOTTE = `const vec3 oriz=vec3(.049,.109,.204); uniform float mezzo;
    vec3 volta(vec3 d){ float y=max(d.y,0.); vec3 c=mix(oriz,vec3(.0075,.018,.047),smoothstep(0.,.55,y)); float n=vago(d.xz/(y+.22)*1.3)*.6+vago(d.xz/(y+.22)*3.1)*.4; c*=.80+.55*smoothstep(.35,.8,n); vec3 l=normalize(vec3(-.55,.42,-1.)); float m=max(dot(d,l),0.); return c+vec3(.10,.17,.28)*(pow(m,14.)*.35+pow(m,120.)*.5); }`;
  const volta = new T.Mesh(new T.SphereGeometry(80, 32, 20), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, uniforms: U, vertexShader: `varying vec3 vD; void main(){vD=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`, fragmentShader: `varying vec3 vD; ${RUMORE}${NOTTE} void main(){ gl_FragColor=vec4(volta(normalize(vD)),1.); ${USCITA} }` })); volta.renderOrder = -2; volta.frustumCulled = false; scura.add(volta);
  const CHIARORE = `uniform float led,fronte,parete,faro[3]; uniform vec3 faroC[3];
    vec3 chiarore(float z){ vec3 c=vec3(.60,.80,1.)*led*smoothstep(fronte-3.,fronte+1.,z)*.75; for(int i=0;i<3;i++){ float d=(z-faro[i])/4.2; c+=faroC[i]*exp(-d*d); } float e=(z-(${(PAD.z1 + 2).toFixed(1)}))/5.; return c+vec3(.42,.62,.85)*parete*exp(-e*e)*1.2; }`;
  const neve = new T.Mesh(new T.PlaneGeometry(150, 210), new T.ShaderMaterial({ uniforms: U, vertexShader: VSEMPLICE, fragmentShader: `varying vec3 vP; ${RUMORE}${NOTTE}${CHIARORE}
    void main(){ float d=distance(vP,cameraPosition), l=max(abs(vP.x)-mezzo,0.); vec2 q=vP.xz; float e=.35, h=vago(q*.35)*1.4+vago(q*1.1)*.45, hx=vago((q+vec2(e,0.))*.35)*1.4+vago((q+vec2(e,0.))*1.1)*.45; float om=clamp(.62+(h-hx)*1.5,.18,1.3);
      vec3 c=vec3(.113,.195,.315)*om+chiarore(vP.z)*(exp(-l/1.3)*.30+exp(-l/4.5)*.07)*(.55+.45*om); c+=vec3(.5,.7,1.)*step(.992,caso(floor(q*46.)))*exp(-d*.16)*.18; gl_FragColor=vec4(mix(oriz,c,exp(-max(d-6.,0.)*.030)),1.); ${USCITA} }` })); neve.rotation.x = -Math.PI / 2; neve.position.set(0, -.16, -44); scura.add(neve);
  const bosco = (() => {
    let s = 41; const c = () => (s = (s * 16807) % 2147483647) / 2147483647, P = [], meta = piccolo ? 210 : 330; let giri = 0;
    while (P.length < meta && giri++ < 16000) { const l = c() < .5 ? -1 : 1, fondo = c() < .16, q = fondo ? [(c() - .5) * 34, PAD.z1 - 7 - c() * 20] : [l * (2.5 + 24 * Math.pow(c(), 1.5)), 13 - c() * 112]; const h = 3.6 + 4.2 * c() + .09 * Math.abs(q[0]); if (P.some((o) => Math.hypot(o[0] - q[0], o[1] - q[1]) < 1.5 + .13 * h)) continue; P.push([q[0], q[1], h, Math.floor(c() * 4) + (c() < .5 ? .5 : 0), fondo ? 1 : 0]); }
    const g = new T.InstancedBufferGeometry(), b = new T.PlaneGeometry(1, 1); g.index = b.index; g.setAttribute("position", b.attributes.position); g.setAttribute("uv", b.attributes.uv); g.setAttribute("a", new T.InstancedBufferAttribute(new Float32Array(P.flatMap((p) => p.slice(0, 4))), 4)); g.setAttribute("f", new T.InstancedBufferAttribute(new Float32Array(P.map((p) => p[4])), 1)); g.instanceCount = P.length;
    const m = new T.ShaderMaterial({ alphaToCoverage: true, side: T.DoubleSide, uniforms: { ...U, t: { value: tr.abeti } }, vertexShader: `attribute vec4 a; attribute float f; varying vec2 vUv; varying vec3 vP; varying float vT; uniform float mezzo;
      void main(){ vec3 p=vec3(a.x+sign(a.x)*mezzo*(1.-f),-.30,a.y); vec2 v=normalize(cameraPosition.xz-p.xz+1e-3); float w=a.z*.515, sp=step(.4,fract(a.w)); p+=vec3(v.y,0.,-v.x)*position.x*w; p.y+=uv.y*a.z*1.03; vUv=vec2((floor(a.w)+mix(uv.x,1.-uv.x,sp))*.25,uv.y); vP=p; vT=.62+.5*fract(a.x*7.3+a.y); gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }`, fragmentShader: `
      varying vec2 vUv; varying vec3 vP; varying float vT; uniform sampler2D t; ${RUMORE}${NOTTE}${CHIARORE}
      void main(){ vec4 q=texture2D(t,vUv); float a=clamp((q.a-.42)/max(fwidth(q.a),.02)+.5,0.,1.); if(a<.3) discard; float d=distance(vP,cameraPosition), l=max(abs(vP.x)-mezzo,0.);
        vec3 c=q.rgb*vT*(vec3(.62,.78,1.)*.83+chiarore(vP.z)*exp(-l/3.2)*exp(-max(vP.y,0.)/3.4)*1.5); gl_FragColor=vec4(mix(oriz*.92,c,exp(-max(d-5.,0.)*.025)),a); ${USCITA} }` });
    const o = new T.Mesh(g, m); o.frustumCulled = false; scura.add(o); return o;
  })();
  const fiocchi = (() => {
    const n = piccolo ? 900 : 1700, a = new Float32Array(n * 4); let s = 5; const c = () => (s = (s * 16807) % 2147483647) / 2147483647; for (let i = 0; i < n * 4; i++) a[i] = c();
    const g = new T.BufferGeometry(); g.setAttribute("position", new T.BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute("d", new T.BufferAttribute(a, 4));
    const m = new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { ...U, px: { value: 1 } }, vertexShader: `attribute vec4 d; varying float vA; varying vec3 vC; uniform float ora,px,mezzo; ${CHIARORE}
      void main(){ float l=d.x<.5?-1.:1., x=fract(d.x*2.); vec3 p; p.x=l*(mezzo+.35+11.*x*x)+sin(ora*.5+d.w*40.)*.22; p.y=mod(d.y*8.4-ora*(.42+.34*d.w),8.4)-.2; float z0=cameraPosition.z+1.; p.z=z0-mod(z0-d.z*34.+ora*.12,34.)+cos(ora*.37+d.w*23.)*.2;
        vec4 v=viewMatrix*vec4(p,1.); gl_Position=projectionMatrix*v; float z=-v.z; vA=smoothstep(.6,2.2,z)*smoothstep(33.,18.,z)*(.45+.55*d.w); vC=vec3(.43,.58,.77)+chiarore(p.z)*exp(-(abs(p.x)-mezzo)/2.6)*.55; gl_PointSize=clamp(px*(.024+.034*d.w*d.w)/z,1.3,20.); }`, fragmentShader: `varying float vA; varying vec3 vC; void main(){ float r=length(gl_PointCoord-.5); gl_FragColor=vec4(vC,vA*smoothstep(.5,.12,r)); ${USCITA} }` });
    const p = new T.Points(g, m); p.frustumCulled = false; p.renderOrder = 0; scura.add(p); return m;
  })();

  // vetri: brina che cresce dove passi, riflessi calcolati dei pannelli e delle linee
  const mVetro = new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, premultipliedAlpha: true, uniforms: { ...U, piume: { value: tr.piume }, gelo: { value: 0 }, quadri: { value: quadri }, tinte: { value: tinte } }, vertexShader: VSEMPLICE, fragmentShader: `
    varying vec3 vP,vN; uniform sampler2D piume; uniform float gelo,mezzo; uniform vec4 quadri[4]; uniform vec3 tinte[4]; ${NEBBIA}${RUMORE}${CHIARORE}
    void main(){ vec3 v=vP-cameraPosition; float d=length(v); v/=d; bool fondo=abs(vN.z)>.5; vec3 N=fondo?vec3(0.,0.,1.):vec3(-sign(vP.x),0.,0.);
      float s=fondo?(vP.x/mezzo*.5+.5)*2.:(vP.z-(${PAD.z1.toFixed(2)}))/${PAD.passo.toFixed(1)}; float i=floor(s); vec2 q=vec2(fract(s),vP.y/${PAD.h.toFixed(1)}); if(caso(vec2(i+3.,sign(vP.x)+4.))>.5) q.x=1.-q.x;
      vec2 gx=vec2(dFdx(s),dFdx(q.y)), gy=vec2(dFdy(s),dFdy(q.y)); vec3 b=textureGrad(piume,q,gx,gy).rgb;
      float cresce=gelo*mix(.62,1.12,smoothstep(26.,5.,d))+(vago(vP.zy*.9+i)-.5)*.12, op=smoothstep(b.r-.03,b.r+.10,cresce)*b.b, vivo=exp(-pow((b.r-cresce)*13.,2.))*b.b*step(.02,gelo)*step(gelo,.995);
      vec3 lume=vec3(.045,.082,.150)+chiarore(vP.z)*mix(.46,.70,q.y)*.62; vec3 br=b.g*b.g*lume*1.35+b.g*lume*.22+vec3(.35,.62,1.)*vivo*.5;
      vec3 R=reflect(v,N), rif=vec3(0.); for(int k=0;k<4;k++){ float t=(quadri[k].z-vP.z)/min(R.z,-1e-3); vec3 h=vP+R*t; float m=.10+t*.030; rif+=tinte[k]*.50*step(0.,t)*smoothstep(quadri[k].w+m,quadri[k].w-m,abs(h.x-quadri[k].x))*smoothstep(1.95+m,1.95-m,abs(h.y-quadri[k].y)); }
      if(R.y>.001){ float t=(${(PAD.h - .04).toFixed(2)}-vP.y)/R.y; vec3 h=vP+R*t; float m=.03+t*.010; rif+=vec3(.62,.84,1.1)*led*smoothstep(fronte-1.,fronte,h.z)*smoothstep(.022+m,.0,abs(abs(h.x)-${PAD.led}*mezzo/${PAD.x}))*step(${PAD.z1.toFixed(2)},h.z); }
      float F=.045+.955*pow(1.-abs(dot(v,N)),4.5); float a=clamp(op*.80+F*.30*(1.-op)+.04,0.,1.); vec3 c=br*op+rif*min(F,.55)*(1.-op*.75)+vec3(.0016,.003,.006)*(1.-op); float fo=exp(-d*fitta*.7); gl_FragColor=vec4(c*fo+nebbia*(1.-fo)*a,a); ${USCITA} }` });
  const vetri = [-1, 1].map((l) => { const o = new T.Mesh(new T.PlaneGeometry(PAD.z0 - PAD.z1, PAD.h), mVetro); o.rotation.y = -l * Math.PI / 2; o.position.set(l * PAD.x, PAD.h / 2, (PAD.z0 + PAD.z1) / 2); o.renderOrder = 1; o.frustumCulled = false; scura.add(o); return o; });
  const vetroF = new T.Mesh(new T.PlaneGeometry(PAD.x * 2, PAD.h), mVetro); vetroF.position.set(0, PAD.h / 2, PAD.z1); vetroF.renderOrder = 1; scura.add(vetroF);

  // capi: foto vera del capo su una superficie in rilievo, ricamo e maglia aggiunti da vicino
  const proiezione = (() => { const R = ["Pochi segni,", "fatti bene."], c = document.createElement("canvas"), x = c.getContext("2d"), f = '600 170px "Crimson Text"'; x.font = f; c.width = Math.ceil(Math.max(...R.map((t) => x.measureText(t).width))) + 60; c.height = 400; x.font = f; x.fillStyle = "#fff"; x.textAlign = "center"; R.forEach((t, i) => x.fillText(t, c.width / 2, 158 + i * 176)); const t = new T.CanvasTexture(c); t.anisotropy = aniso; return [t, c.width / c.height]; })();
  function capo(n, d) {
    const w = d.px, h = 1280, lato = d.alto ? d.alto / 520 / .90625 : 1;
    const m = new T.ShaderMaterial({ transparent: true, side: T.DoubleSide, uniforms: { ...U, foto: { value: tr[n] }, logo: { value: d.logo ? tr[d.logo] : VUOTO }, trama: { value: tr.maglia }, dove: { value: d.petto ? new T.Vector4((6 + d.petto[0] * (w - 12)) / w, 1 - (6 + d.petto[1] * (h - 12)) / h, lato, 1) : new T.Vector4(9, 9, 1, 0) }, rap: { value: w / h }, guad: { value: d.guadagno }, chiave: { value: V(0, 4, 0) }, cLuce: { value: C("#fff") }, cBordo: { value: C("#fff") }, avanti: { value: V(0, 0, 1) }, amb: { value: .1 }, vis: { value: 1 }, fitto: { value: n === "maglione" ? 17 : 30 }, proi: { value: n === "maglione" ? proiezione[0] : VUOTO }, dProi: { value: new T.Vector4(9, 9, 1, 1) }, kProi: { value: 0 }, stoffa: { value: V(0, 0, 0) } }, vertexShader: `
      varying vec2 vUv; varying vec3 vP,vN; uniform vec3 stoffa;
      void main(){
        vec3 p=position;
        float orlo=1.-smoothstep(.0,.37,uv.y), manica=smoothstep(.22,.38,abs(p.x))*(1.-smoothstep(.68,.90,uv.y));
        float peso=max(orlo,.74*manica);
        p.y+=peso*stoffa.y;
        p.z+=peso*(stoffa.y*.72-p.x*stoffa.z)+.012*stoffa.x*(1.-smoothstep(.08,.31,abs(p.x)));
        float fase=p.x*21.+uv.y*9., falda=(1.-smoothstep(.15,.75,uv.y))*clamp(stoffa.y*-2.+abs(stoffa.z)*1.2,-.35,.35); p.z+=falda*.030*sin(fase);
        vec4 w=modelMatrix*vec4(p,1.); vP=w.xyz; vUv=uv;
        vN=normalize(mat3(modelMatrix)*normalize(normal-vec3(falda*.63*cos(fase),0.,0.))); gl_Position=projectionMatrix*viewMatrix*w;
      }`, fragmentShader: `
      varying vec2 vUv; varying vec3 vP,vN; uniform sampler2D foto,logo,trama,proi; uniform vec4 dove,dProi; uniform float kProi; uniform vec3 stoffa; uniform float rap,guad,amb,vis,fitto; uniform vec3 chiave,cLuce,cBordo,avanti; ${NEBBIA}
      void main(){ vec4 t=texture2D(foto,vUv); float a=smoothstep(.12,.8,t.a)*vis; if(a<.01) discard; vec3 N=normalize(vN), Vv=normalize(cameraPosition-vP); if(!gl_FrontFacing) N=-N;
        vec2 um=vUv*vec2(rap,1.)*fitto; float k=1.-smoothstep(.012,.10,length(fwidth(um))); vec3 tx=texture2D(trama,um).rgb;
        vec3 alb=t.rgb*guad; alb*=mix(1.,.42+1.0*tx.b,k*.85); vec3 dx=normalize(cross(vec3(0,1,0),avanti)); N=normalize(N+(dx*(tx.r-.5)+vec3(0,1,0)*(tx.g-.5))*k*1.3);
        vec2 l=(vUv-dove.xy)*vec2(rap,1.)/dove.z+.5; float filo=0.; 
        if(dove.w>.5&&l.x>-.1&&l.x<1.1&&l.y>-.1&&l.y<1.1){ vec4 q=texture2D(logo,l); float o=texture2D(logo,l+vec2(-.010,.014),2.5).a; filo=smoothstep(.25,.75,q.a); alb*=1.-.62*o*(1.-filo);
          float lu=dot(q.rgb,vec3(.3,.6,.1)); vec2 gr=vec2(dFdx(lu),dFdy(lu)); alb=mix(alb,q.rgb*(.62+.75*lu),filo); N=normalize(mix(N,normalize(N+dx*(lu-.55)*.9),filo)); }
        vec3 L=normalize(chiave-vP), H=normalize(L+Vv); float dif=max(0.,(dot(N,L)+.22)/1.22), nv=max(dot(N,Vv),0.);
        float piega=clamp(1.-dot(N,avanti),0.,1.), taglio=smoothstep(.46,.96,piega), lustro=pow(max(dot(N,H),0.),mix(9.,26.,filo))*mix(.028,.30,filo);
        // Riflesso radente sui fili, luce diffusa dello schermo sui fianchi.
        float costa=pow(1.-clamp(nv,0.,1.),5.), fianco=smoothstep(.16,.50,abs(vUv.x-.5));
        vec3 c=alb*(cLuce*dif*1.55+amb*mix(cLuce,cBordo,.5))+lustro*cLuce;
        c+=cBordo*((.047+.95*alb)*taglio+.17*costa+(.035+.38*alb)*(.66*piega+.52*fianco)*(1.-filo));
        if(stoffa.x>0.){
          // Controluce sui fianchi, luce più larga sul ricamo.
          float radente=1.-clamp(dot(normalize(vN),Vv),0.,1.);
          float bordo=smoothstep(.32,.91,radente)*(.53+.47*fianco)+.12*(1.-smoothstep(.0,.041,vUv.y));
          vec3 cotone=alb*cLuce*(.25+1.29*dif)+cLuce*lustro*(.52-.26*filo);
          cotone+=cBordo*(.015*fianco+.17*bordo+.05*radente*radente)*(1.-filo);
          c=mix(c,cotone,stoffa.x);
        }
        if(kProi>.001){ vec2 pr=(vUv-dProi.xy)*vec2(rap,1.)/dProi.zw+.5; if(all(greaterThan(pr,vec2(0.)))&&all(lessThan(pr,vec2(1.)))){ float s=texture2D(proi,pr).a, ab=texture2D(proi,pr,4.).a; c+=vec3(.86,.94,1.)*(s*(.30+.85*tx.b)*(.45+.75*dif)+ab*.05)*kProi; } }
        gl_FragColor=vec4(conNebbia(c,distance(vP,cameraPosition)*.6),a); ${USCITA} }` });
    const o = new T.Mesh(geo[n], m); o.scale.setScalar(ALTO); o.renderOrder = 2; return o;
  }
  for (const g of PEZZI) { g.capo = capo(g.n, g); g.capo.position.set(g.x, YC, g.z); g.capo.rotation.y = g.yaw; scura.add(g.capo); const a = versore(g), lx = V(Math.cos(g.yaw), 0, -Math.sin(g.yaw)); g.capo.material.uniforms.chiave.value = V(g.x, YC, g.z).addScaledVector(a, 3.1).addScaledVector(lx, 1.7).add(V(0, 2.3, 0)); g.capo.material.uniforms.avanti.value = a; }

  // nomi sul pavimento
  function scritta(testo, font, colore, spazio = 0) {
    const c = document.createElement("canvas"), x = c.getContext("2d"), H = 256; x.font = font.replace("%", 230); if ("letterSpacing" in x) x.letterSpacing = spazio + "px"; const w = Math.ceil(x.measureText(testo).width) + 40; c.width = w; c.height = H; x.font = font.replace("%", 230); if ("letterSpacing" in x) x.letterSpacing = spazio + "px"; x.fillStyle = colore; x.textBaseline = "alphabetic"; x.fillText(testo, 20, 212); const t = new T.CanvasTexture(c); t.anisotropy = aniso; t.generateMipmaps = true; t.minFilter = T.LinearMipmapLinearFilter; return [t, w / H];
  }
  // polvere nella luce
  const polvere = (() => {
    const n = piccolo ? 160 : 300, a = new Float32Array(n * 4); let s = 9; const c = () => (s = (s * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < n; i++) a.set([(c() - .5) * 7, c() * 4 + .1, c() * 30, c()], i * 4);
    const g = new T.BufferGeometry(); g.setAttribute("position", new T.BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute("d", new T.BufferAttribute(a, 4));
    const m = new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { ...U, px: { value: 1 } }, vertexShader: `attribute vec4 d; varying float vA; varying vec3 vC; uniform float ora,px; uniform float faro[3]; uniform vec3 faroC[3];
      void main(){ vec3 p=d.xyz; float f=d.w*6.283, z0=cameraPosition.z+1.; p.z=z0-mod(z0+d.z,30.); p+=vec3(sin(ora*.13+f*3.),sin(ora*.17+f*5.),cos(ora*.11+f*7.))*.35; vec4 v=viewMatrix*vec4(p,1.); gl_Position=projectionMatrix*v; float z=-v.z;
        vC=vec3(.072,.129,.19); for(int i=0;i<3;i++){ float q=(p.z+.5-faro[i])/3.2; vC+=faroC[i]*.8*exp(-q*q); }
        vA=smoothstep(.9,2.4,z)*smoothstep(15.,5.,z)*(.35+.65*fract(d.w*17.)); gl_PointSize=clamp(px*(.012+.014*fract(d.w*31.))/z,1.,14.); }`, fragmentShader: `varying float vA; varying vec3 vC; void main(){ float r=length(gl_PointCoord-.5); gl_FragColor=vec4(vC*vA*.8*smoothstep(.5,.05,r),1.); ${USCITA} }` });
    const p = new T.Points(g, m); p.frustumCulled = false; p.renderOrder = 4; scura.add(p); return m;
  })();

  // tutti i capi insieme, davanti alla parete in fondo
  const fila = PEZZI.map((g) => { const o = capo(g.n, g); o.visible = false; scura.add(o); return o; });
  // Il capo scelto: un filo di luce che ne segue la sagoma, a poca distanza dal bordo.
  const contorni = fila.map((o, i) => {
    const g = PEZZI[i], rap = g.px / 1280, L = .34, m = new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { foto: { value: tr[g.n] }, ora: U.ora, vis: { value: 0 }, lume: { value: C(g.sport ? "#ff9d2e" : "#3db4ff") } }, vertexShader: `varying vec2 vP; void main(){ vP=(uv-.5)*vec2(${(rap + L).toFixed(4)},${(1 + L).toFixed(4)}); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`, fragmentShader: `
      varying vec2 vP; uniform sampler2D foto; uniform float ora,vis; uniform vec3 lume;
      float pieno(vec2 p,float l){ vec2 u=p/vec2(${rap.toFixed(4)},1.)+.5; vec2 d=step(vec2(.004),u)*step(u,vec2(.996)); return textureLod(foto,clamp(u,.004,.996),l).a*d.x*d.y; }
      void main(){ float l=max(0.,log2(fwidth(vP.y)*1280.)), dentro=0., fuori=0., alone=0.;
        for(int i=0;i<28;i++){ float a=float(i)*.2244; vec2 d=vec2(cos(a),sin(a)); dentro=max(dentro,pieno(vP+d*.020,l)); fuori=max(fuori,pieno(vP+d*.038,l)); if(i%2==0) alone+=pieno(vP+d*.085,5.)+pieno(vP+d*.040,5.); }
        alone/=28.; float filo=smoothstep(.25,.75,fuori)*(1.-smoothstep(.25,.75,dentro)), giro=atan(vP.x,vP.y)-ora*1.5, lampo=pow(.5+.5*cos(giro),8.);
        float a=max(filo,alone*(.34+.30*lampo)); gl_FragColor=vec4(lume*(.95+1.6*lampo*filo),a*vis); ${USCITA} }` });
    const q = new T.Mesh(gPan, m); q.scale.set(rap + L, 1 + L, 1); q.position.z = -.02; q.renderOrder = 1; q.visible = false; o.add(q); return q;
  });

  // ---------------------------------------------------------------- frasi: lettere con spessore che si alzano dal pavimento
  const INCL = 54 * Math.PI / 180, STRATI = 9, gLet = (() => { const P = [], Q = [], S = [], I = []; for (let k = 0; k < STRATI; k++) { const f = 1 - k / (STRATI - 1), b = k * 4; P.push(-.5, 0, 0, .5, 0, 0, .5, 1, 0, -.5, 1, 0); Q.push(0, 0, 1, 0, 1, 1, 0, 1); S.push(f, f, f, f); I.push(b, b + 1, b + 2, b, b + 2, b + 3); } const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(P, 3)); g.setAttribute("uv", new T.Float32BufferAttribute(Q, 2)); g.setAttribute("s", new T.Float32BufferAttribute(S, 1)); g.setIndex(I); return g; })();
  const ELEG = '600 %px "Crimson Text"', FORTE = 'italic 900 %px "Montserrat"', AVORIO = [C("#f6f3ea"), C("#33567f")], INCH = [C("#0a1226"), C("#31486b")];
  const BASSO = { value: -9 };   // sul telefono le lettere svaniscono prima di finire sotto il tasto «Avvisami»
  function frase(sezione, righe, font, [fronte, fianco], luce = 1) {
    const G = new T.Group(); G.visible = false; scura.add(G);
    const R = righe.map((testo) => { const [t, rap] = scritta(testo, font, "#fff", font === FORTE ? -6 : 0), m = new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { t: { value: t }, vis: { value: 0 }, fronte: { value: fronte }, fianco: { value: fianco }, luce: { value: luce }, basso: BASSO }, vertexShader: `attribute float s; varying vec2 vUv; varying float vS; varying vec2 vY; void main(){ vUv=uv; vS=s; vec3 p=position; p.z-=s*.11; gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.); vY=(projectionMatrix*modelViewMatrix*vec4(0.,0.,0.,1.)).yw; }`, fragmentShader: `
      varying vec2 vUv; varying float vS; varying vec2 vY; uniform sampler2D t; uniform vec3 fronte,fianco; uniform float vis,luce,basso; void main(){ float a=texture2D(t,vUv).a*smoothstep(basso-.01,basso+.05,vY.x/vY.y); vec3 c=vS<.01?fronte*(.90+.22*vUv.y):fianco*(1.-.62*vS); gl_FragColor=vec4(c*luce,a*vis); ${USCITA} }` });
      const o = new T.Mesh(gLet, m); o.renderOrder = 5; o.frustumCulled = false; G.add(o); return { o, m, rap }; });
    return { G, R, sezione, stretto: font === ELEG };
  }
  // nomi dei capi: lettere in piedi ai piedi dello schermo, si accendono per ultime
  for (const g of PEZZI) { const F = frase(0, [g.nome], g.sport ? FORTE : '900 %px "Montserrat"', AVORIO), q = F.R[0]; g.scritta = F.G; g.targa = q; q.o.rotation.x = -Math.PI / 2 + 62 * Math.PI / 180; F.G.rotation.y = g.yaw; }
  const FR = {
    grande: frase(1, ["Perché il", "nostro logo", "è così piccolo?"], ELEG, AVORIO), polo: frase(2, ["Un segno solo."], ELEG, AVORIO), tshirt: frase(3, ["Il G7."], ELEG, INCH), maglione: frase(4, ["O il lupo."], ELEG, AVORIO),
    gridare: frase(6, ["Non serve gridare."], ELEG, AVORIO), sport: frase(7, ["Tranne quando", "fai sport."], FORTE, AVORIO), oro: frase(8, ["Il G7, in grande."], FORTE, AVORIO), spalle: frase(9, ["Il nome, sul petto."], FORTE, AVORIO), verticale: frase(10, ["O lungo il fianco."], FORTE, AVORIO), scegli: frase(11, ["Scegli il tuo."], ELEG, AVORIO) };
  // mette la frase a terra dove cade lo sguardo: y = altezza sullo schermo (-1 in basso), parte = quanto è larga
  function posa(F, c, m, fov, y, parte, massimo = 9) {
    const t = Math.tan(fov * Math.PI / 360), d = V(m[0] - c[0], m[1] - c[1], m[2] - c[2]).normalize(), dx = V(-d.z, 0, d.x).normalize(), su = V(0, 0, 0).crossVectors(dx, d), g = d.clone().addScaledVector(su, t * y), k = c[1] / Math.max(.02, -g.y), P = V(c[0], c[1], c[2]).addScaledVector(g, k);
    const h = Math.min(massimo, parte * 2 * k * t * asp / Math.max(...F.R.map((q) => q.rap))); F.G.position.set(P.x, .012, P.z); F.G.rotation.y = Math.atan2(c[0] - P.x, c[2] - P.z);
    let dist = Math.hypot(c[0] - P.x, c[2] - P.z); const primo = dist; for (let i = F.R.length - 1; i >= 0; i--) { const q = F.R[i]; q.o.position.set(0, 0, primo - dist); q.o.scale.set(h * q.rap, h, h); const a = h * (F.stretto ? .84 : 1.02); dist = (dist + a * Math.cos(INCL)) * c[1] / Math.max(.3, c[1] - a * Math.sin(INCL)); }
  }
  FR.grande.via = [23.2, 24.3]; FR.polo.via = [32.4, 33.5]; FR.tshirt.via = [47.4, 48.5]; FR.maglione.via = [60.4, 61.2]; FR.gridare.via = [80.0, 80.9]; FR.sport.via = [87.0, 88.2]; FR.oro.via = [94.3, 95.4]; FR.spalle.via = [109.5, 110.6]; FR.verticale.via = [124.7, 125.8];   // spariscono prima che la telecamera ci passi sopra o che arrivi la maglia
  function alzate(p) { for (const k in FR) { const F = FR[k], v = sez[F.sezione].v * (F.via ? 1 - liscio(p, ...F.via) : 1); F.G.visible = v > .002; if (F.G.visible) F.R.forEach((q, i) => { const x = clamp(v * (1 + .16 * (F.R.length - 1)) - i * .16), e = 1 - Math.pow(1 - x, 3); q.o.rotation.x = -Math.PI / 2 + INCL * e; q.m.uniforms.vis.value = tra(x, 0, .45); }); } }

  // ---------------------------------------------------------------- il lupo di punti e la porta a forma di lupo
  const porta = new T.Scene(), camP = new T.PerspectiveCamera(40, 1, .004, 30), lupo = new T.Group(); porta.add(lupo);
  const largaT = new T.DataTexture(Uint16Array.from(new Int16Array(largaB), (x) => T.DataUtils.toHalfFloat(x / 65534)), 192, 192, T.RedFormat, T.HalfFloatType); largaT.minFilter = largaT.magFilter = T.LinearFilter; largaT.needsUpdate = true;
  const UP = { larga: { value: largaT }, ora: U.ora, apre: { value: 0 }, acceso: { value: 0 }, velo: { value: 1 }, ritira: { value: 0 }, fessura: { value: tr.fessura }, chiarore: { value: tr.chiarore }, muro: { value: tr.muro }, forma: { value: 0 }, scoppio: { value: 0 }, px: { value: 1 }, dito: { value: V(9, 9, 0) }, vis: { value: 1 }, luceSu: { value: 1 }, copre: { value: 9 } };
  // una parete di cemento con spessore, tagliata a forma di lupo: dietro c'è la luce, poi la sala
  const buco = new T.Mesh(new T.PlaneGeometry(24, 24), new T.ShaderMaterial({ transparent: true, premultipliedAlpha: true, depthTest: false, depthWrite: false, uniforms: UP, vertexShader: `varying vec2 vQ; varying vec3 vC; void main(){vQ=position.xy;vC=(inverse(modelViewMatrix)*vec4(0.,0.,0.,1.)).xyz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`, fragmentShader: `
    varying vec2 vQ; varying vec3 vC; uniform sampler2D fessura,larga,chiarore,muro; uniform float apre,acceso,velo,ritira,ora,luceSu,copre; ${RUMORE}
    const float SP=.20; float LAB;
    float bordo(vec2 p){ vec2 u=p/1.33473+.5, uc=clamp(u,0.,1.); float w=texture2D(larga,uc).r, s=mix((texture2D(fessura,uc).g-.5)*.10,w,smoothstep(.034,.046,abs(w))); return s-length(max(abs(u-.5)-.5,0.))*1.33+apre; }
    float smusso(float z){ float k=1.-min(z/LAB,1.); return LAB*(1.-sqrt(max(0.,1.-k*k))); }
    vec3 pietra(vec2 p){ return texture2D(muro,p/1.9+vec2(.5,-.126)).rgb; }
    void main(){
      LAB=mix(.009,.036,clamp(apre*8.,0.,1.)); vec2 q=vQ, sl=(q-vC.xy)/vC.z; float s0=bordo(q), aa=max(fwidth(s0),.0006); vec3 gh=vec3(.17,.40,1.), chiaro=vec3(.62,.85,1.);
      vec4 lu=texture2D(chiarore,q*(.5/(.5+apre*.8))/2.66946+.5); float E=lu.r*lu.r, R=lu.g*lu.g, cuore=lu.b*lu.b;
      float polv=.72+.56*vago(q*2.6+vec2(ora*.05,-ora*.09))*vago(q*6.1-vec2(ora*.07,ora*.04))*2.;
      // faccia davanti: la luce striscia sul cemento
      vec2 h=vec2(.012,0.); vec2 v=vec2(bordo(q+h.xy)-s0,bordo(q+h.yx)-s0); v/=length(v)+1e-4; vec3 m=pietra(q); float d=max(-s0-LAB,0.);
      float cade=1.05*exp(-d/.022)+.42*exp(-d/.085)+.15*exp(-d/.26), rilievo=clamp(1.+dot((m.gb-.5)*2.,v)*2.6,.0,2.6), tono=m.r*m.r*2.3;
      vec3 c=mix(gh,chiaro,.65*exp(-d/.028))*tono*rilievo*cade*.60*acceso+vec3(.0022,.0032,.0052)*tono*(.35+.65*acceso);
      float a=1.;
      if(s0+LAB>-aa){
        float z=0., zp=0., hp=s0+LAB, k=1.; bool preso=false;
        if(s0<length(sl)*SP+.004) for(int i=1;i<=13;i++){ float f=float(i)/13.; z=SP*f*sqrt(f); k=bordo(q+sl*z)+smusso(z); if(k<0.){ z=mix(zp,z,clamp(hp/(hp-k),0.,1.)); preso=true; break; } zp=z; hp=k; }
        vec2 P=q+sl*z; float sP=bordo(P); vec2 g=vec2(bordo(P+h.xy)-sP,bordo(P+h.yx)-sP); g/=length(g)+1e-4; vec2 g2=g*g;
        // Il bordo del taglio resta in pietra a porta chiusa.
        vec3 t1=texture2D(muro,vec2(z,P.y)/1.1).rgb, t2=texture2D(muro,vec2(P.x,z)/1.1).rgb; float tl=dot(vec2(t1.r,t2.r),g2); float pr=z/SP, lab=1.-smoothstep(LAB*.35,LAB*1.15,z);
        float spigolo=(z-LAB*.75)/(LAB*.55);
        vec3 lato=mix(gh,chiaro,.25+.5*pr)*tl*tl*2.6*(.20+.95*pr*pr+.42*lab)*acceso+chiaro*exp(-spigolo*spigolo)*.55*acceso;
        if(preso && apre>0.){
          // Due labbri lucidi, strati traslucidi e piccole fratture dentro il ghiaccio.
          vec2 fibre=P*vec2(16.,21.)+vec2(z*12.,-z*8.);
          float grana=vago(fibre), vena=abs(vago(fibre*2.3)+.26*grana-.61);
          float crepa=1.-smoothstep(.003,.032,vena);
          float vetta=clamp(dot(g,vec2(-.64,.77))+.6*(grana-.5),0.,1.);
          float strato=pr+.22*(tl-.56)+.055*(grana-.5);
          float coste=exp(-abs(strato-.14)/.021)+exp(-abs(strato-.94)/.027);
          vec3 ghiaccio=mix(vec3(.016,.064,.16),vec3(.21,.60,.92),pr*pr)*(.53+.84*grana);
          ghiaccio+=vec3(.12,.48,.83)*exp(-abs(strato-.76)/.15)*(.30+.54*vetta);
          ghiaccio+=vec3(.72,.94,1.)*(coste*(.44+vetta)+lab*(.12+vetta*vetta)+crepa*(.055+.16*pr));
          lato=mix(lato,ghiaccio*acceso,smoothstep(0.,.042,apre));
        }
        // oltre il taglio: prima luce piena con i tratti del lupo in pietra scura, poi si dirada dal centro
        vec2 B=q+sl*SP; float sB=bordo(B); vec2 Bt=q+sl*SP*.45; vec2 ut=Bt/1.33473+.5; float occ=exp(-dot(vec2(abs(Bt.x)-.125,Bt.y-.045)/vec2(.105,.085),vec2(abs(Bt.x)-.125,Bt.y-.045)/vec2(.105,.085))), naso=exp(-dot(vec2(Bt.x,Bt.y+.235)/vec2(.12,.13),vec2(Bt.x,Bt.y+.235)/vec2(.12,.13)));
        float via=smoothstep(0.,1.,clamp(ritira*2.1-1.1*max(occ,naso*.62),0.,1.))*.034, tr=(texture2D(fessura,clamp(ut,0.,1.)).b-.5)*.12+via, at=max(fwidth(tr),.0008), aperto=smoothstep(-at,at,tr);
        float x=1.-velo, pieno=clamp(1.-x*(1.02+6.2*max(sB-apre,0.)),0.,1.); pieno*=pieno*(3.-2.*pieno);
        vec3 lampo=mix(vec3(.42,.86,1.7),vec3(1.75,2.05,2.4),clamp(cuore*1.55-.18,0.,1.))*(.8+.35*cuore)*acceso*mix(vec3(.10,.26,.62),vec3(1.),pieno);
        float orla=exp(-max(sB,0.)/mix(.009,.028,velo))*.5*acceso; float pietraT=1.-aperto;
        vec3 fondo=mix(vec3(.010,.016,.028)*acceso+lampo*exp(min(tr,0.)/.0035)*.16,lampo,aperto); float af=mix(pieno,1.,pietraT*(1.-smoothstep(.42,.64,ritira))); vec3 oltre=fondo*af+mix(gh,chiaro,.4)*orla*(1.-af);
        float passa=preso?0.:smoothstep(-aa,aa*1.5,sB); vec3 dentro=mix(lato,oltre,passa); float ad=mix(1.,af,passa);
        float e=smoothstep(-aa,aa,s0+LAB); c=mix(c,dentro,e); a=mix(1.,ad,e);
      }
      // nel finale: la luce sale dentro al lupo dal mento, poi la pietra si allarga da lui e copre lo schermo
      float cop=mix(1.-smoothstep(copre-.7,copre,-s0),smoothstep(q.y-.05,q.y+.30,luceSu*1.45-.60),smoothstep(-aa,aa,s0+LAB)), a0=a; c*=cop; a*=cop;
      c+=gh*mix(.26,R,a0)*polv*.70*acceso*mix(velo*.3,.18+.82*velo,a0)*luceSu*mix(exp(min(s0,0.)*3.5),1.,cop);      // raggi nell'aria
      gl_FragColor=vec4(c,a); ${USCITA} }` })); buco.renderOrder = 0; lupo.add(buco);
  const nP = piccolo ? 19000 : 30000, dP = new Float32Array(puntiLupo).subarray(0, nP * 4), gP = new T.BufferGeometry(), caso = new Float32Array(nP * 4); { let s = 77; const c = () => (s = (s * 16807) % 2147483647) / 2147483647; for (let i = 0; i < nP * 4; i++) caso[i] = c(); }
  gP.setAttribute("position", new T.BufferAttribute(new Float32Array(nP * 3), 3)); gP.setAttribute("d", new T.BufferAttribute(dP, 4)); gP.setAttribute("k", new T.BufferAttribute(caso, 4));
  const mP = new T.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, blending: T.AdditiveBlending, uniforms: { ...UP, acceso: { value: 0 }, sale: { value: 0 }, linea: { value: V(0, 0, 0) } }, vertexShader: `
    attribute vec4 d,k; varying float vL; varying vec3 vC; uniform float ora,forma,scoppio,px,vis,acceso,sale; uniform vec3 dito,linea;
    vec3 onda(vec3 p){ return vec3(sin(p.y*3.1+ora*.35)+sin(p.z*5.3-ora*.21),sin(p.z*2.7+ora*.28)+sin(p.x*4.9+ora*.17),sin(p.x*3.3-ora*.31)+sin(p.y*5.7+ora*.24)); }
    void main(){ vec3 f=d.xyz; float an=k.x*6.2832, z=k.y*2.-1., rr=sqrt(1.-z*z), R=.35+1.25*pow(k.z,.6); vec3 sf=vec3(cos(an)*rr*1.15,z*1.1,sin(an)*rr*.9)*R;
      float q=clamp(forma*1.55-k.w*.55,0.,1.); q=q*q*q*(q*(q*6.-15.)+10.); float giro=(1.-q)*2.6; mat2 m=mat2(cos(giro),-sin(giro),sin(giro),cos(giro)); sf.xz=m*sf.xz; sf+=onda(sf*1.4)*.10;
      // sullo schermo in fondo non arrivano dall'aria: si alzano dalla doppia linea (x = metà lunghezza, y = altezza)
      if(linea.z>.5) sf=vec3((k.x*2.-1.)*linea.x*(.35+.65*k.y),linea.y+(k.z-.5)*.03,0.);
      vec3 p=mix(sf,f,q); p+=onda(f*6.+k.x*4.)*.0022*q; p.z+=sin(q*3.1416)*.25*(k.z-.5); if(linea.z>.5){ float ar=sin(q*3.1416); p.x+=ar*(.30*sin(k.y*6.2832+q*3.)+.22*(k.x*2.-1.)); p.z+=ar*.35*k.y; }
      vec2 g=p.xy-dito.xy; float v=exp(-dot(g,g)*26.)*dito.z*q; p.xy+=normalize(g+1e-4)*v*.075*(.4+k.y); p.z+=v*.16*k.z;
      float e=scoppio*scoppio, st=smoothstep(.62,1.,k.w)*acceso; vec3 via=normalize(vec3(f.xy*1.6+(k.xy-.5)*.9,.5+k.z)); p+=via*(e*(.12+.8*k.w)+st*(.03+.16*k.y))+onda(f*3.+k.y+ora*.05)*(e*.12+st*.06)+vec3(0.,st*.05,0.);
      // nel finale salgono piano attorno al lupo, si perdono in alto e ricominciano dal basso
      float giroS=fract(ora*(.045+.03*k.y)+k.x*7.), su=sale*st; p.y+=su*(giroS-.35)*.62; p.x+=su*sin(giroS*5.+k.z*6.2832)*.035; float vive=mix(1.,smoothstep(0.,.18,giroS)*(1.-smoothstep(.62,1.,giroS))*1.35,sale);
      vec4 w=modelViewMatrix*vec4(p,1.); gl_Position=projectionMatrix*w; float zz=-w.z; float gr=.0032+.0040*k.z*k.z; gl_PointSize=clamp(px*gr/zz,1.,px*.008);
      float luccica=.72+.28*sin(ora*(1.+2.*k.x)+k.y*40.); vL=(mix(.5,d.w*1.55,q))*mix(1.,smoothstep(0.,.10,q)*(1.+1.2*sin(q*3.1416)),linea.z)*luccica*(1.-smoothstep(.15,.85,scoppio))*smoothstep(.02,.12,zz)*vis*mix(1.,mix(0.,.62,st)*vive,acceso); vC=mix(vec3(.42,.66,.92),vec3(.86,.95,1.),clamp(d.w*q+k.z*.25,0.,1.)); }`,
    fragmentShader: `varying float vL; varying vec3 vC; void main(){ float r=length(gl_PointCoord-.5); gl_FragColor=vec4(vC*vL*(smoothstep(.5,.12,r)*.85+.5*smoothstep(.2,.0,r)),1.); ${USCITA} }` });
  const punti = new T.Points(gP, mP); punti.frustumCulled = false; punti.renderOrder = 1; lupo.add(punti);

  // ---------------------------------------------------------------- riflessi del pavimento
  const rt = new T.WebGLRenderTarget(16, 16, { type: T.HalfFloatType, generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter, magFilter: T.LinearFilter, samples: 0 }); riflesso.value = rt.texture;
  const camR = new T.PerspectiveCamera(), avanti = V(0, 0, 0), su = V(0, 0, 0);
  function obiettivo(g) { if (Math.abs(cam.fov - g) < .001) return; cam.fov = g; cam.updateProjectionMatrix(); polvere.uniforms.px.value = fiocchi.uniforms.px.value = alto * ris / (2 * Math.tan(g * Math.PI / 360)); }
  function rifletti(sc, nascondi) {
    avanti.set(0, 0, -1).applyQuaternion(cam.quaternion); su.set(0, 1, 0).applyQuaternion(cam.quaternion); camR.position.set(cam.position.x, -cam.position.y, cam.position.z);
    camR.up.set(su.x, -su.y, su.z); camR.lookAt(cam.position.x + avanti.x, -cam.position.y - avanti.y, cam.position.z + avanti.z); camR.projectionMatrix.copy(cam.projectionMatrix); camR.projectionMatrixInverse.copy(cam.projectionMatrixInverse); camR.near = cam.near; camR.far = cam.far; camR.updateMatrixWorld();
    matRif.value.set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1).multiply(camR.projectionMatrix).multiply(camR.matrixWorldInverse);
    nascondi(true); r.setRenderTarget(rt); r.clear(); r.render(sc, camR); r.setRenderTarget(null); nascondi(false);
  }
  const specchia = (n) => { corpo.material = n ? [mNullo, mMuri] : matsSala; fiocchi.visible = !n; }; let daFotografare = null;
  const matsSala = [mPav, mMuri], mNullo = new T.MeshBasicMaterial({ visible: false });

  // ---------------------------------------------------------------- regia
  let largo = 1, alto = 1, asp = 1, vert = true, FOV = 50, strada = null; const LP = { y: 3, s: 1.7, linea: 0, lunga: 1 };   // LP: il lupo sullo schermo in fondo (centro e altezza in metri), e la linea da cui salgono i puntini
  // curva dolce per ogni numero: passa dai punti senza superarli
  function curva(K) {
    const n = K.length, X = K.map((k) => k[0]), D = K[0][1].length, M = [];
    for (let c = 0; c < D; c++) { const y = K.map((k) => k[1][c]), s = [], m = []; for (let i = 0; i < n - 1; i++) s.push((y[i + 1] - y[i]) / (X[i + 1] - X[i])); m[0] = s[0]; m[n - 1] = s[n - 2]; for (let i = 1; i < n - 1; i++) { const a = X[i] - X[i - 1], b = X[i + 1] - X[i]; m[i] = s[i - 1] * s[i] <= 0 ? 0 : 3 * (a + b) / ((2 * b + a) / s[i - 1] + (b + 2 * a) / s[i]); } M.push([y, m]); }
    return (x) => { x = clamp(x, X[0], X[n - 1]); let i = 0; while (i < n - 2 && x > X[i + 1]) i++; const h = X[i + 1] - X[i], t = (x - X[i]) / h, t2 = t * t, t3 = t2 * t; return M.map(([y, m]) => (2 * t3 - 3 * t2 + 1) * y[i] + (t3 - 2 * t2 + t) * h * m[i] + (3 * t2 - 2 * t3) * y[i + 1] + (t3 - t2) * h * m[i + 1]); };
  }
  // come una carrellata vera: la curva viene lisciata, così velocità, rotazione e campo visivo cambiano sempre con dolcezza
  function binario(K, sig) {
    const c = curva(K), da = K[0][0], a = K[K.length - 1][0], F = .1, n = Math.round((a - da) / F) + 1, R = Math.ceil(sig * 3 / F), W = Array.from({ length: 2 * R + 1 }, (_, j) => Math.exp(-.5 * Math.pow((j - R) * F / sig, 2))), som = W.reduce((x, y) => x + y, 0), G = Array.from({ length: n }, (_, k) => c(da + k * F)), p0 = G[0], p1 = G[1];
    const prendi = (k) => k < 0 ? p0.map((v, j) => v + (p1[j] - v) * k) : G[Math.min(n - 1, k)], L = G.map((_, k) => { const o = p0.map(() => 0); for (let j = 0; j < W.length; j++) { const q = prendi(k + j - R), w = W[j] / som; for (let m = 0; m < o.length; m++) o[m] += q[m] * w; } return o; });
    return (x) => { const f = clamp((x - da) / F, 0, n - 1.001), k = Math.floor(f), t = f - k; return L[k].map((v, m) => v + (L[k + 1][m] - v) * t); };
  }
  const pettoDi = (g) => { const u = g.fuoco ? { x: g.fuoco[0], y: 1 - g.fuoco[1] } : g.capo.material.uniforms.dove.value; return V((u.x - .5) * g.px / 1280 * ALTO, (u.y - .5) * ALTO, .055 * ALTO).applyAxisAngle(V(0, 1, 0), g.yaw).add(V(g.x, YC, g.z)); };
  // tutti i capi in fila davanti allo schermo: s = scala, passo = distanza tra uno e l'altro (metri)
  const riga = () => vert ? { s: .30, passo: .585 } : { s: .52, passo: 1.10 };
  function finale() { const t = Math.tan(FOV * Math.PI / 360), { s, passo } = riga(), w = passo * 5 + ALTO * s * .80; return { z: PEDANA.z + Math.max(w / (2 * t * asp * (vert ? .905 : alto < 480 ? .55 : .68)), 5.2), w }; }
  function prepara() {
    const t = Math.tan(FOV * Math.PI / 360), D = Math.max(ALTO / (2 * t * (vert ? .60 : .72)), 2.1 / (2 * t * asp * (vert ? .88 : .5))), K = [], a = (p, x, y, z, tx, ty, tz, fov = 0) => K.push([p, [x, y, z, tx, ty, tz, FOV + (vert ? fov : fov * .3)]]);
    const Dv = Math.max(ALTO / (2 * t * (vert ? .54 : .50)), 2.1 / (2 * t * asp * (vert ? .74 : .5))), ferma = (g, p0, p1, lato, p2, p3) => { const n = versore(g), lx = V(Math.cos(g.yaw), 0, -Math.sin(g.yaw)), giu = vert ? -.42 : -.60, sp = vert ? 0 : -.35; const m = V(g.x, YC + giu, g.z).addScaledVector(lx, sp); const c0 = V(g.x, 0, g.z).addScaledVector(n, Dv + (vert ? 1.5 : 1.0)).addScaledVector(lx, lato * .18 + sp * .4), c1 = V(g.x, 0, g.z).addScaledVector(n, Dv - (p2 ? .05 : .25)).addScaledVector(lx, -lato * .10 + sp * .4); a(p0, c0.x, 1.62, c0.z, m.x, m.y, m.z, vert ? 3 : 0); a(p1, c1.x, 1.60, c1.z, m.x, m.y, m.z);
      if (p2) { const l = pettoDi(g), dv = (g.vista || [1.70, 1.20])[vert ? 0 : 1] / (2 * t), q = (p, k, x) => a(p, ...l.clone().addScaledVector(n, k).addScaledVector(lx, x).add(V(0, .04, 0)).toArray(), ...l.clone().addScaledVector(lx, g.sport ? 0 : vert ? -.10 : -.22).add(V(0, -.07, 0)).toArray()); q(p2, dv * 1.04, -.16); q(p3, dv, -.06); } };
    const [A, B, M, D1, D2, D3] = PEZZI, L = pettoDi(M), nM = versore(M), lM = V(Math.cos(M.yaw), 0, -Math.sin(M.yaw)), dm = .15 / (2 * t * (vert ? .34 : alto < 480 ? .40 : .46)), q0 = L.clone().addScaledVector(nM, dm * 1.35).addScaledVector(lM, .16), q1 = L.clone().addScaledVector(nM, dm).addScaledVector(lM, -.10), gM = dm * t * (vert ? .22 : .16);
    BASSO.value = vert ? -1 + 2 * (.032 + 52 / innerHeight) : -9;
    for (const g of PEZZI) { const h = vert ? .235 : .27, c = vert && g.n === "tshirt" ? INCH : AVORIO, u = g.targa.m.uniforms; g.targa.o.scale.set(h * g.targa.rap, h, h); g.scritta.position.set(g.x, .012, g.z).addScaledVector(versore(g), vert ? .30 : .36); u.fronte.value = c[0]; u.fianco.value = c[1]; }
    a(6, 0, 1.8, 11.4, 0, 2.0, -9, 22); a(15, 0, 1.76, 7.5, 0, 1.92, -9, 20); a(24, 0, 1.70, 3.6, vert ? -.35 : -.25, 1.80, -9, 13);
    ferma(A, 29.6, 32.2, 1, 35.4, 36.8); a(41.6, .42, 1.62, A.z, vert ? 1.15 : .9, 1.80, B.z + .8, 8);
    ferma(B, 44.8, 47.2, -1, 50.2, 51.5); a(55.6, -.42, 1.62, B.z, vert ? -1.05 : -.9, 1.80, M.z + .8, 8);
    ferma(M, 58, 60.6, 1); { const v = (p, k, l) => { const q = L.clone().addScaledVector(nM, k).addScaledVector(lM, l); a(p, q.x, q.y + .02, q.z, L.x, L.y - gM, L.z); }; v(63.3, 2.7, .12); v(65.4, 1.05, .09); v(67, dm * 1.22, .05); v(71.5, dm, -.03); }
    // dal maglione si torna a camminare: la sala continua, e comincia lo sport
    a(74.2, -.62, 1.80, M.z + 1.75, -.72, 1.86, M.z - .4, 2); a(78.6, .42, 1.62, M.z, .12, 1.74, M.z - 12, 8); a(84.6, .10, 1.64, -34.6, vert ? .55 : .4, 1.78, D1.z + .8, 9);
    ferma(D1, 91.6, 94.1, -1, 97.3, 98.7); a(103.5, -.42, 1.62, D1.z, vert ? -1.15 : -.9, 1.80, D2.z + .8, 8);
    ferma(D2, 106.7, 109.3, 1, 112.5, 113.9); a(118.7, .42, 1.62, D2.z, vert ? 1.15 : .9, 1.80, D3.z + .8, 8);
    ferma(D3, 121.9, 124.5, -1, 127.7, 129.1); const F0 = finale(), RG = riga(), mezza = RG.passo * 2.5, dv = vert ? 2.80 : 3.9, yC = vert ? .98 : 1.02, yT = vert ? 1.84 : 2.02, zT = PARETE.z;
    // l'arrivo: si sfila lungo la fila con il G7 dietro, poi si indietreggia e si vede tutto
    a(133.8, -.62, 1.62, D3.z - 1.4, -.35, 1.55, PARETE.z, 5); a(138.4, -mezza * .90, yC, PEDANA.z + dv, -mezza * .16, yT, zT); a(143.6, mezza * .78, yC + .06, PEDANA.z + dv * 1.04, mezza * .14, yT, zT); const yF = vert ? 1.62 : 1.50; const yG = vert ? 1.42 : 1.50; a(149.5, 0, yF, F0.z, 0, yG, PARETE.z); a(153.2, 0, yF, F0.z - .18, 0, yG, PARETE.z);
    // e poi si va verso il lupo dello schermo, fino alla distanza del finale (quella dell'ingresso, vista da più lontano)
    { const y = LP.y - LP.s * (vert ? .16 * 1.9 : .24 * 1.35), z = PARETE.z + LP.s * D0() * (vert ? 1.55 : 1.34); a(161.2, 0, y, z, 0, y, PARETE.z, (40 - FOV) / (vert ? 1 : .3)); a(164, 0, y, z, 0, y, PARETE.z, (40 - FOV) / (vert ? 1 : .3)); }
    strada = binario(K, 1.25); strada.D = D; strada.t = t; strada.fila = Dv;
    // il capo dopo si accende appena la telecamera si muove verso di lui e il suo schermo buio entra nell'inquadratura
    const occhio = new T.PerspectiveCamera(50, asp, .05, 90); [[B, A, 36.9], [M, B, 51.6], [D1, null, 86.2], [D2, D1, 98.8], [D3, D2, 114]].forEach(([g, prima, da]) => {
      const c = V(g.x, PN.y, g.z).addScaledVector(versore(g), -PN.dietro), lx = V(Math.cos(g.yaw), 0, -Math.sin(g.yaw)), bordi = [-1, 1].map((l) => c.clone().addScaledVector(lx, l * PN.w / 2)); let p = da;
      for (; p < da + 4; p += .05) { const k = strada(p); occhio.fov = k[6]; occhio.updateProjectionMatrix(); occhio.position.set(k[0], k[1], k[2]); occhio.lookAt(k[3], k[4], k[5]); occhio.updateMatrixWorld(); if (Math.min(...bordi.map((b) => Math.abs(b.clone().project(occhio).x))) < .80) break; }
      g.acceso = p; if (prima) prima.spento = Math.max(p, da + .8); }); D3.spento = 131.6;
    const corto = vert && alto / largo < 1.95, S = (F, p, y, parte, mx) => { const k = strada(p); posa(F, k, k.slice(3), k[6], y, parte, mx); };
    S(FR.grande, 21.5, vert ? -.62 : -.70, vert ? .68 : .28); S(FR.polo, 31.6, vert ? -.67 : -.93, vert ? .74 : .24); S(FR.tshirt, 46.7, vert ? -.755 : -.93, vert ? .30 : .13); S(FR.maglione, 60, vert ? -.79 : -.93, vert ? .58 : .19);
    const cT = vert ? INCH : AVORIO; FR.tshirt.R[0].m.uniforms.fronte.value = cT[0]; FR.tshirt.R[0].m.uniforms.fianco.value = cT[1];   // sul telefono il pavimento lì è chiaro, sul computer è scuro
    S(FR.gridare, 79.4, vert ? -.56 : -.66, vert ? .74 : .30); S(FR.sport, 85.6, vert ? -.62 : -.70, vert ? .80 : .34); for (const [F, q] of [[FR.oro, 93.5], [FR.spalle, 108.7], [FR.verticale, 123.9]]) S(F, q, vert ? -.735 : -.93, vert ? .80 : .27);
    S(FR.scegli, 152, vert ? (corto ? -.60 : -.58) : alto < 480 ? -.69 : -.68, vert ? .56 : .145);
    // nel primo piano non c'è pavimento: la frase è luce proiettata sulla maglia
    const M0 = M.capo.material.uniforms, vH = 2 * dm * t, wP = (vert ? .74 : .26) * vH * asp / ALTO; M0.dProi.value.set(M0.dove.value.x, M0.dove.value.y - (gM + (vert ? (corto ? .40 : .46) : alto < 480 ? .43 : .485) * vH / 2) / ALTO, wP, wP / proiezione[1]);
  }
  function scala() {
    r.setPixelRatio(ris); r.setSize(largo, alto, false); const s = (piccolo ? .5 : .55) * Math.min(1, ris / 1.5 + .2); rt.setSize(Math.round(largo * ris * s), Math.round(alto * ris * s)); UP.px.value = alto * ris / (2 * Math.tan(20 * Math.PI / 180)); polvere.uniforms.px.value = fiocchi.uniforms.px.value = alto * ris / (2 * Math.tan(cam.fov * Math.PI / 360));
  }
  function misura() {
    largo = tel.clientWidth || innerWidth; alto = tel.clientHeight || innerHeight; asp = largo / alto; vert = asp < .9; FOV = vert ? 50 : 38; cam.aspect = camP.aspect = asp; cam.fov = FOV; cam.updateProjectionMatrix(); camP.updateProjectionMatrix();
    scala();
    const larga = vert ? .76 : 1.16; U.mezzo.value = PAD.x * larga; corpo.scale.x = linee.scale.x = vetroF.scale.x = larga; allestisci(larga); vetri.forEach((v, i) => { v.position.x = (i ? 1 : -1) * PAD.x * larga; });   // più stretto in verticale, più largo sul computer
    prepara();
  }
  // misure dello schermo in fondo, della pedana e della tela dove si disegna l'apertura
  function allestisci(larga) {
    const w = PARETE.w * larga, { s, passo } = riga(), wp = passo * 5 + ALTO * s * .95; parete.scale.set(w, PARETE.h, 1); retro.scale.set(w - .05, PARETE.h - .05, 1); base.scale.set(w / PARETE.w, 1, 1); tuttiQ[N].w = w / 2; mParete.uniforms.mis.value.set(w, PARETE.h); lati.forEach((o) => { const [l, k] = o.userData; o.position.x = l * (w / 2 + .055 + k * .055 * larga); });
    pedana.scale.set(wp, PEDANA.h, PEDANA.p); mPedana.uniforms.mis.value.set(wp, passo); mPedana.uniforms.posti.value.forEach((q, i) => { q.x = (i - 2.5) * passo; });
    const R = vert ? { w: 5.0, h: 3.0, y: 2.62, W: 1280, scritta: Math.min(3.95, 7.9 * asp), lupo: 1.72, g: 1.95 } : { w: 6.0, h: 2.44, y: 2.86, W: 1536, scritta: 4.1, lupo: 1.30, g: 1.70 }, k = R.W / R.w, H = Math.round(R.h * k), kS = R.scritta * k / 871.1, lh = R.lupo * k, su = .06 * k, chi = `${vert}/${kS.toFixed(3)}/${senzaFilm}`;
    mParete.uniforms.dove.value.set(0, R.y - PARETE.y, R.w, R.h); LP.s = R.lupo; LP.y = R.y + R.h / 2 - .06 - R.lupo / 2;
    if (pittore?.chi !== chi) {
      tela.width = R.W; tela.height = H; segniT.dispose(); const M = misure(R.W, H, { x: R.W / 2 - 435.55 * kS, y: su + lh + (vert ? .06 : .02) * k, k: kS }, { x: (R.W - lh * 484 / 574) / 2, y: su, k: lh / 574 }, vert); M.sF = R.g * k / 815; M.yC = H / 2 + 10 * M.sF;
      pittore = ingresso(DATI, { filo: tr.ricamo.image }, M, { fondo: false, disegnato: senzaFilm, diretto: true }); pittore.chi = chi; pittore.M = M; dipinto = ""; telaDi = -1; daPortare = false; LP.linea = (R.y + R.h / 2 - M.yC / k - LP.y) / LP.s; LP.lunga = (vert ? 938.8 : 1146.7) * kS / k / 2 / LP.s;
    }
  }
  const pennello = tela.getContext("2d");
  const piena = prova ? prova.ris || 1 : Math.min(devicePixelRatio || 1, piccolo ? 2.5 : 2); let ris = piena;   // nitidezza piena; si abbassa solo se serve davvero (vedi in fondo)

  // testi: ogni parola sale dalla sua riga
  const sez = $$("section", CASA || $("main")).map((s) => { const h = $("h2", s); let parole = []; if (h && !h.dataset.f) { h.dataset.f = 1; const t = h.textContent; h.setAttribute("aria-label", t); h.textContent = ""; t.split(" ").forEach((w, i) => { if (i) h.append(" "); const a = document.createElement("span"), b = document.createElement("span"); a.className = "r"; a.ariaHidden = "true"; b.textContent = w; a.append(b); h.append(a); parole.push(b); }); } return { s, da: +s.dataset.da, a: +s.dataset.a, parole, altri: $$(":scope > :not(h2,.solo-piatto,.g-vetrina,.azioni)", s), v: 0, su: 1 }; });
  function testi(p, dt) {
    for (const q of sez) {
      const dentro = p >= q.da && p < q.a; q.v = clamp(q.v + (dentro ? dt / .95 : -dt / .38)); if (dentro) q.su = 1; else if (p >= q.a) q.su = -1; if (!dentro && p < q.da) q.su = 1;
      const vis = q.v > .001; if (vis !== q.vis) { q.vis = vis; q.s.style.visibility = vis ? "visible" : ""; q.s.toggleAttribute("inert", !vis); } if (!vis && q.fatto === 0) continue; q.fatto = vis ? 1 : 0;
      const n = q.parole.length; q.parole.forEach((b, i) => { let t = clamp(q.v * (1 + n * .09) * 1.25 - i * .11); t = 1 - Math.pow(1 - t, 4); b.style.transform = dentro || q.su > 0 ? `translateY(${((1 - t) * 108).toFixed(2)}%)` : `translateY(${(-(1 - q.v) * 112).toFixed(2)}%)`; b.style.opacity = clamp(q.v * 3); });
      q.altri.forEach((b, i) => { const t = clamp(q.v * 1.7 - .35 - i * .15), e = 1 - Math.pow(1 - t, 3); b.style.opacity = e; b.style.transform = `translateY(${((1 - e) * 16).toFixed(1)}px)`; });
    }
  }
  // I link originali restano la destinazione. Il primo tocco sceglie soltanto.
  const scelta = sez[11], zona = scelta.s, nome = $(".nome", zona), conferma = $(".seleziona", zona);
  const azioni = $(".azioni", zona), etichetta = $(".conferma", zona), cursore = { i: 0, x: 0, v: 0 };
  const tocco = $$(".tocca", zona).map((link, i) => {
    const e = document.createElement("button"), q = { e, link, su: 0, k: i === 0 ? 1 : 0 };
    e.className = "capo-fila"; e.type = "button"; e.setAttribute("aria-label", PEZZI[i].nome);
    e.addEventListener("click", () => scegli(i)); link.after(e);
    for (const n of ["pointerenter", "pointerdown", "focus"]) e.addEventListener(n, () => { q.su = 1; });
    for (const n of ["pointerleave", "pointercancel", "blur"]) e.addEventListener(n, () => { q.su = 0; });
    return q;
  });
  function scegli(i) {
    cursore.i = (i + N) % N;
    const g = PEZZI[cursore.i];
    nome.textContent = g.nome; zona.classList.toggle("sportiva", !!g.sport);
    conferma.setAttribute("aria-label", "Seleziona " + g.nome);
    tocco.forEach((q, k) => q.e.setAttribute("aria-pressed", k === cursore.i));
  }
  scegli(0);
  $(".indietro", zona).addEventListener("click", () => scegli(cursore.i - 1));
  $(".avanti", zona).addEventListener("click", () => scegli(cursore.i + 1));
  conferma.addEventListener("click", () => {
    const i = cursore.i;
    if (window.dispatchEvent(new CustomEvent("sf-scegli", { detail: { capo: PEZZI[i].n }, cancelable: true }))) tocco[i].link.click();
  });
  addEventListener("keydown", (e) => {
    if (!scelta.vis || !inScena() || e.altKey || e.ctrlKey || e.metaKey || e.defaultPrevented) return;
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    e.preventDefault(); scegli(cursore.i + (e.key === "ArrowRight" ? 1 : -1));
    if (document.activeElement?.classList.contains("capo-fila")) tocco[cursore.i].e.focus({ preventScroll: true });
  });
  // Lascia al browser il gesto verticale. Dopo una strisciata ignora l'eventuale clic sintetico.
  let inizio = null, strisciata = false;
  addEventListener("pointerdown", (e) => {
    strisciata = false;
    inizio = scelta.vis && e.isPrimary && !e.target.closest("header, a") ? e : null;
  }, { passive: true });
  addEventListener("pointercancel", () => { inizio = null; }, { passive: true });
  addEventListener("pointerup", (e) => {
    if (!inizio || e.pointerId !== inizio.pointerId) return;
    const dx = e.clientX - inizio.clientX, dy = e.clientY - inizio.clientY; inizio = null;
    if (scelta.vis && Math.abs(dx) > Math.max(32, Math.abs(dy) * 1.4)) {
      strisciata = true; scegli(cursore.i - Math.sign(dx));
    }
  }, { passive: true });
  zona.addEventListener("click", (e) => {
    if (strisciata && e.detail > 0) { e.preventDefault(); e.stopPropagation(); strisciata = false; }
  }, true);

  const px = (n) => n.toFixed(2) + "px";
  function rettangolo(e, x, y, w, h) {
    e.style.transform = `translate3d(${px(x - w / 2)},${px(y - h / 2)},0)`;
    e.style.width = px(w); e.style.height = px(h);
  }
  function inquadra(dt, passo, m) {
    // Molla in unità di capo, indipendente dalle dimensioni della pagina.
    for (let t = Math.min(dt, 1); t > 0; t -= .012) {
      const h = Math.min(t, .012);
      cursore.v += (210 * (cursore.i - cursore.x) - 23 * cursore.v) * h;
      cursore.x += cursore.v * h;
    }
    const progetto = (x, y, z) => {
      const v = V(x, y, z).project(cam); return [(1 + v.x) * largo / 2, (1 - v.y) * alto / 2];
    };
    const h = m * .97, y = PEDANA.h + .135 + m * .47, z = PEDANA.z + .16;
    let sotto = 0;
    tocco.forEach((q, i) => {
      const x = (i - 2.5) * passo;
      const [a, b] = progetto(x - passo / 2, y + h / 2, z), [c, d] = progetto(x + passo / 2, y - h / 2, z);
      rettangolo(q.e, (a + c) / 2, (b + d) / 2, c - a, d - b);
      sotto = Math.max(sotto, d);
    });
    const x = (cursore.x - 2.5) * passo;
    const [a, b] = progetto(x - passo * .536, y + h / 2, z), [c, d] = progetto(x + passo * .536, y - h / 2, z);
    // Sui formati alti rimane il titolo sul pavimento. Altrove lo ospita la barra.
    const ampio = asp < .53 && alto >= 860 && innerHeight > alto * .96;
    FR.scegli.G.visible = ampio;
    zona.classList.toggle("ampia", ampio);
    azioni.style.top = px(ampio ? alto * .80 : sotto + 5);
    etichetta.style.setProperty("--scarto", px((a + c - largo) / 2));
    zona.style.opacity = liscio(scelta.v, 0, .62);
  }
  // quello che i suoni devono sapere, fotogramma per fotogramma
  const stato = (p) => ({ p, nato: segui.nato, apri, su: lumi.map((q) => q.su), giu: lumi.map((q) => q.giu), frasi: sez.map((q) => q.v), scelto: tocco.map((q) => q.su) });
  // passaggio di luce tra un capo e l'altro: parte da un punto dello scorrimento, poi va avanti da solo nel tempo (secondi, livello)
  const LUME = 1.15, sale = (...K) => { const c = curva(K.map(([t, v]) => [t * LUME, [v]])); return (t) => c(t)[0]; };
  // lo schermo si sveglia come quello di un telefono: dal nero, tutto insieme, prima un po' sfocato e poi nitido; le luci del capo arrivano subito dopo
  const lSchermo = (t) => Math.pow(liscio(t, 0, .85), 1.5), lFuoco = (t) => 1 - Math.pow(1 - tra(t, .10, 1.45), 3), lBuio = (t) => Math.pow(1 - liscio(t, 0, .60), 1.5);
  const lContro = sale([.20, 0], [.75, .66], [1.35, 1]), lFronte = sale([.45, 0], [1.1, .6], [1.8, 1]), lAlone = sale([.15, 0], [.9, .6], [1.6, 1]), lStriscia = sale([0, 0], [.45, .8], [.9, 1]), lNome = sale([1.1, 0], [1.55, .4], [2.05, 1]), lLascia = sale([0, 1], [.8, .25], [1.4, .07]), lLinee = sale([0, 1], [.45, .74], [1.8, 1]);
  const lumi = [...PEZZI, 0].map(() => ({ su: 0, giu: 0 }));   // l'ultimo è la parete in fondo
  const LARGA = 5.2; const SOSTA = 3.02; let apri = 0, lustro = 0, fermo = 0;   // apri: secondi dell'entrata sullo schermo in fondo, SOSTA: il G7 di fronte che aspetta; lustro: da quanto è tutto fermo
  // i capi arrivano leggermente più bassi e girati, e si sollevano al loro posto mentre la telecamera si avvicina; da vicino ancora un soffio
  const SOSTE = [[24.4, 30.6], [39.2, 45.8], [52.6, 59.2], [85.4, 92.6], [101.0, 107.8], [116.2, 123.0]], VICINO = [0, 0, 0, [94.1, 98.4], [109.3, 113.6], [124.5, 128.8]], molle = PEZZI.map(() => ({ x: 0, v: 0, y: 0, w: 0 }));
  function solleva(p, dt) { for (let resta = Math.min(dt, 3); resta > 1e-5; resta -= .02) { const h = Math.min(.02, resta); molle.forEach((m, i) => { const a = liscio(p, ...SOSTE[i]), b = VICINO[i] ? liscio(p, ...VICINO[i]) : 0; m.v += (30 * (a - m.x) - 8.2 * m.v) * h; m.x += m.v * h; m.w += (30 * (b - m.y) - 9.5 * m.w) * h; m.y += m.w * h; }); } }
  function orologi(p, dt) {
    testi(p, dt); solleva(p, dt); const L = 2.7 * LUME;
    [...PEZZI, { acceso: 130.4, spento: 999 }].forEach((g, i) => { const q = lumi[i], l = i < N ? L : LARGA; q.su = clamp(q.su + (p > g.acceso ? dt : -dt * 1.7), 0, l); q.giu = clamp(q.giu + (p > g.spento ? dt : -dt * 1.7), 0, l); });
    // l'entrata del sito: il G7 di metallo arriva quando la telecamera guarda lo schermo, e aspetta; la scritta e il lupo quando si indietreggia
    if (p > 112 && !scaldato && !prova) scalda();
    if (lumi[N].su <= 0) { if (apri && !prova) { film.pause(); film.currentTime = 0; } apri = 0; lustro = 0; telaDi = -1; daPortare = false; }
    else if (lumi[N].su > 1.75 && (apri > 0 || p > 133.6)) {
      if (senzaFilm && apri < 1.5) { allestisci(vert ? .76 : 1.16); apri = 1.5; }
      if (apri < SOSTA && !prova && !senzaFilm) {   // l'orologio è il filmato
        if (film.paused) film.play().catch((e) => { if (e.name !== "AbortError") senzaFilm = true; }); fermo = film.currentTime > apri + .001 ? 0 : fermo + dt; apri = Math.min(SOSTA, Math.max(apri, film.currentTime)); if (fermo > 2) senzaFilm = true; if (apri >= SOSTA) film.pause();
      } else apri = Math.min(apri + dt * (apri > SOSTA ? 1 + 2.5 * tra(p, 152.6, 155.5) : 1), p > 146.4 || apri > SOSTA ? TEMPI.fineDiretto : SOSTA);
      lustro = apri === SOSTA || apri >= TEMPI.fineDiretto ? lustro + dt : 0;
    }
  }
  const BIANCO = C("#ffffff");
  const accensione = (x) => .26 * liscio(x, 0, .28) - .10 * liscio(x, .28, .42) + .84 * liscio(x, .40, 1);   // a tutto schermo: un respiro e poi piena, mai lampi ripetuti
  const dito = { x: 0, y: 0, tx: 0, ty: 0, f: 0, tf: 0 }; const raggio = new T.Raycaster(), piano = new T.Plane(V(0, 0, 1), 0), colpo = V(0, 0, 0);
  const D0 = () => vert ? Math.max(1.02 * Math.max(1, 2.12 * asp) / (2 * Math.tan(20 * Math.PI / 180) * asp), 2.0) : 2.75;
  const segui = { v: 0, p: 0, mira: 0, ora: 0, nato: 0 };

  // «Avvisami»: il capo lascia lo schermo, viene verso chi guarda, poi fa posto al modulo.
  // Nessuna posa fissata: masse e molle senza rimbalzo. Giro e pieghe nascono dalla velocità, quindi si può invertire in ogni istante.
  const volo = { i: -1, su: false, ora: 0, nitido: 0, foto: false };
  const MASSE = { buio: [0, 5.6, 8], via: [0, 15, 17], viene: ["via", 6.4, 8.2], largo: [0, 13, 17], posto: ["largo", 5.6, 8.2], orlo: ["corsa", 8.5, 8.5], torce: ["giro", 7.5, 7.5] }, TEMPO = { posto: .66, modulo: .70 };
  // molla in smorzamento critico, soluzione esatta: uguale a 30, 60 o 120 fotogrammi
  function molla(k, meta, w, dt) { const a = volo[k], d = a.x - meta, e = Math.exp(-w * dt), j = (a.v + w * d) * dt; a.x = meta + (d + j) * e; a.v = (a.v - w * j) * e; }
  const morso = (x, m) => m * Math.tanh(x / m);   // la stoffa cede, ma non oltre m
  const qA = new T.Quaternion(), qB = new T.Quaternion(), eul = new T.Euler(), pA = V(0, 0, 0), pB = V(0, 0, 0);
  // La sala ferma, fuori fuoco: una foto sola, così durante la salita si disegna soltanto il capo.
  const sala2 = new T.WebGLRenderTarget(16, 16, { type: T.HalfFloatType, generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter, magFilter: T.LinearFilter, samples: 0 });
  const penombra = new T.Mesh(gPan, new T.ShaderMaterial({
    transparent: true, depthTest: false, depthWrite: false,
    uniforms: { foto: { value: sala2.texture }, copre: { value: 0 }, buio: { value: 0 }, viene: { value: 0 }, posa: { value: 0 }, mis: { value: new T.Vector2(1, 1) }, centro: { value: new T.Vector4() }, luce: { value: C("#fff") } },
    vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy*2.,0.,1.); }`,
    fragmentShader: `varying vec2 vUv; uniform sampler2D foto; uniform vec2 mis; uniform vec4 centro; uniform float copre,buio,viene,posa; uniform vec3 luce;
      void main(){
        // Diaframma aperto: dischi di luce, non un velo.
        vec2 u=(vUv-.5)/(1.+.07*viene)+.5; float R=(.040-.026*posa)*buio, l=max(0.,log2(R*mis.y*.72+.001)); vec3 c=vec3(0.);
        for(int i=0;i<${piccolo ? 20 : 30};i++){ float a=float(i)*2.39996, d=sqrt((float(i)+.5)/${piccolo ? 20 : 30}.)*R; c+=textureLod(foto,u+vec2(cos(a)*d*mis.y/mis.x,sin(a)*d),l).rgb; }
        c/=${piccolo ? 20 : 30}.;
        vec2 p=(vUv-centro.xy)*centro.zw; float vicino=exp(-dot(p,p));
        c=min(c,vec3(3.))*mix(1.,mix(.17,.40,posa)+.10*vicino,buio)+luce*vicino*.018*buio;
        gl_FragColor=vec4(c,copre); ${USCITA}
      }`
  }));
  penombra.layers.set(1); cam.layers.enable(1); penombra.renderOrder = 7; penombra.frustumCulled = penombra.visible = false; scura.add(penombra);
  const basso = matchMedia("(max-aspect-ratio: 9/10)"), barra = $(".topbar"), spazio = $(".galleria__testi");
  function misureVolo() {
    // Il palco è alto 100lvh, il modulo segue invece 100dvh.
    const h = spazio?.clientHeight || innerHeight, sopra = (barra?.offsetHeight || 0) / alto;
    const sotto = h / alto * (basso.matches ? .46 : 1), destra = basso.matches ? 1 : 1 - Math.min(480 / largo, .42);
    volo.x = destra / 2; volo.y = (sopra + sotto) / 2;
    volo.f = Math.min((sotto - sopra) * (basso.matches ? .89 : .80), destra * asp * 1.04);
    // il primo piano, prima che arrivi il modulo
    const rap = volo.i < 0 ? .8 : PEZZI[volo.i].capo.material.uniforms.rap.value; volo.fP = Math.min(basso.matches ? .58 : .80, .90 * asp / rap); volo.yP = (sopra + h / alto) / 2 - .012;
    volo.foto = false;
  }
  // la sala senza il capo e senza le sue scritte, come la si vede in questo istante
  const riprendi = (g) => fotografa(g, true);
  function fotografa(g, viva) {
    const s = pannelli[volo.i].uniforms, k = Math.min(1, 1100 / (Math.max(largo, alto) * ris)) * .5, W = Math.max(2, Math.round(largo * ris * k)), H = Math.max(2, Math.round(alto * ris * k)), via = [g.capo, g.scritta, FR[g.n].G], era = via.map((o) => o.visible);
    if (sala2.width !== W || sala2.height !== H) sala2.setSize(W, H); penombra.material.uniforms.mis.value.set(W, H);
    via.forEach((o) => { o.visible = false; }); penombra.visible = false; s.distacco.value = 1;
    if (!viva) rifletti(scura, specchia); cam.layers.set(0); r.setRenderTarget(sala2); r.clear(); r.render(scura, cam); r.setRenderTarget(null); cam.layers.enable(1);
    via.forEach((o, i) => { o.visible = era[i]; }); penombra.visible = true; s.distacco.value = 0; volo.foto = true;
  }
  function riponi() {
    if (volo.i < 0) return;
    const g = PEZZI[volo.i], c = g.capo, u = c.material.uniforms;
    c.position.set(g.x, c.position.y, g.z); c.rotation.z = 0; c.scale.setScalar(ALTO); c.renderOrder = 2; c.layers.disable(1);
    u.avanti.value.copy(volo.avanti); u.chiave.value.copy(volo.chiave); u.stoffa.value.set(0, 0, 0); penombra.visible = false;
    volo.i = -1; volo.su = false; volo.nitido = 0; RADICE.classList.remove("solleva", "rientra");
  }
  function vola(dt) {
    if (volo.i < 0) return;
    const g = PEZZI[volo.i], c = g.capo, u = c.material.uniforms, verticale = basso.matches, focale = 2 * Math.tan(cam.fov * Math.PI / 360);
    c.position.x = g.x; c.position.z = g.z; c.rotation.z = 0; volo.ora += dt;
    const m = volo.su ? 1 : 2, su = volo.su ? 1 : 0, posto = volo.su && volo.ora > TEMPO.posto ? 1 : 0;
    molla("buio", su, MASSE.buio[m], dt); molla("via", su, MASSE.via[m], dt); molla("viene", volo.via.x, MASSE.viene[m], dt); molla("largo", posto, MASSE.largo[m], dt); molla("posto", volo.largo.x, MASSE.posto[m], dt);
    const a = volo.viene.x, va = volo.viene.v, b = volo.posto.x, vb = volo.posto.v, lato = g.x < 0 ? 1 : -1;
    if (!volo.su && volo.buio.x < .004 && a < .002 && b < .002) return riponi();
    // da dove parte, misurato sullo schermo in questo istante
    pA.copy(c.position).applyMatrix4(cam.matrixWorldInverse);
    const d0 = -pA.z, f0 = ALTO / (d0 * focale), x0 = .5 + pA.x / (d0 * focale * asp), y0 = .5 - pA.y / (d0 * focale);
    const fermo = a * liscio(volo.ora, .5, 3), o = volo.ora, respiro = Math.sin(o * .92) * fermo, lento = Math.sin(o * .55) * fermo;
    const f = lerp(lerp(f0, volo.fP, a), volo.f, b), x = lerp(lerp(x0, .5, a), volo.x, b) - lato * .010 * va, cy = lerp(lerp(y0, volo.yP, a), volo.y, b) - .0035 * respiro;
    const d = lerp(d0, Math.min(2.3, .5 * d0), a);
    c.position.set((x - .5) * asp, .5 - cy, -1 / focale).multiplyScalar(d * focale).applyQuaternion(cam.quaternion).add(cam.position);
    c.scale.setScalar(d * focale * f); c.renderOrder = 8; c.layers.enable(1);
    // Gira mentre prende velocità e si raddrizza mentre frena. La foto non ha retro: si resta entro i 35 gradi.
    const giro = lato * (.245 * va - .085 * vb) + .10 * lento, becco = -.030 * va + .045 * vb + .012 * respiro, spalla = -lato * .020 * va;
    eul.set(becco, Math.atan((.5 - x) * asp * focale) * a + giro, spalla, "YXZ");
    qA.copy(c.quaternion); qB.setFromEuler(eul).premultiply(cam.quaternion); c.quaternion.slerpQuaternions(qA, qB, liscio(a, 0, .5));
    // Maniche e orlo sono una massa a parte: arrivano dopo.
    volo.corsa = a * .9 + b * .7; molla("orlo", volo.corsa, 8.5, dt); molla("torce", giro, 7.5, dt);
    u.stoffa.value.set(Math.min(1, a * 1.4), morso((volo.orlo.x - volo.corsa) * .16, .034), morso((volo.torce.x - giro) * .30, .09));
    // La luce resta al suo posto: è il capo che ci passa dentro, dal taglio laterale alla luce piena.
    const k = liscio(a, 0, .55); pA.copy(cam.position).sub(c.position).normalize(); u.avanti.value.copy(volo.avanti).lerp(pA, k).normalize();
    pB.set(lato * lerp(-3.4, -1.5, a), lerp(.9, 1.9, a), lerp(.7, 2.5, a)).applyQuaternion(cam.quaternion).add(c.position); u.chiave.value.copy(volo.chiave).lerp(pB, k);
    u.cLuce.value.lerp(volo.tinta, k); u.cBordo.value.lerp(volo.orlatura, k);
    const q = penombra.material.uniforms; penombra.visible = true; q.buio.value = volo.buio.x; q.viene.value = a; q.posa.value = b; q.copre.value = volo.nitido = volo.su ? Math.max(volo.nitido, liscio(volo.buio.x, .0, .42)) : Math.min(volo.nitido, liscio(volo.buio.x, .02, .80));
    q.centro.value.set(x, 1 - cy, 1.9 * asp / f, 1.5 / f); q.luce.value.copy(g.bordo);
    if (volo.su && o >= TEMPO.modulo && volo.apriModulo) { volo.apriModulo(true); volo.apriModulo = null; }
  }
  if (CASA) {
    CASA.alza = (tasto) => {
      const i = $$(".g-capo").indexOf(tasto.closest(".g-capo"));
      if (!PEZZI[i] || r.getContext().isContextLost()) return null;
      if (volo.i !== i) {
        riponi();
        const g = PEZZI[i];
        for (const k in MASSE) volo[k] = { x: 0, v: 0 };
        Object.assign(volo, { i, ora: 0, nitido: 0, avanti: versore(g), chiave: g.capo.material.uniforms.chiave.value.clone(), tinta: g.luce.clone().lerp(BIANCO, .82), orlatura: g.bordo.clone().lerp(BIANCO, .45).multiplyScalar(.8) });
        // Ferma la passeggiata dove si è toccato, anche durante una frenata.
        if (!prova) { guida = segui.mira = segui.p; segui.v = 0; scrollTo({ top: altezza(segui.p), behavior: "instant" }); }
      }
      if (!volo.su && volo.ora) volo.ora = .3;
      volo.su = true; RADICE.classList.add("solleva"); RADICE.classList.remove("rientra"); misureVolo();
      return new Promise((ok) => { volo.apriModulo = ok; });
    };
    CASA.posa = (subito) => {
      if (volo.i < 0) return;
      volo.su = false; volo.apriModulo?.(false); volo.apriModulo = null;
      if (subito) riponi(); else RADICE.classList.add("rientra");
    };
    tel.addEventListener("webglcontextlost", () => CASA.posa(true));
  }

  function disegna(p, dt) {
    segui.ora += dt; segui.nato += dt; U.ora.value = segui.ora; const o = segui.ora;
    dito.x += (dito.tx - dito.x) * Math.min(1, dt * 3.5); dito.y += (dito.ty - dito.y) * Math.min(1, dt * 3.5); dito.f += (dito.tf - dito.f) * Math.min(1, dt * 4); dito.tf *= Math.exp(-dt * 1.2);
    const lx = dito.x * .22, ly = dito.y * .10, vicino = 1 - .86 * (liscio(p, 61.5, 66) - liscio(p, 72.5, 76)), c = strada(p);   // vicino: nel primo piano del lupo tutto sta quasi fermo
    cam.position.set(c[0] + (lx + Math.sin(o * .31) * .025) * vicino, c[1] + (ly + Math.sin(o * .43) * .015) * vicino, c[2]); cam.lookAt(c[3], c[4], c[5]); obiettivo(c[6]); cam.updateMatrixWorld();
    orologi(p, dt);
    // porta: entrata (5 → 20)
    const dolce = (a, b) => { const t = clamp((p - a) / (b - a)); return lerp(t, t * t * (3 - 2 * t), .4); }, fine = p > 90, k = fine ? 1 : dolce(5, 20), d0 = D0(), dist = d0 * Math.pow(.16 / d0, Math.pow(k, 2.3)), chiusa = fine ? p >= 160.8 : k <= .0001, aperta = fine ? apri < 5.6 && p < 153.4 : k > .9999, W = mP.uniforms;
    if (!fine) {
      UP.acceso.value = W.acceso.value = Math.max(accensione(tra(segui.nato, 3.2, 4.9)), tra(k, 0, .07)); UP.ritira.value = tra(k, .07, .36); UP.velo.value = 1 - tra(k, .13, .60); UP.apre.value = .15 * Math.pow(tra(k, .26, .80), 1.4); UP.scoppio.value = tra(k, .05, .55); UP.forma.value = clamp(segui.nato / 3.4); UP.vis.value = UP.luceSu.value = 1; UP.copre.value = 9; W.linea.value.z = W.sale.value = 0; buco.visible = true;
      const alza = (vert ? (alto / largo < 1.95 ? .295 : .16) : .24) * (1 - k); lupo.rotation.y = dito.x * .12 * (1 - k); lupo.rotation.x = -dito.y * .07 * (1 - k);   // sempre di fronte: si muove solo se lo tocchi
      if (camP.fov !== 40) { camP.fov = 40; camP.updateProjectionMatrix(); UP.px.value = alto * ris / (2 * Math.tan(20 * Math.PI / 180)); }
      camP.position.set(0, .045 * k - alza, dist); camP.lookAt(0, .045 * k - alza, 0);
    } else if (!aperta) {
      // finale: un lupo solo. I puntini si alzano dalla linea e lo formano mentre si ricama sullo schermo, poi gli restano attorno;
      // la sala si spegne, il ricamo si riempie di luce e la pietra copre lo schermo. La telecamera è sempre quella della sala, nelle misure del lupo
      const s = LP.s, su = liscio(p, 153.8, 156.6), f = Math.max(tra(apri, 5.62, 7.25), tra(p, 154, 156));
      UP.acceso.value = UP.velo.value = 1; UP.ritira.value = UP.apre.value = UP.scoppio.value = 0; UP.luceSu.value = su; UP.copre.value = 3.9 * Math.pow(tra(p, 155.2, 160.6), 1.3); UP.forma.value = f; W.acceso.value = Math.max(liscio(apri, 6.95, 7.7), su); UP.vis.value = lerp(.85, 1, su); W.sale.value = liscio(p, 156.5, 160.8); buco.visible = su > 0; W.linea.value.set(LP.lunga, LP.linea, 1);
      const giu = liscio(p, 159, 161.5); lupo.rotation.y = dito.x * .12 * giu; lupo.rotation.x = -dito.y * .07 * giu;
      camP.position.set(cam.position.x / s, (cam.position.y - LP.y) / s, (cam.position.z - PARETE.z) / s); camP.quaternion.copy(cam.quaternion); if (camP.fov !== cam.fov) { camP.fov = cam.fov; camP.updateProjectionMatrix(); UP.px.value = alto * ris / (2 * Math.tan(cam.fov * Math.PI / 360)); }
    }
    camP.updateMatrixWorld();
    if (dito.f > .01) { raggio.setFromCamera({ x: dito.x, y: dito.y }, camP); if (raggio.ray.intersectPlane(piano, colpo)) UP.dito.value.set(colpo.x, colpo.y, dito.f * (fine ? liscio(p, 158, 161) : 1)); } else UP.dito.value.z = 0;

    // luci della sala
    const spegne = liscio(p, 154, 157.6), corto = vert && alto / largo < 1.95; alzate(p); PEZZI[2].capo.material.uniforms.kProi.value = 1 - Math.pow(1 - sez[5].v, 2);
    let linea = 1; const acceso = PEZZI.map((g, i) => {
      const q = lumi[i], via = lLascia(q.giu), sch = lSchermo(q.su) * lBuio(q.giu), fr = lFronte(q.su) * via, co = lContro(q.su) * via, al = lAlone(q.su) * via, w = g.capo.material.uniforms, s = pannelli[i].uniforms; if (i) linea *= lLinee(q.su);
      s.acc.value = sch; s.fuoco.value = lFuoco(q.su); { const k = lStriscia(q.su) * lBuio(q.giu); s.accesa.value = k; strisce[i](k); }
      w.cLuce.value.copy(g.luce).lerp(BIANCO, .55).multiplyScalar(Math.max(fr, .055)); w.cBordo.value.copy(g.bordo).multiplyScalar(Math.max(co, .30)); w.amb.value = .10;   // da spento resta una sagoma appena leggibile
      aloni[i].visible = al > .001; aloni[i].opacity = al * .12; tutteT[i].set(g.centro.r, g.centro.g, g.centro.b).multiplyScalar(sch * 1.2); g.targa.m.uniforms.vis.value = lNome(q.su) * via * (corto ? 1 - liscio(p, sez[g.sez].da - 2.6, sez[g.sez].da - .2) : 1); g.scritta.visible = g.targa.m.uniforms.vis.value > .002;
      { const f = i === 2 ? vicino : 1, m = molle[i], giu = 1 - m.x, lato = Math.sign(g.yaw); g.capo.rotation.y = g.yaw + Math.sin(o * .5 + i * 2) * .035 * f + lato * (.26 * giu - .055 * m.y); g.capo.rotation.x = .085 * giu; g.capo.position.y = YC + Math.sin(o * .7 + i) * .012 * f - .24 * giu + .030 * m.y; }
      s.ombra.value.set(ALTO * g.px / 1280 * Math.cos(g.capo.rotation.y - g.yaw), g.capo.position.y - PN.y);
      return al; });
    acceso.forEach((v, i) => { U.on.value[i] = v; });
    { // fondo della sala: un impulso corre sulle linee del soffitto, scende ai lati dello schermo, e lo schermo si sveglia
      const su = lumi[N].su, x = tra(su, 0, 1.15), sv = Math.max(0, su - 1.05), v = lSchermo(sv), w = mParete.uniforms, sette = tra(apri, 3.55, 4.75), apre = sette * sette * (3 - 2 * sette), respiro = (1 + .05 * Math.sin(o * .9) * apre) * (1 - spegne); linea *= (1 - .30 * liscio(su, 0, .5) * (1 - liscio(su, 1.2, 2.6))) * (1 - spegne);
      U.polso.value = lerp(-52, PAD.z1 - 2, x * x * (3 - 2 * x) * .5 + x * .5); U.polsoF.value = .9 * liscio(su, 0, .30) * (1 - liscio(su, .95, 1.35)); mLati.uniforms.scende.value = tra(su, .85, 1.75); mLati.uniforms.resta.value = liscio(su, 1.5, 3);
      strisciaFondo(lStriscia(sv) * respiro * (1 - spegne)); w.acc.value = v * respiro; w.fuoco.value = lFuoco(sv); w.apre.value = apre; w.metallo.value = apri < 3.26 && !senzaFilm ? 1 : 0; U.parete.value = v * lerp(.55, 1, apre) * respiro * (1 - spegne); tutteT[N].set(.10, .26, .46).multiplyScalar(v * lerp(.5, 1, apre) * (1 - spegne));
      const giro = lustro > 1 ? ((lustro - 1) % 5) / 1.6 : 9; w.giro.value = giro < 1 ? lerp(-3.6, 3.6, giro * giro * (3 - 2 * giro)) : -9; const chiave = v > 0 && apri > 0 ? apri.toFixed(3) : v > 0 ? "vuoto" : ""; 
      // un fotogramma disegna, quello dopo porta il disegno nella scena: insieme farebbero perdere un colpo
      const portala = () => { segniT.needsUpdate = true; telaDi = dipinto === "vuoto" ? 0 : +dipinto; daPortare = false; }; if (daPortare) portala();
      else if (chiave && chiave !== dipinto && !chiusa && (prova || segui.ora - dipintoOra > .030) && (prova || senzaFilm || apri >= SOSTA || telaDi < 0)) { dipinto = chiave; dipintoOra = segui.ora; pittore(pennello, apri, film.readyState > 1 ? film : null); if (prova) filmT.needsUpdate = film.readyState > 1; daPortare = true; if (prova || telaDi < 0) portala(); }
      if (!senzaFilm && film.readyState > 1 && v > 0 && (apri < SOSTA || telaDi < SOSTA)) vivo = 1; else vivo = senzaFilm || !(v > 0) || prova ? 0 : Math.min(Math.max(0, vivo - dt / .5), 1 - tra(apri, 3.05, 3.13)); w.vivo.value = vivo; if (vivo > 0) { const q = pittore.M, z = q.copre * lontano(q, Math.min(apri, SOSTA)); w.dentro.value.set(q.W / (1080 * z), q.H / (1920 * z), 1080 * z < q.W - 1 ? 1 : 0, -Math.log2(z)); } }
    U.led.value = linea; U.fronte.value = lerp(13, -37, liscio(p, 7, 22)) - 50 * liscio(p, 73.6, 84); mVetro.uniforms.gelo.value = tra(p, 9, 34);   // le linee dello sport si accendono quando ci si arriva

    vola(dt);
    if (volo.i >= 0 && volo.foto && volo.nitido > .999) { riprendi(PEZZI[volo.i]); cam.layers.set(1); r.clear(); r.render(scura, cam); cam.layers.enable(0); return; }   // la sala è già nella foto
    if (volo.i >= 0 && !volo.foto && !chiusa) daFotografare = PEZZI[volo.i];
    r.clear();
    if (!chiusa) {
      volta.position.set(cam.position.x, 0, cam.position.z);
      const z = cam.position.z + 3; let k = tuttiQ.findIndex((q) => q.z < z); k = clamp(k < 0 ? N - 3 : k, 0, N - 3); for (let i = 0; i < 4; i++) { quadri[i] = tuttiQ[k + i]; tinte[i] = tutteT[k + i]; }
      let u0 = 0; lumi.forEach((q, i) => { if (i < N && q.su > 0) u0 = i; }); u0 = clamp(u0 - 1, 0, N - 3); for (let i = 0; i < 3; i++) { const g = PEZZI[u0 + i]; U.faro.value[i] = g.z + 1; U.faroC.value[i].set(g.luce.r, g.luce.g, g.luce.b).multiplyScalar(U.on.value[u0 + i] * g.chi); }
      insieme(p, o, dt, 1 - spegne);
      if (daFotografare) { fotografa(daFotografare); daFotografare = null; r.clear(); }
      rifletti(scura, specchia); r.render(scura, cam);
    }
    if (!aperta || p < 6) { r.clearDepth(); r.render(porta, camP); }
  }
  // tutti i capi in fila: prima in controluce, poi il 7 che scorre sullo schermo li accende uno dopo l'altro
  function insieme(p, o, dt, luce) {
    const q = lumi[N], c0 = p > 130 || q.su > 0, { s, passo: spaziatura } = riga(), sv = Math.max(0, q.su - 1.05), corre = tra(apri, 3.6, 4.9), arrivo = 1 - Math.pow(1 - tra(sv, .2, 2.6), 3); pedana.visible = c0; mPedana.uniforms.corre.value = corre * luce;
    const attiva = liscio(scelta.v, 0, .62), m = ALTO * s, passo = spaziatura * (vert ? 1 - .055 * attiva : 1);
    fila.forEach((c, i) => {
      const f = fasci[i]; c.visible = f.visible = c0; if (!c0) return;
      const w = c.material.uniforms, x = (i - 2.5) * passo, su = liscio(corre, i / 6 * .82, i / 6 * .82 + .34);
      const fr = lFronte(sv - .1) * lerp(.40, 1, su) * luce, co = lContro(sv) * luce;
      const t = tocco[i]; t.k += ((i === cursore.i ? 1 : 0) - t.k) * (1 - Math.exp(-dt * 11));
      const k = attiva * t.k, giu = attiva - k; contorni[i].material.uniforms.vis.value = k * luce; contorni[i].visible = k > .01;
      const y = PEDANA.h + .10 + m * .47 - .07 * (1 - arrivo) + .035 * su - giu * m * .09;
      c.position.set(x, y + Math.sin(o * .7 + i * 1.3) * .008, PEDANA.z + .16 * k);
      c.rotation.y = Math.sin(o * .5 + i * 1.7) * .06 + (1 - su) * .16; c.scale.setScalar(m * (1 - .22 * giu - .13 * k));
      w.avanti.value.set(Math.sin(c.rotation.y), 0, Math.cos(c.rotation.y)); w.chiave.value.set(x + .8, y + 1.5, PEDANA.z + 2.6);
      w.cLuce.value.set(.88, .94, 1).multiplyScalar(Math.max(.03 * luce, fr * (1.05 - .54 * giu + .45 * k)));
      w.cBordo.value.set(.62, .82, 1).lerp(PEZZI[i].bordo, k).multiplyScalar(Math.max(.045 * luce, co * (1 + .6 * k))); w.amb.value = .16 * luce;
      f.position.set(x, PEDANA.h + m * .62, PEDANA.z - .20); f.scale.set(passo * 1.5, m * 1.24, 1); f.material.opacity = (.42 * su + .18 * k) * luce; mPedana.uniforms.posti.value[i].set(x, su * luce * (1 - .6 * giu));
    });
    if (scelta.vis) inquadra(dt, passo, m);
  }

  // ---------------------------------------------------------------- pagina, dito, qualità
  const CORSA = [[65, 1], [70.8, 1.5], [74.6, 1], [90.6, .62], [129, 1], [150, 1.25], [153.4, 2], [FINE, 1]], strade = CORSA.map(([a, k], i) => (a - (i ? CORSA[i - 1][0] : 0)) * k), tutta = strade.reduce((x, y) => x + y, 0);
  const corsa = (f) => { let d = f * tutta, da = 0; for (let i = 0; i < CORSA.length; i++) { if (d <= strade[i] || i === CORSA.length - 1) return Math.min(FINE, da + d / CORSA[i][1]); d -= strade[i]; da = CORSA[i][0]; } };
  const corsia = () => CASA ? CASA.offsetHeight - tel.offsetHeight : document.documentElement.scrollHeight - innerHeight, cima = () => CASA ? CASA.getBoundingClientRect().top + scrollY : 0;
  const letto = () => { const m = corsia(); return m > 0 ? corsa(clamp((CASA ? -CASA.getBoundingClientRect().top : scrollY) / m)) : 0; };
  const inScena = () => !CASA || (CASA.getBoundingClientRect().bottom > 2 && CASA.getBoundingClientRect().top < innerHeight && (volo.i >= 0 || !$("dialog[open]")));   // fuori dallo schermo, o sotto una scheda aperta, la galleria riposa
  addEventListener("pointermove", (ev) => { dito.tx = ev.clientX / largo * 2 - 1; dito.ty = 1 - ev.clientY / alto * 2; dito.tf = 1; }, { passive: true });
  addEventListener("pointerdown", (ev) => { if (volo.i >= 0 || ev.target.closest?.(".g-capo")) return; dito.x = dito.tx = ev.clientX / largo * 2 - 1; dito.y = dito.ty = 1 - ev.clientY / alto * 2; dito.tf = 1; }, { passive: true });
  if (matchMedia("(pointer: coarse)").matches) addEventListener("pointerup", () => { dito.tx = dito.ty = 0; }, { passive: true });
  misura(); let vecchia = largo; addEventListener("resize", () => { if (innerWidth !== vecchia || Math.abs((tel.clientHeight || innerHeight) - alto) > 2) { vecchia = innerWidth; misura(); }
    if (volo.i >= 0) { misureVolo(); if (!prova) scrollTo({ top: altezza(segui.p), behavior: "instant" }); }
  });
  { const c = document.createElement("canvas"); c.width = c.height = 160; const x = c.getContext("2d"), d = x.createImageData(160, 160); for (let i = 0; i < d.data.length; i += 4) { d.data[i] = d.data[i + 1] = d.data[i + 2] = Math.random() * 255; d.data[i + 3] = 255; } x.putImageData(d, 0, 0); $("#velo").style.backgroundImage = `url(${c.toDataURL()})`; $("#velo").style.backgroundSize = 160 / Math.min(devicePixelRatio || 1, 2) + "px"; }
  disegna(letto(), 0); // prepara gli shader prima di togliere l'attesa
  if (!prova || prova.scalda) {   // frasi, luci e programmi vanno nella scheda grafica adesso: caricarli alla prima comparsa farebbe perdere un colpo alla telecamera
    const visti = new Set(), carica = (v) => { if (v && v.isTexture && !v.isRenderTargetTexture && !visti.has(v)) { visti.add(v); if (v.image) r.initTexture(v); } };
    for (const S of [scura, porta]) S.traverse((o) => { for (const m of [o.material].flat()) if (m) { carica(m.map); for (const k in m.uniforms || {}) [m.uniforms[k].value].flat().forEach(carica); } });
    const spenti = []; for (const S of [scura, porta]) S.traverse((o) => { if (!o.visible || o.frustumCulled) { spenti.push([o, o.visible, o.frustumCulled]); o.visible = true; o.frustumCulled = false; } });
    rifletti(scura, (n) => { corpo.material = n ? [mNullo, mMuri] : matsSala; }); r.render(scura, cam); r.render(porta, camP); for (const [o, v, f] of spenti) { o.visible = v; o.frustumCulled = f; }
    for (const p of [20, 60, 95, 150]) disegna(p, 0); r.clear(); disegna(letto(), 0);
  }
  if (CASA && !prova) await new Promise((ok) => CASA.dispatchEvent(new CustomEvent("sf-pronta", { detail: ok })));
  segui.p = letto(); segui.nato = 0; attesa.classList.add("via");
  if (prova) { window.mostra = { get parete() { return { tela, segniT, pennello, pittore, film, r, rifai: () => { pittore.chi = ""; allestisci(vert ? .76 : 1.16); } }; }, nitido: (v) => { ris = v; scala(); }, stato, scura, porta, rt, get apri() { return apri; }, pronta: async () => { if (senzaFilm || !(apri > 0 && apri < 3.3) || Math.abs(film.currentTime - apri) < .004) return false; await new Promise((ok) => { film.onseeked = ok; film.currentTime = apri; }); dipinto = ""; return true; }, molle, FINE, sosta: CORSA, corsa, orologi, lumi, PEZZI, disegna, segui, dito, T, strada: (p) => strada(p) }; return; }
  // la telecamera ha peso: parte e si ferma piano, e un colpo di dito non la fa schizzare
  let guida = letto();
  function peso(tempo) {
    const t = Math.min(.4, tempo), n = Math.max(1, Math.ceil(t / .004)), dt = t / n, w = 5.2;
    for (let i = 0; i < n; i++) {
      guida += (segui.mira - guida) * (1 - Math.exp(-dt * 16)); const d = guida - segui.p, m = 7 + .6 * Math.abs(d), L = 2 * m / w;   // guida: il dito, senza i suoi scattini; L: la spinta cresce sempre meno, così la velocità massima arriva senza spigolo
      segui.v += (w * w * L * Math.tanh(d / L) - 2 * w * segui.v) * dt; segui.p = clamp(segui.p + segui.v * dt, 0, FINE);
    }
    if (Math.abs(segui.mira - segui.p) < .002 && Math.abs(segui.v) < .01) { segui.p = guida = segui.mira; segui.v = 0; }
  }
  // suoni: partono da soli al primo tocco, dovunque sia. Prima di un tocco nessun browser del telefono li lascia partire, e lo scorrimento non vale. Chi li spegne li ritrova spenti
  const Audio3 = window.AudioContext || window.webkitAudioContext, tasto = $(".suono"), entra = $(".accendi"), apple = /iP(hone|ad|od)/.test(navigator.userAgent) || (/Mac/.test(navigator.platform) && navigator.maxTouchPoints > 1); let audio = null, suoni = null, arrivano = null, muto = null, vuole = false, rinasce = false, spento = !Audio3;
  try { if (localStorage.getItem("sf-suono") === "no") spento = true; } catch {}
  const ricorda = () => { try { if (spento) localStorage.setItem("sf-suono", "no"); else localStorage.removeItem("sf-suono"); } catch {} };
  // sempre dentro a un tocco. Sull'iPhone deve sentirsi anche con la levetta su silenzioso; se la pagina sta dentro un'altra Safari ignora la richiesta, e allora un file muto porta il telefono in modalità musica
  function sveglia() {
    audio = audio || new Audio3({ latencyHint: "interactive" }); const p = audio.resume();
    try { if (navigator.audioSession) navigator.audioSession.type = "playback"; } catch {}
    if (apple && navigator.audioSession?.type !== "playback") { muto = muto || Object.assign(new Audio(FILE + "suoni/muto.mp3"), { loop: true }); muto.play().catch(() => {}); }
    return p.catch(() => {});
  }
  async function suono(si) {
    vuole = si; const segna = (a) => { RADICE.classList.toggle("suona", a); tasto.setAttribute("aria-pressed", a); }; segna(si);
    if (!si) { if (suoni) suoni.master.gain.setTargetAtTime(0, audio.currentTime, .12); muto?.pause(); setTimeout(() => { if (!vuole && audio) audio.suspend(); }, 700); return; }
    try {
      sveglia(); if (!suoni) { arrivano = arrivano || caricaSuoni(audio, FILE + "suoni/").then((B) => { suoni = creaSuoni(audio, B); suoni.master.gain.value = 0; }); await arrivano; }
      if (vuole) { suoni.scorda(); suoni.master.gain.setTargetAtTime(.8, audio.currentTime, .35); }
    } catch (e) { console.warn("suoni non disponibili:", e.message); arrivano = suoni = null; vuole = false; segna(false); }
  }
  // prova a far partire i suoni; se il browser non vuole ancora, non succede niente e si riprova al prossimo tocco
  const tenta = () => { if (vuole || spento || document.hidden) return; sveglia().then(() => { if (!vuole && !spento && audio.state === "running") suono(true); }); };
  const daCapo = () => { if (segui.p < 1.2 && segui.nato > .5) { rinasce = true; segui.nato = Math.min(segui.nato, 4.9); } };   // davanti al lupo: i puntini si spargono e lo riformano, stavolta con il suono
  // un tocco davanti al lupo: si riforma con il suono, poi la telecamera cammina da sola fin dentro la sala. Appena si tocca o si scorre, torna a comandare il dito
  let cammino = null, entrando = false; const invito = $(".continua"), ferma = () => { cammino = null; entrando = false; }; for (const n of ["touchmove", "wheel", "keydown"]) addEventListener(n, ferma, { passive: true }); for (const n of ["touchstart", "pointerdown"]) addEventListener(n, () => { if (cammino?.t > 0) ferma(); }, { passive: true });
  const altezza = (p) => { let a = 0, b = 1; for (let i = 0; i < 30; i++) { const m = (a + b) / 2; if (corsa(m) < p) a = m; else b = m; } return cima() + a * corsia(); };
  function cammina(dt) {
    if (!cammino || rinasce || segui.nato < 4.1) return; const c = cammino; c.t += dt; const u = Math.min(1, c.t / c.secondi), k = u < .5 ? 4 * u * u * u : 1 - Math.pow(2 - 2 * u, 3) / 2; scrollTo({ top: altezza(c.a * (.35 * u * u * (3 - 2 * u) + .65 * k)), behavior: "instant" });
    if (u === 1) { cammino = null; setTimeout(() => { if (Math.abs(segui.mira - c.a) < .4) invito.classList.add("si"); }, 2600); }
  }
  addEventListener("scroll", () => { if (!cammino && invito.classList.contains("si")) invito.classList.remove("si"); }, { passive: true });
  async function entraDentro() {
    if (cammino || entrando) return; entrando = true; if (!spento) await Promise.race([suono(true), new Promise((ok) => setTimeout(ok, 4000))]);
    if (!entrando || segui.p > 1.2) { entrando = false; return; } entrando = false; if (vuole) daCapo(); cammino = { t: 0, a: 18.6, secondi: 9.5 };
  }
  // un tocco secco, dovunque: davanti al lupo fa entrare, più avanti accende solo i suoni. I link e il tasto del suono fanno il loro
  let giu = null; const toccata = (dove) => { if (!inScena() || dove.closest?.(CASA ? "a, button:not(.accendi), input, .topbar, dialog" : "a, .suono")) return; if (letto() < 1.2) entraDentro(); else tenta(); };
  addEventListener("touchstart", (e) => { const q = e.touches[0]; giu = e.touches.length === 1 ? [q.clientX, q.clientY, performance.now()] : null; }, { passive: true });
  addEventListener("touchend", (e) => { const q = e.changedTouches[0]; if (giu && Math.hypot(q.clientX - giu[0], q.clientY - giu[1]) < 12 && performance.now() - giu[2] < 700) toccata(e.target); else if (inScena() && !e.target.closest?.("a, .suono")) tenta(); giu = null; }, { passive: true });
  addEventListener("click", (e) => toccata(e.target)); entra.hidden = false;
  if (Audio3) {
    tasto.hidden = false; tasto.addEventListener("click", () => { spento = vuole; ricorda(); suono(!vuole); }); if (!spento && !navigator.connection?.saveData) anticipa(FILE + "suoni/");
    for (const n of ["touchend", "click"]) addEventListener(n, () => { if (vuole && audio && audio.state !== "running" && !document.hidden) sveglia(); }, { passive: true, capture: true });   // dopo una telefonata o lo schermo bloccato
    addEventListener("pointerdown", (e) => { if (vuole && suoni && inScena() && e.target.closest("a, button")) suoni.suona("tocco", audio.currentTime); }, { passive: true });
    document.addEventListener("visibilitychange", () => { if (!audio || !vuole || riposa) return; if (document.hidden) { audio.suspend(); muto?.pause(); } else { audio.resume().catch(() => {}); if (muto) muto.play().catch(() => {}); suoni?.scorda(); } });
    if (navigator.userActivation?.hasBeenActive || navigator.getAutoplayPolicy?.("audiocontext") === "allowed") inScena() && tenta();   // dove il browser lo permette, subito
  }
  let prima = performance.now(), dentroSala = false;
  // nitidezza: si abbassa mentre si scorre solo se il telefono fatica, mai sotto 1,5; se abbassarla non aiuta torna piena. Da fermi è sempre piena
  ascolta = false; battiti.sort((a, b) => a - b); let passo = battiti.length > 7 ? battiti[Math.floor(battiti.length * .3)] : 17, minima = Math.min(piena, 1.5); let soglia = Math.max(19.5, Math.min(passo, 40) * 1.22), buona = piena, tempi = [], eraM = 0, inutili = 0, salite = 0, quieto = 0, libera = false;
  const metti = (v) => { if (Math.abs(v - ris) > .01) { ris = v; scala(); tempi = []; } };
  function qualita(ms, dt) {
    quieto = Math.abs(segui.mira - segui.p) < .02 && Math.abs(segui.v) < .06 ? quieto + dt : 0; if (libera) return;
    if (quieto > .8) return metti(piena); metti(buona);
    if (ms > 200 || segui.nato < 1.5) return; tempi.push(ms); if (tempi.length < 40) return; tempi.sort((a, b) => a - b); passo = Math.min(passo, tempi[12]); soglia = Math.max(19.5, Math.min(passo, 40) * 1.22);   // dentro un'altra pagina Safari va a 30 fino al primo tocco, poi a 60
    const m = tempi.slice(4, 36).reduce((a, b) => a + b, 0) / 32; tempi = [];
    if (eraM && m > eraM * .88) inutili++; else if (eraM) inutili = 0;
    if (inutili > 1) { buona = piena; libera = true; return metti(piena); }   // non è colpa della nitidezza
    eraM = 0; if (m > soglia && buona > minima + .01) { eraM = m; buona = Math.max(minima, buona * .82); } else if (m < soglia * .74 && buona < piena && salite < 2) { salite++; buona = Math.min(piena, buona * 1.15); }
  }
  let riposa = false;
  r.setAnimationLoop((ora) => {
    if (!inScena()) { prima = ora; if (!riposa) { riposa = true; cammino = null; film.pause(); if (vuole && audio) { suoni?.master.gain.setTargetAtTime(0, audio.currentTime, .2); setTimeout(() => { if (riposa) { audio.suspend(); muto?.pause(); } }, 900); } } return; }
    if (riposa) { riposa = false; segui.mira = segui.p = guida = letto(); segui.v = 0; if (vuole && audio) { audio.resume().catch(() => {}); muto?.play().catch(() => {}); suoni?.scorda(); suoni?.master.gain.setTargetAtTime(.8, audio.currentTime, .35); } }
    const ms = ora - prima; prima = ora; const dt = Math.min(.05, ms / 1000);
    if (volo.i < 0) { cammina(dt); segui.mira = letto(); peso(ms / 1000); }
    if (rinasce) { segui.nato = Math.max(-dt, segui.nato - dt * 7); if (segui.nato <= 0 || segui.p > 3) { rinasce = false; if (segui.p > 3) segui.nato = 4.9; else segui.nato = -dt; } }
    disegna(segui.p, dt); if (dentroSala !== segui.p > 6) { dentroSala = !dentroSala; RADICE.classList.toggle("dentro", dentroSala); } if (vuole && suoni && audio.state === "running") suoni.passo(stato(segui.p), audio.currentTime, dt);
    qualita(ms, dt);
  });
}
if (matchMedia("(prefers-reduced-motion: reduce)").matches && !prova) piatto(); else avvia().catch((e) => { console.error(e); piatto(); });
