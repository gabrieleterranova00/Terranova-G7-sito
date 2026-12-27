# Galleria 3D SEVENFROST (prova)

Pagina separata dal sito: non sta in `public/`, quindi non va online con Netlify.

- `sito/`: la pagina (three.js 0.188, licenza MIT in `sito/lib/LICENZA-three.txt`).
- `prepara.py`: ricava dalle foto dei capi i rilievi, i loghi, il lupo di punti e le texture.
- `luce/sala.py` e `luce/unisci.py`: calcolano la luce della sala con Blender e la uniscono in `sito/a/luci.webp`.
- `scatta.cjs`: immagini di controllo. `vivo.cjs`: prova con scorrimento vero e versione ferma. `registra.cjs`: fotogrammi per il video verticale.

Il pulsante Avvisami apre https://sevenfrost.it/.
