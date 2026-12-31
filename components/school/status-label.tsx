import { ArrowRight, Bell, CalendarClock, Check, CheckCheck, CircleCheck, Hourglass, TriangleAlert, TrendingDown, X, type LucideIcon } from "lucide-react";
import { translate } from "@/lib/text/translate";
import type { Language } from "@/lib/types";

const good = "bg-board-tint text-ink";
const bad = "bg-red-tint text-red";
const looks = {
  onTime: { icon: CircleCheck, tint: good, text: "status.onTime" },
  atRisk: { icon: TriangleAlert, tint: "bg-marigold-tint text-marigold-ink", text: "status.atRisk" },
  behind: { icon: TrendingDown, tint: bad, text: "status.behind" },
  done: { icon: Check, tint: good, text: "status.done" },
  notHeld: { icon: X, tint: bad, text: "status.notHeld" },
  moved: { icon: ArrowRight, tint: good, text: "status.moved" },
  waiting: { icon: Hourglass, tint: "bg-plum-tint text-plum", text: "status.waiting" },
  approved: { icon: CheckCheck, tint: good, text: "status.approved" },
  updated: { icon: Bell, tint: "bg-board text-on-dark", text: "status.updated" },
  mayChange: { icon: CalendarClock, tint: "border-line-strong bg-paper text-ink-2", text: "day.provisional" },
} satisfies Record<string, { icon: LucideIcon; tint: string; text: string }>;

export type Status = keyof typeof looks;
export const statuses = Object.keys(looks) as Status[];

export function StatusLabel({ status, lang = "en" }: { status: Status; lang?: Language }) {
  const { icon: Icon, tint, text } = looks[status];
  return (
    <span className={`inline-flex items-center gap-1 rounded-cell border border-transparent px-1.5 text-sm font-medium whitespace-nowrap ${tint}`}>
      <Icon aria-hidden size={15} />
      {translate(lang, text)}
    </span>
  );
}
