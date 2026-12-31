# Project memory

The running record of this project: where it stands, what was decided and what is still open. Read it first. **Updating it is mandatory:** change it in the same piece of work as every change to code, data or documents, and after every decision or approval.

How to update it:

1. Change "Where we are" and "Checks" so that they describe the project as it is now.
2. Add new decisions, open points and known issues. Remove the ones that are settled.
3. Add one entry at the top of "Log", with the date as DD Month YYYY (Asia/Dhaka).
4. Never write names of real people, email addresses, passwords, keys or real student data here.

Last updated: 31 December 2026

## What this is

A clickable prototype of an online school for Classes 1 to 10 in Bangladesh, for JAAGO to present and collect feedback. It looks and works like the real product, for seven fictional people. Eight prepared days tell one story. Only the data and the server are missing. The rules are in `CLAUDE.md` and the details in `docs/01` to `docs/07`.

## Where we are

| Phase | Status |
|---|---|
| 0. Foundation | Done, approved |
| 1. Shared school components | Done, approved |
| 2. Student and guardian, normal day | Done, approved. Includes layouts for phone, tablet, laptop and desktop. |
| 3. Teacher, absence and catch-up | Done, approved. Scenes 2, 3 and 4 are complete, with options A, B and C. |
| 4. Plan the year | Done, approved. Five coordinator screens; scene 1 is complete. |
| 5. Test and results | Done, approved. Scenes 5, 6 and 7 are complete, and the exam controller has all three screens. |
| 6. Closure, polish and hand-over | Done. Scene 8 is complete, and all eight scenes run in one go. Not approved in so many words: the changes of phase 7 were asked for instead. |
| 7. Like the real product | Built in four steps. No signs of a demo, content on every day, actions that work on any day, and the missing parts of the school. Not approved in so many words: phase 8 was asked for next. |
| 8. A year plan for every class | Built, waiting for approval. All ten classes have a date for every lesson, with made-up topics for the nine classes besides Class 5. |

**Next step:** approval of phases 7 and 8. Then a check of the Bangla by a native-speaking teacher, before a public showing.

**Git:** nothing has been committed since the first commit. All work is in the working folder. The user commits; do not commit or push.

## Run and check

| Command | What it does |
|---|---|
| `npm run dev` | Runs the app at `http://localhost:3000` |
| `npm run build`, then `npm run serve` | Builds the static site in `out/` and shows it at `http://localhost:4173` |
| `npm run lint`, `npm run typecheck` | Code checks |
| `npm run test:unit` | Data and story checks (seconds) |
| `npm run test:walk` | Builds, then runs the browser tests (about four minutes). Add `-- --trace on` to study a failure. |

### Checks

Last full run: 31 December 2026.

| Check | Result |
|---|---|
| Lint, typecheck, build | Passed |
| Unit tests | 69 of 69 passed |
| Browser tests | 168 of 168 passed |
| Accessibility | Own checks, part of the browser tests: headings, names, contrast, touch size, focus on every Tab stop, reduced motion. No test with a real screen reader or real users. |
| Buttons and links | Phase 7: 52 different buttons on eight of the new or changed staff screens were clicked once; each had a result, apart from two choices that were already selected. Phase 6: on every screen, each different button in the content was clicked once, in one scene per screen (116 in all): none without a result. All 70 links seen in the eight scenes open a page. |
| Screenshots | All new screens looked at at 390 and 1280 px, eight of them also at 820 or 1920 px. The width tests cover all of them from 320 to 2560 px. The calendar on paper in English and Bangla. Phase 8: year plan, calendar, closure, teacher's calendar and catch-up for several classes and groups, and the calendar on paper for Classes 1, 9 and 10. |
| Security scan (HawkScan) | Not run: the program and its key are not on this computer |

## Decisions

