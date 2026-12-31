"use client";

import { Pause, Play } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { digits } from "@/lib/text/dates";
import { translate } from "@/lib/text/translate";
import type { Language } from "@/lib/types";

const TICK = 200;
/** One real second plays one minute, so a whole lesson takes about 40 seconds. */
const SECONDS_PER_TICK = 12;
const two = (value: number) => String(value).padStart(2, "0");
const clock = (seconds: number) => `${two(Math.floor(seconds / 60))}:${two(seconds % 60)}`;

/** A pretend recording: the slides change while the bar moves. There is no sound. */
export function Recording({ slides, minutes, tile, lang }: { slides: ReactNode[]; minutes: number; tile: ReactNode; lang: Language }) {
  const total = minutes * 60;
  const [place, setPlace] = useState(0);
  const [playing, setPlaying] = useState(false);
  const running = playing && place < total;

  useEffect(() => {
    if (!running) return;
    const timer = setInterval(() => setPlace((was) => Math.min(total, was + SECONDS_PER_TICK)), TICK);
    return () => clearInterval(timer);
  }, [running, total]);

  const toggle = () => {
    if (place >= total) setPlace(0);
    setPlaying(!running);
  };
  const time = translate(lang, "player.time", { now: digits(clock(place), lang), total: digits(clock(total), lang) });
  const Icon = running ? Pause : Play;
  return (
    <div className="on-dark -mx-4 bg-board-deep p-4 text-on-dark tablet:mx-0 tablet:rounded-control laptop:p-6">
      <div className="relative">
        {slides[Math.min(slides.length - 1, Math.floor((place / total) * slides.length))]}
        {tile}
      </div>
      <input
        type="range"
        min={0}
        max={total}
        step={60}
        value={place}
        aria-label={translate(lang, "player.place")}
        aria-valuetext={time}
        onChange={(event) => setPlace(Number(event.target.value))}
        className="mt-2 h-tap w-full accent-paper"
      />
      <div className="flex items-center justify-between gap-3">
        <Button look="light" onClick={toggle}>
          <Icon aria-hidden size={20} />
          {translate(lang, running ? "player.pause" : "player.play")}
        </Button>
        <span aria-hidden className="tabular-nums">{digits(`${clock(place)} / ${clock(total)}`, lang)}</span>
      </div>
      <p className="mt-3">{translate(lang, "player.note")}</p>
    </div>
  );
}
