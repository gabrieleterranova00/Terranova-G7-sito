import sys
from voci3 import go
T="""[tense, hushed but clearly articulated] Si apre!

E in mano, ha il guinzaglio che avevo perso!

La tenda... piano, piano..."""
m,o=sys.argv[1:];print(go(m,"Puck",T,o))
