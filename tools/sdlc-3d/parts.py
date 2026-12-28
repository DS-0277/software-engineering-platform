"""The moving parts of the SDLC course's 3D labs, next to the ones shared with the other courses.

  python tools/sdlc-3d/parts.py            writes sdlc/visuals/sets/craft.js
  python tools/sdlc-3d/parts.py look       a contact sheet (OUT/look-craft.png)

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
def bot_body():    # the course's bot: a builder in a teal apron
    cyl(.4, .14, (0, 0, 0), dk(), b=.05); lathe([(0, .1), (0, .1), (.36, .1), (.44, .3), (.46, .7), (.4, 1.2), (.28, 1.46), (.14, 1.53), (.14, 1.53), (0, 1.53)], (0, 0, .02), mat('cream', .55))
    lathe([(.43, .18), (.478, .45), (.485, .75), (.45, 1.02)], (0, 0, .02), mat('teal', .75)); box((.34, .05, .24), (0, -.48, .62), mat('mustard', .8), .02); tube([(-.08, -.52, .66), (-.08, -.53, .92)], .022, W('oak', 'z')); tube([(.06, -.52, .66), (.06, -.53, .86)], .02, mat('persimmon'))
# ---- the product -----------------------------------------------------------------------------------------------------
@prop
def t_clinic():    # Plant Clinic: a small wooden house for sick plants
    box((1.3, .9, .85), (0, 0, .5), pl(), .04)
@prop
def clinic_kit():
    box((1.45, 1.05, .1), (0, 0, .05), W('walnut'), .03); [box((1.5, .68, .08), (0, e*.27, 1.1), W('oak'), .02, (-e*35, 0, 0)) for e in (-1, 1)]; box((1.52, .1, .08), (0, 0, 1.3), W('walnut'), .02)
    box((.32, .05, .58), (-.36, -.46, .38), W('walnut', 'z'), .02); box((.5, .05, .4), (.26, -.46, .55), mat(0xf2cf8e, .4, 0, .5), .02); box((.03, .06, .4), (.26, -.47, .55), W('oak', 'z'), 0)
    box((.34, .07, .34), (0, -.62, 1.12), mat('cream', .7), .03); box((.24, .04, .08), (0, -.67, 1.12), mat('moss'), .01); box((.08, .04, .24), (0, -.67, 1.12), mat('moss'), .01)
@prop
def t_layer(): box((2.0, 1.2, .3), (0, 0, .16), pl(), .06)          # one layer of a stack
@prop
def layer_kit(): [ball(.05, (-.8+i*.2, -.61, .16), mat(['moss', 'mustard', 'persimmon'][i], .5), (1, .4, 1), 12) for i in range(3)]
@prop
def t_window(): box((1.5, .1, .22), (0, 0, 1.24), pl(.6), .04)       # a web page
@prop
def window_kit():
    box((1.5, .08, 1.06), (0, .01, .62), cr(), .04); [ball(.045, (-.62+i*.14, -.05, 1.24), mat(['persimmon', 'mustard', 'moss'][i]), (1, .4, 1), 12) for i in range(3)]
    box((.5, .02, .5), (-.4, -.04, .72), mat('leaf', .8), .02); [box((.66-.16*i, .02, .07), (.32-.08*i, -.04, .9-.17*i), mat('walnut', .8), .01) for i in range(3)]; box((.4, .03, .15), (-.4, -.04, .28), mat('persimmon', .6), .03)
@prop
def t_monitor(): box((1.6, .12, 1.0), (0, 0, .98), pl(.5), .06)      # a desktop computer
@prop
def monitor_kit(): box((1.44, .03, .84), (0, -.06, .98), mat(0x2f4a4a, .4, 0, .15), .02); box((.14, .1, .4), (0, .04, .3), W('walnut', 'z'), .02); box((.7, .4, .06), (0, 0, .04), W('walnut'), .03); [box((.9-.2*i, .02, .07), (-.16-.1*i, -.085, 1.2-.18*i), mat(['mustard', 'cream', 'teal'][i], .6, 0, .2), .01) for i in range(3)]
@prop
def t_rack(): box((.9, .7, 1.7), (0, 0, .9), pl(.5), .05)            # a server
@prop
def rack_kit():
    box((.98, .78, .1), (0, 0, .05), W('walnut'), .02)
    for i in range(4): box((.76, .04, .3), (0, -.35, .42+i*.37), mat(0x3a3330, .5), .02); [ball(.03, (-.28+k*.1, -.38, .42+i*.37), mat(['moss', 'mustard'][(i+k) % 2], .4, 0, .6), n=10) for k in range(2)]; box((.3, .02, .05), (.16, -.375, .42+i*.37), st(), 0)
@prop
def t_drum(): [cyl(.55, .3, (0, 0, .02+i*.36), pl(.5), b=.05) for i in range(3)]          # a database
@prop
def drum_kit(): [cyl(.5, .06, (0, 0, .32+i*.36), dk(), b=0) for i in range(2)]; [ball(.045, (.3, -.46, .18+i*.36), mat('moss', .4, 0, .5), n=12) for i in range(3)]
# ---- the work --------------------------------------------------------------------------------------------------------
@prop
def t_scroll(): box((.9, .06, 1.15), (0, 0, .72), pl(.85), .01)      # a contract or another paper to sign
@prop
def scroll_kit():
    [tube([(-.52, 0, z), (.52, 0, z)], .06, W('walnut')) for z in (.12, 1.32)]; [ball(.075, (e*.55, 0, z), mat('brass', .3, .6), n=14) for e in (-1, 1) for z in (.12, 1.32)]
    [box((.62-.1*(i % 3), .012, .035), (-.03, -.035, 1.12-.13*i), dk(), 0) for i in range(5)]; tube([(.0, -.04, .33), (.1, -.04, .4), (.16, -.04, .3), (.3, -.04, .38)], .012, mat('lake')); cyl(.1, .03, (-.26, -.03, .34), mat('persimmon', .6), (90, 0, 0), n=20)
@prop
def t_lock(): box((.8, .36, .66), (0, 0, .34), pl(.45), .08)
@prop
def lock_kit(): tube([(-.24, 0, .62), (-.24, 0, 1.0), (0, 0, 1.2), (.24, 0, 1.0), (.24, 0, .62)], .07, st()); cyl(.09, .03, (0, -.18, .4), dk(), (90, 0, 0), n=20); box((.06, .03, .2), (0, -.19, .28), dk(), .01)
@prop
def t_shield():
    me = bpy.data.meshes.new('s'); q = [(-.55, 1.25), (0, 1.38), (.55, 1.25), (.52, .7), (.3, .25), (0, .04), (-.3, .25), (-.52, .7)]; n = len(q); me.from_pydata([(x, y, z) for y in (-.08, .08) for x, z in q], [], [tuple(range(n)), tuple(range(2*n-1, n-1, -1))]+[(i, i+n, (i+1) % n+n, (i+1) % n) for i in range(n)]); link(bpy.data.objects.new('s', me), pl(.5))
@prop
def shield_kit(): tube([(-.24, -.11, .72), (-.06, -.11, .52), (.28, -.11, .96)], .055, cr())
@prop
def t_bug(): ball(.32, (0, .02, .3), pl(.45), (1, 1.25, .75), 24)    # a defect
@prop
def bug_kit():
    ball(.19, (0, -.4, .28), dk(), n=18); [tube([(e*.2, -.18+i*.2, .28), (e*.45, -.22+i*.24, .32), (e*.56, -.24+i*.28, .02)], .025, dk(), 8) for e in (-1, 1) for i in range(3)]; [tube([(e*.07, -.52, .4), (e*.18, -.68, .58)], .015, dk(), 8) for e in (-1, 1)]; box((.02, .7, .02), (0, .04, .535), dk(), 0); [ball(.055, (e*.14, .02+k*.16, .49), dk(), (1, 1, .4), 10) for e in (-1, 1) for k in (-1, 1)]
@prop
def t_plug(): box((.6, .5, .5), (0, 0, .45), pl(.5), .1)
@prop
def plug_kit(): [tube([(.28, e*.13, .45), (.58, e*.13, .45)], .045, mat('brass', .3, .7)) for e in (-1, 1)]; tube([(-.3, 0, .45), (-.7, 0, .4), (-1.0, .1, .08), (-1.4, .1, .06)], .05, dk())
@prop
def t_socket(): box((.3, .9, .9), (0, 0, .5), pl(.5), .07)
@prop
def socket_kit(): cyl(.33, .04, (-.14, 0, .5), dk(), (0, -90, 0), n=28); [cyl(.05, .03, (-.17, e*.13, .5), mat('brass', .3, .7), (0, -90, 0), n=14) for e in (-1, 1)]; box((.2, .7, .08), (.05, 0, .04), W('walnut'), .02)
@prop
def t_tick(): tube([(-.36, 0, .5), (-.1, 0, .16), (.42, 0, .95)], .1, pl(.5))
@prop
def t_cross(): [box((.95, .16, .18), (0, 0, .5), pl(.5), .05, (0, a, 0)) for a in (45, -45)]
@prop
def t_photo(): box((.86, .06, .96), (0, 0, .5), pl(.6), .02)         # the picture of a sick plant
@prop
def photo_kit(): box((.7, .02, .62), (0, -.035, .6), mat(0xd9e0c0, .8), .01); lathe([(0, 0), (0, 0), (.08, 0), (.11, .16), (.11, .16), (0, .16)], (0, -.06, .33), mat('clay', .8), 20); [ball(.085, (.11*math.cos(a), -.07, .6+.09*math.sin(a*1.3)), mat(['leaf', 'mustard', 'leaf2'][a % 3], .8), (1.3, .3, .7), 12) for a in range(5)]
@prop
def t_door(): box((1.0, .12, 1.9), (0, 0, .97), pl(.6), .03)
@prop
def door_kit(): [box((.14, .24, 2.1), (e*.6, .02, 1.05), W('walnut', 'z'), .03) for e in (-1, 1)]; box((1.44, .26, .16), (0, .02, 2.12), W('walnut'), .03); ball(.06, (.36, -.1, .95), mat('brass', .3, .6), n=14); [box((.7, .03, .6), (0, -.065, z), W('oak', 'z'), .02) for z in (.5, 1.35)]
@prop
def t_belt(): box((3.0, 1.0, .1), (0, 0, .62), pl(.8), .04)          # a moving belt
@prop
def belt_kit(): [cyl(.14, 1.1, (-1.4+i*.7, .55, .5), st(), (90, 0, 0), n=20) for i in range(5)]; [box((.12, .12, .5), (x, y, .25), W('walnut', 'z'), .02) for x in (-1.25, 1.25) for y in (-.4, .4)]; [box((3.05, .08, .16), (0, e*.55, .58), W('oak'), .03) for e in (-1, 1)]
@prop
def t_pack(): box((1.0, .8, .7), (0, 0, .36), pl(.85), .03)          # a release, packed
@prop
def pack_kit(): box((1.02, .82, .12), (0, 0, .36), W('oak'), .02); box((.12, .82, .72), (0, 0, .36), W('oak'), .02); box((.3, .02, .2), (.28, -.41, .55), cr(), .01)
@prop
def t_smartpot(): lathe([(0, 0), (0, 0), (.36, 0), (.36, 0), (.46, .62), (.46, .62), (.4, .62), (.39, .5), (0, .5)], (0, 0, 0), pl(.6))
@prop
def smartpot_kit(): cyl(.38, .04, (0, 0, .5), mat('soil', .95)); box((.34, .04, .2), (0, -.42, .3), mat(0x2f4a4a, .4, 0, .2), .02, (-9, 0, 0)); ball(.03, (.1, -.45, .3), mat('moss', .4, 0, .8), n=10); tube([(.3, .1, .5), (.32, .1, 1.05)], .02, st()); ball(.05, (.32, .1, 1.08), mat('persimmon', .4, 0, .4), n=12); [leaf(.62, .2, (0, 0, .54), mat('leaf' if i % 2 else 'leaf2', .6), i*2.4, .7+.12*(i % 4), .5) for i in range(9)]
@prop
def t_brick(): box((.62, .5, .3), (0, 0, .16), pl(.85), .04)         # one small piece, a unit
@prop
def brick_kit(): [cyl(.09, .07, (x, 0, .3), W('oak'), n=18) for x in (-.15, .15)]
@prop
def t_gauge(): cyl(.62, .1, (0, .05, .95), pl(.6), (90, 0, 0))
@prop
def gauge_kit():
    box((.16, .12, .4), (0, .02, .2), W('walnut', 'z'), .02); box((.7, .4, .07), (0, 0, .04), W('walnut'), .03); cyl(.52, .04, (0, -.04, .95), cr(), (90, 0, 0), b=.01)
    for a in range(7): t = math.pi*(1.15-a*.216); box((.04, .02, .1), (.42*math.cos(t), -.09, .95+.42*math.sin(t)), mat('dark' if a < 5 else 'persimmon'), 0, (0, 90-math.degrees(t), 0))
@prop
def monkey():      # for monkey testing
    m = mat('walnut', .8); f = mat(0xd9a878, .8); ball(.34, (0, 0, .42), m, (1, .9, 1.1)); ball(.3, (0, -.05, 1.0), m); ball(.2, (0, -.24, .95), f, (1.1, .6, .9)); [ball(.12, (e*.32, 0, 1.05), f, (1, .5, 1), 14) for e in (-1, 1)]; [ball(.035, (e*.09, -.35, 1.03), dk(), n=10) for e in (-1, 1)]
    [tube([(e*.28, 0, .6), (e*.58, -.2, .55), (e*.52, -.45, .75)], .07, m) for e in (-1, 1)]; [ball(.12, (e*.2, -.2, .1), m, (1, 1.5, .8), 14) for e in (-1, 1)]; tube([(.1, .3, .25), (.4, .55, .3), (.45, .6, .8), (.25, .55, .95)], .04, m)

if __name__ == '__main__':
    out = {}; import kit
    if 'look' in sys.argv:
        names = [n for n in PROPS if not n.endswith('_kit')]; n = 8
        for i, k in enumerate(names):
            kit.GROUP = k; kit.GROUPS[k] = []; PROPS[k]()
            if k[:2] == 't_' and k[2:]+'_kit' in PROPS: PROPS[k[2:]+'_kit']()
            for o in kit.GROUPS[k]: o.location = Vector(o.location)+Vector(((i % n)*3.0-10.5, -(i//n)*3.4, 0))
        box((60, 50, .1), (0, -6, -.06), mat('oat')); world(0xf3dfc0, .8); light('SUN', (-9, -9, 12), (0, 0, 0), 3, (1, .9, .75), .1); cam((0, -26, 16), (0, -5.4, .3), 40); render(os.environ.get('OUT', '/tmp')+'/look-craft.png', 1400, 900, 12); sys.exit()
    for k, f in PROPS.items(): kit.GROUP = k; kit.GROUPS[k] = []; f(); out[k] = dyn_export(k, (0, 0, 0)); out[k].pop('e', None); out[k].pop('pivot', None); out[k].pop('tris', None)
    dst = os.path.join(HERE, '..', '..', 'sdlc', 'visuals', 'sets', 'craft.js'); os.makedirs(os.path.dirname(dst), exist_ok=True); open(dst, 'w').write('Object.assign(window.KT_PROPS = window.KT_PROPS || {}, '+json.dumps(out, separators=(',', ':'))+');\n'); print(len(out), 'parts', os.path.getsize(dst)/1e6, 'MB')
