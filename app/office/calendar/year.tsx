"use client";

import { useState } from "react";
import { StatusLabel } from "@/components/school/status-label";
import { YearRibbon } from "@/components/school/year-ribbon";
import { PrintYear } from "@/components/shell/print-year";
import { Updated } from "@/components/shell/updated";
import { Button, ButtonLink } from "@/components/ui/button";
import { SelectField } from "@/components/ui/select-field";
import { toast } from "@/components/ui/toast";
import { calendar } from "@/lib/data";
import { approveCalendar } from "@/lib/story/actions";
import { dateOf } from "@/lib/story/clock";
import { class5View, classViews } from "@/lib/story/lessons";
import { dayCounts, holidays } from "@/lib/story/plan";
import { testMarks } from "@/lib/story/rows";
import { yearDays, type DayGroup } from "@/lib/story/selectors";
import { useStory } from "@/lib/story/store";
import { formatDate, formatDay } from "@/lib/text/dates";
import { count } from "@/lib/text/numbers";

export function SchoolCalendar() {
  const story = useStory();
  const [viewId, setViewId] = useState(class5View.id);
  const view = classViews.find((v) => v.id === viewId) ?? class5View;
  const days = dayCounts(story);
  const { plannedDays, reserveDays } = calendar.summary;
  const rows = [
    ["Weekly holidays", days.weekend], ["Other holidays", days.holiday], ["Exam days", days.exam], ["Results and closing days", days.closing],
    ...(days.closed > 0 ? [["School closed", days.closed] as const] : []),
  ] as const;
  return (
    <div className="flex flex-col gap-8">
      <Updated place="coordinator-calendar" texts={{ closure: "28 and 29 April are closed now." }} />
      <section aria-labelledby="count" className="flex flex-col items-start gap-3">
        <div>
          <h2 id="count" className="flex flex-wrap items-center gap-x-3 gap-y-1 text-lg">
            2027 has {days.school} teaching days
            {story.calendarApproved && <StatusLabel status="approved" />}
          </h2>
          <p>
            {story.calendarApproved && days.closed > 0
              ? "The closure is counted in the numbers below."
              : `Lessons are planned on ${plannedDays} of them. ${reserveDays} are kept in reserve for closures and absences.`}
          </p>
          <p className="text-ink-2">Dates that follow the moon can change by a day. This is not the official calendar for 2027.</p>
        </div>
        {story.calendarApproved ? (
          <div className="flex flex-wrap gap-2">
            <ButtonLink look={story.planStatus === "none" ? "solid" : "outline"} href="/office/plan">Open the year plan</ButtonLink>
          </div>
        ) : (
          <Button look="solid" onClick={() => { approveCalendar(); toast("Calendar approved"); }}>Approve calendar</Button>
        )}
      </section>
      <section aria-labelledby="class-year" className="flex flex-col gap-4">
        <div>
          <h2 id="class-year" className="text-lg">The year of one class</h2>
          <p>{story.planStatus === "published" ? "Choose a class to see its topic tests in the year, or to save its calendar." : "The topic tests show here when the year plan is published."}</p>
        </div>
        <div className="flex flex-wrap items-end gap-3">
          <div className="w-full tablet:w-60">
            <SelectField label="Class" value={view.id} onChange={setViewId}>
              {classViews.map((v) => <option key={v.id} value={v.id}>{v.name}</option>)}
            </SelectField>
          </div>
          {story.calendarApproved && <PrintYear person="coordinator" view={view} />}
        </div>
        <YearRibbon legend days={yearDays(story, "coordinator", view.classId)} marks={testMarks(story, "en", view)} today={dateOf(story.now)} />
      </section>
      <div className="grid items-start gap-8 desk:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] laptop:gap-12">
        <div className="flex flex-col gap-8">
          <section aria-labelledby="days">
            <h2 id="days" className="mb-2 text-lg">How the days are counted</h2>
            <table className="w-full border-y bg-paper">
              <tbody className="divide-y">
                <Row name="Days in the year" value={days.all} />
                {rows.map(([name, value]) => <Row key={name} name={name} value={value} less />)}
                <Row name="Teaching days" value={days.school} strong />
              </tbody>
            </table>
          </section>
          <section aria-labelledby="exams">
            <h2 id="exams" className="mb-2 text-lg">Exams</h2>
            <ul className="border-t bg-paper">
              {calendar.examWindows.map((w) => <Line key={w.name} name={w.name} from={w.start} to={w.end} />)}
            </ul>
          </section>
        </div>
        <section aria-labelledby="holidays">
          <h2 id="holidays" className="mb-2 text-lg">Holidays on school days</h2>
          <ul className="gap-x-6 border-t bg-paper tablet:columns-2">
            {holidays.map((group: DayGroup) => (
              <Line key={`${group.from}-${group.label}`} name={group.label} from={group.from} to={group.to} days={group.count} mayChange={group.mayChange} />
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}

function Row({ name, value, less = false, strong = false }: { name: string; value: number; less?: boolean; strong?: boolean }) {
  return (
    <tr className={strong ? "font-medium" : ""}>
      <th scope="row" className={`px-3 py-2 text-left ${strong ? "font-medium" : "font-normal"}`}>{name}</th>
      <td className="px-3 py-2 text-right">{less && <><span className="sr-only">minus </span><span aria-hidden>− </span></>}{value}</td>
    </tr>
  );
}

function Line({ name, from, to, days, mayChange = false }: { name: string; from: string; to: string; days?: number; mayChange?: boolean }) {
  return (
    <li className="flex min-h-tap break-inside-avoid flex-wrap items-center gap-x-4 gap-y-1 border-b px-3 py-2">
      <span className="min-w-0 flex-1 basis-56 leading-snug">
        <span className="block font-medium">{name}</span>
        <span className="text-ink-2">
          {from === to ? formatDate(from) : `${formatDay(from)} to ${formatDay(to)}`}
          {days !== undefined && days > 1 && `, ${count(days, "school day")}`}
        </span>
      </span>
      {mayChange && <StatusLabel status="mayChange" />}
    </li>
  );
}
