"""The moving parts of the Agentic Coding course's 3D labs, next to the ones shared with the other courses.

  python tools/agentic-coding-3d/parts.py            writes agentic-coding/visuals/sets/joiner.js
  python tools/agentic-coding-3d/parts.py look       a contact sheet (OUT/look-joiner.png)

Every part stands on z = 0 and faces the camera (-y). Names starting with "t_" are pale, so a lab can tint them; a part x_kit comes along untinted with t_x.
"""
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [os.path.join(HERE, '..', 'kotlin-3d')]
from kit import *
s = reset(); W = lambda c, a='x', r=.55: mat(c, r, wood=a)
PALE = 0xe9dfcd; PROPS = {}
pl = lambda r=.7: mat(PALE, r); dk = lambda: mat('dark', .6); st = lambda: mat('steel', .4, .5); cr = lambda: mat('cream', .8)
def prop(f): PROPS[f.__name__] = f; return f

@prop
def t_stall():      # a market stall: the awning takes the colour
    for i in range(6): box((.3, 1.25, .05), (-.75+i*.3, -.1, 1.62), pl() if i % 2 == 0 else mat('cream', .8), .01, (12, 0, 0))
@prop
def stall_kit():
    [box((.07, .07, 1.7), (e*.84, .42, .85), W('oak', 'z'), .015) for e in (-1, 1)]; [box((.07, .07, 1.5), (e*.84, -.6, .75), W('oak', 'z'), .015) for e in (-1, 1)]; box((1.75, .8, .1), (0, -.15, .72), W('walnut'), .02); box((1.7, .05, .55), (0, -.52, .42), W('pale'), .02)
    [box((.44, .5, .16), (-.55+i*.55, -.2, .84), W('pale'), .02) for i in range(3)]; [ball(.1, (-.66+i*.55+.18*(j % 2), -.3+.18*(j//2), .97), mat(('persimmon', 'moss', 'mustard')[i], .6), n=12) for i in range(3) for j in range(4)]
@prop
def loaf():
    ball(.3, (0, 0, .2), mat(0xb8763a, .8), (1.25, .8, .72)); [box((.05, .34, .03), (-.17+i*.17, 0, .41-.03*abs(i-1)), mat(0xe6c893, .9), .01, (0, 0, 24)) for i in range(3)]
@prop
def t_plank(): box((1.9, .34, .1), (0, 0, .06), pl(), .02)
@prop
def plank_kit(): [cyl(.045, .02, (e*.8, 0, .105), dk(), b=.004) for e in (-1, 1)]
@prop
def t_vest():       # a tool box
    box((1.0, .56, .44), (0, 0, .24), pl(), .04)
@prop
def vest_kit(): box((1.06, .6, .07), (0, 0, .48), W('walnut'), .02); tube([(-.28, 0, .5), (-.26, 0, .7), (.26, 0, .7), (.28, 0, .5)], .035, W('oak')); [box((.09, .03, .13), (e*.32, -.29, .42), mat('brass', .4, .6), .01) for e in (-1, 1)]
@prop
def ruler():        # a folding rule, standing
    [box((.13, .04, .95), (x, 0, z), mat('mustard', .6), .01, (0, r, 0)) for x, z, r in ((-.3, .47, -14), (-.04, .52, 12), (.22, .47, -14))]; [cyl(.05, .06, (x, .03, z), mat('steel', .4, .6), (90, 0, 0), b=0) for x, z in ((-.17, .93), (.08, .08))]; [box((.05, .02, .015), (-.42+.024*i, -.03, .12+.1*i), dk(), 0, (0, -14, 0)) for i in range(8)]
@prop
def t_shelf():      # one long board on brackets, for the context shelf
    box((8.4, .9, .12), (0, 0, .06), pl(), .03)
@prop
def shelf_kit(): [box((.14, .8, .5), (e*3.9, .1, -.2), W('walnut', 'z'), .03) for e in (-1, 1)]
@prop
def t_wood():      # a wooden block: something the agent has in front of it
    box((.8, .62, .8), (0, 0, .4), pl(), .06)
@prop
def wood_kit(): box((.6, .03, .3), (0, -.32, .42), mat('cream', .8), .02)

if __name__ == '__main__':
    out = {}; import kit
    if 'look' in sys.argv:
        names = [n for n in PROPS if not n.endswith('_kit')]; n = 8
        for i, k in enumerate(names):
            kit.GROUP = k; kit.GROUPS[k] = []; PROPS[k]()
            if k[:2] == 't_' and k[2:]+'_kit' in PROPS: PROPS[k[2:]+'_kit']()
            for o in kit.GROUPS[k]: o.location = Vector(o.location)+Vector(((i % n)*3.0-10.5, -(i//n)*3.4, 0))
        box((60, 50, .1), (0, -6, -.06), mat('oat')); world(0xf3dfc0, .8); light('SUN', (-9, -9, 12), (0, 0, 0), 3, (1, .9, .75), .1); cam((0, -26, 16), (0, -5.4, .3), 40); render(os.environ.get('OUT', '/tmp')+'/look-joiner.png', 1400, 900, 12); sys.exit()
    for k, f in PROPS.items(): kit.GROUP = k; kit.GROUPS[k] = []; f(); out[k] = dyn_export(k, (0, 0, 0)); out[k].pop('e', None); out[k].pop('pivot', None); out[k].pop('tris', None)
    dst = os.path.join(HERE, '..', '..', 'agentic-coding', 'visuals', 'sets', 'joiner.js'); os.makedirs(os.path.dirname(dst), exist_ok=True); open(dst, 'w').write('Object.assign(window.KT_PROPS = window.KT_PROPS || {}, '+json.dumps(out, separators=(',', ':'))+');\n'); print(len(out), 'parts', os.path.getsize(dst)/1e6, 'MB')
