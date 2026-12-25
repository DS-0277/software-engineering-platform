"""The moving parts of the Swift course's 3D labs, next to the ones it shares with the Kotlin and Dart courses.

  python tools/swift-3d/boats.py            writes swift/visuals/sets/boats.js
  python tools/swift-3d/boats.py look       a contact sheet (OUT/look-boats.png)

Every part stands on z = 0 and faces the camera (-y); boats lie along x and look to the right, with the water at z = 0.
Names starting with "t_" are pale, so a lab can tint them; "x_kit" is the rest of "t_x" in its own colours.
"""
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '..', 'kotlin-3d'))
from kit import *
s = reset(); W = lambda c, a='x', r=.55: mat(c, r, wood=a)
st = lambda: mat('steel', .35, .3)
br = lambda: mat('brass', .35, .5)
dk = lambda: mat('dark', .5)
PALE = 0xf2e6d0
PROPS = {}
def prop(f): PROPS[f.__name__] = f; return f
def solid(verts, faces, m, loc=(0, 0, 0)):
    me = bpy.data.meshes.new('q'); me.from_pydata(verts, [], faces); bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:]); bm.to_mesh(me); bm.free(); return place(link(bpy.data.objects.new('q', me), m), loc, (0, 0, 0))
def hull(L, B, D, m, z=0, rim=None, deck=None):
    """a boat's body from ribs: pointed bow at +x, rounded stern"""
    n, k = 18, 8; vs = []
    for i in range(n+1):
        t = i/n; x = -L/2+L*t; w = B/2*(1-max(0, (t-.45)/.55)**2.3)*(1-.18*max(0, (.25-t)/.25)**2); sheer = .12*D*(2*t-.8)**2+(.3*D*max(0, t-.6)); low = .55*D*max(0, (t-.72)/.28)**2
        for j in range(k+1): a = math.pi*j/k; vs.append((x+.1*L*max(0, t-.8)*(abs(math.cos(a))), -w*math.cos(a)*(1 if abs(math.cos(a)) > .9 else 1.06), z+D+sheer-(D+sheer-low)*math.sin(a)**.62))
    fs = [(i*(k+1)+j, (i+1)*(k+1)+j, (i+1)*(k+1)+j+1, i*(k+1)+j+1) for i in range(n) for j in range(k)]+[tuple(range(k+1))]
    o = solid(vs, fs, m); o.data.polygons.foreach_set('use_smooth', [True]*len(o.data.polygons))
    edge = lambda e: [vs[i*(k+1)+(0 if e < 0 else k)] for i in range(n+1)]
    if rim: [tube(edge(e)[::2]+[edge(e)[-1]], .035, rim) for e in (-1, 1)]; tube([edge(-1)[0], edge(1)[0]], .035, rim)
    if deck: a, c = edge(-1), edge(1); q = [(p[0], p[1]*.97, p[2]-.09) for p in a]+[(p[0], p[1]*.97, p[2]-.09) for p in c]; solid(q, [(i, i+1, n+2+i, n+1+i) for i in range(n)], deck)

@prop
def bot_body():    # the harbour bot: the Kotlin course's bot in a sailor's jersey, with an S
    cyl(.4, .14, (0, 0, 0), mat('dark', .5), b=.05); lathe([(0, .1), (0, .1), (.36, .1), (.44, .3), (.46, .7), (.4, 1.2), (.28, 1.46), (.14, 1.53), (.14, 1.53), (0, 1.53)], (0, 0, .02), mat('cream', .55))
    for i in range(4): z = .34+i*.2; r = [.452, .468, .468, .445][i]; lathe([(r-.02, z-.05), (r+.004, z-.045), (r+.004, z+.045), (r-.02, z+.05)], (0, 0, .02), mat('lake', .7))
    box((.4, .06, .34), (0, -.395, 1.13), mat('persimmon', .65), .05, (12, 0, 0)); text('S', .23, (0, -.44, 1.14), mat('cream', .6), (102, 0, 0)); lathe([(.3, 1.4), (.33, 1.44), (.3, 1.5)], (0, 0, .02), mat('persimmon', .7)); cyl(.11, .12, (0, 0, 1.5), mat('steel', .4))
