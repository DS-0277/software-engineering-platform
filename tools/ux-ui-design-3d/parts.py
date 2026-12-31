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
@prop
def t_person():     # a wooden figure: the coat takes the colour
    lathe([(0, 0), (.3, 0), (.33, .06), (.33, .2), (.27, .75), (.25, 1.0), (.17, 1.16), (.09, 1.2), (0, 1.2)], (0, 0, 0), pl(.65)); [tube([(e*.24, 0, 1.02), (e*.34, -.05, .8), (e*.31, -.14, .58)], .062, pl(.65)) for e in (-1, 1)]
@prop
def person_kit():
    cyl(.075, .12, (0, 0, 1.17), W('oak', 'z', .7), b=.01); ball(.235, (0, 0, 1.44), W('oak', 'z', .6)); [ball(.026, (e*.085, -.222, 1.47), dk(), n=10) for e in (-1, 1)]; ball(.25, (0, .035, 1.5), W('walnut', 'z', .7), (1, 1, .86)); [ball(.066, (e*.31, -.15, .56), W('oak', 'z', .7), n=14) for e in (-1, 1)]
@prop
def t_chair():      # a wheelchair: seat and back take the colour, a figure sits at y .16
    box((.62, .56, .09), (0, 0, .5), pl(.6), .03); box((.62, .08, .55), (0, .28, .78), pl(.6), .03)
@prop
def chair_kit():
    [tube([(e*.38, .1+.42*math.cos(a*math.pi/12), .44+.42*math.sin(a*math.pi/12)) for a in range(24)], .035, dk(), cyc=True) for e in (-1, 1)]; [tube([(e*.38, .1+.4*math.cos(a), .44+.4*math.sin(a)), (e*.38, .1-.4*math.cos(a), .44-.4*math.sin(a))], .012, st()) for e in (-1, 1) for a in (0, .8, 1.6, 2.4)]
    [tube([(e*.26, -.34+.09*math.cos(a*math.pi/6), .1+.09*math.sin(a*math.pi/6)) for a in range(12)], .022, dk(), cyc=True) for e in (-1, 1)]; [tube([(e*.28, .28, 1.02), (e*.28, .42, 1.04)], .025, dk()) for e in (-1, 1)]; [tube([(e*.26, -.24, .5), (e*.26, -.36, .14)], .022, st()) for e in (-1, 1)]; box((.5, .2, .03), (0, -.42, .13), dk(), .01)
@prop
def t_case():       # a suitcase
    box((.62, .3, .78), (0, 0, .47), pl(.55), .07); [box((.66, .32, .04), (0, 0, z), pl(.55), .015) for z in (.3, .64)]
@prop
def case_kit(): tube([(-.14, 0, .84), (-.14, 0, 1.14), (.14, 0, 1.14), (.14, 0, .84)], .02, st()); [ball(.05, (e*.22, 0, .05), dk(), n=12) for e in (-1, 1)]
@prop
def cane():         # a white cane, leaning forward
    tube([(0, 0, .95), (.02, -.7, .03)], .022, mat('cream', .6)); tube([(0, .015, .97), (0, .06, 1.02)], .03, dk()); tube([(.0155, -.55, .215), (.02, -.69, .035)], .024, mat('red' if 'red' in P else 'persimmon', .6))
@prop
def t_pushchair():
    box((.5, .62, .1), (0, 0, .5), pl(.65), .04); box((.5, .1, .5), (0, .3, .72), pl(.65), .04, (-14, 0, 0)); lathe([(0, .3), (.16, .27), (.27, .15), (.3, 0)], (0, .18, .86), pl(.65), n=24)
@prop
def pushchair_kit(): [tube([(e*.27, y+.11*math.cos(a*math.pi/6), .13+.11*math.sin(a*math.pi/6)) for a in range(12)], .028, dk(), cyc=True) for e in (-1, 1) for y in (-.28, .28)]; [tube([(e*.25, -.28, .14), (e*.25, .1, .5), (e*.25, .62, 1.05)], .022, st()) for e in (-1, 1)]; tube([(-.25, .62, 1.05), (.25, .62, 1.05)], .035, dk())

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
