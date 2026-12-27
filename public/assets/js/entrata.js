// SEVENFROST · l'entrata.
// Il G7 di metallo (filmato, 3,2 s) arriva di fronte; la G si raccoglie nel 7 e il 7 si piega come un nastro, si distende
// in una linea larga quanto la parola e si apre: tra le due doppie linee c'e' SEVENFROST. Poi le linee si richiudono,
// resta il piccolo G7, che scendendo traccia il lupo; il lupo si riempie di luce e si ricama, filo dopo filo, sulla
// stessa identica sagoma. Infine tutto si posa sulla pagina.
// Si disegna su una tela 2D: quadro(x, t) è una funzione del solo tempo, in secondi.
const clamp = (x) => (x < 0 ? 0 : x > 1 ? 1 : x), seg = (t, a, b) => clamp((t - a) / (b - a)), lerp = (a, b, p) => a + (b - a) * p;
const bezier = (x1, y1, x2, y2) => {
  const cx = 3 * x1, bx = 3 * (x2 - x1) - cx, ax = 1 - cx - bx, cy = 3 * y1, by = 3 * (y2 - y1) - cy, ay = 1 - cy - by, sx = (u) => ((ax * u + bx) * u + cx) * u, sy = (u) => ((ay * u + by) * u + cy) * u;
  return (x) => { if (x <= 0) return 0; if (x >= 1) return 1; let a = 0, b = 1, u = x; for (let i = 0; i < 22; i++) { if (sx(u) < x) a = u; else b = u; u = (a + b) / 2; } return sy(u); };
};
const morbida = bezier(.45, 0, .2, 1), dolce = bezier(.4, 0, .35, 1), esce = bezier(.16, .8, .3, 1), raccoglie = bezier(.55, 0, .7, .9), tratto = bezier(.5, 0, .35, 1), raduna = bezier(.42, 0, .42, 1);

export const curva = dolce;
export const TEMPI = { metallo: 3.22, lupo: 6.2, pagina: 9.15, fine: 9.6, fineDiretto: 7.7 };
export const CORNICE = 70;                       // margine attorno al lupo nelle immagini, in unità del disegno (484 x 574)
const G_OUT = "M147.49 73.65 A62 69 0 1 0 100 187 A59 44 0 0 0 159 143 V128", G_IN = "M147.14 86.07 A55 62 0 1 0 100 180 A52 37 0 0 0 152 143 V128";
const L_OUT = 357.764, L_IN = 328.141, X_OUT = .67575, X_IN = .686;       // lunghezze, e dove la G incrocia il 7 in basso
const LAMA = [.2873, -.9578], CX = 435.55, CY = 170.2, CAP = 68.2;        // direzione del 7; centro del marchio e delle maiuscole
const L_TESTA = 6245.25, MENTO = .533;                                    // contorno del lupo: lunghezza e punto più basso
const FILO = 38 * Math.PI / 180, PASSO = 6.2;                             // direzione e passo dei fili del ricamo

// misure in pixel della tela. pag: origine e scala della scritta nella pagina { x, y, k }; lup: il lupo nella pagina { x, y, k }
export function misure(W, H, pag, lup, stretta = W < H) {
  const alto = W / H < .8, k = pag.k, c = Math.max(W / 1080, H / 1920), G = 815;      // G: altezza del 7 nel filmato alla fine
  const sF = alto ? c : H * .46 / G, kA = alto ? Math.min(W * 1.2217 / 1080, H * .37 / 574) : H * .44 / 574;
  return { W, H, k, pag, lup, alto, stretta, copre: Math.max(W / 1080, H / 1920), sF, yC: H / 2 + (970 - 960) * sF, lupA: { x: W / 2 - 242 * kA, y: H * (alto ? .475 : .425) - 287 * kA, k: kA }, yA: H * (alto ? .8234 : .815), Y: Math.min(111 * k, H * .13) };
}

// quanto e' grande il filmato rispetto allo schermo pieno: su schermi larghi parte a tutta larghezza e poi si allontana
export const lontano = (M, t) => (M.alto ? 1 : Math.exp(lerp(0, Math.log(M.sF / M.copre), morbida(seg(t, 1.3, 2.5)))));