@prop
def t_boat(): hull(2.4, 1.05, .52, mat(PALE, .5))
@prop
def boat_kit():
    hull(2.36, 1.0, .5, W('oak'), .015, W('walnut'), W('pale')); box((.72, .62, .5), (-.28, 0, .72), W('oak', 'z'), .06); box((.86, .76, .07), (-.3, 0, 1.0), dk(), .03); box((.03, .46, .26), (.09, 0, .78), mat(0xf0c878, .5, 0, .6), .02); [box((.4, .02, .24), (-.3, e*.315, .78), mat(0xf0c878, .5, 0, .6), .02) for e in (-1, 1)]
    cyl(.09, .32, (-.42, 0, 1.02), mat('persimmon', .6)); cyl(.1, .06, (-.42, 0, 1.3), dk()); ball(.05, (1.12, 0, .74), br())
@prop
def t_sloop(): hull(2.2, .92, .46, mat(PALE, .5))
@prop
def sloop_kit():
    hull(2.16, .88, .44, W('oak'), .015, W('walnut'), W('pale')); tube([(.1, 0, .3), (.1, 0, 3.0)], .045, W('oak', 'z')); tube([(.1, 0, .82), (-1.0, 0, .76)], .035, W('oak')); ball(.06, (.1, 0, 3.02), br()); tube([(1.12, 0, .62), (.1, 0, 2.7)], .01, dk())
@prop
def t_sail():      # fits t_sloop
    n = 8; vs = [(.06-1.04*(1-t)*u, -.16*math.sin(math.pi*u)*(1-t)-.02, .86+2.0*t) for t in [i/n for i in range(n+1)] for u in [j/n for j in range(n+1)]]; fs = [(i*(n+1)+j, i*(n+1)+j+1, (i+1)*(n+1)+j+1, (i+1)*(n+1)+j) for i in range(n) for j in range(n)]
    solid(vs, fs, mat(PALE, .9)); solid([(x, y+.02, z) for x, y, z in vs], fs, mat(PALE, .9))
@prop
def t_ferry(): hull(3.3, 1.35, .62, mat(PALE, .5))
@prop
def ferry_kit():
    hull(3.26, 1.3, .6, W('oak'), .015, W('walnut'), W('pale')); box((1.9, .96, .52), (-.2, 0, .84), mat('cream', .6), .06); box((2.06, 1.1, .07), (-.2, 0, 1.13), W('walnut'), .03); box((1.0, .8, .42), (-.05, 0, 1.36), mat('cream', .6), .05); box((1.14, .94, .07), (-.05, 0, 1.6), dk(), .03)
    for x in (-.9, -.45, 0, .45): [box((.26, .02, .24), (x, e*.485, .88), mat(0xf0c878, .5, 0, .6), .02) for e in (-1, 1)]
    box((.02, .6, .2), (.46, 0, 1.4), mat(0xf0c878, .5, 0, .6), .02); [box((.7, .02, .2), (-.05, e*.405, 1.4), mat(0xf0c878, .5, 0, .6), .02) for e in (-1, 1)]
    cyl(.15, .42, (-.4, 0, 1.6), mat('persimmon', .55)); cyl(.16, .08, (-.4, 0, 1.96), dk())
@prop
def t_chart():     # a sea map standing up a little
    box((1.0, .03, .72), (0, 0, .36), mat(PALE, .9), .01)
    tube([(-.42, -.02, .5), (-.2, -.02, .6), (-.05, -.02, .42), (.1, -.02, .5), (.3, -.02, .36), (.44, -.02, .44)], .012, mat('teal', .8)); [ball(.018, (x, -.02, z), mat('persimmon', .7), n=10) for x, z in ((-.3, .22), (-.18, .28), (-.06, .22), (.06, .16))]
    tube([(.24, -.02, .12), (.36, -.02, .24)], .014, mat('persimmon', .7)); tube([(.36, -.02, .12), (.24, -.02, .24)], .014, mat('persimmon', .7))
