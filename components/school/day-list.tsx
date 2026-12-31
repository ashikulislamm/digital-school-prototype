import Link from "next/link";
import { Fragment, type ReactNode } from "react";
import { digits } from "@/lib/text/dates";
import { aroundValue, translate } from "@/lib/text/translate";
import type { Language } from "@/lib/types";
import { StatusLabel } from "./status-label";
import { SubjectMark } from "./subject-mark";

export type DayListState = "later" | "now" | "done" | "notHeld" | "moved" | "reserve";
export interface DayListRow {
  id: string;
  period: number;
  start: string;
  mark?: string;
  subject: string;
  title?: string;
  /** The language of the title, when it is not the language of the list. */
  titleLang?: Language;
  /** Opens the lesson. */
  href?: string;
  teacher?: string;
  state: DayListState;
  /** The first date of a lesson that moved here, for example "15 April". */
  movedFrom?: string;
  note?: string;
  action?: ReactNode;
}

const margin = "w-18 shrink-0 border-r border-red py-3 pr-3 text-right font-display font-semibold";

/** The periods of one day, with the times in the margin of an exercise book. */
export function DayList({ rows, label, breakAfter, lang = "en" }: { rows: DayListRow[]; label: string; breakAfter?: number; lang?: Language }) {
  return (
    <ol aria-label={label} className="border-y bg-paper">
      {rows.map((row, index) => {
        const next = rows[index + 1];
        const showBreak = breakAfter !== undefined && row.period <= breakAfter && next !== undefined && next.period > breakAfter;
        const isNow = row.state === "now";
        const quiet = row.state === "reserve";
        return (
          <Fragment key={row.id}>
            <li aria-current={isNow ? "time" : undefined} className={`relative flex ${isNow ? "bg-marigold" : ""} ${index > 0 ? "border-t" : ""}`}>
              <span className={margin}>{digits(row.start, lang)}</span>
              <div className="flex min-w-0 flex-1 flex-wrap items-start gap-x-3 gap-y-2 py-3 pr-2 pl-3">
                {row.mark && !quiet && <SubjectMark mark={row.mark} />}
                <div className="min-w-0 flex-1 basis-32 leading-snug">
                  <p className={quiet ? "text-ink-2" : "font-medium"}>
                    {quiet ? translate(lang, "status.reserve") : row.subject}
                    {quiet && <span>, {row.subject}</span>}
                  </p>
                  {row.title && (
                    <p lang={row.titleLang} className={row.state === "notHeld" ? "line-through decoration-red" : ""}>
                      {row.href ? (
                        <Link href={row.href} className="underline decoration-line-strong underline-offset-4 after:absolute after:inset-0">{row.title}</Link>
                      ) : (
                        row.title
                      )}
                    </p>
                  )}
                  {row.teacher && <p className={isNow ? "" : "text-ink-2"}>{row.teacher}</p>}
                </div>
                <RowState state={row.state} lang={lang} />
                {row.movedFrom && <MovedFrom date={row.movedFrom} lang={lang} />}
                {row.note && <p className="basis-full pl-10 leading-snug">{row.note}</p>}
                {row.action && <div className="relative basis-full">{row.action}</div>}
              </div>
            </li>
            {showBreak && (
              <li className="flex border-t text-ink-2">
                <span aria-hidden className="w-18 shrink-0 border-r border-red" />
                <span className="py-0.5 pl-3">{translate(lang, "day.break")}</span>
              </li>
            )}
          </Fragment>
        );
      })}
    </ol>
  );
}

/** "Moved here from 15 April", with the old date crossed out. */
function MovedFrom({ date, lang }: { date: string; lang: Language }) {
  const [before, after] = aroundValue(lang, "day.movedFrom", "date");
  return <p className="basis-full pl-10 leading-snug">{before}<del className="decoration-red">{date}</del>{after}</p>;
}

function RowState({ state, lang }: { state: DayListState; lang: Language }) {
  if (state === "now") return <span className="font-medium">{translate(lang, "student.now")}</span>;
  if (state === "later") return <span className="sr-only">{translate(lang, "status.later")}</span>;
  if (state === "reserve") return null;
  return <StatusLabel status={state} lang={lang} />;
}
