"""The moving parts of the greenhouse (Data Analytics), next to the ones shared with the other courses.

  python tools/data-analytics-3d/parts.py            writes data-analytics/visuals/sets/garden.js
  python tools/data-analytics-3d/parts.py look       a contact sheet (OUT/look-parts.png)

Every part stands on z = 0 and faces the camera (-y). Names starting with "t_" are pale, so a lab can tint them;
a part x_kit comes along untinted with t_x; a t_clear part lets the light through.
"""
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [os.path.join(HERE, '..', 'kotlin-3d'), os.path.join(HERE, '..', 'networking-3d')]
from kit import *
import parts as railway
from parts import mesh, gable, st, br, dk, glow, PALE
W = lambda c, a='x', r=.55: mat(c, r, wood=a)
PROPS = {}
def prop(f): PROPS[f.__name__] = f; return f
for k in ('t_laptop', 'laptop_kit', 't_phone', 'phone_kit', 't_board', 'board_kit', 't_letter', 'letter_kit', 't_card', 't_seal', 'seal_kit', 't_key', 't_flag', 'flag_kit', 't_cloud', 'cloud_kit', 't_book', 'book_kit', 't_ring', 't_bar', 'bar_post', 't_gate', 'gate_kit'):
    if k in railway.PROPS: PROPS[k] = railway.PROPS[k]

@prop
def bot_body():    # the course's bot: a gardener in a moss green apron
    cyl(.4, .14, (0, 0, 0), dk(), b=.05); lathe([(0, .1), (0, .1), (.36, .1), (.44, .3), (.46, .7), (.4, 1.2), (.28, 1.46), (.14, 1.53), (.14, 1.53), (0, 1.53)], (0, 0, .02), mat('cream', .55))
    lathe([(.42, .16), (.475, .4), (.49, .75), (.455, 1.02)], (0, 0, .02), mat('moss', .75)); box((.34, .05, .2), (0, -.485, .5), mat(0x4d7226, .8), .03); [tube([(e*.2, -.38, 1.02), (e*.2, -.3, 1.3), (e*.13, -.1, 1.5)], .03, mat('moss', .75)) for e in (-1, 1)]
    tube([(.05, -.52, .55), (.07, -.53, .78)], .022, W('oak', 'z')); ball(.05, (.07, -.53, .82), st(), (.8, .4, 1.4), 10)

# ---- rows: plants in pots -----------------------------------------------------------------------------------------
def leaves(s, z, n=6, c='leaf', w=.36, k=0):
    for i in range(n): leaf(s, s*w, (0, 0, z), mat(c if i % 2 else 'leaf2', .65), i*2*math.pi/n+k, .7+.3*(i % 2), .5)
