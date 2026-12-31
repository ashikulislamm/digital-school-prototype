"use client";

import { useRouter } from "next/navigation";
import { DayList } from "@/components/school/day-list";
import { HomeworkToday } from "@/components/shell/homework";
import { PlanNotReady } from "@/components/shell/empty-state";
import { Notices } from "@/components/shell/notices";
import { TodayLayout } from "@/components/shell/today-layout";
import { Button, ButtonLink } from "@/components/ui/button";
import { catchup, timetable } from "@/lib/data";
import { startClass } from "@/lib/story/actions";
import { minutesUntil } from "@/lib/story/clock";
import { dateAndTime, subjectName, tuliRows } from "@/lib/story/rows";
import { openClass, testIsOpen, tuliMoment, type Moment } from "@/lib/story/selectors";
import { useStory } from "@/lib/story/store";
import { useText } from "@/lib/text";
import { digits } from "@/lib/text/dates";
import { lessonTitle } from "@/lib/text/titles";

export function StudentToday() {
  const story = useStory();
  const { lang, t } = useText();
  const moment = tuliMoment(story);
  if (moment.kind === "notReady") return <TodayLayout person="student" classes={<PlanNotReady />} />;
  const rows = tuliRows(story, lang, "student");
  return (
    <TodayLayout
      person="student"
      headline={rows.length > 0 && <Headline moment={moment} />}
      notices={<Notices person="student" />}
      classes={
        rows.length > 0 ? (
          <section aria-labelledby="classes">
            <h2 id="classes" className="mb-2 text-lg">{t("student.todayList")}</h2>
            <DayList rows={rows} label={t("student.todayList")} breakAfter={timetable.breakAfterPeriod} lang={lang} />
          </section>
        ) : (
          <Headline moment={moment} />
        )
      }
    >
      <HomeworkToday person="student" />
    </TodayLayout>
  );
}

/** The next or current class, with the only solid button on the screen. */
function Headline({ moment }: { moment: Exclude<Moment, { kind: "notReady" }> }) {
  const story = useStory();
  const router = useRouter();
  const { lang, t } = useText();
  if (!("row" in moment)) {
    const next = moment.nextClass;
    return (
      <div>
        <h2 className="text-xl">{t(moment.kind === "finished" ? "student.finished" : "student.noClasses")}</h2>
        {next && (
          <p>{t("student.nextOn", { subject: subjectName(next.lesson.subjectId, lang), date: dateAndTime(next.date, next.period, lang) })}</p>
        )}
      </div>
    );
  }
  const { row, kind } = moment;
  const subject = subjectName(row.lesson.subjectId, lang);
  const time = digits(row.start, lang);
  const wait = minutesUntil(story.now, row.start);
  const soon = kind === "next" && wait <= 15;
  const isTest = row.lesson.kind === "test";
  const line = isTest
    ? kind === "now" ? t("student.testNow") : t("student.testAt", { time })
    : kind === "now" ? t("student.onNow", { subject })
    : soon ? t("student.startsIn", { subject, minutes: digits(wait, lang) })
    : t("student.startsAt", { subject, time });
  const title = lessonTitle(row.lesson, lang);
  const open = () => {
    startClass({ ...row, classId: catchup.classId });
    router.push("/student/class");
  };
  return (
    <div>
      <h2 className="text-xl">{line}</h2>
      <p lang={title.lang}>{title.text}</p>
      {openClass(story) ? (
        <Button look="solid" className="mt-4 w-full tablet:w-72" onClick={open}>{t("student.join")}</Button>
      ) : isTest && testIsOpen(story) && (
        <ButtonLink look="solid" className="mt-4 w-full tablet:w-72" href="/student/exam">{t(kind === "now" ? "exam.continue" : "exam.open")}</ButtonLink>
      )}
    </div>
  );
}
