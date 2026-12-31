"use client";

import type { Decide } from "@/components/shell/approval-queue";
import { QueueFrame } from "@/components/shell/queue-frame";
import { RequestPlan } from "@/components/shell/request-plan";
import { SendBack } from "@/components/shell/send-back";
import { Button } from "@/components/ui/button";
import { classes, personas } from "@/lib/data";
import { approveRequest, sendRequestBack } from "@/lib/story/actions";
import { requestTitle, wayName } from "@/lib/story/backlog";
import { className } from "@/lib/story/rows";
import { useStory } from "@/lib/story/store";

const teacher = personas.find((p) => p.id === "teacher")?.name ?? "";

/** New dates that the teacher asked for, for any class. */
export function RequestApproval({ id, onDone }: { id: string; onDone: Decide }) {
  const request = useStory((s) => s.requests).find((r) => r.id === id);
  if (!request) return null;
  const students = classes.find((c) => c.id === request.classId)?.students ?? 0;
  return (
    <QueueFrame type={`Catch-up plan from ${teacher}`} title={requestTitle(request)}>
      <p className="font-medium">{wayName[request.way]}</p>
      {request.note && <p className="border bg-paper p-4 whitespace-pre-line">{request.note}</p>}
      <RequestPlan request={request} />
      <p><span className="font-medium">Who will be told:</span> {students} students in {className(request.classId)} and their guardians, and {teacher}.</p>
      <div className="flex flex-wrap gap-2">
        <Button look="solid" onClick={() => { approveRequest(id); onDone("approved", "Catch-up plan approved"); }}>Approve</Button>
        <SendBack help={`${teacher} reads this.`} onSend={(comment) => { sendRequestBack(id, comment); onDone("sentBack", "Catch-up plan sent back"); }} />
      </div>
    </QueueFrame>
  );
}
