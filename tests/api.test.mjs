// API tests: run with `npm test`. They use a temporary folder instead of Netlify Blobs.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

const dir = mkdtempSync(path.join(tmpdir(), "terranova-test-"));
process.env.TN_LOCAL_STORE = dir;
process.env.ADMIN_SETUP_TOKEN = "codice-di-prova-lungo-abbastanza-123";
// Su Netlify i test girano con le variabili vere del sito: le togliamo, così nessun test manda email davvero.
for (const k of ["RESEND_API_KEY", "NOTIFY_EMAIL_FROM", "NOTIFY_EMAIL_TO", "URL"]) delete process.env[k];
const { default: api } = await import("../netlify/functions/api.mjs");

const ORIGIN = "http://localhost:8888";
let ipCounter = 1;

async function call(method, p, { body, cookie, origin = ORIGIN, headers = {}, ip, raw, type } = {}) {
  const h = { ...headers };
  if (origin) h.origin = origin;
  if (cookie) h.cookie = cookie;
  let payload;
  if (raw) {
    payload = raw;
    h["content-type"] = type;
    h["content-length"] = String(raw.length);
  } else if (body !== undefined) {
    payload = JSON.stringify(body);
    h["content-type"] = "application/json";
  }
  const res = await api(new Request(ORIGIN + p, { method, headers: h, body: payload }), { ip: ip || "10.0.0.1" });
  const ct = res.headers.get("content-type") || "";
  const data = ct.includes("json") ? await res.json() : new Uint8Array(await res.arrayBuffer());
  return { status: res.status, data, headers: res.headers };
}

const cookieOf = (res) => (res.headers.get("set-cookie") || "").split(";")[0];
const OWNER = { email: "proprietario@example.com", password: "Lupo-bianco-2026" };
let owner;

after(() => rmSync(dir, { recursive: true, force: true }));

test("il catalogo pubblico parte dai prodotti iniziali", async () => {
  const r = await call("GET", "/api/catalogo", { origin: null });
  assert.equal(r.status, 200);
  assert.equal(r.data.products.length, 15);
  assert.ok(r.data.products.every((p) => p.visible));
  assert.equal(r.data.products.filter((p) => p.line === "sportiva").length, 6);
  assert.equal(r.data.settings.contatti.email, "");
  assert.equal(r.data.settings.passwordHash, undefined);
});

test("indirizzi sconosciuti e metodi sbagliati", async () => {
  assert.equal((await call("GET", "/api/niente")).status, 404);
  assert.equal((await call("DELETE", "/api/catalogo")).status, 405);
});

test("richiesta di un cliente: valida, poi errori di validazione", async () => {
  const ok = await call("POST", "/api/richieste", { ip: "10.1.0.1", body: {
    tipo: "ordine", nome: "Mario Rossi", email: "mario@example.com", telefono: "+39 333 1234567",
    prodottoId: "maglione-lupo", colore: "Blu notte", taglia: "L", quantita: 2, messaggio: "", consenso: true } });
  assert.equal(ok.status, 201, JSON.stringify(ok.data));
  const bad = async (patch, ip) => call("POST", "/api/richieste", { ip, body: {
    tipo: "informazioni", nome: "Anna", email: "anna@example.com", messaggio: "Ciao", consenso: true, ...patch } });
  assert.equal((await bad({ consenso: false }, "10.1.0.2")).status, 400);
  assert.equal((await bad({ email: "non-una-email" }, "10.1.0.3")).status, 400);
  assert.equal((await bad({ sito: "http://spam.example" }, "10.1.0.4")).status, 400);
  assert.equal((await bad({ messaggio: "" }, "10.1.0.5")).status, 400);
  assert.equal((await bad({ tipo: "ordine", prodottoId: "non-esiste" }, "10.1.0.6")).status, 400);
  assert.equal((await bad({ nome: "x".repeat(200) }, "10.1.0.7")).status, 400);
  const foreign = await call("POST", "/api/richieste", { origin: "https://altro-sito.example", ip: "10.1.0.8", body: {} });
  assert.equal(foreign.status, 403);
});

