"""The model railway of the Computer Networking course: the rooms of its 3D labs.

  python tools/kotlin-3d/sets.py <layout|signalroom|depotyard> look            a quick picture
  python tools/kotlin-3d/sets.py <layout|signalroom|depotyard> bake <samples>  writes computer-networking/visuals/sets/<set>.js

layout: the wooden railway on its table in the attic, with hills, a tunnel and a small town.
signalroom: inside a signal box, with windows, clocks and the lever frame.   depotyard: brick engine sheds at the edge of town.
The middle (x -5.5..5.5, y -3.5..1.6) stays empty.
"""
_picture = picture
def picture(kind, path, w=2240, h=1440):
    if kind not in ('felt', 'ballast'): return _picture(kind, path, w, h)
    r = random.Random(21); base = (142, 146, 88) if kind == 'felt' else (171, 142, 107); im = Image.new('RGB', (w, h), base); d = ImageDraw.Draw(im)
    if kind == 'felt':
        for i in range(60):          # softer and darker patches of flock
            x, y, a = r.randrange(w), r.randrange(h), r.randint(90, 300); g = r.randint(-9, 9); d.ellipse((x-a, y-a*.6, x+a, y+a*.6), fill=(142+g, 146+g, 88+g//2))
        from PIL import ImageFilter; im = im.filter(ImageFilter.GaussianBlur(60)); d = ImageDraw.Draw(im)
        for i in range(60000):
            x, y = r.randrange(w), r.randrange(h); g = r.randint(-15, 15); d.ellipse((x, y, x+r.randint(2, 6), y+r.randint(2, 5)), fill=(142+g, 147+g, 88+g//2))
        for i in range(260): x, y = r.randrange(w), r.randrange(h); d.ellipse((x, y, x+7, y+7), fill=r.choice([(222, 178, 90), (206, 120, 96), (218, 196, 160)]))
        e = 46; [d.rectangle(b, fill=(158, 108, 64)) for b in ((0, 0, w, e), (0, h-e, w, h), (0, 0, e, h), (w-e, 0, w, h))]
        for i in range(500): y = r.choice([r.randint(0, e), r.randint(h-e, h)]); x = r.randrange(w); d.line((x, y, x+r.randint(60, 300), y), fill=(146+r.randint(-8, 8), 98, 58), width=2)
    else:
        for i in range(90000):
            x, y = r.randrange(w), r.randrange(h); g = r.randint(-22, 20); a = r.randint(4, 9); d.ellipse((x, y, x+a, y+a*.8), fill=(172+g, 143+g, 108+g))
    im.save(path)

def arch(x, w, h, y=3.98, bg=0xf0c878, glow=.38, fr='walnut'):
    r = w/2; box((w, .08, h-r), (x, y, (h-r)/2), mat(bg, .6, 0, glow), .01); cyl(r, .08, (x, y+.06, h-r), mat(bg, .6, 0, glow), (90, 0, 0), b=0)
    tube([(x-r, y-.06, 0), (x-r, y-.06, h-r)], .06, W(fr, 'z')); tube([(x+r, y-.06, 0), (x+r, y-.06, h-r)], .06, W(fr, 'z'))
    tube([(x+r*math.cos(a*math.pi/12), y-.06, h-r+r*math.sin(a*math.pi/12)) for a in range(13)], .06, W(fr)); tube([(x, y-.05, 0), (x, y-.05, h)], .03, W(fr, 'z')); box((w, .06, .06), (x, y-.05, h-r), W(fr), .01)
def wall_clock(x, z, r=.6, y=3.95):
    cyl(r, .12, (x, y, z), W('walnut'), (90, 0, 0)); cyl(r*.85, .03, (x, y-.11, z), mat('cream', .7), (90, 0, 0), b=0)
    for i in range(12): a = i*math.pi/6; box((.03, .02, .1), (x+r*.7*math.sin(a), y-.15, z+r*.7*math.cos(a)), mat('dark'), .004, (0, math.degrees(a), 0))
    box((.05, .02, r*.5), (x+.08, y-.17, z+r*.2), mat('persimmon', .5), .005, (0, 25, 0)); box((.04, .02, r*.62), (x-.16, y-.17, z+.16), mat('dark'), .005, (0, -48, 0))

def hill(x, y, a, b, h, c=0x7f8a4c): lathe([(0, 0), (1, 0), (.96, .2), (.82, .5), (.56, .82), (.28, .97), (0, 1)], (x, y, -.02), mat(c, .95)); bpy.context.scene.objects[-1].scale = (a, b, h)
def fir(x, y, h=1.0, c='leaf2'): cyl(.05*h, .3*h, (x, y, 0), W('walnut', 'z')); [lathe([(0, 0), (.34*h*k, 0), (0, .5*h)], (x, y, z*h), mat(c, .9), 12) for k, z in ((1, .2), (.78, .46), (.54, .72))]
def cottage(x, y, s=.8, c='persimmon', w=0xe0c090, rot=0):
    box((1.1*s, .9*s, .8*s), (x, y, .4*s), mat(w, .9), .02); a, b, z, h = .67*s, .58*s, .8*s, .5*s
    me = bpy.data.meshes.new('r'); me.from_pydata([(x+e*a, y+q, z+v) for e in (-1, 1) for q, v in ((-b, 0), (b, 0), (0, h))], [], [(0, 2, 1), (3, 4, 5), (0, 3, 5, 2), (1, 2, 5, 4), (0, 1, 4, 3)]); link(bpy.data.objects.new('r', me), mat(c, .85))
    box((.22*s, .04, .5*s), (x-.28*s, y-.46*s, .26*s), W('walnut', 'z'), .01); box((.32*s, .04, .28*s), (x+.2*s, y-.46*s, .48*s), mat(0xf6cf7c, .5, 0, 1.0), .01); box((.15*s, .15*s, .4*s), (x+.3*s, y, 1.2*s), mat(0xb9674a, .9), .01)
def rails(x0, x1, y):
    n = int((x1-x0)/.26); [box((.12, .74, .05), (x0+i*.26, y, .03), W('walnut', 'y'), .01) for i in range(n+1)]; [box((x1-x0, .05, .07), ((x0+x1)/2, y+e*.26, .085), mat('steel', .4, .4), .01) for e in (-1, 1)]
def portal(x, y, s=1.0, flip=1):
    n = 12; [box((.24, .3*s, .22*s), (x, y+.72*s*math.cos(math.pi*i/n), .72*s*math.sin(math.pi*i/n)+.1), mat(0xb09a7c, .95), .02, (90-180*i/n if 0 else 0, 0, 0)) for i in range(n+1)]; box((.1, 1.3*s, .72*s), (x+flip*.12, y, .4*s), mat(0x3b2f27, .95), .01)

def layout():
    with group('floor'): floor('felt')
    with group('shell'):
        slab(); back_wall(0xcfa277); panelling(0x8a5a3c, 1.0)
        for x in (-4.6, 0, 4.6): arch(x, 2.6, 5.0, 3.96, 0xeec583, .42)
        for x in (-2.3, 2.3): box((.34, .4, 5.4), (x, 3.92, 2.7), W('oak', 'z'), .04)
        box((14.2, .34, .3), (0, 3.86, 5.42), W('walnut'), .04)
        hill(-5.9, 3.25, 1.7, .85, 1.7); hill(-3.9, 3.5, 1.5, .55, .95, 0x8f9a55); hill(5.9, 3.3, 1.6, .8, 1.45, 0x8f9a55); hill(4.1, 3.55, 1.3, .5, .75)
        rails(-4.6, 4.7, 2.55); portal(-4.75, 2.55, .72, -1); portal(4.85, 2.55, .72)
        hill(-5.75, 2.6, 1.0, .85, 1.25, 0x7f8a4c); hill(5.85, 2.6, 1.0, .85, 1.1, 0x8a9450)
    with group('props'):
        for x, s, c, w in ((-2.7, .82, 'persimmon', 0xe0c090), (-1.7, .72, 'teal', 0xd6a983), (-.55, .9, 'plum', 0xe0c48e), (.75, .78, 'mustard', 0xcf9c76), (1.75, .84, 'lake', 0xdcb98c), (2.75, .74, 'rose', 0xd8c090)): cottage(x, 3.35, s, c, w)
        box((.42, .42, 1.5), (.15, 3.6, .75), mat(0xc98f63, .9), .02); lathe([(.34, 0), (.34, 0), (0, .8)], (.15, 3.6, 1.5), mat('teal', .8), 4, (0, 0, 45)); cyl(.13, .02, (.15, 3.38, 1.22), mat('cream', .7), (90, 0, 0), b=0)
        for i, (x, y, h) in enumerate(((-6.4, 1.6, 1.25), (-6.0, 1.2, .95), (-6.6, .7, 1.1), (6.3, 1.5, 1.2), (6.65, 1.0, .95), (6.1, .75, .8), (-3.4, 3.05, .7), (3.45, 3.05, .75), (-6.5, -4.4, 1.1), (-6.0, -4.5, .8), (6.4, -4.4, 1.15), (5.9, -4.55, .85), (-6.65, -.9, .8), (6.65, -1.2, .85))): fir(x, y, h, ['leaf2', 'leaf', 0x6f7d3a][i % 3])
        for x, y in ((-6.5, 2.3), (6.6, 2.35)): fir(x, y-.05, .8)
        for x in (-3.9, -1.3, 1.3, 3.9): tube([(x, 2.05, 0), (x, 2.05, 1.0)], .025, W('walnut', 'z')); box((.36, .04, .04), (x, 2.05, .92), W('oak'), .01)
        for i in range(5): ball(.16+.06*R.random(), (-6.7+.25*i, -2.6+.2*(i % 2), .06), mat(['steel', 'oat', 'clay'][i % 3], .9), (1.2, 1, .7), 12)
        jar(6.35, -2.7, 0, 'persimmon', .55, .22); jar(6.75, -2.95, 0, 'teal', .42, .18); [tube([(6.35+.04*k, -2.7, .5), (6.32+.09*k, -2.72, 1.05)], .018, W('pale', 'z')) for k in (-1, 0, 1)]
    lamp(-2.3, .7, c='persimmon'); lamp(2.3, .7, c='teal')

def signalroom():
    with group('floor'): floor('planks')
    with group('shell'):
        slab(); c = 0xc99468; box((14.3, .3, 1.5), (0, 4.15, .75), mat(c, .9), .05); box((14.3, .3, .8), (0, 4.15, 5.2), mat(c, .9), .05); panelling(0x2f6d68, 1.35)
        box((14.2, .05, 3.6), (0, 4.5, 3.1), mat(0xecc98f, .9, 0, .5), .01)
        for x, w, h, cc in ((-5.7, 3.4, .8, 0x9aa060), (-2.2, 3.0, .55, 0x8c9552), (1.6, 3.6, .75, 0x9aa060), (5.4, 3.0, .6, 0x8c9552)): cyl(w/2, .03, (x, 4.44, 1.5), mat(cc, .9, 0, .2), (90, 0, 0), b=0); bpy.context.scene.objects[-1].scale = (1, h*1.1, 1)
        for x, cc in ((-3.9, 0xb9674a), (3.4, 0xcf9c5a), (4.3, 0xa96a55)): box((.5, .03, .5), (x, 4.42, 2.15), mat(cc, .9, 0, .2), .01)
        for x in (-7.0, -4.2, -1.4, 1.4, 4.2, 7.0): box((.18, .34, 3.5), (x, 4.05, 3.1), W('oak', 'z'), .03)
        for z in (1.48, 4.82): box((14.3, .42, .16), (0, 4.02, z), W('walnut'), .03)
        box((14.2, .08, .08), (0, 4.02, 3.3), W('oak'), .02)
    with group('props'):
        for x, m in ((-5.55, 'teal'), (5.55, 'persimmon')):
            box((2.2, .8, .1), (x, 3.3, 1.0), W('oak'), .03); [box((.1, .6, .95), (x+e*.95, 3.3, .48), W('walnut', 'z'), .02) for e in (-1, 1)]
        for k in range(4): box((.34, .3, .5), (-6.25+k*.46, 3.4, 1.3), W('walnut', 'z'), .03); cyl(.1, .03, (-6.25+k*.46, 3.24, 1.4), mat('cream', .7), (90, 0, 0), b=0); ball(.05, (-6.25+k*.46, 3.4, 1.6), mat('brass', .35, .5))
        books(4.75, 3.35, 1.05, 7); box((.5, .36, .04), (6.15, 3.2, 1.07), mat('cream', .9), .005, (0, 0, 12)); lathe([(.05, .25), (.14, .23), (.24, 0), (.26, 0), (.26, 0)], (6.45, 3.4, 1.55), mat('teal', .5)); tube([(6.45, 3.4, 1.05), (6.45, 3.4, 1.7)], .02, br_ := mat('brass', .35, .5))
        box((5.0, .5, .5), (0, 3.45, .25), W('walnut'), .04)                                  # the lever frame
        for k in range(12): x = -2.2+k*.4; a = .16 if k % 3 else -.1; tube([(x, 3.45, .5), (x, 3.45+a, 1.35)], .03, mat('steel', .4, .3)); tube([(x, 3.45+a*.7, 1.1), (x, 3.45+a*1.05, 1.45)], .05, mat(COL[k % 7], .5))
        wall_clock(0, 5.2, .36, 3.98); [(tube([(x, 3.9, 5.2), (x, 3.9, 4.9)], .02, mat('dark')), lathe([(0, .16), (.1, .14), (.17, 0), (.19, -.03)], (x, 3.9, 4.75), mat('brass', .35, .5))) for x in (-.9, .9)]
        plant(-6.55, 1.3, 0, 1.05, 'mustard', 14, 4); plant(6.55, 1.3, 0, 1.0, 'clay', 13, 8); crate(6.4, -4.2, 0, .85, 'oak', 10); crate(-6.4, -4.2, 0, .8, 'pale', -8)
    lamp(-2.7, .7, c='mustard'); lamp(2.7, .7, c='persimmon')

def depotyard():
    with group('floor'): floor('ballast')
    with group('shell'):
        slab(0x6d5138)
        for x, w, c, roof in ((-4.75, 4.4, 0xb9674a, 0x4e7f7a), (0, 4.6, 0xc07a56, 0x6b4a36), (4.75, 4.4, 0xb9674a, 0x4e7f7a)):
            box((w, 1.6, 2.5), (x, 3.3, 1.25), mat(c, .92), .04); me = bpy.data.meshes.new('r'); me.from_pydata([(x+px, y_, 2.5+pz) for y_ in (2.35, 4.2) for px, pz in ((-w/2-.12, 0), (w/2+.12, 0), (0, 1.1))], [], [(0, 1, 2), (5, 4, 3), (0, 3, 4, 1), (1, 4, 5, 2), (2, 5, 3, 0)]); link(bpy.data.objects.new('r', me), mat(roof, .85))
            for e in (-1, 1): bx = x+e*w*.24; box((1.3, .1, 1.35), (bx, 2.48, .68), mat(0x3b2f27, .9), .01); cyl(.65, .1, (bx, 2.524, 1.35), mat(0x3b2f27, .9), (90, 0, 0), b=0); tube([(bx+.7*math.cos(a), 2.47, 1.35+.7*math.sin(a)) for a in [i*math.pi/10 for i in range(11)]], .07, mat(0x9d5239, .9)); ball(.07, (bx, 2.44, 1.75), mat(0xffdf9e, .4, 0, 4))
            cyl(.32, .05, (x, 2.38, 2.95), mat(0xf6cf7c, .5, 0, .9), (90, 0, 0), b=0); [box((w, .02, .02), (x, 2.495, .3+i*.28), mat(0x9d5239, .95), .003) for i in range(8)]
        fence(-6.9, 6.9, 4.15, 1.2, 'oak')
    with group('props'):
        for x in (-6.75, 6.75): tube([(x, 1.7, 0), (x, 1.7, 2.6)], .05, mat('dark', .5)); lathe([(.05, .2), (.14, .18), (.28, 0), (.3, 0), (.3, 0)], (x, 1.7, 2.56), mat('teal', .5)); ball(.1, (x, 1.7, 2.58), mat(0xffdf9e, .5, 0, 5)); light('POINT', (x, 1.6, 2.4), (0, 0, 0), 20, (1, .78, .48), .12)
        crate(-6.35, .6, 0, .9, rot=9); crate(-6.4, .6, .56, .6, 'oak', -10); crate(6.4, .3, 0, .85, 'oak', -8)
        for x, y, c in ((-6.5, -4.2, 'teal'), (-5.85, -4.45, 'mustard'), (6.5, -4.3, 'persimmon')): cyl(.3, .78, (x, y, 0), mat(c, .6), b=.04); [cyl(.315, .05, (x, y, z), mat('dark', .5), b=.01) for z in (.16, .56)]
        for i in range(6): box((.18, 1.2, .12), (5.75+(i % 3)*.2, -4.3, .06+.12*(i//3)), W('walnut', 'y'), .02)
        for x, h, k, c in ((-7.0+.3, 3.8, 3, 'leaf'), (-2.35, 4.4, 5, 0x7f9a3e), (2.35, 4.3, 8, 0xc98a2e), (6.7, 3.9, 11, 'leaf')): tree(x, 4.6, h, c, .9, k)
