# 02. Prototype architecture

## The idea

One static web app. It reads demo data from JSON files and keeps the story in one shared state object. There is no server.

```mermaid
flowchart LR
  D[data/*.json] --> L[lib/data: typed loaders]
  S[data/story.json] --> Z[Story state]
  L --> V[Screens for seven people]
  Z --> V
  V -- action changes a flag --> Z
  P[Presenter's panel: day, person, reset] --> Z
  Z <--> B[Browser storage, safe if missing]
```

## Folders

```
app/
  page.tsx                 sign-in page
  student/  guardian/  teacher/  office/  exams/  admin/  safety/
                           one folder per person
components/
  ui/                      button, dialog, toast, text-box, text-field, step-list and
                           other small controls
  school/                  year-ribbon, day-list, routine-grid, subject-mark,
                           status-label, plan-option, change-list, ai-note,
                           month-grid, notice, lesson-slide, slide-viewer, recording,
                           math-text, scan-page, class-picker, plan-chart,
                           answer-input, skill-bars, bubble
  shell/                   family-shell (student, guardian), desk-shell (the others),
                           side-bar (used by both), sign-in, prototype-badge, bell and
                           profile-menu (header), presenter-panel, and the
                           parts that the student and guardian share, such as
                           today-layout, year-at-a-glance and year-calendar;
                           class-time, send-back and empty-state for all screens;
                           concern-dialog, lesson-slides and homework (classes);
                           test-lists and marked-tests (earlier and coming tests);
                           request-plan (new dates) and print-year (calendar PDF);
                           view-picker (a class, and a group of Classes 9 and 10);
                           approval-queue and queue-frame (office and exams),
                           time-left (test) and result-parts (results);
                           updated (what changed since the last visit) and
                           story-ready (waits for the saved story)
lib/
  data/                    typed loaders, one per JSON file
  story/                   store.ts, actions.ts, selectors.ts, clock.ts, rows.ts;
                           teacher.ts, office.ts, plan.ts, exam.ts, tests.ts and
                           people.ts prepare rows for those screens;
                           lessons.ts (the year of every class),
                           replan.ts (rules for new dates), backlog.ts (missed
                           lessons and requests), plan-changes.ts (move, lock),
                           classes.ts, away.ts, messages.ts, approvals.ts
  text/                    strings and language switch, dates, numbers in words
  types.ts
data/                      the JSON files, see docs/06
design/tokens.css          imported once in app/layout.tsx
tests/unit/                checks of the data and the story, without a browser
tests/walkthrough/         one Playwright file per scene; whole-story.spec.ts runs all
                           eight in one go; real-school.spec.ts covers what works on
                           any day; responsive.spec.ts checks the screens at
                           twelve widths; accessibility.spec.ts checks keyboard,
                           names, headings, contrast and touch sizes
README.md                  how to run, present and reset the demo
memory.md                  the project's running record, updated with every change
```

## Rules for the code

- Screens never import JSON directly. They use `lib/data` and `lib/story/selectors`.
- All changes go through a named function in `lib/story/actions.ts`. A screen never sets a flag itself.
- Selectors answer questions such as "what does Tuli see today?". They read the plan version and flags, then return ready-to-show rows.
- Use fixed routes only, with no dynamic segments, so the static export works. To choose one lesson or class, use a query value such as `/student/lesson?id=L0350`. Wrap components that read the query in `Suspense`.
- Layouts change with CSS at the breakpoints in `app/globals.css` (`tablet:`, `desk:`, `laptop:`), not by checking the device in code. The limits are in `docs/03-design-system.md`.
- Bundle the fonts with `next/font` so the demo works offline after loading.

## Story state

The starting values and allowed values are in `data/story.json`. Opening a scene copies its `preset` into the state and sets the clock to `now`.

| Flag | Meaning |
|---|---|
| `extractionApproved`, `calendarApproved` | The coordinator approved the lessons and the calendar |
| `planStatus` | `none`, `draft`, `published` |
| `planVersion` | Which Class 5 plan is live: `v1`, `v2` after catch-up plan A, `v3` after the closure |
| `mathsClass` | The 12 April Mathematics class. Other classes are in `classLog`: `planned`, `live`, `done` |
| `homeworkDone` | Tuli finished the homework |
| `absenceReported` | Farhana reported 15 and 18 April. Other days are in `cover` |
| `catchupStatus`, `catchupChoice` | Progress of the catch-up plan, and option `A`, `B` or `C` |
| `questionsApproved`, `paperStatus` | The test is being prepared |
| `examStatus` | Tuli's test: `notStarted`, `inProgress`, `submitted` |
| `marksStatus` | `none`, `waiting`, `waitingApproval`, `published` |
| `closureStatus` | `none`, `found`, `draft`, `published` |

