"""The rooms of the Kotlin course's 3D labs, modelled and lit in Blender.

  python sets.py <workshop|post|study|garden|town> look            a quick picture (out/look-<set>.png)
  python sets.py <workshop|post|study|garden|town> bake <samples>  bakes the light, writes kotlin/visuals/sets/<set>.js
  <station|yard|hall>                              the Dart course's rooms, from tools/dart-3d/rooms.py
  <harbour|quay|boathouse>                         the Swift course's rooms, from tools/swift-3d/rooms.py
  <layout|signalroom|depotyard>                    the model railway of Computer Networking, from tools/networking-3d/rooms.py
  <greenhouse|pottingshed|plantshop>               the greenhouse of Data Analytics, from tools/data-analytics-3d/rooms.py
  <trialgarden|seedlab|weather>                    the trial garden of Data Science, from tools/data-science-3d/rooms.py
  <cafesite|projectroom>                           the building site of Project Management, from tools/project-management-3d/rooms.py
  <phases|testhall>                                the workshop of the SDLC course, from tools/sdlc-3d/rooms.py
  <joinery>                                        the carpenter's workshop of Agentic Coding, from tools/agentic-coding-3d/rooms.py
  <bikeshop>                                       the bicycle workshop of Building AI Agents, from tools/building-ai-agents-3d/rooms.py
  <square|depot|townmap>                           Parcel Town, for Data Structures & Algorithms, from tools/dsa-3d/rooms.py

Needs: pip install bpy numpy opencv-python-headless pillow. OUT (env) is a scratch folder.
The middle of every room (x -5.5..5.5, y -3.5..1.6) stays empty: that is where the labs act.
"""
import os, sys, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *
from PIL import Image, ImageDraw
SET, MODE = sys.argv[1], sys.argv[2]
OUT = os.environ.get('OUT', '/tmp/kotlin-3d'); os.makedirs(OUT, exist_ok=True)
s = reset(); W = lambda c, a='x', r=.55: mat(c, r, wood=a)
R = random.Random(sum(map(ord, SET)))
COL = ['persimmon', 'teal', 'mustard', 'rose', 'lake', 'moss', 'plum', 'clay']

