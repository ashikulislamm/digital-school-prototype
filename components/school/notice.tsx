import { CalendarClock, CircleQuestionMark, X } from "lucide-react";
import type { ReactNode } from "react";

const tones = {
  info: { icon: CalendarClock, look: "bg-board-tint text-ink" },
  question: { icon: CircleQuestionMark, look: "bg-board-tint text-ink" },
  closed: { icon: X, look: "bg-red-tint text-red" },
};

/** One thing that changed, in a band. */
export function Notice({ tone, title, label, children }: { tone: keyof typeof tones; title: string; /** For example "Updated". */ label?: ReactNode; children: ReactNode }) {
  const { icon: Icon, look } = tones[tone];
  return (
    <li className={`-mx-4 flex gap-3 px-4 py-3 tablet:mx-0 tablet:rounded-control ${look}`}>
      <Icon aria-hidden size={22} className="mt-0.5 shrink-0" />
      <div className="min-w-0">
        <p className="flex flex-wrap items-center gap-x-3 gap-y-1 font-medium">{title}{label}</p>
        <div className="text-ink">{children}</div>
      </div>
    </li>
  );
}
