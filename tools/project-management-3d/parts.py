"""The moving parts of the building site (Project Management), next to the ones shared with the other courses.

  python tools/project-management-3d/parts.py            writes project-management/visuals/sets/site.js
  python tools/project-management-3d/parts.py look       a contact sheet (OUT/look-site.png)

Every part stands on z = 0 and faces the camera (-y). Names starting with "t_" are pale, so a lab can tint them;
a part x_kit comes along untinted with t_x. The pieces of the café (cafe_*) share one origin, so they fit together at the same place.
"""
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [os.path.join(HERE, '..', 'kotlin-3d')]
from kit import *
W = lambda c, a='x', r=.55: mat(c, r, wood=a)
PALE = 0xe9dfcd; PROPS = {}
dk = lambda: mat('dark', .6); st = lambda: mat('steel', .4, .5)
def prop(f): PROPS[f.__name__] = f; return f

@prop
def bot_body():    # the course's bot: a project manager in a persimmon vest
    cyl(.4, .14, (0, 0, 0), dk(), b=.05); lathe([(0, .1), (0, .1), (.36, .1), (.44, .3), (.46, .7), (.4, 1.2), (.28, 1.46), (.14, 1.53), (.14, 1.53), (0, 1.53)], (0, 0, .02), mat('cream', .55))
    lathe([(.43, .18), (.478, .45), (.485, .75), (.44, 1.12), (.33, 1.4)], (0, 0, .02), mat('persimmon', .75)); lathe([(.488, .56), (.496, .62), (.49, .7)], (0, 0, .02), mat('mustard', .5)); box((.3, .05, .22), (.12, -.47, .95), mat('cream', .8), .02); tube([(-.1, -.46, .85), (-.1, -.47, 1.08)], .022, W('oak', 'z'))
# ---- the café, piece by piece, 3.6 wide, 2.4 deep -----------------------------------------------------------------
@prop
def cafe_pit(): box((3.9, 2.7, .05), (0, 0, .03), mat('soil', .95), .02); [ball(.16, (-1.95+i*.43, 1.35 if i % 2 else -1.35, .06), mat(0x6b4c34, .95), (1.2, .8, .7), 10) for i in range(10)]
@prop
def cafe_base(): box((3.8, 2.6, .2), (0, 0, .11), mat(0xb9a386, .9), .04); [box((3.6, .02, .01), (0, -1.05+i*.35, .215), mat(0xa28c70, .9), 0) for i in range(7)]
@prop
def cafe_frame():
    for x in (-1.7, -.57, .57, 1.7): [box((.12, .12, 1.75), (x, y, 1.08), W('oak', 'z'), .02) for y in (-1.1, 1.1)]
    [box((3.55, .14, .14), (0, y, 1.98), W('oak'), .02) for y in (-1.1, 1.1)]; [box((.12, 2.3, .12), (x, 0, 1.98), W('oak', 'y'), .02) for x in (-1.7, 0, 1.7)]
@prop
def t_cafewall():
    box((3.5, .1, 1.7), (0, 1.12, 1.06), mat(PALE, .85), .02); [box((.1, 2.2, 1.7), (e*1.72, 0, 1.06), mat(PALE, .85), .02) for e in (-1, 1)]; box((3.5, .1, .5), (0, -1.12, .46), mat(PALE, .85), .02); [box((.34, .1, 1.7), (x, -1.12, 1.06), mat(PALE, .85), .02) for x in (-1.6, 1.6)]
@prop
def cafe_glass():
    [box((1.0, .05, 1.1), (x, -1.12, 1.32), mat(0xf2cf8e, .4, 0, .5), .01) for x in (-.85, .0)]; box((.74, .07, 1.62), (.96, -1.15, 1.03), W('walnut', 'z'), .03); box((.5, .04, .8), (.96, -1.2, 1.35), mat(0xf2cf8e, .4, 0, .5), .01); ball(.045, (.7, -1.22, 1.0), mat('brass', .3, .6), n=12); [box((.05, .08, 1.12), (x, -1.14, 1.32), W('oak', 'z'), .01) for x in (-1.36, -.42, .5)]
@prop
def cafe_roof():
    for e in (-1, 1): box((4.1, 1.62, .1), (0, e*.72, 2.42), mat(0xb5603c, .85), .03, (-e*28, 0, 0)); [box((4.12, .05, .04), (0, e*(.2+i*.32), 2.7-.17*i), mat(0x9c4f30, .85), .01, (-e*28, 0, 0)) for i in range(4)]
    box((4.15, .16, .12), (0, 0, 2.82), W('walnut'), .03); box((.3, .3, .6), (-1.2, .5, 2.85), mat(0xb46a48, .95), .03)