| Topic | Decision |
|---|---|
| "Prototype" | The badge in the header, on the sign-in page and on printed pages. It replaces "Demo data". No other sign of a demo in the app, and no button to another day. |
| Sign-in | Seven ready-made accounts. The fields are filled in and take no typing, so nobody enters a real password. Opening an address signs in the person it belongs to. |
| Presenter's panel | Only with the H key. Without it, the app starts on Monday 12 April, 09:40. |
| Simple rules in the browser | Allowed since 31 December 2026, for new dates, substitutes and make-up tests. They give exactly the dates of plan versions v2 and v3. No general scheduler and no marking engine. |
| New people | Rashed Mahmud, system administrator, and Laila Arzu, safeguarding focal person. Both fictional. |
| Reports of a concern | Only the focal person sees them. The examples are kept mild on purpose. |
| What stays between days | Opening a prepared day empties everything done on another day, except finished test answers and published marks. |
| Colours | Yellow and black, set only in `design/tokens.css` |
| Devices | Every screen is fully responsive. No phone-width column on a wide display. |
| Widths | 720 px: two columns for student and guardian. 900 px: side bar for teacher, office and exams. 1024 px: side bar for student and guardian. Content is at most 1440 px wide. Set in `app/globals.css`. |
| Lessons on a wide screen | Subjects stay on the left, and the chosen subject stays open beside them. On a phone it opens and closes in the list. |
| Bangla | Student and guardian screens. Lesson titles are translated only for topics seen in the eight scenes, and, since phase 7, for the 17 topics of the earlier tests. |
| Packages | Only those in `docs/02` and `CLAUDE.md`. `@radix-ui/react-tabs` is approved but not installed. Ask before adding any other. |
| Missing content | Goes into the right file in `data/`, never into a component |
| Lesson not fully done | "Partly done" and "Not held" go to Catch-up, and the lesson needs a new date within 10 school days. |
| Absence | Any of the next ten school days. The reason is seen only by the coordinator, in Progress. |
| Catch-up plans | The three plans open from 19 April. The teacher's own plan has dates, and they show for everyone after approval. Lessons that plan C leaves out stay in the list of missed lessons until they have a date. |
| Building the plan | Lessons and calendar can be approved in any order. Both are needed before the plan can be built. |
| Year plan | Every class has a date for every lesson, 9,931 periods in all. Classes 9 and 10 have one plan for each group. The coordinator can move or lock a lesson of any class. The weekly routine is only on its own screen. |
| Topics of the other nine classes | Made up, agreed on 31 December 2026. Not the official syllabus. They are in `data/class-topics.json` without dates, so real topics can replace them without changing a screen. |
| Shape of a topic | Its lessons, one revision, one topic test. The last topic of a subject is revision for the exam, without a test. At most one topic test a day in a class, except Class 5, which stays as it was. |
| Groups in Classes 9 and 10 | They share the same periods, so a lesson that moves for one group moves for all three. |
| Class 10 | Lessons stop on 12 October, the day before the selection exam. |
| Messages about new dates | Only people with an account get them: the family for Class 5, the teacher for the three Mathematics classes. |
| Teaching days | 174 in total: 157 planned and 17 reserve. The building step says 174. |
| Uploaded file | Only its name is kept, in the browser. It is never read or sent. |
| Wide tables | The routine and progress tables scroll inside their own frame on a small laptop, and become lists under 900 px. |
| Starting the test | Today has "Go to the test". The rules come first, and "Start the test" moves the clock to 10:30. |
| Time in the test | Counts only while the test is on screen, and stops at 00:00 without ending the test. |
| Written answers | Marks and results always use the demo answers, so the written score stays 7 out of 8. Short answers count as given. |
| Wrong draft | A question with a wrong answer cannot be approved until it is corrected. A question that is sent back stays out of the test. |
| Re-marking | The request goes to the exam controller, who approves it or sends it back. The guardian sees the decision. Marks do not change. |
| Opening scene 7 again | Starts the marking from the beginning. Published results go on to scene 8. |
| Closure | Only the coordinator sees the draft. The list shows one class at a time. Class 5 comes first: five of its 12 moved lessons, and one line says that it uses 12 reserve periods and 85 later lessons move along. |
| "Updated" | Shown once for each person and screen after a change, and gone on the next visit. Opening a scene starts it again. |
| Calendar as PDF | The print window of the browser. No package was added. |
| Official calendar | The coordinator's calendar says that it is not the official one for 2027. |
| Phases | One at a time. Stop, report and wait for approval. |

## Where things are

