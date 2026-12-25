"""Parcel Town: the rooms of the Data Structures & Algorithms course's 3D labs.

  python tools/kotlin-3d/sets.py <square|depot|townmap> look            a quick picture
  python tools/kotlin-3d/sets.py <square|depot|townmap> bake <samples>  writes data-structures-algorithms/visuals/sets/<set>.js

square: the village green, with the post office and the houses behind it.   depot: the sorting hall of the post office.
townmap: a map of the town, big enough to walk on.   The middle (x -5.5..5.5, y -3.5..1.6) stays empty for the labs.
"""
_picture = picture
def picture(kind, path, w=2240, h=1440):
    if kind not in ('green', 'parquet', 'map'): return _picture(kind, path, w, h)
    r = random.Random(21); im = Image.new('RGB', (w, h), (120, 88, 58)); d = ImageDraw.Draw(im)
    if kind == 'green':
        d.rectangle((0, 0, w, h), fill=(146, 158, 92))
        for i in range(52000):
            x, y = r.randrange(w), r.randrange(h); g = r.randint(-15, 15); d.line((x, y, x+r.randint(-4, 4), y-r.randint(5, 13)), fill=(146+g, 158+g, 92+g//2), width=2)
        for i in range(700):
            x, y = r.randrange(w), r.randrange(h); d.ellipse((x, y, x+7, y+7), fill=r.choice([(226, 190, 96), (214, 128, 120), (228, 206, 168)]))
        d.rounded_rectangle((250, 250, w-250, h-150), 150, fill=(196, 164, 122))                 # a wide sandy place with a stone edge
        for i in range(60000):
            x, y = r.randint(270, w-270), r.randint(270, h-170); g = r.randint(-9, 9); d.point((x, y), fill=(196+g, 164+g, 122+g)); d.ellipse((x, y, x+3, y+3), fill=(198+g, 166+g, 124+g))
        def stones(x0, y0, x1, y1, n):
            for i in range(n+1):
                t = i/n; x, y = x0+(x1-x0)*t, y0+(y1-y0)*t; a, b = r.randint(16, 23), r.randint(13, 18); c = r.choice([(170, 148, 122), (184, 160, 130), (156, 136, 114)]); d.ellipse((x-a, y-b, x+a, y+b), fill=c, outline=(128, 108, 84))
        stones(400, 250, w-400, 250, 34); stones(400, h-150, w-400, h-150, 34); stones(250, 400, 250, h-300, 18); stones(w-250, 400, w-250, h-300, 18)
        for cx, cy, a0 in ((400, 400, 180), (w-400, 400, 270), (w-400, h-300, 0), (400, h-300, 90)):
            for k in range(6): a = math.radians(a0+k*18); x, y = cx+150*math.cos(a), cy+150*math.sin(a); stones(x, y, x, y, 1)
    elif kind == 'parquet':
        tones = [(196, 150, 100), (184, 138, 90), (206, 162, 112), (172, 126, 80)]; a, b = 58, 232
        for i in range(-6, w//a+8):
            for k in range(-2, h//b+3):
                x = i*a; y = k*b+(i % 4)*b//4; c = r.choice(tones); j = r.randint(-5, 5); d.rectangle((x+1, y+1, x+a-1, y+b-1), fill=tuple(v+j for v in c))
                for g in range(4): q = x+9+g*13; d.line((q, y+5, q+r.randint(-3, 3), y+b-6), fill=tuple(v+j-9 for v in c), width=2)
    else:
        d.rectangle((0, 0, w, h), fill=(205, 178, 134))
        for i in range(90000):
            x, y = r.randrange(w), r.randrange(h); g = r.randint(-6, 6); d.ellipse((x, y, x+3, y+3), fill=(205+g, 178+g, 134+g))
        for bx, by, rx, ry in ((330, 1160, 330, 220), (1900, 330, 330, 200), (1180, 1290, 330, 130), (260, 270, 250, 190)):           # parks
            d.ellipse((bx-rx, by-ry, bx+rx, by+ry), fill=(178, 182, 122)); [d.ellipse((bx+rx*.8*math.cos(i*2.4)*math.sqrt(i/30)-14, by+ry*.8*math.sin(i*2.4)*math.sqrt(i/30)-14, bx+rx*.8*math.cos(i*2.4)*math.sqrt(i/30)+14, by+ry*.8*math.sin(i*2.4)*math.sqrt(i/30)+14), fill=(142, 154, 88)) for i in range(30)]
        pts = [(-60, 720), (260, 690), (560, 780), (900, 1010), (1260, 1040), (1600, 900), (1900, 960), (2300, 1130)]                     # a river
        for wd, c in ((118, (148, 176, 168)), (94, (164, 194, 186))):
            P = [tuple(sum(q) for q in zip(*[(p[0]*k, p[1]*k) for p, k in zip((pts[max(0, i-1)], pts[i], pts[i+1], pts[min(len(pts)-1, i+2)]), ((-t+2*t*t-t**3)/2, (2-5*t*t+3*t**3)/2, (t+4*t*t-3*t**3)/2, (-t*t+t**3)/2))])) for i in range(len(pts)-1) for t in [k/24 for k in range(24)]]
            for x, y in P: d.ellipse((x-wd/2, y-wd/2, x+wd/2, y+wd/2), fill=c)
        for i in range(0, w, 320): d.line((i, 0, i, h), fill=(190, 162, 118), width=3)
        for i in range(0, h, 320): d.line((0, i, w, i), fill=(190, 162, 118), width=3)
        d.rectangle((40, 40, w-40, h-40), outline=(140, 100, 66), width=9); d.rectangle((60, 60, w-60, h-60), outline=(140, 100, 66), width=3)
        cx, cy = w-190, h-200                                                                      # compass
        for a in range(0, 360, 45):
            L = 104 if a % 90 == 0 else 62; t = math.radians(a); d.polygon([(cx+L*math.sin(t), cy-L*math.cos(t)), (cx+15*math.cos(t), cy+15*math.sin(t)), (cx-15*math.cos(t), cy-15*math.sin(t))], fill=(176, 80, 48) if a == 0 else (120, 84, 56))
    im.save(path)

def cottage(x, y, w, h, c, roof, door='walnut', z=0, chim=True):
    box((w, 1.3, h), (x, y, z+h/2), mat(c, .9), .05); me = bpy.data.meshes.new('r'); v = [(x+px, y+d, z+h+pz) for d in (-.82, .82) for px, pz in ((-w/2-.22, -.08), (w/2+.22, -.08), (0, w*.44))]
    me.from_pydata(v, [], [(0, 1, 2), (5, 4, 3), (0, 3, 4, 1), (1, 4, 5, 2), (2, 5, 3, 0)]); link(bpy.data.objects.new('r', me), mat(roof, .85))
    for e in (-1, 1): L = math.hypot(w/2+.22, w*.44+.08); box((L, .1, .12), (x+e*(w/4+.08), y-.85, z+h+w*.2), W('walnut'), .02, (0, e*math.degrees(math.atan2(w*.44+.08, w/2+.22)), 0))
    if chim: box((.26, .3, .8), (x+w*.27, y+.25, z+h+w*.32), mat('clay', .9), .03)
    box((w*.27, .08, h*.6), (x-w*.24, y-.66, z+h*.3), W(door, 'z') if door in ('walnut', 'oak') else mat(door, .6), .03); ball(.04, (x-w*.15, y-.72, z+h*.3), mat('brass', .3, .6))
    box((w*.34, .08, h*.34), (x+w*.2, y-.66, z+h*.52), mat(0xf0c878, .5, 0, .9), .02); [box(s_, (x+w*.2, y-.69, z+h*.52), W('walnut'), .005) for s_ in ((.035, .06, h*.34), (w*.34, .06, .035))]; box((w*.42, .2, .12), (x+w*.2, y-.74, z+h*.31), W('oak'), .02)
    for i in range(6): ball(.055, (x+w*.2-w*.17+i*w*.068, y-.78, z+h*.31+.1), mat(COL[(i+int(w*10)) % 7], .7), n=10)
def lamp_post(x, y, c='teal'):
    tube([(x, y, 0), (x, y, 2.7)], .055, mat('dark', .5)); lathe([(0, 0), (0, 0), (.18, 0), (.08, .14), (.06, .28)], (x, y, 0), mat('dark', .5)); lathe([(.05, .2), (.14, .18), (.28, 0), (.3, 0), (.3, 0)], (x, y, 2.66), mat(c, .5)); ball(.12, (x, y, 2.68), mat(0xffdf9e, .5, 0, 5)); light('POINT', (x, y-.1, 2.5), (0, 0, 0), 24, (1, .78, .48), .12)
def bunting(p, q, sag=.5, n=16, y0=0):
    P = [tuple(a+(b-a)*t for a, b in zip(p, q)) for t in [i/n for i in range(n+1)]]; P = [(x, y, z-sag*math.sin(math.pi*i/n)) for i, (x, y, z) in enumerate(P)]; tube(P, .012, mat('dark'))
    for i in range(n):
        x, y, z = [(a+b)/2 for a, b in zip(P[i], P[i+1])]; me = bpy.data.meshes.new('b'); me.from_pydata([(-.15, 0, 0), (.15, 0, 0), (0, 0, -.31)], [], [(0, 1, 2)]); place(link(bpy.data.objects.new('b', me), mat(COL[i % 7], .8)), (x, y-.01, z), (0, 0, 0))
def postbox(x, y): lathe([(0, 0), (0, 0), (.3, 0), (.3, .06), (.25, .08), (.25, 1.15), (.32, 1.2), (.3, 1.32), (0, 1.44)], (x, y, 0), mat('persimmon', .45)); box((.3, .08, .06), (x, y-.24, 1.0), mat('dark', .5), .02); box((.26, .04, .2), (x, y-.24, .74), mat('cream', .7), .02)

def square():
    with group('floor'): floor('green')
    with group('shell'):
        slab(0x77693f)
        for x, w, h, c, rf, dr in ((-6.0, 1.9, 1.75, 0xd6a07a, 'teal', 'walnut'), (-3.85, 2.0, 2.05, 0xd9b45e, 'clay', 'teal'), (4.0, 2.0, 1.95, 0x8fac96, 'plum', 'walnut'), (6.05, 1.8, 1.7, 0xd18b78, 'walnut', 'mustard')): cottage(x, 3.25, w, h, c, rf, dr)
        box((4.3, 1.4, 2.5), (0, 3.25, 1.25), mat(0xb5573a, .9), .05); [box((4.3, .03, .03), (0, 2.54, .3+i*.28), mat(0x9a4830, .95), .004) for i in range(8)]                 # the post office
        me = bpy.data.meshes.new('r'); v = [(x_, y_, z_) for y_ in (2.35, 4.15) for x_, z_ in ((-2.5, 2.42), (2.5, 2.42), (1.7, 3.55), (-1.7, 3.55))]; me.from_pydata(v, [], [(0, 1, 2, 3), (7, 6, 5, 4), (0, 4, 5, 1), (1, 5, 6, 2), (3, 2, 6, 7), (0, 3, 7, 4)]); link(bpy.data.objects.new('r', me), mat(0x4e7f7a, .85))
        box((1.1, .12, 1.7), (0, 2.5, .86), W('walnut', 'z'), .04); [box((.4, .05, .75), (e*.25, 2.43, 1.1), mat(0xf0c878, .5, 0, .9), .02) for e in (-1, 1)]
        for e in (-1, 1): box((.95, .1, 1.05), (e*1.42, 2.51, 1.15), mat(0xf0c878, .5, 0, .85), .02); box((.045, .13, 1.05), (e*1.42, 2.5, 1.15), W('walnut', 'z'), .005); box((.95, .13, .045), (e*1.42, 2.5, 1.15), W('walnut'), .005); box((1.1, .2, .1), (e*1.42, 2.46, .58), W('oak'), .02)
        box((2.7, .1, .48), (0, 2.42, 2.12), W('walnut'), .04); text('PARCEL POST', .3, (0, 2.35, 2.12), mat('cream', .7), ext=.01)
        cyl(.42, .12, (0, 2.36, 2.98), W('walnut'), (90, 0, 0)); cyl(.35, .03, (0, 2.24, 2.98), mat('cream', .7), (90, 0, 0), b=0); box((.04, .02, .24), (0, 2.2, 3.08), mat('dark'), .005); box((.04, .02, .18), (.07, 2.2, 2.98), mat('dark'), .005, (0, 75, 0))
        box((1.5, .7, .1), (0, 2.1, .05), mat(0xb09a7c, .9), .03)
    with group('props'):
        tree(-7.0, 1.6, 2.8, 'leaf', .75, 3); tree(7.0, 1.2, 3.1, 0x8c9a3e, .8, 5); tree(-6.7, -4.3, 1.9, 0xc98a2e, .55, 7); tree(2.72, 4.0, 3.9, 'leaf', .9, 9)
        lamp_post(-2.6, 2.3, 'mustard'); lamp_post(2.6, 2.3, 'mustard'); postbox(1.05, 2.15); bunting((-2.6, 2.28, 2.95), (2.6, 2.28, 2.95), .28, 15)
        for x, y, c, k in ((-.95, 2.2, 'teal', 1), (-5.0, 2.3, 'mustard', 2), (5.0, 2.3, 'lake', 4), (6.7, -4.25, 'clay', 5)): plant(x, y, 0, .85, c, 12, k)
        box((1.5, .45, .09), (6.5, -2.4, .46), W('pale'), .03); box((1.5, .07, .36), (6.5, -2.2, .8), W('pale'), .03, (-10, 0, 0)); [box((.09, .4, .42), (6.5+e*.6, -2.4, .22), W('walnut', 'z'), .02) for e in (-1, 1)]
        crate(-2.0, 2.05, 0, .55, rot=8); crate(-1.95, 2.05, .35, .4, 'oak', -14); fence(-6.95, -5.6, 2.35, .6); fence(5.7, 6.9, 2.35, .6)

def depot():
    with group('floor'): floor('parquet')
    with group('shell'):
        slab(); back_wall(0xd7b083); panelling(0x587f79, 1.35); window_wall(0xd7b083)
        for e in (-4.75, 4.6):                                                         # two walls of pigeonholes
            n, m, a = 6, 4, .56; box((n*a+.16, .34, m*a+.16), (e, 3.86, 3.0), W('walnut'), .03)
            for i in range(n+1): box((.05, .46, m*a), (e-n*a/2+i*a, 3.7, 3.0), W('oak', 'z'), .012)
            for k in range(m+1): box((n*a+.05, .46, .05), (e, 3.7, 3.0-m*a/2+k*a), W('oak'), .012)
        box((3.1, .3, 3.0), (0, 4.02, 1.5), W('oak', 'z'), .04); box((2.6, .1, 2.7), (0, 3.86, 1.36), W('walnut', 'z'), .03); [box((1.2, .06, 1.1), (e*.64, 3.8, 1.95), mat(0xf0c878, .5, 0, .7), .02) for e in (-1, 1)]; [box((1.2, .06, .9), (e*.64, 3.8, .62), W('oak', 'z'), .02) for e in (-1, 1)]
        for x in (-7.0, -2.35, 2.35, 7.0): box((.22, .26, 5.5), (x, 3.9, 2.75), W('oak', 'z'), .03)
        box((14.2, .3, .3), (0, 3.86, 5.5), W('walnut'), .05)
    with group('props'):
        for e in (-4.75, 4.6):
            n, m, a = 6, 4, .56
            for i in range(n):
                for k in range(m):
                    x = e-n*a/2+a*(i+.5); z = 3.0-m*a/2+a*k+.035; q = R.random()
                    if q < .45: w = .24+.16*R.random(); h = .18+.18*R.random(); box((w, .28, h), (x, 3.62, z+h/2), W('pale') if q < .12 else mat(R.choice(COL), .7), .025); box((.05, .29, h+.01), (x, 3.62, z+h/2), mat('cream', .7), .004)
                    elif q < .8: [box((.34, .26, .026), (x, 3.6, z+.015+j*.036), mat(R.choice(['cream', 'oat', 'linen', 'rose', 'mustard']), .8), .004, (0, 0, R.uniform(-7, 7))) for j in range(R.randint(2, 7))]
        box((3.5, .1, .56), (0, 3.72, 3.5), mat('persimmon', .6), .05); text('SORTING HALL', .33, (0, 3.65, 3.5), mat('cream', .7), ext=.012)
        cyl(.46, .1, (0, 3.84, 4.5), W('walnut'), (90, 0, 0)); cyl(.39, .03, (0, 3.74, 4.5), mat('cream', .7), (90, 0, 0), b=0); box((.045, .02, .28), (0, 3.7, 4.61), mat('dark'), .005); box((.045, .02, .2), (.08, 3.7, 4.52), mat('dark'), .005, (0, 70, 0))
        for x, c in ((-5.9, 'lake'), (-4.9, 'mustard'), (-3.9, 'rose'), (3.7, 'moss'), (4.7, 'persimmon'), (5.7, 'plum')):         # sacks on hooks along the wall
            lathe([(0, 0), (0, 0), (.3, 0), (.36, .16), (.33, .55), (.24, .8), (.27, .9), (.2, .88), (0, .8)], (x, 3.35, 0), mat(0xc6a878, .95)); box((.3, .03, .2), (x, 3.02, .42), mat(c, .8), .02); [ball(.0, (x, 3.3, .9), mat('cream')) for _ in ()]
        crate(6.3, 1.7, 0, 1.0, rot=8); crate(6.3, 1.7, .62, .7, 'oak', -12); crate(-6.35, -4.1, 0, 1.0, 'oak', 12); plant(6.4, -4.1, 0, 1.15, 'teal', 14, 6); plant(-6.5, 2.6, 0, 1.1, 'mustard', 13, 3)
        box((.9, .5, .1), (6.3, -2.2, .3), mat('teal', .5), .04); [cyl(.13, .08, (6.3+a*.34, -2.2+b*.3, .13), mat('dark', .5), (90, 0, 0)) for a in (-1, 1) for b in (-1, 1)]; tube([(6.72, -2.2, .3), (6.86, -2.2, 1.1)], .03, mat('dark', .5)); tube([(6.86, -2.4, 1.1), (6.86, -2.0, 1.1)], .035, W('oak', 'y')); crate(6.2, -2.2, .35, .5, rot=5)
    lamp(-2.4, .8, c='persimmon'); lamp(2.4, .8, c='teal')

def townmap():
    with group('floor'): floor('map')
    with group('shell'):
        slab(); [box((14.4, .22, .2), (0, y, .06), W('oak'), .06) for y in (-5.05, 4.05)]; [box((.22, 9.2, .2), (x, -.5, .06), W('oak', 'y'), .06) for x in (-7.1, 7.1)]
        for x, w, h, c, rf in ((-6.1, 1.2, .95, 0xd6a07a, 'teal'), (-4.7, 1.1, 1.1, 0xd9b45e, 'clay'), (-3.3, 1.2, .9, 0x8fac96, 'plum'), (3.2, 1.2, 1.05, 0xd18b78, 'walnut'), (4.6, 1.1, .9, 0x93aebc, 'clay'), (6.0, 1.2, 1.1, 0xe0c48e, 'teal')): cottage(x, 3.25, w, h, c, rf)
        for x in (-1.7, 1.7): box((.14, .14, 1.5), (x, 3.5, .75), W('walnut', 'z'), .03)
        box((3.9, .12, .62), (0, 3.45, 1.45), mat(0x4e7f7a, .6), .06); text('PARCEL TOWN', .38, (0, 3.36, 1.45), mat('cream', .7), ext=.012)
    with group('props'):
        for x, y, h, r_, c, k in ((-6.4, .9, 1.3, .42, 'leaf', 1), (-6.5, -3.9, 1.5, .5, 0xc98a2e, 2), (6.4, 1.6, 1.5, .48, 'leaf', 3), (6.5, .3, 1.1, .36, 0x8c9a3e, 4), (-1.9, 2.75, 1.0, .33, 'leaf', 5), (1.95, 2.8, 1.1, .35, 0xc98a2e, 6), (-6.6, -2.7, 1.0, .33, 'leaf', 8)): tree(x, y, h, c, r_, k)
        for x, c in ((-.7, 'mustard'), (.7, 'persimmon')): plant(x, 3.1, 0, .6, c, 11, 3)
        cyl(.12, .9, (6.3, -4.3, .12), mat('persimmon', .5), (0, 90, 28)); lathe([(0, 0), (0, 0), (.12, 0), (.1, .2), (.02, .34), (0, .35)], (6.3, -4.3, .12), W('pale'), rot=(0, -90, 28))
