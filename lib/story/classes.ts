import { lessonContent, otherStudents, students } from "@/lib/data";
import type { ClassLog, ClassSlot } from "@/lib/types";
import type { StoryState } from "./store";

/** Live classes: which one is on, who is there and how it ended. */

export const slotKey = ({ date, classId, period }: ClassSlot) => `${date}-${classId}-${period}`;
export const slotOf = (key: string): ClassSlot => {
  const [year, month, day, classId = "", period] = key.split("-");
  return { date: `${year}-${month}-${day}`, classId, period: Number(period) };
};
/** The Mathematics class of 12 April, which has a flag of its own in data/story.json. */
export const STORY_CLASS: ClassSlot = { date: "2027-04-12", classId: "c5", period: 2 };
export const isStoryClass = (slot: ClassSlot) => slotKey(slot) === slotKey(STORY_CLASS);

/** Undefined for a class that nobody started or finished on screen. */
export function classLog(s: StoryState, slot: ClassSlot): ClassLog | undefined {
  const log = s.classLog[slotKey(slot)];
  if (!isStoryClass(slot) || s.sceneId !== "day") return log;
  return s.mathsClass === "planned" ? undefined : { ...log, status: s.mathsClass };
}

export interface ClassStudent {
  roll: number;
  name: string;
  initials: string;
}
const initialsOf = (name: string) => name.split(" ").map((part) => part.charAt(0)).slice(0, 2).join("");
export const classStudents = (classId: string): ClassStudent[] =>
  classId === "c5"
    ? students
    : (otherStudents.classes[classId] ?? []).map((name, i) => ({ roll: i + 1, name, initials: initialsOf(name) }));

export function absentRolls(s: StoryState, slot: ClassSlot): number[] {
  const { attendance, usuallyAbsent } = lessonContent;
  return s.attendance[slotKey(slot)] ?? (isStoryClass(slot) ? attendance.absentRolls : (usuallyAbsent[slot.classId] ?? []));
}
const TULI_ROLL = 7;
export const tuliWasThere = (s: StoryState, slot: ClassSlot) => !absentRolls(s, slot).includes(TULI_ROLL);
