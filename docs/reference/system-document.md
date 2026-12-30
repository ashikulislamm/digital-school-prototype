> Reference only. This describes the REAL system that will be built later. For the prototype, follow CLAUDE.md and docs/01 to docs/07 when they differ.

# Digital School Platform: architecture, features and requirements

29 December 2026 · 

## 1. Summary

The platform turns the official curriculum and holiday calendar into a full-year teaching plan. It then keeps that plan correct when classes are missed, holidays move or exams get close. AI agents do the routine work, and a named person approves anything that affects marks, published dates or a child’s record.

Five design decisions shape the rest of this document:

1. **Start from the official annual lesson plan.** The government already publishes one for Classes 1 to 5. The system adapts it to our days and teachers instead of inventing a plan.
2. **A rules engine builds the schedule, not an AI model.** Dates, clashes and period counts must be exact and repeatable. AI reads documents, drafts questions, suggests marks and explains options.
3. **Spread lessons by size, not equally by day.** A two-period lesson gets two periods. The total load is then spread evenly across the term.
4. **Hold back about 10% of periods as reserve.** Without reserve, the first sick day breaks the plan.
5. **Keep every plan as a version.** When a source changes, the system drafts a new version, shows the difference and waits for approval.

## 2. What the official sources give us

The data exists, but it is spread over several government sites as web pages linking to PDFs. None of the pages checked offers structured data, so automatic reading needs a human check.

