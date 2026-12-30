# Workflow (reference)

This is the approved workflow of the real system. The prototype shows it with fixed demo data. The scene names in brackets are the ones in `data/story.json`.

## Overview

```mermaid
flowchart TD
  A[1. Collect curriculum and holidays] --> B[2. Make the year plan]
  B --> C{3. Plan approved?}
  C -- no --> B
  C -- yes --> D[4. Publish the routine]
  D --> E[5. Live class]
  E --> F{6. Class held?}
  F -- no --> G[Catch up the lesson]
  G --> D
  F -- yes --> H{7. Topic finished?}
  H -- no, next lesson --> E
  H -- yes --> I[8. Online exam and first marking]
  I --> J[9. Check and approve marks]
  J --> K[10. Show results]
  K -- next topic --> E
```

## Part 1: Plan the year (scene `plan`)

| Step | Who | What happens |
|---|---|---|
| 1.1 | System | Checks official sites and downloads new files. Holiday notices: every day. Textbooks, lesson plans and routines: every day in December and January, then weekly. Marking rules: weekly. |
| 1.2 | System | Reads the documents into subjects, chapters and lessons, and flags anything unclear |
| 1.3 | Coordinator | Compares flagged items with the source page, corrects and approves |
| 1.4 | System | Counts the school days |
| 1.5 | Coordinator | Approves the calendar: one for Classes 1 to 5, another for Classes 6 to 10 |
| 1.6 | System | Builds the year plan and keeps about 10% of periods in reserve |
| 1.7 | System | Checks that no teacher, class or live link is booked twice |
| 1.8 | Coordinator | Approves the plan, or sends it back to 1.6 |
| 1.9 | System | Publishes the routine to students, teachers and guardians |

## Part 2: Daily class and catch-up (scenes `day`, `absent`, `catchup`, `closure`)

| Step | Who | What happens |
|---|---|---|
| 2.1 | System | Opens the class and sends a reminder |
| 2.2 | Teacher | Teaches live and gives homework |
| 2.3 | System | Records attendance and files the recording under the lesson |
| 2.4 | Teacher | Marks the lesson as done, partly done or missed |
| 2.5 | System | Adds a missed or partly done lesson to the backlog, with a deadline |
| 2.6 | System | Suggests ways to catch up |
| 2.7 | Teacher, then coordinator | Teacher chooses an option and the coordinator approves it |
| 2.8 | System | Updates the routine for everyone |

If a teacher reports absence before the class, the system first looks for a free, qualified substitute. Only lessons without a substitute go to 2.5.

If schools close at short notice, the system lists the affected classes, drafts a new plan and waits for approval.

## Part 3: Exam and results (scenes `paper`, `exam`, `results`)

| Step | Who | What happens |
|---|---|---|
| 3.1 | System | AI drafts questions from the approved lesson pages |
| 3.2 | Teacher | Corrects, approves or rejects them |
| 3.3 | System | Makes a different paper for each student, with the same topics, marks and difficulty |
| 3.4 | Exam controller | Approves the paper; it stays locked until the start time |
| 3.5 | Student | Answers online; work is saved every few seconds |
| 3.6 | System | Marks objective questions and suggests marks for written answers |
| 3.7 | Teacher | Confirms or changes each suggested mark |
| 3.8 | Exam controller | Approves the results |
| 3.9 | System | Shows results and gives practice on weak topics |
