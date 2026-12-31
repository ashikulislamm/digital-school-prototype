"use client";

import { MathText } from "@/components/school/math-text";
import { exam, questionDrafts } from "@/lib/data";
import { draftDecision } from "@/lib/story/exam";
import { useStory } from "@/lib/story/store";

/** Every approved question of the topic, by skill. Drafts join it when the teacher approves them. */
export function QuestionBank() {
  const story = useStory();
  const added = questionDrafts.flatMap((d) => {
    const decision = draftDecision(story, d);
    return decision?.status === "approved" ? [{ id: d.id, skill: d.skill, text: decision.text, answer: decision.answer, options: undefined }] : [];
  });
  const questions = [...exam.questions, ...added];
  const skills = [...new Set(exam.blueprint.map((b) => b.skill))];
  return (
    <section aria-labelledby="bank">
      <h2 id="bank" className="text-lg">Question bank: Fractions</h2>
      <p className="mb-2">{questions.length} approved questions. The target is {exam.bankTarget} for each skill.</p>
      <div className="divide-y border-y bg-paper">
        {skills.map((skill) => {
          const own = questions.filter((q) => q.skill === skill);
          const full = own.length >= exam.bankTarget;
          return (
            <details key={skill}>
              <summary className="min-h-tap cursor-pointer px-3 py-3 leading-snug hover:bg-board-tint">
                <span className="ml-1 inline-flex w-[calc(100%-2rem)] flex-wrap justify-between gap-x-4 align-middle">
                  <span className="font-medium">{skill}</span>
                  <span className={full ? "" : "font-medium"}>{own.length} of {exam.bankTarget}{!full && `, ${exam.bankTarget - own.length} more needed`}</span>
                </span>
              </summary>
              <ol className="divide-y border-t px-3">
                {own.map((q) => (
                  <li key={q.id} className="flex flex-wrap justify-between gap-x-6 py-2">
                    <span className="min-w-0 flex-1 basis-60"><MathText text={q.text} /></span>
                    <span className="text-ink-2">Answer: <MathText text={q.answer} /></span>
                  </li>
                ))}
              </ol>
            </details>
          );
        })}
      </div>
    </section>
  );
}
