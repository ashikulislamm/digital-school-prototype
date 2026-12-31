import {
  approvals, calendar, catchup, class5, classes, closure, exam, missedLessons, progress, results,
  story as storyFile, submissions, timetable,
} from "@/lib/data";
import type {
  ApprovalItem, CalendarDay, CatchupChoice, IsoDate, Lesson, LessonMove, PersonaId, PlanEvent, PlannedLesson,
  PlanVersionId, ProgressValue, RoutineEntry, Scene, Slot, StudentMarks, WrittenAnswer,
} from "@/lib/types";
import { latinDigits } from "@/lib/text/dates";
import { coverAt } from "./away";
import { classLog } from "./classes";
import { dateOf, timeOf } from "./clock";
import { CLASS5, classOf, lessonOf, lessonsOf } from "./lessons";
import { classOfEvent, closeDays, withEvents } from "./replan";
import { sceneById, type StoryState } from "./store";

/** Questions about the story. Each one reads the flags and returns rows that are ready to show. */

export const TULI = "s07";
/** The topic test of the story. */
export const FRACTIONS_TEST = "L0352";
const periodTime = new Map(timetable.periodTimes.map((p) => [p.period, p]));

export const currentScene = (s: StoryState): Scene => sceneById(s.sceneId);
export const nextScene = (s: StoryState): Scene | undefined =>
  storyFile.scenes.find((x) => x.number === currentScene(s).number + 1);
/** Scenes 5 to 8 always use plan A, so the presenter is told when they leave B or C. */
export const leavesOtherCatchup = (s: StoryState) =>
  s.catchupStatus === "approved" && s.catchupChoice !== "A";

/** What everyone's screens changed for in this scene. It is marked "Updated" until it is seen. */
export type StoryChange = "absence" | "catchup" | "results" | "closure";
export function latestChange(s: StoryState): StoryChange | null {
  if (s.closureStatus === "published") return "closure";
  if (s.sceneId === "results" && s.marksStatus === "published") return "results";
  if (s.sceneId === "catchup" && s.catchupStatus === "approved") return "catchup";
  return s.sceneId === "absent" && s.absenceReported ? "absence" : null;
}

/* Calendar */

export interface DayInfo extends Omit<CalendarDay, "type"> {
  type: CalendarDay["type"] | "closed";
}
/** Only the office sees a closure plan while it is a draft. */
function closureShows(s: StoryState, viewer: PersonaId) {
  return s.closureStatus === "published" || (s.closureStatus === "draft" && viewer === "coordinator");
}
const daysOf = new Map(classes.map((c) => {
  const own = calendar.examWindows.filter((w) => w.classes?.includes(Number(c.id.slice(1))));
  const nameOn = (date: IsoDate) => own.find((w) => w.start <= date && date <= w.end)?.name;
  const days = calendar.days.map((day): CalendarDay => (day.type === "school" && nameOn(day.date) ? { ...day, type: "exam", label: nameOn(day.date) ?? "" } : day));
  return [c.id, own.length > 0 ? days : calendar.days] as const;
}));
/** The year of the school, or of one class with its own exams. */
export function yearDays(s: StoryState, viewer: PersonaId, classId?: string): DayInfo[] {
  const days = (classId && daysOf.get(classId)) || calendar.days;
  if (!closureShows(s, viewer)) return days;
  return days.map((day) =>
    closure.notice.dates.includes(day.date) ? { ...day, type: "closed", label: "School closed" } : day,
  );
}

export interface DayGroup {
  from: IsoDate;
  to: IsoDate;
  /** School days in the group, without the weekends between them. */
  count: number;
  label: string;
  mayChange: boolean;
}
type NamedDay = Pick<DayInfo, "date" | "label" | "type" | "provisional">;
/** Days with the same name become one line, also across a weekend. */
export function groupDays<T extends NamedDay>(days: T[], label: (day: T) => string): DayGroup[] {
  const groups: DayGroup[] = [];
  for (const day of days) {
    const last = groups.at(-1);
    if (last && last.label === label(day)) {
      last.to = day.date;
      last.count += 1;
    } else {
      groups.push({ from: day.date, to: day.date, count: 1, label: label(day), mayChange: day.provisional });
    }
  }
  return groups;
}

