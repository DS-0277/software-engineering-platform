"""The harbour of the DevOps course: the rooms of its 3D labs.

  python tools/kotlin-3d/sets.py <dock|bay|watchroom> look            a quick picture
  python tools/kotlin-3d/sets.py <dock|bay|watchroom> bake <samples>  writes devops/visuals/sets/<set>.js

dock: the container quay with cranes and the café's warehouse.   bay: calm water with a control tower and a lighthouse.
watchroom: inside the tower, with windows on the harbour.        The middle (x -5.5..5.5, y -3.5..1.6) stays empty.
"""
_picture = picture
def picture(kind, path, w=2240, h=1440):
    if kind not in ('deck', 'water'): return _picture(kind, path, w, h)
    r = random.Random(33); im = Image.new('RGB', (w, h), (110, 80, 54)); d = ImageDraw.Draw(im)
    if kind == 'deck':
        tones = [(176, 132, 88), (166, 122, 80), (188, 144, 98), (158, 114, 74)]
        for i in range(0, w, 74):
            y = -r.randint(0, 500)
            while y < h:
                L = r.randint(520, 940); t = r.choice(tones); j = r.randint(-6, 6); d.rectangle((i+2, y+2, i+72, y+L-2), fill=tuple(v+j for v in t))
                for g in range(5): x = i+10+g*13; d.line((x, y+6, x+r.randint(-3, 3), y+L-8), fill=tuple(v+j-10 for v in t), width=2)
                for x in (i+14, i+60): d.ellipse((x-3, y+14, x+3, y+20), fill=(96, 74, 54)); d.ellipse((x-3, y+L-22, x+3, y+L-16), fill=(96, 74, 54))
                y += L
        for y in (250, h-190):
            for x in range(40, w-40, 118): d.polygon([(x, y), (x+66, y), (x+46, y+30), (x-20, y+30)], fill=(214, 164, 74))
    else:
        for y in range(h):
            f = y/h; d.line((0, y, w, y), fill=(int(110+34*f), int(152+26*f), int(150+16*f)))
        for i in range(5200):
            x, y = r.randrange(w), r.randrange(h); L = r.randint(18, 90); g = r.randint(-9, 13); c = (122+g, 164+g, 160+g); d.arc((x, y-7, x+L, y+7), 200, 340, fill=c, width=3)
        for i in range(520):
            x, y = r.randrange(w), r.randrange(h); L = r.randint(20, 60); d.arc((x, y-6, x+L, y+6), 200, 340, fill=(190, 212, 200), width=3)
    im.save(path)

CC = [0xc9622f, 0x1f7f78, 0xd59a22, 0xb85a6e, 0x3f78a8, 0x66883a, 0x7d4f7b]
def container(x, y, z, c, L=1.9, rot=0):
    box((L, .78, .78), (x, y, z+.39), mat(c, .6), .02, (0, 0, rot))
    if not rot:
        n = int(L/.17); [box((.05, .82, .66), (x-L/2+.12+i*(L-.24)/n, y, z+.39), mat(c, .7), .01) for i in range(n+1)]
        for a in (-1, 1): box((.07, .84, .8), (x+a*(L/2-.02), y, z+.39), mat('dark', .6), .01)
def gantry(x, y, h=4.2, c='mustard'):
    for e in (-1, 1): box((.16, .16, h), (x+e*1.15, y, h/2), mat(c, .6), .03); box((.13, .13, 1.2), (x+e*1.15, y-.0, h*.45), mat(c, .6), .02, (0, 0, 0)); box((.5, .3, .12), (x+e*1.15, y, .06), mat('dark'), .03)
    box((3.4, .24, .24), (x, y, h), mat(c, .6), .03); box((2.3, .1, .1), (x, y, h*.72), mat(c, .6), .02); box((.5, .36, .34), (x+.35, y, h-.32), mat('dark', .6), .04); tube([(x+.35, y, h-.45), (x+.35, y, h-1.5)], .02, mat('dark'))