# ------------------------------------------------------------------ floors (drawn as pictures)
def picture(kind, path, w=2240, h=1440):
    im = Image.new('RGB', (w, h), (96, 64, 40)); d = ImageDraw.Draw(im); r = random.Random(4)
    if kind == 'planks':
        tones = [(190, 142, 92), (178, 130, 80), (199, 153, 103), (170, 121, 74)]
        for row in range(0, h, 62):
            x = -r.randint(0, 400)
            while x < w:
                L = r.randint(420, 760); t = tones[r.randrange(4)]; j = r.randint(-6, 6); d.rectangle((x+1, row+1, x+L-1, row+60), fill=tuple(v+j for v in t))
                for g in range(4): y = row+8+g*14+r.randint(-3, 3); d.line((x+4, y, x+L-6, y+r.randint(-3, 3)), fill=tuple(v+j-9 for v in t), width=2)
                x += L
    elif kind == 'tiles':
        a = 118
        for i in range(-1, w//a+2):
            for k in range(-1, h//a+2):
                t = [(200, 150, 104), (222, 190, 140), (181, 108, 74)][(i+k) % 2 if (i*k) % 7 else 2]; j = r.randint(-6, 6)
                d.rounded_rectangle((i*a+2, k*a+2, i*a+a-2, k*a+a-2), 8, fill=tuple(v+j for v in t))
    elif kind == 'check':
        a = 156
        for i in range(-1, w//a+2):
            for k in range(-1, h//a+2):
                t = (172, 120, 78) if (i+k) % 2 else (206, 164, 112); j = r.randint(-5, 5); d.rectangle((i*a+1, k*a+1, i*a+a-1, k*a+a-1), fill=tuple(v+j for v in t))
                for g in range(6): y = k*a+14+g*24; d.line((i*a+6, y, i*a+a-6, y+r.randint(-3, 3)), fill=tuple(v+j-8 for v in t), width=2)
    elif kind in ('lawn', 'cobbles'):
        d.rectangle((0, 0, w, h), fill=(137, 152, 84) if kind == 'lawn' else (150, 124, 96))
        if kind == 'lawn':
            for i in range(26000):
                x, y = r.randrange(w), r.randrange(h); g = r.randint(-16, 16); d.line((x, y, x+r.randint(-4, 4), y-r.randint(5, 13)), fill=(137+g, 152+g, 84+g//2), width=2)
            for i in range(420):
                x, y = r.randrange(w), r.randrange(h); d.ellipse((x, y, x+7, y+7), fill=r.choice([(226, 190, 96), (214, 128, 120), (226, 205, 170)]))
        cx = (0, w) if kind == 'cobbles' else (300, w-300)
        for row in range(-1, h//58+2):
            for i in range(-1, w//84+2):
                x = i*84+(row % 2)*42; y = row*58
                if kind == 'lawn' and not (x > cx[0] and x < cx[1] and 480 < y < 1130): continue
                j = r.randint(-12, 12); t = r.choice([(196, 168, 130), (184, 152, 116), (205, 180, 142)]); d.rounded_rectangle((x+3, y+3, x+80, y+54), 16, fill=tuple(v+j for v in t))
    im.save(path)
def floor(kind):
    p = f'{OUT}/floor-{SET}.png'; picture(kind, p)
    me = bpy.data.meshes.new('f'); me.from_pydata([(-7, -5, 0), (7, -5, 0), (7, 4, 0), (-7, 4, 0)], [], [(0, 1, 2, 3)]); uv = me.uv_layers.new(name='UVMap')
    for i, c in enumerate([(0, 0), (1, 0), (1, 1), (0, 1)]): uv.data[i].uv = c
    m = bpy.data.materials.new('floor'); m.use_nodes = True; n = m.node_tree; t = n.nodes.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(p)
    n.links.new(t.outputs[0], n.nodes['Principled BSDF'].inputs['Base Color']); link(bpy.data.objects.new('floor', me), m)

# ------------------------------------------------------------------ shared pieces
def slab(c='walnut'): box((14.5, 9.6, .5), (0, -.55, -.26), W(c), .12)
def back_wall(c, h=5.6): box((14.3, .3, h), (0, 4.15, h/2), mat(c, .9), .05)
def panelling(c, h=1.75, step=.34):
    for i in range(int(13.9/step)+1): box((step-.02, .08, h), (-6.85+i*step, 3.97, h/2+.02), W(c, 'z', .6) if c in ('pale', 'oak', 'walnut') else mat(c, .75), .03)
    box((14.1, .16, .1), (0, 3.94, h+.07), W('oak'), .03); box((14.1, .1, .22), (0, 3.96, .12), W('walnut'), .03)
def window_wall(c, arch=False):
    lw = mat(c, .9)
    box((.3, 8.6, 1.5), (-7.15, -.15, .75), lw, .05); box((.3, 8.6, .7), (-7.15, -.15, 5.25), lw, .05); box((.3, 1.3, 3.6), (-7.15, 3.5, 3.2), lw, .05); box((.3, 1.6, 3.6), (-7.15, -3.65, 3.2), lw, .05)
    fr = W('oak', 'y'); box((.42, 6, .16), (-7.1, 0, 1.55), fr, .04); box((.42, 6, .14), (-7.1, 0, 4.86), fr, .04)
    for y in (-2.85, -1.0, .95, 2.85): box((.3, .11, 3.3), (-7.1, y, 3.2), W('oak', 'z'), .03)
    box((.24, 5.8, .08), (-7.1, 0, 3.2), fr, .02)
def shelf(x, z, w, y=3.72, d=.55):
    box((w, d, .1), (x, y, z), W('oak'), .03)
    for dx in (-w/2+.3, w/2-.3): box((.07, d-.1, .07), (x+dx, y+.04, z-.09), mat('brass', .4, .6), .02)
def books(x, y, z, n, lean=True):
    for i in range(n):
        w = .1+R.random()*.09; h = .46+R.random()*.24; box((w, .36, h), (x+w/2, y, z+h/2), mat(R.choice(COL+['walnut', 'oat']), .8), .015); x += w+.012
    return x
def jar(x, y, z, c, h=.5, r=.17): cyl(r, h, (x, y, z), mat(c, .5)); cyl(r*.95, .09, (x, y, z+h), W('walnut'), b=.02); box((r*1.2, .02, h*.35), (x, y-r, z+h*.5), mat('cream', .8), .01)
def lamp(x, y, z=4.05, c='persimmon', top=5.6):
    tube([(x, y, top), (x, y, z+.37)], .018, mat('dark', .6)); lathe([(.05, .33), (.18, .27), (.5, 0), (.54, 0), (.54, 0), (.52, .02), (.2, .3), (.12, .4), (.05, .42)], (x, y, z), mat(c, .5)); ball(.13, (x, y, z+.07), mat(0xffdf9e, .5, 0, 6))
    light('POINT', (x, y, z-.1), (0, 0, 0), 58, (1, .78, .48), .18)
def frame(x, z, w, h, bg, draw=None, y=3.93):
    box((w, .1, h), (x, y, z), W('oak'), .04); box((w-.24, .08, h-.24), (x, y-.04, z), mat(bg, .9), .02)
    if draw: draw(x, y-.09, z)
def rug(c1, c2, w=9.8, y=-1.1, d=3.4):
    box((w, d, .03), (0, y, .015), mat(c1, .98), .01); box((w-.4, d-.35, .034), (0, y, .016), mat(c2, .98), .01)
    for i in range(int(w/.8)): 
        for e in (-1, 1): box((.26, .26, .036), (-w/2+.62+i*.8, y+e*(d/2-.5), .0165), mat(COL[i % 5], .98), .004, (0, 0, 45))
def crate(x, y, z, w=1.0, c='pale', rot=0): box((w, w*.8, w*.62), (x, y, z+w*.31), W(c), .04, (0, 0, rot)); box((w*1.02, w*.12, w*.1), (x, y, z+w*.5), W('oak'), .02, (0, 0, rot))
def tree(x, y, h=3.2, c='leaf', r=1.0, seed=1):
    q = random.Random(seed); tube([(x, y, 0), (x+.05, y, h*.35), (x-.05, y, h*.62)], .13, W('walnut', 'z'))
    for i in range(9): a = i*2.4; ball(r*(.42+.2*q.random()), (x+math.cos(a)*r*.55*(i > 0), y+math.sin(a)*r*.5*(i > 0), h*.68+(q.random()-.3)*r*.9), mat(c if i % 3 else 'leaf2', .85), n=16)
def fence(x0, x1, y, h=1.1, c='pale'):
    n = int((x1-x0)/.42)
    for i in range(n+1): box((.26, .08, h), (x0+i*.42, y, h/2), W(c, 'z'), .05)
    for z in (.35, .8): box((x1-x0+.3, .07, .11), ((x0+x1)/2, y+.07, z), W('oak'), .02)
def shop(x, y, w, h, c, awn, sign, roof='clay'):
    box((w, 1.2, h), (x, y, h/2), mat(c, .9), .05); box((w+.24, 1.5, .18), (x, y, h+.08), W('walnut'), .04)
    v = [(-w/2-.2, 0), (w/2+.2, 0), (0, w*.34)]
    me = bpy.data.meshes.new('r'); me.from_pydata([(p[0], d, p[1]) for d in (-.75, .75) for p in v], [], [(0, 1, 2), (5, 4, 3), (0, 3, 4, 1), (1, 4, 5, 2), (2, 5, 3, 0)]); o = link(bpy.data.objects.new('r', me), mat(roof, .85)); place(o, (x, y, h+.15), (0, 0, 0))
    box((w*.3, .1, 1.5), (x-w*.27, y-.6, .77), W('oak', 'z'), .04); ball(.05, (x-w*.17, y-.68, .8), mat('brass', .3, .6))
    box((w*.46, .1, 1.1), (x+w*.16, y-.6, 1.15), mat(0xf0c878, .5, 0, .9), .04)
    for dx in (0, ): box((w*.5, .14, .1), (x+w*.16, y-.62, .58), W('walnut'), .02); box((.05, .13, 1.1), (x+w*.16, y-.62, 1.15), W('walnut', 'z'), .01)
    n = 7
    for i in range(n): box((w/n-.01, .75, .06), (x-w/2+w/n*(i+.5), y-.9, 2.02), mat(awn if i % 2 else 'oat', .8), .02, (24, 0, 0))
    box((w*.72, .08, .4), (x, y-.64, h-.42), W('walnut'), .04); text(sign, .25, (x, y-.7, h-.42), mat('cream', .7), ext=.008)

# ------------------------------------------------------------------ the rooms
def workshop():
    with group('floor'): floor('planks')
    with group('shell'):
        slab(); back_wall('oat'); panelling(0x7d9275, 1.5); window_wall('oat')
        box((8.6, 1.2, .14), (.6, 3.1, 1.22), W('oak'), .05)                       # bench
        for x in (-3.4, .6, 4.6): box((.9, 1.0, 1.15), (x, 3.15, .58), W('walnut', 'z'), .04); [box((.78, .05, .28), (x, 2.63, .28+k*.34), W('pale'), .03) for k in range(3)]; [ball(.045, (x, 2.58, .28+k*.34), mat('brass', .35, .6)) for k in range(3)]
        box((5.2, .1, 2.3), (.9, 3.95, 2.95), W('pale'), .04)                       # pegboard
        shelf(4.95, 3.2, 2.6); shelf(4.95, 4.25, 2.6)
    with group('props'):
        for i in range(17):
            for k in range(7): cyl(.022, .02, (-1.45+i*.3, 3.9, 2.0+k*.3), mat('walnut', .8), (90, 0, 0), b=0, n=8)
        st = mat('steel', .35, .5)
        for i, c in enumerate(['persimmon', 'teal', 'mustard']):                    # hammer, screwdrivers
            x = -1.1+i*.42; tube([(x, 3.86, 2.3), (x, 3.86, 2.95)], .045, mat(c, .5)); tube([(x, 3.86, 2.95), (x, 3.86, 3.4)], .022, st)
        tube([(.35, 3.86, 2.2), (.35, 3.86, 3.3)], .05, W('oak', 'z')); box((.55, .16, .18), (.35, 3.86, 3.36), mat('dark', .4, .4), .04)
        for i in range(3): x = .95+i*.36; tube([(x, 3.86, 2.3), (x, 3.86, 3.1)], .05, st); tube([(x+.13*math.cos(a*.6+2.2), 3.86, 3.22+.13*math.sin(a*.6+2.2)) for a in range(9)], .045, st)
        me = mat('steel', .4, .5); box((1.1, .04, .42), (2.55, 3.86, 2.5), me, .01, (0, 14, 0)); box((.34, .1, .4), (3.1, 3.85, 2.36), mat('persimmon', .5), .05)
        text('WORKSHOP', .34, (.9, 3.86, 3.86), mat('walnut', .8), ext=.02)
        for i in range(5): jar(3.95+i*.44, 3.72, 3.25, COL[i], .42, .16)
        x = 3.8
        for i in range(4): cyl(.2, .4, (3.95+i*.56, 3.72, 4.3), mat(COL[(i*3+1) % 7], .5)); cyl(.21, .04, (3.95+i*.56, 3.72, 4.7), st)
        box((.7, .5, .3), (-3.1, 2.9, 1.44), mat('lake', .45), .05); box((.16, .7, .34), (-2.8, 2.75, 1.62), st, .03); tube([(-2.5, 2.75, 1.6), (-2.2, 2.75, 1.6)], .035, st)
        crate(-.6, 3.0, 1.29, .8); plant(4.5, 3.2, 1.29, .75, 'rose', 12, 3)
        for i in range(4): cyl(.16, .32, (1.2+i*.4, 3.2, 1.29), mat(COL[i+2], .5)); [tube([(1.2+i*.4+.05*math.cos(k*2), 3.2+.05*math.sin(k*2), 1.5), (1.2+i*.4+.13*math.cos(k*2), 3.2+.1*math.sin(k*2), 1.95+.05*k)], .02, W('oak', 'z')) for k in range(4)]
        for i in range(6): box((.32, .09, 3.6-.2*i), (-6.4+i*.2, 3.55-i*.06, 1.75-.1*i), W(['oak', 'pale', 'walnut'][i % 3], 'z'), .03, (8, 0, 0))
        crate(6.2, 2.4, 0, 1.2, rot=10); crate(6.1, 2.3, .76, .9, 'oak', -12); plant(6.35, -4.2, 0, 1.2, 'teal', 14, 9); lathe([(0, 0), (0, 0), (.36, 0), (.42, .7), (.42, .7), (.36, .7), (.34, .1)], (-6.3, -4.2, 0), mat('mustard', .7))
        for i in range(4): tube([(-6.3+.1*i, -4.2, .1), (-6.5+.18*i, -4.3+.1*i, 1.3+.1*i)], .06, W('pale', 'z'))
    lamp(-2.2, .8, c='mustard'); lamp(2.2, .8, c='teal')

def post():
    with group('floor'): floor('tiles')
    with group('shell'):
        slab(); back_wall(0xd9b48c); panelling(0xb8755a, 1.45); window_wall(0xd9b48c)
        X0, n, m = -2.7, 9, 4                                                      # pigeonholes
        box((n*.72+.2, .5, m*.66+.2), (X0+n*.36-.36+.36, 3.75, 3.2), W('walnut'), .03)
        for i in range(n):
            for k in range(m): box((.62, .12, .56), (X0+.36+i*.72, 3.47, 3.2-(m-1)*.33+k*.66), mat(0x6d4a32, .9), .02)
        for i in range(n+1): box((.08, .5, m*.66), (X0+i*.72, 3.6, 3.2), W('oak', 'z'), .015)
        for k in range(m+1): box((n*.72+.1, .5, .08), (X0+n*.36, 3.6, 3.2-m*.33+k*.66), W('oak'), .015)
        box((7.4, 1.0, 1.1), (.6, 3.2, .56), mat('teal', .7), .05); box((7.7, 1.25, .13), (.6, 3.15, 1.17), W('pale'), .045)
        for i in range(24): box((.27, .06, .9), (-2.85+i*.3, 2.68, .56), mat(0x2d8a83, .7), .03)
    with group('props'):
        for i in range(n):
            for k in range(m):
                x = X0+.36+i*.72; z = 3.2-(m-.5)*.33*1.0-(.165)+k*.66-.02
                q = R.random()
                if q < .4: w = .3+.2*R.random(); h = .22+.2*R.random(); box((w, .3, h), (x, 3.52, z-.06+h/2), W('pale') if q < .15 else mat(R.choice(COL), .7), .03); box((.07, .31, h+.01), (x, 3.52, z-.06+h/2), mat('cream', .7), .005)
                elif q < .75: [box((.4, .3, .03), (x, 3.5, z-.03+j*.05), mat(R.choice(['cream', 'oat', 'linen', 'rose']), .8), .005, (0, 0, R.uniform(-8, 8))) for j in range(R.randint(2, 6))]
        box((2.0, .1, .5), (.6, 3.9, 4.95), W('walnut'), .04); text('KOTLIN POST', .28, (.6, 3.83, 4.95), mat('cream', .7), ext=.01)
        cyl(.55, .1, (-4.6, 3.97, 3.6), W('walnut'), (90, 0, 0)); cyl(.47, .03, (-4.6, 3.87, 3.6), mat('oat', .7), (90, 0, 0), b=0); box((.05, .02, .3), (-4.6, 3.83, 3.72), mat('dark'), .005); box((.05, .02, .24), (-4.5, 3.83, 3.6), mat('dark'), .005, (0, 80, 0))
        frame(5.45, 3.4, 2.2, 1.7, 0x9db8a5, lambda x, y, z: [ball(.3, (x-.5, y, z+.1), mat(0xd6b06a, .9), (1.3, .05, .9)), ball(.3, (x+.35, y, z-.1), mat(0xc88a5a, .9), (1.2, .05, 1.1)), ball(.05, (x+.35, y-.03, z), mat('persimmon', .6)), ball(.05, (x-.5, y-.03, z+.1), mat('plum', .6))])
        box((.9, .6, .14), (-2.2, 3.0, 1.31), mat('mustard', .5), .04); cyl(.36, .05, (-2.2, 3.0, 1.5), mat('steel', .35, .5)); cyl(.05, .16, (-2.2, 3.0, 1.36), mat('steel', .35, .5)); box((.42, .28, .26), (-2.2, 3.0, 1.68), W('pale'), .03)
        for i in range(3): box((.34, .1, .24), (3.0+i*.12, 2.95+i*.03, 1.36), mat(['cream', 'rose', 'oat'][i], .8), .01, (0, 0, 8*i))
        cyl(.13, .1, (1.9, 2.9, 1.23), mat('brass', .3, .5)); ball(.12, (1.9, 2.9, 1.34), mat('brass', .3, .5), (1, 1, .7)); plant(3.9, 3.2, 1.23, .75, 'lake', 12, 4)
        for x, y, c in ((5.6, 2.9, 0xb7976a), (6.35, 2.2, 0xa98a62), (-6.2, 2.9, 0xb7976a)): lathe([(0, 0), (0, 0), (.42, 0), (.5, .2), (.46, .7), (.27, .95), (.33, 1.1), (.24, 1.08), (0, 1.0)], (x, y, 0), mat(c, .95)); ball(.05, (x, y-.45, .5), mat('persimmon', .6))
        crate(6.2, -4.1, 0, 1.1, rot=8); crate(6.15, -4.1, .7, .75, 'oak', -10); plant(-6.35, -4.2, 0, 1.3, 'plum', 14, 6)
        lathe([(0, 0), (0, 0), (.4, 0), (.4, 1.5), (.44, 1.55), (.36, 1.85), (0, 1.98)], (-5.3, 3.3, 0), mat('persimmon', .45)); box((.4, .08, .07), (-5.3, 2.9, 1.3), mat('dark', .5), .02); box((.36, .04, .26), (-5.3, 2.9, .95), mat('cream', .7), .02)
    lamp(-2.2, .8, c='teal'); lamp(2.2, .8, c='persimmon')

def study():
    with group('floor'): floor('check')
    with group('shell'):
        slab(); back_wall(0x6f8f8c); panelling('oak', 1.4); window_wall(0x7c9a94)
        for x0 in (-6.2, 2.6):
            box((3.7, .7, 4.9), (x0+1.85, 3.72, 2.5), W('walnut', 'z'), .04)
            for k in range(6): box((3.4, .66, .08), (x0+1.85, 3.44, .3+k*.86), W('oak'), .02)
            for i in (0, 1, 2): box((.1, .7, 4.6), (x0+.17+i*1.68, 3.42, 2.45), W('oak', 'z'), .02)
        box((2.7, .5, 1.35), (.1, 3.75, .7), mat(0xb0704c, .9), .04); box((1.5, .3, .95), (.1, 3.55, .5), mat('dark', .95), .04); box((3.1, .75, .16), (.1, 3.65, 1.45), W('oak'), .04)
    with group('props'):
        for x0 in (-6.2, 2.6):
            for k in range(5):
                for i in range(2):
                    x = x0+.26+i*1.68; z = .34+k*.86; q = R.random()
                    if q < .72: books(x, 3.36, z, R.randint(6, 9))
                    elif q < .86: jar(x+.4, 3.36, z, R.choice(COL)); plant(x+1.05, 3.4, z, .5, R.choice(COL), 9, k)
                    else: books(x, 3.36, z, 4); ball(.2, (x+1.1, 3.36, z+.26), mat(R.choice(COL), .5)); cyl(.12, .07, (x+1.1, 3.36, z), W('walnut'))
        for i in range(4): tube([(-.35+i*.28, 3.35, .12), (-.2+i*.2, 3.4, .32)], .07, W('walnut'))
        ball(.24, (.1, 3.4, .42), mat(0xff9a3c, .5, 0, 5), (1.2, .5, 1.1)); ball(.15, (.32, 3.36, .36), mat(0xffc765, .5, 0, 6)); light('POINT', (.1, 2.7, .7), (0, 0, 0), 26, (1, .6, .3), .2)
        frame(.1, 3.15, 1.9, 2.0, 0xe0b878, lambda x, y, z: [ball(.36, (x, y, z+.25), mat('persimmon', .8), (1, .05, 1)), box((1.5, .03, .5), (x, y, z-.62), mat('moss', .9), .01), ball(.6, (x-.3, y+.01, z-.5), mat('teal', .9), (1.3, .03, .7))])
        cyl(.16, .3, (-.95, 3.5, 1.53), mat('teal', .4)); [tube([(-.95, 3.5, 1.8), (-.95+.16*math.cos(i*1.3), 3.5+.1*math.sin(i*1.3), 2.2+.05*i)], .018, mat('leaf2')) or ball(.07, (-.95+.16*math.cos(i*1.3), 3.5+.1*math.sin(i*1.3), 2.23+.05*i), mat(['rose', 'mustard', 'persimmon'][i % 3], .7)) for i in range(5)]
        box((.36, .2, .42), (1.05, 3.5, 1.74), W('walnut'), .08); cyl(.14, .02, (1.05, 3.4, 1.76), mat('cream', .6), (90, 0, 0), b=0)
        rug('plum', 0xcdb184)
        ball(.52, (5.9, -3.6, 1.15), mat('lake', .5)); [ball(.2, (5.9+.4*math.cos(a), -3.6+.4*math.sin(a), 1.15+.25*math.sin(a*2)), mat('moss', .7), (1, 1, .8)) for a in (3.6, 4.6, 5.5)]; tube([(5.9+.62*math.cos(a*.35-1.6), -3.6, 1.15+.62*math.sin(a*.35-1.6)) for a in range(10)], .035, mat('brass', .3, .6)); lathe([(0, 0), (0, 0), (.36, 0), (.3, .08), (.07, .2), (.06, .55), (0, .56)], (5.9, -3.6, 0), W('walnut'))
        box((1.5, 1.4, .5), (-5.9, -3.7, .4), mat('persimmon', .85), .18); box((.4, 1.4, 1.3), (-6.45, -3.7, .85), mat('persimmon', .85), .16); [box((1.3, .3, .8), (-5.9, -3.7+e*.65, .55), mat(0xc85a26, .85), .12) for e in (-1, 1)]; box((.5, .5, .2), (-6.1, -3.75, .75), mat('mustard', .9), .1, (0, 40, 20))
        plant(-2.05, 3.3, 0, 1.4, 'cream', 14, 2)
    lamp(-2.2, .8, c='plum'); lamp(2.2, .8, c='mustard')

def garden():
    with group('floor'): floor('lawn')
    with group('shell'):
        slab(0x7a5a3c); fence(-6.9, 6.9, 3.95, 1.5); 
        for i in range(20): box((.08, .26, 1.1), (-7.05, 3.5-i*.42, .55), W('pale', 'z'), .05)
        box((.08, 8.4, .11), (-7.12, -.3, .8), W('oak', 'y'), .02)
        box((2.9, 1.7, 2.2), (4.9, 2.7, 1.1), W('oak', 'z'), .05); shop_roof = mat('teal', .8)   # shed
        for e in (-1, 1): box((3.3, 1.3, .12), (4.9, 2.7+e*.52, 2.62), shop_roof, .04, (e*-34, 0, 0))
        box((.9, .08, 1.6), (4.3, 1.82, .82), W('walnut', 'z'), .04); box((.9, .08, .7), (5.5, 1.82, 1.35), mat(0xf0c878, .5, 0, .8), .03); box((1.0, .12, .08), (5.5, 1.8, .98), W('walnut'), .02)
        for i in range(3): box((2.5, .9, .35), (-5.2+i*2.75, 3.1, .18), W('walnut'), .04); box((2.3, .7, .1), (-5.2+i*2.75, 3.1, .34), mat('soil', .95), .02)
    with group('props'):
        for i in range(3):
            for k in range(9):
                x = -6.2+i*2.75+k*.25; y = 2.95+.3*(k % 2); h = .35+.35*R.random(); tube([(x, y, .35), (x+.03, y, .35+h)], .018, mat('leaf')); ball(.09+.04*R.random(), (x+.03, y, .4+h), mat([['persimmon', 'mustard'], ['rose', 'plum'], ['lake', 'cream']][i][k % 2], .75), (1, 1, .75), 12); leaf(.25, .1, (x, y, .5), mat('leaf2'), k, .8)
        tree(-6.0, 3.55, 4.6, 'leaf', 1.35, 3); tree(1.9, 4.05, 4.2, 0x7f9a3e, 1.2, 5); tree(6.7, 3.6, 5.2, 0xc98a2e, 1.3, 8)
        for x, y, c, k in ((-6.4, -4.3, 'clay', 1), (6.35, -4.2, 'teal', 2), (3.0, 2.4, 'mustard', 3)): plant(x, y, 0, 1.15, c, 14, k)
        lathe([(0, 0), (0, 0), (.26, 0), (.3, .45), (.3, .45), (.26, .45), (.24, .1)], (6.35, .9, 0), mat('steel', .4, .4)); tube([(6.6, .9, .1), (6.85, .9, .5), (6.62, .9, .42)], .03, mat('steel', .4, .4)); 
        for i in range(5): R2 = .1+.03*i; ball(.2+.05*R.random(), (-6.5+.3*i, .9+.2*(i % 2), .1), mat(['steel', 'oat', 'clay'][i % 3], .9), (1.2, 1, .7), 14)
        wire = lambda x: 2.85-.28*math.cos((abs(x)-3.4)*.9)
        tube([(-6.9+i*.46, 3.7, wire(-6.9+i*.46)) for i in range(31)], .015, mat('dark'))
        for i in range(13): x = -6.3+i*1.05; ball(.09, (x, 3.7, wire(x)-.09), mat(0xffd98a, .5, 0, 4))

def town():
    with group('floor'): floor('cobbles')
    with group('shell'):
        slab(0x6d5138)
        for x, w, h, c, a, t, r in ((-5.5, 2.5, 3.5, 0xd8b48a, 'persimmon', 'BAKERY', 'clay'), (-2.75, 2.5, 4.0, 0x9fb5a0, 'teal', 'BOOKS', 'walnut'), (0, 2.5, 3.6, 0xd9a78a, 'plum', 'TOYS', 'teal'), (2.75, 2.5, 4.1, 0xe0c48e, 'mustard', 'TEA', 'clay'), (5.5, 2.5, 3.5, 0x93aebc, 'rose', 'BIKES', 'plum')): shop(x, 3.3, w, h, c, a, t, r)
        box((14.2, .9, .12), (0, 2.1, .06), mat(0xc2a077, .9), .03)
    with group('props'):
        for x in (-6.6, 6.6):
            tube([(x, .6, 0), (x, .6, 3.0)], .07, mat('dark', .5)); lathe([(0, 0), (0, 0), (.2, 0), (.08, .14), (.07, .3)], (x, .6, 0), mat('dark', .5)); lathe([(.12, 0), (.2, .35), (.28, .38), (0, .6)], (x, .6, 3.0), mat('dark', .5)); ball(.15, (x, .6, 3.2), mat(0xffdf9e, .5, 0, 5)); light('POINT', (x, .6, 3.2), (0, 0, 0), 30, (1, .78, .48), .15)
        for x, c, k in ((-4.12, 'clay', 1), (-1.38, 'mustard', 2), (1.38, 'cream', 3), (4.12, 'teal', 4)): plant(x, 2.25, .12, .95, c, 12, k)
        box((1.6, .5, .1), (-6.0, -4.1, .5), W('pale'), .03); box((1.6, .08, .4), (-6.0, -3.87, .85), W('pale'), .03, (-10, 0, 0)); [box((.1, .45, .46), (-6.0+e*.65, -4.1, .24), W('walnut', 'z'), .02) for e in (-1, 1)]
        tree(6.4, -4.3, 2.9, 0x7f9a3e, .8, 4); lathe([(0, 0), (0, 0), (.5, 0), (.55, .3), (.55, .3), (.45, .3)], (6.4, -4.3, 0), W('oak', 'z'))
        crate(5.9, 1.75, .12, .7, rot=12)
        for i in range(6): ball(.09, (5.72+.13*(i % 3), 1.68+.13*(i//3), .62), mat(['persimmon', 'mustard'][i % 2], .6), n=12)
        tube([(-6.6, .6, 3.55), (-3.3, 1.2, 3.0), (0, 1.4, 3.2), (3.3, 1.2, 3.0), (6.6, .6, 3.55)], .012, mat('dark'))
        for i in range(18):
            t = (i+.5)/18; x = -6.6+13.2*t; y = .6+.8*math.sin(math.pi*t); z = 3.48-.45*math.sin(math.pi*t)-.06*math.sin(math.pi*2*t)**2
            me = bpy.data.meshes.new('b'); me.from_pydata([(-.16, 0, 0), (.16, 0, 0), (0, 0, -.34)], [], [(0, 1, 2)]); place(link(bpy.data.objects.new('b', me), mat(COL[i % 7], .8)), (x, y, z), (0, 0, 0))

# the other courses' rooms are in tools/dart-3d/rooms.py, tools/swift-3d/rooms.py, tools/dsa-3d/rooms.py, tools/devops-3d/rooms.py, tools/networking-3d/rooms.py, tools/data-analytics-3d/rooms.py, tools/ux-ui-design-3d/rooms.py ...
COURSE = 'kotlin' if SET in globals() else 'ux-ui-design' if SET in ('ferryhall', 'designstudio') else 'building-ai-agents' if SET == 'bikeshop' else 'agentic-coding' if SET == 'joinery' else 'dart' if SET in ('station', 'yard', 'hall') else 'data-structures-algorithms' if SET in ('square', 'depot', 'townmap') else 'devops' if SET in ('dock', 'bay', 'watchroom') else 'computer-networking' if SET in ('layout', 'signalroom', 'depotyard') else 'data-analytics' if SET in ('greenhouse', 'pottingshed', 'plantshop') else 'data-science' if SET in ('trialgarden', 'seedlab', 'weather') else 'project-management' if SET in ('cafesite', 'projectroom') else 'sdlc' if SET in ('phases', 'testhall') else 'swift'
if COURSE != 'kotlin': exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', {'data-structures-algorithms': 'dsa', 'computer-networking': 'networking'}.get(COURSE, COURSE)+'-3d', 'rooms.py')).read())
globals()[SET]()
world(0xf3dfc0, .62 if SET in ('workshop', 'post', 'study', 'hall', 'boathouse', 'depot', 'watchroom', 'layout', 'signalroom', 'pottingshed', 'seedlab', 'projectroom', 'joinery', 'bikeshop', 'ferryhall', 'designstudio') else .8)
light('SUN', (-9, -6, 9), (0, 1, 0), 3.2, (1, .86, .66), .05); light('AREA', (5, -9, 7), (0, 0, 1), 260, (1, .9, .78), 5)
if MODE == 'look':
    cam((1.2, -13.2, 8.0), (0, .55, 1.75), 38); render(f'{OUT}/look-{SET}.png', 900, 560, 20); sys.exit()

# ------------------------------------------------------------------ bake
import cv2
SPP = int(sys.argv[3]); SIZE = {'floor': (1536, 988), 'shell': (2048, 2048), 'props': (2048, 2048)}
s.cycles.use_denoising = False; s.render.bake.margin = 6; s.render.bake.use_clear = True
b = s.render.bake; b.use_pass_glossy = False; b.use_pass_transmission = False
def fill(im, ok):   # push-pull: empty texels take the average of their neighbours, so seams never show
    if ok.all() or min(im.shape[:2]) < 4: return im
    w = ok.astype(np.float32); h2, w2 = im.shape[0]//2, im.shape[1]//2
    A = cv2.resize(im*w[..., None], (w2, h2), interpolation=cv2.INTER_AREA); Q = cv2.resize(w, (w2, h2), interpolation=cv2.INTER_AREA)
    lo = fill(A/np.maximum(Q, 1e-6)[..., None], Q > 1e-4); up = cv2.resize(lo, (im.shape[1], im.shape[0]), interpolation=cv2.INTER_LINEAR)
    return np.where(ok[..., None], im, up)
stat = {}
for n in ('floor', 'shell', 'props'):
    t0 = time.time()
    o = join(GROUPS[n], n) if len(GROUPS[n]) > 1 else GROUPS[n][0]; bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o
    if n != 'floor':
        while o.data.uv_layers: o.data.uv_layers.remove(o.data.uv_layers[0])
        o.data.uv_layers.new(name='UVMap'); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.smart_project(angle_limit=math.radians(60), island_margin=.0012, scale_to_bounds=False); bpy.ops.object.mode_set(mode='OBJECT')
    im = bpy.data.images.new('bk_'+n, *SIZE[n], float_buffer=True)
    for m in o.data.materials: nt = m.node_tree; t = nt.nodes.new('ShaderNodeTexImage'); t.image = im; nt.nodes.active = t; t.select = True
    w, h = SIZE[n]; got = {}
    for key, spp, typ, (d, i, c) in (('light', SPP, 'DIFFUSE', (1, 1, 0)), ('color', 4, 'DIFFUSE', (0, 0, 1)), ('emit', 1, 'EMIT', (0, 0, 0))):
        s.cycles.samples = spp; b.use_pass_direct = bool(d); b.use_pass_indirect = bool(i); b.use_pass_color = bool(c); bpy.ops.object.bake(type=typ)
        a = np.empty(w*h*4, np.float32); im.pixels.foreach_get(a); got[key] = a.reshape(h, w, 4)[::-1][..., :3].copy()
    ok = got['color'].sum(-1) > 1e-5; l, c, e = [fill(got[k], ok) for k in ('light', 'color', 'emit')]
    g = cv2.medianBlur(np.log1p(np.clip(l, 0, 8)*4).astype(np.float32), 3)
    for _ in range(2): g = cv2.bilateralFilter(g, 9, .22, 3)
    v = np.expm1(g)/4*c+np.minimum(e, 3); v = np.where(v <= .0031308, v*12.92, 1.055*np.maximum(v, 1e-8)**(1/2.4)-.055); v = np.where(v > .8, .8+.2*np.tanh((v-.8)/.35), v)
    _, jpg = cv2.imencode('.jpg', (np.clip(v, 0, 1)*255).astype(np.uint8)[..., ::-1], [cv2.IMWRITE_JPEG_QUALITY, 82])
    me = o.data; me.calc_loop_triangles(); uvl = me.uv_layers[0].data; V = np.array([q.co for q in me.vertices], np.float32)
    li = np.array([t.loops for t in me.loop_triangles]).reshape(-1); vi = np.array([t.vertices for t in me.loop_triangles]).reshape(-1); uv = np.array([uvl[x].uv for x in li], np.float32)
    K = np.concatenate([vi[:, None], np.round(uv*65535)], 1); _, ix, inv = np.unique(K, axis=0, return_index=True, return_inverse=True)
    p = V[vi[ix]]; p = np.stack([p[:, 0], p[:, 2], -p[:, 1]], 1).astype(np.float32)
    stat[n] = dict(p=b64(p), u=b64(np.clip(np.round(uv[ix]*65535), 0, 65535).astype(np.uint16)), i=b64(inv.reshape(-1).astype(np.uint32)), img='data:image/jpeg;base64,'+base64.b64encode(jpg.tobytes()).decode()); print(SET, n, len(li)//3, 'triangles', round(time.time()-t0), 's', flush=True)
dst = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', COURSE, 'visuals', 'sets', SET+'.js')
open(dst, 'w').write('(window.KT_SETS = window.KT_SETS || {})['+json.dumps(SET)+'] = '+json.dumps(stat, separators=(',', ':'))+';\n'); print(os.path.getsize(dst)/1e6, 'MB')
