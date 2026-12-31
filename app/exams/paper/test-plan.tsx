"use client";

import { SubjectMark } from "@/components/school/subject-mark";
import { dateAndTime, subjectMark, subjectName } from "@/lib/story/rows";
import { useStory } from "@/lib/story/store";
import { markedTests, upcomingTests } from "@/lib/story/tests";
import { formatDate } from "@/lib/text/dates";
import type { Lesson } from "@/lib/types";

const NEXT = 6;

/** The papers that come next, and the ones that were held. */
export function TestPlan() {
  const story = useStory();
  const next = upcomingTests(story).slice(0, NEXT);
  const held = markedTests(story);
  return (
    <div className="grid items-start gap-8 desk:grid-cols-2 laptop:gap-12">
      <List id="next" title="Next topic tests" empty="No test is planned." rows={next.map((r) => ({ lesson: r.lesson, when: dateAndTime(r.date, r.period, "en") }))} />
      <List id="held" title="Earlier papers" empty="No test was held yet." rows={held.map((h) => ({ lesson: h.lesson, when: `Held on ${formatDate(h.date)}, ${h.totalMarks} marks` }))} />
    </div>
  );
}

function List({ id, title, empty, rows }: { id: string; title: string; empty: string; rows: { lesson: Lesson; when: string }[] }) {
  return (
    <section aria-labelledby={id}>
      <h2 id={id} className="mb-2 text-lg">{title}</h2>
      {rows.length === 0 && <p>{empty}</p>}
      <ul className={rows.length > 0 ? "divide-y border-y bg-paper" : ""}>
        {rows.map(({ lesson, when }) => (
          <li key={lesson.id} className="flex items-center gap-3 px-3 py-3 leading-snug">
            <SubjectMark mark={subjectMark(lesson.subjectId)} />
            <p><span className="block font-medium">{lesson.title}</span><span className="text-ink-2">Class 5 {subjectName(lesson.subjectId, "en")}. {when}</span></p>
          </li>
        ))}
      </ul>
    </section>
  );
}
