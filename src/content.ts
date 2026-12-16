// Every word on the page lives here, so content changes never touch the layout or the animation.

export const profile = {
  name: { first: 'Ankit', last: 'Tiwari' },
  role: 'Backend Engineer Intern at TestDino, Surat',
  email: 'ankit827691@gmail.com',
  github: 'https://github.com/ankit-tiwari-dev',
  linkedin: 'https://www.linkedin.com/in/ankit-tiwari-at23',
  leetcode: 'https://leetcode.com/u/Ankit_Tiwari_2306/',
  gfg: 'https://www.geeksforgeeks.org/profile/ankit89tl1',
};

export const trailerTitles = [
  'Reports that arrive once, at TestDino',
  'Proctord, guardrails for AI coding agents',
  'Medicine Resale Platform, payments and ledger',
] as const;

/** Each scene: a title, a short summary, the key numbers, the points to keep, and (for one) its steps. */
export const scenes = {
  testdino: {
    slate: 'TestDino, Aug 2026 to now',
    title: 'Reports that arrive once',
    summary:
      "I led Custom Reports v2, the scheduled reporting service, across seven of TestDino's services. A team's schedule produces a PDF report and delivers it by email and Slack, and a retry never sends it twice. The diagram below is the shape of that system, drawn from my own work.",
    facts: [
      { value: '80+', label: 'merged PRs' },
      { value: '8', label: 'production services' },
      { value: '135+', label: 'QA cases automated' },
    ],
    highlights: [
      'I led **Custom Reports v2** across 7 services: scheduled PDF reports, by email and Slack.',
      'Rendering runs on **worker threads** with back-pressure, so the APIs stay responsive.',
      'When delivery retries, the duplicate is skipped. **Every report arrives once.**',
      '**80+ merged PRs** across 8 production services, in TypeScript and Go.',
    ],
  },
  proctord: {
    slate: 'Open source, MIT',
    title: 'Proctord',
    summary:
      'An open-source guardrail layer for AI coding agents, published on npm. Every tool call is checked before it runs; a destructive one is denied with a reason the agent can read.',
    facts: [
      { value: '3', label: 'coding agents supported' },
      { value: '90%+', label: 'coverage, enforced in CI' },
      { value: '0.4', label: 'released on npm' },
    ],
    highlights: [
      '**Proctord** checks every action Claude Code, Codex and OpenCode take, before it runs.',
      'Destructive commands are **blocked**, with a reason the agent can read.',
      'If its daemon is down, the hook applies every rule itself. **Protection never stops.**',
      'An SQLite audit log, a live WebSocket dashboard, and **90%+ coverage** enforced in CI.',
    ],
    links: [
      { label: 'CLI on GitHub', href: 'https://github.com/ankit-tiwari-dev/proctord-cli' },
      { label: 'Dashboard on GitHub', href: 'https://github.com/ankit-tiwari-dev/Proctord' },
    ],
  },
  medicine: {
    slate: 'Full backend',
    title: 'Medicine Resale Platform',
    summary:
      'The backend and storefront for a marketplace of unused medicine, with buyer, seller, rider and admin roles. Listings are checked before they go live, payments are verified by signature, and every payout lands in a wallet ledger.',
    facts: [
      { value: '4', label: 'user roles' },
      { value: 'HMAC', label: 'signed payments' },
      { value: 'OCR', label: 'listing checks' },
    ],
    steps: [
      'A seller uploads photos of the medicine',
      'OCR and a vision model check the listing',
      'An admin approves it',
      'A rider collects it with proof',
      'A buyer pays through Razorpay',
      "The seller's wallet is credited",
    ],
    highlights: [
      'A verified marketplace for unused medicine: **buyers, sellers, riders and admins**.',
      'Razorpay payments verified by **HMAC signature**, written with orders in MongoDB transactions.',
      'A **wallet ledger** with withdrawals, plus dispute and KYC workflows.',
    ],
    links: [{ label: 'Code on GitHub', href: 'https://github.com/ankit-tiwari-dev/Medicine-Resale-Platform' }],
  },
};