@prop
def t_awning(): [box((.33, .8, .05), (-1.32+i*.36, -1.5, 1.92), mat(PALE, .8), .02, (22, 0, 0)) for i in range(0, 6, 1)]
@prop
def awning_kit(): [box((.33, .8, .052), (-1.32+i*.36, -1.5, 1.923), mat('cream', .8), .02, (22, 0, 0)) for i in range(1, 6, 2)]
@prop
def cafe_sign(): box((1.9, .1, .42), (0, -1.3, 2.32), W('walnut'), .04); text('CAFÉ', .3, (0, -1.37, 2.32), mat('cream', .7), ext=.01)
# ---- on the site --------------------------------------------------------------------------------------------------
@prop
def t_digger():
    box((1.0, .75, .5), (.1, 0, .72), mat(PALE, .5), .08); box((.55, .62, .6), (-.12, 0, 1.2), mat(PALE, .5), .06); tube([(.5, 0, .85), (1.0, 0, 1.55), (1.5, 0, 1.2)], .08, mat(PALE, .5))
@prop
def digger_kit():
    for e in (-1, 1): box((1.35, .26, .38), (.05, e*.36, .22), dk(), .16); [cyl(.12, .28, (-.4+i*.45, e*.36+.14, .22), st(), (90, 0, 0), n=16) for i in range(3)]
    box((.4, .64, .4), (-.06, 0, 1.24), mat(0xf2cf8e, .4, 0, .2), .02); tube([(1.5, 0, 1.2), (1.55, 0, .75)], .06, st()); box((.36, .5, .3), (1.5, 0, .58), st(), .06)
