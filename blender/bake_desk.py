# blender -b -P bake_desk.py -- <quality 0..1>   bakes the desk at night, then the same desk after sunrise
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import desk;from lib import *
Q=float(sys.argv[-1]);s,G=desk.build()
if Q==0:bake=pano=lambda *a,**k:None   # quality 0: only write the model
PH=('book_','potted_','stationery_','desk_lamp');base=lambda o:o.name.split('.')[0]
kset=[o for o in G['props'] if base(o) in('keys','enter')]
near=[o for o in G['props'] if base(o) in('kbcase','kbplate','mouse','wheel','coaster','mug','mughandle','coffee','cable','boot','plug','mcable','kcable')]
far=[o for o in G['props'] if o not in near+kset]
grp={'keys':(kset,2048,2048,90),'desk':(G['desk'],2048,1024,130),'room':(G['room'],1024,1024,150),'shelf':(G['shelf'],1024,1024,200),'near':(near,1024,1024,180),'far':(far,1024,1024,180)}
for k,(os_,w,h,sp) in grp.items():lmuv(os_,ph_names=PH,margin=.0025 if k=='keys' else .004)
top=G['desk'][0];me=top.data;uv=me.uv_layers['LM'].data
for p in me.polygons:
    for li in p.loop_indices:
        c=me.vertices[me.loops[li].vertex_index].co;up=p.normal.z>.4
        uv[li].uv=((c.x/2.5+.5)*.996+.002,(c.y/.8+.5)*.88+.004) if up else ((c.x/2.5+.5)*.996+.002,.93+(c.z/.032+.5)*.02+(.03 if p.normal.y>0 else 0))
def backdrop(tex,gam,k):
    bm=bmesh.new();f=bm.faces.new([bm.verts.new(p) for p in((-7,4,-1),(6,4,-1),(6,4,5.5),(-7,4,5.5))]);u_=bm.loops.layers.uv.new('UVMap')
    for l,u in zip(f.loops,((0,0),(1,0),(1,1),(0,1))):l[u_].uv=u
    m=mat('bd',(0,0,0));t=m.node_tree;n=t.nodes.new('ShaderNodeTexImage');n.image=img(tex,True);g=t.nodes.new('ShaderNodeGamma');g.inputs[1].default_value=gam;t.links.new(n.outputs[0],g.inputs[0]);t.links.new(g.outputs[0],t.nodes['Principled BSDF'].inputs['Emission Color']);t.nodes['Principled BSDF'].inputs['Emission Strength'].default_value=k;return obj('bd',bm,m,False)
desk.lights(s,G)
for k,(os_,w,h,sp) in grp.items():bake(os_,'lm_'+k,w,h,max(8,int(sp*Q)))
b=backdrop(S+'tex/city.png',2,6);bulb=lathe('bulb',[(0,0),(.05,0),(.05,.004),(0,.004)],mat('bulb',(0,0,0),emit=(1,.62,.3),es=60),24,desk.LP)
pano((.27,-.2,.92),'env_desk.hdr');pano((1.6,-.35,1.62),'env_shelf.hdr');bpy.data.objects.remove(b);bpy.data.objects.remove(bulb)
for o in [o for o in bpy.data.objects if o.type=='LIGHT']:bpy.data.objects.remove(o)
desk.lights_day(s,G)
for k,(os_,w,h,sp) in grp.items():bake(os_,'day_'+k,w//2 if k=='keys' else w,h//2 if k=='keys' else h,max(8,int(sp*Q*.8)))
if os.path.exists(S+'tex/dawn.png'):b=backdrop(S+'tex/dawn.png',2.2,2.2)
pano((.27,-.2,.92),'env_day.hdr')
ent=[o for o in kset if base(o)=='enter'];ko=[o for o in kset if o not in ent];cf=[o for o in near if base(o)=='coffee'];near=[o for o in near if o not in cf]
export([joinx(G['desk'],'desk'),joinx(G['room'],'room'),joinx(G['shelf'],'shelf'),joinx(near,'near'),joinx(far,'far'),joinx(ko,'keys'),joinx(ent,'enter'),joinx(cf,'coffee'),joinx(G['screen'],'screen')],'desk.glb')
print('@@done')
