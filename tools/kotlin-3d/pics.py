"""Pictures for the Kotlin course's infographics, made from the same models as the 3D labs.

  python pics.py <name> [<name> ...]     renders kotlin/visuals/pics/<name>.jpg   (no names: the missing ones)
"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *
import kit
import props
from props import PROPS
from PIL import Image
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'kotlin', 'visuals', 'pics'); os.makedirs(OUT, exist_ok=True)
W = lambda c, a='x', r=.55: mat(c, r, wood=a)
BG = dict(sand=0xdcc39a, sage=0xa9bd94, sky=0x9dbbcf, blush=0xdda58c, lilac=0xc0a6c2, honey=0xe0bd72, mint=0x93bdaa, clay=0xc98f6b)

def stage(bg):
    reset(); M.clear(); GROUPS.clear()
    box((90, 90, .2), (0, 0, -.1), mat(BG[bg], .95), 0); world(0xf3dfc0, .75); light('SUN', (-6, -5, 9), (0, 0, 0), 3.0, (1, .88, .7), .12); light('AREA', (5, -6, 6), (0, 0, 0), 180, (1, .92, .82), 4)
def move(objs, x, y, z, s, rz, rx=0):
    bpy.context.view_layer.update(); T = Matrix.Translation((x, y, z))@Matrix.Rotation(math.radians(rz), 4, 'Z')@Matrix.Rotation(math.radians(rx), 4, 'X')@Matrix.Scale(s, 4)
    for o in objs: o.matrix_world = T@o.matrix_world
def put(name, x, y, z=0, s=1, rz=0, tint=None, rx=0):
    """one prop; a tint replaces its pale colour"""
    n = len(GROUPS.get('static', [])); PROPS[name](); objs = GROUPS['static'][n:]
    if tint:
        for o in objs:
            m = o.data.materials[0]
            if m['hex'] == props.PALE: o.data.materials[0] = mat(tint, m['rough'])
    move(objs, x, y, z, s, rz, rx); return objs
def bot(x, y, z=0, s=1, rz=0, arms=(0, 0), look=0, eye=0xffd98a):
    n = len(GROUPS.get('static', [])); PROPS['bot_body']()
    h = len(GROUPS['static']); PROPS['bot_head'](); [box((.1, .03, .16), (e, -.365, .37), mat(eye, .4, 0, 1.4), .045, seg=4) for e in (-.16, .16)]; move(GROUPS['static'][h:], 0, 0, 1.62, 1, look)
    for sx, a in ((-1, arms[0]), (1, arms[1])): h = len(GROUPS['static']); PROPS['bot_arm'](); move(GROUPS['static'][h:], sx*.42, 0, 1.3, 1, 0, -a)
    move(GROUPS['static'][n:], x, y, z, s, rz)
def sign(t, x, y, z, size=.3, c='cream', rx=80): text(t, size, (x, y, z), mat(c, .6), (rx, 0, 0), ext=.02)
def shot(name, loc=(0, -11.2, 4.6), look=(0, 0, .9), lens=47, w=1400, h=560, spp=48):
    cam(loc, look, lens); p = f'/tmp/_{name}.png'; render(p, w, h, spp); Image.open(p).convert('RGB').save(f'{OUT}/{name}.jpg', quality=86, optimize=True); os.remove(p); print(name, os.path.getsize(f'{OUT}/{name}.jpg')//1000, 'kB', flush=True)

PICS = {}
def pic(f): PICS[f.__name__.replace('_', '-')] = f; return f
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'pics_list.py')).read())

if __name__ == '__main__':
    names = sys.argv[1:] or [n for n in PICS if not os.path.exists(f'{OUT}/{n}.jpg')]
    for n in names: PICS[n]()
