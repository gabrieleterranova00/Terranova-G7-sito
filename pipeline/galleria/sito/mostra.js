// SEVENFROST · la galleria. Una sola idea: si entra dal lupo, si esce dal lupo.
// La posizione della pagina (p, da 0 a 100) decide tutto: telecamera, luci, testi. Nessun video.
import * as T from "./lib/three.module.js";

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const prova = window.__prova || null;                       // solo per i controlli automatici
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, t) => a + (b - a) * t;
const tra = (x, a, b) => clamp((x - a) / (b - a)), liscio = (x, a, b) => { const t = tra(x, a, b); return t * t * (3 - 2 * t); };
const V = (x, y, z) => new T.Vector3(x, y, z), C = (h) => new T.Color(h);

// ------------------------------------------------------------------ materiali della mostra
const PEZZI = [
  { n: "polo", x: -1.7, z: -9, yaw: .20, nome: "POLO", logo: "g7-filo-blu", petto: [.657, .279], alto: 30, px: 960, guadagno: .82, luce: C("#9cc4e6"), centro: C("#3f86cf"), orlo: C("#123a70"), bordo: C("#a9d6f5"), acceso: 6.2, spento: 38.3 },
  { n: "tshirt", x: 1.7, z: -18.4, yaw: -.20, nome: "T-SHIRT", logo: "g7-filo", petto: [.642, .265], alto: 30, px: 1004, guadagno: 2.1, luce: C("#cfe2ee"), centro: C("#f4faff"), orlo: C("#c3dcee"), bordo: C("#eef8ff"), acceso: 36.9, spento: 53 },
  { n: "maglione", x: -1.62, z: -27.8, yaw: .17, nome: "MAGLIONE", logo: "lupo-filo", petto: [.649, .282], alto: 29, px: 1030, guadagno: 2.1, luce: C("#8fbbe0"), centro: C("#b4d8f2"), orlo: C("#5f9ccd"), bordo: C("#d3ecfb"), acceso: 51.6, spento: 999 },
];
const PAD = { x: 4.6, h: 4.4, z0: 12.15, z1: -34.85, passo: 4.7, led: 2.85 };   // il padiglione, in metri
const ALTO = 2.6, YC = 2.12, SALA_Z = -200;                  // la sala bianca dello sport sta lontano, a z = -200
const versore = (g) => V(Math.sin(g.yaw), 0, Math.cos(g.yaw));

