// SEVENFROST · l'apertura del sito, disegnata su una tela per lo schermo in fondo alla galleria.
// Stessi tracciati e stessi tempi della home (assets/js/intro.js): il G7 si disegna, il 7 scivola e apre la scritta,
// diventa la doppia linea, sopra si forma il lupo, prima a linee e poi ricamato.
const clamp = (x) => (x < 0 ? 0 : x > 1 ? 1 : x), seg = (t, a, b) => clamp((t - a) / (b - a)), lerp = (a, b, p) => a + (b - a) * p;
const bezier = (x1, y1, x2, y2) => {
  const cx = 3 * x1, bx = 3 * (x2 - x1) - cx, ax = 1 - cx - bx, cy = 3 * y1, by = 3 * (y2 - y1) - cy, ay = 1 - cy - by, sx = (u) => ((ax * u + bx) * u + cx) * u, sy = (u) => ((ay * u + by) * u + cy) * u;
  return (x) => { if (x <= 0) return 0; if (x >= 1) return 1; let u = x; for (let i = 0; i < 6; i++) { const d = (3 * ax * u + 2 * bx) * u + cx; if (Math.abs(d) < 1e-6) break; u -= (sx(u) - x) / d; } return sy(clamp(u)); };
};
const morbida = bezier(.45, 0, .2, 1), scivola = bezier(.7, 0, .16, 1), tratto = bezier(.55, 0, .35, 1), esce = bezier(.2, .7, .3, 1), gira = bezier(.4, 0, .2, 1), accorcia = bezier(.3, 0, .3, 1);
const AV = "#F3F0E8";
const G_OUT = "M147.49 73.65 A62 69 0 1 0 100 187 A59 44 0 0 0 159 143 V128", G_IN = "M147.14 86.07 A55 62 0 1 0 100 180 A52 37 0 0 0 152 143 V128", G_BAR = "M165 128 H124";

export const TEMPI = { sosta: 2200, atterra: 4850, lupo: 4700, linee: 5850, fine: 6900 };   // millesimi: fin dove il G7 resta fermo, quando la scritta è a posto, quando il lupo è finito

