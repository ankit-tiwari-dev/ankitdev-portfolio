import { Fragment, useEffect, useState } from 'react';
import { about, cases, certificates, experience, honours, medicineSteps, moreProjects, nav, profile, terminal } from './content';
import type { CaseStudy, Project } from './content';
import resumeUrl from './assets/Ankittiwari_Resume.pdf';
import medPayment from './assets/med_payment.png';
import medLedger from './assets/med_ledger.png';
import medOrders from './assets/med_orders.png';
import medAdmin from './assets/med_admin.png';
import pdDashboard from './assets/proctord_dashboard.png';
import cpDashboard from './assets/CareerPathAI_Assets/UserDashboard.png';
import ssInflow from './assets/ss_inflow.png';

const shots: Record<string, string> = { cpDashboard, ssInflow };

/** Renders "plain **bold** `code` plain" as text with spans. */
function Rich({ text }: { text: string }) {
  return (
    <>
      {text.split(/(\*\*[^*]+\*\*|`[^`]+`)/).map((part, i) =>
        part.startsWith('**') ? (
          <strong key={i}>{part.slice(2, -2)}</strong>
        ) : part.startsWith('`') ? (
          <code key={i}>{part.slice(1, -1)}</code>
        ) : (
          <Fragment key={i}>{part}</Fragment>
        ),
      )}
    </>
  );
}

/* ---------- diagrams ---------- */

function ReportPipeline() {
  return (
    <figure className="visual">
      <svg
        className="diagram"
        viewBox="0 0 860 300"
        role="img"
        aria-label="A schedule fires for a team and sends an event to Kafka. A report worker consumes it once, renders the PDF on worker threads and delivers it by email and Slack. Each report carries one dedupe key, so a retry is skipped."
      >
        <path className="dg-wire" d="M162 140 H212" />
        <path className="dg-wire" d="M362 140 H422" />
        <path className="dg-wire" d="M598 140 C648 140 646 61 686 61" />
        <path className="dg-wire" d="M598 140 C648 140 646 219 686 219" />
        <text className="dg-edge" x="187" y="132" textAnchor="middle">event</text>
        <text className="dg-edge" x="393" y="132" textAnchor="middle">consume</text>
        <text className="dg-edge" x="660" y="114" textAnchor="middle">deliver</text>
        <text className="dg-edge" x="660" y="176" textAnchor="middle">deliver</text>

        <g className="dg-node">
          <rect x="16" y="108" width="146" height="64" rx="8" />
          <text className="dg-title" x="89" y="136" textAnchor="middle">Schedule</text>
          <text className="dg-sub" x="89" y="155" textAnchor="middle">cron, per team</text>
        </g>
        <g className="dg-node">
          <rect x="212" y="108" width="150" height="64" rx="8" />
          <text className="dg-title" x="287" y="136" textAnchor="middle">Kafka</text>
          <text className="dg-sub" x="287" y="155" textAnchor="middle">one event per report</text>
        </g>
        <g className="dg-node">
          <rect x="422" y="92" width="176" height="96" rx="8" />
          <text className="dg-title" x="510" y="120" textAnchor="middle">Report worker</text>
          {[136, 150, 164].map((y) => (
            <Fragment key={y}>
              <rect className="dg-thread" x="442" y={y} width="136" height="7" rx="3" />
              <rect className="dg-thread-fill" x="442" y={y} width="96" height="7" rx="3" />
            </Fragment>
          ))}
        </g>
        <g className="dg-node">
          <rect x="686" y="34" width="150" height="54" rx="8" />
          <text className="dg-title" x="761" y="66" textAnchor="middle">Email</text>
        </g>
        <g className="dg-node">
          <rect x="686" y="192" width="150" height="54" rx="8" />
          <text className="dg-title" x="761" y="224" textAnchor="middle">Slack</text>
        </g>

        <text className="dg-note" x="510" y="214" textAnchor="middle">PDF on worker threads, back-pressure</text>
        <text className="dg-note" x="430" y="282" textAnchor="middle">One dedupe key per report: a retry is skipped.</text>
      </svg>
    </figure>
  );
}

