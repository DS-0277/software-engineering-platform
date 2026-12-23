import os, sys; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
WORK=os.environ.get('KT3D_WORK','/tmp/kotlin-3d'); os.makedirs(WORK+'/out',exist_ok=True)   # scratch folder for renders
from kit import *
import kit, time
MODE=sys.argv[1]
s=reset(); W=lambda c,a='x',r=.55: mat(c,r,wood=a)
# --- herringbone floor picture
from PIL import Image, ImageDraw
def herring(path,w,h,u):
    im=Image.new('RGB',(w,h),(96,64,40)); d=ImageDraw.Draw(im); R=random.Random(4); L=5
    tones=[(186,137,86),(176,126,76),(196,149,98),(168,117,70),(190,142,92)]
    for a in range(-60,60):
        for b in range(-40,60):
            for k in (0,1):
                x=(a*2*L/2+b)*1.0; 
                # herringbone lattice in rotated space
                ox=b+a*L; oy=b-a*L
                r=(ox,oy,ox+L,oy+1) if k==0 else (ox,oy+1,ox+1,oy+1+L)
                pts=[(r[0],r[1]),(r[2],r[1]),(r[2],r[3]),(r[0],r[3])]
                q=[((p[0]-p[1])*.7071*u+w/2,(p[0]+p[1])*.7071*u+h/2-600) for p in pts]
                if max(z[0] for z in q)<0 or min(z[0] for z in q)>w or max(z[1] for z in q)<0 or min(z[1] for z in q)>h: continue
                t=tones[R.randrange(5)]; j=R.randint(-7,7); cx=sum(z[0] for z in q)/4; cy=sum(z[1] for z in q)/4
                d.polygon([(cx+(z[0]-cx)*.985,cy+(z[1]-cy)*.985) for z in q],fill=tuple(v+j for v in t))
                for g in range(4):
                    f=.15+g*.23; m0=lambda p,q_,f=f:(p[0]+(q_[0]-p[0])*f,p[1]+(q_[1]-p[1])*f)
                    e=(m0(q[0],q[3]),m0(q[1],q[2])) if k==0 else (m0(q[0],q[1]),m0(q[3],q[2]))
                    d.line(e,fill=tuple(v+j-9 for v in t),width=2)
    im.save(path)
herring(WORK+'/floor.png',2240,1440,34)
FX,FY=14,9
def floor():
    me=bpy.data.meshes.new('f'); me.from_pydata([(-7,-5,0),(7,-5,0),(7,4,0),(-7,4,0)],[],[(0,1,2,3)]); uv=me.uv_layers.new(name='UVMap')
    for i,c in enumerate([(0,0),(1,0),(1,1),(0,1)]): uv.data[i].uv=c
    m=bpy.data.materials.new('floor'); m.use_nodes=True; n=m.node_tree; t=n.nodes.new('ShaderNodeTexImage'); t.image=bpy.data.images.load(WORK+'/floor.png'); n.links.new(t.outputs[0],n.nodes['Principled BSDF'].inputs['Base Color']); n.nodes['Principled BSDF'].inputs['Roughness'].default_value=.5
    return link(bpy.data.objects.new('floor',me),m)
