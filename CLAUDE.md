# Digital School prototype

A clickable prototype of an online school platform for Classes 1 to 10 in Bangladesh. It must look and work like the real product. Only the data and the server are missing: all data is fictional, and nothing leaves the browser. It is for presenting and collecting feedback, not for real use.

## Read before building

Read `memory.md` first. It says where the project stands and what has been decided.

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

1. **No backend.** No database, API routes, real login, real AI calls, real video or real SMS. Nothing is sent anywhere. The sign-in page only looks real: its accounts are filled in, and it never accepts a typed password.
2. **Only simple rules, in the browser.** An action may follow a short, clear rule so that it works on any day, such as "missed lessons take the next periods of their subject". The rules are in `lib/story/` and have unit tests. They must give the same outcome as `data/` for the eight prepared days. Do not write a general scheduler, a solver or a marking engine for written answers.
3. **Every button works or is not there.** No dead links, no "coming soon", no lorem ipsum. If an action has no story, show a clear result in the interface, such as a changed row or a toast.
4. **All seven people share one state.** When the coordinator approves a plan, the student, guardian and teacher see the change.
5. **Use the data files as they are.** Never invent another name, date or number on a screen when a data file has it. If you need something that is missing, add it to the right file in `data/` and say so.
6. **Fictional people only.** No photos of people, especially children. Use initials.
7. **Show "Prototype"** in the header of every screen, on the sign-in page and on printed pages. Nothing else in the app may look like a demo: no scene buttons, no "story" or "demo" wording. The presenter's panel opens only with the H key.
8. **Use tokens.** Colours, fonts, sizes and radii come from `design/tokens.css`. No hex values in components.
9. **The demo clock is the only clock.** Never use the real date or time for school content.

## Stack

Next.js (App Router, static export), TypeScript in strict mode, Tailwind CSS using our tokens, Zustand for state, Radix primitives for dialogs and menus, Lucide icons, Playwright for the walkthrough tests. Use current stable versions. Ask before adding anything else.

## Commands to set up

`npm run dev`, `npm run build` (static files in `out/`), `npm run lint`, `npm run typecheck`, `npm run test:walk` (Playwright runs the eight scenes).

## How to work

- Build one phase from `docs/07-build-plan.md` at a time. Stop at the end of each phase and show what works.
- After each phase run lint, typecheck, build and the scenes that exist so far. Fix failures before you report.
- Every screen must be fully responsive: phone, tablet, laptop and large desktop. Never show a narrow phone column on a wide display.
- Look at screenshots at 390, 820, 1280 and 1920 px wide before you call a screen finished. Compare them with `docs/03-design-system.md`.
- **Updating `memory.md` is mandatory.** Update it in the same piece of work as every change to code, data or documents, and after every decision or approval. Work is not finished, and must not be reported, until it is up to date. Keep names of real people, credentials and other private details out of it.
- Keep components small and in the folders listed in `docs/02-architecture.md`.
- If a requirement is unclear, choose the simplest option that keeps the journey working, and list the choice in your report.

## Definition of done

- All eight scenes run from start to finish without reloading the page.
- Each scene also works when opened directly from the presenter's panel.
- On every other day of the eight, every screen has content or says what comes next.
- "Start again" in the presenter's panel returns everything to the beginning.
- No horizontal page scroll from 320 to 2560 px, and the content uses the width it has. Keyboard focus is always visible.
- Student and guardian screens work in English and Bangla.
- `memory.md` matches the current state of the project.
- No console errors, and no network requests except the app's own files.