test("troppe richieste dallo stesso indirizzo vengono fermate", async () => {
  const body = { tipo: "informazioni", nome: "Test", email: "t@example.com", messaggio: "prova", consenso: true };
  for (let i = 0; i < 6; i++) assert.equal((await call("POST", "/api/richieste", { ip: "10.2.0.1", body })).status, 201);
  assert.equal((await call("POST", "/api/richieste", { ip: "10.2.0.1", body })).status, 429);
  assert.equal((await call("POST", "/api/richieste", { ip: "10.2.0.2", body })).status, 201);
});

test("attivazione del proprietario con il codice", async () => {
  const wrong = await call("POST", "/api/auth/attivazione", { ip: "10.3.0.1", body: { token: "sbagliato-sbagliato-sbagliato", ...OWNER } });
  assert.equal(wrong.status, 403);
  const weak = await call("POST", "/api/auth/attivazione", { ip: "10.3.0.1", body: { token: process.env.ADMIN_SETUP_TOKEN, email: OWNER.email, password: "corta" } });
  assert.equal(weak.status, 400);
  const ok = await call("POST", "/api/auth/attivazione", { ip: "10.3.0.1", body: { token: process.env.ADMIN_SETUP_TOKEN, ...OWNER, nome: "Titolare" } });
  assert.equal(ok.status, 201, JSON.stringify(ok.data));
  assert.equal(ok.data.azione, "proprietario-creato");
  const second = await call("POST", "/api/auth/attivazione", { ip: "10.3.0.1", body: { token: process.env.ADMIN_SETUP_TOKEN, email: "intruso@example.com", password: "Password-1234" } });
  assert.equal(second.status, 409);
  const saved = await call("POST", "/api/auth/attivazione", { origin: null, ip: "10.3.0.1", body: { token: process.env.ADMIN_SETUP_TOKEN, ...OWNER } });
  assert.equal(saved.status, 403, "senza origine la richiesta è rifiutata");
});

test("senza il codice impostato l'attivazione è disabilitata", async () => {
  const t = process.env.ADMIN_SETUP_TOKEN;
  process.env.ADMIN_SETUP_TOKEN = "";
  const r = await call("POST", "/api/auth/attivazione", { ip: "10.3.1.1", body: { token: "x", ...OWNER } });
  process.env.ADMIN_SETUP_TOKEN = t;
  assert.equal(r.status, 403);
});

test("accesso: password sbagliata, poi giusta con cookie sicuro", async () => {
  const no = await call("POST", "/api/auth/accesso", { ip: "10.4.0.1", body: { email: OWNER.email, password: "sbagliata-123" } });
  assert.equal(no.status, 401);
  const ok = await call("POST", "/api/auth/accesso", { ip: "10.4.0.1", body: { email: "PROPRIETARIO@example.com ", password: OWNER.password } });
  assert.equal(ok.status, 200);
  const sc = ok.headers.get("set-cookie");
  for (const flag of ["HttpOnly", "Secure", "SameSite=Strict", "Path=/"]) assert.ok(sc.includes(flag), flag);
  assert.ok(sc.startsWith("__Host-tn_sess="));
  owner = cookieOf(ok);
  const me = await call("GET", "/api/auth/io", { cookie: owner });
  assert.equal(me.status, 200);
  assert.equal(me.data.utente.role, "proprietario");
  assert.equal(me.data.utente.passwordHash, undefined);
});

test("dopo troppi tentativi sbagliati l'accesso si blocca", async () => {
  for (let i = 0; i < 8; i++) {
    const r = await call("POST", "/api/auth/accesso", { ip: "10.5.0.1", body: { email: OWNER.email, password: `errata-${i}-xx` } });
    assert.equal(r.status, 401);
  }
  const blocked = await call("POST", "/api/auth/accesso", { ip: "10.5.0.1", body: OWNER });
  assert.equal(blocked.status, 429);
  const other = await call("POST", "/api/auth/accesso", { ip: "10.5.0.2", body: OWNER });
  assert.equal(other.status, 200);
});

