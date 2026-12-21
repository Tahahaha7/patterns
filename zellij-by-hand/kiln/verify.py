"""Check ceramic assembly for gaps, invalid polygons and overlapping tiles.
Uses Python 3 with libgeos_c available. Run node kiln/fire.mjs after changing the geometry.
"""
import json, math, ctypes as c, ctypes.util as util
from collections import Counter
from pathlib import Path
root=Path(__file__).resolve().parent
lib=c.CDLL(util.find_library('geos_c'))
def geos(f,t,*args):
 m=getattr(lib,f);m.restype=t;m.argtypes=args
 return m
p=c.c_void_p
start=geos('initGEOS',None,p,p);start(None,None)
reader=geos('GEOSGeomFromWKT',p,c.c_char_p)
intersection=geos('GEOSIntersection',p,p,p)
measure=geos('GEOSArea',c.c_int,p,c.POINTER(c.c_double))
geom_sum=geos('GEOSUnaryUnion',p,p)
valid=geos('GEOSisValid',c.c_byte,p)
def area(g):
 v=c.c_double()
 assert measure(g,c.byref(v))
 return v.value
def outline(poly):
 return '(('+','.join(f'{x:.10f} {y:.10f}' for x,y in poly+[poly[0]])+'))'
def test(t,label,side):
 parts=[outline(tile['p']) for tile in t]
 polygons=[reader(('POLYGON'+s).encode()) for s in parts]
 assert all(map(valid,polygons)),[(i,t[i]['family']) for i,q in enumerate(polygons) if not valid(q)]
 pile=reader(('GEOMETRYCOLLECTION ('+','.join('POLYGON'+s for s in parts)+')').encode())
 assert pile
 frame=reader(('POLYGON'+outline([(-side,-side),(side,-side),(side,side),(-side,side)])).encode())
 mask=geom_sum(pile)
 assert valid(mask)
 overlap=sum(area(q) for q in polygons)-area(mask)
 gap=area(frame)-area(intersection(mask,frame))
 print(label,'polygons',len(t),'overlap / d²',overlap,'gap inside frame / d²',gap)
 assert gap<1e-7 and overlap<1e-7

groups=json.loads((root.parent/'dist/atelier/forms.js').read_text().removeprefix('export default '))
for k,(width,height,side) in enumerate([(1,math.sqrt(3),1.15),(1,1,1.12),(2,4,3.2)]):
 unit=[t for t in groups[k] if t['family']!='offcut']
 print('unit per family',Counter(t['family'] for t in unit))
 assert len(unit)==[174,200,16][k]
 copies=[]
 for tx in range(-3,4):
  for ty in range(-3,4):
   for t in unit:
    poly=[[x+width*tx,y+height*ty] for x,y in t['p']]
    if any(min(sign*xy[i] for xy in poly)>side for sign in (-1,1) for i in range(2)):continue
    copies.append(dict(p=poly,family=t['family']))
 test(copies,['sun','weave','border'][k],side)
