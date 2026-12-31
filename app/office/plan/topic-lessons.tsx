"use client";

import { Lock, LockOpen } from "lucide-react";
import { useState } from "react";
import { ChangeList } from "@/components/school/change-list";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { SelectField } from "@/components/ui/select-field";
import { toast } from "@/components/ui/toast";
import { lockLesson, moveLesson } from "@/lib/story/actions";
import type { ClassView } from "@/lib/story/lessons";
import { moveChoices, movePreview, topicLessons } from "@/lib/story/plan-changes";
import { slotText } from "@/lib/story/replan";
import { changeRows, dateAndTime } from "@/lib/story/rows";
import { useStory } from "@/lib/story/store";
import { count } from "@/lib/text/numbers";
import type { PlannedLesson } from "@/lib/types";

/** The lessons of the chosen topic that are still to come. The coordinator can move one, or lock its date. */
export function TopicLessons({ view, topicId, name }: { view: ClassView; topicId: string; name: string }) {
  const story = useStory();
  const [moving, setMoving] = useState<PlannedLesson | null>(null);
  const rows = topicLessons(story, topicId, view);
  return (
    <section aria-labelledby="topic">
      <h3 id="topic" className="text-lg">{name}: lessons still to come</h3>
      <p className="mb-2">{rows.length === 0 ? "Every lesson of this topic is over." : "A locked lesson keeps its date when the plan changes."}</p>
      <ul className={rows.length > 0 ? "divide-y border-y bg-paper" : ""}>
        {rows.map((row) => {
          const Icon = row.locked ? Lock : LockOpen;
          return (
            <li key={row.lesson.id} className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 px-3 py-2 leading-snug">
              <p className="min-w-0 flex-1 basis-60">
                <span className="block font-medium">{row.lesson.title}</span>
                <span className="text-ink-2">{dateAndTime(row.date, row.period, "en")}</span>
              </p>
              <div className="flex gap-2">
                <Button aria-label={`Lock the date of ${row.lesson.title}`} aria-pressed={row.locked ?? false} onClick={() => lockLesson(row.lesson.id, !row.locked)} className="aria-pressed:border-2 aria-pressed:border-board aria-pressed:bg-board-tint">
                  <Icon aria-hidden size={18} />{row.locked ? "Locked" : "Lock"}
                </Button>
                {!row.locked && moveChoices(story, row).length > 0 && <Button aria-label={`Move ${row.lesson.title}`} onClick={() => setMoving(row)}>Move</Button>}
              </div>
            </li>
          );
        })}
      </ul>
      {moving && <Move key={moving.lesson.id} view={view} row={moving} onClose={() => setMoving(null)} />}
    </section>
  );
}

function Move({ view, row, onClose }: { view: ClassView; row: PlannedLesson; onClose: () => void }) {
  const story = useStory();
  const choices = moveChoices(story, row);
  const [value, setValue] = useState(choices[0] ? slotText(choices[0]) : "");
  const to = choices.find((c) => slotText(c) === value);
  if (!to) return null;
  const changes = changeRows(movePreview(story, row.lesson.id, to, view), view);
  const save = () => {
    moveLesson(row.lesson.id, to);
    onClose();
    toast("Lesson moved");
  };
  return (
    <Dialog open onClose={onClose} title={`Move ${row.lesson.title}`} text={`Now on ${dateAndTime(row.date, row.period, "en")}`}>
      <div className="flex flex-col gap-4">
        <SelectField label="New date" value={value} onChange={setValue}>
          {choices.map((c) => <option key={slotText(c)} value={slotText(c)}>{dateAndTime(c.date, c.period, "en")}</option>)}
        </SelectField>
        <ChangeList first={3} rows={changes} summary={`${count(changes.length, "lesson")} ${changes.length === 1 ? "gets a new date" : "get new dates"}.`} />
        <div className="flex flex-wrap gap-2">
          <Button look="solid" onClick={save}>Move the lesson</Button>
          <Button onClick={onClose}>Cancel</Button>
        </div>
      </div>
    </Dialog>
  );
}
