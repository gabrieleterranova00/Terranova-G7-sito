// TERRANOVA · the site's API (one Netlify Function for every /api/* address).
import crypto from "node:crypto";
import { json, errorResponse, readJSON, HttpError, checkOrigin, clientIp } from "../lib/http.mjs";
import * as V from "../lib/validate.mjs";
import * as A from "../lib/auth.mjs";
import * as D from "../lib/data.mjs";
import { store } from "../lib/store.mjs";

export const config = { path: "/api/*" };

const MAX_UPLOAD = 5 * 1024 * 1024;
const IMAGE_TYPES = {
  "image/jpeg": { ext: "jpg", magic: (b) => b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff },
  "image/png": { ext: "png", magic: (b) => b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47 },
  "image/webp": { ext: "webp", magic: (b) => String.fromCharCode(...b.slice(0, 4)) === "RIFF" && String.fromCharCode(...b.slice(8, 12)) === "WEBP" },
};
const CONTENT_BY_EXT = { jpg: "image/jpeg", png: "image/png", webp: "image/webp" };

const publicSettings = (s) => ({
  heroElegante: s.heroElegante, heroSportiva: s.heroSportiva, chiSiamo: s.chiSiamo, ordini: s.ordini,
  contatti: s.contatti, orari: s.orari, avviso: s.avviso, titolare: s.titolare || "", guidaTaglie: s.guidaTaglie || null,
});

// ------------------------------------------------------------------ routes
const routes = [];
const route = (method, pattern, handler) => routes.push({ method, re: new RegExp(`^${pattern}$`), handler });

// public
route("GET", "/api/catalogo", async () => {
  const [products, settings] = await Promise.all([D.getProducts(), D.getSettings()]);
  return json({ products: products.filter((p) => p.visible), settings: publicSettings(settings) }, 200,
    { "cache-control": "public, max-age=0, s-maxage=30, must-revalidate" });
});

route("POST", "/api/richieste", async (req, ctx) => {
  checkOrigin(req, { required: false });
  const ip = clientIp(req, ctx);
  await A.rateLimit("richieste", ip, 6, 3600_000);
  const body = await readJSON(req, 20_000);
  const r = V.customerRequest(body, await D.getProducts());
  const rec = await D.addRequest(r);
  await notify(rec).catch((e) => console.error("[notifica]", e.message));
  return json({ ok: true, id: rec.id }, 201);
});

route("GET", "/api/media/(img-[a-z0-9-]+\\.(?:jpg|png|webp))", async (req, ctx, m) => {
  const f = await (await store("terranova-media")).getBinary(m[1]);
  if (!f) throw new HttpError(404, "Immagine non trovata.");
  return new Response(f.data, {
    headers: {
      "content-type": f.metadata.contentType || CONTENT_BY_EXT[m[1].split(".").pop()],
      "cache-control": "public, max-age=31536000, immutable",
      "x-content-type-options": "nosniff",
      "content-security-policy": "default-src 'none'; style-src 'unsafe-inline'; sandbox",
    },
  });
});

// sign in, sign out, first activation and recovery
route("POST", "/api/auth/accesso", async (req, ctx) => {
  checkOrigin(req);
  const body = await readJSON(req, 5_000);
  const email = A.normEmail(body.email);
  const ip = clientIp(req, ctx);
  const limiter = `${ip}|${email}`;
  await A.rateLimit("accesso", limiter, 8, 15 * 60_000, { count: false });
  await A.rateLimit("accesso-ip", ip, 40, 15 * 60_000, { count: false });
  const user = email ? await A.getUser(email) : null;
  const ok = user && !user.disabled && (await A.verifyPassword(String(body.password || ""), user.passwordHash));
  if (!ok) {
    await A.rateLimit("accesso", limiter, 8, 15 * 60_000);
    await A.rateLimit("accesso-ip", ip, 40, 15 * 60_000);
    if (!user) await A.verifyPassword("x", "scrypt$16384$8$1$AAAAAAAAAAAAAAAAAAAAAA==$" + "A".repeat(86)); // same time with or without account
    throw new HttpError(401, "Email o password non corretti.");
  }
  await A.clearRateLimit("accesso", limiter);
  user.lastLogin = new Date().toISOString();
  await A.saveUser(user);
  const token = await A.createSession(user);
  return json({ ok: true, utente: A.publicUser(user) }, 200, { "set-cookie": A.sessionCookie(token) });
});

route("POST", "/api/auth/uscita", async (req) => {
  checkOrigin(req);
  await A.destroySession(req);
  return json({ ok: true }, 200, { "set-cookie": A.sessionCookie("", 0) });
});

route("GET", "/api/auth/io", async (req) => {
  try {
    return json({ utente: A.publicUser(await A.requireUser(req)) });
  } catch (e) {
    if (e instanceof HttpError && e.status === 401) return json({ utente: null });
    throw e;
  }
});

