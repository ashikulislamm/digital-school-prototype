import type { ReactNode } from "react";

/** The chosen item on the right of the queue. */
export function QueueFrame({ type, title, children }: { type: string; title: string; children: ReactNode }) {
  return (
    <section aria-labelledby="detail" className="flex flex-col gap-4">
      <div>
        <p className="text-ink-2">{type}</p>
        <h2 id="detail" className="text-xl">{title}</h2>
      </div>
      {children}
    </section>
  );
}