def sea(y0=2.1): box((14.3, 2.3, .16), (0, y0+1.05, -.02), mat(0x7ba8a2, .25), .02); [tube([(x, y0+k*.42+.15*math.sin(x), .07), (x+.5, y0+k*.42+.05, .075), (x+.95, y0+k*.42+.16, .07)], .012, mat(0xc2d8cc, .5)) for k in range(1, 5) for x in [-6.6+(i*2.3+k*.9) % 13 for i in range(6)]]
def light_house(x, y, h=3.6):
    lathe([(0, 0), (0, 0), (.95, 0), (.9, .18), (.6, .3), (0, .3)], (x, y, 0), mat(0x9a8468, .95)); r0, r1 = .5, .32
    for i in range(5): a, b = r0+(r1-r0)*i/5, r0+(r1-r0)*(i+1)/5; lathe([(a, 0), (a, 0), (b, h*.74/5), (b, h*.74/5)], (x, y, .28+i*h*.74/5), mat('cream' if i % 2 else 'persimmon', .7))
    z = .28+h*.74; cyl(.46, .07, (x, y, z), W('walnut')); cyl(.24, .46, (x, y, z+.07), mat(0xffdf9e, .4, 0, 4)); [tube([(x+.25*math.cos(k), y+.25*math.sin(k), z+.07), (x+.25*math.cos(k), y+.25*math.sin(k), z+.54)], .018, mat('dark')) for k in [i*math.pi/3 for i in range(6)]]
    lathe([(.36, 0), (.36, 0), (.2, .2), (0, .32)], (x, y, z+.53), mat('teal', .6)); light('POINT', (x, y-.5, z+.3), (0, 0, 0), 30, (1, .8, .5), .2)
def bollards(xs, y): [lathe([(0, 0), (0, 0), (.13, 0), (.1, .1), (.09, .26), (.16, .32), (.15, .4), (0, .43)], (x, y, 0), mat('dark', .5)) for x in xs]
def lamp_pole(x, y, c='teal'):
    tube([(x, y, 0), (x, y, 2.5)], .05, mat('dark', .5)); lathe([(.05, .2), (.14, .18), (.28, 0), (.3, 0), (.3, 0)], (x, y, 2.46), mat(c, .5)); ball(.11, (x, y, 2.48), mat(0xffdf9e, .5, 0, 5)); light('POINT', (x, y-.1, 2.3), (0, 0, 0), 20, (1, .78, .48), .12)

def dock():
    with group('floor'): floor('deck')
    with group('shell'):
        slab(); sea(1.95); box((14.2, .22, .16), (0, 2.02, .07), W('walnut'), .04)
        box((4.6, 1.5, 2.3), (-4.5, 3.35, 1.2), mat(0xb9674a, .9), .05); [box((4.6, .03, .025), (-4.5, 2.585, .3+i*.25), mat(0x9d5239, .95), .004) for i in range(9)]
        me = bpy.data.meshes.new('r'); v = [(-4.5+px, y_, 2.3+pz) for y_ in (2.4, 4.25) for px, pz in ((-2.5, 0), (2.5, 0), (0, 1.15))]; me.from_pydata(v, [], [(0, 1, 2), (5, 4, 3), (0, 3, 4, 1), (1, 4, 5, 2), (2, 5, 3, 0)]); link(bpy.data.objects.new('r', me), mat(0x4e7f7a, .85))
        box((1.5, .1, 1.6), (-4.5, 2.56, .85), W('walnut', 'z'), .03); [box((.62, .06, .7), (-4.5+e*.36, 2.5, 1.15), mat(0xf0c878, .5, 0, .9), .02) for e in (-1, 1)]; [box((.8, .1, .7), (-4.5+e*1.55, 2.56, 1.2), mat(0xf0c878, .5, 0, .8), .02) for e in (-1, 1)]
        box((3.1, .1, .42), (-4.5, 2.5, 2.02), mat('walnut', .7), .04); text('HARBOUR CAFE', .27, (-4.5, 2.43, 2.02), mat('cream', .7), ext=.01)
        light_house(6.1, 3.3, 3.9); gantry(1.9, 2.9, 4.4)
    with group('props'):
        for x, y, z, c in ((-.8, 3.4, .06, 0), (-.8, 3.4, .84, 2), (-.8, 3.4, 1.62, 1), (4.0, 3.5, .06, 4), (4.0, 3.5, .84, 3), (1.9, 3.0, .06, 5), (1.9, 3.0, .84, 6)): container(x, y, z, CC[c])
        bollards((-6.7, -2.3, 2.4, 6.7), 2.1); lamp_pole(-6.85, 1.9, 'mustard'); lamp_pole(6.75, 1.8, 'persimmon')
        crate(-6.35, .9, 0, .9, rot=9); crate(-6.4, .9, .56, .6, 'oak', -10); crate(6.4, .3, 0, .85, 'oak', -8); crate(6.4, -4.2, 0, .95, rot=12)
        for x, y, c in ((-6.5, -4.2, 'teal'), (-5.85, -4.45, 'mustard')): cyl(.3, .78, (x, y, 0), mat(c, .6), b=.04); [cyl(.315, .05, (x, y, z), mat('dark', .5), b=.01) for z in (.16, .56)]
        [tube([(6.35+(.34-i*.02)*math.cos(a), -2.3+(.34-i*.02)*math.sin(a), .05+i*.055) for a in [k*math.pi/10 for k in range(20)]], .035, mat(0xcaa777, .9), cyc=True) for i in range(4)]

