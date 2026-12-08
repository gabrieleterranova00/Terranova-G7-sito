// Imposta il dominio definitivo negli indirizzi usati da motori di ricerca e social.
// Uso:  npm run dominio -- https://www.tuodominio.it
import { promises as fs } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "public");
const nuovo = (process.argv[2] || "").replace(/\/+$/, "");
if (!/^https:\/\/[a-z0-9.-]+\.[a-z]{2,}$/i.test(nuovo)) {
  console.error("Indica il dominio completo con https, ad esempio: npm run dominio -- https://www.tuodominio.it");
  process.exit(1);
}
let n = 0;
for (const f of ["index.html", "robots.txt", "sitemap.xml"]) {
  const p = path.join(root, f);
  const s = await fs.readFile(p, "utf8");
  const out = s.replace(/https:\/\/terranova\.netlify\.app|https:\/\/[a-z0-9.-]+(?=\/(sitemap\.xml|privacy\.html|assets\/|icona-512\.png))/gi, nuovo)
    .replace(/(<link rel="canonical" href=")https:\/\/[^"/]+/, `$1${nuovo}`)
    .replace(/(<meta property="og:url" content=")https:\/\/[^"/]+/, `$1${nuovo}`)
    .replace(/("url":\s*")https:\/\/[^"/]+/, `$1${nuovo}`)
    .replace(/(<loc>)https:\/\/[^<\/]+/g, `$1${nuovo}`);
  if (out !== s) { await fs.writeFile(p, out); n++; }
}
console.log(`Dominio impostato a ${nuovo} in ${n} file. Pubblica di nuovo il sito perché la modifica vada online.`);
