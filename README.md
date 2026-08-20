# Ravindra Kupatkar — Portfolio

Cinematic dark portfolio. React + Vite + TypeScript + Tailwind + framer-motion.

## Run

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # -> dist/
```

## Deploy to Vercel (replaces your existing site)

```bash
npm i -g vercel
vercel --prod
```
Or push to GitHub and import the repo in Vercel. Framework preset: **Vite**. Build: `npm run build`. Output: `dist`.

## Where to edit things

| What | File |
|---|---|
| All copy, projects, experience, skills, links | `src/data.ts` |
| Hero video URL | `HERO_VIDEO` in `src/data.ts` |
| Colors, fonts | `tailwind.config.js`, `src/index.css` |
| Architecture diagrams | `src/components/Diagram.tsx` |
| Animation primitives | `src/components/Motion.tsx` |
| Sections/layout | `src/App.tsx` |

## Resume download

Put your PDF at `public/Ravindra_Kupatkar_Agentic_AI_Engineer.pdf`.
The Hero and Contact buttons both link to it via `LINKS.resume` in `src/data.ts`.

## Note on the hero video

`HERO_VIDEO` points at a third-party CDN that isn't yours. A `.hero-fallback`
gradient sits behind it, so if that URL ever dies the hero degrades to a warm
dark gradient instead of a black box. Swap in your own hosted MP4 when you can —
put it in `public/` and set `HERO_VIDEO = '/your-video.mp4'`.
