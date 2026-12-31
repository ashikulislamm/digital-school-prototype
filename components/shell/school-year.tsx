"use client";

import { YearRibbon } from "@/components/school/year-ribbon";
import { dateOf } from "@/lib/story/clock";
import { yearDays } from "@/lib/story/selectors";
import { useStory } from "@/lib/story/store";
import type { Language } from "@/lib/types";

/** The ribbon as everyone sees it now in the story. */
export function SchoolYear({ lang = "en" }: { lang?: Language }) {
  const story = useStory();
  return <YearRibbon legend lang={lang} days={yearDays(story, "student")} today={dateOf(story.now)} />;
}
