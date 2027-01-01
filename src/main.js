import '@fontsource-variable/mona-sans/wdth.css';
import './style.css';
import { PLATES, pose, ramp, CUT, OPEN, WIRE_END, DAY, START, END } from './path.js';
const $ = (s, r = document) => [...r.querySelectorAll(s)],
  root = document.documentElement,
  main = document.querySelector('main');
const TOTAL = END - START,
  part = (at) => (at - START) / TOTAL; // how far down the page a step is
const A = './a/',
  shots = $('.shot').map((e) => ({
    e,
    ch: +e.dataset.ch,
    copy: e.querySelector('.copy'),
    at: +e.dataset.at,
    a: +e.dataset.in,
    b: +e.dataset.out,
  }));
shots.at(-1).b = 99;
const calm = matchMedia('(prefers-reduced-motion: reduce)'),
  q = new URLSearchParams(location.search),
  probe = q.has('probe');
let live = false,
  cur = START,
  goal = START,
  drive = null;
main.style.height = `calc(${TOTAL * 78}vh + 100vh)`;
const span = () => main.offsetHeight - innerHeight,
  scrollP = () => START + Math.min(1, Math.max(0, scrollY / span())) * TOTAL;
function layout() {
  const h = span();
  shots.forEach((s) => {
    s.e.style.top = part(s.at) * h + 'px';
  });
}
// Links inside the page: near ones glide, far ones cut straight there
function go(s, instant) {
  const far = Math.abs(s.at - cur) > 3.2;
  if (far || instant) {
    goal = s.at;
    if (live) jump(s.at);
  }
  scrollTo({ top: part(s.at) * span(), behavior: calm.matches || far || instant ? 'instant' : 'smooth' });
}
$('a[href^="#"]').forEach((a) =>
  a.addEventListener('click', (e) => {
    const t = document.querySelector(a.hash),
      s = shots.find((s) => s.e === t);
    if (!s) return;
    e.preventDefault();
    menu(false);
    go(s);
    history.replaceState(null, '', a.hash);
    if (a.dataset.go) {
      s.copy.tabIndex = -1;
      setTimeout(() => s.copy.focus({ preventScroll: true }), 60);
    }
  }),
);

// Chapter menu
const mB = document.getElementById('menuB'),
  mL = document.getElementById('menuL'),
  mT = document.getElementById('menuT'),
  names = $('a', mL).map((a) => a.lastChild.data);
function menu(on) {
  mL.hidden = !on;
  mB.setAttribute('aria-expanded', on);
  if (on) mL.querySelector('[aria-current]')?.scrollIntoView({ block: 'nearest' });
}
mB.addEventListener('click', () => menu(mL.hidden));
addEventListener('pointerdown', (e) => {
  if (!mL.hidden && !e.target.closest('.menu')) menu(false);
});
document.querySelector('.menu').addEventListener('keydown', (e) => {
  const l = $('a', mL),
    i = l.indexOf(document.activeElement);
  if (e.key === 'Escape' && !mL.hidden) {
    menu(false);
    mB.focus();
  }
  if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
    e.preventDefault();
    if (mL.hidden) menu(true);
    l[(i + (e.key === 'ArrowDown' ? 1 : i < 0 ? 0 : -1) + l.length) % l.length].focus();
  }
});
document.querySelector('.menu').addEventListener('focusout', (e) => {
  if (e.relatedTarget && !e.relatedTarget.closest?.('.menu')) menu(false);
});
let chap = 0;
function chapter() {
  let n = 0;
  shots.forEach((s, i) => {
    if (s.at - 0.6 <= cur) n = i;
  });
  root.classList.toggle('dawn', cur > DAY + 0.3);
  root.classList.toggle('desk', cur < CUT);
  root.classList.toggle('c1', cur < -2.9);
  root.classList.toggle('c2', cur >= -2.9 && cur < 0.4);
  root.classList.toggle('c5', cur > 7.1 && cur < 8.7);
  const c = cur > DAY ? 13 : shots[n].ch;
  if (c === chap) return;
  chap = c;
  mT.textContent = names[c - 1];
  mB.setAttribute('aria-label', `Chapters, now at ${names[c - 1]}`);
  $('a', mL).forEach((a) =>
    +a.dataset.go === c ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'),
  );
}

