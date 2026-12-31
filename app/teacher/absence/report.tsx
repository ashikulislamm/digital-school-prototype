"use client";

import { Check, X } from "lucide-react";
import { useEffect, useState } from "react";
import { StatusLabel } from "@/components/school/status-label";
import { DeskPlanNotReady, EmptyState } from "@/components/shell/empty-state";
import { Button, ButtonLink } from "@/components/ui/button";
import { TextBox } from "@/components/ui/text-box";
import { catchup } from "@/lib/data";
import { reportAbsence } from "@/lib/story/actions";
import { dateOf } from "@/lib/story/clock";
import { useStory } from "@/lib/story/store";
import { absenceRows, awayChoices, catchupReady, periodsToCover, type AbsenceRow } from "@/lib/story/teacher";
import { className } from "@/lib/story/rows";
import { formatDate, formatDay } from "@/lib/text/dates";
import { capital, count, listed, numberWord } from "@/lib/text/numbers";
import type { IsoDate } from "@/lib/types";

const STEP = 650;
const datesOf = (rows: { date: IsoDate }[]) => [...new Set(rows.map((r) => r.date))];

export function ReportAbsence() {
  const story = useStory();
  const [sent, setSent] = useState<IsoDate[]>([]);
  const [more, setMore] = useState(false);
  if (story.planStatus !== "published") return <DeskPlanNotReady />;
  const rows = absenceRows(story);
  const today = dateOf(story.now);
  // Days that still matter: they are to come, or their lessons still wait for a catch-up plan.
  const open = rows.filter((r) => r.date >= today || (story.absenceReported && story.catchupStatus !== "approved"));
  if (open.length > 0 && !more) {
    const shown = sent.length > 0 ? open.filter((r) => sent.includes(r.date)) : open;
    return <Checked key={shown.length} rows={shown} play={sent.length > 0} onMore={() => { setSent([]); setMore(true); }} />;
  }
  const choices = awayChoices(story);
  return (
    <div className="flex flex-col gap-10">
      {choices.length > 0 ? (
        <Form choices={choices} onSend={(reason, dates) => { reportAbsence(reason, dates); setSent(dates); setMore(false); }} />
      ) : (
        <EmptyState title="You have no classes to hand over">Your next school days show here when they are planned.</EmptyState>
      )}
      <Earlier rows={rows} />
    </div>
  );
}

