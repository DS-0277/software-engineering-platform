"""The moving parts of the UX/UI Design course's 3D labs, next to the ones shared with the other courses.

  python tools/ux-ui-design-3d/parts.py            writes ux-ui-design/visuals/sets/ferries.js
  python tools/ux-ui-design-3d/parts.py look       a contact sheet (OUT/look-ferries.png)

Every part stands on z = 0 and faces the camera (-y). Names starting with "t_" are pale, so a lab can tint them; a part x_kit comes along untinted with t_x.
"""
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [os.path.join(HERE, '..', 'kotlin-3d')]
from kit import *
s = reset(); W = lambda c, a='x', r=.55: mat(c, r, wood=a)
PALE = 0xe9dfcd; PROPS = {}
pl = lambda r=.6: mat(PALE, r); dk = lambda: mat('dark', .7); st = lambda: mat('steel', .4, .5); cr = lambda: mat('cream', .8)
def prop(f): PROPS[f.__name__] = f; return f

@prop
def t_kiosk():      # the ticket machine: body takes the colour
    box((1.1, .7, 2.1), (0, 0, 1.05), pl(.5), .1); box((1.2, .8, .16), (0, 0, .08), pl(.5), .04)
@prop
def kiosk_kit():
    box((.84, .06, .74), (0, -.34, 1.5), dk(), .04); box((.74, .03, .64), (0, -.375, 1.5), mat(0xf6e2b4, .5, 0, .5), .01); [box((w, .01, h), (dx, -.395, 1.5+z), mat(c, .6), .003) for w, h, dx, z, c in ((.6, .09, 0, .22, 'teal'), (.6, .1, 0, .04, 'mustard'), (.6, .1, 0, -.1, 'mustard'), (.6, .1, 0, -.24, 'persimmon'))]
    box((.3, .05, .05), (-.25, -.35, .98), dk(), .01); box((.24, .06, .3), (.27, -.35, .9), mat('steel', .4, .5), .02); box((.6, .06, .2), (0, -.35, .45), dk(), .03); box((.3, .02, .1), (0, -.38, .47), cr(), .005)
@prop
def t_screen():     # a phone-sized screen that stands, frame takes the colour
    box((1.1, .1, 1.9), (0, 0, .97), pl(.5), .1)
@prop
def screen_kit(): box((.96, .03, 1.68), (0, -.05, .97), mat(0xf8ecd0, .7, 0, .25), .05)
@prop
def t_layer():      # one flat layer of a screen
    box((2.2, 1.5, .07), (0, 0, .035), pl(.55), .04)
@prop
def t_glass():      # a thin plate for clear layers
    box((2.2, 1.5, .04), (0, 0, .02), pl(.2), .02)
@prop
def t_uibar(): box((1.6, .2, .1), (0, 0, .05), pl(.5), .045)
@prop
def t_uitile(): box((.62, .62, .1), (0, 0, .05), pl(.5), .06)
@prop
def t_note():       # a sticky note, standing with a curl
    box((.6, .02, .56), (0, 0, .3), pl(.85), .004, (-4, 0, 0)); box((.6, .05, .1), (0, -.045, .03), pl(.85), .004, (-34, 0, 0))
@prop
def note_kit(): [box((w, .004, .035), (dx, -.018-.006*k, .44-k*.11), dk(), .002) for k, (w, dx) in enumerate(((.42, -.04), (.36, -.07), (.2, -.15)))]
@prop
def corkwall():     # a wall on wheels for notes
    box((3.2, .12, 1.9), (0, 0, 1.35), W('walnut'), .05); box((3.0, .06, 1.7), (0, -.05, 1.35), mat(0xdfc08c, .95), .02); [box((.12, .7, .1), (e*1.4, 0, .1), W('walnut'), .03) for e in (-1, 1)]; [box((.1, .1, .5), (e*1.4, 0, .3), W('walnut', 'z'), .02) for e in (-1, 1)]
