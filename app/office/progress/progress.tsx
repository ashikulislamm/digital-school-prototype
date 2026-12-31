"use client";

import { CircleCheck, TriangleAlert, TrendingDown } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { StatusLabel } from "@/components/school/status-label";
import { SubjectMark } from "@/components/school/subject-mark";
import { DeskPlanNotReady } from "@/components/shell/empty-state";
import { Updated } from "@/components/shell/updated";
import { ButtonLink } from "@/components/ui/button";
import { absence, subjects } from "@/lib/data";
import {
  cellId, cellName, isClass5Maths, needsAttention, progressReason, progressRows, progressSummary, statusLabel,
} from "@/lib/story/office";
import { missedRows } from "@/lib/story/backlog";
import { dateOf } from "@/lib/story/clock";
import { subjectName, teacherName } from "@/lib/story/rows";
import { progressTable } from "@/lib/story/selectors";
import { useStory, type StoryState } from "@/lib/story/store";
import { capital, numberWord } from "@/lib/text/numbers";
import { translate } from "@/lib/text/translate";
import type { SubjectProgress } from "@/lib/types";

const looks = {
  "on-time": { icon: CircleCheck, text: "status.onTime", tint: "" },
  "at-risk": { icon: TriangleAlert, text: "status.atRisk", tint: "bg-marigold-tint text-marigold-ink font-medium" },
  behind: { icon: TrendingDown, text: "status.behind", tint: "bg-red-tint text-red font-medium" },
};
const status = "Class 5 Mathematics has a new status.";
const newStatus = { absence: status, catchup: status, closure: status };
const show = (id: string) => window.history.replaceState(null, "", `?cell=${id}`);
/** The reason is above the table, so it scrolls into view when it is not visible. */
const showAbove = (id: string) => {
  show(id);
  requestAnimationFrame(() => document.getElementById("reason")?.scrollIntoView({ block: "nearest" }));
};

export function ProgressScreen() {
  const story = useStory();
  const asked = useSearchParams().get("cell");
  if (story.planStatus !== "published") return <DeskPlanNotReady />;
  const attention = needsAttention(story);
  const chosen = progressTable(story).find((c) => cellId(c) === asked) ?? attention[0];
  return (
    <div className="flex flex-col gap-8">
      <Updated place="coordinator-progress" texts={newStatus} />
      <div className="grid items-start gap-6 desk:grid-cols-2 laptop:gap-12">
        <section aria-labelledby="summary">
          <h2 id="summary" className="mb-3 text-lg">{progressSummary(story)}</h2>
          <ul className="divide-y border-y bg-paper">
            {attention.map((cell) => (
              <li key={cellId(cell)}>
                <button type="button" aria-pressed={chosen !== undefined && cellId(cell) === cellId(chosen)} onClick={() => showAbove(cellId(cell))} className="flex min-h-tap w-full items-center justify-between gap-3 px-3 py-2 text-left hover:bg-board-tint aria-pressed:bg-board-tint">
                  <span className="font-medium">{cellName(cell)}</span>
                  <StatusLabel status={statusLabel[cell.status]} />
                </button>
              </li>
            ))}
          </ul>
        </section>
        {chosen && <Why cell={chosen} />}
      </div>
      <section aria-labelledby="all">
        <h2 id="all" className="mb-1 text-lg">All classes and subjects</h2>
        <p className="mb-3 text-ink-2">Select a subject to see the reason.</p>
        <WideTable chosen={chosen} />
        <ClassList chosen={chosen} />
      </section>
    </div>
  );
}

