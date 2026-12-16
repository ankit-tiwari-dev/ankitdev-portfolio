import { Fragment, useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
  certificates,
  credits,
  features,
  laurels,
  notes,
  profile,
  scenes,
  story,
} from './content';
import { initPortfolioMotion } from './motion';
import { InteractiveConsole } from './components/InteractiveConsole';
import { LaurelWreath } from './components/LaurelWreath';
import { Lightbox, type LightboxState } from './components/Lightbox';

import resumeUrl from './assets/Ankittiwari_Resume.pdf';
import pdDashboard from './assets/proctord_dashboard.png';
import pdSessions from './assets/proctord_sessions.png';
import medPayment from './assets/med_payment.png';
import medLedger from './assets/med_ledger.png';
import medOrders from './assets/med_orders.png';
import medAdmin from './assets/med_admin.png';
import cpDashboard from './assets/CareerPathAI_Assets/UserDashboard.png';
import cpRoadmap from './assets/CareerPathAI_Assets/UserRoadMap.png';
import cpProfileDark from './assets/CareerPathAI_Assets/UserProfile_DarkTheme.png';
import cpProfileLight from './assets/CareerPathAI_Assets/UserProfile_LightTheme.png';
import ssInflow from './assets/ss_inflow.png';
import ssBudgeting from './assets/ss_budgeting.png';
import ssTargets from './assets/ss_targets.png';
import ssTransactions from './assets/ss_transactions.png';

const SHOTS: Record<string, { src: string; label: string }> = {
  cpDashboard: { src: cpDashboard, label: 'Dashboard' },
  cpRoadmap: { src: cpRoadmap, label: 'Roadmap' },
  cpProfileDark: { src: cpProfileDark, label: 'Profile (Dark)' },
  cpProfileLight: { src: cpProfileLight, label: 'Profile (Light)' },
  ssInflow: { src: ssInflow, label: 'Inflow' },
  ssBudgeting: { src: ssBudgeting, label: 'Budgeting' },
  ssTargets: { src: ssTargets, label: 'Targets' },
  ssTransactions: { src: ssTransactions, label: 'Ledger' },
};

const CASE_GALLERIES: Record<'testdino' | 'proctord' | 'medicine', { src: string; alt: string }[]> = {
  testdino: [],
  proctord: [
    { src: pdDashboard, alt: 'Proctord live audit dashboard' },
    { src: pdSessions, alt: 'Proctord agent sessions monitor' },
  ],
  medicine: [
    { src: medPayment, alt: 'Medicine Resale — Razorpay payment verification' },
    { src: medLedger, alt: 'Medicine Resale — Seller wallet ledger' },
    { src: medOrders, alt: 'Medicine Resale — Order lifecycle' },
    { src: medAdmin, alt: 'Medicine Resale — Admin approval queue' },
  ],
};

function Rich({ text }: { text: string }) {
  return (
    <>
      {text.split(/(\*\*[^*]+\*\*|`[^`]+`)/).map((part, i) =>
        part.startsWith('**') ? (
          <b key={i}>{part.slice(2, -2)}</b>
        ) : part.startsWith('`') ? (
          <code key={i}>{part.slice(1, -1)}</code>
        ) : (
          <Fragment key={i}>{part}</Fragment>
        ),
      )}
    </>
  );
}

