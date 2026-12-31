"use client";

import { MathText } from "@/components/school/math-text";
import { ApprovalQueue, type Decide } from "@/components/shell/approval-queue";
import { QueueFrame } from "@/components/shell/queue-frame";
import { SendBack } from "@/components/shell/send-back";
import { Button } from "@/components/ui/button";
import { acceptRemarking, sendRemarkingBack } from "@/lib/story/actions";
import { storyApprovals } from "@/lib/story/approvals";
import { tuliQuestionResults } from "@/lib/story/exam";
import { useStory } from "@/lib/story/store";

const { from: guardian, title: remarkTitle } = storyApprovals.remark;

/** The exam controller's approvals. The paper and the results are approved on their own screens. */
export const ExamsQueue = () => (
  <ApprovalQueue
    person="examController"
    storyEntries={{
      paper: { ...storyApprovals.paper, id: "paper", open: { href: "/exams/paper", label: "Open the paper" } },
      results: { ...storyApprovals.results, id: "results", open: { href: "/exams/results", label: "Open the results" } },
      remark: { ...storyApprovals.remark, id: "remark", Detail: Remark },
    }}
  />
);

/** The guardian's request, with the answer and its mark. */
function Remark({ onDone }: { onDone: Decide }) {
  const story = useStory();
  const row = tuliQuestionResults(story).find((r) => r.question.id === story.remarkRequest?.questionId);
  if (!row) return null;
  return (
    <QueueFrame type={`Re-marking, from ${guardian}`} title={remarkTitle}>
      <dl className="flex flex-col gap-3">
        <div>
          <dt className="text-ink-2">Question {row.number}</dt>
          <dd><MathText text={row.question.text} /></dd>
        </div>
        <div>
          <dt className="text-ink-2">Answer, {row.mark} of {row.question.marks} marks</dt>
          <dd><MathText text={row.answer || "No answer"} /></dd>
        </div>
        <div>
          <dt className="text-ink-2">Why it should be checked again</dt>
          <dd className="whitespace-pre-line">{story.remarkRequest?.reason}</dd>
        </div>
      </dl>
      <div className="flex flex-wrap gap-2">
        <Button look="solid" onClick={() => { acceptRemarking(); onDone("approved", "Re-marking approved"); }}>Approve</Button>
        <SendBack help={`${guardian} reads this.`} onSend={(comment) => { sendRemarkingBack(comment); onDone("sentBack", "Re-marking sent back"); }} />
      </div>
    </QueueFrame>
  );
}
