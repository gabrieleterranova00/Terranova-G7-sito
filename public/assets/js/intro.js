// SEVENFROST · apertura
// Il G7 elegante si disegna e prende luce; il 7 scivola a destra e apre la scritta sportiva FROST7
// (la barra del 7 è il braccio alto della F); le lettere diventano quelle eleganti, SEVEN compare
// davanti a FROST, mentre il 7 scende lungo la sua diagonale e si distende nella doppia linea che passa
// dietro la scritta, a metà altezza delle lettere; tra SEVEN e FROST si disegna un piccolo G7.
// La scritta finale si posa esattamente sulla scritta della pagina, poi il velo si ritira.
// Una volta per sessione. Qualsiasi tocco, rotella o tasto porta subito alla fine.
(() => {
  "use strict";
  const intro = document.getElementById("intro");
  if (!intro) return;
  const root = document.documentElement;
  const fine = () => {
    root.classList.remove("intro-attiva");
    intro.remove();
  };
  let visto = false;
  try { visto = sessionStorage.getItem("tn-intro") === "1"; } catch { /* storage non disponibile */ }
  // chi arriva dal link di un capo (es. l'email «è arrivata») va dritto alla scheda, senza apertura
  if (visto || /^#capo-/.test(location.hash) || matchMedia("(prefers-reduced-motion: reduce)").matches) {
    root.classList.add("senza-intro");
    fine();
    return;
  }
  try { sessionStorage.setItem("tn-intro", "1"); } catch { /* niente */ }

  const $ = (id) => document.getElementById(id);
  const svg = $("intro-svg"), scena = $("intro-scena");
  const meta = JSON.parse($("intro-dati").textContent);
  const { K, SB, EB, EM, UL } = meta;
  const FE = meta.FE || 0; // posizione della F nella scritta elegante: le lettere prima (SEVEN) compaiono da sole
  const meta2 = document.querySelector(".hero__scritta");

  // ---------------------------------------------------------------- tempo e curve
  const clamp = (x) => (x < 0 ? 0 : x > 1 ? 1 : x);
  const seg = (t, a, b) => clamp((t - a) / (b - a));
  const lerp = (a, b, p) => a + (b - a) * p;
  // cubic-bezier come in CSS: curve morbide, mai a velocità costante
  const bezier = (x1, y1, x2, y2) => {
    const cx = 3 * x1, bx = 3 * (x2 - x1) - cx, ax = 1 - cx - bx;
    const cy = 3 * y1, by = 3 * (y2 - y1) - cy, ay = 1 - cy - by;
    const sx = (u) => ((ax * u + bx) * u + cx) * u;
    const sy = (u) => ((ay * u + by) * u + cy) * u;
    return (x) => {
      if (x <= 0) return 0;
      if (x >= 1) return 1;
      let u = x;
      for (let i = 0; i < 6; i++) {
        const d = (3 * ax * u + 2 * bx) * u + cx;
        if (Math.abs(d) < 1e-6) break;
        u -= (sx(u) - x) / d;
      }
      return sy(clamp(u));
    };
  };
  const morbida = bezier(0.45, 0, 0.2, 1);     // partenza dolce, arrivo lungo
  const scivola = bezier(0.7, 0, 0.16, 1);     // per il 7: accelera piano, si posa con calma
  const tratto = bezier(0.55, 0, 0.35, 1);     // per il disegno delle linee
  const esce = bezier(0.2, 0.7, 0.3, 1);       // per ciò che affiora

  // ---------------------------------------------------------------- geometria
  const CX0 = 56 + (127.25 - 56.25) * K, CX1 = meta.CX1 || 690, DX = 31.8, DY = 106;
  const L0 = 56 + (54 - 56.25) * K, L1 = 50; // la barra parte dall'asta: è il braccio alto della F
  const STEM = { cx: 56, yb: 114, h: 84 };
  // nella pagina SEVEN e FROST sono un po' distanziate per fare posto al G7: DW per parte
  const DW = meta.DW || 0, G7 = meta.G7 || { cx: 351.84, cy: 135.84, mezzo: 22.4 };
  const EF = EB.map((b, k) => ({ cx: EM[0] * (b.cx + (k < (meta.FE || 0) ? -DW : DW)) + EM[1], yb: EM[0] * b.yb + EM[2], h: EM[0] * b.h }));
  const sportEl = SB.map((_, i) => $("is" + i)), elegEl = EB.map((_, i) => $("ie" + i)), sagome = EB.map((_, i) => $("ik" + i));
  const mix = (a, b, p) => ({ cx: lerp(a.cx, b.cx, p), yb: lerp(a.yb, b.yb, p), h: lerp(a.h, b.h, p) });
  const place = (el, raw, box) => {
    const s = box.h / raw.h;
    el.setAttribute("transform", `matrix(${s.toFixed(4)} 0 0 ${s.toFixed(4)} ${(box.cx - s * raw.cx).toFixed(2)} ${(box.yb - s * raw.yb).toFixed(2)})`);
  };
  // dove le lettere eleganti nascono: sopra quelle sportive, con la stessa altezza delle maiuscole
  const SC = 63.7 / EB[FE].h;  // lettere eleganti alla stessa altezza delle maiuscole sportive
  const bbF = elegEl[FE].getBBox();
  const QUI = [{ cx: 50 + SC * (EB[FE].cx - bbF.x), yb: 114, h: EB[FE].h * SC }]
    .concat(SB.map((b, i) => ({ cx: b.cx, yb: 114 + (EB[FE + i + 1].yb - EB[FE].yb) * SC, h: EB[FE + i + 1].h * SC })));
  // SEVEN a sinistra dell'asta della F, con la spaziatura finale della parola, alla stessa altezza
  const hr = SC / EM[0], FL = EF[FE].cx - (EB[FE].cx - bbF.x) * EM[0];
  const MID = EF.slice(0, FE).map((e, k) => ({ cx: 50 - (FL - e.cx) * hr, yb: 114 + (EB[k].yb - EB[FE].yb) * SC, h: EB[k].h * SC }));
  // la G del G7, in coordinate della scena
  const GB = (() => { const b = $("ig").getBBox(); return { cx: b.x + b.width / 2, cy: b.y + b.height / 2, h: b.height, w: b.width }; })();
  const bbS = elegEl[0].getBBox(), bbT = elegEl[EB.length - 1].getBBox();
  const dash = (el, p) => { el.style.strokeDashoffset = (1 - p).toFixed(4); };
  // Il 7 che diventa la doppia linea, tutto d'un pezzo come un nastro flessibile (ruotando, l'angolo del 7
  // si smussa in una curva): la barra (il braccio alto della F) si accorcia verso l'angolo, mentre la diagonale si allunga e,
  // ruotando insieme a tutto il 7, con la punta comincia ad attraversare la scritta (dietro le lettere) fino a
  // distendersi in orizzontale all'altezza della linea; sparita la barra, la linea si allunga anche a destra.
  const A0 = Math.atan2(DY, -DX), DL = Math.hypot(DX, DY), AF = CX1 - DX * (UL[1] - 30) / DY;
  const gira = bezier(0.4, 0, 0.2, 1), accorcia = bezier(0.3, 0, 0.3, 1);
  const caduta = (t) => {
    const r = gira(seg(t, 2950, 3500));                       // il 7 ruota e l'angolo scende all'altezza della linea
    const A = [lerp(CX1, AF, r), lerp(30, UL[1], r)];         // l'angolo scende al centro della scritta
    const ang = lerp(A0, Math.PI, r), dir = [Math.cos(ang), Math.sin(ang)];
    // la punta non scende mai sotto: risale subito al centro delle lettere e da lì attraversa la scritta
    const su = gira(seg(t, 2880, 3250));
    const B = [lerp(CX1 - DX, UL[0], gira(seg(t, 2900, 3850))), lerp(30 + DY, UL[1], su)];
    const angP = lerp(A0, Math.PI, su), dirP = [Math.cos(angP), Math.sin(angP)];
    const Ld = Math.hypot(B[0] - A[0], B[1] - A[1]);
    const Lb = (CX1 - L1) * (1 - accorcia(seg(t, 2850, 3250)));      // la barra si accorcia verso l'angolo
    // la barra segue la rotazione solo in parte, e l'angolo si smussa in una curva che cresce mentre gira
    const ab = Math.PI + 0.5 * (ang - A0);
    const Rx = (UL[2] - AF) * gira(seg(t, 3250, 3950));          // poi la linea si allunga a destra
    const f = (p) => `${p[0].toFixed(2)} ${p[1].toFixed(2)}`;
    // la diagonale: una curva che parte nella direzione dell'angolo e arriva in quella della punta
    const asta = (P) => {
      const k = Math.hypot(B[0] - P[0], B[1] - P[1]) / 3;
      // la curva resta dentro la scritta: il primo controllo non va più giù della punta
      const k1 = dir[1] > 0.01 ? Math.min(k, Math.max(0, (Math.max(B[1], UL[1]) - P[1]) / dir[1])) : k;
      return `C${f([P[0] + dir[0] * k1, P[1] + dir[1] * k1])} ${f([B[0] - dirP[0] * k, B[1] - dirP[1] * k])} ${f(B)}`;
    };
    let pts, d;
    if (Lb > 0.5) {
      const T = [A[0] + Math.cos(ab) * Lb, A[1] + Math.sin(ab) * Lb];
      const rr = Math.min(Lb, Ld * 0.45, 70 * morbida(seg(t, 2900, 3350)));
      const P1 = [A[0] + Math.cos(ab) * rr, A[1] + Math.sin(ab) * rr], P2 = [A[0] + dir[0] * rr, A[1] + dir[1] * rr];
      pts = [T, A, B];
      d = rr > 0.3 ? `M${f(T)} L${f(P1)} Q${f(A)} ${f(P2)} ${asta(P2)}` : `M${f(T)} L${f(A)} ${asta(A)}`;
    } else {
      const R = [A[0] - dir[0] * Rx, A[1] - dir[1] * Rx];
      pts = [R, A, B];
      d = `M${f(R)} L${f(A)} ${asta(A)}`;
    }
    return { pts, d };
  };
  // Nuova chiusura: la linea sopra il 7 (che è già doppia) si allunga verso sinistra e attraversa tutta la scritta,
  // l'asta del 7 rientra nell'angolo e poi la linea si allunga anche a destra. Intanto la linea scende,
  // insieme, fino a metà delle lettere: sullo schermo sono le lettere a salire, nello stesso gesto.
  const sfuma = $("i-sfuma");
  const distende = (t) => {
    // la linea segue le lettere mentre si posano: le sue estremità restano alla stessa distanza dalla S e dalla T
    const gl = morbida(seg(t, 3050, 4150));
    const fF = mix(QUI[0], EF[FE], gl);
    const sN = mix(MID[0], EF[0], gl), tN = mix(QUI[4], EF[EF.length - 1], gl);
    const sx = (b) => b.cx - (bbS.width / 2) * b.h / EB[0].h, tx = (b) => b.cx + (bbT.width / 2) * b.h / EB[EB.length - 1].h;
    const fin = EF[0].h;
    const Lend = sx(sN) - (sx(EF[0]) - UL[0]) * sN.h / fin;
    const Rend = tx(tN) + (UL[2] - tx(EF[EF.length - 1])) * tN.h / fin;
    // altezza: all'inizio poco sopra le maiuscole (dov'è il braccio del 7), alla fine a metà delle lettere
    // un solo tempo: mentre la linea si allunga, le lettere salgono fino a lei
    const insieme = gira(seg(t, 2850, 3600));
    const k0 = (114 - 30) / QUI[0].h, k1 = (EF[FE].yb - UL[1]) / EF[FE].h;
    const y = fF.yb - fF.h * lerp(k0, k1, insieme);
    const Lx = lerp(L1, Lend, insieme);
    const ret = accorcia(seg(t, 2850, 3300));
    const Ax = lerp(CX1, Rend, gira(seg(t, 2950, 3650)));
    const Ls = DL * (1 - ret);
    const B = [Ax - DX / DL * Ls, y + DY / DL * Ls];
    const f = (v) => v.toFixed(2);
    const d = Ls > 0.5 ? `M${f(Lx)} ${f(y)} H${f(Ax)} L${f(B[0])} ${f(B[1])}` : `M${f(Lx)} ${f(y)} H${f(Ax)}`;
    sfuma.setAttribute("x1", f(Lend)); sfuma.setAttribute("x2", f(Math.max(Rend, Ax)));
    return { pts: [[Lx, y], [Ax, y], B], d };
  };
  const seven = (cx, L) => `M${L.toFixed(2)} 30 H${cx.toFixed(2)} L${(cx - DX).toFixed(2)} ${30 + DY}`;

  // ---------------------------------------------------------------- inquadrature
  // Ogni inquadratura è: scala e punto della scena al centro dello schermo.
  let VW = 0, VH = 0;
  const lupoPag = document.querySelector(".hero__lupo"), lupoG = $("i-lupo"), testa = lupoG.querySelector(".i-lupo-testa");
  const dett = [...lupoG.querySelectorAll(".i-lupo-det")];
  let lupoBox = null;
  let PAG = null; // posizione della scritta della pagina (la pagina sotto può ancora assestarsi mentre carica)
  const misura = () => {
    VW = innerWidth; VH = innerHeight;
    PAG = meta2.getBoundingClientRect();
    lupoBox = lupoPag ? lupoPag.getBoundingClientRect() : null;
    svg.setAttribute("viewBox", `0 0 ${VW} ${VH}`);
  };
  const camG7 = () => {
    const s = Math.min(Math.min(VH * 0.4, 300) / 118, (VW * (VW < VH ? 0.46 : 0.62)) / 92);
    return { s, cx: 82, cy: 81 };
  };
  // stessa grandezza delle lettere di prima (al massimo 860 px per 672 unità), centrata sulla scritta
  // la scritta della pagina: è lì che la scritta elegante si posa
  const camPagina = () => {
    const r = PAG;
    const k = r.width / 858;
    const s = k / EM[0];
    const ox = r.left + (4 - EM[1] / EM[0]) * k;
    const oy = r.top - (26 + EM[2] / EM[0]) * k;
    return { s, cx: (VW / 2 - ox) / s, cy: (VH / 2 - oy) / s };
  };
  // curva unica che passa per la scritta sportiva a metà strada: nessuna sosta, nessuno scatto
  // La telecamera segue il centro di ciò che si vede (il G7, poi la G e il 7 che si aprono, poi la parola):
  // sullo schermo la scritta resta ferma al centro e si apre in modo simmetrico, senza andare e tornare.
  // Lo zoom va dal G7 alla pagina e si allarga dolcemente solo quanto serve per farci stare tutto;
  // in verticale la scritta sale piano al suo posto nella pagina. Alla fine coincide con la pagina.
  const camera = (t, Lc, Rc) => {
    const G = camG7(), P = camPagina();
    const u = morbida(seg(t, 1550, ATTERRA));
    const sPath = Math.exp(lerp(Math.log(G.s), Math.log(P.s), u));
    const sFit = (VW * 0.86) / (Rc - Lc);
    const s = Math.pow(Math.pow(sPath, -8) + Math.pow(sFit, -8), -1 / 8);   // minimo morbido, senza spigoli
    const yS = lerp(VH / 2, VH / 2 + (82 - P.cy) * P.s, u);
    // all'inizio il G7 sta esattamente dove stava nell'apertura originale, poi si passa al centro della scritta
    const c = { s, cx: (Lc + Rc) / 2 + (G.cx - C0) * (1 - morbida(seg(t, 1700, 3000))), cy: 82 - (yS - VH / 2) / s };
    const w = morbida(seg(t, 3600, ATTERRA));
    return { s: Math.exp(lerp(Math.log(c.s), Math.log(P.s), w)), cx: lerp(c.cx, P.cx, w), cy: lerp(c.cy, P.cy, w) };
  };
  // centro di ciò che si vede quando il G7 è fermo (G a sinistra, 7 a destra)
  const C0 = (GB.cx - GB.w / 2 - 4 + CX0 + 8) / 2;
  const smax = (a, b) => (a + b + Math.sqrt((a - b) * (a - b) + 400)) / 2;
  const applicaCam = (c) => {
    const ox = VW / 2 - c.cx * c.s, oy = VH / 2 - c.cy * c.s;
    scena.setAttribute("transform", `matrix(${c.s.toFixed(5)} 0 0 ${c.s.toFixed(5)} ${ox.toFixed(2)} ${oy.toFixed(2)})`);
  };

  // ---------------------------------------------------------------- un fotogramma
  const ATTERRA = 4150;
  const SOSTA = 700;              // il G7 formato resta un momento fermo, con la sua luce, prima della scritta
  const POSA = ATTERRA + SOSTA;   // la scritta è sulla pagina (stessi tempi della vecchia apertura)
  // la doppia linea si apre e al centro si disegna un piccolo G7; intanto sopra la scritta il lupo si forma a linee,
  // senza colore (prima la testa, poi i dettagli); poi il velo si ritira e il lupo della pagina si colora
  const LUPO = POSA - 150;
  const FINE = LUPO + 1150;
  function frame(tr) {
    const t = tr < 1500 ? tr : Math.max(1500, tr - SOSTA);
    // 1 · il G7 si disegna, come un solo gesto
    dash($("ig-out"), tratto(seg(t, 0, 1150)));
    dash($("ig-in"), tratto(seg(t, 150, 1250)));
    dash($("ig-bar"), tratto(seg(t, 850, 1300)));
    const p7 = tratto(seg(t, 300, 1150)), pIn = tratto(seg(t, 850, 1350));
    $("ig-over").style.opacity = (seg(t, 950, 1300) * (1 - seg(t, 1700, 1950))).toFixed(3);

    // luce di ghiaccio sull’angolo del 7
    const sw = morbida(seg(t, 1100, 1500));
    const ps = scivola(seg(t, 1700, 3000));
    const pw = morbida(seg(t, 1700, 2600));
    const cx = lerp(CX0, CX1, ps), L = lerp(L0, L1, morbida(seg(t, 1700, 2500)));
    const W = lerp(8 * K, 16, pw), w = lerp(1.1 * K, 5, pw);
    const d = seven(cx, L);
    $("i-sweep").setAttribute("d", d);
    $("i-sweep").style.strokeWidth = W * 0.9;
    $("i-sweep").style.strokeDashoffset = (0.1 - sw * 0.38).toFixed(4);
    $("i-sweep").style.opacity = (seg(t, 1100, 1200) * (1 - seg(t, 1400, 1550))).toFixed(3);
    // luccichio: un nucleo bianco e raggi sottili che sfumano, si accende, pulsa una volta e si spegne
    const gt = tr; // il luccichio vive nella sosta del G7
    const pl = esce(seg(gt, 1300, 1600)), spegni = 1 - morbida(seg(gt, 1950, 2350));
    const lampo = Math.sin(Math.PI * seg(gt, 1450, 1950));
    const g = $("i-glow");
    g.setAttribute("cx", (cx - 1).toFixed(2));
    g.setAttribute("r", (lerp(1.5, 4.5, pl) * (1 + 0.2 * lampo)).toFixed(2));
    g.style.opacity = (0.75 * pl * spegni).toFixed(3);
    const r = 10 * pl * (1 + 0.28 * lampo) * lerp(0.7, 1, spegni);
    $("i-stella").setAttribute("transform", `translate(${(cx - 1).toFixed(2)} 29) rotate(${lerp(-8, 10, seg(gt, 1300, 2350)).toFixed(1)}) scale(${Math.max(r, 0.01).toFixed(2)})`);
    $("i-stella").style.opacity = (pl * spegni).toFixed(3);

    // 2 · inquadratura: un solo movimento continuo dal G7 fino alla scritta della pagina
    // la linea che corre oltre la scritta non allarga l'inquadratura: conta solo fin dove arriva la T
    const r7 = (t < 2850 ? cx : Math.min(Math.max(...distende(t).pts.map((p) => p[0])), EF[EF.length - 1].cx + 30)) + 8;

    // 3 · il 7 scivola e scopre la scritta sportiva; la G si ritira
    ["i7", "i7in", "i7k"].forEach((id) => $(id).setAttribute("d", d));
    $("i7").style.strokeWidth = W; $("i7in").style.strokeWidth = w; $("i7k").style.strokeWidth = W + 3.5;
    $("i7k").style.opacity = 1 - seg(t, 1700, 2300);
    // la G scivola a sinistra, simmetrica al 7, e si ridisegna nella S: le sue linee si ritirano mentre la S si traccia
    const pS = scivola(seg(t, 1700, 3000));
    const sc = lerp(1, MID[0].h / GB.h, pS);
    const gX = lerp(GB.cx, MID[0].cx, pS), gY = lerp(GB.cy, MID[0].yb - MID[0].h / 2, pS);
    $("ig").setAttribute("transform", `translate(${gX.toFixed(2)} ${gY.toFixed(2)}) scale(${sc.toFixed(4)}) translate(${(-GB.cx).toFixed(2)} ${(-GB.cy).toFixed(2)})`);
    // la G si ritira con lo stesso passo con cui la S si traccia: un solo segno che cambia forma
    if (t > 1700) {
      $("ig-out").style.strokeDashoffset = (-tratto(seg(t, 2050, 2600))).toFixed(4);
      $("ig-in").style.strokeDashoffset = (-tratto(seg(t, 2000, 2500))).toFixed(4);
      $("ig-bar").style.strokeDashoffset = (-morbida(seg(t, 1750, 2150))).toFixed(4);
    }
    $("ig").style.opacity = t < 2620 ? 1 : 0; // ormai è tutta S
    const sBox = { cx: gX, yb: gY + GB.h * sc / 2, h: GB.h * sc };
    const edge = cx - 26, ce = t < 2900 ? cx - 9 : 4000;
    $("i-clip").setAttribute("points", `-50,-50 ${(ce + 24).toFixed(1)},-50 ${(ce - 51).toFixed(1)},200 -50,200`);
    const pt = morbida(seg(t, 1700, 2550));
    $("i-stem").setAttribute("d", "M56 30 V" + lerp(37.4, 114, pt).toFixed(2));
    $("i-stem").style.strokeWidth = lerp(4.5 * K, 12, pt);
    dash($("i-stem"), tratto(seg(t, 1000, 1250)));
    // il braccio centrale della F esce dall'asta appena l'asta lo raggiunge
    dash($("i-braccio"), tratto(seg(t, 1950, 2450)));

    // 4 · SEVEN compare mentre la G passa (come il 7 scopre FROST). Poi un'onda: FROST diventa elegante
    // restando al suo posto, e tutta la parola si unisce e si posa: SEVEN e FROST con un solo movimento.
    const T0 = 2750;
    const c = (j) => morbida(seg(t, T0 + j * 65, T0 + j * 65 + 600));
    const gl = morbida(seg(t, 3050, 4150));
    // la S: prima il tratto, poi si riempie
    const sNow = mix(sBox, EF[0], gl);
    const ls = $("i-s-linea");
    place(ls, EB[0], sNow);
    dash(ls, tratto(seg(t, 2000, 2600)));
    ls.style.opacity = (seg(t, 2000, 2040) * (1 - seg(t, 2650, 2850))).toFixed(3);
    place(elegEl[0], EB[0], sNow);
    elegEl[0].style.opacity = morbida(seg(t, 2450, 2720)).toFixed(3);
    for (let k = 1; k < FE; k++) {
      const m = MID[k], r = esce(clamp((m.cx - 38 - gX) / 80));
      place(elegEl[k], EB[k], mix({ cx: m.cx, yb: m.yb + (1 - r) * 6, h: m.h }, EF[k], gl));
      elegEl[k].style.opacity = r.toFixed(3);
    }
    // bordo sinistro: la G che diventa S; bordo destro: il 7, poi la T
    const Lc = sNow.cx - lerp(GB.w / 2 * sc, (bbS.width / 2) * sNow.h / EB[0].h, pS) - 4;
    const fF = mix(QUI[0], EF[FE], gl);
    const c0 = c(0);
    $("i-stem").style.opacity = $("i-braccio").style.opacity = (1 - seg(c0, 0, 0.6)).toFixed(3);
    place(elegEl[FE], EB[FE], fF);
    elegEl[FE].style.opacity = seg(c0, 0.25, 1).toFixed(3);
    SB.forEach((b, i) => {
      const r = esce(clamp((edge - b.x1) / (b.w + 60)));
      const ci = c(i + 1);
      place(sportEl[i], b, { cx: b.cx, yb: b.yb + (1 - r) * 6, h: b.h });
      sportEl[i].style.opacity = (t < T0 ? r : 1 - seg(ci, 0, 0.6)).toFixed(3);
      place(elegEl[FE + i + 1], EB[FE + i + 1], mix(QUI[i + 1], EF[FE + i + 1], gl));
      elegEl[FE + i + 1].style.opacity = seg(ci, 0.25, 1).toFixed(3);
    });
    // una luce di ghiaccio dove SEVEN e FROST si uniscono
    const nN = mix(MID[FE - 1], EF[FE - 1], gl), br = $("i-brina"), lb = Math.sin(Math.PI * gl);
    br.setAttribute("cx", ((nN.cx + fF.cx) / 2).toFixed(2));
    br.setAttribute("cy", (fF.yb - fF.h * 0.5).toFixed(2));
    br.setAttribute("rx", (2.6 * fF.h).toFixed(2)); br.setAttribute("ry", (1.1 * fF.h).toFixed(2));
    br.style.opacity = lb.toFixed(3);
    const tN = mix(QUI[4], EF[EF.length - 1], gl);
    const rT = tN.cx + (bbT.width / 2) * tN.h / EB[EB.length - 1].h + 4;
    const Rc = smax(r7, lerp(r7 - 200, rT, morbida(seg(t, 2700, 2900)))); // la T conta solo quando c'è
    applicaCam(camera(t, Lc, Rc));

    // la barra rientra nel 7, il 7 scende e si distende nella doppia linea
    if (t < 2850) { dash($("i7"), p7); dash($("i7k"), p7); dash($("i7in"), pIn); }
    else {
      $("i7").style.strokeDashoffset = 0; $("i7in").style.strokeDashoffset = 0;
      const pu = morbida(seg(t, 3150, 4050));
      const dd = distende(t).d;
      $("i7").setAttribute("d", dd); $("i7in").setAttribute("d", dd);
      // la linea interna non è più dipinta di nero: diventa un vuoto, così sotto si vede l'alone
      const vi = $("i-varco-in");
      vi.setAttribute("d", dd); vi.style.strokeWidth = lerp(5, UL[4], pu); vi.style.strokeMiterlimit = 10;
      $("i7").style.strokeWidth = lerp(16, UL[3], pu); $("i7in").style.strokeWidth = lerp(5, UL[4], pu);
      const ml = 10;
      $("i7").style.strokeMiterlimit = ml; $("i7in").style.strokeMiterlimit = ml;
    }

    // 5 · aura: un alone di ghiaccio si apre dietro la scritta (la luce che la attraversa arriva subito dopo, dalla pagina)
    const al = morbida(seg(tr, POSA - 900, POSA + 500)) * (1 - 0.35 * morbida(seg(tr, POSA + 800, FINE)));
    $("i-aura").style.opacity = al.toFixed(3);
    // la doppia linea si apre al centro e lì si disegna un piccolo G7, con lo stesso gesto dell'inizio
    const pv = morbida(seg(tr, POSA - 500, POSA));
    const vr = $("i-varco-r");
    vr.setAttribute("x", (G7.cx - G7.mezzo * pv).toFixed(2)); vr.setAttribute("width", (2 * G7.mezzo * pv).toFixed(2));
    // le lettere coprono la linea: le loro sagome (un po' più larghe) la nascondono, mentre si muovono
    sagome.forEach((k, i) => { if (!k) return; k.setAttribute("transform", elegEl[i].getAttribute("transform") || ""); k.style.opacity = elegEl[i].style.opacity; });
    if (t >= 2850) { $("i7").setAttribute("mask", "url(#i-varco)"); $("i7in").style.opacity = 0; }
    else { $("i7").removeAttribute("mask"); $("i7in").style.opacity = 1; }
    $("i-mini").style.opacity = tr > POSA - 350 ? 1 : 0;
    dash($("i-miniG"), tratto(seg(tr, POSA - 350, POSA + 350)));
    $("i-mini7").style.opacity = morbida(seg(tr, POSA - 100, POSA + 350)).toFixed(3);
    // e sull'angolo del piccolo 7 si accende il luccichio, come sul G7 all'inizio
    const s2 = seg(tr, POSA + 200, FINE), on = esce(seg(s2, 0, 0.35)), off = 1 - morbida(seg(s2, 0.5, 1));
    const st = $("i-stella2");
    st.setAttribute("transform", `translate(${(G7.cx + 5.6).toFixed(2)} ${(G7.cy - 16.26).toFixed(2)}) rotate(${lerp(-8, 8, s2).toFixed(1)}) scale(${(9 * on * (1 + 0.25 * Math.sin(Math.PI * s2))).toFixed(2)})`);
    st.style.opacity = (0.9 * on * off).toFixed(3);

    // 6 · il lupo, sopra la scritta e nel punto esatto del lupo della pagina: si forma a linee, senza colore,
    // con una dissolvenza graduale; prima la testa, poi i dettagli uno dopo l'altro, dall'alto in basso
    if (lupoBox) {
      const k = lupoBox.width / 484;
      lupoG.setAttribute("transform", `matrix(${k.toFixed(5)} 0 0 ${k.toFixed(5)} ${lupoBox.left.toFixed(2)} ${lupoBox.top.toFixed(2)})`);
    }
    lupoG.setAttribute("opacity", tr > LUPO ? 1 : 0);
    testa.setAttribute("opacity", morbida(seg(tr, LUPO, LUPO + 600)).toFixed(3));
    dett.forEach((d, i) => d.setAttribute("opacity", morbida(seg(tr, LUPO + 150 + i * 35, LUPO + 650 + i * 35)).toFixed(3)));
  }

  // ---------------------------------------------------------------- riproduzione
  let start = null, raf = 0, chiusa = false;
  const chiudi = () => {
    if (chiusa) return;
    chiusa = true;
    cancelAnimationFrame(raf);
    misura();
    frame(FINE);
    intro.classList.add("intro--via");
    root.classList.remove("intro-attiva");
    setTimeout(fine, 700);
    ["wheel", "touchstart", "keydown", "pointerdown"].forEach((e) => removeEventListener(e, salta, true));
  };
  const salta = () => chiudi();
  const loop = (now) => {
    if (start === null) start = now;
    const t = now - start;
    lupoBox = lupoPag ? lupoPag.getBoundingClientRect() : null;
    PAG = meta2.getBoundingClientRect(); // letta a inizio fotogramma, prima di ogni modifica: non costringe a ricalcolare
    frame(Math.min(t, FINE));
    if (t < FINE) raf = requestAnimationFrame(loop);
    else chiudi();
  };

  root.classList.add("intro-attiva", "lupo-intro");
  misura();
  addEventListener("resize", misura);
  ["wheel", "touchstart", "keydown", "pointerdown"].forEach((e) => addEventListener(e, salta, { capture: true, passive: true }));
  // aspetta i caratteri della pagina, così la scritta si posa sul punto giusto
  const via = () => { misura(); frame(0); raf = requestAnimationFrame(loop); };
  (document.fonts && document.fonts.ready ? Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 400))]) : Promise.resolve()).then(via);
})();
