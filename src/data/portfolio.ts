export type ModuleKey =
  | 'dashboard'
  | 'projects'
  | 'skills'
  | 'achievements'
  | 'why-hire'
  | 'contact';

export type ProjectRecord = {
  id: string;
  title: string;
  strapline: string;
  summary: string;
  description: string;
  impact: string;
  status: string;
  year: string;
  stack: string[];
  features: string[];
  highlights: string[];
  links: {
    github?: string;
    live?: string;
  };
  flow: string[];
  deep_specs?: {
    architecture: string;
    tech_rationale: string;
    challenges_solved: string[];
    ai_integration?: string;
  };
  isRestricted?: boolean;
  thumbnail?: string;
  images?: string[];
  category: string[];
  featured?: boolean;
};

export type SkillRecord = {
  id: string;
  name: string;
  category: 'Interface' | 'Platform' | 'Data' | 'AI Systems' | 'Delivery' | 'Programming';
  related: string[];
  usedIn: string[];
  note: string;
};

export type AchievementRecord = {
  id: string;
  title: string;
  organization: string;
  date: string;
  type: 'award' | 'milestone';
  description: string;
  outcome: string;
};

export type CertificationRecord = {
  id: string;
  title: string;
  issuer: string;
  date: string;
  url: string;
  details: string;
};

export type ContactRecord = {
  label: string;
  value: string;
  href: string;
};

