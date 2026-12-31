import type { IsoDate, LessonMove, PlanEvent, PlannedLesson, Slot } from "@/lib/types";
import { classOf, lessonOf } from "./lessons";

/**
 * The rules for new dates in the plan of a class. One subject only ever uses its own periods, so two lessons
 * never meet. The same rules give exactly the dates of plan versions v2 and v3 (see tests/unit/replan.spec.ts).
 */

/** Dates and periods as text that sorts in order of time. */
export const slotText = (slot: Slot) => `${slot.date}#${slot.period}`;
export const sameSlot = (a: Slot, b: Slot) => a.date === b.date && a.period === b.period;
/** Takes place in the routine. */
export const isHeld = (row: PlannedLesson) => !row.notHeld && !row.recordingOnly;

/** A lesson on a date, with its first date when that was another one. */
export function placed(row: PlannedLesson, slot: Slot): PlannedLesson {
  const { lesson } = row;
  const first = { date: lesson.date, period: lesson.period };
  return { ...row, date: slot.date, period: slot.period, movedFrom: sameSlot(first, slot) ? undefined : first };
}

type Catchup = Extract<PlanEvent, { type: "catchup" }>;
/**
 * Gives missed lessons a new date. Every lesson keeps its date if it can. Otherwise it takes the next period of
 * its subject, and a reserve period stops the row of moves. Locked lessons and fixed dates stay as they are.
 * A test comes after every lesson of its topic. A period that stays empty before it becomes a reserve period.
 */
export function catchUp(rows: PlannedLesson[], { subjectId, lessons, from, fixed }: Catchup): PlannedLesson[] {
  const start = slotText(from);
  const open = rows.filter((r) => isHeld(r) && !r.partly && r.lesson.subjectId === subjectId && slotText(r) >= start);
  const taken = new Set(Object.values(fixed).map(slotText));
  const slots = open.filter((r) => !r.locked).map(slotText).filter((slot) => !taken.has(slot)).sort();
  const lost = lessons.flatMap(({ id, at }) => {
    const lesson = lessonOf(id);
    return lesson ? [{ row: { lesson, ...at } as PlannedLesson, want: slotText(at) }] : [];
  });
  const later = open.filter((r) => r.lesson.kind !== "reserve" && !r.locked).map((row) => ({ row, want: slotText(row) }));
  const byText = new Map(open.map((r) => [slotText(r), { date: r.date, period: r.period }]));
  const fixedOf = (unit: number) => Object.entries(fixed).filter(([id]) => lessonOf(id)?.unit === unit).map(([, slot]) => slotText(slot));
  const result: PlannedLesson[] = [];
  let last = "";
  for (const { row, want } of [...lost, ...later].sort((a, b) => a.want.localeCompare(b.want))) {
    const own = fixed[row.lesson.id];
    if (own) {
      result.push(placed(row, own));
      continue;
    }
    if (row.lesson.kind === "test") last = [last, ...fixedOf(row.lesson.unit)].sort().at(-1) ?? last;
    const slot = slots.find((x) => x > last && x >= want) ?? slots.find((x) => x > last);
    const at = slot && byText.get(slot);
    if (!at) continue;
    result.push(placed(row, at));
    last = slot;
  }
  const used = new Set(result.map(slotText));
  const moved = new Set<PlannedLesson>(open.filter((r) => !r.locked && (r.lesson.kind !== "reserve" || used.has(slotText(r)))));
  const spare = open.filter((r) => r.lesson.kind === "reserve" && moved.has(r));
  const empty = slots.filter((x) => !used.has(x) && open.some((r) => r.lesson.kind !== "reserve" && slotText(r) === x));
  const free = empty.flatMap((x, i) => {
    const [row, at] = [spare[i], byText.get(x)];
    return row && at ? [placed(row, at)] : [];
  });
  return [...rows.filter((r) => !moved.has(r)), ...result, ...free];
}

