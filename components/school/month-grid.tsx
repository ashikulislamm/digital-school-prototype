"use client";

import { useEffect, useRef, type KeyboardEvent } from "react";
import { addDays, addMonths, digits, formatDate, formatMonth, shortWeekday, weekdayOf, weekdayName } from "@/lib/text/dates";
import { sentences, translate } from "@/lib/text/translate";
import type { IsoDate, Language } from "@/lib/types";
import type { RibbonDay, RibbonMark } from "./year-ribbon";

const looks: Record<RibbonDay["type"], string> = {
  school: "font-medium",
  weekend: "text-ink-2",
  holiday: "bg-marigold-tint",
  exam: "bg-blue-tint font-medium text-blue",
  closing: "bg-board-tint",
  closed: "bg-red-tint font-medium text-red line-through",
};
const names: Record<RibbonDay["type"], string> = {
  school: "day.school", weekend: "day.weekend", holiday: "day.holiday", exam: "day.exam", closing: "day.closing", closed: "day.closed",
};
/** "Bengali New Year", or what kind of day it is when it has no name. */
export const dayLabel = (day: RibbonDay, lang: Language) =>
  translate(lang, day.label ? `label.${day.label}` : names[day.type]);

interface MonthGridProps {
  days: RibbonDay[];
  marks: RibbonMark[];
  selected: IsoDate;
  today?: IsoDate;
  /** Days that do not match the filter are shown quietly. */
  matches?: (day: RibbonDay) => boolean;
  onSelect: (date: IsoDate) => void;
  lang: Language;
}

/** One month, with the chosen day. Arrow keys move by day and week, Page Up and Page Down by month. */
export function MonthGrid({ days, marks, selected, today, matches, onSelect, lang }: MonthGridProps) {
  const grid = useRef<HTMLTableElement>(null);
  const byKey = useRef(false);
  useEffect(() => {
    if (!byKey.current) return;
    byKey.current = false;
    grid.current?.querySelector<HTMLElement>(`[data-date="${selected}"]`)?.focus();
  }, [selected]);

  const month = days.filter((d) => d.date.slice(0, 7) === selected.slice(0, 7));
  const tests = new Map<string, string[]>();
  for (const mark of marks) tests.set(mark.date, [...(tests.get(mark.date) ?? []), mark.label]);
  const cells: (RibbonDay | null)[] = [...Array<null>(weekdayOf(month[0]?.date ?? selected)).fill(null), ...month];
  while (cells.length % 7 > 0) cells.push(null);
  const weeks = Array.from({ length: cells.length / 7 }, (_, i) => cells.slice(i * 7, i * 7 + 7));

  const onKeyDown = (event: KeyboardEvent) => {
    const keys: Record<string, IsoDate> = {
      ArrowRight: addDays(selected, 1), ArrowLeft: addDays(selected, -1),
      ArrowDown: addDays(selected, 7), ArrowUp: addDays(selected, -7),
      PageDown: addMonths(selected, 1), PageUp: addMonths(selected, -1),
    };
    const to = keys[event.key];
    if (!to) return;
    event.preventDefault();
    if (!days.some((d) => d.date === to)) return;
    byKey.current = true;
    onSelect(to);
  };

  return (
    <table ref={grid} onKeyDown={onKeyDown} className="-mx-2 w-[calc(100%+1rem)] table-fixed tablet:mx-0 tablet:w-full border-separate border-spacing-0.5">
      <caption className="sr-only">{formatMonth(selected, lang)}</caption>
      <thead>
        <tr>
          {Array.from({ length: 7 }, (_, i) => (
            <th key={i} scope="col" abbr={weekdayName(addDays("2027-01-03", i), lang)} className="pb-1 text-sm font-normal text-ink-2">
              {shortWeekday(i, lang)}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {weeks.map((week, index) => (
          <tr key={index}>
            {week.map((day, at) => {
              if (!day) return <td key={at} />;
              const labels = tests.get(day.date) ?? [];
              const isToday = day.date === today;
              const isSelected = day.date === selected;
              const quiet = matches && !matches(day);
              return (
                <td key={at} className="p-0">
                  <button
                    type="button"
                    data-date={day.date}
                    data-type={day.type}
                    tabIndex={isSelected ? 0 : -1}
                    aria-pressed={isSelected}
                    aria-current={isToday ? "date" : undefined}
                    aria-label={sentences([formatDate(day.date, lang), dayLabel(day, lang), ...labels], lang)}
                    onClick={() => onSelect(day.date)}
                    className={`relative grid h-tap w-full laptop:h-16 place-items-center rounded-cell border-2 ${isSelected ? "border-board" : "border-transparent"} ${isToday ? "bg-marigold font-semibold" : quiet ? "text-ink-2" : looks[day.type]}`}
                  >
                    {digits(Number(day.date.slice(8)), lang)}
                    {labels.length > 0 && <span className="absolute inset-x-3 bottom-1 h-1 bg-blue" />}
                  </button>
                </td>
              );
            })}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
