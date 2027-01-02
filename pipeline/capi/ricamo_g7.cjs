// Dal marchio vettoriale alle maschere del ricamo: rosso = G, verde = 7. uso: node ricamo_g7.cjs g7-elegante.svg maschere.png [pieno]
const { chromium } = require("playwright"), fs = require("fs"), [, , svg, esce, pieno] = process.argv;   // pieno: filo più grosso e 7 senza fessura, per il ricamo visto da lontano
let s = fs.readFileSync(svg, "utf8").replace(/\n/g, "");
s = s.replace(/<defs>.*?<\/defs>/g, "").replace(/<path[^>]*url\(#fl1\)[^>]*>(<\/path>)?/g, "").replace(/<polygon[^>]*fill="url\(#fl1\)"[^>]*>(<\/polygon>)?/g, "");
// il filo ha uno spessore minimo: le linee sottili crescono appena, gli incroci restano quelli del marchio
s = s.replaceAll('stroke="url(#gpure)" stroke-width="3"', 'stroke="#f00" stroke-width="3.5"').replaceAll('stroke="url(#gpure)" stroke-width="1.2"', 'stroke="#f00" stroke-width="1.9"').replaceAll('stroke="url(#gpure)" stroke-width="2.4"', 'stroke="#f00" stroke-width="3"')
  .replaceAll("#E4E7EB", "#0f0").replace('stroke-width="1.1"', 'stroke-width="1.5"').replaceAll("#050505", "#000").replace('width="200" height="200">', 'width="2400" height="2400">');
if (pieno) s = s.replaceAll('#f00" stroke-width="3.5"', '#f00" stroke-width="5.4"').replaceAll('#f00" stroke-width="1.9"', '#f00" stroke-width="3"').replace('stroke-width="1.5"', 'stroke-width="0"').replaceAll('fill="#0f0"', 'fill="#0f0" stroke="#0f0" stroke-width="1.4"');
(async () => { const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 2400, height: 2400 } }); await p.setContent(`<body style="margin:0;background:#000">${s}`); await p.screenshot({ path: esce }); await b.close(); })();