with group('floor'): floor()
# --- shell: slab, walls, wainscot, window, counters, shelves
with group('shell'):
    box((14.5,9.6,.5),(0,-.55,-.26),W('walnut'),.12)
    box((14.3,.3,5.6),(0,4.15,2.8),mat('oat',.9),.05)          # back wall
    for i in range(41): box((.325,.08,1.75),(-6.8+i*.34,3.97,.9),W('pale','z',.6),.03)
    box((14.1,.16,.1),(0,3.94,1.82),W('oak'),.03); box((14.1,.1,.22),(0,3.96,.12),W('walnut'),.03)
    # left wall in pieces around a big window
    lw=mat('oat',.9)
    box((.3,8.6,1.5),(-7.15,-.15,.75),lw,.05); box((.3,8.6,.7),(-7.15,-.15,5.25),lw,.05); box((.3,1.3,3.6),(-7.15,3.5,3.2),lw,.05); box((.3,1.6,3.6),(-7.15,-3.65,3.2),lw,.05)
    fr=W('oak','y')
    box((.42,6,.16),(-7.1,0,1.55),fr,.04); box((.42,6,.14),(-7.1,0,4.86),fr,.04)
    for y in (-2.85,-1.0,.95,2.85): box((.3,.11,3.3),(-7.1,y,3.2),W('oak','z'),.03)
    box((.24,5.8,.08),(-7.1,0,3.75),fr,.02)
    # back counter
    for i,x in enumerate([-4.5,-1.5,1.5,4.5]):
        box((2.94,1.25,1.0),(x,3.2,.62),W(['teal','moss','teal','moss'][i],'z',.6) if 0 else mat(0x6f8468,.7),.04)
        for dx in (-.74,.74):
            box((1.36,.06,.8),(x+dx,2.56,.62),mat(0x7d9275,.7),.05); ball(.05,(x+dx*.18+ (0),2.49,.72),mat('brass',.35,.6))
    box((12.3,1.42,.13),(0,3.16,1.2),W('oak'),.045)
    # tiled splashback
    R=random.Random(2)
    for r in range(3):
        for c in range(30): box((.385,.05,.2),(-5.8+c*.4,3.92,1.98+r*.215),mat([0xcfa57a,0xc98f5e,0xd8b48a,0xb97b4e,0x9fb0a0][R.choice([0,0,1,2,2,3,4])],.35),.02,seg=2)
    # front bar
    box((11.6,.85,1.02),(0,-.1,.56),W('walnut','z'),.05)
    for i in range(38): box((.2,.06,.94),(-5.55+i*.3,-.55,.57),W('pale','z',.6),.03)
    box((12.2,1.15,.12),(0,-.15,1.13),W('pale'),.045); box((11.7,.12,.14),(0,-.52,.1),mat('dark',.6),.03)
    tube([(-5.6,-.95,.36),(5.6,-.95,.36)],.035,mat('brass',.35,.6))
    for x in (-5.2,-1.8,1.8,5.2): tube([(x,-.55,.36),(x,-.95,.36)],.025,mat('brass',.35,.6))
    # shelves
    for x,w,z in ((-3.7,3.6,3.25),(3.7,3.6,3.25),(3.7,3.6,4.3)):
        box((w,.55,.1),(x,3.72,z),W('oak'),.03)
        for dx in (-w/2+.3,w/2-.3): box((.07,.42,.07),(x+dx,3.76,z-.09),mat('brass',.4,.6),.02); box((.07,.07,.34),(x+dx,3.93,z-.2),mat('brass',.4,.6),.02)
    # chalkboard
    box((3.0,.1,1.9),(0,3.93,3.95),W('oak'),.04); box((2.76,.08,1.66),(0,3.89,3.95),mat(0x2c352f,.9),.02)
