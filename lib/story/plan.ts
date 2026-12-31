import type { PlanTopic, PlanSubject } from "@/components/school/plan-chart";
import type { RoutineCell } from "@/components/school/routine-grid";
import { absence, calendar, catchup, classes, sources, subjects, teachers, timetable } from "@/lib/data";
import type { IsoDate, RoutineEntry } from "@/lib/types";
import { groupSubject, forGroup, lessonsOf, class5View, type ClassView } from "./lessons";
import { className, subjectMark, subjectName } from "./rows";
import { groupDays, planOf, routineForTeacher, yearDays, type DayInfo } from "./selectors";
import { dateOf } from "./clock";
import type { StoryState } from "./store";

/** The coordinator's planning screens: official files, calendar, year plan and routine. */

/* Official files and lessons */

export const newFiles = sources.watchList.reduce((sum, s) => sum + s.newFiles, 0);
const { flagged } = sources.extraction;
export const leftToCheck = (s: StoryState) =>
  s.extractionApproved ? [] : flagged.filter((line) => s.extractionAccepted[line.id] === undefined);
/** What the coordinator accepted. Later scenes start with every suggestion accepted. */
export const acceptedText = (s: StoryState, id: string) =>
  s.extractionAccepted[id] ?? (s.extractionApproved ? flagged.find((line) => line.id === id)?.suggested : undefined);

/* School calendar */

/** How the 365 days are used. After a closure, the closed days are counted too. */
export function dayCounts(s: StoryState) {
  const days = yearDays(s, "coordinator");
  const of = (type: DayInfo["type"]) => days.filter((d) => d.type === type).length;
  return {
    all: days.length, weekend: of("weekend"), holiday: of("holiday"), exam: of("exam"), closing: of("closing"),
    closed: of("closed"), school: of("school"),
  };
}
const ofType = (type: DayInfo["type"]) => groupDays(calendar.days.filter((d) => d.type === type), (d) => d.label);
export const holidays = ofType("holiday");

/* Year plan */

/** A place on the year, in percent from the left. */
const position = new Map(calendar.days.map((d, i) => [d.date, i]));
const percent = (index: number) => (index / calendar.days.length) * 100;
export const span = (from: IsoDate, to: IsoDate) => {
  const first = position.get(from) ?? 0;
  return { left: percent(first), width: percent((position.get(to) ?? first) + 1 - first) };
};
/** Where each month starts. */
export const monthStarts = calendar.days.flatMap((d, i) => (d.date.endsWith("-01") ? [percent(i)] : []));
export const examSpans = (classId: string) => calendar.examWindows
  .filter((w) => !w.classes || w.classes.includes(Number(classId.slice(1))))
  .map((w) => ({ name: w.name, from: w.start, to: w.end, ...span(w.start, w.end) }));

/** Every subject of a class with its topics, as they are in the live plan. */
export function planSubjects(s: StoryState, { classId, group }: ClassView = class5View): PlanSubject[] {
  const topics = new Map<string, PlanTopic & { subjectId: string }>();
  const rows = forGroup(planOf(s, classId), classId, group).filter((row) => row.lesson.kind !== "reserve" && !row.notHeld);
  for (const { lesson, date } of [...rows].sort((a, b) => a.date.localeCompare(b.date))) {
    const id = `${lesson.subjectId}-${lesson.unit}`;
    const topic = topics.get(id) ?? { id, subjectId: lesson.subjectId, name: lesson.unitName, periods: 0, from: date, to: date, left: 0, width: 0 };
    topic.periods += 1;
    topic.to = date;
    if (lesson.kind === "test") topic.test = date;
    topics.set(id, { ...topic, ...span(topic.from, topic.to) });
  }
  return subjects.flatMap((subject) => {
    const own = [...topics.values()].filter((t) => t.subjectId === subject.id);
    return own.length > 0 ? [{ id: subject.id, name: groupSubject(classId, subject.id, group) ?? subject.en, mark: subject.mark, topics: own }] : [];
  });
}
/** The topic that opens first: what Mathematics is about today, or at the start of the year. In Class 5 it is Fractions. */
export function firstTopic(s: StoryState, { classId }: ClassView): string {
  const maths = lessonsOf(classId).filter((l) => l.subjectId === catchup.subjectId && l.kind !== "reserve");
  const now = classId === catchup.classId
    ? maths.find((l) => l.unitName === catchup.unitName)
    : (maths.find((l) => l.date >= dateOf(s.now)) ?? maths.at(-1));
  return `${catchup.subjectId}-${now?.unit ?? 1}`;
}
/** Planned and reserve periods at the start of the year. */
export function yearTotals(classId: string) {
  const all = lessonsOf(classId);
  const reserve = all.filter((l) => l.kind === "reserve").length;
  return { all: all.length, planned: all.length - reserve, reserve };
}

/* Weekly routine */

const weekdays = { Sun: "Sunday", Mon: "Monday", Tue: "Tuesday", Wed: "Wednesday", Thu: "Thursday" };
export const schoolDays = Object.entries(weekdays).map(([id, label]) => ({ id, label }));
/** The class's own number of periods: four, six or seven. */
export const periodsOf = (classId: string) => timetable.periodTimes.slice(0, classes.find((c) => c.id === classId)?.periodsPerDay);
export const isClass = (id: string | null): id is string => classes.some((c) => c.id === id);

export const firstTeacher = absence.teacherId;
export const teacherById = (id: string | null) => teachers.find((t) => t.id === id);
/** One teacher's week. In a period with groups, only the teacher's own group shows. */
export function teacherRoutineCells(teacherId: string): RoutineCell[] {
  const line = (entry: RoutineEntry) => {
    const group = entry.parallel?.find((g) => g.teacherId === teacherId);
    return { id: entry.classId, mark: subjectMark(entry.subjectId), title: className(entry.classId), detail: group?.subject ?? subjectName(entry.subjectId, "en") };
  };
  return routineForTeacher(teacherId).map((entry) => ({ day: entry.day, period: entry.period, lines: [line(entry)] }));
}
