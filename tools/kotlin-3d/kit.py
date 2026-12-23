# Small modelling kit on top of Blender's Python module.
import bpy, bmesh, math, random, addon_utils, base64, json
import numpy as np
from mathutils import Matrix, Vector
P = dict(persimmon=0xd9622b, teal=0x17807a, mustard=0xd99a12, rose=0xc4677a, lake=0x3f7fb3, moss=0x5f8a2e, plum=0x7a4b78,
         walnut=0x5a3b25, oak=0xb9854f, pale=0xd2a873, linen=0xe3d3b8, oat=0xd8c19a, clay=0xb8653f, dark=0x2f2823, char=0x453a33,
         cream=0xeadcc2, steel=0x9c968d, brass=0xc08f3c, leaf=0x5d7f3a, leaf2=0x3f6a3c, soil=0x4a3323, skin1=0xc98f63, skin2=0x8d5a3a, skin3=0xe0b088)
def lin(c):
    c/=255; return c/12.92 if c<=.04045 else ((c+.055)/1.055)**2.4
def rgb(h): h=P.get(h,h); return (lin(h>>16&255),lin(h>>8&255),lin(h&255),1)
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True); addon_utils.enable('cycles')
    s=bpy.context.scene; s.render.engine='CYCLES'; s.cycles.device='CPU'; s.cycles.use_denoising=True; s.cycles.max_bounces=5
    s.view_settings.view_transform='Standard'; return s
M={}
def mat(c, rough=.6, metal=0, emit=0, wood=None):
    k=(c,rough,metal,emit,wood)
    if k in M: return M[k]
    m=bpy.data.materials.new(str(k)); m.use_nodes=True; n=m.node_tree; b=n.nodes.get('Principled BSDF')
    b.inputs['Base Color'].default_value=rgb(c); b.inputs['Roughness'].default_value=rough; b.inputs['Metallic'].default_value=metal
    if emit: b.inputs['Emission Color'].default_value=rgb(c); b.inputs['Emission Strength'].default_value=emit
    if wood:
        g=n.nodes.new('ShaderNodeNewGeometry'); mp=n.nodes.new('ShaderNodeMapping'); nz=n.nodes.new('ShaderNodeTexNoise'); r=n.nodes.new('ShaderNodeValToRGB')
        sc={'x':(.7,14,14),'y':(14,.7,14),'z':(14,14,.7)}[wood]
        mp.inputs['Scale'].default_value=sc; nz.inputs['Scale'].default_value=1.4; nz.inputs['Detail'].default_value=5; nz.inputs['Distortion'].default_value=.6
        a=rgb(c); r.color_ramp.elements[0].color=(a[0]*.62,a[1]*.58,a[2]*.52,1); r.color_ramp.elements[1].color=(min(1,a[0]*1.18),min(1,a[1]*1.16),min(1,a[2]*1.12),1)
        r.color_ramp.elements[0].position=.3; r.color_ramp.elements[1].position=.72
        n.links.new(g.outputs['Position'],mp.inputs['Vector']); n.links.new(mp.outputs['Vector'],nz.inputs['Vector']); n.links.new(nz.outputs[0],r.inputs['Fac']); n.links.new(r.outputs['Color'],b.inputs['Base Color'])
    m['hex']=P.get(c,c); m['rough']=rough; m['metal']=metal; m['emit']=emit; M[k]=m; return m
GROUP='static'; GROUPS={}
def link(o,m):
    bpy.context.scene.collection.objects.link(o)
    if m: o.data.materials.append(m)
    GROUPS.setdefault(GROUP,[]).append(o); return o
class group:
    def __init__(s,n): s.n=n
    def __enter__(s):
        global GROUP; s.p=GROUP; GROUP=s.n
    def __exit__(s,*a):
        global GROUP; GROUP=s.p
def place(o,loc,rot):
    o.location=loc; o.rotation_euler=[math.radians(a) for a in rot]; return o
def box(size,loc,m,r=.04,rot=(0,0,0),seg=3):
    bm=bmesh.new(); bmesh.ops.create_cube(bm,size=1); bmesh.ops.scale(bm,vec=size,verts=bm.verts)
    r=min(r,min(size)*.49)
    if r>0: bmesh.ops.bevel(bm,geom=bm.edges[:],offset=r,segments=seg,profile=.5,affect='EDGES')
    me=bpy.data.meshes.new('b'); bm.to_mesh(me); bm.free()
    o=link(bpy.data.objects.new('b',me),m); smooth(o); return place(o,loc,rot)
