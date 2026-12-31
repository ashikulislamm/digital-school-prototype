import { calendar, catchup, missedLessons } from "@/lib/data";
import type { CatchupRequest, CatchupWay, IsoDate, LessonMove, PlanEvent, Slot } from "@/lib/types";
import { coverAt, TEACHER } from "./away";
import { dateOf, timeOf } from "./clock";
import { lessonOf } from "./lessons";
import { classOfEvent, movesBetween, slotText, withEvents } from "./replan";
import { className, subjectName } from "./rows";
import { changedClasses, earlierMissed, lessonPlaces, lessonsForLater, planOf, startOf, yearDays } from "./selectors";
import type { OwnPlan, StoryState } from "./store";

/** Lessons that were not held or not finished, in every class, and the requests to teach them after all. */

const { classId: CLASS5, subjectId: MATHS } = catchup;

export interface MissedRow {
  id: string;
  classId: string;
  subjectId: string;
  title: string;
  missed: Slot;
  reason: string;
  teacherId: string;
  /** The new date must be before this day. */
  deadline: IsoDate;
  state: "open" | "waiting" | "planned" | "taught";
  way?: string;
  newDate?: Slot;
}

const schoolDates = calendar.days.filter((d) => d.type === "school").map((d) => d.date);
export function deadlineOf(date: IsoDate): IsoDate {
  const after = schoolDates.filter((d) => d > date);
  return after[missedLessons.deadlineSchoolDays - 1] ?? after.at(-1) ?? date;
}
export const wayName: Record<CatchupWay, string> = {
  moveOn: "Move the next lessons along",
  recording: "Give a recording",
  ownDates: "Choose the dates myself",
};

export function missedRows(s: StoryState): MissedRow[] {
  if (s.planStatus !== "published") return [];
  const today = dateOf(s.now);
  const requestFor = (id: string) => s.requests.findLast((r) => r.lessonIds.includes(id) && r.status !== "sentBack");
  const stateOf = (date: Slot | undefined, waiting: boolean): MissedRow["state"] =>
    date ? (date.date < today ? "taught" : "planned") : waiting ? "waiting" : "open";

  const earlier = missedLessons.items.filter((m) => m.missed.date < today).map((m): MissedRow => {
    const known = m.plannedOn !== null && m.plannedOn <= today;
    const newDate = known ? (m.newDate ?? undefined) : undefined;
    return { ...m, deadline: deadlineOf(m.missed.date), way: known ? (m.way ?? undefined) : undefined, newDate, state: stateOf(newDate, false) };
  });

  const onScreen = [...new Set([CLASS5, ...changedClasses(s)])].flatMap((classId) => [...lessonPlaces(s, classId).values()].flatMap(({ lesson, row, missed }): MissedRow[] => {
    if (!missed || earlierMissed.has(lesson.id)) return [];
    const at = { date: missed.date, period: missed.period };
    const inStory = s.absenceReported && lesson.status === "missed";
    const request = requestFor(lesson.id);
    const approved = request?.status === "approved" || (inStory && s.catchupStatus === "approved");
    return [{
      id: lesson.id, classId, subjectId: lesson.subjectId, title: lesson.title, missed: at,
      reason: missed.partly ? "Not finished" : inStory || coverAt(s, { ...at, classId }) ? "Teacher away" : "Class not held",
      teacherId: TEACHER, deadline: deadlineOf(missed.date), newDate: row && { date: row.date, period: row.period },
      way: !approved ? undefined : row?.recordingOnly ? "As a recording" : row ? "New date in the plan" : "Taught after the test",
      state: stateOf(row, request?.status === "waiting" || (inStory && s.catchupStatus === "waitingApproval")),
    }];
  }));

  // Plan C also leaves the revision for later. It was never missed, so it has no place of its own above.
  const later = lessonsForLater(s).filter((l) => !onScreen.some((r) => r.id === l.id)).map((lesson): MissedRow => {
    const row = lessonPlaces(s).get(lesson.id)?.row;
    return {
      id: lesson.id, classId: CLASS5, subjectId: lesson.subjectId, title: lesson.title, missed: { date: lesson.date, period: lesson.period },
      reason: "Left out of the test", teacherId: TEACHER, deadline: deadlineOf(lesson.date), newDate: row && { date: row.date, period: row.period },
      way: row ? "New date in the plan" : "Taught after the test", state: stateOf(row, requestFor(lesson.id)?.status === "waiting"),
    };
  });

  return [...earlier, ...onScreen, ...later].sort((a, b) => slotText(b.missed).localeCompare(slotText(a.missed)));
}