with group('props'):
    ch=mat('cream',.9); F=None
    text('CAFÉ KOTLIN',.32,(0,3.84,4.5),ch,ext=.004)
    box((2.2,.01,.015),(0,3.845,4.28),mat('mustard',.9),0)
    for i,(a,b,c) in enumerate((('espresso','1500 ms','persimmon'),('toast','2200 ms','mustard'),('tea','3000 ms','teal'))):
        z=4.05-i*.3; ball(.05,(-1.17,3.85,z),mat({'teal':0x4fb0a8}.get(c,c),.9),(1,.3,1)); text(a,.22,(-1.03,3.845,z),ch,ext=.003,align='LEFT'); text(b,.2,(1.2,3.845,z),mat('oat',.9),ext=.003,align='RIGHT')
    # shelf things
    R=random.Random(8)
    def mug(x,y,z,c,s=1):
        lathe([(0,0),(0,0),(.12*s,0),(.15*s,.03*s),(.16*s,.26*s),(.16*s,.26*s),(.14*s,.26*s),(.135*s,.05*s),(0,.05*s)],(x,y,z),mat(c,.4),28); tube([(.15*s,0,.21*s),(.27*s,0,.22*s),(.27*s,0,.08*s),(.14*s,0,.07*s)],.022*s,mat(c,.4),loc=(x,y,z))
    for i in range(6): mug(-5.2+i*.42,3.7,3.3,['persimmon','cream','teal','mustard','rose','cream'][i])
    plant(-2.35,3.72,3.3,.85,'cream',12,3)
    def jar(x,z,c,h=.55,r=.17):
        cyl(r,h,(x,3.72,z),mat(c,.5)); cyl(r*.95,.09,(x,3.72,z+h),W('walnut'),b=.02); box((r*1.2,.02,h*.35),(x,3.72-r-.0,z+h*.5),mat('cream',.8),.01)
    for i,c in enumerate(['walnut','clay',0x8f9b5c,'oat','char']): jar(2.35+i*.44,3.3,c,.5+.08*(i%2))
    plant(4.95,3.72,3.3,.75,'lake',11,5)
    R=random.Random(3); x=2.2
    for i in range(9):
        w=.1+R.random()*.09; h=.5+R.random()*.22; box((w,.36,h),(x+w/2,3.7,4.35+h/2),mat(['persimmon','teal','mustard','plum','moss','clay','lake','rose','walnut'][i],.8),.015,(0,0 if i<8 else 0,0)); x+=w+.012
    lathe([(0,0),(0,0),(.16,0),(.24,.14),(.2,.34),(.09,.46),(.1,.54),(.1,.54),(.07,.54)],(4.4,3.72,4.35),mat('rose',.6)); mug(4.95,3.72,4.35,'teal')
    # espresso machine at x=-3.6
    X=-3.6; pm=mat('persimmon',.35); st=mat('steel',.35,.3); dk=mat('dark',.45)
    box((1.7,.9,.22),(X,3.2,1.38),dk,.05); box((1.5,.6,.03),(X,3.02,1.5),st,.01)
    box((1.7,.42,1.05),(X,3.48,1.95),pm,.1); box((1.74,.95,.42),(X,3.2,2.4),pm,.12); box((1.5,.7,.05),(X,3.2,2.63),st,.02)
    for dx in (-.4,.4): cyl(.15,.16,(X+dx,2.95,2.06),st); cyl(.17,.07,(X+dx,2.95,2.0),dk); tube([(X+dx,2.82,2.03),(X+dx,2.4,2.0)],.04,W('walnut','y'))
    cyl(.13,.05,(X,2.73,2.42),mat('cream',.5),(90,0,0)); box((.015,.01,.09),(X+.02,2.67,2.45),dk,0,(0,35,0))
    for dx in (-.6,.6): ball(.055,(X+dx,2.72,2.42),mat('brass',.3,.5))
    tube([(X+.75,2.85,2.2),(X+.82,2.75,2.05),(X+.84,2.72,1.7)],.025,st)
    for i in range(4): mug(X-.55+i*.36,3.2,2.65,['cream','teal','cream','mustard'][i],.8)
    # kettle on an induction plate at x=0
    X=0; te=mat('teal',.3)
    box((1.2,.95,.09),(X,3.15,1.31),dk,.04); cyl(.42,.015,(X,3.15,1.355),mat('char',.3))
    lathe([(0,0),(0,0),(.4,0),(.44,.05),(.43,.2),(.34,.5),(.26,.62),(.26,.62),(.27,.66),(.2,.7),(.0,.73)],(X,3.15,1.37),te); ball(.06,(X,3.15,2.14),W('walnut'))
    tube([(X-.36,3.15,1.62),(X-.56,3.15,1.72),(X-.6,3.15,1.98),(X-.72,3.15,2.05)],.055,te); tube([(X-.26,3.15,1.98),(X-.24,3.15,2.42),(X+.24,3.15,2.42),(X+.26,3.15,1.98)],.035,W('walnut'))
    # toaster at x=3.6
    X=3.6; mu=mat('mustard',.35)
    box((1.35,.72,.8),(X,3.2,1.72),mu,.2,seg=5); box((1.2,.6,.06),(X,3.2,1.29),dk,.02)
    for dy in (-.13,.13): box((.95,.1,.03),(X,3.2+dy,2.115),dk,.01)
    box((.05,.09,.42),(X+.69,3.2,1.75),dk,.02); cyl(.09,.05,(X-.4,2.85,1.6),mat('cream',.5),(90,0,0)); 
    # counter clutter
    box((1.0,.6,.06),(-1.9,3.1,1.3),W('walnut'),.03); [ball(.13,(-2.15+i*.24,3.1+.06*(i%2),1.43),mat(['persimmon','mustard','persimmon'][i],.55)) for i in range(3)]
    jar2=mat('cream',.4)
    lathe([(0,0),(0,0),(.16,0),(.19,.3),(.15,.45),(.15,.45),(.12,.45)],(1.75,3.25,1.27),jar2)
    for i in range(5): tube([(1.75+.04*math.cos(i*1.3),3.25+.04*math.sin(i*1.3),1.5),(1.75+.16*math.cos(i*1.3),3.25+.12*math.sin(i*1.3),2.0+.06*i)],.018,W('oak','z')); ball(.05,(1.75+.16*math.cos(i*1.3),3.25+.12*math.sin(i*1.3),2.02+.06*i),W('oak','z'),(1,.5,1.5))
    plant(5.6,3.2,1.27,.8,'plum',12,9); 
    # till + tip jar + bell on the bar
    box((.7,.5,.3),(5.55,-.1,1.34),W('walnut'),.05); box((.62,.06,.42),(5.55,.02,1.66),mat('dark',.4),.04,(-18,0,0)); cyl(.14,.1,(-5.3,-.2,1.19),mat('brass',.3,.5)); ball(.12,(-5.3,-.2,1.3),mat('brass',.3,.5),(1,1,.7))
    # placemats
    for x,c in ((-2.75,'persimmon'),(.85,'teal'),(4.4-.0,'mustard')): box((1.25,.8,.02),(x,-.2,1.2),mat(c,.95),.005); box((1.13,.68,.022),(x,-.2,1.201),mat('linen',.95),.005)
    # stools
    for x in (-3.6,0,3.6):
        cyl(.42,.12,(x,-1.75,.86),W('oak'),b=.05)
        for a in range(4): ang=math.pi/4+a*math.pi/2; tube([(x+.25*math.cos(ang),-1.75+.25*math.sin(ang),.86),(x+.42*math.cos(ang),-1.75+.42*math.sin(ang),.02)],.04,W('oak','z'))
        tube([(x+.36*math.cos(t*math.pi/4),-1.75+.36*math.sin(t*math.pi/4),.36) for t in range(8)],.022,mat('brass',.4,.5),cyc=True)
    # rug, tall plant, crates, bench
    box((9.8,2.3,.03),(0,-2.9,.015),mat('clay',.98),.01); box((9.4,1.95,.034),(0,-2.9,.016),mat(0xc9b287,.98),.01)
    for i in range(12): box((.34,.34,.036),(-4.25+i*.773,-2.9,.0165),mat(['persimmon','teal','mustard','plum'][i%4],.98),.004,(0,0,45))
    plant(-6.2,2.9,0,1.9,'cream',17,12,1.1); plant(6.25,-3.9,0,1.35,'teal',15,15)
    box((1.1,.8,.6),(6.1,-1.7,.31),W('pale'),.04); box((.9,.7,.5),(6.05,-1.7,.87),W('oak'),.04); text('BEANS',.2,(6.05,-2.055,.87),mat('walnut',.8),ext=.003)
    lathe([(0,0),(0,0),(.36,0),(.42,.15),(.38,.5),(.22,.68),(.26,.8),(.2,.78),(0,.7)],(6.1,.9,0),mat(0xb7976a,.95)); 
    # pendant lamps
    for x in (-2.1,2.1):
        tube([(x,.4,5.6),(x,.4,4.42)],.018,mat('dark',.6)); lathe([(.05,.33),(.18,.27),(.5,0),(.54,0),(.54,0),(.52,.02),(.2,.3),(.12,.4),(.05,.42)],(x,.4,4.05),mat('persimmon' if x<0 else 'teal',.5)); ball(.13,(x,.4,4.12),mat(0xffdf9e,.5,0,6))