function Form({ choices, onSend }: { choices: IsoDate[]; onSend: (reason: string, dates: IsoDate[]) => void }) {
  const story = useStory();
  // Today and the next school day are ticked already.
  const [dates, setDates] = useState(choices.slice(0, 2));
  const [reason, setReason] = useState("");
  const periods = dates.flatMap((date) => periodsToCover(story, date));
  const toggle = (date: IsoDate) => setDates(choices.filter((d) => (d === date ? !dates.includes(d) : dates.includes(d))));
  return (
    <div className="grid items-start gap-8 desk:grid-cols-2 laptop:gap-12">
      <div className="flex flex-col gap-6">
        <fieldset>
          <legend className="mb-2 font-display text-lg font-semibold">I cannot teach on</legend>
          <div className="divide-y border-y bg-paper">
            {choices.map((date) => (
              <label key={date} className="flex min-h-tap cursor-pointer items-center gap-3 px-3 hover:bg-board-tint has-checked:bg-board-tint">
                <input type="checkbox" checked={dates.includes(date)} onChange={() => toggle(date)} className="size-5 shrink-0 accent-board" />
                <span className="font-medium">{formatDate(date)}</span>
              </label>
            ))}
          </div>
        </fieldset>
        <TextBox label="Reason (optional)" help="Only the coordinator can see this." value={reason} onChange={setReason} />
        <Button look="solid" disabled={dates.length === 0} className="w-full disabled:opacity-40 tablet:w-60" onClick={() => onSend(reason.trim(), dates)}>Report absence</Button>
      </div>
      <section aria-labelledby="periods">
        <h2 id="periods" aria-live="polite" className="mb-2 text-lg">{capital(numberWord(periods.length))} {periods.length === 1 ? "period needs" : "periods need"} a teacher</h2>
        <ul className={periods.length > 0 ? "divide-y border-y bg-paper" : ""}>
          {periods.map((p) => (
            <li key={`${p.date}-${p.period}`} className="flex min-h-tap items-center justify-between gap-3 px-3">
              <span className="font-medium">{className(p.classId)} Mathematics</span>
              <span className="text-ink-2">{formatDay(p.date)}, {p.start}</span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

/** "Class 5 Mathematics is not held on 15 and 18 April." */
function missedText(rows: AbsenceRow[]) {
  const missed = rows.filter((p) => p.result === "missed");
  return [...new Set(missed.map((p) => p.className))].map((name) => {
    const days = missed.filter((p) => p.className === name).map((p) => formatDay(p.date));
    const sameMonth = new Set(days.map((d) => d.split(" ")[1])).size === 1;
    return ` ${name} Mathematics is not held on ${listed(days.map((d, i) => (sameMonth && i < days.length - 1 ? (d.split(" ")[0] ?? "") : d)))}.`;
  }).join("");
}
const coveredText = (rows: AbsenceRow[]) => {
  const covered = rows.filter((p) => p.result === "covered").length;
  return covered === rows.length ? `${rows.length === 1 ? "The period is" : `All ${numberWord(rows.length)} periods are`} covered.` : `${capital(numberWord(covered))} of ${numberWord(rows.length)} periods ${covered === 1 ? "is" : "are"} covered.`;
};

/** The result for each period. Right after the report, the checks appear one after another. */
function Checked({ rows, play, onMore }: { rows: AbsenceRow[]; play: boolean; onMore: () => void }) {
  const story = useStory();
  const [shown, setShown] = useState(play ? 0 : rows.length);
  const running = shown < rows.length;
  useEffect(() => {
    if (!running) return;
    const timer = setTimeout(() => setShown((was) => was + 1), STEP);
    return () => clearTimeout(timer);
  }, [running, shown]);
  const missed = rows.filter((p) => p.result === "missed");
  const later = !catchupReady(story) && missed.length > 0 && missed.every((p) => p.date < catchup.today);
  return (
    <div className="flex flex-col gap-6">
      <div className="flex min-h-tap flex-wrap items-center justify-between gap-3" aria-live="polite">
        {running ? (
          <>
            <h2 className="text-lg">Checking period {shown + 1} of {rows.length}</h2>
            <Button onClick={() => setShown(rows.length)}>Skip</Button>
          </>
        ) : (
          <h2 className="text-lg">{coveredText(rows)}{missedText(rows)}</h2>
        )}
      </div>
      <div className="grid items-start gap-8 laptop:grid-cols-2 laptop:gap-12">
        {datesOf(rows).map((date) => (
          <section key={date} aria-labelledby={`on-${date}`}>
            <h3 id={`on-${date}`} className="mb-2 text-lg">{formatDate(date)}</h3>
            <ol className="divide-y border-y bg-paper">
              {rows.map((p, i) => p.date === date && <Period key={p.period} row={p} checked={i < shown} />)}
            </ol>
          </section>
        ))}
      </div>
      {!running && (
        <div className="flex flex-col items-start gap-3">
          {missed.length > 0 && (
            <p>
              {story.absenceReported && later
                ? `The ${missed.length === 1 ? "lesson gets" : `${numberWord(missed.length)} lessons get`} a catch-up plan when you are back on ${formatDate(catchup.today)}.`
                : `The ${missed.length === 1 ? "lesson that was not held needs" : `${numberWord(missed.length)} lessons that were not held need`} a catch-up plan.`}
            </p>
          )}
          <div className="flex flex-wrap gap-2">
            {missed.length > 0 && !(story.absenceReported && later) && <ButtonLink href="/teacher/catch-up">Go to catch-up</ButtonLink>}
            <ButtonLink href="/teacher">Back to Today</ButtonLink>
            <Button onClick={onMore}>Report other days</Button>
          </div>
        </div>
      )}
    </div>
  );
}

function Period({ row, checked }: { row: AbsenceRow; checked: boolean }) {
  return (
    <li className="grid min-h-28 grid-cols-[3.5rem_minmax(0,1fr)] gap-x-3 px-3 py-3">
      <span className="font-display font-semibold">{row.start}</span>
      <div>
        <p className="font-medium">{row.className} Mathematics</p>
        {checked ? (
          <>
            <ul className="text-ink-2">
              {row.checked.map((c) => (
                <li key={c.teacherId} className="flex items-start gap-1.5">
                  {c.free ? <Check aria-hidden size={16} className="mt-1 shrink-0" /> : <X aria-hidden size={16} className="mt-1 shrink-0" />}
                  <span>{c.name}: {c.free ? "free" : "teaching another class"}</span>
                </li>
              ))}
            </ul>
            <p className="mt-1 font-medium">{row.substitute ? `${row.substitute} takes this class.` : <StatusLabel status="notHeld" />}</p>
          </>
        ) : (
          <p className="text-ink-2">Not checked yet</p>
        )}
      </div>
    </li>
  );
}

/** Days away that were reported before. */
function Earlier({ rows }: { rows: AbsenceRow[] }) {
  if (rows.length === 0) return null;
  return (
    <section aria-labelledby="before" className="desk:max-w-1/2 desk:pr-6">
      <h2 id="before" className="mb-2 text-lg">Days you reported</h2>
      <ul className="divide-y border-y bg-paper">
        {datesOf(rows).map((date) => {
          const day = rows.filter((r) => r.date === date);
          return (
            <li key={date} className="flex min-h-tap flex-wrap items-center justify-between gap-x-3 px-3 py-2">
              <span className="font-medium">{formatDate(date)}</span>
              <span className="text-ink-2">{day.filter((r) => r.result === "covered").length} of {count(day.length, "period")} covered</span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
