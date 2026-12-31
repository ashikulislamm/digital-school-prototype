"use client";

import { useEffect, useRef, useState } from "react";
import { MathText } from "@/components/school/math-text";
import { Button } from "@/components/ui/button";
import { TextField } from "@/components/ui/text-field";
import { exam, results } from "@/lib/data";
import { sameAnswer } from "@/lib/story/selectors";
import { useText } from "@/lib/text";
import { digits } from "@/lib/text/dates";
import { textIn } from "@/lib/text/titles";
import { aroundValue, translate } from "@/lib/text/translate";

const { practice, weakSkill } = results.tuli;
/** "Write it like 7/2", from the test question on the same skill. */
const like = exam.questions.find((q) => q.skill === weakSkill && q.hintBn);

/** Three short questions on the weakest skill. The explanation comes after each answer. */
export function Practice() {
  const { lang, t } = useText();
  const [at, setAt] = useState(0);
  const [answer, setAnswer] = useState("");
  const [checked, setChecked] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const moved = useRef(false);
  useEffect(() => {
    if (!moved.current) return;
    moved.current = false;
    heading.current?.focus();
  }, [at]);
  const go = (to: number) => {
    moved.current = true;
    setAt(to);
    setAnswer("");
    setChecked(false);
  };
  const item = practice[at];
  const skill = lang === "bn" ? translate(lang, `lesson.${weakSkill}`) : weakSkill.toLowerCase();
  const text = item && textIn(item.text, item.textBn, lang);
  const explain = item && textIn(item.explain, item.explainBn, lang);
  const [before, after] = aroundValue(lang, "result.answerIs", "answer");
  return (
    <section aria-labelledby="practice">
      <h2 id="practice" ref={heading} tabIndex={-1} className="mb-1 scroll-mt-4 text-lg outline-none">{t("result.practiseSkill", { skill })}</h2>
      {item && text && explain ? (
        <form className="flex flex-col gap-3" onSubmit={(event) => { event.preventDefault(); if (answer.trim()) setChecked(true); }}>
          <p className="text-ink-2">{t("exam.position", { number: digits(at + 1, lang), total: digits(practice.length, lang) })}</p>
          <p lang={text.lang} className="text-lg"><MathText text={text.text} lang={text.lang} /></p>
          {!checked && (
            <>
              <TextField label={t("exam.answer")} help={lang === "bn" ? like?.hintBn : like?.hint} value={answer} onChange={setAnswer} />
              <Button type="submit" disabled={!answer.trim()} className="disabled:opacity-40">{t("result.check")}</Button>
            </>
          )}
          <div role="status">
            {checked && (
              <p>
                {sameAnswer(answer, item.answer) && <strong className="font-medium">{t("class.right")} </strong>}
                {!sameAnswer(answer, item.answer) && <strong className="font-medium">{before}<MathText text={item.answer} lang={lang} />{after} </strong>}
                <span lang={explain.lang}><MathText text={explain.text} lang={explain.lang} /></span>
              </p>
            )}
          </div>
          {checked && <Button onClick={() => go(at + 1)}>{t(at + 1 === practice.length ? "result.practiceFinish" : "exam.next")}</Button>}
        </form>
      ) : (
        <div className="flex flex-col gap-3">
          <p>{t("result.practiceDone")}</p>
          <Button onClick={() => go(0)}>{t("result.practiceAgain")}</Button>
        </div>
      )}
    </section>
  );
}