// Activation of the owner's account, and password recovery, with the token kept in the Netlify settings.
route("POST", "/api/auth/attivazione", async (req, ctx) => {
  checkOrigin(req);
  const expected = process.env.ADMIN_SETUP_TOKEN || "";
  if (expected.length < 20) throw new HttpError(403, "Attivazione non abilitata: imposta ADMIN_SETUP_TOKEN (almeno 20 caratteri) nelle variabili di ambiente di Netlify.");
  await A.rateLimit("attivazione", clientIp(req, ctx), 6, 15 * 60_000);
  const body = await readJSON(req, 5_000);
  if (!A.tokenMatches(String(body.token || ""), expected)) throw new HttpError(403, "Codice di attivazione non corretto.");
  const email = V.email(body.email);
  A.checkPasswordStrength(body.password);
  const users = await A.listUsers();
  const existing = users.find((u) => A.normEmail(u.email) === email);
  if (existing) {
    existing.passwordHash = await A.hashPassword(body.password);
    existing.disabled = false;
    existing.updatedAt = new Date().toISOString();
    await A.saveUser(existing);
    await A.destroyAllSessions(email);
    return json({ ok: true, azione: "password-reimpostata" });
  }
  if (users.some((u) => u.role === "proprietario")) {
    throw new HttpError(409, "Esiste già un proprietario. Per aggiungere collaboratori entra nel pannello; per recuperare l'accesso usa l'email di un account esistente.");
  }
  await A.saveUser({
    email, nome: V.text(body.nome, "nome", { max: 80 }), role: "proprietario",
    passwordHash: await A.hashPassword(body.password), createdAt: new Date().toISOString(),
  });
  return json({ ok: true, azione: "proprietario-creato" }, 201);
});

route("POST", "/api/auth/password", async (req) => {
  checkOrigin(req);
  const user = await A.requireUser(req);
  const body = await readJSON(req, 5_000);
  if (!(await A.verifyPassword(String(body.attuale || ""), user.passwordHash))) throw new HttpError(400, "La password attuale non è corretta.");
  A.checkPasswordStrength(body.nuova);
  user.passwordHash = await A.hashPassword(body.nuova);
  user.updatedAt = new Date().toISOString();
  await A.saveUser(user);
  await A.destroyAllSessions(user.email);
  const token = await A.createSession(user);
  return json({ ok: true }, 200, { "set-cookie": A.sessionCookie(token) });
});

// ------------------------------------------------------------------ admin: products
route("GET", "/api/admin/prodotti", async (req) => {
  await A.requireUser(req);
  return json({ products: await D.getProducts() });
});

route("POST", "/api/admin/prodotti", async (req) => {
  checkOrigin(req);
  await A.requireUser(req);
  const products = await D.getProducts();
  const p = V.product(await readJSON(req));
  let id = p.id, n = 2;
  while (products.some((x) => x.id === id)) id = `${p.id}-${n++}`;
  p.id = id;
  p.updatedAt = new Date().toISOString();
  products.push(p);
  await D.saveProducts(products);
  return json({ ok: true, product: p }, 201);
});

route("PUT", "/api/admin/prodotti/([a-z0-9-]{1,80})", async (req, ctx, m) => {
  checkOrigin(req);
  await A.requireUser(req);
  const products = await D.getProducts();
  const i = products.findIndex((x) => x.id === m[1]);
  if (i < 0) throw new HttpError(404, "Prodotto non trovato.");
  const p = V.product(await readJSON(req), { id: m[1] });
  p.updatedAt = new Date().toISOString();
  products[i] = p;
  await D.saveProducts(products);
  return json({ ok: true, product: p });
});

route("DELETE", "/api/admin/prodotti/([a-z0-9-]{1,80})", async (req, ctx, m) => {
  checkOrigin(req);
  await A.requireUser(req);
  const products = await D.getProducts();
  const next = products.filter((x) => x.id !== m[1]);
  if (next.length === products.length) throw new HttpError(404, "Prodotto non trovato.");
  await D.saveProducts(next);
  return json({ ok: true });
});

