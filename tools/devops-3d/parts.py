"""The moving parts of the harbour (DevOps), next to the ones shared with the other courses.

  python tools/devops-3d/parts.py            writes devops/visuals/sets/cargo.js
  python tools/devops-3d/parts.py look       a contact sheet (OUT/look-parts.png)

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
PALE = 0xf2e6d0
PROPS = {}
def prop(f): PROPS[f.__name__] = f; return f
def mesh(vs, fs, m):
    me = bpy.data.meshes.new('m'); me.from_pydata(vs, [], fs); bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:]); bm.to_mesh(me); bm.free(); return link(bpy.data.objects.new('m', me), m)

@prop
def bot_body():    # the harbour's bot, in an orange life vest
    cyl(.4, .14, (0, 0, 0), dk(), b=.05); lathe([(0, .1), (0, .1), (.36, .1), (.44, .3), (.46, .7), (.4, 1.2), (.28, 1.46), (.14, 1.53), (.14, 1.53), (0, 1.53)], (0, 0, .02), mat('cream', .55))
    lathe([(.46, .42), (.5, .5), (.51, .8), (.46, 1.12), (.42, 1.2)], (0, 0, .02), mat('persimmon', .7)); [box((.03, .06, .62), (e*.05, -.49, .82), mat('cream', .7), .01) for e in (0,)]; [box((.2, .05, .06), (e*.17, -.485, .72), mat(0xf0d9a0, .6), .01) for e in (-1, 1)]
@prop
def t_raft(): box((2.5, 1.8, .14), (0, 0, .2), mat(PALE, .7), .04)
@prop
def raft_kit():
    [cyl(.19, 2.3, (-1.15, y, .05), W('walnut'), (0, 90, 0), b=.04) for y in (-.72, 0, .72)]; [box((2.5, .03, .02), (0, y, .275), W('walnut'), .004) for y in (-.55, -.2, .2, .55)]
    for x in (-1.18, 1.18):
        for y in (-.82, .82): cyl(.05, .36, (x, y, .26), W('walnut', 'z')); ball(.07, (x, y, .64), br(), n=12)
@prop
def t_hut(): box((.72, .66, .62), (0, 0, .33), mat(PALE, .7), .03)       # one pod: a cabin
@prop
def hut_kit():
    mesh([(x, y, z) for y in (-.42, .42) for x, z in ((-.46, .6), (.46, .6), (0, .96))], [(0, 1, 2), (5, 4, 3), (0, 3, 4, 1), (1, 4, 5, 2), (2, 5, 3, 0)], mat(0x6b4a36, .8))
    box((.2, .04, .38), (-.14, -.335, .22), W('walnut', 'z'), .01); box((.2, .04, .2), (.18, -.335, .4), mat(0xf6cf7c, .4, 0, 1.2), .01); box((.74, .68, .05), (0, 0, .03), W('walnut'), .01)
@prop
def t_ship():      # a small cargo boat
    mesh([(-1.5, -.5, .62), (1.1, -.5, .62), (1.75, 0, .72), (1.1, .5, .62), (-1.5, .5, .62), (-1.3, -.36, 0), (1.0, -.34, 0), (1.35, 0, 0), (1.0, .34, 0), (-1.3, .36, 0)], [(0, 1, 6, 5), (1, 2, 7, 6), (2, 3, 8, 7), (3, 4, 9, 8), (4, 0, 5, 9), (0, 4, 3, 2, 1), (5, 6, 7, 8, 9)], mat(PALE, .6))
@prop
def ship_kit(): box((.7, .74, .7), (-1.02, 0, .97), mat('cream', .7), .05); box((.84, .88, .07), (-1.02, 0, 1.35), W('walnut'), .02); [box((.16, .03, .18), (-1.2+i*.26, -.375, 1.08), mat(0xf6cf7c, .4, 0, 1), .01) for i in range(2)]; cyl(.1, .5, (-1.2, 0, 1.36), mat('persimmon', .6)); box((1.7, .8, .05), (.15, 0, .65), W('oak'), .01)
@prop
def t_box(): box((1.25, .74, .74), (0, 0, .37), mat(PALE, .6), .02)      # a shipping container, an image
@prop
def box_kit():
    [box((.045, .78, .62), (-.5+i*.143, 0, .37), mat(0x8c7a62, .7), .008) for i in range(0)]; [box((.07, .8, .78), (a*.62, 0, .38), dk(), .01) for a in (-1, 1)]; [box((1.25, .8, .05), (0, 0, z), dk(), .01) for z in (.02, .74)]
@prop
def t_pane(): box((1.7, 1.1, .06), (0, 0, .03), mat(PALE, .25), .02)     # one layer, a sheet of glass
@prop
def pane_kit(): [box((1.76, .05, .08), (0, y, .04), W('walnut'), .01) for y in (-.57, .57)]; [box((.05, 1.18, .08), (x, 0, .04), W('walnut', 'y'), .01) for x in (-.87, .87)]
@prop
def t_seal(): lathe([(0, 0), (0, 0), (.24, 0), (.27, .03), (.25, .07), (.17, .08), (.15, .06), (.15, .06), (0, .06)], (0, 0, .28), mat(PALE, .4), rot=(90, 0, 0))
@prop
def t_shield(): mesh([(x, y, z) for y in (-.06, .06) for x, z in ((-.34, .9), (.34, .9), (.34, .42), (0, .06), (-.34, .42))], [(0, 1, 2, 3, 4), (9, 8, 7, 6, 5), (0, 5, 6, 1), (1, 6, 7, 2), (2, 7, 8, 3), (3, 8, 9, 4), (4, 9, 5, 0)], mat(PALE, .5))
@prop
def t_badge(): box((.5, .05, .7), (0, 0, .42), mat(PALE, .6), .04)
@prop
def badge_kit(): ball(.11, (0, -.04, .56), mat('skin1', .7), (1, .3, 1), 16); box((.3, .02, .05), (0, -.035, .32), dk(), .004); box((.22, .02, .04), (0, -.035, .22), dk(), .004); box((.16, .06, .07), (0, 0, .79), br(), .01); tube([(-.05, 0, .82), (-.18, 0, 1.08), (.18, 0, 1.08), (.05, 0, .82)], .014, mat('persimmon', .7))
@prop
def arch():        # an inspection gate things pass through
    [box((.26, .5, 1.9), (e*.95, 0, .95), W('oak', 'z'), .04) for e in (-1, 1)]; box((2.3, .56, .32), (0, 0, 2.0), W('walnut'), .05); [ball(.07, (-.6+i*.4, -.3, 2.0), mat(0xffdf9e, .4, 0, 3), n=14) for i in range(4)]; [box((.34, .58, .1), (e*.95, 0, .06), dk(), .02) for e in (-1, 1)]
@prop
def t_lamp(): ball(.17, (0, 0, .17), mat(PALE, .35, 0, .5))
@prop
def lamp_kit(): cyl(.19, .06, (0, 0, 0), dk(), b=.01)
@prop
def t_cloud(): [ball(r, (x, y, z), mat(PALE, .95), (1, .8, .8), 20) for x, y, z, r in ((0, 0, .5, .5), (-.55, 0, .4, .36), (.55, .05, .42, .4), (.2, -.2, .3, .34), (-.25, -.15, .3, .32))]
@prop
def bolt(): mesh([(x, y, z) for y in (-.05, .05) for x, z in ((.12, 1.0), (-.2, .45), (0, .45), (-.12, 0), (.22, .58), (.03, .58))], [(0, 1, 2, 5), (2, 3, 4, 5), (6, 11, 8, 7), (8, 11, 10, 9), (0, 6, 7, 1), (1, 7, 8, 2), (2, 8, 9, 3), (3, 9, 10, 4), (4, 10, 11, 5), (5, 11, 6, 0)], mat(0xf0b52e, .4, 0, 1.2))
@prop
def t_wave(): lathe([(0, 0), (0, 0), (1.0, 0), (.9, .12), (.55, .22), (.4, .4), (.1, .46), (0, .46)], (0, 0, 0), mat(PALE, .3)); 
@prop
def ledger(): box((1.0, .74, .08), (0, 0, .62), W('walnut'), .02, (22, 0, 0)); [box((.45, .66, .06), (e*.235, -.02, .69), mat('cream', .8), .03, (22, e*3, 0)) for e in (-1, 1)]; [box((.32, .02, .02), (e*.235, .18-i*.11, .775-i*.045), mat('char', .8), .002, (22, 0, 0)) for e in (-1, 1) for i in range(4)]; cyl(.07, .6, (0, 0, 0), W('walnut', 'z')); cyl(.32, .07, (0, 0, 0), W('walnut'))
@prop
def t_dish(): cyl(.62, .05, (0, 0, 0), mat(PALE, .6), b=.01)             # a target on the ground: a berth
@prop
def t_block3(): box((1.0, .34, .16), (0, 0, .08), mat(PALE, .7), .02)
@prop
def berth():       # a numbered mooring
    box((1.9, .4, .12), (0, .5, .2), W('pale'), .02); [cyl(.07, .7, (e*.8, .5, 0), W('walnut', 'z')) for e in (-1, 1)]; [cyl(.09, .04, (e*.8, .5, .7), br()) for e in (-1, 1)]
@prop
def well():        # a shared volume: a storage tank
    lathe([(0, 0), (0, 0), (.62, 0), (.66, .1), (.62, .2), (.62, .9), (.66, 1.0), (.6, 1.08), (.2, 1.24), (0, 1.26)], (0, 0, 0), mat('steel', .45, .2)); [lathe([(.64, 0), (.67, .03), (.64, .06)], (0, 0, z), dk()) for z in (.3, .72)]; cyl(.12, .1, (0, 0, 1.22), mat('persimmon', .5)); cyl(.13, .04, (0, -.62, .5), br(), (90, 0, 0))
@prop
def t_tag(): mesh([(x, y, z) for y in (-.03, .03) for x, z in ((-.3, .12), (.18, .12), (.34, .28), (.18, .44), (-.3, .44))], [(0, 1, 2, 3, 4), (9, 8, 7, 6, 5), (0, 5, 6, 1), (1, 6, 7, 2), (2, 7, 8, 3), (3, 8, 9, 4), (4, 9, 5, 0)], mat(PALE, .7))
@prop
def tag_kit(): lathe([(.03, 0), (.06, .02), (.03, .04)], (.2, -.01, .28), br(), rot=(90, 0, 0)); tube([(.2, -.03, .28), (.38, -.05, .42), (.5, 0, .4)], .012, mat(0xcaa777, .9))
@prop
def t_bridge(): box((2.0, .5, .08), (0, 0, .34), mat(PALE, .7), .02)
@prop
def bridge_kit(): [tube([(-1, y, .42), (-1, y, .72), (1, y, .72), (1, y, .42)], .025, W('walnut', 'z')) for y in (-.24, .24)]; [cyl(.05, .34, (x, y, 0), W('walnut', 'z')) for x in (-.8, .8) for y in (-.2, .2)]
@prop
def t_barrier(): box((1.7, .1, .13), (.75, 0, .86), mat(PALE, .6), .02)
@prop
def barrier_kit(): box((.24, .26, .92), (-.12, 0, .46), W('walnut', 'z'), .03); [box((.2, .11, .135), (.25+i*.45, 0, .86), mat('persimmon', .6), .01) for i in range(4)]
@prop
def t_scroll2(): cyl(.09, .7, (-.35, 0, .12), mat(PALE, .8), (0, 90, 0), b=.01); box((.62, .36, .02), (0, -.2, .05), mat(PALE, .8), .005)
@prop
def helm_wheel(): tube([(.5*math.cos(a), 0, .72+.5*math.sin(a)) for a in [i*math.pi/14 for i in range(28)]], .05, W('oak'), cyc=True); [tube([(0, 0, .72), (.7*math.cos(a), 0, .72+.7*math.sin(a))], .03, W('walnut')) for a in [i*math.pi/4 for i in range(8)]]; cyl(.12, .14, (0, .07, .72), br(), (90, 0, 0)); box((.16, .2, .5), (0, .16, .25), W('walnut', 'z'), .03)

if __name__ == '__main__':
    look = 'look' in sys.argv; out = {}; import kit
    if look:
        names = [n for n in PROPS if not n.endswith('_kit')]; n = 8
        for i, k in enumerate(names):
            kit.GROUP = k; kit.GROUPS[k] = []; PROPS[k]()
            if k[:2] == 't_' and k[2:]+'_kit' in PROPS: PROPS[k[2:]+'_kit']()
            for o in kit.GROUPS[k]: o.location = Vector(o.location)+Vector(((i % n)*3.0-10.5, -(i//n)*3.2, 0))
        box((40, 30, .1), (0, -4, -.06), mat('oat')); world(0xf3dfc0, .8); light('SUN', (-9, -9, 12), (0, 0, 0), 3, (1, .9, .75), .1); cam((0, -26, 17), (0, -4.2, .3), 38); render(os.environ.get('OUT', '/tmp')+'/look-parts.png', 1400, 700, 16); sys.exit()
    for k, f in PROPS.items(): kit.GROUP = k; kit.GROUPS[k] = []; f(); out[k] = dyn_export(k, (0, 0, 0)); out[k].pop('e', None); out[k].pop('pivot', None); out[k].pop('tris', None)
    dst = os.path.join(HERE, '..', '..', 'devops', 'visuals', 'sets', 'cargo.js'); open(dst, 'w').write('Object.assign(window.KT_PROPS = window.KT_PROPS || {}, '+json.dumps(out, separators=(',', ':'))+');\n'); print(len(out), 'parts', os.path.getsize(dst)/1e6, 'MB')
