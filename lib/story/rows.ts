import type { ChangeRow } from "@/components/school/change-list";
import type { DayListRow } from "@/components/school/day-list";
import type { PlanDay, PlanOptionProps } from "@/components/school/plan-option";
import type { RoutineCell } from "@/components/school/routine-grid";
import type { RibbonMark } from "@/components/school/year-ribbon";
import { calendar, catchup, class5, classes, personas, students, subjects, teachers } from "@/lib/data";
import { digits, formatDate, formatDay } from "@/lib/text/dates";
import { lessonTitle } from "@/lib/text/titles";
import { count } from "@/lib/text/numbers";
import { translate } from "@/lib/text/translate";
import type { CatchupOption, IsoDate, Language, LessonMove, ParallelGroup, PlanVersionId, RoutineEntry } from "@/lib/types";
import { dateOf } from "./clock";
import { STORY_CLASS, tuliWasThere } from "./classes";
import { class5View, groupSubject, lessonOf, forGroup, type ClassView } from "./lessons";
import { class5Day, lessonPlaces, planOf, startOf, substituteOf, tuliDay, type DayRow, type LessonPlace } from "./selectors";
import type { StoryState } from "./store";

/** Turns answers from the selectors into rows for the shared school components. */

const subjectById = new Map(subjects.map((s) => [s.id, s]));
export const teacherName = (id?: string, lang: Language = "en") => {
  const teacher = teachers.find((t) => t.id === id);
  return lang === "bn" ? (teacher?.nameBn ?? teacher?.name) : teacher?.name;
};
export const subjectName = (id: string, lang: Language) => subjectById.get(id)?.[lang] ?? "";
export const subjectMark = (id: string) => subjectById.get(id)?.mark ?? "";
const tuli = students.find((x) => x.id === personas.find((p) => p.id === "student")?.studentId);
/** The substitute when the teacher is away. Religion shows only the teacher of Tuli's own group. */
export const rowTeacherId = (s: StoryState, row: DayRow) =>
  substituteOf(s, row) ?? row.routine?.teacherId ?? row.routine?.parallel?.find((g) => g.group === tuli?.religionGroup)?.teacherId;
export const rowTeacher = (s: StoryState, row: DayRow, lang: Language) => teacherName(rowTeacherId(s, row), lang);
/** "Monday 19 April at 09:45" */
export const dateAndTime = (date: IsoDate, period: number, lang: Language) =>
  translate(lang, "day.at", { date: formatDate(date, lang), time: digits(startOf(period), lang) });
export const className = (id: string, lang: Language = "en") => {
  const own = classes.find((c) => c.id === id);
  return (lang === "bn" ? own?.nameBn : own?.name) ?? id;
};

/* Day list */

function rowState(row: DayRow): DayListRow["state"] {
  if (row.lesson.kind === "reserve") return "reserve";
  return row.state === "later" && row.movedFrom ? "moved" : row.state;
}
/** What happens to a class that was not held: a new time, a recording, or nothing yet. */
function afterMissed(place: LessonPlace | undefined, lang: Language) {
  const row = place?.row;
  if (!row) return translate(lang, "student.missedHelp");
  if (row.recordingOnly) return translate(lang, "day.asRecording", { date: formatDate(row.date, lang) });
  return translate(lang, "day.movedTo", { date: dateAndTime(row.date, row.period, lang) });
}
function toRow(s: StoryState, row: DayRow, lang: Language, places: Map<string, LessonPlace>): DayListRow {
  const title = row.lesson.kind === "reserve" ? undefined : lessonTitle(row.lesson, lang);
  return {
    id: `${row.lesson.id}-${row.date}`,
    period: row.period,
    start: row.start,
    mark: subjectMark(row.lesson.subjectId),
    subject: subjectName(row.lesson.subjectId, lang),
    title: title?.text,
    titleLang: title?.lang,
    teacher: rowTeacher(s, row, lang),
    state: rowState(row),
    movedFrom: row.movedFrom && !row.notHeld ? formatDay(row.movedFrom.date, lang) : undefined,
    note: row.notHeld ? afterMissed(places.get(row.lesson.id), lang) : undefined,
  };
}
/** Class 5 on one date, with reserve periods. */
export function dayListRows(s: StoryState, lang: Language, date: IsoDate = dateOf(s.now)): DayListRow[] {
  const places = lessonPlaces(s);
  return class5Day(s, date).map((row) => toRow(s, row, lang, places));
}
/** Tuli's own day. The student can open each lesson; the guardian reads whether Tuli was there. */
export function tuliRows(s: StoryState, lang: Language, viewer: "student" | "guardian", date?: IsoDate): DayListRow[] {
  const places = lessonPlaces(s);
  return tuliDay(s, date).map((row) => {
    const base = toRow(s, row, lang, places);
    if (viewer === "student") return { ...base, href: `/student/lesson?id=${row.lesson.id}` };
    // Attendance is known for today's classes.
    if (row.date !== dateOf(s.now) || (row.state !== "now" && row.state !== "done")) return base;
    const there = tuliWasThere(s, { ...row, classId: STORY_CLASS.classId });
    return { ...base, note: translate(lang, !there ? "guardian.absent" : row.state === "now" ? "guardian.inThisClass" : "guardian.attended") };
  });
}

