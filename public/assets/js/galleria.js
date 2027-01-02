// SEVENFROST · la galleria 3D come apertura della home
// La prima schermata resta quella del sito; la galleria si scarica intanto e, finita l'entrata, prende il suo posto.
// Se il telefono non può (niente 3D, «riduci movimento», risparmio dati) resta la pagina con le scene ferme.
(() => {
  "use strict";
  const casa = document.getElementById("galleria"), root = document.documentElement, hero = document.getElementById("elegante"), prova = window.__prova;
  if (!casa) return;
  const puo = () => {
    if (prova) return true;
    const rete = navigator.connection;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches || rete?.saveData || /2g|3g/.test(rete?.effectiveType || "")) return false;
    const gl = document.createElement("canvas").getContext("webgl2", { failIfMajorPerformanceCaveat: true });
    gl?.getExtension("WEBGL_lose_context")?.loseContext();
    return !!gl;
  };
  if (!puo()) return;
  const V = "?v=1", $$ = (s, el = document) => [...el.querySelectorAll(s)];
  root.classList.add("con-galleria");
  // le scene sostituite dalla galleria: i loro link portano alla collezione
  const cambi = $$('a[href$="#vetrine"], a[href$="#sportiva"], a[href$="#ricamo"]').map((a) => [a, a.getAttribute("href")]);
  cambi.forEach(([a, h]) => a.setAttribute("href", h.endsWith("#sportiva") ? "/#collezione-sportiva" : "/#collezione-elegante"));
  const arrendi = () => {
    const sopra = casa.getBoundingClientRect().bottom > innerHeight;
    root.classList.remove("con-galleria", "in-galleria"); hero.classList.remove("hero--sciolta"); hero.inert = false;
    cambi.forEach(([a, h]) => a.setAttribute("href", h));
    if (sopra) scrollTo({ top: 0, behavior: "instant" });
    dispatchEvent(new Event("resize"));
  };
  casa.addEventListener("sf-niente", arrendi);

  // ---------------------------------------------------------------- salto: dalla galleria ai capi senza attraversare tutta la passeggiata
  const velo = document.createElement("div");
  velo.className = "salto"; velo.ariaHidden = "true"; document.body.append(velo);
  let salta = 0;
  const vai = (meta) => {
    if (salta) return;
    salta = 1; velo.classList.add("salto--su");
    setTimeout(() => {
      meta.scrollIntoView({ block: "start", behavior: "instant" });
      // le foto entrano in pagina mentre il velo è ancora giù
      setTimeout(() => { velo.classList.remove("salto--su"); salta = 0; meta.focus({ preventScroll: true }); }, 140);
    }, 330);
  };
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-vai], a[href^='#'], a[href^='/#']");
    if (!b || e.defaultPrevented || e.metaKey || e.ctrlKey || location.pathname !== "/") return;
    const id = b.dataset.vai || b.getAttribute("href").split("#")[1], meta = id && document.getElementById(id);
    if (!meta) return;
    const r = casa.getBoundingClientRect(), dentro = r.bottom > innerHeight * 0.5, su = id === "elegante" || id === "galleria";
    if (!dentro && !su) return;                          // fuori dalla galleria si scorre come sempre
    e.preventDefault();
    vai(su ? casa : meta);
    if (!b.dataset.vai) history.replaceState(null, "", su ? "/" : "#" + id);
  });

  // ---------------------------------------------------------------- dove siamo: la barra in alto cambia, i tasti della galleria compaiono
  new IntersectionObserver((es) => root.classList.toggle("in-galleria", es[0].isIntersecting), { rootMargin: "0px 0px -92% 0px" }).observe(casa);

  // ---------------------------------------------------------------- caricamento
  const pausa = (ms) => new Promise((ok) => setTimeout(ok, ms));
  // «libera» quando l'entrata del sito è finita: solo allora la galleria costruisce la scena, così l'entrata resta fluida
  const finita = new Promise((ok) => {
    const intro = document.getElementById("intro");
    if (!intro) return ok();
    const o = new MutationObserver(() => { if (!intro.isConnected || intro.classList.contains("intro--via")) { o.disconnect(); ok(); } });
    o.observe(document.body, { childList: true }); o.observe(intro, { attributes: true, attributeFilter: ["class"] });
  });
  casa.libera = finita.then(() => pausa(700));
  casa.addEventListener("sf-pronta", async (e) => {
    await finita; await pausa(900);
    hero.classList.add("hero--sciolta"); hero.inert = true; 
    await pausa(750);                                    // prima si scioglie la pagina, poi nasce il lupo di puntini
    casa.classList.add("galleria--viva"); e.detail();
  });
  let partita = false;
  const parti = () => { if (partita) return; partita = true; import(`/assets/galleria/mostra.js${V}`).catch(arrendi); };
  // chi arriva più in basso (il link di un capo, una pagina ricaricata a metà) non la scarica finché non risale
  const io = new IntersectionObserver((es) => { if (es.some((x) => x.isIntersecting)) { io.disconnect(); if (document.readyState === "complete") parti(); else addEventListener("load", parti, { once: true }); } }, { rootMargin: "60% 0px" });
  // con un link diretto (#capo-…, #contatti) la pagina salta più giù appena pronta: si guarda dove si è solo dopo
  if (/^#(?!elegante$|galleria$)./.test(location.hash)) addEventListener("load", () => setTimeout(() => io.observe(casa), 1500), { once: true });
  else io.observe(casa);
  if (prova) { hero.classList.add("hero--sciolta"); casa.classList.add("galleria--viva"); casa.libera = Promise.resolve(); }
})();
