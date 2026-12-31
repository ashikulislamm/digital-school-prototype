"use client";

import { useEffect, useRef, useState } from "react";
import { keepExamTime } from "@/lib/story/actions";
import { useStory } from "@/lib/story/store";
import { digits } from "@/lib/text/dates";
import { translate } from "@/lib/text/translate";
import type { Language } from "@/lib/types";

/** Counts down while the test is on screen, and waits while it is not. The demo clock does not move. */
export function TimeLeft({ minutes, lang }: { minutes: number; lang: Language }) {
  const [used, setUsed] = useState(() => useStory.getState().examSecondsUsed);
  const latest = useRef(used);
  useEffect(() => {
    latest.current = used;
  });
  useEffect(() => {
    const timer = setInterval(() => setUsed((was) => was + 1), 1000);
    return () => {
      clearInterval(timer);
      keepExamTime(latest.current);
    };
  }, []);
  const left = Math.max(0, minutes * 60 - used);
  const two = (value: number) => String(value).padStart(2, "0");
  return (
    <p className="text-right">
      <span className="block leading-tight text-ink-2">{translate(lang, "exam.timeLeft")}</span>
      <span role="timer" className="font-display text-lg font-semibold tabular-nums">{digits(`${two(Math.floor(left / 60))}:${two(left % 60)}`, lang)}</span>
    </p>
  );
}