// Panels: native dialogs, so Escape, focus and the page behind are handled by the browser
let from = null;
const unlock = () => {
  root.classList.remove('lock');
  from?.focus({ preventScroll: true });
  from = null;
};
$('[data-open]').forEach((b) =>
  b.addEventListener('click', () => {
    const d = document.getElementById('d' + b.dataset.open);
    from = b;
    root.classList.add('lock');
    d.showModal();
    d.querySelector('.text').scrollTop = 0;
    d.querySelector('.text').focus({ preventScroll: true });
  }),
);
$('dialog').forEach((d) => {
  d.addEventListener('close', unlock);
  d.addEventListener('click', (e) => {
    if (e.target === d || e.target.closest('.x')) d.close();
  });
});

// Stills: first paint, reduced motion, browsers without WebGL, and while a later chapter is still loading
const stills = document.getElementById('stills'),
  shape = () => (innerWidth < innerHeight ? 'tall' : 'wide');
const still_ = (at) => String(at).replace('.', '_').replace('-', 'n');
let kind = '';
function buildStills() {
  if (kind === shape()) return;
  kind = shape();
  stills.replaceChildren(
    ...shots.map((s) => {
      const m = new Image();
      m.alt = '';
      m.fetchPriority = 'high';
      m.dataset.src = `./stills/${kind}-${still_(s.at)}.jpg`;
      m.style.background = `url(${m.dataset.src.replace('.jpg', '-s.webp')}) center/cover`;
      return m;
    }),
  );
  showStill(true);
}
// tiny blurred previews of every stop arrive before the large files, so a jump never lands on an empty screen
const previews = () =>
  Promise.all(
    [...stills.children].map(
      (m) =>
        new Promise((ok) => {
          const i = new Image();
          i.onload = i.onerror = ok;
          i.src = m.dataset.src.replace('.jpg', '-s.webp');
        }),
    ),
  );
let still = -1;
function showStill(force) {
  let n = 0;
  shots.forEach((s, i) => {
    if (Math.abs(s.at - cur) < Math.abs(shots[n].at - cur)) n = i;
  });
  if (n === still && !force) return;
  still = n;
  [...stills.children].forEach((m, i) => {
    if (i === n && !m.src) m.src = m.dataset.src;
    m.classList.toggle('on', i === n);
  });
}
function copy(p) {
  let best = 0;
  shots.forEach((s, i) => {
    let o;
    if (live) {
      const w = 0.17;
      o = Math.min(i ? ramp(s.a, s.a + w, p) : 1, 1 - ramp(s.b - w, s.b, p));
    } else o = i === still ? 1 : 0;
    if (s.o !== o) {
      s.o = o;
      s.copy.style.opacity = o;
      s.copy.style.visibility = o > 0.01 ? 'visible' : 'hidden';
      s.copy.classList.toggle('on', o > 0.5);
      // no transform once the text has settled, so it is drawn at full sharpness
      if (live) s.copy.style.transform = o === 1 ? '' : `translateY(${((1 - o) * (p < s.at ? 22 : -22)).toFixed(1)}px)`;
    }
    best = Math.max(best, o);
  });
  root.style.setProperty('--scrim', best.toFixed(3));
  chapter();
}
function plain() {
  cur = scrollP();
  showStill();
  copy(cur);
}
let jump = (p) => {
  cur = p;
};
layout();
{
  const s = location.hash && shots.find((s) => s.e.id && '#' + s.e.id === location.hash);
  if (s && !scrollY) scrollTo({ top: part(s.at) * span(), behavior: 'instant' });
}
cur = goal = scrollP();
buildStills();
showStill();
copy(cur);
addEventListener(
  'scroll',
  () => {
    goal = scrollP();
    if (!live) plain();
  },
  { passive: true },
);
let keep = innerWidth;
addEventListener('resize', () => {
  const u = cur;
  layout();
  buildStills();
  if (innerWidth !== keep) {
    keep = innerWidth;
    scrollTo({ top: part(u) * span(), behavior: 'instant' });
  }
  goal = scrollP();
  drive?.size();
  if (!live) plain();
});