function ProctordFlow() {
  return (
    <figure className="visual">
      <svg
        className="diagram"
        viewBox="0 0 860 330"
        role="img"
        aria-label="A tool call from an AI coding agent reaches the proctord hook, then the policy engine, which allows it with exit code 0 or denies it with exit code 2 and a reason. Every call is written to a SQLite audit log."
      >
        <path className="dg-wire" d="M170 127 H204" />
        <path className="dg-wire" d="M354 127 H388" />
        <path className="dg-wire" d="M548 127 C580 127 580 59 612 59" />
        <path className="dg-wire" d="M548 127 C580 127 580 215 612 215" />
        <path className="dg-wire" d="M697 88 C697 180 600 200 520 262" />
        <path className="dg-wire" d="M697 244 C697 280 640 291 600 291" />

        <g className="dg-node">
          <rect x="6" y="94" width="164" height="66" rx="8" />
          <text className="dg-title" x="88" y="121" textAnchor="middle">AI coding agent</text>
          <text className="dg-sub" x="88" y="140" textAnchor="middle">Claude Code, Codex, OpenCode</text>
        </g>
        <g className="dg-node">
          <rect x="204" y="94" width="150" height="66" rx="8" />
          <text className="dg-title" x="279" y="121" textAnchor="middle">proctord hook</text>
          <text className="dg-sub" x="279" y="140" textAnchor="middle">checks it before it runs</text>
        </g>
        <g className="dg-node">
          <rect x="388" y="86" width="160" height="82" rx="8" />
          <text className="dg-title" x="468" y="119" textAnchor="middle">Policy engine</text>
          <text className="dg-sub" x="468" y="139" textAnchor="middle">daemon, or the hook itself</text>
        </g>
        <g className="dg-node allow">
          <rect x="612" y="30" width="170" height="58" rx="8" />
          <text className="dg-title" x="697" y="55" textAnchor="middle">allow</text>
          <text className="dg-sub" x="697" y="74" textAnchor="middle">exit 0, the call runs</text>
        </g>
        <g className="dg-node deny">
          <rect x="612" y="186" width="170" height="58" rx="8" />
          <text className="dg-title" x="697" y="211" textAnchor="middle">deny</text>
          <text className="dg-sub" x="697" y="230" textAnchor="middle">exit 2, with a reason</text>
        </g>
        <g className="dg-node">
          <rect x="300" y="262" width="300" height="58" rx="8" />
          <text className="dg-title" x="450" y="286" textAnchor="middle">Audit log</text>
          <text className="dg-sub" x="450" y="305" textAnchor="middle">SQLite, secrets redacted; streams to the dashboard</text>
        </g>
      </svg>
    </figure>
  );
}

/* ---------- small pieces ---------- */

function Chips({ items }: { items: string[] }) {
  return (
    <ul className="chips">
      {items.map((t) => (
        <li key={t}>{t}</li>
      ))}
    </ul>
  );
}

function Points({ items }: { items: string[] }) {
  return (
    <ul className="points">
      {items.map((p) => (
        <li key={p}>
          <Rich text={p} />
        </li>
      ))}
    </ul>
  );
}

function Links({ links }: { links: { label: string; href: string }[] }) {
  if (links.length === 0) return null;
  return (
    <ul className="inline-links">
      {links.map((l) => (
        <li key={l.href}>
          <a href={l.href} target="_blank" rel="noreferrer">
            {l.label} ↗
          </a>
        </li>
      ))}
    </ul>
  );
}

function Terminal() {
  return (
    <div className="term" role="img" aria-label="Proctord allows git status and blocks rm -rf, a force push to main and reading .env, each with exit code 2.">
      <div className="term-bar" aria-hidden="true">
        <i />
        <i />
        <i />
      </div>
      {terminal.map((row) => (
        <div key={row.cmd} className="term-row">
          <div>
            <span className="p">agent › </span>
            {row.cmd}
          </div>
          <div className={row.verdict}>
            {row.text}
            {row.why && <span className="why"> · {row.why}</span>}
          </div>
        </div>
      ))}
    </div>
  );
}

