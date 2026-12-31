"use client";

import { Check } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { AiNote } from "@/components/school/ai-note";
import { ScanPage } from "@/components/school/scan-page";
import { StatusLabel } from "@/components/school/status-label";
import { Button, ButtonLink } from "@/components/ui/button";
import { TextField } from "@/components/ui/text-field";
import { toast } from "@/components/ui/toast";
import { personas, sources } from "@/lib/data";
import { acceptExtraction, approveExtraction, reopenExtraction } from "@/lib/story/actions";
import { acceptedText, leftToCheck } from "@/lib/story/plan";
import { useStory } from "@/lib/story/store";
import { capital, numberWord } from "@/lib/text/numbers";
import type { FlaggedLine } from "@/lib/types";

const { document, lessonsFound, flagged } = sources.extraction;
const checker = personas.find((p) => p.id === "coordinator")?.name ?? "";
/** Below this, the system asks for extra care. */
const LOW = 50;

export function CheckLessons() {
  const story = useStory();
  const asked = useSearchParams().get("line");
  const left = leftToCheck(story);
  const line = flagged.find((f) => f.id === asked) ?? left[0] ?? flagged[0];
  const detail = useRef<HTMLHeadingElement>(null);
  const moved = useRef(false);
  useEffect(() => {
    if (!moved.current) return;
    moved.current = false;
    detail.current?.focus();
  });
  const show = (id?: string) => {
    moved.current = true;
    window.history.replaceState(null, "", id ? `?line=${id}` : window.location.pathname);
  };
  const accept = (id: string, text: string) => {
    acceptExtraction(id, text);
    show(left.find((f) => f.id !== id)?.id ?? id);
  };
  if (!line) return null;
  const approved = story.extractionApproved;
  return (
    <div className="flex flex-col gap-6">
      <section aria-labelledby="state" className="flex flex-col items-start gap-3">
        <div aria-live="polite">
          <h2 id="state" className="flex flex-wrap items-center gap-x-3 gap-y-1 text-lg">
            {approved ? `${lessonsFound} lessons approved` : left.length > 0 ? `${left.length} left to check` : "All lines are checked"}
            {approved && <StatusLabel status="approved" />}
          </h2>
          <p>
            {approved
              ? "The year plan can use them."
              : `The system found ${lessonsFound} lessons in the Class 5 Mathematics plan. ${capital(numberWord(flagged.length))} lines were unclear.`}
          </p>
        </div>
        {!approved && left.length === 0 && (
          <Button look="solid" onClick={() => { approveExtraction(); toast(`${lessonsFound} lessons approved`); }}>Approve {lessonsFound} lessons</Button>
        )}
        {approved && <ButtonLink look={story.calendarApproved ? "outline" : "solid"} href="/office/calendar">Open the calendar</ButtonLink>}
      </section>

      <div role="group" aria-label="Unclear lines" className="grid grid-cols-3 gap-2 tablet:max-w-160">
        {flagged.map((f) => {
          const checked = acceptedText(story, f.id) !== undefined;
          return (
            <Button key={f.id} aria-label={`Page ${f.page}${checked ? ", checked" : ""}`} aria-pressed={f === line} onClick={() => show(f.id)} className="px-2 aria-pressed:border-2 aria-pressed:border-board aria-pressed:bg-board-tint">
              {checked && <Check aria-hidden size={18} className="shrink-0" />}
              Page {f.page}
            </Button>
          );
        })}
      </div>

      <div className="grid items-start gap-8 desk:grid-cols-2 laptop:gap-12">
        <ScanPage document={document} page={line.page} {...line.scan} />
        <section aria-labelledby="line" className="flex flex-col gap-4">
          <h2 id="line" ref={detail} tabIndex={-1} className="scroll-mt-4 text-lg outline-none">Unclear line on page {line.page}</h2>
          <dl>
            <dt className="text-ink-2">The system read</dt>
            <dd className="font-medium">{line.read}</dd>
            <dt className="mt-3 text-ink-2">Why it is unclear</dt>
            <dd>{line.reason}</dd>
          </dl>
          <Suggestion key={line.id} line={line} accepted={acceptedText(story, line.id)} fixed={approved} onAccept={(text) => accept(line.id, text)} />
        </section>
      </div>
    </div>
  );
}

function Suggestion({ line, accepted, fixed, onAccept }: { line: FlaggedLine; accepted?: string; fixed: boolean; onAccept: (text: string) => void }) {
  const [text, setText] = useState<string | null>(null);
  const low = line.confidence < LOW;
  return (
    <AiNote source={`Read from page ${line.page} of the scanned plan`} checker={checker} checkedBy={accepted === undefined ? undefined : checker}>
      <p className="font-display text-lg font-semibold">{accepted ?? line.suggested}</p>
      {accepted === undefined && <p className={low ? "font-medium text-red" : "text-ink-2"}>{line.confidence}% sure{low && ". Compare it with the scan."}</p>}
      {accepted !== undefined && !fixed && <Button className="mt-3" onClick={() => reopenExtraction(line.id)}>Check it again</Button>}
      {accepted === undefined && text === null && (
        <div className="mt-3 flex flex-wrap gap-2">
          <Button look="solid" onClick={() => onAccept(line.suggested)}>Accept</Button>
          <Button onClick={() => setText(line.suggested)}>Edit</Button>
        </div>
      )}
      {accepted === undefined && text !== null && (
        <form className="mt-3 flex flex-col gap-3" onSubmit={(event) => { event.preventDefault(); if (text.trim()) onAccept(text.trim()); }}>
          <TextField autoFocus label="Correct text" value={text} onChange={setText} />
          <div className="flex flex-wrap gap-2">
            <Button look="solid" type="submit" disabled={!text.trim()} className="disabled:opacity-40">Save</Button>
            <Button onClick={() => setText(null)}>Cancel</Button>
          </div>
        </form>
      )}
    </AiNote>
  );
}
