import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger);

const prefersReducedMotion = () =>
  typeof window !== 'undefined' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function splitWords(element: HTMLElement) {
  if (element.dataset.splitReady === 'true') return;
  const text = element.textContent || '';
  const parts = text.split(/(\s+)/);
  element.textContent = '';
  element.setAttribute('aria-label', text.trim());

  parts.forEach((part) => {
    if (!part.trim()) {
      element.appendChild(document.createTextNode(part));
      return;
    }
    const mask = document.createElement('span');
    const word = document.createElement('span');
    mask.className = 'split-word-mask';
    word.className = 'split-word';
    word.textContent = part;
    mask.setAttribute('aria-hidden', 'true');
    mask.appendChild(word);
    element.appendChild(mask);
  });

  element.dataset.splitReady = 'true';
}

export function initPortfolioMotion(root: HTMLElement, onReady?: () => void): () => void {
  const reduced = prefersReducedMotion();
  const preloader = root.querySelector<HTMLElement>('[data-preloader]');

  if (reduced) {
    preloader?.remove();
    gsap.set('[data-split-reveal], [data-story-section], [data-reveal-item]', {
      autoAlpha: 1,
      clearProps: 'all',
    });
    onReady?.();
    return () => {};
  }

  const lenis = new Lenis({
    lerp: 0.085,
    smoothWheel: true,
    wheelMultiplier: 0.92,
  });

  lenis.on('scroll', ScrollTrigger.update);

  const raf = (time: number) => lenis.raf(time * 1000);
  gsap.ticker.add(raf);
  gsap.ticker.lagSmoothing(0);

  const ctx = gsap.context(() => {
    // 1. Preloader curtain + Hero entrance
    const bar = root.querySelector<HTMLElement>('[data-preloader-bar]');
    const pct = root.querySelector<HTMLElement>('[data-preloader-pct]');
    const skipBtn = root.querySelector<HTMLButtonElement>('[data-preloader-skip]');

    const playHeroEntrance = () => {
      gsap.fromTo(
        '[data-hero-stagger]',
        { y: 28, autoAlpha: 0, filter: 'blur(6px)' },
        {
          y: 0,
          autoAlpha: 1,
          filter: 'blur(0px)',
          duration: 0.95,
          ease: 'power4.out',
          stagger: 0.08,
          clearProps: 'filter',
        },
      );
      gsap.fromTo(
        '[data-hero-console]',
        { y: 36, autoAlpha: 0, scale: 0.97 },
        {
          y: 0,
          autoAlpha: 1,
          scale: 1,
          duration: 1.05,
          ease: 'power3.out',
          delay: 0.18,
        },
      );
      onReady?.();
    };

    if (preloader && bar) {
      lenis.stop();
      document.body.style.overflow = 'hidden';
      const counter = { val: 0 };
      let finished = false;

      const finishPreloader = () => {
        if (finished) return;
        finished = true;
        preloaderTl.kill();
        gsap.to(preloader, {
          yPercent: -100,
          duration: 0.85,
          ease: 'power4.inOut',
          onComplete: () => {
            preloader.remove();
            document.body.style.overflow = '';
            lenis.start();
            ScrollTrigger.refresh();
            playHeroEntrance();
          },
        });
      };

      const preloaderTl = gsap.timeline({ onComplete: finishPreloader });
      preloaderTl
        .to(bar, { scaleX: 1, duration: 0.95, ease: 'power3.inOut' }, 0)
        .to(
          counter,
          {
            val: 100,
            duration: 0.95,
            ease: 'power3.inOut',
            onUpdate: () => {
              if (pct) pct.textContent = `${String(Math.round(counter.val)).padStart(2, '0')}%`;
            },
          },
          0,
        );

      skipBtn?.addEventListener('click', finishPreloader, { once: true });
    } else {
      playHeroEntrance();
    }

    // 2. Top scroll progress bar
    const progressEl = root.querySelector<HTMLElement>('[data-scroll-progress]');
    if (progressEl) {
      gsap.to(progressEl, {
        scaleX: 1,
        ease: 'none',
        scrollTrigger: {
          trigger: root,
          start: 'top top',
          end: 'bottom bottom',
          scrub: true,
        },
      });
    }

    // 3. Split text reveals
    gsap.utils.toArray<HTMLElement>('[data-split-reveal]').forEach((el) => {
      splitWords(el);
      const words = el.querySelectorAll('.split-word');
      gsap.fromTo(
        words,
        { yPercent: 110, autoAlpha: 0, filter: 'blur(6px)' },
        {
          yPercent: 0,
          autoAlpha: 1,
          filter: 'blur(0px)',
          duration: 0.9,
          ease: 'power4.out',
          stagger: 0.04,
          clearProps: 'filter',
          scrollTrigger: {
            trigger: el,
            start: 'top 84%',
            once: true,
          },
        },
      );
    });

    // 4. Section reveals
    gsap.utils.toArray<HTMLElement>('[data-story-section]').forEach((section) => {
      const items = section.querySelectorAll('[data-reveal-item]');
      const targets = items.length ? items : section.children;
      gsap.fromTo(
        targets,
        { y: 32, autoAlpha: 0 },
        {
          y: 0,
          autoAlpha: 1,
          duration: 0.9,
          ease: 'power3.out',
          stagger: 0.07,
          scrollTrigger: {
            trigger: section,
            start: 'top 82%',
            once: true,
          },
        },
      );
    });

    // 5. Sticky card stack depth (desktop only)
    const mm = gsap.matchMedia();
    mm.add('(min-width: 981px)', () => {
      gsap.utils.toArray<HTMLElement>('[data-sticky-stack]').forEach((stack) => {
        const cards = gsap.utils.toArray<HTMLElement>(stack.querySelectorAll('[data-stack-card]'));
        cards.forEach((card, index) => {
          const nextCard = cards[index + 1];
          if (!nextCard) return;
          gsap.to(card, {
            scale: 0.93 + index * 0.015,
            autoAlpha: 0.65,
            y: -20,
            ease: 'none',
            scrollTrigger: {
              trigger: nextCard,
              start: 'top 78%',
              end: 'top 24%',
              scrub: true,
              invalidateOnRefresh: true,
            },
          });
        });
      });
    });

    // 6. Parallax layers
    gsap.utils.toArray<HTMLElement>('[data-parallax-layer]').forEach((layer) => {
      const speed = Number(layer.dataset.speed || -0.14);
      const section = layer.closest('[data-parallax-section]') || layer;
      gsap.to(layer, {
        y: () => window.innerHeight * speed,
        ease: 'none',
        scrollTrigger: {
          trigger: section,
          start: 'top bottom',
          end: 'bottom top',
          scrub: 1,
          invalidateOnRefresh: true,
        },
      });
    });

    // 7. Timeline rail scrub
    const timelineFill = root.querySelector<HTMLElement>('[data-timeline-fill]');
    const timelineWrap = root.querySelector<HTMLElement>('[data-timeline]');
    if (timelineFill && timelineWrap) {
      gsap.to(timelineFill, {
        scaleY: 1,
        ease: 'none',
        scrollTrigger: {
          trigger: timelineWrap,
          start: 'top 75%',
          end: 'bottom 65%',
          scrub: 0.8,
        },
      });
    }

    // 8. Footer parallax reveal
    const footer = root.querySelector<HTMLElement>('[data-footer-parallax]');
    if (footer) {
      gsap.fromTo(
        footer,
        { yPercent: -8, autoAlpha: 0.85 },
        {
          yPercent: 0,
          autoAlpha: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: footer,
            start: 'top bottom',
            end: 'top 55%',
            scrub: 1,
          },
        },
      );
    }
  }, root);

  const onLoad = () => ScrollTrigger.refresh();
  window.addEventListener('load', onLoad);

  return () => {
    window.removeEventListener('load', onLoad);
    ctx.revert();
    gsap.ticker.remove(raf);
    lenis.destroy();
    document.body.style.overflow = '';
  };
}
