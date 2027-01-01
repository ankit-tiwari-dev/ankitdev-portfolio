import * as THREE from 'three';
import { ramp } from './path.js';
import { tex } from './common.js';
import { bayGroup, END_Z } from './room.js';
// Everything in the server room that moves. Each bay is a group: x across, y up, z towards the aisle.
const FONT = '"Mona Sans Variable",sans-serif',
  MONO = 'Consolas,"Cascadia Mono",monospace',
  ss = THREE.MathUtils.smoothstep,
  mix = THREE.MathUtils.lerp,
  clamp = THREE.MathUtils.clamp;
const pic = (w, h, fn) => {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  fn(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
};
// plain painted material under a warm lamp from above
const solid = (color, map) =>
  new THREE.ShaderMaterial({
    side: THREE.DoubleSide,
    uniforms: { c: { value: new THREE.Color(color) }, m: { value: map || null }, g: { value: 0 } },
    defines: map ? { MAP: 1 } : {},
    vertexShader:
      'varying vec3 n,p;varying vec2 u;void main(){u=uv;n=mat3(modelMatrix)*normal;vec4 w=modelMatrix*vec4(position,1.);p=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
    fragmentShader:
      'uniform vec3 c;uniform sampler2D m;uniform float g;varying vec3 n,p;varying vec2 u;void main(){vec3 N=normalize(n),V=normalize(cameraPosition-p);if(dot(N,V)<0.)N=-N;vec3 a=c;\n#ifdef MAP\na*=texture2D(m,u).rgb;\n#endif\nvec3 L=normalize(V*.5+vec3(.1,1.,.1));float d=max(dot(N,L),0.);vec3 o=a*(vec3(.10,.12,.17)+vec3(1.,.86,.68)*d*.85)+vec3(1.,.9,.75)*pow(max(dot(N,normalize(L+V)),0.),40.)*.12;gl_FragColor=vec4(o+a*g,1.);}',
  });
const glowing = (c, k = 1) => new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k), fog: false }),
  screen = (map, k = 1.5) => new THREE.MeshBasicMaterial({ map, color: new THREE.Color(k, k, k), fog: false });
const add = (p, geo, mat, x = 0, y = 0, z = 0) => {
  const o = new THREE.Mesh(geo, mat);
  o.position.set(x, y, z);
  p.add(o);
  return o;
};
const box = (w, h, d) => new THREE.BoxGeometry(w, h, d),
  plane = (w, h) => new THREE.PlaneGeometry(w, h);
const halo = (p, r, x, y, z) => {
  const o = add(
    p,
    plane(r * 2, r * 2),
    new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: { c: { value: new THREE.Color() } },
      vertexShader:
        'varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:
        'uniform vec3 c;varying vec2 u;void main(){float r=length(u);gl_FragColor=vec4(c*pow(max(1.-r,0.),2.4),1.);}',
    }),
    x,
    y,
    z,
  );
  return o;
};
// dims a board except for one lit part
const focus = (w, h, frag) =>
  new THREE.Mesh(
    plane(w, h),
    new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      premultipliedAlpha: true,
      uniforms: { at: { value: 0 }, k: { value: 0 }, sz: { value: new THREE.Vector2(w, h) } },
      vertexShader:
        'varying vec2 u;uniform vec2 sz;void main(){u=uv*sz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `varying vec2 u;uniform float at,k;uniform vec2 sz;float rb(vec2 p,vec2 b,float r){vec2 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}void main(){${frag}float out_=smoothstep(-.002,.010,d);float line=smoothstep(.0035,.0008,abs(d))*.75+.10*smoothstep(.03,0.,abs(d));gl_FragColor=vec4(vec3(1.,.66,.26)*line*k,out_*dim*k);}`,
    }),
  );
