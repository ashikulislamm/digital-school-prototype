# 06. Demo data

All data is fictional except public holiday names and dates. The files already agree with each other, so change them only with care.

| File | Holds | Used for |
|---|---|---|
| `personas.json` | The seven people, with their usernames | Sign-in page, presenter's panel |
| `story.json` | Eight scenes, clock times, starting flags | Story state |
| `calendar-2027.json` | All 365 days with type, label and `provisional` | Ribbon, calendars |
| `classes.json` | Classes 1 to 10, students, periods a day, status | Office screens |
| `subjects.json` | Subject names in English and Bangla | Everywhere |
| `teachers.json` | 27 teachers with weekly periods | Routine, cover |
| `timetable.json` | 290 weekly periods for ten classes, with no clashes | Routine, day lists |
| `class5-lessons.json` | 1,044 Class 5 periods for the year, and plan versions v2 and v3 | Calendars, lessons |
| `class-topics.json` | The topics of all subjects in the other nine classes: 78 plans, 8,887 periods. Made up, not the official syllabus | Year plan, calendars, missed lessons, closure |
| `lesson-content.json` | Three fraction slides, the quick check, the homework of the scenes, homework for each subject, slides for other lessons, "Did you understand?", and who is usually absent | Live class, attendance, lessons, homework |
| `students-class5.json` | 24 students | Attendance, marking, results |
| `progress.json` | Status of every subject in every class | Progress |
| `sources.json` | Official sources, three unclear items and the scanned page of each (`scan`) | Scene 1 |
| `absence.json` | Six periods and who can cover them | Scene 3 |
| `catch-up.json` | The three catch-up plans | Scene 4 |
| `question-drafts.json` | Four drafted questions, one with a mistake | Scene 5 |
| `exam-fractions.json` | Blueprint, 24 questions, a set for each student, Tuli's answers | Scenes 5 and 6 |
| `submissions.json` | Six written answers with suggested marks | Scene 7 |
| `results-fractions.json` | Marks, skills, Tuli's result and practice | Scene 7 |
| `closure.json` | Notice, affected periods, moved lessons, SMS text | Scene 8 |
| `approvals.json` | Extra items for the approval queues | Office, exams |
| `notifications.json` | Messages for each person and scene | All portals |
| `students-classes-4-and-6.json` | Names of the students in Farhana's other two classes | Attendance, accounts |
| `earlier-tests.json` | 17 marked topic tests of Class 5, with marks and a comment for Tuli | Results, marking, make-up tests |
| `missed-lessons.json` | Lessons missed before the story, their new dates, and the deadline of 10 school days | Missed lessons, Catch-up |
| `approval-history.json` | 13 decisions made before each day | Approvals |
| `past-closures.json` | Two closures of the year before | Closures |
| `applications.json` | Three applications and one that is decided | Admission |
| `concerns.json` | Kinds of concern and two mild, fictional reports | Report a concern, Reports |
| `strings.json` | Student and guardian interface text in English and Bangla | Language switch |

## Numbers that must match on screen

| Number | Value |
|---|---|
| Teaching days, planned days, reserve days | 174, 157, 17 |
| Class 5 periods in the year: planned, reserve, total | 942, 102, 1,044 |
| Periods in the year for all ten classes | 9,931 |
| Weekly periods for the whole school | 290 |
| Periods lost in the two-day closure | 116 |
| Class 5 lessons moved from the two closed days | 12 |
| Students in Class 5, present on 12 April | 24, 22 |
| Test: questions, marks, minutes | 8, 20, 30 |
| Class average | 13.1 out of 20 |
| Tuli's result with the demo answers | 10 + 7 = 17 |
| Tuli's earlier tests | 16 marks from 14 to 18, and one missed test |
| School days to give a missed lesson a new date | 10 |

## Notes

- **Dates** are ISO text such as `2027-04-19`. Treat them as plain dates. Do not convert time zones.
- **Scanned pages** in `sources.json`: square brackets mark the part that is hard to read. The 14 topics on page 31 add up to 157 periods.
- **Weekend** is Friday and Saturday. The school week is Sunday to Thursday.
- **Two holidays named "School holiday (demo)"** stand for the school's own holidays. They bring the total to the published 54.
- **Absent on 12 April:** rolls 14 and 19, set in `lesson-content.json` (`attendance`).
- **Seven periods for Classes 9 and 10** follows the suggestion in the system document. JAAGO has not confirmed it yet.
- **Topics of the other classes** (`class-topics.json`): a topic is its lessons, one revision and one topic test. `reserveAfter` gives the periods of the topic that a reserve period follows. `names` gives each group its own topic in the shared periods. The last topic is revision for the exam and has no test (`test: false`). To load the official syllabus later, replace the names and numbers in this file. The unit tests check that the periods of each subject are used exactly, and that the dates in `missed-lessons.json` and the numbers in `progress.json` and `closure.json` still fit.
- **Reserve periods of Class 5:** for Science, Religion, Bangladesh and Global Studies and Club, `progress.json` counts one more reserve period before the half-yearly exam than `class5-lessons.json` has. Both files are unchanged.
- **After the closure**, Class 5 Mathematics is Behind (`afterClosure` in `progress.json`): no reserve is left before the half-yearly exam and one lesson falls after it.
- **Catch-up plans B and C** list what moves in `catch-up.json`. Plan A is version v2 in `class5-lessons.json`.
- **Everyday approvals** have `scenes`, so an item only shows when its date fits the story.
- **Religion groups:** the demo shows two of the four groups to keep the routine readable. The real system supports all four.
- **Question bank:** the demo has three questions for each place. The real target is five.
- **Bangla lesson titles:** the topics seen in the eight scenes and the topics of the earlier tests have Bangla names (`unit.` and `lesson.` in `strings.json`). Other topics stay in English, marked with `lang="en"`.
- **The test in Bangla:** only the eight questions in Tuli's own set have Bangla (`textBn`, and `answerBn` or `hintBn` where needed). In `results-fractions.json` the practice, the teacher's comment and the help at home have it too. The written answers in `submissions.json` stay in English.
- **The wrong draft:** `d2` in `question-drafts.json` holds the right answer (`corrected`) and the question to the teacher (`warning`).
- **The changed mark:** `m4` in `submissions.json` holds the reason used when a later scene is opened directly (`expectedReason`).
- **Term marks** are out of 30 and 70 (`termOutOf` in `results-fractions.json`).
- **Bangla text** in `exam-fractions.json`, `results-fractions.json`, `strings.json`, `closure.json`, `lesson-content.json`, `notifications.json`, `earlier-tests.json`, `concerns.json`, `personas.json` (`nameBn`, `roleBn`) and `teachers.json` (`nameBn`) needs a check by a native-speaking teacher before a public showing.

## Privacy

Never replace these names with real students, guardians or staff. If real data is ever needed for a test, that is a different project with its own approval.
