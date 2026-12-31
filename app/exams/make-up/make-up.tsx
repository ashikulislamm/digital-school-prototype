"use client";

import { useState } from "react";
import { DeskPlanNotReady, EmptyState } from "@/components/shell/empty-state";
import { Button } from "@/components/ui/button";
import { SelectField } from "@/components/ui/select-field";
import { toast } from "@/components/ui/toast";
import { setMakeUp } from "@/lib/story/actions";
import { slotText } from "@/lib/story/replan";
import { dateAndTime, subjectName } from "@/lib/story/rows";
import { TULI } from "@/lib/story/selectors";
import { useStory } from "@/lib/story/store";
import { makeUpChoices, makeUps, type MakeUp } from "@/lib/story/tests";
import { formatDate } from "@/lib/text/dates";
import { count } from "@/lib/text/numbers";
import type { Slot } from "@/lib/types";

/** Students who were absent on the day of a test. Each one gets another date, after the last class. */
export function MakeUpTests() {
  const story = useStory();
  if (story.planStatus !== "published") return <DeskPlanNotReady />;
  const all = makeUps(story);
  const open = all.filter((m) => !m.slot).length;
  if (all.length === 0) return <EmptyState title="Nobody missed a test">A student who was absent on the day of a test comes here.</EmptyState>;
  return (
    <section aria-labelledby="missed" className="flex flex-col gap-3">
      <div>
        <h2 id="missed" aria-live="polite" className="text-lg">{open === 0 ? "Every student has a date" : `${count(open, "student")} without a date`}</h2>
        <p>The student and the guardian get a message when you set a date.</p>
      </div>
      <ul className="divide-y border-y bg-paper">
        {all.map((m) => <Row key={m.key} item={m} choices={makeUpChoices(story)} />)}
      </ul>
    </section>
  );
}

function Row({ item, choices }: { item: MakeUp; choices: Slot[] }) {
  const { key, lesson, date, studentId, name, slot } = item;
  const [value, setValue] = useState(choices[0] ? slotText(choices[0]) : "");
  const [open, setOpen] = useState(false);
  const save = () => {
    const chosen = choices.find((c) => slotText(c) === value);
    if (!chosen) return;
    setMakeUp(key, chosen, lesson.id, studentId === TULI);
    setOpen(false);
    toast(`Date set for ${name}`);
  };
  return (
    <li className="grid items-center gap-x-8 gap-y-3 px-3 py-4 leading-snug desk:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
      <p>
        <span className="block font-medium">{name}</span>
        <span className="block">{lesson.title}</span>
        <span className="block text-ink-2">{subjectName(lesson.subjectId, "en")}, absent on {formatDate(date)}</span>
      </p>
      {slot && !open ? (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p><span className="text-ink-2">Make-up test </span><span className="font-medium">{dateAndTime(slot.date, slot.period, "en")}</span></p>
          <Button aria-label={`Change the date for ${name}`} onClick={() => setOpen(true)}>Change</Button>
        </div>
      ) : (
        <div className="flex flex-wrap items-end gap-3">
          <div className="min-w-0 flex-1 basis-56">
            <SelectField label={`New date for ${name}`} value={value} onChange={setValue}>
              {choices.map((c) => <option key={slotText(c)} value={slotText(c)}>{dateAndTime(c.date, c.period, "en")}</option>)}
            </SelectField>
          </div>
          <Button look="solid" onClick={save}>Set the date</Button>
        </div>
      )}
    </li>
  );
}
