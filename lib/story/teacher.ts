import type { ChangeRow } from "@/components/school/change-list";
import type { DayListRow } from "@/components/school/day-list";
import type { RoutineCell } from "@/components/school/routine-grid";
import type { RibbonMark } from "@/components/school/year-ribbon";
import { catchup, closure, timetable } from "@/lib/data";
import { addDays, formatDay, weekdayOf } from "@/lib/text/dates";
import type { IsoDate, Lesson, LessonMove, PlannedLesson, Slot } from "@/lib/types";
import { coverAt, coverPeriods, findCover, STORY_DATES, TEACHER } from "./away";
import { classLog } from "./classes";
import { dateOf } from "./clock";
import { CLASS5, classViews, forGroup, lessonOf, lessonsOf } from "./lessons";
import { movesBetween } from "./replan";
import { changeRows, className, planMoves, reserveUsed, subjectMark, teacherName, testMarks } from "./rows";
import { class5Plan, classDay, closedPlan, openPlan, planOf, publishedPlan, routineForTeacher, startOf, yearDays, type PeriodState } from "./selectors";
import type { StoryState } from "./store";

/** Farhana's days, weeks and changes. */

const own = routineForTeacher(TEACHER);
const MATHS = catchup.subjectId;

/** Class 4, Class 5 and Class 6. */
export const teacherClasses = [...new Set(own.map((e) => e.classId))].sort();

export interface TeacherPeriod extends Slot {
  classId: string;
  start: string;
  state: PeriodState;
  lesson: Lesson;
  movedFrom?: Slot;
  /** The teacher who takes this class while Farhana is away. */
  substitute?: string;
}
/** Farhana's periods on one date, from the live plans. Empty until they are published, and on days without school. */
export const teacherDay = (s: StoryState, date: IsoDate = dateOf(s.now)): TeacherPeriod[] =>
  teacherClasses
    .flatMap((classId) => classDay(s, classId, date)
      .filter((row) => row.lesson.subjectId === MATHS)
      .map((row): TeacherPeriod => ({
        date, period: row.period, classId, start: row.start, state: row.state, lesson: row.lesson,
        movedFrom: row.notHeld ? undefined : row.movedFrom,
        substitute: teacherName(coverAt(s, { ...row, classId })?.substituteId ?? undefined),
      })))
    .sort((a, b) => a.period - b.period);

/** The class that Farhana can open: the one that is on, or the next one of today. Tests run without a class. */
export const openTeacherClass = (s: StoryState): TeacherPeriod | undefined =>
  teacherDay(s).find((r) => (r.state === "now" || r.state === "later") && !r.substitute && r.lesson.kind !== "test" && r.lesson.kind !== "reserve");
/** The class of today that was finished last on screen. */
export const lastFinished = (s: StoryState): TeacherPeriod | undefined =>
  teacherDay(s).filter((r) => classLog(s, r)?.status === "done").at(-1);

export function teacherRows(s: StoryState, date?: IsoDate): DayListRow[] {
  return teacherDay(s, date).map((row) => ({
    id: `${row.classId}-${row.date}-${row.period}`,
    period: row.period,
    start: row.start,
    mark: subjectMark(MATHS),
    subject: className(row.classId),
    title: row.lesson.kind === "reserve" ? undefined : row.lesson.title,
    state: row.lesson.kind === "reserve" ? "reserve" : row.state === "later" && row.movedFrom ? "moved" : row.state,
    movedFrom: row.movedFrom && formatDay(row.movedFrom.date),
    note: row.substitute ? `${row.substitute} takes this class.` : coverAt(s, row)?.result === "missed" ? "No substitute was free." : undefined,
  }));
}

/* Week */

const FIRST_WEEK = "2027-01-03";
/** Sunday to Thursday of the week with this date. */
export function schoolWeek(date: IsoDate): IsoDate[] {
  const sunday = addDays(date, -weekdayOf(date));
  const start = sunday < FIRST_WEEK ? FIRST_WEEK : sunday;
  return [0, 1, 2, 3, 4].map((step) => addDays(start, step));
}
const firstPlan = new Map(teacherClasses.flatMap((id) => lessonsOf(id)).filter((l) => l.subjectId === MATHS).map((l) => [`${l.date}-${l.period}`, l.title]));

/** The week as a routine. A changed period also shows what was there in the first plan. */
export function teacherWeekCells(s: StoryState, dates: IsoDate[]): RoutineCell[] {
  const open = new Set(yearDays(s, "teacher").filter((d) => d.type === "school").map((d) => d.date));
  return dates.filter((date) => open.has(date)).flatMap((date) => {
    const rows = teacherDay(s, date);
    return timetable.periodTimes.flatMap(({ period }): RoutineCell[] => {
      const row = rows.find((r) => r.period === period);
      const before = firstPlan.get(`${date}-${period}`);
      if (!row) return before ? [{ day: date, period, was: before, lines: [{ id: "free", title: "Free" }] }] : [];
      const now = row.state === "notHeld" ? "Not held" : row.lesson.title;
      const detail = row.substitute ? `Taken by ${row.substitute}` : now;
      return [{
        day: date,
        period,
        lines: [{ id: row.classId, title: className(row.classId), detail }],
        was: now !== before ? (before ?? "Free") : undefined,
      }];
    });
  });
}

