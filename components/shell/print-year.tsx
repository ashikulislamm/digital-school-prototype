"use client";

import { Printer } from "lucide-react";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { dayLabel } from "@/components/school/month-grid";
import { PrototypeBadge } from "@/components/shell/prototype-badge";
import { Button } from "@/components/ui/button";
import { calendar } from "@/lib/data";
import { class5View, type ClassView } from "@/lib/story/lessons";
import { className, testMarks } from "@/lib/story/rows";
import { groupDays, yearDays, type DayInfo } from "@/lib/story/selectors";
import { useStory } from "@/lib/story/store";
import { digits, formatDay, formatMonth, shortWeekday, weekdayOf } from "@/lib/text/dates";
import { translate } from "@/lib/text/translate";
import type { Language, PersonaId } from "@/lib/types";

/** Opens the print window of the browser with the whole year on paper. There, "Save as PDF" makes the file. */
export function PrintYear({ person, view = class5View, lang = "en" }: { person: PersonaId; view?: ClassView; lang?: Language }) {
  const [printing, setPrinting] = useState(false);
  useEffect(() => {
    if (!printing) return;
    const done = () => setPrinting(false);
    window.addEventListener("afterprint", done);
    window.print();
    return () => window.removeEventListener("afterprint", done);
  }, [printing]);
  return (
    <>
      <Button onClick={() => setPrinting(true)}><Printer aria-hidden size={20} />{translate(lang, "calendar.pdf")}</Button>
      {printing && createPortal(<Sheet person={person} view={view} lang={lang} />, document.body)}
    </>
  );
}

const looks: Record<DayInfo["type"], string> = {
  school: "", weekend: "text-ink-2", holiday: "bg-marigold-tint", exam: "bg-blue-tint text-blue", closing: "bg-board-tint", closed: "bg-red-tint text-red line-through",
};
const months = Array.from({ length: 12 }, (_, i) => `${calendar.days[0]?.date.slice(0, 4)}-${String(i + 1).padStart(2, "0")}`);

/** Only on paper. The rules in globals.css hide everything else. */
function Sheet({ person, view, lang }: { person: PersonaId; view: ClassView; lang: Language }) {
  const story = useStory();
  const days = yearDays(story, person, view.classId);
  const tests = testMarks(story, lang, view);
  const testDates = new Set(tests.map((m) => m.date));
  const name = (day: DayInfo) => dayLabel(day, lang);
  const spans = (type: DayInfo["type"]) =>
    groupDays(days.filter((d) => d.type === type), name).map((g) => ({ id: g.from, label: g.label, when: g.from === g.to ? formatDay(g.from, lang) : translate(lang, "day.range", { from: formatDay(g.from, lang), to: formatDay(g.to, lang) }) }));
  return (
    <div className="print-sheet bg-paper text-sm" lang={lang}>
      <div className="mb-3 flex items-start justify-between gap-6">
        <h1 className="text-xl">{translate(lang, "common.school")}, {view.group ? view.name : className(view.classId, lang)}, {digits(Number(months[0]?.slice(0, 4)), lang)}</h1>
        {/* The paper leaves the app, so it says itself what it is. */}
        <PrototypeBadge lang={lang} />
      </div>
      <ul className="mb-3 flex flex-wrap gap-x-5 gap-y-1">
        {(["holiday", "exam", "closing", "closed"] as const).filter((type) => days.some((d) => d.type === type)).map((type) => (
          <li key={type} className={`px-2 ${looks[type]}`}>{translate(lang, `day.${type}`)}</li>
        ))}
        <li className="border-b-2 border-blue font-semibold">{translate(lang, "day.test")}</li>
      </ul>
      <div className="grid grid-cols-3 gap-x-6 gap-y-3">
        {months.map((month) => {
          const own = days.filter((d) => d.date.startsWith(month));
          return (
            <div key={month} className="break-inside-avoid">
              <h2 className="text-base">{formatMonth(`${month}-01`, lang)}</h2>
              <div className="grid grid-cols-7 text-center">
                {Array.from({ length: 7 }, (_, i) => <span key={i} className="text-ink-2">{shortWeekday(i, lang)}</span>)}
                {Array.from({ length: weekdayOf(`${month}-01`) }, (_, i) => <span key={`empty-${i}`} />)}
                {own.map((d) => <span key={d.date} className={`${looks[d.type]} ${testDates.has(d.date) ? "border-b-2 border-blue font-semibold" : ""}`}>{digits(Number(d.date.slice(8)), lang)}</span>)}
              </div>
            </div>
          );
        })}
      </div>
      <div className="mt-4 columns-3 gap-6">
        <List title={translate(lang, "calendar.tests")} rows={[...spans("exam"), ...tests.map((m) => ({ id: m.id, label: m.label, when: formatDay(m.date, lang) }))]} />
        <List title={translate(lang, "calendar.holidays")} rows={[...spans("closed"), ...spans("holiday")]} />
      </div>
    </div>
  );
}

function List({ title, rows }: { title: string; rows: { id: string; label: string; when: string }[] }) {
  return (
    <>
      <h2 className="mt-2 mb-1 text-base">{title}</h2>
      <ul>{rows.map((r) => <li key={r.id} className="flex break-inside-avoid justify-between gap-2 border-b py-0.5 leading-snug"><span>{r.label}</span><span className="max-w-3/5 shrink-0 text-right text-balance">{r.when}</span></li>)}</ul>
    </>
  );
}