@prop
def t_pot(): lathe([(0, 0), (0, 0), (.22, 0), (.31, .4), (.31, .4), (.34, .4), (.34, .5), (.3, .5), (.28, .4), (0, .4)], (0, 0, 0), mat(PALE, .75))      # one row
@prop
def pot_kit(): cyl(.28, .03, (0, 0, .39), mat('soil', .95)); leaves(.52, .42)
@prop
def t_bloom(): [ball(.13, (.15*math.cos(i*1.257), -.02, .98+.15*math.sin(i*1.257)), mat(PALE, .6), (1, .45, 1), 14) for i in range(5)]      # a row whose value is its colour
@prop
def bloom_kit(): ball(.1, (0, -.06, .98), mat('mustard', .6), (1, .6, 1), 14); tube([(0, 0, .4), (.03, .02, .7), (0, 0, .96)], .028, mat('leaf2')); lathe([(0, 0), (0, 0), (.2, 0), (.28, .36), (.28, .36), (.31, .36), (.31, .44), (.26, .44), (0, .36)], (0, 0, 0), mat('clay', .85), 24); leaves(.38, .4, 4)
@prop
def t_sprout(): [leaf(.26, .15, (0, 0, .2), mat(PALE, .6), a, .6, .3) for a in (0, math.pi)]; tube([(0, 0, 0), (0, 0, .21)], .02, mat(PALE, .6))
@prop
def t_dot(): ball(.17, (0, 0, .5), mat(PALE, .55), n=18)       # a point in a scatter chart
@prop
def dot_kit(): tube([(0, 0, 0), (0, 0, .36)], .018, W('walnut', 'z')); cyl(.1, .03, (0, 0, 0), W('walnut'), n=16)
@prop
def wilt(): lathe([(0, 0), (0, 0), (.22, 0), (.31, .4), (.31, .4), (.34, .4), (.34, .5), (.3, .5), (0, .4)], (0, 0, 0), mat(0x9a7f68, .9)); [leaf(.5, .16, (0, 0, .45), mat(0x9c7a45, .9), i*1.3, .25, 1.5) for i in range(5)]   # a broken row
# ---- groups, tables, charts ----------------------------------------------------------------------------------------
@prop
def t_tray():      # a group: a tray that holds many pots
    [box((2.0, .1, .3), (0, e*.62, .19), mat(PALE, .7), .03) for e in (-1, 1)]; [box((.1, 1.3, .3), (e*.97, 0, .19), mat(PALE, .7), .03) for e in (-1, 1)]
@prop
def tray_kit(): box((1.9, 1.2, .06), (0, 0, .06), W('oak'), .02); [cyl(.06, .05, (x, y, 0), W('walnut'), n=12) for x in (-.85, .85) for y in (-.5, .5)]
@prop
def t_bed():       # a raised bed: a table, or the ground a chart grows from
    [box((3.0, .1, .34), (0, e*.55, .2), mat(PALE, .7), .03) for e in (-1, 1)]; [box((.1, 1.2, .34), (e*1.5, 0, .2), mat(PALE, .7), .03) for e in (-1, 1)]
@prop
def bed_kit(): box((2.9, 1.0, .28), (0, 0, .16), mat('soil', .95), .02); [ball(.04, (-1.3+i*.137, .4*math.sin(i*2.7), .3), mat(0x6b4c34, .95), n=8) for i in range(20)]
@prop
def t_hedge():     # a bar of a bar chart: a clipped hedge, exactly 1 high, so sy is its value
    box((.62, .62, 1.0), (0, 0, .5), mat(PALE, .85), .07)
@prop
def t_block(): box((.7, .5, .5), (0, 0, .25), mat(PALE, .6), .05)      # a part of a stacked bar, or a cell
@prop
def t_step(): box((1.4, 1.1, .3), (0, 0, .15), mat(PALE, .7), .05)     # one stage of a funnel or a path
@prop
def t_mark(): box((.62, .05, .34), (0, -.02, .72), mat(PALE, .8), .03)      # a plant label: a column name or a measure
@prop
def mark_kit(): box((.09, .05, .62), (0, .02, .31), W('oak', 'z'), .02); [box((.4-.12*i, .012, .03), (-.04*i, -.05, .78-i*.1), W('walnut'), .003) for i in range(2)]
# ---- filters and tools ---------------------------------------------------------------------------------------------
@prop
def t_clearpane(): box((1.7, .05, 1.9), (0, 0, 1.15), mat(PALE, .2), .01)       # a filter: coloured glass
@prop
def clearpane_kit(): [box((.1, .14, 2.1), (e*.9, 0, 1.12), W('oak', 'z'), .02) for e in (-1, 1)]; [box((1.9, .14, .1), (0, 0, z), W('oak'), .02) for z in (.17, 2.13)]; [box((.3, .6, .1), (e*.75, 0, .05), W('walnut', 'y'), .03) for e in (-1, 1)]
@prop
def t_sieve(): lathe([(.72, 0), (.72, 0), (.76, .3), (.76, .3), (.7, .3), (.67, 0)], (0, 0, .8), mat(PALE, .6))       # cleaning
@prop
def sieve_kit(): [box((1.3*math.cos(math.asin(min(1, abs(q)/.68))), .015, .015), (0, q, .84), st(), 0) for q in [-.6+i*.12 for i in range(11)]]; [box((.015, 1.3*math.cos(math.asin(min(1, abs(q)/.68))), .015), (q, 0, .84), st(), 0) for q in [-.6+i*.12 for i in range(11)]]; [tube([(.62*math.cos(a), .62*math.sin(a), .85), (.8*math.cos(a), .8*math.sin(a), 0)], .045, W('walnut', 'z')) for a in (.5, 2.6, 4.71)]
@prop
def t_can():       # a watering can: data flowing in
    lathe([(0, 0), (0, 0), (.36, 0), (.36, 0), (.33, .62), (.33, .62), (.28, .66), (.28, .66), (.26, .6)], (0, 0, 0), mat(PALE, .45, .1)); tube([(.3, 0, .14), (.62, 0, .42), (.86, 0, .78)], .06, mat(PALE, .45, .1)); tube([(-.3, 0, .15), (-.62, 0, .3), (-.52, 0, .68), (-.26, 0, .58)], .04, mat(PALE, .45, .1))
