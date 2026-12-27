"""The trial garden of the Data Science course: the rooms of its 3D labs.

  python tools/kotlin-3d/sets.py <trialgarden|seedlab|weather> look            a quick picture
  python tools/kotlin-3d/sets.py <trialgarden|seedlab|weather> bake <samples>  writes data-science/visuals/sets/<set>.js

trialgarden: numbered beds in front of a small glasshouse, where seeds, feeds and light are compared.   seedlab: the seed laboratory, where samples are counted.
weather: the weather station on the hill, for time and forecasts.   The middle (x -5.5..5.5, y -3.5..1.6) stays empty.
"""
_picture = picture
def picture(kind, path, w=2240, h=1440):
    if kind not in ('trial', 'tiles', 'hill'): return _picture(kind, path, w, h)
    r = random.Random(71); base = {'trial': (166, 160, 92), 'tiles': (150, 104, 70), 'hill': (176, 164, 96)}[kind]; im = Image.new('RGB', (w, h), base); d = ImageDraw.Draw(im)
    if kind == 'tiles':          # warm terracotta hexagons
        s = 58
        for row in range(-1, int(h/(s*1.5))+2):
            for i in range(-1, int(w/(s*1.732))+2):
                x = i*s*1.732+(row % 2)*s*.866; y = row*s*1.5; t = r.choice([(203, 142, 98), (194, 130, 88), (212, 154, 110), (186, 121, 82), (198, 150, 96)]); j = r.randint(-7, 7)
                d.polygon([(x+(s-3)*math.sin(k*math.pi/3), y+(s-3)*math.cos(k*math.pi/3)) for k in range(6)], fill=tuple(v+j for v in t))
    else:
        for i in range(90000):
            x, y = r.randrange(w), r.randrange(h); g = r.randint(-20, 20); a = r.randint(5, 13); c = tuple(v+g for v in base); d.line((x, y, x+r.randint(-4, 4), y-a), fill=(c[0]-4, c[1]+3, c[2]-8), width=2)
        if kind == 'trial':      # a wooden deck in the middle, gravel around it
            for i in range(30000):
                x, y = r.randrange(250, w-250), r.randrange(180, h-90); g = r.randint(-16, 16); a = r.randint(5, 9); d.ellipse((x, y, x+a, y+a*.8), fill=(202+g, 170+g, 124+g))
            for i, x in enumerate(range(360, w-360, 76)):
                t = r.choice([(196, 148, 98), (184, 136, 86), (205, 159, 109)]); j = r.randint(-6, 6); d.rectangle((x, 270, x+70, h-170), fill=tuple(v+j for v in t))
                for g in range(5): xx = x+8+g*13; d.line((xx, 274, xx+r.randint(-3, 3), h-174), fill=tuple(v+j-10 for v in t), width=2)
                for y in (300, h-200): d.ellipse((x+31, y-4, x+39, y+4), fill=(112, 84, 58))
        else:                    # a round place of flat stones
            for i in range(420):
                a, q = r.random()*6.283, math.sqrt(r.random()); x = w/2+q*930*math.cos(a); y = h*.56+q*520*math.sin(a); s = r.randint(34, 66); t = r.choice([(204, 178, 140), (190, 162, 124), (214, 190, 154), (180, 154, 120)]); k = r.randint(6, 8)
                d.polygon([(x+s*(.8+.2*r.random())*math.cos(b*6.283/k), y+s*.8*(.8+.2*r.random())*math.sin(b*6.283/k)) for b in range(k)], fill=t, outline=(150, 128, 92))
    im.save(path)

