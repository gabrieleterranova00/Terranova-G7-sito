# EXR di Blender -> npy (RGBA, dall'alto in basso): python converti.py <nome>...
import bpy, numpy as np, sys, os
Q = os.path.dirname(os.path.abspath(__file__))
for n in sys.argv[1:]:
    for f in (n, n + "-d"):
        i = bpy.data.images.load(f"{Q}/{f}.exr"); i.colorspace_settings.name = "Non-Color"; w, h = i.size; a = np.empty(w * h * 4, "f4"); i.pixels.foreach_get(a); np.save(f"{Q}/{f}.npy", a.reshape(h, w, 4)[::-1])
