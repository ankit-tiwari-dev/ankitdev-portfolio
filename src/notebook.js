import * as THREE from 'three';
import { ramp } from './path.js';
// The notebook: a cover and two loose sheets that turn as you scroll, drawn in ink on one picture.
const W = 0.148,
  H = 0.208,
  N = 26,
  PW = 680,
  PH = 960;
const INK = '#1c3a78',
  RED = '#c2541c',
  F = (s, w = 700, e = 'expanded') => `${e === 'expanded' ? '' : ''}${w} ${s}px "Mona Sans Variable",sans-serif`;
function art(k) {
  const c = document.createElement('canvas');
  c.width = PW * 4 * k;
  c.height = PH * 2 * k;
  const x = c.getContext('2d');
  x.scale(k, k);
  x.lineCap = x.lineJoin = 'round';
  const pen = (w = 7, col = INK) => {
    x.lineWidth = w;
    x.strokeStyle = col;
    x.fillStyle = col;
  };
  const L = (...p) => {
      x.beginPath();
      p.forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b)));
      x.stroke();
    },
    C = (a, b, r, s = 0, e = 7) => {
      x.beginPath();
      x.arc(a, b, r, s, e);
      x.stroke();
    },
    R = (a, b, w, h, r = 8) => {
      x.beginPath();
      x.roundRect(a, b, w, h, r);
      x.stroke();
    };
  const wrap = (t, X, Y, w, lh) => {
    let l = '';
    for (const k of t.split(' ')) {
      const n = l ? l + ' ' + k : k;
      if (x.measureText(n).width > w) {
        x.fillText(l, X, Y);
        Y += lh;
        l = k;
      } else l = n;
    }
    x.fillText(l, X, Y);
  };
  const page = (i, year, text, draw) => {
    x.save();
    x.translate((i % 4) * PW, (i >> 2) * PH);
    x.fillStyle = '#f4ecd9';
    x.fillRect(0, 0, PW, PH);
    x.fillStyle = 'rgba(70,96,150,.17)';
    for (let k = 0; k < 15; k++) x.fillRect(0, 150 + k * 54, PW, 2);
    if (year) {
      let s = 104;
      x.fillStyle = INK;
      do x.font = F(s--, 780);
      while (x.measureText(year).width > PW - 120);
      x.textBaseline = 'alphabetic';
      x.fillText(year, 60, 146);
      pen(8, '#e5a32f');
      x.beginPath();
      x.moveTo(62, 176);
      x.bezierCurveTo(200, 166, 330, 188, 430, 172);
      x.stroke();
      x.save();
      x.translate(PW / 2, 452);
      draw();
      x.restore();
      x.fillStyle = '#23304a';
      x.font = F(47, 600);
      wrap(text, 60, 760, PW - 116, 60);
    }
    x.restore();
  };
  page(0, '2023', 'Started my BCA at BMCCA, Surat', () => {
    pen(8);
    L([-210, 190], [210, 190]);
    R(-170, 10, 340, 180, 4);
    L([-200, 10], [0, -110], [200, 10], [-200, 10]);
    for (const a of [-120, -60, 60, 120]) {
      L([a, 40], [a, 190]);
    }
    R(-26, 90, 52, 100, 4);
    C(0, -38, 22);
    L([0, -110], [0, -190]);
    pen(8, RED);
    x.beginPath();
    x.moveTo(0, -190);
    x.lineTo(74, -168);
    x.lineTo(0, -146);
    x.stroke();
  });
  page(1, '2024 – 2025', 'Three competition places and the Dean’s List', () => {
    pen(9);
    x.beginPath();
    x.moveTo(-96, -170);
    x.lineTo(96, -170);
    x.bezierCurveTo(96, -20, 50, 30, 0, 36);
    x.bezierCurveTo(-50, 30, -96, -20, -96, -170);
    x.stroke();
    C(-112, -104, 46, 1.2, 4.9);
    C(112, -104, 46, -1.75, 1.95);
    L([0, 36], [0, 96]);
    L([-60, 96], [60, 96], [74, 150], [-74, 150], [-60, 96]);
    x.font = F(104, 800);
    x.textAlign = 'center';
    x.fillText('1', 0, -44);
    pen(8, RED);
    for (const [a, n] of [
      [-210, '2'],
      [210, '3'],
    ]) {
      C(a, 90, 50);
      L([a - 24, 46], [a - 44, -30]);
      L([a + 24, 46], [a + 44, -30]);
      x.font = F(62, 800);
      x.fillText(n, a, 112);
    }
    x.textAlign = 'left';
  });
  page(2, '2025', 'First versions of MedAImart and Stridewell', () => {
    pen(8);
    R(-250, -40, 210, 190, 14);
    L([-250, 10], [-40, 10]);
    pen(16, RED);
    L([-145, 42], [-145, 122]);
    L([-185, 82], [-105, 82]);
    pen(8);
    R(-200, -90, 110, 50, 8);
    L([30, 150], [140, -120], [190, -30], [214, -70], [290, 150], [30, 150]);
    L([108, -42], [134, -22], [150, -52], [174, -36], [186, -38]);
    pen(7, RED);
    x.setLineDash([4, 16]);
    x.beginPath();
    x.moveTo(70, 146);
    x.bezierCurveTo(260, 110, 60, 50, 150, 6);
    x.bezierCurveTo(190, -20, 130, -60, 140, -112);
    x.stroke();
    x.setLineDash([]);
    L([140, -120], [140, -176], [182, -160], [140, -146]);
  });
  page(3, 'Apr 2026', 'Finished my BCA, GPA 8.09 / 10', () => {
    pen(9);
    L([-190, -70], [0, -150], [190, -70], [0, 10], [-190, -70]);
    x.beginPath();
    x.moveTo(-110, -32);
    x.lineTo(-110, 60);
    x.bezierCurveTo(-60, 110, 60, 110, 110, 60);
    x.lineTo(110, -32);
    x.stroke();
    pen(8, RED);
    L([0, -70], [170, -40], [170, 70]);
    L([150, 130], [170, 70], [190, 130]);
    L([160, 134], [170, 74], [180, 134]);
    pen(8);
    x.beginPath();
    x.ellipse(-150, 158, 20, 30, 0, 0, 7);
    x.stroke();
    L([-150, 128], [90, 128]);
    L([-150, 188], [90, 188]);
    x.beginPath();
    x.ellipse(90, 158, 20, 30, 0, -1.57, 1.57);
    x.stroke();
  });
  page(4, 'Jul – Dec 2026', 'Backend Engineer Intern at TestDino', () => {
    pen(8);
    R(-130, -190, 260, 370, 12);
    for (let k = 0; k < 5; k++) {
      R(-106, -168 + k * 68, 212, 52, 6);
      C(-80, -142 + k * 68, 8);
      L([-50, -142 + k * 68], [30, -142 + k * 68]);
    }
    pen(9, RED);
    for (let k = 0; k < 5; k++) {
      x.beginPath();
      x.arc(76, -142 + k * 68, 9, 0, 7);
      x.fill();
    }
    x.beginPath();
    x.moveTo(-280, 20);
    x.bezierCurveTo(-220, -60, -190, 60, -130, -6);
    x.stroke();
    x.beginPath();
    x.moveTo(130, -6);
    x.bezierCurveTo(190, 60, 220, -60, 280, 20);
    x.stroke();
  });
  page(5, 'Dec 2026', 'Released Proctord 0.4, my open-source project, on npm', () => {
    pen(9);
    x.beginPath();
    x.moveTo(0, -190);
    x.bezierCurveTo(60, -140, 110, -134, 160, -134);
    x.bezierCurveTo(166, 20, 110, 110, 0, 160);
    x.bezierCurveTo(-110, 110, -166, 20, -160, -134);
    x.bezierCurveTo(-110, -134, -60, -140, 0, -190);
    x.stroke();
    pen(20, RED);
    L([-72, -20], [-16, 40], [84, -78]);
  });
  // outside of the cover
  x.save();
  x.translate(2 * PW, PH);
  x.fillStyle = '#1b3157';
  x.fillRect(0, 0, PW, PH);
  x.fillStyle = '#16294a';
  x.fillRect(0, 0, 60, PH);
  x.fillStyle = '#f0e6cd';
  x.beginPath();
  x.roundRect(170, 210, 400, 220, 10);
  x.fill();
  x.fillStyle = INK;
  x.font = F(56, 760);
  x.textAlign = 'center';
  x.fillText('Ankit Tiwari', 370, 308);
  x.font = F(36, 560);
  x.fillText('2023 – 2026', 370, 372);
  x.restore();
  x.save();
  x.translate(3 * PW, PH);
  x.fillStyle = '#e9dfc8';
  x.fillRect(0, 0, PW, PH);
  x.restore();
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.flipY = false;
  t.anisotropy = 12;
  return t;
}
// Lit to match the baked desk around it: warm light from above, rain light from the left, the monitor
export const lit = (map, extra = '') =>
  new THREE.ShaderMaterial({
    side: THREE.DoubleSide,
    uniforms: { m: { value: map }, day: { value: 0 } },
    vertexShader: `attribute vec4 cell;varying vec2 u;varying vec3 n,w;varying vec4 c;void main(){u=uv;c=cell;w=(modelMatrix*vec4(position,1.)).xyz;n=mat3(modelMatrix)*normal;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
    fragmentShader: `uniform sampler2D m;uniform float day;varying vec2 u;varying vec3 n,w;varying vec4 c;void main(){vec3 N=normalize(n);bool f=gl_FrontFacing;if(!f)N=-N;float k=f?c.x:c.y;vec2 q=vec2(f?u.x:1.-u.x,1.-u.y);vec3 a=texture2D(m,(vec2(mod(k,4.),floor(k/4.))+vec2(.004)+q*.992)/vec2(4.,2.)).rgb;
    vec3 L=vec3(.35,2.75,1.15)-w;float d=dot(L,L);L/=sqrt(d);float l=max(dot(N,L)*.85+.15,0.)*3.6/d;vec3 win=vec3(.030,.045,.085)*(.55+.45*N.y-.45*N.x);vec3 mon=vec3(.16,.19,.24)*max(dot(N,normalize(vec3(.27,1.165,.30)-w)),0.)*.35;
    vec3 I=mix(vec3(1.,.68,.42)*l*.42+win+mon+vec3(.060,.042,.030),vec3(.36,.33,.34)+vec3(1.,.66,.42)*max(dot(N,normalize(vec3(-.80,.30,.45))),0.)*.9,day);float sp=smoothstep(0.,.10,f?u.x:1.-u.x);I*=mix(.62,1.,sp);${extra}gl_FragColor=vec4(a*I,1.);}`,
  });
export function notebook(lite) {
  const group = new THREE.Group();
  group.position.set(-0.72, 0.745, 0.6);
  group.rotation.y = (8 * Math.PI) / 180;
  const map = art(lite ? 0.75 : 1),
    m = lit(map),
    flat = (w, h, y, cells, x0 = 0) => {
      const g = new THREE.PlaneGeometry(w, h, N, 1);
      g.rotateX(-Math.PI / 2);
      g.translate(w / 2 + x0, y, 0);
      const a = new Float32Array(g.attributes.position.count * 4);
      for (let i = 0; i < a.length; i += 4) ((a[i] = cells[0]), (a[i + 1] = cells[1]));
      g.setAttribute('cell', new THREE.BufferAttribute(a, 4));
      return g;
    };
  // solid parts: covers and the two stacks of paper
  const sm = (c) => {
      const q = document.createElement('canvas');
      q.width = q.height = 8;
      const x = q.getContext('2d');
      x.fillStyle = c;
      x.fillRect(0, 0, 8, 8);
      const t = new THREE.CanvasTexture(q);
      t.colorSpace = THREE.SRGBColorSpace;
      return lit(t);
    },
    navy = sm('#1b3157'),
    paper = sm('#e7dcc3');
  const box = (w, h, d, mat) => {
    const g = new THREE.BoxGeometry(w, h, d);
    g.setAttribute('cell', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 4), 4));
    const o = new THREE.Mesh(g, mat);
    group.add(o);
    return o;
  };
  const back = box(W + 0.005, 0.0022, H + 0.008, navy);
  back.position.set(W / 2 + 0.002, 0.0011, 0);
  const spine = box(0.004, 0.016, H + 0.008, navy);
  spine.position.set(-0.001, 0.008, 0);
  const rs = box(W, 0.012, H, paper),
    ls = box(W, 0.002, H, paper);
  const rTop = new THREE.Mesh(flat(W, H, 0, [5, 5]), m);
  group.add(rTop);
  // soft shadow under the left half while it is open
  const sh = new THREE.Mesh(
    new THREE.PlaneGeometry(0.27, 0.33),
    new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: { o: { value: 0 } },
      vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:
        'uniform float o;varying vec2 u;void main(){vec2 d=max(abs(u-.5)-vec2(.27,.31),0.);float a=smoothstep(.20,0.,length(d));gl_FragColor=vec4(.006,.007,.012,a*a*.72*o);}',
    }),
  );
  sh.rotation.x = -Math.PI / 2;
  sh.position.set(-0.088, 0.0006, 0.006);
  group.add(sh);
  // glued: the sheet stuck to the inside of the cover, so it stays as straight as the cover until both lie flat
  const leaf = (cells, stiff, w = W, h = H, glued = false) => {
    const o = new THREE.Mesh(flat(w, h, 0, cells), m);
    o.frustumCulled = false;
    group.add(o);
    const P = o.geometry.attributes.position,
      Q = o.geometry.attributes.normal;
    o.geometry.attributes.position.usage = Q.usage = THREE.DynamicDrawUsage;
    let old = -1;
    return (k, y0, y1, lift = 1, x0 = 0) => {
      if (k + lift * 9 === old) return;
      old = k + lift * 9;
      const a = Math.PI * k,
        arc = Math.sin(a) * (1 - stiff),
        ds = w / N,
        base = y0 + (y1 - y0) * k;
      let X = x0,
        Y = base;
      for (let i = 0; i <= N; i++) {
        const s = i / N,
          th = glued
            ? a - 0.15 * ramp(0.85, 1, k) * Math.exp(-s * 7)
            : a +
              arc * 1.15 * (0.35 - s) * (k < 0.5 ? 1 : 0.8) +
              0.32 * lift * (1 - stiff) * Math.exp(-s * 7) * (k < 0.5 ? 1 - 2 * k : -(2 * k - 1));
        if (i) {
          X += Math.cos(th) * ds;
          Y += Math.sin(th) * ds;
        }
        for (const j of [i, i + N + 1]) {
          P.setX(j, X);
          P.setY(j, Y);
          Q.setXYZ(j, -Math.sin(th), Math.cos(th), 0);
        }
      }
      P.needsUpdate = Q.needsUpdate = true;
    };
  };
  const cover = leaf([6, 7], 1, W + 0.005, H + 0.008),
    A = leaf([7, 0], 1, W, H, true),
    Bb = leaf([1, 2], 0.1),
    Cc = leaf([3, 4], 0.1);
  let was = -1;
  return {
    group,
    map,
    mats: [m, navy, paper],
    update(u) {
      if (u > 7.5 && was > 7.5) return;
      // it closes in order, last sheet first, so nothing passes through anything
      const o = ramp(0.95, 1.75, u) * (1 - ramp(7.05, 7.4, u)),
        b = ramp(2.45, 2.95, u) * (1 - ramp(6.85, 7.08, u)),
        c = ramp(3.5, 4.05, u) * (1 - ramp(6.8, 7, u)),
        // distance from the cover to the sheet on its inner side, measured square to the cover
        gap = 0.001 + 0.0024 * o,
        y = 0.0168 - 0.0156 * o - gap * Math.cos(Math.PI * o);
      was = u;
      cover(o, 0.0168, 0.0012);
      A(o, y, y, o, gap * Math.sin(Math.PI * o));
      Bb(b, 0.0152, 0.0054, o);
      Cc(c, 0.0146, 0.0062, o);
      rs.position.set(W / 2, 0.0022 + 0.006, 0);
      rs.scale.y = 1;
      rTop.position.y = 0.0144;
      ls.position.set(-W / 2, 0.0032, 0);
      ls.visible = o > 0.98;
      sh.material.uniforms.o.value = o * o;
    },
  };
}