# --- moving parts, exported on their own
with group('barista'):
    cyl(.4,.14,(0,0,0),mat('dark',.5),b=.05); lathe([(0,.1),(0,.1),(.36,.1),(.44,.3),(.46,.7),(.4,1.2),(.28,1.46),(.14,1.53),(.14,1.53),(0,1.53)],(0,0,.02),mat('cream',.55))
    lathe([(.375,.14),(.455,.32),(.475,.7),(.44,1.0),(.44,1.0),(.43,1.0)],(0,0,.02),mat('persimmon',.7)); box((.34,.05,.24),(0,-.47,.58),mat('clay',.7),.03); box((.38,.06,.36),(0,-.385,1.14),mat('persimmon',.7),.04,(12,0,0)); text('K',.2,(0,-.43,1.15),mat('cream',.6),(102,0,0)); cyl(.11,.12,(0,0,1.5),mat('steel',.4))
with group('head'):
    box((.86,.7,.62),(0,0,.36),mat('cream',.5),.24,seg=6); box((.68,.06,.4),(0,-.335,.35),mat('dark',.25),.14,seg=5)
    for x in (-.46,.46): cyl(.1,.08,(x-(.04 if x>0 else -.04)*1,0,.36),mat('persimmon',.4),(0,90 if x>0 else -90,0))
    lathe([(.36,.0),(.4,.03),(.43,.14),(.36,.24),(.2,.3),(0,.31)],(0,.03,.6),mat('teal',.8)); ball(.05,(0,.03,.93),mat('mustard',.6))
