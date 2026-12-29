"""The room of the Building AI Agents course's 3D labs.

  python tools/kotlin-3d/sets.py bikeshop look            a quick picture
  python tools/kotlin-3d/sets.py bikeshop bake <samples>  writes building-ai-agents/visuals/sets/bikeshop.js

bikeshop: the bicycle workshop Spoke & Bell: wheels and frames on the wall, a tool board, a workbench, shelves with parts, and the calendar by the desk.
The middle (x -5.5..5.5, y -3.5..1.6) stays empty.
"""
def torus(R, r, loc, m, rot=None):   # a ring; it faces the camera, or lies flat with rot=0
    n = 12; k = 1.045; tube([(loc[0]+math.cos(i*2*math.pi/n)*R*k, loc[1]+(math.sin(i*2*math.pi/n)*R*k if rot == 0 else 0), loc[2]+(0 if rot == 0 else math.sin(i*2*math.pi/n)*R*k)) for i in range(n)], r, m, cyc=True)
def _wheel(x, y, z, r=.62, c='dark', hub='steel', n=12):
    torus(r, .055, (x, y, z), mat(c, .8)); torus(r-.07, .022, (x, y, z), mat('steel', .35, .7)); cyl(.06, .1, (x, y, z), mat(hub, .4, .6), (90, 0, 0), b=.01)
    [box((r-.1, .013, .013), (x+math.cos(a)*r/2, y, z+math.sin(a)*r/2), mat('steel', .35, .7), 0, (0, -math.degrees(a), 0)) for a in [i*2*math.pi/n for i in range(n)]]
def _bike(x, y, z, c, s=1.0):
    P = lambda a, b: (x+a*s, y, z+b*s); m = mat(c, .45); _wheel(x-.72*s, y, z+.42*s, .42*s, n=10); _wheel(x+.72*s, y, z+.42*s, .42*s, n=10); R = .035*s
    bb, sd, hd, rr, fr = P(-.12, .36), P(-.3, .95), P(.5, .98), P(-.72, .42), P(.72, .42)
    [tube([a, b], R, m) for a, b in ((bb, sd), (sd, hd), (bb, hd), (rr, bb), (rr, sd), (hd, fr))]; box((.3*s, .13*s, .06*s), (x-.34*s, y, z+1.05*s), W('walnut'), .02); tube([P(-.3, .95), P(-.33, 1.03)], .025*s, mat('steel', .4, .6)); tube([P(.5, .98), P(.46, 1.14), P(.62, 1.2)], .026*s, mat('steel', .4, .6)); cyl(.1*s, .04, bb, mat('steel', .4, .6), (90, 0, 0), b=.01)
def bikeshop():
    with group('floor'): floor('planks')
    with group('shell'):
        slab(); back_wall(0xc9ab82); panelling('oak', 1.5, .42); window_wall(0xc9ab82); box((14.1, .1, .22), (0, 3.95, 5.4), W('walnut'), .03)
    with group('props'):
        # the sign, two bikes and three wheels on the wall
        box((3.7, .1, .62), (-3.2, 3.9, 4.72), W('walnut'), .05); text('SPOKE & BELL', .36, (-3.2, 3.83, 4.6), mat('cream', .7), ext=.015)
        _bike(-4.3, 3.62, 2.85, 'teal', 1.0); _bike(-1.95, 3.62, 2.85, 'persimmon', 1.0); [box((.12, .4, .1), (x, 3.8, 3.72), W('oak'), .02) for x in (-4.3, -1.95)]
        [_wheel(4.0+i*.95, 3.7, 4.55, .44, c) for i, c in enumerate(('dark', 'walnut', 'dark'))]
        # the tool board
        box((3.0, .08, 1.7), (1.35, 3.93, 3.7), W('pale'), .03)
        for i in range(5):
            x = .15+i*.34; box((.07, .03, .75-.07*i), (x, 3.86, 3.85+.03*i), mat('steel', .35, .7), .02); torus(.07, .028, (x, 3.86, 4.25), mat('steel', .35, .7))
        [cyl(.045, .3, (2.0+i*.24, 3.84, 4.1), mat(COL[i], .5), b=.02) for i in range(4)]; [box((.05, .03, .4), (2.0+i*.24, 3.85, 3.74), mat('steel', .35, .7), .01) for i in range(4)]; torus(.2, .03, (.42, 3.85, 3.2), mat('brass', .4, .6)); torus(.15, .03, (.95, 3.85, 3.2), mat('steel', .4, .6)); box((.9, .04, .16), (2.2, 3.85, 3.2), mat('steel', .35, .7), .02)
        # the bench with a vice, tins and a bell
        box((6.2, 1.0, .18), (.9, 3.3, 1.16), W('oak'), .04); [box((.2, .8, 1.06), (.9+k*2.7, 3.3, .53), W('walnut', 'z'), .03) for k in (-1, 1)]; box((5.3, .7, .08), (.9, 3.35, .38), W('pale'), .02)
        box((.5, .3, .3), (-1.7, 2.95, 1.4), mat('teal', .5), .04); box((.16, .34, .34), (-1.4, 2.95, 1.44), mat('steel', .4, .6), .02); [jar(-.5+i*.42, 3.35, 1.26, COL[i], .34, .15) for i in range(4)]; lathe([(0, .16), (.08, .15), (.15, .08), (.17, 0), (0, 0)], (1.75, 3.15, 1.27), mat('brass', .3, .7)); ball(.03, (1.75, 3.15, 1.45), mat('brass', .3, .7))
        _wheel(2.75, 3.2, 1.75, .46, 'dark'); [crate(-.9+k*1.35, 3.35, .43, .7, 'oak' if k % 2 else 'pale') for k in range(4)]
        # shelves with parts
        for z in (1.0, 1.9, 2.8): shelf(5.75, z, 1.75)
        [box((.42, .42, .3), (5.18+i*.56, 3.72, z+.2), mat(c, .7), .03) for z, r in ((1.0, ('persimmon', 'mustard', 'teal')), (1.9, ('lake', 'rose', 'moss')), (2.8, ('plum', 'persimmon', 'mustard'))) for i, c in enumerate(r)]; [box((.24, .02, .12), (5.18+i*.56, 3.5, z+.2), mat('cream', .8), .005) for z in (1.0, 1.9, 2.8) for i in range(3)]
        # tyres, boxes, plants
        [torus(.46, .075, (-5.6, 3.3, .1+k*.15), mat('dark', .9), 0) for k in range(5)]; crate(5.9, 3.2, 0, 1.0); plant(-6.35, -4.2, 0, 1.1, 'lake', 13, 6); plant(6.4, -4.2, 0, 1.15, 'mustard', 13, 4)
    lamp(-.4, .4, c='teal'); lamp(3.6, .4, c='persimmon')
