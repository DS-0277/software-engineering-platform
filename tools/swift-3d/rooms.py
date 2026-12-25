"""The rooms of the Swift course's 3D labs: Swift Harbour, its quay and its boathouse.

Run them through the Kotlin course's room builder, which brings the modelling kit and the light baking:

  python tools/kotlin-3d/sets.py <harbour|quay|boathouse> look            a quick picture
  python tools/kotlin-3d/sets.py <harbour|quay|boathouse> bake <samples>  writes swift/visuals/sets/<set>.js

The middle of every room (x -5.5..5.5, y -3.5..1.6) stays empty: that is where the labs act. In the harbour the
middle is water, so boats float there; on the quay and in the boathouse it is a wooden deck.
"""
_picture = picture
def picture(kind, path, w=2240, h=1440):
    if kind not in ('water', 'deck', 'boards'): return _picture(kind, path, w, h)
    r = random.Random(12)
    if kind == 'water':
        yy, xx = np.mgrid[0:h, 0:w].astype(np.float32); v = np.zeros((h, w), np.float32)
        for i in range(26):                                                          # soft crossing waves
            a = r.uniform(-.5, .5)+(math.pi/2 if i % 5 else 0); f = r.uniform(.012, .05); v += np.sin((xx*math.cos(a)*.45+yy*math.sin(a))*f+r.uniform(0, 6)+1.4*np.sin(xx*.006+i))*r.uniform(.4, 1)
        v = (v-v.min())/(v.max()-v.min()); deep = np.array([58, 122, 138], np.float32); light_ = np.array([122, 178, 176], np.float32)
        im = deep+(light_-deep)*(v[..., None]**1.3); crest = np.clip((v-.72)*6, 0, 1)[..., None]; im = im*(1-crest*.45)+np.array([196, 212, 190], np.float32)*crest*.45
        return Image.fromarray(np.clip(im, 0, 255).astype(np.uint8)).save(path)
    im = Image.new('RGB', (w, h), (110, 82, 56)); d = ImageDraw.Draw(im)
    tones = [(196, 158, 112), (184, 146, 100), (206, 170, 124), (176, 136, 92)] if kind == 'deck' else [(178, 122, 78), (166, 110, 70), (188, 132, 86)]
    a = 88 if kind == 'deck' else 74
    for i in range(-1, w//a+2):                                                      # boards that run towards the viewer
        y = -r.randint(0, 500)
        while y < h:
            L = r.randint(560, 900); t = r.choice(tones); j = r.randint(-6, 6); x = i*a; d.rectangle((x+2, y+2, x+a-3, y+L-3), fill=tuple(v+j for v in t))
            for g in range(5): q = x+10+g*(a-18)//5+r.randint(-3, 3); d.line((q, y+6, q+r.randint(-4, 4), y+L-8), fill=tuple(v+j-10 for v in t), width=2)
            for e in (14, L-18): [d.ellipse((x+c-4, y+e-4, x+c+4, y+e+4), fill=(112, 84, 60)) for c in (18, a-20)]
            y += L
    im.save(path)

def water_strip(y0, y1, z=-.02):                                                     # water behind a quay, modelled as gentle waves
    n, k = 60, 10; vs = [(-7+14*i/n, y0+(y1-y0)*j/k, z+.05*math.sin(i*.9+j*1.3)+.03*math.sin(i*.37-j*2.1)) for j in range(k+1) for i in range(n+1)]
    me = bpy.data.meshes.new('w'); me.from_pydata(vs, [], [(j*(n+1)+i, j*(n+1)+i+1, (j+1)*(n+1)+i+1, (j+1)*(n+1)+i) for j in range(k) for i in range(n)]); me.polygons.foreach_set('use_smooth', [True]*len(me.polygons)); link(bpy.data.objects.new('w', me), mat(0x5b9aa4, .35))
def bollard(x, y, z=0, c='dark'): lathe([(0, 0), (0, 0), (.2, 0), (.2, .05), (.12, .1), (.11, .34), (.19, .42), (.19, .5), (.1, .55), (0, .55)], (x, y, z), mat(c, .5))
def life_ring(x, y, z, r=.3, c='persimmon'):
    for i in range(4): tube([(x+r*math.cos(a), y, z+r*math.sin(a)) for a in [i*math.pi/2+k*math.pi/16 for k in range(5)]], .075, mat(c, .7)); tube([(x+r*math.cos(a), y, z+r*math.sin(a)) for a in [i*math.pi/2+math.pi/4+k*math.pi/16 for k in range(5)]], .08, mat('cream', .7))
def hut(x, y, w, h, c, roof, z=0, sign=None):
    box((w, 1.1, h), (x, y, z+h/2), mat(c, .9), .04); n = int(w/.24)
    for i in range(n): box((.02, .03, h), (x-w/2+w/n*(i+.5), y-.56, z+h/2), mat(c, .95), .004)
    me = bpy.data.meshes.new('r'); v = [(x+px, y+d, z+h+pz) for d in (-.72, .72) for px, pz in ((-w/2-.18, -.06), (w/2+.18, -.06), (0, w*.42))]; me.from_pydata(v, [], [(0, 1, 2), (5, 4, 3), (0, 3, 4, 1), (1, 4, 5, 2), (2, 5, 3, 0)]); link(bpy.data.objects.new('r', me), mat(roof, .85))
    box((w*.26, .06, h*.62), (x-w*.24, y-.57, z+h*.31), W('walnut', 'z'), .02); box((w*.3, .06, h*.3), (x+w*.2, y-.57, z+h*.58), mat(0xf0c878, .5, 0, .85), .02); box((.03, .08, h*.3), (x+w*.2, y-.58, z+h*.58), W('walnut', 'z'), .005); box((w*.36, .1, .05), (x+w*.2, y-.59, z+h*.41), W('oak'), .01)
    if sign: box((w*.7, .06, .26), (x, y-.6, z+h*.88), W('walnut'), .02); text(sign, .17, (x, y-.64, z+h*.88), mat('cream', .7), ext=.006)
def lighthouse(x, y, z, h=4.6):
    n = 5; r0, r1 = .62, .38
    for i in range(n): a, b_ = r0+(r1-r0)*i/n, r0+(r1-r0)*(i+1)/n; lathe([(0, 0), (0, 0), (a, 0), (a, 0), (b_, h*.72/n), (b_, h*.72/n), (0, h*.72/n)], (x, y, z+h*.72/n*i), mat('persimmon' if i % 2 == 0 else 'cream', .75))
    t = z+h*.72; cyl(.56, .1, (x, y, t), W('walnut')); cyl(.27, .55, (x, y, t+.1), mat(0xffd98a, .4, 0, 2.4)); [tube([(x+.29*math.cos(a), y+.29*math.sin(a), t+.1), (x+.29*math.cos(a), y+.29*math.sin(a), t+.65)], .025, mat('dark', .5)) for a in [k*math.pi/3 for k in range(6)]]
    lathe([(.42, 0), (.42, 0), (.38, .08), (0, .5)], (x, y, t+.64), mat('teal', .6)); ball(.06, (x, y, t+1.16), mat('brass', .4, .5))
    tube([(x+.52*math.cos(a), y+.52*math.sin(a), t+.34) for a in [k*math.pi/8 for k in range(17)]], .018, mat('dark', .5)); box((.3, .1, .62), (x, y-r0+.02, z+.32), W('walnut', 'z'), .03); [box((.14, .08, .2), (x, y-.52+.04*i, z+1.35+i*.75), mat(0xf0c878, .5, 0, .7), .02) for i in range(2)]
def moored(x, y, z, c, L=2.2, mast=True, rot=0, sail='cream'):
    hull = lathe([(0, 0), (0, 0), (.25, .02), (.42, .22), (.46, .42), (.46, .42), (.4, .42), (.34, .24), (0, .2)], (x, y, z), mat(c, .6), n=28); hull.scale = (L/.92, 1, 1); hull.rotation_euler = (0, 0, math.radians(rot))
    if mast: tube([(x, y, z+.2), (x, y, z+2.7)], .04, W('oak', 'z')); me = bpy.data.meshes.new('s'); me.from_pydata([(x+.08, y, z+.75), (x+1.0, y, z+.75), (x+.08, y, z+2.6), (x-.08, y, z+.75), (x-.65, y, z+.75), (x-.08, y, z+2.3)], [], [(0, 1, 2), (3, 5, 4)]); link(bpy.data.objects.new('s', me), mat(sail, .9))
    else: box((L*.34, .5, .5), (x-.1, y, z+.55), W('pale'), .06); box((L*.4, .6, .07), (x-.1, y, z+.83), mat('dark', .6), .03); cyl(.09, .3, (x-.2, y, z+.85), mat('persimmon', .6))
def pile(x, y, h=.9, z=-.3): cyl(.13, h, (x, y, z), W('walnut', 'z'), n=16)
def rope_coil(x, y, z=0, c='oat', r=.24): [tube([(x+(r-.045*k)*math.cos(a), y+(r-.045*k)*math.sin(a), z+.045+.05*(k % 2)) for a in [i*math.pi/7 for i in range(15)]], .04, mat(c, .95)) for k in range(4)]
def lobster_pot(x, y, z=0, s=1, rot=0):
    box((.8*s, .5*s, .06), (x, y, z+.03), W('walnut'), .01, (0, 0, rot))
    for e in (-1, -.33, .33, 1): tube([(x+e*.36*s, y-.23*s, z+.03), (x+e*.36*s, y-.2*s, z+.32*s), (x+e*.36*s, y, z+.45*s), (x+e*.36*s, y+.2*s, z+.32*s), (x+e*.36*s, y+.23*s, z+.03)], .022, W('oak'))
    for q, h in ((-.24, .2), (-.18, .34), (0, .45), (.18, .34), (.24, .2)): tube([(x-.38*s, y+q*s, z+h*s), (x+.38*s, y+q*s, z+h*s)], .012, mat('teal', .9))

def harbour():
    with group('floor'): floor('water')
    with group('shell'):
        slab(0x4c6f78)
        box((14.2, 1.9, .5), (0, 3.15, .12), mat(0xa48a6c, .95), .05)                 # stone quay with a wooden edge
        for i in range(27): box((.5, .06, .2), (-6.8+i*.525, 2.18, .08+.2*(i % 2)*.0), mat(R.choice([0x8f7558, 0x9d8263, 0xb0967a]), .95), .03)
        for i in range(40): box((.33, .5, .08), (-6.85+i*.352, 2.4, .4), W('pale' if i % 3 else 'oak', 'y'), .02)
        for x, w, h, c, rf, t in ((-5.9, 1.9, 2.5, 0xb5523a, 'dark', 'FISH'), (-3.85, 1.9, 3.0, 0xd6a94e, 'clay', 'HARBOUR'), (-1.75, 1.9, 2.4, 0x4f8580, 'plum', 'TEA'), (.35, 1.9, 2.8, 0xc98a6a, 'teal', 'ROPES'), (2.4, 1.8, 2.5, 0x6f8fa8, 'clay', 'MAPS')): hut(x, 3.6, w, h, c, rf, .36, t)
        lighthouse(5.7, 3.3, .36, 5.2)
        for e in (-1, 1): box((.7, 6.2, .22), (e*6.75, -1.3, .02), mat(0xa48a6c, .95), .05); [box((.62, .34, .07), (e*6.72, 1.5-i*.37, .16), W('pale' if i % 3 else 'oak'), .02) for i in range(17)]
    with group('props'):
        for x in (-5.2, -2.6, 0, 2.6, 4.7): bollard(x, 2.42, .43, 'dark')
        for y in (-3.6, -1.4, .8): bollard(-6.7, y, .18, 'persimmon'); bollard(6.7, y, .18, 'persimmon')
        for x, y in ((-6.25, -4.25), (6.25, -4.25), (-6.25, 1.7), (6.25, 1.7)): pile(x, y, 1.2)
        rope_coil(-4.4, 2.7, .44); rope_coil(1.4, 2.75, .44, 'mustard'); lobster_pot(3.7, 2.75, .44); lobster_pot(3.75, 2.75, .9, .8, 10)
        [cyl(.2, .48, (x, 2.85, .43), W(c, 'z')) for x, c in ((-1.0, 'oak'), (-.55, 'walnut'))]; [cyl(.21, .04, (x, 2.85, z), mat('dark', .5)) for x in (-1.0, -.55) for z in (.53, .78)]
        plant(-3.2, 2.85, .43, .75, 'clay', 12, 2); plant(4.65, 3.0, .43, .8, 'teal', 12, 5); life_ring(-4.75, 2.98, 1.25, .2); life_ring(1.45, 2.98, 1.2, .2, 'teal')
        wire = lambda x: 3.95-.35*math.cos(((x+7) % 2.4-1.2)*1.31)
        tube([(-6.8+i*.3, 2.95, wire(-6.8+i*.3)) for i in range(36)], .012, mat('dark'))
        for i in range(30):
            x = -6.6+i*.35; me = bpy.data.meshes.new('b'); me.from_pydata([(-.12, 0, 0), (.12, 0, 0), (0, 0, -.27)], [], [(0, 1, 2)]); place(link(bpy.data.objects.new('b', me), mat(COL[i % 7], .8)), (x, 2.94, wire(x)), (0, 0, 0))
        for x in (-4.88, 3.4): tube([(x, 2.55, .4), (x, 2.55, 2.7)], .05, mat('dark', .5)); lathe([(.05, .2), (.13, .18), (.24, 0), (.26, 0), (.26, 0)], (x, 2.55, 2.66), mat('teal', .5)); ball(.1, (x, 2.55, 2.68), mat(0xffdf9e, .5, 0, 5)); light('POINT', (x, 2.4, 2.55), (0, 0, 0), 20, (1, .78, .48), .12)

def quay():
    with group('floor'): floor('deck')
    with group('shell'):
        slab(0x4c6f78); water_strip(2.35, 4.24, .09)
        box((14.2, .26, .34), (0, 2.22, .1), W('walnut'), .04)
        for i in range(12): pile(-6.6+i*1.2, 2.45, .75, -.3)
        box((14.3, .3, .5), (0, 4.22, .2), mat(0x8f7d63, .95), .05)                    # breakwater
        for i in range(30): ball(.24+.12*R.random(), (-6.9+i*.48, 4.15+R.random()*.1, .32+.12*R.random()), mat(R.choice([0x9d8a70, 0x8a775d, 0xb09a7c]), .95), (1.2, .7, .8), 12)
    with group('props'):
        moored(-4.6, 3.2, -.05, 'persimmon', 2.5, True, 4, 0xe0b878); moored(-.6, 3.25, -.05, 'teal', 2.6, False, -3); moored(3.1, 3.2, -.05, 'mustard', 2.4, True, 5, 0xd98a72)
        for x in (-5.6, -3.2, -.8, 1.6, 4.0): bollard(x, 1.98, 0, 'dark')
        for a, b_ in ((-5.6, -4.9), (-3.2, -3.9), (-.8, -1.2), (1.6, 2.4), (4.0, 3.7)): tube([(a, 1.98, .4), ((a+b_)/2, 2.4, .2), (b_, 2.95, .36)], .022, mat('oat', .95))
        # a crane at the right, sheds and barrels at the sides
        lighthouse(6.3, 3.5, .25, 4.4)
        box((3.4, .1, .5), (0, 2.12, 1.75), mat('lake', .6), .05); text('SWIFT HARBOUR', .32, (0, 2.05, 1.75), mat('cream', .7), ext=.012); [box((.09, .09, 1.75), (e*1.5, 2.16, .87), W('walnut', 'z'), .02) for e in (-1, 1)]
        crate(-6.35, 1.2, 0, 1.0, rot=8); crate(-6.3, 1.2, .62, .7, 'oak', -12); crate(-6.4, -4.1, 0, .9, 'oak', 14)
        [cyl(.27, .72, (x, y, 0), W(c, 'z')) for x, y, c in ((6.45, 1.1, 'oak'), (5.95, 1.35, 'walnut'), (6.45, .5, 'pale'))]; [cyl(.28, .05, (x, y, z), mat('dark', .6)) for x, y in ((6.45, 1.1), (5.95, 1.35), (6.45, .5)) for z in (.16, .5)]
        rope_coil(5.6, -4.3, 0, 'mustard', .32); rope_coil(-5.3, -4.4, 0, 'oat', .3); lobster_pot(6.35, -4.0, 0, 1.0, 20); lobster_pot(6.35, -4.0, .46, .8, 5); plant(-6.45, 0, 0, 1.0, 'clay', 13, 4); plant(6.5, -2.9, 0, 1.0, 'teal', 13, 7)
        for x in (-6.1, 5.2):
            tube([(x, 1.85, 0), (x, 1.85, 2.5)], .05, mat('dark', .5)); lathe([(.05, .2), (.13, .18), (.24, 0), (.26, 0), (.26, 0)], (x, 1.85, 2.46), mat('persimmon', .5)); ball(.1, (x, 1.85, 2.48), mat(0xffdf9e, .5, 0, 5)); light('POINT', (x, 1.7, 2.35), (0, 0, 0), 20, (1, .78, .48), .12); life_ring(x, 1.74, 1.35, .2)

def boathouse():
    with group('floor'): floor('boards')
    with group('shell'):
        slab(); 
        # back wall with a wide gate to the water
        for x, w in ((-5.35, 3.6), (5.35, 3.6)):
            box((w, .3, 5.6), (x, 4.15, 2.8), mat(0xa9543c, .9), .03); n = 10; [box((.03, .06, 5.5), (x-w/2+w/n*(i+.5), 3.99, 2.75), mat(0x8c4230, .95), .005) for i in range(n)]
        box((7.2, .3, 1.7), (0, 4.15, 4.75), mat(0xa9543c, .9), .03); [box((.03, .06, 1.6), (-3.4+i*.36, 3.99, 4.75), mat(0x8c4230, .95), .005) for i in range(20)]
        box((7.1, .06, 3.95), (0, 4.25, 1.95), mat(0xe9bf85, .8, 0, .3), 0)          # warm evening sky
        for i, (c, h, z) in enumerate(((0x8fa58c, .5, 1.75), (0x6d8f86, .35, 1.55))): [ball(1.3, (-3.2+k*1.7+i*.8, 4.24, z-.4), mat(c, .95, 0, .12), (1, .02, h), 20) for k in range(5) if abs(-3.2+k*1.7+i*.8) < 3.5]
        box((7.1, .04, 1.45), (0, 4.2, .7), mat(0x6fa7ab, .6, 0, .2), 0); [box((R.uniform(.3, .9), .02, .035), (R.uniform(-3, 3), 4.17, .2+i*.11), mat(0xf0d9a8, .6, 0, .5), .004) for i in range(11)]
        for e in (-1, 1): box((.24, .4, 4.1), (e*3.6, 4.02, 2.05), W('oak', 'z'), .03)
        box((7.6, .42, .28), (0, 4.02, 4.0), W('oak'), .04)
        window_wall(0xa9543c)
        for x in (-6.7, -2.3, 2.3, 6.7): box((.26, .3, 1.6), (x, 3.85, 4.8), W('oak', 'z'), .03)
        box((14.2, .32, .34), (0, 3.8, 5.55), W('walnut'), .05)
        box((3.0, .95, .13), (5.2, 3.1, 1.12), W('oak'), .05); [box((.6, .8, 1.05), (x, 3.1, .53), W('walnut', 'z'), .04) for x in (4.1, 6.3)]; box((3.0, .06, 1.5), (5.2, 3.94, 2.4), W('pale'), .03)
    with group('props'):
        box((3.0, .1, .56), (0, 3.78, 4.72), mat('lake', .65), .06); text('BOATHOUSE', .34, (0, 3.7, 4.72), mat('cream', .7), ext=.012)
        moored(0, 3.35, .28, 'teal', 3.0, False); [box((.16, 1.0, .3), (e*.85, 3.35, .15), W('walnut', 'y'), .03) for e in (-1, 1)]
        for i in range(4): x = -6.5+i*.32; tube([(x, 3.86, .2), (x, 3.86, 3.0)], .035, W('oak', 'z')); box((.2, .05, .7), (x, 3.86, 3.2), mat(['persimmon', 'cream', 'teal', 'mustard'][i], .7), .02)
        life_ring(-4.55, 3.86, 2.5, .34); life_ring(-4.55, 3.86, 1.5, .34, 'lake')
        st = mat('steel', .35, .5)
        for i, c in enumerate(['persimmon', 'teal', 'mustard']): x = 4.1+i*.32; tube([(x, 3.86, 2.0), (x, 3.86, 2.45)], .045, mat(c, .5)); tube([(x, 3.86, 2.45), (x, 3.86, 2.85)], .022, st)
        tube([(5.15, 3.86, 1.9), (5.15, 3.86, 2.8)], .05, W('oak', 'z')); box((.5, .16, .18), (5.15, 3.86, 2.86), mat('dark', .4, .4), .04); box((.8, .04, .34), (5.95, 3.86, 2.3), st, .01, (0, 12, 0)); box((.28, .1, .34), (6.4, 3.85, 2.2), mat('persimmon', .5), .05)
        for i in range(4): cyl(.16, .34, (4.1+i*.4, 3.2, 1.19), mat(COL[(i*3+1) % 7], .5)); cyl(.17, .04, (4.1+i*.4, 3.2, 1.53), st)
        crate(6.2, 3.05, 1.19, .55, 'oak', 8); rope_coil(5.8, 2.9, 1.19, 'mustard', .18)
        crate(6.25, 1.6, 0, 1.1, rot=9); crate(6.2, 1.6, .68, .75, 'oak', -12); rope_coil(-6.3, 2.2, 0, 'oat', .36); lobster_pot(-6.3, -4.1, 0, 1.05, 18); lobster_pot(-6.3, -4.1, .48, .85, 0); plant(6.4, -4.0, 0, 1.15, 'mustard', 14, 6); plant(-5.6, 2.75, 0, .95, 'clay', 12, 3)
        anchor_x = 6.45; tube([(anchor_x, -2.6, .2), (anchor_x, -2.6, 1.3)], .06, mat('dark', .5)); tube([(anchor_x-.42, -2.6, .55), (anchor_x-.3, -2.6, .24), (anchor_x, -2.6, .1), (anchor_x+.3, -2.6, .24), (anchor_x+.42, -2.6, .55)], .06, mat('dark', .5)); box((.6, .07, .07), (anchor_x, -2.6, 1.12), W('oak'), .02)
    lamp(-2.2, .8, c='teal'); lamp(2.2, .8, c='persimmon')
