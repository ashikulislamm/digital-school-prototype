# 04. Screens

35 screens for seven people, plus the sign-in page. Each entry lists what is on the screen, what people can do, and where the data comes from. Drawings show the layout only.

The device after each person's name is the main one. All screens work on every device, with the widths in `docs/03-design-system.md`.

After something changes in the story, these screens show "Updated" and one sentence, on each person's first visit only: Today, Calendar and Lessons for the student, Today and Calendar for the guardian, Today for the teacher, and Calendar, Year plan and Progress for the coordinator.

Every screen has the same header: the "Prototype" badge, the bell with new messages, and the person's menu with "Report a concern" and "Sign out". Student and guardian also have the language button there.

## Sign-in page `/`

Looks like the sign-in page of the real product.

- The school's name, one sentence and the year ribbon (from 720 px) on the left; the form on the right. On a phone they stand below each other.
- Seven accounts to choose from (`personas.json`). Name and password are filled in and cannot be changed, so nobody types a real password here.
- **Sign in** opens the person's home screen in the current state. A blocked account shows "This account is blocked. Please ask the school office."
- Small text: this is a prototype, and all people and data are made up. The page works in English and Bangla.

## Student (phone)

Menu: Today, Calendar, Lessons, Results. A bottom bar on a phone or tablet, a side bar from 1024 px.

What changes with the width:

| Screen | Phone | From 720 px |
|---|---|---|
| Today | One column | Classes on the left; notices, homework and the year on the right |
| Live class | Slide, then quick check | Slide on the left; quick check, Raise hand and Leave class on the right |
| My year | Year in twelve rows, month, day | Year across the top (one row when there is room); month on the left, chosen day on the right |
| Lessons | Topics open under their subject | Subjects on the left, topics and lessons of the chosen subject on the right. The first subject is open at the start. |
| One lesson | Recording, then homework | Recording on the left, homework on the right |

### `/student` Today

