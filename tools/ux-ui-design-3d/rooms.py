"""The rooms of the UX/UI Design course's 3D labs.

  python tools/kotlin-3d/sets.py ferryhall look            a quick picture
  python tools/kotlin-3d/sets.py ferryhall bake <samples>  writes ux-ui-design/visuals/sets/ferryhall.js

ferryhall: the ticket hall of Lantern Ferries: two windows, a board, a clock, benches and a view of the sea.
designstudio: the room above the harbour café: a wall of sticky notes, a long table, shelves, a drawing board.
The middle (x -5.5..5.5, y -3.5..1.6) stays empty.
"""
SEA = 0x6fa6ad; SKYC = 0xf0d9b0
def _wave(x0, x1, y, z, c): tube([(x0+(x1-x0)*i/10, y, z+.035*math.sin(i*1.9)) for i in range(11)], .014, mat(c, .6))
def _seaview(x, z, w, h):   # a window with sea, an island and a small ferry behind it
    box((w+.3, .16, h+.3), (x, 3.98, z), W('oak'), .04); box((w, .03, h*.55), (x, 3.89, z+h*.225), mat(SKYC, .8, 0, .5), .005); box((w, .03, h*.45), (x, 3.885, z-h*.275), mat(SEA, .5, 0, .25), .005)
    lathe([(.7, 0), (.5, .22), (.2, .36), (0, .4)], (x+w*.24, 3.96, z-h*.05), mat('moss', .9)); [_wave(x-w*.45, x+w*.45, 3.86, z-h*(.14+.1*i), 0xa9cfd0) for i in range(3)]
    box((.62, .05, .12), (x-w*.2, 3.85, z-h*.05), mat('teal', .5), .03); box((.4, .05, .11), (x-w*.2, 3.85, z+h*.01), mat('cream', .7), .02); box((.08, .05, .1), (x-w*.17, 3.85, z+h*.07), mat('persimmon', .6), .01)
    box((.07, .1, h), (x, 3.84, z), W('oak', 'z'), .02)