// fondo: disegna anche lo sfondo · disegnato: niente filmato, il G7 si traccia a linee (da 1,5 s)
// diretto: un lupo solo, che si ricama subito al suo posto nella pagina (finisce a 7,7 s invece che a 9,6)
export function ingresso(D, IM, M, { fondo = true, disegnato = false, diretto = false } = {}) {
  const Z = diretto ? { scende: [99, 100], posa: [5.96, 6.96], cuce: [6.3, 7.45], risale: 6.5, luce: [6.2, 7.4] } : { scende: [5.96, 7.08], posa: [8.56, 9.42], cuce: [7.86, 8.72], risale: 8.8, luce: [8, 9.3] };
  const { W, H, k, pag, lup, lupA, yC, yA, Y } = M, P = (d) => new Path2D(d);
  const gOut = P(G_OUT), gIn = P(G_IN), mini = P(G_OUT + " H124"), miniVia = P(G_OUT + " M165 128 H124"), testa = P(D.testa), lettere = D.ie.map(P);
  const sette = [[[124, 24], [131, 24], [80, 208], [66, 208]], [[54, 24], [131, 24], [131, 31], [54, 31]], [[54, 24], [61, 24], [61, 42], [54, 38]]];
  const tela = (w, h) => { const c = document.createElement("canvas"); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); return c; };
  const sA = tela(W, H), a = sA.getContext("2d"), LW = 484 + 2 * CORNICE, LH = 574 + 2 * CORNICE, sL = tela(LW * lupA.k, LH * lupA.k), l = sL.getContext("2d"), sP = tela(W, H / 6), pic = sP.getContext("2d");
  // un punto di luce, da ingrandire e schiacciare
  const luce = tela(256, 256); { const c = luce.getContext("2d"), g = c.createRadialGradient(128, 128, 0, 128, 128, 128); for (const [o, v] of [[0, 1], [.12, .72], [.3, .34], [.55, .11], [.8, .025], [1, 0]]) g.addColorStop(o, `rgba(196,212,255,${v})`); c.fillStyle = g; c.fillRect(0, 0, 256, 256); }
  // grana finissima: evita le fasce nei blu scuri
  const grana = tela(192, 192); { const c = grana.getContext("2d"), d = c.createImageData(192, 192); let s = 7; for (let i = 0; i < d.data.length; i += 4) { s = (s * 16807) % 2147483647; const v = s % 256; d.data[i] = d.data[i + 1] = d.data[i + 2] = v < 128 ? 0 : 255; d.data[i + 3] = 3 + (v & 3); } c.putImageData(d, 0, 0); }
  const riga = (() => { const n = [Math.sin(FILO), -Math.cos(FILO)], v = [Math.cos(FILO), Math.sin(FILO)], q = Array.from({ length: D.punti.length / 2 }, (_, i) => [D.punti[2 * i], D.punti[2 * i + 1]]), N = q.map((p) => p[0] * n[0] + p[1] * n[1]), V = q.map((p) => p[0] * v[0] + p[1] * v[1]), n0 = Math.min(...N) - 8, n1 = Math.max(...N) + 8, v0 = Math.min(...V) - 8, v1 = Math.max(...V) + 8; return { n, v, n0, v0, v1, quante: Math.ceil((n1 - n0) / PASSO) + 1 }; })();
  const g7 = { x: W / 2 + (539.7 - 540) * M.sF, sx: 4.56 * M.sF, sy: 4.508 * M.sF }, S1 = 145 * k / 190;

  const LL = (M.stretta ? 938.8 : 1146.7) * k;                               // lunghezza della doppia linea, come nella pagina
  const bagliore = (x, cx, cy, rx, ry, ang, al) => { if (al <= .003) return; x.save(); x.globalCompositeOperation = "lighter"; x.globalAlpha = Math.min(1, al); x.translate(cx, cy); x.rotate(ang); x.drawImage(luce, -rx, -ry, 2 * rx, 2 * ry); x.restore(); };
  const argento = (x, x0, y0, x1, y1) => { const g = x.createLinearGradient(x0, y0, x1, y1); for (const [o, c] of [[0, "#EEF0F3"], [.2, "#C9CCD2"], [.42, "#E9EBEE"], [.6, "#BFC2C9"], [.8, "#E1E3E7"], [1, "#C6C9CF"]]) g.addColorStop(o, c); return g; };

  const sfondo = (x, t) => {
    if (!fondo) return; const p = morbida(seg(t, 3.2, 4.1)), q = dolce(seg(t, 5.9, 7.2)), r = dolce(seg(t, ...Z.luce));
    let g = x.createLinearGradient(0, 0, 0, H); const c3 = (A, B) => `rgb(${A.map((v, i) => Math.round(lerp(v, B[i], q))).join(",")})`; g.addColorStop(0, c3([10, 14, 24], [3, 5, 10])); g.addColorStop(.5, c3([9, 13, 23], [6, 9, 18])); g.addColorStop(1, c3([4, 6, 13], [3, 5, 11])); x.fillStyle = g; x.fillRect(0, 0, W, H);
    const cy = lerp(lerp(lerp(.5, .2, p), .47, q), (lup.y + 287 * lup.k) / H, r) * H, R = lerp(lerp(.62, .56, q), M.alto ? .34 : .5, r) * H, al = lerp(lerp(.5, .72, p), .85, q);
    x.save(); x.translate(W / 2, cy); x.scale(M.alto ? lerp(.8, 1, r) : lerp(1.5, 1, r), 1); g = x.createRadialGradient(0, 0, 0, 0, 0, R); const c = [lerp(26, 31, r), lerp(36, 50, r), lerp(60, 84, r)].map(Math.round).join(","); for (const [o, v] of [[0, 1], [.35, .72], [.7, .24], [1, 0]]) g.addColorStop(o, `rgba(${c},${v * al})`); x.fillStyle = g; x.fillRect(-R, -R, 2 * R, 2 * R); x.restore();
  };

  // il filmato del G7 di metallo; su schermi larghi parte a tutta larghezza e poi si allontana
  const filmato = (x, t, v) => {
    const al = 1 - dolce(seg(t, 3.12, 3.26)); if (!v || al <= 0) return; const s = M.copre * lontano(M, t), w = 1080 * s, h = 1920 * s;
    if (w >= W - 1 && al === 1) { x.drawImage(v, (W - w) / 2, H / 2 - h / 2, w, h); return; }
    a.setTransform(1, 0, 0, 1, 0, 0); a.globalCompositeOperation = "source-over"; a.globalAlpha = 1; a.clearRect(0, 0, W, H); a.drawImage(v, (W - w) / 2, (H - h) / 2, w, h);
    if (w < W - 1) { a.globalCompositeOperation = "destination-in"; const g = a.createLinearGradient((W - w) / 2, 0, (W + w) / 2, 0); g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(.16, "#000"); g.addColorStop(.84, "#000"); g.addColorStop(1, "rgba(0,0,0,0)"); a.fillStyle = g; a.fillRect(0, 0, W, H); a.globalCompositeOperation = "source-over"; }
    x.globalAlpha = al; x.drawImage(sA, 0, 0); x.globalAlpha = 1;
  };

  // il 7 e' un nastro: il centro si corica per primo, le punte seguono, e una lieve onda si distende mentre si allunga
  const NN = 64, piega = (u, t) => { const w = Math.pow(Math.abs(2 * u - 1), 1.25) * .11; return (-73.3 * (1 - morbida(seg(t, 3.44 + w, 3.78 + w))) + 5 * Math.sin(Math.PI * seg(t, 3.56, 3.9)) * Math.sin(Math.PI * (2 * u - 1))) * Math.PI / 180; };
  const nastro = (t, sx, bar) => {
    const Lu = lerp(190, LL / sx, dolce(seg(t, 3.58, 3.92))), d = Lu / NN, P = [[0, 0]]; for (let i = 0; i < NN; i++) { const g = piega((i + .5) / NN, t), q = P[i]; P.push([q[0] + Math.cos(g) * d, q[1] + Math.sin(g) * d]); }
    const c = [P[NN / 2][0], lerp(P[NN / 2][1], P.reduce((m, q) => m + q[1], 0) / P.length, seg(t, 3.5, 3.8))], via = new Path2D(); P.forEach(([u, v], i) => (i ? via.lineTo(99.95 + u - c[0], 119.25 + v - c[1]) : via.moveTo(99.95 + u - c[0], 119.25 + v - c[1])));
    if (bar > .4) { const g = piega(1, t) - 106.7 * Math.PI / 180 * (1 - morbida(seg(t, 3.5, 3.8))), q = P[NN]; via.lineTo(99.95 + q[0] - c[0] + Math.cos(g) * bar, 119.25 + q[1] - c[1] + Math.sin(g) * bar); }
    return via;
  };

  // il G7 che si raccoglie nel 7, e il 7 che si piega e si distende
  const segno = (x, t) => {
    const al = disegnato ? 1 : dolce(seg(t, 3.1, 3.22)); if (al <= 0 || t >= 3.96 || t < 1.5) return; const nasce = disegnato && t < 3.1, dg = nasce ? tratto(seg(t, 1.5, 2.6)) : 1, d7 = nasce ? tratto(seg(t, 1.75, 2.75)) : 1; const p = raduna(seg(t, 3.24, 4.16)), tau = Math.min(.2, t - 3.22), r = raccoglie(seg(t, 3.25, 3.52)), rb = dolce(seg(t, 3.32, 3.6));
    const sx = Math.exp(lerp(Math.log(g7.sx) - .18 * tau, Math.log(S1), p)), sy = Math.exp(lerp(Math.log(g7.sy) - .18 * tau, Math.log(S1), p)), cx = lerp(g7.x, W / 2, p);
    a.setTransform(1, 0, 0, 1, 0, 0); a.globalCompositeOperation = "source-over"; a.globalAlpha = 1; a.clearRect(0, 0, W, H); a.setTransform(sx, 0, 0, sy, cx - 99.95 * sx, yC - 119.25 * sy); a.strokeStyle = a.fillStyle = "#fff"; a.miterLimit = 10; a.lineCap = "butt";
    const arco = (via, w) => { const o = via === gOut, L = o ? L_OUT : L_IN, f = o ? X_OUT : X_IN, i0 = r * f, i1 = nasce ? dg : 1 - r * (1 - f); if (i1 - i0 < .002) return; a.lineWidth = w; a.setLineDash([(i1 - i0) * L, 2 * L]); a.lineDashOffset = -i0 * L; a.stroke(via); a.setLineDash([]); };
    if (r < 1) { arco(gOut, 3.1); arco(gIn, 1.3); const b = nasce ? 1 - tratto(seg(t, 2.4, 2.85)) : dolce(seg(t, 3.16, 3.27)); if (b < 1) { a.lineWidth = 2.4; a.beginPath(); a.moveTo(lerp(165, 157, b), 128); a.lineTo(lerp(124, 157, b), 128); a.stroke(); } }
    const xs = lerp(54, 127.25, rb), via7 = t >= 3.4 ? nastro(t, sx, 127.25 - xs) : new Path2D(`M${xs} 28.25 H127.25 L72.65 210.25`), foro = (f) => { a.globalCompositeOperation = "destination-out"; f(); a.globalCompositeOperation = "source-over"; };
    if (r < 1) foro(() => { a.lineWidth = 14; if (nasce) a.setLineDash([d7 * 263.3, 600]); a.stroke(via7); a.setLineDash([]); }); a.lineWidth = 8; if (nasce) a.setLineDash([d7 * 263.3, 600]); a.stroke(via7); foro(() => { a.lineWidth = lerp(1.1, 2.5, p); a.stroke(via7); });
    a.setLineDash([]); const gan = 12.4 * (1 - morbida(seg(rb, 0, .45))) * (nasce ? seg(d7, 0, .08) : 1); if (gan > .1) a.fillRect(xs, 28.85, 4.4, gan);
    if (r < 1) for (const [q, via, w, f] of [[[98, 48, 36, 22], gIn, 1.3, 7.2], [[58, 172, 40, 22], gOut, 3.1, 9]]) { a.save(); a.beginPath(); a.rect(...q); a.clip(); foro(() => arco(via, f)); arco(via, w); a.restore(); }
    a.globalCompositeOperation = "source-in"; a.setTransform(1, 0, 0, 1, 0, 0); const h = 95 * sy; a.fillStyle = argento(a, cx - h * .9, yC - h, cx + h * .7, yC + h); a.fillRect(0, 0, W, H);
    const br = seg(t, 3.5, 3.9); if (br > 0) { a.globalCompositeOperation = "source-atop"; a.fillStyle = `rgba(246,249,255,${.85 * br})`; a.fillRect(0, 0, W, H); } if (t > 3.58) { const f = dolce(seg(t, 3.58, 3.9)), n = lerp(190 * sx, LL, dolce(seg(t, 3.58, 3.92))) / 2 + 2, g = a.createLinearGradient(cx - n, 0, cx + n, 0); for (const [o, v] of [[0, 1 - f], [.26, 1], [.74, 1], [1, 1 - f]]) g.addColorStop(o, `rgba(0,0,0,${v})`); a.globalCompositeOperation = "destination-in"; a.fillStyle = g; a.fillRect(0, 0, W, H); } a.globalCompositeOperation = "source-over";
    const q = dolce(seg(t, 3.42, 3.8)) * .75 * (1 - seg(t, 3.7, 3.9)), hl = 95 * sy, an = Math.atan2(LAMA[1], LAMA[0]) + morbida(seg(t, 3.4, 3.78)) * 73.3 * Math.PI / 180; bagliore(x, cx, yC, hl * 1.25, hl * .42, an, .5 * q); bagliore(x, cx, yC, hl * 1.1, hl * .1, an, .55 * q);
    x.globalAlpha = al * (1 - seg(t, 3.9, 3.94)); x.drawImage(sA, 0, 0); x.globalAlpha = 1;
  };

  // la scritta e' gia' al suo posto: la scoprono le linee che si aprono, e poi le stesse linee si chiudono su di lei
  const lettera = (c, i, dx, dy) => { c.save(); c.translate(dx + (i < D.m.FE ? -D.m.DW : D.m.DW), dy); c.fill(lettere[i]); c.restore(); };
  const inchiostro = (c, y0 = 34, y1 = 102) => { const g = c.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, "#FFFFFF"); g.addColorStop(.5, "#EDEEF2"); g.addColorStop(1, "#BFC2CB"); return g; };
  const CENTRI = [38.84, 115.33, 201.21, 287.37, 378.62, 468.15, 555.45, 652.03, 736.96, 819.68];  // centro di ogni lettera
  const molle = bezier(.32, .02, .14, 1);
  const varco = (v, t) => molle(seg(t, 3.9 + .035 * v * v, 4.62 + .1 * v * v));                       // quanto e' aperta la linea a distanza v dal centro
  const filetto = (c, j, t, extra) => { c.beginPath(); for (let i = 0; i <= 48; i++) { const u = i / 24 - 1, X = W / 2 + u * LL / 2, y = yC + j * (lerp(2.625 * S1, Y, varco(Math.abs(u), t)) + extra(Math.abs(u))); i ? c.lineTo(X, y) : c.moveTo(X, y); } };
  const stringe = (t) => tratto(seg(t, 4.98, 5.62));
  const scritta = (x, t) => {
    if (t < 3.9 || t >= 5.62) return; const respiro = lerp(.962, 1, esce(seg(t, 3.92, 5))), s = stringe(t), hz = lerp(Y, 4 * k, s) - 1.2 * k - lerp(4, 0, Math.min(1, s * 1.6)) * k, al = seg(hz / k, 3, 19); if (al <= 0) return;
    a.setTransform(1, 0, 0, 1, 0, 0); a.globalCompositeOperation = "source-over"; a.globalAlpha = 1; a.clearRect(0, 0, W, H);
    a.save(); if (s > 0) { a.beginPath(); a.rect(0, yC - hz, W, 2 * hz); a.clip(); } else { a.beginPath(); for (const j of [-1, 1]) for (let i = 0; i <= 48; i++) { const u = (i / 24 - 1) * -j, y = yC + j * Math.max(0, lerp(2.625 * S1, Y, varco(Math.abs(u), t)) - 5 * k); a.lineTo(W / 2 + u * LL / 2, y); } a.closePath(); a.clip(); }
    for (let i = 0; i < lettere.length; i++) { a.setTransform(k, 0, 0, k, W / 2 - CX * k, yC - CAP * k); a.fillStyle = inchiostro(a); lettera(a, i, (CENTRI[i] - CX) * (respiro - 1), 0); } a.restore(); a.setTransform(1, 0, 0, 1, 0, 0);
    // una luce la attraversa mentre resta ferma
    const pz = seg(t, 4.42, 5.05); if (pz > 0 && pz < 1) { a.globalCompositeOperation = "source-atop"; const m = lerp(-520, 520, dolce(pz)) * k + W / 2, g = a.createLinearGradient(m - 120 * k, 0, m + 120 * k, 36 * k); g.addColorStop(0, "rgba(255,255,255,0)"); g.addColorStop(.5, "rgba(255,255,255,.75)"); g.addColorStop(1, "rgba(255,255,255,0)"); a.fillStyle = g; a.fillRect(0, 0, W, H); a.globalCompositeOperation = "source-over"; }
    x.globalAlpha = al; x.drawImage(sA, 0, 0); x.globalAlpha = 1;
  };

  // le due doppie linee: si aprono con un filo di curva, si richiudono dritte
  const doppia = (x, cx, cy, ang, len, sp, w, sf, g = 0) => { x.save(); x.translate(cx, cy); x.rotate(ang); const c = x.createLinearGradient(-len / 2, 0, len / 2, 0), q = `rgba(232,234,239,${1 - sf})`; c.addColorStop(0, q); c.addColorStop(.26, "#E8EAEF"); c.addColorStop(.74, "#E8EAEF"); c.addColorStop(1, q); x.fillStyle = c; for (const j of [-1, 1]) if (g > 0) { x.fillRect(-len / 2, j * sp / 2 - w / 2, len / 2 - g, w); x.fillRect(g, j * sp / 2 - w / 2, len / 2 - g, w); } else x.fillRect(-len / 2, j * sp / 2 - w / 2, len, w); x.restore(); };
    const linee = (x, t) => {
    if (t < 3.7 || t >= 5.62) return; const s = stringe(t);
    const al = seg(t, 3.88, 3.92); if (al <= 0) return;
    if (s > 0) { const y = lerp(Y, 4 * k, s); for (const j of [-1, 1]) { bagliore(x, W / 2, yC + j * y, LL * .5, 9 * k, 0, .42 * s * s); doppia(x, W / 2, yC + j * y, 0, LL, 8 * k * (1 - Math.min(1, s * 1.6)), 2.4 * k, 1); } return; }
    const g = x.createLinearGradient(W / 2 - LL / 2, 0, W / 2 + LL / 2, 0); for (const [o, v] of [[0, 0], [.26, 1], [.74, 1], [1, 0]]) g.addColorStop(o, `rgba(232,234,239,${v})`);
    for (const j of [-1, 1]) bagliore(x, W / 2, yC + j * lerp(2.625 * S1, Y, varco(.25, t)), LL * .5, 11 * k, 0, .45 * al * (1 - seg(t, 4.1, 4.8)));
    x.save(); x.globalAlpha = al; x.strokeStyle = g; x.lineWidth = lerp(2.75 * S1, 2.4 * k, seg(t, 3.9, 4.2)); x.lineJoin = "round"; for (const j of [-1, 1]) for (const m of [-1, 1]) { filetto(x, j, t, (v) => m * 4 * k * dolce(seg(t, 3.98 + .1 * v, 4.4 + .1 * v))); x.stroke(); } x.restore();
  };

  // la doppia linea con il piccolo G7 nel varco
  const marchio = (t) => { const d = morbida(seg(t, ...Z.scende)), s = morbida(seg(t, ...Z.posa)); return { x: lerp(W / 2, pag.x + CX * k, s), y: lerp(lerp(yC, yA, d), pag.y + CY * k, s), s }; };
  const lampo = (x, t) => { const al = dolce(seg(t, 5.4, 5.62)) * (1 - dolce(seg(t, 5.62, 6.25))); if (al <= 0) return; const m = marchio(t); bagliore(x, m.x, m.y, lerp(180, 360, seg(t, 5.4, 5.8)) * k, 30 * k, 0, .75 * al); };
  const barra = (x, t) => {
    if (t < 5.62) return; const m = marchio(t), pv = morbida(seg(t, 5.56, 5.9)); doppia(x, m.x, m.y, 0, LL, 8 * k, 2.4 * k, 1, 53.4 * k * pv);
  };
  const piccolo = (x, t) => {
    if (t < 5.58) return; const m = marchio(t), g = tratto(seg(t, 5.58, 6.04)), s = morbida(seg(t, 5.58, 5.92));
    const X = Math.floor(m.x - 60 * k), y0 = Math.floor(m.y - 70 * k), w = Math.ceil(120 * k), h = Math.ceil(130 * k); a.setTransform(1, 0, 0, 1, 0, 0); a.globalCompositeOperation = "source-over"; a.globalAlpha = 1; a.clearRect(X, y0, w, h);
    a.setTransform(.42 * k, 0, 0, .42 * k, m.x + (391.87 - CX) * k, m.y + (117.28 - CY) * k); a.fillStyle = a.strokeStyle = "#F0F1F5"; a.globalAlpha = s; a.beginPath(); for (const q of sette) { q.forEach(([u, v], i) => (i ? a.lineTo(u, v) : a.moveTo(u, v))); a.closePath(); } a.fill(); a.globalAlpha = 1; a.globalCompositeOperation = "destination-out"; a.lineWidth = 18.42; a.stroke(miniVia); a.globalCompositeOperation = "source-over"; a.lineWidth = 7.89; a.setLineDash([400, 400]); a.lineDashOffset = (1 - g) * 400; if (g > 0) a.stroke(mini); a.setLineDash([]); a.setTransform(1, 0, 0, 1, 0, 0);
    x.drawImage(sA, X, y0, w, h, X, y0, w, h); const lu = Math.sin(Math.PI * seg(t, 5.62, 6.3)); const ax = m.x + 11.5 * k, ay = m.y - 41 * k; bagliore(x, ax, ay, 34 * k * lu, 2.2 * k, 0, lu); bagliore(x, ax, ay, 2.2 * k, 24 * k * lu, 0, lu); bagliore(x, ax, ay, 9 * k, 9 * k, 0, .8 * lu);
  };

  // il lupo: contorno di luce dal mento alle orecchie, pieno di luce, poi ricamato filo dopo filo sulla stessa sagoma
  const cuce = (t) => seg(t, ...Z.cuce);
  const lupo = (x, t) => {
    if (t < 6.3) return; const s = diretto ? 1 : morbida(seg(t, ...Z.posa)), kk = Math.exp(lerp(Math.log(lupA.k), Math.log(lup.k), s)), bx = lerp(lupA.x + 242 * lupA.k, lup.x + 242 * lup.k, s) - 242 * kk, by = lerp(lupA.y + 287 * lupA.k, lup.y + 287 * lup.k, s) - 287 * kk;
    const posa = (im, al = 1) => { if (al <= .003) return; x.globalAlpha = Math.min(1, al); x.drawImage(im, bx - CORNICE * kk, by - CORNICE * kk, LW * kk, LH * kk); x.globalAlpha = 1; };
    const K = lupA.k, pulisci = () => { l.setTransform(1, 0, 0, 1, 0, 0); l.globalCompositeOperation = "source-over"; l.globalAlpha = 1; l.clearRect(0, 0, sL.width, sL.height); l.setTransform(K, 0, 0, K, CORNICE * K, CORNICE * K); }, dentro = (im) => { l.globalCompositeOperation = "source-in"; l.drawImage(im, -CORNICE, -CORNICE, LW, LH); l.globalCompositeOperation = "source-over"; };
    // velo che sale dal mento: p 0-1, sfumato su b unità
    const sale = (im, p, b, al) => { if (p <= 0 || al <= .003) return; if (p >= 1) return posa(im, al); pulisci(); const y = lerp(574 + b * .2, -b, p), g = l.createLinearGradient(0, y, 0, y + b); g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(1, "#000"); l.fillStyle = g; l.fillRect(-CORNICE, -CORNICE, LW, LH); dentro(im); posa(sL, al); };
    const o = tratto(seg(t, 6.36, 7.06)), c = cuce(t), pieno = dolce(seg(t, 6.98, 7.68)), spento = dolce(seg(t, 8.45, 8.8)), neon = 1 - dolce(seg(t, 7.28, 7.76)), alone = dolce(seg(t, 7.34, 7.78)) * (1 - dolce(seg(t, 8.05, 8.75)));
    const cy = by + 300 * kk; bagliore(x, bx + 242 * kk, cy, 520 * kk, 520 * kk, 0, .16 * dolce(seg(t, 6.6, 7.6)) * (1 - .55 * s));
    if (!diretto) {
    posa(IM.alone, alone);
    if (spento < 1) { sale(IM.segni, seg(t, 6.6, 7.2), 160, (1 - pieno * .9) * (1 - spento)); sale(IM.luce, pieno, 260, 1 - spento); }
    if (neon > 0) { if (o >= 1) { posa(IM.orlo, neon); posa(IM.orlo, neon * (1 - seg(t, 7.06, 7.4))); } else { pulisci(); l.lineJoin = "round"; l.lineCap = "round"; for (let j = 0; j < 5; j++) { l.strokeStyle = `rgba(0,0,0,${[.07, .12, .3, .75, 1][j]})`; const n = Math.min(L_TESTA, Math.max(1, o * L_TESTA - 56 + j * 16)); l.lineWidth = [66, 44, 26, 15, 9][j]; l.setLineDash([n, L_TESTA - n + .01]); l.lineDashOffset = -(MENTO * L_TESTA - n / 2); l.stroke(testa); } l.setLineDash([]); dentro(IM.orlo); const tutto = dolce(seg(t, 6.84, 7.06)); posa(sL, neon * (1 - tutto)); posa(IM.orlo, neon * tutto); posa(IM.orlo, neon * tutto); const n = D.punti.length / 2, sc = Math.min(1, 6 * o * (1 - o)); for (const v of [-1, 1]) { const i = Math.round(((MENTO + v * o / 2 + 1) % 1) * n) % n, px = bx + D.punti[2 * i] * kk, py = by + D.punti[2 * i + 1] * kk; bagliore(x, px, py, 46 * kk, 46 * kk, 0, .8 * sc); bagliore(x, px, py, 13 * kk, 13 * kk, 0, sc); } } }
    }
    if (c <= 0) return; if (c >= 1) return posa(IM.filo);
    pulisci(); const { n, v, n0, v0, v1, quante } = riga, dur = .26, punte = []; l.lineWidth = PASSO + 1.2; l.strokeStyle = "#000"; l.beginPath();
    for (let i = 0; i < quante; i++) { const q = dolce(clamp((c - (1 - dur) * i / quante) / dur)); if (q <= 0) break; const u = n0 + (i + .5) * PASSO, avanti = i % 2, A = avanti ? v0 : v1, B = lerp(A, avanti ? v1 : v0, q); l.moveTo(n[0] * u + v[0] * A, n[1] * u + v[1] * A); l.lineTo(n[0] * u + v[0] * B, n[1] * u + v[1] * B); if (q < 1) punte.push([n[0] * u + v[0] * B, n[1] * u + v[1] * B]); }
    l.stroke(); dentro(IM.filo); posa(sL); 
    // la luce segue gli aghi, ma solo dentro la sagoma
    pulisci(); l.globalCompositeOperation = "lighter"; for (const [px, py] of punte) l.drawImage(luce, px - 30, py - 30, 60, 60); l.globalCompositeOperation = "source-over"; l.globalCompositeOperation = "destination-in"; l.drawImage(IM.filo, -CORNICE, -CORNICE, LW, LH); l.globalCompositeOperation = "source-over"; x.save(); x.globalCompositeOperation = "lighter"; posa(sL, diretto ? .7 : .42); x.restore();
  };

  // la scritta sale dalla linea, al suo posto nella pagina
  const risale = (x, t) => {
    if (t < Z.risale) return; const m = marchio(t), X = m.x - CX * k, Yo = m.y - CY * k, sale = t < Z.risale + .8, c = sale ? a : x; if (sale) { a.setTransform(1, 0, 0, 1, 0, 0); a.globalCompositeOperation = "source-over"; a.globalAlpha = 1; a.clearRect(0, 0, W, H); }
    c.save(); c.setTransform(k, 0, 0, k, X, Yo); for (let i = 0; i < lettere.length; i++) { const u = Math.abs(i - 4.5) / 4.5, r = esce(seg(t, Z.risale + .14 * u, Z.risale + .6 + .14 * u)); if (r <= 0) continue; const dy = (1 - r) * 86; c.save(); c.translate(0, dy); c.fillStyle = inchiostro(c); lettera(c, i, 0, 0); c.restore(); }
    if (sale) { c.globalCompositeOperation = "destination-in"; const g = c.createLinearGradient(0, 108, 0, 144); g.addColorStop(0, "#000"); g.addColorStop(1, "rgba(0,0,0,0)"); c.fillStyle = g; c.fillRect(-900, -2500, 3000, 5000); } c.restore(); if (sale) { x.setTransform(1, 0, 0, 1, 0, 0); x.drawImage(sA, 0, 0); }
  };

  return function quadro(x, t, filmatoOra) {
    x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = "source-over"; x.globalAlpha = 1; if (fondo) sfondo(x, t); else x.clearRect(0, 0, W, H);
    filmato(x, t, filmatoOra); scritta(x, t); segno(x, t); linee(x, t); lupo(x, t); lampo(x, t); barra(x, t); risale(x, t); piccolo(x, t);
    if (fondo && t > 3.1) { x.globalAlpha = seg(t, 3.1, 3.3); x.fillStyle = x.createPattern(grana, "repeat"); x.fillRect(0, 0, W, H); x.globalAlpha = 1; }
  };
}
