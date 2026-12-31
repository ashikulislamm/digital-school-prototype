"use client";

import { useState, type KeyboardEvent, type MouseEvent, type PointerEvent } from "react";
import { digits, formatDate, formatDay, shortMonth } from "@/lib/text/dates";
import { sentences, translate } from "@/lib/text/translate";
import type { DayType, IsoDate, Language } from "@/lib/types";
import { StatusLabel } from "./status-label";

export interface RibbonDay {
  date: IsoDate;
  type: DayType | "closed";
  label: string;
  provisional: boolean;
}
/** A topic test, shown as a small blue tick above its day. */
export interface RibbonMark {
  id: string;
  date: IsoDate;
  label: string;
}
interface RibbonProps {
  days: RibbonDay[];
  today?: IsoDate;
  marks?: RibbonMark[];
  selected?: IsoDate;
  /** Without it, the ribbon only shows what each day is. */
  onSelect?: (date: IsoDate) => void;
  /** "auto" is wide from 900 px, and twelve short rows below that. */
  layout?: "auto" | "wide" | "phone";
  legend?: boolean;
  lang?: Language;
}

type Look = { tall: number; fill: string; text: string };
const LOOKS: Record<RibbonDay["type"], Look> = {
  school: { tall: 28, fill: "fill-board", text: "day.school" },
  weekend: { tall: 8, fill: "fill-line", text: "day.weekend" },
  holiday: { tall: 16, fill: "fill-marigold-tint", text: "day.holiday" },
  exam: { tall: 28, fill: "fill-blue", text: "day.exam" },
  closing: { tall: 16, fill: "fill-board", text: "day.closing" },
  closed: { tall: 28, fill: "fill-red", text: "day.closed" },
};
const TALL = 28;
const MARK = 8;
const PHONE_SCALE = 0.6;

export function YearRibbon(props: RibbonProps) {
  const { days, today, marks = [], selected, onSelect, layout = "auto", legend = false, lang = "en" } = props;
  const [cursor, setCursor] = useState<number | null>(null);
  const find = (date?: IsoDate) => {
    const index = days.findIndex((d) => d.date === date);
    return index < 0 ? null : index;
  };
  const todayIndex = find(today);
  const index = cursor ?? find(selected) ?? todayIndex;
  const day = index === null ? undefined : days[index];
  const labelOf = (d: RibbonDay) => (d.label ? translate(lang, `label.${d.label}`) : translate(lang, LOOKS[d.type].text));
  const tests = day ? marks.filter((m) => m.date === day.date).map((m) => m.label) : [];
  const about = day ? sentences([labelOf(day), ...tests], lang) : "";

  const move = (to: number) => setCursor(Math.min(days.length - 1, Math.max(0, to)));
  const moveMonth = (step: 1 | -1) => {
    const from = days[index ?? 0]?.date ?? "";
    const month = String(Number(from.slice(5, 7)) + step).padStart(2, "0");
    const inMonth = days.flatMap((d, i) => (d.date.slice(5, 7) === month ? [i] : []));
    const target = inMonth[Math.min(Number(from.slice(8)), inMonth.length) - 1];
    if (target !== undefined) setCursor(target);
  };
  const onKeyDown = (event: KeyboardEvent) => {
    const at = index ?? 0;
    const keys: Record<string, () => void> = {
      ArrowRight: () => move(at + 1),
      ArrowLeft: () => move(at - 1),
      ArrowDown: () => moveMonth(1),
      ArrowUp: () => moveMonth(-1),
      PageDown: () => moveMonth(1),
      PageUp: () => moveMonth(-1),
      Home: () => move(0),
      End: () => move(days.length - 1),
      ...(onSelect && day ? { Enter: () => onSelect(day.date), " ": () => onSelect(day.date) } : {}),
    };
    const run = keys[event.key];
    if (!run) return;
    event.preventDefault();
    run();
  };
  const shape: ShapeProps = {
    days, marks, lang, todayIndex, cursor: cursor ?? find(selected),
    onPoint: setCursor,
    onPick: (i) => {
      setCursor(i);
      const picked = days[i];
      if (picked) onSelect?.(picked.date);
    },
  };

  return (
    <div>
      <div
        role="slider"
        tabIndex={0}
        aria-label={translate(lang, "ribbon.name")}
        aria-valuemin={1}
        aria-valuemax={days.length}
        aria-valuenow={(index ?? 0) + 1}
        aria-valuetext={day ? sentences([formatDate(day.date, lang), about, ...(day.provisional ? [translate(lang, "day.provisional")] : [])], lang) : translate(lang, "ribbon.hint")}
        onKeyDown={onKeyDown}
        onFocus={() => setCursor((was) => was ?? index ?? 0)}
        onBlur={() => setCursor(null)}
        onPointerLeave={(event) => {
          // A finger lifts after a tap. The day must stay readable then.
          if (event.pointerType === "mouse" && document.activeElement !== event.currentTarget) setCursor(null);
        }}
        className="rounded-cell"
      >
        {layout !== "phone" && <WideShape {...shape} className={layout === "auto" ? "hidden desk:block" : ""} />}
        {layout !== "wide" && <PhoneShape {...shape} className={layout === "auto" ? "desk:hidden" : ""} />}
      </div>
      <p className="mt-3 flex min-h-7 flex-wrap items-center gap-x-3 gap-y-1">
        {day ? (
          <>
            <span className="font-medium">{formatDate(day.date, lang)}</span>
            <span>{about}</span>
            {day.provisional && <StatusLabel status="mayChange" lang={lang} />}
          </>
        ) : (
          <span className="text-ink-2">{translate(lang, "ribbon.hint")}</span>
        )}
      </p>
      {legend && <Legend days={days} withTests={marks.length > 0} lang={lang} />}
    </div>
  );
}