def smooth(o):
    # smooth shading that keeps large flat faces flat
    me=o.data; me.polygons.foreach_set('use_smooth',[True]*len(me.polygons)); me.update()
    vn=np.zeros((len(me.vertices),3))
    for p in me.polygons:
        for v in p.vertices: vn[v]+=np.array(p.normal)*p.area**2
    vn/=np.maximum(np.linalg.norm(vn,axis=1,keepdims=True),1e-12); me.normals_split_custom_set_from_vertices([tuple(v) for v in vn])
def lathe(prof,loc,m,n=40,rot=(0,0,0),flat=()):
    # prof: [(radius,z)...] bottom to top; a repeated point makes a crisp edge
    vs=[];fs=[]
    for r,z in prof:
        for i in range(n): a=2*math.pi*i/n; vs.append((max(r,1e-4)*math.cos(a),max(r,1e-4)*math.sin(a),z))
    for j in range(len(prof)-1):
        if prof[j]==prof[j+1]: continue
        for i in range(n): fs.append((j*n+i,j*n+(i+1)%n,(j+1)*n+(i+1)%n,(j+1)*n+i))
    me=bpy.data.meshes.new('l'); me.from_pydata(vs,[],fs); me.update()
    me.polygons.foreach_set('use_smooth',[True]*len(me.polygons)); o=link(bpy.data.objects.new('l',me),m); return place(o,loc,rot)
def cyl(r,h,loc,m,rot=(0,0,0),b=.03,n=36):
    b=min(b,r*.45,h*.45); return lathe([(0,0),(0,0),(r-b,0),(r-b,0),(r-b*.3,b*.3),(r,b),(r,b),(r,h-b),(r,h-b),(r-b*.3,h-b*.3),(r-b,h),(r-b,h),(0,h)],loc,m,n,rot)
def ball(r,loc,m,s=(1,1,1),n=28):
    k=14; o=lathe([(r*math.sin(math.pi*i/k),-r*math.cos(math.pi*i/k)) for i in range(k+1)],loc,m,n); o.scale=s; return o
def tube(pts,r,m,n=12,loc=(0,0,0),cyc=False):
    c=bpy.data.curves.new('c','CURVE'); c.dimensions='3D'; c.bevel_depth=r; c.bevel_resolution=3; c.resolution_u=8; c.use_fill_caps=True
    sp=c.splines.new('NURBS'); sp.points.add(len(pts)-1); sp.use_endpoint_u=not cyc; sp.use_cyclic_u=cyc; sp.order_u=min(4,len(pts))
    for p,q in zip(sp.points,pts): p.co=(*q,1)
    o=bpy.data.objects.new('c',c); bpy.context.scene.collection.objects.link(o); dg=bpy.context.evaluated_depsgraph_get()
    me=bpy.data.meshes.new_from_object(o.evaluated_get(dg)); bpy.data.objects.remove(o); me.materials.clear()
    o=link(bpy.data.objects.new('t',me),m); me.polygons.foreach_set('use_smooth',[True]*len(me.polygons)); o.location=loc; return o
def text(s,size,loc,m,rot=(90,0,0),ext=.01,align='CENTER',font=None):
    c=bpy.data.curves.new('x','FONT'); c.body=s; c.size=size; c.extrude=ext; c.align_x=align; c.align_y='CENTER'
    if font: c.font=font
    o=bpy.data.objects.new('x',c); bpy.context.scene.collection.objects.link(o); dg=bpy.context.evaluated_depsgraph_get()
    me=bpy.data.meshes.new_from_object(o.evaluated_get(dg)); bpy.data.objects.remove(o); me.materials.clear()
    return place(link(bpy.data.objects.new('x',me),m),loc,rot)
def leaf(L,W,loc,m,yaw,pitch,curl=.5):
    n=7;vs=[];fs=[]
    for i in range(n+1):
        t=i/n; w=W*math.sin(math.pi*min(1,t*.93+.07))**.8*(1-t*.25); x=L*t; z=-curl*L*t*t
        vs+=[(x,-w/2,z+.12*w),(x,0,z),(x,w/2,z+.12*w)]
        if i<n: a=i*3; fs+=[(a,a+3,a+4,a+1),(a+1,a+4,a+5,a+2)]
    me=bpy.data.meshes.new('lf'); me.from_pydata(vs,[],fs); me.polygons.foreach_set('use_smooth',[True]*len(fs)); me.update()
    o=link(bpy.data.objects.new('lf',me),m); o.matrix_world=Matrix.Translation(loc)@Matrix.Rotation(yaw,4,'Z')@Matrix.Rotation(-pitch,4,'Y'); return o