/** Farhana's lessons that still need a decision, for each class. The two lessons of the story have their own plans. */
export function toPlan(s: StoryState) {
  const story = new Set(s.absenceReported && !(s.catchupStatus === "approved") ? catchup.lessonsLeft.map((l) => l.id) : []);
  const open = missedRows(s).filter((r) => r.teacherId === TEACHER && r.state === "open" && !story.has(r.id));
  return [...new Set(open.map((r) => r.classId))].sort().map((classId) => ({ classId, rows: open.filter((r) => r.classId === classId).reverse() }));
}

/* New dates */

/** The next periods of this class with this teacher, from now on. */
export function nextPeriods(s: StoryState, classId: string, count: number): Slot[] {
  const [today, clock] = [dateOf(s.now), timeOf(s.now)];
  const later = (slot: Slot) => slot.date > today || (slot.date === today && startOf(slot.period) > clock);
  return planOf(s, classId)
    .filter((r) => !r.notHeld && !r.recordingOnly && !r.locked && r.lesson.subjectId === MATHS && later(r) && !coverAt(s, { ...r, classId }))
    .map(({ date, period }) => ({ date, period }))
    .sort((a, b) => slotText(a).localeCompare(slotText(b)))
    .slice(0, count);
}
/** Recordings are ready on the next school day. */
export const nextSchoolDay = (s: StoryState): IsoDate =>
  yearDays(s, "teacher").find((d) => d.date > dateOf(s.now) && d.type === "school")?.date ?? "";

/** The dates that go with a way, before the teacher changes them. */
export function datesFor(s: StoryState, classId: string, lessonIds: string[], way: CatchupWay): Record<string, Slot> {
  if (way === "recording") return Object.fromEntries(lessonIds.map((id) => [id, { date: nextSchoolDay(s), period: 0 }]));
  const slots = nextPeriods(s, classId, lessonIds.length);
  return Object.fromEntries(lessonIds.flatMap((id, i) => (slots[i] ? [[id, slots[i]]] : [])));
}
/** What a request does to the plan of the class. */
export function eventFor(s: StoryState, request: Pick<CatchupRequest, "classId" | "subjectId" | "lessonIds" | "way" | "dates">): PlanEvent | null {
  if (request.way === "recording") return { type: "recording", lessonIds: request.lessonIds, date: Object.values(request.dates)[0]?.date ?? nextSchoolDay(s) };
  const places = lessonPlaces(s, request.classId);
  const [from] = nextPeriods(s, request.classId, 1);
  if (!from) return null;
  return {
    type: "catchup", subjectId: request.subjectId, from, fixed: request.way === "ownDates" ? request.dates : {},
    lessons: request.lessonIds.flatMap((id) => {
      const place = places.get(id);
      // A lesson that a plan left out was never missed. It counts from its first date.
      const at = place?.missed ?? place?.lesson;
      return at ? [{ id, at: { date: at.date, period: at.period } }] : [];
    }),
  };
}
/** The plan that Farhana wrote for the three lessons of the story. */
export const ownPlanEvent = (s: StoryState, { dates }: OwnPlan): PlanEvent | null =>
  eventFor(s, { classId: CLASS5, subjectId: MATHS, lessonIds: catchup.lessonsLeft.filter((l) => lessonPlaces(s).get(l.id)?.missed).map((l) => l.id), way: "ownDates", dates });
/** What moves when this event is approved. */
export function movesOf(s: StoryState, event: PlanEvent | null): LessonMove[] {
  if (!event) return [];
  const now = planOf(s, classOfEvent(event));
  return movesBetween(now, withEvents(now, [event]));
}

/* Titles */

export const requestTitle = (r: Pick<CatchupRequest, "classId" | "subjectId">) => `${className(r.classId)} ${subjectName(r.subjectId, "en")}`;
export const missedTitle = (id: string) =>
  lessonOf(id)?.title ?? missedLessons.items.find((m) => m.id === id)?.title ?? "";
