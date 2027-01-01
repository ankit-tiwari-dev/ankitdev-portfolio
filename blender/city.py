import numpy as np, bpy
import os
S=os.path.dirname(os.path.abspath(__file__)).replace("\\","/")+"/"
rng=np.random.default_rng(7);W,H=2048,1024
def noise(w,h,ox,oy,g=5,p=.55):
    out=np.zeros((h,w));amp=1
    for i in range(g):
        a=rng.random((oy*2**i+3,ox*2**i+3));yy=np.linspace(0,oy*2**i,h);xx=np.linspace(0,ox*2**i,w)
        y0=yy.astype(int);x0=xx.astype(int);fy=(yy-y0)[:,None];fx=(xx-x0)[None];fy=fy*fy*(3-2*fy);fx=fx*fx*(3-2*fx)
        out+=amp*((a[y0][:,x0]*(1-fx)+a[y0][:,x0+1]*fx)*(1-fy)+(a[y0+1][:,x0]*(1-fx)+a[y0+1][:,x0+1]*fx)*fy);amp*=p
    return (out-out.min())/(out.max()-out.min())
y=np.linspace(1,0,H)[:,None]  # row 0 = top, y=1 top
hz=.40
t=np.clip((y-hz)/(1-hz),0,1)
sky=np.array([.012,.030,.085])*(1-t)[...,None]**.8+np.array([.004,.011,.036])
cl=noise(W,H,5,7);cl=np.clip((cl-.42)*2.4,0,1)**1.3
glow=np.exp(-np.clip(y-hz,0,1)*5.5)[...,None]
img=np.broadcast_to(sky,(H,W,3)).copy()
img+=cl[...,None]*(np.array([.022,.048,.105])*(.5+.5*t)[...,None]+np.array([.075,.055,.06])*glow)
img+=glow*np.array([.05,.045,.06])
warm=np.array([[1,.62,.26],[1,.72,.4],[1,.82,.58],[1,.55,.2]]);cool=np.array([[.6,.8,1],[.75,.88,1]])
def layer(img,n,hmin,hmax,wmin,wmax,base,haze,lit,win,inten):
    X=-20
    while X<W:
        w=int(rng.integers(wmin,wmax));h=int(rng.uniform(hmin,hmax)*H);top=int((1-hz)*H-h);x0,x1=max(X,0),min(X+w,W)
        if x1>x0:
            col=np.array(base)*rng.uniform(.7,1.3);img[max(top,0):,x0:x1]=col+np.array(haze)
            bw,bh,gx,gy=win;pr=lit*rng.uniform(.25,1.6);tone=warm[rng.integers(4)] if rng.random()<.72 else cool[rng.integers(2)]
            for yy in range(top+gy,H-4,gy):
                if rng.random()<.12: continue
                for xx in range(X+gx//2,X+w-bw,gx):
                    if rng.random()<pr and xx>=0 and xx+bw<W and yy>0:
                        tn=tone if rng.random()<.7 else warm[rng.integers(4)];img[yy:yy+bh,xx:xx+bw]=tn*inten*rng.lognormal(-.3,.7)
            if rng.random()<.35 and h>hmax*H*.6 and top>4:
                cx=(X+w//2)%W;img[top-4:top-1,cx:cx+3]=np.array([1,.12,.06])*30
        X+=w+int(rng.integers(-4,14))
layer(img,0,.10,.30,30,90,[.006,.011,.026],[.012,.017,.034],.16,(2,2,6,7),1.6)
layer(img,1,.06,.24,50,130,[.004,.007,.016],[.005,.007,.014],.15,(3,3,9,10),3.0)
layer(img,2,-.06,.13,90,220,[.002,.004,.009],[.001,.002,.004],.12,(5,5,15,17),4.2)
# streets: receding rows of lamps and traffic
for k in range(150):
    d=rng.random()**1.6;yy=int((1-hz+.03+.33*d)*H);xx=int(rng.random()*W);s=int(1+3*d)
    c=[np.array([1,.6,.25]),np.array([1,.86,.66]),np.array([1,.1,.05])][rng.choice(3,p=[.55,.28,.17])]
    if 0<yy<H-6 and xx<W-6: img[yy:yy+s+1,xx:xx+s+1]=c*rng.uniform(25,80)/(s*.8)
def disc(im,r,soft=1.):
    yy,xx=np.mgrid[-H//2:H//2,-W//2:W//2];rr=np.hypot(xx,yy);k=np.clip(r+soft-rr,0,1)*(1+.45*np.clip(rr/r,0,1)**6);k/=k.sum()
    F=np.fft.rfft2(np.fft.ifftshift(k));return np.stack([np.fft.irfft2(np.fft.rfft2(im[...,c])*F,s=(H,W)) for c in range(3)],-1)
def tm(v,e=1.5): v=np.maximum(v*e,0);return np.clip((v*(2.51*v+.03))/(v*(2.43*v+.59)+.14),0,1)
def save(im,n):
    # stored display-ish: sqrt of linear/4
    b=np.ones((H,W,4),np.float32);b[...,:3]=np.sqrt(np.clip(im/4,0,1))[::-1];o=bpy.data.images.new(n,W,H);o.colorspace_settings.name='Non-Color';o.pixels.foreach_set(b.ravel());o.filepath_raw=S+"tex/"+n+".png";o.file_format='PNG';o.save()
A=disc(img,13);B=disc(img,3.2);save(A,"city");save(B,"city_near")
p=np.ones((H,W,4),np.float32);p[...,:3]=(tm(A)**(1/2.2))[::-1];o=bpy.data.images.new("pv",W,H);o.colorspace_settings.name='Non-Color';o.pixels.foreach_set(p.ravel());o.filepath_raw=S+"out/city_pv.png";o.file_format='PNG';o.save();print("@@ ok",A.max())
