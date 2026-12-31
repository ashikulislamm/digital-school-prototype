"use client";

import { DayList } from "@/components/school/day-list";
import { StatusLabel } from "@/components/school/status-label";
import { DeskPlanNotReady } from "@/components/shell/empty-state";
import { Updated } from "@/components/shell/updated";
import { ButtonLink } from "@/components/ui/button";
import { catchup, personas, timetable } from "@/lib/data";
import { dateOf, minutesUntil } from "@/lib/story/clock";
import { statusLabel } from "@/lib/story/office";
import { className, subjectName } from "@/lib/story/rows";
import { progressTable } from "@/lib/story/selectors";
import { answersLeft, draftsLeft, examController, testPrepared, testWhen } from "@/lib/story/exam";
import { useStory, type StoryState } from "@/lib/story/store";
import { toPlan } from "@/lib/story/backlog";
import { absenceRows, catchupReady, openTeacherClass, teacherChanges, teacherClasses, teacherRows } from "@/lib/story/teacher";
import { capital, listed, numberWord } from "@/lib/text/numbers";

const coordinator = personas.find((p) => p.id === "coordinator")?.name ?? "";

export function TeacherToday() {
  const story = useStory();
  if (story.planStatus !== "published") return <DeskPlanNotReady />;
  const task = mostUrgent(story);
  const rows = teacherRows(story);
  const progress = progressTable(story);
  return (
    <div className="flex flex-col gap-8">
      {task && (
        <section aria-labelledby="task">
          <h2 id="task" className="text-xl">{task.title}</h2>
          <p>{task.text}</p>
          {task.waiting && <p className="mt-2"><StatusLabel status="waiting" /></p>}
          <ButtonLink look={task.waiting ? "outline" : "solid"} href={task.href} className="mt-4 w-full tablet:w-auto tablet:min-w-60">{task.button}</ButtonLink>
        </section>
      )}
      <div className="grid gap-8 desk:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] laptop:gap-x-12">
        <section aria-labelledby="day">
          <h2 id="day" className="mb-2 text-lg">Classes today</h2>
          {rows.length > 0 ? (
            <DayList rows={rows} label="Classes today" breakAfter={timetable.breakAfterPeriod} />
          ) : (
            <p>No classes today. The calendar shows the next school day.</p>
          )}
        </section>
        <div className="flex flex-col gap-8">
          <section aria-labelledby="mine">
            <h2 id="mine" className="mb-2 text-lg">My classes</h2>
            <div className="mb-2 empty:hidden"><Updated place="teacher-today" texts={newStatus} /></div>
            <ul className="divide-y border-y bg-paper">
              {teacherClasses.map((id) => {
                const cell = progress.find((c) => c.classId === id && c.subjectId === catchup.subjectId);
                return (
                  <li key={id} className="flex min-h-tap items-center justify-between gap-3 px-3">
                    <span><span className="font-medium">{className(id)}</span> {subjectName(catchup.subjectId, "en")}</span>
                    {cell && <StatusLabel status={statusLabel[cell.status]} />}
                  </li>
                );
              })}
            </ul>
          </section>
          <section aria-labelledby="away">
            <h2 id="away" className="mb-2 text-lg">Absence</h2>
            <ButtonLink href="/teacher/absence" className="w-full">
              {comingAbsence(story).length > 0 ? "See who takes my classes" : "Report absence"}
            </ButtonLink>
          </section>
        </div>
      </div>
    </div>
  );
}

const status = `${className(catchup.classId)} has a new status.`;
const newStatus = { absence: status, catchup: status, closure: status };

