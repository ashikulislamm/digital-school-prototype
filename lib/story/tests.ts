import { class5, earlierTests, students } from "@/lib/data";
import type { Lesson, LocalText, PlannedLesson, Slot } from "@/lib/types";
import { formatDate } from "@/lib/text/dates";
import { dateOf } from "./clock";
import { isHeld, slotText } from "./replan";
import { class5Plan, periodState, TULI, yearDays } from "./selectors";
import type { StoryState } from "./store";

/** Every topic test of Class 5: marked, still to come, or missed by a student. */

const lessonById = new Map(class5.lessons.map((l) => [l.id, l]));

export interface MarkedTest {
  lesson: Lesson;
  /** The day of the test. */
  date: string;
  totalMarks: number;
  /** null for a student who was absent. */
  marks: { studentId: string; name: string; mark: number | null }[];
  average: number;
  tuliComment: LocalText | null;
}
/** Tests with published results, newest first. */
export function markedTests(s: StoryState, subjectId?: string): MarkedTest[] {
  const today = dateOf(s.now);
  return earlierTests.items
    .filter((t) => t.publishedOn <= today)
    .flatMap((t): MarkedTest[] => {
      const lesson = lessonById.get(t.lessonId);
      if (!lesson || (subjectId && lesson.subjectId !== subjectId)) return [];
      const marks = students.map((x) => ({ studentId: x.id, name: x.name, mark: t.marks[x.id] ?? null }));
      const given = marks.flatMap((m) => (m.mark === null ? [] : [m.mark]));
      const average = Math.round((given.reduce((sum, m) => sum + m, 0) / given.length) * 10) / 10;
      return [{ lesson, date: lesson.date, totalMarks: earlierTests.totalMarks, marks, average, tuliComment: t.tuliComment }];
    })
    .sort((a, b) => b.date.localeCompare(a.date));
}
/** Tests from today on, in order. */
export const upcomingTests = (s: StoryState, subjectId?: string): PlannedLesson[] =>
  s.planStatus !== "published"
    ? []
    : class5Plan(s)
        .filter((r) => isHeld(r) && r.lesson.kind === "test" && (!subjectId || r.lesson.subjectId === subjectId) && r.date >= dateOf(s.now) && periodState(s, r) === "later")
        .sort((a, b) => slotText(a).localeCompare(slotText(b)));

/** "Fractions test on Tuesday 20 April", for the screens where nothing waits. */
export function nextTest(s: StoryState, subjectId?: string): string {
  const [next] = upcomingTests(s, subjectId);
  return next ? `The next test is ${next.lesson.title}, on ${formatDate(next.date)}.` : "";
}

/* Make-up tests */

/** After the last class of Class 5. */
const AFTER_SCHOOL = 7;
export interface MakeUp {
  key: string;
  lesson: Lesson;
  date: string;
  studentId: string;
  name: string;
  slot?: Slot;
}
export const makeUps = (s: StoryState): MakeUp[] =>
  markedTests(s).flatMap((test) =>
    test.marks.filter((m) => m.mark === null).map(({ studentId, name }) => {
      const key = `${test.lesson.id}-${studentId}`;
      return { key, lesson: test.lesson, date: test.date, studentId, name, slot: s.makeUps[key] };
    }),
  );
/** Tuli's own make-up tests that have a date. */
export const tuliMakeUps = (s: StoryState) => makeUps(s).filter((m): m is MakeUp & { slot: Slot } => m.studentId === TULI && m.slot !== undefined);
export const makeUpChoices = (s: StoryState): Slot[] =>
  yearDays(s, "examController").filter((d) => d.date > dateOf(s.now) && d.type === "school").slice(0, 8).map((d) => ({ date: d.date, period: AFTER_SCHOOL }));
