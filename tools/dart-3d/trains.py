"""The moving parts of the Dart course's 3D labs, next to the ones it shares with the Kotlin course.

  python tools/dart-3d/trains.py            writes dart/visuals/sets/trains.js
  python tools/dart-3d/trains.py look       a contact sheet (OUT/look-trains.png)

Every part stands on z = 0 and faces the camera (-y); trains run along x and look to the right.
Names starting with "t_" are pale, so a lab can tint them.
"""
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '..', 'kotlin-3d'))
from kit import *
s = reset(); W = lambda c, a='x', r=.55: mat(c, r, wood=a)
st = lambda: mat('steel', .35, .3)
br = lambda: mat('brass', .35, .5)
dk = lambda: mat('dark', .5)
PALE = 0xf2e6d0
PROPS = {}
def prop(f): PROPS[f.__name__] = f; return f
TOP = .2                                     # the top of the rails
def wheel(x, y, r=.17, z=TOP): cyl(r, .07, (x, y+.035, z+r), dk(), (90, 0, 0), n=20); cyl(r*.4, .09, (x, y+.045, z+r), br(), (90, 0, 0), b=.01, n=12)
def chassis(w, wheels):
    box((w, .86, .13), (0, 0, TOP+.36), dk(), .04)
    for x in wheels: [wheel(x, e*.36) for e in (-1, 1)]
    for e in (-1, 1): box((.14, .1, .08), (e*(w/2+.05), 0, TOP+.36), st(), .02); box((.03, .26, .16), (e*(w/2+.12), 0, TOP+.36), dk(), .01)

@prop
def bot_body():    # the station bot: the Kotlin course's bot in a railway apron, with a D
    cyl(.4, .14, (0, 0, 0), mat('dark', .5), b=.05); lathe([(0, .1), (0, .1), (.36, .1), (.44, .3), (.46, .7), (.4, 1.2), (.28, 1.46), (.14, 1.53), (.14, 1.53), (0, 1.53)], (0, 0, .02), mat('cream', .55))
    lathe([(.375, .14), (.455, .32), (.475, .7), (.44, 1.0), (.44, 1.0), (.43, 1.0)], (0, 0, .02), mat('lake', .7)); box((.34, .05, .24), (0, -.47, .58), mat(0x2c5f8c, .7), .03); box((.38, .06, .36), (0, -.385, 1.14), mat('lake', .7), .04, (12, 0, 0)); text('D', .2, (0, -.43, 1.15), mat('cream', .6), (102, 0, 0)); cyl(.11, .12, (0, 0, 1.5), mat('steel', .4))
@prop
def track():       # one 2-unit piece, along x
    for i in range(5): box((.18, 1.05, .08), (-.8+i*.4, 0, .04), W('walnut', 'y'), .02)
    for e in (-.36, .36): box((2.0, .07, .12), (0, e, .14), st(), .015)
@prop
def buffer_stop():
    for e in (-1, 1): box((.16, .16, .8), (0, e*.36, .4), W('walnut', 'z'), .03); tube([(-.02, e*.36, .72), (.5, e*.36, .06)], .05, dk())
    box((.2, 1.1, .26), (0, 0, .68), mat('persimmon', .55), .05); [cyl(.12, .14, (-.1, e*.33, .68), dk(), (0, -90, 0)) for e in (-1, 1)]
@prop
def t_loco():      # the painted part; loco_kit is the rest, added by kt3d.js
    z = TOP+.42; cyl(.36, 1.35, (-.32, 0, z+.42), mat(PALE, .45), (0, 90, 0), b=.08); box((.82, .82, 1.15), (-.72, 0, z+.62), mat(PALE, .5), .06); box((2.2, .8, .08), (0, 0, z+.03), mat(PALE, .5), .02)
@prop
def loco_kit():
    chassis(2.3, (-.75, -.1, .5)); z = TOP+.42; box((1.0, .98, .1), (-.72, 0, z+1.24), dk(), .05); cyl(.3, .06, (1.0, 0, z+.42), dk(), (0, 90, 0), b=.02)
    lathe([(.1, 0), (.1, .32), (.17, .46), (.17, .5), (.17, .5), (.12, .5), (.1, .3)], (.72, 0, z+.72), dk()); lathe([(.17, .44), (.185, .48), (.17, .52)], (.72, 0, z+.72), br()); ball(.14, (.18, 0, z+.8), br())
    for x in (.02, .52): cyl(.37, .04, (x, 0, z+.42), br(), (0, 90, 0), b=.01)
    for e in (-1, 1): box((.4, .02, .4), (-.72, e*.415, z+.82), mat(0xf0c878, .5, 0, .8), .04)
    ball(.09, (1.08, 0, z+.42), mat(0xffdf9e, .5, 0, 2)); me = box((.12, .8, .26), (1.16, 0, TOP+.16), mat('persimmon', .5), .03, (0, -22, 0))
    tube([(-.75, -.43, TOP+.17), (.5, -.43, TOP+.17)], .03, br())
