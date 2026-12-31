"use client";

import { formatDate, formatDay, shortMonth } from "@/lib/text/dates";
import type { IsoDate } from "@/lib/types";
import { SubjectMark } from "./subject-mark";

/** `left` and `width` are percent of the year. */
interface Span {
  left: number;
  width: number;
}
export interface PlanTopic extends Span {
  id: string;
  name: string;
  periods: number;
  from: IsoDate;
  to: IsoDate;
  test?: IsoDate;
}
export interface PlanSubject {
  id: string;
  name: string;
  mark: string;
  topics: PlanTopic[];
}
interface PlanChartProps {
  subjects: PlanSubject[];
  exams: (Span & { name: string })[];
  /** Where each month starts, in percent of the year. */
  months: number[];
  chosen?: string;
  onChoose: (topicId: string) => void;
}

/** The year of one class: subjects down the side, months across, and a bar for each topic. A list under 900 px. */
export function PlanChart(props: PlanChartProps) {
  const { subjects, chosen } = props;
  const subject = subjects.find((s) => s.topics.some((t) => t.id === chosen));
  const topic = subject?.topics.find((t) => t.id === chosen);
  return (
    <>
      <div className="hidden desk:block">
        <Bars {...props} />
        <p aria-live="polite" className="mt-3 min-h-7">
          {subject && topic && (
            <>
              <span className="font-medium">{subject.name}, {topic.name}:</span> {about(topic)}
              {topic.test && <> Topic test on {formatDate(topic.test)}.</>}
            </>
          )}
        </p>
        <ul className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-ink-2">
          <li className="flex items-center gap-2"><span aria-hidden className="h-4 w-6 rounded-cell border border-line-strong bg-board-tint" />Topic</li>
          <li className="flex items-center gap-2"><span aria-hidden className="h-4 w-1.5 bg-blue" />Topic test</li>
          <li className="flex items-center gap-2"><span aria-hidden className="h-4 w-6 bg-blue-tint" />Exam weeks</li>
        </ul>
      </div>
      <div className="border-t desk:hidden">
        {subjects.map((s) => (
          <details key={s.id} open={s === subject} className="border-b bg-paper">
            <summary className="flex min-h-tap cursor-pointer items-center gap-3 px-3 py-2 font-medium">
              <SubjectMark mark={s.mark} />
              <span className="flex-1 leading-snug">{s.name}</span>
              <span className="text-sm font-normal text-ink-2">{s.topics.length} {s.topics.length === 1 ? "topic" : "topics"}</span>
            </summary>
            <ol className="divide-y border-t">
              {s.topics.map((t) => (
                <li key={t.id} className="px-3 py-2 leading-snug tablet:flex tablet:justify-between tablet:gap-4">
                  <p className="font-medium">{t.name}</p>
                  <p className="text-ink-2">{about(t)}{t.test && ` Test on ${formatDay(t.test)}.`}</p>
                </li>
              ))}
            </ol>
          </details>
        ))}
      </div>
    </>
  );
}
const about = (t: PlanTopic) => `${t.periods} periods, ${formatDay(t.from)} to ${formatDay(t.to)}.`;

const row = "grid grid-cols-[11rem_minmax(0,1fr)]";
function Bars({ subjects, exams, months, chosen, onChoose }: PlanChartProps) {
  return (
    <div className="rounded-cell border bg-paper">
      <div className={row}>
        <p className="border-r p-2 text-sm font-medium">Subject</p>
        <div aria-hidden className="relative text-sm text-ink-2">
          {months.map((left, month) => (
            <span key={left} style={{ left: `${left}%` }} className="absolute inset-y-0 border-l p-2">{shortMonth(month)}</span>
          ))}
        </div>
      </div>
      {subjects.map((subject) => (
        <div key={subject.id} role="group" aria-label={subject.name} className={`${row} border-t`}>
          <p className="flex items-center gap-2 border-r p-2 text-sm leading-tight font-medium">
            <SubjectMark mark={subject.mark} /> {subject.name}
          </p>
          <div className="relative min-h-12">
            {exams.map((exam) => <span key={exam.name} aria-hidden style={{ left: `${exam.left}%`, width: `${exam.width}%` }} className="absolute inset-y-0 bg-blue-tint" />)}
            {months.map((left) => <span key={left} aria-hidden style={{ left: `${left}%` }} className="absolute inset-y-0 border-l" />)}
            {subject.topics.map((topic) => (
              <button
                key={topic.id}
                type="button"
                title={topic.name}
                aria-label={topic.name}
                aria-pressed={topic.id === chosen}
                onClick={() => onChoose(topic.id)}
                style={{ left: `${topic.left}%`, width: `${topic.width}%` }}
                className="absolute inset-y-1.5 overflow-hidden rounded-cell border border-line-strong bg-board-tint text-left text-sm hover:border-board aria-pressed:border-board aria-pressed:bg-board aria-pressed:text-on-dark"
              >
                <span className="block overflow-hidden px-1 text-ellipsis whitespace-nowrap">{topic.name}</span>
                {topic.test && <span className="absolute inset-y-0 right-0 w-1 bg-blue" />}
              </button>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
