// Gli oggetti del racconto, in 3D, nello stesso mondo e con la stessa luce delle lettere. x e y sono quelli della pagina (y verso il basso), z verso chi guarda.
// Ogni oggetto è funzione del solo tempo: { da, a, muovi(t) }.
import { Group, Texture, Mesh, BufferGeometry, Float32BufferAttribute, BoxGeometry, SphereGeometry, CylinderGeometry, ConeGeometry, TorusGeometry, CapsuleGeometry, CircleGeometry, PlaneGeometry, ExtrudeGeometry, Shape, Path, MeshPhysicalMaterial, MeshStandardMaterial, MeshBasicMaterial, CanvasTexture, RepeatWrapping, SRGBColorSpace, PointLight, Plane, Vector3, DoubleSide, BackSide, Color } from "three";
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, p) => a + (b - a) * p, RAD = Math.PI / 180, tra = (t, t0, d) => clamp((t - t0) / d);
const io = (x) => { x = clamp(x); return x * x * (3 - 2 * x); }, seno = (x) => .5 - .5 * Math.cos(Math.PI * clamp(x)), esce = (x, n = 4) => 1 - Math.pow(1 - clamp(x), n), molla = (x) => x <= 0 ? 0 : 1 - Math.exp(-5.6 * x) * Math.cos(5 * x);
const balzo = (x) => { x = clamp(x); const n = 7.5625, d = 2.75; return x < 1 / d ? n * x * x : x < 2 / d ? n * (x -= 1.5 / d) * x + .75 : x < 2.5 / d ? n * (x -= 2.25 / d) * x + .9375 : n * (x -= 2.625 / d) * x + .984375; };
let seme = 7; const caso = () => { seme = (seme * 16807) % 2147483647; return seme / 2147483647; };
const NAVY = "#14284a", GHIACCIO = "#3d9bd8", ORO = "#d3a655", PANNA = "#f3eee2";
const tela = (w, h, f, colore = true, rx = 1, ry = 1) => { const c = document.createElement("canvas"); c.width = w; c.height = h; f(c.getContext("2d"), w, h); const t = new CanvasTexture(c); if (colore) t.colorSpace = SRGBColorSpace; t.wrapS = t.wrapT = RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = 4; return t; };
const grana = (n, forza) => (x, w, h) => { const d = x.createImageData(w, h); for (let i = 0; i < d.data.length; i += 4) { const v = 128 + (caso() - .5) * forza; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; } x.putImageData(d, 0, 0); if (n) { x.filter = `blur(${n}px)`; x.drawImage(x.canvas, 0, 0); } };
const trama = (x, w, h) => { x.fillStyle = "#808080"; x.fillRect(0, 0, w, h); for (let j = 0; j < h; j += 4) for (let i = 0; i < w; i += 4) { x.fillStyle = ((i + j) / 4) % 2 ? "#b4b4b4" : "#565656"; x.fillRect(i, j, 3, 3); } };

