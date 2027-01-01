# the view after the rain: CC0 sunrise sky (Poly Haven) with our own skyline in haze
import bpy,os,numpy as np
H=os.path.dirname(os.path.abspath(__file__))+'/in/';i=bpy.data.images.load(H+'sky.hdr');w,h=i.size;a=np.empty(w*h*4,np.float32);i.pixels.foreach_get(a);a=a.reshape(h,w,4)[...,:3]
W,Ht=1600,800;lum=a[h//2:].sum(-1);yy,xx=np.unravel_index(np.argmax(lum),lum.shape);print('@@sun',xx/w,(yy)/h);az0=xx/w
u=np.linspace(0,1,W);v=np.linspace(0,1,Ht);el=-.06+v*.50;az=az0+(u-.60)*.34
X=((az%1)*w).astype(int)%w;Y=np.clip(((.5+np.maximum(el,.004)/1.0*.5)*h).astype(int),0,h-1);im=a[Y][:,X].copy()
im=np.minimum(im,9)*np.array([1.12,1.0,.94]);rng=np.random.default_rng(5);hor=int(Ht*.12)
V=v[:,None];U=u[None,:]
for L,(dep,lo,hi,n) in enumerate([(.86,.10,.20,46),(.66,.08,.25,34),(.40,.05,.24,22)]):
    top=np.full(W,lo*.6)
    for k in range(n):
        c=rng.random();bw=rng.uniform(.012,.045);hh=rng.uniform(lo,hi)*(.55+.45*abs(np.sin(c*7+L)));m=abs(u-c)<bw/2;top[m]=np.maximum(top[m],hh)
        if rng.random()<.3:mm=abs(u-c)<.0016;top[mm]=np.maximum(top[mm],hh+.03)
    M=(V<top[None,:]+.12*(L==0)*0+.05).astype(np.float32)[...,None]
    haze=np.ones((1,W,1))*np.array([.62,.52,.58]);glow=np.exp(-((U-.60)/.22)**2)[...,None]*np.array([1.0,.55,.25])*2.6;base=np.array([.060,.065,.120])*(1+L*-.2);col=base*(1-dep)+ (haze*.38+glow*.30)*dep;im=im*(1-M)+col*M
def blur(x,r):
    for ax in(0,1):
        k=np.exp(-.5*(np.minimum(np.arange(x.shape[ax]),x.shape[ax]-np.arange(x.shape[ax]))/r)**2);k/=k.sum();sh=[1,1,1];sh[ax]=-1;x=np.real(np.fft.ifft(np.fft.fft(x,axis=ax)*np.fft.fft(k).reshape(sh),axis=ax))
    return x
im=np.maximum(blur(im,6.5),0);o=np.ones((Ht,W,4),np.float32);o[...,:3]=np.clip(im/5,0,1)**(1/2.2);b=bpy.data.images.new('d',W,Ht);b.colorspace_settings.name='Non-Color';b.pixels.foreach_set(o.ravel());b.filepath_raw=H+'tex/dawn.png';b.file_format='PNG';b.save();print('@@dawn',im.max())
