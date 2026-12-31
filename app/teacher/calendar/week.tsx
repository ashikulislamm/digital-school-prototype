"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { ChangeList } from "@/components/school/change-list";
import { DayList } from "@/components/school/day-list";
import { dayLabel } from "@/components/school/month-grid";
import { RoutineGrid } from "@/components/school/routine-grid";
import { YearRibbon } from "@/components/school/year-ribbon";
import { DeskPlanNotReady } from "@/components/shell/empty-state";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";
import { calendar, timetable } from "@/lib/data";
import { confirmChanges } from "@/lib/story/actions";
import { dateOf } from "@/lib/story/clock";
import { className } from "@/lib/story/rows";
import { yearDays } from "@/lib/story/selectors";
import { useStory } from "@/lib/story/store";
import { schoolWeek, teacherChanges, teacherRows, teacherTests, teacherWeekCells, type TeacherChanges } from "@/lib/story/teacher";
import { addDays, formatDate, formatDay } from "@/lib/text/dates";
import type { IsoDate } from "@/lib/types";

const inYear = (date: string | null): date is string => calendar.days.some((d) => d.date === date);
/** Farhana's longest day has six periods. */
const periods = timetable.periodTimes.slice(0, 6);

export function TeacherCalendar() {
  const story = useStory();
  const asked = useSearchParams().get("date");
  if (story.planStatus !== "published") return <DeskPlanNotReady />;
  const today = dateOf(story.now);
  const selected = inYear(asked) ? asked : inYear(today) ? today : (calendar.days[0]?.date ?? "");
  const goTo = (date: IsoDate) => window.history.replaceState(null, "", `?date=${date}`);
  const days = yearDays(story, "teacher");
  const week = schoolWeek(selected);
  const [first = "", last = ""] = [week[0], week.at(-1)];
  const columns = week.map((date) => {
    const day = days.find((d) => d.date === date);
    return { id: date, label: formatDate(date), closed: day && day.type !== "school" ? dayLabel(day, "en") : undefined };
  });
  const changes = teacherChanges(story);
  const name = `${formatDay(first)} to ${formatDay(last)}`;
  const steps = [[addDays(first, -7), "Previous week", ChevronLeft], [addDays(first, 7), "Next week", ChevronRight]] as const;
  const [back, forward] = steps.map(([to, label, Icon]) => (
    <Button key={label} aria-label={label} disabled={!inYear(to)} className="w-tap px-0 disabled:opacity-40" onClick={() => goTo(to)}><Icon aria-hidden /></Button>
  ));
  return (
    <div className="flex flex-col gap-8">
      {changes.length > 0 && <Changes changes={changes} onShow={goTo} />}
      <YearRibbon legend days={days} marks={teacherTests(story)} today={today} selected={selected} onSelect={goTo} />
      <section aria-labelledby="week">
        <div className="mb-3 flex items-center justify-between gap-2 desk:justify-start desk:gap-4">
          {back}
          <h2 id="week" aria-live="polite" className="text-center text-lg">{name}</h2>
          {forward}
          {!week.includes(today) && inYear(today) && <Button className="hidden desk:inline-flex" onClick={() => goTo(today)}>This week</Button>}
        </div>
        <div className="hidden desk:block">
          <RoutineGrid caption={`My week, ${name}`} days={columns} periods={periods} breakAfter={timetable.breakAfterPeriod} cells={teacherWeekCells(story, week)} />
        </div>
        <div className="flex flex-col gap-6 tablet:grid tablet:grid-cols-2 desk:hidden">
          {columns.map((day) => (
            <section key={day.id} aria-label={day.label}>
              <h3 className="mb-2">{day.label}</h3>
              {day.closed ? <p className="border-y py-3 text-red">{day.closed}</p> : <DayList rows={teacherRows(story, day.id)} label={day.label} breakAfter={timetable.breakAfterPeriod} />}
            </section>
          ))}
        </div>
      </section>
    </div>
  );
}

function Changes({ changes, onShow }: { changes: TeacherChanges[]; onShow: (date: IsoDate) => void }) {
  const confirmed = useStory((s) => s.changesConfirmed);
  const first = changes.map((c) => c.date).sort()[0] ?? "";
  return (
    <section aria-labelledby="changes">
      <h2 id="changes" className="mb-2 text-lg">{confirmed ? "Changes confirmed" : "Changes to confirm"}</h2>
      <div className="flex flex-col gap-6">
        {changes.map(({ classId, why, rows, first: shown }) => (
          <ChangeList key={classId} first={shown} rows={rows} summary={`${rows.length} ${className(classId)} Mathematics ${rows.length === 1 ? "lesson gets a new date" : "lessons get new dates"} ${why}.`} />
        ))}
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        {!confirmed && <Button look="solid" onClick={() => { confirmChanges(); toast("Changes confirmed"); }}>Confirm changes</Button>}
        <Button onClick={() => onShow(first)}>Show that week</Button>
      </div>
    </section>
  );
}
