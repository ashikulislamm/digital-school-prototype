"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { DayList } from "@/components/school/day-list";
import { dayLabel, MonthGrid } from "@/components/school/month-grid";
import { StatusLabel } from "@/components/school/status-label";
import { YearRibbon, type RibbonDay, type RibbonMark } from "@/components/school/year-ribbon";
import { Button } from "@/components/ui/button";
import { calendar, timetable } from "@/lib/data";
import { dateOf } from "@/lib/story/clock";
import { dateAndTime, testMarks, tuliRows } from "@/lib/story/rows";
import { groupDays, recordingsOn, yearDays } from "@/lib/story/selectors";
import { useStory } from "@/lib/story/store";
import { tuliMakeUps } from "@/lib/story/tests";
import { useText } from "@/lib/text";
import { addMonths, formatDate, formatDay, formatMonth } from "@/lib/text/dates";
import { lessonTitle } from "@/lib/text/titles";
import type { IsoDate } from "@/lib/types";
import { PlanNotReady } from "./empty-state";
import { PrintYear } from "./print-year";
import { Updated } from "./updated";

type Filter = "all" | "tests" | "holidays";
type Person = "student" | "guardian";
const inYear = (date: string | null): date is string => calendar.days.some((d) => d.date === date);
const firstSchoolDay = calendar.days.find((d) => d.type === "school")?.date ?? "";
const isHoliday = (day: RibbonDay) => day.type === "holiday" || day.type === "closed";

/** Tuli's year: the ribbon, one month and the chosen day. The guardian only reads it. */
export function YearCalendar({ person }: { person: Person }) {
  const story = useStory();
  const { lang, t } = useText();
  const asked = useSearchParams().get("date");
  const [filter, setFilter] = useState<Filter>("all");
  if (story.planStatus !== "published") return <PlanNotReady />;

  const today = dateOf(story.now);
  const selected = inYear(asked) ? asked : inYear(today) ? today : firstSchoolDay;
  const days = yearDays(story, person);
  const marks = testMarks(story, lang);
  const isTest = (day: RibbonDay) => day.type === "exam" || marks.some((m) => m.date === day.date);
  // The address keeps the day, so the back button and a shared link open the same one.
  const goTo = (date: IsoDate) => window.history.replaceState(null, "", `?date=${date}`);
  const openDay = (date: IsoDate) => {
    setFilter("all");
    goTo(date);
  };
  const filters: Filter[] = ["all", "tests", "holidays"];
  const months = [[-1, "calendar.previous", ChevronLeft], [1, "calendar.next", ChevronRight]] as const;
  const [back, forward] = months.map(([step, label, Icon]) => {
    const to = addMonths(selected, step);
    return (
      <Button key={label} aria-label={t(label)} disabled={!inYear(to)} className="w-tap px-0 disabled:opacity-40" onClick={() => goTo(to)}>
        <Icon aria-hidden />
      </Button>
    );
  });

  return (
    <div className="flex flex-col gap-6">
      <Updated place={`${person}-calendar`} lang={lang} />
      <YearRibbon legend lang={lang} days={days} marks={marks} today={today} selected={selected} onSelect={openDay} />
      <div className="flex flex-wrap items-center justify-between gap-3">
      <div role="group" aria-label={t("calendar.show")} className="grid w-full grid-cols-3 gap-2 tablet:w-120">
        {filters.map((id) => (
          <Button key={id} aria-pressed={filter === id} onClick={() => setFilter(id)} className="px-2 aria-pressed:border-2 aria-pressed:border-board aria-pressed:bg-board-tint">
            {t(`calendar.${id}`)}
          </Button>
        ))}
      </div>
      <PrintYear person={person} lang={lang} />
      </div>
      <div className="flex flex-col gap-6 tablet:grid tablet:grid-cols-2 tablet:gap-8 laptop:gap-12">
        <section aria-labelledby="month">
          <div className="mb-2 flex items-center justify-between gap-2">
            {back}
            <h2 id="month" aria-live="polite" className="text-lg">{formatMonth(selected, lang)}</h2>
            {forward}
          </div>
          <MonthGrid
            days={days} marks={filter === "holidays" ? [] : marks} selected={selected} today={today} lang={lang} onSelect={openDay}
            matches={filter === "all" ? undefined : filter === "tests" ? isTest : isHoliday}
          />
        </section>
        {filter === "all" ? (
          <ChosenDay person={person} day={days.find((d) => d.date === selected)} />
        ) : (
          <Found filter={filter} days={days.filter((d) => d.date.slice(0, 7) === selected.slice(0, 7))} marks={marks} onOpen={openDay} />
        )}
      </div>
    </div>
  );
}