test("le funzioni del pannello richiedono l'accesso", async () => {
  for (const [m, p] of [["GET", "/api/admin/prodotti"], ["GET", "/api/admin/richieste"], ["GET", "/api/admin/contenuti"], ["GET", "/api/admin/backup"], ["GET", "/api/admin/utenti"]]) {
    assert.equal((await call(m, p)).status, 401, p);
  }
  assert.equal((await call("GET", "/api/admin/prodotti", { cookie: "__Host-tn_sess=falso" })).status, 401);
});

test("le modifiche dal pannello devono venire dal sito", async () => {
  const body = { name: "Prova", line: "elegante", category: "t-shirt", visible: true };
  assert.equal((await call("POST", "/api/admin/prodotti", { cookie: owner, origin: null, body })).status, 403);
  assert.equal((await call("POST", "/api/admin/prodotti", { cookie: owner, origin: "https://evil.example", body })).status, 403);
});

test("prodotti: crea, valida, nascondi, elimina", async () => {
  const bad = await call("POST", "/api/admin/prodotti", { cookie: owner, body: { name: "X", line: "elegante", category: "t-shirt" } });
  assert.equal(bad.status, 400);
  const badImg = await call("POST", "/api/admin/prodotti", { cookie: owner, body: {
    name: "Felpa Test", line: "sportiva", category: "felpa", images: [{ src: "javascript:alert(1)", alt: "x" }] } });
  assert.equal(badImg.status, 400);
  const created = await call("POST", "/api/admin/prodotti", { cookie: owner, body: {
    name: "Felpa Test", line: "sportiva", category: "felpa", price: "59,90", colors: ["Nero"], sizes: ["M", "L"],
    images: [{ src: "/assets/img/prodotti/sport-01-la-linea-nera-oro-fronte-1200.webp", thumb: "/assets/img/prodotti/sport-01-la-linea-nera-oro-fronte-600.webp", alt: "felpa" }],
    visible: true, order: 50, description: "<script>alert(1)</script>" } });
  assert.equal(created.status, 201, JSON.stringify(created.data));
  assert.equal(created.data.product.price, 59.9);
  assert.equal(created.data.product.id, "felpa-test");
  let pub = await call("GET", "/api/catalogo");
  assert.ok(pub.data.products.some((p) => p.id === "felpa-test"));
  const hidden = await call("PUT", "/api/admin/prodotti/felpa-test", { cookie: owner, body: { ...created.data.product, visible: false } });
  assert.equal(hidden.status, 200);
  pub = await call("GET", "/api/catalogo");
  assert.ok(!pub.data.products.some((p) => p.id === "felpa-test"));
  assert.equal((await call("DELETE", "/api/admin/prodotti/felpa-test", { cookie: owner })).status, 200);
  assert.equal((await call("DELETE", "/api/admin/prodotti/felpa-test", { cookie: owner })).status, 404);
});

test("richieste nel pannello: elenco, stato, note, eliminazione", async () => {
  const list = await call("GET", "/api/admin/richieste", { cookie: owner });
  assert.equal(list.status, 200);
  const r = list.data.richieste.find((x) => x.nome === "Mario Rossi");
  assert.ok(r);
  assert.equal(r.prodotto, "Maglione Lupo");
  assert.equal(r.stato, "nuova");
  const up = await call("PATCH", `/api/admin/richieste/${r.id}`, { cookie: owner, body: { stato: "in-lavorazione", note: "Richiamare giovedì" } });
  assert.equal(up.status, 200);
  assert.equal(up.data.richiesta.stato, "in-lavorazione");
  assert.equal((await call("PATCH", `/api/admin/richieste/${r.id}`, { cookie: owner, body: { stato: "boh" } })).status, 400);
  const again = await call("GET", "/api/admin/richieste", { cookie: owner });
  assert.equal(again.data.richieste.find((x) => x.id === r.id).note, "Richiamare giovedì");
  assert.equal((await call("DELETE", `/api/admin/richieste/${r.id}`, { cookie: owner })).status, 200);
  assert.equal((await call("DELETE", `/api/admin/richieste/${r.id}`, { cookie: owner })).status, 404);
});