/* Changes to confirm */

export interface TeacherChanges {
  classId: string;
  why: string;
  rows: ChangeRow[];
  /** How many rows to show first. The later lessons only move along. */
  first: number;
  /** The week that shows the first change. */
  date: IsoDate;
}
/** What moved for Farhana in this scene, for each class: after new dates were approved, or after the closure. */
export const teacherChanges = (s: StoryState): TeacherChanges[] => teacherClasses.flatMap((id) => changesIn(s, id) ?? []);
function changesIn(s: StoryState, classId: string): TeacherChanges | null {
  const maths = (moves: LessonMove[]) => moves.filter((m) => lessonOf(m.id)?.subjectId === MATHS);
  const make = (why: string, moves: LessonMove[], first: number, date: IsoDate): TeacherChanges | null =>
    moves.length > 0 ? { classId, why, rows: changeRows(moves), first, date } : null;
  if (s.closureStatus === "published") {
    const { dates } = closure.notice;
    const moves = maths(closureMoves(s, classId));
    return make("because school is closed on 28 and 29 April", moves, moves.filter((m) => dates.includes(m.from.date)).length, dates[0] ?? "");
  }
  if (classId === CLASS5 && s.sceneId === "catchup" && s.catchupStatus === "approved") {
    return make("with the catch-up plan", maths(catchupMoves(s)), 4, catchup.today);
  }
  const moves = maths(movesBetween(publishedPlan(s, classId), planOf(s, classId)));
  return make("after the latest change", moves, 4, moves[0]?.to.date ?? "");
}
/** Every lesson of a class that the closure moves. Class 5 has them in the data. */
export const closureMoves = (s: StoryState, classId: string, group?: string): LessonMove[] =>
  classId === CLASS5 ? planMoves("v3") : movesBetween(...both(s, classId, group));
/** The reserve periods that the lost lessons take, without those that were on the closed days. */
export function reservesUsed(s: StoryState, classId: string): number {
  if (classId === CLASS5) return reserveUsed("v3");
  const spare = (rows: PlannedLesson[]) => rows.filter((r) => r.lesson.kind === "reserve" && !closure.notice.dates.includes(r.date)).length;
  return spare(openPlan(s, classId)) - spare(closedPlan(s, classId));
}
const both = (s: StoryState, classId: string, group?: string) =>
  [forGroup(openPlan(s, classId), classId, group), forGroup(closedPlan(s, classId), classId, group)] as const;
/** The tests of all three classes, with the class in front. */
export const teacherTests = (s: StoryState): RibbonMark[] =>
  classViews.filter((v) => teacherClasses.includes(v.classId)).flatMap((v) => testMarks(s, "en", v, MATHS).map((m) => ({ ...m, label: `${v.name}, ${m.label}` })));
/** Every lesson that the chosen catch-up plan moves. */
export function catchupMoves(s: StoryState): LessonMove[] {
  if (s.catchupStatus === "approved" && !s.catchupChoice) return movesBetween(publishedPlan(s), class5Plan(s));
  if (s.catchupChoice === "A") return planMoves("v2");
  return catchup.options.find((o) => o.id === s.catchupChoice)?.changes ?? [];
}

/* Absence */

/** The next school days on which Farhana still has a class. */
export function awayChoices(s: StoryState): IsoDate[] {
  const today = dateOf(s.now);
  return yearDays(s, "teacher")
    .filter((d) => d.date >= today && d.type === "school")
    .slice(0, 10)
    .map((d) => d.date)
    .filter((date) => periodsToCover(s, date).length > 0);
}
export const periodsToCover = (s: StoryState, date: IsoDate) =>
  teacherDay(s, date).filter((r) => r.state === "later" && !r.substitute);
/** Looks for a free teacher for every period of these dates. */
export const checkCover = (s: StoryState, dates: IsoDate[]) =>
  dates.flatMap((date) => {
    const day = yearDays(s, "teacher").find((d) => d.date === date)?.day ?? "";
    return periodsToCover(s, date).map(({ period, classId, start }) => findCover({ date, period, classId, start }, day));
  });
/** Every reported period with names, in order of time. */
export const absenceRows = (s: StoryState) =>
  [...coverPeriods(s)]
    .sort((a, b) => a.date.localeCompare(b.date) || a.period - b.period)
    .map((p) => ({
      ...p,
      start: startOf(p.period),
      className: className(p.classId),
      substitute: teacherName(p.substituteId ?? undefined),
      checked: p.checked.map((c) => ({ ...c, name: teacherName(c.teacherId) ?? "" })),
    }));
export type AbsenceRow = ReturnType<typeof absenceRows>[number];
/** The two days of the story, which have their own catch-up plans. */
export const coversStory = (dates: IsoDate[]) => STORY_DATES.every((d) => dates.includes(d));
/** The catch-up plans are made for the morning Farhana is back. */
export const catchupReady = (s: StoryState) => s.catchupStatus !== "none" && dateOf(s.now) >= catchup.today;
