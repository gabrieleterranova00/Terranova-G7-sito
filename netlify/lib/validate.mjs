// Server-side validation: every value that reaches the store passes through here.
import { HttpError } from "./http.mjs";

export const LINES = ["elegante", "sportiva"];
export const CATEGORIES = ["t-shirt", "polo", "maglione", "felpa", "accessori", "altro"];
export const SIZES = ["XS", "S", "M", "L", "XL", "XXL", "XXXL", "Taglia unica"];
export const REQUEST_TYPES = ["informazioni", "ordine"];
export const REQUEST_STATUS = ["nuova", "in-lavorazione", "completata", "annullata"];

const EMAIL_RE = /^[^\s@<>()[\]\\,;:"]{1,64}@[^\s@<>()[\]\\,;:"]{1,180}\.[a-z]{2,24}$/i;
const IMG_RE = /^\/(assets\/img\/prodotti\/[a-z0-9-]+\.(webp|jpg|png)|api\/media\/img-[a-z0-9-]+\.(webp|jpg|png))$/;

const clean = (s) => String(s).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "").trim();

export function text(v, field, { min = 0, max = 200, required = false } = {}) {
  if (v === undefined || v === null) v = "";
  if (typeof v !== "string" && typeof v !== "number") throw new HttpError(400, `Il campo «${field}» non è valido.`);
  const s = clean(v);
  if (required && !s) throw new HttpError(400, `Il campo «${field}» è obbligatorio.`);
  if (s && s.length < min) throw new HttpError(400, `Il campo «${field}» è troppo corto.`);
  if (s.length > max) throw new HttpError(400, `Il campo «${field}» è troppo lungo (massimo ${max} caratteri).`);
  return s;
}

export function oneOf(v, field, list, { required = true } = {}) {
  if ((v === undefined || v === null || v === "") && !required) return "";
  if (!list.includes(v)) throw new HttpError(400, `Il campo «${field}» non è valido.`);
  return v;
}

export function email(v, field = "email", { required = true } = {}) {
  const s = text(v, field, { max: 254, required });
  if (s && !EMAIL_RE.test(s)) throw new HttpError(400, "Indirizzo email non valido.");
  return s.toLowerCase();
}

export function phone(v, field = "telefono") {
  const s = text(v, field, { max: 30 });
  if (s && !/^\+?[0-9 ().-]{6,30}$/.test(s)) throw new HttpError(400, "Numero di telefono non valido.");
  return s;
}

export function int(v, field, min, max, def) {
  if ((v === undefined || v === null || v === "") && def !== undefined) return def;
  const n = Number(v);
  if (!Number.isInteger(n) || n < min || n > max) throw new HttpError(400, `Il campo «${field}» non è valido.`);
  return n;
}

export function bool(v) {
  return v === true || v === "true" || v === 1 || v === "1" || v === "on";
}

export function slug(s) {
  return String(s).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60);
}

export function product(input, { id } = {}) {
  const name = text(input.name, "nome", { min: 2, max: 80, required: true });
  let price = input.price;
  if (price === "" || price === undefined || price === null) price = null;
  else {
    price = Number(String(price).replace(",", "."));
    if (!Number.isFinite(price) || price < 0 || price > 100000) throw new HttpError(400, "Il prezzo non è valido.");
    price = Math.round(price * 100) / 100;
  }
  const list = (v, field, max, each) => {
    if (v === undefined || v === null) return [];
    if (!Array.isArray(v)) throw new HttpError(400, `Il campo «${field}» non è valido.`);
    if (v.length > max) throw new HttpError(400, `Troppi valori in «${field}».`);
    return v.map(each);
  };
  const colors = list(input.colors, "colori", 12, (c) => text(c, "colore", { max: 60, required: true }));
  const sizes = list(input.sizes, "taglie", 10, (t) => oneOf(t, "taglia", SIZES));
  const images = list(input.images, "foto", 12, (im) => {
    if (!im || typeof im !== "object") throw new HttpError(400, "Foto non valida.");
    const src = text(im.src, "foto", { max: 200, required: true });
    const thumb = text(im.thumb || im.src, "foto", { max: 200, required: true });
    if (!IMG_RE.test(src) || !IMG_RE.test(thumb)) throw new HttpError(400, "Indirizzo della foto non valido.");
    return { src, thumb, alt: text(im.alt, "descrizione della foto", { max: 160 }) };
  });
  return {
    id: id || slug(input.id || name) || `prodotto-${Date.now()}`,
    line: oneOf(input.line, "linea", LINES),
    category: oneOf(input.category, "categoria", CATEGORIES),
    name,
    description: text(input.description, "descrizione", { max: 1500 }),
    price,
    colors,
    sizes,
    images,
    visible: bool(input.visible),
    featured: bool(input.featured),
    disponibile: bool(input.disponibile),
    order: int(input.order, "ordine", 0, 9999, 0),
  };
}

