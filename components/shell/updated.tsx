"use client";

import { useEffect, useState } from "react";
import { StatusLabel } from "@/components/school/status-label";
import { markChangeSeen } from "@/lib/story/actions";
import { latestChange, type StoryChange } from "@/lib/story/selectors";
import { useStory } from "@/lib/story/store";
import { translate } from "@/lib/text/translate";
import type { Language } from "@/lib/types";

/** The latest change in the story, until this place has shown it once. It stays for the whole visit. */
export function useUnseenChange(place: string): StoryChange | null {
  const change = useStory(latestChange);
  const seen = useStory((s) => s.seenChanges);
  const [seenBefore] = useState(seen);
  const key = change && `${place}:${change}`;
  useEffect(() => {
    if (key) markChangeSeen(key);
  }, [key]);
  return key && !seenBefore.includes(key) ? change : null;
}

interface UpdatedProps {
  /** Person and screen, for example "student-calendar". */
  place: string;
  lang?: Language;
  /** The changes that matter here, with their own words where the usual ones do not fit. */
  texts?: Partial<Record<StoryChange, string>>;
}
/** "Updated", with one sentence on what changed. Shows nothing when there is no news. */
export function Updated({ place, lang = "en", texts }: UpdatedProps) {
  const change = useUnseenChange(place);
  if (!change || change === "results") return null;
  const text = texts ? texts[change] : translate(lang, `updated.${change}`);
  if (!text) return null;
  return (
    <p className="flex flex-wrap items-center gap-x-3 gap-y-1">
      <StatusLabel status="updated" lang={lang} />
      {text}
    </p>
  );
}
