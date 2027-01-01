import * as THREE from 'three';
export const noise = /* glsl */ `
float h11(float p){p=fract(p*.1031);p*=p+33.33;p*=p+p;return fract(p);}
float h21(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec3 h23(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));q+=dot(q,q.yxz+33.33);return fract((q.xxy+q.yzz)*q.zyx);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*vn(p);p=p*2.03+7.1;a*=.5;}return s;}`;
// Baked light: maps are stored as sqrt(irradiance / scale). Reflections fade where the bake says no light arrives.
export function baked(m, map, scale, { occl = 5, env = 1, gain = 1, soft = 0, lift = '', matte = false } = {}) {
  m.lightMap = map;
  m.lightMapIntensity = scale * Math.PI * gain;
  m.envMapIntensity = env;
  m.onBeforeCompile = (s) => {
    s.fragmentShader = s.fragmentShader.replace(
      '#include <lights_fragment_maps>',
      `
      #ifdef USE_LIGHTMAP
      vec4 lmT = texture2D(lightMap, vLightMapUv); vec3 lmI = lmT.rgb * lmT.rgb * lightMapIntensity; lmI /= 1. + ${soft.toFixed(2)} * max(lmI.r, max(lmI.g, lmI.b)); ${lift}irradiance += lmI;
      #endif
      #if defined(USE_ENVMAP) && defined(STANDARD)
      vec3 rad = ${matte ? 'vec3(.20, .24, .30) * envMapIntensity' : 'getIBLRadiance(geometryViewDir, geometryNormal, material.roughness)'};
      radiance += rad * clamp(dot(lmI, vec3(.33)) * ${occl.toFixed(2)}, .06, 1.);
      #endif`,
    );
  };
  m.customProgramCacheKey = () => 'baked' + occl + '_' + soft + lift.length + matte;
  m.needsUpdate = true;
  return m;
}
export const tex = (url, { srgb = false, flip = false, mip = true, rep = false } = {}) =>
  new Promise((ok, no) =>
    new THREE.TextureLoader().load(
      url,
      (t) => {
        t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
        t.flipY = flip;
        t.generateMipmaps = mip;
        t.minFilter = mip ? THREE.LinearMipmapLinearFilter : THREE.LinearFilter;
        if (rep) t.wrapS = t.wrapT = THREE.RepeatWrapping;
        ok(t);
      },
      undefined,
      no,
    ),
  );
// seen from the desk and through the door: one picture for both
let rise;
export const sunrise = () => (rise ??= tex('./a/dawn.webp', { flip: true }));
