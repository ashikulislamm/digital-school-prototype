"use client";

import { SubjectMark } from "@/components/school/subject-mark";
import { Notice } from "@/components/school/notice";
import { EmptyState, PlanNotReady } from "@/components/shell/empty-state";
import { EarlierTests, UpcomingTests } from "@/components/shell/test-lists";
import { catchup, exam, results } from "@/lib/data";
import { subjectMark, subjectName } from "@/lib/story/rows";
import { useStory } from "@/lib/story/store";
import { markedTests } from "@/lib/story/tests";
import { useText } from "@/lib/text";
import { digits } from "@/lib/text/dates";
import { textIn, unitTitle } from "@/lib/text/titles";
import type { StudentMarks } from "@/lib/types";

/** Parts of the result that Tuli and Salma both see. Never the class average or other students. */

/** The lists that are there on any day. Before the first test they say when results come. */
export function OtherTests() {
  const story = useStory();
  const { t } = useText();
  if (story.planStatus !== "published") return <PlanNotReady />;
  return (
    <div className="flex flex-col gap-8 tablet:grid tablet:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] tablet:items-start laptop:gap-x-12">
      {markedTests(story).length > 0 ? <EarlierTests /> : <EmptyState title={t("result.none")}>{t("result.noneBody")}</EmptyState>}
      <UpcomingTests />
    </div>
  );
}
/** The Fractions test is over and its results are not published. */
export function ResultsNotReady() {
  const { t } = useText();
  const waiting = useStory((s) => s.examStatus === "submitted" && s.marksStatus !== "published");
  return waiting && <Notice tone="info" title={t("result.waiting")}><p>{t("result.notReadyBody")}</p></Notice>;
}

export function ResultTotal({ marks, title }: { marks: StudentMarks; title: string }) {
  const { lang, t } = useText();
  const number = (value: number) => digits(value, lang);
  return (
    <section aria-labelledby="total">
      <h2 id="total" className="text-lg">{title}</h2>
      <p>{t("title.test", { unit: unitTitle(catchup.unitName, lang).text })}</p>
      <p className="mt-2 font-display text-3xl leading-tight font-semibold">{t("result.outOf", { marks: number(marks.total), total: number(exam.totalMarks) })}</p>
      <p>
        {t("result.split", {
          objective: number(marks.objective), objectiveTotal: number(exam.objectiveMarks),
          written: number(marks.written), writtenTotal: number(exam.writtenMarks),
        })}
      </p>
    </section>
  );
}

export function TeacherComment() {
  const { lang, t } = useText();
  const comment = textIn(results.tuli.teacherComment, results.tuli.teacherCommentBn, lang);
  return (
    <section aria-labelledby="comment">
      <h2 id="comment" className="mb-1 text-lg">{t("result.comment")}</h2>
      <p lang={comment.lang}>{comment.text}</p>
    </section>
  );
}

/** Keeps a Bangla number and its ending ("৩০-এর") on one line. */
const unbroken = (text: string) => text.replace("-", "-\u2060");

/** Class work and tests for each subject. */
export function TermTable({ title }: { title: string }) {
  const { lang, t } = useText();
  const { continuous, tests } = results.termOutOf;
  return (
    <section aria-labelledby="term">
      <h2 id="term" className="mb-2 text-lg">{title}</h2>
      <table className="w-full border-y bg-paper">
        <thead>
          <tr className="border-b text-left align-bottom leading-snug">
            <th scope="col" className="py-2 pr-2 font-medium laptop:pl-3">{t("result.subject")}</th>
            <th scope="col" className="w-1/4 px-2 py-2 text-right font-medium">{unbroken(t("result.classWork", { total: digits(continuous, lang) }))}</th>
            <th scope="col" className="w-1/4 py-2 pl-2 text-right font-medium laptop:pr-3">{unbroken(t("result.tests", { total: digits(tests, lang) }))}</th>
          </tr>
        </thead>
        <tbody className="divide-y">
          {results.termSoFar.map((row) => (
            <tr key={row.subjectId}>
              <th scope="row" className="py-2 pr-2 text-left font-normal laptop:pl-3">
                <span className="flex items-center gap-3 leading-snug"><SubjectMark mark={subjectMark(row.subjectId)} />{subjectName(row.subjectId, lang)}</span>
              </th>
              <td className="px-2 py-2 text-right">{digits(row.continuous, lang)}</td>
              <td className="py-2 pl-2 text-right laptop:pr-3">{digits(row.tests, lang)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
