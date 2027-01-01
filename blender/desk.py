import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from lib import *
T=S+"t/"
def build():
    s=reset();G={}
    wood=mat('wood',tex=S+'tex/wood.png',rtex=T+'natural_walnut_veneer_Rough.jpg',ntex=T+'natural_walnut_veneer_nor_gl.jpg',nstr=.22)
    plaster=mat('plaster',ntex=T+'white_plaster_02_nor_gl.jpg',nstr=.8,col=(.20,.23,.27),rough=.9)
    dark=mat('darkmetal',(.035,.04,.05),.42,.6);blk=mat('blackplastic',(.022,.024,.028),.48);alu=mat('alu',(.55,.57,.6),.34,1)
    white=mat('whiteplastic',(.72,.70,.66),.42);keys=mat('keys',tex=S+'tex/keys.png',rough=.55);kb=mat('kbcase',(.16,.19,.25),.45,.3)
    scr=mat('screen',(0,0,0),.25);t=scr.node_tree;n=t.nodes.new('ShaderNodeTexImage');n.image=img(S+'tex/screen.png');b=t.nodes['Principled BSDF'];t.links.new(n.outputs[0],b.inputs['Emission Color']);b.inputs['Emission Strength'].default_value=2.6
    yel=mat('cable',(.86,.48,.06),.42);gold=mat('gold',(.95,.68,.25),.25,1);cork=mat('cork',(.36,.22,.12),.85);hole=mat('hole',(.008,.008,.01),.6);tea=mat('tea',(.62,.33,.15),.28)
    # desk
    top=box('desktop',(.12,0,.725),(2.5,.80,.032),wood,.004,3,uvs=1.5);G['desk']=[top]
    R=[]
    R.append(box('wallpier',(1.72,.62,1.35),(1.70,.16,2.7),plaster,.004,2,uvs=.8))
    R.append(box('wallunder',(-1.1,.60,.30),(4.0,.12,.70),plaster,0,uvs=.8))
    R.append(box('sill',(-1.08,.545,.665),(3.9,.17,.03),mat('sillm',(.30,.31,.33),.5),.004))
    for x in (-1.02,.845):R.append(box('fr',(x,.60,1.7),(.045,.07,2.1),dark,.004,2))
    R.append(box('fr',(-1.1,.60,.70),(4,.07,.045),dark,.004,2))
    # wall shelf: books, three cups, an honour plaque, a plant; three framed certificates above
    lab=mat('labels',tex=S+'tex/labels.png',rough=.5)
    R0=R;R=[]
    R.append(box('shelf',(1.62,.43,1.42),(1.16,.22,.026),wood,.003))
    x=1.066
    for k in(1,7):
        o=ph('book_encyclopedia_set_01',['book_encyclopedia_set_01_book%02d'%k],center=True)[0];w=o.dimensions.x;o.matrix_world=M.Translation((x+w/2,.43,1.433))@o.matrix_world;x+=w+.002;R.append(o)
    R+=[o for o in ph('potted_plant_04',['potted_plant_04_pot','potted_plant_04_dirt','potted_plant_04_plant','potted_plant_04_ground'],(2.10,.43,1.433))]
    G['cups']=[]
    base=mat('cupbase',(.035,.03,.028),.3)
    def cup(x,h,col,key):
        m=mat('cup'+key,col,.2,1);z=1.433;r=h*.20;bz=h*.26;K=[]
        K.append(box('cbase',(x,.42,z+bz/2),(r*2.1,r*2.1,bz),base,.004,2));K.append(box('cbase',(x,.42,z+.006),(r*2.45,r*2.45,.012),base,.002,2))
        K.append(card('cplate','tr'+key,M.Translation((x,.42-r*1.05-.0008,z+bz*.52)),r*1.5,r*.54,lab))
        pr=[(0,bz),(.55*r,bz),(.58*r,bz+.02*h),(.20*r,bz+.09*h),(.15*r,bz+.17*h),(.24*r,bz+.22*h),(.30*r,bz+.235*h),(.24*r,bz+.25*h),(.52*r,bz+.31*h),(.84*r,bz+.42*h),(.97*r,bz+.56*h),(1.0*r,bz+.70*h),(1.07*r,bz+.735*h),(1.05*r,bz+.745*h),(.94*r,bz+.72*h),(.90*r,bz+.56*h),(.74*r,bz+.42*h),(.0,bz+.34*h)]
        K.append(lathe('cup',pr,m,40,(x,.42,z)))
        for s in(-1,1):K.append(tube('chandle',[(x+s*.95*r,.42,z+bz+.66*h),(x+s*1.42*r,.42,z+bz+.68*h),(x+s*1.55*r,.42,z+bz+.54*h),(x+s*1.15*r,.42,z+bz+.40*h),(x+s*.70*r,.42,z+bz+.40*h)],r*.085,m,8,8))
        for o in K:bpy.context.view_layer.update();cubeuv(o,4) if not o.name.startswith('cplate') else None
        return K
    G['cups']+=cup(1.36,.205,(.78,.80,.84),'1');G['cups']+=cup(1.555,.245,(1.0,.66,.20),'0');G['cups']+=cup(1.745,.185,(.80,.42,.22),'2')
    # honour plaque on a small stand
    tl=(math.radians(-12),0,0);G['cups'].append(box('plaque',(1.925,.44,1.515),(.135,.016,.165),base,.004,2,rot=tl));Tq=M.Translation((1.925,.44,1.515))@M.Rotation(tl[0],4,'X')
    gm=mat('medal',(1.0,.66,.20),.24,1);G['cups'].append(card('pplate','tr3',Tq@M.Translation((0,-.0088,-.052)),.108,.032,lab))
    md=lathe('medal',[(0,0),(.034,0),(.036,.002),(.036,.005),(.031,.0055),(.030,.004),(0,.004)],gm,40);md.matrix_world=Tq@M.Translation((0,-.008,.022))@M.Rotation(math.pi/2,4,'X');bpy.context.view_layer.update();cubeuv(md,4);G['cups'].append(md)
    st=[];bm=bmesh.new();vs=[bm.verts.new((math.cos(math.pi/2+i*math.pi/5)*(.021 if i%2==0 else .009),0,math.sin(math.pi/2+i*math.pi/5)*(.021 if i%2==0 else .009))) for i in range(10)];bm.faces.new(vs);so=obj('star',bm,gm,False);so.matrix_world=Tq@M.Translation((0,-.0128,.022));bpy.context.view_layer.update();cubeuv(so,4);G['cups'].append(so)
    frm=mat('frame',(.045,.035,.03),.35);mt=mat('mount',(.80,.78,.72),.8)
    for i,x in enumerate((1.27,1.62,1.97)):
        z=1.93;w,h=.265,.193;R.append(box('mount',(x,.532,z),(w+.05,.010,h+.05),mt,0));R.append(card('cert','c%d'%i,M.Translation((x,.5255,z)),w,h,lab))
        for dx,dz,sx,sz in((-1,0,.018,h+.082),(1,0,.018,h+.082),(0,1,w+.046,.018),(0,-1,w+.046,.018)):R.append(box('fr',(x+dx*(w+.064)/2,.524,z+dz*(h+.064)/2),(sx,.028,sz),frm,.003,2))
    brass=mat('brass',(.80,.55,.24),.28,1)
    R.append(box('pl',(1.62,.395,2.225),(.62,.05,.022),brass,.008,3))
    for x in(1.42,1.82):R.append(tube('plarm',[(x,.54,2.16),(x,.47,2.20),(x,.40,2.226)],.005,brass,6,8))
    G['shelf']=R+G.pop('cups');R=R0
    # wall plate with two real sockets
    pc=(.945,.532,.880);pl=box('plate',pc,(.086,.014,.086),white,.003,3)
    for dx in (-.018,.018):
        c=box('cut',(pc[0]+dx,pc[1],pc[2]-.004),(.0118,.08,.0092),hole,0);m=pl.modifiers.new('b','BOOLEAN');m.object=c;m.operation='DIFFERENCE';m.solver='EXACT'
        c2=box('cut',(pc[0]+dx,pc[1],pc[2]-.0095),(.0062,.08,.004),hole,0);m=pl.modifiers.new('b','BOOLEAN');m.object=c2;m.operation='DIFFERENCE';m.solver='EXACT'
    sel([pl]);pl.data.materials.append(hole);bpy.ops.object.convert(target='MESH')
    for o in [o for o in bpy.data.objects if o.name.startswith('cut')]:bpy.data.objects.remove(o)
    cubeuv(pl,4);R.append(pl)
    pl_=R[[o.name.startswith('plate') for o in R].index(True)] if any(o.name.startswith('plate') for o in R) else pl
    [pl_.modifiers.remove(m) for m in list(pl_.modifiers) if m.type=='WEIGHTED_NORMAL'];pl_.data.shade_flat()
    for i in range(8):R.append(box('pin',(pc[0]+.018-.00385+i*.0011,pc[1]+.0005,pc[2]-.0004),(.0005,.010,.0004),gold,0,rot=(.35,0,0)))
    for dx in(-.018,.018):R.append(box('bez',(pc[0]+dx,pc[1]-.0074,pc[2]+.0055),(.0165,.0012,.0014),blk,.0004,1))
    G['room']=R
    P=[]
    # monitor
    mz=1.045;mr=(math.radians(-2),0,math.radians(-9));Mx=M.Translation((.20,.17,mz))@mathutils.Euler(mr).to_matrix().to_4x4()
    def mk(o):o.matrix_world=Mx@o.matrix_world;bpy.context.view_layer.update();return o
    P.append(mk(box('monbody',(0,.013,0),(.622,.022,.366),blk,.007,4)));P.append(mk(box('monback',(0,.034,-.02),(.34,.03,.2),blk,.012,4)));P.append(mk(box('neck',(0,.052,-.12),(.055,.016,.36),alu,.006,3)))
    P.append(mk(box('foot',(0,.03,-.300),(.25,.19,.009),alu,.004,3)))
    bm=bmesh.new();vs=[bm.verts.new((x,.0017,z)) for x,z in((-.304,-.171),(.304,-.171),(.304,.171),(-.304,.171))];f=bm.faces.new(vs);uvl=bm.loops.layers.uv.new('UVMap')
    for l,u in zip(f.loops,((0,0),(1,0),(1,1),(0,1))):l[uvl].uv=u
    sc=obj('screen',bm,scr,False);mk(sc)
    # keyboard
    U=.01905;KW,KH=16*U,6*U;Kx=M.Translation((.13,-.185,.741))@M.Rotation(math.radians(-3),4,'Z')@M.Rotation(math.radians(4.5),4,'X')
    def kk(o):o.matrix_world=Kx@o.matrix_world;bpy.context.view_layer.update();return o
    P.append(kk(box('kbcase',(0,0,.010),(KW+.016,KH+.016,.020),kb,.005,4)))
    P.append(kk(box('kbplate',(0,0,.0205),(KW,KH,.001),blk,0)))
    rows=[[1]*16,[1]*13+[2,1],[1.5]+[1]*12+[1.5,1],[1.75]+[1]*11+[2.25,1],[2.25]+[1]*10+[1.75,1,1],[1.25]*3+[6.25]+[1]*6]
    kb_=bmesh.new();uvl=kb_.loops.layers.uv.new('UVMap');en=None
    for j,r in enumerate(rows):
        X=0
        for i,w in enumerate(r):
            isE=(j==3 and i==12);tb=bmesh.new() if isE else kb_
            if isE:tu=tb.loops.layers.uv.new('UVMap')
            else:tu=uvl
            cx=-KW/2+(X+w/2)*U;cy=KH/2-(j+.5)*U;hx=w*U/2-.0005;hy=U/2-.0005;tl=[.10,.05,.0,-.04,-.09,-.09][j];h=[.0098,.0090,.0082,.0080,.0082,.0082][j]
            a=bmesh.new();bmesh.ops.create_cube(a,size=2)
            for v in a.verts:
                tp=v.co.z>0;v.co=(v.co.x*(hx-(.0026 if tp else 0)),v.co.y*(hy-(.0024 if tp else 0))+(.0008 if tp else 0),h if tp else 0)
                if tp:v.co.z+=v.co.y*tl
            bmesh.ops.bevel(a,geom=a.edges[:],offset=.0011,segments=3,profile=.5,affect='EDGES')
            vm={}
            for v in a.verts:vm[v]=tb.verts.new((v.co.x+cx,v.co.y+cy,v.co.z+.0245))
            for f in a.faces:
                nf=tb.faces.new([vm[v] for v in f.verts])
                for l in nf.loops:
                    q=l.vert.co;u=(q.x+KW/2)/KW;vv=(q.y+KH/2)/KH;l[tu].uv=(u,vv)
            a.free()
            if isE:en=tb
            X+=w
    KO=kk(obj('keys',kb_,keys));EO=kk(obj('enter',en,keys));P.append(KO);P.append(EO)
    kcp=None
    # mouse
    bm=bmesh.new();bmesh.ops.create_uvsphere(bm,u_segments=32,v_segments=20,radius=1)
    for v in bm.verts:
        x,y,z=v.co;p=lambda a,e:math.copysign(abs(a)**e,a);v.co=(p(x,.8)*.031,p(y,.85)*.058,max(z,0)**.75*(.036-.010*y) if z>0 else 0)
    ms=obj('mouse',bm,mat('mousem',(.62,.60,.56),.5));ms.location=(.50,-.20,.7415);ms.rotation_euler=(0,0,math.radians(-14));bpy.context.view_layer.update();cubeuv(ms,4);P.append(ms)
    wh=box('wheel',(.5085,-.166,.7655),(.006,.018,.012),blk,.004,3,rot=(0,0,math.radians(-14)));P.append(wh)
    # notebook, glasses, cup of pens
    nb=box('nbshadow',(0,0,0),(.152,.214,.017),blk,.002,1);nb.matrix_world=M.Translation(NB)@M.Rotation(math.radians(NR),4,'Z')@M.Translation((.076,0,.0085));G['hidden']=[nb]
    P+=ph('stationery_supplies',['stationery_supplies_pencilcup'],(-.36,.17,.741),center=True)
    for i,(k,an,az,h) in enumerate([('pencil_new_a',14,20,.09),('pen_blue',11,140,.08),('pencil_used',13,260,.07),('pen_fancy',8,320,.075)]):
        o=ph('stationery_supplies',['stationery_supplies_'+k],center=True)[0]
        A=math.radians(an);Z=math.radians(az);o.matrix_world=M.Translation((-.36,.17,.752+h))@M.Rotation(Z,4,'Z')@M.Rotation(A,4,'X')@M.Rotation(math.radians(90 if i%2 else -90),4,'Y')@M.Translation((0,0,0))@o.matrix_world;P.append(o)
    P+=ph('stationery_supplies',['stationery_supplies_pen_fancy'],(-.115,-.235,.7415),math.radians(78),center=True)
    # coaster + mug of black coffee
    cx,cy=MUG
    P.append(lathe('coaster',[(0,.7412),(.050,.7412),(.0515,.7425),(.0515,.7455),(.050,.747),(0,.747)],cork,56,(cx,cy,0)))
    mg=mat('mug',(.74,.71,.64),.22);z=.7472
    P.append(lathe('mug',[(0,z),(.031,z),(.0345,z+.002),(.0375,z+.007),(.0395,z+.016),(.0400,z+.085),(.0403,z+.0905),(.0392,z+.0920),(.0375,z+.0905),(.0370,z+.084),(.0368,z+.012),(.030,z+.008),(0,z+.008)],mg,64,(cx,cy,0)))
    hd=tube('mughandle',[(.0385,0,z+.074),(.055,0,z+.077),(.0665,0,z+.064),(.0675,0,z+.044),(.058,0,z+.025),(.0385,0,z+.019)],.0052,mg,10,12);hd.matrix_world=M.Translation((cx,cy,0))@M.Rotation(math.radians(-28),4,'Z');bpy.context.view_layer.update();P.append(hd)
    P.append(lathe('coffee',[(0,z+.0790),(.030,z+.0790),(.0362,z+.0793),(.0371,z+.0800)],mat('coffee',(.020,.009,.004),.06),48,(cx,cy,0)))
    # lamp
    lm=ph('desk_lamp_arm_01',loc=(1.075,.26,.741+.052),rz=math.radians(LROT));P+=lm
    # ethernet cable
    pz=pc[2]-.004
    cb=tube('cable',[(.24,.23,.96),(.29,.285,.80),(.40,.30,.7452),(.52,.25,.7452),(.66,.165,.7452),(.80,.20,.7452),(.875,.33,.7480),(.910,.42,.765),(.926,.45,.835),(.927,.482,pz),(.927,.508,pz)],.0031,yel,14,8);P.append(cb)
    P.append(box('boot',(.927,.503,pz),(.0118,.020,.0095),yel,.003,3));P.append(box('plug',(.927,.522,pz),(.0112,.022,.0078),mat('plugm',(.7,.75,.8),.15),.0006,1))
    tb2=tube('mcable',[(.17,.24,.86),(.14,.32,.78),(.02,.36,.7455),(-.12,.385,.7455),(-.16,.44,.70)],.003,blk,12,8);P.append(tb2)
    tb3=tube('kcable',[(.13,-.115,.752),(.135,-.05,.7445),(.11,.05,.7445),(.13,.16,.7445),(.15,.26,.7445)],.0024,blk,12,8);P.append(tb3)
    G['props']=P;G['screen']=[sc]
    return s,G
