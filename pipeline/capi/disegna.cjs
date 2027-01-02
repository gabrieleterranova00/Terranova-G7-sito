// Disegna ogni .svg di una cartella in un .png in bianco e nero, grande il doppio.
const { chromium } = require("playwright"), fs = require("fs"), d = process.argv[2];
(async () => { const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1254, height: 1254 }, deviceScaleFactor: 2 });
  for (const f of fs.readdirSync(d).filter(f => f.endsWith(".svg"))) { await p.setContent(`<body style="margin:0;background:#000">${fs.readFileSync(d + "/" + f, "utf8")}`); await p.screenshot({ path: d + "/" + f.replace(".svg", ".png") }); }
  await b.close(); })();
