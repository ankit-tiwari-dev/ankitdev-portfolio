import * as THREE from 'three';
// Six collars inside the cable. Each one acts out an idea with small lights.
const clamp = THREE.MathUtils.clamp,
  ss = THREE.MathUtils.smoothstep,
  mix = THREE.MathUtils.lerp,
  AMB = new THREE.Color(1, 0.6, 0.2),
  BLUE = new THREE.Color(0.34, 0.62, 1),
  GREEN = new THREE.Color(0.25, 1, 0.52),
  RED = new THREE.Color(1, 0.16, 0.1),
  OFF = new THREE.Color(0.1, 0.12, 0.17);
const metal = (glow, base = '#3a4458') =>
  new THREE.ShaderMaterial({
    side: THREE.DoubleSide,
    uniforms: { g: glow, b: { value: new THREE.Color(base) } },
    vertexShader:
      'varying vec3 n,v,p;void main(){p=position;n=normalize(normalMatrix*normal);vec4 m=modelViewMatrix*vec4(position,1.);v=-m.xyz;gl_Position=projectionMatrix*m;}',
    fragmentShader:
      'uniform vec3 g,b;varying vec3 n,v,p;void main(){vec3 N=normalize(n),V=normalize(v);if(dot(N,V)<0.)N=-N;float nv=dot(N,V);vec3 R=reflect(-V,N);float band=smoothstep(.1,.5,R.y)*.55+smoothstep(.55,.95,abs(R.x))*.25;vec3 c=b*(.10+.55*band+.25*nv)+g*b*(.55+.5*pow(1.-nv,2.))+vec3(.5,.62,.85)*pow(1.-nv,4.)*.25;gl_FragColor=vec4(c,1.);}',
  });
const glowM = (c = AMB, k = 1.5) =>
  new THREE.MeshBasicMaterial({ color: c.clone().multiplyScalar(k), toneMapped: false });
const sphere = new THREE.SphereGeometry(1, 20, 14),
  cube = new THREE.BoxGeometry(1, 1, 1);
