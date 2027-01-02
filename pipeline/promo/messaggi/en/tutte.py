import sys,threading,os;sys.path.insert(0,'en')
from gem import go
P="[whispering, tense, American English] "
L2=P+"""At the window... it's Aldo!

He's on his balcony. Just standing there... in the rain.

He taps his phone... and mine buzzes!

I wave. Nothing. He's not looking at me. He's looking at the dog.

Again!

But if Aldo's out there... who's at the door?

Aldo... is gone!

This time, I'm opening it.

There's no one here. Just wet footprints. But they don't come in. They start... in my house!

And at the end of the hall... Otto's leash. I lost it last winter.

I go out to get it. Otto comes with me.

Don't trust him."""
L3=P+"""It's opening!

Giulia!

But she only hugs Otto.

She didn't even look at me.

Who was in here?

I search the whole house. Hallway. Bedroom. Living room. Empty!

Otto found something... in the corner.

A photo.

It's Aldo... sitting on our couch! With Otto in his arms!

And he's holding the leash I lost.

But if Aldo's in the photo... who took it?

In the reflection... a shadow!

They're still in the house.

And Otto... is wagging his tail!

Behind the curtain... someone's there.

The curtain... slowly opens..."""
G1="""[tired, cold, hushed, emotionless, American English, a young woman alone at night] There's no one there...

Go back to sleep.

[uneasy, hushed] No one...

There's no one here.

There's never anyone here."""
UG="[screaming in terror, American English] Help! Help! Someone's in here!"
UL="[shouting, desperate, panicking, American English] Giulia? Giulia! Open up! Open the door!"
J=dict(L2=("Puck",L2),L3=("Puck",L3),G1=("Leda",G1),UG=("Leda",UG),UL=("Puck",UL))
T=[threading.Thread(target=go,args=(v,x,f'en/{n}.wav')) for n,(v,x) in J.items() if not os.path.exists(f'en/{n}.wav')];[t.start() for t in T];[t.join() for t in T]