const build = {
  test(g) {
    const H = 0.211,
      row = (i) => 1.915 - H * (i + 0.5),
      f = focus(
        0.8,
        1.7,
        'float y=sz.y-u.y-.0-(at+.5)*.211-.0061;float d=rb(vec2(u.x-.40,y),vec2(.386,.097),.008);float dim=.58;',
      );
    f.position.set(0, 1.066, 0.062);
    f.renderOrder = 5;
    g.add(f);
    const bl = new THREE.Shape();
    for (let i = 0; i < 7; i++) {
      const a = (i * Math.PI * 2) / 7;
      bl.moveTo(0, 0);
      bl.lineTo(Math.cos(a) * 0.033, Math.sin(a) * 0.033);
      bl.absarc(0, 0, 0.033, a, a + 0.52);
      bl.lineTo(0, 0);
    }
    const fans = [0, 1, 2, 3].map((q) => {
      const o = add(g, new THREE.ShapeGeometry(bl, 4), solid('#7f8ca3'), 0.085 - 0.1275 + q * 0.085, row(1), 0.0125);
      add(o, new THREE.CircleGeometry(0.01, 20), solid('#c9a25a'), 0, 0, 0.002);
      return o;
    });
    const nd = add(
        g,
        new THREE.BufferGeometry()
          .setAttribute(
            'position',
            new THREE.Float32BufferAttribute([-0.0022, -0.008, 0, 0.0022, -0.008, 0, 0, 0.047, 0], 3),
          )
          .setAttribute('normal', new THREE.Float32BufferAttribute([0, 0, 1, 0, 0, 1, 0, 0, 1], 3)),
        solid('#b3261c'),
        0.055,
        row(2),
        0.0185,
      ),
      al = add(g, new THREE.CircleGeometry(0.0215, 32), glowing('#ffb040'), 0.195, row(2), 0.0125),
      ah = halo(g, 0.09, 0.195, row(2), 0.02);
    const grid = add(
      g,
      plane(0.296, 0.15),
      new THREE.ShaderMaterial({
        uniforms: { t: { value: 0 } },
        vertexShader:
          'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
        fragmentShader:
          'varying vec2 u;uniform float t;void main(){vec2 n=vec2(18.,9.),p=u*n,i=floor(p),f=fract(p)-.5;float id=i.x+(n.y-1.-i.y)*n.x;float done=mod(t*26.,n.x*n.y+70.);float on=step(id,done),hot=exp(-max(done-id,0.)*.10)*on;float m=smoothstep(.36,.30,max(abs(f.x),abs(f.y)));vec3 c=mix(vec3(.06,.09,.15),vec3(.10,.72,.36),on)+vec3(.5,1.,.6)*hot*1.4;gl_FragColor=vec4(c*m,1.);}',
      }),
      0.085,
      row(6),
      0.019,
    );
    const beam = add(
      g,
      plane(0.03, 1.66),
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        uniforms: { y: { value: 0 }, k: { value: 1 }, t: { value: 0 } },
        vertexShader:
          'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
        fragmentShader:
          'varying vec2 u;uniform float y,k,t;void main(){float x=abs(u.x-.5)*2.,Y=(1.-u.y)*1.66,d=Y-y;float line=smoothstep(.16,.08,x)*step(d,0.)*(.35+.25*sin(Y*60.-t*6.));float b=exp(-dot(vec2(x*.015,d),vec2(x*.015,d))*9000.)*3.;gl_FragColor=vec4(vec3(1.,.66,.26)*(line+b)*k,1.);}',
      }),
      0.322,
      1.066,
      0.066,
    );
    beam.renderOrder = 6;
    return (u, t) => {
      const act = clamp((u - 20.8) / 0.9, 0, 7),
        i = Math.floor(act),
        a = i + ss(act - i, 0.35, 0.65),
        k = ramp(20.1, 20.6, u) * (1 - ramp(27.55, 27.9, u));
      f.material.uniforms.at.value = a;
      f.material.uniforms.k.value = k;
      fans.forEach((o, q) => {
        o.rotation.z = -t * (5 + q * 1.3);
      });
      const T = t % 7,
        v =
          T < 1.6
            ? mix(0.5, 0.8, ss(T, 0.2, 1.3))
            : T < 3.2
              ? mix(0.8, 0.9, ss(T, 2.1, 2.9))
              : mix(0.9, 1, ss(T, 3.7, 4.5)) * (1 - 0.5 * ss(T, 6.2, 7)),
        fl = [1.4, 3, 4.6].reduce((s, x) => s + (T > x ? Math.exp(-(T - x) * 2.6) : 0), 0);
      nd.rotation.z = -Math.PI * (0.75 + 1.5 * v) - Math.PI / 2;
      al.material.color.setRGB(1, 0.56, 0.16).multiplyScalar(0.14 + 3.4 * fl);
      ah.material.uniforms.c.value.setRGB(1, 0.5, 0.12).multiplyScalar(fl * 0.9);
      grid.material.uniforms.t.value = t;
      beam.material.uniforms.y.value = (k > 0.01 ? a : (t * 0.9) % 8) * 0.211 + 0.1116;
      beam.material.uniforms.t.value = t;
      beam.material.uniforms.k.value = 0.9;
    };
  },
  proc(g, d) {
    const W = 1260,
      H = 540,
      say = (cmd, ok, why) =>
        pic(W, H, (x) => {
          x.fillStyle = '#0a1322';
          x.fillRect(0, 0, W, H);
          x.fillStyle = ok ? '#1f8a55' : '#c8372b';
          x.fillRect(0, 0, 26, H);
          x.fillStyle = '#8fa3c8';
          x.font = `600 50px ${FONT}`;
          x.fillText('The agent wants to run', 84, 116);
          x.fillStyle = '#fff';
          x.font = `600 104px ${MONO}`;
          x.fillText(cmd, 80, 260);
          x.fillStyle = ok ? '#62e39a' : '#ff8a78';
          x.font = `760 88px ${FONT}`;
          x.fillText(ok ? 'Allowed' : 'Blocked', 82, 404);
          x.fillStyle = '#d5dcea';
          x.font = `560 52px ${FONT}`;
          x.fillText(why, 84, 482);
        }),
      A = say('git status', 1, 'It goes straight through'),
      N = say('rm -rf ../shared', 0, 'Recursive delete');
    const scr = add(g, plane(0.63, 0.27), screen(A, 1.35), 0, 1.33, -0.4985);
    const term = (c) =>
        pic(480, 320, (x) => {
          x.fillStyle = '#0b1424';
          x.fillRect(0, 0, 480, 320);
          x.font = `600 38px ${MONO}`;
          x.fillStyle = '#7fb2ff';
          x.fillText('agent', 28, 66);
          x.fillStyle = '#fff';
          x.fillText('$ ' + c, 28, 140);
          x.fillStyle = '#ffc86b';
          x.fillRect(28, 178, 20, 38);
        }),
      Ta = term('git status'),
      Tb = term('rm -rf ../shared');
    const turn = (x, y, z, r) => {
        const o = new THREE.Group();
        o.position.set(x, y, z);
        o.rotation.y = r;
        g.add(o);
        return o;
      },
      mon = add(turn(-0.355, 0.725, -0.34, (14 * Math.PI) / 180), plane(0.23, 0.15), screen(Ta, 1.3), 0, 0.165, 0.0118),
      lap = turn(0.35, 0.725, -0.34, (-14 * Math.PI) / 180),
      lid = add(
        lap,
        plane(0.218, 0.142),
        screen(
          pic(480, 320, (x) => {
            x.fillStyle = '#16305a';
            x.fillRect(0, 0, 480, 320);
            x.fillStyle = '#e9eef8';
            for (let i = 0; i < 6; i++) {
              const X = 44 + (i % 3) * 138,
                Y = 44 + ((i / 3) | 0) * 128;
              x.fillStyle = '#ffc668';
              x.beginPath();
              x.roundRect(X, Y, 50, 20, 6);
              x.roundRect(X, Y + 12, 100, 70, 8);
              x.fill();
            }
          }),
          1.15,
        ),
        0,
        0.0925,
        -0.0605,
      );
    lid.rotation.x = -0.2;
    // barrier arm, steel blocker, beacon
    const stripe = pic(512, 32, (x) => {
        x.fillStyle = '#f2ede0';
        x.fillRect(0, 0, 512, 32);
        x.fillStyle = '#c52d20';
        for (let i = 0; i < 8; i += 2) x.fillRect(i * 64, 0, 64, 32);
      }),
      ag = box(0.3, 0.02, 0.012);
    ag.translate(0.15, 0, 0);
    ag.rotateY(-Math.PI / 2);
    const arm = add(g, ag, solid('#fff', stripe), -0.03, 0.812, -0.392),
      hub = add(g, new THREE.CylinderGeometry(0.017, 0.017, 0.03, 24), solid('#c9ccd4'), -0.03, 0.812, -0.392);
    hub.rotation.z = Math.PI / 2;
    const sh = new THREE.Shape(
        [
          [-0.09, 0],
          [0.09, 0],
          [0.09, 0.08],
          [-0.09, 0.08],
        ].map((p) => new THREE.Vector2(...p)),
      ),
      ho = new THREE.Path();
    ho.absarc(0, 0.016, 0.0135, 0, 7);
    sh.holes.push(ho);
    const pg = new THREE.ExtrudeGeometry(sh, { depth: 0.008, bevelEnabled: false });
    pg.rotateY(-Math.PI / 2);
    const plate = add(g, pg, solid('#b3261c'), -0.078, 0.735, -0.245);
    add(plate, box(0.002, 0.018, 0.12), solid('#f2ede0'), -0.0092, 0.052, 0);
    const be = add(
        g,
        new THREE.SphereGeometry(0.02, 24, 12, 0, 7, 0, 1.57),
        glowing('#40ff90', 2),
        0.075,
        1.044,
        -0.435,
      ),
      hl = halo(g, 0.24, 0.075, 1.054, -0.405);
    const P = d.cable.map(([x, y, z]) => g.worldToLocal(new THREE.Vector3(x, z, -y))),
      curve = new THREE.CatmullRomCurve3(P),
      pulse = add(
        g,
        new THREE.TubeGeometry(curve, 160, 0.0112, 10),
        new THREE.ShaderMaterial({
          transparent: true,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
          uniforms: { p: { value: 0 }, c: { value: new THREE.Color() } },
          vertexShader:
            'varying float u,f;void main(){u=uv.x;vec4 m=modelViewMatrix*vec4(position,1.);f=abs(dot(normalize(normalMatrix*normal),normalize(-m.xyz)));gl_Position=projectionMatrix*m;}',
          fragmentShader:
            'uniform float p;uniform vec3 c;varying float u,f;void main(){float d=p-u;float a=smoothstep(.20,0.,d)*step(0.,d)+smoothstep(.02,0.,-d)*step(d,0.);gl_FragColor=vec4(c*a*a*(1.+2.4*f*f),1.);}',
        }),
      );
    let was = -1;
    return (u, t) => {
      const on = u > 29.28 ? 1 : 0,
        T = t % 3,
        stop = 0.385;
      let p,
        k = 1,
        shut = 0;
      if (!on) p = mix(-0.05, 1.25, ss(T, 0.15, 2.2));
      else {
        p = mix(-0.05, stop, ss(T, 0, 0.9));
        shut = ss(T, 0.28, 0.72) * (1 - ss(T, 2.75, 3));
        k = 1 - ss(T, 1.5, 2.3);
      }
      if (on !== was) {
        was = on;
        scr.material.map = on ? N : A;
        mon.material.map = on ? Tb : Ta;
      }
      const q = on ? shut : 0;
      arm.rotation.x = -(1 - q) * 1.47;
      plate.position.y = 0.735 - 0.082 * (1 - q);
      plate.visible = q > 0.02;
      pulse.material.uniforms.p.value = p;
      pulse.material.uniforms.c.value
        .setRGB(...(on && shut > 0.5 ? [1, 0.14, 0.08] : [1, 0.78, 0.4]))
        .multiplyScalar(k * 1.6);
      const r = on && shut > 0.5,
        b = r ? 0.7 + 0.5 * Math.sin(t * 9) : 0.8;
      be.material.color.setRGB(...(r ? [1, 0.1, 0.06] : [0.16, 0.95, 0.45])).multiplyScalar(b * 3);
      hl.material.uniforms.c.value
        .setRGB(...(r ? [1, 0.08, 0.04] : [0.06, 0.5, 0.2]))
        .multiplyScalar(b * (r ? 1 : 0.35));
    };
  },
  med(g) {
    const lab = pic(512, 264, (x) => {
        x.fillStyle = '#eef3f8';
        x.fillRect(0, 0, 512, 264);
        x.fillStyle = '#2b62a8';
        x.fillRect(0, 0, 92, 264);
        x.fillStyle = '#eef3f8';
        x.fillRect(34, 88, 24, 88);
        x.fillRect(2, 120, 88, 24);
        x.fillStyle = '#2b62a8';
        x.font = `740 62px ${FONT}`;
        x.fillText('Paracetamol', 112, 110, 385);
        x.fillStyle = '#4c5563';
        x.font = `500 36px ${FONT}`;
        x.fillText('10 tablets', 112, 174);
      }),
      pk = add(
        g,
        box(0.088, 0.046, 0.034),
        [0, 1, 2, 3, 4, 5].map((i) =>
          solid(i === 4 ? '#fff' : i === 2 ? '#dfe7f0' : i === 1 ? '#2b62a8' : '#eef3f8', i === 4 ? lab : undefined),
        ),
        0,
        0.799,
        -0.165,
      );
    const X = [-0.262, -0.088, 0.088, 0.262],
      lamps = X.map((x) =>
        add(g, new THREE.SphereGeometry(0.0115, 18, 10, 0, 7, 0, 1.57), glowing('#333'), x, 0.9665, -0.12),
      ),
      hs = X.map((x) => halo(g, 0.06, x, 0.972, -0.1)),
      ray = add(
        g,
        plane(0.09, 0.09),
        new THREE.ShaderMaterial({
          transparent: true,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
          uniforms: { k: { value: 0 } },
          vertexShader:
            'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
          fragmentShader:
            'uniform float k;varying vec2 u;void main(){float y=fract(k*1.3);gl_FragColor=vec4(vec3(1.,.25,.15)*exp(-pow((u.y-y)*26.,2.))*1.6*step(.001,k),1.);}',
        }),
        -0.262,
        0.806,
        -0.146,
      );
    return (u, t) => {
      const T = (t + 1) % 10.5,
        S = [-0.44, ...X, 0.44];
      let x = S[0],
        n = 0;
      for (let i = 0; i < 5; i++) {
        const a = 0.3 + i * 1.85;
        if (T > a) {
          x = mix(S[i], S[i + 1], ss(T, a, a + 0.85));
        }
        if (i < 4 && T > a + 1.35) n = i + 1;
      }
      pk.position.x = x;
      pk.visible = Math.abs(x) < 0.425;
      const at = T - 0.3 - 0.85;
      ray.material.uniforms.k.value = at > 0 && at < 0.6 ? at + 0.01 : 0;
      lamps.forEach((o, i) => {
        const on = n > i && T < 10.2,
          wait = T > 0.3 + i * 1.85 + 0.8 && !on && T < 10.2;
        o.material.color
          .setRGB(...(on ? [0.16, 1, 0.45] : wait ? [1, 0.62, 0.16] : [0.1, 0.12, 0.15]))
          .multiplyScalar(on || wait ? 2.8 : 1);
        hs[i].material.uniforms.c.value
          .setRGB(...(on ? [0.05, 0.6, 0.22] : [0.6, 0.32, 0.06]))
          .multiplyScalar(on || wait ? 0.7 : 0);
      });
    };
  },
  stride(g, d) {
    const P = d.trail.map(([x, y, z]) => g.worldToLocal(new THREE.Vector3(x, z, -y))),
      n = P.length,
      at = (k) => {
        const f = clamp(k, 0, 0.9999) * (n - 1),
          i = Math.floor(f);
        return P[i].clone().lerp(P[i + 1], f - i);
      };
    const lampM = new THREE.InstancedMesh(new THREE.SphereGeometry(0.0042, 10, 8), glowing('#fff'), 15),
      m = new THREE.Matrix4(),
      idx = [];
    for (let i = 0; i < 15; i++) {
      const j = Math.floor(((i + 0.5) / 15) * (n - 8));
      idx.push(j / (n - 1));
      lampM.setMatrixAt(i, m.makeTranslation(P[j].x + 0.01, P[j].y + 0.016, P[j].z + 0.004));
    }
    lampM.frustumCulled = false;
    g.add(lampM);
    const col = new THREE.Color();
    for (let i = 0; i < 15; i++) lampM.setColorAt(i, col.setScalar(0.1));
    const c = new THREE.Group();
    g.add(c);
    const s = 0.92,
      red = solid('#d8341f'),
      navy = solid('#1d2f57'),
      skin = solid('#c48a5c'),
      pack = solid('#f0a92a'),
      dark = solid('#20242e');
    red.uniforms.g.value = 0.25;
    pack.uniforms.g.value = 0.25;
    const fig = new THREE.Group();
    c.add(fig);
    fig.scale.setScalar(s);
    const limb = (mat, w, l, x, y, z) => {
        const o = new THREE.Group();
        o.position.set(x, y, z);
        fig.add(o);
        const b = new THREE.Mesh(new THREE.CapsuleGeometry(w, l, 4, 8), mat);
        b.position.y = -l / 2;
        o.add(b);
        return o;
      },
      legs = [limb(navy, 0.0042, 0.02, -0.0048, 0.027, 0), limb(navy, 0.0042, 0.02, 0.0048, 0.027, 0)],
      arms = [limb(red, 0.0033, 0.016, -0.0115, 0.049, 0.002), limb(red, 0.0033, 0.016, 0.0115, 0.049, 0.002)];
    add(fig, new THREE.SphereGeometry(0.0078, 16, 8, 0, 7, 0, 1.5), pack, 0, 0.064, 0.0005);
    add(fig, new THREE.SphereGeometry(0.0072, 16, 12), skin, 0, 0.0625, 0.001);
    add(fig, box(0.016, 0.022, 0.011), pack, 0, 0.042, -0.012);
    add(fig, new THREE.CapsuleGeometry(0.0088, 0.015, 6, 12), red, 0, 0.04, 0);
    arms.forEach((a) => {
      const p = new THREE.Mesh(new THREE.CylinderGeometry(0.0009, 0.0009, 0.046, 5), dark);
      p.position.set(0, -0.03, 0.006);
      a.add(p);
    });
    const top = P.at(-1),
      fg = plane(0.052, 0.03);
    fg.translate(0.026, 0, 0);
    const flag = add(g, fg, solid('#d8341f'), top.x - 0.004, top.y + 0.058, top.z);
    flag.material.uniforms.g.value = 0.3;
    return (u, t) => {
      const k = clamp(0.1 + 0.62 * ramp(33.3, 35.0, u) + 0.05 * Math.sin(t * 0.18), 0.02, 0.93),
        a = at(k),
        b = at(k + 0.02);
      c.position.copy(a);
      c.rotation.y = Math.atan2(b.x - a.x, b.z - a.z);
      const w = t * 4.2;
      legs[0].rotation.x = Math.sin(w) * 0.55;
      legs[1].rotation.x = -Math.sin(w) * 0.55;
      arms[0].rotation.x = -0.55 - Math.sin(w) * 0.4;
      arms[1].rotation.x = -0.55 + Math.sin(w) * 0.4;
      fig.position.y = Math.abs(Math.cos(w)) * 0.0016;
      fig.rotation.x = 0.12;
      flag.rotation.y = 0.25 * Math.sin(t * 2.1) + 0.1;
      for (let i = 0; i < 15; i++)
        lampM.setColorAt(i, idx[i] < k ? col.setRGB(3, 1.9, 0.7) : col.setRGB(0.5, 0.42, 0.32));
      lampM.instanceColor.needsUpdate = true;
    };
  },
  inc(g) {
    const C = [
        [1, 0.1, 0.06],
        [1, 0.62, 0.06],
        [0.1, 0.95, 0.36],
      ],
      lens = C.map((c, i) =>
        add(
          g,
          new THREE.CircleGeometry(0.1, 56),
          new THREE.ShaderMaterial({
            uniforms: { c: { value: new THREE.Color(...c) }, k: { value: 0 } },
            vertexShader:
              'varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
            fragmentShader:
              'uniform vec3 c;uniform float k;varying vec2 u;void main(){float r=length(u);vec2 q=u*9.;vec2 f=fract(q+vec2(.5*mod(floor(q.y),2.),0.))-.5;float cell=.72+.28*smoothstep(.5,.15,length(f));float z=sqrt(max(1.-r*r,0.));vec3 o=c*(.045+.10*z)*cell+c*k*(1.1+1.5*z*z)*cell+vec3(1.,.9,.8)*pow(max(dot(normalize(vec3(u,z)),normalize(vec3(-.45,.6,.75))),0.),40.)*.35;gl_FragColor=vec4(o,1.);}',
          }),
          -0.32 + i * 0.32,
          1.47,
          0.066,
        ),
      ),
      hs = C.map((c, i) => halo(g, 0.34, -0.32 + i * 0.32, 1.47, 0.085));
    const names = ['Open', 'Investigating', 'Resolved'],
      css = ['#ff5a48', '#ffc23d', '#4fe08a'],
      T = names.map((n, s) =>
        pic(1000, 680, (x) => {
          x.fillStyle = '#0a1322';
          x.fillRect(0, 0, 1000, 680);
          x.fillStyle = '#8fa3c8';
          x.font = `600 46px ${FONT}`;
          x.fillText('Incident', 60, 100);
          x.fillStyle = css[s];
          x.font = `780 112px ${FONT}`;
          x.fillText(n, 56, 232, 880);
          names.forEach((m, i) => {
            const X = 120 + i * 370;
            if (i < 2) {
              x.fillStyle = i < s ? '#d5dcea' : '#26375a';
              x.fillRect(X + 40, 372, 290, 10);
            }
            x.fillStyle = i <= s ? css[i] : '#26375a';
            x.beginPath();
            x.arc(X, 377, 38, 0, 7);
            x.fill();
          });
          x.fillStyle = '#26375a';
          for (let i = 0; i < 2; i++) {
            x.beginPath();
            x.roundRect(60, 490 + i * 66, 880 - i * 260, 30, 15);
            x.fill();
          }
        }),
      ),
      scr = add(g, plane(0.5, 0.34), screen(T[0], 1.4), -0.2, 1.0, 0.0685);
    let was = -1;
    return (u, t) => {
      const s = Math.floor(t / 2.6) % 3,
        f = (t / 2.6) % 1;
      lens.forEach((o, i) => {
        const k =
          i === s ? (s === 0 ? 0.55 + 0.55 * Math.pow(0.5 + 0.5 * Math.sin(t * 8), 0.6) : 1) * ss(f, 0, 0.08) : 0;
        o.material.uniforms.k.value = k;
        hs[i].material.uniforms.c.value.setRGB(...C[i]).multiplyScalar(k * 0.42);
      });
      if (s !== was) {
        was = s;
        scr.material.map = T[s];
      }
    };
  },
  tool(g) {
    const f = focus(
      2.3,
      1.18,
      'float i=mod(at,4.),j=floor(at/4.);vec2 c=vec2(.28+i*.58,sz.y-.34-j*.56);float d=rb(u-c,vec2(.262,.262),.02);float dim=.25;',
    );
    f.position.set(0, 1.26, 0.125);
    f.renderOrder = 5;
    g.add(f);
    f.updateMatrixWorld(true);
    let hover = -1,
      until = 0;
    const ray = new THREE.Raycaster(),
      v = new THREE.Vector2();
    let cam;
    addEventListener(
      'pointermove',
      (e) => {
        if (!cam || !f.userData.on) return;
        v.set((e.clientX / innerWidth) * 2 - 1, 1 - (e.clientY / innerHeight) * 2);
        ray.setFromCamera(v, cam);
        const h = ray.intersectObject(f)[0];
        hover = h ? Math.min(3, Math.floor((h.uv.x * 2.3 - 0.0) / 0.575)) + (h.uv.y > 0.5 ? 0 : 4) : -1;
        until = performance.now() + 2600;
      },
      { passive: true },
    );
    return (u, t, c) => {
      cam = c;
      const k = ramp(36.9, 37.3, u) * (1 - ramp(38, 38.3, u));
      f.userData.on = k > 0.5;
      f.visible = k > 0.01;
      f.material.uniforms.k.value = k;
      f.material.uniforms.at.value = hover >= 0 && performance.now() < until ? hover : Math.floor(t / 1.5) % 8;
    };
  },
  door(g) {
    const view = { value: null };
    tex('./a/dawn.webp', { flip: true }).then((t) => (view.value = t)); // the same sunrise as behind the desk
    const sky = add(
        g,
        plane(15, 7.5),
        new THREE.ShaderMaterial({
          uniforms: { view },
          vertexShader:
            'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
          fragmentShader:
            'uniform sampler2D view;varying vec2 u;void main(){vec2 q=vec2(.30+.5*u.x,.06+.62*u.y);gl_FragColor=vec4(pow(texture2D(view,q).rgb,vec3(2.2))*vec3(1.45,1.22,1.08),1.);}',
        }),
        0,
        2.2,
        -5.2,
      ),
      fl = add(g, plane(3, 3.4), glowing('#4a3324', 0.7), 0, 0.002, -1.8);
    fl.rotation.x = -Math.PI / 2;
    const frame = solid('#39445a'),
      leaf = (s) => {
        const o = new THREE.Group();
        o.position.set(s * 0.71, 0, 0);
        g.add(o);
        const X = -s * 0.353,
          pc = (w, h, x, y) => add(o, box(w, h, 0.05), frame, x, y, 0);
        pc(0.09, 2.2, X - 0.307, 1.1);
        pc(0.09, 2.2, X + 0.307, 1.1);
        pc(0.56, 0.12, X, 2.14);
        pc(0.56, 0.2, X, 0.1);
        pc(0.56, 0.06, X, 1.05);
        const gl = add(
          o,
          plane(0.54, 2.0),
          new THREE.ShaderMaterial({
            side: THREE.DoubleSide,
            transparent: true,
            uniforms: { k: { value: 1 } },
            vertexShader:
              'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
            fragmentShader:
              'varying vec2 u;uniform float k;void main(){gl_FragColor=vec4(vec3(1.,.54,.20)*mix(.55,1.25,u.y)*.8,.9*k);}',
          }),
          X,
          1.1,
          0,
        );
        add(o, box(0.02, 0.42, 0.03), solid('#c9ccd4'), -s * 0.645, 1.1, 0.05);
        o.userData.gl = gl;
        return o;
      },
      L = leaf(-1),
      R = leaf(1);
    return (u) => {
      const k = ramp(38.55, 39.35, u);
      L.rotation.y = k * 1.75;
      R.rotation.y = -k * 1.75;
      for (const o of [L, R]) o.userData.gl.material.uniforms.k.value = 1 - k * 0.55;
      sky.visible = fl.visible = u > 38.3;
    };
  },
};
const WHEN = {
  test: [17.5, 29],
  proc: [26.5, 32],
  med: [29, 34],
  stride: [31.5, 36.2],
  inc: [33.5, 37.8],
  tool: [35, 39.5],
  door: [17.5, 41],
};
export function props({ scene, data }) {
  const group = new THREE.Group();
  scene.add(group);
  const L = {};
  for (const k in build) {
    const g = k === 'door' ? new THREE.Group() : bayGroup(k);
    if (k === 'door') {
      g.position.set(0, 0, END_Z - 0.03);
    }
    group.add(g);
    g.updateMatrixWorld(true);
    L[k] = { g, fn: build[k](g, data) };
  }
  return {
    group,
    update(u, t, cam) {
      for (const k in L) {
        const on = u > WHEN[k][0] && u < WHEN[k][1];
        L[k].g.visible = on;
        if (on) L[k].fn(u, t, cam);
      }
    },
  };
}
