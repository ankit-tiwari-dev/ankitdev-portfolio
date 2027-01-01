import bpy,bmesh,math,os,sys,mathutils
fsize=os.path.getsize
from mathutils import Vector as V, Matrix as M
HERE=os.path.dirname(os.path.abspath(__file__)).replace("\\","/")+"/";S=HERE+"in/";OUT=HERE+"out/"
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s=bpy.context.scene;s.render.engine='CYCLES';s.cycles.device='CPU';s.cycles.use_denoising=True;s.view_settings.view_transform='AgX';s.world=bpy.data.worlds.new('w');s.world.use_nodes=True;return s
def img(p,nc=False):
    i=bpy.data.images.load(p,check_existing=True)
    if nc:i.colorspace_settings.name='Non-Color'
    return i
def mat(n,col=(.8,.8,.8),rough=.5,metal=0,tex=None,rtex=None,ntex=None,nstr=1,scale=None,emit=None,es=1,uv=None):
    m=bpy.data.materials.new(n);m.use_nodes=True;t=m.node_tree;b=t.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value=(*col,1);b.inputs['Roughness'].default_value=rough;b.inputs['Metallic'].default_value=metal
    def tx(p,nc):
        k=t.nodes.new('ShaderNodeTexImage');k.image=img(p,nc);return k
    if tex:t.links.new(tx(tex,False).outputs[0],b.inputs['Base Color'])
    if rtex:t.links.new(tx(rtex,True).outputs[0],b.inputs['Roughness'])
    if ntex:
        nm=t.nodes.new('ShaderNodeNormalMap');nm.inputs[0].default_value=nstr;t.links.new(tx(ntex,True).outputs[0],nm.inputs[1]);t.links.new(nm.outputs[0],b.inputs['Normal'])
    if emit:
        b.inputs['Emission Color'].default_value=(*emit,1);b.inputs['Emission Strength'].default_value=es
    return m
def obj(n,bm,m,smooth=True,col=None):
    me=bpy.data.meshes.new(n);bm.to_mesh(me);bm.free();o=bpy.data.objects.new(n,me);bpy.context.scene.collection.objects.link(o)
    for x in (m if isinstance(m,list) else [m]):me.materials.append(x)
    if smooth:
        for p in me.polygons:p.use_smooth=True
    return o
def cubeuv(o,s=1.,off=(0,0)):
    me=o.data;uv=me.uv_layers.new(name='UVMap') if 'UVMap' not in me.uv_layers else me.uv_layers['UVMap']
    for p in me.polygons:
        n=p.normal;a=max(range(3),key=lambda i:abs(n[i]))
        for li in p.loop_indices:
            c=o.matrix_world@me.vertices[me.loops[li].vertex_index].co
            u=(c.y,c.z) if a==0 else (c.x,c.z) if a==1 else (c.x,c.y)
            uv.data[li].uv=(u[0]*s+off[0],u[1]*s+off[1])
def box(n,c,d,m,bev=.003,seg=3,rot=None,uvs=1.):
    bm=bmesh.new();bmesh.ops.create_cube(bm,size=1);bmesh.ops.scale(bm,vec=d,verts=bm.verts)
    if bev:bmesh.ops.bevel(bm,geom=bm.edges[:],offset=min(bev,min(d)*.49),segments=seg,profile=.5,affect='EDGES')
    o=obj(n,bm,m);T=M.Translation(c)
    if rot:T=T@mathutils.Euler(rot).to_matrix().to_4x4()
    o.matrix_world=T;cubeuv(o,uvs);wn(o);return o
def wn(o):
    mm=o.modifiers.new('wn','WEIGHTED_NORMAL');mm.keep_sharp=True;return o
def lathe(n,prof,m,seg=48,loc=(0,0,0),fl=None):
    bm=bmesh.new();r=[]
    for i in range(seg):
        a=2*math.pi*i/seg;row=[]
        for x,z in prof:
            k=x*(1+(fl(a,z) if fl else 0));row.append(bm.verts.new((k*math.cos(a),k*math.sin(a),z)))
        r.append(row)
    for i in range(seg):
        for j in range(len(prof)-1):
            q=[r[i][j],r[(i+1)%seg][j],r[(i+1)%seg][j+1],r[i][j+1]]
            bm.faces.new(q)
    bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=1e-6);bmesh.ops.recalc_face_normals(bm,faces=bm.faces)
    o=obj(n,bm,m);o.location=loc;bpy.context.view_layer.update();cubeuv(o,4);return o
