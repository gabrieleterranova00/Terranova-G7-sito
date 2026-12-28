// SEVENFROST · le scene della pagina
// - «passeggiata»: un palco fermo sullo schermo; scorrendo, la telecamera passa da un capo all'altro.
//   Linea elegante: il luogo si spegne e quello dopo si accende piano, il capo arriva di lato.
//   Linea sportiva: il luogo nuovo taglia quello vecchio lungo la diagonale del 7, con la doppia linea d'oro sul taglio.
// - «zoom»: dalla T-shirt intera fino al filo del ricamo.
// Tutto dipende solo dalla posizione dello scorrimento, con un po' di inerzia: tornando indietro succede il contrario.
// Senza JavaScript o con «riduci movimento» i capi sono in colonna, fermi e tutti visibili.
(() => {
  "use strict";
  if (!("IntersectionObserver" in window) || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const liscio = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  const PENDENZA = 0.32;                       // la diagonale del 7: 0,32 di lato per ogni 1 di altezza
  let W = innerWidth, H = innerHeight;

  // scrive uno stile solo se è cambiato
  const scrivi = (el, chiave, v) => { if (!el) return; const m = (el._s ??= {}); if (m[chiave] !== v) { m[chiave] = v; el.style[chiave] = v; } };

  // ---------------------------------------------------------------- passeggiata
  const passeggiata = (sez) => {
    const sport = sez.dataset.passeggiata === "sportiva";
    const palco = $(".palco", sez), filo = $(".filo7", sez), soglia = $(".soglia", sez), tappe = $$(".tappe button", sez);
    const scene = $$(".vetrina", sez).map((el) => ({ el, finestra: $(".quadro__finestra", el), luogo: $(".quadro__luogo", el), alone: $(".vetrina__alone", el),
      capo: $(".quadro__capo", el), terra: $(".quadro__terra", el), testo: $(".vetrina__testo", el) }));
    const N = scene.length;
    sez.classList.add("viva");
    sez.style.setProperty("--tappe", N);
    let passo = 1, inizio = 0;
    const misura = () => { inizio = sez.getBoundingClientRect().top + scrollY; passo = (sez.offsetHeight - palco.offsetHeight - H * 0.3) / Math.max(1, N - 1); };
    tappe.forEach((b, i) => b.addEventListener("click", () => scrollTo({ top: inizio + passo * i + (i ? 2 : 0), behavior: "smooth" })));

    const mostra = (s, vivo, attivo) => { scrivi(s.el, "visibility", vivo ? "visible" : "hidden"); if (s.el.inert === attivo) s.el.inert = !attivo; };

    const elegante = (u, entra) => scene.forEach((s, i) => {
      const d = u - i, ad = Math.abs(d);
      let L = 1 - liscio(0.24, 0.6, ad), T = 1 - liscio(0.2, 0.34, ad);
      if (!i && d <= 0) { L *= liscio(0.15, 0.8, entra); T *= liscio(0.55, 0.95, entra); }
      mostra(s, ad < 0.6, ad < 0.4);
      if (ad >= 0.6) return;
      const x = -(d * 0.1 + Math.sign(d) * Math.pow(Math.max(0, ad - 0.2), 1.5) * 2.6) * Math.min(W, 1100);
      scrivi(s.finestra, "opacity", L.toFixed(3)); scrivi(s.alone, "opacity", L.toFixed(3)); scrivi(s.el, "opacity", d < 0 && s.el.classList.contains("vetrina--chiara") ? liscio(0, 0.5, L).toFixed(3) : "1");
      scrivi(s.luogo, "transform", `translate3d(${(-d * 7).toFixed(2)}%,0,0) scale(${(1.2 - 0.05 * L).toFixed(4)})`);
      scrivi(s.capo, "transform", `translate3d(${x.toFixed(1)}px,${((1 - L) * 26).toFixed(1)}px,0) rotateY(${(d * 30).toFixed(2)}deg)`);
      scrivi(s.capo, "opacity", liscio(0.05, 0.75, L).toFixed(3));
      scrivi(s.terra, "opacity", liscio(0.55, 1, L).toFixed(3));
      scrivi(s.testo, "opacity", T.toFixed(3)); scrivi(s.testo, "transform", `translate3d(0,${((1 - T) * 18).toFixed(1)}px,0)`);
    });

    const sportiva = (u, entra) => {
      const S = PENDENZA * H;
      let lama = null;
      const k = scene.map((_, i) => (i ? liscio(-0.74, -0.24, u - i) : 1));
      scene.forEach((s, i) => {
        const d = u - i, vivo = k[i] > 0 && !(k[i + 1] >= 1);
        mostra(s, vivo, vivo && k[i] > 0.9 && !(k[i + 1] > 0.1));
        if (!vivo) return;
        if (i) {
          const alto = (1 - k[i]) * (W + S);
          scrivi(s.el, "clipPath", k[i] >= 1 ? "none" : `polygon(${alto.toFixed(1)}px 0, 100% 0, 100% 100%, ${(alto - S).toFixed(1)}px 100%)`);
          if (k[i] < 1) lama = alto;
        }
        const L = i ? 1 : liscio(0.1, 0.7, entra), T = i ? liscio(-0.34, -0.12, d) : liscio(0.4, 0.85, entra);
        const x = (1 - liscio(-0.7, -0.06, d)) * 0.8 * Math.min(W, 1100) - Math.max(0, d) * 0.08 * W;
        scrivi(s.finestra, "opacity", L.toFixed(3)); scrivi(s.alone, "opacity", (L * 0.7).toFixed(3));
        scrivi(s.luogo, "transform", `translate3d(0,0,0) scale(${(1.04 + 0.1 * Math.min(1, Math.abs(d))).toFixed(4)})`);
        if (i) scrivi(s.capo, "transform", `translate3d(${x.toFixed(1)}px,0,0) rotateY(${(Math.max(0, -d) * -22).toFixed(2)}deg)`);
        scrivi(s.terra, "opacity", liscio(-0.4, -0.05, d).toFixed(3));
        scrivi(s.testo, "opacity", T.toFixed(3)); scrivi(s.testo, "transform", `translate3d(${((1 - T) * 40).toFixed(1)}px,0,0)`);
      });
      scrivi(filo, "opacity", lama === null ? "0" : "1");
      if (lama !== null) scrivi(filo, "transform", `translate3d(${lama.toFixed(1)}px,0,0) skewX(-17.745deg)`);
    };

    let tappa = -1;
    return { sez, misura, stato: () => ({ u: Math.max(0, Math.min(N - 1, (scrollY - inizio) / passo)), entra: Math.max(0, Math.min(1, 1 - (inizio - scrollY) / H)) }),
      disegna(q) {
        (sport ? sportiva : elegante)(q.u, q.entra);
        scrivi(soglia, "opacity", (1 - liscio(0.55, 1, q.entra)).toFixed(3));
        const t = Math.round(q.u);
        if (t !== tappa) { tappa = t; tappe.forEach((b, i) => b.setAttribute("aria-current", String(i === t))); palco.classList.toggle("palco--chiaro", scene[t].el.classList.contains("vetrina--chiara")); }
      } };
  };

  // ---------------------------------------------------------------- zoom sul ricamo
  const zoom = (sez) => {
    const palco = $(".palco", sez), capo = $(".zoom__capo", sez), tessuto = $(".zoom__tessuto", sez), lupo = $(".zoom__lupo", sez);
    const domanda = $(".zoom__domanda", sez), risposta = $(".zoom__risposta", sez), fine = $(".zoom__fine", sez);
    const PX = 0.5962, PY = 0.335, LARGO = 0.0383;      // dov'è il lupo nella foto e quanto è largo
    sez.classList.add("viva");
    let inizio = 0, corsa = 1, m = null;
    return { sez,
      misura() {
        inizio = sez.getBoundingClientRect().top + scrollY; corsa = sez.offsetHeight - palco.offsetHeight;
        const w = capo.offsetWidth, cx = lupo.offsetLeft + lupo.offsetWidth / 2, cy = lupo.offsetTop + lupo.offsetHeight / 2;
        m = { w, dx: capo.offsetLeft + PX * w - cx, dy: capo.offsetTop + PY * w - cy, lw: lupo.offsetWidth, fine: lupo.offsetWidth / (w * LARGO) };
      },
      stato: () => ({ u: Math.max(0, Math.min(1, (scrollY - inizio) / corsa)) }),
      disegna({ u }) {
        const e = liscio(0.08, 0.74, u), s = Math.exp(Math.log(m.fine) * e), c = 1 - liscio(0, 0.62, e), x = m.dx * c, y = m.dy * c;
        const T = liscio(0.5, 0.78, e), A = liscio(0.74, 0.86, u);
        scrivi(capo, "transform", `translate3d(${(x - m.dx).toFixed(2)}px,${(y - m.dy).toFixed(2)}px,0) scale(${s.toFixed(4)})`);
        scrivi(capo, "visibility", T >= 1 ? "hidden" : "visible");
        scrivi(lupo, "transform", `translate3d(${x.toFixed(2)}px,${y.toFixed(2)}px,0) scale(${(s / m.fine).toFixed(5)})`);
        scrivi(tessuto, "opacity", T.toFixed(3));
        const D = 1 - liscio(0.06, 0.24, u);
        scrivi(domanda, "opacity", D.toFixed(3)); scrivi(domanda, "transform", `translate3d(0,${((1 - D) * -40).toFixed(1)}px,0)`);
        scrivi(risposta, "opacity", A.toFixed(3)); scrivi(risposta, "transform", `translate3d(0,${((1 - A) * 24).toFixed(1)}px,0)`);
        scrivi(fine, "opacity", liscio(0.84, 1, u).toFixed(3));
      } };
  };

  // ---------------------------------------------------------------- regia: si disegna solo ciò che è vicino allo schermo
  const pezzi = [...$$("[data-passeggiata]").map(passeggiata), ...$$("[data-zoom]").map(zoom)];
  if (!pezzi.length) return;
  const misuraTutto = () => { W = document.documentElement.clientWidth; H = innerHeight; pezzi.forEach((p) => { p.misura(); p.q = null; }); avvia(); };
  let raf = 0, prima = 0;
  const giro = (ora) => {
    const dt = Math.min(0.05, (ora - prima) / 1000 || 0.016), peso = 1 - Math.exp(-dt * 11);
    prima = ora;
    let ancora = false;
    for (const p of pezzi) {
      if (!p.vicino) continue;
      const t = p.stato();
      if (!p.q || Math.abs(t.u - p.q.u) > 1.2) p.q = t;
      else for (const k in t) { const d = t[k] - p.q[k]; if (Math.abs(d) < 0.0004) p.q[k] = t[k]; else { p.q[k] += d * peso; ancora = true; } }
      p.disegna(p.q);
    }
    raf = ancora ? requestAnimationFrame(giro) : 0;
  };
  const avvia = () => { if (!raf) { prima = performance.now(); raf = requestAnimationFrame(giro); } };
  const io = new IntersectionObserver((es) => { for (const e of es) pezzi.find((p) => p.sez === e.target).vicino = e.isIntersecting; avvia(); }, { rootMargin: "60% 0px" });
  pezzi.forEach((p) => io.observe(p.sez));
  addEventListener("scroll", avvia, { passive: true });
  // il telefono cambia altezza quando la barra del browser si nasconde: si rimisura solo se cambia la larghezza o di molto l'altezza
  let w0 = innerWidth, h0 = innerHeight;
  addEventListener("resize", () => { if (innerWidth === w0 && Math.abs(innerHeight - h0) < 140) return; w0 = innerWidth; h0 = innerHeight; misuraTutto(); });
  // il catalogo arriva dai dati e sposta le sezioni che seguono
  new ResizeObserver(() => pezzi.forEach((p) => p.misura()) || avvia()).observe(document.getElementById("contenuto"));
  misuraTutto();
})();