@prop
def t_scroll(): cyl(.12, .9, (-.45, 0, .12), mat(PALE, .9), (0, 90, 0), b=.02); [cyl(.13, .05, (x, 0, .12), W('walnut'), (0, 90, 0)) for x in (-.5, .45)]; cyl(.126, .08, (-.04, 0, .12), mat('persimmon', .7), (0, 90, 0), b=.01)
@prop
def t_buoy(): lathe([(0, 0), (0, 0), (.38, .04), (.42, .2), (.3, .34), (.16, .9), (.12, .98), (.12, .98), (0, .98)], (0, 0, 0), mat(PALE, .55))
@prop
def buoy_kit(): lathe([(.425, .16), (.436, .2), (.4, .27)], (0, 0, 0), dk()); [tube([(.11*math.cos(a), .11*math.sin(a), .98), (.09*math.cos(a), .09*math.sin(a), 1.18)], .015, dk()) for a in (0, 2.1, 4.2)]; ball(.1, (0, 0, 1.24), mat(0xffd98a, .4, 0, .9)); tube([(-.1, 0, 1.36), (.1, 0, 1.36)], .02, dk())
@prop
def t_pennant(): solid([(0, y, z) for y in (-.012, .012) for z in (0, .62)]+[(.95, -.012, .31), (.95, .012, .31)], [(0, 4, 1), (2, 3, 5), (0, 1, 3, 2), (1, 4, 5, 3), (0, 2, 5, 4)], mat(PALE, .85)); tube([(0, 0, -.04), (0, 0, .68)], .02, dk())
@prop
def mast():        # a signal mast with a yard; flags hang below the yard at z 2.75
    cyl(.32, .1, (0, 0, 0), dk()); cyl(.07, 3.2, (0, 0, .08), W('oak', 'z'), b=.02); tube([(-1.5, 0, 2.85), (1.5, 0, 2.85)], .045, W('oak')); ball(.09, (0, 0, 3.32), br()); [ball(.05, (e*1.5, 0, 2.85), br()) for e in (-1, 1)]
@prop
def line_posts():  # two posts with a rope between them, 9 units long, flags sit at z 2.1
    for e in (-1, 1): cyl(.24, .1, (e*4.6, 0, 0), dk()); cyl(.06, 2.4, (e*4.6, 0, .08), W('oak', 'z'), b=.02); ball(.08, (e*4.6, 0, 2.5), br())
    tube([(-4.6, 0, 2.36), (-2.3, 0, 2.26), (0, 0, 2.23), (2.3, 0, 2.26), (4.6, 0, 2.36)], .018, mat('oat', .95))
@prop
def t_signal():    # one square signal flag, hanging from the line
    box((.66, .03, .6), (0, 0, .3), mat(PALE, .85), .01); [cyl(.03, .1, (x, 0, .58), dk()) for x in (-.24, .24)]
@prop
def t_ring():      # a mooring ring on a plate
    pts = [(.3*math.cos(a), 0, .42+.3*math.sin(a)) for a in [i*math.pi/8 for i in range(16)]]; tube(pts, .06, mat(PALE, .4, .1), cyc=True)
@prop
def ring_kit(): box((.5, .2, .16), (0, .04, .84), dk(), .04); box((1.0, .3, .12), (0, .1, .06), W('walnut'), .03); [box((.12, .14, .9), (e*.4, .16, .48), W('oak', 'z'), .02) for e in (-1, 1)]; box((.96, .14, .14), (0, .16, .92), W('oak'), .02)
@prop
def bollard(): lathe([(0, 0), (0, 0), (.26, 0), (.26, .06), (.15, .13), (.14, .42), (.24, .52), (.24, .6), (.13, .67), (0, .67)], (0, 0, 0), dk())
@prop
def t_barrel(): lathe([(0, 0), (0, 0), (.27, 0), (.34, .24), (.34, .54), (.27, .78), (.27, .78), (0, .78)], (0, 0, 0), mat(PALE, .65))
@prop
def barrel_kit(): [lathe([(r-.01, z-.035), (r+.012, z-.03), (r+.012, z+.03), (r-.01, z+.035)], (0, 0, 0), dk()) for r, z in ((.302, .1), (.345, .3), (.345, .48), (.302, .68))]
@prop
def t_sack(): lathe([(0, 0), (0, 0), (.3, .01), (.37, .18), (.33, .46), (.15, .62), (.21, .74), (.12, .72), (0, .7)], (0, 0, 0), mat(PALE, .95))
@prop
def sack_kit(): lathe([(.15, .59), (.185, .62), (.15, .65)], (0, 0, 0), mat('persimmon', .8))
@prop
def seabag():      # an open sailor's bag; things can stand in it from z .9
    lathe([(0, 0), (0, 0), (.42, 0), (.52, .1), (.55, .6), (.5, 1.02), (.54, 1.08), (.5, 1.12), (.44, 1.04), (.42, .7), (0, .66)], (0, 0, 0), mat(0xc79f63, .95)); lathe([(.54, .24), (.572, .28), (.572, .52), (.55, .56)], (0, 0, 0), mat('lake', .85)); tube([(-.5, 0, .98), (-.68, -.1, .8), (-.7, -.16, .4), (-.46, -.1, .06)], .026, mat('walnut', .95)); [ball(.035, (.51*math.sin(a), -.51*math.cos(a), 1.0), br()) for a in (-.9, -.3, .3, .9)]
