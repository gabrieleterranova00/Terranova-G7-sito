// Scritte 3D vere (estruse, smussate, illuminate da pannelli di luce) sopra il mondo di regia.js, con la stessa telecamera.
// Tutto dipende solo dal tempo: lettere.disegna(t). I tracciati dei caratteri arrivano già pronti da ragazzi.mjs (FORME).
import { WebGLRenderer, Scene, Group, Mesh, PerspectiveCamera, ShapePath, ExtrudeGeometry, MeshPhysicalMaterial, MeshBasicMaterial, ShadowMaterial, DirectionalLight, AmbientLight, PlaneGeometry, PMREMGenerator, Color, SRGBColorSpace, NoToneMapping, VSMShadowMap, DoubleSide } from "three";
import { disegni } from "./disegni.js";
import { marchio } from "./marchio.js";
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, p) => a + (b - a) * p, RAD = Math.PI / 180;
const esce = (x) => 1 - Math.pow(1 - clamp(x), 4), io = (x) => { x = clamp(x); return x * x * (3 - 2 * x); }, molla = (x) => x <= 0 ? 0 : 1 - Math.exp(-6.2 * x) * Math.cos(5.4 * x);
export function lettere(tela, FORME, SCRITTE, cam, { largo, alto, racconto, finale }) {
  const r = new WebGLRenderer({ canvas: tela, alpha: true, antialias: true, preserveDrawingBuffer: true }); r.setPixelRatio(1); r.setSize(largo, alto, false); r.outputColorSpace = SRGBColorSpace; r.toneMapping = NoToneMapping; r.setClearColor(0, 0); r.shadowMap.enabled = true; r.shadowMap.type = VSMShadowMap; r.localClippingEnabled = true;
  const S = new Scene(), M = new Group(), F = new Group(), occhio = new PerspectiveCamera(2 * Math.atan(alto / 2 / 2000) / RAD, largo / alto, 100, 9000); occhio.position.z = 2000; M.matrixAutoUpdate = false; S.add(M, F);
  { // studio fotografico: cielo tenue, un pannello grande in alto, due strisce ai lati
    const s = new Scene(), pan = (w, h, x, y, z, c, k) => { const m = new Mesh(new PlaneGeometry(w, h), new MeshBasicMaterial({ color: new Color(c).multiplyScalar(k), side: DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
    s.background = new Color("#8fa6bd").multiplyScalar(.42); pan(9, 3, 0, 7, 4, "#ffffff", 5.5); pan(1.2, 9, -8, 1, 2.5, "#dff0ff", 5); pan(1.2, 9, 8, 0, 1, "#bfe2ff", 3.4); pan(8, 1, 0, -7, 3, "#9fd2f5", 1.1);
    const p = new PMREMGenerator(r); S.environment = p.fromScene(s, .03).texture; p.dispose(); }
  const sole = new DirectionalLight("#ffffff", 1.5); sole.castShadow = true; sole.shadow.mapSize.set(1536, 1536); sole.shadow.radius = 9; sole.shadow.blurSamples = 14; sole.shadow.bias = -.0008; Object.assign(sole.shadow.camera, { left: -760, right: 760, top: 1150, bottom: -1150, near: 200, far: 3600 }); sole.position.set(-300, 620, 1700); S.add(sole, sole.target, new AmbientLight("#dfeaf5", .55));
  const ombra = new Mesh(new PlaneGeometry(1500, 2500), new ShadowMaterial({ color: "#0a1526", opacity: .3, depthWrite: false })); ombra.receiveShadow = true; ombra.renderOrder = -1; ombra.material.depthTest = false; S.add(ombra);
  const mat = (c, rough, metal, extra = {}) => new MeshPhysicalMaterial({ color: c, roughness: rough, metalness: metal, clearcoat: .6, clearcoatRoughness: .18, envMapIntensity: .8, transparent: true, ...extra });
  const TINTE = {   // [fronte, smusso e fianchi]
    navy: [["#0a1c3e", .6, 0, { envMapIntensity: .10, clearcoat: 0, specularIntensity: .35 }], ["#4aa9e6", .26, .25]], ghiaccio: [["#2f8fd2", .5, 0, { envMapIntensity: .22, clearcoat: .1, specularIntensity: .5 }], ["#12294c", .24, .3]],
    neve: [["#f6f9fc", .5, 0, { envMapIntensity: .75 }], ["#8cc6ec", .2, .55]], argento: [["#ffffff", .42, .05, { envMapIntensity: .8 }], ["#aebfce", .16, .95]], cielo: [["#8fcdf0", .42, 0, { envMapIntensity: .6 }], ["#ffffff", .22, .3]], oro: [["#efcf8c", .24, .92, { envMapIntensity: 1.35 }], ["#b98a3c", .2, 1, { envMapIntensity: 1.2 }]] };
  const geo = {}, glifo = (font, c, corpo, spesso) => { const k = [font, c, corpo, spesso].join("|"); if (geo[k]) return geo[k]; const q = FORME[font], s = corpo / q.em, P = new ShapePath(); let u;
    for (const [o, ...a] of q.g[c].d) { const v = a.map((n) => n * s); if (o === "M") { P.moveTo(v[0], v[1]); u = v; } else if (o === "L") P.lineTo(v[0], v[1]); else if (o === "Q") P.quadraticCurveTo(...v); else if (o === "C") P.bezierCurveTo(...v); }
    const b = Math.min(corpo * .016, 5), g = new ExtrudeGeometry(P.toShapes(), { depth: corpo * spesso, bevelEnabled: true, bevelThickness: b, bevelSize: b * .75, bevelOffset: -b * .75, bevelSegments: 4, curveSegments: 10 }); g.translate(0, 0, b); return geo[k] = g; };
  const passo = (font, a, b) => FORME[font].g[a].w + (FORME[font].k[a + b] || 0);
  // una riga di testo: ogni lettera ha il perno alla base e si alza da terra
  const riga = (R) => { const { testo, font, corpo, spazio = 0, spesso = .2, tinta } = R, s = corpo / FORME[font].em, G = new Group(), L = []; let x = 0; const m = TINTE[tinta].map((v) => mat(...v));
    [...testo].forEach((c, i) => { if (c !== " ") { const o = new Mesh(glifo(font, c, corpo, spesso), m), p = new Group(); o.castShadow = true; o.receiveShadow = false; p.add(o); p.position.x = x; G.add(p); L.push({ p, o, x, i }); } x += passo(font, c, testo[i + 1] || "") * s + spazio * corpo; });
    return { ...R, G, L, m, w: x - spazio * corpo, alta: FORME[font].alta * s }; };
  const T = SCRITTE.map((q) => { const G = new Group(), A = new Group(); G.add(A); (q.fisso ? F : M).add(G); const righe = q.righe.map((x) => riga({ ...q, ...x })); let y = 0; for (const x of righe) { y -= x.salto ?? x.alta; x.y = y; A.add(x.G); y -= (x.dopo ?? .32) * x.alta; }
    const W = Math.max(...righe.map((x) => x.largo || x.w), q.centro ? 0 : 400); righe.forEach((x) => { x.w = x.largo || x.w; x.x = q.centro ? -x.w / 2 : 0; x.G.position.set(x.x, x.y, 0); }); q.perno = [q.centro ? 0 : W / 2, (righe[0].y + righe[0].alta + righe.at(-1).y) / 2]; righe.forEach((x) => { x.G.position.x -= q.perno[0]; x.G.position.y -= q.perno[1]; }); return { ...q, G, A, righe, W }; });
  const dispari = (n) => { const v = Math.sin(n * 91.7) * 4371.3; return v - Math.floor(v); };
  const oggetti = racconto ? disegni(M, racconto) : () => 0, logo = finale ? marchio(F, finale) : () => 0;
  M.traverse((o) => { if (o.isMesh) [o.material].flat().forEach((m) => { m.transparent = true; }); });   // stessa coda del piano delle ombre, che così resta sotto a tutto
  const api = { T, fissa: false };
  function disegna(t) {
    const c = cam(t); let quante = 0; M.matrix.makeScale(c.z, c.z, c.z).setPosition(0, 0, 0); { const e = new Group(); e.rotation.set(-c.rx * RAD, c.ry * RAD, 0); e.updateMatrix(); M.matrix.premultiply(e.matrix); e.position.set(-c.x, c.y, 0); e.rotation.set(0, 0, 0); e.updateMatrix(); M.matrix.multiply(e.matrix); } M.matrixWorldNeedsUpdate = true;
    M.userData.giro = new Group().quaternion; { const e = new Group(); e.rotation.set(-c.rx * RAD, c.ry * RAD, 0); M.userData.giro = e.quaternion.clone(); }
    let piano = 0; const n3 = oggetti(t); quante += n3; let buio = n3 ? .3 : 0; quante += logo(t);
    for (const q of T) {
      const [a, z] = q.dura, g = q.G; g.visible = t >= a && t < z; if (!g.visible) continue; quante++;
      const via = q.esce ? io((t - (z - q.esce)) / q.esce) : 0, [r0, r1] = q.gira || [[-10, 16], [4, -9]], p = (t - a) / (z - a), pe = 1 - Math.pow(1 - p, 2.2); buio = Math.max(buio, (q.ombra ?? .3) * (1 - via)); if (q.fisso) piano = 1; api.fissa = !!q.fisso;
      g.position.set(q.x + q.perno[0], -(q.y) + q.perno[1], (q.su ?? Math.min(80, 14 + .22 * q.righe[0].corpo))); g.rotation.set(mix(r0[0], r1[0], pe) * RAD, mix(r0[1], r1[1], pe) * RAD, 0); g.scale.setScalar(1 - .12 * via);
      q.A.position.z = -via * 120;
      for (const R of q.righe) {
        R.m.forEach((m) => { m.opacity = 1 - via;  });
        if (R.numero) { const n = R.numero(t); R.L.forEach((l) => { l.p.visible = false; }); const s = R.corpo / FORME[R.font].em; let x = 0, k = 0;
          for (const ch of n) { if (ch !== " ") { R.pool = R.pool || []; const o = R.pool[k] = R.pool[k] || (() => { const o = new Mesh(glifo(R.font, "0", R.corpo, R.spesso ?? .2), R.m); o.castShadow = true; R.G.add(o); return o; })(); o.visible = true; o.geometry = glifo(R.font, ch, R.corpo, R.spesso ?? .2); const w = /\d/.test(ch) ? FORME[R.font].cifra : FORME[R.font].g[ch].w; o.position.x = x + (w - FORME[R.font].g[ch].w) / 2 * s; k++; x += w * s + (R.spazio || 0) * R.corpo; } else x += FORME[R.font].g[" "].w * s * .8; }
          for (let i = k; i < (R.pool || []).length; i++) R.pool[i].visible = false; continue; }
        if (R.rullo) { const v = R.rullo(t); R.G.visible = true; R.tamburo.forEach((n) => { const d = n.i - v; n.G.visible = Math.abs(d) < .98; n.G.rotation.x = d * 88 * RAD; n.G.position.set(0, R.alta / 2 + Math.sin(d * 88 * RAD) * -R.alta * .62, (Math.cos(d * 88 * RAD) - 1) * R.alta * .62); }); continue; }
        for (const l of R.L) { const e = molla((t - a - (R.dopo0 || 0) - l.i * (R.passo ?? .028)) / .62), v = (t - a - (R.dopo0 || 0) - l.i * (R.passo ?? .028)); l.p.visible = v > 0; l.p.rotation.x = -(1 - e) * 1.75; l.p.rotation.y = (1 - esce(v / .7)) * .5 * (dispari(l.i + 3) - .3); l.p.position.z = (1 - esce(v / .55)) * 60; l.p.scale.setScalar(.6 + .4 * esce(v / .3)); }
      }
    }
    r.setClearColor(0, 0); tela.style.visibility = quante ? "visible" : "hidden"; if (!quante) return;
    ombra.material.opacity = buio; if (piano) { ombra.position.set(0, 0, -6); ombra.rotation.set(0, 0, 0); } else { ombra.position.set(0, 0, -2 * c.z); ombra.rotation.set(-c.rx * RAD, c.ry * RAD, 0); }
    r.render(S, occhio);
  }
  // i numeri che girano: ogni cifra è un gruppo sul tamburo
  for (const q of T) for (const R of q.righe) if (R.rullo) { R.L.forEach((l) => { l.p.visible = false; }); R.tamburo = R.valori.map((n, i) => { const G = new Group(), o = new Group(); let x = 0; const s = R.corpo / FORME[R.font].em, cc = [...String(n)]; cc.forEach((ch, j) => { const m = new Mesh(glifo(R.font, ch, R.corpo, R.spesso ?? .2), R.m); m.castShadow = true; m.position.set(x, -R.alta / 2, 0); o.add(m); x += passo(R.font, ch, cc[j + 1] || "") * s + (R.spazio || 0) * R.corpo; }); G.add(o); R.G.add(G); return { i, G }; }); }
  return Object.assign(api, { disegna });
}
