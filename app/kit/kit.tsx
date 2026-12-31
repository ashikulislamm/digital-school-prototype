"use client";

import { useState, type ReactNode } from "react";
import { AiNote } from "@/components/school/ai-note";
import { ChangeList } from "@/components/school/change-list";
import { DayList, type DayListRow } from "@/components/school/day-list";
import { PlanOption, PlanOptions } from "@/components/school/plan-option";
import { RoutineGrid } from "@/components/school/routine-grid";
import { StatusLabel, statuses } from "@/components/school/status-label";
import { SubjectMark } from "@/components/school/subject-mark";
import { YearRibbon } from "@/components/school/year-ribbon";
import { Button } from "@/components/ui/button";
import { catchup, closure, questionDrafts, subjects, timetable } from "@/lib/data";
import { dateOf } from "@/lib/story/clock";
import {
  changeRows, classRoutineCells, dayListRows, planMoves, planOption, testMarks,
} from "@/lib/story/rows";
import { routineForClass, yearDays } from "@/lib/story/selectors";
import { stateForScene } from "@/lib/story/store";
import { teacherWeekCells } from "@/lib/story/teacher";
import { formatDate } from "@/lib/text/dates";
import { translate } from "@/lib/text/translate";
import type { CatchupChoice, Language } from "@/lib/types";

const languages: Language[] = ["en", "bn"];
/* Fixed moments of the story, so this page never depends on the live demo. */
const planned = { ...stateForScene("catchup"), planVersion: "v1" as const };
const approved = stateForScene("paper");
const closed = { ...stateForScene("closure"), closureStatus: "published" as const, planVersion: "v3" as const };
const live = { ...stateForScene("day"), mathsClass: "live" as const, now: "2027-04-12T09:45" };
const missed = { ...stateForScene("absent"), absenceReported: true };
const moved = { ...approved, now: "2027-04-19T08:15" };
const week = ["2027-04-18", "2027-04-19", "2027-04-20", "2027-04-21", "2027-04-22"];

function Part({ title, about, children }: { title: string; about: string; children: ReactNode }) {
  return (
    <section className="border-t py-10">
      <h2 className="text-lg">{title}</h2>
      <p className="mb-6 max-w-160 text-ink-2">{about}</p>
      {children}
    </section>
  );
}
const Name = ({ children }: { children: ReactNode }) => <h3 className="mb-2 text-base">{children}</h3>;

export function Kit() {
  return (
    <main>
      <RibbonPart />
      <Part title="Day list" about="One row for each period, with the times in the margin. The yellow band is the class that is on now.">
        <div className="flex flex-col gap-8">
          <DayPair name="A class is on now" rows={(lang) => withJoin(dayListRows(live, lang), lang)} date={live.now} />
          <DayPair name="A class is not held" rows={(lang) => dayListRows(missed, lang)} date={missed.now} />
          <DayPair name="A lesson has moved here" rows={(lang) => dayListRows(moved, lang)} date={moved.now} />
          <DayPair name="A reserve period" rows={(lang) => dayListRows(live, lang, "2027-05-05")} date="2027-05-05T00:00" />
        </div>
      </Part>
      <Part title="Subject mark" about="The first Bangla letter of the subject. The name is always beside it.">
        <ul className="grid gap-3 sm:grid-cols-2 desk:grid-cols-3">
          {subjects.map((s) => (
            <li key={s.id} className="flex items-center gap-3">
              <SubjectMark mark={s.mark} />
              <span>{s.en}, <span lang="bn">{s.bn}</span></span>
            </li>
          ))}
        </ul>
      </Part>
      <Part title="Status label" about="Always an icon and a word, never a colour alone.">
        {languages.map((lang) => (
          <ul key={lang} lang={lang} className="mb-3 flex flex-wrap gap-2">
            {statuses.map((status) => <li key={status}><StatusLabel status={status} lang={lang} /></li>)}
          </ul>
        ))}
      </Part>
      <RoutinePart />
      <PlanPart />
      <Part title="Change list" about="It starts with the total in one sentence. Then what moves, from where to where.">
        <Name>After the two-day closure</Name>
        <ChangeList summary={`${closure.class5.moved.length} Class 5 lessons get new dates.`} rows={changeRows(closure.class5.moved)} />
        <div className="mt-8">
          <Name>After catch-up plan A</Name>
          <ChangeList summary="The Fractions test and the three lessons before it get new dates." rows={changeRows(planMoves("v2").slice(0, 4))} />
        </div>
      </Part>
      <NotePart />
    </main>
  );
}

