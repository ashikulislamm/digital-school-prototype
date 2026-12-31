"use client";

import { Check, X } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { AiNote } from "@/components/school/ai-note";
import { MathText } from "@/components/school/math-text";
import { StatusLabel } from "@/components/school/status-label";
import { DeskPlanNotReady, EmptyState } from "@/components/shell/empty-state";
import { SendBack } from "@/components/shell/send-back";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { TextField } from "@/components/ui/text-field";
import { toast } from "@/components/ui/toast";
import { exam, questionDrafts } from "@/lib/data";
import { approveQuestions, decideQuestion, reopenQuestion } from "@/lib/story/actions";
import { draftDecision, draftsLeft, examController, examTeacher, needsCorrection, testPrepared, testWhen } from "@/lib/story/exam";
import { useStory, type QuestionDecision } from "@/lib/story/store";
import { nextTest } from "@/lib/story/tests";
import { capital, numberWord } from "@/lib/text/numbers";
import type { QuestionDraft } from "@/lib/types";
import { QuestionBank } from "./bank";

/** Four drafted questions, one at a time. Then the paper goes to the exam controller. */
export function CheckQuestions() {
  const story = useStory();
  const asked = useSearchParams().get("question");
  const heading = useRef<HTMLHeadingElement>(null);
  const moved = useRef(false);
  useEffect(() => {
    if (!moved.current) return;
    moved.current = false;
    heading.current?.focus();
  });
  if (!testPrepared(story)) {
    if (story.planStatus !== "published") return <DeskPlanNotReady />;
    return (
      <div className="flex flex-col gap-10">
        <EmptyState title="Nothing to check">{`New questions are drafted on the day before a topic test. ${nextTest(story, exam.subjectId)}`}</EmptyState>
        <QuestionBank />
      </div>
    );
  }
  const left = draftsLeft(story);
  const draft = questionDrafts.find((d) => d.id === asked) ?? left[0] ?? questionDrafts[0];
  if (!draft) return null;
  const show = (id: string) => {
    moved.current = true;
    window.history.replaceState(null, "", `?question=${id}`);
  };
  const decide = (id: string, decision: QuestionDecision) => {
    decideQuestion(id, decision);
    show(left.find((d) => d.id !== id)?.id ?? id);
  };
  const number = questionDrafts.indexOf(draft) + 1;
  return (
    <div className="flex flex-col gap-6">
      <State left={left.length} />
      <div role="group" aria-label="Drafted questions" className="grid grid-cols-2 gap-2 tablet:max-w-200 tablet:grid-cols-4">
        {questionDrafts.map((d, i) => {
          const status = draftDecision(story, d)?.status;
          const Icon = status === "approved" ? Check : X;
          return (
            <Button
              key={d.id}
              aria-label={`Question ${i + 1}${status ? `, ${status === "approved" ? "approved" : "sent back"}` : ""}`}
              aria-pressed={d === draft}
              onClick={() => show(d.id)}
              className="px-2 aria-pressed:border-2 aria-pressed:border-board aria-pressed:bg-board-tint"
            >
              {status && <Icon aria-hidden size={18} className="shrink-0" />}
              Question {i + 1}
            </Button>
          );
        })}
      </div>
      <div className="grid items-start gap-8 desk:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] laptop:gap-12">
        <section aria-labelledby="draft" className="flex flex-col gap-3">
          <h2 id="draft" ref={heading} tabIndex={-1} className="scroll-mt-4 text-lg outline-none">Question {number}: {draft.skill}</h2>
          <Draft key={draft.id} draft={draft} decision={draftDecision(story, draft)} fixed={story.questionsApproved} onDecide={(d) => decide(draft.id, d)} />
        </section>
        <About draft={draft} approved={draftDecision(story, draft)?.status === "approved"} />
      </div>
      <QuestionBank />
    </div>
  );
}

/** What is left, and the way to the exam controller. */
function State({ left }: { left: number }) {
  const story = useStory();
  const { paperStatus } = story;
  if (paperStatus !== "draft") {
    const waiting = paperStatus === "waitingApproval";
    return (
      <section aria-labelledby="state">
        <h2 id="state" className="flex flex-wrap items-center gap-x-3 gap-y-1 text-lg">
          {waiting ? `The paper is with ${examController}` : "The paper is approved"}
          <StatusLabel status={waiting ? "waiting" : "approved"} />
        </h2>
        <p>{waiting ? "The exam controller approves it before the test." : `The Fractions test: ${testWhen(story)}.`}</p>
      </section>
    );
  }
  return (
    <section aria-labelledby="state" className="flex flex-col items-start gap-3">
      <div aria-live="polite">
        <h2 id="state" className="text-lg">{left > 0 ? `${left} left to check` : "All questions are checked"}</h2>
        <p>{capital(numberWord(questionDrafts.length))} new questions were drafted from your lessons for the Fractions test on {testWhen(story)}.</p>
      </div>
      {story.comments.paper && <p className="border-l-4 border-board pl-4"><span className="font-medium">Sent back by {examController}:</span> {story.comments.paper}</p>}
      {left === 0 && <Button look="solid" onClick={() => { approveQuestions(); toast(`Paper sent to ${examController}`); }}>Send paper for approval</Button>}
    </section>
  );
}