function ThemeToggle() {
  const [theme, setTheme] = useState(() => document.documentElement.dataset.theme ?? 'dark');
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try {
      localStorage.setItem('theme', theme);
    } catch {
      /* private mode */
    }
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', theme === 'dark' ? '#0a0f14' : '#f7f5ef');
  }, [theme]);
  const next = theme === 'dark' ? 'light' : 'dark';
  return (
    <button type="button" className="theme-toggle" onClick={() => setTheme(next)} aria-label={`Switch to ${next} theme`} title={`Switch to ${next} theme`}>
      {theme === 'dark' ? (
        <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden="true">
          <circle cx="12" cy="12" r="4.2" />
          <path d="M12 2.5v2.2M12 19.3v2.2M4.6 4.6l1.6 1.6M17.8 17.8l1.6 1.6M2.5 12h2.2M19.3 12h2.2M4.6 19.4l1.6-1.6M17.8 6.2l1.6-1.6" />
        </svg>
      ) : (
        <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M20.5 14.2A8.5 8.5 0 1 1 9.8 3.5a6.8 6.8 0 0 0 10.7 10.7Z" />
        </svg>
      )}
    </button>
  );
}

const SECTION_IDS = nav.map((n) => n.id);

function useActiveSection() {
  const [active, setActive] = useState(SECTION_IDS[0]);
  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const line = window.scrollY + window.innerHeight * 0.35;
      let current = SECTION_IDS[0];
      for (const id of SECTION_IDS) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top + window.scrollY <= line) current = id;
      }
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) {
        current = SECTION_IDS[SECTION_IDS.length - 1];
      }
      setActive(current);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);
  return active;
}

/* ---------- case studies ---------- */

function CaseCard({ data }: { data: CaseStudy }) {
  return (
    <article className="case" id={`case-${data.id}`}>
      <header className="case-head">
        <p className="eyebrow">{data.eyebrow}</p>
        <h3>{data.title}</h3>
        <p className="case-meta">{data.meta}</p>
      </header>
      <p className="case-summary">
        <Rich text={data.summary} />
      </p>
      <Points items={data.built} />

      {data.visual === 'report' && (
        <>
          <ReportPipeline />
          {data.note && <p className="note">{data.note}</p>}
        </>
      )}

      {data.visual === 'proctord' && (
        <>
          <ProctordFlow />
          <div className="pair">
            <Terminal />
            <figure className="shot">
              <img src={pdDashboard} alt="Proctord dashboard: tool calls, blocked calls, calls per hour and a live stream of every call" loading="lazy" />
            </figure>
          </div>
        </>
      )}

      {data.visual === 'medicine' && (
        <>
          <ol className="steps" aria-label="From a seller's photos to a credited wallet">
            {medicineSteps.map((s, i) => (
              <li key={s}>
                <span className="n">{String(i + 1).padStart(2, '0')}</span>
                {s}
              </li>
            ))}
          </ol>
          <div className="shots">
            <figure className="shot">
              <img src={medPayment} alt="Checkout with Razorpay payment options" loading="lazy" />
            </figure>
            <figure className="shot">
              <img src={medLedger} alt="Seller wallet ledger" loading="lazy" />
            </figure>
            <figure className="shot">
              <img src={medOrders} alt="Order history" loading="lazy" />
            </figure>
            <figure className="shot">
              <img src={medAdmin} alt="Admin console for approving listings" loading="lazy" />
            </figure>
          </div>
        </>
      )}

      <footer className="case-foot">
        <Chips items={data.stack} />
        <Links links={data.links} />
      </footer>
    </article>
  );
}

function ProjectCard({ p }: { p: Project }) {
  return (
    <article className="more-card">
      <figure className="shot">
        <img src={shots[p.shot]} alt={p.alt} loading="lazy" />
      </figure>
      <div className="more-body">
        <p className="eyebrow">
          {p.strap} · {p.year}
        </p>
        <h3>{p.title}</h3>
        <p className="more-summary">{p.summary}</p>
        <Points items={p.built} />
        <Chips items={p.stack} />
        <Links links={p.links} />
      </div>
    </article>
  );
}

/* ---------- page ---------- */

