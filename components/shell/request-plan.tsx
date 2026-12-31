"use client";

import { ChangeList } from "@/components/school/change-list";
import { eventFor, missedTitle, movesOf } from "@/lib/story/backlog";
import { changeRows } from "@/lib/story/rows";
import { useStory } from "@/lib/story/store";
import { formatDate } from "@/lib/text/dates";
import { count, listed } from "@/lib/text/numbers";
import type { CatchupRequest } from "@/lib/types";

/** What a catch-up request changes, before it is approved. */
export function RequestPlan({ request }: { request: Pick<CatchupRequest, "classId" | "subjectId" | "lessonIds" | "way" | "dates"> }) {
  const story = useStory();
  const { lessonIds, way, dates } = request;
  if (way === "recording") {
    const ready = Object.values(dates)[0]?.date;
    return <p>{listed(lessonIds.map(missedTitle))}: the recording is ready on {ready && formatDate(ready)}. No other lesson moves.</p>;
  }
  const event = eventFor(story, request);
  const rows = changeRows(movesOf(story, event));
  return <ChangeList first={4} rows={rows} summary={`${count(rows.length, "lesson")} ${rows.length === 1 ? "gets a new date" : "get new dates"}.`} />;
}
