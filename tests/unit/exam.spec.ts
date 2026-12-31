import { expect, test } from "@playwright/test";
import { exam, questionDrafts, results, submissions } from "@/lib/data";
import * as act from "@/lib/story/actions";
import * as see from "@/lib/story/exam";
import { classAverage, classResults, sameAnswer, tuliResult } from "@/lib/story/selectors";
import { useStory } from "@/lib/story/store";

const now = () => useStory.getState();

test("the wrong draft must be corrected, and later scenes show it corrected", () => {
  act.openScene("paper");
  expect(see.draftsLeft(now())).toHaveLength(4);
  const [first, wrong] = questionDrafts;
  if (!first || !wrong) throw new Error("drafts");
  expect([see.needsCorrection(first, first.answer), see.needsCorrection(wrong, wrong.answer), see.needsCorrection(wrong, " 3/4 ")]).toEqual([false, true, false]);
  act.decideQuestion("d1", { status: "approved", text: first.text, answer: first.answer });
  expect(see.draftsLeft(now()).map((d) => d.id)).toEqual(["d2", "d3", "d4"]);
  act.reopenQuestion("d1");
  expect(see.draftsLeft(now())).toHaveLength(4);
  act.openScene("exam");
  expect(see.draftsLeft(now())).toEqual([]);
  expect(see.draftDecision(now(), wrong)).toMatchObject({ status: "approved", answer: "3/4" });
});

test("two papers have the same places, and Tuli and Arman share no question", () => {
  const pair = see.comparePapers("s07", "s01");
  expect(pair.different).toBe(8);
  for (const place of pair.places) {
    expect(place.questions).toHaveLength(2);
    for (const { question, number } of place.questions) {
      expect([question.skill, question.marks]).toEqual([place.skill, place.marks]);
      expect(number).toBeGreaterThan(0);
    }
  }
  const all = exam.studentSets.map((s) => s.studentId);
  for (const a of all) for (const b of all) if (a !== b) expect(see.comparePapers(a, b).different).toBeGreaterThanOrEqual(0);
});

test("a changed mark shows in the exam controller's list, in the total and in the average", () => {
  act.openScene("results");
  expect(see.answersLeft(now())).toHaveLength(6);
  const m4 = submissions.items.find((i) => i.id === "m4");
  for (const item of submissions.items) if (item !== m4) act.setMark(item.id, item.suggestedMark);
  act.setMark("m4", 2, "Half of the working is right");
  act.sendMarks();
  expect(see.changedMarks(now()).map(({ item, mark, reason }) => [item.id, mark, reason])).toEqual([["m4", 2, "Half of the working is right"]]);
  expect(classResults(now()).find((r) => r.studentId === "s05")).toMatchObject({ written: 3, total: 9 });
  expect(classAverage(now())).toBe(13);
  // Published results stay the same in the next scene.
  act.publishResults();
  act.requestRemarking({ questionId: "q8a", reason: "Please read it again" });
  act.openScene("closure");
  expect(see.changedMarks(now())[0]?.mark).toBe(2);
  expect(now().remarkRequest?.questionId).toBe("q8a");
  // Opening the marking again starts it from the beginning.
  act.openScene("results");
  expect(see.answersLeft(now())).toHaveLength(6);
  expect(now().remarkRequest).toBeNull();
});

test("a scene that starts after the marking shows the change from the demo data", () => {
  act.openScene("closure");
  expect(see.changedMarks(now()).map(({ item, mark, reason }) => [item.id, mark, reason])).toEqual([["m4", 4, "Different method, correct"]]);
  expect(classAverage(now())).toBe(results.classAverage);
});

test("Tuli's marks for each question add up to the total", () => {
  act.openScene("exam");
  act.fillTuliAnswers();
  act.startExam();
  expect(Object.keys(now().examAnswers)).toHaveLength(8);
  act.answerQuestion("q3a", "১৫");
  act.answerQuestion("q1a", "1/4");
  act.submitExam();
  act.openScene("results");
  act.publishResults();
  const rows = see.tuliQuestionResults(now());
  const total = tuliResult(now());
  expect(rows.reduce((sum, r) => sum + r.mark, 0)).toBe(total?.total);
  expect(total).toMatchObject({ objective: 8, written: 7, total: 15 });
  expect(rows.find((r) => r.question.id === "q3a")?.mark).toBe(2);
});

test("answers are compared without spaces, and Bangla digits count", () => {
  expect(sameAnswer(" ১৭/৫", "17/5")).toBe(true);
  expect(sameAnswer("6/5", "17/5")).toBe(false);
});

test("all texts Tuli reads in the test and practice are in both languages", () => {
  for (const q of see.tuliQuestions) {
    expect(q.textBn, q.id).toBeTruthy();
    // The numbers must be the same in both languages.
    const numbers = (text = "") => (text.match(/\d+/g) ?? []).sort();
    expect(numbers(q.textBn), q.id).toEqual(numbers(q.text));
  }
  for (const p of results.tuli.practice) expect([p.textBn, p.explainBn].every(Boolean)).toBe(true);
});