| Place | Holds |
|---|---|
| `components/shell/family-shell.tsx` | Frame for student and guardian: header, bottom bar or side bar |
| `components/shell/desk-shell.tsx` | Frame for all staff |
| `components/shell/sign-in.tsx`, `presenter-panel.tsx`, `prototype-badge.tsx`, `bell.tsx`, `profile-menu.tsx` | Sign-in page, H-key panel, badge, messages, "Report a concern" and "Sign out" |
| `lib/story/replan.ts`, `backlog.ts`, `plan-changes.ts` | Rules for new dates; missed lessons and requests; moving and locking |
| `lib/story/lessons.ts`, `lib/data/class-topics.ts` | The year of every class, made from topics, routine and calendar. `classViews` lists the 14 classes and groups. |
| `components/shell/view-picker.tsx` | Buttons for a class and a group |
| `lib/story/classes.ts`, `away.ts`, `tests.ts`, `people.ts`, `messages.ts`, `approvals.ts` | Classes and attendance; substitutes; earlier, coming and make-up tests; admission and accounts; messages; history of approvals |
| `app/admin/`, `app/safety/` | Screens for the administrator and the focal person |
| `components/shell/today-layout.tsx`, `year-calendar.tsx`, `year-at-a-glance.tsx` | Parts shared by student and guardian |
| `components/ui`, `components/school` | Reusable parts, with no story code |
| `lib/story/` | State, actions, selectors, clock. All changes go through `actions.ts`. `teacher.ts`, `office.ts`, `plan.ts` and `exam.ts` prepare rows for those screens. |
| `components/shell/approval-queue.tsx`, `result-parts.tsx`, `story-ready.tsx`, `updated.tsx` | The queue for office and exams; parts of a result; waiting for the saved story; the "Updated" mark |
| `app/student/exam`, `app/student/results`, `app/guardian/results`, `app/exams/` | The test, the results and the exam controller's screens |
| `app/teacher/`, `app/office/` | Teacher Today, Class, Absence, Catch-up, Questions, Marking, Calendar; coordinator Approvals, Official files, Check the lessons, Calendar, Year plan, Routine, Progress and Closures |
| `lib/text/` | Words in two languages, dates, translated titles |
| `tests/unit`, `tests/walkthrough` | Data checks and browser tests. `whole-story.spec.ts` runs all eight scenes in one go, `real-school.spec.ts` covers what works on any day, `foundation.spec.ts` looks for words of the demo on every screen and day, `responsive.spec.ts` covers twelve widths, and `accessibility.spec.ts` covers keyboard, names, contrast and touch sizes. |
| `README.md` | How to run, use, present and reset the prototype |

## Open points

- [TBC] The official JAAGO brand colour codes. The present yellow and black were chosen for the prototype.
- [TBC] A native-speaking teacher must check the Bangla before a public showing.
- [TBC] The official topics (syllabus) for the nine classes besides Class 5. The present ones are made up.
- [TBC] Seven periods a day for Classes 9 and 10. Their year plans follow it.
- [TBC] The official 2027 primary school calendar is not loaded.
- [TBC] The deadline of 10 school days for a missed lesson, 32 places in a class and the two papers for admission were chosen for the prototype.

## Known issues

- Salma's message says Tuli joined at 09:44, but the demo clock shows 09:45 after joining.
- Tuli's two written answers stay in English when the results are shown in Bangla.
- The percentages for each skill come from the data and do not follow answers typed by the presenter.
- On a small laptop, short topics in the year plan chart show only the first letters. Choosing a bar shows the full name.
- The presenter's panel needs a keyboard, so a phone cannot open it. Signing out and in still changes the person.
- Student and guardian screens, marks and test papers are only for Class 5.
- `progress.json` counts one more reserve period before the half-yearly exam than the Class 5 plan has, for Science, Religion, Bangladesh and Global Studies and Club. Not changed.
- Class 5 has days with several topic tests (six on 17 November), although the background document says one a day at most. Not changed.
- The calendar shows the annual exam for Class 10 too, after its selection exam, because the calendar file has it for the whole school.
- What people type into a form stays in that browser until "Start again" or another day. Do not type real names or real concerns.
- The HawkScan security scan has not been run. Its program and key are not set up on this computer.

## Log

### 31 December 2026

