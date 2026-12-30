# 04. Screens

30 screens for five people, plus the start page. Each entry lists what is on the screen, what people can do, and where the data comes from. Drawings show the layout only.

## Start page `/`

The first impression. Title: "One school year, planned and kept on track." Below it, the full-width year ribbon for 2027.

- **Watch the story:** the eight scenes as a numbered list with one line each (`story.json`). Selecting one opens it.
- **Explore as:** the five people (`personas.json`), with name and role. Opens their home screen in the current state.
- Small text: "Demo data. All people are fictional."

## Student (phone)

Bottom bar: Today, Calendar, Lessons, Results.

### `/student` Today

```
+--------------------------------+
| Demo data              বাংলা   |
| Monday 12 April                |
| Class 5                        |
|                                |
| Mathematics starts in 5 min    |
| Adding like fractions          |
| [ Join class               ]   |
|                                |
| 09:00 | বি Science        Done |
| 09:45 | গ  Mathematics    Now  |
| 10:30 | ইং English             |
|       |  break                 |
| 11:40 | বা Bangla              |
| 12:25 | শি Arts                |
| 13:10 | প  Reading             |
|                                |
| Homework                       |
| Mathematics: 3 sums   [Done]   |
+--------------------------------+
| Today  Calendar Lessons Results|
+--------------------------------+
```

- Data: `class5-lessons.json` for the clock's date, `timetable.json` for times and teachers.
- The next or current class comes first, with the only solid button on the screen.
- Scene `absent`: the Mathematics row on 15 April shows "Not held" and "The new time will show here."
- Scene `catchup`, after approval: the row shows "Moved here from 15 April".
- Scene `exam`: "Your test starts at 10:30" replaces the join button.
- Scene `closure`, after publishing: a red band says "No school on 28 and 29 April".
- Religion shows only Tuli's own group.

### `/student/class` Live class

Dark green background. The lesson slide fills most of the screen, with Farhana's initials tile in a corner and the class time running. Slides for "Adding like fractions" are three simple drawings in HTML: a bar cut into equal parts, two fractions added, and one practice sum.

- Actions: Raise hand (shows "Your hand is up"), Answer the quick check (one question from the slide), Leave class.
- A line under the slide: "This class is recorded. Only the teacher and the slide are recorded."
- When the teacher finishes the lesson, it shows "Class finished" and a link to the homework.

### `/student/calendar` My year

- The year ribbon in phone form at the top, then the chosen month as a grid, then the chosen day's list.
- Filters: All, Tests, Holidays.
- Dates marked `provisional` show "Date may change".
- A changed lesson shows the old date crossed out for that day.

### `/student/lessons` Lessons

- The ten Class 5 subjects with subject marks. Opening one lists its topics; opening a topic lists its lessons with Done, Not held or the planned date.
- Done lessons have "Watch recording". Reserve periods are not shown to students.

### `/student/lesson` One lesson

- Slide with a play bar, minutes from `recordingMinutes`, homework and "Mark as done".
- Use the fraction slides for lessons in the Fractions topic. For all others, show one plain slide with the lesson title and subject.

### `/student/exam` Topic test

Three steps: rules, questions, finish.

```
+--------------------------------+
| Question 3 of 8    24:10 left  |
| ===-----                       |
|                                |
| What is 12/18 in its           |
| simplest form?                 |
|                                |
| ( ) 2/3                        |
| (o) 6/9                        |
| ( ) 2/8                        |
| ( ) 12/18                      |
|                                |
| Answer saved                   |
| [Back]      [Next question]    |
+--------------------------------+
```

- Uses Tuli's own set in `exam-fractions.json`: `studentSets` where `studentId` is `s07`, in that order.
- Question types: choice, true or false, number, text, written.
- Draw fractions stacked, with a line between the numbers, not as "3/4" in the question text. Provide a text version for screen readers.
- When the internet switch is off, a marigold strip says "No internet. Your answers are safe. Keep going." When it returns: "Back online. All answers are saved."
- Before finishing, list any unanswered questions.
- After finishing: "Test finished. Your teacher will check the written answers."

### `/student/results` Results

- Total out of 20, with objective and written marks on one line, then each question with a tick or cross and the right answer.
- Teacher's comment and "Practise mixed numbers": three short questions that show the explanation after each answer.
- Below: marks this term by subject (`termSoFar`), split into class work out of 30 and tests out of 70.
- Never show the class average, rank or other students to a student.