@prop
def t_pticket():    # a paper ticket
    box((1.2, .04, .62), (0, 0, .33), pl(.8), .03)
@prop
def pticket_kit(): box((.01, .045, .56), (.28, 0, .33), dk(), .001); [box((w, .006, h), (dx, -.024, z), dk(), .002) for w, h, dx, z in ((.5, .08, -.24, .48), (.36, .03, -.31, .34), (.44, .03, -.27, .26))]; [box((.05, .006, .05), (.36+.07*(i % 4), -.024, .2+.08*(i//4)), dk(), .001) for i in range(16) if (i*7) % 5 < 3]
@prop
def cards():        # a fan of blank cards
    [box((.6, .02, .84), (-.45+i*.3, -.02*i, .48), mat(c, .8), .03, (0, -14+i*9, 0)) for i, c in enumerate(('butter' if 'butter' in P else 'cream', 'teal', 'mustard', 'persimmon'))]
@prop
def t_block():      # a component block with studs
    box((1.0, .7, .42), (0, 0, .21), pl(.45), .05); [cyl(.12, .1, (x, y, .4), pl(.45), b=.02) for x in (-.28, .28) for y in (-.16, .16)]
@prop
def t_pencil(): cyl(.09, 1.3, (0, 0, .28), pl(.5), b=.01, n=6)
@prop
def pencil_kit(): lathe([(0, 0), (.03, .08), (.09, .28)], (0, 0, 0), W('pale', 'z'), n=6); cyl(.092, .12, (0, 0, 1.56), mat('rose', .7), b=.03); lathe([(0, 0), (.034, .09)], (0, 0, -.002), dk(), n=8)
@prop
def magnifier(): tube([(.42*math.cos(i*math.pi/8), 0, 1.1+.42*math.sin(i*math.pi/8)) for i in range(16)], .055, mat('brass', .4, .6), cyc=True); tube([(0, 0, .66), (0, 0, .05)], .08, W('walnut', 'z'))
@prop
def t_cup(): lathe([(0, 0), (.2, 0), (.27, .42), (.27, .42), (.235, .42), (.18, .05), (0, .05)], (0, 0, 0), pl(.5)); tube([(.25, 0, .34), (.42, 0, .3), (.38, 0, .14), (.21, 0, .1)], .035, pl(.5))

if __name__ == '__main__':
    out = {}; import kit
    if 'look' in sys.argv:
        names = [n for n in PROPS if not n.endswith('_kit')]; n = 6
        for i, k in enumerate(names):
            kit.GROUP = k; kit.GROUPS[k] = []; PROPS[k]()
            if k[:2] == 't_' and k[2:]+'_kit' in PROPS: PROPS[k[2:]+'_kit']()
            for o in kit.GROUPS[k]: o.location = Vector(o.location)+Vector(((i % n)*3.2-8, -(i//n)*3.0, 0))
        box((60, 50, .1), (0, -6, -.06), mat('oat')); world(0xf3dfc0, .8); light('SUN', (-9, -9, 12), (0, 0, 0), 3, (1, .9, .75), .1); cam((0, -24, 13), (0, -2.4, .4), 40); render(os.environ.get('OUT', '/tmp')+'/look-ferries.png', 1300, 760, 12); sys.exit()
    for k, f in PROPS.items(): kit.GROUP = k; kit.GROUPS[k] = []; f(); out[k] = dyn_export(k, (0, 0, 0)); out[k].pop('e', None); out[k].pop('pivot', None); out[k].pop('tris', None)
    dst = os.path.join(HERE, '..', '..', 'ux-ui-design', 'visuals', 'sets', 'ferries.js'); os.makedirs(os.path.dirname(dst), exist_ok=True); open(dst, 'w').write('Object.assign(window.KT_PROPS = window.KT_PROPS || {}, '+json.dumps(out, separators=(',', ':'))+');\n'); print(len(out), 'parts', os.path.getsize(dst)/1e6, 'MB')