/** The Proctord demo, as in the proctord-cli README: allow git status, block the rest with exit 2. */
export const terminal: { cmd: string; verdict: 'ok' | 'no'; text: string; why?: string }[] = [
  { cmd: 'git status', verdict: 'ok', text: '✓ allowed (exit 0)' },
  { cmd: 'rm -rf ../shared', verdict: 'no', text: '✕ blocked (exit 2)', why: 'recursive delete' },
  { cmd: 'git push --force origin main', verdict: 'no', text: '✕ blocked (exit 2)', why: 'force push' },
  { cmd: 'cat .env', verdict: 'no', text: '✕ blocked (exit 2)', why: 'credential file' },
];

export const credits: { role: string; names: string[] }[][] = [
  [
    { role: 'Languages', names: ['TypeScript, JavaScript, Go, SQL'] },
    { role: 'Backend', names: ['Node.js, Express, REST, microservices, WebSockets'] },
    { role: 'Data and messaging', names: ['PostgreSQL, MongoDB, Redis, Kafka, TimescaleDB, SQLite'] },
    { role: 'Testing and tools', names: ['Playwright, Vitest, Docker, GitHub Actions, Linux'] },
    { role: 'Security', names: ['JWT, OAuth 2.0, RBAC, token scopes'] },
  ],
  [
    { role: 'Education', names: ['BCA, BMCCA Surat, 2023 to 2026, GPA 8.09'] },
    { role: 'Awards', names: ['1st place, Design Thinking (BMU)', '2nd place, Innovate Hackathon', '3rd place, Mindstorm competition'] },
  ],
];

/* ---------- case notes: the full story after each film scene ---------- */

export type CaseNotes = {
  built: string[];
  flow: string[];
  stack: string[];
  facts?: { value: string; label: string }[];
  links: { label: string; href: string }[];
  gallery?: { src: string; alt: string }[];
};

export const notes: Record<'testdino' | 'proctord' | 'medicine', Omit<CaseNotes, 'gallery'>> = {
  testdino: {
    facts: [
      { value: '80+', label: 'merged PRs' },
      { value: '8', label: 'production services' },
      { value: '135+', label: 'manual QA cases automated' },
    ],
    built: [
      'Led **Custom Reports v2** end to end across 7 services: scheduled PDF reports delivered by email and Slack.',
      'Moved PDF rendering to **Node.js worker threads** with back-pressure, keeping the APIs responsive under load.',
      'Built a **Kafka consumer** for usage alerts that fires exactly once across replicas.',
      'Made report delivery **idempotent**: a retry never sends the same report twice.',
      'Added tag filtering to the pass-rate, flakiness and duration **trend APIs in Go** over TimescaleDB.',
      'Closed **access-token scope gaps** in the integration service, each covered by route-level tests.',
      'Shipped **custom defect types** and **billing quota alerts**.',
      'Automated **135+ manual QA cases** as Playwright end-to-end tests running in CI.',
      "Set up the company's **self-hosted web analytics** on a Linux server behind Cloudflare.",
    ],
    flow: [
      'A schedule fires for a team',
      'A Kafka event is consumed once',
      'A worker renders the PDF on worker threads',
      'Email and Slack delivery, safe to retry',
    ],
    stack: ['TypeScript', 'Go', 'Node.js', 'Kafka', 'PostgreSQL', 'TimescaleDB', 'MongoDB', 'Playwright', 'Docker'],
    links: [],
  },
  proctord: {
    facts: [
      { value: '3', label: 'coding agents supported' },
      { value: '90%+', label: 'line coverage, enforced in CI' },
      { value: '0.4', label: 'published on npm' },
    ],
    built: [
      'Hooks into **Claude Code, Codex and OpenCode**. Every tool call is checked before it runs: allowed, denied with a reason the agent can read, or sent to you.',
      'Blocks **recursive deletes, force pushes, hard resets** and reads of credential files (.env, *.pem, ~/.ssh). 25 more rules can be switched on, off or to observe-only.',
      '**Design rules**: a repo writes down its decisions, such as "the backend imports no npm package". A write that breaks one is stopped, and `proctord check-design` fails the branch in CI.',
      'An optional **Supervisor**, a second and slower layer, judges what rules cannot write down, using your Claude Code login or your own API key.',
      '**Fail-safe**: if the daemon is down, the hook applies every rule itself.',
      'An **SQLite audit log** with secrets redacted, and a **live dashboard** that streams it over WebSockets.',
      'Ships as a **non-root Docker image** and on npm as `proctord`.',
    ],
    flow: [
      'The agent asks to run a tool',
      'The proctord hook receives the call',
      'The policy engine decides, in the daemon or in the hook',
      'Exit 0 allows it; exit 2 denies it with a reason',
      'Every call lands in the audit log and the dashboard',
    ],
    stack: ['TypeScript', 'Node.js', 'SQLite', 'WebSockets', 'React 19', 'Docker', 'GitHub Actions'],
    links: [
      { label: 'Docs', href: 'https://ankit-tiwari-dev.github.io/proctord-cli/' },
      { label: 'CLI on GitHub', href: 'https://github.com/ankit-tiwari-dev/proctord-cli' },
      { label: 'Dashboard on GitHub', href: 'https://github.com/ankit-tiwari-dev/Proctord' },
      { label: 'npm', href: 'https://www.npmjs.com/package/proctord' },
    ],
  },
  medicine: {
    built: [
      'The backend for a marketplace with **buyer, seller, rider and admin** roles, from listing to delivery.',
      'Razorpay payments verified by **HMAC signature**; orders and payments written together in **MongoDB transactions**.',
      'A **wallet ledger** with withdrawal requests, plus **dispute and KYC** workflows.',
      'Listings screened by an **AI vision model** and fixed rules, with **OCR** (Tesseract.js) to read medicine details.',
      'Rider pickup with proof, and **admin approval** before a listing goes live.',
      'The API is protected with **rate limiting** and input sanitisation.',
    ],
    flow: [
      'A seller uploads photos of the medicine',
      'OCR and the vision model check the listing',
      'An admin approves it and a rider collects it with proof',
      'A buyer pays through Razorpay',
      "The seller's wallet is credited",
    ],
    stack: ['Node.js', 'Express', 'MongoDB', 'Razorpay', 'Groq Vision', 'Tesseract.js', 'React'],
    links: [
      { label: 'Live site', href: 'https://medicine-resale-platform.vercel.app' },
      { label: 'Code on GitHub', href: 'https://github.com/ankit-tiwari-dev/Medicine-Resale-Platform' },
    ],
  },
};