def lights(s,G):
    l=bpy.data.lights.new('lamp','SPOT');l.energy=26;l.color=(1,.60,.27);l.spot_size=math.radians(128);l.spot_blend=.55;l.shadow_soft_size=.035;o=bpy.data.objects.new('lamp',l);s.collection.objects.link(o);o.location=LP;o.rotation_euler=(V((.45,-.05,.74))-V(LP)).to_track_quat('-Z','Y').to_euler()
    w=s.world.node_tree.nodes['Background'];w.inputs[0].default_value=(.10,.17,.34,1);w.inputs[1].default_value=.06
    area('win',(-1.1,.72,1.75),(-.9,-1,1.1),3.7,2.0,(.36,.55,1),30)
    area('monl',(.20,.155,1.045),(.05,-1,.95),.6,.34,(.62,.78,1),2.2)
    area('pic',(1.62,.385,2.208),(1.62,.47,1.5),.58,.03,(1,.66,.36),5.5)
    spot((1.62,-.55,2.35),(1.62,.43,1.55),42,(1,.72,.45),16,.05)
    area('fill',(-1.6,-2.4,2.0),(.2,0,.8),1.6,1.6,(1,.62,.36),6)
def lights_day(s,G):
    """after the rain: low sun through the window, soft sky, lamp off"""
    sun=bpy.data.lights.new('sun','SUN');sun.energy=11;sun.color=(1,.60,.30);sun.angle=math.radians(1.4);o=bpy.data.objects.new('sun',sun);s.collection.objects.link(o);o.rotation_euler=(V((.42,-.90,-.335))).to_track_quat('-Z','Y').to_euler()
    w=s.world.node_tree.nodes['Background'];w.inputs[0].default_value=(.62,.66,.82,1);w.inputs[1].default_value=.30
    area('win',(-1.1,.72,1.75),(-.9,-1,1.1),3.7,2.0,(.80,.80,1),62)
    area('monl',(.20,.155,1.045),(.05,-1,.95),.6,.34,(.62,.78,1),1.2)
    area('fill',(-1.6,-2.4,2.0),(.2,0,.8),2.2,2.2,(1,.80,.66),22)
NB=(-.335,-.165,.741);NR=8;MUG=(.415,-.045);LROT=90;LP=(.835,.165,1.44)
if __name__=='__main__':
    day=sys.argv[-1]=='day';s,G=build();(lights_day if day else lights)(s,G);t='day' if day else 'night'
    render(cam((-.10,-1.75,1.30),(-.02,.1,1.10),34,.02,-.02),OUT+'pv_hero_%s.png'%t,800,500,32)
    render(cam((1.62,-1.15,1.72),(1.62,.43,1.72),38),OUT+'pv_shelf_%s.png'%t,800,500,32)
    if not day:render(cam((.10,-.50,.95),(.38,.0,.79),30),OUT+'pv_mug.png',700,440,32)
    print('@@polys',sum(len(o.data.polygons) for g in G.values() for o in g))
