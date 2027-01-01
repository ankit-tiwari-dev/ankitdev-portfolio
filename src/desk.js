import * as THREE from 'three';
import { baked, noise } from './common.js';
import { notebook } from './notebook.js';
const B = (x, y, z) => new THREE.Vector3(x, z, -y);
export async function desk({ gltf, env, shelfEnv, scale, city, lm, screen }) {
  const scene = new THREE.Scene();
  scene.environment = env;
  scene.environmentRotation.y = -Math.PI / 2;
  scene.background = new THREE.Color(0x05080f);
  const time = { value: 0 },
    parts = {};
  gltf.scene.updateMatrixWorld(true);
  gltf.scene.traverse((o) => {
    let n = o;
    const id = (x) => x.name.replace(/(_\d+|\.?\d+)+$/, ''),
      ok = (k) => lm[k] || ['enter', 'coffee', 'screen'].includes(k);
    while (n && !ok(id(n))) n = n.parent;
    if (o.isMesh && n) o.userData.g = id(n);
  });
  // the monitor before and after Enter: two ready pictures, so the key press never waits for an upload
  const mk = (sent) => {
    const c = document.createElement('canvas');
    c.width = 2048;
    c.height = 1152;
    const x = c.getContext('2d');
    x.drawImage(screen, 0, 0);
    if (sent) {
      x.fillStyle = '#0a1120';
      x.fillRect(884, 990, 60, 50);
      x.font = '26px Consolas,monospace';
      x.fillStyle = '#9fb0cc';
      x.fillText('To origin', 362, 1066);
      x.fillStyle = '#ffc86b';
      x.fillText('main -> main', 512, 1066);
    }
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.flipY = false;
    t.anisotropy = 8;
    return t;
  };
  const fin = (() => {
    const c = document.createElement('canvas');
    c.width = 2048;
    c.height = 1152;
    const x = c.getContext('2d'),
      F = '"Mona Sans Variable",sans-serif';
    x.fillStyle = '#0e1a30';
    x.fillRect(0, 0, 2048, 1152);
    x.strokeStyle = '#4fe08a';
    x.lineWidth = 26;
    x.lineCap = x.lineJoin = 'round';
    x.beginPath();
    x.arc(1024, 400, 140, 0, 7);
    x.stroke();
    x.beginPath();
    x.moveTo(960, 404);
    x.lineTo(1008, 454);
    x.lineTo(1096, 350);
    x.stroke();
    x.textAlign = 'center';
    x.fillStyle = '#fff';
    x.font = `760 128px ${F}`;
    x.fillText('Request complete', 1024, 740);
    x.fillStyle = '#b9c8e4';
    x.font = `560 66px ${F}`;
    x.fillText('Delivered once', 1024, 850);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.flipY = false;
    t.anisotropy = 8;
    return t;
  })();
  const screens = [mk(false), mk(true), fin],
    lit = [];
  const done = new Map();
  gltf.scene.traverse((o) => {
    if (!o.isMesh) return;
    const g = o.userData.g,
      map = lm[g === 'enter' ? 'keys' : g === 'coffee' ? 'near' : g],
      key = g + o.material.uuid;
    if (g === 'screen') {
      o.material = new THREE.MeshBasicMaterial({ map: screens[0] });
      parts.screen = o;
      o.material.color.setScalar(2.1);
      return;
    }
    if (!done.has(key)) {
      const m = o.material.clone();
      for (const k of ['map', 'normalMap', 'roughnessMap']) if (m[k]) m[k].anisotropy = 8;
      map.channel = 1;
      const n = g === 'enter' ? 'keys' : g === 'coffee' ? 'near' : g;
      baked(m, map, scale['lm_' + n], {
        occl: g === 'room' ? 14 : 5,
        env: g === 'desk' ? 0.8 : g === 'shelf' ? 2.1 : 1,
        ...(g === 'shelf' ? { soft: 0.42, gain: 1.9 } : g === 'room' ? { soft: 0.1 } : {}),
      });
      if (g === 'shelf') {
        m.envMap = shelfEnv;
        m.envMapRotation.y = -Math.PI / 2;
      }
      if (/potted.*plant|leaves/.test(m.name)) m.side = 2;
      done.set(key, m);
      lit.push({ m, n, night: [map, m.lightMapIntensity, m.envMap] });
    }
    o.material = done.get(key);
    if (g === 'enter') parts.enter = o;
  });
  scene.add(gltf.scene);

  // Window: city through wet glass
  const glass = new THREE.Mesh(
    new THREE.PlaneGeometry(4, 2.1),
    new THREE.ShaderMaterial({
      uniforms: { t: time, city: { value: city }, lamp: { value: B(0.835, 0.165, 1.44) }, px: { value: 1 } },
      vertexShader: `varying vec3 w;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}`,
      fragmentShader: `uniform float t,px;uniform sampler2D city;uniform vec3 lamp;varying vec3 w;${noise}
    // xy: slope, z: how clean the glass is there
    vec3 still(vec2 p,float s,float seed){p/=s;vec2 i=floor(p),f=fract(p)-.5;vec3 r=h23(i+seed);float on=step(.45,r.z),life=fract(t*.035*(.4+r.x)+r.y);float a=on*smoothstep(0.,.12,life)*smoothstep(1.,.7,life);
      vec2 d=f-(r.xy-.5)*.55;d.x*=1.+.35*sin(r.z*40.);float R=.10+.20*r.x*r.y+.05*r.x;float q=length(d)/R;float k=smoothstep(1.,.86,q)*a;return vec3(d/R*k*(.35+.65*q*q),k);}
    vec3 run(vec2 p,float s,float seed){float cx=floor(p.x/s);float r=h11(cx*7.3+seed);float r2=h11(cx*3.1+seed+9.);if(r<.42)return vec3(0);float H=.95+r2*.6;float x=p.x/s-cx-.5;
      float tt=t*(.035+.05*r2)+r*17.;float cyc=floor(tt/H*1.+p.y*0.);float y=p.y/H+tt/H;y+=.12*sin(y*6.28*2.+r*6.)*.5;float cy=floor(y);float fy=fract(y);
      float wob=(r-.5)*.5+.13*sin(p.y*19.+r*30.)+.06*sin(p.y*47.+cx);x-=wob;float yy=(fy-.12)*H/s;float R=.13+.07*h11(cy+cx*5.);
      vec2 d=vec2(x,yy);d.y*=d.y>0.?.62:1.;float q=length(d)/R;float k=smoothstep(1.,.84,q);vec3 o=vec3(d/R*k*(.35+.65*q*q),k);
      float up=step(0.,yy);float tr=up*smoothstep(R*.85,R*.45,abs(x))*smoothstep(1.,.25,fy);
      float by=yy*3.3;float bi=floor(by);vec2 bd=vec2(x*1.+.05*(h11(bi+cx)-.5),(fract(by)-.5)/3.3);float bR=.035+.045*h11(bi*1.7+cx);float bq=length(bd)/bR;float bk=smoothstep(1.,.8,bq)*up*smoothstep(.9,.2,fy)*(1.-k);
      return vec3(o.xy+bd/bR*bk,max(max(o.z,bk),tr*.75));}
    vec3 cityAt(vec3 dir,vec2 off,float lod){vec3 p=cameraPosition+dir*((-15.-cameraPosition.z)/dir.z);vec2 uv=vec2((p.x+5.)/25.+.5,.405+(p.y-1.25)/12.5)+off;uv=clamp(uv,.02,.98);vec3 c=textureLod(city,uv,lod).rgb;return c*c*4.;}
    void main(){vec2 p=w.xy;vec3 v=normalize(w-cameraPosition);
      vec3 a=still(p,.017,1.),b=still(p+.31,.034,5.),c=run(p,.062,3.),e=run(p+vec2(.027,.4),.105,8.);
      vec3 s=vec3(a.xy*.6+b.xy+c.xy+e.xy,max(max(a.z,b.z),max(c.z,e.z)));
      float fog=smoothstep(.15,.85,fbm(p*2.1))*.6+.4*smoothstep(1.9,.8,p.y);float lod=mix(1.2+1.9*fog,.4,s.z);
      vec3 col=cityAt(v,-s.xy*vec2(.05,.085),lod);
      col*=mix(1.,1.18,s.z)-.34*smoothstep(.62,1.05,length(s.xy));
      col+=vec3(.010,.016,.032)*fog*(1.-s.z)*(1.+1.2*smoothstep(1.7,.9,p.y));
      // lamp seen in the pane, and its glint in every drop
      vec3 L=lamp;L.z=2.*w.z-L.z;float g=max(dot(v,normalize(L-cameraPosition)),0.);col+=vec3(1.,.56,.24)*(pow(g,900.)*.55+pow(g,60.)*.045);
      vec3 n=normalize(vec3(-s.xy*.9,1.));vec3 hl=normalize(normalize(lamp-w)-v);col+=vec3(1.,.66,.36)*pow(max(dot(n,hl),0.),70.)*.5*s.z*step(.02,length(s.xy));
      gl_FragColor=vec4(col*1.35,1.);}`,
    }),
  );
  glass.position.set(-1.1, 1.72, -0.585);
  scene.add(glass);
  // the same window after the rain
  const clear = new THREE.Mesh(
    glass.geometry,
    new THREE.ShaderMaterial({
      uniforms: { dawn: { value: null } },
      vertexShader: `varying vec3 w;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}`,
      fragmentShader: `uniform sampler2D dawn;varying vec3 w;${noise}void main(){vec3 d=normalize(w-cameraPosition);vec3 p=cameraPosition+d*((-15.-cameraPosition.z)/d.z);vec2 uv=clamp(vec2((p.x+4.6)/22.+.5,.30+(p.y-1.25)/14.),.01,.99);vec3 c=texture2D(dawn,uv).rgb;c=pow(c,vec3(2.2));c*=vec3(1.45,1.22,1.08);
    vec2 q=w.xy/.045,i=floor(q);vec3 r=h23(i+4.);vec2 f=(fract(q)-.5-(r.xy-.5)*.6)/(.10+.10*r.x);float k=step(.90,r.z)*smoothstep(1.,.8,length(f));c=mix(c,c*(.75+.6*f.y*-.5)+.12,k);gl_FragColor=vec4(c,1.);}`,
    }),
  );
  clear.position.copy(glass.position);
  clear.visible = false;
  scene.add(clear);

  const cx = 0.415,
    cz = 0.045; // the mug of black coffee
  const steam = new THREE.Mesh(
    new THREE.PlaneGeometry(0.12, 0.26, 1, 1),
    new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: { t: time, k: { value: 1 } },
      vertexShader: `varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader: `uniform float t,k;varying vec2 u;${noise}void main(){vec2 p=u;float w=(fbm(vec2(p.y*2.2-t*.22,t*.07))-.5)*.75*p.y;float x=(p.x-.5-w)/(.16+.30*p.y);float n=fbm(vec2(x*1.5+3.,p.y*2.6-t*.30)+fbm(vec2(p.x*3.,p.y*3.-t*.2))*1.1);float a=smoothstep(.42,.78,n)*smoothstep(1.,.15,abs(x))*smoothstep(0.,.10,p.y)*smoothstep(1.,.35,p.y);gl_FragColor=vec4(vec3(1.,.84,.68)*a*.20*k,1.);}`,
    }),
  );
  steam.position.set(cx, 0.958, cz);
  steam.renderOrder = 6;
  scene.add(steam);

  // The request: light running inside the yellow cable
  const pts = [
    [0.24, 0.23, 0.96],
    [0.29, 0.285, 0.8],
    [0.4, 0.3, 0.7452],
    [0.52, 0.25, 0.7452],
    [0.66, 0.165, 0.7452],
    [0.8, 0.2, 0.7452],
    [0.875, 0.33, 0.748],
    [0.91, 0.42, 0.765],
    [0.926, 0.45, 0.835],
    [0.927, 0.482, 0.876],
    [0.927, 0.508, 0.876],
  ].map((p) => B(...p));
  const path = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[Math.max(0, i - 1)],
      b = pts[i],
      d = pts[i + 1],
      e = pts[Math.min(pts.length - 1, i + 2)],
      A = i ? a : b.clone().multiplyScalar(2).sub(d),
      E = i < pts.length - 2 ? e : d.clone().multiplyScalar(2).sub(b);
    for (let k = 0; k < 14; k++) {
      const t = k / 14,
        v = new THREE.Vector3();
      for (const x of 'xyz')
        v[x] =
          0.5 *
          (2 * b[x] +
            (d[x] - A[x]) * t +
            (2 * A[x] - 5 * b[x] + 4 * d[x] - E[x]) * t * t +
            (3 * b[x] - A[x] - 3 * d[x] + E[x]) * t * t * t);
      v.y = Math.max(v.y, Math.min(b.y, d.y));
      path.push(v);
    }
  }
  path.push(pts.at(-1));
  const pu = { value: -1 };
  const pulse = new THREE.Mesh(
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3(path), 300, 0.0036, 8),
    new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: { p: pu },
      vertexShader: `varying float u;varying float f;void main(){u=uv.x;vec4 m=modelViewMatrix*vec4(position,1.);f=abs(dot(normalize(normalMatrix*normal),normalize(-m.xyz)));gl_Position=projectionMatrix*m;}`,
      fragmentShader: `uniform float p;varying float u,f;void main(){float d=p-u;float a=smoothstep(.16,0.,d)*step(0.,d)+smoothstep(.012,0.,-d)*step(d,0.);gl_FragColor=vec4(vec3(1.,.72,.34)*a*a*(1.2+2.6*f*f),1.);}`,
    }),
  );
  scene.add(pulse);
  // small link light on the wall socket
  const link = new THREE.Mesh(
    new THREE.PlaneGeometry(0.0034, 0.0018),
    new THREE.MeshBasicMaterial({ color: 0xffb84a }),
  );
  link.position.set(0.9515, 0.8895, -0.5246);
  scene.add(link);

  // contacts inside the free socket light up as the request reaches it
  const pin = new THREE.InstancedMesh(
      new THREE.BoxGeometry(0.00062, 0.0062, 0.0006),
      new THREE.MeshBasicMaterial({ color: 0xffb050 }),
      8,
    ),
    pm4 = new THREE.Matrix4();
  for (let i = 0; i < 8; i++)
    pin.setMatrixAt(i, pm4.makeRotationX(0.55).setPosition(0.963 - 0.00385 + i * 0.0011, 0.8775, -0.5345));
  pin.frustumCulled = false;
  scene.add(pin);

  const book = notebook();
  scene.add(book.group);
  let shown = -1,
    isDay = false,
    am = null;
  const night = scene.environment;
  const setDay = (on) => {
    if (on === isDay) return;
    isDay = on;
    for (const {
      m,
      n,
      night: [a, b, e],
    } of lit) {
      const t = on ? am.lm[n] : a;
      m.lightMap = t;
      m.lightMapIntensity = on ? scale['day_' + n] * Math.PI * (n === 'shelf' ? 1.5 : 1) : b;
      if (e) m.envMap = on ? am.env : e;
    }
    scene.environment = on ? am.env : night;
    glass.visible = pulse.visible = link.visible = pin.visible = !on;
    clear.visible = on;
    book.mats.forEach((m) => (m.uniforms.day.value = on ? 1 : 0));
    steam.material.uniforms.k.value = on ? 0.5 : 1;
  };
  const key0 = parts.enter.position.clone();
  return {
    scene,
    screens,
    glass,
    book,
    morning(o) {
      for (const k in o.lm) o.lm[k].channel = 1;
      am = o;
      clear.material.uniforms.dawn.value = o.dawn;
    },
    update(p, t, cam, press, day = false) {
      setDay(day && !!am);
      book.update(p);
      time.value = t;
      steam.quaternion.setFromAxisAngle(
        new THREE.Vector3(0, 1, 0),
        Math.atan2(cam.position.x - cx, cam.position.z - cz),
      );
      parts.enter.position.set(key0.x, key0.y - 0.0034 * press, key0.z);
      pu.value = p < 8.3 ? -1 : ((p - 8.5) / 1.3) * 1.15;
      link.material.color
        .setRGB(1, 0.6, 0.2)
        .multiplyScalar(p > 9.5 ? 1.5 + 1.5 * Math.sin(t * 21) * Math.sin(t * 13) : 0.7);
      pin.material.color.setRGB(1, 0.52, 0.16).multiplyScalar(0.12 + 1.5 * THREE.MathUtils.smoothstep(p, 9.5, 9.95));
      const s = day ? 2 : press > 0.8 ? 1 : 0;
      if (s !== shown) {
        shown = s;
        parts.screen.material.map = screens[s];
      }
    },
  };
}