/* ---------- double feature: earlier full-stack projects ---------- */

export type Feature = {
  title: string;
  strap: string;
  year: string;
  summary: string;
  built: string[];
  stack: string[];
  links: { label: string; href: string }[];
  shots: string[]; // asset keys, resolved in App
};

export const features: Feature[] = [
  {
    title: 'CareerPath AI',
    strap: 'AI career planning',
    year: '2025',
    summary: 'A career counselling platform that tests what you know, then builds a learning roadmap around your goals.',
    built: [
      'Skill quizzes generated by **Llama 3.3** (Groq), tailored to each person’s background and goals.',
      'Personalised **roadmaps** with milestones, resources and progress tracking.',
      'Paid plans through **Razorpay**: weekly, monthly and yearly.',
      'Sign-in with **Google OAuth** or email OTP; JWT access and refresh tokens, rate limiting and role-based access.',
      'An **admin dashboard** for users, AI usage and growth.',
    ],
    stack: ['React 19', 'Vite', 'Node.js', 'Express 5', 'MongoDB', 'Groq Llama 3.3', 'Razorpay', 'Cloudinary'],
    links: [{ label: 'Live site', href: 'https://career-path-aii.vercel.app' }],
    shots: ['cpDashboard', 'cpRoadmap', 'cpProfileDark', 'cpProfileLight'],
  },
  {
    title: 'SafeSpend',
    strap: 'Personal finance',
    year: '2025',
    summary: 'A finance tracker for income, expenses, budgets and savings goals, with charts that show where the money goes.',
    built: [
      'Income and expenses by category, in a **searchable ledger** with Excel export.',
      'Monthly **budgets** per category with Safe, Warning and Exceeded status.',
      '**Savings goals** with progress tracking.',
      'Sign-in with email and password (**bcrypt**) or **Google OAuth 2.0**, with JWT and refresh tokens.',
      'Server-side validation, light and dark themes, and avatar uploads on Cloudinary.',
    ],
    stack: ['React', 'Node.js', 'Express', 'MongoDB', 'JWT', 'Google OAuth', 'Cloudinary'],
    links: [
      { label: 'Live site', href: 'https://safespend-pro.vercel.app' },
      { label: 'Code on GitHub', href: 'https://github.com/ankit-tiwari-dev/SafeSpend-Smart-Finance-Tracker' },
    ],
    shots: ['ssInflow', 'ssBudgeting', 'ssTargets', 'ssTransactions'],
  },
];

