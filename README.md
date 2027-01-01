# Ankit Tiwari: portfolio

My portfolio, built as one 3D journey you move through by scrolling. A request leaves my desk on a rainy night, travels down a network cable and through a server room, and arrives back at the same desk at sunrise. Each stop shows something I've studied, built or worked on.

**Live:** [ankitdev-portfolio.vercel.app](https://ankitdev-portfolio.vercel.app)

## The thirteen stops

1. **The desk at night.** My name and what I do.
2. **My websites.** Three live sites I built, shown on the desk monitor.
3. **The notebook.** Pages turn from 2023 to December 2026.
4. **The shelf.** Competition places, the Dean's List and certificates.
5. **The Enter key.** The request sets off.
6. **Inside the cable.** Six rings, one for each idea I use to keep a request safe.
7. **TestDino.** A rack of eight servers, one for each part of my internship.
8. **Proctord.** A checkpoint lets `git status` through and blocks `rm -rf`.
9. **MedAImart.** A medicine pack passes each check between seller and buyer.
10. **Stridewell.** A climber on a mountain trail.
11. **Incident Triage.** An alarm panel goes from red to yellow to green.
12. **The tool wall.** My skills, in eight groups.
13. **Sunrise.** My resume and how to reach me.

Every stop has a button that opens the full details, and the chapter menu jumps to any of them. Visitors who prefer reduced motion, or whose browser has no WebGL, get still pictures with the same content.

## Stack

JavaScript, [three.js](https://threejs.org) and [Vite](https://vite.dev), with no UI framework. The rooms were modelled and lit in Blender, and the light is baked into textures. Type is Mona Sans. It deploys to Vercel.

## Where things live

| File | What it holds |
|---|---|
| `index.html` | Every word on the page: the short lines at each stop and the full details |
| `src/main.js` | Scrolling, the menu, the detail panels and loading |
| `src/path.js` | The camera path, one for wide screens and one for phones |
| `src/desk.js`, `src/notebook.js` | The desk, at night and in daylight |
| `src/wire.js`, `src/rings.js` | The cable and its six ideas |
| `src/room.js`, `src/props.js` | The server room and everything in it that moves |
| `src/post.js` | Lens blur, glow and colour |
| `public/a`, `public/stills` | Models, baked light and the still pictures |
| `blender/` | The scripts that built and lit the models |
| `ASSETS.md` | Where each outside asset came from, and its licence |

## Run it

```bash
npm install
npm run dev      # http://localhost:5173
npm run lint
npm run build    # production build, the same one Vercel runs
```

## Contact

- LinkedIn: [linkedin.com/in/ankit-tiwari-at23](https://www.linkedin.com/in/ankit-tiwari-at23/)
- GitHub: [github.com/ankit-tiwari-dev](https://github.com/ankit-tiwari-dev)
