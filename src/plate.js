import * as THREE from 'three';
// Where the camera rests on the desk, the page shows a Cycles render made from that exact camera.
// The render is projected from its camera back onto the real objects, so the view can still move with depth.
// Anything that render could not see falls back to the baked light. Everything here leaves the shaders ready for
// display (film curve included), so post.js adds nothing on top.
const none = new THREE.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1);
none.needsUpdate = true;
const NEAR = 0.05,
  FAR = 14;
const u = {
  gEx: { value: 1.25 },
  pT0: { value: none },
  pT1: { value: none },
  pD0: { value: none },
  pD1: { value: none },
  pM0: { value: new THREE.Matrix4() },
  pM1: { value: new THREE.Matrix4() },
  pW: { value: new THREE.Vector2() },
  pK: { value: new THREE.Vector2() },
};
export const exposure = u.gEx;
// the same film curve as the desk renders: AgX, medium high contrast
const FILM = `uniform float gEx;
vec3 film(vec3 c){c*=gEx;c=mat3(.6274,.0691,.0164,.3293,.9195,.0880,.0433,.0113,.8956)*c;c=mat3(.856627153,.137318973,.111898213,.095121241,.761241991,.076799419,.048251606,.101439036,.811302368)*c;
c=clamp((log2(max(c,1e-10))+12.47393)/16.5,0.,1.);c=clamp((c-.606)*1.2+.606,0.,1.);vec3 a=c*c,b=a*a;c=15.5*b*a-40.14*b*c+31.96*b-6.868*a*c+.4298*a+.1191*c-.00232;
c=mat3(1.127100582,-.141329763,-.141329763,-.110606643,1.157823702,-.110606643,-.016493939,-.016493939,1.251936407)*c;c=pow(max(c,0.),vec3(2.2));return clamp(mat3(1.6605,-.1246,-.0182,-.5876,1.1329,-.1006,-.0728,-.0083,1.1187)*c,0.,1.);}
`;
const PLATE = `uniform sampler2D pT0,pT1,pD0,pD1;uniform mat4 pM0,pM1;uniform vec2 pW,pK;varying vec3 vPw;
// the test looks 2 pixels around, so the soft edge of an object never sticks to the wall behind it
float pLin(float d){return ${(NEAR * FAR).toFixed(4)}/(${FAR.toFixed(4)}-d*${(FAR - NEAR).toFixed(4)});}
vec4 plate(sampler2D T,sampler2D D,mat4 M,float chk){vec4 q=M*vec4(vPw,1.);if(q.w<=0.)return vec4(0.);vec3 s=q.xyz/q.w*.5+.5;
vec2 e=smoothstep(vec2(-.0005),vec2(.02,-.0004),s.xy)*(1.-smoothstep(vec2(.98,1.0004),vec2(1.0005),s.xy));float v=e.x*e.y;if(chk>0.){vec2 o=2.2/vec2(textureSize(D,0));float d=min(textureLod(D,s.xy,0.).r,min(min(textureLod(D,s.xy+o,0.).r,textureLod(D,s.xy-o,0.).r),min(textureLod(D,s.xy+vec2(o.x,-o.y),0.).r,textureLod(D,s.xy+vec2(-o.x,o.y),0.).r)));v*=1.-chk*smoothstep(.014,.034,pLin(s.z)-pLin(d));}
return vec4(pow(textureLod(T,s.xy,0.).rgb,vec3(2.2)),v);}
vec4 plates(){vec4 c=vec4(0.);if(pW.x>0.){c=plate(pT0,pD0,pM0,pK.x);c.a*=pW.x;}if(pW.y>0.){vec4 b=plate(pT1,pD1,pM1,pK.y);b.a*=pW.y;float a=b.a+c.a*(1.-b.a);c=vec4((b.rgb*b.a+c.rgb*c.a*(1.-b.a))/max(a,1e-4),a);}return c;}
`;
// Give a material the film curve, and (on) the projected renders. raw: the shader calls film() itself.
export function finish(m, on, { weight: uw, raw } = {}) {
  const own = { ...u, ...(uw ? { pW: uw } : {}) };
  const head = FILM + (on ? PLATE : ''),
    begin = on ? 'vec4 pC=plates();if(pC.a>.996){gl_FragColor=vec4(pC.rgb,1.);return;}' : '',
    end = raw ? '' : `gl_FragColor.rgb=film(gl_FragColor.rgb);${on ? 'gl_FragColor.rgb=mix(gl_FragColor.rgb,pC.rgb,pC.a);' : ''}`;
  if (m.isShaderMaterial) {
    Object.assign(m.uniforms, own);
    m.fragmentShader = head + m.fragmentShader.replace(/void main\(\)\s*\{/, (x) => x + begin).replace(/\}\s*$/, end + '}');
    if (on)
      m.vertexShader =
        'varying vec3 vPw;' +
        m.vertexShader.replace(/\}\s*$/, 'vPw=(modelMatrix*vec4(position,1.)).xyz;}');
  } else {
    const was = m.onBeforeCompile,
      key = m.customProgramCacheKey.bind(m);
    m.onBeforeCompile = (s, r) => {
      was.call(m, s, r);
      Object.assign(s.uniforms, own);
      s.fragmentShader =
        head +
        s.fragmentShader
          .replace(/void main\(\)\s*\{/, (x) => x + begin)
          .replace('#include <dithering_fragment>', '#include <dithering_fragment>\n' + end);
      if (on)
        s.vertexShader =
          'varying vec3 vPw;\n' +
          s.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\nvPw=(modelMatrix*vec4(transformed,1.)).xyz;');
    };
    const k = (was ? String(was).length : 0) + (on ? 'p' : 'f') + (uw ? 'w' : '');
    m.customProgramCacheKey = () => key() + k;
  }
  m.needsUpdate = true;
}
// One render: where it was taken from, and at which scroll steps it shows (fade in a-b, fade out c-d)
export function plate(r, scene, { pos, tgt, fov, shift, asp, at, bare }, img, hide) {
  const cam = new THREE.PerspectiveCamera(fov, asp, NEAR, FAR);
  cam.position.set(...pos);
  cam.lookAt(...tgt);
  cam.setViewOffset(1000 * asp, 1000, shift[0] * 1000 * asp, -shift[1] * 1000, 1000 * asp, 1000);
  cam.updateMatrixWorld();
  const t = new THREE.Texture(img);
  t.colorSpace = THREE.NoColorSpace;
  t.generateMipmaps = false;
  t.minFilter = THREE.LinearFilter;
  t.needsUpdate = true;
  r.initTexture(t);
  // what that camera saw first, to know which surfaces the render covers
  const h = Math.min(img.height, 1400),
    // only its depth is kept, so the colour side is as small as a target allows
    rt = new THREE.WebGLRenderTarget(Math.round(h * asp), h, { format: THREE.RedFormat });
  rt.depthTexture = new THREE.DepthTexture(rt.width, rt.height, THREE.UnsignedIntType);
  const seen = hide.map((o) => [o, o.visible]);
  hide.forEach((o) => (o.visible = false));
  const w = u.pW.value.clone();
  u.pW.value.set(0, 0);
  r.setRenderTarget(rt);
  r.clear();
  scene.overrideMaterial = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, colorWrite: false });
  r.render(scene, cam);
  scene.overrideMaterial = null;
  r.setRenderTarget(null);
  u.pW.value.copy(w);
  seen.forEach(([o, v]) => (o.visible = v));
  return { t, d: rt.depthTexture, m: cam.projectionMatrix.clone().multiply(cam.matrixWorldInverse), pos: cam.position, at, bare, free: () => (t.dispose(), rt.dispose()) };
}
// Pick the (at most two) renders for this scroll step; the later one lies on top. Returns how much is covered.
export function show(list, p, cam) {
  const on = list
    .map((l) => ({
      l,
      w: THREE.MathUtils.smoothstep(p, l.at[0], l.at[1]) * (1 - THREE.MathUtils.smoothstep(p, l.at[2], l.at[3])),
    }))
    .filter((x) => x.w > 0)
    .slice(-2);
  let all = 0;
  for (const i of [0, 1]) {
    const x = on[i],
      c = i ? 'y' : 'x';
    u.pW.value[c] = x ? x.w : 0;
    // what a render leaves out goes in the last moment of the fade, so it is never half see-through for long
    show.bare[c] = x ? (x.l.bare ? THREE.MathUtils.smoothstep(x.w, 0.86, 1) : x.w) : 0;
    if (!x) {
      u['pT' + i].value = u['pD' + i].value = none;
      continue;
    }
    all = Math.max(all, x.w);
    u['pT' + i].value = x.l.t;
    u['pD' + i].value = x.l.d;
    u['pM' + i].value.copy(x.l.m);
    u.pK.value[c] = THREE.MathUtils.smoothstep(cam.position.distanceTo(x.l.pos), 0.002, 0.03);
  }
  return all;
}
show.w = u.pW.value;
show.bare = new THREE.Vector2();
