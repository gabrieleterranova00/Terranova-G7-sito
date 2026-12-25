// Metriche → punteggio → top 20% → varianti (nuovo hook, visual o angolo) per il batch successivo.
import { ANGOLI } from "../scripts/generate.mjs";

const num = (v) => Number(String(v ?? "").replace(",", ".")) || 0;

export function punteggi(righe) {
  const per = new Map();
  for (const r of righe) {
    if (!r.id || num(r.views) <= 0) continue;
    const a = per.get(r.id) || { id: r.id, views: 0, ret: 0, eng: 0, iscritti: 0 };
    const v = num(r.views);
    const ret = num(r.duration_seconds) ? num(r.avg_watch_seconds) / num(r.duration_seconds) : num(r.completion_rate);
    a.views += v;
    a.ret += ret * v;
    a.eng += num(r.likes) + num(r.comments) + num(r.shares) + num(r.saves);
    a.iscritti += num(r.signups);
    per.set(r.id, a);
  }
  const lista = [...per.values()].map((a) => ({ id: a.id, views: a.views, retention: a.ret / a.views, engagement: a.eng / a.views, iscrittiPerMille: (a.iscritti / a.views) * 1000 }));
  const max = (k) => Math.max(...lista.map((x) => x[k]), 1e-9);
  const m = { r: max("retention"), e: max("engagement"), i: max("iscrittiPerMille") };
  for (const x of lista) x.punteggio = 0.45 * (x.retention / m.r) + 0.3 * (x.engagement / m.e) + 0.25 * (x.iscrittiPerMille / m.i);
  return lista.sort((a, b) => b.punteggio - a.punteggio);
}

export function varianti(lista, video, { minimo = 5 } = {}) {
  if (lista.length < minimo) return { top: [], varianti: [], nota: `Servono almeno ${minimo} video con dati (ora ${lista.length}).` };
  const top = lista.slice(0, Math.ceil(lista.length * 0.2));
  const out = [];
  for (const t of top) {
    const v = video.find((x) => x.id === t.id);
    if (!v) continue;
    const s = v.script;
    out.push({ daVideo: v.id, prodottoId: s.prodottoId, angolo: s.angolo, hookN: s.hookN + 1, cambia: "hook" });
    for (const angolo of Object.keys(ANGOLI).filter((a) => a !== s.angolo)) out.push({ daVideo: v.id, prodottoId: s.prodottoId, angolo, hookN: 0, cambia: "visual e angolo" });
  }
  return { top, varianti: out, nota: "" };
}
