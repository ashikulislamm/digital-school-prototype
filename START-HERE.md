# Start here

This folder has everything Claude Code needs to build a clickable prototype of the Digital School platform.

## How to use it

1. Unzip the folder and open it in a terminal.
2. Start Claude Code in this folder. It reads `CLAUDE.md` by itself.
3. Paste the first prompt below. If work has already started, `memory.md` says where it stands.
4. Review the result of each phase, then paste the next prompt.

## First prompt

```
Read CLAUDE.md and every file in docs/ from 01 to 07. Look at the structure of each file in data/.

Then, before writing code, tell me:
1. in five lines, what you are going to build
2. anything in the documents or data that conflicts or is missing
3. the packages you will install

Wait for my reply. Then build Phase 0 only.
```

## Prompt for each next phase

```
Phase [number] is approved. Build Phase [next number] from docs/07-build-plan.md.
Follow docs/03-design-system.md and docs/04-screens.md closely.
Run every check for this phase, look at screenshots at 390, 820, 1280 and 1920 px, fix what is wrong, update memory.md, and then report.
Do not start the following phase.
```

## Prompt when something looks wrong

```
On [screen] as [person] in scene [number], I see [problem]. I expected [result].
Find the cause, fix it, and check that the other scenes still work.
```

## Prompt for the final check

```
Act as a reviewer who has not seen this project. Run all eight scenes from docs/05-user-journeys.md, step by step, in the browser.
List every step where the screen does not match the document, every button that does nothing, and every number that differs from docs/06-demo-data.md.
Then fix them.
```

## Review the look early

The best time to change colours, fonts or the general feel is after Phase 1, on the `/kit` page. After that, changes touch every screen.

To use JAAGO's official brand colours, change only `design/tokens.css` before Phase 0.

## What is in the folder

| Item | Purpose |
|---|---|
| `README.md` | How to run, use, present and reset the prototype |
| `CLAUDE.md` | Rules for Claude Code |
| `memory.md` | Where the project stands: status, decisions, known issues and a log of changes |
| `docs/` | Brief, architecture, design system, screens, journeys, data guide and build plan |
| `docs/reference/` | The system document and workflow of the real product |
| `design/tokens.css` | Colours, fonts and sizes |
| `data/` | 30 files of matching demo data |

## Not included on purpose

Real accounts and passwords, a database, real AI, video, SMS and school logic. They belong to the real system, after the prototype is approved.
