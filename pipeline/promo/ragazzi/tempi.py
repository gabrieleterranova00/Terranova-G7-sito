# Dai tempi delle frasi (frasi.json) ricava i tempi di musica ed effetti: python tempi.py <uscita.json>
import json, os, sys
J = json.load(open(os.path.dirname(os.path.abspath(__file__)) + "/frasi.json")); f = {k: v[1] for k, v in J["frasi"].items()}; e = J["fine"]
mezzo = lambda x: round(x * 2) / 2; e0 = f["e1"] - .12
tic = [[f["non"] + .3 + i * .16, .10, 3200] for i in range(21)] + [[f["gar"] + .5 + i * .11, .16, 1500] for i in range(48)] + [[f["par"] + i * .11, .13, 1500] for i in range(16)] + [[f["b2"] + 1.15 + 2.0 * (i / 32) ** .55, .09, 2300] for i in range(33)]
tic += [[f["cen"] + 1.75 + i * .035, .08, 1100] for i in range(25)] + [[e0 + 1.0 + i * .14, .22, 2600] for i in range(5)] + [[e0 + 2.0, .3, 1700]]
T = {"durata": e, "ritmo": [mezzo(f["h3"]), mezzo(f["cer"] + .5)], "pause": [[mezzo(f["ade"]), mezzo(f["i3"])]],
     "impatti": [f["h2"] + .95, f["a2"] - .05, f["b2"] + 3.1, f["ann"] - .02, f["i3"] + .95, f["cap"], e0 + 3.17],
     "soffi": [f["h4"] - .1, f["a1"] - .1, f["mol"], f["due"], f["tre"], f["dici"], f["b1"] - .1, f["piz"] + .4, f["b2"] - .1, f["par"] - .1, f["c1"] - .1, f["c2"], f["sto"], f["nes"], f["i2"], f["p2"] - .05, f["p3"], e0 + .22, e0 + 2.17, e0 + 2.62] + [f["ves"] + .6 + i * .8 for i in range(3)],
     "campane": [f["h1"] + 1.6, f["un"], f["due"] + .1, f["tre"] + .2, f["a2"] + 2.0, f["gar"] + .3, f["b2"] + 2.1, f["sol"] + .2, f["dag"], f["ade"] + .35, f["se"], f["i3"], e0 + 3.12, e0 + 3.8], "tic": tic, "respiri": [[f["i1"] - .35, f["ann"] - .12, .1]],
     "voci": {"voce": 0}, "giu": .7, "voce": 1.5, "eco": .25, "tieni": .3}
json.dump(T, open(sys.argv[1], "w"))
