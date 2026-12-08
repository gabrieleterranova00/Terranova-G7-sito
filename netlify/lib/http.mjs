// Small helpers for building responses and reading requests.

export class HttpError extends Error {
  constructor(status, message, extra = {}) {
    super(message);
    this.status = status;
    this.extra = extra;
  }
}

const NO_STORE = { "cache-control": "no-store" };

export function json(data, status = 200, headers = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "x-content-type-options": "nosniff", ...NO_STORE, ...headers },
  });
}

export function errorResponse(err) {
  if (err instanceof HttpError) return json({ errore: err.message, ...err.extra }, err.status);
  console.error("[api]", err);
  return json({ errore: "Si è verificato un errore. Riprova tra poco." }, 500);
}

export async function readJSON(req, limit = 200_000) {
  const type = req.headers.get("content-type") || "";
  if (!type.includes("application/json")) throw new HttpError(415, "Formato della richiesta non valido.");
  const text = await req.text();
  if (text.length > limit) throw new HttpError(413, "Richiesta troppo grande.");
  try {
    const v = JSON.parse(text);
    if (v === null || typeof v !== "object" || Array.isArray(v)) throw new Error("not an object");
    return v;
  } catch {
    throw new HttpError(400, "Formato della richiesta non valido.");
  }
}

export function cookies(req) {
  const out = {};
  for (const part of (req.headers.get("cookie") || "").split(";")) {
    const i = part.indexOf("=");
    if (i > 0) out[part.slice(0, i).trim()] = decodeURIComponent(part.slice(i + 1).trim());
  }
  return out;
}

// Requests that change data must come from the site itself (defence against cross-site requests,
// together with the SameSite=Strict session cookie).
export function checkOrigin(req, { required = true } = {}) {
  const origin = req.headers.get("origin");
  const host = req.headers.get("x-forwarded-host") || new URL(req.url).host;
  if (!origin) {
    if (required) throw new HttpError(403, "Origine della richiesta non valida.");
    return;
  }
  let o;
  try {
    o = new URL(origin);
  } catch {
    throw new HttpError(403, "Origine della richiesta non valida.");
  }
  if (o.host !== host) throw new HttpError(403, "Origine della richiesta non valida.");
}

export function clientIp(req, context) {
  return (context && context.ip) || req.headers.get("x-nf-client-connection-ip") || req.headers.get("x-forwarded-for")?.split(",")[0].trim() || "0.0.0.0";
}
