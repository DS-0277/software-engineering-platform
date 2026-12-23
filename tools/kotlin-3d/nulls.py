# Blender pictures for the null-safety infographic
import os, sys; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
WORK=os.environ.get('KT3D_WORK','/tmp/kotlin-3d'); os.makedirs(WORK+'/out',exist_ok=True)   # scratch folder for renders
from kit import *
import time
W=lambda c,a='x',r=.55: mat(c,r,wood=a)
def stage(bg,sz=90):
    s=reset(); M.clear(); GROUPS.clear()
    box((sz,sz,.2),(0,0,-.1),mat(bg,.95),0); world(0xf3dfc0,.75); light('SUN',(-6,-5,9),(0,0,0),3.0,(1,.88,.7),.12); light('AREA',(5,-6,6),(0,0,0),180,(1,.92,.82),4); return s
def crate(x,y,c,lid,full,tag=None,s=1,rot=0):
    n=len(GROUPS.get('static',[])); a=1.5; t=.12; h=1.05
    wd=W('pale'); 
    box((a,a,t),(0,0,t/2),wd,.03)
    for sx,sy,w,d in ((0,-a/2+t/2,a,t),(0,a/2-t/2,a,t),(-a/2+t/2,0,t,a-2*t),(a/2-t/2,0,t,a-2*t)):
        for k in range(3): box((w,d,h/3-.025),(sx,sy,t+h/6+k*h/3),W('pale','x' if w>d else 'y'),.03)
    for sx in (-1,1):
        for sy in (-1,1): box((.16,.16,h+.12),(sx*(a/2-.05),sy*(a/2-.05),(h+.12)/2+.01),W('oak','z'),.03)
    box((.86,.05,.44),(0,-a/2-.03,.66),mat(c,.7),.05)
    if tag: text(tag,.24,(0,-a/2-.062,.66),mat('cream',.7),ext=.008)
    if full:
        cyl(.36,.62,(-.12,.05,.5),mat('teal',.4)); cyl(.38,.12,(-.12,.05,1.08),mat('mustard',.45)); ball(.27,(.36,-.22,1.1),mat('persimmon',.5)); ball(.2,(.34,.3,1.12),mat('rose',.5)); box((.3,.3,.3),(-.42,-.38,1.1),mat('lake',.6),.05,(20,10,30))
    if lid: box((a+.1,a+.1,.12),(0,0,h+.22),W('oak'),.04); box((.5,.16,.1),(0,0,h+.33),mat(c,.6),.04)
    elif lid is None: box((a+.1,a+.1,.12),(a/2+.42,.12,.72),W('oak'),.04,(0,68,0))
    for o in GROUPS['static'][n:]:
        bpy.context.view_layer.update(); o.matrix_world=Matrix.Translation((x,y,0))@Matrix.Rotation(math.radians(rot),4,'Z')@Matrix.Scale(s,4)@o.matrix_world
def robot(x,y,s=1,rot=0,look=0,arm=(0,0),eye=0xffd98a):
    n=len(GROUPS.get('static',[]))
    cyl(.4,.14,(0,0,0),mat('dark',.5),b=.05); lathe([(0,.1),(0,.1),(.36,.1),(.44,.3),(.46,.7),(.4,1.2),(.28,1.46),(.14,1.53),(.14,1.53),(0,1.53)],(0,0,.02),mat('cream',.55))
    lathe([(.375,.14),(.455,.32),(.475,.7),(.44,1.0),(.44,1.0),(.43,1.0)],(0,0,.02),mat('persimmon',.7)); text('K',.2,(0,-.43,1.15),mat('persimmon',.6),(102,0,0)); cyl(.11,.12,(0,0,1.5),mat('steel',.4))
    m=len(GROUPS['static'])
    box((.86,.7,.62),(0,0,1.98),mat('cream',.5),.24,seg=6); box((.68,.06,.4),(0,-.335,1.97),mat('dark',.25),.14,seg=5)
    for q in (-.16,.16): box((.1,.03,.16),(q,-.365,1.99),mat(eye,.4,0,1.4),.045,seg=4)
    lathe([(.36,.0),(.4,.03),(.43,.14),(.36,.24),(.2,.3),(0,.31)],(0,.03,2.22),mat('teal',.8)); ball(.05,(0,.03,2.55),mat('mustard',.6))
    for o in GROUPS['static'][m:]: bpy.context.view_layer.update(); o.matrix_world=Matrix.Translation((0,0,1.66))@Matrix.Rotation(math.radians(look),4,'X')@Matrix.Translation((0,0,-1.66))@o.matrix_world
    for sx,a in ((-1,arm[0]),(1,arm[1])):
        m=len(GROUPS['static']); tube([(0,0,0),(0,-.06,-.25),(0,-.2,-.5)],.085,mat('cream',.55)); ball(.13,(0,-.23,-.56),mat('persimmon',.5)); ball(.12,(0,0,0),mat('steel',.4))
        for o in GROUPS['static'][m:]: bpy.context.view_layer.update(); o.matrix_world=Matrix.Translation((sx*.42,0,1.3))@Matrix.Rotation(math.radians(-a),4,'X')@o.matrix_world
    for o in GROUPS['static'][n:]: bpy.context.view_layer.update(); o.matrix_world=Matrix.Translation((x,y,0))@Matrix.Rotation(math.radians(rot),4,'Z')@Matrix.Scale(s,4)@o.matrix_world
