import { 
  AnimatePresence, 
  motion, 
  useMotionValue, 
  useSpring, 
  useScroll
} from 'framer-motion';
import { 
  ArrowRight, 
  ShieldCheck,
  Terminal,
  Wallet,
  Bot, 
  BrainCircuit, 
  ChevronLeft, 
  ChevronRight, 
  Code, 
  Download, 
  ExternalLink, 
  Github, 
  Layers, 
  Layout, 
  Linkedin, 
  Monitor, 
  X,
  Map,
  Calendar,
  Send,
  Database,
  Lock,
  Zap,
  Activity,
  BookOpen,
  Menu
} from 'lucide-react';
import { useEffect, useRef, type ReactNode, useState } from 'react';
import resumeFile from './assets/Ankittiwari_Resume.pdf';
import profileImage from './assets/Image.png';
import careerPathThumbnail from './assets/careerpath_ai.png';

// CareerPath AI Real Assets
import cpDash from './assets/CareerPathAI_Assets/UserDashboard.png';
import cpProfileDark from './assets/CareerPathAI_Assets/UserProfile_DarkTheme.png';
import cpProfileLight from './assets/CareerPathAI_Assets/UserProfile_LightTheme.png';
import cpRoadmap from './assets/CareerPathAI_Assets/UserRoadMap.png';

// SafeSpend Real Assets
import ssInflow from './assets/ss_inflow.png';
import ssTargets from './assets/ss_targets.png';
import ssBudgeting from './assets/ss_budgeting.png';
import ssAnalytics from './assets/ss_analytics.png';
import ssTransactions from './assets/ss_transactions.png';
import ssTargetsDark from './assets/ss_targets_dark.png';

// MedAIMart Real Assets
import medLedger from './assets/med_ledger.png';
import medUsers from './assets/med_users.png';
import medCart from './assets/med_cart.png';
import medOrders from './assets/med_orders.png';
import medPayment from './assets/med_payment.png';
import medInventory from './assets/med_inventory.png';
import medAdmin from './assets/med_admin.png';
import portfolioHero from './assets/portfolio_hero.png';

import proctordDashboard from './assets/proctord_dashboard.png';
import proctordSessions from './assets/proctord_sessions.png';

import { portfolioData, type ProjectRecord, type SkillRecord } from './data/portfolio';
import './index.css';





type AskPanelState = {
  title: string;
  points: string[];
};

const capabilityBands: Array<{
  title: string;
  skills: SkillRecord[];
}> = [
  {
    title: 'Core Languages',
    skills: portfolioData.skills.filter((skill) => skill.category === 'Programming' || skill.category === 'Platform'),
  },
  {
    title: 'Frontend & UI',
    skills: portfolioData.skills.filter((skill) => skill.category === 'Interface'),
  },
  {
    title: 'AI & Intelligence',
    skills: portfolioData.skills.filter((skill) => skill.category === 'AI Systems'),
  },
  {
    title: 'Data & Delivery',
    skills: portfolioData.skills.filter((skill) => skill.category === 'Data' || skill.category === 'Delivery'),
  },
];

const askSuggestions = [
  'Explain a project',
  'What are his strengths?',
  'What technologies does he use?',
] as const;

const scrollToId = (id: string) => {
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
};



const getAskPanelContent = (suggestion: (typeof askSuggestions)[number]): AskPanelState => {
  if (suggestion === 'Explain a project') {
    const project = portfolioData.projects[0];

    return {
      title: `Agent Report: ${project.title}`,
      points: [
        `Architecture: ${project.deep_specs?.architecture}`,
        `Reasoning: ${project.deep_specs?.tech_rationale}`,
        `Challenge Solved: ${project.deep_specs?.challenges_solved?.[0]}`,
        `AI Implementation: ${project.deep_specs?.ai_integration || 'N/A'}`,
      ],
    };
  }

  if (suggestion === 'What are his strengths?') {
    const k = (portfolioData as any).careerKnowledge;
    return {
      title: 'Expert Interpretation',
      points: [
        `Primary Strength: ${k.strengths}`,
        `AI Vision: ${k.ai_vision}`,
        `Execution Style: ${k.deadlines}`,
      ],
    };
  }

  return {
    title: 'Technology Core',
    points: capabilityBands.map(
      (band) => `${band.title}: ${band.skills.map((skill) => skill.name).join(', ')}`,
    ),
  };
};

