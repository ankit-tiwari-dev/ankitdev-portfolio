// Every word on the page lives here. Edit content without touching layout.

export const profile = {
  name: { first: 'Ankit', last: 'Tiwari' },
  role: 'Backend Engineer',
  email: 'ankit827691@gmail.com',
  github: 'https://github.com/ankit-tiwari-dev',
  linkedin: 'https://www.linkedin.com/in/ankit-tiwari-at23',
  leetcode: 'https://leetcode.com/u/Ankit_Tiwari_2306/',
  gfg: 'https://www.geeksforgeeks.org/profile/ankit89tl1',
};

export const nav = [
  { id: 'about', label: 'About' },
  { id: 'experience', label: 'Experience' },
  { id: 'work', label: 'Selected work' },
  { id: 'honours', label: 'Honours' },
  { id: 'contact', label: 'Contact' },
];

export const about = {
  tagline:
    'I build backend services in TypeScript and Go that deliver every message exactly once, and Proctord, an open-source guardrail that stops AI coding agents before they do damage.',
  paragraphs: [
    "I'm a backend engineer intern at **TestDino** in Surat, where I led Custom Reports v2 across seven services and have shipped **80+ merged PRs** across eight production services. I like the unglamorous parts of backend work: idempotent delivery, back-pressure, access scopes, and tests that catch a bug in CI before a customer does.",
    "Outside work I build tools of my own, like **Proctord**, with 90%+ line coverage enforced in CI. I finished my BCA in 2026 and I'm looking for a junior backend role; I'm open to relocating.",
  ],
  stats: [
    { value: '80+', label: 'merged PRs at TestDino' },
    { value: '8', label: 'production services' },
    { value: '135+', label: 'QA cases automated' },
  ],
};

export type ExperienceItem = {
  role: string;
  org: string;
  when: string;
  points: string[];
  stack: string[];
  links?: { label: string; href: string }[];
};

export const experience: ExperienceItem[] = [
  {
    role: 'Backend Engineer Intern',
    org: 'TestDino',
    when: 'Aug 2026 — Present',
    points: [
      'Led **Custom Reports v2** across 7 services: scheduled PDF reports delivered by email and Slack.',
      'Moved PDF rendering to **Node.js worker threads** with back-pressure, and made report delivery **idempotent**.',
      'Built a **Kafka consumer** for usage alerts that fires exactly once across replicas.',
      'Added tag filtering to the pass-rate, flakiness and duration trend APIs in **Go** over TimescaleDB.',
      'Shipped custom defect types, billing quota alerts, and **135+ Playwright** tests running in CI.',
    ],
    stack: ['TypeScript', 'Go', 'Node.js', 'Kafka', 'PostgreSQL', 'TimescaleDB', 'Playwright', 'Docker'],
  },
  {
    role: 'Creator',
    org: 'Proctord',
    when: '2026',
    points: [
      'Guardrails for **Claude Code, Codex and OpenCode**: every tool call is checked before it runs.',
      'Shipped **0.4 on npm** as a CLI, with a non-root Docker image, a SQLite audit log and a live WebSocket dashboard.',
    ],
    stack: ['TypeScript', 'Node.js', 'SQLite', 'WebSockets', 'React 19', 'Docker'],
    links: [
      { label: 'npm', href: 'https://www.npmjs.com/package/proctord' },
      { label: 'CLI on GitHub', href: 'https://github.com/ankit-tiwari-dev/proctord-cli' },
      { label: 'Dashboard on GitHub', href: 'https://github.com/ankit-tiwari-dev/Proctord' },
    ],
  },
  {
    role: 'BCA',
    org: "BMCCA, Surat",
    when: '2023 — 2026',
    points: ["Graduated with GPA **8.09 / 10**. Three competition wins and the Dean's List while studying."],
    stack: [],
  },
];

/* ---------- selected work: full case studies ---------- */

export type CaseStudy = {
  id: string;
  eyebrow: string;
  title: string;
  meta: string;
  summary: string;
  built: string[];
  stack: string[];
  links: { label: string; href: string }[];
  visual: 'report' | 'proctord' | 'medicine';
  note?: string;
};

