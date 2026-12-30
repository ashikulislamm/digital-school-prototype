# 07. Build plan

Seven phases. Each one ends with something you can click. Do not start the next phase until the checks pass and the reviewer agrees.

## Phase 0. Foundation

- Project setup, tokens, fonts, linting, type checking and Playwright
- Types and loaders for every file in `data/`
- Story store with all actions, selectors, the demo clock and safe browser storage
- Phone shell, desk shell, demo label and demo panel
- Every route exists and shows its title

**Check:** every scene can be opened from the demo panel, and the clock, person and route change correctly. "Start again" works. A unit test confirms the numbers in the table in `docs/06-demo-data.md`.

## Phase 1. Shared school components

- Year ribbon, day list, subject mark, routine grid, status label, change list, AI note, plan option
- A private page at `/kit` that shows each component in all its states, in both languages. Leave it out of all menus.
- Start page

**Check:** look at `/kit` and `/` at 390 px and 1280 px. The ribbon works with the keyboard. This is the moment to agree on the look before building more screens.

## Phase 2. Student and guardian, normal day

- All student and guardian screens except the test and results
- Scene 2 on the student and guardian side
- Language switch

**Check:** Tuli can join, leave, do homework and browse her year. Salma sees the changes. No sideways scrolling at 360 px.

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

## Report after each phase

1. What works now, and how to see it
2. Checks that were run, and their results
3. Choices made where the documents were unclear
4. Anything in the data or documents that looked wrong
