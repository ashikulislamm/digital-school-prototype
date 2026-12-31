"use client";

import { Hand, ShieldAlert } from "lucide-react";
import { useState } from "react";
import { TeacherTile } from "@/components/school/lesson-slide";
import { SlideViewer } from "@/components/school/slide-viewer";
import { ClassTime } from "@/components/shell/class-time";
import { ConcernDialog, concernLabel } from "@/components/shell/concern-dialog";
import { DeskPlanNotReady, EmptyState } from "@/components/shell/empty-state";
import { lessonSlides } from "@/components/shell/lesson-slides";
import { Button, ButtonLink } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { toast } from "@/components/ui/toast";
import { catchup, lessonContent, personas, students, teachers } from "@/lib/data";
import { finishClass, raiseHand, startClass } from "@/lib/story/actions";
import { MATHS, TEACHER } from "@/lib/story/away";
import { classLog } from "@/lib/story/classes";
import { className, subjectName } from "@/lib/story/rows";
import { useStory } from "@/lib/story/store";
import { lastFinished, openTeacherClass, type TeacherPeriod } from "@/lib/story/teacher";
import type { LessonOutcome } from "@/lib/types";
import { Attendance } from "./attendance";

const teacher = teachers.find((x) => x.id === TEACHER);
const tuli = students.find((x) => x.id === personas.find((p) => p.id === "student")?.studentId);
const maths = subjectName(MATHS, "en");
const outcomes: { id: LessonOutcome; label: string; about: string; saved: string }[] = [
  { id: "done", label: "Done", about: "The whole lesson was taught.", saved: "Lesson marked as done" },
  { id: "partlyDone", label: "Partly done", about: "The rest goes to catch-up.", saved: "Added to catch-up" },
  { id: "notHeld", label: "Not held", about: "The whole lesson goes to catch-up.", saved: "Added to catch-up" },
];

/** The class that is on, the last one with its attendance, or the next one of today. */
export function TeachClass() {
  const story = useStory();
  if (story.planStatus !== "published") return <DeskPlanNotReady />;
  const row = openTeacherClass(story);
  const last = lastFinished(story);
  if (row && classLog(story, row)?.status === "live") return <Live key={`${row.classId}-${row.period}`} row={row} />;
  if (!row && !last) return <EmptyState title="No class is open now">The calendar shows your next classes.</EmptyState>;
  return <div className="flex flex-col gap-8">{last && <Finished row={last} />}{row && <Next row={row} after={last !== undefined} />}</div>;
}

function Next({ row, after }: { row: TeacherPeriod; after: boolean }) {
  return (
    <section aria-labelledby="next" className={after ? "border-t pt-6" : ""}>
      <h2 id="next" className="text-lg">{className(row.classId)} {maths} {row.state === "now" ? "is on now" : `starts at ${row.start}`}</h2>
      <p>{row.lesson.title}</p>
      <Button look={after ? "outline" : "solid"} className="mt-4 w-full tablet:w-60" onClick={() => startClass(row)}>Start class</Button>
    </section>
  );
}

function Finished({ row }: { row: TeacherPeriod }) {
  const outcome = classLog(useStory(), row)?.outcome;
  const saved = outcomes.find((o) => o.id === outcome)?.saved ?? "";
  return (
    <section aria-labelledby="last" className="flex flex-col items-start gap-4">
      <h2 id="last" className="text-lg">{row.lesson.title}: {saved.toLowerCase()}</h2>
      <div className="flex flex-wrap gap-2">
        {outcome !== "done" && <ButtonLink look="solid" href="/teacher/catch-up">Choose a new date</ButtonLink>}
        <ButtonLink href="/teacher">Back to Today</ButtonLink>
      </div>
      {outcome !== "notHeld" && <div className="w-full"><Attendance slot={row} wide /></div>}
    </section>
  );
}

function Live({ row }: { row: TeacherPeriod }) {
  const [asking, setAsking] = useState(false);
  const [reporting, setReporting] = useState(false);
  const { classId, lesson } = row;
  const name = `${className(classId)} ${maths}`;
  const finish = ({ id, saved }: (typeof outcomes)[number]) => {
    finishClass(row, id);
    toast(saved);
  };
  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-end justify-between gap-3">
        <div>
          <p>{name}</p>
          <h2 className="text-lg">{lesson.title}</h2>
        </div>
        <ClassTime lang="en" />
      </div>
      <div className="grid items-start gap-8 desk:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] laptop:gap-12">
        <div className="flex flex-col gap-4">
          <SlideViewer slides={lessonSlides(lesson, MATHS, "en")} lang="en" tile={<TeacherTile initials={teacher?.initials ?? ""} label={`Teacher: ${teacher?.name}`} />} />
          <div className="flex flex-wrap gap-2">
            <Button look="solid" className="w-full tablet:w-60" onClick={() => setAsking(true)}>Finish lesson</Button>
            <Button className="w-full tablet:w-auto" onClick={() => setReporting(true)}><ShieldAlert aria-hidden size={20} />{concernLabel("teacher", "en")}</Button>
          </div>
        </div>
        <div className="flex flex-col gap-6">
          <Hands here={classId === catchup.classId} />
          <Understood lessonId={lesson.id} />
          <Attendance slot={row} />
        </div>
      </div>
      <Dialog open={asking} onClose={() => setAsking(false)} title="How did the lesson go?" text={lesson.title}>
        <div className="flex flex-col gap-2">
          {outcomes.map((o) => (
            <Button key={o.id} className="w-full justify-between! py-2 text-left" onClick={() => finish(o)}>
              <span>{o.label}<span className="block font-normal text-ink-2">{o.about}</span></span>
            </Button>
          ))}
        </div>
      </Dialog>
      <ConcernDialog person="teacher" place={name} lang="en" open={reporting} onClose={() => setReporting(false)} />
    </div>
  );
}

/** Tuli's hand shows in Class 5 only. */
function Hands({ here }: { here: boolean }) {
  const up = useStory((s) => s.handUp) && here;
  return (
    <section aria-labelledby="hands">
      <h3 id="hands" className="mb-2 text-lg">Raised hands</h3>
      <div aria-live="polite">
        {up ? (
          <div className="flex items-center justify-between gap-3 rounded-control bg-marigold py-2 pr-2 pl-3">
            <p className="flex items-center gap-2 font-medium"><Hand aria-hidden size={20} /> {tuli?.name}</p>
            <Button onClick={() => raiseHand(false)}>Lower hand</Button>
          </div>
        ) : (
          <p className="text-ink-2">No hands are up.</p>
        )}
      </div>
    </section>
  );
}

/** The student's answer in the class, as soon as there is one. */
function Understood({ lessonId }: { lessonId: string }) {
  const { selfCheck, quickCheck } = lessonContent;
  const self = useStory((s) => s.selfChecks[lessonId]);
  const quick = useStory((s) => (lessonId === quickCheck.lessonId ? s.quickCheckAnswer : null));
  const answer = quick === null ? selfCheck.options.find((o) => o.id === self)?.en : `${quick}, ${quick === quickCheck.answer ? "correct" : "not correct yet"}`;
  if (!answer) return null;
  return (
    <section aria-labelledby="check">
      <h3 id="check" className="mb-1 text-lg">Quick check</h3>
      <p className="text-ink-2">{quick === null ? selfCheck.question.en : quickCheck.question}</p>
      <p><span className="font-medium">{tuli?.name}:</span> {answer}</p>
    </section>
  );
}