@prop
def can_kit(): lathe([(.05, 0), (.15, .12), (.15, .12), (0, .13)], (.84, 0, .75), br(), 18, (0, 40, 0))
@prop
def t_tank(): cyl(.62, 1.35, (0, 0, .28), mat(PALE, .6), b=.05)      # a database: a round water tank
@prop
def tank_kit(): [lathe([(.625, 0), (.65, 0), (.65, .07), (.625, .07)], (0, 0, z), st(), 40) for z in (.42, .9, 1.38)]; cyl(.68, .1, (0, 0, 1.6), W('walnut'), b=.03); cyl(.1, .1, (0, 0, 1.7), W('oak')); [box((.14, .14, .3), (x, y, .15), W('walnut', 'z'), .02) for x in (-.38, .38) for y in (-.38, .38)]; tube([(0, -.6, .5), (0, -.82, .5), (0, -.84, .36)], .05, br()); box((.2, .05, .05), (0, -.72, .6), br(), .01)
@prop
def t_scale():     # a pair of scales: comparing two groups
    [lathe([(0, 0), (.36, .02), (.42, .12), (.42, .12), (.38, .1), (0, .05)], (e*.95, 0, .72), mat(PALE, .5), 28) for e in (-1, 1)]
@prop
def scale_kit(): cyl(.42, .1, (0, 0, 0), W('walnut')); tube([(0, 0, .08), (0, 0, 1.75)], .06, W('oak', 'z')); tube([(-1.0, 0, 1.6), (1.0, 0, 1.6)], .04, br()); ball(.09, (0, 0, 1.78), br()); [tube([(e*.95, 0, 1.6), (e*.95+q*.38, 0, .84)], .012, br()) for e in (-1, 1) for q in (-1, 1)]
@prop
def t_lens(): tube([(.42*math.cos(a), 0, 1.15+.42*math.sin(a)) for a in [i*math.pi/10 for i in range(20)]], .06, mat(PALE, .4), cyc=True); tube([(.3, 0, .84), (.62, 0, .3)], .07, mat(PALE, .4))      # a closer look
@prop
def t_clearlens(): cyl(.4, .03, (0, .015, 1.15), mat(PALE, .1), (90, 0, 0), b=.005)
@prop
def t_basket(): [lathe([(.36+.02*k, 0), (.4+.02*k, .05), (.36+.02*k, .1)], (0, 0, .02+k*.1), mat(PALE, .85), 28) for k in range(5)]; cyl(.36, .04, (0, 0, 0), mat(PALE, .85))      # an order
@prop
def basket_kit(): tube([(-.44, 0, .48), (-.36, 0, .85), (0, 0, 1.02), (.36, 0, .85), (.44, 0, .48)], .035, W('oak')); [ball(.13, (.2*math.cos(i*1.26), .18*math.sin(i*1.26), .5), mat(c, .5), n=12) for i, c in enumerate(('persimmon', 'moss', 'mustard', 'rose', 'moss'))]
# ---- what the business sees -----------------------------------------------------------------------------------------
@prop
def t_easel():     # a dashboard on an easel
    box((2.5, .1, 1.6), (0, 0, 1.55), mat(PALE, .7), .04)