export default function App() {
  const rootRef = useRef<HTMLDivElement>(null);
  const [lightbox, setLightbox] = useState<LightboxState>(null);
  const [showAllCerts, setShowAllCerts] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [featureShotIndex, setFeatureShotIndex] = useState<Record<string, number>>({
    'CareerPath AI': 0,
    SafeSpend: 0,
  });

  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    return initPortfolioMotion(root);
  }, []);

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      document.documentElement.style.setProperty('--mx', `${e.clientX}px`);
      document.documentElement.style.setProperty('--my', `${e.clientY}px`);
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, []);

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setToast(`Copied ${profile.email}`);
    } catch {
      setToast(profile.email);
    }
    window.setTimeout(() => setToast(null), 2600);
  };

  const stepLightbox = (delta: number) => {
    setLightbox((prev) => {
      if (!prev) return null;
      const next = (prev.index + delta + prev.items.length) % prev.items.length;
      return { ...prev, index: next };
    });
  };

  const caseStudies: Array<{
    key: 'testdino' | 'proctord' | 'medicine';
    index: string;
    slate: string;
    title: string;
    tagline: string;
  }> = [
    {
      key: 'testdino',
      index: '01 / Production Systems',
      slate: scenes.testdino.slate,
      title: scenes.testdino.title,
      tagline: 'Led Custom Reports v2 across 7 services — scheduled PDF rendering on worker threads with idempotent email & Slack delivery.',
    },
    {
      key: 'proctord',
      index: '02 / Open Source Security',
      slate: scenes.proctord.slate,
      title: scenes.proctord.title,
      tagline: 'Pre-execution guardrails for Claude Code, Codex, and OpenCode with a fail-safe hook, SQLite audit log, and WebSocket dashboard.',
    },
    {
      key: 'medicine',
      index: '03 / Full-Stack Architecture',
      slate: scenes.medicine.slate,
      title: scenes.medicine.title,
      tagline: 'Verified 4-role marketplace with OCR/vision listing checks, HMAC-verified Razorpay payments, and ACID wallet ledger.',
    },
  ];

  const visibleCerts = showAllCerts ? certificates : certificates.filter((c) => c.featured);

  return (
    <div ref={rootRef}>
      <div className="scroll-progress" data-scroll-progress aria-hidden="true" />
      <div className="grain-overlay" aria-hidden="true" />
      <div className="cursor-spotlight" aria-hidden="true" />

      {/* Cinematic Preloader */}
      <div className="preloader" data-preloader role="status" aria-label="Loading portfolio">
        <div className="preloader__top">
          <span>ANKIT TIWARI // PORTFOLIO</span>
          <button type="button" className="preloader__skip" data-preloader-skip>
            Skip Intro →
          </button>
        </div>
        <div className="preloader__center">
          <span className="preloader__kicker">Backend &amp; Systems Engineering</span>
          <p className="preloader__title">
            Systems built to <em>deliver once</em>.
          </p>
        </div>
        <div className="preloader__bottom">
          <div className="preloader__meta">
            <span>INITIALIZING TELEMETRY</span>
            <span data-preloader-pct>00%</span>
          </div>
          <div className="preloader__track">
            <div className="preloader__bar" data-preloader-bar />
          </div>
        </div>
      </div>

      {/* Floating Glassmorphic HUD Nav */}
      <div className="hud-nav-wrap">
        <nav className="hud-nav" aria-label="Primary navigation">
          <a href="#top" className="hud-nav__brand">
            <span className="hud-nav__dot" aria-hidden="true" />
            <span>ANKIT.DEV</span>
          </a>
          <div className="hud-nav__links">
            <a href="#work" className="hud-nav__link">Work</a>
            <a href="#projects" className="hud-nav__link">Projects</a>
            <a href="#story" className="hud-nav__link">Story</a>
            <a href="#honours" className="hud-nav__link">Honours</a>
          </div>
          <a href="#contact" className="hud-nav__cta">Contact</a>
        </nav>
      </div>

      <main id="top">
        {/* Hero */}
        <section className="hero" data-parallax-section>
          <div className="hero__backdrop" data-parallax-layer data-speed="-0.18" />
          <div className="hero__grid-bg" />

          <div className="container hero__layout">
            <div>
              <div className="hero__badge" data-hero-stagger>
                <span className="hud-nav__dot" aria-hidden="true" />
                <strong>{profile.role}</strong>
              </div>

              <h1 className="hero__title" data-hero-stagger>
                Backend systems that <em>arrive once</em>, and guardrails for AI agents.
              </h1>

              <p className="hero__lead" data-hero-stagger>
                I’m Ankit Tiwari — a backend engineer working across TypeScript, Go, Kafka, and PostgreSQL.
                I build idempotent pipelines, resilient microservices, and open-source developer tooling.
              </p>

              <div className="hero__actions" data-hero-stagger>
                <a href="#work" className="btn btn--primary">
                  Explore Selected Work ↓
                </a>
                <a href={resumeUrl} target="_blank" rel="noreferrer" className="btn btn--ghost">
                  Resume (PDF) ↗
                </a>
              </div>

              <div className="hero__socials" data-hero-stagger>
                <a href={profile.github} target="_blank" rel="noreferrer">GitHub ↗</a>
                <a href={profile.linkedin} target="_blank" rel="noreferrer">LinkedIn ↗</a>
                <a href={profile.leetcode} target="_blank" rel="noreferrer">LeetCode ↗</a>
                <a href={profile.gfg} target="_blank" rel="noreferrer">GeeksforGeeks ↗</a>
              </div>
            </div>

            <InteractiveConsole />
          </div>
        </section>

        {/* Intro & Key Metrics */}
        <section className="section intro-strip" data-story-section>
          <div className="container">
            <p className="intro-quote" data-split-reveal>
              Every distributed system fails eventually. The craft is designing pipelines where retries are safe,
              latencies stay predictable, and failures leave a clean trace.
            </p>

            <div className="metrics-grid">
              <div className="metric-tile" data-reveal-item>
                <div className="metric-tile__value">80+</div>
                <div className="metric-tile__label">Merged PRs across 8 production services at TestDino</div>
              </div>
              <div className="metric-tile" data-reveal-item>
                <div className="metric-tile__value">135+</div>
                <div className="metric-tile__label">Manual QA scenarios automated in Playwright CI</div>
              </div>
              <div className="metric-tile" data-reveal-item>
                <div className="metric-tile__value">90%+</div>
                <div className="metric-tile__label">Line coverage enforced in CI on Proctord (npm 0.4)</div>
              </div>
              <div className="metric-tile" data-reveal-item>
                <div className="metric-tile__value">8.09</div>
                <div className="metric-tile__label">BCA GPA (2023–2026) with Dean’s List &amp; 3 podium finishes</div>
              </div>
            </div>
          </div>
        </section>

        {/* Flagship Case Studies — Sticky Card Stack */}
        <section className="section" id="work">
          <div className="container">
            <div className="section-header" data-story-section>
              <span className="eyebrow">Selected Engineering</span>
              <h2 className="section-title" data-split-reveal>
                Three systems, <em>built for production</em>.
              </h2>
              <p className="section-sub">
                Scroll through each case study — from high-throughput report delivery to pre-execution AI agent guardrails.
              </p>
            </div>

            <div className="stack-list" data-sticky-stack>
              {caseStudies.map((cs) => {
                const data = notes[cs.key];
                const gallery = CASE_GALLERIES[cs.key];
                return (
                  <article key={cs.key} className="case-card" data-stack-card>
                    <div className="case-card__top">
                      <div>
                        <div className="case-card__index">
                          {cs.index} · {cs.slate}
                        </div>
                        <h3 className="case-card__title">{cs.title}</h3>
                        <p className="case-card__tagline">{cs.tagline}</p>
                      </div>
                      {data.links.length > 0 && (
                        <div className="case-card__links">
                          {data.links.map((lk) => (
                            <a key={lk.href} href={lk.href} target="_blank" rel="noreferrer" className="link-pill">
                              {lk.label} ↗
                            </a>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="case-card__body">
                      <ul className="case-bullets">
                        {data.built.map((item, idx) => (
                          <li key={idx}>
                            <Rich text={item} />
                          </li>
                        ))}
                      </ul>

                      <div className="case-side">
                        <div className="flow-box">
                          <div className="flow-box__label">Execution Flow</div>
                          <div className="flow-steps">
                            {data.flow.map((step, idx) => (
                              <div key={idx} className="flow-step">
                                <span className="flow-step__num">{idx + 1}</span>
                                <span>{step}</span>
                              </div>
                            ))}
                          </div>
                        </div>

                        <div className="stack-tags">
                          {data.stack.map((tech) => (
                            <span key={tech} className="stack-tag">
                              {tech}
                            </span>
                          ))}
                        </div>

                        {gallery.length > 0 && (
                          <div className="case-gallery-strip">
                            {gallery.map((img, idx) => (
                              <button
                                key={img.alt}
                                type="button"
                                className="thumb-btn"
                                onClick={() => setLightbox({ items: gallery, index: idx })}
                                aria-label={`Inspect ${img.alt}`}
                              >
                                <img src={img.src} alt={img.alt} loading="lazy" />
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* Double Feature — Interactive Full-Stack Products */}
        <section className="section" id="projects" data-story-section>
          <div className="container">
            <div className="section-header">
              <span className="eyebrow">Double Feature</span>
              <h2 className="section-title" data-split-reveal>
                Full-stack products, <em>end to end</em>.
              </h2>
              <p className="section-sub">
                Switch screens below or click expand to inspect the UI architecture of CareerPath AI and SafeSpend.
              </p>
            </div>

            <div className="features-grid">
              {features.map((feat) => {
                const activeIdx = featureShotIndex[feat.title] ?? 0;
                const activeKey = feat.shots[activeIdx];
                const activeShot = SHOTS[activeKey];
                const allItems = feat.shots.map((k) => ({
                  src: SHOTS[k].src,
                  alt: `${feat.title} — ${SHOTS[k].label}`,
                }));

                return (
                  <article key={feat.title} className="feature-card" data-reveal-item>
                    <div className="feature-card__media">
                      <img src={activeShot.src} alt={`${feat.title} — ${activeShot.label}`} loading="lazy" />
                      <button
                        type="button"
                        className="feature-card__zoom"
                        onClick={() => setLightbox({ items: allItems, index: activeIdx })}
                      >
                        Expand ⤢
                      </button>
                    </div>

                    <div className="feature-card__thumbs" role="tablist" aria-label={`${feat.title} screens`}>
                      {feat.shots.map((k, idx) => (
                        <button
                          key={k}
                          type="button"
                          role="tab"
                          aria-selected={idx === activeIdx}
                          className={`shot-pill ${idx === activeIdx ? 'is-active' : ''}`}
                          onClick={() => setFeatureShotIndex((prev) => ({ ...prev, [feat.title]: idx }))}
                        >
                          {SHOTS[k].label}
                        </button>
                      ))}
                    </div>

                    <div className="feature-card__content">
                      <div className="feature-card__head">
                        <h3>{feat.title}</h3>
                        <span className="feature-card__year">
                          {feat.strap} · {feat.year}
                        </span>
                      </div>

                      <p className="feature-card__summary">{feat.summary}</p>

                      <ul className="case-bullets">
                        {feat.built.map((b, i) => (
                          <li key={i}>
                            <Rich text={b} />
                          </li>
                        ))}
                      </ul>

                      <div className="stack-tags">
                        {feat.stack.map((tech) => (
                          <span key={tech} className="stack-tag">{tech}</span>
                        ))}
                      </div>

                      <div className="case-card__links">
                        {feat.links.map((lk) => (
                          <a key={lk.href} href={lk.href} target="_blank" rel="noreferrer" className="link-pill">
                            {lk.label} ↗
                          </a>
                        ))}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* Timeline */}
        <section className="section" id="story" data-story-section>
          <div className="container">
            <div className="section-header">
              <span className="eyebrow">Chronology</span>
              <h2 className="section-title" data-split-reveal>
                The story <em>so far</em>.
              </h2>
            </div>

            <div className="timeline" data-timeline>
              <div className="timeline__rail" aria-hidden="true">
                <div className="timeline__fill" data-timeline-fill />
              </div>
              {story.map((item) => (
                <div key={item.when + item.what} className="timeline__item" data-reveal-item>
                  <div className="timeline__when">{item.when}</div>
                  <div className="timeline__what">{item.what}</div>
                  {item.detail && <div className="timeline__detail">{item.detail}</div>}
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Honours & Verified Certificates */}
        <section className="section" id="honours" data-story-section>
          <div className="container">
            <div className="section-header">
              <span className="eyebrow">Recognition</span>
              <h2 className="section-title" data-split-reveal>
                Honours &amp; <em>credentials</em>.
              </h2>
            </div>

            <div className="laurels-grid">
              {laurels.map((l) => (
                <div key={l.title} className="laurel-card" data-reveal-item>
                  <div className="laurel-card__svg-wrap">
                    <LaurelWreath />
                    <div>
                      <div className="laurel-card__rank">{l.rank}</div>
                      <div className="laurel-card__sub">{l.sub}</div>
                    </div>
                  </div>
                  <div className="laurel-card__title">{l.title}</div>
                  <div className="laurel-card__org">
                    {l.org} · {l.year}
                  </div>
                </div>
              ))}
            </div>

            <div className="certs-grid">
              {visibleCerts.map((c) => (
                <div key={c.title} className="cert-card" data-reveal-item>
                  <div>
                    <div className="cert-card__title">{c.title}</div>
                    <div className="cert-card__meta">
                      {c.issuer} · {c.year}
                    </div>
                  </div>
                  {c.href && (
                    <a href={c.href} target="_blank" rel="noreferrer" className="link-pill">
                      Verify ↗
                    </a>
                  )}
                </div>
              ))}
            </div>

            <div className="certs-toggle">
              <button
                type="button"
                className="btn btn--ghost"
                onClick={() => setShowAllCerts((prev) => !prev)}
              >
                {showAllCerts
                  ? 'Show Featured Only'
                  : `Show All ${certificates.length} Certificates (+${certificates.length - visibleCerts.length})`}
              </button>
            </div>
          </div>
        </section>

        {/* Technical Stack / Credits */}
        <section className="section" data-story-section>
          <div className="container">
            <div className="section-header">
              <span className="eyebrow">Capabilities</span>
              <h2 className="section-title" data-split-reveal>
                Tools &amp; <em>technical stack</em>.
              </h2>
            </div>

            <div className="credits-grid">
              {credits.flat().map((row) => (
                <div key={row.role} className="credit-row" data-reveal-item>
                  <div className="credit-row__role">{row.role}</div>
                  <div className="credit-row__names">{row.names.join(' · ')}</div>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="footer" id="contact" data-footer-parallax>
        <div className="container">
          <div className="footer__grid">
            <div>
              <span className="eyebrow">Get In Touch</span>
              <h2 className="footer__title">
                Let’s build something <em>resilient</em>.
              </h2>
            </div>

            <div className="footer__actions">
              <button type="button" className="btn btn--primary" onClick={copyEmail}>
                Copy {profile.email}
              </button>
              <a href={`mailto:${profile.email}`} className="btn btn--ghost">
                Open Mail App ↗
              </a>
              <a href={resumeUrl} target="_blank" rel="noreferrer" className="btn btn--ghost">
                Resume (PDF) ↗
              </a>
            </div>
          </div>

          <div className="footer__bottom">
            <span>© {new Date().getFullYear()} {profile.name.first} {profile.name.last} · Surat, India</span>
            <div className="footer__links">
              <a href={profile.github} target="_blank" rel="noreferrer">GitHub</a>
              <a href={profile.linkedin} target="_blank" rel="noreferrer">LinkedIn</a>
              <a href={profile.leetcode} target="_blank" rel="noreferrer">LeetCode</a>
              <a href={profile.gfg} target="_blank" rel="noreferrer">GeeksforGeeks</a>
            </div>
          </div>
        </div>
      </footer>

      <Lightbox state={lightbox} onClose={() => setLightbox(null)} onStep={stepLightbox} />
      {toast && <div className="toast" role="status">{toast}</div>}
    </div>
  );
}