- Asked for: a full year plan for all classes, with made-up topics. Built as phase 8.
- Added `data/class-topics.json` (78 plans) and texts to `data/strings.json`: messages about a moved lesson, and the name of the Class 10 selection exam.
- Year plan, moving and locking, missed lessons, catch-up, closure, the teacher's calendar and the calendar as PDF now work for every class. Class 5 and the eight prepared days did not change.
- Fixed on the way: the calendar of Class 10 could not be printed, because its selection exam had no text; the tests in the calendar were listed by subject and are now in date order.
- Added tests: `tests/unit/classes.spec.ts` and four flows in `real-school`; extended `responsive` and `accessibility`.
- Updated `docs/01`, `docs/02`, `docs/04`, `docs/06`, `docs/07`, `README.md` and `START-HERE.md`.
- Asked for: the prototype must look and work like the real product. All four proposed steps were agreed, with the badge "Prototype", a sign-in page and simple rules in the browser. The user commits.
- Step 1: sign-in page, header with bell and profile menu, presenter's panel behind the H key, no scene buttons.
- Step 2: earlier tests, papers, results and closures, question bank, missed lessons and history of approvals.
- Step 3: absence for any day, every class of the day, homework for each lesson, catch-up with real dates for all three classes of the teacher, messages for everyone.
- Step 4: report a concern, corrected attendance, make-up tests, moving and locking a lesson, calendar as PDF, admission, accounts and the reports for the focal person.
- Added to `data/`: `earlier-tests`, `missed-lessons`, `approval-history`, `past-closures`, `students-classes-4-and-6`, `applications`, `concerns`; two people and usernames in `personas`; homework and slides in `lesson-content`; texts and 17 topic names in `strings`.
- Fixed on the way: rows that open had no focus ring; the screen would have been printed together with the calendar; the revision lesson that plan C leaves out was missing from every list; a button name had a stray space for screen readers.
- Added tests: `real-school`, `replan.spec.ts`; extended `responsive`, `accessibility`, `foundation`.
- Changed rules 1, 2, 4 and 7 in `CLAUDE.md`, and updated `docs/01` to `docs/07`, `README.md` and `START-HERE.md`.

### 30 December 2026

- Phase 5 approved. Phase 6 built: the Closures screen, scene 8 from start to finish, the "Updated" mark, and `README.md`.
- Added the "Updated" texts in English and Bangla to `data/strings.json`.
- Added tests: `scene-8`, `whole-story` and `accessibility`; extended `responsive` and `story.spec.ts`.
- Updated `docs/02` to `docs/04` and `START-HERE.md` for Phase 6.
- Phase 4 approved. Phase 5 built: Check questions, Approve the paper, Topic test, Check written answers, Approve the results, and results for student and guardian. Scenes 5, 6 and 7 run from start to finish.
- Added to `data/`: Bangla for Tuli's eight questions, practice, comment and home help; the corrected answer of draft 2; the reason for the changed mark; term marks out of 30 and 70; interface text for test and results.
- Fixed: after a reload, some screens showed the start of the story in English for a moment. Pages now appear only after the saved story is loaded.
- The exam controller sees the new test date, so the scene 4 test now covers all five people.
- Added tests: `scene-5`, `scene-6`, `scene-7` and `exam.spec.ts`; extended `scene-4`, `responsive` and `student-guardian`.
- Updated `docs/02` to `docs/06` for Phase 5.
- Phase 3 approved. Phase 4 built: Official files, Check the lessons, School calendar, Year plan and Weekly routine. Scene 1 runs from start to finish.
- Added the scanned pages (`scan`) and a note to `data/sources.json`, so the unclear lines can be checked against something.
- Corrected `docs/04`: the building step reads 174 teaching days, not 157.
- Added tests: `scene-1` and `plan.spec.ts`; extended `responsive`.
- Updated `docs/02`, `docs/03`, `docs/04` and `docs/06` for Phase 4.
- Phase 2 approved. Phase 3 built: five teacher screens, coordinator Approvals and Progress, scenes 2 to 4.
- Added who is absent on 12 April to `data/lesson-content.json`.
- Added tests: `scene-3`, `scene-4`, `teacher-office` and `office-teacher.spec.ts`; extended `scene-2` and `responsive`.
- Updated `docs/02`, `docs/03`, `docs/04` and `docs/06` for Phase 3.
- Made all student and guardian screens fully responsive, from 320 to 2560 px wide. Before this they stayed in a 480 px column.
- Replaced `phone-shell` and `side-ribbon` with `family-shell`, `side-bar`, `today-layout` and `year-at-a-glance`.
- Added Bangla names and roles for Tuli and Salma to `data/personas.json`, and the school name to `data/strings.json`.
- Added `responsive.spec.ts`.
- Updated `CLAUDE.md`, `START-HERE.md`, `docs/01` to `docs/04`, `docs/06` and `docs/07`.
- Created this file and made updating it a rule in `CLAUDE.md`.

### Earlier

- **Phase 2:** student and guardian screens for a normal day, scene 2 on their side, language switch, `data/lesson-content.json`, Bangla teacher names and messages, recording lengths.
- **Phase 1:** shared school components, `/kit`, start page.
- **Phase 0:** project setup, typed data loaders, story state, demo panel, all routes. Conflicts in the data files were corrected. Two duplicate documents in the root folder were removed, with approval.
