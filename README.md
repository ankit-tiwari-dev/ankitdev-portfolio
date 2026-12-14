# Ankit Tiwari: portfolio

My portfolio, built as a short film you play by scrolling.

**Live:** [ankitdev-portfolio.vercel.app](https://ankitdev-portfolio.vercel.app)

## What happens on the page

1. **Countdown.** A 3-2-1 film leader, then the title. Click, scroll or press a key to skip it.
2. **Title.** My name, a one-line pitch, and a "now showing" screen that loops a preview of each project. Scrolling pushes the camera into that screen.
3. **TestDino.** A report travels Schedule → Kafka → Report worker → Email and Slack; a retried duplicate is skipped.
4. **Proctord.** Commands type out in a terminal; each blocked one flashes red.
5. **Medicine Resale Platform.** Screenshots fan out in 3D.
6. **Double feature.** CareerPath AI and SafeSpend slide past sideways, each with screenshots, what I built, its stack and links.
7. **The story so far.** A timeline from starting my BCA to Proctord 0.4; the line draws as you scroll.
8. **Honours.** Gold laurel wreaths draw themselves for each competition win and the Dean's List, followed by three featured certificates; the other 7 open under "and 7 more".
9. **Credits.** Skills, education and awards roll as end credits, then contact links.

Each scene holds in place while you scroll, with subtitles that tell the story. After each of the three main scenes come its full notes: key numbers, what I built, how it works step by step, the stack, links and screenshots. The top bar links to Work, Double feature, Story and Contact. Visitors who turn on reduced motion get a static page with the same content.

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
