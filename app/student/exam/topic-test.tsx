"use client";

import { Check, Wifi, WifiOff } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { AnswerInput } from "@/components/school/answer-input";
import { MathText } from "@/components/school/math-text";
import { EmptyState } from "@/components/shell/empty-state";
import { TimeLeft } from "@/components/shell/time-left";
import { Button, ButtonLink } from "@/components/ui/button";
import { catchup, exam } from "@/lib/data";
import { answerQuestion, startExam, submitExam } from "@/lib/story/actions";
import { questionText, tuliQuestions } from "@/lib/story/exam";
import { testIsOpen } from "@/lib/story/selectors";
import { useStory } from "@/lib/story/store";
import { useText } from "@/lib/text";
import { digits } from "@/lib/text/dates";
import { unitTitle } from "@/lib/text/titles";

const total = tuliQuestions.length;
const END = "end";

/** Three steps: the rules, the questions and the finish. */
export function TopicTest() {
  const open = useStory(testIsOpen);
  const status = useStory((s) => s.examStatus);
  const published = useStory((s) => s.marksStatus === "published");
  const { t } = useText();
  if (status === "notStarted") return open ? <Rules /> : <EmptyState title={t("exam.none")}>{t("exam.noneBody")}</EmptyState>;
  if (status === "inProgress") return <Questions />;
  return (
    <div className="flex flex-col items-start gap-3">
      <h2 className="text-xl">{t("exam.finished")}</h2>
      {!published && <p>{t("exam.finishedBody")}</p>}
      <ButtonLink look="solid" className="w-full tablet:w-72" href={published ? "/student/results" : "/student"}>{t(published ? "exam.seeResult" : "class.toToday")}</ButtonLink>
    </div>
  );
}

function Rules() {
  const { lang, t } = useText();
  const size = { questions: digits(total, lang), marks: digits(exam.totalMarks, lang), minutes: digits(exam.minutes, lang) };
  return (
    <section aria-labelledby="rules" className="flex flex-col gap-6">
      <div>
        <h2 className="text-xl">{t("title.test", { unit: unitTitle(catchup.unitName, lang).text })}</h2>
        <p>{t("exam.ruleSize", size)}</p>
      </div>
      <div>
        <h3 id="rules" className="mb-2 text-lg">{t("exam.rules")}</h3>
        <ul className="divide-y border-y laptop:bg-paper laptop:px-4">
          {["exam.ruleSaved", "exam.ruleInternet", "exam.ruleBack", "exam.ruleWritten"].map((rule) => (
            <li key={rule} className="flex gap-3 py-3">
              <Check aria-hidden size={20} className="mt-1 shrink-0" />
              {t(rule)}
            </li>
          ))}
        </ul>
      </div>
      <Button look="solid" className="w-full tablet:w-72" onClick={startExam}>{t("exam.start")}</Button>
    </section>
  );
}

