"""personaggi 3D gia' calcolati, disegnati come figurine nel mondo (metri, origine a terra)"""
import skia,json,os
from math import *
from functools import lru_cache
@lru_cache(None)
def _f(n):return skia.Image.open('fig/%s.png'%n),json.load(open('fig/%s.json'%n))
SO=skia.SamplingOptions(skia.FilterMode.kLinear,skia.MipmapMode.kLinear)
def figura(n,dx=0,dy=0,ang=0,sx=1,sy=1,spec=False):
    im,(w,h,cy)=_f(n)
    def f(k):
        k.save();k.translate(dx,dy);k.rotate(ang);k.scale(-sx if spec else sx,-sy);k.drawImageRect(im,skia.Rect.MakeXYWH(-w/2,-(cy+h/2),w,h),SO);k.restore()
    return f
