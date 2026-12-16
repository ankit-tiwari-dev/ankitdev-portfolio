import { Fragment, useLayoutEffect, useRef } from 'react';
import { certificates, credits, laurels, features, nav, notes, profile, scenes, story, terminal, trailerTitles } from './content';
import type { CaseNotes } from './content';
import { runFilm } from './film';
import resumeUrl from './assets/Ankittiwari_Resume.pdf';
import medPayment from './assets/med_payment.png';
import medLedger from './assets/med_ledger.png';
import medOrders from './assets/med_orders.png';
import medAdmin from './assets/med_admin.png';
import medInventory from './assets/med_inventory.png';
import medUsers from './assets/med_users.png';
import medCart from './assets/med_cart.png';
import pdDashboard from './assets/proctord_dashboard.png';
import pdSessions from './assets/proctord_sessions.png';
import cpDashboard from './assets/CareerPathAI_Assets/UserDashboard.png';
import cpRoadmap from './assets/CareerPathAI_Assets/UserRoadMap.png';
import cpProfileDark from './assets/CareerPathAI_Assets/UserProfile_DarkTheme.png';
import cpProfileLight from './assets/CareerPathAI_Assets/UserProfile_LightTheme.png';
import ssInflow from './assets/ss_inflow.png';
import ssBudgeting from './assets/ss_budgeting.png';
import ssTargets from './assets/ss_targets.png';
import ssTransactions from './assets/ss_transactions.png';

const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-');

const shots: Record<string, string> = {
  cpDashboard, cpRoadmap, cpProfileDark, cpProfileLight, ssInflow, ssBudgeting, ssTargets, ssTransactions,
};

/** Renders "plain **bold** plain" as text with <b> spans. */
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

/** One laurel branch: a curved stem with leaves along it, mirrored for the other side. */
const BRANCH = (() => {
  const cx = 100, cy = 82, r = 64;
  const rad = (d: number) => (d * Math.PI) / 180;
  const at = (d: number) => [cx + r * Math.cos(rad(d)), cy + r * Math.sin(rad(d))] as const;
  const [x0, y0] = at(98), [x1, y1] = at(258);
  const stem = `M${x0.toFixed(1)} ${y0.toFixed(1)} A${r} ${r} 0 0 1 ${x1.toFixed(1)} ${y1.toFixed(1)}`;
  const leaves: string[] = [];
  for (let d = 108, i = 0; d <= 250; d += 14, i++) {
    const [x, y] = at(d);
    const tangent = d + 90; // pointing up the branch, toward its tip
    const tilt = i % 2 ? 38 : -38;
    const size = 1 - (d - 108) / 400; // leaves shrink toward the tip
    leaves.push(`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(tangent + tilt).toFixed(0)}) scale(${size.toFixed(2)})`);
  }
  return { stem, leaves, berry: at(262) };
})();

function Wreath() {
  const side = (mirror: boolean) => (
    <g transform={mirror ? 'translate(200 0) scale(-1 1)' : undefined}>
      <path className="stem" d={BRANCH.stem} pathLength={1} />
      {BRANCH.leaves.map((t, i) => (
        <path key={i} className="leaf" transform={t} d="M0 0 Q11 -6.5 23 0 Q11 6.5 0 0Z" />
      ))}
      <circle className="leaf" cx={BRANCH.berry[0]} cy={BRANCH.berry[1]} r={2.6} />
    </g>
  );
  return (
    <svg viewBox="0 0 200 165" aria-hidden="true">
      {side(false)}
      {side(true)}
      <path className="stem" d="M86 152 Q100 144 114 152" pathLength={1} />
    </svg>
  );
}

function Seal() {
  return (
    <svg className="seal" viewBox="0 0 48 48" aria-hidden="true">
      <circle cx="24" cy="24" r="21" pathLength={1} />
      <circle cx="24" cy="24" r="16" pathLength={1} />
      <path d="M17 24.5l4.5 4.5 9.5-10" pathLength={1} />
    </svg>
  );
}

