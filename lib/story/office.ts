import type { Status } from "@/components/school/status-label";
import { catchup, classes, subjects } from "@/lib/data";
import { capital, count, listed, numberWord } from "@/lib/text/numbers";
import type { ProgressStatus, SubjectProgress } from "@/lib/types";
import { className, subjectName } from "./rows";
import { progressTable } from "./selectors";
import type { StoryState } from "./store";

/** Progress in words, for the office and the teacher. */

export const statusLabel: Record<ProgressStatus, Status> = { "on-time": "onTime", "at-risk": "atRisk", behind: "behind" };
export const cellId = (cell: { classId: string; subjectId: string }) => `${cell.classId}-${cell.subjectId}`;
export const cellName = (cell: SubjectProgress) => `${className(cell.classId)} ${subjectName(cell.subjectId, "en")}`;
export const isClass5Maths = (cell: SubjectProgress) => cell.classId === catchup.classId && cell.subjectId === catchup.subjectId;

/** One row for each class, with its subjects in the usual order. */
export const progressRows = (s: StoryState) => {
  const cells = progressTable(s);
  return classes.map((c) => ({
    id: c.id,
    name: c.name,
    cells: subjects.map((subject) => cells.find((x) => x.classId === c.id && x.subjectId === subject.id)),
  }));
};
/** Behind first, then at risk. */
export const needsAttention = (s: StoryState) => {
  const cells = progressTable(s);
  return [...cells.filter((c) => c.status === "behind"), ...cells.filter((c) => c.status === "at-risk")];
};

/** "Class 7 Science is behind. Two classes need attention." */
export function progressSummary(s: StoryState): string {
  const cells = needsAttention(s);
  const behind = cells.filter((c) => c.status === "behind").map(cellName);
  const number = new Set(cells.map((c) => c.classId)).size;
  if (number === 0) return "Every class is on time.";
  const first = behind.length > 0 ? `${listed(behind)} ${behind.length === 1 ? "is" : "are"} behind. ` : "";
  return `${first}${capital(numberWord(number))} ${number === 1 ? "class needs" : "classes need"} attention.`;
}

const EXAM = "before the half-yearly exam";
/** Why a subject has its status, in one sentence. */
export function progressReason(cell: SubjectProgress): string {
  const { slack, reserveLeft, status } = cell;
  const reserve = count(reserveLeft, "reserve period");
  if (status === "on-time") return `${reserveLeft === 1 ? "Its 1 reserve period" : `All ${reserve}`} ${EXAM} ${reserveLeft === 1 ? "is" : "are"} still free.`;
  if (status === "at-risk") return `It has ${reserve} ${EXAM}, and ${reserveLeft - slack} of them ${reserveLeft - slack === 1 ? "is" : "are"} needed to catch up.`;
  const short = `It needs ${count(-slack, "more period")} than there ${slack === -1 ? "is" : "are"} ${EXAM}`;
  return reserveLeft > 0 ? `${short}, even with its ${reserve}.` : `${short}. No reserve period is left.`;
}
