"""The moving parts of the model railway (Computer Networking), next to the ones shared with the other courses.

  python tools/networking-3d/parts.py            writes computer-networking/visuals/sets/rail.js
  python tools/networking-3d/parts.py look       a contact sheet (OUT/look-parts.png)

Every part stands on z = 0 and faces the camera (-y). Names starting with "t_" are pale, so a lab can tint them;
a part x_kit comes along untinted with t_x.
"""
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '..', 'kotlin-3d'))
from kit import *
s = reset(); W = lambda c, a='x', r=.55: mat(c, r, wood=a)
st = lambda: mat('steel', .35, .3)
br = lambda: mat('brass', .35, .5)
dk = lambda: mat('dark', .5)
glow = lambda: mat(0xf6cf7c, .4, 0, 1.2)
PALE = 0xf2e6d0
PROPS = {}
def prop(f): PROPS[f.__name__] = f; return f
def mesh(vs, fs, m):
    me = bpy.data.meshes.new('m'); me.from_pydata(vs, [], fs); bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:]); bm.to_mesh(me); bm.free(); return link(bpy.data.objects.new('m', me), m)
def coil(pts, r, m, k=8):      # a light tube through many points: one ring per point
    vs, fs, P = [], [], [Vector(p) for p in pts]
    for i, p in enumerate(P):
        t = (P[min(i+1, len(P)-1)]-P[max(i-1, 0)]).normalized(); a = t.orthogonal() if i == 0 else (a-t*a.dot(t)); a.normalize(); b = t.cross(a); vs += [tuple(p+(a*math.cos(j*2*math.pi/k)+b*math.sin(j*2*math.pi/k))*r) for j in range(k)]
    for i in range(len(P)-1): fs += [(i*k+j, i*k+(j+1) % k, (i+1)*k+(j+1) % k, (i+1)*k+j) for j in range(k)]
    fs += [tuple(range(k)), tuple(range((len(P)-1)*k, len(P)*k))]; o = mesh(vs, fs, m)
    for f in o.data.polygons: f.use_smooth = len(f.vertices) == 4
    return o
def gable(w, d, z, h, m, over=.12, y=0):       # a roof with its ridge along x
    a, b = w/2+over, d/2+over; mesh([(e*a, y+q, z+v) for e in (-1, 1) for q, v in ((-b, 0), (b, 0), (0, h))], [(0, 1, 2), (3, 4, 5), (0, 1, 4, 3), (1, 2, 5, 4), (2, 0, 3, 5)], m)
def windows(xs, y, z, w=.2, h=.26):
    for x in xs: box((w, .04, h), (x, y, z), glow(), .01); box((w+.06, .05, .04), (x, y-.01, z-h/2-.02), W('walnut'), .008)

@prop
def bot_body():    # the course's bot: a stationmaster in a teal waistcoat
    cyl(.4, .14, (0, 0, 0), dk(), b=.05); lathe([(0, .1), (0, .1), (.36, .1), (.44, .3), (.46, .7), (.4, 1.2), (.28, 1.46), (.14, 1.53), (.14, 1.53), (0, 1.53)], (0, 0, .02), mat('cream', .55))
    lathe([(.4, .2), (.48, .4), (.49, .75), (.45, 1.08), (.41, 1.22)], (0, 0, .02), mat('teal', .7)); [ball(.035, (0, -.485+abs(k)*.012, .75+k*.17), br(), n=10) for k in (-1, 0, 1)]
    tube([(-.2, -.445, .98), (-.1, -.485, .88), (0, -.49, .92)], .012, br()); text('N', .17, (.22, -.455, 1.0), mat('cream', .6), (96, 0, 24))

