import sys,threading;sys.path.insert(0,'en')
from gem import go
R="""[tense, hushed but clearly articulated] He taps his phone... and my phone buzzes!

At the end of the hall... is Otto's leash!

How do they know about the dog?

It's opening!"""
G="""[quietly, uneasy, a little afraid] No one... There's no one here.

There's never anyone here.

[quietly, tired and cold] There's no one there... Go back to sleep."""
T=[threading.Thread(target=go,args=a) for a in(("Puck",R,'en/R1.wav'),("Leda",G,'en/G2.wav'))];[t.start() for t in T];[t.join() for t in T]
