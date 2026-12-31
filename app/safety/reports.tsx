"use client";

import { useState } from "react";
import { EmptyState } from "@/components/shell/empty-state";
import { Button } from "@/components/ui/button";
import { TextBox } from "@/components/ui/text-box";
import { toast } from "@/components/ui/toast";
import { concerns, personas } from "@/lib/data";
import { closeConcern, noteConcern } from "@/lib/story/actions";
import { dateOf, formatTime } from "@/lib/story/clock";
import { useStory } from "@/lib/story/store";
import { formatDate } from "@/lib/text/dates";
import { capital, numberWord } from "@/lib/text/numbers";
import type { Concern, IsoDateTime } from "@/lib/types";

const when = (at: IsoDateTime) => `${formatDate(dateOf(at))} at ${formatTime(at, "en")}`;
const words = { new: "New", open: "In progress", closed: "Closed" };

/** Every report of a concern. Nobody else can open this screen. */
export function Reports() {
  const all = [...useStory((s) => s.concerns)].reverse();
  const [asked, setAsked] = useState<string | null>(null);
  const open = all.filter((c) => c.status !== "closed");
  const chosen = all.find((c) => c.id === asked) ?? open[0] ?? all[0];
  const sentence = "Only you can read these reports. The coordinator and the teachers do not see them.";
  if (!chosen) return <EmptyState title="No reports">{`A report comes here when somebody uses "Report a concern". ${sentence}`}</EmptyState>;
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h2 aria-live="polite" className="text-lg">{open.length === 0 ? "Every report is closed" : `${capital(numberWord(open.length))} ${open.length === 1 ? "report needs" : "reports need"} your care`}</h2>
        <p>{sentence}</p>
      </div>
      <div className="grid items-start gap-8 desk:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] laptop:gap-12">
        <ul aria-label="Reports" className="divide-y border-y bg-paper">
          {all.map((c) => (
            <li key={c.id}>
              <button type="button" aria-current={c === chosen ? "true" : undefined} onClick={() => setAsked(c.id)} className={`flex min-h-tap w-full items-start justify-between gap-3 px-3 py-3 text-left leading-snug ${c === chosen ? "bg-board-tint" : "hover:bg-board-tint"}`}>
                <span><span className="block font-medium">{kindOf(c)}</span><span className="text-ink-2">{c.place}, {formatDate(dateOf(c.at))}</span></span>
                <span className={`shrink-0 ${c.status === "closed" ? "text-ink-2" : "font-medium"}`}>{words[c.status]}</span>
              </button>
            </li>
          ))}
        </ul>
        <Report key={chosen.id} concern={chosen} />
      </div>
    </div>
  );
}
const kindOf = (c: Concern) => concerns.kinds.find((k) => k.id === c.kind)?.en ?? "";

function Report({ concern }: { concern: Concern }) {
  const [note, setNote] = useState("");
  const by = personas.find((p) => p.id === concern.by);
  const closed = concern.status === "closed";
  return (
    <section aria-labelledby="report" className="flex flex-col gap-5">
      <div>
        <h2 id="report" className="text-xl">{kindOf(concern)}</h2>
        <p className="text-ink-2">{by?.name}, {by?.role.toLowerCase()}. {concern.place}. {when(concern.at)}</p>
      </div>
      <blockquote className="border-l-4 border-board pl-4 whitespace-pre-line">{concern.text}</blockquote>
      <div>
        <h3 className="mb-1">What was done</h3>
        {concern.notes.length === 0 && <p>Nothing yet.</p>}
        <ol className="flex flex-col gap-2">
          {concern.notes.map((n) => <li key={`${n.at}-${n.text}`}><span className="block text-ink-2">{when(n.at)}</span><span className="whitespace-pre-line">{n.text}</span></li>)}
        </ol>
      </div>
      {closed ? (
        <Button className="self-start" onClick={() => closeConcern(concern.id, false)}>Open it again</Button>
      ) : (
        <form className="flex flex-col gap-3" onSubmit={(event) => { event.preventDefault(); if (!note.trim()) return; noteConcern(concern.id, note.trim()); setNote(""); toast("Note saved"); }}>
          <TextBox label="Add a note" value={note} onChange={setNote} />
          <div className="flex flex-wrap gap-2">
            <Button look="solid" type="submit" disabled={!note.trim()} className="disabled:opacity-40">Save note</Button>
            <Button disabled={concern.notes.length === 0} className="disabled:opacity-40" onClick={() => { closeConcern(concern.id, true); toast("Report closed"); }}>Close the report</Button>
          </div>
          {concern.notes.length === 0 && <p className="text-ink-2">Write what you did before you close the report.</p>}
        </form>
      )}
    </section>
  );
}
