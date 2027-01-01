import * as THREE from 'three';
import { baked, noise } from './common.js';
import { props } from './props.js';
// packed models store positions as small integers: unpack before moving them
const plain = (g) => {
  const o = new THREE.BufferGeometry();
  o.setIndex(g.index);
  for (const k in g.attributes) {
    const a = g.attributes[k],
      n = a.itemSize,
      f = new Float32Array(a.count * n);
    for (let i = 0; i < a.count; i++) for (let c = 0; c < n; c++) f[i * n + c] = a.getComponent(i, c);
    o.setAttribute(k, new THREE.BufferAttribute(f, n));
  }
  return o;
};
export const HW = 0.9,
  BAY = { test: [-1, 1.8], proc: [1, 4.2], med: [-1, 6.6], stride: [1, 9], inc: [-1, 11.4], tool: [1, 13.8] },
  END_Z = -15.6;
export const bayGroup = (k) => {
  const [s, y] = BAY[k],
    g = new THREE.Group();
  g.position.set(s * HW, 0, -y);
  g.rotation.y = s < 0 ? Math.PI / 2 : -Math.PI / 2;
  g.updateMatrixWorld(true);
  return g;
};
const ledMat = (time, inst) =>
  new THREE.ShaderMaterial({
    side: THREE.DoubleSide,
    uniforms: { t: time },
    vertexShader: `varying vec3 c;varying float d;uniform float t;attribute vec2 kind;${noise}void main(){vec4 w=modelMatrix*${inst ? 'instanceMatrix*' : ''}vec4(position,1.);float k=kind.x,r=fract(kind.y*7.13${inst ? '+floor(instanceMatrix[3].z*1.7)*.37' : ''});
  float b=k<.5?step(.32,h11(floor(t*(3.+r*9.)+r*90.)+r*17.)):k<1.5?.9:k<2.5?.5+.5*sin(t*1.7+r*40.):step(.5,h11(floor(t*(8.+r*8.))+r*31.));c=k<.5?vec3(.42,.70,1.):k<1.5?vec3(1.,.50,.12):k<2.5?vec3(1.,.62,.20):vec3(.75,.88,1.);c*=.3+b*5.;vec4 v=viewMatrix*w;d=-v.z;gl_Position=projectionMatrix*v;}`,
    fragmentShader: `varying vec3 c;varying float d;void main(){gl_FragColor=vec4(c*exp(-d*.07),1.);}`,
  });
