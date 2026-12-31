"use client";

import Link from "next/link";
import { StatusLabel } from "@/components/school/status-label";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";
import { lessonContent } from "@/lib/data";
import { finishHomework } from "@/lib/story/actions";
import { subjectName } from "@/lib/story/rows";
import { tuliDay } from "@/lib/story/selectors";
import { useStory, type StoryState } from "@/lib/story/store";
import { useText } from "@/lib/text";
import type { Language, Lesson } from "@/lib/types";

/** The homework of a lesson: its own sums, or the usual task of the subject. Tests and club lessons have none. */
export function homeworkFor(lesson: Lesson, lang: Language): { title: string; sums: string[] } | undefined {
  const own = lessonContent.homework.find((h) => h.lessonId === lesson.id);
  if (own) return { title: own.title[lang], sums: own.sums };
  const usual = lesson.kind === "test" ? undefined : lessonContent.homeworkBySubject[lesson.subjectId];
  return usual && { title: usual[lang], sums: [] };
}
const isDone = (s: StoryState, lessonId: string) =>
  lessonId === lessonContent.homework[0]?.lessonId ? s.homeworkDone : s.homeworkIds.includes(lessonId);

/** "Mark as done", or the Done label afterwards. */
export function HomeworkState({ lesson }: { lesson: Lesson }) {
  const done = useStory((s) => isDone(s, lesson.id));
  const { lang, t } = useText();
  if (done) return <StatusLabel status="done" lang={lang} />;
  return (
    <Button aria-label={`${t("student.homeworkDone")}, ${subjectName(lesson.subjectId, lang)}`} onClick={() => { finishHomework(lesson.id); toast(t("student.homeworkSaved")); }}>
      {t("student.homeworkDone")}
    </Button>
  );
}

/** The homework of today's classes that are over, on both Today screens. */
export function HomeworkToday({ person }: { person: "student" | "guardian" }) {
  const story = useStory();
  const { lang, t } = useText();
  const items = tuliDay(story).flatMap(({ lesson, state }) => {
    const homework = state === "done" ? homeworkFor(lesson, lang) : undefined;
    return homework ? [{ lesson, name: `${subjectName(lesson.subjectId, lang)}: ${homework.title}` }] : [];
  });
  return (
    <section aria-labelledby="homework">
      <h2 id="homework" className="mb-2 text-lg">{t("student.homework")}</h2>
      {items.length === 0 && <p>{t(person === "student" ? "student.noHomework" : "guardian.noHomework")}</p>}
      {items.length > 0 && (
        <ul className="divide-y border-y">
          {items.map(({ lesson, name }) => (
            <li key={lesson.id} className="flex min-h-tap flex-wrap items-center justify-between gap-x-3 gap-y-1 py-2 leading-snug">
              {person === "student" ? (
                <Link href={`/student/lesson?id=${lesson.id}`} className="flex min-h-tap flex-1 basis-40 items-center underline decoration-line-strong underline-offset-4">{name}</Link>
              ) : (
                <span className="flex-1 basis-40">{name}</span>
              )}
              {person === "student" ? <HomeworkState lesson={lesson} /> : isDone(story, lesson.id) ? <StatusLabel status="done" lang={lang} /> : <span className="text-ink-2">{t("guardian.homeworkOpen")}</span>}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
