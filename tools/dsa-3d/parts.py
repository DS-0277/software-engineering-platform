"""The moving parts of Parcel Town (Data Structures & Algorithms), next to the ones shared with the other courses.

  python tools/dsa-3d/parts.py            writes data-structures-algorithms/visuals/sets/parts.js
  python tools/dsa-3d/parts.py look       a contact sheet (OUT/look-parts.png)

Every part stands on z = 0 and faces the camera (-y). Names starting with "t_" are pale, so a lab can tint them.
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
def bot_body():    # the town's bot, in a post apron with a P
    cyl(.4, .14, (0, 0, 0), dk(), b=.05); lathe([(0, .1), (0, .1), (.36, .1), (.44, .3), (.46, .7), (.4, 1.2), (.28, 1.46), (.14, 1.53), (.14, 1.53), (0, 1.53)], (0, 0, .02), mat('cream', .55))
    lathe([(.375, .14), (.455, .32), (.475, .7), (.44, 1.0), (.44, 1.0), (.43, 1.0)], (0, 0, .02), mat('teal', .7)); box((.34, .05, .24), (0, -.47, .58), mat(0x12635f, .7), .03); box((.38, .06, .36), (0, -.385, 1.14), mat('teal', .7), .04, (12, 0, 0)); text('P', .2, (0, -.43, 1.15), mat('cream', .6), (102, 0, 0)); cyl(.11, .12, (0, 0, 1.5), mat('steel', .4))
@prop
def t_node():      # a stepping stone: one place in a tree or a graph
    lathe([(0, 0), (0, 0), (.44, 0), (.46, .05), (.44, .2), (.38, .25), (.38, .25), (0, .25)], (0, 0, 0), mat(PALE, .55))
@prop
def node_kit(): lathe([(.5, 0), (.52, .03), (.5, .08), (.44, .08)], (0, 0, 0), W('walnut'))
@prop
def t_block(): box((.78, .78, .78), (0, 0, .39), mat(PALE, .6), .07)
@prop
def t_bar(): box((.62, .5, 1.0), (0, 0, .5), mat(PALE, .6), .05)
@prop
def cubby():       # one pigeonhole; several side by side make a wall
    a, d, t = 1.0, .8, .07; box((a, .05, a), (0, d/2, a/2), mat(0x6d4a32, .9), .01)
    for e in (-1, 1): box((t, d, a), (e*(a/2-t/2), 0, a/2), W('oak', 'z'), .015)
    for z in (t/2, a-t/2): box((a, d, t), (0, 0, z), W('oak'), .015)
@prop
def t_plate(): box((.7, .05, .24), (0, -.43, .1), mat(PALE, .7), .02)      # the number under a pigeonhole
@prop
def t_house(): box((1.0, .9, .8), (0, 0, .4), mat(PALE, .8), .05)
@prop
def house_kit():
    mesh([(x, y, z) for y in (-.56, .56) for x, z in ((-.64, .74), (.64, .74), (0, 1.28))], [(0, 1, 2), (5, 4, 3), (0, 3, 4, 1), (1, 4, 5, 2), (2, 5, 3, 0)], mat('clay', .85)); box((.16, .18, .4), (.28, .1, 1.12), mat(0x8c5a42, .9), .02)
    box((.24, .05, .46), (-.22, -.45, .24), W('walnut', 'z'), .02); box((.28, .05, .26), (.2, -.45, .48), mat(0xf0c878, .5, 0, .8), .02); box((.03, .06, .26), (.2, -.46, .48), W('walnut', 'z'), .004)
@prop
def t_van(): box((1.05, .82, .85), (-.32, 0, .67), mat(PALE, .5), .1); box((.75, .8, .5), (.5, 0, .5), mat(PALE, .5), .1); box((.42, .74, .42), (.35, 0, .84), mat(PALE, .5), .1)
@prop
def van_kit():
    [cyl(.2, .12, (x, y+.06, .2), dk(), (90, 0, 0)) or cyl(.09, .14, (x, y+.07, .2), br(), (90, 0, 0), b=.02) for x in (-.5, .5) for y in (-.36, .36)]
    box((.06, .62, .28), (.565, 0, .88), mat(0xbfd3cf, .2), .02, (0, -14, 0)); box((.3, .02, .24), (.36, -.375, .88), mat(0xbfd3cf, .2), .01); box((.44, .02, .3), (-.34, -.415, .74), mat('cream', .7), .01); [tube([(-.34+e*.2, -.43, .87), (-.34, -.43, .72)], .012, mat('persimmon', .6)) for e in (-1, 1)]; [ball(.06, (.875, e*.27, .5), mat(0xffdf9e, .5, 0, 2)) for e in (-1, 1)]; box((1.7, .84, .08), (0, 0, .27), dk(), .03)
@prop
def t_tile(): box((.96, .96, .1), (0, 0, .05), mat(PALE, .7), .03)
@prop
def hedge(): box((.96, .96, .72), (0, 0, .36), mat('leaf', .95), .12); [ball(.13, (.36*math.cos(i*2.4)*math.sqrt(i/16)*1.15, .36*math.sin(i*2.4)*math.sqrt(i/16)*1.15, .7), mat('leaf2' if i % 2 else 'leaf', .95), (1, 1, .6), 10) for i in range(16)]
@prop
def t_queen():
    lathe([(0, 0), (0, 0), (.3, 0), (.32, .06), (.24, .12), (.15, .3), (.11, .62), (.2, .74), (.2, .78), (.12, .8), (.19, .98), (.16, 1.0), (0, 1.0)], (0, 0, 0), mat(PALE, .4)); [ball(.05, (.17*math.cos(i*math.pi/3), .17*math.sin(i*math.pi/3), 1.04), mat(PALE, .4), n=10) for i in range(6)]; ball(.07, (0, 0, 1.08), mat(PALE, .4), n=14)
@prop
def t_bin():       # an open letter bin on short legs
    for e in (-1, 1): box((.05, .7, .5), (e*.42, 0, .42), mat(PALE, .65), .02); box((.88, .05, .5), (0, e*.34, .42), mat(PALE, .65), .02)
    box((.86, .7, .06), (0, 0, .2), mat(PALE, .65), .02)
@prop
def bin_kit(): [box((.08, .08, .22), (a*.36, b*.28, .1), W('walnut', 'z'), .02) for a in (-1, 1) for b in (-1, 1)]; box((.34, .03, .18), (0, -.375, .46), mat('cream', .7), .01)
@prop
def round_counter(): cyl(2.0, .16, (0, 0, .5), W('oak'), b=.05, n=64); cyl(1.05, .05, (0, 0, .64), mat('teal', .7), b=.02, n=48); cyl(.3, .5, (0, 0, 0), W('walnut', 'z')); cyl(.9, .08, (0, 0, 0), W('walnut'), n=40)
@prop
def t_podium(): box((1.2, 1.0, 1.0), (0, 0, .5), mat(PALE, .6), .06)
@prop
def t_lantern(): ball(.2, (0, 0, .42), mat(PALE, .5, 0, .6), (1, 1, 1.15)); 
@prop
def lantern_kit(): cyl(.12, .05, (0, 0, .15), W('walnut')); cyl(.1, .06, (0, 0, .62), W('walnut')); tube([(-.07, 0, .67), (0, 0, .8), (.07, 0, .67)], .015, br())
@prop
def t_plank(): box((1.0, .34, .08), (0, 0, .04), mat(PALE, .7), .02)
@prop
def t_post(): cyl(.13, 1.0, (0, 0, 0), mat(PALE, .7), b=.05); ball(.12, (0, 0, 1.0), mat(PALE, .7), (1, 1, .7), 16)
@prop
def t_hoop(): tube([(.6*math.cos(a), .6*math.sin(a), .05) for a in [i*math.pi/12 for i in range(24)]], .045, mat(PALE, .5), cyc=True)      # a ring on the ground: "here"
@prop
def t_tower(): cyl(.42, .1, (0, 0, 0), mat(PALE, .55), b=.03)                # one tray of a stack, 0.12 high with its rim
@prop
def tower_kit(): lathe([(.42, .06), (.46, .07), (.46, .11), (.43, .115)], (0, 0, 0), W('walnut'))
@prop
def t_signarm(): box((1.0, .08, .3), (.5, -.02, 0), mat(PALE, .7), .03); mesh([(1.0, y, z) for y in (-.06, .02) for z in (-.15, .15)]+[(1.2, y, 0) for y in (-.06, .02)], [(0, 1, 4), (2, 3, 5), (0, 2, 5, 4), (1, 3, 5, 4)], mat(PALE, .7))
@prop
def stamp_card(): box((1.0, .04, .7), (0, 0, .36), mat('cream', .8), .03)
@prop
def t_stamp(): cyl(.1, .03, (0, 0, .1), mat(PALE, .6), (90, 0, 0), b=.005)
@prop
def t_marker():    # an arrow that points down at something
    lathe([(0, 0), (.02, .02), (.2, .28), (.2, .28), (.09, .3), (.09, .3), (.09, .62), (.09, .62), (0, .62)], (0, 0, 0), mat(PALE, .5))
@prop
def handcart(): box((1.5, .9, .1), (0, 0, .42), W('oak'), .03); [box((.06, .9, .3), (e*.74, 0, .6), W('walnut', 'y'), .02) for e in (-1, 1)]; [cyl(.24, .08, (x, y+.04, .24), dk(), (90, 0, 0)) for x in (-.45, .45) for y in (-.42, .42)]; tube([(.76, 0, .45), (1.3, 0, .8)], .035, dk()); tube([(1.3, -.25, .8), (1.3, .25, .8)], .04, W('walnut', 'y'))
@prop
def t_dice(): box((.4, .4, .4), (0, 0, .2), mat(PALE, .5), .07); [cyl(.04, .01, (x, -.2, .2+z), dk(), (90, 0, 0), b=0, n=12) for x, z in ((-.1, -.1), (.1, .1), (0, 0))]
@prop
def t_water2(): box((1.0, .5, .1), (0, 0, .05), mat(PALE, .2), .03)

if __name__ == '__main__':
    look = 'look' in sys.argv; out = {}; import kit
    if look:
        names = list(PROPS); n = 8
        for i, k in enumerate(names):
            kit.GROUP = k; kit.GROUPS[k] = []; PROPS[k](); 
            if k in ('t_house', 't_van', 't_node', 't_bin', 't_lantern', 't_tower'): PROPS[k[2:]+'_kit']()
            for o in kit.GROUPS[k]: o.location = Vector(o.location)+Vector(((i % n)*2.6-9, -(i//n)*2.8, 0))
        box((40, 30, .1), (0, -4, -.06), mat('oat')); world(0xf3dfc0, .8); light('SUN', (-9, -9, 12), (0, 0, 0), 3, (1, .9, .75), .1); cam((0, -26, 17), (0, -4.2, .3), 38); render(os.environ.get('OUT', '/tmp')+'/look-parts.png', 1200, 700, 16); sys.exit()
    for k, f in PROPS.items(): kit.GROUP = k; kit.GROUPS[k] = []; f(); out[k] = dyn_export(k, (0, 0, 0)); out[k].pop('e', None); out[k].pop('pivot', None); out[k].pop('tris', None)
    dst = os.path.join(HERE, '..', '..', 'data-structures-algorithms', 'visuals', 'sets', 'parts.js'); open(dst, 'w').write('Object.assign(window.KT_PROPS = window.KT_PROPS || {}, '+json.dumps(out, separators=(',', ':'))+');\n'); print(len(out), os.path.getsize(dst)/1e6, 'MB')
