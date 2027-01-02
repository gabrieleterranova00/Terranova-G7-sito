// node scripts/collezione.mjs · usa lo stesso modello del browser, senza avviare il sito.
import { readFileSync, writeFileSync } from "node:fs";
import { runInNewContext } from "node:vm";

const file = (path) => new URL("../public/" + path, import.meta.url);
const leggi = (path) => readFileSync(file(path), "utf8");
const { products } = JSON.parse(leggi("data/catalogo-iniziale.json"));
const modello = leggi("assets/js/site.js").match(/\/\/ Inizio modello schede[^\n]*\n([\s\S]+?)\/\/ Fine modello schede/)[1];
const h = (tag, attrs, ...figli) => ({ tag, attrs, figli });
const svgUso = (cls, id) => h("svg", { class: cls, "aria-hidden": "true" }, h("use", { href: "#" + id }));
const euro = new Intl.NumberFormat("it-IT", { style: "currency", currency: "EUR" });
const price = (p) => p.price == null ? "Prezzo su richiesta" : euro.format(p.price);
const card = runInNewContext(modello + "\ncard", { h, svgUso, price, giostra: { aggiungi() {} } });

const escape = (v) => String(v).replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
function html(n) {
  if (typeof n === "string") return escape(n);
  const { tag, attrs: { text, ...attrs }, figli } = n;
  const attributi = Object.entries(attrs).filter(([, v]) => v != null && v !== false)
    .map(([k, v]) => ` ${k}="${escape(v)}"`).join("");
  const inizio = `<${tag}${attributi}>`;
  if (tag === "img") return inizio;
  return inizio + escape(text ?? "") + figli.flat().filter(Boolean).map(html).join("") + `</${tag}>`;
}

let pagina = leggi("index.html");
for (const linea of ["elegante", "sportiva"]) {
  const capi = products.filter((p) => p.visible && p.line === linea).sort((a, b) => a.order - b.order);
  const griglia = `<div class="griglia" id="griglia-${linea}">`;
  const start = pagina.indexOf(griglia);
  const end = pagina.indexOf("\n    </div>\n  </section>", start);
  if (start < 0 || end < 0 || end > pagina.indexOf("</section>", start)) throw new Error(`Griglia ${linea} non trovata`);
  pagina = pagina.slice(0, start) + griglia + "\n        " + capi.map(card).map(html).join("\n        ") + "\n      </div>" + pagina.slice(end);
}
writeFileSync(file("index.html"), pagina);