@prop
def open_crate():  # low, open at the top
    for e in (-1, 1): box((1.5, .08, .7), (0, e*.46, .36), W('pale'), .02); box((.08, 1.0, .7), (e*.72, 0, .36), W('pale', 'y'), .02); [box((.12, .06, .74), (x, e*.51, .37), W('walnut', 'z'), .015) for x in (-.66, .66)]
    box((1.44, .9, .07), (0, 0, .05), W('oak'), .01)
@prop
def t_label(): box((.62, .03, .3), (0, 0, .15), mat(PALE, .85), .02); ball(.03, (-.25, -.015, .15), dk(), n=10)
@prop
def t_lockgate():  # one leaf of a lock gate, hinged on the left
    box((1.5, .16, 1.5), (.75, 0, .75), mat(PALE, .7), .03); [box((1.5, .2, .1), (.75, 0, z), W('walnut'), .02) for z in (.12, .75, 1.42)]; tube([(.1, -.1, .2), (1.4, -.1, 1.36)], .04, W('walnut')); box((1.9, .16, .14), (.65, 0, 1.62), W('oak'), .03)
@prop
def lock_wall():   # one side of a lock, along x
    box((4.6, .5, .9), (0, 0, .45), mat(0xa48a6c, .95), .05); [box((.52, .03, .22), (-2.0+i*.57+(k % 2)*.2, -.255, .16+k*.27), mat([0x8f7558, 0xb0967a, 0x9d8263][(i+k) % 3], .95), .02) for i in range(7) for k in range(3)]; box((4.7, .6, .1), (0, 0, .94), W('oak'), .03)
@prop
def t_pool(): box((3.0, 1.9, .08), (0, 0, .04), mat(0xcfe3df, .25), .03)
@prop
def keeper():      # the lock keeper
    lathe([(0, 0), (0, 0), (.3, 0), (.36, .08), (.34, .42), (.23, .74), (.12, .82), (0, .84)], (0, 0, 0), mat('mustard', .75)); ball(.27, (0, 0, 1.05), mat('skin2', .65), (1, 1, 1.02)); lathe([(.4, 0), (.42, .02), (.29, .06), (.27, .22), (.2, .32), (0, .35)], (0, 0, 1.16), mat('mustard', .6)); [ball(.028, (0, -.32+.03*k, .42+.12*k), dk()) for k in range(3)]
    for x in (-.32, .32): tube([(x*.8, 0, .62), (x*1.15, -.12, .42), (x*.75, -.34, .44)], .07, mat('mustard', .75)); ball(.085, (x*.75, -.36, .44), mat('skin2', .65))
    for x in (-.09, .09): ball(.028, (x, -.262, 1.06), dk())
    lathe([(0, -.16), (.15, -.12), (.19, 0), (.17, .06)], (0, -.1, .92), mat('oat', .95), n=16)
@prop
def t_lightray(): solid([(0, 0, 0)]+[(3.4, .5*math.cos(a), .5*math.sin(a)) for a in [i*math.pi/6 for i in range(12)]], [(0, i+1, (i+1) % 12+1) for i in range(12)], mat(PALE, .5, 0, 1))
@prop
def lighthouse():
    n = 5; r0, r1, h = .6, .36, 3.4
    for i in range(n): a, b_ = r0+(r1-r0)*i/n, r0+(r1-r0)*(i+1)/n; lathe([(0, 0), (0, 0), (a, 0), (a, 0), (b_, h/n), (b_, h/n), (0, h/n)], (0, 0, h/n*i), mat('persimmon' if i % 2 == 0 else 'cream', .75))
    cyl(.52, .1, (0, 0, h), W('walnut')); cyl(.25, .5, (0, 0, h+.1), mat(0xffd98a, .4, 0, .9)); [tube([(.27*math.cos(a), .27*math.sin(a), h+.1), (.27*math.cos(a), .27*math.sin(a), h+.6)], .022, dk()) for a in [k*math.pi/3 for k in range(6)]]; lathe([(.4, 0), (.4, 0), (.36, .08), (0, .46)], (0, 0, h+.58), mat('teal', .6)); box((.28, .1, .6), (0, -.57, .32), W('walnut', 'z'), .03)
