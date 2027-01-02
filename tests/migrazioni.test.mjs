// Aggiornamento del catalogo già salvato (TERRANOVA → SEVENFROST): `npm test`.
import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, rmSync, readFileSync, mkdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

const vecchio = JSON.parse(readFileSync(new URL("./catalogo-terranova-v1.json", import.meta.url), "utf8"));
const dir = mkdtempSync(path.join(tmpdir(), "sevenfrost-migra-"));
process.env.TN_LOCAL_STORE = dir;
const { getProducts, getSettings, impostaContesto } = await import("../netlify/lib/data.mjs");
const { store } = await import("../netlify/lib/store.mjs");
const { default: seed } = await import("../netlify/lib/seed-data.mjs");

test("il catalogo TERRANOVA salvato passa a SEVENFROST, senza toccare ciò che è stato modificato", async () => {
  try {
    const s = await store("terranova");
    const prodotti = structuredClone(vecchio.products);
    prodotti.find((p) => p.id === "polo-g7-oro").description = "Scritta dal proprietario";
    const testi = structuredClone(vecchio.settings);
    testi.heroSportiva.testo = "Testo del proprietario";
    testi.contatti.email = "negozio@example.com";
    await s.setJSON("products", prodotti);
    await s.setJSON("settings", testi);

    // in anteprima si vede il catalogo nuovo, ma il database del sito ufficiale non cambia
    impostaContesto("deploy-preview");
    assert.equal((await getProducts()).length, 15);
    assert.equal((await getSettings()).chiSiamo, seed.settings.chiSiamo);
    assert.equal((await s.getJSON("products")).length, 14);
    assert.equal((await s.getJSON("settings")).chiSiamo, vecchio.settings.chiSiamo);
    impostaContesto("production");

    const p = await getProducts();
    assert.equal(p.length, 15);
    assert.equal(p[0].id, "tshirt-lupo");
    assert.equal(p.find((x) => x.id === "polo-g7-oro").description, "Scritta dal proprietario");
    assert.deepEqual(p.find((x) => x.id === "sport-la-fascia"), seed.products.find((x) => x.id === "sport-la-fascia"));
    assert.ok(!JSON.stringify(p.filter((x) => x.id !== "polo-g7-oro")).includes("TERRANOVA"));

    const v = await getSettings();
    assert.equal(v.heroSportiva.testo, "Testo del proprietario");
    assert.equal(v.chiSiamo, seed.settings.chiSiamo);
    assert.equal(v.contatti.email, "negozio@example.com");

    // una sola volta: un prodotto tolto dopo l'aggiornamento non torna
    await s.setJSON("products", p.filter((x) => x.id !== "tshirt-lupo"));
    assert.equal((await getProducts()).length, 14);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("versione 3: la Polo G7 Oro passa al catalogo nuovo e il testo sotto il marchio si accorcia, se non modificati", async () => {
  const dir3 = mkdtempSync(path.join(tmpdir(), "sevenfrost-migra3-"));
  try {
    const { aggiornaProdotti, aggiornaTesti } = await import("../netlify/lib/migrazioni.mjs");
    const v2 = JSON.parse(readFileSync(new URL("./catalogo-sevenfrost-v2.json", import.meta.url), "utf8"));
    const polo = aggiornaProdotti(structuredClone(v2.products), seed.products, 2).find((p) => p.id === "polo-g7-oro");
    assert.deepEqual(polo, seed.products.find((p) => p.id === "polo-g7-oro"));
    assert.equal(aggiornaTesti(structuredClone(v2.settings), seed.settings, 2).heroElegante.testo, seed.settings.heroElegante.testo);
    // ciò che il proprietario ha cambiato resta com'è
    const mio = structuredClone(v2);
    mio.products.find((p) => p.id === "polo-g7-oro").name = "Polo Oro del proprietario";
    mio.settings.heroElegante.testo = "Il mio testo";
    assert.equal(aggiornaProdotti(mio.products, seed.products, 2).find((p) => p.id === "polo-g7-oro").name, "Polo Oro del proprietario");
    assert.equal(aggiornaTesti(mio.settings, seed.settings, 2).heroElegante.testo, "Il mio testo");
    // già alla versione 3: niente cambia
    assert.equal(aggiornaTesti(structuredClone(v2.settings), seed.settings, 3).heroElegante.testo, v2.settings.heroElegante.testo);
  } finally {
    rmSync(dir3, { recursive: true, force: true });
  }
});

// i testi di questi tre capi sono cambiati alla versione 7
const V7 = ["sport-la-linea", "sport-asse", "sport-maniche"];

test("versione 4: le polo aprono con le foto nuove, se non modificate", async () => {
  const { aggiornaProdotti } = await import("../netlify/lib/migrazioni.mjs");
  const v3 = JSON.parse(readFileSync(new URL("./catalogo-sevenfrost-v3.json", import.meta.url), "utf8"));
  const dopo = aggiornaProdotti(structuredClone(v3.products), seed.products, 3);
  assert.match(dopo.find((p) => p.id === "polo-g7-argento").images[0].src, /polo-blu-notte-g7-argento-1200/);
  assert.match(dopo.find((p) => p.id === "polo-g7-oro").images[0].src, /polo-nera-g7-oro-1200/);
  // stesse foto, solo in un altro ordine
  for (const id of ["polo-g7-argento", "polo-g7-oro"]) {
    const src = (l) => l.find((p) => p.id === id).images.map((i) => i.src).sort();
    assert.deepEqual(src(dopo), src(v3.products));
  }
  // gli altri capi non cambiano (il Maglione Lupo cambia alla versione 5)
  const altri = (l) => l.filter((p) => !p.id.startsWith("polo-") && p.id !== "maglione-lupo" && !V7.includes(p.id));
  assert.deepEqual(altri(dopo), altri(v3.products));
  // una polo cambiata dal proprietario resta com'è
  const mio = structuredClone(v3.products);
  mio.find((p) => p.id === "polo-g7-oro").images.reverse();
  const tenuta = aggiornaProdotti(structuredClone(mio), seed.products, 3).find((p) => p.id === "polo-g7-oro");
  assert.deepEqual(tenuta, mio.find((p) => p.id === "polo-g7-oro"));
  // già all'ultima versione: niente cambia
  assert.deepEqual(aggiornaProdotti(structuredClone(v3.products), seed.products, 7), v3.products);
});

test("versione 5: i colori del Maglione Lupo seguono le foto nuove, se non modificati", async () => {
  const { aggiornaProdotti } = await import("../netlify/lib/migrazioni.mjs");
  const v4 = JSON.parse(readFileSync(new URL("./catalogo-sevenfrost-v3.json", import.meta.url), "utf8")).products;
  const dopo = aggiornaProdotti(structuredClone(v4), seed.products, 4);
  const mag = dopo.find((p) => p.id === "maglione-lupo");
  assert.deepEqual(mag, seed.products.find((p) => p.id === "maglione-lupo"));
  assert.ok(mag.colors.includes("Blu notte · lupo bianco ghiaccio") && mag.colors.includes("Crema · lupo blu notte"));
  // gli altri capi non cambiano
  const altri = (l) => l.filter((p) => p.id !== "maglione-lupo" && !V7.includes(p.id));
  assert.deepEqual(altri(dopo), altri(v4));
  // un maglione cambiato dal proprietario resta com'è
  const mio = structuredClone(v4);
  mio.find((p) => p.id === "maglione-lupo").colors.push("Grigio · lupo nero");
  assert.deepEqual(aggiornaProdotti(structuredClone(mio), seed.products, 4).find((p) => p.id === "maglione-lupo"), mio.find((p) => p.id === "maglione-lupo"));
  // già all'ultima versione: niente cambia
  assert.deepEqual(aggiornaProdotti(structuredClone(v4), seed.products, 7), v4);
});

test("versione 6: i testi accorciati arrivano sul sito già salvato, se non modificati", async () => {
  const { aggiornaTesti } = await import("../netlify/lib/migrazioni.mjs");
  const v3 = JSON.parse(readFileSync(new URL("./catalogo-sevenfrost-v3.json", import.meta.url), "utf8")).settings;
  const dopo = aggiornaTesti(structuredClone(v3), seed.settings, 5);
  assert.equal(dopo.chiSiamo, seed.settings.chiSiamo);
  assert.equal(dopo.heroSportiva.testo, seed.settings.heroSportiva.testo);
  assert.equal(dopo.ordini, seed.settings.ordini);
  assert.notEqual(v3.chiSiamo, seed.settings.chiSiamo);
  // ciò che il proprietario ha cambiato resta com'è
  const mio = structuredClone(v3);
  mio.chiSiamo = "La mia storia";
  assert.equal(aggiornaTesti(mio, seed.settings, 5).chiSiamo, "La mia storia");
  // già alla versione 6: niente cambia
  assert.deepEqual(aggiornaTesti(structuredClone(v3), seed.settings, 6), v3);
});

test("versione 7: i testi dei tre capi sport seguono i disegni nuovi, se non modificati", async () => {
  const { aggiornaProdotti } = await import("../netlify/lib/migrazioni.mjs");
  const v6 = JSON.parse(readFileSync(new URL("./catalogo-sevenfrost-v3.json", import.meta.url), "utf8")).products;
  const dopo = aggiornaProdotti(structuredClone(v6), seed.products, 6);
  const uno = (l, id) => l.find((p) => p.id === id);
  for (const id of V7) {
    assert.deepEqual(uno(dopo, id), uno(seed.products, id));
    assert.notDeepEqual(uno(dopo, id), uno(v6, id));
  }
  assert.deepEqual(dopo.filter((p) => !V7.includes(p.id)), v6.filter((p) => !V7.includes(p.id)));
  // un capo cambiato dal proprietario resta com'è
  const mio = structuredClone(v6);
  uno(mio, "sport-la-linea").description = "Il mio testo";
  assert.deepEqual(uno(aggiornaProdotti(structuredClone(mio), seed.products, 6), "sport-la-linea"), uno(mio, "sport-la-linea"));
});
