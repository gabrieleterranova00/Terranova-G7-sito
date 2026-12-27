// Local server for trying the site on your computer: `npm run dev`, then open http://localhost:8888
// It serves /public, runs the API function and keeps the data in the .dati-locali folder.
// ADMIN_SETUP_TOKEN defaults to "attivazione-locale-terranova" so you can create a test owner.
import http from "node:http";
import { promises as fs } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
process.env.TN_LOCAL_STORE ||= path.join(root, ".dati-locali");
process.env.ADMIN_SETUP_TOKEN ||= "attivazione-locale-terranova";
const { default: api } = await import("../netlify/functions/api.mjs");

const PORT = Number(process.env.PORT || 8888);
const PUBLIC = path.join(root, "public");
const TYPES = {
  ".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8", ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8", ".svg": "image/svg+xml", ".webp": "image/webp", ".mp4": "video/mp4", ".png": "image/png",
  ".jpg": "image/jpeg", ".woff": "font/woff", ".woff2": "font/woff2", ".txt": "text/plain; charset=utf-8",
  ".xml": "application/xml", ".ico": "image/x-icon", ".webmanifest": "application/manifest+json",
};
// The same security headers as netlify.toml (without upgrade-insecure-requests, which would break plain http).
const SECURITY = {
  "content-security-policy": "default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data: blob:; font-src 'self'; connect-src 'self'; form-action 'self'; frame-ancestors 'none'; base-uri 'self'; object-src 'none'",
  "x-content-type-options": "nosniff", "x-frame-options": "DENY", "referrer-policy": "strict-origin-when-cross-origin",
};

async function serveStatic(req, res, url) {
  let p = decodeURIComponent(url.pathname);
  if (p === "/admin") return res.writeHead(301, { location: "/admin/" }).end();
  if (p.endsWith("/")) p += "index.html";
  const file = path.normalize(path.join(PUBLIC, p));
  if (!file.startsWith(PUBLIC)) return res.writeHead(403).end();
  try {
    const data = await fs.readFile(file);
    res.writeHead(200, { "content-type": TYPES[path.extname(file)] || "application/octet-stream", ...SECURITY });
    res.end(data);
  } catch {
    const nf = await fs.readFile(path.join(PUBLIC, "404.html")).catch(() => "Pagina non trovata");
    res.writeHead(404, { "content-type": TYPES[".html"], ...SECURITY });
    res.end(nf);
  }
}

http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);
  try {
    if (url.pathname.startsWith("/api/")) {
      const chunks = [];
      for await (const c of req) chunks.push(c);
      const body = chunks.length ? Buffer.concat(chunks) : undefined;
      const request = new Request(url, { method: req.method, headers: req.headers, body: ["GET", "HEAD"].includes(req.method) ? undefined : body });
      const r = await api(request, { ip: req.socket.remoteAddress });
      const headers = Object.fromEntries(r.headers);
      res.writeHead(r.status, { ...SECURITY, ...headers });
      res.end(Buffer.from(await r.arrayBuffer()));
      return;
    }
    await serveStatic(req, res, url);
  } catch (e) {
    console.error(e);
    res.writeHead(500).end("Errore del server locale");
  }
}).listen(PORT, () => {
  console.log(`TERRANOVA in locale: http://localhost:${PORT}`);
  console.log(`Pannello: http://localhost:${PORT}/admin/  · codice di attivazione locale: ${process.env.ADMIN_SETUP_TOKEN}`);
});
