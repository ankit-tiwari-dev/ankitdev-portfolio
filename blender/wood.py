# calmer wood for the desk: same CC0 veneer, less contrast between the lines
import bpy,os,numpy as np
H=os.path.dirname(os.path.abspath(__file__))+'/in/';i=bpy.data.images.load(H+'t/natural_walnut_veneer_Diffuse.jpg');w,h=i.size;a=np.empty(w*h*4,np.float32);i.pixels.foreach_get(a);a=a.reshape(h,w,4);c=a[...,:3]**2.2
def blur(x,r):
    for ax in(0,1):
        k=np.exp(-.5*(np.minimum(np.arange(x.shape[ax]),x.shape[ax]-np.arange(x.shape[ax]))/r)**2);k/=k.sum();sh=[1,1,1];sh[ax]=-1;x=np.real(np.fft.ifft(np.fft.fft(x,axis=ax)*np.fft.fft(k).reshape(sh),axis=ax))
    return x
low=blur(c,34);m=c.mean((0,1));c=m+(low-m)*.55+(c-low)*.50;c=c*np.array([.40,.315,.25]);a[...,:3]=np.clip(c,0,1)**(1/2.2);o=bpy.data.images.new('o',w,h);o.pixels.foreach_set(a.astype(np.float32).ravel());o.filepath_raw=H+'tex/wood.png';o.file_format='PNG';o.save();print('@@wood')
