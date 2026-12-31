"use client";

import { screens } from "@/lib/routes";
import { dateOf, formatTime } from "@/lib/story/clock";
import { useStory } from "@/lib/story/store";
import { useText } from "@/lib/text";
import { formatDate } from "@/lib/text/dates";
import { translate } from "@/lib/text/translate";

const all = Object.values(screens).flat();

/** The title of a screen, with the date and time of the demo clock. */
export function ScreenTitle({ path, dark = false, detailKey }: { path: string; dark?: boolean; detailKey?: string }) {
  const now = useStory((s) => s.now);
  const { lang: chosen } = useText();
  const screen = all.find((s) => s.path === path);
  if (!screen) throw new Error(`No screen "${path}" in lib/routes.ts`);
  // Teachers and the office work in English.
  const lang = screen.titleKey ? chosen : "en";
  return (
    <div>
      <p className={dark ? "" : "text-ink-2"}>
        <time dateTime={now}>
          {formatDate(dateOf(now), lang)}, {formatTime(now, lang)}
        </time>
      </p>
      <h1 className={screen.titleKey ? "text-xl laptop:text-2xl" : "text-xl desk:text-2xl"}>
        {screen.titleKey ? translate(lang, screen.titleKey) : screen.title}
      </h1>
      {detailKey && <p>{translate(lang, detailKey)}</p>}
    </div>
  );
}
