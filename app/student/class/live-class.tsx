"use client";

import { Hand, ShieldAlert } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { TeacherTile } from "@/components/school/lesson-slide";
import { MathText } from "@/components/school/math-text";
import { SlideViewer } from "@/components/school/slide-viewer";
import { ClassTime } from "@/components/shell/class-time";
import { ConcernDialog, concernLabel } from "@/components/shell/concern-dialog";
import { EmptyState, PlanNotReady } from "@/components/shell/empty-state";
import { homeworkFor } from "@/components/shell/homework";
import { lessonSlides } from "@/components/shell/lesson-slides";
import { ScreenTitle } from "@/components/shell/screen-title";
import { Button, ButtonLink } from "@/components/ui/button";
import { catchup, lessonContent, teachers } from "@/lib/data";
import { answerQuickCheck, answerSelfCheck, leaveClass, raiseHand, startClass } from "@/lib/story/actions";
import { TEACHER } from "@/lib/story/away";
import { classLog } from "@/lib/story/classes";
import { className, rowTeacher, rowTeacherId, subjectName } from "@/lib/story/rows";
import { openClass, tuliDay, type DayRow } from "@/lib/story/selectors";
import { useStory } from "@/lib/story/store";
import { useText } from "@/lib/text";
import { digits } from "@/lib/text/dates";
import { lessonTitle } from "@/lib/text/titles";

const PATH = "/student/class";
const { classId } = catchup;

export function StudentClass() {
  const story = useStory();
  const { t } = useText();
  if (story.planStatus !== "published") return <Screen><PlanNotReady /></Screen>;
  const row = openClass(story);
  const status = (r: DayRow) => classLog(story, { ...r, classId })?.status;
  if (row && status(row) === "live") return <Live key={row.lesson.id} row={row} />;
  const finished = tuliDay(story).filter((r) => !r.notHeld && status(r) === "done").at(-1);
  if (!row && !finished) return <Screen><EmptyState title={t("class.none")}>{t("class.noneBody")}</EmptyState></Screen>;
  return <Screen>{finished && <Finished row={finished} />}{row && <Next row={row} after={finished !== undefined} />}</Screen>;
}
const Screen = ({ children }: { children: React.ReactNode }) => <div className="flex flex-col gap-6"><ScreenTitle path={PATH} />{children}</div>;

function Finished({ row }: { row: DayRow }) {
  const { lang, t } = useText();
  const homework = homeworkFor(row.lesson, lang);
  return (
    <div>
      <h2 className="text-lg">{t("class.finished")}</h2>
      <p>{t(homework ? "class.finishedBody" : "class.finishedOnly")}</p>
      <div className="mt-4 flex flex-col gap-2 tablet:flex-row">
        <ButtonLink look="solid" href={`/student/lesson?id=${row.lesson.id}`}>{t(homework ? "class.toHomework" : "class.toLesson")}</ButtonLink>
        <ButtonLink href="/student">{t("class.toToday")}</ButtonLink>
      </div>
    </div>
  );
}

function Next({ row, after }: { row: DayRow; after: boolean }) {
  const { lang, t } = useText();
  const title = lessonTitle(row.lesson, lang);
  const values = { subject: subjectName(row.lesson.subjectId, lang), time: digits(row.start, lang) };
  return (
    <div className={after ? "border-t pt-6" : ""}>
      <h2 className="text-lg">{t(row.state === "now" ? "student.onNow" : "student.startsAt", values)}</h2>
      <p lang={title.lang}>{title.text}</p>
      <Button look={after ? "outline" : "solid"} className="mt-4 w-full tablet:w-72" onClick={() => startClass({ ...row, classId })}>{t("student.join")}</Button>
    </div>
  );
}

