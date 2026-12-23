"""The moving parts of the Kotlin course's 3D labs: small models with one colour per corner.

  python props.py            writes kotlin/visuals/sets/props.js
  python props.py look       a contact sheet (out/look-props.png)

Every prop stands on z = 0 and faces the camera (-y). Names starting with "t_" are pale, so a lab can tint them.
"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *
s = reset(); W = lambda c, a='x', r=.55: mat(c, r, wood=a)
st = lambda: mat('steel', .35, .3)
br = lambda: mat('brass', .35, .5)
PALE = 0xf2e6d0
PROPS = {}
def prop(f): PROPS[f.__name__] = f; return f

# ---- people
@prop
def bot_body():
    cyl(.4, .14, (0, 0, 0), mat('dark', .5), b=.05); lathe([(0, .1), (0, .1), (.36, .1), (.44, .3), (.46, .7), (.4, 1.2), (.28, 1.46), (.14, 1.53), (.14, 1.53), (0, 1.53)], (0, 0, .02), mat('cream', .55))
    lathe([(.375, .14), (.455, .32), (.475, .7), (.44, 1.0), (.44, 1.0), (.43, 1.0)], (0, 0, .02), mat('persimmon', .7)); box((.34, .05, .24), (0, -.47, .58), mat('clay', .7), .03); box((.38, .06, .36), (0, -.385, 1.14), mat('persimmon', .7), .04, (12, 0, 0)); text('K', .2, (0, -.43, 1.15), mat('cream', .6), (102, 0, 0)); cyl(.11, .12, (0, 0, 1.5), mat('steel', .4))
@prop
def bot_head():
    box((.86, .7, .62), (0, 0, .36), mat('cream', .5), .24, seg=6); box((.68, .06, .4), (0, -.335, .35), mat('dark', .25), .14, seg=5)
    for x in (-.46, .46): cyl(.1, .08, (x-(.04 if x > 0 else -.04), 0, .36), mat('persimmon', .4), (0, 90 if x > 0 else -90, 0))
    lathe([(.36, .0), (.4, .03), (.43, .14), (.36, .24), (.2, .3), (0, .31)], (0, .03, .6), mat('teal', .8)); ball(.05, (0, .03, .93), mat('mustard', .6))
@prop
def bot_eyes():
    for x in (-.16, .16): box((.1, .03, .16), (x, -.365, .37), mat(0xffffff, .4, 0, 1), .045, seg=4)
@prop
def bot_arm(): tube([(0, 0, 0), (0, -.06, -.25), (0, -.2, -.5)], .085, mat('cream', .55)); ball(.13, (0, -.23, -.56), mat('persimmon', .5)); ball(.12, (0, 0, 0), mat('steel', .4))
def person(c, sk, hair, style):
    lathe([(0, 0), (0, 0), (.3, 0), (.35, .08), (.33, .4), (.22, .72), (.12, .8), (0, .82)], (0, 0, 0), mat(c, .75)); ball(.27, (0, 0, 1.03), mat(sk, .65), (1, 1, 1.02))
    k = 10; q = .29; lathe([(q*math.sin(math.pi*i/k*.56), q*math.cos(math.pi*i/k*.56)) for i in range(k, -1, -1)], (0, .02, 1.05), mat(hair, .85), rot=(-18, 0, 0))
    if style == 0: ball(.13, (0, .12, 1.4), mat(hair, .85))
    if style == 1: lathe([(.3, 0), (.31, .05), (.28, .2), (.13, .33), (0, .35)], (0, .01, 1.12), mat('mustard', .95)); lathe([(.3, 0), (.33, .05), (.3, .1)], (0, .01, 1.09), mat('clay', .95)); ball(.08, (0, 0, 1.5), mat('cream', .95))
    if style == 2: ball(.2, (0, .2, .98), mat(hair, .85), (1.1, .6, 1.2))
    if style == 3: lathe([(.31, 0), (.32, .06), (.27, .2), (0, .24)], (0, 0, 1.16), mat('lake', .8)); box((.4, .26, .04), (0, -.28, 1.17), mat('lake', .8), .02)
    lathe([(.17, 0), (.21, .04), (.17, .1)], (0, 0, .74), mat('cream', .9))
    for x in (-.32, .32): tube([(x*.8, 0, .6), (x*1.15, -.12, .4), (x*.75, -.34, .42)], .07, mat(c, .75)); ball(.085, (x*.75, -.36, .42), mat(sk, .65))
    for x in (-.09, .09): ball(.028, (x, -.262, 1.04), mat('dark', .4))
@prop
def ann(): person('rose', 'skin1', 'walnut', 0)
@prop
def ben(): person('lake', 'skin2', 'dark', 1)
@prop
def cleo(): person('moss', 'skin3', 'clay', 2)
@prop
def postie(): person('mustard', 'skin2', 'dark', 3)

# ---- parcels and containers
@prop
def t_parcel(): box((.8, .8, .62), (0, 0, .31), mat(PALE, .75), .05)
@prop
def ribbon(): box((.82, .14, .64), (0, 0, .315), mat('cream', .6), .03); box((.14, .82, .64), (0, 0, .315), mat('cream', .6), .03); [tube([(0, 0, .64), (e*.16, 0, .8), (e*.26, 0, .7), (0, 0, .64)], .035, mat('cream', .6)) for e in (-1, 1)]
@prop
def crate():
    a, t, h = 1.2, .09, .7; box((a, a, t), (0, 0, t/2), W('pale'), .03)
    for sx, sy, w, d in ((0, -a/2+t/2, a, t), (0, a/2-t/2, a, t), (-a/2+t/2, 0, t, a-2*t), (a/2-t/2, 0, t, a-2*t)):
        for k in range(2): box((w, d, h/2-.025), (sx, sy, t+h/4+k*h/2), W('pale', 'x' if w > d else 'y'), .03)
    for sx in (-1, 1):
        for sy in (-1, 1): box((.14, .14, h+.12), (sx*(a/2-.04), sy*(a/2-.04), (h+.12)/2+.01), W('oak', 'z'), .03)
@prop
def crate_lid(): box((1.3, 1.3, .1), (0, 0, .05), W('oak'), .04); box((.5, .14, .09), (0, 0, .14), W('walnut'), .03)
@prop
def jar_base(): cyl(.44, .1, (0, 0, 0), W('walnut'), b=.03)
@prop
def jar_lid(): cyl(.42, .12, (0, 0, 0), W('oak'), b=.04); ball(.09, (0, 0, .17), W('walnut')); lathe([(.4, -.06), (.43, -.03), (.4, 0)], (0, 0, 0), mat('persimmon', .4))
@prop
def tray(): box((1.7, 1.1, .08), (0, 0, .04), W('oak'), .03); [box((1.7, .08, .2), (0, e*.52, .12), W('walnut'), .03) for e in (-1, 1)]; [box((.08, 1.1, .2), (e*.82, 0, .12), W('walnut', 'y'), .03) for e in (-1, 1)]
@prop
def basket():
    for k in range(5): tube([((.42+.03*k)*math.cos(a*math.pi/8), (.42+.03*k)*math.sin(a*math.pi/8), .08+k*.12) for a in range(16)], .055, mat(0xb98a4e if k % 2 else 0xa3753c, .9), cyc=True)
    cyl(.42, .06, (0, 0, 0), mat(0xa3753c, .9))
@prop
def bucket(): lathe([(0, 0), (0, 0), (.3, 0), (.4, .6), (.4, .6), (.43, .62), (.4, .64), (.36, .6), (.28, .06), (0, .06)], (0, 0, 0), st()); tube([(-.4, 0, .58), (-.3, 0, .85), (0, 0, .95), (.3, 0, .85), (.4, 0, .58)], .02, st())
@prop
def t_water(): cyl(.35, .06, (0, 0, 0), mat(PALE, .2), b=.02)
@prop
def cabinet():
    box((3.2, .8, 2.9), (0, 0, 1.5), W('walnut'), .05); box((3.36, .9, .12), (0, 0, 3.0), W('oak'), .04)
    for i in range(3):
        for k in range(2): box((.94, .06, 1.24), (-1.0+i*1.0, -.4, .78+k*1.36), mat('dark', .95), .02)
    for i in (-1, 1): box((.1, .1, .16), (i*1.4, -.2, .02), W('walnut'), .02)
@prop
def t_door(): box((.92, .07, 1.22), (.46, 0, .61), mat(PALE, .7), .03); box((.7, .02, .98), (.46, -.045, .61), mat(0xe2d3b6, .7), .02); ball(.05, (.8, -.08, .61), br())
@prop
def drawers():
    box((1.4, .9, 1.5), (0, 0, .75), W('walnut'), .05)
    for k in range(3): box((1.24, .06, .4), (0, -.45, .3+k*.46), W('pale'), .03); ball(.05, (0, -.5, .3+k*.46), br())
@prop
def chest(): box((1.3, .9, .6), (0, 0, .3), W('oak'), .06); [box((.12, .94, .62), (e*.45, 0, .31), br(), .03) for e in (-1, 1)]; box((.22, .06, .26), (0, -.46, .5), br(), .03)
@prop
def chest_lid(): lathe([(0, -.65), (0, -.65), (.45, -.65), (.45, .65), (.45, .65), (0, .65)], (0, 0, 0), W('oak'), rot=(0, 90, 0), n=32) if 0 else box((1.3, .9, .22), (0, -.45, .11), W('oak'), .1); [box((.12, .94, .24), (e*.45, -.45, .12), br(), .08) for e in (-1, 1)]
@prop
def safe(): box((1.3, 1.0, 1.4), (0, 0, .74), mat('lake', .4), .08); box((1.0, .05, 1.1), (0, -.5, .74), mat('dark', .6), .04)
@prop
def safe_door(): box((1.0, .12, 1.1), (.5, 0, .55), mat(0x5b93c0, .4), .05); cyl(.2, .08, (.55, -.06, .55), br(), (90, 0, 0)); [tube([(.55-.26*math.cos(a), -.15, .55-.26*math.sin(a)), (.55+.26*math.cos(a), -.15, .55+.26*math.sin(a))], .03, br()) for a in (0, 1.05, 2.1)]
@prop
def backpack(): box((.72, .4, .86), (0, 0, .45), mat('teal', .85), .18, seg=5); box((.56, .16, .4), (0, -.24, .3), mat('mustard', .85), .08); box((.7, .3, .24), (0, -.06, .8), mat('teal', .85), .1); tube([(-.12, 0, .9), (0, 0, 1.03), (.12, 0, .9)], .03, mat('walnut', .8)); box((.1, .03, .12), (0, -.33, .36), br(), .01)

# ---- machines and furniture
@prop
def table(): box((2.4, 1.2, .12), (0, 0, .84), W('oak'), .04); [box((.12, .12, .8), (x*1.05, y*.46, .4), W('walnut', 'z'), .02) for x in (-1, 1) for y in (-1, 1)]; box((2.0, .06, .14), (0, -.46, .72), W('walnut'), .02)
@prop
def bench(): box((4.6, 1.3, .14), (0, 0, .84), W('pale'), .05); [box((.8, 1.0, .78), (x*1.7, 0, .39), W('walnut'), .04) for x in (-1, 1)]; box((2.6, .06, .5), (0, .4, .5), W('oak'), .03)
@prop
def desk(): box((1.9, 1.0, .1), (0, 0, .8), W('walnut'), .04); box((.55, .85, .76), (.62, 0, .38), W('oak'), .04); [box((.44, .05, .2), (.62, -.44, .18+k*.24), W('pale'), .02) for k in range(3)]; box((.1, .85, .76), (-.85, 0, .38), W('oak', 'z'), .03)
@prop
def plinth(): cyl(.62, .12, (0, 0, 0), W('walnut'), b=.03); cyl(.5, .5, (0, 0, .1), W('oak', 'z'), b=.03); cyl(.6, .1, (0, 0, .58), W('walnut'), b=.03)
@prop
def t_plate(): cyl(.85, .1, (0, 0, 0), mat(PALE, .7), b=.04)
@prop
def belt():   # one 2-unit conveyor piece, along x
    box((2.0, .9, .1), (0, 0, .62), mat('char', .8), .03)
    for e in (-1, 1): box((2.0, .1, .24), (0, e*.5, .6), W('oak'), .03)
    for i in range(6): cyl(.05, .08, (-.83+i*.333, -.52, .6), br(), (90, 0, 0), b=.01, n=16)
    for x in (-.7, .7):
        for e in (-1, 1): box((.12, .12, .5), (x, e*.42, .25), W('walnut', 'z'), .02)
@prop
def slat(): box((.05, .82, .02), (0, 0, .675), mat(0x6b5c50, .8), .005)
@prop
def gate():
    for x in (-.85, .85): box((.22, .3, 2.1), (x, 0, 1.05), mat('teal', .6), .05); cyl(.15, .06, (x, 0, 2.1), br())
    box((2.1, .36, .46), (0, 0, 2.12), mat('teal', .6), .06)
@prop
def t_arm(): box((1.4, .1, .16), (.7, 0, 0), mat(PALE, .6), .04); [box((.2, .11, .165), (.35+i*.42, 0, 0), mat('persimmon', .6), .03) for i in range(3)]; cyl(.13, .2, (0, .1, 0), mat('dark', .5), (90, 0, 0))
@prop
def machine():   # work goes in at the left, comes out at the right
    box((2.2, 1.3, 1.5), (0, 0, .85), mat('persimmon', .5), .14, seg=5); box((2.3, 1.36, .22), (0, 0, .11), mat('dark', .5), .05); box((1.3, .05, .72), (0, -.655, 1.0), mat('dark', .3), .08)
    lathe([(.18, 0), (.2, .1), (.5, .5), (.5, .5), (.46, .5), (.16, .1)], (-.6, 0, 1.58), br()); cyl(.12, .5, (.6, .2, 1.55), mat('steel', .4), b=.02); cyl(.2, .08, (.6, .2, 2.0), mat('steel', .4))
    for i, c in enumerate(('teal', 'mustard', 'rose')): ball(.07, (-.35+i*.35, -.66, .42), mat(c, .4))
    box((.06, .8, .66), (1.1, 0, .72), mat('dark', .9), .02); box((.06, .8, .66), (-1.1, 0, .72), mat('dark', .9), .02)
@prop
def press():
    box((2.0, 1.3, .5), (0, 0, .25), mat('dark', .5), .06); box((1.5, 1.0, .1), (0, 0, .54), st(), .02)
    for x in (-.85, .85): cyl(.1, 2.1, (x, .1, .5), st())
    box((2.1, .7, .4), (0, .1, 2.6), mat('plum', .5), .1); text('COPY', .24, (0, -.27, 2.6), mat('cream', .6), ext=.01)
@prop
def press_head(): box((1.45, .95, .2), (0, 0, .1), mat('plum', .5), .06); cyl(.14, .9, (0, .1, .18), st()); [cyl(.15, .3, (x, .1, .0), br()) for x in (-.85, .85)]
@prop
def printer(): box((1.7, 1.1, .8), (0, 0, .5), mat('lake', .45), .12, seg=5); box((1.74, 1.14, .14), (0, 0, .08), mat('dark', .5), .04); box((1.2, .06, .1), (0, -.55, .62), mat('dark', .9), .02); box((1.2, .5, .05), (0, .35, 1.1), W('oak'), .02, (50, 0, 0)); [ball(.05, (.45+i*.14, -.5, .82), mat(c, .4)) for i, c in enumerate(('mustard', 'persimmon'))]
@prop
def gear(): n = 10; cyl(.42, .14, (0, 0, 0), br(), (90, 0, 0), b=.02); [box((.17, .14, .2), (.46*math.cos(a), -.07, .46*math.sin(a)), br(), .02, (0, -math.degrees(a)+90, 0)) for a in [i*2*math.pi/n for i in range(n)]]; cyl(.14, .18, (0, .02, 0), mat('walnut', .6), (90, 0, 0))
@prop
def funnel(): lathe([(.1, 0), (.12, .3), (.6, .85), (.6, .85), (.56, .85), (.08, .3), (.07, 0)], (0, 0, 0), br())
@prop
def desk_lamp(): cyl(.28, .06, (0, 0, 0), mat('teal', .4)); tube([(0, 0, .05), (-.12, 0, .55), (.08, 0, .95)], .03, br()); lathe([(.06, .3), (.12, .26), (.3, 0), (.32, 0), (.32, 0), (.28, .02), (.08, .24)], (.2, 0, .78), mat('teal', .4), rot=(0, -28, 0))
@prop
def t_bulb(): ball(.13, (.2, 0, .82), mat(0xffffff, .4, 0, 1))
@prop
def bell(): cyl(.2, .07, (0, 0, 0), W('walnut')); lathe([(.2, 0), (.19, .08), (.12, .18), (0, .2)], (0, 0, .08), br()); ball(.035, (0, 0, .3), br())
@prop
def clock(): cyl(.62, .16, (0, .08, .62), W('walnut'), (90, 0, 0)); cyl(.53, .03, (0, -.08, .62), mat(PALE, .7), (90, 0, 0), b=0); [box((.04, .02, .12), (.43*math.sin(a), -.12, .62+.43*math.cos(a)), mat('dark'), .005, (0, math.degrees(a), 0)) for a in [i*math.pi/6 for i in range(12)]]
@prop
def hand(): box((.05, .03, .42), (0, 0, .19), mat('persimmon', .5), .01); cyl(.05, .05, (0, .02, 0), mat('dark'), (90, 0, 0))
@prop
def mirror(): box((1.5, .12, 2.3), (0, 0, 1.3), W('walnut', 'z'), .06); box((1.24, .06, 2.04), (0, -.05, 1.3), mat(0xb9cfd0, .15), .02); [box((.14, .7, .12), (e*.6, 0, .06), W('walnut'), .03) for e in (-1, 1)]
@prop
def board(): box((1.9, .08, 1.2), (0, 0, 1.45), W('oak'), .04); box((1.7, .05, 1.0), (0, -.03, 1.45), mat(0x2c352f, .9), .02); [tube([(e*.75, .1, 1.9), (e*.85, .2, 0)], .045, W('oak', 'z')) for e in (-1, 1)]
@prop
def signpost(): cyl(.07, 1.8, (0, 0, 0), W('walnut', 'z')); box((1.2, .08, .38), (0, -.08, 1.55), W('pale'), .04)
@prop
def t_flag(): cyl(.03, 1.3, (0, 0, 0), W('walnut', 'z')); box((.62, .03, .4), (.33, 0, 1.08), mat(PALE, .8), .01)
@prop
def phone(): box((.84, .1, 1.6), (0, 0, .82), mat('dark', .35), .09, seg=4); box((.72, .03, 1.38), (0, -.05, .82), mat(0xf0dfc0, .5, 0, .5), .03); cyl(.05, .02, (0, -.05, .07), mat('steel', .4), (90, 0, 0), b=0)
@prop
def laptop(): box((1.4, .95, .07), (0, -.2, .035), st(), .03); box((1.2, .5, .02), (0, -.12, .078), mat('dark', .7), .01); box((1.4, .06, .95), (0, .3, .52), mat('dark', .4), .03, (-12, 0, 0)); box((1.26, .03, .8), (0, .265, .53), mat(0xf0dfc0, .5, 0, .5), .01, (-12, 0, 0))
@prop
def server(): box((1.0, .9, 2.1), (0, 0, 1.08), mat('dark', .45), .06); [box((.84, .04, .3), (0, -.45, .32+k*.4), mat(0x5b5148, .5), .03) for k in range(5)]; [ball(.03, (-.3+j*.1, -.48, .32+k*.4), mat(['teal', 'mustard', 'persimmon'][j], .4, 0, 2)) for k in range(5) for j in range(3)]
@prop
def tap(): cyl(.12, 1.5, (0, 0, 0), br(), b=.02); tube([(0, 0, 1.4), (0, -.1, 1.55), (0, -.4, 1.55), (0, -.5, 1.4), (0, -.5, 1.25)], .09, br()); cyl(.3, .12, (0, 0, 0), W('walnut'))
@prop
def tap_wheel(): [tube([(-.2*math.cos(a), -.2*math.sin(a), 0), (.2*math.cos(a), .2*math.sin(a), 0)], .035, mat('persimmon', .5)) for a in (0, 1.57)]; cyl(.05, .16, (0, 0, -.12), br())
@prop
def t_pipe(): cyl(.16, 2.0, (-1.0, 0, .3), mat(PALE, .35, .2), (0, 90, 0), b=.01); [cyl(.21, .12, (x, 0, .3), mat(0xd9cbb0, .4), (0, 90, 0)) for x in (-1.0, .88)]
@prop
def boat(): lathe([(0, 0), (0, 0), (.3, 0), (.5, .3), (.5, .3), (.45, .3), (.26, .06), (0, .06)], (0, 0, 0), W('oak'), rot=(0, 0, 0)); 

# ---- small things
@prop
def t_ball(): ball(.3, (0, 0, .3), mat(PALE, .5))
@prop
def t_cube(): box((.5, .5, .5), (0, 0, .25), mat(PALE, .6), .07)
@prop
def t_cyl(): cyl(.28, .5, (0, 0, 0), mat(PALE, .6), b=.05)
@prop
def t_cone(): lathe([(0, 0), (0, 0), (.32, 0), (.32, .04), (.03, .56), (0, .58)], (0, 0, 0), mat(PALE, .6))
@prop
def t_star(): me = bpy.data.meshes.new('s'); v = [((.34 if i % 2 == 0 else .15)*math.sin(i*math.pi/5), y, .36+(.34 if i % 2 == 0 else .15)*math.cos(i*math.pi/5)) for y in (-.08, .08) for i in range(10)]; me.from_pydata(v, [], [tuple(range(10)), tuple(range(19, 9, -1))]+[(i, (i+1) % 10, 10+(i+1) % 10, 10+i) for i in range(10)]); link(bpy.data.objects.new('s', me), mat(PALE, .5)); [f for f in me.polygons]; bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:]); bm.to_mesh(me); bm.free()
@prop
def coin(): cyl(.2, .06, (0, .03, .2), mat('mustard', .35, .4), (90, 0, 0), b=.015); cyl(.13, .075, (0, .037, .2), mat(0xe8b53a, .35, .4), (90, 0, 0), b=.01)
@prop
def t_card(): box((.92, .05, .62), (0, 0, .31), mat(PALE, .8), .03)
@prop
def paper(): box((.62, .02, .82), (0, 0, .41), mat(0xf0e4cb, .9), .005); [box((.42-.1*(k % 3), .005, .03), (-.04*(k % 3), -.012, .66-k*.1), mat(['plum', 'teal', 'walnut'][k % 3], .9), 0) for k in range(6)]
@prop
def envelope(): box((.8, .05, .52), (0, 0, .26), mat(PALE, .85), .015); [tube([(e*.39, -.03, .5), (0, -.035, .24)], .008, mat('walnut', .9)) for e in (-1, 1)]; cyl(.06, .02, (0, -.03, .27), mat('persimmon', .5), (90, 0, 0), b=0)
@prop
def t_book(): box((.62, .16, .8), (0, 0, .4), mat(PALE, .75), .03); box((.58, .12, .74), (.025, 0, .4), mat('cream', .9), .005)
@prop
def key(): tube([(.16*math.cos(a*math.pi/5), 0, .62+.16*math.sin(a*math.pi/5)) for a in range(10)], .045, br(), cyc=True); tube([(0, 0, .46), (0, 0, 0)], .04, br()); [box((.16, .05, .07), (.09, 0, .05+k*.13), br(), .01) for k in range(2)]
@prop
def hammer(): tube([(0, 0, 0), (0, 0, .75)], .05, W('oak', 'z')); box((.46, .17, .18), (0, 0, .8), mat('dark', .4, .4), .04)
@prop
def wrench(): tube([(0, 0, .1), (0, 0, .65)], .055, st()); tube([(.13*math.cos(a*.6+2.2), 0, .8+.13*math.sin(a*.6+2.2)) for a in range(9)], .05, st())
@prop
def screwdriver(): tube([(0, 0, .45), (0, 0, .85)], .07, mat('persimmon', .5)); tube([(0, 0, 0), (0, 0, .45)], .025, st())
@prop
def saw(): box((.9, .03, .3), (.1, 0, .3), st(), .01, (0, 10, 0)); box((.28, .1, .34), (-.42, 0, .22), mat('mustard', .5), .06)
@prop
def stamp(): box((.42, .3, .12), (0, 0, .06), mat('dark', .6), .03); lathe([(.1, 0), (.08, .2), (.15, .36), (.1, .46), (0, .48)], (0, 0, .1), W('oak', 'z'))
@prop
def mug(): c = mat(PALE, .4); lathe([(0, 0), (0, 0), (.17, 0), (.21, .05), (.22, .4), (.22, .4), (.195, .4), (.19, .1), (0, .1)], (0, 0, 0), c); cyl(.19, .02, (0, 0, .32), mat(0x6b3a1c, .3)); tube([(.2, 0, .33), (.38, 0, .34), (.37, 0, .1), (.19, 0, .1)], .028, c)
@prop
def shard_l(): c = mat(PALE, .4); lathe([(0, 0), (.17, 0), (.21, .05), (.2, .22), (.17, .3)], (0, 0, 0), c, n=14)
@prop
def shard_r(): c = mat(PALE, .4); box((.2, .04, .24), (0, 0, .1), c, .01, (70, 20, 0)); box((.12, .04, .18), (.24, .1, .06), c, .01, (80, -30, 0)); tube([(.35, 0, .05), (.5, .05, .05), (.48, .2, .05)], .028, c)
@prop
def drop(): lathe([(0, 0), (.1, .03), (.13, .12), (.07, .26), (0, .36)], (0, 0, 0), mat(0x5b9fc4, .15))
@prop
def tree(): tube([(0, 0, 0), (.04, 0, .6), (0, 0, 1.1)], .1, W('walnut', 'z')); [ball(.42-.03*i, (.38*math.cos(i*2.4)*(i > 0), .3*math.sin(i*2.4)*(i > 0), 1.45+.22*((i % 3)-1)), mat('leaf' if i % 3 else 'leaf2', .85), n=14) for i in range(7)]
@prop
def house(): box((1.5, 1.2, 1.2), (0, 0, .6), mat(PALE, .85), .05); box((.36, .06, .74), (-.35, -.6, .38), W('walnut', 'z'), .03); box((.44, .06, .4), (.32, -.6, .66), mat(0xf0c878, .5, 0, .9), .02)
@prop
def t_roof(): me = bpy.data.meshes.new('r'); v = [(x, y, z) for y in (-.72, .72) for x, z in ((-.9, 0), (.9, 0), (0, .8))]; me.from_pydata(v, [], [(0, 1, 2), (5, 4, 3), (0, 3, 4, 1), (1, 4, 5, 2), (2, 5, 3, 0)]); link(bpy.data.objects.new('r', me), mat(PALE, .85))
@prop
def rope_post(): cyl(.2, .06, (0, 0, 0), br()); cyl(.05, .95, (0, 0, 0), br()); ball(.09, (0, 0, 1.0), br())
@prop
def t_arrow(): box((1.0, .02, .2), (-.12, 0, .1), mat(PALE, .8), .005); me = bpy.data.meshes.new('a'); me.from_pydata([(.36, y, z) for y in (-.01, .01) for z in (-.14, .34)]+[(.72, -.01, .1), (.72, .01, .1)], [], [(0, 4, 1), (2, 3, 5), (0, 2, 5, 4), (1, 4, 5, 3), (0, 1, 3, 2)]); link(bpy.data.objects.new('a', me), mat(PALE, .8))
@prop
def rail(): cyl(.05, 2.0, (-1, 0, 0), mat('walnut', .5), (0, 90, 0), b=0)

if __name__ == '__main__':
    LOOK = 'look' in sys.argv
    out = {}
    for i, (n, f) in enumerate(PROPS.items()):
        with group(n): f()
        if LOOK:
            for o in GROUPS[n]: o.location += Vector(((i % 12)*2.6-14.3, 12-(i//12)*3.4, 0))
        else:
            d = dyn_export(n, (0, 0, 0)); out[n] = {k: d[k] for k in 'pncei'}
            if not any(base64.b64decode(out[n]['e'])): del out[n]['e']
    if LOOK:
        box((60, 60, .1), (0, 0, -.06), mat(0xc9b287, .95), 0); world(0xf3dfc0, .8); light('SUN', (-6, -5, 9), (0, 0, 0), 3, (1, .88, .7), .1); cam((0, -21, 20), (0, 2.6, 0), 40); render(os.environ.get('OUT', '/tmp')+'/look-props.png', 1500, 1000, 16)
    else:
        p = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'kotlin', 'visuals', 'sets', 'props.js')
        open(p, 'w').write('window.KT_PROPS = '+json.dumps(out, separators=(',', ':'))+';\n'); print(len(out), 'props', os.path.getsize(p)/1e6, 'MB')