function Draft({ draft, decision, fixed, onDecide }: { draft: QuestionDraft; decision?: QuestionDecision; fixed: boolean; onDecide: (decision: QuestionDecision) => void }) {
  const [edit, setEdit] = useState<{ text: string; answer: string; from: "text" | "answer" } | null>(null);
  const [asking, setAsking] = useState(false);
  const shown = decision ?? draft;
  const approve = (text: string, answer: string) => {
    if (needsCorrection(draft, answer)) setAsking(true);
    else onDecide({ status: "approved", text, answer });
  };
  const sentBack = decision?.status === "sentBack";
  return (
    <>
      <AiNote source={draft.source} checker={examTeacher} checkedBy={decision ? examTeacher : undefined}>
        <p className="text-lg"><MathText text={shown.text} /></p>
        <p className="mt-2">
          Answer: {shown.answer !== draft.answer && <del className="mr-1 text-ink-2 decoration-red"><MathText text={draft.answer} /></del>}
          <span className="font-medium"><MathText text={shown.answer} /></span>
        </p>
        {sentBack && <div className="mt-3"><p><span className="font-medium">Sent back:</span> {decision.comment}</p><p>This question stays out of the test.</p></div>}
        {decision && !fixed && <Button className="mt-3" onClick={() => reopenQuestion(draft.id)}>Check it again</Button>}
        {!decision && !edit && (
          <div className="mt-4 flex flex-wrap gap-2">
            <Button look="solid" onClick={() => approve(draft.text, draft.answer)}>Approve</Button>
            <Button onClick={() => setEdit({ text: draft.text, answer: draft.answer, from: "text" })}>Edit</Button>
            <SendBack help="A new draft is written with this comment." onSend={(comment) => onDecide({ status: "sentBack", text: draft.text, answer: draft.answer, comment })} />
          </div>
        )}
        {!decision && edit && (
          <form className="mt-4 flex flex-col gap-3" onSubmit={(event) => { event.preventDefault(); if (edit.text.trim() && edit.answer.trim()) approve(edit.text.trim(), edit.answer.trim()); }}>
            <TextField autoFocus={edit.from === "text"} label="Question" value={edit.text} onChange={(text) => setEdit({ ...edit, text })} />
            <TextField autoFocus={edit.from === "answer"} label="Answer" value={edit.answer} onChange={(answer) => setEdit({ ...edit, answer })} />
            <div className="flex flex-wrap gap-2">
              <Button look="solid" type="submit" disabled={!edit.text.trim() || !edit.answer.trim()} className="disabled:opacity-40">Save and approve</Button>
              <Button onClick={() => setEdit(null)}>Cancel</Button>
            </div>
          </form>
        )}
      </AiNote>
      <Dialog open={asking} onClose={() => setAsking(false)} title="Check the answer" text={draft.warning ?? ""}>
        <div className="flex flex-wrap gap-2">
          <Button look="solid" onClick={() => { setAsking(false); setEdit({ text: edit?.text ?? draft.text, answer: "", from: "answer" }); }}>Change the answer</Button>
          <Button onClick={() => setAsking(false)}>Not now</Button>
        </div>
      </Dialog>
    </>
  );
}

function About({ draft, approved }: { draft: QuestionDraft; approved: boolean }) {
  const inBank = exam.questions.filter((q) => q.skill === draft.skill).length + (approved ? 1 : 0);
  return (
    <section aria-labelledby="about">
      <h2 id="about" className="mb-2 text-lg">About this question</h2>
      <dl className="divide-y border-y bg-paper">
        {[["Topic", draft.skill], ["Difficulty", draft.difficulty], ["Approved questions on this topic", `${inBank}. The target is ${exam.bankTarget}.`]].map(([name, value]) => (
          <div key={name} className="flex flex-wrap justify-between gap-x-4 px-3 py-2">
            <dt className="text-ink-2">{name}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