OUT=WORK+'/out/n-%s.png'; t=time.time()
def shot(n,loc,look,lens,w,h,spp=56): cam(loc,look,lens); render(OUT%n,w,h,spp); print(n,round(time.time()-t),flush=True)
which=sys.argv[1:]
if 'hero' in which:
    stage(0xdcc39a); crate(-2.55,.1,'teal',None,True,'String',1.12,-8); crate(1.7,.1,'rose',None,False,'String?',1.12,8); robot(-.42,.75,1.02,14,14,(35,20))
    text('?',.95,(1.7,.1,2.0),mat('plum',.5),(78,0,8),ext=.09); plant(-4.7,1.5,0,1.35,'clay',14,3); plant(4.75,1.3,0,1.2,'teal',14,8)
    shot('hero',(0,-11.2,4.9),(0,0,.98),47,1500,690,64)
K=0xe3cda6
AIM={'let':(-.3,.1,1.05),'bang':(.1,.1,1.15),'guard':(.35,-.1,1.05),'safe':(0,0,1.0),'elvis':(0,0,.55),'check':(.1,0,.8)}
BG=dict(safe=0x93bdaa,elvis=0x9dbbcf,check=0xc4a8c4,let=0xb4c68a,guard=0xe3bd6c,bang=0xdd9a80)
def icon(n,fn,bg=K):
    bg=BG[n]
    if n not in which: return
    stage(bg); fn(); shot(n,(1.6,-6.2,3.9),AIM.get(n,(0,0,.85)),54,512,320,40)
def safe():   # a gate that lets full parcels pass
    for x in (-1.0,1.0): box((.24,.24,1.9),(x,.2,.95),mat('teal',.6),.05)
    box((2.4,.34,.5),(0,.2,1.98),mat('teal',.6),.06); text('?.',.5,(0,-.02,2.0),mat('cream',.6),ext=.02); box((1.5,4,.06),(0,0,.03),W('walnut','y'),.02); box((.8,.8,.7),(0,-.7,.42),W('pale'),.05); box((.82,.18,.72),(0,-.7,.42),mat('mustard',.7),.04)
def elvis():  # an empty crate and the spare one beside it
    crate(-.85,.2,'rose',None if 0 else False,False,None,.82,6); box((.95,.95,.8),(.95,-.1,.4),mat('teal',.6),.07); box((1.0,.2,.84),(.95,-.1,.41),mat('mustard',.6),.04); text('0',.42,(.72,-.59,.42),mat('cream',.6),ext=.02)
def check():  # a magnifier over the box
    crate(0,.35,'moss',False,True,None,.95,-10); o=len(GROUPS['static']); tube([(.62*math.cos(a*math.pi/5),0,.62*math.sin(a*math.pi/5)) for a in range(10)],.08,mat('plum',.45),cyc=True); tube([(.44,0,-.44),(1.15,0,-1.15)],.1,W('walnut','z'))
    for q in GROUPS['static'][o:]: bpy.context.view_layer.update(); q.matrix_world=Matrix.Translation((-.15,-1.05,1.45))@Matrix.Rotation(math.radians(-22),4,'X')@q.matrix_world
def let():    # an open box handed to the robot
    robot(-.75,.5,.85,30,10,(75,75)); box((.62,.62,.5),(.05,-.45,.95),mat('mustard',.6),.05); box((.66,.16,.54),(.05,-.45,.95),mat('persimmon',.6),.03); cyl(.45,.7,(.05,-.45,0),W('oak','z'))
def bang():   # the box that explodes
    ball(.72,(0,.1,.74),mat('dark',.35)); cyl(.2,.2,(0,.1,1.4),mat('steel',.4)); tube([(0,.1,1.6),(.05,.1,1.85),(.3,.1,1.95),(.45,.05,2.12)],.045,W('oak')); ball(.13,(.45,.05,2.15),mat(0xffc04a,.5,0,5)); text('!!',.72,(.02,-.66,.78),mat('persimmon',.5,0,.3),(84,0,0),ext=.03)
    for i in range(9): a=i*.7; ball(.045+.02*(i%3),(.45+.38*math.cos(a),.05,2.15+.36*math.sin(a)),mat('mustard',.5,0,2))
def guard():  # stop sign gate: leave early
    cyl(.1,1.7,(-.75,.2,0),W('walnut','z')); cyl(.55,.12,(-.75,.1,1.72),mat('persimmon',.55),(90,0,0),n=8); box((.62,.04,.13),(-.75,-.04,1.72),mat('cream',.6),.02); box((2.1,.14,.2),(.45,.2,.95),mat('cream',.6),.04)
    for i in range(3): box((.3,.15,.21),(-.1+i*.62,.2,.95),mat('persimmon',.6),.04)
    box((.3,.3,1.15),(1.5,.2,.57),mat('walnut',.6),.05); box((.75,.75,.62),(.45,-.95,.31),W('pale'),.05); box((.77,.16,.64),(.45,-.95,.31),mat('rose',.7),.03)
for n,f in (('safe',safe),('elvis',elvis),('check',check),('let',let),('guard',guard),('bang',bang)): icon(n,f)
