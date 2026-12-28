# Dai tempi delle frasi (frasi.json) ricava i tempi di musica ed effetti: python tempi.py <uscita.json> [cartella voci]
import json, os, sys
J = json.load(open(os.path.dirname(os.path.abspath(__file__)) + "/frasi.json")); f = {k: v[1] for k, v in J["frasi"].items()}; e = J["fine"]
mezzo = lambda x: round(x * 2) / 2
tic = [[f["a1"] + 1.35 + i * .066, .10, 3200] for i in range(20)] + [[f["b1"] + 1.5 + i * .09, .13, 1500] for i in range(22)] + [[f["b2"] + .8 + 1.35 * (i / 26) ** .55, .09, 2300] for i in range(27)]
tic += [[f["c1"] + 2.35 + i * .035, .08, 1100] for i in range(25)] + [[f["e1"] + .88 + i * .14, .22, 2600] for i in range(5)] + [[f["e1"] + 1.88, .3, 1700]]
T = {"durata": e, "ritmo": [mezzo(f["h3"]), mezzo(e - 2)], "pause": [[mezzo(f["i1"] - 1), mezzo(f["i3"] + 1)]],
     "impatti": [f["h2"] + .95, f["b2"] + 2.1, f["i1"] - .06, f["i3"] + .95, f["p3"] - .1, f["e1"] + 3.05], "soffi": [f["h4"], f["a1"] - .1, f["a2"] - .05, f["a2"] + .75, f["b1"] - .1, f["b2"] - .1, f["c1"] - .1, f["c2"] + .5, f["i2"] + .3, f["p2"] - .05, f["e1"] + .1, f["e1"] + 2.05, f["e1"] + 2.5],
     "campane": [f["h1"] + 1.75, f["a1"] + 2.6, f["a2"] + 1.8, f["b1"] + 1.3, f["b2"] + 1.5, f["c2"] + 1.1, f["i2"] + 2.5, f["i3"], f["e1"] + 3.0, f["e1"] + 3.7], "tic": tic,
     "voci": {k: v for k, v in f.items() if len(sys.argv) > 2 and os.path.exists(f"{sys.argv[2]}/{k}.wav")}, "giu": .76, "voce": 1.45, "eco": .35, "tieni": .3}
json.dump(T, open(sys.argv[1], "w"))