| What we need | Where it is published | What it means for the system |
|---|---|---|
| Textbooks | [NCTB, Class 5, 2026](https://nctb.gov.bd/pages/static-pages/695b9a68c4774958d7b707a5): six core books per student, counting one of four religion books, with two download links each | Religion classes must run in parallel. Use the second link when the first fails. |
| Teacher’s guides | [NCTB, Class 5, 2026](https://nctb.gov.bd/pages/static-pages/69afb8d3a938e1f3ef6312d0): 11 guides, including health and arts | Some subjects have a guide but no textbook. |
| Annual lesson plan and weekly routine | [NAPE, 2026](https://nape.gov.bd/pages/static-pages/6922dfb1933eb65569e2382f), one PDF per class; [DPE, 2027](https://dpe.gov.bd/pages/files/6b2b780e1d92000e8aba5106), page dated 23 December 2026 | This is the starting plan. NCTB alone is not enough. |
| Marking rules, Classes 3 to 5 | [Ministry decision, 2026](https://www.dhakapost.com/education/428014): 30% continuous and 70% exam; guide-only subjects are 100% continuous | Marks need two parts, and some subjects have no exam. |
| Holidays, Class 6 and above | [Ministry of Education, 2027](https://shikshasangbad.com/secondary/30104/): 54 holidays besides weekly days off, plus fixed exam windows | Term exam dates are fixed inputs, not something the system chooses. |
| Holidays, primary | [Issued separately](https://www.24updatenews.com/article/169584) from the secondary list; 2027 primary list not found yet [TBC] | Class 5 and Class 6 need different calendars. |

**Calendars change after publication.** The 2027 secondary list was replaced within two days, on 23 December 2026. In 2026, a revised list issued on the evening of 18 February [closed schools from the next day](https://www.bssnews.net/bangla/news-flash/284531). Several religious holidays also depend on the moon. Re-planning is therefore a core feature, not an extra.

**Not yet checked:** the contents of the PDFs. The first technical task is to test how well the 2027 Class 5 lesson plan can be read, including any old Bangla fonts or scanned pages.

## 3. Users

| Role | What they do |
|---|---|
| Student | Sees the year calendar, joins classes, watches recordings, sits exams, sees results |
| Guardian | Gives consent, sees routine, attendance and results, receives alerts |
| Teacher | Sees the routine, teaches, marks lessons as done, reports absence, chooses a catch-up option, confirms marks |
| Class facilitator | Supports students in the room, if classes run in JAAGO centres [TBC] |
| Academic coordinator | Approves the curriculum, calendar, year plan, substitutes and extra classes |
| Exam controller | Approves questions and papers, publishes results, handles re-marking |
| Safeguarding focal person | Reviews reported concerns and controls access to sensitive recordings |
| System administrator | Manages accounts, roles, settings and integrations; has no right to change marks |

## 4. How it works, end to end

> Drawing in the live document: yearly cycle · 8 steps, 4 approvals

Every class ends as **done**, **partly done** or **missed**. That one status drives the re-planning loop, the exam scope and the progress reports.

For a step-by-step view of the system and each user, see Workflows.

## 5. Architecture

> Drawing in the live document: system architecture · portals, core services, supporting layers

All plans, marks and publishing go through the core services. If every AI agent is switched off, the school can still run: staff type in lessons and questions by hand, and scheduling works as normal.

### Suggested technology

| Part | Suggestion | Reason |
|---|---|---|
| Portals | Next.js, installable on a phone | Same as JAAGO Hub v2, so the team already knows it |
| Core application | NestJS, one application with separate modules | Simpler to run and secure than many small services |
| Database | PostgreSQL with row-level security | Strong rules on who can see which child |
| Planning engine | Python service with a constraint solver such as OR-Tools | Built for timetables; gives exact, repeatable answers |
| Document reading | Python worker with Bangla text recognition | Needed for scanned pages and old Bangla fonts |
| Background jobs | Redis with BullMQ | Handles source checks, recordings and alerts |
| Live video | One connector that can switch provider | Avoids lock-in; compare a paid service with self-hosted BigBlueButton |
| Recordings | Private file storage with short-life links | Files cannot be shared by copying a link |
| Hosting | Docker on a VPS, with separate test and live sites | The solver, OCR and job workers must run all the time, which cPanel hosting does not suit |

## 6. Features and requirements

**Must** is needed for the first live class. **Should** follows soon after. **Later** can wait.

### 6.1 Curriculum

| ID | Requirement | Priority |
|---|---|---|
| CUR-1 | Check official pages and download new or changed files: holiday notices daily; textbooks, lesson plans and routines daily in December and January, then weekly; marking rules weekly | Must |
| CUR-2 | Allow manual upload when a site is down or its layout changes | Must |
| CUR-3 | Turn Bangla and English PDFs into class, subject, chapter, lesson, page range and learning outcome | Must |
| CUR-4 | Show each extracted lesson beside its source page and flag doubtful items for approval | Must |
| CUR-5 | Keep every version and show what changed between versions | Must |
| CUR-6 | Support Bangla and English version classes, and all four religion books | Must |
| CUR-7 | Split the shared Class 9 and 10 books across the two years | Must |

### 6.2 Calendar

| ID | Requirement | Priority |
|---|---|---|
| CAL-1 | Keep separate calendars for primary and for Class 6 and above | Must |
| CAL-2 | Record weekly days off, holidays, vacations, exam days and emergency closures | Must |
| CAL-3 | Mark moon-dependent dates as provisional until confirmed | Must |
| CAL-4 | Count school days and teachable periods by class, term and month | Must |
| CAL-5 | When a date changes, list the affected classes and draft a new plan | Must |
| CAL-6 | Close all or selected centres at short notice, for example for flood or heat | Should |

### 6.3 Planning and routine

| ID | Requirement | Priority |
|---|---|---|
| PLN-1 | Build the year plan from lessons, weekly routine, school days and teacher hours | Must |
| PLN-2 | Never double-book a teacher, class or live link | Must |
| PLN-3 | Run religion classes, Class 9 and 10 groups and optional subjects in parallel | Must |
| PLN-4 | Hold reserve periods in every term | Must |
| PLN-5 | Let coordinators move and lock items; the engine never moves a locked item | Must |
| PLN-6 | Show whether each subject is on time, at risk or behind | Must |
| PLN-7 | Preview the effect of a change before applying it | Should |

### 6.4 Teacher absence and catch-up

| ID | Requirement | Priority |
|---|---|---|
| REC-1 | Let a teacher report absence by phone in under a minute | Must |
| REC-2 | Read approved leave from JAAGO Hub, without the medical reason | Should |
| REC-3 | Find a free, qualified substitute and send a request | Must |
| REC-4 | Put every missed or partly done lesson in a backlog with a deadline | Must |
| REC-5 | Offer ranked catch-up options and show the effect of each | Must |
| REC-6 | Warn early, while there is still time to recover | Must |

### 6.5 Live classes and recordings

| ID | Requirement | Priority |
|---|---|---|
| LIV-1 | Create class links from the routine; only enrolled students can enter | Must |
| LIV-2 | Record attendance automatically; the teacher can correct it | Must |
| LIV-3 | Record the teacher and shared screen, not children’s cameras | Must |
| LIV-4 | File each recording under its lesson, in a small size for slow internet | Must |
| LIV-5 | Attach notes, homework and the textbook page to each lesson | Should |
| LIV-6 | Add Bangla captions and a short lesson summary, checked by the teacher | Later |

### 6.6 Exams, marks and results

| ID | Requirement | Priority |
|---|---|---|
| EXM-1 | Open a topic test only when its lessons are marked as done | Must |
| EXM-2 | Give each student a different set with the same topics, marks and difficulty | Must |
| EXM-3 | Save answers every few seconds and resume after a lost connection | Must |
| EXM-4 | Mark objective questions at once; send written answers to a teacher | Must |
| EXM-5 | Record continuous and exam marks separately, using the official split | Must |
| EXM-6 | Offer make-up exams, extra time and re-marking on request | Must |
| EXM-7 | Accept a photo of a handwritten answer | Should |
| EXM-8 | Suggest practice for each student’s weak topics | Should |

### 6.7 Portals and alerts

| ID | Requirement | Priority |
|---|---|---|
| POR-1 | Show the full year to students and teachers: routine, curriculum, holidays, exams and days off | Must |
| POR-2 | Show today’s classes first, with a large join button | Must |
| POR-3 | Highlight changes and require teachers to confirm them | Must |
| POR-4 | Send SMS to guardians for closures, moved exams and repeated absence | Must |
| POR-5 | Work in Bangla and English on low-cost phones | Must |
| POR-6 | Export the calendar as PDF and to phone calendars | Should |

### 6.8 Management

| ID | Requirement | Priority |
|---|---|---|
| MGT-1 | Give coordinators one approval queue for plans, questions, results and changes | Must |
| MGT-2 | Show progress, attendance, backlog and results by class, subject and centre | Must |
| MGT-3 | Manage admission, sections, promotion and transfer | Must |
| MGT-4 | Report learning outcomes, not only marks, for MEAL and donors, without naming children | Should |

## 7. Planning engine

### 7.1 Counting the days

On the 2027 secondary calendar, 365 days shrink to about 174 teaching days before the annual exam, and 157 after reserve. The primary figures will differ once that calendar is loaded.

| Step | Days removed | Days left |
|---|---|---|
| Calendar year 2027 |  | 365 |
| Fridays and Saturdays | 105 | 260 |
| Holidays on other days | 54 | 206 |
| Half-yearly and annual exam days | 24 | 182 |
| School days after the annual exam | 8 | 174 |
| Reserve, about 10% | 17 | 157 |

This is our own count from the [revised 2027 list](https://shikshasangbad.com/secondary/30104/). It assumes no single-day holiday falls inside the exam periods or between the annual exam and winter vacation.

### 7.2 Spreading the curriculum

1. Take each lesson’s size in periods from the official annual plan. If it is missing, the teacher sets it.
2. Take each subject’s weekly periods from the official routine.
3. Split lessons by term, keeping the official order and term limits.
4. Spread the load evenly, with lighter days just before and after long holidays.
5. Add a revision period and a topic test at the end of each unit.
6. Place reserve periods across the term, not all at the end.
7. Check for clashes, then send the plan for approval.

### 7.3 Seeing trouble early

Every night the engine works out the slack for each class and subject:

```latex
\text{slack} = \text{periods left before the exam} - \text{periods still needed}
```

| Status | Condition | Action |
|---|---|---|
| On time | Slack covers the planned reserve | None |
| At risk | Slack is positive but below the planned reserve | Tell the teacher and suggest a fix |
| Behind | Slack is zero or negative | Tell the coordinator; a catch-up choice is required |

### 7.4 When a teacher is unavailable

The engine tries these in order and stops at the first one that works:

1. **Substitute.** A free, qualified teacher takes the class, so no lesson is lost.
2. **Swap.** Another subject uses the slot today and gives one back later.
3. **Reserve period.** The lesson moves to the next reserve slot.
4. **Extra class.** A short added class, within the daily limit and with guardians told in advance.
5. **Combine lessons.** Two small, related lessons share one period, if the teacher agrees.
6. **Recorded lesson.** Students watch a recording, then get a short live question session and a quick check.
7. **Move the topic test**, or remove the untaught lesson from it. Fixed term exams do not move.

### 7.5 Example: three lessons left, one working day

The class has one normal period left but needs three, so it is two short. The system shows the teacher three workable plans:

| Plan | What happens | Best when | Approval |
|---|---|---|---|
| A. Move the test | Teach the three lessons at normal pace and hold the topic test two or more school days later | It is a topic test, which can move | Coordinator |
| B. Swap and record | Teach two lessons live, one in a period swapped with another subject; give the third as a recording with a live question session | The exam date is fixed | Teacher, the other teacher and coordinator |
| C. Reduce the scope | Teach the most important lesson, take the other two out of this exam and teach them next term | No swap or extra class is possible | Coordinator and exam controller |

The system recommends one plan and gives the reason in plain language. The teacher can choose another or propose their own.

### 7.6 Rules the engine can never break

- An exam never includes a lesson the class has not been taught.
- A teacher or class is never in two places at once.
- No class is placed on a holiday without coordinator approval.
- A class never has more than two periods of one subject in a day [TBC], or more than one test.
- Government exam windows stay fixed. For Class 6 and above, moving an exam date [needs prior permission](https://shikshasangbad.com/secondary/30104/) from the Directorate of Secondary and Higher Education.
- A dropped lesson is never hidden. It stays in the backlog until someone signs it off.

### 7.7 Plans for Class 1 to 10

One engine plans the whole school, but each class has its own calendar, weekly periods, subjects and exam dates. The figures below use five school days a week and 40-minute periods.

| Class | Periods a day | Periods a week | Planned periods a year | Calendar | What is special |
|---|---|---|---|---|---|
| 1 and 2 | 4 | 20 | 628 | Primary | Half of the marks come from class work; short, activity-based lessons |
| 3 to 5 | 6 | 30 | 942 | Primary | 30% class work and 70% exam |
| 6 to 8 | 6 | 30 | 942 | Secondary | Ten subjects or papers; one optional subject |
| 9 | 7 | 35 | 1,099 | Secondary | Science, Humanities and Business groups; first year of two-year books |
| 10 | 7 | 35 | 938 | Secondary | Teaching stops on 12 October 2027, before the selection exam |

Planned periods leave out the 10% reserve. Classes 1 to 9 use 157 teaching days, and Class 10 uses about 134. Classes 1 to 5 will change once the 2027 primary calendar is loaded.

Sources: [2026 primary routine](https://www.prothomalo.com/education/9s1blz2fx1), [Classes 6 to 10 subjects and periods](https://bangla.bdnews24.com/bangladesh/0a52ba8a30d9), which follow the [NCTB structure of January 2025](https://nctb.gov.bd/pages/notices/6922e919dbfbab28ce0abfac), and the [2027 secondary calendar](https://shikshasangbad.com/secondary/30104/). A new marking framework for Classes 6 to 9 [starts in 2027](https://suprobhat.com/%E0%A7%A8%E0%A7%A6%E0%A7%A8%E0%A7%AD-%E0%A6%B8%E0%A6%BE%E0%A6%B2%E0%A7%87-%E0%A6%B7%E0%A6%B7%E0%A7%8D%E0%A6%A0-%E0%A6%A5%E0%A7%87%E0%A6%95%E0%A7%87-%E0%A6%A8%E0%A6%AC%E0%A6%AE-%E0%A6%B6%E0%A7%8D/), but its details were not published when last reported [TBC].

#### Classes 1 to 5

Each cell shows periods a week, with planned periods a year in brackets.

| Subject | Class 1 and 2 (proposed) | Class 3 | Class 4 | Class 5 |
|---|---|---|---|---|
| Bangla | 5 (157) | 5 (157) | 5 (157) | 5 (157) |
| English | 4 (126) | 5 (157) | 5 (157) | 5 (157) |
| Mathematics | 5 (157) | 5 (157) | 5 (157) | 5 (157) |
| Science | 2 (63), joint with the next row | 4 (126) | 4 (126) | 4 (126) |
| Bangladesh and Global Studies | Joint with Science | 3 (94) | 3 (94) | 3 (94) |
| Religion | 2 (63) | 3 (94) | 3 (94) | 3 (94) |
| Arts | 1 (31) | 2 (63) | 2 (63) | 2 (63) |
| Health | 1 (31) | [TBC] | 2 (63) | 1 (31) |
| Reading and writing practice | Within Bangla | 1 (31) | 1 (31) | 1 (31) |
| Still open | 0 | 2 (63) | 0 | 1 (31) |
| **Total a week** | **20** | **30** | **30** | **30** |

The subject split for Classes 1 and 2 is our proposal, because the pages checked give only their four periods a day.

#### Classes 6 to 8

| Subject | Periods a week | Planned a year |
|---|---|---|
| Bangla, first paper | 3 | 94 |
| Bangla, second paper | 2 | 63 |
| English, first paper | 4 | 126 |
| English, second paper | 2 | 63 |
| Mathematics | 5 | 157 |
| Science | 5 | 157 |
| Bangladesh and Global Studies | 3 | 94 |
| Religion | 3 | 94 |
| ICT | 2 | 63 |
| One optional subject | 1 | 31 |
| **Total** | **30** | **942** |

**New books in 2027.** [Class 4 and Class 6 each gain two books](https://bayanno.com/posts/306919) that students must pass, and no period counts were given. Both routines are already full, so the coordinator must choose which periods to share [TBC].

#### Classes 9 and 10

| Subject | Periods a week | Class 9 a year | Class 10 a year |
|---|---|---|---|
| Bangla, first paper | 3 | 94 | 80 |
| Bangla, second paper | 2 | 63 | 54 |
| English, first paper | 4 | 126 | 107 |
| English, second paper | 2 | 63 | 54 |
| Mathematics | 5 | 157 | 134 |
| Religion | 2 | 63 | 54 |
| ICT | 1 | 31 | 27 |
| Career education and physical education, shared | 1 | 31 | 27 |
| Four group subjects, 3 periods each | 12 | 377 | 322 |
| One optional subject | 3 | 94 | 80 |
| **Total** | **35** | **1,099** | **938** |

- **Two-year books.** Class 9 and 10 share the same books. Plan about 54% of each book in Class 9 and 46% in Class 10, in line with the periods available.
- **Groups.** Science, Humanities and Business subjects run at the same time, each with its own teacher and live link.
- **Two Class 10 batches.** SSC 2027 candidates need revision until their exam [starts on 14 March 2027](https://www.redtimes.com.bd/education/53994/). The new Class 10 studies for SSC 2028, whose date is still [TBC]. The system keeps them as separate batches.

#### Where six periods a day does not fit

| Class | Official | With six a day | Suggestion |
|---|---|---|---|
| 1 and 2 | 4 a day | 2 too many | Keep four taught periods; use the rest for reading, play or an early finish |
| 3 to 8 | 6 a day | Fits | Use six |
| 9 and 10 | 7 a day | 5 short each week, about 157 a year in Class 9 | Add a seventh 40-minute period |

#### From subject to chapter

Every class uses the same method. Set aside one revision and one test period per chapter, then share the rest by chapter size:

```latex
\text{chapter periods} = \frac{\text{chapter pages}}{\text{total pages}} \times \text{teaching periods}
```

Page count is only the fallback. The official lesson plan comes first for Classes 1 to 5. For Classes 6 to 10 we found no official year-long lesson plan, so subject teachers should check each chapter’s weight before approval.

#### Teachers needed

With one section per class, the school runs 290 periods a week. Running all three groups separately in Classes 9 and 10 adds up to 60 more. At 25 periods a week per teacher (assumed), that needs at least 14 full-time teachers, before extra religion groups and absence cover.

## 8. Exams and marking

### 8.1 Different sets, equal difficulty

Fully random questions would give some students an easier paper. Each exam therefore starts from a **blueprint** that fixes the topics, question types, marks and difficulty. The system then fills each place with a different approved question for each student and shuffles the order.

1. AI drafts questions from the approved lesson pages.
2. A teacher edits and approves them into the question bank.
3. The coordinator sets the blueprint. For Classes 3 to 5, [at least 30% of questions](https://www.dhakapost.com/education/428014) must come from textbook exercises.
4. The system builds a set for each student and saves exactly what each one received.
5. After the exam, questions that nearly everyone got right or wrong are flagged for review.

The bank should hold at least five approved questions for every place in the blueprint (proposed target). With fewer, students will see many of the same questions.

### 8.2 Who marks what

| Answer type | First mark | Final mark |
|---|---|---|
| Multiple choice, matching, true or false, number | System, at once | System; a teacher can correct it |
| Fill in the blank, one-line answer | System, allowing for spelling variations | Teacher checks doubtful answers |
| Short and long written answers | AI suggests a mark with reasons, using the marking guide | Teacher always confirms |
| Handwritten photo, drawing, oral | None | Teacher |
| Continuous assessment | Attendance and homework data shown as evidence | Teacher |

Results are published only after the exam controller approves them. Any later change needs a reason and stays in the audit log.

### 8.3 Fair exams for children

- Use different sets, time limits and similarity checks. Do not use webcam or face monitoring on children.
- Hold term exams in a supervised room where possible. Use home tests for practice and topic checks.
- Give a make-up exam when the internet, power or device fails.

## 9. AI agents and human control

| Agent | What it does | Who approves | If it is unsure or fails |
|---|---|---|---|
| Curriculum agent | Finds new documents and extracts lessons | Academic coordinator | Shows the source page for manual entry |
| Calendar agent | Reads holiday notices and compares them with the current calendar | Academic coordinator | Keeps the current calendar and raises an alert |
| Planning assistant | Explains the engine’s plans and catch-up options in plain language | Teacher or coordinator | Shows the engine’s options without the explanation |
| Question agent | Drafts questions, answers and marking guides | Teacher | Teacher writes the questions |
| Marking agent | Suggests marks and feedback for written answers | Teacher | Sends the answer to the teacher unmarked |
| Learning support agent | Spots weak topics and suggests practice | Teacher | No suggestion is shown |
| Operations agent | Watches for failed jobs, missing recordings and unread alerts | System administrator | Standard system alerts still run |

Rules for every agent:

- It can propose, never publish, delete or change a mark.
- It works only from approved sources and shows which page it used.
- It never receives a child’s name, photo or contact details. It sees a code instead.
- It never chats privately with a student in the first release.
- Every suggestion, approval and rejection is logged, so accuracy can be measured.
- Each agent has an off switch and a monthly spending limit.

Some actions need no approval: reminders, attendance capture, marking of objective questions, nightly slack checks and filing recordings.

## 10. Core data

| Area | Main records | Rule that keeps it consistent |
|---|---|---|
| People | student, guardian, teacher, enrolment, consent | No account is active without guardian consent |
| Curriculum | source document, subject, unit, lesson, outcome | Each lesson links to its source page and version |
| Calendar | academic year, term, day type, closure | One approved calendar per school level |
| Plan | plan version, period, teacher assignment, reserve | Only one plan version is live per class |
| Delivery | class session, lesson status, attendance, recording | The planned and actual date are both kept |
| Recovery | absence, backlog item, catch-up option, decision | Every missed lesson has an owner and deadline |
| Exams | question, blueprint, exam, student set, answer | A student’s set is frozen once the exam starts |
| Results | mark, adjustment, result, report card | Marks are corrected by a new entry, never overwritten |
| Control | approval, alert, audit entry | Audit entries cannot be edited or deleted |

## 11. Safeguarding, security and quality

### Child safeguarding and privacy

- Collect guardian consent before creating a student account. Legal guides to the [Personal Data Protection Act 2026](https://trw.co/bangladesh-data-protection-law-2026/) say section 9 requires it; JAAGO’s legal adviser should confirm the details.
- Ask for class recording consent separately, and allow a guardian to refuse.
- Allow no private one-to-one video or chat between an adult and a child. A second adult can enter any class.
- Keep a report button in every class and send reports to the safeguarding focal person.
- Keep recordings inside the platform, with no public links, and delete them after an agreed period [TBC].
- Keep annual exam scripts for at least one year, as the [2027 secondary notice](https://shikshasangbad.com/secondary/30104/) requires.

### Security

- Each role sees only the children and classes it is responsible for.
- Staff sign in with two steps. Young students use a simple login managed by the guardian or centre.
- Exam papers stay locked until the start time.
- Data is encrypted, backed up daily and restored in a test every term.

### Quality targets (proposed)

| Need | Target |
|---|---|
| Availability in school hours | 99.5% |
| Portal page on a 3G phone | Opens within 4 seconds |
| Exam answers lost after a dropped connection | None that were already saved |
| Re-plan for one class after a change | Under 1 minute |
| Recording ready to watch | Within 2 hours of class |
| Accessibility | Large text, screen reader support, captions when available |

## 12. Delivery phases

Use the 2027 school year as a pilot with Class 5 in two subjects, and plan the launch for Classes 1 to 10 for the 2028 school year. After the pilot, open Classes 3 to 5 first, then 6 to 8, then 9 and 10. Classes 1 and 2 come last, because the youngest children gain least from live online lessons. The 2027 year starts on 1 January, too soon for a full launch.

| Phase | What is built | Ready to move on when |
|---|---|---|
| 0. Prove the data | Read the 2027 Class 5 lesson plan and routine; load the primary calendar; test live video | A coordinator confirms at least 95% of lessons in two subjects were read correctly |
| 1. Plan | Curriculum, calendar, planning engine, year calendar for students and teachers | A full plan for the pilot class is approved with no clashes |
| 2. Teach | Live classes, recordings, attendance, teacher absence, catch-up | One month of classes runs and every missed lesson is recovered or signed off |
| 3. Examine | Question bank, student sets, marking, results, guardian view | One topic test and one term exam finish with teacher-confirmed marks |
| 4. Extend | All classes from 1 to 10, AI marking suggestions, weak-topic practice, captions, MEAL reports | AI marks agree with teachers closely enough to save time [threshold TBC] |

## 13. Risks and decisions needed

### Main risks

| Risk | How the design handles it |
|---|---|
| Government sites change layout, or PDFs are hard to read | Manual upload, source-page check, alert when a page stops working |
| Holidays move at short notice | Provisional dates, fast re-planning, SMS to guardians |
| AI writes a wrong question or suggests a wrong mark | Teacher approval, source page shown, accuracy tracked |
| Students have weak internet or share a phone | Small recordings, saved exam answers, make-up exams, centre access |
| Teachers see the system as extra work | One-tap lesson status, ready-made catch-up options, few forms |
| Catch-up overloads children | Daily limits that the engine cannot break |
| Recording storage grows quickly | About 1.4 TB a year for one section of every class, before deletion |

The storage figure is an estimate: 290 periods of 40 minutes a week over 157 school days, at about 500 kbps.

### Decisions needed before building

| Decision | Suggested answer |
|---|---|
| Do students join from JAAGO centres, from home, or both? This affects devices, exam supervision and login. | Centres first, home access for recordings and practice |
| Which class and subjects go first? | Class 5, Mathematics and English |
| Are platform results official school results or internal ones? | Internal during the pilot |
| Which live video service do we use? | Test one paid service and BigBlueButton in phase 0 |
| Who approves plans, questions and results? | Name one person and one backup for each [TBC] |
| What are the daily limits for periods and extra classes? | Follow the official routine, plus one extra class at most |
| How long do we keep recordings? | Until the end of the school year, subject to legal advice |
| May we show NCTB book pages inside the platform? | Link to the official files until permission is confirmed |
| Do Classes 9 and 10 get a seventh daily period? | Yes. Six a day leaves them 5 periods short every week. |
| How many sections does each class have, and which groups run in Classes 9 and 10? | Needed to work out teachers and live rooms [TBC] |
