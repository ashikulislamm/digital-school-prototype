"use client";

import { Check } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { AiNote } from "@/components/school/ai-note";
import { MathText } from "@/components/school/math-text";
import { StatusLabel } from "@/components/school/status-label";
import { DeskPlanNotReady, EmptyState } from "@/components/shell/empty-state";
import { MarkedTests } from "@/components/shell/marked-tests";
import { Button } from "@/components/ui/button";
import { TextField } from "@/components/ui/text-field";
import { toast } from "@/components/ui/toast";
import { exam, students, submissions } from "@/lib/data";
import { reopenMark, sendMarks, setMark } from "@/lib/story/actions";
import { answersLeft, examController, examTeacher, markDecision, questionById } from "@/lib/story/exam";
import { useStory, type MarkDecision } from "@/lib/story/store";
import { markedTests, nextTest } from "@/lib/story/tests";
import type { WrittenAnswer } from "@/lib/types";

const { items, alreadyChecked } = submissions;
/** Below this, the teacher is asked to read with care. */
const LOW = 60;
const studentName = (id: string) => students.find((s) => s.id === id)?.name ?? "";
const shortSkill = (item: WrittenAnswer) => questionById(item.questionId)?.skill ?? "";

/** The written answers that a person must check. The teacher has the last word on every mark. */
export function Marking() {
  const story = useStory();
  const asked = useSearchParams().get("answer");
  const heading = useRef<HTMLHeadingElement>(null);
  const moved = useRef(false);
  useEffect(() => {
    if (!moved.current) return;
    moved.current = false;
    heading.current?.focus();
  });
  if (story.marksStatus === "none") {
    if (story.planStatus !== "published") return <DeskPlanNotReady />;
    return (
      <div className="flex flex-col gap-10">
        <EmptyState title="Nothing to check">{`Written answers come here after a test. ${nextTest(story, exam.subjectId)}`}</EmptyState>
        <MarkedTests title="Earlier tests" tests={markedTests(story, exam.subjectId)} />
      </div>
    );
  }
  const left = answersLeft(story);
  const item = items.find((i) => i.id === asked) ?? left[0] ?? items[0];
  const question = item && questionById(item.questionId);
  if (!item || !question) return null;
  const show = (id: string) => {
    moved.current = true;
    window.history.replaceState(null, "", `?answer=${id}`);
  };
  const decide = (mark: number, reason?: string) => {
    setMark(item.id, mark, reason);
    show(left.find((i) => i.id !== item.id)?.id ?? item.id);
  };
  return (
    <div className="flex flex-col gap-6">
      <State left={left.length} />
      <div className="grid items-start gap-6 desk:grid-cols-[13rem_minmax(0,1fr)] laptop:gap-8">
        <section aria-labelledby="answers">
          <h2 id="answers" className="mb-2 text-lg">Answers</h2>
          <ol className="grid gap-px border bg-line tablet:grid-cols-3 desk:grid-cols-1">
            {items.map((i) => {
              const decision = markDecision(story, i);
              return (
                <li key={i.id} className="bg-paper">
                  <button
                    type="button"
                    aria-current={i === item ? "true" : undefined}
                    onClick={() => show(i.id)}
                    className={`flex min-h-tap w-full items-center justify-between gap-2 px-3 py-2 text-left leading-snug ${i === item ? "bg-board-tint" : "hover:bg-board-tint"}`}
                  >
                    <span className="min-w-0">
                      <span className="block font-medium">{studentName(i.studentId)}</span>
                      <span className="block text-sm text-ink-2">{shortSkill(i)}</span>
                    </span>
                    {decision && <span className="flex shrink-0 items-center gap-1 font-medium"><Check aria-hidden size={18} /><span className="sr-only">Checked, </span>{decision.mark}/{i.maxMark}</span>}
                  </button>
                </li>
              );
            })}
          </ol>
        </section>
        <div className="@container">
          <div className="grid items-start gap-6 @2xl:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] @2xl:gap-8">
            <section aria-labelledby="answer" className="flex flex-col gap-4">
              <div>
                <h2 id="answer" ref={heading} tabIndex={-1} className="scroll-mt-4 text-lg outline-none">{studentName(item.studentId)}</h2>
                <p><MathText text={question.text} /></p>
              </div>
              <figure className="border border-line-strong bg-paper p-4">
                <figcaption className="mb-1 text-sm text-ink-2">The student&apos;s answer</figcaption>
                <blockquote className="text-lg"><MathText text={item.answer} /></blockquote>
              </figure>
              <div>
                <h3 className="mb-1">Marking guide</h3>
                <ul className="list-disc pl-5">{question.guide?.map((line) => <li key={line}>{line}</li>)}</ul>
                <p className="mt-2 text-ink-2">Expected answer: <MathText text={question.answer} /></p>
              </div>
            </section>
            <Mark key={item.id} item={item} decision={markDecision(story, item)} fixed={story.marksStatus !== "waiting"} onDecide={decide} />
          </div>
        </div>
      </div>
      <MarkedTests title="Earlier tests" tests={markedTests(story, exam.subjectId)} />
    </div>
  );
}

