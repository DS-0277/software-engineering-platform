"""The moving parts of the Building AI Agents course's 3D labs, next to the ones shared with the other courses.

  python tools/building-ai-agents-3d/parts.py            writes building-ai-agents/visuals/sets/bikes.js
  python tools/building-ai-agents-3d/parts.py look       a contact sheet (OUT/look-bikes.png)

Every part stands on z = 0 and faces the camera (-y). Names starting with "t_" are pale, so a lab can tint them; a part x_kit comes along untinted with t_x.
"""
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [os.path.join(HERE, '..', 'kotlin-3d')]
from kit import *
s = reset(); W = lambda c, a='x', r=.55: mat(c, r, wood=a)
PALE = 0xe9dfcd; PROPS = {}
pl = lambda r=.6: mat(PALE, r); dk = lambda: mat('dark', .7); st = lambda: mat('steel', .4, .5); cr = lambda: mat('cream', .8)
def prop(f): PROPS[f.__name__] = f; return f
def torus(R, r, loc, m):
    n = 12; tube([(loc[0]+math.cos(i*2*math.pi/n)*R*1.045, loc[1], loc[2]+math.sin(i*2*math.pi/n)*R*1.045) for i in range(n)], r, m, cyc=True)
def wheel(x, z, r, n=12, w=.05):
    torus(r, w, (x, 0, z), dk()); torus(r-w*1.2, w*.4, (x, 0, z), st()); cyl(.05, .12, (x, 0, z), st(), (90, 0, 0), b=.01); [box((r-w, .012, .014), (x+math.cos(a)*r/2, 0, z+math.sin(a)*r/2), st(), 0, (0, -math.degrees(a), 0)) for a in [i*2*math.pi/n for i in range(n)]]

@prop
def t_bike():       # the frame takes the colour
    bb, sd, hd, rr, fr = (-.12, 0, .4), (-.3, 0, 1.0), (.5, 0, 1.03), (-.74, 0, .44), (.74, 0, .44); [tube([a, b], .04, pl(.45)) for a, b in ((bb, sd), (sd, hd), (bb, hd), (rr, bb), (rr, sd), (hd, fr))]
@prop
def bike_kit():
    wheel(-.74, .44, .4); wheel(.74, .44, .4); box((.32, .15, .07), (-.34, 0, 1.11), W('walnut'), .03); tube([(-.3, 0, 1.0), (-.33, 0, 1.1)], .025, st()); tube([(.5, 0, 1.03), (.47, 0, 1.2)], .028, st()); tube([(.47, -.25, 1.24), (.5, 0, 1.2), (.47, .25, 1.24)], .024, st()); [cyl(.032, .1, (.47, e*.25, 1.24), W('walnut'), (90, 0, 0), b=.01) for e in (-1, 1)]; cyl(.1, .03, (-.12, -.05, .4), st(), (90, 0, 0), b=.01); tube([(-.12, -.08, .4), (-.02, -.1, .24)], .02, dk()); box((.14, .1, .03), (0, -.14, .23), dk(), .01)
@prop
def wheel_alone(): wheel(0, .56, .5, 16, .06)
@prop
def chain():        # a bicycle chain in a ring
    for i in range(16):
        a = i*2*math.pi/16; box((.17, .06, .075), (math.cos(a)*.36, 0, .42+math.sin(a)*.36), mat('steel', .35, .7) if i % 2 else mat('brass', .4, .6), .025, (0, -math.degrees(a)+90, 0))
@prop
def t_desk():       # the front desk
    box((3.0, .9, .85), (0, 0, .45), pl(), .04)
@prop
def desk_kit():
    box((3.2, 1.05, .1), (0, 0, .93), W('walnut'), .03); [box((.05, .02, .7), (-1.2+i*.4, -.46, .45), W('oak', 'z'), .01) for i in range(7)]; lathe([(0, .16), (.08, .15), (.15, .08), (.17, 0), (0, 0)], (1.25, -.2, .98), mat('brass', .3, .7)); ball(.03, (1.25, -.2, 1.16), mat('brass', .3, .7)); box((.5, .36, .03), (-1.1, -.1, .995), cr(), .005, (0, 0, 12))
@prop
def t_bin():        # a box for one kind of part, open in front
    [box(a, b, pl(), .02) for a, b in (((.9, .7, .06), (0, 0, .03)), ((.06, .7, .6), (-.42, 0, .3)), ((.06, .7, .6), (.42, 0, .3)), ((.9, .06, .6), (0, .32, .3)), ((.9, .06, .28), (0, -.32, .14)))]
@prop
def bin_kit(): box((.5, .03, .16), (0, -.36, .15), cr(), .01)
@prop
def t_stand():      # a repair stand
    cyl(.05, 1.5, (0, 0, .02), pl(.4), b=.01); box((.5, .12, .1), (.2, 0, 1.45), pl(.4), .03)
@prop
def stand_kit(): [tube([(0, 0, .25), (math.cos(a)*.5, math.sin(a)*.4, .03)], .035, dk()) for a in (0.3, 2.4, 4.4)]; box((.16, .2, .2), (.46, 0, 1.45), mat('persimmon', .5), .03)

if __name__ == '__main__':
    out = {}; import kit
    if 'look' in sys.argv:
        names = [n for n in PROPS if not n.endswith('_kit')]; n = 4
        for i, k in enumerate(names):
            kit.GROUP = k; kit.GROUPS[k] = []; PROPS[k]()
            if k[:2] == 't_' and k[2:]+'_kit' in PROPS: PROPS[k[2:]+'_kit']()
            for o in kit.GROUPS[k]: o.location = Vector(o.location)+Vector(((i % n)*3.4-5.1, -(i//n)*3.4, 0))
        box((60, 50, .1), (0, -6, -.06), mat('oat')); world(0xf3dfc0, .8); light('SUN', (-9, -9, 12), (0, 0, 0), 3, (1, .9, .75), .1); cam((0, -20, 11), (0, -1.8, .4), 40); render(os.environ.get('OUT', '/tmp')+'/look-bikes.png', 1200, 700, 12); sys.exit()
    for k, f in PROPS.items(): kit.GROUP = k; kit.GROUPS[k] = []; f(); out[k] = dyn_export(k, (0, 0, 0)); out[k].pop('e', None); out[k].pop('pivot', None); out[k].pop('tris', None)
    dst = os.path.join(HERE, '..', '..', 'building-ai-agents', 'visuals', 'sets', 'bikes.js'); os.makedirs(os.path.dirname(dst), exist_ok=True); open(dst, 'w').write('Object.assign(window.KT_PROPS = window.KT_PROPS || {}, '+json.dumps(out, separators=(',', ':'))+');\n'); print(len(out), 'parts', os.path.getsize(dst)/1e6, 'MB')