def bay():
    with group('floor'): floor('water')
    with group('shell'):
        box((14.5, 9.6, .5), (0, -.55, -.27), mat(0x5f8f8b, .6), .12)
        for x, y, a, b, h in ((-5.0, 3.7, 2.6, .8, .5), (5.6, 3.7, 1.6, .75, .5), (.4, 3.95, 2.4, .5, .26)): lathe([(0, 0), (0, 0), (1, 0), (.95, .3), (.7, .72), (.3, .95), (0, 1)], (x, y, -.02), mat(0x8c9a5a, .95)); bpy.context.scene.objects[-1].scale = (a, b, h)
        light_house(6.0, 3.3, 4.0)
        lathe([(0, 0), (0, 0), (1.25, 0), (1.15, .22), (.8, .32), (0, .32)], (-4.4, 3.1, 0), mat(0x9a8468, .95))                       # the control tower
        box((.9, .9, 2.6), (-4.4, 3.1, 1.55), W('oak', 'z'), .05); [box((.96, .96, .07), (-4.4, 3.1, z), W('walnut'), .02) for z in (.6, 1.4, 2.2)]; box((.34, .06, .8), (-4.4, 2.63, .72), W('walnut', 'z'), .02)
        lathe([(0, 0), (.6, 0), (.95, .3), (.95, .3), (.95, .36), (0, .36)], (-4.4, 3.1, 2.8), W('walnut'), n=8); cyl(.84, .62, (-4.4, 3.1, 3.14), mat(0xf0c878, .4, 0, 1.0), n=8, b=.01)
        for k in range(8): a = k*math.pi/4+math.pi/8; tube([(-4.4+.88*math.cos(a), 3.1+.88*math.sin(a), 3.14), (-4.4+.88*math.cos(a), 3.1+.88*math.sin(a), 3.78)], .035, W('walnut', 'z'))
        lathe([(1.12, 0), (1.12, 0), (1.05, .08), (.1, .5), (0, .5)], (-4.4, 3.1, 3.76), mat('persimmon', .7), n=8); tube([(-4.4, 3.1, 4.2), (-4.4, 3.1, 5.1)], .025, mat('dark')); box((.5, .02, .26), (-4.14, 3.1, 4.94), mat('teal', .7), .01); light('POINT', (-4.4, 2.0, 3.5), (0, 0, 0), 24, (1, .8, .5), .3)
    with group('props'):
        for i, (x, h) in enumerate(((-6.6, 1.5), (-6.1, 1.9), (-2.95, 1.4), (4.6, 1.3), (6.95, 1.7))): tree(x, 3.7, h, ['leaf', 0x8c9a3e, 0xc98a2e][i % 3], .42, i+3)
        for x, y in ((-6.6, 1.5), (6.6, 1.2), (-6.7, -4.3), (6.7, -4.3)): lathe([(0, 0), (0, 0), (.24, 0), (.28, .12), (.16, .4), (.07, .66), (0, .7)], (x, y, -.02), mat(['persimmon', 'mustard'][int(x > 0)], .6)); ball(.07, (x, y, .72), mat(0xffdf9e, .5, 0, 3))
        box((2.6, .34, .1), (-1.9, 3.1, .2), W('pale'), .02); [cyl(.06, .4, (-3.0+i*.75, 3.1, -.1), W('walnut', 'z')) for i in range(4)]
        for x, c in ((1.2, 'teal'), (2.6, 'rose')): lathe([(0, 0), (0, 0), (.5, 0), (.62, .3), (.6, .32), (0, .26)], (x, 3.0, .0), mat(c, .6)); bpy.context.scene.objects[-1].scale = (1, .45, 1); tube([(x, 3.0, .2), (x, 3.0, 1.5)], .025, W('walnut', 'z')); me = bpy.data.meshes.new('s'); me.from_pydata([(x+.04, 3.0, .45), (x+.62, 3.0, .45), (x+.04, 3.0, 1.45)], [], [(0, 1, 2)]); link(bpy.data.objects.new('s', me), mat('cream', .8))

