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