/* ---------- the story so far ---------- */

export const story: { when: string; what: string; detail?: string }[] = [
  { when: '2023', what: 'Started my BCA at BMCCA, Surat' },
  { when: '2024 to 2025', what: "Three competition wins and the Dean's List", detail: 'All four are under Honours, below' },
  { when: '2025', what: 'Built CareerPath AI, SafeSpend and the Medicine Resale Platform' },
  { when: '2026', what: 'Finished my BCA', detail: 'GPA 8.09 / 10' },
  { when: 'Aug 2026', what: 'Joined TestDino as Backend Engineer Intern', detail: 'Microservices in TypeScript and Go' },
  { when: 'Dec 2026', what: 'Released Proctord 0.4 on npm', detail: 'Open source, MIT' },
];

export const nav = [
  { label: 'Work', href: '#s-testdino' },
  { label: 'Double feature', href: '#double' },
  { label: 'Story', href: '#story' },
  { label: 'Contact', href: '#contact' },
];

/* ---------- certificates, each with a link to verify it ---------- */

export const laurels: { rank: string; sub: string; title: string; org: string; year: string }[] = [
  { rank: '1st', sub: 'place', title: 'Design Thinking competition', org: 'Bhagwan Mahavir University', year: '2024' },
  { rank: '2nd', sub: 'place', title: 'Innovate Hackathon', org: 'BMCCA', year: '2025' },
  { rank: '3rd', sub: 'place', title: 'Mindstorm competition', org: 'D.C. Patel and J.N.M. Patel Science College', year: '2025' },
  { rank: "Dean's", sub: 'List', title: 'Academic honour', org: 'BCA department', year: '2024 to 2025' },
];

/** featured: shown up front; the rest sit behind "and N more". */
export const certificates: { title: string; issuer: string; year: string; href?: string; featured?: boolean }[] = [
  { title: 'Build Real World AI Applications with Gemini and Imagen', issuer: 'Google Cloud', year: '2025', featured: true,
    href: 'https://www.skills.google/public_profiles/84a2de7d-80aa-45ef-885b-e3bc61fbfc83/badges/15444917' },
  { title: 'Prompt Design in Vertex AI', issuer: 'Google Cloud', year: '2025', featured: true,
    href: 'https://www.skills.google/public_profiles/84a2de7d-80aa-45ef-885b-e3bc61fbfc83/badges/15371646' },
  { title: 'ESG Virtual Experience Program', issuer: 'Tata, via Forage', year: '2025',
    href: 'https://www.theforage.com/completion-certificates/j43dGscQHtJJ57N54/a77WE3de8qrxWferQ_j43dGscQHtJJ57N54_696f1f2498c76d180df723ed_1768924775137_completion_certificate.pdf' },
  { title: 'DSA 160: Data Structures and Algorithms', issuer: 'GeeksforGeeks', year: '2024', featured: true,
    href: 'https://www.geeksforgeeks.org/certificate/25b05a101ce37ce5729b8730c37fabd2' },
  { title: 'Full Stack Developer Bootcamp', issuer: 'GeeksforGeeks', year: '2024',
    href: 'https://media.geeksforgeeks.org/courses/certificates/f7ca4a953e05e905bf8bd683b307db6c.pdf' },
  { title: 'JavaScript (Basic)', issuer: 'HackerRank', year: '2024', href: 'https://www.hackerrank.com/certificates/fffbc268a7c3' },
  { title: 'Java (Basic)', issuer: 'HackerRank', year: '2024', href: 'https://www.hackerrank.com/certificates/f8a50fdbf418' },
  { title: 'Basics of Python', issuer: 'Infosys Springboard', year: '2024' },
  { title: 'Java Concepts', issuer: 'Infosys Springboard', year: '2024' },
  { title: 'HTML and CSS: Build Responsive Websites', issuer: 'Udemy', year: '2023',
    href: 'https://www.udemy.com/certificate/UC-daaee1e7-9a61-496e-8a55-2f2c8cdec134/' },
];
