import { catchup, exam, personas, questionDrafts, submissions } from "@/lib/data";
import { digits, formatDate } from "@/lib/text/dates";
import { textIn, type TextIn } from "@/lib/text/titles";
import { translate } from "@/lib/text/translate";
import type { Language, Question, QuestionDraft, Slot, WrittenAnswer } from "@/lib/types";
import {
  class5Plan, currentScene, finalMark, questionsFor, sameAnswer, startOf, TULI, tuliAnswers,
} from "./selectors";
import { sceneById, type MarkDecision, type QuestionDecision, type StoryState } from "./store";

/** The Fractions topic test: questions, paper, marking and results. */

export const examTeacher = personas.find((p) => p.id === "teacher")?.name ?? "";
export const examController = personas.find((p) => p.id === "examController")?.name ?? "";

/** The questions are drafted on the day before the test, in scene 5. */
export const testPrepared = (s: StoryState) => currentScene(s).number >= sceneById("paper").number;
/** Where the test is in the live plan. */
export const testSlot = (s: StoryState): Slot | undefined =>
  s.planStatus !== "published"
    ? undefined
    : class5Plan(s).find(
        (row) => row.lesson.kind === "test" && row.lesson.subjectId === exam.subjectId && row.lesson.unitName === catchup.unitName,
      );
/** "Thursday 22 April, 10:30" */
export function testWhen(s: StoryState): string {
  const slot = testSlot(s);
  return slot ? `${formatDate(slot.date)}, ${startOf(slot.period)}` : "";
}

/* Drafted questions */

/** What the teacher decided. A story that starts later has every draft approved, with the right answer. */
export function draftDecision(s: StoryState, draft: QuestionDraft): QuestionDecision | undefined {
  const decided = s.questionDecisions[draft.id];
  if (decided || !s.questionsApproved) return decided;
  return { status: "approved", text: draft.text, answer: draft.corrected ?? draft.answer };
}
export const draftsLeft = (s: StoryState) => questionDrafts.filter((d) => !draftDecision(s, d));
/** The demo knows which draft has a wrong answer. Only its corrected answer can be approved. */
export const needsCorrection = (draft: QuestionDraft, answer: string) =>
  draft.corrected !== undefined && !sameAnswer(answer, draft.corrected);

/* The paper */

export interface PaperPlace {
  slot: number;
  skill: string;
  type: string;
  marks: number;
  /** The question of each student, with its number in that student's own order. */
  questions: { number: number; question: Question }[];
}
/** The papers of two students, place by place. */
export function comparePapers(first: string, second: string): { places: PaperPlace[]; different: number } {
  const papers = [questionsFor(first), questionsFor(second)];
  const places = exam.blueprint.map((place) => ({
    ...place,
    questions: papers.flatMap((paper) => {
      const at = paper.findIndex((q) => q.slot === place.slot);
      const question = paper[at];
      return question ? [{ number: at + 1, question }] : [];
    }),
  }));
  return { places, different: places.filter((p) => p.questions[0]?.question.id !== p.questions[1]?.question.id).length };
}

/* Marking */

/** The teacher's mark. After the marking, a story that starts later uses the marks in the demo data. */
export function markDecision(s: StoryState, item: WrittenAnswer): MarkDecision | undefined {
  const decided = s.markDecisions[item.id];
  if (decided || s.marksStatus === "none" || s.marksStatus === "waiting") return decided;
  return { mark: item.expectedFinalMark, reason: item.expectedReason ?? "" };
}
export const answersLeft = (s: StoryState) => submissions.items.filter((i) => !markDecision(s, i));
/** Marks that differ from the suggestion, with the reason. */
export const changedMarks = (s: StoryState) =>
  submissions.items.flatMap((item) => {
    const decision = markDecision(s, item);
    return decision && decision.mark !== item.suggestedMark ? [{ item, ...decision }] : [];
  });
export const questionById = (id: string) => exam.questions.find((q) => q.id === id);

/* Tuli's paper */

export const tuliQuestions = questionsFor(TULI);
export const questionText = (q: Question, lang: Language): TextIn => textIn(q.text, q.textBn, lang);

/** An answer as Tuli reads it. Words that were typed in English stay marked as English. */
export function answerText(q: Question, answer: string, lang: Language): TextIn {
  if (q.type === "truefalse") return { text: translate(lang, answer === "True" ? "exam.true" : "exam.false"), lang };
  if (answer === q.answer && q.answerBn) return textIn(q.answer, q.answerBn, lang);
  return /[a-z]/i.test(answer) ? { text: answer, lang: "en" } : { text: digits(answer, lang), lang };
}

export interface QuestionResult {
  number: number;
  question: Question;
  answer: string;
  mark: number;
}
/** Each question with its mark. Written answers are the ones that the teacher marked. */
export function tuliQuestionResults(s: StoryState): QuestionResult[] {
  const answers = tuliAnswers(s);
  return tuliQuestions.map((question, index) => {
    const written = submissions.items.find((i) => i.studentId === TULI && i.questionId === question.id);
    const answer = written?.answer ?? answers[question.id] ?? "";
    const mark = written ? finalMark(s, written) : sameAnswer(answer, question.answer) ? question.marks : 0;
    return { number: index + 1, question, answer, mark };
  });
}
