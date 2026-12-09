// SEVENFROST · apertura
// Il G7 elegante si disegna e prende luce; il 7 scivola a destra e apre la scritta sportiva FROST7
// (la barra del 7 è il braccio alto della F); le lettere diventano quelle eleganti, SEVEN compare
// davanti a FROST, mentre il 7 scende e si distende nella doppia linea.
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
  if (visto || matchMedia("(prefers-reduced-motion: reduce)").matches) {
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
  const EF = EB.map((b) => ({ cx: EM[0] * b.cx + EM[1], yb: EM[0] * b.yb + EM[2], h: EM[0] * b.h }));
  const sportEl = SB.map((_, i) => $("is" + i)), elegEl = EB.map((_, i) => $("ie" + i));
  const mix = (a, b, p) => ({ cx: lerp(a.cx, b.cx, p), yb: lerp(a.yb, b.yb, p), h: lerp(a.h, b.h, p) });
  const place = (el, raw, box) => {
    const s = box.h / raw.h;
    el.setAttribute("transform", `matrix(${s.toFixed(4)} 0 0 ${s.toFixed(4)} ${(box.cx - s * raw.cx).toFixed(2)} ${(box.yb - s * raw.yb).toFixed(2)})`);
  };
  // dove le lettere eleganti nascono: sopra quelle sportive, con la stessa altezza delle maiuscole
  const SC = 63.7 / EB[FE].h;
  const QUI = [(() => {
    const bb = elegEl[FE].getBBox(), h = 84 * EB[FE].h / EB[FE].h, s = h / EB[FE].h;
    return { cx: 50 + s * (EB[FE].cx - bb.x), yb: 114, h };
  })()].concat(SB.map((b, i) => ({ cx: b.cx, yb: 114 + (EB[FE + i + 1].yb - EB[FE].yb) * SC, h: EB[FE + i + 1].h * SC })));
  const dash = (el, p) => { el.style.strokeDashoffset = (1 - p).toFixed(4); };
  const seven = (cx, L) => `M${L.toFixed(2)} 30 H${cx.toFixed(2)} L${(cx - DX).toFixed(2)} ${30 + DY}`;

  // ---------------------------------------------------------------- inquadrature
  // Ogni inquadratura è: scala e punto della scena al centro dello schermo.
  let VW = 0, VH = 0;
  let PAG = null; // posizione della scritta della pagina: letta solo quando cambia lo schermo, mai durante i fotogrammi
  const misura = () => {
    VW = innerWidth; VH = innerHeight;
    PAG = meta2.getBoundingClientRect();
    svg.setAttribute("viewBox", `0 0 ${VW} ${VH}`);
  };
  const camG7 = () => {
    const s = Math.min(Math.min(VH * 0.4, 300) / 118, (VW * (VW < VH ? 0.46 : 0.62)) / 92);
    return { s, cx: 82, cy: 81 };
  };
  // stessa grandezza delle lettere di prima (al massimo 860 px per 672 unità), centrata sulla scritta
  const camSport = () => {
    const larga = CX1 - L1 + 16;
    const s = Math.min((VW * 0.84) / larga, 860 / 672, (VH * 0.42) / 116);
    return { s, cx: (L1 + CX1) / 2, cy: 82 };
  };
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
  const camPercorso = (u) => {
    const A = camG7(), B = camSport(), C = camPagina();
    const v = (c) => [Math.log(c.s), c.cx, c.cy];
    const a = v(A), b = v(B), c = v(C);
    const m = a.map((_, i) => 2 * b[i] - (a[i] + c[i]) / 2);
    // lo zoom non deve mai scendere sotto quello finale per poi risalire (sui telefoni accadeva)
    m[0] = Math.min(Math.max(m[0], Math.min(a[0], c[0])), Math.max(a[0], c[0]));
    const r = a.map((_, i) => (1 - u) * (1 - u) * a[i] + 2 * (1 - u) * u * m[i] + u * u * c[i]);
    return { s: Math.exp(r[0]), cx: r[1], cy: r[2] };
  };
  const applicaCam = (c) => {
    const ox = VW / 2 - c.cx * c.s, oy = VH / 2 - c.cy * c.s;
    scena.setAttribute("transform", `matrix(${c.s.toFixed(5)} 0 0 ${c.s.toFixed(5)} ${ox.toFixed(2)} ${oy.toFixed(2)})`);
  };

  // ---------------------------------------------------------------- un fotogramma
  const ATTERRA = 4150;
  // Il tempo della coreografia (t) scorre a velocità diverse rispetto al tempo reale (tr): rallenta e si ferma
  // dove serve respiro. Punti chiave [reale, coreografia], uniti da una curva monotona senza scatti:
  // il G7 si disegna con calma, resta fermo con la sua luce, il 7 apre FROST7 che si lascia leggere,
  // poi la scritta si trasforma e si posa; dopo, l'aura.
  const TEMPI = [[0, 0], [1700, 1350], [1900, 1500], [2600, 1540], [4200, 2700], [5000, 2770], [7400, ATTERRA]];
  const POSA = 7400;              // la scritta è sulla pagina
  const FINE = 8600;              // fine dell'aura: il velo si ritira
  const pend = (() => {           // pendenze di Fritsch–Carlson: niente oscillazioni, le soste restano ferme
    const n = TEMPI.length, d = [], m = [];
    for (let i = 0; i < n - 1; i++) d.push((TEMPI[i + 1][1] - TEMPI[i][1]) / (TEMPI[i + 1][0] - TEMPI[i][0]));
    m[0] = d[0]; m[n - 1] = d[n - 2]; // ogni movimento ha già il suo arrivo morbido
    for (let i = 1; i < n - 1; i++) m[i] = d[i - 1] * d[i] <= 0 ? 0 : (3 * d[i - 1] * d[i]) / (2 * d[i] + d[i - 1]) * 1.0;
    for (let i = 1; i < n - 1; i++) if (d[i - 1] > 0 && d[i] > 0) m[i] = (2 * d[i - 1] * d[i]) / (d[i - 1] + d[i]);
    return m;
  })();
  const coreo = (tr) => {
    if (tr <= 0) return 0;
    const n = TEMPI.length;
    if (tr >= TEMPI[n - 1][0]) return TEMPI[n - 1][1];
    let i = 0;
    while (tr > TEMPI[i + 1][0]) i++;
    const [x0, y0] = TEMPI[i], [x1, y1] = TEMPI[i + 1], h = x1 - x0, u = (tr - x0) / h;
    const h00 = (1 + 2 * u) * (1 - u) * (1 - u), h10 = u * (1 - u) * (1 - u), h01 = u * u * (3 - 2 * u), h11 = u * u * (u - 1);
    return h00 * y0 + h10 * h * pend[i] + h01 * y1 + h11 * h * pend[i + 1];
  };
  // tiene dentro lo schermo tutto ciò che è visibile, da sinistra (Lx) a destra (Rx), con un margine
  const contieni = (c, Lx, Rx) => {
    const m = Math.min(24, VW * 0.05), avail = VW - 2 * m;
    let { s, cx, cy } = c;
    if ((Rx - Lx) * s > avail) s = avail / (Rx - Lx);
    if (VW / 2 + (Lx - cx) * s < m) cx = Lx - (m - VW / 2) / s;
    if (VW / 2 + (Rx - cx) * s > VW - m) cx = Rx - (VW / 2 - m) / s;
    return { s, cx, cy };
  };
  function frame(tr) {
    const t = coreo(tr);
    // 1 · il G7 si disegna, come un solo gesto
    dash($("ig-out"), tratto(seg(t, 0, 1150)));
    dash($("ig-in"), tratto(seg(t, 150, 1250)));
    dash($("ig-bar"), tratto(seg(t, 850, 1300)));
    const p7 = tratto(seg(t, 300, 1150)), pIn = tratto(seg(t, 850, 1350));
    $("ig-over").style.opacity = (seg(t, 950, 1300) * (1 - seg(t, 1700, 1950))).toFixed(3);

    // luce di ghiaccio sull’angolo del 7
    const sw = morbida(seg(t, 1100, 1500));
    const pg = morbida(seg(t, 1700, VW < VH ? 2150 : 2450)); // sui telefoni la G si ritira prima, così resta nello schermo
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
    const gt = 1300 + (tr - 1700) / 1.1; // il luccichio vive nella sosta del G7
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
    const pxCam = t < 2750 ? 0 : scivola(seg(t, 3350, 4100));
    let Lx = Math.min(40, L) - 4;
    const Rx = (t < 2750 ? cx : lerp(CX1, UL[2], pxCam)) + 8;

    // 3 · il 7 scivola e scopre la scritta sportiva; la G si ritira
    ["i7", "i7in", "i7k"].forEach((id) => $(id).setAttribute("d", d));
    $("i7").style.strokeWidth = W; $("i7in").style.strokeWidth = w; $("i7k").style.strokeWidth = W + 3.5;
    $("i7k").style.opacity = 1 - seg(t, 1700, 2300);
    $("ig").style.opacity = (1 - pg).toFixed(3);
    $("ig").setAttribute("transform", `translate(${(-9 * pg).toFixed(2)} 0)`);
    const edge = cx - 26, ce = t < 2900 ? cx - 9 : 4000;
    $("i-clip").setAttribute("points", `-50,-50 ${(ce + 24).toFixed(1)},-50 ${(ce - 51).toFixed(1)},200 -50,200`);
    const pt = morbida(seg(t, 1700, 2550));
    $("i-stem").setAttribute("d", "M56 30 V" + lerp(37.4, 114, pt).toFixed(2));
    $("i-stem").style.strokeWidth = lerp(4.5 * K, 12, pt);
    dash($("i-stem"), tratto(seg(t, 1000, 1250)));
    // il braccio centrale della F esce dall'asta appena l'asta lo raggiunge
    dash($("i-braccio"), tratto(seg(t, 1950, 2450)));

    // 4 · Prima un'onda: ogni lettera sportiva diventa quella elegante restando al suo posto (dalla F verso destra),
    // mentre la barra rientra nel 7. Poi FROST scivola come una parola sola, e SEVEN arriva da sinistra,
    // una lettera dopo l'altra, e si aggancia a FROST: la spaziatura è sempre quella della parola intera.
    const T0 = 2720;
    const c = (j) => morbida(seg(t, T0 + j * 70, T0 + j * 70 + 700));
    const gl = morbida(seg(t, 3150, 4150));
    const bx = (j) => mix(QUI[j], EF[FE + j], gl);
    const fF = bx(0), fR = bx(1), fT = bx(4);
    const c0 = c(0);
    $("i-stem").style.opacity = $("i-braccio").style.opacity = (1 - seg(c0, 0, 0.6)).toFixed(3);
    place(elegEl[FE], EB[FE], fF);
    elegEl[FE].style.opacity = seg(c0, 0.25, 1).toFixed(3);
    SB.forEach((b, i) => {
      const r = esce(clamp((edge - b.x1) / (b.w + 60)));
      const ci = c(i + 1);
      place(sportEl[i], b, { cx: b.cx, yb: b.yb + (1 - r) * 6, h: b.h });
      sportEl[i].style.opacity = (t < T0 ? r : 1 - seg(ci, 0, 0.6)).toFixed(3);
      place(elegEl[FE + i + 1], EB[FE + i + 1], bx(i + 1));
      elegEl[FE + i + 1].style.opacity = seg(ci, 0.25, 1).toFixed(3);
    });
    // la parola intera in questo istante: da dove sono la F e la T si ricava dove starebbe ogni lettera di SEVEN
    const B = (fT.cx - fF.cx) / (EF[EF.length - 1].cx - EF[FE].cx), A = fF.cx - B * EF[FE].cx, hr = fR.h / EF[FE + 1].h;
    const v = seg(t, 3300, 4150);
    for (let k = FE - 1; k >= 0; k--) {
      const s0 = ((FE - 1 - k) / (FE - 1)) * 0.5;      // N per prima, S per ultima
      const a = morbida(seg(v, s0, s0 + 0.5));
      const x = A + B * (EF[k].cx - (1 - a) * 34);   // arriva da sinistra e si posa accanto alla lettera dopo
      place(elegEl[k], EB[k], { cx: x, yb: fR.yb + (EF[k].yb - EF[FE + 1].yb) * hr + (1 - a) * 2, h: EF[k].h * hr });
      elegEl[k].style.opacity = esce(seg(a, 0, 0.85)).toFixed(3);
      if (a > 0) Lx = Math.min(Lx, x - EF[k].h * hr * 0.5);
    }
    // una luce di ghiaccio accompagna l'unione, lungo SEVEN, da destra verso sinistra
    const br = $("i-brina"), lb = Math.sin(Math.PI * v);
    br.setAttribute("cx", (A + B * lerp(EF[FE].cx - 40, EF[0].cx + 40, morbida(v))).toFixed(2));
    br.setAttribute("cy", (fR.yb - fR.h * 0.45).toFixed(2));
    br.setAttribute("rx", (150 * B).toFixed(2)); br.setAttribute("ry", (60 * hr).toFixed(2));
    br.style.opacity = lb.toFixed(3);
    applicaCam(contieni(camPercorso(morbida(seg(t, 1550, ATTERRA))), Lx, Rx));

    // la barra rientra nel 7, il 7 scende e si distende nella doppia linea
    if (t < 2750) { dash($("i7"), p7); dash($("i7k"), p7); dash($("i7in"), pIn); }
    else {
      $("i7").style.strokeDashoffset = 0; $("i7in").style.strokeDashoffset = 0;
      const pr = morbida(seg(t, 2750, 3400));
      const pu = morbida(seg(t, 3250, 4100));
      const py = morbida(seg(t, 3250, 3750));
      const px = scivola(seg(t, 3350, 4100));
      const Lr = lerp(L1, CX1, pr);
      const P1 = [lerp(CX1, UL[2], px), lerp(30, UL[1], py)];
      const P2 = [lerp(CX1 - DX, UL[0], px), lerp(30 + DY, UL[1], py)];
      const dd = (CX1 - Lr > 0.6 ? `M${Lr.toFixed(2)} 30 L` : "M") + `${P1[0].toFixed(2)} ${P1[1].toFixed(2)} L${P2[0].toFixed(2)} ${P2[1].toFixed(2)}`;
      $("i7").setAttribute("d", dd); $("i7in").setAttribute("d", dd);
      $("i7").style.strokeWidth = lerp(16, UL[3], pu); $("i7in").style.strokeWidth = lerp(5, UL[4], pu);
      const ml = pr > 0.99 ? 1 : 10;
      $("i7").style.strokeMiterlimit = ml; $("i7in").style.strokeMiterlimit = ml;
    }

    // 5 · aura: un alone di ghiaccio si apre dietro la scritta e sull'ultima lettera si accende lo stesso
    // luccichio del G7 (la luce che attraversa la scritta arriva subito dopo, dalla pagina)
    const al = morbida(seg(tr, POSA - 900, POSA + 500)) * (1 - 0.35 * morbida(seg(tr, POSA + 800, FINE)));
    $("i-aura").style.opacity = al.toFixed(3);
    const s2 = seg(tr, POSA - 200, FINE), on = esce(seg(s2, 0, 0.3)), off = 1 - morbida(seg(s2, 0.45, 1));
    const st = $("i-stella2");
    st.setAttribute("transform", `translate(${(EF[EB.length - 1].cx + 10).toFixed(1)} ${(EF[EB.length - 1].yb - EF[EB.length - 1].h + 3).toFixed(1)}) rotate(${lerp(-8, 8, s2).toFixed(1)}) scale(${(26 * on * (1 + 0.25 * Math.sin(Math.PI * s2))).toFixed(2)})`);
    st.style.opacity = (0.9 * on * off).toFixed(3);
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
    frame(Math.min(t, FINE));
    if (t < FINE) raf = requestAnimationFrame(loop);
    else chiudi();
  };

  root.classList.add("intro-attiva");
  misura();
  addEventListener("resize", misura);
  ["wheel", "touchstart", "keydown", "pointerdown"].forEach((e) => addEventListener(e, salta, { capture: true, passive: true }));
  // aspetta i caratteri della pagina, così la scritta si posa sul punto giusto
  const via = () => { misura(); frame(0); raf = requestAnimationFrame(loop); };
  (document.fonts && document.fonts.ready ? Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 400))]) : Promise.resolve()).then(via);
})();