test("contenuti e contatti", async () => {
  const cur = (await call("GET", "/api/admin/contenuti", { cookie: owner })).data.settings;
  const bad = await call("PUT", "/api/admin/contenuti", { cookie: owner, body: { ...cur, contatti: { ...cur.contatti, email: "sbagliata" } } });
  assert.equal(bad.status, 400);
  const ok = await call("PUT", "/api/admin/contenuti", { cookie: owner, body: { ...cur, contatti: { ...cur.contatti, email: "info@terranova.example", instagram: "@terranova" }, orari: "Lun–Ven 9–18" } });
  assert.equal(ok.status, 200, JSON.stringify(ok.data));
  const pub = await call("GET", "/api/catalogo");
  assert.equal(pub.data.settings.contatti.email, "info@terranova.example");
  assert.equal(pub.data.settings.orari, "Lun–Ven 9–18");
});

test("TikTok e guida alle taglie", async () => {
  const cur = (await call("GET", "/api/admin/contenuti", { cookie: owner })).data.settings;
  const tt = await call("PUT", "/api/admin/contenuti", { cookie: owner, body: { ...cur, contatti: { ...cur.contatti, tiktok: "https://evil.example/@x" } } });
  assert.equal(tt.status, 400);
  const misura = await call("PUT", "/api/admin/contenuti", { cookie: owner, body: { ...cur, guidaTaglie: { "t-shirt": { M: { larghezza: "tanto" } } } } });
  assert.equal(misura.status, 400);
  const ok = await call("PUT", "/api/admin/contenuti", { cookie: owner, body: { ...cur,
    contatti: { ...cur.contatti, tiktok: "@sevenfrost" },
    guidaTaglie: { nota: "Vestibilità regolare", "t-shirt": { M: { larghezza: "52,5", lunghezza: "71" }, XXL: { larghezza: "<b>" } }, cappello: { M: { larghezza: "50" } } } } });
  assert.equal(ok.status, 400, "un valore non numerico in una taglia viene rifiutato");
  const ok2 = await call("PUT", "/api/admin/contenuti", { cookie: owner, body: { ...cur,
    contatti: { ...cur.contatti, tiktok: "@sevenfrost" },
    guidaTaglie: { nota: "Vestibilità regolare", "t-shirt": { M: { larghezza: "52,5", lunghezza: "71" } }, cappello: { M: { larghezza: "50" } } } } });
  assert.equal(ok2.status, 200, JSON.stringify(ok2.data));
  const pub = (await call("GET", "/api/catalogo")).data.settings;
  assert.equal(pub.contatti.tiktok, "@sevenfrost");
  assert.deepEqual(pub.guidaTaglie["t-shirt"].M, { larghezza: "52.5", lunghezza: "71" });
  assert.deepEqual(pub.guidaTaglie["t-shirt"].S, { larghezza: "", lunghezza: "" });
  assert.equal(pub.guidaTaglie.nota, "Vestibilità regolare");
  assert.equal(pub.guidaTaglie.cappello, undefined, "solo i tipi di capo previsti");
});

