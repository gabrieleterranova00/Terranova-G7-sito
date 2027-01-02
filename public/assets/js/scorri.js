// SEVENFROST · animazioni allo scorrimento
// - le scritte delle sezioni compaiono gradualmente, i titoli parola per parola;
// - le nicchie si illuminano in cascata e seguono lo scorrimento;
// - la linea sportiva si accende quando arriva: la scritta FROST7 si disegna.
// Le scene grandi (un capo alla volta, lo zoom sul ricamo) sono in scena.js.
// Le classi servono solo da segnale: gli stati e i movimenti sono nel CSS, dentro
// @media (prefers-reduced-motion: no-preference). Senza JavaScript o con «riduci movimento» tutto è già visibile.
(() => {
  "use strict";
  if (!("IntersectionObserver" in window)) return;
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];

  // Ogni gruppo di elementi che entra insieme parte in cascata, nell'ordine della pagina.
  const osserva = (els, { passo, massimo, margine, soglia = 0 }) => {
    const io = new IntersectionObserver((entries) => {
      const nuovi = [];
      for (const e of entries) {
        if (e.isIntersecting) nuovi.push(e.target);
        // già passato sopra lo schermo (pagina ricaricata a metà): si mostra senza animazione
        else if (e.boundingClientRect.bottom < 0) { e.target.classList.add("vista", "subito"); io.unobserve(e.target); }
      }
      nuovi.sort((a, b) => (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1));
      nuovi.forEach((el, k) => {
        el.style.setProperty("--d", `${Math.min(k, massimo) * passo}ms`);
        el.classList.add("vista");
        io.unobserve(el);
      });
    }, { rootMargin: margine, threshold: soglia });
    els.forEach((el) => io.observe(el));
    return io;
  };

  // ---------------------------------------------------------------- scritte
  const TESTI = "h2, h3, p, figure, .btn, .doppia";
  const FUORI = ".hero--elegante, .galleria, .palco, .card, .griglia, form, dialog, .filtri, .visually-hidden";
  const scelti = $$("main section").flatMap((sez) => $$(TESTI, sez)).filter((el) => !el.closest(FUORI));
  const insieme = new Set(scelti);
  const testi = scelti.filter((el) => { for (let p = el.parentElement; p; p = p.parentElement) if (insieme.has(p)) return false; return true; });
  testi.forEach((el) => {
    el.classList.add("tx");
    // il contenitore non si muove più da solo: ora si muovono le sue scritte
    const r = el.closest(".rivela");
    if (r && !r.matches("svg")) r.classList.remove("rivela");
    // i titoli salgono parola per parola, ognuna dalla propria riga
    if (el.matches("h2") && el.children.length === 0) {
      const parole = el.textContent.trim().split(/\s+/);
      el.textContent = "";
      parole.forEach((w, i) => {
        const fuori = document.createElement("span");
        fuori.className = "parola";
        const dentro = document.createElement("span");
        dentro.textContent = w;
        dentro.style.setProperty("--w", i);
        fuori.append(dentro);
        el.append(fuori, i < parole.length - 1 ? " " : "");
      });
    }
  });
  osserva(testi, { passo: 90, massimo: 7, margine: "0px 0px -10% 0px" });

  // ---------------------------------------------------------------- capi
  const fermo = matchMedia("(prefers-reduced-motion: reduce)");
  const visibili = new Set();
  let frame = 0, puntatore = null;
  function aggiorna() {
    if (!frame && visibili.size && !fermo.matches && !document.hidden) frame = requestAnimationFrame(profondita);
  }
  function profondita() {
    frame = 0;
    if (fermo.matches || document.hidden) return;
    // Prima tutte le letture, poi le scritture. Il capo e l'ombra restano ancorati al pavimento.
    const altezza = innerHeight;
    const misure = Array.from(visibili, (foto) => [foto, foto.getBoundingClientRect()]);
    for (const [foto, r] of misure) {
      if (!r.width || r.bottom <= 0 || r.top >= altezza) continue;
      const scorrimento = (altezza - r.top - r.bottom) / (altezza + r.height);
      let x = 0, y = 0;
      if (puntatore && puntatore.x >= r.left && puntatore.x <= r.right && puntatore.y >= r.top && puntatore.y <= r.bottom) {
        x = (puntatore.x - r.left) / r.width - .5;
        y = (puntatore.y - r.top) / r.height - .5;
      }
      foto.style.setProperty("--sposta-x", `${(-3 * x).toFixed(2)}%`);
      foto.style.setProperty("--sposta-y", `${(1.5 * scorrimento - y).toFixed(2)}%`);
    }
  }
  const scene = new IntersectionObserver((voci) => {
    let ritardo = 0;
    for (const e of voci) {
      const foto = e.target, c = foto.parentElement;
      if (!e.isIntersecting || !foto.isConnected) {
        visibili.delete(foto);
        continue;
      }
      if (!c.classList.contains("vista")) {
        c.style.setProperty("--d", `${Math.min(ritardo++, 3) * 96}ms`);
        c.classList.add("vista");
      }
      if (c.dataset.luogo) visibili.add(foto);
      else scene.unobserve(foto);
    }
    aggiorna();
  });
  addEventListener("scroll", aggiorna, { passive: true });
  addEventListener("resize", aggiorna);
  addEventListener("pointermove", (e) => {
    if (e.pointerType === "touch" || !visibili.size || fermo.matches) return;
    puntatore = { x: e.clientX, y: e.clientY };
    aggiorna();
  }, { passive: true });
  document.documentElement.addEventListener("pointerleave", () => { puntatore = null; aggiorna(); });
  document.addEventListener("visibilitychange", aggiorna);
  fermo.addEventListener("change", aggiorna);

  function prepara(c) {
    if (!c.matches(".card")) return;
    c.classList.add(fermo.matches ? "vista" : "accendi");
    scene.observe(c.querySelector(".card__foto"));
  }
  $$(".griglia").forEach((g) => {
    $$(".card", g).forEach(prepara);
    new MutationObserver((mutazioni) => {
      for (const m of mutazioni) {
        for (const c of m.removedNodes) {
          if (!c.matches?.(".card")) continue;
          const foto = c.querySelector(".card__foto");
          scene.unobserve(foto);
          visibili.delete(foto);
        }
        for (const c of m.addedNodes) if (c.nodeType === 1) prepara(c);
      }
    }).observe(g, { childList: true });
  });

  // ---------------------------------------------------------------- chi siamo: il simbolo dorato si disegna
  const asse = document.querySelector(".chi-siamo__segni");
  if (asse) {
    const io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { asse.classList.add("in-scena"); io.disconnect(); } }, { threshold: 0.6 });
    io.observe(asse);
  }

  // ---------------------------------------------------------------- linea sportiva
  const sport = document.getElementById("sport-apre");
  if (sport) {
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (e.isIntersecting) { sport.classList.add("in-scena"); io.disconnect(); }
        else if (e.boundingClientRect.bottom < 0) { sport.classList.add("in-scena", "subito"); io.disconnect(); }
      }
    }, { threshold: 0.3 });
    io.observe(sport);
  }
})();
