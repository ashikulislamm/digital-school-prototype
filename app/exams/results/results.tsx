"use client";

import { SkillBars } from "@/components/school/skill-bars";
import { StatusLabel } from "@/components/school/status-label";
import { DeskPlanNotReady, EmptyState } from "@/components/shell/empty-state";
import { MarkedTests } from "@/components/shell/marked-tests";
import { SendBack } from "@/components/shell/send-back";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";
import { exam, results, students, submissions } from "@/lib/data";
import { publishResults, sendResultsBack } from "@/lib/story/actions";
import { answersLeft, changedMarks, examTeacher, questionById } from "@/lib/story/exam";
import { classAverage, classResults } from "@/lib/story/selectors";
import { useStory } from "@/lib/story/store";
import { markedTests, nextTest } from "@/lib/story/tests";
import { count } from "@/lib/text/numbers";

const nameOf = (id: string) => students.find((s) => s.id === id)?.name ?? "";

export function ClassResults() {
  const story = useStory();
  const status = story.marksStatus;
  if (status === "none" || status === "waiting") {
    const left = answersLeft(story).length;
    const body = status === "none" ? `Results come here after a test, when the teacher has checked the written answers. ${nextTest(story)}` : left > 0 ? `${examTeacher} still has ${count(left, "written answer")} to check.` : `${examTeacher} has not sent them yet.`;
    if (story.planStatus !== "published") return <DeskPlanNotReady />;
    return (
      <div className="flex flex-col gap-10">
        <EmptyState title="No results wait for you">{body}</EmptyState>
        <MarkedTests title="Published results" tests={markedTests(story)} />
      </div>
    );
  }
  const published = status === "published";
  return (
    <div className="flex flex-col gap-8">
      <section aria-labelledby="state" className="flex flex-col items-start gap-3">
        <div role="status">
          <h2 id="state" className="flex flex-wrap items-center gap-x-3 gap-y-1 text-lg">
            {exam.title}
            <StatusLabel status={published ? "approved" : "waiting"} />
          </h2>
          <p>{published ? `Published to ${students.length} students and their guardians` : `All ${students.length} papers are checked. Students see nothing until you publish.`}</p>
        </div>
        {!published && (
          <div className="flex w-full flex-wrap gap-2 tablet:max-w-160">
            <Button look="solid" onClick={() => { publishResults(); toast("Results published"); }}>Publish results</Button>
            <SendBack help={`${examTeacher} reads this.`} onSend={(comment) => { sendResultsBack(comment); toast("Results sent back"); }} />
          </div>
        )}
      </section>
      <div className="grid items-start gap-8 desk:grid-cols-2 laptop:gap-12">
        <div className="flex flex-col gap-8">
          <section aria-labelledby="average">
            <h2 id="average" className="text-lg">Class average</h2>
            <p className="font-display text-3xl leading-tight font-semibold">{classAverage(story)} out of {exam.totalMarks}</p>
          </section>
          <Changed />
          <section aria-labelledby="skills">
            <h2 id="skills" className="mb-2 text-lg">Correct answers by topic</h2>
            <SkillBars rows={results.skillPercent} lowest={results.classWeakSkill} />
          </section>
        </div>
        <Marks />
      </div>
      <MarkedTests title="Earlier results" tests={markedTests(story)} />
    </div>
  );
}

/** Where the teacher's mark is not the suggested one. */
function Changed() {
  const changes = changedMarks(useStory());
  return (
    <section aria-labelledby="changed">
      <h2 id="changed" className="mb-2 text-lg">Marks that the teacher changed</h2>
      {changes.length === 0 && <p>{examTeacher} accepted all {submissions.items.length} suggested marks.</p>}
      {changes.length > 0 && (
        <ul className="divide-y border-y bg-paper">
          {changes.map(({ item, mark, reason }) => (
            <li key={item.id} className="px-3 py-2">
              <p className="flex flex-wrap justify-between gap-x-4">
                <span className="font-medium">{nameOf(item.studentId)}</span>
                <span>From {item.suggestedMark} to <span className="font-medium">{mark} out of {item.maxMark}</span></span>
              </p>
              <p>{questionById(item.questionId)?.skill}. {reason}</p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function Marks() {
  const rows = classResults(useStory());
  const cell = "px-2 py-1.5 text-right last:pr-3";
  return (
    <section aria-labelledby="marks">
      <h2 id="marks" className="mb-2 text-lg">Marks for {rows.length} students</h2>
      <table className="w-full border-y bg-paper">
        <thead>
          <tr className="border-b align-bottom leading-snug">
            <th scope="col" className="px-3 py-2 text-left font-medium">Student</th>
            <th scope="col" className={`${cell} font-medium`}>Short, {exam.objectiveMarks}</th>
            <th scope="col" className={`${cell} font-medium`}>Written, {exam.writtenMarks}</th>
            <th scope="col" className={`${cell} font-medium`}>Total, {exam.totalMarks}</th>
          </tr>
        </thead>
        <tbody className="divide-y">
          {rows.map((row) => (
            <tr key={row.studentId}>
              <th scope="row" className="px-3 py-1.5 text-left font-normal">{nameOf(row.studentId)}</th>
              <td className={cell}>{row.objective}</td>
              <td className={cell}>{row.written}</td>
              <td className={`${cell} font-medium`}>{row.total}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
