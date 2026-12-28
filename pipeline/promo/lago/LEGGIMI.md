# Video «lupo sul lago» (14,7 s)
Occhi del lupo, cammino sul ghiaccio, il lupo vero diventa il lupo del marchio, poi la parete con i sei capi e Avvisami.

Il filmato di partenza `lago-lupo.mp4` (Grok, 704x1280, 24/s) non sta nel repository. Va a 30/s fotogramma per fotogramma. Gli script leggono e scrivono nella cartella corrente; i percorsi `public/` e `pipeline/` sono dalla radice del progetto.

1. `parete.cjs`: registra la parete della galleria senza menu, `FPS=40 node parete.cjs parete 0 1 3368-3480`.
2. `posto.py`: trova dove sta il lupo sulla parete (toglie 190 all'altezza; `lupo.py` usa SU = 236, quindi vanno tolti altri 46).
3. `lupo.py <pezzo> <pezzi>`: tutti i fotogrammi. Punti del muso al fotogramma 348, seguiti nel filmato, e gli stessi punti nel logo.
4. `suono.py`: vento e passi di sintesi, a tempo con le zampe, più i suoni della galleria.
5. `montaggio.html`: composizione HyperFrames (film.mp4 e audio.wav in `assets/`).