const keyShape = () => {
  const s = new THREE.Shape();
  s.absarc(-0.085, 0, 0.058, 0, 7);
  const h = new THREE.Path();
  h.absarc(-0.085, 0, 0.028, 0, 7);
  s.holes.push(h);
  const b = new THREE.Shape(
    [
      [-0.035, 0.015],
      [-0.035, -0.015],
      [0.062, -0.015],
      [0.062, -0.05],
      [0.084, -0.05],
      [0.084, -0.015],
      [0.104, -0.015],
      [0.104, -0.058],
      [0.128, -0.058],
      [0.128, 0.015],
    ].map((p) => new THREE.Vector2(...p)),
  );
  return new THREE.ExtrudeGeometry([s, b], { depth: 0.02, bevelEnabled: false, curveSegments: 20 });
};
export function rings(at, frame) {
  const out = at.map((s, i) => {
    const g = new THREE.Group();
    frame(g, s);
    const glow = { value: AMB.clone().multiplyScalar(0.8) };
    const pr = [
        [0.985, -0.15],
        [0.93, -0.14],
        [0.915, -0.12],
        [0.915, -0.028],
        [0.93, -0.028],
        [0.93, 0.028],
        [0.915, 0.028],
        [0.915, 0.12],
        [0.93, 0.14],
        [0.985, 0.15],
      ].map((p) => new THREE.Vector2(...p)),
      col = new THREE.Mesh(new THREE.LatheGeometry(pr, 96), metal(glow));
    col.rotation.x = Math.PI / 2;
    g.add(col);
    const lay = new THREE.Mesh(new THREE.TorusGeometry(0.924, 0.013, 8, 128), glowM(AMB, 3));
    g.add(lay);
    const bolts = new THREE.InstancedMesh(
        new THREE.CylinderGeometry(0.018, 0.018, 0.02, 6),
        metal(glow, '#8a93a5'),
        12,
      ),
      m = new THREE.Matrix4();
    for (let k = 0; k < 12; k++) {
      const a = (k * Math.PI) / 6 + 0.26;
      bolts.setMatrixAt(
        k,
        m.makeRotationZ(a + Math.PI / 2).setPosition(Math.cos(a) * 0.912, Math.sin(a) * 0.912, 0.078),
      );
    }
    g.add(bolts);
    const set = (c, k = 3) => {
      lay.material.color.copy(c).multiplyScalar(k);
      glow.value.copy(c).multiplyScalar(k * 0.26);
    };
    const add = (geo, mat, sx, sy = sx, sz = sx) => {
        const o = new THREE.Mesh(geo, mat);
        o.scale.set(sx, sy, sz);
        g.add(o);
        return o;
      },
      put = (o, x, y, z, k) => {
        o.position.set(x, y, z);
        if (k !== undefined) o.visible = k > 0.01;
      };
    return { s, g, glow, set, add, put, upd: make[i]({ g, glow, set, add, put }) };
  });
  return {
    group: out.map((o) => o.g),
    update(t, cs) {
      for (const r of out) {
        const d = r.s - cs;
        r.g.visible = d > -1 && d < 13;
        if (r.g.visible) r.upd(t, d);
      }
    },
  };
}
const make = [
  // 1. One message arrives at the centre, then a copy goes to every listener
  ({ glow, set, add, put }) => {
    const A = [0, 1, 2, 3, 4].map((k) => Math.PI / 2 + (k * Math.PI * 2) / 5),
      box = A.map(() => add(cube, metal(glow, '#56627a'), 0.13, 0.13, 0.1)),
      lamp = A.map(() => add(sphere, glowM(BLUE), 0.026)),
      bead = A.map(() => add(sphere, glowM(), 0.038)),
      hub = add(sphere, glowM(), 0.062),
      line = A.map(() => add(cube, glowM(AMB, 0.5), 0.36, 0.006, 0.006));
    A.forEach((a, k) => {
      put(box[k], Math.cos(a) * 0.5, Math.sin(a) * 0.5, 0);
      box[k].rotation.z = a;
      put(lamp[k], Math.cos(a) * 0.5, Math.sin(a) * 0.5, 0.06);
      line[k].position.set(Math.cos(a) * 0.24, Math.sin(a) * 0.24, 0);
      line[k].rotation.z = a;
    });
    return (t) => {
      const T = t % 2.8,
        go = ss(T, 0.75, 1.5),
        on = ss(T, 1.45, 1.55) * (1 - ss(T, 2.4, 2.75));
      hub.position.set(0, 0, mix(1.6, 0, ss(T, 0, 0.7)));
      hub.scale.setScalar(0.062 * (1 - 0.55 * ss(T, 0.75, 1)) * ss(T, 0, 0.1) * (1 - ss(T, 2.4, 2.7)));
      set(AMB, 1.4 + 1.5 * on);
      A.forEach((a, k) => {
        put(bead[k], Math.cos(a) * 0.44 * go, Math.sin(a) * 0.44 * go, 0.02, T > 0.75 && T < 1.5 ? 1 : 0);
        lamp[k].material.color.copy(on > 0.02 ? AMB : OFF).multiplyScalar(on > 0.02 ? 0.5 + 1.6 * on : 1);
      });
    };
  },
  // 2. Work waits in a tidy line; one worker takes the next when it is free
  ({ glow, set, add, put }) => {
    const q = [0, 1, 2, 3, 4, 5].map(() => add(sphere, glowM(), 0.052)),
      rail = add(cube, metal(glow, '#56627a'), 0.98, 0.022, 0.12),
      cup = add(new THREE.TorusGeometry(0.1, 0.016, 10, 40), metal(glow, '#8a93a5'), 1),
      dial = new THREE.Mesh(new THREE.RingGeometry(0.125, 0.15, 48, 1, 0, 0.01), glowM(BLUE, 3));
    rail.position.set(-0.06, -0.085, 0);
    cup.position.set(0.4, 0, 0);
    cup.parent.add(dial);
    dial.position.set(0.4, 0, 0.02);
    let was = -1;
    return (t) => {
      const P = 1.7,
        T = (t % P) / P,
        st = ss(T, 0.78, 1);
      set(BLUE, 1.9);
      q.forEach((o, k) => {
        const x = k === 0 ? 0.4 : 0.4 - 0.11 - k * 0.135;
        const nx = k === 0 ? 0.4 : k === 1 ? 0.4 : x + 0.135;
        put(o, mix(x, nx, st), k === 0 ? 0 : -0.022 * (k === 1 ? 1 - st : 1), k === 0 ? -1.2 * st : 0);
        o.scale.setScalar(0.052 * (k === 0 ? 1 - st : k === 5 ? st : 1));
        o.material.color.copy(AMB).multiplyScalar(k === 0 ? 1.9 : 1.05);
      });
      const n = Math.round(Math.min(1, T / 0.78) * 40);
      if (n !== was) {
        was = n;
        dial.geometry.dispose();
        dial.geometry = new THREE.RingGeometry(0.125, 0.15, 48, 1, Math.PI / 2, (-Math.PI * 2 * n) / 40 - 0.001);
        dial.material.side = THREE.DoubleSide;
      }
    };
  },
  // 3. The same key comes twice: the first goes through, the second is skipped
  ({ set, add, put }) => {
    const K = keyShape(),
      a = add(K, glowM(), 1.9),
      b = add(K, glowM(), 1.9),
      tick = [add(cube, glowM(GREEN), 0.14, 0.03, 0.02), add(cube, glowM(GREEN), 0.28, 0.03, 0.02)];
    tick[0].rotation.z = -0.78;
    tick[1].rotation.z = 0.86;
    tick[0].position.set(-0.105, 0.3, 0);
    tick[1].position.set(0.035, 0.345, 0);
    return (t) => {
      const T = (t + 1.2) % 4.2,
        f = ss(T, 0.1, 1.1),
        th = ss(T, 1.1, 1.7),
        s = ss(T, 1.9, 2.8),
        fade = 1 - ss(T, 2.9, 3.7);
      put(a, 0, 0, mix(1.9, 0, f) - th * 2.2, T < 1.75 ? 1 : 0);
      put(b, 0, -0.16 * ss(T, 2.9, 3.7), mix(1.9, 0.12, s), T > 1.9 && fade > 0.02 ? 1 : 0);
      const on = ss(T, 1.05, 1.2) * (1 - ss(T, 3.9, 4.2));
      tick.forEach((o) => {
        o.visible = on > 0.02;
        o.material.color.copy(GREEN).multiplyScalar(1.5 * on);
      });
      b.material.color
        .copy(AMB)
        .lerp(OFF, ss(T, 2.8, 3.1))
        .multiplyScalar(mix(1.15, 0.8, ss(T, 2.8, 3.1)) * fade);
      set(T > 2.8 ? AMB : GREEN, T > 2.8 ? 1.0 : 1 + 2 * on);
    };
  },
  // 4. Too busy: the shutter closes, the request waits its turn, then goes in
  ({ glow, set, add, put }) => {
    const bl = [0, 1, 2, 3, 4, 5].map((k) => {
        const sh = new THREE.Shape(
            [
              [-0.03, -0.03],
              [0.56, -0.03],
              [0.5, 0.28],
              [0.26, 0.5],
              [-0.01, 0.03],
            ].map((p) => new THREE.Vector2(...p)),
          ),
          o = add(new THREE.ExtrudeGeometry(sh, { depth: 0.012, bevelEnabled: false }), metal(glow, '#6a748a'), 1);
        o.rotation.z = (k * Math.PI) / 3;
        o.material = metal(glow, k % 2 ? '#6a748a' : '#7d879d');
        return o;
      }),
      b = add(sphere, glowM(), 0.068),
      arc = new THREE.Mesh(new THREE.RingGeometry(0.11, 0.135, 48), glowM(AMB, 2.4));
    arc.material.side = THREE.DoubleSide;
    b.parent.add(arc);
    let was = -1;
    return (t, d) => {
      const T = (t + 0.4) % 5,
        near = 1 - ss(d, 0.7, 1.5),
        open = Math.max(near, ss(T, 3.3, 3.8) * (1 - ss(T, 4.5, 5))),
        r = 0.5 * open;
      bl.forEach((o, k) => {
        const a = ((k + 0.5) * Math.PI) / 3;
        o.position.set(Math.cos(a) * r, Math.sin(a) * r, -0.03 - k * 0.004);
      });
      set(open > 0.5 ? GREEN : RED, 2);
      const hit = ss(T, 0.2, 1),
        back = ss(T, 1, 1.5),
        go = ss(T, 3.7, 4.5),
        z = mix(1.7, 0.12, hit) + 0.55 * back * (1 - go) - go * 2.2 - go * 0.0;
      put(b, 0, 0, z, T > 0.2 && T < 4.5 ? 1 : 0);
      const w = clamp((T - 1.5) / 1.8, 0, 1),
        n = Math.round(w * 40);
      arc.visible = T > 1.5 && T < 3.6;
      arc.position.set(0, 0, z);
      if (n !== was && arc.visible) {
        was = n;
        arc.geometry.dispose();
        arc.geometry = new THREE.RingGeometry(0.11, 0.135, 48, 1, Math.PI / 2, -Math.PI * 2 * w - 0.001);
      }
    };
  },
  // 5. Four parts tied together: if one fails, all of them go back; otherwise all arrive
  ({ set, add, put }) => {
    const P = [
        [-1, -1],
        [1, -1],
        [1, 1],
        [-1, 1],
      ],
      b = P.map(() => add(cube, glowM(), 0.11)),
      l = P.map(() => add(cube, glowM(AMB, 1.2), 0.012));
    return (t) => {
      const T = (t + 3.4) % 6,
        bad = ss(T, 0.9, 1.05) * (1 - ss(T, 2.3, 2.6)),
        z =
          T < 2.6
            ? mix(mix(1.6, 0.3, ss(T, 0, 0.9)), 1.3, ss(T, 1.5, 2.4))
            : mix(1.3, 0, ss(T, 2.6, 3.5)) - 2.4 * ss(T, 4.9, 5.7),
        ok = ss(T, 3.4, 3.6),
        v = ss(T, 0, 0.2) * (1 - ss(T, 5.5, 5.7)),
        c = bad > 0.5 ? RED : ok > 0.5 ? GREEN : AMB;
      set(c, 1.2 + 1.8 * Math.max(bad, ok));
      P.forEach(([x, y], k) => {
        const s = 0.2,
          lost = k === 2 ? bad * 0.7 : 0;
        put(b[k], x * s + lost * 0.09, y * s + lost * 0.09, z);
        b[k].rotation.set(0, 0, lost * 0.8);
        b[k].scale.setScalar(0.11 * v);
        b[k].material.color.copy(c).multiplyScalar(k === 2 && bad > 0.5 ? 0.6 : 1.35);
        const [X, Y] = P[(k + 1) % 4];
        l[k].position.set(((x + X) / 2) * s, ((y + Y) / 2) * s, z);
        l[k].scale
          .set((Math.abs(X - x) / 2) * 0.3 + 0.012, (Math.abs(Y - y) / 2) * 0.3 + 0.012, 0.012)
          .multiplyScalar(v);
        l[k].material.color.copy(c).multiplyScalar(1.1 * (bad > 0.5 && (k === 1 || k === 2) ? 0.15 : 1));
      });
    };
  },
  // 6. The same small door in front, whatever gets rebuilt behind it
  ({ glow, set, add, put }) => {
    const half = (k) => {
        const s = new THREE.Shape();
        s.absarc(0, 0, 0.9, k ? -Math.PI / 2 : Math.PI / 2, k ? Math.PI / 2 : Math.PI * 1.5, false);
        const h = new THREE.Path();
        h.absarc(0, 0, 0.25, k ? -Math.PI / 2 : Math.PI / 2, k ? Math.PI / 2 : Math.PI * 1.5, false);
        const pts = s.getPoints(40).filter((p) => p.length() > 0.5),
          inn = h.getPoints(28).filter((p) => p.length() > 0.2);
        const sh = new THREE.Shape([...pts, ...inn.reverse()]);
        return add(new THREE.ExtrudeGeometry(sh, { depth: 0.03, bevelEnabled: false }), metal(glow, '#56627a'), 1);
      },
      L = half(0),
      R = half(1),
      b = add(sphere, glowM(), 0.055),
      inn = [0, 1, 2].map((k) => add(k === 1 ? sphere : cube, glowM(BLUE, 1.6), 0.08));
    [0, 1].forEach((k) => {
      const o = new THREE.Mesh(new THREE.TorusGeometry(0.262, 0.018, 10, 40, Math.PI), glowM(AMB, 2.4));
      o.rotation.z = k ? -Math.PI / 2 : Math.PI / 2;
      (k ? R : L).add(o);
      o.position.z = 0.03;
    });
    return (t, d) => {
      const o = 1 - ss(d, 0.75, 1.7);
      L.position.x = -o * 1.0;
      R.position.x = o * 1.0;
      L.visible = R.visible = o < 0.98;
      set(AMB, 2);
      const T = t % 2.4;
      put(b, 0, 0, mix(1.7, -0.5, ss(T, 0.2, 1.5)), T > 0.2 && T < 1.6 ? 1 : 0);
      const w = t * 0.55;
      inn.forEach((m, k) => {
        const a = w + k * 2.09,
          q = 0.11 + 0.04 * Math.sin(w * 2 + k);
        put(m, Math.cos(a) * q, Math.sin(a) * q, -0.42);
        m.rotation.set(w, w * 0.7, 0);
        m.scale.setScalar((0.05 + 0.022 * Math.sin(w * 3 + k * 2)) * (1 - o));
      });
    };
  },
];
