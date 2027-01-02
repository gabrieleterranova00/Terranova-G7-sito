// Aggiornamenti del catalogo già salvato: versione 2 (rebranding SEVENFROST), versione 3 (nuova schermata iniziale),
// versione 4 (foto nuove delle polo), versione 5 (Maglione Lupo: colori come nelle foto nuove e retro di ogni colore),
// versione 6 (testi più brevi della pagina rifatta), versione 7 (tre maglie sport ridisegnate).
// Il database tiene il catalogo scritto alla prima visita: senza questo passo il sito pubblicato
// continuerebbe a mostrare i testi TERRANOVA anche dopo il rebranding.
// Si sostituisce solo ciò che è ancora identico al catalogo iniziale TERRANOVA (riconosciuto dalla sua
// impronta): un prodotto o un testo modificato dal pannello resta com'è. Si fa una volta sola.
import crypto from "node:crypto";

export const VERSIONE = 7;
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
// versione 3: la Polo G7 Oro apre con la foto blu notte (la bianca sul fondo chiaro sembrava una casella vuota)
// e il testo sotto il marchio diventa più breve
const PRODOTTI_V2 = { "polo-g7-oro": "a48c2798f80e145b39d6" };
const TESTI_V2 = { "heroElegante.testo": "0f3625a067c1dc2658ae" };
// versione 4: le due polo aprono con le foto nuove (blu notte con G7 argento, nera con G7 oro)
const PRODOTTI_V3 = { "polo-g7-argento": "29e5eb90704767029e1f", "polo-g7-oro": "1e3d53952452a29a0320" };
// versione 5: nelle foto vere il lupo sul blu notte è bianco ghiaccio, il maglione chiaro è crema, e ogni colore ha il suo retro
const PRODOTTI_V4 = { "maglione-lupo": "85c1798054d41125e2c1" };

// versione 6: linea sportiva, «Chi siamo» e il testo sopra il modulo diventano più brevi
const TESTI_V5 = {
  "heroSportiva.testo": "69b3524d4d658e23890c",
  "chiSiamo": "706a2d321ac56f089be5",
  "ordini": "5ca648ce59d4180dc0c3"
};

// versione 7: La Linea dietro è tutta nera, Asse e Maniche hanno il simbolo piccolo sotto il collo
const PRODOTTI_V6 = { "sport-la-linea": "c5a12ff75f31252e7734", "sport-asse": "057a286c6d771190e731", "sport-maniche": "4dfdae41a024accb2f4d" };

const leggi = (o, k) => k.split(".").reduce((x, y) => (x ? x[y] : undefined), o);
const scrivi = (o, k, v) => { const p = k.split("."); const u = p.pop(); p.reduce((x, y) => (x[y] ||= {}), o)[u] = v; };

// `da` è la versione già salvata: si applicano solo i passi successivi
export function aggiornaProdotti(salvati, seed, da = 1) {
  const nuovo = new Map(seed.map((p) => [p.id, p]));
  const passo = (lista, impronte) => lista.map((p) => (impronte[p.id] && impronte[p.id] === impronta(p) && nuovo.has(p.id) ? structuredClone(nuovo.get(p.id)) : p));
  let fuori = salvati;
  if (da < 2) {
    fuori = passo(fuori, PRODOTTI_V1);
    for (const id of NUOVI_V2) if (!fuori.some((p) => p.id === id) && nuovo.has(id)) fuori.push(structuredClone(nuovo.get(id)));
  }
  if (da < 3) fuori = passo(fuori, PRODOTTI_V2);
  if (da < 4) fuori = passo(fuori, PRODOTTI_V3);
  if (da < 5) fuori = passo(fuori, PRODOTTI_V4);
  if (da < 7) fuori = passo(fuori, PRODOTTI_V6);
  return fuori;
}

export function aggiornaTesti(salvati, seed, da = 1) {
  const fuori = structuredClone(salvati);
  const passo = (impronte) => { for (const [k, h] of Object.entries(impronte)) if (impronta(leggi(fuori, k)) === h) scrivi(fuori, k, leggi(seed, k)); };
  if (da < 2) passo(TESTI_V1);
  if (da < 3) passo(TESTI_V2);
  if (da < 6) passo(TESTI_V5);
  return fuori;
}