/* Class 5 plan */

function applyPlan(
  moves: LessonMove[],
  hidden: string[],
  extra: { missedShown: boolean; recordings?: { id: string; date: IsoDate }[]; later?: string[] },
): PlannedLesson[] {
  const to = new Map(moves.map((m) => [m.id, m.to]));
  const hide = new Set([...hidden, ...(extra.later ?? [])]);
  const recordings = new Map((extra.recordings ?? []).map((r) => [r.id, r.date]));
  const rows: PlannedLesson[] = [];
  for (const lesson of class5.lessons) {
    const first: Slot = { date: lesson.date, period: lesson.period };
    const target = to.get(lesson.id);
    const missed = extra.missedShown && lesson.status === "missed";
    if (missed) rows.push({ lesson, ...first, notHeld: true });
    if (hide.has(lesson.id)) continue;
    const recordedOn = recordings.get(lesson.id);
    if (recordedOn) rows.push({ lesson, date: recordedOn, period: 0, recordingOnly: true });
    else if (target) rows.push({ lesson, ...target, movedFrom: first });
    else if (!missed) rows.push({ lesson, ...first });
  }
  return rows;
}

const v2 = class5.planVersions.find((v) => v.id === "v2");
const v3 = class5.planVersions.find((v) => v.id === "v3");
if (!v2 || !v3) throw new Error("Plan versions v2 and v3 are missing in data/class5-lessons.json");

const planCache = new Map<string, PlannedLesson[]>();
function planRows(version: PlanVersionId, option: CatchupChoice | null, missedShown: boolean) {
  const key = `${version}-${option}-${missedShown}`;
  const cached = planCache.get(key);
  if (cached) return cached;
  let rows: PlannedLesson[];
  if (version === "v3" && v2 && v3) {
    const hidden = [...v2.reservePeriodsUsed, ...v3.reservePeriodsUsed, ...(v3.reservePeriodsLost ?? [])];
    // Later moves replace earlier ones for the same lesson.
    rows = applyPlan([...v2.changes, ...v3.changes], hidden, { missedShown: true });
  } else if (version === "v2" && v2) {
    rows = applyPlan(v2.changes, v2.reservePeriodsUsed, { missedShown: true });
  } else {
    const chosen = catchup.options.find((o) => o.id === option);
    rows = applyPlan(chosen?.changes ?? [], chosen?.reservePeriodsUsed ?? [], {
      missedShown,
      recordings: chosen?.asRecording,
      later: chosen?.taughtLater,
    });
  }
  planCache.set(key, rows);
  return rows;
}

/** The live Class 5 plan. Pass a version to preview one before it is published. */
export function class5Plan(s: StoryState, version: PlanVersionId = s.planVersion): PlannedLesson[] {
  const option = s.catchupStatus === "approved" ? s.catchupChoice : null;
  return withEvents(planRows(version, option, s.absenceReported), eventsOf(s, CLASS5));
}

/* The plan of any class */

const NONE: PlanEvent[] = [];
const eventCache = new WeakMap<PlanEvent[], Map<string, PlanEvent[]>>();
/** What was changed on screen in the plan of this class. */
export function eventsOf({ planEvents }: StoryState, classId: string): PlanEvent[] {
  const known = eventCache.get(planEvents) ?? new Map<string, PlanEvent[]>();
  eventCache.set(planEvents, known);
  const own = known.get(classId) ?? planEvents.filter((e) => classOfEvent(e) === classId);
  known.set(classId, own);
  return own.length > 0 ? own : NONE;
}
/** The lesson that stands in data/missed-lessons.json. */
const missedLesson = (item: (typeof missedLessons.items)[number]) =>
  lessonsOf(item.classId).find((l) => l.subjectId === item.subjectId && l.title === item.title);
