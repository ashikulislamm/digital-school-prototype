# 07. Build plan

Eight phases. Each one ends with something you can click. In every phase, screens must work at 390, 820, 1280 and 1920 px wide, and `memory.md` is updated before the report. Do not start the next phase until the checks pass and the reviewer agrees.

## Phase 0. Foundation

- Project setup, tokens, fonts, linting, type checking and Playwright
- Types and loaders for every file in `data/`
- Story store with all actions, selectors, the demo clock and safe browser storage
- Family shell (student, guardian), desk shell, demo label and demo panel
- Every route exists and shows its title

**Check:** every scene can be opened from the demo panel, and the clock, person and route change correctly. "Start again" works. A unit test confirms the numbers in the table in `docs/06-demo-data.md`.

## Phase 1. Shared school components

- Year ribbon, day list, subject mark, routine grid, status label, change list, AI note, plan option
- A private page at `/kit` that shows each component in all its states, in both languages. Leave it out of all menus.
- Start page

**Check:** look at `/kit` and `/` at 390, 820, 1280 and 1920 px. The ribbon works with the keyboard. This is the moment to agree on the look before building more screens.

## Phase 2. Student and guardian, normal day

- All student and guardian screens except the test and results
- Scene 2 on the student and guardian side
- Language switch
- Phone, tablet, laptop and desktop layouts

**Check:** Tuli can join, leave, do homework and browse her year. Salma sees the changes. No sideways scrolling from 320 to 2560 px, and the content fills the width at each of them.

## Phase 3. Teacher, absence and catch-up

- Teacher Today, Class, Absence, Catch-up and Calendar
- Coordinator Approvals and Progress
- Scenes 2, 3 and 4 complete, including options B and C

**Check:** scene 4 runs from choice to approval, and all five people see the same new dates.

## Phase 4. Plan the year

- Official files, Check the lessons, School calendar, Year plan, Weekly routine
- Scene 1 complete

**Check:** the count of days matches `calendar-2027.json`, and the routine shows all ten classes by class and by teacher.

## Phase 5. Test and results

- Questions, Paper, Test, Marking, Results for exam controller, student and guardian
- Scenes 5, 6 and 7 complete

**Check:** Tuli's own question set is used. The internet switch works. A changed mark appears in the exam controller's list. Results stay hidden until they are published.

## Phase 6. Closure, polish and hand-over

- Scene 8 complete
- Empty, "not reached yet" and "just changed" states on every screen
- Keyboard, screen reader and reduced-motion check
- Static build, and a short `README.md` on how to run, present and reset the demo

**Check:** the definition of done in `CLAUDE.md`. Run all eight scenes in one go, then each scene on its own.

## Phase 7. Like the real product

Asked for on 31 December 2026, after Phase 6. It changes some words of the earlier phases: the start page is now a sign-in page, the demo panel is the presenter's panel, and "Demo data" is "Prototype".

1. **No signs of a demo:** sign-in page, no scene buttons, presenter's panel behind the H key
2. **Content on every day:** earlier tests, papers, closures and catch-up plans; the question bank
3. **Actions that work on any day:** absence, classes, homework, catch-up with real dates, bell and profile menu
4. **Missing parts:** report a concern, corrected attendance, make-up tests, missed lessons, moving and locking a lesson, calendar as PDF, history of approvals, admission, accounts and the reports for the focal person

**Check:** everything under "On any day" in `docs/05-user-journeys.md`, and all earlier checks. A test reads every screen on every day and finds no word of the demo and no button to another day.

## Phase 8. A year plan for every class

Asked for on 31 December 2026, after Phase 7.

- Made-up topics for all subjects of the other nine classes, and a date for every lesson
- Year plan, moving and locking, missed lessons, catch-up, closure and calendar as PDF for every class and group
- Class 5 and the eight prepared days stay as they are

**Check:** no two lessons of a class meet, every test comes after its lessons, and a class has at most one topic test a day (Classes 1 to 4 and 6 to 10). The dates in the other data files still fit.

## Report after each phase

1. What works now, and how to see it
2. Checks that were run, and their results
3. Choices made where the documents were unclear
4. Anything in the data or documents that looked wrong