def watchroom():
    with group('floor'): floor('planks')
    with group('shell'):
        slab(); c = 0xcf9f72; box((14.3, .3, 1.25), (0, 4.15, .62), mat(c, .9), .05); box((14.3, .3, .9), (0, 4.15, 5.15), mat(c, .9), .05); panelling(0x8a5a3c, 1.2)
        box((14.2, .05, 3.6), (0, 4.45, 2.95), mat(0xe6c795, .9, 0, .55), .01); box((14.2, .06, 1.0), (0, 4.38, 1.6), mat(0x7ba8a2, .5, 0, .35), .01)
        for x, w, h, cc in ((-5.6, 1.1, .5, 0x9b7a52), (-3.9, .7, .8, 0x8c5f46), (3.3, .9, .6, 0xa5794f), (5.4, 1.4, .45, 0x7f8f5a)): box((w, .04, h), (x, 4.35, 2.05+h/2), mat(cc, .9, 0, .15), .01)
        box((.16, .04, 1.3), (1.6, 4.34, 2.7), mat('cream', .8, 0, .2), .01); box((.26, .04, .2), (1.6, 4.33, 3.4), mat('persimmon', .8, 0, .3), .01)
        for x in (-7.0, -4.65, -2.3, 0, 2.3, 4.65, 7.0): box((.2, .34, 3.6), (x, 4.05, 2.95), W('oak', 'z'), .03)
        for z in (1.25, 4.7): box((14.3, .42, .16), (0, 4.02, z), W('walnut'), .03)
    with group('props'):
        for x, m in ((-5.7, 'teal'), (5.7, 'plum')):                                   # wall desks with dials
            box((2.0, .8, .1), (x, 3.35, .95), W('oak'), .03); [box((.1, .6, .9), (x+e*.85, 3.35, .45), W('walnut', 'z'), .02) for e in (-1, 1)]; box((1.8, .2, .62), (x, 3.55, 1.35), mat(m, .6), .05, (-12, 0, 0))
            for k in range(3): cyl(.2, .05, (x-.56+k*.56, 3.4, 1.36), mat('cream', .7), (78, 0, 0), b=.01); box((.02, .02, .15), (x-.56+k*.56+.03, 3.34, 1.42), mat('persimmon'), .002, (-12, 25*(k-1), 0))
        plant(6.5, 1.6, 0, 1.1, 'mustard', 14, 4); plant(-6.55, 1.4, 0, 1.0, 'clay', 12, 8)
        cyl(.5, .1, (0, 3.92, 5.12), W('walnut'), (90, 0, 0)); cyl(.42, .03, (0, 3.82, 5.12), mat('cream', .7), (90, 0, 0), b=0); box((.045, .02, .3), (0, 3.78, 5.24), mat('dark'), .005); box((.045, .02, .22), (.09, 3.78, 5.14), mat('dark'), .005, (0, 70, 0))
        tube([(3.4, 3.0, 0), (3.4, 3.0, 1.2)], .04, mat('dark')); [tube([(3.4, 3.0, .7), (3.4+.4*math.cos(a), 3.0+.4*math.sin(a), 0)], .025, W('walnut', 'z')) for a in (0, 2.1, 4.2)]; cyl(.1, .9, (3.2, 2.7, 1.1), mat('brass', .35, .6), (70, 0, -25)); cyl(.13, .22, (3.52, 3.42, 1.42), mat('dark', .5), (70, 0, -25))
    lamp(-2.6, .6, c='teal'); lamp(2.6, .6, c='mustard')