@prop
def easel_kit():
    box((2.32, .03, 1.42), (0, -.05, 1.55), mat(0xe9dcc2, .8), .01); [tube([(e*.8, .1, 2.45), (e*1.0, .15, 0)], .05, W('oak', 'z')) for e in (-1, 1)]; tube([(0, .15, 2.4), (0, .85, 0)], .05, W('oak', 'z')); box((2.1, .2, .08), (0, -.05, .72), W('walnut'), .02)
    for i, (h, c) in enumerate(((.3, 'teal'), (.5, 'teal'), (.42, 'teal'), (.64, 'persimmon'))): box((.17, .02, h), (-.92+i*.25, -.075, .98+h/2), mat(c, .7), .01)
    tube([(.2, -.08, 1.08), (.45, -.08, 1.3), (.68, -.08, 1.22), (1.0, -.08, 1.55)], .022, mat('lake', .6)); [box((.62, .02, .26), (-.76+i*.76, -.075, 2.02), mat(c, .8), .02) for i, c in enumerate((0xcfe0d2, 0xf0d2a6, 0xe8c3b2))]; [box((.3, .012, .05), (-.8+i*.76, -.09, 2.04), W('walnut'), .003) for i in range(3)]
@prop
def t_sheet(): box((1.5, .05, 1.15), (0, 0, .62), mat(PALE, .85), .02)      # a spreadsheet
@prop
def sheet_kit():
    box((1.5, .012, .15), (0, -.03, 1.1), mat('teal', .7), .003); [box((1.46, .012, .012), (0, -.028, .92-i*.16), mat(0xa08c70, .9), 0) for i in range(6)]; [box((.012, .012, 1.0), (-.45+i*.3, -.028, .55), mat(0xa08c70, .9), 0) for i in range(4)]; box((1.2, .35, .06), (0, .1, .03), W('walnut'), .02)
    [box((.16+.05*((i*k) % 2), .012, .035), (-.6+k*.3, -.03, .84-i*.16), mat(['walnut', 'teal', 'walnut', 'persimmon', 'walnut'][k], .8), 0) for i in range(5) for k in range(5)]