function ledGeo(list, side) {
  const P = [],
    K = [],
    I = [];
  list.forEach(([x, y, z, w, h, k], i) => {
    const r = (i * 0.61803) % 1,
      o = P.length / 3;
    for (const [a, b] of [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ]) {
      side
        ? P.push(x - side * 0.0009, z + (b * h) / 2, -y + (a * w) / 2)
        : P.push(x + (a * w) / 2, z + (b * h) / 2, -(y - 0.0009));
      K.push(k, r);
    }
    I.push(o, o + 1, o + 2, o, o + 2, o + 3);
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  g.setAttribute('kind', new THREE.Float32BufferAttribute(K, 2));
  g.setIndex(I);
  return g;
}
const NEAR = 2.1;
export function room({ hall, racks, env, scale, lm, data }) {
  const scene = new THREE.Scene();
  scene.environment = env;
  scene.environmentRotation.y = -Math.PI / 2;
  scene.background = new THREE.Color(0x03060c);
  scene.fog = new THREE.FogExp2(0x0b1526, 0.05);
  const time = { value: 0 },
    refl = { value: null },
    res = { value: new THREE.Vector2(1, 1) };
  let floor;
  const id = (o, ok) => {
    let n = o;
    while (n) {
      const k = n.name.replace(/[._]\d+$/, '');
      if (ok.test(k)) return k;
      n = n.parent;
    }
    return '';
  };
  const bake = (m, map, key, o) => {
    const c = m.clone();
    map.channel = 1;
    for (const k of ['map']) if (c[k]) c[k].anisotropy = 8;
    baked(c, map, scale[key], { ...o, matte: /^(paint_matte|labels|peg|perf)/.test(m.name) });
    return c;
  }; // matte paint shows no reflections, so it skips that cost
  hall.scene.updateMatrixWorld(true);
  hall.scene.traverse((o) => {
    if (!o.isMesh) return;
    const k = id(o, /^(floor|hall|strip)$/);
    if (k === 'strip')
      o.material = new THREE.MeshBasicMaterial({
        color: new THREE.Color(0.74, 0.87, 1).multiplyScalar(3.4),
        fog: false,
      });
    else if (k === 'hall') o.material = bake(o.material, lm.hall, 'lm_hall', { occl: 6, env: 1.2, gain: 1.25 });
    else {
      floor = o;
      const c = (o.material = bake(o.material, lm.floor, 'lm_floor', { occl: 7, env: 0.15, gain: 1.15 })),
        b = c.onBeforeCompile;
      c.roughness = 0.35;
      c.onBeforeCompile = (s) => {
        b(s);
        Object.assign(s.uniforms, { refl, res });
        s.fragmentShader = s.fragmentShader
          .replace('#include <common>', '#include <common>\nuniform sampler2D refl;uniform vec2 res;' + noise)
          .replace(
            '#include <opaque_fragment>',
            `
        vec2 su=gl_FragCoord.xy/res;su.y=1.-su.y;float gr=dot(diffuseColor.rgb,vec3(1.));float rn=vn(vMapUv*46.)*.5+vn(vMapUv*170.)*.5;vec2 jit=(vec2(vn(vMapUv*90.),vn(vMapUv*90.+31.))-.5)*vec2(.006,.022);float lod=1.1+2.2*rn;vec3 rf=vec3(0);for(int i=-2;i<=2;i++)rf+=textureLod(refl,su+jit+vec2(0.,float(i)*.012*(.4+rn)),lod).rgb;rf*=.2;
        float cs=abs(dot(normalize(vViewPosition),normal));float F=.10+.78*pow(1.-cs,3.2);outgoingLight+=rf*F*(.55+.9*gr);
        #include <opaque_fragment>`,
          );
      };
      c.customProgramCacheKey = () => 'floor';
    }
  });
  hall.scene.traverse((o) => {
    o.renderOrder = 3;
  });
  scene.add(hall.scene);
  // ordinary racks: six designs, drawn in groups, full detail only close by
  const place = data.slots.map(([s, y, k]) => {
    const m = new THREE.Matrix4().makeRotationY(s < 0 ? Math.PI / 2 : -Math.PI / 2).setPosition(s * HW, 0, -y);
    return { m, k, c: new THREE.Vector3(s * (HW + 0.25), 1.03, -y) };
  });
  const sets = [0, 1, 2, 3, 4, 5].map(() => ({ near: [], far: [], led: null }));
  racks.scene.updateMatrixWorld(true);
  racks.scene.traverse((o) => {
    if (!o.isMesh) return;
    const k = id(o, /^(rack\d|far\d)$/);
    if (!k) return;
    const i = +k.at(-1),
      far = k[0] === 'f',
      im = new THREE.InstancedMesh(
        plain(o.geometry).applyMatrix4(o.matrixWorld),
        (sets[i].mats ||= new Map()).get(o.material.uuid) ||
          sets[i].mats
            .set(
              o.material.uuid,
              bake(o.material, lm.racks[i], 'lm_rack' + i, {
                occl: 7,
                env: i === 4 ? 0.9 : 1.4,
                gain: i === 4 ? 0.8 : 1.5,
              }),
            )
            .get(o.material.uuid),
        16,
      );
    im.frustumCulled = false;
    im.count = 0;
    im.renderOrder = far ? 2 : 1;
    (far ? sets[i].far : sets[i].near).push(im);
    scene.add(im);
  });
  sets.forEach((s, i) => {
    s.led = new THREE.InstancedMesh(ledGeo(data.racks[i]), ledMat(time, true), 16);
    s.led.frustumCulled = false;
    scene.add(s.led);
  });
  const fr = new THREE.Frustum(),
    pm = new THREE.Matrix4(),
    sp = new THREE.Sphere(new THREE.Vector3(), 1.16);
  const fill = (cam, mirror) => {
    pm.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse);
    fr.setFromProjectionMatrix(pm);
    const n = sets.map(() => [0, 0, 0]);
    for (const p of place) p.d = p.c.distanceToSquared(cam.position);
    place.sort((a, b) => a.d - b.d);
    /* nearest first, so hidden racks are never shaded */ for (const p of place) {
      sp.center.copy(p.c);
      if (!fr.intersectsSphere(sp)) continue;
      const d = p.c.distanceTo(cam.position);
      if (d > 15) continue;
      const s = sets[p.k],
        near = !mirror && d < NEAR && s.far.length,
        q = near || !s.far.length ? 0 : 1;
      for (const im of q ? s.far : s.near) im.setMatrixAt(n[p.k][q], p.m);
      n[p.k][q]++;
      s.led.setMatrixAt(n[p.k][2]++, p.m);
    }
    sets.forEach((s, i) => {
      [s.near, s.far].forEach((l, q) =>
        l.forEach((im) => {
          im.count = n[i][q];
          im.visible = im.count > 0;
          im.instanceMatrix.needsUpdate = true;
        }),
      );
      s.led.count = n[i][2];
      s.led.visible = s.led.count > 0;
      s.led.instanceMatrix.needsUpdate = true;
    });
  };
  // project bays arrive in two parcels
  const bays = {},
    live = props({ scene, data });
  // the trail is a thin ribbon that baked dark, so it gets a little light of its own; the tools on the wall are dark steel and need more
  const TRAIL = `\n#ifdef USE_COLOR\nif (distance(vColor.rgb, vec3(.60,.46,.30)) < .07) lmI = max(lmI, vec3(1.15, 1., .85));\n#endif\n`,
    TOOL = /^(screw|combination|adjustable|tongue|retro|magnif|Drill|cross|small)/;
  const addBay = (gltf, map, key) => {
    gltf.scene.updateMatrixWorld(true);
    const seen = new Map();
    gltf.scene.traverse((o) => {
      if (!o.isMesh) return;
      const k = id(o, /^(test|proc|med|stride|inc|tool)$/);
      o.userData.m = o.material.name;
      if (!seen.has(o.material.uuid))
        seen.set(
          o.material.uuid,
          o.material.transmission
            ? new THREE.MeshBasicMaterial({
                color: '#b9d4e6',
                transparent: true,
                opacity: 0.16,
                depthWrite: false,
              }) /* true refraction would draw the whole room twice */
            : bake(
                o.material,
                map,
                key,
                TOOL.test(o.material.name)
                  ? { occl: 30, env: 4.5, gain: 7, soft: 0.12 }
                  : { occl: 6, env: 1.15, gain: 1.45, soft: 0.22, lift: TRAIL },
              ),
        );
      o.material = seen.get(o.material.uuid);
      if (/^retro/.test(o.userData.m)) o.position.y += 0.075 / o.parent.getWorldScale(new THREE.Vector3()).y;
      /* clear of its label */ (bays[k] ||= []).push(o);
    });
    for (const k in bays)
      if (!bays[k].led && data.bays[k]?.length) {
        const l = new THREE.Mesh(ledGeo(data.bays[k], BAY[k][0]), ledMat(time, false));
        l.frustumCulled = false;
        scene.add(l);
        bays[k].led = l;
      }
    scene.add(gltf.scene);
  };
  const rt = new THREE.WebGLRenderTarget(4, 4, {
    type: THREE.HalfFloatType,
    generateMipmaps: true,
    minFilter: THREE.LinearMipmapLinearFilter,
  });
  refl.value = rt.texture;
  let odd = false;
  const at = new THREE.Vector3(1e3, 0, 0);
  const mc = new THREE.PerspectiveCamera(),
    flip = new THREE.Matrix4().makeScale(1, -1, 1);
  return {
    scene,
    rt,
    addBay,
    live,
    view(w, h) {
      res.value.set(w, h);
    },
    size(w, h) {
      rt.setSize(Math.round(w / 4), Math.round(h / 4));
    },
    update(u, t, cam) {
      time.value = t;
      live.update(u, t, cam);
    },
    reflect(r, cam) {
      // mirror the room in the floor (y = 0), only when the floor is in view
      if (!(odd = !odd) && at.distanceTo(cam.position) < 0.06) {
        fill(cam, false);
        return;
      }
      at.copy(cam.position); // every second frame is enough for a blurred reflection
      pm.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse);
      const e = new THREE.Vector3(),
        low = [
          [-1, -1],
          [1, -1],
        ].some(([x, y]) => {
          e.set(x, y, 0.5).unproject(cam).sub(cam.position).normalize();
          return (
            e.y < 0 &&
            (-cam.position.y / e.y) * Math.hypot(e.x, e.z) < 30 &&
            Math.abs(cam.position.x + (e.x * -cam.position.y) / e.y) < 1.25
          );
        });
      if (low) {
        mc.matrixAutoUpdate = false;
        mc.projectionMatrix.copy(cam.projectionMatrix);
        mc.projectionMatrix.elements[9] *= -1;
        mc.matrixWorld.copy(flip).multiply(cam.matrixWorld).multiply(flip);
        mc.matrixWorldInverse.copy(mc.matrixWorld).invert();
        mc.projectionMatrixInverse.copy(mc.projectionMatrix).invert();
        mc.position.copy(cam.position);
        mc.position.y *= -1;
        fill(mc, true);
        floor.visible = false;
        live.group.visible = false;
        r.setRenderTarget(rt);
        r.clear();
        mc.matrixWorldAutoUpdate = false;
        r.render(scene, mc);
        floor.visible = true;
        live.group.visible = true;
      }
      fill(cam, false);
    },
  };
}