@prop
def t_coach():
    z = TOP+.42; box((1.9, .84, 1.0), (0, 0, z+.5), mat(PALE, .5), .07)
@prop
def coach_kit():
    chassis(1.96, (-.68, -.36, .36, .68)); z = TOP+.42; lathe([(0, -.98), (0, -.98), (.5, -.98), (.5, .98), (.5, .98), (0, .98)], (0, 0, z+.92), dk(), rot=(0, 90, 0), n=28).scale = (.42, 1, 1)
    for x in (-.68, -.23, .23, .68): [box((.32, .02, .38), (x, e*.425, z+.66), mat(0xf0c878, .5, 0, .55), .04) for e in (-1, 1)]
    for e in (-1, 1): box((1.92, .02, .07), (0, e*.425, z+.3), mat('cream', .6), .01)
@prop
def flatcar(): chassis(1.96, (-.68, -.36, .36, .68)); box((1.96, .9, .09), (0, 0, TOP+.47), W('oak'), .03); [box((.06, .06, .2), (x, e*.42, TOP+.6), dk(), .015) for x in (-.9, 0, .9) for e in (-1, 1)]
@prop
def t_tank(): cyl(.38, 1.66, (-.83, 0, TOP+.86), mat(PALE, .4), (0, 90, 0), b=.12); cyl(.13, .14, (0, 0, TOP+1.2), mat(PALE, .4))
@prop
def tank_kit(): chassis(1.96, (-.68, -.36, .36, .68)); [box((.06, .84, .72), (x, 0, TOP+.78), dk(), .02) for x in (-.5, .5)]; cyl(.15, .05, (0, 0, TOP+1.33), br())
@prop
def t_hopper():    # an open goods wagon
    z = TOP+.46
    for e in (-1, 1): box((1.86, .07, .62), (0, e*.4, z+.32), mat(PALE, .6), .02); box((.07, .8, .62), (e*.9, 0, z+.32), mat(PALE, .6), .02)
    box((1.86, .84, .06), (0, 0, z+.03), mat(PALE, .6), .02); [box((.06, .04, .6), (x, -.45, z+.32), mat(0xd9cbb0, .6), .01) for x in (-.6, 0, .6)]
@prop
def hopper_kit(): chassis(1.96, (-.68, -.36, .36, .68))
@prop
def t_bogie(): box((1.96, .8, .1), (0, 0, TOP+.42), mat(PALE, .6), .03)
@prop
def signal():      # the post; the lights are t_light parts at z .95 (red), .65 (green) of its head
    cyl(.2, .08, (0, 0, 0), dk()); cyl(.055, 1.9, (0, 0, .05), dk()); box((.4, .18, .78), (0, -.04, 2.2), dk(), .1); [lathe([(.13, 0), (.15, .1), (.15, .1), (.13, .1)], (0, -.12, 2.2+e*.18), dk(), rot=(90, 0, 0)) for e in (-1, 1)]
    for k in range(4): tube([(-.1, .1, .4+k*.35), (.1, .1, .4+k*.35)], .016, dk())
@prop
def t_light(): ball(.105, (0, 0, 0), mat(PALE, .4), (1, .5, 1))
@prop
def t_suitcase():
    box((.8, .3, .56), (0, 0, .29), mat(PALE, .7), .08); [box((.06, .32, .57), (e*.24, 0, .29), W('walnut', 'z'), .01) for e in (-1, 1)]; tube([(-.13, 0, .57), (-.1, 0, .68), (.1, 0, .68), (.13, 0, .57)], .025, W('walnut')); box((.1, .04, .08), (0, -.15, .46), br(), .01)
@prop
def suitcase_open(): box((.8, .5, .14), (0, 0, .08), W('oak'), .05); box((.7, .4, .06), (0, 0, .15), mat('rose', .9), .02); box((.8, .1, .5), (0, .28, .34), W('oak'), .05, (-14, 0, 0)); box((.68, .03, .38), (0, .22, .34), mat('rose', .9), .01, (-14, 0, 0))
@prop
def locker():      # an open box; the door is t_lockdoor, hinged on the left
    for e in (-1, 1): box((.08, .9, 1.7), (e*.56, 0, .85), mat('teal', .55), .03)
    box((1.2, .9, .08), (0, 0, .06), mat('teal', .55), .03); box((1.2, .94, .1), (0, 0, 1.7), W('walnut'), .03); box((1.1, .06, 1.6), (0, .42, .85), mat(0x115f5a, .7), .02); box((1.04, .8, .06), (0, 0, .42), W('oak'), .02)
