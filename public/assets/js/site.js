// SEVENFROST · sito pubblico
// Catalogo e testi arrivano dall'API (gestiti dal pannello); se l'API non risponde si usa il catalogo iniziale.
// Tutto il testo che arriva dai dati viene inserito con textContent: niente HTML costruito da stringhe.
(() => {
  "use strict";
  document.documentElement.classList.add("js");

  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const h = (tag, attrs = {}, ...children) => {
    const el = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (v === undefined || v === null || v === false) continue;
      if (k === "class") el.className = v;
      else if (k === "text") el.textContent = v;
      else if (k.startsWith("on")) el.addEventListener(k.slice(2), v);
      else el.setAttribute(k, v === true ? "" : v);
    }
    for (const c of children.flat()) if (c) el.append(c);
    return el;
  };
  const euro = new Intl.NumberFormat("it-IT", { style: "currency", currency: "EUR" });
  // un capo non ancora «disponibile» (deciso dal pannello) si mostra «In arrivo» e si può chiedere l'avviso
  const price = (p) => (!p.disponibile ? "In arrivo" : p.price === null || p.price === undefined ? "Prezzo su richiesta" : euro.format(p.price));

  let products = [];
  let settings = {};

  // ---------------------------------------------------------------- anno, menu, barra
  $$("[data-anno]").forEach((el) => (el.textContent = new Date().getFullYear()));

  const toggle = $(".menu-toggle");
  const menu = $("#menu");
  if (toggle && menu) {
    const setOpen = (open) => {
      toggle.setAttribute("aria-expanded", String(open));
      menu.classList.toggle("aperto", open);
    };
    toggle.addEventListener("click", () => setOpen(toggle.getAttribute("aria-expanded") !== "true"));
    menu.addEventListener("click", (e) => e.target.closest("a") && setOpen(false));
    document.addEventListener("keydown", (e) => e.key === "Escape" && setOpen(false));
  }

  const bar = $("#barra");
  if (bar && "IntersectionObserver" in window) {
    const sport = $("#sportiva"), sportColl = $("#collezione-sportiva");
    const inSport = new Set();
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) e.isIntersecting ? inSport.add(e.target) : inSport.delete(e.target);
      bar.classList.toggle("is-sport", inSport.size > 0);
    }, { rootMargin: "-68px 0px -70% 0px" });
    [sport, sportColl].filter(Boolean).forEach((s) => io.observe(s));

    const links = $$(".nav a[data-sezione]");
    const map = { "collezione-elegante": "elegante", vetrine: "elegante", ricamo: "elegante", sportiva: "sportiva", "collezione-sportiva": "sportiva", "chi-siamo": "chi-siamo", contatti: "contatti" };
    const io2 = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        const key = map[e.target.id];
        links.forEach((a) => a.setAttribute("aria-current", String(a.dataset.sezione === key)));
      }
    }, { rootMargin: "-45% 0px -50% 0px" });
    Object.keys(map).forEach((id) => { const s = document.getElementById(id); if (s) io2.observe(s); });
  }

  // ---------------------------------------------------------------- comparsa morbida
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) if (e.isIntersecting) { e.target.classList.add("visibile"); io.unobserve(e.target); }
    }, { rootMargin: "0px 0px -8% 0px" });
    $$(".rivela").forEach((el) => io.observe(el));
  } else {
    $$(".rivela").forEach((el) => el.classList.add("visibile"));
  }

  // ---------------------------------------------------------------- dati
  async function load() {
    const get = async (url) => {
      const ctrl = new AbortController();
      const t = setTimeout(() => ctrl.abort(), 6000);
      try {
        const r = await fetch(url, { signal: ctrl.signal, headers: { accept: "application/json" } });
        if (!r.ok) throw new Error(r.status);
        return await r.json();
      } finally {
        clearTimeout(t);
      }
    };
    try {
      return await get("/api/catalogo");
    } catch {
      const seed = await get("/data/catalogo-iniziale.json");
      return { products: seed.products.filter((p) => p.visible), settings: seed.settings, demo: true };
    }
  }

  function applySettings() {
    $$("[data-testo]").forEach((el) => {
      const v = el.dataset.testo.split(".").reduce((o, k) => (o ? o[k] : undefined), settings);
      // riscrive solo se il testo cambia davvero, così un titolo diviso in parole per l'animazione resta com'è
      const uguale = (t) => t.replace(/\s+/g, " ").trim() === el.textContent.replace(/\s+/g, " ").trim();
      if (typeof v === "string" && v.trim()) { if (!uguale(v)) el.textContent = v; }
      else if (el.dataset.vuoto) el.textContent = el.dataset.vuoto;
    });
    const avviso = $("#avviso");
    if (avviso && settings.avviso) { avviso.textContent = settings.avviso; avviso.hidden = false; }

    const list = $("#recapiti");
    if (!list) return;
    const c = settings.contatti || {};
    const items = [];
    if (c.email) items.push(["Email", h("a", { href: `mailto:${c.email}`, text: c.email })]);
    if (c.telefono) items.push(["Telefono", h("a", { href: `tel:${c.telefono.replace(/[^+0-9]/g, "")}`, text: c.telefono })]);
    if (c.whatsapp) items.push(["WhatsApp", h("a", { href: `https://wa.me/${c.whatsapp.replace(/[^0-9]/g, "")}`, rel: "noopener", target: "_blank", text: "Scrivici su WhatsApp" })]);
    if (c.instagram) {
      const handle = c.instagram.replace(/^https:\/\/(www\.)?instagram\.com\//, "").replace(/[@/]/g, "");
      items.push(["Instagram", h("a", { href: `https://www.instagram.com/${handle}/`, rel: "noopener", target: "_blank", text: `@${handle}` })]);
    }
    const tiktok = c.tiktok ? c.tiktok.replace(/^https:\/\/(www\.)?tiktok\.com\//, "").replace(/[@/]/g, "") : "";
    if (tiktok) items.push(["TikTok", h("a", { href: `https://www.tiktok.com/@${tiktok}`, rel: "noopener", target: "_blank", text: `@${tiktok}` })]);
    if (c.indirizzo) items.push(["Indirizzo", h("a", { href: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(c.indirizzo)}`, rel: "noopener", target: "_blank", text: `${c.indirizzo} · indicazioni` })]);
    if (settings.orari) items.push(["Orari", h("span", { class: "orari", text: settings.orari })]);
    list.replaceChildren(...items.map(([label, node]) => h("li", {}, h("span", { text: label }), node)));
    list.hidden = items.length === 0;

    const soc = $("#social");
    if (soc) {
      const ig = c.instagram ? c.instagram.replace(/^https:\/\/(www\.)?instagram\.com\//, "").replace(/[@/]/g, "") : "";
      const voci = [ig && ["instagram", `https://www.instagram.com/${ig}/`, `Instagram: @${ig}`], tiktok && ["tiktok", `https://www.tiktok.com/@${tiktok}`, `TikTok: @${tiktok}`]].filter(Boolean);
      soc.replaceChildren(...voci.map(([icona, href, label]) => {
        const svg = document.createElementNS(SVGNS, "svg");
        svg.setAttribute("aria-hidden", "true");
        const use = document.createElementNS(SVGNS, "use");
        use.setAttribute("href", `#ic-${icona}`);
        svg.append(use);
        return h("li", {}, h("a", { href, rel: "noopener", target: "_blank", "aria-label": label }, svg));
      }));
      soc.hidden = voci.length === 0;
    }
  }

  // ---------------------------------------------------------------- catalogo
  const SVGNS = "http://www.w3.org/2000/svg";
  const svgUso = (cls, id) => {
    const svg = document.createElementNS(SVGNS, "svg");
    svg.setAttribute("class", cls);
    svg.setAttribute("aria-hidden", "true");
    const use = document.createElementNS(SVGNS, "use");
    use.setAttribute("href", `#${id}`);
    svg.append(use);
    return svg;
  };

  // Inizio modello schede · condiviso con scripts/collezione.mjs
  function emblema(p) {
    const nome = `${p.id} ${p.name} ${p.images[0]?.src || ""}`.toLowerCase();
    const tono = /grigi/.test(nome) ? "grigio" : /-oro|oro\b/.test(nome) ? "oro" : /argento/.test(nome) ? "argento"
      : /nero|nera/.test(nome) ? "nero" : "argento";
    // linea sportiva: la doppia linea corre sopra la foto e all'angolo scende nel 7, come il braccio della F in FROST7
    return h("div", { class: `frost7 emblema--${tono}`, "aria-hidden": "true" },
      h("span", { class: "frost7__linea" }), svgUso("frost7__sette frost7__sette--grande", "em-f7"), svgUso("frost7__sette frost7__sette--piccolo", "em-f7s"));
  }

  function ritaglio(im) {
    const nome = im.src.match(/^\/assets\/img\/prodotti\/([a-z0-9-]+)-(?:600|1200)\.webp$/)?.[1];
    return nome && !/dettaglio|manica$/.test(nome) ? `/assets/img/capi/${nome}.webp` : null;
  }

  function ambiente(p, prima) {
    const suo = { "sport-la-linea": "sport", "sport-asse": "asse", "sport-verticale": "sport", "sport-spalle": "spalle" }[p.id];
    if (suo) return suo;
    if (p.line === "sportiva") {
      const colore = prima.src.match(/-(nera|nero|blu-notte|bianca|grigia)-/)?.[1] || p.colors[0];
      const scuro = /^(ner[ao]|blu)/i.test(colore);
      return scuro ? "pista" : "sport";
    }
    // I due file sono nominati al contrario: la nicchia di neve è in tshirt, la grotta in polo.
    return p.category === "polo" ? "tshirt" : p.category === "maglione" ? "maglione" : "polo";
  }

  function foto(im, nome, sizes, ritagliata) {
    const src = ritagliata ? ritaglio(im) : im.thumb || im.src;
    const srcset = !ritagliata && src !== im.src ? `${src} 600w, ${im.src} 1200w` : null;
    return h("img", { sizes: srcset && sizes, srcset, src, width: ritagliata ? 760 : 600,
      height: ritagliata ? 820 : 600, loading: "lazy", decoding: "async", alt: im.alt || nome });
  }

  // quante colonne occupa ogni capo: righe piene, capi grandi e piccoli alternati, mai un posto vuoto
  function piano(n) {
    const pc = [];
    for (let r = n; r > 0;) {
      const righe = r <= 4 ? [r] : r <= 6 ? [2, r - 2] : r === 7 ? [3, 4] : r === 8 ? [2, 3, 3] : r === 10 ? [2, 4, 4] : [2, 3, 4];
      for (const k of righe) { for (let i = 0; i < k; i++) pc.push(k); r -= k; }
    }
    // telefono: uno grande, due piccoli, uno grande…; se alla fine ne restano due, stanno affiancati
    const tel = Array.from({ length: n }, (_, i) => (i % 3 === 0 && !(n % 3 === 2 && i === n - 2) ? 1 : 2));
    return { pc, tel };
  }

  function card(p, i, tutti) {
    const { tel, pc } = piano(tutti.length);
    const sizes = `(max-width: 760px) ${tel[i] === 1 ? 92 : 46}vw, (max-width: 1000px) ${pc[i] === 3 ? 30 : 46}vw, ${Math.round(1200 / pc[i])}px`;
    const capi = p.images.filter(ritaglio);
    const immagini = capi.length ? capi : p.images;
    const prima = immagini[0], luogo = capi.length ? ambiente(p, prima) : null;
    const base = `/assets/img/ambienti/nicchia-${luogo}`;
    const cols = p.colors.length > 1 ? `${p.colors.length} colori` : p.colors[0] || "";
    const punti = immagini.length > 1 ? h("span", { class: "card__punti", "aria-hidden": "true" },
      immagini.map((_, j) => h("i", { class: j ? "" : "attivo" }))) : null;
    const c = h("article", { class: "card", "data-id": p.id, "data-categoria": p.category, "data-tel": tel[i], "data-pc": pc[i], "data-luogo": luogo },
      p.line === "sportiva" ? emblema(p) : null,
      h("div", { class: "card__foto" },
        luogo && h("img", { class: "card__luogo", sizes, srcset: `${base}-600.webp 600w, ${base}-1000.webp 1000w`,
          src: `${base}-600.webp`, width: 600, height: 800, loading: "lazy", decoding: "async", alt: "" }),
        h("div", { class: "card__capi" }, prima && foto(prima, p.name, sizes, luogo)),
        luogo && h("span", { class: "card__luce", "aria-hidden": "true" }), punti,
        punti && h("button", { type: "button", class: "card__pausa", "aria-label": `Pausa foto di ${p.name}`, "aria-pressed": "false" })),
      h("div", { class: "card__testo" }, h("h3", { class: "card__nome", text: p.name }),
        h("p", { class: "card__colori" }, h("span", { text: cols }), p.disponibile ? h("span", { class: "card__prezzo", text: price(p) }) : null)),
      h("button", { class: "card__apri", type: "button", "data-apri": p.id, "data-foto": prima?.src }, h("span", { class: "visually-hidden", text: `Dettagli di ${p.name}` })),
      p.disponibile ? null : h("button", { class: "card__avvisa", type: "button", "data-avvisami": p.id, "data-foto": prima?.src }, "Avvisami", h("span", { class: "visually-hidden", text: ` quando arriva ${p.name}` })));
    if (prima) giostra.aggiungi(c, immagini, p.name, sizes);
    return c;
  }
  // Fine modello schede

  // La giostra sostituisce solo il primo piano, dopo il caricamento della nuova variante.
  const giostra = (() => {
    const fermo = matchMedia("(prefers-reduced-motion: reduce)");
    const stato = new Map();
    const io = "IntersectionObserver" in window ? new IntersectionObserver((entries) => {
      for (const e of entries) {
        const st = stato.get(e.target);
        if (!st) continue;
        st.visibile = e.isIntersecting;
        programma(st);
      }
    }) : null;

    function attiva(st) {
      return st.visibile && !st.sopra && !st.focus && !st.pausa && !document.hidden && !fermo.matches && st.c.isConnected;
    }

    function programma(st) {
      clearTimeout(st.timer);
      if (!attiva(st) || st.inAttesa) return;
      st.timer = setTimeout(() => avanti(st), st.ritardo);
      st.ritardo = 4600;
    }

    function seleziona(c, im, k) {
      $$(".card__punti i", c).forEach((d, j) => d.classList.toggle("attivo", j === k));
      $$("[data-apri], [data-avvisami]", c).forEach((b) => { b.dataset.foto = im.src; });
    }

    function rimuovi(c) {
      io?.unobserve(c);
      const st = stato.get(c);
      if (!st) return;
      st.visibile = false;
      clearTimeout(st.timer);
      stato.delete(c);
    }

    function avanti(st) {
      if (!attiva(st)) return;
      const { c, immagini, nome, sizes } = st;
      const box = $(".card__capi", c);
      const k = (st.i + 1) % immagini.length;
      const nuova = foto(immagini[k], nome, sizes, c.dataset.luogo);
      const vecchia = box.lastElementChild;
      st.inAttesa = true;
      nuova.className = "in-attesa";
      nuova.onload = () => {
        st.inAttesa = false;
        if (!attiva(st)) { nuova.remove(); return; }
        vecchia.alt = "";
        vecchia.className = "esce";
        nuova.className = "entra-capo";
        setTimeout(() => vecchia.remove(), 720);
        st.i = k;
        seleziona(c, immagini[k], k);
        programma(st);
      };
      if (!c.dataset.luogo) nuova.onerror = () => {
        st.inAttesa = false;
        nuova.remove();
        programma(st);
      };
      box.append(nuova);
    }

    const aggiorna = () => stato.forEach(programma);
    document.addEventListener("visibilitychange", aggiorna);
    fermo.addEventListener("change", aggiorna);
    return {
      pulisci() { stato.forEach((_, c) => rimuovi(c)); },
      aggiungi(c, immagini, nome, sizes) {
        const box = $(".card__foto", c);
        if (c.dataset.luogo) {
          // Anche al primo caricamento o se manca il fondo, la foto occupa l'intera cornice.
          box.addEventListener("error", (e) => {
            const corrente = stato.get(c)?.i ?? 0;
            const k = e.target.classList.contains("in-attesa") ? (corrente + 1) % immagini.length : corrente;
            rimuovi(c);
            delete c.dataset.luogo;
            box.replaceChildren(h("div", { class: "card__capi" }, foto(immagini[k], nome, sizes, false)));
            seleziona(c, immagini[k], k);
          }, { capture: true, once: true });
        }
        if (!io || immagini.length < 2) return;
        const st = { c, immagini, nome, sizes, i: 0, ritardo: 3000 + (stato.size % 6) * 580 };
        stato.set(c, st);
        const pausa = $(".card__pausa", box);
        pausa.addEventListener("click", () => {
          st.pausa = !st.pausa;
          pausa.setAttribute("aria-pressed", String(st.pausa));
          programma(st);
        });
        pausa.classList.add("disponibile");
        c.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") { st.sopra = true; programma(st); } });
        c.addEventListener("pointerleave", () => { st.sopra = false; programma(st); });
        c.addEventListener("focusin", (e) => { st.focus = e.target !== pausa; programma(st); });
        c.addEventListener("focusout", () => { st.focus = false; programma(st); });
        io.observe(c);
      },
    };
  })();

  let filter = "tutti";
  function renderGrids() {
    const el = $("#griglia-elegante"), sp = $("#griglia-sportiva");
    if (!el || !sp) return;
    giostra.pulisci();
    const elegant = products.filter((p) => p.line === "elegante" && (filter === "tutti" || p.category === filter));
    el.replaceChildren(...(elegant.length ? elegant.map(card) : [h("p", { class: "vuoto", text: "Nessun capo in questa categoria, per ora." })]));
    const sporty = products.filter((p) => p.line === "sportiva");
    sp.replaceChildren(...(sporty.length ? sporty.map(card) : [h("p", { class: "vuoto", text: "La linea sportiva arriva presto." })]));
    // hide filter buttons for categories that have nothing
    $$(".filtri button").forEach((b) => {
      const f = b.dataset.filtro;
      b.hidden = f !== "tutti" && !products.some((p) => p.line === "elegante" && p.category === f);
    });
  }

  $$(".filtri button").forEach((b) => b.addEventListener("click", () => {
    filter = b.dataset.filtro;
    $$(".filtri button").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
    renderGrids();
  }));

  // scelta rapida: tutti i capi in arrivo, un tocco e si è al modulo «Avvisami»
  function renderScelta() {
    const lista = $("#scelta-lista");
    if (!lista) return;
    const gruppo = (titolo, linea) => {
      const l = products.filter((p) => p.line === linea && !p.disponibile && p.images[0]);
      return l.length ? h("section", {}, h("h3", { text: titolo }), h("ul", {}, l.map((p) => h("li", {}, h("button", { type: "button", "data-avvisami": p.id },
        h("img", { src: p.images[0].thumb, alt: "", width: 600, height: 600, loading: "lazy", decoding: "async" }), h("span", { text: p.name })))))) : null;
    };
    lista.replaceChildren(...[gruppo("Linea elegante", "elegante"), gruppo("Linea sportiva", "sportiva")].filter(Boolean));
  }

  // i pulsanti delle scene seguono il catalogo: se un capo non c'è più, spariscono; se è già disponibile, aprono la scheda
  function sistemaScene() {
    $$(".vetrina__azioni").forEach((box) => {
      const b = $("[data-avvisami]", box), p = products.find((x) => x.id === b.dataset.avvisami);
      box.hidden = !p;
      if (p && p.disponibile) { b.textContent = "Scopri"; b.dataset.apri = p.id; delete b.dataset.avvisami; }
    });
    $$("[data-scelta]").forEach((b) => { b.hidden = !products.some((p) => !p.disponibile); });
  }

  // ---------------------------------------------------------------- scheda prodotto
  const dlg = $("#scheda");
  let current = null, opener = null;

  function openProduct(id, from, alModulo, sotto) {
    const p = products.find((x) => x.id === id);
    if (!p || !dlg) return;
    current = p;
    opener = from || null;
    dlg.querySelector(".scheda").classList.toggle("scheda--sportiva", p.line === "sportiva");
    $("#scheda-linea").textContent = p.line === "sportiva" ? "Linea sportiva" : "Linea elegante";
    $("#scheda-nome").textContent = p.name;
    $("#scheda-prezzo").textContent = price(p);
    $("#scheda-descrizione").textContent = p.description || "";
    $("#scheda-colori").replaceChildren(...p.colors.map((c) => h("li", { text: c })));
    $("#scheda-taglie").replaceChildren(...p.sizes.map((t) => h("li", { text: t })));
    $("#scheda-colori").parentElement.hidden = !p.colors.length;
    $("#scheda-taglie").parentElement.hidden = !p.sizes.length;
    const big = $("#scheda-foto");
    const show = (i) => {
      const im = p.images[i];
      if (!im) return;
      big.src = im.src;
      big.alt = im.alt || p.name;
      $$("#scheda-miniature button").forEach((b, j) => b.setAttribute("aria-current", String(i === j)));
    };
    $("#scheda-miniature").replaceChildren(...p.images.map((im, i) => {
      const b = h("button", { type: "button", "aria-label": `Foto ${i + 1}: ${im.alt || p.name}` }, h("img", { src: im.thumb, alt: "", width: 64, height: 64, loading: "lazy" }));
      b.addEventListener("click", () => show(i));
      return b;
    }));
    $("#scheda-miniature").hidden = p.images.length < 2;
    // dalle scene si apre la foto del colore che si stava guardando
    const colore = from && from.dataset ? from.dataset.foto : "";
    show(Math.max(0, colore ? p.images.findIndex((im) => im.src.includes(colore)) : 0));
    $("#scheda-richiedi").hidden = !p.disponibile;
    // in arrivo: le taglie si scelgono nel modulo «Avvisami», non serve ripeterle; un rimando porta al modulo
    if (!p.disponibile) {
      $("#scheda-taglie").parentElement.hidden = true;
      $("#scheda-prezzo").replaceChildren(h("span", { text: "In arrivo" }), " ",
        h("button", { type: "button", class: "scheda__vai", text: "Avvisami", onclick: () => avv.scrollIntoView({ behavior: "smooth", block: "start" }) }));
    }
    prepareGuida(p);
    prepareAvvisami(p);
    dlg.classList.toggle("scheda-sotto", !!sotto && !p.disponibile);   // dalla galleria: solo il modulo, il capo resta sospeso sopra
    dlg.showModal();
    // chi ha premuto «Avvisami» vuole il modulo, non la descrizione
    const corpo = dlg.querySelector(".scheda"), testo = dlg.querySelector(".scheda__testo");
    corpo.scrollTop = testo.scrollTop = 0;
    if (alModulo && !sotto && !p.disponibile) requestAnimationFrame(() => avv.scrollIntoView({ block: "start" }));
  }

  // ---------------------------------------------------------------- guida alle taglie
  // Le misure si scrivono nel pannello (Testi e contatti); la guida compare solo per i capi che ne hanno.
  function prepareGuida(p) {
    const box = $("#scheda-guida");
    if (!box) return;
    const g = settings.guidaTaglie || {}, tab = g[p.category] || {};
    const righe = (p.sizes.length ? p.sizes : Object.keys(tab)).filter((t) => tab[t] && (tab[t].larghezza || tab[t].lunghezza));
    const cm = (v) => (v ? `${String(v).replace(".", ",")} cm` : "—");
    $("#scheda-guida-righe").replaceChildren(...righe.map((t) => h("tr", {}, h("th", { scope: "row", text: t }), h("td", { text: cm(tab[t].larghezza) }), h("td", { text: cm(tab[t].lunghezza) }))));
    $("#scheda-guida-nota").textContent = g.nota || "";
    $("#scheda-guida-nota").hidden = !g.nota;
    box.open = false;
    box.hidden = righe.length === 0;
  }

  // ---------------------------------------------------------------- avvisami
  // Per i capi in arrivo: taglia (e colore, se ce n'è più d'uno) più l'email. Il pannello conta le richieste
  // per capo e taglia e, quando il capo arriva, manda l'email a tutti in una volta.
  const avv = $("#avvisami");
  function prepareAvvisami(p) {
    if (!avv) return;
    avv.hidden = !!p.disponibile;
    if (p.disponibile) return;
    $("#avv-esito").hidden = true;
    $("#avv-nome-capo").textContent = p.name;
    const box = $("#avv-taglie");
    box.replaceChildren(...p.sizes.map((t) => h("label", { class: "scelta" }, h("input", { type: "radio", name: "taglia", value: t }), h("span", { text: t }))));
    $("#avv-taglie-campo").hidden = !p.sizes.length;
    $("#avv-taglie-campo").removeAttribute("aria-invalid");
    const col = $("#avv-colore");
    col.replaceChildren(...(p.colors.length > 1 ? [h("option", { value: "", text: "Indifferente" })] : []), ...p.colors.map((c) => h("option", { value: c, text: c })));
    $("#avv-colore-campo").hidden = p.colors.length < 2;
    avv.email.removeAttribute("aria-invalid");
  }
  if (avv) {
    const started = Date.now();
    const esito = $("#avv-esito");
    const say = (msg, ok) => { esito.textContent = msg; esito.className = `esito ${ok ? "esito--ok" : "esito--errore"}`; esito.hidden = false; esito.scrollIntoView({ block: "nearest" }); };
    avv.addEventListener("change", (e) => { if (e.target.name === "taglia") $("#avv-taglie-campo").removeAttribute("aria-invalid"); });
    avv.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (!current) return;
      const d = Object.fromEntries(new FormData(avv));
      const errors = [];
      avv.email.removeAttribute("aria-invalid");
      if (current.sizes.length && !d.taglia) { errors.push("Scegli la taglia."); $("#avv-taglie-campo").setAttribute("aria-invalid", "true"); }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test((d.email || "").trim())) { errors.push("Controlla l'indirizzo email."); avv.email.setAttribute("aria-invalid", "true"); }
      if (!avv.consenso.checked) errors.push("Serve il consenso per poterti avvisare.");
      if (errors.length) return say(errors.join(" "), false);
      const btn = avv.querySelector('button[type="submit"]');
      btn.disabled = true;
      btn.textContent = "Un attimo…";
      try {
        if (Date.now() - started < 2000) await new Promise((r) => setTimeout(r, 900));
        const res = await fetch("/api/avvisami", {
          method: "POST",
          headers: { "content-type": "application/json", accept: "application/json" },
          body: JSON.stringify({ ...d, email: d.email.trim(), prodottoId: current.id, consenso: true }),
        });
        const out = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(out.errore || "Invio non riuscito.");
        const cosa = [d.taglia && `taglia ${d.taglia}`, d.colore].filter(Boolean).join(", ");
        say(out.gia ? `Eri già in lista${cosa ? ` per ${cosa}` : ""}: ti avviseremo appena arriva.`
          : `Fatto! Ti scriviamo appena ${current.name}${cosa ? ` (${cosa})` : ""} è disponibile. Vuoi anche un'altra taglia? Sceglila e premi di nuovo.`, true);
        avv.querySelectorAll('input[name="taglia"]').forEach((x) => (x.checked = false));
      } catch (err) {
        say(err.message && !/fetch|network|json/i.test(err.message) ? err.message : "Invio non riuscito: controlla la connessione e riprova.", false);
      } finally {
        btn.disabled = false;
        btn.textContent = "Avvisami";
      }
    });
  }

  let sceltaDa = null;
  let inVolo = null;
  function annullaVolo() {
    if (!inVolo) return;
    inVolo = null;
    $("#galleria")?.posa?.();
  }
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") annullaVolo(); });
  async function avvisaCapo(avvisa, da, sala) {
    const richiesta = sala && !matchMedia("(prefers-reduced-motion: reduce)").matches ? {} : null;
    let attesa, sotto = false;
    if (richiesta) {
      inVolo = richiesta;
      try {
        // Il modulo resta disponibile anche se il disegno si ferma.
        const sale = sala.alza?.(avvisa);
        if (sale) sotto = await Promise.race([sale, new Promise((ok) => { attesa = setTimeout(ok, 1400, false); })]);
      } catch {
        sotto = false;
      } finally {
        clearTimeout(attesa);
      }
      if (inVolo !== richiesta) return;
      if (!sotto) sala.posa?.(true);
    }
    await pronto;
    if (inVolo !== richiesta) return;
    inVolo = null;
    openProduct(avvisa.dataset.avvisami, da, true, sotto);
    if (sotto && !dlg.open) sala.posa();
  }
  document.addEventListener("click", (e) => {
    if (inVolo && e.target.closest("button, a")) annullaVolo();
    const a = e.target.closest("[data-apri]");
    if (a) pronto.then(() => openProduct(a.dataset.apri, a));
    const avvisa = e.target.closest("[data-avvisami]");
    if (avvisa) {
      const dentro = avvisa.closest("dialog"), da = dentro ? sceltaDa : avvisa;
      if (dentro) dentro.close();
      avvisaCapo(avvisa, da, !dentro && avvisa.closest(".g-capo") ? $("#galleria") : null);
    }
    const scegli = e.target.closest("[data-scelta]");
    if (scegli) { sceltaDa = scegli; $("#scelta").showModal(); }
    const g = e.target.closest("[data-grande]");
    if (g) {
      const lb = $("#lightbox");
      $("#lightbox-foto").src = g.dataset.grande;
      $("#lightbox-foto").alt = g.dataset.alt;
      lb.showModal();
    }
    const c = e.target.closest("[data-chiudi]");
    if (c) c.closest("dialog").close();
  });
  // link interni: scorrimento morbido solo se la meta è vicina, altrimenti si salta (le scene in mezzo passerebbero a scatti)
  document.addEventListener("click", (e) => {
    const l = e.target.closest('a[href^="#"], a[href^="/#"]');
    if (!l || location.pathname !== "/" || e.metaKey || e.ctrlKey || e.shiftKey) return;
    const meta = document.getElementById(l.getAttribute("href").replace(/^\/?#/, ""));
    if (!meta) return;
    e.preventDefault();
    const lontano = Math.abs(meta.getBoundingClientRect().top) > innerHeight * 1.6;
    meta.scrollIntoView({ behavior: lontano || matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
    history.pushState(null, "", `#${meta.id}`);
    if (!meta.hasAttribute("tabindex")) meta.setAttribute("tabindex", "-1");
    meta.focus({ preventScroll: true });
  });
  $$("dialog").forEach((d) => {
    d.addEventListener("click", (e) => { if (e.target === d) d.close(); });
    d.addEventListener("close", () => { if (d === dlg && !dlg.open && !inVolo) { $("#galleria")?.posa?.(); opener?.focus({ preventScroll: true }); } });
  });

  $("#scheda-richiedi")?.addEventListener("click", () => {
    if (!current) return;
    opener = null;
    dlg.close();
    const form = $("#modulo");
    form.querySelector('input[name="tipo"][value="ordine"]').checked = true;
    form.prodottoId.value = current.id;
    fillColors();
    $("#contatti").scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    setTimeout(() => form.nome.focus({ preventScroll: true }), 500);
  });

  // ---------------------------------------------------------------- modulo
  const form = $("#modulo");
  function fillProducts() {
    if (!form) return;
    const sel = form.prodottoId;
    const keep = sel.value;
    const group = (label, line) => h("optgroup", { label }, products.filter((p) => p.line === line).map((p) => h("option", { value: p.id, text: p.name })));
    sel.replaceChildren(h("option", { value: "", text: "Nessun capo in particolare" }), group("Linea elegante", "elegante"), group("Linea sportiva", "sportiva"));
    if (products.some((p) => p.id === keep)) sel.value = keep;
    fillColors();
  }
  function fillColors() {
    if (!form) return;
    const p = products.find((x) => x.id === form.prodottoId.value);
    const sel = form.colore;
    sel.replaceChildren(h("option", { value: "", text: "—" }), ...(p ? p.colors : []).map((c) => h("option", { value: c, text: c })));
    sel.disabled = !p || !p.colors.length;
    const sizes = p && p.sizes.length ? p.sizes : ["S", "M", "L", "XL", "XXL"];
    const keep = form.taglia.value;
    form.taglia.replaceChildren(h("option", { value: "", text: "—" }), ...sizes.map((t) => h("option", { value: t, text: t })));
    if (sizes.includes(keep)) form.taglia.value = keep;
  }

  if (form) {
    const started = Date.now();
    form.prodottoId.addEventListener("change", fillColors);
    const esito = $("#esito");
    const say = (msg, ok) => {
      esito.textContent = msg;
      esito.className = `esito ${ok ? "esito--ok" : "esito--errore"}`;
      esito.hidden = false;
    };
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      $$("[aria-invalid]", form).forEach((x) => x.removeAttribute("aria-invalid"));
      const d = Object.fromEntries(new FormData(form));
      const tipo = d.tipo;
      const errors = [];
      const bad = (field, msg) => { errors.push(msg); form[field]?.setAttribute?.("aria-invalid", "true"); };
      if (!d.nome || d.nome.trim().length < 2) bad("nome", "Scrivi nome e cognome.");
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(d.email || "")) bad("email", "Controlla l'indirizzo email.");
      if (tipo === "ordine" && !d.prodottoId) bad("prodottoId", "Scegli il capo che ti interessa.");
      if (tipo === "informazioni" && !(d.messaggio || "").trim()) bad("messaggio", "Scrivi la tua domanda nel messaggio.");
      if (!form.consenso.checked) errors.push("Serve il consenso per poterti rispondere.");
      if (errors.length) {
        say(errors.join(" "), false);
        form.querySelector('[aria-invalid="true"]')?.focus();
        return;
      }
      const btn = form.querySelector('button[type="submit"]');
      btn.disabled = true;
      btn.textContent = "Invio in corso…";
      try {
        if (Date.now() - started < 2500) await new Promise((r) => setTimeout(r, 1200));
        const res = await fetch("/api/richieste", {
          method: "POST",
          headers: { "content-type": "application/json", accept: "application/json" },
          body: JSON.stringify({ ...d, quantita: Number(d.quantita || 1), consenso: form.consenso.checked }),
        });
        const out = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(out.errore || "Invio non riuscito.");
        form.reset();
        fillColors();
        say("Grazie! Abbiamo ricevuto la tua richiesta e ti risponderemo al più presto.", true);
      } catch (err) {
        const email = settings.contatti && settings.contatti.email;
        say(`${err.message && !/fetch|network|json/i.test(err.message) ? err.message : "Invio non riuscito: controlla la connessione e riprova."}${email ? ` Puoi anche scriverci a ${email}.` : ""}`, false);
      } finally {
        btn.disabled = false;
        btn.textContent = "Invia";
      }
    });
  }

  // ---------------------------------------------------------------- avvio
  const pronto = load().then((data) => {
    products = (data.products || []).slice().sort((a, b) => a.order - b.order);
    settings = data.settings || {};
    applySettings();
    renderGrids();
    renderScelta();
    sistemaScene();
    fillProducts();
    // link diretto a un capo (es. dall'email «è arrivata»): /#capo-tshirt-lupo apre la sua scheda
    const apriDaLink = () => {
      const m = location.hash.match(/^#capo-([a-z0-9-]+)$/);
      if (m && products.some((p) => p.id === m[1])) {
        const c = document.querySelector(`.card[data-id="${m[1]}"]`);
        if (c) c.scrollIntoView({ block: "center" });
        openProduct(m[1], c && c.querySelector("[data-apri]"));
      }
    };
    apriDaLink();
    addEventListener("hashchange", apriDaLink);
  }).catch(() => {
    applySettings();
  });
})();