```
+--------------------------------+
| Prototype      বাংলা  bell  TA |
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
- Scene `exam`: "Your test starts at 10:30" with **Go to the test** replaces the join button. During the test it is **Continue the test**, and after publishing in scene 7 **See the result**.
- Scene `closure`, after publishing: a red band says "No school on 28 and 29 April".
- **Join class** opens each class of the day, not only Mathematics. On days without school, the next school day shows.
- Homework comes with every lesson that was held.
- Religion shows only Tuli's own group.

### `/student/class` Live class

Dark background. The lesson slide fills most of the screen, with Farhana's initials tile in a corner and the class time running. Slides for "Adding like fractions" are three simple drawings in HTML: a bar cut into equal parts, two fractions added, and one practice sum.

- The student can look back through the slides with previous and next.
- Actions: Raise hand (shows "Your hand is up"), Answer the quick check (one question from the slide), Report a concern, Leave class.
- In classes without prepared slides, plain slides with the lesson's title show, and the quick check is "Did you understand?"
- A line under the slide: "This class is recorded. Only the teacher and the slide are recorded."
- When the teacher finishes the lesson, it shows "Class finished" and a link to the homework.

### `/student/calendar` My year

- The year ribbon at the top, then the chosen month as a grid, then the chosen day's list.
- Filters: All, Tests, Holidays. Tests and Holidays list what is in the chosen month instead of one day.
- Dates marked `provisional` show "Date may change".
- A changed lesson shows the old date crossed out for that day.
- A make-up test shows on its day.
- **Save as PDF** opens the print window with the whole year on two pages.

### `/student/lessons` Lessons

- The ten Class 5 subjects with subject marks. Opening one lists its topics; opening a topic lists its lessons with Done, Not held or the planned date.
- Done lessons have "Watch recording". Reserve periods are not shown to students.

### `/student/lesson` One lesson

- Slide with a play bar, minutes from `recordingMinutes`, homework and "Mark as done".
- Use the fraction slides for lessons in the Fractions topic. For all others, show one plain slide with the lesson title and subject.

### `/student/exam` Topic test

Three steps: rules, questions, finish. **Start the test** stands under the rules and moves the clock to 10:30. The question number is in the address, so Back goes to the question before.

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
- The time left counts only while the test is on screen. At 00:00 it stops, and Tuli can still finish, so a long talk never breaks the demo.
- From 720 px the eight question buttons stand on the right.
- After finishing: "Test finished. Your teacher will check the written answers."

### `/student/results` Results

- Written answers and their marks are always the demo ones, even if the presenter typed something else. Short answers are the ones given in the test.
- Total out of 20, with objective and written marks on one line, then each question with a tick or cross and the right answer.
- Teacher's comment and "Practise mixed numbers": three short questions that show the explanation after each answer.
- Below: marks this term by subject (`termSoFar`), split into class work out of 30 and tests out of 70.
- Below that, or alone when no new result is out: earlier tests with marks and comment, and the upcoming tests with their dates. A missed test shows its make-up date.
- While the Fractions test is being marked, one line says that its result is not published yet.
- Never show the class average, rank or other students to a student.

## Guardian (phone)

Menu: Today, Calendar, Results, Messages. A bottom bar on a phone or tablet, a side bar from 1024 px.

From 720 px, Today and the calendar use the same two columns as the student's. The two permissions stand side by side, and each message has its date on the left.

### `/guardian` Today

- First line answers the main question: "Tuli is in Mathematics now" or "Tuli has finished school today".
- Today's list without join buttons, attendance this year (94%), and any homework not done.
- Anything that needs the guardian comes first, such as a changed test date.

### `/guardian/calendar`

The same calendar as the student, read-only, with **Save as PDF**.

### `/guardian/results`

- Tuli's Fractions result, the teacher's comment and how to help at home: "Ask Tuli to turn 1 1/2 into halves."
- Report card so far, by subject.
- "Ask for re-marking" opens a short form (which question, and why), then shows "Request sent to the exam controller". The request appears in Shirin Sultana's Approvals, and the decision shows here. Marks do not change.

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
- After the absence is reported, its button becomes "See who takes my classes".
- Class status comes from `progress.json`; Class 5 Mathematics uses `class5MathsByStory`.

### `/teacher/class` Teach

- Left: the slide with previous and next. Right: attendance list (24 students, initials and names, 22 present) and raised hands.
- It opens the class that is on, or the next one of the day. Each class can be started and finished.
- "Correct attendance" turns the list into boxes to tick. The guardian sees the change.
- "Report a concern" goes only to the safeguarding focal person.
- "Finish lesson" asks: Done, Partly done, Not held. Choosing Done shows "Lesson marked as done".
- The class can be started here ("Start class") or from Tuli's side ("Join class"). When Farhana finishes, it also ends for Tuli.
- "Partly done" and "Not held" add the lesson to Catch-up, with a link "Choose a new date". The next prepared day starts without this change.

### `/teacher/absence` Report absence

- The next ten school days with classes can be ticked. The first two are ticked already; on 15 April these are 15 and 18 April. The reason is optional, with the note "Only the coordinator can see this."
- After "Report absence", show the check for each period, one after another: which teachers were checked, who is free, and the result.
- For 15 and 18 April the outcome is in `absence.json`. For any other day, the app looks for a teacher of the subject who is free in that period (`teachers.json`, `timetable.json`).
- Final sentence, for example: "Four of six periods are covered. Class 5 Mathematics is not held on 15 and 18 April."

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
- "Choose my own dates" gives a period for each lesson, shows at once what else moves, and goes the same way for approval.
- On other days: each class with a lesson that needs a new date, with three ways to catch up (move the next lessons along, give a recording, choose the dates), the changes and a note for the coordinator.
- Below: lessons that already have a new date. If nothing is missing, it says so.
- Under 900 px the three plans stand below each other.

### `/teacher/questions` Check questions

- Four drafts from `question-drafts.json`, one at a time, with the source lesson and an AI note.
- Actions: Approve, Edit, Send back.
- Draft `d2` has a wrong answer. If the teacher approves it unchanged, ask: "2/3 is smaller than 3/4. Do you want to change the answer?" Editing it to 3/4 is part of the story. It cannot be approved with the wrong answer.
- A question that is sent back stays out of the test. Until the paper is sent, a checked question can be opened again.
- Then "Send paper for approval". If the paper comes back, the comment stands at the top.
- Below: the question bank for Fractions, by topic. Each topic opens to its questions and says how many are still needed.
- On other days: "Nothing to check", when the next test is, and the question bank.

### `/teacher/marking` Check written answers

- Left: six answers. Middle: the question, the student's answer and the marking guide. Right: suggested mark out of 4 with its reason, and buttons 0 to 4.
- Item `m4` is a correct answer that the AI marked too low. Mark it "Low confidence, please read carefully".
- When a mark differs from the suggestion, a short reason is needed. Until the results are sent, a mark can be changed again.
- Progress line: "42 already checked, 6 left". Then "Send results for approval".
- Below, and on every other day: earlier Mathematics tests. Each one opens to the marks of all students.

### `/teacher/calendar`

Changes to confirm come first, one list for each of her classes that has changes. Then the year ribbon with the tests of her three classes, then her own week as a routine grid, with buttons for the week before and after. Under 900 px the week is a list for each day. A changed period shows the first plan crossed out.

## Coordinator (laptop)

Side bar: Approvals, Official files, Year plan, Calendar, Routine, Progress, Closures.

### `/office` Approvals

- One queue. Story items come first, then the items in `approvals.json` for `coordinator`.
- Choosing an item shows its details on the right, with Approve and Send back (with a comment).
- For the catch-up plan, show the option the teacher chose, the change list and who will be told.
- The year plan and a closure are checked on their own screens. The queue links to them.
- After a decision the item leaves the queue, and its result shows on the right.
- Below: **Decided**, the history of decisions, newest first (`approval-history.json` and what was decided on screen).
- A catch-up plan for any class shows the teacher's note, the way and the changes.

### `/office/sources` Official files

- The four sources in `sources.json`: how often they are checked, the last check, and new files.
- "Check now" plays a short check and shows "No other new files".
- "Upload a file" opens a file picker, then shows the chosen file name in the list as "Added by hand". Nothing is read or sent.
- Main button: "Check the lessons".

### `/office/extraction` Check the lessons

- Left: a drawn page of a scanned lesson plan with the unclear line marked. Right: what the system read, the suggestion, the reason and the confidence.
- Three flagged items. Each can be accepted or edited. The header counts down: "3 left to check".
- The drawn page holds what is needed to check a line. On page 31 all topics add up to 157, so Area must be 13 periods.
- An accepted line can be opened again until the lessons are approved.
- Then "Approve 157 lessons" for Class 5 Mathematics.

### `/office/calendar` School calendar

- Year ribbon, then the count as one sentence with a small table: 365 days, 105 weekly holidays, 54 other holidays, 24 exam days, 8 closing days, 174 teaching days (`calendar-2027.json`, `summary`). After the closure two closed days are counted too, which leaves 172.
- The three exam periods.
- List of holidays, with "Date may change" where `provisional` is true.
- One line says: "This is not the official calendar for 2027."
- **The year of one class:** a list of classes and groups. The ribbon shows the topic tests of the chosen one, once the plan is published.
- Buttons: "Approve calendar", and "Save as PDF" for the chosen class once the calendar is approved.

### `/office/plan` Year plan

- Before building: a short list of what goes in, and "Build the plan". The lessons and the calendar must be approved first, in any order. Until then the list links to them.
- Building steps, shown one after another: Reading 174 teaching days, Placing lessons for 10 classes, Adding topic tests, Keeping reserve periods, Checking for clashes. Then "No clashes found".
- Review: class tabs 1 to 10. Every class shows subjects as rows and months as columns, with topics as bars. Classes 9 and 10 have three more buttons, for Science, Humanities and Business. Class 5 is chosen first. The weekly routine has its own screen, with a link.
- One line with the totals of the chosen class. Class 5: 1,044 periods, of which 942 are planned and 102 are reserve.
- Actions: Publish plan, Send back with a comment. After sending back, the comment stands above "Build the plan".
- Choosing a topic of any class lists its lessons that are still to come. **Move** offers the other dates and shows what else changes. **Lock** keeps the date when the plan changes.
- In later scenes the bars follow the live plan version, and the totals say "At the start of the year".

### `/office/routine` Weekly routine

A routine grid with two views: by class and by teacher (`timetable.json`). Classes 9 and 10 have seven periods and show their groups in one cell. Classes 1 and 2 have four. Class 5 is chosen first. By teacher, a list holds all 27 teachers, and empty periods say "Free".

### `/office/progress` Progress

- A table with ten classes as rows and subjects as columns. Each cell shows a status icon and word. Selecting a cell explains it in one sentence, using `slack` and `reserveLeft` from `progress.json`.
- Sentence at the top: "Class 7 Science is behind. Two classes need attention." Build it from the data and the story state.
- The classes that need attention are listed below it, with the reason for the chosen one beside them.
- For Class 5 Mathematics it also tells what happened, shows the reason for the absence if one was given, and links to the catch-up plan that waits.

### `/office/missed` Missed lessons

- Every lesson of every class that was not held or not finished: when and why, the teacher, and the last day for a new date (10 school days).
- Filters: Without a date, All, and the class.
- "Remind teacher" sends a message to the teacher, once. When there is a new date, it shows with the way it is taught.
- Progress and Approvals link to it.

### `/office/closure` Closures

- The notice, where it was found, and "116 periods in 10 classes are affected" (`closure.json`).
- A list of the periods lost in each class.
- "Draft a new plan" plays five steps, with "Skip". Then it shows the ribbon with 28 and 29 April turned red, and the change list of one class. Class 5 comes first: five of its 12 moved lessons, and a button for the rest. The class buttons show the other classes and groups.
- Only the coordinator sees the draft.
- Explain how it is absorbed: "Every lost lesson has a new date. No term exam moves." Below the list, for the chosen class: "Class 5 uses 12 reserve periods. 85 later lessons move along until each subject is back on plan."
- Preview of the SMS in English and Bangla. Button: "Publish and tell everyone". After it: "New plan published" and a link to Class 5 in Progress.
- On other days: "No closure now". Below, always: earlier closures and what happened to the lessons (`past-closures.json`).

## Exam controller (laptop)

Side bar: Approvals, Papers, Results, Make-up tests.

### `/exams` Approvals

The same queue as `/office`, for `examController`.

### `/exams/paper` Approve the paper

- The blueprint: eight places with topic, type, marks and difficulty (`exam-fractions.json`).
- "Compare two students": choose any two and see their question sets side by side. Default: Tuli Akter and Arman Hossain. A sentence confirms: "Different questions, same topics, 20 marks each." If two students share some questions, it says how many of the eight are different.
- "Approve paper", then "Locked until Thursday 22 April, 10:30".
- On other days: "No paper waits for you", the next topic tests and the earlier papers.

### `/exams/results` Approve the results

- Marks for 24 students, class average 13.1 out of 20, and correct answers by skill with Mixed numbers lowest at 46%.
- A list of marks the teacher changed, with reasons. The percentages for each skill come from the data and do not change with the answers.
- "Send back" returns the results to the teacher with a comment.
- "Publish results", then "Published to 24 students and their guardians".
- Below, and on every other day: earlier results, each with the marks of all students.

### `/exams/make-up` Make-up tests

- Students who missed a test, with the test and the date. A date can be chosen from free periods after school, and "Set the date" tells the student and the guardian.
- Below: make-up tests that have a date.

## System administrator (laptop)

Side bar: Admission, Accounts.

### `/admin` Admission

- Children who want to join during the year (`applications.json`): guardian, where the child joins from, placement test, free places in the class, and the papers.
- Accept, or refuse with a reason. If a paper is missing, "Ask for the last report card" comes first.
- Decided applications stay below. A decision made on screen can be undone.

### `/admin/accounts` Accounts

- All accounts with role and username. Search by name, class or username, and filter by role. An accepted child and the guardian are added.
- "New password" shows that a message was sent. No password is ever shown. "Block" and "Unblock" decide who can sign in. The administrator cannot block their own account.

## Safeguarding focal person (laptop)

Side bar: Reports.

### `/safety` Reports

- Reports of a concern, open ones first (`concerns.json` and what was reported on screen): who, where, when and what.
- The focal person writes down what was done. A report can be closed after at least one note.
- Nobody else sees a report, its message or its number. The screen says so.

## Every screen needs these states

| State | Rule |
|---|---|
| Normal | As above |
| Empty | One sentence on what will appear and when |
| Nothing waits now | Say so, say what comes next with its date, and show what there is, such as earlier tests. Never a button to another day. |
| Just changed | The changed part is marked "Updated" until it is seen |