Also keep these in the state: current person, current scene, clock, language, Tuli's answers, the seconds used in the test, the reason for an absence, the decision on each drafted question, marks the teacher gave with a reason for a changed one, the guardian's re-marking request, checked lesson lines, whether the sources were checked, names of added files, approved queue items, which notifications are read, and `seenChanges`: the screens that have already shown a change (see "Updated" below).

Things that people do outside the eight scenes are kept beside the flags:

| Part of the state | Holds |
|---|---|
| `classLog`, `attendance`, `selfChecks`, `homeworkIds` | Classes that were started or finished, corrected attendance, "Did you understand?", homework done |
| `cover` | Periods without the teacher, and who takes them |
| `planEvents` | Changes to the plan of any class, in order: a lesson not held or not finished, new dates, a recording, a move, a lock |
| `requests`, `ownCatchupPlan`, `reminders` | Catch-up plans the teacher wrote, and reminders from the coordinator |
| `makeUps` | Dates of make-up tests |
| `news`, `decisions` | Messages for the bell, and the history of approvals |
| `applicationDecisions`, `blockedAccounts` | Admission and accounts |
| `concerns` | Reports that only the safeguarding focal person reads |

Opening a scene empties all of them.

## Actions

| Action | Changes | Clock moves to |
|---|---|---|
| `switchPerson(id)` | Signs a person in | |
| `openScene(id)` | Loads the preset, person and start route | Scene start |
| `approveExtraction()` | `extractionApproved` | |
| `approveCalendar()` | `calendarApproved` | |
| `buildPlan()` | `planStatus: draft`. The screen plays the building steps first. It needs approved lessons and an approved calendar. | |
| `sendPlanBack(comment)` | `planStatus: none`, shows the comment above the build button | |
| `publishPlan()` | `planStatus: published` | |
| `startClass(slot)` | The class is live, for the teacher and the students. 12 April also sets `mathsClass: live` | Start of the period |
| `finishClass(slot, outcome)` | The class is done. "Partly done" and "Not held" add the lesson to catch-up | End of the period |
| `finishHomework(lessonId)` | `homeworkDone` or `homeworkIds` | |
| `reportAbsence()` | For any school day: finds a free teacher for each period. 15 and 18 April together also set `absenceReported` and `catchupStatus: needsChoice` | |
| `sendRequest()`, `approveRequest()`, `sendRequestBack()` | A catch-up plan for any class. After approval the dates change for everyone | |
| `moveLesson()`, `lockLesson()` | The coordinator moves one lesson, or keeps its date | |
| `setMakeUp()` | A date for a student who missed a test | |
| `reportConcern()`, `noteConcern()`, `closeConcern()` | A report, and what the focal person did | |
| `decideApplication()`, `blockAccount()` | Admission and accounts | |
| `chooseCatchup(option)` | `catchupChoice`, `catchupStatus: waitingApproval` | |
| `approveCatchup()` | `catchupStatus: approved`; option A also sets `planVersion: v2` | |
| `sendCatchupBack(comment)` | `catchupStatus: needsChoice` | |
| `approveQuestions()` | `questionsApproved`, `paperStatus: waitingApproval` | |
| `approvePaper()` | `paperStatus: approved` | |
| `startExam()`, `submitExam()` | `examStatus` | 10:30, then 10:52 |
| `sendMarks()` | `marksStatus: waitingApproval` | |
| `publishResults()` | `marksStatus: published` | |
| `requestRemarking(request)` | `remarkRequest`: the question and the reason. It goes to the exam controller's queue. | |
| `acceptRemarking()`, `sendRemarkingBack(comment)` | The answer the guardian sees. Marks do not change. | |
| `draftClosurePlan()` | `closureStatus: draft` | |
| `publishClosure()` | `closureStatus: published`, `planVersion: v3` | |
| `resetDemo()` | Clears everything and returns to the sign-in page | |

Small actions without their own story step are also in `lib/story/actions.ts`: accept a flagged lesson or open it again, check the sources, add a file (its name only), raise a hand, quick check, correct the attendance, own catch-up plan, change the choice, remind a teacher, decide a question or open it again, answer a question, keep the test time, set a mark or open it again, send back the paper or results, confirm changed periods, consent, everyday approvals, read a message, language and internet.

### What stays when the next scene opens

Opening a scene loads its preset and empties everything else. Two things are kept: the answers of a finished test go on to scene 7, and the marks, changed marks and re-marking request of published results go on to scene 8. Opening scene 7 again starts the marking from the beginning.

### "Updated"

`latestChange()` in `lib/story/selectors.ts` says what is new in this scene: `absence`, `catchup`, `results` or `closure`. `components/shell/updated.tsx` shows it with one sentence, once for each person and screen. It stays for the whole visit. `markChangeSeen(key)` then adds the screen to `seenChanges`, so the mark is gone the next time. Opening a scene clears the list.

