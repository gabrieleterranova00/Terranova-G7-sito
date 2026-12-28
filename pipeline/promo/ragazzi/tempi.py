# Dai tempi delle frasi (frasi.json) ricava i tempi di musica ed effetti: python tempi.py <uscita.json>
import json, os, sys
J = json.load(open(os.path.dirname(os.path.abspath(__file__)) + "/frasi.json")); f = {k: v[1] for k, v in J["frasi"].items()}; e = J["fine"]
mezzo = lambda x: round(x * 2) / 2; e0 = f["e1"] - .12
scorre = lambda t0, d, v=.05: [[t0 + d * .5 * (i / 14) ** .8, v + .004 * i, 2400 + 110 * i] for i in range(15)]   # la luce che corre sul bordo dei numeri
nasce = lambda t: [[t + .06, .12, 1700], [t + .3, .16, 2300]]   # un riquadro che nasce
tic = [[f["asc"] + .12 + i * .042, .08, 2600] for i in range(15)] + scorre(f["b1"] + .06, 1.05) + nasce(f["stu"] - .16) + nasce(f["piz"] - .12)
tic += [[f["gar"] + a + i * .34 / n, .16, 1500 + 40 * i] for a, n in ((.12, 6), (.82, 8), (1.38, 4)) for i in range(n)] + [[f["gar"] + 1.8 + i * .075, .1, 3000] for i in range(7)] + [[f["par"] + .1 + i * .11, .12, 1500] for i in range(14)] + [[f["b2"] + 1.12 + x, .2, 1900 + 60 * i] for i, x in enumerate((.12, .16, .22, .28, .42, .46, .52, .58, .72, .76, .82, .88))]
tic += scorre(f["cen"] - .22, 1.0) + [[f["cen"] + 1.45 + i * .035, .08, 1100] for i in range(25)] + sum((nasce(x) for x in (f["sto"] - .1, f["sto"] + .22, f["com"] + .08, f["nes"] - .04, f["ade"] + .5)), []) + [[e0 + 1.0 + i * .14, .22, 2600] for i in range(5)] + [[e0 + 2.0, .3, 1700]]
T = {"durata": e, "ritmo": [mezzo(f["h3"]), mezzo(f["cer"] + .5)], "pause": [[mezzo(f["ade"]), mezzo(f["i3"])]],
     "impatti": [f["p3"] - .1, f["h2"] + .95, f["b1"] + 1.2, f["b2"] + 1.12, f["ann"] - .02, f["i3"] + .95, f["cap"], e0 + 3.17],
     "soffi": [f["h3"] - .1, f["b1"] - .42, f["stu"] - .25, f["piz"] - .3, f["piz"] + .45, f["gar"] - .3, f["gar"] + .05, f["gar"] + .6, f["ves"] - .25, f["b2"] - .3, f["b2"] + 1.4, f["par"] - .3, f["c1"] - .4, f["c2"], f["sto"] - .42, f["com"] + .1, f["nes"] + .05, f["ade"] - .3, f["i1"] - .42, f["i2"], f["p2"] - .3, f["p2"] + .35, f["p2"] + 1.6, e0 + .22, e0 + 2.17, e0 + 2.62] + [f["ves"] + .6 + i * .62 for i in range(3)],
     "campane": [f["h1"] + 1.6, f["asc"] + .05, f["b1"] + 1.12, f["piz"] + .4, f["gar"] + .5, f["b2"] + 2.5, f["sol"] + .2, f["dag"], f["cen"] + 1.05, f["ade"] + 1.25, f["nes"] + 1.4, f["se"], f["i3"], f["p2"] + 1.0, e0 + 3.12, e0 + 3.8], "tic": tic, "respiri": [[f["i1"] - .35, f["ann"] - .12, .1]],
     "voci": {"voce": 0}, "giu": .7, "voce": 1.5, "eco": .25, "tieni": .3}
json.dump(T, open(sys.argv[1], "w"))
