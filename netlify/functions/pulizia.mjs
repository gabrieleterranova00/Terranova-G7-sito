// Funzione programmata: Netlify la esegue una volta al giorno (solo sul sito pubblicato).
import { pulisci } from "../lib/pulizia.mjs";

export default async () => {
  console.log("[pulizia]", JSON.stringify(await pulisci()));
  return new Response("ok");
};

export const config = { schedule: "@daily" };
