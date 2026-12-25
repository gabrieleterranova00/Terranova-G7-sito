#!/usr/bin/env node
// Uso: node pipeline/src/cli.mjs <comando>. Nessun comando pubblica o invia qualcosa all'esterno.
import { promises as fs } from "node:fs";
import path from "node:path";
import { QUEUE, DATA, config, manifest, manifestFile, readJSON, writeJSON, sha } from "./lib.mjs";
import { generaBatch } from "./scripts/generate.mjs";
import { importa } from "./research/index.mjs";
import { punteggi, varianti } from "./analytics_loop/analyze.mjs";

const salva = async (m) => { await writeJSON(manifestFile(), m); await riepilogo(m); };
const trova = (m, n) => {
  const v = m.video.find((x) => x.id === n || String(x.n) === String(n));
  if (!v) throw new Error(`Video ${n} non trovato`);
  return v;
};

async function riepilogo(m) {
  const righe = m.video.map((v) => `## ${v.n}. ${v.script.prodotto} · ${v.stato}
- **ID:** ${v.id}
- **Hook:** ${v.script.hook}
- **Angolo:** ${v.script.angolo} (${v.script.origine}) · ${v.script.durata.toFixed(1)} s
- **Video:** ${v.file ? v.file : "non ancora renderizzato"}
- **Scene:** ${v.script.scene.map((s) => s.titolo).join(" → ")}
- **Didascalia:** ${v.script.didascalia.replace(/\n/g, " / ")}
${v.data ? `- **Data:** ${v.data}\n` : ""}${v.motivo ? `- **Motivo del rifiuto:** ${v.motivo}\n` : ""}`);
  await fs.writeFile(path.join(QUEUE, "APPROVAL.md"), `# Video da approvare

Guarda ogni video, poi: \`node pipeline/src/cli.mjs approve 1 3\` oppure \`reject 2 "motivo"\`.

${righe.join("\n")}`);
}