// W, H: tela in punti; pag: dove si posa la scritta { left, top, width }; lup: dove sta il lupo { left, top, width }; altoG7: altezza del G7 all'inizio
export function apertura(D, { W, H, pag, lup, altoG7, ricamo }) {
  const { K, SB, EB, EM, UL } = D.m, FE = D.m.FE, DW = D.m.DW || 0, G7 = D.m.G7, P = (d) => new Path2D(d);
  const is = D.is.map(P), ie = D.ie.map(P), ik = D.ik.map((d) => d && P(d)), sLinea = P(D.s), gOut = P(G_OUT), gIn = P(G_IN), gBar = P(G_BAR), mini = P(G_OUT + " H124"), miniVia = P(G_OUT + " M165 128 H124"), testa = P(D.testa), dett = D.dett.map((d) => P(d.split("|")[0]));
  const sopra = [P("M105.39 56.3 A55 62 0 0 1 128.51 64.98"), P("M94.43 186.72 A62 69 0 0 1 67.34 176.65")], sette = [[[124, 24], [131, 24], [80, 208], [66, 208]], [[54, 24], [131, 24], [131, 31], [54, 31]], [[54, 24], [61, 24], [61, 42], [54, 38]]];
  const CX0 = 56 + (127.25 - 56.25) * K, CX1 = D.m.CX1, DX = 31.8, DY = 106, L0 = 56 + (54 - 56.25) * K, L1 = 50;
  const EF = EB.map((b, k) => ({ cx: EM[0] * (b.cx + (k < FE ? -DW : DW)) + EM[1], yb: EM[0] * b.yb + EM[2], h: EM[0] * b.h })), mix = (a, b, p) => ({ cx: lerp(a.cx, b.cx, p), yb: lerp(a.yb, b.yb, p), h: lerp(a.h, b.h, p) });
  const SC = 63.7 / EB[FE].h, bbF = { x: D.bbF[0] }, bbS = { width: D.bbS[2] }, bbT = { width: D.bbT[2] };
  const QUI = [{ cx: 50 + SC * (EB[FE].cx - bbF.x), yb: 114, h: EB[FE].h * SC }].concat(SB.map((b, i) => ({ cx: b.cx, yb: 114 + (EB[FE + i + 1].yb - EB[FE].yb) * SC, h: EB[FE + i + 1].h * SC })));
  const hr = SC / EM[0], FL = EF[FE].cx - (EB[FE].cx - bbF.x) * EM[0], MID = EF.slice(0, FE).map((e, k) => ({ cx: 50 - (FL - e.cx) * hr, yb: 114 + (EB[k].yb - EB[FE].yb) * SC, h: EB[k].h * SC }));
  const GB = { cx: D.bbG[0] + D.bbG[2] / 2, cy: D.bbG[1] + D.bbG[3] / 2, w: D.bbG[2], h: D.bbG[3] };
  const A0 = Math.atan2(DY, -DX), AF = CX1 - DX * (UL[1] - 30) / DY;
  // il 7 che diventa la doppia linea, come un nastro
  const caduta = (t) => {
    const r = gira(seg(t, 2950, 3800)), A = [lerp(CX1, AF, r), lerp(30, UL[1], r)], ang = lerp(A0, Math.PI, r), dir = [Math.cos(ang), Math.sin(ang)], su = gira(seg(t, 2880, 3600)), B = [lerp(CX1 - DX, UL[0], gira(seg(t, 2900, 3850))), lerp(30 + DY, UL[1], su)], angP = lerp(A0, Math.PI, su), dirP = [Math.cos(angP), Math.sin(angP)];
    const Ld = Math.hypot(B[0] - A[0], B[1] - A[1]), Lb = (CX1 - L1) * (1 - accorcia(seg(t, 2850, 3250))), ab = Math.PI + .5 * (ang - A0), Rx = (UL[2] - AF) * gira(seg(t, 3300, 4100)), f = (p) => `${p[0].toFixed(2)} ${p[1].toFixed(2)}`;
    const asta = (Q) => { const k = Math.hypot(B[0] - Q[0], B[1] - Q[1]) / 3, k1 = dir[1] > .01 ? Math.min(k, Math.max(0, (Math.max(B[1], UL[1]) - Q[1]) / dir[1])) : k; return `C${f([Q[0] + dir[0] * k1, Q[1] + dir[1] * k1])} ${f([B[0] - dirP[0] * k, B[1] - dirP[1] * k])} ${f(B)}`; };
    if (Lb > .5) { const T = [A[0] + Math.cos(ab) * Lb, A[1] + Math.sin(ab) * Lb], rr = Math.min(Lb, Ld * .45, 70 * morbida(seg(t, 2900, 3350))), P1 = [A[0] + Math.cos(ab) * rr, A[1] + Math.sin(ab) * rr], P2 = [A[0] + dir[0] * rr, A[1] + dir[1] * rr]; return { pts: [T, A, B], d: rr > .3 ? `M${f(T)} L${f(P1)} Q${f(A)} ${f(P2)} ${asta(P2)}` : `M${f(T)} L${f(A)} ${asta(A)}` }; }
    const R = [A[0] - dir[0] * Rx, A[1] - dir[1] * Rx]; return { pts: [R, A, B], d: `M${f(R)} L${f(A)} ${asta(A)}` };
  };
  const seven = (cx, L) => `M${L.toFixed(2)} 30 H${cx.toFixed(2)} L${(cx - DX).toFixed(2)} ${30 + DY}`;
  // inquadrature: dal G7 grande alla scritta al suo posto
  const ATT = 4150, SOSTA = 700, POSA = ATT + SOSTA, LUPO = POSA - 150, FINE = LUPO + 1150, C0 = (GB.cx - GB.w / 2 - 4 + CX0 + 8) / 2, smax = (a, b) => (a + b + Math.sqrt((a - b) * (a - b) + 400)) / 2;
  const camG = { s: altoG7 / 118, cx: 82, cy: 81 }, camP = (() => { const k = pag.width / 858, s = k / EM[0], ox = pag.left + (4 - EM[1] / EM[0]) * k, oy = pag.top - (26 + EM[2] / EM[0]) * k; return { s, cx: (W / 2 - ox) / s, cy: (H / 2 - oy) / s }; })();
  const camera = (t, Lc, Rc) => {
    const u = morbida(seg(t, 1550, ATT)), sP = Math.exp(lerp(Math.log(camG.s), Math.log(camP.s), u)), sF = W * .86 / (Rc - Lc), s = Math.pow(Math.pow(sP, -8) + Math.pow(sF, -8), -1 / 8), yS = lerp(H / 2, H / 2 + (82 - camP.cy) * camP.s, u);
    const c = { s, cx: (Lc + Rc) / 2 + (camG.cx - C0) * (1 - morbida(seg(t, 1700, 3000))), cy: 82 - (yS - H / 2) / s }, w = morbida(seg(t, 3600, ATT)); return { s: Math.exp(lerp(Math.log(c.s), Math.log(camP.s), w)), cx: lerp(c.cx, camP.cx, w), cy: lerp(c.cy, camP.cy, w) };
  };
  const strato = document.createElement("canvas"); strato.width = W; strato.height = H; const y = strato.getContext("2d");

  // tr: millesimi dall'inizio; giro: il luccichio che ripassa sul G7 fermo (0-1)
  return function quadro(x, tr, giro = 0) {
    const t = tr < 1500 ? tr : Math.max(1500, tr - SOSTA); x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = "source-over"; x.globalAlpha = 1; x.clearRect(0, 0, W, H); if (tr <= 0) return;
    const via = (c, on) => { c.globalCompositeOperation = on ? "destination-out" : "source-over"; };
    const linea = (c, p, w, len, q, a = 1, taglio = "butt") => { if (q <= 0 || a <= .002 || w <= 0) return; c.save(); c.globalAlpha = a; c.lineWidth = w; c.lineCap = taglio; c.strokeStyle = AV; if (len && q < 1) { c.setLineDash([len, len]); c.lineDashOffset = (1 - q) * len; } c.stroke(p); c.restore(); };
    const ritira = (c, p, w, len, q, a = 1) => { if (q >= 1 || a <= .002) return; c.save(); c.globalAlpha = a; c.lineWidth = w; c.strokeStyle = AV; c.setLineDash([len, len]); c.lineDashOffset = -q * len; c.stroke(p); c.restore(); };
    const lettera = (c, p, raw, box, a, modo) => { if (a <= .002) return; const s = box.h / raw.h; c.save(); c.globalAlpha = a; c.transform(s, 0, 0, s, box.cx - s * raw.cx, box.yb - s * raw.yb); modo ? modo(c) : (c.fillStyle = AV, c.fill(p)); c.restore(); };
    const alone = (cx, cy, rx, ry, K, a) => { if (a <= .002) return; x.save(); x.globalAlpha = a; x.translate(cx, cy); x.scale(rx, ry); const g = x.createRadialGradient(0, 0, 0, 0, 0, 1); for (const [o, c] of K) g.addColorStop(o, c); x.fillStyle = g; x.fillRect(-1, -1, 2, 2); x.restore(); };
    const raggi = (cx, cy, rot, r, a) => { if (a <= .002 || r < .02) return; x.save(); x.translate(cx, cy); x.rotate(rot * Math.PI / 180); x.scale(r, r); const R = [[0, "#fff"], [.3, "rgba(242,250,255,.85)"], [1, "rgba(191,230,255,0)"]]; for (const [rx, ry, g] of [[1, .03, 0], [.03, .7, 0], [.32, .02, 45], [.32, .02, -45]]) { x.save(); x.rotate(g * Math.PI / 180); alone(0, 0, rx, ry, R, a); x.restore(); } x.globalAlpha = a; x.fillStyle = "#fff"; x.beginPath(); x.arc(0, 0, .07, 0, 6.3); x.fill(); x.restore(); };

    const p7 = tratto(seg(t, 300, 1150)), pIn = tratto(seg(t, 850, 1350)), sw = morbida(seg(t, 1100, 1500)), ps = scivola(seg(t, 1700, 3000)), pw = morbida(seg(t, 1700, 2600)), cx = lerp(CX0, CX1, ps), L = lerp(L0, L1, morbida(seg(t, 1700, 2500))), w7 = lerp(8 * K, 16, pw), wi = lerp(1.1 * K, 5, pw), l7 = cx - L + Math.hypot(DX, DY);
    const cad = t < 2850 ? null : caduta(t), r7 = (cad ? Math.min(Math.max(...cad.pts.map((p) => p[0])), EF[EF.length - 1].cx + 30) : cx) + 8;
    const pS = ps, sc = lerp(1, MID[0].h / GB.h, pS), gX = lerp(GB.cx, MID[0].cx, pS), gY = lerp(GB.cy, MID[0].yb - MID[0].h / 2, pS), T0 = 2750, cc = (j) => morbida(seg(t, T0 + j * 65, T0 + j * 65 + 600)), gl = morbida(seg(t, 3050, 4150));
    const sNow = mix({ cx: gX, yb: gY + GB.h * sc / 2, h: GB.h * sc }, EF[0], gl), Lc = sNow.cx - lerp(GB.w / 2 * sc, bbS.width / 2 * sNow.h / EB[0].h, pS) - 4, tN = mix(QUI[4], EF[EF.length - 1], gl), rT = tN.cx + bbT.width / 2 * tN.h / EB[EB.length - 1].h + 4, c = camera(t, Lc, smax(r7, lerp(r7 - 200, rT, morbida(seg(t, 2700, 2900)))));
    const M = [c.s, 0, 0, c.s, W / 2 - c.cx * c.s, H / 2 - c.cy * c.s]; x.setTransform(...M);

    // alone di ghiaccio dietro la scritta
    alone(351.84, 128.4, 470, 120, [[0, "rgba(142,207,245,.16)"], [.45, "rgba(142,207,245,.07)"], [1, "rgba(142,207,245,0)"]], morbida(seg(tr, POSA - 900, POSA + 500)) * (1 - .35 * morbida(seg(tr, POSA + 800, FINE))));
    // la G
    if (t < 2620) {
      x.save(); x.translate(gX, gY); x.scale(sc, sc); x.translate(-GB.cx, -GB.cy); x.transform(K, 0, 0, K, 23.239, 13.5467);
      if (t <= 1700) { linea(x, gOut, 3, D.gOut, tratto(seg(t, 0, 1150)), 1, "round"); linea(x, gIn, 1.2, D.gIn, tratto(seg(t, 150, 1250)), 1, "round"); linea(x, gBar, 2.4, D.gBar, tratto(seg(t, 850, 1300))); }
      else { ritira(x, gOut, 3, D.gOut, tratto(seg(t, 2050, 2600))); ritira(x, gIn, 1.2, D.gIn, tratto(seg(t, 2000, 2500))); ritira(x, gBar, 2.4, D.gBar, morbida(seg(t, 1750, 2150))); } x.restore();
    }
    const fF = mix(QUI[0], EF[FE], gl), nN = mix(MID[FE - 1], EF[FE - 1], gl);
    alone((nN.cx + fF.cx) / 2, fF.yb - fF.h * .5, 2.6 * fF.h, 1.1 * fF.h, [[0, "rgba(221,241,255,.22)"], [.5, "rgba(142,207,245,.09)"], [1, "rgba(142,207,245,0)"]], Math.sin(Math.PI * gl));
    const eleg = ie.map((_, k) => { if (!k) return [sNow, morbida(seg(t, 2450, 2720))]; if (k < FE) { const m = MID[k], r = esce(clamp((m.cx - 38 - gX) / 80)); return [mix({ cx: m.cx, yb: m.yb + (1 - r) * 6, h: m.h }, EF[k], gl), r]; } const i = k - FE; return [mix(QUI[i], EF[k], gl), esce(seg(cc(i), .28, .66))]; });
    // il 7, poi la doppia linea che passa dietro le lettere
    if (!cad) { const s7 = P(seven(cx, L)); via(x, 1); linea(x, s7, w7 + 3.5, l7, p7, 1 - seg(t, 1700, 2300)); via(x, 0); linea(x, s7, w7, l7, p7); via(x, 1); linea(x, s7, wi, l7, pIn); via(x, 0); }
    else {
      const d = P(cad.d), pu = morbida(seg(t, 3150, 4050)), pv = morbida(seg(tr, POSA - 500, POSA)); y.setTransform(1, 0, 0, 1, 0, 0); y.globalCompositeOperation = "source-over"; y.clearRect(0, 0, W, H); y.setTransform(...M);
      const sf = y.createLinearGradient(-106.85, 0, 810.53, 0); sf.addColorStop(0, "rgba(243,240,232,0)"); sf.addColorStop(.26, AV); sf.addColorStop(.74, AV); sf.addColorStop(1, "rgba(243,240,232,0)"); y.strokeStyle = t < 3000 ? AV : sf; y.miterLimit = 10; y.lineWidth = lerp(16, UL[3], pu); y.stroke(d);
      via(y, 1); y.strokeStyle = y.fillStyle = "#000"; y.lineWidth = lerp(5, UL[4], pu); y.stroke(d); ik.forEach((k, i) => k && lettera(y, k, EB[i], eleg[i][0], eleg[i][1], (q) => { q.fillStyle = "#000"; q.fill(k); })); if (pv > 0) y.fillRect(G7.cx - G7.mezzo * pv, 154.16, 2 * G7.mezzo * pv, 32); via(y, 0);
      x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.drawImage(strato, 0, 0); x.restore();
    }
    // lettere sportive, scoperte dal 7 che passa
    if (t > 1700 && t < T0 + 1000) { x.save(); const ce = t < 2900 ? cx - 9 : 4000; x.beginPath(); x.moveTo(-50, -50); x.lineTo(ce + 24, -50); x.lineTo(ce - 51, 200); x.lineTo(-50, 200); x.closePath(); x.clip(); SB.forEach((b, i) => { const r = esce(clamp((cx - 26 - b.x1) / (b.w + 60))); lettera(x, is[i], b, { cx: b.cx, yb: b.yb + (1 - r) * 6, h: b.h }, t < T0 ? r : 1 - morbida(seg(cc(i + 1), .05, .4))); }); x.restore(); }
    lettera(x, sLinea, EB[0], sNow, seg(t, 2000, 2040) * (1 - seg(t, 2650, 2850)), (q) => { const n = tratto(seg(t, 2000, 2600)); q.lineWidth = 1.7; q.strokeStyle = AV; q.setLineDash([D.sL, D.sL]); q.lineDashOffset = (1 - n) * D.sL; q.stroke(sLinea); });
    ie.forEach((p, i) => lettera(x, p, EB[i], eleg[i][0], eleg[i][1]));
    const fs = 1 - morbida(seg(cc(0), .05, .4)), pt = morbida(seg(t, 1700, 2550)); if (t > 1000) { const y1 = lerp(37.4, 114, pt); linea(x, P(`M56 30 V${y1}`), lerp(4.5 * K, 12, pt), y1 - 30, tratto(seg(t, 1000, 1250)), fs); linea(x, P("M56 81.7 H89"), 9.6, 33, tratto(seg(t, 1950, 2450)), fs); }
    // il piccolo G7 nel varco della doppia linea
    if (tr > POSA - 350) { x.save(); x.translate(316.896, 127.824); x.scale(.336, .336); const a = morbida(seg(tr, POSA - 330, POSA + 250)); x.globalAlpha = a; x.fillStyle = AV; x.beginPath(); for (const q of sette) { q.forEach(([a, b], i) => i ? x.lineTo(a, b) : x.moveTo(a, b)); x.closePath(); } x.fill(); x.globalAlpha = 1; via(x, 1); x.lineWidth = 18.42; x.stroke(miniVia); via(x, 0); linea(x, mini, 7.89, D.mini, tratto(seg(tr, POSA - 350, POSA + 350))); x.restore(); }
    // incroci del G7: la G passa sopra al 7 in due punti
    const inc = seg(t, 950, 1300) * (1 - seg(t, 1700, 1950)); if (inc > 0) { x.save(); x.transform(K, 0, 0, K, 23.239, 13.5467); [[7.2, 1.2], [9, 3]].forEach(([a, b], i) => { via(x, 1); linea(x, sopra[i], a, 0, 1, inc); via(x, 0); linea(x, sopra[i], b, 0, 1, inc); }); x.restore(); }
    // luccichio sull'angolo del 7: una volta quando il G7 è finito, poi ripassa piano finché resta fermo
    const corre = (q, a) => { if (a <= .002) return; x.save(); x.globalAlpha = a; x.strokeStyle = "#F2FAFF"; x.lineWidth = w7 * .9; x.setLineDash([l7 * .1, l7 * 2]); x.lineDashOffset = l7 * (.1 - q); x.stroke(P(seven(cx, L))); x.restore(); };
    corre(sw * .38, seg(t, 1100, 1200) * (1 - seg(t, 1400, 1550)));
    const brilla = (pl, la, sp, gt) => { alone(cx - 1, 29, lerp(1.5, 4.5, pl) * (1 + .2 * la), lerp(1.5, 4.5, pl) * (1 + .2 * la), [[0, "#fff"], [.22, "rgba(242,250,255,.9)"], [.5, "rgba(142,207,245,.28)"], [1, "rgba(142,207,245,0)"]], .75 * pl * sp); raggi(cx - 1, 29, lerp(-8, 10, gt), 10 * pl * (1 + .28 * la) * lerp(.7, 1, sp), pl * sp); };
    if (tr < 2350) brilla(esce(seg(tr, 1300, 1600)), Math.sin(Math.PI * seg(tr, 1450, 1950)), 1 - morbida(seg(tr, 1950, 2350)), seg(tr, 1300, 2350));
    if (giro > 0 && giro < 1 && tr <= 2300) { corre(morbida(seg(giro, 0, .45)) * .38, seg(giro, 0, .1) * (1 - seg(giro, .35, .5))); brilla(esce(seg(giro, .22, .5)) * .8, 0, 1 - morbida(seg(giro, .6, 1)), giro); }
    const s2 = seg(tr, POSA + 200, FINE), su2 = esce(seg(s2, 0, .35)), giu2 = 1 - morbida(seg(s2, .5, 1)), g2 = tr >= FINE && giro > 0 && giro < 1 ? Math.sin(Math.PI * giro) : 0;
    raggi(G7.cx + 5.6, G7.cy - 16.26 - 34.32, lerp(-8, 8, s2 + g2), 9 * (su2 * giu2 * (1 + .25 * Math.sin(Math.PI * s2)) + g2), .9 * Math.max(su2 * giu2, g2));
    // il lupo: prima la testa, poi i dettagli, infine il ricamo
    if (tr > LUPO) { const k = lup.width / 484, r = morbida(seg(tr, FINE - 150, FINE + 1050)); x.setTransform(k, 0, 0, k, lup.left, lup.top); x.lineJoin = "round"; linea(x, testa, 2.4, 0, 1, morbida(seg(tr, LUPO, LUPO + 600)) * (1 - .85 * r)); dett.forEach((d, i) => linea(x, d, 2.4, 0, 1, morbida(seg(tr, LUPO + 150 + i * 35, LUPO + 650 + i * 35)) * (1 - .85 * r)));
      if (r > 0) { x.globalAlpha = r; x.save(); x.scale(1, -1); x.drawImage(ricamo.im, ricamo.x, -ricamo.y - ricamo.l, ricamo.l, ricamo.l); x.restore(); } }
  };
}