const canGL = () => {
  try {
    const g = document.createElement('canvas').getContext('webgl2');
    g?.getExtension('WEBGL_lose_context')?.loseContext();
    return !!g;
  } catch {
    return false;
  }
};
if (!calm.matches && !q.has('still') && canGL())
  start().catch((e) => {
    console.warn('3D scene unavailable, showing stills', e);
    live = false;
    root.classList.remove('live');
    plain();
  });

async function start() {
  const [THREE, { GLTFLoader }, { MeshoptDecoder }, { HDRLoader }, { tex, sunrise }, { desk }, { wire }, { post }, { shrink, shrinkAll, share, settle }] =
    await Promise.all([
      import('three'),
      import('three/addons/loaders/GLTFLoader.js'),
      import('three/addons/libs/meshopt_decoder.module.js'),
      import('three/addons/loaders/HDRLoader.js'),
      import('./common.js'),
      import('./desk.js'),
      import('./wire.js'),
      import('./post.js'),
      import('./memory.js'),
    ]);
  const canvas = document.getElementById('gl');
  // a phone that runs out of graphics memory takes the 3D scene away: carry on with the pictures
  canvas.addEventListener('webglcontextlost', () => {
    live = false;
    root.classList.remove('live', 'wait');
    plain();
  });
  const r = new THREE.WebGLRenderer({
      canvas,
      antialias: false,
      alpha: false,
      powerPreference: 'high-performance',
      stencil: false,
      depth: false,
    });
  r.toneMapping = THREE.NoToneMapping;
  r.info.autoReset = false;
  if (probe) r.debug.checkShaderErrors = true;
  const gl = new GLTFLoader();
  gl.setMeshoptDecoder(MeshoptDecoder);
  const load = (f) => gl.loadAsync(A + f),
    hdr = (f) => new HDRLoader().loadAsync(A + f),
    pm = new THREE.PMREMGenerator(r),
    json = (f) => fetch(A + f).then((x) => x.json());
  const lite = innerWidth < 700,
    lmap = async (f) => {
      const t = await tex(A + f + '.webp', { flip: false });
      if (lite) await shrink(t.source, 1024);
      return t;
    },
    env = (t) => {
      t.mapping = THREE.EquirectangularReflectionMapping;
      const e = pm.fromEquirectangular(t).texture;
      t.dispose();
      return e;
    };
  const img = (u) =>
      new Promise((ok, no) => {
        const i = new Image();
        i.onload = () => ok(i);
        i.onerror = no;
        i.src = A + u;
      }),
    sets = ['desk', 'room', 'trim', 'near', 'far', 'plants', 'keys', 'shelf'],
    sites = [
      'stridewell',
      'medaimart',
      'proctord-docs',
    ],
    maps = async (p) => Object.fromEntries(await Promise.all(sets.map(async (k) => [k, await lmap(p + k)])));
  // renders for the resting views: one set for wide windows, one for tall ones
  const upright = innerWidth < innerHeight,
    plates = PLATES[upright ? 'tall' : 'wide'],
    plateFile = (n) => `plate-${n}${upright ? '-t' : ''}.webp`;
  const [scale, g1, e1, e2, city, lm, scr, pics, , first] = await Promise.all([
    json('scale.json'),
    load('desk.glb'),
    hdr('env_desk.hdr'),
    hdr('env_shelf.hdr'),
    tex(A + 'city.webp', { flip: true, rep: true }),
    maps('lm_'),
    img('screen.webp'),
    Promise.all(sites.map((f) => img(`site-${f}${lite ? '-m' : ''}.webp`))),
    document.fonts.load('700 40px "Mona Sans Variable"'),
    img(plateFile('open')).catch(() => null),
  ]);
  if (lite) await shrinkAll(g1.scene);
  const D = await desk({ gltf: g1, env: env(e1), shelfEnv: env(e2), scale, city, lm, screen: scr, sites: pics, lite }),
    W = wire();
  let R = null,
    bayB = false,
    day = false;
  const P = post(r),
    cam = new THREE.PerspectiveCamera(33, 1, 0.01, 40),
    wcam = new THREE.PerspectiveCamera(74, 1, 0.03, 80),
    scam = new THREE.PerspectiveCamera(46, 1, 0.03, 40);
  W.scene.background = null;
  r.setClearColor(0x000000, 1);
  let w = 0,
    h = 0,
    full = 1, // pixels per CSS pixel at full size
    view = 1, // share of full size the scene is drawn at right now
    small = false,
    blink = 0;
  const v = new THREE.Vector3();
  const zoom = (k) => {
    view = k;
    R?.view(...P.view(k));
  };
  const size = () => {
    const cw = document.documentElement.clientWidth,
      ch = canvas.clientHeight || innerHeight,
      dpr = devicePixelRatio || 1,
      // phone screens are dense and held close, so they get more pixels
      k = cw < 700 ? Math.min(dpr, 2.25) : Math.min(dpr, 1.25);
    full = k;
    small = cw < 700;
    r.setPixelRatio(1);
    w = Math.round(cw * k);
    h = Math.round(ch * k);
    r.setSize(w, h, false);
    P.size(w, h);
    R?.size(w, h);
    zoom(view);
    for (const c of [cam, wcam, scam]) c.aspect = w / h;
    wcam.updateProjectionMatrix();
  };
  const place = (c, a) => {
    c.position.set(a[0], a[1], a[2]);
    v.set(a[3], a[4], a[5]);
    c.fov = a[6];
    c.lookAt(v);
    c.setViewOffset(w, h, a[7] * w, -a[8] * h, w, h);
    c.updateMatrixWorld();
    return a;
  };
  const sBg = new THREE.Color(0.1, 0.15, 0.24),
    press = (p) => ramp(7.68, 7.82, p) * (1 - ramp(8.2, 8.34, p));
  // what has to be in memory before a step can be shown
  const can = (u) => u < OPEN - 0.05 || (u < 32.9 ? !!R : u < DAY ? !!R && bayB : day);
  let last = null;
  const draw = (p, t, moving = false) => {
    r.info.reset();
    const asp = w / h;
    let o;
    P.smooth(small || (p > WIRE_END && p < DAY) ? 2 : 4);
    P.draft(moving && p >= CUT && p < DAY);
    if (p < CUT || p >= DAY) {
      const am = p >= DAY,
        a = place(cam, pose(am ? 'day' : 'desk', p, asp));
      // the wall socket sits right beside the light strip, so the eye closes down a little on the way in
      D.update(p, t, cam, press(p), am, am ? 1 : 1 - 0.55 * ramp(8.6, 9.5, p));
      r.setRenderTarget(P.main);
      r.setClearColor(0x05080f, 1);
      r.clear();
      r.render(D.scene, cam);
      o = {
        near: 0.01,
        far: 40,
        focus: a[9],
        blur: a[10],
        // on the desk only what lies behind the subject may soften, and nothing does where there is something to read
        front: p > 8.9 && !am ? 1 : 0,
        agx: 1,
        dark: am ? 0 : ramp(10.08, CUT, p),
        warm: am ? 0.6 * (1 - ramp(DAY, DAY + 0.22, p)) : 0,
        t,
      };
      last = a;
    } else {
      const wireOn = p < WIRE_END,
        open = R && p > OPEN;
      let a;
      if (open) {
        a = place(scam, pose('room', p, asp));
        R.update(p, t, scam);
        R.reflect(r, scam);
        r.setRenderTarget(P.main);
        r.setClearColor(0x03060c, 1);
        r.clear();
        r.render(R.scene, scam);
        last = a;
      }
      if (wireOn) {
        const k = (p - CUT) / (WIRE_END - CUT),
          q = ramp(0, 0.06, k) * (1 - ramp(0.88, 0.95, k));
        W.update(k, t, wcam);
        wcam.fov = asp < 1 ? 92 : 74;
        wcam.setViewOffset(w, h, asp < 1 ? 0 : -0.15 * q * w, asp < 1 ? 0.2 * q * h : 0, w, h);
        wcam.updateMatrixWorld();
        r.setRenderTarget(P.main);
        if (open) {
          r.autoClear = false;
          r.clearDepth();
        } else {
          r.setClearColor(sBg, 1);
          r.clear();
          r.autoClear = false;
        }
        r.render(W.scene, wcam);
        r.autoClear = true;
        if (!open) last = [...wcam.position.toArray(), k];
      }
      o = wireOn
        ? { near: 0.03, far: 80, focus: 2.9, blur: 0.13, glow: 0.5, ex: 1.3, dark: 1 - ramp(CUT, CUT + 0.15, p), t }
        : {
            near: 0.03,
            far: 40,
            focus: a[9],
            blur: a[10],
            glow: 0.42,
            ex: 1.25,
            dark: 0,
            warm: 0.6 * ramp(DAY - 0.22, DAY - 0.02, p),
            t,
          };
    }
    // at phone size the lens blur only makes things look out of focus, and skipping it pays for the extra pixels
    if (small) o.blur = 0;
    o.dark = Math.max(o.dark, blink);
    P.run(o);
  };
  size();
  drive = { size };
  const warm = async (s, c) => {
    r.setRenderTarget(P.main);
    if (r.compileAsync) await r.compileAsync(s, c);
  };
  D.screens.forEach((t) => {
    r.initTexture(t);
    if (t.image.getContext) t.image.width = t.image.height = 0;
  });
  settle(r, D.scene);
  const held = { open: first && D.rest(r, plates.open, first) };
  // the other renders load as their stop comes near; until then, or if one fails, the baked light shows.
  // once a stop is well behind or ahead, its render is let go again
  const near = (p) => {
      for (const n in plates) {
        const [a, , , d] = plates[n].at;
        if (n in held && typeof held[n] === 'function' && (p < a - 4.5 || p > d + 3)) {
          held[n]();
          delete held[n];
        }
        if (n in held || p < a - 3.5 || p > d + 1.5 || (plates[n].day && !day)) continue;
        held[n] = null;
        ready.push(
          img(plateFile(n))
            .then((i) => i.decode().then(() => (held[n] = D.rest(r, plates[n], i))))
            .catch(() => console.warn('no render for', n)),
        );
      }
    },
    ready = [];
  await warm(D.scene, cam);
  draw(Math.min(cur, 10), 0);
  // the later places load in the background, in the order you reach them (or the one you jumped to first)
  const partRoom = async () => {
    const [{ room }, data, hall, racks, a, e, ...l] = await Promise.all([
      import('./room.js'),
      json('room.json'),
      load('hall.glb'),
      load('racks.glb'),
      load('bay_a.glb'),
      hdr('env_room.hdr'),
      ...['lm_hall', 'lm_floor', 'lm_bay_a', 0, 1, 2, 3, 4, 5].map((k, i) => lmap(i < 3 ? k : 'lm_rack' + k)),
    ]);
    share(racks.scene, a.scene);
    if (lite) for (const g of [hall, racks, a]) await shrinkAll(g.scene);
    const x = room({ hall, racks, env: env(e), scale, lm: { hall: l[0], floor: l[1], racks: l.slice(3) }, data });
    x.addBay(a, l[2], 'lm_bay_a');
    x.size(w, h);
    x.view(...P.view(view));
    settle(r, x.scene);
    await warm(x.scene, scam);
    R = x;
  };
  const partB = async () => {
    const [g, l] = await Promise.all([load('bay_b.glb'), lmap('lm_bay_b')]);
    while (!R) await new Promise((f) => setTimeout(f, 60));
    if (lite) await shrinkAll(g.scene);
    R.addBay(g, l, 'lm_bay_b');
    settle(r, g.scene);
    await warm(R.scene, scam);
    bayB = true;
  };
  const partDay = async () => {
    const [l, e, dawn] = await Promise.all([maps('day_'), hdr('env_day.hdr'), sunrise()]);
    D.morning({ lm: l, env: env(e), dawn });
    for (const k in l) r.initTexture(l[k]);
    r.initTexture(dawn);
    day = true;
  };
  live = true;
  root.classList.add('live');
  copy(cur);
  if (!can(cur)) root.classList.add('wait');
  const later = (async () => {
    await previews();
    const o = cur >= DAY ? [partDay, partRoom, partB] : [partRoom, partB, partDay];
    for (const f of o) await f();
    pm.dispose();
  })();
  jump = (p) => {
    cur = p;
    blink = 1;
  };
  let then = 0,
    slow = 0,
    fast = 0,
    low = 1,
    moved = 0,
    drawn = 0,
    loading = true,
    hold = false,
    t = 0;
  const lock = q.has('lock') || probe;
  const tick = (now) => {
    if (live) requestAnimationFrame(tick);
    if (hold) return;
    const dt = Math.min(0.1, (now - then) / 1000 || 0.016),
      raw = now - then;
    then = now;
    t += dt;
    cur += (goal - cur) * (1 - Math.exp(-dt * 5.2));
    if (Math.abs(goal - cur) < 1e-4) cur = goal;
    blink = Math.max(0, blink - dt * 2.4);
    // full size whenever the picture is at rest; only while the camera moves may a slow graphics chip draw fewer pixels
    if (Math.abs(goal - cur) > 0.012 || blink > 0) moved = now;
    const moving = now - moved < 150,
      want = moving ? low : 1;
    if (view !== want) zoom(want > view ? Math.min(want, view + dt * 1.6) : Math.max(want, view - dt * 1.6));
    // at rest only the rain, steam and cursor move, and 30 frames a second is plenty for them
    if (!lock && !moving && view === 1 && cur === goal && (cur < CUT || cur >= DAY) && now - drawn < 30) return;
    drawn = now;
    const ok = can(cur);
    near(cur);
    root.classList.toggle('wait', !ok);
    if (ok) draw(cur, t, moving);
    else showStill();
    copy(cur);
    // while moving, drop a step when frames run long and climb back when they don't
    // (single long frames while chapters are still loading don't count)
    if (!lock && ok && moving && document.visibilityState === 'visible' && raw < (loading ? 60 : 400)) {
      const floor = small ? Math.min(1, 1.5 / full) : 0.8;
      slow = raw > 27 ? slow + 1 : Math.max(0, slow - 0.5);
      fast = raw < 20 ? fast + 1 : Math.max(0, fast - 2);
      if (slow > 10) {
        slow = fast = 0;
        low = Math.max(floor, low - 0.07);
      } else if (fast > 120) {
        fast = 0;
        low = Math.min(1, low + 0.07);
      }
    }
  };
  requestAnimationFrame(tick);
  later
    .catch((e) => console.warn('a later chapter failed to load, its picture stays', e))
    .finally(() => (loading = false));
  if (probe)
    window.__nd = {
      ready: later,
      r,
      THREE,
      D,
      W,
      get R() {
        return R;
      },
      cams: { cam, wcam, scam },
      at(p, tt = 3.4, moving = false) {
        hold = true;
        cur = goal = p;
        root.classList.remove('wait');
        near(p);
        draw(p, tt, moving);
        copy(p);
        chapter();
        return last;
      },
      plates: () => Promise.all(ready),
      pose: () => last,
      cur: () => cur,
      resume() {
        hold = false;
        then = performance.now();
      },
      scale: zoom,
      dims: () => [Math.round(w * view), Math.round(h * view)],
      sync() {
        const g = r.getContext(),
          b = new Uint8Array(4);
        g.bindFramebuffer(g.FRAMEBUFFER, null);
        g.readPixels(0, 0, 1, 1, g.RGBA, g.UNSIGNED_BYTE, b);
      },
      info: () => ({ calls: r.info.render.calls, tris: r.info.render.triangles }),
    };
}