function Live({ row }: { row: DayRow }) {
  const story = useStory();
  const router = useRouter();
  const { lang, t } = useText();
  const [reporting, setReporting] = useState(false);
  const { lesson } = row;
  const teacherId = rowTeacherId(story, row);
  const initials = teachers.find((x) => x.id === teacherId)?.initials ?? "";
  const title = lessonTitle(lesson, lang);
  const leave = () => {
    leaveClass({ ...row, classId }, teacherId === TEACHER);
    router.push("/student");
  };
  return (
    <div data-dark className="on-dark flex flex-1 flex-col gap-5 text-on-dark">
      <div className="flex items-end justify-between gap-3">
        <ScreenTitle dark path={PATH} />
        <ClassTime lang={lang} />
      </div>
      <h2 lang={title.lang} className="text-lg">{title.text}</h2>
      <div className="flex flex-col gap-5 tablet:grid tablet:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] tablet:items-start tablet:gap-8 laptop:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] laptop:gap-12">
        <div>
          <SlideViewer dark slides={lessonSlides(lesson, lesson.subjectId, lang)} lang={lang} tile={<TeacherTile initials={initials} label={t("class.teacher", { name: rowTeacher(story, row, lang) ?? "" })} />} />
          <p>{t("class.recorded")}</p>
        </div>
        <div className="flex flex-col gap-5">
          {lesson.id === lessonContent.quickCheck.lessonId ? <QuickCheck /> : <SelfCheck lessonId={lesson.id} />}
          <div className="flex flex-col gap-2">
            <Button look={story.handUp ? "light" : "outlineOnDark"} aria-pressed={story.handUp} onClick={() => raiseHand(!story.handUp)}>
              <Hand aria-hidden size={20} />
              {t(story.handUp ? "class.lower" : "class.raise")}
            </Button>
            <p role="status" className="min-h-7 text-center">{story.handUp && t("class.handUp")}</p>
            <Button look="outlineOnDark" onClick={leave}>{t("student.leave")}</Button>
            <button type="button" onClick={() => setReporting(true)} className="inline-flex min-h-tap items-center justify-center gap-2 rounded-control underline underline-offset-4">
              <ShieldAlert aria-hidden size={20} />{concernLabel("student", lang)}
            </button>
          </div>
        </div>
      </div>
      <ConcernDialog person="student" place={`${className(classId)} ${subjectName(lesson.subjectId, "en")}`} lang={lang} open={reporting} onClose={() => setReporting(false)} />
    </div>
  );
}

const check = "border-t border-line-strong pt-4 tablet:border-t-0 tablet:pt-0";

function QuickCheck() {
  const answer = useStory((s) => s.quickCheckAnswer);
  const { lang, t } = useText();
  const { question, options, answer: right, explain } = lessonContent.quickCheck;
  return (
    <section aria-labelledby="check" className={check}>
      <h2 id="check" className="text-lg">{t("class.check")}</h2>
      <p className="my-2 text-lg"><MathText text={question} lang={lang} /></p>
      <div className="grid grid-cols-3 gap-2">
        {options.map((option) => (
          <Button key={option} look={answer === option ? "light" : "outlineOnDark"} aria-pressed={answer === option} className="py-2" onClick={() => answerQuickCheck(option)}>
            <MathText text={option} lang={lang} />
          </Button>
        ))}
      </div>
      <p role="status" className="mt-2 min-h-14">
        {answer !== null && `${t(answer === right ? "class.right" : "class.wrong")} ${explain[lang]}`}
      </p>
    </section>
  );
}

/** For lessons without a question of their own. The teacher sees the answer. */
function SelfCheck({ lessonId }: { lessonId: string }) {
  const answer = useStory((s) => s.selfChecks[lessonId]);
  const { lang, t } = useText();
  const { question, options, thanks } = lessonContent.selfCheck;
  return (
    <section aria-labelledby="check" className={check}>
      <h2 id="check" className="text-lg">{t("class.check")}</h2>
      <p className="my-2 text-lg">{question[lang]}</p>
      <div className="grid grid-cols-3 gap-2">
        {options.map((option) => (
          <Button key={option.id} look={answer === option.id ? "light" : "outlineOnDark"} aria-pressed={answer === option.id} className="px-2" onClick={() => answerSelfCheck(lessonId, option.id)}>{option[lang]}</Button>
        ))}
      </div>
      <p role="status" className="mt-2 min-h-14">{answer && thanks[lang]}</p>
    </section>
  );
}
