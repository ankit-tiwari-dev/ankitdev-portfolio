import { exposure, finish, plate, show } from './plate.js';
import * as THREE from 'three';
import { baked, noise } from './common.js';
import { notebook } from './notebook.js';
// The warm desk. Positions are written as in Blender (x right, y into the wall, z up); B() turns them for three.js.
const B = (x, y, z) => new THREE.Vector3(x, z, -y);
const SK = -0.5, // wall socket
  MUG = [0.61, -0.52],
  WARM = [1, 0.56, 0.22],
  SW = 2880,
  SH = 1224;
// things that glow: colour and strength, as lit in the bake
const GLOW = {
  flame: [[1, 0.55, 0.16], 42],
  barl: [[1, 0.66, 0.36], 16],
  un: [WARM, 6],
  bh: [WARM, 6],
  ls: [WARM, 10],
  tledm: [WARM, 10],
};
// what the monitor shows, by scroll step: 0 code, 1 code after Enter, 2 request complete, 3 to 5 the websites
const SHOW = [
  [-2.95, 3],
  [-1.8, 4],
  [-0.8, 5],
  [0.3, 0],
];
const canvasTex = (w, h, draw) => {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  draw(c.getContext('2d'));
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.flipY = false;
  t.anisotropy = 16;
  return t;
};
const ADD = { blending: THREE.AdditiveBlending };
export async function desk({ gltf, env, shelfEnv, scale, city, lm, screen, sites, lite }) {
  const scene = new THREE.Scene();
  scene.environment = env;
  scene.environmentRotation.y = -Math.PI / 2;
  scene.background = new THREE.Color(0x05080f);
  const time = { value: 0 },
    parts = {},
    of = { enter: 'keys' },
    plain = ['glass', 'mark', 'glow', 'screen', 'cursor'];
  gltf.scene.updateMatrixWorld(true);
  gltf.scene.traverse((o) => {
    let n = o;
    const id = (x) => x.name.replace(/(_\d+|\.?\d+)+$/, ''),
      ok = (k) => lm[of[k] || k] || plain.includes(k);
    while (n && !ok(id(n))) n = n.parent;
    if (o.isMesh && n) o.userData.g = id(n);
  });
  // the monitor before and after Enter: ready pictures, so a change never waits for an upload
  const mk = (sent) =>
    canvasTex(lite ? SW / 2 : SW, lite ? SH / 2 : SH, (x) => {
      if (lite) x.scale(0.5, 0.5);
      x.drawImage(screen, 0, 0, SW, SH);
      x.fillStyle = '#0a0d13';
      x.fillRect(700, 1096, 60, 90); // the cursor is drawn by the scene, so it can blink
      if (sent) {
        x.font = '60px "Cascadia Mono",Consolas,monospace';
        x.fillStyle = '#ffc86b';
        x.fillText('main -> main', 800, 1158);
        x.fillStyle = '#6fd3a6';
        x.fillText('sent once', 1290, 1158);
      }
    });
  const F = '"Mona Sans Variable",sans-serif';
  const fin = canvasTex(SW / 2, SH / 2, (x) => {
    x.fillStyle = '#0e1a30';
    x.fillRect(0, 0, 1440, 612);
    x.strokeStyle = '#4fe08a';
    x.lineWidth = 20;
    x.lineCap = x.lineJoin = 'round';
    x.beginPath();
    x.arc(720, 180, 96, 0, 7);
    x.stroke();
    x.beginPath();
    x.moveTo(676, 183);
    x.lineTo(709, 217);
    x.lineTo(769, 146);
    x.stroke();
    x.textAlign = 'center';
    x.fillStyle = '#fff';
    x.font = `760 112px ${F}`;
    x.fillText('Request complete', 720, 430);
    x.fillStyle = '#b9c8e4';
    x.font = `560 56px ${F}`;
    x.fillText('Delivered once', 720, 520);
  });
  // each website fills the panel: the screenshots were taken in its exact shape
  const page = (img) => {
    const t = new THREE.Texture(img);
    t.colorSpace = THREE.NoColorSpace;
    t.flipY = false;
    t.anisotropy = 16;
    t.needsUpdate = true;
    return t;
  };
  const screens = [mk(false), mk(true), fin, ...sites.map(page)],
    lit = [],
    glow = [],
    done = new Map();
  gltf.scene.traverse((o) => {
    if (!o.isMesh) return;
    const g = o.userData.g,
      n = of[g] || g,
      key = g + o.material.uuid;
    if (g === 'screen') {
      // k slides the next picture up over the last one
      o.material = new THREE.ShaderMaterial({
        uniforms: {
          own: { value: new THREE.Vector2() },
          a: { value: screens[0] },
          b: { value: screens[0] },
          k: { value: 0 } },
        vertexShader: `varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
        fragmentShader: `uniform sampler2D a,b;uniform float k;uniform vec2 own;varying vec2 u;void main(){float y=min(u.y,.999)+k;vec2 du=dFdx(u),dv=dFdy(u);bool f=y<1.;float o=f?own.x:own.y;if(o>.5){du*=.6;dv*=.6;}vec3 c=f?textureGrad(a,vec2(u.x,y),du,dv).rgb:textureGrad(b,vec2(u.x,y-1.),du,dv).rgb;gl_FragColor=vec4(o>.5?pow(c,vec3(2.2)):film(c*1.7),1.);}`,
      });
      parts.screen = o.material.uniforms;
      return;
    }
    if (g === 'cursor') {
      o.material = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.94, 0.4, 0.045).multiplyScalar(1.7) });
      parts.cursor = o;
      return;
    }
    if (!done.has(key)) {
      let m;
      if (g === 'glow') {
        const k = Object.keys(GLOW).find((k) => o.material.name.startsWith(k)) || 'ls';
        m = new THREE.MeshBasicMaterial();
        m.color.setRGB(...GLOW[k][0]).multiplyScalar(GLOW[k][1]);
        glow.push({ m, k, c: m.color.clone() });
      } else if (g === 'mark') {
        m = new THREE.MeshBasicMaterial({ map: o.material.map, transparent: true, depthWrite: false });
        m.color.setScalar(0.5);
      } else if (g === 'glass') {
        // candle glass: rim reflections only, never a second draw of the room
        m = new THREE.ShaderMaterial({
          transparent: true,
          depthWrite: false,
          uniforms: { day: { value: 0 }, k: { value: 1 } },
          vertexShader: `varying vec3 n,v;void main(){vec4 p=modelViewMatrix*vec4(position,1.);n=normalMatrix*normal;v=-p.xyz;gl_Position=projectionMatrix*p;}`,
          fragmentShader: `uniform float day,k;varying vec3 n,v;void main(){float f=1.-abs(dot(normalize(n),normalize(v)));f=f*f*f;gl_FragColor=vec4(mix(vec3(.80,.36,.11),vec3(.75,.66,.58),day)*(.55+f),(mix(.30,.12,day)+.5*f)*k);}`,
        });
        parts.glass = m;
      } else {
        m = o.material.clone();
        for (const k of ['map', 'normalMap', 'roughnessMap']) if (m[k]) m[k].anisotropy = 8;
        lm[n].channel = 1;
        baked(m, lm[n], scale['lm_' + n], { occl: n === 'room' || n === 'trim' ? 3 : 2.2, env: 1 });
        if (g === 'shelf') {
          m.envMap = shelfEnv;
          m.envMapRotation.y = -Math.PI / 2;
        }
        m.side = /pothos|monstera|potted.*plant|^mesh|leaves/.test(m.name) ? 2 : 0;
        if (m.name === 'stand' && m.map) m.map.anisotropy = 16;
        lit.push({ m, n, night: [lm[n], m.lightMapIntensity, m.envMap, m.emissiveIntensity] });
      }
      done.set(key, m);
    }
    o.material = done.get(key);
    if (g === 'enter') parts.enter = o;
  });
  scene.add(gltf.scene);

  // The window in the left wall: the city through wet glass
  const pane = new THREE.PlaneGeometry(2.5, 2.1);
  pane.rotateY(Math.PI / 2);
  const vs = `varying vec3 w;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}`,
    far = `vec3 away(vec3 dir){return cameraPosition+dir*((-8.42-cameraPosition.x)/dir.x);}`;
  const glass = new THREE.Mesh(
    pane,
    new THREE.ShaderMaterial({
      uniforms: { t: time, city: { value: city } },
      vertexShader: vs,
      fragmentShader: `uniform float t;uniform sampler2D city;varying vec3 w;${noise}${far}
    // xy: slope, z: how clean the glass is there
    vec3 still(vec2 p,float s,float seed){p/=s;vec2 i=floor(p),f=fract(p)-.5;vec3 r=h23(i+seed);float on=step(.45,r.z),life=fract(t*.035*(.4+r.x)+r.y);float a=on*smoothstep(0.,.12,life)*smoothstep(1.,.7,life);
      vec2 d=f-(r.xy-.5)*.55;d.x*=1.+.35*sin(r.z*40.);float R=.10+.20*r.x*r.y+.05*r.x;float q=length(d)/R;float k=smoothstep(1.,.86,q)*a;return vec3(d/R*k*(.35+.65*q*q),k);}
    vec3 run(vec2 p,float s,float seed){float cx=floor(p.x/s);float r=h11(cx*7.3+seed);float r2=h11(cx*3.1+seed+9.);if(r<.42)return vec3(0);float H=.95+r2*.6;float x=p.x/s-cx-.5;
      float tt=t*(.035+.05*r2)+r*17.;float y=p.y/H+tt/H;y+=.12*sin(y*6.28*2.+r*6.)*.5;float cy=floor(y);float fy=fract(y);
      float wob=(r-.5)*.5+.13*sin(p.y*19.+r*30.)+.06*sin(p.y*47.+cx);x-=wob;float yy=(fy-.12)*H/s;float R=.13+.07*h11(cy+cx*5.);
      vec2 d=vec2(x,yy);d.y*=d.y>0.?.62:1.;float q=length(d)/R;float k=smoothstep(1.,.84,q);vec3 o=vec3(d/R*k*(.35+.65*q*q),k);
      float up=step(0.,yy);float tr=up*smoothstep(R*.85,R*.45,abs(x))*smoothstep(1.,.25,fy);
      float by=yy*3.3;float bi=floor(by);vec2 bd=vec2(x*1.+.05*(h11(bi+cx)-.5),(fract(by)-.5)/3.3);float bR=.035+.045*h11(bi*1.7+cx);float bq=length(bd)/bR;float bk=smoothstep(1.,.8,bq)*up*smoothstep(.9,.2,fy)*(1.-k);
      return vec3(o.xy+bd/bR*bk,max(max(o.z,bk),tr*.75));}
    vec3 cityAt(vec3 dir,vec2 off,float lod){vec3 p=away(dir);vec2 uv=vec2((8.-p.z)/11.5,(p.y+1.375)/5.75)+off;uv.y=clamp(uv.y,.02,.98);vec3 c=textureLod(city,uv,lod).rgb;return pow(c,vec3(2.2))*4.6;}
    void main(){vec2 p=vec2(-w.z,w.y);vec3 v=normalize(w-cameraPosition);
      vec3 a=still(p,.017,1.),b=still(p+.31,.034,5.),c=run(p,.062,3.),e=run(p+vec2(.027,.4),.105,8.);
      vec3 s=vec3(a.xy*.6+b.xy+c.xy+e.xy,max(max(a.z,b.z),max(c.z,e.z)));
      float fog=smoothstep(.15,.85,fbm(p*2.1))*.6+.4*smoothstep(1.7,.7,p.y);float lod=mix(.4+1.3*fog,.2,s.z);
      vec3 col=cityAt(v,-s.xy*vec2(.05,.085),lod);
      col*=mix(1.,1.18,s.z)-.34*smoothstep(.62,1.05,length(s.xy));
      col+=vec3(.007,.011,.021)*fog*(1.-s.z);
      // the warm room caught in the lower edge of each drop
      col+=vec3(1.,.66,.40)*.16*s.z*smoothstep(.25,.9,-s.y+.4*s.x);
      // a faint reflection of the lit room
      gl_FragColor=vec4(col+vec3(.012,.010,.009),1.);}`,
    }),
  );
  glass.position.copy(B(-1.57, -1.25, 1.58));
  scene.add(glass);
  // the same window after the rain
  const clear = new THREE.Mesh(
    pane,
    new THREE.ShaderMaterial({
      uniforms: { dawn: { value: null } },
      vertexShader: vs,
      fragmentShader: `uniform sampler2D dawn;varying vec3 w;${noise}${far}void main(){vec3 p=away(normalize(w-cameraPosition));vec2 uv=clamp(vec2(1.-(8.-p.z)/21.,(p.y+2.65)/10.5),.01,.99);vec3 c=pow(texture2D(dawn,uv).rgb,vec3(2.2))*.75;
    vec2 q=vec2(-w.z,w.y)/.045,i=floor(q);vec3 r=h23(i+4.);vec2 f=(fract(q)-.5-(r.xy-.5)*.6)/(.10+.10*r.x);float k=step(.90,r.z)*smoothstep(1.,.8,length(f));c=mix(c,c*(.75-.3*f.y)+.08,k);gl_FragColor=vec4(c,1.);}`,
    }),
  );
  clear.position.copy(glass.position);
  clear.visible = false;
  scene.add(clear);

  // steam over the mug of black coffee
  const steam = new THREE.Mesh(
    new THREE.PlaneGeometry(0.12, 0.26, 1, 1),
    new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      ...ADD,
      uniforms: { t: time, k: { value: 1 } },
      vertexShader: `varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader: `uniform float t,k;varying vec2 u;${noise}void main(){vec2 p=u;float w=(fbm(vec2(p.y*2.2-t*.22,t*.07))-.5)*.75*p.y;float x=(p.x-.5-w)/(.16+.30*p.y);float n=fbm(vec2(x*1.5+3.,p.y*2.6-t*.30)+fbm(vec2(p.x*3.,p.y*3.-t*.2))*1.1);float a=smoothstep(.42,.78,n)*smoothstep(1.,.15,abs(x))*smoothstep(0.,.10,p.y)*smoothstep(1.,.35,p.y);gl_FragColor=vec4(vec3(1.,.84,.68)*a*.24*k,1.);}`,
    }),
  );
  steam.position.copy(B(...MUG, 0.965));
  steam.renderOrder = 6;
  scene.add(steam);

  // The request: light running inside the cable, from its plug in the keyboard to the wall (same points as blender/desk.py)
  const pts = [
    [0.2273, -0.5065, 0.7689],
    [0.2278, -0.4943, 0.7686],
    [0.2294, -0.4683, 0.7650],
    [0.2323, -0.4343, 0.7550],
    [0.2363, -0.3963, 0.7482],
    [0.243, -0.33, 0.7482],
    [0.238, -0.235, 0.7482],
    [0.205, -0.15, 0.7482],
    [0.125, -0.1, 0.7482],
    [0.0, -0.083, 0.7482],
    [-0.15, -0.08, 0.7482],
    [-0.3, -0.078, 0.7482],
    [-0.42, -0.074, 0.75],
    [SK + 0.01, -0.066, 0.775],
    [SK + 0.0185, -0.05, 0.835],
    [SK + 0.018, -0.04, 0.876],
    [SK + 0.018, -0.026, 0.876],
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
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3(path), 400, 0.0036, 12),
    new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      ...ADD,
      uniforms: { p: pu },
      vertexShader: `varying float u;varying float f;void main(){u=uv.x;vec4 m=modelViewMatrix*vec4(position,1.);f=abs(dot(normalize(normalMatrix*normal),normalize(-m.xyz)));gl_Position=projectionMatrix*m;}`,
      fragmentShader: `uniform float p;varying float u,f;void main(){float d=p-u;float a=smoothstep(.055,0.,d)*step(0.,d)+smoothstep(.006,0.,-d)*step(d,0.);gl_FragColor=vec4(vec3(1.,.72,.34)*a*a*(1.6+3.4*f*f),1.);}`,
    }),
  );
  scene.add(pulse);
  // small link light on the wall socket
  const link = new THREE.Mesh(
    new THREE.PlaneGeometry(0.0034, 0.0018),
    new THREE.MeshBasicMaterial({ color: 0xffb84a }),
  );
  link.position.copy(B(SK - 0.0065, -0.0155, 0.8895));
  scene.add(link);

  // contacts inside the free socket light up as the request reaches it
  const pin = new THREE.InstancedMesh(
      new THREE.BoxGeometry(0.00062, 0.0062, 0.0006),
      new THREE.MeshBasicMaterial({ color: 0xffb050 }),
      8,
    ),
    pm4 = new THREE.Matrix4();
  for (let i = 0; i < 8; i++)
    pin.setMatrixAt(i, pm4.makeRotationX(0.55).setPosition(SK - 0.018 - 0.00385 + i * 0.0011, 0.8775, 0.0055));
  pin.frustumCulled = false;
  scene.add(pin);

  const book = notebook(lite);
  scene.add(book.group);
  let isDay = false,
    am = null;
  const night = scene.environment,
    up = new THREE.Vector3(0, 1, 0);
  const setDay = (on) => {
    if (on === isDay) return;
    isDay = on;
    for (const {
      m,
      n,
      night: [a, b, e, s],
    } of lit) {
      m.lightMap = on ? am.lm[n] : a;
      m.lightMapIntensity = on ? scale['day_' + n] * Math.PI : b;
      if (e) m.envMap = on ? am.env : e;
      m.emissiveIntensity = on ? 0 : s;
    }
    for (const { m, k, c } of glow) {
      if (on) m.color.setRGB(0.3, 0.27, 0.23).multiplyScalar(k === 'flame' ? 0 : 1);
      else m.color.copy(c);
    }
    scene.environment = on ? am.env : night;
    glass.visible = pulse.visible = link.visible = pin.visible = !on;
    clear.visible = on;
    parts.glass.uniforms.day.value = on ? 1 : 0;
    book.mats.forEach((m) => (m.uniforms.day.value = on ? 1 : 0));
    steam.material.uniforms.k.value = on ? 0.5 : 1;
  };
  // every surface leaves its shader ready for display; the solid ones can also carry a projected render
  const bookW = new THREE.Vector2(),
    all = new Set(),
    plates = [];
  book.group.traverse((o) => o.isMesh && o.material.uniforms?.m && !all.has(o.material) && all.add(o.material) && finish(o.material, true, { weight: { value: bookW } }));
  scene.traverse((o) => {
    const m = o.material;
    if (!o.isMesh || all.has(m) || m.blending === THREE.AdditiveBlending) return;
    all.add(m);
    const flame_ = glow.some((g) => g.m === m && g.k === 'flame');
    const solid = !m.isShaderMaterial && o !== link && o !== pin && !flame_;
    finish(m, solid, {
      raw: m.uniforms && m.uniforms === parts.screen,
      weight: /^(stand|acr|pale|pothos|stem)$/.test(m.name) ? { value: show.bare } : undefined,
    });
  });
  const key0 = parts.enter.position.clone(),
    flame = glow.find((g) => g.k === 'flame'),
    W = 0.13; // how long one picture takes to slide over another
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
    // add a render for a resting view; skip: names of things that render leaves out, so they melt away as it fades in
    rest(r, def, img) {
      const x = plate(r, scene, def, img, [glass, clear, steam, pulse, book.group, parts.cursor]);
      plates.push(x);
      plates.sort((a, b) => a.at[0] - b.at[0]);
      return () => {
        plates.splice(plates.indexOf(x), 1);
        x.free();
      };
    },
    update(p, t, cam, press, day = false, ex = 1) {
      setDay(day && !!am);
      exposure.value = 1.25 * ex;
      const seen = show(plates, p, cam);
      parts.glass.uniforms.k.value = 1 - seen;
      // the closed notebook is in the first render; once it opens, it is drawn live
      bookW.copy(show.w).multiplyScalar(p < -0.4 || day ? 1 : 0);
      book.update(p);
      time.value = t;
      steam.quaternion.setFromAxisAngle(
        up,
        Math.atan2(cam.position.x - steam.position.x, cam.position.z - steam.position.z),
      );
      parts.enter.position.set(key0.x, key0.y - 0.0034 * press, key0.z);
      pu.value = p < 8.2 ? -1 : ((p - 8.22) / 1.55) * 1.1;
      link.material.color
        .setRGB(1, 0.6, 0.2)
        .multiplyScalar(p > 9.5 ? 1.5 + 1.5 * Math.sin(t * 21) * Math.sin(t * 13) : 0.7);
      pin.material.color.setRGB(1, 0.52, 0.16).multiplyScalar(0.12 + 1.5 * THREE.MathUtils.smoothstep(p, 9.5, 9.95));
      const u = parts.screen;
      let a = day ? 2 : press > 0.8 ? 1 : 0,
        b = a,
        k = 0;
      if (!day)
        SHOW.forEach(([at, n], i) => {
          if (p < at - W || (i < SHOW.length - 1 && p >= SHOW[i + 1][0] - W)) return;
          if (p >= at + W) a = b = n || a;
          else ((b = n), (a = i ? SHOW[i - 1][1] : 0), (k = THREE.MathUtils.smoothstep(p, at - W, at + W)));
        });
      u.a.value = screens[a];
      u.b.value = screens[b];
      u.k.value = k;
      // screenshots keep their true colours, without the film curve
      u.own.value.set(a > 2 ? 1 : 0, b > 2 ? 1 : 0);
      parts.cursor.visible = a === 0 && b === 0 && t % 1.1 < 0.62;
      if (flame && !isDay)
        flame.m.color.copy(flame.c).multiplyScalar(0.86 + 0.1 * Math.sin(t * 9.1) + 0.07 * Math.sin(t * 14.7 + 1));
    },
  };
}