// Catalogo nel formato di importazione di Shopify (Prodotti → Importa). Sempre aggiornato: lo genera dal catalogo
// attuale. Ogni capo ha una variante per colore e taglia; prezzo 0 e stato «bozza», così su Shopify non va online
// niente finché non metti i prezzi e lo pubblichi tu. Le foto sono prese dal sito con il loro indirizzo completo.
route("GET", "/api/admin/shopify", async (req) => {
  await A.requireUser(req);
  const base = siteUrl(req);
  const CATEGORIE = { "t-shirt": "T-shirt", polo: "Polo", maglione: "Maglioni", felpa: "Felpe", accessori: "Accessori", altro: "Altro" };
  const cols = ["Handle", "Title", "Body (HTML)", "Vendor", "Type", "Tags", "Published", "Option1 Name", "Option1 Value", "Option2 Name", "Option2 Value",
    "Variant SKU", "Variant Grams", "Variant Inventory Tracker", "Variant Inventory Qty", "Variant Inventory Policy", "Variant Fulfillment Service",
    "Variant Price", "Variant Requires Shipping", "Variant Taxable", "Variant Weight Unit", "Image Src", "Image Position", "Image Alt Text",
    "SEO Title", "SEO Description", "Status"];
  const codice = (v) => V.slug(v).toUpperCase().replace(/-/g, "").slice(0, 10);
  const rows = [];
  for (const p of await D.getProducts()) {
    const colori = p.colors.length ? p.colors : [""], taglie = p.sizes.length ? p.sizes : [""];
    const varianti = [];
    for (const c of colori) for (const t of taglie) varianti.push({ c, t });
    const n = Math.max(varianti.length, p.images.length);
    const linea = p.line === "sportiva" ? "Linea sportiva" : "Linea elegante";
    for (let i = 0; i < n; i++) {
      const r = { Handle: p.id };
      if (i === 0) Object.assign(r, {
        Title: p.name, "Body (HTML)": p.description ? `<p>${esc(p.description)}</p>` : "", Vendor: "SEVENFROST",
        Type: CATEGORIE[p.category] || "Altro", Tags: [linea, CATEGORIE[p.category]].filter(Boolean).join(", "), Published: "FALSE",
        "Option1 Name": p.colors.length ? "Colore" : "Title", "Option2 Name": p.sizes.length ? "Taglia" : "",
        "SEO Title": `${p.name} · SEVENFROST`, "SEO Description": (p.description || "").slice(0, 320), Status: "draft",
      });
      const v = varianti[i];
      if (v) Object.assign(r, {
        "Option1 Value": v.c || "Default Title", "Option2 Value": v.t,
        "Variant SKU": ["SF", codice(p.id), v.c && codice(v.c), v.t && codice(v.t)].filter(Boolean).join("-"),
        "Variant Grams": "0", "Variant Inventory Tracker": "shopify", "Variant Inventory Qty": "0", "Variant Inventory Policy": "deny",
        "Variant Fulfillment Service": "manual", "Variant Price": p.price == null ? "0.00" : p.price.toFixed(2),
        "Variant Requires Shipping": "TRUE", "Variant Taxable": "TRUE", "Variant Weight Unit": "g",
      });
      const im = p.images[i];
      if (im) Object.assign(r, { "Image Src": base + im.src, "Image Position": String(i + 1), "Image Alt Text": im.alt || p.name });
      rows.push(r);
    }
  }
  const cell = (v) => { const t = String(v ?? ""); return /[",\n\r]/.test(t) ? `"${t.replace(/"/g, '""')}"` : t; };
  const csv = [cols.join(","), ...rows.map((r) => cols.map((c) => cell(r[c])).join(","))].join("\n") + "\n";
  return new Response(csv, { headers: {
    "content-type": "text/csv; charset=utf-8", "cache-control": "no-store", "x-content-type-options": "nosniff",
    "content-disposition": `attachment; filename="sevenfrost-catalogo-shopify-${new Date().toISOString().slice(0, 10)}.csv"`,
  } });
});

// ------------------------------------------------------------------ admin: customer requests
route("GET", "/api/admin/richieste", async (req) => {
  await A.requireUser(req);
  return json({ richieste: await D.listRequests() });
});

route("PATCH", "/api/admin/richieste/([0-9]{14,20}-[a-f0-9]{8})", async (req, ctx, m) => {
  checkOrigin(req);
  await A.requireUser(req);
  const r = await D.getRequest(m[1]);
  if (!r) throw new HttpError(404, "Richiesta non trovata.");
  const body = await readJSON(req, 10_000);
  if (body.stato !== undefined) r.stato = V.oneOf(body.stato, "stato", V.REQUEST_STATUS);
  if (body.note !== undefined) r.note = V.text(body.note, "note", { max: 2000 });
  r.updatedAt = new Date().toISOString();
  await D.saveRequest(r);
  return json({ ok: true, richiesta: r });
});

route("DELETE", "/api/admin/richieste/([0-9]{14,20}-[a-f0-9]{8})", async (req, ctx, m) => {
  checkOrigin(req);
  await A.requireUser(req);
  if (!(await D.getRequest(m[1]))) throw new HttpError(404, "Richiesta non trovata.");
  await D.deleteRequest(m[1]);
  return json({ ok: true });
});

// Remove requests older than a date (data minimisation). Owner only.
route("POST", "/api/admin/richieste/pulizia", async (req) => {
  checkOrigin(req);
  await A.requireUser(req, ["proprietario"]);
  const body = await readJSON(req, 2_000);
  const before = new Date(String(body.prima || ""));
  if (Number.isNaN(before.getTime())) throw new HttpError(400, "Data non valida.");
  let n = 0;
  for (const r of await D.listRequests()) {
    if (new Date(r.createdAt) < before) {
      await D.deleteRequest(r.id);
      n++;
    }
  }
  return json({ ok: true, eliminate: n });
});

// ------------------------------------------------------------------ lista d'attesa («Avvisami»)
route("POST", "/api/avvisami", async (req, ctx) => {
  checkOrigin(req, { required: false });
  await A.rateLimit("avvisami", clientIp(req, ctx), 12, 3600_000);
  const body = await readJSON(req, 5_000);
  const e = V.waitlistEntry(body, await D.getProducts());
  const { rec, nuovo } = await D.addWaitlist(e);
  if (nuovo) {
    const base = siteUrl(req), mail = [confirmEmail(rec, base)];
    // al proprietario: una notifica per ogni nuova iscrizione (indirizzi in NOTIFY_EMAIL_TO)
    if (process.env.NOTIFY_EMAIL_TO) {
      const attesa = (await D.listWaitlist()).filter((x) => !x.avvisatoIl);
      mail.push(ownerEmail(rec, attesa.filter((x) => x.prodottoId === rec.prodottoId).length, attesa.length, base));
    }
    await sendEmails(mail).catch((x) => console.error("[avvisami]", x.message));
  }
  return json({ ok: true, gia: !nuovo }, nuovo ? 201 : 200);
});

// Link «non avvisarmi più» presente in ogni email: la pagina chiede conferma con un pulsante,
// così i programmi che aprono i link delle email per controllarli non cancellano niente da soli.
route("GET", "/api/avvisami/annulla/([0-9]{14,20}-[a-f0-9]{8})/([a-f0-9]{32})", async (req, ctx, m) => {
  const e = await D.getWaitlist(m[1]);
  const ok = e && A.tokenMatches(m[2], e.chiave);
  return page(ok ? "Non vuoi più l'avviso?" : "Avviso già cancellato",
    ok ? `<p>Non ti scriveremo più per <strong>${esc(e.prodotto)}</strong>${e.taglia ? ` (taglia ${esc(e.taglia)})` : ""}.</p>
<form method="post"><button class="btn btn--scuro" type="submit">Sì, cancellami</button></form>`
      : "<p>Questo avviso non esiste più: non riceverai altre email.</p>");
});

route("POST", "/api/avvisami/annulla/([0-9]{14,20}-[a-f0-9]{8})/([a-f0-9]{32})", async (req, ctx, m) => {
  checkOrigin(req, { required: false });
  const e = await D.getWaitlist(m[1]);
  if (e && A.tokenMatches(m[2], e.chiave)) await D.deleteWaitlist(e.id);
  return page("Fatto", "<p>Ti abbiamo tolto dalla lista: non riceverai altre email per questo capo.</p>");
});

route("GET", "/api/admin/avvisi", async (req) => {
  await A.requireUser(req);
  const avvisi = (await D.listWaitlist()).map(({ chiave, ...x }) => x);
  return json({ avvisi, emailAttiva: emailReady() });
});

route("GET", "/api/admin/avvisi/excel", async (req) => {
  await A.requireUser(req);
  const cell = (v) => {
    let t = String(v ?? "");
    if (/^[=+\-@\t\r]/.test(t)) t = `'${t}`; // niente formule eseguite da Excel
    return /[";\n\r]/.test(t) ? `"${t.replace(/"/g, '""')}"` : t;
  };
  const day = (iso) => (iso ? new Date(iso).toLocaleString("it-IT", { timeZone: "Europe/Rome" }) : "");
  const rows = [["Data", "Capo", "Taglia", "Colore", "Email", "Nome", "Profilo social", "Avvisato il"]];
  for (const e of (await D.listWaitlist()).reverse()) rows.push([day(e.createdAt), e.prodotto, e.taglia, e.colore, e.email, e.nome, (e.social || "").replace(/^@/, ""), day(e.avvisatoIl)]); // senza @: Excel la leggerebbe come formula
  const csv = "﻿" + rows.map((r) => r.map(cell).join(";")).join("\r\n");
  return new Response(csv, { headers: {
    "content-type": "text/csv; charset=utf-8", "cache-control": "no-store", "x-content-type-options": "nosniff",
    "content-disposition": `attachment; filename="sevenfrost-lista-attesa-${new Date().toISOString().slice(0, 10)}.csv"`,
  } });
});

route("DELETE", "/api/admin/avvisi/([0-9]{14,20}-[a-f0-9]{8})", async (req, ctx, m) => {
  checkOrigin(req);
  await A.requireUser(req);
  if (!(await D.getWaitlist(m[1]))) throw new HttpError(404, "Iscrizione non trovata.");
  await D.deleteWaitlist(m[1]);
  return json({ ok: true });
});

// Toglie dalla lista chi è già stato avvisato (per non tenere dati più del necessario).
route("POST", "/api/admin/avvisi/pulizia", async (req) => {
  checkOrigin(req);
  await A.requireUser(req, ["proprietario"]);
  let n = 0;
  for (const e of await D.listWaitlist()) if (e.avvisatoIl) { await D.deleteWaitlist(e.id); n++; }
  return json({ ok: true, eliminate: n });
});

// Email di prova: arriva solo a chi è nel pannello, per vedere com'è prima di mandarla a tutti.
route("POST", "/api/admin/avvisi/prova", async (req) => {
  checkOrigin(req);
  const me = await A.requireUser(req);
  const body = await readJSON(req, 5_000);
  const p = (await D.getProducts()).find((x) => x.id === body.prodottoId);
  if (!p) throw new HttpError(404, "Prodotto non trovato.");
  if (!emailReady()) throw new HttpError(409, EMAIL_OFF);
  const finto = { id: "prova", chiave: "", prodotto: p.name, prodottoId: p.id, taglia: p.sizes[0] || "", colore: p.colors[0] || "", email: me.email, nome: me.nome || "" };
  await sendEmails([availableEmail(finto, p, V.text(body.nota, "messaggio", { max: 600 }), siteUrl(req))]);
  return json({ ok: true, a: me.email });
});

// «Avvisa tutti»: il capo diventa disponibile sul sito e parte un'email per ogni persona in attesa.
route("POST", "/api/admin/avvisi/invia", async (req) => {
  checkOrigin(req);
  await A.requireUser(req);
  const body = await readJSON(req, 5_000);
  const products = await D.getProducts();
  const p = products.find((x) => x.id === body.prodottoId);
  if (!p) throw new HttpError(404, "Prodotto non trovato.");
  if (!emailReady()) throw new HttpError(409, EMAIL_OFF);
  const nota = V.text(body.nota, "messaggio", { max: 600 });
  const base = siteUrl(req);
  if (!p.disponibile || !p.visible) {
    p.disponibile = true;
    p.visible = true;
    p.updatedAt = new Date().toISOString();
    await D.saveProducts(products);
  }
  const attesa = (await D.listWaitlist()).filter((e) => e.prodottoId === p.id && !e.avvisatoIl);
  let inviate = 0, errore = "";
  for (let i = 0; i < attesa.length; i += 100) {
    const gruppo = attesa.slice(i, i + 100);
    try {
      await sendEmails(gruppo.map((e) => availableEmail(e, p, nota, base)));
    } catch (x) {
      errore = x.message;
      break;
    }
    const ora = new Date().toISOString();
    for (const e of gruppo) { e.avvisatoIl = ora; await D.saveWaitlist(e); }
    inviate += gruppo.length;
  }
  return json({ ok: !errore, inviate, mancanti: attesa.length - inviate, errore }, errore && !inviate ? 502 : 200);
});

// ------------------------------------------------------------------ admin: texts and contacts
route("GET", "/api/admin/contenuti", async (req) => {
  await A.requireUser(req);
  return json({ settings: await D.getSettings() });
});

route("PUT", "/api/admin/contenuti", async (req) => {
  checkOrigin(req);
  await A.requireUser(req);
  const s = V.settings(await readJSON(req, 50_000));
  await D.saveSettings(s);
  return json({ ok: true, settings: s });
});

// ------------------------------------------------------------------ admin: photos
route("POST", "/api/admin/media", async (req) => {
  checkOrigin(req);
  await A.requireUser(req);
  const type = (req.headers.get("content-type") || "").split(";")[0].trim();
  const kind = IMAGE_TYPES[type];
  if (!kind) throw new HttpError(415, "Carica una foto JPG, PNG o WebP.");
  const len = Number(req.headers.get("content-length") || 0);
  if (len > MAX_UPLOAD) throw new HttpError(413, "La foto supera i 5 MB: riducila prima di caricarla.");
  const data = new Uint8Array(await req.arrayBuffer());
  if (data.length > MAX_UPLOAD) throw new HttpError(413, "La foto supera i 5 MB: riducila prima di caricarla.");
  if (data.length < 16 || !kind.magic(data)) throw new HttpError(415, "Il file non è un'immagine valida.");
  const key = `img-${Date.now()}-${crypto.randomBytes(4).toString("hex")}.${kind.ext}`;
  const name = V.text(new URL(req.url).searchParams.get("nome") || "", "nome del file", { max: 120 });
  await (await store("terranova-media")).setBinary(key, data, { contentType: type, name, size: data.length, uploadedAt: new Date().toISOString() });
  return json({ ok: true, url: `/api/media/${key}`, key }, 201);
});

route("GET", "/api/admin/media", async (req) => {
  await A.requireUser(req);
  const keys = await (await store("terranova-media")).list("img-");
  return json({ media: keys.map((k) => ({ key: k, url: `/api/media/${k}` })) });
});

route("DELETE", "/api/admin/media/(img-[a-z0-9-]+\\.(?:jpg|png|webp))", async (req, ctx, m) => {
  checkOrigin(req);
  await A.requireUser(req);
  const used = (await D.getProducts()).filter((p) => p.images.some((im) => im.src.endsWith(m[1]) || im.thumb.endsWith(m[1])));
  if (used.length) throw new HttpError(409, `La foto è usata da: ${used.map((p) => p.name).join(", ")}. Toglila prima dal prodotto.`);
  await (await store("terranova-media")).del(m[1]);
  return json({ ok: true });
});

// ------------------------------------------------------------------ admin: people (owner only)
route("GET", "/api/admin/utenti", async (req) => {
  await A.requireUser(req, ["proprietario"]);
  return json({ utenti: (await A.listUsers()).map(A.publicUser) });
});

route("POST", "/api/admin/utenti", async (req) => {
  checkOrigin(req);
  await A.requireUser(req, ["proprietario"]);
  const body = await readJSON(req, 5_000);
  const email = V.email(body.email);
  if (await A.getUser(email)) throw new HttpError(409, "Esiste già un account con questa email.");
  A.checkPasswordStrength(body.password);
  const role = V.oneOf(body.role || "collaboratore", "ruolo", A.ROLES);
  const u = { email, nome: V.text(body.nome, "nome", { max: 80 }), role, passwordHash: await A.hashPassword(body.password), createdAt: new Date().toISOString() };
  await A.saveUser(u);
  return json({ ok: true, utente: A.publicUser(u) }, 201);
});

route("DELETE", "/api/admin/utenti", async (req) => {
  checkOrigin(req);
  const me = await A.requireUser(req, ["proprietario"]);
  const body = await readJSON(req, 2_000);
  const email = A.normEmail(body.email);
  if (email === A.normEmail(me.email)) throw new HttpError(400, "Non puoi eliminare il tuo account.");
  const u = await A.getUser(email);
  if (!u) throw new HttpError(404, "Account non trovato.");
  await A.deleteUser(email);
  await A.destroyAllSessions(email);
  return json({ ok: true });
});

// ------------------------------------------------------------------ admin: backup (owner only)
route("GET", "/api/admin/backup", async (req) => {
  await A.requireUser(req, ["proprietario"]);
  const [products, settings, richieste, users, media, avvisi] = await Promise.all([
    D.getProducts(), D.getSettings(), D.listRequests(), A.listUsers(), store("terranova-media").then((s) => s.list("img-")), D.listWaitlist(),
  ]);
  const body = { formato: "terranova-backup", versione: 1, creatoIl: new Date().toISOString(), products, settings, richieste, avvisi,
    utenti: users.map(A.publicUser), foto: media };
  const day = new Date().toISOString().slice(0, 10);
  return json(body, 200, { "content-disposition": `attachment; filename="terranova-backup-${day}.json"` });
});

route("POST", "/api/admin/ripristino", async (req) => {
  checkOrigin(req);
  await A.requireUser(req, ["proprietario"]);
  const b = await readJSON(req, 5_000_000);
  if (b.formato !== "terranova-backup" || !Array.isArray(b.products)) throw new HttpError(400, "Il file non è un backup di TERRANOVA.");
  const ids = new Set();
  const products = b.products.map((p) => {
    const v = V.product(p, { id: V.slug(p.id || p.name) });
    if (ids.has(v.id)) throw new HttpError(400, `Prodotto ripetuto nel backup: ${v.id}`);
    ids.add(v.id);
    return { ...v, updatedAt: new Date().toISOString() };
  });
  const settings = V.settings(b.settings || {});
  let restored = 0;
  for (const r of Array.isArray(b.richieste) ? b.richieste : []) {
    if (!r || !/^[0-9]{14,20}-[a-f0-9]{8}$/.test(r.id) || (await D.getRequest(r.id))) continue;
    const clean = {
      id: r.id, tipo: V.oneOf(r.tipo, "tipo", V.REQUEST_TYPES), nome: V.text(r.nome, "nome", { max: 80 }),
      email: V.email(r.email, "email", { required: false }), telefono: V.text(r.telefono, "telefono", { max: 30 }),
      prodottoId: V.text(r.prodottoId, "prodotto", { max: 80 }), prodotto: V.text(r.prodotto, "prodotto", { max: 80 }),
      colore: V.text(r.colore, "colore", { max: 60 }), taglia: V.text(r.taglia, "taglia", { max: 20 }),
      quantita: V.int(r.quantita, "quantità", 1, 50, 1), messaggio: V.text(r.messaggio, "messaggio", { max: 2000 }),
      stato: V.oneOf(r.stato, "stato", V.REQUEST_STATUS), note: V.text(r.note, "note", { max: 2000 }),
      createdAt: V.text(r.createdAt, "data", { max: 40 }), updatedAt: new Date().toISOString(),
    };
    await D.saveRequest(clean);
    restored++;
  }
  for (const e of Array.isArray(b.avvisi) ? b.avvisi : []) {
    if (!e || !/^[0-9]{14,20}-[a-f0-9]{8}$/.test(e.id) || !/^[a-f0-9]{32}$/.test(e.chiave || "") || (await D.getWaitlist(e.id))) continue;
    await D.saveWaitlist({
      id: e.id, chiave: e.chiave, prodottoId: V.text(e.prodottoId, "prodotto", { max: 80 }), prodotto: V.text(e.prodotto, "prodotto", { max: 80 }),
      taglia: V.text(e.taglia, "taglia", { max: 20 }), colore: V.text(e.colore, "colore", { max: 60 }), email: V.email(e.email),
      nome: V.text(e.nome, "nome", { max: 80 }), social: V.text(e.social, "profilo social", { max: 60 }),
      avvisatoIl: e.avvisatoIl ? V.text(e.avvisatoIl, "data", { max: 40 }) : null, createdAt: V.text(e.createdAt, "data", { max: 40 }),
    });
  }
  await D.saveProducts(products);
  await D.saveSettings(settings);
  return json({ ok: true, prodotti: products.length, richiesteRipristinate: restored });
});

// ------------------------------------------------------------------ notification e-mail (optional)
async function notify(r) {
  const key = process.env.RESEND_API_KEY, to = process.env.NOTIFY_EMAIL_TO, from = process.env.NOTIFY_EMAIL_FROM;
  if (!key || !to || !from) return;
  const lines = [
    `Nuova richiesta (${r.tipo}) dal sito SEVENFROST`, "",
    `Nome: ${r.nome}`, `Email: ${r.email}`, r.telefono && `Telefono: ${r.telefono}`,
    r.prodotto && `Capo: ${r.prodotto}`, r.colore && `Colore: ${r.colore}`, r.taglia && `Taglia: ${r.taglia}`,
    r.tipo === "ordine" && `Quantità: ${r.quantita}`, "", r.messaggio, "", "Gestiscila dal pannello: /admin/",
  ].filter((x) => x !== false && x !== "" && x !== undefined).join("\n");
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { authorization: `Bearer ${key}`, "content-type": "application/json" },
    body: JSON.stringify({ from, to: to.split(",").map((x) => x.trim()), reply_to: r.email, subject: `SEVENFROST · nuova richiesta da ${r.nome}`, text: lines }),
  });
  if (!res.ok) throw new Error(`email non inviata (${res.status})`);
}

// ------------------------------------------------------------------ email ai clienti («Avvisami»)
// Si inviano con Resend (RESEND_API_KEY) dall'indirizzo NOTIFY_EMAIL_FROM, che deve essere di un dominio
// verificato su Resend. Una email per persona: nessuno vede gli indirizzi degli altri.
const EMAIL_OFF = "L'invio delle email non è ancora attivo: su Netlify vanno impostate RESEND_API_KEY e NOTIFY_EMAIL_FROM (vedi il manuale).";
const emailReady = () => Boolean(process.env.RESEND_API_KEY && process.env.NOTIFY_EMAIL_FROM);
const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const siteUrl = (req) => (process.env.URL || new URL(req.url).origin).replace(/\/+$/, "");
const euroFmt = new Intl.NumberFormat("it-IT", { style: "currency", currency: "EUR" });

async function sendEmails(list) {
  if (!emailReady() || !list.length) return;
  const from = process.env.NOTIFY_EMAIL_FROM, reply = process.env.NOTIFY_EMAIL_TO?.split(",")[0].trim();
  const res = await fetch("https://api.resend.com/emails/batch", {
    method: "POST",
    headers: { authorization: `Bearer ${process.env.RESEND_API_KEY}`, "content-type": "application/json" },
    body: JSON.stringify(list.map((m) => ({ from, ...(reply ? { reply_to: reply } : {}), ...m }))),
  });
  if (!res.ok) throw new Error(`email non inviate (Resend ${res.status}: ${(await res.text()).slice(0, 200)})`);
}

const capo = (e) => [e.taglia && `taglia ${e.taglia}`, e.colore].filter(Boolean).join(", ");
const unsubscribe = (e, base) => (e.chiave ? `${base}/api/avvisami/annulla/${e.id}/${e.chiave}` : `${base}/`);

function emailHtml(titolo, paragrafi, bottone, e, base) {
  return `<!doctype html><html lang="it"><body style="margin:0;background:#0e0f11;font-family:Georgia,'Times New Roman',serif;color:#f3f0e8">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#0e0f11"><tr><td align="center" style="padding:40px 16px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:520px">
<tr><td align="center" style="letter-spacing:.42em;font-size:15px;color:#f3f0e8;padding-bottom:6px">SEVENFROST</td></tr>
<tr><td style="border-top:1px solid #3a3d42;border-bottom:1px solid #3a3d42;height:3px;line-height:3px;font-size:0">&nbsp;</td></tr>
<tr><td style="padding:34px 4px 8px;font-size:24px;line-height:1.3;color:#f3f0e8">${esc(titolo)}</td></tr>
${paragrafi.map((t) => `<tr><td style="padding:8px 4px;font-family:Arial,Helvetica,sans-serif;font-size:15px;line-height:1.6;color:#c9c6bf">${t}</td></tr>`).join("")}
${bottone ? `<tr><td style="padding:26px 4px 8px"><a href="${esc(bottone[1])}" style="display:inline-block;background:#f3f0e8;color:#0e0f11;text-decoration:none;font-family:Arial,Helvetica,sans-serif;font-size:13px;letter-spacing:.14em;text-transform:uppercase;padding:14px 26px">${esc(bottone[0])}</a></td></tr>` : ""}
<tr><td style="padding:40px 4px 0;font-family:Arial,Helvetica,sans-serif;font-size:12px;line-height:1.6;color:#7d7a74">Ricevi questa email perché hai chiesto sul sito SEVENFROST di essere avvisato per questo capo. <a href="${esc(unsubscribe(e, base))}" style="color:#7d7a74">Non avvisarmi più</a>.</td></tr>
</table></td></tr></table></body></html>`;
}

function confirmEmail(e, base) {
  const ciao = e.nome ? `Ciao ${e.nome},` : "Ciao,";
  const det = capo(e);
  return {
    to: [e.email],
    subject: `Ti avviseremo: ${e.prodotto} · SEVENFROST`,
    html: emailHtml("Sei nella lista", [esc(ciao), `ti scriveremo appena <strong style="color:#f3f0e8">${esc(e.prodotto)}</strong>${det ? ` (${esc(det)})` : ""} sarà disponibile, con il prezzo e il link per richiederlo.`, "Nessun impegno: deciderai solo allora se prenderlo."], null, e, base),
    text: `${ciao}\nti scriveremo appena ${e.prodotto}${det ? ` (${det})` : ""} sarà disponibile, con il prezzo e il link per richiederlo.\nNessun impegno: deciderai solo allora se prenderlo.\n\nNon avvisarmi più: ${unsubscribe(e, base)}`,
  };
}

function ownerEmail(e, perCapo, totale, base) {
  const det = capo(e);
  const chi = [e.nome, e.social, e.email].filter(Boolean).join(" · ");
  const righe = [`${e.prodotto}${det ? ` (${det})` : ""}`, chi, "",
    `In attesa per questo capo: ${perCapo}`, `In lista in tutto: ${totale}`, "", `Pannello: ${base}/admin/`];
  return {
    to: process.env.NOTIFY_EMAIL_TO.split(",").map((x) => x.trim()).filter(Boolean),
    reply_to: e.email,
    subject: `Nuovo «Avvisami»: ${e.prodotto}${e.taglia ? ` · ${e.taglia}` : ""} (${perCapo} in attesa)`,
    text: righe.join("\n"),
  };
}

function availableEmail(e, p, nota, base) {
  const ciao = e.nome ? `Ciao ${e.nome},` : "Ciao,";
  const det = capo(e);
  const link = `${base}/#capo-${p.id}`;
  const prezzo = p.price === null || p.price === undefined ? "" : euroFmt.format(p.price);
  const righe = [esc(ciao), `<strong style="color:#f3f0e8">${esc(p.name)}</strong>${det ? ` (${esc(det)})` : ""} è disponibile.`,
    prezzo && `Prezzo: <strong style="color:#f3f0e8">${esc(prezzo)}</strong>`, nota && esc(nota).replace(/\n/g, "<br>"),
    "Chi è in lista lo vede per primo: i pezzi sono pochi."].filter(Boolean);
  const img = p.images[0] ? `<img src="${esc(base + p.images[0].src)}" alt="${esc(p.images[0].alt || p.name)}" width="520" style="display:block;width:100%;max-width:520px;height:auto;border:0">` : "";
  if (img) righe.splice(1, 0, img);
  return {
    to: [e.email],
    subject: `È arrivata: ${p.name} · SEVENFROST`,
    html: emailHtml("Il capo che aspettavi è arrivato", righe, ["Vedilo e richiedilo", link], e, base),
    text: [ciao, `${p.name}${det ? ` (${det})` : ""} è disponibile.`, prezzo && `Prezzo: ${prezzo}`, nota, `Vedilo e richiedilo: ${link}`].filter(Boolean).join("\n")
      + `\n\nNon avvisarmi più: ${unsubscribe(e, base)}`,
  };
}

function page(titolo, corpo) {
  return new Response(`<!doctype html><html lang="it"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex"><title>${esc(titolo)} · SEVENFROST</title><link rel="stylesheet" href="/assets/css/site.css"></head>
<body class="pagina"><main class="testo-pagina"><div class="wrap prosa"><p class="kicker">SEVENFROST</p><h1>${esc(titolo)}</h1>${corpo}<p><a href="/">Torna al sito</a></p></div></main></body></html>`,
  { headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store", "x-robots-tag": "noindex", "x-content-type-options": "nosniff" } });
}

// ------------------------------------------------------------------ entry point
export default async function handler(req, context) {
  try {
    D.impostaContesto(context?.deploy?.context);
    const url = new URL(req.url);
    const path = url.pathname.replace(/\/+$/, "");
    for (const r of routes) {
      const m = path.match(r.re);
      if (!m) continue;
      if (r.method !== req.method) continue;
      return await r.handler(req, context, m);
    }
    const known = routes.some((r) => r.re.test(path));
    return json({ errore: known ? "Metodo non consentito." : "Indirizzo non trovato." }, known ? 405 : 404);
  } catch (e) {
    return errorResponse(e);
  }
}
