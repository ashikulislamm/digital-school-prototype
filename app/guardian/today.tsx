"use client";

import Link from "next/link";
import { DayList } from "@/components/school/day-list";
import { Notice } from "@/components/school/notice";
import { HomeworkToday } from "@/components/shell/homework";
import { PlanNotReady } from "@/components/shell/empty-state";
import { Notices } from "@/components/shell/notices";
import { TodayLayout } from "@/components/shell/today-layout";
import { personas, students, timetable } from "@/lib/data";
import { dateAndTime, subjectName, tuliRows } from "@/lib/story/rows";
import { tuliMoment, type Moment } from "@/lib/story/selectors";
import { useStory } from "@/lib/story/store";
import { useText } from "@/lib/text";
import { digits } from "@/lib/text/dates";

const link = "inline-flex min-h-tap items-center font-medium underline underline-offset-4";
const child = students.find((s) => s.id === personas.find((p) => p.id === "guardian")?.studentId);

export function GuardianToday() {
  const story = useStory();
  const { lang, t } = useText();
  const moment = tuliMoment(story);
  const answered = story.consent.account !== null && story.consent.recording !== null;
  const consent = (
    <Link href="/guardian/consent" className={link}>{t(answered ? "guardian.consentSee" : "guardian.consentAnswer")}</Link>
  );
  const ask = !answered && (
    <ul><Notice tone="question" title={t("guardian.consentNeeded")}><p>{t("guardian.consentNeededBody")}</p>{consent}</Notice></ul>
  );
  if (moment.kind === "notReady") return <TodayLayout person="guardian" classes={<PlanNotReady />} notices={ask} />;
  const rows = tuliRows(story, lang, "guardian");
  return (
    <TodayLayout
      person="guardian"
      headline={rows.length > 0 && <Answer moment={moment} />}
      notices={<><Notices person="guardian" />{ask}</>}
      classes={
        rows.length > 0 ? (
          <section aria-labelledby="classes">
            <h2 id="classes" className="mb-2 text-lg">{t("guardian.today")}</h2>
            <DayList rows={rows} label={t("guardian.today")} breakAfter={timetable.breakAfterPeriod} lang={lang} />
          </section>
        ) : (
          <Answer moment={moment} />
        )
      }
    >
      <HomeworkToday person="guardian" />
      <section aria-labelledby="attendance">
        <h2 id="attendance" className="mb-2 text-lg">{t("guardian.attendance")}</h2>
        <p>{t("guardian.attendanceLine", { percent: digits(child?.attendancePercent ?? "", lang) })}</p>
      </section>
      {answered && <p>{consent}</p>}
    </TodayLayout>
  );
}

/** Answers the main question first: where is Tuli now? */
function Answer({ moment }: { moment: Exclude<Moment, { kind: "notReady" }> }) {
  const { lang, t } = useText();
  if (!("row" in moment)) {
    const next = moment.nextClass;
    return (
      <div>
        <h2 className="text-xl">{t(moment.kind === "finished" ? "guardian.finished" : "guardian.noClasses")}</h2>
        {next && (
          <p>{t("student.nextOn", { subject: subjectName(next.lesson.subjectId, lang), date: dateAndTime(next.date, next.period, lang) })}</p>
        )}
      </div>
    );
  }
  const { row, kind } = moment;
  const values = { subject: subjectName(row.lesson.subjectId, lang), time: digits(row.start, lang) };
  const isTest = row.lesson.kind === "test";
  const key = kind === "now" ? (isTest ? "guardian.testNow" : "guardian.inClass") : isTest ? "guardian.testAt" : "guardian.next";
  return <h2 className="text-xl">{t(key, values)}</h2>;
}
