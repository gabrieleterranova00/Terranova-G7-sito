# Galleria 3D SEVENFROST (prova)

Pagina separata dal sito: non sta in `public/`, quindi non va online con Netlify.

Ambientazione: padiglione di vetro nella neve, scelto tra le tre immagini di `riferimenti/` (la numero 2, create con Grok). Le immagini servono solo da riferimento: nella pagina è tutto ricostruito in 3D.

- `sito/`: la pagina (three.js 0.188, licenza MIT in `sito/lib/LICENZA-three.txt`).
- `mostra.json`: misure del padiglione e posizioni dei capi usate per calcolare la luce.
- `prepara.py`: ricava dalle foto dei capi i rilievi, i loghi, il lupo di punti e le texture. `prepara.py testo` converte i `.bin` in `.json`.
- `luce/padiglione.py` e `luce/unisci.py`: costruiscono il padiglione, calcolano la luce con Blender e la uniscono in `sito/a/luci.webp` e `sito/a/luci-led.webp`.
- `bosco/abeti.py`: i quattro abeti innevati (Blender); `bosco/unisci.py` li unisce in `sito/a/abeti.webp`.
- `piume.py`: la brina sui vetri (`sito/a/piume.webp`).
- `scatta.cjs`: immagini di controllo. `vivo.cjs`: prova con scorrimento vero e versione ferma. `registra.cjs`: fotogrammi per il video verticale.

La versione precedente, con la sala in cemento, è nel commit 61505d7.

Il pulsante Avvisami apre https://sevenfrost.it/.