/** Lessons that were missed before the first prepared day are listed in the data, with their new dates. */
export const earlierMissed = new Set(missedLessons.items.flatMap((m) => missedLesson(m)?.id ?? []));
const earlierPlans = new Map<string, PlannedLesson[]>();
/** The first plan of a class outside Class 5, with what had changed by this date. */
function earlierPlan(classId: string, today: IsoDate): PlannedLesson[] {
  const events = missedLessons.items.filter((m) => m.classId === classId && m.missed.date < today).flatMap((m): PlanEvent[] => {
    const lesson = missedLesson(m);
    if (!lesson) return [];
    const lost: PlanEvent = { type: "notHeld", lessonId: lesson.id, at: m.missed };
    if (!m.newDate || !m.plannedOn || m.plannedOn > today) return [lost];
    return [lost, { type: "catchup", subjectId: m.subjectId, lessons: [{ id: lesson.id, at: m.missed }], from: m.newDate, fixed: {} }];
  });
  const key = `${classId}-${events.length}`;
  const rows = earlierPlans.get(key) ?? withEvents(lessonsOf(classId).map((lesson) => ({ lesson, date: lesson.date, period: lesson.period })), events);
  earlierPlans.set(key, rows);
  return rows;
}
const closedPlans = new WeakMap<PlannedLesson[], PlannedLesson[]>();
/** The plan of a class with the closed days taken out. Class 5 has it in the data, as version v3. */
export function closedPlan(s: StoryState, classId: string): PlannedLesson[] {
  if (classId === CLASS5) return class5Plan({ ...s, planEvents: NONE }, "v3");
  const rows = earlierPlan(classId, dateOf(s.now));
  const closed = closedPlans.get(rows) ?? closeDays(rows, closure.notice.dates);
  closedPlans.set(rows, closed);
  return closed;
}
/** The plan before the closure, without the changes made on screen. */
export const openPlan = (s: StoryState, classId: string): PlannedLesson[] =>
  classId === CLASS5 ? class5Plan({ ...s, planEvents: NONE }, s.planVersion === "v3" ? "v2" : s.planVersion) : earlierPlan(classId, dateOf(s.now));
/** The plan as it was published, without the changes made after that. */
export function publishedPlan(s: StoryState, classId: string = CLASS5): PlannedLesson[] {
  if (classId === CLASS5) return class5Plan({ ...s, planEvents: NONE });
  return s.planVersion === "v3" ? closedPlan(s, classId) : openPlan(s, classId);
}
/** The live plan of a class. */
export const planOf = (s: StoryState, classId: string): PlannedLesson[] =>
  classId === CLASS5 ? class5Plan(s) : withEvents(publishedPlan(s, classId), eventsOf(s, classId));
/** The substitute of a Class 5 period, when the teacher is away. */
export const substituteOf = (s: StoryState, slot: Slot) => coverAt(s, { ...slot, classId: CLASS5 })?.substituteId ?? undefined;
/** Lessons that plan C leaves for later, without a date yet. */
export function lessonsForLater(s: StoryState): Lesson[] {
  if (s.catchupStatus !== "approved" || s.planVersion !== "v1") return [];
  const ids = catchup.options.find((o) => o.id === s.catchupChoice)?.taughtLater ?? [];
  return ids.flatMap((id) => lessonOf(id) ?? []);
}