def ferryhall():
    with group('floor'): floor('planks')
    with group('shell'):
        slab(); back_wall(0xbfc4a6); panelling('pale', 1.3, .4); window_wall(0xbfc4a6); box((14.1, .1, .22), (0, 3.95, 5.4), W('walnut'), .03)
    with group('props'):
        box((4.6, .1, .62), (-3.7, 3.9, 4.82), mat('teal', .5), .05); text('LANTERN FERRIES', .34, (-3.7, 3.83, 4.7), mat('cream', .7), ext=.015)
        # two ticket windows with a counter
        for k, x in enumerate((-5.2, -2.7)):
            box((1.9, .14, 1.6), (x, 3.92, 2.75), W('walnut'), .04); box((1.6, .06, 1.3), (x, 3.85, 2.75), mat(0xf5dcae, .7, 0, .35), .02); box((.5, .05, .34), (x, 3.8, 3.78), mat(('persimmon', 'mustard')[k], .5), .03); text(str(k+1), .26, (x, 3.76, 3.69), mat('cream', .7), ext=.012)
            lathe([(0, 0), (.26, .0), (.24, .3), (.1, .42), (.14, .5), (.16, .66), (.1, .8), (0, .83)], (x, 3.9, 2.12), mat(('teal', 'rose')[k], .8)); 
        box((5.2, .7, .12), (-3.95, 3.5, 1.86), W('oak'), .04); box((5.0, .45, 1.78), (-3.95, 3.65, .9), W('pale'), .04); [box((.06, .03, 1.5), (-6.2+i*.5, 3.4, .9), W('oak', 'z'), .01) for i in range(10)]
        # the board and the clock, the view of the sea
        box((2.9, .1, 1.5), (.75, 3.9, 3.25), mat('dark', .6), .05); [box((2.6, .03, .22), (.75, 3.83, 3.72-i*.32), mat(0x3e4f49, .7), .01) for i in range(4)]
        [[box((w, .02, .08), (xx, 3.81, 3.72-i*.32), mat(c, .5, 0, .6), .01) for w, xx, c in ((.34, -.3, 'mustard'), (.8, .5, 'cream'), (.3, 1.55, 'persimmon' if i == 1 else 'cream'))] for i in range(4)]
        cyl(.42, .1, (.75, 3.95, 4.75), W('walnut'), (90, 0, 0)); cyl(.36, .02, (.75, 3.84, 4.75), mat('cream', .7), (90, 0, 0), b=.005); box((.04, .02, .26), (.75, 3.81, 4.86), mat('dark'), .005); box((.2, .02, .04), (.84, 3.81, 4.75), mat('persimmon'), .005)
        _seaview(4.7, 3.2, 3.2, 2.3)
        # benches, a rack with leaflets, a lifebelt, plants, a bicycle rail
        for x in (3.6, 5.8): box((1.9, .55, .1), (x, 3.3, .55), W('oak'), .04); [box((.12, .5, .5), (x+e*.75, 3.3, .27), W('walnut', 'z'), .02) for e in (-1, 1)]
        torus12 = [(2.57+.22*math.cos(a*math.pi/6), 3.8, 2.75+.22*math.sin(a*math.pi/6)) for a in range(12)]; tube(torus12, .07, mat('persimmon', .6), cyc=True)
        box((.9, .3, 1.5), (-6.5, 1.0, .75), W('pale'), .03); [box((.24, .03, .34), (-6.78+.28*(i % 3), .82, .55+.42*(i//3)), mat(COL[i % 7], .8), .01) for i in range(9)]
        crate(6.2, 1.2, 0, .9); crate(6.3, 1.2, .56, .7, 'oak', 14); plant(-6.4, -4.2, 0, 1.15, 'teal', 13, 3); plant(6.4, -4.2, 0, 1.1, 'clay', 13, 7)
    lamp(-3.4, .4, c='mustard'); lamp(1.6, .4, c='teal')
def designstudio():
    with group('floor'): floor('planks')
    with group('shell'):
        slab(); back_wall(0xd3b795); panelling('oak', .5, .5); window_wall(0xd3b795, True); box((14.1, .1, .22), (0, 3.95, 5.4), W('walnut'), .03)
    with group('props'):
        # the wall of notes
        box((5.4, .08, 2.6), (-3.3, 3.93, 3.3), mat(0xe9d3a8, .95), .03); [box((5.6, .1, .1), (-3.3, 3.9, z), W('walnut'), .02) for z in (1.98, 4.62)]
        for i in range(30):
            c, r = i % 10, i//10
            if R.random() < .16: continue
            box((.36, .02, .32), (-5.65+c*.52+(.18 if c > 3 else 0)+(.18 if c > 6 else 0), 3.87, 4.25-r*.62+.05*R.random()), mat([0xf0d98a, 'mustard', 'persimmon', 'teal', 'lake', 'rose', 'moss'][(c//4*2+r) % 7], .85), .004, (0, 6*R.random()-3, 0))
        # paper wireframes on a line
        tube([(-.2+i*.35, 3.8, 4.55-.1*math.sin(math.pi*i/8)) for i in range(9)], .012, mat('dark'))
        for i in range(4):
            x = .15+i*.65; box((.46, .02, .84), (x, 3.78, 3.98), mat(0xf0e4cb, .9), .005); [box((w, .006, h), (x+dx, 3.765, 3.98+z), mat(c, .7), .002) for w, h, dx, z, c in ((.3, .05, -.04, .3, 'dark'), (.36, .16, 0, .12, ('teal', 'mustard', 'lake', 'rose')[i]), (.36, .02, 0, -.06, 'dark'), (.26, .02, -.05, -.13, 'dark'), (.36, .09, 0, -.29, 'persimmon'))]
        _seaview(5.1, 3.35, 2.7, 2.1)
        # a long side table with a screen, a lamp, mugs and pens
        box((6.4, 1.0, .12), (1.1, 3.35, 1.05), W('oak'), .04); [box((.14, .8, 1.0), (1.1+e*2.9, 3.35, .5), W('walnut', 'z'), .03) for e in (-1, 1)]
        box((1.5, .08, .95), (.6, 3.45, 1.9), mat('dark', .4), .05); box((1.36, .03, .82), (.6, 3.4, 1.9), mat(0xf5e6c4, .6, 0, .5), .01); box((.2, .2, .4), (.6, 3.5, 1.28), mat('steel', .4, .5), .02); [box((w, .01, h), (.6+dx, 3.38, 1.9+z), mat(c, .7, 0, .3), .003) for w, h, dx, z, c in ((1.2, .1, 0, .3, 'teal'), (.5, .4, -.33, -.1, 'mustard'), (.55, .08, .3, .05, 'dark'), (.55, .08, .3, -.1, 'dark'), (.4, .12, .22, -.27, 'persimmon'))]
        [cyl(.14, .24, (2.3+i*.5, 3.3, 1.11), mat(c, .5), b=.03) for i, c in enumerate(('lake', 'mustard'))]; [tube([(2.3+dx, 3.3, 1.2), (2.3+dx*2.2, 3.28, 1.68)], .02, mat(c, .6)) for dx, c in ((-.05, 'persimmon'), (.02, 'teal'), (.06, 'plum'))]; books(3.2, 3.35, 1.11, 5)
        shelf(6.0, 1.0, 1.5); books(5.5, 3.72, 1.05, 6)
        # rolls of paper, a stool, plants
        lathe([(0, 0), (.28, 0), (.32, .6), (.28, .6), (.25, .05)], (-6.3, 1.6, 0), mat('clay', .8)); [tube([(-6.3+.1*math.cos(i*2), 1.6+.1*math.sin(i*2), .1), (-6.3+.2*math.cos(i*2), 1.6+.2*math.sin(i*2), 1.2+.1*i)], .05, mat(('cream', 'oat', 'mustard', 'pale')[i], .9)) for i in range(4)]
        cyl(.4, .1, (6.3, 1.3, .72), mat('persimmon', .7)); [tube([(6.3+.3*math.cos(a), 1.3+.3*math.sin(a), 0), (6.3+.15*math.cos(a), 1.3+.15*math.sin(a), .72)], .035, W('oak', 'z')) for a in (.5, 2.6, 4.7)]
        plant(-6.4, -4.2, 0, 1.15, 'mustard', 14, 5); plant(6.4, -4.2, 0, 1.15, 'teal', 13, 2)
    lamp(-2.4, .4, c='teal'); lamp(2.4, .4, c='mustard')
