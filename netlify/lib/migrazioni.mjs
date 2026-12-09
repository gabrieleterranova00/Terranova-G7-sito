// Aggiornamento del catalogo già salvato al rebranding SEVENFROST (versione 2).
// Il database tiene il catalogo scritto alla prima visita: senza questo passo il sito pubblicato
// continuerebbe a mostrare i testi TERRANOVA anche dopo il rebranding.
// Si sostituisce solo ciò che è ancora identico al catalogo iniziale TERRANOVA (riconosciuto dalla sua
// impronta): un prodotto o un testo modificato dal pannello resta com'è. Si fa una volta sola.
import crypto from "node:crypto";

export const VERSIONE = 2;
const impronta = (v) => crypto.createHash("sha256").update(JSON.stringify(v)).digest("hex").slice(0, 20);
const PRODOTTI_V1 = {
  "tshirt-g7-argento": "85e7c8d672e031ab787d",
  "tshirt-g7-oro": "2d5a743296444135f0d2",
  "tshirt-g7-doppia-linea": "916b1ae9a92acb2c3918",
  "tshirt-g7-bianco-nero": "02440c1e45415deb53d8",
  "polo-g7-argento": "0366e8020f1db0de174c",
  "polo-g7-oro": "8c173589018477c26653",
  "maglione-lupo": "075f163e62df3d8b8360",
  "maglione-g7": "d0827cab3471a8884291",
  "sport-la-linea": "d7dda0b246ccfefa5d4d",
  "sport-asse": "0007da85a9f4298a0b86",
  "sport-maniche": "1d56cc963d6e449614bd",
  "sport-la-fascia": "75eefc9bda5a8f86509b",
  "sport-verticale": "ed13df925cb040fbe9fc",
  "sport-spalle": "d319b3b10109336a07de"
};
const TESTI_V1 = {
  "heroElegante.testo": "e8f6d396a23f7c10d7ef",
  "heroSportiva.testo": "71f5031e4720dbe114d3",
  "chiSiamo": "6fde66f1206be6f43a6a"
};
const NUOVI_V2 = ["tshirt-lupo"];

const leggi = (o, k) => k.split(".").reduce((x, y) => (x ? x[y] : undefined), o);
const scrivi = (o, k, v) => { const p = k.split("."); const u = p.pop(); p.reduce((x, y) => (x[y] ||= {}), o)[u] = v; };

export function aggiornaProdotti(salvati, seed) {
  const nuovo = new Map(seed.map((p) => [p.id, p]));
  const fuori = salvati.map((p) => (PRODOTTI_V1[p.id] && PRODOTTI_V1[p.id] === impronta(p) && nuovo.has(p.id) ? structuredClone(nuovo.get(p.id)) : p));
  for (const id of NUOVI_V2) if (!fuori.some((p) => p.id === id) && nuovo.has(id)) fuori.push(structuredClone(nuovo.get(id)));
  return fuori;
}

export function aggiornaTesti(salvati, seed) {
  const fuori = structuredClone(salvati);
  for (const [k, h] of Object.entries(TESTI_V1)) if (impronta(leggi(fuori, k)) === h) scrivi(fuori, k, leggi(seed, k));
  return fuori;
}
