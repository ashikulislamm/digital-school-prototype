import { Fragment } from "react";
import type { PeriodTime } from "@/lib/types";
import { SubjectMark } from "./subject-mark";

export interface RoutineLine {
  id: string;
  mark?: string;
  title: string;
  detail?: string;
}
export interface RoutineCell {
  day: string;
  period: number;
  /** Several lines when groups run at the same time. */
  lines: RoutineLine[];
  /** What was here before. The cell then shows as changed. */
  was?: string;
}

export interface RoutineProps {
  caption: string;
  /** `closed` names a day without classes, for example a holiday. */
  days: { id: string; label: string; closed?: string }[];
  periods: PeriodTime[];
  breakAfter: number;
  cells: RoutineCell[];
}

/** The normal week: a grid from 900 px, and a list for each day below that. */
export function WeekRoutine(props: RoutineProps) {
  const { caption, days, periods, breakAfter, cells } = props;
  return (
    <>
      <div className="hidden desk:block"><RoutineGrid {...props} /></div>
      <div role="region" aria-label={caption} className="flex flex-col gap-6 tablet:grid tablet:grid-cols-2 desk:hidden">
        {days.map((day) => (
          <section key={day.id} aria-label={day.label}>
            <h3 className="mb-2">{day.label}</h3>
            <ol className="divide-y border-y bg-paper">
              {periods.map((time) => {
                const cell = cells.find((c) => c.day === day.id && c.period === time.period);
                return (
                  <li key={time.period} className={`grid grid-cols-[3.5rem_minmax(0,1fr)] gap-x-3 px-3 py-2 ${time.period === breakAfter + 1 ? "border-t-4" : ""}`}>
                    <span className="font-display font-semibold">{time.start}</span>
                    {cell ? <Lines lines={cell.lines} /> : <span className="text-ink-2">Free</span>}
                  </li>
                );
              })}
            </ol>
          </section>
        ))}
      </div>
    </>
  );
}

/** A weekly routine: days across the top, periods down the side. */
export function RoutineGrid({ caption, days, periods, breakAfter, cells }: RoutineProps) {
  const at = new Map(cells.map((cell) => [`${cell.day}-${cell.period}`, cell]));
  return (
    <div tabIndex={0} role="region" aria-label={caption} className="overflow-x-auto rounded-cell border bg-paper">
      <table className="w-full min-w-180 table-fixed border-collapse text-left text-sm">
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr>
            <th scope="col" className="sticky left-0 w-18 border-r bg-paper p-2 font-medium">Time</th>
            {days.map((day) => (
              <th key={day.id} scope="col" className="border-l p-2 font-display text-base font-semibold">
                {day.label}
                {day.closed && <span className="block font-body text-sm font-normal text-red">{day.closed}</span>}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {periods.map((time) => (
            <Fragment key={time.period}>
              <tr className="border-t">
                <th scope="row" className="sticky left-0 border-r bg-paper p-2 align-top font-medium">
                  <span className="block font-display text-base font-semibold">{time.start}</span>
                  <span className="font-normal text-ink-2">{time.end}</span>
                </th>
                {days.map((day) => (
                  <Cell key={day.id} cell={at.get(`${day.id}-${time.period}`)} closed={Boolean(day.closed)} />
                ))}
              </tr>
              {time.period === breakAfter && time !== periods.at(-1) && (
                <tr className="border-t bg-page text-ink-2">
                  <th scope="row" className="sticky left-0 bg-page px-2 py-0.5 font-normal">Break</th>
                  <td colSpan={days.length} />
                </tr>
              )}
            </Fragment>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Cell({ cell, closed }: { cell?: RoutineCell; closed: boolean }) {
  if (closed) return <td className="border-l bg-page p-2 align-top text-ink-2">No class</td>;
  if (!cell) return <td className="border-l p-2 align-top text-ink-2">Free</td>;
  return (
    <td className={`border-l p-2 align-top ${cell.was ? "bg-board-tint" : ""}`}>
      {cell.was && <del className="block text-ink-2 decoration-red decoration-2">{cell.was}</del>}
      <Lines lines={cell.lines} />
    </td>
  );
}

/** What happens in one period. Groups that run at the same time stand below each other. */
function Lines({ lines }: { lines: RoutineLine[] }) {
  return (
    <div className="flex flex-col gap-1.5">
      {lines.map((line) => (
        <div key={line.id} className="flex gap-2">
          {line.mark && <SubjectMark mark={line.mark} />}
          <p className="min-w-0 leading-snug">
            <span className="block font-medium">{line.title}</span>
            {line.detail && <span className="block text-ink-2">{line.detail}</span>}
          </p>
        </div>
      ))}
    </div>
  );
}
