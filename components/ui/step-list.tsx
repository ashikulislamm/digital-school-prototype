"use client";

import { Check } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Button } from "./button";

/** Work that takes a moment: the steps appear one after another. "Skip" goes to the end. */
export function StepList({ title, steps, onDone, every = 800 }: { title: string; steps: string[]; onDone: () => void; every?: number }) {
  const [at, setAt] = useState(0);
  const done = useRef(onDone);
  useEffect(() => {
    done.current = onDone;
  });
  useEffect(() => {
    const timer = setTimeout(() => (at + 1 < steps.length ? setAt(at + 1) : done.current()), every);
    return () => clearTimeout(timer);
  }, [at, every, steps.length]);
  return (
    <section aria-label={title} className="flex flex-col items-start gap-4">
      <div className="flex w-full flex-wrap items-center justify-between gap-3 tablet:max-w-160">
        <h2 className="text-lg">{title}</h2>
        <Button onClick={onDone}>Skip</Button>
      </div>
      <p role="status" className="sr-only">{steps[at]}</p>
      <ol className="w-full divide-y border-y bg-paper tablet:max-w-160">
        {steps.map((step, i) => (
          <li key={step} aria-current={i === at ? "step" : undefined} className={`flex min-h-tap items-center gap-3 px-3 ${i === at ? "bg-marigold font-medium" : i > at ? "text-ink-2" : ""}`}>
            <span className="grid size-5 shrink-0 place-items-center">{i < at && <Check aria-hidden size={20} />}</span>
            {step}
            {i < at && <span className="sr-only">, done</span>}
          </li>
        ))}
      </ol>
    </section>
  );
}
