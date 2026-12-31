# 01. Product brief

## What this prototype must prove

A person watching the demo should understand, without reading a document, that:

1. The system builds the whole school year from official files, and a person approves it.
2. A missed class is never forgotten. The system offers clear ways to catch up.
3. Each student gets a different but equal test, and a teacher has the final say on written answers.
4. Students, teachers and guardians always see the same, current calendar.

It must feel like the real product. People sign in, look around on any day and use the normal actions. Only the data and the server are missing.

## Who will see it

JAAGO management, teachers, the Digital School team and possible partners. Most will watch it on a projector or laptop. Some will try the student side on a phone.

Every screen must work well on every device: phone, tablet, laptop, large desktop and projector. "Main device" below says where a person will most often use it, not the only place it works.

## People in the demo

Details are in `data/personas.json`. All are fictional.

| Person | Role | Main device | Wants to know |
|---|---|---|---|
| Tuli Akter | Student, Class 5 | Phone | What do I do now? |
| Salma Khatun | Guardian, Tuli's mother | Phone | Is my child in class and doing well? |
| Farhana Kabir | Mathematics teacher | Laptop | What do I teach next, and what needs me? |
| Imtiaz Rahim | Academic coordinator | Laptop | Is every class on plan, and what must I approve? |
| Shirin Sultana | Exam controller | Laptop | Are the paper and results fair and ready? |
| Rashed Mahmud | System administrator | Laptop | Who joins the school, and who can sign in? |
| Laila Arzu | Safeguarding focal person | Laptop | Is every child safe, and is every report followed up? |

## In scope

- Eight connected scenes, from planning the year to a sudden closure
- 35 screens for seven people, plus the sign-in page
- Normal actions on any day: an absence, a class, a lesson that was not finished, a test that a student missed, a report of a concern
- Admission during the year and a list of accounts
- One shared state, a clock that follows the story and a presenter's panel that opens with the H key
- English everywhere; Bangla for student and guardian screens
- Classes 1 to 10 with a date for every lesson of the year. The student and guardian screens, marks and test papers are only for Class 5. The topics of the other nine classes are made up and are not the official syllabus.

## Out of scope

- Real accounts, passwords, permissions and security. The sign-in page has ready-made accounts and takes no typing.
- Database, server, integrations, real AI, video calls, SMS or email
- A general scheduler or real marking of written answers. New dates follow a few simple rules.
- Fees, payroll, sections, promotion and system settings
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

- Every screen and every printed page shows "Prototype". The sign-in page says that all people and data are made up.
- Anything drafted or suggested by AI is labelled "Suggested by AI" and shows who must check it.
- The demo calendar comes from news reports of the 2027 secondary list. It is not an official calendar, and the primary list is not loaded yet. The coordinator's calendar says "This is not the official calendar for 2027."
