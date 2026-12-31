"use client";

import { Check, X } from "lucide-react";
import { MathText } from "@/components/school/math-text";
import { OtherTests, ResultsNotReady, ResultTotal, TeacherComment, TermTable } from "@/components/shell/result-parts";
import { answerText, questionText, tuliQuestionResults, type QuestionResult } from "@/lib/story/exam";
import { tuliResult } from "@/lib/story/selectors";
import { useStory } from "@/lib/story/store";
import { useText } from "@/lib/text";
import { digits } from "@/lib/text/dates";
import type { TextIn } from "@/lib/text/titles";
import { Practice } from "./practice";

export function StudentResults() {
  const story = useStory();
  const { t } = useText();
  const marks = tuliResult(story);
  if (!marks) return <div className="flex flex-col gap-8"><ul className="empty:hidden"><ResultsNotReady /></ul><OtherTests /></div>;
  return (
    <div className="flex flex-col gap-8">
      <ResultTotal marks={marks} title={t("result.total")} />
      <div className="flex flex-col gap-8 tablet:grid tablet:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] tablet:items-start laptop:gap-x-12">
        <section aria-labelledby="questions">
          <h2 id="questions" className="mb-2 text-lg">{t("result.questions")}</h2>
          <ol className="divide-y border-y laptop:bg-paper laptop:px-4">
            {tuliQuestionResults(story).map((row) => <Row key={row.question.id} row={row} />)}
          </ol>
        </section>
        <div className="flex flex-col gap-8">
          <TeacherComment />
          <Practice />
          <TermTable title={t("result.term")} />
        </div>
      </div>
      <OtherTests />
    </div>
  );
}

function Row({ row }: { row: QuestionResult }) {
  const { lang, t } = useText();
  const { question, answer, mark } = row;
  const text = questionText(question, lang);
  const written = question.type === "written";
  const full = mark === question.marks;
  const Icon = full ? Check : X;
  return (
    <li className="py-4">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4">
        <h3 className="text-base">{t("exam.question", { number: digits(row.number, lang) })}</h3>
        <p className={`flex items-center gap-1 font-medium ${full || written ? "" : "text-red"}`}>
          {/* A written answer can have a part of the marks, so it is not simply right or wrong. */}
          {(full || !written) && <Icon aria-hidden size={18} className="shrink-0" />}
          {written ? t("result.marksOf", { marks: digits(mark, lang), total: digits(question.marks, lang) }) : t(full ? "result.right" : "result.wrong")}
        </p>
      </div>
      <p lang={text.lang}><MathText text={text.text} lang={text.lang} /></p>
      <dl className="mt-2 flex flex-col gap-1">
        <Answer label={t("exam.answer")} text={answer ? answerText(question, answer, lang) : { text: t("result.noAnswer"), lang }} />
        {!full && <Answer label={t(written ? "result.fullAnswer" : "result.rightAnswer")} text={answerText(question, question.answer, lang)} />}
      </dl>
    </li>
  );
}

function Answer({ label, text }: { label: string; text: TextIn }) {
  return (
    <div className="flex flex-wrap gap-x-2">
      <dt className="text-ink-2">{label}:</dt>
      <dd lang={text.lang} className="min-w-0 font-medium"><MathText text={text.text} lang={text.lang} /></dd>
    </div>
  );
}
