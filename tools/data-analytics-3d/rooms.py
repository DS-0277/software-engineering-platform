"""The greenhouse of the Data Analytics course: the rooms of its 3D labs.

  python tools/kotlin-3d/sets.py <greenhouse|pottingshed|plantshop> look            a quick picture
  python tools/kotlin-3d/sets.py <greenhouse|pottingshed|plantshop> bake <samples>  writes data-analytics/visuals/sets/<set>.js

greenhouse: a wooden greenhouse full of plants, where rows grow.   pottingshed: the workshop next door, where data is cleaned.
plantshop: the front of a Fern & Field shop, for the questions of the business.   The middle (x -5.5..5.5, y -3.5..1.6) stays empty.
"""
_picture = picture
def picture(kind, path, w=2240, h=1440):
    if kind not in ('gravel', 'brick'): return _picture(kind, path, w, h)
    r = random.Random(57); im = Image.new('RGB', (w, h), (184, 152, 112)); d = ImageDraw.Draw(im)
    if kind == 'gravel':
        for i in range(70000):
            x, y = r.randrange(w), r.randrange(h); g = r.randint(-20, 18); a = r.randint(4, 9); d.ellipse((x, y, x+a, y+a*.8), fill=(188+g, 157+g, 117+g))
        for x0, x1 in ((330, w-330), ):          # a wooden walk in the middle
            for i, y in enumerate(range(250, h-150, 66)):
                t = r.choice([(190, 142, 92), (178, 130, 80), (199, 153, 103)]); j = r.randint(-6, 6); d.rectangle((x0, y, x1, y+60), fill=tuple(v+j for v in t))
                for g in range(5): yy = y+8+g*11; d.line((x0+4, yy, x1-4, yy+r.randint(-3, 3)), fill=tuple(v+j-9 for v in t), width=2)
                for x in (x0+26, x1-26): d.ellipse((x-4, y+26, x+4, y+34), fill=(110, 82, 56))
    else:
        for row in range(-1, h//54+2):
            for i in range(-1, w//112+2):
                x = i*112+(row % 2)*56; y = row*54; j = r.randint(-10, 10); t = r.choice([(188, 122, 86), (178, 112, 78), (198, 134, 96), (170, 104, 74)]); d.rounded_rectangle((x+3, y+3, x+109, y+51), 6, fill=tuple(v+j for v in t))
    im.save(path)

SKY = 0xf0d6a0
def pane(x, w, z, h, y=4.12): box((w, .04, h), (x, y, z), mat(SKY, .8, 0, .3), .005)
def glasshouse(c='oak', base=.95):
    pane(0, 14.2, 3.1, 5.4, 4.42)
    for x, w, h, cc in ((-5.4, 3.6, 1.0, 0xa3a860), (-1.9, 3.2, .7, 0x929a58), (1.7, 3.6, .95, 0xa3a860), (5.5, 3.0, .75, 0x929a58)): cyl(w/2, .03, (x, 4.38, 1.1), mat(cc, .9, 0, .25), (90, 0, 0), b=0); bpy.context.scene.objects[-1].scale = (1, h*1.2, 1)
    box((14.3, .34, base), (0, 4.1, base/2), mat(0xb9704c, .95), .04)
    for r in range(4):
        for i in range(24): box((.55, .05, .17), (-6.9+i*.6+(r % 2)*.3, 3.92, .16+r*.21), mat([0xc27a54, 0xb46a48, 0xcb8760][(i*7+r*3) % 3], .95), .01)
    box((14.3, .56, .1), (0, 3.98, base+.05), W(c), .03)
    for i in range(9): box((.12, .2, 4.4), (-7+i*1.75, 4.02, base+2.2), W(c, 'z'), .02)
    for z in (2.55, 4.1): box((14.2, .1, .08), (0, 4.02, z), W(c), .015)
    box((14.4, .3, .22), (0, 4.0, 5.36), W('walnut'), .04)
def side_glass(c='oak'):    # the left wall: bricks below, a wooden frame above, open to the sun
    box((.3, 8.6, .95), (-7.15, -.15, .475), mat(0xb9704c, .95), .04); box((.5, 8.7, .1), (-7.1, -.15, 1.0), W(c, 'y'), .03)
    for i in range(6): box((.18, .12, 4.3), (-7.1, -4.3+i*1.68, 3.15), W(c, 'z'), .02)
    for z in (2.55, 5.3): box((.12, 8.6, .1), (-7.1, -.15, z), W(c, 'y'), .02)
def bench(x, y, w, d=.95, z=.92, c='pale'):
    n = int(w/.24); [box((.2, d, .07), (x-w/2+.12+i*w/n, y, z), W(c, 'y'), .015) for i in range(n)]
    for e in (-1, 1): box((w, .07, .14), (x, y+e*(d/2-.06), z-.09), W('oak'), .02); [box((.12, .12, z-.05), (x+q*(w/2-.15), y+e*(d/2-.1), z/2-.02), W('walnut', 'z'), .02) for q in (-1, 1)]
def seedling(x, y, z, s=.3, pot='clay', c='leaf', k=0):
    lathe([(0, 0), (0, 0), (.3*s, 0), (.42*s, .62*s), (.42*s, .62*s), (.36*s, .62*s), (.34*s, .5*s), (0, .5*s)], (x, y, z), mat(pot, .85), 14)
    for i in range(5): a = i*1.257+k; leaf(s*1.0, s*.34, (x, y, z+.5*s), mat(c if i % 2 else 'leaf2', .65), a, .75+.25*(i % 2), .5)
def fern(x, y, z, s=1, n=16, seed=1, c='leaf'):
    q = random.Random(seed)
    for i in range(n): leaf(s*(.75+.4*q.random()), s*.17, (x, y, z), mat(c if i % 3 else 'leaf2', .65), i*2.4+q.random()*.4, .5+q.random()*.8, .8+.4*q.random())
def hanging(x, y, z, s=.7, c='persimmon', seed=1): tube([(x, y, z), (x, y, 5.35)], .012, mat('dark')); lathe([(0, 0), (0, 0), (.16*s, .02*s), (.3*s, .3*s), (.3*s, .3*s), (.26*s, .3*s)], (x, y, z-.3*s), mat(c, .8), 20); fern(x, y, z-.02, s, 14, seed)
def tomato(x, y, h=2.6, seed=1):
    q = random.Random(seed); tube([(x, y, 0), (x, y, h+.2)], .03, W('pale', 'z')); tube([(x+.05*math.sin(i*1.3), y+.05*math.cos(i*1.3), i*h/12) for i in range(13)], .035, mat('leaf2'))
    for i in range(17): a = i*2.2; leaf(.55, .26, (x, y, .35+i*(h-.5)/17), mat('leaf' if i % 3 else 'leaf2', .7), a, .35, .7)
    for i in range(9): a = i*2.4+1; ball(.085, (x+.24*math.cos(a), y-.06+.2*math.sin(a), .6+i*(h-1)/9), mat(['persimmon', 'mustard', 'persimmon'][i % 3], .4), n=12)

def greenhouse():
    with group('floor'): floor('gravel')
    with group('shell'):
        slab(0x7a5a3c); glasshouse(); side_glass()
        for x in (-4.55, 0, 4.55): bench(x, 3.3, 3.7)
        for i in range(4): box((14.2, .09, .12), (0, 3.95-i*.55, 5.42+i*.16), W('oak'), .02)     # the first beams of the roof
        for i in range(7): tube([(-6.9+i*2.3, 4.0, 5.4), (-6.9+i*2.3, 2.2, 6.0)], .06, W('oak', 'y'))
    with group('props'):
        pots = ['clay', 'teal', 'mustard', 'rose', 'lake', 'clay', 'plum']
        for b, x0 in enumerate((-4.55, 0, 4.55)):
            for r in range(2):
                for i in range(7): seedling(x0-1.55+i*.52, 3.06+r*.44, .96, .3+.03*((i*5+r+b) % 4), pots[(i+r*3+b*2) % 7], 'leaf', i+r)
        for i, (x, c) in enumerate(((-5.9, 'persimmon'), (-3.4, 'teal'), (-1.0, 'mustard'), (1.5, 'rose'), (3.9, 'lake'), (6.2, 'persimmon'))): hanging(x, 3.45, 3.75+.3*(i % 2), .78, c, i+2)
        for i, (x, y) in enumerate(((-6.45, 2.35), (-6.5, 1.35), (6.55, 2.3), (6.6, 1.3))): lathe([(0, 0), (0, 0), (.28, 0), (.36, .5), (.36, .5), (.3, .5)], (x, y, 0), mat(['clay', 'teal', 'mustard', 'clay'][i], .85)); tomato(x, y, 2.3-.25*(i % 2), i+1)
        plant(-6.4, -4.25, 0, 1.35, 'teal', 15, 4); plant(6.4, -4.25, 0, 1.25, 'persimmon', 15, 6); plant(-6.6, -.6, 0, .95, 'mustard', 12, 8)
        for i in range(3): lathe([(.22+.012*i, 0), (.3, .4), (.3, .4), (.32, .4), (.32, .46), (.29, .46)], (6.45, -.7, .1*i), mat('clay', .85), 24)
        for x, z, k in ((-2.28, .55, 1), (2.28, .55, 0)):
            box((.72, .5, .5), (x, 3.3, .27), W('pale'), .02); [ball(.12, (x-.2+.2*(j % 3), 3.2+.15*(j//3), .54), mat('persimmon' if k else 'moss', .6), n=12) for j in range(6)]
    lamp(-2.3, .7, c='mustard', top=6.2); lamp(2.3, .7, c='teal', top=6.2)

def pottingshed():
    with group('floor'): floor('planks')
    with group('shell'):
        slab(); back_wall(0xcf9f72); panelling('pale', 5.3, .5); window_wall(0xc9966a)
        box((8.4, 1.15, .14), (.4, 3.15, 1.12), W('oak'), .05)
        for x in (-3.5, .4, 4.3): box((.5, .95, 1.05), (x, 3.2, .53), W('walnut', 'z'), .04)
        box((8.0, .9, .08), (.4, 3.2, .34), W('pale'), .03)
        shelf(-1.7, 2.75, 4.0); shelf(-1.7, 3.85, 4.0); box((3.3, .1, 2.2), (3.0, 3.88, 3.1), mat('teal', .8), .04)
    with group('props'):
        for i in range(8): seedling(-3.45+i*.5, 3.72, 2.8, .32+.03*(i % 3), COL[(i*3) % 8], 'leaf', i)
        for i in range(7): jar(-3.4+i*.56, 3.72, 3.9, COL[(i*5+1) % 8], .44, .17)
        st = mat('steel', .4, .4)
        for i, c in enumerate(('persimmon', 'mustard', 'rose')):      # trowel, fork, rake
            x = 1.9+i*.6; tube([(x, 3.78, 3.3), (x, 3.78, 3.9)], .05, W('oak', 'z')); tube([(x, 3.78, 2.95), (x, 3.78, 3.3)], .025, st)
            if i == 0: ball(.17, (x, 3.78, 2.72), st, (.8, .25, 1.5), 16)
            else: box((.36, .05, .05), (x, 3.78, 2.95), st, .01); [tube([(x-.15+j*.1, 3.78, 2.95), (x-.15+j*.1, 3.78, 2.6)], .018, st) for j in range(4)]
        tube([(4.05, 3.78, 3.1+.0), (3.85, 3.78, 3.6), (4.2, 3.78, 3.75), (4.4, 3.78, 3.3), (4.15, 3.78, 2.7), (3.9, 3.78, 3.0)], .05, mat('moss', .6)); text('POTTING SHED', .24, (3.0, 3.8, 4.42), mat('walnut', .8), ext=.02)
        for i in range(4): x = -3.0+i*.05; lathe([(.2, 0), (.28, .36), (.28, .36), (.3, .36), (.3, .42), (.27, .42)], (-3.0, 3.1, 1.2+i*.11), mat('clay', .85), 24)
        lathe([(0, 0), (0, 0), (.42, 0), (.5, .22), (.5, .22), (.46, .22), (.4, .05)], (-1.7, 3.1, 1.2), W('oak'), 30); ball(.4, (-1.7, 3.1, 1.32), mat('soil', .95), (1, 1, .4))
        for i in range(5): seedling(.0+i*.42, 3.1, 1.2, .3, ['clay', 'teal', 'mustard', 'rose', 'lake'][i], 'leaf', i)
        box((.7, .5, .04), (2.9, 3.0, 1.21), mat('cream', .9), .01, (0, 0, 8)); [box((.4, .02, .005), (2.9, 3.1-.09*j, 1.235), W('walnut'), 0, (0, 0, 8)) for j in range(4)]; plant(3.95, 3.2, 1.19, .72, 'persimmon', 12, 5)
        for i, c in enumerate((0xb7976a, 0xc7a676, 0xa98a62)): lathe([(0, 0), (0, 0), (.38, 0), (.45, .2), (.4, .62), (.22, .8), (.28, .95), (0, .85)], (-1.6+i*1.0, 3.1, .38), mat(c, .95), 24, ); bpy.context.scene.objects[-1].scale = (.8, .8, .75)
        crate(2.3, 3.1, .38, .85); crate(6.1, 2.6, 0, 1.2, rot=8); crate(6.15, 2.5, .76, .85, 'oak', -10); seedling(6.1, 2.5, 1.3, .45, 'teal', 'leaf', 2)
        plant(-6.35, 3.1, 0, 1.4, 'mustard', 14, 7); plant(6.4, -4.25, 0, 1.2, 'rose', 14, 9); lathe([(0, 0), (0, 0), (.4, .1), (.5, .75), (.5, .75), (.44, .75), (.36, .15)], (-6.3, -4.2, 0), mat('teal', .7)); [tube([(-6.3+.1*i, -4.2, .1), (-6.5+.18*i, -4.3+.1*i, 1.5+.1*i)], .05, W('pale', 'z')) for i in range(4)]
    lamp(-2.2, .8, c='persimmon'); lamp(2.2, .8, c='mustard')

def plantshop():
    with group('floor'): floor('brick')
    with group('shell'):
        slab(0x6d5138); box((14.3, .3, 5.4), (0, 4.15, 2.7), mat(0x2f6d68, .85), .05)
        for i in range(29): box((.03, .04, 5.2), (-7+i*.5, 3.99, 2.7), mat(0x295f5b, .85), .01)
        for x in (-4.2, 4.2):
            box((4.6, .16, 2.9), (x, 3.95, 2.0), W('oak'), .04); box((4.3, .1, 2.6), (x, 3.9, 2.0), mat(0xf0cd8a, .6, 0, .36), .01)
            for k in (-1, 1): box((.08, .1, 2.6), (x+k*.72, 3.82, 2.0), W('oak', 'z'), .01)
            box((4.7, .7, .14), (x, 3.72, .62), W('walnut'), .03); box((4.5, .5, .5), (x, 3.85, .3), W('oak'), .04)
            for i in range(11): box((.42, 1.0, .06), (x-2.2+i*.44, 3.45, 3.72), mat(['persimmon', 'cream'][i % 2], .85), .02, (26, 0, 0))
        box((1.9, .16, 3.2), (0, 3.95, 1.6), W('oak'), .04); [box((.8, .1, 2.0), (e*.44, 3.86, 1.95), mat(0xf0cd8a, .6, 0, .36), .02) for e in (-1, 1)]; [ball(.06, (e*.1, 3.78, 1.2), mat('brass', .3, .6)) for e in (-1, 1)]
        box((8.2, .2, .86), (0, 3.86, 4.62), W('walnut'), .05); text('FERN & FIELD', .56, (0, 3.74, 4.6), mat('cream', .7), ext=.02)
        box((14.2, .8, .1), (0, 2.75, .05), mat(0xc2a077, .9), .03)
    with group('props'):
        for x in (-4.2, 4.2):
            for i in range(8): seedling(x-1.95+i*.55, 3.62, .7, .42+.05*((i*3) % 3), COL[(i*3+int(x)) % 8], 'leaf', i)
            for i in range(3): hanging(x-1.4+i*1.4, 3.74, 2.85, .5, COL[(i+int(x)) % 8], i+3)
        for e in (-1, 1): lathe([(0, 0), (0, 0), (.3, 0), (.38, .6), (.38, .6), (.33, .6)], (e*1.5, 3.2, .1), mat('mustard', .7)); tube([(e*1.5, 3.2, .5), (e*1.5, 3.2, 1.5)], .05, W('walnut', 'z')); ball(.46, (e*1.5, 3.2, 1.75), mat('leaf2', .9), n=22)
        for x, r in ((-6.3, 8), (6.3, -8)): bench(x, 2.0, 1.3, .7, .55, 'oak'); [seedling(x-.4+i*.4, 2.0, .6, .42, COL[(i*2+3) % 8], 'leaf', i) for i in range(3)]
        plant(-6.4, -4.25, 0, 1.3, 'persimmon', 14, 4); plant(6.4, -4.25, 0, 1.3, 'mustard', 14, 6)
        tube([(-6.9+i*.46, 3.2, 5.25-.22*math.sin(i*math.pi/6)**2) for i in range(31)], .012, mat('dark')); [ball(.07, (-6.9+i*.92, 3.2, 5.2-.2*math.sin(i*math.pi/3)**2), mat(0xffd98a, .5, 0, 4), n=10) for i in range(16)]
