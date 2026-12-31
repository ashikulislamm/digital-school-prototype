import { Check } from "lucide-react";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { formatDay, weekdayName } from "@/lib/text/dates";
import type { IsoDate } from "@/lib/types";

export interface PlanDay {
  date: IsoDate;
  items: { title: string; detail?: string; kind: "live" | "test" | "notHeld" | "free" }[];
}
export interface PlanOptionProps {
  id: string;
  title: string;
  summary: string;
  reason: string;
  suggested: boolean;
  days: PlanDay[];
  facts: { label: string; value: string }[];
  approval: string;
  note?: string;
  chosen?: boolean;
  /** Without it, the plan is only shown. */
  onChoose?: () => void;
}

const bars = { live: "bg-board", test: "bg-blue", notHeld: "bg-red", free: "bg-line" };

/** One catch-up plan. Place the options in a PlanOptions group, so all of them look equal. */
export function PlanOption({ id, title, summary, reason, suggested, days, facts, approval, note, chosen = false, onChoose }: PlanOptionProps) {
  return (
    <article aria-labelledby={`plan-${id}`} className="flex flex-col gap-4 bg-paper p-5">
      <header>
        <p className="min-h-6 text-sm font-medium text-ink-2">{suggested ? "Suggested" : "Another choice"}</p>
        <h3 id={`plan-${id}`} className="text-lg">{id}. {title}</h3>
      </header>
      <p>{summary}</p>
      <ol aria-label="15 to 22 April" className="border-y text-sm">
        {days.map((day) => (
          <li key={day.date} className="flex gap-3 border-t py-1.5 first:border-t-0">
            <span className="w-14 shrink-0 text-ink-2">
              {weekdayName(day.date).slice(0, 3)} {formatDay(day.date).split(" ")[0]}
            </span>
            <span className="flex min-w-0 flex-1 flex-col gap-1">
              {day.items.map((item) => (
                <span key={item.title} className="flex gap-2">
                  <span aria-hidden className={`mt-0.5 w-1 shrink-0 self-stretch ${bars[item.kind]}`} />
                  <span className={item.kind === "free" ? "text-ink-2" : ""}>
                    <span className={item.kind === "live" || item.kind === "test" ? "font-medium" : ""}>{item.title}</span>
                    {item.detail && <span className="block text-ink-2">{item.detail}</span>}
                  </span>
                </span>
              ))}
            </span>
          </li>
        ))}
      </ol>
      <dl className="text-sm">
        {facts.map((fact) => (
          <div key={fact.label} className="flex justify-between gap-3 py-0.5">
            <dt>{fact.label}</dt>
            <dd className="text-right font-medium">{fact.value}</dd>
          </div>
        ))}
      </dl>
      <div className="text-sm">
        <p>{reason}</p>
        {note && <p className="mt-2">{note}</p>}
        <p className="mt-2 text-ink-2">Approval: {approval}</p>
      </div>
      <div className="mt-auto">
        {chosen ? (
          <p role="status" className="flex min-h-tap items-center justify-center gap-2 rounded-control border-2 border-board bg-board-tint font-medium">
            <Check aria-hidden size={20} /> You chose this plan
          </p>
        ) : onChoose && (
          <Button className="w-full" aria-describedby={`plan-${id}`} onClick={onChoose}>Choose this plan</Button>
        )}
      </div>
    </article>
  );
}

/** Three equal columns on a wide screen, one below the other on a narrow one. */
export function PlanOptions({ children }: { children: ReactNode }) {
  return <div className="grid divide-y border desk:grid-cols-3 desk:divide-x desk:divide-y-0">{children}</div>;
}
