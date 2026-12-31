"use client";

import { ApprovalQueue, type QueueEntry } from "@/components/shell/approval-queue";
import { ButtonLink } from "@/components/ui/button";
import { personas } from "@/lib/data";
import { requestTitle } from "@/lib/story/backlog";
import { storyApprovals } from "@/lib/story/approvals";
import { useStory } from "@/lib/story/store";
import { CatchupApproval } from "./catchup-approval";
import { RequestApproval } from "./request-approval";

const teacher = personas.find((p) => p.id === "teacher")?.name ?? "";
const { catchup, yearPlan, closure } = storyApprovals;

/** The coordinator's approvals. The year plan and the closure are approved on their own screens. */
export function OfficeQueue() {
  const requests = useStory((s) => s.requests);
  return (
    <ApprovalQueue
      person="coordinator"
      storyEntries={{
        catchup: { ...catchup, id: "catchup", Detail: CatchupApproval, After: AfterCatchup },
        yearPlan: { ...yearPlan, id: "yearPlan", open: { href: "/office/plan", label: "Open the year plan" } },
        closure: { ...closure, id: "closure", open: { href: "/office/closure", label: "Open the closure" } },
      }}
      more={requests.filter((r) => r.status === "waiting").map((r): QueueEntry => ({
        id: r.id, type: "Catch-up plan", title: requestTitle(r), from: teacher, Detail: RequestApproval, After: AfterRequest,
      }))}
    />
  );
}

function AfterCatchup() {
  return (
    <>
      <p>Everyone sees the new dates now.</p>
      <ButtonLink href="/office/progress?cell=c5-maths">See Class 5 in Progress</ButtonLink>
    </>
  );
}
function AfterRequest() {
  return (
    <>
      <p>Everyone sees the new dates now.</p>
      <ButtonLink href="/office/missed">See all missed lessons</ButtonLink>
    </>
  );
}
