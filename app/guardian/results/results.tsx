"use client";

import { useState } from "react";
import { MathText } from "@/components/school/math-text";
import { OtherTests, ResultsNotReady, ResultTotal, TeacherComment, TermTable } from "@/components/shell/result-parts";
import { Button } from "@/components/ui/button";
import { SelectField } from "@/components/ui/select-field";
import { TextBox } from "@/components/ui/text-box";
import { results } from "@/lib/data";
import { requestRemarking } from "@/lib/story/actions";
import { questionText, tuliQuestions } from "@/lib/story/exam";
import { tuliResult } from "@/lib/story/selectors";
import { useStory } from "@/lib/story/store";
import { useText } from "@/lib/text";
import { digits } from "@/lib/text/dates";

export function GuardianResults() {
  const story = useStory();
  const { lang, t } = useText();
  const marks = tuliResult(story);
  if (!marks) return <div className="flex flex-col gap-8"><ul className="empty:hidden"><ResultsNotReady /></ul><OtherTests /></div>;
  return (
    <div className="flex flex-col gap-8">
    <div className="flex flex-col gap-8 tablet:grid tablet:grid-cols-2 tablet:items-start laptop:gap-12">
      <div className="flex flex-col gap-8">
        <ResultTotal marks={marks} title={t("guardian.marks")} />
        <TeacherComment />
        <section aria-labelledby="help">
          <h2 id="help" className="mb-1 text-lg">{t("guardian.helpHome")}</h2>
          <p><MathText text={results.tuli.helpAtHome[lang]} lang={lang} /></p>
        </section>
      </div>
      <div className="flex flex-col gap-8">
        <TermTable title={t("guardian.report")} />
        <Remarking />
      </div>
    </div>
    <OtherTests />
    </div>
  );
}

/** One short form, then the answer of the exam controller. */
function Remarking() {
  const request = useStory((s) => s.remarkRequest);
  const decision = useStory((s) => s.queueDecisions.remark);
  const comment = useStory((s) => s.comments.remark);
  const { lang, t } = useText();
  const [open, setOpen] = useState(false);
  const [questionId, setQuestionId] = useState(tuliQuestions[0]?.id ?? "");
  const [reason, setReason] = useState("");
  const number = tuliQuestions.findIndex((q) => q.id === request?.questionId) + 1;
  return (
    <section aria-labelledby="remark" className="border-t pt-6">
      <div role="status">
        {request && (
          <>
            <h2 id="remark" className="text-lg">{t(decision === "approved" ? "remark.accepted" : decision === "sentBack" ? "remark.refused" : "remark.sent")}</h2>
            <p className="text-ink-2">{t("exam.question", { number: digits(number, lang) })}</p>
            {/* The exam controller writes in English. */}
            {decision === "sentBack" ? <p lang="en">{comment}</p> : <p>{t(decision === "approved" ? "remark.acceptedBody" : "remark.sentBody")}</p>}
          </>
        )}
      </div>
      {!request && (
        <>
          <h2 id="remark" className="text-lg">{t("remark.ask")}</h2>
          <p className="mb-4">{t("remark.body")}</p>
          {!open && <Button className="w-full tablet:w-auto" onClick={() => setOpen(true)}>{t("remark.ask")}</Button>}
          {open && (
            <form className="flex flex-col gap-4" onSubmit={(event) => { event.preventDefault(); if (reason.trim()) requestRemarking({ questionId, reason: reason.trim() }); }}>
              <SelectField label={t("remark.which")} value={questionId} onChange={setQuestionId}>
                {tuliQuestions.map((q, i) => {
                  const text = questionText(q, lang);
                  return <option key={q.id} value={q.id}>{`${digits(i + 1, lang)}. ${digits(text.text, lang)}`}</option>;
                })}
              </SelectField>
              <TextBox autoFocus label={t("remark.why")} value={reason} onChange={setReason} />
              <div className="flex flex-wrap gap-2">
                <Button look="solid" type="submit" disabled={!reason.trim()} className="disabled:opacity-40">{t("remark.send")}</Button>
                <Button onClick={() => setOpen(false)}>{t("remark.cancel")}</Button>
              </div>
            </form>
          )}
        </>
      )}
    </section>
  );
}
