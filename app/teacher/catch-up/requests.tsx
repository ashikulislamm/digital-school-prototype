"use client";

import { useState } from "react";
import { StatusLabel } from "@/components/school/status-label";
import { RequestPlan } from "@/components/shell/request-plan";
import { Button } from "@/components/ui/button";
import { TextBox } from "@/components/ui/text-box";
import { toast } from "@/components/ui/toast";
import { catchup, personas } from "@/lib/data";
import { sendRequest } from "@/lib/story/actions";
import { datesFor, missedTitle, nextPeriods, requestTitle, wayName, type MissedRow } from "@/lib/story/backlog";
import { useStory } from "@/lib/story/store";
import { formatDate } from "@/lib/text/dates";
import { count } from "@/lib/text/numbers";
import type { CatchupWay } from "@/lib/types";
import { CHOICES, LessonDates } from "./own-plan";

const coordinator = personas.find((p) => p.id === "coordinator")?.name ?? "";
const ways: { id: CatchupWay; about: string }[] = [
  { id: "moveOn", about: "The lessons take the next periods, up to the next reserve period." },
  { id: "recording", about: "The students watch the lesson at home. No period is used." },
  { id: "ownDates", about: "You choose a period for each lesson." },
];

/** One class with lessons that need a new date. */
export function ClassToPlan({ classId, rows }: { classId: string; rows: MissedRow[] }) {
  const story = useStory();
  const ids = rows.map((r) => r.id);
  const [way, setWay] = useState<CatchupWay>("moveOn");
  const [own, setOwn] = useState(() => datesFor(story, classId, ids, "ownDates"));
  const [note, setNote] = useState("");
  const subjectId = catchup.subjectId;
  const dates = way === "ownDates" ? own : datesFor(story, classId, ids, way);
  const comment = story.requests.findLast((r) => r.status === "sentBack" && r.lessonIds.some((id) => ids.includes(id)))?.comment;
  const title = requestTitle({ classId, subjectId });
  const send = () => {
    sendRequest({ classId, subjectId, lessonIds: ids, way, dates, note: note.trim() });
    toast(`Sent to ${coordinator} for approval`);
  };
  return (
    <section aria-labelledby={`plan-${classId}`} className="flex flex-col gap-4">
      <div>
        <h2 id={`plan-${classId}`} className="text-lg">{title}: {count(rows.length, "lesson")} without a new date</h2>
        <ul>
          {rows.map((r) => <li key={r.id}>{r.title}: <span className="text-ink-2">{r.reason.toLowerCase()} on {formatDate(r.missed.date)}. Needs a new date by {formatDate(r.deadline)}.</span></li>)}
        </ul>
      </div>
      {comment && <p role="status" className="rounded-control bg-marigold-tint px-4 py-3"><span className="block font-medium">{coordinator} sent the plan back</span>{comment}</p>}
      <div className="grid items-start gap-8 desk:grid-cols-2 laptop:gap-12">
        <div className="flex flex-col gap-4">
          <fieldset>
            <legend className="mb-2 font-medium">How do you want to catch up?</legend>
            <div className="divide-y border-y bg-paper">
              {ways.map(({ id, about }) => (
                <label key={id} className="flex min-h-tap cursor-pointer items-start gap-3 px-3 py-2 leading-snug hover:bg-board-tint has-checked:bg-board-tint">
                  <input type="radio" name={`way-${classId}`} checked={way === id} onChange={() => setWay(id)} className="mt-0.5 size-5 shrink-0 accent-board" />
                  <span><span className="block font-medium">{wayName[id]}</span><span className="text-ink-2">{about}</span></span>
                </label>
              ))}
            </div>
          </fieldset>
          {way === "ownDates" && <LessonDates lessons={rows} choices={nextPeriods(story, classId, CHOICES)} dates={own} onChange={setOwn} />}
          <TextBox label="Note for the coordinator (optional)" value={note} onChange={setNote} />
          <Button look="solid" className="w-full tablet:w-60" onClick={send}>Send for approval</Button>
        </div>
        <RequestPlan request={{ classId, subjectId, lessonIds: ids, way, dates }} />
      </div>
    </section>
  );
}

export function WaitingRequests() {
  const waiting = useStory((s) => s.requests).filter((r) => r.status === "waiting");
  return (
    <section aria-labelledby="with">
      <h2 id="with" className="mb-2 text-lg">Waiting for {coordinator}</h2>
      <ul className="divide-y border-y bg-paper">
        {waiting.map((r) => (
          <li key={r.id} className="flex flex-wrap items-center justify-between gap-x-4 px-3 py-3 leading-snug">
            <p><span className="block font-medium">{requestTitle(r)}: {wayName[r.way].toLowerCase()}</span><span className="text-ink-2">{r.lessonIds.map(missedTitle).join(", ")}</span></p>
            <StatusLabel status="waiting" />
          </li>
        ))}
      </ul>
    </section>
  );
}