@prop
def t_shop(): [box((.24, .8, .05), (-.84+i*.24, -.72, 1.2), mat(PALE if i % 2 == 0 else 0xfff6e2, .8), .015, (26, 0, 0)) for i in range(8)]; gable(1.8, 1.2, 1.65, .55, mat(PALE, .8), .12)     # a Fern & Field shop
@prop
def shop_kit(): box((1.8, 1.2, 1.66), (0, 0, .83), mat(0xe0c090, .9), .03); box((.42, .05, .95), (-.5, -.61, .48), W('walnut', 'z'), .02); box((.82, .05, .62), (.32, -.61, .66), glow(), .01); box((.92, .12, .07), (.32, -.63, .32), W('walnut'), .02); [ball(.09, (.02+i*.2, -.66, .42), mat('leaf', .8), n=10) for i in range(4)]
@prop
def t_van(): box((1.5, .85, .85), (-.25, 0, .72), mat(PALE, .55), .07); box((.55, .8, .55), (.75, 0, .57), mat(PALE, .55), .1)      # a delivery
@prop
def van_kit(): [cyl(.21, .12, (x, y, .21), dk(), (90, 0, 0), n=20) for x in (-.65, .65) for y in (-.35, .47)]; box((.3, .82, .28), (.86, 0, .75), mat(0x5f7f86, .3), .04); leaf(.5, .28, (-.45, -.44, .62), mat('leaf', .7), 0, .9, .2)
@prop
def t_token(): cyl(.24, .07, (0, .035, .24), mat(PALE, .4, .2), (90, 0, 0), b=.02, n=28)      # money
@prop
def token_kit(): text('$', .26, (0, -.045, .24), mat('walnut', .6), ext=.008)
@prop
def t_dial(): lathe([(.62, 0), (.66, 0), (.66, .12), (.58, .12), (.58, .03), (0, .03)], (0, 0, .75), mat(PALE, .5), 40, (90, 0, 0))      # a gauge
@prop
def dial_kit(): cyl(.57, .02, (0, -.02, .75), mat('cream', .8), (90, 0, 0), b=0); [box((.03, .02, .1), (.46*math.sin(a), -.05, .75+.46*math.cos(a)), dk(), 0, (0, math.degrees(a), 0)) for a in [-2.1+i*.42 for i in range(11)]]; box((.9, .4, .1), (0, 0, .05), W('walnut'), .03)
@prop
def t_needle(): box((.05, .025, .44), (0, -.09, .2), mat(PALE, .5), .01); cyl(.06, .05, (0, -.06, 0), mat(PALE, .5), (90, 0, 0), b=.01, n=16)
@prop
def t_line(): cyl(.035, 1.0, (0, 0, 0), mat(PALE, .5), (0, 90, 0), b=.005, n=12)      # a line exactly 1 long along x, for axes and averages
@prop
def t_bee(): ball(.17, (0, 0, .3), mat(PALE, .6), (1.35, 1, 1), 18)       # carries a question
@prop
def bee_kit(): [lathe([(.172, 0), (.176, .02), (.172, .045)], (x, 0, .3), dk(), 20, (0, 90, 0)) for x in (-.12, -.02, .08)]; ball(.1, (.22, 0, .32), dk(), n=14); [leaf(.3, .17, (0, e*.05, .44), mat('cream', .3), e*1.7, .7, .1) for e in (-1, 1)]; [ball(.025, (.29, e*.05, .36), mat('cream', .3), n=8) for e in (-1, 1)]
@prop
def t_path(): box((1.0, .7, .05), (0, 0, .03), mat(PALE, .9), .02)

if __name__ == '__main__':
    look = 'look' in sys.argv; out = {}; import kit
    if look:
        names = [n for n in PROPS if not n.endswith('_kit')]; n = 9
        for i, k in enumerate(names):
            kit.GROUP = k; kit.GROUPS[k] = []; PROPS[k]()
            if k[:2] == 't_' and k[2:]+'_kit' in PROPS: PROPS[k[2:]+'_kit']()
            for o in kit.GROUPS[k]: o.location = Vector(o.location)+Vector(((i % n)*3.0-12.0, -(i//n)*3.4, 0))
        box((40, 34, .1), (0, -6, -.06), mat('oat')); world(0xf3dfc0, .8); light('SUN', (-9, -9, 12), (0, 0, 0), 3, (1, .9, .75), .1); cam((0, -31, 20), (0, -6.5, .3), 40); render(os.environ.get('OUT', '/tmp')+'/look-parts.png', 1400, 850, 12); sys.exit()
    for k, f in PROPS.items(): kit.GROUP = k; kit.GROUPS[k] = []; f(); out[k] = dyn_export(k, (0, 0, 0)); out[k].pop('e', None); out[k].pop('pivot', None); out[k].pop('tris', None)
    dst = os.path.join(HERE, '..', '..', 'data-analytics', 'visuals', 'sets', 'garden.js'); open(dst, 'w').write('Object.assign(window.KT_PROPS = window.KT_PROPS || {}, '+json.dumps(out, separators=(',', ':'))+');\n'); print(len(out), 'parts', os.path.getsize(dst)/1e6, 'MB')
