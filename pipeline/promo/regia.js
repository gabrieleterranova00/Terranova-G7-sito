// Attrezzi di regia per i video «una sola grande scena»: linee doppie che si disegnano, telecamera a molla che le insegue, testi e punti che si allargano.
gsap.registerPlugin(SplitText); gsap.config({ force3D: false });
const $ = (s) => document.querySelector(s), tl = gsap.timeline({ paused: true }), mondo = $("#mondo"), NS = "http://www.w3.org/2000/svg";
const E = (n) => gsap.parseEase(n), clamp = (v) => Math.max(0, Math.min(1, v)), mix = (a, b, p) => a + (b - a) * p;
// punto di un elemento in coordinate del mondo (prima di qualunque animazione)
const punto = (s, fx, fy) => { const m = mondo.getBoundingClientRect(), r = $(s).getBoundingClientRect(); return { x: r.left - m.left + r.width * fx, y: r.top - m.top + r.height * fy }; };
const svgEl = (n, a, p) => { const e = document.createElementNS(NS, n); for (const c in a) e.setAttribute(c, a[c]); p.append(e); return e; };
// colore che cambia di netto a una certa altezza del mondo
const cambio = (id, y, sopra, sotto) => { const g = svgEl("linearGradient", { id, gradientUnits: "userSpaceOnUse", x1: 0, y1: y, x2: 0, y2: y + 1 }, svgEl("defs", {}, $("#linee"))); svgEl("stop", { offset: 0, "stop-color": sopra }, g); svgEl("stop", { offset: 1, "stop-color": sotto }, g); };
// linea doppia: la sottile corre parallela alla spessa e finiscono sempre alla stessa altezza
const via = (id, d, sottile = "#0f1c33") => {
  const g = svgEl("g", { id }, $("#linee")), q = svgEl("path", { d }, g), n = q.getTotalLength(), N = Math.ceil(n / 12), A = [], B = [];
  for (let i = 0; i <= N; i++) { const t = n * i / N, p = q.getPointAtLength(t), a = q.getPointAtLength(Math.max(0, t - 2)), b = q.getPointAtLength(Math.min(n, t + 2)), h = Math.hypot(b.x - a.x, b.y - a.y), nx = -(b.y - a.y) / h, ny = (b.x - a.x) / h; A.push([p.x - nx * 7, p.y - ny * 7]); B.push([p.x + nx * 13, p.y + ny * 13]); }
  q.remove();
  const P = (v) => "M" + v.map((c) => c.map((x) => x.toFixed(2)).join(" ")).join("L");
  svgEl("path", { d: P(A), class: "via", pathLength: 1000, stroke: "#3d9bd8", "stroke-width": 20 }, g); svgEl("path", { d: P(B), class: "via", pathLength: 1000, stroke: sottile, "stroke-width": 7 }, g);
  const corsa = (v) => { let l = 0; const c = [0]; for (let i = 1; i < v.length; i++) c.push(l += Math.hypot(v[i][0] - v[i - 1][0], v[i][1] - v[i - 1][1])); return c.map((x) => x / l); }, C = [corsa(A), corsa(B)], e = [...g.children];
  return { A, _p: -1, get p() { return this._p; }, set p(v) { this._p = v; const i = Math.max(0, v) * N, k = Math.min(N - 1, Math.floor(i)); e.forEach((x, j) => { x.style.strokeDashoffset = v <= 0 ? 1002 : 1000 * (1 - (C[j][k] + (C[j][k + 1] - C[j][k]) * (i - k))); }); } };
};
// lunghezza finta 1000 e non 1: GSAP arrotonda i px e con 1 il tratto comparirebbe di colpo
const disegna = (l, t, d, ease) => l.A ? tl.fromTo(l, { p: 0 }, { p: 1, duration: d, ease }, t) : tl.fromTo(l, { strokeDashoffset: 1002 }, { strokeDashoffset: 0, duration: d, ease }, t);
const anello = (id, p, rx, ry) => svgEl("path", { id, class: "anello", pathLength: 1000, d: "M" + (p.x - rx * .5) + " " + (p.y - ry * .95) + "C" + (p.x + rx * 1.1) + " " + (p.y - ry * 1.35) + " " + (p.x + rx * 1.35) + " " + (p.y + ry * .9) + " " + p.x + " " + (p.y + ry) + "C" + (p.x - rx * 1.4) + " " + (p.y + ry * 1.05) + " " + (p.x - rx * 1.3) + " " + (p.y - ry * .9) + " " + (p.x + rx * .2) + " " + (p.y - ry * 1.1) }, $("#sopra"));
// il punto di una frase: centro e raggio, misurati sul carattere (prima che la telecamera si muova)
const puntoFrase = (e, base) => {
  const c = document.createElement("canvas").getContext("2d"), st = getComputedStyle(e); c.font = st.fontStyle + " " + st.fontWeight + " " + st.fontSize + " " + st.fontFamily;
  const m = c.measureText("."), r = e.getBoundingClientRect(), b = base.getBoundingClientRect(), h = m.fontBoundingBoxAscent + m.fontBoundingBoxDescent;
  return { x: r.left - b.left + (m.actualBoundingBoxRight - m.actualBoundingBoxLeft) / 2, y: r.top - b.top + (r.height - h) / 2 + m.fontBoundingBoxAscent - (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2, r: (m.actualBoundingBoxAscent + m.actualBoundingBoxDescent) / 2 };
};
const allarga = (e, p, t, c0, c1) => { tl.set(e, { opacity: 1 }, t); tl.fromTo(e, { scale: p.r / 2200 }, { scale: 1, duration: .5, ease: "power3.in" }, t); tl.fromTo(e, { backgroundColor: c0 }, { backgroundColor: c1, duration: .3, ease: "power1.in" }, t); };
const entra = (sel, t, passo = .025, d = .7) => { const p = new SplitText(sel, { type: "words,chars" }); tl.fromTo(p.chars, { yPercent: 70, opacity: 0, rotation: 4 }, { yPercent: 0, opacity: 1, rotation: 0, duration: d, ease: "power4.out", stagger: passo }, t); return p.chars; };
const spunta = (sel, t, da = {}) => tl.fromTo(sel, { scale: .6, opacity: 0, ...da }, { scale: 1, opacity: 1, x: 0, y: 0, rotation: 0, duration: .75, ease: "power4.out" }, t);

// TELECAMERA: insegue un bersaglio come una molla senza rimbalzo: parte morbida, corre e arriva con una coda lunga.
const eLinea = E("sine.inOut"), ANTICIPO = .1;
const fermo = (t0, d, x, y, z0, z1, rx = 0, ry = 0) => (t) => { const p = clamp((t - t0) / d); return [x, y, Math.log(mix(z0, z1, p)), rx, ry]; };
const scia = ([t0, d, l], z, rx, ry = 0, fx = .75) => (t) => { const i = eLinea(clamp((t + ANTICIPO - t0) / d)) * (l.A.length - 1), a = l.A[Math.floor(i)], b = l.A[Math.min(l.A.length - 1, Math.floor(i) + 1)], q = i % 1; return [mix(a[0], b[0], q) * fx, mix(a[1], b[1], q), Math.log(z), rx, ry]; };
// MOSSE = [da quando, prontezza, bersaglio(t), eventuale stacco: stato di partenza]; ESCLUSI = id che non si spengono mai
const gira = (MOSSE, FINE, ESCLUSI, LATO = 0) => {   // LATO: spegne anche ciò che è più lontano di tanto a destra o a sinistra
  const PASSO = 1 / 240, STATI = []; let s = MOSSE[0][2](0), v = [0, 0, 0, 0, 0], m = [...s], k = 0;
  for (let i = 0; i <= FINE / PASSO + 8; i++) {
    const t = i * PASSO; while (k + 1 < MOSSE.length && t >= MOSSE[k + 1][0] - 1e-9) { k++; if (MOSSE[k][3]) { s = [...MOSSE[k][3]]; m = [...s]; v = [0, 0, 0, 0, 0]; } }
    const w = MOSSE[k][1], b = MOSSE[k][2](t); STATI.push([...s]);
    for (let j = 0; j < 5; j++) { m[j] += (b[j] - m[j]) * (1 - Math.exp(-2.6 * w * PASSO)); v[j] += (w * w * (m[j] - s[j]) - 2 * w * v[j]) * PASSO; s[j] += v[j] * PASSO; }
  }
  const STACCHI = MOSSE.filter((q) => q[3]).map((q) => q[0]);
  const cam = (t) => { const i = clamp(t / (FINE + 8 * PASSO)) * (STATI.length - 1), a = STATI[Math.floor(i)], b = STATI[Math.min(STATI.length - 1, Math.floor(i) + 1)], q = i % 1, c = a.map((n, j) => mix(n, b[j], q)); return { x: c[0], y: c[1], z: Math.exp(c[2]), rx: c[3], ry: c[4] }; };
  // ciò che è lontano dall'inquadratura si spegne: con la prospettiva finirebbe dietro la telecamera
  const SCENE = [...mondo.children].filter((e) => !ESCLUSI.includes(e.id)).concat([...document.querySelectorAll("#linee>g")]).map((e) => { const o = mondo.getBoundingClientRect(), r = e.getBoundingClientRect(); return { e, a: r.top - o.top, b: r.bottom - o.top, l: r.left - o.left, d: r.right - o.left }; });
  const mostra = (t) => {
    const c = cam(t), a = cam(t - 1 / 120), b = cam(t + 1 / 120), incl = Math.abs(c.rx) + Math.abs(c.ry) > .03;
    mondo.style.transform = incl ? "translate(540px,960px) perspective(2000px) rotateX(" + c.rx.toFixed(4) + "deg) rotateY(" + c.ry.toFixed(4) + "deg) scale(" + c.z.toFixed(5) + ") translate(" + (-c.x).toFixed(3) + "px," + (-c.y).toFixed(3) + "px)" : "translate(" + (540 - c.x * c.z).toFixed(3) + "px," + (960 - c.y * c.z).toFixed(3) + "px) scale(" + c.z.toFixed(5) + ")";
    for (const q of SCENE) q.e.style.visibility = q.b < c.y - 1900 / c.z || q.a > c.y + 1500 / c.z || LATO && (q.d < c.x - LATO / c.z || q.l > c.x + LATO / c.z) ? "hidden" : "visible";
    // sfocatura da otturatore a 180 gradi: si vede solo dove la corsa è massima
    const salto = STACCHI.some((x) => x > t - 1 / 60 && x <= t + 1 / 60), f = LATO ? .13 : .2, z = Math.abs(b.z / a.z - 1) * 60, sx = salto ? 0 : Math.min(20, Math.abs(b.x - a.x) * c.z * f + z), sy = salto ? 0 : Math.min(20, Math.abs(b.y - a.y) * c.z * f + z), vista = $("#vista");
    if (sx + sy > 1.4) { $("#gauss").setAttribute("stdDeviation", sx.toFixed(2) + " " + sy.toFixed(2)); vista.style.filter = "url(#sfoca)"; } else vista.style.filter = "none";
  };
  const occhio = { _t: 0, get t() { return this._t; }, set t(x) { this._t = x; mostra(x); } };
  tl.fromTo(occhio, { t: 0 }, { t: FINE, duration: FINE, ease: "none" }, 0);
  return Object.assign(() => mostra(0), { cam });
};
