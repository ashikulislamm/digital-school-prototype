# 06. Demo data

All data is fictional except public holiday names and dates. The files already agree with each other, so change them only with care.

| File | Holds | Used for |
|---|---|---|
| `personas.json` | The five people in the demo | Start page, demo panel |
| `story.json` | Eight scenes, clock times, starting flags | Story state |
| `calendar-2027.json` | All 365 days with type, label and `provisional` | Ribbon, calendars |
| `classes.json` | Classes 1 to 10, students, periods a day, status | Office screens |
| `subjects.json` | Subject names in English and Bangla | Everywhere |
| `teachers.json` | 27 teachers with weekly periods | Routine, cover |
| `timetable.json` | 290 weekly periods for ten classes, with no clashes | Routine, day lists |
| `class5-lessons.json` | 1,044 Class 5 periods for the year, and plan versions v2 and v3 | Calendars, lessons |
| `students-class5.json` | 24 students | Attendance, marking, results |
| `progress.json` | Status of every subject in every class | Progress |
| `sources.json` | Official sources and three unclear items | Scene 1 |
| `absence.json` | Six periods and who can cover them | Scene 3 |
| `catch-up.json` | The three catch-up plans | Scene 4 |
| `question-drafts.json` | Four drafted questions, one with a mistake | Scene 5 |
| `exam-fractions.json` | Blueprint, 24 questions, a set for each student, Tuli's answers | Scenes 5 and 6 |
| `submissions.json` | Six written answers with suggested marks | Scene 7 |
| `results-fractions.json` | Marks, skills, Tuli's result and practice | Scene 7 |
| `closure.json` | Notice, affected periods, moved lessons, SMS text | Scene 8 |
| `approvals.json` | Extra items for the approval queues | Office, exams |
| `notifications.json` | Messages for each person and scene | All portals |
| `strings.json` | Student and guardian interface text in English and Bangla | Language switch |

## Numbers that must match on screen

| Number | Value |
|---|---|
| Teaching days, planned days, reserve days | 174, 157, 17 |
| Class 5 periods in the year: planned, reserve, total | 942, 102, 1,044 |
| Weekly periods for the whole school | 290 |
| Periods lost in the two-day closure | 116 |
| Class 5 lessons moved from the two closed days | 12 |
| Students in Class 5, present on 12 April | 24, 22 |
| Test: questions, marks, minutes | 8, 20, 30 |
| Class average | 13.1 out of 20 |
| Tuli's result with the demo answers | 10 + 7 = 17 |

## Notes

- **Dates** are ISO text such as `2027-04-19`. Treat them as plain dates. Do not convert time zones.
- **Weekend** is Friday and Saturday. The school week is Sunday to Thursday.
- **Two holidays named "School holiday (demo)"** stand for the school's own holidays. They bring the total to the published 54.
- **Absent on 12 April:** choose rolls 14 and 19, so the list is the same every time.
- **Seven periods for Classes 9 and 10** follows the suggestion in the system document. JAAGO has not confirmed it yet.
- **Religion groups:** the demo shows two of the four groups to keep the routine readable. The real system supports all four.
- **Question bank:** the demo has three questions for each place. The real target is five.
- **Bangla text** in `strings.json` and `closure.json` needs a check by a native-speaking teacher before a public showing.

## Privacy

Never replace these names with real students, guardians or staff. If real data is ever needed for a test, that is a different project with its own approval.