## Guardian (phone)

Bottom bar: Today, Calendar, Results, Messages.

### `/guardian` Today

- First line answers the main question: "Tuli is in Mathematics now" or "Tuli has finished school today".
- Today's list without join buttons, attendance this year (94%), and any homework not done.
- Anything that needs the guardian comes first, such as a changed test date.

### `/guardian/calendar`

The same calendar as the student, read-only.

### `/guardian/results`

- Tuli's Fractions result, the teacher's comment and how to help at home: "Ask Tuli to turn 1 1/2 into halves."
- Report card so far, by subject.
- "Ask for re-marking" opens a short form, then shows "Request sent to the exam controller".

### `/guardian/messages`

SMS and app messages from `notifications.json` as message bubbles, newest last. The closure SMS text is in `closure.json`, in English and Bangla.

### `/guardian/consent`

- Two separate permissions: "Open an account for Tuli" and "Tuli can join recorded classes".
- Explains in plain words what is recorded: the teacher and the slide, never her camera.
- Each can be given or refused. Refusing the second shows: "Tuli can still join. She can also watch recordings later."
- Linked from the guardian's Today screen.

## Teacher (laptop)

Side bar: Today, Class, Catch-up, Questions, Marking, Calendar.

### `/teacher` Today

```
+--------+-------------------------------------------+
| Today  | Monday 19 April                           |
| Class  |                                           |
| Catch-.| Class 5 needs a catch-up plan             |
| Quest. | Three lessons are left and there is one   |
| Marking| period before the test.  [Choose a plan]  |
| Calend.|                                           |
|        | 09:00 | Class 6  Mathematics              |
|        | 09:45 | Class 5  Mathematics              |
|        | 11:40 | Class 4  Mathematics              |
|        |                                           |
|        | My classes      Class 4  Class 5  Class 6 |
|        | Mathematics     On time  At risk  On time |
|        |                                           |
|        | I cannot teach today or tomorrow          |
+--------+-------------------------------------------+
```

- Periods come from `timetable.json` where `teacherId` is `t01`.
- At most one item at the top: the most urgent thing that needs her.
- Class status comes from `progress.json`; Class 5 Mathematics uses `class5MathsByStory`.

### `/teacher/class` Teach

- Left: the slide with previous and next. Right: attendance list (24 students, initials and names, 22 present) and raised hands.
- "Finish lesson" asks: Done, Partly done, Not held. Choosing Done shows "Lesson marked as done".
- For the demo, "Partly done" shows a toast "Added to catch-up" and keeps the story on Done for later scenes.

### `/teacher/absence` Report absence

- Pick dates (15 and 18 April are filled in). The reason is optional, with the note "Only the coordinator can see this."
- After "Report absence", show the check for each period, one after another, from `absence.json`: which teachers were checked, who is free, and the result.
- Final sentence: "Four of six periods are covered. Class 5 Mathematics is not held on 15 and 18 April."

### `/teacher/catch-up` Catch-up plan

The most important teacher screen.

```
| Class 5 Mathematics, Fractions                       |
| 3 lessons left   1 period before the test   2 short  |
|                                                      |
| Suggested: A. Move the test                          |
|   Mon 19 | Tue 20 | Wed 21 | Thu 22                  |
|   Mixed  | Word   | Revis. | Test                    |
|   2 reserve periods, test moves 2 school days        |
|   Approval: academic coordinator  [Choose this plan] |
|                                                      |
| B. Swap and record        C. Test fewer lessons      |
```

- Data: `catch-up.json`. On a wide screen the three options sit side by side.
- After choosing: "Sent to Imtiaz Rahim for approval", with "Change my choice" until it is approved.
- "Suggest my own plan" opens a text box and sends it the same way.

### `/teacher/questions` Check questions

- Four drafts from `question-drafts.json`, one at a time, with the source lesson and an AI note.
- Actions: Approve, Edit, Reject.
- Draft `d2` has a wrong answer. If the teacher approves it unchanged, ask: "2/3 is smaller than 3/4. Do you want to change the answer?" Editing it to 3/4 is part of the story.
- Then "Send paper for approval".

### `/teacher/marking` Check written answers

