# blender -b -P bake_room.py -- <quality> <parts: racks,hall,a,b,env,preview>
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import room;from room import *
Q=float(sys.argv[-2]);do=sys.argv[-1].split(',')
reset();s=bpy.context.scene;wd=bpy.data.worlds.new('w');s.world=wd;wd.use_nodes=True;w=wd.node_tree.nodes['Background'];w.inputs[0].default_value=(.10,.16,.30,1);w.inputs[1].default_value=.06
g=mats();F,C,ST=hall(g);floor=joinx(F,'floor');ceil=joinx(C,'hall');strip=joinx(ST,'strip');R=[];leds=[]
for i in range(6):k=rack(i,g);leds.append(k.leds);R.append(joinx(k.o,'rack%d'%i))
B={};fn={'test':bay_test,'proc':bay_proc,'med':bay_med,'stride':bay_stride,'inc':bay_inc,'tool':bay_tool};bl={}
for n,f in fn.items():k=f(g).place(xform(*BAY[n]));bl[n]=[(xform(*BAY[n])@V(p),d,t,BAY[n][0]) for p,d,t in k.leds];B[n]=joinx(k.o,n)
print('@@built',{o.name:len(o.data.polygons) for o in R+list(B.values())+[ceil]},flush=True)
SL=slots();first={};cop=[]
for sd,y,kd in SL:
    if kd not in first and 0<y<14:first[kd]=(sd,y);R[kd].matrix_world=xform(sd,y);continue
    c=bpy.data.objects.new('cp',R[kd].data);s.collection.objects.link(c);c.matrix_world=xform(sd,y);cop.append(c)
bpy.context.view_layer.update();print('@@slots',len(SL),first,flush=True)
# light: a cool line along the ceiling, a warm lamp in each project, the warm door at the end
for i in range(16):area('st',(0,Y0-.6+1.2*i,2.632),(0,Y0-.6+1.2*i,0),.07,1.05,(.64,.80,1),15)
for n,(sd,y) in BAY.items():
    T=xform(sd,y);a=lambda p:tuple(T@V(p))
    if n in('proc','med','stride'):area('b',a((0,.05,1.835)),a((0,.25,1.0)),.88,.05,(1,.90,.76) if n!='stride' else (1,.84,.66),{'proc':9,'med':9,'stride':11}[n]);spot(a((-.25,-.75,2.45)),a((0,.1,1.15)),48,(1,.86,.68),16)
    elif n=='tool':
        for x in(-.8,0,.8):spot(a((x,-.75,2.42)),a((x,0,1.22)),62,(1,.86,.66),30)
    else:spot(a((-.3,-.95,2.45)),a((0,0,1.2)),58,(1,.88,.72),46);spot(a((.45,-.95,2.2)),a((.05,0,1.1)),58,(.80,.88,1),16)
area('warm',(0,Y1-.12,1.1),(0,Y1-5,.8),1.15,1.9,(1,.56,.23),30)
bz=lambda o,nm,w_,h_,sp:bake([o] if not isinstance(o,list) else o,nm,w_,h_,max(8,int(sp*Q)))
if 'preview' in do:
    for n,(l,t,f) in {'hall':((0,-2.6,1.5),(0,6,1.2),50),'test':((.55,1.55,1.42),(-.9,1.85,1.1),62),'proc':((-.50,3.85,1.38),(.95,4.25,1.02),56),'stride':((-.62,8.75,1.35),(1.1,9.02,1.08),54),'tool':((-.80,13.6,1.4),(.9,13.8,1.2),80)}.items():
        if len(do)==1 or n in do:render(cam(l,t,f),OUT+'rm_%s.png'%n,760,500,24);print('@@pv',n,flush=True)
if 'hall' in do:
    lmuv([ceil],margin=.0012);lmuv([floor]);me=floor.data;u=me.uv_layers['LM'].data
    for p in me.polygons:
        for li in p.loop_indices:c=me.vertices[me.loops[li].vertex_index].co;u[li].uv=((c.x/(2*HW+.5)+.5)*.98+.01,(c.y-(Y0-1.2))/(Y1+1.5-Y0)*.99+.005)
    bz(floor,'lm_floor',256,2048,260);bz(ceil,'lm_hall',2048,1024,90);export([floor,ceil,strip],'hall.glb')
if 'racks' in do:
    for i,o in enumerate(R):lmuv([o],margin=.0008);bz(o,'lm_rack%d'%i,1024,1024,90)
    for o in R:o.matrix_world=M()
    bpy.context.view_layer.update();export(R,'racks.glb')
for nm,ks in(('a',('test','proc','med')),('b',('stride','inc','tool'))):
    if nm in do:os_=[B[k] for k in ks];lmuv(os_,margin=.001);bz(os_,'lm_bay_'+nm,2048,2048,120);export(os_,'bay_%s.glb'%nm)
if 'env' in do:pano((0,2.6,1.35),'env_room.hdr')
r3=lambda v:[round(x,4) for x in v]
json.dump({'slots':[[a,round(b,3),c] for a,b,c in SL],'racks':[[[*r3(p),*d,t] for p,d,t in l] for l in leds],'bays':{n:[[*r3(p),*d,t,sd] for p,d,t,sd in l] for n,l in bl.items()},'trail':[r3(xform(*BAY['stride'])@surf(x,y,.0025)) for x,y in trail()],'cable':[r3(xform(*BAY['proc'])@V(p)) for p in CAB]},open(OUT+'room.json','w'))
print('@@done')