export default function App() {
  const active = useActiveSection();

  return (
    <div className="layout" id="top">
      <a className="skip" href="#main">
        Skip to content
      </a>

      <header className="rail">
        <div className="identity">
          <p className="eyebrow">{profile.role}</p>
          <h1>
            {profile.name.first} {profile.name.last}
          </h1>
          <p className="tagline">{about.tagline}</p>
        </div>

        <nav className="rail-nav" aria-label="Sections">
          <ol>
            {nav.map((n, i) => (
              <li key={n.id}>
                <a href={`#${n.id}`} className={active === n.id ? 'active' : undefined} aria-current={active === n.id ? 'true' : undefined}>
                  <span className="num">{String(i + 1).padStart(2, '0')}</span>
                  <span className="bar" aria-hidden="true" />
                  <span className="lbl">{n.label}</span>
                </a>
              </li>
            ))}
          </ol>
        </nav>

        <div className="rail-foot">
          <ul className="socials">
            <li>
              <a href={profile.github} target="_blank" rel="noreferrer">
                GitHub
              </a>
            </li>
            <li>
              <a href={profile.linkedin} target="_blank" rel="noreferrer">
                LinkedIn
              </a>
            </li>
            <li>
              <a href={profile.leetcode} target="_blank" rel="noreferrer">
                LeetCode
              </a>
            </li>
            <li>
              <a href={profile.gfg} target="_blank" rel="noreferrer">
                GfG
              </a>
            </li>
            <li>
              <a href={`mailto:${profile.email}`}>Email</a>
            </li>
          </ul>
          <div className="rail-actions">
            <a className="resume" href={resumeUrl} target="_blank" rel="noreferrer">
              Résumé (PDF)
            </a>
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main id="main">
        <section id="about" className="section">
          <h2>
            <span className="idx">01</span>About
          </h2>
          {about.paragraphs.map((p) => (
            <p key={p} className="lead">
              <Rich text={p} />
            </p>
          ))}
          <dl className="stats">
            {about.stats.map((s) => (
              <div key={s.label}>
                <dt>{s.value}</dt>
                <dd>{s.label}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section id="experience" className="section">
          <h2>
            <span className="idx">02</span>Experience
          </h2>
          <ol className="xp">
            {experience.map((x) => (
              <li key={x.role + x.org} className="xp-item">
                <p className="xp-when">{x.when}</p>
                <div className="xp-body">
                  <h3>
                    {x.role} <span className="xp-org">· {x.org}</span>
                  </h3>
                  <Points items={x.points} />
                  {x.stack.length > 0 && <Chips items={x.stack} />}
                  {x.links && <Links links={x.links} />}
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section id="work" className="section">
          <h2>
            <span className="idx">03</span>Selected work
          </h2>
          {cases.map((c) => (
            <CaseCard key={c.id} data={c} />
          ))}

          <h3 className="sub-head">Earlier projects</h3>
          <div className="more-grid">
            {moreProjects.map((p) => (
              <ProjectCard key={p.title} p={p} />
            ))}
          </div>
        </section>

        <section id="honours" className="section">
          <h2>
            <span className="idx">04</span>Honours &amp; certificates
          </h2>
          <ul className="honours-grid">
            {honours.map((h) => (
              <li key={h.title} className="honour">
                <span className="rank">{h.rank}</span>
                <div>
                  <p className="honour-title">{h.title}</p>
                  <p className="honour-meta">
                    {h.org} · {h.year}
                  </p>
                </div>
              </li>
            ))}
          </ul>
          <ul className="certs">
            {certificates.map((c) => (
              <li key={c.title}>
                <span className="cert-name">{c.title}</span>
                <span className="cert-meta">
                  {c.issuer} · {c.year}
                </span>
                {c.href ? (
                  <a href={c.href} target="_blank" rel="noreferrer" aria-label={`Verify ${c.title}`}>
                    Verify ↗
                  </a>
                ) : (
                  <span />
                )}
              </li>
            ))}
          </ul>
        </section>

        <section id="contact" className="section contact">
          <h2>
            <span className="idx">05</span>Contact
          </h2>
          <p className="contact-copy">
            I'm looking for a junior backend role and I'm open to relocating. Email is the fastest way to reach me.
          </p>
          <p className="mail">
            <a href={`mailto:${profile.email}`}>{profile.email}</a>
          </p>
          <div className="cta">
            <a className="btn primary" href={`mailto:${profile.email}`}>
              Email me
            </a>
            <a className="btn" href={profile.github} target="_blank" rel="noreferrer">
              GitHub
            </a>
            <a className="btn" href={profile.linkedin} target="_blank" rel="noreferrer">
              LinkedIn
            </a>
            <a className="btn" href={resumeUrl} target="_blank" rel="noreferrer">
              Résumé (PDF)
            </a>
          </div>
        </section>

        <footer className="foot">
          <p>Ankit Tiwari, 2026. Built with React and Vite. Set in Inter and JetBrains Mono.</p>
        </footer>
      </main>
    </div>
  );
}