function Why({ cell }: { cell: SubjectProgress }) {
  const story = useStory();
  return (
    <section id="reason" aria-labelledby="why" aria-live="polite" className="scroll-my-6 border-l-4 border-board pl-4">
      <h2 id="why" className="flex flex-wrap items-center gap-x-3 gap-y-1 text-lg">{cellName(cell)} <StatusLabel status={statusLabel[cell.status]} /></h2>
      <p>{progressReason(cell)}</p>
      {isClass5Maths(cell) && <Class5Story story={story} />}
      <Missed cell={cell} />
    </section>
  );
}
/** Lessons of this subject that still need a new date. */
function Missed({ cell }: { cell: SubjectProgress }) {
  const rows = missedRows(useStory()).filter((r) => r.classId === cell.classId && r.subjectId === cell.subjectId && r.state === "open");
  if (rows.length === 0) return null;
  return (
    <div className="mt-2 flex flex-col items-start gap-3">
      <p>{capital(numberWord(rows.length))} missed {rows.length === 1 ? "lesson has" : "lessons have"} no new date yet.</p>
      <ButtonLink href="/office/missed">See the missed lessons</ButtonLink>
    </div>
  );
}
/** What happened in Class 5 Mathematics so far. */
function Class5Story({ story }: { story: StoryState }) {
  if (!story.absenceReported) return null;
  const waiting = story.catchupStatus === "waitingApproval";
  // On 15 April the second day away is still to come.
  const over = dateOf(story.now) > (absence.dates.at(-1) ?? "");
  const next = waiting ? "A catch-up plan waits for your approval." : story.catchupStatus === "approved" ? "The catch-up plan is approved." : "The teacher chooses a catch-up plan next.";
  return (
    <>
      <p className="mt-2">{teacherName(absence.teacherId)} {over ? "was" : "is"} away on 15 and 18 April, and no substitute {over ? "was" : "is"} free. {next}</p>
      {story.closureStatus === "published" && <p className="mt-2">The closure on 28 and 29 April took two more periods.</p>}
      {story.absenceReason && <p className="mt-2 whitespace-pre-line">Reason given: {story.absenceReason}</p>}
      {waiting && <ButtonLink href="/office?item=catchup" className="mt-3">Open the catch-up plan</ButtonLink>}
    </>
  );
}

function Cell({ cell, chosen, className, onChoose }: { cell: SubjectProgress; chosen: boolean; className: string; onChoose: (id: string) => void }) {
  const { icon: Icon, text, tint } = looks[cell.status];
  return (
    <button type="button" aria-pressed={chosen} aria-label={`${cellName(cell)}: ${translate("en", text)}`} onClick={() => onChoose(cellId(cell))} className={`${className} ${tint} border-2 ${chosen ? "border-board" : "border-transparent"} hover:bg-board-tint`}>
      <Icon aria-hidden size={16} className="shrink-0" />
      <span className="whitespace-nowrap">{translate("en", text)}</span>
    </button>
  );
}

/** Ten classes and every subject. On a laptop the table scrolls sideways inside its frame. */
function WideTable({ chosen }: { chosen?: SubjectProgress }) {
  const rows = progressRows(useStory());
  return (
    <div tabIndex={0} role="region" aria-label="Progress of all classes" className="hidden overflow-x-auto rounded-cell border bg-paper desk:block">
      <table className="w-full border-collapse text-sm">
        <thead>
          <tr>
            <th scope="col" className="sticky left-0 z-10 border-r bg-paper p-2 text-left align-bottom font-medium">Class</th>
            {subjects.map((s) => (
              <th key={s.id} scope="col" className="border-l px-1 py-2 align-bottom leading-tight font-medium">
                <span className="mb-1 flex justify-center"><SubjectMark mark={s.mark} /></span>
                {s.en}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.id} className="border-t">
              <th scope="row" className="sticky left-0 z-10 border-r bg-paper p-2 text-left font-medium whitespace-nowrap">{row.name}</th>
              {row.cells.map((cell, i) => (
                <td key={subjects[i]?.id} className="border-l p-0">
                  {cell && <Cell cell={cell} chosen={chosen !== undefined && cellId(cell) === cellId(chosen)} onChoose={showAbove} className="flex min-h-14 w-full flex-col items-center justify-center" />}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** On a phone or tablet: one block for each class. */
function ClassList({ chosen }: { chosen?: SubjectProgress }) {
  const rows = progressRows(useStory());
  const isChosen = (cell: SubjectProgress) => chosen !== undefined && cellId(cell) === cellId(chosen);
  return (
    <div className="flex flex-col gap-6 desk:hidden">
      {rows.map((row) => (
        <section key={row.id} aria-label={row.name}>
          <h3 className="mb-1">{row.name}</h3>
          <ul className="grid border-t bg-paper tablet:grid-cols-2">
            {row.cells.map((cell) => cell && (
              <li key={cell.subjectId} className="flex flex-wrap items-stretch gap-x-2 border-b pl-3 tablet:last:odd:col-span-2">
                <span className="min-w-0 flex-1 self-center py-2 leading-snug">{subjectName(cell.subjectId, "en")}</span>
                <Cell cell={cell} chosen={isChosen(cell)} onChoose={show} className="flex min-h-tap w-26 shrink-0 items-center gap-1.5 px-2 text-left text-sm" />
                {isChosen(cell) && <p className="basis-full pr-3 pb-3 leading-snug">{progressReason(cell)}</p>}
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
