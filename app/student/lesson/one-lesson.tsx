"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import type { ReactNode } from "react";
import { TeacherTile } from "@/components/school/lesson-slide";
import { MathText } from "@/components/school/math-text";
import { Recording } from "@/components/school/recording";
import { StatusLabel } from "@/components/school/status-label";
import { SubjectMark } from "@/components/school/subject-mark";
import { homeworkFor, HomeworkState } from "@/components/shell/homework";
import { lessonSlides } from "@/components/shell/lesson-slides";
import { PlanNotReady } from "@/components/shell/empty-state";
import { ButtonLink } from "@/components/ui/button";
import { teachers } from "@/lib/data";
import { dateOf } from "@/lib/story/clock";
import { dateAndTime, rowTeacher, rowTeacherId, subjectMark, subjectName } from "@/lib/story/rows";
import { canWatch, class5Day, FRACTIONS_TEST, lessonPlaces, lessonState, testIsOpen, type LessonPlace } from "@/lib/story/selectors";
import { useStory } from "@/lib/story/store";
import { useText } from "@/lib/text";
import { formatDate } from "@/lib/text/dates";
import { lessonTitle, unitTitle } from "@/lib/text/titles";

export function OneLesson() {
  const story = useStory();
  const { t } = useText();
  const id = useSearchParams().get("id") ?? "";
  if (story.planStatus !== "published") return <PlanNotReady />;
  const place = lessonPlaces(story).get(id);
  if (place) return <Lesson key={id} place={place} />;
  return (
    <div className="flex flex-col items-start gap-3">
      <p>{t("lesson.choose")}</p>
      <ButtonLink href="/student/lessons">{t("lesson.toLessons")}</ButtonLink>
    </div>
  );
}

function Lesson({ place }: { place: LessonPlace }) {
  const story = useStory();
  const { lang, t } = useText();
  const { lesson, row, missed } = place;
  const state = lessonState(story, place);
  const title = lessonTitle(lesson, lang);
  const unit = unitTitle(lesson.unitName, lang);
  const subject = subjectName(lesson.subjectId, lang);
  // A recording outside the routine has no period, so its teacher comes from the first date.
  const slot = row && !row.recordingOnly ? row : (missed ?? { date: lesson.date, period: lesson.period });
  const period = class5Day(story, slot.date).find((r) => r.period === slot.period);
  const teacherName = period && rowTeacher(story, period, lang);
  const initials = teachers.find((x) => x.id === (period && rowTeacherId(story, period)))?.initials;
  const homework = homeworkFor(lesson, lang);
  const fractionsTest = lesson.id === FRACTIONS_TEST;
  const watch = canWatch(lesson, state);

  let about: ReactNode = null;
  if (row && !watch) {
    if (state === "now") about = t(lesson.kind === "test" ? "student.testNow" : "lesson.onNow");
    else if (state === "done") about = t("lesson.testDone");
    else if (row.recordingOnly) about = t("day.asRecording", { date: formatDate(row.date, lang) });
    else about = t(lesson.kind === "test" ? "lesson.testPlanned" : "lesson.planned", { date: dateAndTime(row.date, row.period, lang) });
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <div className="flex items-center gap-3">
          <SubjectMark mark={subjectMark(lesson.subjectId)} />
          <p>{subject}</p>
        </div>
        <h2 lang={title.lang} className="mt-2 text-xl">{title.text}</h2>
        {watch && row && <p className="text-ink-2">{[formatDate(row.date, lang), teacherName].filter(Boolean).join(", ")}</p>}
        {missed && state !== "done" && (
          <p className="mt-2 flex flex-wrap items-center gap-2">
            <StatusLabel status="notHeld" lang={lang} />
            <span>{formatDate(missed.date, lang)}</span>
          </p>
        )}
        {!row && <p className="mt-2">{t("student.missedHelp")}</p>}
        {about && <p className="mt-2">{about}</p>}
        {state === "now" && lesson.kind !== "test" && (
          <ButtonLink look="solid" className="mt-3" href="/student/class">{t("student.join")}</ButtonLink>
        )}
        {fractionsTest && testIsOpen(story) && (
          <ButtonLink look="solid" className="mt-3" href="/student/exam">{t(state === "now" ? "exam.continue" : "exam.open")}</ButtonLink>
        )}
        {fractionsTest && story.marksStatus === "published" && <ButtonLink className="mt-3" href="/student/results">{t("exam.seeResult")}</ButtonLink>}
      </div>
      <div className={`flex flex-col gap-6 ${watch ? "tablet:grid tablet:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] tablet:items-start tablet:gap-8 laptop:gap-12" : "tablet:max-w-160"}`}>
        {watch && (
          <Recording
            lang={lang}
            slides={lessonSlides(lesson, lesson.subjectId, lang)}
            minutes={lesson.recordingMinutes ?? 0}
            tile={initials && <TeacherTile initials={initials} label={t("class.teacher", { name: teacherName ?? "" })} />}
          />
        )}
        <div className="flex flex-col gap-6">
          {lesson.kind !== "test" && state !== "later" && state !== "notHeld" && (
            <section aria-labelledby="homework">
              <h3 id="homework" className="mb-2 text-lg">{t("student.homework")}</h3>
              {homework ? (
                <>
                  {homework.sums.length > 0 ? (
                    <ol className="mb-4 divide-y border-y">
                      {homework.sums.map((sum) => (
                        <li key={sum} className="py-3 font-display text-lg font-semibold"><MathText text={`${sum} =`} lang={lang} /></li>
                      ))}
                    </ol>
                  ) : (
                    <p className="mb-4">{homework.title}</p>
                  )}
                  {row && row.date < dateOf(story.now) ? <StatusLabel status="done" lang={lang} /> : <HomeworkState lesson={lesson} />}
                </>
              ) : (
                <p>{t("lesson.noHomework")}</p>
              )}
            </section>
          )}
          <Link
            href={`/student/lessons?${new URLSearchParams({ subject: lesson.subjectId, unit: lesson.unitName })}`}
            className="inline-flex min-h-tap items-center self-start underline underline-offset-4"
          >
            <span>
              {t("lesson.more", { unit: "\n" }).split("\n")[0]}
              <span lang={unit.lang}>{unit.text}</span>
              {t("lesson.more", { unit: "\n" }).split("\n")[1]}
            </span>
          </Link>
        </div>
      </div>
    </div>
  );
}
