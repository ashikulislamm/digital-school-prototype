"use client";

import { useRouter } from "next/navigation";
import { YearRibbon } from "@/components/school/year-ribbon";
import { dateOf } from "@/lib/story/clock";
import { testMarks } from "@/lib/story/rows";
import { yearDays } from "@/lib/story/selectors";
import { useStory } from "@/lib/story/store";
import { useText } from "@/lib/text";

/** The year on the Today screens, from tablet width. Selecting a day opens it in the calendar. */
export function YearAtAGlance({ person }: { person: "student" | "guardian" }) {
  const router = useRouter();
  const story = useStory();
  const { lang, t } = useText();
  return (
    <section aria-labelledby="year">
      <h2 id="year" className="mb-2 text-lg">{t("ribbon.name")}</h2>
      <YearRibbon
        legend
        layout="phone"
        lang={lang}
        days={yearDays(story, person)}
        marks={testMarks(story, lang)}
        today={dateOf(story.now)}
        onSelect={(date) => router.push(`/${person}/calendar?date=${date}`)}
      />
    </section>
  );
}
