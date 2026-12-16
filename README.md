# Ankit Tiwari: portfolio

My portfolio as an engineering case-study page: a sticky identity rail on the left, numbered sections on the right.

**Live:** [ankitdev-portfolio.vercel.app](https://ankitdev-portfolio.vercel.app)

## What is on the page

1. **Identity rail.** Name, role, a one-line pitch, numbered section links that highlight the section you're reading, social links, résumé, and a light/dark theme toggle.
2. **01 About.** A short intro, what I work on, and three numbers: 80+ merged PRs, 8 production services, 135+ QA cases automated.
3. **02 Experience.** TestDino (Backend Engineer Intern, Aug 2026 to now), Proctord (creator, 2026), and my BCA (2023–2026), each with concrete points and the stack.
4. **03 Selected work.** Three full case studies:
   - **TestDino: Reports that arrive once.** What I built for Custom Reports v2, plus a labelled, representative architecture diagram. No product UI or customer data is shown.
   - **Proctord.** What it blocks and how it works, a flow diagram, a terminal demo and a real dashboard screenshot.
   - **Medicine Resale Platform.** Listing-to-payout steps and screenshots of checkout, wallet ledger, orders and the admin console.
   - Then **Earlier projects**: CareerPath AI and SafeSpend, each with a screenshot and links.
5. **04 Honours & certificates.** Competition wins, the Dean's List, and certificates with verify links.
6. **05 Contact.** Email, GitHub, LinkedIn and résumé.

The design follows patterns common to strong engineer portfolios (a sticky sidebar, numbered sections, text-first case studies with real screenshots and diagrams). Light and dark themes are switchable and the choice is remembered; the system preference is used on first visit. Visitors who turn on reduced motion get no transitions or smooth scrolling.

## Stack

React 19, TypeScript and Vite. Type is Inter and JetBrains Mono. No animation library. Deploys to Vercel.

## Where things live

| File | What it holds |
|---|---|
| `src/content.ts` | Every word on the page: profile, about, experience, case studies, projects, honours, certificates |
| `src/App.tsx` | Page markup, the two SVG diagrams, terminal demo, theme toggle and active-section tracking |
| `src/index.css` | Styles; light and dark tokens are at the top |

To change content, edit `src/content.ts` only.

## Run it

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # type-check and production build, the same check CI runs
```

## Contact

- LinkedIn: [linkedin.com/in/ankit-tiwari-at23](https://www.linkedin.com/in/ankit-tiwari-at23/)
- GitHub: [github.com/ankit-tiwari-dev](https://github.com/ankit-tiwari-dev)