export type PeriodState = "later" | "now" | "done" | "notHeld";
export function periodState(s: StoryState, row: PlannedLesson): PeriodState {
  if (row.notHeld) return "notHeld";
  const today = dateOf(s.now);
  if (row.date !== today) return row.date < today ? "done" : "later";
  const classId = classOf(row.lesson.id);
  const log = classLog(s, { date: row.date, classId, period: row.period });
  if (log) return log.status === "live" ? "now" : "done";
  if (classId === CLASS5 && row.lesson.kind === "test" && row.lesson.subjectId === exam.subjectId) {
    return ({ notStarted: "later", inProgress: "now", submitted: "done" } as const)[s.examStatus];
  }
  return clockState(s, row.date, row.period);
}
/** Later, now or done, from the demo clock alone. */
export function clockState(s: StoryState, date: IsoDate, period: number): Exclude<PeriodState, "notHeld"> {
  const today = dateOf(s.now);
  if (date !== today) return date < today ? "done" : "later";
  const time = periodTime.get(period);
  if (!time) return "later";
  const clock = timeOf(s.now);
  if (clock >= time.end) return "done";
  return clock >= time.start ? "now" : "later";
}

export interface DayRow extends PlannedLesson {
  start: string;
  end: string;
  state: PeriodState;
  routine?: RoutineEntry;
}
export const class5Day = (s: StoryState, date?: IsoDate) => classDay(s, CLASS5, date);
/** One class on one date, in order. Empty until the plan is published, and on closed days. */
export function classDay(s: StoryState, classId: string, date: IsoDate = dateOf(s.now)): DayRow[] {
  if (s.planStatus !== "published") return [];
  const day = calendar.days.find((d) => d.date === date)?.day;
  return planOf(s, classId)
    .filter((row) => row.date === date && !row.recordingOnly)
    .sort((a, b) => a.period - b.period)
    .map((row) => ({
      ...row,
      start: periodTime.get(row.period)?.start ?? "",
      end: periodTime.get(row.period)?.end ?? "",
      state: periodState(s, row),
      routine: timetable.entries.find((e) => e.classId === classId && e.day === day && e.period === row.period),
    }));
}

/* Tuli's day and lessons */

/** Students and guardians do not see reserve periods. */
export const tuliDay = (s: StoryState, date?: IsoDate): DayRow[] =>
  class5Day(s, date).filter((row) => row.lesson.kind !== "reserve");
/** Lessons given as a recording on this date, outside the routine. */
export const recordingsOn = (s: StoryState, date: IsoDate): PlannedLesson[] =>
  s.planStatus === "published" ? class5Plan(s).filter((row) => row.recordingOnly && row.date === date) : [];

/** The first class on a later date. */
export function nextDayClass(s: StoryState): DayRow | undefined {
  const today = dateOf(s.now);
  const dates = class5Plan(s)
    .filter((row) => row.date > today && row.lesson.kind !== "reserve" && !row.notHeld && !row.recordingOnly)
    .map((row) => row.date);
  return tuliDay(s, dates.reduce((a, b) => (b < a ? b : a), dates[0] ?? "")).find((row) => !row.notHeld);
}

export type Moment =
  | { kind: "notReady" }
  | { kind: "now" | "next"; row: DayRow }
  | { kind: "finished" | "noClasses"; nextClass?: DayRow };
/** The one thing that matters now: the class that is on, the next one, or the end of the day. */
export function tuliMoment(s: StoryState): Moment {
  if (s.planStatus !== "published") return { kind: "notReady" };
  const held = tuliDay(s).filter((row) => !row.notHeld);
  const current = held.find((row) => row.state === "now");
  if (current) return { kind: "now", row: current };
  const next = held.find((row) => row.state === "later");
  if (next) return { kind: "next", row: next };
  return { kind: held.length > 0 ? "finished" : "noClasses", nextClass: nextDayClass(s) };
}
/** The class that Tuli can join: the one that is on, or the next one of today. */
export function openClass(s: StoryState): DayRow | undefined {
  const moment = tuliMoment(s);
  return "row" in moment && moment.row.lesson.kind !== "test" ? moment.row : undefined;
}
/** The topic test can be taken on its day, until it is finished. */
export const testIsOpen = (s: StoryState) =>
  s.examStatus !== "submitted" && tuliDay(s).some((row) => row.lesson.id === FRACTIONS_TEST && !row.notHeld && row.state !== "done");

