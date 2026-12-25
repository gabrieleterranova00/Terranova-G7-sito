// Cancellazione automatica dei dati che non servono più (vedi l'informativa privacy).
import { store } from "./store.mjs";

export const MESI_RICHIESTE = 12;

export async function pulisci(now = new Date()) {
  const s = await store("terranova");
  const limite = new Date(now);
  limite.setMonth(limite.getMonth() - MESI_RICHIESTE);
  const n = { richieste: 0, avvisi: 0, tentativi: 0, sessioni: 0 };
  const passa = async (prefisso, scaduto, voce) => {
    for (const k of await s.list(prefisso)) {
      const r = await s.getJSON(k);
      if (r && scaduto(r)) {
        await s.del(k);
        n[voce]++;
      }
    }
  };
  await passa("req/", (r) => new Date(r.createdAt) < limite, "richieste");
  await passa("avv/", (r) => Boolean(r.avvisatoIl), "avvisi");
  await passa("rl/", (r) => r.reset < now.getTime(), "tentativi");
  await passa("sessions/", (r) => r.exp < now.getTime(), "sessioni");
  return n;
}
