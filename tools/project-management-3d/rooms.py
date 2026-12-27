"""The building site and the project room of the Project Management course: the rooms of its 3D labs.

  python tools/kotlin-3d/sets.py <cafesite|projectroom> look            a quick picture
  python tools/kotlin-3d/sets.py <cafesite|projectroom> bake <samples>  writes project-management/visuals/sets/<set>.js

cafesite: the place behind the plant shop where the garden café grows.   projectroom: the wooden room where the team plans, with a wall of cards.
The middle (x -5.5..5.5, y -3.5..1.6) stays empty.
"""
_picture = picture
def picture(kind, path, w=2240, h=1440):
    if kind != 'ground': return _picture(kind, path, w, h)
    r = random.Random(83); im = Image.new('RGB', (w, h), (150, 158, 92)); d = ImageDraw.Draw(im)
    for i in range(60000):
        x, y = r.randrange(w), r.randrange(h); g = r.randint(-18, 18); d.line((x, y, x+r.randint(-4, 4), y-r.randint(5, 12)), fill=(146+g, 156+g, 86+g//2), width=2)
    d.rounded_rectangle((230, 250, w-230, h-130), 60, fill=(190, 152, 106))
    for i in range(42000):
        x, y = r.randrange(236, w-244), r.randrange(256, h-140); g = r.randint(-18, 16); a = r.randint(4, 9); d.ellipse((x, y, x+a, y+a*.8), fill=(192+g, 155+g, 110+g))
    for x0 in (420, 500, 1650, 1730):        # the tracks of a digger
        for y in range(262, h-150, 26): d.rounded_rectangle((x0, y, x0+34, y+13), 4, fill=(166, 128, 86))
    im.save(path)
def hut(x, y, w, c, rot=0): box((w, 1.3, 1.75), (x, y, 1.0), mat(c, .85), .06, (0, 0, rot)); box((w+.2, 1.6, .14), (x, y, 1.95), W('walnut'), .04, (0, 0, rot)); [box((.26, .16, .26), (x+k*w*.36, y, .12), W('oak'), .02) for k in (-1, 1)]

def cafesite():
    with group('floor'): floor('ground')
    with group('shell'):
        slab(0x7a5a3c); box((14.3, .12, 5.4), (0, 4.42, 2.7), mat(0xf0d3a0, .9, 0, .25), .01)
        for x, w, h, cc in ((-5.6, 4.2, 1.6, 0xa3a860), (-1.9, 4.4, 1.1, 0x929a58), (2.2, 4.4, 1.5, 0xa3a860), (5.9, 3.8, 1.2, 0x929a58)): cyl(w/2, .03, (x, 4.34, 1.0), mat(cc, .95, 0, .12), (90, 0, 0), b=0); bpy.context.scene.objects[-1].scale = (1, h, 1)
        fence(-6.9, 6.7, 4.0, 1.25, 'pale')
        for i in range(9): box((.12, .1, 1.1), (-6.95, -3.9+i*.95, .55), W('pale', 'z'), .03)
        for z in (.4, .85): box((.07, 8.0, .1), (-6.98, -.1, z), W('oak', 'y'), .02)
    with group('props'):
        hut(-5.2, 3.0, 2.6, 'teal'); box((.62, .06, 1.25), (-5.85, 2.32, .78), W('oak', 'z'), .03); box((.9, .06, .6), (-4.75, 2.32, 1.2), mat(0xf0c878, .5, 0, .8), .03); text('SITE OFFICE', .2, (-5.2, 2.27, 1.7), mat('cream', .7), ext=.01)
        tree(-2.4, 3.6, 3.7, 'leaf', 1.2, 4); tree(6.3, 3.3, 3.2, 'leaf2', 1.0, 7); tree(3.9, 3.8, 2.5, 'leaf', .8, 9)
        box((2.8, .1, 1.5), (.9, 3.7, 1.55), W('oak'), .05); box((2.56, .08, 1.26), (.9, 3.64, 1.55), mat('cream', .9), .02); [box((.12, .12, 1.7), (.9+k*1.15, 3.76, .8), W('walnut', 'z'), .03) for k in (-1, 1)]
        text('GARDEN CAFÉ', .3, (.9, 3.58, 1.86), mat('persimmon', .7), ext=.01); text('opens here soon', .19, (.9, 3.58, 1.5), mat('walnut', .7), ext=.008); [ball(.07, (-.0+i*.45, 3.58, 1.16), mat(COL[i], .7), (1, .4, 1), 12) for i in range(5)]
        for i in range(5): box((2.1, .24, .1), (4.7+.02*(i % 2), 2.6+.27*(i % 3), .07+.11*(i//3)), W(['pale', 'oak'][i % 2]), .02)
        for r in range(3):
            for i in range(5-r): box((.36, .2, .15), (5.4+i*.38+r*.19, 1.6, .09+r*.16), mat([0xc27a54, 0xb46a48, 0xcb8760][(i+r) % 3], .95), .02)
        plant(-6.3, -4.25, 0, 1.2, 'mustard', 14, 4); plant(6.4, -4.25, 0, 1.25, 'persimmon', 14, 6)
        for i in range(16): x = -6.7+i*.9; ball(.09, (x, 3.86, 1.5+.12*math.sin(i*1.9)), mat(COL[i % 7], .7), (1, .3, 1.2), 10)

def projectroom():
    with group('floor'): floor('planks')
    with group('shell'):
        slab(); back_wall(0xd2a477); panelling('pale', 1.5, .42); window_wall(0xcb9b6e)
        box((7.6, .1, 3.0), (.6, 3.9, 3.35), mat(0xc79a62, .95), .03)           # the cork wall
        for k in (-1, 1): box((.14, .16, 3.2), (.6+k*3.8, 3.88, 3.35), W('oak', 'z'), .03); box((7.7, .16, .14), (.6, 3.88, 3.35+k*1.55), W('oak'), .03)
        rug('teal', 'oat')
    with group('props'):
        q = random.Random(12)
        for c in range(4):
            box((1.6, .02, .3), (-2.2+c*1.88, 3.83, 4.55), mat(['lake', 'mustard', 'plum', 'moss'][c], .8), .01)
            for i in range([4, 3, 2, 5][c]): box((.62, .02, .42), (-2.55+c*1.88+(i % 2)*.72, 3.82, 4.05-(i//2)*.56), mat(COL[(i*3+c) % 7] if i % 2 else 'cream', .85), .008, (0, q.uniform(-4, 4), 0))
        shelf(5.75, 3.5, 1.7); books(5.0, 3.72, 3.55, 9); shelf(5.75, 2.5, 1.7); [jar(5.15+i*.42, 3.72, 2.55, COL[i+1], .42, .15) for i in range(4)]
        box((2.0, .8, .1), (5.6, 3.1, .95), W('oak'), .03); [box((.1, .1, .9), (5.6+k*.85, 3.1, .45), W('walnut', 'z'), .02) for k in (-1, 1)]; box((1.1, .7, .03), (5.45, 3.05, 1.02), mat(0x8fb4c0, .9), .01, (0, 0, 6)); [box((.8-.2*i, .02, .01), (5.45, 2.9+i*.13, 1.045), mat('cream', .8), 0, (0, 0, 6)) for i in range(3)]
        plant(-6.35, 3.1, 0, 1.45, 'persimmon', 15, 3); plant(6.4, -4.2, 0, 1.2, 'mustard', 14, 8); plant(-6.4, -4.2, 0, 1.1, 'rose', 13, 5)
        cyl(.34, .05, (-4.6, 3.86, 4.3), mat('cream', .7), (90, 0, 0), b=.01); lathe([(.34, 0), (.42, 0), (.42, .1), (.34, .1)], (-4.6, 3.9, 4.3), W('walnut'), 36, (90, 0, 0)); box((.04, .03, .24), (-4.6, 3.79, 4.4), mat('dark'), .005); box((.18, .03, .04), (-4.52, 3.79, 4.3), mat('persimmon'), .005)
    lamp(-2.2, .8, c='mustard'); lamp(2.2, .8, c='persimmon')
