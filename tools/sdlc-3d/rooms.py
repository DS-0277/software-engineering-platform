"""The rooms of the SDLC course's 3D labs.

  python tools/kotlin-3d/sets.py <phases|testhall> look            a quick picture
  python tools/kotlin-3d/sets.py <phases|testhall> bake <samples>  writes sdlc/visuals/sets/<set>.js

phases: a long wooden workshop with six open doors, one for each phase of the life cycle.   testhall: the room where finished things are tried out.
The middle (x -5.5..5.5, y -3.5..1.6) stays empty.
"""
SIX = [('ANALYSIS', 'lake'), ('DESIGN', 'plum'), ('IMPLEMENTATION', 'persimmon'), ('TESTING', 'mustard'), ('DEPLOYMENT', 'teal'), ('MAINTENANCE', 'moss')]
def phases():
    with group('floor'): floor('planks')
    with group('shell'):
        slab(); back_wall(0xd8b181); window_wall(0xcf9f6f)
        for i, (name, c) in enumerate(SIX):       # six bays, each with an arch, a coloured door frame and a glimpse of the room behind
            x = -5.55+i*2.3; box((1.7, .06, 2.9), (x, 3.98, 1.5), mat(c, .85, 0, .04), .03); cyl(.85, .06, (x, 4.01, 2.95), mat(c, .85, 0, .04), (90, 0, 0), b=0)
            for k in (-1, 1): box((.2, .34, 2.95), (x+k*.93, 3.9, 1.48), W('oak', 'z'), .04)
            tube([(x+.93*math.cos(a*math.pi/12), 3.9, 2.95+.93*math.sin(a*math.pi/12)) for a in range(13)], .12, W('oak')); box((1.95, .4, .1), (x, 3.8, .06), W('walnut'), .02)
        box((14.1, .1, .3), (0, 3.95, 5.35), W('walnut'), .03)
    with group('props'):
        for i, (name, c) in enumerate(SIX):
            x = -5.55+i*2.3; box((1.9, .12, .44), (x, 3.72, 4.42), W('walnut'), .04); text(name, .175 if len(name) > 12 else .2, (x, 3.64, 4.42), mat('cream', .7), ext=.01); [tube([(x+k*.7, 3.74, 4.62), (x+k*.7, 3.8, 5.25)], .018, mat('brass', .4, .6)) for k in (-1, 1)]
        x = -5.55; box((.9, .3, .9), (x, 3.8, .5), W('pale'), .03); books(x-.42, 3.8, .95, 7); frame(x, 2.3, .8, .7, 'cream', lambda a, b, c: [box((.5, .02, .05), (a, b, c+.14-.14*i), mat('dark'), .005) for i in range(3)], 3.84)
        x += 2.3; box((1.1, .1, .8), (x, 3.75, 1.35), mat(0x8fb4c0, .8), .02, (-24, 0, 0)); [box((.07, .07, 1.3), (x+k*.45, 3.85, .6), W('oak', 'z'), .02) for k in (-1, 1)]; [box((.6-.15*i, .02, .03), (x, 3.68-.02*i, 1.25+.13*i), mat('cream'), 0, (-24, 0, 0)) for i in range(3)]; frame(x, 2.55, .7, .6, 'rose', None, 3.84)
        x += 2.3; box((1.3, .4, .12), (x, 3.75, .95), W('oak'), .03); [box((.1, .1, .9), (x+k*.5, 3.75, .45), W('walnut', 'z'), .02) for k in (-1, 1)]; box((.5, .3, .3), (x-.2, 3.72, 1.15), mat('steel', .4, .5), .05); [tube([(x-.35+i*.3, 3.9, 1.9), (x-.35+i*.3, 3.9, 2.6)], .04, mat(COL[i], .5)) for i in range(3)]
        x += 2.3; [(cyl(.3, .08, (x+k*.38, 3.85, 1.9+.7*(k > 0)), mat('cream', .7), (90, 0, 0)), box((.03, .03, .24), (x+k*.38, 3.74, 1.98+.7*(k > 0)), mat('persimmon'), 0, (0, 30*k, 0))) for k in (-1, 1)]; crate(x, 3.7, 0, .9)
        x += 2.3; crate(x-.2, 3.7, 0, .9); crate(x+.25, 3.7, .56, .7, 'oak'); crate(x-.25, 3.72, .56, .5, 'pale', 12); lathe([(.04, 0), (.3, .15), (.3, .15), (.26, .2), (.05, .1)], (x, 3.75, 2.4), mat('mustard', .5))
        x += 2.3; plant(x-.3, 3.6, 0, 1.0, 'clay', 12, 3); plant(x+.4, 3.65, 0, .75, 'mustard', 11, 6); lathe([(0, 0), (0, 0), (.2, 0), (.24, .36), (.24, .36), (.2, .36), (.19, .05)], (x+.1, 3.5, 0), mat('teal', .5))
        plant(-6.4, -4.2, 0, 1.15, 'persimmon', 14, 8); plant(6.45, -4.2, 0, 1.2, 'lake', 14, 5)
    lamp(-2.2, -.4, 4.5, 'mustard'); lamp(2.2, -.4, 4.5, 'persimmon')