/** Where each lesson is now: its live date, and the class that was not held. */
export interface LessonPlace {
  lesson: Lesson;
  row?: PlannedLesson;
  missed?: PlannedLesson;
}
export function lessonPlaces(s: StoryState, classId: string = CLASS5): Map<string, LessonPlace> {
  const places = new Map<string, LessonPlace>();
  for (const lesson of lessonsOf(classId)) if (lesson.kind !== "reserve") places.set(lesson.id, { lesson });
  for (const row of planOf(s, classId)) {
    const place = places.get(row.lesson.id);
    // A lesson that was taught in part counts as missed until its second date is known.
    if (place) place[row.notHeld || row.partly ? "missed" : "row"] = row;
  }
  return places;
}
export type LessonState = PeriodState | "recording";
export function lessonState(s: StoryState, { row, missed }: LessonPlace): LessonState {
  if (!row) return missed?.partly ? "done" : "notHeld";
  if (row.recordingOnly) return row.date <= dateOf(s.now) ? "recording" : "later";
  return periodState(s, row);
}
/** Tests have no recording. */
export const canWatch = (lesson: Lesson, state: LessonState) =>
  lesson.recordingMinutes !== undefined && lesson.kind !== "test" && (state === "done" || state === "recording");
export const startOf = (period: number) => periodTime.get(period)?.start ?? "";
export const endOf = (period: number) => periodTime.get(period)?.end ?? "";

/** The Fractions test, when a catch-up plan moved it to a later day. */
export const movedTest = (s: StoryState): PlannedLesson | undefined =>
  s.planStatus !== "published"
    ? undefined
    : class5Plan(s).find(
        (row) =>
          row.movedFrom && row.lesson.kind === "test" && row.lesson.subjectId === exam.subjectId &&
          row.lesson.unitName === catchup.unitName && row.date > dateOf(s.now),
      );

/* Routine */

export const routineForClass = (classId: string) => timetable.entries.filter((e) => e.classId === classId);
export const routineForTeacher = (teacherId: string) =>
  timetable.entries.filter(
    (e) => e.teacherId === teacherId || e.parallel?.some((group) => group.teacherId === teacherId),
  );

/* Progress */

export function class5MathsProgress(s: StoryState): ProgressValue {
  const stages = progress.class5MathsByStory;
  if (s.closureStatus === "published") return stages.afterClosure;
  if (eventsOf(s, CLASS5).length > 0) return countedProgress(s, CLASS5, catchup.subjectId);
  if (s.catchupStatus === "approved" && s.catchupChoice) return s.catchupChoice === "B" ? stages.afterPlanBApproved : stages.afterPlanApproved;
  return s.absenceReported ? stages.afterMissedLessons : stages.normal;
}
const examStart = calendar.examWindows[0]?.start ?? "";
/** Counts it again when the plan changed on screen: reserve periods before the exam, less the lessons without a date. */
function countedProgress(s: StoryState, classId: string, subjectId: string): ProgressValue {
  const today = dateOf(s.now);
  const reserveLeft = planOf(s, classId).filter(
    (r) => r.lesson.kind === "reserve" && r.lesson.subjectId === subjectId && r.date >= today && r.date < examStart,
  ).length;
  const open = [...lessonPlaces(s, classId).values()].filter((p) => p.lesson.subjectId === subjectId && p.missed && !p.row).length;
  return progressOf(reserveLeft, open);
}
const progressOf = (reserveLeft: number, open: number): ProgressValue => {
  const slack = reserveLeft - open;
  return { reserveLeft, slack, status: open === 0 ? "on-time" : slack >= 0 ? "at-risk" : "behind" };
};
/** Classes in which a lesson lost its date, or got a new one, on screen. */
export const changedClasses = (s: StoryState) =>
  [...new Set(s.planEvents.filter((e) => e.type !== "move" && e.type !== "lock").map(classOfEvent))];
