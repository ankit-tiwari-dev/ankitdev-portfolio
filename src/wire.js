import * as THREE from 'three';
import { noise } from './common.js';
import { rings } from './rings.js';
import { CUT, WIRE_END } from './path.js';
// Inside a network cable: four twisted pairs in a yellow jacket. Unit = one jacket radius.
const LEN = 46;
const C = (s) =>
  new THREE.Vector3(
    Math.sin(s * 0.13) * 1.7 * Math.min(1, s / 8) * Math.min(1, (LEN - s) / 12),
    Math.sin(s * 0.097 + 0.4) * 1.1 * Math.min(1, s / 8) * Math.min(1, (LEN - s) / 12),
    -s,
  );
export function wire() {
  const scene = new THREE.Scene(),
    u = { t: { value: 0 }, head: { value: 0 }, glow: { value: 1 }, cam: { value: 0 } };
  const vs = `attribute float s;attribute vec3 tint;varying vec3 n,v,c;varying float S;varying vec2 U;varying vec3 vN,vV,vW;attribute vec3 mid;void main(){vN=normal;vV=cameraPosition-position;vW=position-mid;vec4 m=modelViewMatrix*vec4(position,1.);n=normalMatrix*normal;v=-m.xyz;S=s;c=tint;U=uv;gl_Position=projectionMatrix*m;}`;
  const fs = (
    jacket,
  ) => `varying vec3 n,v,c;varying float S;varying vec2 U;varying vec3 vN,vV,vW;uniform float t,head,glow,cam;${noise}
   float pulse(float o,float w){float d=S-o;return exp(-d*d/w);}
   void main(){vec3 N=normalize(n),V=normalize(v);if(!gl_FrontFacing)N=-N;float nv=max(dot(N,V),0.),dist=S-cam;
    // light comes from the pulses: each one lights what faces it and falls off along the cable
    float P=0.,Q=0.,H=0.;for(int i=0;i<5;i++){float o=i<4?mod(t*7.+float(i)*13.5,${(LEN + 8).toFixed(1)})-2.:head;float g=i<4?1.:1.7;float d=o-S;P+=g*pulse(o,i<4?.10:.35);
      vec3 L=normalize(vec3(-vW.xy*.9,-d));float f=g/(1.+d*d*.55);Q+=f*(.25+.75*max(dot(normalize(vN),L),0.));vec3 h=normalize(L+normalize(vV));H+=f*pow(max(dot(normalize(vN),h),0.),38.);}
    float e=${LEN.toFixed(1)}-S;float ex=1./(1.+e*e*.035)*(.35+.65*max(-normalize(vN).z*.6+.4,0.));
    vec3 warm=vec3(1.,.56,.20),cool=vec3(.42,.66,1.);
    ${
      jacket
        ? `float rib=.5+.5*sin(S*26.);float g=vn(vec2(S*3.,U.y*40.));vec3 base=vec3(.50,.21,.022)*(.8+.3*g)*(.55+.45*rib);
    vec3 col=base*(vec3(.020,.026,.045)+warm*Q*.55+cool*ex*.55)+warm*H*.10*rib+cool*ex*.04*rib;`
        : `vec3 base=c*c*.0+c*.62;vec3 col=base*(vec3(.022,.030,.055)+warm*Q*.62+cool*ex*.75)+warm*H*.55+cool*(ex*.35*pow(1.-nv,3.)+pow(max(dot(N,normalize(V+vec3(.2,.8,0.))),0.),60.)*.10);
    col+=warm*P*(.5+2.2*nv*nv);`
    }
    col*=smoothstep(.15,1.5,dist)*.9+.1;float f=1.-exp(-max(dist-3.,0.)*.075);col=mix(col,vec3(.004,.006,.012)+cool*.10*smoothstep(24.,0.,e),f*.9);gl_FragColor=vec4(col*1.25,1.);}`;
  const strand = (rad, cen, col, seg, side) => {
    const pos = [],
      nor = [],
      S = [],
      T = [],
      O = [],
      uv = [],
      idx = [],
      N = LEN * 9;
    for (let i = 0; i <= N; i++) {
      const s = (i / N) * LEN,
        c = cen(s),
        d = cen(Math.min(LEN + 0.1, s + 0.05))
          .sub(cen(Math.max(-0.1, s - 0.05)))
          .normalize(),
        x = new THREE.Vector3(0, 1, 0).cross(d).normalize(),
        y = d.clone().cross(x);
      for (let k = 0; k <= seg; k++) {
        const a = (k / seg) * Math.PI * 2,
          nn = x.clone().multiplyScalar(Math.cos(a)).addScaledVector(y, Math.sin(a)),
          r = typeof rad === 'number' ? rad : rad(s, a);
        pos.push(c.x + nn.x * r, c.y + nn.y * r, c.z + nn.z * r);
        nor.push(nn.x * side, nn.y * side, nn.z * side);
        S.push(s);
        const m0 = C(s);
        O.push(m0.x, m0.y, m0.z);
        uv.push(s, k / seg);
        const q = typeof col === 'function' ? col(s, a) : col;
        T.push(q.r, q.g, q.b);
        if (i < N && k < seg) {
          const o = i * (seg + 1) + k,
            n = o + seg + 1;
          idx.push(o, n, o + 1, n, n + 1, o + 1);
        }
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
    g.setAttribute('s', new THREE.Float32BufferAttribute(S, 1));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    g.setAttribute('tint', new THREE.Float32BufferAttribute(T, 3));
    g.setAttribute('mid', new THREE.Float32BufferAttribute(O, 3));
    g.setIndex(idx);
    return g;
  };
  const mk = (g, j) => {
    const m = new THREE.Mesh(
      g,
      new THREE.ShaderMaterial({ uniforms: u, vertexShader: vs, fragmentShader: fs(j), side: THREE.DoubleSide }),
    );
    m.frustumCulled = false;
    scene.add(m);
  };
  mk(
    strand((s) => 1.02 + 0.012 * Math.sin(s * 26), C, new THREE.Color(1, 0.6, 0.1), 56, -1),
    true,
  );
  const off = (s, r, a) => {
    const d = C(s + 0.05)
        .sub(C(s - 0.05))
        .normalize(),
      x = new THREE.Vector3(0, 1, 0).cross(d).normalize(),
      y = d.clone().cross(x);
    return C(s)
      .addScaledVector(x, Math.cos(a) * r)
      .addScaledVector(y, Math.sin(a) * r);
  };
  const W = new THREE.Color('#d9d4c8'),
    cols = ['#d9731f', '#2f62b8', '#6d4027', '#2f7a58'].map((c) => new THREE.Color(c));
  cols.forEach((c, i) => {
    const a0 = (i * Math.PI) / 2 + 0.78,
      tw = [3.4, 4.1, 3.0, 3.7][i];
    for (const h of [0, 1]) {
      mk(
        strand(
          0.088,
          (s) => {
            const lay = a0 + s * 0.16,
              p = off(s, 0.66, lay),
              q = off(s, 0.088, s * tw + h * Math.PI);
            return p.add(q.sub(C(s)));
          },
          h
            ? c
            : (s, a) => {
                const k = Math.abs((((((a + s * 1.2) / (Math.PI * 2)) % 1) + 1) % 1) - 0.5);
                return k < 0.07 ? c : W;
              },
          18,
          1,
        ),
        false,
      );
    }
  });
  // a collar for each idea, placed just ahead of where the camera rests
  const at = [12.4, 13.4, 14.4, 15.4, 16.4, 17.4].map((x) => 0.6 + ((x - CUT) / (WIRE_END - CUT)) * (LEN - 1.2) + 2.5);
  const ring = rings(at, (g, s) => {
    const d = C(s + 0.05)
        .sub(C(s - 0.05))
        .normalize(),
      x = d
        .clone()
        .cross(new THREE.Vector3(0, 1, 0))
        .normalize(),
      y = x.clone().cross(d);
    g.matrixAutoUpdate = true;
    g.position.copy(C(s));
    g.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, d.clone().negate()));
  });
  ring.group.forEach((g) => scene.add(g));
  return {
    scene,
    LEN,
    update(k, t, cam) {
      const s = 0.6 + k * (LEN - 1.2);
      ring.update(t, s);
      u.t.value = t;
      u.head.value = s + 5 + 2 * Math.sin(k * 3.1);
      u.cam.value = s;
      const a = C(s),
        b = C(Math.min(LEN + 3, s + 3.2));
      cam.position.copy(a);
      cam.up.set(Math.sin(k * 1.9) * 0.12, 1, 0).normalize();
      cam.lookAt(b);
      cam.up.set(0, 1, 0);
    },
    uniforms: u,
  };
}