function State({ left }: { left: number }) {
  const status = useStory((s) => s.marksStatus);
  const comment = useStory((s) => s.comments.results);
  if (status !== "waiting") {
    const waiting = status === "waitingApproval";
    return (
      <section aria-labelledby="state">
        <h2 id="state" className="flex flex-wrap items-center gap-x-3 gap-y-1 text-lg">
          {waiting ? `The results are with ${examController}` : "The results are published"}
          <StatusLabel status={waiting ? "waiting" : "approved"} />
        </h2>
        <p>{alreadyChecked + items.length} written answers are checked.</p>
      </section>
    );
  }
  return (
    <section aria-labelledby="state" className="flex flex-col items-start gap-3">
      <div aria-live="polite">
        <h2 id="state" className="text-lg">{left > 0 ? `${alreadyChecked + items.length - left} already checked, ${left} left` : "All written answers are checked"}</h2>
        <p>Fractions topic test, Class 5. The short questions are marked already.</p>
      </div>
      {comment && <p className="border-l-4 border-board pl-4"><span className="font-medium">Sent back by {examController}:</span> {comment}</p>}
      {left === 0 && <Button look="solid" onClick={() => { sendMarks(); toast(`Results sent to ${examController}`); }}>Send results for approval</Button>}
    </section>
  );
}

function Mark({ item, decision, fixed, onDecide }: { item: WrittenAnswer; decision?: MarkDecision; fixed: boolean; onDecide: (mark: number, reason?: string) => void }) {
  const [other, setOther] = useState<number | null>(null);
  const [reason, setReason] = useState("");
  const low = item.confidence < LOW;
  const { suggestedMark, maxMark } = item;
  return (
    <section aria-label="Mark" className="flex flex-col gap-4">
      <AiNote source={`${item.confidence}% sure`} checker={examTeacher} checkedBy={decision ? examTeacher : undefined}>
        <p className="font-display text-lg font-semibold">Suggested mark: {suggestedMark} out of {maxMark}</p>
        <p>{item.suggestionReason}</p>
        {low && !decision && <p className="mt-2 font-medium text-red">Low confidence, please read carefully.</p>}
        {!decision && <Button look="solid" className="mt-3" onClick={() => onDecide(suggestedMark)}>Accept {suggestedMark} out of {maxMark}</Button>}
      </AiNote>
      {decision ? (
        <div>
          <p className="font-display text-lg font-semibold">Final mark: {decision.mark} out of {maxMark}</p>
          {decision.reason && <p>Reason: {decision.reason}</p>}
          {!fixed && <Button className="mt-3" onClick={() => reopenMark(item.id)}>Change this mark</Button>}
        </div>
      ) : (
        <form className="flex flex-col gap-3" onSubmit={(event) => { event.preventDefault(); if (other !== null && reason.trim()) onDecide(other, reason.trim()); }}>
          <div role="group" aria-labelledby="own">
            <p id="own" className="mb-2 font-medium">Or give another mark</p>
            <div className="grid grid-cols-5 gap-2">
              {Array.from({ length: maxMark + 1 }, (_, mark) => (
                <Button key={mark} aria-pressed={other === mark} disabled={mark === suggestedMark} onClick={() => setOther(mark)} className="px-0 text-lg disabled:opacity-40 aria-pressed:border-2 aria-pressed:border-board aria-pressed:bg-board-tint">{mark}</Button>
              ))}
            </div>
          </div>
          {other !== null && (
            <>
              <TextField autoFocus label={`Why ${other} and not ${suggestedMark}?`} help="The exam controller sees this reason." value={reason} onChange={setReason} />
              <Button look="solid" type="submit" disabled={!reason.trim()} className="self-start disabled:opacity-40">Save {other} out of {maxMark}</Button>
            </>
          )}
        </form>
      )}
    </section>
  );
}