export const cases: CaseStudy[] = [
  {
    id: 'testdino',
    eyebrow: 'TestDino · Backend Engineer Intern',
    title: 'Reports that arrive once',
    meta: 'Aug 2026 — Present · TypeScript, Go',
    summary:
      "I led Custom Reports v2, the scheduled reporting service, across seven of TestDino's services. A team's schedule produces a PDF report and delivers it by email and Slack, and a retry never sends it twice.",
    built: [
      'Led **Custom Reports v2 end to end** across 7 services: scheduled PDF reports delivered by email and Slack.',
      'Moved PDF rendering to **Node.js worker threads** with back-pressure, keeping the APIs responsive under load.',
      'Built a **Kafka consumer** for usage alerts that fires exactly once across replicas, and made report delivery idempotent.',
      'Added tag filtering to the pass-rate, flakiness and duration **trend APIs in Go** over TimescaleDB.',
      'Closed **access-token scope gaps** in the integration service, each covered by route-level tests.',
      'Shipped **custom defect types** and **billing quota alerts**, and set up the company’s self-hosted web analytics on a Linux server behind Cloudflare.',
    ],
    stack: ['TypeScript', 'Go', 'Node.js', 'Kafka', 'PostgreSQL', 'TimescaleDB', 'Playwright', 'Docker'],
    links: [],
    visual: 'report',
    note: 'Representative architecture of Custom Reports v2, drawn from my own work. No product UI or customer data is shown.',
  },
  {
    id: 'proctord',
    eyebrow: 'Open source · MIT',
    title: 'Proctord',
    meta: '2026 · TypeScript, Node.js · npm 0.4',
    summary:
      'An open-source guardrail layer for AI coding agents. Every tool call is checked before it runs; a destructive one is denied with a reason the agent can read. If the daemon is down, the hook applies every rule itself.',
    built: [
      'Hooks into **Claude Code, Codex and OpenCode**. Each tool call is allowed, denied with a reason, or sent to you.',
      'Blocks **recursive deletes, force pushes, hard resets** and reads of credential files (.env, *.pem, ~/.ssh); 25 more rules can be switched on, off or to observe-only.',
      '**Design rules**: a repo writes down its decisions, a write that breaks one is stopped, and `proctord check-design` fails the branch in CI.',
      'An optional **Supervisor** judges what rules cannot write down, using your Claude Code login or your own API key.',
      'A **SQLite audit log** with secrets redacted, streamed to a live dashboard over WebSockets; **90%+ coverage** enforced in CI.',
      'Ships as a **non-root Docker image** and on npm as `proctord`.',
    ],
    stack: ['TypeScript', 'Node.js', 'SQLite', 'WebSockets', 'React 19', 'Docker', 'GitHub Actions'],
    links: [
      { label: 'CLI on GitHub', href: 'https://github.com/ankit-tiwari-dev/proctord-cli' },
      { label: 'Dashboard on GitHub', href: 'https://github.com/ankit-tiwari-dev/Proctord' },
      { label: 'Docs', href: 'https://ankit-tiwari-dev.github.io/proctord-cli/' },
      { label: 'npm', href: 'https://www.npmjs.com/package/proctord' },
    ],
    visual: 'proctord',
  },
  {
    id: 'medicine',
    eyebrow: 'Full backend · 2025',
    title: 'Medicine Resale Platform',
    meta: 'Node.js, Express, MongoDB, Razorpay',
    summary:
      'The backend and storefront for a marketplace of unused medicine, with buyer, seller, rider and admin roles. Listings are checked before they go live, payments are verified by signature, and every payout lands in a wallet ledger.',
    built: [
      'The **backend for a marketplace** with buyer, seller, rider and admin roles, from listing to delivery.',
      'Razorpay payments verified by **HMAC signature**; orders and payments written together in **MongoDB transactions**.',
      'A **wallet ledger** with withdrawal requests, plus **dispute and KYC** workflows.',
      'Listings screened by an **AI vision model** and fixed rules, with **OCR** (Tesseract.js) to read medicine details.',
      'Rider pickup with proof, **admin approval** before a listing goes live, rate limiting and input sanitisation.',
    ],
    stack: ['Node.js', 'Express', 'MongoDB', 'Razorpay', 'Groq Vision', 'Tesseract.js', 'React'],
    links: [
      { label: 'Live site', href: 'https://medicine-resale-platform.vercel.app' },
      { label: 'Code on GitHub', href: 'https://github.com/ankit-tiwari-dev/Medicine-Resale-Platform' },
    ],
    visual: 'medicine',
  },
];

export const medicineSteps = [
  'A seller uploads photos of the medicine',
  'OCR and a vision model check the listing',
  'An admin approves it',
  'A rider collects it with proof',
  'A buyer pays through Razorpay',
  "The seller's wallet is credited",
];

/** The Proctord demo, as in the proctord-cli README. */
export const terminal: { cmd: string; verdict: 'ok' | 'no'; text: string; why?: string }[] = [
  { cmd: 'git status', verdict: 'ok', text: '✓ allowed (exit 0)' },
  { cmd: 'rm -rf ../shared', verdict: 'no', text: '✕ blocked (exit 2)', why: 'recursive delete' },
  { cmd: 'git push --force origin main', verdict: 'no', text: '✕ blocked (exit 2)', why: 'force push' },
  { cmd: 'cat .env', verdict: 'no', text: '✕ blocked (exit 2)', why: 'credential file' },
];

/* ---------- earlier projects ---------- */

export type Project = {
  title: string;
  strap: string;
  year: string;
  summary: string;
  built: string[];
  stack: string[];
  links: { label: string; href: string }[];
  shot: string; // asset key resolved in App
  alt: string;
};