/* Year ribbon */

/** Every topic test of a class in the live plan. */
export function testMarks(s: StoryState, lang: Language, { classId, group }: ClassView = class5View, subjectId?: string): RibbonMark[] {
  if (s.planStatus !== "published") return [];
  return forGroup(planOf(s, classId), classId, group)
    .filter((row) => row.lesson.kind === "test" && !row.notHeld && (!subjectId || row.lesson.subjectId === subjectId))
    .map((row) => ({
      id: row.lesson.id,
      date: row.date,
      label: lang === "en" ? row.lesson.title : `${subjectById.get(row.lesson.subjectId)?.bn}: ${translate("bn", "day.test")}`,
    }))
    .sort((a, b) => a.date.localeCompare(b.date));
}

/* Routine grid */

const groupLine = (group: ParallelGroup, title: string) => ({
  id: `${group.group}-${group.teacherId}`,
  title,
  detail: teacherName(group.teacherId),
});
export function classRoutineCells(entries: RoutineEntry[]): RoutineCell[] {
  return entries.map((entry) => {
    const subject = subjectById.get(entry.subjectId);
    return {
      day: entry.day,
      period: entry.period,
      lines: entry.parallel
        ? entry.parallel.map((g) => groupLine(g, entry.subjectId === "religion" ? g.subject : `${g.group}: ${g.subject}`))
        : [{ id: entry.subjectId, mark: subject?.mark, title: subject?.en ?? "", detail: teacherName(entry.teacherId) }],
    };
  });
}

/* Change list */

export function changeRows(moves: (LessonMove & { backOnPlanBy?: IsoDate })[], view: ClassView = class5View): ChangeRow[] {
  return moves.map((move) => {
    const subject = subjectById.get(lessonOf(move.id)?.subjectId ?? "");
    return { ...move, subject: groupSubject(view.classId, subject?.id ?? "", view.group) ?? subject?.en, mark: subject?.mark };
  });
}
export const planMoves = (version: Exclude<PlanVersionId, "v1">) =>
  class5.planVersions.find((v) => v.id === version)?.changes ?? [];

export const reserveUsed = (version: Exclude<PlanVersionId, "v1">) =>
  class5.planVersions.find((v) => v.id === version)?.reservePeriodsUsed.length ?? 0;

/* Catch-up plans */

const TIMELINE = { from: "2027-04-15", to: "2027-04-22" };

function optionDay(option: CatchupOption, date: IsoDate): PlanDay {
  const missed = class5.lessons.find((l) => l.date === date && l.status === "missed");
  if (missed) return { date, items: [{ title: missed.title, detail: "Not held", kind: "notHeld" }] };
  const planned = option.timeline.filter((t) => t.date === date);
  if (planned.length > 0) {
    return {
      date,
      items: planned.map((t) => ({ title: t.title, detail: t.how, kind: t.how === "Test" ? "test" : "live" })),
    };
  }
  const info = calendar.days.find((d) => d.date === date);
  const normal = class5.lessons.find((l) => l.date === date && l.subjectId === catchup.subjectId);
  return { date, items: [{ title: normal?.title ?? info?.label ?? "", kind: "free" }] };
}
export function planOption(option: CatchupOption): Omit<PlanOptionProps, "onChoose" | "chosen"> {
  const { cost } = option;
  return {
    id: option.id,
    title: option.title,
    summary: option.summary,
    reason: option.reason,
    suggested: option.recommended,
    note: option.note,
    approval: option.approvals.join(" and "),
    days: calendar.days.filter((d) => d.date >= TIMELINE.from && d.date <= TIMELINE.to).map((d) => optionDay(option, d.date)),
    facts: [
      { label: "Reserve periods used", value: String(cost.reservePeriods) },
      { label: "The test moves", value: cost.testMovesBySchoolDays ? count(cost.testMovesBySchoolDays, "school day") : "No" },
      { label: "Extra periods today", value: String(cost.extraLoadToday) },
    ],
  };
}
