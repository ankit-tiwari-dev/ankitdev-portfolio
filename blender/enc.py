# lightmaps -> denoised 8-bit sqrt-encoded PNG; prints the scale
import bpy,sys,glob,os,numpy as np,json
S=os.path.dirname(os.path.abspath(__file__)).replace("\\","/")+"/";sc=json.load(open(S+"out/scale.json")) if os.path.exists(S+"out/scale.json") else {}
def den(a):
    h,w=a.shape[:2];s=bpy.context.scene;s.use_nodes=True;t=s.node_tree;t.nodes.clear()
    i=bpy.data.images.new('x',w,h,float_buffer=True);i.colorspace_settings.name='Linear Rec.709';b=np.ones((h,w,4),np.float32);b[...,:3]=a;i.pixels.foreach_set(b.ravel());i.update()
    n=t.nodes.new('CompositorNodeImage');n.image=i;d=t.nodes.new('CompositorNodeDenoise');v=t.nodes.new('CompositorNodeViewer');c=t.nodes.new('CompositorNodeComposite');t.links.new(n.outputs[0],d.inputs[0]);t.links.new(d.outputs[0],v.inputs[0]);t.links.new(d.outputs[0],c.inputs[0])
    s.render.resolution_x=w;s.render.resolution_y=h;s.render.resolution_percentage=100;s.view_settings.view_transform='Raw' if 'Raw' in [x.identifier for x in s.view_settings.bl_rna.properties['view_transform'].enum_items] else 'Standard';s.render.image_settings.file_format='OPEN_EXR';s.render.image_settings.color_depth='32';p=S+'out/_d.exr';s.render.filepath=p;bpy.ops.render.render(write_still=True)
    r=bpy.data.images.load(p,check_existing=False);o=np.empty(w*h*4,np.float32);r.pixels.foreach_get(o);bpy.data.images.remove(r);return o.reshape(h,w,4)[...,:3]
def fill(a):
    # grow lit islands outwards so black gaps cannot bleed into them
    a=a.copy();m=a.sum(-1)>1e-6
    for k in range(24):
        s=np.zeros_like(a);c=np.zeros(m.shape,np.float32)
        for dy,dx in((0,1),(0,-1),(1,0),(-1,0),(1,1),(1,-1),(-1,1),(-1,-1)):
            mm=np.roll(m,(dy,dx),(0,1));s+=np.roll(a,(dy,dx),(0,1))*mm[...,None];c+=mm
        n=(~m)&(c>0);a[n]=s[n]/c[n][:,None];m|=n
    a[~m]=a[m].mean(0);return a
for f in sys.argv[sys.argv.index('--')+1:]:
    a=np.load(S+'out/'+f+'.npy');h,w=a.shape[:2];a=fill(a);d=den(a);mx=float(np.percentile(d,99.9))*1.15;sc[f]=mx;b=np.ones((h,w,4),np.float32);b[...,:3]=np.sqrt(np.clip(d/mx,0,1));rng=np.random.default_rng(0);b[...,:3]+=(rng.random((h,w,1))-.5)/255
    o=bpy.data.images.new(f,w,h);o.colorspace_settings.name='Non-Color';o.pixels.foreach_set(np.clip(b,0,1).ravel());o.filepath_raw=S+'out/'+f+'.png';o.file_format='PNG';o.save();print('@@',f,mx,abs(d-a).mean())
json.dump(sc,open(S+'out/scale.json','w'))