def tube_(n,pts,r,m,res=10,seg=6):
    cu=bpy.data.curves.new(n,'CURVE');cu.dimensions='3D';cu.bevel_depth=r;cu.bevel_resolution=max(1,seg//2-1);cu.resolution_u=res;cu.use_fill_caps=True
    s=cu.splines.new('BEZIER');s.bezier_points.add(len(pts)-1)
    for b,p in zip(s.bezier_points,pts):b.co=p;b.handle_left_type=b.handle_right_type='AUTO'
    o=bpy.data.objects.new(n,cu);bpy.context.scene.collection.objects.link(o);cu.materials.append(m)
    sel([o]);bpy.ops.object.convert(target='MESH');o=bpy.context.object;bpy.ops.object.shade_smooth()
    if 'UVMap' not in o.data.uv_layers:cubeuv(o,4)
    return o
def tube(n,pts,r,m,res=10,seg=6):
    # Catmull-Rom sampled polyline so cables never overshoot
    P=[V(p) for p in pts];P=[P[0]*2-P[1]]+P+[P[-1]*2-P[-2]];o=[]
    for i in range(1,len(P)-2):
        for k in range(res):
            t=k/res;a,b,c,d=P[i-1:i+3];q=.5*((2*b)+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3)
            lo=min(b.z,c.z);q.z=max(q.z,lo);o.append(q)
    o.append(P[-2]);cu=bpy.data.curves.new(n,'CURVE');cu.dimensions='3D';cu.bevel_depth=r;cu.bevel_resolution=max(1,seg//2-1);cu.use_fill_caps=True
    s=cu.splines.new('POLY');s.points.add(len(o)-1)
    for b,p in zip(s.points,o):b.co=(*p,1)
    ob=bpy.data.objects.new(n,cu);bpy.context.scene.collection.objects.link(ob);cu.materials.append(m)
    sel([ob]);bpy.ops.object.convert(target='MESH');ob=bpy.context.object;bpy.ops.object.shade_smooth()
    if 'UVMap' not in ob.data.uv_layers:cubeuv(ob,4)
    return ob
def lmuv(os,margin=.004,ph_names=()):
    for o in os:
        u=o.data.uv_layers
        if 'UVMap' not in u:u.new(name='UVMap')
        for x in [x.name for x in u if x.name not in('UVMap','LM')]:u.remove(u[x])
        own=not any(o.name.startswith(p) for p in ph_names)
        if 'LM' not in u:u.new(name='LM')
        u['LM'].active=True
        if own:
            sel([o]);bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.uv.smart_project(angle_limit=math.radians(66),island_margin=0,area_weight=0,correct_aspect=False,scale_to_bounds=False);bpy.ops.object.mode_set(mode='OBJECT')
    sel(os);bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.uv.select_all(action='SELECT');bpy.ops.uv.average_islands_scale();bpy.ops.uv.pack_islands(margin=margin,rotate=True);bpy.ops.object.mode_set(mode='OBJECT')
def bake(os,name,w,h,sp):
    import numpy as np
    im=bpy.data.images.new(name,w,h,float_buffer=True,alpha=False);im.colorspace_settings.name='Non-Color'
    ms={m for o in os for m in o.data.materials if m}
    nodes=[]
    for m in ms:
        t=m.node_tree;n=t.nodes.new('ShaderNodeTexImage');n.image=im
        for k in t.nodes:k.select=False
        n.select=True;t.nodes.active=n;nodes.append((t,n))
    s=bpy.context.scene;s.cycles.samples=sp;b=s.render.bake;b.use_pass_direct=True;b.use_pass_indirect=True;b.use_pass_color=False;b.margin=6;b.margin_type='EXTEND'
    met=[]
    for m in ms:
        p=m.node_tree.nodes.get('Principled BSDF')
        if p:
            i=p.inputs['Metallic'];lk=[(l.from_socket) for l in i.links];met.append((m,i.default_value,lk))
            for l in list(i.links):m.node_tree.links.remove(l)
            i.default_value=0
    sel(os);bpy.ops.object.bake(type='DIFFUSE',use_clear=True)
    for m,v,lk in met:
        i=m.node_tree.nodes['Principled BSDF'].inputs['Metallic'];i.default_value=v
        for f in lk:m.node_tree.links.new(f,i)
    for t,n in nodes:t.nodes.remove(n)
    a=np.empty(w*h*4,np.float32);im.pixels.foreach_get(a);a=a.reshape(h,w,4)[...,:3]
    np.save(OUT+''+name+'.npy',a);print('@@bake',name,a.max(),np.percentile(a,99),flush=True);return a
def paint(o):
    """plain colours become vertex colours, so a whole rack needs two or three materials instead of a dozen"""
    me=o.data
    if 'Col' not in me.color_attributes:me.color_attributes.new('Col','BYTE_COLOR','CORNER')
    col=me.color_attributes['Col'].data;sl=[s.material for s in o.material_slots]
    for p in me.polygons:
        m=sl[p.material_index] if sl else None;c=(1,1,1,1)
        if m and 'vc' in m:c=m['vc']
        for li in p.loop_indices:col[li].color=c
def vcmat(k):
    n='paint_'+k
    if n in bpy.data.materials:return bpy.data.materials[n]
    m=mat(n,(1,1,1),{'matte':.5,'metal':.3,'gloss':.14}[k],{'matte':0,'metal':.9,'gloss':0}[k]);t=m.node_tree;a=t.nodes.new('ShaderNodeVertexColor');a.layer_name='Col';t.links.new(a.outputs[0],t.nodes['Principled BSDF'].inputs['Base Color']);return m
def joinx(os,name):
    dg=bpy.context.evaluated_depsgraph_get();bm=bmesh.new();mats=[];nor=[]
    for o in os:
        e=o.evaluated_get(dg);me=bpy.data.meshes.new_from_object(e,preserve_all_data_layers=True,depsgraph=dg);me.transform(o.matrix_world)
        if o.matrix_world.determinant()<0:me.flip_normals()
        for u in [u.name for u in me.uv_layers if u.name not in('UVMap','LM')]:me.uv_layers.remove(me.uv_layers[u])
        if 'UVMap' not in me.uv_layers:me.uv_layers.new(name='UVMap')
        for c in [c.name for c in me.color_attributes]:me.color_attributes.remove(me.color_attributes[c])
        me.color_attributes.new('Col','BYTE_COLOR','CORNER');cd=me.color_attributes['Col'].data;mp=[];cs=[]
        for s_ in o.material_slots:
            m=s_.material;cs.append(tuple(m['vc']) if m and 'vc' in m else (1,1,1,1))
            if m and 'vc' in m:m=vcmat(m['kind'])
            if m not in mats:mats.append(m)
            mp.append(mats.index(m))
        for p in me.polygons:
            c=cs[p.material_index] if cs else (1,1,1,1)
            for li in p.loop_indices:cd[li].color=c
        idx=[mp[p.material_index] if mp else 0 for p in me.polygons];me.polygons.foreach_set('material_index',idx)
        nor+=[tuple(c.vector) for c in me.corner_normals];bm.from_mesh(me);bpy.data.meshes.remove(me)
    m=bpy.data.meshes.new(name);bm.to_mesh(m);bm.free()
    for x in mats:m.materials.append(x)
    m.polygons.foreach_set('use_smooth',[True]*len(m.polygons));m.normals_split_custom_set(nor);m.color_attributes.active_color_index=0
    for o in os:bpy.data.objects.remove(o)
    if name in bpy.data.objects:bpy.data.objects[name].name=name+'_old'
    n=bpy.data.objects.new(name,m);bpy.context.scene.collection.objects.link(n);bpy.context.view_layer.update();return n
def P(n,col,rough=.5,kind='matte'):
    m=mat(n,col,rough,.9 if kind=='metal' else 0);m['vc']=(*col,1);m['kind']=kind;return m
import json
LAB=json.load(open(S+'labels.json'))
def card(n,key,T,w,h,m,both=False):
    """flat printed piece: centred on T, facing -y"""
    bm=bmesh.new();f=bm.faces.new([bm.verts.new((x*w/2,0,z*h/2)) for x,z in((-1,-1),(1,-1),(1,1),(-1,1))]);uv=bm.loops.layers.uv.new('UVMap');a,b,c,d=LAB[key]
    for l,u in zip(f.loops,((a,b),(c,b),(c,d),(a,d))):l[uv].uv=u
    o=obj(n,bm,m,False);o.matrix_world=T;return o
def disc(n,key,T,r,m,seg=40):
    bm=bmesh.new();f=bm.faces.new([bm.verts.new((math.cos(i*2*math.pi/seg)*r,0,math.sin(i*2*math.pi/seg)*r)) for i in range(seg)]);uv=bm.loops.layers.uv.new('UVMap');a,b,c,d=LAB[key]
    for l in f.loops:l[uv].uv=(a+(c-a)*(l.vert.co.x/r*.49+.5),b+(d-b)*(l.vert.co.z/r*.49+.5))
    o=obj(n,bm,m,False);o.matrix_world=T;return o
def boxuv(n,c,d,key,m,rot=None,side=None):
    """box whose front (-y) and top carry a printed design"""
    o=box(n,c,d,m,min(d)*.04,1,rot=rot);uv=o.data.uv_layers['UVMap'].data;a,b,e,g=LAB[key]
    for p in o.data.polygons:
        for li in p.loop_indices:
            v=o.data.vertices[o.data.loops[li].vertex_index].co;u=v.x/d[0]+.5;w=(v.z/d[2]+.5) if abs(p.normal.y)>.5 else (v.y/d[1]+.5)*.2
            if abs(p.normal.x)>.5:u=.05
            uv[li].uv=(a+(e-a)*u,b+(g-b)*w)
    return o
def spot(loc,to,ang,col,p,soft=.03,blend=.6):
    l=bpy.data.lights.new('sp','SPOT');l.energy=p;l.color=col;l.spot_size=math.radians(ang);l.spot_blend=blend;l.shadow_soft_size=soft;o=bpy.data.objects.new('sp',l);bpy.context.scene.collection.objects.link(o);o.location=loc;o.rotation_euler=(V(to)-V(loc)).to_track_quat('-Z','Y').to_euler();return o
def export(os,f,q=82):
    for m in bpy.data.materials:
        if m.use_nodes:
            for n in list(m.node_tree.nodes):
                if n.type=='TEX_IMAGE' and n.image and 'paper_roughness' in n.image.name:m.node_tree.nodes.remove(n)
    sel(os);bpy.ops.export_scene.gltf(filepath=OUT+f,use_selection=True,export_format='GLB',export_image_format='WEBP',export_image_quality=q,export_apply=True,export_tangents=False,export_materials='EXPORT',export_vertex_color='MATERIAL')
    print('@@export',f,round(fsize(OUT+f)/1e6,2),flush=True)
def pano(loc,f,sp=200):
    s=bpy.context.scene;c=bpy.data.cameras.new('e');c.type='PANO';c.panorama_type='EQUIRECTANGULAR';o=bpy.data.objects.new('e',c);s.collection.objects.link(o);o.location=loc;o.rotation_euler=(math.pi/2,0,0);s.camera=o
    s.render.resolution_x=512;s.render.resolution_y=256;s.cycles.samples=sp;s.render.image_settings.file_format='HDR';s.render.filepath=OUT+f;bpy.ops.render.render(write_still=True);bpy.data.objects.remove(o);print('@@pano',f,flush=True)
def sel(os):
    bpy.ops.object.select_all(action='DESELECT')
    for o in os:o.select_set(True)
    bpy.context.view_layer.objects.active=os[0]
def ph(i,pick=None,loc=(0,0,0),rz=0,s=1,center=False,rot=None):
    b=set(bpy.data.objects);bpy.ops.import_scene.gltf(filepath=S+"m/"+i+"/"+i+".gltf");new=[o for o in bpy.data.objects if o not in b];keep=[]
    for o in new:
        if o.type!='MESH' or (pick and not any(o.name.startswith(p) for p in pick)):bpy.data.objects.remove(o)
        else:keep.append(o)
    for o in keep:
        mw=o.matrix_world.copy();o.parent=None
        if center:
            bb=[mw@V(c) for c in o.bound_box];mw=M.Translation(-V(((min(x.x for x in bb)+max(x.x for x in bb))/2,(min(x.y for x in bb)+max(x.y for x in bb))/2,min(x.z for x in bb))))@mw
        R=mathutils.Euler(rot).to_matrix().to_4x4() if rot else M.Rotation(rz,4,'Z')
        o.matrix_world=M.Translation(loc)@R@M.Scale(s,4)@mw
        if o.data.uv_layers:o.data.uv_layers[0].name='UVMap'
    bpy.context.view_layer.update();return keep
def area(n,loc,to,sx,sy,col,p):
    l=bpy.data.lights.new(n,'AREA');l.shape='RECTANGLE';l.size=sx;l.size_y=sy;l.color=col;l.energy=p;o=bpy.data.objects.new(n,l);bpy.context.scene.collection.objects.link(o);o.location=loc;o.rotation_euler=(V(to)-V(loc)).to_track_quat('-Z','Y').to_euler();return o
def cam(loc,to,fov,sx=0,sy=0):
    c=bpy.data.cameras.new('c');o=bpy.data.objects.new('c',c);bpy.context.scene.collection.objects.link(o);o.location=loc;o.rotation_euler=(V(to)-V(loc)).to_track_quat('-Z','Y').to_euler();c.sensor_fit='VERTICAL';c.angle=math.radians(fov);c.shift_x=sx;c.shift_y=sy;return o
def render(c,p,w,h,sp):
    s=bpy.context.scene;s.camera=c;s.render.resolution_x=w;s.render.resolution_y=h;s.cycles.samples=sp;s.render.filepath=p;s.render.image_settings.file_format='PNG';bpy.ops.render.render(write_still=True)