export function settings(input) {
  const block = (v, field) => {
    v = v && typeof v === "object" ? v : {};
    return { titolo: text(v.titolo, `${field} · titolo`, { max: 80 }), testo: text(v.testo, `${field} · testo`, { max: 400 }) };
  };
  const c = input.contatti && typeof input.contatti === "object" ? input.contatti : {};
  let instagram = text(c.instagram, "Instagram", { max: 120 });
  if (instagram && !/^(@?[a-zA-Z0-9._]{1,30}|https:\/\/(www\.)?instagram\.com\/[a-zA-Z0-9._]{1,30}\/?)$/.test(instagram))
    throw new HttpError(400, "Indicare il nome utente Instagram (es. @terranova) o il link al profilo.");
  let tiktok = text(c.tiktok, "TikTok", { max: 120 });
  if (tiktok && !/^(@?[a-zA-Z0-9._]{2,24}|https:\/\/(www\.)?tiktok\.com\/@[a-zA-Z0-9._]{2,24}\/?)$/.test(tiktok))
    throw new HttpError(400, "Indicare il nome utente TikTok (es. @sevenfrost) o il link al profilo.");
  const whatsapp = text(c.whatsapp, "WhatsApp", { max: 20 });
  if (whatsapp && !/^\+?[0-9]{6,15}$/.test(whatsapp.replace(/\s/g, "")))
    throw new HttpError(400, "Il numero WhatsApp deve contenere solo cifre, con il prefisso internazionale (es. 393331234567).");
  return {
    heroElegante: block(input.heroElegante, "Linea elegante"),
    heroSportiva: block(input.heroSportiva, "Linea sportiva"),
    chiSiamo: text(input.chiSiamo, "Chi siamo", { max: 2000 }),
    ordini: text(input.ordini, "Come ordinare", { max: 600 }),
    contatti: {
      email: email(c.email, "email", { required: false }),
      telefono: phone(c.telefono),
      whatsapp: whatsapp.replace(/\s/g, ""),
      instagram,
      tiktok,
      indirizzo: text(c.indirizzo, "indirizzo", { max: 200 }),
    },
    orari: text(input.orari, "orari", { max: 300 }),
    avviso: text(input.avviso, "avviso", { max: 160 }),
    titolare: text(input.titolare, "titolare", { max: 300 }),
    guidaTaglie: guidaTaglie(input.guidaTaglie),
  };
}

