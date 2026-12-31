"use client";

import { ChangeList } from "@/components/school/change-list";
import type { Decide } from "@/components/shell/approval-queue";
import { QueueFrame } from "@/components/shell/queue-frame";
import { SendBack } from "@/components/shell/send-back";
import { Button } from "@/components/ui/button";
import { catchup, classes, class5, personas } from "@/lib/data";
import { approveCatchup, sendCatchupBack } from "@/lib/story/actions";
import { movesOf, ownPlanEvent } from "@/lib/story/backlog";
import { changeRows, className, planOption, teacherName } from "@/lib/story/rows";
import { routineForClass } from "@/lib/story/selectors";
import { useStory } from "@/lib/story/store";
import { catchupMoves } from "@/lib/story/teacher";
import { formatDate } from "@/lib/text/dates";
import { count, listed } from "@/lib/text/numbers";

const teacher = personas.find((p) => p.id === "teacher")?.name ?? "";
const class5Students = classes.find((c) => c.id === catchup.classId)?.students ?? 0;
/** Plan B borrows the Arts period, so that teacher is told too. */
const artsTeacher = teacherName(routineForClass(catchup.classId).find((e) => e.subjectId === "arts")?.teacherId);
const titleOf = (id: string) => class5.lessons.find((l) => l.id === id)?.title ?? "";

/** The plan the teacher chose, what moves and who will be told. */
export function CatchupApproval({ onDone }: { onDone: Decide }) {
  const story = useStory();
  const option = catchup.options.find((o) => o.id === story.catchupChoice);
  const own = story.ownCatchupPlan;
  const rows = changeRows(own ? movesOf(story, ownPlanEvent(story, own)) : catchupMoves(story));
  const shown = option && planOption(option);
  const recordings = option?.asRecording ?? [];
  const later = option?.taughtLater ?? [];
  const told = [
    `${class5Students} students in ${className(catchup.classId)} and their guardians`,
    teacher,
    ...(option?.id === "B" && artsTeacher ? [artsTeacher] : []),
  ];
  return (
    <QueueFrame type={`Catch-up plan from ${teacher}`} title={option ? `${option.id}. ${option.title}` : "The teacher's own dates"}>
      {option && shown ? (
        <>
          <p>{option.summary}</p>
          <dl className="border-y bg-paper px-3 py-2">
            {[...shown.facts, { label: "Back on plan by", value: formatDate(option.backOnPlanBy) }, { label: "Approval", value: shown.approval }].map((fact) => (
              <div key={fact.label} className="flex justify-between gap-3 py-0.5">
                <dt>{fact.label}</dt>
                <dd className="text-right font-medium">{fact.value}</dd>
              </div>
            ))}
          </dl>
          <ChangeList first={4} rows={rows} summary={`${count(rows.length, "lesson")} ${rows.length === 1 ? "gets a new date" : "get new dates"}.`} />
          {recordings.map((r) => <p key={r.id}>{titleOf(r.id)} is given as a recording on {formatDate(r.date)}.</p>)}
          {later.length > 0 && <p>Left out of this test and taught later: {listed(later.map(titleOf))}.</p>}
          {option.note && <p>{option.note}</p>}
        </>
      ) : (
        <>
          {own?.note && <p className="border bg-paper p-4 whitespace-pre-line">{own.note}</p>}
          <ChangeList first={4} rows={rows} summary={`${count(rows.length, "lesson")} ${rows.length === 1 ? "gets a new date" : "get new dates"}.`} />
        </>
      )}
      <p><span className="font-medium">Who will be told:</span> {listed(told)}.</p>
      <div className="flex flex-wrap gap-2">
        <Button look="solid" onClick={() => { approveCatchup(); onDone("approved", "Catch-up plan approved"); }}>Approve</Button>
        <SendBack help={`${teacher} reads this.`} onSend={(comment) => { sendCatchupBack(comment); onDone("sentBack", "Catch-up plan sent back"); }} />
      </div>
    </QueueFrame>
  );
}
