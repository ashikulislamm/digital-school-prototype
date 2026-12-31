import { calendar, catchup, class5, classes, classTopics, timetable } from "@/lib/data";
import type { ClassTopic, IsoDate, Lesson, PlannedLesson, Slot } from "@/lib/types";

/**
 * The lessons of every class with their first dates. Class 5 has them in its own file. For the other classes,
 * data/class-topics.json holds the topics, and the first period of a subject takes its first lesson, the second
 * period its second, and so on.
 */

export const CLASS5 = catchup.classId;

/** The periods of one subject in the year, in order of time. */
function periodsOfYear(classId: string, subjectId: string): Slot[] {
  const entries = timetable.entries.filter((e) => e.classId === classId && e.subjectId === subjectId).sort((a, b) => a.period - b.period);
  const last = classTopics.lastDay[classId];
  return calendar.days
    .filter((d) => d.type === "school" && (!last || d.date <= last))
    .flatMap((d) => entries.filter((e) => e.day === d.day).map((e) => ({ date: d.date, period: e.period })));
}

type Undated = Omit<Lesson, "id" | "date" | "period" | "subjectId" | "status">;
const RESERVE: Undated = { unit: 0, unitName: "", lesson: 0, title: "Reserve period", kind: "reserve" };
const titleOf = (unitName: string, { kind, lesson }: Pick<Lesson, "kind" | "lesson">) =>
  `${unitName}: ${kind === "test" ? "topic test" : kind === "revision" ? "revision" : `lesson ${lesson}`}`;
/** The lessons of one topic, then its revision and its test, with the reserve periods between them. */
function inOrder(topic: ClassTopic, index: number): Undated[] {
  const unitName = topic.name ?? Object.values(topic.names ?? {})[0] ?? "";
  const kinds: Lesson["kind"][] = [...Array<"lesson">(topic.lessons).fill("lesson"), ...(topic.test === false ? [] : ["revision" as const, "test" as const])];
  return kinds.flatMap((kind, i) => {
    const row = { unit: index + 1, unitName, lesson: i + 1, kind };
    const spare = topic.reserveAfter?.filter((after) => after === i + 1).length ?? 0;
    return [{ ...row, title: titleOf(unitName, row) }, ...Array<Undated>(spare).fill(RESERVE)];
  });
}
function yearOf(classId: string): Lesson[] {
  if (classId === CLASS5) return class5.lessons;
  return Object.entries(classTopics.classes[classId] ?? {}).flatMap(([subjectId, topics]) => {
    const lessons = topics.flatMap(inOrder);
    return periodsOfYear(classId, subjectId).flatMap((slot, i): Lesson[] => {
      const lesson = lessons[i];
      return lesson ? [{ ...lesson, ...slot, id: `${classId}-${subjectId}-${i + 1}`, subjectId, status: "planned" }] : [];
    });
  });
}

const years = new Map<string, Lesson[]>();
const byId = new Map<string, Lesson>();
/** Every lesson and reserve period of a class, as planned at the start of the year. */
export function lessonsOf(classId: string): Lesson[] {
  const known = years.get(classId);
  if (known) return known;
  const lessons = yearOf(classId);
  years.set(classId, lessons);
  for (const lesson of lessons) byId.set(lesson.id, lesson);
  return lessons;
}
/** "c4-maths-12" is a lesson of Class 4. The ids of Class 5 have no class in them. */
export function classOf(lessonId: string): string {
  const [first = ""] = lessonId.split("-");
  return classes.some((c) => c.id === first) ? first : CLASS5;
}
export function lessonOf(id: string): Lesson | undefined {
  lessonsOf(classOf(id));
  return byId.get(id);
}
export const lastLessonDay = (classId: string): IsoDate | undefined => classTopics.lastDay[classId];

/* Groups in Classes 9 and 10 */

/** Two groups can share a subject: "Humanities and Business". */
const includes = (names: string, group: string) => names.split(" and ").includes(group);
/** The subject that a group has in a period for groups, such as Physics. Undefined for a subject of the whole class. */
export function groupSubject(classId: string, subjectId: string, group?: string): string | undefined {
  if (!group) return undefined;
  const entry = timetable.entries.find((e) => e.classId === classId && e.subjectId === subjectId);
  return entry?.parallel?.find((p) => includes(p.group, group))?.subject;
}
/** The groups have their lessons in the same periods, so only the topic names differ. */
export function forGroup(rows: PlannedLesson[], classId: string, group?: string): PlannedLesson[] {
  if (!group) return rows;
  const topics = classTopics.classes[classId];
  return rows.map((row) => {
    const { lesson } = row;
    const names = topics?.[lesson.subjectId]?.[lesson.unit - 1]?.names ?? {};
    const unitName = Object.entries(names).find(([key]) => includes(key, group))?.[1];
    return unitName ? { ...row, lesson: { ...lesson, unitName, title: titleOf(unitName, lesson) } } : row;
  });
}
/** One class, or one group of Class 9 or 10. */
export interface ClassView {
  id: string;
  classId: string;
  group?: string;
  name: string;
}
export const classViews: ClassView[] = classes.flatMap(({ id, name, groups }): ClassView[] =>
  groups.length === 0 ? [{ id, classId: id, name }] : groups.map((group) => ({ id: `${id}-${group}`, classId: id, group, name: `${name}, ${group}` })),
);
export const class5View: ClassView = classViews.find((v) => v.classId === CLASS5) ?? { id: CLASS5, classId: CLASS5, name: "" };
