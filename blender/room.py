# Server room, 1 Blender unit = 1 m. The camera walks along +y. Racks stand at x = -HW (facing +x) and x = +HW (facing -x).
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from lib import *
import random
HW=.90;U_=.04445;Y0,Y1=-3.0,15.6
BAY={'test':(-1,1.8),'proc':(1,4.2),'med':(-1,6.6),'stride':(1,9.0),'inc':(-1,11.4),'tool':(1,13.8)}
def mats():
    g={};A=lambda k,*a,**b:g.__setitem__(k,P(k,*a,**b))
    A('frame',(.050,.056,.068));A('panel',(.085,.095,.115));A('blk',(.012,.013,.016));A('navy',(.030,.055,.115));A('blue',(.050,.110,.230));A('cream',(.70,.66,.56));A('white',(.74,.75,.76));A('beige',(.62,.55,.42))
    A('yel',(.80,.44,.06));A('bcab',(.06,.17,.36));A('gcab',(.36,.40,.46));A('red',(.52,.055,.040));A('green',(.06,.30,.16));A('teal',(.05,.26,.28));A('wood',(.25,.14,.07));A('rock',(.20,.20,.235));A('snow',(.86,.89,.95));A('grass',(.085,.16,.095));A('pine',(.030,.085,.055));A('trail',(.60,.46,.30));A('rubber',(.02,.02,.022))
    A('hand',(.42,.45,.5),kind='metal');A('steel',(.30,.33,.38),kind='metal');A('brass',(.80,.55,.24),kind='metal');A('dark',(.10,.11,.13),kind='metal')
    g['perf']=mat('perf',tex=S+'tex/perf.png',rough=.42,metal=.6);g['sw']=mat('switch',tex=S+'tex/switch.png',rough=.4,metal=.3);g['lab']=mat('labels',tex=S+'tex/labels.png',rough=.5);g['peg']=mat('peg',tex=S+'tex/peg.png',rough=.6)
    return g
class Kit:
    """collects parts in local space: x across, front at y=0 facing -y, z up"""
    def __init__(s,g):s.o=[];s.g=g;s.leds=[]
    def b(s,c,d,m,bv=.0012,uvs=1,sg=1,rot=None):o=box('b',c,d,s.g[m] if isinstance(m,str) else m,bv,sg,rot=rot,uvs=uvs);s.o.append(o);return o
    def card(s,k,c,w,h,rx=0,rz=0):o=card('k',k,M.Translation(c)@M.Rotation(rz,4,'Z')@M.Rotation(rx,4,'X'),w,h,s.g['lab']);s.o.append(o);return o
    def cable(s,p,r,m,res=4,seg=4):o=tube('c',p,r,s.g[m],res,seg);s.o.append(o);return o
    def turn(s,prof,m,loc,seg=32,rx=0,ry=0):
        o=lathe('t',prof,s.g[m],seg);o.matrix_world=M.Translation(loc)@M.Rotation(rx,4,'X')@M.Rotation(ry,4,'Y');s.o.append(o);return o
    def led(s,p,t=0,d=(.0032,.0032)):s.leds.append((p,d,t))
    def place(s,T):
        for o in s.o:o.matrix_world=T@o.matrix_world
        bpy.context.view_layer.update();return s
def shell(k,back=True):
    for x in(-.29,.29):k.b((x,.02,1.03),(.02,.10,2.06),'frame',.002);k.b((x,.48,1.03),(.012,.86,2.02),'panel',0)
    k.b((0,.45,2.05),(.6,.92,.03),'frame',.003);k.b((0,.03,.035),(.6,.06,.07),'frame',.002);k.b((0,.90,1.03),(.58,.01,2.0),'blk',0)