def testhall():
    with group('floor'): floor('check')
    with group('shell'):
        slab(); back_wall(0xc9a878); panelling('oak', 1.5, .5); window_wall(0xc9a878)
        box((8.4, .1, 2.9), (.5, 3.95, 3.3), mat(0x6f8d86, .9), .03)
        for k in (-1, 1): box((.16, .2, 3.1), (.5+k*4.2, 3.9, 3.3), W('walnut', 'z'), .03); box((8.55, .2, .16), (.5, 3.9, 3.3+k*1.5), W('walnut'), .03)
    with group('props'):
        text('TEST HALL', .4, (.5, 3.86, 4.42), mat('cream', .8), ext=.012)
        for i in range(5):      # gauges
            x = -2.7+i*1.6; cyl(.56, .1, (x, 3.88, 3.25), W('oak'), (90, 0, 0)); cyl(.48, .06, (x, 3.8, 3.25), mat('cream', .7), (90, 0, 0), b=.01)
            for a in range(7): t = math.pi*(1.15-a*.216); box((.035, .02, .09), (x+.38*math.cos(t), 3.73, 3.25+.38*math.sin(t)), mat('dark' if a < 5 else 'persimmon'), 0, (0, 90-math.degrees(t), 0))
            t = math.pi*(.95-.17*i); tube([(x, 3.72, 3.25), (x+.3*math.cos(t), 3.72, 3.25+.3*math.sin(t))], .022, mat('persimmon')); ball(.05, (x, 3.72, 3.25), mat('dark'), n=12); box((.7, .02, .13), (x, 3.86, 2.42), mat(COL[i], .8), .01)
        for i in range(3):      # test benches at the wall
            x = -4.6+i*4.9; box((2.1, .8, .12), (x, 3.2, 1.0), W('oak'), .03); [box((.12, .6, .95), (x+k*.85, 3.2, .48), W('walnut', 'z'), .03) for k in (-1, 1)]
        box((.8, .5, .5), (-4.7, 3.2, 1.31), mat('steel', .4, .5), .06); cyl(.16, .05, (-4.7, 2.93, 1.34), mat('mustard'), (90, 0, 0)); [jar(-.1+i*.4, 3.2, 1.06, COL[i+3], .36, .14) for i in range(3)]; crate(5.2, 3.2, 1.06, .7); ball(.18, (4.5, 3.2, 1.24), mat('rose', .5))
        shelf(5.9, 3.0, 1.5); books(5.25, 3.72, 3.05, 7); shelf(5.9, 4.0, 1.5); [jar(5.4+i*.45, 3.72, 4.05, COL[i], .4, .15) for i in range(3)]
        plant(-6.35, -4.2, 0, 1.1, 'mustard', 13, 5); plant(6.4, -4.2, 0, 1.2, 'rose', 14, 8); plant(-6.3, 3.1, 0, 1.3, 'teal', 14, 4)
    lamp(-2.4, .8, c='rose'); lamp(2.4, .8, c='mustard')
