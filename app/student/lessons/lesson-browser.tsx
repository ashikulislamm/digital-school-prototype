"use client";

import { ChevronDown, ChevronUp, CirclePlay } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import type { ReactNode } from "react";
import { StatusLabel } from "@/components/school/status-label";
import { SubjectMark } from "@/components/school/subject-mark";
import { PlanNotReady } from "@/components/shell/empty-state";
import { Updated } from "@/components/shell/updated";
import { subjects } from "@/lib/data";
import { dateAndTime } from "@/lib/story/rows";
import { canWatch, lessonPlaces, lessonState, type LessonPlace } from "@/lib/story/selectors";
import { useStory } from "@/lib/story/store";
import { useText } from "@/lib/text";
import { digits, formatDate } from "@/lib/text/dates";
import { lessonTitle, unitTitle } from "@/lib/text/titles";

const TABLET = "(min-width: 720px)";

/**
 * Subjects, then topics, then lessons. On a phone they open inside each other. From tablet width the
 * subjects stay on the left and the chosen one is on the right. The address keeps what is open.
 */
export function LessonBrowser() {
  const story = useStory();
  const { lang, t } = useText();
  const query = useSearchParams();
  if (story.planStatus !== "published") return <PlanNotReady />;

  const openSubject = query.get("subject");
  const openUnit = query.get("unit");
  const show = (subject?: string, unit?: string) => {
    const next = new URLSearchParams({ ...(subject && { subject }), ...(unit && { unit }) });
    window.history.replaceState(null, "", `?${next}`);
  };
  const places = [...lessonPlaces(story).values()];
  const isDone = (place: LessonPlace) => ["done", "recording"].includes(lessonState(story, place));
  const count = (list: LessonPlace[]) =>
    t("lessons.count", { done: digits(list.filter(isDone).length, lang), total: digits(list.length, lang) });

  const taught = subjects
    .map((subject) => ({ subject, own: places.filter((p) => p.lesson.subjectId === subject.id) }))
    .filter(({ own }) => own.length > 0);
  // Wide screens always show one subject. Nothing chosen yet means the first.
  const beside = taught.find(({ subject }) => subject.id === openSubject) ?? taught[0];
  const topics = (subjectId: string, own: LessonPlace[]) => (
    <ul className="divide-y">
      {[...new Set(own.map((p) => p.lesson.unitName))].map((name) => {
        const lessons = own.filter((p) => p.lesson.unitName === name);
        const unit = unitTitle(name, lang);
        const unitOpen = openUnit === name;
        return (
          <li key={name}>
            <Opener level={3} open={unitOpen} count={count(lessons)} onClick={() => show(subjectId, unitOpen ? undefined : name)}>
              <span lang={unit.lang}>{unit.text}</span>
            </Opener>
            {unitOpen && (
              <ul className="mb-3 divide-y border-t tablet:pl-4">
                {lessons.map((place) => <LessonRow key={place.lesson.id} place={place} />)}
              </ul>
            )}
          </li>
        );
      })}
    </ul>
  );

  return (
    <div>
      <div className="mb-4 empty:hidden"><Updated place="student-lessons" lang={lang} /></div>
      <p className="mb-4">{t("lessons.hint")}</p>
      <div className="tablet:grid tablet:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] tablet:items-start tablet:gap-8 laptop:gap-12">
        <ul className="divide-y border-y">
          {taught.map(({ subject, own }) => {
            const open = openSubject === subject.id;
            const choose = () => {
              if (!open) show(subject.id);
              // Only the phone list closes again. Beside the list, the chosen subject stays.
              else if (!window.matchMedia(TABLET).matches) show();
            };
            return (
              <li key={subject.id} className={subject.id === beside?.subject.id ? "tablet:bg-board-tint" : ""}>
                <Opener level={2} open={open} count={count(own)} onClick={choose}>
                  <SubjectMark mark={subject.mark} />
                  <span>{subject[lang]}</span>
                </Opener>
                {open && <div className="border-t pl-4 tablet:hidden">{topics(subject.id, own)}</div>}
              </li>
            );
          })}
        </ul>
        {beside && (
          <section aria-labelledby="beside" className="hidden tablet:block">
            <h2 id="beside" className="flex min-h-14 items-center border-y text-lg">{beside.subject[lang]}</h2>
            <div className="border-b">{topics(beside.subject.id, beside.own)}</div>
          </section>
        )}
      </div>
    </div>
  );
}

function Opener({ level, open, count, onClick, children }: { level: 2 | 3; open: boolean; count: string; onClick: () => void; children: ReactNode }) {
  const Heading = level === 2 ? "h2" : "h3";
  const Icon = open ? ChevronUp : ChevronDown;
  return (
    <Heading>
      <button type="button" aria-expanded={open} onClick={onClick} className={`flex min-h-14 w-full items-center gap-3 py-2 text-left font-body hover:bg-board-tint ${level === 2 ? "tablet:px-2" : ""}`}>
        <span className="flex min-w-0 flex-1 items-center gap-x-3 leading-snug font-medium">{children}</span>
        <span className="shrink-0 text-right font-normal text-ink-2">{count}</span>
        <Icon aria-hidden size={20} className={`shrink-0 ${level !== 2 ? "" : open ? "tablet:rotate-90" : "tablet:-rotate-90"}`} />
      </button>
    </Heading>
  );
}

function LessonRow({ place }: { place: LessonPlace }) {
  const story = useStory();
  const { lang, t } = useText();
  const { lesson, row } = place;
  const state = lessonState(story, place);
  const title = lessonTitle(lesson, lang);
  return (
    <li className="relative flex flex-wrap items-center justify-between gap-x-3 gap-y-1 py-3">
      <Link lang={title.lang} href={`/student/lesson?id=${lesson.id}`} className="min-w-0 basis-full underline decoration-line-strong underline-offset-4 after:absolute after:inset-0">
        {title.text}
      </Link>
      {state === "done" && <StatusLabel status="done" lang={lang} />}
      {state === "notHeld" && <StatusLabel status="notHeld" lang={lang} />}
      {state === "now" && <span className="font-medium">{t("student.now")}</span>}
      {state === "later" && row && (
        <span className="text-ink-2">{row.recordingOnly ? formatDate(row.date, lang) : dateAndTime(row.date, row.period, lang)}</span>
      )}
      {canWatch(lesson, state) && (
        <span className="inline-flex items-center gap-1.5 font-medium"><CirclePlay aria-hidden size={18} />{t("student.watch")}</span>
      )}
      {state === "notHeld" && <span>{t("student.missedHelp")}</span>}
    </li>
  );
}
