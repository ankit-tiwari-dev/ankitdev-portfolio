# Ankit Tiwari: portfolio

My portfolio, built as a short film you play by scrolling.

**Live:** [ankitdev-portfolio.vercel.app](https://ankitdev-portfolio.vercel.app)

## What happens on the page

1. **Title.** The page opens straight on my name, a one-line pitch, and a "now showing" screen that loops a preview of each project. Scrolling pushes the camera into that screen. There is no countdown or welcome screen.
2. **TestDino.** A representative architecture diagram: a report travels Schedule → Kafka → Report worker → Email and Slack; a retried duplicate is skipped. No product UI or customer data is shown.
3. **Proctord.** An architecture diagram (agent → hook → policy engine → allow/deny → audit log) beside a terminal where commands type out and each blocked one flashes red.
4. **Medicine Resale Platform.** The listing-to-payout steps as a strip, then screenshots fan out in 3D.
5. **Double feature.** CareerPath AI and SafeSpend slide past sideways, each with screenshots, what I built, its stack and links.
6. **The story so far.** A timeline from starting my BCA to Proctord 0.4; the line draws as you scroll.
7. **Honours.** Gold laurel wreaths draw themselves for each competition win and the Dean's List, followed by three featured certificates; the other 7 open under "and 7 more".
8. **Credits.** Skills, education and awards roll as end credits, then contact links.

Every project scene shows its own text up front: a summary, the key numbers and a list of highlights. The diagrams and terminal animations play as you scroll past, but nothing is hidden behind the animation. After each of the three main scenes come its full notes: key numbers, what I built, how it works step by step, the stack, links and screenshots. The top bar links to Work, Double feature, Story and Contact. Visitors who turn on reduced motion get a static page with the same content.

## Stack

React 19, TypeScript and Vite. The animation is [GSAP](https://gsap.com) with ScrollTrigger, and smooth scrolling is [Lenis](https://lenis.darkroom.engineering). Type is Cormorant Garamond and DM Sans. It deploys to Vercel.

## Where things live

| File | What it holds |
|---|---|
| `src/content.ts` | Every word on the page: roles, subtitles, project notes, double feature, timeline, links, credits |
| `src/App.tsx` | The markup for each scene |
| `src/film.ts` | The animation: countdown, trailer, scroll scenes. Returns a cleanup that undoes it all |
| `src/index.css` | Styles; palette and type are tokens at the top |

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