test("foto: solo immagini vere, servite con il tipo giusto, protette se in uso", async () => {
  const fake = new TextEncoder().encode("<svg onload=alert(1)></svg>....");
  assert.equal((await call("POST", "/api/admin/media", { cookie: owner, raw: fake, type: "image/png" })).status, 415);
  assert.equal((await call("POST", "/api/admin/media", { cookie: owner, raw: fake, type: "image/svg+xml" })).status, 415);
  const png = Uint8Array.from(Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==", "base64"));
  const up = await call("POST", "/api/admin/media?nome=prova.png", { cookie: owner, raw: png, type: "image/png" });
  assert.equal(up.status, 201, JSON.stringify(up.data));
  const got = await call("GET", up.data.url, { origin: null });
  assert.equal(got.status, 200);
  assert.equal(got.headers.get("content-type"), "image/png");
  assert.equal(got.headers.get("x-content-type-options"), "nosniff");
  assert.equal(got.data.length, png.length);
  const p = await call("POST", "/api/admin/prodotti", { cookie: owner, body: { name: "Con foto", line: "elegante", category: "altro", images: [{ src: up.data.url, alt: "x" }], visible: false } });
  assert.equal(p.status, 201);
  assert.equal((await call("DELETE", `/api/admin/media/${up.data.key}`, { cookie: owner })).status, 409);
  await call("DELETE", `/api/admin/prodotti/${p.data.product.id}`, { cookie: owner });
  assert.equal((await call("DELETE", `/api/admin/media/${up.data.key}`, { cookie: owner })).status, 200);
});

test("collaboratori: possono lavorare ma non gestire account e backup", async () => {
  const add = await call("POST", "/api/admin/utenti", { cookie: owner, body: { email: "staff@example.com", password: "Collabora-2026", nome: "Luca" } });
  assert.equal(add.status, 201);
  assert.equal((await call("POST", "/api/admin/utenti", { cookie: owner, body: { email: "staff@example.com", password: "Collabora-2026" } })).status, 409);
  const login = await call("POST", "/api/auth/accesso", { ip: "10.6.0.1", body: { email: "staff@example.com", password: "Collabora-2026" } });
  assert.equal(login.status, 200);
  const staff = cookieOf(login);
  assert.equal((await call("GET", "/api/admin/prodotti", { cookie: staff })).status, 200);
  assert.equal((await call("GET", "/api/admin/richieste", { cookie: staff })).status, 200);
  assert.equal((await call("GET", "/api/admin/utenti", { cookie: staff })).status, 403);
  assert.equal((await call("GET", "/api/admin/backup", { cookie: staff })).status, 403);
  assert.equal((await call("POST", "/api/admin/richieste/pulizia", { cookie: staff, body: { prima: "2100-01-01" } })).status, 403);
  const del = await call("DELETE", "/api/admin/utenti", { cookie: owner, body: { email: "staff@example.com" } });
  assert.equal(del.status, 200);
  assert.equal((await call("GET", "/api/admin/prodotti", { cookie: staff })).status, 401, "la sessione del collaboratore eliminato non vale più");
  assert.equal((await call("DELETE", "/api/admin/utenti", { cookie: owner, body: { email: OWNER.email } })).status, 400);
});

test("avvisami: iscrizione, conteggi, Excel, email a tutti e cancellazione", async () => {
  const iscrivi = (body, ip) => call("POST", "/api/avvisami", { ip, body: { prodottoId: "tshirt-lupo", taglia: "M", consenso: true, ...body } });
  const a = await iscrivi({ email: "Luca@Example.com", nome: "Luca", social: "luca.g7", colore: "Nero · lupo grigio argento" }, "10.9.0.1");
  assert.equal(a.status, 201, JSON.stringify(a.data));
  assert.equal((await iscrivi({ email: "luca@example.com", colore: "Nero · lupo grigio argento" }, "10.9.0.1")).data.gia, true, "niente doppioni");
  assert.equal((await iscrivi({ email: "sara@example.com", taglia: "S" }, "10.9.0.2")).status, 201);
  assert.equal((await iscrivi({ email: "x@example.com", taglia: "" }, "10.9.0.3")).status, 400, "taglia obbligatoria");
  assert.equal((await iscrivi({ email: "x@example.com", taglia: "XS" }, "10.9.0.3")).status, 400, "taglia che il capo non ha");
  assert.equal((await iscrivi({ email: "x@example.com", colore: "Viola" }, "10.9.0.3")).status, 400);
  assert.equal((await iscrivi({ email: "x@example.com", consenso: false }, "10.9.0.3")).status, 400);
  assert.equal((await iscrivi({ email: "x@example.com", sito: "spam" }, "10.9.0.3")).status, 400);
  assert.equal((await iscrivi({ email: "x@example.com", prodottoId: "non-esiste" }, "10.9.0.3")).status, 400);
  assert.equal((await iscrivi({ email: "@@" }, "10.9.0.3")).status, 400);
  assert.equal((await call("POST", "/api/avvisami", { origin: "https://altro.example", ip: "10.9.0.4", body: {} })).status, 403);
  assert.equal((await iscrivi({ email: "y@example.com", prodottoId: "sport-spalle" }, "10.9.0.5")).status, 201);
  for (const [i, t] of ["S", "M", "L", "XL", "XXL"].entries()) {
    for (const id of ["polo-g7-oro", "maglione-g7"]) {
      const r = await iscrivi({ email: "tanti@example.com", prodottoId: id, taglia: t }, `10.9.1.${i}`);
      assert.equal(r.status, i * 2 + (id === "maglione-g7") < 8 ? 201 : 429, `${id} ${t}`);
    }
  }
  const lista = await call("GET", "/api/admin/avvisi", { cookie: owner });
  for (const e of lista.data.avvisi.filter((x) => x.email === "tanti@example.com")) await call("DELETE", `/api/admin/avvisi/${e.id}`, { cookie: owner });

  assert.equal((await call("GET", "/api/admin/avvisi")).status, 401);
  const l = await call("GET", "/api/admin/avvisi", { cookie: owner });
  assert.equal(l.data.avvisi.length, 3);
  assert.equal(l.data.emailAttiva, false);
  assert.ok(l.data.avvisi.every((x) => x.chiave === undefined), "il codice per cancellarsi non esce dal server");
  const luca = l.data.avvisi.find((x) => x.email === "luca@example.com");
  assert.equal(luca.social, "@luca.g7");
  assert.equal((await call("GET", "/api/admin/sportspalle")).status, 404);

  const x = await call("GET", "/api/admin/avvisi/excel", { cookie: owner });
  assert.equal(x.status, 200);
  const csv = new TextDecoder("utf-8", { ignoreBOM: true }).decode(x.data);
  assert.ok(csv.startsWith("﻿Data;Capo;Taglia;Colore;Email"));
  assert.equal(csv.trim().split("\r\n").length, 4);
  assert.ok(csv.includes("T-shirt Lupo;M;Nero · lupo grigio argento;luca@example.com;Luca;luca.g7;"));

  assert.equal((await call("POST", "/api/admin/avvisi/invia", { cookie: owner, body: { prodottoId: "tshirt-lupo" } })).status, 409, "senza Resend non parte niente");

  const sent = [];
  const realFetch = globalThis.fetch;
  globalThis.fetch = async (url, init) => { sent.push({ url, body: JSON.parse(init.body) }); return new Response("{}", { status: 200 }); };
  Object.assign(process.env, { RESEND_API_KEY: "re_prova", NOTIFY_EMAIL_FROM: "SEVENFROST <avvisi@example.com>", URL: "https://sito.example" });
  try {
    const prova = await call("POST", "/api/admin/avvisi/prova", { cookie: owner, body: { prodottoId: "tshirt-lupo" } });
    assert.equal(prova.status, 200);
    assert.deepEqual(sent[0].body[0].to, [OWNER.email]);
    const inv = await call("POST", "/api/admin/avvisi/invia", { cookie: owner, body: { prodottoId: "tshirt-lupo", nota: "Pochi pezzi <subito>" } });
    assert.equal(inv.status, 200, JSON.stringify(inv.data));
    assert.equal(inv.data.inviate, 2);
    const batch = sent[1].body;
    assert.equal(sent[1].url, "https://api.resend.com/emails/batch");
    assert.equal(batch.length, 2);
    assert.ok(batch.every((m) => m.to.length === 1), "una email per persona");
    const m = batch.find((b) => b.to[0] === "luca@example.com");
    assert.match(m.subject, /T-shirt Lupo/);
    assert.ok(m.html.includes("Pochi pezzi &lt;subito&gt;") && !m.html.includes("<subito>"));
    assert.ok(m.html.includes("https://sito.example/#capo-tshirt-lupo"));
    process.env.NOTIFY_EMAIL_TO = "capo@example.com";
    const n0 = sent.length;
    assert.equal((await iscrivi({ email: "nuovo@example.com", nome: "Nina", taglia: "L" }, "10.9.0.6")).status, 201);
    const notifica = sent[n0].body.find((b) => b.to[0] === "capo@example.com");
    assert.ok(notifica, "il proprietario riceve la notifica");
    assert.match(notifica.subject, /T-shirt Lupo · L \(1 in attesa\)/);
    assert.equal(notifica.reply_to, "nuovo@example.com");
    assert.ok(sent[n0].body.some((b) => b.to[0] === "nuovo@example.com"), "e l'iscritto la conferma");
    assert.equal((await iscrivi({ email: "nuovo@example.com", taglia: "L" }, "10.9.0.6")).data.gia, true);
    assert.equal(sent.length, n0 + 1, "un doppione non manda notifiche");
    delete process.env.NOTIFY_EMAIL_TO;
    for (const e of (await call("GET", "/api/admin/avvisi", { cookie: owner })).data.avvisi.filter((x) => x.email === "nuovo@example.com")) await call("DELETE", `/api/admin/avvisi/${e.id}`, { cookie: owner });
    assert.equal((await call("POST", "/api/admin/avvisi/invia", { cookie: owner, body: { prodottoId: "tshirt-lupo" } })).data.inviate, 0, "nessuno avvisato due volte");
    const lista = async () => (await call("GET", "/api/admin/avvisi", { cookie: owner })).data.avvisi;
    assert.deepEqual((await lista()).map((x) => x.prodottoId), ["sport-spalle"], "dopo l'avviso i dati sono cancellati");
    const cat = await call("GET", "/api/catalogo");
    assert.equal(cat.data.products.find((p) => p.id === "tshirt-lupo").disponibile, true);

    const n1 = sent.length;
    assert.equal((await iscrivi({ email: "via@example.com", taglia: "S" }, "10.9.0.7")).status, 201);
    const link = sent[n1].body[0].text.match(/https:\/\/sito\.example(\/api\/avvisami\/annulla\/\S+)/)[1];
    const pag = await call("GET", link, { origin: null });
    assert.equal(pag.status, 200);
    assert.equal((await lista()).length, 2, "aprire il link non cancella");
    assert.equal((await call("POST", link.replace(/[a-f0-9]{32}$/, "0".repeat(32)), { origin: null })).status, 200);
    assert.equal((await lista()).length, 2, "codice sbagliato: niente");
    await call("POST", link, { origin: null });
    assert.equal((await lista()).length, 1);
  } finally {
    globalThis.fetch = realFetch;
    for (const k of ["RESEND_API_KEY", "NOTIFY_EMAIL_FROM", "URL"]) delete process.env[k];
  }
  const rest = (await call("GET", "/api/admin/avvisi", { cookie: owner })).data.avvisi;
  assert.deepEqual(rest.map((x) => x.prodottoId), ["sport-spalle"]);
  assert.equal((await call("DELETE", `/api/admin/avvisi/${rest[0].id}`, { cookie: owner })).status, 200);
});

test("catalogo per Shopify: un capo per riga di variante, in bozza e senza prezzi inventati", async () => {
  assert.equal((await call("GET", "/api/admin/shopify")).status, 401);
  const r = await call("GET", "/api/admin/shopify", { cookie: owner });
  assert.equal(r.status, 200);
  assert.ok(r.headers.get("content-disposition").includes("shopify"));
  const csv = new TextDecoder().decode(r.data);
  const righe = csv.trim().split("\n");
  assert.ok(righe[0].startsWith("Handle,Title,Body (HTML),Vendor"));
  const lupo = righe.filter((x) => x.startsWith("tshirt-lupo,"));
  assert.equal(lupo.length, 20, "4 colori × 5 taglie");
  assert.match(lupo[0], /,T-shirt Lupo,/);
  assert.match(lupo[0], /,draft$/);
  assert.match(lupo[0], /http:\/\/localhost:8888\/assets\/img\/prodotti\//);
  assert.ok(lupo.every((x) => x.includes(",0.00,")), "prezzo 0: lo metti tu su Shopify");
  assert.equal(new Set(lupo.map((x) => x.split(",").find((c) => c.startsWith("SF-")))).size, 20, "codici diversi per ogni variante");
});

test("backup senza password e ripristino", async () => {
  const b = await call("GET", "/api/admin/backup", { cookie: owner });
  assert.equal(b.status, 200);
  assert.ok(b.headers.get("content-disposition").includes("attachment"));
  const text = JSON.stringify(b.data);
  assert.ok(!text.includes("passwordHash") && !text.includes("scrypt$"));
  assert.equal(b.data.products.length, 15);
  const changed = { ...b.data, products: b.data.products.slice(0, 3) };
  const r = await call("POST", "/api/admin/ripristino", { cookie: owner, body: changed });
  assert.equal(r.status, 200, JSON.stringify(r.data));
  assert.equal((await call("GET", "/api/catalogo")).data.products.length, 3);
  assert.equal((await call("POST", "/api/admin/ripristino", { cookie: owner, body: { products: [] } })).status, 400);
  await call("POST", "/api/admin/ripristino", { cookie: owner, body: b.data });
  assert.equal((await call("GET", "/api/catalogo")).data.products.length, 15);
});

test("cambio password e uscita chiudono le sessioni", async () => {
  const wrong = await call("POST", "/api/auth/password", { cookie: owner, body: { attuale: "no", nuova: "Nuova-password-99" } });
  assert.equal(wrong.status, 400);
  const ch = await call("POST", "/api/auth/password", { cookie: owner, body: { attuale: OWNER.password, nuova: "Nuova-password-99" } });
  assert.equal(ch.status, 200);
  assert.equal((await call("GET", "/api/auth/io", { cookie: owner })).data.utente, null, "la vecchia sessione è chiusa");
  owner = cookieOf(ch);
  assert.equal((await call("GET", "/api/auth/io", { cookie: owner })).data.utente.email, OWNER.email);
  assert.equal((await call("POST", "/api/auth/uscita", { cookie: owner })).status, 200);
  assert.equal((await call("GET", "/api/auth/io", { cookie: owner })).data.utente, null);
  assert.equal((await call("GET", "/api/admin/prodotti", { cookie: owner })).status, 401);
  const rec = await call("POST", "/api/auth/attivazione", { ip: "10.7.0.1", body: { token: process.env.ADMIN_SETUP_TOKEN, email: OWNER.email, password: "Recuperata-2026" } });
  assert.equal(rec.status, 200);
  assert.equal(rec.data.azione, "password-reimpostata");
  assert.equal((await call("POST", "/api/auth/accesso", { ip: "10.7.0.2", body: { email: OWNER.email, password: "Recuperata-2026" } })).status, 200);
});

test("pulizia automatica: cancella solo i dati scaduti", async () => {
  const { pulisci } = await import("../netlify/lib/pulizia.mjs");
  const { store } = await import("../netlify/lib/store.mjs");
  const s = await store("terranova");
  const now = new Date("2030-06-15T10:00:00Z");
  await s.setJSON("req/vecchia", { createdAt: "2029-06-01T00:00:00Z" });
  await s.setJSON("req/recente", { createdAt: "2029-07-01T00:00:00Z" });
  await s.setJSON("avv/avvisato", { avvisatoIl: "2030-01-01T00:00:00Z" });
  await s.setJSON("avv/in-attesa", { avvisatoIl: null });
  await s.setJSON("rl/prova/scaduto", { reset: now.getTime() - 1 });
  await s.setJSON("rl/prova/attivo", { reset: now.getTime() + 1000 });
  await pulisci(now);
  assert.equal(await s.getJSON("req/vecchia"), null);
  assert.ok(await s.getJSON("req/recente"));
  assert.equal(await s.getJSON("avv/avvisato"), null);
  assert.ok(await s.getJSON("avv/in-attesa"));
  assert.equal(await s.getJSON("rl/prova/scaduto"), null);
  assert.ok(await s.getJSON("rl/prova/attivo"));
});