interface ShapeProps {
  days: RibbonDay[];
  marks: RibbonMark[];
  lang: Language;
  todayIndex: number | null;
  cursor: number | null;
  onPoint: (index: number) => void;
  onPick: (index: number) => void;
}

/** The day under the pointer, for a strip that holds `count` equal days. */
function dayAt(event: PointerEvent | MouseEvent, count: number) {
  const box = event.currentTarget.getBoundingClientRect();
  return Math.min(count - 1, Math.max(0, Math.floor(((event.clientX - box.left) / box.width) * count)));
}

/** One day. Ticks change height and colour over --move when the plan changes. */
function Tick({ day, x, passed, scale = 1 }: { day: RibbonDay; x: number; passed: boolean; scale?: number }) {
  const { tall, fill } = LOOKS[day.type];
  const height = tall * scale;
  const top = MARK + TALL * scale - height;
  const holiday = day.type === "holiday";
  return (
    <g opacity={passed ? 0.45 : 1}>
      <rect className={`ribbon-tick ${fill}`} x={holiday ? x : x + 0.12} width={holiday ? 1 : 0.76} y={top} height={height} data-type={day.type} />
      {holiday && <rect className="fill-marigold-ink" x={x} width={1} y={top} height={2} />}
    </g>
  );
}

function WideShape({ days, marks, lang, todayIndex, cursor, onPoint, onPick, className }: ShapeProps & { className: string }) {
  const count = days.length;
  const height = MARK + TALL;
  const left = (i: number) => `${((i + 0.5) / count) * 100}%`;
  const today = todayIndex === null ? undefined : days[todayIndex];
  const place = todayIndex === null ? 0 : todayIndex / count;
  const position = new Map(days.map((d, i) => [d.date, i]));
  return (
    <div aria-hidden className={className}>
      <div className="relative h-8">
        {today && (
          <span
            style={{ left: left(todayIndex ?? 0), transform: `translateX(${place < 0.08 ? "0" : place > 0.92 ? "-100%" : "-50%"})` }}
            className="absolute top-0 rounded-cell bg-marigold px-2 text-sm leading-6 font-medium whitespace-nowrap text-ink"
          >
            {translate(lang, "day.today", { date: formatDay(today.date, lang) })}
          </span>
        )}
      </div>
      <div className="relative">
        {todayIndex !== null && <span style={{ left: left(todayIndex) }} className="absolute -top-3 bottom-0 w-1.5 -translate-x-1/2 bg-marigold" />}
        <svg
          viewBox={`0 0 ${count} ${height}`}
          preserveAspectRatio="none"
          height={height}
          className="relative block w-full"
          onPointerMove={(e) => onPoint(dayAt(e, count))}
          onClick={(e) => onPick(dayAt(e, count))}
        >
          <rect width={count} height={height} className="fill-transparent" />
          {days.map((d, i) => (
            <Tick key={d.date} day={d} x={i} passed={todayIndex !== null && i < todayIndex} />
          ))}
          {marks.map((m) => (
            <rect key={m.id} className="ribbon-tick fill-blue" x={(position.get(m.date) ?? 0) + 0.12} y={0} width={0.76} height={5} />
          ))}
        </svg>
        <span className="relative block h-2">
          {cursor !== null && <span style={{ left: left(cursor) }} className="absolute top-0.5 h-1.5 w-1.5 -translate-x-1/2 bg-ink" />}
        </span>
      </div>
      <div className="relative h-6 text-sm text-ink-2">
        {days.map((d, i) =>
          d.date.endsWith("-01") ? (
            <span key={d.date} style={{ left: `${(i / count) * 100}%` }} className="absolute">{shortMonth(Number(d.date.slice(5, 7)) - 1, lang)}</span>
          ) : null,
        )}
      </div>
    </div>
  );
}