export const moreProjects: Project[] = [
  {
    title: 'CareerPath AI',
    strap: 'AI career planning',
    year: '2025',
    summary: 'A career counselling platform that tests what you know, then builds a learning roadmap around your goals.',
    built: [
      'Skill quizzes generated by **Llama 3.3** (Groq), tailored to each person’s background and goals.',
      'Personalised **roadmaps** with milestones, resources and progress tracking.',
      'Paid plans through **Razorpay**, Google OAuth or email OTP, JWT access and refresh tokens, and an admin dashboard.',
    ],
    stack: ['React 19', 'Vite', 'Node.js', 'Express 5', 'MongoDB', 'Groq Llama 3.3', 'Razorpay', 'Cloudinary'],
    links: [{ label: 'Live site', href: 'https://career-path-aii.vercel.app' }],
    shot: 'cpDashboard',
    alt: 'CareerPath AI dashboard showing a career readiness score and roadmap',
  },
  {
    title: 'SafeSpend',
    strap: 'Personal finance',
    year: '2025',
    summary: 'A finance tracker for income, expenses, budgets and savings goals, with charts that show where the money goes.',
    built: [
      'Income and expenses by category in a **searchable ledger** with Excel export.',
      'Monthly **budgets** per category with Safe, Warning and Exceeded status, and **savings goals** with progress.',
      'Email and password (**bcrypt**) or **Google OAuth 2.0**, JWT and refresh tokens, light and dark themes, avatar uploads.',
    ],
    stack: ['React', 'Node.js', 'Express', 'MongoDB', 'JWT', 'Google OAuth', 'Cloudinary'],
    links: [
      { label: 'Live site', href: 'https://safespend-pro.vercel.app' },
      { label: 'Code on GitHub', href: 'https://github.com/ankit-tiwari-dev/SafeSpend-Smart-Finance-Tracker' },
    ],
    shot: 'ssInflow',
    alt: 'SafeSpend dashboard showing income and expense charts',
  },
];

/* ---------- honours and certificates ---------- */

export const honours: { rank: string; title: string; org: string; year: string }[] = [
  { rank: '1st', title: 'Design Thinking competition', org: 'Bhagwan Mahavir University', year: '2024' },
  { rank: '2nd', title: 'Innovate Hackathon', org: 'BMCCA', year: '2025' },
  { rank: '3rd', title: 'Mindstorm competition', org: 'D.C. Patel and J.N.M. Patel Science College', year: '2025' },
  { rank: "Dean's List", title: 'Academic honour', org: 'BCA department', year: '2024 — 2025' },
];

export const certificates: { title: string; issuer: string; year: string; href?: string }[] = [
  {
    title: 'Build Real World AI Applications with Gemini and Imagen',
    issuer: 'Google Cloud',
    year: '2025',
    href: 'https://www.skills.google/public_profiles/84a2de7d-80aa-45ef-885b-e3bc61fbfc83/badges/15444917',
  },
  {
    title: 'Prompt Design in Vertex AI',
    issuer: 'Google Cloud',
    year: '2025',
    href: 'https://www.skills.google/public_profiles/84a2de7d-80aa-45ef-885b-e3bc61fbfc83/badges/15371646',
  },
  {
    title: 'DSA 160: Data Structures and Algorithms',
    issuer: 'GeeksforGeeks',
    year: '2024',
    href: 'https://www.geeksforgeeks.org/certificate/25b05a101ce37ce5729b8730c37fabd2',
  },
  {
    title: 'ESG Virtual Experience Program',
    issuer: 'Tata, via Forage',
    year: '2025',
    href: 'https://www.theforage.com/completion-certificates/j43dGscQHtJJ57N54/a77WE3de8qrxWferQ_j43dGscQHtJJ57N54_696f1f2498c76d180df723ed_1768924775137_completion_certificate.pdf',
  },
  {
    title: 'Full Stack Developer Bootcamp',
    issuer: 'GeeksforGeeks',
    year: '2024',
    href: 'https://media.geeksforgeeks.org/courses/certificates/f7ca4a953e05e905bf8bd683b307db6c.pdf',
  },
  { title: 'JavaScript (Basic)', issuer: 'HackerRank', year: '2024', href: 'https://www.hackerrank.com/certificates/fffbc268a7c3' },
  { title: 'Java (Basic)', issuer: 'HackerRank', year: '2024', href: 'https://www.hackerrank.com/certificates/f8a50fdbf418' },
  { title: 'Basics of Python', issuer: 'Infosys Springboard', year: '2024' },
  { title: 'Java Concepts', issuer: 'Infosys Springboard', year: '2024' },
  {
    title: 'HTML and CSS: Build Responsive Websites',
    issuer: 'Udemy',
    year: '2023',
    href: 'https://www.udemy.com/certificate/UC-daaee1e7-9a61-496e-8a55-2f2c8cdec134/',
  },
];
