"use client";

import { useState } from "react";
import { ChangeList } from "@/components/school/change-list";
import { Button } from "@/components/ui/button";
import { SelectField } from "@/components/ui/select-field";
import { TextBox } from "@/components/ui/text-box";
import { catchup } from "@/lib/data";
import { suggestOwnCatchup } from "@/lib/story/actions";
import { movesOf, nextPeriods, ownPlanEvent } from "@/lib/story/backlog";
import { sameSlot, slotText } from "@/lib/story/replan";
import { changeRows, dateAndTime } from "@/lib/story/rows";
import { useStory, type OwnPlan } from "@/lib/story/store";
import { count } from "@/lib/text/numbers";
import type { Slot } from "@/lib/types";

const { lessonsLeft, classId } = catchup;
/** How many of the next periods the teacher can choose from. */
export const CHOICES = 10;

/** A date for each lesson, from the next periods of the class. No date is used twice. */
export function LessonDates({ lessons, choices, dates, onChange }: {
  lessons: { id: string; title: string }[];
  choices: Slot[];
  dates: Record<string, Slot>;
  onChange: (dates: Record<string, Slot>) => void;
}) {
  return (
    <div className="flex flex-col gap-3">
      {lessons.map(({ id, title }) => {
        const mine = dates[id];
        const others = Object.entries(dates).filter(([other]) => other !== id).map(([, slot]) => slot);
        return (
          <SelectField
            key={id}
            label={title}
            value={mine ? slotText(mine) : ""}
            onChange={(value) => {
              const slot = choices.find((c) => slotText(c) === value);
              if (slot) onChange({ ...dates, [id]: slot });
            }}
          >
            {choices.filter((c) => !others.some((o) => sameSlot(o, c))).map((c) => (
              <option key={slotText(c)} value={slotText(c)}>{dateAndTime(c.date, c.period, "en")}</option>
            ))}
          </SelectField>
        );
      })}
    </div>
  );
}

/** The dates that were sent, with the note. */
export function OwnDates({ plan }: { plan: OwnPlan }) {
  return (
    <>
      <ul className="flex flex-col gap-1">
        {lessonsLeft.map((l) => {
          const slot = plan.dates[l.id];
          return slot && <li key={l.id}><span className="font-medium">{l.title}:</span> {dateAndTime(slot.date, slot.period, "en")}</li>;
        })}
      </ul>
      {plan.note && <p className="mt-2 whitespace-pre-line">{plan.note}</p>}
    </>
  );
}

/** The lessons that move because of the plan. */
export function Moves({ plan }: { plan: OwnPlan }) {
  const story = useStory();
  const rows = changeRows(movesOf(story, ownPlanEvent(story, plan)));
  return <ChangeList first={4} rows={rows} summary={`${count(rows.length, "lesson")} ${rows.length === 1 ? "gets a new date" : "get new dates"}.`} />;
}

export function OwnPlanForm({ onSent }: { onSent: () => void }) {
  const story = useStory();
  const choices = nextPeriods(story, classId, CHOICES);
  const [open, setOpen] = useState(false);
  const [note, setNote] = useState("");
  const [dates, setDates] = useState<Record<string, Slot>>(() => Object.fromEntries(lessonsLeft.flatMap((l, i) => (choices[i] ? [[l.id, choices[i]]] : []))));
  if (!open) return <div><Button className="w-full tablet:w-auto" onClick={() => setOpen(true)}>Choose my own dates</Button></div>;
  return (
    <section aria-labelledby="own" className="grid items-start gap-8 border-t pt-6 desk:grid-cols-2 laptop:gap-12">
      <div className="flex flex-col gap-4">
        <h3 id="own" className="text-lg">My own plan</h3>
        <LessonDates lessons={lessonsLeft} choices={choices} dates={dates} onChange={setDates} />
        <TextBox label="Note for the coordinator (optional)" value={note} onChange={setNote} />
        <div className="flex flex-wrap gap-2">
          <Button look="solid" onClick={() => { suggestOwnCatchup({ dates, note: note.trim() }); onSent(); }}>Send my plan</Button>
          <Button onClick={() => setOpen(false)}>Cancel</Button>
        </div>
      </div>
      <Moves plan={{ dates, note }} />
    </section>
  );
}
