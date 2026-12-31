"use client";

import { useEffect, useState } from "react";
import { digits } from "@/lib/text/dates";
import { translate } from "@/lib/text/translate";
import type { Language } from "@/lib/types";

/** Counts how long the class screen has been open. The demo clock does not move. */
export function ClassTime({ lang }: { lang: Language }) {
  const t = (key: string) => translate(lang, key);
  const [seconds, setSeconds] = useState(0);
  useEffect(() => {
    const timer = setInterval(() => setSeconds((was) => was + 1), 1000);
    return () => clearInterval(timer);
  }, []);
  const two = (value: number) => String(value).padStart(2, "0");
  return (
    <p className="text-right">
      <span className="block leading-tight">{t("class.time")}</span>
      <span role="timer" className="font-display text-lg font-semibold tabular-nums">{digits(`${two(Math.floor(seconds / 60))}:${two(seconds % 60)}`, lang)}</span>
    </p>
  );
}