export function progressTable(s: StoryState) {
  const changed = changedClasses(s);
  return progress.subjects.map((cell) => {
    if (cell.subjectId !== catchup.subjectId) return cell;
    if (cell.classId === CLASS5) return { ...cell, ...class5MathsProgress(s) };
    return changed.includes(cell.classId) ? { ...cell, ...countedProgress(s, cell.classId, cell.subjectId) } : cell;
  });
}

/* Approvals */

export interface StoryApproval {
  id: "yearPlan" | "catchup" | "closure" | "paper" | "results" | "remark";
}
/** What waits for this person: story items first, then the everyday ones. */
export function approvalQueue(s: StoryState, person: PersonaId): { story: StoryApproval[]; other: ApprovalItem[] } {
  const waiting: [StoryApproval["id"], PersonaId, boolean][] = [
    ["yearPlan", "coordinator", s.planStatus === "draft"],
    ["catchup", "coordinator", s.catchupStatus === "waitingApproval"],
    ["closure", "coordinator", s.closureStatus === "found" || s.closureStatus === "draft"],
    ["paper", "examController", s.paperStatus === "waitingApproval"],
    ["results", "examController", s.marksStatus === "waitingApproval"],
    ["remark", "examController", s.remarkRequest !== null && !s.queueDecisions.remark],
  ];
  return {
    story: waiting.filter(([, who, open]) => who === person && open).map(([id]) => ({ id })),
    other: approvals.items.filter(
      (i) => i.forPersona === person && i.scenes.includes(s.sceneId) && !s.queueDecisions[i.id],
    ),
  };
}

/* Test and results */

const plain = (text: string) => latinDigits(text).replace(/\s/g, "").toLowerCase();
/** Compares an answer with the right one. Spaces and Bangla digits make no difference. */
export const sameAnswer = (a: string, b: string) => plain(a) === plain(b);

export const questionsFor = (studentId: string) => {
  const ids = exam.studentSets.find((x) => x.studentId === studentId)?.questionIds ?? [];
  return ids.flatMap((id) => exam.questions.find((q) => q.id === id) ?? []);
};
export const tuliAnswers = (s: StoryState) => (s.testTaken ? s.examAnswers : exam.tuliDemoAnswers.answers);

export const finalMark = (s: StoryState, item: WrittenAnswer) =>
  s.markDecisions[item.id]?.mark ?? item.expectedFinalMark;

/** Marks for all 24 students, with Tuli's answers and the teacher's changes counted. */
export function classResults(s: StoryState): StudentMarks[] {
  return results.students.map((row) => {
    const changed = submissions.items
      .filter((i) => i.studentId === row.studentId)
      .reduce((sum, i) => sum + finalMark(s, i) - i.expectedFinalMark, 0);
    const objective = row.studentId === TULI ? tuliObjective(s) : row.objective;
    const written = row.written + changed;
    return { studentId: row.studentId, objective, written, total: objective + written };
  });
}
function tuliObjective(s: StoryState) {
  const answers = tuliAnswers(s);
  return questionsFor(TULI)
    .filter((q) => q.type !== "written" && sameAnswer(answers[q.id] ?? "", q.answer))
    .reduce((sum, q) => sum + q.marks, 0);
}
/** Null until the results are published. */
export const tuliResult = (s: StoryState): StudentMarks | null =>
  s.marksStatus === "published" ? (classResults(s).find((r) => r.studentId === TULI) ?? null) : null;
export function classAverage(s: StoryState): number {
  const rows = classResults(s);
  return Math.round((rows.reduce((sum, r) => sum + r.total, 0) / rows.length) * 10) / 10;
}
