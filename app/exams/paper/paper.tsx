"use client";

import { useState } from "react";
import { MathText } from "@/components/school/math-text";
import { StatusLabel } from "@/components/school/status-label";
import { DeskPlanNotReady, EmptyState } from "@/components/shell/empty-state";
import { SendBack } from "@/components/shell/send-back";
import { Button } from "@/components/ui/button";
import { SelectField } from "@/components/ui/select-field";
import { toast } from "@/components/ui/toast";
import { exam, students } from "@/lib/data";
import { approvePaper, sendPaperBack } from "@/lib/story/actions";
import { comparePapers, examTeacher, testWhen } from "@/lib/story/exam";
import { TULI } from "@/lib/story/selectors";
import { useStory } from "@/lib/story/store";
import { TestPlan } from "./test-plan";

const FIRST_OTHER = students.find((s) => s.id !== TULI)?.id ?? "";

export function Paper() {
  const story = useStory();
  const when = testWhen(story);
  if (story.paperStatus === "draft") {
    if (story.planStatus !== "published") return <DeskPlanNotReady />;
    return (
      <div className="flex flex-col gap-10">
        <EmptyState title="No paper waits for you">
          {`${examTeacher} checks the questions first. The Fractions test is on ${when}.`}
        </EmptyState>
        <TestPlan />
      </div>
    );
  }
  return (
    <div className="flex flex-col gap-8">
      <section aria-labelledby="state" className="flex flex-col items-start gap-3">
        <div role="status">
          <h2 id="state" className="flex flex-wrap items-center gap-x-3 gap-y-1 text-lg">
            {exam.title}
            <StatusLabel status={story.paperStatus === "approved" ? "approved" : "waiting"} />
          </h2>
          <p>
            {story.paperStatus === "waitingApproval" && `${examTeacher} checked the questions. ${students.length} student sets are ready for ${when}.`}
            {story.paperStatus === "approved" && (story.examStatus === "notStarted" ? `Locked until ${when}` : story.examStatus === "inProgress" ? "The test is on now." : `The test was held on ${when}.`)}
          </p>
        </div>
        {story.paperStatus === "waitingApproval" && (
          <div className="flex w-full flex-wrap gap-2 tablet:max-w-160">
            <Button look="solid" onClick={() => { approvePaper(); toast("Paper approved"); }}>Approve paper</Button>
            <SendBack help={`${examTeacher} reads this.`} onSend={(comment) => { sendPaperBack(comment); toast("Paper sent back"); }} />
          </div>
        )}
      </section>
      <div className="grid items-start gap-8 desk:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] laptop:gap-12">
        <Blueprint />
        <Compare />
      </div>
      <TestPlan />
    </div>
  );
}

/** The same eight places for every student. */
function Blueprint() {
  return (
    <section aria-labelledby="blueprint">
      <h2 id="blueprint" className="text-lg">What every paper has</h2>
      <p className="mb-2">{exam.blueprint.length} questions, {exam.totalMarks} marks, {exam.minutes} minutes.</p>
      <ol className="divide-y border-y bg-paper">
        {exam.blueprint.map((place) => (
          <li key={place.slot} className="flex items-baseline gap-3 px-3 py-2 leading-snug">
            <span className="w-4 shrink-0 text-right font-display font-semibold">{place.slot}</span>
            <span className="min-w-0 flex-1">
              <span className="block font-medium">{place.skill}</span>
              <span className="block text-sm text-ink-2">{place.type}, {place.difficulty.toLowerCase()}{place.fromTextbookExercise && ", from a textbook exercise"}</span>
            </span>
            <span className="shrink-0">{place.marks} marks</span>
          </li>
        ))}
      </ol>
    </section>
  );
}

/** Two students side by side, topic by topic. */
function Compare() {
  const [chosen, setChosen] = useState<[string, string]>([TULI, FIRST_OTHER]);
  const { places, different } = comparePapers(...chosen);
  const [first, second] = chosen;
  const total = places.length;
  const choose = (at: 0 | 1) => (id: string) => setChosen(at === 0 ? [id, second] : [first, id]);
  const options = (other: string) => students.filter((s) => s.id !== other).map((s) => <option key={s.id} value={s.id}>{s.name}</option>);
  return (
    <section aria-labelledby="compare">
      <h2 id="compare" className="mb-2 text-lg">Compare two students</h2>
      <div className="grid grid-cols-2 gap-3 laptop:gap-6">
        <SelectField label="First student" value={first} onChange={choose(0)}>{options(second)}</SelectField>
        <SelectField label="Second student" value={second} onChange={choose(1)}>{options(first)}</SelectField>
      </div>
      <p role="status" className="my-3 font-medium">
        {different === total ? "Different questions" : `${different} of ${total} questions are different`}, same topics, {exam.totalMarks} marks each.
      </p>
      <ol className="divide-y border-y bg-paper">
        {places.map((place) => (
          <li key={place.slot} className="p-3">
            <h3 className="text-base">{place.skill}, {place.marks} marks</h3>
            <div className="mt-1 grid grid-cols-2 gap-3 laptop:gap-6">
              {place.questions.map(({ number, question }, i) => (
                <div key={chosen[i]} className="min-w-0">
                  <p className="text-sm text-ink-2"><span className="sr-only">{students.find((s) => s.id === chosen[i])?.name}, </span>Question {number}</p>
                  <p><MathText text={question.text} /></p>
                </div>
              ))}
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