// ------------------------------------------------------------------ caricamento, con avanzamento vero
const PESO = 5.3e6; let presi = 0;
const avanza = (n) => { presi += n; $("#attesa").style.setProperty("--p", clamp(presi / PESO, .02, 1)); };
async function prendi(u) {
  const r = await fetch(u); if (!r.ok) throw new Error(u);
  if (!r.body) { const b = await r.arrayBuffer(); avanza(b.byteLength); return b; }
  const l = r.body.getReader(), k = []; let n = 0;
  for (;;) { const { done, value } = await l.read(); if (done) break; k.push(value); n += value.length; avanza(value.length); }
  const b = new Uint8Array(n); let i = 0; for (const c of k) { b.set(c, i); i += c.length; } return b.buffer;
}
const dati = async (n) => { const t = atob(JSON.parse(new TextDecoder().decode(await prendi(`a/${n}.json`))).b), b = new Uint8Array(t.length); for (let i = 0; i < t.length; i++) b[i] = t.charCodeAt(i); return b.buffer; };
const TIPO = { webp: "image/webp", png: "image/png" };
async function trama(u, o = {}) {
  const im = await createImageBitmap(new Blob([await prendi("a/" + u)], { type: TIPO[u.split(".").pop()] }), { premultiplyAlpha: "none", colorSpaceConversion: "none", imageOrientation: o.capovolta === false ? "none" : "flipY" });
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
uniform sampler2D luci,luciLed; uniform vec3 on, tinta0, tinta1, tinta2; uniform float led,fronte;
vec3 cotta(vec2 uv,float z){vec3 l=texture2D(luci,uv).rgb;l=l*l*1.8*on;float b=texture2D(luciLed,uv).r;return tinta0*l.r+tinta1*l.g+tinta2*l.b+vec3(.66,.83,1.)*b*b*1.8*led*smoothstep(fronte-2.,fronte+1.,z);}`;
const VERT = `
attribute vec2 uv1; varying vec2 vUv,vLuce; varying vec3 vP,vN;
void main(){vUv=uv;vLuce=uv1;vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;vN=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*w;}`;
const VSEMPLICE = `
varying vec2 vUv; varying vec3 vP,vN;
void main(){vUv=uv;vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;vN=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*w;}`;

const tel = $("#scena"), attesa = $("#attesa");
const piatto = () => { document.documentElement.classList.add("piatto"); attesa.classList.add("via"); };

async function avvia() {
  const r = new T.WebGLRenderer({ canvas: tel, antialias: true, powerPreference: "high-performance" });
  r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1.12; r.autoClear = false; r.setClearColor(0x020305, 1);
  const piccolo = Math.min(screen.width, screen.height) < 700, aniso = Math.min(8, r.capabilities.getMaxAnisotropy());

  // ogni quanto il browser concede un fotogramma, misurato a vuoto durante l'attesa (dentro altre pagine spesso sono 30 al secondo: non è lentezza)
  const battiti = []; let ascolta = true; { let x = 0; const b = (t) => { if (x) battiti.push(t - x); x = t; if (ascolta) requestAnimationFrame(b); }; requestAnimationFrame(b); }
  const [sala, puntiLupo, geo, tr, largaB] = await (async () => {
    const G = ["polo", "tshirt", "maglione", "spalle"], imm = { luci: trama("luci.webp", { capovolta: false, mip: false }), luciLed: trama("luci-led.webp", { capovolta: false, mip: false }), pavimento: trama("pavimento.webp", { ripeti: true, aniso }), piume: trama("piume.webp", { aniso }), abeti: trama("abeti.webp", { colore: true, aniso: 2 }), maglia: trama("maglia.webp", { ripeti: true, aniso }), fessura: trama("fessura.webp", { mip: false }), chiarore: trama("chiarore.webp", { mip: false }), muro: trama("muro.webp", { ripeti: true, aniso }) };
    for (const n of G) imm[n] = trama(n + ".webp", { colore: true, aniso }); for (const n of ["polo", "tshirt", "maglione"]) imm["scena-" + n] = trama("scena-" + n + ".webp", { colore: true, aniso }); for (const n of ["g7-filo", "g7-filo-blu", "lupo-filo"]) imm[n] = trama(n + ".webp", { colore: true, aniso });
    const k = Object.keys(imm), [s, l, gg, tt, lar] = await Promise.all([dati("padiglione"), dati("lupo"), Promise.all(G.map((n) => dati(n))), Promise.all(k.map((n) => imm[n])), dati("fessura-larga"), document.fonts.load('900 40px "Montserrat"'), document.fonts.load('italic 900 40px "Montserrat"'), document.fonts.load('600 40px "Crimson Text"')]);
    return [maglia(s, true), l, Object.fromEntries(G.map((n, i) => [n, maglia(gg[i])])), Object.fromEntries(k.map((n, i) => [n, tt[i]])), lar];
  })();

  // ---------------------------------------------------------------- scena scura
  const scura = new T.Scene(), chiara = new T.Scene(), cam = new T.PerspectiveCamera(50, 1, .05, 90);
  const U = { ora: { value: 0 }, on: { value: V(0, 0, 0) }, nebbia: { value: C("#060c17") }, fitta: { value: .014 }, luci: { value: tr.luci }, luciLed: { value: tr.luciLed }, led: { value: 1 }, fronte: { value: 12 }, mezzo: { value: PAD.x }, tinta0: { value: PEZZI[0].luce }, tinta1: { value: PEZZI[1].luce }, tinta2: { value: PEZZI[2].luce } };
  const riflesso = { value: null }, matRif = { value: new T.Matrix4() };
  sala.clearGroups(); sala.addGroup(0, 6, 0); sala.addGroup(6, Infinity, 1);
  const mMuri = new T.ShaderMaterial({ uniforms: U, vertexShader: VERT, fragmentShader: `
    varying vec2 vUv,vLuce; varying vec3 vP,vN; ${NEBBIA}${LUCI}${RUMORE}
    void main(){ vec3 v=cameraPosition-vP; float d=length(v); v/=d; vec3 l=cotta(vLuce,vP.z); float tetto=step(.5,-vN.y)*step(${(PAD.h - .05).toFixed(2)},vP.y);
      float g=.8+.4*vago(vP.xz*2.+vP.yy*3.); vec3 c=vec3(.052,.058,.066)*g*l*1.25; float fr=pow(1.-abs(dot(v,normalize(vN))),4.);
      float gi=min(abs(fract(vP.x/2.3+.5)-.5)*2.3,abs(fract((vP.z-${PAD.z0})/2.35+.5)-.5)*2.35); c*=1.-tetto*.7*(1.-smoothstep(.004,.012+d*.001,gi));
      c+=vec3(.010,.021,.042)*(.10+fr*.9)*(1.-tetto*.75)*smoothstep(.0,.1,led+.1); gl_FragColor=vec4(conNebbia(c,d),1.); ${USCITA} }` });
  const RIFL = `uniform sampler2D riflesso; varying vec4 vR;
    vec3 specchio(vec2 sp,float ruvido,vec2 on){ vec3 s=vec3(0.); float w=0.;
      for(int i=0;i<6;i++){ float f=float(i)/5.; float k=1.-.6*f; vec2 q=sp+on+vec2(0.,-1.)*f*f*.11*(.35+ruvido); s+=textureLod(riflesso,q,ruvido*(2.6+f*2.6)+.4).rgb*k; w+=k; } return s/w; }`;
  const VPAV = `attribute vec2 uv1; varying vec2 vUv,vLuce; varying vec3 vP; varying vec4 vR; uniform mat4 matRif;
    void main(){vUv=uv;vLuce=uv1;vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;vR=matRif*w;gl_Position=projectionMatrix*viewMatrix*w;}`;
  const mPav = new T.ShaderMaterial({ uniforms: { ...U, riflesso, matRif, pavimento: { value: tr.pavimento } }, vertexShader: VPAV, fragmentShader: `
    varying vec2 vUv,vLuce; varying vec3 vP; uniform sampler2D pavimento; uniform float ora; ${NEBBIA}${LUCI}${RIFL}
    void main(){ vec3 a=texture2D(pavimento,vP.xz/6.3).rgb, b=texture2D(pavimento,vP.xz/1.9+.4).rgb; vec3 v=cameraPosition-vP; float d=length(v); v/=d;
      float fr=.05+.95*pow(1.-max(v.y,0.),4.); vec2 las=vec2(vP.x/2.1+.5,(vP.z-${PAD.z0})/2.35); float giunto=min(abs(fract(las.x+.5)-.5)*2.1,abs(fract(las.y+.5)-.5)*2.35); float g=1.-smoothstep(.003,.009+d*.0011,giunto);
      float tono=.86+.28*fract(sin(dot(floor(las),vec2(12.7,78.2)))*437.5); vec2 on=(vec2(a.b,b.b)-.5)*.016/(1.+d*.14); float ruv=(.42+.45*b.r+.25*a.r);
      vec3 luce=cotta(vLuce,vP.z); vec3 c=vec3(.052,.056,.063)*tono*(.55+.95*b.r)*luce*1.3*(1.-g*.6)+specchio(vR.xy/vR.w,ruv,on)*fr*(.82+.3*b.r)*(1.-g*.55);
      gl_FragColor=vec4(conNebbia(c,d),1.); ${USCITA} }` });
  const corpo = new T.Mesh(sala, [mPav, mMuri]); corpo.frustumCulled = false; scura.add(corpo);

  // linee di luce sul soffitto: si accendono davanti a chi entra
  const mLed = new T.ShaderMaterial({ uniforms: U, vertexShader: VSEMPLICE, fragmentShader: `varying vec3 vP; ${NEBBIA} uniform float led,fronte; void main(){ float a=led*smoothstep(fronte-.6,fronte+.2,vP.z); gl_FragColor=vec4(conNebbia(mix(vec3(.012,.018,.028),vec3(2.1,2.7,3.3),a),distance(vP,cameraPosition)*.6),1.); ${USCITA} }` });
  const linee = new T.InstancedMesh(new T.BoxGeometry(.045, .03, PAD.passo - .24), mLed, 20); { const M = new T.Matrix4(); let i = 0; for (let z = PAD.z0 - PAD.passo / 2; z > PAD.z1; z -= PAD.passo) for (const l of [-1, 1]) linee.setMatrixAt(i++, M.makeTranslation(l * PAD.led, PAD.h - .035, z)); linee.count = i; }
  mLed.vertexShader = VSEMPLICE.replace("modelMatrix*vec4(position,1.)", "modelMatrix*instanceMatrix*vec4(position,1.)"); linee.frustumCulled = false; scura.add(linee);

  const VUOTO = new T.DataTexture(new Uint8Array(4), 1, 1); VUOTO.needsUpdate = true;
  // pannelli di luce: lisci, alti come una porta
  const PN = { w: 2.7, h: 3.9, dietro: 1.25, y: 2.05 }, gPan = new T.PlaneGeometry(1, 1), pannelli = [], aloni = [], quadri = Array.from({ length: 4 }, () => new T.Vector4()), tinte = Array.from({ length: 4 }, () => V(0, 0, 0));
  const mRetro = new T.MeshBasicMaterial({ color: 0x030507 });
  const alone = (() => { const c = document.createElement("canvas"); c.width = c.height = 128; const x = c.getContext("2d"), g = x.createRadialGradient(64, 64, 0, 64, 64, 64); for (let i = 0; i <= 12; i++) { const t = i / 12; g.addColorStop(t, `rgba(255,255,255,${(Math.pow(1 - t, 2.6)).toFixed(3)})`); } x.fillStyle = g; x.fillRect(0, 0, 128, 128); return new T.CanvasTexture(c); })();
  // ogni capo ha il suo luogo: x, y = vento dei fiocchi; z = quanti; w = foschia; orizzonte in altezza (0 = basso)
  const LUOGHI = { polo: { vento: [.03, -.10, .55, .25], oriz: .425, forza: 1.55 }, tshirt: { vento: [.42, -.07, .80, .55], oriz: .43, forza: 1.22, cupo: 2.1 }, maglione: { vento: [-.04, -.13, .75, .90], oriz: .475, forza: 1.38 } };
  function pannello(q, yaw, w, h, centro, orlo, luce, i, g) {
    const grp = new T.Group(); grp.position.copy(q); grp.rotation.y = yaw; const S = g && LUOGHI[g.n];
    const m = new T.ShaderMaterial({ uniforms: { ...U, acc: { value: 0 }, cresce: { value: 0 }, tono: { value: 1 }, centro: { value: centro }, orlo: { value: orlo }, scena: { value: S ? tr["scena-" + g.n] : VUOTO }, vento: { value: S ? new T.Vector4(...S.vento) : new T.Vector4() }, oriz: { value: S ? S.oriz : 0 }, cupo: { value: S && S.cupo || 1 }, forza: { value: S ? S.forza : 1 } }, vertexShader: VSEMPLICE.replace("varying vec3 vP,vN;", "varying vec3 vP,vN,vO;").replace("vP=w.xyz;", "vP=w.xyz;vO=(cameraPosition-modelMatrix[3].xyz)*mat3(normalize(modelMatrix[0].xyz),normalize(modelMatrix[1].xyz),normalize(modelMatrix[2].xyz));"), fragmentShader: `
      varying vec2 vUv; varying vec3 vP,vO; uniform float acc,cresce,tono,oriz,forza,cupo; uniform vec3 centro,orlo; uniform sampler2D scena; uniform vec4 vento; uniform float ora; ${NEBBIA}${RUMORE}
      ${S ? `const vec2 MIS=vec2(${w.toFixed(2)},${h.toFixed(2)});
      vec2 molle(vec2 x,vec2 l){ return l*x/(l+abs(x)); }
      float neve(vec2 p,float n,float t){ p*=n; vec2 v=vento.xy*n*t; p-=v; vec2 i=floor(p),f=fract(p)-.5; float c=caso(i+n), e=caso(i.yx+n*1.7); vec2 o=vec2(c-.5,e-.5)*.62+vec2(sin(ora*.9+c*40.),0.)*.10; float r=length((f-o)*vec2(1.,1.-.25*abs(vento.x))); return smoothstep(.055+.05*e,.0,r)*step(1.-vento.z*.62,c); }` : ""}
      void main(){ float lon=abs(vUv.y-${S ? "oriz" : ".5"}), su=smoothstep(cresce*1.25,cresce*1.25-.70*min(1.,cresce*2.2+.06),lon); float o=min(min(vUv.x,1.-vUv.x)*${w.toFixed(1)},min(vUv.y,1.-vUv.y)*${h.toFixed(1)}); vec3 c;
      ${S ? `vec2 q=(vUv-.5)*MIS, occhio=(q-vO.xy)/max(vO.z,.4);                      // direzione dello sguardo attraverso lo schermo
        float lato=smoothstep(.16,.46,abs(vUv.x-.5)), lontano=mix(smoothstep(0.,oriz,vUv.y),mix(1.,.55,lato),step(oriz,vUv.y));
        vec2 z=q*.952+molle(occhio*lontano*.42,vec2(.10,.09))+vec2(0.,.02); vec2 u=z/vec2(2.925,3.9)+.5; c=texture2D(scena,u).rgb;
        float fo=vago(vec2(u.x*2.2-ora*.045,u.y*3.1+ora*.012))*.65+vago(vec2(u.x*5.1+ora*.06,u.y*7.))*.35; float fascia=exp(-pow((u.y-oriz-.03)/.13,2.)); vec3 alba=texture2D(scena,vec2(.5,oriz+.06),4.).rgb; c=mix(c,alba,fascia*vento.w*smoothstep(.38,.80,fo)*.62);
        vec2 a1=q+occhio*.9, a2=q+occhio*.35, a3=q-occhio*.05; float t=ora; float fi=neve(a1,5.2,t*.55)*.45+neve(a2+7.,3.1,t*.8)*.7+neve(a3+3.,1.75,t*1.15)*.9; c+=alba*fi*.55+vec3(.10,.13,.17)*fi; c=pow(c,vec3(cupo))*forza*(.86+.14*smoothstep(.75,.2,length(vUv-.5)));` : `vec2 q=(vUv-vec2(.5,.54))*vec2(1.05,1.); float r=dot(q,q); c=mix(centro,orlo,smoothstep(.0,.36,r))*1.45;`}
        float vetro=smoothstep(0.,.018,o); c=mix(vec3(dot(c,vec3(.25,.60,.15)))*vec3(.50,.76,1.10),c,tono)*su*acc*vetro+vec3(.0030,.0052,.0092)*(.5+.9*vUv.y)*vetro; gl_FragColor=vec4(conNebbia(c,distance(vP,cameraPosition)*.6),1.); ${USCITA} }` });
    const pan = new T.Mesh(gPan, m), re = new T.Mesh(new T.BoxGeometry(w + .10, h + .10, .09), mRetro); pan.scale.set(w, h, 1); re.position.z = -.055; grp.add(pan, re); scura.add(grp); pannelli.push(m); quadri[i].set(q.x, q.y, q.z, w / 2);
    const al = new T.Sprite(new T.SpriteMaterial({ map: alone, color: luce.clone(), blending: T.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0 })); al.position.copy(q).add(V(Math.sin(yaw) * .3, 0, Math.cos(yaw) * .3)); al.scale.set(w * 2.7, h * 1.9, 1); al.renderOrder = 3; scura.add(al); aloni.push(al.material);
  }
  PEZZI.forEach((g, i) => pannello(V(g.x, PN.y, g.z).addScaledVector(versore(g), -PN.dietro), g.yaw, PN.w, PN.h, g.centro, g.orlo, g.luce, i, g));
  pannello(V(0, 2.05, PAD.z1 + .22), 0, 2.0, 3.9, C("#ffffff"), C("#dcebf7"), C("#dcebf7"), 3);

  // notte fuori: cielo, neve, abeti
  const NOTTE = `const vec3 oriz=vec3(.031,.069,.143); uniform float mezzo;
    vec3 volta(vec3 d){ float y=max(d.y,0.); vec3 c=mix(oriz,vec3(.0075,.018,.047),smoothstep(0.,.55,y)); float n=vago(d.xz/(y+.22)*1.3)*.6+vago(d.xz/(y+.22)*3.1)*.4; c*=.80+.55*smoothstep(.35,.8,n); vec3 l=normalize(vec3(-.55,.42,-1.)); float m=max(dot(d,l),0.); return c+vec3(.10,.17,.28)*(pow(m,14.)*.35+pow(m,120.)*.5); }`;
  const volta = new T.Mesh(new T.SphereGeometry(80, 32, 20), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, uniforms: U, vertexShader: `varying vec3 vD; void main(){vD=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`, fragmentShader: `varying vec3 vD; ${RUMORE}${NOTTE} void main(){ gl_FragColor=vec4(volta(normalize(vD)),1.); ${USCITA} }` })); volta.renderOrder = -2; volta.frustumCulled = false; scura.add(volta);
  const CHIARORE = `uniform vec3 on,tinta0,tinta1,tinta2; uniform float led,fronte;
    vec3 chiarore(float z){ float a=exp(-pow((z-(PZ0))/4.2,2.)),b=exp(-pow((z-(PZ1))/4.2,2.)),c=exp(-pow((z-(PZ2))/4.2,2.)); return vec3(.60,.80,1.)*led*smoothstep(fronte-3.,fronte+1.,z)*.75+tinta0*on.x*a*1.1+tinta1*on.y*b*1.5+tinta2*on.z*c*1.2; }`.replace("PZ0", (PEZZI[0].z + 1).toFixed(1)).replace("PZ1", (PEZZI[1].z + 1).toFixed(1)).replace("PZ2", (PEZZI[2].z + 1).toFixed(1));
  const neve = new T.Mesh(new T.PlaneGeometry(150, 150), new T.ShaderMaterial({ uniforms: U, vertexShader: VSEMPLICE, fragmentShader: `varying vec3 vP; ${RUMORE}${NOTTE}${CHIARORE}
    void main(){ float d=distance(vP,cameraPosition), l=max(abs(vP.x)-mezzo,0.); vec2 q=vP.xz; float e=.35, h=vago(q*.35)*1.4+vago(q*1.1)*.45, hx=vago((q+vec2(e,0.))*.35)*1.4+vago((q+vec2(e,0.))*1.1)*.45; float om=clamp(.62+(h-hx)*1.5,.18,1.3);
      vec3 c=vec3(.070,.132,.240)*om+chiarore(vP.z)*(exp(-l/1.3)*.30+exp(-l/4.5)*.07)*(.55+.45*om); c+=vec3(.5,.7,1.)*step(.992,caso(floor(q*46.)))*exp(-d*.16)*.18; gl_FragColor=vec4(mix(oriz,c,exp(-max(d-6.,0.)*.030)),1.); ${USCITA} }` })); neve.rotation.x = -Math.PI / 2; neve.position.set(0, -.16, -12); scura.add(neve);
  const bosco = (() => {
    let s = 41; const c = () => (s = (s * 16807) % 2147483647) / 2147483647, P = [], meta = piccolo ? 120 : 190; let giri = 0;
    while (P.length < meta && giri++ < 9000) { const l = c() < .5 ? -1 : 1, fondo = c() < .16, q = fondo ? [(c() - .5) * 34, PAD.z1 - 7 - c() * 20] : [l * (6.2 + 24 * Math.pow(c(), 1.5)), 13 - c() * 62]; const h = 3.6 + 4.2 * c() + .09 * Math.abs(q[0]); if (P.some((o) => Math.hypot(o[0] - q[0], o[1] - q[1]) < 1.5 + .13 * h)) continue; P.push([q[0], q[1], h, Math.floor(c() * 4) + (c() < .5 ? .5 : 0), fondo ? 1 : 0]); }
    const g = new T.InstancedBufferGeometry(), b = new T.PlaneGeometry(1, 1); g.index = b.index; g.setAttribute("position", b.attributes.position); g.setAttribute("uv", b.attributes.uv); g.setAttribute("a", new T.InstancedBufferAttribute(new Float32Array(P.flatMap((p) => p.slice(0, 4))), 4)); g.setAttribute("f", new T.InstancedBufferAttribute(new Float32Array(P.map((p) => p[4])), 1)); g.instanceCount = P.length;
    const m = new T.ShaderMaterial({ alphaToCoverage: true, side: T.DoubleSide, uniforms: { ...U, t: { value: tr.abeti } }, vertexShader: `attribute vec4 a; attribute float f; varying vec2 vUv; varying vec3 vP; varying float vT; uniform float mezzo;
      void main(){ vec3 p=vec3(a.x+sign(a.x)*mezzo*(1.-f),-.30,a.y); vec2 v=normalize(cameraPosition.xz-p.xz+1e-3); float w=a.z*.515, sp=step(.4,fract(a.w)); p+=vec3(v.y,0.,-v.x)*position.x*w; p.y+=uv.y*a.z*1.03; vUv=vec2((floor(a.w)+mix(uv.x,1.-uv.x,sp))*.25,uv.y); vP=p; vT=.62+.5*fract(a.x*7.3+a.y); gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }`, fragmentShader: `
      varying vec2 vUv; varying vec3 vP; varying float vT; uniform sampler2D t; ${RUMORE}${NOTTE}${CHIARORE}
      void main(){ vec4 q=texture2D(t,vUv); float a=clamp((q.a-.42)/max(fwidth(q.a),.02)+.5,0.,1.); if(a<.3) discard; float d=distance(vP,cameraPosition), l=max(abs(vP.x)-mezzo,0.);
        vec3 c=q.rgb*vT*(vec3(.62,.78,1.)*.50+chiarore(vP.z)*exp(-l/3.2)*exp(-max(vP.y,0.)/3.4)*1.5); gl_FragColor=vec4(mix(oriz*.92,c,exp(-max(d-4.,0.)*.036)),a); ${USCITA} }` });
    const o = new T.Mesh(g, m); o.frustumCulled = false; scura.add(o); return o;
  })();
  const fiocchi = (() => {
    const n = piccolo ? 900 : 1700, a = new Float32Array(n * 4); let s = 5; const c = () => (s = (s * 16807) % 2147483647) / 2147483647; for (let i = 0; i < n * 4; i++) a[i] = c();
    const g = new T.BufferGeometry(); g.setAttribute("position", new T.BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute("d", new T.BufferAttribute(a, 4));
    const m = new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { ...U, px: { value: 1 } }, vertexShader: `attribute vec4 d; varying float vA; varying vec3 vC; uniform float ora,px,mezzo; ${CHIARORE}
      void main(){ float l=d.x<.5?-1.:1., x=fract(d.x*2.); vec3 p; p.x=l*(mezzo+.35+11.*x*x)+sin(ora*.5+d.w*40.)*.22; p.y=mod(d.y*8.4-ora*(.42+.34*d.w),8.4)-.2; float z0=cameraPosition.z+1.; p.z=z0-mod(z0-d.z*34.+ora*.12,34.)+cos(ora*.37+d.w*23.)*.2;
        vec4 v=viewMatrix*vec4(p,1.); gl_Position=projectionMatrix*v; float z=-v.z; vA=smoothstep(.6,2.2,z)*smoothstep(33.,18.,z)*(.45+.55*d.w); vC=vec3(.24,.35,.52)+chiarore(p.z)*exp(-(abs(p.x)-mezzo)/2.6)*.55; gl_PointSize=clamp(px*(.024+.034*d.w*d.w)/z,1.3,20.); }`, fragmentShader: `varying float vA; varying vec3 vC; void main(){ float r=length(gl_PointCoord-.5); gl_FragColor=vec4(vC,vA*smoothstep(.5,.12,r)); ${USCITA} }` });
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
      float F=.045+.955*pow(1.-abs(dot(v,N)),4.5); float a=clamp(op*.90+F*.42*(1.-op)+.04,0.,1.); vec3 c=br*op+rif*min(F,.55)*(1.-op*.75)+vec3(.0016,.003,.006)*(1.-op); float fo=exp(-d*fitta*.7); gl_FragColor=vec4(c*fo+nebbia*(1.-fo)*a,a); ${USCITA} }` });
  const vetri = [-1, 1].map((l) => { const o = new T.Mesh(new T.PlaneGeometry(PAD.z0 - PAD.z1, PAD.h), mVetro); o.rotation.y = -l * Math.PI / 2; o.position.set(l * PAD.x, PAD.h / 2, (PAD.z0 + PAD.z1) / 2); o.renderOrder = 1; o.frustumCulled = false; scura.add(o); return o; });
  const vetroF = new T.Mesh(new T.PlaneGeometry(PAD.x * 2, PAD.h), mVetro); vetroF.position.set(0, PAD.h / 2, PAD.z1); vetroF.renderOrder = 1; scura.add(vetroF);

  // capi: foto vera del capo su una superficie in rilievo, ricamo e maglia aggiunti da vicino
  const proiezione = (() => { const R = ["Pochi segni,", "fatti bene."], c = document.createElement("canvas"), x = c.getContext("2d"), f = '600 170px "Crimson Text"'; x.font = f; c.width = Math.ceil(Math.max(...R.map((t) => x.measureText(t).width))) + 60; c.height = 400; x.font = f; x.fillStyle = "#fff"; x.textAlign = "center"; R.forEach((t, i) => x.fillText(t, c.width / 2, 158 + i * 176)); const t = new T.CanvasTexture(c); t.anisotropy = aniso; return [t, c.width / c.height]; })();
  function capo(n, d) {
    const w = d.px, h = 1280, lato = d.alto ? d.alto / 520 / .90625 : 1;
    const m = new T.ShaderMaterial({ transparent: true, side: T.DoubleSide, uniforms: { ...U, foto: { value: tr[n] }, logo: { value: d.logo ? tr[d.logo] : VUOTO }, trama: { value: tr.maglia }, dove: { value: d.petto ? new T.Vector4((6 + d.petto[0] * (w - 12)) / w, 1 - (6 + d.petto[1] * (h - 12)) / h, lato, 1) : new T.Vector4(9, 9, 1, 0) }, rap: { value: w / h }, guad: { value: d.guadagno }, chiave: { value: V(0, 4, 0) }, cLuce: { value: C("#fff") }, cBordo: { value: C("#fff") }, avanti: { value: V(0, 0, 1) }, amb: { value: .1 }, vis: { value: 1 }, fitto: { value: n === "maglione" ? 17 : 30 }, proi: { value: n === "maglione" ? proiezione[0] : VUOTO }, dProi: { value: new T.Vector4(9, 9, 1, 1) }, kProi: { value: 0 } }, vertexShader: VSEMPLICE, fragmentShader: `
      varying vec2 vUv; varying vec3 vP,vN; uniform sampler2D foto,logo,trama,proi; uniform vec4 dove,dProi; uniform float kProi; uniform float rap,guad,amb,vis,fitto; uniform vec3 chiave,cLuce,cBordo,avanti; ${NEBBIA}
      void main(){ vec4 t=texture2D(foto,vUv); float a=smoothstep(.12,.8,t.a)*vis; if(a<.01) discard; vec3 N=normalize(vN), Vv=normalize(cameraPosition-vP); if(!gl_FrontFacing) N=-N;
        vec2 um=vUv*vec2(rap,1.)*fitto; float k=1.-smoothstep(.012,.10,length(fwidth(um))); vec3 tx=texture2D(trama,um).rgb;
        vec3 alb=t.rgb*guad; alb*=mix(1.,.42+1.0*tx.b,k*.85); vec3 dx=normalize(cross(vec3(0,1,0),avanti)); N=normalize(N+(dx*(tx.r-.5)+vec3(0,1,0)*(tx.g-.5))*k*1.3);
        vec2 l=(vUv-dove.xy)*vec2(rap,1.)/dove.z+.5; float filo=0.; 
        if(dove.w>.5&&l.x>-.1&&l.x<1.1&&l.y>-.1&&l.y<1.1){ vec4 q=texture2D(logo,l); float o=texture2D(logo,l+vec2(-.010,.014),2.5).a; filo=smoothstep(.25,.75,q.a); alb*=1.-.62*o*(1.-filo);
          float lu=dot(q.rgb,vec3(.3,.6,.1)); vec2 gr=vec2(dFdx(lu),dFdy(lu)); alb=mix(alb,q.rgb*(.62+.75*lu),filo); N=normalize(mix(N,normalize(N+dx*(lu-.55)*.9),filo)); }
        vec3 L=normalize(chiave-vP), H=normalize(L+Vv); float dif=max(0.,(dot(N,L)+.22)/1.22), nv=max(dot(N,Vv),0.);
        float taglio=smoothstep(.10,.95,1.-dot(N,avanti)), lustro=pow(max(dot(N,H),0.),mix(9.,26.,filo))*mix(.028,.30,filo);
        vec3 c=alb*(cLuce*dif*1.55+amb*mix(cLuce,cBordo,.5))+lustro*cLuce+cBordo*taglio*(.05+alb*.9)*1.5+cBordo*pow(1.-nv,3.)*.10;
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
    for (let i = 0; i < n; i++) a.set([(c() - .5) * 7, c() * 4 + .1, 6 - c() * 38, c()], i * 4);
    const g = new T.BufferGeometry(); g.setAttribute("position", new T.BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute("d", new T.BufferAttribute(a, 4));
    const m = new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { ...U, px: { value: 1 } }, vertexShader: `attribute vec4 d; varying float vA; varying vec3 vC; uniform float ora,px; uniform vec3 on,tinta0,tinta1,tinta2;
      void main(){ vec3 p=d.xyz; float f=d.w*6.283; p+=vec3(sin(ora*.13+f*3.),sin(ora*.17+f*5.),cos(ora*.11+f*7.))*.35; vec4 v=viewMatrix*vec4(p,1.); gl_Position=projectionMatrix*v; float z=-v.z;
        vC=tinta0*on.x*exp(-pow((p.z+8.5)/3.2,2.))+tinta1*on.y*exp(-pow((p.z+17.9)/3.2,2.))+tinta2*on.z*exp(-pow((p.z+27.3)/3.2,2.));
        vA=smoothstep(.25,1.2,z)*smoothstep(15.,5.,z)*(.35+.65*fract(d.w*17.)); gl_PointSize=clamp(px*(.012+.014*fract(d.w*31.))/z,1.,14.); }`, fragmentShader: `varying float vA; varying vec3 vC; void main(){ float r=length(gl_PointCoord-.5); gl_FragColor=vec4(vC*vA*.8*smoothstep(.5,.05,r),1.); ${USCITA} }` });
    const p = new T.Points(g, m); p.frustumCulled = false; p.renderOrder = 4; scura.add(p); return m;
  })();

  // ---------------------------------------------------------------- sala bianca: lo sport
  const CH = { ora: U.ora, luce: { value: 0 }, nebbia: { value: C("#dfe8ef") }, fitta: { value: 0 } };
  const FONDO = `uniform float luce; vec3 fondo(vec3 d){ float y=d.y; vec3 c=mix(vec3(.30,.42,.53),vec3(.42,.56,.68),smoothstep(-.02,.30,y)); c=mix(c,vec3(.16,.27,.40),smoothstep(.25,1.,y)); float s=exp(-dot(d.xy-vec2(0.,.13),d.xy-vec2(0.,.13))*5.); return (c*(.62+.95*s))*luce; }`;
  const cielo = new T.Mesh(new T.SphereGeometry(40, 32, 20), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, uniforms: CH, vertexShader: `varying vec3 vD; void main(){vD=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`, fragmentShader: `varying vec3 vD; ${FONDO} void main(){ gl_FragColor=vec4(fondo(normalize(vD)),1.); ${USCITA} }` })); cielo.renderOrder = -1; chiara.add(cielo);
  const ombre = Array.from({ length: 4 }, () => new T.Vector4(0, -999, 1, 0));
  const mPavC = new T.ShaderMaterial({ uniforms: { ...CH, riflesso, matRif, strisce: { value: 0 }, forza: { value: 1 }, ombre: { value: ombre } }, vertexShader: VPAV.replace("attribute vec2 uv1;", "").replace("vLuce=uv1;", "vLuce=uv;"), fragmentShader: `
    varying vec2 vUv; varying vec3 vP; uniform float strisce,forza; uniform vec4 ombre[4]; ${RIFL}${FONDO}
    void main(){ vec3 v=vP-cameraPosition; float d=length(v); vec3 dir=v/d; vec2 q=vP.xz-vec2(0.,${SALA_Z.toFixed(1)});
      vec3 c=vec3(.34,.45,.55)*luce; float x=q.x*.94+q.y*.34, aa=fwidth(x)+.002; float fin=smoothstep(-9.,-3.,q.y-lerpa(strisce))*forza;
      float s1=smoothstep(.34+aa,.34,abs(x+.52)), s2=smoothstep(.15+aa,.15,abs(x-.22)); c=mix(c,vec3(.012,.028,.075)*luce,s1*fin); c=mix(c,vec3(.12,.42,.70)*luce,s2*fin);
      for(int i=0;i<4;i++){ vec2 e=(q-ombre[i].xy)/vec2(ombre[i].z,.5); c*=1.-ombre[i].w*exp(-dot(e,e)*1.6); }
      float fr=.06+.94*pow(1.-max(-dir.y,0.),3.4); vec3 r=specchio(vR.xy/vR.w,.22,vec2(0.)); c=mix(c,r,fr*.45); c=mix(c,fondo(vec3(dir.x,0.,dir.z)),smoothstep(8.,26.,d)); gl_FragColor=vec4(c,1.); ${USCITA} }`.replace("void main", "float lerpa(float s){return 14.-s*30.;}\nvoid main") });
  const pavC = new T.Mesh(new T.PlaneGeometry(80, 80), mPavC); pavC.rotation.x = -Math.PI / 2; pavC.position.set(0, 0, SALA_Z); chiara.add(pavC); cielo.position.set(0, 0, SALA_Z);
  const [tSport, rSport] = scritta("SPORT", 'italic 900 %px "Montserrat"', "#fff", -8);
  const mSport = new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { ...CH, t: { value: tSport }, vis: { value: 0 } }, vertexShader: VSEMPLICE, fragmentShader: `varying vec2 vUv; uniform sampler2D t; uniform float luce,vis; void main(){ float a=texture2D(t,vUv).a; gl_FragColor=vec4(mix(vec3(.015,.05,.13),vec3(.03,.13,.32),vUv.y)*luce,a*vis); ${USCITA} }` });
  const sport = new T.Mesh(new T.PlaneGeometry(1, 1 / rSport), mSport); sport.renderOrder = 1; chiara.add(sport);
  const fila = ["polo", "tshirt", "maglione", "spalle"].map((n) => { const d = PEZZI.find((g) => g.n === n) || { px: 1024, guadagno: 1.0 }, o = capo(n, { ...d, guadagno: { polo: 1.0, tshirt: 1.5, maglione: 1.5, spalle: 1.02 }[n] }), u = o.material.uniforms; u.nebbia = CH.nebbia; u.fitta = CH.fitta; u.amb.value = .55; chiara.add(o); return o; });

  // ---------------------------------------------------------------- frasi: lettere con spessore che si alzano dal pavimento
  const INCL = 54 * Math.PI / 180, STRATI = 9, gLet = (() => { const P = [], Q = [], S = [], I = []; for (let k = 0; k < STRATI; k++) { const f = 1 - k / (STRATI - 1), b = k * 4; P.push(-.5, 0, 0, .5, 0, 0, .5, 1, 0, -.5, 1, 0); Q.push(0, 0, 1, 0, 1, 1, 0, 1); S.push(f, f, f, f); I.push(b, b + 1, b + 2, b, b + 2, b + 3); } const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(P, 3)); g.setAttribute("uv", new T.Float32BufferAttribute(Q, 2)); g.setAttribute("s", new T.Float32BufferAttribute(S, 1)); g.setIndex(I); return g; })();
  const ELEG = '600 %px "Crimson Text"', FORTE = 'italic 900 %px "Montserrat"', AVORIO = [C("#f6f3ea"), C("#33567f")], INCH = [C("#0a1226"), C("#31486b")];
  function frase(sc, sezione, righe, font, [fronte, fianco], luce = 1) {
    const G = new T.Group(); G.visible = false; sc.add(G);
    const R = righe.map((testo) => { const [t, rap] = scritta(testo, font, "#fff", font === FORTE ? -6 : 0), m = new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { t: { value: t }, vis: { value: 0 }, fronte: { value: fronte }, fianco: { value: fianco }, luce: { value: luce } }, vertexShader: `attribute float s; varying vec2 vUv; varying float vS; void main(){ vUv=uv; vS=s; vec3 p=position; p.z-=s*.11; gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.); }`, fragmentShader: `
      varying vec2 vUv; varying float vS; uniform sampler2D t; uniform vec3 fronte,fianco; uniform float vis,luce; void main(){ float a=texture2D(t,vUv).a; vec3 c=vS<.01?fronte*(.90+.22*vUv.y):fianco*(1.-.62*vS); gl_FragColor=vec4(c*luce,a*vis); ${USCITA} }` });
      const o = new T.Mesh(gLet, m); o.renderOrder = 5; o.frustumCulled = false; G.add(o); return { o, m, rap }; });
    return { G, R, sezione, sc, stretto: font === ELEG };
  }
  // nomi dei capi: lettere in piedi ai piedi dello schermo, si accendono per ultime
  for (const g of PEZZI) { const F = frase(scura, 0, [g.nome], '900 %px "Montserrat"', AVORIO), q = F.R[0]; g.scritta = F.G; g.targa = q; q.o.rotation.x = -Math.PI / 2 + 62 * Math.PI / 180; F.G.rotation.y = g.yaw; }
  const FR = {
    grande: frase(scura, 1, ["Perché il", "nostro logo", "è così piccolo?"], ELEG, AVORIO), polo: frase(scura, 2, ["Un segno solo."], ELEG, AVORIO), tshirt: frase(scura, 3, ["Il G7."], ELEG, INCH), maglione: frase(scura, 4, ["O il lupo."], ELEG, AVORIO),
    buio: frase(chiara, 6, ["Non serve gridare."], ELEG, AVORIO), sport: frase(chiara, 7, ["Tranne quando", "fai sport."], FORTE, INCH), scegli: frase(chiara, 8, ["Scegli il tuo."], ELEG, INCH) };
  // mette la frase a terra dove cade lo sguardo: y = altezza sullo schermo (-1 in basso), parte = quanto è larga
  function posa(F, c, m, fov, y, parte, massimo = 9) {
    const t = Math.tan(fov * Math.PI / 360), d = V(m[0] - c[0], m[1] - c[1], m[2] - c[2]).normalize(), dx = V(-d.z, 0, d.x).normalize(), su = V(0, 0, 0).crossVectors(dx, d), g = d.clone().addScaledVector(su, t * y), k = c[1] / Math.max(.02, -g.y), P = V(c[0], c[1], c[2]).addScaledVector(g, k);
    const h = Math.min(massimo, parte * 2 * k * t * asp / Math.max(...F.R.map((q) => q.rap))); F.G.position.set(P.x, .012, P.z); F.G.rotation.y = Math.atan2(c[0] - P.x, c[2] - P.z);
    let dist = Math.hypot(c[0] - P.x, c[2] - P.z); const primo = dist; for (let i = F.R.length - 1; i >= 0; i--) { const q = F.R[i]; q.o.position.set(0, 0, primo - dist); q.o.scale.set(h * q.rap, h, h); const a = h * (F.stretto ? .84 : 1.02); dist = (dist + a * Math.cos(INCL)) * c[1] / Math.max(.3, c[1] - a * Math.sin(INCL)); }
  }
  FR.grande.via = [23.2, 24.3]; FR.polo.via = [32.4, 33.5]; FR.tshirt.via = [47.4, 48.5]; FR.maglione.via = [60.4, 61.2]; FR.buio.via = [74.6, 75.3];   // spariscono prima che la telecamera ci passi sopra o che arrivi la maglia
  function alzate(luce, p) { for (const k in FR) { const F = FR[k], v = sez[F.sezione].v * (F.via ? 1 - liscio(p, ...F.via) : 1); F.G.visible = v > .002; if (F.G.visible) F.R.forEach((q, i) => { const x = clamp(v * (1 + .16 * (F.R.length - 1)) - i * .16), e = 1 - Math.pow(1 - x, 3); q.o.rotation.x = -Math.PI / 2 + INCL * e; q.m.uniforms.vis.value = tra(x, 0, .45) * (F.sc === scura ? luce : 1); }); } }

  // ---------------------------------------------------------------- il lupo di punti e la porta a forma di lupo
  const porta = new T.Scene(), camP = new T.PerspectiveCamera(40, 1, .004, 30), lupo = new T.Group(); porta.add(lupo);
  const largaT = new T.DataTexture(Uint16Array.from(new Int16Array(largaB), (x) => T.DataUtils.toHalfFloat(x / 65534)), 192, 192, T.RedFormat, T.HalfFloatType); largaT.minFilter = largaT.magFilter = T.LinearFilter; largaT.needsUpdate = true;
  const UP = { larga: { value: largaT }, ora: U.ora, apre: { value: 0 }, acceso: { value: 0 }, velo: { value: 1 }, ritira: { value: 0 }, fessura: { value: tr.fessura }, chiarore: { value: tr.chiarore }, muro: { value: tr.muro }, forma: { value: 0 }, scoppio: { value: 0 }, px: { value: 1 }, dito: { value: V(9, 9, 0) }, vis: { value: 1 } };
  // una parete di cemento con spessore, tagliata a forma di lupo: dietro c'è la luce, poi la sala
  const buco = new T.Mesh(new T.PlaneGeometry(24, 24), new T.ShaderMaterial({ transparent: true, premultipliedAlpha: true, depthTest: false, depthWrite: false, uniforms: UP, vertexShader: `varying vec2 vQ; varying vec3 vC; void main(){vQ=position.xy;vC=(inverse(modelViewMatrix)*vec4(0.,0.,0.,1.)).xyz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`, fragmentShader: `
    varying vec2 vQ; varying vec3 vC; uniform sampler2D fessura,larga,chiarore,muro; uniform float apre,acceso,velo,ritira,ora; ${RUMORE}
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
        // taglio nello spessore: più chiaro verso la luce, un filo acceso sullo spigolo smussato
        vec3 t1=texture2D(muro,vec2(z,P.y)/1.1).rgb, t2=texture2D(muro,vec2(P.x,z)/1.1).rgb; float tl=dot(vec2(t1.r,t2.r),g2); float pr=z/SP, lab=1.-smoothstep(LAB*.35,LAB*1.15,z);
        vec3 lato=mix(gh,chiaro,.25+.5*pr)*tl*tl*2.6*(.20+.95*pr*pr+.42*lab)*acceso+chiaro*(exp(-pow((z-LAB*.75)/(LAB*.55),2.))*.55)*acceso;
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
      c+=gh*mix(.26,R,a)*polv*.70*acceso*mix(velo*.3,.18+.82*velo,a);      // raggi nell'aria
      gl_FragColor=vec4(c,a); ${USCITA} }` })); buco.renderOrder = 0; lupo.add(buco);
  const nP = piccolo ? 19000 : 30000, dP = new Float32Array(puntiLupo).subarray(0, nP * 4), gP = new T.BufferGeometry(), caso = new Float32Array(nP * 4); { let s = 77; const c = () => (s = (s * 16807) % 2147483647) / 2147483647; for (let i = 0; i < nP * 4; i++) caso[i] = c(); }
  gP.setAttribute("position", new T.BufferAttribute(new Float32Array(nP * 3), 3)); gP.setAttribute("d", new T.BufferAttribute(dP, 4)); gP.setAttribute("k", new T.BufferAttribute(caso, 4));
  const mP = new T.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, blending: T.AdditiveBlending, uniforms: UP, vertexShader: `
    attribute vec4 d,k; varying float vL; varying vec3 vC; uniform float ora,forma,scoppio,px,vis,acceso; uniform vec3 dito;
    vec3 onda(vec3 p){ return vec3(sin(p.y*3.1+ora*.35)+sin(p.z*5.3-ora*.21),sin(p.z*2.7+ora*.28)+sin(p.x*4.9+ora*.17),sin(p.x*3.3-ora*.31)+sin(p.y*5.7+ora*.24)); }
    void main(){ vec3 f=d.xyz; float an=k.x*6.2832, z=k.y*2.-1., rr=sqrt(1.-z*z), R=.35+1.25*pow(k.z,.6); vec3 sf=vec3(cos(an)*rr*1.15,z*1.1,sin(an)*rr*.9)*R;
      float q=clamp(forma*1.55-k.w*.55,0.,1.); q=q*q*q*(q*(q*6.-15.)+10.); float giro=(1.-q)*2.6; mat2 m=mat2(cos(giro),-sin(giro),sin(giro),cos(giro)); sf.xz=m*sf.xz; sf+=onda(sf*1.4)*.10;
      vec3 p=mix(sf,f,q); p+=onda(f*6.+k.x*4.)*.0022*q; p.z+=sin(q*3.1416)*.25*(k.z-.5);
      vec2 g=p.xy-dito.xy; float v=exp(-dot(g,g)*26.)*dito.z*q; p.xy+=normalize(g+1e-4)*v*.075*(.4+k.y); p.z+=v*.16*k.z;
      float e=scoppio*scoppio, st=smoothstep(.62,1.,k.w)*acceso; vec3 via=normalize(vec3(f.xy*1.6+(k.xy-.5)*.9,.5+k.z)); p+=via*(e*(.12+.8*k.w)+st*(.03+.16*k.y))+onda(f*3.+k.y+ora*.05)*(e*.12+st*.06)+vec3(0.,st*.05,0.);
      vec4 w=modelViewMatrix*vec4(p,1.); gl_Position=projectionMatrix*w; float zz=-w.z; float gr=.0032+.0040*k.z*k.z; gl_PointSize=clamp(px*gr/zz,1.,px*.008);
      float luccica=.72+.28*sin(ora*(1.+2.*k.x)+k.y*40.); vL=(mix(.5,d.w*1.55,q))*luccica*(1.-smoothstep(.15,.85,scoppio))*smoothstep(.02,.12,zz)*vis*mix(1.,mix(0.,.62,st),acceso); vC=mix(vec3(.42,.66,.92),vec3(.86,.95,1.),clamp(d.w*q+k.z*.25,0.,1.)); }`,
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
  const matsSala = [mPav, mMuri], mNullo = new T.MeshBasicMaterial({ visible: false });

  // ---------------------------------------------------------------- regia
  let largo = 1, alto = 1, asp = 1, vert = true, FOV = 50, strada = null;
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
  const pettoDi = (g) => { const u = g.capo.material.uniforms.dove.value; return V((u.x - .5) * g.px / 1280 * ALTO, (u.y - .5) * ALTO, .055 * ALTO).applyAxisAngle(V(0, 1, 0), g.yaw).add(V(g.x, YC, g.z)); };
  function prepara() {
    const t = Math.tan(FOV * Math.PI / 360), D = Math.max(ALTO / (2 * t * (vert ? .60 : .72)), 2.1 / (2 * t * asp * (vert ? .88 : .5))), K = [], a = (p, x, y, z, tx, ty, tz, fov = 0) => K.push([p, [x, y, z, tx, ty, tz, FOV + (vert ? fov : fov * .3)]]);
    const Dv = Math.max(ALTO / (2 * t * (vert ? .54 : .50)), 2.1 / (2 * t * asp * (vert ? .74 : .5))), ferma = (g, p0, p1, lato, p2, p3) => { const n = versore(g), lx = V(Math.cos(g.yaw), 0, -Math.sin(g.yaw)), giu = vert ? -.42 : -.60, sp = vert ? 0 : -.35; const m = V(g.x, YC + giu, g.z).addScaledVector(lx, sp); const c0 = V(g.x, 0, g.z).addScaledVector(n, Dv + (vert ? 1.5 : 1.0)).addScaledVector(lx, lato * .18 + sp * .4), c1 = V(g.x, 0, g.z).addScaledVector(n, Dv - (p2 ? .05 : .25)).addScaledVector(lx, -lato * .10 + sp * .4); a(p0, c0.x, 1.62, c0.z, m.x, m.y, m.z, vert ? 3 : 0); a(p1, c1.x, 1.60, c1.z, m.x, m.y, m.z);
      if (p2) { const l = pettoDi(g), dv = .15 / (2 * t * (vert ? .088 : .125)), q = (p, k, x) => a(p, ...l.clone().addScaledVector(n, k).addScaledVector(lx, x).add(V(0, .04, 0)).toArray(), ...l.clone().addScaledVector(lx, vert ? -.10 : -.22).add(V(0, -.07, 0)).toArray()); q(p2, dv * 1.04, -.16); q(p3, dv, -.06); } };
    const [A, B, M] = PEZZI, L = pettoDi(M), nM = versore(M), lM = V(Math.cos(M.yaw), 0, -Math.sin(M.yaw)), dm = .15 / (2 * t * (vert ? .34 : .5)), q0 = L.clone().addScaledVector(nM, dm * 1.35).addScaledVector(lM, .16), q1 = L.clone().addScaledVector(nM, dm).addScaledVector(lM, -.10), gM = dm * t * (vert ? .22 : .16);
    for (const g of PEZZI) { const h = vert ? .235 : .27, c = vert && g.n === "tshirt" ? INCH : AVORIO, u = g.targa.m.uniforms; g.targa.o.scale.set(h * g.targa.rap, h, h); g.scritta.position.set(g.x, .012, g.z).addScaledVector(versore(g), vert ? .30 : .36); u.fronte.value = c[0]; u.fianco.value = c[1]; }
    a(6, 0, 1.8, 11.4, 0, 2.0, -9, 22); a(15, 0, 1.76, 7.5, 0, 1.92, -9, 20); a(24, 0, 1.70, 3.6, vert ? -.35 : -.25, 1.80, -9, 13);
    ferma(A, 29.6, 32.2, 1, 35.4, 36.8); a(41.6, .42, 1.62, A.z, vert ? 1.15 : .9, 1.80, B.z + .8, 8);
    ferma(B, 44.8, 47.2, -1, 50.2, 51.5); a(55.6, -.42, 1.62, B.z, vert ? -1.05 : -.9, 1.80, M.z + .8, 8);
    ferma(M, 58, 60.6, 1); { const v = (p, k, l) => { const q = L.clone().addScaledVector(nM, k).addScaledVector(lM, l); a(p, q.x, q.y + .02, q.z, L.x, L.y - gM, L.z); }; v(63.3, 2.7, .12); v(65.4, 1.05, .09); v(67, dm * 1.22, .05); v(71.5, dm, -.03); }
    strada = binario(K, 1.25); strada.D = D; strada.t = t; strada.fila = Dv;
    // il capo dopo si accende appena la telecamera si muove verso di lui e il suo schermo buio entra nell'inquadratura
    const occhio = new T.PerspectiveCamera(50, asp, .05, 90); [[B, A, 36.9], [M, B, 51.6]].forEach(([g, prima, da]) => {
      const c = V(g.x, PN.y, g.z).addScaledVector(versore(g), -PN.dietro), lx = V(Math.cos(g.yaw), 0, -Math.sin(g.yaw)), bordi = [-1, 1].map((l) => c.clone().addScaledVector(lx, l * PN.w / 2)); let p = da;
      for (; p < da + 4; p += .05) { const k = strada(p); occhio.fov = k[6]; occhio.updateProjectionMatrix(); occhio.position.set(k[0], k[1], k[2]); occhio.lookAt(k[3], k[4], k[5]); occhio.updateMatrixWorld(); if (Math.min(...bordi.map((b) => Math.abs(b.clone().project(occhio).x))) < .80) break; }
      g.acceso = p; prima.spento = Math.max(p, da + .8); });
    const corto = vert && alto / largo < 1.95, S = (F, p, y, parte, mx) => { const k = strada(p); posa(F, k, k.slice(3), k[6], y, parte, mx); };
    S(FR.grande, 21.5, vert ? -.62 : -.70, vert ? .68 : .28); S(FR.polo, 31.6, vert ? -.82 : -.93, vert ? .74 : .24); S(FR.tshirt, 46.7, vert ? -.82 : -.93, vert ? .40 : .13); S(FR.maglione, 60, vert ? -.82 : -.93, vert ? .58 : .19);
    const cT = vert ? INCH : AVORIO; FR.tshirt.R[0].m.uniforms.fronte.value = cT[0]; FR.tshirt.R[0].m.uniforms.fianco.value = cT[1];   // sul telefono il pavimento lì è chiaro, sul computer è scuro
    const b = vistaSport(74, 0, 0, 0), q = vistaSport(81, 0, 0, 0), e = vistaSport(89, 0, 0, 0); posa(FR.buio, b.c, b.m, FOV, vert ? -.30 : -.34, vert ? .76 : .36); posa(FR.sport, q.c, q.m, FOV, vert ? -.86 : -.88, vert ? .84 : .34); posa(FR.scegli, e.c, e.m, FOV, vert ? (corto ? -.76 : -.74) : -.72, vert ? .56 : .24);
    // nel primo piano non c'è pavimento: la frase è luce proiettata sulla maglia
    const M0 = M.capo.material.uniforms, vH = 2 * dm * t, wP = (vert ? .74 : .30) * vH * asp / ALTO; M0.dProi.value.set(M0.dove.value.x, M0.dove.value.y - (gM + (vert ? .60 : .66) * vH / 2) / ALTO, wP, wP / proiezione[1]);
  }
  function scala() {
    r.setPixelRatio(ris); r.setSize(largo, alto, false); const s = (piccolo ? .5 : .55) * Math.min(1, ris / 1.5 + .2); rt.setSize(Math.round(largo * ris * s), Math.round(alto * ris * s)); UP.px.value = alto * ris / (2 * Math.tan(20 * Math.PI / 180)); polvere.uniforms.px.value = fiocchi.uniforms.px.value = alto * ris / (2 * Math.tan(cam.fov * Math.PI / 360));
  }
  function misura() {
    largo = tel.clientWidth || innerWidth; alto = tel.clientHeight || innerHeight; asp = largo / alto; vert = asp < .9; FOV = vert ? 50 : 38; cam.aspect = camP.aspect = asp; cam.fov = FOV; cam.updateProjectionMatrix(); camP.updateProjectionMatrix();
    scala();
    const larga = vert ? .76 : 1.16; U.mezzo.value = PAD.x * larga; corpo.scale.x = linee.scale.x = vetroF.scale.x = larga; vetri.forEach((v, i) => { v.position.x = (i ? 1 : -1) * PAD.x * larga; });   // più stretto in verticale, più largo sul computer
    prepara();
  }
  const piena = prova ? prova.ris || 1 : Math.min(devicePixelRatio || 1, piccolo ? 2.5 : 2); let ris = piena;   // nitidezza piena; si abbassa solo se serve davvero (vedi in fondo)

  // testi: ogni parola sale dalla sua riga
  const sez = $$("main section").map((s) => { const h = $("h2", s); let parole = []; if (h && !h.dataset.f) { h.dataset.f = 1; const t = h.textContent; h.setAttribute("aria-label", t); h.textContent = ""; t.split(" ").forEach((w, i) => { if (i) h.append(" "); const a = document.createElement("span"), b = document.createElement("span"); a.className = "r"; a.ariaHidden = "true"; b.textContent = w; a.append(b); h.append(a); parole.push(b); }); } return { s, da: +s.dataset.da, a: +s.dataset.a, parole, altri: $$(":scope > :not(h2):not(.solo-piatto):not(.tocca)", s), v: 0, su: 1 }; });
  function testi(p, dt) {
    for (const q of sez) {
      const dentro = p >= q.da && p < q.a; q.v = clamp(q.v + (dentro ? dt / .95 : -dt / .38)); if (dentro) q.su = 1; else if (p >= q.a) q.su = -1; if (!dentro && p < q.da) q.su = 1;
      const vis = q.v > .001; if (vis !== q.vis) { q.vis = vis; q.s.style.visibility = vis ? "visible" : ""; q.s.toggleAttribute("inert", !vis); } if (!vis && q.fatto === 0) continue; q.fatto = vis ? 1 : 0;
      const n = q.parole.length; q.parole.forEach((b, i) => { let t = clamp(q.v * (1 + n * .09) * 1.25 - i * .11); t = 1 - Math.pow(1 - t, 4); b.style.transform = dentro || q.su > 0 ? `translateY(${((1 - t) * 108).toFixed(2)}%)` : `translateY(${(-(1 - q.v) * 112).toFixed(2)}%)`; b.style.opacity = clamp(q.v * 3); });
      q.altri.forEach((b, i) => { const t = clamp(q.v * 1.7 - .35 - i * .15), e = 1 - Math.pow(1 - t, 3); b.style.opacity = e; b.style.transform = `translateY(${((1 - e) * 16).toFixed(1)}px)`; });
    }
  }
  const tocco = $$(".tocca").map((e) => { const q = { e, su: 0, k: 0 }; for (const n of ["pointerenter", "pointerdown", "focus"]) e.addEventListener(n, () => { q.su = 1; }); for (const n of ["pointerleave", "pointercancel", "blur"]) e.addEventListener(n, () => { q.su = 0; }); return q; });
  // passaggio di luce tra un capo e l'altro: parte da un punto dello scorrimento, poi va avanti da solo nel tempo (secondi, livello)
  const LUME = 1.15, sale = (...K) => { const c = curva(K.map(([t, v]) => [t * LUME, [v]])); return (t) => c(t)[0]; };
  const lSchermo = sale([0, 0], [.5, .16], [1.4, .62], [2.3, 1]), lContro = sale([.35, 0], [1.1, .7], [1.8, 1]), lFronte = sale([.7, 0], [1.6, .62], [2.4, 1]), lAlone = sale([.9, 0], [1.8, .55], [2.5, 1]), lNome = sale([1.6, 0], [2.1, .4], [2.6, 1]), lLascia = sale([0, 1], [1.4, .18], [2.2, .07]), lLinee = sale([0, 1], [.45, .74], [1.8, 1]);
  const lumi = PEZZI.map(() => ({ su: 0, giu: 0 }));
  function orologi(p, dt) {
    testi(p, dt); const L = 2.7 * LUME;
    PEZZI.forEach((g, i) => { const q = lumi[i]; q.su = clamp(q.su + (p > g.acceso ? dt : -dt * 1.7), 0, L); q.giu = clamp(q.giu + (p > g.spento ? dt : -dt * 1.7), 0, L); });
  }
  const accensione = (x) => .26 * liscio(x, 0, .28) - .10 * liscio(x, .28, .42) + .84 * liscio(x, .40, 1);   // a tutto schermo: un respiro e poi piena, mai lampi ripetuti
  const tremolo = (x) => x <= 0 ? 0 : x >= 1 ? 1 : [0, .9, .1, .05, .7, .15, .85, .5, 1][Math.floor(x * 8.999)] * (.6 + .4 * x);
  const dito = { x: 0, y: 0, tx: 0, ty: 0, f: 0, tf: 0 }; const raggio = new T.Raycaster(), piano = new T.Plane(V(0, 0, 1), 0), colpo = V(0, 0, 0);
  const D0 = () => vert ? Math.max(1.02 * Math.max(1, 2.12 * asp) / (2 * Math.tan(20 * Math.PI / 180) * asp), 2.0) : 2.75;
  const segui = { v: 0, p: 0, mira: 0, ora: 0, nato: 0 };

  function disegna(p, dt) {
    segui.ora += dt; segui.nato += dt; U.ora.value = segui.ora; const o = segui.ora;
    dito.x += (dito.tx - dito.x) * Math.min(1, dt * 3.5); dito.y += (dito.ty - dito.y) * Math.min(1, dt * 3.5); dito.f += (dito.tf - dito.f) * Math.min(1, dt * 4); dito.tf *= Math.exp(-dt * 1.2);
    // porta: entrata (6 → 18) e uscita (91 → 97)
    const dolce = (a, b) => { const t = clamp((p - a) / (b - a)); return lerp(t, t * t * (3 - 2 * t), .4); }, e = dolce(5, 20), u = dolce(90.2, 96.6), fine = p > 50, k = fine ? 1 - u : e, d0 = D0() * (fine ? (vert ? 1.55 : 1.34) : 1), d1 = .16, dist = d0 * Math.pow(d1 / d0, Math.pow(k, 2.3)), chiusa = k <= 0.0001, aperta = k > .9999;
    UP.acceso.value = fine ? 1 : Math.max(accensione(tra(segui.nato, 3.2, 4.9)), tra(k, 0, .07)); UP.ritira.value = tra(k, .07, .36); UP.velo.value = 1 - (fine ? liscio(k, .30, .74) : tra(k, .13, .60)); UP.apre.value = .15 * Math.pow(tra(k, .26, .80), 1.4); UP.scoppio.value = tra(k, .05, .55); UP.forma.value = fine ? 1 : clamp(segui.nato / 3.4); UP.vis.value = 1;
    const alza = (vert ? .16 : .24) * (1 - k) * (fine ? (vert ? 1.9 : 1.35) : 1), osc = 1 - k; lupo.rotation.y = dito.x * .12 * osc; lupo.rotation.x = -dito.y * .07 * osc;   // sempre di fronte: si muove solo se lo tocchi
   
    camP.position.set(0, .045 * k - alza, dist); camP.lookAt(0, .045 * k - alza, 0);
    if (dito.f > .01) { raggio.setFromCamera({ x: dito.x, y: dito.y }, camP); if (raggio.ray.intersectPlane(piano, colpo)) UP.dito.value.set(colpo.x, colpo.y, dito.f); } else UP.dito.value.z = 0;

    // luci della sala
    orologi(p, dt); const buio = 1 - liscio(p, 70.8, 72.4), corto = vert && alto / largo < 1.95; alzate(buio, p); PEZZI[2].capo.material.uniforms.kProi.value = (1 - Math.pow(1 - sez[5].v, 2)) * buio;
    let linea = 1; const acceso = PEZZI.map((g, i) => {
      const q = lumi[i], via = lLascia(q.giu) * buio, sch = lSchermo(q.su) * via, fr = lFronte(q.su) * via, co = lContro(q.su) * via, al = lAlone(q.su) * via, w = g.capo.material.uniforms, s = pannelli[i].uniforms; if (i) linea *= lLinee(q.su);
      s.acc.value = sch > 0 ? (.16 + .84 * lSchermo(q.su)) * via : 0; s.cresce.value = lSchermo(q.su); s.tono.value = tra(q.su, .45 * LUME, 2.5 * LUME) * .85 + .15;
      w.cLuce.value.copy(g.luce).lerp(C("#ffffff"), .55).multiplyScalar(Math.max(fr, .030 * buio)); w.cBordo.value.copy(g.bordo).multiplyScalar(Math.max(co, .045 * buio)); w.amb.value = .10;   // da spento resta una sagoma appena leggibile
      aloni[i].opacity = al * .12; tinte[i].set(g.centro.r, g.centro.g, g.centro.b).multiplyScalar(sch * 1.2); g.targa.m.uniforms.vis.value = lNome(q.su) * via * (corto ? 1 - liscio(p, sez[2 + i].da - 2.6, sez[2 + i].da - .2) : 1); g.scritta.visible = g.targa.m.uniforms.vis.value > .002;
      g.capo.rotation.y = g.yaw + Math.sin(o * .5 + i * 2) * .035; g.capo.position.y = YC + Math.sin(o * .7 + i) * .012; return al; });
    U.on.value.set(...acceso); U.led.value = buio * linea; U.fronte.value = lerp(13, -37, liscio(p, 7, 22)); mVetro.uniforms.gelo.value = tra(p, 9, 34);
    const inFondo = (.16 * liscio(p, 21, 25) + .84 * lAlone(lumi[2].su)) * buio; pannelli[3].uniforms.acc.value = inFondo; pannelli[3].uniforms.cresce.value = 1; aloni[3].opacity = inFondo * .16; tinte[3].set(.95, 1.05, 1.15).multiplyScalar(inFondo);   // la luce in fondo alla sala: tenue, piena solo con l'ultimo capo

    const inSport = p > 72.4, lx = dito.x * .22, ly = dito.y * .10; r.clear();
    if (!chiusa && p < 76 && buio > 0) {
      const c = strada(p), vicino = 1 - .86 * liscio(p, 61.5, 66); cam.position.set(c[0] + (lx + Math.sin(o * .31) * .025) * vicino, c[1] + (ly + Math.sin(o * .43) * .015) * vicino, c[2]); cam.lookAt(c[3], c[4], c[5]); obiettivo(c[6]); cam.updateMatrixWorld();
      rifletti(scura, (n) => { corpo.material = n ? [mNullo, mMuri] : matsSala; fiocchi.visible = !n; }); r.render(scura, cam);
    } else if (inSport && p < 96.6) { obiettivo(FOV); sportiva(p, o, lx, ly, dt); }
    if (!aperta || p < 6) { r.clearDepth(); r.render(porta, camP); }
    document.documentElement.classList.toggle("chiaro", p > 76.4 && p < 92.4);
  }
  function vistaSport(p, o, lx, ly) {
    const t = Math.tan(FOV * Math.PI / 360), D = strada.D * (vert ? .94 : 1.12), f = liscio(p, 84, 88.6);
    const Df = vert ? Math.max(5.7 / (2 * t * .80), 3.86 / (2 * t * asp * .97)) : 8.5 / (2 * t * asp * .92) * (alto < 480 ? 1.07 : 1), dd = lerp(D * (1.06 - .10 * tra(p, 76, 84)), Df, f), giro = (Math.sin(o * .23) * .03 + lx * .25) * liscio(p, 75.6, 79);
    const yT = lerp(vert ? (alto / largo < 1.95 ? 1.84 : 1.62) : 1.62, vert ? 2.45 : alto < 480 ? 1.74 : 1.55, f), xT = vert ? 0 : lerp(-.35, 0, f);
    return { c: [xT + Math.sin(giro) * dd + (vert ? 0 : .3 * (1 - f)), lerp(1.35, vert ? 2.3 : 1.7, f) + ly, SALA_Z + Math.cos(giro) * dd], m: [xT, yT, SALA_Z] };
  }
  function sportiva(p, o, lx, ly, dt) {
    const t = strada.t, luce = .12 * liscio(p, 75.2, 76) + .88 * liscio(p, 75.9, 77.8);   // accensione morbida: niente lampi a tutto schermo
    CH.luce.value = luce; const f = liscio(p, 84, 88.6), sp = fila[3];
    // telecamera: davanti al capo, poi indietro per vederli tutti
    const passo = 2.1, vs = vistaSport(p, o, lx, ly), xT = vs.m[0]; cam.position.set(...vs.c); cam.lookAt(...vs.m); cam.updateMatrixWorld();
    const G = vert ? [[-.93, 3.86, 0], [.93, 3.86, 0], [-.93, 1.46, 0], [.93, 1.46, 0]] : [[-1.5, 1.9, 0], [-.5, 1.9, 0], [.5, 1.9, 0], [1.5, 1.9, 0]].map(([x, y, z]) => [x * passo, y, z]), sc = vert ? .92 : .98;
    fila.forEach((c, i) => {
      const m = i === 3 ? f : liscio(p, 84.6 + i * .5, 88.2 + i * .45), [gx, gy, gz] = G[i], w = c.material.uniforms; c.visible = i === 3 ? p > 75.3 : m > .001;
      if (i === 3) { const en = 1 - Math.pow(1 - tra(p, 75.6, 80.5), 3); c.position.set(lerp(0, gx, f), lerp(lerp(.2, 2.0, en), gy, f) + Math.sin(o * .8) * .015, SALA_Z + lerp(0, gz, f)); c.rotation.y = lerp(lerp(-1.05, .16, en) - .30 * tra(p, 80.5, 84), 0, f) + Math.sin(o * .55) * .04; c.scale.setScalar(ALTO * lerp(1, sc, f)); }
      else { c.position.set(gx * (1 + (1 - m) * 1.6) + (vert ? 0 : (1 - m) * -3), gy + (1 - m) * (vert ? 1.2 : 0), SALA_Z + gz - (1 - m) * 2); c.rotation.y = (1 - m) * (i % 2 ? -1 : 1) * 1.1 + Math.sin(o * .5 + i * 1.7) * .05; c.scale.setScalar(ALTO * sc); w.vis.value = tra(m, .02, .35); }
      w.avanti.value.set(Math.sin(c.rotation.y), 0, Math.cos(c.rotation.y)); w.chiave.value.set(c.position.x + 1.6, 5.2, SALA_Z + 4.2); w.cLuce.value.set(1, 1, 1).multiplyScalar(luce * .92); w.cBordo.value.set(.75, .88, 1).multiplyScalar(luce * .55);
      ombre[i].set(c.position.x, c.position.z - SALA_Z, .95 * c.scale.x / ALTO, (vert && i < 2 ? .10 : .42) * (i === 3 ? 1 : m) * (vert && i < 2 ? m : 1));
    });
    // zone da toccare sopra i capi
    if (sez[8].vis) fila.forEach((c, i) => { tocco[i].k += (tocco[i].su - tocco[i].k) * Math.min(1, dt * 9); c.scale.multiplyScalar(1 + .045 * tocco[i].k); const m = c.scale.x, P = [-1, 1].map((l) => V(c.position.x + l * .40 * m, c.position.y + l * .5 * m, c.position.z).project(cam)), e = tocco[i].e.style; e.left = ((P[0].x + 1) / 2 * largo).toFixed(1) + "px"; e.width = ((P[1].x - P[0].x) / 2 * largo).toFixed(1) + "px"; e.top = ((1 - P[1].y) / 2 * alto).toFixed(1) + "px"; e.height = ((P[1].y - P[0].y) / 2 * alto).toFixed(1) + "px"; });
    const sL = vert ? 2.62 : 5.6, en = 1 - Math.pow(1 - tra(p, 76.2, 81), 3); sport.scale.setScalar(sL); sport.position.set(xT * .2 + lerp(vert ? 3.2 : 5, 0, en) - (p - 80) * (vert ? .012 : .05) - f * 1.5, vert ? 3.62 : 2.75, SALA_Z - 1.1); mSport.uniforms.vis.value = tra(p, 76.2, 77.4) * (1 - tra(p, 84, 85.8)); mPavC.uniforms.strisce.value = liscio(p, 76, 81); mPavC.uniforms.forza.value = 1 - .8 * f;
    rifletti(chiara, (n) => { pavC.visible = !n; }); r.render(chiara, cam);
  }

  // ---------------------------------------------------------------- pagina, dito, qualità
  const CORSA = [[71.2, 1], [75.4, 2.4], [86, 1], [91, 1.8], [100, 1]], strade = CORSA.map(([a, k], i) => (a - (i ? CORSA[i - 1][0] : 0)) * k), tutta = strade.reduce((x, y) => x + y, 0);
  const corsa = (f) => { let d = f * tutta, da = 0; for (let i = 0; i < CORSA.length; i++) { if (d <= strade[i] || i === CORSA.length - 1) return Math.min(100, da + d / CORSA[i][1]); d -= strade[i]; da = CORSA[i][0]; } };
  const letto = () => { const m = document.documentElement.scrollHeight - innerHeight; return m > 0 ? corsa(clamp(scrollY / m)) : 0; };
  addEventListener("pointermove", (ev) => { dito.tx = ev.clientX / largo * 2 - 1; dito.ty = 1 - ev.clientY / alto * 2; dito.tf = 1; }, { passive: true });
  addEventListener("pointerdown", (ev) => { dito.x = dito.tx = ev.clientX / largo * 2 - 1; dito.y = dito.ty = 1 - ev.clientY / alto * 2; dito.tf = 1; }, { passive: true });
  if (matchMedia("(pointer: coarse)").matches) addEventListener("pointerup", () => { dito.tx = dito.ty = 0; }, { passive: true });
  misura(); let vecchia = largo; addEventListener("resize", () => { if (innerWidth !== vecchia || Math.abs((tel.clientHeight || innerHeight) - alto) > 2) { vecchia = innerWidth; misura(); } });
  { const c = document.createElement("canvas"); c.width = c.height = 160; const x = c.getContext("2d"), d = x.createImageData(160, 160); for (let i = 0; i < d.data.length; i += 4) { d.data[i] = d.data[i + 1] = d.data[i + 2] = Math.random() * 255; d.data[i + 3] = 255; } x.putImageData(d, 0, 0); $("#velo").style.backgroundImage = `url(${c.toDataURL()})`; $("#velo").style.backgroundSize = 160 / Math.min(devicePixelRatio || 1, 2) + "px"; }
  disegna(letto(), 0); // prepara gli shader prima di togliere l'attesa
  if (!prova) { for (const p of [20, 88]) disegna(p, 0); }
  segui.p = letto(); segui.nato = 0; attesa.classList.add("via");
  if (prova) { window.mostra = { corsa, orologi, lumi, PEZZI, disegna, segui, dito, T, strada: (p) => strada(p) }; return; }
  // la telecamera ha peso: parte e si ferma piano, e un colpo di dito non la fa schizzare
  function peso(tempo) {
    for (let resta = Math.min(.4, tempo); resta > 1e-4; resta -= .02) { const dt = Math.min(.02, resta), w = 5, d = segui.mira - segui.p, m = 7 + .6 * Math.abs(d); segui.v = clamp(segui.v + (w * w * d - 2 * w * segui.v) * dt, -m, m); segui.p = clamp(segui.p + segui.v * dt, 0, 100); }
    if (Math.abs(segui.mira - segui.p) < .003 && Math.abs(segui.v) < .02) { segui.p = segui.mira; segui.v = 0; }
  }
  let prima = performance.now();
  // nitidezza: si abbassa mentre si scorre solo se il telefono fatica, mai sotto 1,5; se abbassarla non aiuta torna piena. Da fermi è sempre piena
  ascolta = false; battiti.sort((a, b) => a - b); const passo = battiti.length > 7 ? battiti[Math.floor(battiti.length * .3)] : 17, soglia = Math.max(24, Math.min(passo, 40) * 1.4), minima = Math.min(piena, 1.5); let buona = piena, tempi = [], eraM = 0, inutili = 0, salite = 0, quieto = 0, libera = false;
  const metti = (v) => { if (Math.abs(v - ris) > .01) { ris = v; scala(); tempi = []; } };
  function qualita(ms, dt) {
    quieto = Math.abs(segui.mira - segui.p) < .02 && Math.abs(segui.v) < .06 ? quieto + dt : 0; if (libera) return;
    if (quieto > .35) return metti(piena); metti(buona);
    if (ms > 200 || segui.nato < 1.5) return; tempi.push(ms); if (tempi.length < 40) return; const m = tempi.sort((a, b) => a - b)[20]; tempi = [];
    if (eraM && m > eraM * .88) inutili++; else if (eraM) inutili = 0;
    if (inutili > 1) { buona = piena; libera = true; return metti(piena); }   // non è colpa della nitidezza
    eraM = 0; if (m > soglia && buona > minima + .01) { eraM = m; buona = Math.max(minima, buona * .82); } else if (m < soglia * .74 && buona < piena && salite < 2) { salite++; buona = Math.min(piena, buona * 1.15); }
  }
  r.setAnimationLoop((ora) => {
    const ms = ora - prima; prima = ora; const dt = Math.min(.05, ms / 1000); segui.mira = letto(); peso(ms / 1000); disegna(segui.p, dt);
    qualita(ms, dt);
  });
}
if (matchMedia("(prefers-reduced-motion: reduce)").matches && !prova) piatto(); else avvia().catch((e) => { console.error(e); piatto(); });
