# 05. User journeys

Eight scenes tell one story. Together they take about 12 minutes to present. Each step names the person, the screen, the action and what must be visible afterwards. The Playwright tests follow these steps.

The scenes are for the presenter. In the app itself nothing shows that they exist. The panel with the scenes and people opens with the H key. "Switch to" means choosing a person there, or signing out and in again. The clock only changes where a scene or action says so.

Without the panel, the app starts on a normal school day: Monday 12 April, 09:40.

## Scene 1. Plan the year

Sunday 27 December 2026, 10:00. Starts as Imtiaz Rahim.

1. `/office/sources`: sees 7 new files. Selects **Check the lessons**.
2. `/office/extraction`: accepts the first two suggestions, compares the third with the scan and accepts 13 periods, then selects **Approve 157 lessons**. *Shows: "157 lessons approved" and a link to the calendar.*
3. `/office/calendar`: sees 174 teaching days. Selects **Approve calendar**.
4. `/office/plan`: selects **Build the plan**. The five steps run. *Shows: "No clashes found".*
5. Opens Class 5, sees 942 planned and 102 reserve periods. Selects **Publish plan**. *Shows: "Plan published".*
6. Switch to Tuli, `/student/calendar`. *Shows: her whole year.*

## Scene 2. A normal school day

Monday 12 April, 09:40. Starts as Tuli.

1. `/student`: Mathematics, "Adding like fractions", starts in 5 minutes. Selects **Join class**. Clock: 09:45.
2. `/student/class`: raises a hand and answers the quick check.
3. Switch to Farhana, `/teacher/class`: sees 22 of 24 students present and Tuli's raised hand. Selects **Finish lesson**, then **Done**. Clock: 10:25.
4. Switch to Tuli, `/student`: Mathematics shows Done. Marks the homework as done.
5. `/student/lesson?id=L0320`: plays the recording.
6. Switch to Salma, `/guardian`. *Shows: Tuli attended Mathematics and finished her homework.*

## Scene 3. The teacher is sick

Thursday 15 April, 07:20. Starts as Farhana.

1. `/teacher/absence`: 15 and 18 April are chosen. Selects **Report absence**.
2. The six periods are checked one by one. *Shows: four covered; Class 5 not covered on both days.*
3. Switch to Tuli, `/student`. *Shows: Mathematics at 10:30 is "Not held", with "The new time will show here."*
4. Switch to Imtiaz, `/office/progress`. *Shows: Class 5 Mathematics is At risk.*

## Scene 4. Three lessons left, one period

Monday 19 April, 08:15. Starts as Farhana.

1. `/teacher`: the top item says Class 5 needs a catch-up plan. Selects **Choose a plan**.
2. `/teacher/catch-up`: compares the three plans. Selects **Choose this plan** on A. *Shows: "Sent to Imtiaz Rahim for approval".*
3. Switch to Imtiaz, `/office`: the plan is first in the queue. Reads the change list and selects **Approve**. *Shows: "Catch-up plan approved".*
4. Switch to Tuli, `/student/calendar`. *Shows: Mixed numbers on 19 April, Fraction word problems on 20 April, revision on 21 April, and the test on Thursday 22 April at 10:30. The ribbon ticks move.*
5. Switch to Salma, `/guardian/messages`. *Shows: an SMS about the moved test.*
6. Switch to Imtiaz, `/office/progress`. *Shows: Class 5 Mathematics is On time.*

## Scene 5. Prepare the test

Wednesday 21 April, 14:30. Starts as Farhana.

1. `/teacher/questions`: approves draft 1. On draft 2, corrects the answer from 2/3 to 3/4 and approves it. Approves drafts 3 and 4.
2. Selects **Send paper for approval**.
3. Switch to Shirin, `/exams/paper`: compares Tuli and Arman. *Shows: different questions, same topics and 20 marks each.*
4. Selects **Approve paper**. *Shows: "Locked until Thursday 22 April, 10:30".*

## Scene 6. Take the test

Thursday 22 April, 10:28. Starts as Tuli.

1. `/student`: the test starts at 10:30. Selects **Go to the test**.
2. `/student/exam`: reads the rules and selects **Start the test**. Clock: 10:30. Answers questions 1 to 3.
3. The presenter turns off the internet in the presenter's panel. *Shows: "No internet. Your answers are safe. Keep going."* Tuli answers question 4. The internet returns. *Shows: "Back online. All answers are saved."*
4. The presenter can select **Fill in Tuli's answers** to save time.
5. Selects **Finish the test**. Clock: 10:52. *Shows: "Test finished".*

## Scene 7. Mark and publish

Sunday 25 April, 15:00. Starts as Farhana.

1. `/teacher/marking`: 6 answers are left. Accepts the first three suggested marks.
2. On the fourth, reads a correct answer with a different method. Changes the mark from 1 to 4 and gives the reason "Different method, correct".
3. Accepts the last two. Selects **Send results for approval**.
4. Switch to Shirin, `/exams/results`: sees the class result, the weak skill Mixed numbers, and the one changed mark. Selects **Publish results**.
5. Switch to Tuli, `/student/results`. *Shows: 17 out of 20 when the demo answers were used, the teacher's comment, and practice on mixed numbers.* Answers one practice question.
6. Switch to Salma, `/guardian/results`. *Shows: the same marks and how to help at home.*

If the scene is opened directly, use Tuli's demo answers. If the presenter answered the test by hand, the objective score comes from those answers and the written score stays 7 out of 8.

## Scene 8. A sudden closure

Monday 26 April, 20:15. Starts as Imtiaz.

1. `/office/closure`: a notice closes schools on 28 and 29 April. 116 periods in 10 classes are affected.
2. Selects **Draft a new plan**. *Shows: 28 and 29 April turn red on the ribbon, and 12 Class 5 lessons get new dates.*
3. Reads the SMS in English and Bangla. Selects **Publish and tell everyone**.
4. Switch to Tuli, `/student`. *Shows: "No school on 28 and 29 April", and the updated calendar.*
5. Switch to Salma, `/guardian/messages`. *Shows: the closure SMS.*
6. Switch to Farhana, `/teacher/calendar`. *Shows: her changed periods, with a button to confirm them.*

## On any day

These also run from start to finish. `tests/walkthrough/real-school.spec.ts` follows them.

| Person | What they do | Who sees it |
|---|---|---|
| Farhana | Finishes a lesson as "Partly done", and chooses a new date in Catch-up | Imtiaz approves it. The calendars of Tuli and Salma change. |
| Farhana | Starts the next class and corrects the attendance | Salma sees that Tuli was absent |
| Farhana | Reports an absence for any school day | Imtiaz gets a message; the classes show the substitute |
| Tuli | Joins the next class, answers "Did you understand?" and does the homework | Salma |
| Tuli | Reports a concern in a class | Only Laila, who writes a note and closes it |
| Shirin | Gives Tuli a date for a missed test | Tuli, in Results and in the calendar |
| Imtiaz | Moves a lesson and locks its date | Everyone |
| Rashed | Accepts a child, asks for a missing paper, blocks an account | The new account is in the list. A blocked account cannot sign in. |
| Everyone with a calendar | Saves the year as a PDF | |

## Free exploration

People will click outside the script. These must also work at any time:

- Signing out and in as another person, or changing person, language or day in the presenter's panel
- Opening any item in any menu
- Browsing any month, class, teacher or lesson
- Going back with the browser button