export const portfolioData = {
  identity: {
    name: 'Ankit Tiwari',
    role: 'Backend Engineer Intern @ TestDino',
    focus: 'Backend Services, Test Automation & Developer Tools',
    location: 'Surat, India',
    availability: 'Backend Engineer Intern at TestDino',
    summary:
      'Backend Engineer Intern at TestDino since August 2026, working on its TypeScript microservices, Playwright end-to-end tests and CI/CD. Outside work I build Proctord, an open-source supervisor that checks every tool call an AI coding agent makes before it runs.',
  },
  stats: [
    { label: 'Merged PRs at TestDino', value: '100+' },
    { label: 'REST APIs Built', value: '60+' },
    { label: 'Achievements', value: '05+' },
  ],
  commandCenter: {
    placeholder: 'Query the portfolio system. Example: /projects or "show AI work"',
    commands: [
      { id: '/projects', label: 'Projects', prompt: 'Show projects', module: 'projects' as ModuleKey },
      { id: '/skills', label: 'Skills', prompt: 'Show skills', module: 'skills' as ModuleKey },
      { id: '/achievements', label: 'Achievements', prompt: 'Show achievements', module: 'achievements' as ModuleKey },
      { id: '/why-hire-me', label: 'Why Hire Me', prompt: 'Why hire Ankit?', module: 'why-hire' as ModuleKey },
      { id: '/contact', label: 'Contact', prompt: 'Show contact info', module: 'contact' as ModuleKey },
      { id: '/explore', label: 'Explore Me', prompt: 'Guide me through the portfolio', module: 'dashboard' as ModuleKey },
    ],
  },
  projects: [
    {
      id: 'proctord',
      title: 'Proctord',
      strapline: 'Guardrails & Audit Log for AI Coding Agents',
      summary: 'An open-source local supervisor that checks every tool call an AI coding agent makes before it runs, and records all of them.',
      description:
        'Proctord hooks into Claude Code, OpenAI Codex and OpenCode. Before the agent runs a tool, the hook asks Proctord, which allows it, denies it with a reason the agent can read, asks the human, or allows it with an instruction. A companion dashboard shows sessions, tool calls and blocked actions live.',
      impact: 'Blocks secret reads and risky commands (rm -rf outside the project, force pushes, cat .env) while keeping a full, local audit trail.',
      status: 'Live on npm',
      year: '2026',
      stack: ['TypeScript', 'Node.js', 'SQLite', 'React 19', 'Recharts', 'Playwright', 'GitHub Actions'],
      features: [
        'Policy engine with allow / deny / ask verdicts',
        'Per-project daemon over named pipe / Unix socket',
        'SQLite audit trail with secrets redacted',
        'Session context and handoffs between agent sessions',
      ],
      highlights: [
        'Works with three agents through one rule set.',
        'Runs 100% locally: nothing is sent anywhere.',
        'Published on npm (v0.4.0) with docs, CI and a live dashboard.',
      ],
      links: {
        github: 'https://github.com/ankit-tiwari-dev/proctord-cli',
        live: 'https://ankit-tiwari-dev.github.io/proctord-cli/',
      },
      flow: ['Agent tool call', 'proctord hook', 'Policy engine', 'Audit trail + dashboard'],
      thumbnail: 'proctord_dashboard',
      images: ['proctord_dashboard', 'proctord_sessions'],
      category: ['Developer Tools', 'Open Source', 'Backend'],
      featured: true,
    },
    {
      id: 'careerpath-ai',
      title: 'CareerPath AI',
      strapline: 'AI-Powered Career Planning Platform',
      summary: 'An intelligent platform that helps users map their skills and find the best learning paths for their careers.',
      description:
        'A full-stack career intelligence tool that uses AI to analyze skills, suggest personalized roadmaps, and provide a clear dashboard for tracking progress.',
      impact: 'Simplifies career decision-making through personalized, data-driven recommendations.',
      status: 'Live',
      year: '2025',
      stack: ['React 19', 'Vite', 'Node.js', 'Express', 'MongoDB', 'Groq Llama', 'Razorpay', 'OAuth 2.0'],
      features: [
        'Dynamic skill assessment engine',
        'Personalized roadmap generation',
        'Admin analytics dashboard',
        'Payment and auth integration',
      ],
      highlights: [
        'Integrated AI into the product workflow rather than as a cosmetic add-on.',
        'Built dual-side visibility for both learner and administrator.',
        'Focused on decision quality, not just content generation.',
      ],
      links: {
        github: 'https://github.com/ankit-tiwari-dev/career_path_ai',
        live: 'https://career-path-aii.vercel.app',
      },
      flow: ['User input', 'Assessment engine', 'Recommendation logic', 'Progress dashboard'],
      thumbnail: 'cp_dash',
      images: ['cp_dash', 'cp_roadmap', 'cp_profile_dark', 'cp_profile_light'],
      category: ['AI/ML', 'Full Stack', 'React'],
      featured: true,
      deep_specs: {
        architecture: 'Modular Monolith with a clear separation between the Express API and the Reasoning Layer.',
        tech_rationale: 'React 19 was chosen for its improved concurrent rendering, which keeps the AI chat interface fluid during heavy data processing.',
        challenges_solved: [
          'Optimized Groq Llama inference latency by implementing prompt-caching strategies.',
          'Resolved state-desync issues in the multi-step assessment flow using a robust global state manager.',
        ],
        ai_integration: 'Utilizes Groq Llama 3 for real-time career path generation and Gemini API for multimodal document analysis.',
      },
    },
    {
      id: 'safespend',
      title: 'SafeSpend',
      strapline: 'Smart Finance & Expense Tracker',
      summary: 'A secure application that helps users track their spending, set budgets, and visualize their financial habits.',
      description:
        'A polished finance tool featuring real-time analytics, secure session management, and helpful insights into spending trends.',
      impact: 'Provides users with a clear and secure way to manage their personal finances.',
      status: 'Live',
      year: '2025',
      stack: ['React', 'Tailwind CSS', 'Node.js', 'Express', 'MongoDB', 'JWT', 'OAuth 2.0', 'Recharts'],
      features: [
        'Goal and budget management',
        'Realtime analytics views',
        'Protected sessions and auth flows',
        'Dual visual themes',
      ],
      highlights: [
        'Balanced premium UI treatment with operational clarity.',
        'Added secure auth and session handling for trust-sensitive data.',
        'Used charting intentionally to aid decisions, not decorate screens.',
      ],
      links: {
        github: 'https://github.com/ankit-tiwari-dev/SafeSpend-Smart-Finance-Tracker',
        live: 'https://safespend-pro.vercel.app',
      },
      isRestricted: true,
      flow: ['Transaction input', 'Validation and auth', 'Analytics engine', 'User decisions'],
      thumbnail: 'ss_inflow',
      images: ['ss_inflow', 'ss_budgeting', 'ss_targets', 'ss_analytics', 'ss_transactions', 'ss_targets_dark'],
      category: ['FinTech', 'Full Stack', 'Backend'],
      featured: true,
      deep_specs: {
        architecture: 'Client-Server architecture with JWT-based session management and MongoDB persistence.',
        tech_rationale: 'Node.js/Express was used for the backend to handle high-frequency transaction updates with minimal overhead.',
        challenges_solved: [
          'Implemented an atomic transaction update system to prevent double-spending errors.',
          'Engineered a responsive chart system that handles 1000+ data points without layout shift.',
        ],
      },
    },
    {
      id: 'medicine-resale',
      title: 'Medicine Marketplace',
      strapline: 'Secure & Verified Healthcare Marketplace',
      summary: 'A platform for safely reselling medicines using AI to verify prescriptions and ensure listing accuracy.',
      description:
        'A marketplace workflow featuring multi-step verification, admin approval gates, and a secure payment system.',
      impact: 'Brings safety and trust to the process of reselling unused medications.',
      status: 'Live',
      year: '2025',
      stack: ['React', 'Node.js', 'Express', 'MongoDB', 'Groq Vision', 'Tesseract.js', 'Razorpay'],
      features: [
        'OCR-assisted medicine extraction',
        'Rule-based resale validation',
        'Pickup and proof workflow',
        'Wallet credit and payment security',
      ],
      highlights: [
        'Mixed AI extraction with deterministic domain rules.',
        'Designed the system around operational risk reduction.',
        'Handled approval states explicitly across multiple roles.',
      ],
      links: {
        github: 'https://github.com/ankit-tiwari-dev/Medicine-Resale-Platform',
        live: 'https://medicine-resale-platform.vercel.app',
      },
      isRestricted: true,
      flow: ['Image upload', 'OCR and scoring', 'Admin and rider verification', 'Approved listing'],
      thumbnail: 'med_admin',
      images: ['med_admin', 'med_inventory', 'med_ledger', 'med_users', 'med_cart', 'med_orders', 'med_payment'],
      category: ['HealthTech', 'AI/ML', 'Full Stack'],
      featured: true,
      deep_specs: {
        architecture: 'Event-driven commerce flow with multi-role state management.',
        tech_rationale: 'Tesseract.js was integrated for client-side OCR to reduce server load for initial verification gates.',
        challenges_solved: [
          "Engineered a 'Verification Guard' system to prevent fraudulent medicine listings.",
          'Optimized rider routing logic for efficient medicine collection.',
        ],
        ai_integration: 'Uses Gemini Vision for prescription analysis and Tesseract for text extraction.',
      },
    },
    {
      id: 'email-job-scheduler',
      title: 'Bulk Email Scheduler',
      strapline: 'High-Performance Email Delivery System',
      summary: 'A reliable backend system for scheduling and sending bulk emails with rate control and error handling.',
      description:
        'A backend-focused project designed for job durability, featuring a queue-based architecture to handle high-volume email delivery safely.',
      impact: 'Ensures reliable email delivery through professional queuing and error management.',
      status: 'Live',
      year: '2025',
      stack: ['Next.js 14', 'TypeScript', 'BullMQ', 'Redis', 'PostgreSQL', 'Prisma'],
      features: [
        'Producer-worker job architecture',
        'Persistent queue state',
        'Rate limiting and throttling',
        'Realtime job monitoring',
      ],
      highlights: [
        'Built for resilience rather than only feature completion.',
        'Used infrastructure choices that support scale and recoverability.',
        'Made backend status observable for operators.',
      ],
      links: {
        github: 'https://github.com/ankit-tiwari-dev/Email-Job-Scheduler',
        live: 'https://email-job-scheduler-chi.vercel.app/',
      },
      thumbnail: 'email_dash',
      images: ['email_dash', 'email_history', 'email_logs', 'email_view', 'email_summary'],
      flow: ['Job creation', 'Queue persistence', 'Worker processing', 'Delivery tracking'],
      category: ['Backend', 'Infrastructure'],
      deep_specs: {
        architecture: 'Worker-pool architecture using BullMQ and Redis for high-reliability job scheduling.',
        tech_rationale: 'BullMQ was chosen for its robust retry logic and delayed job capabilities, essential for transactional emails.',
        challenges_solved: [
          'Implemented rate-limiting to comply with SMTP provider constraints.',
          'Built a Dead Letter Queue handler to manage failed delivery attempts gracefully.',
        ],
      },
    },
    {
      id: 'system-explorer',
      title: 'Modern Portfolio',
      strapline: 'Interactive & High-Performance Developer Portfolio',
      summary: 'An immersive kinetic gallery designed to showcase my projects with premium animations and live previews.',
      description:
        'My current portfolio built with a focus on smooth interactions, a clean dark aesthetic, and instant project interaction.',
      impact: 'Demonstrates modern web engineering, performance optimization, and professional storytelling.',
      status: 'Current Build',
      year: '2026',
      stack: ['React 19', 'Framer Motion', 'TypeScript', 'Tailwind CSS', 'Vite', 'Lucide React'],
      features: [
        'Kinetic scroll-linked parallax animations',
        'Automated Live Project Viewports',
        'Deep contrast midnight-black aesthetic',
        'Responsive device-mockup framing',
      ],
      highlights: [
        'Engineered a dual-layer spring-physics cursor system.',
        'Implemented automated on-demand iframe loading for speed.',
        'Built a custom mechanical drawer interaction for project details.',
      ],
      links: {
        github: 'https://github.com/ankit-tiwari-dev/ankitdev-portfolio',
      },
      thumbnail: 'system_explorer_thumbnail',
      category: ['Full Stack', 'React', 'Frontend'],
      flow: ['Kinetic Gallery', 'Scroll-Linked Motion', 'Live Viewports', 'Automated Previews'],
    },
  ] satisfies ProjectRecord[],
  skills: [
    {
      id: 'react',
      name: 'React',
      category: 'Interface',
      related: ['vite', 'nextjs', 'tailwind'],
      usedIn: ['careerpath-ai', 'safespend', 'medicine-resale', 'system-explorer'],
      note: 'Primary UI layer for product-facing interfaces.',
    },
    {
      id: 'nextjs',
      name: 'Next.js',
      category: 'Interface',
      related: ['react', 'typescript', 'postgres'],
      usedIn: ['email-job-scheduler'],
      note: 'Used when frontend and server capabilities need tighter integration.',
    },
    {
      id: 'tailwind',
      name: 'Tailwind CSS',
      category: 'Interface',
      related: ['react', 'vite'],
      usedIn: ['careerpath-ai', 'safespend', 'medicine-resale', 'system-explorer'],
      note: 'Fast styling system for deliberate UI construction.',
    },
    {
      id: 'vite',
      name: 'Vite',
      category: 'Delivery',
      related: ['react', 'typescript'],
      usedIn: ['careerpath-ai', 'system-explorer'],
      note: 'Used for fast iteration in modern frontend systems.',
    },
    {
      id: 'node',
      name: 'Node.js',
      category: 'Platform',
      related: ['express', 'bullmq', 'redis'],
      usedIn: ['careerpath-ai', 'safespend', 'medicine-resale', 'email-job-scheduler'],
      note: 'Core runtime across backend and workflow systems.',
    },
    {
      id: 'express',
      name: 'Express',
      category: 'Platform',
      related: ['node', 'mongodb', 'jwt'],
      usedIn: ['careerpath-ai', 'safespend', 'medicine-resale'],
      note: 'Used to build API layers with clear business logic boundaries.',
    },
    {
      id: 'mongodb',
      name: 'MongoDB',
      category: 'Data',
      related: ['express', 'mongoose', 'razorpay'],
      usedIn: ['careerpath-ai', 'safespend', 'medicine-resale'],
      note: 'Flexible store for application and workflow data.',
    },
    {
      id: 'postgres',
      name: 'PostgreSQL',
      category: 'Data',
      related: ['prisma', 'bullmq', 'typescript'],
      usedIn: ['email-job-scheduler'],
      note: 'Structured persistence for queue-backed workloads.',
    },
    {
      id: 'prisma',
      name: 'Prisma',
      category: 'Data',
      related: ['postgres', 'typescript'],
      usedIn: ['email-job-scheduler'],
      note: 'Typed access layer for operational data models.',
    },
    {
      id: 'llama-3',
      name: 'Llama 3.3 (Groq)',
      category: 'AI Systems',
      related: ['gemini', 'python'],
      usedIn: ['careerpath-ai'],
      note: 'Applied for high-speed, dynamic reasoning and content generation.',
    },
    {
      id: 'gemini-api',
      name: 'Gemini API',
      category: 'AI Systems',
      related: ['llama-3', 'python'],
      usedIn: ['careerpath-ai', 'google-cloud-cert'],
      note: 'Used for multimodal AI features and Google Cloud integration.',
    },
    {
      id: 'prompt-eng',
      name: 'Prompt Engineering',
      category: 'AI Systems',
      related: ['llama-3', 'gemini'],
      usedIn: ['careerpath-ai'],
      note: 'Optimizing model outputs through structured persona and task design.',
    },
    {
      id: 'groq-vision',
      name: 'Groq Vision',
      category: 'AI Systems',
      related: ['tesseract', 'mongodb'],
      usedIn: ['medicine-resale'],
      note: 'Used for image-driven extraction within a constrained workflow.',
    },
    {
      id: 'tesseract',
      name: 'Tesseract.js',
      category: 'AI Systems',
      related: ['groq-vision', 'node'],
      usedIn: ['medicine-resale'],
      note: 'Complements model output with deterministic OCR processing.',
    },
    {
      id: 'python',
      name: 'Python',
      category: 'Programming',
      related: ['ai-ml', 'node'],
      usedIn: ['careerpath-ai'],
      note: 'Used for scripting and AI model integration.',
    },
    {
      id: 'c-lang',
      name: 'C',
      category: 'Programming',
      related: ['cpp', 'dsa'],
      usedIn: ['mindstorm'],
      note: 'Foundation for low-level system understanding.',
    },
    {
      id: 'java',
      name: 'Java',
      category: 'Programming',
      related: ['dsa', 'cpp'],
      usedIn: ['hackerrank'],
      note: 'Core language for algorithmic problem solving.',
    },
    {
      id: 'cpp',
      name: 'C++',
      category: 'Programming',
      related: ['dsa', 'java'],
      usedIn: ['mindstorm'],
      note: 'Used for high-performance computing and DSA.',
    },
    {
      id: 'rest-apis',
      name: 'REST APIs',
      category: 'Platform',
      related: ['node', 'express'],
      usedIn: ['careerpath-ai', 'safespend'],
      note: 'Engineered 60+ scalable endpoints with clean architecture.',
    },
    {
      id: 'angular',
      name: 'Angular (Basic)',
      category: 'Interface',
      related: ['react', 'typescript'],
      usedIn: ['system-explorer'],
      note: 'Explored for enterprise-scale frontend architecture.',
    },
    {
      id: 'figma',
      name: 'Figma',
      category: 'Interface',
      related: ['framer', 'tailwind'],
      usedIn: ['careerpath-ai', 'system-explorer'],
      note: 'Primary tool for interface design and prototyping.',
    },
    {
      id: 'framer',
      name: 'Framer',
      category: 'Interface',
      related: ['figma', 'framer-motion'],
      usedIn: ['system-explorer'],
      note: 'Used for high-fidelity interactive prototypes.',
    },
    {
      id: 'github',
      name: 'GitHub',
      category: 'Delivery',
      related: ['git', 'docker'],
      usedIn: ['careerpath-ai', 'safespend'],
      note: 'Used for version control, CI/CD, and collaboration.',
    },
    {
      id: 'lighthouse',
      name: 'Lighthouse',
      category: 'Delivery',
      related: ['vite', 'nextjs'],
      usedIn: ['safespend', 'system-explorer'],
      note: 'Used for performance auditing and QA metrics.',
    },
    {
      id: 'gcp',
      name: 'GCP',
      category: 'Delivery',
      related: ['docker', 'git'],
      usedIn: ['google-cloud-cert'],
      note: 'Cloud infrastructure for AI application deployment.',
    },
    {
      id: 'docker',
      name: 'Docker',
      category: 'Delivery',
      related: ['node', 'gcp'],
      usedIn: ['email-job-scheduler'],
      note: 'Containerization for consistent deployment environments.',
    },
    {
      id: 'dsa',
      name: 'DSA',
      category: 'Delivery',
      related: ['java', 'cpp'],
      usedIn: ['geeksforgeeks-cert'],
      note: 'Strong fundamentals in data structures and algorithms.',
    },
    {
      id: 'mysql',
      name: 'MySQL',
      category: 'Data',
      related: ['prisma', 'postgres'],
      usedIn: ['email-job-scheduler'],
      note: 'Relational database design and query optimization.',
    },
  ] satisfies SkillRecord[],
  certifications: [
    {
      id: 'google-vertex-ai',
      title: 'Prompt Design in Vertex AI',
      issuer: 'Google Cloud',
      date: '2025',
      url: 'https://www.skills.google/public_profiles/84a2de7d-80aa-45ef-885b-e3bc61fbfc83/badges/15371646',
      details: 'Mastered prompt engineering, multimodal generative techniques, and Gemini model optimization within Vertex AI.',
    },
    {
      id: 'google-cloud-ai-apps',
      title: 'Build Real World AI Applications with Gemini and Imagen',
      issuer: 'Google Cloud',
      date: '2025',
      url: 'https://www.skills.google/public_profiles/84a2de7d-80aa-45ef-885b-e3bc61fbfc83/badges/15444917',
      details: 'Validated proficiency in image recognition, NLP, and deploying generative AI applications on Vertex AI.',
    },
    {
      id: 'forage-tata-esg',
      title: 'ESG Virtual Experience Program',
      issuer: 'Tata (via Forage)',
      date: '2025',
      url: 'https://www.theforage.com/completion-certificates/j43dGscQHtJJ57N54/a77WE3de8qrxWferQ_j43dGscQHtJJ57N54_696f1f2498c76d180df723ed_1768924775137_completion_certificate.pdf',
      details: 'Simulated real-world ESG (Environmental, Social, and Governance) data analysis and reporting for Tata.',
    },
    {
      id: 'hackerrank-js-basic',
      title: 'JavaScript (Basic) Certificate',
      issuer: 'HackerRank',
      date: '2024',
      url: 'https://www.hackerrank.com/certificates/fffbc268a7c3',
      details: 'Verified understanding of core JavaScript concepts, including functions, loops, and data manipulation.',
    },
    {
      id: 'udemy-html-css',
      title: 'Complete Guide in HTML & CSS - Build Responsive Website',
      issuer: 'Udemy',
      date: '2023',
      url: 'https://www.udemy.com/certificate/UC-daaee1e7-9a61-496e-8a55-2f2c8cdec134/',
      details: 'Mastery of semantic HTML, modern CSS layouts (Flexbox/Grid), and responsive design principles.',
    },
    {
      id: 'gfg-fullstack',
      title: 'Full Stack Developer Bootcamp - Master Frontend to Backend',
      issuer: 'GeeksforGeeks',
      date: '2024',
      url: 'https://media.geeksforgeeks.org/courses/certificates/f7ca4a953e05e905bf8bd683b307db6c.pdf',
      details: 'Intensive 6-week bootcamp covering end-to-end web development, from UI/UX design to scalable backend architecture.',
    },
    {
      id: 'hackerrank-java-basic',
      title: 'Java (Basic) Certificate',
      issuer: 'HackerRank',
      date: '2024',
      url: 'https://www.hackerrank.com/certificates/f8a50fdbf418',
      details: 'Validated mastery of core Java syntax, object-oriented programming, and basic data structures.',
    },
    {
      id: 'infosys-python',
      title: 'Basics of Python',
      issuer: 'Infosys Springboard',
      date: '2024',
      url: 'https://verify.onwingspan.com',
      details: 'Certified foundation in Python programming, covering data types, control structures, and scripting fundamentals.',
    },
    {
      id: 'infosys-java',
      title: 'Java Concepts',
      issuer: 'Infosys Springboard',
      date: '2024',
      url: 'https://verify.onwingspan.com',
      details: 'Deep dive into fundamental Java concepts, JVM architecture, and modular programming patterns.',
    },
    {
      id: 'gfg-dsa',
      title: 'DSA 160 – Data Structures & Algorithms',
      issuer: 'GeeksforGeeks',
      date: '2024',
      url: 'https://www.geeksforgeeks.org/certificate/25b05a101ce37ce5729b8730c37fabd2',
      details: 'Comprehensive mastery of complex algorithms and data structure optimization.',
    },
  ] satisfies CertificationRecord[],
  achievements: [
    {
      id: 'design-thinking',
      title: '1st Place - Design Thinking Competition',
      organization: 'Bhagwan Mahavir University',
      date: 'November 2024',
      type: 'award',
      description: 'Engineered a sustainable technology framework for campus-wide resource management.',
      outcome: 'Secured top honors for product-market fit and architectural viability.',
    },
    {
      id: 'innovate-hackathon',
      title: '2nd Place - Innovate Hackathon',
      organization: 'Bhagwan Mahavir College of Computer Application',
      date: 'March 2025',
      type: 'award',
      description: 'Collaborative development of a digital ecosystem for volunteer mobilization.',
      outcome: 'Validated high-velocity delivery and agile adaptability within a competitive window.',
    },
    {
      id: 'mindstorm',
      title: '3rd Place - Mindstorm Competition',
      organization: 'D.C. Patel College and J.N.M. Patel Science College',
      date: 'January 2025',
      type: 'award',
      description: 'Solved algorithmic and data structure challenges in a timed environment.',
      outcome: 'Validated strong problem-solving fundamentals.',
    },
    {
      id: 'deans-list',
      title: "Dean's List Scholar",
      organization: 'BCA Department',
      date: '2024 - 2025',
      type: 'milestone',
      description: 'Maintained strong academic performance across the academic year.',
      outcome: 'Signals consistency and discipline alongside project work.',
    },
    {
      id: 'open-source',
      title: 'Open Source Contributor',
      organization: 'GitHub',
      date: 'October 2022',
      type: 'milestone',
      description: 'Contributed fixes, enhancements, and documentation improvements to repositories.',
      outcome: 'Shows initiative and collaboration beyond coursework.',
    },
  ] satisfies AchievementRecord[],
  expertise: [
    {
      title: 'Backend Systems',
      description: 'Building scalable server-side applications with strong error handling and efficient data processing.',
      skills: ['Node.js', 'Express', 'BullMQ', 'Middleware']
    },
    {
      title: 'Security & Auth',
      description: 'Implementing secure user authentication using modern standards and multi-factor verification.',
      skills: ['JWT', 'OAuth 2.0', 'Bcrypt', 'OTP Auth']
    },
    {
      title: 'Database Design',
      description: 'Designing efficient database schemas and optimizing queries for high-performance data storage.',
      skills: ['MongoDB', 'Schema Design', 'Indexing', 'PostgreSQL']
    },
    {
      title: 'AI Integration',
      description: 'Integrating smart features and AI models into applications to automate tasks and improve user experience.',
      skills: ['LLMs', 'Prompt Design', 'OCR Pipelines', 'AI Workflows']
    },
    {
      title: 'System Performance',
      description: 'Optimizing application speed and reliability through caching, rate limiting, and resource management.',
      skills: ['Redis Caching', 'Rate Limiting', 'Pagination', 'Optimization']
    },
    {
      title: 'Modern Frontend',
      description: 'Creating responsive, fast-loading user interfaces with smooth animations and clean design.',
      skills: ['React', 'Framer Motion', 'Tailwind', 'Responsive UI']
    }
  ],
  journey: [
    {
      year: '2023-2024',
      title: 'The Foundation',
      description: 'Started Bachelor of Computer Applications (BCA), diving deep into C, Java, and Database fundamentals.'
    },
    {
      year: '2023-2024',
      title: 'MERN Stack Mastery',
      description: 'Built 20+ full-stack projects, mastering the transition from frontend design to complex backend logic.'
    },
    {
      year: '2024-2025',
      title: 'Product Innovation',
      description: 'Won the BMU Design Thinking challenge by architecting a sustainable campus system, signaling a pivot toward product-first engineering.'
    },
    {
      year: '2025',
      title: 'Engineering Scale',
      description: 'Architected high-concurrency systems using BullMQ and Redis for asynchronous job scheduling.'
    },
    {
      year: 'Apr 2026',
      title: 'BCA Graduate',
      description: 'Completed the Bachelor of Computer Applications at BMCCA.'
    },
    {
      year: 'Aug 2026',
      title: 'Backend Engineer Intern, TestDino',
      description: 'Joined TestDino in Surat. Shipping features and fixes across its microservices (Kafka/Redpanda, Postgres, MongoDB), report emails and Slack integrations, Playwright e2e automation and staging CI/CD.'
    },
    {
      year: 'Dec 2026',
      title: 'Proctord v0.4',
      description: 'Released Proctord, an open-source (MIT) supervisor for Claude Code, Codex and OpenCode, on npm with a live dashboard.'
    }
  ],
  hireReasons: [
    {
      title: 'Architectural Hybrid',
      detail: 'I bridge the gap between static Figma high-fidelity design and scalable React/Node engineering, ensuring no signal is lost during implementation.',
    },
    {
      title: 'AI Native Development',
      detail: 'Experienced in integrating Llama and Gemini models into production workflows, optimizing for latency and user-centric reasoning.',
    },
    {
      title: 'Performance Audited',
      detail: 'I use Lighthouse and advanced database optimization (MongoDB/MySQL) to ensure systems are not just functional, but professionally performant.',
    },
    {
      title: 'Outcome Focused',
      detail: 'From 60+ REST APIs to automated KYCs, I focus on delivering systems that solve specific business problems with engineered precision.',
    },
  ],
  contact: [
    { label: 'GitHub', value: 'ankit-tiwari-dev', href: 'https://github.com/ankit-tiwari-dev' },
    { label: 'LinkedIn', value: 'ankit-tiwari-at23', href: 'https://www.linkedin.com/in/ankit-tiwari-at23/' },
    { label: 'LeetCode', value: 'Ankit_Tiwari_2306', href: 'https://leetcode.com/u/Ankit_Tiwari_2306/' },
    { label: 'GeeksforGeeks', value: 'ankit89tl1', href: 'https://www.geeksforgeeks.org/profile/ankit89tl1' },
    { label: 'Email', value: 'ankit827691@gmail.com', href: 'mailto:ankit827691@gmail.com' },
  ],
  careerKnowledge: {
    bio: "I am a Backend Engineer Intern at TestDino, where I work on microservices, Playwright test automation and CI/CD. Before that I built full-stack MERN products, and I still enjoy integrating smart AI features. My background in computer applications and algorithmic problem-solving helps me build applications that are not only functional but also highly efficient. I enjoy turning complex requirements into simple, elegant digital products.",
    mission: "My mission is to build applications that use AI and smart logic to solve real-world problems and improve human efficiency.",
    strengths: "I excel at bridging the gap between design and engineering, ensuring that a product looks great and works perfectly under the hood.",
    deadlines: "I am committed to high-quality delivery within set timelines, focusing on the most critical features first.",
    collaboration: "I focus on clear communication and outcome-driven development, ensuring that every feature adds real value to the user.",
    ai_vision: "I believe AI should be a helpful partner in applications, making them smarter, more predictive, and easier to use.",
  },
} as const;

export const moduleLabels: Record<ModuleKey, string> = {
  dashboard: 'Overview',
  projects: 'Projects',
  skills: 'Skills',
  achievements: 'Achievements',
  'why-hire': 'Why Hire Me',
  contact: 'Contact',
};