@prop
def t_flare(): lathe([(0, 0), (.06, .02), (.16, .16), (.1, .32), (0, .5)], (0, 0, 0), mat(PALE, .4, 0, 1)); [tube([(0, 0, .2), (.32*math.cos(a), 0, .2+.32*math.sin(a))], .02, mat(PALE, .4, 0, 1)) for a in [k*math.pi/4 for k in range(8)]]
@prop
def flare_gun(): cyl(.1, .5, (0, 0, .3), mat('persimmon', .5)); box((.14, .14, .4), (.02, 0, .18), dk(), .04); cyl(.12, .06, (0, 0, .78), br())
@prop
def net():         # a landing net held out below something that falls
    pts = [(.9*math.cos(a), .5*math.sin(a), .7) for a in [i*math.pi/8 for i in range(16)]]; tube(pts, .05, W('oak'), cyc=True); [tube([(.9*math.cos(a), .5*math.sin(a), .7), (.55*math.cos(a), .3*math.sin(a), .28), (0, 0, .1)], .014, mat('teal', .9)) for a in [i*math.pi/6 for i in range(12)]]; [tube([(q*math.cos(a), q*.55*math.sin(a), z) for a in [i*math.pi/8 for i in range(16)]], .014, mat('teal', .9), cyc=True) for q, z in ((.72, .46), (.42, .22))]
    [cyl(.05, .7, (e*.9, 0, 0), W('walnut', 'z'), b=.01) for e in (-1, 1)]
@prop
def gauge():       # a dial with a face; t_needle turns on it at z 1.3
    cyl(.07, .7, (0, .06, 0), dk()); cyl(.2, .08, (0, .06, 0), dk()); cyl(.78, .14, (0, .08, 1.3), br(), (90, 0, 0)); cyl(.68, .03, (0, -.06, 1.3), mat('cream', .7), (90, 0, 0), b=0)
    for i in range(11): a = math.radians(-120+24*i); box((.035 if i % 5 else .055, .02, .1 if i % 5 else .16), (.56*math.sin(a), -.1, 1.3+.56*math.cos(a)), mat('persimmon' if i > 8 else 'dark', .6), .004, (0, math.degrees(a), 0))
@prop
def t_needle(): box((.06, .03, .5), (0, 0, .2), mat(PALE, .5), .01); cyl(.08, .06, (0, .03, 0), dk(), (90, 0, 0))
@prop
def pier():        # a wooden jetty, 3 units along x
    for i in range(9): box((.3, 1.0, .09), (-1.33+i*.333, 0, .42), W('pale' if i % 3 else 'oak', 'y'), .02)
    for x in (-1.2, 0, 1.2): [cyl(.09, .7, (x, e*.42, -.2), W('walnut', 'z'), n=14) for e in (-1, 1)]
@prop
def anchor(): d = mat('dark', .5); tube([(0, 0, .15), (0, 0, 1.05)], .06, d); tube([(-.42, 0, .42), (-.32, 0, .16), (0, 0, .06), (.32, 0, .16), (.42, 0, .42)], .06, d); box((.56, .08, .08), (0, 0, .86), W('oak'), .02); tube([(.1*math.cos(a), 0, 1.13+.1*math.sin(a)) for a in [i*math.pi/5 for i in range(10)]], .03, d, cyc=True)
@prop
def lifering():
    r = .36
    for i in range(4): tube([(r*math.cos(a), 0, .46+r*math.sin(a)) for a in [i*math.pi/2+k*math.pi/16 for k in range(5)]], .1, mat('persimmon', .7)); tube([(r*math.cos(a), 0, .46+r*math.sin(a)) for a in [i*math.pi/2+math.pi/4+k*math.pi/16 for k in range(5)]], .105, mat('cream', .7))
@prop
def pot():         # a lobster pot
    box((.9, .56, .06), (0, 0, .03), W('walnut'), .01)
    for e in (-1, -.33, .33, 1): tube([(e*.4, -.26, .03), (e*.4, -.22, .36), (e*.4, 0, .5), (e*.4, .22, .36), (e*.4, .26, .03)], .025, W('oak'))
    for q, h in ((-.26, .2), (-.2, .37), (0, .5), (.2, .37), (.26, .2)): tube([(-.42, q, h), (.42, q, h)], .013, mat('teal', .9))