function App() {
  const [selectedProject, setSelectedProject] = useState<ProjectRecord | null>(null);
  // Proctord leads as the flagship. The portfolio's own card is left out of the grid:
  // its screenshot would only show an older version of this page.
  const flagshipProject = portfolioData.projects.find((p) => p.id === 'proctord');
  const otherProjects = portfolioData.projects.filter(
    (p) => p.id !== 'proctord' && p.id !== 'system-explorer',
  );

  const [askPanelOpen, setAskPanelOpen] = useState(false);
  const [askPanelContent, setAskPanelContent] = useState<AskPanelState>(
    getAskPanelContent('Explain a project'),
  );
  const [isHovering, setIsHovering] = useState(false);
  const [githubRepos, setGithubRepos] = useState<any[]>([]);
  const [githubUser, setGithubUser] = useState<any>(null);
  const [notification, setNotification] = useState<{ message: string; type: 'success' | 'info' } | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const showNotification = (message: string, type: 'success' | 'info' = 'success') => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 3000);
  };

  const handleSuggestionClick = (suggestion: (typeof askSuggestions)[number]) => {
    setAskPanelContent(getAskPanelContent(suggestion));
  };

  useEffect(() => {
    // Fetch User Profile
    fetch('https://api.github.com/users/ankit-tiwari-dev')
      .then(res => res.json())
      .then(data => setGithubUser(data))
      .catch(() => {});

    // Fetch Repos
    fetch('https://api.github.com/users/ankit-tiwari-dev/repos?sort=updated&per_page=5')
      .then(res => res.json())
      .then(data => Array.isArray(data) && setGithubRepos(data.slice(0, 5)))
      .catch(() => {});
  }, []);



  const achievementsRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress: achievementsProgress } = useScroll({
    target: achievementsRef,
    offset: ["start center", "end center"]
  });

  const pathLength = useSpring(achievementsProgress, { stiffness: 400, damping: 90 });


  useEffect(() => {
    document.documentElement.classList.add('dark');
    document.body.classList.add('dark');

    const handleMouseOver = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      const isInteractive = target.closest('button, a, .skill-pill, .ask-suggestion-card, .hero-nav-link');
      setIsHovering(!!isInteractive);
    };

    window.addEventListener('mouseover', handleMouseOver);

    return () => {
      window.removeEventListener('mouseover', handleMouseOver);
    };
  }, []);
  return (
    <div className="min-h-screen bg-[#020408] text-slate-100">
      <CustomCursor isHovering={isHovering} />
      <BackgroundScene isPaused={false} />




      <main className="relative z-10">
        <section
          id="hero"
          className="mx-auto max-w-7xl px-4 pt-[100px] sm:px-5 sm:pt-[120px] md:px-8 md:pt-[140px] lg:px-10 lg:pt-[160px]"
        >
          <div className="w-full">
            <div className="hero-editorial-shell">
              {/* Header Navigation */}
              <nav className="fixed top-0 left-0 right-0 z-[100] px-4 py-3 sm:px-10 sm:py-6 backdrop-blur-xl border-b border-white/5 bg-[#020408]/80">
                <div className="mx-auto max-w-7xl flex items-center justify-between">
                  <div className="group cursor-pointer" onClick={() => scrollToId('hero')}>
                    <p className="font-heading text-[10px] sm:text-xs font-bold uppercase tracking-[0.3em] text-white group-hover:text-amber-500 transition-all truncate max-w-[120px] sm:max-w-none">
                      {portfolioData.identity.name}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 sm:gap-6">
                    <div className="hidden md:flex items-center gap-6 pr-6 border-r border-white/10">
                      {[
                        { label: 'Work', id: 'projects' },
                        { label: 'Skills', id: 'skills' },
                        { label: 'Journey', id: 'achievements' },
                        { label: 'Activity', id: 'github' }
                      ].map(link => (
                        <button 
                          key={link.id}
                          className="text-[10px] uppercase tracking-widest text-slate-500 hover:text-white transition-all" 
                          onClick={() => scrollToId(link.id)} 
                          type="button"
                        >
                          {link.label}
                        </button>
                      ))}
                    </div>
                    
                    <div className="flex items-center gap-3 sm:gap-4 pl-2 sm:pl-0">
                      <button 
                        onClick={() => scrollToId('contact')}
                        className="hidden sm:block px-6 py-2.5 bg-amber-500 text-black rounded-lg text-[10px] uppercase tracking-[0.2em] hover:bg-amber-400 transition-all font-bold shadow-[0_10px_20px_rgba(245,158,11,0.2)]"
                      >
                        Contact
                      </button>

                      {/* Mobile Toggle */}
                      <button 
                        onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                        className="md:hidden p-2 text-white hover:bg-white/5 rounded-lg transition-colors"
                      >
                        {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
                      </button>
                      <div className="hidden sm:flex items-center gap-3">
                        <a href={portfolioData.contact.find(c => c.label === 'GitHub')?.href} target="_blank" className="text-slate-500 hover:text-white transition-colors">
                          <Github size={14} />
                        </a>
                        <a href={portfolioData.contact.find(c => c.label === 'LinkedIn')?.href} target="_blank" className="text-slate-500 hover:text-white transition-colors">
                          <Linkedin size={14} />
                        </a>
                      </div>
                    </div>
                  </div>
                </div>
              </nav>

              <div className="flex-grow lg:grid lg:grid-cols-[1fr_auto] lg:gap-16 lg:items-end">
                <div className="flex flex-col lg:pb-20">
                  <div className="hero-headline-block">
                    {/* Title Area - Shared but responsive */}
                    <div className="min-w-0">
                      <motion.h1
                        initial={{ opacity: 0, y: 28 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.8, delay: 0.08 }}
                        className="hero-editorial-title text-center lg:text-left"
                      >
                        <span className="block tracking-tight">{portfolioData.identity.name}</span>
                        <span className="hero-editorial-subline flex flex-col lg:flex-row lg:items-center gap-2">
                          <span className="text-white">Backend Engineer Intern</span>
                          <span className="hidden lg:block h-1.5 w-1.5 rounded-full bg-amber-500" />
                          <span className="text-amber-500/80">@ TestDino</span>
                        </span>
                      </motion.h1>
                    </div>

                    {/* Mobile Only: Large Photo in center */}
                    <div className="lg:hidden my-8 flex justify-center">
                      <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 0.8, delay: 0.2 }}
                      >
                        <HeroPhotoSection profileImage={profileImage} name={portfolioData.identity.name} />
                      </motion.div>
                    </div>

                    {/* Description Area */}
                    <div className="min-w-0">
                      <motion.p
                        initial={{ opacity: 0, y: 32 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.8, delay: 0.16 }}
                        className="hero-editorial-lead text-center lg:text-left"
                      >
                        I build backend services, test automation and developer tools that hold up in production.
                      </motion.p>
                      <motion.p
                        initial={{ opacity: 0, y: 36 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.8, delay: 0.24 }}
                        className="hero-editorial-copy text-center lg:text-left"
                      >
                        {portfolioData.identity.summary}
                      </motion.p>
                    </div>
                  </div>

                  <motion.div
                    initial={{ opacity: 0, y: 24 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8, delay: 0.32 }}
                    className="hero-editorial-actions flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4 mt-8 lg:mt-auto"
                  >
                    <ActionButton label="Explore Work" onClick={() => scrollToId('projects')} primary />
                    <ActionButton label="Contact Me" onClick={() => scrollToId('contact')} />
                    <a className="hero-button border border-white/5 bg-white/5 hover:bg-white/10" href={resumeFile} target="_blank" rel="noreferrer">
                      Resume
                      <Download size={16} />
                    </a>
                  </motion.div>
                </div>

                {/* Desktop Photo: Anchored to bottom on right */}
                <div className="hidden lg:block">
                  <HeroPhotoSection profileImage={profileImage} name={portfolioData.identity.name} />
                </div>
              </div>

              <div className="hero-foot-row">
                <div className="hero-foot-note">
                  <p className="font-heading text-[11px] uppercase tracking-[0.28em] text-stone-500 sm:text-xs">
                    Focus
                  </p>
                  <p className="mt-2 max-w-xl text-sm leading-7 text-slate-300 sm:text-base">
                    Microservices, Playwright automation and CI/CD at TestDino; open-source guardrails for AI coding agents with Proctord.
                  </p>
                </div>

                <div className="hero-foot-stats">
                  {portfolioData.stats.map((stat) => (
                    <div key={stat.label} className="hero-stat-inline group">
                      <p className="text-xl font-light text-white sm:text-2xl">
                        {stat.value.replace('+', '')}
                        {stat.value.includes('+') && (
                          <span className="text-amber-500/80 font-normal ml-0.5 group-hover:text-amber-400 transition-colors">+</span>
                        )}
                      </p>
                      <p className="mt-1 text-[10px] uppercase tracking-[0.22em] text-slate-500 sm:text-xs">
                        {stat.label}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="bio" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 md:px-10">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="relative"
            >
              <div className="absolute -top-10 -left-10 w-40 h-40 bg-amber-500/5 blur-[80px]" />
              <SectionIntro
                eyebrow="My Profile"
                title="Engineering & Philosophy"
                body={portfolioData.careerKnowledge.bio}
              />
              <div className="mt-10 grid grid-cols-2 gap-6">
                <div className="p-4 rounded-xl border border-white/5 bg-white/[0.02]">
                  <p className="text-[10px] uppercase tracking-widest text-slate-500 mb-2 font-mono italic">Background</p>
                  <p className="text-sm text-slate-300 font-medium">BCA Graduate</p>
                </div>
                <div className="p-4 rounded-xl border border-white/5 bg-white/[0.02]">
                  <p className="text-[10px] uppercase tracking-widest text-slate-500 mb-2 font-mono italic">Stack</p>
                  <p className="text-sm text-slate-300 font-medium">Node.js, TypeScript, Postgres</p>
                </div>
              </div>
            </motion.div>
            
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="relative"
            >
              <InteractiveTerminal />
            </motion.div>
          </div>
        </section>

        <section id="expertise" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 md:px-10 bg-white/[0.01] rounded-2xl border border-white/5">
          <SectionIntro
            eyebrow="My Expertise"
            title="Technical Specializations"
            body="I focus on building reliable systems that solve real-world problems through clean code and smart logic."
          />
          
          <div className="mt-16 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {portfolioData.expertise.map((exp, i) => (
              <motion.div
                key={exp.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="group relative p-8 rounded-2xl border border-white/5 bg-white/[0.01] hover:bg-white/[0.03] hover:border-amber-500/20 transition-all duration-700 overflow-hidden"
              >
                <div className="absolute inset-0 bg-gradient-to-br from-amber-500/[0.02] via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
                <div className="flex items-center justify-between mb-8 relative z-10">
                  <div className="p-3 rounded-xl bg-amber-500/5 text-amber-500 group-hover:bg-amber-500 group-hover:text-black transition-all duration-500 shadow-[0_0_20px_rgba(245,158,11,0.05)]">
                    {i === 0 && <Layers size={20} />}
                    {i === 1 && <Lock size={20} />}
                    {i === 2 && <Database size={20} />}
                    {i === 3 && <BrainCircuit size={20} />}
                    {i === 4 && <Zap size={20} />}
                    {i === 5 && <Monitor size={20} />}
                  </div>
                  <div className="flex gap-1">
                    {[1,2].map(dot => <div key={dot} className="h-1 w-1 rounded-full bg-white/10 group-hover:bg-amber-500/30 transition-colors" />)}
                  </div>
                </div>
                <h4 className="text-lg font-bold text-white mb-3 group-hover:text-amber-200 transition-colors relative z-10">{exp.title}</h4>
                <p className="text-xs leading-relaxed text-slate-500 mb-8 group-hover:text-slate-400 transition-colors relative z-10">{exp.description}</p>
                <div className="flex flex-wrap gap-2 relative z-10">
                  {exp.skills.map(s => (
                    <span key={s} className="text-[8px] uppercase tracking-widest px-2 py-1 bg-white/5 rounded border border-white/5 text-slate-500 group-hover:text-amber-200/60 group-hover:border-amber-500/10 transition-all">{s}</span>
                  ))}
                </div>
                <div className="absolute -bottom-2 -right-2 w-24 h-24 bg-amber-500/5 blur-[40px] opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
              </motion.div>
            ))}
          </div>
        </section>

        <section id="projects" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 md:px-10">
          <SectionIntro
            eyebrow="My Work"
            title="Featured Projects"
            body="What I am building now, and the full-stack products that got me here."
          />

          {flagshipProject && (
            <FlagshipProjectCard project={flagshipProject} onOpen={() => setSelectedProject(flagshipProject)} />
          )}

          <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {otherProjects.map((project, index) => (
              <ProjectCard
                key={project.id}
                project={project}
                index={index}
                onOpen={() => setSelectedProject(project)}
              />
            ))}
          </div>
        </section>

        <section id="skills" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 md:px-10">
          <SectionIntro
            eyebrow="Capabilities"
            title="Skills grouped as operating bands."
            body="These bands are meant to read like real delivery surfaces, not a scorecard. Hover any skill to see where it has been applied."
          />

          <div className="mt-10 grid grid-cols-1 gap-4 sm:mt-16 sm:grid-cols-2 sm:gap-6 lg:grid-cols-4">
            {capabilityBands.map((band, index) => (
              <SkillCard 
                key={band.title} 
                band={band} 
                index={index} 
              />
            ))}
          </div>
        </section>

        <section id="achievements" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-32 md:px-10 overflow-hidden">
          <SectionIntro
            eyebrow="Chronicle"
            title="Education & Journey"
            body="A timeline of my growth as a developer, from university foundations to shipping production backend work at TestDino."
          />

          <div className="relative mt-24" ref={achievementsRef}>
            <div className="absolute left-[16px] top-0 bottom-0 w-px bg-white/5 sm:left-[20px] md:left-1/2 md:-translate-x-1/2">
              <motion.div 
                style={{ scaleY: pathLength, originY: 0 }}
                className="h-full w-full bg-gradient-to-b from-amber-500 via-orange-400 to-amber-200 shadow-[0_0_15px_rgba(245,158,11,0.5)]"
              />
            </div>

            <div className="space-y-16 sm:space-y-32">
              {portfolioData.journey.map((item, index) => (
                <div key={item.title} className={`relative flex flex-col md:flex-row items-center gap-8 ${index % 2 === 0 ? 'md:flex-row-reverse' : ''}`}>
                  <div className="hidden md:block w-1/2" />
                  <div className="absolute left-[16px] sm:left-[20px] md:left-1/2 -translate-x-1/2 w-4 h-4 rounded-full bg-black border-2 border-amber-500 z-10">
                    <motion.div 
                      initial={{ scale: 0 }}
                      whileInView={{ scale: 1 }}
                      className="absolute inset-0 rounded-full bg-amber-500 animate-pulse" 
                    />
                  </div>
                  <motion.div 
                    initial={{ opacity: 0, x: index % 2 === 0 ? -40 : 40 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    className="w-full md:w-1/2 pl-12 md:pl-0"
                  >
                    <div className={`p-8 rounded-2xl border border-white/5 bg-white/[0.02] hover:bg-white/[0.04] transition-all duration-500 ${index % 2 === 0 ? 'md:text-right' : 'md:text-left'}`}>
                      <span className="text-3xl font-bold text-amber-500/20 font-mono mb-2 block">{item.year}</span>
                      <h4 className="text-xl font-bold text-white mb-3">{item.title}</h4>
                      <p className="text-sm leading-relaxed text-slate-400">{item.description}</p>
                    </div>
                  </motion.div>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-32">
            <h4 className="text-center text-[10px] uppercase tracking-[0.4em] text-slate-600 mb-16">Key Records & Awards</h4>
            <div className="space-y-16">
              {portfolioData.achievements.map((item, index) => (
                <AchievementNode 
                  key={item.id} 
                  item={item} 
                  index={index} 
                />
              ))}
            </div>
          </div>
        </section>

        <section id="github" className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-20 md:px-10">
          <div className="rounded-3xl bg-gradient-to-br from-amber-500/10 to-transparent border border-white/5 p-6 sm:p-12">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
              <div>
                <SectionIntro
                  eyebrow="Open Source"
                  title="GitHub Activity"
                  body="I actively contribute to the developer community and maintain transparency through my public code history."
                />
                <div className="mt-10 flex flex-wrap gap-8">
                  <div className="flex flex-col">
                    <span className="text-2xl font-bold text-white">{githubUser ? githubUser.followers : '...'}</span>
                    <span className="text-[10px] uppercase tracking-widest text-slate-500 mt-1">Network Base</span>
                  </div>
                  <div className="flex flex-col">
                    <span className="text-2xl font-bold text-white">{githubUser ? githubUser.public_repos : '...'}</span>
                    <span className="text-[10px] uppercase tracking-widest text-slate-500 mt-1">Public Repositories</span>
                  </div>
                  <div className="flex flex-col">
                    <span className="text-2xl font-bold text-white">{githubUser ? 'Active' : '...'}</span>
                    <span className="text-[10px] uppercase tracking-widest text-slate-500 mt-1">Activity Status</span>
                  </div>
                </div>
                <a 
                  href="https://github.com/ankit-tiwari-dev" 
                  target="_blank" 
                  rel="noreferrer"
                  className="mt-10 inline-flex items-center gap-3 px-8 py-4 bg-white text-black font-bold text-[10px] uppercase tracking-widest rounded-xl hover:bg-amber-400 transition-all"
                >
                  <Github size={16} /> Explore Repositories
                </a>
              </div>
              
              <div className="relative">
                {/* Visual Mock of GitHub Contribution Graph */}
                <div className="p-8 rounded-2xl bg-[#05070a] border border-white/10 shadow-[0_32px_64px_rgba(0,0,0,0.5)] backdrop-blur-xl relative overflow-hidden group">
                  <div className="absolute inset-0 bg-gradient-to-br from-amber-500/5 via-transparent to-blue-500/5 pointer-events-none" />
                  
                  <div className="flex items-center justify-between mb-8 relative z-10">
                    <div className="flex items-center gap-3">
                      <div className="p-2 rounded-lg bg-amber-500/10 text-amber-500">
                        <Activity size={16} />
                      </div>
                      <div>
                        <span className="text-[10px] uppercase tracking-widest text-white font-bold block">Activity Heatmap</span>
                        <span className="text-[9px] text-slate-600 font-mono">ankit-tiwari-dev / engineering_pulse</span>
                      </div>
                    </div>
                    <div className="flex gap-1">
                      {Array.from({ length: 4 }).map((_, i) => (
                        <div key={i} className="w-1 h-1 rounded-full bg-white/10" />
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-12 gap-2 relative z-10">
                    {Array.from({ length: 60 }).map((_, i) => (
                      <motion.div 
                        key={i}
                        initial={{ opacity: 0, scale: 0 }}
                        whileInView={{ opacity: 1, scale: 1 }}
                        transition={{ delay: i * 0.005, ease: "backOut" }}
                        className={`aspect-square rounded-[2px] transition-colors duration-500 ${
                          i % 7 === 0 ? 'bg-amber-500' : 
                          i % 3 === 0 ? 'bg-amber-500/60' : 
                          i % 5 === 0 ? 'bg-amber-500/20' : 'bg-white/5 group-hover:bg-white/10'
                        }`}
                      />
                    ))}
                  </div>

                  <div className="mt-10 grid grid-cols-3 gap-4 relative z-10">
                    {[
                      { label: 'Followers', val: githubUser ? githubUser.followers : '...' },
                      { label: 'Following', val: githubUser ? githubUser.following : '...' },
                      { label: 'Public Gists', val: githubUser ? githubUser.public_gists : '...' }
                    ].map((stat, i) => (
                      <div key={i} className="p-3 rounded-xl border border-white/5 bg-white/[0.02]">
                        <p className="text-[8px] uppercase tracking-widest text-slate-500 mb-1">{stat.label}</p>
                        <p className="text-xs text-white font-bold font-mono">{stat.val}</p>
                      </div>
                    ))}
                  </div>

                  <div className="mt-8 pt-6 border-t border-white/5 flex items-center justify-between relative z-10">
                    <div className="flex items-center gap-3">
                      <div className="relative">
                        <div className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                        <div className="absolute inset-0 rounded-full bg-emerald-500 animate-ping opacity-50" />
                      </div>
                      <div className="flex flex-col">
                        <span className="text-[9px] text-white font-bold uppercase tracking-widest">
                          {githubUser ? `Last Activity: ${new Date(githubUser.updated_at).toLocaleDateString()}` : 'System Status: Active'}
                        </span>
                        <span className="text-[8px] text-slate-600 font-mono italic">Synchronized with GitHub Profile...</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/5 border border-white/5">
                      <BookOpen size={10} className="text-slate-500" />
                      <span className="text-[8px] text-slate-400 uppercase tracking-widest font-bold">Documentation: 98%</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="certifications" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 md:px-10">
          <SectionIntro
            eyebrow="Credentials"
            title="Professional Certifications"
            body="Validated expertise across cloud systems, algorithmic logic, and language proficiency."
          />

          <div className="mt-10 grid grid-cols-1 gap-4 sm:mt-16 sm:gap-6 lg:grid-cols-3">
            {portfolioData.certifications.map((cert, index) => (
              <motion.a
                key={cert.id}
                href={cert.url}
                target="_blank"
                rel="noreferrer"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="group relative overflow-hidden rounded-lg border border-white/5 bg-white/[0.01] p-5 transition-all duration-500 hover:border-amber-400/30 hover:bg-white/[0.03] sm:rounded-xl sm:p-8"
              >
                <div className="flex flex-col h-full">
                  <div className="flex items-center justify-between">
                    <p className="text-[10px] uppercase tracking-[0.3em] text-slate-500">{cert.issuer}</p>
                    <div className="rounded-full bg-amber-500/10 p-2 text-amber-200 opacity-0 transition-opacity group-hover:opacity-100">
                      <ArrowRight size={14} className="-rotate-45" />
                    </div>
                  </div>
                  
                  <h3 className="mt-6 font-heading text-lg font-medium leading-tight text-white group-hover:text-amber-200 transition-colors">
                    {cert.title}
                  </h3>
                  
                  <p className="mt-4 text-sm leading-relaxed text-slate-400">
                    {cert.details}
                  </p>
                  
                  <div className="mt-auto pt-8 flex items-center justify-between text-[10px] uppercase tracking-[0.2em] text-slate-600">
                    <span>{cert.date}</span>
                    <span className="font-medium text-amber-400/50">View Credential</span>
                  </div>
                </div>
              </motion.a>
            ))}
          </div>
        </section>

        <section id="why-me" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 md:px-10">
          <SectionIntro
            eyebrow="Why Me"
            title="Clear reasons to bring me into product work."
            body="Concise, outcome-driven, and grounded in the kinds of systems I already build."
          />

          <div className="mt-10 grid grid-cols-1 gap-3 sm:mt-14 sm:gap-4 md:grid-cols-2">
            {portfolioData.hireReasons.map((reason) => (
              <div key={reason.title} className="reason-card">
                <p className="font-heading text-lg font-medium tracking-[-0.03em] text-white sm:text-xl">{reason.title}</p>
                <p className="mt-2 text-sm leading-7 text-slate-400 sm:mt-3 sm:text-base sm:leading-8">{reason.detail}</p>
              </div>
            ))}
          </div>
        </section>

        <section id="contact" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-32 md:px-10">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-24 items-start">
            <div>
              <SectionIntro
                eyebrow="Contact"
                title="Get In Touch"
                body="I'm always open to discussing new projects, high-impact engineering roles, or technical collaborations."
              />
              
              <div className="mt-12 space-y-8">
                <div className="flex items-center gap-6 group">
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/5 text-slate-400 group-hover:bg-amber-500 group-hover:text-black transition-all duration-500">
                    <Map size={24} />
                  </div>
                  <div>
                    <p className="text-[10px] uppercase tracking-widest text-slate-600 font-bold mb-1">Location</p>
                    <p className="text-white font-medium">Surat, Gujarat, India</p>
                  </div>
                </div>
                <div className="flex items-center gap-6 group">
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/5 text-slate-400 group-hover:bg-amber-500 group-hover:text-black transition-all duration-500">
                    <Calendar size={24} />
                  </div>
                  <div>
                    <p className="text-[10px] uppercase tracking-widest text-slate-600 font-bold mb-1">Availability</p>
                    <p className="text-white font-medium">Immediate Start for Engineering Roles</p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 mt-16">
                {portfolioData.contact.slice(0, 4).map((item) => (
                  <a key={item.label} href={item.href} target="_blank" rel="noreferrer" className="flex items-center gap-3 p-4 rounded-xl border border-white/5 bg-white/[0.01] hover:bg-white/5 transition-colors text-slate-400 hover:text-amber-400">
                    <span className="text-[10px] uppercase tracking-widest font-bold">{item.label}</span>
                  </a>
                ))}
              </div>
            </div>

            <motion.div
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="relative p-8 sm:p-12 rounded-2xl border border-white/10 bg-[#030303] shadow-2xl overflow-hidden group"
            >
              {/* Terminal Background Pattern */}
              <div className="absolute inset-0 opacity-[0.03] pointer-events-none bg-[radial-gradient(#ffffff_1px,transparent_1px)] [background-size:20px_20px]" />
              
              <div className="relative z-10 space-y-10">
                {/* Hub Header */}
                <div className="flex items-center justify-between">
                  <div className="space-y-1">
                    <h3 className="text-xl font-bold text-white tracking-tight uppercase">Let's Connect</h3>
                    <div className="flex items-center gap-2">
                      <div className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                      <span className="text-[9px] text-slate-500 font-mono uppercase tracking-widest">Available for Work</span>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-[10px] text-slate-600 font-mono uppercase tracking-tighter">Local Time (IST)</p>
                    <p className="text-sm text-white font-mono">{new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: false })}</p>
                  </div>
                </div>

                {/* Primary Action Terminal */}
                <div className="p-6 rounded-xl border border-white/5 bg-white/[0.02] backdrop-blur-sm relative overflow-hidden">
                  <div className="absolute top-0 left-0 w-full h-0.5 bg-gradient-to-r from-transparent via-amber-500/50 to-transparent" />
                  <div className="flex items-center justify-between mb-6">
                    <span className="text-[9px] uppercase tracking-widest text-slate-500 font-bold">Email Address</span>
                    <Lock size={12} className="text-slate-700" />
                  </div>
                  <p className="text-lg font-mono text-white mb-8 tracking-tight break-all">ankit827691@gmail.com</p>
                  <div className="flex flex-col sm:flex-row gap-3">
                    <a 
                      href="mailto:ankit827691@gmail.com"
                      className="flex-1 py-4 bg-amber-500 text-black font-bold text-[9px] uppercase tracking-[0.3em] rounded-lg hover:bg-amber-400 transition-all flex items-center justify-center gap-2 group/btn"
                    >
                      <Send size={14} className="group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5 transition-transform" /> 
                      Send Email
                    </a>
                    <button 
                      onClick={() => {
                        navigator.clipboard.writeText('ankit827691@gmail.com');
                        showNotification('Email Copied to Clipboard');
                      }}
                      className="flex-1 py-4 bg-white/5 border border-white/10 text-white font-bold text-[9px] uppercase tracking-[0.3em] rounded-lg hover:bg-white/10 transition-all flex items-center justify-center gap-2"
                    >
                      <Zap size={14} /> Copy Email
                    </button>
                  </div>
                </div>

                {/* Social & Competitive Grid */}
                <div className="grid grid-cols-2 gap-4">
                  {portfolioData.contact.filter(c => c.label !== 'Email').map((item) => (
                    <a 
                      key={item.label} 
                      href={item.href} 
                      target="_blank" 
                      rel="noreferrer"
                      className="p-5 rounded-xl border border-white/5 bg-white/[0.01] hover:bg-white/5 hover:border-amber-500/20 transition-all group relative overflow-hidden"
                    >
                      <div className="absolute top-0 right-0 p-2 opacity-10 group-hover:opacity-100 transition-opacity">
                        <ArrowRight size={12} className="text-amber-500 -rotate-45" />
                      </div>
                      <span className="text-[8px] uppercase tracking-[0.3em] text-slate-600 font-bold block mb-2 group-hover:text-amber-500 transition-colors">
                        {item.label}
                      </span>
                      <span className="text-[10px] text-white font-mono truncate block">
                        {item.value}
                      </span>
                    </a>
                  ))}
                </div>

                {/* System Log */}
                <div className="p-4 rounded-lg bg-black/40 border border-white/5 font-mono text-[9px] space-y-1.5">
                  <div className="flex justify-between text-slate-600">
                    <span>&gt; STATUS:</span>
                    <span className="text-emerald-500/80 uppercase">Active</span>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>&gt; SECURITY:</span>
                    <span className="text-amber-500/80 uppercase">TLS Enabled</span>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>&gt; RESPONSE_TIME:</span>
                    <span className="text-white/60 uppercase">Fast</span>
                  </div>
                </div>
              </div>

              {/* Edge Glow */}
              <div className="absolute -bottom-24 -right-24 w-64 h-64 bg-amber-500/5 blur-[100px] pointer-events-none" />
            </motion.div>
          </div>
        </section>

        <footer className="mx-auto max-w-7xl px-4 py-16 sm:px-6 md:px-10 border-t border-white/5">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-16 lg:gap-8">
            {/* Brand Block */}
            <div className="space-y-6">
              <div>
                <p className="font-heading text-xl font-bold text-white tracking-tighter uppercase mb-2">Ankit Tiwari</p>
                <div className="h-0.5 w-12 bg-amber-500 rounded-full" />
              </div>
              <p className="text-xs leading-7 text-slate-500 max-w-xs font-mono uppercase tracking-wider italic">
                Backend Engineer Intern at TestDino. Building Proctord, open-source guardrails for AI coding agents.
              </p>
              <div className="flex items-center gap-4 pt-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/5 text-slate-400 group hover:bg-amber-500 hover:text-black transition-all">
                  <Monitor size={18} />
                </div>
                <div className="flex flex-col">
                  <span className="text-[9px] uppercase tracking-widest text-slate-600 font-bold">Current Location</span>
                  <span className="text-[10px] text-white font-mono">India</span>
                </div>
              </div>
            </div>

            {/* Navigation Block */}
            <div className="space-y-8">
              <h5 className="text-[10px] uppercase tracking-[0.4em] text-white font-bold">Navigation</h5>
              <ul className="space-y-4">
                {[
                  { label: 'About Me', id: 'bio' },
                  { label: 'My Projects', id: 'projects' },
                  { label: 'My Skills', id: 'skills' },
                  { label: 'Contact', id: 'contact' }
                ].map(link => (
                  <li key={link.id}>
                    <button 
                      onClick={() => scrollToId(link.id)}
                      className="text-[10px] uppercase tracking-[0.2em] text-slate-500 hover:text-amber-400 transition-colors"
                    >
                      {link.label}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            {/* Connection Block */}
            <div className="space-y-8">
              <h5 className="text-[10px] uppercase tracking-[0.4em] text-white font-bold">Social Links</h5>
              <ul className="space-y-4">
                {portfolioData.contact.map(link => (
                  <li key={link.label}>
                    <a 
                      href={link.href} 
                      target="_blank" 
                      rel="noreferrer"
                      className="flex items-center gap-3 text-[10px] uppercase tracking-[0.2em] text-slate-500 hover:text-white transition-colors group"
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-white/10 group-hover:bg-amber-500 transition-colors" />
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            {/* Status Block */}
            <div className="space-y-8">
              <h5 className="text-[10px] uppercase tracking-[0.4em] text-white font-bold">Availability</h5>
              <div className="p-6 rounded-2xl border border-white/5 bg-white/[0.01] space-y-4">
                <div className="flex items-center gap-3">
                  <div className="relative">
                    <div className="w-2 h-2 rounded-full bg-emerald-500" />
                    <div className="absolute inset-0 rounded-full bg-emerald-500 animate-ping opacity-50" />
                  </div>
                  <span className="text-[10px] uppercase tracking-widest text-white font-bold">Open for Roles</span>
                </div>
                <p className="text-[10px] leading-6 text-slate-500 font-mono italic">
                  Actively interviewing for senior product engineering and AI-focused positions.
                </p>
                <button 
                  onClick={() => scrollToId('contact')}
                  className="w-full py-3 bg-white/5 border border-white/10 rounded-lg text-[9px] uppercase tracking-[0.3em] text-white hover:bg-white/10 transition-all font-bold"
                >
                  Contact Me
                </button>
              </div>
            </div>
          </div>

          <div className="mt-24 pt-12 border-t border-white/5 flex flex-col items-center justify-center gap-6 text-center">
            <div className="flex items-center gap-3 text-[10px] uppercase tracking-[0.4em] text-white font-mono font-bold">
              <span className="text-slate-600 tracking-normal">---</span>
              Handcrafted with Laptop & Coffee 💻 ☕
              <span className="text-slate-600 tracking-normal">---</span>
            </div>
            
            <div className="flex flex-col items-center gap-2">
              <span className="text-[9px] uppercase tracking-[0.3em] text-slate-700 font-mono italic">
                © {new Date().getFullYear()} — ANKIT TIWARI — ALL SYSTEM RIGHTS RESERVED
              </span>
            </div>
          </div>
        </footer>
      </main>

      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed inset-0 z-[90] md:hidden pt-24 px-6 bg-[#020408]/95 backdrop-blur-2xl"
          >
            <nav className="flex flex-col gap-8">
              {[
                { label: 'Work', id: 'projects' },
                { label: 'Skills', id: 'skills' },
                { label: 'Journey', id: 'achievements' },
                { label: 'Activity', id: 'github' },
                { label: 'Contact', id: 'contact' }
              ].map((link, idx) => (
                <motion.button
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.1 }}
                  key={link.id}
                  onClick={() => {
                    scrollToId(link.id);
                    setMobileMenuOpen(false);
                  }}
                  className="text-2xl font-heading font-bold text-white uppercase tracking-[0.2em] flex items-center justify-between group"
                >
                  {link.label}
                  <ArrowRight size={20} className="text-amber-500 opacity-0 group-hover:opacity-100 transition-all" />
                </motion.button>
              ))}
            </nav>
            
            <div className="mt-20 pt-10 border-t border-white/5 space-y-6">
              <p className="text-[10px] uppercase tracking-[0.4em] text-slate-600 font-bold">Connections</p>
              <div className="flex gap-6">
                <a href={portfolioData.contact.find(c => c.label === 'GitHub')?.href} className="text-white/60 hover:text-white transition-colors">
                  <Github size={24} />
                </a>
                <a href={portfolioData.contact.find(c => c.label === 'LinkedIn')?.href} className="text-white/60 hover:text-white transition-colors">
                  <Linkedin size={24} />
                </a>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {notification && (
          <motion.div
            initial={{ opacity: 0, y: 50, x: '-50%' }}
            animate={{ opacity: 1, y: 0, x: '-50%' }}
            exit={{ opacity: 0, y: 20, x: '-50%' }}
            className="fixed bottom-12 left-1/2 z-[100] px-6 py-3 rounded-xl bg-[#0a0a0a] border border-emerald-500/30 shadow-[0_20px_50px_rgba(0,0,0,0.5)] flex items-center gap-4 backdrop-blur-xl"
          >
            <div className="relative flex items-center justify-center">
              <div className="w-2 h-2 rounded-full bg-emerald-500" />
              <div className="absolute inset-0 rounded-full bg-emerald-500 animate-ping opacity-40" />
            </div>
            <span className="text-[10px] uppercase tracking-[0.2em] text-white font-bold font-mono">
              {notification.message}
            </span>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {selectedProject && (
          <CaseStudyModal 
            project={selectedProject} 
            onClose={() => setSelectedProject(null)} 
          />
        )}
      </AnimatePresence>

      <button
        className="floating-ai-trigger"
        onClick={() => setAskPanelOpen(true)}
        type="button"
      >
        <Bot size={16} className="text-amber-200" />
        Ask about me
      </button>



      <AnimatePresence>
        {askPanelOpen ? (
          <OverlayShell onClose={() => setAskPanelOpen(false)} title="Ask about me" eyebrow="Intelligence Layer">
            <div className="space-y-6">
              <div className="space-y-4">
                <p className="text-xs text-slate-400">
                  Full RAG-based AI integration is currently under development. For now, please select a predefined insight:
                </p>
                <div className="flex flex-col sm:flex-row flex-wrap gap-2 sm:gap-3">
                  {askSuggestions.map((suggestion) => (
                    <button
                      key={suggestion}
                      className="ask-suggestion-card text-left sm:text-center flex-1 min-w-[200px]"
                      onClick={() => handleSuggestionClick(suggestion)}
                      type="button"
                    >
                      <BrainCircuit size={16} className="text-amber-200 shrink-0" />
                      <span className="leading-snug mt-3">{suggestion}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="overlay-brief-card">
                <p className="text-xs uppercase tracking-[0.28em] text-slate-500">Agent Response</p>
                <p className="mt-3 font-heading text-xl font-medium tracking-[-0.03em] text-white sm:text-2xl">
                  {askPanelContent.title}
                </p>
                <div className="mt-5 space-y-4">
                  {askPanelContent.points.map((point) => (
                    <div key={point} className="flex items-start gap-3">
                      <div className="mt-2 h-1.5 w-1.5 rounded-full bg-amber-500/50 shadow-[0_0_8px_rgba(245,158,11,0.5)]" />
                      <p className="text-sm leading-7 text-slate-300">
                        {point}
                      </p>
                    </div>
                  ))}
                </div>

                {/* Live GitHub Signal in AI Response */}
                {githubRepos.length > 0 && (
                  <div className="mt-10 border-t border-white/5 pt-8">
                    <p className="text-[10px] uppercase tracking-[0.4em] text-slate-600 mb-4">Live GitHub Repository Stream</p>
                    <div className="space-y-3">
                      {githubRepos.map(repo => (
                        <div key={repo.id} className="flex items-center justify-between group/repo">
                          <div className="flex items-center gap-3">
                            <div className="h-1 w-1 rounded-full bg-emerald-500 animate-pulse" />
                            <span className="text-xs font-mono text-slate-400 group-hover/repo:text-amber-200 transition-colors">{repo.name}</span>
                          </div>
                          <div className="flex items-center gap-4 text-[10px] text-slate-600">
                            <span>{repo.language || 'JS'}</span>
                            <span className="flex items-center gap-1">★ {repo.stargazers_count}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </OverlayShell>
        ) : null}
      </AnimatePresence>
    </div>
  );
}

function ActionButton({
  label,
  onClick,
  primary = false,
}: {
  label: string;
  onClick: () => void;
  primary?: boolean;
}) {
  return (
    <button
      className={primary ? 'hero-button hero-button-primary' : 'hero-button'}
      onClick={onClick}
      type="button"
    >
      {label}
      <ArrowRight size={16} />
    </button>
  );
}

function SectionIntro({
  eyebrow,
  title,
  body,
}: {
  eyebrow: string;
  title: string;
  body: string;
}) {
  return (
    <div className="max-w-3xl">
      <p className="font-heading text-[10px] sm:text-xs uppercase tracking-[0.34em] text-amber-200/70">{eyebrow}</p>
      <h2 className="mt-3 font-heading text-2xl font-medium tracking-[-0.04em] text-white sm:mt-4 sm:text-3xl md:text-4xl lg:text-5xl">
        {title}
      </h2>
      <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-400 sm:mt-5 sm:text-base sm:leading-8 md:text-lg">{body}</p>
    </div>
  );
}

function OverlayShell({
  children,
  eyebrow = 'Portfolio AI',
  onClose,
  title,
}: {
  children: ReactNode;
  eyebrow?: string;
  onClose: () => void;
  title: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#04070c]/88 px-4"
    >
      <motion.div
        initial={{ opacity: 0, y: 18, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 18, scale: 0.98 }}
        transition={{ duration: 0.24, ease: 'easeOut' }}
        className="overlay-shell w-full max-w-3xl p-4 sm:p-6 md:p-8 max-h-[90vh] overflow-y-auto"
      >
        <div className="mb-6 flex items-start justify-between gap-4 sticky top-0 bg-[#17130f] z-20 pb-3 border-b border-white/5 sm:mb-8 sm:gap-6 sm:pb-4">
          <div className="min-w-0">
            <p className="font-heading text-[10px] sm:text-xs uppercase tracking-[0.34em] text-amber-200/70">{eyebrow}</p>
            <h3 className="mt-2 font-heading text-xl font-medium tracking-[-0.04em] text-white sm:mt-4 sm:text-2xl md:text-3xl truncate">{title}</h3>
          </div>
          <button
            className="rounded-full border border-white/10 p-2 text-slate-400 transition hover:border-white/20 hover:text-white"
            onClick={onClose}
            type="button"
          >
            <X size={18} />
          </button>
        </div>
        {children}
      </motion.div>
    </motion.div>
  );
}

function BackgroundScene({ isPaused }: { isPaused: boolean }) {
  return (
    <div className="pointer-events-none fixed inset-0 overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(245,158,11,0.08),transparent_35%),radial-gradient(circle_at_bottom_right,rgba(0,0,0,0.6),transparent_50%),linear-gradient(180deg,#050505_0%,#080808_50%,#020408_100%)]" />
      <div className="absolute inset-0 opacity-[0.15] [background-image:linear-gradient(rgba(255,255,255,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.03)_1px,transparent_1px)] [background-size:72px_72px] [mask-image:radial-gradient(circle_at_center,black,transparent_80%)]" />
      {!isPaused && (
        <>
          <motion.div
            animate={{ x: [0, 30, -20, 0], y: [0, -20, 12, 0] }}
            transition={{ duration: 18, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute left-[12%] top-[12%] h-64 w-64 rounded-full bg-amber-300/10 blur-[120px]"
          />
          <motion.div
            animate={{ x: [0, -36, 18, 0], y: [0, 24, -18, 0] }}
            transition={{ duration: 22, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute bottom-[10%] right-[10%] h-72 w-72 rounded-full bg-orange-300/8 blur-[140px]"
          />
        </>
      )}
    </div>
  );
}

function CustomCursor({ isHovering }: { isHovering: boolean }) {
  const cursorX = useMotionValue(-100);
  const cursorY = useMotionValue(-100);

  const springConfig = { damping: 25, stiffness: 250 };
  const cursorXSpring = useSpring(cursorX, springConfig);
  const cursorYSpring = useSpring(cursorY, springConfig);

  useEffect(() => {
    const moveCursor = (e: MouseEvent) => {
      cursorX.set(e.clientX);
      cursorY.set(e.clientY);
    };

    window.addEventListener('mousemove', moveCursor);
    return () => window.removeEventListener('mousemove', moveCursor);
  }, [cursorX, cursorY]);

  return (
    <>
      <motion.div
        className="fixed top-0 left-0 w-3 h-3 bg-amber-200 rounded-full pointer-events-none z-[9999] mix-blend-difference hidden md:block"
        style={{
          x: cursorX,
          y: cursorY,
          translateX: '-50%',
          translateY: '-50%',
        }}
      />
      <motion.div
        className="fixed top-0 left-0 w-10 h-10 border border-amber-200/50 rounded-full pointer-events-none z-[9998] hidden md:block"
        animate={{
          width: isHovering ? 60 : 40,
          height: isHovering ? 60 : 40,
          backgroundColor: isHovering ? 'rgba(252, 211, 77, 0.1)' : 'rgba(252, 211, 77, 0)',
        }}
        transition={{ type: 'spring', damping: 20, stiffness: 200 }}
        style={{
          x: cursorXSpring,
          y: cursorYSpring,
          translateX: '-50%',
          translateY: '-50%',
        }}
      />
    </>
  );
}

const thumbnailMap: Record<string, string> = {
  'proctord_dashboard': proctordDashboard,
  'proctord_sessions': proctordSessions,

  'careerpath_ai_thumbnail': cpDash,
  'cp_dash': cpDash,
  'cp_profile_dark': cpProfileDark,
  'cp_profile_light': cpProfileLight,
  'cp_roadmap': cpRoadmap,
  
  'safespend_thumbnail': ssInflow,
  'ss_inflow': ssInflow,
  'ss_targets': ssTargets,
  'ss_budgeting': ssBudgeting,
  'ss_analytics': ssAnalytics,
  'ss_transactions': ssTransactions,
  'ss_targets_dark': ssTargetsDark,

  'medicine_resale_thumbnail': medInventory,
  'med_ledger': medLedger,
  'med_users': medUsers,
  'med_cart': medCart,
  'med_orders': medOrders,
  'med_payment': medPayment,
  'med_inventory': medInventory,
  'med_admin': medAdmin,
  'system_explorer_thumbnail': portfolioHero
};

function ProjectCarousel({ 
  images, 
  title, 
  autoPlay = true,
  className = "" 
}: { 
  images: string[]; 
  title: string; 
  autoPlay?: boolean;
  className?: string;
}) {
  const [imgIndex, setImgIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);

  useEffect(() => {
    if (images.length <= 1 || isHovered || !autoPlay) return;
    
    const interval = setInterval(() => {
      setImgIndex(prev => (prev + 1) % images.length);
    }, 4000);
    
    return () => clearInterval(interval);
  }, [images.length, isHovered, autoPlay]);

  const handlePrev = (e: React.MouseEvent) => {
    e.stopPropagation();
    setImgIndex(prev => (prev - 1 + images.length) % images.length);
  };

  const handleNext = (e: React.MouseEvent) => {
    e.stopPropagation();
    setImgIndex(prev => (prev + 1) % images.length);
  };

  return (
    <div 
      className={`relative overflow-hidden group/carousel ${className}`}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <AnimatePresence mode="wait">
        <motion.div
          key={imgIndex}
          initial={{ opacity: 0, scale: 1.05 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          transition={{ duration: 0.6, ease: "easeInOut" }}
          className="absolute inset-0 flex items-center justify-center bg-black/40 backdrop-blur-sm"
        >
          <img
            src={thumbnailMap[images[imgIndex]] || careerPathThumbnail}
            alt={`${title} - screenshot ${imgIndex + 1}`}
            className="w-full h-full object-contain"
          />
        </motion.div>
      </AnimatePresence>
      
      {/* Navigation Overlays */}
      <div className="absolute inset-0 flex items-center justify-between px-4 opacity-0 group-hover/carousel:opacity-100 transition-opacity pointer-events-none">
        <button 
          onClick={handlePrev}
          className="p-2 rounded-full bg-black/60 border border-white/10 text-white hover:bg-amber-500 hover:text-black transition-all pointer-events-auto shadow-2xl"
        >
          <ChevronLeft size={18} />
        </button>
        <button 
          onClick={handleNext}
          className="p-2 rounded-full bg-black/60 border border-white/10 text-white hover:bg-amber-500 hover:text-black transition-all pointer-events-auto shadow-2xl"
        >
          <ChevronRight size={18} />
        </button>
      </div>

      {images.length > 1 && (
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-1.5 px-3 py-1.5 rounded-full bg-black/40 backdrop-blur-md border border-white/5">
          {images.map((_, i) => (
            <div 
              key={i} 
              className={`h-1 rounded-full transition-all duration-500 ${i === imgIndex ? 'bg-amber-500 w-6' : 'bg-white/20 w-2'}`} 
            />
          ))}
        </div>
      )}
    </div>
  );
}




function ProjectLinks({ project, onOpen }: { project: ProjectRecord; onOpen: () => void }) {
  const links = project.links as ProjectRecord['links'];
  return (
    <div className="flex flex-wrap items-center gap-2">
      <button
        type="button"
        onClick={onOpen}
        className="inline-flex items-center gap-1.5 rounded-lg bg-amber-500 px-3 py-2 text-xs font-bold text-black transition-colors hover:bg-amber-400"
      >
        Case study <ArrowRight size={14} />
      </button>
      {links.github && (
        <a
          href={links.github}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 px-3 py-2 text-xs font-semibold text-slate-300 transition-colors hover:border-white/30 hover:text-white"
        >
          <Github size={14} /> Code
        </a>
      )}
      {links.live && (
        <a
          href={links.live}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 px-3 py-2 text-xs font-semibold text-slate-300 transition-colors hover:border-white/30 hover:text-white"
        >
          <ExternalLink size={14} /> {links.liveLabel ?? 'Demo'}
        </a>
      )}
    </div>
  );
}

function StackChips({ stack, limit }: { stack: readonly string[]; limit?: number }) {
  const shown = limit ? stack.slice(0, limit) : stack;
  return (
    <ul className="flex flex-wrap gap-1.5">
      {shown.map((item) => (
        <li key={item} className="rounded-md border border-white/10 bg-white/[0.03] px-2 py-1 font-mono text-[11px] text-slate-300">
          {item}
        </li>
      ))}
      {limit && stack.length > limit && (
        <li className="px-1 py-1 font-mono text-[11px] text-slate-500">+{stack.length - limit}</li>
      )}
    </ul>
  );
}

const PROJECT_ICONS: Record<string, typeof Map> = {
  proctord: Terminal,
  'careerpath-ai': Map,
  safespend: Wallet,
  'medicine-resale': ShieldCheck,
};

// Real Proctord verdicts and rule ids, from the proctord-cli rules reference.
const PROCTORD_DEMO = [
  { cmd: 'git status', verdict: 'allow', rule: null },
  { cmd: 'cat .env', verdict: 'deny', rule: 'RULE-BLOCK-SECRET-READS' },
  { cmd: 'rm -rf ../shared', verdict: 'deny', rule: 'RULE-BLOCK-DESTRUCTIVE-SHELL' },
  { cmd: 'git push --force origin main', verdict: 'deny', rule: 'RULE-BLOCK-DESTRUCTIVE-SHELL' },
  { cmd: 'npm install left-pad', verdict: 'ask', rule: 'RULE-ASK-ADD-DEPENDENCY' },
] as const;

const VERDICT_STYLES = {
  allow: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-400',
  deny: 'border-red-500/30 bg-red-500/10 text-red-400',
  ask: 'border-amber-500/30 bg-amber-500/10 text-amber-400',
} as const;

function ProctordTerminal() {
  return (
    <div className="overflow-hidden rounded-xl border border-white/10 bg-[#07090d] font-mono text-[12px] shadow-[0_24px_60px_rgba(0,0,0,0.5)] sm:text-[13px]">
      <div className="flex items-center justify-between border-b border-white/5 bg-white/[0.03] px-4 py-2.5">
        <div className="flex gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
          <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
          <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
        </div>
        <span className="text-[10px] uppercase tracking-[0.2em] text-slate-500">agent tool calls</span>
        <span className="flex items-center gap-1.5 text-[10px] text-emerald-400">
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" /> live
        </span>
      </div>
      <ul className="divide-y divide-white/[0.04]">
        {PROCTORD_DEMO.map((row, i) => (
          <motion.li
            key={row.cmd}
            initial={{ opacity: 0, x: -12 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.35, delay: 0.25 + i * 0.35 }}
            className="flex items-start justify-between gap-3 px-4 py-3"
          >
            <div className="min-w-0">
              <p className="truncate text-slate-200">
                <span className="text-slate-600">$ </span>
                {row.cmd}
              </p>
              {row.rule && <p className="mt-1 truncate text-[10px] text-slate-500 sm:text-[11px]">{row.rule}</p>}
            </div>
            <span className={`shrink-0 rounded border px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${VERDICT_STYLES[row.verdict]}`}>
              {row.verdict}
            </span>
          </motion.li>
        ))}
      </ul>
      <div className="flex items-center justify-between border-t border-white/5 bg-white/[0.02] px-4 py-2.5 text-[10px] text-slate-500 sm:text-[11px]">
        <span>5 calls · 1 allowed · 3 denied · 1 asked</span>
        <span className="hidden sm:inline">audit.db</span>
      </div>
    </div>
  );
}

function FlagshipProjectCard({ project, onOpen }: { project: ProjectRecord; onOpen: () => void }) {
  const facts = [
    { value: '34', label: 'built-in rules' },
    { value: '3', label: 'agents supported' },
    { value: '100%', label: 'local' },
  ];
  return (
    <motion.article
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-80px' }}
      transition={{ duration: 0.6 }}
      className="relative mt-12 overflow-hidden rounded-2xl border border-amber-500/20 bg-gradient-to-br from-amber-500/[0.08] via-white/[0.02] to-transparent p-5 sm:p-8 lg:p-10"
    >
      <div className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full bg-amber-500/10 blur-[100px]" />
      <div className="relative grid grid-cols-1 gap-10 lg:grid-cols-[1fr_1.1fr] lg:items-center lg:gap-14">
        <div className="flex flex-col gap-6">
          <div>
            <p className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.25em] text-amber-500">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-amber-500" />
              Currently building · {project.status}
            </p>
            <h3 className="mt-4 text-4xl font-bold tracking-tight text-white sm:text-5xl">{project.title}</h3>
            <p className="mt-3 text-lg text-slate-300">{project.strapline}</p>
          </div>

          <p className="text-sm leading-7 text-slate-400">{project.description}</p>

          <dl className="grid grid-cols-3 gap-3">
            {facts.map((fact) => (
              <div key={fact.label} className="rounded-xl border border-white/5 bg-black/30 px-3 py-3">
                <dt className="sr-only">{fact.label}</dt>
                <dd>
                  <span className="block text-2xl font-bold text-white">{fact.value}</span>
                  <span className="mt-1 block text-[10px] uppercase tracking-[0.15em] text-slate-500">{fact.label}</span>
                </dd>
              </div>
            ))}
          </dl>

          <StackChips stack={project.stack} />
          <ProjectLinks project={project} onOpen={onOpen} />
        </div>

        <ProctordTerminal />
      </div>
    </motion.article>
  );
}

function ProjectCard({ project, index, onOpen }: { project: ProjectRecord; index: number; onOpen: () => void }) {
  const Icon = PROJECT_ICONS[project.id] ?? Code;
  return (
    <motion.article
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.5, delay: index * 0.08 }}
      className="group relative flex flex-col overflow-hidden rounded-2xl border border-white/5 bg-white/[0.02] p-6 transition-colors duration-300 hover:border-amber-500/25 sm:p-7"
    >
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-amber-500/0 to-transparent transition-colors duration-500 group-hover:via-amber-500/60" />

      <div className="flex items-start justify-between">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-amber-500/20 bg-amber-500/10 text-amber-500">
          <Icon size={20} />
        </div>
        <span className="font-mono text-xs text-slate-600">{String(index + 2).padStart(2, '0')}</span>
      </div>

      <p className="mt-6 text-[11px] font-semibold uppercase tracking-[0.2em] text-slate-500">
        {project.category.slice(0, 2).join(' · ')} · {project.year}
      </p>
      <h3 className="mt-2 text-xl font-bold tracking-tight text-white">{project.title}</h3>
      <p className="mt-1 text-sm text-amber-500/80">{project.strapline}</p>
      <p className="mt-3 text-sm leading-6 text-slate-400">{project.summary}</p>

      <div className="mt-6">
        <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-600">How it works</p>
        <ol className="mt-3 space-y-0">
          {project.flow.map((step, i) => (
            <li key={step} className="relative flex items-center gap-3 pb-3 last:pb-0">
              {i < project.flow.length - 1 && (
                <span className="absolute left-[9px] top-5 h-[calc(100%-12px)] w-px bg-white/10" />
              )}
              <span className="relative z-10 flex h-[19px] w-[19px] shrink-0 items-center justify-center rounded-full border border-white/15 bg-[#0b0d12] font-mono text-[9px] text-slate-400 transition-colors group-hover:border-amber-500/40 group-hover:text-amber-400">
                {i + 1}
              </span>
              <span className="text-[13px] text-slate-300">{step}</span>
            </li>
          ))}
        </ol>
      </div>

      <div className="mt-6">
        <StackChips stack={project.stack} limit={4} />
      </div>

      <div className="mt-auto pt-6">
        <ProjectLinks project={project} onOpen={onOpen} />
      </div>
    </motion.article>
  );
}

function CaseStudyModal({ project, onClose }: { project: ProjectRecord; onClose: () => void }) {
  const images = project.images && project.images.length > 0 
    ? project.images 
    : [project.thumbnail || 'careerpath_ai_thumbnail'];

  return (
    <OverlayShell onClose={onClose} title={project.title} eyebrow="System Deep Dive">
      <div className="space-y-12">
        <ProjectCarousel 
          images={images} 
          title={project.title} 
          className="aspect-video rounded-2xl border border-white/10 shadow-2xl" 
        />

        <div className="grid md:grid-cols-3 gap-12">
          <div className="md:col-span-2 space-y-8">
            <div className="space-y-4">
              <h4 className="text-[10px] uppercase tracking-[0.3em] text-amber-500 font-bold">Problem & Solution</h4>
              <p className="text-lg text-white leading-relaxed font-light">{project.description}</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="p-6 rounded-xl bg-white/[0.02] border border-white/5">
                <h5 className="text-[9px] uppercase tracking-widest text-slate-500 mb-4 font-mono">Key Features</h5>
                <ul className="space-y-3">
                  {project.features.map(f => (
                    <li key={f} className="text-xs text-slate-300 flex items-start gap-2">
                      <div className="h-1 w-1 rounded-full bg-amber-500 mt-1.5 shrink-0" />
                      {f}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="p-6 rounded-xl bg-white/[0.02] border border-white/5">
                <h5 className="text-[9px] uppercase tracking-widest text-slate-500 mb-4 font-mono">Outcomes</h5>
                <ul className="space-y-3">
                  {project.highlights.map(h => (
                    <li key={h} className="text-xs text-slate-300 flex items-start gap-2">
                      <div className="h-1 w-1 rounded-full bg-emerald-500 mt-1.5 shrink-0" />
                      {h}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {project.deep_specs?.challenges_solved && (
              <div className="space-y-6">
                <h4 className="text-[10px] uppercase tracking-[0.3em] text-slate-500 font-bold">Engineering Challenges</h4>
                <div className="space-y-4">
                  {project.deep_specs.challenges_solved.map((c, i) => (
                    <div key={i} className="p-4 rounded-lg border border-amber-500/10 bg-amber-500/5 flex gap-4">
                      <span className="text-amber-500 font-mono text-xs">0{i+1}</span>
                      <p className="text-xs text-slate-400 italic leading-relaxed">{c}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="space-y-10">
            <div className="space-y-4">
              <h4 className="text-[10px] uppercase tracking-[0.3em] text-slate-500 font-bold">Tech Stack</h4>
              <div className="flex flex-wrap gap-2">
                {project.stack.map(s => (
                  <span key={s} className="px-3 py-1.5 bg-white/5 border border-white/10 rounded-lg text-[10px] text-white font-mono">{s}</span>
                ))}
              </div>
            </div>

            <div className="space-y-4">
              <h4 className="text-[10px] uppercase tracking-[0.3em] text-slate-500 font-bold">System Flow</h4>
              <div className="space-y-3">
                {project.flow.map((f, i) => (
                  <div key={f} className="flex items-center gap-3">
                    <span className="text-[9px] font-mono text-slate-600">{String(i+1).padStart(2, '0')}</span>
                    <span className="text-xs text-slate-400 uppercase tracking-widest">{f}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex flex-col gap-3 pt-6 border-t border-white/5">
              {project.links.live && (
                <a href={project.links.live} target="_blank" className="w-full py-4 bg-amber-500 text-black font-bold text-[10px] uppercase tracking-[0.3em] rounded-xl text-center hover:bg-amber-400 transition-all flex items-center justify-center gap-2">
                  <ExternalLink size={14} /> Live Demo
                </a>
              )}
              {project.links.github && (
                <a href={project.links.github} target="_blank" className="w-full py-4 border border-white/10 text-white font-bold text-[10px] uppercase tracking-[0.3em] rounded-xl text-center hover:bg-white hover:text-black transition-all flex items-center justify-center gap-2">
                  <Github size={14} /> Repository
                </a>
              )}
            </div>
          </div>
        </div>


      </div>
    </OverlayShell>
  );
}




function HeroPhotoSection({ profileImage, name }: { profileImage: string; name: string }) {
  return (
    <div className="group relative lg:max-w-[440px]">
      <div className="relative mx-auto flex items-center justify-center h-[380px] w-[250px] sm:h-[450px] sm:w-[300px] lg:h-[650px] lg:w-[420px]">
        
        {/* Engineering Grid Background - Very subtle */}
        <div className="absolute inset-0 opacity-[0.03] pointer-events-none transition-opacity duration-700 group-hover:opacity-[0.07]">
          <svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <pattern id="smallGrid" width="10" height="10" patternUnits="userSpaceOnUse">
                <path d="M 10 0 L 0 0 0 10" fill="none" stroke="rgba(245, 158, 11, 0.4)" strokeWidth="0.5"/>
              </pattern>
              <pattern id="grid" width="50" height="50" patternUnits="userSpaceOnUse">
                <rect width="50" height="50" fill="url(#smallGrid)"/>
                <path d="M 50 0 L 0 0 0 50" fill="none" stroke="rgba(245, 158, 11, 0.7)" strokeWidth="1"/>
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#grid)" />
          </svg>
        </div>

        {/* Photo Container - Clean Rectangle, Increased Height */}
        <div className="relative z-10 w-full h-full overflow-hidden bg-[#050505] transition-all duration-700 border border-white/5 group-hover:border-white/10">
          <img
            src={profileImage}
            alt={`${name} portrait`}
            className="h-full w-full object-cover grayscale brightness-[0.8] scale-[0.9] transition-all duration-1000 ease-out group-hover:grayscale-0 group-hover:brightness-100"
          />
          
          {/* Subtle Corner Accents - Minimal "Engineered" feel only on hover */}
          <div className="absolute top-0 left-0 w-6 h-6 border-t border-l border-white/20 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
          <div className="absolute top-0 right-0 w-6 h-6 border-t border-r border-white/20 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
          <div className="absolute bottom-0 left-0 w-6 h-6 border-b border-l border-white/20 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
          <div className="absolute bottom-0 right-0 w-6 h-6 border-b border-r border-white/20 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
        </div>
      </div>
    </div>
  );
}



function SkillCard({ band, index }: { band: any; index: number }) {
  const icons = [Code, Layout, BrainCircuit, Layers];
  const Icon = icons[index % icons.length];
  
  // Specific layouts for bento effect
  const cardClasses = [
    'lg:col-span-2 lg:row-span-1', // Programming
    'lg:col-span-2 lg:row-span-1', // Web
    'lg:col-span-2 lg:row-span-1', // AI
    'lg:col-span-2 lg:row-span-1', // Tools
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay: index * 0.1 }}
      className={`relative p-8 rounded-2xl border border-white/5 bg-white/[0.01] hover:bg-white/[0.03] transition-all duration-500 group ${cardClasses[index]}`}
    >
      <div className="flex flex-col h-full relative z-10">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.03] text-amber-500 group-hover:bg-amber-500 group-hover:text-black transition-all duration-500 shadow-xl">
              <Icon size={22} />
            </div>
            <div>
              <h3 className="font-heading text-lg font-bold text-white tracking-tight">{band.title}</h3>
              <p className="text-[9px] uppercase tracking-[0.3em] text-slate-600 font-mono italic">Specialization 0{index + 1}</p>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-wrap gap-2">
          {band.skills.map((skill: any) => (
            <span key={skill.id} className="px-3 py-1.5 rounded-full bg-white/5 border border-white/5 text-[10px] text-slate-400 hover:text-amber-200 hover:border-amber-500/30 transition-all cursor-default">
              {skill.name}
            </span>
          ))}
        </div>

        <div className="mt-auto pt-10 flex items-center justify-between">
          <div className="flex flex-col">
            <span className="text-[8px] uppercase tracking-widest text-slate-600 font-bold">Proficiency</span>
            <span className="text-[10px] text-emerald-500/80 font-mono">Expert Level</span>
          </div>
          <div className="h-10 w-px bg-white/5" />
          <div className="flex flex-col items-end">
            <span className="text-[8px] uppercase tracking-widest text-slate-600 font-bold">Total Skills</span>
            <span className="text-[10px] text-white font-mono">{band.skills.length} Applied</span>
          </div>
        </div>
      </div>
      
      {/* Subtle glow background */}
      <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/5 blur-[60px] opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
    </motion.div>
  );
}

function AchievementNode({ item, index }: { item: any; index: number }) {
  const isEven = index % 2 === 0;

  return (
    <div className={`relative flex flex-col items-start gap-6 sm:gap-8 md:gap-12 md:flex-row md:items-center ${isEven ? 'md:flex-row' : 'md:flex-row-reverse'}`}>
      {/* Node Dot */}
      <div className="absolute left-[8px] sm:left-[12px] md:left-1/2 md:-translate-x-1/2 flex h-7 w-7 sm:h-8 sm:w-8 md:h-10 md:w-10 items-center justify-center rounded-full bg-[#020408] border border-white/10 z-10">
        <motion.div 
          initial={{ scale: 0 }}
          whileInView={{ scale: 1 }}
          viewport={{ once: false, margin: "-100px" }}
          className="h-3 w-3 rounded-full bg-amber-500 shadow-[0_0_10px_rgba(245,158,11,0.8)]"
        />
      </div>

      {/* Content Card */}
      <motion.div 
        initial={{ opacity: 0, x: isEven ? -50 : 50 }}
        whileInView={{ opacity: 1, x: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8, ease: [0.23, 1, 0.32, 1] }}
        className={`w-full md:w-[45%] pl-12 sm:pl-16 md:pl-0 ${isEven ? 'md:text-right' : 'md:text-left'}`}
      >
        <div className="achievement-log-card group">
          <div className={`flex flex-wrap items-center gap-2 text-[9px] uppercase tracking-[0.2em] text-slate-500 mb-3 sm:gap-3 sm:text-[10px] sm:tracking-[0.3em] sm:mb-4 ${isEven ? 'md:justify-end' : 'md:justify-start'}`}>
            <span className="text-amber-500/60 font-mono">[ {item.type === 'award' ? 'RECOGNITION' : 'MILESTONE'} ]</span>
            <span>•</span>
            <span>{item.date}</span>
          </div>
          
          <h3 className="font-heading text-xl font-medium tracking-tight text-white group-hover:text-amber-200 transition-colors sm:text-2xl">
            {item.title}
          </h3>
          
          <p className="mt-2 text-sm font-medium uppercase tracking-[0.15em] text-slate-400">
            {item.organization}
          </p>
          
          <div className={`mt-4 p-3 rounded-md border border-white/5 bg-white/[0.02] text-xs leading-relaxed text-slate-400 group-hover:bg-white/[0.04] transition-all sm:mt-6 sm:p-4 sm:rounded-lg sm:text-sm ${isEven ? 'md:ml-auto' : 'md:mr-auto'}`}>
            {item.description}
            <div className="mt-3 pt-3 border-t border-white/5 flex items-center gap-2 text-[9px] uppercase tracking-widest text-slate-600 sm:mt-4 sm:pt-4 sm:gap-3 sm:text-[10px]">
              <span>Outcome: {item.outcome}</span>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Invisible spacer for the other side of the zig-zag */}
      <div className="hidden md:block md:w-[45%]" />
    </div>
  );
}

function InteractiveTerminal() {
  const [history, setHistory] = useState<Array<{ type: 'cmd' | 'out'; content: any }>>([
    { type: 'out', content: 'System v2.0 initialized. Type "help" to see available commands.' }
  ]);
  const [input, setInput] = useState('');
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const scrollToCommand = () => {
    if (scrollContainerRef.current) {
      const container = scrollContainerRef.current;
      // Scroll to the bottom to see the latest output
      container.scrollTo({
        top: container.scrollHeight,
        behavior: 'smooth'
      });
    }
  };

  const handleContainerClick = () => {
    inputRef.current?.focus();
  };

  useEffect(() => {
    // Small delay to ensure DOM is updated
    const timer = setTimeout(scrollToCommand, 100);
    return () => clearTimeout(timer);
  }, [history]);

  const commands: Record<string, () => void> = {
    help: () => {
      setHistory(prev => [...prev, { 
        type: 'out', 
        content: 'Available commands:\n- about: Display engineering bio\n- projects: List featured builds\n- skills: Show technical stack\n- contact: Connectivity channels\n- ls: List virtual files\n- cat [file]: Read virtual file\n- clear: Purge terminal history' 
      }]);
    },
    about: () => {
      setHistory(prev => [...prev, { type: 'out', content: portfolioData.careerKnowledge.bio }]);
    },
    projects: () => {
      const projects = portfolioData.projects.map(p => `${p.title} - ${p.strapline}`).join('\n');
      setHistory(prev => [...prev, { type: 'out', content: `Featured Projects:\n${projects}` }]);
    },
    skills: () => {
      const skills = portfolioData.skills.slice(0, 10).map(s => s.name).join(', ');
      setHistory(prev => [...prev, { type: 'out', content: `Core Tech Stack: ${skills}... and more.` }]);
    },
    expertise: () => {
      setHistory(prev => [...prev, { type: 'out', content: 'Navigating to Technical Proficiency benchmarks...' }]);
    },
    contact: () => {
      const contacts = portfolioData.contact.map(c => `${c.label}: ${c.value}`).join('\n');
      setHistory(prev => [...prev, { type: 'out', content: `Connection Endpoints:\n${contacts}` }]);
    },
    ls: () => {
      setHistory(prev => [...prev, { type: 'out', content: 'skills.json  projects.manifest  identity.env' }]);
    },
    cat: () => {
      setHistory(prev => [...prev, { type: 'out', content: 'Usage: cat [filename]. Try "cat skills.json"' }]);
    },
    'cat skills.json': () => {
      setHistory(prev => [...prev, { type: 'out', content: JSON.stringify({
        role: "Backend Engineer Intern",
        company: "TestDino",
        focus: "Microservices + Test Automation + Dev Tools",
        status: "shipping_to_production",
        location: "India"
      }, null, 2) }]);
    },
    'cat projects.manifest': () => {
      setHistory(prev => [...prev, { type: 'out', content: JSON.stringify(
        portfolioData.projects.map(p => ({
          id: p.id,
          name: p.title,
          stack: p.stack.slice(0, 3)
        })), null, 2) }]);
    },
    'cat identity.env': () => {
      setHistory(prev => [...prev, { type: 'out', content: `NODE_ENV=production\nUSER=ankit\nSTATUS=open_to_work\nREGION=IN_GUJ_SRT\nUPLOADING_LOGS=active` }]);
    },
    clear: () => {
      setHistory([{ type: 'out', content: 'Terminal cleared. System ready.' }]);
    }
  };

  const handleCommand = (e: React.FormEvent) => {
    e.preventDefault();
    const cmd = input.trim().toLowerCase();
    if (!cmd) return;

    setHistory(prev => [...prev, { type: 'cmd', content: input }]);
    
    if (commands[cmd]) {
      commands[cmd]();
    } else if (cmd.startsWith('cat ')) {
      const parts = input.trim().split(/\s+/);
      const file = parts[1]?.toLowerCase();
      if (file === 'skills.json') commands['cat skills.json']();
      else if (file === 'projects.manifest') commands['cat projects.manifest']();
      else if (file === 'identity.env') commands['cat identity.env']();
      else setHistory(prev => [...prev, { type: 'out', content: `Error: File "${file}" not found.` }]);
    } else {
      setHistory(prev => [...prev, { type: 'out', content: `Command not found: ${cmd}. Type "help" for options.` }]);
    }

    setInput('');
  };

  return (
    <div 
      onClick={handleContainerClick}
      className="relative rounded-2xl border border-white/10 bg-[#05070a] shadow-2xl overflow-hidden group min-h-[320px] flex flex-col cursor-text"
    >
      <div className="flex items-center justify-between px-4 py-3 bg-white/5 border-b border-white/5">
        <div className="flex gap-2">
          <div className="w-2.5 h-2.5 rounded-full bg-red-500/20 group-hover:bg-red-500/50 transition-colors" />
          <div className="w-2.5 h-2.5 rounded-full bg-amber-500/20 group-hover:bg-amber-500/50 transition-colors" />
          <div className="w-2.5 h-2.5 rounded-full bg-emerald-500/20 group-hover:bg-emerald-500/50 transition-colors" />
        </div>
        <div className="text-[9px] font-mono text-slate-500 tracking-widest uppercase">interactive-shell — 80x24</div>
        <div className="w-8" />
      </div>
      
      <div 
        ref={scrollContainerRef}
        className="p-6 font-mono text-xs sm:text-sm flex-1 overflow-y-auto scrollbar-hide max-h-[400px] scroll-smooth"
      >
        {history.map((entry, i) => (
          <div key={i} className="mb-3 animate-in fade-in slide-in-from-left-2 duration-300">
            {entry.type === 'cmd' ? (
              <div className="flex gap-3">
                <span className="text-emerald-500">➜</span>
                <span className="text-blue-400">~/ankit</span>
                <span className="text-white">{entry.content}</span>
              </div>
            ) : (
              <pre className="text-slate-400 whitespace-pre-wrap leading-relaxed">
                {entry.content}
              </pre>
            )}
          </div>
        ))}
        
        <form onSubmit={handleCommand} className="flex gap-3 mt-4">
          <span className="text-emerald-500">➜</span>
          <span className="text-blue-400">~/ankit</span>
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            className="flex-1 bg-transparent border-none outline-none text-white p-0 m-0"
            spellCheck={false}
          />
        </form>
      </div>

      <div className="absolute inset-0 pointer-events-none opacity-[0.03]">
        <div className="absolute top-1/4 left-0 w-full h-px bg-gradient-to-r from-transparent via-amber-500 to-transparent" />
        <div className="absolute bottom-1/3 left-0 w-full h-px bg-gradient-to-r from-transparent via-blue-500 to-transparent" />
      </div>
    </div>
  );
}

export default App;
