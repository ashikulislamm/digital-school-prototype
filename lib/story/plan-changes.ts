import type { PlannedLesson, Slot } from "@/lib/types";
import { dateOf } from "./clock";
import { class5View, classOf, forGroup, type ClassView } from "./lessons";
import { isHeld, moveLesson, movesBetween, sameSlot, slotText } from "./replan";
import { planOf } from "./selectors";
import type { StoryState } from "./store";

/** Moving and locking one lesson in the plan of a class. */

/** The lessons of a topic that are still to come, in order. */
export const topicLessons = (s: StoryState, topicId: string, { classId, group }: ClassView = class5View): PlannedLesson[] =>
  forGroup(planOf(s, classId), classId, group)
    .filter((r) => isHeld(r) && r.lesson.kind !== "reserve" && `${r.lesson.subjectId}-${r.lesson.unit}` === topicId && r.date > dateOf(s.now))
    .sort((a, b) => slotText(a).localeCompare(slotText(b)));

/** How many periods later a topic test can move. */
const LATER = 5;
/**
 * Where a lesson can go. A lesson stays in its topic, before the test. A test stays after its lessons, and
 * moves by a few periods at most. Locked lessons keep their place.
 */
export function moveChoices(s: StoryState, row: PlannedLesson): Slot[] {
  const line = planOf(s, classOf(row.lesson.id))
    .filter((r) => isHeld(r) && !r.partly && !r.locked && r.lesson.subjectId === row.lesson.subjectId && r.date > dateOf(s.now))
    .sort((a, b) => slotText(a).localeCompare(slotText(b)));
  const at = line.findIndex((r) => sameSlot(r, row));
  const self = line[at];
  const inTopic = (r: PlannedLesson) => r.lesson.unit === row.lesson.unit && r.lesson.kind !== "reserve" && r.lesson.kind !== "test";
  const found = row.lesson.kind === "test" ? line.slice(at + 1, at + 1 + LATER) : line.filter((r) => inTopic(r) && r !== self);
  return found.map(({ date, period }) => ({ date, period }));
}
export const movePreview = (s: StoryState, lessonId: string, to: Slot, { classId, group }: ClassView = class5View) => {
  const now = forGroup(planOf(s, classId), classId, group);
  return movesBetween(now, moveLesson(now, lessonId, to));
};
