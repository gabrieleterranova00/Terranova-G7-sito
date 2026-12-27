# L'entrata di SEVENFROST

Il G7 di metallo, la linea che si apre su SEVENFROST, il lupo che si ricama. Un solo motore, `public/assets/js/entrata.js`, disegna
su una tela 2D ed è una funzione del tempo in secondi: lo usano il video, la home (`public/assets/js/intro.js`) e lo schermo in fondo alla galleria.

- `node scatta.cjs prova 3.4,4.1,7` fotografa alcuni istanti a 1080 x 1920; `node scatta.cjs seq q 60 0 624` fa tutti i fotogrammi del video.
  Servono i fotogrammi del G7 di metallo in `f/`: `mkdir f && ffmpeg -i ../../public/assets/entrata/g7-metallo.mp4 -q:v 2 f/%04d.jpg`.
- `sh monta.sh` monta il video con la musica (`musica.mp4`, non è nel repository).
- `mkdir -p s && node sito.cjs telefono 390 844 2 film` prova la home con le stesse regole di sicurezza di Netlify; gli altri modi sono
  `nofilm` (il telefono non fa partire il filmato), `salta` (un tocco), `seconda` (visita già fatta), `ridotto` (meno movimento), `lento` (rete lenta).
  `python3 griglia.py telefono 230 8` mette gli scatti su un foglio.
- `maschere.cjs`, `lupi.py`, `punti.cjs` preparano le immagini del lupo dai tracciati del marchio: contorno, segni, luce, ricamo, alone.

Opzioni del motore: `disegnato` traccia il G7 a linee al posto del filmato; `diretto` fa un lupo solo, già ricamato e al suo posto; `fondo: false` lascia la tela trasparente.
