# Digital School prototype

A clickable prototype of an online school platform for Classes 1 to 10 in Bangladesh. It shows the real user journeys with demo data. It is for presenting and collecting feedback, not for real use.

## Read before building

| File | Use it for |
|---|---|
| `docs/01-product-brief.md` | What we show, who uses it, what is out of scope |
| `docs/02-architecture.md` | Stack, folders, state and routes |
| `docs/03-design-system.md` | Look, components and wording |
| `docs/04-screens.md` | What is on every screen |
| `docs/05-user-journeys.md` | The eight scenes, click by click |
| `docs/06-demo-data.md` | What each file in `data/` holds |
| `docs/07-build-plan.md` | Build order and checks for each phase |
| `docs/reference/` | The real system, for background only |

If two files disagree, the lower number in `docs/` wins. `docs/reference/` never overrides `docs/01` to `docs/07`.

## Hard rules

1. **No backend.** No database, API routes, real login, real AI calls, real video or real SMS. Nothing is sent anywhere.
2. **No business logic.** Do not write a scheduler, solver or marking engine. Outcomes are already in `data/`. Actions only change flags in the story state. The one exception: compare a student's objective answers with the `answer` field to get a score.
3. **Every button works or is not there.** No dead links, no "coming soon", no lorem ipsum. If an action has no story, show a clear result in the interface, such as a changed row or a toast.
4. **All five people share one state.** When the coordinator approves a plan, the student, guardian and teacher see the change.
5. **Use the data files as they are.** Never invent another name, date or number on a screen when a data file has it. If you need something that is missing, add it to the right file in `data/` and say so.
6. **Fictional people only.** No photos of people, especially children. Use initials.
7. **Show "Demo data"** in the header of every screen.
8. **Use tokens.** Colours, fonts, sizes and radii come from `design/tokens.css`. No hex values in components.
9. **The demo clock is the only clock.** Never use the real date or time for school content.

## Stack

Next.js (App Router, static export), TypeScript in strict mode, Tailwind CSS using our tokens, Zustand for state, Radix primitives for dialogs and menus, Lucide icons, Playwright for the walkthrough tests. Use current stable versions. Ask before adding anything else.

## Commands to set up

`npm run dev`, `npm run build` (static files in `out/`), `npm run lint`, `npm run typecheck`, `npm run test:walk` (Playwright runs the eight scenes).

## How to work

- Build one phase from `docs/07-build-plan.md` at a time. Stop at the end of each phase and show what works.
- After each phase run lint, typecheck, build and the scenes that exist so far. Fix failures before you report.
- Look at screenshots at 390 px and 1280 px wide before you call a screen finished. Compare them with `docs/03-design-system.md`.
- Keep components small and in the folders listed in `docs/02-architecture.md`.
- If a requirement is unclear, choose the simplest option that keeps the journey working, and list the choice in your report.

## Definition of done

- All eight scenes run from start to finish without reloading the page.
- Each scene also works when opened directly from the start page.
- "Start again" in the demo panel returns everything to the beginning.
- No horizontal page scroll at 360 px. Keyboard focus is always visible.
- Student and guardian screens work in English and Bangla.
- No console errors, and no network requests except the app's own files.
