import { approvalHistory, catchup, closure, exam, personas } from "@/lib/data";
import type { Decision, PersonaId } from "@/lib/types";
import { className, subjectName } from "./rows";
import type { StoryApproval } from "./selectors";
import { sceneById, type StoryState } from "./store";

/** What the story asks to approve, in the words of the lists. */

const name = (id: PersonaId) => personas.find((p) => p.id === id)?.name ?? "";
const test = `${className(exam.classId)}, ${exam.title}`;

export const storyApprovals: Record<StoryApproval["id"], Pick<Decision, "person" | "type" | "title" | "from">> = {
  yearPlan: { person: "coordinator", type: "Year plan", title: "Draft plan for all ten classes", from: "Digital School" },
  catchup: { person: "coordinator", type: "Catch-up plan", title: `${className(catchup.classId)} ${subjectName(catchup.subjectId, "en")}: ${catchup.unitName}`, from: name("teacher") },
  closure: { person: "coordinator", type: "Closure", title: closure.notice.title, from: closure.notice.source },
  paper: { person: "examController", type: "Exam paper", title: test, from: name("teacher") },
  results: { person: "examController", type: "Results", title: test, from: name("teacher") },
  remark: { person: "examController", type: "Re-marking", title: `${name("student")}: one answer to check again`, from: name("guardian") },
};
/** Decisions so far, newest first. */
export const decidedBy = (s: StoryState, person: PersonaId): Decision[] =>
  [...approvalHistory.items.filter((d) => d.at < sceneById(s.sceneId).now), ...s.decisions].filter((d) => d.person === person).reverse();