@prop
def t_lockdoor(): box((1.02, .06, 1.52), (.51, 0, .78), mat(PALE, .55), .03); cyl(.09, .05, (.82, -.03, .8), br(), (90, 0, 0)); [box((.5, .015, .03), (.5, -.034, 1.2+k*.08), mat('dark', .6), .003) for k in range(3)]
@prop
def padlock(): box((.34, .14, .28), (0, 0, .14), br(), .05); tube([(-.1, 0, .26), (-.1, 0, .42), (0, 0, .5), (.1, 0, .42), (.1, 0, .26)], .035, st()); cyl(.045, .02, (0, -.07, .16), dk(), (90, 0, 0), b=0)
@prop
def t_ticket(): box((.86, .03, .46), (0, 0, .23), mat(PALE, .85), .02); box((.02, .035, .4), (.2, 0, .23), mat('walnut', .9), .002); [box((.42-.12*(k % 2), .034, .035), (-.12-.06*(k % 2), 0, .34-k*.1), mat('walnut', .9), .002) for k in range(3)]
@prop
def t_seat(): box((.8, .7, .2), (0, 0, .5), mat(PALE, .85), .08); box((.8, .2, .85), (0, .32, .95), mat(PALE, .85), .08, (-8, 0, 0)); [box((.1, .56, .3), (e*.44, .02, .66), W('oak'), .04) for e in (-1, 1)]; box((.6, .5, .4), (0, 0, .2), dk(), .04)
@prop
def dep_board():   # the departures board: two posts and a dark face
    [box((.12, .12, 2.0), (e*1.1, .05, 1.0), W('walnut', 'z'), .03) for e in (-1, 1)]; box((2.6, .18, 1.3), (0, 0, 2.0), W('walnut'), .06); box((2.36, .04, 1.06), (0, -.08, 2.0), mat(0x2c352f, .8), .02); box((2.6, .24, .14), (0, 0, 2.7), mat('lake', .5), .04)
@prop
def t_line(): box((2.1, .03, .2), (0, 0, .1), mat(PALE, .6), .02)      # one row on it
@prop
def lever():       # a frame for signal levers; t_lever turns in it
    box((1.7, .5, .36), (0, 0, .18), dk(), .06); box((1.74, .54, .06), (0, 0, .38), W('oak'), .02)
@prop
def t_lever(): tube([(0, 0, 0), (0, 0, .82)], .045, st()); tube([(0, 0, .55), (0, 0, .95)], .065, mat(PALE, .5)); ball(.07, (0, 0, .97), br())
@prop
def cabin():       # a signal box on legs
    box((2.0, 1.4, 1.1), (0, 0, .55), mat(0xa5704e, .9), .05); box((2.1, 1.5, 1.0), (0, 0, 1.62), W('oak', 'z'), .05); [box((.5, .03, .62), (-.62+i*.62, -.755, 1.7), mat(0xf0c878, .5, 0, .6), .02) for i in range(3)]
    me = bpy.data.meshes.new('r'); v = [(x, y, z) for y in (-.95, .95) for x, z in ((-1.25, 0), (1.25, 0), (0, .62))]; me.from_pydata(v, [], [(0, 1, 2), (5, 4, 3), (0, 3, 4, 1), (1, 4, 5, 2), (2, 5, 3, 0)]); place(link(bpy.data.objects.new('r', me), mat('persimmon', .8)), (0, 0, 2.12), (0, 0, 0))
@prop
def crane():       # a yard crane; the hook hangs at x 1.5, z 2.5
    cyl(.55, .2, (0, 0, 0), dk()); box((.7, .7, .8), (0, 0, .62), mat('mustard', .5), .08); box((.4, .03, .36), (.05, -.355, .74), mat(0xf0c878, .5, 0, .5), .03); tube([(0, 0, .9), (0, 0, 2.6)], .09, mat('mustard', .5)); tube([(0, 0, 2.6), (1.75, 0, 3.0)], .075, mat('mustard', .5)); tube([(0, 0, 1.6), (1.3, 0, 2.88)], .04, dk()); box((.5, .5, .4), (-.45, 0, 1.0), dk(), .05)