def stake(x, y, z, t, c='persimmon'): box((.05, .05, .7), (x, y, z+.35), W('walnut', 'z'), .01); box((.46, .05, .3), (x, y-.03, z+.72), mat(c, .8), .03); text(t, .22, (x, y-.065, z+.71), mat('cream', .7), ext=.006)
def bed(x, y, w, d, name, c, crop, seed=1):
    q = random.Random(seed); box((w, d, .42), (x, y, .21), W('oak'), .05); box((w-.18, d-.18, .1), (x, y, .4), mat('soil', .95), .03)
    n = int(w/.36)
    for i in range(n):
        for j in range(2):
            px, py = x-w/2+.26+i*(w-.5)/max(1, n-1), y-.2+j*.42
            if crop == 'leafy': [leaf(.34+.1*q.random(), .15, (px, py, .44), mat('leaf' if k % 2 else 'leaf2', .7), k*1.57+i, .7, .5) for k in range(4)]
            elif crop == 'flowers': h = .42+.2*q.random(); tube([(px, py, .42), (px+.02, py, .42+h)], .018, mat('leaf2')); ball(.1, (px+.02, py, .46+h), mat(COL[(i+j) % 4], .75), (1, 1, .7), 12); leaf(.24, .1, (px, py, .5), mat('leaf'), i, .8)
            else: h = .5+.35*q.random(); [tube([(px+.04*k, py, .42), (px+.04*k+.05*(k-1), py+.03, .42+h)], .014, mat('mustard' if k % 2 else 0xb9a24a, .8)) for k in range(3)]; ball(.06, (px+.04, py, .46+h), mat('mustard', .8), (.8, .8, 2.0), 10)
    stake(x-w/2+.45, y-d/2-.02, .3, name, c)
def sunflower(x, y, h=2.6, k=0):
    tube([(x, y, 0), (x+.05, y, h*.5), (x, y-.05, h)], .045, mat('leaf2')); [leaf(.6, .3, (x, y, h*(.3+.15*i)), mat('leaf' if i % 2 else 'leaf2', .7), i*2.2+k, .4, .7) for i in range(4)]
    for i in range(14): a = i*2*math.pi/14; ball(.15, (x+.32*math.cos(a), y-.14, h+.32*math.sin(a)), mat('mustard', .7), (1, .3, 1), 10)
    ball(.24, (x, y-.16, h), mat('walnut', .9), (1, .4, 1), 18)

def trialgarden():
    with group('floor'): floor('trial')
    with group('shell'):
        slab(0x7a5a3c)
        for x, w, h, cc in ((-5.6, 4.6, 1.3, 0xb4b36e), (-1.6, 4.4, .95, 0xa3a860), (2.4, 4.6, 1.2, 0xb4b36e), (6, 3.6, .9, 0xa3a860)): cyl(w/2, .05, (x, 4.2, .2), mat(cc, .95), (90, 0, 0), b=0); bpy.context.scene.objects[-1].scale = (1, h*.9, 1)
        # the small glasshouse in the middle
        gx = .3; box((4.4, 1.1, .7), (gx, 3.4, .35), mat(0xb9704c, .95), .04); box((4.5, 1.2, .08), (gx, 3.4, .74), W('pale'), .02); box((4.3, .06, 1.7), (gx, 3.0, 1.6), mat(0xf4dda8, .5, 0, .32), .01); box((4.2, .9, 1.6), (gx, 3.5, 1.6), mat(0xe6cf98, .8, 0, .15), .02)
        for i in range(7): box((.09, .12, 1.8), (gx-2.15+i*.717, 2.95, 1.62), W('oak', 'z'), .015)
        for z in (1.62, 2.5): box((4.5, .14, .1), (gx, 2.95, z), W('oak'), .02)
        for e in (-1, 1): box((4.7, .95, .08), (gx, 3.42+e*.4, 2.86), mat(0xf0d79e, .5, 0, .28), .02, (e*-38, 0, 0))
        for i in range(7): [box((.08, 1.0, .11), (gx-2.15+i*.717, 3.42+e*.4, 2.88), W('oak', 'y'), .01, (e*-38, 0, 0)) for e in (-1, 1)]
        box((4.9, .14, .14), (gx, 3.42, 3.2), W('walnut'), .03)
        fence(-6.9, -2.3, 3.95, 1.25); fence(3.0, 6.9, 3.95, 1.25)
        for i in range(20): box((.08, .26, 1.0), (-7.05, 3.5-i*.42, .5), W('pale', 'z'), .05)
        box((.08, 8.4, .11), (-7.12, -.3, .72), W('oak', 'y'), .02)
    with group('props'):
        bed(-5.1, 2.85, 2.9, 1.05, 'A', 'teal', 'leafy', 1); bed(4.75, 2.85, 2.9, 1.05, 'B', 'persimmon', 'flowers', 2)
        for i in range(8): seedling_(gx-1.8+i*.52, 2.86, .8, .34+.04*(i % 3), COL[(i*3) % 8], i)
        for i, (x, y, h) in enumerate(((-6.4, 3.65, 3.0), (-5.6, 3.75, 2.6), (6.5, 3.7, 3.1), (5.75, 3.78, 2.7), (-2.75, 3.7, 2.4))): sunflower(x, y, h, i)
        tree(3.55, 4.0, 4.3, 'leaf', 1.1, 5); tree(-3.7, 4.15, 3.9, 0x7f9a3e, 1.05, 9)
        bed(-6.35, -.2, .95, 2.2, 'C', 'mustard', 'wheat', 3); bed(6.45, -.2, .95, 2.2, 'D', 'lake', 'leafy', 4)
        plant(-6.4, -4.25, 0, 1.2, 'clay', 14, 4); plant(6.4, -4.25, 0, 1.25, 'rose', 14, 6)
        lathe([(0, 0), (0, 0), (.42, 0), (.5, .8), (.5, .8), (.45, .8), (.4, .1)], (6.4, 1.75, 0), W('oak'), 26); [lathe([(r_, z), (r_+.02, z+.05), (r_, z+.1)], (6.4, 1.75, 0), mat('steel', .4, .4), 26) for r_, z in ((.45, .15), (.49, .6))]; cyl(.44, .02, (6.4, 1.75, .7), mat('lake', .2), b=0)
        for i in range(31): pass
        tube([(-6.9+i*.46, 3.0, 4.0-.3*math.cos((abs(-6.9+i*.46)-3.4)*.9)) for i in range(31)], .013, mat('dark')); [ball(.085, (-6.3+i*1.05, 3.0, 3.9-.3*math.cos((abs(-6.3+i*1.05)-3.4)*.9)), mat(0xffd98a, .5, 0, 4), n=12) for i in range(13)]
