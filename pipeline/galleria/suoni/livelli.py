# python3 livelli.py <testo stampato da sintesi.py> : riporta i livelli in sito/suoni.js
import ast, sys, os
L = ast.literal_eval(open(sys.argv[1]).read().split("LIV ")[1]); p = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../sito/suoni.js"); s = open(p).read(); i = s.index("const LIV = {"); j = s.index("};", i) + 2
open(p, "w").write(s[:i] + "const LIV = { " + ", ".join((k if k.isalpha() else f'"{k}"') + f": {v}" for k, v in L.items()) + " };" + s[j:])