/** The full story after a film scene: facts, what was built, how it works, stack, links, screenshots. */
function Notes({ id, data, gallery }: { id: string; data: CaseNotes; gallery?: { src: string; alt: string }[] }) {
  return (
    <section className="notes" id={id} aria-label="Project details">
      {data.facts && (
        <dl className="facts">
          {data.facts.map((f) => (
            <div key={f.label}>
              <dt>{f.value}</dt>
              <dd>{f.label}</dd>
            </div>
          ))}
        </dl>
      )}
      <div className="notes-grid">
        <div>
          <h3>What I built</h3>
          <ul className="built">
            {data.built.map((b) => (
              <li key={b}>
                <Rich text={b} />
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h3>How it works</h3>
          <ol className="flow">
            {data.flow.map((f) => (
              <li key={f}>{f}</li>
            ))}
          </ol>
          <h3>Built with</h3>
          <ul className="chips">
            {data.stack.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
          {data.links.length > 0 && <Links links={data.links} />}
        </div>
      </div>
      {gallery && (
        <div className="gallery">
          {gallery.map((g) => (
            <figure key={g.src}>
              <img src={g.src} alt={g.alt} loading="lazy" />
            </figure>
          ))}
        </div>
      )}
    </section>
  );
}

/** The scene's key points, always on screen: readable without scrolling through an animation. */
function Highlights({ lines }: { lines: string[] }) {
  return (
    <ul className="highlights">
      {lines.map((l) => (
        <li key={l}>
          <Rich text={l} />
        </li>
      ))}
    </ul>
  );
}

/** Slate, title, a short summary and the numbers, so every scene says what it is before the visual. */
function SceneHead({ id, data }: { id: string; data: { slate: string; title: string; summary: string; facts: { value: string; label: string }[] } }) {
  return (
    <div className="scene-head">
      <p className="slate">{data.slate}</p>
      <h2 id={id}>{data.title}</h2>
      <p className="scene-summary">{data.summary}</p>
      <ul className="scene-facts">
        {data.facts.map((f) => (
          <li key={f.label}>
            <b>{f.value}</b>
            <span>{f.label}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Links({ links }: { links: { label: string; href: string }[] }) {
  return (
    <p className="links">
      {links.map((l) => (
        <a key={l.href} href={l.href} target="_blank" rel="noreferrer">
          {l.label}
        </a>
      ))}
    </p>
  );
}

export default function App() {
  const root = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    if (!root.current) return;
    return runFilm(root.current);
  }, []);

  const { testdino, proctord, medicine } = scenes;

  return (
    <div ref={root}>
      <div className="lb top" aria-hidden="true" />
      <nav className="topnav" aria-label="Sections">
        <a className="brand" href="#hero">
          {profile.name.first} {profile.name.last}
        </a>
        <span>
          {nav.map((n) => (
            <a key={n.href} href={n.href}>
              {n.label}
            </a>
          ))}
        </span>
      </nav>
      <div className="lb bottom" aria-hidden="true" />

      <header className="hero" id="hero">
        <div className="beam" aria-hidden="true" />
        <div className="hero-inner">
          <div className="hero-copy">
            <p className="presents">{profile.role}</p>
            <h1 className="name">
              <span className="first">{profile.name.first}</span>
              <span className="last">{profile.name.last}</span>
            </h1>
            <p className="logline">
              I build backend services in TypeScript and Go that <em>deliver every message exactly once</em>, and an
              open-source tool that stops AI coding agents before they do damage.
            </p>
            <div className="actions">
              <a className="btn primary" href={`mailto:${profile.email}`}>
                Email me
              </a>
              <a className="btn ghost" href={resumeUrl} target="_blank" rel="noreferrer">
                Open resume (PDF)
              </a>
            </div>
          </div>

          <figure className="trailer" aria-hidden="true">
            <div className="screen">
              <div className="shot">
                <svg viewBox="0 0 400 170">
                  <path className="w" d="M90 85 H125" />
                  <path className="w" d="M195 85 H230" />
                  <path className="w" d="M310 85 C325 85 325 42 340 42" />
                  <path className="w" d="M310 85 C325 85 325 128 340 128" />
                  {[
                    [20, 65, 70, 40, 55, 90, 'Cron'],
                    [125, 65, 70, 40, 160, 90, 'Kafka'],
                    [230, 65, 80, 40, 270, 90, 'Worker'],
                    [340, 27, 56, 30, 368, 47, 'Mail'],
                    [340, 113, 56, 30, 368, 133, 'Slack'],
                  ].map(([x, y, w, h, tx, ty, label]) => (
                    <g className="n" key={label}>
                      <rect x={x} y={y} width={w} height={h} rx="6" />
                      <text x={tx} y={ty} textAnchor="middle">
                        {label}
                      </text>
                    </g>
                  ))}
                  <circle className="pk" id="tpk" cx="55" cy="85" r="6" />
                  <circle className="pk" id="tpk2" cx="270" cy="85" r="6" opacity="0" />
                </svg>
              </div>
              <div className="shot">
                <div className="flash-red" id="tflash" />
                <div className="mini-term">
                  <div className="tl">
                    <span className="p">agent › </span>git status
                  </div>
                  <div className="tl ok">✓ allowed</div>
                  <div className="tl">
                    <span className="p">agent › </span>rm -rf ../shared
                  </div>
                  <div className="tl no tb">✕ blocked, recursive delete</div>
                  <div className="tl">
                    <span className="p">agent › </span>cat .env
                  </div>
                  <div className="tl no tb">✕ blocked, credential file</div>
                </div>
              </div>
              <div className="shot img">
                <img id="timg" src={medPayment} alt="" />
              </div>
            </div>
            <figcaption className="now">
              Now showing: <b id="nowtitle">{trailerTitles[0]}</b>
            </figcaption>
          </figure>
        </div>
        <div className="scroll-cue">Scroll to play</div>
      </header>

      <main>
        <section className="scene" id="s-testdino" aria-labelledby="h-td">
          <SceneHead id="h-td" data={testdino} />
          <div className="stage">
            <figure className="diagram">
              <svg
                className="pipe"
                viewBox="0 0 1000 420"
                role="img"
                aria-label="A scheduled report flows from Cron through Kafka to a report worker, which renders the PDF on worker threads and delivers it by email and Slack. A retried duplicate is skipped."
              >
                <path className="wire" d="M210 215 H300" />
                <path className="wire" d="M460 215 H550" />
                <path className="wire" d="M730 215 C790 215 790 140 840 140" />
                <path className="wire" d="M730 215 C790 215 790 320 840 320" />
                <text className="edge" x="255" y="198" textAnchor="middle">event</text>
                <text className="edge" x="505" y="198" textAnchor="middle">consume</text>
                <text className="edge" x="800" y="118" textAnchor="middle">deliver</text>
                <text className="edge" x="800" y="338" textAnchor="middle">deliver</text>
                <g className="node">
                  <rect x="60" y="180" width="150" height="70" rx="8" />
                  <text x="135" y="212" textAnchor="middle">Schedule</text>
                  <text className="sub" x="135" y="236" textAnchor="middle">cron, per team</text>
                </g>
                <g className="node" id="n-kafka">
                  <rect x="300" y="180" width="160" height="70" rx="8" />
                  <text x="380" y="212" textAnchor="middle">Kafka</text>
                  <text className="sub" x="380" y="236" textAnchor="middle">one event per report</text>
                </g>
                <g className="node">
                  <rect x="550" y="165" width="180" height="100" rx="8" />
                  <text x="640" y="197" textAnchor="middle">Report worker</text>
                  {[215, 229, 243].map((y) => (
                    <Fragment key={y}>
                      <rect className="thread" x="575" y={y} width="130" height="7" rx="3" />
                      <rect className="thread-fill" x="575" y={y} width="0" height="7" rx="3" />
                    </Fragment>
                  ))}
                </g>
                <text className="note" x="640" y="300" textAnchor="middle">PDF on worker threads, back-pressure</text>
                <g className="node">
                  <rect x="840" y="110" width="120" height="60" rx="8" />
                  <text x="900" y="147" textAnchor="middle">Email</text>
                </g>
                <g className="node">
                  <rect x="840" y="290" width="120" height="60" rx="8" />
                  <text x="900" y="327" textAnchor="middle">Slack</text>
                </g>
                <text className="note" x="640" y="380" textAnchor="middle">each report carries one dedupe key, so a retry is skipped</text>
                <circle className="packet" id="pk" cx="135" cy="215" r="9" />
                <circle className="packet" id="pk2" cx="640" cy="215" r="9" />
                <circle className="dup" id="dup" cx="640" cy="215" r="9" />
                <text className="stamp" id="stamp" x="900" y="92" textAnchor="middle">duplicate skipped</text>
              </svg>
              <figcaption className="diagram-caption">
                Representative architecture of Custom Reports v2, drawn from my own work. No product UI or customer data is shown.
              </figcaption>
            </figure>
          </div>
          <Highlights lines={testdino.highlights} />
        </section>
        <Notes id="n-testdino" data={notes.testdino} />

        <section className="scene" id="s-proctord" aria-labelledby="h-pd">
          <div className="redflash" id="redflash" />
          <SceneHead id="h-pd" data={proctord} />
          <div className="stage stage-split">
            <figure className="diagram">
              <svg
                className="pipe flow"
                viewBox="0 0 560 456"
                role="img"
                aria-label="A tool call from an AI coding agent reaches the proctord hook, then the policy engine. It is allowed with exit code 0 or denied with exit code 2 and a reason, and every call is written to the audit log."
              >
                <g className="node">
                  <rect x="170" y="8" width="220" height="58" rx="8" />
                  <text x="280" y="33" textAnchor="middle">AI coding agent</text>
                  <text className="sub" x="280" y="52" textAnchor="middle">Claude Code, Codex, OpenCode</text>
                </g>
                <path className="wire" d="M280 66 V90" />
                <text className="edge" x="292" y="84">tool call</text>
                <g className="node">
                  <rect x="170" y="92" width="220" height="58" rx="8" />
                  <text x="280" y="117" textAnchor="middle">proctord hook</text>
                  <text className="sub" x="280" y="136" textAnchor="middle">checks it before it runs</text>
                </g>
                <path className="wire" d="M280 150 V174" />
                <g className="node">
                  <rect x="150" y="176" width="260" height="66" rx="8" />
                  <text x="280" y="203" textAnchor="middle">Policy engine</text>
                  <text className="sub" x="280" y="223" textAnchor="middle">the daemon, or the hook on its own</text>
                </g>
                <path className="wire" d="M240 242 C200 260 170 262 140 280" />
                <path className="wire" d="M320 242 C360 260 390 262 420 280" />
                <g className="node allow">
                  <rect x="30" y="282" width="210" height="58" rx="8" />
                  <text x="135" y="307" textAnchor="middle">allow</text>
                  <text className="sub" x="135" y="326" textAnchor="middle">exit 0, the call runs</text>
                </g>
                <g className="node deny">
                  <rect x="320" y="282" width="210" height="58" rx="8" />
                  <text x="425" y="307" textAnchor="middle">deny</text>
                  <text className="sub" x="425" y="326" textAnchor="middle">exit 2, with a reason</text>
                </g>
                <path className="wire" d="M135 340 C135 356 200 360 240 378" />
                <path className="wire" d="M425 340 C425 356 360 360 320 378" />
                <g className="node">
                  <rect x="140" y="380" width="280" height="58" rx="8" />
                  <text x="280" y="405" textAnchor="middle">Audit log</text>
                  <text className="sub" x="280" y="424" textAnchor="middle">SQLite, secrets redacted</text>
                </g>
                <text className="note" x="280" y="452" textAnchor="middle">the same log streams to the live dashboard over WebSockets</text>
              </svg>
              <figcaption className="diagram-caption">
                How a tool call is checked. If the daemon is down, the hook applies every rule itself.
              </figcaption>
            </figure>
            <div
              className="term"
              id="term"
              role="img"
              aria-label="Proctord allows git status and blocks rm -rf, a force push to main and reading .env, each with exit code 2."
            >
              <div className="bar3">
                <i />
                <i />
                <i />
              </div>
              {terminal.map((row) => (
                <Fragment key={row.cmd}>
                  <div className="line">
                    <span className="p">agent › </span>
                    {row.cmd}
                  </div>
                  <div className={`line ${row.verdict}${row.verdict === 'no' ? ' blk' : ''}`}>
                    {row.text} {row.why && <span className="why">{row.why}</span>}
                  </div>
                </Fragment>
              ))}
            </div>
          </div>
          <Highlights lines={proctord.highlights} />
          <Links links={proctord.links} />
        </section>
        <Notes
          id="n-proctord"
          data={notes.proctord}
          gallery={[
            { src: pdDashboard, alt: 'Proctord dashboard: tool calls, blocked calls, calls per hour and a live stream of every call' },
            { src: pdSessions, alt: 'Proctord sessions view: each agent session with its tool calls' },
          ]}
        />

        <section className="scene" id="s-med" aria-labelledby="h-md">
          <SceneHead id="h-md" data={medicine} />
          <ol className="steps" aria-label="From a seller's photos to a credited wallet">
            {medicine.steps.map((s, i) => (
              <li key={s}>
                <span className="n">{String(i + 1).padStart(2, '0')}</span>
                {s}
              </li>
            ))}
          </ol>
          <div className="fan" id="fan">
            <figure>
              <img src={medLedger} alt="Seller wallet ledger" />
            </figure>
            <figure>
              <img src={medPayment} alt="Checkout with Razorpay payment options" />
            </figure>
            <figure>
              <img src={medOrders} alt="Order history" />
            </figure>
          </div>
          <Highlights lines={medicine.highlights} />
          <Links links={medicine.links} />
        </section>
        <Notes
          id="n-medicine"
          data={notes.medicine}
          gallery={[
            { src: medAdmin, alt: 'Admin console for approving listings' },
            { src: medInventory, alt: 'Seller inventory' },
            { src: medUsers, alt: 'User and role management' },
            { src: medCart, alt: 'Buyer cart' },
          ]}
        />

        <section className="double" id="double" aria-labelledby="h-double">
          <div className="double-track">
            <div className="double-intro">
              <p className="slate">Earlier full-stack work</p>
              <h2 id="h-double">Double feature</h2>
              <p>Two products I built end to end before TestDino: the frontend, the API, auth, payments and the database.</p>
            </div>
            {features.map((f) => (
              <article className="feature" key={f.title} aria-labelledby={`h-${slug(f.title)}`}>
                <div className="reel">
                  {f.shots.map((k, i) => (
                    <img key={k} src={shots[k]} alt={i === 0 ? `${f.title} screenshot` : ''} loading="lazy" />
                  ))}
                </div>
                <div className="feature-copy">
                  <p className="slate">
                    {f.strap}, {f.year}
                  </p>
                  <h3 id={`h-${slug(f.title)}`}>{f.title}</h3>
                  <p className="summary">{f.summary}</p>
                  <ul className="built">
                    {f.built.map((b) => (
                      <li key={b}>
                        <Rich text={b} />
                      </li>
                    ))}
                  </ul>
                  <ul className="chips">
                    {f.stack.map((t) => (
                      <li key={t}>{t}</li>
                    ))}
                  </ul>
                  <Links links={f.links} />
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="story" id="story" aria-labelledby="h-story">
          <p className="slate">2023 to now</p>
          <h2 id="h-story">The story so far</h2>
          <div className="timeline-wrap">
          <span className="tl-line" aria-hidden="true" />
          <ol className="timeline">
            {story.map((e) => (
              <li key={e.when + e.what}>
                <time>{e.when}</time>
                <p>
                  {e.what}
                  {e.detail && <span>{e.detail}</span>}
                </p>
              </li>
            ))}
          </ol>
          </div>

        </section>

        <section className="honours" id="honours" aria-labelledby="h-honours">
          <h2 id="h-honours">Honours</h2>
          <ul className="laurels">
            {laurels.map((l) => (
              <li key={l.title}>
                <figure className="laurel">
                  <div className="wreath">
                    <Wreath />
                    <p className={l.rank.length > 3 ? 'rank long' : 'rank'}>
                      {l.rank}
                      <span>{l.sub}</span>
                    </p>
                  </div>
                  <figcaption>
                    <strong>{l.title}</strong>
                    {l.org}, {l.year}
                  </figcaption>
                </figure>
              </li>
            ))}
          </ul>

          <h3 className="certs-title">Certificates</h3>
          <ul className="seals">
            {certificates
              .filter((c) => c.featured)
              .map((c) => (
                <li key={c.title}>
                  <Seal />
                  <p className="cert-name">{c.title}</p>
                  <p className="cert-meta">
                    {c.issuer}, {c.year}
                  </p>
                  {c.href && (
                    <a href={c.href} target="_blank" rel="noreferrer" aria-label={`Verify ${c.title}`}>
                      Verify
                    </a>
                  )}
                </li>
              ))}
          </ul>
          <details className="more-certs">
            <summary>and {certificates.filter((c) => !c.featured).length} more</summary>
            <ul className="certs">
              {certificates
                .filter((c) => !c.featured)
                .map((c) => (
                  <li key={c.title}>
                    <span className="cert-name">{c.title}</span>
                    <span className="cert-meta">
                      {c.issuer}, {c.year}
                    </span>
                    {c.href ? (
                      <a href={c.href} target="_blank" rel="noreferrer" aria-label={`Verify ${c.title}`}>
                        Verify
                      </a>
                    ) : (
                      <span />
                    )}
                  </li>
                ))}
            </ul>
          </details>
        </section>
      </main>

      <footer className="credits" id="credits">
        <h2>Credits</h2>
        <dl className="roll">
          {credits.map((group, gi) => (
            <Fragment key={gi}>
              {gi > 0 && <dd className="sp" />}
              {group.map((c) => (
                <Fragment key={c.role}>
                  <dt>{c.role}</dt>
                  <dd>
                    {c.names.map((n, i) => (
                      <Fragment key={n}>
                        {i > 0 && <br />}
                        {n}
                      </Fragment>
                    ))}
                  </dd>
                </Fragment>
              ))}
            </Fragment>
          ))}
        </dl>
        <div className="endcard" id="contact">
          <h2>Next: your team</h2>
          <p>I'm looking for a junior backend role and I'm open to relocating. The fastest way to reach me is email.</p>
          <div className="actions">
            <a className="btn primary" href={`mailto:${profile.email}`}>
              Email me
            </a>
            <a className="btn ghost" href={profile.github} target="_blank" rel="noreferrer">
              GitHub
            </a>
            <a className="btn ghost" href={profile.linkedin} target="_blank" rel="noreferrer">
              LinkedIn
            </a>
            <a className="btn ghost" href={resumeUrl} target="_blank" rel="noreferrer">
              Resume (PDF)
            </a>
          </div>
          <p className="elsewhere">
            Also on{' '}
            <a href={profile.leetcode} target="_blank" rel="noreferrer">
              LeetCode
            </a>{' '}
            and{' '}
            <a href={profile.gfg} target="_blank" rel="noreferrer">
              GeeksforGeeks
            </a>
          </p>
          <p className="fine">Ankit Tiwari, 2026</p>
        </div>
      </footer>
    </div>
  );
}
