// node --test pipeline/test/*.test.mjs (senza render)
import { test } from "node:test";
import assert from "node:assert/strict";
import { generaBatch } from "../src/scripts/generate.mjs";
import { punteggi, varianti } from "../src/analytics_loop/analyze.mjs";
import { parseCSV } from "../src/research/index.mjs";
import { config } from "../src/lib.mjs";

test("sette script diversi, con CTA e senza parole vietate", async () => {
  const s = await generaBatch({ cfg: await config() });
  assert.equal(s.length, 7);
  assert.equal(new Set(s.map((x) => x.prodottoId + x.angolo)).size, 7);
  for (const x of s) assert.equal(x.scene.at(-1).sotto, "sevenfrost.it");
});

test("top 20% e varianti", async () => {
  const video = (await generaBatch({ cfg: await config() })).map((script, i) => ({ id: `v${i}`, script }));
  const csv = "id,views,avg_watch_seconds,duration_seconds,likes,signups\n" + video.map((v, i) => `${v.id},1000,${i + 1},12,${i * 10},${i}`).join("\n");
  const r = varianti(punteggi(parseCSV(csv)), video);
  assert.deepEqual(r.top.map((x) => x.id), ["v6", "v5"]);
  assert.ok(r.varianti.some((x) => x.cambia === "hook"));
  assert.match(varianti(punteggi([]), video).nota, /almeno/);
});
