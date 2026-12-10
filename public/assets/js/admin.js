// SEVENFROST · pannello amministrativo
// Tutti i controlli di sicurezza sono sul server: questa pagina mostra solo ciò che l'API consente.
(() => {
  "use strict";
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
    for (const c of children.flat()) if (c !== null && c !== undefined && c !== false) el.append(c);
    return el;
  };
  const SIZES = ["XS", "S", "M", "L", "XL", "XXL", "XXXL", "Taglia unica"];
  const STATI = { nuova: "Nuova", "in-lavorazione": "In lavorazione", completata: "Completata", annullata: "Annullata" };
  const euro = new Intl.NumberFormat("it-IT", { style: "currency", currency: "EUR" });
  const data = (iso) => new Date(iso).toLocaleString("it-IT", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" });

  async function api(path, { method = "GET", body, raw, type } = {}) {
    const headers = { accept: "application/json" };
    let payload;
    if (raw) { payload = raw; headers["content-type"] = type; }
    else if (body !== undefined) { payload = JSON.stringify(body); headers["content-type"] = "application/json"; }
    let res;
    try {
      res = await fetch(path, { method, headers, body: payload, credentials: "same-origin" });
    } catch {
      throw new Error("Connessione non riuscita. Controlla la rete e riprova.");
    }
    const out = (res.headers.get("content-type") || "").includes("json") ? await res.json() : {};
    if (res.status === 401 && !path.startsWith("/api/auth/accesso")) {
      showLogin("La sessione è scaduta: accedi di nuovo.");
      throw new Error(out.errore || "Accesso richiesto.");
    }
    if (!res.ok) throw new Error(out.errore || `Errore ${res.status}`);
    return out;
  }

  const msg = (form, text, ok = false) => {
    const p = $(".messaggio", form);
    if (!p) return;
    p.textContent = text;
    p.classList.toggle("ok", ok);
    p.hidden = !text;
  };
  const notice = (text, error = false) => {
    const a = $("#avviso");
    if (!a) return;
    a.textContent = text;
    a.classList.toggle("errore", error);
    a.hidden = !text;
    clearTimeout(notice.t);
    if (text) notice.t = setTimeout(() => (a.hidden = true), 6000);
  };
  const busy = async (btn, fn) => {
    btn.disabled = true;
    try { return await fn(); } finally { btn.disabled = false; }
  };

  // ================================================================ attivazione
  const fAtt = $("#form-attivazione");
  if (fAtt) {
    fAtt.addEventListener("submit", async (e) => {
      e.preventDefault();
      const d = Object.fromEntries(new FormData(fAtt));
      if (d.password !== d.ripeti) return msg(fAtt, "Le due password non coincidono.");
      await busy(fAtt.querySelector("button"), async () => {
        try {
          const r = await api("/api/auth/attivazione", { method: "POST", body: { token: d.token, nome: d.nome, email: d.email, password: d.password } });
          fAtt.reset();
          msg(fAtt, r.azione === "proprietario-creato" ? "Account del proprietario creato. Ora puoi accedere al pannello." : "Password reimpostata. Ora puoi accedere con la nuova password.", true);
        } catch (err) {
          msg(fAtt, err.message);
        }
      });
    });
    return;
  }

  // ================================================================ accesso
  let me = null;
  function showLogin(text = "") {
    me = null;
    $("#vista-pannello").hidden = true;
    $("#utente").hidden = true;
    $("#vista-accesso").hidden = false;
    msg($("#form-accesso"), text);
    $("#form-accesso input[name=email]").focus();
  }

  async function showPanel(user) {
    me = user;
    $("#vista-accesso").hidden = true;
    $("#vista-pannello").hidden = false;
    $("#utente").hidden = false;
    $("#utente-nome").textContent = `${user.nome || user.email} · ${user.role}`;
    $$("[data-solo-proprietario]").forEach((el) => (el.hidden = user.role !== "proprietario"));
    openTab(location.hash.slice(1) || "attesa");
  }

  $("#form-accesso").addEventListener("submit", async (e) => {
    e.preventDefault();
    const f = e.currentTarget;
    const d = Object.fromEntries(new FormData(f));
    await busy(f.querySelector("button"), async () => {
      try {
        const r = await api("/api/auth/accesso", { method: "POST", body: d });
        f.reset();
        msg(f, "");
        showPanel(r.utente);
      } catch (err) {
        msg(f, err.message);
      }
    });
  });

  $("#esci").addEventListener("click", async () => {
    await api("/api/auth/uscita", { method: "POST" }).catch(() => {});
    showLogin("Sei uscito dal pannello.");
  });

  // ================================================================ schede
  const tabs = ["attesa", "richieste", "prodotti", "contenuti", "account", "backup"];
  const loaders = {};
  function openTab(name) {
    if (!tabs.includes(name) || (name === "backup" && me.role !== "proprietario")) name = "attesa";
    $$(".schede button").forEach((b) => b.setAttribute("aria-current", b.dataset.scheda === name ? "page" : "false"));
    tabs.forEach((t) => ($(`#scheda-${t}`).hidden = t !== name));
    history.replaceState(null, "", `#${name}`);
    notice("");
    loaders[name] && loaders[name]().catch((e) => notice(e.message, true));
  }
  $$(".schede button").forEach((b) => b.addEventListener("click", () => openTab(b.dataset.scheda)));

  // ================================================================ richieste
  let requests = [];
  loaders.richieste = async () => {
    requests = (await api("/api/admin/richieste")).richieste;
    renderRequests();
  };
  function renderRequests() {
    const stato = $("#filtro-stato").value;
    const q = $("#cerca-richieste").value.trim().toLowerCase();
    const nuove = requests.filter((r) => r.stato === "nuova").length;
    $("#conta-nuove").textContent = nuove;
    $("#conta-nuove").hidden = !nuove;
    const list = requests.filter((r) => (!stato || r.stato === stato) &&
      (!q || [r.nome, r.email, r.prodotto, r.messaggio, r.telefono].join(" ").toLowerCase().includes(q)));
    const box = $("#elenco-richieste");
    if (!list.length) return box.replaceChildren(h("p", { class: "vuoto", text: requests.length ? "Nessuna richiesta con questi filtri." : "Ancora nessuna richiesta. Quando un cliente compila il modulo del sito, la trovi qui." }));
    box.replaceChildren(...list.map(requestCard));
  }
  function requestCard(r) {
    const sel = h("select", { "aria-label": "Stato della richiesta" }, Object.entries(STATI).map(([v, t]) => h("option", { value: v, text: t })));
    sel.value = r.stato;
    const note = h("textarea", { rows: 2, maxlength: 2000, placeholder: "Note interne (non visibili al cliente)", "aria-label": "Note interne" });
    note.value = r.note || "";
    const save = async (patch, btn) => {
      try {
        const out = await api(`/api/admin/richieste/${r.id}`, { method: "PATCH", body: patch });
        Object.assign(r, out.richiesta);
        renderRequests();
        notice("Richiesta aggiornata.");
      } catch (e) { notice(e.message, true); }
    };
    sel.addEventListener("change", () => save({ stato: sel.value }));
    const dettagli = [
      r.prodotto && `Capo: ${r.prodotto}`, r.colore && `Colore: ${r.colore}`, r.taglia && `Taglia: ${r.taglia}`,
      r.tipo === "ordine" && `Quantità: ${r.quantita}`,
    ].filter(Boolean);
    return h("article", { class: "richiesta", "data-stato": r.stato },
      h("div", { class: "richiesta__testa" },
        h("div", {}, h("span", { class: `etichetta ${r.tipo === "ordine" ? "etichetta--ordine" : ""}`, text: r.tipo }), " ", h("strong", { text: r.nome })),
        h("span", { class: "richiesta__data", text: `${data(r.createdAt)} · ${STATI[r.stato] || r.stato}` })),
      h("div", { class: "richiesta__dati" },
        h("a", { href: `mailto:${r.email}`, text: r.email }),
        r.telefono ? h("a", { href: `tel:${r.telefono.replace(/[^+0-9]/g, "")}`, text: r.telefono }) : null,
        dettagli.map((d) => h("span", { text: d }))),
      r.messaggio ? h("p", { class: "richiesta__messaggio", text: r.messaggio }) : null,
      h("div", { class: "richiesta__azioni" },
        h("label", {}, "Stato", sel),
        h("label", {}, "Note", note),
        h("div", { class: "riga" },
          h("button", { class: "btn btn--secondario btn--piccolo", type: "button", text: "Salva note", onclick: () => save({ note: note.value }) }),
          h("button", { class: "btn btn--pericolo btn--piccolo", type: "button", text: "Elimina", onclick: async () => {
            if (!confirm(`Eliminare definitivamente la richiesta di ${r.nome}?`)) return;
            try {
              await api(`/api/admin/richieste/${r.id}`, { method: "DELETE" });
              requests = requests.filter((x) => x.id !== r.id);
              renderRequests();
              notice("Richiesta eliminata.");
            } catch (e) { notice(e.message, true); }
          } }))));
  }
  $("#filtro-stato").addEventListener("change", renderRequests);
  $("#cerca-richieste").addEventListener("input", renderRequests);
  $("#aggiorna-richieste").addEventListener("click", () => loaders.richieste().catch((e) => notice(e.message, true)));
  $("#form-pulizia").addEventListener("submit", async (e) => {
    e.preventDefault();
    const prima = e.currentTarget.prima.value;
    if (!prima || !confirm(`Eliminare tutte le richieste ricevute prima del ${new Date(prima).toLocaleDateString("it-IT")}?`)) return;
    try {
      const r = await api("/api/admin/richieste/pulizia", { method: "POST", body: { prima } });
      notice(`Eliminate ${r.eliminate} richieste.`);
      loaders.richieste();
    } catch (err) { notice(err.message, true); }
  });

  // ================================================================ lista d'attesa
  let avvisi = [], catalogo = [];
  const ORDINE_TAGLIE = (t) => { const i = SIZES.indexOf(t); return i < 0 ? 99 : i; };
  loaders.attesa = async () => {
    const [a, p] = await Promise.all([api("/api/admin/avvisi"), api("/api/admin/prodotti")]);
    avvisi = a.avvisi;
    catalogo = p.products;
    $("#email-spenta").hidden = a.emailAttiva;
    renderAttesa();
  };
  const contaPer = (list, key) => {
    const m = new Map();
    for (const e of list) { const k = e[key] || (key === "colore" ? "Indifferente" : "—"); m.set(k, (m.get(k) || 0) + 1); }
    return m;
  };
  function renderAttesa() {
    const attesa = avvisi.filter((e) => !e.avvisatoIl);
    const persone = new Set(attesa.map((e) => e.email)).size;
    $("#conta-attesa").textContent = attesa.length;
    $("#conta-attesa").hidden = !attesa.length;
    const capi = new Map();
    for (const e of avvisi) { if (!capi.has(e.prodottoId)) capi.set(e.prodottoId, []); capi.get(e.prodottoId).push(e); }
    const taglieTot = contaPer(attesa, "taglia");
    $("#riepilogo-attesa").replaceChildren(
      h("div", { class: "numero" }, h("strong", { text: attesa.length }), h("span", { text: attesa.length === 1 ? "richiesta in attesa" : "richieste in attesa" })),
      h("div", { class: "numero" }, h("strong", { text: persone }), h("span", { text: persone === 1 ? "persona" : "persone diverse" })),
      h("div", { class: "numero" }, h("strong", { text: [...capi.values()].filter((l) => l.some((e) => !e.avvisatoIl)).length }), h("span", { text: "capi richiesti" })),
      ...(taglieTot.size ? [h("div", { class: "numero numero--taglie" }, h("span", { text: "Taglie, in tutto" }), barre(taglieTot))] : []));
    const box = $("#capi-attesa");
    if (!capi.size) {
      box.replaceChildren(h("p", { class: "vuoto", text: "Ancora nessuno in lista. Quando qualcuno preme «Avvisami» su un capo, lo trovi qui con la taglia scelta." }));
    } else {
      const righe = [...capi.entries()].map(([id, list]) => ({ id, list, attesa: list.filter((e) => !e.avvisatoIl), p: catalogo.find((x) => x.id === id) }))
        .sort((a, b) => b.attesa.length - a.attesa.length || a.list[0].prodotto.localeCompare(b.list[0].prodotto, "it"));
      box.replaceChildren(...righe.map(capoAttesa));
    }
    renderIscritti();
  }
  const larga = (el, pc) => { el.style.width = `${pc}%`; return el; }; // CSSOM: ammesso dalla Content-Security-Policy
  function barre(mappa, ordina = true) {
    const voci = [...mappa.entries()].sort((a, b) => (ordina ? ORDINE_TAGLIE(a[0]) - ORDINE_TAGLIE(b[0]) : b[1] - a[1]));
    const max = Math.max(...voci.map((v) => v[1]), 1);
    return h("div", { class: "barre" }, voci.map(([k, n]) => h("div", { class: "barra" },
      h("span", { class: "barra__nome", text: k }), h("span", { class: "barra__linea" }, larga(h("i"), Math.max(6, (n / max) * 100))), h("strong", { text: n }))));
  }
  function capoAttesa({ id, list, attesa, p }) {
    const nome = (p && p.name) || list[0].prodotto;
    const avvisati = list.length - attesa.length;
    const nota = h("textarea", { rows: 2, maxlength: 600, placeholder: "Facoltativo: una riga in più nell'email (es. «Solo 30 pezzi numerati»)", "aria-label": "Messaggio aggiuntivo nell'email" });
    const colori = contaPer(attesa, "colore");
    const stato = !p ? "Prodotto eliminato" : p.disponibile ? "Disponibile sul sito" : "In arrivo";
    const prezzo = p && p.price != null ? euro.format(p.price) : "senza prezzo";
    const invia = async (btn) => {
      if (!p) return;
      if (p.price == null && !confirm(`«${nome}» non ha ancora un prezzo: l'email partirà senza prezzo. Continuare?`)) return;
      if (!confirm(`Mandare l'email «è arrivato» a ${attesa.length} ${attesa.length === 1 ? "persona" : "persone"} per «${nome}»?\nIl capo diventerà ordinabile sul sito.`)) return;
      await busy(btn, async () => {
        try {
          const r = await api("/api/admin/avvisi/invia", { method: "POST", body: { prodottoId: id, nota: nota.value } });
          notice(r.ok ? `Email inviate: ${r.inviate}. «${nome}» ora è disponibile sul sito.` : `Inviate ${r.inviate}, non inviate ${r.mancanti}: ${r.errore}. Riprova più tardi: chi ha già ricevuto l'email non la riceve due volte.`, !r.ok);
          await loaders.attesa();
        } catch (e) { notice(e.message, true); }
      });
    };
    const prova = async (btn) => {
      await busy(btn, async () => {
        try {
          const r = await api("/api/admin/avvisi/prova", { method: "POST", body: { prodottoId: id, nota: nota.value } });
          notice(`Email di prova inviata a ${r.a}: controlla la posta.`);
        } catch (e) { notice(e.message, true); }
      });
    };
    const foto = p && p.images[0];
    return h("article", { class: `capo-attesa${attesa.length ? "" : " capo-attesa--fatto"}` },
      h("div", { class: "capo-attesa__testa" },
        foto ? h("img", { src: foto.thumb, alt: "", width: 64, height: 64, loading: "lazy" }) : h("span", { class: "capo-attesa__vuota" }),
        h("div", {}, h("strong", { class: "capo-attesa__nome", text: nome }), h("span", { class: "capo-attesa__meta", text: `${stato} · ${prezzo}${avvisati ? ` · già avvisati: ${avvisati}` : ""}` })),
        h("div", { class: "capo-attesa__numero" }, h("strong", { text: attesa.length }), h("span", { text: "in attesa" }))),
      attesa.length ? h("div", { class: "capo-attesa__dati" },
        h("div", {}, h("span", { class: "etichetta-piccola", text: "Taglie" }), barre(contaPer(attesa, "taglia"))),
        colori.size > 1 || !colori.has("Indifferente") ? h("div", {}, h("span", { class: "etichetta-piccola", text: "Colori" }), barre(colori, false)) : null) : null,
      attesa.length && p ? h("div", { class: "capo-attesa__azioni" },
        nota,
        h("div", { class: "riga" },
          h("button", { class: "btn", type: "button", text: `È arrivato: avvisa tutti (${attesa.length})`, onclick: (e) => invia(e.currentTarget) }),
          h("button", { class: "btn btn--secondario", type: "button", text: "Email di prova a me", onclick: (e) => prova(e.currentTarget) }))) : null);
  }
  function renderIscritti() {
    const q = $("#cerca-attesa").value.trim().toLowerCase();
    const list = avvisi.filter((e) => !q || [e.email, e.nome, e.social, e.prodotto, e.taglia, e.colore].join(" ").toLowerCase().includes(q));
    const box = $("#elenco-attesa");
    if (!list.length) return box.replaceChildren(h("p", { class: "vuoto", text: avvisi.length ? "Nessuna iscrizione con questa ricerca." : "Nessuna iscrizione." }));
    box.replaceChildren(...list.map((e) => h("div", { class: "iscritto" },
      h("div", {},
        h("strong", { text: e.prodotto }), " ",
        h("span", { class: "iscritto__det", text: [e.taglia && `taglia ${e.taglia}`, e.colore].filter(Boolean).join(" · ") })),
      h("div", { class: "iscritto__chi" },
        h("a", { href: `mailto:${e.email}`, text: e.email }),
        e.nome ? h("span", { text: e.nome }) : null,
        e.social ? h("span", { text: e.social }) : null),
      h("div", { class: "iscritto__piede" },
        h("span", { class: "richiesta__data", text: `${data(e.createdAt)}${e.avvisatoIl ? ` · avvisato il ${data(e.avvisatoIl)}` : " · in attesa"}` }),
        h("button", { class: "btn btn--pericolo btn--piccolo", type: "button", text: "Elimina", onclick: async () => {
          if (!confirm(`Togliere ${e.email} dalla lista di «${e.prodotto}»?`)) return;
          try {
            await api(`/api/admin/avvisi/${e.id}`, { method: "DELETE" });
            avvisi = avvisi.filter((x) => x.id !== e.id);
            renderAttesa();
            notice("Iscrizione eliminata.");
          } catch (err) { notice(err.message, true); }
        } })))));
  }
  $("#cerca-attesa").addEventListener("input", renderIscritti);
  $("#aggiorna-attesa").addEventListener("click", () => loaders.attesa().catch((e) => notice(e.message, true)));
  $("#excel-attesa").addEventListener("click", async (ev) => {
    await busy(ev.currentTarget, async () => {
      try {
        const res = await fetch("/api/admin/avvisi/excel", { credentials: "same-origin" });
        if (!res.ok) throw new Error((await res.json().catch(() => ({}))).errore || "Download non riuscito.");
        const a = h("a", { href: URL.createObjectURL(await res.blob()), download: `sevenfrost-lista-attesa-${new Date().toISOString().slice(0, 10)}.csv` });
        document.body.append(a);
        a.click();
        a.remove();
        notice("File scaricato: aprilo con Excel, Numbers o Google Fogli.");
      } catch (err) { notice(err.message, true); }
    });
  });
  $("#pulizia-attesa").addEventListener("click", async () => {
    if (!confirm("Togliere dalla lista tutte le persone già avvisate?")) return;
    try {
      const r = await api("/api/admin/avvisi/pulizia", { method: "POST", body: {} });
      notice(`Tolte ${r.eliminate} iscrizioni già avvisate.`);
      loaders.attesa();
    } catch (err) { notice(err.message, true); }
  });

  // ================================================================ prodotti
  let products = [];
  let editing = null; // id, or "" for a new product
  let photos = [];
  loaders.prodotti = async () => {
    products = (await api("/api/admin/prodotti")).products;
    renderProducts();
  };
  function renderProducts() {
    const line = $("#filtro-linea").value;
    const list = products.filter((p) => !line || p.line === line);
    const box = $("#elenco-prodotti");
    if (!list.length) return box.replaceChildren(h("p", { class: "vuoto", text: "Nessun prodotto." }));
    box.replaceChildren(...list.map((p) => h("div", { class: "prodotto" },
      p.images[0] ? h("img", { src: p.images[0].thumb, alt: "", width: 64, height: 64, loading: "lazy" }) : h("img", { alt: "", src: "data:," }),
      h("div", {},
        h("div", { class: "prodotto__nome" }, p.name, p.visible ? null : h("span", { class: "nascosto", text: "nascosto" })),
        h("div", { class: "prodotto__meta", text: `${p.line === "elegante" ? "Elegante" : "Sportiva"} · ${p.category} · ${p.disponibile ? "disponibile" : "in arrivo"} · ${p.price == null ? "senza prezzo" : euro.format(p.price)}${p.featured ? " · in evidenza" : ""}` })),
      h("div", { class: "prodotto__azioni" },
        h("button", { class: "btn btn--secondario btn--piccolo", type: "button", text: p.visible ? "Nascondi" : "Mostra", onclick: () => quickSave(p, { visible: !p.visible }) }),
        h("button", { class: "btn btn--piccolo", type: "button", text: "Modifica", onclick: () => edit(p) }),
        h("button", { class: "btn btn--pericolo btn--piccolo", type: "button", text: "Elimina", onclick: () => removeProduct(p) })))));
  }
  async function quickSave(p, patch) {
    try {
      const out = await api(`/api/admin/prodotti/${p.id}`, { method: "PUT", body: { ...p, ...patch } });
      Object.assign(p, out.product);
      renderProducts();
      notice(`«${p.name}» ${p.visible ? "è visibile" : "è nascosto"} sul sito.`);
    } catch (e) { notice(e.message, true); }
  }
  async function removeProduct(p) {
    if (!confirm(`Eliminare «${p.name}»? Le foto caricate restano nell'archivio.`)) return;
    try {
      await api(`/api/admin/prodotti/${p.id}`, { method: "DELETE" });
      products = products.filter((x) => x.id !== p.id);
      renderProducts();
      notice("Prodotto eliminato.");
    } catch (e) { notice(e.message, true); }
  }
  $("#filtro-linea").addEventListener("change", renderProducts);
  $("#scarica-shopify").addEventListener("click", async (ev) => {
    await busy(ev.currentTarget, async () => {
      try {
        const res = await fetch("/api/admin/shopify", { credentials: "same-origin" });
        if (!res.ok) throw new Error((await res.json().catch(() => ({}))).errore || "Download non riuscito.");
        const a = h("a", { href: URL.createObjectURL(await res.blob()), download: `sevenfrost-catalogo-shopify-${new Date().toISOString().slice(0, 10)}.csv` });
        document.body.append(a);
        a.click();
        a.remove();
        notice("Catalogo scaricato: su Shopify vai in Prodotti → Importa e scegli questo file.");
      } catch (err) { notice(err.message, true); }
    });
  });

  const fP = $("#form-prodotto");
  $("#taglie").replaceChildren(...SIZES.map((t) => h("label", { class: "spunta" }, h("input", { type: "checkbox", name: "sizes", value: t }), t)));

  function edit(p) {
    editing = p ? p.id : "";
    fP.reset();
    msg(fP, "");
    $("#titolo-editor").textContent = p ? `Modifica «${p.name}»` : "Nuovo prodotto";
    const v = p || { name: "", price: null, line: "elegante", category: "t-shirt", description: "", colors: [], sizes: ["S", "M", "L", "XL", "XXL"], visible: true, featured: false, order: products.length, images: [] };
    fP.name.value = v.name;
    fP.price.value = v.price == null ? "" : String(v.price).replace(".", ",");
    fP.line.value = v.line;
    fP.category.value = v.category;
    fP.description.value = v.description || "";
    fP.colors.value = v.colors.join(", ");
    $$('input[name="sizes"]', fP).forEach((c) => (c.checked = v.sizes.includes(c.value)));
    fP.visible.checked = v.visible;
    fP.featured.checked = v.featured;
    fP.disponibile.checked = !!v.disponibile;
    fP.order.value = v.order;
    photos = v.images.map((im) => ({ ...im }));
    renderPhotos();
    $("#archivio-foto").hidden = true;
    fP.hidden = false;
    fP.scrollIntoView({ behavior: "smooth", block: "start" });
    fP.name.focus({ preventScroll: true });
  }
  $("#nuovo-prodotto").addEventListener("click", () => edit(null));
  $("#annulla-prodotto").addEventListener("click", () => { fP.hidden = true; editing = null; });

  function renderPhotos() {
    const box = $("#foto-prodotto");
    if (!photos.length) return box.replaceChildren(h("p", { class: "aiuto", text: "Nessuna foto: caricane una o scegline una esistente." }));
    box.replaceChildren(...photos.map((im, i) => {
      const alt = h("input", { value: im.alt || "", maxlength: 160, placeholder: "Descrizione della foto (per chi non vede e per Google)", "aria-label": `Descrizione della foto ${i + 1}` });
      alt.addEventListener("input", () => (im.alt = alt.value));
      const move = (d) => { const j = i + d; if (j < 0 || j >= photos.length) return; [photos[i], photos[j]] = [photos[j], photos[i]]; renderPhotos(); };
      return h("div", { class: "foto-voce" },
        h("img", { src: im.thumb || im.src, alt: "", width: 72, height: 72 }),
        alt,
        h("div", { class: "comandi" },
          h("button", { class: "btn btn--secondario btn--piccolo", type: "button", "aria-label": "Sposta su", text: "↑", onclick: () => move(-1) }),
          h("button", { class: "btn btn--secondario btn--piccolo", type: "button", "aria-label": "Sposta giù", text: "↓", onclick: () => move(1) }),
          h("button", { class: "btn btn--pericolo btn--piccolo", type: "button", "aria-label": "Togli la foto", text: "×", onclick: () => { photos.splice(i, 1); renderPhotos(); } })));
    }));
  }

  // shrink photos on the device before uploading: max 1600 px, WebP (JPEG if WebP is not available)
  async function shrink(file) {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, 1600 / Math.max(bitmap.width, bitmap.height));
    const c = document.createElement("canvas");
    c.width = Math.round(bitmap.width * scale);
    c.height = Math.round(bitmap.height * scale);
    c.getContext("2d").drawImage(bitmap, 0, 0, c.width, c.height);
    const blob = await new Promise((r) => c.toBlob(r, "image/webp", 0.86));
    if (blob && blob.type === "image/webp") return blob;
    return new Promise((r) => c.toBlob(r, "image/jpeg", 0.88));
  }
  $("#carica-foto").addEventListener("change", async (e) => {
    const files = [...e.target.files];
    e.target.value = "";
    for (const f of files) {
      try {
        notice(`Carico «${f.name}»…`);
        const blob = await shrink(f);
        const r = await api(`/api/admin/media?nome=${encodeURIComponent(f.name.slice(0, 100))}`, { method: "POST", raw: blob, type: blob.type });
        photos.push({ src: r.url, thumb: r.url, alt: "" });
        renderPhotos();
        notice(`Foto «${f.name}» caricata. Ricordati di salvare il prodotto.`);
      } catch (err) { notice(`«${f.name}»: ${err.message}`, true); }
    }
  });
  $("#scegli-foto").addEventListener("click", async () => {
    const box = $("#archivio-foto");
    if (!box.hidden) { box.hidden = true; return; }
    try {
      const [seed, media] = await Promise.all([
        fetch("/data/catalogo-iniziale.json").then((r) => r.json()).catch(() => ({ products: [] })),
        api("/api/admin/media"),
      ]);
      const all = [];
      const seen = new Set();
      for (const p of [...products, ...seed.products]) for (const im of p.images) if (!seen.has(im.src)) { seen.add(im.src); all.push(im); }
      for (const m of media.media) if (!seen.has(m.url)) { seen.add(m.url); all.push({ src: m.url, thumb: m.url, alt: "" }); }
      box.replaceChildren(...all.map((im) => h("button", { type: "button", title: im.alt || "Foto", onclick: () => { photos.push({ ...im }); renderPhotos(); } },
        h("img", { src: im.thumb, alt: im.alt || "", loading: "lazy", width: 88, height: 88 }))));
      box.hidden = false;
    } catch (err) { notice(err.message, true); }
  });

  fP.addEventListener("submit", async (e) => {
    e.preventDefault();
    const body = {
      name: fP.name.value, price: fP.price.value.trim(), line: fP.line.value, category: fP.category.value,
      description: fP.description.value, colors: fP.colors.value.split(",").map((s) => s.trim()).filter(Boolean),
      sizes: $$('input[name="sizes"]:checked', fP).map((c) => c.value), visible: fP.visible.checked,
      featured: fP.featured.checked, disponibile: fP.disponibile.checked, order: fP.order.value, images: photos,
    };
    await busy(fP.querySelector('button[type="submit"]'), async () => {
      try {
        const out = editing
          ? await api(`/api/admin/prodotti/${editing}`, { method: "PUT", body })
          : await api("/api/admin/prodotti", { method: "POST", body });
        const i = products.findIndex((x) => x.id === out.product.id);
        if (i >= 0) products[i] = out.product; else products.push(out.product);
        products.sort((a, b) => a.order - b.order);
        renderProducts();
        fP.hidden = true;
        editing = null;
        notice(`«${out.product.name}» salvato.`);
      } catch (err) { msg(fP, err.message); }
    });
  });

  // ================================================================ testi e contatti
  const fC = $("#form-contenuti");
  loaders.contenuti = async () => {
    const s = (await api("/api/admin/contenuti")).settings;
    $$("[name]", fC).forEach((el) => {
      el.value = el.name.split(".").reduce((o, k) => (o ? o[k] : ""), s) || "";
    });
    msg(fC, "");
  };
  fC.addEventListener("submit", async (e) => {
    e.preventDefault();
    const body = {};
    $$("[name]", fC).forEach((el) => {
      const keys = el.name.split(".");
      let o = body;
      keys.slice(0, -1).forEach((k) => (o = o[k] = o[k] || {}));
      o[keys.at(-1)] = el.value;
    });
    await busy(fC.querySelector("button"), async () => {
      try {
        await api("/api/admin/contenuti", { method: "PUT", body });
        msg(fC, "Salvato. Il sito mostra subito i nuovi testi.", true);
      } catch (err) { msg(fC, err.message); }
    });
  });

  // ================================================================ account
  loaders.account = async () => {
    if (me.role !== "proprietario") return;
    const users = (await api("/api/admin/utenti")).utenti;
    $("#elenco-utenti").replaceChildren(...users.map((u) => h("div", { class: "utente-voce" },
      h("div", {}, h("strong", { text: u.nome || u.email }), h("div", { class: "aiuto", text: `${u.email} · ${u.role}` })),
      u.email === me.email ? h("span", { class: "aiuto", text: "sei tu" }) :
        h("button", { class: "btn btn--pericolo btn--piccolo", type: "button", text: "Rimuovi", onclick: async () => {
          if (!confirm(`Togliere l'accesso a ${u.email}?`)) return;
          try { await api("/api/admin/utenti", { method: "DELETE", body: { email: u.email } }); loaders.account(); notice("Accesso rimosso."); }
          catch (err) { notice(err.message, true); }
        } }))));
  };
  $("#form-password").addEventListener("submit", async (e) => {
    e.preventDefault();
    const f = e.currentTarget;
    await busy(f.querySelector("button"), async () => {
      try {
        await api("/api/auth/password", { method: "POST", body: Object.fromEntries(new FormData(f)) });
        f.reset();
        msg(f, "Password cambiata. Le altre sessioni aperte sono state chiuse.", true);
      } catch (err) { msg(f, err.message); }
    });
  });
  $("#form-utente").addEventListener("submit", async (e) => {
    e.preventDefault();
    const f = e.currentTarget;
    await busy(f.querySelector("button"), async () => {
      try {
        await api("/api/admin/utenti", { method: "POST", body: Object.fromEntries(new FormData(f)) });
        f.reset();
        msg(f, "Accesso creato.", true);
        loaders.account();
      } catch (err) { msg(f, err.message); }
    });
  });

  // ================================================================ backup
  loaders.backup = async () => {};
  $("#scarica-backup").addEventListener("click", async (e) => {
    await busy(e.currentTarget, async () => {
      try {
        const res = await fetch("/api/admin/backup", { credentials: "same-origin" });
        if (!res.ok) throw new Error((await res.json().catch(() => ({}))).errore || "Backup non riuscito.");
        const blob = await res.blob();
        const a = h("a", { href: URL.createObjectURL(blob), download: `sevenfrost-backup-${new Date().toISOString().slice(0, 10)}.json` });
        document.body.append(a);
        a.click();
        a.remove();
        notice("Backup scaricato.");
      } catch (err) { notice(err.message, true); }
    });
  });
  $("#form-ripristino").addEventListener("submit", async (e) => {
    e.preventDefault();
    const f = e.currentTarget;
    const file = f.file.files[0];
    if (!file) return msg(f, "Scegli il file del backup.");
    if (!confirm("Sostituire prodotti, testi e contatti con quelli del backup?")) return;
    await busy(f.querySelector("button"), async () => {
      try {
        const body = JSON.parse(await file.text());
        const r = await api("/api/admin/ripristino", { method: "POST", body });
        msg(f, `Ripristino completato: ${r.prodotti} prodotti, ${r.richiesteRipristinate} richieste aggiunte.`, true);
      } catch (err) { msg(f, err instanceof SyntaxError ? "Il file non è un backup valido." : err.message); }
    });
  });

  // ================================================================ avvio
  api("/api/auth/io").then((r) => (r.utente ? showPanel(r.utente) : showLogin())).catch(() => showLogin());
})();