@prop
def t_helmet(): lathe([(.4, 0), (.4, .03), (.3, .05), (.29, .16), (.2, .28), (.0, .33)], (0, 0, 0), mat(PALE, .4), 32); box((.06, .5, .05), (0, 0, .3), mat(PALE, .4), .02)
@prop
def planks(): [box((1.6, .22, .09), (.02*(i % 2), -.26+.26*(i % 3), .06+.1*(i//3)), W(['pale', 'oak'][i % 2]), .02) for i in range(9)]
@prop
def bricks(): [box((.34, .2, .15), (-.55+i*.36+r*.18, 0, .08+r*.16), mat([0xc27a54, 0xb46a48, 0xcb8760][(i+r) % 3], .95), .02) for r in range(3) for i in range(4-r)]
@prop
def t_barrier(): [box((.3, .07, .24), (-.75+i*.3, 0, .72), mat(PALE, .6), .02) for i in range(0, 6, 2)]
@prop
def barrier_kit(): [box((.3, .07, .24), (-.75+i*.3, 0, .72), mat('cream', .6), .02) for i in range(1, 6, 2)]; [box((.08, .4, .66), (e*.68, 0, .33), W('walnut', 'z'), .02) for e in (-1, 1)]
@prop
def t_table(): cyl(.5, .06, (0, 0, .72), mat(PALE, .6), b=.02, n=36)
@prop
def table_kit(): tube([(0, 0, 0), (0, 0, .72)], .05, W('walnut', 'z')); cyl(.28, .05, (0, 0, 0), W('walnut'), n=24); [(cyl(.2, .05, (e*.78, 0, .42), W('oak'), n=24), [tube([(e*.78+a*.1, b*.1, .42), (e*.78+a*.15, b*.15, 0)], .025, W('walnut', 'z')) for a in (-1, 1) for b in (-1, 1)]) for e in (-1, 1)]; lathe([(0, 0), (0, 0), (.07, 0), (.09, .14), (.09, .14), (.075, .14), (.06, .03)], (.14, -.1, .78), mat('cream', .5), 20)
@prop
def scaffold(): [tube([(x, y, 0), (x, y, 2.4)], .035, st()) for x in (-.9, .9) for y in (-.3, .3)]; [box((1.95, .62, .06), (0, 0, z), W('pale'), .02) for z in (.9, 1.8)]; tube([(-.9, -.3, .1), (.9, -.3, .9)], .025, st()); tube([(.9, -.3, 1.0), (-.9, -.3, 1.8)], .025, st())
@prop
def oven(): box((.9, .7, 1.1), (0, 0, .58), mat('steel', .35, .4), .06); box((.66, .04, .46), (0, -.36, .5), mat(0xe8a24a, .4, 0, .8), .03); [cyl(.05, .05, (-.27+i*.18, -.35, .96), dk(), (90, 0, 0), n=14) for i in range(4)]; box((.7, .04, .05), (0, -.39, .82), st(), .02)
# ---- in the project room --------------------------------------------------------------------------------------------
@prop
def t_sticky(): box((.62, .05, .5), (0, 0, .27), mat(PALE, .85), .015)       # one card of work, upright
@prop
def sticky_kit(): [box((.4-.12*i, .012, .035), (-.04-.06*i, -.03, .37-.1*i), dk(), 0) for i in range(3)]
@prop
def wallboard():        # a board with three columns, 4.8 wide; cards stand in front of it
    box((4.9, .1, 2.3), (0, 0, 1.55), W('oak'), .05); box((4.66, .06, 2.06), (0, -.05, 1.55), mat('cream', .9), .02); [box((.04, .02, 2.0), (x, -.09, 1.55), W('walnut', 'z'), 0) for x in (-.78, .78)]; box((4.6, .02, .04), (0, -.09, 2.22), W('walnut'), 0); [box((.12, .5, .5), (e*2.0, 0, .25), W('walnut', 'z'), .03) for e in (-1, 1)]; [box((4.66, .16, .05), (0, -.14, z), W('pale'), .01) for z in (.55, 1.15, 1.72)]
@prop
def t_calendar(): box((1.0, .1, .26), (0, 0, 1.02), mat(PALE, .7), .03)
@prop
def calendar_kit(): box((1.0, .08, .9), (0, .01, .47), mat('cream', .85), .02); [box((.1, .02, .09), (-.36+(i % 5)*.18, -.04, .74-.16*(i//5)), mat('oat' if i % 4 else 'mustard', .8), .005) for i in range(20)]
@prop
def t_stone(): ball(.45, (0, 0, .06), mat(PALE, .85), (1, .75, .35), 24)     # a stepping stone, a milestone
@prop
def t_diamond(): box((.42, .16, .42), (0, 0, .5), mat(PALE, .5), .03, (0, 45, 0))
@prop
def diamond_kit(): tube([(0, 0, 0), (0, 0, .25)], .03, W('walnut', 'z')); cyl(.18, .04, (0, 0, 0), W('walnut'), n=20)
@prop
def plansheet(): box((1.5, 1.0, .03), (0, 0, .03), mat(0x7fa9b8, .9), .01); box((.9, .02, .01), (0, .22, .05), mat('cream', .8), 0); box((.9, .02, .01), (0, -.2, .05), mat('cream', .8), 0); [box((.02, .42, .01), (e*.45, .01, .05), mat('cream', .8), 0) for e in (-1, 1)]; box((.3, .02, .01), (.2, .05, .05), mat('cream', .8), 0)

if __name__ == '__main__':
    out = {}; import kit
    if 'look' in sys.argv:
        names = [n for n in PROPS if not n.endswith('_kit')]; n = 6
        for i, k in enumerate(names):
            kit.GROUP = k; kit.GROUPS[k] = []; PROPS[k]()
            if k[:2] == 't_' and k[2:]+'_kit' in PROPS: PROPS[k[2:]+'_kit']()
            for o in kit.GROUPS[k]: o.location = Vector(o.location)+Vector(((i % n)*5.0-12.5, -(i//n)*5.0, 0))
        box((60, 50, .1), (0, -6, -.06), mat('oat')); world(0xf3dfc0, .8); light('SUN', (-9, -9, 12), (0, 0, 0), 3, (1, .9, .75), .1); cam((0, -40, 26), (0, -9.5, .3), 40); render(os.environ.get('OUT', '/tmp')+'/look-site.png', 1400, 1000, 12); sys.exit()
    for k, f in PROPS.items(): kit.GROUP = k; kit.GROUPS[k] = []; f(); out[k] = dyn_export(k, (0, 0, 0)); out[k].pop('e', None); out[k].pop('pivot', None); out[k].pop('tris', None)
    dst = os.path.join(HERE, '..', '..', 'project-management', 'visuals', 'sets', 'site.js'); os.makedirs(os.path.dirname(dst), exist_ok=True); open(dst, 'w').write('Object.assign(window.KT_PROPS = window.KT_PROPS || {}, '+json.dumps(out, separators=(',', ':'))+');\n'); print(len(out), 'parts', os.path.getsize(dst)/1e6, 'MB')