// Guida alle taglie: per ogni tipo di capo, larghezza e lunghezza in centimetri per taglia.
// Le caselle vuote non compaiono; un tipo di capo senza misure non mostra la guida.
export const GUIDA_CAPI = ["t-shirt", "polo", "maglione"];
export const GUIDA_TAGLIE = ["S", "M", "L", "XL", "XXL"];
const MISURE = { larghezza: "larghezza", lunghezza: "lunghezza" };
function guidaTaglie(input) {
  const g = input && typeof input === "object" ? input : {};
  const out = { nota: text(g.nota, "guida alle taglie · nota", { max: 300 }) };
  for (const capo of GUIDA_CAPI) {
    const c = g[capo] && typeof g[capo] === "object" ? g[capo] : {};
    out[capo] = {};
    for (const t of GUIDA_TAGLIE) {
      const r = c[t] && typeof c[t] === "object" ? c[t] : {};
      const riga = {};
      for (const [k, nome] of Object.entries(MISURE)) {
        const v = text(r[k], `guida ${capo} ${t} · ${nome}`, { max: 6 }).replace(",", ".");
        if (v && !(/^[0-9]{1,3}(\.[0-9])?$/.test(v) && Number(v) >= 20 && Number(v) <= 200))
          throw new HttpError(400, `Guida alle taglie, ${capo} ${t}: scrivi la ${nome} in centimetri (es. 52 o 52,5).`);
        riga[k] = v;
      }
      out[capo][t] = riga;
    }
  }
  return out;
}

export function customerRequest(input, products) {
  if (text(input.sito, "sito", { max: 200 })) throw new HttpError(400, "Richiesta non valida.");
  const tipo = oneOf(input.tipo, "tipo di richiesta", REQUEST_TYPES);
  const out = {
    tipo,
    nome: text(input.nome, "nome", { min: 2, max: 80, required: true }),
    email: email(input.email),
    telefono: phone(input.telefono),
    prodottoId: "",
    prodotto: "",
    colore: text(input.colore, "colore", { max: 60 }),
    taglia: oneOf(input.taglia, "taglia", SIZES, { required: false }),
    quantita: int(input.quantita, "quantità", 1, 50, 1),
    messaggio: text(input.messaggio, "messaggio", { max: 2000, required: tipo === "informazioni" }),
  };
  if (input.prodottoId) {
    const p = products.find((x) => x.id === input.prodottoId && x.visible);
    if (!p) throw new HttpError(400, "Il prodotto scelto non è disponibile.");
    out.prodottoId = p.id;
    out.prodotto = p.name;
  } else if (tipo === "ordine") {
    throw new HttpError(400, "Scegli il capo che vuoi ordinare.");
  }
  if (!bool(input.consenso)) throw new HttpError(400, "Per inviare la richiesta serve il consenso al trattamento dei dati.");
  return out;
}

// «Avvisami»: chi vuole sapere quando un capo arriva. Solo l'email è obbligatoria.
export function waitlistEntry(input, products) {
  if (text(input.sito, "sito", { max: 200 })) throw new HttpError(400, "Richiesta non valida.");
  const p = products.find((x) => x.id === input.prodottoId && x.visible);
  if (!p) throw new HttpError(400, "Il capo scelto non è disponibile.");
  const taglia = oneOf(input.taglia, "taglia", SIZES, { required: false });
  if (!taglia && p.sizes.length) throw new HttpError(400, "Scegli la taglia.");
  if (taglia && p.sizes.length && !p.sizes.includes(taglia)) throw new HttpError(400, "Taglia non disponibile per questo capo.");
  const colore = text(input.colore, "colore", { max: 60 });
  if (colore && !p.colors.includes(colore)) throw new HttpError(400, "Colore non disponibile per questo capo.");
  let social = text(input.social, "profilo social", { max: 60 });
  if (social && !/^@?[a-zA-Z0-9._]{1,40}$/.test(social)) throw new HttpError(400, "Scrivi il nome del profilo, per esempio @nome.");
  if (social && !social.startsWith("@")) social = `@${social}`;
  if (!bool(input.consenso)) throw new HttpError(400, "Serve il consenso per poterti avvisare.");
  return {
    prodottoId: p.id, prodotto: p.name, taglia, colore: colore || (p.colors.length === 1 ? p.colors[0] : ""),
    email: email(input.email), nome: text(input.nome, "nome", { max: 80 }), social,
  };
}