function ChosenDay({ person, day }: { person: Person; day?: RibbonDay }) {
  const story = useStory();
  const { lang, t } = useText();
  if (!day) return null;
  const rows = day.type === "school" ? tuliRows(story, lang, person, day.date) : [];
  const recordings = recordingsOn(story, day.date);
  const makeUps = tuliMakeUps(story).filter((m) => m.slot.date === day.date);
  return (
    <section aria-labelledby="day">
      <h2 id="day" aria-live="polite" className="text-lg">{formatDate(day.date, lang)}</h2>
      {day.type !== "school" && <p>{dayLabel(day, lang)}</p>}
      {day.type !== "school" && day.type !== "exam" && <p className="text-ink-2">{t("calendar.noClasses")}</p>}
      {day.provisional && <p className="mt-2"><StatusLabel status="mayChange" lang={lang} /></p>}
      {rows.length > 0 && (
        <div className="mt-2">
          <DayList rows={rows} label={formatDate(day.date, lang)} breakAfter={timetable.breakAfterPeriod} lang={lang} />
        </div>
      )}
      {makeUps.map((m) => <p key={m.key} className="mt-3 font-medium">{t("result.makeUp")}: <span lang={lessonTitle(m.lesson, lang).lang}>{lessonTitle(m.lesson, lang).text}</span>, {dateAndTime(m.slot.date, m.slot.period, lang)}</p>)}
      {recordings.map(({ lesson }) => {
        const text = t("calendar.recording", { title: lessonTitle(lesson, lang).text });
        return person === "student" ? (
          <Link key={lesson.id} href={`/student/lesson?id=${lesson.id}`} className="mt-2 inline-flex min-h-tap items-center underline decoration-line-strong underline-offset-4">{text}</Link>
        ) : (
          <p key={lesson.id} className="mt-3">{text}</p>
        );
      })}
    </section>
  );
}

/** All tests or all holidays of the month. Each line opens its first day. */
function Found({ filter, days, marks, onOpen }: { filter: Exclude<Filter, "all">; days: RibbonDay[]; marks: RibbonMark[]; onOpen: (date: IsoDate) => void }) {
  const { lang, t } = useText();
  const name = (day: RibbonDay) => dayLabel(day, lang);
  const groups =
    filter === "holidays"
      ? groupDays(days.filter(isHoliday), name)
      : [
          ...groupDays(days.filter((d) => d.type === "exam"), name),
          ...marks
            .filter((m) => days.some((d) => d.date === m.date))
            .map((m) => ({ from: m.date, to: m.date, label: m.label, mayChange: false })),
        ].sort((a, b) => a.from.localeCompare(b.from));
  const month = formatMonth(days[0]?.date ?? "", lang);
  return (
    <section aria-labelledby="found">
      <h2 id="found" className="mb-2 text-lg">{t(filter === "tests" ? "calendar.testsIn" : "calendar.holidaysIn", { month })}</h2>
      {groups.length === 0 && <p>{t(filter === "tests" ? "calendar.noTests" : "calendar.noHolidays")}</p>}
      <ul className={groups.length > 0 ? "divide-y border-y" : ""}>
        {groups.map((group) => (
          <li key={`${group.from}-${group.label}`}>
            <button type="button" onClick={() => onOpen(group.from)} className="flex min-h-tap w-full flex-wrap items-center gap-x-3 py-2 text-left hover:bg-board-tint">
              <span className="w-full font-medium">{group.label}</span>
              <span className="text-ink-2">
                {group.from === group.to ? formatDate(group.from, lang) : t("day.range", { from: formatDay(group.from, lang), to: formatDay(group.to, lang) })}
              </span>
              {group.mayChange && <StatusLabel status="mayChange" lang={lang} />}
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
