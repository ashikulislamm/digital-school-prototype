import { SubjectMark } from "@/components/school/subject-mark";
import { subjectMark, subjectName } from "@/lib/story/rows";
import type { MarkedTest } from "@/lib/story/tests";
import { formatDate } from "@/lib/text/dates";

/** Tests with published results. Each one opens to show the mark of every student. */
export function MarkedTests({ title, tests }: { title: string; tests: MarkedTest[] }) {
  if (tests.length === 0) return null;
  return (
    <section aria-labelledby="marked">
      <h2 id="marked" className="mb-2 text-lg">{title}</h2>
      <div className="divide-y border-y bg-paper">
        {tests.map(({ lesson, date, totalMarks, marks, average }) => (
          <details key={lesson.id}>
            <summary className="cursor-pointer px-3 py-3 leading-snug hover:bg-board-tint">
              <span className="ml-1 inline-flex w-[calc(100%-2rem)] flex-wrap items-center gap-x-4 gap-y-1 align-middle">
                <SubjectMark mark={subjectMark(lesson.subjectId)} />
                <span className="min-w-0 flex-1 basis-48">
                  <span className="block font-medium">{lesson.title}</span>
                  <span className="block text-ink-2">{subjectName(lesson.subjectId, "en")}, {formatDate(date)}</span>
                </span>
                <span>Average {average} out of {totalMarks}</span>
              </span>
            </summary>
            <ul className="grid gap-x-8 border-t px-3 py-2 tablet:grid-cols-2 laptop:grid-cols-3">
              {marks.map(({ studentId, name, mark }) => (
                <li key={studentId} className="flex justify-between gap-3 border-b py-1.5 last:border-b-0">
                  <span>{name}</span>
                  <span className={mark === null ? "font-medium text-red" : "font-medium"}>{mark ?? "Absent"}</span>
                </li>
              ))}
            </ul>
          </details>
        ))}
      </div>
    </section>
  );
}