/** Puts one lesson on another period of its subject. The lessons between the two dates each move by one period. */
export function moveLesson(rows: PlannedLesson[], lessonId: string, to: Slot): PlannedLesson[] {
  const lesson = lessonOf(lessonId);
  const line = rows
    .filter((r) => isHeld(r) && !r.partly && r.lesson.subjectId === lesson?.subjectId && (!r.locked || r.lesson.id === lessonId))
    .sort((a, b) => slotText(a).localeCompare(slotText(b)));
  const at = line.findIndex((r) => r.lesson.id === lessonId);
  const goal = line.findIndex((r) => sameSlot(r, to));
  if (at < 0 || goal < 0 || at === goal) return rows;
  const order = line.filter((_, i) => i !== at);
  order.splice(goal, 0, ...line.slice(at, at + 1));
  const next = new Map(order.map((row, i) => [row, placed(row, line[i] ?? row)]));
  return rows.map((r) => next.get(r) ?? r);
}

/** Takes the lessons of these days out, and gives each one the next period of its subject after them. */
export function closeDays(rows: PlannedLesson[], dates: IsoDate[]): PlannedLesson[] {
  const lost = rows.filter((r) => isHeld(r) && dates.includes(r.date));
  const last = dates.at(-1) ?? "";
  return [...new Set(lost.map((r) => r.lesson.subjectId))].reduce((all, subjectId) => {
    const [from] = all.filter((r) => isHeld(r) && r.lesson.subjectId === subjectId && r.date > last).sort((a, b) => slotText(a).localeCompare(slotText(b)));
    const lessons = lost.filter((r) => r.lesson.subjectId === subjectId && r.lesson.kind !== "reserve").map((r) => ({ id: r.lesson.id, at: { date: r.date, period: r.period } }));
    return from ? catchUp(all, { type: "catchup", subjectId, lessons, from: { date: from.date, period: from.period }, fixed: {} }) : all;
  }, rows.filter((r) => !lost.includes(r)));
}

function apply(rows: PlannedLesson[], event: PlanEvent): PlannedLesson[] {
  switch (event.type) {
    case "notHeld":
    case "partly":
      return rows.map((r) => (isHeld(r) && r.lesson.id === event.lessonId && sameSlot(r, event.at) ? { ...r, [event.type]: true } : r));
    case "catchup":
      return catchUp(rows, event);
    case "recording":
      return [...rows, ...event.lessonIds.flatMap((id) => {
        const lesson = lessonOf(id);
        return lesson ? [{ lesson, date: event.date, period: 0, recordingOnly: true }] : [];
      })];
    case "move":
      return moveLesson(rows, event.lessonId, event.to);
    case "lock":
      return rows.map((r) => (isHeld(r) && r.lesson.id === event.lessonId ? { ...r, locked: event.on } : r));
  }
}
/** The class of an event. All its lessons are in one class. */
export const classOfEvent = (event: PlanEvent): string =>
  classOf("lessonId" in event ? event.lessonId : event.type === "recording" ? (event.lessonIds[0] ?? "") : (event.lessons[0]?.id ?? ""));

const cache = new WeakMap<PlannedLesson[], WeakMap<PlanEvent[], PlannedLesson[]>>();
/** The published plan with everything that changed after it. */
export function withEvents(rows: PlannedLesson[], events: PlanEvent[]): PlannedLesson[] {
  if (events.length === 0) return rows;
  const known = cache.get(rows) ?? new WeakMap<PlanEvent[], PlannedLesson[]>();
  cache.set(rows, known);
  const result = known.get(events) ?? events.reduce(apply, rows);
  known.set(events, result);
  return result;
}

/** Every lesson that is on another date after a change. */
export function movesBetween(before: PlannedLesson[], after: PlannedLesson[]): LessonMove[] {
  const old = new Map<string, Slot>();
  for (const r of before) if (!r.recordingOnly && r.lesson.kind !== "reserve") old.set(r.lesson.id, { date: r.date, period: r.period });
  return after
    .filter((r) => isHeld(r) && r.lesson.kind !== "reserve")
    .flatMap((r): LessonMove[] => {
      // A lesson that had no date counts from its first date in the year plan.
      const from = old.get(r.lesson.id) ?? { date: r.lesson.date, period: r.lesson.period };
      return !sameSlot(from, r) ? [{ id: r.lesson.id, title: r.lesson.title, from, to: { date: r.date, period: r.period } }] : [];
    })
    .sort((a, b) => slotText(a.to).localeCompare(slotText(b.to)));
}
export const lastDate = (rows: { to: Slot }[]): IsoDate => rows.at(-1)?.to.date ?? "";
