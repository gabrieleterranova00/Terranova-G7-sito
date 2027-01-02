// Prepara la galleria 3D per la home: da pipeline/galleria/sito a public/assets/galleria.
// uso: ESBUILD=/percorso/esbuild node scripts/galleria.mjs     (da rifare quando cambia la galleria)
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
const R = new URL("..", import.meta.url).pathname, D = R + "pipeline/galleria/sito/", O = R + "public/assets/galleria/", esb = process.env.ESBUILD || "esbuild";
fs.mkdirSync(O + "a/suoni", { recursive: true }); fs.mkdirSync(O + "f", { recursive: true });

// programma: un file solo, senza le parti di three.js che non servono
execFileSync(esb, [D + "mostra.js", "--bundle", "--minify", "--format=esm", "--target=es2020", "--legal-comments=eof", `--outfile=${O}mostra.js`], { stdio: "inherit" });

// stile: tutto dentro .galleria, senza le regole della pagina da sola
let c = fs.readFileSync(D + "stile.css", "utf8");
const togli = (re) => { if (!re.test(c)) throw new Error("regola non trovata: " + re); c = c.replace(re, ""); };
togli(/@font-face \{[^}]*\}\s*/g); togli(/^:root \{.*\}\n/m); togli(/^html \{.*\}\n/m); togli(/^body \{.*\}\n/m); togli(/^header \{.*\}\n/m); togli(/^header::before \{.*\}\n/m); togli(/^main \{.*\}\n/m); togli(/^  header \{.*\}\n/gm);
c = c.split("\n").filter((l) => !/^\s*\.(marchio|avviso|piatto)\b/.test(l)).join("\n");
c = c.replaceAll("html:not(.piatto) ", "&.galleria ").replace(/^(\s*)\.(suona|dentro) /gm, "$1&.$2 ").replaceAll(", .dentro ", ", &.dentro ").replaceAll("} .suona ", "} &.suona ").replace(/^#(scena|velo|attesa)/gm, "& #$1").replaceAll("position: fixed", "position: absolute");
// le animazioni non possono stare dentro una regola: fuori
let moti = ""; c = c.replace(/^@keyframes .*\}$/gm, (k) => { moti += k + "\n"; return ""; });
const fonti = `@font-face { font-family: "Montserrat"; src: url("/assets/galleria/f/m900-n.woff2") format("woff2"); font-weight: 900; font-display: swap; }
@font-face { font-family: "Montserrat"; src: url("/assets/galleria/f/m900-i.woff2") format("woff2"); font-weight: 900; font-style: italic; font-display: swap; }\n`;
const tutto = `${fonti}${moti}.galleria { --notte: #04060a; --avorio: #f3f1ec; --ghiaccio: #b9d8ea; --inchiostro: #0e1a30; color: var(--avorio); font: 400 17px/1.5 "DM Sans", system-ui, sans-serif;\n${c}\n}\n${fs.readFileSync(D + "casa.css", "utf8")}`;
fs.writeFileSync(O + "galleria.css", execFileSync(esb, ["--loader=css", "--minify", "--target=safari15,chrome100,firefox100"], { input: tutto }));

// dati: i modelli viaggiano in binario (un quarto in meno del testo), il resto è copiato
for (const f of fs.readdirSync(D + "a")) {
  const da = D + "a/" + f;
  if (f === "suoni") for (const s of fs.readdirSync(da)) fs.copyFileSync(`${da}/${s}`, `${O}a/suoni/${s}`);
  else if (f.endsWith(".json")) fs.writeFileSync(`${O}a/${path.basename(f, ".json")}.bin`, Buffer.from(JSON.parse(fs.readFileSync(da, "utf8")).b, "base64"));
  else if (!f.startsWith("scritta-")) fs.copyFileSync(da, `${O}a/${f}`);
}
for (const f of ["m900-n.woff2", "m900-i.woff2"]) fs.copyFileSync(D + "f/" + f, O + "f/" + f);
fs.copyFileSync(D + "lib/LICENZA-three.txt", O + "LICENZA-three.txt");
const peso = (d) => fs.readdirSync(d, { withFileTypes: true }).reduce((s, f) => s + (f.isDirectory() ? peso(d + f.name + "/") : fs.statSync(d + f.name).size), 0);
console.log("galleria pronta:", (peso(O) / 1e6).toFixed(1), "MB · programma", (fs.statSync(O + "mostra.js").size / 1e3).toFixed(0), "kB");
