# Dai tempi delle frasi ricava musica ed effetti: python tempi.py <uscita.json>
import json, os, sys
J = json.load(open(os.path.dirname(os.path.abspath(__file__)) + "/frasi.json")); f = {k: v[1] for k, v in J["frasi"].items()}; e = J["fine"]; m2 = lambda x: round(x * 2) / 2; e0 = f["scr"] - .30; L0 = e0 + 1.72
scorre = lambda t0, d, v=.05: [[t0 + d * .5 * (i / 14) ** .8, v + .004 * i, 2400 + 110 * i] for i in range(15)]; nasce = lambda t: [[t + .06, .12, 1700], [t + .3, .16, 2300]]
tic = [[t, .2, 1500] for t in (f["h1b"] + .12, f["h1b"] + .42, f["h1b"] + .72, f["e1"] - .08, f["e2"] - .02, f["e5"], f["g1"], f["qa"], f["cla"] + .12, f["pre"])]
tic += [[f["e3"] + .12 + i * .05, .07, 3200 + 90 * (i % 5)] for i in range(26)] + scorre(f["vol"] - .52, 1.0) + [[f["qa"] + .60 + i * min(.2, (f["sce"] - f["qa"] - .65) / 8), .26, 900 + 30 * i] for i in range(9)] + [[f["ten"] + .74, .3, 1700], [f["e5"] + .80, .2, 1500], [f["ten"] + .56, .22, 1500], [e0 + .42, .24, 1500]]
tic += sum((nasce(f[k] + d) for k, d in (("m1", -.12), ("m1", .14), ("m1", .74), ("q3", -.26), ("s1b", -.24), ("s2", -.22), ("s2", .24), ("s3", .2))), []) + [[f["inv"] + i * .026, .15, 2600] for i in range(26)] + [[f["inv"] + .98 + i * .026, .12, 1900] for i in range(12)] + scorre(f["nls"] - .3, .9)
tic += [[f["tut"] + .12 + i * .17, .2, 1500 + 120 * i] for i in range(4)] + sum((scorre(f[k] - .06, .8, .035) for k in ("v1", "v2", "v3", "v4")), []) + [[e0 + .42 + i * .048, .2, 2600] for i in range(18)] + [[L0 - .16, .3, 1700]]
T = {"durata": e, "ritmo": [m2(f["d1"]), m2(e0)], "pause": [[m2(f["s3"] + 1), m2(f["ari"])], [m2(f["io"] - .5), m2(f["tut"])]],
     "impatti": [max(.9, f["h1b"] + .1), f["h2"] + 1.25, f["vol"] + .1, f["g2"] + .5, f["ten"] + .5, f["s1b"], f["ari"], f["nls"] + .4, f["zer"], f["sf"] + .4, f["p2"] + .4, f["p3"] + .45, f["pos"] + .9, L0 + 1.03],
     "soffi": [f["h2"] + .5, f["d1"] - .1, f["e1"] - .25, f["e5"] - .15, f["g1"] - .15, f["qa"] - .15, f["e5"] + .44, f["ten"] + .15, e0 + .05, f["sce"], f["sca"] + .2, f["sca"] + .45, f["m1"] - .3, f["q3"] - .1, f["s1"] + .2, f["ari"] - .1, f["cla"] - .15, f["pre"] - .15, f["io"] - .1, f["sf"] - .05, f["p1"], f["p2"] - .2, f["p3"] - .05, f["pos"], e0 + .2, L0 + .5],
     "campane": [f["h1"] + .1, f["h1b"] + .12, f["h1b"] + .42, f["h1b"] + .72, f["h3"], f["d2"] + 1.6, f["e4"], f["vol"] + .5, f["g2"] + .6, f["m1"] + 1.1, f["ogn"], f["soc"] + .4, f["v1"], f["v2"], f["v3"], f["v4"], f["sf"] + .5, f["pos"] + .95, L0 + 1.0, L0 + 1.7], "tic": tic, "respiri": [[f["io"] - .45, f["io"], .1]],
     "voci": {"voce": 0}, "giu": .7, "voce": 1.5, "eco": .18, "tieni": .3}
json.dump(T, open(sys.argv[1], "w"))
