// Script (hook + corpo + CTA) e storyboard a scene, solo con fatti presi dal catalogo del sito.
import path from "node:path";
import { ROOT, readJSON } from "../lib.mjs";

export const catalogo = async () => (await readJSON(path.join(ROOT, "public", "data", "catalogo-iniziale.json"))).products.filter((p) => p.visible !== false);

const SLUG = { nero: ["nera", "nero"], "blu notte": ["blu-notte"], bianco: ["bianca", "bianco"], crema: ["bianco", "bianca"], sabbia: ["sabbia"], grigio: ["grigia"] };
const fronte = (img) => !/retro|dettaglio|manica/.test(img.src);

// Una foto frontale per ogni colore del capo.
export function perColore(p) {
  const out = [];
  for (const colore of p.colors) {
    const nome = colore.split("·")[0].trim();
    const chiavi = SLUG[nome.toLowerCase()] || SLUG[nome.toLowerCase().split(" ")[0]] || [];
    const img = p.images.find((i) => fronte(i) && chiavi.some((k) => i.src.includes(`-${k}-`)) && !/doppia-linea/.test(i.src))
      || p.images.find((i) => fronte(i) && chiavi.some((k) => i.src.includes(`-${k}-`)));
    if (img) out.push({ colore: nome, src: img.src });
  }
  return out;
}

export const ANGOLI = {
  colori: {
    visual: "carosello-colori",
    hook: [(p) => `Quale colore scegli?`, (p, n) => `${n} colori. Uno è il tuo.`],
    valido: (p) => perColore(p).length >= 2,
    corpo: (p) => perColore(p).slice(0, 4).map((c) => ({ img: c.src, titolo: c.colore, sotto: p.name })),
  },
  dettaglio: {
    visual: "zoom-dettaglio",
    hook: [() => "Guarda da vicino.", () => "Il particolare si nota dopo."],
    valido: (p) => p.images.some((i) => /dettaglio/.test(i.src)),
    corpo: (p) => [
      { img: p.images.find((i) => fronte(i)).src, titolo: p.name, sotto: p.line === "sportiva" ? "Linea sportiva FROST7" : "Linea elegante" },
      { img: p.images.find((i) => /dettaglio/.test(i.src)).src, titolo: "Il dettaglio", sotto: "Da vicino", zoom: 1.22 },
    ],
  },
  fronteRetro: {
    visual: "fronte-retro",
    hook: [() => "Il bello è anche dietro.", () => "Girala."],
    valido: (p) => p.images.some((i) => /retro/.test(i.src)),
    corpo: (p) => [
      { img: p.images.find((i) => fronte(i)).src, titolo: "Davanti", sotto: p.name },
      { img: p.images.find((i) => /retro/.test(i.src) && !/dettaglio/.test(i.src)).src, titolo: "Dietro", sotto: p.name },
    ],
  },
};

export function controlla(script, cfg) {
  const testo = JSON.stringify([script.hook, script.scene, script.didascalia]).toLowerCase();
  return cfg.approvazione.paroleVietate.filter((w) => testo.includes(w.toLowerCase()));
}

export function creaScript({ p, angolo, hookN = 0, cfg }) {
  const a = ANGOLI[angolo];
  const hook = a.hook[hookN % a.hook.length](p, perColore(p).length);
  const corpo = a.corpo(p);
  const scene = [
    { tipo: "hook", durata: 2, img: corpo[0].img, titolo: hook, sotto: cfg.brand },
    ...corpo.map((c) => ({ tipo: "corpo", durata: corpo.length > 2 ? 1.8 : 3, ...c })),
    { tipo: "cta", durata: 3, img: corpo[0].img, titolo: cfg.cta.titolo, sotto: cfg.cta.indirizzo },
  ];
  const didascalia = `${hook} ${p.name}. ${cfg.cta.titolo}: ${cfg.cta.indirizzo}\n${cfg.etichettaAI}.\n${cfg.hashtag.join(" ")}`;
  const script = { prodottoId: p.id, prodotto: p.name, angolo, visual: a.visual, hookN, hook, scene, didascalia, durata: scene.reduce((s, x) => s + x.durata, 0) };
  const vietate = controlla(script, cfg);
  if (vietate.length) throw new Error(`Script di ${p.id} con parole vietate: ${vietate.join(", ")}`);
  return script;
}

// 7 script: prima le varianti nate dai dati, poi capi e angoli a rotazione.
export async function generaBatch({ cfg, count = 7, varianti = [], offset = 0 }) {
  const prodotti = await catalogo();
  const out = [];
  const visti = new Set();
  const aggiungi = (p, angolo, hookN, origine) => {
    if (out.length >= count || !p || !ANGOLI[angolo]?.valido(p) || visti.has(p.id + angolo)) return;
    visti.add(p.id + angolo);
    out.push({ ...creaScript({ p, angolo, hookN, cfg }), origine });
  };
  for (const v of varianti) aggiungi(prodotti.find((p) => p.id === v.prodottoId), v.angolo, v.hookN, `variante di ${v.daVideo}`);
  const nomi = Object.keys(ANGOLI);
  for (let i = 0; out.length < count && i < prodotti.length * nomi.length * 2; i++) {
    const p = prodotti[(offset + i * 4) % prodotti.length];
    for (let k = 0; k < nomi.length; k++) {
      const prima = out.length;
      aggiungi(p, nomi[(i + k) % nomi.length], Math.floor(i / prodotti.length), "rotazione");
      if (out.length > prima) break;
    }
  }
  return out;
}