with group('eyes'):
    for x in (-.16,.16): box((.1,.03,.16),(x,-.365,.37),mat(0xffd98a,.4,0,1),.045,seg=4)
for n in ('armL','armR'):
    with group(n): tube([(0,0,0),(0,-.06,-.25),(0,-.2,-.5)],.085,mat('cream',.55)); ball(.13,(0,-.23,-.56),mat('persimmon',.5)); ball(.12,(0,0,0),mat('steel',.4))
def customer(n,c,sk,hair,style):
    with group(n):
        lathe([(0,0),(0,0),(.3,0),(.35,.08),(.33,.4),(.22,.72),(.12,.8),(0,.82)],(0,0,0),mat(c,.75)); ball(.27,(0,0,1.03),mat(sk,.65),(1,1,1.02))
        k=10; R=.29; lathe([(R*math.sin(math.pi*i/k*.56),R*math.cos(math.pi*i/k*.56)) for i in range(k,-1,-1)],(0,-.02,1.05),mat(hair,.85),rot=(18,0,0))
        if style==0: ball(.13,(0,-.12,1.4),mat(hair,.85))
        if style==1: lathe([(.3,0),(.31,.05),(.28,.2),(.13,.33),(0,.35)],(0,-.01,1.12),mat('mustard',.95)); lathe([(.3,0),(.33,.05),(.3,.1)],(0,-.01,1.09),mat('clay',.95)); ball(.08,(0,0,1.5),mat('cream',.95))
        if style==2: ball(.2,(0,-.2,.98),mat(hair,.85),(1.1,.6,1.2))
        lathe([(.17,0),(.21,.04),(.17,.1)],(0,0,.74),mat('cream',.9))
        for x in (-.32,.32): tube([(x*.8,0,.6),(x*1.15,.12,.4),(x*.75,.34,.42)],.07,mat(c,.75)); ball(.085,(x*.75,.36,.42),mat(sk,.65))
        for x in (-.09,.09): ball(.028,(x,.262,1.04),mat('dark',.4))
customer('custE','rose','skin1','walnut',0); customer('custT','lake','skin2','dark',1); customer('custO','moss','skin3','clay',2)
with group('espresso'):
    c=mat('cream',.35); lathe([(0,0),(0,0),(.12,0),(.26,.04),(.26,.04),(.24,.05),(0,.03)],(0,0,0),c); lathe([(0,.04),(.09,.04),(.13,.08),(.165,.26),(.165,.26),(.145,.26),(.13,.2)],(0,0,0),c); cyl(.14,.02,(0,0,.2),mat(0x5a3018,.3)); tube([(.15,0,.21),(.27,0,.22),(.26,0,.1),(.12,0,.1)],.022,c)
with group('tea'):
    c=mat('teal',.35); lathe([(0,0),(0,0),(.17,0),(.21,.05),(.22,.4),(.22,.4),(.195,.4),(.19,.3)],(0,0,0),c); cyl(.19,.02,(0,0,.32),mat(0xb8621f,.25)); tube([(.2,0,.33),(.38,0,.34),(.37,0,.1),(.19,0,.1)],.028,c); tube([(-.12,-.12,.33),(-.18,-.18,.42),(-.2,-.2,.2)],.008,mat('cream',.8)); box((.1,.012,.12),(-.2,-.21,.16),mat('mustard',.8),.01,(0,0,-45))
with group('toast'):
    lathe([(0,0),(0,0),(.2,0),(.4,.05),(.4,.05),(.38,.06),(.2,.025),(0,.025)],(0,0,0),mat('oat',.4))
    for dx,r in ((-.12,0),(.12,0)): box((.09,.36,.36),(dx,0,.22),mat(0xc8894a,.8),.035,(0,-22,0)); box((.02,.29,.29),(dx-.048,0,.24),mat(0xe2b877,.85),.01,(0,-22,0))
    ball(.05,(.26,-.17,.09),mat(0xf0d27a,.5),(1.2,1,.6))
with group('slices'):
    for dy in (-.13,.13): box((.72,.09,.6),(0,dy,0),mat(0xc8894a,.8),.05); box((.6,.095,.48),(0,dy,0),mat(0xe2b877,.85),.03)