@prop
def hook(): tube([(0, 0, .35), (0, 0, 1.4)], .015, dk()); box((.16, .12, .18), (0, 0, .33), mat('persimmon', .5), .03); tube([(0, 0, .26), (0, 0, .14), (.1, 0, .06), (.16, 0, .16)], .03, st())
@prop
def t_container():
    box((1.5, .78, .8), (0, 0, .4), mat(PALE, .6), .03)
    for i in range(9): box((.07, .82, .7), (-.6+i*.15, 0, .4), mat(0xe2d3b6, .6), .015)
@prop
def t_mould(): box((1.3, .9, .3), (0, 0, .15), mat(PALE, .7), .05); box((.9, .56, .04), (0, 0, .295), dk(), .02)
@prop
def t_engine(): box((.6, .3, .26), (-.05, 0, .13), mat(PALE, .5), .04); box((.24, .3, .3), (-.22, 0, .36), mat(PALE, .5), .04); cyl(.05, .16, (.16, 0, .26), mat(PALE, .5)); [cyl(.07, .34, (x, .17, .06), dk(), (90, 0, 0), n=14) for x in (-.24, 0, .22)]   # a toy engine
@prop
def guard():       # the conductor
    lathe([(0, 0), (0, 0), (.3, 0), (.35, .08), (.33, .4), (.22, .72), (.12, .8), (0, .82)], (0, 0, 0), mat('lake', .75)); ball(.27, (0, 0, 1.03), mat('skin1', .65), (1, 1, 1.02)); lathe([(.29, 0), (.3, .08), (.33, .16), (.33, .16), (0, .2)], (0, 0, 1.17), mat('dark', .7)); box((.42, .24, .035), (0, -.26, 1.19), mat('dark', .5), .015); lathe([(.302, .02), (.308, .07)], (0, 0, 1.17), br()); [ball(.028, (0, -.31+.03*k, .42+.12*k), br()) for k in range(3)]
    for x in (-.32, .32): tube([(x*.8, 0, .6), (x*1.15, -.12, .4), (x*.75, -.34, .42)], .07, mat('lake', .75)); ball(.085, (x*.75, -.36, .42), mat('skin1', .65))
    for x in (-.09, .09): ball(.028, (x, -.262, 1.04), mat('dark', .4))
    ball(.05, (0, -.26, .92), mat('walnut', .9), (2.0, .6, .6))
@prop
def t_capsule(): cyl(.17, .5, (-.25, 0, .2), mat(PALE, .4), (0, 90, 0), b=.08); [cyl(.19, .07, (x, 0, .2), br(), (0, 90, 0), b=.02) for x in (-.24, .17)]   # a message capsule for the tube
@prop
def tube_post():   # where the message tube ends
    box((.9, .8, .9), (0, 0, .45), W('walnut'), .06); cyl(.26, .3, (0, 0, .9), br(), b=.05); box((.5, .04, .36), (0, -.4, .5), dk(), .05)
@prop
def turnstile():
    for e in (-1, 1): box((.34, 1.0, 1.0), (e*.75, 0, .5), mat('lake', .5), .08); box((.36, .5, .05), (e*.75, -.1, 1.02), W('oak'), .02)
    ball(.05, (.75, -.3, 1.07), mat('mustard', .4, 0, .5))
@prop
def t_paddle(): box((.52, .06, .5), (.27, 0, .72), mat(PALE, .45), .06)

if __name__ == '__main__':
    LOOK = 'look' in sys.argv
    out = {}
    for i, (n, f) in enumerate(PROPS.items()):
        with group(n): f()
        if LOOK:
            for o in GROUPS[n]: o.location += Vector(((i % 9)*3.0-12, 9-(i//9)*3.6, 0))
        else:
            d = dyn_export(n, (0, 0, 0)); out[n] = {k: d[k] for k in 'pncei'}
            if not any(base64.b64decode(out[n]['e'])): del out[n]['e']
    if LOOK:
        box((60, 60, .1), (0, 0, -.06), mat(0xc9b287, .95), 0); world(0xf3dfc0, .8); light('SUN', (-6, -5, 9), (0, 0, 0), 3, (1, .88, .7), .1); cam((0, -21, 17), (0, 1.6, 0), 40); render(os.environ.get('OUT', '/tmp')+'/look-trains.png', 1500, 1000, 16)
    else:
        p = os.path.join(HERE, '..', '..', 'dart', 'visuals', 'sets', 'trains.js')
        open(p, 'w').write('Object.assign(window.KT_PROPS = window.KT_PROPS || {}, '+json.dumps(out, separators=(',', ':'))+');\n'); print(len(out), 'parts', os.path.getsize(p)/1e6, 'MB')
