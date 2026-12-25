# Ravindra Kupatkar, portfolio

One page about an AI engineer's work: an opening in which a cartoon crew builds the page, how he evaluates agentic systems, two work samples, an agent taken apart, two large and six small project cards, experience, skills and contact. React, Vite, TypeScript and Tailwind, prerendered to static HTML and served by Firebase Hosting.

## Run

Node 22.18 or newer.

```bash
npm install
npm run dev       # http://localhost:5173
npm run build     # typecheck, client build, server build, prerender into dist/
npm run preview   # serve dist/
```

The `verify`, `og` and `icons` scripts need the Playwright browsers: run `npx playwright install` once.

| Script | Does |
|---|---|
| `npm test` | Tests for the content, the crew drawings and the RHB demo |
| `npm run verify` | Browser checks against a running preview |
| `npm run og` | Redraws `public/og.png`, the share card |
| `npm run icons` | Redraws the PNG app icons |
| `npm run portrait` | Recrops the portrait from `scripts/portrait-source.jpeg` |
| `npm run deploy:firebase` | Builds and publishes |

## Where to edit

| What | Where |
|---|---|
| Name, role, first-screen lines, links, navigation | `src/content/site.ts` |
| Projects, experience, skills, crew, demo customers | `src/content/` |
| Headings, captions, evaluation figures, CortexIQ waits, drawings, timeline bars | `src/sections/` |
| Colours and font | `src/styles/tokens.css` (design notes in `design-system/MASTER.md`) |
| Character drawings | `src/crew/figure.ts` |

Some things are copies and do not follow by themselves:

- The name, role and description line are also in `index.html` and `public/site.webmanifest`, and the name in `public/404.html`. The structured data has its own description in `src/entry-server.tsx`.
- `public/og.png` is a picture: run `npm run og` after changing the name, role, description line, the crew drawings or `public/media/still.jpg`. Whenever the picture changes, raise the number in both `og.png?v=` addresses in `index.html`: LinkedIn keeps one copy per address.
- The timeline bars in `src/sections/Where.tsx` repeat the dates in `projects.ts`.
- `public/404.html` stands alone, with its own colours and a pasted crew drawing.
- The icons and `favicon.svg` carry their own two colours.

## Adding a claim

A fact, number or date goes on the page only if it is in the CV (`public/`) or the owner has confirmed it. No phone number, no client product names, no private details. The demo chats are made up and must stay labelled as such.

## How the opening works

- `public/boot.js` runs in the head and marks the page for the opening before the first paint. It does not on a repeat visit in the same session, on a link to a section, in a hidden tab or with reduced motion.
- `src/opening/opening.ts`, started by `src/sections/Opening.tsx`, plays the timeline over the prerendered page and then the cloud film.
- Without JavaScript, or if the main script is late, the visitor sees the finished page.

## Deploy

`firebase.json` holds caching and the security headers. `.github/workflows/site.yml` checks every push and pull request, and publishes pushes to `main` when the `FIREBASE_SERVICE_ACCOUNT` repository secret is set. By hand: `npm run deploy:firebase`.

For another domain, change the address in `src/content/site.ts`, `index.html`, `public/sitemap.xml` and `public/robots.txt`.
