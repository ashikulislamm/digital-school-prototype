"use client";

import { ArrowRight } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { formatDate, formatDay } from "@/lib/text/dates";
import type { IsoDate, Slot } from "@/lib/types";
import { SubjectMark } from "./subject-mark";

export interface ChangeRow {
  id: string;
  title: string;
  subject?: string;
  mark?: string;
  from: Slot;
  to: Slot;
  backOnPlanBy?: IsoDate;
}

/** Before and after for every lesson that moves. It starts with the total in one sentence. */
export function ChangeList({ summary, rows, first = rows.length }: { summary: string; rows: ChangeRow[]; /** Show this many, with a button for the rest. */ first?: number }) {
  const [all, setAll] = useState(false);
  // The layout follows the width of the list, not of the screen: it also stands in narrow columns.
  const wide = rows.some((row) => row.backOnPlanBy)
    ? { row: "@2xl:grid-cols-[minmax(0,4fr)_minmax(0,4fr)_auto_minmax(0,4fr)_minmax(0,3fr)]", title: "@2xl:col-span-1", arrow: "@2xl:block" }
    : { row: "@lg:grid-cols-[minmax(0,4fr)_minmax(0,5fr)_auto_minmax(0,5fr)] @2xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto_minmax(0,1fr)]", title: "@lg:col-span-1", arrow: "@lg:block" };
  return (
    <div className="@container">
      <p className="mb-3 font-medium">{summary}</p>
      <ul className="divide-y border-y bg-paper">
        {(all ? rows : rows.slice(0, first)).map((row) => (
          <li key={row.id} className={`grid grid-cols-2 gap-x-4 gap-y-2 p-3 ${wide.row}`}>
            <div className={`col-span-2 flex gap-3 ${wide.title}`}>
              {row.mark && <SubjectMark mark={row.mark} />}
              <p className="leading-snug">
                <span className="block font-medium">{row.title}</span>
                {row.subject && <span className="block text-sm text-ink-2">{row.subject}</span>}
              </p>
            </div>
            <When label="Before" slot={row.from} old />
            <ArrowRight aria-hidden size={18} className={`hidden self-center text-ink-2 ${wide.arrow}`} />
            <When label="After" slot={row.to} />
            {row.backOnPlanBy && (
              <p className="text-sm">
                <span className="block text-ink-2">Back on plan</span>
                {formatDay(row.backOnPlanBy)}
              </p>
            )}
          </li>
        ))}
      </ul>
      {rows.length > first && (
        <Button className="mt-3" aria-expanded={all} onClick={() => setAll(!all)}>{all ? "Show fewer changes" : `Show all ${rows.length} changes`}</Button>
      )}
    </div>
  );
}

function When({ label, slot, old = false }: { label: string; slot: Slot; old?: boolean }) {
  return (
    <p className="text-sm">
      <span className="block text-ink-2">{label}</span>
      <span className={old ? "" : "font-medium"}>
        {formatDate(slot.date)}, <span className="whitespace-nowrap">period {slot.period}</span>
      </span>
    </p>
  );
}
