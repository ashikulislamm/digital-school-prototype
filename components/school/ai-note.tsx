import { CircleCheck, CircleDashed } from "lucide-react";
import type { ReactNode } from "react";

/** Marks anything drafted by AI. The border turns solid when a person has checked it. */
export function AiNote({ source, checker, checkedBy, children }: { source: string; checker: string; checkedBy?: string; children: ReactNode }) {
  return (
    <section
      aria-label={checkedBy ? `Checked by ${checkedBy}` : "Suggested by AI"}
      className={`rounded-control border-2 bg-paper p-4 ${checkedBy ? "border-solid border-board" : "border-dotted border-plum"}`}
    >
      <p aria-live="polite" className={`mb-2 flex items-center gap-2 text-sm font-medium ${checkedBy ? "text-ink" : "text-plum"}`}>
        {checkedBy ? <CircleCheck aria-hidden size={18} /> : <CircleDashed aria-hidden size={18} />}
        {checkedBy ? `Checked by ${checkedBy}` : "Suggested by AI"}
      </p>
      {children}
      <p className="mt-3 text-sm text-ink-2">
        {source}
        {!checkedBy && `. ${checker} must check it.`}
      </p>
    </section>
  );
}