const MOST_DAYS = 31;

function PhoneShape({ days, marks, lang, todayIndex, cursor, onPoint, onPick, className }: ShapeProps & { className: string }) {
  const height = MARK + TALL * PHONE_SCALE;
  const months = Array.from({ length: 12 }, (_, month) =>
    days.flatMap((day, index) => (Number(day.date.slice(5, 7)) - 1 === month ? [{ day, index }] : [])),
  );
  return (
    <div aria-hidden className={className}>
      {months.map((row, month) => {
        const first = row[0]?.index ?? 0;
        const has = (i: number | null): i is number => i !== null && i >= first && i < first + row.length;
        const pick = (e: PointerEvent | MouseEvent) => first + Math.min(row.length - 1, dayAt(e, MOST_DAYS));
        const left = (i: number) => `${((i - first + 0.5) / MOST_DAYS) * 100}%`;
        return (
          <div key={month} className="flex items-end gap-2 pt-1">
            <span className="w-12 shrink-0 text-sm leading-none text-ink-2">{shortMonth(month, lang)}</span>
            <div className="relative flex-1 pb-1.5">
              <svg
                viewBox={`0 0 ${MOST_DAYS} ${height}`}
                preserveAspectRatio="none"
                height={height}
                className="block w-full"
                onPointerMove={(e) => onPoint(pick(e))}
                onClick={(e) => onPick(pick(e))}
              >
                <rect width={MOST_DAYS} height={height} className="fill-transparent" />
                {row.map(({ day, index }) => (
                  <Tick key={day.date} day={day} x={index - first} scale={PHONE_SCALE} passed={todayIndex !== null && index < todayIndex} />
                ))}
                {marks.flatMap((m) => {
                  const at = row.findIndex(({ day }) => day.date === m.date);
                  return at < 0 ? [] : <rect key={m.id} className="ribbon-tick fill-blue" x={at + 0.12} y={1} width={0.76} height={5} />;
                })}
              </svg>
              {has(todayIndex) && (
                <span style={{ left: left(todayIndex) }} className="pointer-events-none absolute -top-0.5 min-w-6 -translate-x-1/2 rounded-cell bg-marigold px-1 text-center text-sm leading-6 font-semibold text-ink">
                  {digits(todayIndex - first + 1, lang)}
                </span>
              )}
              {has(cursor) && <span style={{ left: left(cursor) }} className="absolute bottom-0 h-1 w-2 -translate-x-1/2 bg-ink" />}
            </div>
          </div>
        );
      })}
    </div>
  );
}

function Legend({ days, withTests, lang }: { days: RibbonDay[]; withTests: boolean; lang: Language }) {
  const used = (Object.keys(LOOKS) as RibbonDay["type"][]).filter((type) => days.some((d) => d.type === type));
  return (
    <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-ink-2">
      {used.map((type) => (
        <li key={type} className="flex items-center gap-2">
          <svg aria-hidden width={8} height={18} viewBox="0 0 8 18">
            <rect className={LOOKS[type].fill} width={8} y={18 - LOOKS[type].tall * PHONE_SCALE} height={LOOKS[type].tall * PHONE_SCALE} />
            {type === "holiday" && <rect className="fill-marigold-ink" width={8} y={18 - 16 * PHONE_SCALE} height={2} />}
          </svg>
          {translate(lang, LOOKS[type].text)}
        </li>
      ))}
      {withTests && (
        <li className="flex items-center gap-2">
          <svg aria-hidden width={8} height={18} viewBox="0 0 8 18"><rect className="fill-blue" width={8} y={2} height={5} /></svg>
          {translate(lang, "day.test")}
        </li>
      )}
    </ul>
  );
}