interface Task {
  title: string;
  text: string;
  button: string;
  href: string;
  waiting?: boolean;
}
/** At most one thing at the top: what needs her first. */
function mostUrgent(s: StoryState): Task | null {
  const now = classTask(s, SOON);
  if (now) return now;
  if (teacherChanges(s).length > 0 && !s.changesConfirmed) {
    return {
      title: "Your calendar has changed", text: "Check the new dates and confirm them.",
      button: "See the changes", href: "/teacher/calendar",
    };
  }
  if (catchupReady(s) && s.catchupStatus === "needsChoice") {
    return {
      title: `${className(catchup.classId)} needs a catch-up plan`, text: catchupNeed,
      button: "Choose a plan", href: "/teacher/catch-up",
    };
  }
  if (s.catchupStatus === "waitingApproval") {
    return {
      title: `Your catch-up plan is with ${coordinator}`, text: "You can change it until it is approved.",
      button: "See my choice", href: "/teacher/catch-up", waiting: true,
    };
  }
  const [group] = toPlan(s);
  if (group) {
    const lessons = group.rows.length;
    return {
      title: `${className(group.classId)} needs a catch-up plan`, text: `${capital(numberWord(lessons))} ${lessons === 1 ? "lesson has" : "lessons have"} no new date.`,
      button: "Choose new dates", href: "/teacher/catch-up",
    };
  }
  return testTask(s) ?? absenceTask(s) ?? classTask(s, THIS_HOUR);
}

const SOON = 15;
const THIS_HOUR = 60;
/** The class that is on, or that starts within these minutes. */
function classTask(s: StoryState, within: number): Task | null {
  const row = openTeacherClass(s);
  if (!row) return null;
  const minutes = minutesUntil(s.now, row.start);
  const live = row.state === "now";
  if (!live && minutes > within) return null;
  return {
    title: `${className(row.classId)} ${subjectName(catchup.subjectId, "en")} ${live ? "is on now" : `starts in ${minutes} min`}`,
    text: row.lesson.title, button: live ? "Go to the class" : "Open the class", href: "/teacher/class",
  };
}

/** The questions before the test, and the written answers after it. */
function testTask(s: StoryState): Task | null {
  const approver = `${examController} approves`;
  if (testPrepared(s) && s.paperStatus === "draft") {
    const left = draftsLeft(s).length;
    return {
      title: s.comments.paper ? "The test paper was sent back" : left > 0 ? `${capital(numberWord(left))} new ${left === 1 ? "question needs" : "questions need"} your check` : "The test paper is ready to send",
      text: `The Fractions test is on ${testWhen(s)}.`, button: "Check the questions", href: "/teacher/questions",
    };
  }
  if (testPrepared(s) && s.paperStatus === "waitingApproval") {
    return { title: `The test paper is with ${examController}`, text: `${approver} it before the test.`, button: "See the questions", href: "/teacher/questions", waiting: true };
  }
  if (s.marksStatus === "waiting") {
    const left = answersLeft(s).length;
    return {
      title: s.comments.results ? "The results were sent back" : left > 0 ? `${capital(numberWord(left))} written ${left === 1 ? "answer is" : "answers are"} left to check` : "The results are ready to send",
      text: "Fractions topic test, Class 5.", button: "Check the answers", href: "/teacher/marking",
    };
  }
  if (s.marksStatus === "waitingApproval") {
    return { title: `The results are with ${examController}`, text: `${approver} them before the students see them.`, button: "See the marks", href: "/teacher/marking", waiting: true };
  }
  return null;
}

/** The periods of today and later that someone else takes, or nobody. */
const comingAbsence = (s: StoryState) => absenceRows(s).filter((r) => r.date >= dateOf(s.now));
function absenceTask(s: StoryState): Task | null {
  const rows = comingAbsence(s);
  if (rows.length === 0) return null;
  const covered = rows.filter((p) => p.result === "covered").length;
  const missed = [...new Set(rows.filter((p) => p.result === "missed").map((p) => p.className))];
  return {
    title: `${capital(numberWord(covered))} of ${numberWord(rows.length)} periods are covered`,
    text: missed.length > 0 ? `${listed(missed)} Mathematics has no free substitute. A catch-up plan follows when you are back.` : "Every class has a teacher.",
    button: "See each period", href: "/teacher/absence",
  };
}
const { lessonsLeft, normalPeriodsLeft } = catchup;
const catchupNeed = `${capital(numberWord(lessonsLeft.length))} lessons are left and there is ${numberWord(normalPeriodsLeft)} period before the test.`;