def servers(k,plan,z=.09):
    W=.482;g=k.g
    for x in(-.262,.262):k.b((x,.045,1.03),(.030,.012,1.95),'panel',.001)
    for t in plan:
        n={'s2':2,'d4':4,'ups':4,'kvm':4}.get(t,1);h=n*U_;c=z+h/2
        if z+h>2.0:break
        if t in('s1','s2','d4'):
            k.b((0,.055,c),(W-.036,.05,h-.004),'panel',.001);k.b((0,.4,c),(W-.05,.62,h-.006),'blk',0)
            for x in(-1,1):k.b((x*(W/2-.010),.028,c),(.020,.02,h-.003),'panel',.0015);k.b((x*(W/2-.010),.006,c),(.007,.026,h*.62),'hand',.002)
            R,C=(3,4) if n==2 else (1,4 if random.random()<.6 else 8) if n==1 else (1,12);tw=(W-.075)/C;th=(h-.010)/R
            for r in range(R):
                for q in range(C):
                    x=-(W-.075)/2+tw*(q+.5);zz=z+.005+th*(r+.5)
                    if n==4:k.b((x,.026,zz),(tw-.003,.016,th-.004),'perf',.001,11);k.b((x,.0165,zz-th*.34),(tw*.62,.006,th*.16),'yel' if (q+r)%7==0 else 'hand',.0008);k.led((x,.0166,zz+th*.40),0 if random.random()<.85 else 1)
                    else:k.b((x,.026,zz),(tw-.003,.016,th-.0025),'perf',0,11);k.b((x+tw*.36,.0165,zz),(tw*.16,.005,th*.62),'hand',0);k.led((x-tw*.42,.0166,zz-th*.22),0 if random.random()<.82 else 1)
            k.led((W/2-.010,-.0078,z+h*.80),2 if random.random()<.25 else 0,(.0045,.0045))
        elif t in('sw','sd'):
            k.b((0,.20,c),(W-.03,.34,h-.004),'panel',.001)
            bm=bmesh.new();f=bm.faces.new([bm.verts.new((x*(W/2-.004),.0295,c+q*(h/2-.003))) for x,q in((-1,-1),(1,-1),(1,1),(-1,1))]);uv=bm.loops.layers.uv.new('UVMap')
            for l,u in zip(f.loops,((0,0),(1,0),(1,1),(0,1))):l[uv].uv=u
            k.o.append(obj('swf',bm,g['sw'],False));px=lambda i:-(W/2-.004)+(190+i*62+(i//6)*22+24)/2048*(W-.008)
            for i in range(24):
                for j in(0,1):
                    if random.random()<.9:k.led((px(i)+(.004 if j else -.004),.0285,c+.0190),3 if random.random()<.25 else 0,(.0024,.0018))
            pal=(['yel','bcab','gcab'],[.34,.42,.24]) if t=='sw' else (['teal','gcab','yel'],[.60,.28,.12])
            for i in range(24):
                if random.random()<(.55 if t=='sw' else .85):
                    j=random.randint(0,1);x=px(i);zz=c+(.0065 if j else -.0085);cm=random.choices(*pal)[0];sd=-1 if i<12 else 1;ex=sd*(.225+random.random()*.012);dz=-U_+random.uniform(-.008,.008)
                    k.b((x,.022,zz),(.010,.022,.0085),cm,0);k.cable([(x,.014,zz),(x,-.014-random.random()*.01,zz-.004),(x+sd*.02,-.022-random.random()*.01,c+dz*.6),((x+ex)/2,-.018-random.random()*.012,c+dz),(ex,-.006,c+dz-.004),(ex+sd*.012,.03,c+dz-.10)],.0024,cm,3,4)
        elif t=='cm':
            k.b((0,.05,c),(W-.03,.03,h-.004),'blk',.001)
            for i in range(9):k.b((-.2+i*.05,.018,c),(.004,.05,h-.012),'panel',0)
        elif t=='ups':
            k.b((0,.2,c),(W-.01,.36,h-.004),'navy',.003);k.b((-.10,.018,c),(.20,.006,h*.62),'perf',.001,9);k.b((.12,.016,c+.02),(.13,.008,.05),'blk',.002)
            for i in range(5):k.b((.075+i*.022,.0115,c+.02),(.014,.002,.030),'green' if i<4 else 'yel',0);k.led((.075+i*.022,.0100,c+.034),0 if i<4 else 1,(.010,.004))
            for i in range(3):k.turn([(0,0),(.009,0),(.009,.006),(0,.007)],'hand',(.085+i*.034,.015,c-.045),16,math.pi/2)
        elif t=='kvm':
            k.b((0,-.03,z+.010),(.44,.30,.016),'dark',.003);k.b((0,.11,z+.100),(.43,.014,.160),'blk',.004,rot=(-.16,0,0));k.card('chart',(0,.1015,z+.100),.395,.134,-.16)
            for r in range(5):
                for q in range(14):k.b((-.17+q*.026,-.135+r*.028,z+.0205),(.021,.022,.006),'panel',0)
        elif t=='ar':k.b((0,.30,c),(W-.01,.01,h),'blk',0)
        else:k.b((0,.03,c),(W-.004,.006,h-.003),'perf' if t=='bl' else 'panel',.001,9)
        z+=h
def rack(kind,g):
    random.seed(40+kind);k=Kit(g);shell(k)
    if kind==0:servers(k,['s2','s2','s1','s1','bl','s2','sw','cm','s1','s1','s2','s2','bl','sw','cm','s1','s2','s1','s1','bl','s2','s2','s1','s1','s2','s1','s1','bl','s2','s1','s1'])
    elif kind==1:servers(k,['d4','d4','bl','d4','d4','d4','bp','bp','d4','d4','s1','s1','d4','d4'])
    elif kind==2: # closed, perforated door
        k.b((0,-.006,1.05),(.556,.018,1.95),'frame',.005,sg=2)
        for x in(-.136,.136):k.b((x,-.0165,1.05),(.245,.006,1.84),'perf',0,8)
        k.b((0,-.020,1.05),(.022,.008,1.90),'panel',.002);k.b((.245,-.030,1.10),(.024,.024,.19),'hand',.006,sg=2);k.b((.245,-.022,1.24),(.030,.012,.05),'blk',.002);k.led((.245,-.029,1.25),2,(.010,.006))
        for z in(.25,1.05,1.85):k.b((-.280,-.010,z),(.014,.030,.07),'hand',.003)
        for r in range(9):
            for q in range(3):k.led((-.19+q*.05+(q>1)*.20,-.0200,.35+r*.19+q*.03),random.choice([0,0,0,1]),(.005,.003))
    elif kind==3: # patching
        servers(k,['ups','bp','sd','cm','sd','cm','sd','cm','bl','sw','cm','sd','cm','sd','cm','bl','sd','cm','sw','cm','sd','cm','bp','sd','cm','sd','cm','bp','bp','sw','cm'])
        for x in(-.250,.250):
            for j in range(9):k.cable([(x+random.uniform(-.012,.012),-.004-random.random()*.02,z) for z in(.28,.7,1.1,1.5,1.94)],.0032,random.choice(['teal','teal','gcab','yel']),3,4)
            for z in(.4,.75,1.1,1.45,1.8):k.b((x,-.010,z),(.045,.045,.010),'blk',.003)
    elif kind==4: # half empty, screen and keyboard on a shelf
        servers(k,['ups','ups','bp','s2','s2','bp','ar','ar','kvm','ar','ar','ar','ar','bp','s1','s1','bp','sw','cm','ar','ar','ar','s2','bp','s1'])
    else: # blade cabinet, light grey
        for x in(-.262,.262):k.b((x,.045,1.03),(.030,.012,1.95),'panel',.001)
        for r in range(4):
            z=.13+r*.46;k.b((0,.2,z+.21),(.482,.34,.42),'panel',.003)
            for q in range(8):
                x=-.203+q*.058;k.b((x,.022,z+.255),(.054,.020,.30),'gcab',.002);k.b((x,.010,z+.385),(.030,.006,.020),'navy',.001);k.b((x,.0115,z+.225),(.034,.003,.16),'perf',0,11);k.b((x,.006,z+.120),(.036,.012,.012),'hand',.002);k.led((x-.012,.0066,z+.385),0,(.006,.004));k.led((x+.010,.0066,z+.385),random.choice([0,1,3]),(.006,.004))
            for q in range(4):k.turn([(0,0),(.040,0),(.042,.004),(.036,.006),(.034,.002),(.010,.003),(.009,.008),(0,.009)],'dark',(-.17+q*.113,.030,z+.055),24,math.pi/2)
    return k
def bayshell(k,w=1.2,z0=.66,z1=1.86,ow=1.0,d=.55,sign=0,inner='navy'):
    """a cabinet as wide as two racks with one lit opening"""
    s=(w-ow)/2;cz=(z0+z1)/2
    for x in(-1,1):k.b((x*(w-s)/2,.27,1.03),(s,.60,2.06),'frame',.004,sg=2);k.b((x*(w/2-s-.006),-.018+.27,cz),(.012,.56,z1-z0),'panel',.001)
    k.b((0,.27,z0/2),(ow,.58,z0),'panel',.003);k.b((0,.27,(z1+2.06)/2),(ow,.58,2.06-z1),'panel',.003);k.b((0,d+.01,cz),(ow,.02,z1-z0),inner,0)
    k.b((0,-.024,z0+.008),(ow+.02,.030,.022),'hand',.004);k.b((0,-.024,z1-.008),(ow+.02,.030,.022),'hand',.004)
    for i in range(7):k.b((0,-.022,.12+i*.07),(ow-.16,.006,.030),'blk',.002)
    k.b((0,-.034,(z1+2.06)/2),(.56,.016,.120),'blk',.004);k.card('sign%d'%sign,(0,-.0425,(z1+2.06)/2),.533,.100)
def bay_test(g):
    """eight servers; each front carries an object that says what it does"""
    k=Kit(g);random.seed(3)
    for x in(-1,1):k.b((x*.50,.27,1.03),(.20,.60,2.06),'frame',.004,sg=2)
    k.b((0,.27,.11),(.80,.58,.22),'panel',.003);k.b((0,.27,1.99),(.80,.58,.14),'panel',.003);k.b((0,.52,1.07),(.80,.02,1.70),'blk',0);k.b((0,-.034,1.99),(.56,.016,.120),'blk',.004);k.card('sign0',(0,-.0425,1.99),.533,.100)
    H=.2110
    for i in range(8):
        z=1.915-H*(i+.5);body='beige' if i==7 else 'panel';W=.79
        k.b((0,.22,z),(W,.44,H-.012),body,.004,sg=2);k.b((0,-.003,z),(W-.02,.012,H-.030),body,.003,sg=2)
        for x in(-1,1):k.b((x*.375,-.022,z),(.012,.030,.110),'hand',.004,sg=2)
        k.card('s%d'%i,(-.265,-.0100,z+.055),.155,.0283);F=-.0095
        if i!=7:
            k.b((-.265,F,z-.020),(.155,.004,.080),'perf',0,9)
            for q in range(4):k.led((-.325+q*.014,F-.0022,z+.030),random.choice([0,0,3,1]),(.006,.004))
        X=.085 # centre of the showpiece
        if i==0:
            k.b((X,F-.004,z+.045),(.25,.020,.030),'blk',.003);k.b((X,F-.016,z+.030),(.23,.018,.006),'hand',.002);o=k.card('paper',(X,F-.030,z-.022),.088,.1245,-.10);k.b((X,F-.018,z+.072),(.25,.02,.010),'hand',.002)
            for x in(-.105,.105):k.turn([(0,0),(.011,0),(.011,.004),(0,.005)],'yel' if x>0 else 'green',(X+x,F-.014,z+.046),16,math.pi/2)
        elif i==1:
            for q in range(4):
                c=(X-.1275+q*.085,F,z);k.turn([(.037,0),(.041,.0),(.041,.012),(.037,.012),(.036,.002)],'hand',c,32,math.pi/2);k.turn([(0,.001),(.036,.001)],'blk',(c[0],c[1]-.0005,z),24,math.pi/2)
        elif i==2:
            k.turn([(.066,0),(.074,.0),(.075,.016),(.068,.018),(.066,.006)],'hand',(X-.03,F,z),48,math.pi/2);k.o.append(disc('k','gauge',M.Translation((X-.03,F-.0055,z)),.0675,g['lab']));k.turn([(.022,0),(.026,.0),(.026,.010),(.022,.010)],'hand',(X+.110,F,z),24,math.pi/2)
        elif i==3:
            k.b((X,F-.016,z+.062),(.30,.008,.008),'hand',.002)
            for x in(-.145,.145):k.b((X+x,F-.006,z+.062),(.010,.022,.014),'hand',.002)
            for q,c in enumerate(['red','yel','teal','cream','blue']):
                x=X-.112+q*.056;a=[-.06,.04,-.02,.07,-.05][q];k.cable([(x,F-.016,z+.066),(x+.006,F-.020,z+.050),(x,F-.018,z+.030)],.0012,'cream',3,4);k.b((x+a*.04,F-.019,z-.012),(.040,.003,.078),c,.001,rot=(0,a,0));k.b((x,F-.0212,z+.018),(.010,.0012,.010),'hand',0)
        elif i==4:k.b((X,F-.004,z),(.30,.016,.160),'blk',.004,sg=2);k.card('chart',(X,F-.0125,z),.278,.1345)
        elif i==5:
            k.b((X-.07,F-.005,z),(.060,.012,.075),'hand',.003);k.b((X+.045,F-.005,z),(.060,.012,.075),'hand',.003);k.b((X-.010,F-.016,z+.012),(.110,.010,.022),'hand',.003)
            k.b((X-.012,F-.030,z-.026),(.058,.022,.050),'brass',.006,sg=3);k.cable([(X-.030,F-.030,z-.004),(X-.030,F-.030,z+.018),(X-.022,F-.030,z+.030),(X-.012,F-.030,z+.034),(X-.002,F-.030,z+.030),(X+.006,F-.030,z+.018),(X+.006,F-.030,z-.004)],.0042,'hand',5,8);k.turn([(0,0),(.006,0),(.006,.002),(0,.002)],'blk',(X-.012,F-.0412,z-.022),14,math.pi/2);k.b((X-.012,F-.0415,z-.034),(.0035,.002,.014),'blk',0)
            k.turn([(.010,0),(.014,0),(.014,.003),(.010,.003)],'brass',(X+.125,F-.002,z+.020),20,math.pi/2);k.b((X+.125,F-.0035,z-.018),(.005,.003,.052),'brass',0);k.b((X+.131,F-.0035,z-.036),(.010,.003,.005),'brass',0);k.b((X+.130,F-.0035,z-.027),(.008,.003,.005),'brass',0)
        elif i==6:k.b((X,F-.003,z),(.31,.010,.165),'blk',.004,sg=2)
        else:
            k.b((X-.06,F-.002,z+.040),(.150,.006,.040),'cream',.002);k.b((X-.06,F-.006,z+.040),(.120,.004,.006),'blk',0);k.b((X-.06,F-.002,z-.020),(.150,.006,.024),'cream',.002);k.b((X-.06,F-.006,z-.018),(.100,.003,.003),'blk',0);k.b((X+.015-.06+.03,F-.006,z-.026),(.014,.004,.005),'beige',0)
            k.turn([(0,0),(.016,0),(.016,.005),(.013,.006),(0,.006)],'cream',(X+.085,F-.002,z+.030),24,math.pi/2);k.led((X+.085,F-.004,z-.010),2,(.010,.005))
            for q in range(7):k.b((-.265,F-.001,z+.028-q*.013),(.150,.004,.005),'blk',0)
    return k
CAB=[(-.335,.300,.752),(-.300,.262,.752),(-.245,.246,.752),(-.12,.245,.752),(0,.245,.752),(.12,.245,.752),(.225,.247,.752),(.268,.262,.752),(.300,.300,.752)]
def bay_proc(g):
    """a checkpoint: one cable from the agent to your computer, and a barrier across it"""
    k=Kit(g);bayshell(k,sign=1,inner='navy');k.b((0,.27,.70),(.98,.54,.05),'dark',.004)
    # the agent's terminal, turned a little towards us
    def turned(c,a,fn):
        n=len(k.o);fn();T=M.Translation(c)@M.Rotation(a,4,'Z')
        for o in k.o[n:]:o.matrix_world=T@o.matrix_world
        bpy.context.view_layer.update()
    def mon():
        k.b((0,0,.007),(.13,.10,.012),'hand',.004,sg=2);k.b((0,.012,.05),(.026,.018,.09),'hand',.003);k.b((0,0,.165),(.245,.022,.165),'blk',.006,sg=2);k.card('p0',(0,-.062,.016),.150,.0235,-.9)
    def lap():
        k.b((0,-.03,.007),(.235,.160,.012),'hand',.004,sg=2);k.b((0,-.020,.0138),(.205,.075,.002),'blk',0);k.b((0,-.082,.0136),(.064,.036,.002),'dark',0);k.b((0,.066,.092),(.235,.008,.160),'hand',.004,rot=(-.20,0,0),sg=2);k.card('p1',(0,-.122,.012),.170,.0266,-.9)
    turned((-.355,.34,.725),math.radians(14),mon);turned((.350,.34,.725),math.radians(-14),lap)
    # the cable between them, held down by clips
    k.cable(CAB,.0105,'yel',10,12)
    for x in(-.235,-.165,.165,.225):k.b((x,.246,.738),(.016,.040,.028),'hand',.004,sg=2)
    # raised slab, lane stripes, booth at the back, rest post in front
    k.b((0,.245,.729),(.250,.360,.010),'panel',.003);k.card('hazard',(0,.245,.7345),.235,.030,-Q2).matrix_world=M.Translation((-.100,.245,.7345))@M.Rotation(Q2,4,'Z')@M.Rotation(-Q2,4,'X')@M.Scale(1.4,4);k.card('hazard',(0,.245,.7345),.235,.030,-Q2).matrix_world=M.Translation((.100,.245,.7345))@M.Rotation(Q2,4,'Z')@M.Rotation(-Q2,4,'X')@M.Scale(1.4,4)
    k.b((.075,.435,.875),(.140,.110,.280),'cream',.006,sg=2);k.b((.075,.435,1.022),(.172,.142,.018),'navy',.005,sg=2);k.b((.075,.3785,.935),(.104,.006,.090),'blk',.003);k.b((.0035,.435,.935),(.006,.076,.090),'blk',.003);k.b((.075,.3785,.800),(.140,.005,.026),'yel',0);k.b((.0045,.435,.800),(.005,.110,.026),'yel',0)
    k.turn([(0,0),(.024,0),(.024,.010),(.020,.013),(0,.013)],'dark',(.075,.435,1.031),28)
    k.b((-.030,.415,.785),(.046,.050,.100),'yel',.005,sg=2);k.turn([(0,0),(.014,0),(.014,.010),(0,.011)],'hand',(-.054,.415,.815),20,0,-Q2)
    k.b((-.030,.100,.770),(.026,.026,.072),'yel',.004,sg=2);k.b((-.045,.100,.812),(.005,.026,.022),'hand',.001);k.b((-.015,.100,.812),(.005,.026,.022),'hand',.001)
    # slot where the steel blocker rises from
    k.b((-.082,.245,.7350),(.014,.190,.003),'blk',0)
    # the screen behind it that says what was decided
    k.b((0,.515,1.330),(.66,.030,.300),'blk',.008,sg=2)
    for x in(-.25,.25):k.b((x,.53,1.07),(.016,.016,.24),'hand',.003)
    return k
Q2=math.pi/2
def pack(k,i,c,s=1,rot=0):
    o=boxuv('pk',(0,0,0),(.105*s,.036*s,.054*s),'pk%d'%i,k.g['lab']);o.matrix_world=M.Translation(c)@M.Rotation(rot,4,'Z');k.o.append(o)
def bay_med(g):
    k=Kit(g);random.seed(8);bayshell(k,sign=2,inner='white')
    for x in(-1,1):k.b((x*.487,.26,1.26),(.012,.52,1.16),'white',0)
    k.b((0,.26,1.845),(.98,.52,.02),'white',0);k.b((0,.26,.68),(.98,.52,.03),'white',.002)
    for z in(1.26,1.52):k.b((0,.33,z),(.96,.36,.014),'hand',.003)
    # shelves of packs and bottles
    for z,rows in((1.267,0),(1.527,1)):
        x=-.43;n=0
        while x<.44:
            if (n+rows)%3==2:
                r=.026;m=random.choice(['teal','yel','blue','cream'])
                for yy in(.26,.34):k.turn([(0,0),(r,0),(r*1.02,.004),(r*1.02,.070),(r*.72,.082),(r*.70,.088)],m,(x+.022,yy,z),20);k.turn([(r*.78,.086),(r*.80,.088),(r*.80,.108),(r*.7,.110),(0,.110)],'white',(x+.022,yy,z),18);k.turn([(r*1.03,.018),(r*1.035,.018),(r*1.035,.056),(r*1.03,.056)],'white',(x+.022,yy,z),20)
                x+=.070
            else:
                i=random.randrange(6);h=random.choice([2,3,3])
                for q in range(h):pack(k,i,(x+.053,.27+random.uniform(-.004,.004),z+.027+q*.0545),1,random.uniform(-.04,.04))
                x+=.122
            n+=1
    # belt with a hatch at each end and four checks over it
    k.b((0,.17,.745),(.97,.17,.05),'dark',.005);k.b((0,.17,.7725),(.97,.135,.006),'rubber',.002)
    for i in range(20):k.turn([(0,0),(.010,0),(.010,.006),(0,.006)],'hand',(-.455+i*.048,.085,.745),12,math.pi/2)
    for x,l in((-.44,0),(.44,5)):k.b((x,.19,.865),(.080,.20,.18),'navy',.006,sg=2);k.b((x+(.041 if x<0 else -.041),.17,.835),(.004,.13,.105),'blk',0);k.card('m%d'%l,(x,.0885,.905),.078,.0155)
    for i,x in enumerate((-.262,-.088,.088,.262)):
        for s in(-.055,.055):k.b((x+s,.17,.85),(.014,.15,.16),'blue',.003)
        k.b((x,.17,.945),(.124,.16,.035),'blue',.005,sg=2);k.card('m%d'%(i+1),(x,.0885,.945),.118,.0234);k.turn([(0,0),(.013,0),(.013,.004),(0,.004)],'dark',(x,.12,.9625),16)
    k.o.append(disc('k','clock',M.Translation((.088,.126,1.045)),.0565,g['lab']));k.turn([(.055,0),(.061,0),(.061,.02),(.055,.02)],'hand',(.088,.139,1.045),40,math.pi/2);k.b((.088,.15,.98),(.012,.012,.05),'hand',0)
    k.cable([(-.285,.10,1.05),(-.262,.13,1.02),(-.262,.17,.965)],.005,'hand',5,8);k.b((-.290,.088,1.06),(.060,.030,.034),'dark',.006,sg=2)
    k.turn([(0,0),(.030,0),(.030,.008),(.012,.014),(.012,.040),(.020,.050),(.016,.064),(0,.068)],'wood',(-.088,.16,.964),24)
    k.b((.262,.14,1.000),(.062,.040,.070),'dark',.005,sg=2);k.b((.262,.118,1.014),(.046,.003,.026),'green',0)
    for r in range(3):
        for q in range(3):k.b((.246+q*.016,.118,.990-r*.011),(.011,.004,.007),'cream',0)
    return k
PK=[(.12,.30,1.0),(-.50,.44,.60),(.64,.46,.47),(-.20,-.02,.34),(.42,-.06,.30)]
RG=[((-.95,.62,.20),(-.50,.44,.60)),((-.50,.44,.60),(-.18,.34,.52)),((-.18,.34,.52),(.12,.30,1.0)),((.12,.30,1.0),(.42,.38,.50)),((.42,.38,.50),(.64,.46,.47)),((.64,.46,.47),(1.0,.60,.16)),((.12,.30,1.0),(-.06,.10,.56)),((-.06,.10,.56),(-.20,-.02,.34)),((-.20,-.02,.34),(-.34,-.34,.10)),((.12,.30,1.0),(.30,.10,.55)),((.30,.10,.55),(.42,-.06,.30)),((.42,-.06,.30),(.56,-.38,.08)),((-.50,.44,.60),(-.66,.10,.24)),((-.66,.10,.24),(-.80,-.2,.06))]
def height(x,y):
    """range of ridges over the unit square: rock falls away on both sides of each ridge line"""
    from mathutils import noise
    N=lambda f,o:noise.noise(V((x*f+o,y*f-o,o*.7)))
    wx=x+.055*N(3.1,1.3)+.018*N(9,4.1);wy=y+.055*N(3.1,7.7)+.018*N(9,2.2);h=0
    for (ax,ay,ah),(bx,by,bh) in RG:
        dx,dy=bx-ax,by-ay;t=max(0,min(1,((wx-ax)*dx+(wy-ay)*dy)/(dx*dx+dy*dy)));d=math.hypot(wx-ax-dx*t,wy-ay-dy*t);H=ah+(bh-ah)*t;h=max(h,H-(d*1.55+.10*(1-math.exp(-d*9)))*(.72+.38*H))
    rd=(1-abs(N(5.3,3.9))*2.1)*.60+(1-abs(N(11.7,8.1))*2.1)*.28+(1-abs(N(25,5.5))*2)*.12
    h=max(0,h)*(1+.30*(rd-.45))+.022*max(0,N(2.4,6)+.35)
    return max(0,h)*min(1,(1.02-abs(x))*7)
WAY=[(-.90,-.84),(-.62,-.74),(-.30,-.80),(.04,-.70),(.36,-.74),(.62,-.60),(.60,-.44),(.34,-.40),(.06,-.44),(-.16,-.36),(-.20,-.24),(-.02,-.20),(.16,-.22),(.27,-.10),(.18,.00),(.02,.02),(-.02,.12),(.09,.17),(.12,.29)]
TR=[]
def trail():
    """one smooth path on the surface from the meadow to the top"""
    if TR:return TR
    P_=[V((x,y,0)) for x,y in WAY];P_=[P_[0]*2-P_[1]]+P_+[P_[-1]*2-P_[-2]]
    for i in range(1,len(P_)-2):
        a,b,c,d=P_[i-1:i+3]
        for k in range(16):
            t=k/16;q=.5*((2*b)+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t*t*t);TR.append((q.x,q.y))
    TR.append(WAY[-1]);return TR
MX,MY,MZ=.46,.24,.66
surf=lambda x,y,e=0:V((x*MX,.27+y*MY,.70+height(x,y)*MZ+e))
def bay_stride(g):
    k=Kit(g);random.seed(5);bayshell(k,sign=3);k.card('sky',(0,.545,1.26),1.0,1.19);k.b((0,.27,.682),(.98,.54,.034),'wood',.004,sg=2)
    N=210;NJ=120;bm=bmesh.new();vs=[[bm.verts.new(surf(-1+2*i/N,-1+2*j/NJ)) for i in range(N+1)] for j in range(NJ+1)]
    for j in range(NJ):
        for i in range(N):bm.faces.new((vs[j][i],vs[j][i+1],vs[j+1][i+1],vs[j+1][i]))
    bm.normal_update();fi=[];tr=trail()
    for f in bm.faces:
        c=f.calc_center_median();h=(c.z-.70)/MZ;s=f.normal.z;jit=.05*math.sin(c.x*95+c.y*40)+.03*math.sin(c.x*210)
        fi.append(1 if (h>.42+jit and s>.27) or (h>.66+jit and s>.16) else 2 if h<.17+jit*.6 and s>.42 else 4 if s<.36 else 0)
    g.setdefault('rock2',P('rock2',(.125,.125,.155)));o=obj('mountain',bm,[g['rock'],g['snow'],g['grass'],g['trail'],g['rock2']],False)
    for p_,m in zip(o.data.polygons,fi):p_.material_index=m
    k.o.append(o)
    # the path: a ribbon that follows the ground
    bm=bmesh.new();L=[]
    for i,(x,y) in enumerate(tr):
        a=V(tr[max(0,i-1)]);b=V(tr[min(len(tr)-1,i+1)]);d=(b-a);d=V((d.x*MX,d.y*MY)).normalized();n=V((-d.y/MX,d.x/MY))*.0052*(1-.35*i/len(tr));row=[]
        top=max(height(x+n.x*q,y+n.y*q) for q in(-1,-.5,0,.5,1))
        for q in(-1.25,-1,1,1.25):row.append(bm.verts.new(surf(x+n.x*q,y+n.y*q)+V((0,0,-.004)) if abs(q)>1 else V(((x+n.x*q)*MX,.27+(y+n.y*q)*MY,.70+top*MZ+.0022))))
        L.append(row)
    for a,b in zip(L,L[1:]):
        for q in range(3):bm.faces.new((a[q],a[q+1],b[q+1],b[q]))
    bmesh.ops.recalc_face_normals(bm,faces=bm.faces);k.o.append(obj('path',bm,g['trail'],False))
    T2=[V((x*MX,.27+y*MY)) for x,y in tr]
    for _ in range(150):
        x,y=random.uniform(-.97,.97),random.uniform(-.97,.35);h=height(x,y);q=V((x*MX,.27+y*MY))
        if h>.24 or min((q-t).length for t in T2)<.016:continue
        s=random.uniform(.6,1.2);c=surf(x,y,-.002);k.turn([(0,0),(.003*s,0),(.003*s,.008*s)],'wood',c,6)
        for e in range(3):k.turn([((.012-.003*e)*s,(.007+e*.010)*s),(0,(.026+e*.010)*s)],'pine',c,7)
    # fifteen marker posts, one for each question
    for i in range(15):
        j=int((i+.5)/15*(len(tr)-8));x,y=tr[j];p=surf(x,y)+V((.010,-.004,-.003));k.cable([p,p+V((0,0,.017))],.0011,'cream',2,5)
    t=surf(*tr[-1]);k.cable([t+V((-.004,0,-.006)),t+V((-.004,0,.075))],.0013,'hand',2,5)
    k.b((0,-.006,.682),(.30,.010,.026),'brass',.002)
    return k
def bay_inc(g):
    k=Kit(g);k.b((0,.27,1.03),(1.20,.60,2.06),'frame',.004,sg=2);k.b((0,-.040,1.26),(1.02,.030,1.16),'navy',.010,sg=3);k.b((0,-.034,1.96),(.56,.016,.120),'blk',.004);k.card('sign4',(0,-.0425,1.96),.533,.100)
    for x in(-.485,.485):
        for z in(.71,1.81):k.turn([(0,0),(.011,0),(.010,.006),(0,.007)],'hand',(x,-.055,z),14,math.pi/2)
    for i,x in enumerate((-.32,0,.32)):
        k.turn([(.100,0),(.122,.0),(.124,.014),(.116,.022),(.102,.022),(.100,.008),(0,.008)],'hand',(x,-.055,1.47),56,math.pi/2);k.card('i%d'%i,(x,-.0565,1.285),.270,.052)
    for x in(-.16,.16):k.b((x,-.057,1.47),(.056,.006,.014),'cream',.002);k.b((x+.024,-.057,1.477),(.032,.006,.012),'cream',.002,rot=(0,.75,0));k.b((x+.024,-.057,1.463),(.032,.006,.012),'cream',.002,rot=(0,-.75,0))
    k.b((-.20,-.060,1.00),(.52,.014,.36),'blk',.006,sg=2)
    # bell and a guarded switch
    k.turn([(0,0),(.072,0),(.076,.010),(.066,.030),(.040,.044),(0,.050)],'red',(.27,-.055,1.07),48,math.pi/2);k.turn([(0,0),(.012,0),(.010,.010),(0,.012)],'brass',(.27,-.104,1.07),20,math.pi/2);k.b((.36,-.060,1.005),(.016,.014,.050),'dark',.003)
    k.b((.27,-.058,.85),(.17,.012,.105),'yel',.005,sg=2);k.turn([(0,0),(.020,0),(.019,.008),(.012,.010),(0,.010)],'hand',(.27,-.064,.85),24,math.pi/2);k.cable([(.27,-.072,.85),(.27,-.098,.868),(.27,-.108,.880)],.0055,'hand',4,8)
    for z in range(5):k.b((0,-.033,.18+z*.07),(.9,.006,.03),'blk',.002)
    return k
TOOLC=[(-.87,1.56),(-.29,1.56),(.29,1.56),(.87,1.56),(-.87,1.00),(-.29,1.00),(.29,1.00),(.87,1.00)]
def bay_tool(g):
    """pegboard, eight groups, real tools"""
    k=Kit(g);random.seed(2);W=2.40;k.b((0,.30,1.03),(W,.52,2.06),'frame',.004,sg=2);k.b((0,.016,1.26),(W-.10,.024,1.18),'peg',.002,uvs=5.2);k.b((0,-.020,.655),(W-.06,.12,.030),'wood',.005,sg=2)
    for x in(-1,1):k.b((x*(W/2-.03),-.002,1.26),(.050,.050,1.24),'wood',.004,sg=2)
    k.b((0,-.002,1.875),(W,.050,.040),'wood',.004,sg=2);k.b((0,-.034,1.985),(.56,.016,.120),'blk',.004);k.card('sign5',(0,-.0425,1.985),.533,.100);Y=-.004
    for i,(x,z) in enumerate(TOOLC):k.b((x,Y-.004,z-.225),(.372,.010,.072),'dark',.003);k.card('t%d'%i,(x,Y-.0096,z-.225),.356,.060)
    def tool(name,pick,c,size,rx=0,ry=0,rz=0,dy=0):
        os_=ph(name,pick,center=True);bb=[o.matrix_world@V(v) for o in os_ for v in o.bound_box];lo=V([min(b[j] for b in bb) for j in range(3)]);hi=V([max(b[j] for b in bb) for j in range(3)]);ce=(lo+hi)/2;s=size/max(hi-lo)
        T=M.Translation(c)@mathutils.Euler((rx,ry,rz)).to_matrix().to_4x4()@M.Scale(s,4)@M.Translation(-ce)
        for o in os_:o.matrix_world=T@o.matrix_world
        bpy.context.view_layer.update();yy=max((o.matrix_world@V(v)).y for o in os_ for v in o.bound_box);sh=M.Translation((0,Y-.003-yy+dy,0))
        for o in os_:o.matrix_world=sh@o.matrix_world
        k.o.extend(os_)
    hook=lambda x,z:k.cable([(x,Y+.004,z),(x,Y-.030,z),(x,Y-.036,z+.012)],.0028,'hand',4,6)
    k.tool=tool
    for j,(n,p,c,s,r) in enumerate(ARR):tool(n,p,c,s,*r);hook(c[0],c[2]+s*.36)
    # data and messaging: little labelled drawers
    x,z=TOOLC[2];k.b((x,Y-.050,z),(.36,.10,.300),'blue',.004,sg=2)
    for r in range(4):
        for q in range(4):
            cx,cz=x-.129+q*.086,z+.105-r*.070;k.b((cx,Y-.102,cz),(.078,.010,.062),'cream' if (r+q)%5 else 'yel',.002);k.b((cx,Y-.110,cz-.010),(.030,.010,.008),'dark',.002);k.b((cx,Y-.1075,cz+.016),(.050,.002,.014),'white',0)
    # frontend: brushes
    x,z=TOOLC[3]
    for q,(w,c,h) in enumerate(((.060,'yel',.17),(.042,'teal',.19),(.030,'red',.21),(.018,'cream',.22),(.010,'blue',.23))):
        cx=x-.135+q*.066;zt=z+.13;k.turn([(0,h*.52),(.006,h*.52),(.010,h*.42),(.0085,h*.2),(.011,0),(0,0)],'wood',(cx,Y-.022,zt-h*.52),14);k.b((cx,Y-.022,zt-h*.62),(w,.016,h*.17),'hand',.002);k.b((cx,Y-.022,zt-h*.82),(w*.96,.013,h*.27),'blk',.003);k.b((cx,Y-.022,zt-h*.965),(w*.92,.012,h*.06),c,.003);hook(cx,zt-.002)
    # security: padlock and a ring of keys
    x,z=TOOLC[6];k.b((x-.075,Y-.030,z-.045),(.125,.040,.110),'brass',.012,sg=3);k.cable([(x-.115,Y-.030,z+.005),(x-.115,Y-.030,z+.060),(x-.100,Y-.030,z+.088),(x-.075,Y-.030,z+.100),(x-.050,Y-.030,z+.088),(x-.035,Y-.030,z+.060),(x-.035,Y-.030,z+.005)],.0085,'hand',8,10);k.turn([(0,0),(.013,0),(.013,.003),(0,.003)],'blk',(x-.075,Y-.050,z-.035),20,math.pi/2);k.b((x-.075,Y-.0515,z-.060),(.007,.003,.030),'blk',0);hook(x-.075,z+.090)
    rg=[(x+.095+math.cos(a)*.030,Y-.022,z+.075+math.sin(a)*.030) for a in[i*math.pi/8 for i in range(17)]];k.cable(rg,.0022,'hand',2,6);hook(x+.095,z+.103)
    for q,(a,c) in enumerate(((-.42,'brass'),(-.05,'hand'),(.35,'brass'))):
        T=M.Translation((x+.095+q*.010-.010,Y-.022-q*.005,z+.046))@M.Rotation(a,4,'Y')
        for cc,dd in(((0,0,-.014),(.030,.004,.028)),((0,0,-.066),(.009,.004,.078)),((.009,0,-.090),(.012,.004,.007)),((.008,0,-.076),(.010,.004,.007))):o=box('key',cc,dd,g[c],.0015,1);o.matrix_world=T@o.matrix_world;k.o.append(o)
    return k
def _c(i,dx=0,dz=0):return (TOOLC[i][0]+dx,0,TOOLC[i][1]+dz)
Q_=math.pi/2
ARR=[('screwdrivers_02',['screwdrivers_02_a'],_c(0,-.10,.02),.33,(Q_,0,0)),('screwdrivers_02',['screwdrivers_02_b'],_c(0,0,.02),.29,(Q_,0,0)),('screwdrivers_02',['screwdrivers_02_a'],_c(0,.10,.02),.31,(Q_,0,0)),
 ('combination_wrench',None,_c(1,-.12,.01),.35,(Q_,0,0)),('adjustable_wrench',None,_c(1,0,.01),.33,(0,0,0)),('tongue_groove_pliers',None,_c(1,.13,.01),.34,(Q_,0,0)),
 ('retro_multimeter',['retro_multimeter_buttons_LOD0','retro_multimeter_dial_LOD0','retro_multimeter_handle_LOD0','retro_multimeter_knob_LOD0','retro_multimeter_LOD0','retro_multimeter_needle_LOD0'],_c(4,-.09,-.01),.33,(0,0,0)),('magnifying_glass_01',None,_c(4,.115,0),.34,(0,0,0)),
 ('Drill_01',None,_c(5,-.075,.01),.27,(0,0,0)),('cross_pein_hammer',None,_c(5,.135,0),.35,(0,0,0)),('small_plastic_torch',None,_c(7,0,.02),.33,(0,0,Q_))]
def end(g):
    """wall at the far end: a frame for the double door (leaves are drawn live)"""
    k=Kit(g);k.b((0,.05,1.42),(5,.02,2.84),'blk',0) if False else None
    for x in(-1,1):k.b((x*1.55,.06,1.40),(1.66,.12,2.80),'panel',.003);k.b((x*.735,.0,1.13),(.050,.16,2.26),'frame',.004,sg=2)
    k.b((0,.06,2.54),(1.50,.12,.56),'panel',.003);k.b((0,0,2.235),(1.52,.16,.050),'frame',.004,sg=2)
    return k
def slots():
    """(side, y, kind) for every ordinary rack"""
    out=[];seqs={-1:[0,3,1,4,5,2,3,0],1:[2,5,0,1,3,4,0,1]};n={-1:0,1:0}
    for i in range(31):
        y=Y0+.3+i*.6
        for sd in(-1,1):
            if any(s_==sd and abs(y-c)<(1.2 if k_=='tool' else .6) for k_,(s_,c) in BAY.items()):continue
            out.append((sd,y,seqs[sd][n[sd]%8]));n[sd]+=1
    return out
def hall(g):
    """floor tiles, cable trays, light line, walls behind everything"""
    fl=mat('floor',tex=S+'tex/tile.png',rough=.35);F=[]
    bm=bmesh.new();a=[(-HW-.25,Y0-1.2),(HW+.25,Y0-1.2),(HW+.25,Y1+.3),(-HW-.25,Y1+.3)];f=bm.faces.new([bm.verts.new((x,y,0)) for x,y in a]);uv=bm.loops.layers.uv.new('UVMap')
    for l,(x,y) in zip(f.loops,a):l[uv].uv=(x/.6+.5,y/.6)
    F.append(obj('floor',bm,fl,False));k=Kit(g);random.seed(12);LY=Y1-Y0+1.2;cy=(Y1+Y0-1.2)/2
    k.b((0,cy,2.86),(4.4,LY,.06),'panel',0)
    for x in(-1,1):
        k.b((x*(HW+1.02),cy,1.42),(.06,LY,2.84),'panel',0)
        for q in(-.13,.13):k.b((x*.52+q,cy,2.38),(.010,LY,.055),'steel',.001)
        for i in range(int(LY/.3)):k.b((x*.52,Y0-1.2+.15+i*.3,2.360),(.26,.016,.010),'steel',0)
        for i in range(10):
            xx=x*.52-.10+i*.022;k.cable([(xx+random.uniform(-.007,.007),Y0-1.2+q*LY/14,2.376+random.uniform(0,.014)) for q in range(15)],.0066,random.choices(['yel','bcab','gcab','teal'],[.28,.38,.22,.12])[0],3,5)
        for i in range(8):k.b((x*.52+.14,Y0+i*2.4,2.61),(.008,.008,.44),'steel',0)
    k.b((0,cy,2.66),(.11,LY-.1,.036),'panel',.004)
    st=[box('strip',(0,Y0-1.2+.6+i*1.2,2.640),(.070,1.06,.006),mat('strip',(0,0,0),emit=(.66,.83,1),es=3),.002) for i in range(int(LY/1.2))]
    e=end(g)
    for o in e.o:o.matrix_world=M.Translation((0,Y1,0))@o.matrix_world
    bpy.context.view_layer.update();k.o+=e.o;return F,k.o,st
def xform(side,y):return M.Translation((side*HW,y,0))@M.Rotation(Q_ if side<0 else -Q_,4,'Z')

if __name__=='__main__':
    w=sys.argv[-1].split(',');reset();g=mats();sc=bpy.context.scene;wd=bpy.data.worlds.new('w');sc.world=wd;wd.use_nodes=True;wd.node_tree.nodes['Background'].inputs[0].default_value=(.35,.42,.6,1);wd.node_tree.nodes['Background'].inputs[1].default_value=.35
    F={'test':bay_test,'proc':bay_proc,'med':bay_med,'stride':bay_stride,'inc':bay_inc,'tool':bay_tool,**{'r%d'%i:(lambda i:lambda g:rack(i,g))(i) for i in range(6)}}
    for n in w:
        k=F[n](g);print('@@',n,'parts',len(k.o),'leds',len(k.leds),flush=True);o=joinx(k.o,n);print('@@tris',sum(len(p.vertices)-2 for p in o.data.polygons),'mats',[m.name for m in o.data.materials],flush=True);wide=n=='tool'
        ls=[area('a',(0,-.5,2.3),(0,0,1.2),1.6,.25,(1,.86,.66),26),area('b',(-.9,-1.2,1.6),(0,0,1.2),.6,.6,(.7,.8,1),10)]
        if n[0]!='r' and n!='tool' and n!='inc':ls.append(area('c',(0,.06,1.83),(0,.22,1),.8,.06,(1,.9,.74),7))
        render(cam((.35,-3.0 if wide else -1.75,1.45),(0,0,1.15),44),OUT+'pv_%s.png'%n,760,640,24)
        for l in ls:bpy.data.objects.remove(l)
        bpy.data.objects.remove(o)