const comandi = {
  async batch(args) {
    const cfg = await config();
    const motore = args.includes("--semplice") ? "render" : "hyperframes";
    const { render } = await import(`./render/${motore}.mjs`);
    const vecchio = await manifest();
    if (vecchio.video.some((v) => ["approved", "scheduled"].includes(v.stato))) {
      if (!args.includes("--force")) throw new Error("La coda ha video approvati o programmati. Pubblicali, oppure usa --force: la coda viene archiviata.");
    }
    if (vecchio.video.length) await writeJSON(path.join(QUEUE, "..", "archive", `manifest-${Date.now()}.json`), vecchio);
    const count = Number(args[args.indexOf("--count") + 1]) || 7;
    const ang = await readJSON(path.join(DATA, "angles.json"), { varianti: [] });
    const scripts = await generaBatch({ cfg, count, varianti: ang.varianti, offset: (vecchio.offset || 0) });
    const stamp = new Date().toISOString().slice(0, 10).replace(/-/g, "");
    const lotto = Date.now().toString(36).slice(-4);
    const m = { creato: new Date().toISOString(), offset: (vecchio.offset || 0) + 1, video: [] };
    for (const [i, script] of scripts.entries()) {
      const id = `${stamp}-${lotto}-${i + 1}`;
      const v = { n: i + 1, id, stato: "pending_approval", script };
      if (!args.includes("--no-render")) {
        v.file = path.join("videos", `${id}.mp4`);
        await render(script, cfg, path.join(QUEUE, v.file));
        console.log(`render ${i + 1}/${scripts.length}`);
      }
      m.video.push(v);
    }
    await salva(m);
    console.log(`${m.video.length} video in coda: ${path.join(QUEUE, "APPROVAL.md")}`);
  },
  async approve(args) {
    const m = await manifest();
    for (const n of args) {
      const v = trova(m, n);
      if (v.stato !== "pending_approval" && v.stato !== "rejected") throw new Error(`${n} è ${v.stato}`);
      if (!v.file) throw new Error(`${n} non ha un video da guardare`);
      v.stato = "approved";
      v.hash = await sha(path.join(QUEUE, v.file));
      delete v.motivo;
    }
    await salva(m);
    console.log(`approvati: ${args.join(", ")}`);
  },
  async reject([n, ...motivo]) {
    const m = await manifest();
    const v = trova(m, n);
    if (v.stato === "published") throw new Error("già pubblicato");
    Object.assign(v, { stato: "rejected", motivo: motivo.join(" ") });
    delete v.data;
    await salva(m);
    console.log(`rifiutato: ${n}`);
  },
  // 1 video al giorno, solo quelli approvati. Prepara i file da caricare in queue/week_current/outbox.
  async schedule(args) {
    const cfg = await config();
    const m = await manifest();
    const i = args.indexOf("--start");
    const inizio = new Date((i >= 0 ? args[i + 1] : new Date(Date.now() + 86400_000).toISOString().slice(0, 10)) + "T12:00:00Z");
    if (Number.isNaN(inizio.getTime())) throw new Error("Data non valida: usa --start 2027-01-06");
    const occupati = new Set(m.video.filter((v) => ["scheduled", "published"].includes(v.stato)).map((v) => v.data?.slice(0, 10)));
    const giorno = new Date(inizio);
    let n = 0;
    for (const v of m.video.filter((x) => x.stato === "approved")) {
      if ((await sha(path.join(QUEUE, v.file))) !== v.hash) { v.stato = "pending_approval"; console.log(`${v.n}: il video è cambiato dopo l'approvazione, torna da approvare`); continue; }
      while (occupati.has(giorno.toISOString().slice(0, 10))) giorno.setUTCDate(giorno.getUTCDate() + 1);
      const data = giorno.toISOString().slice(0, 10);
      occupati.add(data);
      Object.assign(v, { stato: "scheduled", data: `${data} ${cfg.orarioPubblicazione} ${cfg.fusoOrario}` });
      const dir = path.join(QUEUE, "outbox", `${data}_${v.id}`);
      await fs.mkdir(dir, { recursive: true });
      await fs.copyFile(path.join(QUEUE, v.file), path.join(dir, "video.mp4"));
      for (const p of cfg.piattaforme) await fs.writeFile(path.join(dir, `${p}.txt`), v.script.didascalia + (p === "youtube" ? " #Shorts" : "") + "\n");
      n++;
    }
    await salva(m);
    console.log(`programmati: ${n}`);
  },
  async due() {
    const oggi = new Date().toISOString().slice(0, 10);
    const d = (await manifest()).video.filter((v) => v.stato === "scheduled" && v.data.slice(0, 10) <= oggi);
    console.log(d.length ? d.map((v) => `${v.n} ${v.id} ${v.data}`).join("\n") : "niente da pubblicare oggi");
  },
  async published([n, piattaforma, url]) {
    const cfg = await config();
    const m = await manifest();
    const v = trova(m, n);
    if (!["scheduled", "published"].includes(v.stato)) throw new Error(`${n} non è programmato`);
    if (!cfg.piattaforme.includes(piattaforma) || !url) throw new Error("Uso: published <n> <tiktok|instagram|youtube> <url>");
    v.pubblicazioni = { ...v.pubblicazioni, [piattaforma]: url };
    v.stato = "published";
    await salva(m);
    const tutti = await readJSON(path.join(DATA, "published.json"), []);
    await writeJSON(path.join(DATA, "published.json"), [...tutti.filter((x) => x.id !== v.id), v]);
    console.log("registrato");
  },
  async analyze([file]) {
    const righe = await importa(file || path.join(DATA, "metrics.csv"));
    const video = [...(await readJSON(path.join(DATA, "published.json"), [])), ...(await manifest()).video];
    const r = varianti(punteggi(righe), video);
    await writeJSON(path.join(DATA, "angles.json"), r);
    console.log(r.nota || `top: ${r.top.map((t) => t.id).join(", ")} · ${r.varianti.length} varianti per il prossimo batch`);
  },
};

const [cmd, ...args] = process.argv.slice(2);
if (!comandi[cmd]) {
  console.log(`Comandi: ${Object.keys(comandi).join(", ")}`);
  process.exitCode = 1;
} else {
  comandi[cmd](args).catch((e) => { console.error("Errore:", e.message); process.exitCode = 1; });
}
