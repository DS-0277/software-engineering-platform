"""The room of the Agentic Coding course's 3D labs.

  python tools/kotlin-3d/sets.py joinery look            a quick picture
  python tools/kotlin-3d/sets.py joinery bake <samples>  writes agentic-coding/visuals/sets/joinery.js

joinery: a carpenter's workshop with a long bench, planes, clamps, timber and a plan on the wall. The agent works here, you hold the plan and the measuring tools.
The middle (x -5.5..5.5, y -3.5..1.6) stays empty.
"""
def joinery():
    with group('floor'): floor('planks')
    with group('shell'):
        slab(); back_wall(0xb9c0a0); panelling('oak', 1.5, .42); window_wall(0xb9c0a0); box((14.1, .1, .22), (0, 3.95, 5.4), W('walnut'), .03)
    with group('props'):
        # the plan on the wall
        box((3.9, .1, 2.3), (-2.9, 3.93, 3.4), W('walnut'), .04); box((3.6, .04, 2.0), (-2.9, 3.86, 3.4), mat(0x3f6f86, .85), .01)
        cr = mat('cream', .7); [box((2.0, .012, .035), (-3.1, 3.83, 2.85+k*1.05), cr, 0) for k in (0, 1)]; [box((.035, .012, 1.08), (-4.1+k*2.0, 3.83, 3.375), cr, 0) for k in (0, 1)]; box((2.0, .012, .03), (-3.1, 3.83, 3.4), cr, 0); box((.03, .012, .55), (-3.1, 3.83, 3.12), cr, 0)
        [box((.03, .012, .16), (-4.1+k*.4, 3.83, 2.68), cr, 0) for k in range(6)]; [box((.42-.08*k, .012, .04), (-1.55, 3.83, 3.95-.17*k), cr, 0) for k in range(4)]; box((.5, .012, .3), (-1.55, 3.83, 2.75), mat('mustard', .7), 0); text('THE PLAN', .24, (-2.9, 3.86, 4.72), mat('walnut', .6), ext=.012)
        # tools on the wall: saws, clamps, chisels
        box((3.4, .08, 1.7), (2.6, 3.93, 3.6), W('pale'), .03)
        for i in range(2):
            z = 4.05-i*.62; box((1.0, .03, .22), (1.75, 3.84, z), mat('steel', .35, .7), .01, (0, 7, 0)); box((.32, .07, .3), (1.08, 3.83, z+.06), W('oak'), .06)
        for i in range(5):
            x = 2.75+i*.3; cyl(.045, .3, (x, 3.82, 3.75), mat(COL[i], .5), b=.02); box((.07, .02, .42), (x, 3.83, 3.54), mat('steel', .35, .7), .005)
        [tube([(2.7+k*.75, 3.82, 3.0), (3.25+k*.75, 3.82, 3.0)], .025, mat('steel', .4, .7)) for k in (0, 1)]; [box((.07, .1, .24), (2.75+k*.75+j*.4, 3.8, 2.95), mat('persimmon', .5), .02) for k in (0, 1) for j in (0, 1)]
        shelf(5.75, 2.75, 1.7); [jar(5.15+i*.4, 3.72, 2.8, COL[i+1], .42, .15) for i in range(4)]; shelf(5.75, 3.85, 1.7); books(5.05, 3.72, 3.9, 6); jar(6.3, 3.72, 3.9, 'rose', .36, .15)
        # the bench
        box((6.6, 1.0, .18), (.6, 3.3, 1.16), W('oak'), .04); [box((.2, .8, 1.06), (.6+k*2.9, 3.3, .53), W('walnut', 'z'), .03) for k in (-1, 1)]; box((5.7, .7, .08), (.6, 3.35, .38), W('pale'), .02)
        box((.5, .2, .34), (-2.35, 2.72, 1.12), W('walnut'), .03); cyl(.035, .5, (-2.35, 2.62, 1.1), mat('steel', .4, .6), (90, 0, 0), b=0)
        box((.62, .2, .16), (-1.0, 3.2, 1.33), W('walnut'), .04); lathe([(0, 0), (.05, 0), (.06, .1), (.09, .18), (.05, .26), (0, .27)], (-1.2, 3.2, 1.4), mat('mustard', .5)); box((.1, .1, .24), (-.86, 3.2, 1.5), W('oak'), .04, (0, -14, 0))
        [box((1.5, .16, .07), (.7, 3.25+j*.2, 1.29+j*.02), W(c), .01, (0, 0, 3*j)) for j, c in enumerate(('pale', 'walnut'))]; crate(2.4, 3.3, 1.25, .8); cyl(.13, .26, (3.35, 3.2, 1.25), mat('teal', .5)); [tube([(3.35+math.cos(i)*.05, 3.2+math.sin(i)*.05, 1.35), (3.35+math.cos(i)*.12, 3.2+math.sin(i)*.1, 1.82)], .017, mat(COL[i], .6)) for i in range(4)]
        [crate(-1.6+k*1.6, 3.35, .43, .7, 'oak' if k % 2 else 'pale') for k in range(4)]
        # timber in the corner, shavings, plants
        [box((.24, .1, 2.6+.3*(i % 3)), (-6.0+i*.3, 3.72-.05*i, 1.35+.15*(i % 3)), W(('oak', 'pale', 'walnut')[i % 3], 'z'), .015, (-6, (i-2)*1.2, 0)) for i in range(5)]
        [tube([(.4+i*.62+.1*math.cos(a*.9), 2.35+.12*(i % 3)+.03*a, .05+.08*abs(math.sin(a*.9))) for a in range(8)], .018, W('pale')) for i in range(5)]
        crate(5.9, 3.3, 0, 1.1); crate(5.8, 3.35, .69, .75, 'oak', 9); plant(-6.35, -4.2, 0, 1.1, 'lake', 13, 6); plant(6.4, -4.2, 0, 1.15, 'mustard', 13, 4)
    lamp(-2.4, .4, c='persimmon'); lamp(2.4, .4, c='teal')
