"""The rooms of the Dart course's 3D labs: Dart Station, its freight yard and its engine shed.

Run them through the Kotlin course's room builder, which brings the modelling kit and the light baking:

  python tools/kotlin-3d/sets.py <station|yard|hall> look            a quick picture
  python tools/kotlin-3d/sets.py <station|yard|hall> bake <samples>  writes dart/visuals/sets/<set>.js

The middle of every room (x -5.5..5.5, y -3.5..1.6) stays empty: that is where the labs act.
"""
_picture = picture
def picture(kind, path, w=2240, h=1440):
    if kind not in ('platform', 'gravel', 'shed'): return _picture(kind, path, w, h)
    im = Image.new('RGB', (w, h), (150, 122, 92)); d = ImageDraw.Draw(im); r = random.Random(9)
    if kind == 'platform':
        a, b = 186, 124
        for row in range(-1, h//b+2):
            for i in range(-1, w//a+2):
                x = i*a+(row % 2)*93; y = row*b; t = r.choice([(203, 172, 132), (194, 161, 121), (212, 184, 146), (186, 150, 112)]); j = r.randint(-5, 5)
                d.rounded_rectangle((x+2, y+2, x+a-2, y+b-2), 7, fill=tuple(v+j for v in t))
                for g in range(26): px, py = x+r.randint(8, a-8), y+r.randint(8, b-8); d.ellipse((px, py, px+3, py+3), fill=tuple(v+j-14 for v in t))
        # the line nobody crosses, near the front edge
        d.rectangle((0, h-150, w, h-104), fill=(214, 156, 46))
        for i in range(0, w, 46): d.ellipse((i+8, h-142, i+38, h-112), fill=(228, 176, 74))
        d.rectangle((0, h-96, w, h), fill=(172, 132, 96))
        for i in range(0, w, 220): d.line((i, h-96, i, h), fill=(140, 104, 74), width=4)
    elif kind == 'gravel':
        d.rectangle((0, 0, w, h), fill=(172, 146, 108))
        for i in range(52000):
            x, y = r.randrange(w), r.randrange(h); q = r.randint(2, 6); g = r.randint(-26, 20); d.ellipse((x, y, x+q, y+q), fill=(176+g, 150+g, 112+g))
        for i in range(9000):
            x, y = r.randrange(w), r.randrange(0, 260) if i % 2 else r.randrange(h-190, h); g = r.randint(-14, 14); d.line((x, y, x+r.randint(-4, 4), y-r.randint(5, 14)), fill=(128+g, 146+g, 80), width=2)
    else:
        a = 132
        for i in range(-1, w//a+2):
            for k in range(-1, h//a+2):
                t = (178, 126, 82) if (i+k) % 2 else (190, 140, 94); j = r.randint(-6, 6); d.rounded_rectangle((i*a+1, k*a+1, i*a+a-1, k*a+a-1), 4, fill=tuple(v+j for v in t))
                for g in range(5): x = i*a+14+g*26; d.line((x, k*a+6, x+r.randint(-3, 3), k*a+a-6), fill=tuple(v+j-10 for v in t), width=2)
    im.save(path)

def track_bed(x0, x1, y, z=0):
    n = int((x1-x0)/.42)
    for i in range(n+1): box((.2, 1.25, .1), (x0+i*.42, y, z+.05), W('walnut', 'y'), .02)
    for e in (-.42, .42): box((x1-x0+.2, .07, .13), ((x0+x1)/2, y+e, z+.16), mat('steel', .4, .5), .02)
def wheel(x, y, z, r=.2): cyl(r, .08, (x, y, z), mat('dark', .5), (90, 0, 0), n=20); cyl(r*.35, .1, (x, y+.01, z), mat('brass', .4, .5), (90, 0, 0), b=.01, n=12)
def wagon(x, y, z, w, c, kind='box'):
    for dx in (-w*.32, w*.32): [wheel(x+dx+e*.22, y-.42, z+.2) for e in (-1, 1)]
    box((w, 1.05, .14), (x, y, z+.45), mat('dark', .6), .04)
    if kind == 'box': box((w*.96, 1.0, 1.15), (x, y, z+1.1), mat(c, .7), .07); box((w*1.0, 1.1, .12), (x, y, z+1.72), W('walnut'), .05); box((w*.3, .05, .9), (x, y-.52, z+1.08), W('oak', 'z'), .03); [box((.05, .04, 1.05), (x+e*w*.36, y-.52, z+1.1), W('walnut', 'z'), .01) for e in (-1, 1)]
    if kind == 'tank': cyl(.5, w*.92, (x-w*.46, y, z+1.02), mat(c, .45), (0, 90, 0), b=.14); cyl(.16, .2, (x, y, z+1.46), mat('brass', .4, .5)); [box((.07, 1.04, .9), (x+e*w*.27, y, z+.98), mat('dark', .6), .02) for e in (-1, 1)]
    if kind == 'logs': [cyl(.2, w*.9, (x-w*.45, y+dy, z+.72+dz), W('oak'), (0, 90, 0), b=.02, n=16) for dy, dz in ((-.3, 0), (.1, 0), (-.1, .36))]
def bench_seat(x, y, z=0, c='teal'):
    box((1.7, .5, .09), (x, y, z+.5), W('pale'), .03); box((1.7, .08, .45), (x, y+.24, z+.86), W('pale'), .03, (-10, 0, 0)); [box((.1, .46, .5), (x+e*.68, y, z+.25), mat(c, .6), .03) for e in (-1, 1)]
def suitcase(x, y, z, c, w=.62, h=.44, rot=0): box((w, .24, h), (x, y, z+h/2), mat(c, .7), .06, (0, 0, rot)); tube([(x-.1, y, z+h), (x, y, z+h+.1), (x+.1, y, z+h)], .022, W('walnut')); [box((.05, .26, h+.01), (x+e*w*.28, y, z+h/2), W('walnut', 'z'), .01, (0, 0, rot)) for e in (-1, 1)]
def arch(x, w, h, y=3.98, bg=0xf0c878, glow=.38, fr='walnut'):
    r = w/2; box((w, .08, h-r), (x, y, (h-r)/2), mat(bg, .6, 0, glow), .01); cyl(r, .08, (x, y+.06, h-r), mat(bg, .6, 0, glow), (90, 0, 0), b=0)
    tube([(x-r, y-.06, 0), (x-r, y-.06, h-r)], .06, W(fr, 'z')); tube([(x+r, y-.06, 0), (x+r, y-.06, h-r)], .06, W(fr, 'z'))
    tube([(x+r*math.cos(a*math.pi/12), y-.06, h-r+r*math.sin(a*math.pi/12)) for a in range(13)], .06, W(fr)); tube([(x, y-.05, 0), (x, y-.05, h)], .03, W(fr, 'z')); box((w, .06, .06), (x, y-.05, h-r), W(fr), .01)
def wall_clock(x, z, r=.6, y=3.95):
    cyl(r, .12, (x, y, z), W('walnut'), (90, 0, 0)); cyl(r*.85, .03, (x, y-.11, z), mat('cream', .7), (90, 0, 0), b=0)
    for i in range(12): a = i*math.pi/6; box((.03, .02, .1), (x+r*.7*math.sin(a), y-.15, z+r*.7*math.cos(a)), mat('dark'), .004, (0, math.degrees(a), 0))
    box((.05, .02, r*.5), (x+.08, y-.17, z+r*.2), mat('persimmon', .5), .005, (0, 25, 0)); box((.04, .02, r*.62), (x-.16, y-.17, z+.16), mat('dark'), .005, (0, -48, 0))

def station():
    with group('floor'): floor('platform')
    with group('shell'):
        slab(); back_wall(0xd3a679); panelling(0x2f6791, 1.2)
        for x, w in ((-5.2, 1.7), (-2.9, 1.7), (2.9, 1.7), (5.2, 1.7)): box((w+.3, .12, 3.3), (x, 3.98, 1.65), mat(0xc4926a, .9), .02); arch(x, w, 3.2, 3.9)
        box((3.5, .7, 3.3), (0, 3.75, 1.65), W('walnut'), .06)                      # ticket office
        box((2.7, .1, 1.35), (0, 3.38, 1.95), mat(0xf0c878, .6, 0, .45), .04); [box((.07, .12, 1.4), (x, 3.34, 1.95), W('oak', 'z'), .02) for x in (-1.35, -.45, .45, 1.35)]
        box((3.3, .6, .12), (0, 3.2, 1.15), W('pale'), .04); [box((.5, .06, .9), (-1.3+i*.87, 3.37, .58), W('oak', 'z'), .04) for i in range(4)]
        for x in (-6.2, -1.95, 1.95, 6.2):                                           # canopy on iron posts
            tube([(x, 2.55, 0), (x, 2.55, 3.7)], .075, mat('teal', .5)); lathe([(0, 0), (0, 0), (.2, 0), (.12, .16), (.1, .4)], (x, 2.55, 0), mat('teal', .5))
            for e in (-1, 1): tube([(x, 2.55, 3.1), (x+e*.28, 2.55, 3.42), (x+e*.7, 2.55, 3.66)], .04, mat('teal', .5))
        box((14.1, .14, .24), (0, 2.5, 3.78), mat('teal', .55), .04)
        for i in range(47): box((.26, 1.75, .05), (-6.9+i*.3, 3.2, 4.02), mat('persimmon' if i % 2 else 'cream', .8), .01, (9, 0, 0)); box((.26, .05, .3), (-6.9+i*.3, 2.32, 3.76), mat('persimmon' if i % 2 else 'cream', .8), .1)
    with group('props'):
        box((4.4, .12, .72), (0, 3.92, 4.86), mat('lake', .6), .06); text('DART STATION', .42, (0, 3.83, 4.84), mat('cream', .7), ext=.012); wall_clock(-3.9, 4.85, .52); wall_clock(3.9, 4.85, .52)
        text('TICKETS', .24, (0, 3.33, 2.98), mat('cream', .7), ext=.012)
        bench_seat(-4.05, 2.95); bench_seat(4.05, 2.95, 0, 'persimmon')
        suitcase(-5.35, 2.8, 0, 'mustard', .7, .5, 8); suitcase(-5.3, 2.8, .5, 'rose', .55, .34, -5); suitcase(5.4, 2.85, 0, 'plum', .72, .56, -10)
        for x, c, k in ((-6.55, 'clay', 2), (6.55, 'lake', 5)): plant(x, 3.3, 0, 1.25, c, 14, k)
        plant(-6.5, -3.0, 0, 1.1, 'teal', 14, 8); plant(6.5, -3.0, 0, 1.1, 'mustard', 14, 9)
        for i in range(5): box((.3, .16, .02), (-1.0+i*.42, 3.15, 1.22), mat(COL[i], .8), .004, (0, 0, R.uniform(-15, 15)))
        cyl(.13, .1, (1.1, 3.1, 1.2), mat('brass', .3, .5)); ball(.12, (1.1, 3.1, 1.31), mat('brass', .3, .5), (1, 1, .7))
        frame(-4.05, 1.95, .5, .8, 0x5b93c0, y=3.93); frame(4.05, 1.95, .5, .8, 0xd99a12, y=3.93)
        for x in (-4.05, 4.05): tube([(x, 2.75, 3.95), (x, 2.75, 3.5)], .02, mat('dark')); lathe([(.05, .22), (.14, .2), (.28, 0), (.3, 0), (.3, 0), (.28, .02)], (x, 2.75, 3.3), mat('teal', .5)); ball(.1, (x, 2.75, 3.32), mat(0xffdf9e, .5, 0, 6)); light('POINT', (x, 2.6, 3.15), (0, 0, 0), 34, (1, .78, .48), .16)

def yard():
    with group('floor'): floor('gravel')
    with group('shell'):
        slab(0x6d5138); track_bed(-6.9, 6.9, 3.0)
        fence(-6.9, 6.9, 4.02, 1.5, 'oak')
    with group('props'):
        wagon(-4.9, 3.0, .22, 2.7, 'teal'); wagon(-1.9, 3.0, .22, 2.7, 'mustard', 'tank'); wagon(1.1, 3.0, .22, 2.7, 'oak', 'logs'); wagon(4.1, 3.0, .22, 2.7, 'plum')
        for x in (-3.4, -.4, 2.6): box((.35, .1, .1), (x, 3.0, .68), mat('dark', .5), .02)
        for e in (-1, 1): box((.2, 1.1, .8), (6.7, 3.0, .55), W('walnut', 'y'), .04); cyl(.13, .2, (6.6, 3.0+e*.35, .75), mat('persimmon', .5), (0, -90, 0))
        for x, h, k, c in ((-6.6, 4.6, 3, 'leaf'), (-3.2, 4.9, 5, 0x7f9a3e), (.6, 4.4, 8, 'leaf'), (3.0, 5.0, 11, 0xc98a2e), (6.5, 4.7, 13, 0x7f9a3e)): tree(x, 4.55, h, c, 1.15, k)
        # water tower
        for dx in (-.4, .4):
            for dy in (-.3, .3): tube([(-6.45+dx, 1.6+dy, 0), (-6.45+dx*.8, 1.6+dy*.8, 1.9)], .05, W('walnut', 'z'))
        cyl(.62, .95, (-6.45, 1.6, 1.85), W('oak', 'z'), b=.03); lathe([(.7, 0), (.68, .05), (0, .5)], (-6.45, 1.6, 2.8), mat('persimmon', .7)); [cyl(.64, .06, (-6.45, 1.6, 2.0+k*.3), mat('dark', .5)) for k in range(3)]
        # crates and drums at the sides
        crate(6.3, 1.7, 0, 1.1, rot=8); crate(6.25, 1.7, .7, .8, 'oak', -10); [cyl(.27, .72, (x, y, 0), mat(c, .5)) for x, y, c in ((6.0, -3.9, 'lake'), (6.55, -3.7, 'persimmon'), (6.35, -4.3, 'mustard'))]
        [cyl(.285, .05, (x, y, z), mat('dark', .6)) for x, y in ((6.0, -3.9), (6.55, -3.7), (6.35, -4.3)) for z in (.2, .48)]
        crate(-6.35, -4.1, 0, 1.0, 'oak', 12); plant(-5.5, -4.35, 0, .9, 'clay', 12, 4)
        box((1.9, .1, .44), (0, 3.95, 1.85), mat('lake', .6), .05); text('FREIGHT YARD', .2, (0, 3.88, 1.85), mat('cream', .7), ext=.01); [box((.08, .08, 1.7), (e*.8, 4.0, .85), W('walnut', 'z'), .02) for e in (-1, 1)]
        for x in (-5.9, 5.55):
            tube([(x, 2.05, 0), (x, 2.05, 2.7)], .05, mat('dark', .5)); tube([(x, 2.05, 2.7), (x, 1.9, 2.95), (x, 1.7, 2.9)], .035, mat('dark', .5)); lathe([(.05, .2), (.13, .18), (.25, 0), (.27, 0), (.27, 0)], (x, 1.68, 2.68), mat('teal', .5)); ball(.09, (x, 1.68, 2.7), mat(0xffdf9e, .5, 0, 5))

def hall():
    with group('floor'): floor('shed')
    with group('shell'):
        slab(); back_wall(0xb98a66)
        for row in range(9):                                                         # a few courses of brick
            for i in range(24): 
                if R.random() < .32: box((.5, .04, .16), (-6.6+i*.57+(row % 2)*.28, 3.985, 1.7+row*.42), mat(R.choice([0xa86f4c, 0xc09470, 0xb07a55]), .95), .015)
        panelling(0x8a5a3c, 1.3); window_wall(0xb98a66)
        for x in (-4.4, 0, 4.4): arch(x, 2.3, 4.5, 3.93, 0xe9c17a, .35, 'dark')
        for x in (-6.7, -2.2, 2.2, 6.7): box((.42, .4, 5.3), (x, 3.85, 2.65), mat(0xa5704e, .9), .05); box((.6, .5, .2), (x, 3.85, 5.3), W('oak'), .04)
        box((14.2, .3, .3), (0, 3.7, 5.55), mat('teal', .55), .04)
        box((4.0, 1.0, .13), (4.5, 3.05, 1.12), W('oak'), .05); [box((.7, .85, 1.05), (x, 3.1, .53), W('walnut', 'z'), .04) for x in (3.0, 6.0)]
        box((3.4, .9, .13), (-4.7, 3.1, 1.12), W('oak'), .05); [box((.7, .75, 1.05), (x, 3.15, .53), W('walnut', 'z'), .04) for x in (-6.0, -3.4)]
    with group('props'):
        box((3.8, .1, .62), (0, 3.62, 5.05), mat('persimmon', .65), .06); text('ENGINE SHED', .36, (0, 3.54, 5.03), mat('cream', .7), ext=.012)
        # an old engine at rest behind the action, half hidden by the light
        for x in (-1.2, -.4, .4): wheel(x, 2.75, .34, .33)
        box((2.9, .8, .16), (-.1, 3.15, .62), mat('dark', .5), .04); cyl(.44, 1.9, (-1.45, 3.15, 1.15), mat('moss', .45), (0, 90, 0), b=.08); box((.95, .9, 1.35), (.8, 3.15, 1.3), mat('moss', .5), .06); box((1.15, 1.05, .1), (.8, 3.15, 2.02), mat('dark', .5), .04)
        br_ = mat('brass', .35, .5); cyl(.13, .5, (-1.1, 3.15, 1.55), mat('dark', .5)); cyl(.17, .1, (-1.1, 3.15, 2.02), br_); ball(.17, (-.35, 3.15, 1.6), br_); [cyl(.455, .05, (x, 3.15, 1.15), br_, (0, 90, 0), b=.01) for x in (-1.0, -.2)]; box((.4, .03, .45), (.8, 2.69, 1.55), mat(0xf0c878, .5, 0, .8), .04)
        for i in range(4): cyl(.15, .32, (3.4+i*.38, 3.1, 1.19), mat(COL[i+1], .5))
        box((.62, .45, .28), (5.4, 3.0, 1.33), mat('lake', .45), .05); st = mat('steel', .4, .5); box((.14, .6, .3), (5.65, 2.88, 1.5), st, .03)
        for i in range(3): n = 10; cyl(.24, .08, (-5.7+i*.62, 3.4, 1.5), mat('brass', .4, .5), (90, 0, 0)); [box((.08, .08, .1), (-5.7+i*.62+.27*math.cos(a), 3.36, 1.5+.27*math.sin(a)), mat('brass', .4, .5), .01, (0, -math.degrees(a)+90, 0)) for a in [k*2*math.pi/n for k in range(n)]]
        tube([(-3.7, 3.0, 1.25), (-3.2, 2.95, 1.25)], .05, mat('persimmon', .5)); tube([(-4.1, 2.9, 1.24), (-3.6, 2.8, 1.24)], .035, st)
        crate(6.2, 1.9, 0, 1.1, rot=10); [cyl(.27, .72, (x, y, 0), mat(c, .5)) for x, y, c in ((-6.3, 2.3, 'teal'), (6.4, -4.0, 'persimmon'), (5.85, -4.2, 'lake'))]
        for i in range(3): wheel(-6.35+.12*i, -4.1+.12*i, .38, .38)
        plant(6.4, .9, 0, .95, 'mustard', 12, 6)
    lamp(-2.2, .8, c='teal'); lamp(2.2, .8, c='persimmon')
