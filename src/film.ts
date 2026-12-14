import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { trailerTitles } from './content';

gsap.registerPlugin(ScrollTrigger);

const motionAllowed = () =>
  document.documentElement.classList.contains('motion') &&
  !window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** A pie wedge from 12 o'clock covering p (0..1) of the leader circle. */
function arc(p: number) {
  if (p <= 0) return '';
  const q = Math.min(p, 0.9999);
  const a = q * Math.PI * 2, r = 190, cx = 200, cy = 200;
  const x = cx + r * Math.sin(a), y = cy - r * Math.cos(a);
  return `M${cx} ${cy} L${cx} ${cy - r} A${r} ${r} 0 ${q > 0.5 ? 1 : 0} 1 ${x} ${y} Z`;
}

/** Shows one subtitle line at a time at the given timeline positions. */
function subtitles(tl: gsap.core.Timeline, selector: string, positions: number[]) {
  const items = gsap.utils.toArray<HTMLElement>(selector);
  items.forEach((li, i) => {
    tl.to(li, { opacity: 1, y: 0, duration: 0.15 }, positions[i]);
    if (i < items.length - 1) tl.to(li, { opacity: 0, duration: 0.1 }, positions[i + 1] - 0.1);
  });
}

/**
 * Plays the page as a film: countdown leader, title reveal, a looping trailer,
 * then pinned, scroll-scrubbed scenes. Returns a cleanup that undoes everything.
 * With reduced motion the page stays static and fully readable.
 */