def seedling_(x, y, z, s, pot, k):
    lathe([(0, 0), (0, 0), (.3*s, 0), (.42*s, .62*s), (.42*s, .62*s), (.36*s, .62*s), (.34*s, .5*s), (0, .5*s)], (x, y, z), mat(pot, .85), 14); [leaf(s*1.0, s*.34, (x, y, z+.5*s), mat('leaf' if i % 2 else 'leaf2', .65), i*1.257+k, .75+.25*(i % 2), .5) for i in range(5)]

def seedlab():
    with group('floor'): floor('tiles')
    with group('shell'):
        slab(); back_wall(0xd8b07e); panelling(0x2f6d68, 1.55, .42); window_wall(0xcfa06d)
        # the wall of little seed drawers
        box((4.6, .5, 3.1), (-3.6, 3.75, 1.6), W('walnut'), .05)
        for i in range(9):
            for j in range(7): c = COL[(i*3+j*5) % 8]; box((.44, .08, .36), (-5.5+i*.475, 3.48, .36+j*.42), W('oak' if (i+j) % 3 else 'pale'), .02); box((.2, .02, .11), (-5.5+i*.475, 3.43, .41+j*.42), mat('cream', .8), .005); ball(.03, (-5.5+i*.475, 3.42, .28+j*.42), mat('brass', .3, .6), n=8); box((.44, .085, .05), (-5.5+i*.475, 3.478, .2+j*.42), mat(c, .8), .01) if (i+j) % 4 == 0 else None
        box((5.2, .95, .13), (2.9, 3.35, 1.12), W('oak'), .04); [box((.7, .8, 1.05), (x, 3.4, .53), W('pale', 'z'), .04) for x in (.8, 2.9, 5.0)]; shelf(2.9, 2.6, 5.0); shelf(2.9, 3.65, 5.0)
    with group('props'):
        for i in range(10): jar(.65+i*.5, 3.72, 2.65, COL[(i*3+1) % 8], .5, .17)
        for i in range(7): seedling_(.75+i*.72, 3.72, 3.7, .42, COL[(i*5+2) % 8], i)
        # seed trays under a warm lamp bar
        for k in range(2):
            x = 1.0+k*1.25; box((1.05, .62, .12), (x, 3.25, 1.25), mat(['teal', 'clay'][k], .8), .02); box((.95, .52, .05), (x, 3.25, 1.3), mat('soil', .95), .01); [leaf(.13, .07, (x-.4+i*.16, 3.08+j*.16, 1.33), mat('leaf' if (i+j) % 2 else 'leaf2', .7), i*2+j, .9, .3) for i in range(6) for j in range(3)]
        box((2.6, .22, .1), (1.6, 3.3, 2.32), W('walnut'), .03); box((2.4, .12, .03), (1.6, 3.28, 2.26), mat(0xffd9a0, .5, 0, 5), .01); [tube([(x, 3.3, 2.36), (x, 3.3, 2.58)], .015, mat('dark')) for x in (.6, 2.6)]
        # a brass microscope and a scale
        lathe([(0, 0), (0, 0), (.26, 0), (.26, .06), (.1, .1), (0, .1)], (3.6, 3.2, 1.19), mat('dark', .5), 24); tube([(3.68, 3.3, 1.25), (3.74, 3.36, 1.55), (3.6, 3.3, 1.8)], .045, mat('brass', .35, .7)); tube([(3.42, 3.14, 1.42), (3.6, 3.24, 1.85)], .07, mat('brass', .35, .7)); tube([(3.6, 3.24, 1.85), (3.65, 3.27, 1.98)], .05, mat('dark', .5)); box((.3, .3, .03), (3.5, 3.18, 1.36), mat('dark', .5), .01)
        lathe([(0, 0), (0, 0), (.24, 0), (.2, .06), (.04, .1), (.04, .62), (0, .62)], (4.6, 3.2, 1.19), mat('brass', .35, .7), 24); tube([(4.2, 3.2, 1.78), (4.6, 3.2, 1.83), (5.0, 3.2, 1.78)], .025, mat('brass', .35, .7)); [lathe([(0, 0), (.1, .01), (.17, .06), (.17, .06), (.1, .02)], (4.6+e*.4, 3.2, 1.45), mat('brass', .35, .7), 20) for e in (-1, 1)]; [tube([(4.6+e*.4, 3.2, 1.5), (4.6+e*.4, 3.2, 1.78)], .008, mat('dark')) for e in (-1, 1)]
        def drawing(x, y, z): tube([(x, y, z-.4), (x+.03, y, z+.25)], .014, mat('leaf2')); [leaf(.26, .12, (x, y-.01, z-.3+.14*i), mat('leaf' if i % 2 else 'leaf2'), 0 if i % 2 else math.pi, .5, .2) for i in range(4)]; ball(.1, (x+.03, y, z+.3), mat('rose', .8), (1, .3, 1), 12)
        frame(-3.6, 4.05, 1.0, 1.3, 'cream', drawing); frame(-4.9, 4.05, 1.0, 1.3, 'oat', lambda x, y, z: [ball(.05, (x-.25+.1*(i % 6), y, z-.3+.12*(i//6)), mat(COL[i % 5], .8), (1, .4, 1.3), 8) for i in range(30)]); frame(-2.3, 4.05, 1.0, 1.3, 'cream', drawing)
        plant(-6.4, 3.1, 0, 1.35, 'mustard', 14, 7); plant(6.4, 2.6, 0, 1.3, 'persimmon', 14, 4); plant(6.4, -4.25, 0, 1.2, 'teal', 14, 9); crate(-6.4, -4.2, 0, 1.0); seedling_(-6.4, -4.2, .62, .55, 'rose', 1)
        for i, c in enumerate((0xb7976a, 0xc7a676)): lathe([(0, 0), (0, 0), (.38, 0), (.45, .2), (.4, .62), (.22, .8), (.28, .95), (0, .85)], (6.35, 1.4-i*.95, 0), mat(c, .95), 24)
    lamp(-2.4, .8, c='teal'); lamp(2.2, .8, c='mustard')

def weather():
    with group('floor'): floor('hill')
    with group('shell'):
        slab(0x7a5a3c)
        for x, y, w, h, cc in ((-5.2, 4.1, 5.6, 1.9, 0x8fa86a), (-.6, 4.2, 6.4, 1.35, 0xa7b06e), (4.6, 4.1, 6.0, 2.1, 0x93a862), (1.6, 3.8, 5.0, .75, 0xb9b468), (-4.4, 3.8, 5.0, .85, 0xb1b064)): cyl(w/2, .12, (x, y, 0), mat(cc, .95), (90, 0, 0), b=.02); bpy.context.scene.objects[-1].scale = (1, h/(w/2), 1)
        fence(-6.9, 6.9, 3.4, .8)
        # the station's hut
        box((2.5, 1.5, 2.1), (-5.2, 2.7, 1.05), W('oak', 'z'), .05); [box((2.9, 1.15, .12), (-5.2, 2.7+e*.46, 2.5), mat('persimmon', .85), .03, (e*-34, 0, 0)) for e in (-1, 1)]; box((.8, .08, 1.5), (-5.75, 1.93, .77), W('walnut', 'z'), .03); box((.75, .08, .65), (-4.65, 1.93, 1.3), mat(0xf4d48c, .5, 0, .9), .02); box((.9, .1, .08), (-4.65, 1.9, .94), W('walnut'), .02); text('WEATHER', .2, (-5.2, 1.9, 1.86), mat('cream', .7), ext=.008)
    with group('props'):
        # the louvred box for thermometers, warm wood instead of white
        x = 3.9; [tube([(x+e*.45, 2.6+f*.35, 0), (x+e*.45, 2.6+f*.35, 1.2)], .05, W('oak', 'z')) for e in (-1, 1) for f in (-1, 1)]; box((1.2, .9, 1.0), (x, 2.6, 1.7), W('pale'), .03); [box((1.0, .05, .06), (x, 2.14, 1.32+i*.11), W('oak'), .01, (30, 0, 0)) for i in range(8)]; box((1.45, 1.1, .1), (x, 2.6, 2.27), mat('teal', .8), .03, (6, 0, 0))
        # the mast: a vane, and cups that turn in the wind
        tube([(1.0, 3.0, 0), (1.0, 3.0, 4.6)], .06, W('walnut', 'z')); [tube([(1.0, 3.0, 3.4), (1.0+.9*math.cos(a), 3.0+.5*math.sin(a), 0)], .012, mat('dark')) for a in (.2, 2.9, 4.5)]
        box((1.3, .05, .06), (1.0, 3.0, 4.3), mat('brass', .4, .6), .01); box((.4, .04, .34), (.45, 3.0, 4.3), mat('persimmon', .7), .02); lathe([(0, 0), (.12, 0), (0, .3)], (1.62, 3.0, 4.3), mat('persimmon', .7), 12, (0, 90, 0)); [tube([(1.0, 3.0, 4.75), (1.0+.42*math.cos(a), 3.0+.42*math.sin(a), 4.75)], .018, mat('brass', .4, .6)) for a in (0, 2.09, 4.19)]; [ball(.13, (1.0+.45*math.cos(a), 3.0+.45*math.sin(a), 4.75), mat('mustard', .6), n=14) for a in (0, 2.09, 4.19)]
        # rain gauge, sundial, solar lamp
        cyl(.22, .9, (-1.4, 2.7, 0), mat('lake', .5)); lathe([(.05, 0), (.3, .25), (.3, .25), (.27, .25)], (-1.4, 2.7, .88), mat('brass', .4, .6), 24); [box((.1, .01, .02), (-1.4, 2.475, .2+i*.12), mat('cream'), 0) for i in range(5)]
        lathe([(0, 0), (0, 0), (.36, 0), (.36, .1), (.16, .2), (.14, .8), (.4, .92), (.4, 1.0), (0, 1.0)], (6.2, 1.0, 0), mat('oat', .9), 30); lathe([(0, 0), (.36, 0), (.36, .02), (0, .03)], (6.2, 1.0, 1.0), mat('brass', .4, .6), 30); box((.03, .3, .2), (6.2, 1.0, 1.1), mat('brass', .4, .6), .005)
        sunflower(-6.6, .9, 2.0, 1); sunflower(6.5, 3.0, 2.6, 2); tree(-2.9, 3.9, 3.8, 'leaf', 1.05, 4); tree(6.6, 3.9, 4.6, 0xc98a2e, 1.15, 8)
        plant(-6.4, -4.25, 0, 1.15, 'mustard', 14, 3); plant(6.4, -4.25, 0, 1.15, 'lake', 14, 5)
        for i in range(26): q = random.Random(i); x = -6.8+i*.53; y = 3.05+.2*q.random(); tube([(x, y, 0), (x+.03, y, .3+.2*q.random())], .013, mat('leaf2')); ball(.07, (x+.03, y, .42), mat(['persimmon', 'mustard', 'rose', 'plum'][i % 4], .8), (1, 1, .7), 10)