# ---- the machines -------------------------------------------------------------------------------------------------
@prop
def t_laptop(): box((1.3, .86, .09), (0, -.1, .06), mat(PALE, .5), .04); box((1.3, .07, .86), (0, .37, .52), mat(PALE, .5), .04, (-12, 0, 0))
@prop
def laptop_kit():
    box((1.14, .02, .7), (0, .325, .53), mat(0x33413f, .4, 0, .15), .02, (-12, 0, 0)); [box((w, .012, .035), (-.46+w/2, .312-.02*0+(.53-z)*-.21, z), mat(c, .5, 0, .6), .004, (-12, 0, 0)) for w, z, c in ((.5, .72, 0xf0c878), (.72, .62, 0x9fc7b0), (.36, .52, 0xe59a6d), (.6, .42, 0x9fc7b0))]
    for r in range(3): [box((.085, .1, .02), (-.46+k*.102, -.02-r*.125, .112), dk(), .008) for k in range(10)]
    box((.34, .18, .012), (0, -.42, .108), mat('steel', .5), .005)
@prop
def t_phone(): box((.62, .09, 1.16), (0, 0, .62), mat(PALE, .45), .08, (-10, 0, 0)); box((.5, .4, .08), (0, .08, .04), mat(PALE, .6), .03)
@prop
def phone_kit(): box((.52, .02, .98), (0, -.045, .63), mat(0x33413f, .4, 0, .15), .04, (-10, 0, 0)); [box((.12, .012, .12), (-.15+.15*(k % 3), -.055+(.63-(.92-.17*(k//3)))*-.17-.004, .92-.17*(k//3)), mat(c, .5, 0, .5), .03, (-10, 0, 0)) for k, c in enumerate((0xd9622b, 0xd99a12, 0x3f7fb3, 0x5f8a2e, 0xc4677a, 0x17807a))]
@prop
def t_server(): box((1.02, .86, 1.9), (0, 0, 1.0), mat(PALE, .55), .05)
@prop
def server_kit():
    box((.86, .04, 1.68), (0, -.42, 1.0), dk(), .02); box((1.1, .92, .08), (0, 0, .04), W('walnut'), .02)
    for i in range(5):
        z = .34+i*.33; box((.8, .04, .27), (0, -.445, z), mat(0x5b4a3e, .5), .02); [box((.035, .02, .17), (-.33+k*.07, -.468, z), mat('steel', .4, .3), .005) for k in range(6)]
        ball(.032, (.26, -.47, z), mat(0x9ed069, .4, 0, 2.5), n=10); ball(.032, (.34, -.47, z), mat(0xf6cf7c, .4, 0, 2.0), n=10)
@prop
def t_printer(): box((1.1, .8, .5), (0, 0, .28), mat(PALE, .55), .08); box((.9, .5, .1), (0, .1, .57), mat(PALE, .55), .04)
@prop
def printer_kit(): box((.76, .06, .1), (0, -.39, .33), dk(), .01); box((.6, .42, .02), (0, -.55, .27), mat('cream', .9), .004, (8, 0, 0)); ball(.03, (.42, -.4, .45), mat(0x9ed069, .4, 0, 2.5), n=10)
@prop
def t_camera(): cyl(.16, .5, (0, .2, .95), mat(PALE, .5), (90, 0, 0), b=.04)
@prop
def camera_kit(): cyl(.12, .04, (0, -.3, .95), dk(), (90, 0, 0)); cyl(.06, .03, (0, -.33, .95), mat('lake', .2, .3), (90, 0, 0), b=.005); tube([(0, .1, .8), (0, .1, .0)], .05, dk()); cyl(.24, .05, (0, .1, 0), W('walnut')); ball(.025, (.1, -.31, 1.05), mat(0xe25b3d, .4, 0, 2.5), n=8)

# ---- the stations -------------------------------------------------------------------------------------------------
@prop
def t_yard():      # a switch: a goods station with a bay for every port
    gable(2.3, .95, .92, .5, mat(PALE, .75), .16)
@prop
def yard_kit():
    box((2.6, 1.3, .16), (0, 0, .08), mat(0xb59a78, .9), .03); box((2.3, .9, .78), (0, .02, .54), mat(0xcf9f72, .85), .03)
    for k in range(4):
        x = -.84+k*.56; box((.4, .05, .5), (x, -.43, .42), dk(), .02); cyl(.2, .05, (x, -.405, .67), dk(), (90, 0, 0), b=0); box((.24, .03, .14), (x, -.5, .86), mat('cream', .7), .01); text(str(k+1), .12, (x, -.52, .86), dk(), ext=.004)
        box((.44, .06, .05), (x, -.46, .19), W('oak'), .01)
    box((.2, .2, .5), (.75, .2, 1.35), mat(0xb9674a, .9), .02)
@prop
def t_sigbox():    # a router: a signal box that reads every address
    gable(1.36, 1.2, 2.0, .46, mat(PALE, .75), .18)
@prop
def sigbox_kit():
    box((1.3, 1.1, 1.05), (0, 0, .55), mat(0xb9674a, .9), .03); [box((1.32, 1.12, .02), (0, 0, .2+i*.18), mat(0x9d5239, .95), .003) for i in range(5)]; box((1.62, 1.44, .09), (0, 0, 1.1), W('walnut'), .02)
    box((1.2, 1.0, .82), (0, 0, 1.56), glow(), .01)
    for e in (-1, 1): [box((.08, .08, .88), (e*.62, q*.52, 1.56), W('oak', 'z'), .015) for q in (-1, 1)]; box((.05, .05, .86), (e*.21, -.52, 1.56), W('oak', 'z'), .01); box((.05, 1.04, .05), (e*.62, 0, 1.62), W('oak', 'y'), .01)
    box((1.24, .06, .06), (0, -.52, 1.62), W('oak'), .01); box((1.6, .04, .05), (0, -.72, 1.4), W('oak'), .01); [box((.04, .04, .3), (x, -.72, 1.28), W('oak', 'z'), .008) for x in (-.78, -.39, 0, .39, .78)]
    for i in range(5): box((.26, .3, .04), (.79+.0*i, -.55+i*.2, .16+i*.2), W('oak'), .01)
    box((.3, .05, .66), (-.3, -.56, .36), W('walnut', 'z'), .02); windows((.3,), -.56, .62, .26, .3)
@prop
def t_gate():      # a firewall: a gatehouse over the line
    for e in (-1, 1): box((.5, .8, 1.75), (0, e*.98, .88), mat(PALE, .8), .04)
    box((.5, 2.76, .5), (0, 0, 1.88), mat(PALE, .8), .04)
@prop
def gate_kit():
    for y in (-1.3, -.87, -.43, 0, .43, .87, 1.3): box((.56, .24, .24), (0, y, 2.23), mat(0xb9674a, .9), .03)
    for e in (-1, 1):
        box((.6, .9, .14), (0, e*.98, .07), mat(0x9a8468, .95), .03); box((.03, .26, .36), (-.26, e*.98, 1.2), glow(), .01); box((.03, .26, .36), (.26, e*.98, 1.2), glow(), .01)
    box((.26, .05, .36), (0, -1.39, 1.15), glow(), .01); cyl(.17, .04, (0, -1.38, 1.85), br(), (90, 0, 0)); box((.05, .05, .2), (0, -1.43, 1.85), dk(), .01)
@prop
def t_bar():       # the arm of a barrier, hinged at the left end, along x
    box((1.7, .09, .13), (.85, 0, 0), mat(PALE, .5), .03); [box((.2, .1, .135), (.35+k*.42, 0, 0), mat('cream', .6), .02) for k in range(4)]
@prop
def bar_post(): box((.24, .24, .95), (0, 0, .47), W('walnut', 'z'), .03); cyl(.09, .3, (0, .15, .82), br(), (90, 0, 0)); box((.36, .36, .06), (0, 0, .03), mat(0x9a8468, .95), .02)
@prop
def t_mast(): lathe([(.3, 0), (.3, 0), (.34, .1), (.3, .2), (0, .24)], (0, 0, 1.75), mat(PALE, .5))      # an access point: a radio mast
@prop
def mast_kit():
    [tube([(e*.32, q*.32, 0), (e*.07, q*.07, 1.78)], .035, W('walnut', 'z')) for e in (-1, 1) for q in (-1, 1)]; [box((2*w, 2*w, .04), (0, 0, z), W('oak'), .01) for w, z in ((.24, .5), (.17, 1.0), (.12, 1.4))]
    tube([(0, 0, 1.95), (0, 0, 2.4)], .02, dk()); ball(.05, (0, 0, 2.42), mat(0xe25b3d, .4, 0, 2.5), n=10)
@prop
def t_ring(): tube([(math.cos(a), math.sin(a), 0) for a in [i*math.pi/20 for i in range(40)]], .022, mat(PALE, .4), cyc=True)    # one radio wave, radius 1
@prop
def t_cloud(): [ball(r, (x, 0, z), mat(PALE, .85), (1, .6, 1), 22) for x, z, r in ((-.75, .5, .42), (-.25, .72, .58), (.38, .66, .52), (.85, .46, .38), (0, .42, .42))]; box((1.9, .5, .2), (.02, 0, .2), mat(PALE, .85), .1)
@prop
def cloud_kit(): cyl(.32, .08, (0, 0, 0), W('walnut')); tube([(0, 0, 0), (0, 0, .3)], .06, W('walnut', 'z'))
@prop
def t_tunnel():    # a tunnel mouth for VPNs; the line runs along x
    n = 14; R0, R1 = .72, .98; L = .42
    v = [(e*L, r*math.cos(math.pi*i/n), .1+(r*1.05)*math.sin(math.pi*i/n)) for e in (-1, 1) for r in (R0, R1) for i in range(n+1)]; k = n+1; q = lambda a, b, i: (a*k+i, a*k+i+1, b*k+i+1, b*k+i)
    mesh(v, [q(a, b, i) for a, b in ((0, 1), (2, 3), (0, 2), (1, 3)) for i in range(n)]+[(0, k, 3*k, 2*k), (n, k+n, 3*k+n, 2*k+n)], mat(PALE, .85)); [box((.9, .32, .12), (0, e*.86, .06), mat(PALE, .85), .02) for e in (-1, 1)]
@prop
def tunnel_kit(): box((.96, .2, .3), (0, 0, 1.12), mat(0xb9674a, .9), .03); [ball(.2+.05*(i % 2), (0, -.8+i*.4, 1.22+.16*math.sin(math.pi*(i+.5)/5)), mat('leaf' if i % 2 else 'leaf2', .9), (1.5, 1, .7), 12) for i in range(5)]
@prop
def t_turntable(): cyl(1.2, .1, (0, 0, .02), mat(PALE, .7), b=.03)     # a load balancer: it turns every wagon to a free line
@prop
def turntable_kit():
    [box((.14, .98, .05), (-.88+i*.35, 0, .14), W('walnut', 'y'), .01) for i in range(6)]; [box((2.2, .07, .09), (0, e*.36, .2), st(), .015) for e in (-1, 1)]; tube([(1.26*math.cos(a), 1.26*math.sin(a), .05) for a in [i*math.pi/18 for i in range(36)]], .05, W('walnut'), cyc=True)
@prop
def t_dish(): lathe([(0, 0), (0, 0), (.3, .06), (.58, .24), (.62, .3), (.56, .27), (.28, .1), (0, .05)], (0, 0, .95), mat(PALE, .5), rot=(48, 0, 20))
@prop
def dish_kit(): tube([(0, 0, 0), (0, 0, .95)], .06, dk()); cyl(.36, .06, (0, 0, 0), W('walnut')); tube([(0, 0, .95), (.12, -.4, 1.3)], .02, dk()); ball(.06, (.12, -.4, 1.3), br(), n=10)

# ---- the load ---------------------------------------------------------------------------------------------------
@prop
def t_wagon():     # a frame: one goods wagon
    z = .72; box((1.4, .86, .1), (0, 0, z), mat(PALE, .6), .02); [box((1.4, .06, .34), (0, e*.42, z+.2), mat(PALE, .6), .02) for e in (-1, 1)]; [box((.06, .86, .34), (e*.69, 0, z+.2), mat(PALE, .6), .02) for e in (-1, 1)]
@prop
def wagon_kit():
    box((1.36, .74, .12), (0, 0, .58), dk(), .03); [(cyl(.17, .07, (x, e*.36+.035, .37), dk(), (90, 0, 0), n=20), cyl(.07, .09, (x, e*.36+.045, .37), br(), (90, 0, 0), b=.01, n=12)) for x in (-.42, .42) for e in (-1, 1)]
    [box((.14, .1, .08), (e*.74, 0, .58), st(), .02) for e in (-1, 1)]; [box((.04, .03, .36), (x, -.455, .92), W('walnut', 'z'), .008) for x in (-.4, 0, .4)]
@prop
def t_crate(): box((.92, .62, .58), (0, 0, .29), mat(PALE, .7), .03)      # a packet
@prop
def crate_kit():
    [box((.96, .66, .07), (0, 0, z), W('oak'), .015) for z in (.05, .53)]; [box((.07, .67, .5), (e*.44, 0, .29), W('oak', 'z'), .015) for e in (-1, 1)]; box((.5, .012, .24), (0, -.318, .3), mat('cream', .9), .004); [box((w, .014, .025), (-.04*k, -.324, .36-k*.07), dk(), .002) for k, w in enumerate((.38, .3, .22))]
@prop
def t_letter(): box((.8, .06, .5), (0, 0, .25), mat(PALE, .85), .015)    # a segment or a message: an envelope
@prop
def letter_kit(): tube([(-.38, -.036, .48), (0, -.04, .22), (.38, -.036, .48)], .01, W('walnut')); cyl(.07, .03, (0, -.03, .24), mat('persimmon', .5), (90, 0, 0), b=.01, n=18)
@prop
def t_card(): box((.6, .03, .38), (0, 0, .19), mat(PALE, .9), .012); [box((w, .034, .025), (-.02, 0, .29-k*.075), mat('walnut', .9), .002) for k, w in enumerate((.42, .34, .4))]   # the data
@prop
def t_seal(): cyl(.3, .07, (0, .035, .42), mat(PALE, .45), (90, 0, 0), b=.02); [box((.13, .03, .3), (e*.1, .0, .13), mat(PALE, .7), .01, (0, e*-14, 0)) for e in (-1, 1)]    # a certificate's seal
@prop
def seal_kit(): cyl(.21, .02, (0, -.03, .42), mat('cream', .6), (90, 0, 0), b=.005); tube([(-.09, -.06, .42), (-.02, -.06, .34), (.12, -.06, .53)], .02, dk())
@prop
def t_key(): tube([(.17*math.cos(a), 0, .55+.17*math.sin(a)) for a in [i*math.pi/10 for i in range(20)]], .045, mat(PALE, .35, .2), cyc=True); box((.08, .07, .42), (0, 0, .2), mat(PALE, .35, .2), .02); [box((.14, .07, .06), (.09, 0, z), mat(PALE, .35, .2), .015) for z in (.04, .16)]
@prop
def t_book(): [box((.72, .06, .92), (e*.36, .08, .5), mat(PALE, .8), .02, (-14, 0, e*10)) for e in (-1, 1)]; box((1.2, .4, .06), (0, .1, .03), mat(PALE, .8), .02)     # an address book on a stand
@prop
def book_kit():
    for e in (-1, 1): box((.64, .03, .82), (e*.36, .035, .51), mat('cream', .9), .01, (-14, 0, e*10)); [box((.46-.1*(k % 2), .012, .03), (e*.36-.03, .02+(.51-(.78-k*.12))*-.25-.004, .78-k*.12), W('walnut'), .002, (-14, 0, e*10)) for k in range(5)]
@prop
def t_board(): box((1.9, .1, 1.25), (0, 0, 1.12), mat(PALE, .7), .04)       # a table on a board: routes, ports, names
@prop
def board_kit():
    box((1.72, .03, 1.07), (0, -.05, 1.12), mat(0x33413f, .7), .01); [box((.1, .1, .6), (e*.72, .02, .3), W('walnut', 'z'), .02) for e in (-1, 1)]; [box((.3, .3, .06), (e*.72, .02, .03), W('walnut'), .02) for e in (-1, 1)]
    for r in range(4): box((.5, .012, .05), (-.5, -.07, 1.46-r*.23), mat(0xf0c878, .6, 0, .4), .004); box((.7-.14*(r % 2), .012, .05), (.3, -.07, 1.46-r*.23), mat(0x9fc7b0, .6, 0, .3), .004)
    box((1.6, .012, .015), (0, -.07, 1.35), mat('cream', .7), .002)
@prop
def t_pole(): [cyl(.05, .14, (x, 0, 2.02), mat(PALE, .4), b=.02, n=14) for x in (-.42, -.18, .18, .42)]     # a telegraph pole
@prop
def pole_kit(): tube([(0, 0, 0), (0, 0, 2.3)], .06, W('walnut', 'z')); box((1.1, .08, .08), (0, 0, 1.98), W('oak'), .02); box((.7, .08, .08), (0, 0, 1.6), W('oak'), .02)
@prop
def t_drum(): [cyl(.55, .08, (0, y+.04, .55), mat(PALE, .7), (90, 0, 0), b=.02) for y in (-.32, .32)]     # a cable drum
@prop
def drum_kit(): cyl(.4, .56, (0, .28, .55), mat('persimmon', .6), (90, 0, 0), b=.02); [coil([(.41*math.cos(a), -.24+i*.08, .55+.41*math.sin(a)) for a in [j*math.pi/12 for j in range(25)]], .03, mat('persimmon', .5)) for i in range(7)]; [cyl(.1, .06, (0, y+.03, .55), br(), (90, 0, 0)) for y in (-.38, .38)]
@prop
def t_flag(): box((.62, .03, .4), (.33, 0, 1.25), mat(PALE, .8), .01)
@prop
def flag_kit(): tube([(0, 0, 0), (0, 0, 1.5)], .03, W('walnut', 'z')); ball(.05, (0, 0, 1.52), br(), n=10); cyl(.16, .06, (0, 0, 0), W('walnut'))
@prop
def t_cottage(): gable(1.2, 1.0, .85, .5, mat(PALE, .8), .14)              # a home
@prop
def cottage_kit(): box((1.2, 1.0, .86), (0, 0, .43), mat(0xe0c090, .9), .03); box((.26, .05, .56), (-.3, -.5, .3), W('walnut', 'z'), .02); windows((.22,), -.5, .5, .4, .32); box((.18, .18, .5), (.36, .15, 1.2), mat(0xb9674a, .9), .02)
@prop
def t_office(): box((1.5, 1.05, .14), (0, 0, 2.3), mat(PALE, .7), .03); box((1.5, .14, .22), (0, -.55, .78), mat(PALE, .7), .03)     # an office building
@prop
def office_kit():
    box((1.4, .95, 2.24), (0, 0, 1.12), mat(0xc98f63, .9), .03); [windows((-.45, 0, .45), -.475, z, .26, .32) for z in (1.2, 1.75)]; box((.36, .05, .56), (0, -.475, .3), W('walnut', 'z'), .02); windows((-.45, .45), -.475, .42, .28, .32); box((1.6, 1.15, .06), (0, 0, .03), mat(0x9a8468, .95), .02)
@prop
def t_cone(): lathe([(.24, .04), (.24, .04), (.06, .62), (.04, .64), (0, .64)], (0, 0, 0), mat(PALE, .6)); box((.6, .6, .05), (0, 0, .025), mat(PALE, .6), .02)
@prop
def cone_kit(): lathe([(.19, 0), (.145, .13)], (0, 0, .2), mat('cream', .6)); lathe([(.115, 0), (.085, .09)], (0, 0, .43), mat('cream', .6))

# ---- inside a cable, and things for later chapters -------------------------------------------------------------------
def twist(x0, x1, y, z, r, turns, ph, n=40): return [(x0+(x1-x0)*i/n, y+r*math.cos(ph+turns*2*math.pi*i/n), z+r*math.sin(ph+turns*2*math.pi*i/n)) for i in range(n+1)]
@prop
def c_cable():     # a network cable, cut open: jacket on the left, four twisted pairs on the right
    cyl(.72, 3.2, (-3.6, 0, .75), mat(0x5f8f8b, .6), (0, 90, 0), b=.04)
    for (y, z), c, t in zip(((-.3, .45), (.3, .45), (-.3, 1.05), (.3, 1.05)), (0xc8742b, 0x4f8a4a, 0x3f78ab, 0x84563a), (5, 6, 7, 5.5)):
        coil(twist(-.7, 3.6, y, z, .12, t, 0, 50), .1, mat(c, .45)); coil(twist(-.7, 3.6, y, z, .12, t, math.pi, 50), .1, mat('cream', .5))
@prop
def t_strand(): coil(twist(-3.6, 3.6, 0, 1.0, .2, 6, 0, 72), .13, mat(PALE, .45))
@prop
def t_strandb(): coil(twist(-3.6, 3.6, 0, 1.0, .2, 6, math.pi, 72), .13, mat(PALE, .45))
@prop
def t_shell():     # the cladding of a glass fibre, cut open towards the viewer
    pts = [(math.cos(a), math.sin(a)) for a in [math.radians(20+i*14) for i in range(18)]]; pts = [(y, z) for y, z in pts if True]
    vs, fs = [], []; n = 16
    for r in (.62, .82):
        for i in range(n+1):
            a = math.radians(205+i*250/n); y, z = r*math.cos(a), r*math.sin(a)
            vs += [(-3.7, y, z+.95), (3.7, y, z+.95)]
    m = 2*(n+1)
    for i in range(n):
        a = 2*i; fs += [(a, a+1, a+3, a+2), (m+a, m+a+2, m+a+3, m+a+1), (a, a+2, m+a+2, m+a), (a+1, m+a+1, m+a+3, a+3)]
    fs += [(0, m, m+1, 1), (2*n, 2*n+1, m+2*n+1, m+2*n)]; mesh(vs, fs, mat(PALE, .35))
@prop
def shell_kit(): [box((.3, .9, .2), (x, .1, .06), W('walnut'), .03) for x in (-2.6, 2.6)]
@prop
def t_core(): cyl(.3, 7.4, (-3.7, 0, 0), mat(PALE, .2), (0, 90, 0), b=.01)
@prop
def t_thin(): cyl(.1, 7.4, (-3.7, 0, 0), mat(PALE, .2), (0, 90, 0), b=.01)
@prop
def t_spark(): ball(.15, (0, 0, 0), mat(PALE, .3, 0, 2.2), n=14)
@prop
def t_plug():      # an RJ45 plug
    box((.7, .9, .5), (0, 0, .4), mat(PALE, .3), .04); tube([(0, .45, .4), (0, 1.0, .4), (0, 1.5, .1)], .16, mat(PALE, .6))
@prop
def plug_kit(): [box((.045, .34, .05), (-.26+i*.075, -.3, .66), br(), .005) for i in range(8)]; box((.22, .7, .05), (0, .05, .1), mat('cream', .4), .01, (8, 0, 0))
@prop
def t_sfp():       # a transceiver
    box((.62, 1.3, .42), (0, 0, .3), mat(PALE, .4), .03)
@prop
def sfp_kit(): [cyl(.12, .1, (e*.15, -.62, .3), mat('lake', .4), (90, 0, 0), b=.01) for e in (-1, 1)]; tube([(-.3, -.6, .5), (-.3, -.95, .55), (.3, -.95, .55), (.3, -.6, .5)], .03, st()); [box((.05, .3, .02), (-.2+i*.1, .62, .1), br(), .004) for i in range(5)]
@prop
def t_wall(): box((.26, 2.4, 1.8), (0, 0, .9), mat(PALE, .9), .02)
@prop
def t_rack(): [box((.1, .9, 2.7), (e*.72, 0, 1.35), mat(PALE, .5), .02) for e in (-1, 1)]; [box((1.54, .9, .1), (0, 0, z), mat(PALE, .5), .02) for z in (.05, 2.7)]
@prop
def rack_kit():
    for z, c, k in ((2.35, 0xe9dcc2, 0), (2.02, 0x4a6b68, 1), (1.69, 0xe9dcc2, 0), (1.36, 0x4a6b68, 1), (.85, 0x5b4a3e, 2), (.4, 0x5b4a3e, 2)):
        h = .26 if k < 2 else .4; box((1.32, .8, h), (0, 0, z), mat(c, .5), .02)
        if k < 2: [box((.07, .03, .08), (-.5+i*.092, -.41, z), dk(), .005) for i in range(12)]
        else: [ball(.03, (.4+i*.09, -.41, z), mat(0x9ed069, .4, 0, 2.5), n=8) for i in range(2)]
    [tube([(-.5+i*.184, -.42, 2.35), (-.5+i*.184, -.56, 2.2), (-.5+i*.184, -.42, 2.02)], .022, mat(c, .5)) for i, c in enumerate(('teal', 'mustard', 'persimmon', 'teal', 'mustard', 'teal'))]
@prop
def t_ship(): lathe([(0, 0), (0, 0), (.4, .08), (.5, .4), (.52, .5), (0, .5)], (0, 0, 0), mat(PALE, .6)); box((1.6, .7, .4), (0, 0, .3), mat(PALE, .6), .12)
@prop
def ship_kit(): box((.5, .46, .4), (-.35, 0, .68), mat('cream', .7), .03); cyl(.1, .4, (-.35, 0, .85), mat('persimmon', .6)); tube([(.6, 0, .5), (.95, 0, 1.0), (1.05, 0, .1)], .035, st()); cyl(.2, .1, (.35, -.05, .62), mat('persimmon', .6), (90, 0, 0))
@prop
def t_sat(): box((.5, .4, .5), (0, 0, 0), mat(PALE, .4), .04)
@prop
def sat_kit(): [box((.8, .03, .4), (e*.72, 0, 0), mat(0x3f78ab, .3, .3), .01) for e in (-1, 1)]; lathe([(0, 0), (0, 0), (.2, .06), (.26, .14)], (0, 0, -.42), mat('cream', .5))
@prop
def t_tower(): box((.24, .12, .6), (-.2, -.12, 2.5), mat(PALE, .5), .03); box((.24, .12, .6), (.2, -.12, 2.5), mat(PALE, .5), .03)     # a mobile phone mast
@prop
def tower_kit(): [tube([(e*.42, q*.42, 0), (e*.08, q*.08, 2.7)], .035, st()) for e in (-1, 1) for q in (-1, 1)]; [box((.74-.13*k*1.6, .74-.13*k*1.6, .04), (0, 0, .5+k*.55), st(), .005) for k in range(4)]

if __name__ == '__main__':
    look = 'look' in sys.argv; out = {}; import kit
    if look:
        names = [n for n in PROPS if not n.endswith('_kit')]; n = 9
        for i, k in enumerate(names):
            kit.GROUP = k; kit.GROUPS[k] = []; PROPS[k]()
            if k[:2] == 't_' and k[2:]+'_kit' in PROPS: PROPS[k[2:]+'_kit']()
            for o in kit.GROUPS[k]: o.location = Vector(o.location)+Vector(((i % n)*3.0-12.0, -(i//n)*3.4, 0))
        box((40, 34, .1), (0, -6, -.06), mat('oat')); world(0xf3dfc0, .8); light('SUN', (-9, -9, 12), (0, 0, 0), 3, (1, .9, .75), .1); cam((0, -31, 20), (0, -6.5, .3), 40); render(os.environ.get('OUT', '/tmp')+'/look-parts.png', 1400, 850, 12); sys.exit()
    for k, f in PROPS.items(): kit.GROUP = k; kit.GROUPS[k] = []; f(); out[k] = dyn_export(k, (0, 0, 0)); out[k].pop('e', None); out[k].pop('pivot', None); out[k].pop('tris', None)
    dst = os.path.join(HERE, '..', '..', 'computer-networking', 'visuals', 'sets', 'rail.js'); open(dst, 'w').write('Object.assign(window.KT_PROPS = window.KT_PROPS || {}, '+json.dumps(out, separators=(',', ':'))+');\n'); print(len(out), 'parts', os.path.getsize(dst)/1e6, 'MB')
