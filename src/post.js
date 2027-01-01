import * as THREE from 'three';
// One half-size copy of the frame feeds both the lens blur and the glow.
// The scene can be drawn into a smaller corner of its buffer (view) while the page output stays full size,
// so nothing is ever resized while scrolling.
const vs = `varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}`;
const mat = (uniforms, fragmentShader, o) =>
  new THREE.ShaderMaterial({
    uniforms,
    vertexShader: vs,
    fragmentShader: 'varying vec2 u;' + fragmentShader,
    depthTest: false,
    depthWrite: false,
    ...o,
  });
export function post(r) {
  const T = { type: THREE.HalfFloatType, depthBuffer: false },
    v = () => new THREE.Vector2();
  const main = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4 });
  main.depthTexture = new THREE.DepthTexture(4, 4, THREE.UnsignedIntType);
  // while the camera moves through the server room, multisampling costs more than everything else on a slow
  // graphics chip, so those frames go to a plain buffer and the last pass smooths the edges instead
  const plain = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType });
  plain.depthTexture = new THREE.DepthTexture(4, 4, THREE.UnsignedIntType);
  let to = main;
  const half = new THREE.WebGLRenderTarget(4, 4, {
      ...T,
      generateMipmaps: true,
      minFilter: THREE.LinearMipmapLinearFilter,
    }),
    dof = new THREE.WebGLRenderTarget(4, 4, T),
    dn = [0, 1, 2, 3].map(() => new THREE.WebGLRenderTarget(4, 4, T));
  const lens = { near: { value: 0.01 }, far: { value: 30 }, focus: { value: 1 }, blur: { value: 0 }, front: { value: 1 } },
    part = { value: v().set(1, 1) },
    lim = { value: v().set(1, 1) };
  const coc = `uniform float near,far,focus,blur,front;float lin(float d){return near*far/(far-d*(far-near));}float coc(float d){float z=lin(d);return clamp((z-focus)/z*blur*1.7,-front,1.);}`;
  const mHalf = mat(
    { s: { value: main.texture }, d: { value: main.depthTexture }, ...lens, part, lim },
    `uniform sampler2D s,d;uniform vec2 part,lim;${coc}void main(){vec2 k=min(u*part,lim);vec3 c=min(texture2D(s,k).rgb,vec3(9.));gl_FragColor=vec4(c,coc(texture2D(d,k).r));}`,
  );
  const mDof = mat(
    { s: { value: half.texture }, px: { value: v() } },
    `uniform sampler2D s;uniform vec2 px;void main(){vec4 c=texture2D(s,u);float R=13.;vec3 a=c.rgb;float w=1.,fg=0.;float cc=abs(c.a),lod=clamp(cc*3.2,0.,1.9),j=1.2*fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
    for(int i=1;i<21;i++){float f=float(i),r=sqrt(f/21.)*R,t=f*2.39996+j;vec4 q=textureLod(s,u+vec2(cos(t),sin(t))*r*px,lod);float k=q.a>c.a?min(abs(q.a),cc*1.6):abs(q.a);float m=smoothstep(r-1.6,r+1.6,k*R);a+=mix(a/w,q.rgb,m);w+=1.;if(q.a<-.12)fg+=m;}gl_FragColor=vec4(a/w,max(abs(c.a),min(1.,fg/20.*2.6)*.30));}`,
  );
  const mDn = mat(
    { s: { value: null }, px: { value: v() }, th: { value: 0 } },
    `uniform sampler2D s;uniform vec2 px;uniform float th;vec3 g(vec2 o){return texture2D(s,u+o*px).rgb;}void main(){vec3 c=g(vec2(0))*4.+g(vec2(1,1))+g(vec2(-1,1))+g(vec2(1,-1))+g(vec2(-1,-1));c/=8.;float l=max(c.r,max(c.g,c.b));c*=mix(1.,smoothstep(.55,1.9,l),th);gl_FragColor=vec4(c,1.);}`,
  );
  const mUp = mat(
    { s: { value: null }, px: { value: v() } },
    `uniform sampler2D s;uniform vec2 px;vec3 g(vec2 o){return texture2D(s,u+o*px).rgb;}void main(){vec3 c=g(vec2(-2,0))+g(vec2(2,0))+g(vec2(0,2))+g(vec2(0,-2))+2.*(g(vec2(1,1))+g(vec2(-1,1))+g(vec2(1,-1))+g(vec2(-1,-1)));gl_FragColor=vec4(c/12.*.85,1.);}`,
    { blending: THREE.AdditiveBlending, transparent: true },
  );
  const mOut = mat(
    {
      s: { value: main.texture },
      f: { value: dof.texture },
      b: { value: dn[0].texture },
      use: { value: 1 },
      glow: { value: 0.5 },
      ex: { value: 1 },
      dark: { value: 0 },
      warm: { value: 0 },
      t: { value: 0 },
      asp: { value: 1 },
      agx: { value: 0 },
      aa: { value: 0 },
      part,
      lim,
    },
    `uniform sampler2D s,f,b;uniform float use,glow,ex,dark,warm,t,asp,agx,aa;uniform vec2 part,lim;
    vec3 at(vec2 p){vec3 c=texture2D(s,min(p,lim)).rgb;return c/(1.+max(c.r,max(c.g,c.b)));}
    float lum(vec3 c){return sqrt(dot(c,vec3(.3,.59,.11)));}
    vec3 edge(vec2 p){vec2 x=1./vec2(textureSize(s,0));vec3 m=at(p);float M=lum(m),a=lum(at(p+vec2(-.5,-.5)*x)),b=lum(at(p+vec2(.5,-.5)*x)),c=lum(at(p+vec2(-.5,.5)*x)),d=lum(at(p+vec2(.5,.5)*x));
    float lo=min(M,min(min(a,b),min(c,d))),hi=max(M,max(max(a,b),max(c,d)));if(hi-lo>max(.025,hi*.10)){
    vec2 g=vec2(c+d-a-b,a+c-b-d);g=clamp(g/(min(abs(g.x),abs(g.y))+max((a+b+c+d)*.03,.008)),-8.,8.)*x;
    vec3 n=.5*(at(p-g/6.)+at(p+g/6.)),w=.5*n+.25*(at(p-g*.5)+at(p+g*.5));float l=lum(w);m=l<lo||l>hi?n:w;}
    return m/max(1.-max(m.r,max(m.g,m.b)),.001);}
    vec3 film(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
    void main(){vec2 p=min(u*part,lim);vec3 c=aa>.5?edge(p):texture2D(s,p).rgb;if(use>.5){vec2 o=.75/vec2(textureSize(f,0));vec4 d1=texture2D(f,u+o),d2=texture2D(f,u-o),d3=texture2D(f,u+vec2(o.x,-o.y)),d4=texture2D(f,u+vec2(-o.x,o.y));float k=max(max(abs(d1.a),abs(d2.a)),max(abs(d3.a),abs(d4.a)));c=mix(c,.25*(d1+d2+d3+d4).rgb,smoothstep(.10,.26,k));}if(agx<.5){c+=texture2D(b,u).rgb*glow;c*=ex;vec2 q=(u-.5)*vec2(mix(1.,asp,.4),1.);c*=1.-dot(q,q)*.55;c=film(c*.82);}
    c=pow(c,vec3(1./2.2));float l=dot(c,vec3(.3,.59,.11));if(agx<.5){c+=vec3(-.010,.0,.022)*(1.-l)*(1.-l);c=mix(vec3(l),c,1.08);}
    float n=fract(sin(dot(gl_FragCoord.xy+fract(t)*91.,vec2(12.9898,78.233)))*43758.5453)-.5;c+=n*mix(.022,.006,agx)*(1.-l*.6);c=mix(c,vec3(1.,.90,.74),warm);gl_FragColor=vec4(c*(1.-dark),1.);}`,
  );
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2));
  quad.frustumCulled = false;
  const sc = new THREE.Scene(),
    cam = new THREE.Camera();
  sc.add(quad);
  const go = (m, to, clear = true) => {
    quad.material = m;
    r.setRenderTarget(to);
    r.autoClear = clear;
    r.render(sc, cam);
    r.autoClear = true;
  };
  return {
    get main() {
      return to;
    },
    // true draws into the plain buffer: for moving frames only
    draft(on) {
      to = on ? plain : main;
      mHalf.uniforms.s.value = mOut.uniforms.s.value = to.texture;
      mHalf.uniforms.d.value = to.depthTexture;
      mOut.uniforms.aa.value = on ? 1 : 0;
    },
    smooth(n) {
      if (main.samples !== n) {
        main.samples = n;
        main.dispose();
      }
    },
    size(w, h) {
      main.setSize(w, h);
      plain.setSize(w, h);
      const s = (k) => [Math.max(1, Math.round(w / k)), Math.max(1, Math.round(h / k))];
      half.setSize(...s(2));
      dof.setSize(...s(2));
      dn.forEach((d, i) => d.setSize(...s(4 << i)));
      mOut.uniforms.asp.value = w / h;
    },
    // draw the scene at k of full size; returns the pixels used
    view(k) {
      const a = Math.round(main.width * k),
        b = Math.round(main.height * k);
      main.viewport.set(0, 0, a, b);
      plain.viewport.set(0, 0, a, b);
      part.value.set(a / main.width, b / main.height);
      lim.value.set((a - 0.5) / main.width, (b - 0.5) / main.height);
      return [a, b];
    },
    run({ near, far, focus, blur, glow = 0.5, ex = 1, dark = 0, warm = 0, agx = 0, t = 0, front = 1 }) {
      lens.near.value = near;
      lens.far.value = far;
      lens.focus.value = focus;
      lens.blur.value = blur;
      lens.front.value = front;
      // the desk arrives finished (agx): no glow, and no extra pass at all unless something is out of focus
      const use = blur > 0.02;
      if (use || !agx) go(mHalf, half);
      if (use) {
        mDof.uniforms.px.value.set(1 / half.width, 1 / half.height);
        go(mDof, dof);
      }
      if (!agx) dn.forEach((d, i) => {
        const from = i ? dn[i - 1] : half;
        mDn.uniforms.s.value = from.texture;
        mDn.uniforms.px.value.set(1 / from.width, 1 / from.height);
        mDn.uniforms.th.value = i ? 0 : 1;
        go(mDn, d);
      });
      for (let i = agx ? -1 : 2; i >= 0; i--) {
        mUp.uniforms.s.value = dn[i + 1].texture;
        mUp.uniforms.px.value.set(0.5 / dn[i + 1].width, 0.5 / dn[i + 1].height);
        go(mUp, dn[i], false);
      }
      const o = mOut.uniforms;
      o.use.value = use ? 1 : 0;
      o.glow.value = glow;
      o.ex.value = ex;
      o.dark.value = dark;
      o.warm.value = warm;
      o.agx.value = agx;
      o.t.value = t;
      go(mOut, null);
    },
  };
}
