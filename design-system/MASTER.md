# Design notes

The page as built. The main colours and the font are in `src/styles/tokens.css`, sizes and spacing in the CSS files, team colours in `src/crew/figure.ts`. If this file and the code disagree, the code is right.

## Idea

An engineer who turns vague requirements into agentic systems that run in production. Each idea is shown as a drawing, a character or something to try, and text supports the picture.

## Colour

Light pages between a gold opening and a night ending. No dark mode switch.

- `paper`, `grey`: alternating section grounds. `ink`, `soft`: text on them.
- `dusk`, `night`: the opening and the ending, with `cream` text.
- `gold`: the main button.
- `no` (red): something is wrong. `ok` (green): passed. `check` (teal): a check, the colour the testers wear.

The last three mean only that, and always come with an icon or a word.

## Type

Almarai only, self-hosted, in 400, 700 and 800. Headings are 800. Body is 17px. `404.html` uses the system font, because it cannot know the built font file names.

## Space

Content sits in `.wrap` (up to 1180px, 20px sides). Sections are `.band`, with fluid padding from 48px to 96px. Layouts work from 320px to 1920px with no sideways scroll.

## Crew

- 25 characters, all drawn by `src/crew/figure.ts`; names and jobs in `src/content/crew.ts`.
- A character stands for a real part of the work. Reuse the same one for the same job.
- Team colours: builders orange, testers teal, troublemakers purple, watchers blue, Ravindra coral.
- Skin tones are mixed inside every team.
- Drawings are decoration for screen readers; the name or job is given in text.

## Motion

- Only these move: the opening (with the small gestures of the crew who stay), the film, the RHB demo and the two CortexIQ waits.
- All of it stops under reduced motion. The opening and film can be paused.
- Nothing fades in on scroll and nothing starts hidden: without JavaScript every section shows its finished state.

## Never

- A claim, number or date that is not in the CV or confirmed by the owner.
- A phone number, a client product name or anything that looks like client data. Invented examples are labelled.
- Red, green or teal as decoration, or colour as the only signal.
- Text under 4.5:1 contrast, a control under 24x24px, or a hidden focus outline.
- Another font, an animation library or a third-party request.
- An em dash in page text.
