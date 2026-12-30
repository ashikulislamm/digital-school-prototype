# 01. Product brief

## What this prototype must prove

A person watching the demo should understand, without reading a document, that:

1. The system builds the whole school year from official files, and a person approves it.
2. A missed class is never forgotten. The system offers clear ways to catch up.
3. Each student gets a different but equal test, and a teacher has the final say on written answers.
4. Students, teachers and guardians always see the same, current calendar.

## Who will see it

JAAGO management, teachers, the Digital School team and possible partners. Most will watch it on a projector or laptop. Some will try the student side on a phone.

## People in the demo

Details are in `data/personas.json`. All are fictional.

| Person | Role | Main device | Wants to know |
|---|---|---|---|
| Tuli Akter | Student, Class 5 | Phone | What do I do now? |
| Salma Khatun | Guardian, Tuli's mother | Phone | Is my child in class and doing well? |
| Farhana Kabir | Mathematics teacher | Laptop | What do I teach next, and what needs me? |
| Imtiaz Rahim | Academic coordinator | Laptop | Is every class on plan, and what must I approve? |
| Shirin Sultana | Exam controller | Laptop | Are the paper and results fair and ready? |

## In scope

- Eight connected scenes, from planning the year to a sudden closure
- 30 screens for five people, plus the start page
- One shared demo state, a demo clock and a presenter's panel
- English everywhere; Bangla for student and guardian screens
- Classes 1 to 10 in calendars, routines and progress. Class 5 has full lesson detail.

## Out of scope

- Real accounts, passwords, permissions and security
- Database, server, integrations, real AI, video calls, SMS or email
- Real scheduling, real date calculations or real marking of written answers
- Admission, fees, payroll, sections, promotion and system administration
- Official NCTB text. Lesson and question text in `data/` was written for this demo.

## Words to use

Use the same word everywhere in the interface.

| Say | Do not say |
|---|---|
| Lesson | Module, content item |
| Period (a 40-minute slot in the routine) | Slot, session |
| Routine (weekly) and calendar (whole year) | Timetable, scheduler |
| Topic test | Quiz, assessment |
| Catch-up plan | Remediation, recovery workflow |
| Reserve period | Buffer |
| Guardian | Parent, user |
| Approve, Send back | Submit, Reject |
| Suggested by AI | Magic, smart, copilot |
| Not held | Failed, cancelled by system |

## Things to be honest about on screen

- Every screen shows "Demo data".
- Anything drafted or suggested by AI is labelled "Suggested by AI" and shows who must check it.
- The demo calendar comes from news reports of the 2027 secondary list. It is not an official calendar, and the primary list is not loaded yet. The calendar screen says "Demo calendar".