### Waiting for the saved story

`story-ready.tsx` shows a page only after the story saved in the browser is loaded. Without it, a reload shows the start of the story for a moment.

### If the presenter picks option B or C

Show that option's `timeline` from `data/catch-up.json` on the calendars and routines for 19 and 20 April. Keep `planVersion: v1`. Lessons that plan C leaves for later stay in the list of missed lessons until they have a date. A plan with the teacher's own dates moves the lessons to those dates. Scenes 5 to 8 always open with option A. When the presenter moves on from B or C, show one line in the presenter's panel: "The next scenes continue with the plan that moves the test."

## Plan versions

`data/class5-lessons.json` holds version v1 with a date for every lesson. Its `status` is fixed at the morning of 19 April, so screens work out Done, Now and Later from the demo clock instead. `planVersions` lists only what moves.

- **v2:** apply the v2 changes. Hide its `reservePeriodsUsed`. The two missed periods stay visible on 15 and 18 April as "Not held".
- **v3:** apply v2 first, then v3. Hide its used and lost reserve periods. Show 28 and 29 April as "School closed".

This is a lookup, not a calculation.

## The year of the other nine classes

`data/class-topics.json` holds the topics of each subject, with their number of lessons and the places of the reserve periods. It has no dates. `lib/story/lessons.ts` gives each lesson its date: the first lesson of a subject takes the first period of that subject in the year, the second lesson the second period, and so on, with `timetable.json` and `calendar-2027.json`. Class 5 keeps its own file.

- **Identity:** Class 5 lessons are `L0001` and so on. The others name the class, the subject and the number: `c4-maths-12`.
- **Groups:** Classes 9 and 10 have three groups that use the same periods for their own subjects. A `ClassView` is one class, or one group of Class 9 or 10: 14 in all. A lesson that moves for one group moves for all three.
- **Class 10** has lessons up to `lastDay`, 12 October. Its selection exam starts on the next day.
- **Closure:** the same rules for new dates move the lost lessons of these classes. Only Class 5 has prepared versions.

## Rules for new dates

`lib/story/replan.ts` works out new dates for changes that are not in `data/`:

- A subject only uses its own periods, so two lessons never meet.
- Every lesson keeps its date if it can. Otherwise it takes the next period of its subject. The next reserve period stops the row of moves.
- A test comes after every lesson of its topic. A locked lesson keeps its date.
- A period that stays empty becomes a reserve period.

The unit tests prove that these rules give exactly the dates of v2 and v3.

## Routes

| Person | Routes |
|---|---|
| Everyone | `/` |
| Student | `/student`, `/student/class`, `/student/calendar`, `/student/lessons`, `/student/lesson`, `/student/exam`, `/student/results` |
| Guardian | `/guardian`, `/guardian/calendar`, `/guardian/results`, `/guardian/messages`, `/guardian/consent` |
| Teacher | `/teacher`, `/teacher/class`, `/teacher/absence`, `/teacher/catch-up`, `/teacher/questions`, `/teacher/marking`, `/teacher/calendar` |
| Coordinator | `/office`, `/office/sources`, `/office/extraction`, `/office/calendar`, `/office/plan`, `/office/routine`, `/office/progress`, `/office/missed`, `/office/closure` |
| Exam controller | `/exams`, `/exams/paper`, `/exams/results`, `/exams/make-up` |
| System administrator | `/admin`, `/admin/accounts` |
| Safeguarding focal person | `/safety` |

Every route has content on every day. If nothing waits, the screen says so in the words of the product, says what comes next, and shows what there is, such as earlier tests or closures. Never point to a scene. Opening an address signs in the person it belongs to.

## Pretend behaviour

| Real feature | In the prototype |
|---|---|
| Login | A sign-in page with seven ready-made accounts. The fields are filled in and cannot be typed in. A blocked account cannot sign in. "Sign out" is in the menu at the top right. |
| Live video | A lesson slide drawn in HTML, the teacher's initials tile, a running class timer. No student cameras. |
| Recording | The same slide with a play bar that moves. No sound. |
| AI work | A short progress list with real step names, 3 to 5 seconds in total, with a "Skip" button |
| Lost internet | A switch in the presenter's panel during the test. It also turns itself off after 6 seconds. |
| SMS | A message bubble in the guardian's messages |
| Calendar as PDF | The print window of the browser, with a page made for paper |
| Other downloads | Leave the button out |

## How this helps the real product

Keep `components/ui`, `components/school` and `design/tokens.css` free of story code, so they can move to the real Next.js app. `lib/data` marks the places where real API calls would go. Everything in `lib/story` and `data/` is thrown away. The rules in `replan.ts` and their tests can serve as examples for the real scheduler.