def plant(x,y,z,s=1,pot='clay',n=13,seed=1,tall=1):
    R=random.Random(seed)
    lathe([(0,0),(0,0),(.2*s,0),(.2*s,0),(.29*s,.42*s),(.29*s,.42*s),(.25*s,.42*s),(.24*s,.34*s),(.24*s,.34*s),(0,.34*s)],(x,y,z),mat(pot,.8))
    cyl(.235*s,.03*s,(x,y,z+.33*s),mat('soil',.95))
    for i in range(n):
        ya=i*2.4+R.random()*.5; pi=.5+R.random()*.85
        leaf(s*(.6+.4*R.random())*tall,s*.2,(x+.04*math.cos(ya),y+.04*math.sin(ya),z+.36*s),mat('leaf' if i%3 else 'leaf2',.6),ya,pi,.45+.3*R.random())
def bm_world(o): bpy.context.view_layer.update(); return o.matrix_world
def dyn_export(name,pivot):
    # flat list of triangles with colour per vertex, three.js axes (x, z, -y), relative to the pivot
    pos=[];nor=[];col=[];rm=[]
    bpy.context.view_layer.update()
    for o in GROUPS[name]:
        me=o.data; me.calc_loop_triangles(); mw=o.matrix_world; nm=mw.to_3x3().inverted().transposed(); cn=me.corner_normals; m=o.data.materials[0]; h=m['hex']
        for t in me.loop_triangles:
            for l,v in zip(t.loops,t.vertices):
                p=mw@me.vertices[v].co-Vector(pivot); q=(nm@cn[l].vector).normalized()
                pos+=[p.x,p.z,-p.y]; nor+=[q.x,q.z,-q.y]; col+=[h>>16&255,h>>8&255,h&255]; rm+=[m['rough'],m['metal'],m['emit']]
    # index identical corners
    V=np.array(pos,np.float32).reshape(-1,3); N=np.array(nor,np.float32).reshape(-1,3); C=np.array(col,np.uint8).reshape(-1,3); Rm=np.array(rm,np.float32).reshape(-1,3)
    key=np.concatenate([np.round(V,4),np.round(N,2),C,Rm],1); _,ix,inv=np.unique(key,axis=0,return_index=True,return_inverse=True)
    return dict(p=b64(V[ix]),n=b64((N[ix]*127).astype(np.int8)),c=b64(C[ix]),e=b64((np.clip(Rm[ix][:,2],0,1)*255).astype(np.uint8)),i=b64(inv.reshape(-1).astype(np.uint32)),pivot=[pivot[0],pivot[2],-pivot[1]],tris=len(V)//3)
def b64(a): return base64.b64encode(a.tobytes()).decode()
def join(objs,name):
    bpy.ops.object.select_all(action='DESELECT')
    for o in objs: o.select_set(True)
    bpy.context.view_layer.objects.active=objs[0]; bpy.ops.object.join(); o=bpy.context.view_layer.objects.active; o.name=name
    bpy.ops.object.transform_apply(location=True,rotation=True,scale=True); return o
def cam(loc,look,lens=50):
    s=bpy.context.scene; c=bpy.data.objects.new('cam',bpy.data.cameras.new('cam')); s.collection.objects.link(c); s.camera=c; c.location=loc; c.data.lens=lens
    c.rotation_euler=(Vector(look)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); return c
def light(kind,loc,look,energy,color=(1,1,1),size=1):
    d=bpy.data.lights.new('L',kind); d.energy=energy; d.color=color
    if kind=='AREA': d.size=size
    elif kind=='SUN': d.angle=size
    else: d.shadow_soft_size=size
    o=bpy.data.objects.new('L',d); bpy.context.scene.collection.objects.link(o); o.location=loc; o.rotation_euler=(Vector(look)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); return o
def world(c,s):
    w=bpy.data.worlds.new('w'); bpy.context.scene.world=w; w.use_nodes=True; b=w.node_tree.nodes.get('Background') or w.node_tree.nodes.new('ShaderNodeBackground'); b.inputs[0].default_value=rgb(c); b.inputs[1].default_value=s
def render(path,w,h,spp,transparent=False):
    s=bpy.context.scene; s.render.resolution_x=w; s.render.resolution_y=h; s.cycles.samples=spp; s.render.filepath=path; s.render.film_transparent=transparent
    s.render.image_settings.file_format='PNG'; s.render.image_settings.color_mode='RGBA' if transparent else 'RGB'; bpy.ops.render.render(write_still=True)
