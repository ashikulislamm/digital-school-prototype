"use client";

import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { PlanChart } from "@/components/school/plan-chart";
import { StatusLabel } from "@/components/school/status-label";
import { SendBack } from "@/components/shell/send-back";
import { Updated } from "@/components/shell/updated";
import { ViewPicker } from "@/components/shell/view-picker";
import { Button, ButtonLink } from "@/components/ui/button";
import { SelectField } from "@/components/ui/select-field";
import { StepList } from "@/components/ui/step-list";
import { toast } from "@/components/ui/toast";
import { calendar, classes, sources, timetable } from "@/lib/data";
import { buildPlan, publishPlan, sendPlanBack } from "@/lib/story/actions";
import { class5View, classViews, lastLessonDay, type ClassView } from "@/lib/story/lessons";
import { examSpans, firstTopic, monthStarts, planSubjects, yearTotals } from "@/lib/story/plan";
import { useStory } from "@/lib/story/store";
import { formatDate } from "@/lib/text/dates";
import { count, listed } from "@/lib/text/numbers";
import { translate } from "@/lib/text/translate";
import { TopicLessons } from "./topic-lessons";

const { teachingDays } = calendar.summary;
const steps = [
  `Reading ${teachingDays} teaching days`,
  `Placing lessons for ${classes.length} classes`,
  "Adding topic tests",
  "Keeping reserve periods",
  "Checking for clashes",
];

export function YearPlan() {
  const status = useStory((s) => s.planStatus);
  const [building, setBuilding] = useState(false);
  if (building && status === "none") {
    return <StepList title="Building the plan" steps={steps} onDone={() => { buildPlan(); setBuilding(false); }} />;
  }
  return status === "none" ? <Prepare onBuild={() => setBuilding(true)} /> : <Review />;
}

/** What goes into the plan, and what still needs a check. */
function Prepare({ onBuild }: { onBuild: () => void }) {
  const story = useStory();
  const { extractionApproved, calendarApproved, comments } = story;
  const ready = extractionApproved && calendarApproved;
  const parts = [
    { name: "Lessons", detail: `${sources.extraction.lessonsFound} lessons in Class 5 Mathematics`, open: extractionApproved ? undefined : { href: "/office/extraction", label: "Check the lessons" } },
    { name: "School calendar", detail: `${teachingDays} teaching days`, open: calendarApproved ? undefined : { href: "/office/calendar", label: "Open the calendar" } },
    { name: "Weekly routine", detail: `${count(timetable.entries.length, "period")} a week for ${classes.length} classes` },
    { name: "Exam dates", detail: listed(calendar.examWindows.map((w) => w.name)) },
  ];
  return (
    <div className="flex flex-col gap-6">
      <section aria-labelledby="ready" className="flex flex-col items-start gap-3">
        <div>
          <h2 id="ready" className="text-lg">{ready ? "Everything is ready" : "Not everything is approved yet"}</h2>
          <p>{ready ? "Build a draft for all ten classes. You check it before anyone else sees it." : "Approve the parts below first. Then the plan can be built."}</p>
        </div>
        {comments.plan && (
          <p className="border-l-4 border-board pl-4"><span className="font-medium">You sent the last draft back:</span> <span className="whitespace-pre-line">{comments.plan}</span></p>
        )}
        {ready && <Button look="solid" onClick={onBuild}>Build the plan</Button>}
      </section>
      <section aria-labelledby="parts">
        <h2 id="parts" className="mb-2 text-lg">What goes into the plan</h2>
        <ul className="divide-y border-y bg-paper">
          {parts.map((part) => (
            <li key={part.name} className="flex min-h-tap flex-wrap items-center justify-between gap-3 p-3">
              <p className="min-w-0 flex-1 basis-60 leading-snug">
                <span className="block font-medium">{part.name}</span>
                <span className="text-ink-2">{part.detail}</span>
              </p>
              {part.open ? <ButtonLink href={part.open.href}>{part.open.label}</ButtonLink> : <StatusLabel status="approved" />}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

function Review() {
  const story = useStory();
  const asked = useSearchParams();
  const own = classViews.filter((v) => v.classId === asked.get("class"));
  const view = own.find((v) => v.group === asked.get("group")) ?? own[0] ?? class5View;
  const published = story.planStatus === "published";
  return (
    <div className="flex flex-col gap-8">
      <section aria-labelledby="state" className="flex flex-col items-start gap-3">
        <div role="status">
          <h2 id="state" className="flex flex-wrap items-center gap-x-3 gap-y-1 text-lg">
            {published ? "Plan published" : "No clashes found"}
            <StatusLabel status={published ? "approved" : "waiting"} />
          </h2>
          <p>{published ? "Students, guardians and teachers can see their year." : `The draft has a place for every lesson of ${classes.length} classes. Only you can see it.`}</p>
        </div>
        {published ? (
          <ButtonLink href="/office/routine">See the weekly routine</ButtonLink>
        ) : (
          <div className="flex w-full flex-wrap gap-2 tablet:max-w-160">
            <Button look="solid" onClick={() => { publishPlan(); toast("Plan published"); }}>Publish plan</Button>
            <SendBack help="Your comment stays above the build button." onSend={(text) => { sendPlanBack(text); toast("Plan sent back"); }} />
          </div>
        )}
      </section>
      <section aria-label="Plan of each class" className="flex flex-col gap-6">
        <Updated place="coordinator-plan" texts={newDates} />
        <ViewPicker view={view} onChoose={(v) => window.history.replaceState(null, "", `?class=${v.classId}${v.group ? `&group=${v.group}` : ""}`)} />
        <ClassYear key={view.classId} view={view} />
      </section>
    </div>
  );
}

const newDates = { catchup: translate("en", "updated.catchup"), closure: translate("en", "updated.closure") };

/** The whole year of one class, or of one group in Classes 9 and 10. */
function ClassYear({ view }: { view: ClassView }) {
  const story = useStory();
  const [topic, setTopic] = useState(() => firstTopic(story, view));
  const subjects = planSubjects(story, view);
  const { all, planned, reserve } = yearTotals(view.classId);
  const last = lastLessonDay(view.classId);
  return (
    <div className="flex flex-col gap-4">
      <div>
        <h2 className="text-lg">{view.name}, the whole year</h2>
        <p>{story.sceneId === "plan" ? "" : "At the start of the year: "}{all.toLocaleString("en")} periods, of which {planned.toLocaleString("en")} are planned and {reserve} are reserve.</p>
        {last && <p>Lessons end on {formatDate(last)}, before the selection exam.</p>}
        {view.group && <p className="text-ink-2">The groups have their own subjects in the same periods. A lesson that moves here moves for every group.</p>}
      </div>
      <PlanChart subjects={subjects} exams={examSpans(view.classId)} months={monthStarts} chosen={topic} onChoose={setTopic} />
      <div className="desk:hidden">
        <SelectField label="Topic" value={topic} onChange={setTopic}>
          {subjects.map((s) => <optgroup key={s.id} label={s.name}>{s.topics.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}</optgroup>)}
        </SelectField>
      </div>
      <TopicLessons view={view} topicId={topic} name={subjects.flatMap((s) => s.topics).find((x) => x.id === topic)?.name ?? ""} />
    </div>
  );
}
