"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";
import { markAbsent } from "@/lib/story/actions";
import { absentRolls, classStudents } from "@/lib/story/classes";
import { useStory } from "@/lib/story/store";
import type { ClassSlot } from "@/lib/types";

/** Who is in the class. The system fills it in, and the teacher can correct it during the class and after it. */
export function Attendance({ slot, wide = false }: { slot: ClassSlot; /** Uses the whole page, after the class. */ wide?: boolean }) {
  const absent = absentRolls(useStory(), slot);
  const [draft, setDraft] = useState<number[] | null>(null);
  const list = classStudents(slot.classId);
  const shown = draft ?? absent;
  const isAbsent = (roll: number) => absent.includes(roll);
  // The order stays the same while the teacher ticks names.
  const sorted = [...list].sort((a, b) => Number(isAbsent(b.roll)) - Number(isAbsent(a.roll)));
  const save = () => {
    if (draft) markAbsent(slot, draft);
    setDraft(null);
    toast("Attendance saved");
  };
  const toggle = (roll: number) => setDraft(shown.includes(roll) ? shown.filter((r) => r !== roll) : [...shown, roll]);
  return (
    <section aria-labelledby="here">
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <h3 id="here" aria-live="polite" className="text-lg">{list.length - shown.length} of {list.length} students {wide ? "were" : "are"} present</h3>
        {draft ? (
          <span className="flex gap-2"><Button look="solid" onClick={save}>Save</Button><Button onClick={() => setDraft(null)}>Cancel</Button></span>
        ) : (
          <Button onClick={() => setDraft(absent)}>Correct attendance</Button>
        )}
      </div>
      {draft && <p className="mb-2 text-ink-2">Tick everyone who {wide ? "was" : "is"} in the class.</p>}
      <ul className={`grid grid-cols-2 border-y bg-paper text-sm tablet:grid-cols-3 ${wide ? "laptop:grid-cols-4" : "desk:grid-cols-2"}`}>
        {sorted.map((x) => (
          <li key={x.roll} className="leading-tight">
            {draft ? (
              <label className="flex min-h-tap cursor-pointer items-center gap-2 px-2 hover:bg-board-tint">
                <input type="checkbox" checked={!shown.includes(x.roll)} onChange={() => toggle(x.roll)} className="size-5 shrink-0 accent-board" />
                {x.name}
              </label>
            ) : (
              <span className="flex min-h-10 items-center gap-2 px-2 py-1">
                <span aria-hidden className={`grid size-7 shrink-0 place-items-center rounded-cell font-medium ${isAbsent(x.roll) ? "border border-line-strong text-ink-2" : "bg-board-tint"}`}>{x.initials}</span>
                <span className={isAbsent(x.roll) ? "text-ink-2" : ""}>
                  {x.name}
                  {isAbsent(x.roll) && <span className="block font-medium text-red">Absent</span>}
                </span>
              </span>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
