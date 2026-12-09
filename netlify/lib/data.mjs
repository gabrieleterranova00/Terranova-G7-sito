// Catalogue, texts and customer requests in the store. The first read writes the starting content.
import crypto from "node:crypto";
import { store } from "./store.mjs";
import seed from "./seed-data.mjs";
import { VERSIONE, aggiornaProdotti, aggiornaTesti } from "./migrazioni.mjs";

const clone = (v) => JSON.parse(JSON.stringify(v));

// Anteprime (deploy preview) e sito ufficiale usano lo stesso database: l'aggiornamento al rebranding
// si salva solo dal sito ufficiale (o in locale); in anteprima si mostra soltanto, senza scriverlo.
let contesto;
export const impostaContesto = (c) => { contesto = c; };
const puoSalvareAggiornamento = () => !contesto || contesto === "production";

export async function getProducts() {
  const s = await store("terranova");
  let p = await s.getJSON("products");
  if (!p) {
    p = clone(seed.products);
    await s.setJSON("products", p);
    await s.setJSON("versione-catalogo", VERSIONE);
  } else if (((await s.getJSON("versione-catalogo")) || 1) < VERSIONE) {
    p = aggiornaProdotti(p, seed.products);
    p.sort((a, b) => a.order - b.order || a.name.localeCompare(b.name, "it"));
    if (puoSalvareAggiornamento()) {
      await s.setJSON("products", p);
      await s.setJSON("versione-catalogo", VERSIONE);
    }
  }
  return p;
}

export async function saveProducts(products) {
  products.sort((a, b) => a.order - b.order || a.name.localeCompare(b.name, "it"));
  await (await store("terranova")).setJSON("products", products);
}

export async function getSettings() {
  const s = await store("terranova");
  let v = await s.getJSON("settings");
  if (!v) {
    v = clone(seed.settings);
    await s.setJSON("settings", v);
    await s.setJSON("versione-testi", VERSIONE);
  } else if (((await s.getJSON("versione-testi")) || 1) < VERSIONE) {
    v = aggiornaTesti(v, seed.settings);
    if (puoSalvareAggiornamento()) {
      await s.setJSON("settings", v);
      await s.setJSON("versione-testi", VERSIONE);
    }
  }
  return v;
}

export async function saveSettings(v) {
  await (await store("terranova")).setJSON("settings", v);
}

export async function addRequest(r) {
  const s = await store("terranova");
  const now = new Date();
  const id = `${now.toISOString().replace(/[-:.TZ]/g, "")}-${crypto.randomBytes(4).toString("hex")}`;
  const rec = { id, ...r, stato: "nuova", note: "", createdAt: now.toISOString(), updatedAt: now.toISOString() };
  await s.setJSON(`req/${id}`, rec);
  return rec;
}

export async function listRequests() {
  const s = await store("terranova");
  const keys = (await s.list("req/")).sort().reverse();
  return (await Promise.all(keys.map((k) => s.getJSON(k)))).filter(Boolean);
}

export async function getRequest(id) {
  if (!/^[0-9]{14,20}-[a-f0-9]{8}$/.test(id)) return null;
  return (await store("terranova")).getJSON(`req/${id}`);
}

export async function saveRequest(r) {
  await (await store("terranova")).setJSON(`req/${r.id}`, r);
}

export async function deleteRequest(id) {
  await (await store("terranova")).del(`req/${id}`);
}