dyn=['barista','head','eyes','armL','armR','custE','custT','custO','espresso','tea','toast','slices']
# --- light
world(0xf3dfc0,.62)
sun=light('SUN',(-9,-6,9),(0,1,0),3.2,(1,.86,.66),.05)
light('AREA',(5,-9,7),(0,0,1),260,(1,.9,.78),5)
for x in (-2.1,2.1): light('POINT',(x,.4,3.95),(0,0,0),58,(1,.78,.48),.18)
if MODE=='look':
    for i,n in enumerate(['custE','custT','custO']):
        for o in GROUPS[n]: o.location+=Vector((-3.6+i*3.6,-1.75,.98))
    bx=-1.0
    for n,p in (('barista',(bx,1.5,0)),('head',(bx,1.5,1.62)),('eyes',(bx,1.5,1.62)),('armL',(bx-.42,1.5,1.3)),('armR',(bx+.42,1.5,1.3)),('espresso',(-3.6,-.2,1.22)),('tea',(0,-.2,1.22)),('toast',(3.6,-.2,1.22)),('slices',(3.6,3.2,2.1))):
        for o in GROUPS[n]: o.location+=Vector(p)
    cam((1.2,-13.2,8.0),(0,.55,1.75),38); t=time.time(); render(WORK+'/out/look.png',1200,750,40); print('render',time.time()-t); sys.exit()
out={'dyn':{}}
for n in dyn: out['dyn'][n]=dyn_export(n,(0,0,0)); print(n,out['dyn'][n]['tris'])
for n in dyn:
    for o in GROUPS[n]: bpy.data.objects.remove(o)
SIZE={'floor':(2048,1316),'shell':(2048,2048),'props':(2048,2048)}
s.cycles.use_denoising=False; s.cycles.samples=int(sys.argv[2]); s.render.bake.margin=6; s.render.bake.use_clear=True
b=s.render.bake; b.use_pass_glossy=False; b.use_pass_transmission=False
out['stat']={}
for n in ('floor','shell','props'):
    o=join(GROUPS[n],n) if len(GROUPS[n])>1 else GROUPS[n][0]; bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active=o
    if n!='floor':
        while o.data.uv_layers: o.data.uv_layers.remove(o.data.uv_layers[0])
        o.data.uv_layers.new(name='UVMap'); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.smart_project(angle_limit=math.radians(60),island_margin=.0012,scale_to_bounds=False); bpy.ops.object.mode_set(mode='OBJECT')
    im=bpy.data.images.new('bk_'+n,*SIZE[n],float_buffer=True)
    for m in o.data.materials:
        nt=m.node_tree; t=nt.nodes.new('ShaderNodeTexImage'); t.image=im; nt.nodes.active=t; t.select=True
    w,h=SIZE[n]; t0=time.time(); res={}
    for key,spp,typ,(d,i,c) in (('light',int(sys.argv[2]),'DIFFUSE',(1,1,0)),('color',4,'DIFFUSE',(0,0,1)),('emit',1,'EMIT',(0,0,0))):
        s.cycles.samples=spp; b.use_pass_direct=bool(d); b.use_pass_indirect=bool(i); b.use_pass_color=bool(c); bpy.ops.object.bake(type=typ)
        a=np.empty(w*h*4,np.float32); im.pixels.foreach_get(a); np.save(f'{WORK}/out/{n}_{key}.npy',a.reshape(h,w,4)[::-1].astype(np.float16)); print(n,key,time.time()-t0,flush=True)
    me=o.data; me.calc_loop_triangles(); uvl=me.uv_layers[0].data; V=np.array([v.co for v in me.vertices],np.float32)
    li=np.array([t.loops for t in me.loop_triangles]).reshape(-1); vi=np.array([t.vertices for t in me.loop_triangles]).reshape(-1); uv=np.array([uvl[l].uv for l in li],np.float32)
    K=np.concatenate([vi[:,None],np.round(uv*65535)],1); _,ix,inv=np.unique(K,axis=0,return_index=True,return_inverse=True)
    p=V[vi[ix]]; p=np.stack([p[:,0],p[:,2],-p[:,1]],1).astype(np.float32)
    out['stat'][n]=dict(p=b64(p),u=b64(np.clip(np.round(uv[ix]*65535),0,65535).astype(np.uint16)),i=b64(inv.reshape(-1).astype(np.uint32)),tris=len(li)//3); print(n,len(li)//3,len(ix))
json.dump(out,open(WORK+'/out/cafe.json','w'))
