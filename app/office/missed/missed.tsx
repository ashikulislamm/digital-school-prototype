"use client";

import { useState } from "react";
import { StatusLabel } from "@/components/school/status-label";
import { DeskPlanNotReady, EmptyState } from "@/components/shell/empty-state";
import { Button, ButtonLink } from "@/components/ui/button";
import { SelectField } from "@/components/ui/select-field";
import { toast } from "@/components/ui/toast";
import { classes } from "@/lib/data";
import { remind } from "@/lib/story/actions";
import { missedRows, type MissedRow } from "@/lib/story/backlog";
import { dateOf } from "@/lib/story/clock";
import { className, subjectName, teacherName } from "@/lib/story/rows";
import { useStory } from "@/lib/story/store";
import { formatDate } from "@/lib/text/dates";
import { count } from "@/lib/text/numbers";

type Filter = "open" | "all";

/** Every lesson that was not held or not finished, with the day by which it needs a new date. */
export function MissedLessons() {
  const story = useStory();
  const [filter, setFilter] = useState<Filter>("open");
  const [classId, setClassId] = useState("all");
  if (story.planStatus !== "published") return <DeskPlanNotReady />;
  const all = missedRows(story);
  const needsDate = (r: MissedRow) => r.state === "open" || r.state === "waiting";
  const open = all.filter(needsDate).length;
  const rows = all.filter((r) => (filter === "all" || needsDate(r)) && (classId === "all" || r.classId === classId));
  if (all.length === 0) return <EmptyState title="No lesson was missed">A lesson comes here when it was not held or not finished.</EmptyState>;
  return (
    <div className="flex flex-col gap-5">
      <div>
        <h2 aria-live="polite" className="text-lg">{open === 0 ? "Every missed lesson has a new date" : `${count(open, "lesson")} without a new date`}</h2>
        {story.absenceReason && <p className="whitespace-pre-line">Reason given for the last absence: {story.absenceReason}</p>}
      </div>
      <div className="flex flex-wrap items-end gap-3">
        <div role="group" aria-label="Show" className="flex gap-2">
          {([["open", "Without a date"], ["all", "All"]] as const).map(([id, label]) => (
            <Button key={id} aria-pressed={filter === id} onClick={() => setFilter(id)} className="aria-pressed:border-2 aria-pressed:border-board aria-pressed:bg-board-tint">{label}</Button>
          ))}
        </div>
        <div className="w-44">
          <SelectField label="Class" value={classId} onChange={setClassId}>
            <option value="all">All classes</option>
            {classes.filter((c) => all.some((r) => r.classId === c.id)).map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </SelectField>
        </div>
      </div>
      {rows.length === 0 && <p>No lesson matches.</p>}
      <ul className={rows.length > 0 ? "divide-y border-y bg-paper" : ""}>
        {rows.map((row) => <Row key={row.id} row={row} />)}
      </ul>
    </div>
  );
}

function Row({ row }: { row: MissedRow }) {
  const teacher = teacherName(row.teacherId) ?? "";
  return (
    <li className="grid gap-x-6 gap-y-2 px-3 py-4 leading-snug tablet:grid-cols-2 laptop:grid-cols-[minmax(0,4fr)_minmax(0,3fr)_minmax(0,4fr)]">
      <p>
        <span className="block font-medium">{row.title}</span>
        <span className="block text-ink-2">{className(row.classId)} {subjectName(row.subjectId, "en")}, {teacher}</span>
      </p>
      <p><span className="block">Missed on {formatDate(row.missed.date)}</span><span className="block text-ink-2">{row.reason}</span></p>
      <Next row={row} teacher={teacher} />
    </li>
  );
}

function Next({ row, teacher }: { row: MissedRow; teacher: string }) {
  const story = useStory();
  if (row.newDate) {
    return (
      <p>
        <span className="block font-medium">{row.state === "taught" ? "Taught on" : "New date"} {formatDate(row.newDate.date)}</span>
        {row.way && <span className="block text-ink-2">{row.way}</span>}
      </p>
    );
  }
  const today = dateOf(story.now);
  const late = row.deadline < today;
  const request = story.requests.find((r) => r.status === "waiting" && r.lessonIds.includes(row.id));
  return (
    <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 tablet:col-span-2 laptop:col-span-1">
      <p className={late ? "font-medium text-red" : ""}>{late ? "Late. It needed a new date by" : "Needs a new date by"} {formatDate(row.deadline)}</p>
      {row.state === "waiting" ? (
        <span className="flex flex-wrap items-center gap-3"><StatusLabel status="waiting" /><ButtonLink href={`/office?item=${request?.id ?? "catchup"}`}>Open the plan</ButtonLink></span>
      ) : story.reminders.includes(row.id) ? (
        <span className="text-ink-2">Reminder sent</span>
      ) : (
        <Button aria-label={`Remind ${teacher} about ${row.title}`} onClick={() => { remind(row.id); toast(`Reminder sent to ${teacher}`); }}>Remind teacher</Button>
      )}
    </div>
  );
}