export function disegni(M, D) {
  const { F, punti } = D, pezzi = [], ombre = (g, riceve = false) => { g.traverse((o) => { if (o.isMesh && !o.userData.niente) { o.castShadow = true; o.receiveShadow = riceve; } }); return g; };
  const mat = (color, roughness = .5, metalness = 0, extra = {}) => new MeshPhysicalMaterial({ color, roughness, metalness, envMapIntensity: .8, ...extra });
  const nuovo = (x, y, da, a, muovi, riceve) => { const g = new Group(); g.position.set(x, -y, 0); g.visible = false; M.add(g); pezzi.push({ g, da, a, muovi: (t) => muovi(t, g) }); return g; };
  const metti = (g, geo, m, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => { const o = new Mesh(geo, m); o.position.set(x, y, z); o.rotation.set(rx, ry, rz); g.add(o); return o; };
  // scatola con spigoli tondi
  const scatola = (w, h, d, r = 6) => { const s = new Shape(), a = w / 2 - r, b = h / 2 - r, q = Math.min(r * 1.5, a, b); s.moveTo(-a + q, -b); s.lineTo(a - q, -b); s.quadraticCurveTo(a, -b, a, -b + q); s.lineTo(a, b - q); s.quadraticCurveTo(a, b, a - q, b); s.lineTo(-a + q, b); s.quadraticCurveTo(-a, b, -a, b - q); s.lineTo(-a, -b + q); s.quadraticCurveTo(-a, -b, -a + q, -b); const g = new ExtrudeGeometry(s, { depth: d - 2 * r, bevelEnabled: true, bevelSize: r, bevelThickness: r, bevelSegments: 4, curveSegments: 6 }); g.translate(0, 0, -(d - 2 * r) / 2); return g; };
  const stoffa = tela(64, 64, trama, false, .06, .06), cuoio = tela(256, 256, grana(1.2, 520), false, 7, 3.5);

  // ---- papillon, garage e pizza sono foto (ragazzi.mjs): qui restano gli oggetti che si muovono sopra
  // ago d'acciaio e punti di filo in rilievo
  { const y0 = 3860, C = punti.cucito, n = C.length - 1, quale = (p) => { const i = clamp(p) * n, k = Math.min(n - 1, Math.floor(i)), a = C[k], b = C[k + 1]; return [mix(a[0], b[0], i - k), mix(a[1], b[1], i - k), Math.atan2(b[1] - a[1], b[0] - a[0])]; };
    const N = 22, fili = [], g = nuovo(0, y0, F.a1[0] + 1.05, F.b1[0] - .4, (t) => { const p = seno((t - F.a1[0] - 1.3) / 1.45), [x, y, r] = quale(p), su = Math.sin(p * N * Math.PI * 2); ago.position.set(x, -y, 34 + su * 26); ago.rotation.set(0, su * .16, -r); fili.forEach((o, i) => { o.visible = p >= (i + .6) / N; }); });
    const ago = new Group(), ac = mat("#dfe7ee", .16, 1, { envMapIntensity: 1.5 }); metti(ago, new CylinderGeometry(1, 7, 210, 20), ac, 105, 0, 0, 0, 0, -Math.PI / 2); metti(ago, new TorusGeometry(9, 3.4, 12, 28), ac, -8, 0, 0).scale.set(1.7, .8, 1); g.add(ago);
    const fm = mat(GHIACCIO, .5, 0, { sheen: .6, sheenColor: new Color("#ffffff") }); for (let i = 0; i < N; i++) { const a = quale((i + .18) / N), b = quale((i + .72) / N), l = Math.hypot(b[0] - a[0], b[1] - a[1]); fili.push(metti(g, new CapsuleGeometry(6, l - 6, 5, 12), fm, (a[0] + b[0]) / 2, -(a[1] + b[1]) / 2, 5, 0, 0, Math.PI / 2 - Math.atan2(b[1] - a[1], b[0] - a[0]))); }
    ombre(g); }

  // ---- la palla da basket: foto; una sfera invisibile fa l'ombra
  { const t0 = F.a2[0] + 1.45, foto = new Texture(D.palla); foto.colorSpace = SRGBColorSpace; foto.anisotropy = 4; const pronta = () => { foto.needsUpdate = true; }; D.palla.complete ? pronta() : D.palla.addEventListener("load", pronta);
    const g = nuovo(300, 5290, t0, F.b1[0] + .1, (t) => { const y = 1250 * (1 - balzo((t - t0) / .8)); p.position.y = o.position.y = y; p.rotation.z = (1 - esce((t - t0) / 1.2, 3)) * -.6; }), o = metti(g, new SphereGeometry(126, 40, 28), new MeshBasicMaterial({ colorWrite: false, depthWrite: false }), 0, 0, 130), p = metti(g, new PlaneGeometry(264, 264), new MeshBasicMaterial({ map: foto, transparent: true, toneMapped: false, depthWrite: false }), 0, 0, 130); ombre(g); p.castShadow = false; p.receiveShadow = false; }

  // ---- le colonne sotto la linea che sale
  { const t0 = F.b2[0] + .3, C = [], g = nuovo(0, 9250, F.b2[0], F.c1[0] + .15, (t) => { C.forEach((o, i) => { const p = molla((t - t0 - i * .11) / .8), h = 16 + 780 * Math.pow(i / 8, 7.2); o.scale.y = Math.max(.001, h / 100 * p); }); });
    for (let i = 0; i < 9; i++) { const q = scatola(62, 100, 58, 3); q.translate(0, 50, 34); C.push(metti(g, q, i === 8 ? mat("#e3b866", .34, .45, { envMapIntensity: 1.1, clearcoat: .6 }) : mat(new Color("#c5e2f4").lerp(new Color(GHIACCIO), i / 7), .3, .05, { clearcoat: .8 }), -440 + i * 104.6)); } ombre(g); }

  // ---- le venticinque magliette: morbide, con il collo
  { const t1 = F.c1[0] + 1.95, s = new Shape(D.maglia.map(([x, y]) => new Vector3(x, -y, 0))), G = new ExtrudeGeometry(s, { depth: 7, bevelEnabled: true, bevelSize: 5, bevelThickness: 7, bevelOffset: -4, bevelSegments: 6, curveSegments: 6 }), m = mat("#152a4d", .8, 0, { sheen: 1, sheenColor: new Color("#6fa9da"), sheenRoughness: .45, bumpMap: tela(64, 64, trama, false, .05, .05), bumpScale: 1.4 }), collo = new TorusGeometry(20, 3.4, 10, 24, Math.PI), V = [], g = nuovo(0, D.yMaglie, t1, D.taglio, (t) => { V.forEach(([o, c, r, i]) => { const p = esce((t - t1 - i * .035) / .62, 3); o.visible = t > t1 + i * .035; o.position.set(c * D.cx + (1 - p) * (330 - c * D.cx), -r * D.cy - (1 - p) * (900 - r * D.cy), 6 + 300 * Math.sin(p * Math.PI) * (1 - p)); o.rotation.set((1 - p) * -1.1, (1 - p) * 1.6 + .10 * Math.sin(t * 1.6 + i), -(120 - i * 9) * RAD * (1 - p)); o.scale.setScalar(1 + .5 * (1 - p)); }); });
    for (let i = 0; i < 25; i++) { const o = new Group(); metti(o, G, m); metti(o, collo, mat(GHIACCIO, .7), 0, 46, 13, 0, 0, Math.PI).scale.set(.95, .72, 1); g.add(o); V.push([o, i % 5 - 2, Math.floor(i / 5) - 2, i]); } ombre(g); }

  // ---- la matita che disegna il G7
  { const g = nuovo(0, 0, F.i2[0] + .8, F.i3[0] - .02, (t) => { let k = 0; const T = D.tratti; for (let i = 0; i < T.length; i++) if (t >= T[i][0]) k = i; const [a, d] = T[k], P = punti.g7[k], p = seno((t - a) / d) * (P.length - 1), i = Math.min(P.length - 2, Math.floor(p)); let x = mix(P[i][0], P[i + 1][0], p - i), y = mix(P[i][1], P[i + 1][1], p - i), z = 8; const n = T[k + 1]; if (n && t > a + d) { const q = io((t - a - d) / (n[0] - a - d)), o = punti.g7[k + 1][0]; x = mix(x, o[0], q); y = mix(y, o[1], q); z += 70 * Math.sin(q * Math.PI); } const su = 1 - esce((t - F.i2[0] - .8) / .25), via = n ? 0 : io((t - a - d) / .35); s.position.set(x + su * 200 + via * 260, -y + su * 120 + via * 220, z + su * 260 + via * 260); s.rotation.set(.66, .1, -.66 + .05 * Math.sin(t * 17)); });
    const s = new Group(), lacca = mat(GHIACCIO, .25, 0, { clearcoat: 1, clearcoatRoughness: .1, flatShading: true }); metti(s, new CylinderGeometry(15, 15, 270, 6), lacca, 0, 195, 0); metti(s, new CylinderGeometry(15, 5, 46, 24), mat("#e3bd8a", .75), 0, 37, 0); metti(s, new ConeGeometry(5.2, 16, 18), mat("#1b2436", .4, .3), 0, 7, 0, Math.PI); metti(s, new CylinderGeometry(16, 16, 26, 28), mat(ORO, .22, 1), 0, 342, 0); metti(s, new CylinderGeometry(15, 15, 26, 28), mat("#f2a6a0", .8), 0, 367, 0); g.add(s); ombre(g); }

  return (t) => { let n = 0; for (const p of pezzi) { const v = t >= p.da && t < p.a; p.g.visible = v; if (v) { p.muovi(t); n++; } } return n; };
}
