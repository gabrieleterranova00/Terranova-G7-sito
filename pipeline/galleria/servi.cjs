// serve la cartella della galleria ai controlli automatici, anche a pezzi: senza, il filmato del G7 non si può spostare nel tempo
const http = require("http"), fs = require("fs"), path = require("path");
const T = { html: "text/html", css: "text/css", js: "text/javascript", json: "application/json", svg: "image/svg+xml", webp: "image/webp", png: "image/png", woff2: "font/woff2", mp4: "video/mp4", mp3: "audio/mpeg" };
module.exports = (R, intestazioni = {}, porta = 0) => http.createServer((q, r) => { const f = path.join(R, q.url === "/" ? "index.html" : q.url.split("?")[0]); fs.readFile(f, (e, b) => {
  if (e) { r.writeHead(404); return r.end(); } const h = { ...intestazioni, "content-type": T[f.split(".").pop()] || "application/octet-stream", "accept-ranges": "bytes" }, g = /bytes=(\d+)-(\d*)/.exec(q.headers.range || "");
  if (g) { const a = +g[1], z = g[2] ? +g[2] : b.length - 1; r.writeHead(206, { ...h, "content-range": `bytes ${a}-${z}/${b.length}`, "content-length": z - a + 1 }); return r.end(b.subarray(a, z + 1)); }
  r.writeHead(200, { ...h, "content-length": b.length }); r.end(b); }); }).listen(porta);
