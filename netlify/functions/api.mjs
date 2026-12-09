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
  contatti: s.contatti, orari: s.orari, avviso: s.avviso, titolare: s.titolare || "",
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
  const [products, settings, richieste, users, media] = await Promise.all([
    D.getProducts(), D.getSettings(), D.listRequests(), A.listUsers(), store("terranova-media").then((s) => s.list("img-")),
  ]);
  const body = { formato: "terranova-backup", versione: 1, creatoIl: new Date().toISOString(), products, settings, richieste,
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
  await D.saveProducts(products);
  await D.saveSettings(settings);
  return json({ ok: true, prodotti: products.length, richiesteRipristinate: restored });
});

// ------------------------------------------------------------------ notification e-mail (optional)
async function notify(r) {
  const key = process.env.RESEND_API_KEY, to = process.env.NOTIFY_EMAIL_TO, from = process.env.NOTIFY_EMAIL_FROM;
  if (!key || !to || !from) return;
  const lines = [
    `Nuova richiesta (${r.tipo}) dal sito TERRANOVA`, "",
    `Nome: ${r.nome}`, `Email: ${r.email}`, r.telefono && `Telefono: ${r.telefono}`,
    r.prodotto && `Capo: ${r.prodotto}`, r.colore && `Colore: ${r.colore}`, r.taglia && `Taglia: ${r.taglia}`,
    r.tipo === "ordine" && `Quantità: ${r.quantita}`, "", r.messaggio, "", "Gestiscila dal pannello: /admin/",
  ].filter((x) => x !== false && x !== "" && x !== undefined).join("\n");
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { authorization: `Bearer ${key}`, "content-type": "application/json" },
    body: JSON.stringify({ from, to: to.split(",").map((x) => x.trim()), reply_to: r.email, subject: `TERRANOVA · nuova richiesta da ${r.nome}`, text: lines }),
  });
  if (!res.ok) throw new Error(`email non inviata (${res.status})`);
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