function RibbonPart() {
  const [after, setAfter] = useState<"planned" | "approved" | "closed">("planned");
  const s = { planned, approved, closed }[after];
  const steps = [["planned", "First plan"], ["approved", "After catch-up plan A"], ["closed", "After the closure"]] as const;
  return (
    <Part title="Year ribbon" about="All 365 days. Change the plan and watch the ticks in April and May. Use the arrow keys to walk through the days.">
      <div role="group" aria-label="Plan on the ribbon" className="mb-6 flex flex-wrap gap-2">
        {steps.map(([id, name]) => (
          <Button key={id} aria-pressed={after === id} onClick={() => setAfter(id)} className="aria-pressed:border-2 aria-pressed:border-board aria-pressed:bg-board-tint">
            {name}
          </Button>
        ))}
      </div>
      {languages.map((lang) => (
        <div key={lang} lang={lang} className="mb-10">
          <YearRibbon legend lang={lang} days={yearDays(s, "student")} marks={testMarks(s, lang)} today={dateOf(s.now)} />
        </div>
      ))}
      <Name>Phone form</Name>
      <div className="grid gap-8 desk:grid-cols-2">
        {languages.map((lang) => (
          <div key={lang} lang={lang} className="max-w-120 bg-paper p-4">
            <YearRibbon legend layout="phone" lang={lang} days={yearDays(s, "student")} marks={testMarks(s, lang)} today={dateOf(s.now)} />
          </div>
        ))}
      </div>
    </Part>
  );
}

function DayPair({ name, rows, date }: { name: string; rows: (lang: Language) => DayListRow[]; date: string }) {
  return (
    <div>
      <Name>{name}</Name>
      <div className="grid items-start gap-6 desk:grid-cols-2">
        {languages.map((lang) => (
          <div key={lang} lang={lang} className="max-w-120">
            <DayList lang={lang} label={`${name}, ${formatDate(dateOf(date), lang)}`} rows={rows(lang)} breakAfter={timetable.breakAfterPeriod} />
          </div>
        ))}
      </div>
    </div>
  );
}
/** Shows where the action button goes. */
function withJoin(rows: DayListRow[], lang: Language): DayListRow[] {
  return rows.map((row) => (row.state === "now" ? { ...row, action: <JoinExample lang={lang} /> } : row));
}
function JoinExample({ lang }: { lang: Language }) {
  const [joined, setJoined] = useState(false);
  return (
    <Button look="solid" className="w-full" onClick={() => setJoined(!joined)}>
      {translate(lang, joined ? "student.leave" : "student.join")}
    </Button>
  );
}

function RoutinePart() {
  const days = [["Sun", "Sunday"], ["Mon", "Monday"], ["Tue", "Tuesday"], ["Wed", "Wednesday"], ["Thu", "Thursday"]] as const;
  const plain = days.map(([id, label]) => ({ id, label }));
  const upTo = (count: number) => timetable.periodTimes.slice(0, count);
  return (
    <Part title="Routine grid" about="Days across the top and periods down the side. On a narrow screen, only the grid scrolls sideways.">
      <Name>Class 5, with religion groups at the same time</Name>
      <RoutineGrid caption="Class 5 routine" days={plain} periods={upTo(6)} breakAfter={timetable.breakAfterPeriod} cells={classRoutineCells(routineForClass("c5"))} />
      <div className="mt-8">
        <Name>Class 9, with seven periods and three groups</Name>
        <RoutineGrid caption="Class 9 routine" days={plain} periods={upTo(7)} breakAfter={timetable.breakAfterPeriod} cells={classRoutineCells(routineForClass("c9"))} />
      </div>
      <div className="mt-8">
        <Name>A teacher&apos;s week, with changed cells</Name>
        <RoutineGrid
          caption="Farhana Kabir, 18 to 22 April"
          days={week.map((date) => ({ id: date, label: formatDate(date) }))}
          periods={upTo(6)}
          breakAfter={timetable.breakAfterPeriod}
          cells={teacherWeekCells(approved, week)}
        />
      </div>
    </Part>
  );
}

function PlanPart() {
  const [chosen, setChosen] = useState<CatchupChoice | null>(null);
  return (
    <Part title="Plan option" about="Three catch-up plans of the same size and weight, so the teacher makes a real choice.">
      <PlanOptions>
        {catchup.options.map((option) => (
          <PlanOption key={option.id} {...planOption(option)} chosen={chosen === option.id} onChoose={() => setChosen(option.id)} />
        ))}
      </PlanOptions>
    </Part>
  );
}

function NotePart() {
  const [checked, setChecked] = useState(false);
  const draft = questionDrafts[0];
  if (!draft) return null;
  return (
    <Part title="AI note" about="Dotted and purple until a person has checked it. Then the border is solid.">
      <div className="max-w-120">
        <AiNote source={draft.source} checker="Farhana Kabir" checkedBy={checked ? "Farhana Kabir" : undefined}>
          <p className="font-medium">{draft.text}</p>
          <p>Answer: {draft.answer}</p>
        </AiNote>
        <Button className="mt-3" onClick={() => setChecked(!checked)}>{checked ? "Show it unchecked" : "Approve"}</Button>
      </div>
    </Part>
  );
}