function Questions() {
  const answers = useStory((s) => s.examAnswers);
  const online = useStory((s) => s.internetOn);
  const { lang, t } = useText();
  const asked = useSearchParams().get("q");
  const heading = useRef<HTMLHeadingElement>(null);
  const moved = useRef(false);
  const [returned, setReturned] = useState(false);

  // The message "Back online" stays until the next question.
  useEffect(() => useStory.subscribe((now, before) => {
    if (now.internetOn !== before.internetOn) setReturned(now.internetOn);
  }), []);
  useEffect(() => {
    if (!moved.current) return;
    moved.current = false;
    heading.current?.focus();
  }, [asked]);

  const has = (id: string) => (answers[id] ?? "").trim() !== "";
  const atEnd = asked === END;
  const index = Math.min(Math.max(Number(asked) || 1, 1), total) - 1;
  const question = tuliQuestions[index];
  const done = tuliQuestions.filter((q) => has(q.id)).length;
  /** Each question has its own address, so the browser's back button works too. */
  const go = (to: number | typeof END) => {
    moved.current = true;
    if (online) setReturned(false);
    window.history.pushState(null, "", `?q=${to}`);
  };
  if (!question) return null;
  const text = questionText(question, lang);
  const number = (value: number) => digits(value, lang);

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-end justify-between gap-3">
        <p className="font-medium">{t("title.test", { unit: unitTitle(catchup.unitName, lang).text })}</p>
        <TimeLeft minutes={exam.minutes} lang={lang} />
      </div>
      <div aria-hidden className="h-2 bg-board-tint"><div className="h-full bg-board" style={{ width: `${(done / total) * 100}%` }} /></div>
      <div role="status">
        {!online && <p className="flex items-center gap-3 bg-marigold px-4 py-3 font-medium"><WifiOff aria-hidden size={22} className="shrink-0" />{t("exam.offline")}</p>}
        {online && returned && <p className="flex items-center gap-3 bg-board-tint px-4 py-3 font-medium"><Wifi aria-hidden size={22} className="shrink-0" />{t("exam.online")}</p>}
      </div>
      <div className="flex flex-col gap-8 tablet:grid tablet:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] tablet:items-start laptop:gap-12">
        {atEnd ? (
          <section aria-labelledby="end" className="flex flex-col gap-4">
            <h2 id="end" ref={heading} tabIndex={-1} className="scroll-mt-4 text-xl outline-none">{t("exam.review")}</h2>
            {done === total ? (
              <p>{t("exam.allAnswered", { total: number(total) })}</p>
            ) : (
              <>
                <p>{t("exam.missing")}</p>
                <ul className="flex flex-wrap gap-2">
                  {tuliQuestions.map((q, i) => !has(q.id) && (
                    <li key={q.id}><Button onClick={() => go(i + 1)}>{t("exam.question", { number: number(i + 1) })}</Button></li>
                  ))}
                </ul>
              </>
            )}
            <div className="mt-2 grid grid-cols-2 gap-2">
              <Button onClick={() => go(total)}>{t("exam.back")}</Button>
              <Button look="solid" onClick={submitExam}>{t("exam.finish")}</Button>
            </div>
          </section>
        ) : (
          <section aria-labelledby="question" className="flex flex-col gap-4">
            <h2 id="question" ref={heading} tabIndex={-1} className="scroll-mt-4 text-lg outline-none">
              {t("exam.position", { number: number(index + 1), total: number(total) })}
              <span className="font-body text-base font-normal text-ink-2">, {t("exam.marks", { marks: number(question.marks) })}</span>
            </h2>
            <p lang={text.lang} className="text-lg laptop:text-xl"><MathText text={text.text} lang={text.lang} /></p>
            <AnswerInput key={question.id} question={question} value={answers[question.id] ?? ""} onChange={(answer) => answerQuestion(question.id, answer)} lang={lang} />
            <p role="status" className="flex min-h-7 items-center gap-2">{has(question.id) && <><Check aria-hidden size={18} />{t("exam.saved")}</>}</p>
            <div className="grid grid-cols-2 gap-2">
              <Button disabled={index === 0} className="disabled:opacity-40" onClick={() => go(index)}>{t("exam.back")}</Button>
              <Button look="solid" onClick={() => go(index + 1 === total ? END : index + 2)}>{t(index + 1 === total ? "exam.toEnd" : "exam.next")}</Button>
            </div>
          </section>
        )}
        <section aria-labelledby="all">
          <h2 id="all" className="mb-2 text-lg">{t("exam.all")}</h2>
          <ol className="grid grid-cols-4 gap-2">
            {tuliQuestions.map((q, i) => (
              <li key={q.id}>
                <Button
                  aria-label={`${t("exam.question", { number: number(i + 1) })}, ${t(has(q.id) ? "exam.answered" : "exam.notAnswered")}`}
                  aria-current={!atEnd && i === index ? "step" : undefined}
                  className={`w-full gap-1 px-1 aria-[current=step]:border-2 aria-[current=step]:border-board aria-[current=step]:bg-marigold ${has(q.id) ? "bg-board-tint" : ""}`}
                  onClick={() => go(i + 1)}
                >
                  {has(q.id) && <Check aria-hidden size={16} className="shrink-0" />}
                  {number(i + 1)}
                </Button>
              </li>
            ))}
          </ol>
        </section>
      </div>
    </div>
  );
}
