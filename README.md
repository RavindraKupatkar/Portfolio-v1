# Ravindra Kupatkar — Portfolio

Cinematic dark portfolio. React 19 + Vite 8 + TypeScript + Tailwind v4.
No animation library: every reveal is CSS.

## Run

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # typecheck -> client -> SSR -> prerender -> dist/
npm run preview  # serve dist/
```

`npm run build` runs five steps in order: `verify:hero`, `tsc -b`, the client
build, an SSR build, and `prerender`, which injects real HTML into
`dist/index.html`.

| Script | Does |
|---|---|
| `npm run og` | Regenerates `public/og.png` (run after changing name/role/metrics) |
| `npm run verify:hero` | Asserts the protected hero video block is unmodified |
| `npm test` | Runs `tests/*.test.mjs` |
| `npm run verify` | Browser checks against a running `npm run preview` |

## Where to edit things

| What | File |
|---|---|
| Name, role, links, hero video URL, portrait | `src/content/site.ts` |
| Projects (copy, metrics, repo/demo links) | `src/content/projects.ts` |
| Experience · Skills · Impact strip · Notes | `src/content/{experience,skills,metrics,notes}.ts` |
| Project schematics | `src/content/diagrams.ts` |
| **All colours, type sizes, spacing** | `src/styles/tokens.css` |
| Animation | `src/styles/motion.css` |
| Sections | `src/sections/` |

### The token rule

`src/styles/tokens.css` is the only file that may contain a raw colour or size.
Everything else references it. Three greps enforce that — keep them at zero:

```bash
grep -rnE "#[0-9A-Fa-f]{3,8}|rgba?\(" src --include=*.tsx   # 0
grep -rn  "style={{" src --include=*.tsx                     # only --i / --n
```

Text-colour alphas in that file are set by measured contrast ratio, not by eye.
All body text clears WCAG AA (4.5:1) against both `#000` and the `#212121` card
surface. Don't lower them without re-measuring.

## Adding a project

Append to `PROJECTS` in `src/content/projects.ts` and add a matching spec to
`DIAGRAMS` in `src/content/diagrams.ts`. No component changes are needed — that
is the design constraint the diagram rewrite was built to satisfy.

Client work carries `confidential: true`, which renders "Client engagement —
architecture shown, no public code". Independent work uses `links: { repo, demo,
writeup }`; absent keys simply don't render.

## Sections that hide themselves

`Notes` renders nothing while `NOTES` is empty, and the About portrait only
appears once `PORTRAIT` is set in `src/content/site.ts`. Both can ship empty
without looking unfinished.

## The hero video

`HERO_VIDEO` in `src/content/site.ts` points at a third-party CDN that isn't
yours, and the asset is **15.3 MB** — roughly five times a normal whole-page
budget. The page is built to route around it: it is never preloaded, and it
pauses off-screen, on a hidden tab, under `prefers-reduced-motion`, and under
`Save-Data`. A `.hero-fallback` gradient sits behind it so a dead URL degrades
to a warm dark wash rather than a black box.

The markup is **protected**: `src/sections/HeroMedia.tsx` holds it inside a
fenced block, and `npm run verify:hero` fails the build if a single character
changes. (Tailwind's own v4 codemod silently rewrote a class in there once;
this is why the check exists.)

If you ever re-encode it — 1080p AV1, audio stripped, trimmed to ~8s lands
around 1.5–2.5 MB — put it in `public/` and set `HERO_VIDEO = '/your-video.mp4'`.
That is the only line that changes.

## Deploy

Firebase Hosting, configured in `firebase.json` (asset caching, CSP allowing the
video CDN). `.github/workflows/site.yml` checks every push and pull request and
publishes pushes to `main` once the `FIREBASE_SERVICE_ACCOUNT` repository secret
is set. By hand:

```bash
npm run deploy:firebase
```

Update `SITE.url` in `src/content/site.ts` and the absolute URLs in
`index.html` / `public/sitemap.xml` / `public/robots.txt` to the real domain.
