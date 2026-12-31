import { absence, catchup, teachers, timetable } from "@/lib/data";
import type { AbsencePeriod, ClassSlot, IsoDate } from "@/lib/types";
import type { StoryState } from "./store";

/** Who takes a class while the teacher is away. */

/** The teacher who signs in: Farhana. */
export const TEACHER = absence.teacherId;
const teachesMaths = teachers.filter((t) => t.id !== TEACHER && t.teaches === teachers.find((x) => x.id === TEACHER)?.teaches);

/** Every reported period, from the story and from the form. */
export const coverPeriods = (s: StoryState): AbsencePeriod[] => [...(s.absenceReported ? absence.periods : []), ...s.cover];
export const coverAt = (s: StoryState, { date, period, classId }: ClassSlot) =>
  coverPeriods(s).find((p) => p.date === date && p.period === period && p.classId === classId);

const isBusy = (teacherId: string, day: string, period: number) =>
  timetable.entries.some((e) => e.day === day && e.period === period && (e.teacherId === teacherId || e.parallel?.some((g) => g.teacherId === teacherId)));
/** The first teacher of the same subject who has no class then. */
export function findCover(slot: ClassSlot & { start: string }, day: string): AbsencePeriod {
  const checked = teachesMaths.map((t) => ({ teacherId: t.id, free: !isBusy(t.id, day, slot.period) }));
  const substituteId = checked.find((c) => c.free)?.teacherId ?? null;
  return { ...slot, checked, substituteId, result: substituteId ? "covered" : "missed" };
}
export const STORY_DATES: IsoDate[] = absence.dates;
export const MATHS = catchup.subjectId;