@prop
def t_fish(): ball(.2, (0, 0, .2), mat(PALE, .4), (1.6, .5, .9)); solid([(-.28, 0, .2), (-.52, 0, .36), (-.46, 0, .2), (-.52, 0, .04)], [(0, 1, 2), (0, 2, 3)], mat(PALE, .4)); [ball(.025, (.2, e*.08, .24), dk(), n=10) for e in (-1, 1)]
@prop
def slipway():     # a cradle for a hull under construction
    for x in (-.8, .8): box((.16, 1.3, .14), (x, 0, .07), W('walnut', 'y'), .02); [box((.14, .14, .46), (x, e*.5, .26), W('oak', 'z'), .02, (e*18, 0, 0)) for e in (-1, 1)]
    [box((2.6, .12, .1), (0, e*.34, .05), W('oak'), .02) for e in (-1, 1)]
@prop
def cabin_part(): box((.72, .62, .5), (0, 0, .25), W('oak', 'z'), .06); box((.86, .76, .07), (-.02, 0, .53), dk(), .03); box((.03, .46, .26), (.37, 0, .31), mat(0xf0c878, .5, 0, .6), .02); [box((.4, .02, .24), (-.02, e*.315, .31), mat(0xf0c878, .5, 0, .6), .02) for e in (-1, 1)]
@prop
def mast_part(): tube([(0, 0, 0), (0, 0, 2.6)], .045, W('oak', 'z')); tube([(0, 0, .5), (-1.0, 0, .44)], .035, W('oak')); ball(.06, (0, 0, 2.62), br())
@prop
def engine_part(): box((.62, .44, .4), (0, 0, .2), mat('lake', .45), .06); cyl(.08, .3, (-.18, 0, .38), dk()); cyl(.08, .3, (.12, 0, .38), dk()); cyl(.2, .1, (.42, 0, .2), br(), (0, -90, 0))
@prop
def toolbox(): box((1.1, .56, .46), (0, 0, .23), mat('persimmon', .55), .05); box((1.14, .6, .06), (0, 0, .47), dk(), .02); tube([(-.3, 0, .48), (-.28, 0, .72), (.28, 0, .72), (.3, 0, .48)], .035, W('oak')); [box((.14, .04, .12), (x, -.29, .42), br(), .02) for x in (-.32, .32)]
@prop
def t_bigcrate(): # a large see-through frame for things inside
    for x in (-1, 1): [box((.1, .1, 1.7), (x*.95, y*.6, .85), mat(PALE, .7), .02) for y in (-1, 1)]; [box((.1, 1.3, .1), (x*.95, 0, z), mat(PALE, .7), .02) for z in (.05, 1.68)]
    for y in (-1, 1): [box((2.0, .1, .1), (0, y*.6, z), mat(PALE, .7), .02) for z in (.05, 1.68)]
    box((1.9, 1.2, .06), (0, 0, .05), W('oak'), .01)

if __name__ == '__main__':
    LOOK = 'look' in sys.argv
    out = {}
    for i, (n, f) in enumerate(PROPS.items()):
        with group(n): f()
        if LOOK:
            for o in GROUPS[n]: o.location += Vector(((i % 9)*3.4-13.6, 11-(i//9)*3.9, 0))
        else:
            d = dyn_export(n, (0, 0, 0)); out[n] = {k: d[k] for k in 'pncei'}
            if not any(base64.b64decode(out[n]['e'])): del out[n]['e']
    if LOOK:
        box((70, 70, .1), (0, 0, -.06), mat(0xc9b287, .95), 0); world(0xf3dfc0, .8); light('SUN', (-6, -5, 9), (0, 0, 0), 3, (1, .88, .7), .1); cam((0, -26, 21), (0, .8, 0), 40); render(os.environ.get('OUT', '/tmp')+'/look-boats.png', 1700, 1250, 12)
    else:
        p = os.path.join(HERE, '..', '..', 'swift', 'visuals', 'sets', 'boats.js')
        open(p, 'w').write('Object.assign(window.KT_PROPS = window.KT_PROPS || {}, '+json.dumps(out, separators=(',', ':'))+');\n'); print(len(out), 'parts', os.path.getsize(p)/1e6, 'MB')
