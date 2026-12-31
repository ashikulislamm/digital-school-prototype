"use client";

import { SubjectMark } from "@/components/school/subject-mark";
import { dateAndTime, subjectMark, subjectName } from "@/lib/story/rows";
import { TULI } from "@/lib/story/selectors";
import { useStory } from "@/lib/story/store";
import { markedTests, tuliMakeUps, upcomingTests } from "@/lib/story/tests";
import { useText } from "@/lib/text";
import { digits, formatDate } from "@/lib/text/dates";
import { lessonTitle } from "@/lib/text/titles";

const NEXT = 4;

/** Tuli's marks in the earlier topic tests, newest first. */
export function EarlierTests() {
  const story = useStory();
  const { lang, t } = useText();
  const tests = markedTests(story);
  const makeUps = tuliMakeUps(story);
  if (tests.length === 0) return null;
  return (
    <section aria-labelledby="earlier">
      <h2 id="earlier" className="mb-2 text-lg">{t("result.earlier")}</h2>
      <ul className="divide-y border-y laptop:bg-paper laptop:px-4">
        {tests.map(({ lesson, date, marks, totalMarks, tuliComment }) => {
          const title = lessonTitle(lesson, lang);
          const mark = marks.find((m) => m.studentId === TULI)?.mark ?? null;
          const makeUp = makeUps.find((m) => m.lesson.id === lesson.id);
          return (
            <li key={lesson.id} className="flex gap-3 py-3 leading-snug">
              <SubjectMark mark={subjectMark(lesson.subjectId)} />
              <div className="min-w-0 flex-1">
                <p className="flex flex-wrap justify-between gap-x-4">
                  <span lang={title.lang} className="font-medium">{title.text}</span>
                  {mark !== null && <span className="font-display font-semibold">{t("result.outOf", { marks: digits(mark, lang), total: digits(totalMarks, lang) })}</span>}
                </p>
                <p className="text-ink-2">{subjectName(lesson.subjectId, lang)}, {formatDate(date, lang)}</p>
                {mark === null && <p>{makeUp ? t("result.makeUpOn", { date: dateAndTime(makeUp.slot.date, makeUp.slot.period, lang) }) : t("result.absent")}</p>}
                {tuliComment && <p>{tuliComment[lang]}</p>}
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

/** The next tests in the plan, with the make-up tests that have a date. */
export function UpcomingTests() {
  const story = useStory();
  const { lang, t } = useText();
  const rows = [
    ...tuliMakeUps(story).map(({ key, lesson, slot }) => ({ id: key, lesson, ...slot, makeUp: true })),
    ...upcomingTests(story).slice(0, NEXT).map(({ lesson, date, period }) => ({ id: lesson.id, lesson, date, period, makeUp: false })),
  ].sort((a, b) => a.date.localeCompare(b.date));
  return (
    <section aria-labelledby="upcoming">
      <h2 id="upcoming" className="mb-2 text-lg">{t("result.upcoming")}</h2>
      {rows.length === 0 && <p>{t("result.noUpcoming")}</p>}
      <ul className={rows.length > 0 ? "divide-y border-y laptop:bg-paper laptop:px-4" : ""}>
        {rows.map(({ id, lesson, date, period, makeUp }) => {
          const title = lessonTitle(lesson, lang);
          return (
            <li key={id} className="flex gap-3 py-3 leading-snug">
              <SubjectMark mark={subjectMark(lesson.subjectId)} />
              <div className="min-w-0 flex-1">
                <p lang={title.lang} className="font-medium">{title.text}</p>
                <p>{dateAndTime(date, period, lang)}</p>
                {makeUp && <p className="text-ink-2">{t("result.makeUp")}</p>}
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