- Left: six answers. Middle: the question, the student's answer and the marking guide. Right: suggested mark out of 4 with its reason, and buttons 0 to 4.
- Item `m4` is a correct answer that the AI marked too low. Mark it "Low confidence, please read carefully".
- When a mark differs from the suggestion, a short reason is asked for.
- Progress line: "42 already checked, 6 left". Then "Send results for approval".

### `/teacher/calendar`

Her own week as a routine grid, the year ribbon, and a list of changes to confirm.

## Coordinator (laptop)

Side bar: Approvals, Official files, Year plan, Calendar, Routine, Progress, Closures.

### `/office` Approvals

- One queue. Story items come first, then the items in `approvals.json` for `coordinator`.
- Choosing an item shows its details on the right, with Approve and Send back (with a comment).
- For the catch-up plan, show the option the teacher chose, the change list and who will be told.

### `/office/sources` Official files

- The four sources in `sources.json`: how often they are checked, the last check, and new files.
- "Check now" plays a short check and shows "No other new files".
- "Upload a file" opens a file picker, then shows the chosen file name in the list as "Added by hand". Nothing is read or sent.
- Main button: "Check the lessons".

### `/office/extraction` Check the lessons

- Left: a drawn page of a scanned lesson plan with the unclear line marked. Right: what the system read, the suggestion, the reason and the confidence.
- Three flagged items. Each can be accepted or edited. The header counts down: "3 left to check".
- Then "Approve 157 lessons" for Class 5 Mathematics.

### `/office/calendar` School calendar

- Year ribbon, then the count as one sentence with a small table: 365 days, 105 weekly holidays, 54 other holidays, 24 exam days, 8 closing days, 174 teaching days (`calendar-2027.json`, `summary`).
- List of holidays, with "Date may change" where `provisional` is true.
- Label: "Demo calendar". Button: "Approve calendar".

### `/office/plan` Year plan

- Before building: a short list of what goes in, and "Build the plan".
- Building steps, shown one after another: Reading 157 teaching days, Placing lessons for 10 classes, Adding topic tests, Keeping reserve periods, Checking for clashes. Then "No clashes found".
- Review: class tabs 1 to 10. Class 5 shows subjects as rows and months as columns, with topics as bars. Other classes show their weekly routine and periods for each subject.
- Class 5 totals: 1,044 periods, of which 942 are planned and 102 are reserve.
- Actions: Publish plan, Send back with a comment.

### `/office/routine` Weekly routine

A routine grid with two views: by class and by teacher (`timetable.json`). Classes 9 and 10 have seven periods and show their groups in one cell. Classes 1 and 2 have four.

### `/office/progress` Progress

- A table with ten classes as rows and subjects as columns. Each cell shows a status icon and word. Selecting a cell explains it in one sentence, using `slack` and `reserveLeft` from `progress.json`.
- Sentence at the top: "Class 7 Science is behind. Two classes need attention." Build it from the data and the story state.

### `/office/closure` Closures

- The notice, where it was found, and "116 periods in 10 classes are affected" (`closure.json`).
- "Draft a new plan" plays a short list, then shows the ribbon with 28 and 29 April turned red, and the Class 5 change list with 12 moved lessons.
- Explain how it is absorbed: "The lost lessons use 12 reserve periods. No term exam moves."
- Preview of the SMS in English and Bangla. Button: "Publish and tell everyone".

## Exam controller (laptop)

Side bar: Approvals, Paper, Results.

### `/exams` Approvals

The same queue as `/office`, for `examController`.

### `/exams/paper` Approve the paper

- The blueprint: eight places with topic, type, marks and difficulty (`exam-fractions.json`).
- "Compare two students": choose any two and see their question sets side by side. Default: Tuli Akter and Arman Hossain. A sentence confirms: "Different questions, same topics, 20 marks each."
- "Approve paper", then "Locked until Thursday 22 April, 10:30".

### `/exams/results` Approve the results

- Marks for 24 students, class average 13.1 out of 20, and correct answers by skill with Mixed numbers lowest at 46%.
- A list of marks the teacher changed, with reasons.
- "Publish results", then "Published to 24 students and their guardians".

## Every screen needs these states

| State | Rule |
|---|---|
| Normal | As above |
| Empty | One sentence on what will appear and when |
| Not reached yet | What is missing, with a button to the right scene |
| Just changed | The changed part is marked "Updated" until it is seen |