export function runFilm(root: HTMLElement): () => void {
  if (!motionAllowed()) {
    document.documentElement.classList.remove('motion');
    return () => {};
  }

  const lenis = new Lenis({ lerp: 0.09 });
  const raf = (t: number) => lenis.raf(t * 1000);
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add(raf);
  gsap.ticker.lagSmoothing(0);

  const listeners: [EventTarget, string, EventListener][] = [];
  const on = (target: EventTarget, type: string, fn: EventListener, opts?: AddEventListenerOptions) => {
    target.addEventListener(type, fn, opts);
    listeners.push([target, type, fn]);
  };

  const ctx = gsap.context(() => {
    const q = <T extends Element = HTMLElement>(sel: string) => root.querySelector<T>(sel)!;

    /* ---------- hero trailer: a looping preview of the three scenes ---------- */
    const shots = gsap.utils.toArray<HTMLElement>('.shot');
    const nowtitle = q('#nowtitle');
    const show = (i: number) => () => {
      gsap.to(shots, { opacity: (k: number) => (k === i ? 1 : 0), duration: 0.45 });
      nowtitle.textContent = trailerTitles[i];
    };
    const tlines = gsap.utils.toArray<HTMLElement>('.mini-term .tl');
    const trailer = gsap
      .timeline({ paused: true, repeat: -1 })
      .call(show(0))
      .set('#tpk', { attr: { cx: 55, cy: 85 }, opacity: 1 })
      .set('#tpk2', { attr: { cx: 270, cy: 85 }, opacity: 0 })
      .to('#tpk', { attr: { cx: 160 }, duration: 0.6, ease: 'power1.inOut' }, 0.3)
      .to('#tpk', { attr: { cx: 270 }, duration: 0.6, ease: 'power1.inOut' })
      .set('#tpk2', { opacity: 1 })
      .to('#tpk', { keyframes: [{ attr: { cx: 325, cy: 60 }, duration: 0.3 }, { attr: { cx: 368, cy: 42 }, duration: 0.3 }] }, '+=.2')
      .to('#tpk2', { keyframes: [{ attr: { cx: 325, cy: 110 }, duration: 0.3 }, { attr: { cx: 368, cy: 128 }, duration: 0.3 }] }, '<')
      .to(['#tpk', '#tpk2'], { attr: { r: 16 }, opacity: 0, duration: 0.35 })
      .call(show(1), undefined, '+=.4')
      .set(tlines, { opacity: 0 })
      .addLabel('term', '+=.3')
      .to(tlines, { opacity: 1, duration: 0.05, stagger: 0.35 }, 'term');
    tlines.forEach((ln, i) => {
      if (ln.classList.contains('tb'))
        trailer.to('#tflash', { opacity: 1, duration: 0.06, yoyo: true, repeat: 1 }, `term+=${i * 0.35 + 0.02}`);
    });
    trailer
      .to({}, { duration: 1 })
      .call(show(2))
      .fromTo('#timg', { scale: 1, xPercent: 0 }, { scale: 1.18, xPercent: -6, duration: 3.4, ease: 'none' })
      .to({}, { duration: 0.2 });

    /* ---------- title reveal, played when the leader ends ---------- */
    const intro = gsap
      .timeline({ paused: true, defaults: { ease: 'power3.out' } })
      .fromTo('.beam', { opacity: 0 }, {
        keyframes: [{ opacity: 0.6, duration: 0.15 }, { opacity: 0.15, duration: 0.1 }, { opacity: 0.8, duration: 0.1 },
          { opacity: 0.3, duration: 0.08 }, { opacity: 1, duration: 0.5 }],
      }, 0)
      .from('#hero .presents', { y: 20, opacity: 0, duration: 0.8 }, 0.2)
      .from('.name .first', { yPercent: 60, opacity: 0, filter: 'blur(10px)', duration: 1.1 }, 0.3)
      .from('.name .last', { yPercent: 60, opacity: 0, filter: 'blur(10px)', duration: 1.1 }, 0.45)
      .from(['#hero .logline', '#hero .actions'], { y: 24, opacity: 0, duration: 0.9, stagger: 0.1 }, 0.8)
      .from('.scroll-cue', { opacity: 0, duration: 0.6 }, 1.4)
      .from('.trailer', { opacity: 0, x: 60, rotationY: -12, duration: 1.3, onComplete: () => void trailer.play() }, 0.5);

    /* ---------- film leader: 3, 2, 1 ---------- */
    const leader = q('#leader');
    const sweep = q<SVGPathElement>('#sweep');
    const count = q<SVGTextElement>('#count');
    const st = { p: 0 };
    lenis.stop();
    document.body.style.overflow = 'hidden';
    const leaderTl = gsap.timeline();
    [3, 2, 1].forEach((n) => {
      leaderTl
        .call(() => { count.textContent = String(n); })
        .fromTo(st, { p: 0 }, { p: 1, duration: 0.7, ease: 'none', onUpdate: () => sweep.setAttribute('d', arc(st.p)) });
    });
    let ended = false;
    const endLeader = () => {
      if (ended) return;
      ended = true;
      leaderTl.kill();
      gsap.to('#flash', { opacity: 0.9, duration: 0.06, yoyo: true, repeat: 1 });
      gsap.to(leader, { autoAlpha: 0, duration: 0.35, delay: 0.08, onComplete: () => { leader.style.display = 'none'; } });
      document.body.style.overflow = '';
      lenis.start();
      intro.play();
    };
    leaderTl.eventCallback('onComplete', endLeader);
    on(leader, 'click', endLeader);
    on(window, 'wheel', endLeader, { once: true, passive: true });
    on(window, 'touchstart', endLeader, { once: true, passive: true });
    on(window, 'keydown', endLeader, { once: true });

    /* ---------- push-in: the camera dollies into the trailer screen ---------- */
    gsap
      .timeline({ scrollTrigger: { trigger: '#hero', start: 'top top', end: '+=100%', scrub: true, pin: true } })
      .to('.name .first', { xPercent: -40, ease: 'none' }, 0)
      .to('.name .last', { xPercent: 40, ease: 'none' }, 0)
      .to('.name', { scale: 1.6, opacity: 0, ease: 'power1.in' }, 0)
      .to(['#hero .presents', '#hero .logline', '#hero .actions', '.scroll-cue', '.now'], { opacity: 0, y: -30, ease: 'none' }, 0)
      .to('.trailer', { scale: 2.6, xPercent: -45, yPercent: 10, ease: 'power1.in' }, 0)
      .to('.trailer', { opacity: 0, ease: 'none', duration: 0.3 }, 0.55)
      .to('.beam', { scale: 1.6, opacity: 0, ease: 'none' }, 0)
      .to('.lb', { height: '50vh', ease: 'power2.in', duration: 0.4 }, 0.6) // cut to black
      .to('.lb', { height: '7vh', ease: 'power2.out', duration: 0.0001 }, 1); // reopen on the next scene

    /* ---------- scene entrances, before each scene pins ---------- */
    const enter = (targets: gsap.TweenTarget, trigger: string, vars: gsap.TweenVars = {}) =>
      gsap.from(targets, {
        opacity: 0, y: 50, stagger: 0.06, ease: 'power2.out',
        scrollTrigger: { trigger, start: 'top 85%', end: 'top 15%', scrub: 0.6 },
        ...vars,
      });
    enter(['#s-testdino .slate', '#h-td'], '#s-testdino');
    enter('.pipe .node', '#s-testdino', { y: 30 });
    enter(['#s-proctord .slate', '#h-pd', '#term'], '#s-proctord');
    enter(['#s-med .slate', '#h-md'], '#s-med');
    gsap.set('#fan figure', { xPercent: -50, yPercent: -50, x: 0, y: 0, rotationY: 0, scale: 0.9 });
    gsap.from('#fan figure', {
      opacity: 0, scale: 0.7, z: -200, stagger: 0.06, ease: 'power2.out',
      scrollTrigger: { trigger: '#s-med', start: 'top 85%', end: 'top 10%', scrub: 0.6 },
    });
    gsap.set('.subs li', { y: 10 });

    /* ---------- TestDino: a report travels once ---------- */
    const td = gsap.timeline({
      defaults: { ease: 'power1.inOut' },
      scrollTrigger: { trigger: '#s-testdino', start: 'top top', end: '+=300%', scrub: 0.6, pin: true },
    });
    td.set('#pk', { opacity: 1 }, 0.4)
      .to('#pk', { attr: { cx: 380 }, duration: 0.4 }, 0.45)
      .add(() => q('#n-kafka').classList.add('lit'), 0.7)
      .to('#pk', { attr: { cx: 640 }, duration: 0.4 }, 0.9)
      .to('#pk', { opacity: 0, duration: 0.05 }, 1.3)
      .to('.thread-fill', { attr: { width: 130 }, stagger: 0.12, duration: 0.5, ease: 'none' }, 1.3)
      .set('#pk2', { opacity: 1 }, 2.0)
      .set('#pk', { attr: { cx: 640 }, opacity: 1 }, 2.0)
      .to('#pk', { keyframes: [{ attr: { cx: 785, cy: 175 }, duration: 0.25 }, { attr: { cx: 900, cy: 140 }, duration: 0.25 }] }, 2.0)
      .to('#pk2', { keyframes: [{ attr: { cx: 785, cy: 255 }, duration: 0.25 }, { attr: { cx: 900, cy: 320 }, duration: 0.25 }] }, 2.0)
      .to(['#pk', '#pk2'], { attr: { r: 26 }, opacity: 0, duration: 0.25 }, 2.5)
      .set('#dup', { opacity: 1 }, 2.9)
      .to('#dup', { keyframes: [{ attr: { cx: 785, cy: 175 }, duration: 0.25 }, { attr: { cx: 875, cy: 148 }, duration: 0.25 }] }, 2.9)
      .to('#stamp', { opacity: 1, duration: 0.1 }, 3.4)
      .to('#dup', { x: 6, duration: 0.03, repeat: 5, yoyo: true }, 3.4)
      .to('#dup', { opacity: 0, attr: { r: 2 }, duration: 0.2 }, 3.6)
      .to({}, { duration: 0.9 }, 3.8);
    subtitles(td, '#s-testdino .subs li', [0.02, 1.3, 2.9, 3.9]);

    /* ---------- Proctord: commands type out, blocks flash red ---------- */
    const pd = gsap.timeline({
      scrollTrigger: { trigger: '#s-proctord', start: 'top top', end: '+=300%', scrub: 0.6, pin: true },
    });
    const lines = gsap.utils.toArray<HTMLElement>('#term .line');
    gsap.set(lines, { clipPath: 'inset(0 100% 0 0)' });
    let t = 0.25;
    lines.forEach((ln) => {
      const typed = !ln.classList.contains('ok') && !ln.classList.contains('no');
      const chars = Math.max(6, (ln.textContent ?? '').length);
      pd.to(ln, { clipPath: 'inset(0 0% 0 0)', duration: typed ? chars * 0.012 : 0.05, ease: typed ? `steps(${chars})` : 'none' }, t);
      t += typed ? chars * 0.012 + 0.05 : 0.05;
      if (ln.classList.contains('blk')) {
        pd.to('#redflash', { opacity: 1, duration: 0.04 }, t - 0.05)
          .to('#redflash', { opacity: 0, duration: 0.25 }, t)
          .to('#term', { x: -8, duration: 0.02 }, t - 0.05)
          .to('#term', { x: 8, duration: 0.02 }, t - 0.03)
          .to('#term', { x: 0, duration: 0.04 }, t - 0.01);
      }
      t += 0.12;
    });
    pd.to({}, { duration: 0.6 }, t);
    subtitles(pd, '#s-proctord .subs li', [0.02, 1.0, t - 0.7, t - 0.1]);
    pd.from('#s-proctord .links', { opacity: 0, duration: 0.2 }, t - 0.1);

    /* ---------- Medicine: screenshots fan out ---------- */
    const figs = gsap.utils.toArray<HTMLElement>('#fan figure');
    const md = gsap.timeline({
      scrollTrigger: { trigger: '#s-med', start: 'top top', end: '+=220%', scrub: 0.6, pin: true },
    });
    md.to(figs[0], { x: () => -innerWidth * 0.2, rotationY: 22, scale: 0.82, duration: 0.5 }, 0.6)
      .to(figs[2], { x: () => innerWidth * 0.2, rotationY: -22, scale: 0.82, duration: 0.5 }, 0.6)
      .to(figs[1], { scale: 1, z: 80, duration: 0.5 }, 0.6)
      .to(figs[1], { scale: 1.06, duration: 0.6 }, 1.2)
      .to(figs[0], { x: () => -innerWidth * 0.26, duration: 0.6 }, 1.2)
      .to(figs[2], { x: () => innerWidth * 0.26, duration: 0.6 }, 1.2)
      .to({}, { duration: 0.4 }, 1.8);
    subtitles(md, '#s-med .subs li', [0.02, 0.7, 1.4]);
    md.from('#s-med .links', { opacity: 0, duration: 0.2 }, 1.7);

    /* ---------- credits roll; the letterbox opens for the end card ---------- */
    gsap.from('.roll > *', {
      opacity: 0, y: 40, stagger: 0.04, ease: 'power2.out',
      scrollTrigger: { trigger: '.roll', start: 'top 85%', end: 'bottom 60%', scrub: 0.6 },
    });
    gsap.from('.endcard', {
      opacity: 0, y: 60,
      scrollTrigger: { trigger: '.endcard', start: 'top 85%', end: 'top 50%', scrub: 0.6 },
    });
    ScrollTrigger.create({
      trigger: '#credits', start: 'top 60%',
      onEnter: () => {
        gsap.to('.lb', { height: 0, duration: 0.8 });
        gsap.to('.topnav', { autoAlpha: 0, duration: 0.5 }); // the bars it sits on are gone
      },
      onLeaveBack: () => {
        gsap.to('.lb', { height: '7vh', duration: 0.5 });
        gsap.to('.topnav', { autoAlpha: 1, duration: 0.5 });
      },
    });

    /* ---------- case notes: facts count up, lists and screenshots reveal ---------- */
    gsap.utils.toArray<HTMLElement>('.notes').forEach((block) => {
      const reveal = { trigger: block, start: 'top 78%', toggleActions: 'play none none reverse' } as const;
      block.querySelectorAll<HTMLElement>('.facts dt').forEach((dt) => {
        const m = /^(\d+)(\D*)$/.exec(dt.textContent ?? '');
        if (!m) return;
        const end = Number(m[1]), suffix = m[2], o = { v: 0 };
        gsap.to(o, {
          v: end, duration: 1.4, ease: 'power2.out',
          onUpdate: () => { dt.textContent = `${Math.round(o.v)}${suffix}`; },
          onComplete: () => { dt.textContent = `${end}${suffix}`; },
          scrollTrigger: { trigger: dt, start: 'top 85%', toggleActions: 'play none none none' },
        });
      });
      gsap.from(block.querySelectorAll('.facts > div, h3'), { opacity: 0, y: 30, stagger: 0.08, duration: 0.8, ease: 'power3.out', scrollTrigger: reveal });
      gsap.from(block.querySelectorAll('.built li'), {
        opacity: 0, x: -30, stagger: 0.07, duration: 0.7, ease: 'power3.out',
        scrollTrigger: { trigger: block.querySelector('.built'), start: 'top 80%', toggleActions: 'play none none reverse' },
      });
      gsap.from(block.querySelectorAll('.flow li'), {
        opacity: 0, y: 20, stagger: 0.12, duration: 0.6, ease: 'power2.out',
        scrollTrigger: { trigger: block.querySelector('.flow'), start: 'top 82%', toggleActions: 'play none none reverse' },
      });
      gsap.from(block.querySelectorAll('.chips li'), {
        opacity: 0, scale: 0.6, stagger: 0.04, duration: 0.45, ease: 'back.out(2)',
        scrollTrigger: { trigger: block.querySelector('.chips'), start: 'top 88%', toggleActions: 'play none none reverse' },
      });
      block.querySelectorAll<HTMLElement>('.gallery figure').forEach((fig, i) => {
        gsap.fromTo(fig, { clipPath: 'inset(18% 8% 18% 8% round 8px)', opacity: 0.2 }, {
          clipPath: 'inset(0% 0% 0% 0% round 8px)', opacity: 1, ease: 'none',
          scrollTrigger: { trigger: fig, start: 'top 95%', end: 'top 45%', scrub: 0.6 },
        });
        gsap.to(fig.querySelector('img'), {
          yPercent: i % 2 ? -6 : 6, scale: 1.08, ease: 'none',
          scrollTrigger: { trigger: fig, start: 'top bottom', end: 'bottom top', scrub: true },
        });
      });
    });

    /* ---------- double feature: the reel runs sideways on wide screens ---------- */
    const reels = gsap.utils.toArray<HTMLElement>('.reel');
    reels.forEach((reel) => {
      const imgs = gsap.utils.toArray<HTMLElement>(reel.querySelectorAll('img'));
      const loop = gsap.timeline({ repeat: -1 });
      imgs.forEach((img, i) => {
        const next = imgs[(i + 1) % imgs.length];
        loop.fromTo(img, { scale: 1 }, { scale: 1.08, duration: 3, ease: 'none' })
          .to(img, { opacity: 0, duration: 0.8 }, '-=0.6')
          .to(next, { opacity: 1, duration: 0.8 }, '<');
      });
    });
    const mm = gsap.matchMedia();
    mm.add('(min-width: 861px)', () => {
      const track = q('.double-track');
      const distance = () => track.scrollWidth - window.innerWidth;
      const slide = gsap.to(track, {
        x: () => -distance(), ease: 'none',
        scrollTrigger: { trigger: '#double', start: 'top top', end: () => `+=${distance()}`, scrub: 0.8, pin: true, invalidateOnRefresh: true },
      });
      gsap.utils.toArray<HTMLElement>('.feature').forEach((feat) => {
        gsap.from(feat.querySelectorAll('.feature-copy > *, .built li'), {
          opacity: 0, y: 30, stagger: 0.05, ease: 'power2.out',
          scrollTrigger: { trigger: feat, containerAnimation: slide, start: 'left 75%', end: 'left 30%', scrub: 0.6 },
        });
        gsap.from(feat.querySelector('.reel'), {
          rotationY: -18, scale: 0.85, opacity: 0.3, transformPerspective: 1200, ease: 'power2.out',
          scrollTrigger: { trigger: feat, containerAnimation: slide, start: 'left 95%', end: 'left 40%', scrub: 0.6 },
        });
      });
    });
    mm.add('(max-width: 860px)', () => {
      gsap.utils.toArray<HTMLElement>('.feature').forEach((feat) => {
        gsap.from(feat.children, {
          opacity: 0, y: 40, stagger: 0.1, duration: 0.8, ease: 'power3.out',
          scrollTrigger: { trigger: feat, start: 'top 80%', toggleActions: 'play none none reverse' },
        });
      });
    });
    enter(['.double-intro > *'], '#double');

    /* ---------- the story so far: the line draws, the moments light up ---------- */
    gsap.fromTo('.tl-line', { scaleY: 0 }, {
      scaleY: 1, ease: 'none',
      scrollTrigger: { trigger: '.timeline', start: 'top 70%', end: 'bottom 60%', scrub: 0.5 },
    });
    gsap.utils.toArray<HTMLElement>('.timeline li').forEach((li) => {
      gsap.from(li, {
        opacity: 0, x: 40, duration: 0.7, ease: 'power3.out',
        scrollTrigger: { trigger: li, start: 'top 75%', toggleActions: 'play none none reverse' },
      });
    });
    enter(['#story .slate', '#h-story'], '#story');
    /* ---------- honours: each wreath draws itself, then the rank lands ---------- */
    gsap.utils.toArray<HTMLElement>('.laurel').forEach((laurel, n) => {
      const tl = gsap.timeline({
        delay: n * 0.15,
        scrollTrigger: { trigger: '.laurels', start: 'top 78%', toggleActions: 'play none none reverse' },
      });
      tl.fromTo(laurel.querySelectorAll('.stem'), { strokeDasharray: 1, strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 1, ease: 'power2.inOut' })
        .from(laurel.querySelectorAll('.leaf'), { scale: 0, transformOrigin: '0% 50%', stagger: { each: 0.03, from: 'start' }, duration: 0.35, ease: 'back.out(2.5)' }, 0.15)
        .from(laurel.querySelector('.rank'), { opacity: 0, scale: 1.4, filter: 'blur(6px)', duration: 0.6, ease: 'power3.out' }, 0.6)
        .from(laurel.querySelector('figcaption'), { opacity: 0, y: 14, duration: 0.5 }, 0.8);
    });
    enter(['#h-honours'], '#honours');
    gsap.from('.certs-title, .seals li, .more-certs summary', {
      opacity: 0, y: 30, stagger: 0.1, duration: 0.7, ease: 'power3.out',
      scrollTrigger: { trigger: '.certs-title', start: 'top 82%', toggleActions: 'play none none reverse' },
    });
    gsap.fromTo('.seal circle, .seal path', { strokeDasharray: 1, strokeDashoffset: 1 }, {
      strokeDashoffset: 0, duration: 1.1, stagger: 0.08, ease: 'power2.inOut',
      scrollTrigger: { trigger: '.seals', start: 'top 82%', toggleActions: 'play none none reverse' },
    });
    // Opening the list makes the page longer: re-measure, then show the rows.
    const more = root.querySelector<HTMLDetailsElement>('.more-certs');
    if (more) on(more, 'toggle', () => {
      ScrollTrigger.refresh();
      if (more.open) gsap.from(more.querySelectorAll('.certs li'), { opacity: 0, x: -20, stagger: 0.04, duration: 0.4, ease: 'power2.out' });
    });

    /* ---------- nav links glide instead of jumping ---------- */
    root.querySelectorAll<HTMLAnchorElement>('.topnav a').forEach((a) => {
      on(a, 'click', (e) => {
        const id = a.getAttribute('href');
        if (!id?.startsWith('#')) return;
        e.preventDefault();
        endLeader();
        lenis.scrollTo(id === '#hero' ? 0 : id, { duration: 1.6 });
      });
    });

    // Triggers were created scene by scene; compute them in page order, and again once fonts settle the layout.
    ScrollTrigger.sort();
    ScrollTrigger.refresh();
    void document.fonts.ready.then(() => ScrollTrigger.refresh());
  }, root);

  return () => {
    listeners.forEach(([target, type, fn]) => target.removeEventListener(type, fn));
    ctx.revert();
    gsap.ticker.remove(raf);
    lenis.destroy();
    document.body.style.overflow = '';
  };
}
