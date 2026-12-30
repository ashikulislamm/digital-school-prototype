# 02. Prototype architecture

## The idea

One static web app. It reads demo data from JSON files and keeps the story in one shared state object. There is no server.

```mermaid
flowchart LR
  D[data/*.json] --> L[lib/data: typed loaders]
  S[data/story.json] --> Z[Story state]
  L --> V[Screens for five people]
  Z --> V
  V -- action changes a flag --> Z
  P[Demo panel: scene, person, clock, reset] --> Z
  Z <--> B[Browser storage, safe if missing]
```

## Folders

```
app/
  page.tsx                 start page
  student/  guardian/  teacher/  office/  exams/     one folder per person
components/
  ui/                      button, dialog, toast, tabs, field, table
  school/                  year-ribbon, day-list, routine-grid, subject-mark,
                           status-label, plan-option, change-list, ai-note
  shell/                   phone-shell, desk-shell, demo-panel, demo-label
lib/
  data/                    typed loaders, one per JSON file
  story/                   store.ts, actions.ts, selectors.ts, clock.ts
  text/                    strings and language switch
  types.ts
data/                      the JSON files from this pack, unchanged
design/tokens.css          imported once in app/layout.tsx
tests/walkthrough/         one Playwright file per scene
```

## Rules for the code

- Screens never import JSON directly. They use `lib/data` and `lib/story/selectors`.
- All changes go through a named function in `lib/story/actions.ts`. A screen never sets a flag itself.
- Selectors answer questions such as "what does Tuli see today?". They read the plan version and flags, then return ready-to-show rows.
- Use fixed routes only, with no dynamic segments, so the static export works. To choose one lesson or class, use a query value such as `/student/lesson?id=L0350`. Wrap components that read the query in `Suspense`.
- Bundle the fonts with `next/font` so the demo works offline after loading.

## Story state

The starting values and allowed values are in `data/story.json`. Opening a scene copies its `preset` into the state and sets the clock to `now`.

| Flag | Meaning |
|---|---|
| `extractionApproved`, `calendarApproved` | The coordinator approved the lessons and the calendar |
| `planStatus` | `none`, `draft`, `published` |
| `planVersion` | Which Class 5 plan is live: `v1`, `v2` after catch-up plan A, `v3` after the closure |
| `mathsClass` | The 12 April Mathematics class: `planned`, `live`, `done` |
| `homeworkDone` | Tuli finished the homework |
| `absenceReported` | Farhana reported 15 and 18 April |
| `catchupStatus`, `catchupChoice` | Progress of the catch-up plan, and option `A`, `B` or `C` |
| `questionsApproved`, `paperStatus` | The test is being prepared |
| `examStatus` | Tuli's test: `notStarted`, `inProgress`, `submitted` |
| `marksStatus` | `none`, `waiting`, `waitingApproval`, `published` |
| `closureStatus` | `none`, `found`, `draft`, `published` |

Also keep these in the state: current person, current scene, clock, language, Tuli's answers, marks the teacher changed, approved queue items, and which notifications are read.

## Actions

| Action | Changes | Clock moves to |
|---|---|---|
| `openScene(id)` | Loads the preset, person and start route | Scene start |
| `approveExtraction()` | `extractionApproved` | |
| `approveCalendar()` | `calendarApproved` | |
| `buildPlan()` | Plays the building steps, then `planStatus: draft` | |
| `sendPlanBack(comment)` | `planStatus: none`, shows the comment above the build button | |
| `publishPlan()` | `planStatus: published` | |
| `joinClass()` | `mathsClass: live` | 09:45 |
| `finishLesson(status)` | `mathsClass: done` | 10:25 |
| `finishHomework()` | `homeworkDone` | |
| `reportAbsence()` | `absenceReported`, `catchupStatus: needsChoice` | |
| `chooseCatchup(option)` | `catchupChoice`, `catchupStatus: waitingApproval` | |
| `approveCatchup()` | `catchupStatus: approved`; option A also sets `planVersion: v2` | |
| `sendCatchupBack(comment)` | `catchupStatus: needsChoice` | |
| `approveQuestions()` | `questionsApproved`, `paperStatus: waitingApproval` | |
| `approvePaper()` | `paperStatus: approved` | |
| `startExam()`, `submitExam()` | `examStatus` | 10:30, then 10:52 |
| `sendMarks()` | `marksStatus: waitingApproval` | |
| `publishResults()` | `marksStatus: published` | |
| `draftClosurePlan()` | `closureStatus: draft` | |
| `publishClosure()` | `closureStatus: published`, `planVersion: v3` | |
| `resetDemo()` | Clears everything and returns to the start page | |

### If the presenter picks option B or C

Show that option's `timeline` from `data/catch-up.json` on the calendars and routines for 19 and 20 April. Keep `planVersion: v1`. Scenes 5 to 8 always open with option A. When the presenter moves on from B or C, show one line in the demo panel: "The next scenes continue with the plan that moves the test."

## Plan versions

`data/class5-lessons.json` holds version v1 with a date for every lesson. `planVersions` lists only what moves.

- **v2:** apply the v2 changes. Hide its `reservePeriodsUsed`. The two missed periods stay visible on 15 and 18 April as "Not held".
- **v3:** apply v2 first, then v3. Hide its used and lost reserve periods. Show 28 and 29 April as "School closed".

This is a lookup, not a calculation.

## Routes

| Person | Routes |
|---|---|
| Everyone | `/` |
| Student | `/student`, `/student/class`, `/student/calendar`, `/student/lessons`, `/student/lesson`, `/student/exam`, `/student/results` |
| Guardian | `/guardian`, `/guardian/calendar`, `/guardian/results`, `/guardian/messages`, `/guardian/consent` |
| Teacher | `/teacher`, `/teacher/class`, `/teacher/absence`, `/teacher/catch-up`, `/teacher/questions`, `/teacher/marking`, `/teacher/calendar` |
| Coordinator | `/office`, `/office/sources`, `/office/extraction`, `/office/calendar`, `/office/plan`, `/office/routine`, `/office/progress`, `/office/closure` |
| Exam controller | `/exams`, `/exams/paper`, `/exams/results` |

If someone opens a route that the current state does not support, show what is missing and a button to the scene that contains it. Example: `/student/results` before publishing says "Results are not published yet" with a button to scene 7.

## Pretend behaviour

| Real feature | In the prototype |
|---|---|
| Login | Choose a person on the start page or in the demo panel |
| Live video | A lesson slide drawn in HTML, the teacher's initials tile, a running class timer. No student cameras. |
| Recording | The same slide with a play bar that moves. No sound. |
| AI work | A short progress list with real step names, 3 to 5 seconds in total, with a "Skip" button |
| Lost internet | A switch in the demo panel during the test. It also turns itself off after 6 seconds. |
| SMS | A message bubble in the guardian's messages |
| File download or export | Leave the button out |

## How this helps the real product

Keep `components/ui`, `components/school` and `design/tokens.css` free of story code, so they can move to the real Next.js app. `lib/data` marks the places where real API calls would go. Everything in `lib/story` and `data/` is thrown away.
